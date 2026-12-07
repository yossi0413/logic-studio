/* 同じエディターを使い、課題・判定・学習モードだけを追加する。 */
let checkedCircuit='',checkedTask='',assessment=null,taskMenuCategory='';
let workspaceCache={};
try{const raw=JSON.parse(localStorage.getItem('logic-studio-learning-workspaces-v1')||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))workspaceCache=raw;}catch(error){}
function activeProblem(){return findProblem(S.graph.gameTask)||null;}
function workspaceId(){return activeProblem()?.id||'free';}
function rememberWorkspace(){
  workspaceCache[workspaceId()]=S.graph.export();
  try{localStorage.setItem('logic-studio-learning-workspaces-v1',JSON.stringify(workspaceCache));}catch(error){saveMessage('保存できません・JSON保存してください');}
}
function blankProblem(problem){if(isChallenge(problem))return createChallengeGraph(problem,LogicGraph,parseFormula);const g=new LogicGraph();g.gameTask=problem.id;problem.inputs.forEach((label,i)=>g.add('INPUT',{label,value:false,x:18,y:42+i*96}));g.add('OUTPUT',{label:'Y',x:650,y:150});return g;}
function switchWorkspace(id){
  if(S.gesture)return;rememberWorkspace();const problem=findProblem(id);let graph;
  try{graph=workspaceCache[id]?LogicGraph.import(workspaceCache[id]):null;}catch(error){status('保存した課題を読み込めませんでした');}
  graph??=problem?blankProblem(problem):initialGraph();graph.gameTask=problem?.id||'free';
  change(()=>{S.graph=graph;S.selection.clear();S.hover=null;S.pan={x:0,y:0};S.zoom=1;S.inputScroll=0;});
  S.mode=problem?.category==='semantics'?'semantics':'syntax';$('gameHint').open=false;render();
}
const freeAddNode=addNode;
addNode=function(type,p){const problem=activeProblem();if(problem&&(type==='INPUT'||problem.allowed&&!problem.allowed.includes(type))){status(type==='INPUT'?'この問題の入力は固定です':'この課題では使えないゲートです');return;}if(Number.isInteger(problem?.maxGates)&&S.graph.nodes.filter(n=>GATES[n.type]).length>=problem.maxGates){status('ゲートは最大'+problem.maxGates+'個です');return;}freeAddNode(type,p);};
const freeRenameNode=renameNode;
renameNode=function(){if(activeProblem()&&inputs().some(n=>S.selection.has(nodeKey(n.id)))){status('課題の入力名は固定です');return;}freeRenameNode();};
const freeRemoveSelection=removeSelection;
removeSelection=function(){if(activeProblem())for(const n of inputs())S.selection.delete(nodeKey(n.id));freeRemoveSelection();};actions.remove=removeSelection;
actions.reset=()=>{if(!confirm('現在の回路を初期状態に戻しますか？ Undoで戻せます。'))return;const problem=activeProblem();change(()=>{S.graph=problem?blankProblem(problem):initialGraph();S.graph.gameTask=problem?.id||'free';S.selection.clear();});};
function tableCell(tr,type,value){const el=document.createElement(type);el.textContent=value;tr.append(el);}
function renderLearning(){
  const problem=activeProblem(),category=problem?.category||'free';
  $('learningMode').value=category;$('taskSelect').hidden=!problem;$('gamePanel').hidden=!problem;
  if(taskMenuCategory!==category){$('taskSelect').replaceChildren();for(const p of PROBLEMS.filter(p=>p.category===category)){const option=document.createElement('option');option.value=p.id;option.textContent=(p.kind==='table'?'真理値表：':p.kind==='equivalence'?'同値回路：':'論理式再現：')+p.title;$('taskSelect').append(option);}taskMenuCategory=category;}
  if(problem)$('taskSelect').value=problem.id;
  $('addInput').hidden=!!problem;
  const buttons=$('palette').children;for(let i=0;i<Object.keys(GATES).length;i++)if(buttons[i])buttons[i].hidden=!!problem?.allowed&&!problem.allowed.includes(Object.keys(GATES)[i]);
  if(!problem)return;
  $('truthPanel').hidden=true;
  $('gameCategory').textContent=problem.category==='syntax'?'構文論 · 論理式再現':problem.kind==='table'?'意味論 · 真理値表パズル':'意味論 · 制限付き同値回路';
  $('gameTitle').textContent=problem.title;$('gameGoal').textContent=problem.goal;$('targetFormula').textContent=problem.target||'';
  $('gameRule').textContent=(problem.category==='syntax'?'判定：展開した構文木の一致。真偽が同じでも構造が違えば不正解。':'判定：全入力での出力一致。構造が違っていても正解。')+(problem.allowed?' 使用可能：'+problem.allowed.join('・')+'。':'')+(problem.maxGates?' ゲート最大'+problem.maxGates+'個。':'');
  $('hintText').textContent=problem.hint;
  const fresh=checkedCircuit===circuitSignature()&&checkedTask===problem.id;
  $('gameFeedback').textContent=fresh?assessment.message:'できたら「判定する」を押してください。';$('gameFeedback').className=fresh&&assessment.ok?'correct':'';
  $('comparisonTable').replaceChildren();
  if(problem.category==='semantics'&&!isHunter(problem)){
    const current=assessGame(S.graph,problem);const table=document.createElement('table'),head=table.createTHead().insertRow();
    for(const name of [...problem.inputs,'目標Y','現在Y'])tableCell(head,'th',name);
    const body=table.createTBody();targetRows(problem).forEach((row,i)=>{const tr=body.insertRow(),actual=current.rows[i]?.actual??null;for(const name of problem.inputs)tableCell(tr,'td',Number(row.values[name]));tableCell(tr,'td',Number(row.expected));tableCell(tr,'td',actual===null?'?':Number(actual));
      if(fresh){tr.className=actual===row.expected?'match':'mismatch';tr.title=actual===row.expected?'一致':'不一致';}
      tr.onclick=()=>change(()=>inputs().forEach(n=>n.value=row.values[n.label]));
    });$('comparisonTable').append(table);
  }
}
const freeRenderResult=renderResult;renderResult=function(){freeRenderResult();renderLearning();};
$('learningMode').onchange=e=>{const category=e.target.value;switchWorkspace(category==='free'?'free':PROBLEMS.find(p=>p.category===category).id);};
$('taskSelect').onchange=e=>switchWorkspace(e.target.value);
$('checkGame').onclick=()=>{const problem=activeProblem();if(!problem)return;if(isHunter(problem)){S.graph.challengeAnswer=typeof hunterNoWitness!=='undefined'&&hunterNoWitness?'none':'assignment';if(typeof hunterNoWitness!=='undefined')hunterNoWitness=false;autoSave();}assessment=assessGame(S.graph,problem);checkedCircuit=circuitSignature();checkedTask=problem.id;renderLearning();};
$('restartTask').onclick=()=>actions.reset();
if(!S.graph.gameTask)S.graph.gameTask='free';
window.addEventListener('beforeunload',rememberWorkspace);
render();

// 入力値・配置の変更は解法自体を変えない。正解後の実験で結果を消さない。
function circuitSignature(){return JSON.stringify({task:workspaceId(),nodes:S.graph.nodes.map(n=>({id:n.id,type:n.type,label:n.label,alias:n.alias})),edges:S.graph.edges,holes:S.graph.nodes.map(n=>Boolean(n.hole)),answer:isHunter(activeProblem())?{values:values(),choice:S.graph.challengeAnswer}:null});}
