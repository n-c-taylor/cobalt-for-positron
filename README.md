# Cobalt for Positron <img src="docs/logo.png" align="right" height="139" alt="Cobalt for Positron logo" />

[![Open VSX version](https://img.shields.io/open-vsx/v/n-c-taylor/cobalt-for-positron?color=324C63)](https://open-vsx.org/extension/n-c-taylor/cobalt-for-positron)
[![Open VSX downloads](https://img.shields.io/open-vsx/dt/n-c-taylor/cobalt-for-positron?color=324C63)](https://open-vsx.org/extension/n-c-taylor/cobalt-for-positron)
[![MIT License](https://img.shields.io/badge/license-MIT-324C63)](LICENSE)
[![Download VSIX from GitHub Releases](https://img.shields.io/badge/Download-VSIX-002240?logo=github&logoColor=white)](https://github.com/n-c-taylor/cobalt-for-positron/releases/latest)

Bring RStudio’s Cobalt palette to Positron and VS Code. **Classic** keeps R and Python names white. **Enhanced** highlights calls and argument labels in both languages, plus R packages and Python classes. Both share a navy editor and Console, slate toolbars and shaded code chunks in R Markdown and Quarto.

## Installation

### Install in Positron

1. Open **Extensions** with **Ctrl+Shift+X** (**Cmd+Shift+X** on macOS).
2. Search for `@id:n-c-taylor.cobalt-for-positron`.
3. Select [Cobalt for Positron](https://open-vsx.org/extension/n-c-taylor/cobalt-for-positron) by **n-c-taylor** and click **Install**.
4. [Choose Classic or Enhanced](#choose-a-theme). Both themes are included.

### Manual installation in Positron or VS Code

1. Open the [latest GitHub release](https://github.com/n-c-taylor/cobalt-for-positron/releases/latest). Under **Assets**, download the file ending in `.vsix` and leave it intact.
2. In Positron or VS Code, open the Command Palette with **Ctrl+Shift+P** (**Cmd+Shift+P** on macOS).
3. Run **Extensions: Install from VSIX...** and select the downloaded file.
4. Reload the window if prompted, then [choose a Cobalt theme](#choose-a-theme).

## Choose a theme

Open the Command Palette with **Ctrl+Shift+P** (**Cmd+Shift+P** on macOS), run **Preferences: Color Theme** and type **Cobalt**. Select either theme to apply it. Switch between them at any time using the same command.

Both themes brighten the indentation guide for the current block.

### Rainbow brackets

Compare line 10 of [analysis.R](examples/analysis.R). The code selects finite mileage values, computes their mean and rounds it to one decimal place. In Enhanced, follow the pink square brackets around `is.finite(mpg)` to see where the filter ends.

| Classic | Enhanced |
| --- | --- |
| ![Classic keeps all bracket pairs white in the nested mileage calculation](docs/brackets-classic.png) | ![Enhanced uses different colors for round, mean, indexing and is.finite bracket pairs](docs/brackets-enhanced.png) |

Enhanced cycles through six colors as you nest parentheses, brackets and braces. If all pairs appear white in Enhanced, check that `editor.bracketPairColorization.enabled` is on.

## Cobalt – RStudio Enhanced

Follow a pipeline by its amber calls and yellow package names. Turquoise marks formal parameters and argument names, including output columns and aesthetic labels. In `aes(x = cyl)`, the label `x` is turquoise and the existing column `cyl` stays white.

![Enhanced theme showing a dplyr pipeline, a linear model and ggplot2 in Positron](docs/enhanced.png)

## Cobalt – RStudio Classic

Calls, packages, parameters and ordinary names stay white. Orange keywords, pale blue operators, pink constants, green strings and italic blue comments follow RStudio’s original Cobalt palette.

![Classic theme showing the same R file and workbench](docs/classic.png)

## Python

Open [analysis.py](examples/analysis.py) to compare both themes. In Enhanced, follow the amber function and method calls, including chained calls such as `cars.dropna().sort_values(by="weight")`. The keyword argument `by` is turquoise. Decorators are amber, and class declarations and base classes are yellow. Classic keeps these names white.

Both themes use pale blue for f-string braces and format specifiers. In `f"{fit.slope:.2f}"`, the expression stays white and the surrounding string text is green.

On line 28, the three nested NumPy calls calculate the root mean squared error of the fitted line.

| Classic | Enhanced |
| --- | --- |
| ![Classic Python highlighting with white parentheses around nested NumPy calls](docs/python-classic.png) | ![Enhanced Python highlighting with color-coded parentheses around sqrt, mean and square](docs/python.png) |

Positron’s bundled Python grammar treats module names and aliases like ordinary variables, so `np` stays white in `np.polyfit()`. Enhanced uses yellow for module names when a grammar identifies them as namespaces.

## R Markdown and Quarto

For R and Python highlighting in `.Rmd` and `.qmd` files, install the [Quarto extension](https://open-vsx.org/extension/quarto/quarto) and select **Quarto** as the language mode in the status bar.

Cobalt shades executable chunk interiors across the editor, including blank lines. Opening and closing fences stay on the page background. Edits update every visible split. Choosing another theme clears Cobalt’s decorations.

![Quarto document with two shaded R chunks and unshaded prose](docs/quarto.png)

If Quarto’s own shading is enabled, Cobalt offers once to turn it off. Choose **Turn Off Quarto Shading** for the look shown above, or **Keep Both** to leave your settings unchanged. The change applies across themes in your user settings, or just in the current workspace if it overrides the setting. You can change **Quarto › Cells › Background: Color** (`quarto.cells.background.color`) at any time.

The source editor supports backtick and tilde fences with braced engine names, including named chunks and chunk options. An unfinished chunk extends to the end of the file. Plain Markdown examples, inline code and visual editing surfaces are outside the decoration provider’s scope.

## Compatibility

Cobalt has no runtime dependencies and only changes settings with your permission. Both themes use TextMate highlighting and disable semantic highlighting by default. If colors differ from the previews, check your semantic highlighting, token color and bracket color overrides.

- Positron’s R grammar gives the closest match. VS Code’s bundled R grammar leaves some package prefixes unclassified, so they can stay white in Enhanced. Other R extensions can supply different scopes. A theme cannot distinguish tokens that share a scope.
- RStudio’s Ace and Positron classify some built-ins and punctuation differently. For example, Positron treats `library` as a keyword and commas as operators. Use `TRUE` and `FALSE` for consistent logical colors. Short aliases `T` and `F` can be ordinary identifiers.
- Workbench colors cover application controls. System title bars, the desktop taskbar, rendered plot content and independently styled webviews follow their own styling. Layout, icons and fonts stay under editor control.

## Run from source

1. Clone or download the [GitHub repository](https://github.com/n-c-taylor/cobalt-for-positron) and open the folder containing `package.json` in Positron or VS Code.
2. Press **F5** or run **Debug: Select and Start Debugging** and select **Preview Cobalt**.
3. In the Extension Development Host window, [choose a theme](#choose-a-theme) and open the [R analysis](examples/analysis.R), [Python analysis](examples/analysis.py), [R Markdown report](examples/report.Rmd) or [Quarto report](examples/report.qmd).

You can preview the files without installing dependencies. To run the Python example, install NumPy, pandas and Matplotlib. The R examples use the packages named in each file.

To compare the themes, switch between them with `analysis.R` open. In Enhanced, `dplyr` should be yellow and `mutate` amber. Both should be white in Classic. Split `report.qmd` into two editors and confirm that switching to an unrelated theme clears Cobalt’s shading in both.

### Development tests

Use Node.js 20 or later and npm.

```sh
npm ci
npm test
```

The tests use the TextMate engine and Oniguruma to check resolved colors in real R, Python and Quarto scopes. They fetch pinned public grammars from GitHub. For offline runs after installation, set `POSITRON_R`, `STOCK_R`, `PYTHON_GRAMMAR` and `QUARTO_GRAMMAR` to local copies of Positron’s generated R JSON, the bundled VS Code R JSON, MagicPython.tmLanguage.json and Quarto’s XML tmLanguage file respectively. The chunk tests run independently with `node test/chunks.test.js`.

## Feedback and support

[Report a bug or suggest an improvement](https://github.com/n-c-taylor/cobalt-for-positron/issues). For highlighting issues, include the editor and version, theme variant, language mode and a short code sample that reproduces the problem.

[Changelog](CHANGELOG.md) · [Palette and implementation notes](docs/PALETTE.md)

## License

Copyright © 2026 Nicholas Taylor. Released under the [MIT License](LICENSE).

Cobalt for Positron is an independent project unaffiliated with Posit.
