import { useEffect, useState } from "react";

export interface MarkSequenceState {
  confirmedDone: boolean;
  unclearDone: boolean;
  missingCount: number;
  countsDone: boolean;
}

/**
 * Timed sequence matching the design blueprint:
 * 0.4s: Lime highlighter sweeps across confirmed phrases
 * 1.2s: Amber wavy underline draws under vague phrases
 * 2.0s: Missing slots drop in one by one and settle at a slight tilt
 * 2.6s: Counts in the side panel finish updating
 */
export function useMarkSequence(
  triggerKey: string | number,
  totalMissing: number,
  reducedMotion: boolean
): MarkSequenceState {
  const [state, setState] = useState<MarkSequenceState>(() =>
    reducedMotion
      ? {
          confirmedDone: true,
          unclearDone: true,
          missingCount: totalMissing,
          countsDone: true,
        }
      : {
          confirmedDone: false,
          unclearDone: false,
          missingCount: 0,
          countsDone: false,
        }
  );

  useEffect(() => {
    if (reducedMotion) {
      setState({
        confirmedDone: true,
        unclearDone: true,
        missingCount: totalMissing,
        countsDone: true,
      });
      return;
    }

    setState({
      confirmedDone: false,
      unclearDone: false,
      missingCount: 0,
      countsDone: false,
    });

    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        setState((prev) => ({ ...prev, confirmedDone: true }));
      }, 400)
    );

    timers.push(
      window.setTimeout(() => {
        setState((prev) => ({ ...prev, unclearDone: true }));
      }, 1200)
    );

    const stepGap = totalMissing > 0 ? Math.min(180, 480 / totalMissing) : 0;
    for (let i = 1; i <= totalMissing; i++) {
      timers.push(
        window.setTimeout(() => {
          setState((prev) => ({ ...prev, missingCount: i }));
        }, 2000 + (i - 1) * stepGap)
      );
    }

    timers.push(
      window.setTimeout(() => {
        setState((prev) => ({ ...prev, countsDone: true }));
      }, 2600)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [triggerKey, totalMissing, reducedMotion]);

  return state;
}
