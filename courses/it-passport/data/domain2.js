/* IT Passport, domain 2: Management (マネジメント系). Our own writing throughout (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
 "id": "d2",
 "number": 2,
 "title": "Management (マネジメント系)",
 "weight": 20,
 "summary": "The management field (マネジメント系) is about 20 of the 100 questions. It covers how systems are built and run: the development process and its testing levels, development methods from waterfall to agile, project management, IT service management, and system audit and internal control. You are a user or business member of the project, so the questions test whether you know who does what, in what order, and why.",
 "objectives": [
  "Put the steps of system development and the test levels in order, and tell black-box from white-box testing.",
  "Compare waterfall, prototyping, spiral and agile methods such as Scrum and XP.",
  "Use a WBS and an arrow diagram, find the critical path and choose a risk response.",
  "Explain IT service management: SLA, service desk, incident, problem and change management.",
  "Describe system audit, internal control and IT governance and who is responsible for each."
 ],
 "tasks": [
  {
   "id": "2.1",
   "title": "Development technology (開発技術)",
   "lessons": [
    {
     "id": "2.1.1",
     "skill": "Order the system development process from requirements to acceptance, and explain reviews and the test levels and techniques.",
     "title": "The System Development Process and Testing",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "A system is built in a sequence of processes. Each step's output is the next step's input, and each design level is checked by a matching test level. This pairing is called the **V-model** (V字モデル)."
      },
      {
       "type": "table",
       "headers": [
        "Design step",
        "Matching test",
        "Who mainly checks"
       ],
       "rows": [
        [
         "Requirements definition (要件定義)",
         "Acceptance / operational test (受入れテスト・運用テスト)",
         "The user (client) department"
        ],
        [
         "System / external design (外部設計)",
         "System test (システムテスト)",
         "The developer, against the external design"
        ],
        [
         "Software / internal design (内部設計)",
         "Integration test (結合テスト)",
         "The developer: interfaces between modules"
        ],
        [
         "Programming (プログラミング)",
         "Unit test (単体テスト)",
         "The developer: each module alone"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Test techniques"
      },
      {
       "type": "ul",
       "items": [
        "**Black-box test** (ブラックボックステスト): checks inputs and outputs against the specification without looking at the code. Uses **equivalence partitioning** (同値分割) and **boundary value analysis** (限界値分析).",
        "**White-box test** (ホワイトボックステスト): checks the internal logic so that every statement or branch is executed (coverage). Mainly used in unit tests.",
        "**Regression test** (回帰テスト): after a change, confirms that parts that used to work still work."
       ]
      },
      {
       "type": "p",
       "text": "**Reviews** (レビュー) find defects early in design documents and code: a **walkthrough** is led by the author, an **inspection** is led by a trained moderator with defined roles. After release, **software maintenance** (保守) fixes defects and adapts the system to changes such as new laws."
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "The **acceptance test is done by the user side** to confirm the system meets the requirements before taking delivery (検収). If an option says the developer performs acceptance alone, it is wrong."
      },
      {
       "type": "scenario",
       "situation": "An input field accepts ages from 18 to 65. A tester wants to check the edges of the valid range with the fewest values.",
       "question": "Which technique and values?",
       "answer": "**Boundary value analysis**: test 17, 18, 65 and 66 (just outside and just inside each edge). It is a black-box technique based on the specification."
      }
     ],
     "keyTerms": [
      {
       "term": "V-model (V字モデル)",
       "def": "A view of development that pairs each design step with the test that verifies it."
      },
      {
       "term": "Black-box test (ブラックボックステスト)",
       "def": "Testing inputs and outputs against the specification without looking inside the program."
      },
      {
       "term": "Regression test (回帰テスト)",
       "def": "Re-testing after a change to confirm it did not break existing functions."
      },
      {
       "term": "Acceptance test (受入れテスト)",
       "def": "A test by the user side to confirm the delivered system meets the requirements."
      }
     ],
     "examTips": [
      "Order of tests: unit → integration → system → acceptance (operational). Integration tests check the interfaces between modules.",
      "Equivalence partitioning and boundary value analysis are black-box; statement and branch coverage are white-box."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      },
      {
       "title": "IPA: software development and system planning resources",
       "url": "https://www.ipa.go.jp/digital/kaihatsu/index.html"
      }
     ]
    },
    {
     "id": "2.1.2",
     "skill": "Compare development methods: waterfall, prototyping, spiral, agile (Scrum, XP), DevOps, and know the common frame.",
     "title": "Software Development Methods and Agile",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "Different projects need different ways of working. When requirements are clear and stable, a plan-driven method works; when they are uncertain, short cycles with frequent feedback work better."
      },
      {
       "type": "table",
       "headers": [
        "Method",
        "How it works",
        "Good for"
       ],
       "rows": [
        [
         "Waterfall (ウォーターフォールモデル)",
         "Steps run in order; each finishes before the next starts.",
         "Large systems with clear, stable requirements."
        ],
        [
         "Prototyping (プロトタイピングモデル)",
         "Build a trial version early so users can see and correct requirements.",
         "Unclear user interface or requirements."
        ],
        [
         "Spiral (スパイラルモデル)",
         "Repeat design, build and evaluate for each part, growing the system.",
         "Large, risky projects."
        ],
        [
         "Agile (アジャイル)",
         "Deliver working software in short iterations, welcoming change.",
         "Changing requirements, fast feedback."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Scrum and XP"
      },
      {
       "type": "ul",
       "items": [
        "**Scrum** (スクラム) works in fixed time-boxes called **sprints** (usually 1–4 weeks). The **product owner** orders the **product backlog**, the **developers** build the increment, and the **Scrum Master** helps the team follow Scrum and removes obstacles.",
        "Scrum events: sprint planning, **daily scrum** (a short daily meeting), sprint review (show the result to stakeholders) and **sprint retrospective** (improve how the team works).",
        "**XP** (extreme programming) practices: **pair programming** (two people at one screen), **test-driven development** (TDD, write the test first), **refactoring** (improve internal structure without changing behaviour) and continuous integration."
       ]
      },
      {
       "type": "ul",
       "items": [
        "**DevOps**: development and operations teams cooperate, with automated build, test and deployment, to release quickly and safely.",
        "**Reverse engineering**: analysing an existing program to recover its specification or design.",
        "**Common Frame** (共通フレーム, SLCP-JCF): a shared Japanese framework of terms and processes for software life-cycle work, so buyer and vendor mean the same thing."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "Refactoring never changes what the program does from the outside. If an option says refactoring \"adds new features\", it is wrong."
      }
     ],
     "keyTerms": [
      {
       "term": "Agile (アジャイル)",
       "def": "Developing in short iterations that deliver working software and adapt to change."
      },
      {
       "term": "Sprint (スプリント)",
       "def": "A fixed time-box in Scrum, usually one to four weeks, that produces a usable increment."
      },
      {
       "term": "Refactoring (リファクタリング)",
       "def": "Improving a program's internal structure without changing its external behaviour."
      },
      {
       "term": "Prototyping (プロトタイピング)",
       "def": "Building an early trial version so users can confirm requirements."
      }
     ],
     "examTips": [
      "Who orders the product backlog? The product owner, not the Scrum Master.",
      "Pair programming = two developers, one computer, roles swapped often. TDD = test first, then code."
     ],
     "sources": [
      {
       "title": "The Scrum Guide (official)",
       "url": "https://scrumguides.org/"
      },
      {
       "title": "IPA: software development and system planning resources",
       "url": "https://www.ipa.go.jp/digital/kaihatsu/index.html"
      }
     ]
    }
   ]
  },
  {
   "id": "2.2",
   "title": "Project management (プロジェクトマネジメント)",
   "lessons": [
    {
     "id": "2.2.1",
     "skill": "Explain project management: knowledge areas, WBS, schedule (arrow diagram, critical path, Gantt chart), stakeholders and risk responses.",
     "title": "Project Management Essentials",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "A **project** is temporary (it has a start and an end) and produces a unique result. The **project manager** balances scope, schedule, cost and quality with the stakeholders. IT Passport follows the knowledge areas of the **PMBOK Guide** and the international standard **JIS Q 21500** (ISO 21500)."
      },
      {
       "type": "table",
       "headers": [
        "Area",
        "What it manages"
       ],
       "rows": [
        [
         "Scope (スコープ)",
         "What work and deliverables are in the project, using a **WBS**."
        ],
        [
         "Schedule (スケジュール)",
         "Order and duration of activities; critical path; Gantt chart."
        ],
        [
         "Cost (コスト)",
         "Estimates and budget; methods such as analogous estimation and **function point** counting."
        ],
        [
         "Risk (リスク)",
         "Identify, analyse and respond to uncertain events."
        ],
        [
         "Stakeholder (ステークホルダ)",
         "People affected by the project, and their engagement."
        ],
        [
         "Communication, resources, quality, procurement, integration",
         "Information flow, team, quality standards, buying from outside, and coordinating all areas."
        ]
       ]
      },
      {
       "type": "h",
       "text": "WBS and the critical path"
      },
      {
       "type": "p",
       "text": "A **WBS** (work breakdown structure) breaks the deliverables into smaller pieces down to **work packages** that can be estimated and assigned. An **arrow diagram** (アローダイアグラム) shows activity order and durations. The **critical path** (クリティカルパス) is the longest path from start to finish: it fixes the shortest possible project duration, and any delay on it delays the whole project."
      },
      {
       "type": "scenario",
       "situation": "Activities: A (3 days) then C (4 days); in parallel, B (5 days) then D (1 day). E (2 days) starts after both C and D finish.",
       "question": "What is the critical path and the shortest duration?",
       "answer": "Path A–C–E = 3 + 4 + 2 = 9 days; path B–D–E = 5 + 1 + 2 = 8 days. The critical path is **A–C–E, 9 days**. B and D have one day of slack (float)."
      },
      {
       "type": "h",
       "text": "Responding to risk"
      },
      {
       "type": "ul",
       "items": [
        "**Avoid** (回避): change the plan so the risk cannot happen, e.g. drop a risky new technology.",
        "**Transfer** (転嫁 / 移転): shift the impact to a third party, e.g. insurance or a fixed-price contract.",
        "**Mitigate** (軽減): reduce the probability or impact, e.g. extra testing, a backup supplier.",
        "**Accept** (受容): take no action in advance, perhaps keep a contingency reserve."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "To shorten a project, you must shorten an activity on the critical path. Shortening an activity with slack does not change the end date."
      }
     ],
     "keyTerms": [
      {
       "term": "WBS (作業分解構成図)",
       "def": "A hierarchical breakdown of project deliverables and work into manageable work packages."
      },
      {
       "term": "Critical path (クリティカルパス)",
       "def": "The longest path through the schedule network; it sets the minimum project duration."
      },
      {
       "term": "Gantt chart (ガントチャート)",
       "def": "A bar chart showing activities against a timeline, for tracking progress."
      },
      {
       "term": "Risk transfer (リスク転嫁)",
       "def": "Moving the impact of a risk to a third party, for example through insurance."
      }
     ],
     "examTips": [
      "Arrow diagram questions: add up every path and take the longest. Check for activities that wait for two predecessors.",
      "Buying insurance is transfer, not mitigation. Mitigation reduces probability or impact directly."
     ],
     "sources": [
      {
       "title": "PMI: The PMBOK Guide and standards",
       "url": "https://www.pmi.org/standards/pmbok"
      },
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    }
   ]
  },
  {
   "id": "2.3",
   "title": "Service management (サービスマネジメント)",
   "lessons": [
    {
     "id": "2.3.1",
     "skill": "Explain IT service management (ITIL, SLA, service desk, incident, problem, change and configuration management) and facility management.",
     "title": "IT Service Management and Facility Management",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "After a system goes live, users experience it as a **service**. **IT service management** (ITサービスマネジメント) runs that service at an agreed quality. **ITIL** is a widely used collection of best practice, and **JIS Q 20000** (ISO/IEC 20000) is the certifiable standard."
      },
      {
       "type": "ul",
       "items": [
        "**SLA** (service level agreement, サービスレベル合意書): the provider and customer agree on measurable service levels, e.g. availability 99.9%, response within 1 hour. **SLM** (service level management) monitors and improves against it.",
        "**Service desk** (サービスデスク): the **single point of contact** (SPOC) for users' questions and incident reports. It records every call, solves what it can, and **escalates** (エスカレーション) the rest."
       ]
      },
      {
       "type": "table",
       "headers": [
        "Process",
        "Goal"
       ],
       "rows": [
        [
         "Incident management (インシデント管理)",
         "Restore normal service **as quickly as possible**, even with a workaround."
        ],
        [
         "Problem management (問題管理)",
         "Find the **root cause** of incidents and prevent them recurring."
        ],
        [
         "Change management (変更管理)",
         "Assess, approve and schedule changes to reduce their risk."
        ],
        [
         "Release and deployment management (リリース管理及び展開管理)",
         "Build, test and roll out approved changes into the live environment."
        ],
        [
         "Configuration management (構成管理)",
         "Keep accurate records of the configuration items (hardware, software, documents) and their relationships."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Facility management"
      },
      {
       "type": "ul",
       "items": [
        "**Facility management** (ファシリティマネジメント) keeps buildings, power and equipment for IT in the best state.",
        "A **UPS** (uninterruptible power supply, 無停電電源装置) supplies battery power for a short time during an outage, long enough for a safe shutdown or until a **private generator** (自家発電装置) starts.",
        "A **surge protector** guards against voltage spikes from lightning; **security wires** stop laptops being carried away."
       ]
      },
      {
       "type": "scenario",
       "situation": "The mail server keeps failing every Monday morning. The service desk restarts it each time and users can work again within ten minutes.",
       "question": "Restarting is which process, and what else should happen?",
       "answer": "Restarting to restore service quickly is **incident management**. Because it repeats, **problem management** should investigate the root cause and remove it, likely through a change."
      }
     ],
     "keyTerms": [
      {
       "term": "SLA (サービスレベル合意書)",
       "def": "An agreement between provider and customer on measurable service levels."
      },
      {
       "term": "Incident management (インシデント管理)",
       "def": "The process that restores normal service as quickly as possible."
      },
      {
       "term": "Problem management (問題管理)",
       "def": "The process that finds and removes the root cause of incidents."
      },
      {
       "term": "UPS (無停電電源装置)",
       "def": "A device that supplies battery power during a power cut for a short time."
      }
     ],
     "examTips": [
      "Incident = restore fast; problem = find the cause. A workaround is a valid incident solution even though the cause remains.",
      "A service desk does not have to solve everything itself; it is the single point of contact and escalates."
     ],
     "sources": [
      {
       "title": "AXELOS: ITIL service management",
       "url": "https://www.axelos.com/certifications/itil-service-management"
      },
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    }
   ]
  },
  {
   "id": "2.4",
   "title": "System audit and internal control (システム監査)",
   "lessons": [
    {
     "id": "2.4.1",
     "skill": "Explain system audit (purpose, independence, process, evidence), internal control and IT governance.",
     "title": "System Audit, Internal Control and IT Governance",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "A **system audit** (システム監査) is an independent, objective check of whether an organisation's information systems are managed properly, and it gives **advice and recommendations** for improvement. The **system auditor** must be **independent** of the area audited: a team cannot audit its own system."
      },
      {
       "type": "ol",
       "items": [
        "**Audit planning** (監査計画): decide scope, schedule and procedures.",
        "**Preliminary and main audit** (予備調査・本調査): collect **audit evidence** (監査証拠) through interviews, document review, observation and checking logs (an **audit trail**, 監査証跡).",
        "**Audit report** (監査報告): report findings and recommendations to the person who commissioned the audit, usually top management.",
        "**Follow-up** (フォローアップ): check that the audited department has carried out the improvements. The auditor does not make the fixes."
       ]
      },
      {
       "type": "h",
       "text": "Internal control"
      },
      {
       "type": "p",
       "text": "**Internal control** (内部統制) is the set of processes that management builds so that the business runs properly. Japan's framework (the basis of **J-SOX**) has four objectives: **effectiveness and efficiency of operations**, **reliability of financial reporting**, **compliance with laws** and **safeguarding of assets**. Its six components include the control environment, risk assessment, control activities, information and communication, monitoring, and **response to IT** (ITへの対応)."
      },
      {
       "type": "ul",
       "items": [
        "**Segregation of duties** (職務分掌): split incompatible tasks, e.g. the person who enters payments is not the one who approves them.",
        "Management is responsible for building and running internal control; the auditor evaluates it.",
        "**IT governance** (ITガバナンス): the ability of the board and management to direct and control IT so that it supports business strategy. ISO/IEC 38500 (JIS Q 38500) describes its principles."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "A question asking \"who is responsible for internal control?\" wants **management** (the CEO and board). An option naming the internal audit department or the auditor is a trap."
      }
     ],
     "keyTerms": [
      {
       "term": "System audit (システム監査)",
       "def": "An independent check of information systems that gives advice and recommendations for improvement."
      },
      {
       "term": "Audit trail (監査証跡)",
       "def": "A record, such as logs, that lets an auditor trace processing from start to end."
      },
      {
       "term": "Segregation of duties (職務分掌)",
       "def": "Assigning incompatible tasks to different people to prevent error and fraud."
      },
      {
       "term": "IT governance (ITガバナンス)",
       "def": "Direction and control of IT by top management so that IT supports the business strategy."
      }
     ],
     "examTips": [
      "The auditor recommends; the audited department improves; the auditor follows up. Options where the auditor fixes the problem are wrong.",
      "Independence is both organisational (outside the audited unit) and in appearance and mind (objective)."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      },
      {
       "title": "Financial Services Agency (金融庁): internal control over financial reporting",
       "url": "https://www.fsa.go.jp/"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d2-q1",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which test checks, before taking delivery, that a newly developed system meets the business requirements, and who mainly performs it?",
   "options": [
    "Unit test, by the programmer",
    "Integration test, by the developer",
    "Acceptance test, by the user side",
    "Regression test, by an external auditor"
   ],
   "answer": [
    2
   ],
   "explanation": "The acceptance test is carried out by the user (ordering) side to confirm the requirements are met before acceptance. Unit and integration tests are developer tests of modules and their interfaces."
  },
  {
   "id": "d2-q2",
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A tester designs test cases from the specification only, choosing values just inside and just outside each valid range limit. Which technique is this?",
   "options": [
    "Branch coverage",
    "Boundary value analysis",
    "Statement coverage",
    "Inspection"
   ],
   "answer": [
    1
   ],
   "explanation": "Boundary value analysis is a black-box technique that tests values at the edges of valid ranges, where defects often hide. Branch and statement coverage are white-box techniques based on the code; an inspection is a review, not a test technique."
  },
  {
   "id": "d2-q3",
   "skill": "2.1.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "A bug fix was made to the tax calculation module. Which activities are appropriate before release? (Choose two.)",
   "options": [
    "A regression test to confirm other functions still work",
    "Skipping tests because the change was small",
    "A unit test of the changed module",
    "Deleting the old test cases",
    "Asking the system auditor to fix remaining bugs"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "Test the changed module itself, then run regression tests so the fix has not broken anything that used to work. Small changes can still cause side effects, old test cases are what regression testing reuses, and auditors do not fix bugs."
  },
  {
   "id": "d2-q4",
   "skill": "2.1.2",
   "type": "single",
   "difficulty": "easy",
   "question": "In Scrum, who is responsible for ordering the product backlog to maximise the value of the product?",
   "options": [
    "Scrum Master",
    "Product owner",
    "Developers",
    "Project sponsor"
   ],
   "answer": [
    1
   ],
   "explanation": "The product owner orders the product backlog. The Scrum Master helps the team use Scrum well and removes impediments; developers create the increment."
  },
  {
   "id": "d2-q5",
   "skill": "2.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A startup's users cannot describe the screens they want, but say they will know it when they see it. Which method suits the requirements phase best?",
   "options": [
    "Waterfall model with a detailed specification signed first",
    "Prototyping model",
    "Reverse engineering",
    "Function point counting"
   ],
   "answer": [
    1
   ],
   "explanation": "Prototyping builds an early trial version so users can see and correct the requirements. Waterfall needs clear requirements up front, reverse engineering analyses an existing program, and function points are an estimation method."
  },
  {
   "id": "d2-q6",
   "skill": "2.1.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "Which are practices of XP (extreme programming)? (Choose two.)",
   "options": [
    "Pair programming",
    "Signing off all requirements before any coding",
    "Test-driven development",
    "Releasing only once a year",
    "Banning changes after the design phase"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "XP uses pair programming and test-driven development, along with refactoring and continuous integration, to welcome change. Fixing all requirements first, rare releases and change bans belong to a rigid plan-driven style."
  },
  {
   "id": "d2-q7",
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "hard",
   "question": "A project has these activities: A (4 days) → C (3 days); B (2 days) → D (6 days); E (2 days) starts after both C and D finish. What is the shortest project duration?",
   "options": [
    "9 days",
    "10 days",
    "7 days",
    "17 days"
   ],
   "answer": [
    1
   ],
   "explanation": "Path A–C–E is 4 + 3 + 2 = 9 days; path B–D–E is 2 + 6 + 2 = 10 days. The longest path, B–D–E, is the critical path, so the shortest duration is 10 days. Adding every activity (17 days) ignores that the paths run in parallel."
  },
  {
   "id": "d2-q8",
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A project team buys insurance against the cost of a data centre fire during the project. Which risk response is this?",
   "options": [
    "Avoid",
    "Transfer",
    "Mitigate",
    "Accept"
   ],
   "answer": [
    1
   ],
   "explanation": "Insurance moves the financial impact to a third party, so it is transfer. Mitigation would reduce the chance or impact of the fire itself, such as installing fire suppression."
  },
  {
   "id": "d2-q9",
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Users report the order system is down. The service desk applies a known workaround and service is back in five minutes, though the cause is not yet known. Which process has achieved its goal?",
   "options": [
    "Problem management",
    "Incident management",
    "Configuration management",
    "Release management"
   ],
   "answer": [
    1
   ],
   "explanation": "Incident management aims to restore normal service as quickly as possible, even by a workaround. Finding and removing the root cause is the job of problem management, which still has work to do."
  },
  {
   "id": "d2-q10",
   "skill": "2.3.1",
   "type": "multi",
   "difficulty": "easy",
   "question": "Which statements about IT service management are correct? (Choose two.)",
   "options": [
    "An SLA sets measurable service levels agreed between provider and customer",
    "The service desk must solve every enquiry itself without escalation",
    "A UPS supplies power for a short time during a power cut",
    "Change management exists to make changes as fast as possible without review",
    "Configuration management is about the office floor layout"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "An SLA records agreed, measurable levels, and a UPS bridges short power cuts. The service desk is a single point of contact that escalates when needed; change management assesses and approves changes to control risk; configuration management tracks configuration items."
  },
  {
   "id": "d2-q11",
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "After a system audit found weak password rules, what is the system auditor's correct next role?",
   "options": [
    "Change the password settings personally",
    "Recommend improvements and later follow up on whether they were made",
    "Approve the department's budget for new servers",
    "Take over operation of the system"
   ],
   "answer": [
    1
   ],
   "explanation": "The auditor reports findings with recommendations and later checks implementation in the follow-up. Making the fix is the audited department's job; if the auditor did it, the auditor would lose independence."
  },
  {
   "id": "d2-q12",
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In a small company, one employee both registers new suppliers and approves payments to them. Which internal control idea is missing?",
   "options": [
    "Segregation of duties",
    "Service level management",
    "Boundary value analysis",
    "Penetration pricing"
   ],
   "answer": [
    0
   ],
   "explanation": "Segregation of duties splits incompatible tasks such as registering and approving, so one person cannot commit and hide fraud. The other options belong to service management, testing and marketing."
  }
 ]
};
