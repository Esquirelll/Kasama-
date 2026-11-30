import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { optionId, SearchResults, type Row, type ViewGroup } from '@/components/search/SearchResults'
import { useSearchNavigate } from '@/components/search/useSearchNavigate'
import { MicIcon, SearchIcon } from '@/components/ui/icons'
import { buildIndex, getIndexIfReady, search, type Index, type Kind } from '@/search'

/** Results shown per group before "Show more". */
const CAP = 5
const TRY = ['Visa', 'Hotels', 'Scams', 'SIM', 'Thailand', 'Cambodia']

const XIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className="h-4 w-4"><path d="M6 6l12 12M18 6L6 18" /></svg>
)

/**
 * Site-wide search: countries, topics, places and the guide text itself, plus the home page.
 * The index is built from the same data the pages show, the first time the box is used.
 */
export function SearchBar({ onNotify }: { onNotify: (message: string) => void }) {
  const listId = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState<Index | null>(() => getIndexIfReady())
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(0)
  const [expanded, setExpanded] = useState<ReadonlySet<Kind>>(new Set())
  const navigate = useSearchNavigate(onNotify)

  const ensureIndex = useCallback(() => {
    if (idx) return
    setFailed(false)
    buildIndex().then(setIdx).catch(() => setFailed(true))
  }, [idx])

  const q = query.trim()
  const view: ViewGroup[] = useMemo(() => {
    if (!idx || !q) return []
    return search(idx, q, 40).map((group) => {
      const shown = expanded.has(group.kind) ? group.hits : group.hits.slice(0, CAP)
      const rows: Row[] = shown.map((hit) => ({ type: 'hit', hit }))
      if (shown.length < group.hits.length) rows.push({ type: 'more', kind: group.kind, remaining: group.hits.length - shown.length })
      return { group, rows }
    })
  }, [idx, q, expanded])
  const flat = useMemo(() => view.flatMap((g) => g.rows), [view])
  const total = view.reduce((n, g) => n + g.group.total, 0)

  // a new search starts on its best match
  useEffect(() => { setActive(0); setExpanded(new Set()) }, [q])
  // keep the highlighted row inside the visible part of the list
  useEffect(() => {
    if (open && flat.length) document.getElementById(optionId(listId, active))?.scrollIntoView({ block: 'nearest' })
  }, [active, open, flat.length, listId])
  // a click or tap anywhere else closes the list
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  const pick = (row: Row | undefined) => {
    if (!row) return
    if (row.type === 'more') {
      setExpanded((s) => new Set(s).add(row.kind))
      return
    }
    navigate(row.hit.entry)
    setOpen(false)
    input.current?.blur()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = flat.length
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) { setOpen(true); ensureIndex(); return }
      if (n) setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % n : (a - 1 + n) % n))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (open && n) pick(flat[active])
    } else if (e.key === 'Escape') {
      // closes the list first, then clears the box; only then does Esc reach the map (which zooms out)
      if (open && (q || n)) { e.stopPropagation(); setOpen(false) }
      else if (query) { e.stopPropagation(); setQuery('') }
    } else if (e.key === 'Tab') setOpen(false)
  }

  const show = open
  const suggest = !q
  const status = !q ? '' : !idx ? 'Loading search' : total ? `${total} result${total === 1 ? '' : 's'}` : 'No results'

  return (
    <div ref={wrap} className="relative min-w-0 flex-1 md:flex-none">
      <form
        role="search"
        onSubmit={(e) => { e.preventDefault(); if (open && flat.length) pick(flat[active]) }}
        className="flex w-full items-center gap-3 rounded-full border border-white/80 px-4 py-2 focus-within:border-gold focus-within:ring-1 focus-within:ring-gold md:w-72 lg:w-48 min-[1440px]:w-72"
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-white" />
        <label htmlFor={`${listId}-input`} className="sr-only">Search destinations, topics and places</label>
        <input
          ref={input}
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={show && flat.length > 0}
          aria-controls={show && flat.length > 0 ? listId : undefined}
          aria-activedescendant={show && flat.length > 0 ? optionId(listId, active) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); ensureIndex() }}
          onFocus={() => { setOpen(true); ensureIndex() }}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent font-nav text-sm uppercase tracking-nav text-white placeholder:text-white/70 focus:outline-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {query ? (
          <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setOpen(true); input.current?.focus() }} className="shrink-0 text-white/80 transition-colors hover:text-gold"><XIcon /></button>
        ) : (
          // Decorative (not a button): voice search is not part of this prototype.
          <MicIcon className="h-4 w-4 shrink-0 text-white/80" />
        )}
      </form>
      <p role="status" className="sr-only">{status}</p>

      {show && (
        <div className="absolute left-0 top-full z-50 mt-2 w-[min(92vw,31rem)] border border-gold/50 bg-navy-deep shadow-[0_20px_50px_rgba(12,36,60,0.6)]">
          <div className="max-h-[min(70vh,34rem)] overflow-y-auto overscroll-contain">
            {suggest && (
              <div className="px-4 py-4">
                <p className="font-nav text-[0.7rem] uppercase tracking-[0.25em] text-gold">Try searching for</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {TRY.map((w) => (
                    <li key={w}>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQuery(w); input.current?.focus() }} className="rounded-full border border-white/30 px-3 py-1 text-sm transition-colors hover:border-gold hover:text-gold">{w}</button>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-white/60">Countries, topics, places, or any word from the guides.</p>
              </div>
            )}
            {!suggest && !idx && !failed && <p className="px-4 py-4 text-white/70">Loading search…</p>}
            {!suggest && failed && (
              <p className="px-4 py-4 text-white/80">
                Search could not load. <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={ensureIndex} className="text-gold underline underline-offset-2">Try again</button>
              </p>
            )}
            {!suggest && idx && view.length === 0 && (
              <div className="px-4 py-4">
                <p className="text-white/90">No results for “{q}”.</p>
                <p className="mt-1 text-sm text-white/60">Check the spelling, or try a country, a topic like visa or hotels, or a place name.</p>
              </div>
            )}
            {view.length > 0 && <SearchResults listId={listId} query={q} view={view} active={active} onPick={pick} onHover={setActive} />}
          </div>
          {view.length > 0 && (
            <p className="hidden border-t border-white/10 px-4 py-2 text-xs text-white/50 sm:block">↑ ↓ to move · Enter to open · Esc to close</p>
          )}
        </div>
      )}
    </div>
  )
}
