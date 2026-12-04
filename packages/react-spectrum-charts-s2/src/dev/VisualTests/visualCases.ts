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
import { ChartKind, visualCharts } from './charts/index.js';
import { ChartSize } from './visualSizes.js';

/** Data shapes every chart runs, at each of its size tiers. */
export const visualScenarios = [
  { name: 'single', seed: 7, points: 1, series: 1, nulls: false },
  { name: 'series', seed: 2026, points: 4, series: 3, nulls: false },
  { name: 'nulls', seed: 42, points: 4, series: 3, nulls: true },
];

export type VisualCase = Omit<(typeof visualScenarios)[number], 'name'> &
  ChartSize & { name: string; kind: ChartKind; size: string; variant?: string };

const kinds = Object.keys(visualCharts) as ChartKind[];

/** Every chart × scenario × size, each feature × size, and past-bug regressions at M. Names read `<chart>-<scenario>-<size>`. */
export const fixedCases = (): VisualCase[] => {
  const [, series] = visualScenarios;
  return kinds.flatMap((kind) => {
    const { sizes, points, features = [], regressions = {} } = visualCharts[kind];
    return [
      ...visualScenarios.flatMap(({ name, ...scenario }) =>
        Object.entries(sizes).map(([size, dimensions]) => ({
          ...scenario,
          ...dimensions,
          name: `${kind}-${name}-${size}`,
          kind,
          size,
          points: points ?? scenario.points,
        }))
      ),
      ...features.flatMap((variant) =>
        Object.entries(sizes).map(([size, dimensions]) => ({
          ...series,
          ...dimensions,
          name: `${kind}-${variant}-${size}`,
          kind,
          size,
          points: points ?? series.points,
          variant,
        }))
      ),
      ...Object.keys(regressions).map((variant) => ({
        ...series,
        ...sizes.M,
        name: `${kind}-regression-${variant}`,
        kind,
        size: 'M',
        variant,
      })),
    ];
  });
};
