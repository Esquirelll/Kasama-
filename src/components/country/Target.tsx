import { createContext, useContext } from 'react'
import type { Block } from '@/data/types'
import { containsTarget, type Ids } from '@/search/ids'

/** The place a search result points at ("i3" = an item, "l12" = a line of text), plus the numbering needed to find it. */
export interface Target { ids: Ids; target: string | null }

export const TargetContext = createContext<Target | null>(null)
export const useTarget = () => useContext(TargetContext)

/** The id the search uses for this block: items have "iN", lines of text and labels have "lN". */
export function sidOf(b: Block | undefined, ids: Ids | undefined): string | undefined {
  if (!b || !ids) return undefined
  if (b.t === 'item') return ids.item.get(b)
  if (b.t === 'ul') return undefined
  return ids.line.get(b.p)
}

/** Does any of these blocks hold the searched-for spot? (Used to open the right row.) */
export const holds = (t: Target | null, blocks: (Block | undefined)[]) =>
  !!t?.target && containsTarget(blocks.filter((b): b is Block => !!b), t.ids, t.target)

/** CSS class that flashes the searched-for spot (see index.css). */
export const hitClass = (t: Target | null, sid: string | undefined) => (t?.target && sid && t.target === sid ? ' search-hit' : '')

/** Scrolls to an element. Inside the floating guide panel only the panel scrolls, so the map behind it stays put. */
export function scrollToEl(el: HTMLElement) {
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto'
  for (let p = el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight + 1) {
      const top = p.scrollTop + (el.getBoundingClientRect().top - p.getBoundingClientRect().top) - p.clientHeight / 3
      p.scrollTo({ top: Math.max(0, top), behavior })
      return
    }
  }
  el.scrollIntoView({ block: 'center', behavior })
}
