export type FindingCategory = "confirmed" | "unclear" | "missing";

export type WorkspacePhase = "empty" | "running" | "ready" | "error";

export type OutputTabId = "analysis" | "brief" | "checklist" | "questions";

export type QuestionPriority = "high_priority" | "important" | "additional";

export interface EvidenceFinding {
  id: string;
  item: string;
  evidence: string;
  explanation: string;
}

export interface MissingDecision {
  id: string;
  item: string;
  reason: string;
}

export interface RequirementAnalysis {
  confirmed: EvidenceFinding[];
  unclear: EvidenceFinding[];
  missing: MissingDecision[];
}

export interface QuestionsByPriority {
  high_priority: string[];
  important: string[];
  additional: string[];
}

/** Raw JSON returned by POST /api/analyze (backend/app/main.py) */
export interface RawEvidenceFinding {
  item: string;
  evidence: string;
  explanation: string;
}

export interface RawMissingDecision {
  item: string;
  reason: string;
}

export interface WorkflowApiResponse {
  original_request: string;
  thread_id: string;
  requirement_analysis: {
    confirmed: RawEvidenceFinding[];
    unclear: RawEvidenceFinding[];
    missing: RawMissingDecision[];
  };
  questions: QuestionsByPriority;
  unverified_findings?: RawEvidenceFinding[];
  error?: string | null;
}

export interface DeliverableItem {
  id: string;
  text: string;
  checked: boolean;
  sourceId?: string;
}

export interface PendingDeliverableItem {
  id: string;
  text: string;
  reason: string;
  sourceCategory: "unclear" | "missing";
  sourceId: string;
}

export interface BriefDraft {
  title: string;
  summary: string;
  notes: string;
}

export interface UndoState {
  message: string;
  onUndo: () => void;
}
