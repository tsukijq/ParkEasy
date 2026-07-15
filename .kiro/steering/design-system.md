# Design System — "Clean Transit Light"

A fresh, airy design system. Lighter blue accent, thin borders over shadows, 8px rhythm, tabular figures for prices.

## Visual Principles
1. **Borders over shadows** — Cards use 1px `border` for definition. Shadows reserved only for floating elements (nav bar, toast, modals).
2. **Dual-tone actions** — Primary CTA is blue (`#3B82F6`), secondary actions are cool gray (`#64748B`). One color = one decision path.
3. **Elevation via tint** — Active/selected elements get a blue border (1.5px) + subtle blue tint (6% opacity bg). Static elements stay neutral.
4. **8px base unit** — All spacing is multiples of 8 (4, 8, 16, 24, 32, 40, 48).
5. **Tabular figures** — Prices and numeric data use `fontVariant: ['tabular-nums']` for visual alignment.

## Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#3B82F6` | Primary CTA, active borders, links |
| `primaryMuted` | `rgba(59,130,246,0.06)` | Active card tint background |
| `primaryBorder` | `rgba(59,130,246,0.22)` | Active/selected element borders |
| `background` | `#FAFBFD` | Screen background |
| `surface` | `#FFFFFF` | Card/modal backgrounds |
| `surfaceAlt` | `#F4F6F9` | Input fields, inactive tabs, chips |
| `textPrimary` | `#1E293B` | Headings, body text |
| `textSecondary` | `#64748B` | Labels, descriptions |
| `textTertiary` | `#A0AEC0` | Placeholders, disabled text |
| `border` | `#E8ECF2` | Card borders, dividers |
| `borderStrong` | `#D1D9E4` | Stronger emphasis borders |
| `buttonText` | `#FFFFFF` | Text on filled buttons |
| `secondary` | `#64748B` | Outline button borders/text |
| `secondaryMuted` | `rgba(100,116,139,0.06)` | Outline button pressed bg |

### Status Colors (soft pastels)

| Token | Hex | Usage |
|-------|-----|-------|
| `success` / `successLight` | `#22C55E` / `#ECFDF5` | Available, confirmed |
| `warning` / `warningLight` | `#F59E0B` / `#FFFBEB` | Limited availability |
| `error` / `errorLight` | `#EF4444` / `#FEF2F2` | Cancel, taken, error |
| `info` / `infoLight` | `#3B82F6` / `#EFF6FF` | EV, today, info badges |

## Spacing (8px base)

| Token | Value | Common use |
|-------|-------|------------|
| `xs` | 4 | Tight gaps, icon margins |
| `sm` | 8 | Inner padding, chip spacing |
| `md` | 16 | Card padding, section gaps |
| `lg` | 24 | Large section padding |
| `xl` | 32 | Screen-level spacing |
| `xxl` | 40 | Hero sections |
| `xxxl` | 48 | Large empty states |

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | 8 | Badges, chips, icon chips, small buttons |
| `md` | 12 | Inputs, buttons, cards (most elements) |
| `lg` | 16 | Large cards, modals |
| `xl` | 20 | Logo elements |
| `full` | 999 | Pill nav bar, toast |

## Typography

| Token | Size/Weight | Notes |
|-------|-------------|-------|
| `h1` | 24/700 | -0.3 letter-spacing |
| `h2` | 18/700 | -0.2 letter-spacing |
| `label` | 14/500 | Standard label |
| `labelBold` | 14/600 | Emphasized labels |
| `body` | 14/400 | Body copy (lineHeight: 20) |
| `caption` | 12/400 | Secondary info |
| `captionBold` | 12/600 | Badges, field labels |
| `button` | 15/600 | Button text |
| `buttonSm` | 13/600 | Small buttons |
| `price` | 16/700 | Prices (tabular-nums) |
| `priceLg` | 20/700 | Total price (tabular-nums) |
| `numeric` | 14/600 | Numbers in tables (tabular-nums) |

## Elevation (borders + shadows)

| Use case | Treatment |
|----------|-----------|
| Static card | 1px `border` color, no shadow |
| Active/selected card | 1.5px `primaryBorder`, `primaryMuted` bg |
| Floating element (nav, toast, modal) | `shadows.float` (0.06 opacity, 14px radius, elev 4) |
| Subtle lift | `shadows.subtle` (0.03 opacity, 8px radius, elev 2) |

## Component Patterns

### Buttons
- **Primary:** `primary` fill, white text, `radius.md`, press = opacity 0.88 + scale 0.985
- **Outline (secondary):** Transparent bg, 1.5px `secondary` border, cool gray text, press = `secondaryMuted` bg
- **Danger:** `error` fill, white text (cancel actions only)
- **Disabled:** `surfaceAlt` bg, `border` border, `textTertiary` text

### Cards
- White surface on off-white background
- `radius.lg` (16px), 1px `border`
- Active cards get `primaryBorder` + `primaryMuted` background
- No shadows on cards

### Inputs & Dropdowns
- `surfaceAlt` background, 1px `border`, `radius.md`
- `spacing.md` horizontal, `spacing.sm + 4` vertical padding

### Bottom Nav (Floating Pill)
- Pill shape (`radius.full`) with horizontal margin from edges
- White bg, 1px border, `shadows.float`
- Active tab: icon chip with `primaryMuted` bg + `primaryBorder`
- Inactive: `textTertiary` label

### Toast
- Dark bg (`textPrimary`), pill shape, `shadows.float`
- Small green dot + white text
- Animated slide-up (250ms in/out)

### Modals
- Semi-transparent overlay (rgba textPrimary 50%)
- White card, `radius.lg`, 1px border, `shadows.float`

### Logo
- Rounded square container with `primaryMuted` bg and `primaryBorder` outline
- Inner rounded square in solid `primary` with white "P" letterform
- Accent dots for visual interest
- Subtle shadow lift
