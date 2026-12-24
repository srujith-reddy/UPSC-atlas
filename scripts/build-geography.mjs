import {readFileSync,writeFileSync} from 'node:fs'
import {questionPath} from '../src/pyqLinks.js'
const read=name=>JSON.parse(readFileSync('public/data/pyq/'+name+'.json'))
const tags=read('question-tags').papers.gs
const syllabus=read('tags').papers.gs.find(s=>s.id==='gs/geography').topics
const papers=['gs','cse-1995-2010'].flatMap(name=>read(name).questions)
const ids=papers.map(q=>q.id).filter(id=>tags[id]?.subjectId==='gs/geography').sort((a,b)=>b.replace('cse-','').localeCompare(a.replace('cse-','')))
const topics=syllabus.map(({id,label,microTopics})=>({
  slug:id.split('/').pop(),label,
  units:microTopics.map(m=>({name:m.label,ids:ids.filter(q=>tags[q].topicId===id&&tags[q].microTopicId===m.id)})).filter(m=>m.ids.length)
}))
const indexed=new Set(topics.flatMap(t=>t.units.flatMap(m=>m.ids)))
if(indexed.size!==ids.length||ids.some(id=>!indexed.has(id)||!questionPath(id)))throw Error('Missing or invalid geography question')
const quiz=['2024-A-003','2018-A-085'].map(key=>{
  const {id,stem,options,answer}=papers.find(q=>q.id===key)
  return {id,stem,options,answer}
})
writeFileSync('src/geography/topics.json',JSON.stringify({topics,quiz},null,2)+'\n')
console.log(ids.length,topics.map(t=>t.slug),quiz.map(q=>q.answer))
