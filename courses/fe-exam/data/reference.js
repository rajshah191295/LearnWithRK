/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "FE",
  "name": "Fundamental Information Technology Engineer Examination (基本情報技術者試験)",
  "level": "Skill level 2 of IPA's Information Technology Engineers Examination (情報処理技術者試験); a Japanese national examination",
  "status": "Current CBT format from the April 2023 reform onward (checked 2026-12)",
  "questions": "科目A: 60 multiple-choice questions (4 choices each). 科目B: 20 questions: 16 on algorithms and programming in IPA's pseudo-language (擬似言語) and 4 on information security.",
  "duration": "科目A 90 minutes + 科目B 100 minutes",
  "durationNote": "Both parts are sat on the same day at a test centre, 科目A first and then 科目B. Check the official page for the current break and seating rules.",
  "scoring": "Each part is scored on a 0–1,000 scale using item response theory (IRT). You must reach 600 in 科目A and 600 in 科目B; a high score in one part does not make up for the other.",
  "passingScore": 600,
  "price": "7,500 yen including tax at the time of writing; check the official page for the current fee.",
  "languages": "Japanese only (questions and on-screen notation are in Japanese).",
  "delivery": "CBT (computer-based testing) at test centres across Japan, with dates chosen by the candidate throughout the year.",
  "validity": "A national qualification with no expiry date.",
  "retake": "Allowed after a waiting period set by IPA; check the official page for the current rule.",
  "officialUrl": "https://www.ipa.go.jp/shiken/kubun/fe.html",
  "domains": [
    { "n": 1, "number": 1, "title": "Basic Theory and Algorithms (基礎理論)", "weight": 12 },
    { "n": 2, "number": 2, "title": "Computer Systems (コンピュータシステム)", "weight": 12 },
    { "n": 3, "number": 3, "title": "Technology Elements: Database, Network, Security (技術要素)", "weight": 18 },
    { "n": 4, "number": 4, "title": "Development Technology (開発技術)", "weight": 7 },
    { "n": 5, "number": 5, "title": "Management (マネジメント系)", "weight": 8 },
    { "n": 6, "number": 6, "title": "Strategy (ストラテジ系)", "weight": 10 },
    { "n": 7, "number": 7, "title": "科目B: Algorithms, Programming and Security Scenarios", "weight": 33 }
  ],
  "audience": "Students and early-career engineers in Japan, and anyone who works with IT and wants a recognised baseline in computer science, programming, security, project management and business strategy. There are no entry requirements.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, sponsored or endorsed by IPA (Information-technology Promotion Agency, Japan).",
    "Every question in this course is our own writing. None is taken from past papers (過去問) or the IPA sample questions; use those on the official site as well.",
    "Course weights are a study plan, not official figures: IPA publishes the syllabus areas but no percentage per area. Domains 1–6 make up 科目A; domain 7 is 科目B.",
    "The real exam is in Japanese and writes the pseudo-language with Japanese wording. This course is English-first, shows the Japanese term beside each key idea and uses English keywords in the same pseudo-language structure.",
    "Fee, retake waiting period and break rules change from time to time; the official page is the reference."
  ],
  "sources": [
    { "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験) (checked 2026-12)", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" },
    { "title": "IPA: exam guidelines and syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
    { "title": "IPA: Information Technology Engineers Examination portal (情報処理技術者試験)", "url": "https://www.ipa.go.jp/shiken/index.html" }
  ],
  "examsIntro": "Two practice papers, each a combined sitting of both parts with the real exam's time per question: 40 科目A-style questions (about 1.5 minutes each) and then 20 科目B-style questions (about 5 minutes each), 60 questions in 160 minutes. The 科目B-style questions are multiple choice, as on the real exam: trace the pseudo-language, fill a blank or choose the best security action. The score is a simple percentage scaled to 1,000; the real exam uses IRT scoring, so treat 60% on each part as the target and aim higher for safety.",
  "servicesTitle": "Topics cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Basic theory and computer systems (D1, D2)", hours: "6–8 h", items: [
    { id: "r1a", t: "Read the exam facts and the official FE page", link: "#reference" },
    { id: "r1b", t: "Number systems, logic, data structures and algorithms", link: "#learn-d1", auto: "task:1.1,1.2" },
    { id: "r1c", t: "CPU, reliability and operating systems", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r1d", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" },
    { id: "r1e", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 2, label: "Week", title: "Technology elements: database, network, security (D3)", hours: "6–8 h", items: [
    { id: "r2a", t: "Databases, SQL and transactions", link: "#learn-d3", auto: "task:3.1" },
    { id: "r2b", t: "Networks, cryptography and attacks", link: "#learn-d3", auto: "task:3.2,3.3" },
    { id: "r2c", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" }] },
  { n: 3, label: "Week", title: "Development, management and strategy (D4–D6)", hours: "6–8 h", items: [
    { id: "r3a", t: "Development processes, design and testing", link: "#learn-d4", auto: "task:4.1" },
    { id: "r3b", t: "Project and service management", link: "#learn-d5", auto: "task:5.1" },
    { id: "r3c", t: "Corporate activities, strategy and IT law", link: "#learn-d6", auto: "task:6.1" },
    { id: "r3d", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" },
    { id: "r3e", t: "Score 80%+ on the Domain 5 quiz", link: "#quiz-d5", auto: "quiz:d5" },
    { id: "r3f", t: "Score 80%+ on the Domain 6 quiz", link: "#quiz-d6", auto: "quiz:d6" }] },
  { n: 4, label: "Week", title: "科目B: pseudo-language and tracing (D7)", hours: "7–9 h", items: [
    { id: "r4a", t: "Read the official pseudo-language notation on the IPA site", link: "#reference" },
    { id: "r4b", t: "Reading the pseudo-language and trace tables", link: "#learn-d7", auto: "task:7.1" },
    { id: "r4c", t: "Sorting, searching, recursion and lists", link: "#learn-d7", auto: "task:7.2" },
    { id: "r4d", t: "Security scenarios", link: "#learn-d7", auto: "task:7.3" },
    { id: "r4e", t: "Score 80%+ on the Domain 7 quiz", link: "#quiz-d7", auto: "quiz:d7" }] },
  { n: 5, label: "Week", title: "First full practice paper", hours: "5–6 h", items: [
    { id: "r5a", t: "Run all flashcards once", link: "#flashcards" },
    { id: "r5b", t: "Sit Practice Exam 1 (timed, paper and pencil for traces)", link: "#exams", auto: "exam:exam1" },
    { id: "r5c", t: "Take a weak-skills quiz on what you missed", link: "#quiz-weak", auto: "quizany:weak" }] },
  { n: 6, label: "Week", title: "Second practice paper and the official samples", hours: "5–6 h", items: [
    { id: "r6a", t: "Sit Practice Exam 2 (timed)", link: "#exams", auto: "exam:exam2" },
    { id: "r6b", t: "Work through IPA's published sample questions for 科目A and 科目B", link: "#reference" },
    { id: "r6c", t: "Book your CBT date and review the glossary", link: "#reference", auto: "examall:exam1,exam2" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "IPA: Fundamental Information Technology Engineer Examination (基本情報技術者試験)", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html", "why": "Format, fee, CBT booking, scoring and the latest notices." },
  { "category": "Official exam", "title": "IPA: exam guidelines and syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html", "why": "The syllabus areas this course follows and the official pseudo-language notation." },
  { "category": "Official exam", "title": "IPA: Information Technology Engineers Examination portal (情報処理技術者試験)", "url": "https://www.ipa.go.jp/shiken/index.html", "why": "All IPA exams, sample questions and announcements." },
  { "category": "Security", "title": "IPA: 10 Major Security Threats (情報セキュリティ10大脅威)", "url": "https://www.ipa.go.jp/security/10threats/index.html", "why": "The yearly threat ranking that 科目B security scenarios often draw on." },
  { "category": "Security", "title": "IPA: How to make a secure website (安全なウェブサイトの作り方)", "url": "https://www.ipa.go.jp/security/vuln/websecurity/about.html", "why": "Official explanations of SQL injection, XSS and other web attacks." },
  { "category": "Law", "title": "e-Gov Laws (e-Gov法令検索)", "url": "https://laws.e-gov.go.jp/", "why": "The official text of the Copyright Act, the Act on the Protection of Personal Information and other laws in the strategy area." }
];
window.COURSE_DATA.services = [
  { "name": "Two's complement (2の補数)", "what": "The way computers store negative integers: invert every bit and add 1.", "businessUse": "Lets the same adder circuit handle subtraction; n bits hold −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.", "pricing": "D1 · 科目A", "chooseWhen": "Any question on negative numbers, overflow or bit ranges.", "examAngle": "8 bits: −128 to 127. −5 is 11111011.", "sources": [] },
  { "name": "Big-O complexity (計算量)", "what": "How running time grows with input size n.", "businessUse": "Predicts whether an algorithm will still be fast on ten times the data.", "pricing": "D1, D7", "chooseWhen": "Comparing searches and sorts.", "examAngle": "Linear search O(n), binary search O(log n), bubble/selection/insertion O(n²), merge/heap O(n log n), quick sort O(n log n) on average and O(n²) worst.", "sources": [] },
  { "name": "Stack and queue (スタック・キュー)", "what": "LIFO and FIFO containers.", "businessUse": "Stacks track function calls and undo; queues hold jobs and messages in arrival order.", "pricing": "D1, D7", "chooseWhen": "Tracing push/pop or enqueue/dequeue sequences.", "examAngle": "Reverse Polish notation is evaluated with a stack.", "sources": [] },
  { "name": "CPU performance (CPI, MIPS)", "what": "Clock frequency, cycles per instruction and millions of instructions per second.", "businessUse": "Estimates how long a workload takes on a given processor.", "pricing": "D2 · 科目A", "chooseWhen": "Execution-time and throughput calculations.", "examAngle": "MIPS = clock (MHz) ÷ CPI. Time per instruction = CPI ÷ clock.", "sources": [] },
  { "name": "Availability (稼働率)", "what": "MTBF ÷ (MTBF + MTTR).", "businessUse": "Sizing redundancy to meet a service level.", "pricing": "D2 · 科目A", "chooseWhen": "Series and parallel system calculations.", "examAngle": "Series: A × B. Parallel: 1 − (1 − A)(1 − B).", "sources": [] },
  { "name": "Effective access time (実効アクセス時間)", "what": "Average memory access time with a cache.", "businessUse": "Shows why hit rate matters more than raw memory speed.", "pricing": "D2 · 科目A", "chooseWhen": "Cache hit-rate questions.", "examAngle": "hit rate × cache time + (1 − hit rate) × main memory time.", "sources": [] },
  { "name": "Normalization (正規化)", "what": "Splitting tables so each fact is stored once.", "businessUse": "Prevents update, insert and delete anomalies.", "pricing": "D3 · 科目A", "chooseWhen": "Table design and functional-dependency questions.", "examAngle": "1NF: no repeating groups. 2NF: no partial dependency on part of the key. 3NF: no transitive dependency.", "sources": [] },
  { "name": "SQL (SELECT, JOIN, GROUP BY)", "what": "The query language of relational databases.", "businessUse": "Reports and data extraction.", "pricing": "D3 · 科目A", "chooseWhen": "Reading a query and predicting its result.", "examAngle": "WHERE filters rows before grouping; HAVING filters groups after GROUP BY.", "sources": [] },
  { "name": "IPv4 subnetting (サブネット)", "what": "Splitting an address block with a mask such as /26.", "businessUse": "Plans address ranges for offices and network segments.", "pricing": "D3 · 科目A", "chooseWhen": "Host-count and network-address questions.", "examAngle": "Usable hosts = 2^(32 − prefix) − 2. A /26 gives 62 hosts.", "sources": [] },
  { "name": "Public key cryptography and signatures", "what": "Key pairs: encrypt with the receiver's public key; sign with the sender's private key.", "businessUse": "TLS, e-mail signing and code signing.", "pricing": "D3 · 科目A, 科目B", "chooseWhen": "Which key is used for what.", "examAngle": "Confidentiality → receiver's public key. Signature → sender's private key, verified with the sender's public key.", "sources": [] },
  { "name": "Critical path (クリティカルパス)", "what": "The longest path through a project's activity network.", "businessUse": "Shows which tasks delay the whole project if they slip.", "pricing": "D5 · 科目A", "chooseWhen": "Arrow diagram and float questions.", "examAngle": "Activities on the critical path have zero float.", "sources": [] },
  { "name": "Earned value management (EVM)", "what": "PV, EV and AC compare plan, progress and cost.", "businessUse": "Early warning of schedule and budget overruns.", "pricing": "D5 · 科目A", "chooseWhen": "Project status calculations.", "examAngle": "SV = EV − PV, CV = EV − AC; SPI = EV ÷ PV, CPI = EV ÷ AC.", "sources": [] },
  { "name": "Break-even point (損益分岐点)", "what": "Sales at which profit is zero.", "businessUse": "Pricing and cost decisions.", "pricing": "D6 · 科目A", "chooseWhen": "Fixed and variable cost questions.", "examAngle": "Break-even sales = fixed costs ÷ (1 − variable cost ratio).", "sources": [] },
  { "name": "SWOT and PPM", "what": "Strategy frameworks: internal strengths and weaknesses, external opportunities and threats; product portfolio by market growth and share.", "businessUse": "Choosing where to invest.", "pricing": "D6 · 科目A", "chooseWhen": "Classifying a situation or a product.", "examAngle": "PPM: star (high growth, high share), cash cow (low growth, high share), question mark, dog.", "sources": [] },
  { "name": "Pseudo-language (擬似言語)", "what": "IPA's notation for 科目B programs.", "businessUse": "Tests algorithmic thinking without a specific language.", "pricing": "D7 · 科目B", "chooseWhen": "All 16 programming questions in 科目B.", "examAngle": "Arrays start at 1; ← is assignment; ÷ on integers truncates; trace with a table.", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "科目A", "def": "The first part of the FE exam: 60 multiple-choice questions in 90 minutes across technology, management and strategy.", "domain": 1 },
  { "term": "科目B", "def": "The second part: 20 questions in 100 minutes on algorithms and programming in the pseudo-language, plus information security.", "domain": 7 },
  { "term": "IRT (item response theory)", "def": "The scoring method IPA uses to place results on a 1,000-point scale; 600 passes each part.", "domain": 7 },
  { "term": "Radix conversion (基数変換)", "def": "Converting a number between bases such as binary, octal, decimal and hexadecimal.", "domain": 1 },
  { "term": "Two's complement (2の補数)", "def": "Negative-integer representation: invert all bits and add 1.", "domain": 1 },
  { "term": "Floating point (浮動小数点)", "def": "A number stored as sign, exponent and mantissa; can introduce rounding error.", "domain": 1 },
  { "term": "Information content (情報量)", "def": "The amount of information in an event; log₂(1 ÷ p) bits for probability p.", "domain": 1 },
  { "term": "Stack (スタック)", "def": "Last in, first out container.", "domain": 1 },
  { "term": "Queue (キュー)", "def": "First in, first out container.", "domain": 1 },
  { "term": "Binary search tree (2分探索木)", "def": "A binary tree where every left descendant is smaller and every right descendant larger than the node.", "domain": 1 },
  { "term": "Hash table (ハッシュ表)", "def": "A table that places keys by a hash function; collisions are handled by chaining or open addressing.", "domain": 1 },
  { "term": "Binary search (2分探索)", "def": "Search of a sorted array that halves the range each probe; O(log n).", "domain": 1 },
  { "term": "CPI", "def": "Cycles per instruction: average clock cycles one instruction needs.", "domain": 2 },
  { "term": "MIPS", "def": "Millions of instructions per second.", "domain": 2 },
  { "term": "Cache memory (キャッシュメモリ)", "def": "Small, fast memory between the CPU and main memory; its hit rate drives effective access time.", "domain": 2 },
  { "term": "MTBF / MTTR", "def": "Mean time between failures / mean time to repair; availability = MTBF ÷ (MTBF + MTTR).", "domain": 2 },
  { "term": "RAID", "def": "Combining disks for speed or redundancy: RAID 0 striping, RAID 1 mirroring, RAID 5 striping with distributed parity.", "domain": 2 },
  { "term": "Virtual memory (仮想記憶)", "def": "Using disk space so programs can address more memory than is installed; pages are swapped in and out.", "domain": 2 },
  { "term": "LRU", "def": "Least recently used: page replacement that evicts the page unused for the longest time.", "domain": 2 },
  { "term": "Primary key / foreign key (主キー・外部キー)", "def": "A column set that uniquely identifies a row / a column that refers to another table's primary key.", "domain": 3 },
  { "term": "Third normal form (第3正規形)", "def": "A table in 2NF with no non-key column depending on another non-key column.", "domain": 3 },
  { "term": "ACID", "def": "Atomicity, consistency, isolation, durability: properties of a reliable transaction.", "domain": 3 },
  { "term": "Deadlock (デッドロック)", "def": "Two or more transactions each waiting for a lock the other holds.", "domain": 3 },
  { "term": "Subnet mask (サブネットマスク)", "def": "Bits that mark the network part of an IP address.", "domain": 3 },
  { "term": "DNS / DHCP / NAT", "def": "Name-to-address lookup / automatic address assignment / translation between private and public addresses.", "domain": 3 },
  { "term": "Digital signature (デジタル署名)", "def": "A hash encrypted with the sender's private key; proves origin and integrity.", "domain": 3 },
  { "term": "PKI / certificate authority (認証局)", "def": "The system of certificates that binds public keys to identities, issued by a trusted CA.", "domain": 3 },
  { "term": "SQL injection (SQLインジェクション)", "def": "An attack that inserts SQL through input fields; prevented with placeholders (bind variables).", "domain": 3 },
  { "term": "Cross-site scripting (XSS)", "def": "An attack that injects script into a page viewed by others; prevented by escaping output.", "domain": 3 },
  { "term": "Waterfall / agile (ウォーターフォール・アジャイル)", "def": "Sequential phase-by-phase development / short iterations delivering working software.", "domain": 4 },
  { "term": "Cohesion and coupling (モジュール強度・結合度)", "def": "Good modules have high cohesion (one purpose) and low coupling (few dependencies).", "domain": 4 },
  { "term": "Boundary value analysis (境界値分析)", "def": "Black-box test design that picks values at and just beyond the edges of each valid range.", "domain": 4 },
  { "term": "WBS", "def": "Work breakdown structure: the project's deliverables decomposed into manageable work packages.", "domain": 5 },
  { "term": "Critical path (クリティカルパス)", "def": "The longest path of dependent activities; it sets the project's minimum duration.", "domain": 5 },
  { "term": "SLA", "def": "Service level agreement between a provider and its customer, with measurable targets.", "domain": 5 },
  { "term": "System audit (システム監査)", "def": "An independent review of whether information systems are managed properly; the auditor must be independent of the audited area.", "domain": 5 },
  { "term": "Break-even point (損益分岐点)", "def": "Sales at which revenue equals total cost.", "domain": 6 },
  { "term": "PPM", "def": "Product portfolio management: products placed by market growth and relative share (star, cash cow, question mark, dog).", "domain": 6 },
  { "term": "RFP (提案依頼書)", "def": "Request for proposal: the document a buyer sends vendors describing what system it wants.", "domain": 6 },
  { "term": "Copyright Act (著作権法)", "def": "Protects programs as works; algorithms and programming languages themselves are not protected.", "domain": 6 },
  { "term": "Trace table (トレース表)", "def": "A table of variable values after each step, used to follow a program by hand.", "domain": 7 },
  { "term": "Least privilege (最小権限)", "def": "Granting only the access a task needs, for only as long as it is needed.", "domain": 7 },
  { "term": "CSIRT", "def": "The team that receives security incident reports and coordinates the response.", "domain": 7 }
];
