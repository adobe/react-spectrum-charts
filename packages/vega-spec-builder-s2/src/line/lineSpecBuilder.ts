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
import { Data, Mark, Scale, Signal, Transforms } from 'vega';

import {
  AnimationType,
  COLOR_SCALE,
  DEFAULT_COLOR_SCHEME,
  DEFAULT_METRIC,
  DEFAULT_TIME_DIMENSION,
  DEFAULT_TRANSFORMED_TIME_DIMENSION,
  FILTERED_TABLE,
  HOVERED_ITEM,
  INTERACTION_MODE,
  LAST_RSC_SERIES_ID,
  LINE_TYPE_SCALE,
  OPACITY_SCALE,
  SERIES_ID,
  TABLE,
} from '@spectrum-charts/core-s2/constants';
import { toCamelCase } from '@spectrum-charts/core-s2/utils';

import { getScale } from '../axis/axisUtils.js';
import {
  addInspectData,
  addInspectSignals,
  getGroupIdTransform,
  isHighlightedByGroup,
} from '../chartInspect/chartInspectUtils.js';
import { addPopoverData } from '../chartPopover/chartPopoverUtils.js';
import { addTimeTransform, getFilteredInspectData, getTableData } from '../data/dataUtils.js';
import {
  getLineDirectLabelData,
  getLineDirectLabelMarks,
  getLineDirectLabelSpecOptions,
} from '../lineDirectLabel/index.js';
import {
  getEffectiveMetricField,
  getForecastAlternateFlagTransform,
  getForecastEffectiveValueTransform,
  getLineForecastBoundaryMark,
  getLineForecastLabelMarks,
  getLineForecastSpecOptions,
} from '../lineForecast/index.js';
import {
  addDrawInDoneSignal,
  addLineDrawInAnimationSignals,
  getLineGeometryClip,
} from '../marks/drawInAnimationUtils.js';
import {
  addHoverAnimLastChangeData,
  addHoverAnimationSignals,
  getHoverAnimStateData,
  getHoverFractionData,
  getHoverSeriesFractionData,
  getHoverTargetData,
} from '../marks/hoverAnimationUtils.js';
import { getHoverMarkNames } from '../marks/hoverMarkUtils.js';
import {
  getInteractiveMarkName,
  getSeriesFacet,
  isDrawInAnimationEnabled,
  isHoverAnimationEnabled,
  isInteractive,
} from '../marks/markUtils.js';
import { getMetricRangeData, getMetricRangeGroupMarks, getMetricRanges } from '../metricRange/metricRangeUtils.js';
import { addContinuousDimensionScale, addFieldToFacetScaleDomain, addMetricScale } from '../scale/scaleSpecBuilder.js';
import { getDualAxisScaleNames } from '../scale/scaleUtils.js';
import {
  addHoveredItemSignal,
  getFirstRscSeriesIdSignal,
  getLastRscSeriesIdSignal,
  hasSignalByName,
} from '../signal/signalSpecBuilder.js';
import {
  addUserMetaAnimatedMark,
  addUserMetaInteractiveMark,
  getFacetsFromOptions,
  getUniqueSeriesIds,
} from '../specUtils.js';
import { addTrendlineData, getTrendlineMarks, getTrendlineScales, setTrendlineSignals } from '../trendline/index.js';
import {
  AxisOptions,
  ChartData,
  ColorScheme,
  HighlightedItem,
  LineDirectLabelSpecOptions,
  LineForecastOptions,
  LineOptions,
  LineSpecOptions,
  ScSpec,
} from '../types/index.js';
import {
  getHoverLabelData,
  getInBoundsHoverData,
  getInPlotMetricFilter,
  getLineHighlightedData,
  getLineHoverRules,
  getLineStaticPointData,
  getPrimarySeriesFacetData,
  getPrimarySeriesOtherExpr,
  getValidMetricFilter,
} from './lineDataUtils.js';
import {
  getAdaptiveLineHoverMarks,
  getHighlightedSeriesOpacityRules,
  getLineGradientMark,
  getLineHighlightOverlayGroup,
  getLineHoverMarks,
  getLineMark,
} from './lineMarkUtils.js';
import { getLinePointAnnotationMarks } from './linePointAnnotation/index.js';
import { getLineStaticPoint, getLineStaticPointBackground } from './linePointUtils.js';
import { getPopoverMarkName, isDualMetricAxis } from './lineUtils.js';

export const addLine = produce<
  ScSpec,
  [
    LineOptions & {
      axes?: AxisOptions[];
      animations?: boolean;
      animationTypes?: AnimationType[];
      colorScheme?: ColorScheme;
      highlightedItem?: HighlightedItem;
      highlightedSeries?: string | number;
      index?: number;
      idKey: string;
      comboSiblingNames?: string[];
      data?: ChartData[];
    }
  ]
>(
  (
    spec,
    {
      animations,
      animationTypes,
      axes = [],
      chartActionBars = [],
      chartPopovers = [],
      chartInspects = [],
      color = { value: 'categorical-100' },
      colorScheme = DEFAULT_COLOR_SCHEME,
      dimension = DEFAULT_TIME_DIMENSION,
      dualMetricAxis = false,
      forecasts = [],
      gradient = false,
      hasOnClick = false,
      hasOnContextMenu = false,
      hasOnMouseInput = false,
      index = 0,
      lineCap = 'round',
      lineDirectLabels = [],
      linePointAnnotations = [],
      lineType = { value: 'solid' },
      metric = DEFAULT_METRIC,
      metricAxis,
      metricRanges = [],
      name,
      opacity = { value: 1 },
      scaleType = 'time',
      trendlines = [],
      interpolate,
      alternateSegmentKey,
      alternateSegmentLineType = 'dotted',
      alternateSegmentLabel,
      primarySeries,
      otherSeriesColor,
      showHoverLabel = true,
      dimensionHover = false,
      data,
      ...options
    }
  ) => {
    const lineName = toCamelCase(name || `line${index}`);
    // ChartInspect owns the hover story when present — suppress the hover value label
    const effectiveShowHoverLabel = chartInspects.length > 0 ? false : showHoverLabel;
    const { facets } = getFacetsFromOptions({ color, lineType, opacity });
    const seriesIds = getUniqueSeriesIds(data, facets);

    // put options back together now that all defaults are set
    const lineOptions: LineSpecOptions = {
      chartActionBars,
      chartPopovers,
      chartInspects,
      color,
      colorScheme,
      dimension,
      dualMetricAxis,
      forecasts,
      gradient,
      hasOnClick,
      hasOnContextMenu,
      hasOnMouseInput,
      index,
      lineCap,
      lineDirectLabels,
      linePointAnnotations,
      interactiveMarkName: getInteractiveMarkName(
        {
          chartActionBars,
          chartPopovers,
          chartInspects,
          hasOnClick,
          hasOnContextMenu,
          highlightedItem: options.highlightedItem,
          metricRanges,
          trendlines,
        },
        lineName
      ),
      lineType,
      metric,
      metricAxis,
      metricRanges,
      name: lineName,
      opacity,
      popoverMarkName: getPopoverMarkName(chartPopovers, lineName, chartActionBars),
      scaleType,
      trendlines,
      interpolate,
      alternateSegmentKey,
      alternateSegmentLineType,
      alternateSegmentLabel,
      primarySeries,
      otherSeriesColor,
      showHoverLabel: effectiveShowHoverLabel,
      dimensionHover,
      seriesIds,
      ...options,
    };
    lineOptions.isHighlightedByGroup = isHighlightedByGroup(lineOptions) || dimensionHover;
    lineOptions.isHoverAnimate = isHoverAnimationEnabled(
      animations,
      animationTypes,
      isInteractive(lineOptions) ||
        lineOptions.highlightedItem !== undefined ||
        lineOptions.highlightedSeries !== undefined ||
        Boolean(lineOptions.legendHighlightSignals?.length)
    );
    lineOptions.isDrawInAnimate = isLineDrawInSupported(animations, animationTypes, lineOptions);
    spec.usermeta = addUserMetaInteractiveMark(spec.usermeta, lineOptions.interactiveMarkName);
    if (lineOptions.isHoverAnimate) spec.usermeta = addUserMetaAnimatedMark(spec.usermeta, lineName);
    const scales = setScales(spec.scales ?? [], lineOptions);
    lineOptions.hasFixedMetricAxis = hasFixedMetricAxis(axes, scales, lineOptions);
    spec.data = addData(spec.data ?? [], lineOptions);
    spec.signals = addSignals(spec.signals ?? [], lineOptions);
    spec.scales = scales;
    spec.marks = addLineMarks(spec.marks ?? [], lineOptions);

    return spec;
  }
);

/**
 * Gets the data that feeds the line's hover marks.
 * @param options - line spec options
 * @returns data source name
 */
const getLineHoverDataSource = ({ hasFixedMetricAxis, name }: LineSpecOptions): string =>
  hasFixedMetricAxis ? `${name}_visibleHoverData` : `${FILTERED_TABLE}ForInspect`;

/**
 * Whether an axis fixes the range of one of the line's metric scales.
 * @param axes - chart axes
 * @param scales - chart scales
 * @param options - line spec options
 * @returns boolean
 */
const hasFixedMetricAxis = (axes: AxisOptions[], scales: Scale[], { metricAxis }: LineSpecOptions): boolean => {
  const metricScaleName = metricAxis || 'yLinear';
  return axes.some(
    (axis) =>
      Boolean(axis.range) &&
      ['left', 'right'].includes(axis.position) &&
      getScale([...scales], axis.position).name === metricScaleName
  );
};

/**
 * Whether the line participates in the draw-in animation system.
 * Unlike hover animation, this is opt-in — `animationTypes` must explicitly include `'drawIn'` — since
 * draw-in is still gated to a subset of scale types. `animations === false` still overrides unconditionally.
 */
const isLineDrawInSupported = (
  animations: boolean | undefined,
  animationTypes: AnimationType[] | undefined,
  options: LineSpecOptions
): boolean =>
  isDrawInAnimationEnabled(animations, animationTypes) &&
  (options.scaleType === 'time' || options.scaleType === 'linear' || options.scaleType === 'point');

/**
 * Gets the unique series ids for the line
 * @param data - the data for the line
 * @param facets - the facets for the line
 * @returns string[] - list of the unique series ids for the line
 */
export const addData = produce<Data[], [LineSpecOptions]>((data, options) => {
  const { chartInspects, dimension, dimensionHover, isSparkline, isMethodLast, name, scaleType, staticPoint } = options;
  const tableData = getTableData(data);
  if (scaleType === 'time') {
    tableData.transform = addTimeTransform(tableData.transform ?? [], dimension);
  }
  addDimensionHoverGroupTransform(tableData, chartInspects, dimensionHover, dimension, name);
  addSegmentData(data, tableData, options);
  addLineHoverData(data, options);

  if (staticPoint || isSparkline) {
    const staticPointData = getLineStaticPointData(name, staticPoint, FILTERED_TABLE, isSparkline, isMethodLast);
    if (options.hasFixedMetricAxis) {
      staticPointData.transform = [...(staticPointData.transform ?? []), getInPlotMetricFilter(options)];
    }
    data.push(staticPointData);
  }

  addDualMetricAxisData(data, options);
  addTrendlineData(data, options);
  addInspectData(data, options, false);
  addPopoverData(data, options);
  data.push(...getMetricRangeData(options));
  for (const [i, label] of (options.lineDirectLabels ?? []).entries()) {
    const specOpts = getLineDirectLabelSpecOptions(label, i, options);
    data.push(getLineDirectLabelData(options.name, specOpts, options));
  }
});

/**
 * Adds the groupId transform used by dimensionHover, unless a ChartInspect is already grouping by dimension.
 */
const addDimensionHoverGroupTransform = (
  tableData: Data,
  chartInspects: LineSpecOptions['chartInspects'],
  dimensionHover: boolean,
  dimension: string,
  name: string
): void => {
  const inspectAlreadyGroupsByDimension = chartInspects.some(({ highlightBy }) => highlightBy === 'dimension');
  if (!dimensionHover || inspectAlreadyGroupsByDimension) return;
  tableData.transform = tableData.transform ?? [];
  tableData.transform.push(getGroupIdTransform([dimension], name));
};

/**
 * Adds the data sources for whichever segmenting feature is in use: alternative segments, forecasts,
 * or a primary series facet. These are mutually exclusive.
 */
const addSegmentData = (data: Data[], tableData: Data, options: LineSpecOptions): void => {
  const { alternateSegmentKey, dimension, forecasts, metric, name, primarySeries, scaleType } = options;
  // time data was transformed above, so we need to use the transformed dimension
  const dimSortField = scaleType === 'time' ? DEFAULT_TRANSFORMED_TIME_DIMENSION : dimension;
  if (alternateSegmentKey) {
    tableData.transform = tableData.transform ?? [];
    tableData.transform.push({ type: 'formula', as: `${name}_alternateFlag`, expr: `datum["${alternateSegmentKey}"]` });
    data.push(...getAlternateSegmentData(name, dimSortField));
  } else if (forecasts.length > 0) {
    tableData.transform = tableData.transform ?? [];
    tableData.transform.push(
      getForecastAlternateFlagTransform(name, dimension, forecasts[0].start),
      getForecastEffectiveValueTransform(name, metric, forecasts[0].metric)
    );
    data.push(...getAlternateSegmentData(name, dimSortField));
  } else if (primarySeries) {
    data.push(getPrimarySeriesFacetData(name, primarySeries));
  }
};

/**
 * Adds the hover-label/highlight data sources for interactive or highlighted lines, plus the
 * hover-animation engine's data sources when the line is animated.
 */
const addLineHoverData = (data: Data[], options: LineSpecOptions): void => {
  const { chartInspects, isHoverAnimate, name, seriesIds, showHoverLabel } = options;
  data.push(getLineHighlightedData(options));
  if (isInteractive(options)) {
    const inspectData = getFilteredInspectData(chartInspects);
    inspectData.transform = [...(inspectData.transform ?? []), getValidMetricFilter(options)];
    data.push(inspectData);
    if (options.hasFixedMetricAxis) {
      data.push(getInBoundsHoverData(options, `${FILTERED_TABLE}ForInspect`));
    }
    if (options.interactionMode === 'adaptive') {
      data.push({
        name: `${name}_adaptiveBackground`,
        source: getLineHoverDataSource(options),
        transform: [
          ...(options.primarySeries !== undefined
            ? [{ type: 'filter' as const, expr: `!(${getPrimarySeriesOtherExpr(options.primarySeries, 'datum')})` }]
            : []),
          { type: 'formula', as: 'rscHoverTarget', expr: "'dimension'" },
        ],
      });
    }
  }
  if (showHoverLabel) {
    data.push(getHoverLabelData(options));
  }
  if (isHoverAnimate) {
    data.push(
      getHoverTargetData({ name, groupby: [SERIES_ID], rules: getLineHoverRules(options) }),
      getHoverAnimStateData({ name, keys: seriesIds ?? [] }),
      getHoverFractionData(name),
      getHoverSeriesFractionData(name) // no-op for line, already one row per series
    );
    addHoverAnimLastChangeData(data, name);
  }
};

/** Gets visible Line domain rows, falling back to all eligible rows when none are visible. */
export const getLineDomainData = (name: string, transforms: Transforms[] = []): Data => {
  const visible = `${name}_visible`;
  const visibleCount = `${name}_visibleCount`;
  return {
    name,
    source: TABLE,
    transform: [
      ...transforms,
      { type: 'formula', expr: `indexof(hiddenSeries, datum.${SERIES_ID}) === -1 ? 1 : 0`, as: visible },
      { type: 'joinaggregate', fields: [visible], ops: ['sum'], as: [visibleCount] },
      { type: 'filter', expr: `datum[${JSON.stringify(visible)}] || datum[${JSON.stringify(visibleCount)}] === 0` },
    ],
  };
};

/** Adds separate primary and secondary Line axis domains with independent empty-series fallbacks. */
export const addDualMetricAxisData = (data: Data[], options: LineSpecOptions) => {
  if (isDualMetricAxis(options)) {
    const { metricAxis } = options;
    const baseScaleName = metricAxis || 'yLinear';
    const scaleNames = getDualAxisScaleNames(baseScaleName);

    if (scaleNames.primaryDomain && scaleNames.secondaryDomain) {
      data.push(
        getLineDomainData(scaleNames.primaryDomain, [
          { type: 'filter', expr: `datum.${SERIES_ID} !== ${LAST_RSC_SERIES_ID}` },
        ]),
        getLineDomainData(scaleNames.secondaryDomain, [
          { type: 'filter', expr: `datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID}` },
        ])
      );
    }
  }
};

export const addSignals = produce<Signal[], [LineSpecOptions]>((signals, options) => {
  const { name } = options;
  setTrendlineSignals(signals, options);

  if (isDualMetricAxis(options)) {
    signals.push(getFirstRscSeriesIdSignal(), getLastRscSeriesIdSignal());
  }

  if (options.isHoverAnimate) {
    addHoverAnimationSignals(signals, name);
  }

  if (options.isDrawInAnimate) {
    addLineDrawInAnimationSignals(signals, options);
    addDrawInDoneSignal(signals);
  }

  if (!isInteractive(options)) {
    // highlightedItem makes this the interactive mark target, so opacity rules and
    // hover animation reference `${name}_hoveredItem`. Declare a null placeholder
    // since there is no hover UI to drive the signal.
    if (options.interactiveMarkName === name && !hasSignalByName(signals, `${name}_${HOVERED_ITEM}`)) {
      signals.push({
        description: `Tracks the hovered item for ${name}`,
        name: `${name}_${HOVERED_ITEM}`,
        value: null,
      });
    }
    return;
  }
  const { primarySeries } = options;
  // datum.datum because the voronoi mark uses datumOrder=2
  addHoveredItemSignal(
    signals,
    name,
    `${name}_voronoi`,
    2,
    undefined,
    getPrimarySeriesExcludeCondition(primarySeries, 'datum.datum')
  );
  addHoverSignals(signals, options);
  addInspectSignals(signals, options);
});

export const setScales = produce<Scale[], [LineSpecOptions]>((scales, options) => {
  const { metricAxis, dimension, color, lineType, opacity, padding, scaleType } = options;
  // add dimension scale
  addContinuousDimensionScale(scales, { scaleType, dimension, padding });
  // add color to the color domain
  addFieldToFacetScaleDomain(scales, COLOR_SCALE, color);
  // add lineType to the lineType domain
  addFieldToFacetScaleDomain(scales, LINE_TYPE_SCALE, lineType);
  // add opacity to the opacity domain
  addFieldToFacetScaleDomain(scales, OPACITY_SCALE, opacity);
  // find the linear scale and add our fields to it
  addMetricScale(scales, getMetricKeys(options));
  // add linear scale with custom name
  if (metricAxis) {
    addMetricScale(scales, getMetricKeys(options), 'y', metricAxis);
  }
  // add dual metric axis scales
  if (isDualMetricAxis(options)) {
    const baseScaleName = metricAxis || 'yLinear';
    const scaleNames = getDualAxisScaleNames(baseScaleName);
    addMetricScale(scales, getMetricKeys(options), 'y', scaleNames.primaryScale, scaleNames.primaryDomain);
    addMetricScale(scales, getMetricKeys(options), 'y', scaleNames.secondaryScale, scaleNames.secondaryDomain);
  }
  // add trendline scales
  scales.push(...getTrendlineScales(options));
  return scales;
});

// The order that marks are added is important since it determines the draw order.
export const addLineMarks = produce<Mark[], [LineSpecOptions]>((marks, options) => {
  const { name } = options;
  const forecasts = options.forecasts ?? [];
  const { facetData, facetGroupby, markOptions } = getLineFacetContext(options);

  // boundary rules are drawn behind everything
  addLineForecastBoundaryMarks(marks, forecasts, options);
  addLineGroupMark(marks, name, markOptions, facetData, facetGroupby);
  addLineStaticPointMarks(marks, options);
  marks.push(...getMetricRangeGroupMarks(options), ...getTrendlineMarks(options));

  const labelSpecOpts = getLineDirectLabelSpecOptionsList(options);
  addLineDirectLabelMarks(marks, options, labelSpecOpts);
  addLineHighlightOverlayMarks(marks, options, markOptions, facetData, facetGroupby, labelSpecOpts);
  // hover marks are last so hollow points and interaction marks always render above everything
  marks.push(...getLineHoverMarks(markOptions, getLineHoverDataSource(options), undefined, isInteractive(options)));
  if (options.interactionMode === 'adaptive' && isInteractive(options)) {
    marks.push(...getAdaptiveLineHoverMarks(markOptions, facetData, facetGroupby, getLineHoverDataSource(options)));
  }
  // forecast labels are drawn last so they appear on top of other marks
  addLineForecastLabelMarks(marks, forecasts, options);
});

/**
 * Computes the facet source/groupby that the line's main group mark and highlight overlay both
 * facet from, plus the mark options those marks render with (metric/alternateSegmentKey are
 * overridden when a forecast is present, to trigger getAlternateSegmentStrokeDash in getLineMark).
 */
const getLineFacetContext = (
  options: LineSpecOptions
): { facetData: string; facetGroupby: string[]; markOptions: LineSpecOptions } => {
  const { alternateSegmentKey, color, lineType, name, opacity, primarySeries } = options;
  const forecasts = options.forecasts ?? [];
  const hasForecast = !alternateSegmentKey && forecasts.length > 0;

  const { facets } = getFacetsFromOptions({ color, lineType, opacity });
  // when alternateSegmentKey or forecasts are active, facet by segmentId so each contiguous run
  // gets its own path with its own strokeDash
  const usesAlternateSegments = !!alternateSegmentKey || hasForecast;
  // when primarySeries is set, use a pre-sorted source so "other" series facets are drawn first (behind primary)
  const defaultFacetData = primarySeries ? `${name}_primarySeriesFacetData` : FILTERED_TABLE;
  const facetData = usesAlternateSegments ? `${name}_with_bridges` : defaultFacetData;
  const facetGroupby = usesAlternateSegments ? [...facets, `${name}_segmentId`] : facets;

  const markOptions = hasForecast
    ? {
        ...options,
        metric: getEffectiveMetricField(options),
        alternateSegmentKey: `${name}_alternateFlag`,
      }
    : options;

  return { facetData, facetGroupby, markOptions };
};

const addLineForecastBoundaryMarks = (
  marks: Mark[],
  forecasts: LineForecastOptions[],
  options: LineSpecOptions
): void => {
  for (const [i, forecast] of forecasts.entries()) {
    marks.push(getLineForecastBoundaryMark(getLineForecastSpecOptions(forecast, i, options)));
  }
};

const addLineGroupMark = (
  marks: Mark[],
  name: string,
  markOptions: LineSpecOptions,
  facetData: string,
  facetGroupby: string[]
): void => {
  marks.push({
    name: `${name}_group`,
    type: 'group',
    ...getLineGeometryClip(markOptions),
    ...getSeriesFacet(`${name}_facet`, facetData, facetGroupby),
    marks: [
      ...(markOptions.gradient ? [getLineGradientMark(markOptions, `${name}_facet`)] : []),
      getLineMark(markOptions, `${name}_facet`),
    ],
  });
};

const addLineStaticPointMarks = (marks: Mark[], options: LineSpecOptions): void => {
  const { interpolate, isSparkline, linePointAnnotations, staticPoint } = options;
  // a basis curve doesn't pass through the data, so points would sit off the line
  if ((!staticPoint && !isSparkline) || interpolate === 'basis') return;
  marks.push(getLineStaticPointBackground(options), getLineStaticPoint(options));
  if (linePointAnnotations.length > 0) {
    marks.push(...getLinePointAnnotationMarks(options));
  }
};

const getLineDirectLabelSpecOptionsList = (options: LineSpecOptions): LineDirectLabelSpecOptions[] =>
  (options.lineDirectLabels ?? []).map((label, i) => getLineDirectLabelSpecOptions(label, i, options));

const addLineDirectLabelMarks = (
  marks: Mark[],
  options: LineSpecOptions,
  labelSpecOpts: LineDirectLabelSpecOptions[]
): void => {
  for (const specOpts of labelSpecOpts) {
    marks.push(
      ...getLineDirectLabelMarks(options.name, specOpts, options, options.backgroundColor, options.colorScheme)
    );
  }
};

/**
 * Renders the highlighted series on top of labels so the line stays in the foreground on hover.
 * Foreground labels are pushed in the same call (after the overlay group) so they always render
 * above all overlay lines.
 */
const addLineHighlightOverlayMarks = (
  marks: Mark[],
  options: LineSpecOptions,
  markOptions: LineSpecOptions,
  facetData: string,
  facetGroupby: string[],
  labelSpecOpts: LineDirectLabelSpecOptions[]
): void => {
  if (!labelSpecOpts.length) return;
  const opacityRules = getHighlightedSeriesOpacityRules(markOptions);
  marks.push(
    getLineHighlightOverlayGroup(markOptions, facetData, facetGroupby),
    ...labelSpecOpts.flatMap((specOpts) =>
      getLineDirectLabelMarks(
        options.name,
        specOpts,
        options,
        options.backgroundColor,
        options.colorScheme,
        opacityRules
      )
    )
  );
};

const addLineForecastLabelMarks = (marks: Mark[], forecasts: LineForecastOptions[], options: LineSpecOptions): void => {
  for (const [i, forecast] of forecasts.entries()) {
    marks.push(...getLineForecastLabelMarks(getLineForecastSpecOptions(forecast, i, options)));
  }
};

const getMetricKeys = (lineOptions: LineSpecOptions) => {
  const metricKeys = [getEffectiveMetricField(lineOptions)];

  // metric range fields should be added if metric-axis will be scaled to fit
  const metricRanges = getMetricRanges(lineOptions);
  metricRanges.forEach((metricRange) => {
    if (metricRange.scaleAxisToFit) metricKeys.push(metricRange.metricStart, metricRange.metricEnd);
  });

  return metricKeys;
};

export const getAlternateSegmentData = (name: string, dimSortField: string): Data[] => [
  {
    name: `${name}_segmented`,
    source: FILTERED_TABLE,
    transform: [
      {
        type: 'window',
        groupby: [SERIES_ID],
        sort: { field: dimSortField, order: 'ascending' },
        ops: ['lag'],
        fields: [`${name}_alternateFlag`],
        params: [1],
        as: [`${name}_prevAlternateFlag`],
      },
      {
        type: 'formula',
        as: `${name}_isSegmentBreak`,
        expr: `datum.${name}_prevAlternateFlag !== null && datum.${name}_alternateFlag !== datum.${name}_prevAlternateFlag ? 1 : 0`,
      },
      {
        type: 'window',
        groupby: [SERIES_ID],
        sort: { field: dimSortField, order: 'ascending' },
        ops: ['sum'],
        fields: [`${name}_isSegmentBreak`],
        frame: [null, 0],
        as: [`${name}_segmentId`],
      },
    ],
  },
  {
    name: `${name}_bridge`,
    source: `${name}_segmented`,
    transform: [
      { type: 'filter', expr: `datum.${name}_isSegmentBreak === 1` },
      { type: 'formula', as: `${name}_segmentId`, expr: `datum.${name}_segmentId - 1` },
      { type: 'formula', as: `${name}_alternateFlag`, expr: `!datum.${name}_alternateFlag` },
    ],
  },
  {
    // merges segmented data with bridge points and re-sorts so each segment path connects seamlessly to the next
    name: `${name}_with_bridges`,
    source: [`${name}_segmented`, `${name}_bridge`],
    transform: [{ type: 'collect', sort: { field: dimSortField, order: 'ascending' } }],
  },
];

const addHoverSignals = (signals: Signal[], options: LineSpecOptions) => {
  const { interactionMode, name: lineName, primarySeries } = options;
  if (interactionMode !== INTERACTION_MODE.ITEM) return;
  const itemExcludeCondition = getPrimarySeriesExcludeCondition(primarySeries, 'datum');
  for (const hoverMarkName of getHoverMarkNames(lineName)) {
    addHoveredItemSignal(signals, lineName, hoverMarkName, 1, undefined, itemExcludeCondition);
  }
};

const getPrimarySeriesExcludeCondition = (
  primarySeries: number | string[] | undefined,
  datumPath: string
): string | undefined => (primarySeries ? getPrimarySeriesOtherExpr(primarySeries, datumPath) : undefined);
