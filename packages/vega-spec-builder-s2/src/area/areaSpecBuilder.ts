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
import { Data, Mark, Scale, Signal, SourceData } from 'vega';

import {
  BACKGROUND_COLOR,
  COLOR_SCALE,
  CONTROLLED_HIGHLIGHTED_ITEM,
  DEFAULT_COLOR,
  DEFAULT_COLOR_SCHEME,
  DEFAULT_METRIC,
  DEFAULT_TIME_DIMENSION,
  FILTERED_TABLE,
  GROUP_ID,
  LAST_RSC_SERIES_ID,
  SELECTED_ITEM,
  SELECTED_SERIES,
  SERIES_ID,
} from '@spectrum-charts/core-s2/constants';
import { spectrumColors } from '@spectrum-charts/core-s2/tokens';
import { toCamelCase } from '@spectrum-charts/core-s2/utils';

import {
  addInspectData,
  addInspectSignals,
  isHighlightedByDimension,
  isHighlightedByGroup,
} from '../chartInspect/chartInspectUtils.js';
import { addTimeTransform, getFilteredTableData, getTableData, getTransformSort } from '../data/dataUtils.js';
import {
  getInteractiveMarkName,
  getSeriesFacet,
  getVoronoiPath,
  hasInspect,
  hasPopover,
  isInteractive,
} from '../marks/markUtils.js';
import { addContinuousDimensionScale, addFieldToFacetScaleDomain, addMetricScale } from '../scale/scaleSpecBuilder.js';
import { getDualAxisScaleNames } from '../scale/scaleUtils.js';
import {
  addHoveredItemSignal,
  getControlledHoveredGroupSignal,
  getControlledHoveredIdSignal,
  getFirstRscSeriesIdSignal,
  getLastRscSeriesIdSignal,
} from '../signal/signalSpecBuilder.js';
import { addUserMetaInteractiveMark } from '../specUtils.js';
import {
  AreaOptions,
  AreaSpecOptions,
  ChartPopoverOptions,
  ColorScheme,
  HighlightedItem,
  ScSpec,
  ScaleType,
} from '../types/index.js';
import {
  getAreaMetricRangeStackTransforms,
  getAreaMetricRanges,
  getAreaOverlayData,
  getAreaOverlayMarks,
  getAreaTopInPlotExpr,
} from './areaOverlayUtils.js';
import { getAreaMark, getAreaYEncoding, getX } from './areaUtils.js';

export const addArea = produce<
  ScSpec,
  [AreaOptions & { colorScheme?: ColorScheme; highlightedItem?: HighlightedItem; index?: number; idKey: string }]
>(
  (
    spec,
    {
      chartPopovers = [],
      chartInspects = [],
      color = DEFAULT_COLOR,
      colorScheme = DEFAULT_COLOR_SCHEME,
      dimension = DEFAULT_TIME_DIMENSION,
      dualMetricAxis = false,
      index = 0,
      metric = DEFAULT_METRIC,
      metricStart,
      metricEnd,
      name,
      opacity = 0.8,
      scaleType = 'time',
      ...options
    }
  ) => {
    const areaName = toCamelCase(name || `area${index}`);
    // ranges are in data units, so they cannot be placed on a percent stack
    const metricRanges =
      options.stackMode === 'percent' && !(metricStart && metricEnd) ? undefined : options.metricRanges;
    // put options back together now that all defaults are set
    const areaOptions: AreaSpecOptions = {
      chartPopovers,
      chartInspects,
      color,
      colorScheme,
      dimension,
      dualMetricAxis,
      index,
      interactiveMarkName: getInteractiveMarkName(
        { chartPopovers, chartInspects, metricRanges, highlightedItem: options.highlightedItem },
        areaName
      ),
      metric,
      name: areaName,
      scaleType,
      opacity,
      metricStart,
      metricEnd,
      ...options,
      metricRanges,
    };

    // if either start or end is defined but not both, error to the console and default back to metric
    if ((metricStart || metricEnd) && !(metricStart && metricEnd)) {
      console.error(
        `${metricEnd ? 'metricEnd' : 'metricStart'} is defined but ${
          metricEnd ? 'metricStart' : 'metricEnd'
        } is not. Both must be defined in order to use the "start and end" method. Defaulting back to 'metric = ${metric}'`
      );
      areaOptions.metricEnd = undefined;
      areaOptions.metricStart = undefined;
    }

    spec.usermeta = addUserMetaInteractiveMark(spec.usermeta ?? {}, areaOptions.interactiveMarkName);

    spec.data = addData(spec.data ?? [], areaOptions);
    spec.signals = addSignals(spec.signals ?? [], areaOptions);
    spec.scales = setScales(spec.scales ?? [], areaOptions);
    spec.marks = addAreaMarks(spec.marks ?? [], areaOptions);

    return spec;
  }
);

export const addData = produce<Data[], [AreaSpecOptions]>((data, areaOptions) => {
  const { color, dimension, dualMetricAxis, metric, metricEnd, metricStart, name, order, scaleType, stackMode } =
    areaOptions;
  if (scaleType === 'time') {
    const tableData = getTableData(data);
    tableData.transform = addTimeTransform(tableData.transform ?? [], dimension);
  }

  if (!metricEnd || !metricStart) {
    const filteredTableData = getFilteredTableData(data);
    // if metricEnd and metricStart don't exist, then we are using metric so we will support stacked
    filteredTableData.transform = [
      ...(filteredTableData.transform ?? []),
      ...(dualMetricAxis
        ? [
            {
              type: 'formula' as const,
              expr: `datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID}`,
              as: `${name}_metricAxis`,
            },
          ]
        : []),
      {
        type: 'stack',
        groupby: dualMetricAxis ? [dimension, `${name}_metricAxis`] : [dimension],
        field: metric,
        sort: getTransformSort(order),
        as: [`${metric}0`, `${metric}1`],
        ...(stackMode === 'percent' ? { offset: 'normalize' as const } : {}),
      },
      // a normalized stack whose values sum to zero divides by zero, so draw it flat at the baseline
      ...(stackMode === 'percent'
        ? [`${metric}0`, `${metric}1`].map((field) => ({
            type: 'formula' as const,
            expr: `isFinite(datum[${JSON.stringify(field)}]) ? datum[${JSON.stringify(field)}] : 0`,
            as: field,
          }))
        : []),
      ...getAreaMetricRangeStackTransforms(areaOptions),
    ];
  }

  if (dualMetricAxis) {
    const { primaryDomain, secondaryDomain } = getDualAxisScaleNames('yLinear');
    data.push(
      {
        name: primaryDomain,
        source: FILTERED_TABLE,
        transform: [{ type: 'filter', expr: `datum.${SERIES_ID} !== ${LAST_RSC_SERIES_ID}` }],
      },
      {
        name: secondaryDomain,
        source: FILTERED_TABLE,
        transform: [{ type: 'filter', expr: `datum.${SERIES_ID} === ${LAST_RSC_SERIES_ID}` }],
      }
    );
  }

  const areaHasPopover = hasPopover(areaOptions);
  data.push(
    getAreaHighlightedData(
      name,
      areaOptions.idKey,
      hasInspect(areaOptions),
      areaHasPopover,
      isHighlightedByGroup(areaOptions)
    )
  );
  if (areaHasPopover) {
    data.push({
      name: `${name}_selectedDataSeries`,
      source: FILTERED_TABLE,
      transform: [
        {
          type: 'filter',
          expr: `isValid(${SELECTED_SERIES}) && ${SELECTED_SERIES} === datum.${color}`,
        },
      ],
    });
  }
  addInspectData(data, areaOptions, false);
  data.push(...getAreaOverlayData(areaOptions));
  if (isInteractive(areaOptions)) {
    const excludeDataKeys = areaOptions.chartInspects[0]?.excludeDataKeys ?? [];
    data.push({
      name: `${name}_hoverPoints`,
      source: FILTERED_TABLE,
      transform: [
        ...excludeDataKeys.map((key) => ({ type: 'filter' as const, expr: `!datum[${JSON.stringify(key)}]` })),
        { type: 'filter', expr: getAreaTopInPlotExpr(areaOptions) },
      ],
    });
  }
});

export const getAreaHighlightedData = (
  name: string,
  idKey: string,
  hasInspect: boolean,
  hasPopover: boolean,
  hasGroupId: boolean
): SourceData => {
  let expr = '';
  if (hasGroupId) {
    expr += `${name}_controlledHoveredGroup === datum.${name}_${GROUP_ID}`;
  } else {
    expr += `isArray(${CONTROLLED_HIGHLIGHTED_ITEM}) && indexof(${CONTROLLED_HIGHLIGHTED_ITEM}, datum.${idKey}) > -1  || ${CONTROLLED_HIGHLIGHTED_ITEM} === datum.${idKey}`;
    if (hasInspect) {
      expr = `${name}_controlledHoveredId === datum.${idKey} || ${expr}`;
    }
  }
  if (hasPopover) {
    expr = `isValid(${SELECTED_ITEM}) && ${SELECTED_ITEM} === datum.${idKey} || !isValid(${SELECTED_ITEM}) && ${expr}`;
  }
  return {
    name: `${name}_highlightedData`,
    source: FILTERED_TABLE,
    transform: [
      {
        type: 'filter',
        expr,
      },
    ],
  };
};

export const addSignals = produce<Signal[], [AreaSpecOptions]>((signals, areaOptions) => {
  const { chartInspects, dualMetricAxis, name } = areaOptions;
  if (dualMetricAxis) {
    for (const signal of [getFirstRscSeriesIdSignal(), getLastRscSeriesIdSignal()]) {
      if (!signals.some(({ name }) => name === signal.name)) signals.push(signal);
    }
  }
  if (!isInteractive(areaOptions)) return;
  // datum.datum because the voronoi mark uses datumOrder=2
  addHoveredItemSignal(signals, name, `${name}_voronoi`, 2, chartInspects[0]?.excludeDataKeys);
  addHighlightedItemEvents(signals, `${name}_voronoi`);
  if (isHighlightedByGroup(areaOptions)) {
    signals.push(getControlledHoveredGroupSignal(name, `${name}_voronoi`));
  } else {
    signals.push(getControlledHoveredIdSignal(name, `${name}_voronoi`));
  }
  addInspectSignals(signals, areaOptions);
});

/**
 * Adds an on event that clears the controlled highlighted item signal value when the user mouses over the area.
 * @param signals
 * @param areaName
 */
export const addHighlightedItemEvents = (signals: Signal[], areaName: string) => {
  const highlightedItemSignal = signals.find((signal) => signal.name === CONTROLLED_HIGHLIGHTED_ITEM);
  if (highlightedItemSignal) {
    if (highlightedItemSignal.on === undefined) {
      highlightedItemSignal.on = [];
    }
    // as soon as the user mouses over the area, we want to null out the highlighted item
    highlightedItemSignal.on.push({ events: `@${areaName}:mouseover`, update: 'null' });
  }
};

export const setScales = produce<Scale[], [AreaSpecOptions]>((scales, options) => {
  let { metricEnd, metricStart } = options;
  const { metric, dimension, dualMetricAxis, color, scaleType, padding } = options;
  // add dimension scale
  addContinuousDimensionScale(scales, { scaleType, dimension, padding });
  // add color to the color domain
  addFieldToFacetScaleDomain(scales, COLOR_SCALE, color);
  // find the linear scale and add our field to it
  if (!metricEnd || !metricStart) {
    metricStart = `${metric}0`;
    metricEnd = `${metric}1`;
  }
  const metricFields = [metricStart, metricEnd];
  for (const range of getAreaMetricRanges(options)) {
    if (range.scaleAxisToFit) metricFields.push(range.metricStart, range.metricEnd, range.metric);
  }
  addMetricScale(scales, metricFields);
  if (dualMetricAxis) {
    const { primaryScale, secondaryScale, primaryDomain, secondaryDomain } = getDualAxisScaleNames('yLinear');
    addMetricScale(scales, metricFields, 'y', primaryScale, primaryDomain);
    addMetricScale(scales, metricFields, 'y', secondaryScale, secondaryDomain);
    for (const [scaleName, domainName] of [
      [primaryScale, primaryDomain],
      [secondaryScale, secondaryDomain],
    ]) {
      const scale = scales.find(({ name }) => name === scaleName);
      if (scale) {
        scale.domainRaw = { signal: `length(data('${domainName}')) ? null : [0, 1]` };
      }
    }
  }
  return scales;
});

export const addAreaMarks = produce<Mark[], [AreaSpecOptions]>((marks, areaOptions) => {
  const {
    chartPopovers,
    chartInspects,
    color,
    colorScheme,
    dimension,
    dualMetricAxis,
    highlightedItem,
    metric,
    name,
    opacity,
    scaleType,
  } = areaOptions;
  let { metricStart, metricEnd } = areaOptions;
  let isStacked = false;
  if (!metricEnd || !metricStart) {
    isStacked = true;
    metricStart = `${metric}0`;
    metricEnd = `${metric}1`;
  }
  marks.push(
    {
      name: `${name}_group`,
      type: 'group',
      clip: true,
      ...getSeriesFacet(`${name}_facet`, FILTERED_TABLE, color),
      marks: [
        getAreaMark({
          chartPopovers,
          chartInspects,
          metricRanges: areaOptions.metricRanges,
          color,
          colorScheme,
          dimension,
          dualMetricAxis,
          isHighlightedByGroup: isHighlightedByGroup(areaOptions),
          isStacked,
          highlightedItem,
          metricStart,
          metricEnd,
          name,
          opacity,
          scaleType,
        }),
        ...getAreaHighlightBoundsMarks(areaOptions, `${name}_group`),
        ...getAnchorPointMark(areaOptions),
      ],
    },
    ...getSelectedAreaMarks({
      chartPopovers,
      name,
      scaleType,
      color,
      dimension,
      dualMetricAxis,
      metricEnd,
      metricStart,
    }),
    ...getAreaOverlayMarks(areaOptions),
    ...getHoverMarks(areaOptions),
    ...getAreaVoronoiMarks(areaOptions)
  );
  return marks;
});

/**
 * Hovers the nearest top-edge point anywhere in the plot, like Line, so thin or overlapped areas stay reachable.
 * @param areaOptions
 * @returns Mark[]
 */
const getAreaVoronoiMarks = (areaOptions: AreaSpecOptions): Mark[] => {
  const { name, dimension, scaleType } = areaOptions;
  if (!isInteractive(areaOptions)) return [];
  return [
    {
      name: `${name}_pointsForVoronoi`,
      type: 'symbol',
      from: { data: `${name}_hoverPoints` },
      interactive: false,
      encode: {
        enter: {
          fill: { value: 'transparent' },
          stroke: { value: 'transparent' },
          // zero-size points keep the voronoi sites from changing the autosized plot
          size: { value: 0 },
        },
        update: {
          x: getX(scaleType, dimension),
          y: getAreaYEncoding(areaOptions, getHoverPointMetric(areaOptions)),
        },
      },
    },
    getVoronoiPath(areaOptions, `${name}_pointsForVoronoi`),
  ];
};

/**
 * Gets the field for the top edge of the area, used to position hover and anchor points.
 * @param areaOptions
 * @returns string
 */
export const getHoverPointMetric = ({ metric, metricEnd, metricStart }: AreaSpecOptions): string =>
  metricStart && metricEnd ? metricEnd : `${metric}1`;

/**
 * returns a transparent point that gets used by the popover to anchor to
 */
const getAnchorPointMark = (areaOptions: AreaSpecOptions): Mark[] => {
  const { name, dimension, scaleType } = areaOptions;
  if (!isInteractive(areaOptions)) return [];
  return [
    {
      name: `${name}_anchorPoint`,
      type: 'symbol',
      from: { data: `${name}_highlightedData` },
      interactive: false,
      encode: {
        enter: {
          stroke: { value: 'transparent' },
          fill: { value: 'transparent' },
        },
        update: {
          x: getX(scaleType, dimension),
          y: getAreaYEncoding(areaOptions, getHoverPointMetric(areaOptions)),
        },
      },
    },
  ];
};

// Reserve the anchor's extent inside series groups too, so hovering cannot move a top legend.
const getAreaHighlightBoundsMarks = (areaOptions: AreaSpecOptions, name: string): Mark[] => {
  // Keep opacity nonzero so Vega includes stroke width in the reserved bounds.
  return (isInteractive(areaOptions) || areaOptions.highlightedItem !== undefined ? [0, 1] : []).map((edge) => ({
    name: `${name}_highlightBounds${edge}`,
    type: 'symbol',
    interactive: false,
    encode: {
      update: {
        x: edge ? { signal: 'width' } : { value: 0 },
        y: edge ? { signal: 'height' } : { value: 0 },
        stroke: { value: 'transparent' },
        fill: { value: 'transparent' },
      },
    },
  }));
};

/**
 * returns a circle symbol and a rule on the hovered/selected point
 */
const getHoverMarks = (areaOptions: AreaSpecOptions): Mark[] => {
  const { name, dimension, scaleType, color } = areaOptions;
  const highlightMarks: Mark[] = [
    {
      name: `${name}_point`,
      type: 'symbol',
      from: { data: `${name}_highlightedData` },
      interactive: false,
      encode: {
        update: {
          x: getX(scaleType, dimension),
          y: getAreaYEncoding(areaOptions, getHoverPointMetric(areaOptions)),
          stroke: { scale: COLOR_SCALE, field: color },
          fill: { signal: BACKGROUND_COLOR },
        },
      },
    },
  ];
  const highlightsByDimension = isHighlightedByDimension(areaOptions);
  highlightMarks.unshift({
    name: `${name}_rule`,
    type: 'rule',
    from: { data: `${name}_highlightedData` },
    interactive: false,
    encode: {
      enter: {
        y: { value: 0 },
        strokeWidth: { value: 1 },
      },
      update: {
        x: getX(scaleType, dimension),
        y2: { signal: 'height' },
        // without dimension highlighting, the rule only marks controlled highlights, not hovered items
        ...(highlightsByDimension ? {} : { opacity: { signal: `isValid(${CONTROLLED_HIGHLIGHTED_ITEM}) ? 1 : 0` } }),
      },
    },
  });
  return [...getAreaHighlightBoundsMarks(areaOptions, name), ...highlightMarks];
};

/**
 * returns an area mark for the blue border around the selected area.
 */
const getSelectedAreaMarks = ({
  chartPopovers,
  name,
  scaleType,
  color,
  dimension,
  dualMetricAxis,
  metricEnd,
  metricStart,
}: {
  chartPopovers: ChartPopoverOptions[];
  name: string;
  scaleType: ScaleType;
  color: string;
  dimension: string;
  dualMetricAxis?: boolean;
  metricEnd: string;
  metricStart: string;
}): Mark[] => {
  if (!chartPopovers.length) return [];
  return [
    {
      name: `${name}_selectBorder`,
      type: 'area',
      clip: true,
      from: { data: `${name}_selectedDataSeries` },
      interactive: false,
      encode: {
        enter: {
          stroke: { value: spectrumColors.light['static-blue'] },
          strokeWidth: { value: 2 },
          strokeJoin: { value: 'round' },
        },
        update: {
          y: getAreaYEncoding({ dualMetricAxis }, metricStart),
          y2: getAreaYEncoding({ dualMetricAxis }, metricEnd),
          // need to fill this so the white border doesn't slightly bleed around the blue select border
          fill: { scale: COLOR_SCALE, field: color },
          // this has to be in update because when you resize the window that doesn't rebuild the spec
          // but it may change the x position if it causes the chart to resize
          x: getX(scaleType, dimension),
        },
      },
    },
  ];
};
