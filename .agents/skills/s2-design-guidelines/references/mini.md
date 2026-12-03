# Mini visualizations

*Auto-generated from `packages/mcp/guidelines/mini.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

Mini visualizations are not a separate chart type. They are small, low-detail versions of existing charts: line (including area and sparkline), bar, and donut, and use those charts' tokens.

## Overview

- Mini visualizations are small data visualizations for compact spaces such as rail cards, insights, tooltips, and sparklines. They often preview a more detailed analysis of a larger dataset.
- They sit at the low end of both **detail** (axes, labels, legends and other framing) and **density** (amount of data). The goal is quick clarity, not exhaustive analysis.
- Five principles:
  1. Keep it simple.
  2. Stay focused.
  3. Support the bigger picture.
  4. Cues, not clutter.
  5. Make it meaningful.

## When to use / when not to use

- Use chart types that work at small sizes: lines, bars, donuts, and sparklines. Keep them light and low-density.
- Use them as a preview or "doorway", not a destination or a replacement for in-depth analysis. Link out, or make the visualization clickable to open the full-size view.
- Use them to back up written insights; text and visual should reinforce each other.
- Each mini visualization should do one job: answer one question, show one trend, or deliver one key insight.
- Don't use them for precise measurement. They show patterns and direction, not exact values.

## Anatomy

Container cards include:
- **Title**: a bold, short insight-style title at the top of the card (for example, "Users from email retain at 3x the rate of those from other channels"). Sparklines have no title.
- **Legend** (optional, discouraged): a row of square swatches with labels below the title. Avoid it in insight cards and tooltips.
- **Plot**: a line, area, bar, or donut mark.
- **Axes** (sparse): usually only the min and max ticks. The value axis is on the **right**. The time axis shows only the first and last labels, with the year on a second line.
- **Gridlines**: few horizontal gridlines (top, middle, and baseline).
- **Direct labels**: series names or values at the line end or on or next to bars.
- **Annotations**: reference/target lines with a "Target" label, a "Forecast" divider with a dotted projection, and an anomaly point marker.
- **Donut center metric**: a big number with a label below it.
- **Context badge** (insight cards): a pill with an icon and a category such as "Top opportunity", "Anomaly detected", "High potential", "Trending now", "At risk", "Target audience", "Boost performance", "Top performer", or "Underperformer", followed by body text.
- **Affordances**: an expand icon in the card's top-right corner, or an "Open in Adobe Analytics" button below the card.

## Variants and options

By **context**, ordered from least to most detail and density: Sparkline → Insights & suggestions / Tooltip / Rail cards → full analysis view (full visualization).
- **Rail cards**: cards in a side rail (panel), usually supporting AI responses. Use light framing. Line charts may keep sparse axis labels to show the data range. Bars may need no axis at all. Omit legends where possible.
- **Insights & suggestions**: embedded in insight cards on home or dashboards and paired with text. Use even less framing than rail cards and generally no legend. Use color or direct labels to emphasize the point, with one or two metrics or trends.
- **Tooltip**: a mini visualization shown on hover or click over a main chart (for example, a line trend over a hovered bar, a bar breakdown at a hovered line point, or a donut breakdown over a hovered bar). Use minimal axes, **no legend**, and one secondary dataset, trend, or comparison.
- **Sparkline**: the most minimal form. It has no axes, labels, titles, or interaction. It sits in tables or next to key metrics (big numbers), so always pair it with context. It can be a tiny line or area, bar, bullet, or donut.
  - The line sparkline has a horizontal reference line and a gradient area fill. The line and fill are colored by status (green, orange, red). See the line chart guidelines for sparkline details.
  - Bullet/progress sparklines in table cells show a colored bar on a gray track with a vertical tick for the target, followed by a ±% label.

By **mark**:
- **Line** maps to the S2 `Line` chart:
  - single line with an end-point label;
  - multiple lines with direct end labels instead of a legend;
  - one or two highlighted series with the others in gray;
  - area fill with a forecast divider and dotted projection;
  - trend/regression line;
  - target reference line with arrowheads and a "Target" label;
  - a ±% axis centered at 0%;
  - year-over-year comparison (solid line for the current year, dashed for the previous year, with a line-style legend);
  - retention curves;
  - an anomaly point marker.
- **Bar** maps to the S2 `Bar` chart:
  - horizontal or vertical bars;
  - labels above bars, or values inside or next to bars;
  - one highlighted bar with the others in gray;
  - grouped (dodged) bars;
  - stacked bars;
  - 100% stacked bars;
  - diverging positive/negative bars (green and red);
  - lightly tinted bars with one highlighted bar in a tooltip host chart.
- **Donut** maps to the S2 `Donut` chart:
  - single-value progress donut (value in color, remainder in gray);
  - donut with a target marker;
  - comparison donut with a "Last week" marker;
  - multi-segment donut with direct labels or a legend;
  - half-donut (gauge);
  - diverging Likert half-donut;
  - small multiples of donuts or half-donuts.

## Sizing and layout

- Cards have rounded corners, a white fill, and a subtle border or shadow. Insight cards have a context badge pill at the top left.
- Value axis labels are on the right side of line and vertical-bar minis.
- Small multiples are laid out as a 2×2 grid of donuts or half-donuts.

## Typography

- Titles are bold and wrap to two or three lines.
- Axis and legend labels are regular weight and small.
- Direct value labels are bold and use the series color, or white when inside a bar.
- Donut center metrics are bold and large, with a smaller label beneath.

## Color

- **Categorical order** follows the standard categorical palette.
- **Highlight vs. de-emphasis**: highlight the key item and show the rest in neutral gray. In tooltip host charts, the hovered bar is solid and the other bars are a pale tint of the same color.
- **Semantic colors**: green for positive or above target, red for negative or below target, and orange for warning or mildly negative. They are used on diverging bars, progress donuts, and table bullet sparklines, where magenta/pink appears for the worst values.
- **Sparkline status colors**: green, orange, or red line with a matching gradient area fill.
- The anomaly point is orange.
- The forecast area is a light purple gradient fill under the line.

## States and interaction

- Keep interaction minimal and intentional, and don't obscure the data. A simple hover state, such as a vertical rule and point marker with the value labeled directly, is preferred over a full tooltip popover.
- Link to fuller analysis through an expand icon or an "Open in Adobe Analytics" button.
- Sparklines have **no hover states** and no interaction.
- Tooltip-hosted minis appear when you hover or click on the main chart.

## Labels and data formatting

- Use axes, labels, and legends sparingly, or omit them.
- Prefer direct labels on the series or bar over a legend.
- Axes show only the extremes: `0` and a rounded max such as `10M`, `10K`, `100%`, `75K`, or `2%`. Time axes show the first and last period, with the year below the first period.
- Values use compact formatting (`9.5M`, `35K`, `152K`), percentages with one or two decimals (`65.2%`, `1.63%`), and signed differences (`+6.2%`, `−3.1%`).
- Truncating long category labels with an ellipsis is a sign that there are too many categories. Reduce the number of categories instead.
- Titles should state the insight or takeaway, not just describe the data. For example, prefer "Users from email retain at 3x the rate…" over "Retention rate by acquisition channel".

## Accessibility

- Sparklines carry no labels, so always pair them with supporting text or metrics.

## Do / Don't

- **Do** use one clean line with a direct end label. **Don't** use a dense 4-series grouped bar with a legend in a mini.
- **Do** show the top 5 channels with labeled bars. **Don't** show 12 truncated categories with full axes and gridlines.
- **Do** label the hovered value directly. **Be cautious** about adding a tooltip popover inside a mini because it obscures the data.
- **Do** use a simple 4-bar "Sales by quarter". **Don't** combine stacked bars, a trend line, and a target line in one mini.
- **Do** limit line and donut charts to **2–3 series** and bar charts to **at most 5 categories**. **Don't** plot six series with a six-item legend.
- **Do** use a coarse grain, such as quarterly bars over a year. **Be cautious** about using monthly stacked bars over a year because they are dense with small targets.
- **Do** use sparse axes. **Be cautious** about adding monthly ticks and extra gridlines.
- **Do** guide the eye by highlighting one bar or segment and graying the rest.
- **Do** use a descriptive title. **Better**: an insight title.
- **Do** tell the story several ways at once: title, highlighted series, and direct labels.
