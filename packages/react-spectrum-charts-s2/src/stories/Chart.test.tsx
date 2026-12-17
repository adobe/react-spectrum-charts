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
import { createRef } from 'react';

import { renderToString } from 'react-dom/server';

import { FADE_FACTOR } from '@spectrum-charts/core-s2/constants';
import { spectrum2Colors } from '@spectrum-charts/core-s2/tokens';
import { ChartHandle } from '@spectrum-charts/vega-spec-builder-s2';

import { Chart } from '../Chart.js';
import { Axis, Bar, ChartInspect, Line } from '../components/index.js';
import { data } from '../storyShared/data/data.js';
import {
  findChart,
  getAllMarksByGroupName,
  getChartContainer,
  hoverNthElement,
  render,
  screen,
  waitFor,
} from '../test-utils/index.js';
import '../test-utils/__mocks__/matchMedia.mock.js';
import { getElement } from '../utils/index.js';
import { BackgroundColor, Basic, Config, EmptyStateText, Loading, Locale, TooltipAnchor } from './Chart.story.js';
import { Colors } from './Chart/Encodings/ChartEncodings.story.js';
import { HighlightedItem } from './Chart/Highlight/ChartHighlight.story.js';
import { Height, Width } from './Chart/Size/ChartSize.story.js';

const PopoverTest = (
  <Chart data={[]} renderer="svg">
    <Axis position="left" />
    <Bar />
    <Bar>
      <ChartInspect />
    </Bar>
  </Chart>
);

describe('Chart', () => {
  test('Basic renders properly', async () => {
    render(<Basic {...Basic.args} />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();
  });

  test('Config renders properly', async () => {
    render(<Config {...Config.args} />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();
  });

  describe('Locale', () => {
    test('Locale sets the time and number format correctly for fr-FR', async () => {
      render(<Locale {...Locale.args} locale="fr-FR" />);
      const chart = await findChart();
      expect(chart).toBeInTheDocument();

      expect(screen.getByText('nov.')).toBeInTheDocument();
      expect(screen.getByText('5 000,00')).toBeInTheDocument();
    });
    test('Locale sets the time and number format correctly for de-DE', async () => {
      render(<Locale {...Locale.args} locale="de-DE" />);
      const chart = await findChart();
      expect(chart).toBeInTheDocument();

      expect(screen.getByText('Nov')).toBeInTheDocument();
      expect(screen.getByText('5.000,00')).toBeInTheDocument();
    });
    test('Locale sets the time and number format correctly for en-US', async () => {
      render(<Locale {...Locale.args} locale="en-US" />);
      const chart = await findChart();
      expect(chart).toBeInTheDocument();

      expect(screen.getByText('Nov')).toBeInTheDocument();
      expect(screen.getByText('5,000.00')).toBeInTheDocument();
    });
    test('Locale sets the language of the whole chart', async () => {
      render(<Locale {...Locale.args} locale="fr-FR" />);
      const chart = await findChart();
      expect(chart.closest('[lang]')).toHaveAttribute('lang', 'fr-FR');
    });
    test('Locale object sets the language from its number locale', async () => {
      render(<Locale {...Locale.args} locale={{ number: 'de-DE', time: 'fr-FR' }} />);
      const chart = await findChart();
      expect(chart.closest('[lang]')).toHaveAttribute('lang', 'de-DE');
    });
  });

  test('Width renders properly', async () => {
    render(<Width {...Width.args} />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();
  });

  test('Width renders properly with invalid width', async () => {
    render(<Width {...Width.args} width="50.2%" />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();
  });

  test('Height renders properly', async () => {
    render(<Height {...Height.args} />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();
  });

  test('Height renders properly with invalid Height', async () => {
    render(<Height {...Height.args} height="50.2%" />);
    const chart = await findChart();
    expect(chart).toBeInTheDocument();
  });

  test('Chart does not render if the width or height are 0', () => {
    render(<Width {...Width.args} width={0} />);
    expect(screen.queryByRole('graphics-document')).not.toBeInTheDocument();
    render(<Height {...Height.args} height={0} />);
    expect(screen.queryByRole('graphics-document')).not.toBeInTheDocument();
  });

  test('Existence of children and UNSAFE_vegaSpec throw an error', async () => {
    expect(() => {
      render(<Basic UNSAFE_vegaSpec={{}} {...Basic.args} />);
    }).toThrowError();
  });

  describe('Color stories', () => {
    test('Spectrum colors render correctly (light)', async () => {
      render(<Colors {...Colors.args} colors={['gray-800', 'gray-700', 'gray-600', 'gray-500']} />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      expect(bars[0].getAttribute('fill')).toEqual('#292929'); // S2 gray-800
      expect(bars[1].getAttribute('fill')).toEqual('#505050'); // S2 gray-700
      expect(bars[2].getAttribute('fill')).toEqual('#717171'); // S2 gray-600
      expect(bars[3].getAttribute('fill')).toEqual('#8F8F8F'); // S2 gray-500
    });

    test('Spectrum colors render correctly (dark)', async () => {
      render(<Colors {...Colors.args} colors={['gray-800', 'gray-700', 'gray-600', 'gray-500']} colorScheme="dark" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      expect(bars[0].getAttribute('fill')).toEqual('#DBDBDB'); // S2 gray-800 dark
      expect(bars[1].getAttribute('fill')).toEqual('#AFAFAF'); // S2 gray-700 dark
      expect(bars[2].getAttribute('fill')).toEqual('#8A8A8A'); // S2 gray-600 dark
      expect(bars[3].getAttribute('fill')).toEqual('#6D6D6D'); // S2 gray-500 dark
    });

    test('Spectrum diverging color scheme renders correctly', async () => {
      render(<Colors {...Colors.args} colors="divergentOrangeYellowSeafoam5" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      expect(bars[0].getAttribute('fill')).toEqual('rgb(88, 0, 0)');
      expect(bars[1].getAttribute('fill')).toEqual('rgb(221, 134, 41)');
      expect(bars[2].getAttribute('fill')).toEqual('rgb(255, 255, 224)');
      expect(bars[3].getAttribute('fill')).toEqual('rgb(62, 168, 166)');
    });

    test('Spectrum sequential color scheme renders correctly', async () => {
      render(<Colors {...Colors.args} colors="sequentialCerulean5" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      expect(bars[0].getAttribute('fill')).toEqual('rgb(113, 213, 202)');
      expect(bars[1].getAttribute('fill')).toEqual('rgb(234, 255, 241)');
      expect(bars[2].getAttribute('fill')).toEqual('rgb(48, 145, 170)');
      expect(bars[3].getAttribute('fill')).toEqual('rgb(29, 76, 129)');
    });

    test('CSS colors renders correctly', async () => {
      render(<Colors {...Colors.args} colors={['purple', 'rgb(38, 142, 108)', '#0d66d0', 'hsl(32deg, 86%, 46%)']} />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      expect(bars[0].getAttribute('fill')).toEqual('purple');
      expect(bars[1].getAttribute('fill')).toEqual('rgb(38, 142, 108)');
      expect(bars[2].getAttribute('fill')).toEqual('#0d66d0');
      expect(bars[3].getAttribute('fill')).toEqual('hsl(32deg, 86%, 46%)');
    });

    test('background color gets set', async () => {
      render(<BackgroundColor {...BackgroundColor.args} backgroundColor="gray-100" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();

      const svg = chart.querySelector('svg');
      expect(svg).toHaveStyle('background-color: rgb(233, 233, 233);'); // S2 gray-100

      expect(svg).toHaveStyle('background-color: rgb(233, 233, 233);'); // S2 gray-100
    });

    test('Spectrum diverging color scheme renders correctly', async () => {
      render(<Colors {...Colors.args} colors="s2Categorical12" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      const colors = spectrum2Colors.light;

      expect(bars[0].getAttribute('fill')).toEqual(colors['categorical-100']);
      expect(bars[1].getAttribute('fill')).toEqual(colors['categorical-200']);
      expect(bars[2].getAttribute('fill')).toEqual(colors['categorical-300']);
      expect(bars[3].getAttribute('fill')).toEqual(colors['categorical-400']);
    });

    test('Spectrum colors render correctly (light)', async () => {
      render(<Colors {...Colors.args} colors={['cinnamon-1200', 'cinnamon-1000', 'cinnamon-800', 'cinnamon-600']} />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      const colors = spectrum2Colors.light;

      expect(bars[0].getAttribute('fill')).toEqual(colors['cinnamon-1200']);
      expect(bars[1].getAttribute('fill')).toEqual(colors['cinnamon-1000']);
      expect(bars[2].getAttribute('fill')).toEqual(colors['cinnamon-800']);
      expect(bars[3].getAttribute('fill')).toEqual(colors['cinnamon-600']);
    });

    test('Spectrum colors render correctly (dark)', async () => {
      render(
        <Colors
          {...Colors.args}
          colors={['cinnamon-1200', 'cinnamon-1000', 'cinnamon-800', 'cinnamon-600']}
          colorScheme="dark"
        />
      );

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      const colors = spectrum2Colors.dark;

      expect(bars[0].getAttribute('fill')).toEqual(colors['cinnamon-1200']);
      expect(bars[1].getAttribute('fill')).toEqual(colors['cinnamon-1000']);
      expect(bars[2].getAttribute('fill')).toEqual(colors['cinnamon-800']);
      expect(bars[3].getAttribute('fill')).toEqual(colors['cinnamon-600']);
    });
  });

  describe('State stories', () => {
    test('Empty state renders correctly', async () => {
      const { container } = render(<EmptyStateText {...EmptyStateText.args} emptyStateText="No data found" />);
      const text = screen.getByText('No data found');
      expect(text).toBeInTheDocument();
      const icon = container.querySelector('svg.EmptyState-icon');
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveStyle({ width: '72px', height: '72px' });
    });

    test('Loading state renders correctly', async () => {
      render(<Loading {...Loading.args} />);
      const progressCircle = screen.getByRole('progressbar');
      expect(progressCircle).toBeInTheDocument();
    });
  });

  describe('Handles', () => {
    test('whenRendered exposes the settled view and waits for updated inputs', async () => {
      const ref = createRef<ChartHandle>();
      const { rerender } = render(
        <Chart data={[{ x: 1, y: 2 }]} ref={ref} width={400} animations={false}>
          <Line dimension="x" metric="y" scaleType="linear" />
        </Chart>
      );
      const first = await ref.current?.whenRendered();
      const initialPlotWidth = first?.width() ?? 0;
      expect(initialPlotWidth).toBeGreaterThan(0);
      rerender(
        <Chart data={[{ x: 1, y: 5 }]} ref={ref} width={600} animations={false}>
          <Line dimension="x" metric="y" scaleType="linear" />
        </Chart>
      );
      const updated = await ref.current?.whenRendered();
      expect(updated?.width()).toBe(initialPlotWidth + 200);
      expect(updated?.data('table')).toEqual([expect.objectContaining({ y: 5 })]);
    });

    test('whenRendered rejects for placeholders and after unmount', async () => {
      const ref = createRef<ChartHandle>();
      const { rerender, unmount } = render(
        <Chart data={data} ref={ref} loading>
          <Line dimension="x" metric="y" />
        </Chart>
      );
      await expect(ref.current?.whenRendered()).rejects.toThrow('placeholder');
      rerender(
        <Chart data={data} ref={ref} width={400} animations={false}>
          <Line dimension="x" metric="y" />
        </Chart>
      );
      const handle = ref.current;
      await handle?.whenRendered();
      unmount();
      await expect(handle?.whenRendered()).rejects.toThrow('not mounted');
    });

    test('Copy and download resolve/reject', async () => {
      const ref = createRef<ChartHandle>();
      render(
        <Chart data={data} ref={ref}>
          <Line dimension="x" metric="y" />
        </Chart>
      );
      if (ref.current) {
        // should reject since the chart isn't done rendering
        await expect(ref.current.copy()).rejects.toThrowError("There isn't a chart to copy, copy to clipboard failed");
        await expect(ref.current.download()).rejects.toThrowError("There isn't a chart to download, download failed");
        const chart = await findChart();
        expect(chart).toBeInTheDocument();
        // should reject because fetch isn't mocked
        await expect(ref.current.copy()).rejects.toThrowError(
          'Error occurred while fetching image, copy to clipboard failed'
        );
        // should resolve
        await expect(ref.current.download()).resolves.toBe('Chart downloaded as chart_export.png');
      }
    });
    test('download uses supplied filename', async () => {
      const ref = createRef<ChartHandle>();
      render(
        <Chart data={data} ref={ref} width={200}>
          <Line dimension="x" metric="y" />
        </Chart>
      );
      if (ref.current) {
        // should reject since the chart isn't done rendering
        await expect(ref.current.download()).rejects.toThrowError("There isn't a chart to download, download failed");
        const chart = await findChart();
        expect(chart).toBeInTheDocument();
        // should resolve
        await expect(ref.current.download('My filename')).resolves.toBe('Chart downloaded as My filename.png');
      }
    });
    test('getBase64Png returns an svg string', async () => {
      const ref = createRef<ChartHandle>();
      render(
        <Chart data={data} ref={ref} width={200}>
          <Line dimension="x" metric="y" />
        </Chart>
      );
      if (ref.current) {
        // should reject since the chart isn't done rendering
        await expect(ref.current.getBase64Png()).rejects.toThrowError(
          "There isn't a chart to get the PNG from, get base64 PNG failed"
        );
      }
    });
    test('getSvg returns an svg string', async () => {
      const ref = createRef<ChartHandle>();
      render(
        <Chart data={data} ref={ref} width={200}>
          <Line dimension="x" metric="y" />
        </Chart>
      );
      if (ref.current) {
        // should reject since the chart isn't done rendering
        await expect(ref.current.getSvg()).rejects.toThrowError(
          "There isn't a chart to get the SVG from, get SVG failed"
        );
        const chart = await findChart();
        expect(chart).toBeInTheDocument();
        // should resolve and return an svg string
        await expect(ref.current.getSvg()).resolves.toMatch(/^<svg/i);
      }
    });
  });

  describe('getElement()', () => {
    test('should find the first inspect', () => {
      expect(getElement(PopoverTest, ChartInspect)).toStrictEqual(<ChartInspect />);
    });

    test('should find the first bar', () => {
      expect(getElement(PopoverTest, Bar)).toStrictEqual(<Bar />);
    });

    test("shouldn't find a line", () => {
      expect(getElement(PopoverTest, Line)).toStrictEqual(undefined);
    });
  });

  describe('TooltipAnchor()', () => {
    // get the integer value from a px string
    const getPxValue = (pxString: string) => parseInt(pxString.replace('px', ''), 10);

    test('should render the tooltip relative to the cursor if `tooltipAnchor` is set to `cursor`', async () => {
      render(<TooltipAnchor {...TooltipAnchor.args} tooltipAnchor="cursor" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      await hoverNthElement(bars, 0);
      const inspectElement = document.getElementById('vg-tooltip-element');
      expect(inspectElement).toBeInTheDocument();
      if (!inspectElement) return;

      // will be at 10, 10 since the cursor is at 0, 0 and the offset is 10
      expect(getPxValue(inspectElement.style.getPropertyValue('top'))).toBe(10);
      expect(getPxValue(inspectElement.style.getPropertyValue('left'))).toBe(10);
    });

    test('should render the tooltip relative to the mark if `tooltipAnchor` is set to `mark`', async () => {
      render(<TooltipAnchor {...TooltipAnchor.args} tooltipAnchor="mark" tooltipPlacement="top" />);

      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      await hoverNthElement(bars, 0);
      const inspectElement = document.getElementById('vg-tooltip-element');
      expect(inspectElement).toBeInTheDocument();
      if (!inspectElement) return;

      expect(getPxValue(inspectElement.style.getPropertyValue('top'))).toBe(154);
      expect(getPxValue(inspectElement.style.getPropertyValue('left'))).toBe(79);
    });

    test('should render the tooltip to the right of the mark if placement is right', async () => {
      render(<TooltipAnchor {...TooltipAnchor.args} tooltipAnchor="mark" tooltipPlacement="bottom" />);
      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      await hoverNthElement(bars, 0);
      const inspectElement = document.getElementById('vg-tooltip-element');
      expect(inspectElement).toBeInTheDocument();
      if (!inspectElement) return;

      expect(getPxValue(inspectElement.style.getPropertyValue('top'))).toBe(195);
      expect(getPxValue(inspectElement.style.getPropertyValue('left'))).toBe(79);
    });
  });

  describe('HighlightedItem', () => {
    test('highlightedItem should be highlighted', async () => {
      render(<HighlightedItem {...HighlightedItem.args} highlightedItem={15} />);
      const chart = await findChart();
      expect(chart).toBeInTheDocument();
      const bars = getAllMarksByGroupName(chart, 'bar0');

      // opacity is now animated, so it settles asynchronously -- hence waitFor
      await waitFor(() => {
        expect(bars[14]).toHaveAttribute('opacity', '1');
        expect(bars[13]).toHaveAttribute('opacity', `${FADE_FACTOR}`);
        expect(bars[15]).toHaveAttribute('opacity', `${FADE_FACTOR}`);
      });
    });
  });

  describe('chartId', () => {
    test('container id is deterministic across separate SSR render passes', () => {
      // simulates two independent server render passes producing the same tree; a random-id generator would diverge between them
      const getContainerId = () => {
        const html = renderToString(<Basic {...Basic.args} />);
        return html.match(/id="(rsc-[^"]+)"/)?.[1];
      };

      const firstId = getContainerId();
      const secondId = getContainerId();

      expect(firstId).toBeDefined();
      expect(firstId).toBe(secondId);
    });

    test('container id contains no characters that break unescaped CSS id selectors', async () => {
      render(<Basic {...Basic.args} />);
      const chart = await findChart();
      const id = getChartContainer(chart)?.id;

      expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
    });
  });

  describe('onVegaViewReady', () => {
    test('calls onVegaViewReady with the Vega view when the chart is ready', async () => {
      const onVegaViewReady = jest.fn();
      render(
        <Chart data={data} renderer="svg" onVegaViewReady={onVegaViewReady}>
          <Axis position="bottom" baseline ticks />
          <Axis position="left" grid />
          <Line dimension="x" metric="y" color="series" scaleType="linear" />
        </Chart>
      );

      await findChart();
      await waitFor(() => {
        expect(onVegaViewReady).toHaveBeenCalled();
      });

      expect(onVegaViewReady).toHaveBeenCalledTimes(1);
      const view = onVegaViewReady.mock.calls[0][0];
      expect(view).toBeDefined();
      expect(typeof view.scale).toBe('function');
      expect(typeof view.padding).toBe('function');
    });

    test('calls onVegaViewReady again when data changes and view is recreated', async () => {
      const onVegaViewReady = jest.fn();
      const initialData = data.slice(0, 8);
      const { rerender } = render(
        <Chart data={initialData} renderer="svg" onVegaViewReady={onVegaViewReady}>
          <Axis position="bottom" baseline ticks />
          <Axis position="left" grid />
          <Line dimension="x" metric="y" color="series" scaleType="linear" />
        </Chart>
      );

      await findChart();
      await waitFor(() => {
        expect(onVegaViewReady).toHaveBeenCalled();
      });
      expect(onVegaViewReady).toHaveBeenCalledTimes(1);

      const newData = data.slice(0, 12);
      rerender(
        <Chart data={newData} renderer="svg" onVegaViewReady={onVegaViewReady}>
          <Axis position="bottom" baseline ticks />
          <Axis position="left" grid />
          <Line dimension="x" metric="y" color="series" scaleType="linear" />
        </Chart>
      );

      await waitFor(() => {
        expect(onVegaViewReady).toHaveBeenCalledTimes(2);
      });
      const secondView = onVegaViewReady.mock.calls[1][0];
      expect(secondView).toBeDefined();
      expect(typeof secondView.scale).toBe('function');
    });

    test('chart renders without onVegaViewReady provided', async () => {
      render(
        <Chart data={data} renderer="svg">
          <Axis position="bottom" baseline ticks />
          <Axis position="left" grid />
          <Line dimension="x" metric="y" color="series" scaleType="linear" />
        </Chart>
      );
      const chart = await findChart();
      expect(chart).toBeInTheDocument();
    });
  });

  test('should log an error and render nothing when there are no children', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<Chart data={data}>{false}</Chart>);
    expect(container.querySelector('.rsc-container')).toBeNull();
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('No children in the <Chart/> component'));
    consoleSpy.mockRestore();
  });
});
