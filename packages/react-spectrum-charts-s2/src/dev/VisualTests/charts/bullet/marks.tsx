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

import { ChartInspect, Title } from '../../../../components/index.js';
import { Bullet } from '../../../../lab/index.js';
import { inspectContent } from '../inspect.js';
import { MarksProps } from '../types.js';

const thresholds = [
  { thresholdMax: 40, fill: 'rgb(234, 56, 41)' },
  { thresholdMin: 40, thresholdMax: 70, fill: 'rgb(249, 137, 23)' },
  { thresholdMin: 70, fill: 'rgb(21, 164, 110)' },
];

/** Axes, mark and legend drawn for Bullet visual test cases, as direct `<Chart>` children. */
export const bulletMarks = ({ variant }: MarksProps): ReactElement[] => {
  const full = variant === 'full';
  const flexible = variant === 'flexible';
  return [
    ...(full ? [<Title key="title" text="Progress to target" />] : []),
    <Bullet
      key="bullet"
      dimension="series"
      metric="value"
      target="target"
      // the metric axis is hidden while the target value label is shown
      showTargetValue={!full}
      direction={variant === 'row' ? 'row' : 'column'}
      labelPosition={variant === 'side' ? 'side' : undefined}
      scaleType={flexible ? 'flexible' : 'fixed'}
      maxScaleValue={flexible ? 50 : 100}
      numberFormat={full ? 'shortNumber' : undefined}
      metricAxis={full}
      thresholds={full || flexible ? thresholds : undefined}
      thresholdBarColor={flexible}
      track={!full && !flexible}
    >
      <ChartInspect>{inspectContent}</ChartInspect>
    </Bullet>,
  ];
};
