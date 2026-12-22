'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chunkLines } = require('../chunks');
const manifest = require('../package.json');

function document(fileName, lines) {
  return { fileName, get lineCount() { return lines.length; }, lineAt: i => ({ text: lines[i] }) };
}

test('keep blank interiors, skip empty chunks and exclude fences', () => {
  const doc = document('file.Rmd', [
    'intro', '```{r model, echo=FALSE}', '', 'x <- 1', '', '```',
    '~~~{python}', '~~~', '  ```{r}', '', '  ```', 'end'
  ]);
  assert.deepEqual(chunkLines(doc), [[2, 4], [9, 9]]);
});

test('literal fences, longer closers and unfinished edits', () => {
  const lines = ['````markdown', '```{r}', 'x', '```', '````', '```r', 'x', '```', '~~~{r}', '#| label: test', ''];
  const doc = document('file.qmd', lines);
  assert.deepEqual(chunkLines(doc), [[9, 10]]);
  lines.push('~~~~', 'prose');
  assert.deepEqual(chunkLines(doc), [[9, 10]]);
  lines[8] = '## Heading';
  assert.deepEqual(chunkLines(doc), []);
});

test('debounce edits per document and refresh visible splits immediately on theme changes', t => {
  t.mock.timers.enable();
  let theme = manifest.contributes.themes[0].label;
  const lines = ['```{r}', '', '```'];
  const doc = document('test.QMD', lines);
  const editor = document => ({
    document, updates: 0, setDecorations(type, ranges) {
      this.updates++;
      assert.deepEqual(type, { isWholeLine: true, backgroundColor: '#1A3954' });
      this.ranges = ranges.map(range => range.coords);
    }
  });
  const left = editor(doc), right = editor(doc), plain = editor(document('test.R', lines));
  const events = {};
  const listen = name => fn => { events[name] = fn; };
  const vscode = {
    Range: class { constructor(...coords) { this.coords = coords; } },
    window: {
      createTextEditorDecorationType: options => options,
      visibleTextEditors: [left, plain],
      onDidChangeVisibleTextEditors: listen('visible'),
      onDidChangeActiveColorTheme: listen('theme')
    },
    workspace: {
      getConfiguration: () => ({ get: () => theme }),
      onDidChangeConfiguration: listen('config'),
      onDidChangeTextDocument: listen('edit')
    }
  };
  const context = { subscriptions: [], globalState: new Map() };
  require('../extension').registerShading(context, vscode);
  assert.deepEqual(left.ranges, [[1, 0, 1, 0]]);
  assert.equal(plain.ranges, undefined);
  const other = editor(document('other.Rmd', ['```{r}', 'y', '```']));
  vscode.window.visibleTextEditors.push(right, other);
  events.visible();
  assert.deepEqual(right.ranges, left.ranges);
  const edit = document => events.edit({ document, contentChanges: [{}] });
  edit(doc);
  edit(other.document);
  t.mock.timers.tick(60);
  lines.splice(2, 0, 'x <- 1');
  edit(doc);
  t.mock.timers.tick(40);
  assert.equal(other.updates, 2);
  assert.equal(right.updates, 1);
  t.mock.timers.tick(60);
  assert.equal(right.updates, 2);
  assert.deepEqual(left.ranges, [[1, 0, 2, 6]]);
  assert.deepEqual(right.ranges, left.ranges);
  edit(doc);
  theme = 'Default Dark Modern';
  events.config({ affectsConfiguration: key => key === 'workbench.colorTheme' });
  assert.deepEqual(left.ranges, []);
  assert.deepEqual(right.ranges, []);
  edit(doc);
  t.mock.timers.tick(150);
  assert.equal(right.updates, 3);
  theme = manifest.contributes.themes[1].label;
  events.theme();
  assert.deepEqual(right.ranges, [[1, 0, 2, 6]]);
  edit(doc);
  for (const subscription of context.subscriptions) subscription?.dispose?.();
  t.mock.timers.tick(150);
  assert.equal(right.updates, 4);
});
