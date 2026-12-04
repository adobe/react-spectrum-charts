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
import { FilterTransform, SourceData } from 'vega';

import {
  CONTROLLED_HIGHLIGHTED_ITEM,
  CONTROLLED_HIGHLIGHTED_SERIES,
  CONTROLLED_HIGHLIGHTED_TABLE,
  DEFAULT_TRANSFORMED_TIME_DIMENSION,
  FILTERED_TABLE,
  GROUP_ID,
  HOVERED_ITEM,
  LAST_RSC_SERIES_ID,
  SELECTED_ITEM,
  SELECTED_SERIES,
  SERIES_ID,
} from '@spectrum-charts/core-s2/constants';

import { getEffectiveMetricField } from '../lineForecast/index.js';
import { HoverMatchRule } from '../marks/hoverAnimationUtils.js';
import { hasPopover, isInteractive } from '../marks/markUtils.js';
import { getDualAxisScaleNames } from '../scale/scaleUtils.js';
import { LineSpecOptions } from '../types/index.js';
import { getCascadeTransforms } from './directLabelUtils.js';

/** Gets hover candidates whose metric positions are inside the plot. */
export const getInBoundsHoverData = (options: LineSpecOptions, source: string): SourceData => ({
  name: `${options.name}_visibleHoverData`,
  source,
  transform: [getInPlotMetricFilter(options)],
});

export const getValidMetricFilter = (
  options: LineSpecOptions,
  metric = getEffectiveMetricField(options)
): FilterTransform => {
  const field = JSON.stringify(metric);
  return { type: 'filter', expr: `isValid(datum[${field}]) && isFinite(datum[${field}])` };
};

/**
 * Gets a filter that keeps rows whose metric position is inside the plot.
 * @param options - line spec options
 * @param metric - metric field to check
 * @returns FilterTransform
 */
export const getInPlotMetricFilter = (
  options: LineSpecOptions,
  metric = getEffectiveMetricField(options)
): FilterTransform => {
  const metricScale = options.metricAxis || 'yLinear';
  const field = `datum[${JSON.stringify(metric)}]`;
  let scaledMetric = `scale('${metricScale}', ${field})`;
  if (options.dualMetricAxis) {
    const { primaryScale, secondaryScale } = getDualAxisScaleNames(metricScale);
    scaledMetric = `(datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID} ? scale('${secondaryScale}', ${field}) : scale('${primaryScale}', ${field}))`;
  }
  return {
    type: 'filter',
    expr: `${getValidMetricFilter(options, metric).expr} && inrange(${scaledMetric}, [0, height])`,
  };
};

/**
 * gets the data used for highlighting hovered data points
 * @param name
 * @param source
 * @returns
 */
export const getLineHighlightedData = (options: LineSpecOptions): SourceData => {
  const { name: lineName, idKey, legendHighlightSignals } = options;

  // a controlled item only highlights when its series is also highlighted
  const seriesSignals = [CONTROLLED_HIGHLIGHTED_SERIES, ...(legendHighlightSignals ?? [])];
  const inHighlightedSeries = seriesSignals
    .map((signal) => ` && (!isValid(${signal}) || ${signal} === datum.${SERIES_ID})`)
    .join('');
  let expr = `isArray(${CONTROLLED_HIGHLIGHTED_ITEM}) && indexof(${CONTROLLED_HIGHLIGHTED_ITEM}, datum.${idKey}) > -1${inHighlightedSeries}`;

  if (isInteractive(options)) {
    const hoveredItemSignal = `${lineName}_${HOVERED_ITEM}`;
    const groupKey = `${lineName}_${GROUP_ID}`;
    if (options.isHighlightedByGroup) {
      expr += ` || isValid(${hoveredItemSignal}) && ${hoveredItemSignal}.${groupKey} === datum.${groupKey}`;
    } else {
      expr += ` || isValid(${hoveredItemSignal}) && ${hoveredItemSignal}.${idKey} === datum.${idKey}`;
    }
    if (options.interactionMode === 'adaptive') {
      const dimension = JSON.stringify(
        options.scaleType === 'time' ? DEFAULT_TRANSFORMED_TIME_DIMENSION : options.dimension
      );
      const hovered = `${hoveredItemSignal}[${dimension}]`;
      const value = `datum[${dimension}]`;
      const match =
        options.scaleType === 'time' ? `toNumber(${hovered}) === toNumber(${value})` : `${hovered} === ${value}`;
      expr += ` || isValid(${hoveredItemSignal}) && ${hoveredItemSignal}.rscHoverTarget === 'dimension' && ${match}`;
    }
    if (hasPopover(options)) {
      expr = `${SELECTED_ITEM} && ${SELECTED_ITEM} === datum.${idKey} || !${SELECTED_ITEM} && ${expr}`;
    }
  }

  return {
    name: `${lineName}_highlightedData`,
    source: FILTERED_TABLE,
    transform: [
      {
        type: 'filter',
        expr: `${getValidMetricFilter(options).expr} && (${expr})`,
      },
    ],
  };
};

/**
 * Builds a Vega expression that evaluates to true for series NOT in the primary set.
 * - number: first N series by color scale order
 * - string[]: explicitly named series
 */
export const getPrimarySeriesOtherExpr = (primarySeries: number | string[], datumPath: string): string => {
  const seriesRef = Array.isArray(primarySeries)
    ? JSON.stringify(primarySeries)
    : `slice(domain('color'), 0, ${primarySeries})`;
  return `indexof(${seriesRef}, ${datumPath}.${SERIES_ID}) < 0`;
};

/**
 * Gets a derived data source sorted so "other" series appear first,
 * causing Vega to draw them first (behind the primary series).
 */
export const getPrimarySeriesFacetData = (name: string, primarySeries: number | string[]): SourceData => ({
  name: `${name}_primarySeriesFacetData`,
  source: FILTERED_TABLE,
  transform: [
    {
      type: 'formula',
      as: `${name}_isOther`,
      expr: `${getPrimarySeriesOtherExpr(primarySeries, 'datum')} ? 1 : 0`,
    },
    { type: 'collect', sort: { field: `${name}_isOther`, order: 'descending' } },
  ],
});

/**
 * Derives from highlightedData and adds cascade transforms so labels for multiple series
 * at the same hovered dimension are spread apart rather than overlapping.
 */
export const getHoverLabelData = (options: LineSpecOptions): SourceData => {
  const { name, metricAxis } = options;
  const yScaleName = metricAxis || 'yLinear';

  return {
    name: `${name}_hoverLabelData`,
    source: `${name}_highlightedData`,
    transform: getCascadeTransforms(yScaleName, getEffectiveMetricField(options), 'hover'),
  };
};

/**
 * gets the data used for displaying points
 * @param name
 * @param staticPoint
 * @param source
 * @param isSparkline
 * @param isMethodLast
 * @returns
 */
export const getLineStaticPointData = (
  name: string,
  staticPoint: string | undefined,
  source: string,
  isSparkline: boolean | undefined,
  isMethodLast: boolean | undefined
): SourceData => {
  const expr =
    isSparkline && isMethodLast ? "datum === data('table')[data('table').length - 1]" : `datum.${staticPoint} === true`;
  return {
    name: `${name}_staticPointData`,
    source,
    transform: [
      {
        type: 'filter',
        expr,
      },
    ],
  };
};

/**
 * Constructs the conditions for the hover interaction rules, storing the hover state as target values for each hoverable item
 * @param lineOptions - the line spec options containing the interactive mark name, popover mark name, combo sibling names, and whether the series is highlighted by group
 * @returns HoverMatchRule[] - the hover interaction rules
 */
export const getLineHoverRules = ({
  interactiveMarkName,
  popoverMarkName,
  comboSiblingNames,
  isHighlightedByGroup,
  interactionMode,
}: LineSpecOptions): HoverMatchRule[] => {
  const rules: HoverMatchRule[] = [];

  if (interactiveMarkName) {
    const hoveredGroupExpr = `length(data('${interactiveMarkName}_highlightedData')) ? (indexof(pluck(data('${interactiveMarkName}_highlightedData'), '${SERIES_ID}'), datum.${SERIES_ID}) !== -1 ? 1 : 0) : null`;
    const hoveredItemExpr = `isValid(${interactiveMarkName}_${HOVERED_ITEM})${
      interactionMode === 'adaptive' ? ` && ${interactiveMarkName}_${HOVERED_ITEM}.rscHoverTarget !== 'dimension'` : ''
    } ? (${interactiveMarkName}_${HOVERED_ITEM}.${SERIES_ID} === datum.${SERIES_ID} ? 1 : 0) : null`;
    const hoveredMatchExpr = isHighlightedByGroup ? hoveredGroupExpr : hoveredItemExpr;
    rules.push({ as: 'hoveredMatch', expr: hoveredMatchExpr });
  }
  const controlledTableMatchExpr = `length(data('${CONTROLLED_HIGHLIGHTED_TABLE}')) ? (indexof(pluck(data('${CONTROLLED_HIGHLIGHTED_TABLE}'), '${SERIES_ID}'), datum.${SERIES_ID}) > -1 ? 1 : 0) : null`;
  const controlledSeriesMatchExpr = `isValid(${CONTROLLED_HIGHLIGHTED_SERIES}) ? (${CONTROLLED_HIGHLIGHTED_SERIES} === datum.${SERIES_ID} ? 1 : 0) : null`;
  rules.push(
    { as: 'controlledTableMatch', expr: controlledTableMatchExpr },
    { as: 'controlledSeriesMatch', expr: controlledSeriesMatchExpr }
  );
  if (popoverMarkName) {
    const popoverMatchExpr = `isValid(${SELECTED_SERIES}) ? (${SELECTED_SERIES} === datum.${SERIES_ID} ? 1 : 0) : null`;
    rules.push({ as: 'popoverMatch', expr: popoverMatchExpr });
  }
  if (comboSiblingNames?.length) {
    const siblingTest = comboSiblingNames.map((s) => `isValid(${s}_${HOVERED_ITEM})`).join(' || ');
    const comboSiblingMatchExpr = `(${siblingTest}) ? 1 : 0`;
    rules.push({ as: 'comboSiblingMatch', expr: comboSiblingMatchExpr });
  }
  return rules;
};
