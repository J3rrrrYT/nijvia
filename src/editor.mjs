import { EditorView, basicSetup } from 'codemirror'
import { EditorState } from '@codemirror/state'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { sql, SQLite } from '@codemirror/lang-sql'
import { python } from '@codemirror/lang-python'
import { setDiagnostics } from '@codemirror/lint'
import { indentUnit, HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'
const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword], color: 'var(--orange)', fontWeight: '600' },
  { tag: [tags.string, tags.number, tags.bool], color: 'var(--link)' },
  { tag: tags.comment, color: 'var(--muted)', fontStyle: 'italic' },
  { tag: tags.variableName, color: 'var(--green)' },
])
export function createEditor(parent, language, doc, change, run, inspect) {
  const view = new EditorView({
    parent,
    doc,
    extensions: [
      keymap.of([
        {
          key: 'Mod-Enter',
          run() {
            run()
            return true
          },
        },
        indentWithTab,
      ]),
      basicSetup,
      language === 'SQL' ? sql({ dialect: SQLite }) : python(),
      syntaxHighlighting(colors),
      indentUnit.of('    '),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ 'aria-label': 'Code editor' }),
      EditorState.changeFilter.of((tr) => tr.newDoc.length <= 12000),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) change(u.state.doc.toString())
      }),
      EditorView.domEventHandlers({
        click(e, view) {
          const pos = view.posAtCoords(e)
          if (pos == null) return
          const word = view.state.wordAt(pos)
          if (word) inspect(view.state.sliceDoc(word.from, word.to))
        },
      }),
    ],
  })
  return {
    value: () => view.state.doc.toString(),
    destroy: () => view.destroy(),
    error(message) {
      const doc = view.state.doc,
        n = Math.min(doc.lines, Number([...message.matchAll(/line (\d+)/gi)].at(-1)?.[1] || 1))
      const line = doc.line(Math.max(1, n))
      view.dispatch(
        setDiagnostics(
          view.state,
          message ? [{ from: line.from, to: line.to, severity: 'error', message }] : [],
        ),
      )
    },
  }
}
