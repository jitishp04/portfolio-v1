import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { experience, formatMonth, type Role } from "./experience";
import { profile } from "./profile";
import { coursework, projects, type Project } from "./projects";
import { projectsUsing, skillGroups } from "./skills";

// Exact-case file list: Windows ignores case, Vercel's Linux build does not.
const publicFiles = new Set(
  readdirSync(path.join(process.cwd(), "public"), { recursive: true, encoding: "utf8" }).map(
    (f) => "/" + f.replaceAll("\\", "/"),
  ),
);
const GITHUB_OWNER = "jitishp04";
const PLACEHOLDER = /placeholder|example\.(com|org)|lorem|todo|xxx|changeme/i;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "");
const dupes = <T>(xs: T[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
const clean = (s: string) => s.trim() !== "" && s === s.trim();

function expectRealHttpsUrl(raw: string) {
  expect(URL.canParse(raw), `"${raw}" parses`).toBe(true);
  expect(new URL(raw).protocol, raw).toBe("https:");
  expect(raw, "placeholder URL").not.toMatch(PLACEHOLDER);
}

describe("projects", () => {
  it("has unique slugs and titles", () => {
    expect(projects.length).toBeGreaterThan(0);
    expect(dupes(projects.map((p) => p.slug))).toEqual([]);
    expect(dupes(projects.map((p) => norm(p.title)))).toEqual([]);
  });

  it("features three projects on the home page", () => {
    expect(projects.filter((p) => p.featured)).toHaveLength(3);
  });

  describe.each(projects as Project[])("$slug", (p) => {
    it("has a kebab-case slug and trimmed, non-blank text", () => {
      expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      for (const s of [p.title, p.summary, p.description, p.domain, p.imageAlt]) expect(clean(s), s).toBe(true);
    });

    it("has a summary that adds information and fits a card", () => {
      expect(norm(p.summary)).not.toBe(norm(p.title));
      expect(p.summary.length).toBeLessThanOrEqual(110);
    });

    it("uses an image that exists in public/ with exact casing", () => {
      expect(p.image).toMatch(/^\/[^?#]+\.(png|jpe?g|webp|avif)$/i);
      expect(publicFiles.has(p.image), `${p.image} missing`).toBe(true);
    });

    it("has a map of how it is built that fits its cover", () => {
      expect(p.system.length).toBeGreaterThanOrEqual(3);
      expect(p.system.length).toBeLessThanOrEqual(5);
      for (const stage of p.system) {
        expect(stage.length).toBeGreaterThan(0);
        expect(stage.length).toBeLessThanOrEqual(3);
        for (const { label, note } of stage) {
          expect(clean(label), label).toBe(true);
          expect(label.length, label).toBeLessThanOrEqual(20);
          if (note === undefined) continue;
          expect(clean(note), note).toBe(true);
          expect(note.length, note).toBeLessThanOrEqual(26);
        }
      }
      expect(dupes(p.system.flat().map((part) => norm(part.label)))).toEqual([]);
    });

    it("lists each tag once", () => {
      expect(p.tags.every(clean)).toBe(true);
      expect(dupes(p.tags.map(norm))).toEqual([]);
    });

    it("links to a repo root on the owner's GitHub", () => {
      expectRealHttpsUrl(p.repoUrl);
      const { hostname, pathname } = new URL(p.repoUrl);
      const [owner, repo, ...rest] = pathname.split("/").filter(Boolean);
      expect(hostname).toBe("github.com");
      expect(owner).toBe(GITHUB_OWNER);
      expect(repo).toMatch(/^[\w.-]+$/);
      expect(rest).toEqual([]);
    });

    it("links to a live version over https when it has one", () => {
      if (p.liveUrl === undefined) return;
      expectRealHttpsUrl(p.liveUrl);
      expect(p.liveUrl).not.toBe(p.repoUrl);
    });
  });
});

describe("experience", () => {
  const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

  it("has unique slugs and lists the newest role first", () => {
    expect(experience.length).toBeGreaterThan(0);
    expect(dupes(experience.map((r) => r.slug))).toEqual([]);
    const starts = experience.map((r) => r.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });

  describe.each(experience as Role[])("$slug", (r) => {
    it("has trimmed, non-blank text", () => {
      for (const s of [r.company, r.title, r.arrangement, r.location, ...r.points]) expect(clean(s), s).toBe(true);
      expect(r.points.length).toBeGreaterThan(0);
    });

    it("has real months, starting no later than it ends", () => {
      expect(r.start).toMatch(MONTH);
      expect(r.end).toMatch(MONTH);
      expect(r.start <= r.end).toBe(true);
    });

    it("has short headline figures and a stack listed once", () => {
      for (const m of r.metrics) {
        expect(clean(m.value) && clean(m.label)).toBe(true);
        expect(m.value.length).toBeLessThanOrEqual(5);
      }
      expect(dupes(r.metrics.map((m) => m.value))).toEqual([]);
      expect(r.stack.every(clean)).toBe(true);
      expect(dupes(r.stack.map(norm))).toEqual([]);
    });
  });

  it("draws the figures it states", () => {
    const [rnd, research, bosleo] = experience.map((r) => r.chart.map((part) => part.count));
    expect(rnd[0] + rnd[1]).toBe(parseInt(experience[0].metrics[0].value)); // 66% caught regressions
    expect(rnd[0]).toBe(Math.round((66 * parseInt(experience[0].metrics[1].value)) / 100)); // 30% of those were severe
    expect(rnd.reduce((a, b) => a + b)).toBe(100);
    expect(research).toEqual([100, parseInt(experience[1].metrics[0].value)]); // 26% on top of what there was
    expect(bosleo).toEqual([100 - parseInt(experience[2].metrics[0].value), 80]); // 80% less time
  });

  it("formats months as three-letter names", () => {
    expect(formatMonth("2025-09")).toBe("Sep 2025");
    expect(formatMonth("2027-01")).toBe("Jan 2027");
  });
});

describe("coursework and profile links", () => {
  it("has slugs that clash with no project, as both are anchors on /projects", () => {
    expect(dupes([...projects, ...coursework].map((x) => x.slug))).toEqual([]);
  });

  it("are real, unique https URLs with labels", () => {
    const links = coursework.flatMap((g) => g.links);
    links.forEach((l) => {
      expect(clean(l.label)).toBe(true);
      expectRealHttpsUrl(l.url);
    });
    expect(dupes(links.map((l) => l.url))).toEqual([]);
    Object.values(profile.links).forEach(expectRealHttpsUrl);
  });
});

describe("skills", () => {
  it("has unique groups and no skill listed twice", () => {
    expect(dupes(skillGroups.map((g) => g.slug))).toEqual([]);
    expect(dupes(skillGroups.map((g) => norm(g.title)))).toEqual([]);
    expect(dupes(skillGroups.flatMap((g) => g.skills.map(norm)))).toEqual([]);
  });

  it("spells each technology the same way in projects and skills", () => {
    const seen = new Map<string, Set<string>>();
    for (const t of [
      ...projects.flatMap((p) => p.tags),
      ...skillGroups.flatMap((g) => g.skills),
      ...experience.flatMap((r) => r.stack),
    ]) {
      seen.set(norm(t), (seen.get(norm(t)) ?? new Set()).add(t));
    }
    expect([...seen.values()].filter((s) => s.size > 1).map((s) => [...s])).toEqual([]);
  });
});

describe("projectsUsing", () => {
  const fixture = (slug: string, tags: string[]) => ({ slug, tags }) as Project;
  const list = [
    fixture("web", ["ExpressJS", "Vue.js"]),
    fixture("ml", ["Django", "BERT"]),
    fixture("cpp", ["C++", "CMake"]),
  ];
  const slugs = (skill: string) => projectsUsing(skill, list).map((p) => p.slug);

  it("ignores case and punctuation", () => {
    expect(slugs("Express.js")).toEqual(["web"]);
  });

  it("counts a framework as use of its language", () => {
    expect(slugs("Python")).toEqual(["ml"]);
    expect(slugs("JavaScript")).toEqual(["web"]);
  });

  it("does not match on prefixes", () => {
    expect(slugs("Java")).toEqual([]);
    expect(slugs("C")).toEqual([]);
  });

  it("returns nothing for an unknown skill", () => {
    expect(slugs("COBOL")).toEqual([]);
  });
});
