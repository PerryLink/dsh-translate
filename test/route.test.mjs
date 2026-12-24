import test from 'node:test'
import assert from 'node:assert/strict'
import { latestRoute, resolveAuxiliaryTranslationRoute } from '../lib/service.mjs'

const header = (provider, model) => ({ type: 'request/header', data: { header: { config: { provider, model } } } })

test('config pair wins over auxiliary and sessions', () => {
  const route = latestRoute({
    config: { provider: 'p', model: 'm' },
    auxiliary: { resolve: () => ({ provider: 'aux', model: 'aux-m' }) },
    sessions: { list: () => [{ snapshotEvents: () => [header('s', 's')] }] },
  })
  assert.deepEqual(route, { provider: 'p', model: 'm', source: 'config' })
})

test('auxiliary translation model wins over session route when config is unset (DSH 0.4.0+)', () => {
  const route = latestRoute({
    config: { provider: '', model: '' },
    auxiliary: { resolve: (slot) => (slot === 'translation' ? { provider: 'deepseek', model: 'deepseek-chat' } : undefined) },
    sessions: { list: () => [{ snapshotEvents: () => [header('s', 's')] }] },
  })
  assert.deepEqual(route, { provider: 'deepseek', model: 'deepseek-chat', source: 'auxiliary' })
})

test('resolveAuxiliaryTranslationRoute probes llm auxiliary properties as fallback', () => {
  const hit = resolveAuxiliaryTranslationRoute(undefined, {
    auxiliary: { translation: { provider: 'openai', model: 'gpt-4.1-mini' } },
  })
  assert.deepEqual(hit, { provider: 'openai', model: 'gpt-4.1-mini', source: 'auxiliary' })
  assert.equal(resolveAuxiliaryTranslationRoute(undefined, {}), undefined)
})

test('falls back to the newest request header', () => {
  const route = latestRoute({
    config: { provider: '', model: '' },
    sessions: {
      list: () => [
        { snapshotEvents: () => [header('old', 'old-model')] },
        { snapshotEvents: () => [header('new', 'new-model')] },
      ],
    },
  })
  assert.deepEqual(route, { provider: 'new', model: 'new-model', source: 'session' })
})

test('supports the legacy .events getter', () => {
  const route = latestRoute({
    config: {},
    sessions: { list: () => [{ events: [header('legacy', 'm')] }] },
  })
  assert.equal(route.provider, 'legacy')
})

test('returns undefined without a route', () => {
  assert.equal(latestRoute({ config: {}, sessions: { list: () => [] } }), undefined)
  assert.equal(latestRoute({ config: {}, sessions: undefined }), undefined)
})
