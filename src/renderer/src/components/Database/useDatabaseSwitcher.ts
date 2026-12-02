import { useEffect, useState } from 'react'
import { isMysqlFamily } from '../../lib/dbSql'
import { ipcErrorMessage } from '../../lib/format'

export interface DatabaseSummary {
  name: string
  tables: number
  bytes: number
}

export interface TableMeta {
  rows: number | null
  bytes: number
}

interface DatabaseSwitcherOptions {
  clientId: string | null
  dbType: string
  /** The database the connection opened with; empty when none was given. */
  initial: string
  notify: (message: string) => void
  /** Called once the connection points at the new database, to drop state from the old one. */
  onSwitched: () => void
}

export interface DatabaseSwitcher {
  /** Undefined when the engine cannot list databases. */
  databases: DatabaseSummary[] | undefined
  current: string
  switching: boolean
  /** Row estimates and sizes for the current database's tables, by table name. */
  tableStats: Record<string, TableMeta>
  switchTo: (name: string) => void
  reload: () => void
}

/** Lists the server's databases for MySQL and MariaDB, moves the connection between them and sizes their tables. */
export function useDatabaseSwitcher({ clientId, dbType, initial, notify, onSwitched }: DatabaseSwitcherOptions): DatabaseSwitcher {
  const supported = isMysqlFamily(dbType)
  const [databases, setDatabases] = useState<DatabaseSummary[] | undefined>(undefined)
  const [current, setCurrent] = useState(initial)
  const [switching, setSwitching] = useState(false)
  const [tableStats, setTableStats] = useState<Record<string, TableMeta>>({})

  const loadStats = () => {
    if (!supported || !clientId) return
    window.api.database.tableStats(clientId).then(
      (stats) => setTableStats(Object.fromEntries(stats.map((t) => [t.name, { rows: t.rows, bytes: t.bytes }]))),
      (err: unknown) => notify(ipcErrorMessage(err, 'Could not read table sizes')),
    )
  }

  const reload = () => {
    if (!supported || !clientId) return
    window.api.database.databases(clientId).then(
      setDatabases,
      (err: unknown) => notify(ipcErrorMessage(err, 'Could not list databases')),
    )
    loadStats()
  }

  useEffect(reload, [clientId, supported])

  const switchTo = (name: string) => {
    if (!clientId || switching || name === current) return
    setSwitching(true)
    window.api.database.useDatabase(clientId, name).then(
      () => { setCurrent(name); setTableStats({}); onSwitched(); loadStats() },
      (err: unknown) => notify(ipcErrorMessage(err, `Could not open ${name}`)),
    ).finally(() => setSwitching(false))
  }

  return { databases: supported ? databases : undefined, current, switching, tableStats, switchTo, reload }
}
