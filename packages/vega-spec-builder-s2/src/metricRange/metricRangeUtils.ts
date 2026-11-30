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
import { AreaMark, GroupMark, LineMark, SourceData } from 'vega';

import {
  CONTROLLED_HIGHLIGHTED_SERIES,
  CONTROLLED_HIGHLIGHTED_TABLE,
  DEFAULT_METRIC,
  FILTERED_TABLE,
  HOVERED_ITEM,
  SELECTED_SERIES,
  SERIES_ID,
} from '@spectrum-charts/core-s2/constants';

import { AreaMarkOptions, getAreaMark } from '../area/areaUtils.js';
import { getLineYEncoding } from '../line/lineEncodingUtils.js';
import { getLineMark } from '../line/lineMarkUtils.js';
import { LineMarkOptions } from '../line/lineUtils.js';
import { getSeriesFacet } from '../marks/markUtils.js';
import { getFacetsFromOptions } from '../specUtils.js';
import { AreaSpecOptions, LineSpecOptions, MetricRangeOptions, MetricRangeSpecOptions } from '../types/index.js';

export type MetricRangeParentOptions = LineSpecOptions | AreaSpecOptions;

export const getMetricRanges = (markOptions: MetricRangeParentOptions): MetricRangeSpecOptions[] => {
  return (markOptions.metricRanges ?? []).map((metricRange, index) =>
    applyMetricRangeOptionDefaults(metricRange, markOptions.name, index)
  );
};

export const applyMetricRangeOptionDefaults = (
  {
    chartInspects = [],
    lineType = 'dashed',
    lineWidth = 'S',
    rangeOpacity = 0.2,
    metric = DEFAULT_METRIC,
    displayOnHover = false,
    ...options
  }: MetricRangeOptions,
  markName: string,
  index: number
): MetricRangeSpecOptions => ({
  chartInspects,
  lineType,
  lineWidth,
  name: `${markName}MetricRange${index}`,
  rangeOpacity,
  metric,
  displayOnHover,
  ...options,
});

/**
 * gets the metric range group mark including the metric range line and area marks.
 * @param lineMarkOptions
 */
export const getMetricRangeGroupMarks = (lineMarkOptions: LineSpecOptions): GroupMark[] => {
  const { color, lineType } = lineMarkOptions;
  const { facets } = getFacetsFromOptions({ color, lineType });

  const marks: GroupMark[] = [];
  const metricRanges = getMetricRanges(lineMarkOptions);

  for (const metricRangeOptions of metricRanges) {
    const { displayOnHover, name } = metricRangeOptions;
    // if displayOnHover is true, use the highlightedData source, otherwise use the filtered table
    const data = displayOnHover ? `${name}_highlightedData` : FILTERED_TABLE;
    marks.push({
      name: `${name}_group`,
      type: 'group',
      clip: true,
      ...getSeriesFacet(`${name}_facet`, data, facets),
      marks: getMetricRangeMark(lineMarkOptions, metricRangeOptions),
    });
  }

  return marks;
};

/**
 * gets the area and line marks for the metric range by combining line and metric range options.
 * @param lineMarkOptions
 * @param metricRangeOptions
 */
export const getMetricRangeMark = (
  lineMarkOptions: LineSpecOptions,
  metricRangeOptions: MetricRangeSpecOptions
): (LineMark | AreaMark)[] => {
  const areaOptions: AreaMarkOptions = {
    name: `${metricRangeOptions.name}_area`,
    color: lineMarkOptions.color,
    colorScheme: lineMarkOptions.colorScheme,
    opacity: metricRangeOptions.rangeOpacity,
    metricStart: metricRangeOptions.metricStart,
    metricEnd: metricRangeOptions.metricEnd,
    isStacked: false,
    scaleType: lineMarkOptions.scaleType,
    dimension: lineMarkOptions.dimension,
    isMetricRange: true,
    parentName: lineMarkOptions.name,
    displayOnHover: metricRangeOptions.displayOnHover,
    interactiveMarkName: lineMarkOptions.interactiveMarkName,
  };
  const lineOptions: LineMarkOptions = {
    ...lineMarkOptions,
    name: `${metricRangeOptions.name}_line`,
    color: metricRangeOptions.color ? { value: metricRangeOptions.color } : lineMarkOptions.color,
    metric: metricRangeOptions.metric,
    lineType: { value: metricRangeOptions.lineType },
    lineWidth: { value: metricRangeOptions.lineWidth },
    displayOnHover: metricRangeOptions.displayOnHover,
    isHoverAnimate: false,
    isDrawInAnimate: false,
    ...(metricRangeOptions.lineOpacity === undefined ? {} : { opacity: { value: metricRangeOptions.lineOpacity } }),
  };

  const dataSource = `${metricRangeOptions.name}_facet`;
  const lineMark = getLineMark(lineOptions, dataSource);
  const areaMark = getAreaMark(areaOptions, dataSource);
  delete areaMark.encode?.enter?.y;
  delete areaMark.encode?.enter?.y2;
  delete areaMark.encode?.enter?.defined;
  areaMark.encode = {
    ...areaMark.encode,
    update: {
      ...areaMark.encode?.update,
      y: getLineYEncoding(lineMarkOptions, metricRangeOptions.metricStart),
      y2: getLineYEncoding(lineMarkOptions, metricRangeOptions.metricEnd),
      defined: {
        signal: [metricRangeOptions.metricStart, metricRangeOptions.metricEnd]
          .map((field) => `isValid(datum[${JSON.stringify(field)}]) && isFinite(datum[${JSON.stringify(field)}])`)
          .join(' && '),
      },
      ...(lineMarkOptions.interpolate ? { interpolate: { value: lineMarkOptions.interpolate } } : {}),
    },
  };

  return [lineMark, areaMark];
};

/**
 * gets the data source for the metricRange
 * @param markOptions
 */
export const getMetricRangeData = (markOptions: MetricRangeParentOptions): SourceData[] => {
  const data: SourceData[] = [];
  const metricRanges = getMetricRanges(markOptions);

  for (const metricRangeOptions of metricRanges) {
    const { displayOnHover, name } = metricRangeOptions;
    // if displayOnHover is true, add a data source for the highlighted data
    if (displayOnHover) {
      const { interactiveMarkName } = markOptions;
      const hoveredItem =
        interactiveMarkName &&
        `isValid(${interactiveMarkName}_${HOVERED_ITEM}) && ${interactiveMarkName}_${HOVERED_ITEM}.${SERIES_ID} === datum.${SERIES_ID}`;
      const selectedSeries = `isValid(${SELECTED_SERIES}) && ${SELECTED_SERIES} === datum.${SERIES_ID}`;
      const controlledHighlightedItem = `indexof(pluck(data('${CONTROLLED_HIGHLIGHTED_TABLE}'),'${SERIES_ID}'), datum.${SERIES_ID}) > -1`;
      const controlledHighlightedSeries = `isValid(${CONTROLLED_HIGHLIGHTED_SERIES}) && ${CONTROLLED_HIGHLIGHTED_SERIES} === datum.${SERIES_ID}`;
      data.push({
        name: `${name}_highlightedData`,
        source: FILTERED_TABLE,
        transform: [
          {
            type: 'filter',
            expr: [
              // ChartInspect hover on Area is driven by controlledHoveredId, which surfaces through highlightedData.
              ...(markOptions.markType === 'area'
                ? [
                    `length(data('${markOptions.name}_visibleSeries')) === 1`,
                    `indexof(pluck(data('${markOptions.name}_highlightedData'), '${SERIES_ID}'), datum.${SERIES_ID}) > -1`,
                  ]
                : []),
              hoveredItem,
              selectedSeries,
              controlledHighlightedItem,
              controlledHighlightedSeries,
            ]
              .filter(Boolean)
              .join(' || '),
          },
        ],
      });
    }
  }

  return data;
};
