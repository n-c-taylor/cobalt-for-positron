<img align="right" src="docs/logo.png" alt="Cobalt for Positron logo" width="120" height="120">

# Cobalt for Positron

[![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-324C63)](CHANGELOG.md)
[![MIT License](https://img.shields.io/badge/license-MIT-324C63)](LICENSE)
[![Search Open VSX](https://img.shields.io/badge/Open%20VSX-search-002240)](https://open-vsx.org/?search=cobalt-for-positron)
[![Download VSIX from GitHub Releases](https://img.shields.io/badge/Download-VSIX-002240?logo=github&logoColor=white)](https://github.com/n-c-taylor/cobalt-for-positron/releases/latest)

Bring RStudio’s Cobalt palette to Positron and VS Code. **Classic** keeps R names white. **Enhanced** highlights function calls, packages and argument labels. Both share a navy editor and Console, slate toolbars and shaded code chunks in R Markdown and Quarto.

## Installation

**Positron** — Open the Extensions panel and search [Open VSX](https://open-vsx.org/?search=cobalt-for-positron) for `n-c-taylor.cobalt-for-positron`. When the listing is available, select **Cobalt for Positron** by **n-c-taylor** and click **Install**.

### Manual installation in Positron or VS Code

1. Open the [latest GitHub release](https://github.com/n-c-taylor/cobalt-for-positron/releases/latest). Under **Assets**, download the file ending in `.vsix`, such as `cobalt-for-positron-1.0.0.vsix`. Leave the file intact.
2. In Positron or VS Code, open the Command Palette with **Ctrl+Shift+P** (**Cmd+Shift+P** on macOS).
3. Run **Extensions: Install from VSIX...** and select the downloaded file.
4. Reload the window if prompted, then [choose a Cobalt theme](#choose-a-theme).

If a release is unavailable, you can [preview both themes from source](#run-from-source).

## Choose a theme

Open the Command Palette with **Ctrl+Shift+P** (**Cmd+Shift+P** on macOS), run **Preferences: Color Theme** and type **Cobalt**. Select either theme to apply it. Switch between them at any time using the same command.

## Cobalt – RStudio Enhanced

Follow a pipeline by its amber calls and yellow package names. Turquoise marks formal parameters and argument names, including output columns and aesthetic labels. In `aes(x = wt)`, the label `x` is turquoise and the existing column `wt` stays white.

![Enhanced theme showing a dplyr pipeline, a linear model and ggplot2 in Positron](docs/enhanced.png)

## Cobalt – RStudio Classic

Calls, packages, parameters and ordinary names stay white. Orange keywords, pale blue operators, pink constants, green strings and italic blue comments follow RStudio’s original Cobalt palette.

![Classic theme showing the same R file and workbench](docs/classic.png)

## R Markdown and Quarto

For R highlighting in `.Rmd` and `.qmd` files, install the [Quarto extension](https://open-vsx.org/extension/quarto/quarto) and select **Quarto** as the language mode in the status bar.

Cobalt shades executable chunk interiors across the editor, including blank lines. Opening and closing fences stay on the page background. Edits update every visible split. Choosing another theme clears Cobalt’s decorations.

![Quarto document with two shaded R chunks and unshaded prose](docs/quarto.png)

**If chunks look grey or the fences are shaded**, Quarto may be adding its own layer. For the exact background shown above, select **Off** for **Quarto › Cells › Background: Color** (`quarto.cells.background.color`). Cobalt works independently of this optional preference.

The source editor supports backtick and tilde fences with braced engine names, including named chunks and chunk options. An unfinished chunk extends to the end of the file. Plain Markdown examples, inline code and visual editing surfaces are outside the decoration provider’s scope.

## Compatibility

Cobalt has no runtime dependencies and never changes your settings. Both themes use TextMate highlighting and disable semantic highlighting by default. If colors differ from the previews, check your semantic highlighting, token color and bracket color overrides.

- Positron’s R grammar gives the closest match. VS Code’s bundled R grammar leaves some package prefixes unclassified, so they can stay white in Enhanced. Other R extensions can supply different scopes. A theme cannot distinguish tokens that share a scope.
- RStudio’s Ace and Positron classify some built-ins and punctuation differently. For example, Positron treats `library` as a keyword and commas as operators. Use `TRUE` and `FALSE` for consistent logical colors. Short aliases `T` and `F` can be ordinary identifiers.
- Workbench colors cover application controls. System title bars, the desktop taskbar, rendered plot content and independently styled webviews follow their own styling. Layout, icons and fonts stay under editor control.

## Run from source

1. Clone or download the [GitHub repository](https://github.com/n-c-taylor/cobalt-for-positron) and open the folder containing `package.json` in Positron or VS Code.
2. Press **F5** or run **Debug: Select and Start Debugging** and select **Preview Cobalt**.
3. In the Extension Development Host window, [choose a theme](#choose-a-theme) and open the [R analysis](examples/analysis.R), [R Markdown report](examples/report.Rmd) or [Quarto report](examples/report.qmd).

You can preview the files without installing dependencies. To run the R code, install the packages used in each example.

To compare the themes, switch between them with `analysis.R` open. In Enhanced, `dplyr` should be yellow and `mutate` amber. Both should be white in Classic. Split `report.qmd` into two editors and confirm that switching to an unrelated theme clears Cobalt’s shading in both.

### Development tests

Use Node.js 20 or later and npm.

```sh
npm ci
npm test
```

The tests use the TextMate engine and Oniguruma to check resolved colors in real R and Quarto scopes. They fetch pinned public grammars from GitHub. For offline runs after installation, set `POSITRON_R`, `STOCK_R` and `QUARTO_GRAMMAR` to local copies of Positron’s generated R JSON, the bundled VS Code R JSON and Quarto’s XML tmLanguage file respectively. The chunk tests run independently with `node test/chunks.test.js`.

## Feedback and support

[Report a bug or suggest an improvement](https://github.com/n-c-taylor/cobalt-for-positron/issues). For highlighting issues, include the editor and version, theme variant, language mode and a short code sample that reproduces the problem.

[Changelog](CHANGELOG.md) · [Palette and implementation notes](docs/PALETTE.md)

## License

Copyright © 2026 Nicholas Taylor. Released under the [MIT License](LICENSE).

Cobalt for Positron is an independent project unaffiliated with Posit.
