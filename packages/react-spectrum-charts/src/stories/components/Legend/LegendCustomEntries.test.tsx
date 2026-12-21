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
import { FADE_FACTOR } from '@spectrum-charts/constants';
import { spectrumColors } from '@spectrum-charts/themes';

import {
  clickNthElement,
  findAllMarksByGroupName,
  findChart,
  getAllLegendEntries,
  getAllLegendSymbols,
  hoverNthElement,
  render,
  screen,
  within,
} from '../../../test-utils';
import '../../../test-utils/__mocks__/matchMedia.mock';
import {
  BarHover,
  CompactDodgedBars,
  ControlledHiddenSeries,
  HighlightedCustomEntryBars,
  ToggleableWithHighlight,
} from './LegendCustomEntries.story';

const colors = spectrumColors.light;

// legend entries: Windows, Mac, Other, Linux, Firefox on Windows, Firefox group, Safari on Windows
// bars: Chrome 0-3, Firefox 4-7, Safari 8-11, Edge 12-15 (Windows, Mac, Other, Linux in each)
describe('Legend customEntryKey', () => {
  test('adds custom entries after the series entries with the next colors', async () => {
    render(<ToggleableWithHighlight {...ToggleableWithHighlight.args} />);
    const chart = await findChart();

    expect(getAllLegendEntries(chart)).toHaveLength(7);
    expect(screen.getByText('Firefox on Windows (single bar)')).toBeInTheDocument();
    expect(screen.getByText('Firefox (all OS)')).toBeInTheDocument();
    expect(screen.getByText('Safari on Windows (single bar)')).toBeInTheDocument();
    const symbols = getAllLegendSymbols(chart);
    expect(symbols[3]).toHaveAttribute('fill', colors['categorical-400']);
    expect(symbols[4]).toHaveAttribute('fill', colors['categorical-500']);
    expect(symbols[5]).toHaveAttribute('fill', colors['categorical-600']);
    expect(symbols[6]).toHaveAttribute('fill', colors['categorical-700']);

    // no extra bars or slots are added; custom bars keep their place and use the custom color
    const bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(16);
    // Chrome and Edge keep their series colors
    ['categorical-100', 'categorical-200', 'categorical-300', 'categorical-400'].forEach((color, i) => {
      expect(bars[i]).toHaveAttribute('fill', colors[color]);
      expect(bars[12 + i]).toHaveAttribute('fill', colors[color]);
    });
    // Firefox on Windows uses its first (most specific) entry color
    expect(bars[4]).toHaveAttribute('fill', colors['categorical-500']);
    // rest of the Firefox group
    expect(bars[5]).toHaveAttribute('fill', colors['categorical-600']);
    expect(bars[7]).toHaveAttribute('fill', colors['categorical-600']);
    // Safari on Windows only
    expect(bars[8]).toHaveAttribute('fill', colors['categorical-700']);
    expect(bars[9]).toHaveAttribute('fill', colors['categorical-200']);
  });

  test('hiding a single bar entry only hides that bar', async () => {
    render(<ToggleableWithHighlight {...ToggleableWithHighlight.args} />);
    const chart = await findChart();

    // Firefox on Windows
    await clickNthElement(getAllLegendEntries(chart), 4);
    const bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(15);
    expect(bars.filter((bar) => bar.getAttribute('fill') === colors['categorical-500'])).toHaveLength(0);
  });

  test('hiding a group entry hides every bar in it, including bars with a more specific entry', async () => {
    render(<ToggleableWithHighlight {...ToggleableWithHighlight.args} />);
    const chart = await findChart();

    // Firefox group
    await clickNthElement(getAllLegendEntries(chart), 5);
    const bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(12);
    const fills = bars.map((bar) => bar.getAttribute('fill'));
    expect(fills).not.toContain(colors['categorical-500']);
    expect(fills).not.toContain(colors['categorical-600']);
  });

  test('hiding a series also hides its custom entry bars', async () => {
    render(<ToggleableWithHighlight {...ToggleableWithHighlight.args} />);
    const chart = await findChart();

    // Windows
    await clickNthElement(getAllLegendEntries(chart), 0);
    const bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(12);
    const fills = bars.map((bar) => bar.getAttribute('fill'));
    expect(fills).not.toContain(colors['categorical-500']);
    expect(fills).not.toContain(colors['categorical-700']);
  });

  test('controlled hiddenSeries supports custom entries', async () => {
    render(<ControlledHiddenSeries {...ControlledHiddenSeries.args} />);
    const chart = await findChart();

    let bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(15);

    // Safari on Windows
    await clickNthElement(getAllLegendEntries(chart), 6);
    bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(16);
  });

  test('hovering a legend group entry highlights every bar in the group', async () => {
    render(<ToggleableWithHighlight {...ToggleableWithHighlight.args} />);
    const chart = await findChart();

    // Firefox group
    await hoverNthElement(getAllLegendEntries(chart), 5);
    const bars = await findAllMarksByGroupName(chart, 'bar0');
    bars.forEach((bar, i) => expect(bar).toHaveAttribute('opacity', i >= 4 && i <= 7 ? '1' : `${FADE_FACTOR}`));
  });

  test('hovering a bar highlights that bar plus its series and all of its custom legend entries', async () => {
    render(<BarHover {...BarHover.args} />);
    const chart = await findChart();
    const bars = await findAllMarksByGroupName(chart, 'bar0');

    // Firefox / Windows
    await hoverNthElement(bars, 4);
    const tooltip = await screen.findByTestId('rsc-tooltip');
    expect(within(tooltip).getByText('Custom entries: Firefox on Windows, Firefox group')).toBeInTheDocument();

    bars.forEach((bar, i) => expect(bar).toHaveAttribute('opacity', i === 4 ? '1' : `${FADE_FACTOR}`));

    // Windows, Firefox on Windows and Firefox group are highlighted in the legend
    const symbols = getAllLegendSymbols(chart);
    symbols.forEach((symbol, i) =>
      expect(symbol).toHaveAttribute('opacity', [0, 4, 5].includes(i) ? '1' : `${FADE_FACTOR}`)
    );
  });

  test('compactDodgedBars collapses the slot of a hidden custom entry and keeps bar widths', async () => {
    // bar paths are relative to their dimension group, so this is the bar's x range within its cluster
    const getXRange = (bar: HTMLElement) => {
      const xs = [...(bar.getAttribute('d') ?? '').matchAll(/(-?[\d.]+),-?[\d.]+/g)].map((m) => Number(m[1]));
      return [Math.min(...xs), Math.max(...xs)];
    };
    render(<CompactDodgedBars {...CompactDodgedBars.args} />);
    const chart = await findChart();
    let bars = await findAllMarksByGroupName(chart, 'bar0');
    const chromeRanges = bars.slice(0, 4).map(getXRange);
    const [barStart, barEnd] = chromeRanges[0];
    const barWidth = barEnd - barStart;
    const step = chromeRanges[1][0] - chromeRanges[0][0];
    const clusterWidth = chromeRanges[3][1] - chromeRanges[0][0];

    // Firefox on Windows
    await clickNthElement(getAllLegendEntries(chart), 4);
    bars = await findAllMarksByGroupName(chart, 'bar0');
    expect(bars).toHaveLength(15);
    const firefoxRanges = bars.slice(4, 7).map(getXRange);
    // same bar width and spacing, no empty slot, and the remaining 3 bars are centered in the cluster
    firefoxRanges.forEach(([start, end], i) => {
      expect(end - start).toBeCloseTo(barWidth);
      expect(start).toBeCloseTo(firefoxRanges[0][0] + i * step);
    });
    expect(firefoxRanges[0][0]).toBeCloseTo((clusterWidth - (firefoxRanges[2][1] - firefoxRanges[0][0])) / 2);
    // other clusters are unchanged
    expect(bars.slice(0, 4).map(getXRange)).toEqual(chromeRanges);
  });

  test('clusters move to their new dimension positions when a whole cluster is hidden', async () => {
    render(<CompactDodgedBars {...CompactDodgedBars.args} />);
    const chart = await findChart();
    const getClusterXs = () =>
      [...chart.querySelectorAll('.role-scope.bar0_group > g')].map((group) =>
        Number(/translate\(([-\d.]+)/.exec(group.getAttribute('transform') ?? '')?.[1])
      );
    const initialXs = getClusterXs();
    expect(initialXs).toHaveLength(4);
    // Firefox group (hides every Firefox bar)
    await clickNthElement(getAllLegendEntries(chart), 5);
    const clusterXs = getClusterXs();
    expect(clusterXs).toHaveLength(3);
    // 3 evenly spaced clusters starting where Chrome was: Safari and Edge shift over to their new label positions
    const spacing = clusterXs[1] - clusterXs[0];
    expect(clusterXs[2] - clusterXs[1]).toBeCloseTo(spacing);
    expect(spacing).toBeGreaterThan(initialXs[1] - initialXs[0]);
  });

  test('controlled highlightedItem highlights the bars and only their most specific legend entries', async () => {
    render(<HighlightedCustomEntryBars {...HighlightedCustomEntryBars.args} />);
    const chart = await findChart();

    // Firefox / Windows and Safari / Windows
    const bars = await findAllMarksByGroupName(chart, 'bar0');
    bars.forEach((bar, i) => expect(bar).toHaveAttribute('opacity', [4, 8].includes(i) ? '1' : `${FADE_FACTOR}`));

    // Firefox on Windows and Safari on Windows (not the Firefox group or the Windows series)
    const symbols = getAllLegendSymbols(chart);
    symbols.forEach((symbol, i) =>
      expect(symbol).toHaveAttribute('opacity', [4, 6].includes(i) ? '1' : `${FADE_FACTOR}`)
    );
  });
});
