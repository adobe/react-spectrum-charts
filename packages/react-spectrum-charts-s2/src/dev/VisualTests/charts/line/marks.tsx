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

import {
  Axis,
  ChartInspect,
  Legend,
  Line,
  LineDirectLabel,
  LineForecast,
  LinePointAnnotation,
  ReferenceLine,
  Title,
} from '../../../../components/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

/** Axes, mark and legend drawn for Line visual test cases, as direct `<Chart>` children. */
export const lineMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const sparkline = variant === 'sparkline';
  return [
    ...(full ? [<Title key="title" text="Visits over time" />] : []),
    ...(sparkline
      ? []
      : [
          <Axis
            key="left"
            position="left"
            grid
            range={variant === 'fixedAxis' ? [0, 60] : undefined}
            title={full ? 'Visits' : undefined}
            numberFormat={full ? 'shortNumber' : undefined}
          >
            {full && <ReferenceLine value={30} label="Goal" />}
          </Axis>,
          <Axis key="bottom" position="bottom" title={full ? 'Week' : undefined} baseline={full} ticks={full} />,
        ]),
    ...(variant === 'dualAxis' ? [<Axis key="right" position="right" />] : []),
    <Line
      key="line"
      dimension="x"
      metric="value"
      color="series"
      scaleType="linear"
      staticPoint={sparkline || full ? 'isLast' : 'point'}
      interpolate={variant === 'basis' ? 'basis' : variant === 'styled' ? 'monotone' : undefined}
      lineType={variant === 'styled' ? 'series' : undefined}
      pointSize={variant === 'styled' ? 100 : undefined}
      gradient={variant === 'styled'}
      isSparkline={sparkline}
      isMethodLast={sparkline}
      dualMetricAxis={variant === 'dualAxis'}
      primarySeries={variant === 'primarySeries' ? 1 : undefined}
      otherSeriesColor={variant === 'primarySeries' ? 'gray-300' : undefined}
      alternateSegmentKey={full ? 'isLast' : undefined}
      alternateSegmentLabel={full ? '(Estimated)' : undefined}
      metricRanges={full ? [{ metricStart: 'low', metricEnd: 'high' }] : undefined}
      trendlines={full ? [{ method: 'average' }] : undefined}
    >
      {!sparkline && <LinePointAnnotation />}
      {full && <LineDirectLabel />}
      {variant === 'forecast' && <LineForecast metric="forecast" start={2} label="Forecast" />}
      <ChartInspect>{inspectContent}</ChartInspect>
    </Line>,
    ...(sparkline ? [] : [<Legend key="legend" highlight title={full ? 'Series' : undefined} />]),
  ];
};
