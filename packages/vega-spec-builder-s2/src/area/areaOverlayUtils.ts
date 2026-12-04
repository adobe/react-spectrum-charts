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
import { Data, FormulaTransform, Mark } from 'vega';

import {
  BACKGROUND_COLOR,
  CHART_SIZE_POINT_SIZE,
  FILTERED_TABLE,
  LAST_RSC_SERIES_ID,
  SERIES_ID,
} from '@spectrum-charts/core-s2/constants';

import { getColorProductionRule, getSeriesFacet } from '../marks/markUtils.js';
import { getMetricRangeData, getMetricRanges } from '../metricRange/metricRangeUtils.js';
import { getLineWidthPixelsFromLineWidth, getStrokeDashFromLineType } from '../specUtils.js';
import { AreaSpecOptions, MetricRangeSpecOptions } from '../types/index.js';
import { getAreaMark, getAreaOpacity, getAreaYEncoding, getX } from './areaUtils.js';

/** Gets visible-series, confidence-range and static-point datasets for an Area. */
export const getAreaOverlayData = (options: AreaSpecOptions): Data[] => {
  const { name, staticPoint } = options;
  const data: Data[] = [];
  if (options.metricRanges?.length) {
    data.push(
      {
        name: `${name}_visibleSeries`,
        source: FILTERED_TABLE,
        transform: [{ type: 'aggregate', groupby: [SERIES_ID] }],
      },
      ...getMetricRangeData(options)
    );
  }
  if (staticPoint) {
    const selected = typeof staticPoint === 'string' ? `datum[${JSON.stringify(staticPoint)}]` : 'true';
    data.push({
      name: `${name}_staticPointData`,
      source: FILTERED_TABLE,
      transform: [{ type: 'filter', expr: `${selected} && ${getAreaTopInPlotExpr(options)}` }],
    });
  }
  return data;
};

const getAreaTopMetric = ({ metric, metricEnd, metricStart }: AreaSpecOptions): string =>
  metricStart && metricEnd ? metricEnd : `${metric}1`;

const isStackedArea = ({ metricEnd, metricStart }: AreaSpecOptions): boolean => !(metricStart && metricEnd);

const getStackedRangeField = (name: string, field: string): string => `${name}_${field}Stacked`;

/**
 * Gets the Area's metric ranges. On a stacked area, range fields point at copies offset by the
 * series' stack base, so bands sit on their own layer.
 */
export const getAreaMetricRanges = (options: AreaSpecOptions): MetricRangeSpecOptions[] => {
  const ranges = getMetricRanges(options);
  if (!isStackedArea(options)) return ranges;
  return ranges.map((range) => ({
    ...range,
    metric: getStackedRangeField(options.name, range.metric),
    metricStart: getStackedRangeField(options.name, range.metricStart),
    metricEnd: getStackedRangeField(options.name, range.metricEnd),
  }));
};

/** Adds each range field to the sum of the visible series stacked below it. */
export const getAreaMetricRangeStackTransforms = (options: AreaSpecOptions): FormulaTransform[] => {
  if (!isStackedArea(options)) return [];
  const baseMetric = `${options.metric}0`;
  const base = `datum[${JSON.stringify(baseMetric)}]`;
  const fields = new Set(
    getMetricRanges(options).flatMap(({ metric, metricStart, metricEnd }) => [metric, metricStart, metricEnd])
  );
  return [...fields].map((field) => {
    const value = `datum[${JSON.stringify(field)}]`;
    return {
      type: 'formula',
      expr: `isValid(${value}) && isFinite(${value}) ? ${base} + ${value} : null`,
      as: getStackedRangeField(options.name, field),
    };
  });
};

/** Gets an expression that keeps rows whose top edge is a finite value inside the plot. */
export const getAreaTopInPlotExpr = (options: AreaSpecOptions): string => {
  const value = `datum[${JSON.stringify(getAreaTopMetric(options))}]`;
  const scale = options.dualMetricAxis
    ? `datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID} ? 'yLinearSecondary' : 'yLinearPrimary'`
    : "'yLinear'";
  return `isValid(${value}) && isFinite(${value}) && inrange(scale(${scale}, ${value}), [0, height])`;
};

/** Gets confidence bands, expected-value lines and static points using the Area's series scales. */
export const getAreaOverlayMarks = (options: AreaSpecOptions): Mark[] => {
  const { name, color, colorScheme, dimension, scaleType } = options;
  const marks: Mark[] = [];
  for (const range of getAreaMetricRanges(options)) {
    const source = range.displayOnHover ? `${range.name}_highlightedData` : FILTERED_TABLE;
    const facet = `${range.name}_facet`;
    const fill = range.color
      ? getColorProductionRule({ value: range.color }, colorScheme)
      : getColorProductionRule(color, colorScheme);
    const area = getAreaMark(
      {
        color,
        colorScheme,
        dimension,
        scaleType,
        dualMetricAxis: options.dualMetricAxis,
        name: `${range.name}_area`,
        chartInspects: [],
        chartPopovers: [],
        metricStart: range.metricStart,
        metricEnd: range.metricEnd,
        opacity: range.rangeOpacity,
        isStacked: false,
        isMetricRange: true,
      },
      facet
    );
    area.encode = {
      ...area.encode,
      update: {
        ...area.encode?.update,
        fill,
        defined: {
          signal: [range.metricStart, range.metricEnd]
            .map((field) => `isValid(datum[${JSON.stringify(field)}]) && isFinite(datum[${JSON.stringify(field)}])`)
            .join(' && '),
        },
      },
    };
    marks.push({
      name: `${range.name}_group`,
      type: 'group',
      clip: true,
      ...getSeriesFacet(facet, source, color),
      marks: [
        area,
        {
          name: `${range.name}_line`,
          type: 'line',
          from: { data: facet },
          interactive: false,
          encode: {
            update: {
              x: getX(scaleType, dimension),
              y: getAreaYEncoding(options, range.metric),
              defined: {
                signal: `isValid(datum[${JSON.stringify(range.metric)}]) && isFinite(datum[${JSON.stringify(
                  range.metric
                )}])`,
              },
              stroke: fill,
              strokeWidth: { value: getLineWidthPixelsFromLineWidth(range.lineWidth) },
              strokeDash: { value: getStrokeDashFromLineType(range.lineType) },
              strokeOpacity: { value: range.lineOpacity ?? 1 },
            },
          },
        },
      ],
    });
  }
  if (options.staticPoint) {
    const metric = getAreaTopMetric(options);
    marks.push({
      name: `${name}_staticPoints`,
      type: 'symbol',
      from: { data: `${name}_staticPointData` },
      interactive: false,
      encode: {
        update: {
          x: getX(scaleType, dimension),
          y: getAreaYEncoding(options, metric),
          size: { signal: CHART_SIZE_POINT_SIZE },
          stroke: getColorProductionRule(color, colorScheme),
          fill:
            options.staticPointStyle === 'hollow'
              ? { signal: BACKGROUND_COLOR }
              : getColorProductionRule(color, colorScheme),
          opacity: getAreaOpacity({ ...options, metricStart: metric, metricEnd: metric, isStacked: false }),
        },
      },
    });
  }
  return marks;
};
