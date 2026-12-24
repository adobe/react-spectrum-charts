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
import { produce } from 'immer';
import { ColorValueRef, EncodeEntry, LineMark, Mark, NumericValueRef, ProductionRule, RectMark } from 'vega';

import {
  CHART_SIZE_STROKE_WIDTH,
  DEFAULT_OPACITY_RULE,
  DRAW_IN_ANIM_T,
  DRAW_IN_ANIM_T_EASED,
  FADE_FACTOR,
  HISTOGRAM_BIN_END,
  HISTOGRAM_BIN_START,
  HISTOGRAM_CURVE_X,
  HISTOGRAM_CURVE_Y,
  HISTOGRAM_Y0,
  HISTOGRAM_Y1,
  HOVERED_ITEM,
  S2_EASE_IN_OUT,
  SELECTED_ITEM,
} from '@spectrum-charts/core-s2/constants';
import { getS2ColorValue, spectrumColors } from '@spectrum-charts/core-s2/tokens';

import { getControlledHighlightedItemOpacityRule } from '../chartInspect/chartInspectUtils.js';
import { getCubicBezierExpr } from '../marks/drawInAnimationUtils.js';
import {
  getColorProductionRule,
  getCursor,
  getInspectEncoding,
  hasPopover,
  isInteractive,
} from '../marks/markUtils.js';
import { HistogramSpecOptions } from '../types/index.js';
import {
  getHistogramBinsDataName,
  getHistogramDensityCurveDataName,
  getHistogramStackTopField,
  hasHistogramDensityCurve,
  isHistogramStacked,
} from './histogramDataUtils.js';

export const HISTOGRAM_X_SCALE = 'xLinear';
export const HISTOGRAM_Y_SCALE = 'yLinear';
/** Half of the gap between neighboring bars, in pixels. */
export const HISTOGRAM_HALF_GAP = 1;
/** Corner radius of bars at least `HISTOGRAM_FULL_RADIUS_WIDTH` pixels wide. */
export const HISTOGRAM_CORNER_RADIUS = 4;
/** Bars this many pixels wide or narrower get square corners. */
export const HISTOGRAM_SQUARE_CORNER_WIDTH = 4;
/** Bars this many pixels wide or wider get the full corner radius. */
export const HISTOGRAM_FULL_RADIUS_WIDTH = 16;
export const HISTOGRAM_SELECTED_STROKE_WIDTH = 2;
/** Share of the sweep draw-in spent staggering bar start times from left to right. */
export const HISTOGRAM_SWEEP_STAGGER = 0.6;

/**
 * Whether bins run up the y axis with bars growing to the right.
 * @param options - histogram spec options
 * @returns boolean
 */
export const isHistogramHorizontal = (options: Pick<HistogramSpecOptions, 'orientation'>): boolean =>
  options.orientation === 'horizontal';

/**
 * Gets the scale bins are placed on: x for vertical bars, y for horizontal bars.
 * @param options - histogram spec options
 * @returns scale name
 */
export const getHistogramBinScale = (options: HistogramSpecOptions): string =>
  isHistogramHorizontal(options) ? HISTOGRAM_Y_SCALE : HISTOGRAM_X_SCALE;

/**
 * Gets the scale bar heights are read on: y for vertical bars, x for horizontal bars.
 * @param options - histogram spec options
 * @returns scale name
 */
export const getHistogramValueScale = (options: HistogramSpecOptions): string =>
  isHistogramHorizontal(options) ? HISTOGRAM_X_SCALE : HISTOGRAM_Y_SCALE;

/**
 * Gets an expression for a bin's 0-1 draw-in progress, staggered from left to right for `sweep`.
 * @param options - histogram spec options
 * @returns expression string
 */
export const getHistogramDrawInProgress = (options: HistogramSpecOptions): string => {
  if (options.drawInEffect !== 'sweep') return DRAW_IN_ANIM_T_EASED;
  // sweeps from the lowest bin: left to right, or bottom to top when horizontal
  const binPosition = isHistogramHorizontal(options)
    ? `(height - scale('${HISTOGRAM_Y_SCALE}', datum.${HISTOGRAM_BIN_START})) / max(height, 1)`
    : `scale('${HISTOGRAM_X_SCALE}', datum.${HISTOGRAM_BIN_START}) / max(width, 1)`;
  const position = `clamp(${binPosition}, 0, 1)`;
  const stagger = HISTOGRAM_SWEEP_STAGGER;
  const local = `clamp((${DRAW_IN_ANIM_T} - ${position} * ${stagger}) / ${1 - stagger}, 0, 1)`;
  return getCubicBezierExpr(S2_EASE_IN_OUT, local);
};

/**
 * Whether bars change size during draw-in, rather than only fading.
 * @param options - histogram spec options
 * @returns boolean
 */
export const isHistogramDrawInGrowing = ({ drawInEffect, isDrawInAnimate }: HistogramSpecOptions): boolean =>
  Boolean(isDrawInAnimate) && drawInEffect !== 'fade';

/**
 * Gets pixel expressions for the near and far edges of a bar along its bin axis.
 * @param options - histogram spec options
 * @returns [low edge, high edge]
 */
export const getHistogramBarSpan = (options: HistogramSpecOptions): [string, string] => {
  const scale = getHistogramBinScale(options);
  const start = `scale('${scale}', datum.${HISTOGRAM_BIN_START})`;
  const end = `scale('${scale}', datum.${HISTOGRAM_BIN_END})`;
  return [`min(${start}, ${end})`, `max(${start}, ${end})`];
};

/**
 * Gets the encodings that place a bar along its bin axis, minus the gap between bars.
 * @param options - histogram spec options
 * @returns EncodeEntry
 */
export const getHistogramBinEncodings = (options: HistogramSpecOptions): EncodeEntry => {
  const [low, high] = getHistogramBarSpan(options);
  const inset = `min(${HISTOGRAM_HALF_GAP}, ((${high}) - (${low})) / 4)`;
  const [first, second] = isHistogramHorizontal(options) ? ['y', 'y2'] : ['x', 'x2'];
  return {
    [first]: { signal: `${low} + ${inset}` },
    [second]: { signal: `${high} - ${inset}` },
  };
};

/**
 * Gets the encodings for a bar's length along the value axis, growing from the baseline during draw-in.
 * @param options - histogram spec options
 * @returns EncodeEntry
 */
export const getHistogramValueEncodings = (options: HistogramSpecOptions): EncodeEntry => {
  const scale = getHistogramValueScale(options);
  const [top, base] = isHistogramHorizontal(options) ? ['x2', 'x'] : ['y', 'y2'];
  if (!isHistogramDrawInGrowing(options)) {
    return {
      [top]: { scale, field: HISTOGRAM_Y1 },
      [base]: { scale, field: HISTOGRAM_Y0 },
    };
  }
  const progress = getHistogramDrawInProgress(options);
  return {
    [top]: { signal: `scale('${scale}', datum.${HISTOGRAM_Y1} * ${progress})` },
    [base]: { signal: `scale('${scale}', datum.${HISTOGRAM_Y0} * ${progress})` },
  };
};

/**
 * Gets an expression for a bar's corner radius, ramping from square for narrow bars to the full radius for wide ones.
 * @param width - expression for the bar's pixel width
 * @returns expression string
 */
export const getHistogramCornerRadiusExpr = (width: string): string => {
  const ramp = HISTOGRAM_FULL_RADIUS_WIDTH - HISTOGRAM_SQUARE_CORNER_WIDTH;
  const progress = `(${width} - ${HISTOGRAM_SQUARE_CORNER_WIDTH}) / ${ramp}`;
  return `${HISTOGRAM_CORNER_RADIUS} * clamp(${progress}, 0, 1)`;
};

/**
 * Gets the rounded corners at the end of each bin's top bar, squarer for narrow bars.
 * @param options - histogram spec options
 * @returns EncodeEntry
 */
export const getHistogramCornerRadiusEncodings = (options: HistogramSpecOptions): EncodeEntry => {
  const stackTop = `datum.${getHistogramStackTopField(options.name)}`;
  const isEnd = isHistogramStacked(options)
    ? `datum.${HISTOGRAM_Y1} > datum.${HISTOGRAM_Y0} && datum.${HISTOGRAM_Y1} === ${stackTop}`
    : `datum.${HISTOGRAM_Y1} > 0`;
  const [low, high] = getHistogramBarSpan(options);
  const width = `(${high}) - (${low}) - 2 * ${HISTOGRAM_HALF_GAP}`;
  const radius: ProductionRule<NumericValueRef> = [
    { test: isEnd, signal: getHistogramCornerRadiusExpr(width) },
    { value: 0 },
  ];
  if (isHistogramHorizontal(options)) return { cornerRadiusTopRight: radius, cornerRadiusBottomRight: radius };
  return { cornerRadiusTopLeft: radius, cornerRadiusTopRight: radius };
};

/**
 * Gets the opacity rules that fade every other bin while one is hovered or selected.
 * @param options - histogram spec options
 * @returns opacity rules
 */
export const getHistogramOpacity = (options: HistogramSpecOptions): ({ test?: string } & NumericValueRef)[] => {
  const { idKey, name } = options;
  if (!isInteractive(options)) {
    return [getControlledHighlightedItemOpacityRule(idKey), DEFAULT_OPACITY_RULE];
  }
  const hoveredItem = `${name}_${HOVERED_ITEM}`;
  const rules: ({ test?: string } & NumericValueRef)[] = [
    { test: `isValid(${hoveredItem})`, signal: `${hoveredItem}.${idKey} === datum.${idKey} ? 1 : ${FADE_FACTOR}` },
    getControlledHighlightedItemOpacityRule(idKey),
  ];
  if (hasPopover(options)) {
    rules.push({
      test: `isValid(${SELECTED_ITEM})`,
      signal: `${SELECTED_ITEM} === datum.${idKey} ? 1 : ${FADE_FACTOR}`,
    });
  }
  return [...rules, DEFAULT_OPACITY_RULE];
};

/**
 * Gets the outline that marks the bin whose popover is open.
 * @param options - histogram spec options
 * @returns EncodeEntry
 */
export const getHistogramSelectionEncodings = (options: HistogramSpecOptions): EncodeEntry => {
  if (!hasPopover(options)) return {};
  const test = `isValid(${SELECTED_ITEM}) && ${SELECTED_ITEM} === datum.${options.idKey}`;
  return {
    stroke: [{ test, value: spectrumColors.light['static-blue'] }, { value: 'transparent' }],
    strokeWidth: [{ test, value: HISTOGRAM_SELECTED_STROKE_WIDTH }, { value: 0 }],
  };
};

/**
 * Gets the fill opacity, fading in during the `fade` draw-in.
 * @param options - histogram spec options
 * @returns fill opacity value or signal
 */
export const getHistogramFillOpacity = (options: HistogramSpecOptions): NumericValueRef => {
  if (options.isDrawInAnimate && options.drawInEffect === 'fade') {
    return { signal: getHistogramDrawInProgress(options) };
  }
  return { value: 1 };
};

/**
 * Gets the bar mark of the histogram.
 * @param options - histogram spec options
 * @returns RectMark
 */
export const getHistogramBarMark = (options: HistogramSpecOptions): RectMark => {
  const { color, colorScheme, idKey, name } = options;
  return {
    name,
    description: name,
    type: 'rect',
    from: { data: getHistogramBinsDataName(name) },
    key: idKey,
    encode: {
      update: {
        ...getHistogramBinEncodings(options),
        ...getHistogramValueEncodings(options),
        ...getHistogramCornerRadiusEncodings(options),
        fill: getColorProductionRule(color, colorScheme) as ColorValueRef,
        cursor: getCursor(options.chartPopovers, options.hasOnClick),
        fillOpacity: getHistogramFillOpacity(options),
        opacity: getHistogramOpacity(options),
        tooltip: getInspectEncoding(options.chartInspects, options.name),
        ...getHistogramSelectionEncodings(options),
      },
    },
  };
};

/**
 * Gets the density curve line, drawn once for all series.
 * @param options - histogram spec options
 * @returns marks
 */
export const getHistogramDensityCurveMarks = (options: HistogramSpecOptions): Mark[] => {
  if (!hasHistogramDensityCurve(options)) return [];
  const { colorScheme, isDrawInAnimate, name } = options;
  const [binChannel, valueChannel] = isHistogramHorizontal(options) ? ['y', 'x'] : ['x', 'y'];
  const line: LineMark = {
    name: `${name}_densityCurve`,
    type: 'line',
    interactive: false,
    from: { data: getHistogramDensityCurveDataName(name) },
    encode: {
      enter: { interpolate: { value: 'monotone' }, strokeCap: { value: 'round' } },
      update: {
        [binChannel]: { scale: getHistogramBinScale(options), field: HISTOGRAM_CURVE_X },
        [valueChannel]: { scale: getHistogramValueScale(options), field: HISTOGRAM_CURVE_Y },
        stroke: { value: getS2ColorValue('gray-800', colorScheme) },
        strokeWidth: [{ signal: CHART_SIZE_STROKE_WIDTH }],
        opacity: [isDrawInAnimate ? { signal: DRAW_IN_ANIM_T_EASED } : { value: 1 }],
      },
    },
  };
  return [line];
};

export const addHistogramMarks = produce<Mark[], [HistogramSpecOptions]>((marks, options) => {
  marks.push({
    name: `${options.name}_group`,
    type: 'group',
    // keeps bars inside the plot when an axis has a fixed range
    clip: true,
    marks: [getHistogramBarMark(options), ...getHistogramDensityCurveMarks(options)],
  });
});
