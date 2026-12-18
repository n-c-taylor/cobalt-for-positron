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

test('refresh all visible splits after edits and clear decorations on theme changes', () => {
  let theme = manifest.contributes.themes[0].label;
  const lines = ['```{r}', '', '```'];
  const doc = document('test.QMD', lines);
  const editor = document => ({
    document, setDecorations(type, ranges) {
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
  require('../extension').registerShading({ subscriptions: [] }, vscode);
  assert.deepEqual(left.ranges, [[1, 0, 1, 0]]);
  assert.equal(plain.ranges, undefined);
  vscode.window.visibleTextEditors.push(right);
  events.visible();
  assert.deepEqual(right.ranges, left.ranges);
  lines.splice(2, 0, 'x <- 1');
  events.edit({ document: doc, contentChanges: [{}] });
  assert.deepEqual(left.ranges, [[1, 0, 2, 6]]);
  assert.deepEqual(right.ranges, left.ranges);
  theme = 'Default Dark Modern';
  events.config({ affectsConfiguration: key => key === 'workbench.colorTheme' });
  assert.deepEqual(left.ranges, []);
  assert.deepEqual(right.ranges, []);
  theme = manifest.contributes.themes[1].label;
  events.theme();
  assert.deepEqual(right.ranges, [[1, 0, 2, 6]]);
});
