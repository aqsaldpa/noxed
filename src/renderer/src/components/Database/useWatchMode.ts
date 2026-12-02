import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { computeRowDiff } from './rowDiff'
import type { QueryResult } from './types'

interface WatchOptions {
  clientRef: MutableRefObject<string | null>
  /** Identifies the query run that owns the grid; a tick from an older run is dropped. */
  queryRunRef: MutableRefObject<number>
  setResults: (result: QueryResult) => void
}

/** Re-runs a query every few seconds and briefly marks the cells that changed. */
export function useWatchMode({ clientRef, queryRunRef, setResults }: WatchOptions) {
  const [active, setActive] = useState(false)
  const [seconds, setSeconds] = useState(5)
  const [countdown, setCountdown] = useState(0)
  const [changedCells, setChangedCells] = useState<Set<string>>(new Set())
  const prevRef = useRef<QueryResult | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const countdownRef = useRef<NodeJS.Timeout | null>(null)

  function stop() {
    setActive(false)
    if (timerRef.current) clearInterval(timerRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)
    timerRef.current = null
    countdownRef.current = null
    setChangedCells(new Set())
    setCountdown(0)
    prevRef.current = null
  }

  async function tick(query: string) {
    if (!clientRef.current) return
    if (!query) { stop(); return }
    const run = queryRunRef.current
    try {
      const result = await window.api.database.query(clientRef.current, query)
      if (run !== queryRunRef.current) return
      const diff = computeRowDiff(prevRef.current, result)
      if (diff.size > 0) {
        setChangedCells(diff)
        setTimeout(() => setChangedCells(new Set()), 3000)
      }
      prevRef.current = { ...result }
      setResults(result)
    } catch { /* silent during watch */ }
  }

  function start(sql: string, current: QueryResult | null) {
    const query = sql.trim()
    if (!query || !clientRef.current) return
    prevRef.current = current ? { ...current } : null
    setActive(true)
    setCountdown(seconds)
    countdownRef.current = setInterval(() => setCountdown(c => c <= 1 ? seconds : c - 1), 1000)
    timerRef.current = setInterval(() => tick(query), seconds * 1000)
  }

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)
  }, [])

  return { active, seconds, setSeconds, countdown, changedCells, start, stop, running: () => timerRef.current !== null }
}
