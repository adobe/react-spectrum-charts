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
import { FADE_FACTOR } from '@spectrum-charts/core-s2/constants';

import { ChartInspect } from '../../../components/index.js';
import {
  allElementsHaveAttributeValue,
  clickNthElement,
  findAllMarksByGroupName,
  findChart,
  findMarksByGroupName,
  getAllMarksByGroupName,
  hoverNthElement,
  render,
  screen,
  unhoverNthElement,
  waitFor,
  within,
} from '../../../test-utils/index.js';
import '../../../test-utils/__mocks__/matchMedia.mock.js';
import { Basic, HighlightBy, OnLine, SeriesValues } from './ChartInspect.story.js';

describe('ChartInspect', () => {
  // ChartInspect is not a real React component. This test provides coverage for sonarqube.
  test('ChartInspect pseudo element', () => {
    render(<ChartInspect />);
  });

  test('StackedBarChart renders properly', async () => {
    render(<Basic {...Basic.args} />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();

    const bars = await findAllMarksByGroupName(chart, 'bar0');

    await hoverNthElement(bars, 0);
    const inspect = await screen.findByTestId('rsc-tooltip');
    expect(inspect).toBeInTheDocument();
    expect(within(inspect).getByText('Operating system: Windows')).toBeInTheDocument();
    // opacity is now animated, so it settles asynchronously -- hence waitFor
    await waitFor(() => expect(bars[1].getAttribute('opacity')).toEqual(`${FADE_FACTOR}`));

    await unhoverNthElement(bars, 0);
    await waitFor(() => expect(bars[1].getAttribute('opacity')).toEqual('1'));
  });

  test('Line renders properly and hover works as expected', async () => {
    render(<OnLine {...OnLine.args} />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();

    const paths = await findAllMarksByGroupName(chart, 'line0_voronoi');

    await hoverNthElement(paths, 0);
    const inspect = await screen.findByTestId('rsc-tooltip');
    expect(inspect).toBeInTheDocument();
    expect(within(inspect).getByText('Nov 8')).toBeInTheDocument();

    const highlightRule = await findMarksByGroupName(chart, 'line0_hoverRule', 'line');
    expect(highlightRule).toBeInTheDocument();
    const highlightPoint = await findMarksByGroupName(chart, 'line0_point_highlight');
    expect(highlightPoint).toBeInTheDocument();

    await unhoverNthElement(paths, 0);
    expect(highlightRule).not.toBeInTheDocument();
    expect(highlightPoint).not.toBeInTheDocument();
  });

  test('Line inspect without children lists every visible series, ranked by value', async () => {
    render(<SeriesValues {...SeriesValues.args} />);
    const chart = await findChart();
    const paths = await findAllMarksByGroupName(chart, 'line0_voronoi');

    await hoverNthElement(paths, 0);
    const inspect = await screen.findByTestId('rsc-tooltip');
    const list = within(inspect).getByTestId('line-series-list');
    expect(within(list).getByText(/Nov 8, 2022/)).toBeInTheDocument();
    const rows = within(list).getAllByTestId('line-series-list-row');
    // Print starts hidden in the legend
    expect(rows).toHaveLength(15);
    expect(within(list).queryByText('Print')).not.toBeInTheDocument();
    const values = rows.map((row) => Number(row.lastChild?.textContent?.replaceAll(',', '')));
    expect(values).toStrictEqual([...values].sort((a, b) => b - a));
    expect(within(list).getByRole('list')).toHaveAttribute('data-columns', '2');
    expect(inspect.querySelectorAll('.is-hovered')).toHaveLength(1);
  });

  test('Line popover without children lists every visible series', async () => {
    render(<SeriesValues {...SeriesValues.args} />);
    const chart = await findChart();
    const paths = await findAllMarksByGroupName(chart, 'line0_voronoi');

    await clickNthElement(paths, 0);
    const popover = await screen.findByTestId('rsc-popover');
    expect(within(popover).getAllByTestId('line-series-list-row')).toHaveLength(15);
  });

  test('Dodged bar inspect opens on hover and bar is highlighted correctly', async () => {
    render(<HighlightBy {...HighlightBy.args} highlightBy="item" />);

    const chart = await findChart();
    expect(chart).toBeInTheDocument();
    const bars = getAllMarksByGroupName(chart, 'bar0');

    await hoverNthElement(bars, 4);
    const inspect = await screen.findByTestId('rsc-tooltip');
    expect(inspect).toBeInTheDocument();

    expect(within(inspect).getByText('Operating system: Mac')).toBeInTheDocument();
    expect(within(inspect).getByText('Browser: Firefox')).toBeInTheDocument();
    expect(within(inspect).getByText('Users: 3')).toBeInTheDocument();

    // opacity is now animated, so it settles asynchronously -- hence waitFor
    await waitFor(() => {
      expect(bars[0]).toHaveAttribute('opacity', `${FADE_FACTOR}`);
      expect(bars[4]).toHaveAttribute('opacity', '1');
    });

    await unhoverNthElement(bars, 4);
    await waitFor(() => expect(allElementsHaveAttributeValue(bars, 'opacity', 1)).toBeTruthy());
  });
});
