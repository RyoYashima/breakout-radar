import fs from 'fs'
const mean = a => a.reduce((x, y) => x + y, 0) / a.length
for (const f of fs.readdirSync('/input')) {
  const { games } = JSON.parse(fs.readFileSync('/input/' + f))
  const week = games.map(g => mean(g.daily_visits.slice(-7)) / (mean(g.daily_visits.slice(0, 7)) + 1))
    .sort((a, b) => a - b)[games.length >> 1]
  fs.writeFileSync('/output/' + f.replace(/in$/, 'out'), JSON.stringify(games.map(g => {
    const y = g.daily_visits.slice(-g.days_since_release).map(v => Math.log(v + 1))
    const n = y.length, k = n >> 1
    const rise = k && (mean(y.slice(-k)) - mean(y.slice(0, k))) / (n - k) * n / (n + 2)
    const level = mean(y.slice(-3))
    return [g.visits < 25e3 && (n < 8 ?
      6.4 + 5 * rise + .4 * Math.log(g.favorites / g.visits) + .9 * level - 1.1 * Math.log(1e5 - g.visits) :
      rise > .03 && !y.some((v, i) => v > y[i - 1] + 1.3) &&
      4 + 18 * rise + .6 * Math.log(g.avg_session_min) + 1.8 * level - 1.7 * Math.log(1e5 - g.visits)), g.id]
  }).filter(r => r[0]).sort((a, b) => b[0] - a[0])
    .slice(0, week < .92 ? 0 : week < 1 ? 3 : week < 1.1 ? 5 : 10).map(r => r[1])))
}
