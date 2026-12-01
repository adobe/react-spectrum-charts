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
import { Page, expect, test } from '@playwright/test';

const STORY = 'react-spectrum-charts-2-line-coverage-inspect--adaptive-interaction';
const interpolations = [
  'linear',
  'monotone',
  'natural',
  'basis',
  'cardinal',
  'catmull-rom',
  'step',
  'step-before',
  'step-after',
] as const;

const openStory = async (page: Page, renderer: string, interpolate: string) => {
  await page.goto(`/iframe.html?id=${STORY}&viewMode=story&args=renderer:${renderer};interpolate:${interpolate}`);
  await expect(page.getByTestId('adaptive-status')).toBeAttached();
  await expect(page.locator('.vega-embed canvas, .vega-embed svg').first()).toBeVisible();
  await page.evaluate(() => document.fonts.load('12px adobe-clean'));
  await page.evaluate(() => document.fonts.ready);
};

/** Measures the actual rendered curve between its first two dates. */
const measure = async (page: Page, fraction = 0.175) =>
  page
    .locator('g.line0 > path')
    .first()
    .evaluate((element: SVGPathElement, fraction: number) => {
      const matrix = element.getScreenCTM();
      if (!matrix) throw new Error('Expected rendered curve coordinates.');
      const at = (length: number) => {
        const point = element.getPointAtLength(length);
        return new DOMPoint(point.x, point.y).matrixTransform(matrix);
      };
      const start = at(0);
      const end = at(element.getTotalLength());
      const targetX = start.x + (end.x - start.x) * fraction;
      let low = 0;
      let high = element.getTotalLength();
      for (let i = 0; i < 30; i++) {
        const middle = (low + high) / 2;
        if (at(middle).x < targetX) low = middle;
        else high = middle;
      }
      const length = (low + high) / 2;
      const point = at(length);
      const before = at(length - 0.1);
      const after = at(length + 0.1);
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      const distance = Math.hypot(dx, dy);
      const offset = (pixels: number) => ({
        x: point.x - (dy / distance) * pixels,
        y: point.y + (dx / distance) * pixels,
      });
      return {
        curve: { x: point.x, y: point.y },
        near: offset(3),
        far: offset(5),
      };
    }, fraction);

for (const interpolate of interpolations) {
  for (const renderer of ['svg', 'canvas'] as const) {
    test(`${renderer}: ${interpolate} uses native full-curve targets and date backgrounds`, async ({
      page,
      browser,
    }) => {
      const svg = await browser.newPage();
      await openStory(svg, 'svg', interpolate);
      const targets = await measure(svg);
      const previousDate = await measure(svg, 0.075);
      await svg.close();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await openStory(page, renderer, interpolate);
      await page.mouse.move(targets.curve.x, targets.curve.y);
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-hover', '0-1:item');
      await expect(page.getByTestId('adaptive-inspect')).toHaveText('0-1:item');
      await page.mouse.move(targets.near.x, targets.near.y);
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-hover', '0-1:item');
      await page.mouse.click(targets.near.x, targets.near.y);
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-click', '0-1:item');
      await page.mouse.click(targets.near.x, targets.near.y, { button: 'right' });
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-context', '0-1:item');
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-history', '["over:0-1"]');
      await page.mouse.move(previousDate.curve.x, previousDate.curve.y);
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-hover', '0-0:item');
      await expect(page.getByTestId('adaptive-inspect')).toHaveText('0-0:item');
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute(
        'data-history',
        '["over:0-1","out:0-1","over:0-0"]'
      );
      await page.mouse.move(targets.far.x, targets.far.y);
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-hover', /^\d-1:dimension$/);
      await expect(page.getByTestId('adaptive-inspect')).toHaveText(/^\d-1:dimension$/);
      await page.mouse.move(1, 1);
      await expect(page.getByTestId('adaptive-status')).toHaveAttribute('data-hover', '');
      expect(errors).toEqual([]);
    });
  }
}
