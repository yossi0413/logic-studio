/* 星は問題の難易度。成績やヒント使用の評価とは区別する。 */
const DIFFICULTY_PARSE=typeof module!=='undefined'?require('./game-engine.js').parseFormula:parseFormula;
const DIFFICULTY_NAMES=['','入門','標準','発展'];
function problemDifficulty(problem){
  if(Number.isInteger(problem.stars)&&problem.stars>=1&&problem.stars<=3)return problem.stars;
  if(problem.randomSpec)return {easy:1,medium:2,hard:3}[problem.randomSpec.difficulty]||1;
  const overrides={'syntax-and-not':1,'syntax-imply':2,'table-xor':2,'table-majority':2,'fill-and':1,'fill-inner':1,'fill-two':3,'repair-imply':2,'hunt-converse':1,'hunt-modus':2,'min-double':1,'min-absorb':2,'nand-not':1,'nand-and':2,'nand-or':2,'nor-not':1,'nor-or':2,'nor-and':2};
  if(overrides[problem.id])return overrides[problem.id];
  const count=t=>t.type==='INPUT'?0:1+t.args.reduce((n,a)=>n+count(a),0);
  const formulas=[problem.startFormula||problem.target||problem.tableFormula,problem.formulaA,problem.formulaB,...(problem.premises||[]),problem.conclusion].filter(Boolean);
  const complexity=Math.max(0,...formulas.map(f=>count(DIFFICULTY_PARSE(f))));
  if(problem.inputs.length>=4||complexity>=6)return 3;
  if(problem.inputs.length>=3||complexity>=3||['equivalence','counterexample','difference','minimize'].includes(problem.kind))return 2;
  return 1;
}
function difficultyText(problem){const stars=problemDifficulty(problem);return '★'.repeat(stars)+'☆'.repeat(3-stars);}
if(typeof module!=='undefined')module.exports={problemDifficulty,difficultyText};
else{
  function difficultyBadge(problem){const badge=ui('span','difficulty-stars',difficultyText(problem)+' · '+DIFFICULTY_NAMES[problemDifficulty(problem)]);badge.setAttribute('aria-label','難易度3段階中'+problemDifficulty(problem));badge.title='難易度の目安です。正解の評価やヒント利用とは別です。';return badge;}
  const previousDifficultyCard=requestCard;requestCard=function(problem){const card=previousDifficultyCard(problem),children=Array.from(card.children);card.replaceChildren(...children.slice(0,2),difficultyBadge(problem),...children.slice(2));return card;};
  const previousDifficultyDetail=requestDetail;requestDetail=function(problem){const paper=previousDifficultyDetail(problem);const container=Array.from(paper.children).find(n=>n.className==='letter-scroll')||paper;const children=Array.from(container.children),heading=children.findIndex(n=>n.tagName==='H2');container.replaceChildren(...children.slice(0,heading+1),difficultyBadge(problem),...children.slice(heading+1));return paper;};
  const previousDifficultyDelivery=deliveryOrder;deliveryOrder=function(){const order=previousDifficultyDelivery(),intro=order.filter(p=>introductoryJobs.includes(p.id)),rest=order.filter(p=>!introductoryJobs.includes(p.id));rest.sort((a,b)=>problemDifficulty(a)-problemDifficulty(b));return [...intro,...rest];};
  const previousDifficultyRender=renderFlow;renderFlow=function(){previousDifficultyRender();const p=findProblem(LAB.activeId);if(p){$('currentRequest').textContent=difficultyText(p)+' '+$('currentRequest').textContent;$('currentRequest').title=p.title+' / '+DIFFICULTY_NAMES[problemDifficulty(p)];}};
  renderFlow();
}
