import { describe, expect, it } from "vitest";
import { scoreSkill, mapCredential, readiness, SAMPLE, initialState, type Skill, type Project } from "@/lib/skillbridge";

const skill: Skill = { id: "a", name: "React", self: 5, evidence: "" };
const repo: Project = { id: "p", title: "x", url: "https://github.com/u/r", tech: "React", description: "" };

describe("skill scoring", () => {
  it("self-assessment alone stays below verified", () => {
    expect(scoreSkill(skill, [])).toBe(30);
  });
  it("project with public repo and written evidence raises the score", () => {
    expect(scoreSkill({ ...skill, evidence: "x".repeat(40) }, [repo])).toBe(80);
  });
  it("caps at 100", () => {
    expect(scoreSkill({ ...skill, evidence: "x".repeat(40) }, [repo, { ...repo, id: "q" }, { ...repo, id: "r" }])).toBe(100);
  });
});

describe("credential mapping & readiness", () => {
  it("full keyword coverage with experience gives a high level", () => {
    const r = mapCredential("webdev", 4, "incomplete", "html react node sql github test");
    expect(r.coverage).toBe(100);
    expect(r.level).toBe(5);
  });
  it("empty state is not stipend eligible", () => {
    expect(readiness(initialState).stipendEligible).toBe(false);
  });
  it("sample candidate is stipend eligible", () => {
    expect(readiness(SAMPLE).stipendEligible).toBe(true);
  });
});
