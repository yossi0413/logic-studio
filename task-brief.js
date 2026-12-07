/* 作業中も目的が読める短い依頼メモ。手紙の詳細や答えを表示する部分とは分離する。 */
function taskBriefText(problem,rows){
 if(!problem)return null;
 let objective,action;
 switch(problem.kind){
  case 'table':
   objective='目標Y（'+problem.inputs.join('・')+'の順）：'+rows.map(r=>problem.inputs.map(n=>Number(r.values[n])).join('')+'→'+Number(r.expected)).join('　');
   action='結合子をつなぎ、すべての入力で目標Yと一致させる';break;
  case 'counterexample':
   objective='前提：'+problem.premises.join(' ／ ')+'　結論：'+problem.conclusion;
   action='入力の0／1を変え、前提をすべて1・結論を0にする。なければ検証画面で「反例なし」';break;
  case 'difference':
   objective='式A：'+problem.formulaA+'　式B：'+problem.formulaB;
   action='入力の0／1を変え、AとBの答えが違う組合せを探す。なければ検証画面で「違いなし」';break;
  case 'minimize':
   objective='元の式：'+problem.startFormula;
   action='全入力で答えを保ち、結合子を'+problem.goalGates+'個以下にする（未使用も数える）';break;
  default:
   objective='目標：'+problem.target;
   action=problem.kind==='fill'?'「?」をクリックして結合子を埋める':problem.kind==='repair'?'紫の修理端子につなぎ直す':problem.category==='syntax'?'見本と同じ構造の式を作り、最後にYへつなぐ':'見本と全入力で同じ答えになる式を作り、最後にYへつなぐ';
   if(['fill','repair'].includes(problem.kind))action+=problem.category==='syntax'?' ／ 構造を一致させる':' ／ 全入力の答えを一致させる';
 }
 const constraints=[];
 if(problem.allowed)constraints.push('使用：'+problem.allowed.join('・'));
 if(Number.isInteger(problem.maxGates))constraints.push('最大'+problem.maxGates+'個');
 return {objective,action:action+(constraints.length?' ／ '+constraints.join(' ／ '):'')};
}
if(typeof module!=='undefined')module.exports={taskBriefText};
else{
 function updateTaskBrief(){
  const problem=findProblem(LAB.activeId),brief=taskBriefText(problem,problem?.kind==='table'?targetRows(problem):[]);
  $('requestBar').dataset.taskActive=brief?'true':'false';
  for(const id of ['taskObjective','taskCondition'])$(id).hidden=!brief;
  if(!brief){$('taskObjective').textContent='';$('taskCondition').textContent='';return;}
  $('taskObjective').textContent=brief.objective;$('taskCondition').textContent=brief.action;
  $('currentRequest').title='依頼書を開く：'+problem.title;
 }
 const beforeTaskBriefRender=renderFlow;renderFlow=function(){beforeTaskBriefRender();updateTaskBrief();};
 updateTaskBrief();
}
