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
import { S2_DESIGN_TOKENS } from '@spectrum-charts/core-s2/tokens';

import { DESIGN_TOKEN_CATEGORIES } from './designTokens';
import { getDesignTokenCategory } from './utils';

describe('DESIGN_TOKEN_CATEGORIES', () => {
  it('has one category per core-s2 token group', () => {
    expect(DESIGN_TOKEN_CATEGORIES).toHaveLength(Object.keys(S2_DESIGN_TOKENS).length);
  });

  it('has a unique id, title, description, and non-empty tokens for every category', () => {
    const ids = new Set<string>();
    for (const category of DESIGN_TOKEN_CATEGORIES) {
      expect(ids.has(category.id)).toBe(false);
      ids.add(category.id);

      expect(category.title.length).toBeGreaterThan(0);
      expect(category.description.length).toBeGreaterThan(0);
      expect(Object.keys(category.tokens).length).toBeGreaterThan(0);
    }
  });

  it('serves core-s2 token values without copying them', () => {
    expect(getDesignTokenCategory(DESIGN_TOKEN_CATEGORIES, 'title').tokens).toBe(S2_DESIGN_TOKENS.title);
  });

  it('adds the color scales and categorical palettes to the colors category', () => {
    const { tokens } = getDesignTokenCategory(DESIGN_TOKEN_CATEGORIES, 'colors');
    expect(tokens.roles).toBe(S2_DESIGN_TOKENS.color);
    expect(tokens.scales).toHaveProperty('light.gray-800');
    expect(tokens.scales).toHaveProperty('dark.gray-800');
    expect(tokens.categorical).toHaveProperty('s2Categorical6');
  });
});

describe('getDesignTokenCategory', () => {
  it('throws when category not found', () => {
    expect(() => getDesignTokenCategory(DESIGN_TOKEN_CATEGORIES, 'nonexistent')).toThrow(
      'Design token category not found for id=nonexistent'
    );
  });
});
