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

import { ChartPopover } from '../components/ChartPopover/index.js';
import { Donut } from '../components/Donut/index.js';
import { Line } from '../components/Line/index.js';
import { DefaultLineContent, getDefaultLineContent } from '../components/Line/LineSeriesList.js';
import { DefaultDonutContent, getDefaultDonutContent } from '../components/Donut/DonutDialogContent.js';
import { ChartChildElement, ChartPopoverElement, ChartPopoverProps, DonutElement, LineElement } from '../types/index.js';
import { getAllElements, getAllMarkElements } from '../utils/index.js';
import { ChartContainer } from './ChartContainer.js';

type MappedPopover = { name: string; element: ChartPopoverElement; parent?: string };
type MappedDonut = { name: string; element: DonutElement };
type MappedLine = { name: string; element: LineElement };

export type PopoverDetail = {
  chartPopoverProps: ChartPopoverProps;
  defaultDonutContent?: DefaultDonutContent;
  /** Line whose visible series the popover lists when it has no children */
  defaultLineContent?: DefaultLineContent;
  key: string;
  name: string;
  UNSAFE_highlightBy: ChartPopoverProps['UNSAFE_highlightBy'];
  parent?: string;
};

export default function usePopovers(children: ChartChildElement[]): PopoverDetail[] {
  const { donutElements, lineElements, popoverElements } = useMemo(() => {
    const container = createElement(ChartContainer, undefined, children);
    return {
      donutElements: getAllMarkElements(container, Donut, []) as MappedDonut[],
      lineElements: getAllMarkElements(container, Line, []) as MappedLine[],
      popoverElements: getAllElements(container, ChartPopover, [], undefined, 'Chart') as MappedPopover[],
    };
  }, [children]);

  return useMemo(
    () =>
      popoverElements
        .filter(
          (popover) =>
            popover.element.props.children ||
            popover.parent === Donut.displayName ||
            popover.parent === Line.displayName
        )
        .map((popover, index) => {
          const donut = donutElements.find(({ name }) => name === popover.name);
          const line = lineElements.find(({ name }) => name === popover.name);
          return {
            chartPopoverProps: popover.element.props,
            defaultDonutContent:
              donut && !popover.element.props.children
                ? getDefaultDonutContent(donut.name, donut.element.props)
                : undefined,
            defaultLineContent:
              line && !popover.element.props.children ? getDefaultLineContent(line.element.props) : undefined,
            key: `${popover.name}Popover${index}`,
            name: popover.name,
            UNSAFE_highlightBy: popover.element.props.UNSAFE_highlightBy,
            parent: popover.parent,
          };
        }),
    [donutElements, lineElements, popoverElements]
  );
}
