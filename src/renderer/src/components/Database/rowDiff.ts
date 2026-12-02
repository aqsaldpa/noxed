import { toEditable } from '../../lib/dbSql'
import type { QueryResult } from './types'

/** Cells (`row-column`) whose value changed between two watch-mode runs. */
export function computeRowDiff(prev: QueryResult | null, next: QueryResult): Set<string> {
  if (!prev) return new Set()
  const changes = new Set<string>()
  const maxRows = Math.max(prev.rows.length, next.rows.length)
  for (let i = 0; i < maxRows; i++) {
    const oldRow = prev.rows[i]
    const newRow = next.rows[i]
    if (!oldRow && newRow) {
      next.columns.forEach(col => changes.add(`${i}-${col}`))
    } else if (oldRow && newRow) {
      for (const col of next.columns) {
        if (toEditable(newRow[col]) !== toEditable(oldRow[col])) changes.add(`${i}-${col}`)
      }
    }
  }
  return changes
}
