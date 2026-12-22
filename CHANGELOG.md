# Changelog

## 1.3.0

- Classic and Enhanced now offer once to turn off Quarto’s extra background shading when you open an R Markdown or Quarto file in Quarto mode. If shading is already off, no prompt appears. Choose **Keep Both** or dismiss the prompt to leave your settings unchanged.
- Chunk shading updates 100 ms after you pause typing. Split editors update together, and switching themes still refreshes shading immediately.
- Reduced the VSIX size by about 96% with a smaller icon and GitHub-hosted screenshots and examples. The themes still work offline.
- Added automated tests for pushes, pull requests and releases. Open VSX publishing now waits for the tests to pass.

## 1.2.0

- Enhanced colors bracket pairs by nesting depth. Classic keeps all bracket pairs white.
- Both themes use a brighter indentation guide for the current block.

## 1.1.0

- Added Python highlighting in scripts and Quarto cells. Both themes distinguish f-string formatting and word operators.
- Enhanced highlights function and method calls, decorators, class declarations, base classes and keyword arguments. Classic keeps those names white.
- Added a Python analysis example, a side-by-side preview and automated Python highlighting tests.

## 1.0.0

- Added Classic and Enhanced themes with a shared slate workbench and navy editor.
- Added Positron-specific colors for the Console, Variables, Plots, Data Explorer, action bars and menus.
- Added full-width chunk backgrounds in R Markdown and Quarto source editors, including edits and split views.
- Included R, tidyverse, ggplot2 and document examples, previews and automated tests.
