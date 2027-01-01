# CLAUDE.md — Abhishek's Portfolio

Personal portfolio site (Next.js), branch `design_change`. The home page is the 3D scroll journey, ported from a claude.ai artifact (step A of ADR 0001). The old portfolio was removed on 2027-01-01.

> **Keep this file current.** Every task that changes code, config, dependencies or conventions ends by updating this file (the `docs-keeper` agent does it). Remove anything that stops being true.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run lint` | ESLint 9 CLI (flat config, `eslint.config.mjs`) |
| `npm run lint:fix` | ESLint with auto-fix |
| `npm run type-check` | `tsc --noEmit` (strict) |
| `npm run build` | Production Next.js build |
| `npm run start` | Serve the production build |
| `npm run check` | lint → type-check → build. Must pass before any commit |

- `next lint` is deprecated in Next 15.5; do not switch back.
- `npm run build` overwrites `.next` and breaks a running `npm run dev`. Restart dev after building.

## Stack

Next.js 15.5 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 3.4 (only `@tailwind utilities`, no preflight) · three 0.170 (imported by `lib/journey/*`, which `JourneyStage` loads with a dynamic import) · `clsx` + `tailwind-merge`. Deployed on Vercel (`vercel.json`).

## Structure

```
app/                  layout.tsx (next/font Unbounded, Inter, Sacramento as CSS variables; pre-paint script that sets
                      html.flat or html.gl; metadata; Person and WebSite JSON-LD), page.tsx (journey-data JSON + components),
                      globals.css (artifact styles), opengraph-image, icon, apple-icon, manifest, sitemap, robots
components/journey/   JourneyChrome (loader, Hello, Start, header; server), JourneySections (all panels from lib/data.ts),
                      React islands (client, read journeyStore via useJourneyState): SectionSheet (bottom sheet below 760px under html.gl: More/Less
                      toggle, .more content hidden while collapsed), JourneyFocus (inert on header, main and skip link
                      while html.locked; focus to #h-hero after Start), LoaderStatus ("Ready" live region), JourneyMenu (menu button + nav,
                      focus, Escape, outside click, aria-current section), SoundToggle, SkipIntro (during the Hello intro),
                      JourneyStage (client: dynamic import of lib/journey/engine, startJourney() on mount, dispose() on unmount; flat
                      fallback on error), icons
lib/data.ts           All content: siteConfig, socialLinks, experiences, projects, skills, journey, yearsOfExperience, resumeUrl
lib/journey/          Engine (ADR 0002): engine.ts (startJourney() returns { dispose }: renderer, build steps, loader progress,
                      intro, input, picking, frame loop, loop to top, ?debug=1 with window.__dbg), store.ts (journeyStore:
                      phase loading/intro/ready/started, scene, sound; controls goTo and skipIntro registered by the engine), config.ts (ranges, camera keys, moods, light
                      constants), sceneData.ts (SceneData type shared with app/page.tsx), ui.ts (sections, navigation for
                      [data-go] links, copy email), audio.ts (follows journeyStore.sound), post.ts, assets.ts, kit.ts (shared materials, textures, instancing, 3D letters,
                      canvas textures), atmosphere.ts (sky, sun, hemisphere light, moods, fog), camera.ts (camera path),
                      shaders.ts, math.ts, dom.ts
lib/journey/intro/    background (loader city canvas), hello (Hello sequence, abortable), head (3D head on the Start screen)
lib/journey/actors/   avatar (built figure + glTF model), car, street (hero car, dust, traffic, birds)
lib/journey/chapters/ hero, tunnel, about, experience, skills, link, projects, contact, ending: build(kit, group, ...)
                      returns { update(frame) }; projects and contact also pick(ray) for hover and click; types.ts (Frame)
lib/utils.ts          cn()
types/index.ts        Shared types (JourneyContent and friends)
public/journey/       img/, tex/, model/ (avatar.glb, head.glb, car.glb, sky.png)
public/assets/        abhishek_resume.pdf, heroImage.png (OG image and JSON-LD)
scripts/pack-model.py GLB to packed .bin converter (stdlib): python3 -I scripts/pack-model.py in.glb out.bin
scripts/optimize-model.mjs  packed .bin to simplified GLB (meshoptimizer simplifyWithAttributes keeps vertex colours and
                      normals, LockBorder; KHR_mesh_quantization + EXT_meshopt_compression): npm run model:optimize -- <name> [ratio] [error]
                      (VERBOSE=1 prints triangles per mesh). Pipeline for a new GLB: pack-model.py, then optimize-model
scripts/optimize-car.mjs  one-off: raw car.bin + c-d/c-orm/c-n.jpg to car.glb (quantized, meshopt, textures embedded);
                      inputs are in git history (0806df9)
docs/adr/             0001 two-step port, 0002 engine modules and store, 0003 model format
```

Fonts: Unbounded (display), Inter (body), Sacramento (Hello). Colours live in `app/globals.css` (ink `#1b1d21`, background `#E4E1E4`, sand glass panels).

## 3D journey

- Source artifact: https://claude.ai/artifact/SKqrvqb5EjwK26UgCKgGU4 (still has `EMAIL_HERE`; the repo is now the source of truth).
- Chapters: Hero → Welcome → About → Experience → Skills → Projects → Contact → Ending room; iPhone-style Hello intro, Start button, cinematic camera intro; scrolling past the end fades and loops to the top.
- Step A is done: the artifact script was ported with content read from `#journey-data` (hellos, email, jobs, skill groups, projects, contact wall), font names read from the next/font CSS variables, and asset paths under `/journey/`.
- Step B1 is done: the engine runs on three 0.170. Fixes, each checked against step A by measuring the post-processing render target: `ColorManagement.enabled=false`; `outputColorSpace`/`colorSpace` instead of encodings; every light intensity × π (`LIGHT_SCALE`) and point-light decay 1 (`POINT_DECAY`) to match the legacy falloff; `sky.png` (RGBE) decoded on the GPU into a HalfFloat target before PMREM; `samples:4` render target instead of WebGLMultisampleRenderTarget; `capabilities.isWebGL2` check removed (post-processing was silently off); `uv2` removed; standard materials get `envMap` set explicitly because since r163 `envMapIntensity` is ignored for `scene.environment`. The pre-paint check now requires WebGL2.
- Step B2 is done: `world.js` is gone; the whole engine is strict TypeScript in `lib/journey/` with no ESLint ignore. `dispose()` cancels the frame, timers and listeners (one AbortController), closes audio, and frees geometries, materials, textures, shadow maps and the renderer (checked with `renderer.info`: 240 geometries to 0, 43 textures to 1). The `.txt` model fallback and the `?debug=1` curve lines are gone.
- React islands are done: menu, sound and skip intro are client components over `journeyStore`; the engine registers `goTo` and `skipIntro`. Menu focus now moves into the menu (`.menu.open` switches visibility at once). Islands avoid `cn()` to keep `tailwind-merge` out of the first load.
- Mobile budget, `MOBILE_BUDGET` in `config.ts`: at most 200 draw calls and 250k triangles per frame below 760px (measured with `renderer.info` at 375x812 across the journey: max 178 calls, 236k triangles, down from ~480 calls and ~420k). How: 3D letters are two meshes per letter (front + merged side layers via `kit.layerStack`) with `forceSinglePass` glyph materials (also on desktop); ending-room books are one `InstancedMesh` (polygonOffset keeps them in front of the coplanar shelf face); on mobile the avatar model casts no shadow, the Start-screen head is not loaded, and the shadow map stops updating after progress 0.87 (toggling `castShadow` would recompile shaders). Already in place: pixel ratio 1 and no post-processing on mobile.
- Avatar is glTF: `avatar.glb` made with `npm run model:optimize -- avatar 0.3 0.01` (187k to 60k triangles, 2.2 MB to 380 KB, 300 KB gzipped), loaded by `loadModel()` in `assets.ts` with three's `GLTFLoader` + `MeshoptDecoder` (engine chunk only). Close-up compared with the packed model: no visible difference. `avatar.bin` was deleted; its source is in git history (`git show 5e1e0f8:public/journey/model/avatar.bin`). Dev dependencies added with owner approval: `@gltf-transform/core` and `@gltf-transform/extensions` 4.5.1, `meshoptimizer` 1.3.0 (not `@gltf-transform/functions`, which pulls `sharp`).
- Start-screen head is glTF: `npm run model:optimize -- head 0.35 0.01` gives 330k to 149k triangles and 4.9 MB to 1.4 MB. `Hair_Strands` (47.6k) stays whole: its strands are all border and simplifying would break the hair. Compared with the packed head at the same pointer pose: no visible difference. `head.bin` and the packed parser are gone (source: `git show f54ccb5:public/journey/model/head.bin`). The 3D payload is now about 3.5 MB (ADR 0003 budget: 6 MB desktop, 3 MB mobile).
- Car is glTF: `node scripts/optimize-car.mjs` packs the raw buffers and the three JPEG maps into one `car.glb` (19k triangles, not simplified; 1.4 MB to 776 KB), loaded by `loadCarModel()`; `normalScale` is reset to (1, 1) because GLTFLoader flips y for meshes without tangents, and `material.userData.ownEnvIntensity` keeps its envMapIntensity 0.45 when the scene sets the rest. Compared with the raw car at the same scroll position: no visible difference. `car.bin` and `c-*.jpg` are gone (source: `git show 0806df9:public/journey/model/car.bin`). The 3D payload is now 3.0 MB (ADR 0003 budget: 6 MB desktop, 3 MB mobile).
- Start-screen head is skipped below 760px (`MOBILE_BUDGET.loaderHead: false`): the Start screen shows the city, name and Start button only. Mobile loads sky.png, car.glb and avatar.glb, about 1.5 MB (not committed yet).
- Ending approach fixed: the dark frames around progress 0.91-0.93 had two causes. The camera flew through the contact wall (24 x 11 at z -531), so two camera keys (0.902, 0.917) now crane over it at y 13-14; and contact background buildings are random, so one could land in front of the ending facade: they now keep `CAMERA_LANE` (9) clear of x = 0. Facade windows also sit 0.03 off the wall with polygonOffset to avoid z-fighting.
- Ending room on narrow screens: the room opening is landscape, so on a portrait phone it showed as a thin strip in a black facade between progress 0.93 and 0.96. Below 760px `hurryEnding()` in `camera.ts` remaps the camera progress (`MOBILE_BUDGET.endingCamera: [0.93, 0.95, 0.97]`): the camera reaches the facade at 0.95 instead of 0.97 and spends the rest inside the room. Lights and panels still follow the real progress.
- Audit fixes, from quality-guard, accessibility-auditor, visual-qa-tester and performance-optimizer reports:
  - Engine: `isMobileDevice()` in engine.ts (mobile when the screen's short side or `innerWidth` is under `MOBILE_WIDTH`, so landscape phones get the mobile setup; `narrow` stays tied to `innerWidth`). `loadEnvironment` takes the engine's AbortSignal. `disposeScene` also frees `Line`/`LineSegments` and calls `InstancedMesh.dispose()` (dispose now goes to 0 geometries after a full journey). Loader total comes from the project count; `place(index, count)` in chapters/projects.ts lays out any number of cards. `disposeModel()` in assets.ts frees glTF models that are never shown. The head canvas is hidden, not removed, and its context is lost on dispose. `window.__dbg` is deleted on dispose. Audio starts only on a user gesture. Mobile shadows are captured once more at `MOBILE_BUDGET.recaptureShadowsAt` (0.95) for the ending room.
  - Accessibility: inactive sections use opacity and `pointer-events:none` instead of `visibility:hidden`, so Tab reaches every section; focus entering an inactive section calls `goTo` (ui.ts). When the active section changes and focus was left in the old one, focus moves to `#h-hero` (going to the hero) or is dropped. "Scroll to top" focuses `#h-hero`. Two-tone focus ring (white and dark). Accent text `#8f3f1a`, button gradient `#b4531f` to `#9c4422`; ending panel is dark glass; inactive list items are opaque with lighter brown headings. Welcome and ending have h2 headings; `#main` and `#h-hero` have `tabIndex={-1}`.
  - Open: iPad mini (short side 744) counts as mobile; the "Ready" announcement and the Start focus are read together; performance items left: reflection pass on its own layer, canvas textures in a worker, KTX2 textures (needs a new tool, ask first).
- Performance pass: `warm()` in engine.ts runs `compileAsync` with the ending room visible and hidden (and `post.warm` for the post-processing targets), so shaders are ready before Start (measured: 46 programs compiled while scrolling down to 3, long tasks 212/87/89/199 ms down to one 50 ms). Warm-up is capped at `WARM_TIMEOUT` (8 s) and dispose waits for it before freeing the renderer. Canvas antialias is off (the samples:4 post target smooths desktop). Pixel ratio is recomputed on resize with a 4.4M pixel cap. Loop DOM writes only on change. Desktop renders every other frame when nothing moves. Sacramento is not preloaded. Ending wood texture is 512 on mobile. Production sends `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` for `/journey/*`; model URLs carry `?v=MODEL_VERSION` (assets.ts): bump it whenever a GLB changes.
- Mobile layout (spec approved by the owner): below 760px under `html.gl` every section panel is a bottom sheet (`SectionSheet`): collapsed at most 44dvh (measured at 375x812: hero 218, about 174, experience 178, skills 190, projects 256, contact 285 px), content marked `.more` is `display:none` until "More" is pressed; Projects and Contact are fully usable collapsed. Expand and collapse slide with the Web Animations API (380 / 260 ms, `cubic-bezier(.32,.72,0,1)`), instant with reduced motion; Escape collapses unless the menu is open; the sheet closes when its scene ends. Labels live in `journey.sheet` in lib/data.ts. Panel breakpoint is `max-width:759.98px` (matches the engine's 760). New 760-1023 tablet tier; short screens (`min-width:760px` and `max-height:900px`) get a compact hero panel below the 3D name, with the HTML role line visually hidden. `html.flat` is unchanged. Menu order follows the journey: Home, About, Experience, Skills, Projects, Contact.
- Camera framing: skills camera keys at 0.5, 0.535 and 0.57 sit 14 units in front of each board; boards fade out between 11 and 7 units from the camera (14 and 10 on mobile) and lift as they fade, so the camera never passes through one. Below 760px `leadProgress()` in camera.ts runs the camera up to `MOBILE_BUDGET.projectsCamera` (0.035) ahead between 0.6 and 0.76 so the project boards sit between the header and the sheet; it is applied on top of `hurryEnding`. On 760-1023 portrait screens (`TABLET_WIDTH`, `TABLET_PORTRAIT_FRAMING` in config.ts) the contact scene pulls back 8 units and shifts up 18% so the wall tiles sit above the panel, and they also get `hurryEnding` so the ending room fills the screen. Board numbers live in `SKILL_BOARD` (config.ts); the active skill group is the first board still at least `clear + fadeOut` ahead. On the same portrait tablets the skills panel sits at the bottom (up to 640px wide) and the view shifts up with no sideways offset between 0.46 and 0.6 (`TABLET_PORTRAIT_FRAMING.skills`), so each board sits above the panel. Projects on portrait tablets: descriptions are clamped to 3 lines (full text stays in the DOM), the camera uses the same `leadProgress` as phones, and the view rises by `projectsRise` (10%) with no sideways offset between 0.6 and 0.76, so the boards sit between the header and the panel.
- 3D links: `.gl .sec` has `pointer-events:none` (panels stay clickable through `.pin>*`), so clicks reach the canvas; the canvas click handler picks at the click position, so taps work on touch screens without a pointermove first.
- Owner decisions (2027-01-01): the current role is "Full Stack Developer" (hero, 3D role text, freelance job, title, description, manifest, OG image, JSON-LD); the 3D role text is read from `journey.hero.role` through `SceneData.role`; the About timeline ends with 2026 "Full Stack Developer, Agentic Development" and the copy mentions agentic development (building with AI agents); projects are Digital Ram Mandir, Postly (AI post generator, image `postly.jpg` is a screenshot of its live site) and Cozy Café Sort (Phaser mobile game, not live: `liveUrl: null` with `status`/`statusShort`, so the card shows a non-link "Coming soon to Google Play" label and the 3D board a muted "Coming soon" and is not clickable; `cozycafe.jpg` is composed from two screenshots of its local build); Deeply Nested Form and Three.js Experiment were removed; the project grid has one column per project from 1024px, auto-fit columns of at least 200px at 760-1023px, and descriptions clamp to 3 lines in 3D mode from 760px; no project counts and no "Companies" stat; experience is Antier Solutions + Freelance only; years are computed from `careerStartYear`; sound turns on when Start is pressed; the WhatsApp number is never shown as text, only linked; only `abhishek_resume.pdf` is kept.

## Conventions

- Code is English only: identifiers, strings, commit messages, file names. No Hinglish anywhere in code. No code comments at all (no `//`, `/* */` or JSX comments, no JSDoc); the owner adds comments themselves where needed. Existing comments in ported code are removed.
- Server components by default; `"use client"` only for state, effects, browser APIs, Framer Motion or Three.js. Heavy client-only code via `next/dynamic` with `ssr: false`.
- Strict TS, no `any`, `@/` imports. All copy in `lib/data.ts`. Never invent work history, clients or metrics.
- Tailwind tokens, `cn()` for class merging, whole-literal class strings.
- Three.js effects clean up geometries, materials, textures, renderers, listeners and frames.
- Accessibility: alt text, visible focus, contrast ≥ 4.5:1, respect `prefers-reduced-motion`, touch targets ≥ 44px.

## Lint state

`npm run lint`: 0 errors, 2 warnings (2027-01-01) in `app/opengraph-image.tsx` (unused disable, missing alt). `npm run type-check` and `npm run build` pass; `/` first load 110 kB.

## Git

- Commits and PRs carry no Claude attribution: no `Co-Authored-By: Claude` trailer, no "Generated with Claude Code" line. Author is the owner's git identity.
- Commit only when the owner asks.
- Every `git push` needs the owner's explicit approval right before it (show branch and commits first); an earlier request does not count.

## Sub-agents (`.claude/agents/`)

| Agent | Role |
|---|---|
| `architect` | Plans structure before big changes or ports: folders, server/client split, 3D scene modules, data and asset flow, migration steps, ADRs in `docs/adr/`. No feature code. |
| `design-director` | Writes the design spec for a section (layout, type, color, motion intent). No code. |
| `frontend-engineer` | Implements specs in Next.js/React/TS/Tailwind. |
| `motion-engineer` | Framer Motion animations, scroll storytelling, realistic Three.js scenes. |
| `quality-guard` | Runs lint, type-check and build, fixes problems, reviews the diff. Required before commits. |
| `docs-keeper` | Updates this file after every change. |
| `skills-scout` | Searches skills.sh for useful skills, reads them, recommends. Never installs. |
| `performance-optimizer` | Lighthouse/Core Web Vitals, 3D model and texture compression, mobile render cost. |
| `visual-qa-tester` | Runs the site in a browser at 375/768/1024/1440, screenshots, console errors, overflow. Reports, does not fix. |
| `content-writer` | Recruiter-focused copy in `lib/data.ts`; never invents history or metrics. |
| `accessibility-auditor` | WCAG 2.2 AA: keyboard, screen reader, contrast, reduced motion, 3D content as HTML. |
| `seo-metadata` | Titles, descriptions, OG image, sitemap, robots, Person JSON-LD. |
| `git-manager` | Branches, Conventional Commits, PRs to `dev`, Vercel preview. Commits/pushes only when asked. |

Big changes and ports start with `architect`. Workflow per section: `skills-scout` (new area) → `design-director` (+ `content-writer` for copy) → `frontend-engineer` + `motion-engineer` → `quality-guard` → `visual-qa-tester` → `docs-keeper`. Before a release: `performance-optimizer`, `accessibility-auditor`, `seo-metadata`, then `git-manager`. Each agent file has a `## Skills` section: installed skills plus skills.sh recommendations (install only with owner approval).

`.claude/` is tracked in git (agents, skills, launch.json); only `.claude/settings.local.json` is ignored.

## Skills

- Installed plugins: `ui-ux-pro-max` (synced); `frontend-design:frontend-design` in the desktop app.
- Installed project skills in `.claude/skills/` (tracked in git, copied from GitHub on 2027-01-01 after reading them): `vercel-react-best-practices` (vercel-labs/agent-skills), `emil-design-eng` (emilkowalski/skills), `performance` and `accessibility` (addyosmani/web-quality-skills), `webapp-testing` (anthropics/skills, needs Python Playwright), `commit` (getsentry/skills), `vercel-composition-patterns` (vercel-labs/agent-skills), `architecture-decision-records` (wshobson/agents), and 12 `threejs-*` skills (cloudai-x/threejs-skills: fundamentals, loaders, materials, lighting, textures, geometry, shaders, postprocessing, animation, interaction, performance, asset-pipeline). Each agent's `## Skills` section says which to load.
- `next-best-practices` no longer exists (vercel-labs/next-skills moved it into Next.js bundled docs).
- Still only recommended (not installed): listed per agent in `.claude/agents/*.md`.
- **Do not install**: `taste-skill` (leonxlnx) and `impeccable` (pbakaus).

## History

- 2026-12-13 to 2026-12-24: "After Hours" redesign built on this branch but never committed. Removed on 2027-01-01; a full backup is at `~/portfolio-after-hours-backup-2027-01-01.tar.gz` (changed + new files and `tracked.patch`).
- 2027-01-01: Old portfolio (sections, ui, layout components, framer-motion, react-toastify, lucide-react, react-icons, old fonts and images) removed; 3D journey ported as step A.
- 2027-01-01: Kept ESLint flat config and `lint:fix`/`check` scripts; added 7 sub-agents (architect, performance-optimizer, visual-qa-tester, content-writer, accessibility-auditor, seo-metadata, git-manager) and per-agent skills; installed 6 skill sources (18 skills) into `.claude/skills/`; `.claude/` no longer gitignored (except `settings.local.json`).
