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
import { createElement, useMemo } from 'react';

import { Datum } from '@spectrum-charts/vega-spec-builder-s2';

import { Bar } from '../components/Bar/index.js';
import { Donut } from '../components/Donut/index.js';
import { Line } from '../components/Line/index.js';
import { Scatter } from '../lab/components/Scatter/index.js';
import { BarElement, ChartChildElement, DonutElement, LineElement, ScatterElement } from '../types/index.js';
import { getAllMarkElements, getElementDisplayName } from '../utils/index.js';
import { ChartContainer } from './ChartContainer.js';

type MappedMarkElement = { name: string; element: BarElement | DonutElement | LineElement | ScatterElement };

export type MarkMouseInputDetail = {
  markName?: string;
  hoverSignal?: string;
  onMouseOver?: (datum: Datum) => void;
  onMouseOut?: (datum: Datum) => void;
};

export default function useMarkMouseInputDetails(children: ChartChildElement[]): MarkMouseInputDetail[] {
  const markElements = useMemo(() => {
    return [
      ...getAllMarkElements(createElement(ChartContainer, undefined, children), Bar, []),
      ...getAllMarkElements(createElement(ChartContainer, undefined, children), Donut, []),
      ...getAllMarkElements(createElement(ChartContainer, undefined, children), Line, []),
      ...getAllMarkElements(createElement(ChartContainer, undefined, children), Scatter, []),
    ] as MappedMarkElement[];
  }, [children]);

  return useMemo(
    () =>
      markElements
        .filter((mark) => {
          const props = mark.element.props;
          return getElementDisplayName(mark.element) === Line.displayName || props.onMouseOver || props.onMouseOut;
        })
        .map((mark) => {
          const props = mark.element.props;
          return {
            markName: mark.name,
            hoverSignal:
              getElementDisplayName(mark.element) === Line.displayName ? `${mark.name}_hoveredItem` : undefined,
            onMouseOver: props.onMouseOver,
            onMouseOut: props.onMouseOut,
          };
        }) as MarkMouseInputDetail[],
    [markElements]
  );
}
