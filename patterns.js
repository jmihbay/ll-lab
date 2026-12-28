import data from "./data.js";
export function classify(s) {
  const [a, b, c, d, e, f] = s;
  const lights = +(a === c) + (d === f);
  const bars = +(a === b || b === c) + (d === e || e === f);
  if ((a === b && b === c) || (d === e && e === f)) return 0;
  if (lights === 2) return 1;
  if (lights) return bars ? 2 : 3;
  if (bars === 2) return 4;
  if (bars) return a === b || e === f ? 5 : 6;
  return a === f ? 7 : 8;
}
export const cases = [];
for (const [name, { ring, alg }] of Object.entries(data)) {
  const keys = new Set();
  for (let i = 0; i < 4; i++) {
    const r = (ring + ring).slice(i * 3, i * 3 + 12),
      s = r.slice(0, 6);
    const key = [...s].map((x) => (x - s[0] + 4) % 4).join("");
    if (keys.has(key)) continue;
    keys.add(key);
    cases.push({
      name,
      r,
      s,
      key,
      alg,
      group: classify(s),
      auf: ["—", "U'", "U2", "U"][i],
    });
  }
}

// Find a short set of color relations separating this answer within its lesson.
export function clue(c) {
  const labels = ["Л1", "Л2", "Л3", "П1", "П2", "П3"];
  let rivals = cases.filter((x) => x.group === c.group && x.name !== c.name);
  const facts = [];
  for (let i = 0; i < 6; i++)
    for (let j = i + 1; j < 6; j++) {
      const diff = (x) => (x.s[j] - x.s[i] + 4) % 4;
      const d = diff(c);
      facts.push({
        test: (x) => diff(x) === d,
        text: labels[i] + " " + ["=", "→", "↔", "←"][d] + " " + labels[j],
        cost: d % 2,
      });
    }
  facts.sort((a, b) => a.cost - b.cost);
  const out = [];
  while (rivals.length) {
    const best = facts
      .map((f) => ({ ...f, left: rivals.filter(f.test) }))
      .sort((a, b) => a.left.length - b.left.length)[0];
    if (best.left.length === rivals.length) throw Error(c.key);
    rivals = best.left;
    out.push(best.text);
  }
  return out.join(" · ");
}
