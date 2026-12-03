# Donut chart

*Auto-generated from `packages/mcp/guidelines/donut.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

## Overview

- A donut shows how parts add up to a whole. It is best for comparing the general difference between a small number of pieces.
- It can't show precise differences. In presentations, use it only when segment values differ obviously.
- Compositions can scale in width and height to fit the surrounding design.

## When to use / when not to use

- Use it for part-to-whole data, 2–6 categories, static data at a single point in time, and general differences.
- Avoid more than 6 segments.
- Avoid it for time comparison. Side-by-side trellis donuts plus hover are possible but not ideal; recommend a stacked bar instead.
- Related comparisons: Donut vs Bar, Donut vs Bullet, Donut vs Area, Donut vs Waffle, Donut vs Pie, Semicircle vs Gauge. A semicircle is exactly 180°; a gauge can run from a semicircle up to 270°.

## Anatomy

- Parts: segment label title, segment label value, segment slice, metric total, metric label, center hole.
- Slices are separated by gaps in the background color, by size tier: XS 1px, S 2px, M 2px, L 2px, XL 2px.
- Ring thickness by size tier: XS 16px, S 18px, M 20px, L 22px, XL 40px. A custom hole ratio replaces these with a ring proportional to the donut size.
- Benchmark mark: a short dark line crossing the ring, with a triangular caret at the outer end. Its label ("Target") sits just outside the caret.

## Variants and options

- **Regular donut:** 2–6 categorical segments.
- **Two-segment (binary) donut:**
  - Without a legend, label directly in the center hole.
  - With a legend, label only the primary segment. The secondary segment (`gray-400` (light `#C6C6C6`, dark `#444444`)) represents the absence or opposite of the primary value and needs no label.
  - Use it for simple binary comparisons (Complete/Incomplete, Yes/No, Return/Not return) or to highlight a key metric (e.g. US users vs. all others).
- **Semicircle donut:** a 180° arc that keeps the center hole.
  - Use it when vertical space is limited, and for ordered or diverging data, which reads left to right.
  - Supported sets: binary (primary + gray), 2–6 categorical segments, 3-step diverging and 5-step diverging with a neutral middle.
  - The center metric sits at the baseline inside the arc. The value sits above the label when both are shown.
- **Trellis / small multiples:** a grid of related donuts, one per category or subset.
  - Use it for part-to-whole across categories and to show multiple dimensions.
  - Forms: binary trellis with the % in the center and the category name below; multi-segment trellis with a shared top legend; semicircle trellis.
  - Rows hold 2–6 donuts, each with its name centered below.
- **Benchmark:** only for binary donuts. A benchmark can be a goal, a target or a past value.
  - Label forms: name and value on two lines (name regular, value bold), or a single bold "Target".
- **Emphasizing:** key segments keep their color and the rest turn gray. Use it for presentations and mini visualizations with no user interaction.
  - In an emphasized trellis, the legend swatch of the de-emphasized series also turns gray.
- Center-label states for every variant: none, value only, label only, value + label.

## Sizing and layout

- Sizes are responsive; any size between the named tiers is allowed. A donut is in a tier once its outer diameter reaches: S 120px, M 200px, L 280px, XL 400px. Smaller donuts are XS.

  | Tier | Use for |
  |---|---|
  | XS | compact views, small trellis, miniviz |
  | S | small–medium widgets, medium trellis |
  | M | medium–large charts |
  | L | large charts |
  | XL | big-screen presentations |

- Padding around the donut: 10px. Semicircle bottom inset: 2px.
- **Positioning:**
  - When the legend and donut sit side by side, align them with the title.
  - When the legend is above or below, center the donut. Centering works best in small screens or containers.
  - In very wide containers, avoid wasted space: consider the aspect ratio and make the legend responsive.
  - Legends can sit left, right, above, below, or in a 2×2 grid that truncates long items.
- Small multiples share one legend above the grid and put each donut's name centered below it. Grid gaps and name offsets: (no token yet).

## Typography

- Center metric: value is bold and larger, label below it is smaller. Value font size by size tier: XS 18px, S 20px, M 22px, L 36px, XL 50px. Label font size by size tier: XS 12px, S 14px, M 16px, L 20px, XL 24px. The metric hides when the inner radius is below 40px.
- Center metric lines by tier: none at XS, value only at S, value + label at M, value + label + delta at L (delta in the positive/negative sentiment color).
- Benchmark label: name regular, value bold; a single-line "Target" is bold. Sizes: (no token yet).
- Small-multiple names are small bold text: (no token yet).

## Color

- Categorical order: `categorical-100` (light `#5424DB`, dark `#99A1FF`), `categorical-200` (light `#D92361`, dark `#FF3377`), `categorical-300` (light `#E86A00`, dark `#B94900`), `categorical-400` (light `#5D89FF`, dark `#345BF8`), `categorical-500` (light `#9A47E2`, dark `#AD69E9`), `categorical-600` (light `#F24CB8`, dark `#C4278A`), `categorical-700` (light `#0BA286`, dark `#067A67`), `categorical-800` (light `#9C28AF`, dark `#E85BFD`), `categorical-900` (light `#036E45`, dark `#0EAF62`), `categorical-1000` (light `#52A119`, dark `#3C7A0F`), `categorical-1100` (light `#FF513D`, dark `#CD2E1D`), `categorical-1200` (light `#046691`, dark `#269FF4`), `categorical-1300` (light `#424242`, dark `#BEBEBE`), `categorical-1400` (light `#056B74`, dark `#0DA8B6`), `categorical-1500` (light `#C67E58`, dark `#A35834`), `categorical-1600` (light `#865500`, dark `#CB8D00`), `categorical-1700` (light `#274DEA`, dark `#6995FE`), `categorical-1800` (light `#056C5C`, dark `#0CAD8E`), `categorical-1900` (light `#FF94DB`, dark `#8F1261`), `categorical-2000` (light `#811B0E`, dark `#FFA79D`).
- Binary secondary segment: `gray-400` (light `#C6C6C6`, dark `#444444`).
- Sentiment colors are only for a benchmark donut: red below the benchmark, green above. They may be adjusted for cultural differences (see the Color section in International Design).
- Palette choice:
  - Categorical data uses categorical colors.
  - Ordinal or sequential data uses a sequential or diverging palette.
  - Do: sequential purples for employee-size buckets.
  - Don't: yellow/orange/red for categorical data.
  - Don't: categorical colors for Likert data.
- Diverging semicircle palettes, including the light-gray neutral middle: (no token yet).
- Emphasis turns the non-key segments gray.

## States and interaction

- **Hover with direct labels:**
  - Other segments, their labels and their legend items fade to opacity 0.2.
  - The hovered label shows the name and %, with the value in the segment's color.
  - If direct labels are already shown, hover adds no extra labels. This lightweight hover reveals no new data; it only signals that the segment is clickable.
- **Hover with tooltip:** use it when the information won't fit in a direct label.
  - Content: swatch + name, then the bold % and value, then context lines (period, change vs. prior period).
- **Hover on a legend item:** highlights the matching slice and gives the item a gray rounded background. Pair it with either lightweight direct labels or a tooltip.
- **Hover in small multiples:** matching segments highlight across every donut in the trellis and the others fade. Each donut shows the hovered % at the top in the segment color.
- **Selection:** clicking a segment shows its value, draws a dark outline around the segment and surfaces an action bar (e.g. "Save as audience", a note icon, a "…" menu). Outline and action bar styling: (no token yet).
- **Multi-select:** Shift-click adds segments. The combined value is shown (e.g. "Phone & Tablet 80.0%") along with the actions.
- **Keyboard focus:** focus starts at the 12 o'clock segment and moves clockwise.
  - The focused segment gets a blue focus ring: (no token yet).
  - A tooltip or direct label shows the name, % of total and an optional metric value.
  - The matching legend item also shows a focus ring.
- Hover transition: 150ms. Draw-in: 750ms.

## Labels and data formatting

- **Legend vs. direct labels:**
  - Use a legend when you need interactions like show/hide, or when there are many segments.
  - Use direct labels to reduce eye movement, or when there are few segments.
- **Advanced labels:**
  - Content: swatch, name, % of total and exact value ("440 out of 6,458"), aligned in columns.
  - They need more space.
  - Name: font size by size tier XS 8px, S 10px, M 12px, L 14px, XL 16px, weight 400.
  - Value: font size by size tier XS 11.25px, S 13.5px, M 15.75px, L 18px, XL 22.5px, weight 800.
  - Detail: font size by size tier XS 6.9px, S 8.25px, M 9.6px, L 11px, XL 13.75px, weight 400.
  - Swatch size: 16px; swatch to text gap: 8px.
  - Name to value gap: 4px; value to detail gap: 0px.
- **Lightweight labels:**
  - Content: name + % only, in smaller text next to the slice.
  - When segments are too small, labels are dropped. No leader lines.
  - Name: font size by size tier XS 7.5px, S 9px, M 10.5px, L 12px, XL 15px, weight 400.
  - Value: font size by size tier XS 10px, S 12px, M 14px, L 16px, XL 20px, weight 700.
- Gap from ring to label by size tier: XS 5px, S 5px, M 10px, L 10px, XL 15px. Padding from the chart edge: 10px. Minimum gap between labels: 4px.
- Advanced and lightweight labels can be combined: advanced labels for emphasized key segments, lightweight for the rest.
- Legend item format: "Name – 65.2%" with a rounded-square swatch (`M -0.55 -1 h 1.1 a 0.45 0.45 0 0 1 0.45 0.45 v 1.1 a 0.45 0.45 0 0 1 -0.45 0.45 h -1.1 a 0.45 0.45 0 0 1 -0.45 -0.45 v -1.1 a 0.45 0.45 0 0 1 0.45 -0.45 z`).
- **Sorting:**
  - Sort by value: the largest segment starts at 12 o'clock and the rest follow clockwise in descending order.
  - Ordinal or sequential data keeps its natural order; a semicircle is better for it.
  - Semicircles start at the left (9 o'clock) with the bigger value. In a binary semicircle, the key/positive value is on the left and the secondary/negative value on the right.
  - Diverging data keeps its scale order left to right (Strongly agree → Strongly disagree).

## Accessibility

- Keyboard order is 12 o'clock, then clockwise. Focus is visible on both the segment and its legend item.
- Hover and focus convey information through label text and color together, not by color alone.

## Do / Don't

- Do keep segments to 6 or fewer.
- Do sort by value from 12 o'clock clockwise. Do keep ordinal data in its natural order.
- Do use a sequential palette for ordered buckets. Don't use a warm palette for categories, and don't use categorical colors for Likert data.
- Do use sentiment colors only when there's a benchmark.
- Don't use donuts for time comparison; prefer a stacked bar.
- Do label only the primary segment of a binary donut when a legend is present.
