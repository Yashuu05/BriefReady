import type {
  EvidenceFinding,
  MissingDecision,
  RequirementAnalysis,
  WorkflowApiResponse,
} from "../types/workspace";

const configuredBase = (
  import.meta.env.VITE_API_BASE_URL as string | undefined
)?.replace(/\/+$/, "");

// When running on the Vite dev server (:5173), target the local FastAPI server.
// When served by FastAPI (or deployed behind the same origin), use relative URLs.
const API_BASE_URL =
  configuredBase ??
  (typeof window !== "undefined" && window.location.port === "5173"
    ? "http://127.0.0.1:8000"
    : "");

export class WorkflowApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "WorkflowApiError";
    this.status = status;
  }
}

export async function analyzeRequest(
  originalRequest: string,
  options?: {
    threadId?: string;
    signal?: AbortSignal;
  }
): Promise<WorkflowApiResponse> {
  const endpoint = `${API_BASE_URL}/api/analyze`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        original_request: originalRequest,
        thread_id: options?.threadId ?? undefined,
      }),
      signal: options?.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new WorkflowApiError(
      "Could not reach the analysis service. Your text is safe — check that the backend is running and try again.",
      0
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    let detail = "Analysis failed. Please try again.";
    if (body && typeof body === "object") {
      const record = body as Record<string, unknown>;
      if (typeof record.detail === "string") {
        detail = record.detail;
      } else if (typeof record.error === "string") {
        detail = record.error;
      }
    }
    throw new WorkflowApiError(detail, response.status);
  }

  return body as WorkflowApiResponse;
}

let idCounter = 0;

export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function hydrateAnalysis(
  raw: WorkflowApiResponse["requirement_analysis"]
): RequirementAnalysis {
  const confirmed: EvidenceFinding[] = (raw.confirmed ?? []).map((item) => ({
    id: makeId("c"),
    item: item.item,
    evidence: item.evidence,
    explanation: item.explanation,
  }));

  const unclear: EvidenceFinding[] = (raw.unclear ?? []).map((item) => ({
    id: makeId("u"),
    item: item.item,
    evidence: item.evidence,
    explanation: item.explanation,
  }));

  const missing: MissingDecision[] = (raw.missing ?? []).map((item) => ({
    id: makeId("m"),
    item: item.item,
    reason: item.reason,
  }));

  return { confirmed, unclear, missing };
}

export function hydrateUnverified(
  raw?: WorkflowApiResponse["unverified_findings"]
): EvidenceFinding[] {
  return (raw ?? []).map((item) => ({
    id: makeId("uv"),
    item: item.item,
    evidence: item.evidence,
    explanation: item.explanation,
  }));
}
