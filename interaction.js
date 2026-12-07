/* ポインター操作。1回のドラッグを1つのUndo単位として扱う。 */
const board=$('board');
function local(e){
  const r=$('canvas').getBoundingClientRect();
  return{
    x:e.clientX-r.left,y:e.clientY-r.top
  };
}
function choose(key,shift){
  const group=(S.graph.groups||[]).find(g=>'g:'+g.id===key||g.nodes.some(id=>nodeKey(id)===key));
  const keys=group?group.nodes.map(nodeKey):[key];
  const selected=keys.every(k=>S.selection.has(k));
  if(shift){for(const k of keys){if(selected)S.selection.delete(k);else S.selection.add(k);}}
  else if(!selected)S.selection=new Set(keys);
}
board.addEventListener('pointerdown',e=>{
  if(typeof signalPointerGuard==='function'&&signalPointerGuard(e))return;
  if(typeof fullscreenInputPointer==='function'&&fullscreenInputPointer(e))return;
  if(e.target.closest('#addInput')||e.target.closest('#zoomControls'))return;
  if(typeof challengePointer==='function'&&challengePointer(e))return;
  S.hover=null;
  if(e.button!==0&&e.button!==1)return;$('context').hidden=true;$('menu').open=false;board.focus();const p=local(e);if(S.space||e.button===1){
    e.preventDefault();S.gesture={
      type:'pan',x:e.clientX,y:e.clientY,pan:{
        ...S.pan
      }
    };
  } else{
    const port=e.target.closest('[data-kind]'),toggle=e.target.closest('[data-toggle]'),obj=e.target.closest('[data-key]');if(port){
      const n=S.graph.get(+port.dataset.node);S.gesture={
        type:'connect',node:n.id,kind:port.dataset.kind,port:+port.dataset.port,start:point(n,port.dataset.kind,+port.dataset.port),end:p
      };
    } else if(toggle&&S.graph.get(+toggle.dataset.toggle).type==='INPUT'){
      change(()=>{
        const n=S.graph.get(+toggle.dataset.toggle);n.value=!n.value;
      });return;
    } else if(obj){
      choose(obj.dataset.key,e.shiftKey);S.gesture={
        type:'move',start:p,before:snapshot(),nodes:S.graph.nodes.filter(n=>!fixed(n)&&!n.locked&&S.selection.has(nodeKey(n.id))).map(n=>({
          id:n.id,x:n.x,y:n.y
        }))
      };
    } else if(e.shiftKey||S.tool==='select') {
      S.gesture={type:'box',start:p,end:p,base:e.shiftKey?new Set(S.selection):new Set()};
      S.selection=new Set(S.gesture.base);
    } else {
      S.gesture={type:'pan',x:e.clientX,y:e.clientY,pan:{...S.pan},clearOnClick:true};
    }
  }
  board.setPointerCapture(e.pointerId);render();
});
board.addEventListener('pointermove',e=>{
  const g=S.gesture;if(!g)return;const p=local(e);if(g.type==='pan'){
    S.pan={
      x:g.pan.x+e.clientX-g.x,y:g.pan.y+e.clientY-g.y
    };
  }
  if(g.type==='move'){
    for(const item of g.nodes){
      const n=S.graph.get(item.id);n.x=item.x+(p.x-g.start.x)/S.zoom;n.y=item.y+(p.y-g.start.y)/S.zoom;
    }
  }
  if(g.type==='connect')g.end=p;if(g.type==='box'){
    g.end=p;const x1=Math.min(g.start.x,p.x),x2=Math.max(g.start.x,p.x),y1=Math.min(g.start.y,p.y),y2=Math.max(g.start.y,p.y);S.selection=new Set(g.base);for(const n of S.graph.nodes){const p=position(n);if(p.x>=x1&&p.x+100*(fixed(n)?1:S.zoom)<=x2&&p.y-(GATES[n.type]?29*S.zoom:0)>=y1&&p.y+72*(fixed(n)?1:S.zoom)<=y2)S.selection.add(nodeKey(n.id));}/* 配線は全折点が範囲内にあるものを選択する。 */
    for(const edge of S.graph.edges)if(route(point(S.graph.get(edge.from),'out'),point(S.graph.get(edge.to),'in',edge.port)).every(q=>q.x>=x1&&q.x<=x2&&q.y>=y1&&q.y<=y2))S.selection.add(edgeKey(edge));
  }
  render();
});
function finish(e,cancel=false){
  const g=S.gesture;
  if(!g)return;
  S.gesture=null;
  if(board.hasPointerCapture(e.pointerId))board.releasePointerCapture(e.pointerId);
  if(cancel){
    if(g.type==='move')S.graph=LogicGraph.import(JSON.parse(g.before));
    if(g.type==='pan')S.pan=g.pan;
    if(g.type==='box')S.selection=g.base;
    render();
    return;
  }
  if(g.type==='pan'&&g.clearOnClick&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<3)S.selection.clear();
  if(g.type==='move')remember(g.before);
  if(g.type==='connect'){
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-kind]');
    if(target&&target.dataset.kind!==g.kind){
      const other=+target.dataset.node;
      change(()=>{if(typeof assertChallengeConnection==='function')assertChallengeConnection(g.kind==='out'?other:g.node,g.kind==='out'?+target.dataset.port:g.port);S.graph.connect(g.kind==='out'?g.node:other,g.kind==='out'?other:g.node,g.kind==='out'?+target.dataset.port:g.port);});
      return;
    }
  }
  render();
}
board.addEventListener('pointerup',e=>finish(e));
board.addEventListener('pointercancel',e=>finish(e,true));
board.addEventListener('dblclick',e=>{
  const obj=e.target.closest('[data-key]');if(obj&&(obj.dataset.key.startsWith('n:')||obj.dataset.key.startsWith('g:'))){
    choose(obj.dataset.key,false);renameGroup();
  }
});
board.addEventListener('contextmenu',e=>{
  e.preventDefault();if(S.gesture)return;const obj=e.target.closest('[data-key]');if(obj)choose(obj.dataset.key,false);const p=local(e);render();showContext(e,workspacePoint(p));
});
board.addEventListener('dragover',e=>{
  e.preventDefault();e.dataTransfer.dropEffect='copy';
});
board.addEventListener('drop',e=>{
  e.preventDefault();const type=e.dataTransfer.getData('text/plain');if(type==='INPUT'||GATES[type])addNode(type,workspacePoint(local(e)));
});
document.addEventListener('keydown',e=>{
  if(typeof signalKeyGuard==='function'&&signalKeyGuard(e))return;
  if(typeof handleFullscreenKey==='function'&&handleFullscreenKey(e))return;
  if($('editorMain')?.hidden)return;
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.isContentEditable)return;const mod=e.ctrlKey||e.metaKey;if(e.code==='Space'){
    e.preventDefault();S.space=true;board.style.cursor='grab';
  }
  if(e.key==='Escape'){
    if($('gatePicker'))$('gatePicker').hidden=true;
    if(S.gesture){
      const g=S.gesture;if(g.before)S.graph=LogicGraph.import(JSON.parse(g.before));if(g.type==='pan')S.pan=g.pan;S.gesture=null;
    }
    S.selection.clear();$('context').hidden=true;render();
  }
  if(S.gesture)return;
  if(mod&&e.key.toLowerCase()==='g'){e.preventDefault();if(e.shiftKey)ungroupSelection();else groupSelection();return;}
  if(e.key==='Delete'||e.key==='Backspace'){
    e.preventDefault();removeSelection();
  }
  if(mod&&e.key.toLowerCase()==='z'){
    e.preventDefault();historyStep(e.shiftKey);
  }
  if(mod&&e.key.toLowerCase()==='y'){
    e.preventDefault();historyStep(true);
  }
  if(mod&&e.key.toLowerCase()==='a'){
    e.preventDefault();S.selection=new Set([...S.graph.nodes.map(n=>nodeKey(n.id)),...S.graph.edges.map(edgeKey)]);render();
  }
  if(mod&&e.key.toLowerCase()==='s'){
    e.preventDefault();actions.save();
  }
});
document.addEventListener('keyup',e=>{
  if(e.code==='Space'){
    S.space=false;board.style.cursor='';
  }
});
window.addEventListener('blur',()=>{
  S.space=false;board.style.cursor='';if(S.gesture){
    if(S.gesture.before)S.graph=LogicGraph.import(JSON.parse(S.gesture.before));S.gesture=null;render();
  }
});

// 入力が増えた場合も、固定欄の中だけをスクロールできる。
board.addEventListener('wheel',e=>{
  if(typeof SIGNAL_RUN!=='undefined'&&SIGNAL_RUN.running){e.preventDefault();return;}
  const p=local(e);
  if(S.gesture)return;
  if(p.x>=140&&p.x<$('canvas').getBoundingClientRect().width-140){e.preventDefault();zoomTo(S.zoom*Math.exp(-e.deltaY*.002),p);return;}
  if(p.x<140){ e.preventDefault(); const h=$('canvas').getBoundingClientRect().height;
    S.inputScroll=Math.max(0,Math.min(Math.max(0,inputs().length*96+100-h),S.inputScroll+e.deltaY)); render(); }
},{passive:false});
window.addEventListener('resize',render);

// SVGを描き直さずクラスだけを更新し、ホバー時のちらつきを避ける。
board.addEventListener('pointerover',e=>{
  if(S.gesture)return;
  const port=e.target.closest('[data-kind]'),obj=e.target.closest('[data-key]');
  if(port)S.hover={kind:'port',node:+port.dataset.node,portKind:port.dataset.kind,port:+port.dataset.port};
  else if(obj?.dataset.key.startsWith('e:'))S.hover={kind:'edge',key:obj.dataset.key};
  else if(obj?.dataset.key.startsWith('n:'))S.hover={kind:'node',node:+obj.dataset.key.slice(2)};
  else S.hover=null;
  applyTrace();
});
board.addEventListener('pointerleave',()=>{S.hover=null;applyTrace();});
