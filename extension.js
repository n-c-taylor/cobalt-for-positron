'use strict';

const { chunkLines } = require('./chunks');
const themes = require('./package.json').contributes.themes;

function activate(context) {
  registerShading(context, require('vscode'));
}

function registerShading(context, vscode) {
  const { window, workspace, Range } = vscode;
  const shading = window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: '#1A3954'
  });

  const relevant = doc => /\.(rmd|qmd)$/i.test(doc.fileName);

  function refresh(changed) {
    const theme = workspace.getConfiguration('workbench').get('colorTheme');
    const enabled = themes.some(({ label }) => label === theme);
    const cache = new Map();
    for (const editor of window.visibleTextEditors) {
      const doc = editor.document;
      if (changed && changed !== doc) continue;
      if (!relevant(doc)) continue;
      if (!cache.has(doc)) {
        const ranges = enabled ? chunkLines(doc).map(([first, last]) =>
          new Range(first, 0, last, doc.lineAt(last).text.length)) : [];
        cache.set(doc, ranges);
      }
      editor.setDecorations(shading, cache.get(doc));
    }
  }

  context.subscriptions.push(
    shading,
    window.onDidChangeVisibleTextEditors(() => refresh()),
    window.onDidChangeActiveColorTheme(() => refresh()),
    workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('workbench.colorTheme')) refresh();
    }),
    workspace.onDidChangeTextDocument(event => {
      if (event.contentChanges.length && relevant(event.document)) refresh(event.document);
    })
  );
  refresh();
}

module.exports = { activate, registerShading };
