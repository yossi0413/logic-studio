/* ランダム出題の入口。固定問題と同じキャンバス・判定・保存を使う。 */
let randomPreferences={difficulty:'easy',kind:'table'};
try{const p=JSON.parse(localStorage.getItem('logic-studio-random-preferences-v1')||'null');if(p&&['easy','medium','hard'].includes(p.difficulty)&&['table','equiv'].includes(p.kind))randomPreferences=p;}catch(error){}
function randomSelect(options,value,label){const select=ui('select','');select.setAttribute('aria-label',label);for(const [v,text]of options){const opt=ui('option','',text);opt.value=v;select.append(opt);}select.value=value;return select;}
const recentRandom={};
function randomFingerprint(problem){return problem.kind==='reproduce'?problem.target:JSON.stringify([problem.allowed,targetRows(problem).map(r=>Number(r.expected))]);}
function startRandom(kind,difficulty){
  let seed=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;
  const key=kind+'-'+difficulty,recent=recentRandom[key]||[],current=activeProblem();let problem;
  for(let attempt=0;attempt<50;attempt++,seed=(seed+1)>>>0){
    if(PROBLEMS.some(p=>p.id==='random-v1-'+kind+'-'+difficulty+'-'+seed))continue;
    problem=generateProblem(kind,difficulty,seed);const fingerprint=randomFingerprint(problem);
    if(!recent.includes(fingerprint)&&(!current?.random||randomFingerprint(current)!==fingerprint))break;
  }
  if(!problem)return;
  recentRandom[key]=[...recent,randomFingerprint(problem)].slice(-3);
  PROBLEMS.push(problem);openProblem(problem.id);
}
function randomPanel(category){
  const panel=ui('section','random-panel');panel.append(ui('small','','何度でも練習'),ui('h2','','ランダムチャレンジ'),ui('p','',category==='syntax'?'式の組み立てを練習':'真理値表・同値な式を練習'));
  const controls=ui('div','random-controls');
  const difficulty=randomSelect([['easy','入門 · 入力2個'],['medium','標準 · 入力3個'],['hard','発展 · 入力4個']],randomPreferences.difficulty,'ランダム問題の難易度');controls.append(difficulty);
  const kind=randomSelect([['table','真理値表パズル'],['equiv','制限付き同値回路']],randomPreferences.kind,'問題の種類');if(category==='semantics')controls.append(kind);
  controls.append(flowButton('ランダムで挑戦',()=>{
    randomPreferences={difficulty:difficulty.value,kind:kind.value};try{localStorage.setItem('logic-studio-random-preferences-v1',JSON.stringify(randomPreferences));}catch(error){}
    startRandom(category==='syntax'?'syntax':kind.value,difficulty.value);
  },'random-start'));
  controls.append(flowButton('問題コードから開く',()=>{
    const code=prompt('問題コードを入力してください','');if(code===null)return;
    try{const problem=findProblem(code.trim());if(!problem?.random){alert('ランダム問題のコードを確認してください');return;}openProblem(problem.id);}catch(error){alert('問題コードを確認してください');}
  }));panel.append(controls);
  const drafts=Object.keys(workspaceCache).filter(id=>id.startsWith('random-v1-')&&hasDraft(id)).reverse().filter(id=>findProblem(id)?.category===category).slice(0,3);
  if(drafts.length){const resumes=ui('div','random-resume');resumes.append(ui('small','','作りかけ：'));for(const id of drafts){const p=findProblem(id);resumes.append(flowButton(p.title+' · '+taskKind(p),()=>openProblem(id)));}panel.append(resumes);}
  return panel;
}
const fixedFlowRender=renderFlow;renderFlow=function(){
  fixedFlowRender();const p=activeProblem();$('randomCode').hidden=!p?.random;if(!p?.random)return;
  $('randomCode').textContent='問題コード：'+p.id;
  if(FLOW.showResult&&checkedTask===p.id&&checkedCircuit===circuitSignature()&&assessment?.ok){$('nextProblem').hidden=false;$('nextProblem').disabled=false;$('nextProblem').textContent='同じ難易度でもう1問';}
};
const fixedNextProblem=$('nextProblem').onclick;$('nextProblem').onclick=()=>{
  const p=activeProblem();if(p?.random){if(assessment?.ok&&checkedTask===p.id&&checkedCircuit===circuitSignature())startRandom(p.randomSpec.kind,p.randomSpec.difficulty);return;}
  fixedNextProblem();
};
