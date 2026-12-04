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
import {
  computeTextCentres,
  greedyLayout,
  intersectionAreaPath,
  normalizeSolution,
  scaleSolution,
  venn,
} from '@upsetjs/venn.js';

export type VennArea = {
  sets: string[];
  size: number;
};

export type VennLayoutOptions = {
  orientation: number;
  width: number;
  height: number;
  padding: number;
  setIdDelimiter: string;
};

export type VennCircle = {
  set_id: string;
  x: number;
  y: number;
  size: number;
  textX: number;
  textY: number;
};

export type VennIntersection = {
  set_id: string;
  sets: string[];
  path: string;
  textX: number | undefined;
  textY: number | undefined;
  size: number;
};

type TextCentre = { x: number; y: number; disjoint?: boolean };

/**
 * Lays out an area-proportional venn diagram and returns its circles and intersections.
 * @param data
 * @param options
 * @returns circles and intersections in chart coordinates
 */
export const getVennLayout = (
  data: VennArea[],
  { orientation, width, height, padding, setIdDelimiter }: VennLayoutOptions
): { circles: VennCircle[]; intersections: VennIntersection[] } => {
  const areas = data.filter((area) => area.size !== 0 && area.sets.length > 0);
  if (areas.length === 0) return { circles: [], intersections: [] };

  let solution = venn(areas, { initialLayout: greedyLayout });
  const setIds = Object.keys(solution);
  // keep the input order when orienting so layouts stay stable
  if (orientation !== Math.PI / 2) solution = normalizeSolution(solution, orientation, () => 0);
  solution = scaleSolution(solution, width, height, padding);

  const textCentres: Record<string, TextCentre> = computeTextCentres(solution, areas);
  const intersections = areas
    .filter((area) => area.sets.length > 1)
    .map((area) => {
      const { x, y, disjoint } = textCentres[area.sets.join(',')];
      return {
        set_id: area.sets.join(setIdDelimiter),
        sets: area.sets,
        path: intersectionAreaPath(area.sets.map((set) => solution[set])),
        textX: disjoint ? undefined : x,
        textY: disjoint ? undefined : y,
        size: area.size,
      };
    });

  return {
    circles: setIds.map((setid) => ({
      set_id: setid,
      x: solution[setid].x,
      y: solution[setid].y,
      size: Math.pow(solution[setid].radius * 2, 2),
      textX: textCentres[setid].x,
      textY: textCentres[setid].y,
    })),
    intersections,
  };
};
