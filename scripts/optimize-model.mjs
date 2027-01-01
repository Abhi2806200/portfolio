import { readFile, writeFile } from "node:fs/promises";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

const MODEL_DIR = "public/journey/model/";
const MIN_TRIANGLES = 1000;
const COLOR_WEIGHT = 1;
const NORMAL_WEIGHT = 0.25;

const [name, ratioArg = "0.3", errorArg = "0.01"] = process.argv.slice(2);
if (!name) {
  console.error("Usage: node scripts/optimize-model.mjs <name> [ratio] [error]");
  process.exit(1);
}
const ratio = Number(ratioArg);
const maxError = Number(errorArg);

function readPacked(bytes) {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const headerLength = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength)));
  return { buffer, header, base: 4 + headerLength };
}

function slice(Type, buffer, offset, count) {
  return new Type(buffer.slice(offset, offset + count * Type.BYTES_PER_ELEMENT));
}

function unpackMesh(packed, entry) {
  const { buffer, base } = packed;
  const position = slice(Int16Array, buffer, base + entry.p, entry.v * 3);
  const normal = entry.no == null ? null : slice(Int8Array, buffer, base + entry.no, entry.v * 3);
  const color = entry.co == null ? null : slice(Uint8Array, buffer, base + entry.co, entry.v * 3);
  const indices = Uint32Array.from(
    entry.i32 ? slice(Uint32Array, buffer, base + entry.i, entry.ic) : slice(Uint16Array, buffer, base + entry.i, entry.ic),
  );
  return { position, normal, color, indices };
}

function simplify(mesh) {
  const count = mesh.position.length / 3;
  const triangles = mesh.indices.length / 3;
  if (triangles < MIN_TRIANGLES) return mesh.indices;
  const positions = Float32Array.from(mesh.position, (value) => Math.max(-1, value / 32767));
  const width = (mesh.normal ? 3 : 0) + (mesh.color ? 3 : 0);
  const weights = [];
  if (mesh.normal) weights.push(NORMAL_WEIGHT, NORMAL_WEIGHT, NORMAL_WEIGHT);
  if (mesh.color) weights.push(COLOR_WEIGHT, COLOR_WEIGHT, COLOR_WEIGHT);
  const attributes = new Float32Array(count * Math.max(width, 1));
  for (let v = 0; v < count; v++) {
    let k = v * width;
    if (mesh.normal) for (let j = 0; j < 3; j++) attributes[k++] = Math.max(-1, mesh.normal[v * 3 + j] / 127);
    if (mesh.color) for (let j = 0; j < 3; j++) attributes[k++] = mesh.color[v * 3 + j] / 255;
  }
  const target = Math.floor(triangles * ratio) * 3;
  const [result] = width
    ? MeshoptSimplifier.simplifyWithAttributes(
        mesh.indices,
        positions,
        3,
        attributes,
        width,
        weights,
        null,
        target,
        maxError,
        ["LockBorder"],
      )
    : MeshoptSimplifier.simplify(mesh.indices, positions, 3, target, maxError, ["LockBorder"]);
  return result;
}

function compact(mesh, indices) {
  const [remap, unique] = MeshoptEncoder.reorderMesh(indices, true, true);
  const pick = (source) => {
    if (!source) return null;
    const out = new source.constructor(unique * 3);
    remap.forEach((target, old) => {
      if (target === 0xffffffff) return;
      out.set(source.subarray(old * 3, old * 3 + 3), target * 3);
    });
    return out;
  };
  return {
    position: pick(mesh.position),
    normal: pick(mesh.normal),
    color: pick(mesh.color),
    indices: unique > 65535 ? indices : Uint16Array.from(indices),
  };
}

await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const packed = readPacked(await readFile(`${MODEL_DIR}${name}.bin`));
const { header } = packed;

const document = new Document();
const gltfBuffer = document.createBuffer();
document.createExtension(KHRMeshQuantization).setRequired(true);
document
  .createExtension(EXTMeshoptCompression)
  .setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });

const materials = header.mats.map((entry, index) => {
  const material = document
    .createMaterial(`material_${index}`)
    .setBaseColorFactor(entry.c)
    .setRoughnessFactor(entry.r)
    .setMetallicFactor(entry.mt);
  if (entry.e) material.setEmissiveFactor(entry.e);
  if (entry.b) material.setAlphaMode("BLEND");
  return material;
});

let before = 0;
let after = 0;
const report = [];
const meshes = header.meshes.map((entry, index) => {
  const source = unpackMesh(packed, entry);
  const simplified = compact(source, simplify(source));
  before += source.indices.length / 3;
  after += simplified.indices.length / 3;
  report.push([index, source.indices.length / 3, simplified.indices.length / 3]);
  const accessor = (type, array, normalized) =>
    document.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(gltfBuffer);
  const primitive = document
    .createPrimitive()
    .setMaterial(materials[entry.m])
    .setIndices(accessor("SCALAR", simplified.indices, false))
    .setAttribute("POSITION", accessor("VEC3", simplified.position, true));
  if (simplified.normal) primitive.setAttribute("NORMAL", accessor("VEC3", simplified.normal, true));
  if (simplified.color) primitive.setAttribute("COLOR_0", accessor("VEC3", simplified.color, true));
  const mesh = document.createMesh(`mesh_${index}`).addPrimitive(primitive);
  return document.createNode(`mesh_${index}`).setMesh(mesh).setTranslation(entry.c).setScale(entry.s);
});

const buildNode = (index) => {
  const entry = header.nodes[index];
  const node = document.createNode(entry.name ?? "");
  if (entry.translation) node.setTranslation(entry.translation);
  if (entry.rotation) node.setRotation(entry.rotation);
  if (entry.scale) node.setScale(entry.scale);
  if (typeof entry.mesh === "number") node.addChild(meshes[entry.mesh]);
  (entry.children ?? []).forEach((child) => node.addChild(buildNode(child)));
  return node;
};
const scene = document.createScene(name);
header.roots.forEach((index) => scene.addChild(buildNode(index)));
document.getRoot().setDefaultScene(scene);

const io = new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
if (process.env.VERBOSE) console.table(report.map(([mesh, from, to]) => ({ mesh, from, to })));
const glb = await io.writeBinary(document);
await writeFile(`${MODEL_DIR}${name}.glb`, glb);
console.log(
  `${name}: ${before} -> ${after} triangles (${((after / before) * 100).toFixed(1)}%), ${(glb.byteLength / 1024).toFixed(0)} KB`,
);
