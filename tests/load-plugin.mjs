import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

export const source = await readFile(new URL('../desktop/plugin.js', import.meta.url), 'utf8')

/** Load the plugin the way Hermes does: only the SDK and React can be imported. */
export async function loadPlugin(sdk = {}) {
  const context = vm.createContext({ setTimeout, clearTimeout })
  const synthetic = values =>
    new vm.SyntheticModule(Object.keys(values), function () {
      for (const [key, value] of Object.entries(values)) this.setExport(key, value)
    }, { context })
  const none = () => null
  const modules = {
    '@hermes/plugin-sdk': synthetic({
      THEMES_AREA: 'themes', ROUTES_AREA: 'routes', SIDEBAR_NAV_AREA: 'sidebar.nav', ...sdk
    }),
    react: synthetic({ createElement: none, useEffect: none, useMemo: none, useRef: none, useState: none })
  }
  const plugin = new vm.SourceTextModule(source, { context })
  await plugin.link(name => { assert.ok(modules[name], `unexpected import ${name}`); return modules[name] })
  await plugin.evaluate()
  return plugin.namespace
}

export function register(plugin, storage = new Map()) {
  const entries = []
  plugin.default.register({
    register: entry => entries.push(entry),
    storage: { get: (key, fallback) => storage.get(key) ?? fallback, set: (key, value) => storage.set(key, value) },
    onDispose() {}
  })
  return entries
}
