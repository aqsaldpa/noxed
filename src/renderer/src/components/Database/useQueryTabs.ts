import { useRef, useState } from 'react'

export interface QueryTab {
  id: number
  title: string
}

interface QueryTabsOptions<S> {
  /** Current editor and result state, saved when leaving a tab. */
  capture: () => S
  /** Puts a tab's saved state back; `undefined` means a fresh, empty tab. */
  restore: (state: S | undefined) => void
}

/** Several query tabs on one connection, each keeping its own SQL and results. */
export function useQueryTabs<S>({ capture, restore }: QueryTabsOptions<S>) {
  const [tabs, setTabs] = useState<QueryTab[]>([{ id: 1, title: 'Query 1' }])
  const [active, setActive] = useState(1)
  const saved = useRef(new Map<number, S>())
  const nextId = useRef(2)

  function activate(id: number) {
    if (id === active) return
    saved.current.set(active, capture())
    restore(saved.current.get(id))
    setActive(id)
  }

  function add() {
    const id = nextId.current++
    saved.current.set(active, capture())
    setTabs(t => [...t, { id, title: `Query ${id}` }])
    restore(undefined)
    setActive(id)
  }

  function close(id: number) {
    if (tabs.length === 1) return
    const index = tabs.findIndex(t => t.id === id)
    const remaining = tabs.filter(t => t.id !== id)
    setTabs(remaining)
    saved.current.delete(id)
    if (id === active) {
      const next = remaining[Math.max(0, index - 1)].id
      restore(saved.current.get(next))
      setActive(next)
    }
  }

  return { tabs, active, activate, add, close }
}
