import test from 'node:test'
import assert from 'node:assert/strict'
import {
  RequestVersionGuard,
  applyDirectionalGlossary,
  chunkMarkdownForTranslation,
} from '../lib/v2-bilingual-stream.mjs'

test('RequestVersionGuard rejects stale async versions', () => {
  const guard = new RequestVersionGuard()
  const v1 = guard.next()
  const v2 = guard.next()
  assert.equal(guard.isLatest(v1), false)
  assert.equal(guard.isLatest(v2), true)
})

test('applyDirectionalGlossary uses longest-match-first and word boundaries without reversing', () => {
  const glossary = {
    'Agent': '智能体',
    'Agent Harness': '智能体底座',
  }
  const out = applyDirectionalGlossary('Agent Harness powers each Agent and Agentic tool.', glossary)
  assert.equal(out, '智能体底座 powers each 智能体 and Agentic tool.')
})

test('chunkMarkdownForTranslation protects fenced code, LaTeX, and tables', () => {
  const md = [
    'Hello world.',
    '```js',
    'const x = 1',
    '```',
    '$$',
    'E = mc^2',
    '$$',
    '| A | B |',
    '| - | - |',
    'After table.',
  ].join('\n')
  const segs = chunkMarkdownForTranslation(md)
  assert.equal(segs.filter(s => !s.translatable).length, 3)
  assert.equal(segs.filter(s => s.translatable).length, 2)
})
