# Radar — Spectrum 2 design guidelines

*Auto-generated from `packages/mcp/guidelines/radar.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

> Not implemented in React Spectrum Charts S2; no tokens exist for this chart.

## Overview

A radar chart (also called a spider, web or star chart) compares how categories perform across multiple variables in one view. It shows similarities, differences, outliers, and each category's overall strengths and weaknesses.

Each variable is a spoke that radiates from a shared center. Each category (series) is a closed shape that connects its value on every spoke.

## When to use / when not to use

Use a radar chart when:
- You're comparing a few categories across a few variables: no more than 3 categories and up to 7 variables.
- Overall patterns or shapes matter more than precise values.
- You're comparing several variables at a single point in time. Distinct periods (Q1, Q2, …) can be axes, but radar shows distribution, not trends.
- You're analysing variables independently across categories. Each shape is a snapshot of one category, showing whether it is well rounded or has gaps.

Use something else when:
- **Bar chart:** many categories on a single metric, or precise values matter. Bar small multiples can show several metrics.
- **Line chart:** tracking change over time, trends, seasonality or momentum.
- **Scatterplot:** the relationship between two continuous variables, inspecting individual points, or finding clusters and correlations in larger datasets.
- **Another chart type:** more than 7 variables. With more than 3 categories, use small multiples or a different chart.

## Anatomy

- **Axis title (variable):** the variable name at the outer end of each spoke.
- **Axis value label:** tick values, shown only along the first (top) spoke.
- **Data point:** a dot at each category's value on each spoke.
- **Shape (category):** the closed polygon joining one category's data points; filled or unfilled depending on variant.
- **Gridline:** concentric polygons (not circles) matching the number of variables, plus radial spokes from the center.
- **Center point:** the shared origin, which is the axis minimum (0).
- **Legend:** centred below the chart. Small multiples instead use a title above each chart.

## Variants and options

- **Filled radar chart:** each shape is filled with a semi-transparent category colour. Use it to highlight magnitude differences or overlap, show distribution across variables, compare overall shapes, or add impact.
- **Standard radar chart:** data points joined by lines, no fill. Use it for specific connections or values, more precise comparisons, or a cleaner look.
- **Small multiples:** one radar chart per category, side by side, each in its own colour. Use it for more than 3 categories, side-by-side comparison, and quick scans for patterns and outliers.
  - Only the first chart shows axis titles and value labels; the others show gridlines and the shape only.
- **Point shapes (optional):** distinct point marks per category (e.g. circle, square, triangle), mirrored in the legend.
- **Variable counts:** 3 to 7 variables, giving triangle, diamond, pentagon, hexagon and heptagon grids.

## Sizing and layout

- The chart scales in width and height to fit its container. Small, medium and large sizes exist (no token yet).
- **Orientation:** the first variable sits at 12 o'clock; the rest run clockwise at equal angles. With 4 variables, axes sit top, right, bottom and left (a diamond).
- **Rings:** 4 polygons plus the center point, with evenly spaced value labels.
- **Value labels** sit just left of the first spoke, at each ring.
- **Axis titles** sit outside the outermost ring, at the end of each spoke.
- **Legend** is centred below the plot.

## Typography

- Axis titles and value labels use regular-weight small text (no token yet).
- The hovered or focused variable's axis title is emphasized (no token yet).
- Small-multiple titles are emphasized and placed above each chart (no token yet).

## Color

- Use the categorical palette, with a unique colour per category.
- Filled shapes use a semi-transparent category colour, lighter in light mode than in dark mode (no token yet), so overlaps stay readable.
- Shape outlines and data points use the full-strength category colour.
- Gridlines and spokes use a light neutral colour (no token yet).
- On hover or focus, the active variable's spoke is drawn in a dark neutral colour (no token yet).

## States and interaction

- **Hover on a data point:**
  - A tooltip appears with the series name, the value, and an optional comparison (e.g. "+10% than Instagram").
  - The hovered variable's spoke darkens and its axis title is emphasized.
  - Other categories' shapes and points fade.
  - The hovered point becomes a hollow ring (background-coloured center, category-coloured stroke).
- **Hover on an axis spoke or label:**
  - The tooltip lists every category's value for that variable, each with a colour swatch.
  - All points on that spoke become hollow rings. No category fades.
- **Selection:** clicking a data point selects it and opens an action bar (drag handle, then annotate, comment, info and more actions). Other categories stay faded.
- **Focus:** the chart is keyboard navigable. A focus ring surrounds the focused data point; the spoke darkens and the axis title is emphasized, as on hover.

## Labels and data formatting

- Value labels use the variable's unit: %, $ with K abbreviation, or plain numbers.
- Put units in axis titles when mixing would be ambiguous, e.g. "CTR (%)".
- Use one consistent scale and direction for every variable, so bigger is always better.
- Don't mix raw counts with percentages, or positive metrics (revenue) with negative ones (bounce rate).
- Normalising is possible but can mislead and hides units; keep scales simple.
- Order variables meaningfully: follow natural progression or conceptual grouping, and keep related variables adjacent.

## Accessibility

- Lines and points must keep 3:1 contrast against the background, which is why fills stay light.
- When colour alone isn't enough, use distinct point shapes per category and show them in the legend. Consider offering shapes as an optional user setting.
- Support full keyboard navigation between data points, with a visible focus ring.

## Do / Don't

- **Do:** 3–7 variables. **Don't:** 12 variables; it's cluttered.
- **Do:** 2–3 categories per chart. **Don't:** 6 overlapping categories on one chart.
- **Do:** split more than 3 categories into small multiples, e.g. a 3×2 grid.
- **Do:** use the same unit and direction on every variable. **Don't:** mix units such as "Bounce rate (%)", "Shares (#)" and "Avg time on page (min)".
- **Do:** give each category a distinct categorical colour with a light fill. **Don't:** use one hue for all categories, or opaque fills that hide shapes underneath.
- **Do:** order variables logically, e.g. CTR, Like rate, Comment rate, Share rate, Save rate, Conversion rate. **Don't:** use a scrambled order.
