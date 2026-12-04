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
import {
  AreaEncodeEntry,
  ArrayValueRef,
  ColorValueRef,
  Compare,
  EncodeEntry,
  FromFacet,
  GroupMark,
  NumericValueRef,
  PathMark,
  ProductionRule,
  SignalRef,
  SymbolMark,
} from 'vega';

import {
  AnimationType,
  BACKGROUND_COLOR,
  CHART_SIZE_FONT_SIZE,
  COLOR_SCALE,
  DEFAULT_ANIMATION_TYPES,
  DEFAULT_OPACITY_RULE,
  DEFAULT_TRANSFORMED_TIME_DIMENSION,
  FADE_FACTOR,
  FIRST_MARK_ID,
  HOVER_SHAPE,
  HOVER_SHAPE_COUNT,
  HOVER_SIZE,
  LINEAR_COLOR_SCALE,
  LINE_TYPE_SCALE,
  LINE_WIDTH_SCALE,
  MARK_ID,
  OPACITY_SCALE,
  SELECTED_GROUP,
  SELECTED_ITEM,
  SYMBOL_SIZE_SCALE,
} from '@spectrum-charts/core-s2/constants';
import { getS2ColorValue } from '@spectrum-charts/core-s2/tokens';

import {
  addHoveredItemOpacityRules,
  getControlledHighlightedItemOpacityRule,
} from '../chartInspect/chartInspectUtils.js';
import { LineMarkOptions } from '../line/lineUtils.js';
import { getScaleName } from '../scale/scaleSpecBuilder.js';
import {
  getLineWidthPixelsFromLineWidth,
  getStrokeDashFromLineType,
  getVegaSymbolSizeFromRscSymbolSize,
} from '../specUtils.js';
import {
  AreaSpecOptions,
  BarSpecOptions,
  ChartActionBarOptions,
  ChartInspectOptions,
  ChartPopoverOptions,
  ColorFacet,
  ColorScheme,
  DonutSpecOptions,
  DualFacet,
  HighlightedItem,
  LineTypeFacet,
  LineWidthFacet,
  MetricRangeOptions,
  OpacityFacet,
  ProductionRuleTests,
  ScaleType,
  ScatterSpecOptions,
  SegmentLabelOptions,
  SymbolSizeFacet,
  TrendlineOptions,
  VennSpecOptions,
} from '../types/index.js';
import { getHoverMarkName } from './hoverMarkUtils.js';

/**
 * Gets a series facet whose groups are drawn in first-row order, so re-shown series keep their z-order.
 * @param name facet name
 * @param data source data name
 * @param groupby facet fields
 * @returns group mark from and sort
 */
export const getSeriesFacet = (
  name: string,
  data: string,
  groupby: string | string[]
): { from: FromFacet; sort: Compare } => ({
  from: {
    facet: {
      name,
      data,
      groupby,
      aggregate: { fields: [MARK_ID], ops: ['min'], as: [FIRST_MARK_ID] },
    },
  },
  sort: { field: `datum.${FIRST_MARK_ID}` },
});

/**
 * If a popover, action bar, or hasOnClick exists on the mark, then set the cursor to a pointer.
 * @param chartPopovers
 * @param hasOnClick
 * @param chartActionBars
 * @returns cursor encoding
 */
export const getCursor = (
  chartPopovers: ChartPopoverOptions[],
  hasOnClick?: boolean,
  chartActionBars?: ChartActionBarOptions[]
): EncodeEntry['cursor'] => {
  if (hasOnClick || chartPopovers.length || chartActionBars?.length) {
    return { value: 'pointer' };
  }
};

/**
 * If an inspect exists on the mark, then set the inspect encoding.
 */
export function getInspectEncoding(
  chartInspects: ChartInspectOptions[],
  name: string,
  nestedDatum?: boolean,
  metaData?: Record<string, unknown>
): ProductionRuleTests<SignalRef> | SignalRef | undefined {
  // skip annotations
  if (chartInspects.length) {
    const datumRef = nestedDatum ? 'datum.datum' : 'datum';
    const metaDataPart = metaData ? `, ${JSON.stringify(metaData)}` : '';
    const defaultInspectSignal = {
      signal: `inspectDatum(${datumRef}, '${name}'${metaDataPart})`,
    };
    // if the inspect has an excludeDataKey option, then disable the inspect where that key is present
    const excludeDataKeys = chartInspects[0].excludeDataKeys;
    if (excludeDataKeys?.length) {
      return [
        ...excludeDataKeys.map((excludeDataKey) => ({ test: `datum.${excludeDataKey}`, signal: 'false' })),
        defaultInspectSignal,
      ];
    }

    return defaultInspectSignal;
  }
}

/**
 * returns the border stroke encodings for stacked bar/area
 */
export const getBorderStrokeEncodings = (isStacked: boolean, isArea = false): AreaEncodeEntry => {
  if (isStacked)
    return {
      stroke: { signal: BACKGROUND_COLOR },
      strokeWidth: { value: isArea ? 1.5 : 1 },
      strokeJoin: { value: 'round' },
    };
  return {};
};

/**
 * Whether hover animates: `animations={false}` turns it off, otherwise `animationTypes` and interactivity decide.
 * @param animations
 * @param animationTypes
 * @param isInteractive whether the mark responds to hover or is highlighted
 * @returns boolean
 */
export const isHoverAnimationEnabled = (
  animations: boolean | undefined,
  animationTypes: AnimationType[] | undefined,
  isInteractive: boolean
): boolean => animations !== false && (animationTypes ?? DEFAULT_ANIMATION_TYPES).includes('hover') && isInteractive;

/**
 * Whether draw-in animates: `animations={false}` turns it off, otherwise `animationTypes` decides.
 * @param animations
 * @param animationTypes
 * @returns boolean
 */
export const isDrawInAnimationEnabled = (
  animations: boolean | undefined,
  animationTypes: AnimationType[] | undefined
): boolean => animations !== false && (animationTypes ?? DEFAULT_ANIMATION_TYPES).includes('drawIn');

/**
 * Checks if there are any inspects, popovers, or action bars on the mark
 * @param children
 * @returns
 */
export const isInteractive = (options: {
  chartActionBars?: ChartActionBarOptions[];
  chartPopovers?: ChartPopoverOptions[];
  chartInspects?: ChartInspectOptions[];
  hasOnClick?: boolean;
  hasOnContextMenu?: boolean;
  hasOnMouseInput?: boolean;
  hasMouseInteraction?: boolean;
  metricRanges?: MetricRangeOptions[];
  segmentLabels?: SegmentLabelOptions[];
  trendlines?: TrendlineOptions[];
}): boolean => {
  const hasOnClick = 'hasOnClick' in options && options.hasOnClick;
  const hasOnContextMenu = 'hasOnContextMenu' in options && options.hasOnContextMenu;
  const hasMouseInteraction = 'hasMouseInteraction' in options && options.hasMouseInteraction;
  const metricRanges = ('metricRanges' in options && options.metricRanges) || [];
  const segmentLabels = ('segmentLabels' in options && options.segmentLabels) || [];
  const trendlines = ('trendlines' in options && options.trendlines) || [];

  return (
    hasOnClick ||
    hasOnContextMenu ||
    options.hasOnMouseInput ||
    hasMouseInteraction ||
    hasActionBar(options) ||
    hasPopover(options) ||
    hasInspect(options) ||
    trendlines.some((trendline) => trendline.displayOnHover) ||
    metricRanges.some((metricRange) => metricRange.displayOnHover) ||
    // a direct/rich label showing value/percent needs hover feedback even with no popover/inspect configured
    segmentLabels.some((segmentLabel) => segmentLabel.value !== false || segmentLabel.percent)
  );
};

export const hasActionBar = (options: { chartActionBars?: ChartActionBarOptions[] }): boolean =>
  Boolean('chartActionBars' in options && options.chartActionBars?.length);

export const hasPopover = (options: { chartPopovers?: ChartPopoverOptions[] }): boolean =>
  Boolean('chartPopovers' in options && options.chartPopovers?.length);

export const hasInspect = (options: { chartInspects?: ChartInspectOptions[] }): boolean =>
  Boolean('chartInspects' in options && options.chartInspects?.length);

/**
 * Gets the color encoding
 * @param color
 * @param colorScheme
 * @param colorScaleType
 * @returns ColorValueRef
 */
export const getColorProductionRule = (
  color: ColorFacet | DualFacet,
  colorScheme: ColorScheme,
  colorScaleType: 'linear' | 'ordinal' = 'ordinal'
): ColorValueRef => {
  const colorScaleName = colorScaleType === 'linear' ? LINEAR_COLOR_SCALE : COLOR_SCALE;
  if (Array.isArray(color)) {
    return {
      signal: `scale('colors', datum.${color[0]})[indexof(domain('secondaryColor'), datum.${color[1]})% length(scale('colors', datum.${color[0]}))]`,
    };
  }
  if (typeof color === 'string') {
    return { scale: colorScaleName, field: color };
  }
  return { value: getS2ColorValue(color.value, colorScheme) };
};

/**
 * gets the color encoding in a signal string format
 * @param color
 * @param colorScheme
 * @param colorScaleType
 * @returns string
 */
export const getColorProductionRuleSignalString = (
  color: ColorFacet | DualFacet,
  colorScheme: ColorScheme,
  colorScaleType: 'linear' | 'ordinal' = 'ordinal'
): string => {
  const colorRule = getColorProductionRule(color, colorScheme, colorScaleType);
  if ('signal' in colorRule) {
    return colorRule.signal;
  }
  if ('scale' in colorRule && 'field' in colorRule) {
    return `scale('${colorRule.scale as string}', datum.${colorRule.field as string})`;
  }
  if ('value' in colorRule && colorRule.value) {
    return `'${colorRule.value as string}'`;
  }
  return '';
};

export const getLineWidthProductionRule = (
  lineWidth: LineWidthFacet | DualFacet | undefined
): NumericValueRef | undefined => {
  if (!lineWidth) return;
  if (Array.isArray(lineWidth)) {
    // 2d key reference for setting line width
    return {
      signal: `scale('lineWidths', datum.${lineWidth[0]})[indexof(domain('secondaryLineWidth'), datum.${lineWidth[1]})% length(scale('lineWidths', datum.${lineWidth[0]}))]`,
    };
  }
  // key reference for setting line width
  if (typeof lineWidth === 'string') {
    return { scale: LINE_WIDTH_SCALE, field: lineWidth };
  }
  // static value for setting line width
  return { value: getLineWidthPixelsFromLineWidth(lineWidth.value) };
};

export const getOpacityProductionRule = (opacity: OpacityFacet | DualFacet): { signal: string } | { value: number } => {
  if (Array.isArray(opacity)) {
    return {
      signal: `scale('opacities', datum.${opacity[0]})[indexof(domain('secondaryOpacity'), datum.${opacity[1]})% length(scale('opacities', datum.${opacity[0]}))]`,
    };
  }
  if (typeof opacity === 'string') {
    return { signal: `scale('${OPACITY_SCALE}', datum.${opacity})` };
  }
  return { value: opacity.value };
};

export const getSymbolSizeProductionRule = (symbolSize: SymbolSizeFacet): NumericValueRef => {
  // key reference for setting symbol size
  if (typeof symbolSize === 'string') {
    return { scale: SYMBOL_SIZE_SCALE, field: symbolSize };
  }
  // static value for setting symbol size
  return { value: getVegaSymbolSizeFromRscSymbolSize(symbolSize.value) };
};

export const getStrokeDashProductionRule = (lineType: LineTypeFacet | DualFacet): ArrayValueRef => {
  if (Array.isArray(lineType)) {
    return {
      signal: `scale('lineTypes', datum.${lineType[0]})[indexof(domain('secondaryLineType'), datum.${lineType[1]})% length(scale('lineTypes', datum.${lineType[0]}))]`,
    };
  }
  if (typeof lineType === 'string') {
    return { scale: LINE_TYPE_SCALE, field: lineType };
  }
  return { value: getStrokeDashFromLineType(lineType.value) };
};

export const getDirectLabelFontSizeProductionRule = (fontSize?: number): { signal: string } | { value: number } =>
  fontSize == null ? { signal: CHART_SIZE_FONT_SIZE } : { value: fontSize };

export const getHighlightOpacityValue = (
  opacityValue: { signal: string } | { value: number } = DEFAULT_OPACITY_RULE
): NumericValueRef => {
  if ('signal' in opacityValue) {
    return { signal: `${opacityValue.signal} * ${FADE_FACTOR}` };
  }
  return { value: opacityValue.value * FADE_FACTOR };
};

/**
 * gets the correct x encoding for marks that support scaleType
 * @param scaleType
 * @param dimension
 * @returns x encoding
 */
export const getXProductionRule = (scaleType: ScaleType, dimension: string): NumericValueRef => {
  const scale = getScaleName('x', scaleType);
  if (scaleType === 'time') {
    return { scale, field: DEFAULT_TRANSFORMED_TIME_DIMENSION };
  }
  return { scale, field: dimension };
};

/**
 * Gets the y encoding for marks
 * @param metricAxis
 * @param metric
 * @returns y encoding
 */
export const getYProductionRule = (metricAxis: string | undefined, metric: string): NumericValueRef => {
  return { scale: metricAxis || 'yLinear', field: metric };
};

/**
 * Gets the points used for the voronoi calculation
 * @param dataSource the name of the data source that will be used in the voronoi calculation
 * @param dimension the dimension for the x encoding
 * @param metric the metric for the y encoding
 * @param name the name of the component the voronoi is associated with, i.e. `scatter0`
 * @param scaleType the scale type for the x encoding
 * @returns SymbolMark
 */
export const getPointsForVoronoi = (
  dataSource: string,
  dimension: string,
  metric: string,
  name: string,
  scaleType: ScaleType,
  metricAxis?: string
): SymbolMark => {
  return {
    name: `${name}_pointsForVoronoi`,
    description: `${name}_pointsForVoronoi`,
    type: 'symbol',
    from: { data: dataSource },
    interactive: false,
    encode: {
      enter: {
        fill: { value: 'transparent' },
        stroke: { value: 'transparent' },
      },
      update: {
        y: getYProductionRule(metricAxis, metric),
        x: getXProductionRule(scaleType, dimension),
      },
    },
  };
};

/**
 * Gets the voronoi path used for inspects and popovers
 * @param markOptions
 * @param dataSource name of the point data source the voronoi is based on
 * @returns PathMark
 */
export const getVoronoiPath = (
  markOptions: AreaSpecOptions | LineMarkOptions | ScatterSpecOptions,
  dataSource: string,
  dimensionOnly = false
): PathMark => {
  const { chartPopovers, chartInspects, name: markName } = markOptions;
  const chartActionBars = 'chartActionBars' in markOptions ? markOptions.chartActionBars : undefined;
  const hasOnClick = 'hasOnClick' in markOptions && markOptions.hasOnClick;
  return {
    name: `${markName}_voronoi`,
    description: `${markName}_voronoi`,
    type: 'path',
    from: { data: dataSource },
    encode: {
      enter: {
        fill: { value: 'transparent' },
        stroke: { value: 'transparent' },
        isVoronoi: { value: true },
      },
      update: {
        tooltip: getInspectEncoding(chartInspects ?? [], markName, true),
        cursor: getCursor(chartPopovers ?? [], hasOnClick, chartActionBars),
      },
    },
    transform: [
      {
        type: 'voronoi',
        x: `datum.x`,
        y: dimensionOnly ? { expr: '0' } : 'datum.y',
        // on initial render, width/height could be 0 which causes problems
        size: [{ signal: 'max(width, 1)' }, { signal: 'max(height, 1)' }],
      },
    ],
  };
};

/**
 * Gets the hover area for the mark
 * @param chartInspects
 * @param dataSource the name of the data source that will be used in the hover area calculation
 * @param dimension the dimension for the x encoding
 * @param metric the metric for the y encoding
 * @param name the name of the component the hover area is associated with, i.e. `scatter0`
 * @param scaleType the scale type for the x encoding
 * @param yEncoding optional Y encoding production rule
 * @returns GroupMark
 */
export const getItemHoverArea = (
  chartInspects: ChartInspectOptions[],
  dataSource: string,
  dimension: string,
  metric: string,
  name: string,
  scaleType: ScaleType,
  yEncoding?: ProductionRule<NumericValueRef>
): GroupMark => {
  return {
    name: `${name}_hoverGroup`,
    type: 'group',
    clip: true,
    marks: getHoverSizes().map((size, i) => ({
      name: getHoverMarkName(name, i),
      type: 'symbol',
      from: { data: dataSource },
      encode: {
        enter: {
          shape: { value: HOVER_SHAPE },
          fill: { value: 'transparent' },
          stroke: { value: 'transparent' },
        },
        update: {
          y: yEncoding,
          tooltip: getInspectEncoding(chartInspects, name, false),
          size: getHoverSizeSignal(size),
          x: getXProductionRule(scaleType, dimension),
        },
      },
    })),
  };
};

export const getHoverSizes = (): number[] => new Array(HOVER_SHAPE_COUNT).fill(0).map((_, i) => HOVER_SIZE / 2 ** i);

const getHoverSizeSignal = (size: number): SignalRef => ({
  signal: `${size} * max(width, 1) / 1000`,
});

/**
 * Gets the opacity for the mark (used to highlight marks).
 * This will take into account if there are any inspects or popovers on the mark.
 * @param options
 * @returns
 */
export const getMarkOpacity = (
  options: BarSpecOptions | DonutSpecOptions | VennSpecOptions
): ({ test?: string } & NumericValueRef)[] => {
  const { idKey, name: markName } = options;
  const rules: ({ test?: string } & NumericValueRef)[] = [DEFAULT_OPACITY_RULE];

  // without interactive components, only the controlled highlight can fade marks
  if (!isInteractive(options)) {
    return [getControlledHighlightedItemOpacityRule(idKey), ...rules];
  }

  addHoveredItemOpacityRules(rules, options);

  // if a bar is hovered/selected, all other bars should have reduced opacity
  if (hasPopover(options)) {
    return [
      {
        test: `isValid(${SELECTED_ITEM})`,
        signal: `${SELECTED_ITEM} === datum.${idKey} ? 1 : ${FADE_FACTOR}`,
      },
      {
        test: `isValid(${SELECTED_GROUP})`,
        signal: `${SELECTED_GROUP} === datum.${markName}_selectedGroupId ? 1 : ${FADE_FACTOR}`,
      },
      ...rules,
    ];
  }

  return rules;
};

export const getInteractiveMarkName = (
  options: {
    chartActionBars?: ChartActionBarOptions[];
    chartPopovers?: ChartPopoverOptions[];
    chartInspects?: ChartInspectOptions[];
    hasOnClick?: boolean;
    hasOnContextMenu?: boolean;
    hasOnMouseInput?: boolean;
    hasMouseInteraction?: boolean;
    highlightedItem?: HighlightedItem;
    metricRanges?: MetricRangeOptions[];
    trendlines?: TrendlineOptions[];
  },
  name: string
): string | undefined => {
  // if the line has an interactive component, this line is the target for the interactive component
  if (isInteractive(options)) {
    return name;
  }
  // if there is a trendline with an interactive component on the line, then the trendline is the target for the interactive component
  if ('trendlines' in options && options.trendlines?.some((trendline) => isInteractive(trendline))) {
    return `${name}Trendline`;
  }
};
