# @spectrum-charts/react-spectrum-charts-s2

## 0.12.0

### Minor Changes

- b68691e: Add adaptive Line hovering: inspect a single series over its curve or all series at the nearest date over the plot background.
- 5ffbb78: Add Line point enter/leave callbacks and generate interaction geometry for hover-only consumers.
- 2c12aa3: A Line `ChartInspect` or `ChartPopover` without children now lists every visible series at the hovered or clicked date, ranked by value, wrapping long lists into columns.
- daff102: Added a `Histogram` to the S2 lab that bins a numeric field and draws the count per bin on a continuous axis, with corners that square off as bars narrow. It supports `binCount`, `binSize`, `binEdges`, `binAnchor` and `extent`; stacked series; weighted bins; percent, density and cumulative values; horizontal bars; a density curve; three draw-in animations; and `ChartInspect`, `ChartPopover` and `onClick`.
- 815e890: S2 Scatter (lab) now animates: points grow in from left to right when the chart mounts, and hovering a point or legend entry, or a controlled highlight, eases points in and out of their faded state. `animationTypes` and `animations` on `Chart` control both.

  `Scatter` also gains `onClick` and `onContextMenu`, called with the nearest point's row.

  New `outline` prop on `Scatter` draws a thin gray border so pale points stay visible: `auto` (default) outlines only points with less than 3:1 contrast against the background, `always` outlines every point, and `never` turns it off. `stroke` and `lineWidth` still take precedence.

- bf94229: `Scatter` (lab) gains `onMouseOver` and `onMouseOut`, called with the nearest point's row as the pointer moves onto and off it.
- b640069: New lab `ScatterSizeLegend` component explains point sizes when `Scatter`'s `size` is a data field: the smallest, middle, and largest values drawn at their true size, with their own `title`, a `position`, and a `direction` (vertical on the left or right, horizontal on the top or bottom). It sits after the `Legend`.

  `Legend` no longer shows a size legend for `Scatter`; add `ScatterSizeLegend` inside `Scatter` instead:

  ```diff
  - <Scatter size="revenue" />
  - <Legend title="Revenue" />
  + <Scatter size="revenue">
  +   <ScatterSizeLegend title="Revenue" />
  + </Scatter>
  ```

- 992d9b7: `Trendline` (lab) replaces `lineWidth` and `opacity` with `size` (`XS`–`L`, like `ReferenceLine`); without `size`, its width follows the chart size. Trendlines and their annotations now fade smoothly with their series on hover and fade in after the chart draws in, and `TrendlineAnnotation` uses the standard bold direct-label text with a background halo. `TrendlineAnnotation`'s `badge` prop is removed. Hovering a trendline with a `ChartInspect` now fades the other series' points too.
- 7bac1c1: Charts now apply data, size and highlight changes to the current view instead of recreating it, so `onVegaViewReady` fires less often.

### Patch Changes

- 5dd95d8: Apply fixed dual metric axis ranges to the corresponding primary and secondary scales for Line and Bar charts, including horizontal Bars. Recompute Line, gradient, and point Y positions during layout updates so dual-axis geometry follows initial sizing and later resizes. Clip fixed-range dual lines and exclude hover candidates outside their own metric scale.
- 993d189: Keep alternate and forecast segments ordered when using a custom time dimension.
- 14ccb3b: Fixed Histogram range filtering, shared axes, density-curve animation, field-name handling, large custom-edge lists, and empty-data axes. Excluded negative weights from bins and totals.
- c38e01b: Support hover-only metric ranges and trendlines with non-highlighting legends.
- c270547: Preserve complete line strokes at fixed-axis boundaries without changing the axis domain.
- 7cb4239: Use the parent time-axis dimension for annotation aggregation, including custom
  field names. Calculate numeric midpoints for Date values so point and ranged
  annotation geometry stays valid through resizing.
- f0696b4: Preserve gaps for null and nonfinite metrics in line and gradient marks, update validity when data changes, and exclude invalid values from hover geometry.
- 90a073f: `@spectrum-charts/core-s2/tokens` now exports `S2_DESIGN_TOKENS`, every Spectrum 2 chart style value in one place. Rendered charts are unchanged.
- 9ccd54e: S2 bar, scatter, donut and bullet marks now update in place when data changes instead of being redrawn, and a data update during the draw-in animation continues it smoothly.
- e43cb3e: Built-in chart text (empty and loading states, accessible navigation labels, and action bar labels) now follows the chart `locale`, ready for translations. The chart `locale` also sets the language of everything rendered inside the chart.
- 994b3a5: Scatter points no longer draw an outline by default; set `outline="auto"` or `outline="always"` to turn it back on.
- 645cca9: Toggling legend entries and changing `hiddenSeries`, `highlightedItem`, or `highlightedSeries` now update the chart in place instead of recreating it, and re-shown series keep their stacking order. Legend entries may be spaced slightly wider so the hidden-series icon fits.
- 25c7e6a: Re-rendering a chart with the same children or an inline `onVegaViewReady` no longer recreates the chart view, and interaction callbacks always use the latest props.
- Updated dependencies [b68691e]
- Updated dependencies [5dd95d8]
- Updated dependencies [993d189]
- Updated dependencies [14ccb3b]
- Updated dependencies [c38e01b]
- Updated dependencies [c270547]
- Updated dependencies [5ffbb78]
- Updated dependencies [2c12aa3]
- Updated dependencies [7cb4239]
- Updated dependencies [f0696b4]
- Updated dependencies [90a073f]
- Updated dependencies [daff102]
- Updated dependencies [9ccd54e]
- Updated dependencies [e43cb3e]
- Updated dependencies [815e890]
- Updated dependencies [bf94229]
- Updated dependencies [994b3a5]
- Updated dependencies [b640069]
- Updated dependencies [645cca9]
- Updated dependencies [25c7e6a]
- Updated dependencies [992d9b7]
- Updated dependencies [7bac1c1]
  - @spectrum-charts/vega-spec-builder-s2@0.12.0
  - @spectrum-charts/core-s2@0.12.0

## 0.11.2

### Patch Changes

- 2b5be31: Replaced the `venn-helper` dependency, which pulled in a vulnerable version of `rollup` (CVE-2026-27606), with `@upsetjs/venn.js`. Venn layouts are unchanged.
- Updated dependencies [2b5be31]
  - @spectrum-charts/vega-spec-builder-s2@0.11.2
  - @spectrum-charts/core-s2@0.11.2

## 0.11.1

### Patch Changes

- ca1a73a: Spectrum 2 categorical colors now use their dark values when `colorScheme` is `dark`, both as `categorical-*` tokens and in the `s2Categorical` palettes.
- Updated dependencies [ca1a73a]
  - @spectrum-charts/core-s2@0.11.1
  - @spectrum-charts/vega-spec-builder-s2@0.11.1

## 0.11.0

### Minor Changes

- 88c036c: Require Node `>=22.12.0`. The `vega-lite` peer dependency (`^6.4.2`) now resolves to versions that require Node 22.12, so installs on Node 20 fail with strict engine checks.

### Patch Changes

- Updated dependencies [88c036c]
  - @spectrum-charts/core-s2@0.11.0
  - @spectrum-charts/vega-spec-builder-s2@0.11.0
  - @spectrum-charts/schemas@2.1.0

## 0.10.0

### Minor Changes

- e7b10b2: Breaking changes. To update your app, see "Upgrading to 0.10.0" in the S2 docs.

  - The S2 packages ship as ES modules only and require Node `>=20.19.0`. `require()`, the UMD global, and deep imports into `dist/` are no longer supported.
  - `react-aria-components` `^1.14.0` is a new peer dependency of `@spectrum-charts/react-spectrum-charts-s2`.
  - `Donut`, `DonutSummary`, and `SegmentLabel` are now alpha and exported from the package root. The `pre-alpha` entry point is renamed `lab`; `Area`, `Bullet`, `Combo`, `Scatter`, `ScatterAnnotation`, `ScatterPath`, `Trendline`, `TrendlineAnnotation`, and `ChartActionBar` are imported from `/lab`. The `alpha` and `beta` subpaths are removed.
  - Donut `startAngle` and `otherItemColor` are removed.
  - The S2 packages depend on the new `@spectrum-charts/core-s2` instead of the shared S1 packages, and no longer re-export `getSpectrumVegaConfig`.

- e7b10b2: New features and changed defaults.

  - Donut is now an alpha component: `Donut`, `DonutSummary`, and `SegmentLabel` are exported from the package root.
  - Animation is on by default: lines, bars, donuts, and combos draw in once per mount, and hover fades animate, following Spectrum 2 motion. Users who prefer reduced motion skip draw-in but keep hover fades.
  - Charts are much smaller in an app that already uses React Spectrum S2: about half the added bundle size.
  - Add `ChartActionBar` (lab): a floating toolbar of actions for a clicked line point.
  - Top and bottom legends align to the start of the chart by default.
  - Donut segments sort largest first by default; set `sortOrder="data"` to keep data order.
  - `Chart` props set to `undefined` fall back to their defaults.
  - Add the semicircle donut variant (`variant="semicircle"`).
  - Donut `ChartInspect` and `ChartPopover` show default content (color, name, share, and value) when they have no children. `@spectrum-charts/vega-spec-builder-s2` exports the `formatPercentWithValue(locale)` formatter used for it.
  - Hovering a donut segment shows its label even when it was hidden to avoid overlap, and donut labels respond to hover and click like their segments.
  - Donut ring thickness, label spacing, and size scale with the chart size.
  - `BarDirectLabel` follows each bar in stacked and dodged bars and hides labels that overlap or don't fit. Adds `overflow` and `dataKey`.
  - Better bar keyboard and screen reader support, including focusable dodged bars and value summaries for focused bars and groups.

### Patch Changes

- e7b10b2: Fixes and performance.

  - Line: fixed hover with `interactionMode="item"`, series highlighting, single-series lines, `interpolate="basis"`, fixed metric-axis ranges, and every series hidden; fixed crashes with `highlightedItem` on a non-interactive line and with `MetricRange`; hovering a point at the chart edge no longer shifts the chart.
  - Bar: fixed `highlightedItem` (now respects `idKey`), `ChartInspect` group highlighting, and short-number direct label formats.
  - Donut: fixed label overlap, tiny segments, side legend spacing, semicircle summaries, and donuts growing or shifting on resize; pie donuts have a 1px gap between segments.
  - Reference lines outside the axis range no longer collapse the chart or flicker on hover, and a right axis lines up with a gridded left axis.
  - Lab: Area no longer crashes with `highlightedItem` and places band hover points on the upper edge; Bullet handles hidden and missing targets and always uses gray-900 value labels; Scatter fixes `highlightedItem`, data-driven `stroke`, and dotted outlines; dotted Trendlines are visible; Combo respects `animations` and `animationTypes`.
  - Charts render once when first displayed instead of twice and no longer stay blank until hovered; charts with many bars render faster; hover animations stay smooth on large charts; off-screen or idle charts do no animation work.
  - `buildSpec` defaults `colors` to `s2Categorical20`, matching `Chart`.
  - A chart with no children logs an error instead of throwing, and failed renders are logged instead of left as unhandled rejections.

- Updated dependencies [e7b10b2]
- Updated dependencies [e7b10b2]
- Updated dependencies [e7b10b2]
- Updated dependencies [7363290]
  - @spectrum-charts/core-s2@0.10.0
  - @spectrum-charts/vega-spec-builder-s2@0.10.0
  - @spectrum-charts/schemas@2.0.0

## 0.9.0

### Minor Changes

- bbb5b70: Add early accessibility and keyboard-navigation prototypes for Spectrum 2 bar charts and axes. This includes hierarchical bar and stacked-bar navigation, axis-label navigation and tooltips, orientation-aware segment traversal, focus and activation behavior, and clearer accessible labels. (#907, #913, #915, #918)

### Patch Changes

- 11df471: Publish Spectrum 2 packages through the standard release channel instead of the permanent `alpha` npm tag.
- Updated dependencies [bbb5b70]
- Updated dependencies [bbb5b70]
- Updated dependencies [bbb5b70]
  - @spectrum-charts/constants@1.53.0
  - @spectrum-charts/vega-spec-builder-s2@0.9.0
