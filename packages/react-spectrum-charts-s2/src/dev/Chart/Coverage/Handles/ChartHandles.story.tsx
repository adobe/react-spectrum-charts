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
import { ReactElement, useRef, useState } from 'react';

import { StoryFn } from '@storybook/react';
import { action } from 'storybook/actions';

import { ActionButton } from '@react-spectrum/s2';
import { ChartHandle } from '@spectrum-charts/vega-spec-builder-s2';

import { Chart } from '../../../../Chart.js';
import { Axis, Line } from '../../../../components/index.js';
import useChartProps from '../../../../hooks/useChartProps.js';
import '../../../../storyShared/Chart.story.css';
import { data } from '../../../../storyShared/data/data.js';
import { bindWithProps } from '../../../../test-utils/index.js';

export default {
  title: 'React Spectrum Charts 2/Chart/Coverage/Handles',
  tags: ['alpha'],
  component: Chart,
};

const HandleStory = ({ variant }: { variant: 'whenRendered' | 'copy' | 'download' | 'getBase64Png' | 'getSvg' }) => {
  const [loading, setLoading] = useState(false);
  const ref = useRef<ChartHandle>(null);
  const props = useChartProps({ data });

  const buttonText: Record<typeof variant, string> = {
    whenRendered: 'Wait for rendering',
    copy: 'Copy to clipboard',
    download: 'Download PNG',
    getBase64Png: 'Get base64 PNG',
    getSvg: 'Get SVG',
  };

  const onPressHandler = () => {
    action(variant)();
    return ref?.current?.[variant]().then(console.log, console.warn);
  };

  return (
    <div>
      <Chart {...props} ref={ref} loading={loading} animations={variant === 'whenRendered' ? false : undefined}>
        <Axis position="bottom" baseline ticks />
        <Axis position="left" grid />
        <Line dimension="x" metric="y" color="series" scaleType="linear" />
      </Chart>
      <div style={{ display: 'flex', flexDirection: 'row', gap: 8 }}>
        <ActionButton onPress={onPressHandler} data-testid={variant}>
          {buttonText[variant]}
        </ActionButton>
        <ActionButton onPress={() => setLoading(!loading)}>Toggle loading</ActionButton>
      </div>
    </div>
  );
};

const CopyStory: StoryFn<typeof Chart> = (): ReactElement => {
  return <HandleStory variant="copy" />;
};

const RenderedStory: StoryFn<typeof Chart> = (): ReactElement => {
  return <HandleStory variant="whenRendered" />;
};

const DownloadStory: StoryFn<typeof Chart> = (): ReactElement => {
  return <HandleStory variant="download" />;
};

const PngStory: StoryFn<typeof Chart> = (): ReactElement => {
  return <HandleStory variant="getBase64Png" />;
};

const SvgStory: StoryFn<typeof Chart> = (): ReactElement => {
  return <HandleStory variant="getSvg" />;
};

const Copy = bindWithProps(CopyStory);
const Download = bindWithProps(DownloadStory);
const GetBase64Png = bindWithProps(PngStory);
const GetSvg = bindWithProps(SvgStory);
const WhenRendered = bindWithProps(RenderedStory);

export { Copy, Download, GetBase64Png, GetSvg, WhenRendered };
