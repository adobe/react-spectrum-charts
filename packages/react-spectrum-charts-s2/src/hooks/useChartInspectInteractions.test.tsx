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

import { COMPONENT_NAME, DIMENSION_HOVER_AREA, FILTERED_TABLE, GROUP_DATA, GROUP_ID } from '@spectrum-charts/core-s2/constants';

import { useChartContext } from '../context/RscChartContext.js';
import { RscChartProps } from '../types/index.js';
import useChartInspectInteractions from './useChartInspectInteractions.js';
import useChartInspects, { InspectDetail } from './useChartInspects.js';

jest.mock('../context/RscChartContext', () => ({
  useChartContext: jest.fn(),
}));

jest.mock('./useChartInspects', () => ({
  __esModule: true,
  default: jest.fn(() => []),
}));

const mockUseChartContext = jest.mocked(useChartContext);
const mockUseChartInspects = jest.mocked(useChartInspects);

const mockSignal = jest.fn();
const mockData = jest.fn();
const mockCallback = jest.fn(() => null);

const baseProps = {
  colorScheme: 'light',
  idKey: 'rscMarkId',
  tooltipAnchor: 'cursor',
  tooltipPlacement: 'top',
} as unknown as RscChartProps;

const defaultInspect: InspectDetail = {
  name: 'line0',
  callback: mockCallback,
  highlightBy: undefined,
  targets: undefined,
};

const baseValue = {
  [COMPONENT_NAME]: 'line0',
  rscMarkId: 'item-1',
};

function makeContext(
  idSignal?: { name: string },
  groupSignal?: { name: string }
) {
  return {
    chartView: { current: { signal: mockSignal, data: mockData } },
    chartId: 'test-chart',
    selectedData: { current: null },
    selectedDataName: { current: '' },
    selectedDataBounds: { current: { x1: 0, x2: 0, y1: 0, y2: 0 } },
    isPopoverOpen: false,
    setIsPopoverOpen: jest.fn(),
    popoverAnchorRef: { current: null },
    hoveredAxisLabel: null,
    setHoveredAxisLabel: jest.fn(),
    controlledHoveredIdSignal: { current: idSignal },
    controlledHoveredGroupSignal: { current: groupSignal },
  };
}

function getFormatTooltip() {
  const { result } = renderHook(() => useChartInspectInteractions(baseProps, [], undefined));
  return result.current.inspectOptions.formatTooltip;
}

const callFormatTooltip = (value: Record<string, unknown>): string | undefined =>
  getFormatTooltip()?.(value, String, 0, '');

describe('useChartInspectInteractions - controlledHoveredIdSignal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseChartInspects.mockReturnValue([defaultInspect]);
  });

  test('calls signal with the idKey value when controlledHoveredIdSignal is set', () => {
    mockUseChartContext.mockReturnValue(makeContext({ name: 'line0_controlledHoveredId' }) as unknown as ReturnType<typeof useChartContext>);
    callFormatTooltip({ ...baseValue });
    expect(mockSignal).toHaveBeenCalledWith('line0_controlledHoveredId', 'item-1');
  });

  test('calls signal with null when idKey is absent from value', () => {
    mockUseChartContext.mockReturnValue(makeContext({ name: 'line0_controlledHoveredId' }) as unknown as ReturnType<typeof useChartContext>);
    callFormatTooltip({ [COMPONENT_NAME]: 'line0' });
    expect(mockSignal).toHaveBeenCalledWith('line0_controlledHoveredId', null);
  });

  test('does not call signal when controlledHoveredIdSignal is not set', () => {
    mockUseChartContext.mockReturnValue(makeContext() as unknown as ReturnType<typeof useChartContext>);
    callFormatTooltip({ ...baseValue });
    expect(mockSignal).not.toHaveBeenCalled();
  });
});

describe('useChartInspectInteractions - controlledHoveredGroupSignal', () => {
  const groupKey = `line0_${GROUP_ID}`;

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseChartInspects.mockReturnValue([defaultInspect]);
  });

  test('calls group signal when value contains a key ending in GROUP_ID', () => {
    mockUseChartContext.mockReturnValue(makeContext(undefined, { name: 'line0_controlledHoveredGroup' }) as unknown as ReturnType<typeof useChartContext>);
    callFormatTooltip({ ...baseValue, [groupKey]: 'group-a' });
    expect(mockSignal).toHaveBeenCalledWith('line0_controlledHoveredGroup', 'group-a');
  });

  test('does not call group signal when no GROUP_ID key exists in value', () => {
    mockUseChartContext.mockReturnValue(makeContext(undefined, { name: 'line0_controlledHoveredGroup' }) as unknown as ReturnType<typeof useChartContext>);
    callFormatTooltip({ ...baseValue }); // no key ending in GROUP_ID
    expect(mockSignal).not.toHaveBeenCalled();
  });

  test('does not call group signal when controlledHoveredGroupSignal is not set', () => {
    mockUseChartContext.mockReturnValue(makeContext() as unknown as ReturnType<typeof useChartContext>);
    callFormatTooltip({ ...baseValue, [groupKey]: 'group-a' });
    expect(mockSignal).not.toHaveBeenCalled();
  });
});

describe('useChartInspectInteractions - highlightBy GROUP_DATA population', () => {
  const groupKey = `line0_${GROUP_ID}`;
  const tableData = [
    { [groupKey]: 'group-a', value: 1 },
    { [groupKey]: 'group-b', value: 2 },
    { [groupKey]: 'group-a', value: 3 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseChartContext.mockReturnValue(makeContext() as unknown as ReturnType<typeof useChartContext>);
    mockData.mockReturnValue(tableData);
  });

  test('filters FILTERED_TABLE into GROUP_DATA when highlightBy is series', () => {
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, highlightBy: 'series' }]);
    const value = { ...baseValue, [groupKey]: 'group-a' };
    callFormatTooltip({ ...value });
    expect(mockData).toHaveBeenCalledWith(FILTERED_TABLE);
    expect(mockCallback).toHaveBeenCalledWith(
      expect.objectContaining({ [GROUP_DATA]: [tableData[0], tableData[2]] })
    );
  });

  test('filters FILTERED_TABLE into GROUP_DATA when highlightBy is dimension', () => {
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, highlightBy: 'dimension' }]);
    const value = { ...baseValue, [groupKey]: 'group-b' };
    callFormatTooltip({ ...value });
    expect(mockData).toHaveBeenCalledWith(FILTERED_TABLE);
    expect(mockCallback).toHaveBeenCalledWith(
      expect.objectContaining({ [GROUP_DATA]: [tableData[1]] })
    );
  });

  test('does not fetch table data when highlightBy is item', () => {
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, highlightBy: 'item' }]);
    callFormatTooltip({ ...baseValue });
    expect(mockData).not.toHaveBeenCalled();
  });

  test('does not fetch table data when highlightBy is undefined', () => {
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, highlightBy: undefined }]);
    callFormatTooltip({ ...baseValue });
    expect(mockData).not.toHaveBeenCalled();
  });
});

describe('useChartInspectInteractions - default donut content', () => {
  const donutInspect: InspectDetail = {
    name: 'donut0',
    callback: undefined,
    defaultDonutContent: { colorKey: 'browser', metricKey: 'count', percentKey: 'donut0_arcPercent' },
    highlightBy: undefined,
    targets: undefined,
  };
  const donutValue = {
    [COMPONENT_NAME]: 'donut0',
    rscMarkId: 'item-1',
    browser: 'Chrome',
    count: 10390,
    donut0_arcPercent: 0.2574,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    const context = makeContext();
    mockUseChartContext.mockReturnValue({
      ...context,
      chartView: { current: { ...context.chartView.current, scale: () => () => '#ff0000' } },
    } as unknown as ReturnType<typeof useChartContext>);
  });

  test('renders the default swatch, series, and percent when no callback is provided', () => {
    mockUseChartInspects.mockReturnValue([donutInspect]);
    const html = callFormatTooltip({ ...donutValue });
    expect(html).toContain('Chrome');
    expect(html).toContain('25.7% (10K)');
    expect(html).toContain('background-color: rgb(255, 0, 0)');
  });

  test('renders only the callback content when no default content is provided', () => {
    const callback = jest.fn(() => <span>custom content</span>);
    mockUseChartInspects.mockReturnValue([{ ...donutInspect, callback, defaultDonutContent: undefined }]);
    const html = callFormatTooltip({ ...donutValue }) ?? '';
    expect(callback).toHaveBeenCalledWith(expect.objectContaining({ browser: 'Chrome' }));
    expect(html).toContain('custom content');
    expect(html).not.toContain('rsc-donut-dialog-content');
  });
});

describe('useChartInspectInteractions - dimension area', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseChartContext.mockReturnValue(makeContext() as unknown as ReturnType<typeof useChartContext>);
  });

  test('returns empty markup when the dimension area inspect has no callback', () => {
    mockUseChartInspects.mockReturnValue([
      { ...defaultInspect, name: 'bar0', callback: undefined, targets: ['dimensionArea'] },
    ]);
    expect(callFormatTooltip({ [COMPONENT_NAME]: `bar0_${DIMENSION_HOVER_AREA}` })).toBe('');
    expect(mockData).not.toHaveBeenCalled();
  });
});

describe('useChartInspectInteractions - line series list', () => {
  const lineRows = [
    { datetime: 1, series: 'a', rscSeriesId: 'a', value: 5 },
    { datetime: 1, series: 'b', rscSeriesId: 'b', value: 20 },
    { datetime: 1, series: 'c', rscSeriesId: 'c', value: 12 },
    { datetime: 2, series: 'a', rscSeriesId: 'a', value: 99 },
  ];
  const line = { colorKey: 'series', dimensionKey: 'datetime', metricKey: 'value', scaleType: 'linear' as const };
  const lineValue = { ...baseValue, ...lineRows[0] };

  beforeEach(() => {
    jest.clearAllMocks();
    mockData.mockReturnValue(lineRows);
    mockSignal.mockImplementation((name: string) => (name === 'hiddenSeries' ? ['c'] : undefined));
    const context = makeContext();
    mockUseChartContext.mockReturnValue({
      ...context,
      chartView: { current: { ...context.chartView.current, scale: () => (series: string) => (series === 'b' ? '#ff0000' : '#00ff00') } },
    } as unknown as ReturnType<typeof useChartContext>);
  });

  test('ranks the visible rows at the hovered dimension into GROUP_DATA', () => {
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, highlightBy: 'dimension', line }]);
    callFormatTooltip({ ...lineValue });
    expect(mockCallback).toHaveBeenCalledWith(expect.objectContaining({ [GROUP_DATA]: [lineRows[1], lineRows[0]] }));
  });

  test('leaves hidden series out of other highlight groups', () => {
    const groupKey = `line0_${GROUP_ID}`;
    mockData.mockReturnValue(lineRows.map((row) => ({ ...row, [groupKey]: 'g' })));
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, highlightBy: 'series', line }]);
    callFormatTooltip({ ...lineValue, [groupKey]: 'g' });
    const [[datum]] = mockCallback.mock.calls as unknown as [[Record<string, { series: string }[]>]];
    expect(datum[GROUP_DATA].map(({ series }) => series)).toStrictEqual(['a', 'b', 'a']);
  });

  test('renders the series list without children', () => {
    mockUseChartInspects.mockReturnValue([
      { ...defaultInspect, callback: undefined, highlightBy: 'dimension', line, showLineSeriesList: true },
    ]);
    const html = callFormatTooltip({ ...lineValue }) ?? '';
    expect(html).toContain('rsc-line-series-list');
    expect(html.indexOf('>b<')).toBeLessThan(html.indexOf('>a<'));
    expect(html).not.toContain('>c<');
    expect(html).toContain('background-color: rgb(255, 0, 0)');
    expect(mockCallback).not.toHaveBeenCalled();
  });

  test('leaves hidden series out of a dimension area group', () => {
    const callback = jest.fn(() => null);
    mockUseChartInspects.mockReturnValue([{ ...defaultInspect, callback, name: 'bar0', targets: ['dimensionArea'] }]);
    callFormatTooltip({ [COMPONENT_NAME]: `bar0_${DIMENSION_HOVER_AREA}`, dimension: 'datetime', datetime: 1 });
    expect(callback).toHaveBeenCalledWith(expect.objectContaining({ [GROUP_DATA]: [lineRows[0], lineRows[1]] }));
  });
});
