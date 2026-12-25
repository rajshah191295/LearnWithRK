/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "PMP",
  "name": "Project Management Professional (PMP)",
  "level": "Professional",
  "status": "Based on the PMP Examination Content Outline (ECO) of January 2021 (checked 2026-12)",
  "questions": "180 questions (175 scored, 5 unscored pretest questions). Item types include multiple choice, multiple response, matching, hotspot and limited fill-in-the-blank. About half the questions use predictive approaches and half agile or hybrid.",
  "duration": "230 minutes",
  "durationNote": "Two optional 10-minute breaks: after question 60 and after question 120. Once you start a break you cannot go back to the earlier section.",
  "scoring": "Pass/fail. PMI does not publish a pass mark; your report shows a rating (Above Target, Target, Below Target, Needs Improvement) overall and for each domain. The 700 used on this site is only an estimate for practice.",
  "passingScore": 700,
  "price": "Depends on PMI membership and region (members pay less). Check the official page for current prices.",
  "languages": "English, with language aids and translated versions in many languages. Check the official page for the current list.",
  "delivery": "Pearson VUE test centre or online proctored exam.",
  "validity": "3 years. Earn 60 professional development units (PDUs) in each 3-year cycle to renew.",
  "retake": "Up to three attempts within the one-year eligibility period; after three failed attempts, wait one year before reapplying. Retakes cost less than the first attempt.",
  "officialUrl": "https://www.pmi.org/certifications/project-management-pmp",
  "domains": [
    { "n": 1, "title": "People", "weight": 42 },
    { "n": 2, "title": "Process", "weight": 50 },
    { "n": 3, "title": "Business Environment", "weight": 8 }
  ],
  "audience": "Experienced project managers who lead and direct projects. Eligibility (all experience within the last eight years, plus 35 contact hours of project management education or an active CAPM): a four-year degree and 36 months of project management experience; or a secondary diploma (high school or associate's degree) and 60 months; or a bachelor's or postgraduate degree from a GAC-accredited programme and 24 months.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, endorsed by or sponsored by the Project Management Institute (PMI). PMI, PMP, CAPM and PMBOK are registered marks of Project Management Institute, Inc.",
    "This course follows the PMP Examination Content Outline of January 2021: People 42%, Process 50%, Business Environment 8%. PMI has announced an updated outline for 2026 that changes the weights and tasks. Check pmi.org (https://www.pmi.org/certifications/project-management-pmp) to see which outline applies on your exam date.",
    "Question count, time, breaks, eligibility and the retake rule come from PMI's published exam outline. Prices, languages and item types change from time to time: confirm them on pmi.org before booking.",
    "All lessons, scenarios and questions here are our own writing. They do not reproduce the PMBOK Guide, PMI sample questions or any prep book.",
    "Practice exams have 60 questions in 77 minutes, the same pace as the real exam (about 1.3 minutes per question)."
  ],
  "sources": [
    { "title": "PMI: Project Management Professional (PMP) certification", "url": "https://www.pmi.org/certifications/project-management-pmp" },
    { "title": "PMI: PMP Examination Content Outline (January 2021)", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf" },
    { "title": "PMI: PMP Certification Handbook", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-handbook.pdf" },
    { "title": "PMI Code of Ethics and Professional Conduct", "url": "https://www.pmi.org/about/ethics/code" }
  ],
  "examsIntro": "Two timed practice exams of 60 original situational questions each, in 77 minutes (the real exam's pace). Each follows the 2021 ECO weights: 25 People, 30 Process and 5 Business Environment questions, with about half set in predictive projects and half in agile or hybrid ones. Exam 2 is harder. PMI does not publish a pass mark, so the scaled score here is only an estimate; aim for 75–80% or more on both before booking.",
  "servicesTitle": "Key processes and artifacts cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Start · People: leading the team (42%)", hours: "5–6 h", items: [
    { id: "r1a", t: "Read the exam facts, check your eligibility and plan a target date about 7 weeks out", link: "#reference" },
    { id: "r1b", t: "Task 1.1 lessons: leadership, team building and empowerment", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1c", t: "Task 1.2 lessons: conflict, stakeholders, negotiation and ethics", link: "#learn-d1", auto: "task:1.2" }] },
  { n: 2, label: "Week", title: "People: performance and development", hours: "4–5 h", items: [
    { id: "r2a", t: "Task 1.3 lessons: performance, impediments, virtual teams and emotional intelligence", link: "#learn-d1", auto: "task:1.3" },
    { id: "r2b", t: "Score 80%+ on the People quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 3, label: "Week", title: "Process: approach, value, scope and schedule (50%)", hours: "6–7 h", items: [
    { id: "r3a", t: "Task 2.1 lessons: development approach, integration, change control and value", link: "#learn-d2", auto: "task:2.1" },
    { id: "r3b", t: "Task 2.2 lessons: scope, schedule, budget and earned value", link: "#learn-d2", auto: "task:2.2" },
    { id: "r3c", t: "Practise the earned value, critical path and channel formulas until they are quick", link: "#reference" }] },
  { n: 4, label: "Week", title: "Process: quality, risk, procurement, communications, closure", hours: "6–7 h", items: [
    { id: "r4a", t: "Task 2.3 lessons: quality, risk, procurement and communications", link: "#learn-d2", auto: "task:2.3" },
    { id: "r4b", t: "Task 2.4 lesson: knowledge transfer and closure", link: "#learn-d2", auto: "task:2.4" },
    { id: "r4c", t: "Score 80%+ on the Process quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 5, label: "Week", title: "Business Environment (8%) and Practice Exam 1", hours: "5–6 h", items: [
    { id: "r5a", t: "Tasks 3.1 and 3.2 lessons: compliance, value, external and organisational change", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r5b", t: "Score 80%+ on the Business Environment quiz", link: "#quiz-d3", auto: "quiz:d3" },
    { id: "r5c", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" }] },
  { n: 6, label: "Week", title: "Weak skills", hours: "4–5 h", items: [
    { id: "r6a", t: "Review every wrong answer and reread its lesson", link: "#exams" },
    { id: "r6b", t: "Take a weak-skills quiz", link: "#weak", auto: "quizany:weak" },
    { id: "r6c", t: "Run all flashcards once", link: "#flashcards" }] },
  { n: 7, label: "Week", title: "Practice Exam 2 and final review", hours: "5 h", items: [
    { id: "r7a", t: "Sit Practice Exam 2 (timed, no notes)", link: "#exams", auto: "exam:exam2" },
    { id: "r7b", t: "Score 75%+ on both practice exams", link: "#exams", auto: "examall:exam1,exam2" },
    { id: "r7c", t: "Reread the cheat sheet and glossary", link: "#reference" },
    { id: "r7d", t: "Check which exam outline applies on pmi.org, then confirm your booking and ID", link: "#reference" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "PMI: PMP certification page", "url": "https://www.pmi.org/certifications/project-management-pmp", "why": "Eligibility, fees, application, booking and the latest exam news." },
  { "category": "Official exam", "title": "PMP Examination Content Outline", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-exam-outline.pdf", "why": "The official domains, tasks and enablers the exam is built from." },
  { "category": "Official exam", "title": "PMP Certification Handbook", "url": "https://www.pmi.org/-/media/pmi/documents/public/pdf/certifications/project-management-professional-handbook.pdf", "why": "Application, audit, scheduling, exam-day rules and renewal." },
  { "category": "Standards", "title": "PMI: PMBOK Guide and standards", "url": "https://www.pmi.org/standards/pmbok", "why": "PMI's standard for project management and the principles behind the exam." },
  { "category": "Standards", "title": "PMI Code of Ethics and Professional Conduct", "url": "https://www.pmi.org/about/ethics/code", "why": "The values (responsibility, respect, fairness, honesty) behind ethics questions." },
  { "category": "Agile", "title": "PMI: Disciplined Agile", "url": "https://www.pmi.org/disciplined-agile", "why": "PMI's toolkit for choosing and tailoring agile and hybrid ways of working." },
  { "category": "Agile", "title": "The Scrum Guide", "url": "https://scrumguides.org/scrum-guide.html", "why": "The official definition of Scrum's roles, events and artifacts." },
  { "category": "Agile", "title": "Manifesto for Agile Software Development", "url": "https://agilemanifesto.org/", "why": "The four values and twelve principles behind agile answers." },
  { "category": "Renewal", "title": "PMI: Maintain your certification", "url": "https://www.pmi.org/certifications/certification-resources/maintain", "why": "How to earn and report PDUs for renewal." }
];
window.COURSE_DATA.services = [
  { "name": "Project charter", "what": "Formally authorises the project and names the project manager.", "businessUse": "Start a project with clear purpose, high-level scope and authority.", "pricing": "Issued by the sponsor.", "chooseWhen": "At the very start of every project or phase.", "examAngle": "No charter → no authority. The sponsor signs; the PM may help write it.", "sources": [] },
  { "name": "Project management plan and baselines", "what": "The integrated plan, with scope, schedule and cost baselines.", "businessUse": "Agree how the project will be run, monitored and closed.", "pricing": "Owned by the PM.", "chooseWhen": "Predictive and hybrid projects.", "examAngle": "Baselines change only through approved change requests.", "sources": [] },
  { "name": "Integrated change control", "what": "Assess, approve or reject and track every change.", "businessUse": "Keep scope, schedule and cost under control.", "pricing": "CCB or sponsor decides.", "chooseWhen": "Any change to baselines in predictive work.", "examAngle": "Impact analysis → change request → CCB decision → update plans and inform.", "sources": [] },
  { "name": "Product backlog", "what": "The ordered list of everything the product might need.", "businessUse": "Deliver the most valuable work first and absorb change.", "pricing": "Owned by the product owner.", "chooseWhen": "Agile and hybrid projects.", "examAngle": "New requests go to the product owner, who orders the backlog.", "sources": [] },
  { "name": "WBS and WBS dictionary", "what": "Hierarchical breakdown of all deliverables into work packages.", "businessUse": "Define scope fully and estimate bottom-up.", "pricing": "Built with the team.", "chooseWhen": "Predictive scope planning.", "examAngle": "Scope baseline = scope statement + WBS + WBS dictionary.", "sources": [] },
  { "name": "Critical path method", "what": "Finds the longest path and float in the schedule network.", "businessUse": "Know which activities drive the end date.", "pricing": "Schedule tool or by hand.", "chooseWhen": "Predictive schedules.", "examAngle": "Compress only critical activities: crash (cost) or fast track (risk).", "sources": [] },
  { "name": "Earned value management", "what": "Compares PV, EV and AC to measure performance.", "businessUse": "Early warning of cost and schedule problems.", "pricing": "Needs a cost baseline.", "chooseWhen": "Predictive projects with a budget baseline.", "examAngle": "CPI = EV/AC, SPI = EV/PV, EAC = BAC/CPI, TCPI = (BAC−EV)/(BAC−AC).", "sources": [] },
  { "name": "Risk register", "what": "Risks with probability, impact, owner and response.", "businessUse": "Prepare for threats and capture opportunities.", "pricing": "Updated throughout.", "chooseWhen": "Every project.", "examAngle": "Risk occurs → planned response; outside authority → escalate.", "sources": [] },
  { "name": "Issue log", "what": "Current problems with owners and due dates.", "businessUse": "Track problems to resolution.", "pricing": "Owned by the PM.", "chooseWhen": "Whenever something has already gone wrong.", "examAngle": "Issue = happened; risk = may happen.", "sources": [] },
  { "name": "Stakeholder register and engagement matrix", "what": "Who the stakeholders are, and their current and desired engagement.", "businessUse": "Plan how to engage each stakeholder.", "pricing": "Updated throughout.", "chooseWhen": "From initiation onward.", "examAngle": "New stakeholder found → add to the register and engage.", "sources": [] },
  { "name": "Communications management plan", "what": "Who gets what information, when, how and from whom.", "businessUse": "Right information to the right people.", "pricing": "Owned by the PM.", "chooseWhen": "Every project.", "examAngle": "Stakeholder not informed → check and update the plan.", "sources": [] },
  { "name": "Team charter", "what": "Team values, working agreements and decision rules.", "businessUse": "Shared expectations and fewer conflicts.", "pricing": "Written by the team.", "chooseWhen": "New teams, or when working norms break down.", "examAngle": "Team conflict or unclear norms → revisit the team charter.", "sources": [] },
  { "name": "Lessons learned register", "what": "Knowledge gained during the project.", "businessUse": "Improve this and future projects.", "pricing": "Updated throughout.", "chooseWhen": "All the time; finalised at closure.", "examAngle": "Capture lessons continuously, not only at the end.", "sources": [] },
  { "name": "Retrospective", "what": "Team review of how it works, held each iteration.", "businessUse": "Continuous improvement.", "pricing": "Timeboxed team event.", "chooseWhen": "Agile and hybrid teams.", "examAngle": "Process problems → discuss in the retrospective and agree improvements.", "sources": [] },
  { "name": "Contract types", "what": "Fixed price, cost-reimbursable and time and materials.", "businessUse": "Share risk with sellers appropriately.", "pricing": "Chosen in procurement planning.", "chooseWhen": "Whenever work is bought.", "examAngle": "Clear scope → fixed price; unclear → cost-reimbursable or T&M.", "sources": [] },
  { "name": "Business case and benefits management plan", "what": "Why the project is worth doing and how benefits are measured.", "businessUse": "Keep the project tied to value.", "pricing": "Owned by the sponsor.", "chooseWhen": "Before and throughout the project.", "examAngle": "Business case no longer valid → raise it with the sponsor.", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "Project", "def": "A temporary endeavour to create a unique product, service or result.", "domain": 2 },
  { "term": "Servant leadership", "def": "Leading by serving the team: removing obstacles, coaching and shielding it.", "domain": 1 },
  { "term": "Team charter", "def": "The team's own agreement on values, working norms and decision rules.", "domain": 1 },
  { "term": "Ground rules", "def": "Expected behaviours agreed by the team.", "domain": 1 },
  { "term": "Tuckman ladder", "def": "Team development stages: forming, storming, norming, performing, adjourning.", "domain": 1 },
  { "term": "RACI chart", "def": "Matrix showing who is responsible, accountable, consulted and informed.", "domain": 1 },
  { "term": "Emotional intelligence", "def": "Recognising and managing your own emotions and those of others.", "domain": 1 },
  { "term": "BATNA", "def": "Best alternative to a negotiated agreement.", "domain": 1 },
  { "term": "Stakeholder register", "def": "List of stakeholders with their interests, influence and classification.", "domain": 1 },
  { "term": "Power/interest grid", "def": "Groups stakeholders by authority and level of concern.", "domain": 1 },
  { "term": "Impediment", "def": "Anything that blocks or slows the team.", "domain": 1 },
  { "term": "Virtual team", "def": "A team working mostly from different locations.", "domain": 1 },
  { "term": "Product owner", "def": "The person accountable for maximising product value and ordering the backlog.", "domain": 2 },
  { "term": "Scrum Master", "def": "The servant leader who helps a Scrum team work effectively.", "domain": 2 },
  { "term": "Hybrid approach", "def": "A mix of predictive and adaptive elements.", "domain": 2 },
  { "term": "Tailoring", "def": "Adapting the approach and processes to the project.", "domain": 2 },
  { "term": "Project charter", "def": "Document that authorises the project and the PM's authority.", "domain": 2 },
  { "term": "Change control board (CCB)", "def": "Group that approves or rejects changes.", "domain": 2 },
  { "term": "Baseline", "def": "Approved version of scope, schedule or cost, changed only by change control.", "domain": 2 },
  { "term": "Work breakdown structure (WBS)", "def": "Hierarchical breakdown of project scope into work packages.", "domain": 2 },
  { "term": "Definition of done", "def": "Criteria an increment must meet to be complete.", "domain": 2 },
  { "term": "Minimum viable product (MVP)", "def": "Smallest release that tests whether the product delivers value.", "domain": 2 },
  { "term": "Gold plating", "def": "Adding extras the customer did not ask for.", "domain": 2 },
  { "term": "Scope creep", "def": "Uncontrolled growth of scope without approval.", "domain": 2 },
  { "term": "Critical path", "def": "Longest path in the schedule; sets the minimum duration.", "domain": 2 },
  { "term": "Float (slack)", "def": "Time an activity can slip without delaying the project.", "domain": 2 },
  { "term": "Crashing", "def": "Adding resources to shorten the schedule, at extra cost.", "domain": 2 },
  { "term": "Fast tracking", "def": "Overlapping activities to shorten the schedule, with more risk.", "domain": 2 },
  { "term": "Velocity", "def": "Work a team completes per iteration, used for forecasting.", "domain": 2 },
  { "term": "Earned value (EV)", "def": "Budgeted value of work completed.", "domain": 2 },
  { "term": "Cost performance index (CPI)", "def": "EV ÷ AC; below 1 means over budget.", "domain": 2 },
  { "term": "Schedule performance index (SPI)", "def": "EV ÷ PV; below 1 means behind schedule.", "domain": 2 },
  { "term": "Estimate at completion (EAC)", "def": "Forecast total cost at the end of the project.", "domain": 2 },
  { "term": "Contingency reserve", "def": "Budget or time for identified risks, inside the baseline.", "domain": 2 },
  { "term": "Management reserve", "def": "Budget for unknown risks, outside the baseline, needing approval.", "domain": 2 },
  { "term": "Cost of quality", "def": "Costs of prevention, appraisal and failure.", "domain": 2 },
  { "term": "Risk register", "def": "Record of risks, owners and responses.", "domain": 2 },
  { "term": "Expected monetary value (EMV)", "def": "Probability × impact.", "domain": 2 },
  { "term": "Issue log", "def": "Record of current problems and their resolution.", "domain": 2 },
  { "term": "Firm fixed price (FFP)", "def": "Contract with a set price; seller carries cost risk.", "domain": 2 },
  { "term": "Statement of work (SOW)", "def": "Description of what a seller must deliver.", "domain": 2 },
  { "term": "Communication channels", "def": "n(n − 1) ÷ 2 possible paths between n people.", "domain": 2 },
  { "term": "Lessons learned register", "def": "Record of knowledge gained during the project.", "domain": 2 },
  { "term": "Compliance", "def": "Meeting applicable laws, regulations, standards and policies.", "domain": 3 },
  { "term": "Business case", "def": "Economic justification for the project.", "domain": 3 },
  { "term": "Benefits management plan", "def": "How and when benefits will be delivered and measured.", "domain": 3 },
  { "term": "Net present value (NPV)", "def": "Present value of benefits minus costs; higher is better.", "domain": 3 },
  { "term": "PESTLE", "def": "Political, economic, social, technological, legal and environmental factors.", "domain": 3 },
  { "term": "Organisational change management", "def": "Helping people adopt a new way of working.", "domain": 3 }
];
