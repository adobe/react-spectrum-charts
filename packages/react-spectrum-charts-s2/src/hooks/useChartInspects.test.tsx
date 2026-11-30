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
import { createElement } from 'react';

import { renderHook } from '@testing-library/react';

import { Bar, ChartInspect, Donut, Line } from '../components/index.js';
import { ChartChildElement } from '../types/index.js';
import useChartInspects from './useChartInspects.js';

const run = (children: ChartChildElement[]) => renderHook(() => useChartInspects(children)).result.current;
const callback = () => null;

describe('useChartInspects', () => {
  test('uses the donut color and metric keys for default content', () => {
    const [detail] = run([createElement(Donut, { color: 'browser', metric: 'count' }, createElement(ChartInspect))]);
    expect(detail.defaultDonutContent).toEqual({
      colorKey: 'browser',
      metricKey: 'count',
      percentKey: 'donut0_arcPercent',
    });
  });

  test('falls back to default color and metric keys', () => {
    const [detail] = run([createElement(Donut, {}, createElement(ChartInspect))]);
    expect(detail.defaultDonutContent).toEqual({
      colorKey: 'series',
      metricKey: 'value',
      percentKey: 'donut0_arcPercent',
    });
  });

  test('sets the boolean data name for boolean donuts', () => {
    const [detail] = run([createElement(Donut, { isBoolean: true }, createElement(ChartInspect))]);
    expect(detail.defaultDonutContent?.booleanDataName).toBe('donut0_booleanData');
  });

  test('uses children instead of the default content when provided', () => {
    const details = run([createElement(Donut, {}, <ChartInspect>{callback}</ChartInspect>)]);
    expect(details).toHaveLength(1);
    expect(details[0].callback).toBe(callback);
    expect(details[0].defaultDonutContent).toBeUndefined();
  });

  test('ignores a non-donut child without children', () => {
    expect(run([createElement(Bar, {}, createElement(ChartInspect))])).toHaveLength(0);
  });

  test('shows the series list for a line inspect without children', () => {
    const [detail] = run([createElement(Line, { color: 'series', metric: 'visits' }, createElement(ChartInspect))]);
    expect(detail.showLineSeriesList).toBe(true);
    expect(detail.line).toEqual({
      colorKey: 'series',
      colorValue: undefined,
      dimensionKey: 'datetime',
      metricKey: 'visits',
      scaleType: 'time',
    });
  });

  test('keeps the line options but not the series list for a line inspect with children', () => {
    const [detail] = run([createElement(Line, {}, <ChartInspect>{callback}</ChartInspect>)]);
    expect(detail.showLineSeriesList).toBe(false);
    expect(detail.line).toHaveProperty('metricKey', 'value');
  });

  test('does not add default donut content for non-donut marks', () => {
    const [detail] = run([createElement(Bar, {}, <ChartInspect>{callback}</ChartInspect>)]);
    expect(detail.defaultDonutContent).toBeUndefined();
  });
});
