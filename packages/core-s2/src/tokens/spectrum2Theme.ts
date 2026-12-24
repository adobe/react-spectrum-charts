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
import { BaseLegendLayout, Config } from 'vega';

import { DEFAULT_BACKGROUND_COLOR, ROUNDED_SQUARE_PATH } from '../constants/index.js';

import { categorical16 } from './categoricalColorPalette.js';
import {
  S2_AXIS_TOKENS,
  S2_COLOR_TOKENS,
  S2_FOUNDATION_TOKENS,
  S2_LEGEND_TOKENS,
  S2_MARK_DEFAULT_TOKENS,
  S2_TITLE_TOKENS,
} from './designTokens.js';
import { divergentOrangeYellowSeafoam15 } from './divergingColorPalette.js';
import { sequentialViridis16 } from './sequentialColorPalette.js';
import { getS2ColorValue } from './utils.js';

export function getSpectrum2VegaConfig(colorScheme: 'light' | 'dark'): Config {
  const color = (token: string) => getS2ColorValue(token, colorScheme);
  const { fontFamily, fontSize } = S2_FOUNDATION_TOKENS;
  const FONT_COLOR = color(S2_FOUNDATION_TOKENS.fontColor);
  const horizontalLegendLayout: BaseLegendLayout = {
    anchor: 'start',
    direction: 'horizontal',
    center: true,
    bounds: 'full',
    ...S2_LEGEND_TOKENS.horizontalLayout,
  };
  const verticalLegendLayout: BaseLegendLayout = {
    anchor: 'middle',
    direction: 'vertical',
    center: false,
    bounds: 'full',
    ...S2_LEGEND_TOKENS.verticalLayout,
  };

  const defaultColor = color(S2_COLOR_TOKENS.defaultMark);

  return {
    axis: {
      bandPosition: 0.5,
      domain: false,
      domainWidth: S2_AXIS_TOKENS.domainWidth,
      domainColor: color(S2_COLOR_TOKENS.axisDomain),
      gridColor: color(S2_COLOR_TOKENS.axisGrid),
      labelFont: fontFamily,
      labelFontSize: S2_AXIS_TOKENS.labelFontSize,
      labelFontWeight: S2_AXIS_TOKENS.labelFontWeight,
      labelPadding: S2_AXIS_TOKENS.labelPadding,
      labelOverlap: true,
      labelColor: color(S2_COLOR_TOKENS.axisLabel),
      ticks: false,
      tickColor: color(S2_COLOR_TOKENS.axisTick),
      tickRound: true,
      tickSize: S2_AXIS_TOKENS.tickSize,
      tickCap: 'round',
      tickWidth: S2_AXIS_TOKENS.tickWidth,
      titleAnchor: 'middle',
      titleColor: color(S2_COLOR_TOKENS.axisTitle),
      titleFont: fontFamily,
      titleFontSize: S2_AXIS_TOKENS.titleFontSize,
      titleFontWeight: S2_AXIS_TOKENS.titleFontWeight,
      titlePadding: S2_AXIS_TOKENS.titlePadding,
    },
    range: {
      category: categorical16,
      diverging: divergentOrangeYellowSeafoam15,
      ordinal: categorical16,
      ramp: sequentialViridis16,
    },
    background: DEFAULT_BACKGROUND_COLOR,
    legend: {
      columnPadding: S2_LEGEND_TOKENS.columnPadding,
      labelColor: color(S2_COLOR_TOKENS.legendLabel),
      padding: S2_LEGEND_TOKENS.padding,
      labelFont: fontFamily,
      labelFontSize: S2_LEGEND_TOKENS.labelFontSize,
      labelFontWeight: S2_LEGEND_TOKENS.labelFontWeight,
      labelLimit: S2_LEGEND_TOKENS.labelLimit,
      layout: {
        bottom: horizontalLegendLayout,
        top: horizontalLegendLayout,
        left: verticalLegendLayout,
        right: verticalLegendLayout,
      },
      rowPadding: S2_LEGEND_TOKENS.rowPadding,
      symbolSize: S2_LEGEND_TOKENS.symbolSize,
      symbolType: ROUNDED_SQUARE_PATH,
      symbolStrokeColor: color(S2_COLOR_TOKENS.legendSymbolStroke),
      titleColor: color(S2_COLOR_TOKENS.legendTitle),
      titleFont: fontFamily,
      titleFontSize: S2_LEGEND_TOKENS.titleFontSize,
      titlePadding: S2_LEGEND_TOKENS.titlePadding,
    },
    arc: {
      fill: defaultColor,
    },
    area: {
      fill: defaultColor,
      opacity: S2_MARK_DEFAULT_TOKENS.areaOpacity,
    },
    line: {
      strokeWidth: S2_MARK_DEFAULT_TOKENS.lineStrokeWidth,
      stroke: defaultColor,
    },
    path: {
      stroke: defaultColor,
    },
    rect: {
      strokeWidth: S2_MARK_DEFAULT_TOKENS.rectStrokeWidth,
      stroke: color(S2_COLOR_TOKENS.rectStroke),
      fill: defaultColor,
    },
    rule: {
      stroke: color(S2_COLOR_TOKENS.rule),
      strokeWidth: S2_MARK_DEFAULT_TOKENS.ruleStrokeWidth,
    },
    shape: {
      stroke: defaultColor,
    },
    symbol: {
      strokeWidth: S2_MARK_DEFAULT_TOKENS.symbolStrokeWidth,
      size: S2_MARK_DEFAULT_TOKENS.symbolSize,
      fill: defaultColor,
    },
    text: {
      fill: FONT_COLOR,
      font: fontFamily,
      fontSize,
    },
    title: {
      offset: S2_TITLE_TOKENS.offset,
      font: fontFamily,
      fontSize: S2_TITLE_TOKENS.configFontSize,
      color: FONT_COLOR,
      anchor: 'start',
      frame: 'group',
    },
    autosize: {
      type: 'fit',
      contains: 'padding',
      resize: true,
    },
  };
}
