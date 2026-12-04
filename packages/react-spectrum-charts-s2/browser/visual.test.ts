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
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

import { fixedCases } from '../src/dev/VisualTests/visualCases.js';
import { STAGE_MARGIN } from '../src/dev/VisualTests/visualSizes.js';

const storyId = 'react-spectrum-charts-2-lab-visual-tests--default';
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
// VISUAL_CHARTS limits the run to a comma-separated list of chart kinds; unset or 'all' runs every chart
const charts = process.env.VISUAL_CHARTS?.split(',').filter(Boolean);
const cases = fixedCases().filter(({ kind }) => !charts || charts.includes('all') || charts.includes(kind));

type Box = { x: number; y: number; width: number; height: number };

/** Draws baseline | new | diff side by side with each changed region boxed, and returns the boxes. */
const writeComparison = async (page: Page, images: Record<string, string>, file: string) => {
  const sources: Record<string, string> = {};
  for (const [kind, image] of Object.entries(images)) {
    sources[kind] = `data:image/png;base64,${(await readFile(image)).toString('base64')}`;
  }
  const { boxes, png } = await page.evaluate(async (sources) => {
    const panels = [
      ['expected', 'baseline'],
      ['actual', 'new'],
      ['diff', 'diff'],
    ].filter(([kind]) => sources[kind]);
    const images = await Promise.all(
      panels.map(
        ([kind]) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = reject;
            image.src = sources[kind];
          })
      )
    );
    const boxes: Box[] = [];
    const diff = images[panels.findIndex(([kind]) => kind === 'diff')];
    if (diff) {
      const scratch = document.createElement('canvas');
      Object.assign(scratch, { width: diff.width, height: diff.height });
      const context = scratch.getContext('2d') as CanvasRenderingContext2D;
      context.drawImage(diff, 0, 0);
      const { data } = context.getImageData(0, 0, diff.width, diff.height);
      // group changed pixels into grid cells, then box each connected group of cells
      const cell = 16;
      const cells = new Map<string, [number, number, number, number]>();
      for (let i = 0; i < data.length; i += 4) {
        // Playwright paints differing pixels pure red over a faded grayscale baseline
        if (data[i] < 200 || data[i + 1] > 80 || data[i + 2] > 80) continue;
        const x = (i / 4) % diff.width;
        const y = Math.floor(i / 4 / diff.width);
        const key = `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
        const [left, top, right, bottom] = cells.get(key) ?? [x, y, x, y];
        cells.set(key, [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)]);
      }
      const seen = new Set<string>();
      for (const start of cells.keys()) {
        if (seen.has(start)) continue;
        seen.add(start);
        let [left, top, right, bottom] = [Infinity, Infinity, -1, -1];
        for (const queue = [start]; queue.length; ) {
          const key = queue.pop() as string;
          const [l, t, r, b] = cells.get(key) as [number, number, number, number];
          [left, top, right, bottom] = [Math.min(left, l), Math.min(top, t), Math.max(right, r), Math.max(bottom, b)];
          const [cx, cy] = key.split(',').map(Number);
          for (const dx of [-1, 0, 1]) {
            for (const dy of [-1, 0, 1]) {
              const next = `${cx + dx},${cy + dy}`;
              if (cells.has(next) && !seen.has(next)) {
                seen.add(next);
                queue.push(next);
              }
            }
          }
        }
        boxes.push({ x: left, y: top, width: right - left + 1, height: bottom - top + 1 });
      }
    }
    const [gap, label, pad] = [16, 28, 6];
    const canvas = document.createElement('canvas');
    canvas.width = images.reduce((sum, image) => sum + image.width + gap, gap);
    canvas.height = Math.max(...images.map((image) => image.height)) + label + gap;
    const context = canvas.getContext('2d') as CanvasRenderingContext2D;
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = 'bold 16px sans-serif';
    let x = gap;
    images.forEach((image, index) => {
      context.fillStyle = 'black';
      context.fillText(panels[index][1], x, 20);
      context.drawImage(image, x, label);
      context.strokeStyle = '#888';
      context.lineWidth = 1;
      context.strokeRect(x - 0.5, label - 0.5, image.width + 1, image.height + 1);
      context.strokeStyle = '#0050ff';
      context.lineWidth = 2;
      for (const box of boxes) {
        context.strokeRect(x + box.x - pad, label + box.y - pad, box.width + 2 * pad, box.height + 2 * pad);
      }
      x += image.width + gap;
    });
    return { boxes, png: canvas.toDataURL('image/png') };
  }, sources);
  await writeFile(file, Buffer.from(png.split(',')[1], 'base64'));
  return boxes;
};

test.describe('pixel comparison', () => {
  for (const renderer of ['svg', 'canvas']) {
    for (const { name, ...config } of cases) {
      test(`${renderer} ${name}`, async ({ page, browser }, testInfo) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });
        const args = { ...config, renderer };
        const serialized = Object.entries(args)
          .filter(([, value]) => value !== undefined)
          .map(([key, value]) => `${key}:${value}`)
          .join(';');
        const missing: string[] = [];
        const failures: { state: string; images: Record<string, string> }[] = [];
        let chartBox: Box | undefined;
        const fixture = page.getByTestId('visual-fixture');
        const capture = async (state: string) => {
          await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          );
          const buffer = await page.screenshot({ animations: 'disabled' });
          const snapshot = [renderer, config.kind, name, `${state}.png`];
          const recording = ['all', 'changed'].includes(testInfo.config.updateSnapshots);
          if (!recording && !existsSync(testInfo.snapshotPath(...snapshot))) missing.push(state);
          const attached = testInfo.attachments.length;
          try {
            // on a mismatch Playwright attaches the expected, actual and diff images
            expect(buffer).toMatchSnapshot(snapshot);
          } catch {
            if (missing.includes(state)) return;
            const images: Record<string, string> = {};
            for (const { name: attachment, path: image } of testInfo.attachments.slice(attached)) {
              const kind = attachment.match(/-(expected|actual|diff)\.png$/)?.[1];
              if (kind && image) images[kind] = image;
            }
            failures.push({ state, images });
          }
        };
        try {
          // screenshots are the whole page: the chart plus a margin for tooltips and overflow
          await page.setViewportSize({
            width: config.width + 2 * STAGE_MARGIN,
            height: config.height + 2 * STAGE_MARGIN,
          });
          await page.goto(`/iframe.html?id=${storyId}&viewMode=story&args=${encodeURIComponent(serialized)}`);
          await expect(fixture).toHaveAttribute('data-ready', 'true');
          await page.evaluate(async () => {
            const fonts = await document.fonts.load('12px adobe-clean');
            if (!fonts.length) throw new Error('The Storybook adobe-clean font is unavailable');
            await document.fonts.ready;
          });
          const input: { hover: { x: number; y: number }; controlledHighlight: Record<string, unknown> | null } =
            JSON.parse((await fixture.getAttribute('data-input')) ?? 'null');
          if (!input) throw new Error('Chart fixture did not provide its test input');
          // the chart's rendered box in page pixels; story decorators may offset it from the stage margin
          const chart = await fixture.evaluate((element) => {
            const { x, y, width, height } = (element.firstElementChild ?? element).getBoundingClientRect();
            return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
          });
          chartBox = chart;
          await page.setViewportSize({
            width: chart.x + chart.width + STAGE_MARGIN,
            height: chart.y + chart.height + STAGE_MARGIN,
          });
          const box = await fixture.boundingBox();
          if (!box) throw new Error('Chart fixture has no layout');
          const markPoint = await fixture.evaluate(
            (element) => (element as { markPoint?: () => { x: number; y: number } | null }).markPoint?.() ?? null
          );
          const pointer = markPoint
            ? { x: box.x + markPoint.x, y: box.y + markPoint.y }
            : { x: chart.x + chart.width * input.hover.x, y: chart.y + chart.height * input.hover.y };
          await page.mouse.move(pointer.x, pointer.y);
          // grow the page until the tooltip fits below-right of the pointer, as it would on a roomy page
          const tooltip = await page
            .locator('#vg-tooltip-element.visible')
            .boundingBox({ timeout: 1000 })
            .catch(() => null);
          const viewport = page.viewportSize();
          if (tooltip && viewport) {
            await page.setViewportSize({
              width: Math.max(viewport.width, Math.ceil(pointer.x + tooltip.width + 24)),
              height: Math.max(viewport.height, Math.ceil(pointer.y + tooltip.height + 24)),
            });
          }
          await page.mouse.move(0, 0);
          await capture('initial');
          await page.mouse.move(pointer.x, pointer.y);
          await capture('hover');
          await page.mouse.move(0, 0);
          await capture('leave');
          const point = await fixture.evaluate(
            (element) => (element as { legendPoint?: () => { x: number; y: number } | null }).legendPoint?.() ?? null
          );
          if (point) {
            await page.mouse.move(box.x + point.x, box.y + point.y);
            await capture('legendHover');
            await page.mouse.move(0, 0);
          }
          if (input.controlledHighlight) {
            await page.evaluate(
              ({ storyId }) => {
                (
                  window as unknown as {
                    __STORYBOOK_ADDONS_CHANNEL__: { emit: (event: string, payload: unknown) => void };
                  }
                ).__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', { storyId, updatedArgs: { highlighted: true } });
              },
              { storyId }
            );
            await expect(fixture).toHaveAttribute('data-highlighted', 'true');
            await capture('highlight');
          }
        } finally {
          if (failures.length || missing.length) {
            const differences: { state: string; image: string; boxes: Box[] }[] = [];
            for (const { state, images } of failures) {
              // unique file names, since the PR comment uploads each image as its own artifact
              const image = testInfo.outputPath(`${basename(testInfo.outputDir)}-${state}-compare.png`);
              differences.push({ state, image, boxes: await writeComparison(page, images, image) });
              await testInfo.attach(`${state}-compare`, { path: image, contentType: 'image/png' });
            }
            const metadata = {
              case: testInfo.title,
              revision,
              browser: browser.version(),
              platform: process.platform,
              chartBox,
              errors,
              differences,
              missing,
            };
            await writeFile(testInfo.outputPath('case.json'), JSON.stringify(metadata, null, 2));
          }
        }
        const mismatched = failures.map(({ state }) => state);
        expect({ mismatched, missing }, 'states that differ from or lack a baseline').toEqual({
          mismatched: [],
          missing: [],
        });
      });
    }
  }
});
