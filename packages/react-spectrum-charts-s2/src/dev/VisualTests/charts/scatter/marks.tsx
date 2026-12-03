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
import { Scatter, ScatterAnnotation, ScatterPath, Trendline, TrendlineAnnotation } from '../../../../lab/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

/** Axes, mark and legend drawn for Scatter visual test cases, as direct `<Chart>` children. */
export const scatterMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const styled = variant === 'styled';
  const blend = variant === 'blend';
  return [
    ...(full ? [<Title key="title" text="Value by week" />] : []),
    <Axis
      key="left"
      position="left"
      grid
      title={full ? 'Value' : undefined}
      numberFormat={full ? 'shortNumber' : undefined}
    >
      {full && <ReferenceLine value={30} label="Goal" />}
    </Axis>,
    <Axis key="bottom" position="bottom" grid title={full ? 'Week' : undefined} />,
    <Scatter
      key="scatter"
      dimension="x"
      metric="value"
      color="series"
      size={full ? 'size' : blend ? { value: 'XL' } : undefined}
      opacity={blend ? 'segment' : undefined}
      blend={blend ? 'multiply' : undefined}
      stroke={styled ? 'segment' : undefined}
      lineType={styled ? 'segment' : undefined}
      lineWidth={styled ? { value: 'M' } : undefined}
    >
      <ScatterAnnotation />
      {full && <ScatterPath groupBy={['series']} />}
      <ChartInspect>{inspectContent}</ChartInspect>
      {variant === 'recoloredTrendline' && <Trendline color="gray-800" />}
      {full && (
        // TrendlineAnnotation fails to render with regression methods such as linear
        <Trendline method="median">
          <TrendlineAnnotation badge />
        </Trendline>
      )}
    </Scatter>,
    <Legend key="legend" highlight title={full ? 'Series' : undefined} />,
  ];
};
