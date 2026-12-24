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
  ANIMATION_HOVER_SPEED,
  ANNOTATION_FONT_SIZE,
  ANNOTATION_FONT_WEIGHT,
  ANNOTATION_PADDING,
  CHART_SIZE_BREAKPOINTS,
  CHART_SIZE_HOVER_STROKE_WIDTHS,
  CHART_SIZE_LABEL_GAPS,
  CHART_SIZE_POINT_SIZES,
  CHART_SIZE_STROKE_WIDTHS,
  DEFAULT_AXIS_ANNOTATION_COLOR,
  DEFAULT_AXIS_ANNOTATION_OFFSET,
  DEFAULT_FONT_COLOR,
  DEFAULT_FONT_SIZE,
  DEFAULT_HOLE_RATIO,
  DEFAULT_LABEL_FONT_WEIGHT,
  DEFAULT_LEGEND_COLUMN_PADDING,
  DEFAULT_LEGEND_LABEL_LIMIT,
  DEFAULT_LEGEND_SYMBOL_SIZE,
  DEFAULT_LEGEND_SYMBOL_WIDTH,
  DEFAULT_SYMBOL_SIZE,
  DEFAULT_SYMBOL_STROKE_WIDTH,
  DIRECT_LABEL_BACKGROUND_STROKE_WIDTH,
  DIRECT_LABEL_FONT_SIZE_L,
  DIRECT_LABEL_FONT_SIZE_M,
  DIRECT_LABEL_FONT_SIZE_S,
  DIRECT_LABEL_FONT_WEIGHT,
  DONUT_ADVANCED_LABEL_DETAIL_FONT_SIZES,
  DONUT_ADVANCED_LABEL_DETAIL_FONT_WEIGHT,
  DONUT_ADVANCED_LABEL_NAME_FONT_SIZES,
  DONUT_ADVANCED_LABEL_NAME_FONT_WEIGHT,
  DONUT_ADVANCED_LABEL_NAME_VALUE_GAP,
  DONUT_ADVANCED_LABEL_SWATCH_GAP,
  DONUT_ADVANCED_LABEL_SWATCH_SIZE,
  DONUT_ADVANCED_LABEL_VALUE_DETAIL_GAP,
  DONUT_ADVANCED_LABEL_VALUE_FONT_SIZES,
  DONUT_ADVANCED_LABEL_VALUE_FONT_WEIGHT,
  DONUT_BASE_PADDING,
  DONUT_BOOLEAN_SECONDARY_COLOR,
  DONUT_DIRECT_LABEL_NAME_FONT_SIZES,
  DONUT_DIRECT_LABEL_NAME_FONT_WEIGHT,
  DONUT_DIRECT_LABEL_VALUE_FONT_SIZES,
  DONUT_DIRECT_LABEL_VALUE_FONT_WEIGHT,
  DONUT_LABEL_COLLISION_GAP,
  DONUT_LABEL_EDGE_PADDING,
  DONUT_LABEL_RING_GAPS,
  DONUT_RING_WIDTHS,
  DONUT_SEMICIRCLE_BOTTOM_INSET,
  DONUT_SIZE_TIER_CUTPOINTS,
  DONUT_SLICE_GAPS,
  DONUT_SUMMARY_LABEL_FONT_SIZES,
  DONUT_SUMMARY_MIN_RADIUS_S2,
  DONUT_SUMMARY_VALUE_FONT_SIZES,
  DRAW_IN_DONUT_DURATION_MS,
  DRAW_IN_GROW_DURATION_MS,
  DRAW_IN_LABEL_FADE_DURATION_MS,
  DRAW_IN_PAINT_FADE_MS,
  DRAW_IN_SWEEP_DURATION_MS,
  FADE_FACTOR,
  LINE_POINT_ANNOTATION_OFFSET,
  MAX_THUMBNAIL_SIZE,
  MIN_THUMBNAIL_SIZE,
  REFERENCE_LINE_END_CAP_PATHS,
  REFERENCE_LINE_LABEL_OFFSET_FROM_LINE,
  REFERENCE_LINE_SECONDARY_COLORS,
  REFERENCE_LINE_SECONDARY_STROKE_WIDTH,
  REFERENCE_LINE_SIZE_STROKE_WIDTHS,
  REFERENCE_LINE_START_CAP_PATHS,
  ROUNDED_SQUARE_PATH,
  S2_EASE_IN_OUT,
  S2_EASE_OUT,
  THUMBNAIL_OFFSET,
  TOOLTIP_DELAY,
} from '../constants/index.js';

import { s2CategoricalTokens } from './categoricalColorPalette.js';
import { ADOBE_CLEAN_FONT } from './fonts.js';

/** Font family, base size, and default text color shared by every S2 chart. */
export const S2_FOUNDATION_TOKENS = {
  fontFamily: ADOBE_CLEAN_FONT,
  fontSize: DEFAULT_FONT_SIZE,
  fontColor: DEFAULT_FONT_COLOR,
  labelFontWeight: DEFAULT_LABEL_FONT_WEIGHT,
  /** Opacity multiplier applied to de-emphasized marks while another mark is hovered or highlighted. */
  fadeOpacity: FADE_FACTOR,
} as const;

/** Chart-size tiers (S/M/L) and the values that scale with them. */
export const S2_CHART_SIZE_TOKENS = {
  /** Chart width (px) where the tier switches from S to M and from M to L. */
  breakpoints: CHART_SIZE_BREAKPOINTS,
  lineStrokeWidths: CHART_SIZE_STROKE_WIDTHS,
  hoverPointStrokeWidths: CHART_SIZE_HOVER_STROKE_WIDTHS,
  /** Point symbol area (px², diameter squared). */
  pointSizes: CHART_SIZE_POINT_SIZES,
  /** Minimum vertical gap (px) between co-located labels. */
  labelGaps: CHART_SIZE_LABEL_GAPS,
} as const;

/** Spectrum 2 color token names for chart roles; resolve with getS2ColorValue(token, colorScheme). */
export const S2_COLOR_TOKENS = {
  defaultMark: 'categorical-100',
  categoricalOrder: s2CategoricalTokens,
  text: DEFAULT_FONT_COLOR,
  axisLabel: 'gray-700',
  axisTitle: 'gray-700',
  axisDomain: 'gray-800',
  axisGrid: 'gray-300',
  axisTick: 'gray-300',
  axisAnnotation: DEFAULT_AXIS_ANNOTATION_COLOR,
  legendLabel: DEFAULT_FONT_COLOR,
  legendTitle: DEFAULT_FONT_COLOR,
  legendSymbolStroke: 'gray-700',
  rule: 'gray-800',
  rectStroke: 'blue-400',
  donutBooleanSecondary: DONUT_BOOLEAN_SECONDARY_COLOR,
  referenceLineSecondary: REFERENCE_LINE_SECONDARY_COLORS,
} as const;

/** Axis labels, titles, ticks, grid, and domain line. */
export const S2_AXIS_TOKENS = {
  labelFontSize: DEFAULT_FONT_SIZE,
  labelFontWeight: 'normal',
  labelPadding: 8,
  titleFontSize: DEFAULT_FONT_SIZE,
  titleFontWeight: 'normal',
  titlePadding: 16,
  tickSize: 8,
  tickWidth: 1,
  domainWidth: 1,
  annotationOffset: DEFAULT_AXIS_ANNOTATION_OFFSET,
  thumbnail: { minSize: MIN_THUMBNAIL_SIZE, maxSize: MAX_THUMBNAIL_SIZE, offset: THUMBNAIL_OFFSET },
} as const;

/** Legend text, symbols, spacing, and placement. */
export const S2_LEGEND_TOKENS = {
  labelFontSize: DEFAULT_FONT_SIZE,
  labelFontWeight: 'normal',
  labelLimit: DEFAULT_LEGEND_LABEL_LIMIT,
  titleFontSize: DEFAULT_FONT_SIZE,
  titlePadding: 8,
  padding: 8,
  rowPadding: 8,
  columnPadding: DEFAULT_LEGEND_COLUMN_PADDING,
  /** Symbol area (px²). */
  symbolSize: DEFAULT_LEGEND_SYMBOL_SIZE,
  symbolWidth: DEFAULT_LEGEND_SYMBOL_WIDTH,
  /** Legend placed above or below the chart. */
  horizontalLayout: { offset: 24, margin: 48 },
  /** Legend placed left or right of the chart. */
  verticalLayout: { offset: 24, margin: 24 },
  /** Hover delay (ms) before a legend description tooltip opens. */
  tooltipDelay: TOOLTIP_DELAY,
} as const;

/** Chart title set with the Title component. */
export const S2_TITLE_TOKENS = {
  fontSize: 24,
  fontWeight: 700,
  position: 'start',
  /** Vega config title size, used only by titles that don't set their own size. */
  configFontSize: 22,
  offset: 10,
} as const;

/** Vega config fallbacks for marks that don't set their own encoding. */
export const S2_MARK_DEFAULT_TOKENS = {
  areaOpacity: 0.8,
  lineStrokeWidth: 2.5,
  rectStrokeWidth: 0,
  ruleStrokeWidth: 1,
  symbolStrokeWidth: DEFAULT_SYMBOL_STROKE_WIDTH,
  /** Point symbol area (px²). */
  symbolSize: DEFAULT_SYMBOL_SIZE,
} as const;

/** Direct labels on lines and reference lines. */
export const S2_DIRECT_LABEL_TOKENS = {
  fontSizes: { S: DIRECT_LABEL_FONT_SIZE_S, M: DIRECT_LABEL_FONT_SIZE_M, L: DIRECT_LABEL_FONT_SIZE_L },
  fontWeight: DIRECT_LABEL_FONT_WEIGHT,
  /** Background-colored stroke (px) behind label text so it stays legible over marks. */
  backgroundStrokeWidth: DIRECT_LABEL_BACKGROUND_STROKE_WIDTH,
  pointAnnotationOffset: LINE_POINT_ANNOTATION_OFFSET,
} as const;

/** Reference lines, including their caret end caps. */
export const S2_REFERENCE_LINE_TOKENS = {
  strokeWidths: REFERENCE_LINE_SIZE_STROKE_WIDTHS,
  secondaryStrokeWidth: REFERENCE_LINE_SECONDARY_STROKE_WIDTH,
  labelOffsetFromLine: REFERENCE_LINE_LABEL_OFFSET_FROM_LINE,
  capRuleGap: 1,
  startCapPaths: REFERENCE_LINE_START_CAP_PATHS,
  endCapPaths: REFERENCE_LINE_END_CAP_PATHS,
} as const;

/** Bar and other mark annotations. */
export const S2_ANNOTATION_TOKENS = {
  fontSize: ANNOTATION_FONT_SIZE,
  fontWeight: ANNOTATION_FONT_WEIGHT,
  padding: ANNOTATION_PADDING,
} as const;

/** Donut size tiers (XS/S/M/L/XL); every array is indexed by tier. */
export const S2_DONUT_TOKENS = {
  /** Minimum outer diameter (px) of the S/M/L/XL tiers. */
  sizeTierCutpoints: DONUT_SIZE_TIER_CUTPOINTS,
  ringWidths: DONUT_RING_WIDTHS,
  sliceGaps: DONUT_SLICE_GAPS,
  defaultHoleRatio: DEFAULT_HOLE_RATIO,
  basePadding: DONUT_BASE_PADDING,
  semicircleBottomInset: DONUT_SEMICIRCLE_BOTTOM_INSET,
  summary: {
    valueFontSizes: DONUT_SUMMARY_VALUE_FONT_SIZES,
    labelFontSizes: DONUT_SUMMARY_LABEL_FONT_SIZES,
    minInnerRadius: DONUT_SUMMARY_MIN_RADIUS_S2,
  },
  directLabel: {
    nameFontSizes: DONUT_DIRECT_LABEL_NAME_FONT_SIZES,
    nameFontWeight: DONUT_DIRECT_LABEL_NAME_FONT_WEIGHT,
    valueFontSizes: DONUT_DIRECT_LABEL_VALUE_FONT_SIZES,
    valueFontWeight: DONUT_DIRECT_LABEL_VALUE_FONT_WEIGHT,
  },
  advancedLabel: {
    nameFontSizes: DONUT_ADVANCED_LABEL_NAME_FONT_SIZES,
    nameFontWeight: DONUT_ADVANCED_LABEL_NAME_FONT_WEIGHT,
    valueFontSizes: DONUT_ADVANCED_LABEL_VALUE_FONT_SIZES,
    valueFontWeight: DONUT_ADVANCED_LABEL_VALUE_FONT_WEIGHT,
    detailFontSizes: DONUT_ADVANCED_LABEL_DETAIL_FONT_SIZES,
    detailFontWeight: DONUT_ADVANCED_LABEL_DETAIL_FONT_WEIGHT,
    swatchSize: DONUT_ADVANCED_LABEL_SWATCH_SIZE,
    swatchGap: DONUT_ADVANCED_LABEL_SWATCH_GAP,
    nameValueGap: DONUT_ADVANCED_LABEL_NAME_VALUE_GAP,
    valueDetailGap: DONUT_ADVANCED_LABEL_VALUE_DETAIL_GAP,
  },
  labelRingGaps: DONUT_LABEL_RING_GAPS,
  labelEdgePadding: DONUT_LABEL_EDGE_PADDING,
  labelCollisionGap: DONUT_LABEL_COLLISION_GAP,
} as const;

/** Animation durations (ms) and easing curves (cubic-bezier control points). */
export const S2_MOTION_TOKENS = {
  hoverDuration: ANIMATION_HOVER_SPEED,
  lineDrawInDuration: DRAW_IN_SWEEP_DURATION_MS,
  barDrawInDuration: DRAW_IN_GROW_DURATION_MS,
  donutDrawInDuration: DRAW_IN_DONUT_DURATION_MS,
  firstPaintFadeDuration: DRAW_IN_PAINT_FADE_MS,
  labelFadeDuration: DRAW_IN_LABEL_FADE_DURATION_MS,
  easeInOut: S2_EASE_IN_OUT,
  easeOut: S2_EASE_OUT,
} as const;

/** Reusable SVG paths for chart symbols and decorations. */
export const S2_SHAPE_TOKENS = {
  roundedSquarePath: ROUNDED_SQUARE_PATH,
} as const;

/** Every Spectrum 2 chart design token, grouped by area. */
export const S2_DESIGN_TOKENS = {
  foundation: S2_FOUNDATION_TOKENS,
  chartSize: S2_CHART_SIZE_TOKENS,
  color: S2_COLOR_TOKENS,
  axis: S2_AXIS_TOKENS,
  legend: S2_LEGEND_TOKENS,
  title: S2_TITLE_TOKENS,
  markDefaults: S2_MARK_DEFAULT_TOKENS,
  directLabel: S2_DIRECT_LABEL_TOKENS,
  referenceLine: S2_REFERENCE_LINE_TOKENS,
  annotation: S2_ANNOTATION_TOKENS,
  donut: S2_DONUT_TOKENS,
  motion: S2_MOTION_TOKENS,
  shape: S2_SHAPE_TOKENS,
} as const;

export type S2DesignTokenGroup = keyof typeof S2_DESIGN_TOKENS;
