import { EditorView } from '@codemirror/view'
import { HighlightStyle } from '@codemirror/language'
import { tags } from '@lezer/highlight'

/** CodeMirror chrome in the app's theme tokens, shared by the file editor and the SQL editor. */
export const noxTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '12px',
    backgroundColor: 'transparent',
    color: 'var(--nox-text)',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': {
    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
    lineHeight: '1.6',
    overflow: 'auto',
  },
  '.cm-content': { caretColor: 'var(--nox-active-t)', padding: '8px 0' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--nox-active-t)' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    color: 'var(--nox-text-3)',
    border: 'none',
    borderRight: '1px solid var(--nox-border)',
    fontSize: '10px',
  },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 12px', minWidth: '32px' },
  '.cm-activeLine': { backgroundColor: 'var(--nox-hover)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--nox-text)' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': {
    backgroundColor: 'var(--nox-active)',
  },
  '.cm-selectionMatch': { backgroundColor: 'rgba(245,158,11,0.18)' },
  '.cm-searchMatch': { backgroundColor: 'rgba(245,158,11,0.25)', borderRadius: '2px' },
  '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: 'rgba(245,158,11,0.45)' },
  '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
    backgroundColor: 'var(--nox-active)',
    outline: '1px solid var(--nox-active-t)',
  },
  '.cm-panels': {
    backgroundColor: 'var(--nox-shell)',
    color: 'var(--nox-text)',
    borderTop: '1px solid var(--nox-border)',
    fontSize: '11px',
  },
  '.cm-panels input, .cm-panels button, .cm-panels label': {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: '11px',
    color: 'var(--nox-text)',
  },
  '.cm-panels input': {
    background: 'var(--nox-bg)',
    border: '1px solid var(--nox-border)',
    borderRadius: '4px',
  },
  '.cm-panels button': {
    background: 'var(--nox-bg)',
    border: '1px solid var(--nox-border)',
    borderRadius: '4px',
    backgroundImage: 'none',
  },
  '.cm-tooltip': {
    background: 'var(--nox-shell)',
    border: '1px solid var(--nox-border)',
    color: 'var(--nox-text)',
  },
})

export const noxHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword, tags.controlKeyword], color: 'var(--nox-syn-keyword)' },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: 'var(--nox-syn-string)' },
  { tag: [tags.number, tags.float, tags.integer], color: 'var(--nox-syn-number)' },
  { tag: [tags.comment, tags.blockComment, tags.lineComment], color: 'var(--nox-syn-comment)', fontStyle: 'italic' },
  { tag: [tags.propertyName, tags.attributeName, tags.definition(tags.variableName)], color: 'var(--nox-syn-property)' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.macroName], color: 'var(--nox-syn-function)' },
  { tag: [tags.typeName, tags.className, tags.namespace, tags.tagName], color: 'var(--nox-syn-type)' },
  { tag: [tags.bool, tags.null, tags.atom, tags.constant(tags.variableName), tags.self], color: 'var(--nox-syn-constant)' },
  { tag: [tags.heading], color: 'var(--nox-syn-property)', fontWeight: 'bold' },
  { tag: [tags.link, tags.url], color: 'var(--nox-syn-type)', textDecoration: 'underline' },
  { tag: tags.strong, fontWeight: 'bold' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: [tags.meta, tags.processingInstruction], color: 'var(--nox-syn-comment)' },
  { tag: tags.invalid, color: '#EF4444' },
])
