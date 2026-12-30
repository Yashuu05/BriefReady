import { useCallback, useEffect, useRef, useState } from "react";
import {
  analyzeRequest,
  hydrateAnalysis,
  hydrateUnverified,
  makeId,
} from "../api/workflow";
import { Footer } from "../components/layout/Footer";
import { Tabs } from "../components/ui/Tabs";
import { AnalysisTab } from "../components/workspace/AnalysisTab";
import { BriefTab } from "../components/workspace/BriefTab";
import { ChecklistTab } from "../components/workspace/ChecklistTab";
import { ConfirmDialog } from "../components/workspace/ConfirmDialog";
import { OriginalRequestPane } from "../components/workspace/OriginalRequestPane";
import { QuestionsTab } from "../components/workspace/QuestionsTab";
import { RequestComposer } from "../components/workspace/RequestComposer";
import { UndoToast } from "../components/workspace/UndoToast";
import { WorkflowProgress } from "../components/workspace/WorkflowProgress";
import { WorkspaceHeader } from "../components/workspace/WorkspaceHeader";
import type {
  BriefDraft,
  DeliverableItem,
  EvidenceFinding,
  FindingCategory,
  OutputTabId,
  PendingDeliverableItem,
  QuestionPriority,
  QuestionsByPriority,
  RequirementAnalysis,
  UndoState,
  WorkspacePhase,
} from "../types/workspace";
import {
  buildInitialBriefDraft,
  buildInitialDeliverables,
  buildPendingDeliverables,
} from "../utils/briefBuilder";
import {
  downloadFile,
  slugify,
  toJsonExport,
  toMarkdown,
} from "../utils/exporters";

const EMPTY_ANALYSIS: RequirementAnalysis = {
  confirmed: [],
  unclear: [],
  missing: [],
};

const EMPTY_QUESTIONS: QuestionsByPriority = {
  high_priority: [],
  important: [],
  additional: [],
};

const EMPTY_BRIEF: BriefDraft = {
  title: "Project brief draft",
  summary: "",
  notes: "",
};

const WORKSPACE_TABS: { id: OutputTabId; label: string }[] = [
  { id: "analysis", label: "Analysis" },
  { id: "brief", label: "Project brief" },
  { id: "checklist", label: "Checklist" },
  { id: "questions", label: "Questions" },
];

export function Workspace() {
  const [phase, setPhase] = useState<WorkspacePhase>("empty");
  const [isDirty, setIsDirty] = useState(false);

  const [requestInput, setRequestInput] = useState("");
  const [originalRequest, setOriginalRequest] = useState("");
  const [threadId, setThreadId] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<RequirementAnalysis>(EMPTY_ANALYSIS);
  const [unverifiedFindings, setUnverifiedFindings] = useState<
    EvidenceFinding[]
  >([]);
  const [briefDraft, setBriefDraft] = useState<BriefDraft>(EMPTY_BRIEF);
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>([]);
  const [pendingDeliverables, setPendingDeliverables] = useState<
    PendingDeliverableItem[]
  >([]);
  const [questions, setQuestions] =
    useState<QuestionsByPriority>(EMPTY_QUESTIONS);

  const [activeTab, setActiveTab] = useState<OutputTabId>("analysis");
  const [filter, setFilter] = useState<FindingCategory | null>(null);
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    null
  );
  const [copyAllStatus, setCopyAllStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [confirmAction, setConfirmAction] = useState<
    "regenerate" | "new" | null
  >(null);

  // Warn before closing tab with unsaved edits
  useEffect(() => {
    if (!isDirty || phase !== "ready") return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, phase]);

  // Clean up timers & pending request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const showUndo = useCallback((message: string, onUndo: () => void) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoState({ message, onUndo });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
    }, 5000);
  }, []);

  const dismissUndo = useCallback(() => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoState(null);
  }, []);

  const executeAnalysis = useCallback(async (textToAnalyze: string) => {
    const trimmed = textToAnalyze.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setOriginalRequest(trimmed);
    setRequestInput(trimmed);
    setErrorBanner(null);
    setPhase("running");

    try {
      const response = await analyzeRequest(trimmed, {
        signal: controller.signal,
      });

      const hydrated = hydrateAnalysis(response.requirement_analysis);
      const unverified = hydrateUnverified(response.unverified_findings);

      setThreadId(response.thread_id);
      setAnalysis(hydrated);
      setUnverifiedFindings(unverified);
      setBriefDraft(buildInitialBriefDraft(hydrated));
      setDeliverables(buildInitialDeliverables(hydrated));
      setPendingDeliverables(buildPendingDeliverables(hydrated));
      setQuestions({
        high_priority: [...(response.questions?.high_priority ?? [])],
        important: [...(response.questions?.important ?? [])],
        additional: [...(response.questions?.additional ?? [])],
      });
      setFilter(null);
      setSelectedFindingId(null);
      setActiveTab("analysis");
      setIsDirty(false);
      setErrorBanner(response.error ?? null);
      setPhase("ready");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setPhase(originalRequest ? "ready" : "empty");
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while analyzing your request.";
      setErrorBanner(message);
      setPhase("error");
    }
  }, [originalRequest]);

  const handleCancelRunning = () => {
    abortRef.current?.abort();
    setPhase(analysis.confirmed.length || analysis.unclear.length || analysis.missing.length ? "ready" : "empty");
  };

  const resetWorkspace = () => {
    abortRef.current?.abort();
    dismissUndo();
    setPhase("empty");
    setIsDirty(false);
    setRequestInput("");
    setOriginalRequest("");
    setThreadId(null);
    setErrorBanner(null);
    setAnalysis(EMPTY_ANALYSIS);
    setUnverifiedFindings([]);
    setBriefDraft(EMPTY_BRIEF);
    setDeliverables([]);
    setPendingDeliverables([]);
    setQuestions(EMPTY_QUESTIONS);
    setFilter(null);
    setSelectedFindingId(null);
    setActiveTab("analysis");
  };

  const requestRegenerate = () => {
    if (isDirty) {
      setConfirmAction("regenerate");
    } else {
      executeAnalysis(requestInput);
    }
  };

  const requestNew = () => {
    if (isDirty) {
      setConfirmAction("new");
    } else {
      resetWorkspace();
    }
  };

  // Bidirectional evidence highlight jump
  const handleSelectFinding = (id: string) => {
    setSelectedFindingId(id);
    setActiveTab("analysis");
    window.setTimeout(() => {
      const card = document.getElementById(`finding-card-${id}`);
      card?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  // Analysis CRUD
  const handleUpdateFinding = (
    id: string,
    fromCategory: FindingCategory,
    updated: {
      category: FindingCategory;
      item: string;
      evidence?: string;
      detail: string;
    }
  ) => {
    setIsDirty(true);
    setAnalysis((prev) => {
      const next: RequirementAnalysis = {
        confirmed: prev.confirmed.filter((x) => x.id !== id),
        unclear: prev.unclear.filter((x) => x.id !== id),
        missing: prev.missing.filter((x) => x.id !== id),
      };

      if (updated.category === "missing") {
        next.missing.push({ id, item: updated.item, reason: updated.detail });
      } else {
        const entry: EvidenceFinding = {
          id,
          item: updated.item,
          evidence: updated.evidence ?? "",
          explanation: updated.detail,
        };
        if (updated.category === "confirmed") next.confirmed.push(entry);
        else next.unclear.push(entry);
      }
      return next;
    });

    if (fromCategory !== updated.category) {
      setFilter((current) =>
        current && current !== updated.category ? null : current
      );
    }
  };

  const handleDeleteFinding = (id: string, category: FindingCategory) => {
    const prevSnapshot = analysis;
    const targetList = analysis[category];
    const target = targetList.find((x) => x.id === id);
    if (!target) return;

    setIsDirty(true);
    setAnalysis((prev) => ({
      ...prev,
      [category]: prev[category].filter((x) => x.id !== id),
    }));

    showUndo(`Removed "${target.item}".`, () => {
      setAnalysis(prevSnapshot);
    });
  };

  const handleAddFinding = (payload: {
    category: FindingCategory;
    item: string;
    evidence?: string;
    detail: string;
  }) => {
    setIsDirty(true);
    const id = makeId(payload.category[0]);
    setAnalysis((prev) => {
      if (payload.category === "missing") {
        return {
          ...prev,
          missing: [
            ...prev.missing,
            { id, item: payload.item, reason: payload.detail },
          ],
        };
      }
      const entry: EvidenceFinding = {
        id,
        item: payload.item,
        evidence: payload.evidence ?? "",
        explanation: payload.detail,
      };
      return {
        ...prev,
        [payload.category]: [...prev[payload.category], entry],
      };
    });
  };

  const handleMoveUnverifiedToMissing = (finding: EvidenceFinding) => {
    setIsDirty(true);
    setUnverifiedFindings((prev) => prev.filter((x) => x.id !== finding.id));
    setAnalysis((prev) => ({
      ...prev,
      missing: [
        ...prev.missing,
        {
          id: makeId("m"),
          item: finding.item,
          reason: finding.explanation,
        },
      ],
    }));
  };

  const handleDismissUnverified = (id: string) => {
    setUnverifiedFindings((prev) => prev.filter((x) => x.id !== id));
  };

  // Checklist CRUD
  const handleToggleDeliverable = (id: string) => {
    setIsDirty(true);
    setDeliverables((prev) =>
      prev.map((d) => (d.id === id ? { ...d, checked: !d.checked } : d))
    );
  };

  const handleUpdateDeliverableText = (id: string, text: string) => {
    setIsDirty(true);
    setDeliverables((prev) =>
      prev.map((d) => (d.id === id ? { ...d, text } : d))
    );
  };

  const handleDeleteDeliverable = (id: string) => {
    const prevSnapshot = deliverables;
    const target = deliverables.find((d) => d.id === id);
    if (!target) return;

    setIsDirty(true);
    setDeliverables((prev) => prev.filter((d) => d.id !== id));
    showUndo(`Removed "${target.text}".`, () => {
      setDeliverables(prevSnapshot);
    });
  };

  const handleAddDeliverable = (text: string) => {
    setIsDirty(true);
    setDeliverables((prev) => [
      ...prev,
      { id: makeId("del"), text, checked: false },
    ]);
  };

  const handleConfirmPending = (item: PendingDeliverableItem) => {
    setIsDirty(true);
    setPendingDeliverables((prev) => prev.filter((p) => p.id !== item.id));
    setDeliverables((prev) => [
      ...prev,
      {
        id: makeId("del"),
        text: item.text,
        checked: false,
        sourceId: item.sourceId,
      },
    ]);
  };

  // Questions CRUD
  const handleUpdateQuestion = (
    priority: QuestionPriority,
    index: number,
    text: string
  ) => {
    setIsDirty(true);
    setQuestions((prev) => {
      const nextList = [...prev[priority]];
      nextList[index] = text;
      return { ...prev, [priority]: nextList };
    });
  };

  const handleMoveQuestion = (
    from: QuestionPriority,
    index: number,
    to: QuestionPriority
  ) => {
    if (from === to) return;
    setIsDirty(true);
    setQuestions((prev) => {
      const source = [...prev[from]];
      const [moved] = source.splice(index, 1);
      return {
        ...prev,
        [from]: source,
        [to]: [...prev[to], moved],
      };
    });
  };

  const handleDeleteQuestion = (priority: QuestionPriority, index: number) => {
    const prevSnapshot = questions;
    setIsDirty(true);
    setQuestions((prev) => ({
      ...prev,
      [priority]: prev[priority].filter((_, i) => i !== index),
    }));
    showUndo("Removed question.", () => {
      setQuestions(prevSnapshot);
    });
  };

  const handleAddQuestion = (priority: QuestionPriority, text: string) => {
    setIsDirty(true);
    setQuestions((prev) => ({
      ...prev,
      [priority]: [...prev[priority], text],
    }));
  };

  // Exports
  const buildMarkdown = () =>
    toMarkdown({
      originalRequest,
      draft: briefDraft,
      analysis,
      deliverables,
      pending: pendingDeliverables,
      questions,
    });

  const handleDownloadMarkdown = () => {
    downloadFile(
      buildMarkdown(),
      `briefready-${slugify(briefDraft.title)}.md`,
      "text/markdown;charset=utf-8"
    );
  };

  const handleDownloadJson = () => {
    const content = toJsonExport({
      threadId,
      originalRequest,
      draft: briefDraft,
      analysis,
      deliverables,
      pending: pendingDeliverables,
      questions,
    });
    downloadFile(
      content,
      `briefready-${slugify(briefDraft.title)}.json`,
      "application/json;charset=utf-8"
    );
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown());
      setCopyAllStatus("copied");
      window.setTimeout(() => setCopyAllStatus("idle"), 2000);
    } catch {
      setCopyAllStatus("error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <a href="#workspace-main" className="skip-link">
        Skip to main content
      </a>

      <WorkspaceHeader
        phase={phase}
        isDirty={isDirty}
        onRegenerate={requestRegenerate}
        onNewRequest={requestNew}
        onDownloadMarkdown={handleDownloadMarkdown}
        onDownloadJson={handleDownloadJson}
        onPrintPdf={() => window.print()}
      />

      <main id="workspace-main" className="flex-1">
        {(phase === "empty" || phase === "error") && (
          <RequestComposer
            value={requestInput}
            onChange={setRequestInput}
            onAnalyze={() => executeAnalysis(requestInput)}
            errorBanner={phase === "error" ? errorBanner : null}
            onDismissBanner={() => {
              setErrorBanner(null);
              setPhase("empty");
            }}
          />
        )}

        {phase === "running" && (
          <WorkflowProgress
            originalRequest={originalRequest}
            onCancel={handleCancelRunning}
          />
        )}

        {phase === "ready" && (
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 lg:py-10">
            <h1 className="sr-only">Project brief workspace</h1>

            {errorBanner && (
              <div
                role="alert"
                className="mb-6 p-4 border-2 border-dashed border-missing rounded-[10px] bg-sheet flex flex-wrap items-center justify-between gap-3"
              >
                <p className="text-[15px] font-bold text-missing">
                  {errorBanner}
                </p>
                <button
                  type="button"
                  onClick={() => executeAnalysis(requestInput)}
                  className="btn-pill bg-sheet text-ink px-4 py-1.5 text-[14px]"
                >
                  Try again
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left sticky original request sheet */}
              <div className="lg:col-span-5">
                <OriginalRequestPane
                  originalRequest={originalRequest}
                  draftRequest={requestInput}
                  onDraftChange={setRequestInput}
                  analysis={analysis}
                  selectedFindingId={selectedFindingId}
                  filter={filter}
                  onSelectFinding={handleSelectFinding}
                  onCopyAll={handleCopyAll}
                  copyAllStatus={copyAllStatus}
                  onRegenerate={requestRegenerate}
                />
              </div>

              {/* Right output folder tabs */}
              <div className="lg:col-span-7">
                <div className="print-hidden">
                  <Tabs
                    tabs={WORKSPACE_TABS}
                    activeId={activeTab}
                    onChange={(id) => setActiveTab(id as OutputTabId)}
                    ariaLabel="Workspace output sections"
                    variant="folder"
                    idPrefix="workspace"
                  />
                </div>

                <div
                  key={activeTab}
                  id={`workspace-panel-${activeTab}`}
                  role="tabpanel"
                  aria-labelledby={`workspace-tab-${activeTab}`}
                  className="doc-sheet-flat rounded-tl-none p-5 sm:p-8 animate-sheet-slide"
                >
                  {activeTab === "analysis" && (
                    <AnalysisTab
                      originalRequest={originalRequest}
                      analysis={analysis}
                      unverifiedFindings={unverifiedFindings}
                      filter={filter}
                      onFilterChange={setFilter}
                      selectedFindingId={selectedFindingId}
                      onSelectFinding={handleSelectFinding}
                      onUpdateFinding={handleUpdateFinding}
                      onDeleteFinding={handleDeleteFinding}
                      onAddFinding={handleAddFinding}
                      onMoveUnverifiedToMissing={handleMoveUnverifiedToMissing}
                      onDismissUnverified={handleDismissUnverified}
                    />
                  )}

                  {activeTab === "brief" && (
                    <BriefTab
                      draft={briefDraft}
                      analysis={analysis}
                      onChangeDraft={(next) => {
                        setBriefDraft(next);
                        setIsDirty(true);
                      }}
                      onDownloadMarkdown={handleDownloadMarkdown}
                    />
                  )}

                  {activeTab === "checklist" && (
                    <ChecklistTab
                      deliverables={deliverables}
                      pending={pendingDeliverables}
                      onToggle={handleToggleDeliverable}
                      onUpdateText={handleUpdateDeliverableText}
                      onDelete={handleDeleteDeliverable}
                      onAdd={handleAddDeliverable}
                      onConfirmPending={handleConfirmPending}
                    />
                  )}

                  {activeTab === "questions" && (
                    <QuestionsTab
                      questions={questions}
                      onUpdateQuestion={handleUpdateQuestion}
                      onMoveQuestion={handleMoveQuestion}
                      onDeleteQuestion={handleDeleteQuestion}
                      onAddQuestion={handleAddQuestion}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="print-hidden">
        <Footer />
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === "regenerate"
            ? "Replace your edited brief and questions?"
            : "Start a new request?"
        }
        description={
          confirmAction === "regenerate"
            ? "Re-running the workflow will replace your local edits to findings, brief, checklist, and questions."
            : "Your current request and unsaved edits will be cleared. Copy or download them first if you need a copy."
        }
        confirmLabel={
          confirmAction === "regenerate" ? "Regenerate" : "Clear desk"
        }
        onConfirm={() => {
          const action = confirmAction;
          setConfirmAction(null);
          if (action === "regenerate") {
            executeAnalysis(requestInput);
          } else {
            resetWorkspace();
          }
        }}
        onCancel={() => setConfirmAction(null)}
      />

      <UndoToast undoState={undoState} onDismiss={dismissUndo} />
    </div>
  );
}
