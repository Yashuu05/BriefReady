export type Category = "confirmed" | "unclear" | "missing";

export type Finding =
  | {
      id: string;
      category: "confirmed" | "unclear";
      item: string;
      evidence: string; // exact substring of the request
      explanation: string;
    }
  | {
      id: string;
      category: "missing";
      item: string;
      reason: string;
    };

export interface Sample {
  id: string;
  tab: string;
  request: string;
  findings: Finding[];
}
