# SkillPrep design system

All styles live in `css/style.css`. Tokens are in the `:root` block, with dark values under `[data-theme="dark"]`.

## Tokens

| Group | Tokens | Use |
|---|---|---|
| Surfaces | `--bg`, `--card`, `--panel`, `--line` | Page, cards, always-dark bands, borders |
| Text | `--ink`, `--body`, `--muted`, `--navy`, `--teal-text` | `--navy` is for headings; never use it as a background |
| Actions | `--btn-bg`, `--btn-fg`, `--btn-hover` | Primary buttons |
| Tints | `--teal-tint`, `--teal-tint-2`, `--navy-tint`, `--mark` | Hover, active and highlight fills |
| Spacing | `--space-1` to `--space-8` (4 to 64 px), `--section-pad` | Gaps and padding |
| Type | `--text-xs`, `-sm`, `-md`, `-lg`, `-xl` | `-xl` is the section heading |
| Shape | `--radius-sm`, `--radius`, `--radius-pill`, `--shadow`, `--shadow-hover` | |
| Layout | `--container` (1100 px), `--tap` (40 px) | Page width, minimum control size |

## Components

| Class | Use |
|---|---|
| `.btn`, `.btn-outline`, `.btn-ghost`, `.btn-sm`, `.btn-lg`, `.icon-btn` | Buttons |
| `.section`, `.section.alt`, `.section-title`, `.section-sub` | Page bands |
| `.path-grid` + `.path-card` | Entry points to a part of the site |
| `.post-grid` + `.post-card.rc` | Searchable resource cards |
| `.chip-row` + `.chip` | Filters |
| `details.faq` | Questions and answers |
| `.nav-group` + `.nav-menu` | Header dropdown |

## Interaction

All hover, press, focus and open effects are in the "Interaction layer" at the end of `css/style.css`.

| Tokens | Use |
|---|---|
| `--dur-fast`, `--dur`, `--dur-slow`, `--ease` | 150, 220 and 300 ms timing |
| `--lift`, `--lift-sm`, `--nudge`, `--icon-scale`, `--tilt` | Movement; all neutral under reduced motion |
| `--hover-border`, `--hover-bg`, `--elevation`, `--focus-ring` | Hover and focus appearance |

Add a new card type to the card selector lists there. Put movement only inside the `(hover: hover) and (pointer: fine)` block.

## Rules

- Use tokens, not new hex values. `tools/test_a11y.js` checks text contrast in both themes.
- Breakpoints: 960 px (grids), 860 px (menu), 600 px (phones).
- Add a header link in `layout()` in `tools/build.js`; group related pages under one menu.
