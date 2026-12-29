import { useState } from "react";
import { SAMPLES } from "../../data/samples";
import { useMarkSequence } from "../../hooks/useMarkSequence";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import type { Category } from "../../types/findings";
import { Sheet } from "../ui/Sheet";
import { Tabs } from "../ui/Tabs";
import { FindingPanel } from "./FindingPanel";
import { MarkedMessage } from "./MarkedMessage";
import { MissingSlot } from "./MissingSlot";

interface MarkupDemoProps {
  replayKey: number;
  onReplay: () => void;
}

export function MarkupDemo({ replayKey, onReplay }: MarkupDemoProps) {
  const [sampleId, setSampleId] = useState<string>(SAMPLES[0].id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Category | null>(null);
  const reducedMotion = useReducedMotion();

  const sample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];
  const missingFindings = sample.findings.filter(
    (f): f is Extract<typeof f, { category: "missing" }> =>
      f.category === "missing"
  );

  const sequence = useMarkSequence(
    `${sample.id}-${replayKey}`,
    missingFindings.length,
    reducedMotion
  );

  const selectedFinding =
    sample.findings.find((f) => f.id === selectedId) ?? null;

  const handleSampleChange = (id: string) => {
    setSampleId(id);
    setSelectedId(null);
    setFilter(null);
  };

  const handleToggleFilter = (category: Category) => {
    setFilter((prev) => (prev === category ? null : category));
    if (selectedFinding && selectedFinding.category !== category) {
      setSelectedId(null);
    }
  };

  const handleSelectFinding = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <div id="demo" className="scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <Tabs
          tabs={SAMPLES.map((s) => ({ id: s.id, label: s.tab }))}
          activeId={sample.id}
          onChange={handleSampleChange}
          ariaLabel="Example client messages"
          idPrefix="sample"
        />

        <button
          type="button"
          onClick={() => {
            setSelectedId(null);
            setFilter(null);
            onReplay();
          }}
          className="min-h-[44px] px-4 py-2 text-[15px] font-bold text-ink hover:text-plum underline decoration-2 underline-offset-4 cursor-pointer"
        >
          Replay
        </button>
      </div>

      <div
        id={`sample-panel-${sample.id}`}
        role="tabpanel"
        aria-labelledby={`sample-tab-${sample.id}`}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
      >
        <div className="lg:col-span-8 flex flex-col gap-5">
          <Sheet className="p-6 sm:p-8 lg:p-10 flex-1 flex flex-col justify-center">
            <p className="text-[14px] font-bold text-ink-soft mb-4">
              From a client
            </p>
            <MarkedMessage
              request={sample.request}
              findings={sample.findings}
              selectedId={selectedId}
              filter={filter}
              confirmedDone={sequence.confirmedDone}
              unclearDone={sequence.unclearDone}
              onSelect={handleSelectFinding}
            />
          </Sheet>

          {/* Missing slots row */}
          <div className="flex flex-col gap-2">
            <p className="text-[14px] font-bold text-missing">
              Missing from this message
            </p>
            <div className="flex flex-wrap gap-3">
              {missingFindings.map((finding, index) => (
                <MissingSlot
                  key={finding.id}
                  finding={finding}
                  visible={index < sequence.missingCount}
                  index={index}
                  selected={selectedId === finding.id}
                  filter={filter}
                  onSelect={handleSelectFinding}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <FindingPanel
            findings={sample.findings}
            selectedFinding={selectedFinding}
            filter={filter}
            countsDone={sequence.countsDone}
            onToggleFilter={handleToggleFilter}
            onSelectFinding={handleSelectFinding}
          />
        </div>
      </div>

      <p className="mt-4 text-[14px] text-ink-soft">
        This is a prepared example. Your own results will need your review.
      </p>
    </div>
  );
}
