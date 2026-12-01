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
import { ReactElement, ReactNode } from 'react';

import { StoryFn } from '@storybook/react';

import { Chart } from '../../../Chart.js';
import { Axis, Legend } from '../../../components/index.js';
import useChartProps from '../../../hooks/useChartProps.js';
import { Histogram } from '../../../lab/index.js';
import { bindWithProps } from '../../../test-utils/index.js';
import { HistogramProps } from '../../../types/index.js';

export default {
  title: 'React Spectrum Charts 2/Lab/Histogram/Regressions/Integration',
  tags: ['lab'],
  component: Histogram,
};

const RegressionChart = ({
  args,
  data,
  children,
}: {
  args: HistogramProps;
  data: Record<string, unknown>[];
  children?: ReactNode;
}): ReactElement => {
  const chartProps = useChartProps({ data, minWidth: 400, maxWidth: 800, height: 400 });
  return (
    <Chart {...chartProps}>
      <Axis position="bottom" baseline />
      <Axis position="left" grid />
      <Histogram {...args} />
      {children}
    </Chart>
  );
};

const extentData = [-1, 1, 94, 95, 96, 99, 100, 101].map((value) => ({ value }));
const ExactExtentStory: StoryFn<HistogramProps> = (args) => <RegressionChart args={args} data={extentData} />;
const ExactExtent = bindWithProps(ExactExtentStory);
ExactExtent.args = { extent: [0, 95], binSize: 10 };
ExactExtent.parameters = {
  regression: { description: 'Values above an extent maximum inside a bin were still counted.', pr: 1135 },
};

const comparisonData = [
  { a: 1, b: 100 },
  { a: 2, b: 101 },
  { a: 3, b: 102 },
];
const SharedAxesStory: StoryFn<HistogramProps> = (args) => (
  <RegressionChart args={args} data={comparisonData}>
    <Histogram metric="b" binEdges={[100, 101, 102, 103]} color={{ value: 'categorical-200' }} />
  </RegressionChart>
);
const SharedAxes = bindWithProps(SharedAxesStory);
SharedAxes.args = { metric: 'a', binEdges: [0, 5] };
SharedAxes.parameters = {
  regression: {
    description: "A second Histogram was clipped while overwriting the first Histogram's height domain.",
    pr: 1135,
  },
};

const outlierData = [
  ...[0.2, 0.4, 0.6, 0.8].map((value) => ({ value })),
  ...Array.from({ length: 100 }, () => ({ value: 100 })),
];
const RetainedDensityStory: StoryFn<HistogramProps> = (args) => <RegressionChart args={args} data={outlierData} />;
const RetainedDensity = bindWithProps(RetainedDensityStory);
RetainedDensity.args = { extent: [0, 1], binSize: 0.25, yValue: 'density', densityCurve: true };
RetainedDensity.parameters = {
  regression: { description: 'Outliers excluded from bars still distorted the density estimate.', pr: 1135 },
};

const seriesData = [
  { value: 0.2, series: 'A' },
  { value: 0.3, series: 'A' },
  { value: 0.7, series: 'B' },
  { value: 0.8, series: 'B' },
];
const SeriesCurvesStory: StoryFn<HistogramProps> = (args) => (
  <RegressionChart args={args} data={seriesData}>
    <Legend highlight isToggleable />
  </RegressionChart>
);
const SeriesCurves = bindWithProps(SeriesCurvesStory);
SeriesCurves.args = { color: 'series', layout: 'dodged', binSize: 0.25, densityCurve: true };
SeriesCurves.parameters = {
  regression: {
    description: 'Series density curves lost their base width and fade-in, and all faded on highlight.',
    pr: 1135,
  },
};

const ManyEdgesStory: StoryFn<HistogramProps> = (args) => (
  <RegressionChart args={args} data={[{ value: 1 }, { value: 1500 }]} />
);
const ManyEdges = bindWithProps(ManyEdgesStory);
ManyEdges.args = { binEdges: Array.from({ length: 2001 }, (_, index) => index) };
ManyEdges.parameters = {
  regression: { description: "Two thousand custom bins overflowed the Vega expression parser's stack.", pr: 1135 },
};

const EscapedFieldsStory: StoryFn<HistogramProps> = (args) => (
  <RegressionChart
    args={args}
    data={seriesData.map((row) => ({ 'response time': row.value, 'client-type': row.series }))}
  >
    <Legend highlight />
  </RegressionChart>
);
const EscapedFields = bindWithProps(EscapedFieldsStory);
EscapedFields.args = {
  metric: 'response time',
  color: 'client-type',
  layout: 'dodged',
  binSize: 0.25,
  densityCurve: true,
};
EscapedFields.parameters = {
  regression: { description: 'Spaces and hyphens in data keys caused expression parsing failures.', pr: 1135 },
};

const NonnegativeWeightsStory: StoryFn<HistogramProps> = (args) => (
  <RegressionChart
    args={args}
    data={[
      { value: 0.2, units: -3 },
      { value: 0.4, units: 0 },
      { value: 1.2, units: 1 },
    ]}
  />
);
const NonnegativeWeights = bindWithProps(NonnegativeWeightsStory);
NonnegativeWeights.args = { weight: 'units', binEdges: [0, 1, 2], yValue: 'percent' };
NonnegativeWeights.parameters = {
  regression: { description: 'Negative weights could silently turn every normalized bar into zero.', pr: 1135 },
};

const InvalidObservationsStory: StoryFn<HistogramProps> = (args) => (
  <RegressionChart args={args} data={[{ value: null }, { value: Number.NaN }]} />
);
const InvalidObservations = bindWithProps(InvalidObservationsStory);
InvalidObservations.parameters = {
  regression: { description: 'Nonempty data containing only invalid observations produced non-finite axes.', pr: 1135 },
};

export {
  ExactExtent,
  SharedAxes,
  RetainedDensity,
  SeriesCurves,
  ManyEdges,
  EscapedFields,
  NonnegativeWeights,
  InvalidObservations,
};
