/* 演出用の純粋な計画。実際の正解判定は既存の判定エンジンへ任せる。 */
function signalDepths(graph){
  const memo=new Map(),visiting=new Set();
  function depth(id){if(memo.has(id))return memo.get(id);if(visiting.has(id))throw Error('循環する式は検証できません');visiting.add(id);const incoming=graph.edges.filter(e=>e.to===id);const level=incoming.length?1+Math.max(...incoming.map(e=>depth(e.from))):0;visiting.delete(id);memo.set(id,level);return level;}
  graph.nodes.forEach(n=>depth(n.id));return memo;
}
function makeSignalCases(graph,problem,api){
  const ins=graph.nodes.filter(n=>n.type==='INPUT'),out=graph.nodes.find(n=>n.type==='OUTPUT'),tree=graph.tree(out.id);
  const target=problem&&!['counterexample','difference'].includes(problem.kind)?api.targetRows(problem):null;
  return Array.from({length:2**ins.length},(_,index)=>{
    const values=Object.fromEntries(ins.map((n,j)=>[n.id,Boolean(index>>(ins.length-1-j)&1)]));
    const labels=Object.fromEntries(ins.map(n=>[n.label,values[n.id]])),actual=graph.evaluate(tree,values);
    let expected=null,ok=false,candidate=false;
    if(problem?.kind==='counterexample'){
      candidate=true;ok=problem.premises.every(f=>api.evaluateFormula(api.parseFormula(f),labels))&&!api.evaluateFormula(api.parseFormula(problem.conclusion),labels);
    }else if(problem?.kind==='difference'){
      candidate=true;ok=api.evaluateFormula(api.parseFormula(problem.formulaA),labels)!==api.evaluateFormula(api.parseFormula(problem.formulaB),labels);
    }else if(problem){const i=problem.inputs.reduce((n,label)=>n*2+(labels[label]?0:1),0);expected=target[i]?.expected??null;ok=actual!==null&&actual===expected;}
    else ok=actual!==null;
    return {values,labels,bits:ins.map(n=>Number(values[n.id])).join(''),actual,expected,ok,candidate};
  });
}
if(typeof module!=='undefined')module.exports={signalDepths,makeSignalCases};
