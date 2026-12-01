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
import { Scene, SceneGroup, View, expressionFunction, parse } from 'vega';

import { TABLE } from '@spectrum-charts/core-s2/constants';

import { buildSpec } from '../chartSpecBuilder.js';
import { getExpressionFunctions } from '../expressionFunctions/expressionFunctions.js';
import { getLineHoverDatum, getLineHoverPoint } from './adaptiveHoverUtils.js';

describe('native Line hover points', () => {
  let view: View;
  let group: SceneGroup;

  beforeEach(async () => {
    Object.entries(getExpressionFunctions('en-US')).forEach(([name, fn]) => expressionFunction(name, fn));
    expressionFunction('rscContainerWidth', () => 400);
    const data = [
      { id: 'a1', datetime: 1, value: 20, series: 'a' },
      { id: 'a2', datetime: 2, value: 200, series: 'a' },
      { id: 'a3', datetime: 3, value: 30, series: 'a' },
      { id: 'b1', datetime: 1, value: 60, series: 'b' },
      { id: 'b2', datetime: 2, value: 70, series: 'b' },
    ];
    const spec = buildSpec({
      animations: false,
      idKey: 'id',
      data,
      axes: [{ position: 'left', range: [0, 100] }],
      marks: [
        {
          markType: 'line',
          color: 'series',
          primarySeries: ['a'],
          scaleType: 'linear',
          interactionMode: 'adaptive',
          chartInspects: [{}],
        },
      ],
    });
    const table = spec.data?.find(({ name }) => name === TABLE);
    if (!table || !('values' in table)) throw new Error('Expected inline table data.');
    table.values = data;
    view = new View(parse(spec), { renderer: 'none' }).width(400).height(240);
    await view.runAsync();
    const scene: Scene & { root?: Scene } = view.scenegraph();
    const targets = scene.root?.items[0].items.find(({ name }) => name === 'line0_curveTargets');
    if (!targets) throw new Error('Expected native curve targets.');
    group = targets.items[0];
  });

  afterEach(() => view.finalize());

  test('resolves an actual eligible scene item, retaining its native point bounds and inspect payload', () => {
    const points = group.items.find(({ role }) => role === 'rsc-line-hover-points')?.items;
    if (!points) throw new Error('Expected native hover points.');
    expect(points.map(({ datum }) => datum && Reflect.get(datum, 'id'))).toEqual(['a1', 'a3']);
    const point = getLineHoverPoint(group, points[1].x - 1);
    expect(point).toBe(points[1]);
    expect(point?.bounds).toMatchObject({ x1: points[1].x, y1: points[1].y, x2: points[1].x, y2: points[1].y });
    expect(point && Reflect.get(point, 'tooltip')).toMatchObject({ id: 'a3', rscHoverTarget: 'item' });
    expect(getLineHoverDatum(group, points[1].x - 1)).toBe(points[1].datum);
  });

  test('resolves the nearest eligible date on either side of an excluded point', () => {
    const points = group.items.find(({ role }) => role === 'rsc-line-hover-points')?.items;
    if (!points) throw new Error('Expected native hover points.');
    const middle = (points[0].x + points[1].x) / 2;
    expect(getLineHoverDatum(group, middle - 1)).toMatchObject({ id: 'a1' });
    expect(getLineHoverDatum(group, middle + 1)).toMatchObject({ id: 'a3' });
    expect(getLineHoverDatum(group, -10)).toMatchObject({ id: 'a1' });
  });

  test('retains the complete rendered geometry separately from eligible tooltip points', () => {
    const curve = group.items.find(({ role }) => role === 'rsc-line-hover-curve');
    expect(curve?.items.map(({ datum }) => datum && Reflect.get(datum, 'id'))).toEqual(['a1', 'a2', 'a3']);
    expect(curve?.items[0]).toMatchObject({ strokeWidth: 8, fill: null, stroke: 'transparent' });
  });

  test('clears selection when the eligible scene is removed', () => {
    group.items = [];
    expect(getLineHoverPoint(group, 10)).toBeNull();
    expect(getLineHoverDatum(group, 10)).toBeNull();
  });

  test('nearest-date backgrounds retain the selected point geometry for action anchors', () => {
    const scene: Scene & { root?: Scene } = view.scenegraph();
    const points = scene.root?.items[0].items.find(({ name }) => name === 'line0_pointsForVoronoi')?.items;
    if (!points?.length) throw new Error('Expected background hover points.');
    for (const point of points) {
      if (!point.datum) throw new Error('Expected point data.');
      const y = view.scale('yLinear')(Reflect.get(point.datum, 'value'));
      expect(point.y).toBe(y);
      expect(point.bounds.y1).toBe(y);
      expect(point.bounds.y2).toBe(y);
    }
  });

  test('non-primary curves cannot intercept the nearest-date background', () => {
    const scene: Scene & { root?: Scene } = view.scenegraph();
    const other = scene.root?.items[0].items.find(({ name }) => name === 'line0_curveTargets')?.items[1];
    if (!other) throw new Error('Expected the non-primary curve.');
    expect(getLineHoverPoint(other, 100)).toBeNull();
    expect(other.items.find(({ role }) => role === 'rsc-line-hover-curve')?.items[0]).toMatchObject({ stroke: null });
    expect(view.data('line0_adaptiveBackground').every((datum) => datum.series === 'a')).toBe(true);
  });

  test('hiding the primary series removes its background and curve targets', async () => {
    await view.signal('hiddenSeries', ['a']).runAsync();
    expect(view.data('line0_adaptiveBackground')).toHaveLength(0);
    const scene: Scene & { root?: Scene } = view.scenegraph();
    const targets = scene.root?.items[0].items.find(({ name }) => name === 'line0_curveTargets');
    expect(targets?.items).toHaveLength(1);
    expect(targets && getLineHoverPoint(targets.items[0], 100)).toBeNull();
  });

  test.each([
    'linear',
    'monotone',
    'natural',
    'basis',
    'cardinal',
    'catmull-rom',
    'step',
    'step-before',
    'step-after',
  ] as const)('%s native hit geometry follows the entire rendered curve, including null gaps', async (interpolate) => {
    const data = [20, 30, 50, 25, null, 40, 35, 45, 50].map((value, datetime) => ({ value, datetime }));
    const spec = buildSpec({
      data,
      animations: false,
      marks: [{ markType: 'line', scaleType: 'linear', interactionMode: 'adaptive', interpolate, chartInspects: [{}] }],
    });
    const table = spec.data?.find(({ name }) => name === TABLE);
    if (!table || !('values' in table)) throw new Error('Expected inline table data.');
    table.values = data;
    const geometryView = new View(parse(spec), { renderer: 'none' }).width(400).height(240);
    try {
      await geometryView.runAsync();
      const svg = new DOMParser().parseFromString(await geometryView.toSVG(), 'image/svg+xml');
      const line = svg.querySelector('g.line0 > path')?.getAttribute('d');
      const hit = svg.querySelector('g.line0_curveTarget > path')?.getAttribute('d');
      if (!line || !hit) throw new Error('Expected native line and hit paths.');
      const lineSegments = line.match(/M[^M]+/g) ?? [];
      const hitSegments = hit.match(/M[^M]+/g) ?? [];
      expect(lineSegments).toHaveLength(2);
      expect(hitSegments).toHaveLength(2);
      lineSegments.forEach((segment, index) => expect(hitSegments[index].startsWith(segment)).toBe(true));
    } finally {
      geometryView.finalize();
    }
  });
});
