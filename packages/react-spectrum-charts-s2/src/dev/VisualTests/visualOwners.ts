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
import type { ChartKind } from './charts/types.js';

/** Charts a PR's changed files can affect: `'all'`, or a list that is empty when no S2 render can change. */
export type ChartSelection = ChartKind[] | 'all';

const RSC = 'packages/react-spectrum-charts-s2/';
const SB = 'packages/vega-spec-builder-s2/src/';

// mark-specific source folders, components and adapters, keyed by name; Combo draws a Bar and a Line
const owners: Record<string, ChartKind[]> = {
  area: ['area'],
  bar: ['bar', 'combo'],
  barDirectLabel: ['bar', 'combo'],
  bullet: ['bullet'],
  combo: ['combo'],
  donut: ['donut'],
  donutSummary: ['donut'],
  segmentLabel: ['donut'],
  line: ['line', 'combo'],
  lineDirectLabel: ['line', 'combo'],
  lineForecast: ['line', 'combo'],
  linePointAnnotation: ['line', 'combo'],
  metricRange: ['line', 'combo'],
  scatter: ['scatter'],
  scatterAnnotation: ['scatter'],
  scatterPath: ['scatter'],
  trendline: ['bar', 'combo', 'line', 'scatter'],
  trendlineAnnotation: ['bar', 'combo', 'line', 'scatter'],
  venn: [],
};

const ownerPaths = [
  new RegExp(`^${SB}(\\w+)/`),
  new RegExp(`^${RSC}src/(?:lab/)?components/(\\w+)/`),
  new RegExp(`^${RSC}src/rscToSbAdapter/(\\w+)Adapter\\.ts$`),
];

// checked before owners: harness files run everything, files that never render run nothing
const overrides: [RegExp, ChartSelection][] = [
  [new RegExp(`^${RSC}(browser/visual\\.test\\.ts|playwright\\.visual\\.config\\.ts)$`), 'all'],
  [/^(package\.json|yarn\.lock|\.github\/workflows\/visual\.yml)$/, 'all'],
  [/\.(test|spec)\.tsx?$|\.mdx?$/, []],
  [new RegExp(`^${RSC}(src/stories|src/storyShared|src/dev/(?!VisualTests/)|browser)/`), []],
  [new RegExp(`^${SB}types/`), []],
];

const S2 = /^packages\/(react-spectrum-charts-s2|vega-spec-builder-s2|core-s2|schemas)\//;
const visualCase = new RegExp(`^${RSC}src/dev/VisualTests/charts/(\\w+)/`);

const chartsForFile = (file: string): ChartSelection => {
  const override = overrides.find(([pattern]) => pattern.test(file));
  if (override) return override[1];
  const chart = file.match(visualCase)?.[1];
  if (chart) return [chart as ChartKind];
  for (const pattern of ownerPaths) {
    const name = file.match(pattern)?.[1];
    const key = name && name[0].toLowerCase() + name.slice(1);
    if (key && key in owners) return owners[key];
  }
  return S2.test(file) ? 'all' : [];
};

/**
 * Selects the visual test charts that repository-relative changed files can affect.
 * @param files
 * @returns ChartSelection
 */
export const selectCharts = (files: string[]): ChartSelection => {
  const selected = new Set<ChartKind>();
  for (const file of files) {
    const charts = chartsForFile(file);
    if (charts === 'all') return 'all';
    charts.forEach((chart) => selected.add(chart));
  }
  return [...selected].sort();
};
