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
import { ReactElement, ReactNode, useState } from 'react';

import { DONUT_BASE_PADDING, DONUT_SIZE_TIER_CUTPOINTS } from '@spectrum-charts/core-s2/constants';
import { ChartData } from '@spectrum-charts/vega-spec-builder-s2';

import { Chart } from '../../../Chart.js';
import {
  ChartInspect,
  ChartPopover,
  Donut,
  DonutSummary,
  Legend,
  SegmentLabel,
  Title,
} from '../../../components/index.js';
import useChartProps from '../../../hooks/useChartProps.js';
import { booleanDonutData, zeroDonutData } from '../../../storyShared/Donut/data.js';
import {
  ChartInspectProps,
  ChartPopoverProps,
  ChartProps,
  DonutProps,
  DonutSummaryProps,
  LegendProps,
  SegmentLabelProps,
  TitleProps,
} from '../../../types/index.js';
import { WrappedLabels } from '../../Legend/Coverage/LegendWrapping.story.js';
import {
  AlignedRows,
  ContextMenu,
  Page,
  PaginatedLegendExample,
  SharedLegendExample,
} from '../../Legend/Coverage/StandaloneLegend.story.js';
import {
  Variation,
  VariationDashboard,
  VariationFilter,
  VariationSizePreset,
  VariationSizePresetGroup,
  VariationViewMode,
  useVariationAnimationTypes,
  useVariationDataset,
  useVariationRenderer,
  useVariationSize,
  useVariationViewMode,
} from '../../VariationDashboard.js';
import { DashboardDefinition, PropCoverage, SiblingCoverage } from '../../dashboardCoverage.js';
import { getContainerWidthForDiameter, getEffectiveDiameter } from '../Regressions/ResponsiveDonut.js';
import {
  DonutVariationDatasetName,
  DonutVariationDatum,
  donutDatasetOptions,
  donutVariationDatasets,
  getLargestDonutSeries,
} from './donutVariationData.js';

const donutSizePresets: VariationSizePreset[] = [
  { label: 'XS', size: 60 },
  { label: 'S', size: DONUT_SIZE_TIER_CUTPOINTS[0] },
  { label: 'M', size: DONUT_SIZE_TIER_CUTPOINTS[1] },
  { label: 'L', size: DONUT_SIZE_TIER_CUTPOINTS[2] },
  { label: 'XL', size: DONUT_SIZE_TIER_CUTPOINTS[3] },
];

const donutViewModes: VariationViewMode[] = [
  { label: 'No added labels', value: 'none' },
  { label: 'Direct labels', value: 'direct' },
  { label: 'Advanced labels', value: 'advanced' },
];

const isSemicircleVariation = ({ coverage }: Variation): boolean => coverage.includes('variant=semicircle');

const getLargestSeries = (data: DonutVariationDatum[]): string => getLargestDonutSeries(data, 1)[0];
const getSmallestSeries = (data: DonutVariationDatum[]): string =>
  [...data].sort((a, b) => a.value - b.value)[0]?.series;

const standardDonutData = donutVariationDatasets.standard as DonutVariationDatum[];
const unsortedDonutData = ['Safari', 'Other', 'Chrome', 'Unknown', 'Firefox', 'Brave', 'Opera'].map(
  (series) => standardDonutData.find((datum) => datum.series === series) as DonutVariationDatum
);
const inspectExcludedDonutData = standardDonutData.map((datum) => ({
  ...datum,
  excludeFromInspect: datum.series === 'Other',
}));

const donutVariationFilters: VariationFilter[] = [
  { label: 'All', value: 'all', matches: () => true },
  { label: 'Full', value: 'full', matches: (variation) => !isSemicircleVariation(variation) },
  { label: 'Semicircle', value: 'semicircle', matches: isSemicircleVariation },
];

const getDonutContainerSize = (diameter: number, viewMode?: string): number =>
  viewMode === 'none' ? diameter + 2 * DONUT_BASE_PADDING : getContainerWidthForDiameter(diameter);

const donutSizePresetGroups: VariationSizePresetGroup[] = [
  { label: 'Full', resolvePresetSize: getDonutContainerSize },
  { label: 'Semicircle', resolvePresetSize: (diameter) => getDonutContainerSize(diameter, 'none') },
];

const getEffectiveDonutDiameter = (containerSize: number, viewMode?: string): number => {
  if (viewMode === 'none') {
    return containerSize - 2 * DONUT_BASE_PADDING;
  }
  return Math.max(0, getEffectiveDiameter(containerSize));
};

type DonutChartOverrides = Omit<Partial<ChartProps>, 'children' | 'data'>;

interface DonutVariationChartProps extends Pick<DonutProps, 'children'> {
  data?: ChartData[];
  donutProps?: DonutProps;
  /** Chart prop overrides; functions receive the active dataset. */
  chartProps?: DonutChartOverrides | ((data: DonutVariationDatum[]) => DonutChartOverrides);
  emphasizedItemCount?: number;
  /** Chart-level siblings (Legend, Title) rendered next to the Donut. */
  siblings?: (data: DonutVariationDatum[]) => ReactNode;
  size?: number;
}

const DonutVariationChart = ({
  data,
  donutProps,
  children,
  chartProps: chartPropOverrides,
  emphasizedItemCount,
  siblings,
  size,
}: DonutVariationChartProps): ReactElement => {
  const selectedDataset = useVariationDataset();
  const dashboardSize = useVariationSize();
  const viewMode = useVariationViewMode();
  const animationTypes = useVariationAnimationTypes();
  const renderer = useVariationRenderer();
  if (!selectedDataset || !(selectedDataset in donutVariationDatasets)) {
    throw new Error(`Unknown Donut variation dataset: ${selectedDataset}`);
  }
  const chartData = data ?? donutVariationDatasets[selectedDataset as DonutVariationDatasetName];
  const chartSize = size ?? dashboardSize;
  const emphasizedItems =
    emphasizedItemCount === undefined
      ? donutProps?.emphasizedItems
      : getLargestDonutSeries(chartData as DonutVariationDatum[], emphasizedItemCount);
  const chartHeight = donutProps?.variant === 'semicircle' ? chartSize / 2 + DONUT_BASE_PADDING : chartSize;
  const chartProps = useChartProps({ data: chartData, width: 'auto', height: chartHeight, minWidth: 0, minHeight: 0 });
  const overrides =
    typeof chartPropOverrides === 'function'
      ? chartPropOverrides(chartData as DonutVariationDatum[])
      : chartPropOverrides;
  let dashboardSegmentLabel: ReactElement | null = null;
  if (viewMode === 'direct') {
    dashboardSegmentLabel = <SegmentLabel value valueFormat="shortNumber" />;
  } else if (viewMode === 'advanced') {
    dashboardSegmentLabel = <SegmentLabel percent showValueRow swatch value={false} />;
  }
  return (
    <div style={{ width: '100%', minWidth: 0 }}>
      <Chart {...chartProps} animationTypes={animationTypes} renderer={renderer} {...overrides}>
        {siblings?.(chartData as DonutVariationDatum[])}
        <Donut {...donutProps} emphasizedItems={emphasizedItems}>
          {children}
          {dashboardSegmentLabel}
        </Donut>
      </Chart>
    </div>
  );
};

const DonutPointerVariation = (): ReactElement => {
  const [lastEvent, setLastEvent] = useState('Hover, click, or right-click a segment or label');
  return (
    <>
      <DonutVariationChart
        data={[
          { id: 'alpha', series: 'Alpha', value: 60, shareLabel: '60,0 %' },
          { id: 'beta', series: 'Beta', value: 40, shareLabel: '40,0 %' },
        ]}
        chartProps={{ idKey: 'id' }}
        donutProps={{
          onMouseOver: (datum) => setLastEvent(`Enter: ${datum.id}`),
          onMouseOut: (datum) => setLastEvent(`Leave: ${datum.id}`),
          onClick: (datum) => setLastEvent(`Click: ${datum.id}`),
          onContextMenu: (event, datum) => setLastEvent(`Context: ${datum.id} at ${event.clientX}, ${event.clientY}`),
        }}
      >
        <DonutSummary label="Total" valueText="100 units" />
        <SegmentLabel labelKey="shareLabel" value={false} percent={false} />
      </DonutVariationChart>
      <output>{lastEvent}</output>
    </>
  );
};

const baseDonutVariations: Variation[] = [
  {
    id: 'defaults',
    title: 'Defaults',
    description: 'Uses the default metric, color, hole ratio, and boolean mode.',
    dataset: 'canonical',
    coverage: ['metric=value', 'color=series', 'holeRatio=0.85', 'isBoolean=false'],
    render: () => <DonutVariationChart />,
  },
  {
    id: 'sort-order-data',
    title: 'Source segment order',
    description: 'Keeps the original segment order instead of sorting largest-first.',
    dataset: 'unsorted',
    usesDashboardDataset: false,
    coverage: ['sortOrder=data'],
    render: () => <DonutVariationChart data={unsortedDonutData} donutProps={{ sortOrder: 'data' }} />,
  },
  {
    id: 'pie',
    title: 'Pie',
    description: 'Removes the inner radius completely.',
    dataset: 'canonical',
    coverage: ['holeRatio=0'],
    render: () => <DonutVariationChart donutProps={{ holeRatio: 0 }} />,
  },
  {
    id: 'wide-ring',
    title: 'Wide ring',
    description: 'Exercises a non-default inner-to-outer radius ratio.',
    dataset: 'canonical',
    coverage: ['holeRatio=0.5'],
    render: () => <DonutVariationChart donutProps={{ holeRatio: 0.5 }} />,
  },
  {
    id: 'boolean',
    title: 'Boolean donut',
    description: 'Displays the first of two values as a percentage and forces the remainder to gray.',
    dataset: 'boolean',
    usesDashboardDataset: false,
    coverage: ['isBoolean=true'],
    render: () => (
      <DonutVariationChart
        data={booleanDonutData}
        chartProps={{ colors: ['green-800'] }}
        donutProps={{ color: 'id', isBoolean: true, metric: 'value' }}
      >
        <DonutSummary label="Success rate" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'emphasized-single',
    title: 'Single emphasized item',
    description: 'Keeps one categorical segment in color and swaps all remaining segments to gray.',
    dataset: 'canonical',
    coverage: ['emphasizedItems=[Chrome]'],
    render: () => (
      <DonutVariationChart emphasizedItemCount={1}>
        <SegmentLabel valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'emphasized-multiple',
    title: 'Multiple emphasized items',
    description: 'Keeps multiple categorical segments in color and swaps all remaining segments to gray.',
    dataset: 'canonical',
    coverage: ['emphasizedItems=[Chrome,Firefox]'],
    render: () => (
      <DonutVariationChart emphasizedItemCount={2}>
        <SegmentLabel valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'hidden-deemphasized-labels',
    title: 'Hidden de-emphasized labels',
    description: 'Shows the emphasized label treatment while suppressing labels for all gray segments.',
    dataset: 'canonical',
    coverage: ['hideDeemphasizedLabels=true', 'labelMode=emphasized', 'labelMode=deemphasized'],
    render: () => (
      <DonutVariationChart donutProps={{ hideDeemphasizedLabels: true }} emphasizedItemCount={1}>
        <SegmentLabel labelMode="emphasized" percent swatch value={false} />
        <SegmentLabel labelMode="deemphasized" value valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-format',
    title: 'Formatted summary',
    description: 'Shows a labeled center value with an explicit number format.',
    dataset: 'canonical',
    coverage: ['DonutSummary.label', 'DonutSummary.numberFormat'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary label="Visitors" numberFormat="standardNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-value-text',
    title: 'Externally formatted summary',
    description: 'Keeps a supplied center value when all metrics are zero.',
    dataset: 'zero-values',
    usesDashboardDataset: false,
    coverage: ['DonutSummary.valueText'],
    render: () => (
      <DonutVariationChart data={zeroDonutData} donutProps={{ color: 'browser', metric: 'count' }}>
        <DonutSummary label="Total" valueText="No units" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'compact-label-space',
    title: 'Compact measured labels',
    description: 'Fills a short, wide plot using measured labels without an extra proportional margin.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Donut.labelSpaceRatio'],
    render: () => (
      <DonutVariationChart
        data={[
          { series: 'Alpha', value: 60, share: '60.0%' },
          { series: 'Beta', value: 40, share: '40.0%' },
        ]}
        chartProps={{ width: 274, height: 180 }}
        donutProps={{ labelSpaceRatio: 0 }}
      >
        <SegmentLabel labelKey="share" value={false} percent={false} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'compact-value-labels',
    title: 'Compact formatted values',
    description: 'Reserves complete supplied numeric labels with larger, stronger primary text.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Donut.labelSpaceRatio', 'SegmentLabel.labelKey', 'SegmentLabel.fontSize', 'SegmentLabel.fontWeight'],
    render: () => (
      <DonutVariationChart
        data={Array.from({ length: 5 }, (_, index) => ({
          series: String(index),
          value: 20,
          formattedValue: '20,000,000',
        }))}
        chartProps={{ width: 350, height: 274 }}
        donutProps={{ labelSpaceRatio: 0 }}
      >
        <SegmentLabel labelKey="formattedValue" value={false} percent={false} fontSize={12} fontWeight={600} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-fitted-value',
    title: 'Fitted summary value',
    description: 'Shrinks a long supplied total before truncating, with a readable 12px minimum.',
    dataset: 'canonical',
    coverage: ['DonutSummary.valueText'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary valueText="888,888,888" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-all-hidden',
    title: 'Supplied summary with all segments hidden',
    description: 'Keeps the supplied summary while the chart displays an empty ring.',
    dataset: 'canonical',
    coverage: ['DonutSummary.valueText', 'Chart.hiddenSeries=[all]'],
    render: () => (
      <DonutVariationChart chartProps={(data) => ({ hiddenSeries: data.map(({ series }) => series) })}>
        <DonutSummary label="Total" valueText="100 units" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-hidden-value',
    title: 'Summary without value',
    description: 'Keeps the center label while hiding the calculated metric.',
    dataset: 'canonical',
    coverage: ['DonutSummary.hideValue=true'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary hideValue label="Visitors" valueText="Hidden override" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-label-spacing',
    title: 'Spaced summary label',
    description: 'Adds room between the supplied value and its caption.',
    dataset: 'canonical',
    coverage: ['DonutSummary.labelGap'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary label="Average time on site" valueText="3m 42s" labelGap={6} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-hidden-label',
    title: 'Summary without caption',
    description: 'Centers the value while retaining fit reporting for an external caption.',
    dataset: 'canonical',
    coverage: ['DonutSummary.hideLabel'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary label="Average time on site" valueText="3m 42s" hideLabel />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-positive-delta',
    title: 'Positive summary delta',
    description: 'Adds a positive sentiment delta below the center summary.',
    dataset: 'canonical',
    coverage: ['DonutSummary.delta>0'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary delta={0.025} label="Visitors" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'summary-negative-delta',
    title: 'Negative summary delta',
    description: 'Adds a negative sentiment delta without a summary label.',
    dataset: 'canonical',
    coverage: ['DonutSummary.delta<0', 'DonutSummary.label=undefined'],
    render: () => (
      <DonutVariationChart>
        <DonutSummary delta={-0.074} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-value',
    title: 'SegmentLabel defaults',
    description: 'Shows the category and metric value using every default SegmentLabel option.',
    dataset: 'canonical',
    coverage: [
      'value=true',
      'valueFormat=standardNumber',
      'percent=false',
      'swatch=false',
      'showValueRow=false',
      'showTotal=false',
    ],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-value-format',
    title: 'Segment value format',
    description: 'Formats the primary segment metric using compact notation.',
    dataset: 'canonical',
    coverage: ['valueFormat=shortNumber'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-percent',
    title: 'Segment percentage',
    description: 'Replaces the primary metric value with the default whole-number percentage.',
    dataset: 'canonical',
    coverage: ['percent=true', 'percentFormat=.0%', 'value=false'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel percent value={false} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-percent-format',
    title: 'Percentage format',
    description: 'Shows percentages with one decimal place.',
    dataset: 'canonical',
    coverage: ['percent=true', 'percentFormat=.1%', 'value=false'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel percent percentFormat=".1%" value={false} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-swatch',
    title: 'Segment swatch',
    description: 'Adds the segment color swatch without enabling a secondary value row.',
    dataset: 'canonical',
    coverage: ['swatch=true', 'showValueRow=false'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel swatch value={false} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-value-row',
    title: 'Secondary value row',
    description: 'Moves the segment metric to a dedicated detail row below the category.',
    dataset: 'canonical',
    coverage: ['showValueRow=true', 'showTotal=false', 'value=false'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel showValueRow value={false} valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-total',
    title: 'Secondary value row with total',
    description: 'Appends the donut total to each segment value in the detail row.',
    dataset: 'canonical',
    coverage: ['showValueRow=true', 'showTotal=true', 'value=false'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel showTotal showValueRow value={false} valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-key',
    title: 'Alternate segment label key',
    description: 'Reads visible labels from a field other than the donut color facet.',
    dataset: 'canonical',
    coverage: ['labelKey=displayName', 'value=false'],
    render: () => (
      <DonutVariationChart>
        <SegmentLabel labelKey="displayName" value={false} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'segment-label-modes',
    title: 'Emphasized and de-emphasized label modes',
    description: 'Uses separate label treatments for the colored segment and the remaining gray segments.',
    dataset: 'canonical',
    coverage: ['labelMode=emphasized', 'labelMode=deemphasized'],
    render: () => (
      <DonutVariationChart donutProps={{ hideDeemphasizedLabels: false }} emphasizedItemCount={1}>
        <SegmentLabel labelMode="emphasized" percent showValueRow swatch value={false} />
        <SegmentLabel labelMode="deemphasized" value valueFormat="shortNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'pointer-callbacks',
    title: 'Pointer callbacks and formatted labels',
    description: 'Arc and label callbacks work without inspect; the summary is not a hit target.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['onClick', 'onMouseOver', 'onMouseOut', 'onContextMenu', 'SegmentLabel.labelKey=shareLabel'],
    render: () => <DonutPointerVariation />,
  },
  {
    id: 'interactive-children',
    title: 'Inspect and popover',
    description: 'Hover a segment for inspect content and click it for the persistent popover.',
    dataset: 'canonical',
    coverage: ['ChartInspect', 'ChartPopover'],
    render: () => (
      <DonutVariationChart>
        <ChartInspect />
        <ChartPopover width="auto" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'named-interactive',
    title: 'Named donut with inspect',
    description: 'Sets a custom mark name; hover and click must still drive inspect and popover.',
    dataset: 'canonical',
    coverage: ['name=browserShare', 'ChartInspect', 'ChartPopover'],
    render: () => (
      <DonutVariationChart donutProps={{ name: 'browserShare' }}>
        <ChartInspect />
        <ChartPopover width="auto" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'inspect-exclude-keys',
    title: 'Inspect with excluded data',
    description: 'Hovering the "Other" segment shows no inspect because its excludeFromInspect flag is true.',
    dataset: 'standard',
    usesDashboardDataset: false,
    coverage: ['ChartInspect.excludeDataKeys=[excludeFromInspect]'],
    render: () => (
      <DonutVariationChart data={inspectExcludedDonutData}>
        <ChartInspect excludeDataKeys={['excludeFromInspect']} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'popover-right-click',
    title: 'Right-click popover',
    description: 'Opens the popover on right click instead of left click.',
    dataset: 'canonical',
    coverage: ['ChartPopover.rightClick=true'],
    render: () => (
      <DonutVariationChart>
        <ChartPopover rightClick width="auto" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'zero-values',
    title: 'All-zero values',
    description: 'Confirms child configurations remain legible when every metric value is zero.',
    dataset: 'zero-values',
    usesDashboardDataset: false,
    coverage: ['empty-state ring', 'DonutSummary', 'SegmentLabel'],
    render: () => (
      <DonutVariationChart data={zeroDonutData} donutProps={{ color: 'browser', metric: 'count' }}>
        <DonutSummary label="Visitors" />
        <SegmentLabel percent value />
      </DonutVariationChart>
    ),
  },
  {
    id: 'semicircle',
    title: 'Semicircle',
    description: 'Bottom-aligns a top-half arc using the same size-tier breakpoints as a full-circle donut.',
    dataset: 'canonical',
    coverage: ['variant=semicircle'],
    render: () => <DonutVariationChart donutProps={{ variant: 'semicircle' }} />,
  },
  {
    id: 'semicircle-formatted-summary',
    title: 'Semicircle with formatted summary',
    description: 'Adds a labeled and explicitly formatted summary to the semicircle.',
    dataset: 'canonical',
    coverage: ['variant=semicircle', 'DonutSummary.label', 'DonutSummary.numberFormat'],
    render: () => (
      <DonutVariationChart donutProps={{ variant: 'semicircle' }}>
        <DonutSummary label="Visitors" numberFormat="standardNumber" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'semicircle-negative-delta',
    title: 'Semicircle with negative delta',
    description: 'Keeps a negative delta at the bottom and shifts the value up without a summary label.',
    dataset: 'canonical',
    coverage: ['variant=semicircle', 'DonutSummary.delta<0', 'DonutSummary.label=undefined'],
    render: () => (
      <DonutVariationChart donutProps={{ variant: 'semicircle' }}>
        <DonutSummary delta={-0.074} />
      </DonutVariationChart>
    ),
  },
  {
    id: 'semicircle-hidden-value-summary',
    title: 'Semicircle with label only',
    description: 'Hides the summary value while retaining its label.',
    dataset: 'canonical',
    coverage: ['variant=semicircle', 'DonutSummary.label', 'DonutSummary.hideValue=true'],
    render: () => (
      <DonutVariationChart donutProps={{ variant: 'semicircle' }}>
        <DonutSummary hideValue label="Visitors" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'semicircle-all-summary-options',
    title: 'Semicircle with all summary options',
    description: 'Shows all summary options at M and larger; actual XS/S tiers hide the delta without reserving a row.',
    dataset: 'canonical',
    coverage: [
      'variant=semicircle',
      'DonutSummary.delta>0',
      'DonutSummary.label',
      'DonutSummary.numberFormat',
      'DonutSummary.hideValue=false',
    ],
    render: () => (
      <DonutVariationChart donutProps={{ variant: 'semicircle' }}>
        <DonutSummary delta={0.025} hideValue={false} label="Visitors" numberFormat="standardNumber" />
      </DonutVariationChart>
    ),
  },
];

const legendVariations: Variation[] = [
  {
    id: 'legend-wrapped-labels',
    title: 'Wrapped legend labels',
    description: 'Wraps long chart-internal labels to a bounded number of lines.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.labelWrap'],
    render: () => <WrappedLabels {...WrappedLabels.args} />,
  },
  {
    id: 'legend-standalone-paginated',
    title: 'Measured standalone pages',
    description: 'Chooses preferred columns from measured labels, wraps text, and limits pages to two rows.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.preferredColumns', 'Legend.maxRows', 'Legend.labelWrap', 'Legend.onPagesChange'],
    render: () => <PaginatedLegendExample />,
  },
  {
    id: 'legend-standalone-columns',
    title: 'Aligned standalone columns',
    description: 'Keeps incomplete legend rows aligned with the first row.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.labelLimit'],
    render: () => <AlignedRows />,
  },
  {
    id: 'legend-standalone-page',
    title: 'Standalone legend page',
    description: 'Excludes entries from the legend without hiding their wedges.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.hiddenEntries'],
    render: () => <SharedLegendExample {...Page.args} />,
  },
  {
    id: 'legend-standalone',
    title: 'Shared standalone legend',
    description: 'One controlled legend hides the same series across two independent donuts.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.items', 'Legend.hiddenSeries', 'Legend.onClick'],
    render: () => <SharedLegendExample position="top" align="middle" />,
  },
  {
    id: 'legend-standalone-side',
    title: 'Standalone side legend',
    description: 'Centers a shared vertical legend beside two donuts.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.items', 'Legend.position=left', 'Legend.align=middle'],
    render: () => <SharedLegendExample position="left" align="middle" />,
  },
  {
    id: 'legend-standalone-context',
    title: 'Standalone context dialog',
    description: 'Right-click or press Shift+F10 on an entry to open its context dialog.',
    dataset: 'canonical',
    usesDashboardDataset: false,
    coverage: ['Legend.renderContextMenu'],
    render: () => <SharedLegendExample {...ContextMenu.args} />,
  },
  {
    id: 'legend-default',
    title: 'Legend defaults',
    description: 'Adds a Legend with every default; it renders below the donut.',
    dataset: 'canonical',
    coverage: ['Legend', 'Legend.position=bottom'],
    render: () => <DonutVariationChart siblings={() => <Legend />} />,
  },
  {
    id: 'legend-right-title',
    title: 'Side legend with title',
    description: 'Places a titled legend to the right of the donut.',
    dataset: 'canonical',
    coverage: ['Legend.position=right', 'Legend.title'],
    render: () => <DonutVariationChart siblings={() => <Legend position="right" title="Browsers" />} />,
  },
  {
    id: 'legend-highlight',
    title: 'Legend highlight',
    description: 'Hovering a legend entry highlights the matching segment.',
    dataset: 'canonical',
    coverage: ['Legend.highlight=true'],
    render: () => <DonutVariationChart siblings={() => <Legend highlight />} />,
  },
  {
    id: 'legend-toggleable',
    title: 'Toggleable legend',
    description: 'Starts with the largest series hidden; click entries to hide or show segments.',
    dataset: 'canonical',
    coverage: ['Legend.isToggleable=true', 'Legend.defaultHiddenSeries=[largest]'],
    render: () => (
      <DonutVariationChart
        siblings={(data) => <Legend defaultHiddenSeries={[getLargestSeries(data)]} isToggleable />}
      />
    ),
  },
  {
    id: 'legend-labels',
    title: 'Custom legend labels',
    description: 'Replaces series names with display names truncated at 80px.',
    dataset: 'canonical',
    coverage: ['Legend.legendLabels', 'Legend.labelLimit=80'],
    render: () => (
      <DonutVariationChart
        siblings={(data) => (
          <Legend
            labelLimit={80}
            legendLabels={data.map(({ series, displayName }) => ({ seriesName: series, label: displayName }))}
          />
        )}
      />
    ),
  },
  {
    id: 'legend-hidden-entries',
    title: 'Hidden legend entry',
    description: 'Omits the smallest series from the legend while its segment still renders.',
    dataset: 'canonical',
    coverage: ['Legend.hiddenEntries=[smallest]'],
    render: () => <DonutVariationChart siblings={(data) => <Legend hiddenEntries={[getSmallestSeries(data)]} />} />,
  },
  {
    id: 'legend-descriptions',
    title: 'Legend descriptions',
    description: 'Hover a legend entry to see its description tooltip.',
    dataset: 'canonical',
    coverage: ['Legend.descriptions'],
    render: () => (
      <DonutVariationChart
        siblings={(data) => (
          <Legend
            descriptions={data.map(({ series, displayName }) => ({
              seriesName: series,
              description: `${displayName} share of visits`,
            }))}
          />
        )}
      />
    ),
  },
];

const chartVariations: Variation[] = [
  {
    id: 'chart-title',
    title: 'Chart title',
    description: 'Adds a Title sibling above the donut.',
    dataset: 'canonical',
    coverage: ['Title.text'],
    render: () => <DonutVariationChart siblings={() => <Title text="Browser share" />} />,
  },
  {
    id: 'controlled-hidden-series',
    title: 'Controlled hidden series',
    description: 'Hides the largest series through the Chart hiddenSeries prop.',
    dataset: 'canonical',
    coverage: ['Chart.hiddenSeries=[largest]'],
    render: () => (
      <DonutVariationChart
        chartProps={(data) => ({ hiddenSeries: [getLargestSeries(data)] })}
        siblings={() => <Legend />}
      />
    ),
  },
  {
    id: 'controlled-highlighted-series',
    title: 'Controlled highlighted series',
    description: 'Highlights the largest series through the Chart highlightedSeries prop.',
    dataset: 'canonical',
    coverage: ['Chart.highlightedSeries=largest'],
    render: () => <DonutVariationChart chartProps={(data) => ({ highlightedSeries: getLargestSeries(data) })} />,
  },
  {
    id: 'controlled-highlighted-item',
    title: 'Controlled highlighted item',
    description: 'Highlights the largest segment by id using idKey="series" and highlightedItem.',
    dataset: 'canonical',
    coverage: ['Chart.idKey=series', 'Chart.highlightedItem=largest'],
    render: () => (
      <DonutVariationChart chartProps={(data) => ({ idKey: 'series', highlightedItem: getLargestSeries(data) })} />
    ),
  },
  {
    id: 'dark-background',
    title: 'Dark color scheme',
    description: 'Renders labels and summary on a dark background.',
    dataset: 'canonical',
    coverage: ['Chart.colorScheme=dark', 'Chart.backgroundColor=gray-25'],
    render: () => (
      <DonutVariationChart chartProps={{ backgroundColor: 'gray-25', colorScheme: 'dark' }}>
        <DonutSummary label="Visitors" />
        <SegmentLabel percent />
      </DonutVariationChart>
    ),
  },
  {
    id: 'locale',
    title: 'German locale',
    description: 'Formats summary and segment values with de-DE separators.',
    dataset: 'canonical',
    coverage: ['Chart.locale=de-DE'],
    render: () => (
      <DonutVariationChart chartProps={{ locale: 'de-DE' }}>
        <DonutSummary label="Besucher" numberFormat="standardNumber" />
        <SegmentLabel percent percentFormat=".1%" />
      </DonutVariationChart>
    ),
  },
  {
    id: 'empty-state',
    title: 'Empty data',
    description: 'Shows the empty state text when data is an empty array.',
    dataset: 'empty',
    usesDashboardDataset: false,
    coverage: ['Chart.emptyStateText', 'data=[]'],
    render: () => <DonutVariationChart chartProps={{ emptyStateText: 'No browser data' }} data={[]} />,
  },
  {
    id: 'loading',
    title: 'Loading',
    description: 'Shows the loading spinner in place of the donut.',
    dataset: 'canonical',
    coverage: ['Chart.loading=true'],
    render: () => <DonutVariationChart chartProps={{ loading: true }} />,
  },
];

const semicircleVariations: Variation[] = [
  {
    id: 'semicircle-sort-order-data',
    title: 'Semicircle in data order',
    description: 'Keeps the unsorted source order instead of sorting segments largest-first.',
    dataset: 'unsorted',
    usesDashboardDataset: false,
    coverage: ['variant=semicircle', 'sortOrder=data'],
    render: () => (
      <DonutVariationChart data={unsortedDonutData} donutProps={{ sortOrder: 'data', variant: 'semicircle' }} />
    ),
  },
];

export const donutVariations: Variation[] = [
  ...baseDonutVariations,
  ...semicircleVariations,
  ...legendVariations,
  ...chartVariations,
];

export const DonutDashboard = (): ReactElement => (
  <VariationDashboard
    variations={donutVariations}
    coverage={dashboard.coverage}
    chartType="Donut"
    datasets={donutDatasetOptions}
    filters={donutVariationFilters}
    getSizeDescription={(size, viewMode) =>
      `Full-circle diameter: ${Math.round(
        getEffectiveDonutDiameter(size, viewMode)
      )}px; both variants fill the container width, with ${DONUT_BASE_PADDING}px minimum padding on each side.`
    }
    initialSize={getDonutContainerSize(200, 'none')}
    initialDataset="standard"
    initialFilter="all"
    initialViewMode="none"
    sizeAxis="width"
    sizePresetGroups={donutSizePresetGroups}
    sizePresets={donutSizePresets}
    animationControls={['hover', 'drawIn']}
    viewModes={donutViewModes}
  />
);

const donutCoverage: PropCoverage<DonutProps> = {
  children: ['summary-format', 'segment-label-value', 'interactive-children'],
  color: ['defaults', 'boolean'],
  emphasizedItems: ['emphasized-single', 'emphasized-multiple'],
  hideDeemphasizedLabels: ['hidden-deemphasized-labels'],
  holeRatio: ['defaults', 'pie', 'wide-ring'],
  isBoolean: ['boolean'],
  labelSpaceRatio: ['compact-label-space', 'compact-value-labels'],
  metric: ['defaults', 'boolean'],
  name: ['named-interactive'],
  onClick: ['pointer-callbacks'],
  onMouseOver: ['pointer-callbacks'],
  onMouseOut: ['pointer-callbacks'],
  onContextMenu: ['pointer-callbacks'],
  sortOrder: ['defaults', 'sort-order-data', 'semicircle', 'semicircle-sort-order-data'],
  variant: ['semicircle'],
};

const donutSummaryCoverage: PropCoverage<DonutSummaryProps> = {
  delta: [
    'summary-positive-delta',
    'summary-negative-delta',
    'semicircle-negative-delta',
    'semicircle-all-summary-options',
  ],
  hideLabel: ['summary-hidden-label'],
  hideValue: ['summary-hidden-value', 'semicircle-hidden-value-summary'],
  label: ['summary-format', 'summary-negative-delta'],
  labelGap: ['summary-label-spacing'],
  numberFormat: ['summary-format', 'semicircle-formatted-summary', 'locale'],
  valueText: [
    'summary-value-text',
    'summary-fitted-value',
    'summary-all-hidden',
    'summary-hidden-value',
    'pointer-callbacks',
  ],
};

const segmentLabelCoverage: PropCoverage<SegmentLabelProps> = {
  fontSize: ['compact-value-labels'],
  fontWeight: ['compact-value-labels'],
  labelKey: ['segment-label-key', 'pointer-callbacks'],
  labelMode: ['segment-label-modes', 'hidden-deemphasized-labels'],
  percent: ['segment-label-percent'],
  percentFormat: ['segment-label-percent-format', 'locale'],
  showTotal: ['segment-label-total'],
  showValueRow: ['segment-label-value-row'],
  swatch: ['segment-label-swatch'],
  value: ['segment-label-value'],
  valueFormat: ['segment-label-value-format'],
};

const chartInspectCoverage: SiblingCoverage<ChartInspectProps> = {
  children: ['interactive-children', 'named-interactive'],
  excludeDataKeys: ['inspect-exclude-keys'],
  highlightBy: { skip: 'Not read by the Donut spec builder' },
  targets: { skip: 'Not read by the Donut spec builder' },
};

const chartPopoverCoverage: SiblingCoverage<ChartPopoverProps> = {
  children: ['interactive-children', 'named-interactive'],
  rightClick: ['popover-right-click'],
  width: ['interactive-children'],
};

const legendCoverage: SiblingCoverage<LegendProps> = {
  preferredColumns: ['legend-standalone-paginated'],
  maxRows: ['legend-standalone-paginated'],
  labelWrap: ['legend-standalone-paginated', 'legend-wrapped-labels'],
  onPagesChange: ['legend-standalone-paginated'],
  items: ['legend-standalone'],
  hiddenSeries: ['legend-standalone'],
  align: ['legend-standalone-side'],
  renderContextMenu: ['legend-standalone-context'],
  colorScheme: { skip: 'Standalone color schemes are covered by Legend component tests and Storybook controls' },
  dataTestId: { skip: 'Test hook; does not change visualization behavior' },
  defaultHiddenSeries: ['legend-toggleable'],
  descriptions: ['legend-descriptions'],
  hiddenEntries: ['legend-hidden-entries'],
  highlight: ['legend-highlight'],
  isToggleable: ['legend-toggleable'],
  labelLimit: ['legend-labels'],
  legendLabels: ['legend-labels'],
  position: ['legend-default', 'legend-right-title'],
  title: ['legend-right-title'],
};

const titleCoverage: SiblingCoverage<TitleProps> = {
  text: ['chart-title'],
};

const chartCoverage: SiblingCoverage<ChartProps> = {
  animations: { skip: 'Covered by the dashboard animation switches' },
  animationTypes: { skip: 'Covered by the dashboard animation switches' },
  backgroundColor: ['dark-background'],
  colors: ['boolean'],
  colorScheme: ['dark-background'],
  emptyStateText: ['empty-state'],
  hiddenSeries: ['controlled-hidden-series', 'summary-all-hidden'],
  highlightedItem: ['controlled-highlighted-item'],
  highlightedSeries: ['controlled-highlighted-series'],
  idKey: ['controlled-highlighted-item'],
  loading: ['loading'],
  locale: ['locale'],
  renderer: { skip: 'Covered by the dashboard Renderer control' },
};

export const dashboard: DashboardDefinition = {
  chartType: 'Donut',
  variations: donutVariations,
  coverage: {
    Donut: donutCoverage,
    DonutSummary: donutSummaryCoverage,
    SegmentLabel: segmentLabelCoverage,
    ChartInspect: chartInspectCoverage,
    ChartPopover: chartPopoverCoverage,
    Legend: legendCoverage,
    Title: titleCoverage,
    Chart: chartCoverage,
  },
};
