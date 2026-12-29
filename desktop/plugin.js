import { THEMES_AREA } from '@hermes/plugin-sdk'

// Original palette based on the requested dark chat style.
// The theme never modifies Hermes settings, sessions, or gateway state.
const colors = {
  background: '#121212', foreground: '#F6F6F6',
  card: '#202020', cardForeground: '#F6F6F6',
  muted: '#202020', mutedForeground: '#B1B1B1',
  popover: '#202020', popoverForeground: '#F6F6F6',
  primary: '#C92338', primaryForeground: '#FFFFFF',
  secondary: '#252525', secondaryForeground: '#F6F6F6',
  accent: '#292929', accentForeground: '#F6F6F6',
  border: '#363636', input: '#363636', ring: '#F69BA8',
  destructive: '#B91C36', destructiveForeground: '#FFFFFF',
  midground: '#C92338', midgroundForeground: '#FFFFFF',
  composerRing: '#363636',
  sidebarBackground: '#101010', sidebarBorder: '#282828',
  userBubble: '#C92338', userBubbleBorder: '#C92338'
}
const typography = {
  fontSans: 'system-ui, "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, Consolas, monospace'
}

// Hermes applies customCSS only while this theme is selected. Shared
// transcript hooks serve both shells; portal tokens supplement the redesign.
// Missing markup on older releases falls back to the native theme palette.
const customCSS = `
:root[data-hermes-theme="ega-grok-dark"] {
  --ega-chat-bg: #121212;
  --ega-sidebar: #101010;
  --ega-card: #202020;
  --ega-fg: #F6F6F6;
  --ega-muted: #B1B1B1;
  --ega-accent: #C92338;
  --ega-border: #363636;
  --composer-width: 48rem;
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
  --portal-raw-accent: var(--ega-accent);
  --portal-raw-accent-on: #FFFFFF;
  --portal-raw-accent-ink-dark: #F69BA8;
  --portal-raw-accent-ink-light: #C92338;
  --portal-font-body: var(--dt-font-sans);
  --portal-font-display: var(--dt-font-sans);
  --portal-composer-fill: var(--ega-card);
  --portal-composer-cta-fill: var(--ega-accent);
  --portal-composer-cta-ink: #FFFFFF;
  --portal-stroke-divider: #282828;
}
:root[data-hermes-theme="ega-grok-dark"] [data-slot="aui_thread-content"] {
  width: 100%;
  max-width: 48rem;
  margin-inline: auto;
  padding-inline: clamp(0.5rem, 2vw, 1rem);
  box-sizing: border-box;
}
:root[data-hermes-theme="ega-grok-dark"] [data-slot="aui_user-bubble-actions"] {
  max-width: min(35rem, 86%);
  margin-inline-start: auto;
}
:root[data-hermes-theme="ega-grok-dark"] [data-slot="aui_user-message-root"] .composer-human-message {
  background: var(--ega-accent);
  color: #FFFFFF;
  border: 1px solid transparent;
  border-radius: 1.125rem;
  padding: 0.65rem 0.85rem;
  box-shadow: none;
  overflow-wrap: anywhere;
}
:root[data-hermes-theme="ega-grok-dark"] [data-slot="aui_user-message-root"] .composer-human-message :is(a, .ref) {
  color: #FFFFFF;
  text-decoration: underline;
}
:root[data-hermes-theme="ega-grok-dark"] [data-slot="aui_assistant-message-content"] > .aui-md {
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
:root[data-hermes-theme="ega-grok-dark"] [data-slot="aui_assistant-message-content"] :is(pre, table) {
  max-width: 100%;
  overflow-x: auto;
}
:root[data-hermes-theme="ega-grok-dark"] [data-slot="composer-surface"] {
  border-radius: 1.5rem;
  background-color: var(--ega-card);
  border-color: var(--ega-border);
  box-shadow: none;
}
/* The portal shell otherwise wins on specificity and paints a square bottom
   with a spectrum edge. Override just the presentation; keep native input,
   shortcuts, drag, focus, approvals, and pop-out behavior. */
:root[data-hermes-theme="ega-grok-dark"][data-shell="portal"] {
  --portal-skin-window: var(--ega-chat-bg);
}
:root[data-hermes-theme="ega-grok-dark"][data-shell="portal"] [data-redesigned-composer] [data-slot="composer-surface"] {
  border: 1px solid var(--ega-border);
  border-radius: 1.5rem;
  box-shadow: none;
}
:root[data-hermes-theme="ega-grok-dark"][data-shell="portal"] [data-redesigned-composer] [data-slot="composer-surface"]:focus-within {
  border-color: #F69BA8;
}
:root[data-hermes-theme="ega-grok-dark"][data-shell="portal"] .portal-composer-edge {
  background: var(--ega-accent);
  border-radius: 0 0 1.5rem 1.5rem;
}
/* The redesign's agent cards expect an image layer (not a plain color).
   Flat gradients satisfy that contract and preserve native active/hover
   and busy-state rendering without reimplementing the agent roster. */
:root[data-hermes-theme="ega-grok-dark"][data-shell="portal"] .portal-sidebar {
  --portal-sidebar-background: var(--ega-sidebar);
  --portal-sidebar-agent-fill: linear-gradient(var(--ega-sidebar), var(--ega-sidebar));
  --portal-sidebar-agent-fill-open: linear-gradient(#282828, #282828);
  --portal-sidebar-agent-fill-bot: linear-gradient(#282828, #282828);
  --portal-sidebar-agent-rule: transparent;
  --portal-sidebar-agent-rule-open: #363636;
  --portal-sidebar-agent-rule-bot: #363636;
  --portal-sidebar-agent-radius: 0.75rem;
  --portal-sidebar-agent-shadow: none;
  --portal-sidebar-agent-texture-opacity: 0;
  --portal-sidebar-agent-subtitle: var(--ega-muted);
  --portal-sidebar-agent-subtitle-open: var(--ega-muted);
}
:root[data-hermes-theme="ega-grok-dark"][data-shell="portal"] .portal-sidebar [data-slot="agent-heading"] {
  border-radius: var(--portal-sidebar-agent-radius);
}
:root[data-hermes-theme="ega-grok-dark"] :is([data-slot="dropdown-menu-content"], [data-slot="popover-content"], [data-slot="context-menu-content"]) {
  border-radius: 0.875rem;
  background-color: var(--ega-card);
  border-color: var(--ega-border);
}
:root[data-hermes-theme="ega-grok-dark"] [data-tour="sessions-sidebar"] .row-hover {
  border-radius: 0.75rem;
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
