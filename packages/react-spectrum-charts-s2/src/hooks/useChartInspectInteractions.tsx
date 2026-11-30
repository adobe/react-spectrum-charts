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
import { FC, useMemo, type ReactElement, type ReactNode } from 'react';

import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { View } from 'vega';
import { Position, Options as VegaTooltipOptions } from 'vega-tooltip';

function renderToHtml(element: ReactElement): string {
  const container = document.createElement('div');
  const root = createRoot(container);
  flushSync(() => {
    root.render(element);
  });
  const html = container.innerHTML;
  root.unmount();
  return html;
}

import { COMPONENT_NAME, DIMENSION_HOVER_AREA, FILTERED_TABLE, GROUP_DATA, GROUP_ID } from '@spectrum-charts/core-s2/constants';
import { ColorScheme, Datum, LegendDescription, TooltipAnchor, TooltipPlacement } from '@spectrum-charts/vega-spec-builder-s2';

import { useChartContext } from '../context/RscChartContext.js';
import { DefaultDonutContent, DonutDialogContent, getDonutSwatchColor } from '../components/Donut/DonutDialogContent.js';
import {
  LineSeriesList,
  getLineDimensionRows,
  getLineSeriesRows,
  getVisibleRows,
} from '../components/Line/LineSeriesList.js';
import { ChartChildElement, RscChartProps } from '../types/index.js';
import { debugLog } from '../utils/index.js';
import useChartInspects, { type InspectDetail } from './useChartInspects.js';

interface LegendInspectProps {
  value: { index: number };
  descriptions: LegendDescription[];
  domain: string[];
}

const getLegendInspectMarkup = (
  value: Datum,
  legendDescriptions: LegendDescription[] | undefined,
  chartView: { current?: { scale: (name: string) => { domain: () => string[] } } } | null,
  debug: boolean | undefined
): string | undefined => {
  const componentName = value[COMPONENT_NAME];
  const index = (value as { index?: number }).index;
  if (typeof componentName === 'string' && componentName.startsWith('legend') && legendDescriptions && typeof index === 'number') {
    debugLog(debug, {
      title: 'Legend descriptions',
      contents: legendDescriptions,
    });
    return renderToHtml(
      <LegendInspect
        value={{ index }}
        descriptions={legendDescriptions}
        domain={chartView?.current?.scale('legend0Entries').domain() ?? []}
      />
    );
  }
};

const getDimensionAreaInspectMarkup = (
  value: Datum,
  inspects: InspectDetail[],
  chartView: { current?: View } | null
): string | undefined => {
  const componentName = value[COMPONENT_NAME];
  if (typeof componentName !== 'string' || !componentName.endsWith(DIMENSION_HOVER_AREA)) {
    return;
  }

  const inspectName = componentName.replace(`_${DIMENSION_HOVER_AREA}`, '');
  const inspect = inspects.find((t) => t.name === inspectName && t.targets?.includes('dimensionArea'));
  if (!inspect?.callback) return '';

  const dimension = value.dimension;

  const tableData = chartView?.current?.data(FILTERED_TABLE);
  value[GROUP_DATA] = getVisibleRows(
    chartView?.current,
    (tableData ?? []).filter((d) => d[dimension] === value[dimension])
  );

  return renderToHtml(
    <div className="rsc-tooltip" data-testid="rsc-tooltip">
      {inspect.callback(value)}
    </div>
  );
};

/**
 * Gets the inspect content, using the default donut content when the consumer does not provide children.
 * @param inspect
 * @param value
 * @param getColor
 * @param locale
 * @returns ReactNode
 */
const getInspectContent = (
  inspect: InspectDetail,
  value: Datum,
  getColor: (content: DefaultDonutContent, datum: Datum) => string | undefined,
  locale: RscChartProps['locale'],
  view: View | undefined,
  colorScheme: ColorScheme
): ReactNode => {
  const { defaultDonutContent, line, showLineSeriesList } = inspect;
  if (line && showLineSeriesList) {
    return (
      <LineSeriesList
        content={line}
        datum={value}
        locale={locale}
        rows={getLineSeriesRows(view, line, value, colorScheme)}
      />
    );
  }
  if (defaultDonutContent) {
    const { colorKey, metricKey, percentKey } = defaultDonutContent;
    return (
      <DonutDialogContent
        colorKey={colorKey}
        metricKey={metricKey}
        percentKey={percentKey}
        color={getColor(defaultDonutContent, value)}
        datum={value}
        locale={locale}
      />
    );
  }
  return inspect.callback?.(value);
};

/**
 * Sets the visible rows in the hovered item's highlight group, ranking a line's dimension rows by value.
 * @param inspect
 * @param value
 * @param view
 */
export const setInspectGroupData = (inspect: InspectDetail, value: Datum, view: View | undefined) => {
  const { highlightBy, line, name } = inspect;
  if (!highlightBy || highlightBy === 'item') return;
  if (line && highlightBy === 'dimension') {
    value[GROUP_DATA] = getLineDimensionRows(view, line, value);
    return;
  }
  const tableData: Datum[] = view?.data(FILTERED_TABLE) ?? [];
  const groupId = `${name}_${GROUP_ID}`;
  value[GROUP_DATA] = getVisibleRows(
    view,
    tableData.filter((d) => d[groupId] === value[groupId])
  );
};

const useChartInspectInteractions = (
  props: RscChartProps,
  sanitizedChildren: ChartChildElement[],
  legendDescriptions: LegendDescription[] | undefined
) => {
  const { chartView, controlledHoveredIdSignal, controlledHoveredGroupSignal } = useChartContext();
  const { debug, colorScheme, idKey, locale, tooltipAnchor, tooltipPlacement } = props;
  const inspects = useChartInspects(sanitizedChildren);

  const inspectOptions = useMemo(() => {
    const options = getInspectOptions(colorScheme, tooltipAnchor, tooltipPlacement);

    if (inspects.length || legendDescriptions) {
      options.formatTooltip = (value) => {
        debugLog(debug, { title: 'Inspect datum', contents: value });

        const legendInspect = getLegendInspectMarkup(value, legendDescriptions, chartView, debug);
        if (legendInspect) return legendInspect;

        const dimensionAreaInspect = getDimensionAreaInspectMarkup(value, inspects, chartView);
        if (dimensionAreaInspect !== undefined) return dimensionAreaInspect;

        // get the correct inspect to render based on the hovered item
        const inspect = inspects.find((t) => t.name === value[COMPONENT_NAME]);
        if ((inspect?.callback || inspect?.defaultDonutContent || inspect?.showLineSeriesList) && !('index' in value)) {
          if (controlledHoveredIdSignal.current) {
            chartView.current?.signal(controlledHoveredIdSignal.current.name, value?.[idKey] ?? null);
          }
          if (controlledHoveredGroupSignal.current) {
            const key = Object.keys(value).find((k) => k.endsWith(GROUP_ID));
            if (key) {
              chartView.current?.signal(controlledHoveredGroupSignal.current.name, value[key]);
            }
          }
          setInspectGroupData(inspect, value, chartView.current);
          const content = getInspectContent(
            inspect,
            value,
            (content, datum) => getDonutSwatchColor(chartView.current, content, datum, idKey, colorScheme),
            locale,
            chartView.current,
            colorScheme
          );
          return renderToHtml(
            <div className="rsc-tooltip" data-testid="rsc-tooltip">
              {content}
            </div>
          );
        }
        return '';
      };
    }

    return options;
  }, [colorScheme, tooltipAnchor, tooltipPlacement, inspects, legendDescriptions, debug, idKey, locale, chartView, controlledHoveredIdSignal, controlledHoveredGroupSignal]);

  return { inspectOptions };
};

export default useChartInspectInteractions;

const getInspectOptions = (
  colorScheme: ColorScheme,
  tooltipAnchor: TooltipAnchor,
  tooltipPlacement: TooltipPlacement
): VegaTooltipOptions => {
  const position: Record<'top' | 'bottom' | 'right' | 'left', Position[]> = {
    top: ['top', 'bottom', 'right', 'left', 'top-right', 'top-left', 'bottom-right', 'bottom-left'],
    bottom: ['bottom', 'top', 'right', 'left', 'bottom-right', 'bottom-left', 'top-right', 'top-left'],
    right: ['right', 'left', 'top', 'bottom', 'top-right', 'bottom-right', 'top-left', 'bottom-left'],
    left: ['left', 'right', 'top', 'bottom', 'top-left', 'bottom-left', 'top-right', 'bottom-right'],
  };

  const offset = tooltipAnchor === 'cursor' ? 10 : 6;

  return {
    theme: colorScheme,
    anchor: tooltipAnchor,
    position: tooltipAnchor === 'mark' ? position[tooltipPlacement] : undefined,
    offsetX: offset,
    offsetY: offset,
  };
};

const LegendInspect: FC<LegendInspectProps> = ({ value, descriptions, domain }) => {
  const series = domain[value.index];
  const description = descriptions.find((d) => d.seriesName === series);
  if (!description) {
    return <></>;
  }
  return (
    <div className="rsc-tooltip legend-tooltip" data-testid="rsc-tooltip">
      <div className="series">{description.title ?? series}</div>
      <p className="series-description">{description.description}</p>
    </div>
  );
};
