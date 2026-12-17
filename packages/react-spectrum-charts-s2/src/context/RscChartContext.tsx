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
import { RefObject, ReactNode, createContext, useContext, useMemo, useRef, useState } from 'react';

import { Signal, View } from 'vega';

import { Datum, MarkBounds } from '@spectrum-charts/vega-spec-builder-s2';

import { ViewHost } from '../viewHost/index.js';

interface HoveredAxisLabel {
  bounds: MarkBounds;
  content: string;
}

interface ChartContextValue {
  // Chart view state
  chartView: RefObject<View | undefined>;
  viewHost: RefObject<ViewHost | undefined>;
  chartId: string;

  // Selection state
  selectedData: RefObject<Datum | null>;
  selectedDataName: RefObject<string>;
  selectedDataBounds: RefObject<MarkBounds>;

  // Set when Space opens a popover, so its close handler can skip clearing hover-parity signals keyboard focus still owns.
  keyboardPopoverComponentName: RefObject<string | null>;

  // Popover state
  isPopoverOpen: boolean;
  setIsPopoverOpen: (isOpen: boolean) => void;
  popoverAnchorRef: RefObject<HTMLDivElement | null>;

  // Axis label tooltip state
  hoveredAxisLabel: HoveredAxisLabel | null;
  setHoveredAxisLabel: (hoveredAxisLabel: HoveredAxisLabel | null) => void;

  // Spec state
  controlledHoveredIdSignal: RefObject<Signal | undefined>;
  controlledHoveredGroupSignal: RefObject<Signal | undefined>;
}

const ChartContext = createContext<ChartContextValue | null>(null);

interface ChartProviderProps {
  children: ReactNode;
  chartId: string;
  chartView: RefObject<View | undefined>;
  viewHost?: RefObject<ViewHost | undefined>;
}

export const ChartProvider = ({ children, chartId, chartView, viewHost }: ChartProviderProps) => {
  const localViewHost = useRef<ViewHost | undefined>(undefined);
  const currentViewHost = viewHost ?? localViewHost;
  const controlledHoveredIdSignal = useRef<Signal | undefined>(undefined);
  const controlledHoveredGroupSignal = useRef<Signal | undefined>(undefined);
  const popoverAnchorRef = useRef<HTMLDivElement | null>(null);
  const selectedData = useRef<Datum | null>(null);
  const selectedDataName = useRef<string>('');
  const selectedDataBounds = useRef<MarkBounds>({ x1: 0, x2: 0, y1: 0, y2: 0 });
  const keyboardPopoverComponentName = useRef<string | null>(null);

  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [hoveredAxisLabel, setHoveredAxisLabel] = useState<HoveredAxisLabel | null>(null);

  const value: ChartContextValue = useMemo(
    () => ({
      chartView,
      viewHost: currentViewHost,
      chartId,
      selectedData,
      selectedDataName,
      selectedDataBounds,
      keyboardPopoverComponentName,
      controlledHoveredIdSignal,
      controlledHoveredGroupSignal,
      isPopoverOpen,
      setIsPopoverOpen,
      popoverAnchorRef,
      hoveredAxisLabel,
      setHoveredAxisLabel,
    }),
    [chartId, chartView, currentViewHost, isPopoverOpen, hoveredAxisLabel]
  );

  return <ChartContext.Provider value={value}>{children}</ChartContext.Provider>;
};

export const useChartContext = () => {
  const context = useContext(ChartContext);
  if (!context) {
    throw new Error('useChartContext must be used within a ChartProvider');
  }
  return context;
};
