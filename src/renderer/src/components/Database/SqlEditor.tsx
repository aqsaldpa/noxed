import { useEffect, useRef, type MutableRefObject } from 'react'
import { EditorView, keymap, placeholder, drawSelection, highlightActiveLine } from '@codemirror/view'
import { Compartment, EditorState } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { autocompletion, completionKeymap, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { bracketMatching, syntaxHighlighting } from '@codemirror/language'
import { MariaSQL, MSSQL, MySQL, PostgreSQL, SQLite, StandardSQL, sql, type SQLDialect } from '@codemirror/lang-sql'
import { formatSql } from '../../lib/dbSql'
import { noxHighlightStyle, noxTheme } from '../../lib/codemirrorTheme'

export interface SqlEditorHandle {
  /** The selected text, or an empty string when nothing is selected. */
  selection: () => string
  /** Formats the selection, or the whole script when nothing is selected. */
  format: () => void
  focus: () => void
}

interface SqlEditorProps {
  value: string
  onChange: (value: string) => void
  onRun: () => void
  dbType: string
  /** Table name to column names, for completion. */
  schema: Record<string, string[]>
  handleRef: MutableRefObject<SqlEditorHandle | null>
  onError: (message: string) => void
}

const DIALECTS: Record<string, SQLDialect> = { mysql: MySQL, mariadb: MariaSQL, postgresql: PostgreSQL, mssql: MSSQL, sqlite: SQLite }

function language(dbType: string, schema: Record<string, string[]>) {
  return sql({ dialect: DIALECTS[dbType] ?? StandardSQL, schema, upperCaseKeywords: true })
}

// The query editor: SQL highlighting, completion of tables and columns, Mod-Enter to run.
export default function SqlEditor({ value, onChange, onRun, dbType, schema, handleRef, onError }: Readonly<SqlEditorProps>) {
  const hostRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const langCompartment = useRef(new Compartment())
  const latest = useRef({ onChange, onRun, onError, dbType })
  latest.current = { onChange, onRun, onError, dbType }

  const formatScript = () => {
    const view = viewRef.current
    if (!view) return
    const { from, to } = view.state.selection.main
    const [start, end] = from === to ? [0, view.state.doc.length] : [from, to]
    try {
      const text = formatSql(view.state.sliceDoc(start, end), latest.current.dbType)
      view.dispatch({ changes: { from: start, to: end, insert: text } })
    } catch (err: unknown) {
      latest.current.onError(`Could not format: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  useEffect(() => {
    if (!hostRef.current) return
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          history(),
          drawSelection(),
          highlightActiveLine(),
          bracketMatching(),
          closeBrackets(),
          autocompletion({ activateOnTyping: true }),
          placeholder('SELECT * FROM …'),
          keymap.of([
            { key: 'Mod-Enter', run: () => { latest.current.onRun(); return true } },
            { key: 'Shift-Alt-f', run: () => { formatScript(); return true } },
            ...closeBracketsKeymap,
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          langCompartment.current.of(language(dbType, schema)),
          noxTheme,
          syntaxHighlighting(noxHighlightStyle),
          EditorView.lineWrapping,
          EditorView.updateListener.of((u) => { if (u.docChanged) latest.current.onChange(u.state.doc.toString()) }),
        ],
      }),
    })
    viewRef.current = view
    handleRef.current = {
      selection: () => {
        const { from, to } = view.state.selection.main
        return view.state.sliceDoc(from, to)
      },
      format: formatScript,
      focus: () => view.focus(),
    }
    return () => { view.destroy(); viewRef.current = null; handleRef.current = null }
  }, [])

  useEffect(() => {
    viewRef.current?.dispatch({ effects: langCompartment.current.reconfigure(language(dbType, schema)) })
  }, [dbType, schema])

  // Value changes from outside (history, browsing a table, Clear) replace the document.
  useEffect(() => {
    const view = viewRef.current
    if (view && view.state.doc.toString() !== value) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
    }
  }, [value])

  return <div ref={hostRef} className="w-full h-full" style={{ background: 'var(--nox-bg)' }} />
}
