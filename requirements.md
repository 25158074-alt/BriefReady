# BriefReady — Product requirements

## Purpose and audience

BriefReady helps freelancers and small teams turn one vague project request from chat or email into a clearer, client-ready draft. It makes confirmed details, ambiguous language, missing decisions, and the source evidence visible before build work begins. It is a drafting and review aid, not a scope contract and not an approver of scope.

## Required user flow

1. The user pastes one project request into the browser.
2. The request is shown beside a review initiated by the user.
3. Each review point is labelled **Confirmed**, **Unclear**, or **Missing**.
4. Confirmed and Unclear findings show the exact supporting phrase from the pasted request. Missing findings do not invent a phrase or value.
5. Vague uses of “modern,” “simple,” and “ASAP” (case-insensitive, including common inflections) are flagged for clarification.
6. BriefReady drafts an editable project brief with unresolved facts left as “To be confirmed.”
7. It suggests an editable deliverables checklist and short, prioritized client questions.
8. The user can copy the draft brief or question list with one click.

The user remains responsible for reviewing and approving every detail. Anything not explicitly supported by sufficiently concrete request text must remain Unclear or Missing rather than being presented as Confirmed.

## Privacy and scope constraints

- The MVP is a browser-only React, TypeScript, and Vite application.
- Pasted text and analysis stay in the current browser tab and are never transmitted, logged, or saved to local/session storage, cookies, or a server.
- No account/sign-in, server, database, external integration, third-party API, stored client projects, or AI service is included.
- Reloading or closing the tab discards the working request and edits.
- The product handles one request at a time.

## Acceptance checks

- A concrete field is marked Confirmed only when a recognized explicit phrase supports it; its quote is an exact substring of the input.
- An ambiguous or vague field is marked Unclear and shows the exact phrase; vague-term flags never count as confirmation.
- Absent fields are marked Missing and shown as “To be confirmed” in the draft.
- Contradictory, borderline, or unsupported claims are not silently resolved by the tool.
- The input remains visible beside its analysis in the desktop review view.
- Brief, checklist, and questions can be edited before copying.
- Copy actions operate on the current editable content and show success/failure feedback.
- The workflow remains usable on a narrow mobile viewport and supports keyboard focus, visible labels, and reduced-motion preferences.
- No request text is written to persistent browser storage or sent over a network by application logic.
