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

import { Axis, Bar, BarDirectLabel, ChartInspect, Legend, ReferenceLine, Title } from '../../../../components/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

/** Axes, mark and legend drawn for Bar visual test cases, as direct `<Chart>` children. */
export const barMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const horizontal = variant === 'horizontal';
  const [metricPosition, dimensionPosition] = horizontal
    ? (['bottom', 'left'] as const)
    : (['left', 'bottom'] as const);
  const type = full || variant === 'diverging' ? 'stacked' : 'dodged';
  return [
    ...(full ? [<Title key="title" text="Visits by category" />] : []),
    <Axis
      key="metric"
      position={metricPosition}
      grid
      title={full ? 'Visits' : undefined}
      numberFormat={full ? 'shortNumber' : undefined}
    >
      {full && <ReferenceLine value={30} label="Goal" />}
    </Axis>,
    ...(variant === 'dualAxis' ? [<Axis key="right" position="right" />] : []),
    <Axis
      key="dimension"
      position={dimensionPosition}
      title={full ? 'Category' : undefined}
      baseline={full}
      ticks={full}
    />,
    <Bar
      key="bar"
      dimension="category"
      metric="value"
      color={variant === 'dodgedStacked' ? ['series', 'segment'] : 'series'}
      type={type}
      orientation={horizontal ? 'horizontal' : undefined}
      order={full ? 'order' : undefined}
      paddingRatio={full ? 0.3 : undefined}
      groupedPadding={variant === 'dodgedStacked' ? 0.2 : undefined}
      lineType={variant === 'styled' ? 'series' : undefined}
      lineWidth={variant === 'styled' ? 2 : undefined}
      opacity={variant === 'styled' ? { value: 0.5 } : undefined}
      hasSquareCorners={variant === 'styled'}
      diverging={variant === 'diverging'}
      trellis={variant === 'trellis' ? 'region' : undefined}
      trellisOrientation={variant === 'trellis' ? 'horizontal' : undefined}
      dualMetricAxis={variant === 'dualAxis'}
      trendlines={full ? [{ method: 'average' }] : undefined}
    >
      <BarDirectLabel position={full ? 'middle' : undefined} format={full ? 'shortNumber' : undefined} />
      <ChartInspect>{inspectContent}</ChartInspect>
    </Bar>,
    <Legend key="legend" highlight title={full ? 'Series' : undefined} />,
  ];
};
