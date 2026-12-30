import * as sdk from '@hermes/plugin-sdk'
import { createElement as h, useEffect, useMemo, useRef, useState } from 'react'

const { THEMES_AREA } = sdk
const PLUGIN_ID = 'ega-hermes-grok-theme'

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
  // Mona Sans ships with Hermes; nothing is downloaded.
  fontSans: '"Mona Sans", system-ui, "Segoe UI", sans-serif',
  fontMono: 'ui-monospace, Consolas, monospace'
}

// Bot faces. Hermes draws every bot picture with one component that publishes
// the picture number and colour the user chose. The theme redraws those as
// simple faces, so Hermes' own picture, colour and Invert controls keep working
// everywhere. Photos the user uploaded are left alone. Shapes are original.
const svgUrl = body =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${body}</svg>`)}")`

/** A smooth closed outline from a radius for each angle. */
function outline(radius, points = 40) {
  const spots = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2
    const size = radius(angle)

    return [20 + Math.cos(angle) * size, 20 + Math.sin(angle) * size]
  })
  const middle = i => spots[i].map((value, axis) => (value + spots[(i + 1) % points][axis]) / 2)
  const at = pair => pair.map(value => value.toFixed(1)).join(' ')

  return `M${at(middle(points - 1))}${spots.map((spot, i) => `Q${at(spot)} ${at(middle(i))}`).join('')}Z`
}

const lobes = (count, depth, size, turn = 0) => angle => size * (1 + depth * Math.cos(count * (angle + turn)))
const oval = (wide, tall, turn, power = 2) => angle => {
  const a = Math.abs(Math.cos(angle + turn) / wide) ** power
  const b = Math.abs(Math.sin(angle + turn) / tall) ** power

  return (a + b) ** (-1 / power)
}

// Picked by the last digit of the picture number.
const faceShapes = [
  lobes(1, 0, 18.5),
  lobes(3, 0.1, 17.6, 0.5),
  lobes(5, 0.15, 17, 0.2),
  oval(19.5, 14, 0.3, 2.6),
  lobes(6, 0.055, 18.4, 0.15),
  angle => 17.4 * (1 + 0.13 * Math.cos(angle + 2.1) ** 3 + 0.03 * Math.cos(2 * angle)),
  lobes(4, 0.16, 17, 0.6),
  oval(18, 18, 0.25, 3.4),
  lobes(7, 0.1, 17.6, 0.3),
  oval(15, 19.3, -0.35, 2.3)
].map(shape => svgUrl(`<path d="${outline(shape)}"/>`))

const faceColors = {
  blue: '#2F8BFF', violet: '#A07BFF', pink: '#FF4FA3', red: '#FF4550',
  orange: '#FF8A1F', yellow: '#FFC53D', green: '#1FC46B', cyan: '#2CCFE0'
}
const faceEyes = svgUrl(
  '<g fill="#141414"><rect x="16.6" y="11.2" width="5" height="10.4" rx="2.5" transform="rotate(-22 19.1 16.4)"/>' +
  '<rect x="25" y="9.8" width="5" height="10.4" rx="2.5" transform="rotate(-22 27.5 15)"/></g>'
)

const ROOT = ':root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])'
const PORTAL = `${ROOT}[data-shell="portal"]`
const FACE = `${ROOT} .portal-agent-orb[data-avatar-index]`
const faceCSS = `
${FACE} {
  overflow: visible;
  border-radius: 0;
  background-color: var(--ega-face, ${faceColors.blue});
  -webkit-mask: var(--ega-shape) center / 100% 100% no-repeat;
  mask: var(--ega-shape) center / 100% 100% no-repeat;
  transition: transform var(--ega-slow) var(--ega-spring);
}
${faceShapes.map((shape, i) => `${FACE}[data-avatar-index$="${i}"] {
  --ega-shape: ${shape};
}`).join('\n')}
${Object.entries(faceColors).map(([id, color]) => `${FACE}[data-mask="${id}"] {
  --ega-face: ${color};
}`).join('\n')}
${FACE}[data-inverted="true"] {
  background-color: #F4F4F4;
}
/* The picture layer becomes the eyes; the tint layer becomes soft light. */
${FACE} > .portal-agent-orb-art {
  background-image: ${faceEyes} !important;
  background-position: center !important;
  background-size: 100% 100%;
  transform: none;
  transform-origin: 60% 38%;
  filter: none;
  z-index: 1;
}
${FACE} > .portal-agent-orb-tint {
  background: radial-gradient(circle at 34% 22%, rgb(255 255 255 / .2), transparent 52%), linear-gradient(transparent 55%, rgb(0 0 0 / .12));
  mix-blend-mode: normal;
}
${FACE}::after {
  box-shadow: none;
}
${PORTAL} .portal-overview-orb:has(> .portal-agent-orb[data-avatar-index]) {
  overflow: visible;
  border-radius: 0;
  box-shadow: none;
}
${PORTAL} .portal-overview-orb:has(> .portal-agent-orb[data-avatar-index])::after {
  background: none;
}
${PORTAL} .portal-overview-orb > .portal-agent-orb[data-avatar-index] {
  width: 100% !important;
  height: 100% !important;
  clip-path: none;
}
${ROOT} :is(button, .portal-overview-agent):hover .portal-agent-orb[data-avatar-index] {
  transform: rotate(-5deg) scale(1.05);
}
${ROOT} :is(button, .portal-overview-agent):hover .portal-agent-orb[data-avatar-index] > .portal-agent-orb-art {
  animation: ega-blink 420ms var(--ega-ease) 120ms;
}
@keyframes ega-blink {
  0%, 100% { transform: scaleY(1); }
  45% { transform: scaleY(.08); }
}
`

// One finish for every surface: the same corners, light, spacing and motion.
const finishCSS = `
${ROOT} {
  --ega-ease: cubic-bezier(.2, .8, .2, 1);
  --ega-spring: cubic-bezier(.3, 1.5, .5, 1);
  --ega-fast: 140ms;
  --ega-slow: 260ms;
  --ega-line: rgb(255 255 255 / .065);
  --ega-sheen: linear-gradient(rgb(255 255 255 / .03), rgb(255 255 255 / 0));
  --ega-lift: inset 0 1px 0 rgb(255 255 255 / .045), 0 1px 2px rgb(0 0 0 / .28);
}
${PORTAL} {
  --portal-font-body: var(--dt-font-chosen, "Mona Sans"), var(--dt-font-sans);
  --portal-font-display: var(--dt-font-chosen, "Mona Sans"), var(--dt-font-sans);
  --portal-weight-display: 600;
  --portal-weight-regular: 400;
  --portal-weight-medium: 500;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --portal-tracking-title: -.02em;
  --portal-tracking-display: -.02em;
  --portal-tracking-ui: 0;
  --portal-radius-chip: 7px;
  --portal-radius-control: 10px;
  --portal-radius-card: 14px;
  --portal-radius-tile: 14px;
  --portal-radius-sheet-card: 14px;
  --portal-radius-surface: 12px;
  --portal-radius-floating: 14px;
  --portal-radius-panel: 14px;
  --portal-surface-floating: #1E1E1E;
  --portal-surface-elevated: #1A1A1A;
  --portal-shadow-floating: 0 1px 0 rgb(255 255 255 / .05) inset, 0 16px 40px rgb(0 0 0 / .5);
  --portal-stroke-hairline: var(--ega-line);
  --portal-stroke-divider: var(--ega-line);
  --portal-stroke-edge: var(--ega-line);
}
${ROOT} [data-slot="aui_assistant-message-content"] > .aui-md {
  border-color: var(--ega-line);
  background-image: var(--ega-sheen);
  box-shadow: var(--ega-lift);
  line-height: 1.55;
}
${ROOT} [data-slot="aui_user-message-root"] .composer-human-message {
  background-image: var(--ega-sheen);
  box-shadow: var(--ega-lift);
  line-height: 1.5;
}
${PORTAL} [data-redesigned-composer] [data-slot="composer-surface"] {
  border-color: rgb(255 255 255 / .1);
  border-radius: 1.75rem;
  background-image: var(--ega-sheen);
  box-shadow: var(--ega-lift), 0 10px 30px rgb(0 0 0 / .28);
  transition: border-color var(--ega-fast) var(--ega-ease), box-shadow var(--ega-slow) var(--ega-ease);
}
${PORTAL} [data-redesigned-composer] [data-slot="composer-surface"]:focus-within {
  border-color: var(--ega-focus);
  box-shadow: var(--ega-lift), 0 0 0 3px color-mix(in srgb, var(--ega-focus) 12%, transparent), 0 10px 30px rgb(0 0 0 / .28);
}
/* The coloured line under the message box gives way to the focus glow. */
${PORTAL} .portal-composer-edge {
  background: transparent;
}
/* Agent cards keep their outline, as a hairline instead of a bright frame. */
${PORTAL} .portal-sidebar .portal-agent-outline rect {
  stroke: rgb(255 255 255 / .09);
}
${PORTAL} .portal-overview-inner {
  gap: 1.375rem;
}
${PORTAL} .portal-overview-section-label {
  padding-inline-start: .125rem;
}
${PORTAL} .portal-overview-card {
  border-color: var(--ega-line);
  border-radius: 1rem;
  background-image: var(--ega-sheen);
  box-shadow: var(--ega-lift);
}
${ROOT} :is(button, [role="button"], [role="menuitem"], a) {
  transition-property: background-color, border-color, color, opacity, box-shadow, transform;
  transition-duration: var(--ega-fast);
  transition-timing-function: var(--ega-ease);
}
@media (prefers-reduced-motion: reduce) {
${ROOT} :is(button, [role="button"], [role="menuitem"], a, .portal-agent-orb, .portal-agent-orb-art, [data-slot="composer-surface"]) {
  transition: none !important;
  animation: none !important;
}
}
`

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
  /* Sent messages are a quiet grey with a hint of whichever accent the user
     picked in Hermes. Buttons, links and focus keep the full accent. */
  --ega-bubble: color-mix(in srgb, var(--ega-accent) 5%, #3C3C3C);
  --ega-bubble-ink: #F6F6F6;
  --composer-width: var(--ega-chat-width);
  --ui-bg-chrome: var(--ega-chat-bg);
  --ui-bg-sidebar: var(--ega-sidebar);
  --ui-chat-surface-background: var(--ega-chat-bg);
  --ui-sidebar-surface-background: var(--ega-sidebar);
  --ui-widget-surface-background: var(--ega-card);
  --ui-text-primary: var(--ega-fg);
  --ui-text-secondary: var(--ega-muted);
  --ui-text-tertiary: var(--ega-muted);
  --ui-chat-bubble-background: var(--ega-bubble);
  --ui-chat-bubble-opaque-background: var(--ega-bubble);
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
  background: var(--ega-bubble);
  color: var(--ega-bubble-ink);
  border: 1px solid transparent;
  border-radius: 1.125rem;
  padding: 0.65rem 0.85rem;
  box-shadow: none;
  overflow-wrap: anywhere;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_user-message-root"] .composer-human-message :is(a, .ref) {
  color: var(--ega-bubble-ink);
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
/* The solid accent is made for fills; links on a dark card need its light ink. */
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"]) [data-slot="aui_assistant-message-content"] .aui-md a {
  color: var(--ega-focus);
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
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  /* Break between words; split a word only when it cannot fit on a line. */
  overflow-wrap: break-word;
  word-break: normal;
  text-wrap: balance;
  font-size: 1.25rem;
  line-height: 1.3;
  letter-spacing: normal;
  font-weight: 600;
}
:root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])[data-shell="portal"] .portal-overview-orb {
  width: 4.5rem;
  height: 4.5rem;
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
${finishCSS}${faceCSS}`

// ── Bots sidebar ─────────────────────────────────────────────────────────────
// One row per bot: avatar, name, latest Bot Chat message and time. It is a tab
// in Hermes' own sidebar column, so the normal Chats sidebar is one click away.
// All data comes from documented host calls; nothing is cached or changed on a
// gateway except when the user opens a bot that has no Bot Chat yet.

const PANE_ID = `${PLUGIN_ID}:roster`
const ROSTER_PATH = '/grok-bots'
// Hermes identifies a bot's one ongoing chat by this exact title.
const BOT_CHAT_TITLE = 'Bot Chat'
const REMOTE_TIMEOUT_MS = 8_000
const POLL_MS = 30_000

const text = value => (typeof value === 'string' ? value.trim() : '')
const rowKey = (connectionId, profile) => `${connectionId}::${profile}`
const botMeta = profile => profile?.ui_meta?.['hermes-bots'] ?? {}

export function plainPreview(value) {
  return String(value || '')
    .replace(/^Message from (?:agent '[^']+'|🤖[^:]+):\s*/i, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`\n]*)`/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(^|\s)[*_](\S(?:.*?\S)?)[*_](?=\s|$|[.,;:!?])/g, '$1$2')
    .replace(/^\s{0,3}(?:#{1,6}|>|[-*])\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function botName(profile, { label = '', remote = false } = {}) {
  const own =
    text(botMeta(profile).title) ||
    text(profile.title) ||
    (remote && profile.display_name_from_machine ? '' : text(profile.display_name))

  if (own) {
    return own
  }

  if (profile.name === 'default') {
    return remote && label ? label : 'Hermes'
  }

  return profile.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())
}

function toRow(profile, route, { label = '', remote = false, problem = '' } = {}) {
  const meta = botMeta(profile)
  const chat = profile.canonical_session

  return {
    key: rowKey(route.connectionId, route.profile),
    name: botName({ ...profile, name: route.profile }, { label, remote }),
    profile: route.profile,
    route,
    label,
    remote,
    problem,
    pinned: Boolean(meta.pinned),
    hidden: Boolean(meta.hidden),
    chatId: chat?.id || null,
    tipId: chat?.resolved_id || chat?.id || null,
    // undefined = the gateway did not say; null = it said there is no Bot Chat.
    known: chat !== undefined,
    // Never the preview of some other chat: it must match what a click opens.
    preview: plainPreview(chat?.preview),
    at: Number(chat?.last_active) || 0,
    // Changes whenever the bot's newest side thread does; '' means it has none.
    side: profile.last_session?.id ? `${profile.last_session.id}:${profile.last_session.last_active || 0}` : ''
  }
}

/** Every bot on every connected machine. A slow or offline machine keeps its
 *  bots listed, marked unavailable, and never delays or fails the others. */
export async function loadRoster(host) {
  const activeId = host.state.connectionId.get() || 'local'
  const home = text(host.state.gatewayProfile.get()) || 'default'
  const union = typeof host.agents === 'function' ? host.agents().catch(() => null) : Promise.resolve(null)
  const routes = await Promise.resolve(host.profileRoutes?.(activeId)).catch(() => [])
  const homeRoute = (Array.isArray(routes) ? routes : []).find(
    route => route.connectionId === activeId && route.profile === home
  )
  const own = homeRoute
    ? await host.requestProfile(homeRoute, 'profiles.list', {})
    : await host.request('profiles.list', {})
  const fleet = await union

  // Rows fetched from one machine must never be filed under another.
  if ((host.state.connectionId.get() || 'local') !== activeId) {
    throw new Error('The connection changed while loading bots')
  }

  const agents = Array.isArray(fleet?.agents) ? fleet.agents : []
  const sources = new Map((fleet?.sources ?? []).map(source => [source.connectionId, source]))
  const agentFor = (connectionId, profile) =>
    agents.find(agent => agent.connectionId === connectionId && agent.profile === profile)
  const mode = activeId === 'local' ? 'local' : 'remote'

  const rows = (own?.profiles ?? []).map(profile => {
    const known = (Array.isArray(routes) ? routes : []).find(
      route => route.connectionId === activeId && route.targetProfile === profile.name
    )
    const agent = agentFor(activeId, profile.name)

    return toRow(
      profile,
      known ?? {
        connectionId: activeId,
        mode,
        profile: profile.name,
        targetProfile: agent?.targetProfile || profile.name
      },
      { label: agent?.connectionLabel, remote: mode === 'remote', problem: agent?.unserved ? 'Not running' : '' }
    )
  })

  const others = new Map()

  for (const agent of agents) {
    if (agent.connectionId && agent.profile && agent.connectionId !== activeId) {
      others.set(agent.connectionId, [...(others.get(agent.connectionId) ?? []), agent])
    }
  }

  const remote = await Promise.all(
    [...others].map(async ([connectionId, group]) => {
      const source = sources.get(connectionId)
      const ready = Boolean(source?.reachable) && !source?.error
      const routeOf = agent => ({
        connectionId,
        mode: agent.connectionKind === 'local' ? 'local' : 'remote',
        profile: agent.profile,
        targetProfile: agent.targetProfile || agent.profile
      })
      const door = group.find(agent => (agent.targetProfile || agent.profile) === 'default') ?? group[0]
      const snapshot = ready
        ? await host.requestProfile(routeOf(door), 'profiles.list', {}, REMOTE_TIMEOUT_MS).catch(() => null)
        : null

      return group.map(agent => {
        const route = routeOf(agent)
        const rich = snapshot?.profiles?.find(profile => profile.name === route.targetProfile)

        return toRow(
          { ...(agent.profileMetadata ?? {}), ...(rich ?? {}), name: agent.profile },
          route,
          {
            label: agent.connectionLabel || connectionId,
            remote: agent.connectionKind !== 'local',
            problem: agent.unserved ? 'Not running' : rich ? '' : ready ? 'Not responding' : 'Offline'
          }
        )
      })
    })
  )

  const seen = new Set()

  return [...rows, ...remote.flat()].filter(row => !seen.has(row.key) && seen.add(row.key))
}

export function arrangeRoster(rows, query = '') {
  const needle = query.trim().toLowerCase()
  const visible = rows
    .filter(row =>
      needle ? `${row.name} ${row.profile} ${row.label} ${row.preview}`.toLowerCase().includes(needle) : !row.hidden
    )
    .sort((a, b) => b.at - a.at || a.name.localeCompare(b.name))
  const names = new Map()

  for (const row of rows) {
    names.set(row.name.toLowerCase(), (names.get(row.name.toLowerCase()) ?? 0) + 1)
  }

  // A machine name is only noise until two bots share a name.
  const labelled = visible.map(row => ({ ...row, twin: names.get(row.name.toLowerCase()) > 1 }))

  // Search results stay one plain list.
  return needle
    ? { pinned: [], rest: labelled }
    : { pinned: labelled.filter(row => row.pinned), rest: labelled.filter(row => !row.pinned) }
}

export function shortAge(at, now = Date.now()) {
  if (!at) {
    return ''
  }

  const minutes = Math.floor(Math.max(0, now - at * 1000) / 60_000)

  return minutes < 1
    ? 'now'
    : minutes < 60
      ? `${minutes}m`
      : minutes < 1440
        ? `${Math.floor(minutes / 60)}h`
        : `${Math.floor(minutes / 1440)}d`
}

const isBotChat = session => (text(session?.root_title) || text(session?.title)) === BOT_CHAT_TITLE

async function findBotChat(host, row) {
  const result = await host.requestProfile(
    row.route,
    'session.list',
    { profile: row.route.targetProfile, title: BOT_CHAT_TITLE, limit: 200, include_hidden: true },
    undefined,
    { spawnPriority: 'foreground' }
  )

  if (!Array.isArray(result?.sessions)) {
    throw new Error('The bot did not return its chats')
  }

  const found = result.sessions.find(isBotChat)

  // Rows that do not match mean an old gateway ignored the title filter, so
  // "not found" is unproven. Refuse instead of risking a second Bot Chat.
  if (!found && (result.sessions.length || row.chatId)) {
    throw new Error('Could not confirm this bot’s existing chat')
  }

  return found ?? null
}

// One creation per bot at a time: a double click must not start two chats.
const creating = new Map()

function createBotChat(host, row) {
  if (!creating.has(row.key)) {
    const ask = (method, params) =>
      host.requestProfile(row.route, method, params, undefined, { spawnPriority: 'foreground' })
    const run = async () => {
      const made = await ask('session.create', {
        profile: row.route.targetProfile,
        title: BOT_CHAT_TITLE,
        hidden: true,
        follow_profile_config: true
      })

      try {
        // Titles are unique per bot, so this also proves no other chat won.
        await ask('session.title', { session_id: made.session_id, title: BOT_CHAT_TITLE })
      } catch (error) {
        const winner = await findBotChat(host, row)

        if (winner) {
          return winner
        }

        throw error
      }

      if (!made.stored_session_id) {
        return findBotChat(host, row)
      }

      return { id: made.stored_session_id, live_message_count: 0 }
    }

    creating.set(row.key, run().finally(() => creating.delete(row.key)))
  }

  return creating.get(row.key)
}

let openTurn = 0

/** Open a bot's one ongoing chat on the machine that owns it. The chat is
 *  looked up at click time; the roster preview never decides what opens. */
export async function openBot(host, row, { tab = false } = {}) {
  const turn = ++openTurn
  const current = () => turn === openTurn

  await host.prepareUserOpen?.(row.route.connectionId)

  const chat = (await findBotChat(host, row)) ?? (await createBotChat(host, row))

  if (!chat?.id) {
    throw new Error('The bot did not return a chat')
  }

  // The user clicked another bot meanwhile; do not pull them back.
  if (!current()) {
    return null
  }

  return openChat(host, row, chat, { tab, tabTitle: BOT_CHAT_TITLE }, current)
}

/** Open one of a bot's side threads. It keeps its own title, so Hermes never
 *  takes it for the bot's main chat. */
export async function openThread(host, row, thread, { tab = false } = {}) {
  const turn = ++openTurn
  const current = () => turn === openTurn

  await host.prepareUserOpen?.(row.route.connectionId)

  return current() ? openChat(host, row, thread, { tab }, current) : null
}

// Scheduled runs and helper agents are records of work, not conversations.
const NOT_THREADS = new Set(['cron', 'subagent'])

/** A bot's other conversations, newest first. The main chat is never listed.
 *  Hermes answers running and closed chats separately, so both are asked. */
export async function loadThreads(host, row) {
  const ask = params =>
    host.requestProfile(
      row.route, 'session.list', { profile: row.route.targetProfile, limit: 200, ...params }, REMOTE_TIMEOUT_MS
    )
  const [live, stored] = await Promise.allSettled([
    // Gateways that do not know these options still answer the plain question.
    ask({ scope: 'live', picker: true }).catch(() => ask({})),
    ask({ scope: 'stored', picker: true })
  ])
  const answers = [live, stored].map(answer => answer.value?.sessions).filter(Array.isArray)

  if (!answers.length) {
    throw new Error('The bot did not return its chats')
  }

  const skip = new Set([row.chatId, row.tipId].filter(Boolean))
  const threads = []

  for (const session of answers.flat()) {
    const id = session?.id

    if (
      !id || skip.has(id) || skip.has(session.resolved_id) || skip.has(session._lineage_root_id) || isBotChat(session) ||
      NOT_THREADS.has(text(session.source).toLowerCase()) || (session.message_count === 0 && !session.running)
    ) {
      continue
    }

    skip.add(id)
    threads.push({
      id,
      tipId: session.resolved_id || id,
      rootId: session._lineage_root_id || null,
      title: plainPreview(session.title) || plainPreview(session.preview) || 'Untitled thread',
      at: Number(session.last_active_at) || Number(session.started_at) || 0,
      message_count: session.message_count
    })
  }

  return threads.sort((a, b) => b.at - a.at)
}

async function openChat(host, row, chat, { tab, tabTitle }, current) {
  const id = String(chat.resolved_id || chat.tipId || chat.id)
  const ownerKey = `bot:${row.key}`
  const count = chat.live_message_count ?? chat.message_count

  host.setWorkspaceOwnerLabel?.(ownerKey, row.name)

  try {
    await host.openSession(id, {
      route: row.route,
      profile: row.route.profile,
      intent: tab ? 'tab' : 'in-place',
      awaitHydration: true,
      expectHistory: typeof count === 'number' ? count > 0 : true,
      forceResume: true,
      hydrationTimeoutMs: sdk.BOT_CHAT_SESSION_HYDRATION_TIMEOUT_MS ?? 60_000,
      retryHydrationTimeoutOnce: true,
      keepAllProfilesScope: true,
      workspaceMode: 'bots',
      workspaceOwnerKey: ownerKey,
      ...(tabTitle ? { tabTitle } : {})
    })
  } catch (error) {
    if (!current()) {
      return null
    }

    throw error
  }

  return id
}

// Host tokens first, so the sidebar also looks right under other themes.
const rosterCSS = `
.ega-roster {
  --r-bg: var(--ui-sidebar-surface-background, #101010);
  --r-fg: var(--ui-text-primary, #F6F6F6);
  --r-muted: var(--ui-text-secondary, #B1B1B1);
  --r-hover: var(--ui-row-hover-background, #202020);
  --r-active: var(--ui-row-active-background, #282828);
  --r-focus: var(--portal-focus-ring-color, var(--dt-ring, #8585FF));
  container-type: inline-size;
  display: flex; flex-direction: column; height: 100%; min-height: 0;
  background: var(--r-bg); color: var(--r-fg);
  font-family: var(--portal-font-body, var(--dt-font-sans, system-ui, sans-serif));
  --r-ease: cubic-bezier(.2, .8, .2, 1);
}
.ega-roster :is(.ega-roster-row, .ega-roster-tile, .ega-roster-round, .ega-roster-all) {
  transition: background-color 140ms var(--r-ease), transform 140ms var(--r-ease);
}
.ega-roster :is(.ega-roster-row, .ega-roster-tile, .ega-roster-all):active { transform: scale(.985); }
.ega-roster .ega-roster-round:active { transform: scale(.93); }
.ega-roster button { font: inherit; color: inherit; }
.ega-roster :is(button, input):focus-visible { outline: 2px solid var(--r-focus); outline-offset: -2px; }
.ega-roster-top { display: flex; align-items: center; gap: 8px; padding: 12px 14px 10px; -webkit-app-region: drag; }
.ega-roster-top > :is(button, input) { -webkit-app-region: no-drag; }
.ega-roster-space { flex: 1; }
.ega-roster-round {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 36px; height: 36px; padding: 0; border: 1px solid var(--r-active); border-radius: 50%;
  background: var(--r-hover); cursor: pointer;
}
.ega-roster-round:hover { background: var(--r-active); }
.ega-roster-search {
  flex: 1; min-width: 0; height: 36px; padding: 0 14px; border: 1px solid var(--r-active); border-radius: 18px;
  background: var(--r-hover); color: inherit; font: inherit; font-size: 14px;
}
.ega-roster-search::placeholder { color: var(--r-muted); }
.ega-roster-list { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 8px 20px; scrollbar-width: thin; scrollbar-color: transparent transparent;
  -webkit-mask-image: linear-gradient(#000 calc(100% - 24px), transparent); mask-image: linear-gradient(#000 calc(100% - 24px), transparent); }
.ega-roster-list:hover { scrollbar-color: var(--r-active) transparent; }
.ega-roster-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 2px 0 16px; }
.ega-roster-tile {
  position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; width: 124px;
  padding: 12px 6px 9px; border: 0; border-radius: 16px; background: transparent; cursor: pointer;
}
.ega-roster-tile .ega-roster-name { max-width: 100%; font-size: 13px; }
.ega-roster-item { position: relative; }
/* Side threads: a small arrow on the bot, then a quiet list hanging under it. */
.ega-roster-more {
  position: absolute; right: 8px; bottom: 8px; display: inline-flex; align-items: center; justify-content: center;
  width: 24px; height: 24px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: var(--r-muted); cursor: pointer;
}
.ega-roster-more:hover { background: var(--r-active); color: var(--r-fg); }
.ega-roster-more > * { transition: transform 160ms var(--r-ease); }
.ega-roster-more[aria-expanded="true"] > * { transform: rotate(90deg); }
.ega-roster-item[data-more] .ega-roster-row .ega-roster-line + .ega-roster-line { padding-inline-end: 24px; }
.ega-roster-item[data-more] .ega-roster-tile + .ega-roster-more { right: 6px; bottom: auto; top: 8px; }
.ega-roster [data-inside] { background: var(--r-hover); }
.ega-roster-threads { margin: 2px 0 8px 31px; padding-inline-start: 12px; border-inline-start: 1px solid var(--r-active); animation: ega-open 160ms var(--r-ease); }
@keyframes ega-open { from { opacity: 0; transform: translateY(-4px); } }
.ega-roster-threads[data-under-tiles] { margin: -8px 8px 12px; }
.ega-roster-thread {
  display: flex; align-items: center; gap: 8px; width: 100%; min-height: 34px; padding: 6px 10px; border: 0; border-radius: 10px;
  background: transparent; color: var(--r-muted); font-size: 13px; text-align: start; cursor: pointer;
}
.ega-roster-thread > span:first-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ega-roster .ega-roster-thread:not(:hover, [aria-current]) { color: var(--r-muted); }
.ega-roster-thread:hover { background: var(--r-hover); color: var(--r-fg); }
.ega-roster-thread[aria-current="page"] { background: var(--r-active); color: var(--r-fg); }
.ega-roster-thread[data-new] { justify-content: flex-start; }
.ega-roster-thread[data-new] > span:first-child { flex: none; display: inline-flex; }
.ega-roster-threads > p { margin: 0; padding: 7px 10px; font-size: 13px; color: var(--r-muted); }
.ega-roster-row {
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 12px;
  border: 0; border-radius: 16px; background: transparent; text-align: start; cursor: pointer;
}
.ega-roster :is(.ega-roster-row, .ega-roster-tile):hover { background: var(--r-hover); }
.ega-roster :is(.ega-roster-row, .ega-roster-tile)[aria-current="page"] { background: var(--r-active); }
.ega-roster [data-problem] .ega-roster-face { opacity: .45; }
.ega-roster-face { position: relative; display: inline-flex; flex: none; }
/* A bot that is working nods. Nothing moves while it rests. */
.ega-roster [data-busy] .ega-roster-face { animation: ega-nod 1.6s ease-in-out infinite; }
@keyframes ega-nod { 50% { transform: translateY(-2px) rotate(4deg); } }
.ega-roster-body { flex: 1; min-width: 0; }
.ega-roster-line { display: flex; align-items: center; gap: 8px; min-width: 0; line-height: 20px; }
.ega-roster-name, .ega-roster-preview { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ega-roster-name { font-size: 14px; font-weight: 500; letter-spacing: -.005em; }
.ega-roster-line .ega-roster-name { flex: 0 1 auto; }
.ega-roster-machine { flex: 0 2 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--r-muted); }
.ega-roster-time { flex: none; margin-inline-start: auto; font-size: 12px; color: var(--r-muted); }
.ega-roster-preview { flex: 1; min-width: 0; font-size: 13px; color: var(--r-muted); }
/* Working, waiting and unread keep their dot; an idle bot needs none. */
.ega-roster-status { flex: none; }
.ega-roster-status [aria-hidden="true"] { display: none; }
/* Placeholder rows in the real layout, so nothing jumps when bots arrive. */
.ega-roster-bone { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 8px 12px; box-sizing: border-box; }
.ega-roster-bone i { display: block; border-radius: 6px; height: 10px; background: var(--r-hover); }
.ega-roster-bone i:first-child { flex: none; width: 40px; height: 40px; border-radius: 50%; }
.ega-roster-bone span { flex: 1; display: grid; gap: 9px; }
.ega-roster-bone i + i { width: 78%; }
.ega-roster-bone span i:first-child { width: 38%; height: 10px; border-radius: 6px; }
.ega-roster-note { padding: 28px 18px; text-align: center; font-size: 13px; line-height: 1.5; color: var(--r-muted); }
.ega-roster-foot { display: flex; align-items: center; gap: 8px; padding: 8px 14px 12px; }
.ega-roster-all {
  display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px 0 12px; border: 0;
  border-radius: 18px; background: transparent; font-size: 13px; cursor: pointer;
}
.ega-roster-all:hover { background: var(--r-hover); }
@container (max-width: 210px) { .ega-roster-time { display: none; } }
@media (prefers-reduced-motion: reduce) { .ega-roster *, .ega-roster *::before { animation: none !important; transition: none !important; } }
`

const showChats = () => sdk.host.revealPane('sessions')
const icon = (name, size = '1rem') => h(sdk.Codicon, { name, size, 'aria-hidden': true })

function RoundButton({ label, glyph, ...props }) {
  return h('button', { type: 'button', className: 'ega-roster-round', 'aria-label': label, title: label, ...props }, icon(glyph))
}

function useRoster() {
  const connectionId = sdk.useValue(sdk.host.state.connectionId)
  const gateway = sdk.useValue(sdk.host.state.gateway)
  const query = sdk.useQuery({
    queryKey: [PLUGIN_ID, 'roster', connectionId],
    queryFn: () => loadRoster(sdk.host),
    refetchInterval: POLL_MS,
    retry: 2
  })
  const { refetch } = query

  useEffect(() => {
    if (gateway === 'open') {
      void refetch()
    }
  }, [gateway, refetch])

  useEffect(() => {
    let timer = null
    const off = sdk.host.onEvent('sessions.changed', () => {
      timer ??= setTimeout(() => {
        timer = null
        void refetch({ cancelRefetch: false })
      }, 1_500)
    })

    return () => {
      off?.()
      clearTimeout(timer)
    }
  }, [refetch])

  return query
}

const THREADS_SHOWN = 5

function Threads({ row, focused, opening, underTiles, onOpen, onNew }) {
  const [all, setAll] = useState(false)
  const { data, error, isLoading, refetch } = sdk.useQuery({
    queryKey: [PLUGIN_ID, 'threads', row.key],
    queryFn: () => loadThreads(sdk.host, row),
    retry: 1
  })
  const stamp = useRef(row.side)

  useEffect(() => {
    if (stamp.current !== row.side) {
      stamp.current = row.side
      void refetch({ cancelRefetch: false })
    }
  }, [row.side, refetch])

  const threads = data ?? []
  const isOpen = thread => Boolean(focused) && ([thread.id, thread.tipId, thread.rootId].includes(focused))
  // The open thread stays in view even when it is an old one.
  const shown = threads.filter((thread, at) => all || at < THREADS_SHOWN || isOpen(thread))
  const hidden = threads.length - shown.length

  return h(
    'div',
    {
      className: 'ega-roster-threads', role: 'group', 'aria-label': `${row.name} threads`,
      'data-under-tiles': underTiles || undefined
    },
    shown.map(thread =>
      h(
        sdk.RowButton,
        {
          key: thread.id,
          className: 'ega-roster-thread',
          'data-thread': thread.id,
          'aria-current': isOpen(thread) ? 'page' : undefined,
          'aria-busy': opening === thread.id || undefined,
          title: thread.title,
          onClick: event => onOpen(row, event.metaKey || event.ctrlKey, thread)
        },
        h('span', null, thread.title),
        h('span', { className: 'ega-roster-time' }, opening === thread.id ? 'Opening' : shortAge(thread.at)),
        opening !== thread.id &&
          h('span', { className: 'ega-roster-status' }, h(sdk.SessionStatusDot, {
              storedSessionId: thread.tipId,
              ownerMarker: { connectionId: row.route.connectionId, profile: row.route.targetProfile, id: thread.id }
            }))
      )
    ),
    isLoading && h('p', { role: 'status' }, 'Loading threads…'),
    !isLoading && error && !data && h('p', { role: 'status' }, 'Threads are not available right now.'),
    !isLoading && !error && !threads.length && h('p', null, 'No other threads.'),
    hidden > 0 &&
      h('button', { type: 'button', className: 'ega-roster-thread', onClick: () => setAll(true) }, h('span', null, `Show ${hidden} more`)),
    h(
      'button',
      { type: 'button', className: 'ega-roster-thread', 'data-new': true, onClick: () => onNew(row) },
      h('span', null, icon('add', '0.875rem')),
      'New thread'
    )
  )
}

function BotItem({ row, page, busy, tile, selected, inside, expanded, opening, onOpen, onNew, onToggle }) {
  const summary = row.problem || row.preview || (row.known ? 'No messages yet' : 'Latest message unavailable')
  const size = tile ? 56 : 40
  const status = h('span', { className: 'ega-roster-status' }, h(sdk.SessionStatusDot, {
    storedSessionId: row.tipId,
    logicalSessionId: row.chatId ?? undefined,
    ownerMarker: row.chatId
      ? { connectionId: row.route.connectionId, profile: row.route.targetProfile, id: row.chatId }
      : undefined
  }))
  const face = h(
    'span',
    { className: 'ega-roster-face' },
    h(sdk.AgentOrb, { profile: row.profile, connectionId: row.route.connectionId, size })
  )
  const button = h(
    sdk.RowButton,
    {
      className: tile ? 'ega-roster-tile' : 'ega-roster-row',
      'aria-current': selected ? 'page' : undefined,
      'aria-busy': opening || undefined,
      'data-bot': row.key,
      'data-busy': busy || undefined,
      'data-problem': row.problem || undefined,
      'data-inside': inside || undefined,
      title: [row.name, row.label].filter(Boolean).join(' · '),
      onClick: event => onOpen(row, event.metaKey || event.ctrlKey)
    },
    face,
    tile
      ? h(
          'span',
          { className: 'ega-roster-line', style: { maxWidth: '100%' } },
          h('span', { className: 'ega-roster-name' }, row.name),
          row.tipId && status
        )
      : h(
          'span',
          { className: 'ega-roster-body' },
          h(
            'span',
            { className: 'ega-roster-line' },
            h('span', { className: 'ega-roster-name' }, row.name),
            row.twin && row.label && h('span', { className: 'ega-roster-machine' }, row.label),
            h('span', { className: 'ega-roster-time' }, opening ? 'Opening' : shortAge(row.at))
          ),
          h(
            'span',
            { className: 'ega-roster-line' },
            h('span', { className: 'ega-roster-preview' }, summary),
            row.tipId && status
          )
        )
  )

  // No arrow on a bot that only has its main chat.
  const more = Boolean(row.side) || expanded

  return h(
    sdk.ContextMenu,
    null,
    h(
      'div',
      { className: 'ega-roster-item', 'data-more': more || undefined },
      h(sdk.ContextMenuTrigger, { asChild: true }, button),
      more &&
        h(
          'button',
          {
            type: 'button',
            className: 'ega-roster-more',
            'aria-expanded': expanded,
            'aria-label': `${expanded ? 'Hide' : 'Show'} ${row.name} threads`,
            title: expanded ? 'Hide threads' : 'Show threads',
            onClick: () => onToggle(row, !expanded)
          },
          icon('chevron-right', '0.875rem')
        )
    ),
    h(
      sdk.ContextMenuContent,
      null,
      h(sdk.ContextMenuItem, { onSelect: () => onOpen(row, false) }, 'Open main chat'),
      h(sdk.ContextMenuItem, { onSelect: () => onOpen(row, true) }, 'Open in new tab'),
      h(sdk.ContextMenuItem, { onSelect: () => onNew(row) }, 'New thread'),
      more && h(sdk.ContextMenuItem, { onSelect: () => onToggle(row, !expanded) }, expanded ? 'Hide threads' : 'Show threads'),
      h(sdk.ContextMenuSeparator),
      h(sdk.ContextMenuItem, { onSelect: () => sdk.host.navigate('/agents') }, 'Manage agents'),
      !page && h(sdk.ContextMenuItem, { onSelect: showChats }, 'Show all chats')
    )
  )
}

// Older builds do not publish whether the open chat is working.
const NO_OWNER = { get: () => null, listen: () => () => {}, subscribe: () => () => {} }
const NOTHING_BUSY = { get: () => false, listen: () => () => {}, subscribe: () => () => {} }

// The list's element in the sidebar, to tell whether Hermes is showing it.
let sidebarPane = null
const keepPane = element => {
  sidebarPane = element
}

function Roster({ page = false }) {
  const { data, error, isLoading, refetch } = useRoster()
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [opening, setOpening] = useState(null)
  const [toggled, setToggled] = useState({})
  const list = useRef(null)
  const focused = sdk.useValue(sdk.host.state.focusedStoredSessionId)
  const working = sdk.useValue(sdk.host.state.busy ?? NOTHING_BUSY)
  const owner = sdk.useValue(sdk.host.state.focusedSessionOwner ?? NO_OWNER)
  const { pinned, rest } = useMemo(() => arrangeRoster(data ?? [], query), [data, query])
  const empty = !pinned.length && !rest.length

  const open = async (row, tab, thread) => {
    const target = thread?.id ?? row.key

    setOpening(target)

    try {
      await (thread ? openThread(sdk.host, row, thread, { tab }) : openBot(sdk.host, row, { tab }))
    } catch (failure) {
      sdk.host.notify({
        kind: 'error',
        title: `Could not open ${thread?.title ?? row.name}`,
        message: row.problem
          ? `${row.label || 'Its machine'} is not available right now.`
          : 'Try again in a moment. Your chats are safe.',
        detail: failure?.message
      })
    } finally {
      setOpening(now => (now === target ? null : now))
      void refetch({ cancelRefetch: false })
    }
  }

  const closeSearch = () => {
    setQuery('')
    setSearching(false)
  }

  const onKeyDown = event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return
    }

    const items = [...(list.current?.querySelectorAll('[data-bot], [data-thread]') ?? [])]
    const at = items.indexOf(event.target)
    const next = at < 0 ? items[0] : items[at + (event.key === 'ArrowDown' ? 1 : -1)]

    if (next) {
      event.preventDefault()
      next.focus()
    }
  }

  const isMain = row => Boolean(focused) && (focused === row.tipId || focused === row.chatId)
  // One of this bot's side threads is on screen.
  const isInside = row =>
    Boolean(focused && owner) && !isMain(row) && owner.connectionId === row.route.connectionId &&
    (owner.profile === row.route.profile || owner.profile === row.route.targetProfile)
  // Closed unless the user opens it or is reading one of its threads.
  const isExpanded = row => toggled[row.key] ?? isInside(row)
  const toggle = (row, value) => setToggled(now => ({ ...now, [row.key]: value }))
  const startThread = row => void sdk.host.newChat(row.route)
  const threads = (row, underTiles) =>
    isExpanded(row) &&
    h(Threads, { key: `${row.key}:threads`, row, focused, opening, underTiles, onOpen: open, onNew: startThread })

  const item = tile => row =>
    h(BotItem, {
      key: row.key,
      row,
      page,
      busy: working && (isMain(row) || isInside(row)),
      tile,
      selected: isMain(row),
      inside: isInside(row),
      expanded: isExpanded(row),
      opening: opening === row.key,
      onOpen: open,
      onNew: startThread,
      onToggle: toggle
    })

  return h(
    'nav',
    {
      className: 'ega-roster',
      'aria-label': 'Bot chats',
      onKeyDown,
      ref: page ? undefined : keepPane
    },
    h('style', null, rosterCSS),
    h(
      'div',
      { className: 'ega-roster-top' },
      searching
        ? h('input', {
            className: 'ega-roster-search',
            autoFocus: true,
            type: 'text',
            value: query,
            placeholder: 'Search bots',
            'aria-label': 'Search bots',
            onChange: event => setQuery(event.target.value),
            onKeyDown: event => event.key === 'Escape' && closeSearch()
          })
        : h('span', { className: 'ega-roster-space' }),
      searching
        ? h(RoundButton, { label: 'Close search', glyph: 'close', onClick: closeSearch })
        : h(RoundButton, { label: 'Search bots', glyph: 'search', onClick: () => setSearching(true) }),
      h(
        sdk.DropdownMenu,
        null,
        h(sdk.DropdownMenuTrigger, { asChild: true }, h(RoundButton, { label: 'New', glyph: 'add' })),
        h(
          sdk.DropdownMenuContent,
          { align: 'end' },
          h(sdk.DropdownMenuItem, { onSelect: () => void sdk.host.newChat() }, 'New chat'),
          h(sdk.DropdownMenuItem, { onSelect: () => sdk.host.navigate('/agents') }, 'Add or manage agents')
        )
      )
    ),
    h(
      'div',
      { className: 'ega-roster-list', ref: list },
      pinned.length > 0 && h('div', { className: 'ega-roster-tiles' }, pinned.map(item(true))),
      pinned.map(row => threads(row, true)),
      rest.flatMap(row => [item(false)(row), threads(row)]),
      isLoading && [1, 2, 3, 4, 5].map(key =>
        h('div', { key, className: 'ega-roster-bone', 'aria-hidden': true }, h('i'), h('span', null, h('i'), h('i')))),
      empty &&
        h(
          'div',
          { className: isLoading ? 'sr-only' : 'ega-roster-note', role: 'status' },
          isLoading
            ? 'Loading bots…'
            : error
              ? 'Hermes is not answering yet. Your bots will appear when it reconnects.'
              : query
                ? 'No bots match your search.'
                : 'No bots yet.'
        )
    ),
    h(
      'div',
      { className: 'ega-roster-foot' },
      !page && h('button', { type: 'button', className: 'ega-roster-all', onClick: showChats }, icon('comment-discussion'), 'All chats'),
      h('span', { className: 'ega-roster-space' }),
      h(RoundButton, { label: 'Settings', glyph: 'settings-gear', onClick: () => sdk.host.navigate('/settings') })
    )
  )
}

// The sidebar's "Bot chats" entry. Hermes nav entries open a page, so this one
// switches the sidebar and steps straight back to whatever was on screen. When
// Hermes has folded the sidebar away (a small window), the list is the page.
function ShowRoster() {
  const [folded, setFolded] = useState(false)

  useEffect(() => {
    sdk.host.revealPane(PANE_ID)

    const timer = setTimeout(() => {
      if (!sidebarPane?.getClientRects().length) {
        setFolded(true)
      } else if (globalThis.history.length > 1) {
        globalThis.history.back()
      } else {
        sdk.host.navigate('/')
      }
    }, 120)

    return () => clearTimeout(timer)
  }, [])

  return folded ? h(Roster, { page: true }) : null
}

export default {
  id: PLUGIN_ID,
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

    // Older Desktop builds without these calls still get the theme.
    if (![sdk.host?.openSession, sdk.host?.requestProfile, sdk.host?.revealPane].every(call => typeof call === 'function')) {
      return
    }

    ctx.register({
      id: 'roster',
      area: 'panes',
      title: 'Bot chats',
      data: {
        placement: 'left',
        collapsible: true,
        hideOnly: true,
        // Full-height page chrome: the pane draws its own top row.
        headerVeto: true,
        dock: { pane: 'sessions', pos: 'center', enforce: true },
        width: 'var(--sessions-pane-width, 340px)',
        minWidth: 'var(--sessions-pane-min-width, 240px)',
        maxWidth: 'var(--sessions-pane-max-width, 480px)'
      },
      render: () => h(Roster)
    })
    ctx.register({ id: 'show-roster', area: sdk.ROUTES_AREA, data: { path: ROSTER_PATH }, render: () => h(ShowRoster) })
    ctx.register({
      id: 'nav',
      area: sdk.SIDEBAR_NAV_AREA,
      data: { codicon: 'hubot', label: 'Bot chats', path: ROSTER_PATH }
    })

    // Show the new sidebar once. After that Hermes remembers the user's choice.
    if (!ctx.storage.get('roster-shown', false)) {
      const timer = setTimeout(() => {
        sdk.host.revealPane(PANE_ID)
        ctx.storage.set('roster-shown', true)
      }, 0)

      ctx.onDispose?.(() => clearTimeout(timer))
    }
  }
}
