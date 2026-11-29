import { GraduationCap, Briefcase, ShieldCheck, ExternalLink } from "lucide-react";
import { useStore } from "./store";
import { Panel, Tag, Progress } from "./ui";
import { scoreSkill, evidenceProjects, levelFor, readiness, mapCredential, isRepoUrl } from "@/lib/skillbridge";

export function Reviewer() {
  const { state } = useStore();
  const p = state.profile;
  const r = readiness(state);
  const m = state.mapping ? mapCredential(state.mapping.roleId, state.mapping.years, state.mapping.credential, state.mapping.text) : null;
  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Panel>
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sdg4 text-primary-foreground"><GraduationCap /></span><div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">SDG 4 · Quality Education</p><p className="font-semibold">Recognising learning without paper</p></div></div>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Target 4.4 — {p.skills.length} practical skills captured, {r.verified} verified by evidence</li>
            <li>Target 4.5 — equal access for displaced learners with lost or foreign credentials</li>
            <li>Bridging pathway: {m ? `L${m.level} ${m.role.title}, ${m.coverage}% standard coverage` : "not mapped yet"}</li>
          </ul>
        </Panel>
        <Panel>
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sdg8 text-primary-foreground"><Briefcase /></span><div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">SDG 8 · Decent Work</p><p className="font-semibold">From camp to career</p></div></div>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Target 8.5 — skills-based hiring for {p.targetRole || "a target role"}</li>
            <li>Target 8.6 — stipend {r.stipendEligible ? "eligible" : "pending"}, readiness {r.overall}%</li>
            <li>Shareable passport employers can verify against linked work</li>
          </ul>
        </Panel>
      </div>
      <Panel title="Evidence inspector" sub={`${p.name || "No candidate loaded"} — every score traced to its proof.`}>
        {p.skills.length === 0 ? <p className="text-sm text-muted-foreground">Load the sample candidate from the top bar to inspect a realistic profile.</p> : (
          <div className="space-y-3">
            {p.skills.map((s) => {
              const score = scoreSkill(s, p.projects); const linked = evidenceProjects(s, p.projects); const lv = levelFor(score);
              return (
                <details key={s.id} className="group rounded-xl border p-4">
                  <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <div className="min-w-0"><p className="font-semibold">{s.name} <span className="text-sm font-normal text-muted-foreground">{score}/100</span></p><Progress value={score} className="mt-2" /></div>
                    <Tag tone={lv.tone}>{lv.tone === "verified" && <ShieldCheck className="h-3 w-3" />}{lv.label}</Tag>
                  </summary>
                  <div className="mt-3 space-y-2 text-sm">
                    <p><span className="font-medium">Self-rating:</span> {s.self}/5</p>
                    <p><span className="font-medium">Written evidence:</span> {s.evidence || <em className="text-muted-foreground">none</em>}</p>
                    <div><span className="font-medium">Linked projects:</span>{linked.length === 0 ? <em className="text-muted-foreground"> none</em> : (
                      <ul className="mt-1 space-y-1">{linked.map((l) => <li key={l.id}><a href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary underline">{l.title}<ExternalLink className="h-3 w-3" /></a> {isRepoUrl(l.url) && <Tag tone="info">public code</Tag>}</li>)}</ul>
                    )}</div>
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
