import { Fragment } from 'react'
import { SectionIcon } from '@/components/country/SectionIcons'
import { HomeIcon, PinIcon } from '@/components/ui/icons'
import { photoUrl } from '@/data/photos'
import { highlight, snippet, type Entry, type Group, type Hit, type Kind } from '@/search'

/** One line in the list: a result, or the "Show more" button at the end of a group. */
export type Row = { type: 'hit'; hit: Hit } | { type: 'more'; kind: Kind; remaining: number }
export interface ViewGroup { group: Group; rows: Row[] }

export const optionId = (listId: string, n: number) => `${listId}-opt-${n}`

function Hl({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((p, i) =>
        p.hit ? <mark key={i} className="rounded-sm bg-gold/35 px-0.5 text-white">{p.t}</mark> : <Fragment key={i}>{p.t}</Fragment>,
      )}
    </>
  )
}

function Lead({ e }: { e: Entry }) {
  const photo = e.photo ? photoUrl(e.photo) : undefined
  if (photo) return <img src={photo} alt="" loading="lazy" decoding="async" className="h-10 w-10 shrink-0 object-cover" />
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center border border-white/15 text-gold">
      {e.section ? <SectionIcon k={e.section} className="h-5 w-5" /> : e.kind === 'site' ? <HomeIcon className="h-5 w-5" /> : <PinIcon className="h-5 w-5" />}
    </span>
  )
}

type Props = {
  listId: string
  query: string
  view: ViewGroup[]
  active: number
  onPick: (row: Row) => void
  onHover: (n: number) => void
}

/** The grouped list of results. Rows are numbered in reading order so the arrow keys can move through them. */
export function SearchResults({ listId, query, view, active, onPick, onHover }: Props) {
  let n = -1
  return (
    <div role="listbox" id={listId} aria-label="Search results">
      {view.map(({ group, rows }) => (
        <div key={group.kind} role="group" aria-labelledby={`${listId}-g-${group.kind}`} className="border-b border-white/10 last:border-b-0">
          <h4 id={`${listId}-g-${group.kind}`} className="flex items-baseline justify-between px-4 pb-1 pt-3 font-nav text-[0.7rem] uppercase tracking-[0.25em] text-gold">
            {group.label}
            <span className="tracking-normal text-white/50">{group.total}</span>
          </h4>
          {rows.map((row) => {
            n += 1
            const i = n
            const on = i === active
            const base = `flex cursor-pointer items-center gap-3 border-l-2 px-4 py-2.5 transition-colors ${on ? 'border-gold bg-white/10' : 'border-transparent'}`
            if (row.type === 'more')
              return (
                <div key="more" role="option" id={optionId(listId, i)} aria-selected={on} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(row)} onMouseMove={() => onHover(i)} className={`${base} font-nav text-xs uppercase tracking-nav text-gold`}>
                  Show {row.remaining} more
                </div>
              )
            const e = row.hit.entry
            return (
              <div key={e.id} role="option" id={optionId(listId, i)} aria-selected={on} onMouseDown={(ev) => ev.preventDefault()} onClick={() => onPick(row)} onMouseMove={() => onHover(i)} className={base}>
                <Lead e={e} />
                <span className="min-w-0 flex-1">
                  {e.kind === 'text' ? (
                    <span className="line-clamp-2 block font-body text-base leading-snug text-white/90"><Hl text={snippet(e.text ?? e.title, query)} query={query} /></span>
                  ) : (
                    <span className="block truncate font-body text-base font-semibold"><Hl text={e.title} query={query} /></span>
                  )}
                  {e.sub && <span className="block truncate text-sm text-white/60">{e.sub}</span>}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
