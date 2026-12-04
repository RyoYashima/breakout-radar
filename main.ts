import { readdirSync, readFileSync, writeFileSync } from "fs";

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

for (const name of readdirSync("/input")) {
  const games = JSON.parse(readFileSync("/input/" + name)).games;
  const mid = games
    .map((g) => mean(g.daily_visits.slice(7)) / (mean(g.daily_visits.slice(0, 7)) + 1))
    .sort((a, b) => a - b)[games.length >> 1];
  const top = games.filter((g) => {
    if (!g.visits || g.visits >= 25e3) return false;
    const logs = g.daily_visits.slice(-g.days_since_release).map((v) => Math.log(v + 1));
    const n = logs.length;
    const h = n >> 1;
    const growth = h && (mean(logs.slice(-h)) - mean(logs.slice(0, h))) / (n - h) * n / (n + 2);
    const level = mean(logs.slice(-3));
    const need = Math.log(1e5 - g.visits);
    if (n < 8) {
      g.rank = 6.4 + 5 * growth + 0.4 * Math.log(g.favorites / g.visits) + 0.9 * level - 1.1 * need;
      return true;
    }
    g.rank = 4 + 18 * growth + 0.6 * Math.log(g.avg_session_min) + 1.8 * level - 1.7 * need;
    return growth > 0.03 && !logs.some((x, i) => x - logs[i - 1] > 1.3);
  });
  const ids = top.sort((a, b) => b.rank - a.rank).map((g) => g.id);
  writeFileSync("/output/" + name.replace(".in", ".out"), JSON.stringify(ids.slice(0, mid < 0.92 ? 0 : mid < 1 ? 3 : mid < 1.1 ? 5 : 10)));
}
