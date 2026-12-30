import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPlugin, register } from './load-plugin.mjs'

const { plainPreview, botName, loadRoster, arrangeRoster, shortAge, openBot, openThread, loadThreads } = await loadPlugin()
const plain = value => JSON.parse(JSON.stringify(value))
const atom = value => ({ get: () => value })
const bot = (name, more = {}) => ({ name, ui_meta: { 'hermes-bots': { title: more.title ?? name, ...more.meta } }, ...more })
const chat = (id, preview, last_active) => ({ id, resolved_id: id, preview, last_active })
const route = (connectionId, profile) => ({ connectionId, mode: 'local', profile, targetProfile: profile })
const row = (more = {}) => ({ key: 'local::a', name: 'A', route: route('local', 'a'), chatId: null, ...more })

function rosterHost({ own, agents = [], sources = [], remote = () => ({ profiles: [] }) }) {
  return {
    state: { connectionId: atom('local'), gatewayProfile: atom('default') },
    agents: async () => ({ agents, sources }),
    profileRoutes: async () => [route('local', 'default')],
    request: async () => ({ profiles: own }),
    requestProfile: async (to, ...rest) => (to.connectionId === 'local' ? { profiles: own } : remote(to, ...rest))
  }
}

/** A bot machine that enforces one chat title per bot, like Hermes. */
function chatHost({ sessions = [], delay = 0, onTitle } = {}) {
  const calls = []
  const opened = []
  let made = 0
  return {
    calls, opened, sessions,
    async requestProfile(to, method, params) {
      calls.push([method, to.connectionId, params])
      await new Promise(done => setTimeout(done, delay))
      if (method === 'session.list') return { sessions: sessions.filter(item => item.title === params.title) }
      if (method === 'session.create') return { session_id: `live-${++made}`, stored_session_id: `new-${made}` }
      if (method === 'session.title') {
        onTitle?.(sessions)
        if (sessions.some(item => item.title === params.title)) throw new Error('title in use')
        sessions.push({ id: `new-${made}`, title: params.title })
        return {}
      }
      throw new Error(`unexpected ${method}`)
    },
    async openSession(id, options) { opened.push([id, options]) }
  }
}
const count = (host, method) => host.calls.filter(([name]) => name === method).length

test('previews are one plain line', () => {
  assert.equal(plainPreview('## Hi\n\n**Bold** and `code`, [a link](https://x.test)\n```js\nx\n```\n- item'), 'Hi Bold and code, a link item')
  assert.equal(plainPreview('snake_case_name stays'), 'snake_case_name stays')
  assert.equal(plainPreview(null), '')
})

test('names prefer the title the user gave the bot', () => {
  assert.equal(botName(bot('planner', { title: 'Daily Planner' })), 'Daily Planner')
  assert.equal(botName({ name: 'video-test' }), 'Video Test')
  assert.equal(botName({ name: 'default' }), 'Hermes')
  assert.equal(botName({ name: 'default' }, { remote: true, label: 'Studio' }), 'Studio')
})

test('ages are short', () => {
  const now = 1_000_000_000_000
  const ago = seconds => shortAge(now / 1000 - seconds, now)
  assert.deepEqual([ago(5), ago(120), ago(7200), ago(90_000), shortAge(0, now)], ['now', '2m', '2h', '1d', ''])
})

test('a preview never comes from a chat other than the Bot Chat', async () => {
  const rows = await loadRoster(rosterHost({ own: [bot('a', { canonical_session: null, last_session: { id: 's', preview: 'SIDE CHAT' } })] }))
  assert.equal(rows[0].preview, '')
  assert.equal(rows[0].chatId, null)
})

test('same-named bots on two machines stay separate and are told apart', async () => {
  const agent = (connectionId, label) => ({ connectionId, connectionLabel: label, connectionKind: 'remote', profile: 'coder', targetProfile: 'coder' })
  const rows = await loadRoster(rosterHost({
    own: [bot('coder', { title: 'Coder', canonical_session: chat('here', 'local text', 10) })],
    agents: [agent('studio', 'Studio')],
    sources: [{ connectionId: 'studio', reachable: true }],
    remote: () => ({ profiles: [bot('coder', { title: 'Coder', canonical_session: chat('there', 'remote text', 20) })] })
  }))
  assert.deepEqual(plain(rows.map(item => [item.key, item.chatId, item.preview, item.route.connectionId])),
    [['local::coder', 'here', 'local text', 'local'], ['studio::coder', 'there', 'remote text', 'studio']])
  assert.ok(arrangeRoster(rows).rest.every(item => item.twin))
})

test('offline and failing machines keep their bots without hiding the others', async () => {
  const agent = id => ({ connectionId: id, connectionLabel: id, connectionKind: 'remote', profile: 'x', targetProfile: 'x' })
  const asked = []
  const rows = await loadRoster(rosterHost({
    own: [bot('a')], agents: [agent('off'), agent('broken')],
    sources: [{ connectionId: 'off', reachable: false }, { connectionId: 'broken', reachable: true }],
    remote: to => { asked.push(to.connectionId); throw new Error('no answer') }
  }))
  assert.deepEqual(plain(rows.map(item => item.problem)), ['', 'Offline', 'Not responding'])
  assert.deepEqual(asked, ['broken'])
})

test('pinned first, newest first, hidden only through search', async () => {
  const rows = await loadRoster(rosterHost({ own: [
    bot('old', { canonical_session: chat('1', 'x', 1) }), bot('new', { canonical_session: chat('2', 'x', 9) }),
    bot('top', { meta: { pinned: true } }), bot('ghost', { meta: { hidden: true } })
  ] }))
  const names = list => plain(list.map(item => item.name))
  assert.deepEqual(names(arrangeRoster(rows).pinned), ['top'])
  assert.deepEqual(names(arrangeRoster(rows).rest), ['new', 'old'])
  assert.deepEqual(names(arrangeRoster(rows, 'GHO').rest), ['ghost'])
})

test('opening uses the existing Bot Chat on its own machine and creates nothing', async () => {
  const host = chatHost({ sessions: [{ id: 'side', title: 'Side' }, { id: 'real', title: 'Bot Chat', message_count: 4 }] })
  await openBot(host, row({ key: 'studio::a', route: route('studio', 'a'), chatId: 'real' }))
  assert.equal(count(host, 'session.create'), 0)
  assert.equal(host.opened[0][0], 'real')
  assert.equal(host.opened[0][1].route.connectionId, 'studio')
  assert.equal(host.opened[0][1].workspaceOwnerKey, 'bot:studio::a')
  assert.equal(host.opened[0][1].expectHistory, true)
})

test('a double click on a new bot creates one hidden chat', async () => {
  const host = chatHost({ delay: 5 })
  await Promise.all([openBot(host, row()), openBot(host, row())])
  assert.equal(count(host, 'session.create'), 1)
  assert.equal(host.calls.find(([name]) => name === 'session.create')[2].hidden, true)
  assert.equal(host.opened.length, 1)
})

test('a chat created elsewhere at the same moment wins', async () => {
  const host = chatHost({ onTitle: sessions => sessions.push({ id: 'winner', title: 'Bot Chat' }) })
  await openBot(host, row())
  assert.equal(host.opened[0][0], 'winner')
})

test('a known chat that cannot be found is refused, never replaced', async () => {
  const host = chatHost()
  await assert.rejects(openBot(host, row({ chatId: 'known' })), /existing chat/)
  assert.equal(count(host, 'session.create'), 0)
  assert.equal(host.opened.length, 0)
})

test('the last bot clicked is the one that opens', async () => {
  const slow = chatHost({ delay: 30, sessions: [{ id: 'slow', title: 'Bot Chat' }] })
  const fast = chatHost({ sessions: [{ id: 'fast', title: 'Bot Chat' }] })
  await Promise.all([openBot(slow, row()), openBot(fast, row({ key: 'local::b' }))])
  assert.equal(slow.opened.length, 0)
  assert.equal(fast.opened.length, 1)
})

test('adds one sidebar tab, reveals it once, and never replaces Chats', async () => {
  const revealed = []
  const plugin = await loadPlugin({ host: { openSession() {}, requestProfile() {}, revealPane: id => revealed.push(id) } })
  const storage = new Map()
  const entries = register(plugin, storage)
  assert.deepEqual(plain(entries.map(entry => entry.area)), ['themes', 'panes', 'routes', 'sidebar.nav'])
  assert.deepEqual(plain(entries[1].data.dock), { pane: 'sessions', pos: 'center', enforce: true })
  await new Promise(done => setTimeout(done, 10))
  register(plugin, storage)
  await new Promise(done => setTimeout(done, 10))
  assert.deepEqual(revealed, ['ega-hermes-grok-theme:roster'])
})

test('side threads come from running and closed chats, without the main chat or background runs', async () => {
  const asked = []
  const lists = {
    live: [{ id: 't1', title: 'Launch plan', message_count: 3, last_active_at: 5 }, { id: 'main-tip', title: 'Renamed' },
      { id: 'c', title: 'Daily', source: 'cron' }, { id: 's', title: 'Helper', source: 'subagent' }, { id: 'e', message_count: 0 }],
    stored: [{ id: 't1', title: 'Launch plan', message_count: 3 }, { id: 'old', title: 'Bot Chat' },
      { id: 'x', title: 'Part', resolved_id: 'main-tip' }, { id: 't2', title: '', preview: '**Hi** there', last_active_at: 9 },
      { id: 't3', resolved_id: 't3-tip' }]
  }
  const host = { requestProfile: async (to, method, params) => { asked.push([to.connectionId, method, params.profile]); return { sessions: lists[params.scope] } } }
  const threads = await loadThreads(host, row({ route: route('studio', 'a'), chatId: 'main', tipId: 'main-tip' }))
  assert.deepEqual(plain(threads.map(item => [item.id, item.tipId, item.title])),
    [['t2', 't2', 'Hi there'], ['t1', 't1', 'Launch plan'], ['t3', 't3-tip', 'Untitled thread']])
  assert.deepEqual(asked, [['studio', 'session.list', 'a'], ['studio', 'session.list', 'a']])
})

test('threads work on an older gateway and report a machine that does not answer', async () => {
  const older = { requestProfile: async (to, method, params) => { if (params.scope) throw new Error('invalid params'); return { sessions: [{ id: 't1', title: 'Plan' }] } } }
  assert.deepEqual(plain((await loadThreads(older, row())).map(item => item.id)), ['t1'])
  await assert.rejects(loadThreads({ requestProfile: async () => { throw new Error('offline') } }, row()), /did not return/)
})

test('a side thread opens as itself; the bot still opens its main chat', async () => {
  const host = chatHost({ sessions: [{ id: 'real', title: 'Bot Chat', message_count: 4 }] })
  await openThread(host, row(), { id: 't1', title: 'Launch plan', message_count: 3 })
  await openBot(host, row({ chatId: 'real' }))
  assert.deepEqual(host.opened.map(([id, options]) => [id, options.tabTitle]), [['t1', undefined], ['real', 'Bot Chat']])
  assert.equal(count(host, 'session.create'), 0)
})

test('a later click on the bot beats a slow thread', async () => {
  const slow = { ...chatHost(), prepareUserOpen: () => new Promise(done => setTimeout(done, 30)) }
  const fast = chatHost({ sessions: [{ id: 'real', title: 'Bot Chat' }] })
  await Promise.all([openThread(slow, row(), { id: 't1' }), openBot(fast, row())])
  assert.equal(slow.opened.length, 0)
  assert.equal(fast.opened.length, 1)
})
