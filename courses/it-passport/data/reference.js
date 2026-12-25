/* IT Passport: exam facts (checked 2026-12 against the IPA pages in examInfo.sources), roadmap, official resources, topics cheat sheet and glossary. Our own writing throughout (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.examInfo = {
 "code": "iパス (IP)",
 "name": "ITパスポート試験 · Information Technology Passport Examination (IPA)",
 "level": "Entry level: level 1 of Japan's national Information Technology Engineers Examinations (情報処理技術者試験), for every working person who uses IT, not only engineers.",
 "status": "Running year-round as CBT. IPA has announced a new exam system from fiscal 2027, so check whether the format or syllabus changes for you. (checked 2026-12)",
 "questions": "100 four-option multiple-choice questions (四肢択一, short-question format): about 35 strategy, 20 management and 45 technology. A few are unscored evaluation items; check the official page for the current number.",
 "duration": "120 minutes",
 "durationNote": "",
 "scoring": "Scored on a 0–1,000 scale using IRT (item response theory). To pass you need **600 or more overall** and **at least 300 in each of the three fields** (strategy, management, technology).",
 "passingScore": 600,
 "price": "7,500 yen including tax (as last published; check the official page before booking).",
 "languages": "Japanese only.",
 "delivery": "CBT (computer-based testing) at test centres across Japan, on dates you choose; your score is shown on screen right after the exam.",
 "validity": "A pass does not expire (it is a national examination pass, not a subscription credential).",
 "retake": "You may apply again after a sitting; booking rules and waiting periods are on the official site.",
 "officialUrl": "https://www3.jitec.ipa.go.jp/JitesCbt/",
 "domains": [
  {
   "n": 1,
   "title": "Strategy (ストラテジ系)",
   "weight": 35
  },
  {
   "n": 2,
   "title": "Management (マネジメント系)",
   "weight": 20
  },
  {
   "n": 3,
   "title": "Technology (テクノロジ系)",
   "weight": 45
  }
 ],
 "audience": "Students and working people in any job who want a certified foundation in IT, business and security: new employees, sales and office staff, and those starting an IT career before the Fundamental Information Technology Engineer exam (基本情報技術者試験).",
 "notes": [
  "This is an independent study guide. It is not affiliated with, or endorsed by, IPA (Information-technology Promotion Agency, Japan). All questions are our own; none are past exam questions (過去問) or official sample questions.",
  "Always check the current details (fee, test centres, syllabus version, scoring) on the official IPA site: https://www3.jitec.ipa.go.jp/JitesCbt/",
  "CONFIRMED (IPA exam page): 100 questions, 120 minutes, four-option multiple choice, CBT held at any time.",
  "Pass criteria (600/1,000 overall and 300/1,000 in each field) and the 35/20/45 field split are from IPA's published exam outline; check that they still apply.",
  "Not re-verified for this check: the exact fee, the number of unscored items and the retake rules. The course states them as \"check the official page\".",
  "Syllabus: this course follows the current IT Passport syllabus, including the generative AI topics IPA added in its 2024 revision. IPA moves to a new exam system from fiscal 2027; check the new syllabus if you sit after April 2027."
 ],
 "sources": [
  {
   "title": "IPA: IT Passport exam (ITパスポート試験) overview",
   "url": "https://www.ipa.go.jp/shiken/kubun/ip.html"
  },
  {
   "title": "IT Passport exam official site (iパス, CBT applications)",
   "url": "https://www3.jitec.ipa.go.jp/JitesCbt/"
  },
  {
   "title": "IPA: exam outline and syllabus (試験要綱・シラバス)",
   "url": "https://www.ipa.go.jp/shiken/syllabus/index.html"
  },
  {
   "title": "IPA: exam system review, new system from fiscal 2027 (試験制度の見直し)",
   "url": "https://www.ipa.go.jp/shiken/minaoshi/index.html"
  }
 ],
 "examsIntro": "Two practice papers of 60 four-option questions in 72 minutes each: the real exam's pace (100 questions in 120 minutes) scaled to 60 questions, with about 35% strategy, 20% management and 45% technology. Your result is shown as an estimated score out of 1,000 with 600 to pass. The real exam also needs 300 in each field, so check your per-field results and fix any weak field. Every question is our own writing, not a past exam question.",
 "servicesTitle": "Key topics cheat sheet"
};

/* Study plan shown on the Roadmap page. `auto` ticks an item by itself. */
window.COURSE_DATA.roadmap = [
 {
  "n": 1,
  "label": "Week",
  "title": "Strategy 1 · company, accounting and law",
  "hours": "5–6 h",
  "items": [
   {
    "id": "r1a",
    "t": "Read task 1.1 lessons: corporate activity, accounting, IP and laws",
    "link": "#learn-d1",
    "auto": "task:1.1"
   },
   {
    "id": "r1b",
    "t": "Work the break-even and profit examples by hand",
    "link": "#lesson-1.1.2"
   }
  ]
 },
 {
  "n": 2,
  "label": "Week",
  "title": "Strategy 2 · business strategy and system strategy (35%)",
  "hours": "5–6 h",
  "items": [
   {
    "id": "r2a",
    "t": "Read tasks 1.2 and 1.3: strategy, marketing, industry IT, DX and planning",
    "link": "#learn-d1",
    "auto": "task:1.2,1.3"
   },
   {
    "id": "r2b",
    "t": "Score 80%+ on the Strategy quiz",
    "link": "#quiz-d1",
    "auto": "quiz:d1"
   }
  ]
 },
 {
  "n": 3,
  "label": "Week",
  "title": "Management · development, projects, service and audit (20%)",
  "hours": "5 h",
  "items": [
   {
    "id": "r3a",
    "t": "Read all Management lessons",
    "link": "#learn-d2",
    "auto": "task:2.1,2.2,2.3,2.4"
   },
   {
    "id": "r3b",
    "t": "Practise one critical-path question on paper",
    "link": "#lesson-2.2.1"
   },
   {
    "id": "r3c",
    "t": "Score 80%+ on the Management quiz",
    "link": "#quiz-d2",
    "auto": "quiz:d2"
   }
  ]
 },
 {
  "n": 4,
  "label": "Week",
  "title": "Technology 1 · basic theory and computer systems",
  "hours": "6 h",
  "items": [
   {
    "id": "r4a",
    "t": "Read tasks 3.1 and 3.2: numbers, algorithms, hardware, availability",
    "link": "#learn-d3",
    "auto": "task:3.1,3.2"
   },
   {
    "id": "r4b",
    "t": "Trace one pseudo-language example with a trace table",
    "link": "#lesson-3.1.2"
   }
  ]
 },
 {
  "n": 5,
  "label": "Week",
  "title": "Technology 2 · databases, networks, security and new tech (45%)",
  "hours": "6–7 h",
  "items": [
   {
    "id": "r5a",
    "t": "Read tasks 3.3 and 3.4: databases, networks, security, AI and IoT",
    "link": "#learn-d3",
    "auto": "task:3.3,3.4"
   },
   {
    "id": "r5b",
    "t": "Score 80%+ on the Technology quiz",
    "link": "#quiz-d3",
    "auto": "quiz:d3"
   }
  ]
 },
 {
  "n": 6,
  "label": "Week",
  "title": "Practice exams and review",
  "hours": "6 h",
  "items": [
   {
    "id": "r6a",
    "t": "Run all flashcards once and mark the ones you miss",
    "link": "#flashcards"
   },
   {
    "id": "r6b",
    "t": "Sit Practice Exam 1 (timed, no notes)",
    "link": "#exams",
    "auto": "exam:exam1"
   },
   {
    "id": "r6c",
    "t": "Take a weak-skills quiz on what you missed",
    "link": "#quiz-weak",
    "auto": "quizany:weak"
   },
   {
    "id": "r6d",
    "t": "Sit Practice Exam 2 and check every field is above 300",
    "link": "#exams",
    "auto": "exam:exam2"
   }
  ]
 }
];
window.COURSE_DATA.resources = [
 {
  "category": "Official exam",
  "title": "IT Passport exam official site (iパス)",
  "url": "https://www3.jitec.ipa.go.jp/JitesCbt/",
  "why": "Booking, test centres, fees, results and the latest notices."
 },
 {
  "category": "Official exam",
  "title": "IPA: IT Passport exam overview",
  "url": "https://www.ipa.go.jp/shiken/kubun/ip.html",
  "why": "What the exam covers and who it is for, from the exam body."
 },
 {
  "category": "Official exam",
  "title": "IPA: exam outline (試験要綱)",
  "url": "https://www.ipa.go.jp/shiken/syllabus/gaiyou.html",
  "why": "Format, scoring and pass criteria."
 },
 {
  "category": "Official exam",
  "title": "IPA: syllabus (シラバス)",
  "url": "https://www.ipa.go.jp/shiken/syllabus/index.html",
  "why": "The full list of topics and terms; check the version before you study."
 },
 {
  "category": "Official exam",
  "title": "IPA: exam system review (new system from FY2027)",
  "url": "https://www.ipa.go.jp/shiken/minaoshi/index.html",
  "why": "Read this if you plan to sit after April 2027."
 },
 {
  "category": "Official practice",
  "title": "IPA: published questions and CBT practice (公開問題)",
  "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/openinfo/questions.html",
  "why": "Official released questions to try after this course; get used to the CBT screen."
 },
 {
  "category": "Security and AI (official)",
  "title": "IPA: Top 10 information security threats",
  "url": "https://www.ipa.go.jp/security/10threats/index.html",
  "why": "Yearly ranking of real threats; good background for security questions."
 },
 {
  "category": "Security and AI (official)",
  "title": "IPA: AI resources",
  "url": "https://www.ipa.go.jp/digital/ai/index.html",
  "why": "Background on AI and generative AI use and risks."
 }
];
window.COURSE_DATA.services = [
 {
  "name": "Break-even point (損益分岐点)",
  "what": "The sales level at which profit is zero.",
  "businessUse": "Pricing decisions, sales targets, judging whether a new shop or service can pay for itself.",
  "pricing": "Fixed costs ÷ (1 − variable cost ratio)",
  "chooseWhen": "The question gives fixed cost, sales and variable cost, or a target profit.",
  "examAngle": "Target profit: (fixed + target) ÷ (1 − ratio). Per unit: fixed ÷ (price − unit variable cost).",
  "sources": []
 },
 {
  "name": "PPM",
  "what": "A 2 × 2 matrix of market growth rate and relative market share.",
  "businessUse": "Deciding where to invest and where to withdraw across a portfolio of businesses.",
  "pricing": "Star · cash cow · question mark · dog",
  "chooseWhen": "The scenario compares several businesses by growth and share.",
  "examAngle": "Cash cow = low growth, high share, funds others. Question mark = invest or exit.",
  "sources": []
 },
 {
  "name": "Intellectual property rights (知的財産権)",
  "what": "Copyright (automatic) and industrial property rights (registered).",
  "businessUse": "Protecting software, product names, designs and inventions; writing development contracts.",
  "pricing": "Patent 20 y · utility model 10 y · design 25 y · trademark 10 y (renewable)",
  "chooseWhen": "The question asks who owns a program or which right protects a name, logo or invention.",
  "examAngle": "Commissioned software: copyright stays with the developer unless the contract transfers it.",
  "sources": []
 },
 {
  "name": "Dispatch vs contract work (派遣・請負)",
  "what": "Two ways of using outside staff with different lines of instruction.",
  "businessUse": "Outsourcing development and on-site support.",
  "pricing": "Dispatch: client directs · 請負: contractor directs",
  "chooseWhen": "Someone gives instructions to outside staff.",
  "examAngle": "Client instructing 請負 staff directly = 偽装請負 (illegal).",
  "sources": []
 },
 {
  "name": "Cloud service models",
  "what": "SaaS (application), PaaS (platform), IaaS (infrastructure).",
  "businessUse": "Choosing how much the company manages itself.",
  "pricing": "User manages: IaaS = OS and up · PaaS = apps · SaaS = settings/data",
  "chooseWhen": "The scenario says who installs the OS or app.",
  "examAngle": "Web mail or groupware = SaaS; virtual servers = IaaS.",
  "sources": []
 },
 {
  "name": "Test levels (V-model)",
  "what": "Unit → integration → system → acceptance.",
  "businessUse": "Planning quality checks and deciding who signs off.",
  "pricing": "Acceptance test = user side",
  "chooseWhen": "A question asks which test checks module interfaces or business requirements.",
  "examAngle": "Black-box: equivalence partitioning, boundary values. White-box: coverage.",
  "sources": []
 },
 {
  "name": "Critical path (クリティカルパス)",
  "what": "The longest path in the schedule network.",
  "businessUse": "Finding the shortest project duration and which tasks cannot slip.",
  "pricing": "Add each path; take the longest",
  "chooseWhen": "An arrow diagram with durations is shown.",
  "examAngle": "Delays within the float do not move the end date.",
  "sources": []
 },
 {
  "name": "IT service management (ITIL)",
  "what": "Processes that run IT as a service at agreed levels.",
  "businessUse": "Running help desks, handling outages and changes.",
  "pricing": "SLA · incident · problem · change · configuration",
  "chooseWhen": "The scenario describes an outage, a recurring fault or a planned change.",
  "examAngle": "Incident = restore fast; problem = root cause; change = assess and approve.",
  "sources": []
 },
 {
  "name": "System audit and internal control",
  "what": "Independent evaluation of IT controls; controls built by management.",
  "businessUse": "Assuring management that systems are reliable, secure and compliant.",
  "pricing": "Plan → audit → report → follow-up",
  "chooseWhen": "The question asks who audits, who is responsible or what the auditor does next.",
  "examAngle": "Auditor recommends; management is responsible; segregation of duties prevents fraud.",
  "sources": []
 },
 {
  "name": "Number systems (基数変換)",
  "what": "Binary, decimal and hexadecimal conversions.",
  "businessUse": "Understanding data sizes, addresses and codes.",
  "pricing": "n bits → 2ⁿ values · 4 bits = 1 hex digit",
  "chooseWhen": "Any conversion or \"how many bits\" question.",
  "examAngle": "1011₂ = 11 · FF₁₆ = 255 · 8 bits = 256 values.",
  "sources": []
 },
 {
  "name": "Availability (稼働率)",
  "what": "The share of time a system is working.",
  "businessUse": "Designing redundancy and agreeing SLAs.",
  "pricing": "MTBF ÷ (MTBF + MTTR) · series a × b · parallel 1 − (1 − a)(1 − b)",
  "chooseWhen": "Devices are drawn in series or parallel.",
  "examAngle": "Parallel is higher than either device; series is lower.",
  "sources": []
 },
 {
  "name": "SQL and relational databases",
  "what": "Tables, keys, normalisation and queries.",
  "businessUse": "Storing and retrieving business data consistently.",
  "pricing": "SELECT … FROM … WHERE … GROUP BY … ORDER BY",
  "chooseWhen": "A small table and a query are shown.",
  "examAngle": "Selection = rows, projection = columns; AND narrows, OR widens.",
  "sources": []
 },
 {
  "name": "Network protocols",
  "what": "The rules that services on TCP/IP use.",
  "businessUse": "Email, web, name resolution and address assignment.",
  "pricing": "SMTP send · POP3/IMAP receive · DNS names · DHCP addresses",
  "chooseWhen": "The question describes what a protocol does.",
  "examAngle": "IMAP keeps mail on the server for several devices.",
  "sources": []
 },
 {
  "name": "Encryption and digital signatures",
  "what": "Common key, public key and hybrid encryption; signatures with hashes.",
  "businessUse": "Protecting data in transit and proving who sent a document.",
  "pricing": "Secrecy: receiver's public key · Signature: sender's private key",
  "chooseWhen": "The question asks which key encrypts, signs or verifies.",
  "examAngle": "n people with common keys need n(n − 1) ÷ 2 keys.",
  "sources": []
 },
 {
  "name": "AI and generative AI",
  "what": "Machine learning types and generative models built on LLMs.",
  "businessUse": "Forecasting, classification, chat assistants, summarising and creating content.",
  "pricing": "Supervised · unsupervised · reinforcement",
  "chooseWhen": "Data with or without labels, rewards, or a generative AI usage policy.",
  "examAngle": "Watch for hallucination, confidential input, copyright and bias; humans check outputs.",
  "sources": []
 }
];
window.COURSE_DATA.glossary = [
 {
  "term": "Management philosophy (経営理念)",
  "def": "The basic values and purpose that explain why a company exists.",
  "domain": 1
 },
 {
  "term": "CSR (企業の社会的責任)",
  "def": "A company's responsibility to society and the environment beyond making profit.",
  "domain": 1
 },
 {
  "term": "Gross profit (売上総利益)",
  "def": "Sales minus cost of sales.",
  "domain": 1
 },
 {
  "term": "Ordinary profit (経常利益)",
  "def": "Operating profit plus non-operating income minus non-operating expenses.",
  "domain": 1
 },
 {
  "term": "Fixed cost (固定費)",
  "def": "A cost that does not change with sales volume, such as rent.",
  "domain": 1
 },
 {
  "term": "Current ratio (流動比率)",
  "def": "Current assets ÷ current liabilities; a measure of short-term safety.",
  "domain": 1
 },
 {
  "term": "Patent right (特許権)",
  "def": "A registered right over an invention, lasting 20 years from filing.",
  "domain": 1
 },
 {
  "term": "Trademark right (商標権)",
  "def": "A registered right over names and logos for goods and services; renewable every 10 years.",
  "domain": 1
 },
 {
  "term": "Personal information (個人情報)",
  "def": "Information that can identify a living individual.",
  "domain": 1
 },
 {
  "term": "Worker dispatch (労働者派遣)",
  "def": "An arrangement where the agency employs the worker and the client company directs the work.",
  "domain": 1
 },
 {
  "term": "Corporate governance (コーポレートガバナンス)",
  "def": "The system for monitoring management on behalf of shareholders and other stakeholders.",
  "domain": 1
 },
 {
  "term": "Five forces analysis (ファイブフォース分析)",
  "def": "Industry analysis using rivals, new entrants, substitutes, buyers and suppliers.",
  "domain": 1
 },
 {
  "term": "M&A",
  "def": "Mergers and acquisitions: combining with or buying another company.",
  "domain": 1
 },
 {
  "term": "Product life cycle (製品ライフサイクル)",
  "def": "The stages of introduction, growth, maturity and decline that a product passes through.",
  "domain": 1
 },
 {
  "term": "CRM",
  "def": "Customer relationship management: building long-term customer relationships with shared data.",
  "domain": 1
 },
 {
  "term": "MOT (技術経営)",
  "def": "Management of technology: turning technology into business value.",
  "domain": 1
 },
 {
  "term": "EDI",
  "def": "Electronic data interchange of business documents between companies in a standard format.",
  "domain": 1
 },
 {
  "term": "Enterprise architecture (EA)",
  "def": "A method for modelling the whole organisation's business and systems to optimise them as a whole.",
  "domain": 1
 },
 {
  "term": "ROI (投資利益率)",
  "def": "Return on investment: profit from an investment ÷ the investment.",
  "domain": 1
 },
 {
  "term": "Common Frame (共通フレーム)",
  "def": "Japan's shared framework of terms and processes for the software life cycle.",
  "domain": 2
 },
 {
  "term": "Function point method (ファンクションポイント法)",
  "def": "Estimating software size from the number and complexity of its functions.",
  "domain": 2
 },
 {
  "term": "Stakeholder (ステークホルダ)",
  "def": "A person or group affected by, or able to affect, a project.",
  "domain": 2
 },
 {
  "term": "Service desk (サービスデスク)",
  "def": "The single point of contact between users and the IT service provider.",
  "domain": 2
 },
 {
  "term": "Escalation (エスカレーション)",
  "def": "Passing an issue to a more specialised or senior team when it cannot be solved at the current level.",
  "domain": 2
 },
 {
  "term": "Internal control (内部統制)",
  "def": "Processes built by management so that business is carried out properly and reliably.",
  "domain": 2
 },
 {
  "term": "Audit evidence (監査証拠)",
  "def": "Information the auditor collects to support audit conclusions.",
  "domain": 2
 },
 {
  "term": "Binary (2進数)",
  "def": "Base-2 notation using only 0 and 1.",
  "domain": 3
 },
 {
  "term": "Algorithm (アルゴリズム)",
  "def": "A step-by-step procedure for solving a problem.",
  "domain": 3
 },
 {
  "term": "Flowchart (流れ図)",
  "def": "A diagram of an algorithm using standard symbols for processes and decisions.",
  "domain": 3
 },
 {
  "term": "OS (オペレーティングシステム)",
  "def": "Basic software that manages hardware, memory, files and tasks.",
  "domain": 3
 },
 {
  "term": "MTBF / MTTR",
  "def": "Mean time between failures / mean time to repair, used to calculate availability.",
  "domain": 3
 },
 {
  "term": "Virtualisation (仮想化)",
  "def": "Running several virtual machines on one physical computer.",
  "domain": 3
 },
 {
  "term": "DBMS",
  "def": "Database management system: software that manages a database and controls access to it.",
  "domain": 3
 },
 {
  "term": "Transaction (トランザクション)",
  "def": "A unit of database work that must succeed or fail as a whole.",
  "domain": 3
 },
 {
  "term": "IP address (IPアドレス)",
  "def": "A number that identifies a device on an IP network: 32 bits in IPv4, 128 bits in IPv6.",
  "domain": 3
 },
 {
  "term": "VPN",
  "def": "A virtual private network: an encrypted private path over a public network.",
  "domain": 3
 },
 {
  "term": "Malware (マルウェア)",
  "def": "Malicious software such as viruses, worms, Trojans, ransomware and spyware.",
  "domain": 3
 },
 {
  "term": "Vulnerability (脆弱性)",
  "def": "A weakness in software or a system that an attacker can exploit.",
  "domain": 3
 },
 {
  "term": "CSIRT",
  "def": "A team that responds to computer security incidents.",
  "domain": 3
 },
 {
  "term": "Hash function (ハッシュ関数)",
  "def": "A function that turns data into a fixed-length value; any change in the data changes the value.",
  "domain": 3
 },
 {
  "term": "Biometric authentication (生体認証)",
  "def": "Authentication using physical features such as fingerprints, face or veins.",
  "domain": 3
 },
 {
  "term": "Firewall (ファイアウォール)",
  "def": "A device or software that allows or blocks network traffic according to rules.",
  "domain": 3
 },
 {
  "term": "Deep learning (ディープラーニング)",
  "def": "Machine learning with multi-layer neural networks.",
  "domain": 3
 },
 {
  "term": "LLM (大規模言語モデル)",
  "def": "A large language model trained on huge amounts of text that can generate and understand language.",
  "domain": 3
 },
 {
  "term": "IoT",
  "def": "The Internet of Things: devices with sensors that connect to networks to collect and exchange data.",
  "domain": 3
 },
 {
  "term": "Big data (ビッグデータ)",
  "def": "Data so large, varied and fast that ordinary tools cannot handle it easily.",
  "domain": 3
 },
 {
  "term": "Digital twin (デジタルツイン)",
  "def": "A virtual copy of a real object or process used for monitoring and simulation.",
  "domain": 3
 }
];
