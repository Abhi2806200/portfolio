# 0003. Model format

Date: 2027-01-01
Status: Accepted

## Context
The artifact uses a custom packed binary format for the avatar and head models and raw float buffers for the car. Together they are about 8 MB.

## Decision
Keep the packed format for step A. `scripts/pack-model.py` (Python standard library) regenerates `public/journey/model/head.bin` from the source GLB. The car is stored as `car.bin`. In the improvement phase, move to glTF with meshopt compression loaded by `GLTFLoader` and `MeshoptDecoder` from three.

## Consequences
Until then the 3D payload stays large. Budgets: first-load JS at most 200 KB gzipped, full 3D payload at most 6 MB on desktop and 3 MB on mobile.
