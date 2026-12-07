/* シード付き問題生成。参照解から出題するため、使えるゲートで必ず解ける。 */
const RANDOM_ENGINE=typeof module!=='undefined'?require('./game-engine.js'):{parseFormula,evaluateFormula};
const RANDOM_SYMBOLS={NOT:'¬',AND:'∧',OR:'∨',IMPLY:'→',IFF:'↔',NAND:'↑',NOR:'↓',XOR:'⊕'};
function seededRandom(seed){let state=seed>>>0;return ()=>{state+=0x6D2B79F5;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function formulaString(tree){return tree.type==='INPUT'?tree.label:tree.type==='NOT'?'¬('+formulaString(tree.args[0])+')':'('+formulaString(tree.args[0])+' '+RANDOM_SYMBOLS[tree.type]+' '+formulaString(tree.args[1])+')';}
function randomTree(names,budget,random,operators){
  const leaf=name=>({type:'INPUT',label:name}),pick=list=>list[Math.floor(random()*list.length)];
  const parts=names.map(leaf),binary=operators.filter(t=>t!=='NOT');let count=0;
  // すべての入力を一度は含む木から始め、難易度に応じて枝を足す。
  while(parts.length>1){const a=parts.splice(Math.floor(random()*parts.length),1)[0],b=parts.splice(Math.floor(random()*parts.length),1)[0];parts.push({type:pick(binary),args:[a,b]});count++;}
  let tree=parts[0];while(count<budget){if(operators.includes('NOT')&&random()<.45)tree={type:'NOT',args:[tree]};else{const extra=leaf(pick(names));tree={type:pick(binary),args:random()<.5?[tree,extra]:[extra,tree]};}count++;}return tree;
}
function basicTree(tree){
  if(tree.type==='INPUT')return tree;const a=tree.args.map(basicTree),op=(type,...args)=>({type,args});
  switch(tree.type){case 'NOT':case 'AND':case 'OR':return op(tree.type,...a);case 'IMPLY':return op('OR',op('NOT',a[0]),a[1]);case 'NAND':return op('NOT',op('AND',...a));case 'NOR':return op('NOT',op('OR',...a));case 'XOR':return op('OR',op('AND',a[0],op('NOT',a[1])),op('AND',op('NOT',a[0]),a[1]));case 'IFF':return op('OR',op('AND',...a),op('AND',op('NOT',a[0]),op('NOT',a[1])));}
}
function restrictedTree(tree,system){
  if(tree.type==='INPUT')return tree;const a=tree.args.map(t=>restrictedTree(t,system)),op=(type,...args)=>({type,args});
  if(system==='basic')return op(tree.type,...a);
  if(system==='not-or'){if(tree.type==='AND')return op('NOT',op('OR',op('NOT',a[0]),op('NOT',a[1])));return op(tree.type,...a);}
  const nand=(x,y)=>op('NAND',x,y);
  if(tree.type==='NOT')return nand(a[0],a[0]);
  if(tree.type==='AND'){const n=nand(...a);return nand(n,n);}
  return nand(nand(a[0],a[0]),nand(a[1],a[1]));
}
function formulaTruth(tree,names){return Array.from({length:2**names.length},(_,i)=>RANDOM_ENGINE.evaluateFormula(tree,Object.fromEntries(names.map((name,j)=>[name,Boolean((2**names.length-1-i)>>(names.length-1-j)&1)]))));}
function dependsOnAll(values,names){return names.every((_,j)=>{const bit=1<<(names.length-1-j);return values.some((v,i)=>v!==values[i^bit]);});}
function generateProblem(kind,difficulty,seed){
  if(!['syntax','table','equiv'].includes(kind)||!['easy','medium','hard'].includes(difficulty)||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('問題コードの形式が不正です');
  const rank={easy:0,medium:1,hard:2}[difficulty],names=['P','Q','R','S'].slice(0,rank+2),random=seededRandom(seed);
  const ops=rank===0?['NOT','AND','OR']:rank===1?['NOT','AND','OR','IMPLY','XOR']:Object.keys(RANDOM_SYMBOLS);
  let tree,truth;let found=false;
  for(let attempt=0;attempt<100;attempt++){
    tree=randomTree(names,kind==='equiv'?rank+1:[2,4,7][rank],random,kind==='table'?['NOT','AND','OR']:ops);
    if(kind==='equiv')tree={type:rank===0?(random()<.5?'IMPLY':'AND'):rank===1?'XOR':'IFF',args:[tree,{type:'INPUT',label:names[Math.floor(random()*names.length)]}]};
    truth=formulaTruth(tree,names);if(kind==='syntax'||dependsOnAll(truth,names)){found=true;break;}
  }
  // 稀な再試行上限でも、全入力が関係する既知の式を使う。
  if(!found){tree=names.map(label=>({type:'INPUT',label})).reduce((a,b)=>({type:'AND',args:[a,b]}));truth=formulaTruth(tree,names);}
  const id='random-v1-'+kind+'-'+difficulty+'-'+seed,target=formulaString(tree),label={easy:'入門',medium:'標準',hard:'発展'}[difficulty];
  const common={id,random:true,randomSpec:{kind,difficulty,seed},category:kind==='syntax'?'syntax':'semantics',inputs:names,title:'ランダム · '+label,goal:kind==='syntax'?'指定された式と同じ構造の回路を作ってください。':kind==='table'?'目標の真理値表と同じ出力になる回路を作ってください。':'指定されたゲートだけで、目標の式と同値な回路を作ってください。'};
  if(kind==='syntax')return {...common,kind:'reproduce',target,solution:target,hint:'括弧の内側から順に組み立て、最後にいちばん外側の結合子を置きましょう。'};
  if(kind==='table')return {...common,kind:'table',table:truth.map(Number),solution:target,hint:'出力1になる行に注目し、その入力パターンをAND・NOTで作ってORでまとめる方法があります。'};
  const system=['not-or','basic','nand'][rank],solution=formulaString(restrictedTree(basicTree(tree),system));
  return {...common,kind:'equivalence',target,solution,allowed:[['NOT','OR'],['NOT','AND','OR'],['NAND']][rank],hint:rank===2?'NANDで否定・AND・ORを作る基本問題を使い、部分式ごとに置き換えましょう。':'含意やXORなどをNOT・AND・ORへ分解し、使えないANDはド・モルガンの法則で置き換えます。'};
}
function problemFromCode(code){const m=/^random-v1-(syntax|table|equiv)-(easy|medium|hard)-(0|[1-9][0-9]{0,9})$/.exec(code);if(!m)return null;const seed=Number(m[3]);return seed<=4294967295?generateProblem(m[1],m[2],seed):null;}
function findProblem(id){let problem=PROBLEMS.find(p=>p.id===id);if(!problem&&typeof id==='string'){problem=problemFromCode(id);if(problem)PROBLEMS.push(problem);}return problem;}
if(typeof module!=='undefined')module.exports={generateProblem,problemFromCode,formulaTruth,dependsOnAll,formulaString};
