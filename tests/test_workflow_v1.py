import json
import logging
import sys
import time
import uuid
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from langgraph.checkpoint.memory import InMemorySaver

from backend.core.workflow.graph import build_graph
from backend.core.workflow.state import InternalState


def configure_logging() -> logging.Logger:
    """Configure structured console logging for workflow event monitoring."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    return logging.getLogger("briefready.test_workflow_v1")


def test_workflow_v1() -> None:
    """Run the basic BriefReady LangGraph workflow and log all key events."""
    logger = configure_logging()

    sample_request = (
        "I need a modern restaurant website with online ordering, ASAP."
    )
    thread_id = f"test-v1-{uuid.uuid4().hex[:8]}"

    logger.info("=== BriefReady Workflow v1 Test Started ===")
    logger.info("Thread ID: %s", thread_id)
    logger.info("Original request: %r", sample_request)

    checkpointer = InMemorySaver()
    graph = build_graph(checkpointer=checkpointer)
    logger.info("Workflow graph compiled successfully.")

    initial_state: InternalState = {
        "original_request": sample_request,
        "thread_id": thread_id,
    }
    config = {"configurable": {"thread_id": thread_id}}

    start_time = time.perf_counter()
    try:
        result = graph.invoke(initial_state, config=config)
    except Exception:
        elapsed = time.perf_counter() - start_time
        logger.exception("Workflow execution failed after %.2fs.", elapsed)
        raise

    elapsed = time.perf_counter() - start_time
    logger.info("Workflow completed in %.2fs.", elapsed)
    logger.info("Result state keys: %s", list(result.keys()))

    if result.get("error"):
        logger.error("Workflow returned an error state: %s", result["error"])

    analysis = result.get("requirement_analysis", {})
    confirmed = analysis.get("confirmed", [])
    unclear = analysis.get("unclear", [])
    missing = analysis.get("missing", [])
    unverified = result.get("unverified_findings", [])

    logger.info(
        "Requirement analysis summary -> confirmed=%d, unclear=%d, missing=%d, unverified_dropped=%d",
        len(confirmed),
        len(unclear),
        len(missing),
        len(unverified),
    )

    questions = result.get("questions", {})
    high_priority = questions.get("high_priority", [])
    important = questions.get("important", [])
    additional = questions.get("additional", [])

    logger.info(
        "Questionnaire summary -> high_priority=%d, important=%d, additional=%d",
        len(high_priority),
        len(important),
        len(additional),
    )

    logger.info("Full requirement analysis:\n%s", json.dumps(analysis, indent=2))
    logger.info("Full generated questions:\n%s", json.dumps(questions, indent=2))

    if unverified:
        logger.warning(
            "Dropped unverified findings:\n%s", json.dumps(unverified, indent=2)
        )

    assert "requirement_analysis" in result, "Missing 'requirement_analysis' in result state."
    assert "questions" in result, "Missing 'questions' in result state."

    logger.info("=== BriefReady Workflow v1 Test Finished ===")


if __name__ == "__main__":
    test_workflow_v1()
