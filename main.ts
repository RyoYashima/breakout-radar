// Ranks the small games most likely to pass 100,000 visits within 30 days.
import fs from 'node:fs';

const median = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1];
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

// Rank weights (fitted on the public practice weeks), for games with 8+ days of history and for younger ones:
// constant, growth, week drift, growth*session, session, favorites, drift/history, 1/history, level, visits needed
const GROWER = [7.48, -0.47, 0.03, 1.05, -0.26, 0.28, 0.03, -0.06, 2.05, -2.02];
const YOUNG = [3.38, 0, 0.29, 0.14, 0.32, 0.31, 0.33, 0.08, 0.99, -1.23];

for (const file of fs.readdirSync('/input')) {
  const { games } = JSON.parse(fs.readFileSync('/input/' + file, 'utf8'));

  // How the whole platform moved: last week's visits over the week before, across established games.
  const drift = median(games.filter((g: any) => g.days_since_release >= 200)
    .map((g: any) => sum(g.daily_visits.slice(7)) / Math.max(1, sum(g.daily_visits.slice(0, 7))))) ?? 1;
  const picks = drift < 0.9 ? 0 : drift < 0.99 ? 3 : drift < 1.1 ? 5 : 10;

  const ranked: [number, string][] = [];
  for (const g of games) {
    if (g.visits >= 25000) continue;
    const days = g.daily_visits.slice(-Math.min(g.days_since_release, 14));
    const n = days.length;

    // Recency-weighted log-linear trend: growth per day and the fitted level today.
    let w = 0, wx = 0, wy = 0, wxx = 0, wxy = 0;
    days.forEach((v: number, i: number) => {
      const k = 0.93 ** (n - 1 - i), y = Math.log(v + 1);
      w += k; wx += k * i; wy += k * y; wxx += k * i * i; wxy += k * i * y;
    });
    const spread = wxx - wx * wx / w;
    const growth = spread ? (wxy - wx * wy / w) / spread : 0;
    const level = wy / w + growth * (n - 1 - wx / w);

    // A one-day leap over the days before it is a spike, not growth.
    const spike = days.some((v: number, i: number) =>
      i && Math.log((v + 3) / (median(days.slice(Math.max(0, i - 5), i)) + 3)) > 1.1);
    if (n > 7 && (spike || growth < 0.05)) continue;

    const known = n / (n + 2), rate = growth * 10 * known, unknown = 1 - known, d = drift * 5;
    const session = Math.log(g.avg_session_min + 1);
    const favor = Math.log((g.favorites + 1) / (g.visits + 20));
    const features = [1, rate, d, rate * session, session, favor, unknown * d, unknown, level, Math.log(1e5 - g.visits)];
    ranked.push([sum((n > 7 ? GROWER : YOUNG).map((c, i) => c * features[i])), g.id]);
  }
  ranked.sort((a, b) => b[0] - a[0]);
  fs.writeFileSync('/output/' + file.replace('.in', '.out'),
    JSON.stringify({ ranked: ranked.slice(0, picks).map((r) => r[1]) }) + '\n');
}
