import { cube3x3x3 } from "cubing/puzzles";
import assert from "node:assert/strict";
const cube = await cube3x3x3.kpuzzle();
const algorithms = `Aa x R' U R' D2 R U' R' D2 R2 x'
Ab x R2 D2 R U R' D2 R U' R x'
E x' R U' R' D R U R' D' R U R' D R U' R' D' x
F R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R
Ga R2 U R' U R' U' R U' R2 D U' R' U R D'
Gb R' U' R U D' R2 U R' U R U' R U' R2 D
Gc R2 U' R U' R U R' U R2 D' U R U' R' D
Gd R U R' U' D R2 U' R U' R' U R' U R2 D'
H M2 U M2 U2 M2 U M2
Ja x R2 F R F' R U2 r' U r U2 x'
Jb R U R' F' R U R' U' R' F R2 U' R' U'
Na R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'
Nb R' U R U' R' F' U' F R U R' F R' F' R U' R
Ra R U' R' U' R U R D R' U' R D' R' U2 R'
Rb R2 F R U R U' R' F' R U2 R' U2 R
T R U R' U' R' F R2 U' R' U' R U R' F'
Ua M2 U M U2 M' U M2
Ub M2 U' M U2 M' U' M2
V R' U R' U' R D' R' D R' U D' R2 U' R2 D R2
Y F R U' R' U' R U R' F' R U R' U' R' F R F'
Z M2 U M2 U M' U2 M2 U2 M' U2`;
let data = {},
  seen = new Set();
for (let line of algorithms.split("\n")) {
  const [name, ...moves] = line.split(" ");
  const alg = moves.join(" ");
  const {
    CORNERS: c,
    EDGES: e,
    CENTERS: z,
  } = cube.algToTransformation(alg).invert().transformationData;
  for (let p of [c, e, z]) {
    assert(
      p.permutation.every((v, i) => i < (p === z ? 0 : 4) || v === i),
      name,
    );
    if (p !== z) assert(!p.orientationDelta.some(Boolean), name);
  }
  let ring = "";
  for (let i = 0; i < 4; i++)
    ring +=
      ((c.permutation[(i + 3) % 4] + 1) % 4) +
      "" +
      e.permutation[i] +
      c.permutation[i];
  data[name] = { ring, alg };
  for (let i = 0; i < 12; i += 3) {
    let s = (ring + ring).slice(i, i + 6);
    seen.add([...s].map((x) => (x - s[0] + 4) % 4).join(""));
  }
}
assert.equal(seen.size, 71);
console.log("export default " + JSON.stringify(data, null, 2));
