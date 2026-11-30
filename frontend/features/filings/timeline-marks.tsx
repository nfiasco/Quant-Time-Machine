// The filing timeline's marks, in the knowledge horizon's vocabulary (GUIDELINES.md §2):
// a period end is a hollow square, since nothing was public then; the time it wasn't
// public yet is a dashed line in the muted `future` color; and EDGAR's acceptance, when
// the filing became public, is a filled mark in `known`, a circle for a filing and a
// diamond for an amendment. Amber is kept for T. No hooks, so both the chart (a client
// leaf) and the server-rendered legend draw them.

type Point = { cx: number; cy: number };

/** A period end: when the quarter or fiscal year ended, not a publication. */
export function PeriodMark({ cx, cy }: Point) {
  return (
    <rect
      x={cx - 4}
      y={cy - 4}
      width={8}
      height={8}
      rx={1.5}
      fill="var(--card)"
      stroke="var(--future)"
      strokeWidth={1.5}
    />
  );
}

/** EDGAR's acceptance of a filing: public from here. */
export function AcceptedMark({ cx, cy }: Point) {
  return <circle cx={cx} cy={cy} r={4.5} fill="var(--known)" />;
}

/** EDGAR's acceptance of an amendment, such as a 10-Q/A. */
export function AmendmentMark({ cx, cy }: Point) {
  const r = 5.5;
  return (
    <path
      d={`M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`}
      fill="var(--known)"
    />
  );
}

/** The time between a period end and the acceptance: not public yet. */
export function Connector({
  x1,
  x2,
  y,
  amendment = false,
}: {
  x1: number;
  x2: number;
  y: number;
  amendment?: boolean;
}) {
  return (
    <line
      x1={x1}
      y1={y}
      x2={x2}
      y2={y}
      stroke="var(--future)"
      strokeWidth={1.5}
      strokeDasharray={amendment ? "1 3" : "4 3"}
      strokeLinecap={amendment ? "round" : "butt"}
    />
  );
}

/** What each mark means, in words beside a sample of it, so color is never the only cue. */
export function TimelineLegend({ showT }: { showT: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="12" height="12" className="shrink-0">
          <PeriodMark cx={6} cy={6} />
        </svg>
        Period end, not a publication
      </li>
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="22" height="8" className="shrink-0">
          <Connector x1={1} x2={21} y={4} />
        </svg>
        Not public yet
      </li>
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="12" height="12" className="shrink-0">
          <AcceptedMark cx={6} cy={6} />
        </svg>
        Accepted by EDGAR: public from here
      </li>
      <li className="flex items-center gap-1.5">
        <svg aria-hidden width="30" height="12" className="shrink-0">
          <Connector x1={1} x2={22} y={6} amendment />
          <AmendmentMark cx={23.5} cy={6} />
        </svg>
        Amendment (/A)
      </li>
      {showT ? (
        <li className="flex items-center gap-1.5">
          <svg aria-hidden width="8" height="14" className="shrink-0">
            <line
              x1="4"
              y1="0"
              x2="4"
              y2="14"
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </svg>
          T, the knowledge time
        </li>
      ) : null}
    </ul>
  );
}
