# EGA Grok theme: design and delivery plan

## Objective

Make Hermes feel like a simple, focused messaging app without replacing its session or gateway architecture. The supplied dark reference shows flat charcoal backgrounds, a roster with colored agent avatars and last-message previews, a centered narrow conversation, right-aligned accent bubbles, left-aligned neutral replies, unobtrusive run status, a pill composer and an optional right-side agent profile. The current Hermes Classic and Redesigned layouts differ, but shared chat components and native extension points allow one theme package.

## Approach

- Adopt: native desktop theme + scoped customCSS, shared components first, redesigned portal tokens as a shell-specific layer. No auto-selection and no forced switch to Classic.
- Reject: importing the old Bot Kit override as-is: it deliberately changes the user's Redesigned setting. It also replaces a large native surface, increasing regression risk.
- Defer: standalone web UI or a full replacement route. These add routing, permissions, session lifecycle, and compatibility work far beyond a visual theme.

Phase 1 ships palette, typography, shared transcript width, conversation bubble styling, composer, menus and modest roster rounding. Native behavior and host layout remain intact. If a selector changes, it should fall back to core appearance instead of changing app state.

## Delivery slices

1. Foundation: opt-in theme, scoped styling, contrast, offline operation. Both shells targeted; verify actual runtime before release.
2. Agent roster: avatar and color, title, one-line latest preview, selected state, meaningful busy/wait dots, search/new control, preserving native machine groupings and accessibility. Use documented SDK decorations where possible; no scraping or duplicating chat state.
3. Chat details: per-agent color (only via supported theme/profile API), scroll-safe long messages, expandable work detail, markdown, attachments, run status, composer and model/reasoning actions. Do not hide approvals, warnings or failures.
4. Optional profile panel using documented pane contributions; existing native routines, activity, library and permissions actions. Gateway state read-only unless user clicks a native action.
5. Light variant, visual polish, accessibility, version compatibility and packaging. Avoid user screenshots and brand assets in the repository.

## Release gates

Every PR: test exact changes and use an isolated disposable Hermes fixture. No real bot sends, no remote configuration modifications, no gateway restart, no install into a live profile without owner approval.

| Check | Classic | Redesigned |
|---|---|---|
| Plugin registers and theme selection works | Pending real runtime | Pending real runtime |
| Other theme restores stock UI | Pending | Pending |
| Thread history, scroll and long text | Pending | Pending |
| Composer, attachment, model, effort, voice, stop | Pending | Pending |
| Approval/question/error card remains visible | Pending | Pending |
| Agent groups, connection state, roster search | Pending | Pending |
| Split view, right pane, resize, keyboard | Pending | Pending |

Test Windows 11 at 1280×720 and 1920×1080, plus narrow window; then Linux/macOS if possible. Verify Simple and Advanced in each shell. Test current Hermes version and oldest supported version; record exact Desktop build rather than assuming gateway version equals desktop build. Use the official Hermes Desktop rig if available (headless desktop with synthetic sessions and spend-free model). Include sanitized before/after screenshots and exact test results. Stage UI-only changes in separate branches and merge only their verified scope.

## Security and accessibility

No model/provider/auth/session data read in Phase 1. No network, DOM scripts, store patching, credentials, external assets or config writes. CSS exists through theme registration and is constrained to theme root. All native controls remain visible and keyboard-operable; contrast tests cover five foreground/background pairs. No official affiliation or xAI assets.
