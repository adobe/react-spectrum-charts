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
import { FC } from 'react';

import { View } from 'vega';

import {
  COLOR_SCALE,
  DEFAULT_METRIC,
  DEFAULT_TIME_DIMENSION,
  FILTERED_TABLE,
  MARK_ID,
  SERIES_ID,
} from '@spectrum-charts/core-s2/constants';
import { getS2ColorValue } from '@spectrum-charts/core-s2/tokens';
import { ColorScheme, Datum } from '@spectrum-charts/vega-spec-builder-s2';

import { ChartProps, LineProps } from '../../types/index.js';

/** Rows per column before the series list wraps into another column. */
export const LINE_SERIES_LIST_ROWS_PER_COLUMN = 12;
/** Most columns the series list wraps into. */
export const LINE_SERIES_LIST_MAX_COLUMNS = 3;

export type DefaultLineContent = {
  /** Data key the line is colored by, when its color is a facet */
  colorKey?: string;
  /** Static line color, when its color is a single value */
  colorValue?: string;
  dimensionKey: string;
  metricKey: string;
  scaleType: NonNullable<LineProps['scaleType']>;
};

export type LineSeriesRow = { color?: string; datum: Datum; name: string; value: unknown };

interface LineSeriesListProps {
  content: DefaultLineContent;
  datum: Datum;
  locale: ChartProps['locale'];
  rows: LineSeriesRow[];
}

/**
 * Gets the default series list options for a line.
 * @param lineProps
 * @returns DefaultLineContent
 */
export const getDefaultLineContent = ({ color, dimension, metric, scaleType }: LineProps): DefaultLineContent => ({
  colorKey: typeof color === 'string' ? color : undefined,
  colorValue: typeof color === 'object' && typeof color?.value === 'string' ? color.value : undefined,
  dimensionKey: dimension ?? DEFAULT_TIME_DIMENSION,
  metricKey: metric ?? DEFAULT_METRIC,
  scaleType: scaleType ?? 'time',
});

/**
 * Gets a value that compares equal for equal dates and primitives.
 * @param value
 * @returns comparable value
 */
const toComparable = (value: unknown): unknown => (value instanceof Date ? value.getTime() : value);

/**
 * Removes rows whose series is hidden from the legend.
 * @param view
 * @param rows
 * @returns visible rows
 */
export const getVisibleRows = (view: View | undefined, rows: Datum[]): Datum[] => {
  const hiddenSeries = getHiddenSeries(view);
  if (!hiddenSeries.length) return rows;
  return rows.filter((row) => !hiddenSeries.includes(String(row[SERIES_ID])));
};

/**
 * Gets the series hidden from the legend.
 * @param view
 * @returns hidden series ids
 */
const getHiddenSeries = (view: View | undefined): string[] => {
  try {
    const hiddenSeries: unknown = view?.signal('hiddenSeries');
    return Array.isArray(hiddenSeries) ? hiddenSeries.map(String) : [];
  } catch {
    return [];
  }
};

/**
 * Sorts rows by their metric, largest first, keeping rows without a numeric value last.
 * @param rows
 * @param metricKey
 * @returns ranked rows
 */
export const rankRowsByMetric = (rows: Datum[], metricKey: string): Datum[] => {
  const getValue = (row: Datum) => {
    const value = row[metricKey];
    return typeof value === 'number' && Number.isFinite(value) ? value : Number.NEGATIVE_INFINITY;
  };
  return rows
    .map((row, index) => ({ index, row, value: getValue(row) }))
    .sort((a, b) => b.value - a.value || a.index - b.index)
    .map(({ row }) => row);
};

/**
 * Gets every visible row at the datum's dimension value, ranked by metric.
 * @param view
 * @param content
 * @param datum
 * @returns ranked rows
 */
export const getLineDimensionRows = (view: View | undefined, content: DefaultLineContent, datum: Datum): Datum[] => {
  const { dimensionKey, metricKey } = content;
  const dimensionValue = toComparable(datum[dimensionKey]);
  const tableData: Datum[] = view?.data(FILTERED_TABLE) ?? [];
  const rows = tableData.filter((row) => toComparable(row[dimensionKey]) === dimensionValue);
  return rankRowsByMetric(getVisibleRows(view, rows), metricKey);
};

/**
 * Gets the swatch color for a line series row.
 * @param view
 * @param content
 * @param row
 * @param colorScheme
 * @returns color string
 */
export const getLineSeriesColor = (
  view: View | undefined,
  { colorKey, colorValue }: DefaultLineContent,
  row: Datum,
  colorScheme: ColorScheme
): string | undefined => {
  if (colorKey) {
    try {
      return view?.scale(COLOR_SCALE)(row[colorKey]) as string | undefined;
    } catch {
      return undefined;
    }
  }
  return colorValue ? getS2ColorValue(colorValue, colorScheme) : undefined;
};

/**
 * Gets the list rows for every visible series at the datum's dimension value.
 * @param view
 * @param content
 * @param datum
 * @param colorScheme
 * @returns series rows
 */
export const getLineSeriesRows = (
  view: View | undefined,
  content: DefaultLineContent,
  datum: Datum,
  colorScheme: ColorScheme
): LineSeriesRow[] =>
  getLineDimensionRows(view, content, datum).map((row) => ({
    color: getLineSeriesColor(view, content, row, colorScheme),
    datum: row,
    name: getSeriesName(content, row),
    value: row[content.metricKey],
  }));

/**
 * Gets the display name of a row's series.
 * @param content
 * @param row
 * @returns series name
 */
const getSeriesName = ({ colorKey, metricKey }: DefaultLineContent, row: Datum): string => {
  const series = row[SERIES_ID] ?? (colorKey ? row[colorKey] : undefined);
  return series === undefined || series === null || series === '' ? metricKey : String(series);
};

/**
 * Gets the locale code used to format numbers and dates.
 * @param locale
 * @param part
 * @returns locale code
 */
const getLocaleCode = (locale: ChartProps['locale'], part: 'number' | 'time'): string | undefined => {
  if (typeof locale === 'string') return locale;
  const code = locale?.[part];
  return typeof code === 'string' ? code : undefined;
};

/**
 * Formats a series value.
 * @param value
 * @param locale
 * @returns formatted value
 */
export const formatLineSeriesValue = (value: unknown, locale: ChartProps['locale']): string => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '–';
  return new Intl.NumberFormat(getLocaleCode(locale, 'number'), { maximumFractionDigits: 2 }).format(value);
};

/**
 * Formats the dimension value the series list is for.
 * @param value
 * @param scaleType
 * @param locale
 * @returns formatted dimension value
 */
export const formatLineDimension = (
  value: string | number | boolean | Date | null | undefined,
  scaleType: DefaultLineContent['scaleType'],
  locale: ChartProps['locale']
): string => {
  if (scaleType === 'time' && (typeof value === 'number' || value instanceof Date)) {
    const date = new Date(value);
    const hasTime = date.getHours() !== 0 || date.getMinutes() !== 0;
    return new Intl.DateTimeFormat(getLocaleCode(locale, 'time'), {
      dateStyle: 'medium',
      ...(hasTime && { timeStyle: 'short' }),
    }).format(date);
  }
  if (typeof value === 'number') return formatLineSeriesValue(value, locale);
  return String(value ?? '');
};

/**
 * Gets how many columns the series list wraps into.
 * @param rowCount
 * @returns column count
 */
export const getLineSeriesListColumns = (rowCount: number): number =>
  Math.min(LINE_SERIES_LIST_MAX_COLUMNS, Math.max(1, Math.ceil(rowCount / LINE_SERIES_LIST_ROWS_PER_COLUMN)));

/**
 * Lists every visible series at a dimension value, ranked by value, with the hovered series emphasized.
 */
export const LineSeriesList: FC<LineSeriesListProps> = ({ content, datum, locale, rows }) => {
  const columns = getLineSeriesListColumns(rows.length);
  const hoveredSeries = datum[SERIES_ID];
  const hasHoveredRow = hoveredSeries !== undefined && rows.some((row) => row.datum[SERIES_ID] === hoveredSeries);
  return (
    <div className="rsc-line-series-list" data-testid="line-series-list">
      <div className="rsc-line-series-list-header">
        {formatLineDimension(datum[content.dimensionKey], content.scaleType, locale)}
      </div>
      <ol
        className={hasHoveredRow ? 'rsc-line-series-list-rows has-hovered-row' : 'rsc-line-series-list-rows'}
        data-columns={columns}
        style={{ gridTemplateRows: `repeat(${Math.ceil(rows.length / columns)}, auto)` }}
      >
        {rows.map((row) => {
          const isHovered = hoveredSeries !== undefined && row.datum[SERIES_ID] === hoveredSeries;
          return (
            <li
              key={row.datum[MARK_ID] ?? row.name}
              className={isHovered ? 'rsc-line-series-list-row is-hovered' : 'rsc-line-series-list-row'}
              data-testid="line-series-list-row"
            >
              <span
                aria-hidden="true"
                className="rsc-line-series-list-swatch"
                data-testid="line-series-list-swatch"
                style={{ backgroundColor: row.color }}
              />
              <span className="rsc-line-series-list-name" title={row.name}>
                {row.name}
              </span>
              <span className="rsc-line-series-list-value">{formatLineSeriesValue(row.value, locale)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
