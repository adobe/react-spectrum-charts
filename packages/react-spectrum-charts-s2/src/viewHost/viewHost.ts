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
import { Spec, View } from 'vega';

import { DRAW_IN_PAINT_FADE_MS, S2_EASE_OUT } from '@spectrum-charts/core-s2/constants';

import { getDrawInHoldDeadline, isDrawInHoldOver } from '../animation/animationTicker.js';
import { VegaEnvironment, vegaViewAdapter } from './vegaViewAdapter.js';
import { SplitSpec, ViewAdapter, ViewAnimation, getChangedSignals } from './viewAdapter.js';

// Framework-agnostic owner of a chart's view: creation, update routing, the animation ticker and teardown.
// Views are created and updated through a ViewAdapter. Must not depend on React.

/** Everything a view is built or updated from. */
export interface ViewHostInputs {
  /** Inputs outside the spec that a view only takes when it's created; a change rebuilds the view */
  environment: VegaEnvironment;
  height: number;
  /** Called once per new view; a new function rebuilds the view */
  onNewView: (view: View) => void;
  /** Values that override the spec's signal initial values */
  signals?: Record<string, unknown>;
  spec: Spec;
  /** Rows for the table dataset */
  table: unknown[] | undefined;
  width: number;
}

/** How an update was applied to the chart. */
export type UpdateRoute = 'none' | 'deferred' | 'rebuild' | 'incremental' | 'noop';

export interface ViewHost {
  /** Routes new inputs to a rebuild, signal and data updates, a resize, or nothing; equal inputs are a no-op */
  update: (inputs: ViewHostInputs) => UpdateRoute;
  /** Waits for the latest inputs, including updates requested while waiting */
  whenRendered: () => Promise<View>;
  /** Finalizes the view and detaches it from the animation ticker */
  destroy: () => void;
}

/** Adapter for the views the host creates. */
export type ViewHostAdapter = ViewAdapter<Spec, View, VegaEnvironment>;

type PendingDrawIn = { holdUntil: number; faded: boolean };

/** A view that has been embedded or is being embedded, and the inputs it currently reflects. */
interface ActiveView {
  view?: View;
  cancelled: boolean;
  failed: boolean;
  inputs: ViewHostInputs;
  /** Spec as embedded, for carrying draw-in to the next view */
  spec: Spec;
  embeddedAt: number;
  pending?: PendingDrawIn;
  detachTicker?: () => void;
  program: string;
  signalValues: Map<string, unknown>;
  table: unknown[] | undefined;
  tableJson: string;
  hasRows: boolean;
  work?: Promise<void>;
}

/**
 * Gets the unstarted draw-in a fresh embed belongs to, starting one if none is pending.
 * @param freshDrawIn - whether this embed draws in from the start
 * @param pendingDrawIn - the chart's unstarted draw-in, kept across rebuilds
 * @returns pending draw-in, or undefined when this embed doesn't draw in fresh
 */
const getPendingDrawIn = (
  freshDrawIn: boolean,
  pendingDrawIn: PendingDrawIn | undefined
): PendingDrawIn | undefined => {
  if (!freshDrawIn) {
    return undefined;
  }
  return pendingDrawIn ?? { holdUntil: getDrawInHoldDeadline(), faded: false };
};

/**
 * Fades a draw-in's first paint in from transparent, once per unstarted draw-in.
 * @param container - element the view renders into
 * @param pending - the unstarted draw-in being painted
 */
const fadeInFirstPaint = (container: HTMLElement, pending: PendingDrawIn | undefined): void => {
  if (pending) {
    pending.faded = true;
  }
  container.style.opacity = '';
  container.animate?.([{ opacity: 0 }, { opacity: 1 }], {
    duration: DRAW_IN_PAINT_FADE_MS,
    easing: `cubic-bezier(${S2_EASE_OUT.join(', ')})`,
  });
};

/**
 * Gets the draw-in start for the next view; past the hold, rebuilds too fast to tick start from this embed instead.
 * @param animation - adapter's draw-in support
 * @param active - the view being retired
 * @returns start time, or undefined to draw in fresh
 */
const getCarriedDrawInStart = (
  animation: ViewAnimation<Spec, View> | undefined,
  { view, spec, pending, embeddedAt }: ActiveView
): number | undefined => {
  if (!animation) {
    return undefined;
  }
  const start = animation.getDrawInStart(view, spec);
  if (start || !pending) {
    return start;
  }
  return isDrawInHoldOver(pending.holdUntil) ? embeddedAt : undefined;
};

/**
 * Checks whether an update can't be applied to the current view.
 * @param adapter - view adapter
 * @param active - current view
 * @param inputs - next inputs
 * @param split - next spec, split
 * @returns boolean
 */
const needsRebuild = (
  adapter: ViewHostAdapter,
  active: ActiveView,
  inputs: ViewHostInputs,
  split: SplitSpec
): boolean =>
  active.failed ||
  active.program !== split.program ||
  !adapter.isSameEnvironment(active.inputs.environment, inputs.environment) ||
  active.inputs.onNewView !== inputs.onNewView ||
  // an empty chart has nothing drawn, so data arriving or leaving restarts draw-in in a new view
  (Boolean(adapter.animation?.hasDrawIn(active.spec)) && active.hasRows !== Boolean(split.table?.length));

/**
 * Creates the host that owns the view rendered into a container.
 * @param container - element the view renders into
 * @param adapter - creates and updates the views
 * @returns ViewHost
 */
export const createViewHost = (container: HTMLElement, adapter: ViewHostAdapter = vegaViewAdapter): ViewHost => {
  const { animation } = adapter;
  let active: ActiveView | undefined;
  let latest: ViewHostInputs | undefined;
  let destroyed = false;
  let pending: Promise<void> | undefined;
  let finishPending: (() => void) | undefined;
  let failure: { error: unknown } | undefined;
  // carried across rebuilds so draw-in plays once per host
  let drawInStart: number | undefined;
  // a draw-in that hasn't started yet keeps one hold deadline and one paint fade across rebuilds
  let pendingDrawIn: PendingDrawIn | undefined;

  const finish = (): void => {
    pending = undefined;
    finishPending?.();
    finishPending = undefined;
  };

  const begin = (): void => {
    const previous = finishPending;
    failure = undefined;
    pending = new Promise((resolve) => {
      finishPending = resolve;
    });
    previous?.();
  };

  const run = (
    current: ActiveView,
    inputs: ViewHostInputs,
    work: (isCurrent: () => boolean) => void | Promise<void>
  ): void => {
    const perform = async () => {
      if (current.cancelled) return;
      await work(() => !current.cancelled);
      if (!current.cancelled && latest === inputs) finish();
    };
    const workPromise = current.work ? current.work.then(perform) : perform();
    current.work = workPromise;
    void workPromise.then(
      () => {
        if (current.work === workPromise) current.work = undefined;
      },
      (error: unknown) => {
        current.failed = true;
        if (current.cancelled || (latest !== inputs && current.work !== workPromise)) return;
        failure = { error };
        finish();
        console.error('Failed to render chart:', error);
      }
    );
  };

  const retire = (): void => {
    const retired = active;
    if (!retired) {
      return;
    }
    active = undefined;
    retired.cancelled = true;
    container.style.opacity = '';
    retired.detachTicker?.();
    drawInStart ??= getCarriedDrawInStart(animation, retired);
    if (drawInStart) {
      pendingDrawIn = undefined;
    }
    if (retired.view) {
      adapter.destroyView(retired.view);
    }
  };

  const build = (inputs: ViewHostInputs, spec: Spec, split: SplitSpec): void => {
    retire();
    const { environment, height, width } = inputs;
    const embeddedAt = Date.now();
    const isAnimated = Boolean(animation?.isAnimated(spec));
    const hasRows = Boolean(animation?.hasRows(spec));
    if (!hasRows) {
      drawInStart = undefined;
      pendingDrawIn = undefined;
    }
    const freshDrawIn = Boolean(animation?.hasDrawIn(spec)) && hasRows && !drawInStart;
    const pending = getPendingDrawIn(freshDrawIn, pendingDrawIn);
    pendingDrawIn = pending ?? pendingDrawIn;
    const fadeIn = pending?.faded === false;
    animation?.prepareSpec(spec, drawInStart, embeddedAt);
    // hidden until the first paint, which then fades in instead of flickering in
    if (fadeIn) {
      container.style.opacity = '0';
    }

    const next: ActiveView = {
      cancelled: false,
      failed: false,
      inputs,
      spec,
      embeddedAt,
      pending,
      program: split.program,
      signalValues: split.signalValues,
      table: split.table,
      // serialized before vega adds fields to the rows
      tableJson: JSON.stringify(split.table),
      hasRows,
    };
    active = next;

    run(next, inputs, async (isCurrent) => {
      const view = await adapter.createView(container, spec, environment, { width, height });
      if (next.cancelled) {
        adapter.destroyView(view);
        return;
      }
      next.view = view;
      if (fadeIn) {
        fadeInFirstPaint(container, pending);
      }
      if (animation && isAnimated) {
        next.detachTicker = animation.attachTicker(view, container, pending?.holdUntil);
      }
      inputs.onNewView(view);
      const started = adapter.startView(view, isCurrent);
      // Queue inputs received during embed behind the initial layout passes.
      if (latest && latest !== inputs) update(latest);
      await started;
    });
  };

  const applyIncremental = (current: ActiveView, view: View, inputs: ViewHostInputs, split: SplitSpec): UpdateRoute => {
    const signals = getChangedSignals(current.signalValues, split.signalValues);
    const tableJson = split.table === current.table ? current.tableJson : JSON.stringify(split.table);
    const tableChanged = tableJson !== current.tableJson;
    const resized = inputs.width !== current.inputs.width || inputs.height !== current.inputs.height;
    Object.assign(current, { inputs, signalValues: split.signalValues, table: split.table, tableJson });

    if (!signals.length && !tableChanged && !resized) {
      run(current, inputs, () => undefined);
      return 'noop';
    }
    run(current, inputs, (isCurrent) =>
      adapter.updateView(
        view,
        {
          signals,
          table: tableChanged ? split.table ?? [] : undefined,
          size: resized ? { width: inputs.width, height: inputs.height } : undefined,
        },
        isCurrent
      )
    );
    return 'incremental';
  };

  const update = (inputs: ViewHostInputs): UpdateRoute => {
    if (destroyed) {
      return 'none';
    }
    if (latest === inputs && active?.inputs === inputs) {
      return 'noop';
    }
    latest = inputs;
    begin();
    if (!inputs.width || !inputs.height) {
      return 'none';
    }
    try {
      const spec = adapter.prepareSpec(inputs.spec, inputs.table, inputs.signals);
      const split = adapter.splitSpec(spec);
      if (!active || needsRebuild(adapter, active, inputs, split)) {
        build(inputs, spec, split);
        return 'rebuild';
      }
      if (!active.view) {
        return 'deferred';
      }
      return applyIncremental(active, active.view, inputs, split);
    } catch (error) {
      failure = { error };
      finish();
      throw error;
    }
  };

  const destroy = (): void => {
    destroyed = true;
    retire();
    finish();
  };

  const whenRendered = async (): Promise<View> => {
    while (pending) await pending;
    if (destroyed) throw new Error('Chart was destroyed before rendering completed.');
    if (failure) throw failure.error;
    if (!active?.view) throw new Error('Chart has not rendered.');
    return active.view;
  };

  return { update, whenRendered, destroy };
};
