import { useEffect, useRef, useState } from 'react'
import { Database, Plus } from 'lucide-react'
import { useAppStore } from '../../store'

interface ConnectionMenuProps {
  currentSessionId: string | undefined
}

// Opens another saved database connection in its own tab without leaving this one.
export default function ConnectionMenu({ currentSessionId }: Readonly<ConnectionMenuProps>) {
  const sessions = useAppStore((s) => s.sessions)
  const openTab = useAppStore((s) => s.openTab)
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const databases = sessions.filter((s) => s.type === 'database' && s.id !== currentSessionId)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button type="button" aria-label="Open another connection" title="Open another connection in a new tab" aria-expanded={open}
        onClick={() => setOpen((o) => !o)} className="w-5 h-5 flex items-center justify-center rounded hover:bg-[var(--nox-hover)]" style={{ color: 'var(--nox-text-2)' }}>
        <Plus className="w-3 h-3" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-6 z-20 w-60 max-h-72 overflow-y-auto rounded-md py-1 shadow-lg" style={{ background: 'var(--nox-surface)', border: '1px solid var(--nox-border)' }}>
          <p className="px-3 py-1 text-[9px] uppercase tracking-wider font-semibold" style={{ color: 'var(--nox-text-3)' }}>Open in new tab</p>
          {databases.length === 0 && <p className="px-3 py-1.5 text-[11px]" style={{ color: 'var(--nox-text-3)' }}>No other database connections</p>}
          {databases.map((s) => (
            <button key={s.id} type="button" role="menuitem" onClick={() => { openTab(s); setOpen(false) }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-[var(--nox-hover)]">
              <Database className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--nox-text-2)' }} />
              <span className="text-[11px] truncate flex-1" style={{ color: 'var(--nox-text)' }}>{s.label || s.host}</span>
              <span className="text-[9px] font-mono flex-shrink-0" style={{ color: 'var(--nox-text-3)' }}>{s.databaseName || s.dbType}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
