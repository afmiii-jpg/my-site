import { ComingSoon } from "@/components/ComingSoon";
import { AllDataChart } from "@/components/capstone/AllDataChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone Decision Report" };

// Freshness contract: without this line, Next.js may serve a cached copy of
// this page, and the grader would see stale numbers seconds after your API
// answered. force-dynamic re-renders the page on every request.
export const dynamic = "force-dynamic";

export default async function CapstonePage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  if (!results) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
      />
    );
  }

  const unit = String(probe.scenario.params.unit ?? "units");
  const reader = String(probe.scenario.params.reader ?? "the reader");
  const chosen = answer.outcomes[answer.action];
  const chosenLabel =
    probe.candidates.find((c) => c.id === answer.action)?.label ?? answer.action;
  const shortIn100 = Math.round(chosen.chanceShort * 100);
  const series = probe.candidates.map((c) => ({
    id: c.id,
    label: c.label,
    results: results[c.id] ?? [],
    typical: answer.outcomes[c.id]?.typical ?? 0,
  }));

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 5 · live decision service
      </p>
      <h1 className="mt-3 text-4xl font-bold">
        Decision report for {reader}
      </h1>
      {/* TODO(yours): one sentence on the decision this report answers. */}
      <p className="mt-4 max-w-prose text-muted">
        [TODO(yours): write the opening sentence here.]
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recommendation</h2>
        {/* TODO(yours): Request 5 — replace the text inside these tags; keep the data-capstone attributes. */}
        <p data-capstone="recommendation" className="mt-2 max-w-prose text-muted">
          [TODO(yours): Shop 2 would be the better option. On average, 3885 cars are fixed with Patrick at Shop 2, and it only falls short 2.6% of the time.]
        </p>
        <p className="mt-3 max-w-prose text-muted">
          [TODO(yours): Going to shop 1 is also a possible option, and it even has more cars fixed on average (3963). However, choosing shop 1 would result in falling short 16% of the time, which is too high for comfort.]
        </p>
        <ul className="mt-3 space-y-1 text-lg">
          <li>
            Recommended option:{" "}
            <strong data-capstone="action" className="text-accent">
              {answer.action}
            </strong>
            <span className="text-base text-muted"> ({chosenLabel})</span>
          </li>
          <li>
            Typical result:{" "}
            <strong data-capstone="typical-result" className="text-accent tabular-nums">
              {Math.round(chosen.typical).toLocaleString("en-US")}
            </strong>{" "}
            {unit}
          </li>
          <li>
            Chance of falling short:{" "}
            <strong data-capstone="chance-short" className="text-accent tabular-nums">
              {shortIn100} in 100
            </strong>
          </li>
        </ul>
        <p data-capstone="uncertainty" className="mt-4 max-w-prose text-muted">
          [TODO(yours): A majority of the time, we would expect between 3396 and 4531 cars to be fixed when shop one is selected, and between 3664 and 4110 cars to be fixed when shop 2 is selected. Choosing shop 2 results in more cars fixed 42% of the time when compared to choosing shop 1.]
        </p>
        <p className="mt-3 max-w-prose text-muted">
          [TODO(yours): The recommendation could potentially change if we were willing to take more risk with how often we fall short.]
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What the history shows</h2>
        {/* TODO(yours): one sentence on what these past days tell Patrick. */}
        <p className="mt-2 max-w-prose text-muted">
          [TODO(yours): write a sentence about the history here.]
        </p>
        <AllDataChart history={probe.history} unit={unit} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">How the two options turn out</h2>
        {/* TODO(yours): one sentence on how to read the chart. */}
        <p className="mt-2 max-w-prose text-muted">
          [TODO(yours): write a sentence about reading the chart here.]
        </p>

        <OutcomeChart series={series} atLeast={probe.limit.atLeast} unit={unit} />

        <ul className="mt-4 space-y-1 text-lg">
          {probe.candidates.map((c) => {
            const o = answer.outcomes[c.id];
            return (
              <li key={c.id}>
                {c.label}: typical{" "}
                <strong className="text-accent tabular-nums">
                  {Math.round(o.typical).toLocaleString("en-US")}
                </strong>{" "}
                {unit}; falls short{" "}
                <strong className="text-accent tabular-nums">
                  {Math.round(o.chanceShort * 100)}
                </strong>{" "}
                in 100
              </li>
            );
          })}
        </ul>
        {/* TODO(yours): one sentence comparing the spreads and the limit line. */}
        <p className="mt-3 max-w-prose text-muted">
          [TODO(yours): write your comparison sentence here.]
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recipe</h2>
        {/* TODO(yours): one sentence on how a simulated quarter is built. */}
        <p className="mt-2 max-w-prose text-muted">
          [TODO(yours): write a sentence about the recipe here.]
        </p>
        <RecipeDag nodes={probe.dag.nodes} edges={probe.dag.edges} />
      </section>
    </main>
  );
}
