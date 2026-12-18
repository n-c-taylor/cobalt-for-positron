# Cobalt palette

Both themes include [shared.json](../themes/shared.json) for workbench colors and common syntax rules. Enhanced overrides the nested bracket colors. Both themes disable semantic highlighting. The decoration provider sets the chunk background separately because a token rule cannot paint empty lines.

## Editor and syntax

| Role | Classic | Enhanced |
| --- | --- | --- |
| Editor, terminal and Console | `#002240` | Same |
| Foreground, cursor and identifiers | `#FFFFFF` | Same |
| Bracket pairs by depth | `#FFFFFF` | `#FFFFFF`, `#87CECB`, `#FFB054`, `#C8B6FF`, `#FF628C`, `#FFDD00` |
| Active indentation guide | `#8091A0` | Same |
| Inactive indentation guide | `#224466` | Same |
| Gutter | `#011E3A` | Same |
| Line numbers | `#8091A0` | Same |
| Selection | `#B36539BF` | Same |
| Current line | `#00000059` | Same |
| Matching bracket background | `#80808080` | Same |
| Chunk interior | `#1A3954` | Same |
| Keywords | `#FF9D00` | Same |
| Assignments, operators, pipes and formulas | `#BED6FF` | Same |
| Numbers and logical constants | `#FF628C` | Same |
| Python f-string braces and format specifiers | `#BED6FF` | Same |
| Strings | `#3AD900` | Same |
| Comments | `#0088FF` italic | Same |
| Markdown headings | `#C8E4FD` | Same |
| Function calls, Python methods and decorators | `#FFFFFF` | `#FFB054` |
| Package namespaces, Python class declarations and base classes | `#FFFFFF` | `#FFDD00` |
| Formal parameters and named arguments | `#FFFFFF` | `#87CECB` |
| New columns, summary names and aesthetic labels | `#FFFFFF` | `#87CECB` |

Eight-digit hex values use a final alpha byte. The selection and current line reproduce the original 75% and 35% opacities.

## Workbench

| Surface | Color |
| --- | --- |
| Title bar and menu surface | `#222226` and `#2F2D33` |
| Activity and status bars, tab strips and pane titles | `#2F3941` |
| Files, Variables, Plots, Packages and Data Explorer bodies | `#002240` |
| Inactive tabs and standard inputs | `#39434B` |
| Active tabs, toolbars, section headers and control borders | `#4E5C68` |
| Shared toolbar and tab strip edge | `#24384B` |
| Deep dividers and shadows | `#0C1F30` |
| Pane dividers and primary controls | `#324C63` |
| Foreground | `#F0F0F0` |
| Secondary text | `#C0C7CC` |
| Row hover, menu selection and focused rows | White at 5%, 15% and 20% |
| Focus indicators | `#8091A0` |

The Console, Files and Variables panes share the editor’s navy background. Lighter slate toolbars sit above these panes, with darker tab strips and recessed edges. Positron’s action bars, Variables, Plots, Data Explorer, data grid, context menus and Console have separate color keys. VS Code ignores keys it does not register.

## Design references

- RStudio’s [Cobalt theme](https://github.com/rstudio/rstudio/blob/main/src/cpp/session/resources/themes/cobalt.rstheme) defines the editor and marker colors. [Ace R highlighting](https://github.com/rstudio/rstudio/blob/main/src/gwt/acesupport/acemode/r_highlight_rules.js) distinguishes keywords, special functions, identifiers and infix operators.
- RStudio’s [theme CSS](https://github.com/rstudio/rstudio/blob/main/src/gwt/src/org/rstudio/core/client/theme/res/themeStyles.css) and [ThemeColors](https://github.com/rstudio/rstudio/blob/main/src/gwt/src/org/rstudio/core/client/theme/ThemeColors.java) supply the slate shades and row opacities.
- Positron’s [R grammar](https://github.com/posit-dev/positron/blob/main/extensions/positron-r/syntaxes/r.tmGrammar.gen.json) assigns `variable.parameter` to both formal parameters and argument labels. `variable.object` keeps references white. The [bundled VS Code grammar](https://github.com/posit-dev/positron/blob/main/extensions/r/syntaxes/r.tmLanguage.json) needs an explicit reset inside `meta.function-call.arguments.r` so call colors do not spread to operands.
- [Quarto’s grammar](https://github.com/quarto-dev/quarto/blob/main/apps/vscode/syntaxes/quarto.tmLanguage) embeds the R and Python grammars for their respective executable cells. The same syntax selectors work in both document types.
