---
"@spectrum-charts/vega-spec-builder-s2": minor
"@spectrum-charts/react-spectrum-charts-s2": minor
"@spectrum-charts/docs-s2": patch
---

A Line `ChartInspect` or `ChartPopover` without children now lists every visible series at the hovered or clicked date, ranked by value, wrapping long lists into columns. Inspect `rscGroupData` leaves out series hidden from the legend, and on Line with `highlightBy="dimension"` it is ranked by value.
