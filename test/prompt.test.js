'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { setImmediate } = require('node:timers/promises');
const { registerShading } = require('../extension');
const [classic, enhanced] = require('../package.json').contributes.themes;

function session(choice) {
  const state = new Map();
  state.update = async (key, value) => state.set(key, value);
  const doc = { fileName: 'report.qmd', languageId: 'quarto', lineCount: 0 };
  const editor = { document: doc, setDecorations() {} };
  const app = {
    theme: classic.label, installed: true, color: 'default', doc,
    prompts: [], updates: [],
    start() {
      registerShading({ subscriptions: [], globalState: state }, {
        extensions: { getExtension: id => app.installed && id === 'quarto.quarto' },
        ConfigurationTarget: { Global: 1, Workspace: 2 },
        window: {
          visibleTextEditors: [editor, editor],
          createTextEditorDecorationType() {},
          onDidChangeVisibleTextEditors(fn) { app.refresh = fn; },
          onDidChangeActiveColorTheme() {},
          async showInformationMessage(message, accept, keep) {
            app.prompts.push(message);
            return [accept, keep][choice];
          }
        },
        workspace: {
          onDidChangeConfiguration() {},
          onDidChangeTextDocument() {},
          getConfiguration: section => section === 'workbench' ? { get: () => app.theme } : {
            get: key => key === 'cells.background.color' && app.color,
            inspect: () => ({ workspaceValue: app.workspaceValue }),
            update: (...args) => app.updates.push(args)
          }
        }
      });
    }
  };
  return app;
}

test('skip disabled shading, missing Quarto, other themes and unrelated files without consuming the prompt', async () => {
  const app = session(0);
  app.color = 'off';
  app.start();
  app.color = 'default';
  app.installed = false;
  app.refresh();
  app.installed = true;
  app.theme = 'Light';
  app.refresh();
  app.theme = enhanced.label;
  app.doc.fileName = 'analysis.R';
  app.refresh();
  app.doc.fileName = 'report.Rmd';
  app.doc.languageId = 'markdown';
  app.refresh();
  await setImmediate();
  assert.equal(app.prompts.length, 0);
  assert.deepEqual(app.updates, []);
  app.doc.languageId = 'quarto';
  app.refresh();
  app.refresh();
  await setImmediate();
  assert.equal(app.prompts.length, 1);
  assert.deepEqual(app.updates, [['cells.background.color', 'off', 1]]);
});

test('useTheme with a workspace override only changes the workspace on acceptance', async () => {
  const app = session(0);
  app.workspaceValue = app.color = 'useTheme';
  app.start();
  await setImmediate();
  assert.match(app.prompts[0], /this workspace/);
  assert.deepEqual(app.updates, [['cells.background.color', 'off', 2]]);
});

for (const choice of [1, undefined]) {
  test((choice ? 'Keep Both' : 'dismissal') + ' persists across themes and restarts without changing settings', async () => {
    const app = session(choice);
    app.start();
    await setImmediate();
    app.theme = enhanced.label;
    app.refresh();
    app.start();
    await setImmediate();
    assert.equal(app.prompts.length, 1);
    assert.deepEqual(app.updates, []);
  });
}
