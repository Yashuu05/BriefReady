import logging
import sys
import uuid
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[3]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from langgraph.graph import END, START, StateGraph

from backend.core.workflow.node import classification_node, questionnaire_node
from backend.core.workflow.state import InternalState

logger = logging.getLogger(__name__)


def build_graph(checkpointer: Any = None):
    """Build and compile the BriefReady requirement-analysis workflow graph."""
    builder = StateGraph(InternalState)
    builder.add_node("classifier", classification_node)
    builder.add_node("freelancer", questionnaire_node)

    builder.add_edge(START, "classifier")
    builder.add_edge("classifier", "freelancer")
    builder.add_edge("freelancer", END)

    logger.debug("Compiled BriefReady workflow graph (checkpointer=%s).", type(checkpointer).__name__)
    return builder.compile(checkpointer=checkpointer)


def run_workflow(
    original_request: str,
    thread_id: str | None = None,
    checkpointer: Any = None,
) -> InternalState:
    """Convenience helper to execute the compiled workflow for a single client request."""
    resolved_thread_id = thread_id or f"briefready-{uuid.uuid4().hex[:8]}"
    graph = build_graph(checkpointer=checkpointer)

    initial_state: InternalState = {
        "original_request": original_request,
        "thread_id": resolved_thread_id,
    }
    config = {"configurable": {"thread_id": resolved_thread_id}}

    logger.info("Starting BriefReady workflow (thread_id=%s).", resolved_thread_id)
    return graph.invoke(initial_state, config=config)
