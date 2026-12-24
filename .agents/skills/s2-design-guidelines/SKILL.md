---
name: s2-design-guidelines
description: Spectrum 2 chart design guidelines (when to use a chart, anatomy, limits, states, labels, accessibility, do/don't), with exact token values filled in. Use when designing, building, reviewing, or generating an S2 chart, axis, or legend so behavior and layout follow the design spec.
---

# Spectrum 2 Design Guidelines

Usage rules for Spectrum 2 charts, one reference per chart or component: when to use it, anatomy, limits, variants, placement, states, labels, accessibility, and do/don't. The same pages are served by the `list_design_guidelines`/`read_design_guideline` tools in `@spectrum-charts/mcp`.

Every style value (color, size, weight, spacing, opacity, stroke width, motion) on these pages is filled in at build time from `@spectrum-charts/core-s2/tokens` (`packages/core-s2/src/tokens/designTokens.ts`), so the values match what charts render. Colors show the token name and its light and dark values. Where a rule needs a value that has no token, the page says "no token yet"; don't invent one.

## References

| Chart or component | Reference | Implemented in RSC S2 |
|---|---|---|
| Line (incl. area, sparkline, reference/target lines) | [references/line.md](references/line.md) | Yes |
| Bar | [references/bar.md](references/bar.md) | Yes |
| Donut | [references/donut.md](references/donut.md) | Yes |
| Axis | [references/axis.md](references/axis.md) | Yes |
| Legend (categorical and color bar) | [references/legend.md](references/legend.md) | Yes |
| Mini visualizations | [references/mini.md](references/mini.md) | Built from Line/Bar/Donut |
| Radar | [references/radar.md](references/radar.md) | No |
| Funnel | [references/funnel.md](references/funnel.md) | No |

## Maintaining these pages

- The references are generated. Edit the sources in `packages/mcp/guidelines/`, then run `yarn skills:update-s2-design-tokens`.
- Never write a raw style value in a source. Use a placeholder such as `{{legend.rowPadding|px}}` (a path in `S2_DESIGN_TOKENS`), `{{donut.ringWidths:XS,S,M,L,XL|px}}` (labels for an array) or `{{scale.gray-800}}` (a color), or say "no token yet". The build fails on unknown tokens.
- Don't copy design spec content (measurements, images, page text) into the repo; summarize the rule and reference the token.
