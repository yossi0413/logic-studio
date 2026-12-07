/* SVG描画。信号の線と選択の外枠を別要素として描く。 */
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={
},text){
  const e=document.createElementNS(NS,tag);
  for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);
  if(text!==undefined)e.textContent=text;
  return e;
}
// 入出力は画面座標に固定し、ゲートだけに作業領域の移動量を適用する。
function fixed(n) { return n.type==='INPUT'||n.type==='OUTPUT'; }
function position(n) {
  const r=$('canvas').getBoundingClientRect();
  if(n.type==='INPUT') return {x:18,y:42+inputs().findIndex(m=>m.id===n.id)*96-S.inputScroll};
  if(n.type==='OUTPUT') return {x:r.width-118,y:Math.max(42,(r.height-72)/2)};
  return {x:n.x*S.zoom+S.pan.x,y:n.y*S.zoom+S.pan.y};
}
function point(n,kind,port=0) {
  const p=position(n),z=fixed(n)?1:S.zoom;
  // 含意は前件を左、後件を下から受け取る。ポート番号と保存形式は維持する。
  if(n.type==='IMPLY'&&!n.hole&&kind==='in') {
    return port===1?{x:p.x+50*z,y:p.y+72*z,side:'bottom'}:{x:p.x,y:p.y+36*z};
  }
  return {x:p.x+(kind==='out'?100:0)*z,y:p.y+(kind==='out'?36:S.graph.arity(n)===1?36:24+port*24)*z};
}
// 後方への接続はノード上下を迂回する。自動の障害物回避は行わない。
function route(a,b){
  // 下辺の端子へは下から垂直に入る。逆向きドラッグのプレビューも同じ向きにする。
  if(b.side==='bottom') {
    const lower={x:b.x-30,y:b.y+34};
    return [...route(a,lower),{x:b.x,y:lower.y},b];
  }
  if(a.side==='bottom') {
    const lower={x:a.x,y:a.y+34};
    return [a,...route(lower,b)];
  }
  if(b.x>=a.x+36){
    const x=(a.x+b.x)/2;
    return[a,{
      x,y:a.y
    },{
      x,y:b.y
    },b];
  }
  const y=Math.min(a.y,b.y)-66;
  return[a,{
    x:a.x+26,y:a.y
  },{
    x:a.x+26,y
  },{
    x:b.x-26,y
  },{
    x:b.x-26,y:b.y
  },b];
}
function pathData(points){
  return points.map((p,i)=>`${i?'L':'M'} ${p.x} ${p.y}`).join(' ');
}
function signalDisplayValue(id,vals){
  if(typeof SIGNAL_RUN!=='undefined'&&SIGNAL_RUN.running)return SIGNAL_RUN.nodeValues.has(id)?SIGNAL_RUN.nodeValues.get(id):null;
  return S.graph.evaluate(S.graph.tree(id),vals);
}
function signal(v){
  return S.mode==='syntax'?{
    color:'#c8b894',dash:''
  }
  :{
    color:S.mono?'#e7ecf2':v===null?'#b6bec9':v?'#56b4e9':'#e69f00',dash:v===null?'1 6':v?'':'10 6'
  };
}
// 構文ではゲート種別を色と輪郭で区別する。信号の真偽とは分離する。
const SHAPES={
  NAND:'M 0 0 H 50 C 94 0 94 72 50 72 H 0 Z',
  NOR:'M 0 0 Q 50 0 82 36 Q 50 72 0 72 Q 20 36 0 0 Z',
  XOR:'M 0 0 Q 60 0 100 36 Q 60 72 0 72 Q 24 36 0 0 Z',
  NOT:'M 0 0 L 100 36 L 0 72 Z',
  AND:'M 0 0 H 64 C 112 0 112 72 64 72 H 0 Z',
  OR:'M 0 0 Q 60 0 100 36 Q 60 72 0 72 Q 24 36 0 0 Z',
  IMPLY:'M 0 0 H 68 L 100 36 L 68 72 H 0 Z',
  IFF:'M 22 0 H 78 L 100 36 L 78 72 H 22 L 0 36 Z'
};
// 形と端子の座標はそのまま、塗りだけに材質の陰影を付ける。
function nodeFinishTint(color,toward,amount){
 const parts=[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*(1-amount)+toward*amount));
 return '#'+parts.map(v=>v.toString(16).padStart(2,'0')).join('');
}
function appendNodeFinishes(defs){
 const colors={ivory:'#e9dfc7',...Object.fromEntries(Object.entries(GATES).map(([type,gate])=>[type,gate.color]))};
 for(const [name,color]of Object.entries(colors)){
  const gradient=svg('linearGradient',{id:'finish-'+name,x1:'0%',y1:'0%',x2:'25%',y2:'100%'});
  gradient.append(svg('stop',{offset:'0%','stop-color':nodeFinishTint(color,255,.42)}),svg('stop',{offset:'18%','stop-color':color}),svg('stop',{offset:'78%','stop-color':color}),svg('stop',{offset:'100%','stop-color':nodeFinishTint(color,0,.23)}));defs.append(gradient);
 }
 const port=svg('radialGradient',{id:'finish-port',cx:'35%',cy:'25%',r:'80%'});
 port.append(svg('stop',{offset:'0%','stop-color':'#fff8dc'}),svg('stop',{offset:'48%','stop-color':'#d9bf84'}),svg('stop',{offset:'100%','stop-color':'#735735'}));defs.append(port);
}
function nodeBody(n){
  if(n.hole)return svg('rect',{width:100,height:72,rx:9,class:'body hole-body'});
  const gate=GATES[n.type];
  const fill='url(#finish-'+(S.mode==='syntax'&&gate&&!S.mono?n.type:'ivory')+')';
  const attrs={class:'body',style:`fill:${fill}`};
  if(['NAND','NOR','XOR'].includes(n.type)){
    const group=svg('g');group.append(svg('path',{...attrs,d:SHAPES[n.type]}));
    if(n.type==='XOR')group.append(svg('path',{d:'M -8 0 Q 16 36 -8 72',class:'body',style:'fill:none'}));
    else group.append(svg('circle',{...attrs,cx:88,cy:36,r:6}));
    return group;
  }
  return gate?svg('path',{...attrs,d:SHAPES[n.type]}):svg('rect',{...attrs,width:100,height:72,rx:9});
}
function render(){
  const w=$('world');
  w.replaceChildren();
  w.setAttribute('transform','translate(0 0)');
  const bounds=$('canvas').getBoundingClientRect();
  // 中央のゲートが固定入出力欄に重ならないように切り抜く。
  const defs=svg('defs'); const clip=svg('clipPath',{id:'workspaceClip'});
  clip.append(svg('rect',{x:140,y:0,width:Math.max(0,bounds.width-280),height:bounds.height})); defs.append(clip); appendNodeFinishes(defs); w.append(defs);
  for(const x of [0,bounds.width-140])w.append(svg('rect',{x,y:0,width:140,height:bounds.height,fill:'#102139','fill-opacity':'.18','pointer-events':'none'}));
  w.append(svg('text',{x:18,y:22,fill:'#e1d4b9','font-size':12},'入力'),svg('text',{x:bounds.width-118,y:22,fill:'#e1d4b9','font-size':12},'出力'));
  const gates=svg('g',{'clip-path':'url(#workspaceClip)'});

  // 枠の内側は背景操作を通し、枠線と見出しをグループの操作対象にする。
  for(const group of S.graph.groups||[]){
    const members=group.nodes.map(id=>S.graph.get(id)).filter(Boolean);if(!members.length)continue;
    const ps=members.map(position),x=Math.min(...ps.map(p=>p.x))-18,y=Math.min(...ps.map(p=>p.y))-48;
    const width=Math.max(...ps.map(p=>p.x+100*S.zoom))-x+18,height=Math.max(...ps.map(p=>p.y+110*S.zoom))-y;
    const frame=svg('g',{'data-key':'g:'+group.id,'clip-path':'url(#workspaceClip)'});
    frame.append(svg('rect',{x,y,width,height,rx:12,class:'group-frame',style:group.nodes.every(id=>S.selection.has(nodeKey(id)))?'stroke:#8052bb;stroke-width:2.5':''}));
    frame.append(svg('text',{x:x+12,y:y+18,class:'group-title','font-size':13},group.name));w.append(frame);
  }
  const vals=values();
  for(const e of S.graph.edges){
    const a=point(S.graph.get(e.from),'out'),b=point(S.graph.get(e.to),'in',e.port),d=pathData(route(a,b)),key=edgeKey(e);
    const g=svg('g',{
      'data-key':key
    });
    if(S.selection.has(key)){
      g.append(svg('path',{
        d,class:'wire-selection'
      }));
      for(const p of [a,b])g.append(svg('rect',{
        x:p.x-4,y:p.y-4,width:8,height:8,class:'wire-handle'
      }));
    }
    const v=signalDisplayValue(e.from,vals),sig=signal(v);
    g.append(svg('path',{
      d,class:'wire',stroke:sig.color,'stroke-dasharray':sig.dash
    }),svg('path',{
      d,class:'wire-hit'
    }));
    w.append(g);
  }
  w.append(gates);
  for(const n of S.graph.nodes){
    const pos=position(n);
    const g=svg('g',{
      transform:`translate(${pos.x} ${pos.y}) scale(${fixed(n)?1:S.zoom})`,class:`node ${n.slot?'slot-node':''} ${n.locked?'locked-node':''} ${fixed(n)?'fixed':''} ${S.selection.has(nodeKey(n.id))?'selected':''}`,'data-key':nodeKey(n.id)
    });
    g.append(nodeBody(n));
    if(fixed(n))g.append(svg('rect',{x:4,y:4,width:92,height:64,rx:6,class:'node-inlay','pointer-events':'none'}));
    g.append(svg('title',{},n.hole?'クリックして結合子を選択':n.alias||n.label||n.type));
    if(S.selection.has(nodeKey(n.id)))g.append(svg('rect',{
      x:-5,y:GATES[n.type]?-29:-5,width:110,height:n.type==='IMPLY'?128:GATES[n.type]?106:82,rx:11,class:'selection'
    }));
    g.append(svg('text',{
      x:n.type==='NOT'&&!n.hole?35:50,y:45,'font-size':GATES[n.type]?29:22,class:'node-symbol'
    },n.hole?'?':n.type==='INPUT'?n.label:n.type==='OUTPUT'?'Y':GATES[n.type].symbol));
    if(GATES[n.type])g.append(svg('text',{
      x:0,y:-12,'font-size':12,class:'gate-caption',style:'text-anchor:start'
    },n.hole?'クリックして選択':(n.alias?(n.alias.length>7?n.alias.slice(0,6)+'…':n.alias):(n.type==='IMPLY'?'A → B':n.type))));
    const ports=[];
    if(n.type!=='OUTPUT')ports.push(['out',0]);
    for(let i=0;i<S.graph.arity(n);i++)ports.push(['in',i]);
    for(const [kind,i]of ports){
      const p=point(n,kind,i);
      const pg=svg('g',{
        'data-node':n.id,'data-kind':kind,'data-port':i
      });
      pg.append(svg('circle',{
        cx:(p.x-pos.x)/(fixed(n)?1:S.zoom),cy:(p.y-pos.y)/(fixed(n)?1:S.zoom),r:6,class:'port'
      }),svg('circle',{
        cx:(p.x-pos.x)/(fixed(n)?1:S.zoom),cy:(p.y-pos.y)/(fixed(n)?1:S.zoom),r:14,class:'port-hit'
      }),svg('title',{
      },kind==='out'?'出力端子':`入力端子 ${i+1}${n.type==='IMPLY'?(i?' 後件':' 前件'):''}`));
      if(typeof repairPort==='function'&&kind==='in'&&repairPort(n.id,i))pg.setAttribute('class','repair-port');
      g.append(pg);
      // 含意は入力順で意味が変わるため、端子の横に役割を常時表示する。
      if(n.type==='IMPLY'&&!n.hole&&kind==='in') {
        const caption=svg('text',{
          x:i===0?-13:66,y:i===0?26:94,class:'imply-port-label','font-size':12,
          style:i===0?'text-anchor:end':'text-anchor:start'
        },i===0?'前件 A':'後件 B');
        g.append(caption);
      }
    }
    if(S.mode==='semantics'||n.type==='INPUT'){
      const v=signalDisplayValue(n.id,vals);
      g.append(svg('rect',{
        x:fixed(n)?72:76,y:fixed(n)?-13:-28,width:28,height:22,rx:5,class:'badge','data-toggle':n.id
      }),svg('text',{
        x:fixed(n)?86:90,y:fixed(n)?3:-12,'font-size':14
      },v===null?'?':Number(v)));
    }
    if(fixed(n))w.append(g);else gates.append(g);
  }
  if(S.gesture?.type==='connect'){
    const t=S.gesture;
    w.append(svg('path',{
      d:pathData(route(t.start,t.end)),class:'wire',stroke:'#8052bb','stroke-dasharray':'5 4'
    }));
  }
  if(S.gesture?.type==='box'){
    const {
      start,end
    }
    =S.gesture;
    w.append(svg('rect',{
      x:Math.min(start.x,end.x),y:Math.min(start.y,end.y),width:Math.abs(end.x-start.x),height:Math.abs(end.y-start.y),class:'marquee'
    }));
  }
  $('legend').hidden=S.mode!=='semantics';
  // 追加ボタンは入力列の末尾。10入力でも最後までスクロールできる。
  $('addInput').style.top=(42+inputs().length*96-S.inputScroll)+'px';
  $('addInput').disabled=inputs().length>=10;

  $('zoomLevel').textContent=Math.round(S.zoom*100)+'%';
  renderResult();
  applyTrace();
}
function renderResult(){
  const tree=S.graph.tree(output().id);
  $('expression').textContent=S.graph.expression(tree);
  $('definitions').textContent=['展開：'+S.graph.expression(tree,false),...S.graph.nodes.filter(n=>n.alias).map(n=>n.alias+' := '+S.graph.expression(S.graph.tree(n.id),false))].join('\n');
  $('syntax').setAttribute('aria-pressed',S.mode==='syntax');
  $('semantics').setAttribute('aria-pressed',S.mode==='semantics');
  $('truthPanel').hidden=S.mode!=='semantics';
  $('truth').replaceChildren();
  if(S.mode==='semantics'){
    const table=document.createElement('table');
    const head=table.createTHead().insertRow();
    for(const name of [...inputs().map(n=>n.label),'Y']){
      const th=document.createElement('th');
      th.textContent=name;
      head.append(th);
    }
    const body=table.createTBody();
    for(const row of S.graph.truthTable(output().id)){
      const tr=body.insertRow();
      if(inputs().every(n=>n.value===row.values[n.id]))tr.className='current';
      for(const v of [...inputs().map(n=>row.values[n.id]),row.result])tr.insertCell().textContent=v===null?'?':Number(v);
      tr.onclick=()=>change(()=>inputs().forEach(n=>n.value=row.values[n.id]));
    }
    $('truth').append(table);
  }
  status(S.graph.expression(tree,false).includes('?')?'未接続の入力があります。? は未確定です。':`${S.selection.size} 個選択 · ${S.mono?'モノクロ':'カラー'} · 出力Yは1つに固定`);
}

/* 追跡は選択と信号値から独立させる。上流・下流は別々に探索し、兄弟の枝へ広げない。 */
function nodeName(id){const n=S.graph.get(id);return n?(n.type==='INPUT'?n.label:n.type==='OUTPUT'?'Y':n.alias||n.type+' #'+n.id):'?';}
function edgeDescription(e){const n=S.graph.get(e.to);const port=n.type==='IMPLY'?(e.port===0?'前件 A':'後件 B'):n.type==='OUTPUT'?'入力':'入力 '+(e.port+1);return nodeName(e.from)+' → '+nodeName(e.to)+'（'+port+'）';}
function tracePaths(){
  const nodes=new Set(),edges=new Set();let description='';
  const addEdge=e=>{edges.add(edgeKey(e));nodes.add(e.from);nodes.add(e.to);};
  const walk=(id,up,visited=new Set())=>{if(visited.has(id))return;visited.add(id);nodes.add(id);for(const e of S.graph.edges)if(up?e.to===id:e.from===id){addEdge(e);walk(up?e.from:e.to,up,visited);}};
  if(S.hover?.kind==='edge'){
    const e=S.graph.edges.find(e=>edgeKey(e)===S.hover.key);if(e){addEdge(e);description=edgeDescription(e);}
  }else if(S.hover?.kind==='port'){
    const h=S.hover;nodes.add(h.node);
    const related=S.graph.edges.filter(e=>h.portKind==='out'?e.from===h.node:e.to===h.node&&e.port===h.port);
    related.forEach(addEdge);description=related.length?related.map(edgeDescription).join(' / '):nodeName(h.node)+' · 未接続の端子';
  }else{
    const selected=S.graph.nodes.filter(n=>S.selection.has(nodeKey(n.id))).map(n=>n.id);
    const focus=S.hover?.kind==='node'?[S.hover.node]:selected;
    for(const id of focus){walk(id,true);walk(id,false);}
    for(const e of S.graph.edges)if(S.selection.has(edgeKey(e)))addEdge(e);
    if(focus.length)description=focus.map(nodeName).join('・')+' · 入力元から出力先までの経路';
    else if(edges.size)description=[...edges].map(key=>edgeDescription(S.graph.edges.find(e=>edgeKey(e)===key))).join(' / ');
  }
  return {nodes,edges,description};
}
function applyTrace(){
  const trace=tracePaths();
  for(const el of document.querySelectorAll('#world [data-key]')){
    const key=el.dataset.key;el.classList.toggle('traced',key.startsWith('n:')?trace.nodes.has(Number(key.slice(2))):trace.edges.has(key));
  }
  const info=$('traceInfo');info.textContent=trace.description;info.hidden=!trace.description;
}
