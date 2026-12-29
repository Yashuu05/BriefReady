export const VAGUE_WORDS = [
  {
    id: "modern",
    word: "modern",
    interpretations: [
      {
        label: "Minimal layout",
        detail: "Generous whitespace, crisp typography, and muted tones.",
      },
      {
        label: "Large photos and movement",
        detail: "Full-bleed photography with scroll transitions and bold type.",
      },
      {
        label: "Same as a competitor's site",
        detail: "Matches a specific restaurant website the client already likes.",
      },
    ],
  },
  {
    id: "asap",
    word: "ASAP",
    interpretations: [
      {
        label: "This week",
        detail: "A rapid first version needed within the next few days.",
      },
      {
        label: "Before a launch date",
        detail: "Tied to an opening night or promotion they haven't mentioned yet.",
      },
      {
        label: "Whenever it is finished well",
        detail: "A polite nudge for momentum, not a hard calendar deadline.",
      },
    ],
  },
] as const;

export const STEPS = [
  {
    number: 1,
    title: "Paste the request",
    text: "Copy it from chat or email, as it is.",
  },
  {
    number: 2,
    title: "Check the findings",
    text: "Every clear or vague point links to the client's own words.",
  },
  {
    number: 3,
    title: "Edit and copy",
    text: "Fix anything, then copy your brief and questions.",
  },
] as const;

export const BRIEF_FIELDS = [
  { label: "Goal", value: "Restaurant website", status: "confirmed" as const },
  { label: "Feature", value: "Online ordering", status: "confirmed" as const },
  { label: "Design style", value: "To be confirmed", status: "missing" as const },
  { label: "Deadline", value: "To be confirmed", status: "missing" as const },
];

export const CHECKLIST_ITEMS = [
  { item: "Restaurant website", status: "Confirmed" as const },
  { item: "Online ordering", status: "Confirmed" as const },
];

export const CLIENT_QUESTIONS = [
  "What date do you need it live?",
  'What does "modern" look like to you? Is there a site you like?',
  "How should customers pay for orders?",
  "Who will supply the menu and photos?",
];

export const AUDIENCE_ROWS = [
  {
    id: "freelancers",
    who: "Freelancers",
    benefit: "Clarify before you quote",
    example: '"Need a simple portfolio site soon."',
    note: '"simple" and "soon" leave page count, content, and date open.',
  },
  {
    id: "devs-designers",
    who: "Developers and designers",
    benefit: "Spot open scope early",
    example: '"Make the app user-friendly."',
    note: "No screen list, user roles, or usability criteria are stated.",
  },
  {
    id: "agencies",
    who: "Small agencies",
    benefit: "Run every intake the same way",
    example: '"Refresh our brand, you know our style."',
    note: "Shared assumptions stay visible until the client confirms them.",
  },
  {
    id: "teams",
    who: "Small teams",
    benefit: "Agree on what is still undecided",
    example: '"Add a dashboard before the demo."',
    note: "Which metrics, data source, and demo date still need an answer.",
  },
] as const;

export const TRUST_STATEMENTS = [
  "Clear and vague findings quote the client's words.",
  'Anything not stated stays "To be confirmed".',
  "Nothing is sent to your client. You decide what to copy.",
];

export const FAQ_ITEMS = [
  {
    id: "where-text-goes",
    question: "Where does my text go?",
    answer:
      "It is sent to Google's Gemini service for analysis. Avoid pasting passwords or confidential details.",
  },
  {
    id: "account",
    question: "Do I need an account?",
    answer: "No.",
  },
  {
    id: "saved",
    question: "Is my brief saved?",
    answer: "Not by this version. Copy it before you close the page.",
  },
  {
    id: "wrong",
    question: "Can it be wrong?",
    answer: "Yes. Read and correct the draft before using it.",
  },
  {
    id: "pricing",
    question: "Does it price the project?",
    answer: "No. It helps you understand the request.",
  },
];
