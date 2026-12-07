/* ユーザー指定の構成：上に論理、下に依頼。中央は全幅の共通エディター。 */
const FULLSCREEN={mail:false,verification:false};
const beforeFullLab=enterLaboratory;
enterLaboratory=function(id){if(LAB.activeId&&id==='free')id=LAB.activeId;beforeFullLab(id);};
const beforeFullAccept=acceptCommission;
acceptCommission=function(id){
  if(LAB.activeId&&LAB.activeId!==id){status('受注中の依頼を提出するか、辞退してから別の依頼を受けてください。');return;}
  beforeFullAccept(id);closeMailbox();
};
function closeMailbox(){FULLSCREEN.mail=false;$('gameHub').hidden=true;$('closeMailbox').hidden=true;FLOW.screen='play';$('editorMain').hidden=false;render();$('mailboxButton').focus();}
const beforeFullDesk=commissionDesk;
commissionDesk=function(filter='all',selectedId){beforeFullDesk(filter,selectedId);FULLSCREEN.mail=true;FLOW.screen='play';$('editorMain').hidden=false;$('gameHub').hidden=false;$('closeMailbox').hidden=false;$('closeMailbox').focus();
  const browser=Array.from($('hubContent').children).find(n=>n.className==='commission-browser');
  if(browser&&LAB.activeId){const bar=ui('div','active-letter-notice');bar.append(ui('span','','受注中：'+findProblem(LAB.activeId).title),flowButton('この依頼を辞退',declineCommission));browser.children[1]?.append(bar);
    const paper=browser.children[1];if(paper?.className.includes('letter-open')&&LAB.selectedId!==LAB.activeId){const actions=Array.from(paper.children).find(n=>n.className==='letter-actions');if(actions){actions.children[0].disabled=true;actions.children[0].textContent='受注中の依頼を提出・辞退後に受注できます';}}
  }
};
function declineCommission(){if(!LAB.activeId)return;rememberWorkspace();LAB.activeId='';LAB.lastLab='free';saveLaboratory();FULLSCREEN.mail=false;$('gameHub').hidden=true;$('closeMailbox').hidden=true;enterLaboratory('free');}
function fullscreenInputPointer(e){
  if(e.button!==0||e.shiftKey||S.space||FULLSCREEN.mail||FULLSCREEN.verification||e.target.closest('[data-kind]'))return false;
  const obj=e.target.closest('[data-key]');if(!obj?.dataset.key.startsWith('n:'))return false;const n=S.graph.get(+obj.dataset.key.slice(2));if(n?.type!=='INPUT')return false;
  e.preventDefault();board.focus();change(()=>n.value=!n.value);return true;
}
function handleFullscreenKey(e){
  if(e.key==='Escape'&&FULLSCREEN.verification){e.preventDefault();closeVerification();return true;}
  if(e.key==='Escape'&&FULLSCREEN.mail){e.preventDefault();closeMailbox();return true;}
  if((FULLSCREEN.mail||FULLSCREEN.verification)&&e.key==='Tab'){
    const root=FULLSCREEN.verification?$('verificationPopup'):$('gameHub');
    const focusable=Array.from(root.querySelectorAll?.('button, summary, select, input, [tabindex="0"]')||[]).filter(n=>!n.disabled&&n.getClientRects().length);
    if(focusable.length){const current=focusable.indexOf(document.activeElement),next=(current+(e.shiftKey?-1:1)+focusable.length)%focusable.length;e.preventDefault();focusable[next].focus();}
  }
  return FULLSCREEN.mail||FULLSCREEN.verification;
}
const beforeFullHistory=historyStep;
historyStep=function(redo=false){const stack=redo?S.redo:S.undo;if(LAB.activeId&&stack.length){const data=JSON.parse(stack.at(-1));if(data.gameTask!==LAB.activeId){status('受注中は依頼の作業内でUndo・Redoを使えます。');return;}}beforeFullHistory(redo);};
for(const action of ['load','recovery']){const previous=actions[action];actions[action]=()=>{if(LAB.activeId){status('受注中は別の論理式を開けません。提出または辞退後に開いてください。');return;}previous();};}
function addVerificationCell(row,tag,value){const cell=document.createElement(tag);cell.textContent=value===null?'?':typeof value==='boolean'?Number(value):value;row.append(cell);}
function openVerification(runCheck=true){
  const problem=activeProblem();
  if(problem&&runCheck)$('checkGame').onclick();
  const inputsNow=inputs(),rows=S.graph.truthTable(output().id),table=document.createElement('table'),head=table.createTHead().insertRow();
  let headers=inputsNow.map(n=>n.label);
  if(problem?.kind==='counterexample')headers.push(...problem.premises.map((_,i)=>'前提'+(i+1)),'結論','反例');
  else if(problem?.kind==='difference')headers.push('式A','式B','違い');
  else headers.push(...(problem?['目標','現在']:['Y']));
  headers.forEach(name=>addVerificationCell(head,'th',name));const body=table.createTBody();
  for(const row of rows){const tr=body.insertRow(),labels=Object.fromEntries(inputsNow.map(n=>[n.label,row.values[n.id]]));
    inputsNow.forEach(n=>addVerificationCell(tr,'td',row.values[n.id]));
    if(problem?.kind==='counterexample'){
      const premises=problem.premises.map(f=>evaluateFormula(parseFormula(f),labels)),conclusion=evaluateFormula(parseFormula(problem.conclusion),labels);
      [...premises,conclusion,premises.every(Boolean)&&!conclusion].forEach(v=>addVerificationCell(tr,'td',v));
    }else if(problem?.kind==='difference'){
      const a=evaluateFormula(parseFormula(problem.formulaA),labels),b=evaluateFormula(parseFormula(problem.formulaB),labels);[a,b,a!==b].forEach(v=>addVerificationCell(tr,'td',v));
    }else if(problem){const index=problem.inputs.reduce((n,label)=>n*2+(labels[label]?0:1),0),expected=targetRows(problem)[index]?.expected;addVerificationCell(tr,'td',expected??null);addVerificationCell(tr,'td',row.result);if(row.result!==expected)tr.className='verification-mismatch';}
    else addVerificationCell(tr,'td',row.result);
    if(inputsNow.every(n=>n.value===row.values[n.id]))tr.className+=' current-input';
    tr.onclick=()=>{change(()=>inputsNow.forEach(n=>n.value=row.values[n.id]));openVerification(isHunter(problem));};
  }
  $('verificationTable').replaceChildren(table);$('verificationTitle').textContent='検証 · 真理値表';
  const unknown=rows.some(r=>r.result===null);
  $('verificationSummary').textContent=(problem&&assessment?assessment.message:unknown?'未接続があるため、? の結果は未確定です。':'全'+rows.length+'通りの入力を検証しました。')+'（'+rows.length+'通り）';
  $('verificationSubmit').hidden=!(problem&&assessment?.ok&&checkedTask===problem.id&&checkedCircuit===circuitSignature());
  $('verificationNoWitness').hidden=!isHunter(problem);$('verificationNoWitness').textContent=problem?.kind==='difference'?'違いなしと回答':'反例なしと回答';
  FULLSCREEN.verification=true;$('verificationPopup').hidden=false;$('closeVerification').focus();
}
function closeVerification(){FULLSCREEN.verification=false;$('verificationPopup').hidden=true;$('verifyAll').focus();}
function updateFullScreen(){
  $('editorMain').hidden=false;$('results').hidden=true;
  $('syntax').setAttribute('aria-selected',S.mode==='syntax');$('semantics').setAttribute('aria-selected',S.mode==='semantics');
  $('expression').title=S.graph.expression(S.graph.tree(output().id),false);
  const active=findProblem(LAB.activeId);$('currentRequest').textContent=active?jobName(active)+' / '+active.title:'依頼なし · 自由研究';$('currentRequest').disabled=!active;$('currentRequest').title=active?.title||'自由研究';
  $('bottomSaveState').textContent=$('saveState').textContent;$('bottomSaveState').dataset.important=String($('saveState').dataset.important==='true');
  if(!FULLSCREEN.mail)$('gameHub').hidden=true;
}
const beforeFullRender=renderFlow;renderFlow=function(){beforeFullRender();updateFullScreen();};
$('mailboxButton').onclick=()=>commissionDesk('all');$('closeMailbox').onclick=closeMailbox;
$('currentRequest').onclick=()=>{if(!LAB.activeId)return;LETTER.openedId=LAB.activeId;commissionDesk(activityFor(findProblem(LAB.activeId)),LAB.activeId);};
$('verifyAll').onclick=()=>openVerification();$('closeVerification').onclick=closeVerification;$('verificationContinue').onclick=closeVerification;
$('verificationNoWitness').onclick=()=>{$('noWitness').onclick();openVerification(false);};
const beforeFullSubmit=$('submitCommission').onclick;$('verificationSubmit').onclick=()=>{beforeFullSubmit();if(!LAB.activeId){closeVerification();enterLaboratory('free');}};
if(LAB.activeId)enterLaboratory(LAB.activeId);else enterLaboratory('free');

for(const id of ['syntax','semantics'])$(id).onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=id==='syntax'?'semantics':'syntax';$(next).onclick();$(next).focus();};
