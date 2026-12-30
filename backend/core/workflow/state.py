from typing import TypedDict
from typing_extensions import NotRequired


class EvidenceFindingDict(TypedDict):
    item: str
    evidence: str
    explanation: str


class MissingDecisionDict(TypedDict):
    item: str
    reason: str


class RequirementAnalysisDict(TypedDict):
    confirmed: list[EvidenceFindingDict]
    unclear: list[EvidenceFindingDict]
    missing: list[MissingDecisionDict]


class QuestionsDict(TypedDict):
    high_priority: list[str]
    important: list[str]
    additional: list[str]


class InternalState(TypedDict):
    original_request: str
    thread_id: NotRequired[str]
    requirement_analysis: NotRequired[RequirementAnalysisDict]
    questions: NotRequired[QuestionsDict]
    unverified_findings: NotRequired[list[EvidenceFindingDict]]
    error: NotRequired[str]
