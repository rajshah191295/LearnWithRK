/* Domain 2: Process (50%, 2021 PMP Examination Content Outline). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Process",
  "weight": 50,
  "summary": "Half of the exam. It covers the technical work of running a project: choosing a predictive, agile or hybrid approach, integrating plans, managing scope, schedule, budget, resources, quality, risk, procurement and communications, handling changes and issues, and closing the project or phase. Expect calculations (earned value, critical path, communication channels, contract costs) and many 'what should the project manager do next' questions where the right answer follows the correct process.",
  "objectives": [
    "Choose and tailor a predictive, agile or hybrid approach and set up governance and change control.",
    "Plan and manage scope, schedule and budget, including WBS, backlog, critical path and earned value.",
    "Manage quality, risks, issues, procurements and communications across approaches.",
    "Deliver value early through prioritisation and incremental delivery.",
    "Transfer knowledge and close a project, phase or contract correctly."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Choose the approach, integrate the work and deliver value",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Choose and tailor a predictive, iterative, incremental, agile or hybrid approach for a project.",
          "title": "Choosing the development approach",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "About half of PMP questions are set in predictive projects and half in agile or hybrid ones. You need to recognise which **development approach** fits a situation, and to **tailor** processes to the project instead of applying everything by the book." },
            { "type": "table", "headers": ["Approach", "Best when", "Typical signs"], "rows": [
              ["Predictive (waterfall)", "Requirements are clear and stable; change is costly", "Detailed upfront plan, baselines, phase gates"],
              ["Iterative", "The solution needs to be refined through feedback", "Prototypes and repeated cycles before final delivery"],
              ["Incremental", "Users benefit from parts delivered early", "Usable pieces released in sequence"],
              ["Agile", "High uncertainty, fast feedback needed", "Short iterations or flow, backlog, frequent delivery"],
              ["Hybrid", "Some parts are stable, others uncertain", "Predictive hardware or contracts with agile software, for example"]
            ] },
            { "type": "ul", "items": [
              "**Scrum**: sprints of up to one month; roles product owner, Scrum Master, developers; events sprint planning, daily scrum, sprint review, retrospective.",
              "**Kanban**: continuous flow, visual board, **WIP limits**, focus on cycle time.",
              "**XP**: engineering practices such as pair programming, test-driven development and continuous integration.",
              "Consider requirement stability, team experience, organisational culture, regulation and the cost of change."
            ] },
            { "type": "callout", "kind": "tip", "title": "Tailoring", "text": "Tailoring means choosing which processes, artifacts and ceremonies to use and how rigorously, based on the project's size, risk and environment. The exam favours **deliberate tailoring** over one-size-fits-all." },
            { "type": "scenario", "situation": "A hospital is building a new wing (fixed design, strict permits) and a patient app whose features are still being explored.", "question": "Which approach fits?", "answer": "A **hybrid** approach: predictive for the building work with its permits and contracts, agile for the app so features can evolve with user feedback." }
          ],
          "keyTerms": [
            { "term": "Hybrid approach", "def": "A combination of predictive and adaptive elements chosen to fit different parts of a project." },
            { "term": "Tailoring", "def": "Adapting the approach, processes and artifacts to suit the project and its environment." },
            { "term": "WIP limit", "def": "A cap on how many items can be in a workflow stage at once, used in Kanban to improve flow." }
          ],
          "examTips": [
            "High uncertainty or frequent change → adaptive; stable scope and high cost of change → predictive.",
            "Introducing agile to a team? Train and coach first, start small."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Process Task 13)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "The Scrum Guide", "url": "https://scrumguides.org/scrum-guide.html" },
            { "title": "PMI: Disciplined Agile", "url": "https://www.pmi.org/disciplined-agile" }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Integrate planning, set up governance and manage changes in predictive and adaptive settings.",
          "title": "Integration, governance and change control",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "**Integration** is the project manager's core job: making sure plans for scope, schedule, cost, quality, resources, risk and communications fit together. It starts with the **project charter**, which formally authorises the project and gives the PM authority to use resources." },
            { "type": "ul", "items": [
              "The **project management plan** combines the subsidiary plans and the scope, schedule and cost **baselines**.",
              "**Governance** sets who decides what: sponsor, steering committee, change control board (CCB), PMO, phase gates and escalation paths.",
              "The **change log** records every change request and its decision."
            ] },
            { "type": "ol", "items": [
              "Someone raises a change.",
              "The PM **analyses the impact** on scope, schedule, cost, quality and risk, and looks at options.",
              "Submit a formal **change request**.",
              "The **CCB** (or whoever has authority) approves or rejects it.",
              "If approved, **update the plans and baselines**, tell stakeholders and implement it."
            ] },
            { "type": "callout", "kind": "note", "title": "Change in agile", "text": "On an agile team, new requests go to the **product owner**, who adds them to the backlog and orders them by value. Change during the sprint is limited so the sprint goal stays intact; there is usually no CCB for backlog items within the agreed vision." },
            { "type": "scenario", "situation": "On a predictive project, a client manager asks a developer directly to add a reporting feature 'since it is small'.", "question": "What should the project manager do?", "answer": "Assess the impact of the request, then take it through **integrated change control** as a formal change request. Implementing it without approval is scope creep, and refusing outright ignores a possibly valid need." }
          ],
          "keyTerms": [
            { "term": "Project charter", "def": "The document that formally authorises a project and gives the project manager authority to apply resources." },
            { "term": "Change control board (CCB)", "def": "A formally chartered group that reviews, approves, defers or rejects project changes." },
            { "term": "Baseline", "def": "The approved version of the scope, schedule or cost plan, changed only through formal change control." }
          ],
          "examTips": [
            "Predictive: evaluate impact first, then change request, then CCB. Never just do it or just refuse.",
            "The sponsor issues the charter; the PM leads planning."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Tasks 9, 10, 14)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        },
        {
          "id": "2.1.3",
          "skill": "Deliver business value early through prioritisation, MVPs and incremental delivery, and manage issues.",
          "title": "Delivering value with urgency and managing issues",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "The ECO asks the PM to **execute with the urgency required to deliver business value**. That means delivering the most valuable work first, getting it into users' hands early, and handling issues before they derail progress." },
            { "type": "ul", "items": [
              "A **minimum viable product (MVP)** is the smallest release that lets you learn whether the product delivers value.",
              "**MoSCoW** sorts requirements into Must, Should, Could and Won't (this time).",
              "**Weighted shortest job first (WSJF)** divides cost of delay by job size to pick the next item.",
              "**Incremental delivery** produces benefits sooner and reduces risk through feedback."
            ] },
            { "type": "h", "text": "Issues versus risks" },
            { "type": "table", "headers": ["", "Risk", "Issue"], "rows": [
              ["What", "An uncertain future event", "Something that has happened and needs action"],
              ["Record", "Risk register", "Issue log"],
              ["Response", "Planned response, triggered if it occurs", "Assign an owner, act, track to closure"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "When a planned risk occurs, carry out the **planned response** from the risk register first. When an unplanned problem appears, create a **workaround** and log the issue." },
            { "type": "scenario", "situation": "A start-up must show investors a working ordering flow in eight weeks, but the full backlog would take six months.", "question": "What should the team do?", "answer": "Agree an **MVP** with the product owner: the smallest ordering flow that proves the value, ordered by value and risk. Deliver it in short increments and use investor feedback to plan what comes next." }
          ],
          "keyTerms": [
            { "term": "Minimum viable product (MVP)", "def": "The smallest version of a product that can be released to test a value hypothesis." },
            { "term": "MoSCoW", "def": "A prioritisation method: Must have, Should have, Could have, Won't have this time." },
            { "term": "Issue log", "def": "A project document where issues are recorded with owners, due dates and status." }
          ],
          "examTips": [
            "Highest business value first, unless a risky item must be tackled early to reduce uncertainty.",
            "Risk has happened → it is now an issue; follow the planned response."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Tasks 1 and 15)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "Manifesto for Agile Software Development: principles", "url": "https://agilemanifesto.org/principles.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Plan and manage scope, schedule, budget and resources",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Collect requirements and manage scope with a WBS or a product backlog, acceptance criteria and a definition of done.",
          "title": "Planning and managing scope",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Scope management makes sure the project does **all the work required, and only that work**. Predictive projects define scope upfront; agile projects keep a prioritised backlog that evolves, while the product vision stays stable." },
            { "type": "table", "headers": ["Predictive", "Agile"], "rows": [
              ["Requirements documentation and traceability matrix", "Product backlog of user stories"],
              ["Scope statement: deliverables, exclusions, acceptance criteria", "Product vision and roadmap"],
              ["WBS and WBS dictionary down to work packages", "Epics split into stories during backlog refinement"],
              ["Scope baseline = scope statement + WBS + WBS dictionary", "Definition of done and acceptance criteria per story"]
            ] },
            { "type": "ul", "items": [
              "**Validate scope**: the customer formally accepts completed deliverables. **Control quality** comes before it and checks correctness internally.",
              "**Scope creep**: uncontrolled additions without change control. **Gold plating**: the team adds extras nobody asked for. Both are wrong.",
              "The **requirements traceability matrix** links each requirement to its business need and to deliverables and tests.",
              "A user story often follows 'As a ... I want ... so that ...' with acceptance criteria."
            ] },
            { "type": "callout", "kind": "warning", "title": "Gold plating", "text": "Delivering extra features 'to delight the customer' without a request is gold plating. It adds cost and risk; the right answer is to deliver what was agreed and raise ideas through the product owner or change control." },
            { "type": "scenario", "situation": "At the sprint review, the product owner rejects a story because it does not meet one acceptance criterion, though the developers say it is 'basically done'.", "question": "What happens to the story?", "answer": "It is **not done**. It goes back to the product backlog, and the product owner orders it for a future sprint. Partly done work is not counted toward velocity." }
          ],
          "keyTerms": [
            { "term": "Work breakdown structure (WBS)", "def": "A hierarchical breakdown of the total scope of work into deliverables and work packages." },
            { "term": "Definition of done (DoD)", "def": "A team's checklist of criteria a product increment must meet to be considered complete." },
            { "term": "Requirements traceability matrix", "def": "A grid linking requirements from their origin to the deliverables that satisfy them." },
            { "term": "Gold plating", "def": "Adding features or quality beyond what was requested." }
          ],
          "examTips": [
            "Validate scope = customer acceptance; control quality = correctness check before that.",
            "The product owner owns the backlog order; the developers own the sprint plan."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 8)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "The Scrum Guide (Product Backlog, Definition of Done)", "url": "https://scrumguides.org/scrum-guide.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Build and manage a schedule using the critical path, float and compression, or release planning and velocity.",
          "title": "Planning and managing the schedule",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Predictive schedules come from sequencing activities and estimating their durations; the **critical path** is the longest path through the network and sets the earliest finish date. Agile schedules use **timeboxes**, release plans and the team's **velocity** to forecast." },
            { "type": "table", "headers": ["Dependency", "Meaning"], "rows": [
              ["Finish-to-start (FS)", "B starts after A finishes (the most common)"],
              ["Start-to-start (SS)", "B starts after A starts"],
              ["Finish-to-finish (FF)", "B finishes after A finishes"],
              ["Start-to-finish (SF)", "B finishes after A starts (rare)"]
            ] },
            { "type": "ul", "items": [
              "**Total float** = late start − early start. Critical-path activities usually have zero float.",
              "**Lead** lets a successor start early; **lag** adds waiting time.",
              "**Crashing** adds resources to critical activities (more cost). **Fast tracking** runs activities in parallel (more risk and rework).",
              "Agile forecast: remaining story points ÷ average velocity = iterations left. Burndown charts show work remaining; burnup charts show work completed against total scope."
            ] },
            { "type": "callout", "kind": "tip", "title": "Worked example", "text": "Paths: A–B–D = 4+6+5 = **15 days**; A–C–D = 4+3+5 = 12 days. The critical path is A–B–D (15 days). Activity C has 15 − 12 = **3 days of float**." },
            { "type": "scenario", "situation": "A predictive project is two weeks behind. The sponsor will not add budget, but some design and build activities could overlap.", "question": "Which compression technique fits?", "answer": "**Fast tracking**, overlapping activities on the critical path, because it needs no extra cost. Note the added risk of rework and update the risk register." }
          ],
          "keyTerms": [
            { "term": "Critical path", "def": "The longest sequence of activities in a schedule network, which determines the shortest possible duration." },
            { "term": "Total float", "def": "How long an activity can be delayed without delaying the project finish date." },
            { "term": "Crashing", "def": "Shortening the schedule by adding resources, at extra cost." },
            { "term": "Fast tracking", "def": "Shortening the schedule by doing activities in parallel that were planned in sequence." }
          ],
          "examTips": [
            "Compress only critical-path activities; shortening non-critical work saves no time.",
            "No extra money → fast track; no extra risk allowed → crash."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 6)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        },
        {
          "id": "2.2.3",
          "skill": "Estimate and control cost and resources, and measure performance with earned value.",
          "title": "Budget, resources and earned value",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "The budget is built bottom-up from estimates, plus reserves. **Earned value management (EVM)** compares the work planned, the work done and the money spent to show whether the project is on schedule and on budget." },
            { "type": "table", "headers": ["Estimating technique", "How"], "rows": [
              ["Analogous", "Use a similar past project; quick but less accurate"],
              ["Parametric", "Unit rate × quantity (for example, cost per square metre)"],
              ["Three-point (PERT)", "(Optimistic + 4 × Most likely + Pessimistic) ÷ 6"],
              ["Bottom-up", "Estimate each work package and add up; most accurate"],
              ["Relative (story points)", "Agile teams size work relative to other stories, often with planning poker"]
            ] },
            { "type": "table", "headers": ["Formula", "Meaning"], "rows": [
              ["CV = EV − AC", "Negative = over budget"],
              ["SV = EV − PV", "Negative = behind schedule"],
              ["CPI = EV ÷ AC", "Below 1 = over budget"],
              ["SPI = EV ÷ PV", "Below 1 = behind schedule"],
              ["EAC = BAC ÷ CPI", "Forecast total cost if current cost performance continues"],
              ["ETC = EAC − AC; VAC = BAC − EAC", "Cost to finish; expected overrun or underrun"],
              ["TCPI = (BAC − EV) ÷ (BAC − AC)", "Cost efficiency needed on remaining work to meet BAC"]
            ] },
            { "type": "ul", "items": [
              "**Contingency reserve** covers identified risks and is part of the cost baseline; the PM can use it. **Management reserve** covers unknown unknowns and needs management approval.",
              "**Resource levelling** changes dates to fix over-allocation (it can lengthen the critical path); **resource smoothing** uses float only."
            ] },
            { "type": "scenario", "situation": "BAC = $200,000. At month four, PV = $100,000, EV = $80,000, AC = $100,000.", "question": "How is the project doing and what is the EAC?", "answer": "CPI = 80/100 = 0.8 and SPI = 80/100 = 0.8: over budget and behind schedule. EAC = 200,000 ÷ 0.8 = **$250,000**." }
          ],
          "keyTerms": [
            { "term": "Earned value (EV)", "def": "The budgeted value of the work actually completed." },
            { "term": "Cost performance index (CPI)", "def": "EV divided by AC; a measure of cost efficiency." },
            { "term": "Management reserve", "def": "Budget held outside the cost baseline for unforeseen work; using it needs management approval." },
            { "term": "Resource levelling", "def": "Adjusting start and finish dates to balance resource demand with supply." }
          ],
          "examTips": [
            "In EVM, EV comes first in every variance and index formula.",
            "Identified risk → contingency reserve; unknown → management reserve."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 5)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Manage quality, risk, procurement and communications",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Plan, manage and control quality, and improve processes continuously.",
          "title": "Managing quality",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Quality means meeting requirements and being **fit for use**. The PMP view: **prevention is better than inspection**, quality is everyone's job, and processes improve continuously." },
            { "type": "table", "headers": ["Process", "Focus"], "rows": [
              ["Plan quality management", "Set standards, metrics and how quality will be checked"],
              ["Manage quality (quality assurance)", "Are we following good processes? Audits, process improvement"],
              ["Control quality", "Is the deliverable correct? Inspection, testing, measurement"]
            ] },
            { "type": "ul", "items": [
              "**Cost of quality**: cost of conformance (prevention, appraisal) versus cost of nonconformance (internal and external failure). Prevention is usually cheapest.",
              "**Tools**: cause-and-effect (fishbone) diagram, Pareto chart (80/20), control chart (rule of seven, control limits), check sheets, histograms, scatter diagrams.",
              "In agile, quality is built in: definition of done, test automation, continuous integration, and **retrospectives** for process improvement."
            ] },
            { "type": "callout", "kind": "note", "title": "Control charts", "text": "A point outside the control limits, or **seven consecutive points on one side of the mean**, signals the process is out of control and needs investigation, even if the points are within specification." },
            { "type": "scenario", "situation": "Customers report the same three defects again and again after each release.", "question": "What should the project manager do?", "answer": "Analyse the **root cause** (for example with a fishbone diagram) and fix the process that produces the defects, such as adding automated tests to the definition of done. More final inspection alone treats only the symptom." }
          ],
          "keyTerms": [
            { "term": "Cost of quality", "def": "All costs of preventing defects, checking for them, and dealing with failures." },
            { "term": "Pareto chart", "def": "A bar chart ordered by frequency that shows which few causes create most problems." },
            { "term": "Control chart", "def": "A chart showing whether a process is stable, with upper and lower control limits." }
          ],
          "examTips": [
            "Repeated defects → root cause analysis and process change.",
            "Manage quality = process; control quality = product."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 7)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        },
        {
          "id": "2.3.2",
          "skill": "Identify, analyse and respond to threats and opportunities, and monitor risks across approaches.",
          "title": "Managing risks",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "A **risk** is an uncertain event that, if it occurs, affects at least one project objective. Risks can be **threats** (negative) or **opportunities** (positive). Risk management is continuous: identify, analyse, plan responses, implement and monitor." },
            { "type": "ul", "items": [
              "**Risk register**: each risk with cause, probability, impact, owner, response, triggers.",
              "**Qualitative analysis**: probability and impact matrix to prioritise. **Quantitative analysis**: numbers, for example expected monetary value (EMV = probability × impact) or Monte Carlo simulation.",
              "A **risk owner** monitors the risk and carries out the response.",
              "**Residual risk** remains after a response; a **secondary risk** is caused by the response itself."
            ] },
            { "type": "table", "headers": ["Threat response", "Opportunity response"], "rows": [
              ["Avoid: remove the cause or change the plan", "Exploit: make sure it happens"],
              ["Transfer: shift to a third party (insurance, contract)", "Share: partner with someone better placed to capture it"],
              ["Mitigate: reduce probability or impact", "Enhance: increase probability or impact"],
              ["Accept: actively (reserve) or passively", "Accept: take it if it comes"],
              ["Escalate: beyond the PM's authority", "Escalate: beyond the PM's authority"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Agile risk", "text": "Agile teams lower risk through short iterations and frequent feedback. They may run a **spike** (a timeboxed investigation) for a technical unknown and keep a **risk-adjusted backlog** that orders risk-reducing work early." },
            { "type": "scenario", "situation": "A key supplier may go out of business. If it does, the project would lose six weeks. There is a 30% chance, and a six-week delay costs $50,000.", "question": "What is the EMV, and what response could the PM consider?", "answer": "EMV = 0.3 × −$50,000 = **−$15,000**. Responses could include mitigating by qualifying a second supplier, or transferring through contract terms. The response and owner go in the risk register." }
          ],
          "keyTerms": [
            { "term": "Risk register", "def": "The document recording identified risks, their analysis, owners and responses." },
            { "term": "Expected monetary value (EMV)", "def": "Probability multiplied by impact, summed across outcomes." },
            { "term": "Residual risk", "def": "The risk that remains after responses have been implemented." },
            { "term": "Spike", "def": "A timeboxed piece of research to reduce uncertainty about a story or technical approach." }
          ],
          "examTips": [
            "Risk outside the project's scope or the PM's authority → escalate to the right owner.",
            "Identified risk occurs → carry out the planned response."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 3)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        },
        {
          "id": "2.3.3",
          "skill": "Plan procurements, choose contract types, select sellers and manage and close contracts.",
          "title": "Planning and managing procurement",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Procurement covers buying products or services from outside the team. It starts with a **make-or-buy** analysis and continues through choosing a contract type, writing a statement of work, selecting sellers, managing performance and closing the contract." },
            { "type": "table", "headers": ["Contract type", "Risk mostly on", "Use when"], "rows": [
              ["Firm fixed price (FFP)", "Seller", "Scope is well defined"],
              ["Fixed price incentive fee (FPIF)", "Seller, shared above target", "Defined scope with incentive to beat targets"],
              ["Fixed price with economic price adjustment (FP-EPA)", "Shared", "Long contracts exposed to inflation or currency"],
              ["Cost plus fixed fee (CPFF)", "Buyer", "Scope uncertain; seller gets a fixed fee"],
              ["Cost plus incentive fee (CPIF)", "Buyer, shared", "Uncertain scope with a cost-saving incentive"],
              ["Cost plus award fee (CPAF)", "Buyer", "Award based on subjective performance criteria"],
              ["Time and materials (T&M)", "Buyer", "Small or urgent work, staff augmentation"]
            ] },
            { "type": "ul", "items": [
              "Bid documents: **RFI** (information), **RFQ** (price), **RFP** (proposal for complex needs).",
              "Use weighted **source selection criteria**, not price alone, for complex work.",
              "Contract changes follow the **contract change control** process; disputes are **claims**, settled preferably by negotiation.",
              "Agile contracts may use fixed-price increments, capped T&M, or 'money for nothing, change for free' clauses."
            ] },
            { "type": "callout", "kind": "warning", "title": "The contract rules", "text": "Only the authorised procurement person (often the contract administrator) can change a contract. If a seller is not meeting terms, review the contract and follow its process before anything else." },
            { "type": "scenario", "situation": "A CPIF contract has target cost $100,000, target fee $10,000 and a 70/30 buyer/seller share. Actual cost is $90,000.", "question": "What is the total payment?", "answer": "Savings = $10,000; seller gets 30% = $3,000 extra fee. Fee = $13,000; total = $90,000 + $13,000 = **$103,000**." }
          ],
          "keyTerms": [
            { "term": "Make-or-buy analysis", "def": "Deciding whether work should be done in-house or bought from an outside seller." },
            { "term": "Statement of work (SOW)", "def": "A description of the products, services or results to be delivered by a seller." },
            { "term": "Firm fixed price (FFP)", "def": "A contract where the price is set and the seller bears the cost risk." },
            { "term": "Claim", "def": "A request or demand by one party under the contract, often a disputed change." }
          ],
          "examTips": [
            "Clear scope → fixed price; unclear scope → cost-reimbursable or T&M.",
            "Seller problem → check the contract terms first."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Task 11)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
            { "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok" }
          ]
        },
        {
          "id": "2.3.4",
          "skill": "Plan and manage communications and keep project artifacts current and under configuration control.",
          "title": "Managing communications and project artifacts",
          "minutes": 13,
          "content": [
            { "type": "p", "text": "Project managers spend most of their time communicating. The **communications management plan** says who needs what information, when, in what format and from whom. Good communication is tailored to the audience." },
            { "type": "table", "headers": ["Method", "Examples", "Best for"], "rows": [
              ["Interactive", "Meetings, calls, video", "Urgent, sensitive or complex topics; building understanding"],
              ["Push", "Emails, memos, reports", "Information that must reach specific people"],
              ["Pull", "Wiki, portal, dashboards", "Large audiences who look up information when needed"]
            ] },
            { "type": "ul", "items": [
              "**Communication channels** = n(n − 1) ÷ 2. Going from 10 to 15 people raises channels from 45 to 105.",
              "**Information radiators** (task boards, burndown charts) make progress visible without reports.",
              "**Project artifacts** (plans, registers, logs, designs, backlogs) must be kept current and accessible.",
              "**Configuration management** and version control make sure everyone works from the right version."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "If a stakeholder complains they are not getting the information they need, check and update the **communications management plan**, then follow it." },
            { "type": "scenario", "situation": "A vendor delivered against an old version of a design document because two versions were circulating by email.", "question": "What should the PM put in place?", "answer": "**Configuration management**: a single controlled repository with version control and a clear approval status for each artifact, defined in the plan, so all parties use the current approved version." }
          ],
          "keyTerms": [
            { "term": "Communications management plan", "def": "The plan describing how, when and by whom project information will be shared." },
            { "term": "Communication channels", "def": "The number of potential communication paths: n(n − 1) ÷ 2." },
            { "term": "Configuration management", "def": "Controlling versions and changes to product and project artifacts." }
          ],
          "examTips": [
            "New stakeholders add channels: recompute with n(n − 1) ÷ 2 and subtract the old value if asked how many more.",
            "Sensitive or complex message → interactive, face to face where possible."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Tasks 2 and 12)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        }
      ]
    },
    {
      "id": "2.4",
      "title": "Transfer knowledge and close the project or phase",
      "lessons": [
        {
          "id": "2.4.1",
          "skill": "Capture and transfer knowledge, transition deliverables and close a project, phase or contract.",
          "title": "Knowledge transfer, closure and transitions",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Knowledge must flow during the project, not only at the end. At closure, deliverables are handed over, contracts are closed, resources released and lessons archived so the organisation can benefit." },
            { "type": "ul", "items": [
              "**Explicit knowledge** can be written down (procedures, data). **Tacit knowledge** lives in people's heads and transfers through pairing, workshops, storytelling and communities of practice.",
              "Update the **lessons learned register** throughout the project, not just at the end. Agile teams do this in every retrospective.",
              "Plan the **transition to operations**: training, documentation, support handover and acceptance criteria for operations."
            ] },
            { "type": "ol", "items": [
              "Confirm all work is done and the customer has formally **accepted** deliverables.",
              "**Close procurements**: verify deliverables, settle claims, make final payments, and close contracts.",
              "Transfer the product, service or result to operations or the customer.",
              "Finalise the lessons learned and archive project records.",
              "Write the final report and **release resources**; celebrate the team."
            ] },
            { "type": "callout", "kind": "note", "title": "Early termination", "text": "If a project is cancelled, it still goes through **closure**: document why, record what was completed, close contracts and capture lessons learned." },
            { "type": "scenario", "situation": "The customer has accepted the final deliverable. The team is eager to move to the next project.", "question": "What should the project manager do before releasing the team?", "answer": "Complete closure: finish and archive the lessons learned with the team, close remaining contracts, confirm the handover to operations, and then release resources." }
          ],
          "keyTerms": [
            { "term": "Lessons learned register", "def": "A document recording knowledge gained during the project for current and future use." },
            { "term": "Tacit knowledge", "def": "Personal knowledge, such as experience and insight, that is hard to write down." },
            { "term": "Transition", "def": "Handing a deliverable over to operations or the customer with the support they need." }
          ],
          "examTips": [
            "Customer acceptance comes before closing; lessons learned come before releasing the team.",
            "Cancelled projects are still formally closed."
          ],
          "sources": [
            { "title": "PMI: PMP Examination Content Outline (Tasks 16 and 17)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A company will build a new mobile banking feature. Users' needs are unclear and the market changes quickly. Which approach fits best?",
      "options": ["Predictive with a detailed upfront plan", "Waterfall with strict phase gates", "An adaptive (agile) approach with short iterations and frequent feedback", "No formal approach so the team stays flexible"],
      "answer": [2],
      "explanation": "High uncertainty and fast-changing needs call for an adaptive approach that delivers and learns in short cycles. A predictive plan would lock in requirements that are likely to change."
    },
    {
      "id": "d2-q2", "skill": "2.1.2", "type": "single", "difficulty": "medium",
      "question": "On a predictive project, a customer representative asks a team member to add a new field to a form. The team member says it will take only an hour. What should the project manager do?",
      "options": ["Let the team member add it to keep the customer happy", "Analyse the impact and take the request through the change control process", "Refuse the request because the scope is baselined", "Add it and record it in the lessons learned"],
      "answer": [1],
      "explanation": "Even small changes go through integrated change control after an impact assessment. Doing it informally is scope creep, while refusing outright ignores a request that may be valid."
    },
    {
      "id": "d2-q3", "skill": "2.1.3", "type": "single", "difficulty": "medium",
      "question": "A risk identified in planning, the late delivery of a component, has now occurred. The risk register lists a response. What should the project manager do first?",
      "options": ["Implement the planned response from the risk register", "Hold a meeting to identify new risks", "Submit a change request to extend the schedule", "Notify the sponsor and wait for direction"],
      "answer": [0],
      "explanation": "When an identified risk occurs, the planned response is carried out first and the issue is logged. Re-planning or waiting for the sponsor wastes the preparation already done."
    },
    {
      "id": "d2-q4", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "A developer adds an animated dashboard that no one asked for, believing the client will love it. What is this, and how should the project manager respond?",
      "options": ["Value engineering; praise the developer", "Progressive elaboration; update the WBS", "Scope validation; ask the client to accept it", "Gold plating; explain it adds cost and risk, and route ideas through the product owner or change control"],
      "answer": [3],
      "explanation": "Adding unrequested features is gold plating. It uses time and money that were not approved and may add defects; good ideas should be proposed through the right channel."
    },
    {
      "id": "d2-q5", "skill": "2.2.1", "type": "single", "difficulty": "easy",
      "question": "What is the main difference between validating scope and controlling quality?",
      "options": ["Validate scope is done by the team; control quality by the customer", "Validate scope is formal acceptance by the customer; control quality checks the correctness of deliverables first", "They are the same process with different names", "Control quality happens only at the end of the project"],
      "answer": [1],
      "explanation": "Control quality checks that deliverables meet requirements, usually before the customer sees them; validate scope is the customer's formal acceptance. The first option reverses the roles."
    },
    {
      "id": "d2-q6", "skill": "2.2.2", "type": "single", "difficulty": "hard",
      "question": "Activities: A (3 days, start), B (5 days, after A), C (2 days, after A), D (4 days, after B and C). What is the float of activity C?",
      "options": ["0 days", "2 days", "3 days", "5 days"],
      "answer": [2],
      "explanation": "Path A-B-D = 12 days and is critical; path A-C-D = 9 days. C can slip 12 - 9 = 3 days without delaying the finish. Two days is C's duration, not its float."
    },
    {
      "id": "d2-q7", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "A project is behind schedule. The sponsor has added budget but will not accept higher risk of rework. Which technique should the project manager use?",
      "options": ["Fast tracking", "Resource smoothing", "Reducing scope without approval", "Crashing critical-path activities"],
      "answer": [3],
      "explanation": "Crashing adds resources to critical activities, costing money but not adding much rework risk. Fast tracking overlaps activities and increases the risk of rework, which the sponsor ruled out."
    },
    {
      "id": "d2-q8", "skill": "2.2.3", "type": "single", "difficulty": "medium",
      "question": "BAC is $500,000. EV is $200,000, AC is $250,000 and PV is $220,000. What is the estimate at completion if current cost performance continues?",
      "options": ["$625,000", "$550,000", "$400,000", "$450,000"],
      "answer": [0],
      "explanation": "CPI = 200,000 / 250,000 = 0.8, so EAC = 500,000 / 0.8 = $625,000. $550,000 would be BAC plus the current cost variance, which assumes the overrun will not continue."
    },
    {
      "id": "d2-q9", "skill": "2.2.3", "type": "multi", "difficulty": "medium",
      "question": "A project has CPI 1.1 and SPI 0.85. Which statements are true? (Choose two.)",
      "options": ["The project is under budget", "The project is behind schedule", "The project is over budget", "The project is ahead of schedule", "The TCPI must be above 1"],
      "answer": [0, 1],
      "explanation": "CPI above 1 means more value earned per dollar spent (under budget); SPI below 1 means less work done than planned (behind schedule). With CPI above 1, the TCPI to meet BAC is below 1, not above."
    },
    {
      "id": "d2-q10", "skill": "2.3.1", "type": "single", "difficulty": "medium",
      "question": "A control chart shows the last eight measurements all above the mean but inside the control limits. What should the project manager conclude?",
      "options": ["The process is in control because no point is outside the limits", "The process may be out of control and should be investigated", "The specification limits must be changed", "The control limits are too narrow"],
      "answer": [1],
      "explanation": "Seven or more consecutive points on one side of the mean indicates a non-random pattern, so the process should be investigated. Staying inside the limits is not enough when such a run appears."
    },
    {
      "id": "d2-q11", "skill": "2.3.2", "type": "single", "difficulty": "medium",
      "question": "A team learns that a new government agency, outside the project's authority, may change import rules that would affect several company projects. What should the project manager do?",
      "options": ["Accept the risk passively", "Mitigate the risk by redesigning the product", "Escalate the risk to the appropriate level in the organisation", "Remove the risk from the register because it is outside the project"],
      "answer": [2],
      "explanation": "Risks beyond the project's scope or the PM's authority are escalated to the right owner, such as the programme or portfolio. Deleting it loses visibility, and redesigning the product alone is beyond the project's remit."
    },
    {
      "id": "d2-q12", "skill": "2.3.2", "type": "multi", "difficulty": "hard",
      "question": "Which of these are responses to positive risks (opportunities)? (Choose two.)",
      "options": ["Transfer", "Exploit", "Mitigate", "Share", "Avoid"],
      "answer": [1, 3],
      "explanation": "Exploit and share are opportunity responses, as are enhance, accept and escalate. Transfer, mitigate and avoid are threat responses; transfer is tempting because it sounds like share, but it moves a threat to a third party."
    },
    {
      "id": "d2-q13", "skill": "2.3.3", "type": "single", "difficulty": "medium",
      "question": "The buyer must purchase a custom component whose design is still uncertain and wants the seller to keep costs down. Which contract type fits best?",
      "options": ["Firm fixed price", "Cost plus incentive fee", "Time and materials with no cap", "Purchase order"],
      "answer": [1],
      "explanation": "With uncertain scope a cost-reimbursable contract is suitable, and the incentive fee rewards the seller for controlling cost. A firm fixed price would push too much risk onto the seller and lead to high bids or claims."
    },
    {
      "id": "d2-q14", "skill": "2.3.4", "type": "single", "difficulty": "easy",
      "question": "A team grows from 8 to 12 members. How many more communication channels are there?",
      "options": ["4", "38", "66", "28"],
      "answer": [1],
      "explanation": "Channels = n(n - 1) / 2: 12 x 11 / 2 = 66 and 8 x 7 / 2 = 28, so there are 38 more. 66 is the new total, not the increase."
    },
    {
      "id": "d2-q15", "skill": "2.4.1", "type": "multi", "difficulty": "medium",
      "question": "The customer has formally accepted the last deliverable of a predictive project. Which actions should the project manager complete before releasing the team? (Choose two.)",
      "options": ["Finalise the lessons learned with the team", "Start the next project's planning", "Close remaining contracts and settle any open claims", "Delete project records to save storage", "Reopen the scope to add improvements"],
      "answer": [0, 2],
      "explanation": "Closure includes completing lessons learned and closing procurements before resources are released. Records must be archived, not deleted, and reopening scope would restart work rather than close it."
    }
  ]
};
