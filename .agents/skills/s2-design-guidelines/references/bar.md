# Bar — Spectrum 2 design guidelines

*Auto-generated from `packages/mcp/guidelines/bar.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

## Overview

Bar charts compare totals, proportions, and differences across categories, within periods, and over
time. Bars carry more visual weight than lines, so they suit magnitudes, totals, and accumulation
trends.

## When to use / when not to use

- Use a standard horizontal bar for categorical data. It is the most approachable variant.
- Use vertical bars to compare a small number of categories, and only when labels fit cleanly on the
  x-axis. Readers can mistake vertical bars for a time series.
- Use vertical bars for one data set over time. Don't use horizontal bars for time, because time
  flows horizontally for LTR readers.
- Use stacked bars when the overall total matters more than comparing the individual parts.
- Use dodged (side-by-side) bars when comparing segments within a category matters more than the
  total.
- Dodged trends make trends across a category hard to read. With many intervals or several series,
  prefer a line chart or small multiples.
- Histograms look similar but are a different chart. Histograms show distributions; bar charts
  compare dimension values.

## Anatomy

- **Chart title**: top-left, for example "Metric by category".
- **Horizontal bar / vertical bar**: the data mark.
- **Category label**: category tick label on the category axis.
- **Y-axis title**: rotated, for example "Category" (horizontal chart) or "Metric" (vertical chart).
- **Reference gridline (baseline)**: solid line at zero, drawn darker than the gridlines.
- **Gridline**: light lines at value ticks.
- **Value axis**: the metric scale.
- **Axis value label**: tick labels on the value axis.
- **X-axis title**: below the axis, for example "Metric" or "Category or intervals".
- **Category or time axis / x-axis label**: category ticks on a vertical bar chart.

## Variants and options

- **Horizontal bars**: categories on the y-axis, metric on the x-axis. The scale always starts at zero.
- **Vertical bars**: a small number of categories. Long labels wrap onto two lines.
- **Vertical bar time series**: one series over time. Highlighted periods use a color and the other
  bars are gray.
- **Stacked categories**: a horizontal stack per category, with a legend above the plot.
- **100% stacked categories**: totals normalized to 100%. Value labels are recommended.
- **Stacked ordinals**: ordered segments use a sequential color scale and a gradient-swatch legend
  with a bold title.
- **100% stacked ordinals**: ordinal segments normalized to 100%, with value labels.
- **Stacked series**: vertical stacks over time.
- **Dodged categories**: side-by-side bars per category, horizontal or vertical.
- **Dodged trends**: vertical dodged bars per time interval.
- **Multiple bar series (small multiples / faceted / trellis)**: one panel per series sharing a value
  axis. Each panel has a title with a rule under it, and the panels have square corners.
- **Diverging bars**: values above and below a reference line, with positive bars in green and
  negative bars in red. Diverging bars can be standard, dodged, stacked, or faceted.
- **Diverging stacked horizontal bars**: survey or Likert results on a diverging palette, with a
  Negative→Positive gradient legend.
- **Diverging stacked vertical (cohorts)**: positive stack above zero and negative stack below zero.
- Grouped bars support 1–6 series per category. As the series count grows, each bar gets thinner and
  the group keeps the same overall width. Stacks support 2–6 segments.

## Sizing and layout

- **Bar thickness**: don't make bars too skinny. Keep gaps smaller than the bars.
- **Gap between bars**: ¼ to ½ of the bar thickness.
- **Gap within groups (dodged)**: ¼ to ⅓ of a bar's width.
- **Gap between groups**: ½ to 1× a bar's width. Add a little more if it feels cramped.
- **Stack spacers**: a thin solid background-color spacer between stacked segments (no token yet).
- **Corner radius**: only the end away from the baseline is rounded (no token yet). A positive
  horizontal bar is rounded on the right, a negative bar on the left, and a vertical bar on top. In a
  stack, only the outer end of the last segment is rounded. Inner segment edges and the baseline end
  stay square.
- **Value axis placement**: on vertical bar charts the value axis and its rotated title sit on the
  right of the plot. On horizontal charts the value axis is at the bottom, with the x-axis title
  centered below it.
- **Legend placement**: above the plot, left-aligned, for stacked and dodged charts. Right or below
  is also allowed for dodged charts.
- Bars sit flush against the baseline.

## Typography

- Chart title is bold and larger than the other text: 24px, 700.
- Axis labels and axis titles are regular weight and smaller: 14px,
  `normal`, 14px, `normal`.
- Value (data) labels are bold: 12px, `bold`.
- The year sub-label under the first time tick is regular, and the year at a year boundary is bold.
- The ordinal legend title is bold.

## Color

- **Default**: a standard bar chart uses one color (`categorical-100` (light `#5424DB`, dark `#99A1FF`)). Color is not a default encoding.
- **Single data set**: pick one color from the categorical colors.
- **Dodged or segmented categories with no natural order**: cycle through the categorical colors in
  order (`categorical-100` (light `#5424DB`, dark `#99A1FF`), `categorical-200` (light `#D92361`, dark `#FF3377`), `categorical-300` (light `#E86A00`, dark `#B94900`), `categorical-400` (light `#5D89FF`, dark `#345BF8`), `categorical-500` (light `#9A47E2`, dark `#AD69E9`), `categorical-600` (light `#F24CB8`, dark `#C4278A`), `categorical-700` (light `#0BA286`, dark `#067A67`), `categorical-800` (light `#9C28AF`, dark `#E85BFD`), `categorical-900` (light `#036E45`, dark `#0EAF62`), `categorical-1000` (light `#52A119`, dark `#3C7A0F`), `categorical-1100` (light `#FF513D`, dark `#CD2E1D`), `categorical-1200` (light `#046691`, dark `#269FF4`), `categorical-1300` (light `#424242`, dark `#BEBEBE`), `categorical-1400` (light `#056B74`, dark `#0DA8B6`), `categorical-1500` (light `#C67E58`, dark `#A35834`), `categorical-1600` (light `#865500`, dark `#CB8D00`), `categorical-1700` (light `#274DEA`, dark `#6995FE`), `categorical-1800` (light `#056C5C`, dark `#0CAD8E`), `categorical-1900` (light `#FF94DB`, dark `#8F1261`), `categorical-2000` (light `#811B0E`, dark `#FFA79D`)).
- **Ordinal, interval, or ratio data**: use sequential or diverging colors.
- **Diverging**: green for positive, red for negative.
- **De-emphasis**: non-highlighted bars use a neutral gray (no token yet).
- **Hover fade**: non-hovered bars fade to a light tint of their own hue (opacity 0.2),
  and their category labels fade too.
- **Value-label color**: labels outside a bar use the bar's color. Labels inside a bar are white. On
  light fills such as yellow and light orange the inside labels are dark.
- **Diverging label color**: green labels for positive values and red labels for negative values when
  they sit outside the bar.

## States and interaction

- **Hover**: hovering a category, interval, or its axis label fades the other bars and their labels.
  The hovered value and dimension are highlighted, either as a value label (bold, in the bar color, with
  a thin leader line to the pointer) or in a tooltip. The tooltip shows the category, a bold value
  line, and a secondary line (e.g. share of total).
- **Selection**: users can click bars and their containers. The selected bar gets a dark border with a
  gap (no token yet). Its value is shown, and an action bar appears below the chart (a primary action,
  an icon button, and a "…" more button). The other bars stay faded.
- **Focus**: keyboard navigation is supported. The focused bar gets a blue border (focus ring) with a
  gap (no token yet).
- **Overflow**: when there are more categories than fit, don't drop them. Add an aggregate item (sum,
  count, or average of the rest), such as "Other". Its label acts as a button or link that expands the
  chart or opens a dedicated view.

## Labels and data formatting

- **Direct labels** reduce cognitive load and often make an axis unnecessary. Label positions are
  **start**, **middle**, **end inside**, and **end outside**. Choose the position that reads clearest
  at a glance.
- Mixed placement is allowed. Long bars get end-inside labels and short bars get end-outside labels in
  the bar color.
- Vertical bars put labels above the bar (outside) or at the inside top.
- In diverging bars, the category label sits on the opposite side of the baseline from the bar:
  positive bars have labels on the left (horizontal), negative bars on the right.
- Value formats: compact (10K, 50.1K, 10.0M), percent (13.1%), signed deltas (+9.8%, −2.5K), and
  grouped integers (61,832).
- Time axes: month abbreviations or single initials when space is tight. The year appears under the
  first tick. Quarters can be shown as Q1–Q4 or "Quarter 1".
- Long category labels wrap to two lines on vertical bars. Don't truncate them.
- **Sorting**: sort categories by a metric (almost always). Give viewers sorting controls whenever
  possible.

## Accessibility

- Keyboard navigation, with a blue focus border on the focused bar.
- Background-color spacers between stacked segments improve contrast for all users, especially
  those with limited vision.
- Horizontal orientation keeps category labels oriented like running text.

## Do / Don't

- Do put categories on the y-axis and run bars left to right. Don't use vertical bars that force
  truncated labels.
- Do use a single color for a standard bar chart. Don't color each category differently without a reason.
- Do use categorical colors for unordered segments and sequential colors for ordered segments.
- Do use rounded corners for a softer look on reasonably thick bars. Don't round narrow bars (as in
  dense dodged vertical bars), because it distorts the data. Use squared-off ends for precise
  representation.
- Do sort categories by metric. Don't leave categories in an arbitrary order.
- Do separate stacked segments with background spacers. Don't butt segments together.
- Do keep gaps smaller than the bars.
- Don't hide overflow categories. Aggregate them into an expandable "Other" item.
