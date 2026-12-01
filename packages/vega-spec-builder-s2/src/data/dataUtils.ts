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
import { Compare, Data, FormulaTransform, SourceData, Transforms, ValuesData } from 'vega';
import { splitAccessPath } from 'vega-util';

import {
  DEFAULT_TIME_DIMENSION,
  DEFAULT_TRANSFORMED_TIME_DIMENSION,
  FILTERED_TABLE,
  SERIES_ID,
  TABLE,
} from '@spectrum-charts/core-s2/constants';

import { ChartInspectOptions } from '../types/index.js';

export const addTimeTransform = produce<Transforms[], [string]>((transforms, dimension) => {
  if (transforms.findIndex((transform) => transform.type === 'timeunit') === -1) {
    transforms.push(
      {
        type: 'formula',
        expr: `toDate(datum["${dimension}"])`,
        as: dimension,
      },
      {
        type: 'timeunit',
        field: dimension,
        units: ['year', 'month', 'date', 'hours', 'minutes', 'seconds'],
        as: [DEFAULT_TRANSFORMED_TIME_DIMENSION, `${DEFAULT_TIME_DIMENSION}1`],
      }
    );
  }
});

/**
 * Whether a transform with the given `as` field already exists in the array — guards against
 * double-adding the same derived field when multiple marks/calls share a data source.
 */
export const hasTransformByAs = (transforms: Transforms[], as: string): boolean =>
  transforms.some((transform) => 'as' in transform && transform.as === as);

export const getTransformSort = (order?: string): Compare | undefined => {
  if (order) {
    return { field: order };
  }
};

/**
 * gets the table data from the data array
 * @param data
 * @returns
 */
export const getTableData = (data: Data[]): ValuesData => {
  // ok to cast this here because we know that the data array will always have table data of type ValuesData
  return data.find((d) => d.name === TABLE) as ValuesData;
};
/**
 * gets the filtered table data from the data array
 * @param data
 * @returns
 */
export const getFilteredTableData = (data: Data[]): SourceData => {
  // ok to cast this here because we know that the data array will always have table data of type SourceData
  return data.find((d) => d.name === FILTERED_TABLE) as SourceData;
};

/** Gets a Vega field accessor, preserving nested paths and escaping literal property names. */
export const getFieldExpr = (field: string, object: string): string =>
  splitAccessPath(field).reduce(
    (path, key) => (/^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`),
    object
  );

/** Gets a field accessor for the current Vega datum. */
export const getDatumFieldExpr = (field: string): string => getFieldExpr(field, 'datum');

export const getSeriesIdTransform = (facets: string[]): FormulaTransform[] => {
  if (facets.length === 0) return [];
  const expr = facets.map(getDatumFieldExpr).join(' + " | " + ');
  return [
    {
      type: 'formula',
      as: SERIES_ID,
      expr,
    },
  ];
};

/**
 * @param children
 * @returns spec data that filters out items where the `excludeDataKey` is true
 */
export const getFilteredInspectData = (chartInspects: ChartInspectOptions[]) => {
  const excludeDataKeys = chartInspects[0]?.excludeDataKeys;
  const transform: { type: 'filter'; expr: string }[] | undefined = excludeDataKeys?.map((excludeDataKey) => ({
    type: 'filter',
    expr: `!datum.${excludeDataKey}`,
  }));

  return {
    name: `${FILTERED_TABLE}ForInspect`,
    source: FILTERED_TABLE,
    transform,
  };
};
