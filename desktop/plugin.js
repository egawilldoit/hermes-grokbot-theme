import { THEMES_AREA } from '@hermes/plugin-sdk'

// Original palette based on the requested dark chat style.
// The theme never modifies Hermes settings, sessions, or gateway state.
const colors = {
  background: '#121212', foreground: '#F6F6F6',
  card: '#202020', cardForeground: '#F6F6F6',
  muted: '#202020', mutedForeground: '#B1B1B1',
  popover: '#202020', popoverForeground: '#F6F6F6',
  primary: '#0053FD', primaryForeground: '#FFFFFF',
  secondary: '#252525', secondaryForeground: '#F6F6F6',
  accent: '#292929', accentForeground: '#F6F6F6',
  border: '#363636', input: '#363636', ring: '#8585FF',
  destructive: '#B91C36', destructiveForeground: '#FFFFFF',
  midground: '#0053FD', midgroundForeground: '#FFFFFF',
  composerRing: '#363636',
  sidebarBackground: '#101010', sidebarBorder: '#282828',
  userBubble: '#0053FD', userBubbleBorder: '#0053FD'
}
const typography = {
  fontSans: 'system-ui, "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, Consolas, monospace'
}

// Hermes applies customCSS only while this theme is selected. Shared
// transcript hooks serve both shells; portal tokens supplement the redesign.
// Missing markup on older releases falls back to the native theme palette.
const customCSS = `
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) {
  --ega-chat-bg: #121212;
  --ega-sidebar: #101010;
  --ega-card: #202020;
  --ega-fg: #F6F6F6;
  --ega-muted: #B1B1B1;
  /* Hermes v1.1.2 names saved per-profile retints <base>-accent-<hex>
     and exposes a contrast-adjusted solid accent and its matching ink.
     Let the host choose them; the fallback preserves our base palette. */
  --ega-accent: var(--dt-primary-solid, #0053FD);
  --ega-accent-ink: var(--dt-primary-solid-foreground, #FFFFFF);
  --ega-focus: var(--dt-ring, #8585FF);
  --ega-border: #363636;
  --ega-chat-width: 48rem;
  --composer-width: var(--ega-chat-width);
  --ui-bg-chrome: var(--ega-chat-bg);
  --ui-bg-sidebar: var(--ega-sidebar);
  --ui-chat-surface-background: var(--ega-chat-bg);
  --ui-sidebar-surface-background: var(--ega-sidebar);
  --ui-widget-surface-background: var(--ega-card);
  --ui-text-primary: var(--ega-fg);
  --ui-text-secondary: var(--ega-muted);
  --ui-text-tertiary: var(--ega-muted);
  --ui-chat-bubble-background: var(--ega-accent);
  --ui-chat-bubble-opaque-background: var(--ega-accent);
  --ui-row-hover-background: #202020;
  --ui-row-active-background: #282828;
  --portal-font-body: var(--dt-font-sans);
  --portal-font-display: var(--dt-font-sans);
  --portal-composer-fill: var(--ega-card);
  --portal-stroke-divider: #282828;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_thread-content"] {
  width: 100%;
  max-width: var(--ega-chat-width);
  margin-inline: auto;
  padding-inline: clamp(0.5rem, 2vw, 1rem);
  box-sizing: border-box;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_user-bubble-actions"] {
  width: fit-content;
  min-width: 0;
  max-width: min(35rem, 86%);
  margin-inline-start: auto;
  align-self: flex-end;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_user-message-root"] .composer-human-message {
  background: var(--ega-accent);
  color: var(--ega-accent-ink);
  border: 1px solid transparent;
  border-radius: 1.125rem;
  padding: 0.65rem 0.85rem;
  box-shadow: none;
  overflow-wrap: anywhere;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_user-message-root"] .composer-human-message :is(a, .ref) {
  color: var(--ega-accent-ink);
  text-decoration: underline;
}
/* Match the width of file/image rows to the outgoing message, and leave
   the native pin control its own corner rather than covering the text. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_user-message-attachments"] {
  width: fit-content;
  max-width: min(35rem, 86%);
  margin-inline-start: auto;
  align-self: flex-end;
  justify-content: flex-end;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_user-message-root"] .composer-human-message:has(~ [data-slot="aui_user-prompt-pin"]) {
  padding-inline-end: 2rem;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_assistant-message-content"] > .aui-md {
  width: fit-content;
  max-width: min(35rem, 92%);
  min-width: 0;
  box-sizing: border-box;
  background-color: var(--ega-card);
  color: var(--ega-fg);
  border: 1px solid #292929;
  border-radius: 1.125rem;
  padding: 0.65rem 0.85rem;
  overflow-wrap: anywhere;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_assistant-message-content"] :is(pre, table) {
  max-width: 100%;
  overflow-x: auto;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="composer-surface"] {
  border-radius: 1.5rem;
  background-color: var(--ega-card);
  border-color: var(--ega-border);
  box-shadow: none;
}
/* The portal shell otherwise wins on specificity and paints a square bottom
   with a spectrum edge. Override just the presentation; keep native input,
   shortcuts, drag, focus, approvals, and pop-out behavior. */
/* The stage shares this variable between transcript and dock. Change only
   the comfortable default; existing Wide and Full preferences still win. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"]:not([data-portal-reading-width="wide"], [data-portal-reading-width="full"]) {
  --portal-column-conversation: var(--ega-chat-width);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] {
  /* Redesigned owns its accent independently of the profile skin. Follow its
     native swatch/custom colour and matching readable ink, instead of pushing
     the theme's seed into the brand, buttons, counts or agent outlines. */
  --ega-accent: var(--portal-raw-accent, var(--dt-primary-solid, #0053FD));
  --ega-accent-ink: var(--portal-raw-accent-on, var(--dt-primary-solid-foreground, #FFFFFF));
  --ega-focus: var(--portal-focus-ring-color, var(--dt-ring, #8585FF));
  --portal-skin-window: var(--ega-chat-bg);
  --composer-width: var(--portal-column-conversation, var(--ega-chat-width));
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] [data-chat-surface] [data-slot="aui_thread-content"] {
  max-width: var(--portal-conversation-column, var(--ega-chat-width));
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] [data-redesigned-composer] [data-slot="composer-surface"] {
  border: 1px solid var(--ega-border);
  border-radius: 1.5rem;
  box-shadow: none;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] [data-redesigned-composer] [data-slot="composer-surface"]:focus-within {
  border-color: var(--ega-focus);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-composer-edge {
  background: var(--ega-accent);
  border-radius: 0 0 1.5rem 1.5rem;
}
/* The redesign's agent cards expect an image layer (not a plain color).
   Flat gradients satisfy that contract and preserve native active/hover
   and busy-state rendering without reimplementing the agent roster. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-sidebar {
  --portal-sidebar-background: var(--ega-sidebar);
  --portal-sidebar-agent-fill: linear-gradient(var(--ega-sidebar), var(--ega-sidebar));
  --portal-sidebar-agent-fill-open: linear-gradient(#282828, #282828);
  --portal-sidebar-agent-fill-bot: linear-gradient(#282828, #282828);
  --portal-sidebar-agent-rule: transparent;
  --portal-sidebar-agent-rule-open: #363636;
  --portal-sidebar-agent-rule-bot: #363636;
  --portal-sidebar-agent-radius: 0.875rem;
  --portal-sidebar-agent-avatar: clamp(1.75rem, 2.2vw, 2.5rem);
  --portal-sidebar-agent-pad-block: 0.5rem;
  --portal-sidebar-chat-radius: 0.625rem;
  --portal-sidebar-row-radius: 0.625rem;
  --portal-sidebar-agent-shadow: none;
  --portal-sidebar-agent-texture-opacity: 0;
  --portal-sidebar-agent-subtitle: var(--ega-muted);
  --portal-sidebar-agent-subtitle-open: var(--ega-muted);
}
/* Slim and Rows remain distinct native preferences; only improve their
   avatar size and card rhythm. At phone width leave space for the actions. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"][data-portal-sidebar="slim"] .portal-sidebar {
  --portal-sidebar-agent-avatar: clamp(1.5rem, 2vw, 2rem);
  --portal-sidebar-agent-pad-block: 0.375rem;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"][data-portal-sidebar="rows"] .portal-sidebar {
  --portal-sidebar-agent-avatar: clamp(1.25rem, 1.8vw, 1.75rem);
  --portal-sidebar-agent-pad-block: 0.25rem;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-sidebar [data-slot="agent-heading"] {
  border-radius: var(--portal-sidebar-agent-radius);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) :is([data-slot="dropdown-menu-content"], [data-slot="popover-content"], [data-slot="context-menu-content"]) {
  border-radius: 0.875rem;
  background-color: var(--ega-card);
  border-color: var(--ega-border);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-tour="sessions-sidebar"] .row-hover {
  border-radius: 0.75rem;
}
/* Classic's built-in Bots roster already has real previews, avatars, status,
   pin/drag and canonical chat routing. Style the existing row, not its data. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]):not([data-shell="portal"]) button[data-roster-key] {
  min-height: 3.25rem;
  border-radius: 0.75rem;
  padding-inline: 0.625rem;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]):not([data-shell="portal"]) button[data-roster-key]:focus-visible {
  outline: 2px solid var(--ega-focus);
  outline-offset: -2px;
}
/* Redesigned already ships an Overview pane with the agent, Needs you,
   computer, routines, and library items. Keep the native interactions and
   status semantics; change only the profile-area surfaces and visual rhythm. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview {
  background: var(--ega-sidebar);
  color: var(--ega-fg);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-inner {
  padding-inline: 0.875rem;
  padding-block-end: 0.875rem;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-agent {
  text-align: center;
  align-items: center;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-name {
  max-width: 100%;
  overflow-wrap: anywhere;
  font-weight: 600;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-section-label {
  color: var(--ega-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: normal;
  text-transform: none;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-card {
  background: var(--ega-card);
  border: 1px solid var(--ega-border);
  border-radius: 0.875rem;
  box-shadow: none;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-needs {
  border-radius: 0.875rem;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-filter-chip {
  border-radius: 999px;
  color: var(--ega-muted);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-filter-chip[aria-pressed="true"] {
  background: #282828;
  color: var(--ega-fg);
  border-color: var(--ega-border);
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview :is(button, [role="button"], [role="switch"]):focus-visible {
  outline: 2px solid var(--ega-focus);
  outline-offset: 2px;
}

`

export default {
  id: 'ega-hermes-grok-theme',
  name: 'EGA Grok-inspired Theme',
  defaultEnabled: false,
  register(ctx) {
    ctx.register({
      id: 'grok-dark',
      area: THEMES_AREA,
      data: {
        name: 'ega-grok-dark',
        label: 'EGA Grok Dark',
        description: 'A calm, chat-first dark theme for Hermes Desktop.',
        colors, darkColors: colors, typography, customCSS
      }
    })
  }
}
