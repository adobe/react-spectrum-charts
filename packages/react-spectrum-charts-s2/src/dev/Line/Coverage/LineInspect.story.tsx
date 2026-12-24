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
import { ReactElement, useCallback, useState } from 'react';

import { StoryFn } from '@storybook/react';

import { Datum } from '@spectrum-charts/vega-spec-builder-s2';

import { Chart } from '../../../Chart.js';
import { Axis, ChartInspect, Legend, Line } from '../../../components/index.js';
import useChartProps from '../../../hooks/useChartProps.js';
import { workspaceTrendsData } from '../../../storyShared/data/data.js';
import { formatTimestamp } from '../../../storyShared/storyUtils.js';
import { bindWithProps } from '../../../test-utils/index.js';
import { ChartProps, LineProps } from '../../../types/index.js';

export default {
  title: 'React Spectrum Charts 2/Line/Coverage/Inspect',
  tags: ['alpha'],
  component: Line,
  parameters: { controls: { include: ['dimension', 'metric', 'color', 'scaleType'] } },
};

const defaultChartProps: ChartProps = { data: workspaceTrendsData, minWidth: 400, maxWidth: 800, height: 400 };

const defaultArgs = {
  color: 'series',
  name: 'line0',
  onClick: undefined,
};

type LineInspectArgs = LineProps & { data?: ChartProps['data'] };

const BasicLineStory: StoryFn<LineInspectArgs> = ({ data, ...args }: LineInspectArgs): ReactElement => {
  const chartProps = useChartProps(data === undefined ? defaultChartProps : { ...defaultChartProps, data });
  return (
    <Chart {...chartProps}>
      <Line {...args} />
      <Legend lineWidth={{ value: 0 }} />
    </Chart>
  );
};

const Inspect = bindWithProps(BasicLineStory);
Inspect.args = {
  ...defaultArgs,
  children: (
    <ChartInspect>
      {(datum) => (
        <div className="bar-tooltip">
          <div>{formatTimestamp(datum.datetime as number)}</div>
          <div>Event: {datum.series}</div>
          <div>Users: {Number(datum.value).toLocaleString()}</div>
        </div>
      )}
    </ChartInspect>
  ),
};

const ItemInspect = bindWithProps(BasicLineStory);
ItemInspect.args = {
  ...Inspect.args,
  interactionMode: 'item',
};

const adaptiveInspectData = ['Series A', 'Series B', 'Series C'].flatMap((series, seriesIndex) =>
  [12, 22, 18, 28, 24].map((value, index) => ({
    id: `${seriesIndex}-${index}`,
    datetime: Date.UTC(2026, 0, index + 1),
    value: value + seriesIndex * 12,
    series,
  }))
);

const AdaptiveInspect = bindWithProps(BasicLineStory);
AdaptiveInspect.args = {
  ...defaultArgs,
  data: adaptiveInspectData,
  interactionMode: 'adaptive',
  children: (
    <ChartInspect>
      {(datum) => (
        <div>
          <div>{formatTimestamp(datum.datetime as number)}</div>
          {(datum.rscHoverTarget === 'item'
            ? [datum]
            : adaptiveInspectData.filter((point) => point.datetime === datum.datetime)
          ).map((point) => (
            <div key={String(point.series)}>
              {String(point.series)}: {Number(point.value).toLocaleString()}
            </div>
          ))}
        </div>
      )}
    </ChartInspect>
  ),
};

type AdaptiveInteractionArgs = Readonly<LineProps & Pick<ChartProps, 'renderer' | 'hiddenSeries'>>;

const AdaptiveInteractionStory: StoryFn<AdaptiveInteractionArgs> = ({ renderer, hiddenSeries, ...args }) => {
  const [history, setHistory] = useState<string[]>([]);
  const [hover, setHover] = useState('');
  const [click, setClick] = useState('');
  const [context, setContext] = useState('');
  const onMouseOver = useCallback((datum: Datum) => {
    setHover(`${datum.id}:${datum.rscHoverTarget}`);
    setHistory((previous) => [...previous.slice(-19), `over:${datum.id}`]);
  }, []);
  const onMouseOut = useCallback((datum: Datum) => {
    setHover('');
    setHistory((previous) => [...previous.slice(-19), `out:${datum.id}`]);
  }, []);
  const onClick = useCallback((datum: Datum) => setClick(`${datum.id}:${datum.rscHoverTarget}`), []);
  const onContextMenu = useCallback(
    (_event: MouseEvent, datum: Datum) => setContext(`${datum.id}:${datum.rscHoverTarget}`),
    []
  );
  return (
    <>
      <output
        data-testid="adaptive-status"
        data-hover={hover}
        data-click={click}
        data-context={context}
        data-history={JSON.stringify(history)}
      />
      <Chart
        data={adaptiveInspectData}
        idKey="id"
        minWidth={500}
        maxWidth={500}
        height={300}
        animations={false}
        renderer={renderer}
        hiddenSeries={hiddenSeries}
      >
        <Axis position="left" range={[0, 100]} />
        <Line
          {...args}
          color="series"
          interactionMode="adaptive"
          onMouseOver={onMouseOver}
          onMouseOut={onMouseOut}
          onClick={onClick}
          onContextMenu={onContextMenu}
        >
          <ChartInspect>
            {(datum) => <div data-testid="adaptive-inspect">{`${datum.id}:${datum.rscHoverTarget}`}</div>}
          </ChartInspect>
        </Line>
        <Legend isToggleable />
      </Chart>
    </>
  );
};

const AdaptiveInteraction = bindWithProps(AdaptiveInteractionStory);
AdaptiveInteraction.args = { interpolate: 'linear' };

export { Inspect, ItemInspect, AdaptiveInspect, AdaptiveInteraction };
