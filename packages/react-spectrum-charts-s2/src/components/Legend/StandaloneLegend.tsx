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
import {
  CSSProperties,
  ComponentProps,
  ComponentRef,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ActionButton, Popover } from '@react-spectrum/s2';
import {
  DEFAULT_LEGEND_COLUMN_PADDING,
  DEFAULT_LEGEND_LABEL_LIMIT,
  DEFAULT_LEGEND_SYMBOL_WIDTH,
  ROUNDED_SQUARE_PATH,
} from '@spectrum-charts/core-s2/constants';
import { ADOBE_CLEAN_FONT, getS2ColorValue } from '@spectrum-charts/core-s2/tokens';
import {
  LegendColumnLayout,
  LegendLabelWidthDatum,
  LegendPage,
  expressionFunctions,
  getLegendColumnLayout,
  getLegendColumnLayoutForPage,
  getLegendPages,
  legendSymbolShape,
  wrapLabelText,
} from '@spectrum-charts/vega-spec-builder-s2';

import { LegendItem, LegendProps } from '../../types/legend.types.js';

type Props = Readonly<
  Pick<
    LegendProps,
    | 'align'
    | 'colorScheme'
    | 'dataTestId'
    | 'hiddenSeries'
    | 'hiddenEntries'
    | 'labelLimit'
    | 'onClick'
    | 'onMouseOut'
    | 'onMouseOver'
    | 'preferredColumns'
    | 'maxRows'
    | 'labelWrap'
    | 'onPagesChange'
    | 'position'
    | 'renderContextMenu'
  > & { items: readonly LegendItem[] }
>;

function validateStandaloneLegend(props: Props) {
  const names = new Set<string>();
  for (const item of props.items) {
    if (!item.seriesName.trim() || names.has(item.seriesName) || !item.label.trim() || !item.color.trim()) {
      throw new Error('Standalone legend items require unique nonempty series names, nonempty labels, and colors.');
    }
    names.add(item.seriesName);
  }
  if (
    props.preferredColumns?.some((columns) => !Number.isInteger(columns) || columns < 1) ||
    (props.maxRows !== undefined && (!Number.isInteger(props.maxRows) || props.maxRows < 1)) ||
    (props.labelWrap !== undefined && (!Number.isInteger(props.labelWrap) || props.labelWrap < 1))
  ) {
    throw new Error('Standalone legend columns, row limits, and line limits must be positive integers.');
  }
}

function useLegendMeasurements(props: Props, preferred: boolean) {
  const list = useRef<HTMLUListElement>(null);
  const [width, setWidth] = useState<number>();
  const [fontRevision, setFontRevision] = useState(0);
  useLayoutEffect(() => {
    if (!preferred || !list.current) return;
    let active = true;
    let previous: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new ResizeObserver(([entry]) => {
      const next = entry.contentRect.width;
      if (next === previous) return;
      clearTimeout(timer);
      if (previous === undefined) setWidth(next);
      else timer = setTimeout(() => setWidth(next), 150);
      previous = next;
    });
    observer.observe(list.current);
    const refreshFonts = () => {
      if (active) setFontRevision((revision) => revision + 1);
    };
    document.fonts?.ready.then(refreshFonts, (error: unknown) => {
      console.error('Unable to refresh standalone legend font measurements.', error);
    });
    document.fonts?.addEventListener('loadingdone', refreshFonts);
    return () => {
      active = false;
      clearTimeout(timer);
      observer.disconnect();
      document.fonts?.removeEventListener('loadingdone', refreshFonts);
    };
  }, [preferred]);
  const labelsKey = JSON.stringify(props.items.map((item) => [item.seriesName, item.label]));
  const measured = useMemo(
    () =>
      (preferred ? props.items : []).map((item) => ({
        entryKey: item.seriesName,
        displayLabel: item.label,
        labelWidth: expressionFunctions.getLabelWidth(item.label, 'normal', 14),
      })),
    // Color and visibility edits do not change label measurements.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [preferred, labelsKey, fontRevision]
  );
  return { list, width, measured };
}

function getLegendGrid(
  visibleItems: readonly LegendItem[],
  wrapped: ReadonlyMap<string, string>,
  layout: LegendColumnLayout | undefined,
  wrapWidth: number | undefined
) {
  const columnWidths: number[] = new Array(Math.max(1, Math.min(layout?.columns ?? 1, visibleItems.length))).fill(0);
  if (layout) {
    visibleItems.forEach((item, index) => {
      const textWidth = Math.max(
        0,
        ...(wrapped.get(item.seriesName) ?? '')
          .split('\n')
          .map((line) => expressionFunctions.getLabelWidth(line, 'normal', 14))
      );
      const column = index % layout.columns;
      columnWidths[column] = Math.max(columnWidths[column], Math.min(wrapWidth ?? 1, textWidth));
    });
  }
  return columnWidths.map((value) => `${Math.ceil(value) + 22}px`).join(' ');
}

function getStandaloneLegendLayout(
  props: Props,
  measured: readonly LegendLabelWidthDatum[],
  pages: readonly LegendPage[],
  width: number | undefined,
  preferred: boolean
) {
  const candidates = props.preferredColumns ?? [];
  const lines = props.labelWrap ?? 1;
  const visible = measured.filter((item) => !props.hiddenEntries?.includes(item.entryKey));
  let layout: LegendColumnLayout | undefined;
  if (preferred) {
    layout = props.maxRows
      ? getLegendColumnLayoutForPage(visible, measured, pages, candidates, width ?? 0, lines)
      : getLegendColumnLayout(visible, width ?? 0, candidates, lines);
  }
  const visibleItems = props.items
    .filter((item) => !props.hiddenEntries?.includes(item.seriesName))
    .slice(0, layout && props.maxRows ? layout.columns * props.maxRows : undefined);
  const labelWidth = lines > 1 ? layout?.wrapWidth : layout?.labelLimit || width || 1;
  const wrapWidth = layout ? Math.max(1, labelWidth ?? 1) : undefined;
  const wrapped = new Map(
    layout
      ? visibleItems.map((item) => [item.seriesName, wrapLabelText(item.label, wrapWidth ?? 1, lines).join('\n')])
      : []
  );
  const preferredGrid = getLegendGrid(visibleItems, wrapped, layout, wrapWidth);
  return { layout, visibleItems, wrapWidth, wrapped, preferredGrid };
}

function getLegendListStyle(props: Props, side: boolean, hasLayout: boolean, preferredGrid: string): CSSProperties {
  const align = props.align ?? (side ? 'middle' : 'start');
  const endJustification = align === 'end' ? 'flex-end' : 'center';
  const defaultGrid = side
    ? undefined
    : `repeat(auto-fit, minmax(0, ${(props.labelLimit ?? DEFAULT_LEGEND_LABEL_LIMIT) + 32}px))`;
  return {
    display: side ? 'flex' : 'grid',
    gridTemplateColumns: hasLayout ? preferredGrid : defaultGrid,
    flexDirection: side ? 'column' : 'row',
    flexWrap: side ? 'nowrap' : 'wrap',
    alignItems: side ? 'stretch' : 'center',
    justifyContent: align === 'start' ? 'flex-start' : endJustification,
    gap: 0,
    rowGap: hasLayout ? 8 : undefined,
    columnGap: hasLayout ? DEFAULT_LEGEND_COLUMN_PADDING : undefined,
    padding: 0,
    margin: 0,
    listStyle: 'none',
    boxSizing: 'border-box',
    minHeight: side && align === 'middle' ? '100%' : undefined,
    minWidth: 0,
  };
}

export function StandaloneLegend(props: Props) {
  validateStandaloneLegend(props);
  const side = props.position === 'left' || props.position === 'right';
  const preferred = !side && Boolean(props.preferredColumns?.length);
  const { list, width, measured } = useLegendMeasurements(props, preferred);
  const candidates = props.preferredColumns ?? [];
  const lines = props.labelWrap ?? 1;
  const pages =
    preferred && props.maxRows ? getLegendPages(measured, width ?? 0, candidates, props.maxRows, lines) : [];
  const pagesKey = JSON.stringify(pages);
  const measuredWidth = width !== undefined;
  useLayoutEffect(() => {
    if (preferred && measuredWidth && props.maxRows) props.onPagesChange?.(pages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagesKey, preferred, measuredWidth, props.maxRows, props.onPagesChange]);
  const { layout, visibleItems, wrapWidth, wrapped, preferredGrid } = getStandaloneLegendLayout(
    props,
    measured,
    pages,
    width,
    preferred
  );
  return (
    <ul
      ref={list}
      data-testid={props.dataTestId}
      className="rsc-legend"
      style={getLegendListStyle(props, side, Boolean(layout), preferredGrid)}
    >
      {visibleItems.map((item) => (
        <StandaloneLegendEntry
          key={item.seriesName}
          {...props}
          item={item}
          side={side}
          wrappedLabel={wrapped.get(item.seriesName)}
          wrapWidth={wrapWidth}
        />
      ))}
    </ul>
  );
}

function StandaloneLegendContent({
  item,
  side,
  wrappedLabel,
  wrapWidth,
  hidden,
  colorScheme,
  labelLimit,
}: Readonly<
  Pick<LegendProps, 'colorScheme' | 'labelLimit'> & {
    item: LegendItem;
    side: boolean;
    hidden: boolean;
    wrappedLabel?: string;
    wrapWidth?: number;
  }
>) {
  const textColor = getS2ColorValue(hidden ? 'gray-500' : 'gray-700', colorScheme ?? 'light');
  const color = hidden ? textColor : getS2ColorValue(item.color, colorScheme ?? 'light');
  const sidePadding = side ? '4px 8px' : undefined;
  const contentStyle: CSSProperties = {
    display: 'inline-grid',
    gridTemplateColumns: `${DEFAULT_LEGEND_SYMBOL_WIDTH}px minmax(0, 1fr)`,
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
    minHeight: wrappedLabel !== undefined ? 18 : undefined,
    maxWidth: '100%',
    width: side ? '100%' : undefined,
    padding: wrappedLabel !== undefined ? 0 : sidePadding,
    boxSizing: 'border-box',
    whiteSpace: wrappedLabel !== undefined ? 'pre' : 'nowrap',
    textAlign: 'start',
  };
  return (
    <span className="rsc-legend-content" style={contentStyle}>
      <svg
        aria-hidden="true"
        focusable="false"
        width={DEFAULT_LEGEND_SYMBOL_WIDTH}
        height={DEFAULT_LEGEND_SYMBOL_WIDTH}
        viewBox="-1.1 -1.1 2.2 2.2"
      >
        <path d={legendSymbolShape(ROUNDED_SQUARE_PATH, hidden)} fill={color} />
      </svg>
      <span
        className="rsc-legend-label"
        title={item.description ?? item.label}
        style={{
          fontSize: wrappedLabel !== undefined ? 14 : 12,
          fontFamily: wrappedLabel !== undefined ? ADOBE_CLEAN_FONT : undefined,
          lineHeight: wrappedLabel !== undefined ? '14px' : '18px',
          whiteSpace: wrappedLabel !== undefined ? 'pre' : 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: wrapWidth ?? labelLimit,
          color: textColor,
        }}
      >
        {wrappedLabel ?? item.label}
      </span>
    </span>
  );
}

function useLegendContextMenu(renderContextMenu: LegendProps['renderContextMenu']) {
  const button = useRef<ComponentRef<typeof ActionButton>>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (!open && wasOpen.current) button.current?.focus();
    wasOpen.current = open;
  }, [open]);
  useLayoutEffect(() => {
    if (!renderContextMenu) setOpen(false);
  }, [renderContextMenu]);
  const onContextMenu: MouseEventHandler<HTMLSpanElement> | undefined = renderContextMenu
    ? (event) => {
        event.preventDefault();
        event.stopPropagation();
        button.current?.focus();
        setOpen(true);
      }
    : undefined;
  const onKeyDown: ComponentProps<typeof ActionButton>['onKeyDown'] = (event) => {
    if (renderContextMenu && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
      event.preventDefault();
      setOpen(true);
    } else event.continuePropagation();
  };
  return { button, anchor, open, setOpen, onContextMenu, onKeyDown };
}

function notifyLegendMouseBoundary(
  event: MouseEvent<HTMLSpanElement>,
  seriesName: string,
  callback?: (seriesName: string) => void
) {
  if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
    callback?.(seriesName);
  }
}

function StandaloneLegendAction({
  item,
  side,
  hidden,
  wrappedLabel,
  descriptionId,
  children,
  ...props
}: Readonly<
  Props & {
    item: LegendItem;
    side: boolean;
    hidden: boolean;
    wrappedLabel?: string;
    descriptionId: string;
    children: ReactNode;
  }
>) {
  const { button, anchor, open, setOpen, onContextMenu, onKeyDown } = useLegendContextMenu(props.renderContextMenu);
  return (
    <>
      <span
        ref={anchor}
        style={{ display: 'inline-flex', minWidth: 0, maxWidth: '100%', width: side ? '100%' : undefined }}
        onMouseOverCapture={(event) => notifyLegendMouseBoundary(event, item.seriesName, props.onMouseOver)}
        onMouseOutCapture={(event) => notifyLegendMouseBoundary(event, item.seriesName, props.onMouseOut)}
        onContextMenu={onContextMenu}
      >
        <ActionButton
          ref={button}
          isQuiet
          size="S"
          aria-pressed={!hidden}
          aria-label={wrappedLabel !== undefined ? item.label : undefined}
          aria-describedby={item.description ? descriptionId : undefined}
          aria-haspopup={props.renderContextMenu ? 'dialog' : undefined}
          aria-expanded={props.renderContextMenu ? open : undefined}
          aria-keyshortcuts={props.renderContextMenu ? 'Shift+F10' : undefined}
          UNSAFE_style={{
            fontSize: 12,
            fontWeight: 400,
            maxWidth: '100%',
            height: 'auto',
            minHeight: wrappedLabel !== undefined ? 18 : 28,
            whiteSpace: 'normal',
            width: side ? '100%' : undefined,
            padding: side || wrappedLabel !== undefined ? 0 : undefined,
            columnGap: wrappedLabel !== undefined ? 0 : undefined,
            justifyContent: side ? 'flex-start' : undefined,
          }}
          onPress={() => props.onClick?.(item.seriesName)}
          onFocus={() => props.onMouseOver?.(item.seriesName)}
          onBlur={() => props.onMouseOut?.(item.seriesName)}
          onKeyDown={onKeyDown}
        >
          {children}
        </ActionButton>
      </span>
      {props.renderContextMenu && (
        <Popover
          hideArrow
          triggerRef={anchor}
          isOpen={open}
          onOpenChange={setOpen}
          role="dialog"
          aria-label={item.label}
        >
          {open ? props.renderContextMenu(item.seriesName, () => setOpen(false)) : null}
        </Popover>
      )}
    </>
  );
}

function StandaloneLegendEntry({
  item,
  side,
  wrappedLabel,
  wrapWidth,
  ...props
}: Readonly<
  Props & {
    item: LegendItem;
    side: boolean;
    wrappedLabel?: string;
    wrapWidth?: number;
  }
>) {
  const descriptionId = useId();
  const hidden = props.hiddenSeries?.includes(item.seriesName) ?? false;
  const interactive = Boolean(props.onClick || props.onMouseOver || props.onMouseOut || props.renderContextMenu);
  const content = (
    <StandaloneLegendContent
      item={item}
      side={side}
      hidden={hidden}
      colorScheme={props.colorScheme}
      labelLimit={props.labelLimit}
      wrappedLabel={wrappedLabel}
      wrapWidth={wrapWidth}
    />
  );
  return (
    <li
      className="rsc-legend-entry"
      style={{
        display: 'flex',
        minWidth: 0,
        maxWidth: '100%',
        flexShrink: side ? 0 : undefined,
      }}
    >
      {item.description && (
        <span
          id={descriptionId}
          style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}
        >
          {item.description}
        </span>
      )}
      {interactive ? (
        <StandaloneLegendAction
          {...props}
          item={item}
          side={side}
          hidden={hidden}
          wrappedLabel={wrappedLabel}
          descriptionId={descriptionId}
        >
          {content}
        </StandaloneLegendAction>
      ) : (
        content
      )}
    </li>
  );
}
