import assert from "node:assert/strict";
import { cases, clue, classify } from "./patterns.js";
assert.equal(new Set(cases.map((x) => x.key)).size, 71);
assert.equal(new Set(cases.map((x) => x.name)).size, 21);
assert.deepEqual(
  Array.from(
    { length: 9 },
    (_, i) => cases.filter((x) => x.group === i).length,
  ),
  [10, 7, 8, 10, 10, 10, 6, 6, 4],
);
for (const c of cases) {
  assert(clue(c));
  assert.equal(classify(c.key), c.group);
  assert.equal(classify([...c.s].reverse().join("")), c.group);
}
import { guide, mirror } from "./mirrors.js";
assert.equal(cases.filter(guide).length, 50);
for (const c of cases.filter(guide)) {
  const other = mirror(c),
    h = guide(c),
    k = guide(other);
  assert.equal(mirror(other), c);
  assert.equal(c.group, other.group);
  assert.equal(h.prompt, k.prompt);
  assert.notEqual(h.side, k.side);
  assert.deepEqual(h.pair.split(" ").sort(), [c.name, other.name].sort());
  assert(h.ids.every((i) => i >= 0 && i < 6));
}
