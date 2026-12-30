import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { loadPlugin, register } from '../load-plugin.mjs'

// Reduced, synthetic DOM exercising selectors observed in Hermes v1.1.2.
// This is a browser CSS regression test, NOT a full Hermes runtime test.
const css = register(await loadPlugin()).find(entry => entry.area === 'themes').data.customCSS
const browser = await chromium.launch({headless: true, ...(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {})})
const stock = `
html {font-family:system-ui; font-size:16px; background:#121212; color:#eee}
body {margin:0; display:flex; min-width:0; height:100vh;}
aside {width: min(260px, 32vw); flex:none; padding:10px; box-sizing:border-box;}
main {flex:1; min-width:0; display:flex; flex-direction:column;}
button[data-roster-key] {display:flex; align-items:center; width:100%; min-height:40px; border:0; border-radius:6px; background:#151515; color:#eee; padding:4px;}
button[data-roster-key]:focus-visible {outline:1px solid gray;}
.portal-overview {width:300px; max-width:100%; box-sizing:border-box; background:#262a33; color:#eee;}
.portal-overview-inner {padding:6px;}
.portal-overview-card, .portal-overview-needs {border:0; background:#303646; border-radius:4px; padding:6px;}
.portal-overview-agent {text-align:start;}
.portal-overview-filter-chip {background:transparent; border:1px solid #555; color:#eee; border-radius:4px;}
.portal-overview-review {border:1px solid #555;}

:root[data-shell='portal'] {--portal-column-conversation:60rem; --portal-column-conversation-gutter:1rem;
  --portal-raw-accent: #0000f2; --portal-raw-accent-on: #f2f2f2; --portal-raw-accent-ink-dark: #8585ff;
  --portal-focus-ring-color: var(--portal-raw-accent-ink-dark); --portal-sidebar-agent-avatar: 2rem; --portal-sidebar-agent-pad-block: .75rem;}
:root[data-shell='portal'][data-portal-accent='cyan'] {--portal-raw-accent:#00f2f2; --portal-raw-accent-on:#0b0b24; --portal-raw-accent-ink-dark:#00f2f2;}
:root[data-shell='portal'][data-portal-accent='green'] {--portal-raw-accent:#086b36; --portal-raw-accent-on:#f2f2f2; --portal-raw-accent-ink-dark:#3fd68a;}
:root[data-shell='portal'][data-portal-accent='custom'] {--portal-raw-accent:var(--portal-custom-fill); --portal-raw-accent-on:var(--portal-custom-on); --portal-raw-accent-ink-dark:var(--portal-custom-dark);}
:root[data-shell='portal'][data-portal-sidebar='slim'] {--portal-sidebar-agent-avatar:1.5rem; --portal-sidebar-agent-pad-block:.375rem;}
:root[data-shell='portal'][data-portal-sidebar='rows'] {--portal-sidebar-agent-avatar:1.25rem; --portal-sidebar-agent-pad-block:.25rem;}
:root[data-shell='portal'][data-portal-reading-width='wide'] {--portal-column-conversation:75rem;}
:root[data-shell='portal'][data-portal-reading-width='full'] {--portal-column-conversation:100%;}
:root[data-shell='portal'] [data-chat-surface] {container:chat-stage / inline-size; --portal-conversation-column:min(var(--portal-column-conversation), 100cqw - 2 * var(--portal-column-conversation-gutter));}
:root[data-shell='portal'] [data-slot='aui_thread-content'] {max-width:var(--portal-conversation-column);}
:root[data-shell='portal'] [data-slot='composer-dock'] {width:min(100%,calc(var(--portal-conversation-column) + 10px)); margin-inline:auto;}
:root[data-shell='portal'] [data-slot='aui_user-bubble-actions'] {width:fit-content; max-width:min(100%,max(23.75rem,60%)); align-self:flex-end;}
:root[data-shell='portal'] .composer-human-message:has(~ [data-slot='aui_user-prompt-pin']) {padding-inline-end:2rem;}
[data-slot='aui_thread-content'] {flex:1; min-width:0;}
[data-slot='aui_user-bubble-actions'] {position:relative; width:100%;}
.composer-human-message {background:#444; color:white; padding:10px;}
.aui-md {width:100%; box-sizing:border-box; padding:8px; background:transparent;}
[data-slot='composer-surface'] {padding:8px; border:1px solid #777; border-radius:2px; position:relative;}
[data-tour='sessions-sidebar'] .row-hover {border-radius:2px;}
:root[data-shell='portal'] [data-redesigned-composer] [data-slot='composer-surface'] {
  border-width:0; border-radius:12px 12px 0 0;
}
:root.dark[data-shell='portal'] [data-redesigned-composer] [data-slot='composer-surface'] {box-shadow:0 1px 5px #888}
:root[data-shell='portal'] .portal-composer-edge {position:absolute; inset:auto 0 0; height:2px; background:linear-gradient(90deg, blue, red, yellow);}
:root[data-shell='portal'] .portal-sidebar {--portal-sidebar-agent-fill:linear-gradient(black,blue); --portal-sidebar-agent-fill-open:linear-gradient(blue,purple); --portal-sidebar-agent-texture-opacity:.9;}
.portal-sidebar [data-slot='agent-heading'] {display:flex; align-items:center; padding:var(--portal-sidebar-agent-pad-block) 8px; border-radius:2px; background:var(--portal-sidebar-agent-fill);}
.portal-agent-chat {display:flex; min-width:0; flex:1; align-items:center; gap:6px;}
.portal-agent-avatar {display:block; flex:none; width:var(--portal-sidebar-agent-avatar); height:var(--portal-sidebar-agent-avatar); border-radius:50%; background:#666;}
.portal-agent-collapse {flex:none;}
.portal-session-row {border-radius:var(--portal-sidebar-chat-radius, 4px);}
.portal-sidebar [data-slot='agent-heading'][data-active-agent] {background:var(--portal-sidebar-agent-fill-open);}
`
const fixture = portal => `<html class="dark" data-hermes-theme="ega-grok-dark" ${portal ? 'data-shell="portal" data-custom-skin' : ''}>
<head><style>${stock}</style><style>${css}</style></head><body>
<aside ${portal ? 'class="portal-sidebar"' : 'data-tour="sessions-sidebar"'}>${portal ? '<div data-slot="agent-heading"><button class="portal-agent-chat"><span class="portal-agent-avatar"></span>Idle agent</button><button class="portal-agent-collapse" aria-label="Expand idle agent">+</button></div><div data-slot="agent-heading" data-active-agent><button class="portal-agent-chat"><span class="portal-agent-avatar"></span>Active agent</button><button class="portal-agent-collapse" aria-label="Expand active agent">+</button></div><button class="portal-session-row">Saved conversation</button>' : '<div class="row-hover"><button>Idle agent</button></div><button data-roster-key="local:qa-agent" draggable="true"><span aria-label="Working">●</span><span>QA Agent</span></button>'}</aside>
<main data-chat-surface><div data-slot="aui_thread-content"><div data-slot="aui_user-message-root"><div data-slot="aui_user-bubble-actions"><div class="composer-human-message">Synthetic message <a href="#fixture">link</a></div><button data-slot="aui_user-prompt-pin" aria-label="Pin message">Pin</button></div></div>
<div data-slot="aui_assistant-message-content"><div class="aui-md">This is a local test response with <a href="#fixture">a link</a>.</div><button data-slot="tool-approval-inline">Approve test</button><div role="alert">Synthetic warning</div></div></div>
<div data-slot="composer-dock" ${portal ? 'data-redesigned-composer' : ''}><div data-slot="composer-root"><div data-slot="composer-surface"><input aria-label="Message" /><button>Send</button>${portal ? '<div class="portal-composer-edge" aria-hidden="true"></div>' : ''}</div></div></div>
</main></body></html>`
async function open(portal, width=1280) {
  const page = await browser.newPage({viewport:{width,height:720}, reducedMotion:'reduce'})
  await page.setContent(fixture(portal))
  return page
}
// Sent messages are grey, with 5% of whichever accent Hermes supplies.
const bubble = rgb => { const [r, g, b] = rgb.match(/\d+/g).map(v => Number(v) * .05 + 60 * .95); return [r, g, b] }
const assertBubble = async (page, accent) => {
  const raw = await style(page, '.composer-human-message', 'background-color')
  const scale = raw.startsWith('color(') ? 255 : 1
  const got = raw.replace(/^color\(srgb|^rgb\(/, '').match(/[\d.]+/g).slice(0, 3).map(v => Number(v) * scale)
  bubble(accent).forEach((v, i) => assert.ok(Math.abs(v - got[i]) <= 1, `${raw} vs ${accent}`))
}
const style = (page, selector, property) => page.locator(selector).evaluate((el, p) => getComputedStyle(el).getPropertyValue(p).trim(), property)

test.after(async () => browser.close())
test('Classic keeps rounded native composer and visible safety controls', async () => {
  const page = await open(false)
  try {
    assert.equal(await style(page, '[data-slot="composer-surface"]', 'border-bottom-left-radius'), '24px')
    assert.equal(await style(page, '.row-hover', 'border-top-left-radius'), '12px')
    assert.equal(await page.getByRole('button',{name:'Approve test'}).isVisible(), true)
    assert.equal(await page.getByRole('alert').isVisible(), true)
  } finally { await page.close() }
})
test('Redesigned composer overrides stock square bottom and multicolor edge', async () => {
  const page = await open(true)
  try {
    assert.equal(await style(page, '[data-slot="composer-surface"]', 'border-bottom-left-radius'), '28px')
    assert.equal(await style(page, '[data-slot="composer-surface"]', 'border-bottom-width'), '1px')
    assert.equal(await style(page, '.portal-composer-edge', 'background-image'), 'none')
    assert.equal(await style(page, '.portal-composer-edge', 'background-color'), 'rgba(0, 0, 0, 0)')
    await page.getByRole('textbox',{name:'Message'}).focus()
    assert.equal(await style(page, '[data-slot="composer-surface"]', 'border-top-color'), 'rgb(133, 133, 255)')
  } finally { await page.close() }
})
test('Redesigned roster has distinct flat selected and idle cards', async () => {
  const page = await open(true)
  try {
    const idle = '[data-slot="agent-heading"]:not([data-active-agent])'
    const active = '[data-slot="agent-heading"][data-active-agent]'
    assert.equal(await style(page, idle, 'border-top-left-radius'), '14px')
    assert.match(await style(page, idle, 'background-image'), /rgb\(16, 16, 16\)/)
    assert.match(await style(page, active, 'background-image'), /rgb\(40, 40, 40\)/)
    assert.equal(await style(page,'.portal-sidebar','--portal-sidebar-agent-texture-opacity'), '0')
  } finally { await page.close() }
})
test('Both shells stay scoped, including a narrow window', async () => {
  for (const portal of [false,true]) {
    const page = await open(portal,390)
    try {
      assert.equal(await page.getByRole('button',{name:'Approve test'}).isVisible(),true)
      assert.equal(await page.getByRole('textbox',{name:'Message'}).isVisible(),true)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
      await page.evaluate(()=>document.documentElement.dataset.hermesTheme='stock')
      assert.equal(await style(page, '[data-slot="composer-surface"]', 'border-bottom-left-radius'), portal ? '0px' : '2px')
      assert.equal(await style(page,'.composer-human-message','background-color'),'rgb(68, 68, 68)')
    } finally { await page.close() }
  }
})

test('Classic follows the host per-profile accent without losing its layout', async () => {
  const page = await open(false)
  try {
    for (const [id, color, expected] of [['2266bb', '#225FA8', 'rgb(34, 95, 168)'], ['11aa77', '#006B48', 'rgb(0, 107, 72)']]) {
      await page.evaluate(({id,color}) => {
        const root=document.documentElement
        root.dataset.hermesTheme='ega-grok-dark-accent-'+id
        root.style.setProperty('--dt-primary-solid',color)
        root.style.setProperty('--dt-primary-solid-foreground','#fcfcfc')
        root.style.setProperty('--dt-ring','#a1d0ef')
      },{id,color})
      await assertBubble(page, expected)
      assert.equal(await style(page,'.composer-human-message a','color'),'rgb(246, 246, 246)')
      assert.equal(await style(page,'[data-slot="composer-surface"]','border-bottom-left-radius'),'24px')
    }
    await page.evaluate(()=>document.documentElement.dataset.hermesTheme='ega-grok-dark-unrelated')
    assert.equal(await style(page,'.composer-human-message','background-color'),'rgb(68, 68, 68)')
  } finally { await page.close() }
})

test('Redesigned follows the native shell accent even when a profile retint disagrees', async () => {
  const page = await open(true)
  try {
    await page.evaluate(()=>{
      const root=document.documentElement
      root.dataset.hermesTheme='ega-grok-dark-accent-c92338'
      root.style.setProperty('--dt-primary-solid','#C92338')
      root.style.setProperty('--dt-primary-solid-foreground','#ffffff')
      root.style.setProperty('--dt-ring','#F69BA8')
      root.style.setProperty('--portal-custom-fill','#f0cf55')
      root.style.setProperty('--portal-custom-on','#0b0b24')
      root.style.setProperty('--portal-custom-dark','#f0cf55')
    })
    for (const [accent,fill,ring] of [
      ['', 'rgb(0, 0, 242)', 'rgb(133, 133, 255)'],
      ['cyan','rgb(0, 242, 242)','rgb(0, 242, 242)'],
      ['green','rgb(8, 107, 54)','rgb(63, 214, 138)'],
      ['custom','rgb(240, 207, 85)','rgb(240, 207, 85)']
    ]) {
      await page.evaluate(accent=>{ if(accent) document.documentElement.dataset.portalAccent=accent; else delete document.documentElement.dataset.portalAccent },accent)
      await assertBubble(page, fill)
      assert.equal(await style(page,'.composer-human-message a','color'),'rgb(246, 246, 246)')
      assert.equal(await style(page,'.aui-md a','color'),ring)
      await page.getByRole('textbox',{name:'Message'}).focus()
      assert.equal(await style(page,'[data-slot="composer-surface"]','border-top-color'),ring)
    }
  } finally { await page.close() }
})

test('Redesigned sidebar has larger avatars while preserving distinct Cards, Slim and Rows modes', async () => {
  const page=await open(true,1920)
  try {
    for(const [density, width] of [['',40],['slim',32],['rows',28]]) {
      await page.evaluate(density=>{if(density) document.documentElement.dataset.portalSidebar=density; else delete document.documentElement.dataset.portalSidebar},density)
      assert.equal(await style(page,'[data-slot="agent-heading"]:not([data-active-agent]) .portal-agent-avatar','width'),String(width)+'px')
      assert.equal(await style(page,'.portal-session-row','border-top-left-radius'),'10px')
      assert.equal(await page.getByRole('button',{name:'Expand idle agent'}).isVisible(),true)
      assert.equal(await page.getByRole('button',{name:'Saved conversation'}).isVisible(),true)
    }
    await page.setViewportSize({width:390,height:720})
    await page.evaluate(()=>delete document.documentElement.dataset.portalSidebar)
    assert.equal(await style(page,'[data-slot="agent-heading"]:not([data-active-agent]) .portal-agent-avatar','width'),'28px')
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
  } finally { await page.close() }
})
test('Short bubbles hug their text, long bubbles are bounded, and pin clearance survives', async () => {
  for (const portal of [false,true]) {
    const page = await open(portal,1920)
    try {
      const user=page.locator('[data-slot="aui_user-bubble-actions"]')
      const reply=page.locator('.aui-md')
      assert.ok((await user.boundingBox()).width<400,'short user message')
      assert.ok((await reply.boundingBox()).width<400,'short assistant message')
      assert.equal(await style(page,'.composer-human-message','padding-inline-end'),'32px')
      await page.locator('.composer-human-message').evaluate(el=>{el.textContent='A'.repeat(800)})
      await reply.evaluate(el=>{el.textContent='A'.repeat(800)})
      assert.ok((await user.boundingBox()).width<=560.5)
      assert.ok((await reply.boundingBox()).width<=560.5)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert.equal(await page.getByRole('button',{name:'Pin message'}).isVisible(),true)
    } finally { await page.close() }
  }
})
test('Redesigned composer and transcript align in compact, wide, and full reading widths', async () => {
  const page = await open(true,1920)
  try {
    for (const [mode, expected] of [['comfortable',768],['wide',1200],['full',null]]) {
      await page.evaluate(mode => {
        if(mode==='comfortable') delete document.documentElement.dataset.portalReadingWidth
        else document.documentElement.dataset.portalReadingWidth=mode
      },mode)
      const thread=await page.locator('[data-slot="aui_thread-content"]').boundingBox()
      const dock=await page.locator('[data-slot="composer-dock"]').boundingBox()
      if (expected!==null) assert.ok(Math.abs(thread.width-expected)<1,mode+' transcript '+thread.width)
      else assert.ok(thread.width>1200,'full transcript')
      assert.ok(Math.abs(thread.width-dock.width)<=11,mode+' composer '+dock.width+' vs '+thread.width)
    }
  } finally { await page.close() }
})

test('Classic bot rows get messaging-app geometry without changing status or keyboard behavior', async () => {
  const page=await open(false,1280)
  try {
    const row=page.locator('[data-roster-key]')
    assert.equal(await style(page,'[data-roster-key]','border-top-left-radius'),'12px')
    assert.ok((await row.boundingBox()).height>=52)
    assert.equal(await row.getAttribute('draggable'),'true')
    assert.equal(await row.getByLabel('Working').isVisible(),true)
    await row.focus()
    assert.equal(await style(page,'[data-roster-key]','outline-color'),'rgb(133, 133, 255)')
    await page.evaluate(()=>document.documentElement.dataset.hermesTheme='other')
    assert.equal(await style(page,'[data-roster-key]','border-top-left-radius'),'6px')
  } finally { await page.close() }
})
test('Redesigned native Overview looks like the chat profile without covering controls', async () => {
  const page=await open(true,1440)
  try {
    await page.evaluate(()=>{
      const pane=document.createElement('section')
      pane.className='portal-overview'
      pane.setAttribute('aria-label','Overview')
      pane.innerHTML='<div class="portal-overview-inner"><header class="portal-overview-agent" data-section="agent"><h2 class="portal-overview-name">QA Agent</h2><p class="portal-overview-status" aria-live="polite">Working</p></header><section class="portal-overview-section" data-section="needs"><h3>Needs you</h3><div class="portal-overview-needs"><div class="portal-overview-need"><button class="portal-overview-review" type="button">Review</button></div></div></section><section class="portal-overview-section" data-section="routines"><h3>Routines</h3><button class="portal-overview-add" type="button">New routine</button><div class="portal-overview-card"><button class="portal-overview-row-main" type="button">Read digest</button></div></section><section class="portal-overview-section" data-section="items"><h3>Library</h3><div class="portal-overview-item-filters"><button class="portal-overview-filter-chip" aria-pressed="true">All</button><button class="portal-overview-filter-chip" aria-pressed="false">Files</button></div><div class="portal-overview-card"><button class="portal-overview-row" type="button">Sample file</button></div></section></div>'
      document.body.append(pane)
    })
    const overview=page.getByRole('region',{name:'Overview'})
    assert.equal(await style(page,'.portal-overview','background-color'),'rgb(16, 16, 16)')
    assert.equal(await style(page,'.portal-overview-agent','text-align'),'center')
    assert.equal(await style(page,'[data-section="routines"] .portal-overview-card','border-top-left-radius'),'16px')
    assert.equal(await style(page,'.portal-overview-filter-chip[aria-pressed="true"]','background-color'),'rgb(40, 40, 40)')
    assert.equal(await overview.getByText('Working').isVisible(),true)
    for (const name of ['Review','New routine','Read digest','Sample file','All','Files']) assert.equal(await overview.getByRole('button',{name,exact:true}).isVisible(),true)
    const review=overview.getByRole('button',{name:'Review'})
    await review.focus()
    assert.equal(await style(page,'.portal-overview-review','outline-color'),'rgb(133, 133, 255)')
    await page.evaluate(()=>document.documentElement.dataset.hermesTheme='other')
    assert.equal(await style(page,'.portal-overview','background-color'),'rgb(38, 42, 51)')
    assert.equal(await style(page,'.portal-overview-filter-chip[aria-pressed="true"]','background-color'),'rgba(0, 0, 0, 0)')
  } finally {await page.close()}
})

test('Bot pictures become faces in both shells, while photos and other themes keep theirs', async () => {
  for (const portal of [false, true]) {
    const page = await open(portal)
    try {
      await page.evaluate(() => {
        const orb = (id, attrs, body) => `<button><span id="${id}" class="portal-agent-orb" style="display:inline-flex;width:40px;height:40px" ${attrs}>${body}</span></button>`
        const art = '<span class="portal-agent-orb-art" style="background-image:url(data:,sheet)"></span><span class="portal-agent-orb-tint"></span>'
        document.querySelector('aside').insertAdjacentHTML('beforeend',
          orb('a', 'data-avatar-index="30" data-mask="red"', art) + orb('b', 'data-avatar-index="142" data-mask="green"', art) +
          orb('c', 'data-avatar-index="30" data-mask="red" data-inverted="true"', art) + orb('photo', 'data-mask="red"', '<img alt="" class="portal-agent-orb-photo">'))
      })
      assert.equal(await style(page, '#a', 'background-color'), 'rgb(255, 69, 80)')
      assert.equal(await style(page, '#b', 'background-color'), 'rgb(31, 196, 107)')
      assert.equal(await style(page, '#c', 'background-color'), 'rgb(244, 244, 244)')
      const shape = id => style(page, id, 'mask-image')
      assert.match(await shape('#a'), /svg/)
      assert.notEqual(await shape('#a'), await shape('#b'))
      assert.match(await style(page, '#a > .portal-agent-orb-art', 'background-image'), /svg/)
      assert.equal(await shape('#photo'), 'none')
      await page.locator('#a').hover()
      assert.equal(await style(page, '#a > .portal-agent-orb-art', 'animation-name'), 'none')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await style(page, '#a > .portal-agent-orb-art', 'animation-name'), 'ega-blink')
      await page.evaluate(() => document.documentElement.dataset.hermesTheme = 'stock')
      assert.equal(await shape('#a'), 'none')
    } finally { await page.close() }
  }
})
