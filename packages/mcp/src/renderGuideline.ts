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

export type ColorScales = Record<'light' | 'dark', Record<string, string>>;

/** Matches `{{group.path}}`, `{{group.path:XS,S,M}}`, `{{group.path|px}}`, and `{{scale.gray-800}}`. */
const PLACEHOLDER = /\{\{\s*([\w.-]+)(?::([\w,]+))?(?:\|([^}\s]+))?\s*\}\}/g;

const SCALE_PREFIX = 'scale.';

const renderColor = (token: string, colors: ColorScales): string =>
  `\`${token}\` (light \`${colors.light[token]}\`, dark \`${colors.dark[token]}\`)`;

const renderScalar = (value: unknown, colors: ColorScales, unit = ''): string => {
  if (typeof value === 'string') {
    return value in colors.light ? renderColor(value, colors) : `\`${value}\``;
  }
  if (typeof value === 'number') return `${value}${unit}`;
  throw new Error(`Unsupported token value: ${JSON.stringify(value)}`);
};

const renderValue = (placeholder: string, value: unknown, colors: ColorScales, labels?: string[], unit?: string): string => {
  if (Array.isArray(value)) {
    if (labels && labels.length !== value.length) {
      throw new Error(`${placeholder}: ${labels.length} labels for ${value.length} values`);
    }
    return value
      .map((item, i) => {
        const rendered = renderScalar(item, colors, unit);
        return labels ? `${labels[i]} ${rendered}` : rendered;
      })
      .join(', ');
  }
  if (labels) throw new Error(`${placeholder}: labels are only allowed on arrays`);
  if (value !== null && typeof value === 'object') {
    return Object.entries(value)
      .map(([key, item]) => `${key} ${renderScalar(item, colors, unit)}`)
      .join(', ');
  }
  return renderScalar(value, colors, unit);
};

const lookup = (tokens: Record<string, unknown>, tokenPath: string): unknown =>
  tokenPath.split('.').reduce<unknown>((node, key) => {
    if (node === null || typeof node !== 'object' || !(key in node)) return undefined;
    return (node as Record<string, unknown>)[key];
  }, tokens);

/**
 * Replaces token placeholders in a guideline with the token values; throws on an unknown token.
 * @param source guideline markdown with placeholders
 * @param tokens S2_DESIGN_TOKENS
 * @param colors Spectrum 2 color scales
 * @returns markdown with values filled in
 */
export const renderGuideline = (source: string, tokens: Record<string, unknown>, colors: ColorScales): string => {
  const rawTokenName = /\bS2_[A-Z_]+_TOKENS\b/.exec(source);
  if (rawTokenName) throw new Error(`Use a {{placeholder}} instead of ${rawTokenName[0]}`);
  return source.replace(PLACEHOLDER, (placeholder, tokenPath: string, labelList?: string, unit?: string) => {
    if (tokenPath.startsWith(SCALE_PREFIX)) {
      const color = tokenPath.slice(SCALE_PREFIX.length);
      if (!(color in colors.light)) throw new Error(`Unknown color token: ${placeholder}`);
      return renderColor(color, colors);
    }
    const value = lookup(tokens, tokenPath);
    if (value === undefined) throw new Error(`Unknown design token: ${placeholder}`);
    return renderValue(placeholder, value, colors, labelList?.split(','), unit);
  });
};
