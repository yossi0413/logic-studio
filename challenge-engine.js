/* 追加ゲームの初期回路と判定。DOMには依存しない。 */
const CHALLENGE_KINDS=['fill','repair','counterexample','difference','minimize'];
function isChallenge(problem){return !!problem&&CHALLENGE_KINDS.includes(problem.kind);}
function isHunter(problem){return !!problem&&['counterexample','difference'].includes(problem.kind);}
function challengeNodeAt(graph,path){let id=graph.incoming(graph.nodes.find(n=>n.type==='OUTPUT').id,0)?.from;for(const port of path)id=graph.incoming(id,port)?.from;return graph.get(id);}
function createChallengeGraph(problem,Graph,parse){
  const g=new Graph();g.gameTask=problem.id;const variables={};
  problem.inputs.forEach((label,i)=>variables[label]=g.add('INPUT',{label,value:false,x:18,y:42+i*96}));
  const out=g.add('OUTPUT',{label:'Y',x:650,y:150}),rows={};
  function add(tree){if(tree.type==='INPUT')return {node:variables[tree.label],height:0};const children=tree.args.map(add),height=1+Math.max(...children.map(c=>c.height)),row=rows[height]||0;rows[height]=row+1;const n=g.add(tree.type,{x:170+height*130,y:70+row*115});children.forEach((c,i)=>g.connect(c.node.id,n.id,i));return {node:n,height};}
  const formula=problem.kind==='counterexample'?problem.conclusion:problem.kind==='difference'?problem.formulaA:problem.startFormula||problem.target;
  const root=add(parse(formula)).node;g.connect(root.id,out.id,0);
  if(problem.kind==='counterexample')problem.premises.forEach((formula,i)=>{const n=add(parse(formula)).node;if(n.type!=='INPUT')n.alias='前提'+(i+1);});
  if(problem.kind==='difference'){if(root.type!=='INPUT')root.alias='回路A';const b=add(parse(problem.formulaB)).node;if(b.type!=='INPUT')b.alias='回路B';}
  if(problem.kind==='fill')problem.holes.forEach((path,i)=>{const n=challengeNodeAt(g,path);n.hole=true;n.slot='slot-'+i;});
  if(problem.kind==='repair')for(const edit of problem.miswires){const n=challengeNodeAt(g,edit.path);g.connect(variables[edit.source].id,n.id,edit.port);}
  for(const n of g.nodes)n.locked=problem.kind!=='minimize';
  g.challengeAnswer='assignment';return g;
}
function editableRepairPorts(graph,problem){return (problem.repairPorts||[]).map(p=>({to:challengeNodeAt(graph,p.path).id,port:p.port}));}
function challengeStructureValid(graph,problem,api){
  if(problem.kind==='minimize')return true;
  const baseline=createChallengeGraph(problem,graph.constructor,api.parseFormula);
  if(graph.nodes.length!==baseline.nodes.length)return false;
  for(const b of baseline.nodes){const n=graph.get(b.id);if(!n||n.label!==b.label&&b.type==='INPUT')return false;
    if(b.slot){if(graph.arity(n)!==baseline.arity(b))return false;}
    else if(n.type!==b.type)return false;
  }
  const ports=problem.kind==='repair'?editableRepairPorts(baseline,problem):[];
  const fixed=e=>!ports.some(p=>p.to===e.to&&p.port===e.port);
  const signature=edges=>JSON.stringify(edges.filter(fixed).map(e=>[e.from,e.to,e.port]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
  return signature(graph.edges)===signature(baseline.edges);
}
function hunterCondition(problem,values,evaluate,parse){
  if(problem.kind==='difference')return evaluate(parse(problem.formulaA),values)!==evaluate(parse(problem.formulaB),values);
  return problem.premises.every(formula=>evaluate(parse(formula),values)===true)&&evaluate(parse(problem.conclusion),values)===false;
}
function assessChallenge(graph,problem,api){
  if(!challengeStructureValid(graph,problem,api))return {ok:false,rows:[],message:'固定された部分が変わっています。「やり直す」で課題の回路を戻してください。'};
  if(isHunter(problem)){
    const values=Object.fromEntries(graph.nodes.filter(n=>n.type==='INPUT').map(n=>[n.label,n.value]));
    let ok,message;
    if(graph.challengeAnswer==='none'){
      const exists=Array.from({length:2**problem.inputs.length},(_,i)=>Object.fromEntries(problem.inputs.map((name,j)=>[name,Boolean(i>>(problem.inputs.length-1-j)&1)]))).some(v=>hunterCondition(problem,v,api.evaluateFormula,api.parseFormula));
      ok=!exists;message=ok?'正解。全入力を調べても条件を満たす反例はありません。':'条件を満たす入力は存在します。別の組合せを探してみましょう。';
    }else{
      ok=hunterCondition(problem,values,api.evaluateFormula,api.parseFormula);
      message=ok?(problem.kind==='difference'?'発見！この入力で2つの出力が異なります。':'発見！前提がすべて真で、結論が偽です。'):(problem.kind==='difference'?'この入力では出力が同じです。別の入力を試しましょう。':'この入力は「前提すべて真、結論は偽」になっていません。');
    }
    return {ok,rows:[],values,message};
  }
  if(problem.kind==='fill'&&graph.nodes.some(n=>n.hole))return {ok:false,rows:[],message:'まだ「?」の穴が残っています。クリックしてゲートを選んでください。'};
  const out=graph.nodes.find(n=>n.type==='OUTPUT'),tree=graph.tree(out.id);
  if(problem.category==='syntax'){
    const expected=api.parseFormula(problem.target),ok=api.sameSyntax(tree,expected);return {ok,rows:[],mismatch:ok?null:api.syntaxMismatch(tree,expected),message:ok?'正解。指定された構文に直りました。':'まだ構文が違います。ゲートと入力の順序を確認してください。'};
  }
  const ins=graph.nodes.filter(n=>n.type==='INPUT'),rows=api.targetRows(problem).map(row=>({...row,actual:graph.evaluate(tree,Object.fromEntries(ins.map(n=>[n.id,row.values[n.label]])))}));
  const equivalent=rows.every(r=>r.actual===r.expected),count=graph.nodes.filter(n=>!['INPUT','OUTPUT'].includes(n.type)).length;
  if(problem.kind==='minimize'){
    const start=createChallengeGraph(problem,graph.constructor,api.parseFormula).nodes.filter(n=>!['INPUT','OUTPUT'].includes(n.type)).length;
    const ok=equivalent&&count<=problem.goalGates&&count<start;
    return {ok,rows,count,start,goal:problem.goalGates,message:!equivalent?'出力が変わっています。まず意味を同じに保ちましょう。':ok?'目標達成！同じ働きのまま '+start+'個から'+count+'個に減らせました。':'意味は同じです。現在'+count+'個、目標は'+problem.goalGates+'個以下です。'};
  }
  return {ok:equivalent,rows,message:equivalent?'正解。すべての入力で目標と一致しました。':'まだ違う出力があります。接続やゲートを見直しましょう。'};
}
if(typeof module!=='undefined')module.exports={isChallenge,isHunter,createChallengeGraph,challengeNodeAt,editableRepairPorts,challengeStructureValid,hunterCondition,assessChallenge};
