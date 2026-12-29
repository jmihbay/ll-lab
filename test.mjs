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
import orientations from "./oll-data.js";
const patterns = new Set();
for (const [top, ring] of orientations) {
  assert.equal([1, 4, 7, 10].filter((i) => ring[i] === "y").length % 2, 0);
  for (const [i, j] of [
    [6, 0],
    [8, 3],
    [2, 6],
    [0, 9],
  ]) {
    assert.equal(
      [top[i], ring[j], ring[(j + 11) % 12]].filter((x) => x === "y").length,
      1,
    );
  }
  for (const [i, j] of [
    [7, 1],
    [5, 4],
    [1, 7],
    [3, 10],
  ])
    assert.notEqual(top[i], ring[j]);
  let row = ring;
  for (let k = 0; k < 4; k++) {
    patterns.add(row);
    row = row.slice(3) + row.slice(0, 3);
  }
}
assert.equal(patterns.size, 215);

import { baseline, priority } from "./oll-progress.js";
const recent = Array.from({ length: 5 }, () => ({ correct: true, seconds: 1 }));
const target = baseline({ sample: { recent } });
assert.equal(target, 1);
const fast = priority({ recent }, target);
const slow = priority({ recent: [{ correct: true, seconds: 2 }] }, target);
const missed = priority({ recent: [{ correct: false, seconds: 1 }] }, target);
assert(fast < slow && slow < missed);
