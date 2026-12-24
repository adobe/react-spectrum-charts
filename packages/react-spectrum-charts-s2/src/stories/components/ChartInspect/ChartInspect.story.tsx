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

import { StoryFn } from '@storybook/react';

import { Datum } from '@spectrum-charts/vega-spec-builder-s2';

import { Chart } from '../../../Chart.js';
import { Axis, Bar, ChartPopover, Legend, Line } from '../../../components/index.js';
import { ChartInspect } from '../../../components/ChartInspect/index.js';
import useChartProps from '../../../hooks/useChartProps.js';
import { browserData } from '../../../storyShared/data/data.js';
import { formatTimestamp } from '../../../storyShared/storyUtils.js';
import { bindWithProps } from '../../../test-utils/index.js';

type StoryWithParameters = { parameters?: { controls: { include: string[] } } };

const setControlInclude = (story: StoryWithParameters, include: string[]) => {
  story.parameters = { controls: { include } };
};

export default {
  title: 'React Spectrum Charts 2/Chart Inspect/Features',
  tags: ['alpha'],
  component: ChartInspect,
  argTypes: {
    targets: { control: 'check', options: ['item', 'dimensionArea'] },
    children: {
      description: '`(datum) => React.ReactElement`',
      control: {
        type: null,
      },
    },
  },
};

const barData = browserData.map((datum) =>
  datum.category === 'Chrome' ? { ...datum, excludeFromInspect: true } : datum
);

const StackedBarInspectStory: StoryFn<typeof ChartInspect> = (args): ReactElement => {
  const chartProps = useChartProps({ data: barData, width: 600 });
  return (
    <Chart {...chartProps}>
      <Axis position="bottom" baseline title="Browser" />
      <Axis position="left" grid title="Users" />
      <Bar color="series" type="stacked">
        <ChartInspect {...args} />
      </Bar>
      <Legend highlight />
    </Chart>
  );
};

const DodgedBarInspectStory: StoryFn<typeof ChartInspect> = (args): ReactElement => {
  const chartProps = useChartProps({ data: barData, width: 800 });
  return (
    <Chart {...chartProps}>
      <Axis position="bottom" baseline title="Browser" />
      <Axis position="left" grid title="Users" />
      <Bar type="dodged" color="series">
        <ChartInspect {...args} />
      </Bar>
      <Legend highlight />
    </Chart>
  );
};

const lineData = [
  { datetime: 1667890800000, point: 1, value: 738, users: 477, series: 'Add Fallout' },
  { datetime: 1667977200000, point: 2, value: 704, users: 481, series: 'Add Fallout' },
  { datetime: 1668063600000, point: 3, value: 730, users: 483, series: 'Add Fallout' },
  { datetime: 1668150000000, point: 4, value: 465, users: 310, series: 'Add Fallout' },
  { datetime: 1668236400000, point: 5, value: 31, users: 18, series: 'Add Fallout' },
  { datetime: 1668322800000, point: 8, value: 108, users: 70, series: 'Add Fallout' },
  { datetime: 1668409200000, point: 12, value: 648, users: 438, series: 'Add Fallout' },
  { datetime: 1667890800000, point: 4, value: 12208, users: 5253, series: 'Add Freeform table' },
  { datetime: 1667977200000, point: 5, value: 11309, users: 5103, series: 'Add Freeform table' },
  { datetime: 1668063600000, point: 17, value: 11099, users: 5047, series: 'Add Freeform table' },
  { datetime: 1668150000000, point: 20, value: 7243, users: 3386, series: 'Add Freeform table' },
  { datetime: 1668236400000, point: 21, value: 395, users: 205, series: 'Add Freeform table' },
  { datetime: 1668322800000, point: 22, value: 1606, users: 790, series: 'Add Freeform table' },
  { datetime: 1668409200000, point: 25, value: 10932, users: 4913, series: 'Add Freeform table' },
];

const LineInspectStory: StoryFn<typeof ChartInspect> = (args): ReactElement => {
  const chartProps = useChartProps({ data: lineData, width: 600 });
  return (
    <Chart {...chartProps}>
      <Axis position="bottom" baseline ticks labelFormat="time" />
      <Axis position="left" grid title="Events" />
      <Line color="series">
        <ChartInspect {...args} />
      </Line>
      <Legend highlight />
    </Chart>
  );
};

const channels = [
  'https://analytics.example.com/app/?redirect=https%3A%2F%2Fcdn.example.com%2Fassets%2Fapplications%2Freporting%2Fruntime.abcdef123456.js&shell_domain=portal.example.com#/workspace/reports/traffic-overview',
  'https://reports.example.org/app/?redirect=https%3A%2F%2Fstatic.example.org%2Fassets%2Fapplications%2Fdashboard%2Fruntime.987654fedcba.js&shell_domain=dashboard.example.org#/workspace/reports/conversions',
  'Organic search',
  'Paid search',
  'Email',
  'Display',
  'Social',
  'Referral',
  'Direct',
  'Affiliate',
  'Video',
  'Push',
  'SMS',
  'Podcast',
  'Partner',
  'Retargeting',
  'Native',
  'Print',
];

const channelData = channels.flatMap((series, seriesIndex) =>
  Array.from({ length: 10 }, (_, day) => ({
    datetime: 1667890800000 + day * 86400000,
    series,
    value: Math.round((channels.length - seriesIndex) * 900 + ((seriesIndex * 37 + day * 53) % 11) * 140),
  }))
);

const SeriesValuesStory: StoryFn<typeof ChartInspect> = (args): ReactElement => {
  const chartProps = useChartProps({ data: channelData, width: 700, height: 400 });
  return (
    <Chart {...chartProps}>
      <Axis position="bottom" baseline ticks labelFormat="time" />
      <Axis position="left" grid title="Visits" />
      <Line color="series">
        <ChartInspect {...args} />
        <ChartPopover />
      </Line>
      <Legend isToggleable defaultHiddenSeries={['Print']} />
    </Chart>
  );
};

interface LineData extends Datum {
  datetime?: number;
  point?: number;
  value?: number;
  users?: number;
  series?: string;
  category?: string;
}

const barInspectContent = (datum: LineData) => (
  <div className="bar-inspect">
    <div>Operating system: {datum.series}</div>
    <div>Browser: {datum.category}</div>
    <div>Users: {datum.value}</div>
  </div>
);

const Basic = bindWithProps(StackedBarInspectStory);
setControlInclude(Basic as StoryWithParameters, []);
Basic.args = { children: barInspectContent };

// Chrome rows carry `excludeFromInspect`, so hovering them shows no inspect.
const ExcludeDataKeys = bindWithProps(StackedBarInspectStory);
setControlInclude(ExcludeDataKeys as StoryWithParameters, ['excludeDataKeys']);
ExcludeDataKeys.args = { children: barInspectContent, excludeDataKeys: ['excludeFromInspect'] };

// Dodged bars make the dimension-wide highlight visible across each browser group.
const HighlightBy = bindWithProps(DodgedBarInspectStory);
setControlInclude(HighlightBy as StoryWithParameters, ['highlightBy']);
HighlightBy.args = { children: barInspectContent, highlightBy: 'dimension' };

const Targets = bindWithProps(StackedBarInspectStory);
setControlInclude(Targets as StoryWithParameters, ['targets']);
Targets.args = { children: barInspectContent, targets: ['dimensionArea'] };

const OnLine = bindWithProps(LineInspectStory);
setControlInclude(OnLine as StoryWithParameters, ['highlightBy']);
OnLine.args = {
  children: (datum: LineData) => (
    <div className="bar-inspect">
      <div>{formatTimestamp(datum.datetime as number)}</div>
      <div>Event: {datum.series}</div>
      <div>Count: {Number(datum.value).toLocaleString()}</div>
      <div>Users: {Number(datum.users).toLocaleString()}</div>
    </div>
  ),
};

// No children: lists every visible series at the hovered date, ranked by value; click to keep the list open.
const SeriesValues = bindWithProps(SeriesValuesStory);
setControlInclude(SeriesValues as StoryWithParameters, ['highlightBy']);
SeriesValues.args = { highlightBy: 'dimension' };

export { Basic, ExcludeDataKeys, HighlightBy, Targets, OnLine, SeriesValues };
