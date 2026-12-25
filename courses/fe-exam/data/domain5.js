/* Domain 5 of the FE exam course: Management (マネジメント系). All writing is original. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d5"] = {
  "id": "d5",
  "number": 5,
  "title": "Management (マネジメント系)",
  "weight": 8,
  "summary": "Domain 5 is the management field of the FE exam: running a project to scope, schedule and budget, and then running the IT service it delivers. Project questions are often calculations: the critical path of an arrow diagram, three-point estimates, earned value indicators, effort and staffing, and function point size. Service management questions test ITIL vocabulary (incident, problem, change, configuration, service level), SLA arithmetic, and the independence and steps of system audits and internal control. Expect about five 科目A questions; the calculations are quick if you set them out in a small table.",
  "objectives": [
    "Build a WBS that follows the 100% rule and explain what a work package is.",
    "Find the critical path, earliest and latest times and float in an arrow diagram or activity table.",
    "Calculate three-point estimates, staffing changes and function points.",
    "Compute SV, CV, SPI, CPI and EAC with earned value management and interpret them.",
    "Distinguish ITIL incident, problem, change, release and configuration management, and calculate SLA downtime allowances.",
    "Describe the system audit process, the auditor's independence and the role of internal control."
  ],
  "tasks": [
    {
      "id": "5.1",
      "title": "Manage IT projects and IT services",
      "lessons": [
        {
          "id": "5.1.1",
          "skill": "Plan and control a project with WBS, arrow diagrams and the critical path, earned value management and size estimation.",
          "title": "Project Management",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "A **project (プロジェクト)** is temporary work with a defined goal, start and end. Project management balances **scope, schedule, cost, quality, resources and risk**, and the FE syllabus follows the knowledge areas of the PMBOK guide and its Japanese counterpart JIS Q 21500. The exam rewards three skills: breaking work down, scheduling it, and measuring progress honestly." },
            { "type": "h", "text": "WBS and estimation" },
            { "type": "ul", "items": [
              "A **WBS (作業分解構成図, work breakdown structure)** breaks the project's deliverables into a hierarchy. The lowest level is the **work package (ワークパッケージ)**, small enough to estimate, assign and track. The **100% rule** says the children of each element add up to all of its work, including project management work.",
              "The WBS says **what** must be done; the order and dates belong to the schedule (arrow diagram, Gantt chart).",
              "**Three-point estimate (三点見積法, PERT):** expected time = (optimistic + 4 × most likely + pessimistic) ÷ 6.",
              "**Function point method (ファンクションポイント法):** size = weighted count of external inputs, outputs, inquiries, internal logical files and external interface files, multiplied by an adjustment factor. It measures size from the user's view, independent of programming language.",
              "Effort (person-months) = size ÷ productivity; adding people late rarely shortens a project in proportion, because new members need training and communication paths grow (Brooks's law)."
            ] },
            { "type": "p", "text": "In an **arrow diagram (アローダイアグラム)** each arrow is an activity and each circle is an event. A **dummy activity (ダミー作業)**, drawn as a dashed arrow with zero time, shows a dependency only. Compute **earliest start** times forward (take the maximum of incoming paths) and **latest finish** times backward (take the minimum). The longest path is the **critical path (クリティカルパス)**: its activities have zero **total float (余裕時間)**, so any delay on them delays the whole project. In the example below, path A → B → E takes 2 + 5 + 2 = 9 days and path A → C → D → E takes 2 + 3 + 4 + 2 = 11 days, so the project needs 11 days and the critical path is A → C → D → E. B may slip by 2 days without delaying the end. Shortening B would not help; shortening C or D would, until the other path becomes critical too." },
            { "type": "table", "headers": ["Activity", "Days", "Predecessors", "Earliest start", "Latest start", "Float"], "rows": [
              ["A", "2", "—", "0", "0", "0"],
              ["B", "5", "A", "2", "4", "2"],
              ["C", "3", "A", "2", "2", "0"],
              ["D", "4", "C", "5", "5", "0"],
              ["E", "2", "B, D", "9", "9", "0"]
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: earned value management (EVM)", "text": "BAC (budget at completion) = 1,500. At the review date, PV (planned value) = 600, EV (earned value, budgeted cost of work actually done) = 500, AC (actual cost) = 625. SV = EV − PV = −100 (behind schedule); CV = EV − AC = −125 (over budget). SPI = EV ÷ PV = 0.83; CPI = EV ÷ AC = 0.80. If the current cost efficiency continues, EAC = BAC ÷ CPI = 1,500 ÷ 0.8 = 1,875, so the project is heading for a 375 overrun." },
            { "type": "callout", "kind": "definition", "title": "Risk responses", "text": "For a negative risk: **avoid (回避)** by removing its cause, for example dropping a risky feature; **transfer (転嫁)** its impact to a third party, for example insurance or a fixed-price subcontract; **mitigate (軽減)** by lowering its probability or impact; **accept (受容)** it, perhaps with a contingency reserve." },
            { "type": "scenario", "situation": "A project manager reports: \"We have spent 70% of the budget and finished 70% of the schedule, so we are on track.\" EVM data show PV = 700, EV = 560 and AC = 700 (thousand yen) against BAC = 1,000.", "question": "Is the project on track?", "answer": "No. SPI = 560 ÷ 700 = 0.8, so only 80% of the planned work is done, and CPI = 560 ÷ 700 = 0.8, so every yen buys 0.8 yen of work. Comparing spend with elapsed time hides both problems; EV, the value of work actually completed, reveals them. At this efficiency EAC = 1,000 ÷ 0.8 = 1,250." }
          ],
          "keyTerms": [
            { "term": "WBS (作業分解構成図)", "def": "Deliverable-oriented hierarchical decomposition of all project work; the lowest level is the work package." },
            { "term": "Critical path (クリティカルパス)", "def": "Longest path through the schedule network; its activities have zero float and determine the project duration." },
            { "term": "Total float (余裕時間)", "def": "How long an activity can be delayed without delaying the project: latest start − earliest start." },
            { "term": "Dummy activity (ダミー作業)", "def": "Zero-duration dashed arrow in an arrow diagram that shows a dependency only." },
            { "term": "Earned value (EV, 出来高)", "def": "Budgeted cost of the work actually completed at the measurement date." },
            { "term": "CPI / SPI", "def": "Cost performance index EV ÷ AC and schedule performance index EV ÷ PV; below 1 means over budget or behind schedule." },
            { "term": "Three-point estimate (三点見積法)", "def": "Expected duration (O + 4M + P) ÷ 6 from optimistic, most likely and pessimistic estimates." },
            { "term": "Function point method (ファンクションポイント法)", "def": "Sizing method that counts and weights user-visible functions and data, independent of language." }
          ],
          "examTips": [
            "Draw a small table of earliest start, latest start and float for every activity; most arrow-diagram questions then answer themselves.",
            "When two paths are equally long, shortening an activity on only one of them does not shorten the project.",
            "Every EVM formula starts with EV: SV = EV − PV, CV = EV − AC, SPI = EV ÷ PV, CPI = EV ÷ AC.",
            "EAC = BAC ÷ CPI assumes the current efficiency continues; EAC = AC + (BAC − EV) assumes the rest goes to plan. Read which assumption the question states.",
            "Insurance is transfer, not mitigation: the impact still happens, but someone else pays."
          ],
          "sources": [
            { "title": "PMI: The Standard for Project Management and PMBOK Guide", "url": "https://www.pmi.org/standards/pmbok" },
            { "title": "IPA: Information Technology Engineers Examination syllabus", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        },
        {
          "id": "5.1.2",
          "skill": "Apply IT service management practices, SLAs, system audit and internal control to operate and assure IT services.",
          "title": "Service Management and System Audit",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Once a system goes live, value comes from running it as a reliable **IT service (ITサービス)**. **IT service management (ITサービスマネジメント)** organises that work; **ITIL** is the best-known body of practice and **JIS Q 20000 (ISO/IEC 20000)** is the certifiable standard. Assurance comes from **system audit (システム監査)** and **internal control (内部統制)**, which check that IT is managed properly from an independent viewpoint." },
            { "type": "table", "headers": ["Practice", "Goal", "Typical example"], "rows": [
              ["Incident management (インシデント管理)", "Restore normal service as fast as possible, workarounds allowed", "Restart a hung print server so staff can print again"],
              ["Problem management (問題管理)", "Find and remove root causes; record known errors", "Discover that a driver bug makes the print server hang"],
              ["Change management (変更管理, change enablement)", "Assess, authorise and schedule changes to reduce risk", "Change advisory board approves a driver update for Saturday night"],
              ["Release and deployment management (リリース管理)", "Build, test and deploy authorised changes into production", "Roll out the new driver to all servers"],
              ["Service configuration management (構成管理)", "Keep accurate records of configuration items (CIs) and their relationships in a CMDB", "Identify which services depend on the print server before changing it"],
              ["Service level management (サービスレベル管理)", "Agree, monitor and report service levels with customers", "Monthly report against the SLA availability target"]
            ] },
            { "type": "ul", "items": [
              "An **SLA (サービスレベル合意書)** is an agreement between the service provider and its customer; an **OLA** is an agreement between internal teams that supports it.",
              "A **service desk (サービスデスク)** is the single point of contact for users; it logs every incident and request.",
              "A **standard change** is low-risk, pre-authorised and follows a fixed procedure (for example, resetting a password).",
              "**Facility management** protects the physical environment: UPS (無停電電源装置), generators, air conditioning, access control to the server room.",
              "**Service continuity**: a business continuity plan (BCP, 事業継続計画) sets the recovery time objective (RTO) and recovery point objective (RPO)."
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: SLA downtime allowance", "text": "An SLA promises 99.9% availability over a 30-day month of 24-hour operation. Total time = 30 × 24 × 60 = 43,200 minutes. Allowed downtime = 43,200 × (1 − 0.999) = 43.2 minutes. If outages that month total 50 minutes, availability = (43,200 − 50) ÷ 43,200 ≈ 99.88%, so the SLA is missed. At 99.99% the allowance would shrink to about 4.3 minutes." },
            { "type": "h", "text": "System audit and internal control" },
            { "type": "ol", "items": [
              "**Audit planning:** the audit is commissioned, usually by top management, and the scope, objectives and schedule are set.",
              "**Preliminary survey (予備調査):** understand the target, its risks and its controls.",
              "**Main audit (本調査):** collect **audit evidence (監査証拠)** such as logs, documents, interviews and observation, recorded in **working papers (監査調書)**.",
              "**Evaluation and reporting:** form an opinion based on the evidence and report findings and **improvement recommendations** to the person who commissioned the audit.",
              "**Follow-up (フォローアップ):** check that the audited department has carried out the improvements. The auditor recommends; the audited department fixes."
            ] },
            { "type": "p", "text": "The system auditor must be **independent (独立性)** of the audited target, both in appearance and in mind, and act with professional care; Japan's guidance is METI's System Audit Standards and System Management Standards. **Internal control (内部統制)** is the set of processes built into the organisation to give reasonable assurance of effective operations, reliable financial reporting, legal compliance and asset protection; Japan's J-SOX framework adds **response to IT (ITへの対応)** as a basic component. A typical control activity is **segregation of duties (職務の分離)**: the person who enters a payment cannot also approve it." },
            { "type": "scenario", "situation": "During an audit of a purchasing system, the auditor finds that one clerk can both register new suppliers and approve payments to them. The purchasing manager asks the auditor to just remove the clerk's approval right in the system, since the auditor has administrator access for the audit.", "question": "What should the auditor do?", "answer": "Decline to change the setting. Fixing the control personally would compromise the auditor's independence. The auditor records the evidence, reports the lack of segregation of duties as a finding with a recommendation to the audit requester, and later follows up to confirm that the purchasing department has separated the two duties." }
          ],
          "keyTerms": [
            { "term": "Incident management (インシデント管理)", "def": "Restoring normal service operation as quickly as possible, using workarounds if necessary." },
            { "term": "Problem management (問題管理)", "def": "Identifying root causes of incidents and managing known errors to prevent recurrence." },
            { "term": "Change management (変更管理)", "def": "Assessing, authorising and scheduling changes to minimise risk to services." },
            { "term": "CMDB (構成管理データベース)", "def": "Database of configuration items and their relationships, used for impact analysis." },
            { "term": "SLA (サービスレベル合意書)", "def": "Agreement between provider and customer defining service targets such as availability and response time." },
            { "term": "Audit evidence (監査証拠)", "def": "Facts gathered by the auditor, such as logs, documents and interview records, that support the audit opinion." },
            { "term": "Segregation of duties (職務の分離)", "def": "Control that splits conflicting tasks, such as recording and approving a transaction, between different people." }
          ],
          "examTips": [
            "Incident = restore quickly; problem = find the cause. If the question mentions a workaround, it is incident management.",
            "An agreement with the customer is an SLA; between internal teams it is an OLA.",
            "The auditor never fixes anything and never audits their own work; reports go to the person who commissioned the audit.",
            "For SLA arithmetic, convert the period to minutes first and multiply by (1 − availability).",
            "The step after the audit report is follow-up of the improvements."
          ],
          "sources": [
            { "title": "AXELOS: ITIL service management", "url": "https://www.axelos.com/certifications/itil-service-management" },
            { "title": "METI (system audit and system management standards)", "url": "https://www.meti.go.jp/" },
            { "title": "IPA: Information Technology Engineers Examination syllabus", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    { "id": "d5-q1", "skill": "5.1.1", "type": "single", "difficulty": "hard",
      "question": "An arrow diagram has events 1 to 4 and these activities (from event → to event, days): A 1→2 (4), B 1→3 (3), C 2→3 (2), D 2→4 (7), E 3→4 (5). The project manager shortens activity C by 1 day. What is the project duration after the change?",
      "options": ["10 days", "9 days", "11 days", "12 days"],
      "answer": [2],
      "explanation": "Paths before the change: A → D = 4 + 7 = 11, A → C → E = 4 + 2 + 5 = 11, B → E = 3 + 5 = 8. There are two critical paths of 11 days. Shortening C makes A → C → E 10 days, but A → D is still 11, so the duration stays 11 days. 10 days is the trap: it assumes there is only one critical path." },
    { "id": "d5-q2", "skill": "5.1.1", "type": "single", "difficulty": "easy",
      "question": "For a data-migration task the team estimates 4 days if everything goes well, 7 days most likely and 16 days if problems occur. Using the three-point (PERT) estimate, what is the expected duration?",
      "options": ["8 days", "9 days", "7 days", "10 days"],
      "answer": [0],
      "explanation": "Expected = (optimistic + 4 × most likely + pessimistic) ÷ 6 = (4 + 28 + 16) ÷ 6 = 48 ÷ 6 = 8 days. The simple average (4 + 7 + 16) ÷ 3 = 9 days gives the extremes too much weight, and 7 days ignores the pessimistic risk altogether." },
    { "id": "d5-q3", "skill": "5.1.1", "type": "single", "difficulty": "medium",
      "question": "A software project reports planned value 600, earned value 540 and actual cost 500 (thousand yen). Which statement is correct?",
      "options": ["Ahead of schedule and over budget", "Behind schedule and over budget", "Ahead of schedule and under budget", "Behind schedule and under budget"],
      "answer": [3],
      "explanation": "SV = EV − PV = 540 − 600 = −60, so less work is done than planned (behind schedule). CV = EV − AC = 540 − 500 = +40, so the work done cost less than its budget (under budget). Comparing AC with PV (500 < 600) wrongly suggests ahead of schedule; schedule status always compares EV with PV." },
    { "id": "d5-q4", "skill": "5.1.1", "type": "single", "difficulty": "medium",
      "question": "A test task of 48 person-days is assigned to 4 testers. After 6 days, 2 new testers join; each new tester works at 50% of the productivity of the original testers. Assuming no other overhead, how many more whole days are needed to finish the task?",
      "options": ["4 days", "5 days", "6 days", "8 days"],
      "answer": [1],
      "explanation": "In the first 6 days 4 × 6 = 24 person-days are done, leaving 24. The new daily capacity is 4 + 2 × 0.5 = 5 person-days, so 24 ÷ 5 = 4.8 days, which needs 5 whole days. Counting the new testers at full speed gives 24 ÷ 6 = 4 days, which ignores their lower productivity." },
    { "id": "d5-q5", "skill": "5.1.1", "type": "multi", "difficulty": "medium",
      "question": "A new project leader is building the WBS for an ERP rollout. Which TWO statements about the WBS are correct? Select TWO.",
      "options": ["The lowest level, the work package, should be small enough to estimate cost and effort and assign to an owner", "The WBS shows the order of activities and their dependencies", "Following the 100% rule, the child elements of each element together cover all of its work, including project management work", "The WBS should include only development tasks; management work is tracked elsewhere", "The WBS is created after the schedule is fixed, to explain the dates"],
      "answer": [0, 2],
      "explanation": "Work packages are the estimable, assignable units, and the 100% rule makes sure nothing (including project management) is left out. Order and dependencies are shown by schedule tools such as the arrow diagram, not by the WBS. The WBS comes before scheduling, because activities and durations are derived from it." },
    { "id": "d5-q6", "skill": "5.1.1", "type": "single", "difficulty": "easy",
      "question": "A project depends on a data centre move that might be delayed. The project manager signs a contract under which the data centre operator pays a penalty that covers the project's extra cost if the move is late. Which risk response is this?",
      "options": ["Avoidance", "Mitigation", "Acceptance", "Transfer"],
      "answer": [3],
      "explanation": "Shifting the financial impact of a risk to a third party through a contract or insurance is transfer. The delay can still happen, so it is not mitigation, which reduces probability or impact, and not avoidance, which removes the risk's cause. Acceptance would mean taking the risk without such an arrangement." },
    { "id": "d5-q7", "skill": "5.1.2", "type": "single", "difficulty": "medium",
      "question": "An online booking service has an SLA of 99.9% monthly availability with 24-hour operation. In a 30-day month there were two outages of 20 minutes and 30 minutes. Which statement is correct?",
      "options": ["The SLA was missed: the allowance is 43.2 minutes and the outages total 50 minutes", "The SLA was met: the allowance is 72 minutes", "The SLA was met: each outage was shorter than the 43.2-minute allowance", "The SLA was missed: the allowance is 4.3 minutes"],
      "answer": [0],
      "explanation": "A 30-day month has 30 × 24 × 60 = 43,200 minutes, and 0.1% of that is 43.2 minutes. The outages add up to 50 minutes, so availability is about 99.88% and the target is missed. Checking each outage separately against the allowance is the trap; the SLA limits total downtime. 4.3 minutes would be the allowance for 99.99%." },
    { "id": "d5-q8", "skill": "5.1.2", "type": "single", "difficulty": "medium",
      "question": "Before approving a firmware update to a core network switch, the change advisory board wants to know which business services and servers depend on that switch. Which information source supports this impact analysis most directly?",
      "options": ["The service desk's incident log", "The configuration management database (CMDB)", "The SLA document", "The release schedule"],
      "answer": [1],
      "explanation": "Service configuration management keeps configuration items and their relationships in the CMDB, which is exactly what is needed to see what depends on the switch. The incident log shows past failures but not dependencies; the SLA defines targets; the release schedule shows when changes are deployed, not what they affect." },
    { "id": "d5-q9", "skill": "5.1.2", "type": "multi", "difficulty": "medium",
      "question": "An IT operations team is revising its service management handbook. Which TWO statements are correct? Select TWO.",
      "options": ["Problem management can investigate trends and potential causes even when no incident is currently open", "An incident record may be closed only after the root cause has been found and removed", "A standard change is a low-risk, pre-authorised change carried out by a defined procedure", "An SLA is an agreement between two internal IT teams that supports a customer agreement", "Release management is the process that authorises changes before they are built"],
      "answer": [0, 2],
      "explanation": "Proactive problem management analyses trends to prevent incidents, and standard changes are pre-approved routine changes. Incidents are closed once service is restored, even if the root cause is still under investigation by problem management. An agreement between internal teams is an OLA, not an SLA, and authorising changes is change management, while release management deploys them." },
    { "id": "d5-q10", "skill": "5.1.2", "type": "single", "difficulty": "medium",
      "question": "A trading company is strengthening internal control (内部統制) over payments. Which measure is a control activity based on segregation of duties?",
      "options": ["Backing up the payment database every night", "Encrypting payment files sent to the bank", "Requiring that the person who registers a payment cannot approve the same payment", "Training all staff in the code of conduct every year"],
      "answer": [2],
      "explanation": "Segregation of duties splits incompatible tasks, such as recording and approving a transaction, between different people so that one person cannot commit and conceal fraud alone. Backups and encryption are useful IT controls, but they address availability and confidentiality rather than splitting duties; training supports the control environment." },
    { "id": "d5-q11", "skill": "5.1.2", "type": "single", "difficulty": "easy",
      "question": "A system audit of a logistics company's warehouse system has been completed and the audit report, containing three improvement recommendations, has been submitted to the president. What is the auditor's next step in the audit process?",
      "options": ["Implement the three improvements in the warehouse system", "Follow up to confirm that the audited department carries out the improvements", "Start the preliminary survey of the warehouse system", "Destroy the working papers, since the report has been issued"],
      "answer": [1],
      "explanation": "After reporting, the auditor performs follow-up to check the status of the improvements. The audited department, not the auditor, implements the fixes, because the auditor must stay independent. The preliminary survey comes before the main audit, and working papers must be kept as the evidence behind the opinion." }
  ]
};
