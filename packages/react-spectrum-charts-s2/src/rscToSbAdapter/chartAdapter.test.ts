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
import { createElement } from 'react';

import { renderHook } from '@testing-library/react';

import {
  DEFAULT_BACKGROUND_COLOR,
  DEFAULT_COLOR_SCHEME,
  DEFAULT_LINE_TYPES,
  MARK_ID,
} from '@spectrum-charts/core-s2/constants';
import { LineType } from '@spectrum-charts/vega-spec-builder-s2';

import { Axis } from '../components/Axis/index.js';
import { Bar } from '../components/Bar/index.js';
import { Legend } from '../components/Legend/index.js';
import { Line } from '../components/Line/index.js';
import { LineDirectLabel } from '../components/LineDirectLabel/index.js';
import { Title } from '../components/Title/index.js';
import useMarkMouseInputDetails from '../hooks/useMarkMouseInputDetails.js';
import { Scatter } from '../lab/components/Scatter/index.js';
import { SanitizedSpecProps } from '../types/index.js';
import { rscPropsToSpecBuilderOptions } from './chartAdapter.js';

const chartProps: SanitizedSpecProps = {
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  colors: 'categorical12',
  colorScheme: DEFAULT_COLOR_SCHEME,
  hiddenSeries: [],
  idKey: MARK_ID,
  lineTypes: DEFAULT_LINE_TYPES as LineType[],
  lineWidths: ['M'],
  symbolShapes: ['rounded-square'],
  symbolSizes: ['XS', 'XL'],
  children: [
    createElement(Axis, { baseline: true, position: 'bottom', title: 'Browser' }),
    createElement(Axis, { grid: true, position: 'left', title: 'Downloads' }),
    createElement(Bar, { dimension: 'browser', metric: 'downloads' }),
  ],
};

describe('rscPropsToSpecBuilderOptions()', () => {
  describe('axes', () => {
    test('should return one axis per axis element', () => {
      const options = rscPropsToSpecBuilderOptions(chartProps);
      expect(options.axes).toHaveLength(2);
      expect(options.axes?.[0]).toHaveProperty('position', 'bottom');
      expect(options.axes?.[1]).toHaveProperty('position', 'left');
    });
  });

  describe('accessibleNavigation', () => {
    test('should pass accessibleNavigation through to the spec builder options', () => {
      const options = rscPropsToSpecBuilderOptions({ ...chartProps, accessibleNavigation: true });
      expect(options).toHaveProperty('accessibleNavigation', true);
    });
    test('should be omitted when not provided', () => {
      const options = rscPropsToSpecBuilderOptions(chartProps);
      expect(options.accessibleNavigation).toBeUndefined();
    });
  });

  describe('marks', () => {
    test('registers Bar, Line, and Scatter hover handlers together', () => {
      const onMouseOver = jest.fn();
      const onMouseOut = jest.fn();
      const children = [
        createElement(Bar, { name: 'bars', onMouseOver, onMouseOut }),
        createElement(Line, { name: 'lines', onMouseOver, onMouseOut }),
        createElement(Scatter, { name: 'points', onMouseOver, onMouseOut }),
      ];
      const { result } = renderHook(() => useMarkMouseInputDetails(children));
      expect(result.current).toEqual([
        { markName: 'bars', onMouseOver, onMouseOut },
        { markName: 'lines', hoverSignal: 'lines_hoveredItem', onMouseOver, onMouseOut },
        { markName: 'points', onMouseOver, onMouseOut },
      ]);
      const options = rscPropsToSpecBuilderOptions({ ...chartProps, children });
      const [, line, scatter] = options.marks;
      expect(line).toHaveProperty('hasOnMouseInput', true);
      expect(scatter).toHaveProperty('hasMouseInteraction', true);
      for (const mark of [line, scatter]) {
        expect(mark).not.toHaveProperty('onMouseOver');
        expect(mark).not.toHaveProperty('onMouseOut');
      }
    });

    test('should return provided marks in the marks array', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [
          createElement(Bar, { dimension: 'browser', metric: 'downloads' }),
          createElement(Line, { dimension: 'datetime', metric: 'views' }),
        ],
      });
      expect(options.marks).toHaveLength(2);

      expect(options.marks[0]).toHaveProperty('markType', 'bar');
      expect(options.marks[0]).toHaveProperty('dimension', 'browser');
      expect(options.marks[0]).toHaveProperty('metric', 'downloads');

      expect(options.marks[1]).toHaveProperty('markType', 'line');
      expect(options.marks[1]).toHaveProperty('dimension', 'datetime');
      expect(options.marks[1]).toHaveProperty('metric', 'views');
    });
    test('should return an empty marks array if no mark children exist', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [createElement(Legend), createElement(Axis, { position: 'bottom' })],
      });
      expect(options.marks).toHaveLength(0);
    });
  });

  describe('legends', () => {
    test('should return one legend per legend element', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [createElement(Legend, { position: 'top' })],
      });
      expect(options.legends).toHaveLength(1);
      expect(options.legends?.[0]).toHaveProperty('position', 'top');
    });
    test('should not return legends if legend element is absent', () => {
      const options = rscPropsToSpecBuilderOptions(chartProps);
      expect(options.legends).toHaveLength(0);
    });
  });

  describe('titles', () => {
    test('should return one title per title element', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [createElement(Title, { text: 'Test title' })],
      });
      expect(options.titles).toHaveLength(1);
      expect(options.titles?.[0]).toHaveProperty('text', 'Test title');
    });
    test('should not return titles if title element is absent', () => {
      const options = rscPropsToSpecBuilderOptions(chartProps);
      expect(options.titles).toHaveLength(0);
    });
  });

  describe('lineDirectLabels', () => {
    test('should extract LineDirectLabel children from Line', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [
          createElement(
            Line,
            { dimension: 'datetime', metric: 'value' },
            createElement(LineDirectLabel, { value: 'series', position: 'start', textKey: 'formattedLabel' })
          ),
        ],
      });
      expect(options.marks).toHaveLength(1);
      expect(options.marks[0]).toHaveProperty('lineDirectLabels');
      const labels = (options.marks[0] as { lineDirectLabels: unknown[] }).lineDirectLabels;
      expect(labels).toHaveLength(1);
      expect(labels[0]).toEqual({ value: 'series', position: 'start', textKey: 'formattedLabel' });
    });

    test('should apply default props for LineDirectLabel', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [createElement(Line, { dimension: 'datetime', metric: 'value' }, createElement(LineDirectLabel))],
      });
      const labels = (options.marks[0] as { lineDirectLabels: unknown[] }).lineDirectLabels;
      expect(labels).toHaveLength(1);
      expect(labels[0]).toEqual({});
    });

    test('should return empty lineDirectLabels when Line has no LineDirectLabel children', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [createElement(Line, { dimension: 'datetime', metric: 'value' })],
      });
      expect((options.marks[0] as { lineDirectLabels: unknown[] }).lineDirectLabels).toHaveLength(0);
    });

    test('should extract multiple LineDirectLabel children', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [
          createElement(
            Line,
            { dimension: 'datetime', metric: 'value' },
            createElement(LineDirectLabel, { value: 'last', key: 'a' }),
            createElement(LineDirectLabel, { value: 'series', position: 'start', key: 'b' })
          ),
        ],
      });
      const labels = (options.marks[0] as { lineDirectLabels: unknown[] }).lineDirectLabels;
      expect(labels).toHaveLength(2);
    });
  });

  describe('examples', () => {
    test('basic bar', () => {
      expect(rscPropsToSpecBuilderOptions(chartProps)).toStrictEqual({
        axes: [
          {
            axisThumbnails: [],
            baseline: true,
            hasOnClick: false,
            position: 'bottom',
            referenceLines: [],
            title: 'Browser',
          },
          {
            axisThumbnails: [],
            grid: true,
            hasOnClick: false,
            position: 'left',
            referenceLines: [],
            title: 'Downloads',
          },
        ],
        backgroundColor: DEFAULT_BACKGROUND_COLOR,
        colorScheme: DEFAULT_COLOR_SCHEME,
        colors: 'categorical12',
        hiddenSeries: [],
        idKey: MARK_ID,
        legends: [],
        lineTypes: DEFAULT_LINE_TYPES,
        lineWidths: ['M'],
        marks: [
          {
            barAnnotations: [],
            barDirectLabels: [],
            chartPopovers: [],
            chartInspects: [],
            dimension: 'browser',
            hasOnClick: false,
            markType: 'bar',
            metric: 'downloads',
          },
        ],
        symbolShapes: ['rounded-square'],
        symbolSizes: ['XS', 'XL'],
        titles: [],
      });
    });

    test('basic line', () => {
      const options = rscPropsToSpecBuilderOptions({
        ...chartProps,
        children: [
          createElement(Line, {
            color: 'series',
            dimension: 'datetime',
            metric: 'value',
            name: 'line0',
            scaleType: 'time',
          }),
          createElement(Legend, { lineWidth: { value: 0 } }),
        ],
      });
      expect(options).toStrictEqual({
        axes: [],
        backgroundColor: 'transparent',
        colorScheme: 'light',
        colors: 'categorical12',
        hiddenSeries: [],
        idKey: 'rscMarkId',
        legends: [
          {
            chartPopovers: [],
            hasMouseInteraction: false,
            hasOnClick: false,
            lineWidth: { value: 0 },
          },
        ],
        lineTypes: ['solid', 'dashed', 'dotted', 'dotDash', 'longDash', 'twoDash'],
        lineWidths: ['M'],
        marks: [
          {
            chartActionBars: [],
            chartPopovers: [],
            chartInspects: [],
            color: 'series',
            dimension: 'datetime',
            forecasts: [],
            hasOnClick: false,
            hasOnContextMenu: false,
            lineDirectLabels: [],
            linePointAnnotations: [],
            markType: 'line',
            metric: 'value',
            name: 'line0',
            scaleType: 'time',
          },
        ],
        symbolShapes: ['rounded-square'],
        symbolSizes: ['XS', 'XL'],
        titles: [],
      });
    });
  });
});
