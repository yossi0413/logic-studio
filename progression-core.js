/* 進行ルール。保存・画面に依存せず、提出済みIDから毎回導出する。 */
const RESEARCH_PROBLEMS=[
{id:'discover-nand',category:'semantics',kind:'equivalence',title:'NANDを発見する',inputs:['P','Q'],target:'¬(P ∧ Q)',allowed:['NOT','AND','OR'],stars:1,goal:'基本演算を組み合わせて、両方が1のときだけ0になる式を作ってください。提出するとNANDが使えるようになります。',hint:'ANDの結果をNOTで否定します。'},
 {id:'discover-nor',category:'semantics',kind:'equivalence',title:'NORを発見する',inputs:['P','Q'],target:'¬(P ∨ Q)',allowed:['NOT','AND','OR'],stars:2,goal:'基本演算を組み合わせて、両方が0のときだけ1になる式を作ってください。提出するとNORが使えるようになります。',hint:'ORの結果をNOTで否定します。'}
];
const DISCOVERIES=[
 {gate:'XOR',job:'table-xor',title:'ちょうど片方'},
 {gate:'NAND',job:'discover-nand',title:'NANDを発見する'},
 {gate:'NOR',job:'discover-nor',title:'NORを発見する'}
];
const REPUTATION_LEVELS=[
 {name:'見習い研究者',minimum:0,client:'学徒',description:'身近な論理式の制作・修復の依頼'},
 {name:'論理の研究者',minimum:60,client:'書庫の司書',description:'標準の依頼とNANDの制作依頼'},
 {name:'星図の賢者',minimum:180,client:'星図の研究員',description:'発展的な比較・最適化の依頼'}
];
function reputationReward(problem,difficulty){return problem.random?0:20*difficulty(problem);}
function researchProgress(completed,problems,difficulty){
 const submitted=new Set(Object.keys(completed));
 const reputation=problems.filter(p=>!p.random&&submitted.has(p.id)).reduce((n,p)=>n+reputationReward(p,difficulty),0);
 const level=REPUTATION_LEVELS.filter(l=>reputation>=l.minimum).at(-1),next=REPUTATION_LEVELS.find(l=>reputation<l.minimum);
 return {reputation,level,next,unlocked:new Set(DISCOVERIES.filter(d=>(submitted.has(d.job)||problems.some(p=>submitted.has(p.id)&&!p.random&&p.allowed?.length===1&&p.allowed[0]===d.gate))).map(d=>d.gate))};
}
function reputationRequired(problem,difficulty){return problem.id==='discover-nand'?60:problem.id==='discover-nor'?120:[0,0,60,180][difficulty(problem)];}
if(typeof module!=='undefined')module.exports={RESEARCH_PROBLEMS,DISCOVERIES,REPUTATION_LEVELS,reputationReward,researchProgress,reputationRequired};
