import { projects, type Project } from "./projects";

export type SkillGroup = {
  slug: string;
  title: string;
  description: string;
  skills: string[];
};

export const skillGroups = [
  {
    slug: "languages",
    title: "Programming languages",
    description: "Systems, scripting and web languages.",
    skills: ["Python", "R", "Java", "JavaScript", "TypeScript", "C++", "SQL", "HTML", "CSS"],
  },
  {
    slug: "ai-data",
    title: "AI & data science",
    description: "Building models and LLM agents, and extracting insight from complex datasets.",
    skills: [
      "PyTorch",
      "Scikit-learn",
      "Hugging Face",
      "BERT",
      "MCP",
      "Claude Code",
      "NumPy",
      "Pandas",
      "Matplotlib",
      "Plotly",
      "Streamlit",
    ],
  },
  {
    slug: "web-embedded",
    title: "Web, embedded & architecture",
    description: "Full-stack web development and embedded systems design.",
    skills: [
      "React",
      "Next.js",
      "Vue.js",
      "Node.js",
      "Express.js",
      "Django",
      "FastAPI",
      "WebSocket",
      "MQTT",
      "OpenDLV",
      "Arduino",
    ],
  },
  {
    slug: "cloud-data",
    title: "Cloud, DevOps & databases",
    description: "Deploying and orchestrating production-grade infrastructure.",
    skills: ["Docker", "Kubernetes", "GCP", "GitLab CI/CD", "GitHub Actions", "Vercel", "PostgreSQL", "MongoDB", "SQLite"],
  },
  {
    slug: "tools",
    title: "Tools & practices",
    description: "Environments and ways of working for agile delivery.",
    skills: ["Agile / Scrum", "Git", "Vitest", "Android Studio", "VS Code", "Figma", "Postman", "Office 365", "Google Workspace"],
  },
] satisfies SkillGroup[];

export const spokenLanguages = [
  { name: "English", level: "Fluent" },
  { name: "Hindi", level: "Fluent" },
  { name: "Swedish", level: "Intermediate" },
];

/**
 * A skill counts as used in a project when the project lists it as a tag,
 * or lists a tool that is written in it (Django is Python, JavaFX is Java).
 */
const impliedBy: Record<string, string[]> = {
  Python: ["Django", "Streamlit", "Pandas", "NumPy", "PyTorch"],
  Java: ["JavaFX", "Maven", "Gradle"],
  JavaScript: ["Node.js", "Vue.js", "Express.js"],
  SQL: ["PostgreSQL", "SQLite"],
  CSS: ["Tailwind CSS"],
  React: ["Next.js"],
};

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "");

export function projectsUsing(skill: string, list: Project[] = projects): Project[] {
  const names = [skill, ...(impliedBy[skill] ?? [])].map(normalize);
  return list.filter((p) => p.tags.some((tag) => names.includes(normalize(tag))));
}
