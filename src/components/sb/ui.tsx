import type { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Panel({ title, sub, children, className, action }: { title?: string; sub?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-2xl border bg-card p-5 shadow-soft sm:p-6", className)}>
      {title && (
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0"><h2 className="font-display text-lg font-semibold">{title}</h2>{sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block text-sm font-medium">
      <span>{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}
const inputCls = "w-full rounded-xl border border-input bg-background px-3.5 py-3 text-base outline-hidden focus:border-primary focus:ring-3 focus:ring-primary/20";
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(inputCls, p.className)} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cn(inputCls, "min-h-24", p.className)} />;
export function Btn({ variant = "primary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" | "accent" }) {
  const v = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    accent: "bg-accent text-accent-foreground hover:bg-accent/90",
    outline: "border border-input bg-background hover:bg-muted",
    ghost: "hover:bg-muted",
  }[variant];
  return <button {...p} className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-50", v, className)} />;
}
export function Progress({ value, className }: { value: number; className?: string }) {
  return <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-muted", className)}><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${value}%` }} /></div>;
}
export function Tag({ tone, children }: { tone: "verified" | "partial" | "claimed" | "info"; children: ReactNode }) {
  const t = { verified: "bg-success/15 text-success", partial: "bg-accent/20 text-accent-foreground", claimed: "bg-muted text-muted-foreground", info: "bg-primary/10 text-primary" }[tone];
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold", t)}>{children}</span>;
}
