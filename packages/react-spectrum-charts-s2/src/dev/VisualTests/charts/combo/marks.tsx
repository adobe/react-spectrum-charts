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

import { Axis, Bar, BarDirectLabel, ChartInspect, Legend, Line, Title } from '../../../../components/index.js';
import { Combo } from '../../../../lab/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

/** Axes, mark and legend drawn for Combo visual test cases, as direct `<Chart>` children. */
export const comboMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const dualAxis = variant === 'dualAxis';
  return [
    ...(full ? [<Title key="title" text="Visits and trend" />] : []),
    <Axis
      key="left"
      position="left"
      name={dualAxis ? 'bar' : undefined}
      grid
      title={full ? 'Visits' : undefined}
      numberFormat={full ? 'shortNumber' : undefined}
    />,
    ...(dualAxis ? [<Axis key="right" position="right" name="line" />] : []),
    <Axis
      key="bottom"
      position="bottom"
      labelFormat="time"
      title={full ? 'Day' : undefined}
      baseline={full}
      ticks={full}
    />,
    <Combo key="combo" dimension="datetime">
      <Bar
        metric="value"
        color="series"
        type={full ? 'stacked' : 'dodged'}
        dimensionDataType="time"
        metricAxis={dualAxis ? 'bar' : undefined}
      >
        <BarDirectLabel position={full ? 'middle' : undefined} />
        <ChartInspect>{inspectContent}</ChartInspect>
      </Bar>
      <Line
        metric={dualAxis ? 'high' : 'value'}
        color="series"
        scaleType="time"
        staticPoint="point"
        metricAxis={dualAxis ? 'line' : undefined}
        lineType={full ? 'series' : undefined}
      >
        <ChartInspect>{inspectContent}</ChartInspect>
      </Line>
    </Combo>,
    <Legend key="legend" highlight title={full ? 'Series' : undefined} />,
  ];
};
