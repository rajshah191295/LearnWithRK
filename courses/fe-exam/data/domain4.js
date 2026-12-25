/* Domain 4 of the FE exam course: Development Technology (開発技術). All writing is original. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Development Technology (開発技術)",
  "weight": 7,
  "summary": "Domain 4 covers how software gets built: the process models a team can follow (waterfall, iterative, agile and Scrum, DevOps) and the shared vocabulary of the Common Frame, then how to design modules that are easy to change and how to test them. In 科目A it usually appears as four or five questions that ask you to name a model or practice from a short description, judge module cohesion and coupling, read a UML diagram type, or pick the right test cases with equivalence partitioning, boundary value analysis or coverage criteria. The questions are short, but the distractors are close relatives, so precise definitions matter more than memorised slogans.",
  "objectives": [
    "Tell waterfall, spiral, prototyping, iterative and agile models apart and choose one for a described project.",
    "Explain the Scrum roles, events and artifacts, and use velocity to forecast how many sprints remain.",
    "Describe the purpose of the Common Frame (共通フレーム) and of DevOps, CI and CD.",
    "Rank module cohesion (モジュール強度) and coupling (結合度) and suggest a design change that improves them.",
    "Pick the UML diagram that fits a modelling need.",
    "Design test cases with equivalence partitioning, boundary value analysis and white-box coverage criteria, and compute cyclomatic complexity."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Choose a development process, design software well and test it",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Compare software development process models and agile practices, and explain the role of the Common Frame and DevOps.",
          "title": "Development Processes and Methods",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "A **software development process model** is the plan for the order in which a team does requirements, design, coding and testing. The FE exam expects you to recognise each model from a one-line description and to know what problem it was invented to solve. The big split is between **plan-driven** models such as the **waterfall model (ウォーターフォールモデル)**, which finishes each phase before starting the next, and **iterative and incremental** models, which build the system in repeated short cycles and change course as they learn." },
            { "type": "table", "headers": ["Model", "How it works", "Best fit", "Weak point"], "rows": [
              ["Waterfall (ウォーターフォール)", "Phases run once, in order; each ends with an approved document", "Stable, well-understood requirements; fixed-price contracts", "Late discovery of requirement mistakes is expensive"],
              ["V-model (V字モデル)", "Waterfall where each design level is paired with a test level (requirements ↔ acceptance test, detailed design ↔ unit test)", "Safety-critical or contract work that needs traceable testing", "Still sequential"],
              ["Prototyping (プロトタイピング)", "Build a quick mock-up, let users try it, refine requirements", "Vague user-interface or business requirements", "Users may mistake the prototype for the product"],
              ["Spiral (スパイラルモデル)", "Repeats plan → risk analysis → build → evaluate, growing the system each turn", "Large, high-risk projects", "Needs risk-analysis skill; hard to contract"],
              ["Agile (アジャイル)", "Short iterations (1–4 weeks) delivering working software, with constant customer feedback", "Changing requirements, fast feedback needed", "Needs an engaged customer and a disciplined team"]
            ] },
            { "type": "h", "text": "Scrum in one page" },
            { "type": "ul", "items": [
              "**Roles (accountabilities):** the **product owner (プロダクトオーナー)** orders the product backlog to maximise value; the **developers** decide how to do the work and how much they can take into a sprint; the **Scrum Master** coaches the team and removes impediments, but is not a project manager who assigns tasks.",
              "**Events:** sprint (fixed length, 1 month or less), sprint planning, daily scrum (15 minutes), sprint review (inspect the increment with stakeholders) and sprint retrospective (improve how the team works).",
              "**Artifacts:** product backlog, sprint backlog (owned by the developers) and the increment, which must meet the Definition of Done.",
              "**Velocity** is the number of story points the team completes per sprint; it is a forecasting tool, not a performance target."
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: forecasting with velocity", "text": "A team finished 18, 22 and 20 story points in its last three sprints. Average velocity = (18 + 22 + 20) ÷ 3 = 20 points per sprint. The product backlog still holds 140 points, so the forecast is 140 ÷ 20 = 7 more sprints; with two-week sprints that is about 14 weeks. If the product owner adds 30 points of new stories, the forecast becomes 170 ÷ 20 = 8.5, so 9 sprints, because a partial sprint still takes a whole sprint." },
            { "type": "h", "text": "Other agile practices, the Common Frame and DevOps" },
            { "type": "ul", "items": [
              "**XP (エクストリームプログラミング)** practices: test-driven development (テスト駆動開発, write the test before the code), pair programming, refactoring (improve internal structure without changing behaviour), continuous integration and small releases.",
              "**Continuous integration (CI, 継続的インテグレーション)** merges and automatically builds and tests every change; **continuous delivery** keeps every build releasable, with a human approving the release; **continuous deployment** releases automatically when the tests pass.",
              "**DevOps** joins development and operations through shared goals, automation (CI/CD, infrastructure as code) and fast feedback from production monitoring.",
              "The **Common Frame (共通フレーム, SLCP-JCF)** is a Japanese standard catalogue of the processes, activities and tasks of the software life cycle (planning, requirements definition, development, operation, maintenance). Purchaser and vendor use it as a shared vocabulary for contracts and role sharing; it does not force any particular development model.",
              "**Reverse engineering** analyses existing software to recover its specification; **re-engineering** then rebuilds it from that specification."
            ] },
            { "type": "scenario", "situation": "A city office wants a new resident-portal screen. Staff can describe the forms they use today, but nobody can say how the new screens should look, and the vendor has been asked to deliver the first usable version within three months.", "question": "Which approach fits best, and why is a pure waterfall approach risky here?", "answer": "Prototyping (or an agile approach with short iterations) fits: the vendor shows working mock-ups early so staff can react to something concrete and the requirements firm up quickly. Waterfall would freeze screen requirements on paper before anyone has seen them, so mistakes would surface only at system or acceptance testing, when they are most expensive to fix." }
          ],
          "keyTerms": [
            { "term": "Waterfall model (ウォーターフォールモデル)", "def": "Sequential process in which each phase is completed and approved before the next starts." },
            { "term": "Spiral model (スパイラルモデル)", "def": "Iterative model that performs risk analysis in every cycle and grows the system cycle by cycle." },
            { "term": "Product owner (プロダクトオーナー)", "def": "Scrum accountability for maximising product value by ordering and clarifying the product backlog." },
            { "term": "Velocity (ベロシティ)", "def": "Story points a team completes per sprint, used to forecast how many sprints remain." },
            { "term": "Test-driven development (テスト駆動開発)", "def": "Practice of writing a failing automated test first, then the code that makes it pass, then refactoring." },
            { "term": "Continuous integration (継続的インテグレーション)", "def": "Merging changes often and building and testing each change automatically." },
            { "term": "Common Frame (共通フレーム)", "def": "Japanese standard framework of software life-cycle processes that gives purchasers and vendors a common vocabulary." }
          ],
          "examTips": [
            "Match the description to the model: \"risk analysis every cycle\" is spiral, \"users try a mock-up\" is prototyping, \"test level paired with each design level\" is the V-model.",
            "In Scrum the developers, not the Scrum Master or product owner, decide how much work goes into the sprint and how to do it.",
            "Continuous delivery still has a manual release decision; continuous deployment does not. This one-word difference is a favourite trap.",
            "The Common Frame defines processes and terms, not a development model or a schedule.",
            "Refactoring never changes external behaviour; if behaviour changes, it is not refactoring."
          ],
          "sources": [
            { "title": "IPA: Information Technology Engineers Examination syllabus", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "The Scrum Guide", "url": "https://scrumguides.org/scrum-guide.html" }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "Evaluate module design using cohesion and coupling and UML, and design tests using black-box and white-box techniques.",
          "title": "Software Design and Testing",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "Good design makes each module do **one clear job** and depend on other modules as little as possible. The FE exam measures this with two scales: **module cohesion (モジュール強度)**, how closely the parts inside one module belong together (stronger is better), and **coupling (結合度)**, how much modules depend on each other (weaker is better). Testing then checks the design from outside (black-box) and inside (white-box)." },
            { "type": "table", "headers": ["Cohesion, weakest → strongest", "What groups the parts", "Coupling, strongest (worst) → weakest (best)", "What is shared"], "rows": [
              ["Coincidental (暗合的)", "Nothing meaningful", "Content (内容結合)", "One module reads or changes another's internals"],
              ["Logical (論理的)", "Similar kind of task, chosen by a flag", "Common (共通結合)", "A global data area"],
              ["Temporal (時間的)", "Run at the same time, e.g. start-up tasks", "External (外部結合)", "Individual global items"],
              ["Procedural (手順的)", "Steps in a fixed order", "Control (制御結合)", "A flag that steers the other module's logic"],
              ["Communicational (連絡的)", "Work on the same data", "Stamp (スタンプ結合)", "A whole data structure, only part of it used"],
              ["Informational (情報的)", "Several functions on one hidden data structure", "Data (データ結合)", "Only the simple data items needed"],
              ["Functional (機能的)", "Everything serves one function", "—", "—"]
            ] },
            { "type": "h", "text": "UML diagrams you must recognise" },
            { "type": "ul", "items": [
              "**Use case diagram (ユースケース図):** actors and the functions the system offers them; used in requirements definition.",
              "**Class diagram (クラス図):** classes, attributes, operations and relationships such as association, generalisation (inheritance) and multiplicity such as 1..n (one or more).",
              "**Sequence diagram (シーケンス図):** messages exchanged between objects in time order, top to bottom.",
              "**Activity diagram (アクティビティ図):** flow of actions with branches and parallel paths, like a flowchart.",
              "**State machine diagram (ステートマシン図):** states of one object and the events that move it between them."
            ] },
            { "type": "h", "text": "Black-box and white-box test design" },
            { "type": "ul", "items": [
              "**Equivalence partitioning (同値分割):** split inputs into classes that the program should treat the same and test one representative per valid and invalid class.",
              "**Boundary value analysis (境界値分析):** test the values on each side of every boundary, where off-by-one mistakes hide.",
              "**Statement coverage (命令網羅):** every statement runs at least once. **Decision coverage (判定条件網羅, branch coverage):** every decision is both true and false. **Condition coverage (条件網羅):** every individual condition is both true and false. **Multiple condition coverage (複数条件網羅):** every combination of conditions.",
              "**Cyclomatic complexity** V(G) = edges − nodes + 2 of the control-flow graph; it equals the number of independent paths and the minimum test cases for basis-path testing.",
              "Test levels: unit → integration (top-down with **stubs (スタブ)** standing in for lower modules, bottom-up with **drivers (ドライバ)** calling the module) → system → acceptance. **Regression testing (回帰テスト)** reruns earlier tests after a change.",
              "Reviews: in a **walkthrough (ウォークスルー)** the author leads colleagues through the material; an **inspection (インスペクション)** is a formal review run by a trained **moderator**, not the author, with defined roles, checklists and recorded metrics."
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: one decision, three coverage levels", "text": "Code: if (A and B) then X. Test set {(A = T, B = T), (A = F, B = T)} gives the decision true then false, so it achieves decision coverage, but B is never false, so condition coverage fails. Test set {(T, F), (F, T)} makes each condition true and false (condition coverage) but the decision is false both times, so decision coverage fails. Test set {(T, T), (F, F)} satisfies both. A control-flow graph with 9 edges and 7 nodes has V(G) = 9 − 7 + 2 = 4 independent paths." },
            { "type": "scenario", "situation": "A web form accepts a quantity from 1 to 99. Values outside the range must show an error. The tester has time for only a handful of cases.", "question": "Which values give full boundary value coverage, and how many cases does equivalence partitioning alone need?", "answer": "Boundary value analysis tests 0, 1, 99 and 100 (each side of the two boundaries). Equivalence partitioning needs three cases: one below the range (e.g. −5), one inside (e.g. 50) and one above (e.g. 150). Boundary values catch off-by-one errors such as writing < 99 instead of ≤ 99, which a mid-range value never reveals." }
          ],
          "keyTerms": [
            { "term": "Module cohesion (モジュール強度)", "def": "How strongly the parts inside a module relate; functional cohesion is the strongest and best." },
            { "term": "Coupling (結合度)", "def": "Degree of dependence between modules; data coupling is the weakest and best, content coupling the worst." },
            { "term": "Stamp coupling (スタンプ結合)", "def": "Passing a whole data structure when the receiver uses only part of it." },
            { "term": "Sequence diagram (シーケンス図)", "def": "UML diagram showing messages between objects in time order." },
            { "term": "Boundary value analysis (境界値分析)", "def": "Black-box technique that tests the values on both sides of each boundary between input classes." },
            { "term": "Decision coverage (判定条件網羅)", "def": "White-box criterion in which every decision outcome, true and false, is executed at least once." },
            { "term": "Stub (スタブ)", "def": "Dummy lower-level module used in top-down integration testing; a driver is the dummy caller used in bottom-up testing." },
            { "term": "Regression testing (回帰テスト)", "def": "Rerunning existing tests after a change to confirm that nothing that worked before is now broken." }
          ],
          "examTips": [
            "Remember the direction: strong cohesion is good, strong coupling is bad. Questions ask for the \"most desirable\" pair: functional cohesion with data coupling.",
            "A flag that tells another module what to do is control coupling; a module that does different jobs depending on a flag has logical cohesion.",
            "For coverage questions, write out each test case's condition values and decision result in a small table before choosing.",
            "Stubs replace called (lower) modules; drivers replace calling (upper) modules.",
            "The moderator, not the author, runs an inspection; the author leads a walkthrough."
          ],
          "sources": [
            { "title": "IPA: Information Technology Engineers Examination syllabus", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "OMG: Unified Modeling Language specification", "url": "https://www.omg.org/spec/UML/" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    { "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "During sprint planning for an inventory app, the product owner insists that the team commit to 40 story points, while the developers say their recent velocity supports only about 28. In Scrum, who decides how much work is selected into the sprint backlog?",
      "options": ["The Scrum Master, as the team's manager", "The product owner, because they own the product backlog", "The developers, who own the sprint backlog and know their capacity", "The most senior stakeholder at the sprint review"],
      "answer": [2],
      "explanation": "The product owner decides the order of the product backlog, but the developers select how many items they can complete and own the sprint backlog. The product owner is the tempting answer because they set priorities, yet setting priority is not the same as deciding capacity. The Scrum Master coaches and removes impediments rather than assigning work." },
    { "id": "d4-q2", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "An agile team completed 18, 22 and 20 story points in its last three sprints. The remaining product backlog is 140 points. Using the average velocity, how many more sprints are forecast to finish the backlog?",
      "options": ["7 sprints", "6 sprints", "8 sprints", "10 sprints"],
      "answer": [0],
      "explanation": "Average velocity = (18 + 22 + 20) ÷ 3 = 20 points per sprint, so 140 ÷ 20 = 7 sprints. Basing the forecast on the best sprint (140 ÷ 22 ≈ 6.4) tempts people to answer 6, but a partial sprint still needs a whole sprint, and the question asks for the average anyway; the worst sprint (140 ÷ 18 ≈ 7.8) would give 8." },
    { "id": "d4-q3", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "A bank's development department is moving from waterfall to agile development. Which TWO practices belong to the agile approach it is adopting? Select TWO.",
      "options": ["Writing an automated test before the code that makes it pass", "Completing a detailed design of the whole system before any code is written", "Merging each developer's changes into the main line several times a day with an automated build and test", "Freezing all requirements when the contract is signed", "Releasing only once, after all features are finished"],
      "answer": [0, 2],
      "explanation": "Test-driven development and continuous integration are core agile (XP) practices that give fast feedback. A full up-front design, frozen requirements and a single big-bang release are characteristics of plan-driven waterfall development, which agile deliberately avoids so that it can respond to change." },
    { "id": "d4-q4", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "A government agency and its vendor want to agree on which party performs each activity, from systems planning through operation and maintenance, using terms both sides understand in the same way. Which reference is designed for this purpose?",
      "options": ["The function point method", "The Common Frame (共通フレーム)", "A use case diagram", "The PPM matrix"],
      "answer": [1],
      "explanation": "The Common Frame (SLCP-JCF) catalogues software life-cycle processes and activities with standard definitions, so a purchaser and vendor can divide roles and write contracts using one vocabulary. The function point method estimates size, not roles; a use case diagram models system functions; PPM is a product-portfolio tool from strategy." },
    { "id": "d4-q5", "skill": "4.1.1", "type": "single", "difficulty": "hard",
      "question": "An e-commerce company's pipeline automatically builds and tests every commit and produces a release-ready package, but a product manager must click \"approve\" before it goes to production. What is this practice called?",
      "options": ["Continuous deployment", "Continuous integration only, because a human is involved", "Reverse engineering", "Continuous delivery"],
      "answer": [3],
      "explanation": "Continuous delivery keeps every build in a releasable state, with the release to production triggered by a human decision. Continuous deployment would push every passing build to production automatically, with no approval step; that is the tempting option. The pipeline also does continuous integration, but going as far as a release-ready package makes it continuous delivery." },
    { "id": "d4-q6", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A batch module named END_OF_DAY closes the sales ledger, sends a summary email to managers and rotates the log files. The three tasks are unrelated except that all of them must run at 23:00. What is the cohesion of this module?",
      "options": ["Temporal cohesion", "Functional cohesion", "Communicational cohesion", "Logical cohesion"],
      "answer": [0],
      "explanation": "Tasks grouped only because they run at the same time show temporal cohesion, a fairly weak level. Functional cohesion would need everything to serve one function. Communicational cohesion requires the tasks to work on the same data, which they do not. Logical cohesion groups similar kinds of task selected by a flag." },
    { "id": "d4-q7", "skill": "4.1.2", "type": "single", "difficulty": "hard",
      "question": "A pricing routine contains the decision: if (member = true and total ≥ 5000) then apply discount. Which test set satisfies both condition coverage and decision coverage with the fewest cases? Each case is written as (member, total ≥ 5000).",
      "options": ["(T, F) and (F, T)", "(T, T) and (F, T)", "(T, T) and (F, F)", "(T, T) only"],
      "answer": [2],
      "explanation": "(T, T) makes the decision true and (F, F) makes it false, and each condition takes both values, so both criteria are met with two cases. (T, F) and (F, T) give each condition both values (condition coverage) but the decision is false both times, so decision coverage fails; that is the classic trap. (T, T) and (F, T) cover the decision but total ≥ 5000 is never false." },
    { "id": "d4-q8", "skill": "4.1.2", "type": "single", "difficulty": "easy",
      "question": "A designer wants to show how a Customer object, an Order object and a Payment service exchange messages, in time order, when a customer checks out. Which UML diagram is most suitable?",
      "options": ["Class diagram", "Sequence diagram", "Use case diagram", "State machine diagram"],
      "answer": [1],
      "explanation": "A sequence diagram places objects across the top and shows messages between them from top to bottom in time order. A class diagram shows static structure and relationships but no time order; a use case diagram shows actors and functions; a state machine diagram shows the states of a single object." },
    { "id": "d4-q9", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A password must be 8 to 20 characters long; any other length is rejected. Using equivalence partitioning only (one representative per class), how many test cases are needed for the length?",
      "options": ["2", "4", "6", "3"],
      "answer": [3],
      "explanation": "There are three classes: too short (0–7), valid (8–20) and too long (21 or more), so three representatives such as 5, 12 and 30. 4 is the number of cases for boundary value analysis (7, 8, 20 and 21), a different technique; 2 ignores that there are invalid classes on both sides of the valid range." },
    { "id": "d4-q10", "skill": "4.1.2", "type": "multi", "difficulty": "medium",
      "question": "A quality team is writing its test and review guidelines. Which TWO statements are correct? Select TWO.",
      "options": ["A walkthrough is led by the author, who explains the material to the reviewers", "In an inspection, the author acts as moderator and decides which defects to record", "Regression testing reruns existing tests after a change to confirm that unchanged functions still work", "Unit testing uses only black-box techniques because the internal code is not visible", "Acceptance testing is performed by the developers to prove their code meets the design"],
      "answer": [0, 2],
      "explanation": "The author leads a walkthrough, and regression testing guards against side effects of changes. An inspection is run by a trained moderator, not the author. Unit testing commonly uses white-box techniques because the tester can see the code. Acceptance testing is done by, or for, the users or purchaser to confirm the system meets their requirements." },
    { "id": "d4-q11", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "The control-flow graph of a module has 9 edges and 7 nodes. What is its cyclomatic complexity, which is also the number of test cases needed for basis-path testing?",
      "options": ["2", "4", "16", "3"],
      "answer": [1],
      "explanation": "Cyclomatic complexity V(G) = edges − nodes + 2 = 9 − 7 + 2 = 4, so there are 4 independent paths to test. Forgetting the + 2 gives 2, and adding edges and nodes gives 16. A higher value means more decision points and usually harder-to-test code." }
  ]
};
