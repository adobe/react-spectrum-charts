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
import { areaCases } from './area/cases.js';
import { barCases } from './bar/cases.js';
import { bulletCases } from './bullet/cases.js';
import { comboCases } from './combo/cases.js';
import { donutCases } from './donut/cases.js';
import { lineCases } from './line/cases.js';
import { scatterCases } from './scatter/cases.js';
import { ChartCases, ChartKind } from './types.js';

export type { ChartCases, ChartKind } from './types.js';

export const visualCharts: Record<ChartKind, ChartCases> = {
  area: areaCases,
  bar: barCases,
  bullet: bulletCases,
  combo: comboCases,
  donut: donutCases,
  line: lineCases,
  scatter: scatterCases,
};
