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
import { ReactElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { StoryFn } from '@storybook/react';
import { View } from 'vega';

import { Chart } from '../../Chart.js';
import { ChartKind, visualCharts } from './charts/index.js';
import { visualMarks } from './charts/marks.js';
import { STAGE_MARGIN } from './visualSizes.js';

type Args = {
  seed: number;
  points: number;
  series: number;
  size: string;
  width: number;
  height: number;
  nulls: boolean;
  kind: ChartKind;
  renderer: 'svg' | 'canvas';
  variant?: string;
  highlighted?: boolean;
};

export default {
  title: 'React Spectrum Charts 2/Lab/Visual Tests',
  tags: ['lab'],
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
};

type Node = {
  x?: number;
  y?: number;
  y2?: number;
  width?: number;
  height?: number;
  startAngle?: number;
  endAngle?: number;
  innerRadius?: number;
  outerRadius?: number;
  role?: string;
  datum?: { id?: string };
  bounds?: { x1: number; x2: number; y1: number; y2: number };
  items?: Node[];
  mark?: { marktype?: string; group?: Node };
};
type Point = { x: number; y: number };

const findNode = (node: Node, match: (node: Node) => boolean): Node | undefined =>
  match(node) ? node : node.items?.reduce<Node | undefined>((hit, child) => hit ?? findNode(child, match), undefined);

/** Converts a point in an item's group to view coordinates. */
const toView = (view: View, item: Node, point: Point): Point => {
  const [x, y] = view.origin();
  const result = { x: x + point.x, y: y + point.y };
  for (let group = item.mark?.group; group; group = group.mark?.group) {
    result.x += group.x ?? 0;
    result.y += group.y ?? 0;
  }
  return result;
};

/** Finds the first legend symbol's center in view coordinates. */
const findLegendPoint = (view: View): Point | undefined => {
  const legend = findNode(
    (view.scenegraph() as unknown as { root: Node }).root,
    (node) => node.role === 'legend-symbol'
  );
  const symbol = legend?.items?.[0];
  if (!symbol?.bounds) return;
  const { x1, x2, y1, y2 } = symbol.bounds;
  return toView(view, symbol, { x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
};

/** Finds a point inside the drawn mark for a datum, in view coordinates. */
const findMarkPoint = (view: View, id: string): Point | undefined => {
  const root = (view.scenegraph() as unknown as { root: Node }).root;
  for (const marktype of ['arc', 'rect', 'symbol', 'area', 'line']) {
    const item = findNode(root, (node) => node.mark?.marktype === marktype && node.datum?.id === id);
    if (!item) continue;
    const { x = 0, y = 0 } = item;
    if (marktype === 'arc') {
      const angle = ((item.startAngle ?? 0) + (item.endAngle ?? 0)) / 2;
      const radius = ((item.innerRadius ?? 0) + (item.outerRadius ?? 0)) / 2;
      return toView(view, item, { x: x + radius * Math.sin(angle), y: y - radius * Math.cos(angle) });
    }
    if (marktype === 'rect') return toView(view, item, { x: x + (item.width ?? 0) / 2, y: y + (item.height ?? 0) / 2 });
    return toView(view, item, { x, y: (y + (item.y2 ?? y)) / 2 });
  }
};

const VisualTestsStory: StoryFn<Args> = (args): ReactElement => {
  const { seed, points, series, width, height, nulls, kind, renderer, variant, highlighted = false } = args;
  const profile = visualCharts[kind];
  const fixture = useRef<HTMLDivElement>(null);
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    document.fonts
      .load('12px adobe-clean')
      .then(() => document.fonts.ready)
      .then(() => setFontsReady(true));
  }, []);
  const targetId = useRef('');
  const ready = useCallback((view: View) => {
    const element = fixture.current as
      | (HTMLDivElement & { legendPoint?: () => Point | null; markPoint?: () => Point | null })
      | null;
    if (!element) return;
    // read at hover time: layout can reflow after the first render
    const toFixture = (point?: Point) => {
      const rendered = element.querySelector('canvas, svg');
      if (!rendered || !point) return null;
      const offset = rendered.getBoundingClientRect();
      const origin = element.getBoundingClientRect();
      return { x: offset.left - origin.left + point.x, y: offset.top - origin.top + point.y };
    };
    element.legendPoint = () => toFixture(findLegendPoint(view));
    element.markPoint = () => toFixture(findMarkPoint(view, targetId.current));
    element.setAttribute('data-ready', 'true');
  }, []);
  const data = useMemo(() => {
    let state = seed >>> 0;
    return Array.from({ length: series }, (_, s) =>
      Array.from({ length: points }, (_, p) => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const rawValue = s * 30 + (p === 0 ? 0 : Math.round((state / 4294967296) * 12) - 6);
        const value = profile.positive ? Math.abs(rawValue) + 20 : rawValue;
        const missing = nulls && (p === 1 || (points === 1 && s === 1));
        const shown = missing ? null : value;
        return {
          id: `${s}:${p}`,
          x: p,
          value: shown,
          low: shown === null ? null : shown - 4,
          high: shown === null ? null : shown + 4,
          forecast: p >= points - 2 ? shown : null,
          size: p + 1,
          order: s,
          segment: p % 2 ? 'Returning' : 'New',
          region: p < points / 2 ? 'North' : 'South',
          isLast: p === points - 1,
          series: `Series ${s + 1}`,
          point: true,
          category: `Category ${p + 1}`,
          datetime: Date.UTC(2026, 0, p + 1),
          target: 90,
          annotation: p === points - 1 ? `Series ${s + 1}` : undefined,
        };
      })
    ).flat();
  }, [seed, points, series, nulls, profile.positive]);
  const target =
    data.find((datum) => datum.value !== null && datum.value !== 0) ?? data.find((datum) => datum.value !== null);
  targetId.current = target?.id ?? '';
  const highlightBy = profile.highlightBy ?? 'series';
  const highlight =
    highlightBy === 'item' ? { highlightedItem: [target?.id ?? ''] } : { highlightedSeries: target?.series };
  const controlledHighlight = highlightBy === 'none' ? null : highlight;
  return (
    <div
      ref={fixture}
      style={{ padding: STAGE_MARGIN, width: 'max-content' }}
      data-testid="visual-fixture"
      data-ready="false"
      data-input={JSON.stringify({
        ...args,
        data,
        controlledHighlight,
        hover: profile.hover ?? { x: 0.5, y: 0.5 },
      })}
      data-highlighted={String(highlighted)}
    >
      <div style={{ width }}>
        {fontsReady && (
          <Chart
            data={data}
            width={width}
            height={height}
            renderer={renderer}
            animations={false}
            idKey="id"
            {...(highlighted && controlledHighlight ? controlledHighlight : {})}
            onVegaViewReady={ready}
          >
            {visualMarks[kind]({ variant })}
          </Chart>
        )}
      </div>
    </div>
  );
};

export const Default = VisualTestsStory.bind({});
Default.argTypes = { variant: { control: 'text' } };
Default.args = {
  seed: 42,
  points: 5,
  series: 3,
  size: 'M',
  width: 600,
  height: 360,
  nulls: false,
  kind: 'line',
  renderer: 'svg',
};
