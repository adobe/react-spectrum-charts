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
import { GroupMark } from 'vega';

import {
  DEFAULT_OPACITY_RULE,
  DRAW_IN_ANIM_T,
  DRAW_IN_ANIM_T_EASED,
  FADE_FACTOR,
  HISTOGRAM_CURVE_X,
  HISTOGRAM_CURVE_Y,
  HISTOGRAM_Y0,
  HISTOGRAM_Y1,
  MARK_ID,
  SELECTED_ITEM,
} from '@spectrum-charts/core-s2/constants';
import { spectrumColors } from '@spectrum-charts/core-s2/tokens';

import { getControlledHighlightedItemOpacityRule } from '../chartInspect/chartInspectUtils.js';
import {
  HISTOGRAM_SWEEP_STAGGER,
  addHistogramMarks,
  getHistogramBarMark,
  getHistogramBarSpan,
  getHistogramBinEncodings,
  getHistogramCornerRadiusEncodings,
  getHistogramCornerRadiusExpr,
  getHistogramDensityCurveMarks,
  getHistogramDrawInProgress,
  getHistogramFillOpacity,
  getHistogramOpacity,
  getHistogramSelectionEncodings,
  getHistogramValueEncodings,
  getHistogramValueScale,
  isHistogramDrawInGrowing,
  isHistogramHorizontal,
} from './histogramMarkUtils.js';
import {
  colorSplitHistogramOptions,
  defaultHistogramOptions,
  interactiveHistogramOptions,
} from './histogramTestUtils.js';

describe('addHistogramMarks()', () => {
  test('adds a group with the bar mark', () => {
    const marks = addHistogramMarks([], defaultHistogramOptions);
    expect(marks).toHaveLength(1);
    expect(marks[0].name).toBe('histogram0_group');
    expect(marks[0]).toHaveProperty('clip', true);
    const group = marks[0] as GroupMark;
    expect(group.marks).toHaveLength(1);
    expect(group.marks?.[0]).toStrictEqual(getHistogramBarMark(defaultHistogramOptions));
  });
});

describe('getHistogramBarMark()', () => {
  test('draws a rect per bin from the bins data', () => {
    const mark = getHistogramBarMark(defaultHistogramOptions);
    expect(mark).toHaveProperty('type', 'rect');
    expect(mark).toHaveProperty('from', { data: 'histogram0_bins' });
    expect(mark).toHaveProperty('key', MARK_ID);
    expect(mark.encode?.update).toHaveProperty('fill', { value: expect.any(String) });
    expect(mark.encode?.update?.tooltip).toBeUndefined();
  });

  test('fills from the color scale for a color key', () => {
    const mark = getHistogramBarMark(colorSplitHistogramOptions);
    expect(mark.encode?.update).toHaveProperty('fill', { scale: 'color', field: 'series' });
  });

  test('adds the inspect tooltip', () => {
    const mark = getHistogramBarMark(interactiveHistogramOptions);
    expect(mark.encode?.update).toHaveProperty('tooltip', { signal: "inspectDatum(datum, 'histogram0')" });
  });

  test('shows a pointer for popovers', () => {
    const mark = getHistogramBarMark({ ...defaultHistogramOptions, chartPopovers: [{}] });
    expect(mark.encode?.update).toHaveProperty('cursor', { value: 'pointer' });
  });
});

describe('getHistogramValueEncodings()', () => {
  test('spans from the bar bottom to its top', () => {
    expect(getHistogramValueEncodings(defaultHistogramOptions)).toStrictEqual({
      y: { scale: 'yLinear', field: HISTOGRAM_Y1 },
      y2: { scale: 'yLinear', field: HISTOGRAM_Y0 },
    });
  });

  test('stays at full height for the fade draw-in', () => {
    expect(
      getHistogramValueEncodings({ ...defaultHistogramOptions, isDrawInAnimate: true, drawInEffect: 'fade' })
    ).toStrictEqual(getHistogramValueEncodings(defaultHistogramOptions));
  });

  test('grows from the baseline during draw-in', () => {
    expect(getHistogramValueEncodings({ ...defaultHistogramOptions, isDrawInAnimate: true })).toStrictEqual({
      y: { signal: `scale('yLinear', datum.${HISTOGRAM_Y1} * ${DRAW_IN_ANIM_T_EASED})` },
      y2: { signal: `scale('yLinear', datum.${HISTOGRAM_Y0} * ${DRAW_IN_ANIM_T_EASED})` },
    });
  });
});

describe('getHistogramCornerRadiusExpr()', () => {
  const evaluate = (width: number) =>
    new Function('clamp', `return ${getHistogramCornerRadiusExpr(String(width))}`)(
      (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
    );

  test.each([
    [2, 0],
    [4, 0],
    [10, 2],
    [16, 4],
    [40, 4],
  ])('a %ipx wide bar gets a %ipx radius', (width, radius) => {
    expect(evaluate(width)).toBe(radius);
  });
});

describe('getHistogramCornerRadiusEncodings()', () => {
  test('rounds the top of non-empty bars, scaled by the visible bar width', () => {
    const [low, high] = getHistogramBarSpan(defaultHistogramOptions);
    const { cornerRadiusTopLeft } = getHistogramCornerRadiusEncodings(defaultHistogramOptions);
    expect(cornerRadiusTopLeft).toStrictEqual([
      { test: `datum.${HISTOGRAM_Y1} > 0`, signal: getHistogramCornerRadiusExpr(`(${high}) - (${low}) - 2 * 1`) },
      { value: 0 },
    ]);
  });

  test('rounds only the top segment of a stack', () => {
    const { cornerRadiusTopRight } = getHistogramCornerRadiusEncodings(colorSplitHistogramOptions);
    expect(cornerRadiusTopRight).toHaveProperty(
      [0, 'test'],
      `datum.${HISTOGRAM_Y1} > datum.${HISTOGRAM_Y0} && datum.${HISTOGRAM_Y1} === datum.histogram0_stackTop`
    );
  });
});

describe('getHistogramOpacity()', () => {
  test('only fades for controlled highlighting when not interactive', () => {
    expect(getHistogramOpacity(defaultHistogramOptions)).toStrictEqual([
      getControlledHighlightedItemOpacityRule(MARK_ID),
      DEFAULT_OPACITY_RULE,
    ]);
  });

  test('fades other bins while one is hovered', () => {
    expect(getHistogramOpacity(interactiveHistogramOptions)[0]).toStrictEqual({
      test: 'isValid(histogram0_hoveredItem)',
      signal: `histogram0_hoveredItem.${MARK_ID} === datum.${MARK_ID} ? 1 : ${FADE_FACTOR}`,
    });
  });

  test('fades other bins while a popover is open', () => {
    const rules = getHistogramOpacity({ ...defaultHistogramOptions, chartPopovers: [{}] });
    expect(rules).toContainEqual({
      test: `isValid(${SELECTED_ITEM})`,
      signal: `${SELECTED_ITEM} === datum.${MARK_ID} ? 1 : ${FADE_FACTOR}`,
    });
    expect(rules.at(-1)).toStrictEqual(DEFAULT_OPACITY_RULE);
  });
});

describe('getHistogramSelectionEncodings()', () => {
  test('adds nothing without a popover', () => {
    expect(getHistogramSelectionEncodings(defaultHistogramOptions)).toStrictEqual({});
  });

  test('outlines the selected bin', () => {
    const encodings = getHistogramSelectionEncodings({ ...defaultHistogramOptions, chartPopovers: [{}] });
    expect(encodings).toHaveProperty(['stroke', 0, 'value'], spectrumColors.light['static-blue']);
    expect(encodings).toHaveProperty(['strokeWidth', 0, 'value'], 2);
    expect(encodings).toHaveProperty(['stroke', 1, 'value'], 'transparent');
  });
});

describe('getHistogramFillOpacity()', () => {
  test('is opaque by default', () => {
    expect(getHistogramFillOpacity(defaultHistogramOptions)).toStrictEqual({ value: 1 });
  });

  test('is opaque for stacked series', () => {
    expect(getHistogramFillOpacity(colorSplitHistogramOptions)).toStrictEqual({ value: 1 });
  });

  test('fades bars in for the fade draw-in', () => {
    const options = { ...defaultHistogramOptions, isDrawInAnimate: true, drawInEffect: 'fade' as const };
    expect(getHistogramFillOpacity(options)).toStrictEqual({ signal: DRAW_IN_ANIM_T_EASED });
  });

  test('stays opaque while bars grow or sweep', () => {
    expect(getHistogramFillOpacity({ ...defaultHistogramOptions, isDrawInAnimate: true })).toStrictEqual({ value: 1 });
    const sweep = { ...defaultHistogramOptions, isDrawInAnimate: true, drawInEffect: 'sweep' as const };
    expect(getHistogramFillOpacity(sweep)).toStrictEqual({ value: 1 });
  });
});

describe('getHistogramDrawInProgress()', () => {
  test('uses the shared eased progress for grow and fade', () => {
    expect(getHistogramDrawInProgress(defaultHistogramOptions)).toBe(DRAW_IN_ANIM_T_EASED);
    expect(getHistogramDrawInProgress({ ...defaultHistogramOptions, drawInEffect: 'fade' })).toBe(DRAW_IN_ANIM_T_EASED);
  });

  test('staggers each bin by its x position for sweep', () => {
    const progress = getHistogramDrawInProgress({ ...defaultHistogramOptions, drawInEffect: 'sweep' });
    expect(progress).toBe(
      `cubicBezier(0.45, 0, 0.4, 1, clamp((${DRAW_IN_ANIM_T} - clamp(scale('xLinear', datum.binStart) / max(width, 1), 0, 1) * ${HISTOGRAM_SWEEP_STAGGER}) / 0.4, 0, 1))`
    );
  });
});

describe('isHistogramDrawInGrowing()', () => {
  test.each([
    [false, 'grow', false],
    [true, 'grow', true],
    [true, 'sweep', true],
    [true, 'fade', false],
  ] as const)('animated %s with %s grows: %s', (isDrawInAnimate, drawInEffect, expected) => {
    expect(isHistogramDrawInGrowing({ ...defaultHistogramOptions, isDrawInAnimate, drawInEffect })).toBe(expected);
  });
});

describe('orientation', () => {
  const horizontal = { ...defaultHistogramOptions, orientation: 'horizontal' as const };

  test('bins along y and grows bars along x when horizontal', () => {
    expect(isHistogramHorizontal(horizontal)).toBe(true);
    expect(getHistogramValueScale(horizontal)).toBe('xLinear');
    expect(Object.keys(getHistogramBinEncodings(horizontal))).toStrictEqual(['y', 'y2']);
    expect(getHistogramValueEncodings(horizontal)).toStrictEqual({
      x2: { scale: 'xLinear', field: HISTOGRAM_Y1 },
      x: { scale: 'xLinear', field: HISTOGRAM_Y0 },
    });
  });

  test('rounds the right corners when horizontal', () => {
    expect(Object.keys(getHistogramCornerRadiusEncodings(horizontal))).toStrictEqual([
      'cornerRadiusTopRight',
      'cornerRadiusBottomRight',
    ]);
  });

  test('sweeps from the bottom when horizontal', () => {
    expect(getHistogramDrawInProgress({ ...horizontal, drawInEffect: 'sweep' })).toContain('height - scale');
  });
});

describe('getHistogramBarSpan()', () => {
  test('spans the whole bin', () => {
    expect(getHistogramBarSpan(defaultHistogramOptions)).toStrictEqual([
      "min(scale('xLinear', datum.binStart), scale('xLinear', datum.binEnd))",
      "max(scale('xLinear', datum.binStart), scale('xLinear', datum.binEnd))",
    ]);
  });
});

describe('getHistogramDensityCurveMarks()', () => {
  test('adds nothing without densityCurve', () => {
    expect(getHistogramDensityCurveMarks(defaultHistogramOptions)).toStrictEqual([]);
  });

  test('draws one neutral line over a single series', () => {
    const marks = getHistogramDensityCurveMarks({ ...defaultHistogramOptions, densityCurve: true });
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ name: 'histogram0_densityCurve', type: 'line', interactive: false });
    expect(marks[0].from).toStrictEqual({ data: 'histogram0_curveData' });
    expect(marks[0].encode?.update).toHaveProperty('y', { scale: 'yLinear', field: HISTOGRAM_CURVE_Y });
  });

  test('draws one line over stacked series', () => {
    const marks = getHistogramDensityCurveMarks({ ...colorSplitHistogramOptions, densityCurve: true });
    expect(marks).toHaveLength(1);
    expect(marks[0].from).toStrictEqual({ data: 'histogram0_curveData' });
  });

  test('swaps channels when horizontal', () => {
    const marks = getHistogramDensityCurveMarks({
      ...defaultHistogramOptions,
      densityCurve: true,
      orientation: 'horizontal',
    });
    expect(marks[0].encode?.update).toHaveProperty('x', { scale: 'xLinear', field: HISTOGRAM_CURVE_Y });
    expect(marks[0].encode?.update).toHaveProperty('y', { scale: 'yLinear', field: HISTOGRAM_CURVE_X });
  });

  test('is added to the histogram group', () => {
    const group = addHistogramMarks([], { ...defaultHistogramOptions, densityCurve: true })[0] as GroupMark;
    expect(group.marks?.map(({ name }) => name)).toStrictEqual(['histogram0', 'histogram0_densityCurve']);
  });
});
