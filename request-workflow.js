/* 論理の確認と依頼の採点を分離し、受信する依頼を3通に絞る。 */
const REQUESTS={view:'inbox',completed:{}};
try{const data=JSON.parse(localStorage.getItem('logic-studio-deliveries-v1')||'{}');if(data.completed&&typeof data.completed==='object'&&!Array.isArray(data.completed))REQUESTS.completed=data.completed;}catch(error){}
// 旧版で提出した履歴と、受注方式導入前のクリアを引き継ぐ。
for(const p of PROBLEMS){if(LAB.records[p.id]?.submitted||!LAB.records[p.id]&&FLOW.progress[p.id]?.cleared)REQUESTS.completed[p.id]??=Date.now();}
function saveDeliveries(){try{localStorage.setItem('logic-studio-deliveries-v1',JSON.stringify({completed:REQUESTS.completed}));}catch(error){saveMessage('依頼履歴を保存できません・論理式をJSON保存してください');}}
const introductoryJobs=['syntax-and-not','table-or','fill-and','repair-imply','hunt-converse','min-double','syntax-grouping','table-xor','fill-inner','diff-imply'];
function deliveryOrder(){const fixed=PROBLEMS.filter(p=>!p.random),first=introductoryJobs.map(id=>fixed.find(p=>p.id===id)).filter(Boolean);return [...first,...fixed.filter(p=>!introductoryJobs.includes(p.id))];}
commissionPool=function(){
  if(REQUESTS.view==='archive')return Object.keys(REQUESTS.completed).map(findProblem).filter(Boolean);
  const active=findProblem(LAB.activeId),pending=deliveryOrder().filter(p=>!REQUESTS.completed[p.id]&&p.id!==active?.id);
  return [...(active?[active]:[]),...pending].slice(0,3);
};
function recordSubmittedJobs(){let changed=false;for(const [id,record]of Object.entries(LAB.records))if(record.submitted&&!REQUESTS.completed[id]){REQUESTS.completed[id]=Date.now();changed=true;}if(changed)saveDeliveries();}
function requestReady(){const p=activeProblem();return !!p&&LAB.activeId===p.id&&checkedTask===p.id&&checkedCircuit===circuitSignature()&&assessment?.ok===true;}
function updateRequestControls(){
  recordSubmittedJobs();const active=!!LAB.activeId;
  $('verifyRequest').hidden=!active;$('submitRequest').hidden=!active;$('submitRequest').disabled=!requestReady();
  $('verifyRequest').title='受注中の依頼の正解条件を検証します';$('submitRequest').title=requestReady()?'検証済みの依頼を提出します':'依頼の検証に成功すると提出できます';
}
const beforeRequestRender=renderFlow;renderFlow=function(){beforeRequestRender();updateRequestControls();};
// 真理値表は論理式の観察専用。開いたり入力を選んだりしても依頼を採点しない。
const beforeTablePopup=openVerification;
openVerification=function(){beforeTablePopup(false);FULLSCREEN.dialogKind='table';$('verificationTitle').textContent='真理値表';const rows=S.graph.truthTable(output().id);$('verificationSummary').textContent='全'+rows.length+'通りの入力を表示しています。'+(rows.some(r=>r.result===null)?' ? は未接続による未確定です。':'');$('verificationTable').hidden=false;$('verificationSubmit').hidden=true;$('verificationNoWitness').hidden=true;};
function showRequestResult(){
  const p=activeProblem();if(!p||LAB.activeId!==p.id)return;
  FULLSCREEN.dialogKind='request';FULLSCREEN.verification=true;$('verificationPopup').hidden=false;$('verificationTable').hidden=true;
  $('verificationTitle').textContent='依頼の検証';$('verificationSummary').textContent=assessment?.message||'依頼を検証してください。';
  $('verificationSubmit').hidden=!requestReady();$('verificationSubmit').textContent='提出';$('verificationNoWitness').hidden=!isHunter(p);$('verificationNoWitness').textContent=p.kind==='difference'?'違いなしと回答':'反例なしと回答';
  updateRequestControls();$('closeVerification').focus();
}
$('verifyRequest').onclick=()=>{if(!LAB.activeId)return;if(workspaceId()!==LAB.activeId)enterLaboratory(LAB.activeId);$('checkGame').onclick();showRequestResult();};
const priorRequestSubmit=$('verificationSubmit').onclick;
function submitCurrentRequest(){if(!requestReady())return;priorRequestSubmit();recordSubmittedJobs();updateRequestControls();}
$('submitRequest').onclick=submitCurrentRequest;$('verificationSubmit').onclick=submitCurrentRequest;
$('verificationNoWitness').onclick=()=>{if(FULLSCREEN.dialogKind==='request'){$('noWitness').onclick();showRequestResult();}};
const priorRequestClose=closeVerification;closeVerification=function(){const kind=FULLSCREEN.dialogKind;priorRequestClose();if(kind==='request'&&LAB.activeId)$('verifyRequest').focus();};
const beforeLimitedDesk=commissionDesk;
commissionDesk=function(filter='all',id){beforeLimitedDesk(filter,id);const box=$('hubContent'),hero=Array.from(box.children).find(n=>n.className==='commission-heading');
  if(hero){hero.children[1].textContent=REQUESTS.view==='archive'?'提出済みの依頼':'依頼受注';hero.children[2].textContent=REQUESTS.view==='archive'?'':'';
    hero.append(flowButton(REQUESTS.view==='archive'?'届いた依頼へ':'提出済み '+Object.keys(REQUESTS.completed).length,()=>{REQUESTS.view=REQUESTS.view==='archive'?'inbox':'archive';LETTER.openedId='';LETTER.scrollTop=0;commissionDesk('all');},'delivery-history'));
  }
  const extra=Array.from(box.children).find(n=>n.className==='additional-requests');if(extra)extra.hidden=Object.keys(REQUESTS.completed).length<3||REQUESTS.view==='archive';
  const browser=Array.from(box.children).find(n=>n.className==='commission-browser');if(browser&&!commissionPool().length)browser.append(ui('p','empty-deliveries',REQUESTS.view==='archive'?'提出した依頼はまだありません。':'届いている依頼はありません。'));
};
$('mailboxButton').onclick=()=>{REQUESTS.view='inbox';commissionDesk('all');};
saveDeliveries();updateRequestControls();

$('closeVerification').onclick=()=>closeVerification();$('verificationContinue').onclick=()=>closeVerification();
