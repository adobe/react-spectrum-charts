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
import { bisect, nelderMead } from './fmin.js';
import { VennArea, VennCircle, getVennLayout } from './vennLayout.js';

const layoutOptions = { orientation: 0, width: 400, height: 300, padding: 0, setIdDelimiter: '∩' };

const getRadius = (circle: VennCircle) => Math.sqrt(circle.size) / 2;

const distance = (a: VennCircle, b: VennCircle) => Math.hypot(a.x - b.x, a.y - b.y);

describe('getVennLayout()', () => {
  test('should return empty circles and intersections when every area is empty', () => {
    expect(getVennLayout([{ sets: ['A'], size: 0 }], layoutOptions)).toStrictEqual({ circles: [], intersections: [] });
  });

  test('should size circles proportionally to their areas', () => {
    const { circles } = getVennLayout(
      [
        { sets: ['A'], size: 16 },
        { sets: ['B'], size: 4 },
        { sets: ['A', 'B'], size: 1 },
      ],
      layoutOptions
    );
    expect(getRadius(circles[0]) / getRadius(circles[1])).toBeCloseTo(2);
  });

  test('should overlap circles to approximate the intersection size', () => {
    const { circles, intersections } = getVennLayout(
      [
        { sets: ['A'], size: 10 },
        { sets: ['B'], size: 10 },
        { sets: ['A', 'B'], size: 3 },
      ],
      layoutOptions
    );
    const [a, b] = circles;
    expect(distance(a, b)).toBeLessThan(getRadius(a) + getRadius(b));
    expect(distance(a, b)).toBeGreaterThan(0);
    expect(intersections).toHaveLength(1);
    expect(intersections[0]).toHaveProperty('set_id', 'A∩B');
    expect(intersections[0].path).toContain('A');
    expect(intersections[0].textX).toBeDefined();
  });

  test('should draw a subset intersection as the smaller circle', () => {
    const { circles, intersections } = getVennLayout(
      [
        { sets: ['A'], size: 10 },
        { sets: ['B'], size: 1 },
        { sets: ['A', 'B'], size: 1 },
      ],
      layoutOptions
    );
    const [a, b] = circles;
    expect(distance(a, b) + getRadius(b)).toBeLessThanOrEqual(getRadius(a) + 1e-6);
    expect(intersections[0].path).toMatch(/^\nM \S+ \S+ \nm .*\na .*\na /s);
  });

  test('should keep disjoint clusters inside the chart without overlapping', () => {
    const { circles } = getVennLayout(
      [
        { sets: ['A'], size: 10 },
        { sets: ['B'], size: 8 },
        { sets: ['C'], size: 6 },
        { sets: ['D'], size: 4 },
        { sets: ['E'], size: 3 },
        { sets: ['A', 'B'], size: 3 },
        { sets: ['C', 'D'], size: 1 },
      ],
      layoutOptions
    );
    expect(circles.map((c) => c.set_id)).toEqual(['A', 'B', 'C', 'D', 'E']);
    for (const circle of circles) {
      const r = getRadius(circle);
      expect(circle.x - r).toBeGreaterThanOrEqual(-1e-6);
      expect(circle.x + r).toBeLessThanOrEqual(layoutOptions.width + 1e-6);
      expect(circle.y - r).toBeGreaterThanOrEqual(-1e-6);
      expect(circle.y + r).toBeLessThanOrEqual(layoutOptions.height + 1e-6);
    }
    const [a, , c, , e] = circles;
    expect(distance(a, c)).toBeGreaterThanOrEqual(getRadius(a) + getRadius(c));
    expect(distance(a, e)).toBeGreaterThanOrEqual(getRadius(a) + getRadius(e));
  });

  test('should rotate the layout for each orientation', () => {
    const data: VennArea[] = [
      { sets: ['A'], size: 10 },
      { sets: ['B'], size: 8 },
      { sets: ['C'], size: 6 },
      { sets: ['A', 'B'], size: 3 },
      { sets: ['A', 'C'], size: 2 },
      { sets: ['B', 'C'], size: 1 },
    ];
    const layouts = [Math.PI / 2, 0, (-3 * Math.PI) / 2, -Math.PI].map(
      (orientation) => getVennLayout(data, { ...layoutOptions, width: 300, orientation }).circles
    );
    const positions = layouts.map((circles) => circles.map(({ x, y }) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' '));
    expect(new Set(positions).size).toBe(4);
    for (const circles of layouts) {
      expect(getRadius(circles[0])).toBeCloseTo(getRadius(layouts[0][0]));
    }
  });

  test('should hide the label of an intersection that cannot be drawn', () => {
    const { intersections } = getVennLayout(
      [
        { sets: ['A'], size: 10 },
        { sets: ['B'], size: 10 },
        { sets: ['C'], size: 10 },
        { sets: ['A', 'B', 'C'], size: 1 },
      ],
      layoutOptions
    );
    expect(intersections[0]).toMatchObject({ set_id: 'A∩B∩C', path: 'M 0 0', textX: undefined, textY: undefined });
  });

  test('should label every area of a three set diagram inside its region', () => {
    const { circles, intersections } = getVennLayout(
      [
        { sets: ['A'], size: 12 },
        { sets: ['B'], size: 12 },
        { sets: ['C'], size: 12 },
        { sets: ['A', 'B'], size: 4 },
        { sets: ['A', 'C'], size: 4 },
        { sets: ['B', 'C'], size: 4 },
        { sets: ['A', 'B', 'C'], size: 2 },
      ],
      layoutOptions
    );
    const center = intersections.find((i) => i.set_id === 'A∩B∩C');
    for (const circle of circles) {
      expect(Math.hypot((center?.textX ?? 0) - circle.x, (center?.textY ?? 0) - circle.y)).toBeLessThan(
        getRadius(circle)
      );
    }
  });
});

describe('nelderMead()', () => {
  test('should find the minimum of a quadratic', () => {
    const { x, fx } = nelderMead(([a, b]) => (a - 1) * (a - 1) + (b + 2) * (b + 2), [0, 0]);
    expect(x[0]).toBeCloseTo(1, 3);
    expect(x[1]).toBeCloseTo(-2, 3);
    expect(fx).toBeCloseTo(0, 5);
  });
});

describe('bisect()', () => {
  test('should find the zero between two points', () => {
    expect(bisect((x) => x * x - 2, 0, 2)).toBeCloseTo(Math.SQRT2, 8);
  });

  test('should return an endpoint that is already zero', () => {
    expect(bisect((x) => x, 0, 1)).toBe(0);
    expect(bisect((x) => x - 1, 0, 1)).toBe(1);
  });

  test('should throw when the endpoints have the same sign', () => {
    expect(() => bisect((x) => x * x + 1, 0, 1)).toThrow('Initial bisect points must have opposite signs');
  });
});
