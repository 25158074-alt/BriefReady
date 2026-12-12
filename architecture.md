# BriefReady — Architecture and design

## Product and technical architecture

BriefReady is a single-page, browser-only React + TypeScript + Vite tool for turning one pasted client request into a traceable, editable draft brief. The user request and all derived state remain in React memory in the current tab. There is no server, database, account, external integration, third-party API, analytics, or browser storage. Reloading or closing the tab discards the request.

The processing pipeline is `Paste → Segment → Classify → Draft → Edit → Copy`. Pure domain functions segment the request, recognize only explicit evidence patterns, flag selected vague terms, conservatively classify ambiguity, and create draft text, checklist suggestions, and ranked client questions. Every Confirmed or Unclear finding links to an exact source excerpt. Missing facts remain explicitly unset; the generated brief uses “To be confirmed.” The UI presents the source request beside the findings and editable outputs. Copy actions use the Clipboard API with a visible fallback/error state.

The first build uses Vite, React, TypeScript, Lucide icons, and locally bundled IBM Plex Sans font files. It has no backend. Source is organized into `src/domain` (analysis and tests), `src/components` (review and editable output UI), and `src` (application shell and styles). `public/manus-routes.json` contains the single `/` route. Vite serves on port 3000 and builds static output to `dist`.

## Design direction: Signal Desk

**Design Movement:** A contemporary operations console influenced by editorial data tools and field-note software: precise, quiet, and legible rather than futuristic or playful.

**Core Principles:**
1. Evidence before interpretation: show the request phrase adjacent to each conclusion.
2. Gaps are first-class: missing information remains visible and never silently becomes a default.
3. Dense but calm: clear hierarchy, compact metadata, and generous separation between decision areas.
4. User control: every proposed brief, checklist item, and question is editable before copying.

**Color Philosophy:** Cool slate and blue-gray surfaces convey focus and operational clarity; off-white canvas panels preserve reading comfort. A disciplined green marks grounded confirmation, amber indicates ambiguity or caution, and coral-red marks missing decisions. Status color is always paired with text and iconography. Use dark ink for primary controls and avoid excessive gradients.

**Layout Paradigm:** A working desk rather than a centered marketing page. A narrow persistent top bar anchors the tool; a two-column request-and-evidence workspace occupies the first working band; the editable brief and client questions sit below as a preparation area. At narrow widths, columns stack in workflow order. Keep the source request visible while reviewing on desktop.

**Signature Elements:** (1) a small ruled “evidence rail” connecting findings to quoted phrases, (2) square status chips with explicit labels and counts, and (3) hairline dividers and compact index labels reminiscent of analyst notebooks.

**Interaction Philosophy:** Direct manipulation, no hidden automation. Review is initiated explicitly. Findings can jump-focus their source phrase in the input. Edits remain in the current tab; copying is explicit and produces a brief confirmation. Avoid auto-save, persistent drafts, and auto-approval.

**Animation:** Brief, functional transitions only: status counts ease in, focused evidence receives a short highlight, and copy feedback fades in. Respect `prefers-reduced-motion`; never animate content in a way that makes the source hard to follow.

**Typography System:** Locally bundled IBM Plex Sans. Use a compact medium-weight face for labels, a clear semibold for section titles, and regular body text with comfortable line height. Reserve modestly tracked uppercase for metadata labels, not paragraphs.

**Brand Essence:** A privacy-first brief review desk for independent builders and small teams, distinct because every conclusion is tied to what the client actually said. Personality: exact, calm, accountable.

**Brand Voice:** Headlines are plain and action-oriented; controls say exactly what happens; uncertainty is communicated without blame. Example lines: “Make the open decisions visible.” “This phrase is too broad to confirm yet.”

**Wordmark & Logo:** A compact “B” monogram built from two offset evidence bars inside a squared frame; use it as a restrained mark beside the BriefReady wordmark. Do not use generic sparkle or robot imagery.

**Signature Brand Color:** Signal navy `#27364A`, supported by a cool pale-blue workspace `#E9F1F5` and restrained status accents.
