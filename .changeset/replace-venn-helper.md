---
'@adobe/react-spectrum-charts': patch
'@spectrum-charts/vega-spec-builder': patch
'@spectrum-charts/react-spectrum-charts-s2': patch
'@spectrum-charts/vega-spec-builder-s2': patch
---

Replaced the `venn-helper` dependency, which pulled in a vulnerable version of `rollup` (CVE-2026-27606), with `@upsetjs/venn.js`. Venn layouts are unchanged.
