import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source = await readFile(new URL('../desktop/plugin.js', import.meta.url),'utf8');
const ctx = vm.createContext({});
const sdk = new vm.SyntheticModule(['THEMES_AREA'], function(){this.setExport('THEMES_AREA','themes')},{context:ctx});
const plugin = new vm.SourceTextModule(source,{context:ctx});
await plugin.link(specifier => {assert.equal(specifier,'@hermes/plugin-sdk');return sdk});
await plugin.evaluate();
const exported = plugin.namespace.default;
function contribution(){const entries=[];exported.register({register: x=>entries.push(x)});assert.equal(entries.length,1);return entries[0]}
test('registers only one opt-in native theme',()=>{assert.equal(exported.id,'ega-hermes-grok-theme');assert.equal(exported.defaultEnabled,false);assert.equal(contribution().area,'themes')});
test('contains complete usable color seeds and stable identity',()=>{const t=contribution().data;assert.equal(t.name,'ega-grok-dark');for(const key of ['background','foreground','card','cardForeground','muted','mutedForeground','popover','popoverForeground','primary','primaryForeground','secondary','secondaryForeground','accent','accentForeground','border','input','ring','destructive','destructiveForeground','sidebarBackground','sidebarBorder','userBubble','userBubbleBorder']){assert.match(t.colors[key],/^#[a-f\d]{6}$/i);assert.equal(t.darkColors[key],t.colors[key])}});
test('styles both shared chat and redesigned portal without switching shells',()=>{const s=contribution().data.customCSS;assert.match(s,/--portal-composer-fill:/);assert.match(s,/--ui-chat-bubble-background:/);assert.match(s,/aui_user-message-root/);assert.match(s,/aui_assistant-message-content/);assert.match(s,/composer-surface/);assert.doesNotMatch(source,/localStorage|requestTheme|MutationObserver|document\.|host\.request|fetch\s*\(|\bwindow\.|display\s*:\s*none|pointer-events\s*:\s*none/)});
test('all selectors are theme-scoped',()=>{const s=contribution().data.customCSS;const selectors=[...s.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/(?:^|\})\s*([^{}]+)\{/g)].map(m=>m[1].trim());assert.ok(selectors.length>=5);for(const sel of selectors)assert.ok(sel.startsWith(':root:is([data-hermes-theme="ega-grok-dark"], [data-hermes-theme^="ega-grok-dark-accent-"])'), sel)});
test('foreground contrast is WCAG AA for primary, message and muted text',()=>{const c=contribution().data.colors;const lum=hex=>{const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};for(const [a,b] of [['foreground','background'],['foreground','userBubble'],['primaryForeground','primary'],['mutedForeground','muted'],['cardForeground','card']]){let x=lum(c[a]),y=lum(c[b]);assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,`${a}/${b}`)}});

test('uses the Hermes blue seed, keeps semantic red, and does not override shell accent roles',()=>{const t=contribution().data;assert.equal(t.colors.primary,'#0053FD');assert.equal(t.colors.destructive,'#B91C36');assert.doesNotMatch(t.customCSS,/--portal-raw-accent(?:-on|-ink-dark|-ink-light)?\s*:/);assert.doesNotMatch(t.customCSS,/--portal-composer-cta-(?:fill|ink)\s*:/)});
