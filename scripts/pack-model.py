import json
import struct
import sys
from array import array

COMPONENT = {5120: ("b", 1), 5121: ("B", 1), 5122: ("h", 2), 5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
NORM_MAX = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}


def read_glb(path):
    data = open(path, "rb").read()
    magic, _, length = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67:
        raise SystemExit("not a GLB file")
    offset = 12
    gltf, binary = None, b""
    while offset < length:
        chunk_length, chunk_type = struct.unpack_from("<II", data, offset)
        chunk = data[offset + 8 : offset + 8 + chunk_length]
        if chunk_type == 0x4E4F534A:
            gltf = json.loads(chunk.decode("utf-8"))
        elif chunk_type == 0x004E4942:
            binary = chunk
        offset += 8 + chunk_length
    return gltf, binary


def accessor_values(gltf, binary, index):
    acc = gltf["accessors"][index]
    code, size = COMPONENT[acc["componentType"]]
    width = WIDTH[acc["type"]]
    view = gltf["bufferViews"][acc["bufferView"]]
    start = view.get("byteOffset", 0) + acc.get("byteOffset", 0)
    stride = view.get("byteStride", 0) or size * width
    count = acc["count"]
    out = []
    if stride == size * width:
        values = array(code)
        values.frombytes(binary[start : start + count * stride])
        if sys.byteorder != "little":
            values.byteswap()
        out = list(values)
    else:
        fmt = "<" + code * width
        for i in range(count):
            out.extend(struct.unpack_from(fmt, binary, start + i * stride))
    if acc.get("normalized") and acc["componentType"] in NORM_MAX:
        top = NORM_MAX[acc["componentType"]]
        out = [max(-1.0, v / top) for v in out]
    return out, width, count


def pad4(buf):
    while len(buf) % 4:
        buf.append(0)


def clamp(v, lo, hi):
    return lo if v < lo else hi if v > hi else v


def pack(gltf, binary):
    body = bytearray()
    meshes, nodes = [], []
    mats = []
    for m in gltf.get("materials", []):
        pbr = m.get("pbrMetallicRoughness", {})
        mats.append(
            {
                "c": pbr.get("baseColorFactor", [1, 1, 1, 1]),
                "r": pbr.get("roughnessFactor", 1),
                "mt": pbr.get("metallicFactor", 0) if "metallicFactor" in pbr else 0,
                "e": m.get("emissiveFactor") if any(m.get("emissiveFactor", [0, 0, 0])) else None,
                "b": m.get("alphaMode") == "BLEND",
            }
        )
    if not mats:
        mats.append({"c": [1, 1, 1, 1], "r": 1, "mt": 0, "e": None, "b": False})

    def add_primitive(name, prim):
        attrs = prim["attributes"]
        pos, _, count = accessor_values(gltf, binary, attrs["POSITION"])
        lo = [min(pos[k::3]) for k in range(3)]
        hi = [max(pos[k::3]) for k in range(3)]
        c = [(lo[k] + hi[k]) / 2 for k in range(3)]
        s = [max((hi[k] - lo[k]) / 2, 1e-8) for k in range(3)]
        entry = {"n": name, "m": prim.get("material", 0), "v": count, "c": c, "s": s}
        q = array("h", (int(round(clamp((pos[i] - c[i % 3]) / s[i % 3], -1, 1) * 32767)) for i in range(count * 3)))
        entry["p"] = len(body)
        body.extend(q.tobytes())
        pad4(body)
        if "NORMAL" in attrs:
            nor, _, _ = accessor_values(gltf, binary, attrs["NORMAL"])
            n8 = array("b", (int(round(clamp(v, -1, 1) * 127)) for v in nor))
            entry["no"] = len(body)
            body.extend(n8.tobytes())
            pad4(body)
        if "COLOR_0" in attrs:
            col, width, _ = accessor_values(gltf, binary, attrs["COLOR_0"])
            rgb = array("B")
            for i in range(count):
                for k in range(3):
                    rgb.append(int(round(clamp(col[i * width + k], 0, 1) * 255)))
            entry["co"] = len(body)
            body.extend(rgb.tobytes())
            pad4(body)
        if "indices" in prim:
            idx, _, icount = accessor_values(gltf, binary, prim["indices"])
        else:
            idx, icount = list(range(count)), count
        wide = count > 65535
        entry["i"] = len(body)
        entry["ic"] = icount
        if wide:
            entry["i32"] = True
        body.extend(array("I" if wide else "H", idx).tobytes())
        pad4(body)
        meshes.append(entry)
        return len(meshes) - 1

    mesh_slots = []
    for mesh in gltf.get("meshes", []):
        mesh_slots.append([add_primitive(mesh.get("name", ""), p) for p in mesh["primitives"]])

    for node in gltf.get("nodes", []):
        out = {"name": node.get("name", "")}
        for key in ("translation", "rotation", "scale"):
            if key in node:
                out[key] = node[key]
        out["children"] = list(node.get("children", []))
        nodes.append(out)

    for i, node in enumerate(gltf.get("nodes", [])):
        if "mesh" not in node:
            continue
        slots = mesh_slots[node["mesh"]]
        nodes[i]["mesh"] = slots[0]
        for extra in slots[1:]:
            nodes.append({"name": nodes[i]["name"] + "_part", "mesh": extra, "children": []})
            nodes[i]["children"].append(len(nodes) - 1)

    scene = gltf.get("scenes", [{}])[gltf.get("scene", 0)]
    roots = scene.get("nodes", [])
    header = {"meshes": meshes, "mats": mats, "nodes": nodes, "roots": roots}
    head = json.dumps(header, separators=(",", ":")).encode("utf-8")
    while (4 + len(head)) % 4:
        head += b" "
    return struct.pack("<I", len(head)) + head + bytes(body)


def main():
    if len(sys.argv) != 3:
        raise SystemExit("usage: python3 scripts/pack-model.py input.glb output.bin")
    gltf, binary = read_glb(sys.argv[1])
    out = pack(gltf, binary)
    open(sys.argv[2], "wb").write(out)
    print(f"{sys.argv[2]}: {len(out)} bytes")


if __name__ == "__main__":
    main()
