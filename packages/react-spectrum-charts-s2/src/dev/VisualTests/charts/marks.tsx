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
import { ReactElement } from 'react';

import { areaMarks } from './area/marks.js';
import { barMarks } from './bar/marks.js';
import { bulletMarks } from './bullet/marks.js';
import { comboMarks } from './combo/marks.js';
import { donutMarks } from './donut/marks.js';
import { lineMarks } from './line/marks.js';
import { scatterMarks } from './scatter/marks.js';
import { ChartKind, MarksProps } from './types.js';

export const visualMarks: Record<ChartKind, (props: MarksProps) => ReactElement[]> = {
  area: areaMarks,
  bar: barMarks,
  bullet: bulletMarks,
  combo: comboMarks,
  donut: donutMarks,
  line: lineMarks,
  scatter: scatterMarks,
};
