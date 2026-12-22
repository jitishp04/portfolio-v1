# Jitish Rajankumar Padhya: portfolio

Personal portfolio for software engineering, AI, ML and data roles: projects, skills and how to get in touch.

Live: https://jitishpadhya.vercel.app

## Pages

- **/**: introduction, about, experience, three featured projects and contact links (GitHub and LinkedIn). The figure in the hero is a live WebGL scene (three.js), loaded after the page is interactive and only on wide screens.
- **/projects**: every project as a short case study (summary, screenshot, stack, source), then research and coursework as a separate group. A sticky index lists both and follows your scroll.
- **/skills**: skills by area. Each skill with a number links to the projects that used it, and a side panel ranks the most used tools.

## Editing content

All content lives in typed data files, so most updates don't touch a component:

| File | What it holds |
|---|---|
| `src/data/profile.ts` | name, intro, bio, facts, GitHub and LinkedIn links, site URL |
| `src/data/experience.ts` | work history on the home page: roles, dates, results and stack, newest first |
| `src/data/projects.ts` | projects (`featured: true` puts one on the home page, `liveUrl` adds a link to a running version) and the research and coursework links |
| `src/data/skills.ts` | skill groups, spoken languages, and which tools imply which language |

Project images go in `public/`. `npm test` checks that every image exists (with exact casing), every link is a real https URL on the right GitHub account, and tags are spelled the same way everywhere.

## Development

Requires Node 22.12 or newer (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # data integrity tests (Vitest)
npm run lint
npm run typecheck
npm run build
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and a production build on every pull request and push to `main`.

## Stack

Next.js 16 (App Router, all pages static), React 19, Tailwind CSS 4, three.js with React Three Fiber, lucide icons, Geist fonts. Security headers, including a Content Security Policy, are set in `next.config.ts`.
