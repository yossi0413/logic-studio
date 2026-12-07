const assert=require('node:assert/strict');
const {LogicGraph}=require('./logic.js');
const {PROBLEMS}=require('./problems.js');
const {parseFormula,normalizedTree,sameSyntax,evaluateFormula,targetRows,assessGame}=require('./game-engine.js');
function build(expression,names){const g=new LogicGraph(),ids={};for(const name of names)ids[name]=g.add('INPUT',{label:name,value:false}).id;const out=g.add('OUTPUT',{label:'Y'});function add(t){if(t.type==='INPUT')return ids[t.label];const n=g.add(t.type,{x:200,y:100});t.args.forEach((a,i)=>g.connect(add(a),n.id,i));return n.id;}const memo=new Map();const rawAdd=add;function shared(t){const key=JSON.stringify(t);if(memo.has(key))return memo.get(key);if(t.type==='INPUT')return ids[t.label];const n=g.add(t.type,{x:200,y:100});memo.set(key,n.id);t.args.forEach((a,i)=>g.connect(shared(a),n.id,i));return n.id;}g.connect(shared(parseFormula(expression)),out.id,0);return g;}
const solutions=['¬(P ∧ Q)','¬(P ∧ Q) → R','P ∨ (Q ∧ R)','P ∨ Q','(P ∨ Q) ∧ ¬(P ∧ Q)','((P ∧ Q) ∨ (P ∧ R)) ∨ (Q ∧ R)','¬P ∨ Q','¬P ∨ ¬Q','(P ∧ Q) ∨ (¬P ∧ ¬Q)','P ↑ P','(P ↑ Q) ↑ (P ↑ Q)','(P ↑ P) ↑ (Q ↑ Q)'];
PROBLEMS.forEach((p,i)=>{const g=build(solutions[i]||p.solution||p.target,p.inputs);g.gameTask=p.id;assert.equal(assessGame(g,p).ok,true,p.id);assert.equal(LogicGraph.import(JSON.parse(JSON.stringify(g.export()))).gameTask,p.id);g.edges=g.edges.filter(e=>e.to!==g.nodes.find(n=>n.type==='OUTPUT').id);assert.equal(assessGame(g,p).ok,false);});
assert.equal(assessGame(build('¬P ∨ ¬Q',['P','Q']),PROBLEMS[0]).ok,false);
assert.equal(assessGame(build('¬P ∨ ¬Q',['P','Q']),PROBLEMS[7]).ok,true);
const syntax={category:'syntax',inputs:['P','Q'],target:'P ∧ Q'};
assert.equal(assessGame(build('Q ∧ P',['P','Q']),syntax).ok,false);
const moved=build('¬(P ∧ Q)',['P','Q']);moved.nodes.forEach(n=>{n.x=-999;n.y=1777;});moved.nodes.find(n=>n.type==='NOT').alias='補題';assert.equal(assessGame(moved,PROBLEMS[0]).ok,true);
const banned=build('P → Q',['P','Q']);assert.equal(assessGame(banned,PROBLEMS[6]).ok,false);
const extra=build('¬P ∨ Q',['P','Q']);extra.add('IMPLY');assert.equal(assessGame(extra,PROBLEMS[6]).ok,false);
const shared=build('P ∧ Q',['P','Q']),root=shared.edges.find(e=>e.to===shared.nodes.find(n=>n.type==='OUTPUT').id).from,or=shared.add('OR');shared.connect(root,or.id,0);shared.connect(root,or.id,1);shared.connect(or.id,shared.nodes.find(n=>n.type==='OUTPUT').id,0);assert.equal(sameSyntax(shared.tree(shared.nodes.find(n=>n.type==='OUTPUT').id),parseFormula('(P ∧ Q) ∨ (P ∧ Q)')),true);
assert.equal(sameSyntax(parseFormula('P -> Q -> R'),parseFormula('P → (Q → R)')),true);
assert.equal(sameSyntax(parseFormula('~P || Q && R'),parseFormula('¬P ∨ (Q ∧ R)')),true);
for(const text of ['','P )','(P','P ∧','P $ Q'])assert.throws(()=>parseFormula(text));
console.log('PASS: 30問の正解・未接続、構文と意味の相違、引数順序、座標・別名・DAG共有の独立、禁止ゲート、問題番号保存、式パーサー');
// 拡張ゲートの定義と禁止ゲート・個数制限を確認する。
for(const [type,expected]of Object.entries({NAND:[false,true,true,true],NOR:[false,false,false,true],XOR:[false,true,true,false]})){
 const g=build(type==='NAND'?'P ↑ Q':type==='NOR'?'P ↓ Q':'P ⊕ Q',['P','Q']);const out=g.nodes.find(n=>n.type==='OUTPUT');assert.deepEqual(g.truthTable(out.id).map(r=>r.result),expected);assert.equal(LogicGraph.import(JSON.parse(JSON.stringify(g.export()))).truthTable(out.id).length,4);
}
const overLimit=build('P ↑ P',['P']);overLimit.add('NAND');assert.equal(assessGame(overLimit,PROBLEMS.find(p=>p.id==='nand-not')).ok,false);
console.log('PASS: NAND・NOR・XORの全入力評価、保存読込、NAND問題の個数制限');
