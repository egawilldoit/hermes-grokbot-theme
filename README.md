# EGA Grok Theme for Hermes Desktop

An independent EGAWILLDOIT theme inspired by the simplicity of messaging apps. Not affiliated with xAI or Nous Research. No proprietary icons, screenshots, branding assets, or private conversation content are included.

## Status (0.4.0 prototype)

A native Desktop theme registers through @hermes/plugin-sdk and supplies the shared chat palette/CSS plus redesigned portal tokens. It never changes the selected interface or automatically selects a theme. The native app still owns navigation, sessions, messages, tool output, approvals, composer, routing and permissions.

The dark visual foundation now includes shell-specific rounding for the redesigned composer and flatter, more readable native agent cards. This is not a full Grok Bot replacement. Sent messages are grey with a slight tint of the current accent; links, focus and the composer follow Hermes’ own accent controls: the Redesigned shell’s native swatch/custom color, or the Classic profile theme accent. The default seed is Hermes blue, not forced crimson. They hug short messages and remain bounded on long ones. The redesigned transcript and composer share a 768px comfortable reading width; Wide and Full are still honored. Classic’s native bot roster uses softer 52px rows and keyboard focus. Redesigned’s Cards, Slim and Rows retain their native behavior and distinct density, with larger responsive avatars and rounded chat rows. Redesigned’s existing Overview pane is styled as a dark chat profile with rounded routine/library cards and pill filters, keeping the native Needs you, computer, and controls. Open the built-in right Overview pane to use it; Classic retains its native Routines tile. No separate replacement profile UI has been added.

**Validation:** 23 contract and roster checks and 12 Chromium CSS fixture checks pass. The plugin was also run in the real Hermes v1.1.2 web app, in both interfaces, against an isolated gateway with sample bots and a mock model. Multiple machines are covered by unit tests only. The Windows desktop app still requires live acceptance of 0.4.0.

## Try locally (after reviewing the code)

1. Locate the local Hermes Desktop home. This is the computer where the desktop client runs, not the remote gateway.
2. Copy `desktop/plugin.js` to `$HERMES_HOME/desktop-plugins/ega-hermes-grok-theme/plugin.js`.
3. Reload desktop plugins, enable EGA Grok-inspired Theme and select EGA Grok Dark in Appearance.
4. Change back to any other theme to restore stock presentation. Disable the plugin to remove its contribution.

The old interface is called Classic; the newer interface is called Redesigned. The Python web dashboard has a separate SDK and is not supported by this desktop plugin.

## Bot chats sidebar

The plugin adds a **Bot chats** tab beside the normal Chats sidebar: avatar, name, latest message and time for every bot on every connected machine, with pinned bots on top. It appears once after installing; after that Hermes remembers which tab you left open.

- **All chats** at the bottom returns to the normal Chats sidebar. **Bot chats** in the navigation brings the list back.
- Clicking a bot opens its one ongoing Bot Chat on the machine that owns it. A bot without one gets it on the first click. Right-click for a new tab or a new thread.
- The arrow on a bot shows its side threads. Clicking the bot itself always returns to its main chat.
- Previews only ever come from that Bot Chat. Offline machines keep their bots listed and marked.
- Pin, hide and rename bots with Hermes’ own controls. The list works under any theme and is removed when the plugin is disabled.

## Bot faces

While the theme is selected, Hermes’ round bot pictures are drawn as simple colored faces in the list, chat tabs, profile panel and Agents page. To change one, use the agent’s normal picture settings: color sets the color, the picture sets the shape, and Invert makes it white. Uploaded photos are not changed. Faces blink on hover and nod while the open bot is working; reduced motion turns both off. The shapes are original.

## Agent roster and profile panel

- **Redesigned:** open the existing Overview pane on the right of the chat. It already includes the selected agent, needs-attention items, its screen, routines, and files. The theme restyles the existing pane, not a duplicate.
- **Classic:** use the native Bots tab and the native Routines tile. The theme rounds and sizes real agent rows without changing canonical chat routing or pin, status, search, or drag functionality.

## Agent colors

In Redesigned, use Hermes’ native Appearance accent swatches or custom color. They are a separate machine-level preference from a theme, so the chat follows the shell’s fill, readable ink and focus color rather than overriding global chrome. In Classic, the native theme accent picker controls the profile’s accent. The theme never infers colors from avatars or writes profile settings. Existing accent-variant names stay supported; if a previously cached retint has stale CSS, select the base theme again and reapply the accent.

## Development

Node 24. The plugin itself has no external dependencies; Playwright Core is a development-only browser test dependency.

```sh
npm ci
npm run check
# Optional: install the pinned Playwright Chromium to run local browser fixtures.
npx playwright-core install chromium
npm run test:browser
# Or use CHROMIUM_PATH to select a locally installed compatible Chromium.
```

See [design and acceptance matrix](docs/design.md).

## Sources

- [Grok Bot official product reference](https://grok.com/product/bot)
- [Hermes Desktop plugin SDK (two shells, themes)](https://hermesagent.com/docs/developer-guide/desktop-plugin-sdk)
- [Hermes marketplace T3 theme](https://hermesagent.com/marketplace/t3-code-theme)
- [Hermes Kemet theme (shared palette and portal tokens)](https://hermesagent.com/marketplace/hermes-kemet)
- [Grok Skin precedent](https://github.com/guidsen/hermes-grok-bot-skin)
- [Hermes Bot Kit](https://github.com/thomasbek3/hermes-bot-kit)

Original implementation; reference projects consulted for API and compatibility, not copied.
