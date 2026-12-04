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
import fs from 'node:fs';
import path from 'node:path';

import { S2_DESIGN_TOKENS, spectrum2Colors } from '@spectrum-charts/core-s2/tokens';

import { renderGuideline } from './renderGuideline';

const colors = { light: { 'gray-800': '#292929' }, dark: { 'gray-800': '#DBDBDB' } };
const tokens = {
  legend: { rowPadding: 8, layout: { offset: 24, margin: 48 } },
  donut: { ringWidths: [16, 18], fontWeight: 'bold' },
  color: { text: 'gray-800' },
};

describe('renderGuideline', () => {
  test('fills scalar, object, labeled array, and unit placeholders', () => {
    expect(
      renderGuideline(
        'Rows {{legend.rowPadding|px}}; {{legend.layout|px}}; {{donut.ringWidths:S,M|px}}; {{donut.fontWeight}}.',
        tokens,
        colors
      )
    ).toBe('Rows 8px; offset 24px, margin 48px; S 16px, M 18px; `bold`.');
  });

  test('resolves color tokens and color scale names to light and dark values', () => {
    const expected = '`gray-800` (light `#292929`, dark `#DBDBDB`)';
    expect(renderGuideline('{{color.text}} / {{scale.gray-800}}', tokens, colors)).toBe(`${expected} / ${expected}`);
  });

  test('throws on unknown tokens, mismatched labels, and raw token names', () => {
    expect(() => renderGuideline('{{legend.missing}}', tokens, colors)).toThrow('Unknown design token');
    expect(() => renderGuideline('{{scale.gray-50}}', tokens, colors)).toThrow('Unknown color token');
    expect(() => renderGuideline('{{donut.ringWidths:S}}', tokens, colors)).toThrow('1 labels for 2 values');
    expect(() => renderGuideline('{{legend.rowPadding:S}}', tokens, colors)).toThrow('only allowed on arrays');
    expect(() => renderGuideline('`S2_LEGEND_TOKENS.rowPadding`', tokens, colors)).toThrow('S2_LEGEND_TOKENS');
  });

  test('every guideline source renders with no placeholders left', () => {
    const dir = path.join(__dirname, '../guidelines');
    for (const file of fs.readdirSync(dir)) {
      const rendered = renderGuideline(fs.readFileSync(path.join(dir, file), 'utf8'), S2_DESIGN_TOKENS, spectrum2Colors);
      expect(rendered).not.toContain('{{');
    }
  });
});
