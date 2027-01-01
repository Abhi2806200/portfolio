import { readFile, writeFile } from "node:fs/promises";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { MeshoptEncoder } from "meshoptimizer";

const MODEL_DIR = "public/journey/model/";
const VERTICES = 18830;
const INDICES = 57162;
const BASE_COLOR = [0.78, 0.78, 0.78, 1];

function bounds(values) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < values.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      min[j] = Math.min(min[j], values[i + j]);
      max[j] = Math.max(max[j], values[i + j]);
    }
  }
  return { min, max };
}

function quantizePositions(positions) {
  const { min, max } = bounds(positions);
  const center = min.map((value, j) => (value + max[j]) / 2);
  const half = Math.max(...max.map((value, j) => (value - min[j]) / 2));
  const out = new Int16Array(positions.length);
  for (let i = 0; i < positions.length; i++) {
    out[i] = Math.round(((positions[i] - center[i % 3]) / half) * 32767);
  }
  return { array: out, center, half };
}

function quantizeNormals(normals) {
  return Int8Array.from(normals, (value) => Math.round(Math.max(-1, Math.min(1, value)) * 127));
}

function quantizeUvs(uvs) {
  return Uint16Array.from(uvs, (value) => Math.round(Math.max(0, Math.min(1, value)) * 65535));
}

await MeshoptEncoder.ready;
const bytes = await readFile(`${MODEL_DIR}car.bin`);
const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
const positions = new Float32Array(buffer, 0, VERTICES * 3);
const normals = new Float32Array(buffer, VERTICES * 12, VERTICES * 3);
const uvs = new Float32Array(buffer, VERTICES * 24, VERTICES * 2);
const indices = Uint32Array.from(new Uint32Array(buffer, VERTICES * 32, INDICES));

const [remap, unique] = MeshoptEncoder.reorderMesh(indices, true, true);
const reorder = (source, width) => {
  const out = new Float32Array(unique * width);
  remap.forEach((target, old) => {
    if (target === 0xffffffff) return;
    out.set(source.subarray(old * width, old * width + width), target * width);
  });
  return out;
};
const position = quantizePositions(reorder(positions, 3));

const document = new Document();
const gltfBuffer = document.createBuffer();
document.createExtension(KHRMeshQuantization).setRequired(true);
document
  .createExtension(EXTMeshoptCompression)
  .setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });

const texture = async (file, name) =>
  document
    .createTexture(name)
    .setImage(new Uint8Array(await readFile(`${MODEL_DIR}${file}`)))
    .setMimeType("image/jpeg");
const [diffuse, orm, normal] = await Promise.all([
  texture("c-d.jpg", "diffuse"),
  texture("c-orm.jpg", "orm"),
  texture("c-n.jpg", "normal"),
]);
const material = document
  .createMaterial("car")
  .setBaseColorFactor(BASE_COLOR)
  .setBaseColorTexture(diffuse)
  .setMetallicRoughnessTexture(orm)
  .setOcclusionTexture(orm)
  .setNormalTexture(normal)
  .setMetallicFactor(0)
  .setRoughnessFactor(1);

const accessor = (type, array, normalized) =>
  document.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(gltfBuffer);
const primitive = document
  .createPrimitive()
  .setMaterial(material)
  .setIndices(accessor("SCALAR", Uint16Array.from(indices), false))
  .setAttribute("POSITION", accessor("VEC3", position.array, true))
  .setAttribute("NORMAL", accessor("VEC3", quantizeNormals(reorder(normals, 3)), true))
  .setAttribute("TEXCOORD_0", accessor("VEC2", quantizeUvs(reorder(uvs, 2)), true));
const mesh = document.createMesh("car").addPrimitive(primitive);
const node = document
  .createNode("car")
  .setMesh(mesh)
  .setTranslation(position.center)
  .setScale([position.half, position.half, position.half]);
const scene = document.createScene("car").addChild(node);
document.getRoot().setDefaultScene(scene);

const io = new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const glb = await io.writeBinary(document);
await writeFile(`${MODEL_DIR}car.glb`, glb);
console.log(`car: ${INDICES / 3} triangles, ${unique} vertices, ${(glb.byteLength / 1024).toFixed(0)} KB`);
