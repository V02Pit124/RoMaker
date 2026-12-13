// Reads Roblox mesh files in the main process with the same parser the viewer uses
// (src/lib/roblox/mesh.js), including Draco-compressed 7.00 meshes.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

let meshModule = null;
function loadParser() {
  meshModule ||= import(pathToFileURL(path.join(__dirname, "..", "src", "lib", "roblox", "mesh.js")).href);
  return meshModule;
}

// The Draco decoder that ships with three.js, loaded the way Node can.
let dracoPromise = null;
function getDraco() {
  dracoPromise ||= (async () => {
    const dir = path.join(path.dirname(require.resolve("three")), "..", "examples", "jsm", "libs", "draco");
    const file = path.join(dir, "draco_wasm_wrapper.js");
    const js = fs.readFileSync(file, "utf8");
    const factory = new Function("require", "__dirname", "__filename", `${js}\nreturn DracoDecoderModule;`)(require, dir, file);
    return new Promise((resolve) =>
      factory({
        wasmBinary: fs.readFileSync(path.join(dir, "draco_decoder.wasm")),
        onModuleLoaded: resolve,
      }),
    );
  })();
  dracoPromise.catch(() => (dracoPromise = null));
  return dracoPromise;
}

/** True if the bytes start like a Roblox mesh file ("version 4.01" etc.). */
function looksLikeMesh(bytes) {
  return bytes.length >= 12 && /^version \d\.\d\d/.test(Buffer.from(bytes.buffer, bytes.byteOffset, 12).toString("latin1"));
}

/** Size of the mesh's bounding box [x, y, z] in studs (what Studio calls MeshPart.MeshSize). */
async function meshSize(bytes) {
  const { parseMeshAsync, meshBounds } = await loadParser();
  const mesh = await parseMeshAsync(bytes, getDraco);
  if (!mesh.positions?.length) throw new Error("The mesh has no vertices");
  const { min, max } = meshBounds(mesh.positions);
  return [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
}

/** Two mesh sizes agree (Studio reports floats; the file is read as floats too). */
function sameSize(a, b) {
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(a[i] - b[i]) > 1e-3 * Math.max(1, Math.abs(b[i]))) return false;
  }
  return true;
}

module.exports = { looksLikeMesh, meshSize, sameSize };
