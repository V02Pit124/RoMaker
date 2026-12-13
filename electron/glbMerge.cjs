// Joins a model's separate parts into one GLB, each part placed at its hinge. Packs such as the Folk pull-up bars
// ship a base plus moving parts (a bar, a chime, a spinning beacon) whose pivots live in a data file; the library
// wants one whole model to show and to send to Studio. Pure data: no textures are re-encoded, nothing is run.
const MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;

const pad4 = (n) => (4 - (n % 4)) % 4;

function readGlb(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 20 || buf.readUInt32LE(0) !== MAGIC) throw new Error("Not a GLB file.");
  let offset = 12;
  let json = null;
  let bin = Buffer.alloc(0);
  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32LE(offset);
    const type = buf.readUInt32LE(offset + 4);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === JSON_CHUNK) json = JSON.parse(data.toString("utf8"));
    else if (type === BIN_CHUNK) bin = Buffer.from(data);
    offset += 8 + length;
  }
  if (!json) throw new Error("GLB file has no JSON chunk.");
  return { json, bin };
}

function writeGlb(json, bin = Buffer.alloc(0)) {
  const text = Buffer.from(JSON.stringify(json), "utf8");
  const jsonChunk = Buffer.concat([text, Buffer.alloc(pad4(text.length), 0x20)]);
  const binChunk = Buffer.concat([bin, Buffer.alloc(pad4(bin.length), 0)]);
  const header = Buffer.alloc(12);
  const chunkHeader = (len, type) => {
    const h = Buffer.alloc(8);
    h.writeUInt32LE(len, 0);
    h.writeUInt32LE(type, 4);
    return h;
  };
  const parts = [header, chunkHeader(jsonChunk.length, JSON_CHUNK), jsonChunk];
  if (binChunk.length) parts.push(chunkHeader(binChunk.length, BIN_CHUNK), binChunk);
  const out = Buffer.concat(parts);
  header.writeUInt32LE(MAGIC, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(out.length, 8);
  out.set(header, 0);
  return out;
}

// Every `{ index }` inside an object whose key ends in "Texture" points at a texture (baseColorTexture,
// normalTexture, KHR extensions' specularTexture …).
function shiftTextureRefs(value, off) {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    if (child && typeof child === "object") {
      if (/Texture$/.test(key) && Number.isInteger(child.index)) child.index += off;
      shiftTextureRefs(child, off);
    }
  }
}

const LISTS = ["accessors", "bufferViews", "meshes", "materials", "textures", "images", "samplers", "nodes"];

// base: GLB buffer. parts: [{ glb, name, translation: [x, y, z], rotation?: [x, y, z, w] }].
function mergeGlbs(baseGlb, parts = []) {
  const { json: out, bin: baseBin } = readGlb(baseGlb);
  for (const key of LISTS) out[key] = out[key] || [];
  if ((out.buffers || []).length > 1) throw new Error("Only single-buffer GLB files can be merged.");
  out.scenes = out.scenes && out.scenes.length ? out.scenes : [{ nodes: [] }];
  const scene = out.scenes[out.scene || 0];
  const bins = [baseBin];
  let binLength = baseBin.length;

  for (const part of parts) {
    const { json: p, bin } = readGlb(part.glb);
    if ((p.buffers || []).length > 1) throw new Error(`${part.name}: only single-buffer GLB files can be merged.`);
    const off = Object.fromEntries(LISTS.map((k) => [k, out[k].length]));
    const gap = pad4(binLength);
    if (gap) bins.push(Buffer.alloc(gap));
    const binOffset = binLength + gap;
    bins.push(bin);
    binLength = binOffset + bin.length;

    for (const v of p.bufferViews || []) out.bufferViews.push({ ...v, buffer: 0, byteOffset: (v.byteOffset || 0) + binOffset });
    for (const a of p.accessors || []) {
      const acc = { ...a };
      if (Number.isInteger(acc.bufferView)) acc.bufferView += off.bufferViews;
      if (acc.sparse) {
        acc.sparse = JSON.parse(JSON.stringify(acc.sparse));
        acc.sparse.indices.bufferView += off.bufferViews;
        acc.sparse.values.bufferView += off.bufferViews;
      }
      out.accessors.push(acc);
    }
    for (const img of p.images || []) out.images.push(Number.isInteger(img.bufferView) ? { ...img, bufferView: img.bufferView + off.bufferViews } : { ...img });
    for (const s of p.samplers || []) out.samplers.push({ ...s });
    for (const t of p.textures || []) {
      const tex = JSON.parse(JSON.stringify(t));
      if (Number.isInteger(tex.source)) tex.source += off.images;
      if (Number.isInteger(tex.sampler)) tex.sampler += off.samplers;
      out.textures.push(tex);
    }
    for (const m of p.materials || []) {
      const mat = JSON.parse(JSON.stringify(m));
      shiftTextureRefs(mat, off.textures);
      out.materials.push(mat);
    }
    for (const m of p.meshes || []) {
      const mesh = JSON.parse(JSON.stringify(m));
      for (const prim of mesh.primitives || []) {
        for (const k of Object.keys(prim.attributes || {})) prim.attributes[k] += off.accessors;
        if (Number.isInteger(prim.indices)) prim.indices += off.accessors;
        if (Number.isInteger(prim.material)) prim.material += off.materials;
        for (const target of prim.targets || []) for (const k of Object.keys(target)) target[k] += off.accessors;
      }
      out.meshes.push(mesh);
    }
    for (const n of p.nodes || []) {
      const node = JSON.parse(JSON.stringify(n));
      if (Number.isInteger(node.mesh)) node.mesh += off.meshes;
      if (node.children) node.children = node.children.map((c) => c + off.nodes);
      delete node.skin;
      delete node.camera;
      out.nodes.push(node);
    }
    const partScene = (p.scenes || [])[p.scene || 0];
    const roots = partScene ? partScene.nodes : (p.nodes || []).map((_, i) => i);
    const holder = { name: part.name, children: roots.map((r) => r + off.nodes) };
    if (part.translation) holder.translation = part.translation.map(Number);
    if (part.rotation) holder.rotation = part.rotation.map(Number);
    out.nodes.push(holder);
    scene.nodes = [...(scene.nodes || []), out.nodes.length - 1];
    out.extensionsUsed = [...new Set([...(out.extensionsUsed || []), ...(p.extensionsUsed || [])])];
    if (p.extensionsRequired) out.extensionsRequired = [...new Set([...(out.extensionsRequired || []), ...p.extensionsRequired])];
  }

  // Animations and skins of the parts are left out: the hinges carry the motion in the pack's own data.
  const bin = Buffer.concat(bins);
  out.buffers = [{ byteLength: bin.length }];
  for (const key of LISTS) if (!out[key].length) delete out[key];
  return writeGlb(out, bin);
}

module.exports = { readGlb, writeGlb, mergeGlbs };
