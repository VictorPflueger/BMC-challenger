# Vici, copied into this prototype

These files come unchanged from Vici, Victor Pflüger's design system
(<https://victorpflueger.github.io/ViciDesign/index.html>): version **v2.0.0** as it stands on main at commit **`bc5a0e6`**
(`bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235`, 7 December 2026). Vici 2.0 is the exhibit world: the merlot
band with its stepper, the claim with its marked figure, the key figures top right, numbered exhibits
with their source lines, the decision bar and the byline, set in Source Serif 4, Source Sans 3 and
Source Code Pro. The folder is Vici's `dist/` and `assets/`, copied whole, and its `LICENSE`. The
prototype loads them from here rather than from a CDN, so every page is served from this site alone.

| File here | What it is |
|---|---|
| `dist/vici.min.css` | Vici's stylesheet: tokens, light and dark theme, components, icons |
| `dist/vici.css` | The same stylesheet, not minified |
| `dist/vici-tokens.css` | The tokens alone, as custom properties |
| `dist/vici-icons.svg` | The icon set as an SVG sprite |
| `dist/vici.js` | Vici's small script: theme toggle, tooltips, the How it works guide, key figures and the behaviours of its components |
| `dist/vici-theme.js` | The theme before the first paint: the visitor's choice, else the light theme `index.html` names |
| `dist/tokens.json` | Vici's token values, light and dark, for scripts and tests |
| `assets/fonts/*.woff2` | Source Serif 4, Source Sans 3 and Source Code Pro, as the stylesheet expects them |
| `assets/fonts/OFL-*.txt` | The SIL Open Font License of each font family |
| `assets/brand/*` | Victor's portrait, full size and 96 × 96 px for the byline |
| `assets/brand/icons/*` | Vici's app icons, favicons and lockups as PNG and ICO, with their manifest and sources |
| `assets/logo/*` | Vertex, Victor's logo, as the favicon |
| `assets/logo/*/*` | Vertex, the monogram and the wordmarks in each colourway |
| `assets/logo/archive/*/*` | Former logos Vici keeps for reference |
| `assets/marks/*` | LinkedIn's and GitHub's marks as their owners publish them, with their licence and a README on their use |
| `assets/docs/*` | The documentation site's own script, styles and search index, part of Vici's `assets/` |
| `LICENSE` | Vici's licence |

Keep the folder structure: the stylesheet finds the fonts at `../assets/fonts/`. Never edit these
files; a fix belongs in Vici and comes here with the next copy. `tests/vici-files.mjs` and
`tests/vici.mjs` compare every file with ViciDesign at the commit above, and
`tools/gates/vici-pin.mjs` checks every file against that commit itself.

**Licence.** `LICENSE` covers all of it: Vici's code is MIT-licensed; Source Serif 4, Source Sans 3 and
Source Code Pro are under the SIL Open Font License; Victor Pflüger's name, portrait and logo are
reserved for his own use; LinkedIn's and GitHub's marks belong to their owners.

**Updating.** Copy Vici's `dist/` and `assets/` folders and `LICENSE` from a newer commit over these,
whole, change the commit above and the one the tests workflow checks out, then run the tests and look
at the page in light and dark, in English and German.
