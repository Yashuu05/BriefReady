from pydantic import BaseModel, Field


class EvidenceFinding(BaseModel):
    """A requirement finding backed by an exact phrase from the client request."""

    item: str = Field(
        description="Short, clear name of the confirmed or unclear requirement."
    )
    evidence: str = Field(
        description="Exact verbatim phrase copied from the original client request."
    )
    explanation: str = Field(
        description="Brief explanation of why this item is confirmed or what makes it unclear."
    )


class MissingDecision(BaseModel):
    """A relevant project decision absent from the client request."""

    item: str = Field(
        description="Short name of the missing project decision or detail."
    )
    reason: str = Field(
        description="Brief explanation of why this decision is missing and relevant."
    )


class RequirementClassificationSchema(BaseModel):
    """Structured output for the BriefReady classification agent."""

    confirmed: list[EvidenceFinding] = Field(
        default_factory=list,
        description="Requirements explicitly stated and supported by evidence in the request.",
    )
    unclear: list[EvidenceFinding] = Field(
        default_factory=list,
        description="Requirements mentioned in the request that are vague or underspecified.",
    )
    missing: list[MissingDecision] = Field(
        default_factory=list,
        description="Relevant project decisions not stated anywhere in the request.",
    )


class QuestionSchema(BaseModel):
    """Structured output for the BriefReady questionnaire agent."""

    high_priority: list[str] = Field(
        default_factory=list,
        description="Blocking scope, core functionality, or deadline questions needed before starting.",
    )
    important: list[str] = Field(
        default_factory=list,
        description="Important design, content, or workflow clarification questions.",
    )
    additional: list[str] = Field(
        default_factory=list,
        description="Helpful context questions that improve alignment.",
    )
