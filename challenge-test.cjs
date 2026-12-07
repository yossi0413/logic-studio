const assert=require('node:assert/strict');
const {LogicGraph,GATES}=require('./logic.js');
const api=require('./game-engine.js');
const {CHALLENGE_PROBLEMS}=require('./challenge-problems.js');
const {createChallengeGraph,challengeNodeAt,editableRepairPorts,hunterCondition}=require('./challenge-engine.js');
function base(p){return createChallengeGraph(p,LogicGraph,api.parseFormula);}
function solve(p){if(p.kind==='fill'){const g=base(p);g.nodes.forEach(n=>n.hole=false);return g;}if(p.kind==='repair')return base({...p,miswires:[]});if(p.kind==='minimize')return base({...p,startFormula:p.solution});throw Error('not a circuit challenge');}
for(const p of CHALLENGE_PROBLEMS){
 const g=base(p);assert.equal(g.gameTask,p.id);
 if(['fill','repair','minimize'].includes(p.kind)){
  assert.equal(api.assessGame(g,p).ok,false,p.id+' initial must be incomplete');const solved=solve(p);assert.equal(api.assessGame(solved,p).ok,true,p.id+' solution');
  assert.equal(api.assessGame(LogicGraph.import(JSON.parse(JSON.stringify(solved.export()))),p).ok,true,p.id+' reload');
  if(p.kind==='fill'){const slot=g.nodes.find(n=>n.slot);slot.type='NOT';slot.hole=false;assert.equal(api.assessGame(g,p).ok,false,'slot arity must stay fixed');}
  if(p.kind==='repair'){const fixed=solve(p);fixed.get(fixed.nodes.find(n=>GATES[n.type]).id).type='XOR';assert.equal(api.assessGame(fixed,p).ok,false,'cannot replace fixed gate');}
  if(p.kind==='minimize'){const same=solve(p);same.add('NOT');assert.equal(api.assessGame(same,p).ok,false,'unused gate counts');}
 }else{
  let witnesses=0,failures=0;
  for(let bits=0;bits<2**p.inputs.length;bits++){
   const values=Object.fromEntries(p.inputs.map((name,j)=>[name,Boolean(bits>>(p.inputs.length-1-j)&1)]));g.nodes.filter(n=>n.type==='INPUT').forEach(n=>n.value=values[n.label]);g.challengeAnswer='assignment';const expected=hunterCondition(p,values,api.evaluateFormula,api.parseFormula);assert.equal(api.assessGame(g,p).ok,expected,p.id+' assignment');if(expected)witnesses++;else failures++;
  }
  g.challengeAnswer='none';assert.equal(api.assessGame(g,p).ok,witnesses===0,p.id+' no witness');assert.equal(api.assessGame(LogicGraph.import(JSON.parse(JSON.stringify(g.export()))),p).ok,witnesses===0);
  g.edges=[];assert.equal(api.assessGame(g,p).ok,false,'cannot erase fixed hunter graph');
 }
}
assert.equal(CHALLENGE_PROBLEMS.length,24);
console.log('PASS: 追加24問の初期状態・正解・誤答、穴の制約、固定回路、ハンター全入力と反例なし、0ゲート目標、未使用ゲート計数、保存復元');
