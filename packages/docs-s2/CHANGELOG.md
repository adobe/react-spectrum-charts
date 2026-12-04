# @spectrum-charts/docs-s2

## 0.12.0

### Patch Changes

- 5dd95d8: Apply fixed dual metric axis ranges to the corresponding primary and secondary scales for Line and Bar charts, including horizontal Bars. Recompute Line, gradient, and point Y positions during layout updates so dual-axis geometry follows initial sizing and later resizes. Clip fixed-range dual lines and exclude hover candidates outside their own metric scale.
- 5ffbb78: Add Line point enter/leave callbacks and generate interaction geometry for hover-only consumers.
- 2c12aa3: A Line `ChartInspect` or `ChartPopover` without children now lists every visible series at the hovered or clicked date, ranked by value, wrapping long lists into columns.
- 7cb4239: Use the parent time-axis dimension for annotation aggregation, including custom
  field names. Calculate numeric midpoints for Date values so point and ranged
  annotation geometry stays valid through resizing.

## 0.11.2

## 0.11.1

## 0.11.0

## 0.10.0
