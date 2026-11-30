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
import { View, expressionFunction, parse } from 'vega';

import { buildSpec } from '../chartSpecBuilder.js';
import { getExpressionFunctions } from '../expressionFunctions/index.js';

test.each(['top', 'right'] as const)('wraps %s legend labels without changing series data', async (position) => {
  Object.entries(getExpressionFunctions('en-US')).forEach(([name, fn]) => expressionFunction(name, fn));
  expressionFunction('rscContainerWidth', (width: number) => width);
  const rows = [
    { series: 'Search visits from partner campaigns', value: 10, day: 1 },
    { series: 'Email visits from partner campaigns', value: 20, day: 1 },
  ];
  for (const labelWrap of [undefined, 3]) {
    const spec = buildSpec({
      data: rows,
      animations: false,
      marks: [{ markType: 'line', dimension: 'day', color: 'series', scaleType: 'point' }],
      legends: [{ position, labelLimit: 12, labelWrap }],
    });
    const view = new View(parse(spec), { renderer: 'none' }).insert('table', rows);
    try {
      await view.width(400).height(240).runAsync();
      const svg = new DOMParser().parseFromString(await view.toSVG(), 'image/svg+xml');
      const labels = svg.querySelectorAll('g.role-legend-label text');
      expect(labels).toHaveLength(rows.length);
      labels.forEach((label) => {
        expect(label.querySelectorAll('tspan')).toHaveLength(labelWrap ?? 0);
      });
      expect(view.data('table')).toHaveLength(rows.length);
      expect(await view.toSVG()).not.toMatch(/NaN|undefined/);
    } finally {
      view.finalize();
    }
  }
});
