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
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { ScenegraphEvent, View } from 'vega';

import { Legend } from '../components/index.js';
import { useChartContext } from '../context/RscChartContext.js';
import { ChartChildElement, RscChartProps } from '../types/index.js';
import {
  ActionItem,
  getOnAxisAnnotationClickCallback,
  getOnAxisLabelClickCallback,
  getOnChartMarkClickCallback,
  getOnChartMarkContextMenuCallback,
  getOnMarkClickCallback,
  getOnMarkHoverSignalCallback,
  getOnMouseInputCallback,
  resolveLineHoverItem,
  setSelectedSignals,
} from '../utils/index.js';
import useActionBars from './useActionBars.js';
import useAxisAnnotationOnClickDetails from './useAxisAnnotationOnClickDetails.js';
import useAxisLabelOnClickDetails from './useAxisLabelOnClickDetails.js';
import { UseLegendProps } from './useLegend.js';
import useMarkMouseInputDetails from './useMarkMouseInputDetails.js';
import useMarkOnClickDetails from './useMarkOnClickDetails.js';
import usePopovers from './usePopovers.js';

/**
 * Builds a stable onNewView that registers listeners once per view; listeners read the latest props from a ref.
 * @param props - chart props
 * @param sanitizedChildren - chart children
 * @param legendProps - shared legend state and callbacks
 * @returns onNewView
 */
const useNewChartView = (
  { idKey }: Pick<RscChartProps, 'idKey'>,
  sanitizedChildren: ChartChildElement[],
  legendProps: UseLegendProps
) => {
  const { chartView, selectedData, selectedDataBounds, selectedDataName, chartId } = useChartContext();
  const actionBars = useActionBars(sanitizedChildren);
  const popovers = usePopovers(sanitizedChildren);
  const markClickDetails = useMarkOnClickDetails(sanitizedChildren);
  const axisLabelOnClickDetails = useAxisLabelOnClickDetails(sanitizedChildren);
  const axisAnnotationOnClickDetails = useAxisAnnotationOnClickDetails(sanitizedChildren);
  const markMouseInputDetails = useMarkMouseInputDetails(sanitizedChildren);

  const derived = useMemo(
    () => ({
      legendHasPopover: popovers.some((p) => p.parent === Legend.displayName && !p.chartPopoverProps.rightClick),
      legendHasRightClickPopover: popovers.some(
        (p) => p.parent === Legend.displayName && p.chartPopoverProps.rightClick
      ),
      markHasActionBar: actionBars.length > 0,
      markHasPopover: popovers.some((p) => p.parent !== Legend.displayName),
      hasRightClickPopover: popovers.some((p) => p.chartPopoverProps.rightClick),
      hasMarkContextMenu: markClickDetails.some((d) => d.onContextMenu),
      hasPopoversOrActionBars: popovers.length > 0 || actionBars.length > 0,
    }),
    [actionBars, markClickDetails, popovers]
  );
  const onMouseInput = useMemo(
    () => getOnMouseInputCallback(legendProps.onMouseOver, markMouseInputDetails, legendProps.onMouseOut),
    [legendProps.onMouseOver, legendProps.onMouseOut, markMouseInputDetails]
  );

  const latestInputs = {
    idKey,
    legendProps,
    markClickDetails,
    axisLabelOnClickDetails,
    axisAnnotationOnClickDetails,
    markMouseInputDetails,
    onMouseInput,
    ...derived,
  };
  const latest = useRef(latestInputs);
  useEffect(() => {
    latest.current = latestInputs;
  });

  // the container outlives views, so its contextmenu listener is added once
  const contextMenuContainer = useRef<{ element: Element; listener: EventListener } | null>(null);
  useEffect(
    () => () => {
      const current = contextMenuContainer.current;
      current?.element.removeEventListener('contextmenu', current.listener);
      contextMenuContainer.current = null;
    },
    []
  );

  return useCallback(
    (view: View) => {
      chartView.current = view;

      const hasLegendOrMarkActions = () => {
        const { hasPopoversOrActionBars, legendProps } = latest.current;
        return hasPopoversOrActionBars || Boolean(legendProps.isToggleable) || Boolean(legendProps.onClick);
      };
      const getMarkClickArgs = (trigger: 'click' | 'contextmenu') => {
        const { legendProps, legendHasPopover, legendHasRightClickPopover, markHasActionBar, markHasPopover } =
          latest.current;
        return {
          chartView,
          hiddenSeries: legendProps.legendHiddenSeries,
          chartId,
          selectedData,
          selectedDataBounds,
          selectedDataName,
          setHiddenSeries: legendProps.setLegendHiddenSeries,
          legendIsToggleable: legendProps.isToggleable,
          legendHasPopover: trigger === 'click' ? legendHasPopover : legendHasRightClickPopover,
          onLegendClick: legendProps.onClick,
          trigger,
          markHasActionBar: trigger === 'click' ? markHasActionBar : undefined,
          markHasPopover,
        };
      };

      if (hasLegendOrMarkActions()) {
        setSelectedSignals({ idKey: latest.current.idKey, selectedData: selectedData.current, view });
      }

      const chartContainer = document.querySelector(`#${chartId}`);
      if (chartContainer && contextMenuContainer.current?.element !== chartContainer) {
        const current = contextMenuContainer.current;
        current?.element.removeEventListener('contextmenu', current.listener);
        const listener: EventListener = (e) => {
          const { hasRightClickPopover, hasMarkContextMenu } = latest.current;
          if (hasRightClickPopover || hasMarkContextMenu) {
            e.preventDefault();
          }
        };
        contextMenuContainer.current = { element: chartContainer, listener };
        chartContainer.addEventListener('contextmenu', listener);
      }

      view.addEventListener('click', (event: ScenegraphEvent, item: ActionItem) => {
        if (hasLegendOrMarkActions()) {
          getOnMarkClickCallback(getMarkClickArgs('click'))(event, resolveLineHoverItem(view, event, item));
        }
      });
      view.addEventListener('contextmenu', (event: ScenegraphEvent, item: ActionItem) => {
        if (hasLegendOrMarkActions() && latest.current.hasRightClickPopover) {
          getOnMarkClickCallback(getMarkClickArgs('contextmenu'))(event, resolveLineHoverItem(view, event, item));
        }
      });
      view.addEventListener('contextmenu', (event: ScenegraphEvent, item: ActionItem) => {
        const { hasMarkContextMenu, markClickDetails } = latest.current;
        if (hasMarkContextMenu) {
          getOnChartMarkContextMenuCallback(chartView, markClickDetails)(
            event,
            resolveLineHoverItem(view, event, item)
          );
        }
      });
      view.addEventListener('click', (event: ScenegraphEvent, item: ActionItem) =>
        getOnChartMarkClickCallback(chartView, latest.current.markClickDetails)(
          event,
          resolveLineHoverItem(view, event, item)
        )
      );
      view.addEventListener('click', (event: ScenegraphEvent, item: ActionItem) =>
        getOnAxisLabelClickCallback(latest.current.axisLabelOnClickDetails)(event, item)
      );
      view.addEventListener('click', (event: ScenegraphEvent, item: ActionItem) =>
        getOnAxisAnnotationClickCallback(latest.current.axisAnnotationOnClickDetails)(event, item)
      );
      view.addEventListener('mouseover', (event: ScenegraphEvent, item: ActionItem) =>
        latest.current.onMouseInput(event, item)
      );
      view.addEventListener('mouseout', (event: ScenegraphEvent, item: ActionItem) =>
        latest.current.onMouseInput(event, item)
      );
      const lineDetails = latest.current.markMouseInputDetails.filter((detail) => detail.hoverSignal);
      if (lineDetails.length) {
        const signals = view.getState({ signals: () => true, data: () => false }).signals ?? {};
        for (const { markName, hoverSignal } of lineDetails) {
          if (hoverSignal && Object.hasOwn(signals, hoverSignal)) {
            view.addSignalListener(
              hoverSignal,
              getOnMarkHoverSignalCallback(() =>
                latest.current.markMouseInputDetails.find((detail) => detail.markName === markName)
              )
            );
          }
        }
      }
    },
    [chartId, chartView, selectedData, selectedDataBounds, selectedDataName]
  );
};

export default useNewChartView;
