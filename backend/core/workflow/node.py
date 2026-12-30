import json
import logging
import sys
from pathlib import Path
from typing import Any, Callable

PROJECT_ROOT = Path(__file__).resolve().parents[3]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from langchain_core.messages import HumanMessage

from backend.core.workflow.agents import BriefReadyAgents
from backend.core.workflow.schema import (
    QuestionSchema,
    RequirementClassificationSchema,
)
from backend.core.workflow.state import (
    EvidenceFindingDict,
    InternalState,
    QuestionsDict,
    RequirementAnalysisDict,
)

logger = logging.getLogger(__name__)

# Shared agent factory so InMemorySaver persists thread state across calls in a process.
_AGENTS = BriefReadyAgents()


def extract_structured(result: dict[str, Any]) -> Any:
    """Extract the validated structured response returned by create_agent."""
    return result.get("structured_response")


def agent_config(state: InternalState, role: str) -> dict[str, Any]:
    """Build a LangGraph runnable config scoped to the conversation thread and role."""
    base_thread = state.get("thread_id") or "default-thread"
    return {"configurable": {"thread_id": f"{base_thread}:{role}"}}


def _empty_analysis() -> RequirementAnalysisDict:
    return {"confirmed": [], "unclear": [], "missing": []}


def _empty_questions() -> QuestionsDict:
    return {"high_priority": [], "important": [], "additional": []}


def _verify_evidence(
    original_request: str,
    findings: list[EvidenceFindingDict],
    category: str,
) -> tuple[list[EvidenceFindingDict], list[EvidenceFindingDict]]:
    """Verify that each quoted evidence phrase actually appears in the original request."""
    source_lower = original_request.lower()
    verified: list[EvidenceFindingDict] = []
    unverified: list[EvidenceFindingDict] = []

    for finding in findings:
        evidence = finding.get("evidence", "").strip()
        if evidence and evidence.lower() in source_lower:
            verified.append(finding)
        else:
            logger.warning(
                "Dropped unverified %s finding '%s': evidence %r not found in original request.",
                category,
                finding.get("item", ""),
                evidence,
            )
            unverified.append(finding)

    return verified, unverified


def _invoke_with_fallback(
    build_agent: Callable[[Any], Any],
    prompt: str,
    config: dict[str, Any],
    role: str,
) -> Any:
    """Invoke an agent across configured LLM candidates until one returns structured output."""
    candidates = _AGENTS.model_factory()
    last_error: Exception | None = None

    for idx, model in enumerate(candidates, start=1):
        model_name = getattr(model, "model", None) or getattr(
            model, "model_name", type(model).__name__
        )
        try:
            logger.info(
                "Invoking '%s' agent with candidate %d/%d (%s).",
                role,
                idx,
                len(candidates),
                model_name,
            )
            agent = build_agent(model)
            result = agent.invoke(
                {"messages": [HumanMessage(content=prompt)]},
                config=config,
            )
            structured = extract_structured(result)
            if structured is not None:
                return structured
            logger.warning(
                "Agent '%s' using %s returned no structured_response.",
                role,
                model_name,
            )
        except Exception as exc:
            last_error = exc
            logger.exception(
                "Agent '%s' failed with candidate %s: %s",
                role,
                model_name,
                exc,
            )

    if last_error is not None:
        raise last_error
    return None


def classification_node(state: InternalState) -> dict[str, Any]:
    """Classify the original client request into confirmed, unclear, and missing findings."""
    original_request = (state.get("original_request") or "").strip()
    if not original_request:
        logger.warning("classification_node received an empty original_request.")
        return {
            "requirement_analysis": _empty_analysis(),
            "unverified_findings": [],
            "error": "Original client request is empty.",
        }

    prompt = (
        "Analyze and classify the following original client request:\n\n"
        f"{original_request}"
    )

    try:
        structured = _invoke_with_fallback(
            build_agent=lambda m: _AGENTS.classifier_agent(model=m),
            prompt=prompt,
            config=agent_config(state, "classifier"),
            role="classifier",
        )
    except Exception as exc:
        logger.error("Classification node failed: %s", exc)
        return {
            "requirement_analysis": _empty_analysis(),
            "unverified_findings": [],
            "error": f"Classification failed: {exc}",
        }

    if not isinstance(structured, RequirementClassificationSchema):
        if isinstance(structured, dict):
            structured = RequirementClassificationSchema.model_validate(structured)
        else:
            logger.warning("Classification node received empty or invalid structured output.")
            return {
                "requirement_analysis": _empty_analysis(),
                "unverified_findings": [],
                "error": "Classification agent did not return a structured response.",
            }

    dumped = structured.model_dump()
    confirmed, unverified_c = _verify_evidence(
        original_request, dumped.get("confirmed", []), "confirmed"
    )
    unclear, unverified_u = _verify_evidence(
        original_request, dumped.get("unclear", []), "unclear"
    )
    missing = dumped.get("missing", [])

    analysis: RequirementAnalysisDict = {
        "confirmed": confirmed,
        "unclear": unclear,
        "missing": missing,
    }
    unverified = unverified_c + unverified_u

    logger.info(
        "Classification complete: %d confirmed, %d unclear, %d missing, %d unverified dropped.",
        len(confirmed),
        len(unclear),
        len(missing),
        len(unverified),
    )

    return {
        "requirement_analysis": analysis,
        "unverified_findings": unverified,
    }


def questionnaire_node(state: InternalState) -> dict[str, Any]:
    """Generate prioritized clarification questions based on unclear and missing findings."""
    original_request = (state.get("original_request") or "").strip()
    if not original_request or state.get("error"):
        logger.warning(
            "Skipping questionnaire_node due to missing request or prior error: %s",
            state.get("error"),
        )
        return {"questions": _empty_questions()}

    requirement_analysis = state.get("requirement_analysis") or _empty_analysis()
    if not requirement_analysis.get("unclear") and not requirement_analysis.get("missing"):
        logger.info("No unclear or missing findings; returning empty questionnaire.")
        return {"questions": _empty_questions()}

    formatted_analysis = json.dumps(requirement_analysis, indent=2)
    prompt = (
        f"Original Client Request:\n{original_request}\n\n"
        f"Requirement Analysis:\n{formatted_analysis}\n\n"
        "Generate concise, prioritized clarification questions for the client."
    )

    try:
        structured = _invoke_with_fallback(
            build_agent=lambda m: _AGENTS.questionnaire_agent(model=m),
            prompt=prompt,
            config=agent_config(state, "freelancer"),
            role="freelancer",
        )
    except Exception as exc:
        logger.error("Questionnaire node failed: %s", exc)
        return {
            "questions": _empty_questions(),
            "error": f"Question generation failed: {exc}",
        }

    if not isinstance(structured, QuestionSchema):
        if isinstance(structured, dict):
            structured = QuestionSchema.model_validate(structured)
        else:
            logger.warning("Questionnaire node received empty or invalid structured output.")
            return {
                "questions": _empty_questions(),
                "error": "Questionnaire agent did not return a structured response.",
            }

    questions: QuestionsDict = structured.model_dump()
    logger.info(
        "Questionnaire complete: %d high_priority, %d important, %d additional.",
        len(questions.get("high_priority", [])),
        len(questions.get("important", [])),
        len(questions.get("additional", [])),
    )

    return {"questions": questions}
