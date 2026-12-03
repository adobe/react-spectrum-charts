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

import { Axis, ChartInspect, Legend, ReferenceLine, Title } from '../../../../components/index.js';
import { Area } from '../../../../lab/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

/** Axes, mark and legend drawn for Area visual test cases, as direct `<Chart>` children. */
export const areaMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const band = variant === 'band';
  return [
    ...(full ? [<Title key="title" text="Visits over time" />] : []),
    <Axis
      key="left"
      position="left"
      grid
      title={full ? 'Visits' : undefined}
      numberFormat={full ? 'shortNumber' : undefined}
    >
      {full && <ReferenceLine value={30} label="Goal" />}
    </Axis>,
    <Axis key="bottom" position="bottom" title={full ? 'Week' : undefined} baseline={full} ticks={full} />,
    <Area
      key="area"
      dimension="x"
      metric={band ? undefined : 'value'}
      metricStart={band ? 'low' : undefined}
      metricEnd={band ? 'high' : undefined}
      color="series"
      scaleType="linear"
      order={full ? 'order' : undefined}
      opacity={full ? 0.6 : undefined}
    >
      <ChartInspect>{inspectContent}</ChartInspect>
    </Area>,
    <Legend key="legend" highlight title={full ? 'Series' : undefined} />,
  ];
};
