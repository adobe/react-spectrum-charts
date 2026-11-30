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

/*
 * Adapted from venn-helper 2.3.6 and venn.js (https://github.com/benfred/venn.js),
 * which carry this notice:
 *
 * Copyright (C) 2013 Ben Frederickson
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import { bisect, nelderMead } from './fmin.js';

export type VennArea = {
  sets: string[];
  size: number;
  weight?: number;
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

type Point = { x: number; y: number };
type IntersectionPoint = Point & { parentIndex: number[] };
type Circle = Point & { radius: number };
type LayoutCircle = Circle & { setid: string; size: number; rowid: number };
type Solution = Record<string, LayoutCircle>;
type Arc = { circle: Circle; width: number; p1: Point; p2: Point };
type Range = { min: number; max: number };
type Bounds = { xRange: Range; yRange: Range };
type Cluster = LayoutCircle[] & { size?: number; bounds?: Bounds };
type TextCentre = Point & { disjoint?: boolean };
type SetOverlap = { set: string; size: number; weight: number };

const SMALL = 1e-10;

const distance = (p1: Point, p2: Point) => Math.sqrt((p1.x - p2.x) * (p1.x - p2.x) + (p1.y - p2.y) * (p1.y - p2.y));

/** Area of a circular segment of height `width` in a circle of radius `r`. */
const circleArea = (r: number, width: number) =>
  r * r * Math.acos(1 - width / r) - (r - width) * Math.sqrt(width * (2 * r - width));

const circleOverlap = (r1: number, r2: number, d: number) => {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) * Math.min(r1, r2);
  const w1 = r1 - (d * d - r2 * r2 + r1 * r1) / (2 * d);
  const w2 = r2 - (d * d - r1 * r1 + r2 * r2) / (2 * d);
  return circleArea(r1, w1) + circleArea(r2, w2);
};

const circleCircleIntersection = (p1: Circle, p2: Circle): Point[] => {
  const d = distance(p1, p2);
  const r1 = p1.radius;
  const r2 = p2.radius;
  if (d >= r1 + r2 || d <= Math.abs(r1 - r2)) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(r1 * r1 - a * a);
  const x0 = p1.x + (a * (p2.x - p1.x)) / d;
  const y0 = p1.y + (a * (p2.y - p1.y)) / d;
  const rx = -(p2.y - p1.y) * (h / d);
  const ry = -(p2.x - p1.x) * (h / d);
  return [
    { x: x0 + rx, y: y0 - ry },
    { x: x0 - rx, y: y0 + ry },
  ];
};

const getCenter = (points: Point[]): Point => {
  const center = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  center.x /= points.length;
  center.y /= points.length;
  return center;
};

const containedInCircles = (point: Point, circles: Circle[]) =>
  !circles.some((circle) => circle !== undefined && distance(point, circle) > circle.radius + SMALL);

const getIntersectionPoints = (circles: Circle[]): IntersectionPoint[] => {
  const ret: IntersectionPoint[] = [];
  for (let i = 0; i < circles.length; ++i) {
    for (let j = i + 1; j < circles.length; ++j) {
      if (!circles[i] || !circles[j]) continue;
      for (const p of circleCircleIntersection(circles[i], circles[j])) {
        ret.push({ ...p, parentIndex: [i, j] });
      }
    }
  }
  return ret;
};

const getSmallestArc = (circles: Circle[], p1: IntersectionPoint, p2: IntersectionPoint): Arc | null => {
  const midPoint = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  let arc: Arc | null = null;
  for (const index of p1.parentIndex) {
    if (!p2.parentIndex.includes(index)) continue;
    const circle = circles[index];
    const a1 = Math.atan2(p1.x - circle.x, p1.y - circle.y);
    const a2 = Math.atan2(p2.x - circle.x, p2.y - circle.y);
    let angleDiff = a2 - a1;
    if (angleDiff < 0) angleDiff += 2 * Math.PI;
    const a = a2 - angleDiff / 2;
    let width = distance(midPoint, {
      x: circle.x + circle.radius * Math.sin(a),
      y: circle.y + circle.radius * Math.cos(a),
    });
    if (width > circle.radius * 2) width = circle.radius * 2;
    if (arc === null || arc.width > width) arc = { circle, width, p1, p2 };
  }
  return arc;
};

const getPolygonIntersection = (circles: Circle[], points: IntersectionPoint[]) => {
  const center = getCenter(points);
  const sorted = points
    .map((p) => ({ ...p, angle: Math.atan2(p.x - center.x, p.y - center.y) }))
    .sort((a, b) => b.angle - a.angle);
  const arcs: Arc[] = [];
  let arcArea = 0;
  let polygonArea = 0;
  let p2 = sorted.at(-1) as (typeof sorted)[number];
  for (const p1 of sorted) {
    polygonArea += (p2.x + p1.x) * (p1.y - p2.y);
    const arc = getSmallestArc(circles, p1, p2);
    if (arc !== null) {
      arcs.push(arc);
      arcArea += circleArea(arc.circle.radius, arc.width);
      p2 = p1;
    }
  }
  return { arcs, arcArea, polygonArea };
};

const getContainedIntersection = (circles: Circle[]) => {
  let smallest = circles[0];
  for (let i = 1; i < circles.length; ++i) {
    if (smallest == null || circles[i].radius < smallest.radius) smallest = circles[i];
  }
  const disjoint = circles.some(
    (circle) => circle !== undefined && distance(circle, smallest) > Math.abs(smallest.radius - circle.radius)
  );
  if (disjoint) return { arcs: [], arcArea: 0, polygonArea: 0 };
  return {
    arcs: [
      {
        circle: smallest,
        p1: { x: smallest.x, y: smallest.y + smallest.radius },
        p2: { x: smallest.x - SMALL, y: smallest.y + smallest.radius },
        width: smallest.radius * 2,
      },
    ],
    arcArea: smallest.radius * smallest.radius * Math.PI,
    polygonArea: 0,
  };
};

/** Gets the area and bounding arcs of the intersection of a list of circles. */
const intersectionArea = (circles: Circle[]): { overlap: number; arcs: Arc[] } => {
  const innerPoints = getIntersectionPoints(circles).filter((p) => containedInCircles(p, circles));
  const { arcs, arcArea, polygonArea } =
    innerPoints.length > 1 ? getPolygonIntersection(circles, innerPoints) : getContainedIntersection(circles);
  return { overlap: arcArea + polygonArea / 2, arcs };
};

const distanceFromIntersectArea = (r1: number, r2: number, overlap: number) => {
  if (Math.min(r1, r2) * Math.min(r1, r2) * Math.PI <= overlap + SMALL) {
    return Math.abs(r1 - r2);
  }
  return bisect((d) => circleOverlap(r1, r2, d) - overlap, 0, r1 + r2);
};

const addMissingAreas = (areas: VennArea[]): VennArea[] => {
  const result = areas.slice();
  const singles: string[] = [];
  const pairs: Record<string, boolean> = {};
  for (const area of result) {
    if (area.sets.length == 1) {
      singles.push(area.sets[0]);
    } else if (area.sets.length == 2) {
      const [a, b] = area.sets;
      pairs[`${a},${b}`] = true;
      pairs[`${b},${a}`] = true;
    }
  }
  singles.sort((a, b) => a.toString().localeCompare(b.toString()));
  for (let i = 0; i < singles.length; ++i) {
    for (let j = i + 1; j < singles.length; ++j) {
      const key = `${singles[i]},${singles[j]}`;
      if (!(key in pairs)) result.push({ sets: [singles[i], singles[j]], size: 0 });
    }
  }
  return result;
};

/** Sum of squared differences between the actual and desired overlap of each area. */
const lossFunction = (solution: Solution, areas: VennArea[]) => {
  let output = 0;
  for (const area of areas) {
    if (!area || area.sets.length === 1) continue;
    let overlap: number;
    if (area.sets.length === 2) {
      const left = solution[area.sets[0]];
      const right = solution[area.sets[1]];
      if (left === undefined || right === undefined) continue;
      overlap = circleOverlap(left.radius, right.radius, distance(left, right));
    } else {
      overlap = intersectionArea(area.sets.map((set) => solution[set])).overlap;
    }
    const weight = area.weight ? area.weight : 1;
    output += weight * (overlap - area.size) * (overlap - area.size);
  }
  return output;
};

const getSetOverlaps = (pairAreas: VennArea[], circles: Solution) => {
  const setOverlaps: Record<string, SetOverlap[]> = {};
  for (const set of Object.keys(circles)) setOverlaps[set] = [];
  for (const area of pairAreas) {
    let weight = area.weight ? area.weight : 1;
    const [left, right] = area.sets;
    if (left === undefined || right === undefined) continue;
    const leftCircle = circles[left];
    const rightCircle = circles[right];
    if (!leftCircle.size || !rightCircle.size) continue;
    if (area.size + SMALL >= Math.min(leftCircle.size, rightCircle.size)) weight = 0;
    setOverlaps[left]?.push({ set: right, size: area.size, weight });
    setOverlaps[right]?.push({ set: left, size: area.size, weight });
  }
  return setOverlaps;
};

const getCandidatePoints = (circles: Solution, circle: LayoutCircle, overlaps: SetOverlap[]): Point[] => {
  const points: Point[] = [];
  for (let i = 0; i < overlaps.length; ++i) {
    const p1 = circles[overlaps[i].set];
    const d1 = distanceFromIntersectArea(circle.radius, p1.radius, overlaps[i].size);
    points.push(
      { x: p1.x + d1, y: p1.y },
      { x: p1.x - d1, y: p1.y },
      { y: p1.y + d1, x: p1.x },
      { y: p1.y - d1, x: p1.x }
    );
    for (let j = i + 1; j < overlaps.length; ++j) {
      const p2 = circles[overlaps[j].set];
      const d2 = distanceFromIntersectArea(circle.radius, p2.radius, overlaps[j].size);
      points.push(...circleCircleIntersection({ x: p1.x, y: p1.y, radius: d1 }, { x: p2.x, y: p2.y, radius: d2 }));
    }
  }
  return points;
};

/** Lays out circles one at a time, placing each where it best fits the circles already placed. */
const greedyLayout = (areas: VennArea[]): Solution => {
  const circles: Solution = {};
  for (const area of areas) {
    if (area.sets.length == 1) {
      const set = area.sets[0];
      circles[set] = {
        x: 1e10,
        y: 1e10,
        rowid: Object.keys(circles).length,
        size: area.size,
        setid: set,
        radius: Math.sqrt(area.size / Math.PI),
      };
    }
  }
  const pairAreas = areas.filter((area) => area.sets.length == 2);
  const setOverlaps = getSetOverlaps(pairAreas, circles);

  const mostOverlapped = Object.keys(setOverlaps)
    .map((set) => ({ set, size: setOverlaps[set].reduce((sum, overlap) => sum + overlap.size * overlap.weight, 0) }))
    .sort((a, b) => b.size - a.size);

  const positioned: Record<string, boolean> = {};
  const positionSet = (point: Point, set: string) => {
    const circle = circles[set];
    if (circle) {
      circle.x = point.x;
      circle.y = point.y;
    }
    positioned[set] = true;
  };

  positionSet({ x: 0, y: 0 }, mostOverlapped[0]?.set ?? '');
  for (let i = 1; i < mostOverlapped.length; ++i) {
    const set = mostOverlapped[i].set;
    const overlaps = setOverlaps[set].filter((overlap) => overlap.set in positioned);
    const circle = circles[set];
    overlaps.sort((a, b) => b.size - a.size);
    if (overlaps.length === 0) {
      throw new Error('Missing pairwise overlap information');
    }

    const points = getCandidatePoints(circles, circle, overlaps);
    let bestLoss = 1e50;
    let bestPoint = points[0];
    for (const point of points) {
      circle.x = point.x;
      circle.y = point.y;
      const loss = lossFunction(circles, pairAreas);
      if (loss < bestLoss) {
        bestLoss = loss;
        bestPoint = point;
      }
    }
    positionSet(bestPoint, set);
  }
  return circles;
};

/** Lays out circles so their overlaps approximate the given area sizes. */
const venn = (areas: VennArea[]): Solution => {
  const allAreas = addMissingAreas(areas);
  const solution = greedyLayout(allAreas);
  const initial: number[] = [];
  const setids: string[] = [];
  for (const setid of Object.keys(solution)) {
    const circle = solution[setid];
    if (circle) {
      initial.push(circle.x, circle.y);
      setids.push(setid);
    }
  }

  const loss = (values: number[]) => {
    const current: Solution = {};
    setids.forEach((setid, i) => {
      const circle = solution[setid];
      current[setid] = {
        x: values[2 * i],
        y: values[2 * i + 1],
        radius: circle.radius,
        setid,
        size: circle.size,
        rowid: circle.rowid,
      };
    });
    return lossFunction(current, allAreas);
  };
  const { x: positions } = nelderMead(loss, initial, { maxIterations: 500 });

  setids.forEach((setid, i) => {
    solution[setid].x = positions[2 * i];
    solution[setid].y = positions[2 * i + 1];
  });
  return solution;
};

const rotateCircles = (circles: LayoutCircle[], orientation: number) => {
  const rotation = Math.atan2(circles[1].x, circles[1].y) - orientation;
  const c = Math.cos(rotation);
  const s = Math.sin(rotation);
  for (const circle of circles) {
    const { x, y } = circle;
    circle.x = c * x - s * y;
    circle.y = s * x + c * y;
  }
};

const mirrorCircles = (circles: LayoutCircle[], orientation: number) => {
  let angle = Math.atan2(circles[2].x, circles[2].y) - orientation;
  while (angle < 0) angle += 2 * Math.PI;
  while (angle > 2 * Math.PI) angle -= 2 * Math.PI;
  if (angle > Math.PI) {
    const slope = circles[1].y / (SMALL + circles[1].x);
    for (const circle of circles) {
      const lineX = (circle.x + slope * circle.y) / (1 + slope * slope);
      circle.x = 2 * lineX - circle.x;
      circle.y = 2 * lineX * slope - circle.y;
    }
  }
};

const orientateCircles = (circles: LayoutCircle[], orientation: number) => {
  if (circles.length > 0) {
    const { x, y } = circles[0];
    for (const circle of circles) {
      circle.x -= x;
      circle.y -= y;
    }
  }

  if (circles.length == 2) {
    const [first, second] = circles;
    if (distance(first, second) < Math.abs(second.radius - first.radius)) {
      second.x = first.x + first.radius - second.radius - SMALL;
    }
  }

  if (circles.length > 1) rotateCircles(circles, orientation);
  if (circles.length > 2) mirrorCircles(circles, orientation);
};

const disjointCluster = (circles: LayoutCircle[]): Cluster[] => {
  const parents = new Map<LayoutCircle, LayoutCircle>(circles.map((circle) => [circle, circle]));
  const find = (circle: LayoutCircle): LayoutCircle => {
    const parent = parents.get(circle) as LayoutCircle;
    if (parent !== circle) parents.set(circle, find(parent));
    return parents.get(circle) as LayoutCircle;
  };
  for (let i = 0; i < circles.length; ++i) {
    for (let j = i + 1; j < circles.length; ++j) {
      if (distance(circles[i], circles[j]) + SMALL < circles[i].radius + circles[j].radius) {
        parents.set(find(circles[j]), find(circles[i]));
      }
    }
  }

  const clusters: Record<string, LayoutCircle[]> = {};
  for (const circle of circles) {
    const setid = find(circle).setid;
    if (setid) {
      clusters[setid] ??= [];
      clusters[setid].push(circle);
    }
  }
  return Object.values(clusters);
};

const getBoundingBox = (circles: LayoutCircle[]): Bounds => {
  const getRange = (key: 'x' | 'y'): Range => ({
    max: Math.max(...circles.map((circle) => circle[key] + circle.radius)),
    min: Math.min(...circles.map((circle) => circle[key] - circle.radius)),
  });
  return { xRange: getRange('x'), yRange: getRange('y') };
};

const getClusterOffset = (bounds: Range, returnBounds: Range, atEnd: boolean, spacing: number) => {
  if (atEnd) return returnBounds.max - bounds.min + spacing;
  const offset = returnBounds.max - bounds.max;
  const centreing = (bounds.max - bounds.min) / 2 - (returnBounds.max - returnBounds.min) / 2;
  return centreing < 0 ? offset + centreing : offset;
};

/** Rotates each cluster to the given orientation and packs disjoint clusters together. */
const normalizeSolution = (solution: Solution, orientation: number): Solution => {
  const circles: LayoutCircle[] = [];
  for (const setid in solution) {
    if (solution[setid]) circles.push({ ...solution[setid], setid });
  }

  const clusters = disjointCluster(circles);
  for (const cluster of clusters) {
    orientateCircles(cluster, orientation);
    const bounds = getBoundingBox(cluster);
    cluster.size = (bounds.xRange.max - bounds.xRange.min) * (bounds.yRange.max - bounds.yRange.min);
    cluster.bounds = bounds;
  }
  clusters.sort((a, b) => (!a.size || !b.size ? 0 : b.size - a.size));

  let returnBounds = clusters[0].bounds as Bounds;
  const spacing = (returnBounds.xRange.max - returnBounds.xRange.min) / 50;

  const addCluster = (cluster: Cluster | undefined, right: boolean, bottom: boolean) => {
    if (!cluster?.size || !cluster.bounds) return;
    const xOffset = getClusterOffset(cluster.bounds.xRange, returnBounds.xRange, right, spacing);
    const yOffset = getClusterOffset(cluster.bounds.yRange, returnBounds.yRange, bottom, spacing);
    for (const circle of cluster) {
      circle.x += xOffset;
      circle.y += yOffset;
      circles.push(circle);
    }
  };

  for (let i = 1; i < clusters.length; i += 3) {
    addCluster(clusters[i], true, false);
    addCluster(clusters[i + 1], false, true);
    addCluster(clusters[i + 2], true, true);
    returnBounds = getBoundingBox(circles);
  }

  const result: Solution = {};
  for (const circle of circles) result[circle.setid] = circle;
  return result;
};

/** Scales the solution to fit the given width and height. */
const scaleSolution = (solution: Solution, width: number, height: number, padding: number): Solution => {
  const setids = Object.keys(solution).filter((setid) => solution[setid]);
  const circles = setids.map((setid) => solution[setid]);
  width -= 2 * padding;
  height -= 2 * padding;

  const { xRange, yRange } = getBoundingBox(circles);
  if (xRange.max == xRange.min || yRange.max == yRange.min) return solution;

  const xScaling = width / (xRange.max - xRange.min);
  const yScaling = height / (yRange.max - yRange.min);
  const scaling = Math.min(yScaling, xScaling);
  const xOffset = (width - (xRange.max - xRange.min) * scaling) / 2;
  const yOffset = (height - (yRange.max - yRange.min) * scaling) / 2;

  const scaled: Solution = {};
  circles.forEach((circle, i) => {
    scaled[setids[i]] = {
      ...circle,
      radius: scaling * circle.radius,
      x: padding + xOffset + (circle.x - xRange.min) * scaling,
      y: padding + yOffset + (circle.y - yRange.min) * scaling,
    };
  });
  return scaled;
};

const circleMargin = (current: Point, interior: Circle[], exterior: Circle[]) => {
  let margin = interior[0].radius - distance(interior[0], current);
  for (let i = 1; i < interior.length; ++i) {
    const m = interior[i].radius - distance(interior[i], current);
    if (m <= margin) margin = m;
  }
  for (const circle of exterior) {
    const m = distance(circle, current) - circle.radius;
    if (m <= margin) margin = m;
  }
  return margin;
};

const getFallbackTextCentre = (interior: Circle[], exterior: Circle[]): TextCentre => {
  if (interior.length == 1) return { x: interior[0].x, y: interior[0].y };
  const { arcs } = intersectionArea(interior);
  if (arcs.length === 0) return { x: 0, y: -1000, disjoint: true };
  if (arcs.length === 1) return { x: arcs[0].circle.x, y: arcs[0].circle.y };
  if (exterior.length) return computeTextCentre(interior, []);
  return getCenter(arcs.map((arc) => arc.p1));
};

/** Finds the point inside all interior circles and outside all exterior circles with the largest margin. */
const computeTextCentre = (interior: Circle[], exterior: Circle[]): TextCentre => {
  const points: Point[] = [];
  for (const c of interior) {
    if (!c) continue;
    points.push(
      { x: c.x, y: c.y },
      { x: c.x + c.radius / 2, y: c.y },
      { x: c.x - c.radius / 2, y: c.y },
      { x: c.x, y: c.y + c.radius / 2 },
      { x: c.x, y: c.y - c.radius / 2 }
    );
  }

  let initial = points[0];
  let margin = circleMargin(points[0], interior, exterior);
  for (let i = 1; i < points.length; ++i) {
    const m = circleMargin(points[i], interior, exterior);
    if (m >= margin) {
      initial = points[i];
      margin = m;
    }
  }

  const { x } = nelderMead((p) => -1 * circleMargin({ x: p[0], y: p[1] }, interior, exterior), [initial.x, initial.y], {
    maxIterations: 500,
    minErrorDelta: 1e-10,
  });
  const centre = { x: x[0], y: x[1] };

  const valid =
    !interior.some((c) => distance(centre, c) > c.radius) && !exterior.some((c) => distance(centre, c) < c.radius);
  return valid ? centre : getFallbackTextCentre(interior, exterior);
};

const getOverlappingCircles = (solution: Solution) => {
  const ret: Record<string, string[]> = {};
  const setids = Object.keys(solution);
  setids.forEach((setid) => (ret[setid] = []));
  for (let i = 0; i < setids.length; i++) {
    const a = solution[setids[i]];
    for (let j = i + 1; j < setids.length; ++j) {
      const b = solution[setids[j]];
      const d = distance(a, b);
      if (d + b.radius <= a.radius + SMALL) {
        ret[setids[j]].push(setids[i]);
      } else if (d + a.radius <= b.radius + SMALL) {
        ret[setids[i]].push(setids[j]);
      }
    }
  }
  return ret;
};

const computeTextCentres = (solution: Solution, areas: VennArea[]): Record<string, TextCentre> => {
  const ret: Record<string, TextCentre> = {};
  const overlapped = getOverlappingCircles(solution);
  for (const area of areas) {
    const areaIds: Record<string, boolean> = {};
    const exclude: Record<string, boolean> = {};
    for (const set of area.sets) {
      areaIds[set] = true;
      for (const overlap of overlapped[set] ?? []) exclude[overlap] = true;
    }

    const interior: Circle[] = [];
    const exterior: Circle[] = [];
    for (const setid in solution) {
      if (setid in areaIds) {
        interior.push(solution[setid]);
      } else if (!(setid in exclude)) {
        exterior.push(solution[setid]);
      }
    }
    ret[area.sets.join(',')] = computeTextCentre(interior, exterior);
  }
  return ret;
};

const circlePath = (x: number, y: number, r: number) =>
  [
    '\nM',
    x.toString(),
    y.toString(),
    '\nm',
    -r,
    0,
    '\na',
    r,
    r,
    0,
    1,
    0,
    r * 2,
    0,
    '\na',
    r,
    r,
    0,
    1,
    0,
    -r * 2,
    0,
  ].join(' ');

/** Gets an SVG path for the intersection of a list of circles. */
const intersectionAreaPath = (circles: Circle[]) => {
  const { arcs } = intersectionArea(circles);
  if (arcs.length === 0) return 'M 0 0';
  if (arcs.length === 1) {
    const { x, y, radius } = arcs[0].circle;
    return circlePath(x, y, radius);
  }
  const path: (string | number)[] = ['\nM', arcs[0].p2.x, arcs[0].p2.y];
  for (const arc of arcs) {
    const r = arc.circle.radius;
    const largeArc = arc.width > r ? 1 : 0;
    path.push('\nA', r, r, 0, largeArc, 1, arc.p1.x, arc.p1.y);
  }
  return path.join(' ');
};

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

  let solution = venn(areas);
  if (orientation !== Math.PI / 2) solution = normalizeSolution(solution, orientation);
  solution = scaleSolution(solution, width, height, padding);

  const textCentres = computeTextCentres(solution, areas);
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
    circles: Object.entries(solution).map(([setid, circle]) => ({
      set_id: setid,
      x: circle.x,
      y: circle.y,
      size: Math.pow(circle.radius * 2, 2),
      textX: textCentres[setid].x,
      textY: textCentres[setid].y,
    })),
    intersections,
  };
};
