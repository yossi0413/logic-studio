/* 問題データ。構文論ではtargetの木、意味論ではtarget/tableの真偽を使う。 */
const PROBLEMS=[
  {id:'syntax-and-not',category:'syntax',kind:'reproduce',title:'否定の位置',inputs:['P','Q'],target:'¬(P ∧ Q)',goal:'指定された式と同じ構造の回路を作ってください。',hint:'先にPとQをANDへ入れ、その出力をNOTへつなぎます。'},
  {id:'syntax-imply',category:'syntax',kind:'reproduce',title:'含意を組み立てる',inputs:['P','Q','R'],target:'¬(P ∧ Q) → R',goal:'前件・後件の順序も含めて、式をそのまま再現してください。',hint:'含意の左の端子が前件、下の端子が後件です。'},
  {id:'syntax-grouping',category:'syntax',kind:'reproduce',title:'括弧の読み取り',inputs:['P','Q','R'],target:'P ∨ (Q ∧ R)',goal:'括弧が表すまとまりを回路の接続にしてください。',hint:'最終出力の直前はORです。先にQとRをANDへ入れます。'},
  {id:'table-or',category:'semantics',kind:'table',title:'少なくとも一方',inputs:['P','Q'],table:[1,1,1,0],goal:'目標の真理値表と同じ出力になる回路を自由に作ってください。',hint:'どちらかが1なら出力1です。ORを使う方法のほか、同値な構造でも正解です。'},
  {id:'table-xor',category:'semantics',kind:'table',title:'ちょうど片方',inputs:['P','Q'],table:[0,1,1,0],goal:'片方だけが1のとき、出力1になる回路を作ってください。',hint:'(P ∨ Q)と¬(P ∧ Q)をANDで結ぶ方法があります。'},
  {id:'table-majority',category:'semantics',kind:'table',title:'3つの多数決',inputs:['P','Q','R'],table:[1,1,1,0,1,0,0,0],goal:'3つの入力のうち2つ以上が1なら、出力1にしてください。',hint:'(P ∧ Q)、(P ∧ R)、(Q ∧ R)のうち、どれかが1ならよいと考えます。'},
  {id:'equiv-imply',category:'semantics',kind:'equivalence',title:'含意を別の道具で',inputs:['P','Q'],target:'P → Q',allowed:['NOT','OR'],goal:'→を使わずに、指定された式と同値な回路を作ってください。',hint:'P → Q が偽になるのはP=1、Q=0だけです。¬P ∨ Qを試しましょう。'},
  {id:'equiv-demorgan',category:'semantics',kind:'equivalence',title:'ANDを使わない',inputs:['P','Q'],target:'¬(P ∧ Q)',allowed:['NOT','OR'],goal:'∧を使わずに、指定された式と同じ出力になる回路を作ってください。',hint:'ド・モルガンの法則：¬(P ∧ Q)と¬P ∨ ¬Qは同じ真偽になります。'},
  {id:'equiv-iff',category:'semantics',kind:'equivalence',title:'同値を基本ゲートで',inputs:['P','Q'],target:'P ↔ Q',allowed:['NOT','AND','OR'],goal:'↔を使わずに、同じ値同士のとき1になる回路を作ってください。',hint:'両方1、または両方0のときに1です。'},
  {id:'nand-not',category:'semantics',kind:'equivalence',title:'NANDで否定を作る',inputs:['P'],target:'¬P',allowed:['NAND'],maxGates:1,goal:'NANDだけを使い、NOTと同じ働きを作ってください。',hint:'NANDの2つの入力に、どちらもPをつなぎます。'},
  {id:'nand-and',category:'semantics',kind:'equivalence',title:'NANDでANDを作る',inputs:['P','Q'],target:'P ∧ Q',allowed:['NAND'],maxGates:2,goal:'NANDを2個以内で使い、ANDと同じ働きを作ってください。',hint:'NANDの出力を、もう一つのNANDで反転します。'},
  {id:'nand-or',category:'semantics',kind:'equivalence',title:'NANDでORを作る',inputs:['P','Q'],target:'P ∨ Q',allowed:['NAND'],maxGates:3,goal:'NANDを3個以内で使い、ORと同じ働きを作ってください。',hint:'PとQをそれぞれ反転し、その2つをNANDに入れます。'}
];
PROBLEMS.push(...[
  {
    "id": "syntax-double-not",
    "category": "syntax",
    "kind": "reproduce",
    "title": "二重の否定",
    "inputs": [
      "P"
    ],
    "target": "¬¬P",
    "goal": "否定を2回重ねた構造を、そのまま再現してください。",
    "hint": "Pと同じ真偽でも、直接Yへつなぐだけでは構文が違います。"
  },
  {
    "id": "syntax-order",
    "category": "syntax",
    "kind": "reproduce",
    "title": "前件と後件",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "Q → P",
    "goal": "含意の向きを確認し、QからPへの式を再現してください。",
    "hint": "前件Qを左、後件Pを下へつなぎます。"
  },
  {
    "id": "syntax-association",
    "category": "syntax",
    "kind": "reproduce",
    "title": "含意のまとまり",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "P → (Q → R)",
    "goal": "右側の括弧を、内側の含意として組み立ててください。",
    "hint": "Q → Rを作り、その出力を外側の後件へつなぎます。"
  },
  {
    "id": "syntax-xor",
    "category": "syntax",
    "kind": "reproduce",
    "title": "排他的な組合せ",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ⊕ Q) ∧ ¬R",
    "goal": "XORと否定を含む構造を再現してください。",
    "hint": "XORの出力と、Rを反転した出力をANDへつなぎます。"
  },
  {
    "id": "syntax-nor",
    "category": "syntax",
    "kind": "reproduce",
    "title": "NORを読む",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ↓ Q) ↔ R",
    "goal": "NORと同値を使って、指定の構文木を再現してください。",
    "hint": "NORの出力をIFFの片方へ、Rをもう片方へつなぎます。"
  },
  {
    "id": "table-and",
    "category": "semantics",
    "kind": "table",
    "title": "全員そろったら",
    "inputs": [
      "P",
      "Q"
    ],
    "tableFormula": "P ∧ Q",
    "solution": "P ∧ Q",
    "goal": "目標の真理値表を満たす回路を作ってください。",
    "hint": "両方1のときだけ1です。"
  },
  {
    "id": "table-nor",
    "category": "semantics",
    "kind": "table",
    "title": "どちらも0",
    "inputs": [
      "P",
      "Q"
    ],
    "tableFormula": "P ↓ Q",
    "solution": "P ↓ Q",
    "goal": "目標の真理値表を満たす回路を作ってください。",
    "hint": "ORの結果を反転すると作れます。NORでも作れます。"
  },
  {
    "id": "table-iff",
    "category": "semantics",
    "kind": "table",
    "title": "同じ入力",
    "inputs": [
      "P",
      "Q"
    ],
    "tableFormula": "P ↔ Q",
    "solution": "P ↔ Q",
    "goal": "目標の真理値表を満たす回路を作ってください。",
    "hint": "値が同じ2行を探しましょう。"
  },
  {
    "id": "table-odd",
    "category": "semantics",
    "kind": "table",
    "title": "奇数個の1",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "tableFormula": "(P ⊕ Q) ⊕ R",
    "solution": "(P ⊕ Q) ⊕ R",
    "goal": "目標の真理値表を満たす回路を作ってください。",
    "hint": "XORを段階的につなぐ方法があります。"
  },
  {
    "id": "table-exact-two",
    "category": "semantics",
    "kind": "table",
    "title": "ちょうど2人",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "tableFormula": "((P ∧ Q) ∧ ¬R) ∨ (((P ∧ R) ∧ ¬Q) ∨ ((Q ∧ R) ∧ ¬P))",
    "solution": "((P ∧ Q) ∧ ¬R) ∨ (((P ∧ R) ∧ ¬Q) ∨ ((Q ∧ R) ∧ ¬P))",
    "goal": "目標の真理値表を満たす回路を作ってください。",
    "hint": "1が2個ある3つのパターンをそれぞれ作り、ORで合わせます。"
  },
  {
    "id": "equiv-or-and",
    "category": "semantics",
    "kind": "equivalence",
    "title": "ORを使わない",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ∨ Q",
    "allowed": [
      "NOT",
      "AND"
    ],
    "solution": "¬(¬P ∧ ¬Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "入力をそれぞれ反転し、ANDの出力も反転します。"
  },
  {
    "id": "equiv-xor-basic",
    "category": "semantics",
    "kind": "equivalence",
    "title": "XORを基本ゲートで",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ⊕ Q",
    "allowed": [
      "NOT",
      "AND",
      "OR"
    ],
    "solution": "(P ∨ Q) ∧ ¬(P ∧ Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "少なくとも一方が1、かつ両方1ではない条件です。"
  },
  {
    "id": "equiv-nand-basic",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NANDを分解する",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ↑ Q",
    "allowed": [
      "NOT",
      "AND"
    ],
    "solution": "¬(P ∧ Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "ANDの結果を反転します。"
  },
  {
    "id": "equiv-nor-basic",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NORを分解する",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ↓ Q",
    "allowed": [
      "NOT",
      "OR"
    ],
    "solution": "¬(P ∨ Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "ORの結果を反転します。"
  },
  {
    "id": "nor-not",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NORで否定を作る",
    "inputs": [
      "P"
    ],
    "target": "¬P",
    "allowed": [
      "NOR"
    ],
    "solution": "P ↓ P",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "2つの端子に同じ入力をつなぎます。"
  },
  {
    "id": "nor-or",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NORでORを作る",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ∨ Q",
    "allowed": [
      "NOR"
    ],
    "solution": "(P ↓ Q) ↓ (P ↓ Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "NORの結果をNORで反転します。"
  },
  {
    "id": "nor-and",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NORでANDを作る",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ∧ Q",
    "allowed": [
      "NOR"
    ],
    "solution": "(P ↓ P) ↓ (Q ↓ Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "各入力を反転してからNORに入れます。"
  },
  {
    "id": "equiv-imply-and",
    "category": "semantics",
    "kind": "equivalence",
    "title": "含意をANDとNOTで",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P → Q",
    "allowed": [
      "NOT",
      "AND"
    ],
    "solution": "¬(P ∧ ¬Q)",
    "goal": "使用可能なゲートだけで、指定の式と同値な回路を作ってください。",
    "hint": "Pが1でQが0の条件を作り、反転します。"
  }
]);
if(typeof module!=='undefined')module.exports={PROBLEMS};
