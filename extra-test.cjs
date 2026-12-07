const assert=require('node:assert/strict');
const {LogicGraph,GATES}=require('./logic.js');
const api=require('./game-engine.js');
const {EXTRA_PROBLEMS}=require('./extra-problems.js');
const {CHALLENGE_PROBLEMS}=require('./challenge-problems.js');
const {PROBLEMS}=require('./problems.js');
const {problemDifficulty,difficultyText}=require('./difficulty.js');
const {createChallengeGraph,hunterCondition}=require('./challenge-engine.js');
function build(p){const g=new LogicGraph(),ids={},memo=new Map();p.inputs.forEach(label=>ids[label]=g.add('INPUT',{label,value:false}).id);const out=g.add('OUTPUT');function add(t){if(t.type==='INPUT')return ids[t.label];const key=JSON.stringify(t);if(memo.has(key))return memo.get(key);const n=g.add(t.type,{x:250,y:100});memo.set(key,n.id);t.args.forEach((a,i)=>g.connect(add(a),n.id,i));return n.id;}g.connect(add(api.parseFormula(p.solution)),out.id,0);return g;}
let hunters=0;
for(const p of EXTRA_PROBLEMS){
 if(['fill','repair','minimize'].includes(p.kind)){
  const initial=createChallengeGraph(p,LogicGraph,api.parseFormula);assert.equal(api.assessGame(initial,p).ok,false,p.id+' initial');
  const solved=p.kind==='minimize'?build(p):createChallengeGraph({...p,miswires:[]},LogicGraph,api.parseFormula);solved.nodes.forEach(n=>n.hole=false);assert.equal(api.assessGame(solved,p).ok,true,p.id+' solution');
 }else if(['counterexample','difference'].includes(p.kind)){
  const g=createChallengeGraph(p,LogicGraph,api.parseFormula);let exists=false;
  for(let i=0;i<2**p.inputs.length;i++){const values=Object.fromEntries(p.inputs.map((name,j)=>[name,Boolean(i>>(p.inputs.length-1-j)&1)]));g.nodes.filter(n=>n.type==='INPUT').forEach(n=>n.value=values[n.label]);g.challengeAnswer='assignment';const found=hunterCondition(p,values,api.evaluateFormula,api.parseFormula);exists||=found;assert.equal(api.assessGame(g,p).ok,found);}
  g.challengeAnswer='none';assert.equal(api.assessGame(g,p).ok,!exists);hunters++;
 }else{assert.equal(api.assessGame(build(p),p).ok,true,p.id);}
 assert.ok([1,2,3].includes(problemDifficulty(p)));assert.equal(difficultyText(p).length,3);
}
const all=[...PROBLEMS,...CHALLENGE_PROBLEMS,...EXTRA_PROBLEMS];assert.equal(all.length,90);assert.equal(new Set(all.map(p=>p.id)).size,90);for(const p of all)assert.ok([1,2,3].includes(problemDifficulty(p)));
for(const difficulty of ['easy','medium','hard'])assert.equal(problemDifficulty({randomSpec:{difficulty}}),{easy:1,medium:2,hard:3}[difficulty]);
console.log('PASS: 追加36問の正解・初期状態・制約、ハンター全入力、固定90問のID一意性・難易度、ランダムの星');
