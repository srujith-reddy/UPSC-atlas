// Read-only integrity check for the Catalyst IAS early-year archive import.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { questionId, questionPath, PAGE_YEARS } from '../src/pyqLinks.js'
const root = new URL('../public/data/pyq/', import.meta.url)
const read = (name) => JSON.parse(fs.readFileSync(new URL(name, root)))
const {questions} = read('cse-1995-2010.json')
const tags = read('question-tags.json').papers.gs
const catalog = new Set(read('tags.json').papers.gs.flatMap(s => s.topics.flatMap(t => t.microTopics.map(m => m.id))))
const sets = read('sets.json').papers.gs
const setMembership = new Map()
for (const [micro, {sets: groups}] of Object.entries(sets)) for (const ids of groups) for (const id of ids)
  setMembership.set(id, [...(setMembership.get(id) || []), micro])
const keyed = {1990:43,1991:145,1992:149}
assert.equal(PAGE_YEARS.gs[0],1990)
assert.equal(new Set(questions.map(q => q.id)).size,questions.length)
for (const y of [1990,1991,1992]) {
  const qs = questions.filter(q => q.id.startsWith(y+'-archive-')).sort((a,b)=>a.num-b.num)
  assert.equal(qs.length,150)
  assert.deepEqual(qs.map(q=>q.num),Array.from({length:150},(_,i)=>i+1))
  assert.equal(qs.filter(q=>q.answer).length,keyed[y])
  for (const q of qs) {
    assert.ok(q.stem.trim())
    assert.equal(q.options.length,4)
    assert.ok(q.paperUrl.includes('catalystias.org.in') && q.paperUrl.includes('#page='))
    assert.equal(questionId(String(y),'q'+q.num),q.id)
    assert.equal(questionPath(q.id),'/prelims/pyq/'+y+'/q'+q.num)
    assert.ok(catalog.has(tags[q.id]?.microTopicId),q.id)
    if (q.img) assert.ok(fs.existsSync(new URL(q.img,root)),q.id)
    if (q.answer) {
      assert.ok(/^[a-d]$/.test(q.answer) && q.answer_src==='archive' && !q.unscored)
      assert.deepEqual(setMembership.get(q.id),[tags[q.id].microTopicId])
    } else {
      assert.ok(q.unscored && q.answer_note,q.id)
      assert.equal(setMembership.has(q.id),false,q.id)
    }
  }
  console.log(y,qs.length,'questions;',keyed[y],'keyed;',qs.length-keyed[y],'unscored')
}
console.log('Early archive: route, answer, option, image, taxonomy, and set checks pass.')
