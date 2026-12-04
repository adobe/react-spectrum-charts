# Donut chart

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
- Slices are separated by gaps in the background color, by size tier: {{donut.sliceGaps:XS,S,M,L,XL|px}}.
- Ring thickness by size tier: {{donut.ringWidths:XS,S,M,L,XL|px}}. A custom hole ratio replaces these with a ring proportional to the donut size.
- Benchmark mark: a short dark line crossing the ring, with a triangular caret at the outer end. Its label ("Target") sits just outside the caret.

## Variants and options

- **Regular donut:** 2–6 categorical segments.
- **Two-segment (binary) donut:**
  - Without a legend, label directly in the center hole.
  - With a legend, label only the primary segment. The secondary segment ({{color.donutBooleanSecondary}}) represents the absence or opposite of the primary value and needs no label.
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

- Sizes are responsive; any size between the named tiers is allowed. A donut is in a tier once its outer diameter reaches: {{donut.sizeTierCutpoints:S,M,L,XL|px}}. Smaller donuts are XS.

  | Tier | Use for |
  |---|---|
  | XS | compact views, small trellis, miniviz |
  | S | small–medium widgets, medium trellis |
  | M | medium–large charts |
  | L | large charts |
  | XL | big-screen presentations |

- Padding around the donut: {{donut.basePadding|px}}. Semicircle bottom inset: {{donut.semicircleBottomInset|px}}.
- **Positioning:**
  - When the legend and donut sit side by side, align them with the title.
  - When the legend is above or below, center the donut. Centering works best in small screens or containers.
  - In very wide containers, avoid wasted space: consider the aspect ratio and make the legend responsive.
  - Legends can sit left, right, above, below, or in a 2×2 grid that truncates long items.
- Small multiples share one legend above the grid and put each donut's name centered below it. Grid gaps and name offsets: (no token yet).

## Typography

- Center metric: value is bold and larger, label below it is smaller. Value font size by size tier: {{donut.summary.valueFontSizes:XS,S,M,L,XL|px}}. Label font size by size tier: {{donut.summary.labelFontSizes:XS,S,M,L,XL|px}}. The metric hides when the inner radius is below {{donut.summary.minInnerRadius|px}}.
- Center metric lines by tier: none at XS, value only at S, value + label at M, value + label + delta at L (delta in the positive/negative sentiment color).
- Benchmark label: name regular, value bold; a single-line "Target" is bold. Sizes: (no token yet).
- Small-multiple names are small bold text: (no token yet).

## Color

- Categorical order: {{color.categoricalOrder}}.
- Binary secondary segment: {{color.donutBooleanSecondary}}.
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
  - Other segments, their labels and their legend items fade to opacity {{foundation.fadeOpacity}}.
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
- Hover transition: {{motion.hoverDuration|ms}}. Draw-in: {{motion.donutDrawInDuration|ms}}.

## Labels and data formatting

- **Legend vs. direct labels:**
  - Use a legend when you need interactions like show/hide, or when there are many segments.
  - Use direct labels to reduce eye movement, or when there are few segments.
- **Advanced labels:**
  - Content: swatch, name, % of total and exact value ("440 out of 6,458"), aligned in columns.
  - They need more space.
  - Name: font size by size tier {{donut.advancedLabel.nameFontSizes:XS,S,M,L,XL|px}}, weight {{donut.advancedLabel.nameFontWeight}}.
  - Value: font size by size tier {{donut.advancedLabel.valueFontSizes:XS,S,M,L,XL|px}}, weight {{donut.advancedLabel.valueFontWeight}}.
  - Detail: font size by size tier {{donut.advancedLabel.detailFontSizes:XS,S,M,L,XL|px}}, weight {{donut.advancedLabel.detailFontWeight}}.
  - Swatch size: {{donut.advancedLabel.swatchSize|px}}; swatch to text gap: {{donut.advancedLabel.swatchGap|px}}.
  - Name to value gap: {{donut.advancedLabel.nameValueGap|px}}; value to detail gap: {{donut.advancedLabel.valueDetailGap|px}}.
- **Lightweight labels:**
  - Content: name + % only, in smaller text next to the slice.
  - When segments are too small, labels are dropped. No leader lines.
  - Name: font size by size tier {{donut.directLabel.nameFontSizes:XS,S,M,L,XL|px}}, weight {{donut.directLabel.nameFontWeight}}.
  - Value: font size by size tier {{donut.directLabel.valueFontSizes:XS,S,M,L,XL|px}}, weight {{donut.directLabel.valueFontWeight}}.
- Gap from ring to label by size tier: {{donut.labelRingGaps:XS,S,M,L,XL|px}}. Padding from the chart edge: {{donut.labelEdgePadding|px}}. Minimum gap between labels: {{donut.labelCollisionGap|px}}.
- Advanced and lightweight labels can be combined: advanced labels for emphasized key segments, lightweight for the rest.
- Legend item format: "Name – 65.2%" with a rounded-square swatch ({{shape.roundedSquarePath}}).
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
