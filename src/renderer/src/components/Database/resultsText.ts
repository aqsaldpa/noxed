import { toEditable } from '../../lib/dbSql'
import type { QueryResult } from './types'

/** Tab-separated header and rows, for pasting into a spreadsheet. */
export function resultsAsTsv(results: QueryResult): string {
  const rows = results.rows.map(r => results.columns.map(c => toEditable(r[c])).join('\t')).join('\n')
  return `${results.columns.join('\t')}\n${rows}`
}

/** RFC 4180 CSV: fields with commas, quotes or newlines are quoted, quotes doubled. */
export function resultsAsCsv(results: QueryResult): string {
  const rows = results.rows.map(r => results.columns.map(c => {
    const s = toEditable(r[c])
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replaceAll('"', '""')}"` : s
  }).join(',')).join('\n')
  return `${results.columns.join(',')}\n${rows}`
}
