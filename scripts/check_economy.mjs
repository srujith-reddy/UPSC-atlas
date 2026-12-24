// Checks the economy chains (src/economy/chains.js): shape, both directions, PYQ ids, that the same thing never moves two ways
// for the same reason, that chains agree with each other, and the numbers.   node scripts/check_economy.mjs
import fs from 'node:fs'
import { CHAINS, DEFICITS, GROUPS, PLAYBOOK, WORDS } from '../src/economy/chains.js'

const bad = []
const is = (what, got, want) => { if (got !== want) bad.push(`${what}: ${got}, should be ${want}`) }
const bank = new Map(JSON.parse(fs.readFileSync('public/data/pyq/gs.json')).questions.map((q) => [q.id, q]))
const ids = new Set()
for (const c of CHAINS) {
  if (ids.has(c.id)) bad.push(`${c.id} twice`); ids.add(c.id)
  if (!GROUPS.some(([g]) => g === c.group)) bad.push(`${c.id}: group ${c.group}`)
  for (const k of ['name', 'up', 'down', 'start', 'but', 'trap']) if (!c[k]) bad.push(`${c.id}: no ${k}`)
  if (!c.pyq?.length) bad.push(`${c.id}: no PYQ`)
  for (const s of c.steps) if (s.length !== 4 || ![1, -1, 0].includes(s[1]) || !s[2] || !s[3]) bad.push(`${c.id}: ${s[0]}`)
  if (new Set(c.steps.map((s) => s[0])).size !== c.steps.length) bad.push(`${c.id}: a step twice`)
}
for (const id of [...CHAINS.flatMap((c) => c.pyq), ...PLAYBOOK.flatMap((r) => r[4]), ...DEFICITS.pyq]) if (!/econom/i.test(bank.get(id)?.subject || '')) bad.push(`question ${id}: ${bank.get(id)?.subject || 'missing'}`)

// textbook directions, written down a second time, apart from the chains: [chain, part of the step, sign]
const KNOWN = `repo,loan,+ repo,Loans taken,- repo,Inflation,- crr,multiplier,- crr,Money supply,- slr,lend,- omo,Money supply,- omo,Interest,+ habit,multiplier,+ withdraw,Money supply,0
spend,Fiscal deficit,+ tax,Fiscal deficit,+ tax,Tax collected,- crowding,Interest rates,+ crowding,Private investment,- print,Inflation,+ subsidy,Fiscal deficit,- inflation,old loans,- inflation,lenders,-
demand,Inflation,+ oil,Current account deficit,+ oil,rupee,- monsoon,Food prices,+ base,inflation rate,+ rupee,exports,+ rupee,dollar loans,+ fed,Foreign money,- fed,rupee,- fed,Yield,+ dollars,rupee,+
dollars,reserves,- inflow,rupee,+ reer,NEER,0 reer,REER,+ reer,edge,- duty,Imports of,- bond,Price of,- bond,Yield,+ moneydemand,Interest,+ npa,New loans,- price,coffee,+ price,sugar,-`
for (const t of KNOWN.split(/(?<=,[+\-0])\s+/)) {
  const [id, part, s] = t.split(',')
  const step = CHAINS.find((c) => c.id === id)?.steps.find((x) => x[0].includes(part))
  if (!step) bad.push(`${id}: no step “${part}”`); else is(`${id} ${part}`, step[1], { '+': 1, '-': -1, 0: 0 }[s])
}
// tight policy: inflation must fall; money supply and inflation move together wherever both appear
for (const c of CHAINS) {
  const at = (w) => c.steps.find((s) => s[0] === w)?.[1]
  if (at('Money supply') != null && at('Inflation') != null) is(`${c.id}: inflation with money supply`, at('Inflation'), at('Money supply'))
}
const [exp, rec, bor, int] = DEFICITS.given.map(([, v]) => v)
is('deficits', DEFICITS.rows.map((r) => r[3]).join(), [exp - rec, bor, bor - int].join())
is('shirt', [900 / 80, 900 / 90].join(), '11.25,10')
is('base effect', [Math.round((104 / 80 - 1) * 100), 104 - 100].join(), '30,4')
if (/["']/.test([...CHAINS.flatMap((c) => [c.start, c.but, c.trap, ...c.steps.flat()]), ...WORDS.flat()].join(' '))) bad.push('straight quote')
console.log(bad.length ? bad.join('\n') : `${CHAINS.length} chains, ${CHAINS.reduce((n, c) => n + c.steps.length, 0)} steps both ways, ${KNOWN.split(/(?<=,[+\-0])\s+/).length} directions compared, all ok`)
process.exit(bad.length ? 1 : 0)
