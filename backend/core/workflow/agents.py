import logging
import os
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from dotenv import load_dotenv
from langchain.agents import create_agent
from langchain_core.language_models.chat_models import BaseChatModel
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langgraph.checkpoint.memory import InMemorySaver

from backend.core.system_instructions.system_prompts import SystemInstruction
from backend.core.workflow.schema import (
    QuestionSchema,
    RequirementClassificationSchema,
)

load_dotenv()

logger = logging.getLogger(__name__)


class BriefReadyAgents:
    """Factory for BriefReady LangChain agents with multi-provider support."""

    def __init__(
        self,
        checkpointer: InMemorySaver | None = None,
        temperature: float = 0.2,
    ) -> None:
        self.checkpointer = checkpointer if checkpointer is not None else InMemorySaver()
        self.temperature = temperature
        self.groq_model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
        self.gemini_model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    def model_factory(self) -> list[BaseChatModel]:
        """Build ordered list of configured chat model candidates (Groq, Gemini)."""
        candidates: list[BaseChatModel] = []

        if os.getenv("GROQ_API_KEY"):
            candidates.append(
                ChatGroq(
                    model=self.groq_model,
                    temperature=self.temperature,
                )
            )
            logger.debug("Configured Groq model candidate: %s", self.groq_model)

        google_api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
        if google_api_key:
            candidates.append(
                ChatGoogleGenerativeAI(
                    model=self.gemini_model,
                    google_api_key=google_api_key,
                    temperature=self.temperature,
                )
            )
            logger.debug("Configured Gemini model candidate: %s", self.gemini_model)

        if not candidates:
            raise RuntimeError(
                "No LLM API key configured. Set GROQ_API_KEY or GOOGLE_API_KEY "
                "(or GEMINI_API_KEY) in your environment or .env file."
            )

        return candidates

    def _select_model(self, model: BaseChatModel | None) -> BaseChatModel:
        if model is not None:
            return model
        return self.model_factory()[0]

    def classifier_agent(self, model: BaseChatModel | None = None):
        """Create the agent that classifies client requirements into confirmed, unclear, and missing."""
        selected_model = self._select_model(model)
        return create_agent(
            model=selected_model,
            system_prompt=SystemInstruction.classification_agent_system_prompt(),
            tools=[],
            checkpointer=self.checkpointer,
            response_format=RequirementClassificationSchema,
            name="classifier",
        )

    def questionnaire_agent(self, model: BaseChatModel | None = None):
        """Create the agent that generates prioritized client clarification questions."""
        selected_model = self._select_model(model)
        return create_agent(
            model=selected_model,
            system_prompt=SystemInstruction.questionnaire_agent_system_prompt(),
            tools=[],
            checkpointer=self.checkpointer,
            response_format=QuestionSchema,
            name="freelancer",
        )
