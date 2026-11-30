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

import { ChartInspect } from '../components/ChartInspect/index.js';
import { Donut } from '../components/Donut/index.js';
import { Line } from '../components/Line/index.js';
import { DefaultLineContent, getDefaultLineContent } from '../components/Line/LineSeriesList.js';
import { DefaultDonutContent, getDefaultDonutContent } from '../components/Donut/DonutDialogContent.js';
import {
  ChartChildElement,
  ChartInspectElement,
  ChartInspectProps,
  DonutElement,
  InspectHandler,
  LineElement,
} from '../types/index.js';
import { getAllElements, getAllMarkElements } from '../utils/index.js';
import { ChartContainer } from './ChartContainer.js';

type MappedInspect = { name: string; element: ChartInspectElement; parent?: string };
type MappedDonut = { name: string; element: DonutElement };
type MappedLine = { name: string; element: LineElement };

export type InspectDetail = {
  name: string;
  callback?: InspectHandler;
  defaultDonutContent?: DefaultDonutContent;
  /** Line the inspect belongs to, used to rank its dimension rows */
  line?: DefaultLineContent;
  /** Whether the inspect shows the default series list */
  showLineSeriesList?: boolean;
  highlightBy: ChartInspectProps['highlightBy'];
  targets: ChartInspectProps['targets'];
  width?: number;
};

export default function useChartInspects(children: ChartChildElement[]): InspectDetail[] {
  const { donutElements, inspectElements, lineElements } = useMemo(() => {
    const container = createElement(ChartContainer, undefined, children);
    return {
      donutElements: getAllMarkElements(container, Donut, []) as MappedDonut[],
      inspectElements: getAllElements(container, ChartInspect, []) as MappedInspect[],
      lineElements: getAllMarkElements(container, Line, []) as MappedLine[],
    };
  }, [children]);

  return useMemo(
    () =>
      inspectElements
        .filter(
          (inspect) =>
            inspect.element.props.children ||
            inspect.parent === Donut.displayName ||
            inspect.parent === Line.displayName
        )
        .map((inspect) => {
          const donut = donutElements.find(({ name }) => name === inspect.name);
          const line = lineElements.find(({ name }) => name === inspect.name);
          return {
            name: inspect.name,
            callback: inspect.element.props.children,
            defaultDonutContent:
              donut && !inspect.element.props.children
                ? getDefaultDonutContent(donut.name, donut.element.props)
                : undefined,
            highlightBy: inspect.element.props.highlightBy,
            line: line ? getDefaultLineContent(line.element.props) : undefined,
            showLineSeriesList: Boolean(line && !inspect.element.props.children),
            targets: inspect.element.props.targets,
          };
        }) as InspectDetail[],
    [donutElements, inspectElements, lineElements]
  );
}
