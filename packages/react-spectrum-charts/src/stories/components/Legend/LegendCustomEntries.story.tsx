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
import React, { ReactElement, useState } from 'react';

import { StoryFn } from '@storybook/react';

import { Chart } from '../../../Chart';
import { Axis, Bar, ChartTooltip, Legend } from '../../../components';
import useChartProps from '../../../hooks/useChartProps';
import { bindWithProps } from '../../../test-utils';

export default {
  title: 'RSC/Legend/Custom Entries',
  component: Legend,
};

// browser data where every Firefox bar belongs to a custom "group" entry and single bars (Firefox / Windows and
// Safari / Windows) have their own custom entries. Firefox / Windows belongs to both its own entry and the Firefox
// group (most specific first), so it has three legend entries: Windows, Firefox on Windows and Firefox group.
// Chrome and Edge are normal groups without custom entries.
// Bars keep their series, so they stay in the same slot of their cluster.
export const customEntriesData = [
  { category: 'Chrome', value: 5, series: 'Windows' },
  { category: 'Chrome', value: 3, series: 'Mac' },
  { category: 'Chrome', value: 2, series: 'Other' },
  { category: 'Chrome', value: 2, series: 'Linux' },
  { category: 'Firefox', value: 3, series: 'Windows', legendEntry: ['Firefox on Windows', 'Firefox group'] },
  { category: 'Firefox', value: 3, series: 'Mac', legendEntry: 'Firefox group' },
  { category: 'Firefox', value: 1, series: 'Other', legendEntry: 'Firefox group' },
  { category: 'Firefox', value: 2, series: 'Linux', legendEntry: 'Firefox group' },
  { category: 'Safari', value: 3, series: 'Windows', legendEntry: 'Safari on Windows' },
  { category: 'Safari', value: 2, series: 'Mac' },
  { category: 'Safari', value: 1, series: 'Other' },
  { category: 'Safari', value: 1, series: 'Linux' },
  { category: 'Edge', value: 4, series: 'Windows' },
  { category: 'Edge', value: 1, series: 'Mac' },
  { category: 'Edge', value: 2, series: 'Other' },
  { category: 'Edge', value: 3, series: 'Linux' },
];

// series colors first, custom entry colors appended in the order the custom entries first appear in the data
const colors = [
  'categorical-100',
  'categorical-200',
  'categorical-300',
  'categorical-400',
  'categorical-500',
  'categorical-600',
  'categorical-700',
];

const legendLabels = [
  { seriesName: 'Firefox on Windows', label: 'Firefox on Windows (single bar)' },
  { seriesName: 'Firefox group', label: 'Firefox (all OS)' },
  { seriesName: 'Safari on Windows', label: 'Safari on Windows (single bar)' },
];

const CustomEntriesStory: StoryFn<typeof Legend> = (args): ReactElement => {
  const chartProps = useChartProps({ data: customEntriesData, width: 700, colors });
  return (
    <Chart {...chartProps}>
      <Bar color="series" type="dodged" dimension="category" />
      <Legend {...args} />
      <Axis position="bottom" baseline />
      <Axis position="left" grid />
    </Chart>
  );
};

const ControlledCustomEntriesStory: StoryFn<typeof Legend> = (args): ReactElement => {
  const [hiddenSeries, setHiddenSeries] = useState<string[]>(['Safari on Windows']);
  const chartProps = useChartProps({ data: customEntriesData, width: 700, colors, hiddenSeries });
  const onClick = (entry: string) =>
    setHiddenSeries((hidden) => (hidden.includes(entry) ? hidden.filter((h) => h !== entry) : [...hidden, entry]));
  return (
    <Chart {...chartProps}>
      <Bar color="series" type="dodged" dimension="category" />
      <Legend {...args} onClick={onClick} />
      <Axis position="bottom" baseline />
      <Axis position="left" grid />
    </Chart>
  );
};

// Hovering a bar highlights only that bar; in the legend both its series entry and its custom entry are highlighted
const BarHoverStory: StoryFn<typeof Legend> = (args): ReactElement => {
  const chartProps = useChartProps({ data: customEntriesData, width: 700, colors });
  return (
    <Chart {...chartProps}>
      <Bar color="series" type="dodged" dimension="category">
        <ChartTooltip>
          {(datum) => (
            <div>
              <div>Browser: {datum.category}</div>
              <div>Series: {datum.series}</div>
              <div>Custom entries: {[datum.legendEntry ?? 'none'].flat().join(', ')}</div>
              <div>Value: {datum.value}</div>
            </div>
          )}
        </ChartTooltip>
      </Bar>
      <Legend {...args} />
      <Axis position="bottom" baseline />
      <Axis position="left" grid />
    </Chart>
  );
};

const Basic = bindWithProps(CustomEntriesStory);
Basic.args = { customEntryKey: 'legendEntry' };

const WithLabels = bindWithProps(CustomEntriesStory);
WithLabels.args = { customEntryKey: 'legendEntry', legendLabels };

const ToggleableWithHighlight = bindWithProps(CustomEntriesStory);
ToggleableWithHighlight.args = { customEntryKey: 'legendEntry', legendLabels, isToggleable: true, highlight: true };
ToggleableWithHighlight.storyName = 'Toggleable With Highlight (uncontrolled)';

const ControlledHiddenSeries = bindWithProps(ControlledCustomEntriesStory);
ControlledHiddenSeries.args = { customEntryKey: 'legendEntry', legendLabels, highlight: true };
ControlledHiddenSeries.storyName = 'Hidden Series (controlled)';

const BarHover = bindWithProps(BarHoverStory);
BarHover.args = { customEntryKey: 'legendEntry', legendLabels, isToggleable: true, highlight: true };
BarHover.storyName = 'Bar Hover With Tooltip';

// Bar uses compactDodgedBars so hiding a custom entry (or series) collapses the empty slot in each cluster
const CompactDodgedBarsStory: StoryFn<typeof Legend> = (args): ReactElement => {
  const chartProps = useChartProps({ data: customEntriesData, width: 700, colors });
  return (
    <Chart {...chartProps}>
      <Bar color="series" type="dodged" dimension="category" compactDodgedBars />
      <Legend {...args} />
      <Axis position="bottom" baseline />
      <Axis position="left" grid />
    </Chart>
  );
};

const CompactDodgedBars = bindWithProps(CompactDodgedBarsStory);
CompactDodgedBars.args = { customEntryKey: 'legendEntry', legendLabels, isToggleable: true, highlight: true };
CompactDodgedBars.storyName = 'Compact Dodged Bars (collapse hidden slots)';

// Controlled highlighting of specific bars (not hover). Chart `highlightedItem` + `idKey` keeps the listed bars at
// full opacity and fades every other bar.
const customEntriesDataWithIds = customEntriesData.map((datum) => ({ ...datum, id: `${datum.category}-${datum.series}` }));

const HighlightedCustomEntryBarsStory: StoryFn<typeof Legend> = (args): ReactElement => {
  const chartProps = useChartProps({
    data: customEntriesDataWithIds,
    width: 700,
    colors,
    idKey: 'id',
    highlightedItem: ['Firefox-Windows', 'Safari-Windows'],
  });
  return (
    <Chart {...chartProps}>
      <Bar color="series" type="dodged" dimension="category" />
      <Legend {...args} />
      <Axis position="bottom" baseline />
      <Axis position="left" grid />
    </Chart>
  );
};

const HighlightedCustomEntryBars = bindWithProps(HighlightedCustomEntryBarsStory);
HighlightedCustomEntryBars.args = { customEntryKey: 'legendEntry', legendLabels };
HighlightedCustomEntryBars.storyName = 'Highlighted Custom Entry Bars (controlled)';

export {
  BarHover,
  Basic,
  CompactDodgedBars,
  ControlledHiddenSeries,
  HighlightedCustomEntryBars,
  ToggleableWithHighlight,
  WithLabels,
};
