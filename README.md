# EGA Grok Theme for Hermes Desktop

An independent EGAWILLDOIT theme inspired by the simplicity of messaging apps. Not affiliated with xAI or Nous Research. No proprietary icons, screenshots, branding assets, or private conversation content are included.

## Status (0.1.1 prototype)

A native Desktop theme registers through @hermes/plugin-sdk and supplies the shared chat palette/CSS plus redesigned portal tokens. It never changes the selected interface or automatically selects a theme. The native app still owns navigation, sessions, messages, tool output, approvals, composer, routing and permissions.

The dark visual foundation now includes shell-specific rounding for the redesigned composer and flatter, more readable native agent cards. This is not a full Grok Bot replacement. Chat bubbles are a single accessible crimson accent; per-agent accents, an agent-first list and a profile activity panel are future work.

**Validation:** 5 contract/contrast checks and 4 real Chromium CSS fixture checks pass. The fixture recreates selected markup and cascade behavior from Hermes v1.1.2, not the full application. Classic and Redesigned runtime visual acceptance remains unverified, including Windows.

## Try locally (after reviewing the code)

1. Locate the local Hermes Desktop home. This is the computer where the desktop client runs, not the remote gateway.
2. Copy `desktop/plugin.js` to `$HERMES_HOME/desktop-plugins/ega-hermes-grok-theme/plugin.js`.
3. Reload desktop plugins, enable EGA Grok-inspired Theme and select EGA Grok Dark in Appearance.
4. Change back to any other theme to restore stock presentation. Disable the plugin to remove its contribution.

The old interface is called Classic; the newer interface is called Redesigned. The Python web dashboard has a separate SDK and is not supported by this desktop plugin.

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

- [Hermes Desktop plugin SDK (two shells, themes)](https://hermesagent.com/docs/developer-guide/desktop-plugin-sdk)
- [Hermes marketplace T3 theme](https://hermesagent.com/marketplace/t3-code-theme)
- [Hermes Kemet theme (shared palette and portal tokens)](https://hermesagent.com/marketplace/hermes-kemet)
- [Grok Skin precedent](https://github.com/guidsen/hermes-grok-bot-skin)
- [Hermes Bot Kit](https://github.com/thomasbek3/hermes-bot-kit)

Original implementation; reference projects consulted for API and compatibility, not copied.
