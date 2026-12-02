import { Plus, X } from 'lucide-react'
import type { QueryTab } from './useQueryTabs'

interface QueryTabsBarProps {
  tabs: QueryTab[]
  active: number
  onPick: (id: number) => void
  onAdd: () => void
  onClose: (id: number) => void
}

// Query tabs of one connection: each keeps its own SQL and results.
export default function QueryTabsBar({ tabs, active, onPick, onAdd, onClose }: Readonly<QueryTabsBarProps>) {
  return (
    <div role="tablist" aria-label="Query tabs" className="flex items-center gap-0.5 px-2 flex-shrink-0 overflow-x-auto" style={{ height: 30, borderBottom: '1px solid var(--nox-border)', background: 'var(--nox-shell)' }}>
      {tabs.map(t => {
        const isActive = t.id === active
        return (
          <div key={t.id} className="flex items-center rounded" style={{ background: isActive ? 'var(--nox-active)' : undefined }}>
            <button type="button" role="tab" aria-selected={isActive} onClick={() => onPick(t.id)}
              className="px-2.5 py-1 text-[11px] whitespace-nowrap" style={{ color: isActive ? 'var(--nox-active-t)' : 'var(--nox-text-2)' }}>
              {t.title}
            </button>
            {tabs.length > 1 && (
              <button type="button" aria-label={`Close ${t.title}`} onClick={() => onClose(t.id)}
                className="w-4 h-4 mr-1 flex items-center justify-center rounded hover:bg-[var(--nox-hover)]" style={{ color: 'var(--nox-text-3)' }}>
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        )
      })}
      <button type="button" aria-label="New query tab" title="New query tab" onClick={onAdd}
        className="w-6 h-6 flex items-center justify-center rounded hover:bg-[var(--nox-hover)]" style={{ color: 'var(--nox-text-2)' }}>
        <Plus className="w-3 h-3" />
      </button>
    </div>
  )
}
