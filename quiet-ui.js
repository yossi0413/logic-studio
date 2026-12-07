/* 情報を一度に並べず、依頼・検証・式を1枚ずつ表示する。 */
const INSPECTOR={tab:'brief',collapsed:false,workspace:null};
function selectInspector(tab){INSPECTOR.tab=tab;INSPECTOR.collapsed=false;if(!activeProblem()&&tab==='verify'){S.mode='semantics';render();}else applyInspector();}
function applyInspector(){
  const problem=activeProblem(),id=workspaceId();
  if(INSPECTOR.workspace!==id){INSPECTOR.workspace=id;INSPECTOR.tab=problem?(isHunter(problem)?'verify':'brief'):'expression';INSPECTOR.collapsed=false;}
  if(!problem&&INSPECTOR.tab==='verify'&&S.mode!=='semantics')INSPECTOR.tab='expression';
  $('results').dataset.collapsed=String(INSPECTOR.collapsed);$('editorMain').dataset.inspectorCollapsed=String(INSPECTOR.collapsed);
  if(problem)$('gameCategory').textContent=jobName(problem)+' · '+verificationLabel(problem);
  $('inspectorBrief').hidden=!problem||INSPECTOR.tab!=='brief';$('inspectorVerify').hidden=!problem||INSPECTOR.tab!=='verify';$('inspectorExpression').hidden=INSPECTOR.tab!=='expression';
  $('truthPanel').hidden=!!problem||INSPECTOR.tab!=='verify'||S.mode!=='semantics';
  $('tabBrief').hidden=!problem;
  for(const [id,tab]of [['tabBrief','brief'],['tabVerify','verify'],['tabExpression','expression']]){$(id).setAttribute('aria-selected',INSPECTOR.tab===tab);$(id).tabIndex=INSPECTOR.tab===tab?0:-1;}
  $('tabVerify').setAttribute('aria-controls',problem?'inspectorVerify':'truthPanel');
  const ready=!!problem&&checkedTask===problem.id&&checkedCircuit===circuitSignature()&&assessment?.ok&&FLOW.showResult;
  $('inspectorActions').hidden=!problem||INSPECTOR.collapsed;$('checkGame').hidden=ready;$('noWitness').hidden=!isHunter(problem)||ready;$('submitCommission').hidden=!ready;
  $('checkGame').textContent=isHunter(problem)?'この入力を検証':'検証する';
  $('inspectorCollapse').textContent=INSPECTOR.collapsed?'‹':'›';$('inspectorCollapse').setAttribute('aria-expanded',!INSPECTOR.collapsed);
  $('inspectorCollapse').setAttribute('aria-label',INSPECTOR.collapsed?'パネルを開く':'パネルを折りたたむ');
}
const previousQuietRender=renderFlow;renderFlow=function(){previousQuietRender();applyInspector();};
for(const [id,tab]of [['tabBrief','brief'],['tabVerify','verify'],['tabExpression','expression']]){
  $(id).onclick=()=>selectInspector(tab);
  $(id).onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=activeProblem()?['brief','verify','expression']:['verify','expression'];const at=tabs.indexOf(INSPECTOR.tab),next=e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs[(at+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];selectInspector(next);$({brief:'tabBrief',verify:'tabVerify',expression:'tabExpression'}[next]).focus();};
}
$('inspectorCollapse').onclick=()=>{INSPECTOR.collapsed=!INSPECTOR.collapsed;applyInspector();render();};
const previousQuietCheck=$('checkGame').onclick;$('checkGame').onclick=()=>{previousQuietCheck();selectInspector('verify');$('inspectorBody').scrollTop=0;};
/* 封筒を選ぶと手紙を開く。長文だけをスクロールし、受注操作は下端に残す。 */
const LETTER={openedId:'',scrollTop:0,filter:'all',list:null};
const originalRequestDetail=requestDetail;
requestDetail=function(problem){
  if(LETTER.openedId!==problem.id){
    const stage=ui('div','request-detail envelope-stage'),envelope=ui('div','sealed-envelope');envelope.setAttribute('aria-hidden','true');envelope.append(ui('span','wax-seal','✧'));stage.append(envelope,ui('small','request-kicker',jobName(problem)+'の依頼'),ui('h2','',problem.title),ui('p','','封を開いて依頼の内容を確認します。'),flowButton('封を開く',()=>openLetter(problem.id),'accept-button'));return stage;
  }
  const paper=originalRequestDetail(problem),children=Array.from(paper.children);paper.replaceChildren();paper.className='request-detail letter-open';
  const scroll=ui('div','letter-scroll'),actions=ui('div','letter-actions');scroll.append(...children.filter(child=>child.tagName!=='BUTTON'));actions.append(...children.filter(child=>child.tagName==='BUTTON'));actions.append(flowButton('手紙を閉じる',()=>{LETTER.openedId='';commissionDesk(LAB.filter,problem.id);},'close-letter'));
  paper.append(scroll,actions);return paper;
};
requestCard=function(problem){
  const card=flowButton('',()=>openLetter(problem.id),'commission-card envelope-card');card.setAttribute('aria-expanded',LETTER.openedId===problem.id);card.setAttribute('aria-pressed',LAB.selectedId===problem.id);card.append(ui('span','envelope-mark','✧'),ui('small','request-category',jobName(problem)),ui('h3','',problem.title),ui('span','request-state',acceptanceState(problem)));return card;
};
function openLetter(id){if(LETTER.list)LETTER.scrollTop=LETTER.list.scrollTop;LETTER.openedId=id;commissionDesk(LAB.filter,id);}
const originalCommissionDesk=commissionDesk;commissionDesk=function(filter='all',selectedId){
  if(LETTER.filter!==filter){LETTER.scrollTop=0;LETTER.openedId='';}LETTER.filter=filter;originalCommissionDesk(filter,selectedId);
  const browser=Array.from($('hubContent').children).find(el=>el.className==='commission-browser');LETTER.list=browser?.children[0];if(LETTER.list)LETTER.list.scrollTop=LETTER.scrollTop;
  const extra=Array.from($('hubContent').children).find(el=>el.className==='additional-requests');
  if(extra){extra.ontoggle=()=>{extra.children[0].textContent=extra.open?'追加依頼の生成を閉じる':'追加依頼を生成する（ランダム）';};extra.append(flowButton('閉じる',()=>extra.open=false,'close-random'));;}
};
// 上部の重複した依頼書ボタンは、実験室では右パネルの依頼タブに置き換える。
$('backToList').onclick=()=>activeProblem()?selectInspector('brief'):commissionDesk('all');
applyInspector();

// 保存に失敗したときだけ、狭い画面でも案内を隠さない。
const quietSaveMessage=saveMessage;saveMessage=function(message){quietSaveMessage(message);$('saveState').title=String(message||'');$('saveState').dataset.important=String(String(message||'').includes('できません'));};
saveMessage($('saveState').textContent);
