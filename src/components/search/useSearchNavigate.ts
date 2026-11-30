import { useCallback } from 'react'
import { MESSAGES } from '@/data/site'
import { useCountryParam } from '@/hooks/useCountryParam'
import type { Entry } from '@/search'

/** What happens when a search result is chosen: open the country / topic / place / line of text, or scroll to a part of the home page. */
export function useSearchNavigate(notify: (message: string) => void) {
  const { country: current, go } = useCountryParam()
  return useCallback(
    (e: Entry) => {
      const action = e.site?.action
      if (action) return notify(MESSAGES[action]) // Book, Other, Philippines: the same small notes as elsewhere on the site
      if (e.kind === 'site') {
        document.getElementById(e.site?.target ?? 'top')?.scrollIntoView({ block: 'start' })
        return
      }
      if (!e.country) return
      // The emergency card sits above the topics, so it opens on the country overview.
      if (e.item === 'emergency') go({ country: e.country, item: 'emergency' })
      else go({ country: e.country, section: e.section, item: e.item, line: e.line })
      // A different country scrolls the map into view by itself; for the same country the guide may be off screen.
      if (current === e.country) requestAnimationFrame(() => document.getElementById('map-stage')?.scrollIntoView({ block: 'start' }))
    },
    [current, go, notify],
  )
}
