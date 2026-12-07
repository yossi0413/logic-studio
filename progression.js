/* 道具の発見と評判。既存の提出記録を唯一の実績として使い、二重加算を防ぐ。 */
PROBLEMS.push(...RESEARCH_PROBLEMS);
// 発見の依頼は、解放対象そのものを使って答えられないようにする。
findProblem('table-xor').allowed=['NOT','AND','OR'];
function currentResearch(){return researchProgress(REQUESTS.completed,PROBLEMS,problemDifficulty);}
function discoveredGate(type){return !DISCOVERIES.some(d=>d.gate===type)||currentResearch().unlocked.has(type);}
function requiredDiscoveries(problem){
 if(!problem)return [];
 const required=new Set((problem.allowed||[]).filter(t=>DISCOVERIES.some(d=>d.gate===t)));
 const formulas=[problem.startFormula,problem.formulaA,problem.formulaB,...(problem.premises||[]),problem.conclusion];
 if(['reproduce','fill','repair'].includes(problem.kind))formulas.push(problem.target);
 const visit=tree=>{if(DISCOVERIES.some(d=>d.gate===tree.type))required.add(tree.type);for(const arg of tree.args||[])visit(arg);};
 for(const formula of formulas.filter(Boolean))visit(parseFormula(formula));
 return [...required];
}
function researchLock(problem){
 if(!problem||REQUESTS.completed[problem.id]||LAB.activeId===problem.id)return '';
 const progress=currentResearch(),minimum=reputationRequired(problem,problemDifficulty);
 if(progress.reputation<minimum)return '評判'+minimum+'で届く依頼です（現在'+progress.reputation+'）。';
 const missing=requiredDiscoveries(problem).filter(t=>!discoveredGate(t));
 return missing.length?missing.join('・')+'の制作依頼を提出すると挑戦できます。':'';
}
const beforeResearchAccept=acceptCommission;acceptCommission=function(id){const lock=researchLock(findProblem(id));if(lock){showResearchToast(lock);return;}beforeResearchAccept(id);};
const beforeResearchDelivery=deliveryOrder;deliveryOrder=function(){
 const order=beforeResearchDelivery(),discoveries=DISCOVERIES.map(d=>findProblem(d.job));
 return [...discoveries.filter(p=>!REQUESTS.completed[p.id]&&!researchLock(p)),...order.filter(p=>!discoveries.includes(p))].filter(p=>!researchLock(p));
};
// 古い作りかけや受注中の回路は消さず、既に配置されている演算も引き続き編集できる。
function gateAvailable(type){return discoveredGate(type)||!!LAB.activeId&&requiredDiscoveries(activeProblem()).includes(type);}
const beforeResearchAdd=addNode;addNode=function(type,point){if(!gateAvailable(type)){showResearchToast(type+'は制作依頼の提出で解放されます。');return;}beforeResearchAdd(type,point);};
const beforeResearchSlot=chooseSlot;chooseSlot=function(id,type){if(!gateAvailable(type)){status(type+'はまだ解放されていません。');return;}beforeResearchSlot(id,type);};
const beforeResearchPicker=openSlotPicker;openSlotPicker=function(id){beforeResearchPicker(id);for(const b of $('gatePicker').children){const type=Object.keys(GATES).find(t=>b.textContent===GATES[t].symbol+' '+t);if(type&&!gateAvailable(type))b.hidden=true;}};
const beforeResearchLearning=renderLearning;renderLearning=function(){beforeResearchLearning();const types=Object.keys(GATES);for(let i=0;i<types.length;i++)if($('palette').children[i]&&!gateAvailable(types[i]))$('palette').children[i].hidden=true;};
function researchNote(problem){const discovery=DISCOVERIES.find(d=>d.job===problem.id);return '初回提出：評判 +'+reputationReward(problem,problemDifficulty)+(discovery?' ／ '+discovery.gate+'を解放':'');}
const beforeResearchAssessment=assessGame;assessGame=function(graph,problem){const locked=graph.nodes.filter(n=>GATES[n.type]&&!gateAvailable(n.type));if(locked.length)return {ok:false,message:'未解放の演算があります。',rows:[]};return beforeResearchAssessment(graph,problem);};
const beforeResearchDetail=requestDetail;requestDetail=function(problem){const paper=beforeResearchDetail(problem),scroll=Array.from(paper.children).find(n=>n.className==='letter-scroll')||paper;scroll.append(ui('p','research-reward',researchNote(problem)));return paper;};
const beforeResearchCard=requestCard;requestCard=function(problem){const card=beforeResearchCard(problem),tier=REPUTATION_LEVELS.filter(l=>reputationRequired(problem,problemDifficulty)>=l.minimum).at(-1);card.append(ui('small','research-client','差出人：'+tier.client));return card;};
function researchPanel(){
 const p=currentResearch(),panel=ui('section','research-progress');panel.setAttribute('aria-label','研究の進み具合');
 panel.append(ui('strong','',p.level.name+' · 評判 '+p.reputation),ui('small','',p.next?'次まで '+(p.next.minimum-p.reputation)+'：'+p.next.client+'からの依頼':'最高ランク'));
 const tools=ui('div','research-tools');for(const d of DISCOVERIES)tools.append(ui('span',p.unlocked.has(d.gate)?'discovered':'undiscovered',p.unlocked.has(d.gate)?'✓ '+d.gate:d.gate+'：'+d.title));panel.append(tools);
 
 return panel;
}
const beforeResearchDesk=commissionDesk;commissionDesk=function(filter='all',id){beforeResearchDesk(filter,id);const box=$('hubContent'),children=Array.from(box.children),hero=children.find(n=>n.className==='commission-heading');if(hero)hero.append(researchPanel());};
$('mailboxButton').onclick=()=>{REQUESTS.view='inbox';commissionDesk('all');};
// 提出直後に報酬と解放を明示する。加算する値は持たず、提出済み集合から再計算する。
let researchToastTimer;
function showResearchToast(message){const toast=$('researchToast');toast.textContent=message;toast.hidden=false;clearTimeout(researchToastTimer);researchToastTimer=setTimeout(()=>toast.hidden=true,7000);}
const beforeResearchSubmit=submitCurrentRequest;submitCurrentRequest=function(){const problem=activeProblem(),ready=requestReady(),previous=currentResearch();beforeResearchSubmit();if(ready&&problem&&REQUESTS.completed[problem.id]){const next=currentResearch(),opened=DISCOVERIES.filter(d=>next.unlocked.has(d.gate)&&!previous.unlocked.has(d.gate));showResearchToast('提出完了。評判 +'+(next.reputation-previous.reputation)+'（合計 '+next.reputation+'）'+(opened.length?' ／ '+opened.map(d=>d.gate).join('・')+'を解放しました。':''));}};
$('submitRequest').onclick=()=>submitCurrentRequest();$('verificationSubmit').onclick=()=>submitCurrentRequest();
render();
