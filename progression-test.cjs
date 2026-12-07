const assert=require('node:assert/strict');
const {LogicGraph}=require('./logic.js'),api=require('./game-engine.js');
const {PROBLEMS}=require('./problems.js'),{CHALLENGE_PROBLEMS}=require('./challenge-problems.js'),{EXTRA_PROBLEMS}=require('./extra-problems.js');
const {problemDifficulty}=require('./difficulty.js');
const {RESEARCH_PROBLEMS,researchProgress,reputationRequired,reputationReward}=require('./progression-core.js');
const problems=[...PROBLEMS,...CHALLENGE_PROBLEMS,...EXTRA_PROBLEMS,...RESEARCH_PROBLEMS];
assert.equal(problems.length,92);assert.equal(new Set(problems.map(p=>p.id)).size,92);
assert.equal(researchProgress({},problems,problemDifficulty).reputation,0);
const completed={'syntax-and-not':1,'table-or':2,'fill-and':3};
assert.equal(researchProgress(completed,problems,problemDifficulty).reputation,60);
assert.equal(researchProgress(JSON.parse(JSON.stringify(completed)),problems,problemDifficulty).level.client,'書庫の司書');
completed['table-xor']=4;completed['discover-nand']=5;completed['discover-nor']=6;
assert.equal(researchProgress(completed,problems,problemDifficulty).unlocked.size,3);
const rep=researchProgress(completed,problems,problemDifficulty).reputation;completed['discover-nand']=99;
assert.equal(researchProgress(completed,problems,problemDifficulty).reputation,rep);
assert.equal(researchProgress({'nand-not':1},problems,problemDifficulty).unlocked.has('NAND'),true);
assert.equal(researchProgress({'random-v1-table-easy-1':1},problems,problemDifficulty).reputation,0);
assert.equal(reputationReward({random:true},()=>3),0);
assert.equal(reputationRequired(RESEARCH_PROBLEMS[0],problemDifficulty),60);
assert.equal(reputationRequired(RESEARCH_PROBLEMS[1],problemDifficulty),120);
for(const p of RESEARCH_PROBLEMS){
 const g=new LogicGraph(),ids={};for(const name of p.inputs)ids[name]=g.add('INPUT',{label:name}).id;
 function add(tree){if(tree.type==='INPUT')return ids[tree.label];const n=g.add(tree.type);tree.args.forEach((arg,i)=>g.connect(add(arg),n.id,i));return n.id;}
 const root=add(api.parseFormula(p.target)),out=g.add('OUTPUT');g.connect(root,out.id,0);
 assert.equal(api.assessGame(g,p).ok,true);assert.ok(g.nodes.every(n=>!['XOR','NAND','NOR'].includes(n.type)));
 g.connect(ids.P,out.id,0);assert.equal(api.assessGame(g,p).ok,false);
}
console.log('PASS: 固定92問、評判の再計算・二重報酬防止・旧実績・ランダム練習、解放条件、NAND・NOR制作の正誤判定');
