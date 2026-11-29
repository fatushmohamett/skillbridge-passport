import { useState } from "react";
import { Plus, Trash2, Github, Link2, Copy, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "./store";
import { Panel, Field, Input, Textarea, Btn, Tag, Progress } from "./ui";
import { scoreSkill, levelFor, evidenceProjects, isRepoUrl, passportId, uid, type Profile } from "@/lib/skillbridge";

export function Passport() {
  const { state, setState } = useStore();
  const p = state.profile;
  const upd = (patch: Partial<Profile>) => setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  const [sk, setSk] = useState({ name: "", self: 3, evidence: "" });
  const [pr, setPr] = useState({ title: "", url: "", tech: "", description: "" });

  const addSkill = () => {
    if (!sk.name.trim()) { toast.error("Enter a skill name"); return; }
    upd({ skills: [...p.skills, { id: uid(), ...sk, name: sk.name.trim() }] });
    setSk({ name: "", self: 3, evidence: "" });
    toast.success("Skill added");
  };
  const addProject = () => {
    if (!pr.title.trim() || !pr.url.trim()) { toast.error("Project needs a title and link"); return; }
    upd({ projects: [...p.projects, { id: uid(), ...pr }] });
    setPr({ title: "", url: "", tech: "", description: "" });
    toast.success(isRepoUrl(pr.url) ? "Repository linked — evaluating evidence" : "Project added");
  };

  const scored = p.skills.map((s) => ({ s, score: scoreSkill(s, p.projects), linked: evidenceProjects(s, p.projects) }));
  const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b.score, 0) / scored.length) : 0;
  const id = passportId(p);
  const summary = `SKILL PASSPORT ${id}\n${p.name || "Unnamed candidate"} — ${p.targetRole || "Role not set"}\nFrom ${p.origin || "—"} · ${p.location || "—"}\nOverall evidence score: ${avg}/100\n${scored.map(({ s, score, linked }) => `• ${s.name}: ${score}/100 (${levelFor(score).label}, ${linked.length} project${linked.length === 1 ? "" : "s"})`).join("\n")}\nEvidence: ${p.projects.map((x) => x.url).join(", ") || "none"}\nIssued via SkillBridge · SDG 4 & 8`;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
      <div className="space-y-5">
        <Panel title="Your profile" sub="Tell employers who you are — no certificates needed.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><Input value={p.name} onChange={(e) => upd({ name: e.target.value })} placeholder="e.g. Amina Yusuf" /></Field>
            <Field label="Target role"><Input value={p.targetRole} onChange={(e) => upd({ targetRole: e.target.value })} placeholder="e.g. Junior Web Developer" /></Field>
            <Field label="Country of origin"><Input value={p.origin} onChange={(e) => upd({ origin: e.target.value })} /></Field>
            <Field label="Current location"><Input value={p.location} onChange={(e) => upd({ location: e.target.value })} /></Field>
          </div>
          <div className="mt-4"><Field label="Background" hint="Education started, work done, how you learned."><Textarea value={p.bio} onChange={(e) => upd({ bio: e.target.value })} /></Field></div>
        </Panel>

        <Panel title="Skills & self-assessment" sub="Rate yourself, then back it up with evidence below.">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Input value={sk.name} onChange={(e) => setSk({ ...sk, name: e.target.value })} placeholder="Skill (e.g. React, Solar wiring)" onKeyDown={(e) => e.key === "Enter" && addSkill()} />
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Self-assessment level">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setSk({ ...sk, self: n })} aria-label={`Level ${n}`} className={`h-11 w-11 rounded-xl border text-sm font-semibold ${sk.self >= n ? "border-primary bg-primary text-primary-foreground" : "bg-background"}`}>{n}</button>
              ))}
            </div>
          </div>
          <Textarea className="mt-3" value={sk.evidence} onChange={(e) => setSk({ ...sk, evidence: e.target.value })} placeholder="Describe real work you did with this skill (40+ characters adds weight)" />
          <Btn className="mt-3 w-full sm:w-auto" onClick={addSkill}><Plus className="h-4 w-4" />Add skill</Btn>
          <ul className="mt-4 space-y-2">
            {p.skills.map((s) => (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-3">
                <div className="min-w-0"><p className="truncate font-medium">{s.name} <span className="text-xs text-muted-foreground">· self {s.self}/5</span></p>{s.evidence && <p className="truncate text-xs text-muted-foreground">{s.evidence}</p>}</div>
                <Btn variant="ghost" aria-label={`Remove ${s.name}`} onClick={() => upd({ skills: p.skills.filter((x) => x.id !== s.id) })}><Trash2 className="h-4 w-4" /></Btn>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Projects & code evidence" sub="GitHub/GitLab repos and live work count as proof. List the skills each one uses.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={pr.title} onChange={(e) => setPr({ ...pr, title: e.target.value })} placeholder="Project title" />
            <Input value={pr.url} onChange={(e) => setPr({ ...pr, url: e.target.value })} placeholder="https://github.com/you/project" />
            <Input value={pr.tech} onChange={(e) => setPr({ ...pr, tech: e.target.value })} placeholder="Skills used, comma separated" />
            <Input value={pr.description} onChange={(e) => setPr({ ...pr, description: e.target.value })} placeholder="What it does / who uses it" />
          </div>
          <Btn className="mt-3 w-full sm:w-auto" onClick={addProject}><Plus className="h-4 w-4" />Add project</Btn>
          <ul className="mt-4 space-y-2">
            {p.projects.map((x) => (
              <li key={x.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-3">
                {isRepoUrl(x.url) ? <Github className="h-5 w-5 text-primary" /> : <Link2 className="h-5 w-5 text-muted-foreground" />}
                <div className="min-w-0"><p className="truncate font-medium">{x.title}</p><a href={x.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-primary underline">{x.url}</a><p className="truncate text-xs text-muted-foreground">{x.tech}</p></div>
                <Btn variant="ghost" aria-label={`Remove ${x.title}`} onClick={() => upd({ projects: p.projects.filter((y) => y.id !== x.id) })}><Trash2 className="h-4 w-4" /></Btn>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Notes" sub="Availability, languages, anything a reviewer should know.">
          <Textarea value={p.notes} onChange={(e) => upd({ notes: e.target.value })} />
        </Panel>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-2xl border bg-card shadow-elegant">
          <div className="bg-hero p-5 text-primary-foreground">
            <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-widest opacity-80">Skill Passport</span><span className="font-mono text-xs opacity-90">{id}</span></div>
            <p className="mt-3 font-display text-2xl font-bold">{p.name || "Your name"}</p>
            <p className="text-sm opacity-90">{p.targetRole || "Target role"} · {p.origin || "Origin"}</p>
            <div className="mt-4 flex items-end gap-3"><span className="font-display text-5xl font-bold">{avg}</span><span className="pb-2 text-sm opacity-90">/100 evidence score</span></div>
          </div>
          <div className="space-y-3 p-5">
            {scored.length === 0 && <p className="text-sm text-muted-foreground"><Sparkles className="mr-1 inline h-4 w-4" />Add skills and projects to generate your passport.</p>}
            {scored.map(({ s, score, linked }) => {
              const lv = levelFor(score);
              return (
                <div key={s.id}>
                  <div className="mb-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><span className="truncate text-sm font-semibold">{s.name}</span><Tag tone={lv.tone}>{lv.tone === "verified" && <ShieldCheck className="h-3 w-3" />}{lv.label}</Tag></div>
                  <Progress value={score} />
                  <p className="mt-1 text-xs text-muted-foreground">{score}/100 · {linked.length} linked project{linked.length === 1 ? "" : "s"}{linked.some((l) => isRepoUrl(l.url)) ? " · public code" : ""}</p>
                </div>
              );
            })}
            <Btn className="mt-2 w-full" variant="accent" disabled={!scored.length} onClick={() => { void navigator.clipboard.writeText(summary); toast.success("Verification summary copied — paste it into an application"); }}><Copy className="h-4 w-4" />Copy verification summary</Btn>
            <p className="text-xs text-muted-foreground">Score = self-rating (30) + linked projects (40) + public repo (15) + written evidence (15).</p>
          </div>
        </div>
      </div>
    </div>
  );
}
