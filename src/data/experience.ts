export type Role = {
  slug: string;
  company: string;
  title: string;
  /** How the role was held, such as "Full-time" or "Freelance". */
  arrangement: string;
  location: string;
  /** Year and month, "YYYY-MM". */
  start: string;
  end: string;
  points: string[];
  /** Headline results, shown as large figures. The chart draws the first. */
  metrics: { value: string; label: string }[];
  /** The main result as dots, one per hundredth of what was measured, in the order they are drawn. */
  chart: { count: number; label: string; tone: "bright" | "mid" | "faint" }[];
  stack: string[];
};

/** Newest first. */
export const experience = [
  {
    slug: "ericsson-rnd",
    company: "Ericsson",
    title: "Summer R&D Intern",
    arrangement: "Full-time, then part-time",
    location: "Stockholm, Sweden",
    start: "2026-06",
    end: "2027-01",
    points: [
      "Built an agentic regression-testing pipeline that generates tests to catch behavioural regressions in GitLab and Gerrit merge requests, orchestrating LLM sub-agents across Python, Java, JS/TS and Go codebases.",
      "Engineered a deterministic test oracle and mutation-validation layer that proves each generated test catches a real behavioural regression, then scores and ranks the tests by severity and diff coverage.",
    ],
    metrics: [
      { value: "66%", label: "of generated tests caught real regressions" },
      { value: "30%", label: "of those were high severity" },
    ],
    chart: [
      { count: 20, label: "Caught a high-severity regression", tone: "bright" },
      { count: 46, label: "Caught another real regression", tone: "mid" },
      { count: 34, label: "Caught none", tone: "faint" },
    ],
    stack: ["Python", "TypeScript", "Java", "Go", "Docker", "AWS Kiro", "GitLab API", "Gerrit API"],
  },
  {
    slug: "ericsson-research",
    company: "Ericsson",
    title: "Student / Summer Research Intern",
    arrangement: "Full-time",
    location: "Gothenburg, Sweden",
    start: "2025-04",
    end: "2025-09",
    points: [
      "Developed a VS Code extension in an agile team, using TypeScript and a proprietary LLM to assist software requirements analysis, available to 100+ software engineers across the organisation.",
      "Conducted action research that verified a 26% increase in internal requirement criteria quality.",
    ],
    metrics: [
      { value: "26%", label: "increase in requirement criteria quality" },
      { value: "100+", label: "engineers with access to the tool" },
    ],
    chart: [
      { count: 100, label: "Requirement quality before", tone: "mid" },
      { count: 26, label: "Gained with the tool", tone: "bright" },
    ],
    stack: ["JavaScript", "TypeScript", "Jest", "VS Code Extension API", "Jira", "GitLab CI/CD"],
  },
  {
    slug: "bosleo",
    company: "BosLeo LLC",
    title: "AI/ML Software Developer Intern",
    arrangement: "Freelance",
    location: "Remote",
    start: "2024-12",
    end: "2025-01",
    points: [
      "Developed a real-time healthcare agentic AI for automated clinical transcription using OpenAI Whisper and LiveKit, architecting a low-latency Python and FastAPI backend.",
    ],
    metrics: [{ value: "80%", label: "less time spent on manual data entry" }],
    chart: [
      { count: 20, label: "Manual data entry that is left", tone: "bright" },
      { count: 80, label: "Time saved", tone: "faint" },
    ],
    stack: ["Python", "OpenAI Whisper", "LiveKit", "Pytest", "FastAPI", "WebSocket"],
  },
] satisfies Role[];

// en-US keeps every month to three letters ("Sep", where en-GB now writes "Sept").
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** "2026-06" → "Jun 2026". */
export function formatMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  return monthFormat.format(new Date(Date.UTC(year, month - 1)));
}
