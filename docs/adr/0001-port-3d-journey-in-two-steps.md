# 0001. Port the 3D journey in two steps

Date: 2027-01-01
Status: Accepted

## Context
The 3D portfolio was built as a single HTML file on three.js r128. The repo uses Next.js 15 with three 0.170. Moving the code and upgrading three.js at the same time would hide where the look changed.

## Decision
Step A: serve the artifact script almost unchanged as `public/journey/world.js`, with r128 from cdnjs, loaded by the `JourneyStage` client component. The markup is server-rendered by React from `lib/data.ts`, and the script reads scene data from a `journey-data` JSON block.
Step B: port the script to TypeScript on three 0.170 and compare against screenshots from step A.

## Consequences
Step A is untyped, is excluded from ESLint (`public/journey/**`), loads r128 as a global and has no cleanup on unmount. These go away in step B.
