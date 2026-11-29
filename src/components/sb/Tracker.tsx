import { Check, BadgeCheck, Wallet, GraduationCap, X } from "lucide-react";
import { useStore } from "./store";
import { Panel, Progress, Tag } from "./ui";
import { MILESTONES, TOTAL_MILESTONES, readiness } from "@/lib/skillbridge";

export function Tracker() {
  const { state, setState } = useStore();
  const r = readiness(state);
  const toggle = (id: string) => setState((s) => ({ ...s, checklist: { ...s.checklist, [id]: !s.checklist[id] } }));
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <div className="space-y-5">
        {MILESTONES.map((g) => (
          <Panel key={g.group} title={g.group} sub={`${g.items.filter((i) => state.checklist[i.id]).length} of ${g.items.length} done`}>
            <ul className="space-y-2">
              {g.items.map((i) => {
                const on = !!state.checklist[i.id];
                return (
                  <li key={i.id}>
                    <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(i.id)} className={`grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${on ? "border-success/40 bg-success/10" : "bg-background hover:bg-muted"}`}>
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg border-2 ${on ? "border-success bg-success text-primary-foreground" : "border-input"}`}>{on && <Check className="h-4 w-4" />}</span>
                      <span className={on ? "line-through opacity-70" : ""}>{i.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        ))}
      </div>
      <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Certification readiness">
          <p className="font-display text-5xl font-bold">{r.overall}%</p>
          <Progress value={r.overall} className="mt-3" />
          <p className="mt-2 text-xs text-muted-foreground">{r.done}/{TOTAL_MILESTONES} milestones · {r.verified} verified skills</p>
          <div className="mt-4 grid gap-2">
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3"><Wallet className="h-5 w-5 text-primary" /><span className="text-sm font-medium">Bridging stipend</span><Tag tone={r.stipendEligible ? "verified" : "claimed"}>{r.stipendEligible ? "Eligible" : "Not yet"}</Tag></div>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3"><GraduationCap className="h-5 w-5 text-primary" /><span className="text-sm font-medium">Exam waiver</span><Tag tone={r.examWaiver ? "verified" : "claimed"}>{r.examWaiver ? "Ready" : "80% + 3 verified"}</Tag></div>
          </div>
        </Panel>
        <Panel title="Stipend eligibility criteria">
          <ul className="space-y-2 text-sm">
            {r.criteria.map((c) => (
              <li key={c.label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                {c.met ? <BadgeCheck className="h-5 w-5 text-success" /> : <X className="h-5 w-5 text-muted-foreground" />}
                <span className={c.met ? "" : "text-muted-foreground"}>{c.label}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
