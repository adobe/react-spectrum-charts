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
import { render, screen, within } from '@testing-library/react';
import { View } from 'vega';

import { COLOR_SCALE, FILTERED_TABLE, MARK_ID, SERIES_ID } from '@spectrum-charts/core-s2/constants';
import { getS2ColorValue } from '@spectrum-charts/core-s2/tokens';
import { Datum } from '@spectrum-charts/vega-spec-builder-s2';

import {
  DefaultLineContent,
  LineSeriesList,
  formatLineDimension,
  formatLineSeriesValue,
  getDefaultLineContent,
  getLineDimensionRows,
  getLineSeriesColor,
  getLineSeriesListColumns,
  getLineSeriesRows,
  getVisibleRows,
  rankRowsByMetric,
} from './LineSeriesList.js';

const content: DefaultLineContent = {
  colorKey: 'series',
  dimensionKey: 'datetime',
  metricKey: 'value',
  scaleType: 'time',
};

const asDatum = (row: Record<string, unknown>): Datum => row as Datum;

const day = Date.UTC(2026, 10, 2);
const table: Datum[] = [
  { datetime: day, series: 'a', [SERIES_ID]: 'a', value: 5 },
  { datetime: day, series: 'b', [SERIES_ID]: 'b', value: 20 },
  { datetime: day, series: 'c', [SERIES_ID]: 'c', value: null },
  { datetime: day, series: 'd', [SERIES_ID]: 'd', value: 12 },
  { datetime: day + 86400000, series: 'a', [SERIES_ID]: 'a', value: 99 },
].map(asDatum);

const getView = (hiddenSeries: unknown = []): View =>
  ({
    data: (name: string) => (name === FILTERED_TABLE ? table : []),
    scale: (name: string) => (name === COLOR_SCALE ? (value: string) => `color-${value}` : undefined),
    signal: (name: string) => (name === 'hiddenSeries' ? hiddenSeries : undefined),
  } as unknown as View);

describe('getDefaultLineContent', () => {
  test('uses the line defaults', () => {
    expect(getDefaultLineContent({})).toStrictEqual({
      colorKey: undefined,
      colorValue: undefined,
      dimensionKey: 'datetime',
      metricKey: 'value',
      scaleType: 'time',
    });
  });

  test('keeps a facet key or a static color', () => {
    expect(
      getDefaultLineContent({ color: 'series', metric: 'visits', dimension: 'x', scaleType: 'linear' })
    ).toStrictEqual({
      colorKey: 'series',
      colorValue: undefined,
      dimensionKey: 'x',
      metricKey: 'visits',
      scaleType: 'linear',
    });
    expect(getDefaultLineContent({ color: { value: 'categorical-200' } })).toHaveProperty(
      'colorValue',
      'categorical-200'
    );
  });
});

describe('getVisibleRows', () => {
  test('removes rows in hidden series', () => {
    expect(getVisibleRows(getView(['b', 'c']), table.slice(0, 4)).map((row) => row.series)).toStrictEqual(['a', 'd']);
  });

  test('keeps every row without hidden series or a view', () => {
    expect(getVisibleRows(getView(undefined), table)).toBe(table);
    expect(getVisibleRows(undefined, table)).toBe(table);
  });

  test('keeps every row when the signal is missing', () => {
    const view = {
      signal: () => {
        throw new Error('missing');
      },
    } as unknown as View;
    expect(getVisibleRows(view, table)).toBe(table);
  });
});

describe('rankRowsByMetric', () => {
  test('ranks by value, largest first, with missing values last in their original order', () => {
    const rows = [...table.slice(0, 4), asDatum({ series: 'e', value: Number.NaN })];
    expect(rankRowsByMetric(rows, 'value').map((row) => row.series)).toStrictEqual(['b', 'd', 'a', 'c', 'e']);
  });
});

describe('getLineDimensionRows', () => {
  test('gets every visible row at the hovered dimension value, ranked', () => {
    expect(
      getLineDimensionRows(getView(['d']), content, asDatum({ datetime: day })).map((row) => row.series)
    ).toStrictEqual(['b', 'a', 'c']);
  });

  test('matches dates by time', () => {
    const rows = getLineDimensionRows(getView(), content, asDatum({ datetime: new Date(day + 86400000) }));
    expect(rows.map((row) => row.value)).toStrictEqual([99]);
  });

  test('is empty without a view', () => {
    expect(getLineDimensionRows(undefined, content, asDatum({ datetime: day }))).toStrictEqual([]);
  });
});

describe('getLineSeriesColor', () => {
  test('uses the color scale for a color facet', () => {
    expect(getLineSeriesColor(getView(), content, table[0], 'light')).toBe('color-a');
  });

  test('uses the static color', () => {
    expect(
      getLineSeriesColor(
        getView(),
        { ...content, colorKey: undefined, colorValue: 'categorical-200' },
        asDatum({}),
        'light'
      )
    ).toBe(getS2ColorValue('categorical-200', 'light'));
  });

  test('is undefined without a color or a scale', () => {
    expect(getLineSeriesColor(getView(), { ...content, colorKey: undefined }, asDatum({}), 'light')).toBeUndefined();
    const view = {
      scale: () => {
        throw new Error('missing');
      },
    } as unknown as View;
    expect(getLineSeriesColor(view, content, table[0], 'light')).toBeUndefined();
  });
});

describe('getLineSeriesRows', () => {
  test('names rows by series, falling back to the metric', () => {
    const view = {
      ...getView(),
      data: () => [
        { datetime: day, value: 3 },
        { datetime: day, series: 'x', value: 1 },
      ],
    } as unknown as View;
    expect(getLineSeriesRows(view, content, asDatum({ datetime: day }), 'light').map(({ name }) => name)).toStrictEqual(
      ['value', 'x']
    );
  });
});

describe('formatting', () => {
  test('formats values', () => {
    expect(formatLineSeriesValue(1234.567, 'en-US')).toBe('1,234.57');
    expect(formatLineSeriesValue(1234.5, 'de-DE')).toBe('1.234,5');
    expect(formatLineSeriesValue(1234.5, { number: 'fr-FR' })).toMatch(/^1\s234,5$/);
    expect(formatLineSeriesValue(null, 'en-US')).toBe('–');
  });

  test('formats the dimension', () => {
    expect(formatLineDimension(day, 'time', 'en-US')).toBe('Nov 2, 2026');
    expect(formatLineDimension(day + 3600000 * 15, 'time', { time: 'en-US' })).toBe('Nov 2, 2026, 3:00 PM');
    expect(formatLineDimension(1500, 'linear', 'en-US')).toBe('1,500');
    expect(formatLineDimension('Q1', 'point', 'en-US')).toBe('Q1');
    expect(formatLineDimension(undefined, 'point', 'en-US')).toBe('');
  });
});

describe('getLineSeriesListColumns', () => {
  test('wraps every 12 rows, up to 3 columns', () => {
    expect([0, 12, 13, 24, 25, 100].map(getLineSeriesListColumns)).toStrictEqual([1, 1, 2, 2, 3, 3]);
  });
});

describe('LineSeriesList', () => {
  test('lists rows in order and emphasizes the hovered series', () => {
    const rows = getLineSeriesRows(getView(), content, asDatum({ datetime: day }), 'light');
    render(<LineSeriesList content={content} datum={table[0]} locale="en-US" rows={rows} />);
    const list = screen.getByTestId('line-series-list');
    expect(within(list).getByText('Nov 2, 2026')).toBeInTheDocument();
    const items = screen.getAllByTestId('line-series-list-row');
    expect(items.map((item) => item.textContent)).toStrictEqual(['b20', 'd12', 'a5', 'c–']);
    expect(items[2]).toHaveClass('is-hovered');
    expect(screen.getByRole('list')).toHaveClass('has-hovered-row');
    expect(screen.getAllByTestId('line-series-list-swatch')[0]).toHaveStyle({ backgroundColor: 'color-b' });
  });

  test('wraps long lists into columns', () => {
    const rows = Array.from({ length: 30 }, (_, index) => ({ datum: asDatum({}), name: `s${index}`, value: index }));
    render(<LineSeriesList content={content} datum={asDatum({ datetime: day })} locale="en-US" rows={rows} />);
    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('data-columns', '3');
    expect(list).not.toHaveClass('has-hovered-row');
    expect(list).toHaveStyle({ gridTemplateRows: 'repeat(10, auto)' });
  });

  test('preserves row identity when rows with the same name are reordered', () => {
    const rows = [
      { datum: asDatum({ [MARK_ID]: 1 }), name: 'Series', value: 5 },
      { datum: asDatum({ [MARK_ID]: 2 }), name: 'Series', value: 20 },
    ];
    const datum = asDatum({ datetime: day });
    const { rerender } = render(<LineSeriesList content={content} datum={datum} locale="en-US" rows={rows} />);
    const items = screen.getAllByTestId('line-series-list-row');

    rerender(<LineSeriesList content={content} datum={datum} locale="en-US" rows={[rows[1], rows[0]]} />);
    const reorderedItems = screen.getAllByTestId('line-series-list-row');
    expect(reorderedItems[0]).toBe(items[1]);
    expect(reorderedItems[1]).toBe(items[0]);
  });
});
