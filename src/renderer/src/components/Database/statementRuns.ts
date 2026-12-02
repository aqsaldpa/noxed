import type { QueryResult } from './types'

export interface StatementRun {
  sql: string
  result?: QueryResult
  error?: string
}

/**
 * Runs statements one after another, like a SQL console: it stops at the
 * first failure so later statements never run on top of a broken step.
 */
export async function runStatements(statements: string[], execute: (sql: string) => Promise<QueryResult>): Promise<StatementRun[]> {
  const runs: StatementRun[] = []
  for (const sql of statements) {
    try {
      runs.push({ sql, result: await execute(sql) })
    } catch (err: unknown) {
      runs.push({ sql, error: err instanceof Error ? err.message : String(err) })
      break
    }
  }
  return runs
}
