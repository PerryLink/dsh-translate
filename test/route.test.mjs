import assert from 'node:assert/strict'
import test from 'node:test'
import { bindAuxiliaryTranslationSlot, latestRoute, resolveAuxiliaryTranslationRoute } from '../lib/service.mjs'

test('config pair wins over sessions', () => {
  const route = latestRoute({
    config: { provider: 'cfg', model: 'cfg-m' },
    sessions: { list: () => [{ events: [{ type: 'request/header', data: { header: { config: { provider: 'sess', model: 'sess-m' } } } }] }] },
  })
  assert.deepEqual(route, { provider: 'cfg', model: 'cfg-m', source: 'config' })
})

test('bindAuxiliaryTranslationSlot + resolveAuxiliaryTranslationRoute follow real DSH 0.4.0 AuxiliaryModel.bindSlot API', async () => {
  /** @type {Array<{ task: object }>} */
  const boundTasks = []
  class FakeAuxiliaryModel {
    static bindSlot(_ctx, task) {
      boundTasks.push({ task })
      return {
        async resolve(primary) {
          return {
            route: { provider: 'deepseek', model: 'deepseek-chat' },
            requestedEffort: 'lowest',
            configure: () => undefined,
            primarySeen: primary,
          }
        },
      }
    }
  }
  const fakeService = new FakeAuxiliaryModel()
  const fakeCtx = { get: (name) => (name === 'auxiliaryModel' ? fakeService : undefined) }
  const slot = bindAuxiliaryTranslationSlot(fakeCtx)
  assert.ok(slot !== undefined)
  assert.equal(boundTasks.length, 1)
  assert.equal(boundTasks[0].task.id, 'dsh-translate')
  assert.equal(boundTasks[0].task.defaultModel, 'auxiliary')

  const route = await resolveAuxiliaryTranslationRoute(slot, { provider: 'sess', model: 'sess-m' })
  assert.equal(route?.provider, 'deepseek')
  assert.equal(route?.model, 'deepseek-chat')
  assert.equal(route?.requestedEffort, 'lowest')
  assert.equal(route?.source, 'auxiliary')
  assert.equal(typeof route?.configure, 'function')
})

test('bindAuxiliaryTranslationSlot returns undefined on 0.3.x hosts without auxiliaryModel', async () => {
  const slot = bindAuxiliaryTranslationSlot({ get: () => undefined })
  assert.equal(slot, undefined)
  assert.equal(await resolveAuxiliaryTranslationRoute(slot), undefined)
})
