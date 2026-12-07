/* 実験室と依頼受注。生成・検証と分離した、場所と提出の画面制御。 */
const LAB={activeId:'',lastLab:'free',filter:'all',selectedId:'',records:{}};
try{const raw=JSON.parse(localStorage.getItem('logic-studio-laboratory-v1')||'{}');if(raw&&typeof raw==='object'){if(typeof raw.activeId==='string')LAB.activeId=raw.activeId;if(typeof raw.lastLab==='string')LAB.lastLab=raw.lastLab;if(raw.records&&typeof raw.records==='object'&&!Array.isArray(raw.records))LAB.records=raw.records;}}catch(error){}
if(LAB.activeId&&!findProblem(LAB.activeId))LAB.activeId='';
const restoredProblem=activeProblem();
if(!LAB.activeId&&restoredProblem&&!FLOW.progress[restoredProblem.id]?.cleared){LAB.activeId=restoredProblem.id;LAB.lastLab=restoredProblem.id;LAB.records[restoredProblem.id]??={accepted:true,submitted:false};}
function saveLaboratory(){try{localStorage.setItem('logic-studio-laboratory-v1',JSON.stringify({activeId:LAB.activeId,lastLab:LAB.lastLab,records:LAB.records}));}catch(error){saveMessage('保存できません・論理式をJSON保存してください');}}
function jobName(problem){return {build:'制作',repair:'修復',hunt:'比較',optimize:'最適化'}[activityFor(problem)];}
function acceptanceState(problem){const record=LAB.records[problem.id];if(record?.submitted||!record&&FLOW.progress[problem.id]?.cleared)return '完了';if(problem.id===LAB.activeId)return FLOW.progress[problem.id]?.cleared?'検証済み・提出待ち':'受注中';return hasDraft(problem.id)?'作業を再開できます':'未受注';}
function verificationLabel(problem){return problem.kind==='counterexample'?'前提が真・結論が偽になる条件':problem.kind==='difference'?'2つの式で結果が異なる条件':problem.category==='syntax'?'構造一致':problem.kind==='minimize'?'動作一致＋式の簡約':'全入力での動作一致';}
function updatePlaces(){const work=FLOW.screen==='play';$('goLaboratory').setAttribute('aria-current',work?'page':'false');$('goCommissions').setAttribute('aria-current',work?'false':'page');const active=findProblem(LAB.activeId);$('activeCommission').textContent=active?'受注中：'+active.title:'自由な探究の時間';$('gameHub').setAttribute('aria-label','依頼受注');}
function enterLaboratory(id){
  id??=(LAB.lastLab!=='free'&&findProblem(LAB.lastLab)?LAB.lastLab:LAB.activeId||'free');
  if(id!=='free'&&!findProblem(id))id='free';
  showScreen('play');FLOW.showResult=false;
  if(workspaceId()!==id)switchWorkspace(id);
  LAB.lastLab=id;saveLaboratory();render();updatePlaces();
  if(isChallenge(activeProblem()))fitWorkspace();
}
function acceptCommission(id){const problem=findProblem(id);if(!problem)return;rememberWorkspace();LAB.activeId=id;LAB.records[id]={...LAB.records[id],accepted:true,submitted:false};saveLaboratory();enterLaboratory(id);}
function requestCard(problem){const card=flowButton('',()=>{LAB.selectedId=problem.id;commissionDesk(LAB.filter,problem.id);},'commission-card');card.setAttribute('aria-pressed',LAB.selectedId===problem.id);card.append(ui('small','request-category',jobName(problem)+' / '+taskKind(problem)),ui('h3','',problem.title),ui('span','request-state',acceptanceState(problem)));return card;}
function requestDetail(problem){
  const detail=ui('div','request-detail');detail.append(ui('div','request-seal',jobName(problem)),ui('small','request-kicker','COMMISSION / 論理式の依頼書'),ui('h2','',problem.title),ui('p','request-goal',problem.goal));
  if(problem.target&&problem.kind!=='minimize')detail.append(ui('div','request-formula',problem.target));
  const specs=ui('dl','request-specs');
  for(const [term,definition]of [['検証条件',verificationLabel(problem)],['入力',problem.inputs.join('・')],['使える結合子',problem.allowed?problem.allowed.map(t=>GATES[t]?.symbol+' '+t).join(' / '):'制限なし'],['作業内容',problem.kind==='fill'?'空欄をクリックして結合子を選ぶ':problem.kind==='repair'?'指定端子への接続を修復する':isHunter(problem)?'入力値を切り替えて条件を探す':problem.kind==='minimize'?'意味を保ち、'+problem.goalGates+'個以下に簡約する':'ノードをつないで論理式を構築する']]){specs.append(ui('dt','',term),ui('dd','',definition));}detail.append(specs);
  if(FLOW.progress[problem.id]?.hint)detail.append(ui('small','request-note','この依頼ではヒントを参照しています。'));
  const record=LAB.records[problem.id],label=problem.id===LAB.activeId?'実験室で作業を続ける':record?.submitted?'もう一度取り組む':'この依頼を受ける';
  detail.append(flowButton(label,()=>acceptCommission(problem.id),'accept-button'));
  return detail;
}
function commissionPool(){return PROBLEMS.filter(p=>!p.random);}
function commissionDesk(filter='all',selectedId){
  rememberWorkspace();FLOW.showResult=false;showScreen('list');LAB.filter=filter;
  const tasks=commissionPool().filter(p=>(filter==='all'||activityFor(p)===filter));
  const selected=tasks.find(p=>p.id===(selectedId||LAB.selectedId))||tasks[0];LAB.selectedId=selected?.id||'';
  const box=$('hubContent');box.replaceChildren();
  const hero=ui('div','commission-heading');hero.append(ui('small','request-kicker','THE COMMISSION DESK'),ui('h1','','依頼受注'),ui('p','','依頼書を選び、条件を確かめてから実験室へ。'));box.append(hero);
  const tabs=ui('div','commission-filters');for(const [key,label]of [['all','すべて'],['build','制作'],['repair','修復'],['hunt','比較'],['optimize','最適化']]){const count=commissionPool().filter(p=>(key==='all'||activityFor(p)===key)).length;if(!count&&key!=='all')continue;const b=flowButton(label+' '+count,()=>commissionDesk(key));b.setAttribute('aria-pressed',filter===key);tabs.append(b);}box.append(tabs);
  const browser=ui('div','commission-browser'),list=ui('div','commission-list');list.setAttribute('aria-label','依頼一覧');for(const p of tasks)list.append(requestCard(p));browser.append(list);if(selected)browser.append(requestDetail(selected));box.append(browser);
  const extra=ui('details','additional-requests');extra.append(ui('summary','','追加依頼を生成する（ランダム）'));
  if(typeof randomPanel==='function'){extra.append(randomPanel('syntax'),randomPanel('semantics'));}box.append(extra);updatePlaces();
}
// 既存の入口も2つの場所へ統一し、判定や出題側のコードは変更しない。
homeScreen=()=>enterLaboratory('free');
problemList=(category,activity='all')=>commissionDesk(activity);
openProblem=id=>id==='free'?enterLaboratory('free'):acceptCommission(id);
const previousPlaceRender=renderFlow;
renderFlow=function(){
  previousPlaceRender();updatePlaces();const p=activeProblem();
  $('backToList').textContent=p?'依頼書':'依頼受注';$('challengeTitle').textContent=p?jobName(p)+' / '+p.title:'実験室 / 自由研究';
  $('toggleLabWorkspace').hidden=!LAB.activeId&&!p;
  $('toggleLabWorkspace').textContent=workspaceId()==='free'?'受注中の依頼へ':'自由研究へ';
  const ready=!!p&&checkedTask===p.id&&checkedCircuit===circuitSignature()&&assessment?.ok;
  $('submitCommission').hidden=!(FLOW.showResult&&ready);$('submitCommission').disabled=!!LAB.records[p?.id]?.submitted;
  $('submitCommission').textContent=LAB.records[p?.id]?.submitted?'提出済み':'提出して完了';
  $('nextProblem').hidden=true;$('resultList').textContent='依頼受注へ';
  if(FLOW.showResult&&ready){$('resultEyebrow').textContent=LAB.records[p.id]?.submitted?'COMPLETED':'VERIFIED';$('resultTitle').textContent=LAB.records[p.id]?.submitted?'提出しました':'検証に成功しました';$('continueEditing').textContent='実験を続ける';}
};
$('goLaboratory').onclick=()=>enterLaboratory();$('goCommissions').onclick=()=>commissionDesk(LAB.filter);
$('backToList').onclick=()=>commissionDesk(activeProblem()?activityFor(activeProblem()):'all',activeProblem()?.id);
$('resultList').onclick=()=>commissionDesk(LAB.filter);
$('toggleLabWorkspace').onclick=()=>enterLaboratory(workspaceId()==='free'?LAB.activeId:'free');
$('submitCommission').onclick=()=>{
  const p=activeProblem();if(!p||!assessment?.ok||checkedTask!==p.id||checkedCircuit!==circuitSignature())return;
  LAB.records[p.id]={...LAB.records[p.id],submitted:true};if(LAB.activeId===p.id)LAB.activeId='';rememberWorkspace();autoSave();saveLaboratory();renderFlow();
};
enterLaboratory(LAB.activeId||'free');
