# Jitish Rajankumar Padhya: portfolio

Personal portfolio for software engineering, AI, ML and data roles: projects, skills and how to get in touch.

Live: https://jitishpadhya.vercel.app

## Pages

- **/**: introduction, about, experience with each role's main result drawn as dots, three featured projects and a list of the rest, and every skill. The figure in the hero is a humanoid robot that looks at the cursor: see [The robot](#the-robot).
- **/projects**: every project as a short case study (summary, screenshot, how it is built, stack, source), then research and coursework as a separate group. A sticky index lists both and follows your scroll.
- **/skills**: skills by area, wired to the projects that use them. Point at a skill or a project to follow its lines.

Every page ends with the contact links (GitHub and LinkedIn).

## Editing content

All content lives in typed data files, so most updates don't touch a component:

| File | What it holds |
|---|---|
| `src/data/profile.ts` | name, intro, bio, facts, GitHub and LinkedIn links, site URL |
| `src/data/experience.ts` | work history on the home page: roles, dates, results (`chart` draws the first one as dots) and stack, newest first |
| `src/data/projects.ts` | projects (`featured: true` puts one on the home page, `liveUrl` adds a link to a running version, `system` is the map of how it is built) and the research and coursework links |
| `src/data/skills.ts` | skill groups, spoken languages, and which tools imply which language |

Project images go in `public/`. `npm test` checks that every image exists (with exact casing), every link is a real https URL on the right GitHub account, and tags are spelled the same way everywhere.

## Design and motion

One idea runs through the site: a lens that looks inside. The cursor opens up the robot and the project covers, and new pages and themes open as a circle from where you clicked. It is black and white, with Archivo at its widest for the big type, and Geist for text.

- `src/app/globals.css` holds the design tokens and every animation. There is no animation library.
- `src/components/motion.tsx` marks what scrolls into view with `data-in`. Give an element `data-reveal="rise"`, `"words"`, `"open"`, `"line"` or `"dots"` to choose its entrance.
- `src/components/page-lens.tsx` and `theme-toggle.tsx` open pages and themes, with view transitions.
- `src/components/cover.tsx` opens a project's picture, and `system-map.tsx` draws what is inside from its `system` data.

With reduced motion nothing moves by itself, and without JavaScript everything is visible. Below 64rem only whole elements move: words, masks and scroll effects that each move by themselves cost phones too many frames.

`src/app/opengraph-image.jpg` is the link preview, a picture of the hero. Take a new one (1200×630) when the introduction changes.

## Search engines

`src/app/layout.tsx` sets each page's title, address and link preview, and holds the tag that verifies the site in [Google Search Console](https://search.google.com/search-console). `src/lib/structured-data.ts` tells search engines who the site is about, from `profile.ts`. If the site moves to a new address, change `siteUrl` in `profile.ts` and add the new address in Search Console, which gives a new tag.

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

Next.js 16 (App Router, all pages static), React 19, Tailwind CSS 4, WebGL, lucide icons, Archivo and Geist fonts. Security headers, including a Content Security Policy, are set in `next.config.ts`.
