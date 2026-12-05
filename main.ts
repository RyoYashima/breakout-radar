import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const avg = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
for (const name of readdirSync('/input')) {
  const { games } = JSON.parse(readFileSync('/input/' + name));
  const r = games.map(x => avg(x.daily_visits.slice(7)) / (avg(x.daily_visits.slice(0, 7)) + 1))
    .sort((a, b) => a - b)[games.length >> 1];
  const out = games.flatMap(x => {
    if (!x.visits || x.visits >= 25e3) return [];
    const xs = x.daily_visits.slice(-x.days_since_release).map(y => Math.log(y + 1));
    const n = xs.length;
    const h = n >> 1;
    const gain = h && (avg(xs.slice(-h)) - avg(xs.slice(0, h))) / (n - h) * n / (n + 2);
    const end = avg(xs.slice(-3));
    const dist = Math.log(1e5 - x.visits);
    if (n < 8) return [[6.4 + 5 * gain + .4 * Math.log(x.favorites / x.visits) + .9 * end - 1.1 * dist, x.id]];
    if (!(gain > .03) || xs.some((a, i) => a - xs[i - 1] > 1.3)) return [];
    return [[4 + 18 * gain + .6 * Math.log(x.avg_session_min) + 1.8 * end - 1.7 * dist, x.id]];
  }).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, r < .92 ? 0 : r < 1 ? 3 : r < 1.1 ? 5 : 10);
  writeFileSync('/output/' + name.replace('.in', '.out'), JSON.stringify(out));
}
