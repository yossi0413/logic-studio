/* 状態と履歴。回路の変更のみを履歴に記録し、パン・選択は分離する。 */
const $=id=>document.getElementById(id);
const S={
  graph:null,hover:null,zoom:1,tool:'pan',inputScroll:0,mode:'syntax',mono:false,selection:new Set(),pan:{
    x:0,y:0
  },undo:[],redo:[],gesture:null,space:false
};
const edgeKey=e=>`e:${e.from}:${e.to}:${e.port}`;
const nodeKey=id=>`n:${id}`;
function initialGraph(){
  const g=new LogicGraph();
  const p=g.add('INPUT',{
    label:'P',value:true,x:70,y:90
  });
  const q=g.add('INPUT',{
    label:'Q',value:false,x:70,y:240
  });
  const a=g.add('AND',{
    x:340,y:150
  });
  const y=g.add('OUTPUT',{
    label:'Y',x:650,y:150
  });
  g.connect(p.id,a.id,0);
  g.connect(q.id,a.id,1);
  g.connect(a.id,y.id,0);
  return g;
}
function snapshot(){
  return JSON.stringify(S.graph.export());
}
function remember(before){
  if(before===snapshot())return;
  S.undo.push(before);
  if(S.undo.length>100)S.undo.shift();
  S.redo=[];
  autoSave();
}
function change(fn){
  const before=snapshot();
  try{
    fn();
    remember(before);
    render();
  } catch(e){
    S.graph=LogicGraph.import(JSON.parse(before));
    render();
    status(e.message);
  }
}
function historyStep(redo=false){
  const from=redo?S.redo:S.undo,to=redo?S.undo:S.redo;
  if(!from.length)return;
  to.push(snapshot());
  S.graph=LogicGraph.import(JSON.parse(from.pop()));
  S.selection.clear();
  autoSave();
  render();
}
function status(s){
  $('status').textContent=s;
}
function output(){
  return S.graph.nodes.find(n=>n.type==='OUTPUT');
}
function inputs(){
  return S.graph.nodes.filter(n=>n.type==='INPUT');
}
function values(){
  return Object.fromEntries(inputs().map(n=>[n.id,n.value]));
}
function addNode(type,p){
  change(()=>{
    if(type==='INPUT'&&inputs().length>=10)throw Error('命題変数は10個までです');const used=new Set(S.graph.nodes.flatMap(n=>[n.label,n.alias]));const label=[...'PQRSTUVWXYZABCDEFGHIJKLMNO'].find(s=>!used.has(s));const n=S.graph.add(type,{
      x:p.x,y:p.y,label:type==='INPUT'?label:'',value:false
    });S.selection=new Set([nodeKey(n.id)]);
  });
}
function removeSelection(){
  change(()=>{
    S.graph.edges=S.graph.edges.filter(e=>!S.selection.has(edgeKey(e)));for(const n of [...S.graph.nodes])if(S.selection.has(nodeKey(n.id)))S.graph.remove(n.id);// メンバーを削除したグループは解除する。
    S.graph.groups=(S.graph.groups||[]).filter(g=>{if(g.nodes.every(id=>S.graph.get(id)))return true;const root=S.graph.get(g.root);if(root?.alias===g.name)root.alias='';return false;});
    S.selection.clear();
  });
}
function renameNode(){
  const n=S.graph.nodes.find(n=>S.selection.has(nodeKey(n.id)));
  if(!n||n.type==='OUTPUT'){
    status('入力またはゲートを1つ選択してください');
    return;
  }
  const name=prompt(n.type==='INPUT'?'命題変数の名前':'部分式の名前（空欄で解除）',n.type==='INPUT'?n.label:n.alias||'');
  if(name===null)return;
  change(()=>{
    const s=name.trim();if((!s&&n.type==='INPUT')||(s&&!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(s))||(s&&S.graph.nodes.some(m=>m.id!==n.id&&(m.label===s||m.alias===s))))throw Error('重複しない文字・数字の名前を指定してください');n[n.type==='INPUT'?'label':'alias']=s;
  });
}

/* グループはゲートの集合と、その部分式の出口を保持する。 */
function selectedGroup(){return (S.graph.groups||[]).find(g=>g.nodes.every(id=>S.selection.has(nodeKey(id))));}
function groupSelection(){
  const nodes=S.graph.nodes.filter(n=>GATES[n.type]&&S.selection.has(nodeKey(n.id)));
  if(!nodes.length){status('まとめたいゲートをShiftで選択してください。入力と出力は固定欄に残ります。');return;}
  const ids=new Set(nodes.map(n=>n.id));
  if((S.graph.groups||[]).some(g=>g.nodes.some(id=>ids.has(id)))){status('既存グループは解除してからまとめ直してください');return;}
  const roots=nodes.filter(n=>!S.graph.edges.some(e=>e.from===n.id&&ids.has(e.to)));
  if(roots.length!==1||nodes.some(n=>!S.graph.reachable(n.id,roots[0].id))){status('出口が1つになる、つながったゲートを選択してください');return;}
  if(S.graph.edges.some(e=>ids.has(e.from)&&!ids.has(e.to)&&e.from!==roots[0].id)){status('途中から外へ分岐しています。出口が1つになる範囲を選んでください');return;}
  const name=prompt('グループ名・部分式名（例：S、条件A）','');if(name===null)return;
  change(()=>{
    const label=name.trim();
    if(!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(label)||S.graph.nodes.some(n=>n.label===label||n.alias===label))throw Error('既存の入力・部分式と重複しない名前を付けてください');
    const root=roots[0];const g={id:'g'+S.graph.nextId++,name:label,root:root.id,nodes:[...ids]};
    (S.graph.groups??=[]).push(g);root.alias=label;S.selection=new Set(g.nodes.map(nodeKey));
  });
}
function ungroupSelection(){const g=selectedGroup();if(!g){status('解除するグループを選択してください');return;}change(()=>{S.graph.groups=S.graph.groups.filter(m=>m!==g);if(S.graph.get(g.root)?.alias===g.name)S.graph.get(g.root).alias='';});}
function renameGroup(){const g=selectedGroup();if(!g){renameNode();return;}const name=prompt('グループ名',g.name);if(name===null)return;change(()=>{const s=name.trim();if(!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(s)||S.graph.nodes.some(n=>n.id!==g.root&&(n.label===s||n.alias===s)))throw Error('重複しない名前を付けてください');g.name=s;S.graph.get(g.root).alias=s;});}

/* 同じファイルでの再読込に備え、最新回路と直近20件をブラウザ内へ保存する。 */
const STORAGE_KEY='logic-studio-learning-recovery-v1';
let recoveryItems=[];
function saveMessage(message){const el=$('saveState');if(el)el.textContent=message;}
function autoSave(){
  try{
    const data=S.graph.export();
    const list=[{time:new Date().toISOString(),data},...recoveryItems].slice(0,20);
    localStorage.setItem(STORAGE_KEY,JSON.stringify(list));
    recoveryItems=list;saveMessage('自動保存済み');
  }catch(error){saveMessage('自動保存できません・JSON保存してください');}
}
function restoreSaved(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);if(!raw){saveMessage('変更後に自動保存');return null;}
    const items=JSON.parse(raw);if(!Array.isArray(items)||!items.length)throw Error('保存データが不正');
    const graph=LogicGraph.import(items[0].data);recoveryItems=items;saveMessage('自動保存から復元');return graph;
  }catch(error){saveMessage('自動復元できません・JSONを読み込んでください');return null;}
}
function restorePrevious(){
  if(!recoveryItems.length){status('このブラウザに自動保存はありません');return;}
  const list=recoveryItems.map((item,i)=>`${i+1}: ${new Date(item.time).toLocaleString()}（${item.data.nodes.length}ノード）`).join('\n');
  const answer=prompt('戻したい保存の番号\n'+list,'1');if(answer===null)return;
  const item=recoveryItems[Number(answer)-1];if(!item){status('一覧の番号を入力してください');return;}
  try{const g=LogicGraph.import(item.data);change(()=>{S.graph=g;S.selection.clear();});}catch(error){status(error.message);}
}

// ズーム中心の画面位置を保持し、ゲートの保存座標は変更しない。
function workspacePoint(p){return {x:(p.x-S.pan.x)/S.zoom,y:(p.y-S.pan.y)/S.zoom};}
function zoomTo(value,anchor){
  if(S.gesture)return;
  const r=$('canvas').getBoundingClientRect();anchor??={x:r.width/2,y:r.height/2};
  const world=workspacePoint(anchor);S.zoom=Math.max(.25,Math.min(2.5,value));
  S.pan={x:anchor.x-world.x*S.zoom,y:anchor.y-world.y*S.zoom};render();
}
function fitWorkspace(){
  const nodes=S.graph.nodes.filter(n=>GATES[n.type]);if(!nodes.length){zoomTo(1);return;}
  const r=$('canvas').getBoundingClientRect();
  const x=Math.min(...nodes.map(n=>n.x))-35,y=Math.min(...nodes.map(n=>n.y))-55;
  const width=Math.max(...nodes.map(n=>n.x+100))-x+35,height=Math.max(...nodes.map(n=>n.y+110))-y+20;
  S.zoom=Math.max(.25,Math.min(1.5,(r.width-300)/width,(r.height-70)/height));
  S.pan={x:r.width/2-(x+width/2)*S.zoom,y:(r.height-30)/2-(y+height/2)*S.zoom};render();
}
