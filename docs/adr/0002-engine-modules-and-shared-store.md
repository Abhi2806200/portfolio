# 0002. Engine modules and a shared scroll store

Date: 2027-01-01
Status: Accepted

## Context
The artifact script mixes the renderer, camera path, chapter scenes, audio and DOM updates in one file.

## Decision
After step B, the engine lives in `lib/journey/`: `engine.ts` (renderer, loop, resize, dispose), `camera.ts`, `post.ts`, `audio.ts`, `assets.ts`, one module per chapter in `chapters/` exposing `build(ctx)` with `update(frame)` and `dispose()`. A small store in `store.ts` holds progress, chapter, started and sound state. React reads it with `useSyncExternalStore` only for chapter changes; per-frame values go to CSS variables. No new dependency.

## Consequences
The engine holds no copy. `engine.dispose()` must free all GPU resources, listeners, audio and frames.
