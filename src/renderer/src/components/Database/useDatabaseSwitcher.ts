import { useEffect, useState } from 'react'
import { isMysqlFamily } from '../../lib/dbSql'
import { ipcErrorMessage } from '../../lib/format'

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
  databases: string[] | undefined
  current: string
  switching: boolean
  switchTo: (name: string) => void
  reload: () => void
}

/** Lists the server's databases for MySQL and MariaDB and moves the connection between them. */
export function useDatabaseSwitcher({ clientId, dbType, initial, notify, onSwitched }: DatabaseSwitcherOptions): DatabaseSwitcher {
  const supported = isMysqlFamily(dbType)
  const [databases, setDatabases] = useState<string[] | undefined>(undefined)
  const [current, setCurrent] = useState(initial)
  const [switching, setSwitching] = useState(false)

  const reload = () => {
    if (!supported || !clientId) return
    window.api.database.databases(clientId).then(
      setDatabases,
      (err: unknown) => notify(ipcErrorMessage(err, 'Could not list databases')),
    )
  }

  useEffect(reload, [clientId, supported])

  const switchTo = (name: string) => {
    if (!clientId || switching || name === current) return
    setSwitching(true)
    window.api.database.useDatabase(clientId, name).then(
      () => { setCurrent(name); onSwitched() },
      (err: unknown) => notify(ipcErrorMessage(err, `Could not open ${name}`)),
    ).finally(() => setSwitching(false))
  }

  return { databases: supported ? databases : undefined, current, switching, switchTo, reload }
}
