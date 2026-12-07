const assert=require('node:assert/strict');
const {LogicGraph,GATES}=require('./logic.js');
for(const [type,expected] of Object.entries({AND:[true,false,false,false],OR:[true,true,true,false],IMPLY:[true,false,true,true],IFF:[true,false,false,true]})){const g=new LogicGraph(),a=g.add('INPUT',{label:'P'}),b=g.add('INPUT',{label:'Q'}),gate=g.add(type),out=g.add('OUTPUT');g.connect(a.id,gate.id,0);g.connect(b.id,gate.id,1);g.connect(gate.id,out.id,0);assert.deepEqual(g.truthTable(out.id).map(r=>r.result),expected);assert.throws(()=>g.add('OUTPUT'));const before=JSON.stringify(g.export());assert.throws(()=>g.connect(gate.id,gate.id,0));assert.equal(JSON.stringify(g.export()),before);const c=g.add('NOT');g.connect(gate.id,c.id,0);assert.throws(()=>g.connect(c.id,gate.id,0));g.connect(b.id,gate.id,0);assert.equal(g.edges.filter(e=>e.to===gate.id&&e.port===0).length,1);assert.equal(LogicGraph.import(JSON.parse(JSON.stringify(g.export()))).expression(g.tree(out.id)),g.expression(g.tree(out.id)));}
{const g=new LogicGraph(),n=g.add('NOT'),o=g.add('OUTPUT');g.connect(n.id,o.id,0);assert.equal(g.evaluate(g.tree(o.id),{}),null);n.alias='補題';assert.equal(g.expression(g.tree(o.id)),'補題');assert.equal(g.expression(g.tree(o.id),false),'¬?');g.remove(o.id);assert.ok(g.get(o.id));assert.throws(()=>LogicGraph.import({nodes:[{id:1,type:'OUTPUT'},{id:2,type:'OUTPUT'}],edges:[]}));}
{const g=new LogicGraph(),a=g.add('INPUT',{label:'P'}),n=g.add('NOT'),o=g.add('OUTPUT');g.connect(a.id,n.id,0);g.connect(n.id,o.id,0);assert.deepEqual(g.truthTable(o.id).map(r=>r.result),[false,true]);}
{const g=new LogicGraph(),a=g.add('INPUT',{label:'P'}),n=g.add('NOT'),o=g.add('OUTPUT');g.connect(a.id,n.id,0);g.connect(n.id,o.id,0);assert.deepEqual(g.truthTable(o.id).map(r=>r.result),[false,true]);}
console.log('PASS: 全ゲート真理値表、循環拒否・原子性、端子置換、保存往復、未確定、部分式名、単一出力');
// ブラウザの代替ではなく、DOMを最小限に模した編集ロジックの単体テスト。
const vm=require('node:vm'),fs=require('node:fs');
class El{constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.handlers={};this.attrs={};this.hidden=false;this.className='';this.clientWidth=1000;this.clientHeight=500;}setAttribute(k,v){this.attrs[k]=v;}append(...es){this.children.push(...es);}replaceChildren(...es){this.children=es;}addEventListener(k,f){this.handlers[k]=f;}createTHead(){const x=new El('thead');this.append(x);return x;}createTBody(){const x=new El('tbody');this.append(x);return x;}insertRow(){const x=new El('tr');this.append(x);return x;}insertCell(){const x=new El('td');this.append(x);return x;}getBoundingClientRect(){return{left:0,top:0,width:1000,height:500};}focus(){}setPointerCapture(){}hasPointerCapture(){return false;}click(){}closest(sel){return this.matches?.[sel]||null;}}
const els={};for(const id of ['traceInfo','zoomControls','zoomOut','zoomIn','zoomLevel','zoomFit','saveState','addInput','legend','board','canvas','world','expression','definitions','status','syntax','semantics','truthPanel','truth','palette','file','context','menu'])els[id]=new El();const doc={getElementById:id=>els[id],createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),querySelectorAll:()=>[],handlers:{},addEventListener(k,f){this.handlers[k]=f;},elementFromPoint:()=>doc.hit};const ctx=vm.createContext({document:doc,window:{addEventListener(){}},console,Blob,URL,setTimeout,localStorage:{items:new Map(),getItem(k){return this.items.get(k)||null;},setItem(k,v){this.items.set(k,v);}},innerWidth:1200,innerHeight:900,prompt:()=> '補題'});for(const f of ['logic.js','state.js','render.js','interaction.js','app.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);
assert.equal(run('S.graph.nodes.length'),4);assert.equal(els.expression.textContent,'(P ∧ Q)');run("S.mode='semantics';render()");assert.equal(els.truth.children[0].children[1].children.length,4);
run("S.selection=new Set([nodeKey(3),edgeKey(S.graph.edges[0])]);removeSelection()");assert.equal(run('S.graph.nodes.length'),3);assert.equal(run('S.graph.edges.length'),0);run('historyStep()');assert.equal(run('S.graph.edges.length'),3);run('historyStep(true)');assert.equal(run('S.graph.nodes.length'),3);run('historyStep()');
run("S.selection=new Set([nodeKey(3)]);renameNode()");assert.equal(run('S.graph.get(3).alias'),'補題');run('historyStep()');assert.equal(run('S.graph.get(3).alias||""'),'');
function event(target,x,y,extra={}){return{target,clientX:x,clientY:y,button:0,pointerId:1,preventDefault(){},...extra};}
const blank=new El(),node=new El();node.dataset.key='n:3';node.matches={'[data-key]':node};els.board.handlers.pointerdown(event(node,350,160));els.board.handlers.pointermove(event(blank,400,210));els.board.handlers.pointerup(event(blank,400,210));assert.equal(run('S.graph.get(3).x'),390);run('historyStep()');assert.equal(run('S.graph.get(3).x'),340);
run("S.tool='select'");els.board.handlers.pointerdown(event(blank,0,0));els.board.handlers.pointermove(event(blank,500,350));els.board.handlers.pointerup(event(blank,500,350));assert.ok(run('S.selection.has("n:1")&&S.selection.has("n:2")&&S.selection.has("n:3")'));assert.ok(run('[...S.selection].some(k=>k.startsWith("e:"))'));
const edge=new El();edge.dataset.key='e:1:3:0';edge.matches={'[data-key]':edge};els.board.handlers.pointerdown(event(edge,250,114,{shiftKey:true}));els.board.handlers.pointerup(event(blank,250,114));assert.equal(run('S.selection.has("e:1:3:0")'),false);
run('S.space=true');els.board.handlers.pointerdown(event(blank,0,0));els.board.handlers.pointermove(event(blank,80,90));els.board.handlers.pointerup(event(blank,80,90));assert.equal(run('S.pan.x'),80);run('S.space=false;S.pan={x:0,y:0}');
run('S.graph.edges=[];render()');const out=new El(),inp=new El();out.dataset={node:'1',kind:'out',port:'0'};out.matches={'[data-kind]':out};inp.dataset={node:'3',kind:'in',port:'0'};inp.matches={'[data-kind]':inp};doc.hit=inp;els.board.handlers.pointerdown(event(out,170,126));els.board.handlers.pointermove(event(blank,340,174));els.board.handlers.pointerup(event(inp,340,174));assert.equal(run('S.graph.edges.length'),1);run('historyStep()');assert.equal(run('S.graph.edges.length'),0);
let prevented=false;doc.handlers.keydown({target:blank,key:'Backspace',preventDefault(){prevented=true;}});assert.ok(prevented);run("addNode('OR',{x:200,y:200})");assert.equal(run('S.graph.nodes.length'),5);run('historyStep()');assert.equal(run('S.graph.nodes.length'),4);
run("S.mode='semantics';S.mono=true;render()");assert.equal(run('signal(false).dash'),'10 6');assert.equal(run('signal(null).dash'),'1 6');assert.equal(run('signal(true).dash'),'');assert.equal(run('signal(true).color'),run('signal(false).color'));
console.log('PASS: 起動、意味切替、真理値表、混合選択削除、Undo/Redo、命名、移動履歴、ノードと線の範囲選択、Shift解除、パン、端子接続、Backspace、追加、モノクロ線種');
const fixedBefore=run('JSON.stringify([position(S.graph.get(1)),position(output())])');
const gateBefore=run('position(S.graph.get(3)).x');
run("S.tool='pan';S.pan={x:0,y:0}");
els.board.handlers.pointerdown(event(blank,500,400));els.board.handlers.pointermove(event(blank,600,450));els.board.handlers.pointerup(event(blank,600,450));
assert.equal(run('S.pan.x'),100);assert.equal(run('JSON.stringify([position(S.graph.get(1)),position(output())])'),fixedBefore);assert.equal(run('position(S.graph.get(3)).x'),gateBefore+100);
const inputBefore=run('JSON.stringify(S.graph.get(1))');const fixedEl=new El();fixedEl.dataset.key='n:1';fixedEl.matches={'[data-key]':fixedEl};els.board.handlers.pointerdown(event(fixedEl,20,60));els.board.handlers.pointermove(event(blank,200,200));els.board.handlers.pointerup(event(blank,200,200));assert.equal(run('JSON.stringify(S.graph.get(1))'),inputBefore);
console.log('PASS: 背景ドラッグで中央のみ移動、入出力の画面位置固定、入力ドラッグ移動拒否');

run("S.mode='syntax';S.mono=false;render()");assert.equal(els.legend.hidden,true);
assert.equal(run("new Set(Object.values(SHAPES)).size"),7);
assert.equal(run("nodeBody({type:'AND'}).attrs.style"),'fill:url(#finish-AND)');
run("S.mode='semantics';render()");assert.equal(els.legend.hidden,false);assert.equal(run("nodeBody({type:'AND'}).attrs.style"),'fill:url(#finish-ivory)');
run("S.graph=initialGraph();S.inputScroll=0;render()");assert.equal(els.addInput.style.top,'234px');els.addInput.onclick();assert.equal(run('inputs().length'),3);
console.log('PASS: 入力列末尾の追加操作、構文時の凡例非表示、5種類の輪郭、構文と意味の色分離');

run("S.graph=initialGraph();S.pan={x:0,y:0};S.graph.get(3).type='IMPLY';render()");
assert.equal(run("point(S.graph.get(3),'in',0).x"),340);
assert.equal(run("point(S.graph.get(3),'in',0).y"),186);
assert.equal(run("point(S.graph.get(3),'in',1).x"),390);
assert.equal(run("point(S.graph.get(3),'in',1).y"),222);
assert.equal(run("point(S.graph.get(3),'in',1).side"),'bottom');
run("var bottomPath=route(point(S.graph.get(2),'out'),point(S.graph.get(3),'in',1))");
assert.equal(run('bottomPath.at(-2).x'),run('bottomPath.at(-1).x'));
assert.ok(run('bottomPath.at(-2).y>bottomPath.at(-1).y'));
console.log('PASS: IMPLYの左前件・下後件・右出力、下から端子に入る直角配線');
// グループは部分式名・履歴・保存をまとめて確認する。
run("S.graph=initialGraph();S.selection=new Set(['n:3']);groupSelection()");
assert.equal(run('S.graph.groups.length'),1);assert.equal(run('S.graph.groups[0].name'),'補題');assert.equal(run('S.graph.expression(S.graph.tree(output().id))'),'補題');
run('S.graph=LogicGraph.import(JSON.parse(snapshot()))');assert.equal(run('S.graph.groups[0].nodes[0]'),3);
run('ungroupSelection()');assert.equal(run('S.graph.groups.length'),0);run('historyStep()');assert.equal(run('S.graph.groups.length'),1);
run("S.selection=new Set(['n:3']);removeSelection()");assert.equal(run('S.graph.groups.length'),0);run('historyStep()');assert.equal(run('S.graph.groups.length'),1);
run("S.graph=initialGraph();var extra=S.graph.add('NOT',{x:500,y:170});S.graph.connect(3,extra.id,0);S.graph.connect(extra.id,output().id,0);S.selection=new Set(['n:3',nodeKey(extra.id)]);groupSelection()");assert.equal(run('S.graph.groups[0].nodes.length'),2);
run("S.selection.clear();choose('n:3',false)");assert.equal(run('S.selection.size'),2);assert.equal(run('S.graph.expression(S.graph.tree(output().id))'),'補題');
console.log('PASS: グループ化・部分式名・保存読込・解除・Undo・削除復元・複数メンバー選択');

run('autoSave()');const recovered=run('JSON.stringify(LogicGraph.import(JSON.parse(snapshot())).export())');run('S.graph=initialGraph();S.graph=restoreSaved()');assert.equal(run('snapshot()'),recovered);
assert.ok(run('recoveryItems.length<=20'));run("var originalStorage=localStorage.setItem;localStorage.setItem=()=>{throw Error('full')};autoSave()");assert.ok(els.saveState.textContent.includes('できません'));run('localStorage.setItem=originalStorage');
console.log('PASS: 自動保存の往復復元、履歴件数制限、保存失敗の表示');

run("S.graph=initialGraph();S.zoom=1;S.pan={x:0,y:0};var fixedZoomBefore=JSON.stringify([position(S.graph.get(1)),position(output())]);zoomTo(.5,{x:400,y:200})");
assert.equal(run('S.zoom'),.5);assert.equal(run('workspacePoint({x:400,y:200}).x'),400);assert.equal(run('JSON.stringify([position(S.graph.get(1)),position(output())])'),run('fixedZoomBefore'));
assert.equal(run("point(S.graph.get(3),'out').x-position(S.graph.get(3)).x"),50);
run("S.selection=new Set(['n:3'])");els.board.handlers.pointerdown(event(node,400,180));els.board.handlers.pointermove(event(blank,450,180));els.board.handlers.pointerup(event(blank,450,180));assert.equal(run('S.graph.get(3).x'),440);
run('zoomTo(100)');assert.equal(run('S.zoom'),2.5);run('zoomTo(.01)');assert.equal(run('S.zoom'),.25);run('fitWorkspace()');assert.ok(run('S.zoom>=.25&&S.zoom<=1.5'));
console.log('PASS: ズーム中心維持、固定入出力、端子座標、縮小時ドラッグ、倍率制限、全体表示');

run("S.graph=initialGraph();S.selection=new Set(['n:3']);S.hover=null");assert.equal(run('tracePaths().edges.size'),3);assert.equal(run('tracePaths().nodes.size'),4);
run("S.selection.clear();S.hover={kind:'edge',key:edgeKey(S.graph.edges[0])}");assert.equal(run('tracePaths().edges.size'),1);assert.ok(run("tracePaths().description.includes('P → AND')"));
run("S.hover={kind:'port',node:3,portKind:'in',port:1}");assert.equal(run('tracePaths().edges.size'),1);assert.ok(run("tracePaths().description.includes('Q → AND')"));
run("S.hover={kind:'node',node:1}");assert.equal(run('tracePaths().nodes.has(2)'),false);assert.equal(run('tracePaths().edges.size'),2);
run("S.hover=null;S.selection.clear();applyTrace()");assert.equal(els.traceInfo.hidden,true);
console.log('PASS: ノードの上流下流追跡、配線の接続元表示、端子ごとの追跡、無関係な枝の除外、強調解除');
for(const id of ['learningMode','taskSelect','gamePanel','gameCategory','gameTitle','gameGoal','targetFormula','gameRule','checkGame','gameFeedback','comparisonTable','gameHint','hintText','restartTask'])els[id]=new El();ctx.confirm=()=>true;
for(const f of ['problems.js','challenge-problems.js','extra-problems.js','game-engine.js','challenge-engine.js','problem-generator.js','game.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);
assert.equal(run('workspaceId()'),'free');const freeSaved=run('snapshot()');
run("switchWorkspace('syntax-and-not')");assert.equal(run('inputs().length'),2);assert.equal(els.addInput.hidden,true);assert.equal(els.gameCategory.textContent,'構文論 · 論理式再現');
run("addNode('AND',{x:220,y:100});var andNode=S.graph.nodes.find(n=>n.type==='AND');addNode('NOT',{x:400,y:100});var notNode=S.graph.nodes.find(n=>n.type==='NOT');S.graph.connect(inputs()[0].id,andNode.id,0);S.graph.connect(inputs()[1].id,andNode.id,1);S.graph.connect(andNode.id,notNode.id,0);S.graph.connect(notNode.id,output().id,0)");els.checkGame.onclick();assert.ok(els.gameFeedback.textContent.startsWith('正解'));
run("switchWorkspace('equiv-imply')");assert.equal(els.learningMode.value,'semantics');run("addNode('IMPLY',{x:200,y:100})");assert.equal(run("S.graph.nodes.some(n=>n.type==='IMPLY')"),false);
run("switchWorkspace('syntax-and-not')");assert.equal(run('assessGame(S.graph,activeProblem()).ok'),true);
run("switchWorkspace('free')");assert.equal(run('workspaceId()'),'free');assert.equal(els.gamePanel.hidden,true);assert.equal(els.addInput.hidden,false);assert.equal(run('S.graph.nodes.length'),JSON.parse(freeSaved).nodes.length);
console.log('PASS: 自由設計・構文論・意味論の切替、作りかけ保持、禁止ゲート追加拒否、構文判定表示');

for(const id of ['gameHub','hubContent','editorHeader','editorMain','backToList','challengeTitle','resultCard','resultEyebrow','resultTitle','resultExplanation','nextProblem','continueEditing','tryCounterexample','resultList','results'])els[id]=new El();
for(const id of ['noWitness','challengeStatus','gatePicker'])els[id]=new El();
vm.runInContext(fs.readFileSync(__dirname+'/challenge-ui.js','utf8'),ctx);
vm.runInContext(fs.readFileSync(__dirname+'/game-flow.js','utf8'),ctx);
assert.equal(run('FLOW.screen'),'home');assert.equal(els.editorMain.hidden,true);
run("problemList('syntax')");assert.equal(run('FLOW.screen'),'list');
run("openProblem('syntax-and-not')");assert.equal(run('FLOW.screen'),'play');assert.equal(els.editorMain.hidden,false);els.checkGame.onclick();assert.equal(els.resultCard.hidden,false);assert.equal(els.resultTitle.textContent,'できました！');assert.equal(run("FLOW.progress['syntax-and-not'].cleared"),true);
els.continueEditing.onclick();assert.equal(els.resultCard.hidden,true);
run("S.graph.nodes.find(n=>n.type==='INPUT').value=true;render()");assert.equal(run('checkedCircuit===circuitSignature()'),true);
run("openProblem('equiv-imply')");els.checkGame.onclick();assert.equal(els.tryCounterexample.hidden,false);els.tryCounterexample.onclick();assert.equal(run('S.mode'),'semantics');
run("openProblem('syntax-grouping')");els.checkGame.onclick();assert.equal(els.tryCounterexample.textContent,'違う部分を確認');els.tryCounterexample.onclick();assert.ok(run('S.selection.size>0'));
run("problemList('semantics')");assert.equal(run('FLOW.screen'),'list');run('homeScreen()');assert.equal(run('FLOW.screen'),'home');
console.log('PASS: モード選択→問題一覧→挑戦→結果、クリア記録、回路に戻る、不一致入力の再現、構文の相違箇所、一覧帰還');

run("openProblem('syntax-and-not')");els.checkGame.onclick();els.nextProblem.onclick();assert.equal(run('workspaceId()'),'syntax-imply');
els.gameHint.open=true;els.gameHint.ontoggle();assert.equal(run("FLOW.progress['syntax-imply'].hint"),true);
console.log('PASS: 正解後の次問進行、ヒント利用記録');

els.randomCode=new El();ctx.alert=()=>{};
vm.runInContext(fs.readFileSync(__dirname+'/random-ui.js','utf8'),ctx);
run("problemList('semantics')");assert.ok(els.hubContent.children.some(el=>el.className==='random-panel'));
run("startRandom('table','easy')");const code=run('workspaceId()');assert.ok(code.startsWith('random-v1-table-easy-'));assert.equal(els.randomCode.hidden,false);assert.equal(run('activeProblem().random'),true);
const tableSignature=run('randomFingerprint(activeProblem())');run("startRandom('table','easy')");assert.notEqual(run('randomFingerprint(activeProblem())'),tableSignature);
run('PROBLEMS.splice(PROBLEMS.findIndex(p=>p.id===workspaceId()),1);render()');assert.equal(run('activeProblem().random'),true);
run("openProblem('free')");assert.equal(els.randomCode.hidden,true);
console.log('PASS: ランダム出題入口、問題コード表示、連続重複回避、保存IDから問題を再生成、自由設計への帰還');
run("startRandom('equiv','medium');var generatedProblem=activeProblem();var solvedGraph=blankProblem(generatedProblem);var variableIds=Object.fromEntries(solvedGraph.nodes.filter(n=>n.type==='INPUT').map(n=>[n.label,n.id]));var solutionMemo=new Map();function solveTree(t){if(t.type==='INPUT')return variableIds[t.label];const key=JSON.stringify(t);if(solutionMemo.has(key))return solutionMemo.get(key);const n=solvedGraph.add(t.type,{x:220,y:100});solutionMemo.set(key,n.id);t.args.forEach((a,i)=>solvedGraph.connect(solveTree(a),n.id,i));return n.id;}solvedGraph.connect(solveTree(parseFormula(generatedProblem.solution)),solvedGraph.nodes.find(n=>n.type==='OUTPUT').id,0);S.graph=solvedGraph;render()");
els.checkGame.onclick();assert.equal(els.nextProblem.hidden,false);assert.equal(els.nextProblem.textContent,'同じ難易度でもう1問');const beforeNext=run('workspaceId()');els.nextProblem.onclick();assert.notEqual(run('workspaceId()'),beforeNext);assert.equal(run('activeProblem().randomSpec.difficulty'),'medium');
console.log('PASS: ランダム問題の正解から同じ種類・難易度の次問へ進行');
run("problemList('semantics','hunt')");assert.equal(els.hubContent.children.find(n=>n.className==='problem-grid').children.length,14);assert.equal(els.hubContent.children.some(n=>n.className==='random-panel'),false);
run("openProblem('fill-and')");assert.equal(run("S.graph.nodes.some(n=>n.hole)"),true);const holeId=run("S.graph.nodes.find(n=>n.slot).id");run('openSlotPicker('+holeId+')');assert.equal(els.gatePicker.hidden,false);run('chooseSlot('+holeId+',"AND")');els.checkGame.onclick();assert.equal(run('assessment.ok'),true);assert.equal(els.gatePicker.hidden,true);
run("openProblem('repair-imply')");assert.equal(run("assessment=assessGame(S.graph,activeProblem());assessment.ok"),false);assert.throws(()=>run('assertChallengeConnection(output().id,0)'));
run("var repairRoot=challengeNodeAt(S.graph,[]);assertChallengeConnection(repairRoot.id,0);change(()=>{S.graph.connect(inputs()[0].id,repairRoot.id,0);S.graph.connect(inputs()[1].id,repairRoot.id,1);})");els.checkGame.onclick();assert.equal(run('assessment.ok'),true);
run("openProblem('hunt-converse');change(()=>{inputs()[0].value=false;inputs()[1].value=true;})");els.checkGame.onclick();assert.equal(run('assessment.ok'),true);assert.equal(els.noWitness.hidden,false);assert.equal(els.comparisonTable.children.length,0);
run("change(()=>inputs()[0].value=true)");assert.equal(els.resultCard.hidden,true);
run("openProblem('hunt-modus')");els.noWitness.onclick();assert.equal(run('assessment.ok'),true);assert.equal(run('S.graph.challengeAnswer'),'none');
run("openProblem('diff-imply')");assert.equal(els.noWitness.textContent,'違いなし');
run("openProblem('min-double')");assert.ok(els.challengeStatus.children[0].textContent.includes('目標 0個以下'));
run("change(()=>S.graph=createChallengeGraph({...activeProblem(),startFormula:'P'},LogicGraph,parseFormula))");els.checkGame.onclick();assert.equal(run('assessment.ok'),true);assert.equal(run("FLOW.progress['min-double'].best"),0);
console.log('PASS: 活動別一覧、穴埋め選択、修理端子制約、ハンター判定と反例なし、入力変更後の判定解除、最小化の目標・自己ベスト');
for(const id of ['atelierHeader','goLaboratory','goCommissions','activeCommission','toggleLabWorkspace','submitCommission'])els[id]=new El();
vm.runInContext(fs.readFileSync(__dirname+'/atelier-ui.js','utf8'),ctx);
assert.equal(run('FLOW.screen'),'play');assert.equal(run('workspaceId()'),'free');
run("addNode('OR',{x:250,y:100})");const freeLabCount=run('S.graph.nodes.length');
run("commissionDesk('repair','fill-inner')");assert.equal(run('FLOW.screen'),'list');assert.equal(run('LAB.selectedId'),'fill-inner');assert.ok(els.hubContent.children.some(el=>el.className==='commission-browser'));
run("acceptCommission('fill-inner')");assert.equal(run('LAB.activeId'),'fill-inner');assert.equal(run('LAB.records[workspaceId()].submitted'),false);assert.equal(run('workspaceId()'),'fill-inner');
run("chooseSlot(S.graph.nodes.find(n=>n.slot).id,'AND')");els.checkGame.onclick();assert.equal(els.submitCommission.hidden,false);assert.equal(run('LAB.records[workspaceId()].submitted'),false);
els.submitCommission.onclick();assert.equal(run("LAB.records['fill-inner'].submitted"),true);assert.equal(run('LAB.activeId'),'');assert.equal(els.toggleLabWorkspace.hidden,false);
els.toggleLabWorkspace.onclick();assert.equal(run('workspaceId()'),'free');assert.equal(run('S.graph.nodes.length'),freeLabCount);
run("acceptCommission('syntax-order');enterLaboratory('free')");assert.equal(run('LAB.activeId'),'syntax-order');els.toggleLabWorkspace.onclick();assert.equal(run('workspaceId()'),'syntax-order');
console.log('PASS: 実験室・依頼受注の切替、詳細確認、受注、検証と提出の分離、提出後の自由研究、作りかけ保持');
for(const id of ['inspectorTabs','tabBrief','tabVerify','tabExpression','inspectorBrief','inspectorVerify','inspectorExpression','inspectorBody','inspectorActions','inspectorCollapse'])els[id]=new El();
vm.runInContext(fs.readFileSync(__dirname+'/quiet-ui.js','utf8'),ctx);
assert.equal(run('INSPECTOR.tab'),'brief');assert.equal(els.inspectorVerify.hidden,true);
els.tabVerify.onclick();assert.equal(els.inspectorVerify.hidden,false);assert.equal(els.inspectorBrief.hidden,true);
els.checkGame.onclick();assert.equal(run('INSPECTOR.tab'),'verify');
els.inspectorCollapse.onclick();assert.equal(els.results.dataset.collapsed,'true');els.tabExpression.onclick();assert.equal(els.results.dataset.collapsed,'false');assert.equal(els.inspectorExpression.hidden,false);
run("enterLaboratory('free')");assert.equal(els.inspectorActions.hidden,true);els.tabVerify.onclick();assert.equal(run('S.mode'),'semantics');assert.equal(els.truthPanel.hidden,false);
run("commissionDesk('repair','fill-and')");var letterBrowser=els.hubContent.children.find(n=>n.className==='commission-browser');assert.ok(letterBrowser.children[1].className.includes('envelope-stage'));
run("openLetter('fill-and')");letterBrowser=els.hubContent.children.find(n=>n.className==='commission-browser');assert.equal(letterBrowser.children[1].className,'request-detail letter-open');assert.equal(letterBrowser.children[1].children[0].className,'letter-scroll');assert.equal(letterBrowser.children[1].children[1].className,'letter-actions');letterBrowser.children[1].children[1].children[0].onclick();assert.equal(run('workspaceId()'),'fill-and');
console.log('PASS: 依頼・検証・式の切替、検証後の自動表示、パネル折畳み、自由研究の真理値表、封筒の開封と手紙からの受注');
for(const id of ['logicBar','verifyAll','requestBar','currentRequest','mailboxButton','bottomSaveState','verificationPopup','verificationTitle','verificationSummary','verificationTable','verificationNoWitness','verificationSubmit','verificationContinue','closeVerification','closeMailbox'])els[id]=new El();
vm.runInContext(fs.readFileSync(__dirname+'/fullscreen-ui.js','utf8'),ctx);
assert.equal(els.results.hidden,true);const activeFull=run('LAB.activeId');run("enterLaboratory('free')");assert.equal(run('workspaceId()'),activeFull);
run("acceptCommission('syntax-order')");assert.equal(run('workspaceId()'),activeFull);
run('declineCommission()');assert.equal(run('workspaceId()'),'free');assert.equal(run('LAB.activeId'),'');
run("S.mode='syntax'");const inputElement=new El();inputElement.dataset.key='n:'+run('inputs()[0].id');inputElement.matches={'[data-key]':inputElement};const beforeValue=run('inputs()[0].value');assert.equal(run('FULLSCREEN.mail||FULLSCREEN.verification'),false);assert.equal(ctx.fullscreenInputPointer(event(inputElement,40,60)),true);assert.notEqual(run('inputs()[0].value'),beforeValue);
els.verifyAll.onclick();assert.equal(els.verificationPopup.hidden,false);assert.equal(els.verificationTable.children[0].children[1].children.length,2**run('inputs().length'));els.closeVerification.onclick();assert.equal(els.verificationPopup.hidden,true);
els.mailboxButton.onclick();assert.equal(run('FULLSCREEN.mail'),true);assert.equal(els.editorMain.hidden,false);els.closeMailbox.onclick();assert.equal(run('FULLSCREEN.mail'),false);
run("acceptCommission('fill-and')");run("chooseSlot(S.graph.nodes.find(n=>n.slot).id,'AND')");els.verifyAll.onclick();assert.equal(run('assessment.ok'),true);assert.equal(els.verificationSubmit.hidden,false);els.verificationSubmit.onclick();assert.equal(run('workspaceId()'),'free');assert.equal(run('LAB.activeId'),'');assert.equal(els.verificationPopup.hidden,true);
console.log('PASS: 全幅構成、受注中の自由研究・別依頼の抑止、辞退後の自由研究、構造モードでの入力切替、全入力の真理値表、メール開閉、提出後の自由研究復帰');
for(const id of ['verifyRequest','submitRequest'])els[id]=new El();
vm.runInContext(fs.readFileSync(__dirname+'/request-workflow.js','utf8'),ctx);
run("REQUESTS.completed={};REQUESTS.view='inbox';LAB.records={};LAB.activeId='';enterLaboratory('free')");assert.equal(run('commissionPool().length'),3);assert.equal(run('commissionPool().some(p=>p.id==="repair-imply")'),false);
run("acceptCommission('fill-and');S.graph=blankProblem(activeProblem());assessment=null;checkedTask='';render()");els.verifyAll.onclick();assert.equal(run('assessment'),null);assert.equal(els.verificationTitle.textContent,'真理値表');assert.equal(els.verificationSubmit.hidden,true);els.closeVerification.onclick();
assert.equal(els.submitRequest.disabled,true);els.verifyRequest.onclick();assert.equal(run('assessment.ok'),false);assert.equal(els.verificationTable.hidden,true);assert.equal(els.verificationTitle.textContent,'依頼の検証');els.closeVerification.onclick();
run("chooseSlot(S.graph.nodes.find(n=>n.slot).id,'AND')");els.verifyRequest.onclick();assert.equal(run('assessment.ok'),true);assert.equal(els.submitRequest.disabled,false);assert.equal(run('Object.keys(REQUESTS.completed).length'),0);els.closeVerification.onclick();
run("chooseSlot(S.graph.nodes.find(n=>n.slot).id,'OR')");assert.equal(els.submitRequest.disabled,true);els.submitRequest.onclick();assert.equal(run('LAB.activeId'),'fill-and');
run("chooseSlot(S.graph.nodes.find(n=>n.slot).id,'AND')");els.verifyRequest.onclick();els.closeVerification.onclick();els.submitRequest.onclick();assert.equal(run('LAB.activeId'),'');assert.equal(run('workspaceId()'),'free');assert.equal(run("!!REQUESTS.completed['fill-and']"),true);assert.equal(run('commissionPool().length'),3);assert.equal(run('commissionPool().some(p=>p.id==="repair-imply")'),true);
run("REQUESTS.view='archive';commissionDesk('all')");assert.equal(run('commissionPool().length'),1);assert.equal(run('commissionPool()[0].id'),'fill-and');assert.ok(run("JSON.parse(localStorage.getItem('logic-studio-deliveries-v1')).completed['fill-and']"));
console.log('PASS: 真理値表と依頼採点の分離、検証成功後だけ提出、編集後の再検証、受信3通、提出後の次の手紙、提出記録保存');
vm.runInContext(fs.readFileSync(__dirname+'/request-brief.js','utf8'),ctx);
assert.ok(run("requestInstructions(findProblem('syntax-and-not')).start.includes('入力と出力Yだけ')"));assert.ok(run("requestInstructions(findProblem('fill-and')).start.includes('問題の一部')"));assert.ok(run("requestInstructions(findProblem('hunt-converse')).action.includes('前提がすべて1')"));
const tableBrief=run("requestTarget(findProblem('table-or'))");assert.equal(tableBrief.children[1].children[1].children.length,4);
const counterBrief=run("requestTarget(findProblem('hunt-converse'))");assert.ok(counterBrief.children.some(n=>n.textContent==='結論'));assert.ok(counterBrief.children.some(n=>n.textContent==='P → Q'));
run("REQUESTS.view='inbox';startRequest('syntax-and-not','fresh')");assert.equal(run("S.graph.nodes.filter(n=>GATES[n.type]).length"),0);assert.equal(run('S.graph.edges.length'),0);
run("addNode('AND',{x:300,y:100})");const draftNodeId=run("S.graph.nodes.find(n=>n.type==='AND').id");run('declineCommission()');run("startRequest('syntax-and-not','resume')");assert.equal(run("S.graph.nodes.some(n=>n.id==="+draftNodeId+"&&n.type==='AND')"),true);
run('declineCommission()');run("startRequest('syntax-and-not','fresh')");assert.equal(run('S.graph.edges.length'),0);assert.equal(run("S.graph.nodes.filter(n=>GATES[n.type]).length"),0);assert.equal(run('assessment'),null);
run('historyStep()');assert.equal(run("S.graph.nodes.some(n=>n.type==='AND')"),true);
run('declineCommission()');run("startRequest('fill-and','fresh')");assert.equal(run("S.graph.nodes.filter(n=>n.hole).length"),1);
console.log('PASS: 制作と提示式の説明、目標表・前提の表示、明示的な再開・初期化、初期化前の履歴保持、穴埋めの初期状態');

vm.runInContext(fs.readFileSync(__dirname+'/difficulty.js','utf8'),ctx);
assert.equal(run('PROBLEMS.filter(p=>!p.random).length'),90);
assert.equal(run("difficultyText(findProblem('more-equiv-1'))"),'★★★');
const starredCard=run("requestCard(findProblem('syntax-and-not'))");assert.ok(starredCard.children.some(n=>n.className==='difficulty-stars'));
run("LETTER.openedId='more-syntax-1'");const starredLetter=run("requestDetail(findProblem('more-syntax-1'))");assert.ok(starredLetter.children[0].children.some(n=>n.className==='difficulty-stars'));
assert.equal(run('commissionPool().length'),3);
console.log('PASS: 固定90問、難易度の星、依頼一覧と手紙への表示、受信3通の維持');
// 演出のタイマーは注入して、入力順・依存順・中断・復元を実時間待ちなしで確認する。
for(const id of ['signalTestPanel','signalTestProgress','signalSpeed','skipSignalTest','stopSignalTest','signalTestMessage','signalTestHistory'])els[id]=new El();els.signalSpeed.value='1';ctx.clearTimeout=clearTimeout;
for(const f of ['signal-tests.js','signal-animation.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);
(async()=>{
 run("declineCommission();startRequest('table-or','fresh');addNode('OR',{x:300,y:100});var animationGate=S.graph.nodes.find(n=>n.type==='OR');change(()=>{S.graph.connect(inputs()[0].id,animationGate.id,0);S.graph.connect(inputs()[1].id,animationGate.id,1);S.graph.connect(animationGate.id,output().id,0);inputs()[0].value=true;inputs()[1].value=false;});S.mode='syntax';var animationOriginal=JSON.stringify(values());var seenAnimationWaves=[]");
 const result=await run("runSignalValidation({waveMs:1,holdMs:0,pause:async()=>{seenAnimationWaves.push({wave:SIGNAL_RUN.wave,bits:inputs().map(n=>Number(n.value)).join(''),out:signalDisplayValue(output().id,values())});if(SIGNAL_RUN.wave===0){autoSave();var savedInputs=JSON.parse(localStorage.getItem(STORAGE_KEY))[0].data.nodes.filter(n=>n.type==='INPUT').map(n=>n.value);if(savedInputs[0]!==true||savedInputs[1]!==false)throw Error('演出値を保存してしまった');}}})");
 assert.equal(result.cancelled,false);assert.equal(result.tested,4);assert.equal(run("SIGNAL_RUN.history.map(r=>r.bits).join(',')"),'00,01,10,11');assert.equal(run('JSON.stringify(values())'),run('animationOriginal'));assert.equal(run('S.mode'),'syntax');assert.equal(run('assessment.ok'),true);assert.ok(run('seenAnimationWaves.some(w=>w.wave===0&&w.out===null)'));assert.ok(run('seenAnimationWaves.some(w=>w.wave===2&&w.out!==null)'));assert.equal(els.signalTestPanel.hidden,true);
 run("closeVerification();assessment=null;checkedTask='';render()");const stopped=await run("runSignalValidation({waveMs:1,pause:async()=>cancelSignalTest()})");assert.equal(stopped.cancelled,true);assert.equal(run('assessment'),null);assert.equal(run('JSON.stringify(values())'),run('animationOriginal'));
 const skipped=await run("runSignalValidation({waveMs:1,pause:async()=>skipSignalTest()})");assert.equal(skipped.skipped,true);assert.equal(run('assessment.ok'),true);
 run("closeVerification();declineCommission();startRequest('hunt-converse','fresh');inputs().forEach(n=>n.value=false)");await run("runSignalValidation({waveMs:1,holdMs:0,pause:async()=>{}})");assert.equal(run('assessment.ok'),false);assert.equal(run('inputs().some(n=>n.value)'),false);
 console.log('PASS: 00→01→10→11、依存順の確定、演出後の正式判定、中断・省略、入力と表示の復元、演出値の保存防止、ハンターの選択値維持');
 els.researchToast=new El();
 for(const f of ['progression-core.js','progression.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);
 run("closeVerification();declineCommission();REQUESTS.completed={};LAB.records={};render()");
 assert.equal(run('currentResearch().reputation'),0);assert.equal(run("discoveredGate('XOR')"),false);
 const freeCount=run('S.graph.nodes.length');run("addNode('XOR',{x:300,y:100})");assert.equal(run('S.graph.nodes.length'),freeCount);
 assert.equal(els.palette.children[0].hidden,true);assert.equal(els.palette.children[2].hidden,true);
 assert.ok(run('commissionPool().length>0&&commissionPool().length<=3'));assert.equal(run('commissionPool().some(p=>problemDifficulty(p)>1)'),false);
 run("acceptCommission('discover-nand')");assert.equal(run('LAB.activeId'),'');
 // 初期の基本演算だけで解ける依頼を完了した状態を復元する。
 run("REQUESTS.completed={'syntax-and-not':1,'table-or':2,'fill-and':3};saveDeliveries();render()");
 assert.equal(run('currentResearch().reputation'),60);assert.equal(run('currentResearch().level.client'),'書庫の司書');
 assert.equal(run("commissionPool().some(p=>p.id==='discover-nand')"),true);
 run("startRequest('discover-nand','fresh');addNode('AND',{x:300,y:100});addNode('NOT',{x:450,y:100});var discoveredAnd=S.graph.nodes.find(n=>n.type==='AND');var discoveredNot=S.graph.nodes.find(n=>n.type==='NOT');change(()=>{S.graph.connect(inputs()[0].id,discoveredAnd.id,0);S.graph.connect(inputs()[1].id,discoveredAnd.id,1);S.graph.connect(discoveredAnd.id,discoveredNot.id,0);S.graph.connect(discoveredNot.id,output().id,0);})");
 await run("runSignalValidation({reducedMotion:true})");assert.equal(run('assessment.ok'),true);
 els.verificationSubmit.onclick();assert.equal(run('LAB.activeId'),'');assert.equal(run("discoveredGate('NAND')"),true);assert.equal(run('currentResearch().reputation'),80);assert.ok(els.researchToast.textContent.includes('NANDを解放'));
 els.submitRequest.onclick();assert.equal(run('currentResearch().reputation'),80);
 run("REQUESTS.completed['table-xor']=4;render()");assert.equal(run("discoveredGate('XOR')"),true);assert.equal(run("discoveredGate('NOR')"),false);
 assert.equal(run("JSON.parse(localStorage.getItem('logic-studio-deliveries-v1')).completed['discover-nand']>0"),true);
 run("commissionDesk('all')");assert.ok(run("$('hubContent').children.find(n=>n.className==='commission-heading').children.some(n=>n.className==='research-progress')"));

 // 到着条件と道具の解放を順に満たし、全固定依頼へ進めることを確認する。
 run("REQUESTS.completed={};LAB.records={};LAB.activeId='';var progressionSteps=0;while(PROBLEMS.some(p=>!p.random&&!REQUESTS.completed[p.id])){var available=deliveryOrder().filter(p=>!REQUESTS.completed[p.id]);if(!available.length)throw Error('依頼の進行が停止');REQUESTS.completed[available[0].id]=++progressionSteps;if(progressionSteps>100)throw Error('進行ループ');}");
 assert.equal(run('progressionSteps'),92);assert.equal(run('currentResearch().unlocked.size'),3);assert.equal(run('currentResearch().level.client'),'星図の研究員');
 run('clearTimeout(researchToastTimer)');
 for(const id of ['activeTaskBrief','taskObjective','taskCondition'])els[id]=new El();
 vm.runInContext(fs.readFileSync(__dirname+'/task-brief.js','utf8'),ctx);
 run("acceptCommission('syntax-and-not');render()");assert.equal(els.taskObjective.hidden,false);assert.equal(els.taskObjective.textContent,'目標：¬(P ∧ Q)');assert.ok(els.taskCondition.textContent.includes('同じ構造'));assert.equal(els.requestBar.dataset.taskActive,'true');
 run("declineCommission();acceptCommission('table-xor');render()");assert.ok(els.taskObjective.textContent.includes('00→0'));assert.ok(els.taskObjective.textContent.includes('01→1'));assert.ok(els.taskCondition.textContent.includes('NOT・AND・OR'));
 run("declineCommission();acceptCommission('hunt-converse');render()");assert.ok(els.taskObjective.textContent.includes('前提：'));assert.ok(els.taskCondition.textContent.includes('結論を0'));assert.ok(els.taskCondition.textContent.includes('反例なし'));
 run("declineCommission();acceptCommission('min-double');render()");assert.ok(els.taskCondition.textContent.includes('個以下'));
 run('declineCommission()');assert.equal(els.taskObjective.hidden,true);assert.equal(els.taskCondition.hidden,true);assert.equal(els.requestBar.dataset.taskActive,'false');
 console.log('PASS: 受注中の目標・操作・使用制約の常時表示、真理値表の入力順、反例・最小化の条件、辞退後の非表示');

 console.log('PASS: 未解放の追加拒否、初期依頼の到達性、評判と依頼人、NAND制作→検証→提出→解放、二重報酬防止、旧提出記録の継承、進行表示');

})().catch(error=>{console.error(error);process.exitCode=1;});
