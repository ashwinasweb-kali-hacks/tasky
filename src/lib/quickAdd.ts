// Inline syntax for the add bar: "Buy milk #errands !high".
// `#word` adds a tag (created if new); `!low` `!med` `!high` or `!1` `!2` `!3`
// (or `!!!`) sets the priority. Everything else is the title.

import type { Priority } from '../data'

const PRIORITY_WORDS: Record<string, Priority> = {
  low: 1,
  '1': 1,
  med: 2,
  medium: 2,
  '2': 2,
  high: 3,
  '3': 3,
}

export function parseQuickAdd(input: string): { title: string; tags: string[]; priority: Priority | null } {
  const tags: string[] = []
  let priority: Priority | null = null
  const words = input.split(/\s+/).filter((w) => {
    // Trailing punctuation is not part of a tag or a priority: "#home." and
    // "!high," should still apply. A word made only of bangs is left alone.
    const bare = /^!+$/.test(w) ? w : w.replace(/[.,;:!?]+$/, '')
    const tag = /^#([\p{L}\p{N}_-]{1,24})$/u.exec(bare)
    if (tag) {
      if (!tags.some((t) => t.toLowerCase() === tag[1].toLowerCase())) tags.push(tag[1])
      return false
    }
    const bang = /^!(low|med|medium|high|[123])$/i.exec(bare)
    if (bang) {
      priority = PRIORITY_WORDS[bang[1].toLowerCase()]
      return false
    }
    if (/^!{1,3}$/.test(bare)) {
      priority = bare.length as Priority
      return false
    }
    return true
  })
  return { title: words.join(' ').trim(), tags, priority }
}
