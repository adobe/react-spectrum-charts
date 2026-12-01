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
import * as vega from 'vega';
import type { SceneGroup, SceneItem } from 'vega';

/** Resolves the nearest eligible point using Vega's area-tooltip resolver. */
export function getLineHoverPoint(group: SceneGroup, x: number): SceneItem | null {
  const points = group.items.find((scene) => scene.role === 'rsc-line-hover-points')?.items;
  if (!points?.length) return null;
  // These scenegraph exports are public Vega APIs but are absent from vega-typings.
  const registry: unknown = Reflect.get(vega, 'Marks');
  const area: unknown = registry && typeof registry === 'object' ? Reflect.get(registry, 'area') : undefined;
  const tip: unknown = area && typeof area === 'object' ? Reflect.get(area, 'tip') : undefined;
  if (typeof tip !== 'function') throw new Error('Line hover requires the Vega area-tooltip resolver.');
  const point: unknown = tip(points, [x, 0]);
  return points.find((item) => item === point) ?? null;
}

export function getLineHoverDatum(group: SceneGroup, x: number): object | null {
  const point = getLineHoverPoint(group, x);
  return point?.datum ?? null;
}
