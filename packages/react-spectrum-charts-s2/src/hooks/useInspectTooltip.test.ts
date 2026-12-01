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
import { renderHook } from '@testing-library/react';
import { Item, View, expressionFunction, parse } from 'vega';
import { Handler, Options as TooltipOptions } from 'vega-tooltip';

import { TABLE, TOOLTIP_DELAY } from '@spectrum-charts/core-s2/constants';
import { buildSpec, getExpressionFunctions, getLineHoverPoint } from '@spectrum-charts/vega-spec-builder-s2';

import { useChartContext } from '../context/RscChartContext.js';
import { getGroupOffset, isItemSceneItem } from '../utils/markClickUtils.js';
import useInspectTooltip from './useInspectTooltip.js';

jest.mock('../context/RscChartContext', () => ({
  useChartContext: jest.fn(),
}));

jest.mock('vega-tooltip', () => ({
  Handler: jest.fn().mockImplementation(() => ({ call: jest.fn() })),
}));

const mockUseChartContext = jest.mocked(useChartContext);
const MockHandler = jest.mocked(Handler);
const mockSetHoveredAxisLabel = jest.fn();
const chartView: { current: View | undefined } = { current: undefined };
const view = {} as View;

const axisLabelItem = {
  mark: { role: 'axis-label', group: {} },
  bounds: { x1: 0, x2: 10, y1: 0, y2: 20 },
  datum: {},
} as unknown as Item;
const barItem = { mark: { name: 'bar0' }, bounds: { x1: 0, x2: 0, y1: 0, y2: 0 }, datum: {} } as unknown as Item;
const legendItem = { mark: { name: 'legend0' }, tooltip: 'Series A', datum: {} } as unknown as Item;

const renderTooltip = (inspectOptions: TooltipOptions = {}) =>
  renderHook(({ options }) => useInspectTooltip(options), { initialProps: { options: inspectOptions } });

const getInspectCall = (index = 0) => MockHandler.mock.results[index].value.call as jest.Mock;

describe('useInspectTooltip', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    chartView.current = undefined;
    mockUseChartContext.mockReturnValue({
      chartView,
      setHoveredAxisLabel: mockSetHoveredAxisLabel,
    } as unknown as ReturnType<typeof useChartContext>);
  });

  test('hovering an axis label sets hoveredAxisLabel with the item bounds and tooltip content', () => {
    const { result } = renderTooltip();

    result.current(view, { type: 'pointermove' } as MouseEvent, axisLabelItem, 'Category A');

    expect(mockSetHoveredAxisLabel).toHaveBeenCalledWith({
      bounds: { x1: 0, x2: 10, y1: 0, y2: 20 },
      content: 'Category A',
    });
    expect(getInspectCall()).not.toHaveBeenCalled();
  });

  test('hovering a non-axis-label item clears hoveredAxisLabel and shows the inspect tooltip', () => {
    const { result } = renderTooltip();
    const event = { type: 'mouseout' } as MouseEvent;

    result.current(view, event, barItem, 'value');

    expect(mockSetHoveredAxisLabel).toHaveBeenCalledWith(null);
    expect(getInspectCall()).toHaveBeenCalledWith(view, event, barItem, 'value');
  });

  test('shows native inspect immediately without waiting for a pointer dataflow', () => {
    const activeView = new View(parse({}), { renderer: 'none' });
    chartView.current = activeView;
    const { result } = renderTooltip();
    const event = new MouseEvent('pointermove');
    const item = { ...barItem, tooltip: { id: 'current' } };
    try {
      result.current(view, event, item, item.tooltip);
      expect(getInspectCall()).toHaveBeenLastCalledWith(view, event, item, { id: 'current' });
      result.current(view, new MouseEvent('pointerout'), item, null);
      expect(getInspectCall()).toHaveBeenCalledTimes(2);
      expect(getInspectCall()).toHaveBeenLastCalledWith(view, expect.anything(), item, null);
    } finally {
      activeView.finalize();
    }
  });

  test('native curve events inspect the nearest eligible point before updating the hover signal', async () => {
    Object.entries(getExpressionFunctions('en-US')).forEach(([name, fn]) => expressionFunction(name, fn));
    expressionFunction('rscContainerWidth', () => 360);
    const data = [
      { id: 'a1', datetime: 1, value: 20, series: 'a' },
      { id: 'a2', datetime: 2, value: 200, series: 'a' },
      { id: 'a3', datetime: 3, value: 40, series: 'a' },
      { id: 'b1', datetime: 1, value: 50, series: 'b' },
      { id: 'b2', datetime: 2, value: 60, series: 'b' },
      { id: 'b3', datetime: 3, value: 70, series: 'b' },
    ];
    const spec = buildSpec({
      data,
      idKey: 'id',
      animations: false,
      axes: [{ position: 'left', range: [0, 100] }],
      marks: [
        { markType: 'line', color: 'series', scaleType: 'linear', interactionMode: 'adaptive', chartInspects: [{}] },
      ],
    });
    const table = spec.data?.find(({ name }) => name === TABLE);
    if (!table || !('values' in table)) throw new Error('Expected inline table data.');
    table.values = data;
    const { result } = renderTooltip();
    const container = document.createElement('div');
    const activeView = new View(parse(spec), { renderer: 'svg' })
      .width(360)
      .height(240)
      .tooltip(result.current)
      .initialize(container);
    chartView.current = activeView;
    try {
      await activeView.runAsync();
      const target = container.querySelector('g.line0_curveTarget > path');
      if (!target) throw new Error('Expected a native curve target.');
      const items: unknown = Reflect.get(target, '__data__');
      const item: unknown = Array.isArray(items) ? items[0] : items;
      if (!isItemSceneItem(item)) throw new Error('Expected a native curve scene item.');
      const selected = getLineHoverPoint(item.mark.group, activeView.width());
      const first = getLineHoverPoint(item.mark.group, 0);
      if (!selected || !first) throw new Error('Expected eligible native points.');
      const pointer = {
        bubbles: true,
        clientX: first.x + (selected.x - first.x) * 0.6 + activeView.origin()[0] + getGroupOffset(item).x,
        clientY: 100,
      };
      target.dispatchEvent(new MouseEvent('pointermove', pointer));
      expect(getInspectCall()).toHaveBeenCalledTimes(1);
      const call = getInspectCall().mock.calls[0];
      expect(call[2]?.datum?.id).toBe('a3');
      expect(call[2] === selected).toBe(true);
      expect(call[3]).toMatchObject({ id: 'a3', rscHoverTarget: 'item' });
      expect(activeView.signal('line0_hoveredItem')).toBeNull();
      const other = container.querySelectorAll('g.line0_curveTarget > path')[1];
      other.dispatchEvent(new MouseEvent('pointermove', pointer));
      expect(getInspectCall().mock.calls.at(-1)?.[3]).toMatchObject({ id: 'b2', rscHoverTarget: 'item' });
      other.dispatchEvent(new MouseEvent('mousemove', pointer));
      await activeView.runAsync();
      expect(activeView.signal('line0_hoveredItem')).toMatchObject({ id: 'b2', rscHoverTarget: 'item' });
      target.dispatchEvent(new MouseEvent('mousemove', pointer));
      await activeView.runAsync();
      expect(activeView.signal('line0_hoveredItem')).toMatchObject({ id: 'a3', rscHoverTarget: 'item' });
      target.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
      await activeView.runAsync();
      expect(activeView.signal('line0_hoveredItem')).toBeNull();
    } finally {
      activeView.finalize();
    }
  });

  test('delays legend item tooltips on pointermove', () => {
    jest.useFakeTimers();
    const { result } = renderTooltip();

    result.current(view, { type: 'pointermove' } as MouseEvent, legendItem, 'Series A');
    expect(getInspectCall()).not.toHaveBeenCalled();
    jest.advanceTimersByTime(TOOLTIP_DELAY);

    expect(getInspectCall()).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  test('keeps the same handler across re-renders and uses the latest inspect options', () => {
    const { result, rerender } = renderTooltip({ theme: 'light' });
    const handler = result.current;

    rerender({ options: { theme: 'dark' } });
    result.current(view, { type: 'mouseout' } as MouseEvent, barItem, 'value');

    expect(result.current).toBe(handler);
    expect(MockHandler).toHaveBeenLastCalledWith({ theme: 'dark' });
    expect(getInspectCall(1)).toHaveBeenCalledTimes(1);
    expect(getInspectCall(0)).not.toHaveBeenCalled();
  });
});
