# Histogram

**Stage:** Lab

Histograms show how a numeric field is distributed. `Histogram` splits the field's range into bins on a continuous x axis and draws one bar per bin, as tall as the number of rows in it.

```jsx
import {
  Axis,
  Chart,
  Legend,
  Title,
} from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Title text="API response times" />
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={100} color="endpoint" />
  <Legend />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `color` on `Histogram`: `static` or `endpoint`. Shown: `endpoint`.
-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `count`.
-   `position` on `Legend`: `none`, `bottom`, `right`, `top` or `left`. Shown: `bottom`.
-   `text` on `Title`: any text. Shown: `API response times`.

Use a histogram to see the shape of one measure: where values cluster, how far they spread, and whether they skew or have gaps. Use a [bar chart](/react-spectrum-charts/s2/docs/docs/bar) to compare values across named categories, and a box plot when you only need medians and quartiles to compare many groups side by side.

`Histogram` is a lab component. Import it from the `lab` subpath:

```tsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';
```

## Data

`data` goes on `Chart` as an array of raw rows, one per observation; `Histogram` does the binning and counting. `metric` names the numeric field to bin (default `value`). Rows where that field isn't a finite number, such as `null`, are left out of every bin and every total. The examples on this page use `histogramResponseData`, one row per API request, where two timed-out requests have no `responseTime`:

```ts
const histogramResponseData = [
  { id: 1, endpoint: 'Search', responseTime: 96, payloadSize: 16 },
  { id: 2, endpoint: 'Checkout', responseTime: 277, payloadSize: 18 },
  { id: 3, endpoint: 'Search', responseTime: 211, payloadSize: 22 },
  { id: 4, endpoint: 'Checkout', responseTime: 290, payloadSize: 33 },
  { id: 5, endpoint: 'Search', responseTime: 82, payloadSize: 23 },
  { id: 6, endpoint: 'Checkout', responseTime: 237, payloadSize: 33 },
  { id: 7, endpoint: 'Search', responseTime: 176, payloadSize: 19 },
  { id: 8, endpoint: 'Checkout', responseTime: 302, payloadSize: 53 },
  { id: 9, endpoint: 'Search', responseTime: 156, payloadSize: 25 },
  { id: 10, endpoint: 'Checkout', responseTime: 599, payloadSize: 51 },
  { id: 11, endpoint: 'Search', responseTime: 97, payloadSize: 12 },
  { id: 12, endpoint: 'Checkout', responseTime: 117, payloadSize: 33 },
  { id: 13, endpoint: 'Search', responseTime: 70, payloadSize: 22 },
  { id: 14, endpoint: 'Checkout', responseTime: 302, payloadSize: 42 },
  { id: 15, endpoint: 'Search', responseTime: 204, payloadSize: 22 },
  { id: 16, endpoint: 'Checkout', responseTime: 961, payloadSize: 105 },
  { id: 17, endpoint: 'Search', responseTime: 381, payloadSize: 30 },
  { id: 18, endpoint: 'Checkout', responseTime: 490, payloadSize: 48 },
  { id: 19, endpoint: 'Search', responseTime: 137, payloadSize: 35 },
  { id: 20, endpoint: 'Checkout', responseTime: 294, payloadSize: 34 },
  { id: 21, endpoint: 'Search', responseTime: 64, payloadSize: 6 },
  { id: 22, endpoint: 'Checkout', responseTime: 512, payloadSize: 60 },
  { id: 23, endpoint: 'Search', responseTime: 158, payloadSize: 21 },
  { id: 24, endpoint: 'Checkout', responseTime: 459, payloadSize: 52 },
  { id: 25, endpoint: 'Search', responseTime: 72, payloadSize: 4 },
  { id: 26, endpoint: 'Checkout', responseTime: 272, payloadSize: 7 },
  { id: 27, endpoint: 'Search', responseTime: 144, payloadSize: 10 },
  { id: 28, endpoint: 'Checkout', responseTime: 338, payloadSize: 43 },
  { id: 29, endpoint: 'Search', responseTime: 101, payloadSize: 25 },
  { id: 30, endpoint: 'Checkout', responseTime: 417, payloadSize: 37 },
  { id: 31, endpoint: 'Checkout', responseTime: null, payloadSize: 52 },
  { id: 32, endpoint: 'Search', responseTime: 137, payloadSize: 27 },
  { id: 33, endpoint: 'Checkout', responseTime: 228, payloadSize: 13 },
  { id: 34, endpoint: 'Search', responseTime: 141, payloadSize: 14 },
  { id: 35, endpoint: 'Checkout', responseTime: 253, payloadSize: 24 },
  { id: 36, endpoint: 'Search', responseTime: 178, payloadSize: 17 },
  { id: 37, endpoint: 'Checkout', responseTime: 151, payloadSize: 14 },
  { id: 38, endpoint: 'Search', responseTime: 83, payloadSize: 4 },
  { id: 39, endpoint: 'Checkout', responseTime: 603, payloadSize: 80 },
  { id: 40, endpoint: 'Search', responseTime: 106, payloadSize: 4 },
  { id: 41, endpoint: 'Checkout', responseTime: 323, payloadSize: 40 },
  { id: 42, endpoint: 'Search', responseTime: 125, payloadSize: 21 },
  { id: 43, endpoint: 'Checkout', responseTime: 1570, payloadSize: 151 },
  { id: 44, endpoint: 'Search', responseTime: 178, payloadSize: 15 },
  { id: 45, endpoint: 'Checkout', responseTime: 445, payloadSize: 50 },
  { id: 46, endpoint: 'Search', responseTime: 166, payloadSize: 15 },
  { id: 47, endpoint: 'Checkout', responseTime: 811, payloadSize: 82 },
  { id: 48, endpoint: 'Search', responseTime: 298, payloadSize: 27 },
  { id: 49, endpoint: 'Checkout', responseTime: 411, payloadSize: 57 },
  { id: 50, endpoint: 'Search', responseTime: 179, payloadSize: 27 },
  { id: 51, endpoint: 'Checkout', responseTime: 312, payloadSize: 22 },
  { id: 52, endpoint: 'Search', responseTime: 245, payloadSize: 20 },
  { id: 53, endpoint: 'Checkout', responseTime: 273, payloadSize: 38 },
  { id: 54, endpoint: 'Search', responseTime: 128, payloadSize: 12 },
  { id: 55, endpoint: 'Checkout', responseTime: 295, payloadSize: 21 },
  { id: 56, endpoint: 'Search', responseTime: 84, payloadSize: 4 },
  { id: 57, endpoint: 'Checkout', responseTime: 597, payloadSize: 56 },
  { id: 58, endpoint: 'Search', responseTime: 63, payloadSize: 14 },
  { id: 59, endpoint: 'Checkout', responseTime: 884, payloadSize: 77 },
  { id: 60, endpoint: 'Search', responseTime: 165, payloadSize: 34 },
  { id: 61, endpoint: 'Checkout', responseTime: 312, payloadSize: 45 },
  { id: 62, endpoint: 'Search', responseTime: 153, payloadSize: 11 },
  { id: 63, endpoint: 'Checkout', responseTime: 277, payloadSize: 29 },
  { id: 64, endpoint: 'Search', responseTime: 228, payloadSize: 17 },
  { id: 65, endpoint: 'Checkout', responseTime: 360, payloadSize: 49 },
  { id: 66, endpoint: 'Search', responseTime: 133, payloadSize: 4 },
  { id: 67, endpoint: 'Checkout', responseTime: 509, payloadSize: 59 },
  { id: 68, endpoint: 'Search', responseTime: 161, payloadSize: 24 },
  { id: 69, endpoint: 'Checkout', responseTime: 780, payloadSize: 98 },
  { id: 70, endpoint: 'Search', responseTime: 105, payloadSize: 12 },
  { id: 71, endpoint: 'Checkout', responseTime: 224, payloadSize: 32 },
  { id: 72, endpoint: 'Search', responseTime: null, payloadSize: 18 },
  { id: 73, endpoint: 'Search', responseTime: 148, payloadSize: 4 },
  { id: 74, endpoint: 'Checkout', responseTime: 278, payloadSize: 31 },
  { id: 75, endpoint: 'Search', responseTime: 263, payloadSize: 30 },
  { id: 76, endpoint: 'Checkout', responseTime: 715, payloadSize: 79 },
  { id: 77, endpoint: 'Search', responseTime: 672, payloadSize: 89 },
  { id: 78, endpoint: 'Checkout', responseTime: 364, payloadSize: 29 },
  { id: 79, endpoint: 'Search', responseTime: 109, payloadSize: 4 },
  { id: 80, endpoint: 'Checkout', responseTime: 246, payloadSize: 18 },
  { id: 81, endpoint: 'Search', responseTime: 297, payloadSize: 47 },
  { id: 82, endpoint: 'Checkout', responseTime: 282, payloadSize: 34 },
  { id: 83, endpoint: 'Search', responseTime: 306, payloadSize: 38 },
  { id: 84, endpoint: 'Checkout', responseTime: 386, payloadSize: 37 },
  { id: 85, endpoint: 'Search', responseTime: 127, payloadSize: 16 },
  { id: 86, endpoint: 'Checkout', responseTime: 203, payloadSize: 23 },
  { id: 87, endpoint: 'Search', responseTime: 98, payloadSize: 24 },
  { id: 88, endpoint: 'Checkout', responseTime: 248, payloadSize: 27 },
  { id: 89, endpoint: 'Search', responseTime: 128, payloadSize: 27 },
  { id: 90, endpoint: 'Checkout', responseTime: 105, payloadSize: 4 },
  { id: 91, endpoint: 'Search', responseTime: 132, payloadSize: 28 },
  { id: 92, endpoint: 'Checkout', responseTime: 230, payloadSize: 14 },
  { id: 93, endpoint: 'Search', responseTime: 131, payloadSize: 17 },
  { id: 94, endpoint: 'Checkout', responseTime: 803, payloadSize: 85 },
  { id: 95, endpoint: 'Search', responseTime: 268, payloadSize: 18 },
  { id: 96, endpoint: 'Checkout', responseTime: 304, payloadSize: 30 },
  { id: 97, endpoint: 'Search', responseTime: 73, payloadSize: 10 },
  { id: 98, endpoint: 'Checkout', responseTime: 427, payloadSize: 51 },
];
```

```tsx
<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" />
</Chart>
```

Add `Axis` siblings to label the scales. The x scale spans the bins, and the y scale starts at 0. Field names may contain spaces or hyphens, such as `metric="response time"`. Dot paths such as `metric="request.duration"` read nested fields; escape a literal dot with a backslash.

### Empty and loading

When `data` is an empty array, `Chart` shows `emptyStateText` instead. Set `loading` on `Chart` to show a spinner while data loads. If the array is nonempty but every observation is invalid or excluded, no bars or density curves are drawn. Automatic continuous axes use `[0, 1]`; an explicit axis `range` still takes precedence.

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={emptyData} emptyStateText="No requests in this period">
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   **state**: `empty`, `invalid` or `loading`. Shown: `empty`.
-   `emptyStateText` on `Chart`: any text. Shown: `No requests in this period`.

With **state** set to `invalid`:

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart
  data={[{ id: 1, endpoint: 'Search', responseTime: null, payloadSize: 16 }, { id: 2, endpoint: 'Checkout', responseTime: null, payloadSize: 18 }, { id: 3, endpoint: 'Search', responseTime: null, payloadSize: 22 }, { id: 4, endpoint: 'Checkout', responseTime: null, payloadSize: 33 }, { id: 5, endpoint: 'Search', responseTime: null, payloadSize: 23 }, { id: 6, endpoint: 'Checkout', responseTime: null, payloadSize: 33 }, { id: 7, endpoint: 'Search', responseTime: null, payloadSize: 19 }, { id: 8, endpoint: 'Checkout', responseTime: null, payloadSize: 53 }, { id: 9, endpoint: 'Search', responseTime: null, payloadSize: 25 }, { id: 10, endpoint: 'Checkout', responseTime: null, payloadSize: 51 }, { id: 11, endpoint: 'Search', responseTime: null, payloadSize: 12 }, { id: 12, endpoint: 'Checkout', responseTime: null, payloadSize: 33 }, { id: 13, endpoint: 'Search', responseTime: null, payloadSize: 22 }, { id: 14, endpoint: 'Checkout', responseTime: null, payloadSize: 42 }, { id: 15, endpoint: 'Search', responseTime: null, payloadSize: 22 }, { id: 16, endpoint: 'Checkout', responseTime: null, payloadSize: 105 }, { id: 17, endpoint: 'Search', responseTime: null, payloadSize: 30 }, { id: 18, endpoint: 'Checkout', responseTime: null, payloadSize: 48 }, { id: 19, endpoint: 'Search', responseTime: null, payloadSize: 35 }, { id: 20, endpoint: 'Checkout', responseTime: null, payloadSize: 34 }, { id: 21, endpoint: 'Search', responseTime: null, payloadSize: 6 }, { id: 22, endpoint: 'Checkout', responseTime: null, payloadSize: 60 }, { id: 23, endpoint: 'Search', responseTime: null, payloadSize: 21 }, { id: 24, endpoint: 'Checkout', responseTime: null, payloadSize: 52 }, { id: 25, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 26, endpoint: 'Checkout', responseTime: null, payloadSize: 7 }, { id: 27, endpoint: 'Search', responseTime: null, payloadSize: 10 }, { id: 28, endpoint: 'Checkout', responseTime: null, payloadSize: 43 }, { id: 29, endpoint: 'Search', responseTime: null, payloadSize: 25 }, { id: 30, endpoint: 'Checkout', responseTime: null, payloadSize: 37 }, { id: 31, endpoint: 'Checkout', responseTime: null, payloadSize: 52 }, { id: 32, endpoint: 'Search', responseTime: null, payloadSize: 27 }, { id: 33, endpoint: 'Checkout', responseTime: null, payloadSize: 13 }, { id: 34, endpoint: 'Search', responseTime: null, payloadSize: 14 }, { id: 35, endpoint: 'Checkout', responseTime: null, payloadSize: 24 }, { id: 36, endpoint: 'Search', responseTime: null, payloadSize: 17 }, { id: 37, endpoint: 'Checkout', responseTime: null, payloadSize: 14 }, { id: 38, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 39, endpoint: 'Checkout', responseTime: null, payloadSize: 80 }, { id: 40, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 41, endpoint: 'Checkout', responseTime: null, payloadSize: 40 }, { id: 42, endpoint: 'Search', responseTime: null, payloadSize: 21 }, { id: 43, endpoint: 'Checkout', responseTime: null, payloadSize: 151 }, { id: 44, endpoint: 'Search', responseTime: null, payloadSize: 15 }, { id: 45, endpoint: 'Checkout', responseTime: null, payloadSize: 50 }, { id: 46, endpoint: 'Search', responseTime: null, payloadSize: 15 }, { id: 47, endpoint: 'Checkout', responseTime: null, payloadSize: 82 }, { id: 48, endpoint: 'Search', responseTime: null, payloadSize: 27 }, { id: 49, endpoint: 'Checkout', responseTime: null, payloadSize: 57 }, { id: 50, endpoint: 'Search', responseTime: null, payloadSize: 27 }, { id: 51, endpoint: 'Checkout', responseTime: null, payloadSize: 22 }, { id: 52, endpoint: 'Search', responseTime: null, payloadSize: 20 }, { id: 53, endpoint: 'Checkout', responseTime: null, payloadSize: 38 }, { id: 54, endpoint: 'Search', responseTime: null, payloadSize: 12 }, { id: 55, endpoint: 'Checkout', responseTime: null, payloadSize: 21 }, { id: 56, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 57, endpoint: 'Checkout', responseTime: null, payloadSize: 56 }, { id: 58, endpoint: 'Search', responseTime: null, payloadSize: 14 }, { id: 59, endpoint: 'Checkout', responseTime: null, payloadSize: 77 }, { id: 60, endpoint: 'Search', responseTime: null, payloadSize: 34 }, { id: 61, endpoint: 'Checkout', responseTime: null, payloadSize: 45 }, { id: 62, endpoint: 'Search', responseTime: null, payloadSize: 11 }, { id: 63, endpoint: 'Checkout', responseTime: null, payloadSize: 29 }, { id: 64, endpoint: 'Search', responseTime: null, payloadSize: 17 }, { id: 65, endpoint: 'Checkout', responseTime: null, payloadSize: 49 }, { id: 66, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 67, endpoint: 'Checkout', responseTime: null, payloadSize: 59 }, { id: 68, endpoint: 'Search', responseTime: null, payloadSize: 24 }, { id: 69, endpoint: 'Checkout', responseTime: null, payloadSize: 98 }, { id: 70, endpoint: 'Search', responseTime: null, payloadSize: 12 }, { id: 71, endpoint: 'Checkout', responseTime: null, payloadSize: 32 }, { id: 72, endpoint: 'Search', responseTime: null, payloadSize: 18 }, { id: 73, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 74, endpoint: 'Checkout', responseTime: null, payloadSize: 31 }, { id: 75, endpoint: 'Search', responseTime: null, payloadSize: 30 }, { id: 76, endpoint: 'Checkout', responseTime: null, payloadSize: 79 }, { id: 77, endpoint: 'Search', responseTime: null, payloadSize: 89 }, { id: 78, endpoint: 'Checkout', responseTime: null, payloadSize: 29 }, { id: 79, endpoint: 'Search', responseTime: null, payloadSize: 4 }, { id: 80, endpoint: 'Checkout', responseTime: null, payloadSize: 18 }, { id: 81, endpoint: 'Search', responseTime: null, payloadSize: 47 }, { id: 82, endpoint: 'Checkout', responseTime: null, payloadSize: 34 }, { id: 83, endpoint: 'Search', responseTime: null, payloadSize: 38 }, { id: 84, endpoint: 'Checkout', responseTime: null, payloadSize: 37 }, { id: 85, endpoint: 'Search', responseTime: null, payloadSize: 16 }, { id: 86, endpoint: 'Checkout', responseTime: null, payloadSize: 23 }, { id: 87, endpoint: 'Search', responseTime: null, payloadSize: 24 }, { id: 88, endpoint: 'Checkout', responseTime: null, payloadSize: 27 }, { id: 89, endpoint: 'Search', responseTime: null, payloadSize: 27 }, { id: 90, endpoint: 'Checkout', responseTime: null, payloadSize: 4 }, { id: 91, endpoint: 'Search', responseTime: null, payloadSize: 28 }, { id: 92, endpoint: 'Checkout', responseTime: null, payloadSize: 14 }, { id: 93, endpoint: 'Search', responseTime: null, payloadSize: 17 }, { id: 94, endpoint: 'Checkout', responseTime: null, payloadSize: 85 }, { id: 95, endpoint: 'Search', responseTime: null, payloadSize: 18 }, { id: 96, endpoint: 'Checkout', responseTime: null, payloadSize: 30 }, { id: 97, endpoint: 'Search', responseTime: null, payloadSize: 10 }, { id: 98, endpoint: 'Checkout', responseTime: null, payloadSize: 51 }]}
>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" />
</Chart>
```

With **state** set to `loading`:

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData} loading>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" />
</Chart>
```

## Bins

By default the bins are evenly sized and cover the data's range. The number of bins follows the number of rows (the Rice rule: twice the cube root of the row count, rounded up and kept between 5 and 50), and the bin width is rounded to a nice number, so 96 response times allow up to 10 bins and get 200ms bins. Bins inside the range with no rows draw at zero height, so gaps in the distribution stay visible.

-   `binCount` sets the maximum number of bins. The width is still rounded to a nice number, so you may get fewer bins than you ask for.
-   `binSize` sets an exact bin width and overrides `binCount`.
-   `extent` sets the `[min, max]` range to bin over, for example to leave out a long tail. Rows outside it are ignored, including when `max` falls inside a bin. Both endpoints are included, and the first bin starts exactly at `min` instead of a rounded value.

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `binCount` on `Histogram`: `auto`, `5`, `10`, `20` or `40`. Shown: `auto`.
-   `binSize` on `Histogram`: `none`, `25`, `50`, `100` or `250`. Shown: `none`.
-   `extent` on `Histogram`: `auto`, `0, 1000` or `0, 600`. Shown: `auto`.

### Anchoring bins

`binAnchor` sets a value that a bin edge lines up with. Bins keep their width and shift so one edge falls on the anchor, for example `binAnchor={50}` with `binSize={100}` makes bins of 50–150ms, 150–250ms, and so on, centered on whole hundreds. It applies to evenly sized bins only and is ignored with `binEdges`.

```jsx
import {
  Axis,
  Chart,
  ChartInspect,
} from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={100} binAnchor={50}>
    <ChartInspect>
      {(datum) => (
        <div>
          {datum.binStart}–{datum.binEnd} ms: {datum.count} requests
        </div>
      )}
    </ChartInspect>
  </Histogram>
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `binAnchor` on `Histogram`: `none`, `0`, `25` or `50`. Shown: `50`.
-   `binSize` on `Histogram`: `50` or `100`. Shown: `100`.

### Uneven bins

`binEdges` sets the edges of each bin, for bins that match meaningful thresholds such as service levels. It overrides `binCount`, `binSize`, and `extent`; rows below the first edge or above the last are ignored. Wide bins collect more rows just because they're wide, so pair uneven bins with `yValue="density"` to keep bar areas proportional to their share of rows.

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram
    metric="responseTime"
    binEdges={[0, 100, 250, 500, 1000, 1600]}
    yValue="density"
  />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `binEdges` on `Histogram`: `none` or `0, 100, 250, 500, 1000, 1600`. Shown: `0, 100, 250, 500, 1000, 1600`.
-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `density`.

## Series

Set `color` to a field to split the histogram into one series per value, each in the next color of the chart's `colors`. Every series uses the same bins, and the series stack on top of each other in each bin, so each stack is the overall distribution.

Without a field, every bar uses one static color, `categorical-100`. Pass `{ value: 'gray-700' }` or another color token for a different static color.

```jsx
import { Axis, Chart, Legend } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={50} color="endpoint" />
  <Legend />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `color` on `Histogram`: `endpoint` or `static`. Shown: `endpoint`.
-   `color` on `Histogram`: `categorical-100`, `categorical-200` or `gray-700`. Shown: `categorical-100`.

## Bar height

`yValue` sets what each bar's height measures:

-   `count` (default) is the number of rows in the bin.
-   `percent` is the bin's share of rows, from 0 to 1. Series share the overall total, so the whole stack adds up to 1.
-   `density` is the share divided by the bin width, so bar area, not height, shows the share. Use it with uneven bins.

`cumulative` adds up bars from left to right, so each bar shows how many rows are at or below its bin's end. With `percent` or `density`, cumulative bars show the cumulative share and end at 1.

```jsx
import { Axis, Chart, Legend } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram
    metric="responseTime"
    binSize={100}
    color="endpoint"
    yValue="percent"
  />
  <Legend />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `percent`.
-   `cumulative` on `Histogram`: `true` or `false`. Shown: `false`.

## Weighted bins

By default each bar counts the rows in its bin. Set `weight` to a numeric field to add up that field per bin instead, for example the total payload transferred by requests of each response time. Rows where the weight isn't a finite number are left out, like rows without a `metric` value. Weights must be nonnegative: negative-weight rows are also left out of bins and totals. Zero-weight rows still contribute to `count`, but not to the total weight.

-   Bin rows get a `sum` field with the bin's total; `count` is still the number of rows.
-   `percent`, `density`, and `cumulative` are worked out from the sums, so `percent` is the bin's share of the total weight.
-   The count axis title becomes "Sum of" and the field name, for example "Sum of payloadSize". Pass `title` on the `Axis` for a friendlier label.

```jsx
import {
  Axis,
  Chart,
  ChartInspect,
} from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={100} weight="payloadSize">
    <ChartInspect>
      {(datum) => (
        <div>
          {datum.binStart}–{datum.binEnd} ms: {datum.sum} KB in {datum.count} requests
        </div>
      )}
    </ChartInspect>
  </Histogram>
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `weight` on `Histogram`: `none` or `payloadSize`. Shown: `payloadSize`.
-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `count`.
-   `cumulative` on `Histogram`: `true` or `false`. Shown: `false`.

## Orientation

`orientation` sets which way bars grow:

-   `vertical` (default) puts bins along the x axis, with bars rising from the bottom.
-   `horizontal` puts bins up the y axis, lowest at the bottom, with bars growing to the right.

In a horizontal histogram, the count axis is the bottom or top `Axis`: it gets the automatic title and percentage labels, and the bin field's title goes on the left or right `Axis`.

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" baseline title="Response time (ms)" />
  <Axis position="bottom" grid />
  <Histogram metric="responseTime" binSize={100} orientation="horizontal" />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `orientation` on `Histogram`: `vertical` or `horizontal`. Shown: `horizontal`.
-   `color` on `Histogram`: `static` or `endpoint`. Shown: `static`.
-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `count`.

## Density curve

Set `densityCurve` to draw a smoothed estimate of the distribution (a kernel density estimate) as a line over the bars. The curve is scaled to match the bars, whether they show counts, shares, densities, or cumulative values, so it reads on the same axis. It shows the overall shape without the steps that the choice of bins adds. There's a single neutral line for the whole histogram, even when a `color` field splits it into series. The curve uses only the observations retained by `extent` or `binEdges`, just like the bars.

```jsx
import { Axis, Chart, Legend } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram
    metric="responseTime"
    binSize={100}
    color="endpoint"
    densityCurve
  />
  <Legend highlight />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `densityCurve` on `Histogram`: `true` or `false`. Shown: `true`.
-   `color` on `Histogram`: `static` or `endpoint`. Shown: `endpoint`.
-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `count`.
-   `cumulative` on `Histogram`: `true` or `false`. Shown: `false`.
-   `extent` on `Histogram`: `auto` or `0, 600`. Shown: `auto`.
-   `highlight` on `Legend`: `true` or `false`. Shown: `true`.

The curve isn't drawn with `weight`, or with `binEdges` unless `yValue="density"` or `cumulative` is set, since uneven bins have no single bin width to scale it to.

## Axis

The count axis is the left or right `Axis`, or the bottom or top `Axis` in a [horizontal histogram](#orientation). Without a `title`, it gets a localized title for what the bars measure: "Count", "Sum of" and the `weight` field, "Percent", "Density", "Cumulative count", or "Cumulative percent". Pass `title` to use your own, for example "Requests".

`percent` values, and cumulative shares (`cumulative` with `yValue="percent"` or `"density"`), go from 0 to 1, so the count axis labels them as percentages unless you set its `labelFormat`.

Bars are clipped to the plot area, so a fixed axis `range` that's narrower than the bins cuts bars off at the edge instead of drawing them over the axis.

```jsx
import { Axis, Chart } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `yValue` on `Histogram`: `count`, `percent` or `density`. Shown: `count`.
-   `cumulative` on `Histogram`: `true` or `false`. Shown: `false`.
-   `weight` on `Histogram`: `none` or `payloadSize`. Shown: `none`.
-   `title` on `Axis`: any text. Shown: empty.
-   `labelFormat` on `Axis`: `auto`, `linear` or `percentage`. Shown: `auto`.
-   `range` on `Axis`: `auto` or `0, 1000`. Shown: `auto`.

See [Axis](/react-spectrum-charts/s2/docs/docs/axis) for more options.

### Sharing axes

Multiple `Histogram` marks contribute their bin ranges and bar heights to the shared axes. Use comparable metric units and bar-height modes when layering them; otherwise use separate charts.

## Legend

Add `Legend` as a sibling of `Histogram` to list the series of a `color` field. The plot shrinks to make room for it.

-   `highlight` fades the other series while an entry is hovered.
-   `isToggleable` lets users click an entry to hide or show its series. The bins are recalculated from the rows that are still visible.

```jsx
import { Axis, Chart, Legend } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={50} color="endpoint" />
  <Legend highlight />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `highlight` on `Legend`: `true` or `false`. Shown: `true`.
-   `isToggleable` on `Legend`: `true` or `false`. Shown: `false`.
-   `position` on `Legend`: `bottom`, `right`, `top` or `left`. Shown: `bottom`.

See [Legend](/react-spectrum-charts/s2/docs/docs/legend) for more options.

### Hiding and highlighting series

`hiddenSeries` on `Chart` hides series from outside the chart, for example from a filter control, and `highlightedSeries` highlights one, for example from a table row. To start with series hidden but let users toggle them, set `defaultHiddenSeries` on a toggleable `Legend` instead.

```jsx
import { Axis, Chart, Legend } from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData} highlightedSeries="Checkout">
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={50} color="endpoint" />
  <Legend highlight />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `hiddenSeries` on `Chart`: `none`, `Search` or `Checkout`. Shown: `none`.
-   `highlightedSeries` on `Chart`: `none`, `Search` or `Checkout`. Shown: `Checkout`.

## Interaction

### ChartInspect and ChartPopover

Add `ChartInspect` to show details on hover and `ChartPopover` to show details on click. Pass a function as children that takes the hovered bin's row and returns the content. Each bin row has:

| Field | Value |
| --- | --- |
| `binStart`, `binEnd` | The bin's range on the x axis. |
| `count` | Rows in the bin. |
| `sum` | The total of the `weight` field in the bin, when `weight` is set. |
| `percent` | The bin's share of rows (or of the total weight), from 0 to 1, using the same total as `yValue="percent"`. |
| `density` | `percent` divided by the bin width. |
| `cumulativeCount`, `cumulativePercent` | Running totals from the lowest bin, when `cumulative` is set. With `weight`, `cumulativeCount` adds up `sum`. |
| The `color` field | The bin's series, when `color` is a field. |

Hovering a bin fades the other bins, and the bin with an open popover stays highlighted while the others fade. `rightClick` on `ChartPopover` opens it on right-click instead.

```jsx
import {
  Axis,
  Chart,
  ChartInspect,
  ChartPopover,
  Legend,
} from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';
import { Content, Heading, Text } from '@react-spectrum/s2';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={50} color="endpoint">
    <ChartInspect>
      {(datum) => (
        <div>
          {datum.binStart}–{datum.binEnd} ms: {datum.count} requests
        </div>
      )}
    </ChartInspect>
    <ChartPopover width="auto">
      {(datum) => (
        <>
          <Heading level={4}>{datum.binStart}–{datum.binEnd} ms</Heading>
          <Content>
            <Text>
              {datum.count} {datum.endpoint} requests ({(datum.percent * 100).toFixed(0)}%)
            </Text>
          </Content>
        </>
      )}
    </ChartPopover>
  </Histogram>
  <Legend />
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `ChartInspect`: included or left out. Shown: included.
-   `ChartPopover`: included or left out. Shown: included.
-   `rightClick` on `ChartPopover`: `true` or `false`. Shown: `false`.

See [Interaction](/react-spectrum-charts/s2/docs/docs/interaction) for more about inspects and popovers.

### Callbacks

`onClick` on `Histogram` is called with the clicked bin's row, for example to filter a table to the requests in that bin.

```tsx
<Histogram metric="responseTime" onClick={(datum) => showRequests(datum.binStart, datum.binEnd)} />
```

## Animation

The chart's `animationTypes` lists which animations play. `drawIn` brings the bars in when the chart mounts, and `drawInEffect` on `Histogram` sets how:

-   `grow` (default) grows every bar from the baseline together over 700ms.
-   `sweep` grows bars one after another, starting from the lowest bin: left to right, or bottom to top in a horizontal histogram. It takes slightly longer, 850ms.
-   `fade` fades bars in at full height over 700ms.

A density curve fades in alongside the bars.

```jsx
import {
  Axis,
  Chart,
  ChartInspect,
} from '@spectrum-charts/react-spectrum-charts-s2';
import { Histogram } from '@spectrum-charts/react-spectrum-charts-s2/lab';

<Chart data={histogramResponseData}>
  <Axis position="left" grid />
  <Axis position="bottom" baseline title="Response time (ms)" />
  <Histogram metric="responseTime" binSize={50}>
    <ChartInspect>
      {(datum) => (
        <div>
          {datum.binStart}–{datum.binEnd} ms: {datum.count} requests
        </div>
      )}
    </ChartInspect>
  </Histogram>
</Chart>
```

The interactive example has these controls. The code above uses the shown values.

-   `animationTypes` on `Chart`: `true` or `false`. Shown: `true`.
-   `drawInEffect` on `Histogram`: `grow`, `sweep` or `fade`. Shown: `grow`.
-   `orientation` on `Histogram`: `vertical` or `horizontal`. Shown: `vertical`.

Draw-in plays once when the chart mounts. Set `animationTypes={['hover']}` to turn off draw-in, or `animations={false}` to turn off all animation. See [Animation](/react-spectrum-charts/s2/docs/docs/guides/animation).

> **Note:**
> 
> Hovered and faded bins switch opacity instantly; the `hover` animation doesn't apply to `Histogram` yet.

## API

### Histogram

`name` identifies the histogram's marks and signals in the rendered Vega spec. It defaults to `histogram0`, `histogram1`, and so on.

| Prop | Type | Default |
| --- | --- | --- |
| `binAnchor` — Value a bin edge lines up with, e.g. `0` for bins on whole steps from zero. Ignored with `binEdges`. | `number` | – |
| `binCount` — Maximum number of bins; the bin width is rounded to a nice number. Defaults to a count based on the number of rows (the Rice rule, 5 to 50). | `number` | – |
| `binEdges` — Ascending bin edges for uneven bins, e.g. `[0, 18, 25, 35, 50, 65, 100]`. Overrides `binCount`, `binSize` and `extent`. | `number[]` | – |
| `binSize` — Fixed bin width. Overrides `binCount`. | `number` | – |
| `children` — Supported child components. | `ChartPopover \| ChartInspect` | – |
| `color` — Bar color: a data key that splits each bar into stacked series, one per value, or a static color. | `ColorFacet` | `{ value: 'categorical-100' }` |
| `cumulative` — Accumulates bar heights from left to right. With `yValue="density"` the bars show the cumulative share. | `boolean` | `false` |
| `densityCurve` — Draws a smoothed density curve (kernel density estimate) over the bars, scaled to the bar heights. Not drawn with `weight`, or with `binEdges` unless `yValue` is `density` or `cumulative` is set. | `boolean` | `false` |
| `drawInEffect` — Draw-in animation: bars `grow` from the baseline together, `sweep` in one after another from the lowest bin, or `fade` in. | `"grow" \| "sweep" \| "fade"` | `'grow'` |
| `extent` — `[min, max]` range to bin over. Values outside it are ignored. Defaults to the data's range. | `[number, number]` | – |
| `metric` — Numeric data key to bin. Rows where it isn't a finite number are ignored. | `string` | `'value'` |
| `name` — Sets the name of the component. | `string` | – |
| `onClick` — Called with the bin's data (`binStart`, `binEnd`, `count` and more) when a bar is clicked. | `MarkCallback` | – |
| `orientation` — Direction the bars grow: `vertical` bins along the x axis, `horizontal` bins along the y axis. | `"vertical" \| "horizontal"` | `'vertical'` |
| `weight` — Numeric data key whose nonnegative values are summed per bin; rows with negative or non-finite weights are ignored. | `string` | – |
| `yValue` — Bar height: rows per bin (`count`), share of the series' rows from 0 to 1 (`percent`), or share divided by bin width (`density`). | `"count" \| "percent" \| "density"` | `'count'` |
