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
import { expect, test } from '@playwright/test';

const STORY = 'react-spectrum-charts-2-line-regressions-direct-label--custom-text-truncation';

for (const position of ['start', 'end'] as const) {
  test(`custom ${position} labels and halos fit the endpoint-to-edge space`, async ({ page }) => {
    await page.goto(`/iframe.html?id=${STORY}&viewMode=story&args=position:${position}`);
    const labels = page.locator('.line0DirectLabel0 text');
    await expect(labels).toHaveCount(2);
    await page.evaluate(() => document.fonts.ready);
    const label = labels.filter({ hasText: /^North/ });
    await expect(label).toHaveText(/\u2026$/);
    const width = await label.evaluate((element: SVGGraphicsElement) => element.getBBox().width);
    const endpoints = await page.locator('g.line0 > path').evaluateAll((paths: SVGPathElement[], position) => {
      return paths.map((path) => {
        const matrix = path.getScreenCTM();
        if (!matrix) throw new Error('Expected rendered line coordinates.');
        const point = path.getPointAtLength(position === 'start' ? 0 : path.getTotalLength());
        return new DOMPoint(point.x, point.y).matrixTransform(matrix).x;
      });
    }, position);
    expect(endpoints).toHaveLength(2);
    const limit = Math.abs(endpoints[0] - endpoints[1]);
    expect(limit).toBeGreaterThan(0);
    expect(width).toBeGreaterThan(0);
    expect(width).toBeLessThanOrEqual(limit + 0.5);
    const text = await label.textContent();
    if (!text) throw new Error('Expected a rendered custom label.');
    for (const name of ['line0DirectLabel0_bg', 'line0DirectLabel0_fg', 'line0DirectLabel0_bg_fg']) {
      await expect(page.locator(`.${name} text`).filter({ hasText: /^North/ })).toHaveText(text);
    }
  });
}
