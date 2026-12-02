import { useState } from 'react'
import { ChevronDown, ChevronRight, Database, Loader2 } from 'lucide-react'

interface DatabasePickerProps {
  databases: string[]
  current: string
  switching: boolean
  onPick: (name: string) => void
}

// Every database on the server; picking one points the connection at it.
export default function DatabasePicker({ databases, current, switching, onPick }: Readonly<DatabasePickerProps>) {
  const [open, setOpen] = useState(!current)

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
      {open && (
        <div className="overflow-y-auto pb-1" style={{ maxHeight: 220, scrollbarWidth: 'thin' }}>
          {databases.map((name) => {
            const active = name === current
            return (
              <button
                key={name}
                type="button"
                aria-current={active}
                disabled={switching}
                onClick={() => onPick(name)}
                className="w-full flex items-center gap-1.5 px-3 pl-6 py-[4px] text-left hover:bg-[var(--nox-hover)] disabled:opacity-60"
                style={{ color: active ? 'var(--nox-active-t)' : 'var(--nox-text-2)', background: active ? 'var(--nox-active)' : undefined }}
              >
                <Database className="w-3 h-3 flex-shrink-0" />
                <span className="text-[11px] font-mono truncate">{name}</span>
              </button>
            )
          })}
        </div>
      )}
    </nav>
  )
}
