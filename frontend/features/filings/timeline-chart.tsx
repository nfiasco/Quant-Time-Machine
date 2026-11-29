"use client";

import { useEffect, useRef } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  XAxis,
  YAxis,
  type BarShapeProps,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { ChartLayout, ChartRow } from "@/features/filings/timeline";
import {
  AcceptedMark,
  AmendmentMark,
  Connector,
  PeriodMark,
} from "@/features/filings/timeline-marks";

const config = { span: { label: "Filing" } } satisfies ChartConfig;

/** About 6.6 px per character of 11 px Geist Mono, for placing the lag label. */
const CHARACTER_WIDTH = 6.6;

/**
 * The filing timeline (S9.4): one row per filing, newest at the top, from its period end
 * (a hollow square) to EDGAR's acceptance (a filled mark), with its form and lag beside
 * the mark, on a calendar axis with T marked. Recharts through shadcn's `chart` (decision
 * D8): each row is a range bar whose shape draws the marks. The labels sit by the marks
 * rather than on an axis, so they stay in view when a narrow screen scrolls the chart.
 * The page gives the same numbers in a table below it, for those who can't see a chart.
 */
export function TimelineChart({ layout }: { layout: ChartLayout }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // On a narrow screen the chart scrolls sideways: start at the newest end, where T is.
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, []);

  const tickLabels = new Map(layout.ticks.map((tick) => [tick.value, tick.label]));
  const rowOf = (payload: unknown) => payload as ChartRow | undefined;

  return (
    <div
      ref={scroller}
      className="overflow-x-auto rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      // Focusable so a keyboard can scroll it; its numbers are in the table below.
      tabIndex={0}
      role="region"
      aria-label="Filing timeline chart, which scrolls sideways on a narrow screen. The table below has the same numbers."
    >
      <div className="min-w-[26rem]">
        <ChartContainer
          config={config}
          className="aspect-auto w-full"
          style={{ height: layout.height }}
          initialDimension={{ width: 640, height: layout.height }}
        >
          <BarChart
            data={layout.rows}
            layout="vertical"
            margin={{ top: 16, right: 16, left: 8, bottom: 0 }}
            barCategoryGap={6}
          >
            <CartesianGrid horizontal={false} />
            <XAxis
              type="number"
              domain={layout.domain}
              allowDataOverflow
              ticks={layout.ticks.map((tick) => tick.value)}
              tickFormatter={(value: number) => tickLabels.get(value) ?? ""}
              // Drop a label that would crowd its neighbor; keep the first and last.
              interval="preserveStartEnd"
              minTickGap={12}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
            />
            {/* One band per filing; each row's label is drawn beside its marks instead. */}
            <YAxis type="category" dataKey="key" hide />
            {layout.t !== null ? (
              <ReferenceLine
                x={layout.t}
                stroke="var(--primary)"
                strokeWidth={1.5}
                strokeDasharray="3 3"
                label={{
                  value: "T",
                  position: "insideTopLeft",
                  fill: "var(--brand-ink)",
                  fontSize: 11,
                }}
              />
            ) : null}
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideIndicator
                  labelFormatter={(_, payload) => rowOf(payload?.[0]?.payload)?.tooltip.title ?? ""}
                  formatter={(_value, _name, item) => (
                    <ul className="flex flex-col gap-0.5">
                      {(rowOf(item.payload)?.tooltip.lines ?? []).map((line) => (
                        <li key={line} className="text-muted-foreground">
                          {line}
                        </li>
                      ))}
                    </ul>
                  )}
                />
              }
            />
            <Bar dataKey="span" shape={FilingDumbbell} isAnimationActive={false} />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}

/**
 * One filing's row: the dashed line while it wasn't public, the period end's square, the
 * acceptance's mark, and its form and lag ("10-K/A · 121 days"). The label goes right of
 * the mark when it fits in the plot, otherwise left of the square.
 */
function FilingDumbbell({ x, y, width, height, payload, background }: BarShapeProps) {
  const row = payload as ChartRow | undefined;
  if (!row) return <g />;
  const cy = y + height / 2;
  const start = x;
  const end = x + width;
  const lag = row.lagText ?? "lag unknown";
  const labelWidth = `${row.form} · ${lag}`.length * CHARACTER_WIDTH;
  const plotRight =
    background && background.x !== null
      ? background.x + background.width
      : Number.POSITIVE_INFINITY;
  const fitsRight = end + 10 + labelWidth <= plotRight;
  const labelX = fitsRight ? end + 10 : (row.hasPeriod ? start : end) - 10;

  return (
    <g>
      {row.hasPeriod ? (
        <>
          <Connector x1={start} x2={end} y={cy} amendment={row.amendment} />
          <PeriodMark cx={start} cy={cy} />
        </>
      ) : null}
      {row.amendment ? <AmendmentMark cx={end} cy={cy} /> : <AcceptedMark cx={end} cy={cy} />}
      <text
        x={labelX}
        y={cy}
        dominantBaseline="central"
        textAnchor={fitsRight ? "start" : "end"}
        className="font-mono text-[11px] tabular-nums"
      >
        <tspan className="fill-muted-foreground">{row.form} · </tspan>
        <tspan className={row.lagText ? "fill-foreground" : "fill-muted-foreground"}>{lag}</tspan>
      </text>
    </g>
  );
}
