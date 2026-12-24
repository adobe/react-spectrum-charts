# Legend — Spectrum 2 design guidelines

*Auto-generated from `packages/mcp/guidelines/legend.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

## Overview

Legends, also called keys, help users understand how the data relates to its visual representation. There are three legend types:

- **Categorical**: swatch plus label.
- **Sequential**: a color scale.
- **Diverging**: a color scale with a meaningful midpoint.

## When and how to configure

- **Categorical color legend**: use it when each color stands for a separate item.
- **Sequential color legend**: use it when color encodes a continuous measure. Match the scale to the data:
  - Ordinal data → discrete steps (bins).
  - Interval or ratio data → a smooth gradient.
- **Diverging color legend**: use it for a continuous scale with a meaningful midpoint (e.g. "Neutral", 0%, 0°C). As with sequential, ordinal data uses bins and interval or ratio data uses a gradient.
- **Orientation**: horizontal or vertical. Match the legend's orientation to the chart whenever possible.
  - In a vertical sequential or diverging legend, the color bar runs top to bottom with labels on its right.
- **Position**: put the legend where it's easy to reference without covering data. Use the side for wide charts, and above or below when space is limited.
  - **Above**: best for 2–4 segments, and when the segments are central to the narrative.
  - **Side** (right or left): handles 2–8 segments and supports longer labels. Avoid it with viewport-width charts.
  - **Below**: best for many segments (8+) and keeps the chart prominent. Default to below when the context is unknown.
- **Title**:
  - Use a legend title when the categories need context beyond the chart title, or when the meaning of the encoding isn't obvious.
  - Skip it when the categories are self-explanatory or the chart title already explains them.
- **Size**: use S for dense visualizations, M for dashboards, and L for presentations or touch. Balance readability against available space.
- **Borders**: add thin borders between bins when the data marks have outlines, so the legend matches the visualization. Borders also improve separation for people with color vision deficiencies.

## Anatomy

- **Categorical legend**: legend title, then items made of a swatch and a legend label.
- **Sequential and diverging legends**: legend title, color scale and legend labels. The color scale is either a discrete color scale (bins) or a continuous color scale (gradient).

## Variants and options

**Categorical layouts**

- Inline horizontal row.
- Aligned multi-column grid.
- Single vertical column.
- Each layout comes with or without a title.

**Sequential**

- 12 bins, 4 bins, or a gradient.
- Each with or without a title, and with or without bin borders.

**Diverging**

- 15 bins running from one hue through a neutral gray midpoint to a contrasting hue.
- A bin variant and a continuous variant, each with or without borders.
- End labels plus a midpoint label, e.g. "Very unlikely / Neutral / Very likely".

**Other**

- Bin end caps: only the first and last bins are rounded on their outer side; inner bins are square.
- Label placement: labels sit under bin boundaries at regular value steps (e.g. 0, 30, 60, 90, 120).

## Sizing and layout

**Categorical item**

- Swatch: rounded square (`M -0.55 -1 h 1.1 a 0.45 0.45 0 0 1 0.45 0.45 v 1.1 a 0.45 0.45 0 0 1 -0.45 0.45 h -1.1 a 0.45 0.45 0 0 1 -0.45 -0.45 v -1.1 a 0.45 0.45 0 0 1 0.45 -0.45 z`), area 250px², width 16px.
- Label limit before truncation: 184px.

**Spacing**

- Legend padding: 8px.
- Between columns: 20px.
- Between rows: 8px.
- Title to first item: 8px.
- Legend above or below the chart (offset from the plot, margin): offset 24px, margin 48px.
- Legend left or right of the chart (offset from the plot, margin): offset 24px, margin 24px.

**Hover/selection pill**

- A rounded pill wraps the swatch and label (no token yet).

**Color bar (sequential/diverging)** (no tokens yet)

- Thickness and corner radius scale with legend size S, M and L; M is the default.
- Without borders, bins are separated by a small gap; with borders, each bin is outlined and the bins abut.
- Labels sit directly below the bar; the title sits above it.

## Typography

- Legend labels: 14px, `normal`.
- Legend title: 14px; weight has no token yet.
- Tooltip text (overflow and truncation): light text on a dark tooltip.

## Color

- Labels: `gray-800` (light `#292929`, dark `#DBDBDB`).
- Title: `gray-800` (light `#292929`, dark `#DBDBDB`).
- Hovered or focused label: `gray-900` (light `#131313`, dark `#F2F2F2`).
- Categorical swatch order: `categorical-100` (light `#5424DB`, dark `#99A1FF`), `categorical-200` (light `#D92361`, dark `#FF3377`), `categorical-300` (light `#E86A00`, dark `#B94900`), `categorical-400` (light `#5D89FF`, dark `#345BF8`), `categorical-500` (light `#9A47E2`, dark `#AD69E9`), `categorical-600` (light `#F24CB8`, dark `#C4278A`), `categorical-700` (light `#0BA286`, dark `#067A67`), `categorical-800` (light `#9C28AF`, dark `#E85BFD`), `categorical-900` (light `#036E45`, dark `#0EAF62`), `categorical-1000` (light `#52A119`, dark `#3C7A0F`), `categorical-1100` (light `#FF513D`, dark `#CD2E1D`), `categorical-1200` (light `#046691`, dark `#269FF4`), `categorical-1300` (light `#424242`, dark `#BEBEBE`), `categorical-1400` (light `#056B74`, dark `#0DA8B6`), `categorical-1500` (light `#C67E58`, dark `#A35834`), `categorical-1600` (light `#865500`, dark `#CB8D00`), `categorical-1700` (light `#274DEA`, dark `#6995FE`), `categorical-1800` (light `#056C5C`, dark `#0CAD8E`), `categorical-1900` (light `#FF94DB`, dark `#8F1261`), `categorical-2000` (light `#811B0E`, dark `#FFA79D`).
- Sequential and diverging palettes, bin borders, hover pill fill and tooltip background: no tokens yet.
- Focus ring: `blue-800` (light `#4B75FF`, dark `#4069FD`).

## States and interaction

**Hover**

- The hovered item gets a light gray pill and its label darkens.
- The chart highlights the matching data. Every other series fades to opacity 0.2.
- The other legend swatches are also de-emphasized.

**Focus**

- Same visual and chart response as hover.
- Adds a focus ring outside the pill.
- Focus must be distinct from the hover and selection states.

**Visibility toggle**

- Clicking an item shows or hides its data.
- A hidden item's swatch is replaced by an eye-slash icon.
- Hovering a hidden item shows an eye icon inside the hover pill.
- The legend state must always reflect what is visible.
- Sequence: hidden → hover (eye) → press → shown → hover dims the others → hidden again.

**Overflow**

- When dimension values are aggregated into one item (e.g. "All others"), hovering it shows a tooltip listing the hidden values, one per line.
- Legend description tooltips open after 350ms.

**Truncation**

- Avoid truncating labels.
- If you must, end with "…" and show the full name in a tooltip on hover, e.g. "Super Mario…" → "Super Mario Bros."

**Item states**

- Default, hover, hidden and selected. A selected swatch gets an outline; inactive items show a faded swatch.

## Labels and data formatting

- **Sequential and diverging labels**: label regular steps (e.g. 0, 30, 60, 90, 120) and add units on the last label ("12 in.", "$10", "+10°C").
- **Diverging labels**: may be semantic words (Extremely negative / Neutral / Extremely positive).
- **Gradient legends**: may use a single direction label (e.g. "Intensity →").
- **Sorting**: legend order should mirror the order of colors in the chart. When the chart has no inherent order (e.g. a line chart), use a meaningful one such as last value or average.
- **Wrapping**: when space runs out, wrap the legend so every value is shown. An aligned grid is ideal; inline wrapping supports long labels and unpredictable item counts.
- **Uneven bins**: if a ratio scale is broken into uneven bins, the legend must show the unevenness through bin widths and spacing, not just through labels.

## Accessibility

- Provide a clear keyboard focus indicator that differs from hover and selection, and make the chart respond to focus as it does to hover.
- Borders around bins help people with color vision deficiencies tell adjacent colors apart.
- Truncated labels must expose their full text in a tooltip.

## Do / Don't

- Do wrap items into an aligned grid with consistent columns. Don't use a ragged inline wrap when a grid fits.
- Do order legend items to match the chart's stacking order (Windows, macOS, Other). Don't use an arbitrary order (macOS, Other, Windows).
- Do size bins in proportion to uneven ranges (age 0/20/25/40/55/75). Don't draw equal-width bins for unequal ranges.
- Do avoid truncation. If you truncate, add a tooltip with the full name.
