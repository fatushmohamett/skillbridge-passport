import { useState, useEffect } from "react";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "./store";
import { Panel, Field, Textarea, Btn, Progress, Tag } from "./ui";
import { ROLES, CREDENTIALS, mapCredential } from "@/lib/skillbridge";

export function Mapper() {
  const { state, setState } = useStore();
  const [f, setF] = useState({ roleId: "webdev", years: 2, credential: "none", text: "" });
  useEffect(() => { if (state.mapping) setF(state.mapping); }, [state.mapping]);
  const r = state.mapping ? mapCredential(state.mapping.roleId, state.mapping.years, state.mapping.credential, state.mapping.text) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Map your experience" sub="Describe what you actually did. We match it to an international role standard.">
        <div className="space-y-4">
          <Field label="Target role standard">
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((ro) => (
                <button key={ro.id} type="button" onClick={() => setF({ ...f, roleId: ro.id })} className={`min-h-14 rounded-xl border p-3 text-left text-sm ${f.roleId === ro.id ? "border-primary bg-primary/10 font-semibold" : "bg-background"}`}>{ro.title}<span className="block text-xs font-normal text-muted-foreground">{ro.code}</span></button>
              ))}
            </div>
          </Field>
          <Field label={`Years of practical experience: ${f.years}`}>
            <input type="range" min={0} max={15} value={f.years} onChange={(e) => setF({ ...f, years: Number(e.target.value) })} className="w-full accent-[var(--primary)]" />
          </Field>
          <Field label="What credentials do you have?">
            <select value={f.credential} onChange={(e) => setF({ ...f, credential: e.target.value })} className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-base">
              {CREDENTIALS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Describe your work and tasks" hint="Use concrete words: tools, tasks, systems, people served.">
            <Textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} placeholder="e.g. Installed solar inverters and wiring for 20 homes, diagnosed faults, followed earthing safety rules..." />
          </Field>
          <Btn className="w-full" onClick={() => { if (f.text.trim().length < 15) { toast.error("Describe your experience in a sentence or two"); return; } setState((s) => ({ ...s, mapping: f })); toast.success("Experience mapped"); }}>Map to standard <ArrowRight className="h-4 w-4" /></Btn>
        </div>
      </Panel>
      <Panel title="Recognition result" sub={r ? `${r.role.title} · ${r.role.code}` : "Run the mapper to see where you stand."}>
        {!r ? <p className="text-sm text-muted-foreground">Your matched competencies, gaps and equivalent level will appear here.</p> : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">Equivalent level</p><p className="font-display text-3xl font-bold">L{r.level}</p><p className="text-sm">{r.levelName}</p></div>
              <div className="rounded-xl bg-muted p-4"><p className="text-xs text-muted-foreground">Standard coverage</p><p className="font-display text-3xl font-bold">{r.coverage}%</p><Progress value={r.coverage} className="mt-2" /></div>
            </div>
            <ul className="space-y-2">
              {r.comps.map((c) => (
                <li key={c.name} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3 text-sm">
                  {c.matched ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                  <span className="min-w-0">{c.name}</span>
                  <Tag tone={c.matched ? "verified" : "claimed"}>{c.matched ? "Evidenced" : "Gap"}</Tag>
                </li>
              ))}
            </ul>
            <div className="rounded-xl border border-dashed p-4 text-sm">
              <p className="font-semibold">Recommended pathway</p>
              <p className="mt-1 text-muted-foreground">
                {r.coverage >= 80 ? "Strong match — request an exam waiver and go straight to a practical assessment." : r.coverage >= 40 ? `Take short bridging modules for: ${r.comps.filter((c) => !c.matched).map((c) => c.name).join(", ")}.` : "Start with a foundation bridging course, then retake the mapper."}
              </p>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
