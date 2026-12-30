# BriefReady: Dashboard Design Blueprint

Version 0.1 · Based on BriefReady PRD v0.1, `landing_page_design.md`, and `backend/core/workflow` · Route: `/workspace` · Stack: React, TypeScript, Tailwind CSS

---

## 1. Design direction

### 1.1 Concept: "The working desk"

On the landing page, the visitor watches a prepared message get marked up. On the dashboard (`/workspace`), **the user holds the pen**. The interface is a bright, calm desk with the client's original request pinned on the left and the structured findings, brief, checklist, and questions laid out like working sheets on the right.

Authentication is not required for the prototype. A user arrives directly from **Create Project Brief** and can start working immediately.

### 1.2 Shared visual language (from `landing_page_design.md`)

Reuse the exact tokens, typography, and object shapes from the landing page so the app feels like one product:

| Token | Hex | Dashboard use |
|---|---|---|
| `paper` | `#F6F8F3` | App canvas background |
| `sheet` | `#FFFFFF` | Original request sheet, analysis sheets, modals |
| `ink` | `#2B1830` | Primary text, borders, button offset shadows |
| `ink-soft` | `#66556B` | Secondary labels, helper text, metadata |
| `plum` | `#5A1E5C` | Primary action (**Analyze Request**), focus ring, active borders |
| `confirmed` | `#C8EE5A` | Highlighter fill for confirmed evidence & badges |
| `confirmed-ink` | `#35641F` | Confirmed text label & border |
| `unclear` | `#FFBE2E` | Wavy underline for unclear evidence & amber callouts |
| `unclear-ink` | `#7F5000` | Unclear text label & border |
| `missing` | `#B8235A` | Dashed slots, "To be confirmed" fields, validation errors, delete confirm |
| `rule` | `#DCE2D5` | Dividers, inactive borders |

- **Typography:** `Bricolage Grotesque` (600/800) for headings, brand, and counts; `Atkinson Hyperlegible` (400/700) for request text, findings, brief editing, and questions.
- **Shape grammar:**
  - Original request & main output panels: folded-corner document sheets (`.doc-sheet`, 4 px radius, 1.5 px `ink` border).
  - Action buttons: pill shape with solid offset shadow (`.btn-pill`).
  - Clarification questions: square-corner perforated slips (`.question-slip`).
  - Missing decisions & `"To be confirmed"` fields: 2 px dashed `missing` border, 10 px radius.
  - Never color alone: every finding status always carries color + shape (`▮` bar / `～` wave / `┆` dash) + text label.
- **Avoid:** Dark mode, blue hues, emojis, sparkle/robot icons, chat-bubble interfaces, typing dots, and hype wording ("AI-powered", "magic", "smart").

---

## 2. Requirements alignment (PRD & Backend)

### 2.1 Functional requirements covered

| PRD ID | Requirement | Dashboard feature |
|---|---|---|
| FR-01 | Accept one pasted plain-text request | Plain-text editor with guidance & character counter |
| FR-02 | Preserve & display original request alongside analysis | Persistent left column (`Original request` sheet) |
| FR-03 | Extract stated info | `Confirmed` findings section with evidence |
| FR-04 | Identify vague/ambiguous wording | `Unclear` findings section with wavy evidence |
| FR-05 | Classify as Confirmed / Unclear / Missing | Color + shape + label filter chips & grouped sections |
| FR-06 | Original-phrase evidence for Confirmed & Unclear | Click-to-highlight bidirectional linking |
| FR-07 | Editable brief with `"To be confirmed"` | `Project Brief` tab with inline editable fields |
| FR-08 | Deliverables checklist (no unconfirmed items as agreed) | `Checklist` tab seeded only from `confirmed` items |
| FR-09 | Concise, prioritized clarification questions | `Questions` tab grouped into `high_priority`, `important`, `additional` |
| FR-10 | Edit generated content | Inline edit, add, reorder/promote, and delete items across all tabs |
| FR-11 | Copy brief and questions | One-click **Copy brief**, **Copy questions**, **Copy all** with status feedback |
| FR-12 | Clear validation and failure feedback | Inline empty/length errors + graceful error banner with retry |
| FR-13 | Export as Markdown / PDF (P1) | **Download** menu: `.md` (immediate) and **Print / Save as PDF** |
| FR-14 | Reset analysis & start a new request (P1) | **New request** / **Regenerate** / **Delete** actions with confirmation |
| FR-15 | Saved briefs & history (P2) | Out of scope for MVP (session state only, optional `localStorage` draft notice) |

### 2.2 Non-functional requirements

- **Accuracy & traceability (NFR-01, NFR-02):** Every `confirmed` and `unclear` card displays its exact quoted `evidence`. If the backend drops any unsupported LLM items into `unverified_findings`, surface them transparently in a collapsed **Filtered out (unverified)** audit drawer so the user stays in control.
- **Usability (NFR-03):** Zero jargon. Labels use plain English ("Paste client message", "Check findings", "To be confirmed").
- **Performance & reliability (NFR-04, NFR-05):** Non-blocking staged progress indicator while the LangGraph workflow runs, timeout/retry handling, and preservation of the user's pasted text on failure.
- **Security & privacy (NFR-06, NFR-07):** Short inline disclosure beneath the input box: *"Text is sent to the analysis service (Groq / Gemini). Avoid pasting passwords or confidential secrets. Nothing is stored after you close this tab."*
- **Accessibility (NFR-10):** Keyboard-navigable tabs, `aria-live="polite"` status updates, 3 px `plum` focus ring, ≥ 44 px touch targets, reduced-motion support.

---

## 3. Mapping backend workflow output to dashboard UI

The backend graph (`backend/core/workflow/graph.py`) runs `START → classifier → freelancer → END` and returns `InternalState`:

```ts
// Matches backend/core/workflow/state.py
export interface EvidenceFinding {
  id: string;            // generated client-side on receipt for editing/selection
  item: string;
  evidence: string;      // exact substring of original_request
  explanation: string;
}

export interface MissingDecision {
  id: string;            // generated client-side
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

export interface WorkflowResponse {
  original_request: string;
  thread_id: string;
  requirement_analysis: RequirementAnalysis;
  questions: QuestionsByPriority;
  unverified_findings?: EvidenceFinding[];
  error?: string | null;
}
```

### What is displayed from the workflow result

| Backend field | Where it renders | Notes |
|---|---|---|
| `original_request` | Left sticky **Original request** sheet | Rendered with live inline highlighter/wave marks (`segment()` utility from landing page). Never mutated by the app. |
| `requirement_analysis.confirmed` | **Analysis** tab → Confirmed group + seeds **Checklist** & **Project Brief** | Lime bar marker, exact quote chip, editable title & explanation. |
| `requirement_analysis.unclear` | **Analysis** tab → Unclear group + seeds `"To be confirmed"` fields in **Brief** | Amber wave marker, exact quote chip, editable explanation. |
| `requirement_analysis.missing` | **Analysis** tab → Missing group + dashed slots | Magenta dashed border, no quote, shows `reason`. |
| `unverified_findings` | Collapsed **Filtered by evidence check** note at bottom of Analysis tab | Only shown when length > 0. Explains which LLM claims were dropped because their quote did not match the source text. Users can inspect or dismiss them. |
| `questions.high_priority` / `important` / `additional` | **Questions** tab | Perforated question slips grouped by priority, with inline edit, add, delete, and per-group or full copy. |
| `error` | Inline amber/magenta banner above the right panel | Keeps `original_request` intact and offers **Try again** + **Edit request**. |

> **Client-side draft synthesis:** The backend v1 workflow returns `requirement_analysis` and `questions`. The **Project Brief** tab and **Checklist** tab are deterministically constructed on the frontend from `requirement_analysis` (never invented by the UI):
> - Confirmed items populate **Confirmed scope** and **Deliverables checklist**.
> - Unclear & missing items automatically appear as dashed **`To be confirmed`** entries inside the brief so unresolved scope is never hidden.

---

## 4. Dashboard states & user flow

The workspace moves through **5 explicit states**. No blank screens or ambiguous spinners.

```
[empty] ──paste valid text + click Analyze──▶ [running]
   ▲                                            │   │
   │                                    success │   │ failure / timeout
   │                                            ▼   ▼
   └──────── New request / Clear ──────── [ready]  [error]
                                            │   ▲
                                edit item   │   │  save / blur
                                            ▼   │
                                         [dirty] ──Regenerate (confirm)──▶ [running]
```

1. **Empty:** Focused paste desk with 3 optional **Try an example** chips (*Restaurant*, *Logo*, *Salon booking*) so judges/users can test in one click without typing.
2. **Running:** Two-stage horizontal/vertical workflow tracker mirroring the real LangGraph nodes (`classifier` → `freelancer`). The pasted request locks read-only so evidence indices stay stable.
3. **Ready:** Split desk view — marked-up **Original request** pinned on the left, 4 folder tabs on the right (**Analysis**, **Project brief**, **Checklist**, **Questions**).
4. **Dirty (edited):** Subtle *"Edited locally"* badge beside the top action bar. Triggering **Regenerate** or **New request** asks for confirmation so manual edits aren't lost accidentally.
5. **Error:** Non-destructive error banner with plain-English message, retry button, and editable request preserved verbatim.

---

## 5. Layout & wireframes

### 5.1 Top workspace bar (sticky, 68 px)

Replaces the landing-page marketing nav with focused task controls:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ BriefReady  /  Workspace      [Edited]   [Regenerate] [Download ▾] [New]│
└─────────────────────────────────────────────────────────────────────────┘
```

- Left: **BriefReady** logo (links back to `/`) + subtle `/ Workspace` crumb.
- Right (visible once results exist):
  - Status pill: `Edited` (when local edits differ from last run) or `Ready`.
  - **Regenerate** (secondary pill): re-runs workflow on current request.
  - **Download ▾** (secondary pill): menu with *Download Markdown (.md)*, *Download JSON (.json)*, and *Print / Save as PDF*.
  - **New request** (text button): clears desk after confirmation if edited.

### 5.2 Empty state (initial load)

Centered single working sheet (`max-width: 820px`) so the user immediately knows what to do:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Start a project brief                                                   │
│ Paste a client's message. We'll mark what's clear, vague, and missing.  │
│                                                                         │
│ Try an example:  [Restaurant]  [Logo]  [Salon booking]                  │
│ ┌───────────────────────────────────────────────────────────────────◣ ┐ │
│ │ Client request                                                      │ │
│ │ ┌─────────────────────────────────────────────────────────────────┐ │ │
│ │ │ Paste email, chat message, or notes here...                     │ │ │
│ │ │                                                                 │ │ │
│ │ └─────────────────────────────────────────────────────────────────┘ │ │
│ │ 0 / 3,000 characters                            [ Analyze Request ] │ │
│ │ Text is sent to the analysis service (Groq/Gemini). Avoid secrets.  │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

- Validation rules:
  - Empty / whitespace-only → inline `missing`-colored alert: *"Paste a client request before running analysis."* (no API call).
  - Exceeds `MAX_CHARS` (3,000) → inline alert + disabled button until trimmed.
- Keyboard shortcut: `Ctrl + Enter` / `Cmd + Enter` triggers **Analyze Request**.

### 5.3 Running workflow display

How the user sees the agentic workflow running — calm, honest, and mapped directly to the real LangGraph nodes (`classifier` → `freelancer`):

```
┌───────────────────────────────────────┐ ┌───────────────────────────────┐
│ From the client (locked)            ◣ │ │ Checking your request…        │
│ "I need a modern restaurant website   │ │                               │
│  with online ordering, ASAP."         │ │ ● 1. Reading the request      │
│                                       │ │      Finding clear, vague &   │
│                                       │ │      missing details          │
│                                       │ │ ○ 2. Drafting questions       │
│                                       │ │      Prioritizing what to ask │
│                                       │ │                               │
│                                       │ │ ○ 3. Verifying quotes         │
│                                       │ │      Checking evidence links  │
│                                       │ │                               │
│                                       │ │ [Cancel]   Elapsed: 2s        │
│                                       │ └───────────────────────────────┘
```

- **Visual rules:**
  - Use calm step indicators (solid `plum` active dot with subtle pulse, `confirmed` check when done, muted `rule` ring when pending). No bouncing robot, no glowing gradients.
  - Because `POST /api/analyze` may initially return a single JSON response (non-streaming), advance step 1 → step 2 visually on an honest timer while clearly labeling the state *"Working on this request…"*. If SSE streaming is added later, drive the dots directly from LangGraph node events (`on_chain_end` for `classifier`, `freelancer`).
  - Include a **Cancel** button (`AbortController`) that returns cleanly to the editable request without losing text.
  - After 10 seconds, show a calm note: *"This is taking longer than usual. You can wait or cancel and try again."*

### 5.4 Main desktop workspace (results ready, ≥ 1024 px)

Two-column asymmetric split (`12-column grid`, `max-width: 1320px`):
- **Left column (5 cols, sticky below top bar):** The **Original request** sheet + status count strip.
- **Right column (7 cols):** Folder tabs (**Analysis**, **Project brief**, **Checklist**, **Questions**) over one working sheet.

```
┌────────────────────────────────────────────────────────────────────────────┐
│ BriefReady / Workspace        [Edited] [Regenerate] [Download ▾] [New]     │
├─────────────────────────────┬──────────────────────────────────────────────┤
│ ┌─────────────────────────◣ │ [Analysis] [Project brief] [Checklist] [Qs]  │
│ │ Original request    [Edit]│ ┌──────────────────────────────────────────┐ │
│ │                           │ │ Filter: [All 7] [▮ Confirmed 2]          │ │
│ │ "I need a modern          │ │         [～ Unclear 2] [┆ Missing 3]     │ │
│ │  restaurant website with  │ │                                          │ │
│ │  online ordering, ASAP."  │ │ ▮ Confirmed (2)             [+ Add item] │ │
│ │                           │ │ ┌──────────────────────────────────────┐ │ │
│ │ Click a mark to jump to   │ │ │ Restaurant website        [Edit][Del]│ │ │
│ │ its finding on the right. │ │ │ "restaurant website"                 │ │ │
│ └─────────────────────────┘ │ │ Explicitly requested by client.        │ │ │
│                             │ │ └──────────────────────────────────────┘ │ │
│ ▮ Confirmed: 2              │ │                                          │ │
│ ～ Unclear:  2              │ │ ～ Unclear (2)               [+ Add item] │ │
│ ┆ Missing:   3              │ │ ┌──────────────────────────────────────┐ │ │
│                             │ │ │ Modern design             [Edit][Del]│ │ │
│ [Copy all as Markdown]      │ │ │ "modern"                             │ │ │
│                             │ │ │ Preferred visual style not defined.  │ │ │
│                             │ │ └──────────────────────────────────────┘ │ │
│                             │ │                                          │ │
│                             │ │ ┆ Missing (3)               [+ Add item] │ │
│                             │ │ ┆ Number of pages — Not specified...   ┆ │ │
│                             │ │                                          │ │
│                             │ │ ▸ 1 unverified item filtered out         │ │
│                             │ └──────────────────────────────────────────┘ │
└─────────────────────────────┴──────────────────────────────────────────────┘
```

### 5.5 Mobile & tablet layout

| Viewport | Layout |
|---|---|
| `< 640 px` (mobile) | Single column. Folder tabs scroll horizontally. **Original request** sits in a collapsible drawer bar pinned above the tabs (`Show original request ▾`) so users can always inspect quotes without losing scroll position. |
| `640 – 1023 px` (tablet) | Single column with full **Original request** sheet above the tabbed output sheet. Action buttons remain full labels where space allows; overflow folds into `More ▾`. |
| `≥ 1024 px` (desktop) | Persistent 5 / 7 split with sticky left **Original request** sheet. |

---

## 6. Output tab specifications

### 6.1 Tab 1: Analysis (default)

- **Filter bar:** `All`, `Confirmed`, `Unclear`, `Missing` pills with live counts. Clicking a filter isolates that group and dims non-matching marks in the **Original request** sheet.
- **Bidirectional evidence linking:**
  - Clicking a highlighted phrase (`restaurant website`) or wavy phrase (`modern`) in the **Original request** scrolls to and outlines the matching card on the right (switches to **Analysis** tab automatically if user is on another tab).
  - Clicking a card's quote chip (`"modern"`) pulses the matching phrase in the **Original request**.
- **Item actions (on every card):**
  - **Edit:** switches card into inline edit mode (`item`, `explanation`/`reason`, and for `confirmed`/`unclear` an optional re-classify selector: `Confirmed ↔ Unclear ↔ Missing`). Press `Enter` or **Save**; `Esc` cancels.
  - **Delete:** removes the item immediately and shows a 5-second **Undo** toast at the bottom (`"Removed 'Modern design'. Undo"`).
  - **Add item:** opens a compact inline row at the end of the chosen category (`Confirmed`, `Unclear`, or `Missing`). For `Confirmed` and `Unclear`, warn if the typed evidence phrase isn't found in the original request.
- **Unverified findings drawer:** shown only when `unverified_findings.length > 0`. Defaults to collapsed: *"1 item was filtered out because its quote did not match the original message."* Expanding shows each item with an **Ignore** or **Move to Missing** button.

### 6.2 Tab 2: Project brief

A clean, structured editable document derived from `requirement_analysis`:

- **Project title** (inline editable text input, defaults to a short title derived from the first confirmed item, e.g., *"Restaurant website brief"*).
- **Project summary** (editable `<textarea>`).
- **Confirmed scope** (read-from/linked to `confirmed` items; editable inline).
- **Open / To be confirmed** (every `unclear` and `missing` item rendered inside dashed `missing` slots labeled **`To be confirmed`** — visually honoring PRD §2.4 *"Transparent uncertainty"*).
- **Notes & assumptions** (optional editable `<textarea>` with placeholder *"Add constraints, references, or decisions after your client call."*).
- **Bottom actions:** **Copy brief** (plain text / Markdown) · **Download .md**.

### 6.3 Tab 3: Deliverables checklist

Honors **FR-08**: never presents unconfirmed items as agreed deliverables.

- **Agreed deliverables:** checkboxes seeded exclusively from `confirmed` items. Users can check items off, edit wording, delete, or **+ Add deliverable**.
- **Pending confirmation (not agreed yet):** separate muted dashed section below listing `unclear`/`missing` items with a quick **Confirm** action (which moves the item up into Agreed deliverables only when the user explicitly clicks it).
- **Bottom action:** **Copy checklist**.

### 6.4 Tab 4: Client questions

Displays `questions` from the `freelancer` agent as perforated `.question-slip` cards grouped into 3 priority sections:

1. **High priority** — blocking scope, core feature, or deadline decisions.
2. **Important** — design direction, content ownership, workflow details.
3. **Additional** — helpful context questions.

- **Actions:**
  - Per-slip: inline **Edit**, **Move priority** dropdown (`High priority` / `Important` / `Additional`), **Delete** (with 5-second **Undo** toast).
  - Per-group: **+ Add question** and **Copy group**.
  - Top bar: **Copy questions** (copies numbered plain text ready to paste into email or WhatsApp). On success, button label reads **Copied** for 2 seconds. On clipboard failure, shows *"Couldn't copy. Select the text below and copy manually."*

---

## 7. Interactive operations reference

| Action | Location | Behavior | Guardrail |
|---|---|---|---|
| **Paste & Analyze** | Empty desk | Validates text, calls backend, locks request while running | Inline error on empty or > 3,000 chars |
| **Edit original request** | Left sheet `[Edit]` button | Unlocks textarea; changing text shows notice: *"Request changed. Regenerate to refresh marks and quotes."* | Never silently overwrites current analysis |
| **Regenerate** | Top bar | Re-runs full LangGraph workflow on current request | If state is `dirty`, opens confirm dialog (*"Replace your edited brief and questions?"*) |
| **Copy** | Brief, Checklist, Questions, Left sheet | Copies clean formatted text to clipboard | 2 s `Copied` confirmation; fallback message on failure |
| **Edit item** | Any card / slip / brief field | Inline edit with Save & Cancel (`Esc`) | Marks workspace as `Edited` |
| **Delete item** | Any card / slip / deliverable | Removes item immediately | 5 s `Undo` toast restores exact item & position |
| **Download Markdown** | Top bar `Download ▾` | Generates & downloads `briefready-<slug>.md` with Request, Analysis, Brief, Checklist, and Questions | Pure client-side Blob download |
| **Download JSON** | Top bar `Download ▾` | Downloads structured workspace JSON (matching PRD schema) | Pure client-side Blob download |
| **Print / Save as PDF** | Top bar `Download ▾` | Opens `window.print()` with clean `@media print` stylesheet (hides controls, keeps marked text & dashed slots) | Works without backend PDF generator |
| **New request / Delete session** | Top bar `[New]` | Clears request, analysis, brief, checklist, and questions back to `empty` | Confirm dialog if workspace has unsaved edits |

---

## 8. Error handling & edge cases

| Scenario | UI response |
|---|---|
| Empty / whitespace input | Inline alert beneath textarea; no API request. |
| Request too long (> 3,000 chars) | Counter turns `missing` magenta; button disabled; clear message. |
| Network / CORS / 500 error | Preserve pasted text. Show banner: *"Could not reach the analysis service. Your text is safe — check that the backend is running and try again."* |
| LLM timeout (> 30 s) | Abort gracefully and offer **Try again**. |
| `unverified_findings` returned | Show collapsed audit drawer explaining why those items were dropped. |
| `0` unclear & `0` missing items | Questions tab shows calm empty state: *"No unclear or missing items were flagged. You can still add your own question below."* |
| Clipboard API blocked | Inline selectable text notice inside that tab. |
| Browser tab close with edits | Optional `beforeunload` warning when state is `dirty`. |

---

## 9. Frontend architecture & component tree

Extends the existing `frontend/src/` structure and shares `Sheet`, `Button`, `Tabs`, `MarkedMessage`, and `segment()` with the landing page.

```
frontend/src/
  api/
    workflow.ts              # analyzeRequest(text, signal) -> WorkflowResponse
  components/
    workspace/
      WorkspaceHeader.tsx    # Top bar: breadcrumb, Edited pill, Regenerate, Download, New
      RequestComposer.tsx    # Empty-state paste desk + sample chips + privacy note
      OriginalRequestPane.tsx# Sticky left sheet with live marks, Edit mode, count strip
      WorkflowProgress.tsx   # Calm 3-step running state (Reading → Drafting → Verifying)
      AnalysisTab.tsx        # Filter pills, grouped finding cards, unverified drawer
      FindingCard.tsx        # Editable Confirmed / Unclear / Missing card + Undo hook
      BriefTab.tsx           # Editable project brief with "To be confirmed" dashed slots
      ChecklistTab.tsx       # Confirmed deliverables + pending confirmation section
      QuestionsTab.tsx       # Perforated question slips grouped by priority
      DownloadMenu.tsx       # Dropdown for .md, .json, Print/PDF
      ConfirmDialog.tsx      # Accessible modal for Regenerate / New request
      UndoToast.tsx          # Bottom-left 5s toast for reversible deletes
  utils/
    exporters.ts             # toMarkdown(), toPlainQuestions(), toJson(), downloadFile()
    briefBuilder.ts          # Deterministically seeds Brief & Checklist from Analysis
    segment.ts               # (already exists) exact-substring safe highlighter
  types/
    workspace.ts             # WorkflowResponse, WorkspaceState, BriefDraft, DeliverableItem
  pages/
    Workspace.tsx            # Top-level state machine (empty/running/ready/dirty/error)
```

### API contract (recommended FastAPI endpoint)

```
POST /api/analyze
Content-Type: application/json

Request:
{
  "original_request": "I need a modern restaurant website with online ordering, ASAP.",
  "thread_id": "optional-client-generated-id"
}

Response (200 OK):
{
  "original_request": "I need a modern restaurant website with online ordering, ASAP.",
  "thread_id": "briefready-a1b2c3d4",
  "requirement_analysis": {
    "confirmed": [
      {
        "item": "Restaurant website",
        "evidence": "restaurant website",
        "explanation": "The client explicitly requests a website for their restaurant."
      }
    ],
    "unclear": [
      {
        "item": "Modern design",
        "evidence": "modern",
        "explanation": "The preferred visual style is not defined."
      }
    ],
    "missing": [
      {
        "item": "Number of pages",
        "reason": "Not specified in the request."
      }
    ]
  },
  "questions": {
    "high_priority": ["Which pages do you need on the website?"],
    "important": ["What does 'modern' look like to you?"],
    "additional": ["Who will supply the menu and photos?"]
  },
  "unverified_findings": [],
  "error": null
}
```

> Configure the base URL via `import.meta.env.VITE_API_BASE_URL` (default `http://127.0.0.1:8000`). Keep LLM keys strictly on the backend (NFR-06).

---

## 10. Accessibility & print details

- One `h1` per view (*"Start a project brief"* in empty state; *"Project brief workspace"* in results state).
- All interactive tabs follow WAI-ARIA `tablist` / `tab` / `tabpanel` keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- Confirm dialogs trap focus, close on `Escape`, and restore focus to the triggering button.
- Live regions (`aria-live="polite"`) announce workflow transitions, filter counts, copy success, and undo toasts.
- `@media print`: hide `WorkspaceHeader`, action buttons, tabs chrome, and toasts; print **Original request**, **Analysis**, **Project brief**, **Checklist**, and **Questions** cleanly on white paper with visible borders and labels.

---

## 11. Build order & acceptance checklist

| Priority | Scope |
|---|---|
| **P0 — Core flow** | `WorkspaceHeader`, `RequestComposer`, `WorkflowProgress`, `api/workflow.ts`, `OriginalRequestPane` |
| **P0 — Outputs** | `AnalysisTab` + `FindingCard` (view/edit/delete/add + bidirectional highlights), `QuestionsTab` (copy/edit/delete) |
| **P0 — Brief & Checklist** | `briefBuilder.ts`, `BriefTab` (`To be confirmed` slots), `ChecklistTab` |
| **P1 — Polish & export** | `DownloadMenu` (`.md`, `.json`, Print/PDF), `ConfirmDialog`, `UndoToast`, `unverified_findings` drawer |

**Done when**

- [ ] A user can paste a request (or click a sample), run the workflow, and understand its live progress without auth.
- [ ] Every Confirmed and Unclear finding links to its exact quote in the sticky **Original request** sheet.
- [ ] Unresolved items never appear as agreed deliverables in the Checklist and always stay `"To be confirmed"` in the Brief.
- [ ] Inline edit, add, delete (with Undo), regenerate (with confirm when edited), new request, copy, and Markdown/JSON/PDF download all work smoothly.
- [ ] Empty input, backend failure, and timeout states preserve the pasted text and give clear recovery actions.
- [ ] Zero blue hues, dark mode, emojis, or unsupported claims; full keyboard and reduced-motion support.
