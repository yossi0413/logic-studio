/* 画面の流れ。回路の操作・描画は共通エディターへ委譲する。 */
const FLOW={screen:'home',category:'syntax',showResult:false,progress:{}};
try{const saved=JSON.parse(localStorage.getItem('logic-studio-learning-progress-v1')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))FLOW.progress=saved;}catch(error){}
function saveProgress(){try{localStorage.setItem('logic-studio-learning-progress-v1',JSON.stringify(FLOW.progress));}catch(error){saveMessage('進行を保存できません・回路はJSON保存してください');}}
function ui(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function flowButton(label,fn,cls=''){const b=ui('button',cls,label);b.onclick=fn;return b;}
function categoryName(category){return category==='syntax'?'構文論':'意味論';}
function taskKind(problem){return {reproduce:'論理式再現',table:'真理値表パズル',equivalence:'制限付き同値回路',fill:'穴埋め',repair:'回路修理',counterexample:'反例ハンター',difference:'違いハンター',minimize:'回路最小化'}[problem.kind]||'課題';}
function activityFor(problem){return ['fill','repair'].includes(problem.kind)?'repair':['counterexample','difference'].includes(problem.kind)?'hunt':problem.kind==='minimize'?'optimize':'build';}
function nextFixedProblem(problem){const list=PROBLEMS.filter(p=>p.category===problem.category&&!p.random&&activityFor(p)===activityFor(problem));return list[list.findIndex(p=>p.id===problem.id)+1];}
function hasDraft(id){const data=workspaceCache[id];return !!data&&(data.edges?.length>0||data.nodes?.some(n=>GATES[n.type]));}
function showScreen(screen){FLOW.screen=screen;if($('gatePicker'))$('gatePicker').hidden=true;if(screen!=='play')$('gameHub').scrollTop=0;$('gameHub').hidden=screen==='play';$('editorHeader').hidden=screen!=='play';$('editorMain').hidden=screen!=='play';}
function homeScreen(){rememberWorkspace();FLOW.showResult=false;showScreen('home');const box=$('hubContent');box.replaceChildren();
  box.append(ui('small','hub-kicker','LOGIC STUDIO / PLAY'),ui('h1','','論理を、組み立てよう。'),ui('p','hub-intro','同じ式を作る。違う形で、同じ意味を作る。自分の手で確かめる学習ゲームです。'));
  const cards=ui('div','mode-cards');
  for(const [category,title,subtitle,detail]of [['syntax','構文論','式の「組み立て方」を考える','式を作り、穴埋めや修理を通して、結合子と組み立て順を確かめます。'],['semantics','意味論','式の「働き」を考える','同じ働きを作る・直す・反例を見つける・回路を小さくする問題に挑戦します。'],['free','自由設計','好きな回路を試す','目標や判定に縛られず、ゲートをつないで実験できます。']]){
    const card=flowButton('',()=>category==='free'?openProblem('free'):problemList(category),'mode-card');card.append(ui('small','',subtitle),ui('h2','',title),ui('p','',detail));
    if(category!=='free'){const tasks=PROBLEMS.filter(p=>p.category===category&&!p.random),count=tasks.filter(p=>FLOW.progress[p.id]?.cleared).length;card.append(ui('span','mode-count',count+' / '+tasks.length+' 問クリア'));}else card.append(ui('span','mode-count',hasDraft('free')?'つづきから':'はじめる'));
    cards.append(card);
  }box.append(cards);
  const current=workspaceId();if(current!=='free'&&hasDraft(current))box.append(flowButton('作りかけの「'+activeProblem().title+'」を続ける',()=>openProblem(current),'resume-button'));
  box.append(ui('p','hub-note','時間制限はありません。ヒントを見ても、何度試しても大丈夫です。'));
}
function problemList(category,activity='all'){rememberWorkspace();FLOW.category=category;FLOW.activity=activity;FLOW.showResult=false;showScreen('list');const box=$('hubContent');box.replaceChildren();box.append(flowButton('モード選択へ',homeScreen,'back-button'),ui('small','hub-kicker',categoryName(category)+' / 問題一覧'),ui('h1','',categoryName(category)+'に挑戦'),ui('p','hub-intro',category==='syntax'?'式の構造を、作る・直す操作で確かめます。':'同じ働きを作る・配線を直す・反例を探す・回路を小さくする問題を選べます。'));
  const tabs=ui('div','activity-tabs');
  for(const [key,label]of [['all','すべて'],['build','作る'],['repair','直す'],['hunt','見つける'],['optimize','磨く']]){
    const count=PROBLEMS.filter(p=>p.category===category&&!p.random&&(key==='all'||activityFor(p)===key)).length;
    if(!count)continue;const tab=flowButton(label+'（'+count+'）',()=>problemList(category,key));tab.setAttribute('aria-pressed',key===activity);tabs.append(tab);
  }box.append(tabs);box.append(ui('p','hub-note',activity==='repair'?'直す：穴のゲートを選ぶ、または指定端子の配線を修理します。':activity==='hunt'?'見つける：入力を変えて反例や出力の違いを探します。存在しないという回答もできます。':activity==='optimize'?'磨く：出力の意味を保ちながら、目標のゲート数以下に減らします。':'作る・直す・見つける・磨くから、練習する操作を選べます。'));
  if((activity==='all'||activity==='build')&&typeof randomPanel==='function')box.append(randomPanel(category));
  const list=ui('div','problem-grid');for(const [i,p]of PROBLEMS.filter(p=>p.category===category&&!p.random&&(activity==='all'||activityFor(p)===activity)).entries()){
    const record=FLOW.progress[p.id]||{},card=flowButton('',()=>openProblem(p.id),'problem-card');
    card.append(ui('small','',taskKind(p)+' · '+(p.maxGates?'ゲート制限あり':'入力'+p.inputs.length+'個')),ui('h2','',p.title),ui('p','',p.goal),ui('span',record.cleared?'task-state cleared':'task-state',record.cleared?'クリア済み'+(record.hint?' · ヒント利用':''):hasDraft(p.id)?'作りかけ · つづきから':'挑戦する'));list.append(card);
  }box.append(list);
}
function openProblem(id){showScreen('play');FLOW.showResult=false;switchWorkspace(id);render();if(isChallenge(activeProblem()))fitWorkspace();}
function renderFlow(){
  const problem=activeProblem();$('challengeTitle').textContent=problem?categoryName(problem.category)+' / '+problem.title:'自由設計';$('backToList').textContent=problem?'問題一覧':'モード選択';
  const fresh=!!problem&&checkedTask===problem.id&&checkedCircuit===circuitSignature();
  $('resultCard').hidden=!(FLOW.screen==='play'&&FLOW.showResult&&fresh);
  $('gameFeedback').hidden=!$('resultCard').hidden;
  if(!fresh||!FLOW.showResult)return;
  $('resultEyebrow').textContent=assessment.ok?'CLEAR':'もう一度、確かめよう';$('resultTitle').textContent=assessment.ok?'できました！':'ここを見直してみよう';
  let message=assessment.message;
  if(assessment.mismatch){const m=assessment.mismatch;message+=' 違う場所：'+(m.path.length?m.path.map(i=>'入力'+(i+1)).join(' → '):'出力の直前')+'。目標は '+(GATES[m.expected]?.symbol||m.expected)+'、現在は '+(m.actual==='MISSING'?'未接続':GATES[m.actual]?.symbol||m.actual)+' です。';}
  $('resultExplanation').textContent=message;
  const next=nextFixedProblem(problem);
  $('nextProblem').textContent='次の問題';$('nextProblem').hidden=!assessment.ok||!next;$('nextProblem').disabled=!assessment.ok||!next;
  $('continueEditing').textContent=assessment.ok?'入力を変えて確かめる':'回路を直す';
  $('tryCounterexample').hidden=assessment.ok||!(assessment.mismatch||assessment.rows?.some(r=>r.actual!==r.expected));
  $('tryCounterexample').textContent=problem.category==='syntax'?'違う部分を確認':'不一致の入力を試す';
}
const learningRender=renderLearning;renderLearning=function(){learningRender();renderFlow();};
const priorAutoSave=autoSave;autoSave=function(){priorAutoSave();rememberWorkspace();};
const priorCheck=$('checkGame').onclick;$('checkGame').onclick=()=>{
  priorCheck();const problem=activeProblem();if(!problem)return;
  if(assessment.ok){FLOW.progress[problem.id]={...FLOW.progress[problem.id],cleared:true};saveProgress();}
  FLOW.showResult=true;renderFlow();$('results').scrollTop=0;
};
$('backToList').onclick=()=>activeProblem()?problemList(activeProblem().category,activityFor(activeProblem())):homeScreen();
$('resultList').onclick=()=>problemList(activeProblem().category,activityFor(activeProblem()));
$('continueEditing').onclick=()=>{FLOW.showResult=false;renderFlow();board.focus();};
$('nextProblem').onclick=()=>{const p=activeProblem();if(!p||!assessment?.ok||checkedCircuit!==circuitSignature())return;const next=nextFixedProblem(p);if(next)openProblem(next.id);};
$('tryCounterexample').onclick=()=>{
  if(assessment.mismatch){let id=S.graph.incoming(output().id,0)?.from;for(const port of assessment.mismatch.path)id=S.graph.incoming(id,port)?.from;S.selection=new Set([nodeKey(id??output().id)]);S.hover=null;S.mode='syntax';render();if(id&&GATES[S.graph.get(id)?.type])fitWorkspace();}
  else{const row=assessment.rows.find(r=>r.actual!==r.expected);if(row){change(()=>inputs().forEach(n=>n.value=row.values[n.label]));S.mode='semantics';render();}}
};
$('gameHint').ontoggle=()=>{const p=activeProblem();if(p&&$('gameHint').open){FLOW.progress[p.id]={...FLOW.progress[p.id],hint:true};saveProgress();}};
homeScreen();
