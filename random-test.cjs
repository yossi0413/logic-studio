const assert=require('node:assert/strict');
const {LogicGraph}=require('./logic.js');
const {parseFormula,assessGame}=require('./game-engine.js');
const {generateProblem,problemFromCode,dependsOnAll}=require('./problem-generator.js');
function graphFor(problem){const g=new LogicGraph(),ids={};g.gameTask=problem.id;for(const label of problem.inputs)ids[label]=g.add('INPUT',{label,value:false}).id;const output=g.add('OUTPUT'),memo=new Map();function visit(t){if(t.type==='INPUT')return ids[t.label];const key=JSON.stringify(t);if(memo.has(key))return memo.get(key);const n=g.add(t.type,{x:200,y:100});memo.set(key,n.id);t.args.forEach((a,i)=>g.connect(visit(a),n.id,i));return n.id;}g.connect(visit(parseFormula(problem.solution)),output.id,0);return g;}
let tested=0;const distinct={};
for(const kind of ['syntax','table','equiv'])for(const difficulty of ['easy','medium','hard'])for(let seed=0;seed<100;seed++){
 const p=generateProblem(kind,difficulty,seed),g=graphFor(p);assert.equal(assessGame(g,p).ok,true,p.id);assert.deepEqual(problemFromCode(p.id),p);assert.equal(LogicGraph.import(JSON.parse(JSON.stringify(g.export()))).gameTask,p.id);
 if(kind==='table'){assert.ok(dependsOnAll(p.table,p.inputs));const key=kind+'-'+difficulty;(distinct[key]??=new Set()).add(p.table.join(''));}
 if(kind==='equiv')assert.ok(g.nodes.filter(n=>!['INPUT','OUTPUT'].includes(n.type)).every(n=>p.allowed.includes(n.type)));
 tested++;
}
for(const seed of [4294967295,1234567890])for(const kind of ['syntax','table','equiv']){const p=generateProblem(kind,'hard',seed);assert.equal(assessGame(graphFor(p),p).ok,true);assert.deepEqual(problemFromCode(p.id),p);}
for(const code of ['random-v1-table-hard-4294967296','random-v1-table-hard--1','random-v1-table-hard-01','bad-code'])assert.equal(problemFromCode(code),null);
assert.throws(()=>generateProblem('bad','easy',1));
console.log('PASS: '+tested+'生成問題の参照解・使用ゲート制限・全入力依存・同じコードでの再生成・JSON往復、上限シード、無効コード拒否');
console.log('Truth-table diversity among 100 seeds:',Object.fromEntries(Object.entries(distinct).map(([k,v])=>[k,v.size])));
