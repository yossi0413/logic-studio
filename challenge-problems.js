/* 固定課題：穴埋め・修理・ハンター・最小化。 */
const CHALLENGE_PROBLEMS=[
  {
    "id": "fill-and",
    "category": "syntax",
    "kind": "fill",
    "title": "空いている結合子",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ∧ Q",
    "holes": [
      []
    ],
    "goal": "「?」をクリックしてゲートを選び、指定の構文を再現してください。",
    "hint": "固定部分はそのままに、空欄のゲートだけを選びます。部分式を内側から読んでみましょう。",
    "solution": "P ∧ Q"
  },
  {
    "id": "fill-inner",
    "category": "syntax",
    "kind": "fill",
    "title": "否定の内側",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "¬(P ∧ Q)",
    "holes": [
      [
        0
      ]
    ],
    "goal": "「?」をクリックしてゲートを選び、指定の構文を再現してください。",
    "hint": "固定部分はそのままに、空欄のゲートだけを選びます。部分式を内側から読んでみましょう。",
    "solution": "¬(P ∧ Q)"
  },
  {
    "id": "fill-two",
    "category": "syntax",
    "kind": "fill",
    "title": "2つの穴",
    "inputs": [
      "P",
      "Q",
      "R",
      "S"
    ],
    "target": "(P ∧ Q) ∨ (R ⊕ S)",
    "holes": [
      [
        0
      ],
      [
        1
      ]
    ],
    "goal": "「?」をクリックしてゲートを選び、指定の構文を再現してください。",
    "hint": "固定部分はそのままに、空欄のゲートだけを選びます。部分式を内側から読んでみましょう。",
    "solution": "(P ∧ Q) ∨ (R ⊕ S)"
  },
  {
    "id": "fill-xor",
    "category": "semantics",
    "kind": "fill",
    "title": "片方だけのゲート",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ⊕ Q",
    "holes": [
      []
    ],
    "goal": "「?」をクリックしてゲートを選び、目標と同じ働きにしてください。",
    "hint": "固定部分はそのままに、空欄のゲートだけを選びます。部分式を内側から読んでみましょう。",
    "solution": "P ⊕ Q"
  },
  {
    "id": "fill-nor",
    "category": "semantics",
    "kind": "fill",
    "title": "どちらも0のゲート",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "¬(P ∨ Q)",
    "holes": [
      [
        0
      ]
    ],
    "goal": "「?」をクリックしてゲートを選び、目標と同じ働きにしてください。",
    "hint": "固定部分はそのままに、空欄のゲートだけを選びます。部分式を内側から読んでみましょう。",
    "solution": "¬(P ∨ Q)"
  },
  {
    "id": "fill-imply",
    "category": "semantics",
    "kind": "fill",
    "title": "約束の穴埋め",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P → Q",
    "holes": [
      []
    ],
    "goal": "「?」をクリックしてゲートを選び、目標と同じ働きにしてください。",
    "hint": "固定部分はそのままに、空欄のゲートだけを選びます。部分式を内側から読んでみましょう。",
    "solution": "P → Q"
  },
  {
    "id": "repair-imply",
    "category": "syntax",
    "kind": "repair",
    "title": "前件と後件を修理",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P → Q",
    "miswires": [
      {
        "path": [],
        "port": 0,
        "source": "Q"
      },
      {
        "path": [],
        "port": 1,
        "source": "P"
      }
    ],
    "repairPorts": [
      {
        "path": [],
        "port": 0
      },
      {
        "path": [],
        "port": 1
      }
    ],
    "goal": "光る編集可能端子への配線をつなぎ直し、指定の構文に直してください。",
    "hint": "端子のそばの「修理」表示を探し、正しい入力元からドラッグしてつなぎます。",
    "solution": "P → Q"
  },
  {
    "id": "repair-not",
    "category": "syntax",
    "kind": "repair",
    "title": "否定する相手",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ∨ ¬Q",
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
    "goal": "光る編集可能端子への配線をつなぎ直し、指定の構文に直してください。",
    "hint": "端子のそばの「修理」表示を探し、正しい入力元からドラッグしてつなぎます。",
    "solution": "P ∨ ¬Q"
  },
  {
    "id": "repair-meaning-imply",
    "category": "semantics",
    "kind": "repair",
    "title": "約束の配線ミス",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P → Q",
    "miswires": [
      {
        "path": [],
        "port": 0,
        "source": "Q"
      },
      {
        "path": [],
        "port": 1,
        "source": "P"
      }
    ],
    "repairPorts": [
      {
        "path": [],
        "port": 0
      },
      {
        "path": [],
        "port": 1
      }
    ],
    "goal": "光る編集可能端子への配線をつなぎ直し、目標の働きに直してください。",
    "hint": "端子のそばの「修理」表示を探し、正しい入力元からドラッグしてつなぎます。",
    "solution": "P → Q"
  },
  {
    "id": "repair-meaning-not",
    "category": "semantics",
    "kind": "repair",
    "title": "片方だけの条件",
    "inputs": [
      "P",
      "Q"
    ],
    "target": "P ∧ ¬Q",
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
    "goal": "光る編集可能端子への配線をつなぎ直し、目標の働きに直してください。",
    "hint": "端子のそばの「修理」表示を探し、正しい入力元からドラッグしてつなぎます。",
    "solution": "P ∧ ¬Q"
  },
  {
    "id": "hunt-converse",
    "category": "semantics",
    "kind": "counterexample",
    "title": "逆は言える？",
    "inputs": [
      "P",
      "Q"
    ],
    "premises": [
      "P → Q",
      "Q"
    ],
    "conclusion": "P",
    "goal": "前提がすべて1、結論が0になる入力を探してください。存在しなければ「反例なし」を選びます。",
    "hint": "Qが真でも、Pは必ず真でしょうか。"
  },
  {
    "id": "hunt-or",
    "category": "semantics",
    "kind": "counterexample",
    "title": "どちらかから片方へ",
    "inputs": [
      "P",
      "Q"
    ],
    "premises": [
      "P ∨ Q"
    ],
    "conclusion": "P",
    "goal": "前提がすべて1、結論が0になる入力を探してください。存在しなければ「反例なし」を選びます。",
    "hint": "Pを0にしても前提を1にできるでしょうか。"
  },
  {
    "id": "hunt-modus",
    "category": "semantics",
    "kind": "counterexample",
    "title": "正しい推論の確認",
    "inputs": [
      "P",
      "Q"
    ],
    "premises": [
      "P",
      "P → Q"
    ],
    "conclusion": "Q",
    "goal": "前提がすべて1、結論が0になる入力を探してください。存在しなければ「反例なし」を選びます。",
    "hint": "前提をどちらも1にすると、結論はどうなりますか。反例なしも選べます。"
  },
  {
    "id": "hunt-chain",
    "category": "semantics",
    "kind": "counterexample",
    "title": "つながった約束",
    "inputs": [
      "P",
      "Q",
      "R"
    ],
    "premises": [
      "P → Q",
      "Q → R"
    ],
    "conclusion": "P → R",
    "goal": "前提がすべて1、結論が0になる入力を探してください。存在しなければ「反例なし」を選びます。",
    "hint": "結論が0になる条件から考えて、前提と両立するか確かめましょう。"
  },
  {
    "id": "diff-imply",
    "category": "semantics",
    "kind": "difference",
    "title": "含意の向きの違い",
    "inputs": [
      "P",
      "Q"
    ],
    "formulaA": "P → Q",
    "formulaB": "Q → P",
    "goal": "回路Aと回路Bの出力が違う入力を探してください。違う入力がなければ「違いなし」を選びます。",
    "hint": "入力を切り替えて2つの値を比べます。全入力で同じなら「違いなし」です。"
  },
  {
    "id": "diff-demorgan",
    "category": "semantics",
    "kind": "difference",
    "title": "否定の位置の違い",
    "inputs": [
      "P",
      "Q"
    ],
    "formulaA": "¬(P ∧ Q)",
    "formulaB": "¬P ∧ ¬Q",
    "goal": "回路Aと回路Bの出力が違う入力を探してください。違う入力がなければ「違いなし」を選びます。",
    "hint": "入力を切り替えて2つの値を比べます。全入力で同じなら「違いなし」です。"
  },
  {
    "id": "diff-commute",
    "category": "semantics",
    "kind": "difference",
    "title": "順番を変えると？",
    "inputs": [
      "P",
      "Q"
    ],
    "formulaA": "P ∨ Q",
    "formulaB": "Q ∨ P",
    "goal": "回路Aと回路Bの出力が違う入力を探してください。違う入力がなければ「違いなし」を選びます。",
    "hint": "入力を切り替えて2つの値を比べます。全入力で同じなら「違いなし」です。"
  },
  {
    "id": "diff-double-not",
    "category": "semantics",
    "kind": "difference",
    "title": "否定を2回すると？",
    "inputs": [
      "P"
    ],
    "formulaA": "¬¬P",
    "formulaB": "P",
    "goal": "回路Aと回路Bの出力が違う入力を探してください。違う入力がなければ「違いなし」を選びます。",
    "hint": "入力を切り替えて2つの値を比べます。全入力で同じなら「違いなし」です。"
  },
  {
    "id": "min-double",
    "category": "semantics",
    "kind": "minimize",
    "title": "否定の往復",
    "inputs": [
      "P"
    ],
    "startFormula": "¬¬P",
    "target": "P",
    "goalGates": 0,
    "goal": "すべての入力で元の出力を保ち、ゲートを0個以下にしてください。",
    "hint": "同じ働きの部分や、二重の操作を見直します。配線だけで済む場合もあります。",
    "solution": "P"
  },
  {
    "id": "min-or",
    "category": "semantics",
    "kind": "minimize",
    "title": "包みを外す",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "¬¬(P ∨ Q)",
    "target": "P ∨ Q",
    "goalGates": 1,
    "goal": "すべての入力で元の出力を保ち、ゲートを1個以下にしてください。",
    "hint": "同じ働きの部分や、二重の操作を見直します。配線だけで済む場合もあります。",
    "solution": "P ∨ Q"
  },
  {
    "id": "min-absorb",
    "category": "semantics",
    "kind": "minimize",
    "title": "条件をまとめる",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "(P ∧ Q) ∨ (P ∧ ¬Q)",
    "target": "P",
    "goalGates": 0,
    "goal": "すべての入力で元の出力を保ち、ゲートを0個以下にしてください。",
    "hint": "同じ働きの部分や、二重の操作を見直します。配線だけで済む場合もあります。",
    "solution": "P"
  },
  {
    "id": "min-repeat",
    "category": "semantics",
    "kind": "minimize",
    "title": "同じ回路が2つ",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "(P ∧ Q) ∨ (P ∧ Q)",
    "target": "P ∧ Q",
    "goalGates": 1,
    "goal": "すべての入力で元の出力を保ち、ゲートを1個以下にしてください。",
    "hint": "同じ働きの部分や、二重の操作を見直します。配線だけで済む場合もあります。",
    "solution": "P ∧ Q"
  },
  {
    "id": "min-demorgan",
    "category": "semantics",
    "kind": "minimize",
    "title": "別の形で短く",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "¬(¬P ∧ ¬Q)",
    "target": "P ∨ Q",
    "goalGates": 1,
    "goal": "すべての入力で元の出力を保ち、ゲートを1個以下にしてください。",
    "hint": "同じ働きの部分や、二重の操作を見直します。配線だけで済む場合もあります。",
    "solution": "P ∨ Q"
  },
  {
    "id": "min-imply",
    "category": "semantics",
    "kind": "minimize",
    "title": "同じ約束をまとめる",
    "inputs": [
      "P",
      "Q"
    ],
    "startFormula": "(P → Q) ∧ (P → Q)",
    "target": "P → Q",
    "goalGates": 1,
    "goal": "すべての入力で元の出力を保ち、ゲートを1個以下にしてください。",
    "hint": "同じ働きの部分や、二重の操作を見直します。配線だけで済む場合もあります。",
    "solution": "P → Q"
  }
];
if(typeof module!=='undefined')module.exports={CHALLENGE_PROBLEMS};
else PROBLEMS.push(...CHALLENGE_PROBLEMS);
