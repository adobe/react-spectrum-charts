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
import { ChartSize } from '../visualSizes.js';

export type ChartKind = 'area' | 'bar' | 'bullet' | 'combo' | 'donut' | 'line' | 'scatter';

/** Everything that defines the visual test cases for one chart type. */
export type ChartCases = {
  /** Named size tiers; every scenario runs at each one. */
  sizes: Record<string, ChartSize>;
  /** Fixed points per series, overriding the scenario. */
  points?: number;
  /** Generate only positive metrics. */
  positive?: boolean;
  /** What the controlled highlight state targets. */
  highlightBy?: 'series' | 'item' | 'none';
  /** Fallback hover position as a fraction of the chart, used if no mark is found. */
  hover?: { x: number; y: number };
  /** Prop combinations the marks file renders, each at every size; `full` turns on every prop that combines. */
  features?: string[];
  /** Past bugs: each key is a variant the marks file renders. */
  regressions?: Record<string, { fixedBy: string }>;
};

export type MarksProps = { variant?: string };
