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
  useRef,
  useState,
} from 'react';

import { ActionButton, Popover } from '@react-spectrum/s2';
import {
  DEFAULT_LEGEND_LABEL_LIMIT,
  DEFAULT_LEGEND_SYMBOL_WIDTH,
  ROUNDED_SQUARE_PATH,
} from '@spectrum-charts/core-s2/constants';
import { getS2ColorValue } from '@spectrum-charts/core-s2/tokens';
import { legendSymbolShape } from '@spectrum-charts/vega-spec-builder-s2';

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
    | 'position'
    | 'renderContextMenu'
  > & { items: readonly LegendItem[] }
>;

export function StandaloneLegend(props: Props) {
  const names = new Set<string>();
  for (const item of props.items) {
    if (!item.seriesName.trim() || names.has(item.seriesName) || !item.label.trim() || !item.color.trim()) {
      throw new Error('Standalone legend items require unique nonempty series names, nonempty labels, and colors.');
    }
    names.add(item.seriesName);
  }
  const side = props.position === 'left' || props.position === 'right';
  const align = props.align ?? (side ? 'middle' : 'start');
  const endJustification = align === 'end' ? 'flex-end' : 'center';
  return (
    <ul
      data-testid={props.dataTestId}
      className="rsc-legend"
      style={{
        display: side ? 'flex' : 'grid',
        gridTemplateColumns: side
          ? undefined
          : `repeat(auto-fit, minmax(0, ${(props.labelLimit ?? DEFAULT_LEGEND_LABEL_LIMIT) + 32}px))`,
        flexDirection: side ? 'column' : 'row',
        flexWrap: side ? 'nowrap' : 'wrap',
        alignItems: side ? 'stretch' : 'center',
        justifyContent: align === 'start' ? 'flex-start' : endJustification,
        gap: 0,
        padding: 0,
        margin: 0,
        listStyle: 'none',
        boxSizing: 'border-box',
        minHeight: side && align === 'middle' ? '100%' : undefined,
        minWidth: 0,
      }}
    >
      {props.items
        .filter((item) => !props.hiddenEntries?.includes(item.seriesName))
        .map((item) => (
          <StandaloneLegendEntry key={item.seriesName} {...props} item={item} side={side} />
        ))}
    </ul>
  );
}

function StandaloneLegendContent({
  item,
  side,
  hidden,
  colorScheme,
  labelLimit,
}: Readonly<
  Pick<LegendProps, 'colorScheme' | 'labelLimit'> & {
    item: LegendItem;
    side: boolean;
    hidden: boolean;
  }
>) {
  const textColor = getS2ColorValue(hidden ? 'gray-500' : 'gray-700', colorScheme ?? 'light');
  const color = hidden ? textColor : getS2ColorValue(item.color, colorScheme ?? 'light');
  const contentStyle: CSSProperties = {
    display: 'inline-grid',
    gridTemplateColumns: `${DEFAULT_LEGEND_SYMBOL_WIDTH}px minmax(0, 1fr)`,
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
    maxWidth: '100%',
    width: side ? '100%' : undefined,
    padding: side ? '4px 8px' : undefined,
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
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
          fontSize: 12,
          lineHeight: '18px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: labelLimit,
          color: textColor,
        }}
      >
        {item.label}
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
  descriptionId,
  children,
  ...props
}: Readonly<
  Props & {
    item: LegendItem;
    side: boolean;
    hidden: boolean;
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
          aria-describedby={item.description ? descriptionId : undefined}
          aria-haspopup={props.renderContextMenu ? 'dialog' : undefined}
          aria-expanded={props.renderContextMenu ? open : undefined}
          aria-keyshortcuts={props.renderContextMenu ? 'Shift+F10' : undefined}
          UNSAFE_style={{
            fontSize: 12,
            fontWeight: 400,
            maxWidth: '100%',
            height: 'auto',
            minHeight: 28,
            whiteSpace: 'normal',
            width: side ? '100%' : undefined,
            padding: side ? 0 : undefined,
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
  ...props
}: Readonly<
  Props & {
    item: LegendItem;
    side: boolean;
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
        <StandaloneLegendAction {...props} item={item} side={side} hidden={hidden} descriptionId={descriptionId}>
          {content}
        </StandaloneLegendAction>
      ) : (
        content
      )}
    </li>
  );
}
