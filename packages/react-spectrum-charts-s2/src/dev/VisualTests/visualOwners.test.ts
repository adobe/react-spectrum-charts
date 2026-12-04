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
import { selectCharts } from './visualOwners.js';

const rsc = 'packages/react-spectrum-charts-s2/src';
const sb = 'packages/vega-spec-builder-s2/src';

describe('selectCharts()', () => {
  test('maps mark files to their charts, merged and sorted', () => {
    expect(selectCharts([`${sb}/line/lineMarkUtils.ts`, `${rsc}/components/Bar/Bar.tsx`])).toEqual([
      'bar',
      'combo',
      'line',
    ]);
    expect(selectCharts([`${rsc}/lab/components/ScatterAnnotation/ScatterAnnotation.tsx`])).toEqual(['scatter']);
    expect(selectCharts([`${rsc}/rscToSbAdapter/donutAdapter.ts`])).toEqual(['donut']);
    expect(selectCharts([`${rsc}/dev/VisualTests/charts/line/marks.tsx`])).toEqual(['line']);
  });

  test('runs every chart for shared or unknown S2 files', () => {
    expect(selectCharts([`${sb}/axis/axisUtils.ts`])).toBe('all');
    expect(selectCharts([`${rsc}/Chart.tsx`])).toBe('all');
    expect(selectCharts(['packages/core-s2/src/tokens/index.ts'])).toBe('all');
    expect(selectCharts(['yarn.lock', `${sb}/line/lineMarkUtils.ts`])).toBe('all');
  });

  test('runs nothing for files that cannot change an S2 render', () => {
    expect(
      selectCharts([
        'packages/vega-spec-builder/src/line/lineMarkUtils.ts',
        'packages/docs-s2/docs/line.mdx',
        `${sb}/line/lineMarkUtils.test.ts`,
        `${sb}/venn/vennUtils.ts`,
        `${rsc}/stories/Line/Line.story.tsx`,
      ])
    ).toEqual([]);
  });
});
