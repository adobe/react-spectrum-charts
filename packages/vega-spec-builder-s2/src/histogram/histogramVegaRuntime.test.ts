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
import { Data, Scene, SceneGroup, SceneItem, Spec, View, changeset, expressionFunction, parse } from 'vega';

import {
  ANIMATION_TIMER,
  CHART_SIZE_STROKE_WIDTH,
  CONTROLLED_HIGHLIGHTED_SERIES,
  DRAW_IN_ANIM_T_EASED,
  DRAW_IN_DURATION,
} from '@spectrum-charts/core-s2/constants';

import { buildSpec } from '../chartSpecBuilder.js';
import { getExpressionFunctions } from '../expressionFunctions/index.js';
import { ChartOptions, HistogramOptions, MarkOptions } from '../types/index.js';

type Row = Record<string, unknown>;

type BinRow = { binStart: number; binEnd: number; count: number; sum?: number; rscHistogramY1: number };

beforeAll(() => {
  expressionFunction('rscContainerWidth', () => 400);
  for (const [name, fn] of Object.entries(getExpressionFunctions('en-US'))) {
    expressionFunction(name, fn as (...args: unknown[]) => unknown);
  }
});

const values = [63, 70, 120, 180, 199, 240, 260, 410, 455, 980];
const views: View[] = [];

afterEach(() => {
  views.splice(0).forEach((view) => view.finalize());
});

/**
 * Builds a headless Vega view for a histogram with the rows in its table.
 * @param mark - histogram options
 * @param rows - chart data
 * @returns view
 */
const getChartView = (marks: MarkOptions[], rows: Row[], options: Partial<ChartOptions> = {}): View => {
  const spec: Spec = buildSpec({ marks, animations: false, data: rows, ...options });
  spec.width = 600;
  spec.height = 400;
  const [table, ...rest] = spec.data ?? [];
  spec.data = [{ ...table, values: rows } as Data, ...rest];
  const view = new View(parse(spec), { renderer: 'none' });
  views.push(view);
  return view;
};

const getView = (mark: Omit<HistogramOptions, 'markType'>, rows: Row[], options: Partial<ChartOptions> = {}): View =>
  getChartView([{ markType: 'histogram', ...mark }], rows, options);

const getMarkItems = (view: View, name: string): SceneItem[] => {
  const items: SceneItem[] = [];
  const visit = (scene: Scene | SceneGroup) => {
    if ('marktype' in scene && scene.name === name) items.push(...scene.items);
    scene.items?.forEach(visit);
  };
  visit((view.scenegraph() as Scene & { root: Scene }).root);
  return items;
};

/**
 * Runs a histogram spec in a headless Vega view and returns its bin rows.
 * @param mark - histogram options
 * @param rows - chart data
 * @returns bin rows
 */
const getBins = async (mark: Omit<HistogramOptions, 'markType'>, rows: Row[] = values.map((value) => ({ value }))) => {
  const view = getView(mark, rows);
  await view.runAsync();
  const bins = view.data('histogram0_bins') as BinRow[];
  return bins;
};

const total = (bins: BinRow[]) => bins.reduce((sum, bin) => sum + bin.count, 0);

describe('histogram in Vega', () => {
  test('keeps every finite row and fills empty interior bins', async () => {
    const bins = await getBins({ binSize: 100 }, [...values.map((value) => ({ value })), { value: null }]);
    expect(total(bins)).toBe(values.length);
    expect(bins.find(({ binStart }) => binStart === 500)).toMatchObject({ count: 0 });
  });

  test('keeps every row when bins are anchored past the minimum', async () => {
    const bins = await getBins({ binSize: 100, binAnchor: 75 });
    expect(total(bins)).toBe(values.length);
    expect(bins.map(({ binStart }) => binStart)).toStrictEqual([-25, 75, 175, 275, 375, 475, 575, 675, 775, 875, 975]);
    expect(bins[0]).toMatchObject({ binEnd: 75, count: 2 });
  });

  test('keeps anchored bins inside a custom extent', async () => {
    const bins = await getBins({ binSize: 100, binAnchor: 50, extent: [0, 500] });
    expect(bins[0]).toMatchObject({ binStart: -50, binEnd: 50, count: 0 });
    expect(total(bins)).toBe(9);
  });

  test('sums the weight per bin', async () => {
    const bins = await getBins({ binSize: 500, weight: 'units' }, [
      { value: 10, units: 2 },
      { value: 20, units: 3 },
      { value: 600, units: 5 },
    ]);
    expect(bins.map(({ count, sum }) => [count, sum])).toStrictEqual([
      [2, 5],
      [1, 5],
    ]);
  });

  test('scales the density curve to the bar heights', async () => {
    const rows = Array.from({ length: 400 }, (_, i) => ({ value: (i * 37) % 100 }));
    const view = getView({ binSize: 10, densityCurve: true }, rows);
    await view.runAsync();
    const curve = view.data('histogram0_curveData') as { rscHistogramCurveY: number }[];
    const bars = view.data('histogram0_bins') as BinRow[];
    const curveMax = Math.max(...curve.map(({ rscHistogramCurveY }) => rscHistogramCurveY));
    const barMax = Math.max(...bars.map(({ rscHistogramY1 }) => rscHistogramY1));
    expect(curveMax / barMax).toBeGreaterThan(0.7);
    expect(curveMax / barMax).toBeLessThan(1.3);
  });

  test.each([undefined, 5])('enforces an unaligned extent with anchor %s', async (binAnchor) => {
    const bins = await getBins(
      { extent: [0, 95], binSize: 10, binAnchor },
      [-1, 1, 94, 95, 96, 99, 100, 101].map((value) => ({ value }))
    );
    expect(total(bins)).toBe(3);
  });

  test('enforces both extents in a 2D histogram', async () => {
    const bins = await getBins({ extent: [0, 95], yExtent: [0, 95], binSize: 10, yBinSize: 10, yMetric: 'y' }, [
      { value: 94, y: 94 },
      { value: 95, y: 95 },
      { value: 96, y: 94 },
      { value: 94, y: 96 },
    ]);
    expect(total(bins)).toBe(2);
  });

  test('gives custom edges precedence over extent filtering', async () => {
    const bins = await getBins(
      { binEdges: [0, 50, 100], extent: [0, 1] },
      [0, 1, 94, 100, 101].map((value) => ({ value }))
    );
    expect(total(bins)).toBe(4);
  });

  test('supports thousands of custom edges and includes the final endpoint', async () => {
    const bins = await getBins(
      { binEdges: Array.from({ length: 2001 }, (_, index) => index) },
      [-1, 0, 0.5, 1, 1999.5, 2000, 2001].map((value) => ({ value }))
    );
    expect(bins).toHaveLength(2000);
    expect(total(bins)).toBe(5);
    expect(bins[0]).toMatchObject({ binStart: 0, count: 2 });
    expect(bins.at(-1)).toMatchObject({ binStart: 1999, count: 2 });
  });

  test.each(['vertical', 'horizontal'] as const)('unions both Histogram domains when %s', async (orientation) => {
    const rows = [
      { a: 1, b: 100 },
      { a: 2, b: 101 },
      { a: 3, b: 102 },
    ];
    const marks: MarkOptions[] = [
      { markType: 'histogram', metric: 'a', binEdges: [0, 5], orientation },
      { markType: 'histogram', metric: 'b', binEdges: [100, 101, 102, 103], orientation },
    ];
    for (const ordered of [marks, [...marks].reverse()]) {
      const view = getChartView(ordered, rows);
      await view.runAsync();
      const binScale = orientation === 'horizontal' ? 'yLinear' : 'xLinear';
      const valueScale = orientation === 'horizontal' ? 'xLinear' : 'yLinear';
      expect(view.scale(binScale).domain()).toEqual([0, 103]);
      expect(view.scale(valueScale).domain()[1]).toBeGreaterThanOrEqual(3);
    }
  });

  test('preserves Histogram and Line domains in either mark order', async () => {
    const rows = [
      { a: 1, x: 100, value: 10 },
      { a: 2, x: 101, value: 11 },
      { a: 3, x: 102, value: 12 },
    ];
    const marks: MarkOptions[] = [
      { markType: 'histogram', metric: 'a', binEdges: [0, 5] },
      { markType: 'line', dimension: 'x', metric: 'value', scaleType: 'linear' },
    ];
    for (const ordered of [marks, [...marks].reverse()]) {
      const view = getChartView(ordered, rows);
      await view.runAsync();
      expect(view.scale('xLinear').domain()).toEqual([0, 102]);
      expect(view.scale('yLinear').domain()[1]).toBeGreaterThanOrEqual(12);
    }
  });

  test.each([
    { extent: [0, 1], binSize: 0.25, yValue: 'count' },
    { extent: [0, 1], binSize: 0.25, yValue: 'percent' },
    { extent: [0, 1], binSize: 0.25, yValue: 'density' },
    { binEdges: [0, 0.25, 0.5, 0.75, 1], yValue: 'density' },
    { binEdges: [0, 0.25, 0.5, 0.75, 1], cumulative: true },
  ] satisfies Omit<HistogramOptions, 'markType'>[])('excludes outliers from the KDE with %j', async (options) => {
    const rows = [0.2, 0.4, 0.6, 0.8].map((value) => ({ value }));
    const base = getView({ ...options, densityCurve: true }, rows);
    const outliers = getView({ ...options, densityCurve: true }, [
      ...rows,
      ...Array.from({ length: 100 }, () => ({ value: 100 })),
    ]);
    await base.runAsync();
    await outliers.runAsync();
    const heights = (view: View) =>
      (view.data('histogram0_curveData') as { rscHistogramCurveY: number }[]).map((row) => row.rscHistogramCurveY);
    expect(heights(outliers)).toEqual(heights(base));
    expect(total(outliers.data('histogram0_bins') as BinRow[])).toBe(4);
  });

  test('highlights only the matching density curve and restores both curves', async () => {
    const view = getView(
      { color: 'series', layout: 'overlaid', densityCurve: true, binEdges: [0, 1], yValue: 'density' },
      [
        { value: 0.2, series: 'A' },
        { value: 0.3, series: 'A' },
        { value: 0.7, series: 'B' },
        { value: 0.8, series: 'B' },
      ],
      { legends: [{ highlight: true }] }
    );
    await view.runAsync();
    const curves = () => {
      const items = getMarkItems(view, 'histogram0_densityCurve');
      expect(items.length).toBeGreaterThan(0);
      return new Map(items.map((item) => [(item.datum as { rscSeriesId: string }).rscSeriesId, item]));
    };
    expect([...curves().keys()].sort()).toEqual(['A', 'B']);
    for (const signal of [CONTROLLED_HIGHLIGHTED_SERIES, 'legend0_hoveredSeries']) {
      await view.signal(signal, 'A').runAsync();
      expect(curves().get('A')).toHaveProperty('opacity', 1);
      expect(curves().get('B')).toHaveProperty('opacity', 0.2);
      await view.signal(signal, null).runAsync();
      expect([...curves().values()].map(({ opacity }) => opacity)).toEqual([1, 1]);
    }
  });

  test('preserves density-curve draw-in opacity and baseline stroke width after finalization', async () => {
    const view = getView(
      { color: 'series', layout: 'overlaid', densityCurve: true, binSize: 1 },
      [
        { value: 0.2, series: 'A' },
        { value: 0.8, series: 'B' },
      ],
      { animations: true }
    );
    await view.runAsync();
    await view.signal(ANIMATION_TIMER, 1).runAsync();
    for (const progress of [0, 0.5, 1]) {
      await view.signal(ANIMATION_TIMER, 1 + view.signal(DRAW_IN_DURATION) * progress).runAsync();
      const items = getMarkItems(view, 'histogram0_densityCurve');
      expect(items.length).toBeGreaterThan(0);
      expect(items[0]).toHaveProperty('opacity', view.signal(DRAW_IN_ANIM_T_EASED));
      if (progress === 0.5) {
        expect(items[0].opacity).toBeGreaterThan(0);
        expect(items[0].opacity).toBeLessThan(1);
      } else {
        expect(items[0]).toHaveProperty('opacity', progress);
      }
      expect(items[0]).toHaveProperty('strokeWidth', view.signal(CHART_SIZE_STROKE_WIDTH));
    }
  });

  test.each([
    { metric: 'response time', row: { 'response time': 2 } },
    { metric: 'response-time', row: { 'response-time': 2 } },
    { metric: 'nested.response time', row: { nested: { 'response time': 2 } } },
    { metric: 'response\\.time', row: { 'response.time': 2 } },
  ])('bins the field $metric safely', async ({ metric, row }) => {
    expect(total(await getBins({ metric, binEdges: [0, 5] }, [row]))).toBe(1);
    expect(total(await getBins({ metric, binSize: 5, binAnchor: 1 }, [row]))).toBe(1);
  });

  test.each(['user group', 'client-type'])('supports escaped weight, y-metric and series fields (%s)', async (color) => {
    const rows = [{ 'response time': 2, 'payload-size': 3, [color]: 'A', 'request weight': 4 }];
    const bins = await getBins({ metric: 'response time', weight: 'request weight', yMetric: 'payload-size' }, rows);
    expect(bins[0]).toMatchObject({ count: 1, sum: 4 });
    const view = getView(
      { metric: 'response time', color, layout: 'dodged', densityCurve: true },
      rows,
      { legends: [{ highlight: true, isToggleable: true }] }
    );
    await view.runAsync();
    expect(view.data('histogram0_bins')[0]).toHaveProperty('rscSeriesId', 'A');
    expect(view.data('histogram0_curveData')[0]).toHaveProperty('rscSeriesId', 'A');
    await view.signal('hiddenSeries', ['A']).runAsync();
    expect(view.data('histogram0_bins')).toHaveLength(0);
    await view.signal('hiddenSeries', []).runAsync();
    expect(view.data('histogram0_bins')[0]).toHaveProperty('rscSeriesId', 'A');
    expect(view.data('histogram0_curveData')[0]).toHaveProperty('rscSeriesId', 'A');
  });

  test('ignores negative weights while retaining zero weights', async () => {
    const bins = await getBins({ weight: 'units', binEdges: [0, 1, 2], yValue: 'percent' }, [
      { value: 0.2, units: -3 },
      { value: 0.4, units: 0 },
      { value: 1.2, units: 1 },
    ]);
    expect(bins.map(({ count, sum, rscHistogramY1 }) => [count, sum, rscHistogramY1])).toEqual([
      [1, 0, 0],
      [1, 1, 1],
    ]);
  });

  test.each([{}, { yMetric: 'y' }, { densityCurve: true }])(
    'keeps empty domains finite across data updates with %j',
    async (options) => {
      const view = getView(options, [{ value: null, y: null }]);
      await view.runAsync();
      expect(view.scale('xLinear').domain()).toEqual([0, 1]);
      expect(view.scale('yLinear').domain()).toEqual([0, 1]);
      await view
        .change(
          'table',
          changeset()
            .remove(() => true)
            .insert([{ value: 5, y: 5 }])
        )
        .runAsync();
      expect(view.scale('xLinear').domain()[1]).toBeGreaterThan(1);
      await view
        .change(
          'table',
          changeset().remove(() => true)
        )
        .runAsync();
      expect(view.scale('xLinear').domain()).toEqual([0, 1]);
      expect(view.scale('yLinear').domain()).toEqual([0, 1]);
    }
  );

  test('updates compact dodge slots when series are hidden and restored', async () => {
    const view = getView({ color: 'series', layout: 'dodged', binEdges: [0, 1, 2] }, [
      { value: 0.2, series: 'A' },
      { value: 1.2, series: 'B' },
      { value: 0.4, series: 'C' },
    ]);
    const slots = () =>
      (view.data('histogram0_series') as { series: string; histogram0_dodgeIndex: number }[]).map((row) => [
        row.series,
        row.histogram0_dodgeIndex,
      ]);
    await view.runAsync();
    expect(slots()).toEqual([
      ['A', 0],
      ['B', 1],
      ['C', 2],
    ]);
    await view.signal('hiddenSeries', ['B']).runAsync();
    expect(slots()).toEqual([
      ['A', 0],
      ['C', 1],
    ]);
    expect(view.data('histogram0_bins').every((row: Row) => row.histogram0_dodgeCount === 2)).toBe(true);
    await view.signal('hiddenSeries', []).runAsync();
    expect(slots()).toEqual([
      ['A', 0],
      ['B', 1],
      ['C', 2],
    ]);
  });

  test('keeps explicit axis ranges when there are no valid observations', async () => {
    const view = getView({}, [{ value: null }], {
      axes: [
        { position: 'bottom', range: [10, 20] },
        { position: 'left', range: [20, 30] },
      ],
    });
    await view.runAsync();
    expect(view.scale('xLinear').domain()).toEqual([10, 20]);
    expect(view.scale('yLinear').domain()).toEqual([20, 30]);
  });

  test('does not expand a valid Histogram domain for another empty Histogram', async () => {
    const view = getChartView(
      [
        { markType: 'histogram', metric: 'a' },
        { markType: 'histogram', metric: 'b', binEdges: [100, 101, 102, 103] },
      ],
      [
        { a: null, b: 100 },
        { a: null, b: 102 },
      ]
    );
    await view.runAsync();
    expect(view.scale('xLinear').domain()).toEqual([100, 103]);
  });
});
