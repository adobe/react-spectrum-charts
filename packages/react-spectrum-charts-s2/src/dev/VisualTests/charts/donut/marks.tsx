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

import { ChartInspect, Donut, DonutSummary, Legend, SegmentLabel, Title } from '../../../../components/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

/** Axes, mark and legend drawn for Donut visual test cases, as direct `<Chart>` children. */
export const donutMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const semicircle = variant === 'semicircle';
  return [
    ...(full ? [<Title key="title" text="Visits by series" />] : []),
    <Donut
      key="donut"
      metric="value"
      color="series"
      holeRatio={variant === 'pie' ? 0 : undefined}
      variant={semicircle ? 'semicircle' : undefined}
      sortOrder={full ? 'data' : undefined}
      emphasizedItems={variant === 'emphasized' ? ['Series 2'] : undefined}
      hideDeemphasizedLabels={variant === 'emphasized'}
    >
      {(full || semicircle) && (
        <DonutSummary label="Visits" numberFormat="shortNumber" delta={full ? 0.12 : undefined} />
      )}
      <SegmentLabel labelKey="series" value percent={full} swatch={full} />
      <ChartInspect>{inspectContent}</ChartInspect>
    </Donut>,
    <Legend key="legend" highlight title={full ? 'Series' : undefined} />,
  ];
};
