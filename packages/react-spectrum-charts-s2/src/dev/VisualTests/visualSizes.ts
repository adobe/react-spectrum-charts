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
import { CHART_SIZE_BREAKPOINTS, DONUT_SIZE_TIER_LABELED_CHART_SIZES } from '@spectrum-charts/core-s2/constants';

export type ChartSize = { width: number; height: number };

/** One size in the middle of each width tier (S < 400 ≤ M < 800 ≤ L) used by most marks. */
export const chartSizes: Record<string, ChartSize> = {
  S: { width: Math.round(CHART_SIZE_BREAKPOINTS.M * 0.8), height: 260 },
  M: { width: (CHART_SIZE_BREAKPOINTS.M + CHART_SIZE_BREAKPOINTS.L) / 2, height: 360 },
  L: { width: Math.round(CHART_SIZE_BREAKPOINTS.L * 1.25), height: 500 },
};

/** One size in the middle of each labeled-donut tier (XS–XL), which uses min(width, height) of the plot. */
export const donutSizes: Record<string, ChartSize> = Object.fromEntries(
  ['XS', 'S', 'M', 'L', 'XL'].map((tier, index) => {
    const starts = DONUT_SIZE_TIER_LABELED_CHART_SIZES;
    const size =
      index === 0
        ? starts[0] * 0.8
        : index === starts.length
        ? starts[index - 1] * 1.15
        : (starts[index - 1] + starts[index]) / 2;
    // the bottom legend takes about 64px of height from the plot
    return [tier, { width: Math.round(size), height: Math.round(size) + 64 }];
  })
);

/** Empty page around the chart so tooltips and anything painted past the chart edge are captured. */
export const STAGE_MARGIN = 120;
