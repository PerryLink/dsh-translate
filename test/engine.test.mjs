import test from 'node:test'
import assert from 'node:assert/strict'
import { batchSegments, parseArrayAnswer, placeholdersIntact, translateSegments } from '../lib/engine.mjs'
import { fakeAssembler, fakeLlm } from './helpers.mjs'

test('placeholder multiset must match', () => {
  assert.equal(placeholdersIntact('⟦0⟧ a ⟦1⟧', 'x ⟦1⟧ y ⟦0⟧'), true)
  assert.equal(placeholdersIntact('⟦0⟧ a', 'x'), false)
  assert.equal(placeholdersIntact('⟦0⟧ a ⟦1⟧', '⟦0⟧ a ⟦0⟧'), false)
})

test('batches respect count and characters', () => {
  const batches = batchSegments(['aa', 'bb', 'cc', 'dd'], 2, 1000)
  assert.deepEqual(batches.map((batch) => batch.items), [['aa', 'bb'], ['cc', 'dd']])
  const byChars = batchSegments(['aaaa', 'bbbb'], 10, 5)
  assert.deepEqual(byChars.map((batch) => batch.items), [['aaaa'], ['bbbb']])
})

test('parses arrays out of fences and prose', () => {
  assert.deepEqual(parseArrayAnswer('```json\n["a"]\n```'), ['a'])
  assert.deepEqual(parseArrayAnswer('result: ["a", "b"] done'), ['a', 'b'])
  assert.equal(parseArrayAnswer('no array here'), undefined)
})

test('translates every segment and keeps placeholders', async () => {
  const llm = fakeLlm([['翻译 ⟦0⟧', '第二段']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['translate ⟦0⟧', 'second'], assembler: fakeAssembler, timeoutMs: 5000,
    maxSegments: 10, maxChars: 1000,
  })
  assert.deepEqual(result.translations, ['翻译 ⟦0⟧', '第二段'])
  assert.deepEqual(result.failed, [])
  assert.equal(result.error, null)
  assert.equal(llm.calls.length, 1)
})

test('falls back to the original only for the segment that lost a placeholder', async () => {
  const llm = fakeLlm([['翻译（丢了占位符）', '第二段']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['translate ⟦0⟧', 'second'], assembler: fakeAssembler, timeoutMs: 5000,
  })
  assert.deepEqual(result.failed, [0])
  assert.deepEqual(result.translations, ['translate ⟦0⟧', '第二段'])
  assert.match(result.error, /placeholder/)
})

test('keeps the translations of the other segments when several lose a placeholder in one batch', async () => {
  const llm = fakeLlm([['一', '二', '三', '四']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one ⟦0⟧', 'two', 'three ⟦1⟧', 'four'], assembler: fakeAssembler, timeoutMs: 5000,
  })
  // 0 and 2 lost their placeholders; 1 and 3 kept their translations.
  assert.deepEqual(result.failed, [0, 2])
  assert.deepEqual(result.translations, ['one ⟦0⟧', '二', 'three ⟦1⟧', '四'])
  assert.match(result.error, /segment 0 lost or changed a placeholder/)
})

test('a non-string entry only costs its own segment', async () => {
  const llm = fakeLlm([['一', 42, '三']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one', 'two', 'three'], assembler: fakeAssembler, timeoutMs: 5000,
  })
  assert.deepEqual(result.failed, [1])
  assert.deepEqual(result.translations, ['一', 'two', '三'])
})

test('a bad batch does not discard the good batches around it', async () => {
  const llm = fakeLlm([['坏 ⟦9⟧', '二'], ['三']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one ⟦0⟧', 'two', 'three'], assembler: fakeAssembler, timeoutMs: 5000,
    maxSegments: 2, maxChars: 1000,
  })
  assert.equal(llm.calls.length, 2)
  assert.deepEqual(result.failed, [0])
  assert.deepEqual(result.translations, ['one ⟦0⟧', '二', '三'])
  assert.match(result.error, /placeholder/)
})

test('an unparseable batch still fails whole, because answers cannot be attributed', async () => {
  const llm = fakeLlm([['一']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one', 'two'], assembler: fakeAssembler, timeoutMs: 5000,
  })
  assert.deepEqual(result.failed, [0, 1])
  assert.deepEqual(result.translations, ['one', 'two'])
  assert.match(result.error, /JSON array of the expected length/)
})

test('splits into multiple model calls', async () => {
  const llm = fakeLlm([['一', '二'], ['三']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one', 'two', 'three'], assembler: fakeAssembler, timeoutMs: 5000,
    maxSegments: 2, maxChars: 1000,
  })
  assert.equal(llm.calls.length, 2)
  assert.deepEqual(result.translations, ['一', '二', '三'])
})

test('a stream error fails closed', async () => {
  const llm = { async *stream() { throw new Error('network down') } }
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one'], assembler: fakeAssembler, timeoutMs: 5000,
  })
  assert.deepEqual(result.translations, ['one'])
  assert.deepEqual(result.failed, [0])
  assert.match(result.error, /network down/)
})

test('a batch asks for no thinking by default', async () => {
  const llm = fakeLlm([['一']])
  const result = await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one'], assembler: fakeAssembler, timeoutMs: 5000,
  })
  assert.deepEqual(result.translations, ['一'])
  assert.equal(llm.calls[0].reasoningEffort, 'off')
  // `temperature` is ignored while thinking is on, so it must not come back.
  assert.equal(Object.hasOwn(llm.calls[0], 'temperature'), false)
})

test('an explicit reasoning effort reaches the request', async () => {
  const llm = fakeLlm([['一']])
  await translateSegments({
    llm, route: { provider: 'deepseek', model: 'm' }, targetLang: 'zh',
    segments: ['one'], assembler: fakeAssembler, timeoutMs: 5000, reasoningEffort: 'low',
  })
  assert.equal(llm.calls[0].reasoningEffort, 'low')
})
