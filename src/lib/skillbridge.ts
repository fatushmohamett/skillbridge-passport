export type Skill = { id: string; name: string; self: number; evidence: string };
export type Project = { id: string; title: string; url: string; tech: string; description: string };
export type Profile = {
  name: string; origin: string; location: string; targetRole: string; bio: string;
  skills: Skill[]; projects: Project[]; notes: string;
};
export type MapResult = { roleId: string; years: number; credential: string; text: string } | null;
export type State = { profile: Profile; checklist: Record<string, boolean>; mapping: MapResult; reviewer: boolean };

export const emptyProfile: Profile = {
  name: "", origin: "", location: "", targetRole: "", bio: "", skills: [], projects: [], notes: "",
};
export const initialState: State = { profile: emptyProfile, checklist: {}, mapping: null, reviewer: false };

export const uid = () => Math.random().toString(36).slice(2, 9);

const norm = (s: string) => s.toLowerCase().trim();

/** A project counts as evidence for a skill when its tech list or description names the skill. */
export function evidenceProjects(skill: Skill, projects: Project[]): Project[] {
  const n = norm(skill.name);
  if (!n) return [];
  return projects.filter((p) => norm(p.tech).split(/[,;/]+/).map(norm).includes(n) || norm(p.description).includes(n));
}

export const isRepoUrl = (url: string) => /^https?:\/\/(www\.)?(github|gitlab|bitbucket)\.(com|org)\/[^/\s]+\/[^/\s]+/i.test(url.trim());

/**
 * Verified competency score 0-100:
 * self-assessment (1-5) contributes up to 30, each linked project 20 (max 40),
 * a public code repository among them +15, written evidence of 40+ chars +15.
 */
export function scoreSkill(skill: Skill, projects: Project[]): number {
  const linked = evidenceProjects(skill, projects);
  let s = Math.min(5, Math.max(1, skill.self)) * 6;
  s += Math.min(40, linked.length * 20);
  if (linked.some((p) => isRepoUrl(p.url))) s += 15;
  if (skill.evidence.trim().length >= 40) s += 15;
  return Math.min(100, s);
}

export function levelFor(score: number): { label: string; tone: "verified" | "partial" | "claimed" } {
  if (score >= 75) return { label: "Verified · Proficient", tone: "verified" };
  if (score >= 50) return { label: "Evidenced · Developing", tone: "partial" };
  return { label: "Self-declared", tone: "claimed" };
}

export function passportId(p: Profile): string {
  const src = `${p.name}|${p.origin}|${p.skills.map((s) => s.name).join(",")}`;
  let h = 5381;
  for (let i = 0; i < src.length; i++) h = ((h << 5) + h + src.charCodeAt(i)) >>> 0;
  return `SBP-${h.toString(36).toUpperCase().padStart(7, "0").slice(0, 7)}`;
}

/* ---------- Credential mapper ---------- */
export type RoleStd = { id: string; title: string; code: string; competencies: { name: string; keywords: string[] }[] };
export const ROLES: RoleStd[] = [
  { id: "webdev", title: "Web Developer", code: "ISCO-08 2513", competencies: [
    { name: "Front-end development (HTML/CSS/JS)", keywords: ["html", "css", "javascript", "react", "frontend", "front-end"] },
    { name: "Back-end & APIs", keywords: ["api", "node", "backend", "back-end", "django", "php", "express", "server"] },
    { name: "Databases", keywords: ["sql", "database", "postgres", "mysql", "mongodb", "firebase"] },
    { name: "Version control", keywords: ["git", "github", "gitlab"] },
    { name: "Testing & debugging", keywords: ["test", "debug", "qa"] },
  ]},
  { id: "electrician", title: "Building Electrician", code: "ISCO-08 7411", competencies: [
    { name: "Wiring & installation", keywords: ["wiring", "install", "cable", "circuit"] },
    { name: "Safety & regulations", keywords: ["safety", "regulation", "earthing", "grounding"] },
    { name: "Fault diagnosis", keywords: ["fault", "repair", "diagnos", "maintenance"] },
    { name: "Solar / renewable systems", keywords: ["solar", "inverter", "battery", "renewable"] },
    { name: "Reading technical drawings", keywords: ["drawing", "diagram", "schematic", "blueprint"] },
  ]},
  { id: "nurse", title: "Nursing Associate", code: "ISCO-08 3221", competencies: [
    { name: "Patient care & vital signs", keywords: ["patient", "vital", "blood pressure", "care"] },
    { name: "Medication administration", keywords: ["medication", "injection", "drug", "dosage"] },
    { name: "Infection prevention", keywords: ["infection", "hygiene", "sterile", "ppe"] },
    { name: "Records & documentation", keywords: ["record", "documentation", "chart", "report"] },
    { name: "Emergency response", keywords: ["emergency", "first aid", "cpr", "triage"] },
  ]},
  { id: "data", title: "Data Analyst", code: "ISCO-08 2511", competencies: [
    { name: "Spreadsheets & cleaning", keywords: ["excel", "spreadsheet", "clean", "sheets"] },
    { name: "SQL querying", keywords: ["sql", "query", "database"] },
    { name: "Programming (Python/R)", keywords: ["python", "pandas", " r ", "numpy"] },
    { name: "Visualisation & dashboards", keywords: ["chart", "dashboard", "power bi", "tableau", "visual"] },
    { name: "Statistics", keywords: ["statistic", "regression", "survey", "analysis"] },
  ]},
];

export const CREDENTIALS = [
  { id: "none", label: "No formal certificate (self-taught / on the job)", bonus: 0 },
  { id: "incomplete", label: "Incomplete degree or diploma", bonus: 1 },
  { id: "foreign", label: "Foreign credential, not yet recognised", bonus: 1 },
  { id: "vocational", label: "Vocational / TVET certificate", bonus: 1 },
  { id: "online", label: "Online course certificates (e.g. PLP, Coursera)", bonus: 1 },
] as const;

/** Level 1-5 on an EQF-style scale: years of experience plus credential bonus plus coverage. */
export function mapCredential(roleId: string, years: number, credential: string, text: string) {
  const role = ROLES.find((r) => r.id === roleId) ?? ROLES[0]!;
  const t = ` ${text.toLowerCase()} `;
  const comps = role.competencies.map((c) => ({ name: c.name, matched: c.keywords.some((k) => t.includes(k)) }));
  const matched = comps.filter((c) => c.matched).length;
  const coverage = Math.round((matched / comps.length) * 100);
  const bonus = CREDENTIALS.find((c) => c.id === credential)?.bonus ?? 0;
  const yrs = years >= 6 ? 3 : years >= 3 ? 2 : years >= 1 ? 1 : 0;
  const level = Math.max(1, Math.min(5, 1 + yrs + bonus + (coverage >= 60 ? 1 : 0) - (coverage < 40 ? 1 : 0)));
  const levelName = ["Entry", "Assistant", "Practitioner", "Experienced", "Senior / Lead"][level - 1]!;
  return { role, comps, coverage, level, levelName };
}

/* ---------- Readiness tracker ---------- */
export const MILESTONES = [
  { group: "Micro-assessments", items: [
    { id: "ma-code", label: "Complete a 30-min practical coding or trade task" },
    { id: "ma-scenario", label: "Pass a workplace scenario quiz" },
    { id: "ma-peer", label: "Get a peer or mentor review of one project" },
    { id: "ma-lang", label: "Workplace language check (English/host language)" },
  ]},
  { group: "Skill milestones", items: [
    { id: "sm-portfolio", label: "Publish a portfolio or public repository" },
    { id: "sm-reference", label: "Add a reference from a past employer or community leader" },
    { id: "sm-softskills", label: "Finish a soft-skills / workplace readiness module" },
  ]},
  { group: "Documents & eligibility", items: [
    { id: "doc-id", label: "Upload refugee ID / UNHCR proof of registration" },
    { id: "doc-attest", label: "Sign self-attestation for lost credentials" },
    { id: "doc-bank", label: "Set up mobile money or bank account for stipend" },
  ]},
];
export const TOTAL_MILESTONES = MILESTONES.reduce((n, g) => n + g.items.length, 0);

export function readiness(state: State) {
  const done = Object.values(state.checklist).filter(Boolean).length;
  const verified = state.profile.skills.filter((s) => scoreSkill(s, state.profile.projects) >= 75).length;
  const p = state.profile;
  const profileComplete = !!(p.name && p.origin && p.targetRole && p.skills.length >= 3);
  const assessments = MILESTONES[0]!.items.filter((i) => state.checklist[i.id]).length;
  const criteria = [
    { label: "Profile complete (name, origin, target role, 3+ skills)", met: profileComplete },
    { label: "At least 2 verified skills (score 75+)", met: verified >= 2 },
    { label: "At least 2 micro-assessments passed", met: assessments >= 2 },
    { label: "Prior experience mapped to a role standard", met: !!state.mapping },
    { label: "Proof of registration uploaded", met: !!state.checklist["doc-id"] },
  ];
  const checklistPct = Math.round((done / TOTAL_MILESTONES) * 100);
  const criteriaPct = Math.round((criteria.filter((c) => c.met).length / criteria.length) * 100);
  const overall = Math.round(checklistPct * 0.5 + criteriaPct * 0.5);
  return {
    done, verified, criteria, checklistPct, overall,
    stipendEligible: criteria.every((c) => c.met),
    examWaiver: overall >= 80 && verified >= 3,
  };
}

/* ---------- Sample candidate ---------- */
export const SAMPLE: State = {
  reviewer: true,
  profile: {
    name: "Amina Yusuf", origin: "Somalia", location: "Kakuma Refugee Camp, Kenya", targetRole: "Junior Web Developer",
    bio: "Completed 3 of 4 years of a Computer Science degree in Mogadishu before displacement; transcripts lost. Self-taught since 2021 through PLP and freeCodeCamp; builds websites for local cooperatives.",
    skills: [
      { id: "s1", name: "JavaScript", self: 4, evidence: "Built a market-price tracker used daily by 40 traders in Kakuma; handles offline caching." },
      { id: "s2", name: "React", self: 4, evidence: "Two production React apps with routing, forms and API integration, reviewed by PLP mentor." },
      { id: "s3", name: "HTML", self: 5, evidence: "Accessible, mobile-first sites for 3 women-led cooperatives, tested on low-end phones." },
      { id: "s4", name: "SQL", self: 3, evidence: "Designed the Postgres schema for the cooperative inventory app." },
      { id: "s5", name: "Git", self: 3, evidence: "" },
    ],
    projects: [
      { id: "p1", title: "Kakuma Market Prices", url: "https://github.com/aminayusuf/kakuma-market-prices", tech: "JavaScript, React, HTML", description: "Offline-first PWA showing daily commodity prices via SMS sync." },
      { id: "p2", title: "Cooperative Inventory", url: "https://github.com/aminayusuf/coop-inventory", tech: "React, SQL, Git", description: "Stock and sales tracker for a tailoring cooperative." },
      { id: "p3", title: "Women's Co-op Website", url: "https://hooyo-coop.example.org", tech: "HTML, JavaScript", description: "Static site with product catalogue." },
    ],
    notes: "Available for remote internships. Prefers English or Somali interviews.",
  },
  mapping: { roleId: "webdev", years: 4, credential: "incomplete", text: "Built frontend apps in HTML, CSS, JavaScript and React; designed SQL database; use GitHub daily; wrote a Node API for SMS sync; debug on low-end phones." },
  checklist: { "ma-code": true, "ma-scenario": true, "sm-portfolio": true, "doc-id": true, "doc-attest": true },
};
