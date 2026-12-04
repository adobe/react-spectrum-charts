# Funnel — Spectrum 2 design guidelines

*Auto-generated from `packages/mcp/guidelines/funnel.md` with token values filled in — do not hand-edit. Edit the source, then run `yarn skills:update-s2-design-tokens`.*

> Not implemented in React Spectrum Charts S2; no tokens exist for this chart.

## Overview

A funnel chart is a specialized bar chart. It shows how users move through a sequence of steps (for example a checkout flow) and where they drop off.

Each step is a bar. A bar can be split into conversions, shown solid, and drop-offs, shown hatched in a lighter tint.

## When to use / when not to use

- Use a funnel when users follow a **linear, prescribed path** of steps.
- Use a **Flow (Sankey)** chart instead when the path is unknown or non-linear.
- A funnel is an **analysis type**, not just a mark. Pair it with:
  - a histogram, e.g. median time to convert or median visits before purchase,
  - a line chart of a step-to-step conversion rate over time.
- Keep to **3–7 steps**.
- Leave out optional or skippable steps so the steps form a linear path.

## Anatomy

- **Step axis label:** a numbered badge followed by the step name (emphasized). The badge can support interactions.
- **Ordinal axis:** the step axis (the x-axis on vertical funnels).
- **Metric axis:** conversion rate, with a rotated title and ticks at 0%, 50% and 100%.
- **Standard bar:** a solid bar with rounded corners at the value end.
- **Conversions:** the solid portion of a stacked bar.
- **Drop-offs:** the hatched, lighter-tint remainder above the conversion.
- **Standard direct label:** an emphasized % over a smaller absolute count.
- **Bubble label:** a bordered, background-filled rounded rectangle holding an emphasized % over a count. It straddles the top edge of the conversion segment.

## Variants and options

- **Stair-stepped standard:** solid bars only. Use it to compare success rates when drop-offs matter less, e.g. outbound marketing.
- **Stair-stepped stacked:** conversion plus a hatched drop-off. Use it to explore transitions between steps and diagnose friction.
- **Funnel-shaped / inverted pyramid:** for high-level reporting, forecasting, presentations and infographics. It emphasizes progression and totals and downplays drop-offs.
  - **Centered bars:** rounded bars centred on a vertical axis; each bar's length is proportional to its value. Step labels sit on the left; values sit inside the bar.
  - **Tapered stack (experimental):** a single column with angled sides. Segment heights are accurate but slopes distort perceived area. Each segment takes a categorical colour, with a legend on the right. Show an Experimental badge and a warning.
- **Orientation:**
  - **Vertical bars:** steps along the x-axis. Emphasizes flow and time and leaves room for breakdowns.
  - **Horizontal bars:** steps down the y-axis. More compact; suits long step names, dashboards, many steps, vertical scrolling and constrained space.
- **Breakdowns:** dodged bars per dimension, segment or cohort, each in a categorical colour with its own hatched drop-off.
- **Time comparison:** one colour per period, with hatched drop-offs in the same hue.
- **Forked paths:** split into parallel cohorts at the fork, each distinguished by colour and carried forward and backward.

## Sizing and layout

- Every variant comes in small, medium and large sizes (no token yet).
  - **Small:** chart title above the chart, step names truncate with an ellipsis, no rotated metric axis title, no direct labels.
  - **Medium:** the rotated metric axis title appears; truncation is lighter.
  - **Large:** step names in full, with bubbles and direct labels.
- In horizontal funnels, step labels sit to the left and the direct label is right-aligned inside the bar end.

## Typography

- Step names are emphasized; badge numbers are regular weight (no token yet).
- Labels show the percentage emphasized with the absolute count in smaller regular text below it (no token yet).
- Pyramid step labels are regular-weight secondary text (no token yet).
- Tooltip values are emphasized.

## Color

- Single-series funnels use one series colour.
- Breakdowns and comparisons use the categorical palette.
- **Drop-offs** use a lighter tint of the same hue with diagonal hatching (no token yet).
- **Direct label colour:** contrasting text when inside the bar; the series colour when placed outside a bar that is too short.
- Bubble labels use a background fill, a thin neutral border and dark text (no token yet).
- Tooltip indicators: a positive-colour → marks converted; a negative-colour ↘ marks dropped off.
- Positive changes in titles use the positive colour.
- On hover, non-hovered bars fade to a light tint and their axis labels and badges turn neutral (no token yet).

## States and interaction

- **Hover:**
  - The hovered bar stays at full colour; the others fade.
  - A vertical rule runs through the hovered step and a tooltip appears.
  - The tooltip shows converted and dropped-off rows, each with rate, "N of M users" and the from-first-step rate. It can include the dataset label, rate, step and inclusion totals, from-first-step rate and rate change where applicable.
  - In segmented funnels, conversions are direct-labelled and drop-offs are revealed progressively on hover.
- **Click / select:**
  - The selected mark (bar or drop-off segment) gets an outline and a popover opens.
  - Popover rows carry chevrons (›) to drill into the converted or dropped-off cohort.
  - The drilled view shows "‹ Back", the cohort stats, and the actions **Save audience**, **Annotate** and **More** (…).
- **Timing and frequency:** show time to progress (clock icon) and repeat count (loop icon) at a glance, and let users explore the full distribution.

## Labels and data formatting

- **Always** show absolute numbers alongside percentages.
- **Conversion rate types:**
  - **From first step:** each step is a % of the original group; the drop-off remainder extends to 100%. Good for high-level reporting, less effective at locating drop-offs.
  - **Stepwise (recommended):** each step is a % of the previous step; the remainder spans the previous step's value. The difference shows from step 3 onward. Helps uncover friction and isolate drop-off cohorts.
- **Label choice:**
  - Standard direct labels for stair-stepped standard funnels.
  - Bubble labels for stacked funnels. Bubbles can label very short bars as long as the bar is wider than the bubble.
- Format percentages with one decimal in labels ("20.0%") and whole numbers in dense breakdowns ("41%"). Counts use thousands separators ("3,000").

## Accessibility

- Drop-offs use hatching as well as a lighter tint, so they don't rely on colour alone.
- Step badges are numbered, giving step order without relying on position.

## Do / Don't

- **Do:** 3–7 steps that form a linear path. **Don't:** include optional or skipped steps.
- **Do:** pair the funnel with time-to-convert and trend charts as part of an analysis.
- **Do:** pair percentages with absolute counts.
- **Do:** prefer stepwise conversion rates for diagnosing friction.
- **Do:** use the pyramid only when the metaphor adds clarity, e.g. reporting or infographics.
- **Don't:** rely on the tapered stack for precise reading; it is experimental and its slopes distort area.
- **Do:** use Flow (Sankey) instead of a funnel for non-linear behaviour.
