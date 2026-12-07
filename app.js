/* 起動、メニュー、ファイル入出力。旧版JSONもLogicGraph.importで読み込む。 */
const actions={
  select:()=>{S.tool=S.tool==='pan'?'select':'pan';board.style.cursor=S.tool==='pan'?'grab':'crosshair';status(S.tool==='pan'?'背景ドラッグで移動':'背景ドラッグで範囲選択');},
  recovery:restorePrevious,undo:()=>historyStep(),redo:()=>historyStep(true),remove:removeSelection,group:groupSelection,ungroup:ungroupSelection,rename:renameGroup,mono:()=>{
    S.mono=!S.mono;
    render();
  },home:()=>{
    S.pan={
      x:0,y:0
    };
    render();
  },reset:()=>change(()=>{
    $('addInput').onclick=()=>{
  addNode('INPUT',{x:18,y:42+inputs().length*96});
  const h=$('canvas').getBoundingClientRect().height;
  S.inputScroll=Math.max(0,inputs().length*96+100-h);
  render();
};
S.graph=initialGraph();S.selection.clear();
  }),save:()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(S.graph.export(),null,2)],{
      type:'application/json'
    }));
    const a=document.createElement('a');
    a.href=url;
    a.download='logic-circuit.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  },load:()=>$('file').click()
};
function showContext(e,p){
  const menu=$('context');
  menu.replaceChildren();
  const entries=[['グループ化して命名','group'],['グループ解除','ungroup'],['削除（出力Yは保持）','remove'],['名前・部分式名を編集','rename'],['元に戻す','undo'],['やり直す','redo'],['モノクロ切替','mono']];
  for(const [label,action]of entries){
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=()=>{
      menu.hidden=true;
      actions[action]();
    };
    menu.append(b);
  }
  for(const type of ['INPUT',...Object.keys(GATES)]){
    const b=document.createElement('button');
    b.textContent=type==='INPUT'?'命題変数を追加':GATES[type].symbol+' '+type+'を追加';
    b.onclick=()=>{
      menu.hidden=true;
      addNode(type,p);
    };
    menu.append(b);
  }
  menu.hidden=false;
  menu.style.left=Math.max(0,Math.min(e.clientX,innerWidth-menu.offsetWidth-8))+'px';
  menu.style.top=Math.max(0,Math.min(e.clientY,innerHeight-menu.offsetHeight-8))+'px';
}
for(const type of Object.keys(GATES)){
  const b=document.createElement('button');
  b.draggable=true;
  b.textContent=type==='INPUT'?'＋':GATES[type].symbol;
  if(type==='INPUT')b.id='addInput';
  b.title=type==='INPUT'?'命題変数を追加':type+'を追加';
  b.setAttribute('aria-label',b.title);
  const label=document.createElement('small');
  label.textContent=type==='INPUT'?'入力を追加':type;
  b.append(label);
  b.ondragstart=e=>{
    e.dataTransfer.setData('text/plain',type);
    e.dataTransfer.effectAllowed='copy';
  };
  b.onclick=()=>{
    const r=board.getBoundingClientRect();
    addNode(type,{
      x:(r.width/2-S.pan.x)/S.zoom-50,y:(r.height/2-S.pan.y)/S.zoom-36
    });
  };
  $('palette').append(b);
}
for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>{
  actions[b.dataset.action]();
  $('menu').open=false;
};
for(const mode of ['syntax','semantics'])$(mode).onclick=()=>{
  S.mode=mode;
  render();
};
$('file').onchange=async e=>{
  const f=e.target.files[0];
  if(!f)return;
  try{
    const g=LogicGraph.import(JSON.parse(await f.text()));
    change(()=>{
      S.graph=g;S.selection.clear();S.pan={
        x:0,y:0
      };
    });
  } catch(err){
    status(err.message);
  }
  e.target.value='';
};
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#context'))$('context').hidden=true;
});
$('addInput').onclick=()=>{
  addNode('INPUT',{x:18,y:42+inputs().length*96});
  const h=$('canvas').getBoundingClientRect().height;
  S.inputScroll=Math.max(0,inputs().length*96+100-h);
  render();
};
S.graph=restoreSaved()||initialGraph();
render();

window.addEventListener('beforeunload',()=>{if(S.graph)autoSave();});

$('zoomOut').onclick=()=>zoomTo(S.zoom/1.2);
$('zoomIn').onclick=()=>zoomTo(S.zoom*1.2);
$('zoomLevel').onclick=()=>zoomTo(1);
$('zoomFit').onclick=fitWorkspace;
