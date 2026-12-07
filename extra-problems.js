/* 追加36問。既存の依頼IDは変更しない。 */
const EXTRA_PROBLEMS=[
  {
    "id": "more-syntax-1",
    "category": "syntax",
    "kind": "reproduce",
    "title": "片方だけを否定する",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "¬P ∧ Q",
    "solution": "¬P ∧ Q",
    "stars": 1,
    "goal": "見本と同じ順序・括弧のまとまりになるように論理式を組み立ててください。",
    "hint": "いちばん外側の結合子を見つけ、括弧の内側から組み立てましょう。"
  },
  {
    "id": "more-syntax-2",
    "category": "syntax",
    "kind": "reproduce",
    "title": "内側のまたは",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "P ∧ (Q ∨ R)",
    "solution": "P ∧ (Q ∨ R)",
    "stars": 2,
    "goal": "見本と同じ順序・括弧のまとまりになるように論理式を組み立ててください。",
    "hint": "いちばん外側の結合子を見つけ、括弧の内側から組み立てましょう。"
  },
  {
    "id": "more-syntax-3",
    "category": "syntax",
    "kind": "reproduce",
    "title": "約束ともう一つの条件",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P → Q) ∧ R",
    "solution": "(P → Q) ∧ R",
    "stars": 2,
    "goal": "見本と同じ順序・括弧のまとまりになるように論理式を組み立ててください。",
    "hint": "いちばん外側の結合子を見つけ、括弧の内側から組み立てましょう。"
  },
  {
    "id": "more-syntax-4",
    "category": "syntax",
    "kind": "reproduce",
    "title": "否定した前件",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "¬(P ∨ Q) → R",
    "solution": "¬(P ∨ Q) → R",
    "stars": 2,
    "goal": "見本と同じ順序・括弧のまとまりになるように論理式を組み立ててください。",
    "hint": "いちばん外側の結合子を見つけ、括弧の内側から組み立てましょう。"
  },
  {
    "id": "more-syntax-5",
    "category": "syntax",
    "kind": "reproduce",
    "title": "同値と否定",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ↔ ¬Q",
    "solution": "P ↔ ¬Q",
    "stars": 2,
    "goal": "見本と同じ順序・括弧のまとまりになるように論理式を組み立ててください。",
    "hint": "いちばん外側の結合子を見つけ、括弧の内側から組み立てましょう。"
  },
  {
    "id": "more-syntax-6",
    "category": "syntax",
    "kind": "reproduce",
    "title": "排他的な前件",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ⊕ Q) → R",
    "solution": "(P ⊕ Q) → R",
    "stars": 3,
    "goal": "見本と同じ順序・括弧のまとまりになるように論理式を組み立ててください。",
    "hint": "いちばん外側の結合子を見つけ、括弧の内側から組み立てましょう。"
  },
  {
    "id": "more-table-1",
    "category": "semantics",
    "kind": "table",
    "title": "Pだけが真",
    "inputs": [
      "P",
      "Q"
    ],
    "tableFormula": "P ∧ ¬Q",
    "solution": "P ∧ ¬Q",
    "stars": 1,
    "goal": "依頼書の目標表と同じ答えになる論理式を作ってください。",
    "hint": "Yが1になる行を読み取り、その条件をAND・NOTで作ってORでまとめる方法があります。"
  },
  {
    "id": "more-table-2",
    "category": "semantics",
    "kind": "table",
    "title": "約束を守る入力",
    "inputs": [
      "P",
      "Q"
    ],
    "tableFormula": "P → Q",
    "solution": "P → Q",
    "stars": 2,
    "goal": "依頼書の目標表と同じ答えになる論理式を作ってください。",
    "hint": "Yが1になる行を読み取り、その条件をAND・NOTで作ってORでまとめる方法があります。"
  },
  {
    "id": "more-table-3",
    "category": "semantics",
    "kind": "table",
    "title": "許可と選択",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "tableFormula": "(P ∨ Q) ∧ R",
    "solution": "(P ∨ Q) ∧ R",
    "stars": 2,
    "goal": "依頼書の目標表と同じ答えになる論理式を作ってください。",
    "hint": "Yが1になる行を読み取り、その条件をAND・NOTで作ってORでまとめる方法があります。"
  },
  {
    "id": "more-table-4",
    "category": "semantics",
    "kind": "table",
    "title": "3人のうち1人だけ",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "tableFormula": "((P ∧ ¬Q) ∧ ¬R) ∨ (((Q ∧ ¬P) ∧ ¬R) ∨ ((R ∧ ¬P) ∧ ¬Q))",
    "solution": "((P ∧ ¬Q) ∧ ¬R) ∨ (((Q ∧ ¬P) ∧ ¬R) ∨ ((R ∧ ¬P) ∧ ¬Q))",
    "stars": 3,
    "goal": "依頼書の目標表と同じ答えになる論理式を作ってください。",
    "hint": "Yが1になる行を読み取り、その条件をAND・NOTで作ってORでまとめる方法があります。"
  },
  {
    "id": "more-table-5",
    "category": "semantics",
    "kind": "table",
    "title": "条件で入力を選ぶ",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "tableFormula": "(P ∧ Q) ∨ (¬P ∧ R)",
    "solution": "(P ∧ Q) ∨ (¬P ∧ R)",
    "stars": 3,
    "goal": "依頼書の目標表と同じ答えになる論理式を作ってください。",
    "hint": "Yが1になる行を読み取り、その条件をAND・NOTで作ってORでまとめる方法があります。"
  },
  {
    "id": "more-table-6",
    "category": "semantics",
    "kind": "table",
    "title": "4つの奇数判定",
    "inputs": [
      "P",
      "Q",
      "R",
      "S"
    ],
    "tableFormula": "(P ⊕ Q) ⊕ (R ⊕ S)",
    "solution": "(P ⊕ Q) ⊕ (R ⊕ S)",
    "stars": 3,
    "goal": "依頼書の目標表と同じ答えになる論理式を作ってください。",
    "hint": "Yが1になる行を読み取り、その条件をAND・NOTで作ってORでまとめる方法があります。"
  },
  {
    "id": "more-equiv-1",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NANDで違いを作る",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ⊕ Q",
    "allowed": [
      "NAND"
    ],
    "solution": "(P ↑ (P ↑ Q)) ↑ (Q ↑ (P ↑ Q))",
    "stars": 3,
    "goal": "使える結合子だけで、見本と同じ働きになる論理式を作ってください。",
    "hint": "部分式を共通に使えるかを考え、真理値表ですべての入力を確認しましょう。",
    "maxGates": 4
  },
  {
    "id": "more-equiv-2",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NORで同じを作る",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ↔ Q",
    "allowed": [
      "NOR"
    ],
    "solution": "(P ↓ (P ↓ Q)) ↓ (Q ↓ (P ↓ Q))",
    "stars": 3,
    "goal": "使える結合子だけで、見本と同じ働きになる論理式を作ってください。",
    "hint": "部分式を共通に使えるかを考え、真理値表ですべての入力を確認しましょう。",
    "maxGates": 4
  },
  {
    "id": "more-equiv-3",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NORで約束を作る",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P → Q",
    "allowed": [
      "NOR"
    ],
    "solution": "((P ↓ P) ↓ Q) ↓ ((P ↓ P) ↓ Q)",
    "stars": 2,
    "goal": "使える結合子だけで、見本と同じ働きになる論理式を作ってください。",
    "hint": "部分式を共通に使えるかを考え、真理値表ですべての入力を確認しましょう。",
    "maxGates": 3
  },
  {
    "id": "more-equiv-4",
    "category": "semantics",
    "kind": "equivalence",
    "title": "NANDで3つのAND",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ∧ Q) ∧ R",
    "allowed": [
      "NAND"
    ],
    "solution": "(((P ↑ Q) ↑ (P ↑ Q)) ↑ R) ↑ (((P ↑ Q) ↑ (P ↑ Q)) ↑ R)",
    "stars": 3,
    "goal": "使える結合子だけで、見本と同じ働きになる論理式を作ってください。",
    "hint": "部分式を共通に使えるかを考え、真理値表ですべての入力を確認しましょう。",
    "maxGates": 4
  },
  {
    "id": "more-equiv-5",
    "category": "semantics",
    "kind": "equivalence",
    "title": "まとまりのド・モルガン",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "¬(P ∧ (Q ∨ R))",
    "allowed": [
      "NOT",
      "OR"
    ],
    "solution": "¬P ∨ ¬(Q ∨ R)",
    "stars": 2,
    "goal": "使える結合子だけで、見本と同じ働きになる論理式を作ってください。",
    "hint": "部分式を共通に使えるかを考え、真理値表ですべての入力を確認しましょう。"
  },
  {
    "id": "more-equiv-6",
    "category": "semantics",
    "kind": "equivalence",
    "title": "対偶を確かめる式",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "(P → Q) ↔ (¬Q → ¬P)",
    "allowed": [
      "NOT",
      "AND",
      "OR"
    ],
    "solution": "P ∨ ¬P",
    "stars": 3,
    "goal": "使える結合子だけで、見本と同じ働きになる論理式を作ってください。",
    "hint": "部分式を共通に使えるかを考え、真理値表ですべての入力を確認しましょう。"
  },
  {
    "id": "more-fill-1",
    "category": "syntax",
    "kind": "fill",
    "title": "合流前の空欄",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ∨ Q) ∧ R",
    "solution": "(P ∨ Q) ∧ R",
    "holes": [
      [
        0
      ]
    ],
    "stars": 2,
    "goal": "空欄の結合子を選び、指定された構造または働きにしてください。",
    "hint": "空欄より手前の入力と、その出力が使われる場所を見て考えます。"
  },
  {
    "id": "more-fill-2",
    "category": "syntax",
    "kind": "fill",
    "title": "否定する違い",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "¬(P ⊕ Q)",
    "solution": "¬(P ⊕ Q)",
    "holes": [
      [
        0
      ]
    ],
    "stars": 2,
    "goal": "空欄の結合子を選び、指定された構造または働きにしてください。",
    "hint": "空欄より手前の入力と、その出力が使われる場所を見て考えます。"
  },
  {
    "id": "more-fill-3",
    "category": "semantics",
    "kind": "fill",
    "title": "最後の結合子",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ∧ Q) ∨ R",
    "solution": "(P ∧ Q) ∨ R",
    "holes": [
      []
    ],
    "stars": 2,
    "goal": "空欄の結合子を選び、指定された構造または働きにしてください。",
    "hint": "空欄より手前の入力と、その出力が使われる場所を見て考えます。"
  },
  {
    "id": "more-fill-4",
    "category": "semantics",
    "kind": "fill",
    "title": "NANDとNORの穴",
    "inputs": [
      "P",
      "Q",
      "R",
      "S"
    ],
    "target": "(P ↑ Q) ∧ (R ↓ S)",
    "solution": "(P ↑ Q) ∧ (R ↓ S)",
    "holes": [
      [
        0
      ],
      [
        1
      ]
    ],
    "stars": 3,
    "goal": "空欄の結合子を選び、指定された構造または働きにしてください。",
    "hint": "空欄より手前の入力と、その出力が使われる場所を見て考えます。"
  },
  {
    "id": "more-repair-1",
    "category": "syntax",
    "kind": "repair",
    "title": "内側の前件を直す",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "P → (Q → R)",
    "solution": "P → (Q → R)",
    "miswires": [
      {
        "path": [
          1
        ],
        "port": 0,
        "source": "P"
      }
    ],
    "repairPorts": [
      {
        "path": [
          1
        ],
        "port": 0
      }
    ],
    "stars": 2,
    "goal": "紫の修理端子への接続を直し、目標の構造または働きにしてください。",
    "hint": "目標の式を読み、修理端子へどの入力が届く必要があるかを確かめましょう。"
  },
  {
    "id": "more-repair-2",
    "category": "syntax",
    "kind": "repair",
    "title": "ORの相手を直す",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ∨ Q) ∧ R",
    "solution": "(P ∨ Q) ∧ R",
    "miswires": [
      {
        "path": [
          0
        ],
        "port": 1,
        "source": "R"
      }
    ],
    "repairPorts": [
      {
        "path": [
          0
        ],
        "port": 1
      }
    ],
    "stars": 2,
    "goal": "紫の修理端子への接続を直し、目標の構造または働きにしてください。",
    "hint": "目標の式を読み、修理端子へどの入力が届く必要があるかを確かめましょう。"
  },
  {
    "id": "more-repair-3",
    "category": "semantics",
    "kind": "repair",
    "title": "合流先を直す",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ∧ Q) ∨ R",
    "solution": "(P ∧ Q) ∨ R",
    "miswires": [
      {
        "path": [],
        "port": 1,
        "source": "P"
      }
    ],
    "repairPorts": [
      {
        "path": [],
        "port": 1
      }
    ],
    "stars": 2,
    "goal": "紫の修理端子への接続を直し、目標の構造または働きにしてください。",
    "hint": "目標の式を読み、修理端子へどの入力が届く必要があるかを確かめましょう。"
  },
  {
    "id": "more-repair-4",
    "category": "semantics",
    "kind": "repair",
    "title": "否定の入力を直す",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "target": "(P ∨ Q) ∧ ¬R",
    "solution": "(P ∨ Q) ∧ ¬R",
    "miswires": [
      {
        "path": [
          1
        ],
        "port": 0,
        "source": "P"
      }
    ],
    "repairPorts": [
      {
        "path": [
          1
        ],
        "port": 0
      }
    ],
    "stars": 3,
    "goal": "紫の修理端子への接続を直し、目標の構造または働きにしてください。",
    "hint": "目標の式を読み、修理端子へどの入力が届く必要があるかを確かめましょう。"
  },
  {
    "id": "more-hunt-1",
    "category": "semantics",
    "kind": "counterexample",
    "title": "前件が偽ならどうなる？",
    "inputs": [
      "P",
      "Q"
    ],
    "premises": [
      "P → Q",
      "¬P"
    ],
    "conclusion": "¬Q",
    "stars": 2,
    "goal": "前提がすべて1、結論が0になる入力を探してください。なければ反例なしと回答します。",
    "hint": "結論が0になる入力から考え、前提がすべて1になるか確認しましょう。"
  },
  {
    "id": "more-hunt-2",
    "category": "semantics",
    "kind": "counterexample",
    "title": "残った選択肢",
    "inputs": [
      "P",
      "Q"
    ],
    "premises": [
      "P ∨ Q",
      "¬P"
    ],
    "conclusion": "Q",
    "stars": 2,
    "goal": "前提がすべて1、結論が0になる入力を探してください。なければ反例なしと回答します。",
    "hint": "結論が0になる入力から考え、前提がすべて1になるか確認しましょう。"
  },
  {
    "id": "more-hunt-3",
    "category": "semantics",
    "kind": "counterexample",
    "title": "選択のある結論",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "premises": [
      "P → (Q ∨ R)",
      "P"
    ],
    "conclusion": "Q",
    "stars": 3,
    "goal": "前提がすべて1、結論が0になる入力を探してください。なければ反例なしと回答します。",
    "hint": "結論が0になる入力から考え、前提がすべて1になるか確認しましょう。"
  },
  {
    "id": "more-diff-1",
    "category": "semantics",
    "kind": "difference",
    "title": "分配した式を比べる",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "formulaA": "P ∧ (Q ∨ R)",
    "formulaB": "(P ∧ Q) ∨ (P ∧ R)",
    "stars": 2,
    "goal": "2つの式の答えが違う入力を探してください。どの入力でも同じなら違いなしと回答します。",
    "hint": "まず1が2個ある入力を試し、出力を比較しましょう。"
  },
  {
    "id": "more-diff-2",
    "category": "semantics",
    "kind": "difference",
    "title": "含意の括弧を比べる",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "formulaA": "(P → Q) → R",
    "formulaB": "P → (Q → R)",
    "stars": 3,
    "goal": "2つの式の答えが違う入力を探してください。どの入力でも同じなら違いなしと回答します。",
    "hint": "まず1が2個ある入力を試し、出力を比較しましょう。"
  },
  {
    "id": "more-diff-3",
    "category": "semantics",
    "kind": "difference",
    "title": "奇数と少なくとも一つ",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "formulaA": "(P ⊕ Q) ⊕ R",
    "formulaB": "P ∨ (Q ∨ R)",
    "stars": 2,
    "goal": "2つの式の答えが違う入力を探してください。どの入力でも同じなら違いなしと回答します。",
    "hint": "まず1が2個ある入力を試し、出力を比較しましょう。"
  },
  {
    "id": "more-min-1",
    "category": "semantics",
    "kind": "minimize",
    "title": "選択肢をまとめる",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "(P ∨ Q) ∧ (P ∨ ¬Q)",
    "target": "P",
    "solution": "P",
    "goalGates": 0,
    "stars": 2,
    "goal": "意味を保ち、結合子を0個以下にしてください。",
    "hint": "同じ部分の繰り返しや、いつでも成り立つ条件がないか調べます。"
  },
  {
    "id": "more-min-2",
    "category": "semantics",
    "kind": "minimize",
    "title": "繰り返す入力",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "(P ∧ P) ∧ Q",
    "target": "P ∧ Q",
    "solution": "P ∧ Q",
    "goalGates": 1,
    "stars": 1,
    "goal": "意味を保ち、結合子を1個以下にしてください。",
    "hint": "同じ部分の繰り返しや、いつでも成り立つ条件がないか調べます。"
  },
  {
    "id": "more-min-3",
    "category": "semantics",
    "kind": "minimize",
    "title": "否定の包みを解く",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "¬¬(¬(P → Q))",
    "target": "P ∧ ¬Q",
    "solution": "P ∧ ¬Q",
    "goalGates": 2,
    "stars": 3,
    "goal": "意味を保ち、結合子を2個以下にしてください。",
    "hint": "同じ部分の繰り返しや、いつでも成り立つ条件がないか調べます。"
  },
  {
    "id": "more-min-4",
    "category": "semantics",
    "kind": "minimize",
    "title": "違うか同じか",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "(P ⊕ Q) ∨ (P ↔ Q)",
    "target": "P ↔ P",
    "solution": "P ↔ P",
    "goalGates": 1,
    "stars": 3,
    "goal": "意味を保ち、結合子を1個以下にしてください。",
    "hint": "同じ部分の繰り返しや、いつでも成り立つ条件がないか調べます。"
  }
];
if(typeof module!=='undefined')module.exports={EXTRA_PROBLEMS};else PROBLEMS.push(...EXTRA_PROBLEMS);
