/**
 * Stacked histograms of both options' 10,000 simulated results on one shared
 * scale, with a vertical line at the reader's limit.
 */
export function OutcomeChart({
  series,
  atLeast,
  unit,
}: {
  series: { id: string; label: string; results: number[]; typical: number }[];
  atLeast: number;
  unit: string;
}) {
  const BINS = 40;
  const WIDTH = 640;
  const PANEL_H = 110;
  const PAD_L = 48;
  const PAD_R = 16;
  const PAD_T = 28;
  const PAD_B = 36;
  const GAP = 28;
  const plotW = WIDTH - PAD_L - PAD_R;
  const height = PAD_T + series.length * PANEL_H + (series.length - 1) * GAP + PAD_B;

  const all = series.flatMap((s) => s.results);
  const dataMin = Math.min(...all, atLeast);
  const dataMax = Math.max(...all, atLeast);
  const pad = (dataMax - dataMin) * 0.04 || 1;
  const min = dataMin - pad;
  const max = dataMax + pad;
  const binW = (max - min) / BINS;

  const x = (v: number) => PAD_L + ((v - min) / (max - min)) * plotW;
  const limitX = x(atLeast);

  const panels = series.map((s) => {
    const counts = new Array(BINS).fill(0);
    for (const v of s.results) {
      const i = Math.min(BINS - 1, Math.max(0, Math.floor((v - min) / binW)));
      counts[i]++;
    }
    const peak = Math.max(...counts, 1);
    return { ...s, counts, peak };
  });

  const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

  return (
    <div data-capstone="outcome-chart" className="mt-4 overflow-x-auto">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-label={`Simulated ${unit} for each option, with the ${fmt(atLeast)} ${unit} limit marked`}
        className="w-full max-w-3xl"
      >
        <text x={PAD_L} y={16} className="fill-muted" fontSize="12">
          {fmt(min)} {unit}
        </text>
        <text x={WIDTH - PAD_R} y={16} textAnchor="end" className="fill-muted" fontSize="12">
          {fmt(max)} {unit}
        </text>

        {panels.map((panel, pi) => {
          const top = PAD_T + pi * (PANEL_H + GAP);
          const barMax = PANEL_H - 22;
          return (
            <g key={panel.id}>
              <text x={PAD_L} y={top - 6} className="fill-ink" fontSize="13" fontWeight="600">
                {panel.label}
                <tspan className="fill-muted" fontWeight="400">
                  {` · typical ${fmt(panel.typical)}`}
                </tspan>
              </text>
              <line
                x1={PAD_L}
                x2={PAD_L + plotW}
                y1={top + PANEL_H}
                y2={top + PANEL_H}
                className="stroke-line"
                strokeWidth="1"
              />
              {panel.counts.map((count, i) => {
                const h = (count / panel.peak) * barMax;
                const bx = x(min + i * binW);
                const bw = Math.max(1, (plotW / BINS) - 0.5);
                return (
                  <rect
                    key={i}
                    x={bx}
                    y={top + PANEL_H - h}
                    width={bw}
                    height={h}
                    className="fill-accent"
                    opacity={0.75}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Limit line across both panels */}
        <line
          x1={limitX}
          x2={limitX}
          y1={PAD_T - 8}
          y2={height - PAD_B + 8}
          className="stroke-ink"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text
          x={limitX + 6}
          y={height - 12}
          className="fill-ink"
          fontSize="12"
          fontWeight="600"
        >
          {fmt(atLeast)} {unit}
        </text>
      </svg>
    </div>
  );
}
