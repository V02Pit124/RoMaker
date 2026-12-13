// Run: node --test electron/glbMerge.test.cjs
const { it } = require("node:test");
const assert = require("node:assert/strict");
const { readGlb, writeGlb, mergeGlbs } = require("./glbMerge.cjs");

// A one-triangle model with a material that uses an embedded image, the way Blender exports the pack's parts.
function tinyGlb(name, extra = {}) {
  const pos = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const idx = new Uint16Array([0, 1, 2, 0]); // padded to 4 bytes
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
  const bin = Buffer.concat([Buffer.from(pos.buffer), Buffer.from(idx.buffer), png]);
  const json = {
    asset: { version: "2.0" },
    extensionsUsed: extra.ext || [],
    scene: 0,
    scenes: [{ name: "S", nodes: [0] }],
    nodes: [{ name, mesh: 0 }],
    meshes: [{ name, primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    materials: [{ name: `${name}Mat`, pbrMetallicRoughness: { baseColorTexture: { index: 0 } }, extensions: { KHR_materials_specular: { specularTexture: { index: 0 } } } }],
    textures: [{ source: 0, sampler: 0 }],
    samplers: [{}],
    images: [{ bufferView: 2, mimeType: "image/png" }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [1, 1, 0] },
      { bufferView: 1, componentType: 5123, count: 3, type: "SCALAR" },
    ],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: 36 },
      { buffer: 0, byteOffset: 36, byteLength: 6 },
      { buffer: 0, byteOffset: 44, byteLength: png.length },
    ],
    buffers: [{ byteLength: bin.length }],
  };
  return writeGlb(json, bin);
}

it("readGlb gives back what writeGlb wrote, padded to 4 bytes", () => {
  const glb = tinyGlb("Base");
  assert.equal(glb.readUInt32LE(0), 0x46546c67); // "glTF"
  assert.equal(glb.length % 4, 0);
  const { json, bin } = readGlb(glb);
  assert.equal(json.nodes[0].name, "Base");
  assert.equal(new Float32Array(bin.buffer, bin.byteOffset, 9)[3], 1);
});

it("mergeGlbs puts each part at its hinge and keeps every reference pointing at the right thing", () => {
  const merged = readGlb(mergeGlbs(tinyGlb("Base"), [
    { glb: tinyGlb("Bar"), name: "Bar", translation: [0, 8.4, 0] },
    { glb: tinyGlb("Chime", { ext: ["KHR_materials_specular"] }), name: "Chime", translation: [0, 17.4, 1.2] },
  ]));
  const j = merged.json;
  assert.equal(j.meshes.length, 3);
  assert.equal(j.accessors.length, 6);
  assert.equal(j.images.length, 3);
  assert.deepEqual(j.extensionsUsed, ["KHR_materials_specular"]);
  // The scene holds the base and one holder node per part, placed at the hinge.
  const roots = j.scenes[0].nodes.map((n) => j.nodes[n]);
  assert.deepEqual(roots.map((n) => n.name), ["Base", "Bar", "Chime"]);
  assert.deepEqual(roots[2].translation, [0, 17.4, 1.2]);
  const chimeNode = j.nodes[roots[2].children[0]];
  const prim = j.meshes[chimeNode.mesh].primitives[0];
  assert.equal(prim.attributes.POSITION, 4);
  assert.equal(prim.indices, 5);
  assert.equal(prim.material, 2);
  assert.equal(j.materials[2].pbrMetallicRoughness.baseColorTexture.index, 2);
  assert.equal(j.materials[2].extensions.KHR_materials_specular.specularTexture.index, 2);
  assert.equal(j.textures[2].source, 2);
  assert.equal(j.textures[2].sampler, 2);
  assert.equal(j.images[2].bufferView, 8);
  // One buffer, every view inside it and 4-byte aligned, the chime's data copied intact.
  assert.equal(j.buffers.length, 1);
  assert.equal(j.buffers[0].byteLength, merged.bin.length);
  for (const v of j.bufferViews) {
    assert.equal(v.buffer, 0);
    assert.equal(v.byteOffset % 4, 0);
    assert.ok(v.byteOffset + v.byteLength <= merged.bin.length);
  }
  const posView = j.bufferViews[j.accessors[4].bufferView];
  assert.equal(merged.bin.readFloatLE(posView.byteOffset + 12), 1);
});

it("readGlb refuses a file that is not a GLB", () => {
  assert.throws(() => readGlb(Buffer.from("not a glb at all")), /GLB/);
});
