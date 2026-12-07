/* 各ゲームの操作制約と補助表示。キャンバス本体は共通のまま使う。 */
let hunterNoWitness=false;
function repairPort(to,port){const p=activeProblem();return p?.kind==='repair'&&editableRepairPorts(S.graph,p).some(e=>e.to===to&&e.port===port);}
function assertChallengeConnection(to,port){const p=activeProblem();if(!isChallenge(p)||p.kind==='minimize')return;if(p.kind!=='repair'||!repairPort(to,port))throw Error('この端子は固定です。修理用の紫の端子につなぎ直してください。');}
function chooseSlot(id,type){const p=activeProblem(),n=S.graph.get(id);if(p?.kind!=='fill'||!n?.slot||!GATES[type]||GATES[type].arity!==S.graph.arity(n))return;
  change(()=>{n.type=type;n.hole=false;});$('gatePicker').hidden=true;board.focus();
}
function openSlotPicker(id){const n=S.graph.get(id),box=$('gatePicker');if(!n?.slot)return;box.replaceChildren();const title=document.createElement('strong');title.textContent='空欄のゲートを選ぶ';box.append(title);
  for(const [type,gate]of Object.entries(GATES))if(gate.arity===S.graph.arity(n)){const b=document.createElement('button');b.textContent=gate.symbol+' '+type;b.onclick=()=>chooseSlot(id,type);box.append(b);}
  const close=document.createElement('button');close.textContent='閉じる';close.onclick=()=>box.hidden=true;box.append(close);box.hidden=false;box.children[1]?.focus();
}
function challengePointer(e){const p=activeProblem();if(!isChallenge(p)||p.kind==='minimize')return false;const obj=e.target.closest('[data-key]'),port=e.target.closest('[data-kind]');
  const n=obj?.dataset.key.startsWith('n:')?S.graph.get(+obj.dataset.key.slice(2)):null;
  if(p.kind==='fill'&&n?.slot&&e.button===0){e.preventDefault();openSlotPicker(n.id);return true;}
  if(port&&(p.kind!=='repair'||port.dataset.kind==='in'&&!repairPort(+port.dataset.node,+port.dataset.port))){e.preventDefault();status(p.kind==='fill'?'「?」をクリックしてゲートを選びます。':'この端子は固定です。入力値を変えるか、修理用の端子を使ってください。');return true;}
  return false;
}
const baseChallengeAdd=addNode;addNode=function(type,point){const p=activeProblem();if(isChallenge(p)&&p.kind!=='minimize'){status(p.kind==='fill'?'「?」をクリックしてゲートを選びます':'この問題ではゲートの追加はできません');return;}baseChallengeAdd(type,point);};
const baseChallengeRemove=removeSelection;removeSelection=function(){const p=activeProblem();if(isChallenge(p)&&p.kind!=='minimize'){
  for(const n of S.graph.nodes)S.selection.delete(nodeKey(n.id));
  for(const e of S.graph.edges)if(!repairPort(e.to,e.port))S.selection.delete(edgeKey(e));
}baseChallengeRemove();};actions.remove=removeSelection;
const baseChallengeGroup=groupSelection;groupSelection=function(){const p=activeProblem();if(isChallenge(p)&&p.kind!=='minimize'){status('固定回路はグループ化しません');return;}baseChallengeGroup();};actions.group=groupSelection;
const baseChallengeRename=renameGroup;renameGroup=function(){const p=activeProblem();if(isChallenge(p)&&p.kind!=='minimize'){status('課題の回路名は固定です');return;}baseChallengeRename();};actions.rename=renameGroup;
const baseChallengeContext=showContext;showContext=function(e,point){const p=activeProblem();if(isChallenge(p)&&p.kind!=='minimize'){const n=S.graph.nodes.find(n=>n.slot&&S.selection.has(nodeKey(n.id)));if(n&&p.kind==='fill')openSlotPicker(n.id);else status('固定部分は編集できません。課題に指定された操作を使ってください。');return;}baseChallengeContext(e,point);};
const baseChallengeLearning=renderLearning;renderLearning=function(){
  baseChallengeLearning();const p=activeProblem(),panel=$('challengeStatus');panel.replaceChildren();panel.hidden=!isChallenge(p);$('noWitness').hidden=!isHunter(p);$('checkGame').textContent=isHunter(p)?'この入力で判定':'判定する';
  if(!isChallenge(p)){return;}
  $('gameCategory').textContent=(p.category==='syntax'?'構文論':'意味論')+' · '+({fill:'穴埋め',repair:'回路修理',counterexample:'反例ハンター',difference:'違いハンター',minimize:'回路最小化'}[p.kind]);
  for(const b of $('palette').children)b.hidden=p.kind!=='minimize';
  $('gameRule').textContent=p.kind==='fill'?'操作：「?」をクリックしてゲートを選択。配線と他のゲートは固定です。':p.kind==='repair'?'操作：紫の修理端子への接続だけを変更できます。出力元からドラッグして置換できます。':isHunter(p)?'操作：入力の数字をクリックして切り替え、判定します。回路は編集しません。':'判定：元の回路と全入力で同じ出力を保ち、目標数以下までゲートを減らします。未使用ゲートも数えます。';
  if(isHunter(p)){
    $('noWitness').textContent=p.kind==='difference'?'違いなし':'反例なし';
    $('targetFormula').textContent=p.kind==='difference'?'A：'+p.formulaA+' ／ B：'+p.formulaB:p.premises.join('、')+' ⊨ '+p.conclusion;
    const v=Object.fromEntries(inputs().map(n=>[n.label,n.value]));
    const lines=p.kind==='difference'?['回路A = '+Number(evaluateFormula(parseFormula(p.formulaA),v)),'回路B = '+Number(evaluateFormula(parseFormula(p.formulaB),v)),'キャンバスのYは回路Aの出力です。']:p.premises.map((formula,i)=>'前提'+(i+1)+'：'+formula+' = '+Number(evaluateFormula(parseFormula(formula),v))).concat('結論：'+p.conclusion+' = '+Number(evaluateFormula(parseFormula(p.conclusion),v)));
    for(const line of lines){const text=document.createElement('p');text.textContent=line;panel.append(text);}
  }else if(p.kind==='minimize'){
    $('targetFormula').textContent=p.startFormula;
    const start=createChallengeGraph(p,LogicGraph,parseFormula).nodes.filter(n=>GATES[n.type]).length,current=S.graph.nodes.filter(n=>GATES[n.type]).length;
    const text=document.createElement('p');text.textContent='開始 '+start+'個 → 現在 '+current+'個 ／ 目標 '+p.goalGates+'個以下';panel.append(text);
    if(typeof FLOW!=='undefined'&&Number.isInteger(FLOW.progress[p.id]?.best)){const best=document.createElement('small');best.textContent='自己ベスト：'+FLOW.progress[p.id].best+'個（意味一致を確認済み）';panel.append(best);}
  }
};
$('noWitness').onclick=()=>{hunterNoWitness=true;$('checkGame').onclick();};
const baseChallengeCheck=$('checkGame').onclick;$('checkGame').onclick=()=>{baseChallengeCheck();const p=activeProblem();if(p?.kind==='minimize'&&assessment?.ok&&typeof FLOW!=='undefined'){const old=FLOW.progress[p.id]?.best;FLOW.progress[p.id]={...FLOW.progress[p.id],best:Number.isInteger(old)?Math.min(old,assessment.count):assessment.count};saveProgress();}};
