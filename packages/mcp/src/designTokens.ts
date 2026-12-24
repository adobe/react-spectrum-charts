/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
import {
  S2_DESIGN_TOKENS,
  S2DesignTokenGroup,
  s2Categorical6,
  s2Categorical12,
  s2Categorical16,
  s2Categorical20,
  spectrum2Colors,
} from '@spectrum-charts/core-s2/tokens';

import { DesignTokenCategory } from './utils.js';

type CategoryInfo = Omit<DesignTokenCategory, 'tokens'>;

const CATEGORY_INFO: Record<S2DesignTokenGroup, CategoryInfo> = {
  foundation: {
    id: 'foundation',
    title: 'Foundation',
    description: 'Font family, base font size, default text color token, and de-emphasis opacity shared by every chart.',
  },
  chartSize: {
    id: 'chart-size',
    title: 'Chart Size Tiers',
    description:
      'S/M/L chart-size breakpoints (chart width in px) and the line, hover point, point size, and label gap values that scale with them.',
  },
  color: {
    id: 'colors',
    title: 'Colors',
    description:
      'Color token names for chart roles, the full Spectrum 2 color scale (token name -> CSS color) for light and dark, ' +
      'and the categorical palettes. Resolve token names at runtime with getS2ColorValue(token, colorScheme).',
  },
  axis: {
    id: 'axis',
    title: 'Axis',
    description: 'Axis label, title, tick, domain, annotation, and thumbnail sizes and spacing.',
  },
  legend: {
    id: 'legend',
    title: 'Legend',
    description: 'Legend label, title, symbol, padding, and placement values.',
  },
  title: {
    id: 'title',
    title: 'Chart Title',
    description: 'Chart title font size, weight, and position.',
  },
  markDefaults: {
    id: 'mark-defaults',
    title: 'Mark Defaults',
    description: 'Fallback mark styles from the Vega config, used only when a mark does not set its own value.',
  },
  directLabel: {
    id: 'direct-label',
    title: 'Direct Labels',
    description: 'Line and reference line direct label font sizes per chart size tier, weight, and halo stroke.',
  },
  referenceLine: {
    id: 'reference-line',
    title: 'Reference Line',
    description: 'Reference line stroke widths per size, label offset, and caret end-cap SVG paths.',
  },
  annotation: {
    id: 'annotation',
    title: 'Annotations',
    description: 'Bar and mark annotation font and padding.',
  },
  donut: {
    id: 'donut',
    title: 'Donut',
    description:
      'Donut size tiers (XS/S/M/L/XL) and the ring widths, slice gaps, summary, direct-label, and advanced-label values for each tier.',
  },
  motion: {
    id: 'motion',
    title: 'Motion',
    description: 'Hover and draw-in animation durations (ms) and easing curves (cubic-bezier control points).',
  },
  shape: {
    id: 'shape',
    title: 'Shapes',
    description: 'Reusable SVG paths for chart symbols. Reuse these instead of inventing a new path.',
  },
};

const getCategoryTokens = (group: S2DesignTokenGroup): Record<string, unknown> => {
  if (group !== 'color') return S2_DESIGN_TOKENS[group];
  return {
    roles: S2_DESIGN_TOKENS.color,
    scales: spectrum2Colors,
    categorical: { s2Categorical6, s2Categorical12, s2Categorical16, s2Categorical20 },
  };
};

/** Token categories bundled into the MCP build; core-s2 is read at build time only. */
export const DESIGN_TOKEN_CATEGORIES: DesignTokenCategory[] = (Object.keys(CATEGORY_INFO) as S2DesignTokenGroup[]).map(
  (group) => ({ ...CATEGORY_INFO[group], tokens: getCategoryTokens(group) })
);
