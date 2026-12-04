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
import { expressionFunctions as s1 } from '../../../vega-spec-builder/src/expressionFunctions/expressionFunctions.js';
import { getLegendColumnLayout, getLegendColumnLayoutForPage, getLegendPages, wrapLabelText } from './legendLayout.js';
import { getLabelWidth } from './textMeasurement.js';

const labelDatum = (entryKey: string, displayLabel: string) => ({
  entryKey,
  displayLabel,
  labelWidth: getLabelWidth(displayLabel, 'normal', 14),
});

test('wraps a preferred column only when its words fit within the allowed line count', () => {
  const items = [labelDatum('a', 'Alpha Beta Gamma')];
  const width = getLabelWidth('Alpha Beta', 'normal', 14) + 22;
  expect(getLegendColumnLayout(items, width, [1], 2)).toEqual({
    columns: 1,
    labelLimit: 0,
    wrapWidth: width - 22,
  });
  expect(getLegendColumnLayout(items, width, [1])).toEqual({
    columns: 1,
    labelLimit: width - 22,
    wrapWidth: 0,
  });
});

test('falls back to the last column count when a word cannot fit or too many lines are needed', () => {
  for (const displayLabel of ['OneUnbrokenLabelThatExceedsTheColumnWidth', 'Alpha Beta Gamma Delta']) {
    const items = [labelDatum('a', displayLabel)];
    expect(getLegendColumnLayout(items, 32, [2, 1], 2)).toEqual({
      columns: 1,
      labelLimit: 0,
      wrapWidth: 10,
    });
  }
});

test('plans empty datasets and missing column preferences without dropping entries', () => {
  const items = ['Alpha', 'Beta', 'Gamma'].map((label, index) => labelDatum(String(index), label));
  expect(getLegendColumnLayout(items, 100, [])).toEqual({ columns: 1, labelLimit: 0, wrapWidth: 0 });
  expect(getLegendColumnLayout([], 100, [2, 1])).toEqual({ columns: 2, labelLimit: 0, wrapWidth: 0 });
  expect(getLegendPages([], 100, [2], 2)).toEqual([]);
  expect(getLegendPages(items, 100, [], 0)).toEqual([
    { columns: 1, start: 0, end: 0 },
    { columns: 1, start: 1, end: 1 },
    { columns: 1, start: 2, end: 2 },
  ]);
  expect(getLegendPages(items, 1, [2], 1)).toEqual([
    { columns: 2, start: 0, end: 1 },
    { columns: 2, start: 2, end: 2 },
  ]);
});

test('uses the last page plan for unmatched entries and safely handles incomplete page inputs', () => {
  const items = [labelDatum('a', 'Alpha'), labelDatum('b', 'Beta')];
  const pages = [{ columns: 1, start: 0, end: 1 }];
  const empty = { columns: 1, labelLimit: 0, wrapWidth: 0 };
  expect(getLegendColumnLayoutForPage([], items, pages, [1], 100)).toEqual(empty);
  expect(getLegendColumnLayoutForPage(items, items, [], [1], 100)).toEqual(empty);
  expect(getLegendColumnLayoutForPage(items, items, pages, [], 100)).toEqual(empty);
  expect(getLegendColumnLayoutForPage([labelDatum('missing', 'Gamma')], items, pages, [1], 100)).toEqual({
    columns: 1,
    labelLimit: 78,
    wrapWidth: 0,
  });
  expect(getLegendColumnLayoutForPage(items, items, pages, [1], 23)).toEqual({
    columns: 1,
    labelLimit: 1,
    wrapWidth: 0,
  });
});

test.each([140, 200, 420, 800])('matches S1 page boundaries and rendered columns at %ipx', (width) => {
  const items = Array.from({ length: 25 }, (_, index) => {
    const displayLabel =
      index === 11 ? 'International marketing campaigns and paid search revenue' : `Category ${index}`;
    return {
      entryKey: String(index),
      legendIndex: index + 1,
      displayLabel,
      labelWidth: s1.getLabelWidth(displayLabel, 'normal', 14),
    };
  });
  const pages = getLegendPages(items, width, [5, 3], 2, 3);
  expect(pages).toEqual(s1.getLegendPages(items, width, [5, 3], 2, 3));
  expect(getLegendColumnLayout(items, width, [5, 3], 3)).toEqual(s1.getLegendColumnLayout(items, width, [5, 3], 3));
  for (const page of pages) {
    const visible = items.slice(page.start, page.end + 1);
    expect(getLegendColumnLayoutForPage(visible, items, pages, [5, 3], width, 3)).toEqual(
      s1.getLegendColumnLayoutForPage(visible, items, pages, [5, 3], width, 3)
    );
    expect(visible.length).toBeLessThanOrEqual(page.columns * 2);
  }
});

test.each(['Revenue from paid search and marketing campaigns', 'OneUnbrokenLabelThatExceedsTheColumnWidth'])(
  'matches S1 three-line wrapping and truncation for %s',
  (label) => {
    for (const width of [12, 30, 80])
      expect(wrapLabelText(label, width, 3)).toEqual(s1.wrapLabelText(label, width, 3, 'normal', 14));
  }
);
