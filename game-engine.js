/* 学習用の判定エンジン。DOM・座標・配線経路に依存しない。 */
function parseFormula(source){
  const tokens=[];const re=/\s*(<->|↔|->|→|⊕|↑|↓|\^|&&|∧|&|\|\||∨|\||¬|!|~|\(|\)|[\p{L}_][\p{L}\p{N}_]*)/uy;
  let offset=0;while(offset<source.length){if(!source.slice(offset).trim())break;re.lastIndex=offset;const m=re.exec(source);if(!m)throw Error('論理式を読み取れません：'+source.slice(offset));tokens.push(m[1]);offset=re.lastIndex;}
  let i=0;const types={'⊕':'XOR','^':'XOR','↑':'NAND','↓':'NOR','<->':'IFF','↔':'IFF','->':'IMPLY','→':'IMPLY','&&':'AND','∧':'AND','&':'AND','||':'OR','∨':'OR','|':'OR'};
  const precedence={IFF:1,IMPLY:2,OR:3,XOR:3,NOR:3,AND:4,NAND:4};
  function expr(min=0){let left;const t=tokens[i++];
    if(['¬','!','~'].includes(t))left={type:'NOT',args:[expr(5)]};
    else if(t==='('){left=expr();if(tokens[i++]!==')')throw Error('括弧が対応していません');}
    else if(t&&/^[\p{L}_]/u.test(t))left={type:'INPUT',label:t};else throw Error('式が不完全です');
    while(i<tokens.length){const type=types[tokens[i]],p=precedence[type];if(p===undefined||p<min)break;i++;const right=expr(type==='IMPLY'?p:p+1);left={type,args:[left,right]};}return left;
  }
  const result=expr();if(i!==tokens.length)throw Error('余分な記号があります');return result;
}
function normalizedTree(tree){if(tree.type==='INPUT')return {type:'INPUT',label:tree.label};if(tree.type==='MISSING')return {type:'MISSING'};return {type:tree.type,args:tree.args.map(normalizedTree)};}
function sameSyntax(a,b){return JSON.stringify(normalizedTree(a))===JSON.stringify(normalizedTree(b));}
function evaluateFormula(tree,values){if(tree.type==='INPUT')return values[tree.label]??null;if(tree.type==='MISSING')return null;const a=tree.args.map(t=>evaluateFormula(t,values));if(a.includes(null))return null;switch(tree.type){case 'NOT':return !a[0];case 'AND':return a[0]&&a[1];case 'OR':return a[0]||a[1];case 'IMPLY':return !a[0]||a[1];case 'IFF':return a[0]===a[1];case 'XOR':return a[0]!==a[1];case 'NAND':return !(a[0]&&a[1]);case 'NOR':return !(a[0]||a[1]);default:throw Error('未知の結合子');}}
function targetRows(problem){const tree=(problem.target||problem.tableFormula)?parseFormula(problem.target||problem.tableFormula):null;return Array.from({length:2**problem.inputs.length},(_,i)=>{const values=Object.fromEntries(problem.inputs.map((name,j)=>[name,Boolean((2**problem.inputs.length-1-i)>>(problem.inputs.length-1-j)&1)]));return {values,expected:tree?evaluateFormula(tree,values):Boolean(problem.table[i])};});}
function assessGame(graph,problem){
  const ins=graph.nodes.filter(n=>n.type==='INPUT'),out=graph.nodes.find(n=>n.type==='OUTPUT');
  if(!out||ins.length!==problem.inputs.length||problem.inputs.some(name=>!ins.some(n=>n.label===name)))return {ok:false,message:'課題で指定された入力名・入力数を使ってください。',rows:[]};
  const gates=graph.nodes.filter(n=>!['INPUT','OUTPUT'].includes(n.type));
  if(problem.allowed&&gates.some(n=>!problem.allowed.includes(n.type)))return {ok:false,message:'使用できないゲートがあります。未接続のゲートも判定対象です。',rows:[]};
  if(Number.isInteger(problem.maxGates)&&gates.length>problem.maxGates)return {ok:false,message:'ゲート数の上限は'+problem.maxGates+'個です。',rows:[]};
  if(['fill','repair','counterexample','difference','minimize'].includes(problem.kind)){
    const rules=typeof module!=='undefined'?require('./challenge-engine.js'):{assessChallenge};
    return rules.assessChallenge(graph,problem,{parseFormula,evaluateFormula,sameSyntax,syntaxMismatch,targetRows});
  }
  const actual=graph.tree(out.id);
  // 展開済みの木を比較する。別名・共有・座標は無視し、結合子と引数の順序は保持する。
  if(problem.category==='syntax'){
    const ok=sameSyntax(actual,parseFormula(problem.target));return {ok,mismatch:ok?null:syntaxMismatch(actual,parseFormula(problem.target)),rows:[],message:ok?'正解。展開した構文木が一致しました。':'構文が違います。結合子・否定の位置・左右の順序・括弧のまとまりを確認してください。'};
  }
  const rows=targetRows(problem).map(row=>({...row,actual:graph.evaluate(actual,Object.fromEntries(ins.map(n=>[n.id,row.values[n.label]])))}));
  const ok=rows.every(row=>row.actual===row.expected);
  return {ok,rows,message:ok?'正解。すべての入力で出力が一致しました。':rows.some(row=>row.actual===null)?'未接続の端子があります。? を確認してください。':'出力が一致しない入力があります。比較表の行を確認してください。'};
}
if(typeof module!=='undefined')module.exports={parseFormula,normalizedTree,sameSyntax,evaluateFormula,targetRows,assessGame};

// 最初に異なる部分式を、根からの入力番号の列として返す。
function syntaxMismatch(actual,expected,path=[]){
  if(actual.type!==expected.type||(actual.type==='INPUT'&&actual.label!==expected.label))return {path,actual:actual.type==='INPUT'?actual.label:actual.type,expected:expected.type==='INPUT'?expected.label:expected.type};
  for(let i=0;i<(expected.args||[]).length;i++){const mismatch=syntaxMismatch(actual.args[i],expected.args[i],[...path,i]);if(mismatch)return mismatch;}
  return null;
}
