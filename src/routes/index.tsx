import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { IdCard, Map, ListChecks, Eye, UserRoundSearch, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { StoreProvider, useStore } from "@/components/sb/store";
import { Passport } from "@/components/sb/Passport";
import { Mapper } from "@/components/sb/Mapper";
import { Tracker } from "@/components/sb/Tracker";
import { Reviewer } from "@/components/sb/Reviewer";
import { SAMPLE, readiness } from "@/lib/skillbridge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillBridge — Skill Passports for Displaced Talent" },
      { name: "description", content: "Prove real-world skills without paper certificates: skill passport, credential mapper and certification readiness for refugees." },
      { property: "og:title", content: "SkillBridge — Skill Passports for Displaced Talent" },
      { property: "og:description", content: "Practical skill verification and career pathways for refugees. SDG 4 & 8." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <StoreProvider><App /><Toaster position="top-center" /></StoreProvider>,
});

const TABS = [
  { id: "passport", label: "Passport", icon: IdCard },
  { id: "mapper", label: "Mapper", icon: Map },
  { id: "tracker", label: "Readiness", icon: ListChecks },
  { id: "reviewer", label: "Reviewer", icon: Eye },
] as const;
type Tab = (typeof TABS)[number]["id"];

function App() {
  const [tab, setTab] = useState<Tab>("passport");
  const { state, setState, reset } = useStore();
  const r = readiness(state);
  const loadSample = () => { setState(() => SAMPLE); setTab("reviewer"); toast.success("Sample candidate Amina Yusuf loaded"); };

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-hero font-display font-bold text-primary-foreground">S</span>
            <div className="min-w-0"><p className="truncate font-display font-bold leading-tight">SkillBridge</p><p className="truncate text-xs text-muted-foreground">Skills over paper · SDG 4 & 8</p></div>
          </div>
          <div className="flex items-center gap-2">
            {state.reviewer && <button onClick={() => { if (confirm("Clear all data and start fresh?")) { reset(); setTab("passport"); toast("Reset to an empty profile"); } }} className="inline-flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-medium hover:bg-muted" aria-label="Reset"><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">Reset</span></button>}
            <button onClick={loadSample} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-3 text-sm font-semibold text-accent-foreground hover:bg-accent/90"><UserRoundSearch className="h-4 w-4" /><span className="hidden sm:inline">Load sample candidate</span><span className="sm:hidden">Sample</span></button>
          </div>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 px-4 pb-2 md:flex">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${tab === t.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}><t.icon className="h-4 w-4" />{t.label}</button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {state.reviewer && <div className="mb-5 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm"><strong>Reviewer mode:</strong> viewing sample refugee candidate. Edit anything — changes are saved in this browser.</div>}
        <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{{ passport: "Skill Passport & project evaluator", mapper: "Credential mapper", tracker: "Bridging & certification readiness", reviewer: "Evaluator view" }[tab]}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{{ passport: "Show what you can do — evidence beats lost certificates.", mapper: "Turn experience and foreign or incomplete credentials into a recognised level.", tracker: "Complete milestones to unlock a bridging stipend or exam waiver.", reviewer: "Inspect every score's evidence and its SDG 4 & 8 impact." }[tab]}</p>
          </div>
          <div className="text-right"><p className="text-xs text-muted-foreground">Readiness</p><p className="font-display text-2xl font-bold text-primary">{r.overall}%</p></div>
        </div>
        {tab === "passport" && <Passport />}
        {tab === "mapper" && <Mapper />}
        {tab === "tracker" && <Tracker />}
        {tab === "reviewer" && <Reviewer />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-background/95 backdrop-blur md:hidden">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${tab === t.id ? "text-primary" : "text-muted-foreground"}`}><t.icon className="h-5 w-5" />{t.label}</button>
        ))}
      </nav>
    </div>
  );
}
