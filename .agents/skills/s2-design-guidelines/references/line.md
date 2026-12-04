# Line — Spectrum 2 design guidelines

*Auto-generated from `packages/mcp/guidelines/line.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

## Overview
A line chart shows how values change over time or across another meaningful ordered sequence, revealing trends, patterns and relationships.

## When to use / when not to use
- Use a line chart to track change and compare trends. Use an area chart for volume, part-to-whole or overall magnitude.
- Use it for time comparisons such as year-over-year or month-over-month.
- Keep a single chart to at most 6 lines. With more than 6, use small multiples (trellis), or highlight the key series and fade the rest.

## Anatomy
- Chart title
- Standard grid line
- Line
- Reference grid line: the darker baseline at 0
- Y-axis label: tick values
- Direct label: series name at the end of the line
- Y-axis title: rotated, e.g. "Monthly visits"
- Tick
- X-axis label: e.g. month names
- X-axis superlabel: the year, shown under the first label and where the year changes

The legend appears above the plot and uses rounded-square swatches (`M -0.55 -1 h 1.1 a 0.45 0.45 0 0 1 0.45 0.45 v 1.1 a 0.45 0.45 0 0 1 -0.45 0.45 h -1.1 a 0.45 0.45 0 0 1 -0.45 -0.45 v -1.1 a 0.45 0.45 0 0 1 0.45 -0.45 z`).

## Variants and options
- **Single series**
  - Don't add a legend; name the data in the title or axis.
  - Annotate key shifts.
  - A subtle gradient area under the line can add emphasis when the chart is a focal point.
  - Patterns: end value label on a hollow point; a numeric-x curve with x and y titles; text annotations with arrows pointing at hollow points; a forecast shown as a dotted line after a vertical "Forecast" divider; a Target line; a trendline with an end value label.
- **Multiple series**
  - Use at most 6 lines.
  - Options: direct labels at line ends; highlighting key series with "Other" series in light gray; a legend; YoY comparison with a solid current line and a dashed gray past line.
- **Sparkline**
  - No axes and no precise values; meant for a quick visual read.
  - Fits in tables and grids.
  - The end point is a hollow circle with the value to its right. The hollow end point appears only when the value label is shown.
  - A subtle gradient fill can convey magnitude.
  - Variants: plain categorical color; green (positive) and red (negative) KPI sparklines; a gray average reference line labelled "vs. avg."; a dark target line with triangle end caps.
- **Small multiples (trellis)**
  - Use for more than 6 lines.
  - Panels share one y scale and each panel has a bold column header (the series name).
  - y-axis ticks and title appear once.
  - x labels (start/end) appear once.
  - A "One chart / Trellis" segmented toggle can switch between the overlaid and trellis views.

## Sizing and layout
- **Line weight** scales with chart size: large charts (presentation, storytelling) are heaviest, small charts (sparkline, mini-viz) lightest. Stroke width by chart size: S 1.5px, M 2px, L 2.5px. A chart is M or L once its width reaches: M 400px, L 800px; narrower charts are S.
- **Gradient fill**
  - Starts at the peak of the line and extends a short distance below the x-axis, which is typically at zero (no token yet).
  - It must not stop partway down the plot.
- **Reference lines**
  - Show only one at a time.
  - The primary reference line (target/goal) is thicker and has triangle end caps: stroke width by reference line size XS 1px, S 1.5px, M 1.5px, L 2.5px; start cap SVG paths XS `M3.15 -0.34641C3.41667 -0.19245 3.41667 0.19245 3.15 0.34641L0.6 1.81866C0.333334 1.97262 -1.87092e-07 1.78017 -1.73632e-07 1.47225L-4.49247e-08 -1.47224C-3.14651e-08 -1.78016 0.333333 -1.97261 0.6 -1.81865L3.15 -0.34641Z`, S `M5.1 -0.51962C5.5 -0.28868 5.5 0.28867 5.1 0.51961L0.899999 2.94449C0.5 3.17543 -3.01029e-07 2.88675 -2.8084e-07 2.42487L-6.8851e-08 -2.42487C-4.86616e-08 -2.88675 0.5 -3.17543 0.9 -2.94449L5.1 -0.51962Z`, M `M5.1 -0.51962C5.5 -0.28868 5.5 0.28867 5.1 0.51961L0.899999 2.94449C0.5 3.17543 -3.01029e-07 2.88675 -2.8084e-07 2.42487L-6.8851e-08 -2.42487C-4.86616e-08 -2.88675 0.5 -3.17543 0.9 -2.94449L5.1 -0.51962Z`, L `M6.3 -0.69283C6.83333 -0.38491 6.83333 0.38490 6.3 0.69282L1.2 3.63730C0.666667 3.94522 -3.74184e-07 3.56032 -3.47265e-07 2.94448L-8.98494e-08 -2.94449C-6.29301e-08 -3.56033 0.666666 -3.94523 1.2 -3.63731L6.3 -0.69283Z`; end cap SVG paths XS `M0.19961 -0.34641C-0.067057 -0.19245 -0.0670574 0.19245 0.199609 0.34641L2.74961 1.81866C3.01628 1.97262 3.34961 1.78017 3.34961 1.47225L3.34961 -1.47224C3.34961 -1.78016 3.01628 -1.97261 2.74961 -1.81865L0.19961 -0.34641Z`, S `M0.30039 -0.51962C-0.0996097 -0.28868 -0.0996091 0.28867 0.300391 0.51961L4.50039 2.94449C4.90039 3.17543 5.40039 2.88675 5.40039 2.42487L5.40039 -2.42487C5.40039 -2.88675 4.90039 -3.17543 4.50039 -2.94449L0.30039 -0.51962Z`, M `M0.30039 -0.51962C-0.0996097 -0.28868 -0.0996091 0.28867 0.300391 0.51961L4.50039 2.94449C4.90039 3.17543 5.40039 2.88675 5.40039 2.42487L5.40039 -2.42487C5.40039 -2.88675 4.90039 -3.17543 4.50039 -2.94449L0.30039 -0.51962Z`, L `M0.400196 -0.69283C-0.133137 -0.38491 -0.133138 0.38490 0.400195 0.69282L5.50019 3.63730C6.03353 3.94522 6.7002 3.56032 6.7002 2.94448L6.7002 -2.94449C6.7002 -3.56033 6.03353 -3.94523 5.5002 -3.63731L0.400196 -0.69283Z`.
  - The secondary reference line (trendline, average) is thin and uncapped: 1px.
  - A reference line may carry a bold label at its right end below the line, offset by 9px.
- **Line styles:** limit a chart to 2–3 (solid, dashed, dotted).
- **Point marks:** hollow rings sized to the chart: S 36px², M 64px², L 100px² (symbol area by chart size). Each has series-color, faded, dark and focused versions.
- **Point mark shapes:** use for at most 3–4 series.
- **Label placement**
  - Value labels may sit at 8 positions around the point: left, right, top, bottom, and the four corners. Offset from the point: 3px.
  - Categorical labels: allowed placements are top-left, top, top-right, bottom-left, bottom and bottom-right of the line start or end. "Right" is allowed only when the y-axis labels are on the left.
  - Keep co-located labels apart by S 9px, M 12px, L 15px (by chart size).

## Typography
- Categorical labels (words) and value labels (numbers) are bold: 700.
- Label size scales with chart size and complements the line weight, by chart size: S 14px, M 16px, L 18px.
- Direct labels and value labels use the series color.
- De-emphasized series use a faded label.
- Trellis panel headers and the "Target" reference label are bold, in dark text.
- When hovering, the x-axis label under the crosshair turns bold, along with its year superlabel.

## Color
- **Categorical palette order:** `categorical-100` (light `#5424DB`, dark `#99A1FF`), `categorical-200` (light `#D92361`, dark `#FF3377`), `categorical-300` (light `#E86A00`, dark `#B94900`), `categorical-400` (light `#5D89FF`, dark `#345BF8`), `categorical-500` (light `#9A47E2`, dark `#AD69E9`), `categorical-600` (light `#F24CB8`, dark `#C4278A`), `categorical-700` (light `#0BA286`, dark `#067A67`), `categorical-800` (light `#9C28AF`, dark `#E85BFD`), `categorical-900` (light `#036E45`, dark `#0EAF62`), `categorical-1000` (light `#52A119`, dark `#3C7A0F`), `categorical-1100` (light `#FF513D`, dark `#CD2E1D`), `categorical-1200` (light `#046691`, dark `#269FF4`), `categorical-1300` (light `#424242`, dark `#BEBEBE`), `categorical-1400` (light `#056B74`, dark `#0DA8B6`), `categorical-1500` (light `#C67E58`, dark `#A35834`), `categorical-1600` (light `#865500`, dark `#CB8D00`), `categorical-1700` (light `#274DEA`, dark `#6995FE`), `categorical-1800` (light `#056C5C`, dark `#0CAD8E`), `categorical-1900` (light `#FF94DB`, dark `#8F1261`), `categorical-2000` (light `#811B0E`, dark `#FFA79D`).
- **Faded set:** each color has a faded version for de-emphasized series, in solid, dashed and dotted styles: opacity 0.2.
- **Palette choice:** use categorical palettes for categorical data and sequential palettes only for ordered or continuous data.
- **Time comparison:** single-series past data is gray. In multi-series charts, the solid and dashed lines of a series share its color.
- **"Other" series** in highlight mode are light gray (no token yet).
- **Semantic sparkline colors:** green for positive and red for negative. The average reference line is gray; color by reference line size: XS `gray-600` (light `#717171`, dark `#8A8A8A`), S `gray-800` (light `#292929`, dark `#DBDBDB`), M `gray-800` (light `#292929`, dark `#DBDBDB`), L `gray-800` (light `#292929`, dark `#DBDBDB`).
- **Reference lines** (target, trendline) are black or dark gray.
- **Hover crosshair:** a dark vertical rule (no token yet).
- **Gradient fill:** the series color fading to transparent toward the baseline.
- **Avoid gradients on lines:**
  - No decorative gradient strokes.
  - No gradient fill on multi-series charts or under a dashed comparison.
  - A meaningful sequential gradient mapped to the value axis is acceptable in some cases.

## States and interaction
- **Hover on a single point**
  - The hovered line thickens (no token yet) and a hollow dot appears on the point; its outline width by chart size is S 2px, M 2.5px, L 3px.
  - The value appears as a bold label in the series color.
  - A vertical crosshair rule appears.
  - The matching x label (and year) is bolded while the other axis labels fade.
  - Other series and their legend entries fade to opacity 0.2.
  - Alternative: a tooltip with the series name, a bold value plus context and a comparison line. Use it when the value alone isn't enough.
- **Hover on the plot area (x position)**
  - Every series gets a hollow point and a value label in its own color at that x, and each line thickens slightly.
  - Series are not faded. The x label is bolded and the other x labels fade.
  - Alternative: a combined tooltip showing the date, a bold total, and one row per series: color swatch, bold value, name.
- **Hover on small multiples**
  - Cross-facet highlighting: the same x gets a vertical rule in every panel.
  - Each facet shows a direct value label and a bold x label. No tooltip.
- **Selection**
  - Clicking a point shows its value and an action bar ("Annotate", "Comment", info icon, "…" more).
  - Other series fade and the crosshair stays visible.
- **Keyboard focus:** the chart is navigable by keyboard. A blue focus ring appears around the focused point (no token yet).
- **Null values**
  - Show a gap in the line; never plot null as zero.
  - No point appears or responds on hover, focus or selection.
  - Estimated values may be drawn with a dotted line and labelled clearly, e.g. "720k (estimated)".
  - If an entire series is missing, draw no line (not a flat zero line). Remove it from the legend and explain in another way, e.g. a toast: "There are no data available for IE11. Learn more."

## Labels and data formatting
- **Direct labels**
  - Prefer them over a legend when there are only a few lines.
  - Place them near the start or end of the line; end placement is recommended.
  - Use one placement style per chart.
- **Many lines:** stack labels in order, label only the important lines, fall back to a legend, or label on interaction.
- **Value labels**
  - Place just left or right of the point mark, on the side with more space.
  - Never cover the data point, get clipped, or overlap the y-axis or each other.
  - With many lines, show only the important values or use tooltips.
- **Number formats** are abbreviated: "8.2M", "720k", "10M", "5K".
- **Reference line label:** bold "Target" (or "Target: 8M") placed below the line at its right end.

## Accessibility
- Don't rely on color alone. Use direct labels; they also help users with color vision deficiencies.
- When color isn't enough and direct labels aren't possible, give each line a different but consistent point shape (circle, square, triangle) and show those shapes in the legend.
  - Limit shapes to 3–4 series.
  - Consider offering them as an optional "Add shapes" setting.
- Don't use line style (solid/dotted/dashed) to encode categories.

## Do / Don't
- **Line color**
  - Do: solid, distinct colors.
  - Don't: decorative gradient strokes on one or many lines.
- **Gradient fill**
  - Do: gradient area fill for a single series, with or without a Target line.
  - Don't: gradient fill under multi-series lines or a dashed comparison line.
- **Gradient extent**
  - Do: from the peak to just below the x-axis.
  - Don't: end the gradient partway down.
- **Categorical palette**
  - Do: categorical colors for categories.
  - Don't: sequential colors for categories.
- **Ordered bins**
  - Do: a sequential legend for ordered bins.
  - Don't: categorical colors for ordered bins.
- **Smoothing**
  - Do: sharp lines with round stroke joins.
  - Don't: smoothing for looks.
  - Monotone interpolation is supported; use it with care, only when the meaning stays clear.
- **Line style**
  - Do: solid current vs. dashed gray past.
  - Don't: solid/dotted/dashed in one color to tell categories apart.
- **Point marks**
  - Do: none by default. Show them for broken, sparse or unevenly spaced data, sized to the chart with thin outlines.
  - Don't: points that are too large or too dense.
- **Shapes**
  - Do: shapes for 3 series, shown in the legend, or behind an "Add shapes" toggle.
  - Don't: shapes without a legend, or shapes on 6 series.
- **Categorical label placement**
  - Do: at the line end, clear of the line.
  - Don't: covering the point mark, overlapping the y-axis, hanging awkwardly on the left, or colliding with the line.
- **Value label placement**
  - Do: beside the point on the open side.
  - Don't: covering the point, cut off, over the y-axis, or overlapping other labels.
