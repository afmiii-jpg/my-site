import type { Row } from "@/lib/capstone-helpers";

/**
 * One dot per history row, grouped for the staffing domain:
 * shop × whether Patrick was there.
 */
export function AllDataChart({ history, unit }: { history: Row[]; unit: string }) {
  const groups = [
    { key: "1-1", label: "Shop 1\nwith Patrick", shop: 1, patrick: 1 },
    { key: "1-0", label: "Shop 1\nwithout Patrick", shop: 1, patrick: 0 },
    { key: "2-1", label: "Shop 2\nwith Patrick", shop: 2, patrick: 1 },
    { key: "2-0", label: "Shop 2\nwithout Patrick", shop: 2, patrick: 0 },
  ] as const;

  const points = history.map((row, i) => ({
    i,
    shop: Number(row.shop),
    patrick: Number(row.patrick),
    cars: Number(row.cars),
  }));

  const values = points.map((p) => p.cars);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.08 || 1;

  const WIDTH = 640;
  const HEIGHT = 280;
  const PAD_L = 48;
  const PAD_R = 16;
  const PAD_T = 24;
  const PAD_B = 56;
  const plotW = WIDTH - PAD_L - PAD_R;
  const plotH = HEIGHT - PAD_T - PAD_B;

  const y = (cars: number) =>
    PAD_T + plotH - ((cars - (min - pad)) / (max + pad - (min - pad))) * plotH;

  const colW = plotW / groups.length;

  return (
    <div
      data-capstone="all-data-chart"
      data-points={history.length}
      className="mt-4 overflow-x-auto"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Past days of ${unit}, one dot per day, grouped by shop and whether Patrick was there`}
        className="w-full max-w-3xl"
      >
        <text x={PAD_L} y={16} className="fill-muted" fontSize="11">
          {Math.round(max).toLocaleString("en-US")} {unit}
        </text>
        <text x={PAD_L} y={HEIGHT - 40} className="fill-muted" fontSize="11">
          {Math.round(min).toLocaleString("en-US")}
        </text>

        {groups.map((g, gi) => {
          const cx = PAD_L + colW * (gi + 0.5);
          const groupPoints = points.filter((p) => p.shop === g.shop && p.patrick === g.patrick);
          return (
            <g key={g.key}>
              <line
                x1={cx}
                x2={cx}
                y1={PAD_T}
                y2={PAD_T + plotH}
                className="stroke-line"
                strokeWidth="1"
              />
              {groupPoints.map((p, j) => {
                // Small horizontal jitter so overlapping days stay visible.
                const jitter = ((j % 5) - 2) * 3.5;
                return (
                  <circle
                    key={`${g.key}-${j}`}
                    cx={cx + jitter}
                    cy={y(p.cars)}
                    r={4}
                    className="fill-accent"
                    opacity={0.75}
                  />
                );
              })}
              {g.label.split("\n").map((line, li) => (
                <text
                  key={li}
                  x={cx}
                  y={HEIGHT - 28 + li * 14}
                  textAnchor="middle"
                  className="fill-ink"
                  fontSize="11"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
