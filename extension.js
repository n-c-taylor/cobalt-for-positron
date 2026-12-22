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
  const pending = new Map();
  let enabled;

  const promptKey = 'quartoShadingPromptShown';
  let prompted = context.globalState.get(promptKey, false);

  async function offerQuartoSetting() {
    if (prompted || !vscode.extensions.getExtension('quarto.quarto')) return;
    const key = 'cells.background.color';
    const config = workspace.getConfiguration('quarto');
    if (!['default', 'useTheme'].includes(config.get(key))) return;

    // Respect a workspace override without changing the user's other projects.
    const local = config.inspect(key)?.workspaceValue !== undefined;
    const scope = local ? 'this workspace' : 'your user settings';
    const target = local ? vscode.ConfigurationTarget.Workspace : vscode.ConfigurationTarget.Global;
    const accept = 'Turn Off Quarto Shading';
    prompted = true;
    const [choice] = await Promise.all([
      window.showInformationMessage(
        `Cobalt and Quarto both shade code chunks. Turn off Quarto’s shading in ${scope}? This also affects other themes.`,
        accept, 'Keep Both'
      ),
      context.globalState.update(promptKey, true)
    ]);
    if (choice === accept) {
      const current = workspace.getConfiguration('quarto');
      if (current.get(key) === config.get(key)) await current.update(key, 'off', target);
    }
  }

  function cancelPending() {
    for (const timer of pending.values()) clearTimeout(timer);
    pending.clear();
  }

  function refresh(changed) {
    if (!changed) {
      // Theme and visibility changes immediately refresh all visible editors.
      cancelPending();
      const theme = workspace.getConfiguration('workbench').get('colorTheme');
      enabled = themes.some(({ label }) => label === theme);
    }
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
    if (!changed && enabled && !prompted && [...cache.keys()].some(doc => doc.languageId === 'quarto')) {
      offerQuartoSetting().catch(error => window.showErrorMessage(
        `Cobalt couldn't configure Quarto shading. ${error.message}`
      ));
    }
  }

  context.subscriptions.push(
    shading,
    { dispose: cancelPending },
    window.onDidChangeVisibleTextEditors(() => refresh()),
    window.onDidChangeActiveColorTheme(() => refresh()),
    workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('workbench.colorTheme')) refresh();
    }),
    workspace.onDidChangeTextDocument(({ document, contentChanges }) => {
      if (!enabled || !contentChanges.length || !relevant(document)) return;
      if (!window.visibleTextEditors.some(editor => editor.document === document)) return;
      clearTimeout(pending.get(document));
      pending.set(document, setTimeout(() => {
        pending.delete(document);
        refresh(document);
      }, 100));
    })
  );
  refresh();
}

module.exports = { activate, registerShading };
