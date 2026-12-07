/* 論理エンジン：画面には依存しない。辺の向きは from → to。 */
const GATES = {
  NAND: {symbol:'↑',arity:2,color:'#86bfae',evaluate:(a,b)=>!(a&&b)},
  NOR: {symbol:'↓',arity:2,color:'#dba0a5',evaluate:(a,b)=>!(a||b)},
  XOR: {symbol:'⊕',arity:2,color:'#b4b8eb',evaluate:(a,b)=>a!==b},
  NOT: {
    symbol:'¬', arity:1, color:'#b69adc', evaluate:a=>!a
  },   AND: {
    symbol:'∧', arity:2, color:'#85b0ed', evaluate:(a,b)=>a&&b
  },   OR: {
    symbol:'∨', arity:2, color:'#e0b474', evaluate:(a,b)=>a||b
  },   IMPLY: {
    symbol:'→', arity:2, color:'#87b9d2', evaluate:(a,b)=>!a||b
  },   IFF: {
    symbol:'↔', arity:2, color:'#c7a0d9', evaluate:(a,b)=>a===b
  }
};
class LogicGraph {
  constructor(){
    this.nodes=[];
    this.edges=[];
    this.nextId=1;
  }
  add(type, data={
  }){
    if(type==='OUTPUT'&&this.nodes.some(n=>n.type==='OUTPUT'))throw Error('出力は1つに固定です');
    const node={
      id:this.nextId++,type,...data
    };
    this.nodes.push(node);
    return node;
  }
  get(id){
    return this.nodes.find(node=>node.id===id);
  }
  arity(node){
    return node.type==='INPUT'?0:node.type==='OUTPUT'?1:GATES[node.type].arity;
  }
  incoming(id,port){
    return this.edges.find(edge=>edge.to===id&&edge.port===port);
  }
  // DFS: 新しい辺 A→B が循環を作るのは B から A に到達できるとき。
  reachable(start,target,visited=new Set()){
    if(start===target)return true;
    if(visited.has(start))return false;
    visited.add(start);
    return this.edges.filter(e=>e.from===start).some(e=>this.reachable(e.to,target,visited));
  }
  connect(from,to,port){
    const a=this.get(from),b=this.get(to);
    if(!a||!b||a.type==='OUTPUT'||!Number.isInteger(port)||port<0||port>=this.arity(b))throw Error('無効な接続です');
    if(this.reachable(to,from))throw Error('循環する接続はできません');
    // 同じ入力端子への接続は置き換える。
    this.edges=this.edges.filter(e=>e.to!==to||e.port!==port);
    this.edges.push({
      from,to,port
    });
  }
  remove(id){
    if(this.get(id)?.type==='OUTPUT')return;
    this.nodes=this.nodes.filter(n=>n.id!==id);
    this.edges=this.edges.filter(e=>e.from!==id&&e.to!==id);
  }
  // 出力から逆方向に再帰し、帰りがけに構文木を生成する。
  tree(id,memo=new Map()){
    if(memo.has(id))return memo.get(id);
    const node=this.get(id);
    if(!node)return {
      type:'MISSING'
    };
    let tree;
    if(node.type==='INPUT')tree={
      type:'INPUT',id:node.id,label:node.label
    };
    else{
      const args=Array.from({
        length:this.arity(node)
      },(_,port)=>this.tree(this.incoming(id,port)?.from,memo));
      tree=node.type==='OUTPUT'?args[0]:{
        type:node.type,args,alias:node.alias
      };
    }
    memo.set(id,tree);
    return tree;
  }
  // 未接続は ? として表現。別名を使わない場合は完全展開する。
  expression(tree, aliases=true){
    if(tree.type==='MISSING')return '?';
    if(tree.type==='INPUT')return tree.label;
    if(aliases&&tree.alias)return tree.alias;
    const args=tree.args.map(t=>this.expression(t,aliases));
    return tree.type==='NOT'?`¬${args[0]}`:`(${args[0]} ${GATES[tree.type].symbol} ${args[1]})`;
  }
  // null は未確定。接続不足を false として扱わない。
  evaluate(tree,values,memo=new Map()){
    if(memo.has(tree))return memo.get(tree);
    let result;
    if(tree.type==='MISSING')result=null;
    else if(tree.type==='INPUT')result=values[tree.id]??null;
    else{
      const args=tree.args.map(t=>this.evaluate(t,values,memo));
      result=args.includes(null)?null:GATES[tree.type].evaluate(...args);
    }
    memo.set(tree,result);
    return result;
  }
  truthTable(id){
    const inputs=this.nodes.filter(n=>n.type==='INPUT'),tree=this.tree(id);
    if(inputs.length>10)return null;
    return Array.from({
      length:2**inputs.length
    },(_,i)=>{
      const values=Object.fromEntries(inputs.map((n,j)=>[n.id,Boolean((2**inputs.length-1-i)>>(inputs.length-1-j)&1)]));
      return {
        values,result:this.evaluate(tree,values)
      };
    });
  }
  export(){
    return {
      nodes:this.nodes,edges:this.edges,nextId:this.nextId,groups:this.groups||[],gameTask:this.gameTask,challengeAnswer:this.challengeAnswer
    };
  }
  static import(data){
    if(!Array.isArray(data.nodes)||!Array.isArray(data.edges))throw Error('保存形式が不正です');
    const g=new LogicGraph();
    const ids=new Set();
    const names=new Set();
    for(const n of data.nodes){
      if(!Number.isSafeInteger(n.id)||n.id<1||ids.has(n.id)||!['INPUT','OUTPUT',...Object.keys(GATES)].includes(n.type))throw Error('ノードが不正です');
      if(n.type==='INPUT'&&(typeof n.label!=='string'||!n.label.trim()||names.has(n.label)))throw Error('命題変数が不正です');
      if(n.type==='INPUT')names.add(n.label);
      ids.add(n.id);
      g.nodes.push({
        id:n.id,type:n.type,label:String(n.label??''),value:Boolean(n.value),x:Number.isFinite(n.x)?n.x:n.type==='INPUT'?70:n.type==='OUTPUT'?650:340,y:Number.isFinite(n.y)?n.y:n.type==='INPUT'?70+g.nodes.filter(m=>m.type==='INPUT').length*110:150,alias:typeof n.alias==='string'?n.alias:'',hole:Boolean(n.hole),slot:typeof n.slot==='string'?n.slot:'',locked:Boolean(n.locked)
      });
    }
    if(g.nodes.filter(n=>n.type==='OUTPUT').length!==1)throw Error('出力は1つ必要です');
    if(g.nodes.filter(n=>n.type==='INPUT').length>10)throw Error('入力は10個までです');
    for(const e of data.edges)g.connect(e.from,e.to,e.port);
    if(typeof data.gameTask==='string')g.gameTask=data.gameTask;
    if(['none','assignment'].includes(data.challengeAnswer))g.challengeAnswer=data.challengeAnswer;
    g.groups=[];
    const grouped=new Set();
    for(const item of data.groups||[]) {
      if(typeof item.id!=='string'||typeof item.name!=='string'||!Array.isArray(item.nodes)||!item.nodes.length||!item.nodes.includes(item.root)||!GATES[g.get(item.root)?.type])throw Error('グループが不正です');
      if(g.groups.some(m=>m.id===item.id))throw Error('グループIDが重複しています');
      for(const id of item.nodes){if(!GATES[g.get(id)?.type]||grouped.has(id))throw Error('グループのメンバーが不正です');grouped.add(id);}
      g.groups.push({id:item.id,name:item.name,nodes:[...item.nodes],root:item.root});
    }
    g.nextId=Math.max(0,...ids,...g.groups.map(item=>Number(item.id.replace(/^g/,''))||0))+1;
    return g;
  }
}
if(typeof module!=='undefined')module.exports={
  LogicGraph,GATES
};
