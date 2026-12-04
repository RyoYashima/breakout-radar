import fs from 'fs'
const mean = a => a.reduce((x, y) => x + y, 0) / a.length
for (const f of fs.readdirSync('/input')) {
  const { games } = JSON.parse(fs.readFileSync('/input/' + f))
  const week = games.map(g => mean(g.daily_visits.slice(-7)) / (mean(g.daily_visits.slice(0, 7)) || 1))
    .sort((a, b) => a - b)[games.length >> 1]
  fs.writeFileSync('/output/' + f.replace(/in$/, 'out'), JSON.stringify(games.map(g => {
    const days = g.daily_visits.slice(-g.days_since_release)
    const n = days.length, k = n >> 1
    const y = days.map(v => Math.log(v + 1))
    const rise = k && (mean(y.slice(-k)) - mean(y.slice(0, k))) / (n - k) * n / (n + 2)
    const level = mean(y.slice(-3))
    const need = Math.log(1e5 - g.visits)
    return [g.visits < 25e3 && (n < 8 ?
      6.4 + 5 * rise + .4 * Math.log((g.favorites + 1) / (g.visits + 1)) + .9 * level - 1.1 * need :
      rise > .03 && !days.some((v, i) => v > 3 * days[i - 1] + 20) &&
      4 + 18 * rise + .6 * Math.log(g.avg_session_min) + 1.8 * level - 1.7 * need), g.id]
  }).filter(r => r[0]).sort((a, b) => b[0] - a[0])
    .slice(0, week < .94 ? 0 : week < 1.04 ? 3 : week < 1.17 ? 5 : 10).map(r => r[1])))
}
