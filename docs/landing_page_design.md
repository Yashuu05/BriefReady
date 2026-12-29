# BriefReady: Landing Page Design Blueprint

Version 0.1 · Based on BriefReady PRD v0.1 · Stack: React, TypeScript, Tailwind CSS

---

## 1. Design direction

### 1.1 Concept: "The marked-up message"

A freelancer's real work starts by reading a client's message with a pen in hand: this is clear, that is vague, this is not said at all. The page behaves like that pen. Highlighter strokes, wavy underlines and empty slots explain the product before the visitor reads a paragraph.

### 1.2 Audience and page job

| | |
|---|---|
| Who | Freelancers, developers, designers, small agencies (persona: Rahul, freelance web developer) |
| Their worry | "I will build the wrong thing and redo it for free." |
| Page job | Show the three findings in under 10 seconds, then get a click on **Create Project Brief** |
| Feel | A bright, well-organised desk. Lively, plain-spoken, trustworthy |

### 1.3 Principles

1. **Show the work.** The product demonstration is the hero.
2. **Color means something.** The three marker colors are used only for Confirmed, Unclear and Missing.
3. **Never color alone.** Each status also has its own line shape and a text label.
4. **Motion explains.** Things move when a mark is made or the visitor acts.
5. **Claim only what is true.** No invented testimonials, user counts or time savings (PRD §19).

### 1.4 What we avoid

Dark theme, blue shades, emojis, gradient glows, sparkle or robot imagery, chat bubbles with typing dots, and words such as "AI-powered", "smart", "magic", "supercharge" and "seamless".

---

## 2. Design tokens

### 2.1 Color

| Token | Hex | Use |
|---|---|---|
| `paper` | `#F6F8F3` | Page background |
| `sheet` | `#FFFFFF` | Documents and inputs |
| `ink` | `#2B1830` | Text, outlines |
| `ink-soft` | `#66556B` | Secondary text |
| `plum` | `#5A1E5C` | Primary buttons, focus ring |
| `confirmed` | `#C8EE5A` | Highlighter fill |
| `confirmed-ink` | `#35641F` | Confirmed label |
| `unclear` | `#FFBE2E` | Wavy underline, closing band |
| `unclear-ink` | `#7F5000` | Unclear label |
| `missing` | `#B8235A` | Dashed slot and label |
| `rule` | `#DCE2D5` | Dividers |

Text on `confirmed` and `unclear` fills is always `ink`.

### 2.2 Type

| Role | Family | Why |
|---|---|---|
| Headings | **Bricolage Grotesque** 600/800 | Characterful and energetic |
| Body and UI | **Atkinson Hyperlegible** 400/700 | Designed for easy reading |

| Style | Desktop / mobile | Line height |
|---|---|---|
| Hero | 72 / 42 px, 800 | 1.02 |
| Section heading | 44 / 30 px, 800 | 1.1 |
| Sub-heading | 24 / 21 px, 600 | 1.25 |
| Client message | 30 / 21 px, 400 | 1.9 (room for marks) |
| Body | 18 / 17 px | 1.6 |
| Label | 15 px, 700, sentence case | 1.3 |

### 2.3 Shape, space and depth

Shape follows the object, so not everything is the same rounded card.

| Element | Treatment |
|---|---|
| Documents | 4 px radius, 1.5 px `ink` border, folded top-right corner |
| Buttons | Pill, with a solid 4 px `ink` offset shadow that compresses on press |
| Question slips | Square corners, perforated top edge |
| Missing slots | 2 px dashed `missing` border, 10 px radius |
| Sections | 120 px vertical space (72 px mobile), 1200 px max width, 12-column grid |

Headings and body text align left. Only the closing band is centered.

### 2.4 Tailwind setup (v4)

```css
/* src/index.css */
@import url("https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:wght@600;800&display=swap");
@import "tailwindcss";

@theme {
  --color-paper: #F6F8F3;
  --color-sheet: #FFFFFF;
  --color-ink: #2B1830;
  --color-ink-soft: #66556B;
  --color-plum: #5A1E5C;
  --color-confirmed: #C8EE5A;
  --color-confirmed-ink: #35641F;
  --color-unclear: #FFBE2E;
  --color-unclear-ink: #7F5000;
  --color-missing: #B8235A;
  --color-rule: #DCE2D5;
  --font-display: "Bricolage Grotesque", system-ui, sans-serif;
  --font-body: "Atkinson Hyperlegible", Verdana, sans-serif;
  --ease-pen: cubic-bezier(0.65, 0, 0.35, 1);
}
```

---

## 3. Page structure

1. Header
2. Hero with live markup demo
3. The cost of guessing
4. How it works
5. From findings to deliverables
6. Who it is for
7. Trust and questions
8. Closing band and footer

### 3.1 Desktop wireframe (hero)

```
┌──────────────────────────────────────────────────────────────┐
│ BriefReady        How it works  Outputs  FAQ  [Create brief] │
├──────────────────────────────────────────────────────────────┤
│ Know what your client                                        │
│ meant before you build.                                      │
│ Paste a request. See what's clear,     [Create Project Brief]│
│ what's vague and what's missing.        See an example       │
│                                                              │
│ [Restaurant] [Logo] [Salon booking]                          │
│ ┌───────────────────────────────┐   ┌──────────────────────┐ │
│ │ From a client               ◣ │   │ ▮ Confirmed     2    │ │
│ │ "I need a modern restaurant   │   │ ～ Unclear      2    │ │
│ │  website with online          │   │ ┆ Missing       3    │ │
│ │  ordering, ASAP."             │   │ note for selection   │ │
│ └───────────────────────────────┘   └──────────────────────┘ │
│ ┆ Number of pages ┆ ┆ Menu and photos ┆ ┆ How people pay ┆   │
└──────────────────────────────────────────────────────────────┘
```

On mobile the order is heading, button, sample tabs, message, findings, missing slots. Everything is one column.

---

## 4. Section specifications

All copy below is ready to use.

### 4.1 Header

- Logo: "BriefReady" in Bricolage 800, with a lime highlighter stroke behind "Ready".
- Links: How it works, Outputs, Questions.
- Button: **Create Project Brief**.
- Sticky, `paper` background. A `rule` border appears after scrolling 8 px.
- Below 768 px: logo and a Menu button that opens a full-width sheet. Escape closes it and focus returns to the button.

### 4.2 Hero

- **Heading:** Know what your client meant before you build.
- **Text:** Paste a client's request. BriefReady shows what is clear, what is vague and what is missing, then drafts a brief you can edit.
- **Primary:** Create Project Brief
- **Secondary:** See an example (scrolls to the demo and replays it)
- **Note under demo:** This is a prepared example. Your own results will need your review.

**Demo behavior**

| Time | Event |
|---|---|
| 0.4 s | Lime highlighter sweeps across confirmed phrases |
| 1.2 s | Amber wavy underline draws under vague phrases |
| 2.0 s | Missing slots drop in one by one and settle at a slight tilt |
| 2.6 s | Counts in the side panel finish updating |

- Clicking a marked phrase or slot shows its explanation in the side panel.
- Clicking a status in the panel dims the other two.
- Sample tabs swap the message and replay the marks.
- A "Replay" button is always available. The sequence never loops.

### 4.3 The cost of guessing

- **Heading:** "Modern" and "ASAP" are not instructions.
- **Layout:** a large sentence with two words as dropdown-style buttons. Choosing a word lists three different things a client could mean.
  - modern: minimal layout; large photos and movement; same as a competitor's site
  - ASAP: this week; before a launch date; whenever it is finished well
- **Closing line:** If you pick one without asking, you may build it twice.

This interaction is unique to the product's problem and replaces a generic row of pain-point cards.

### 4.4 How it works

A true sequence, so numbering is appropriate.

| Step | Heading | Text | Visual |
|---|---|---|---|
| 1 | Paste the request | Copy it from chat or email, as it is. | Lines land in a text box |
| 2 | Check the findings | Every clear or vague point links to the client's own words. | Hovering a finding highlights its phrase |
| 3 | Edit and copy | Fix anything, then copy your brief and questions. | Cursor edits a line, button reads "Copied" |

Layout: steps stacked on the left, one sticky visual on the right that changes as each step reaches mid-screen. On mobile each visual sits under its step.

### 4.5 From findings to deliverables

- **Heading:** Walk into the next call prepared.
- **Layout:** three folder tabs over one large sheet.

| Tab | Sample content |
|---|---|
| Project brief | Goal: restaurant website. Feature: online ordering. Design style: To be confirmed. Deadline: To be confirmed. |
| Checklist | Restaurant website. Online ordering. |
| Client questions | 1. What date do you need it live? 2. What does "modern" look like to you? Is there a site you like? 3. How should customers pay for orders? 4. Who will supply the menu and photos? |

- The Questions tab has a **Copy questions** button. On success the label changes to **Copied** for 2 seconds. On failure: "Couldn't copy. Select the text and copy it yourself."
- Brief fields marked "To be confirmed" use the dashed Missing style.

### 4.6 Who it is for

A selectable list, not four identical cards. Choosing a row updates one example message beside it.

| Who | Benefit | Example message |
|---|---|---|
| Freelancers | Clarify before you quote | "Need a simple portfolio site soon." |
| Developers and designers | Spot open scope early | "Make the app user-friendly." |
| Small agencies | Run every intake the same way | "Refresh our brand, you know our style." |
| Small teams | Agree on what is still undecided | "Add a dashboard before the demo." |

### 4.7 Trust and questions

- **Heading:** It asks. It doesn't guess.
- Three short statements separated by rules:
  - Clear and vague findings quote the client's words.
  - Anything not stated stays "To be confirmed".
  - Nothing is sent to your client. You decide what to copy.
- **Accordion**
  - **Where does my text go?** It is sent to Google's Gemini service for analysis. Avoid pasting passwords or confidential details.
  - **Do I need an account?** No.
  - **Is my brief saved?** Not by this version. Copy it before you close the page.
  - **Can it be wrong?** Yes. Read and correct the draft before using it.
  - **Does it price the project?** No. It helps you understand the request.

Verify the account, storage and provider answers against the finished build and the provider's terms before publishing.

### 4.8 Closing band and footer

- Full-width `unclear` amber band with `ink` text.
- **Heading:** Got a vague message waiting?
- **Button:** Create Project Brief (`ink` fill, white text)
- Footer: BriefReady, team chillalyash2005, built for Code of Duty, GitHub link (add when available).

---

## 5. Motion system

| Name | Technique | Duration |
|---|---|---|
| Highlighter sweep | `background-size` 0% to 100% | 600 ms |
| Wavy underline | SVG path `stroke-dashoffset` | 500 ms |
| Slot drop | `translateY(-16px)` and rotate to -1.5° | 350 ms |
| Button press | Move 4 px down, shadow collapses | 100 ms |
| Tab change | Sheet slides up 8 px from behind the tab | 220 ms |
| Corner lift | Folded corner grows on document hover | 180 ms |

No fade-in on every section. With `prefers-reduced-motion`, show all marks in their final state and use instant changes.

```css
.mark-confirmed {
  background: linear-gradient(var(--color-confirmed), var(--color-confirmed))
    no-repeat 0 75% / 0% 70%;
  transition: background-size 600ms var(--ease-pen);
  box-decoration-break: clone;
}
.is-marked .mark-confirmed { background-size: 100% 70%; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 6. React architecture

```
src/
  components/
    layout/     Header.tsx  Footer.tsx
    ui/         Button.tsx  Sheet.tsx  Tabs.tsx  Accordion.tsx
    demo/       MarkupDemo.tsx  MarkedMessage.tsx
                FindingPanel.tsx  MissingSlot.tsx
    sections/   Hero.tsx  VagueWords.tsx  HowItWorks.tsx
                Outputs.tsx  Audience.tsx  Trust.tsx  ClosingBand.tsx
  data/         samples.ts  content.ts
  hooks/        useMarkSequence.ts  useReducedMotion.ts  useActiveStep.ts
  types/        findings.ts
  pages/        Landing.tsx
```

### 6.1 Types

These follow the PRD schema (§9.2), so the demo and the analysis screen can share components.

```ts
export type Category = "confirmed" | "unclear" | "missing";

export type Finding =
  | {
      id: string;
      category: "confirmed" | "unclear";
      item: string;
      evidence: string;      // exact substring of the request
      explanation: string;
    }
  | { id: string; category: "missing"; item: string; reason: string };

export interface Sample {
  id: string;
  tab: string;
  request: string;
  findings: Finding[];
}
```

### 6.2 Demo content

| Tab | Request | Confirmed | Unclear | Missing |
|---|---|---|---|---|
| Restaurant | I need a modern restaurant website with online ordering, ASAP. | restaurant website; online ordering | modern; ASAP | Number of pages; menu and photos; how people pay |
| Logo | Logo and business cards within 10 days. Keep it simple. | Logo; business cards; within 10 days | simple | Brand colors; file formats; card quantity |
| Salon booking | Make us a booking page for our salon. It should look premium. | booking page; salon | premium | Services and durations; booking confirmation; deadline |

### 6.3 Rendering marks safely

```ts
type Segment = { text: string; finding?: Finding };

export function segment(request: string, findings: Finding[]): Segment[] {
  const hits = findings
    .flatMap((f) =>
      f.category === "missing"
        ? []
        : [{ f, start: request.indexOf(f.evidence), len: f.evidence.length }]
    )
    .filter((h) => h.start >= 0)
    .sort((a, b) => a.start - b.start);

  const out: Segment[] = [];
  let cursor = 0;
  for (const { f, start, len } of hits) {
    if (start < cursor) continue; // skip overlaps
    if (start > cursor) out.push({ text: request.slice(cursor, start) });
    out.push({ text: request.slice(start, start + len), finding: f });
    cursor = start + len;
  }
  if (cursor < request.length) out.push({ text: request.slice(cursor) });
  return out;
}
```

Render each marked segment as a `<button>`. Never use `dangerouslySetInnerHTML`.

### 6.4 State

Local `useState` is enough: `sampleId`, `selectedId`, `filter`, `replayKey`. The landing page makes **no backend or model calls**, so it loads fast and works during a demonstration even if the API is down. **Create Project Brief** routes to `/workspace`.

---

## 7. Responsive and accessibility

| Width | Layout |
|---|---|
| Under 640 px | One column, full-width buttons, sample tabs scroll sideways |
| 640 to 1023 px | Finding panel moves below the message |
| 1024 px and up | Two columns, sticky visual in How it works |

- Visible 3 px `plum` focus ring with 2 px offset.
- Touch targets at least 44 px.
- One `h1`, ordered headings, landmarks and a skip link.
- Tabs and accordion follow standard keyboard patterns.
- Marked phrases have labels such as "modern, unclear. Show explanation".
- The side panel uses `aria-live="polite"`.
- Hover actions also work on tap and focus.

---

## 8. Build order and acceptance

| Priority | Work |
|---|---|
| 1 | Tokens, header, hero text, button routing |
| 2 | Markup demo with one sample |
| 3 | How it works, outputs tabs, closing band |
| 4 | Other samples, vague-word interaction, audience list, accordion |

If time is short, stop after priority 3. The page is already complete enough to show.

**Done when**

- [ ] A first-time visitor can name the three finding types after viewing the hero.
- [ ] Every Confirmed and Unclear demo item matches text in its request.
- [ ] The whole page works by keyboard and with reduced motion.
- [ ] No horizontal scrolling at 360 px.
- [ ] No blue, dark theme, emojis or unsupported claims.
- [ ] Lighthouse accessibility score of 95 or higher (a target to test).
