import type { DagNode } from "@/lib/capstone-helpers";

/**
 * Short names inside the DAG boxes. Edit these freely — they are for the
 * reader. Do not put ids, formulas, or draw-field numbers here.
 */
const SHORT_NAMES: Record<string, string> = {
  "avg-shop-1-with": "Shop 1 avg with Patrick",
  "avg-shop-2-without": "Shop 2 avg without Patrick",
  "avg-shop-2-with": "Shop 2 avg with Patrick",
  "avg-shop-1-without": "Shop 1 avg without Patrick",
  "cars-shop-1-with": "Shop 1 day with Patrick",
  "cars-shop-2-without": "Shop 2 day without Patrick",
  "cars-shop-2-with": "Shop 2 day with Patrick",
  "cars-shop-1-without": "Shop 1 day without Patrick",
  "total-shop-1": "Quarter total if at Shop 1",
  "total-shop-2": "Quarter total if at Shop 2",
};

/**
 * Non-crossing order for Patrick's staffing recipe:
 * each result sits under the two daily nodes that feed it.
 */
const ROW_ORDER: string[][] = [
  ["avg-shop-1-with", "avg-shop-2-without", "avg-shop-2-with", "avg-shop-1-without"],
  ["cars-shop-1-with", "cars-shop-2-without", "cars-shop-2-with", "cars-shop-1-without"],
  ["total-shop-1", "total-shop-2"],
];

export function RecipeDag({
  nodes,
  edges,
}: {
  nodes: DagNode[];
  edges: [string, string][];
}) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const orderedIds = ROW_ORDER.flat();
  const numberById = new Map(orderedIds.map((id, i) => [id, i + 1]));

  const WIDTH = 720;
  const ROW_H = 100;
  const NODE_W = 152;
  const NODE_H = 52;
  const PAD_X = 20;
  const PAD_Y = 24;
  const height = PAD_Y * 2 + ROW_ORDER.length * ROW_H;

  const positions = new Map<string, { x: number; y: number }>();
  ROW_ORDER.forEach((row, ri) => {
    const span = WIDTH - 2 * PAD_X;
    row.forEach((id, ni) => {
      const x =
        row.length === 1
          ? (WIDTH - NODE_W) / 2
          : PAD_X + (ni * (span - NODE_W)) / (row.length - 1);
      const y = PAD_Y + ri * ROW_H;
      positions.set(id, { x, y });
    });
  });

  return (
    <div data-capstone="dag" data-nodes={nodes.length} className="mt-4">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        width="100%"
        role="img"
        aria-label="Recipe: averages feed daily cars, which feed each shop's quarter total"
        className="rounded-lg border border-line bg-white p-2"
      >
        <defs>
          <marker
            id="capstone-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#5b6b7b" />
          </marker>
        </defs>

        {edges.map(([from, to]) => {
          const a = positions.get(from);
          const b = positions.get(to);
          if (!a || !b) return null;
          return (
            <line
              key={`${from}->${to}`}
              x1={a.x + NODE_W / 2}
              y1={a.y + NODE_H}
              x2={b.x + NODE_W / 2}
              y2={b.y}
              stroke="#5b6b7b"
              strokeWidth="1.5"
              markerEnd="url(#capstone-arrow)"
            />
          );
        })}

        {orderedIds.map((id) => {
          const n = byId.get(id);
          const p = positions.get(id);
          if (!n || !p) return null;
          const num = numberById.get(id)!;
          const short = SHORT_NAMES[id] ?? n.plain.slice(0, 28);
          const isResult = n.repeat === "result";
          return (
            <g key={id}>
              <rect
                x={p.x}
                y={p.y}
                width={NODE_W}
                height={NODE_H}
                rx={isResult ? 6 : 16}
                fill={isResult ? "#faf8f4" : "#ffffff"}
                stroke={isResult ? "#155e8f" : "#e3ddd2"}
                strokeWidth="1.5"
              />
              <text
                x={p.x + 10}
                y={p.y + 18}
                fill="#1c2733"
                fontSize="12"
                fontWeight="700"
              >
                {num}
              </text>
              <text
                x={p.x + NODE_W / 2}
                y={p.y + 36}
                textAnchor="middle"
                fill="#1c2733"
                fontSize="10"
              >
                {short.length > 22 ? (
                  <>
                    <tspan x={p.x + NODE_W / 2} dy="0">
                      {short.slice(0, short.lastIndexOf(" ", 22) || 22)}
                    </tspan>
                    <tspan x={p.x + NODE_W / 2} dy="12">
                      {short.slice(short.lastIndexOf(" ", 22) || 22).trim()}
                    </tspan>
                  </>
                ) : (
                  short
                )}
              </text>
            </g>
          );
        })}
      </svg>

      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
        {orderedIds.map((id) => {
          const n = byId.get(id);
          if (!n) return null;
          return (
            <li key={id} value={numberById.get(id)}>
              <span className="text-ink">{n.plain}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
