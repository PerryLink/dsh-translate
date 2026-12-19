/**
 * v2.0 P0 bilingual race guard, directional injective glossary, and structural
 * stream chunker for `dsh-translate`:
 * - `RequestVersionGuard`: drops stale out-of-order async translation responses.
 * - `applyDirectionalGlossary`: word-boundary + longest-match-first directional
 *   term substitution (NO automatic bidirectional reversal).
 * - `chunkMarkdownForTranslation`: state-machine structural splitter that never
 *   splits fenced code blocks, LaTeX display equations, or Markdown tables.
 */

/** Monotonic request-version guard preventing stale async translations from overwriting newer DOM state. */
export class RequestVersionGuard {
  constructor() {
    this.version = 0
  }

  next() {
    this.version += 1
    return this.version
  }

  isLatest(token) {
    return token === this.version
  }
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
}

/**
 * Apply a directional injective glossary (`source -> target`) using longest-match-first
 * and ASCII word boundaries (never auto-reversed).
 */
export function applyDirectionalGlossary(text, glossaryMap) {
  const entries = Object.entries(glossaryMap ?? {})
    .filter(([k, v]) => k.trim() !== '' && typeof v === 'string')
    .sort((a, b) => b[0].length - a[0].length)
  if (entries.length === 0) return text

  const placeholders = []
  let working = text
  for (const [source, target] of entries) {
    const isAsciiWord = /^[A-Za-z0-9_-]+$/u.test(source)
    const pattern = isAsciiWord
      ? new RegExp(`\\b${escapeRegExp(source)}\\b`, 'gu')
      : new RegExp(escapeRegExp(source), 'gu')
    working = working.replace(pattern, () => {
      const idx = placeholders.length
      placeholders.push(target)
      return `\uE000GLOSS_${idx}\uE001`
    })
  }
  return working.replace(/\uE000GLOSS_(\d+)\uE001/gu, (_m, idx) => placeholders[Number(idx)] ?? '')
}

/**
 * State-machine structural splitter that separates translatable prose from
 * protected blocks (fenced code blocks, `$$...$$` LaTeX blocks, and Markdown tables).
 */
export function chunkMarkdownForTranslation(markdown) {
  const lines = markdown.split(/\r?\n/u)
  const segments = []
  let mode = 'prose' // 'prose' | 'fence' | 'math' | 'table'
  let fenceChar = ''
  let buf = []

  const flush = (translatable) => {
    if (buf.length === 0) return
    segments.push({ translatable, text: buf.join('\n') })
    buf = []
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (mode === 'fence') {
      buf.push(line)
      if (trimmed.startsWith(fenceChar)) {
        flush(false)
        mode = 'prose'
      }
      continue
    }
    if (mode === 'math') {
      buf.push(line)
      if (trimmed === '$$') {
        flush(false)
        mode = 'prose'
      }
      continue
    }
    if (/^(```|~~~)/u.test(trimmed)) {
      flush(mode === 'prose')
      fenceChar = trimmed.slice(0, 3)
      mode = 'fence'
      buf.push(line)
      continue
    }
    if (trimmed === '$$') {
      flush(mode === 'prose')
      mode = 'math'
      buf.push(line)
      continue
    }
    if (/^\|.*\|$/u.test(trimmed)) {
      if (mode !== 'table') {
        flush(true)
        mode = 'table'
      }
      buf.push(line)
      continue
    }
    if (mode === 'table') {
      flush(false)
      mode = 'prose'
    }
    buf.push(line)
  }
  flush(mode === 'prose')
  return segments
}
