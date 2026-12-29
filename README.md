# Jitish Rajankumar Padhya: portfolio

Personal portfolio for software engineering, AI, ML and data roles: projects, skills and how to get in touch.

Live: https://jitishpadhya.vercel.app

## Pages

- **/**: introduction, about, experience, three featured projects and contact links (GitHub and LinkedIn). The figure in the hero is a humanoid robot that looks at the cursor: see [The robot](#the-robot).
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

## The robot

It is modelled and path-traced in Blender by the scripts in `tools/robot`, once as a photo and once as an X-ray, for 75 head poses. In the browser:

- `src/lib/gaze-net.ts` is a small neural network that trains while you watch. It learns which neck angles make the head look at the cursor.
- `src/components/robot/painter.ts` draws the pose it asks for. A WebGL shader finds the spot of the helmet behind every pixel, looks it up in the nearest rendered poses and mixes them.
- `src/components/robot/network.ts` draws the network inside the head, seen where the cursor opens the robot up.

The page first shows a plain picture of the robot, and keeps it without WebGL, with reduced motion or data saving on, or if the device is too slow. The rest loads once the page is idle (1 to 2 MB) and pauses off screen.

To change the robot, edit the scripts and render again (Blender 5.3 and Python with Pillow; about 20 minutes on an RTX 3050):

```bash
# G1's folder is unitree_g1 from https://github.com/google-deepmind/mujoco_menagerie
blender -b --factory-startup -P tools/robot/render.py -- path/to/unitree_g1 path/to/frames
python tools/robot/pack.py path/to/frames public/robot
```

The arms and torso are based on the [Unitree G1 model](https://github.com/google-deepmind/mujoco_menagerie/tree/main/unitree_g1), used under its BSD-3-Clause licence (`tools/robot/LICENSE-unitree-g1.txt`). The robot is not a Unitree product and is not endorsed by Unitree.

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

Next.js 16 (App Router, all pages static), React 19, Tailwind CSS 4, WebGL, lucide icons, Geist fonts. Security headers, including a Content Security Policy, are set in `next.config.ts`.
