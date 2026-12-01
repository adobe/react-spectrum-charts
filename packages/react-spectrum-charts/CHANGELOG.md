# @adobe/react-spectrum-charts

## 1.53.2

### Patch Changes

- cea1ba5: Replaced the `venn-helper` dependency, which pulled in a vulnerable version of `rollup` (CVE-2026-27606), with `@upsetjs/venn.js`. Venn layouts are unchanged.
- 7d7121c: Fixed Line and Bar charts with `dualMetricAxis` ignoring each metric axis's `range`, so both axes stayed anchored at zero.
- Updated dependencies [cea1ba5]
- Updated dependencies [7d7121c]
  - @spectrum-charts/vega-spec-builder@1.53.2

## 1.53.1

### Patch Changes

- ca1a73a: Spectrum 2 categorical colors now use their dark values when `colorScheme` is `dark`, both as `categorical-*` tokens and in the `s2Categorical` palettes.
- Updated dependencies [ca1a73a]
  - @spectrum-charts/themes@1.53.1
  - @spectrum-charts/vega-spec-builder@1.53.1

## 1.53.0

### Minor Changes

- 003dddd: ReferenceLine labels on vertical axes are now aligned away from the chart so long labels no longer overlap the axis or the line. Adds a `labelPosition` prop (`'axis' | 'start' | 'end'`) to draw the label inside the chart area as a badge that flips to stay within the chart bounds.
- c70b1c4: Charts using the `s2` prop now left-align top and bottom legends (`align: 'start'`) by default instead of centering them. Charts without the `s2` prop are unchanged. Pass `align="middle"` to keep the centered layout.

### Patch Changes

- 4c6f4bf: Chart props explicitly set to `undefined` now fall back to their defaults instead of overriding them.
- Updated dependencies [25dbb44]
- Updated dependencies [ba758b4]
- Updated dependencies [003dddd]
- Updated dependencies [c70b1c4]
  - @spectrum-charts/vega-spec-builder@1.53.0
  - @spectrum-charts/constants@1.54.0
  - @spectrum-charts/themes@1.53.0

## 1.52.1

### Patch Changes

- Updated dependencies [bbb5b70]
- Updated dependencies [bbb5b70]
- Updated dependencies [bbb5b70]
  - @spectrum-charts/constants@1.53.0
  - @spectrum-charts/vega-spec-builder@1.52.1
