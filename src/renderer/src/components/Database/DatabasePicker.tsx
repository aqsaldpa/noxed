import { useState } from 'react'
import { ChevronDown, ChevronRight, Database, Loader2, Search, X } from 'lucide-react'
import { formatBytesLong } from '../../lib/format'
import type { DatabaseSummary } from './useDatabaseSwitcher'

interface DatabasePickerProps {
  databases: DatabaseSummary[]
  current: string
  switching: boolean
  onPick: (name: string) => void
}

const FILTER_FROM = 7

// Every database on the server with its size; picking one points the connection at it.
export default function DatabasePicker({ databases, current, switching, onPick }: Readonly<DatabasePickerProps>) {
  const [open, setOpen] = useState(!current)
  const [filter, setFilter] = useState('')
  const needle = filter.trim().toLowerCase()
  const shown = needle ? databases.filter((d) => d.name.toLowerCase().includes(needle)) : databases

  return (
    <nav aria-label="Databases" className="flex-shrink-0" style={{ borderBottom: '1px solid var(--nox-border)' }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-1.5 px-3 py-1.5 text-left hover:bg-[var(--nox-hover)]"
      >
        {open ? <ChevronDown className="w-2.5 h-2.5" style={{ color: 'var(--nox-text-3)' }} /> : <ChevronRight className="w-2.5 h-2.5" style={{ color: 'var(--nox-text-3)' }} />}
        <span className="text-[9px] uppercase tracking-wider font-semibold flex-1" style={{ color: 'var(--nox-text-3)' }}>Databases ({databases.length})</span>
        {switching && <Loader2 className="w-3 h-3 animate-spin" style={{ color: 'var(--nox-text-2)' }} />}
      </button>
      {open && databases.length >= FILTER_FROM && (
        <div className="px-2 pb-1.5">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded" style={{ background: 'var(--nox-bg)', border: '1px solid var(--nox-border)' }}>
            <Search className="w-3 h-3" style={{ color: 'var(--nox-text-3)' }} />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter databases…" aria-label="Filter databases" className="flex-1 min-w-0 bg-transparent text-[10px] font-mono focus:outline-none" style={{ color: 'var(--nox-text)' }} />
            {filter && <button type="button" onClick={() => setFilter('')} aria-label="Clear database filter" style={{ color: 'var(--nox-text-2)' }}><X className="w-2.5 h-2.5" /></button>}
          </div>
        </div>
      )}
      {open && (
        <div className="overflow-y-auto pb-1" style={{ maxHeight: 240, scrollbarWidth: 'thin' }}>
          {shown.map((d) => {
            const active = d.name === current
            return (
              <button
                key={d.name}
                type="button"
                aria-current={active}
                disabled={switching}
                onClick={() => onPick(d.name)}
                title={`${d.name} · ${d.tables} tables · ${formatBytesLong(d.bytes)}`}
                className="w-full flex items-center gap-1.5 px-3 pl-6 py-[4px] text-left hover:bg-[var(--nox-hover)] disabled:opacity-60"
                style={{ color: active ? 'var(--nox-active-t)' : 'var(--nox-text-2)', background: active ? 'var(--nox-active)' : undefined }}
              >
                <Database className="w-3 h-3 flex-shrink-0" />
                <span className="text-[11px] font-mono truncate flex-1">{d.name}</span>
                <span className="text-[9px] font-mono flex-shrink-0" style={{ color: 'var(--nox-text-3)' }}>{d.tables} · {formatBytesLong(d.bytes)}</span>
              </button>
            )
          })}
          {shown.length === 0 && <p className="px-6 py-1 text-[10px]" style={{ color: 'var(--nox-text-3)' }}>No database matches</p>}
        </div>
      )}
    </nav>
  )
}
