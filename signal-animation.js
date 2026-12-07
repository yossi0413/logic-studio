/* 入力ごとに、依存順で信号を流す検証演出。論理式・履歴は書き換えない。 */
var SIGNAL_RUN={running:false,cancelled:false,skip:false,nodeValues:new Map(),depths:new Map(),wave:-1,waveMs:500,history:[],wake:null,timer:null,locks:new Map()};
function wakeSignalWait(){if(SIGNAL_RUN.timer){clearTimeout(SIGNAL_RUN.timer);SIGNAL_RUN.timer=null;}if(SIGNAL_RUN.wake){const wake=SIGNAL_RUN.wake;SIGNAL_RUN.wake=null;wake();}}
function signalWait(ms){return new Promise(resolve=>{SIGNAL_RUN.wake=resolve;SIGNAL_RUN.timer=setTimeout(()=>{SIGNAL_RUN.timer=null;SIGNAL_RUN.wake=null;resolve();},ms);});}
function cancelSignalTest(){SIGNAL_RUN.cancelled=true;wakeSignalWait();}
function skipSignalTest(){SIGNAL_RUN.skip=true;wakeSignalWait();}
function signalPointerGuard(e){if(!SIGNAL_RUN.running)return false;if(!e.target.closest('#signalTestPanel'))e.preventDefault();return true;}
function signalKeyGuard(e){if(!SIGNAL_RUN.running)return false;if(e.key==='Escape'){e.preventDefault();cancelSignalTest();}else if(['Delete','Backspace'].includes(e.key)||e.ctrlKey||e.metaKey)e.preventDefault();return true;}
function lockSignalControls(){
  const controls=new Set([...document.querySelectorAll('#palette button, #logicBar button, #requestBar button, #menu button, #zoomControls button, #addInput'),$('verifyRequest'),$('submitRequest'),$('mailboxButton'),$('verifyAll'),$('syntax'),$('semantics')]);
  for(const button of controls){if(!SIGNAL_RUN.locks.has(button))SIGNAL_RUN.locks.set(button,button.disabled);button.disabled=true;}
  $('logicBar').dataset.testing='true';board.dataset.testing='true';
}
function restoreSignalControls(){for(const [button,disabled]of SIGNAL_RUN.locks)button.disabled=disabled;SIGNAL_RUN.locks.clear();$('logicBar').dataset.testing='false';board.dataset.testing='false';}
function applySignalLayer(){
  if(!SIGNAL_RUN.running)return;
  for(const el of document.querySelectorAll('#world .node'))el.classList.toggle('signal-node-reached',SIGNAL_RUN.depths.get(Number(el.dataset.key.slice(2)))===SIGNAL_RUN.wave);
  const world=$('world');
  for(const edge of S.graph.edges){
    if(SIGNAL_RUN.depths.get(edge.from)!==SIGNAL_RUN.wave)continue;
    const value=SIGNAL_RUN.nodeValues.get(edge.from),a=point(S.graph.get(edge.from),'out'),b=point(S.graph.get(edge.to),'in',edge.port),d=pathData(route(a,b));
    const pulse=svg('g',{class:'signal-pulse','pointer-events':'none','aria-hidden':'true'}),color=signal(value??null).color;
    pulse.append(value===true?svg('circle',{r:9,fill:color}):svg('rect',{x:-9,y:-9,width:18,height:18,rx:value===null?1:4,fill:color}));
    pulse.append(svg('text',{x:0,y:4,'text-anchor':'middle','font-size':12,'font-family':'system-ui','font-weight':700,fill:'#102139'},value===null?'?':Number(value)));
    pulse.append(svg('animateMotion',{path:d,dur:Math.max(1,SIGNAL_RUN.waveMs)+'ms',calcMode:'linear',fill:'freeze'}));world.append(pulse);
  }
}
const beforeSignalRender=render;render=function(){beforeSignalRender();if(SIGNAL_RUN.running){applySignalLayer();lockSignalControls();}};
function updateSignalHistory(){const box=$('signalTestHistory');box.replaceChildren();for(const row of SIGNAL_RUN.history.slice(-12)){const tag=document.createElement('span');tag.className=row.candidate?(row.ok?'case-candidate':'case-neutral'):(row.ok?'case-ok':'case-bad');tag.textContent=row.bits+' '+(row.candidate?(row.ok?'◇':'–'):(row.ok?'✓':'×'));box.append(tag);}}
const beforeAnimatedVerify=$('verifyRequest').onclick;
async function runSignalValidation(options={}){
  if(SIGNAL_RUN.running||!LAB.activeId||S.gesture)return {started:false};
  if(workspaceId()!==LAB.activeId)enterLaboratory(LAB.activeId);
  const problem=activeProblem(),graph=S.graph,original={values:values(),mode:S.mode,selection:new Set(S.selection),hover:S.hover};
  SIGNAL_RUN.originalValues={...original.values};
  const cases=makeSignalCases(graph,problem,{targetRows,parseFormula,evaluateFormula}),depths=signalDepths(graph),maximum=Math.max(0,...depths.values());
  const reduced=options.reducedMotion??!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const pause=options.pause||signalWait;
  SIGNAL_RUN.running=true;SIGNAL_RUN.cancelled=false;SIGNAL_RUN.skip=reduced;SIGNAL_RUN.history=[];SIGNAL_RUN.depths=depths;SIGNAL_RUN.nodeValues=new Map();SIGNAL_RUN.wave=-1;
  S.mode='semantics';S.selection.clear();S.hover=null;$('signalTestPanel').hidden=false;updateSignalHistory();lockSignalControls();$('stopSignalTest').focus();
  let error=null;
  try{
    for(let index=0;index<cases.length;index++){
      if(SIGNAL_RUN.cancelled||SIGNAL_RUN.skip)break;
      const row=cases[index];for(const n of inputs())n.value=row.values[n.id];SIGNAL_RUN.nodeValues=new Map();
      $('signalTestProgress').textContent='入力テスト '+(index+1)+' / '+cases.length;
      $('signalTestMessage').textContent=Object.entries(row.labels).map(([label,v])=>label+'='+Number(v)).join('  ')+' の信号を流しています。';
      for(let wave=0;wave<=maximum;wave++){
        if(SIGNAL_RUN.cancelled||SIGNAL_RUN.skip)break;
        SIGNAL_RUN.wave=wave;
        for(const n of graph.nodes)if(depths.get(n.id)===wave)SIGNAL_RUN.nodeValues.set(n.id,graph.evaluate(graph.tree(n.id),row.values));
        const speed=Number($('signalSpeed').value)||1;SIGNAL_RUN.waveMs=(options.waveMs??Math.max(50,Math.min(500,28000/(cases.length*(maximum+1)))))/speed;
        render();await pause(SIGNAL_RUN.waveMs);
      }
      if(SIGNAL_RUN.cancelled||SIGNAL_RUN.skip)break;
      SIGNAL_RUN.history.push(row);updateSignalHistory();
      const outcome=row.candidate?(row.ok?'条件を満たす入力です。':'この入力では条件を満たしません。'):(row.actual===null?'? 未確定':row.ok?'✓ 出力一致':'× 出力が違います');
      $('signalTestMessage').textContent=row.bits+' → Y='+ (row.actual===null?'?':Number(row.actual))+(row.expected!==null?' ／ 目標 '+Number(row.expected):'')+'  '+outcome;
      await pause(options.holdMs??Math.min(450,10000/cases.length));
    }
  }catch(e){error=e;}
  finally{
    wakeSignalWait();SIGNAL_RUN.running=false;
    if(S.graph===graph)for(const n of inputs())n.value=original.values[n.id];
    S.mode=original.mode;S.selection=original.selection;S.hover=original.hover;
    restoreSignalControls();$('signalTestPanel').hidden=true;render();
  }
  if(error){status('検証演出を中断しました：'+error.message);return {started:true,error:error.message};}
  if(SIGNAL_RUN.cancelled){$('verifyRequest').focus();return {started:true,cancelled:true};}
  beforeAnimatedVerify();
  if(!isHunter(problem)&&!SIGNAL_RUN.skip)$('verificationSummary').textContent='出力一致 '+SIGNAL_RUN.history.filter(r=>r.ok).length+' / '+cases.length+'。'+assessment.message;
  return {started:true,cancelled:false,skipped:SIGNAL_RUN.skip,tested:SIGNAL_RUN.history.length};
}
$('verifyRequest').onclick=()=>runSignalValidation();$('stopSignalTest').onclick=cancelSignalTest;$('skipSignalTest').onclick=skipSignalTest;
// タブを閉じる際の自動保存にも、演出開始前の入力値を使う。
const beforeSignalSave=autoSave;autoSave=function(){if(!SIGNAL_RUN.running)return beforeSignalSave();const current=values();try{if(SIGNAL_RUN.originalValues)for(const n of inputs())n.value=SIGNAL_RUN.originalValues[n.id];beforeSignalSave();}finally{for(const n of inputs())n.value=current[n.id];}};
