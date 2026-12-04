# Visual regression tests

Screenshots of generated S2 charts in each interaction state, compared pixel by pixel with
baselines recorded from `main`. A difference fails the test.

## Cases

**Area, Bar, Bullet, Combo, Donut, Line, and Scatter** each run the same single-datum,
multi-series, and null-data scenarios in SVG and canvas, at every size tier of that chart
type. Scenarios include zero/negative values. Each chart's `sizes` holds one width/height in
the middle of each tier, derived from the S2 breakpoints: most charts use S/M/L by container
width (`CHART_SIZE_BREAKPOINTS`), while Donut uses XS–XL by plot size
(`DONUT_SIZE_TIER_LABELED_CHART_SIZES`). Case names read `<chart>-<scenario>-<size>`, e.g.
`line-series-S`. Select a subset with `-g`, e.g. `yarn test:visual -g "svg .*-XS$"`.
Donut/Bullet use one row per series and positive metrics.

Each chart's `features` add prop-heavy cases on multi-series data at every size, named
`<chart>-<feature>-<size>`, so a different rendering engine can be checked pixel for pixel.
`full` turns on as many compatible props and children as possible (title, axis titles,
reference lines, labels, trendlines, legend title, …); the other features cover options that
can't be combined with it, such as horizontal or trellised bars, sparklines, pie or
semicircle donuts, and row-direction bullets.

Each chart's `regressions` add configurations behind past bugs, named
`<chart>-regression-<variant>` and run at M: Line basis interpolation (#1034) and fixed metric
axis (#1014), and a Scatter recolored trendline (#831).

Every case captures `initial`, `hover` (on the drawn mark of a target datum, or the chart's
fixed `hover` fraction if no mark is found) and `leave`, plus `legendHover` (first legend
entry) and `highlight` (controlled series/item highlight) where the chart supports them.

Each screenshot is the whole page: the chart on a blank margin (`STAGE_MARGIN`), so tooltips
and anything painted past the chart edge are captured rather than cropped. The runner measures
the rendered chart and sizes the page to leave `STAGE_MARGIN` on every side, whatever the story
decorators add. Each mark's `ChartInspect` shows a short series/value tooltip
(`charts/inspect.tsx`), and before capturing, the runner hovers once and grows the page until
the tooltip fits; the chart's size never changes. Animations are disabled; locale, timezone,
and device scale are fixed. The fixture waits for fonts before rendering, and font loading must
succeed. Storybook loads adobe-clean from Typekit; font assets are not yet pinned.

Some null-data charts currently produce rendering errors; their screenshots record that
behavior. Finish package builds before running; rebuilding while Storybook runs can
invalidate its resolved modules.

## Pixel comparison

Run from the repository root:

```sh
yarn build:s2
yarn playwright install chromium # first run only
yarn test:visual --update-snapshots=all # on main: record baselines
yarn test:visual                        # on your branch: compare
```

Every state image is compared with its baseline (`toMatchSnapshot`, a per-pixel color
`threshold` of 0.02 and up to 20 differing pixels for anti-aliasing; Playwright's default 0.2
misses light gray grid lines). A difference or a missing baseline fails the case. Playwright
writes `<state>-expected.png`, `-actual.png` and `-diff.png` under `test-results/visual-diffs/`
and shows them in its HTML report (`yarn playwright show-report`).
The runner also writes `<case>-<state>-compare.png` beside them and attaches it to the report: baseline, new and diff
side by side, with a blue box around each changed region (red diff pixels grouped into
neighboring 16px cells). `case.json` lists the boxes under `differences`, in screenshot pixels, with the
case title, revision, browser, platform, `chartBox`, states with no baseline (`missing`) and any browser errors.

Baselines live outside the repository, in `test-results/visual-baseline/` (override with
`VISUAL_BASELINE`), as `<renderer>/<chart>/<case>/<state>-<platform>.png`, e.g.
`svg/line/line-full-M/initial-darwin.png`. File names end in the platform (`initial-linux.png`, `initial-darwin.png`)
because fonts render differently per OS, so local macOS baselines never compare against CI's.

Port 6012 is used by default. Override `STORYBOOK_PORT` if occupied. Server reuse is
disabled unless explicitly enabled with `VISUAL_REUSE_STORYBOOK=1`; only reuse a server
from the checkout being captured. Existing `yarn test:browser` coverage is unchanged.

### In CI

`.github/workflows/visual.yml` runs in the `mcr.microsoft.com/playwright` image matching
`@playwright/test`, so the browser and fonts never change between runs.

- A push to `main` (and a weekly run, so the artifact never expires) records every baseline
  and uploads them as the `visual-baselines` artifact, kept for 90 days.
- A pull request only screenshots the charts its changed files can affect, chosen by
  `src/dev/VisualTests/visualOwners.ts` (e.g. a `line/` change runs line and combo). Shared or
  unrecognized S2 files run every chart; files that can't change an S2 render (S1 packages,
  docs, tests, stories) run none, and then install, build and compare are skipped. Add the
  `visual-all` label to run every chart. Locally, `VISUAL_CHARTS=line,combo` does the same.
- The selected charts are compared with the latest successful `main` artifact. On failure it
  uploads `visual-differences`: everything in `test-results/visual-diffs/`. It also uploads each
  comparison image as its own unzipped artifact (up to 60: every case, then its other states) and posts one PR comment linking
  them, updated on every run and marked as passing once the screenshots match again. The links
  need a signed-in GitHub user, so the images can't render inline. Fork PRs get a read-only
  token, so they only get the artifacts.
- If the differences are intended, a maintainer adds the `visual-change` label; the
  comparison still reports them but no longer fails the check. The new screenshots become the
  baselines once the PR merges to `main`.

A PR is compared with the latest `main`, so merge or rebase `main` if unrelated differences appear.

## Adding cases and porting

Everything for one chart type lives in its own folder, `src/dev/VisualTests/charts/<chart>/`:

- `cases.ts` — size tiers, data shape, features and past-bug regressions. Plain data, so the
  Node runner can import it.
- `marks.tsx` — exactly what is drawn: axes, mark, children, legend and how each
  feature or regression variant changes them. It returns an array rather than a component or fragment
  because `<Chart>` only reads its direct children.

Shared pieces sit beside the folder: `visualSizes.ts` (size tiers), `visualCases.ts`
(scenarios and the case list) and `VisualTests.story.tsx` (data, hover probes and the
`<Chart>` wrapper). Adding a chart means adding its two files and registering them in
`charts/index.ts` and `charts/marks.tsx`, and mapping its source folders in `visualOwners.ts`;
the runner does not change.

The runner, config and workflow do not depend on Vega or React; another repository needs only
a fixture page that renders a case from URL args and reports `data-ready`, `data-input`
(hover fraction and controlled highlight) and optional `markPoint`/`legendPoint` hooks.
