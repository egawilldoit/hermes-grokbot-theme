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

### 0.1.1 source and browser evidence

Source baseline: Hermes v1.1.2, commit [d8778557d325ba4ad5c7da02ec9717c7e7b72e66](https://github.com/NousResearch/hermes-agent/tree/d8778557d325ba4ad5c7da02ec9717c7e7b72e66).

- The [theme context](https://github.com/NousResearch/hermes-agent/blob/v1.1.2/apps/desktop/src/themes/context.tsx) sets the root skin identifier and applies/clears customCSS.
- The [redesigned composer](https://github.com/NousResearch/hermes-agent/blob/v1.1.2/apps/desktop/src/app/redesign/portal-composer.css) applies shell-scoped radius and gradient edge rules with higher specificity than our original shared composer selector.
- The [portal roster tokens](https://github.com/NousResearch/hermes-agent/blob/v1.1.2/apps/desktop/src/app/redesign/tokens/sidebar.css) and [agent heading stylesheet](https://github.com/NousResearch/hermes-agent/blob/v1.1.2/apps/desktop/src/app/chat/sidebar/portal/portal-sidebar.css) use image layers, distinct active/idle state and texture strength. The theme overrides these tokens locally, without replacing controls.

Local Chromium 161.0.8219.4: before changes, the 2 new redesigned tests failed on 0px bottom radius and unstyled agent card radius respectively. After the changes all 4 fixture tests pass, including stock theme reset, narrow width and native-shaped approval/alert visibility. 5 contract tests also pass.

The fixture deliberately does not run Hermes, the gateway, real messages, or any external provider. It neither proves native Windows rendering nor functional integration. No live app is modified.

Next acceptance: use the [Hermes Desktop Rig](https://hermesagent.com/docs/developer-guide/desktop-rig) with isolated homes and fake model, then a Windows test on both shells. No unverified real-app claim is allowed.

### 0.1.2 native accent and conversation geometry

The [official Grok Bot product](https://grok.com/product/bot) emphasizes conversational handoffs and visible approvals; the owner-supplied reference shows narrow, content-sized colored sent bubbles and neutral replies. Keep permissions and native approval cards intact instead of cloning the product's runtime.

At the pinned Hermes v1.1.2 source:
- [theme context](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/themes/context.tsx) and [accent persistence](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/themes/persist-accent.ts) use `<base>-accent-<hex>` theme copies per agent and expose contrast-adjusted `--dt-primary-solid` plus foreground. Scope both base and native retints, consume those tokens, and retain the neutral UI. No agent identity, avatar, private state or preference writes.
- [stage CSS](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/app/chat/stage.css) derives one conversation column for the dock and transcript; [reading-width store](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/store/portal-reading-width.ts) exposes Wide/Full choices. Default to 48rem, preserve the explicit choices. The native dock keeps its existing 10px outer allowance.
- [redesigned transcript](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/components/assistant-ui/thread/redesign.css) reserves a corner for the pinned-message control. Keep it; shrink-wrap short user and assistant bubbles, bound long content to 35rem and align attachments.

New red-phase evidence on Chromium 161.0.8219.4: three added cases failed on an accent variant becoming stock grey, oversized short Classic bubble, and 970px dock vs 768px transcript. Green: all 7 browser fixtures and 5 contract tests passed. Also exercises blue and green sample accent tokens, unrelated-theme isolation, pinned message clearance, long text, and compact/Wide/Full geometry. This is a reduced browser fixture, not a verified full Electron/Windows app run. Automatic mapping of avatar color to message color remains outside scope.

### 0.1.3 native roster and Overview presentation

[Hermes Desktop documentation](https://hermesagent.com/docs/user-guide/desktop) and [Agents guide](https://hermesagent.com/docs/user-guide/bot-mode) confirm that Redesigned already has a native chat Overview pane with routines; Classic uses the Bots roster and native Routines tile. Reuse them instead of an extra pane whose close action could disable the theme or a duplicated agent UI.

At v1.1.2, the [Classic bot row](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/plugins/hermes-bots/bot-row.tsx) renders a draggable native row with `data-roster-key`, canonical preview, avatar, status and pin. The [Redesigned Overview component](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/app/redesign/overview-pane.tsx) already renders the selected agent and live status, Needs you, agent screen, routines, item filters and library items. Theme precisely those surfaces, without changing selection, routing, labels, status values, focus actions, or visibility. No data calls or mutations are added.

Red phase: two new browser fixtures failed on stock 6px Classic roster radius and stock blue-grey Overview background. Green phase: all 9 Chromium fixtures and 5 contract checks passed, including visible native-shaped approval/routine/file controls, keyboard focus and stock-theme reset. No new side pane or artificial status/metrics. The fixture is synthetic; actual Hermes Desktop and Windows acceptance remains outstanding.

### 0.1.4 Windows feedback: native accents and sidebar density

The owner confirmed the v0.1.3 chat applied in the actual Windows redesigned interface, but the sidebar still looked too similar to stock and the entire brand became red. The Hermes v1.1.2 [portal accent store](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/store/portal-accent.ts) and [raw shell tokens](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/app/redesign/tokens/raw.css) expose a separate native shell accent independent of the selected profile skin. Remove the theme's global accent and CTA overrides. Use that shell's fill, matching ink, and focus-ring token directly for redesigned chat presentation; Classic continues to use its theme accent. The base theme uses the Hermes brand blue seed, keeping semantic destructive red distinct.

The [sidebar style store](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/store/portal-sidebar-style.ts) preserves Cards, Slim and Rows; the [sidebar tokens](https://github.com/NousResearch/hermes-agent/blob/d8778557d325ba4ad5c7da02ec9717c7e7b72e66/apps/desktop/src/app/redesign/tokens/sidebar.css) expose the avatar and padding sizes. Improve responsive avatar dimensions to 40, 32, and 28 px respectively at desktop width; smaller windows retain space for controls. Rounded chat rows and flat agent cards keep the native selection, expand/collapse, grouping, search, pin and drag behavior. No full roster replacement, color-setting writes, or new runtime dependency.

Red: the native-shell accent test observed forced crimson, avatar test observed only 32 px in Cards, and base palette/focus expectations failed. Green: 6 contract + 11 Chromium fixture tests pass, including conflicting profile retints, native accent swatches, bright accent contrasting text, three distinct sidebar densities, narrow-width and existing control visibility. Windows acceptance of v0.1.4 remains pending.

### 0.2.0 Bot chats sidebar

The owner supplied a second reference: a flat messaging list with a pinned bot on top, grey sent bubbles and a compact profile. Theme CSS cannot add previews to the Redesigned sidebar, so this release registers one documented `panes` contribution docked with the native `sessions` pane. The native sidebar is never replaced or hidden.

- Data: `profiles.list` through `host.requestProfile`, once per reachable machine, every 30 seconds and after `sessions.changed`. A preview is the `canonical_session` one, never `last_session`, so it always matches what a click opens.
- When Hermes has folded the sidebar away in a small window, the navigation entry shows the same list as a page.
- Opening: the Bot Chat is looked up by exact title at click time. If the bot is known to have one and it cannot be confirmed, opening is refused rather than creating a second. Creation is single-flight, and a chat created elsewhere at the same moment wins.
- Phase 1's "no session data read" rule no longer applies to this pane. It still has no network, storage or DOM access of its own; its only stored value is that the tab was shown once.
- The guard against hiding controls now checks the CSS applied to Hermes. The pane may hide parts of its own rows, such as the idle dot.
- Link text in replies uses the light accent ink, because the solid blue was hard to read on a dark card.

Not verified: the native Windows app, and more than one machine outside unit tests.

### 0.3.0 Faces and one finish

The owner asked for characters like their reference and a smoother, better organized theme.

- Faces are CSS over the native `AgentOrb`, which publishes `data-avatar-index`, `data-mask` and `data-inverted`. The last digit of the index picks one of ten generated outlines. No setting is written, photos have no index and are untouched, and other themes keep the stock pictures. Classic's own Bots tab draws its own characters and keeps them.
- Corners, hairlines, surface light, shadows, type weights and motion are defined once (`finishCSS`) and applied through the redesign's tokens. Mona Sans is the font already bundled with Hermes.
- The colored line under the composer is replaced by an accent focus border and glow. Links, focus, buttons and counts still follow the user's accent.
- Agent cards keep their outline as a neutral hairline.
- Only hover and an active turn animate. `prefers-reduced-motion` disables all of it.

### 0.4.0 Side threads

- A bot's row always opens its main Bot Chat, whichever thread was open before. Side threads sit under the bot, closed by default, behind an arrow shown when `profiles.list` reports one (`last_session`). They open by themselves only while one of them is on screen.
- `session.list` answers running chats (`scope: live`) and closed ones (`scope: stored`) separately, so both are read. Reading only the default hides most threads after a restart. Lists load on demand, not on every roster poll.
- The main chat, scheduled runs, helper-agent runs and empty drafts are left out. All chats still shows everything Hermes lists.
- A thread opens in the bot's workspace under its own title, never the Bot Chat title.
