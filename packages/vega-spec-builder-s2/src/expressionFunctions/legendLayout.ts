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
import { DEFAULT_FONT_SIZE } from '@spectrum-charts/core-s2/constants';

import { getLabelWidth, truncateText } from './textMeasurement.js';

const measure = (text: string) => getLabelWidth(text, 'normal', DEFAULT_FONT_SIZE);

/** Wraps labels using the same greedy word packing as the chart-internal legend. */
export function wrapLabelText(text: string, maxWidth: number, maxLines: number): string[] {
  const fitLine = (line: string) =>
    measure(line) <= maxWidth ? line : truncateText(line, maxWidth, 'normal', DEFAULT_FONT_SIZE);
  const words = text.split(/\s+/).filter(Boolean);
  const limit = Math.max(1, Math.floor(maxLines));
  if (limit <= 1 || !words.length) return [fitLine(text)];
  const lines: string[] = [];
  let current = '';
  let index = 0;
  while (index < words.length && lines.length < limit - 1) {
    const candidate = current ? `${current} ${words[index]}` : words[index];
    if (!current || measure(candidate) <= maxWidth) {
      current = candidate;
      index++;
    } else {
      lines.push(fitLine(current));
      current = '';
    }
  }
  lines.push(fitLine([current, ...words.slice(index)].filter(Boolean).join(' ')));
  return lines;
}
