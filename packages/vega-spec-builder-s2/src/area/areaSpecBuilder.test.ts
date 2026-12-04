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
import { Data, GroupMark, Mark, Scene, View, expressionFunction, parse } from 'vega';

import {
  BACKGROUND_COLOR,
  COLOR_SCALE,
  CONTROLLED_HIGHLIGHTED_ITEM,
  CONTROLLED_HIGHLIGHTED_SERIES,
  DEFAULT_COLOR,
  DEFAULT_COLOR_SCHEME,
  DEFAULT_METRIC,
  DEFAULT_OPACITY_RULE,
  DEFAULT_TIME_DIMENSION,
  DEFAULT_TRANSFORMED_TIME_DIMENSION,
  FADE_FACTOR,
  FILTERED_TABLE,
  HOVERED_ITEM,
  LINEAR_PADDING,
  MARK_ID,
  SELECTED_GROUP,
  SELECTED_ITEM,
  SELECTED_SERIES,
  SERIES_ID,
  TABLE,
} from '@spectrum-charts/core-s2/constants';

import { buildSpec } from '../chartSpecBuilder.js';
import { getExpressionFunctions } from '../expressionFunctions/expressionFunctions.js';
import { getSeriesFacet } from '../marks/markUtils.js';
import { getGenericValueSignal } from '../signal/signalSpecBuilder.js';
import { defaultSignals } from '../specTestUtils.js';
import { getChartConfig, initializeSpec } from '../specUtils.js';
import { AreaSpecOptions, ScSpec } from '../types/index.js';
import {
  addArea,
  addAreaMarks,
  addData,
  addHighlightedItemEvents,
  addSignals,
  getAreaHighlightedData,
  getHoverPointMetric,
  setScales,
} from './areaSpecBuilder.js';

const startingSpec: ScSpec = initializeSpec({
  scales: [{ name: COLOR_SCALE, type: 'ordinal' }],
});

const defaultAreaOptions: AreaSpecOptions = {
  chartPopovers: [],
  chartInspects: [],
  colorScheme: DEFAULT_COLOR_SCHEME,
  color: DEFAULT_COLOR,
  dimension: DEFAULT_TIME_DIMENSION,
  dualMetricAxis: false,
  idKey: MARK_ID,
  index: 0,
  markType: 'area',
  metric: DEFAULT_METRIC,
  name: 'area0',
  opacity: 0.8,
  scaleType: 'time',
};

const getDefaultHoverMarks = (x: { scale: string; field: string }): Mark[] => [
  {
    name: 'area0_rule',
    type: 'rule',
    from: { data: 'area0_highlightedData' },
    interactive: false,
    encode: {
      enter: { y: { value: 0 }, strokeWidth: { value: 1 } },
      update: { x, y2: { signal: 'height' }, opacity: { signal: `isValid(${CONTROLLED_HIGHLIGHTED_ITEM}) ? 1 : 0` } },
    },
  },
  {
    name: 'area0_point',
    type: 'symbol',
    from: { data: 'area0_highlightedData' },
    interactive: false,
    encode: {
      update: {
        x,
        y: { field: `${DEFAULT_METRIC}1`, scale: 'yLinear' },
        stroke: { field: DEFAULT_COLOR, scale: COLOR_SCALE },
        fill: { signal: BACKGROUND_COLOR },
      },
    },
  },
];

const defaultSpec = initializeSpec({
  data: [
    {
      name: TABLE,
      transform: [
        { as: MARK_ID, type: 'identifier' },
        {
          type: 'formula',
          expr: `toDate(datum[\"${DEFAULT_TIME_DIMENSION}\"])`,
          as: DEFAULT_TIME_DIMENSION,
        },
        {
          as: [DEFAULT_TRANSFORMED_TIME_DIMENSION, `${DEFAULT_TIME_DIMENSION}1`],
          field: DEFAULT_TIME_DIMENSION,
          type: 'timeunit',
          units: ['year', 'month', 'date', 'hours', 'minutes', 'seconds'],
        },
      ],
      values: [],
    },
    {
      name: FILTERED_TABLE,
      source: TABLE,
      transform: [
        {
          as: ['value0', 'value1'],
          field: DEFAULT_METRIC,
          groupby: [DEFAULT_TIME_DIMENSION],
          sort: undefined,
          type: 'stack',
        },
      ],
    },
    getAreaHighlightedData('area0', MARK_ID, false, false, false),
  ],
  marks: [
    {
      ...getSeriesFacet('area0_facet', FILTERED_TABLE, DEFAULT_COLOR),
      marks: [
        {
          encode: {
            update: {
              fill: { field: DEFAULT_COLOR, scale: COLOR_SCALE },
              y: { field: 'value0', scale: 'yLinear' },
              y2: { field: 'value1', scale: 'yLinear' },
              stroke: { signal: BACKGROUND_COLOR },
              strokeWidth: { value: 1.5 },
              strokeJoin: { value: 'round' },
              tooltip: undefined,
              defined: { signal: 'isValid(datum["value0"]) || isValid(datum["value1"])' },
              x: { field: DEFAULT_TRANSFORMED_TIME_DIMENSION, scale: 'xTime' },
              cursor: undefined,
              fillOpacity: { value: 0.8 },
              opacity: [
                {
                  test: "length(data('area0_highlightedData'))",
                  signal: `indexof(pluck(data('area0_highlightedData'), '${SERIES_ID}'), datum.${SERIES_ID}) !== -1 ? 1 : ${FADE_FACTOR}`,
                },
                {
                  test: `isValid(${CONTROLLED_HIGHLIGHTED_SERIES})`,
                  signal: `${CONTROLLED_HIGHLIGHTED_SERIES} === datum.${SERIES_ID} ? 1 : ${FADE_FACTOR}`,
                },
                DEFAULT_OPACITY_RULE,
              ],
            },
          },
          interactive: false,
          from: { data: 'area0_facet' },
          name: 'area0',
          description: 'area0',
          type: 'area',
        },
      ],
      name: 'area0_group',
      type: 'group',
      clip: true,
    },
    ...getDefaultHoverMarks({ field: DEFAULT_TRANSFORMED_TIME_DIMENSION, scale: 'xTime' }),
  ],
  scales: [
    {
      domain: { data: TABLE, fields: [DEFAULT_COLOR] },
      name: COLOR_SCALE,
      type: 'ordinal',
    },
    {
      domain: { data: FILTERED_TABLE, fields: [DEFAULT_TRANSFORMED_TIME_DIMENSION] },
      name: 'xTime',
      padding: LINEAR_PADDING,
      range: 'width',
      type: 'time',
    },
    {
      domain: { data: FILTERED_TABLE, fields: ['value0', 'value1'] },
      name: 'yLinear',
      nice: true,
      range: 'height',
      type: 'linear',
      zero: true,
    },
  ],
  signals: [],
  usermeta: { interactiveMarks: [] },
});

const defaultLinearScale = {
  domain: { data: FILTERED_TABLE, fields: [DEFAULT_TIME_DIMENSION] },
  name: 'xLinear',
  padding: LINEAR_PADDING,
  range: 'width',
  type: 'linear',
};

const defaultPointScale = {
  domain: { data: FILTERED_TABLE, fields: [DEFAULT_TIME_DIMENSION] },
  name: 'xPoint',
  paddingOuter: 0.5,
  range: 'width',
  type: 'point',
};

describe('areaSpecBuilder', () => {
  describe('addArea()', () => {
    test('should add area', () => {
      expect(addArea(startingSpec, { markType: 'area', idKey: MARK_ID })).toStrictEqual(defaultSpec);
    });

    test('metricStart defined but valueEnd not defined, should default to value', () => {
      expect(addArea(startingSpec, { markType: 'area', idKey: MARK_ID, metricStart: 'test' })).toStrictEqual(
        defaultSpec
      );
    });
  });

  describe('addData()', () => {
    let baseData: Data[];

    beforeEach(() => {
      baseData = initializeSpec().data ?? [];
    });
    test('basic', () => {
      expect(addData(startingSpec.data ?? [], defaultAreaOptions)).toStrictEqual(defaultSpec.data);
    });

    test('scaleTypes "point" and "linear" should not add timeunit transforms return the original data', () => {
      expect(
        addData(baseData, { ...defaultAreaOptions, scaleType: 'point' })[0].transform?.find(
          (t) => t.type === 'timeunit'
        )
      ).toBeUndefined();
      expect(
        addData(baseData, { ...defaultAreaOptions, scaleType: 'linear' })[0].transform?.find(
          (t) => t.type === 'timeunit'
        )
      ).toBeUndefined();
    });
  });

  describe('addSignals()', () => {
    test('no children: should return nothing', () => {
      expect(addSignals(defaultSignals, defaultAreaOptions)).toStrictEqual(defaultSignals);
    });

    test('children: should add signals', () => {
      const signals = addSignals(defaultSignals, { ...defaultAreaOptions, chartInspects: [{}] });
      expect(signals).toHaveLength(defaultSignals.length + 2);
      expect(signals[0]).toHaveProperty('name', CONTROLLED_HIGHLIGHTED_ITEM);
      expect(signals[2]).toHaveProperty('name', CONTROLLED_HIGHLIGHTED_SERIES);
      expect(signals[3]).toHaveProperty('name', SELECTED_ITEM);
      expect(signals[4]).toHaveProperty('name', SELECTED_SERIES);
      expect(signals[5]).toHaveProperty('name', SELECTED_GROUP);
      expect(signals[11]).toHaveProperty('name', `${defaultAreaOptions.name}_${HOVERED_ITEM}`);
      expect(signals[11].on).toHaveLength(2);
      expect(signals[12]).toHaveProperty('name', `${defaultAreaOptions.name}_controlledHoveredId`);
    });

    test('should exclude data with key from update if inspect has excludeDataKey', () => {
      const signals = addSignals(defaultSignals, {
        ...defaultAreaOptions,
        chartInspects: [{ excludeDataKeys: ['excludeFromTooltip'] }],
      });
      expect(signals).toHaveLength(defaultSignals.length + 2);
      const hoverSignal = signals.find((signal) => signal.name === `${defaultAreaOptions.name}_${HOVERED_ITEM}`);
      expect(hoverSignal).toBeDefined();
      expect(hoverSignal?.on?.[0]).toHaveProperty('events', '@area0_voronoi:mouseover');
      expect(hoverSignal?.on?.[0]).toHaveProperty('update', '(datum.datum.excludeFromTooltip) ? null : datum.datum');
    });

    test('should add on event to CONTROLLED_HIGHLIGHTED_ITEM signal if highlightedItem is defined and there is an inspect on the area', () => {
      const signals = addSignals(defaultSignals, {
        ...defaultAreaOptions,
        chartInspects: [{}],
        highlightedItem: 'highlightedItem',
      });
      expect(signals).toHaveLength(defaultSignals.length + 2);
      expect(signals[0]).toHaveProperty('name', CONTROLLED_HIGHLIGHTED_ITEM);
      expect(signals[0]).toHaveProperty('on');
      expect(signals[0].on).toHaveLength(1);
      expect(signals.at(-2)).toHaveProperty('name', `${defaultAreaOptions.name}_${HOVERED_ITEM}`);
      expect(signals.at(-1)).toHaveProperty('name', `${defaultAreaOptions.name}_controlledHoveredId`);
      // the voronoi covers the fill, so leaving it must clear the inspect-driven hover
      expect(signals.at(-1)?.on).toEqual([{ events: '@area0_voronoi:mouseout', update: 'null' }]);
    });
  });

  describe('addSignals() with highlightedItem and no children', () => {
    test('should not add the hovered item or controlled hovered id signals', () => {
      const signals = addSignals(defaultSignals, { ...defaultAreaOptions, highlightedItem: 'highlightedItem' });
      expect(signals.find((signal) => signal.name === `area0_${HOVERED_ITEM}`)).toBeUndefined();
      expect(signals.find((signal) => signal.name === 'area0_controlledHoveredId')).toBeUndefined();
    });
  });

  describe('addHighlightedItemEvents()', () => {
    test('should do nothing if there is no highlightedItem signal', () => {
      const signals = [];
      expect(addHighlightedItemEvents(signals, 'area0'));
      expect(signals).toHaveLength(0);
    });

    test('should add an on mouseover event', () => {
      const signals = structuredClone(defaultSignals);
      addHighlightedItemEvents(signals, 'area0');
      expect(signals[0].on).toHaveLength(1);
      expect(signals[0].on?.[0]).toStrictEqual({
        events: '@area0:mouseover',
        update: 'null',
      });
    });

    test('should add not add the on property if it already exists', () => {
      const signals = [
        { ...getGenericValueSignal(CONTROLLED_HIGHLIGHTED_ITEM), on: [{ events: 'test', update: 'test' }] },
      ];
      addHighlightedItemEvents(signals, 'area0');
      expect(signals[0].on).toHaveLength(2);
    });
  });

  describe('setScales()', () => {
    test('time', () => {
      expect(setScales(startingSpec.scales ?? [], defaultAreaOptions)).toStrictEqual(defaultSpec.scales);
    });

    test('linear', () => {
      expect(setScales(startingSpec.scales ?? [], { ...defaultAreaOptions, scaleType: 'linear' })).toStrictEqual([
        defaultSpec.scales?.[0],
        defaultLinearScale,
        defaultSpec.scales?.[2],
      ]);
    });

    test('point', () => {
      expect(setScales(startingSpec.scales ?? [], { ...defaultAreaOptions, scaleType: 'point' })).toStrictEqual([
        defaultSpec.scales?.[0],
        defaultPointScale,
        defaultSpec.scales?.[2],
      ]);
    });
  });

  describe('addAreaMarks()', () => {
    test('basic', () => {
      expect(addAreaMarks([], defaultAreaOptions)).toStrictEqual(defaultSpec.marks);
    });

    test.each([
      { metricStart: undefined, metricEnd: undefined, bottom: 'value0', top: 'value1' },
      { metricStart: 'low', metricEnd: 'high', bottom: 'low', top: 'high' },
    ])(
      'should use the series axis for areas and interaction marks ($top)',
      ({ metricStart, metricEnd, bottom, top }) => {
        const marks = addAreaMarks([], {
          ...defaultAreaOptions,
          dualMetricAxis: true,
          chartInspects: [{}],
          chartPopovers: [{}],
          metricStart,
          metricEnd,
        });
        const group = marks[0] as GroupMark;
        const yEncoding = (field: string) => [
          { test: 'datum.rscSeriesId === lastRscSeriesId', scale: 'yLinearSecondary', field },
          { scale: 'yLinearPrimary', field },
        ];
        const area = group.marks?.find(({ name }) => name === 'area0');
        const anchor = group.marks?.find(({ name }) => name === 'area0_anchorPoint');
        const point = marks.find(({ name }) => name === 'area0_point');
        const border = marks.find(({ name }) => name === 'area0_selectBorder');
        expect(area?.encode?.update).toHaveProperty('y', yEncoding(bottom));
        expect(area?.encode?.update).toHaveProperty('y2', yEncoding(top));
        expect(anchor?.encode?.update).toHaveProperty('y', yEncoding(top));
        expect(point?.encode?.update).toHaveProperty('y', yEncoding(top));
        expect(border?.encode?.update).toHaveProperty('y', yEncoding(bottom));
        expect(border?.encode?.update).toHaveProperty('y2', yEncoding(top));
      }
    );

    test('linear', () => {
      const groupMark: GroupMark = defaultSpec.marks?.[0] as GroupMark;

      expect(addAreaMarks([], { ...defaultAreaOptions, scaleType: 'linear' })).toStrictEqual([
        {
          ...groupMark,
          marks: [
            {
              ...groupMark.marks?.[0],
              encode: {
                ...groupMark.marks?.[0].encode,
                update: {
                  ...groupMark.marks?.[0]?.encode?.update,
                  x: { scale: 'xLinear', field: DEFAULT_TIME_DIMENSION },
                },
              },
            },
          ],
        },
        ...getDefaultHoverMarks({ scale: 'xLinear', field: DEFAULT_TIME_DIMENSION }),
      ]);
    });
  });

  describe('dual-axis Area runtime', () => {
    const data = [
      { x: 1, series: 'A', value: 100, low: 80, high: 120 },
      { x: 2, series: 'A', value: 150, low: 120, high: 180 },
      { x: 1, series: 'B', value: 200, low: 180, high: 220 },
      { x: 2, series: 'B', value: 250, low: 220, high: 280 },
      { x: 1, series: 'C', value: 2, low: 1, high: 3 },
      { x: 2, series: 'C', value: 3, low: 2, high: 4 },
    ];

    beforeAll(() => {
      Object.entries(getExpressionFunctions()).forEach(([name, fn]) => expressionFunction(name, fn));
      expressionFunction('rscContainerWidth', () => 480);
    });

    test.each([
      { dualMetricAxis: false, rescale: false },
      { dualMetricAxis: false, rescale: true },
      { dualMetricAxis: true, rescale: false },
      { dualMetricAxis: true, rescale: true },
    ])(
      'draws anomaly ranges and hollow points (dual: $dualMetricAxis, rescale: $rescale)',
      async ({ dualMetricAxis, rescale }) => {
        const rows = [
          { x: 1, series: 'A', value: 10, low: 0, expected: 8, lower: 4, upper: 12, anomaly: true },
          { x: 2, series: 'A', value: 20, low: 0, expected: 17, lower: null, upper: 25 },
          { x: 3, series: 'A', value: null, low: null, expected: null, lower: null, upper: null },
          { x: 1, series: 'B', value: 100, low: 0, expected: 90, lower: 50, upper: 150 },
          { x: 2, series: 'B', value: 200, low: 0, expected: 180, lower: 130, upper: 300, anomaly: true },
        ];
        const spec = buildSpec({
          marks: [
            {
              markType: 'area',
              dimension: 'x',
              scaleType: 'linear',
              metricStart: 'low',
              metricEnd: 'value',
              dualMetricAxis,
              staticPoint: 'anomaly',
              staticPointStyle: 'hollow',
              chartInspects: [{}],
              metricRanges: [
                {
                  metric: 'expected',
                  metricStart: 'lower',
                  metricEnd: 'upper',
                  lineOpacity: 0.5,
                  displayOnHover: true,
                  scaleAxisToFit: rescale,
                },
              ],
            },
          ],
          axes: [{ position: 'left' }, ...(dualMetricAxis ? [{ position: 'right' as const }] : [])],
          legends: [{ position: 'top', isToggleable: true }],
        });
        spec.autosize = { type: 'fit', contains: 'padding', resize: true };
        const view = new View(parse(spec, getChartConfig(undefined, 'light')), { renderer: 'none' })
          .width(600)
          .height(400)
          .insert(TABLE, rows);
        try {
          await view.runAsync();
          const rangeData = 'area0MetricRange0_highlightedData';
          expect(view.data(rangeData)).toHaveLength(0);
          expect(view.data('area0_staticPointData')).toHaveLength(2);
          if (dualMetricAxis) {
            expect(view.scale('yLinearPrimary').domain().at(-1)).toBe(rescale ? 26 : 20);
            expect(view.scale('yLinearSecondary').domain().at(-1)).toBe(rescale ? 300 : 200);
          } else {
            expect(view.scale('yLinear').domain().at(-1)).toBe(rescale ? 300 : 200);
          }
          const beforeHover = [view.signal('width'), view.signal('height')];
          const point = view.data(FILTERED_TABLE).find((row) => row.series === 'A' && row.x === 1);
          // ChartInspect hover only sets controlledHoveredId; the fill's hoveredItem stays empty.
          await view.signal('area0_controlledHoveredId', point[MARK_ID]).runAsync();
          expect(view.data(rangeData).every((row) => row.series === 'A')).toBe(true);
          expect(view.data(rangeData)).toHaveLength(3);
          const svg = await view.toSVG();
          expect(svg).toContain('area0MetricRange0_line');
          expect(svg).not.toMatch(/NaN|Infinity/);
          expect([view.signal('width'), view.signal('height')]).toEqual(beforeHover);
          type SceneNode = { name?: string; items: SceneNode[]; defined?: boolean; fill?: string; y?: number };
          const findScene = (scene: SceneNode, name: string): SceneNode | undefined =>
            scene.name === name ? scene : scene.items?.map((item) => findScene(item, name)).find(Boolean);
          const { root } = view.scenegraph() as unknown as { root: SceneNode };
          const band = findScene(root, 'area0MetricRange0_area');
          const expected = findScene(root, 'area0MetricRange0_line');
          expect(band?.items.map((item) => item.defined)).toEqual([true, false, false]);
          expect(expected?.items.map((item) => item.defined)).toEqual([true, true, false]);
          expect(expected?.items[0].y).toBe(view.scale(dualMetricAxis ? 'yLinearPrimary' : 'yLinear')(8));
          const markers = findScene(root, 'area0_staticPoints');
          expect(markers?.items.map((item) => item.fill)).toEqual(['white', 'white']);
          await view.signal('area0_controlledHoveredId', null).runAsync();
          expect(view.data(rangeData)).toHaveLength(0);
          await view.signal('hiddenSeries', ['A']).runAsync();
          expect(view.data(rangeData)).toHaveLength(2);
          expect(view.data(rangeData).every((row) => row.series === 'B')).toBe(true);
          expect(view.data('area0_staticPointData')).toHaveLength(1);
          expect(findScene(root, 'area0MetricRange0_line')?.items[0].y).toBe(
            view.scale(dualMetricAxis ? 'yLinearSecondary' : 'yLinear')(90)
          );
          await view.signal('hiddenSeries', ['A', 'B']).runAsync();
          expect(view.data(rangeData)).toHaveLength(0);
          expect(view.data('area0_staticPointData')).toHaveLength(0);
        } finally {
          view.finalize();
        }
      }
    );

    test('hovers the nearest point so near-zero areas stay reachable', async () => {
      const rows = [
        { x: 1, series: 'A', value: 100, low: 0 },
        { x: 2, series: 'A', value: 100, low: 0 },
        { x: 1, series: 'B', value: 1, low: 0 },
        { x: 2, series: 'B', value: null, low: null },
      ];
      const spec = buildSpec({
        marks: [
          {
            markType: 'area',
            dimension: 'x',
            scaleType: 'linear',
            metricStart: 'low',
            metricEnd: 'value',
            chartInspects: [{}],
          },
        ],
      });
      const view = new View(parse(spec, getChartConfig(undefined, 'light')), { renderer: 'none' })
        .width(600)
        .height(400)
        .insert(TABLE, rows);
      try {
        await view.runAsync();
        type VoronoiCell = { datum: { datum: Record<string, unknown> }; bounds: { y1: number } };
        type SceneNode = { name?: string; items: (SceneNode & VoronoiCell)[] };
        const findScene = (scene: SceneNode, name: string): SceneNode | undefined =>
          scene.name === name ? scene : scene.items?.map((item) => findScene(item, name)).find(Boolean);
        const { root } = view.scenegraph() as unknown as { root: SceneNode };
        const cells = findScene(root, 'area0_voronoi')?.items ?? [];
        // null tops get no cell
        expect(cells.map(({ datum }) => [datum.datum.series, datum.datum.x])).toEqual([
          ['A', 1],
          ['A', 2],
          ['B', 1],
        ]);
        const nearZero = cells.find(({ datum }) => datum.datum.series === 'B');
        // B's fill is a sliver at the bottom, but its cell reaches halfway up to A
        expect(nearZero?.bounds.y1).toBeLessThanOrEqual(view.scale('yLinear')(51));
      } finally {
        view.finalize();
      }
    });

    test.each([
      { label: 'shared axis', dualMetricAxis: false, withAxes: true },
      { label: 'dual axes', dualMetricAxis: true, withAxes: true },
      { label: 'shared axis without axes', dualMetricAxis: false, withAxes: false },
      { label: 'dual scales without axes', dualMetricAxis: true, withAxes: false },
      { label: 'custom symbol size', dualMetricAxis: false, withAxes: true, symbol: { size: 400, strokeWidth: 6 } },
      { label: 'floating band', dualMetricAxis: false, withAxes: true, floating: true },
      { label: 'shared axis with top legend', dualMetricAxis: false, withAxes: true, withLegend: true },
      { label: 'dual axes with top legend', dualMetricAxis: true, withAxes: true, withLegend: true },
      {
        label: 'floating band with top legend',
        dualMetricAxis: true,
        withAxes: true,
        floating: true,
        withLegend: true,
      },
      {
        label: 'Unstacked time Area with top legend',
        dualMetricAxis: true,
        withAxes: true,
        withLegend: true,
        unstacked: true,
      },
    ])(
      'keeps the plot size stable at plot boundaries ($label)',
      async ({ dualMetricAxis, withAxes, symbol, floating, withLegend, unstacked }) => {
        const spec = buildSpec({
          marks: [
            {
              markType: 'area',
              dimension: 'x',
              scaleType: unstacked ? 'time' : 'linear',
              dualMetricAxis,
              chartInspects: [{}],
              ...(unstacked
                ? { metricStart: 'low', metricEnd: 'value' }
                : floating
                ? { metricStart: 'low', metricEnd: 'high' }
                : {}),
            },
          ],
          axes: unstacked
            ? [
                { position: 'bottom', labelFormat: 'time', granularity: 'day', grid: true },
                { position: 'left', grid: true, range: [0, 247] },
                { position: 'right', range: [0, 3] },
              ]
            : withAxes
            ? [{ position: 'left' }, ...(dualMetricAxis ? [{ position: 'right' as const }] : [])]
            : [],
          legends: withLegend ? [{ position: 'top', isToggleable: false }] : [],
        });
        spec.autosize = { type: 'fit', contains: 'padding', resize: true };
        const config = getChartConfig(undefined, 'light');
        if (symbol) config.symbol = { ...config.symbol, ...symbol };
        const view = new View(parse(spec, config), { renderer: 'none' })
          .width(600)
          .height(400)
          .insert(
            TABLE,
            structuredClone(data).map((row) => ({
              ...row,
              ...(row.series === 'B' && row.x === 2 ? { value: 247 } : {}),
              ...(unstacked ? { low: 0, x: Date.UTC(2025, 0, row.x) } : {}),
            }))
          );
        try {
          await view.runAsync();
          const size = [view.signal('width'), view.signal('height')];
          const points = view.data(FILTERED_TABLE);
          const top = unstacked ? 'value' : floating ? 'high' : 'value1';
          const yPositions = points.map((point) => {
            let scale = 'yLinear';
            if (dualMetricAxis) {
              scale = point[SERIES_ID] === view.signal('lastRscSeriesId') ? 'yLinearSecondary' : 'yLinearPrimary';
            }
            return view.scale(scale)(point[top]);
          });
          expect(Math.min(...yPositions)).toBe(0);
          for (const point of points) {
            await view
              .signal('area0_hoveredItem', point)
              .signal('area0_controlledHoveredId', point[MARK_ID])
              .runAsync();
            expect(view.data('area0_highlightedData')).toHaveLength(1);
            expect([view.signal('width'), view.signal('height')]).toEqual(size);
            await view.signal('area0_hoveredItem', null).signal('area0_controlledHoveredId', null).runAsync();
            expect(view.data('area0_highlightedData')).toHaveLength(0);
            expect([view.signal('width'), view.signal('height')]).toEqual(size);
          }
        } finally {
          view.finalize();
        }
      }
    );

    test.each([false, true])('clips off-zero Area baselines to the plot (negative values: %s)', async (negative) => {
      const direction = negative ? -1 : 1;
      const spec = buildSpec({
        marks: [
          {
            markType: 'area',
            dimension: 'x',
            scaleType: 'linear',
            metricStart: 'low',
            metricEnd: 'value',
            dualMetricAxis: true,
            chartInspects: [{}],
            chartPopovers: [{}],
          },
        ],
        axes: [
          { position: 'bottom' },
          { position: 'left', range: negative ? [-250, -100] : [100, 250] },
          { position: 'right', range: negative ? [-3, -2] : [2, 3] },
        ],
        legends: [{ position: 'top', isToggleable: false }],
      });
      spec.autosize = { type: 'fit', contains: 'padding', resize: true };
      const view = new View(parse(spec, getChartConfig(undefined, 'light')), { renderer: 'none' })
        .width(600)
        .height(400)
        .insert(
          TABLE,
          data.map((row) => ({ ...row, low: 0, value: row.value * direction }))
        );
      try {
        await view.runAsync();
        const size = [view.signal('width'), view.signal('height')];
        expect(size[1]).toBeGreaterThan(100);
        const { root } = view.scenegraph() as Scene & { root: Scene };
        const assertClipped = () => {
          const group = root.items[0].items.find((mark) => mark.name === 'area0_group');
          expect(group?.bounds.y1).toBeGreaterThanOrEqual(0);
          expect(group?.bounds.y2).toBeLessThanOrEqual(view.signal('height'));
        };
        assertClipped();
        for (const point of view.data(FILTERED_TABLE)) {
          await view.signal('area0_hoveredItem', point).signal('area0_controlledHoveredId', point[MARK_ID]).runAsync();
          expect(view.data('area0_highlightedData')).toHaveLength(1);
          expect([view.signal('width'), view.signal('height')]).toEqual(size);
          assertClipped();
          await view.signal('area0_hoveredItem', null).signal('area0_controlledHoveredId', null).runAsync();
          expect([view.signal('width'), view.signal('height')]).toEqual(size);
        }
        await view.signal(SELECTED_SERIES, 'A').runAsync();
        const selection = root.items[0].items.find((mark) => mark.name === 'area0_selectBorder');
        expect(view.data('area0_selectedDataSeries')).toHaveLength(2);
        expect(selection?.bounds.y1).toBeGreaterThanOrEqual(0);
        expect(selection?.bounds.y2).toBeLessThanOrEqual(view.signal('height'));
        expect([view.signal('width'), view.signal('height')]).toEqual(size);
      } finally {
        view.finalize();
      }
    });

    test.each(['linear', 'time', 'point'] as const)(
      'stacks only the primary series and preserves axis assignment after hiding series (%s)',
      async (scaleType) => {
        const spec = buildSpec({
          data,
          marks: [{ markType: 'area', dimension: 'x', scaleType, dualMetricAxis: true }],
          axes: [{ position: 'left' }, { position: 'right' }],
        });
        expect(spec.axes?.filter(({ orient }) => orient === 'left').map(({ scale }) => scale)).toContain(
          'yLinearPrimary'
        );
        expect(spec.axes?.filter(({ orient }) => orient === 'right').map(({ scale }) => scale)).toContain(
          'yLinearSecondary'
        );
        const view = new View(parse(spec), { renderer: 'none' }).insert(TABLE, structuredClone(data));
        try {
          await view.runAsync();
          const rows = view.data(FILTERED_TABLE);
          expect(rows.find((row) => row.series === 'C' && Number(row.x) === 1)).toMatchObject({
            value0: 0,
            value1: 2,
          });
          expect(view.scale('yLinearPrimary').domain()).toEqual([0, 400]);
          expect(view.scale('yLinearSecondary').domain()).toEqual([0, 3]);

          await view.signal('hiddenSeries', ['A']).runAsync();
          expect(view.data(FILTERED_TABLE).find((row) => row.series === 'B' && Number(row.x) === 1)).toMatchObject({
            value0: 0,
            value1: 200,
          });
          expect(view.signal('lastRscSeriesId')).toBe('C');
          expect(view.scale('yLinearSecondary').domain()).toEqual([0, 3]);

          await view.signal('hiddenSeries', ['A', 'C']).runAsync();
          expect(view.data('yLinearSecondaryDomain')).toHaveLength(0);
          expect(view.scale('yLinearPrimary').domain()).toEqual([0, 260]);
          expect(view.scale('yLinearSecondary').domain()).toEqual([0, 1]);

          await view.signal('hiddenSeries', ['A', 'B', 'C']).runAsync();
          expect(view.scale('yLinearPrimary').domain()).toEqual([0, 1]);
          expect(view.scale('yLinearSecondary').domain()).toEqual([0, 1]);

          await view.signal('hiddenSeries', []).runAsync();
          expect(view.scale('yLinearPrimary').domain()).toEqual([0, 400]);
          expect(view.scale('yLinearSecondary').domain()).toEqual([0, 3]);
        } finally {
          view.finalize();
        }
      }
    );

    test('floating bands use independent bounds without stacking', async () => {
      const spec = buildSpec({
        data,
        marks: [
          {
            markType: 'area',
            dimension: 'x',
            scaleType: 'linear',
            dualMetricAxis: true,
            metricStart: 'low',
            metricEnd: 'high',
            chartInspects: [{}],
            chartPopovers: [{}],
          },
        ],
        axes: [{ position: 'left' }, { position: 'right' }],
      });
      const view = new View(parse(spec), { renderer: 'none' }).insert(TABLE, structuredClone(data));
      try {
        await view.runAsync();
        expect(view.scale('yLinearPrimary').domain()).toEqual([0, 280]);
        expect(view.scale('yLinearSecondary').domain()).toEqual([0, 4]);
        expect(view.data(FILTERED_TABLE)[0]).not.toHaveProperty('value0');
      } finally {
        view.finalize();
      }
    });

    test.each([{ series: ['A', 'C'] }, { series: ['C'] }, { series: [] }])(
      'handles $series without invalid axis domains',
      async ({ series }) => {
        const spec = buildSpec({
          marks: [{ markType: 'area', dimension: 'x', scaleType: 'linear', dualMetricAxis: true }],
          axes: [{ position: 'left' }, { position: 'right' }],
        });
        const values = data.filter((row) => series.includes(row.series));
        const view = new View(parse(spec), { renderer: 'none' }).insert(TABLE, structuredClone(values));
        try {
          await view.runAsync();
          expect(view.scale('yLinearPrimary').domain().every(Number.isFinite)).toBe(true);
          expect(view.scale('yLinearSecondary').domain().every(Number.isFinite)).toBe(true);
          if (series.includes('C')) {
            expect(view.data(FILTERED_TABLE).find((row) => row.series === 'C')).toMatchObject({
              value0: 0,
              value1: 2,
            });
          }
        } finally {
          view.finalize();
        }
      }
    );
  });

  describe('stacked area runtime', () => {
    beforeAll(() => {
      Object.entries(getExpressionFunctions()).forEach(([name, fn]) => expressionFunction(name, fn));
      expressionFunction('rscContainerWidth', () => 480);
    });

    test('offsets stacked ranges by the visible series below and restacks when one is hidden', async () => {
      const rows = [
        { x: 1, series: 'A', value: 100, expected: 90, lower: 80, upper: 110 },
        { x: 1, series: 'B', value: 50, expected: 40, lower: null, upper: 60 },
        { x: 2, series: 'A', value: 120, expected: 100, lower: 90, upper: 130 },
        { x: 2, series: 'B', value: 70, expected: 60, lower: 50, upper: 300 },
      ];
      const spec = buildSpec({
        marks: [
          {
            markType: 'area',
            dimension: 'x',
            scaleType: 'linear',
            metricRanges: [{ metric: 'expected', metricStart: 'lower', metricEnd: 'upper', scaleAxisToFit: true }],
          },
        ],
        axes: [{ position: 'left' }],
        legends: [{ position: 'top', isToggleable: true }],
      });
      const view = new View(parse(spec), { renderer: 'none' }).insert(TABLE, rows);
      try {
        await view.runAsync();
        const ranges = () =>
          view
            .data(FILTERED_TABLE)
            .map((row) => [row.area0_expectedStacked, row.area0_lowerStacked, row.area0_upperStacked]);
        expect(ranges()).toEqual([
          [90, 80, 110],
          [140, null, 160],
          [100, 90, 130],
          [180, 170, 420],
        ]);
        expect(view.scale('yLinear').domain().at(-1)).toBeGreaterThanOrEqual(420);
        await view.signal('hiddenSeries', ['A']).runAsync();
        expect(ranges()).toEqual([
          [40, null, 60],
          [60, 50, 300],
        ]);
      } finally {
        view.finalize();
      }
    });

    test('stacks each dimension value to 1, keeps all-zero stacks finite and restacks hidden series', async () => {
      const rows = [
        { x: 1, series: 'A', value: 100, expected: 90, lower: 80, upper: 110 },
        { x: 1, series: 'B', value: 300, expected: 280, lower: 250, upper: 320 },
        { x: 2, series: 'A', value: 0, expected: 0, lower: 0, upper: 0 },
        { x: 2, series: 'B', value: 0, expected: 0, lower: 0, upper: 0 },
      ];
      const spec = buildSpec({
        marks: [
          {
            markType: 'area',
            dimension: 'x',
            scaleType: 'linear',
            stackMode: 'percent',
            metricRanges: [{ metric: 'expected', metricStart: 'lower', metricEnd: 'upper', scaleAxisToFit: true }],
          },
        ],
        axes: [{ position: 'left' }],
        legends: [{ position: 'top', isToggleable: true }],
      });
      const view = new View(parse(spec), { renderer: 'none' }).insert(TABLE, rows);
      try {
        await view.runAsync();
        const stack = () =>
          view.data(FILTERED_TABLE).map(({ x, series, value0, value1 }) => ({ x, series, value0, value1 }));
        expect(stack()).toEqual([
          { x: 1, series: 'A', value0: 0, value1: 0.25 },
          { x: 1, series: 'B', value0: 0.25, value1: 1 },
          { x: 2, series: 'A', value0: 0, value1: 0 },
          { x: 2, series: 'B', value0: 0, value1: 0 },
        ]);
        expect(view.scale('yLinear').domain()).toEqual([0, 1]);
        expect(spec.marks?.some((mark) => mark.name?.includes('MetricRange'))).toBe(false);
        await view.signal('hiddenSeries', ['A']).runAsync();
        expect(stack()).toEqual([
          { x: 1, series: 'B', value0: 0, value1: 1 },
          { x: 2, series: 'B', value0: 0, value1: 0 },
        ]);
      } finally {
        view.finalize();
      }
    });

    test('ignores stackMode on floating areas', () => {
      const data = addData(initializeSpec().data ?? [], {
        ...defaultAreaOptions,
        metricStart: 'low',
        metricEnd: 'high',
        stackMode: 'percent',
      });
      expect(JSON.stringify(data)).not.toContain('normalize');
    });
  });

  describe('getHoverPointMetric()', () => {
    test('should use the stacked top edge for a stacked area', () => {
      expect(getHoverPointMetric(defaultAreaOptions)).toBe(`${DEFAULT_METRIC}1`);
    });

    test('should use metricEnd for a floating band', () => {
      expect(getHoverPointMetric({ ...defaultAreaOptions, metricStart: 'low', metricEnd: 'high' })).toBe('high');
    });
  });

  describe('hover marks on a floating band', () => {
    test('should position the hover and anchor points on metricEnd', () => {
      const marks = addAreaMarks([], {
        ...defaultAreaOptions,
        chartInspects: [{}],
        metricStart: 'low',
        metricEnd: 'high',
      });
      const groupMark = marks[0] as GroupMark;
      const anchorPoint = groupMark.marks?.find((mark) => mark.name === 'area0_anchorPoint');
      const hoverPoint = marks.find((mark) => mark.name === 'area0_point');
      expect(anchorPoint?.encode?.update).toHaveProperty('y', { scale: 'yLinear', field: 'high' });
      expect(hoverPoint?.encode?.update).toHaveProperty('y', { scale: 'yLinear', field: 'high' });
    });
  });
});
