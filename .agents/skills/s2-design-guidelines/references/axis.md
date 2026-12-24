# Axis — Spectrum 2 design guidelines

*Auto-generated from `packages/mcp/guidelines/axis.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

## Overview

Axes define the scales that data is plotted against. They position values so people can read and compare them. An axis is a shared component used by Cartesian charts such as bar, line and scatter. Polar charts such as pie and donut position data by angle and distance, so they don't draw Cartesian axes.

## When and how to configure

Choose the axis setup from the scale type of the data.

- **Categorical** (unordered values, e.g. traffic source Organic / Paid / Social): always show every label. Don't use ticks or gridlines.
- **Ordinal** (ordered values with uneven spacing, e.g. lead score Cold / Warm / Hot): you may drop some labels. Don't use ticks or gridlines.
- **Interval** (continuous values where zero is just another value, e.g. NPS −100 to +100, or times of day): show 3–5 labels depending on screen size. Use ticks or gridlines, not both.
- **Ratio** (zero means none, e.g. click-through rate 0%–100%): same as interval, but always draw a reference gridline at zero.
- **Time**: always on the x-axis, flowing left to right in LTR languages. You don't need to label every tick.
  - Use ticks when the data interval matches the scale (e.g. weekly data on a weekly scale).
  - When the data is finer than the scale (e.g. weekly data grouped by quarter), gridlines can help but aren't required.
- **Axis side**:
  - The leading y-axis (left in LTR) is the default and keeps category and metric labels easy to scan.
  - A trailing (right) y-axis is useful for time-based charts because it puts labels next to the most recent data.
  - Both sides are supported, including RTL layouts.
- **Bounds**:
  - You may crop the metric axis (non-zero minimum, or a max below 100%) for line and scatter charts to show small variations.
  - Never crop a bar chart's axis; bars always need a true zero.
- **Axis title**: include one by default, except:
  - Time axes don't need a title.
  - Skip the axis title when the chart title already defines the metric.

## Anatomy

- **Grid line**: a line across the plot at each value.
- **Reference grid line**: the emphasized line at zero, or at the baseline.
- **Axis label / tick label**: the value text.
- **Tick**: a short mark at a value on the axis.
- **Superlabel**: the second line under time labels, e.g. month or year ("Jan", "2025").
- **Axis title** (x-axis title, y-axis title): names the unit or metric.

## Variants and options

- **Ticks vs gridlines**:
  - Tick variant: short ticks under the x labels, or beside the y labels. There's no full-height grid.
  - Gridline variant: full-length gridlines plus a reference line at zero.
- **Y-axis label placement**:
  - Labels beside the gridline, on the left or the right axis.
  - Labels sitting above the gridline, at the start or the end of the line.
- **X-axis label alignment**:
  - Centered under the tick (default).
  - Start-aligned or end-aligned beside a long "boundary" tick.
  - Band labels centered between two ticks.
- **Time-axis granularities**: days, weeks, months, quarters and years.
  - Ticks for skipped labels stay in place when labels are thinned.
  - A superlabel is shown only at the first tick and at each boundary (new month or year).
- **Week labels**: use the short form "Wk 0" when dense and the long form "Week 0" when sparse.
- **Diverging axes**: a symmetric ±range with the reference line at 0, e.g. ±10% or −100% to +100%.

## Sizing and layout

**Ticks and lines**

- Tick length: 8px; tick width: 1px.
- Long boundary ticks beside start- or end-aligned labels are twice the normal tick length (no token yet).
- Axis baseline width: 1px.

**X-axis labels**

- Centered on the tick, below the end of the tick or gridline.
- Superlabels sit on a second line below the label.
- Start-aligned labels start just after the boundary tick; end-aligned labels end just before it (no token yet).

**Axis titles**

- Gap between labels and title: 16px.
- X-axis title: centered on the axis, below the labels.
- Left y-axis title: rotated −90° (reads bottom to top), vertically centered on the plot.
- Right y-axis title: rotated +90° (reads top to bottom), vertically centered on the plot.

**Y-axis labels**

- Gap between labels and the gridline or tick: 8px.
- Left axis: right-aligned, vertically centered on the line.
- Right axis: left-aligned, vertically centered on the line.
- Labels-above variant: the label sits just above the gridline (no token yet).
- Y ticks are horizontal.

## Typography

- Axis and tick labels: 14px, `normal`.
- Axis titles: 14px, `normal`.
- Superlabels: same size as axis labels; weight has no token yet.

## Color

- Labels: `gray-700` (light `#505050`, dark `#AFAFAF`).
- Titles: `gray-700` (light `#505050`, dark `#AFAFAF`).
- Ticks: `gray-300` (light `#DADADA`, dark `#393939`).
- Gridlines: `gray-300` (light `#DADADA`, dark `#393939`).
- Reference/zero line and axis baseline: `gray-800` (light `#292929`, dark `#DBDBDB`).

## States and interaction

Axes are interactive. Hovering or focusing a label reveals values, and clicking a label selects that category or interval. Interactive axis-label states have no tokens yet.

**Hover**

- The hovered label darkens to `gray-800` (light `#292929`, dark `#DBDBDB`); other labels, ticks and gridlines dim to `gray-200` (light `#E1E1E1`, dark `#323232`).
- A crosshair is drawn at the hovered value.
- The data point shows a dot inside a ring in the series color.
- The value label (e.g. "43.2M") is drawn in the series color on a background-colored halo.

**Focus**

- A `blue-800` (light `#4B75FF`, dark `#4069FD`) focus ring surrounds the label pill.

**Click / select**

- The label becomes a dark pill with light text.
- An action bar opens below the label with a grip and icons: note, comment, info and more.

**Overflow label ("Other")**

- On hover, the "Other" label gets a light gray background and an "Expand" tooltip appears.
- The other bars dim.

**Truncated label**

- On hover or focus, a tooltip shows the full text. The other bars and their labels dim.

## Labels and data formatting

**Label thinning**

- Labels must never overlap. React Spectrum Charts thins them automatically.
- When space is tight, skip labels, but keep ticks or gridlines at the skipped positions.

**Intervals**

- Use friendly, round intervals, e.g. 0, 7, 14, 21, 28 for days rather than every day.
- Thinning steps:
  - Days 1–30: every day → every 2nd → weekly.
  - Months: every month → every 2nd → quarterly.
  - Integers: every 1 → every 2 → every 3.

**Number abbreviation**

- Use K, M and B for thousands, millions and billions: capitalized, no punctuation, e.g. "71M".
- Large round numbers may be spelled out ("4 thousand", "2.5 million").
- Localize abbreviations.

**Signs**

- Diverging axes show explicit signs: "+50%", "−50%", "+100".

**Time labels**

- Show the year or month as a superlabel only at the first tick and where the period changes.
- Day numbers repeat within each month.
- Time-of-day example: "12:00 AM", "3:00", "6:00", ….

**Long category labels**

- Prefer wrapping them onto multiple lines.
- If space is tight, truncate with an ellipsis and show the full text in a tooltip on hover or focus.
- Ideally, adjust the layout so labels stay clear.

**Overflow (categorical)**

- Don't drop categories. Add an aggregate label (e.g. "Other") covering the sum, count or average of the remaining items.
- That label behaves like a link: it expands the chart or navigates to a dedicated view.

## Accessibility

- Axis labels are keyboard-focusable, and focus uses a visible blue focus ring.
- Truncated labels show their full text on focus as well as hover.
- Both left and right y-axes are supported, including RTL layouts, which mirror the chart.

## Do / Don't

- Do use friendly intervals (0, 7, 14…). Don't label every value so densely that labels crowd together, e.g. "202122232425…".
- Do put time on the x-axis. Don't put dates on the y-axis, and don't map time to color, size or angle.
- Do put long categories on the y-axis as a horizontal bar chart. Don't rotate x labels diagonally, because it also suggests a time series.
- Do wrap long labels. Truncating with an ellipsis plus a tooltip is a caution, not a default.
- Do abbreviate: "100K", "50K", "25K". Don't write "100,000K", "50.000K" or "25,000".
- Do aggregate overflow into "Other". Don't silently drop categories.
- Do crop line and scatter axes when it helps. Don't crop bar axes.
