import asyncio
import json
import logging
import os
import sys
import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from langgraph.checkpoint.memory import InMemorySaver
from pydantic import BaseModel, Field, field_validator

from backend.core.workflow.graph import build_graph
from backend.core.workflow.schema import (
    EvidenceFinding,
    QuestionSchema,
    RequirementClassificationSchema,
)
from backend.core.workflow.state import InternalState

load_dotenv()

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
APP_NAME = os.getenv("APP_NAME", "BriefReady API")
APP_VERSION = os.getenv("APP_VERSION", "0.1.0")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()
MAX_REQUEST_CHARS = int(os.getenv("MAX_REQUEST_CHARS", "3000"))
WORKFLOW_TIMEOUT_SECONDS = float(os.getenv("WORKFLOW_TIMEOUT_SECONDS", "60"))

_raw_cors = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
CORS_ORIGINS = [origin.strip() for origin in _raw_cors.split(",") if origin.strip()]

STATIC_DIR = next(
    (
        candidate
        for candidate in (
            PROJECT_ROOT / "frontend" / "dist",
            Path(__file__).resolve().parent / "static",
        )
        if (candidate / "index.html").is_file()
    ),
    None,
)

# ---------------------------------------------------------------------------
# Structured JSON Logging
# ---------------------------------------------------------------------------
_EXTRA_LOG_FIELDS = (
    "event",
    "request_id",
    "thread_id",
    "method",
    "path",
    "status_code",
    "duration_ms",
    "uptime_seconds",
    "providers",
    "confirmed_count",
    "unclear_count",
    "missing_count",
    "unverified_count",
    "question_count",
    "error_type",
)


class JsonFormatter(logging.Formatter):
    """Formats log records as single-line structured JSON objects."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(
                record.created, tz=timezone.utc
            ).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }

        for field_name in _EXTRA_LOG_FIELDS:
            value = getattr(record, field_name, None)
            if value is not None:
                payload[field_name] = value

        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)

        return json.dumps(payload, ensure_ascii=False, default=str)


def configure_logging() -> logging.Logger:
    """Attach structured JSON formatter to the root logger once."""
    root_logger = logging.getLogger()
    root_logger.setLevel(getattr(logging, LOG_LEVEL, logging.INFO))

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JsonFormatter())

    root_logger.handlers.clear()
    root_logger.addHandler(handler)

    return logging.getLogger("briefready.api")


logger = configure_logging()


def _detect_llm_providers() -> dict[str, bool]:
    """Check which LLM providers have API keys configured without exposing secrets."""
    return {
        "groq": bool(os.getenv("GROQ_API_KEY")),
        "gemini": bool(os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")),
    }


# ---------------------------------------------------------------------------
# API Schemas
# ---------------------------------------------------------------------------
class AnalyzeRequest(BaseModel):
    original_request: str = Field(
        description="Plain-text client project request to analyze."
    )
    thread_id: str | None = Field(
        default=None,
        description="Optional client-supplied thread identifier for workflow tracing.",
    )

    @field_validator("original_request")
    @classmethod
    def validate_original_request(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Paste a client request before running analysis.")
        if len(cleaned) > MAX_REQUEST_CHARS:
            raise ValueError(
                f"Client request must be {MAX_REQUEST_CHARS} characters or fewer."
            )
        return cleaned

    @field_validator("thread_id")
    @classmethod
    def validate_thread_id(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class AnalyzeResponse(BaseModel):
    original_request: str
    thread_id: str
    requirement_analysis: RequirementClassificationSchema
    questions: QuestionSchema
    unverified_findings: list[EvidenceFinding] = Field(default_factory=list)
    error: str | None = None


class HealthResponse(BaseModel):
    status: str
    app: str
    version: str
    uptime_seconds: float
    started_at: str


class ReadinessResponse(BaseModel):
    status: str
    graph_ready: bool
    llm_providers: dict[str, bool]
    max_request_chars: int
    version: str


# ---------------------------------------------------------------------------
# Application Lifecycle (Initialization & Termination)
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize shared workflow resources on startup and clean them up on shutdown."""
    started_mono = time.monotonic()
    started_iso = datetime.now(timezone.utc).isoformat()
    providers = _detect_llm_providers()

    checkpointer = InMemorySaver()
    graph = build_graph(checkpointer=checkpointer)

    app.state.started_mono = started_mono
    app.state.started_at = started_iso
    app.state.checkpointer = checkpointer
    app.state.graph = graph
    app.state.llm_providers = providers

    logger.info(
        "BriefReady API started.",
        extra={
            "event": "application_startup",
            "providers": providers,
        },
    )

    try:
        yield
    finally:
        uptime_seconds = round(time.monotonic() - started_mono, 3)
        app.state.graph = None
        app.state.checkpointer = None
        logger.info(
            "BriefReady API stopped.",
            extra={
                "event": "application_shutdown",
                "uptime_seconds": uptime_seconds,
            },
        )


# ---------------------------------------------------------------------------
# FastAPI App & Middleware
# ---------------------------------------------------------------------------
app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description=(
        "REST API and web server for the BriefReady prototype. Converts informal "
        "client requests into evidence-backed requirement classifications and "
        "prioritized clarification questions."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex[:12]
    request.state.request_id = request_id
    start = time.perf_counter()

    try:
        response = await call_next(request)
    except Exception:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.exception(
            "Unhandled exception while processing HTTP request.",
            extra={
                "event": "http_request_error",
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "duration_ms": duration_ms,
            },
        )
        raise

    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-ID"] = request_id
    logger.info(
        "HTTP request completed.",
        extra={
            "event": "http_request",
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration_ms": duration_ms,
        },
    )
    return response


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    request_id = getattr(request.state, "request_id", None)
    details = [
        {"loc": err.get("loc"), "msg": err.get("msg"), "type": err.get("type")}
        for err in exc.errors()
    ]
    logger.warning(
        "Request validation failed.",
        extra={
            "event": "validation_error",
            "request_id": request_id,
            "path": request.url.path,
        },
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "Validation error",
            "details": details,
            "request_id": request_id,
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    request_id = getattr(request.state, "request_id", None)
    logger.error(
        "Unhandled server error returned 500.",
        extra={
            "event": "unhandled_exception",
            "request_id": request_id,
            "path": request.url.path,
            "error_type": type(exc).__name__,
        },
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "An unexpected internal error occurred.",
            "request_id": request_id,
        },
    )


# ---------------------------------------------------------------------------
# Health Endpoints
# ---------------------------------------------------------------------------
@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check(request: Request) -> HealthResponse:
    """Liveness probe confirming the server process is running."""
    started_mono = getattr(request.app.state, "started_mono", time.monotonic())
    started_at = getattr(
        request.app.state, "started_at", datetime.now(timezone.utc).isoformat()
    )
    return HealthResponse(
        status="ok",
        app=APP_NAME,
        version=APP_VERSION,
        uptime_seconds=round(time.monotonic() - started_mono, 3),
        started_at=started_at,
    )


@app.get("/health/ready", response_model=ReadinessResponse, tags=["Health"])
async def readiness_check(request: Request):
    """Readiness probe verifying the LangGraph workflow and LLM provider keys."""
    graph_ready = getattr(request.app.state, "graph", None) is not None
    providers = _detect_llm_providers()
    any_provider = any(providers.values())
    is_ready = graph_ready and any_provider

    payload = ReadinessResponse(
        status="ready" if is_ready else "not_ready",
        graph_ready=graph_ready,
        llm_providers=providers,
        max_request_chars=MAX_REQUEST_CHARS,
        version=APP_VERSION,
    )
    return JSONResponse(
        status_code=status.HTTP_200_OK
        if is_ready
        else status.HTTP_503_SERVICE_UNAVAILABLE,
        content=payload.model_dump(),
    )


# ---------------------------------------------------------------------------
# Agentic Workflow Endpoint
# ---------------------------------------------------------------------------
@app.post("/api/analyze", response_model=AnalyzeResponse, tags=["Workflow"])
async def analyze_request(payload: AnalyzeRequest, request: Request) -> AnalyzeResponse:
    """Run the BriefReady LangGraph workflow on a plain-text client request."""
    request_id = getattr(request.state, "request_id", None)
    graph = getattr(request.app.state, "graph", None)

    if graph is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Workflow engine is not initialized.",
        )

    providers = _detect_llm_providers()
    if not any(providers.values()):
        logger.warning(
            "Analyze request rejected because no LLM provider key is configured.",
            extra={"event": "workflow_unavailable", "request_id": request_id},
        )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "No LLM API key is configured on the server. Set GROQ_API_KEY "
                "or GOOGLE_API_KEY (or GEMINI_API_KEY) and restart."
            ),
        )

    thread_id = payload.thread_id or f"briefready-{uuid.uuid4().hex[:8]}"
    initial_state: InternalState = {
        "original_request": payload.original_request,
        "thread_id": thread_id,
    }
    config = {"configurable": {"thread_id": thread_id}}

    logger.info(
        "Starting BriefReady analysis workflow.",
        extra={
            "event": "workflow_started",
            "request_id": request_id,
            "thread_id": thread_id,
        },
    )

    start = time.perf_counter()
    try:
        result = await asyncio.wait_for(
            asyncio.to_thread(graph.invoke, initial_state, config=config),
            timeout=WORKFLOW_TIMEOUT_SECONDS,
        )
    except asyncio.TimeoutError as exc:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.error(
            "Analysis workflow timed out.",
            extra={
                "event": "workflow_timeout",
                "request_id": request_id,
                "thread_id": thread_id,
                "duration_ms": duration_ms,
            },
        )
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=(
                f"Analysis timed out after {int(WORKFLOW_TIMEOUT_SECONDS)} seconds. "
                "Please try again."
            ),
        ) from exc
    except Exception as exc:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.exception(
            "Analysis workflow execution failed.",
            extra={
                "event": "workflow_failed",
                "request_id": request_id,
                "thread_id": thread_id,
                "duration_ms": duration_ms,
                "error_type": type(exc).__name__,
            },
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to complete requirement analysis. Please try again.",
        ) from exc

    duration_ms = round((time.perf_counter() - start) * 1000, 2)

    analysis_raw = result.get("requirement_analysis") or {}
    questions_raw = result.get("questions") or {}
    unverified_raw = result.get("unverified_findings") or []

    analysis = RequirementClassificationSchema.model_validate(analysis_raw)
    questions = QuestionSchema.model_validate(questions_raw)
    unverified = [
        EvidenceFinding.model_validate(item) for item in unverified_raw
    ]

    logger.info(
        "BriefReady analysis workflow completed.",
        extra={
            "event": "workflow_completed",
            "request_id": request_id,
            "thread_id": thread_id,
            "duration_ms": duration_ms,
            "confirmed_count": len(analysis.confirmed),
            "unclear_count": len(analysis.unclear),
            "missing_count": len(analysis.missing),
            "unverified_count": len(unverified),
            "question_count": (
                len(questions.high_priority)
                + len(questions.important)
                + len(questions.additional)
            ),
        },
    )

    return AnalyzeResponse(
        original_request=payload.original_request,
        thread_id=thread_id,
        requirement_analysis=analysis,
        questions=questions,
        unverified_findings=unverified,
        error=result.get("error"),
    )


# ---------------------------------------------------------------------------
# Static Frontend / Root Serving
# ---------------------------------------------------------------------------
if STATIC_DIR is not None:
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    _NO_CACHE_HEADERS = {"Cache-Control": "no-cache, no-store, must-revalidate"}

    @app.get("/", include_in_schema=False)
    async def serve_index():
        return FileResponse(STATIC_DIR / "index.html", headers=_NO_CACHE_HEADERS)

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        candidate = (STATIC_DIR / full_path).resolve()
        try:
            candidate.relative_to(STATIC_DIR.resolve())
        except ValueError:
            return FileResponse(STATIC_DIR / "index.html", headers=_NO_CACHE_HEADERS)

        if candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(STATIC_DIR / "index.html", headers=_NO_CACHE_HEADERS)
else:

    @app.get("/", tags=["Meta"])
    async def root():
        return {
            "app": APP_NAME,
            "version": APP_VERSION,
            "status": "ok",
            "docs": "/docs",
            "health": "/health",
            "readiness": "/health/ready",
            "analyze": "/api/analyze",
        }
