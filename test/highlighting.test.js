'use strict';

const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const tm = require('vscode-textmate');
const onig = require('vscode-oniguruma');
const shared = require('../themes/shared.json');
const manifest = require('../package.json');

const root = 'https://raw.githubusercontent.com/';
const pos = 'posit-dev/positron/d4129e38c04d6eec1c2c73e924e5903ef58bd4f5/extensions/';
const quarto = 'quarto-dev/quarto/382fd0aaa8311d43ddddecd73b61861102695684/apps/vscode/';
async function grammar(env, path) {
  if (process.env[env]) return fs.readFileSync(process.env[env], 'utf8');
  const response = await fetch(root + path);
  assert.ok(response.ok, response.url);
  return response.text();
}

let positronR, stockR, python, markdown;
before(async () => {
  await onig.loadWASM(fs.readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm')));
  [positronR, stockR, python, markdown] = await Promise.all([
    grammar('POSITRON_R', pos + 'positron-r/syntaxes/r.tmGrammar.gen.json'),
    grammar('STOCK_R', pos + 'r/syntaxes/r.tmLanguage.json'),
    grammar('PYTHON_GRAMMAR', pos + 'python/syntaxes/MagicPython.tmLanguage.json'),
    grammar('QUARTO_GRAMMAR', quarto + 'syntaxes/quarto.tmLanguage')
  ]);
});

async function tokenizer(theme, scopeName, r = positronR) {
  const registry = new tm.Registry({
    onigLib: Promise.resolve(onig),
    theme: { settings: [
      { settings: { foreground: shared.colors['editor.foreground'], background: shared.colors['editor.background'] } },
      ...shared.tokenColors, ...theme.tokenColors
    ] },
    loadGrammar: async scope => {
      if (scope === 'source.r') return JSON.parse(r);
      if (scope === 'source.python') return JSON.parse(python);
      if (scope === 'text.html.quarto') return tm.parseRawGrammar(markdown, 'quarto.tmLanguage');
      return null;
    }
  });
  const g = await registry.loadGrammar(scopeName);
  const palette = registry.getColorMap();
  let stack = tm.INITIAL;
  return (line, colors = {}) => {
    const result = g.tokenizeLine2(line, stack);
    stack = result.ruleStack;
    for (const [word, expected] of Object.entries(colors)) {
      const offset = line.indexOf(word);
      assert.ok(offset >= 0, word);
      const tokens = result.tokens;
      let i = 0;
      while (i + 2 < tokens.length && tokens[i + 2] <= offset) i += 2;
      // EncodedTokenAttributes stores the foreground index in bits 15–23.
      const metadata = tokens[i + 1];
      assert.equal(palette[(metadata >>> 15) & 511], expected, word + ' in ' + line);
      if (word.startsWith('# comment')) assert.ok(metadata & (1 << 11));
    }
  };
}

for (const entry of manifest.contributes.themes) {
  const theme = require('../' + entry.path);
  const enhanced = entry.label.endsWith('Enhanced');
  const white = '#FFFFFF', pink = '#FF628C', op = '#BED6FF';
  const arg = enhanced ? '#87CECB' : white;
  const call = enhanced ? '#FFB054' : white;
  const pkg = enhanced ? '#FFDD00' : white;

  test(entry.label + ' shares workbench colors except for nested brackets', () => {
    assert.equal(theme.name, entry.label);
    assert.equal(theme.include, './shared.json');
    assert.equal(theme.semanticHighlighting, false);
    const colors = { ...shared.colors, ...theme.colors };
    const palette = enhanced
      ? [white, arg, call, '#C8B6FF', pink, pkg]
      : Array(6).fill(white);
    const levels = palette.map((_, i) => 'editorBracketHighlight.foreground' + (i + 1));
    assert.deepEqual(levels.map(key => colors[key]), palette);
    for (const key of Object.keys(theme.colors ?? {})) assert.ok(levels.includes(key), key);
    assert.equal(colors['editorBracketMatch.background'], '#80808080');
    assert.equal(colors['editorBracketMatch.border'], '#00000000');
    assert.equal(colors['editorIndentGuide.background1'], '#224466');
    assert.equal(colors['editorIndentGuide.activeBackground1'], '#8091A0');
  });

  for (const embedded of [false, true]) {
    test(entry.label + (embedded ? ' / Quarto Python' : ' / Python'), async () => {
      const check = await tokenizer(theme, embedded ? 'text.html.quarto' : 'source.python');
      if (embedded) check('```{python}');
      check('import pandas as pd', { import: '#FF9D00', pandas: white, pd: white });
      check('@dataclass(frozen=True)', { '@': call, dataclass: call, frozen: arg, True: pink });
      check('class Trend(Base):', { class: '#FF9D00', Trend: pkg, Base: pkg });
      check('    @classmethod', { classmethod: call });
      check('    def fit(cls, data=None):', { fit: call, data: arg, None: pink });
      check('        return clean(pd.read_csv(path, header=0).dropna())', {
        return: '#FF9D00', clean: call, '(': white, pd: white, read_csv: call, path: white,
        header: arg, '=': op, 0: pink, dropna: call, ')': white
      });
      check('print(f"Mean: {df.mean():.2f}") # comment', {
        print: call, Mean: '#3AD900', '{': op, df: white, mean: call, ':.2f': op, '}': op, '# comment': '#0088FF'
      });
      check('if value is not None:', { value: white, is: '#FF9D00', not: '#FF9D00', None: pink });
      if (embedded) check('```');
    });
  }

  for (const mode of ['Positron R', 'R Markdown', 'Quarto', 'VS Code R']) {
    test(entry.label + ' / ' + mode, async () => {
      const embedded = ['R Markdown', 'Quarto'].includes(mode);
      const stock = mode === 'VS Code R';
      const check = await tokenizer(theme, embedded ? 'text.html.quarto' : 'source.r', stock ? stockR : positronR);
      if (embedded) {
        check('## Results', { Results: '#C8E4FD' });
        check('');
        check(mode === 'Quarto' ? '```{r}' : '```{r sample, echo=TRUE}');
      }
      check('fit <- function(cars, limit = 2) {', {
        fit: white, '<-': op, function: '#FF9D00', cars: arg, limit: arg, '=': op, 2: pink, '(': white, '{': white
      });
      check('  dplyr::mutate(cars, speed = distance / time) |>', {
        ...(stock ? {} : { dplyr: pkg }), '::': op, mutate: call, cars: white, speed: arg,
        distance: white, '/': op, time: white, '|>': op, ')': white
      });
      check('    summarise(avg = mean(speed, na.rm = TRUE))', {
        summarise: call, avg: arg, mean: call, speed: white, 'na.rm': arg, TRUE: pink
      });
      check('}', { '}': white });
      check('ggplot(df, aes(x = wt, y = mpg)) + geom_point(colour = "red")', {
        ggplot: call, df: white, aes: call, x: arg, y: arg, wt: white, mpg: white, '+': op, colour: arg, red: '#3AD900'
      });
      check('lm(mpg ~ wt, data = cars) %>% print()', { '~': op, data: arg, cars: white, '%>%': op, print: call });
      check('if (FALSE) NULL # comment', { if: '#FF9D00', FALSE: pink, NULL: pink, '# comment': '#0088FF' });
      if (embedded) check('```');
    });
  }
}

test('RStudio pane surfaces keep navy content below slate toolbars', () => {
  for (const key of ['editor', 'positronConsole', 'sideBar', 'positronVariables', 'positronPlots', 'positronDataExplorer']) {
    assert.equal(shared.colors[key + '.background'], '#002240', key);
  }
  assert.equal(shared.colors['positronActionBar.background'], '#4E5C68');
  assert.equal(shared.colors['sideBarSectionHeader.background'], '#4E5C68');
  assert.equal(shared.colors['titleBar.activeBackground'], '#222226');
});

test('the toolbar and tab strip use a softer navy on their shared edge', () => {
  // Positron paints both adjacent edges with the action bar border token.
  const colors = shared.colors;
  assert.equal(colors['positronActionBar.border'], '#24384B');
  assert.equal(colors['editorGroupHeader.tabsBorder'], '#0C1F30');
});
