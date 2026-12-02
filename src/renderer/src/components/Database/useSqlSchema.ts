import { useEffect, useState } from 'react'

/** Table name to column names of the connection's current database, for SQL completion. */
export function useSqlSchema(clientId: string | null, database: string, reloadKey: number): Record<string, string[]> {
  const [schema, setSchema] = useState<Record<string, string[]>>({})

  useEffect(() => {
    if (!clientId) return
    let alive = true
    window.api.database.schema(clientId).then(
      (s) => { if (alive) setSchema(Object.fromEntries(s.tables.map((t) => [t.name, t.columns.map((c) => c.name)]))) },
      // Completion is a convenience: without the catalog the editor still completes keywords.
      () => { if (alive) setSchema({}) },
    )
    return () => { alive = false }
  }, [clientId, database, reloadKey])

  return schema
}
