import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import type { StatementRun } from './statementRuns'

interface StatementResultsBarProps {
  runs: StatementRun[]
  total: number
  active: number
  onPick: (index: number) => void
}

function summary(run: StatementRun): string {
  if (run.error) return 'error'
  if (!run.result) return ''
  return run.result.columns.length > 0 ? `${run.result.rows.length} rows` : `${run.result.rowCount} affected`
}

// One tab per statement of a multi-statement run; picking one shows its result.
export default function StatementResultsBar({ runs, total, active, onPick }: Readonly<StatementResultsBarProps>) {
  return (
    <div role="tablist" aria-label="Statement results" className="flex items-center gap-1 px-3 py-1.5 overflow-x-auto flex-shrink-0" style={{ borderBottom: '1px solid var(--nox-border)' }}>
      {runs.map((run, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === active}
          onClick={() => onPick(i)}
          title={run.sql}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap hover:bg-[var(--nox-hover)]"
          style={{ color: i === active ? 'var(--nox-active-t)' : 'var(--nox-text-2)', background: i === active ? 'var(--nox-active)' : undefined }}
        >
          {run.error
            ? <AlertTriangle className="w-3 h-3" style={{ color: 'var(--nox-danger-text)' }} />
            : <CheckCircle2 className="w-3 h-3" style={{ color: 'var(--nox-success-text)' }} />}
          <span>{i + 1}</span>
          <span className="max-w-[160px] truncate">{run.sql}</span>
          <span style={{ color: 'var(--nox-text-3)' }}>{summary(run)}</span>
        </button>
      ))}
      {runs.length < total && (
        <span className="text-[10px] px-2" style={{ color: 'var(--nox-text-3)' }}>{total - runs.length} not run</span>
      )}
    </div>
  )
}
