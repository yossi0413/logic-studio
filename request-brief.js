/* 開始状態・操作・正解条件を依頼ごとに明示する。保存済みの再開も区別する。 */
function requestInstructions(problem){
  const structural=problem.category==='syntax';
  const buildClear=structural?'出力Yから読んだ式が、見本と同じ組み立てなら正解です。':'すべての入力の組合せで、目標と同じ0／1になれば正解です。';
  switch(problem.kind){
    case 'fill':return {start:'穴のある式が問題の一部として置かれています。「?」が'+problem.holes.length+'か所あります。',action:'「?」のブロックをクリックして、入れる結合子を選んでください。他のブロックや配線は動かしません。',clear:buildClear};
    case 'repair':return {start:'つなぎ方を間違えた式が問題の一部として置かれています。',action:'紫色の修理端子へ、正しい出力元からドラッグしてつなぎ直してください。',clear:buildClear};
    case 'counterexample':return {start:'調べるための式が用意されています。',action:'P・Qなどの入力をクリックして0／1を変え、前提がすべて1、結論が0になる組合せを探してください。Yは結論の値です。',clear:'見つけた入力で「検証」を押します。そのような入力が存在しないと思うときは、検証画面で「反例なし」と回答します。'};
    case 'difference':return {start:'比較する2つの式が用意されています。',action:'入力をクリックして0／1を変え、式Aと式Bの答えが異なる組合せを探してください。Yは式Aの値です。両方の値は真理値表でも見られます。',clear:'違いが出た入力で「検証」を押します。どの入力でも同じだと思うときは、検証画面で「違いなし」と回答します。'};
    case 'minimize':return {start:'簡約する前の式が問題の一部として置かれています。',action:'すべての入力で答えが変わらないように、結合子を減らしてください。未使用のブロックも数に含まれます。',clear:'元の式と全入力で同じ答えになり、結合子が'+problem.goalGates+'個以下なら正解です。'};
    case 'table':return {start:'初期状態は入力と出力Yだけです。',action:'下の目標表のとおりにYが0／1になる式を、結合子を追加して作ってください。最後の出力をYにつなぎます。',clear:buildClear};
    case 'equivalence':return {start:'初期状態は入力と出力Yだけです。',action:'使える結合子だけで、見本と同じ答えになる式を作ってください。'+(Number.isInteger(problem.maxGates)?'結合子は最大'+problem.maxGates+'個です。':''),clear:buildClear};
    default:return {start:'初期状態は入力と出力Yだけです。',action:'左から結合子を追加して、見本と同じ組み立ての式を作ってください。最後の出力をYにつなぎます。',clear:buildClear};
  }
}
function savedRequestGraph(id){try{if(!workspaceCache[id])return null;const g=LogicGraph.import(workspaceCache[id]);return g.gameTask===id?g:null;}catch(error){return null;}}
function startRequest(id,mode){
  if(LAB.activeId&&LAB.activeId!==id){acceptCommission(id);return;}
  const p=findProblem(id);if(!p)return;
  acceptCommission(id);if(LAB.activeId!==id)return;
  if(mode==='fresh'){
    // 古い作業は履歴へ保存してから、依頼が指定する初期状態を作る。
    autoSave();checkedCircuit='';checkedTask='';assessment=null;FLOW.showResult=false;change(()=>{S.graph=blankProblem(p);S.selection.clear();S.hover=null;S.pan={x:0,y:0};S.zoom=1;S.inputScroll=0;});
    if(isChallenge(p))fitWorkspace();
  }
}
function briefBlock(label,text){const section=ui('div','request-explanation');section.append(ui('h3','',label),ui('p','',text));return section;}
function requestTarget(problem){
  const box=ui('div','request-target');
  if(problem.kind==='counterexample'){
    problem.premises.forEach((f,i)=>box.append(ui('small','','前提'+(i+1)),ui('div','request-formula',f)));box.append(ui('small','','結論'),ui('div','request-formula',problem.conclusion));
  }else if(problem.kind==='difference'){
    box.append(ui('small','','式A'),ui('div','request-formula',problem.formulaA),ui('small','','式B'),ui('div','request-formula',problem.formulaB));
  }else if(problem.kind==='table'){
    box.append(ui('small','','目標の真理値表'));const table=document.createElement('table'),head=table.createTHead().insertRow();[...problem.inputs,'目標Y'].forEach(name=>tableCell(head,'th',name));const body=table.createTBody();for(const row of targetRows(problem)){const tr=body.insertRow();for(const name of problem.inputs)tableCell(tr,'td',Number(row.values[name]));tableCell(tr,'td',Number(row.expected));}box.append(table);
  }else{
    box.append(ui('small','',problem.kind==='minimize'?'この式を小さくしてください':'目標の式'),ui('div','request-formula',problem.kind==='minimize'?problem.startFormula:problem.target));
  }
  return box;
}
function readableRequest(problem){
  const instructions=requestInstructions(problem),saved=savedRequestGraph(problem.id),active=LAB.activeId===problem.id;
  const paper=ui('div','request-detail letter-open'),scroll=ui('div','letter-scroll'),actions=ui('div','letter-actions');
  scroll.append(ui('small','request-kicker',jobName(problem)+'の依頼'),ui('h2','',problem.title));
  if(saved&&!active)scroll.append(ui('p','saved-request-note','保存した作業があります。'));
  scroll.append(briefBlock('最初の状態',instructions.start),requestTarget(problem),briefBlock('あなたがすること',instructions.action),briefBlock('正解になる条件',instructions.clear));
  if(problem.allowed)scroll.append(briefBlock('使える結合子',problem.allowed.map(t=>GATES[t].symbol+' '+t).join(' ／ ')));
  if(Number.isInteger(problem.maxGates))scroll.append(ui('p','request-limit','結合子：最大'+problem.maxGates+'個'));
  const hint=ui('details','letter-hint');hint.append(ui('summary','','ヒント'),ui('p','',problem.hint));hint.ontoggle=()=>{if(hint.open){FLOW.progress[problem.id]={...FLOW.progress[problem.id],hint:true};saveProgress();}};scroll.append(hint);
  if(active)actions.append(flowButton('作業に戻る',()=>startRequest(problem.id,'resume'),'accept-button'));
  else if(saved){actions.append(flowButton('保存した作業の続きから',()=>startRequest(problem.id,'resume'),'accept-button'),flowButton('初期状態から始める',()=>startRequest(problem.id,'fresh'),'fresh-request'));}
  else actions.append(flowButton('この内容で始める',()=>startRequest(problem.id,'fresh'),'accept-button'));
  if(LAB.activeId&&!active){for(const button of actions.children){button.disabled=true;button.title='受注中の依頼を提出または辞退してください';}}
  actions.append(flowButton('手紙を閉じる',()=>{LETTER.openedId='';commissionDesk(LAB.filter,problem.id);},'close-letter'));paper.append(scroll,actions);return paper;
}
const previousBriefDetail=requestDetail;requestDetail=function(problem){return LETTER.openedId===problem.id?readableRequest(problem):previousBriefDetail(problem);};
