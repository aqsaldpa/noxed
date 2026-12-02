import { useEffect } from 'react'
import { Columns3, Copy, Download, Hash, Search, Table2 } from 'lucide-react'
import { MenuItem, useMenuBehavior } from '../ServerContextMenu'
import { quoteIdent } from '../../lib/dbSql'

interface TableContextMenuProps {
  x: number
  y: number
  table: string
  dbType: string
  onBrowse: () => void
  onColumns: () => void
  onWriteSql: (sql: string) => void
  onExport: () => void
  onCopied: () => void
  onClose: () => void
}

// Right-click menu for a table in the schema sidebar, like a database client's object menu.
export default function TableContextMenu({ x, y, table, dbType, onBrowse, onColumns, onWriteSql, onExport, onCopied, onClose }: Readonly<TableContextMenuProps>) {
  const { menuRef, pos } = useMenuBehavior(x, y, onClose)
  const name = quoteIdent(table, dbType)

  useEffect(() => {
    window.addEventListener('mousedown', onClose)
    return () => window.removeEventListener('mousedown', onClose)
  }, [onClose])

  const act = (fn: () => void) => () => { fn(); onClose() }

  return (
    <div ref={menuRef} role="menu" aria-label={`Table ${table}`} className="fixed z-[100] rounded-lg py-1.5 min-w-[200px]"
      style={{ left: pos.x, top: pos.y, background: 'var(--nox-surface)', border: '1px solid var(--nox-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
      onMouseDown={e => e.stopPropagation()}>
      <div className="px-3 pb-1.5 mb-1" style={{ borderBottom: '1px solid var(--nox-border)' }}>
        <span className="font-mono text-[11px] truncate block" style={{ color: 'var(--nox-text)' }}>{table}</span>
      </div>
      <MenuItem icon={<Table2 className="w-3.5 h-3.5" />} label="Open data" onClick={act(onBrowse)} />
      <MenuItem icon={<Columns3 className="w-3.5 h-3.5" />} label="Show columns" onClick={act(onColumns)} />
      <MenuItem icon={<Search className="w-3.5 h-3.5" />} label="SQL: SELECT" onClick={act(() => onWriteSql(`SELECT * FROM ${name} LIMIT 100`))} />
      <MenuItem icon={<Hash className="w-3.5 h-3.5" />} label="SQL: COUNT rows" onClick={act(() => onWriteSql(`SELECT COUNT(*) FROM ${name}`))} />
      <MenuItem icon={<Download className="w-3.5 h-3.5" />} label="Export…" onClick={act(onExport)} />
      <MenuItem icon={<Copy className="w-3.5 h-3.5" />} label="Copy name" onClick={act(() => { navigator.clipboard.writeText(table).then(onCopied, onCopied) })} />
    </div>
  )
}
