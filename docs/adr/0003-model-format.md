# 0003. Model format

Date: 2027-01-01
Status: Accepted

## Context
The artifact uses a custom packed binary format for the avatar and head models and raw float buffers for the car. Together they are about 8 MB.

## Decision
Keep the packed format for step A. `scripts/pack-model.py` (Python standard library) regenerates `public/journey/model/head.bin` from the source GLB. The car is stored as `car.bin`. In the improvement phase, move to glTF with meshopt compression loaded by `GLTFLoader` and `MeshoptDecoder` from three.

## Consequences
Until then the 3D payload stays large. Budgets: first-load JS at most 200 KB gzipped, full 3D payload at most 6 MB on desktop and 3 MB on mobile.

## Update 2027-01-01
The avatar moved to glTF: `scripts/optimize-model.mjs` reads the packed file, simplifies each mesh with meshoptimizer (vertex colours and normals weighted, borders locked) and writes `avatar.glb` with `KHR_mesh_quantization` and `EXT_meshopt_compression`. `GLTFLoader` and `MeshoptDecoder` come from three, so no runtime dependency was added. The Start-screen head followed the same way (hair strands kept whole). The car was converted too (`scripts/optimize-car.mjs`: quantized, meshopt, textures embedded, not simplified), so every model is now a GLB.
