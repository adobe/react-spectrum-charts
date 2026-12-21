/*
 * Copyright 2023 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
import {
  ArrayValueRef,
  ColorValueRef,
  EncodeEntry,
  GroupMark,
  NumericValueRef,
  ProductionRule,
  RectEncodeEntry,
  RectMark,
} from 'vega';

import {
  CORNER_RADIUS,
  DIMENSION_HOVER_AREA,
  FILTERED_TABLE,
  LAST_RSC_SERIES_ID,
  SELECTED_GROUP,
  SELECTED_ITEM,
  SERIES_ID,
  STACK_ID,
} from '@spectrum-charts/constants';
import { getColorValue } from '@spectrum-charts/themes';

import { getPopovers } from '../chartPopover/chartPopoverUtils';
import {
  getColorProductionRule,
  getCursor,
  getMarkOpacity,
  getOpacityProductionRule,
  getStrokeDashProductionRule,
  getTooltip,
  hasPopover,
} from '../marks/markUtils';
import { getBandPadding } from '../scale/scaleSpecBuilder';
import { getLineWidthPixelsFromLineWidth } from '../specUtils';
import { BarSpecOptions, Orientation } from '../types';
import { getTrellisProperties, isTrellised } from './trellisedBarUtils';

/**
 * checks to see if the bar is faceted in the stacked and dodged dimensions
 * @param color
 */
export const isDodgedAndStacked = ({ color, lineType, opacity }: BarSpecOptions): boolean => {
  return [color, lineType, opacity].some((facet) => Array.isArray(facet) && facet.length === 2);
};

/**
 * Checks if the bar chart is a dual metric axis chart
 * @param options - The bar chart options
 * @returns True if the bar chart is a dual metric axis chart, false otherwise
 */
export const isDualMetricAxis = (options: BarSpecOptions) => {
  const { dualMetricAxis, type } = options;
  return Boolean(dualMetricAxis && !isTrellised(options) && type === 'dodged' && !isDodgedAndStacked(options));
};

/**
 * Gets the scales for compact dodged bars. Each dimension group's position scale only contains the dodge groups
 * present in that facet, and its range is shrunk (and centered) so that the bar width matches the width the bars
 * would have if every dodge group was present.
 */
const getCompactDodgedPositionScales = (
  name: string,
  dimensionSizeSignal: string,
  paddingInner: number
): GroupMark['scales'] => {
  const allScale = `${name}_allDodgeGroups`;
  const visibleScale = `${name}_visibleDodgeGroups`;
  const dodgeGroupField = `${name}_dodgeGroup`;
  // Vega band step = range / max(1, n - paddingInner) (paddingOuter is 0)
  const allSteps = `max(1, length(domain('${allScale}')) - ${paddingInner})`;
  const visibleSteps = `max(1, length(domain('${visibleScale}')) - ${paddingInner})`;
  const visibleWidth = `(${dimensionSizeSignal} * ${visibleSteps} / ${allSteps})`;

  return [
    { name: allScale, type: 'band', domain: { data: FILTERED_TABLE, field: dodgeGroupField } },
    { name: visibleScale, type: 'band', domain: { data: `${name}_facet`, field: dodgeGroupField } },
    {
      name: `${name}_position`,
      type: 'band',
      range: {
        signal: `[(${dimensionSizeSignal} - ${visibleWidth}) / 2, (${dimensionSizeSignal} + ${visibleWidth}) / 2]`,
      },
      domain: { data: `${name}_facet`, field: dodgeGroupField },
      paddingInner,
    },
  ];
};

export const getDodgedGroupMark = (options: BarSpecOptions): GroupMark => {
  const { compactDodgedBars, dimension, groupedPadding, orientation, name, paddingRatio } = options;

  const { dimensionScaleKey, dimensionAxis, dimensionSizeSignal } = getOrientationProperties(orientation);
  const paddingInner = groupedPadding ?? paddingRatio;

  return {
    name: `${name}_group`,
    type: 'group',
    from: {
      facet: {
        data: isTrellised(options) ? getTrellisProperties(options).facetName : FILTERED_TABLE,
        name: `${name}_facet`,
        groupby: dimension,
      },
    },
    encode: {
      // update (not enter) so existing clusters move when the dimension scale changes, e.g. a whole cluster is hidden
      update: {
        [dimensionAxis]: {
          scale: dimensionScaleKey,
          field: dimension,
        },
      },
    },
    signals: [{ name: dimensionSizeSignal, update: `bandwidth("${dimensionScaleKey}")` }],
    scales: compactDodgedBars
      ? getCompactDodgedPositionScales(name, dimensionSizeSignal, paddingInner)
      : [
          {
            name: `${name}_position`,
            type: 'band',
            range: dimensionSizeSignal,
            // want to reference the FILTERED_TABLE and not the facet table because we want the bar widths and positioning to be consistent across facets
            // if we don't do this, the bar widths could be different for the different groups if one of the groups is missing a value
            domain: { data: FILTERED_TABLE, field: `${name}_dodgeGroup` },
            paddingInner,
          },
        ],
  };
};

export const getDodgedDimensionEncodings = (options: BarSpecOptions): RectEncodeEntry => {
  const { dimensionAxis, dimensionSizeSignal } = getOrientationProperties(options.orientation);

  const scale = `${options.name}_position`;
  const field = `${options.name}_dodgeGroup`;

  return {
    [dimensionAxis]: { scale, field },
    [dimensionSizeSignal]: { scale, band: 1 },
  };
};

export const getTrellisedDimensionEncodings = (options: BarSpecOptions): RectEncodeEntry => {
  const { dimensionAxis, dimensionSizeSignal, dimensionScaleKey } = getOrientationProperties(options.orientation);

  return {
    [dimensionAxis]: { scale: dimensionScaleKey, field: options.dimension },
    [dimensionSizeSignal]: { scale: dimensionScaleKey, band: 1 },
  };
};

export const getMetricEncodings = (options: BarSpecOptions): RectEncodeEntry => {
  const { metric, type } = options;
  const { metricAxis: startKey, metricScaleKey: scaleKey } = getOrientationProperties(
    options.orientation,
    options.metricAxis
  );
  const endKey = `${startKey}2`;

  if (type === 'stacked' || isDodgedAndStacked(options)) {
    return getStackedMetricEncodings(options);
  }

  if (isDualMetricAxis(options)) {
    return {
      [startKey]: [
        {
          test: `datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID}`,
          scale: `${scaleKey}Secondary`,
          value: 0,
        },
        {
          scale: `${scaleKey}Primary`,
          value: 0,
        },
      ],
      [endKey]: [
        {
          test: `datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID}`,
          scale: `${scaleKey}Secondary`,
          field: metric,
        },
        {
          scale: `${scaleKey}Primary`,
          field: metric,
        },
      ],
    };
  }

  return {
    [startKey]: { scale: scaleKey, value: 0 },
    [endKey]: { scale: scaleKey, field: metric },
  };
};

export const getStackedMetricEncodings = (options: BarSpecOptions): RectEncodeEntry => {
  const { metric, orientation } = options;
  const { metricAxis: startKey, metricScaleKey: scaleKey } = getOrientationProperties(
    options.orientation,
    options.metricAxis
  );
  const endKey = `${startKey}2`;

  const startValue = `datum.${metric}0`;
  const endValue = `datum.${metric}1`;

  const pixelGapBetweenBars = 1.5;

  if (orientation === 'vertical') {
    return {
      [startKey]: [
        // if the bar starts at 0, no need to calculate any shifts
        { test: `${startValue} === 0`, signal: `scale('${scaleKey}', ${startValue})` },
        // if the bar is positive, shift the start up by 1.5px gap
        {
          test: `${endValue} > 0`,
          signal: `max(scale('${scaleKey}', ${startValue}) - ${pixelGapBetweenBars}, scale('${scaleKey}', ${endValue}))`,
        },
        // if the bar is negative, shift the start down by 1.5px gap
        {
          signal: `min(scale('${scaleKey}', ${startValue}) + ${pixelGapBetweenBars}, scale('${scaleKey}', ${endValue}))`,
        },
      ],
      [endKey]: { scale: scaleKey, field: `${metric}1` },
    };
  }

  return {
    [startKey]: [
      // if the bar starts at 0, no need to calculate any shifts
      { test: `${startValue} === 0`, signal: `scale('${scaleKey}', ${startValue})` },
      // if the bar is positive, shift the start right by 1.5px gap
      {
        test: `${endValue} > 0`,
        signal: `min(scale('${scaleKey}', ${startValue}) + ${pixelGapBetweenBars}, scale('${scaleKey}', ${endValue}))`,
      },
      // if the bar is negative, shift the start left by 1.5px gap
      {
        signal: `max(scale('${scaleKey}', ${startValue}) - ${pixelGapBetweenBars}, scale('${scaleKey}', ${endValue}))`,
      },
    ],
    [endKey]: { scale: scaleKey, field: `${metric}1` },
  };
};

export const getCornerRadiusEncodings = (options: BarSpecOptions): RectEncodeEntry => {
  const { type, lineWidth, metric, hasSquareCorners, s2 } = options;
  const value = hasSquareCorners ? 0 : Math.max(1, CORNER_RADIUS - getLineWidthPixelsFromLineWidth(lineWidth) / 2);
  const s2Value = hasSquareCorners ? 0 : 4;
  const cornerRadius = s2 ? s2Value : value;

  let rectEncodeEntry: RectEncodeEntry;

  if (type === 'dodged' && !isDodgedAndStacked(options)) {
    rectEncodeEntry = {
      cornerRadiusTopLeft: [{ test: `datum.${metric} > 0`, value: cornerRadius }, { value: 0 }],
      cornerRadiusTopRight: [{ test: `datum.${metric} > 0`, value: cornerRadius }, { value: 0 }],
      cornerRadiusBottomLeft: [{ test: `datum.${metric} < 0`, value: cornerRadius }, { value: 0 }],
      cornerRadiusBottomRight: [{ test: `datum.${metric} < 0`, value: cornerRadius }, { value: 0 }],
    };
  } else {
    rectEncodeEntry = getStackedCornerRadiusEncodings(options);
  }

  return rotateRectClockwiseIfNeeded(rectEncodeEntry, options);
};

export const getStackedCornerRadiusEncodings = ({
  name,
  metric,
  lineWidth,
  hasSquareCorners,
  s2,
}: BarSpecOptions): RectEncodeEntry => {
  const topTestString = `datum.${metric}1 > 0 && data('${name}_stacks')[indexof(pluck(data('${name}_stacks'), '${STACK_ID}'), datum.${STACK_ID})].max_${metric}1 === datum.${metric}1`;
  const bottomTestString = `datum.${metric}1 < 0 && data('${name}_stacks')[indexof(pluck(data('${name}_stacks'), '${STACK_ID}'), datum.${STACK_ID})].min_${metric}1 === datum.${metric}1`;
  const value = hasSquareCorners ? 0 : Math.max(1, CORNER_RADIUS - getLineWidthPixelsFromLineWidth(lineWidth) / 2);
  const s2Value = hasSquareCorners ? 0 : 4;
  const cornerRadius = s2 ? s2Value : value;

  return {
    cornerRadiusTopLeft: [{ test: topTestString, value: cornerRadius }, { value: 0 }],
    cornerRadiusTopRight: [{ test: topTestString, value: cornerRadius }, { value: 0 }],
    cornerRadiusBottomLeft: [{ test: bottomTestString, value: cornerRadius }, { value: 0 }],
    cornerRadiusBottomRight: [{ test: bottomTestString, value: cornerRadius }, { value: 0 }],
  };
};

export const rotateRectClockwiseIfNeeded = (
  rectEncodeEntry: RectEncodeEntry,
  { orientation }: BarSpecOptions
): RectEncodeEntry => {
  if (orientation === 'vertical') return rectEncodeEntry;
  return {
    cornerRadiusTopLeft: rectEncodeEntry.cornerRadiusBottomLeft,
    cornerRadiusTopRight: rectEncodeEntry.cornerRadiusTopLeft,
    cornerRadiusBottomLeft: rectEncodeEntry.cornerRadiusBottomRight,
    cornerRadiusBottomRight: rectEncodeEntry.cornerRadiusTopRight,
  };
};

export const getBaseBarEnterEncodings = (options: BarSpecOptions): EncodeEntry => ({
  ...getMetricEncodings(options),
  ...getCornerRadiusEncodings(options),
});

/**
 * Returns the Vega fill encoding for the bar. When {@link BarSpecOptions.colorOverride} is set
 * it takes precedence and the bar fill is taken from that data field (one color per row).
 * Otherwise fill is from the color scale via {@link getColorProductionRule} using {@link BarSpecOptions.color}.
 */
export const getBarFillEncoding = (options: BarSpecOptions): ColorValueRef => {
  const { colorOverride, color, colorScheme, s2 } = options;
  if (colorOverride) {
    return { signal: `datum[${JSON.stringify(colorOverride)}]` };
  }
  return getColorProductionRule(color, colorScheme, undefined, s2);
};

export const getBarEnterEncodings = (options: BarSpecOptions): EncodeEntry => ({
  fill: getBarFillEncoding(options),
  fillOpacity: getOpacityProductionRule(options.opacity),
  tooltip: getTooltip(options.chartTooltips, options.name),
});

export const getBarUpdateEncodings = (options: BarSpecOptions): EncodeEntry => ({
  cursor: getCursor(options.chartPopovers, options.hasOnClick),
  opacity: getMarkOpacity(options),
  stroke: getStroke(options),
  strokeDash: getStrokeDash(options),
  strokeWidth: getStrokeWidth(options),
});

export const getStroke = (options: BarSpecOptions): ProductionRule<ColorValueRef> => {
  const { name, chartPopovers, colorScheme, idKey, s2 } = options;
  const defaultProductionRule = getBarFillEncoding(options);
  if (!hasPopover({ chartPopovers })) {
    return [defaultProductionRule];
  }

  return [
    {
      test: `(${SELECTED_ITEM} && ${SELECTED_ITEM} === datum.${idKey}) || (${SELECTED_GROUP} && ${SELECTED_GROUP} === datum.${name}_selectedGroupId)`,
      value: getColorValue('static-blue', colorScheme, s2),
    },
    defaultProductionRule,
  ];
};

export const getDimensionSelectionRing = (options: BarSpecOptions): RectMark => {
  const { name, colorScheme, paddingRatio, orientation, s2 } = options;

  const update =
    orientation === 'vertical'
      ? {
          y: { value: 0 },
          y2: { signal: 'height' },
          xc: { signal: `scale('xBand', datum.${name}_selectedGroupId) + bandwidth('xBand')/2` },
          width: { signal: `bandwidth('xBand')/(1 - ${paddingRatio} / 2)` },
        }
      : {
          x: { value: 0 },
          x2: { signal: 'width' },
          yc: { signal: `scale('yBand', datum.${name}_selectedGroupId) + bandwidth('yBand')/2` },
          height: { signal: `bandwidth('yBand')/(1 - ${paddingRatio} / 2)` },
        };

  return {
    name: `${name}_selectionRing`,
    type: 'rect',
    from: {
      data: `${name}_selectedData`,
    },
    interactive: false,
    encode: {
      enter: {
        fill: { value: 'transparent' },
        strokeWidth: { value: 2 },
        stroke: { value: getColorValue('static-blue', colorScheme, s2) },
        cornerRadius: { value: 6 },
      },
      update,
    },
  };
};

export const getStrokeDash = ({ chartPopovers, idKey, lineType }: BarSpecOptions): ProductionRule<ArrayValueRef> => {
  const defaultProductionRule = getStrokeDashProductionRule(lineType);
  if (!hasPopover({ chartPopovers })) {
    return [defaultProductionRule];
  }

  return [
    { test: `isValid(${SELECTED_ITEM}) && ${SELECTED_ITEM} === datum.${idKey}`, value: [] },
    defaultProductionRule,
  ];
};

export const getStrokeWidth = ({
  chartPopovers,
  idKey,
  lineWidth,
  name,
}: BarSpecOptions): ProductionRule<NumericValueRef> => {
  const lineWidthValue = getLineWidthPixelsFromLineWidth(lineWidth);
  const defaultProductionRule = { value: lineWidthValue };
  const popovers = getPopovers(chartPopovers, name);
  const popoverWithDimensionHighlightExists = popovers.some(
    ({ UNSAFE_highlightBy }) => UNSAFE_highlightBy === 'dimension'
  );

  if (popovers.length === 0 || popoverWithDimensionHighlightExists) {
    return [defaultProductionRule];
  }

  return [
    {
      test: `(isValid(${SELECTED_ITEM}) && ${SELECTED_ITEM} === datum.${idKey}) || (isValid(${SELECTED_GROUP}) && ${SELECTED_GROUP} === datum.${name}_selectedGroupId)`,
      value: Math.max(lineWidthValue, 2),
    },
    defaultProductionRule,
  ];
};

export const getBarPadding = (paddingRatio: number, paddingOuter?: number) => {
  return getBandPadding(paddingRatio, paddingOuter);
};

export const getScaleValues = (options: BarSpecOptions) => {
  return options.type === 'stacked' || isDodgedAndStacked(options) ? [`${options.metric}1`] : [options.metric];
};

export interface BarOrientationProperties {
  metricAxis: 'x' | 'y';
  dimensionAxis: 'x' | 'y';
  metricScaleKey: string;
  dimensionScaleKey: 'xBand' | 'yBand';
  dimensionSizeSignal: 'width' | 'height';
  metricSizeSignal: 'width' | 'height';
}

export const getOrientationProperties = (orientation: Orientation, scaleName?: string): BarOrientationProperties =>
  orientation === 'vertical'
    ? {
        metricAxis: 'y',
        dimensionAxis: 'x',
        metricScaleKey: scaleName || 'yLinear',
        dimensionScaleKey: 'xBand',
        dimensionSizeSignal: 'width',
        metricSizeSignal: 'height',
      }
    : {
        metricAxis: 'x',
        dimensionAxis: 'y',
        metricScaleKey: scaleName || 'xLinear',
        dimensionScaleKey: 'yBand',
        dimensionSizeSignal: 'height',
        metricSizeSignal: 'width',
      };

export const getBaseScaleName = (options: BarSpecOptions) => {
  const { metricAxis, orientation } = options;
  const { metricScaleKey } = getOrientationProperties(orientation);
  return metricAxis || metricScaleKey;
};

/**
 * Returns the mark for the dimension area position of a stacked bar
 * @param options
 * @returns
 */
export const getBarDimensionHoverArea = (options: BarSpecOptions, type: 'stacked' | 'dodged'): RectMark => {
  const { dimension, name: barName } = options;

  return {
    name: `${barName}_${DIMENSION_HOVER_AREA}`,
    description: `hover area for ${barName} dimensions`,
    type: 'rect',
    from: { data: `${barName}_${type === 'stacked' ? 'stacks' : 'groups'}` },
    interactive: true,
    clip: true,
    encode: {
      enter: {
        fill: { value: 'transparent' },
        tooltip: getTooltip(options.chartTooltips ?? [], `${barName}_${DIMENSION_HOVER_AREA}`, false, { dimension }),
      },
      update: {
        ...getBarDimensionAreaPositionEncodings(options),
      },
    },
  };
};

/**
 * Returns the encodings for the dimension area position of a stacked bar
 * @param options
 * @returns
 */
export const getBarDimensionAreaPositionEncodings = (options: BarSpecOptions): RectEncodeEntry => {
  const { dimension, orientation } = options;
  const { dimensionScaleKey, metricAxis, dimensionAxis, dimensionSizeSignal, metricSizeSignal } =
    getOrientationProperties(orientation);

  return {
    [metricAxis]: { value: 0 },
    [`${metricAxis}2`]: { signal: `${metricSizeSignal}` },
    [dimensionAxis]: {
      signal: `scale('${dimensionScaleKey}', datum.${dimension}) - bandwidth('${dimensionScaleKey}') * paddingInner / 2 / (1 - paddingInner)`,
    },
    [dimensionSizeSignal]: {
      signal: `bandwidth('${dimensionScaleKey}') * ( 1 + paddingInner / (1 - paddingInner))`,
    },
  };
};
