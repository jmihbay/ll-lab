const storageKey = "llLab.oll.v1";
export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === "object" && !Array.isArray(saved))
      return saved;
  } catch {}
  return {};
}

export function record(stats, key, correct, seconds) {
  const row = (stats[key] ??= {
    attempts: 0,
    errors: 0,
    seconds: 0,
    recent: [],
  });
  row.attempts++;
  row.errors += Number(!correct);
  row.seconds += seconds;
  row.recent = [...row.recent.slice(-7), { correct, seconds }];
  try {
    localStorage.setItem(storageKey, JSON.stringify(stats));
    return true;
  } catch {
    return false;
  }
}

export function baseline(stats) {
  const times = Object.values(stats)
    .flatMap((row) => row.recent.filter((a) => a.correct).map((a) => a.seconds))
    .sort((a, b) => a - b);
  return times.length < 5
    ? 3
    : Math.max(0.1, times[Math.floor(times.length / 2)]);
}

export function priority(row, target) {
  if (!row) return 2;
  let extra = 0;
  for (const a of row.recent) {
    extra += a.correct ? Math.min(3, Math.max(0, a.seconds / target - 1)) : 5;
  }
  return 1 + extra / row.recent.length;
}

export function choose(views, stats) {
  const target = baseline(stats);
  const weights = views.map((v) => priority(stats[v.key], target) / v.count);
  let ticket = Math.random() * weights.reduce((sum, w) => sum + w, 0);
  return views.find((_, i) => (ticket -= weights[i]) < 0) ?? views.at(-1);
}
