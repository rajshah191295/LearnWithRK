/* IT Passport, Practice Exam 2. Our own writing throughout (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
 "id": "exam2",
 "title": "Practice Exam 2",
 "durationMinutes": 72,
 "description": "A second full set: 60 new four-option questions in 72 minutes, about 21 strategy, 12 management and 27 technology questions, with more calculation and pseudo-language items.",
 "questions": [
  {
   "id": "e2-01",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "A team holds a meeting where members freely suggest as many ideas as possible for a new service and nobody criticises any idea. Which technique is this?",
   "options": [
    "Delphi method",
    "Brainstorming",
    "ABC analysis",
    "Control chart"
   ],
   "answer": [
    1
   ],
   "explanation": "Brainstorming generates many ideas freely without criticism. The Delphi method repeatedly collects expert opinions by questionnaire to reach a consensus."
  },
  {
   "id": "e2-02",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A company organises itself into a home appliance division and a medical device division, each responsible for its own development, sales and profit. Which organisation is this?",
   "options": [
    "Functional organisation",
    "Project organisation",
    "Divisional organisation",
    "Matrix organisation"
   ],
   "answer": [
    2
   ],
   "explanation": "In a divisional organisation each division runs a product or market with its own profit responsibility. A functional organisation groups staff by function such as sales or production across all products."
  },
  {
   "id": "e2-03",
   "domain": 1,
   "skill": "1.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An analyst wants to check whether advertising spend and monthly sales of 30 stores are related. Which chart should be used?",
   "options": [
    "Cause-and-effect diagram",
    "Gantt chart",
    "Pareto chart",
    "Scatter diagram"
   ],
   "answer": [
    3
   ],
   "explanation": "A scatter diagram plots pairs of values to show whether two variables are correlated. A Pareto chart ranks items, and a Gantt chart shows a schedule."
  },
  {
   "id": "e2-04",
   "domain": 1,
   "skill": "1.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A product sells for 5,000 yen and has a variable cost of 3,000 yen per unit. Fixed costs are 4 million yen. How many units must be sold to break even?",
   "options": [
    "2,000 units",
    "800 units",
    "1,333 units",
    "8,000 units"
   ],
   "answer": [
    0
   ],
   "explanation": "Each unit contributes 5,000 − 3,000 = 2,000 yen. 4,000,000 ÷ 2,000 = 2,000 units. Dividing by the price instead (800 units) ignores the variable cost."
  },
  {
   "id": "e2-05",
   "domain": 1,
   "skill": "1.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A company has current assets of 300 million yen and current liabilities of 200 million yen. What is its current ratio, and what does it show?",
   "options": [
    "67%; long-term profitability",
    "150%; short-term ability to pay",
    "150%; return on shareholders' equity",
    "100 million yen; net profit"
   ],
   "answer": [
    1
   ],
   "explanation": "Current ratio = current assets ÷ current liabilities = 300 ÷ 200 = 150%. It shows short-term ability to pay; the higher, the safer. Return on equity is ROE."
  },
  {
   "id": "e2-06",
   "domain": 1,
   "skill": "1.1.2",
   "type": "single",
   "difficulty": "easy",
   "question": "Which profit includes non-operating items such as interest paid on loans, but not extraordinary gains or losses?",
   "options": [
    "Gross profit",
    "Operating profit",
    "Ordinary profit",
    "Net profit"
   ],
   "answer": [
    2
   ],
   "explanation": "Ordinary profit = operating profit + non-operating income − non-operating expenses. Extraordinary items come after it, on the way to profit before tax."
  },
  {
   "id": "e2-07",
   "domain": 1,
   "skill": "1.1.3",
   "type": "single",
   "difficulty": "medium",
   "question": "Which of the following is protected by copyright?",
   "options": [
    "The idea of sorting data by price",
    "A programming language's grammar",
    "A general algorithm for binary search",
    "The source code of an accounting program"
   ],
   "answer": [
    3
   ],
   "explanation": "Copyright protects expression, such as source code. Ideas, algorithms and programming languages themselves are not protected by copyright."
  },
  {
   "id": "e2-08",
   "domain": 1,
   "skill": "1.1.3",
   "type": "single",
   "difficulty": "hard",
   "question": "A company keeps its secret recipe in a locked database with access limited to a few staff. A former employee takes it to a rival. Which law mainly protects the recipe?",
   "options": [
    "Unfair Competition Prevention Act (as a trade secret)",
    "Patent Act, without any application",
    "Trademark Act",
    "Act on Electronic Signatures"
   ],
   "answer": [
    0
   ],
   "explanation": "A recipe managed as a secret, useful to the business and not publicly known is a trade secret protected by the Unfair Competition Prevention Act. A patent needs an application and would publish the recipe."
  },
  {
   "id": "e2-09",
   "domain": 1,
   "skill": "1.1.3",
   "type": "single",
   "difficulty": "easy",
   "question": "A company signs one contract that lets it install a software product on all 500 of its PCs. What is this kind of licence called?",
   "options": [
    "Copyleft licence",
    "Site licence (volume licence)",
    "Trademark licence",
    "Shrink-wrap patent"
   ],
   "answer": [
    1
   ],
   "explanation": "A site or volume licence covers installation on many computers under one contract. Copyleft is a condition of some OSS licences about redistributing derived works."
  },
  {
   "id": "e2-10",
   "domain": 1,
   "skill": "1.1.4",
   "type": "single",
   "difficulty": "medium",
   "question": "Which act is a crime under Japanese law even if the person never actually spreads it?",
   "options": [
    "Writing a strong password on a sticky note at home",
    "Buying antivirus software",
    "Creating a computer virus to use against others without a valid reason",
    "Reading a news site about malware"
   ],
   "answer": [
    2
   ],
   "explanation": "The Penal Code's crime concerning unauthorized commands (不正指令電磁的記録に関する罪) covers creating, providing or storing a virus without a valid reason, not only spreading it."
  },
  {
   "id": "e2-11",
   "domain": 1,
   "skill": "1.1.4",
   "type": "single",
   "difficulty": "medium",
   "question": "Information processed so that a specific person cannot be identified unless it is matched with other information, and mainly used for internal analysis, is called what?",
   "options": [
    "Special care-required personal information",
    "Individual identification code",
    "Anonymously processed information",
    "Pseudonymously processed information"
   ],
   "answer": [
    3
   ],
   "explanation": "Pseudonymously processed information can be re-identified only by matching with other data and is mainly for internal use. Anonymously processed information cannot identify the person and cannot be restored."
  },
  {
   "id": "e2-12",
   "domain": 1,
   "skill": "1.1.4",
   "type": "single",
   "difficulty": "easy",
   "question": "Which describes compliance in a company most accurately?",
   "options": [
    "Following laws as well as internal rules and social norms",
    "Following laws only when inspections are planned",
    "Maximising sales regardless of rules",
    "Outsourcing all legal work"
   ],
   "answer": [
    0
   ],
   "explanation": "Compliance means consistently following laws, internal rules and social norms. Doing it only for inspections, or ignoring rules for sales, is the opposite."
  },
  {
   "id": "e2-13",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A company analyses its industry by looking at rivalry among existing competitors, the threat of new entrants, the threat of substitutes, and the bargaining power of buyers and suppliers. Which framework is this?",
   "options": [
    "PPM",
    "Five forces analysis",
    "Balanced scorecard",
    "RFM analysis"
   ],
   "answer": [
    1
   ],
   "explanation": "The five forces analysis judges industry attractiveness from these five pressures. PPM classifies a company's own businesses by market growth and share."
  },
  {
   "id": "e2-14",
   "domain": 1,
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A smartphone brand designs its own phones but has all of them manufactured by contract factories. What is this business model called?",
   "options": [
    "OEM supplier",
    "Cell production",
    "Fabless",
    "Franchise chain"
   ],
   "answer": [
    2
   ],
   "explanation": "A fabless company designs products but owns no factory. An OEM supplier is the opposite side: it manufactures products sold under another company's brand."
  },
  {
   "id": "e2-15",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "easy",
   "question": "Which pair matches a 4P element with its 4C counterpart correctly?",
   "options": [
    "Product ↔ Communication",
    "Place ↔ Cost",
    "Promotion ↔ Convenience",
    "Price ↔ Cost"
   ],
   "answer": [
    3
   ],
   "explanation": "Price corresponds to the customer's cost. The other pairs are Product ↔ Customer value, Place ↔ Convenience and Promotion ↔ Communication."
  },
  {
   "id": "e2-16",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "An online shop groups its customers by when they last bought, how often they buy and how much they spend, to choose who gets special offers. Which analysis is this?",
   "options": [
    "RFM analysis",
    "SWOT analysis",
    "Five forces analysis",
    "Break-even analysis"
   ],
   "answer": [
    0
   ],
   "explanation": "RFM analysis ranks customers by Recency, Frequency and Monetary value. SWOT and five forces analyse the business environment, not individual customers."
  },
  {
   "id": "e2-17",
   "domain": 1,
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A manufacturer invites start-ups and universities to combine their ideas and technologies with its own to develop new products faster. What is this approach called?",
   "options": [
    "Innovator's dilemma",
    "Open innovation",
    "Reverse engineering",
    "Just in time"
   ],
   "answer": [
    1
   ],
   "explanation": "Open innovation deliberately combines outside knowledge and technology with internal resources. The innovator's dilemma describes leaders being overtaken by disruptive technology."
  },
  {
   "id": "e2-18",
   "domain": 1,
   "skill": "1.2.3",
   "type": "single",
   "difficulty": "medium",
   "question": "A company replaces its separate accounting, sales, purchasing and HR systems with one integrated system that shares data across departments. What has it introduced?",
   "options": [
    "SFA",
    "POS",
    "ERP",
    "CAD"
   ],
   "answer": [
    2
   ],
   "explanation": "ERP integrates core business processes and data across departments. SFA supports sales staff, POS records sales at the till, and CAD supports design."
  },
  {
   "id": "e2-19",
   "domain": 1,
   "skill": "1.2.3",
   "type": "single",
   "difficulty": "easy",
   "question": "Which statement about RFID is correct?",
   "options": [
    "It needs the tag to be in direct line of sight of a laser scanner",
    "It can only store a person's fingerprint",
    "It is a type of accounting statement",
    "It identifies items by radio without contact, even several at once"
   ],
   "answer": [
    3
   ],
   "explanation": "RFID tags are read by radio without contact or line of sight, and several can be read at once, which helps stock control and self-checkout. Barcodes need line of sight."
  },
  {
   "id": "e2-20",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Before writing an RFP, a company asks several vendors for general information about available products and technologies. What is this request called?",
   "options": [
    "RFI",
    "SLA",
    "Proposal",
    "Acceptance test"
   ],
   "answer": [
    0
   ],
   "explanation": "An RFI (request for information) gathers information before the RFP. The proposal is what vendors send in reply to an RFP, and the SLA agrees service levels."
  },
  {
   "id": "e2-21",
   "domain": 1,
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "hard",
   "question": "Which initiative best fits the idea of DX (digital transformation)?",
   "options": [
    "Scanning paper invoices into PDF files and storing them as before",
    "A tractor maker uses sensor data from its machines to offer farmers a subscription service that predicts harvest times",
    "Buying faster PCs for the accounting team",
    "Replacing a fax machine with a newer fax machine"
   ],
   "answer": [
    1
   ],
   "explanation": "DX uses data and digital technology to transform the business model and create new value, as in the data-based subscription service. Scanning paper or buying faster PCs is digitisation, only a first step."
  },
  {
   "id": "e2-22",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A tester divides the valid input range 1–100 and the invalid ranges below 1 and above 100 into groups, and tests one representative value from each group. Which technique is this?",
   "options": [
    "Branch coverage",
    "Equivalence partitioning",
    "Walkthrough",
    "Regression test"
   ],
   "answer": [
    1
   ],
   "explanation": "Equivalence partitioning groups inputs that should behave the same and tests one value per group. Boundary value analysis would instead test the edges, such as 0, 1, 100 and 101."
  },
  {
   "id": "e2-23",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "After a system goes live, a law change requires a new tax rate in the system. Which activity handles this?",
   "options": [
    "Requirements definition for a brand-new system",
    "Unit test only",
    "Software maintenance",
    "System audit"
   ],
   "answer": [
    2
   ],
   "explanation": "Software maintenance modifies a system in operation to fix defects or adapt it to changes such as new laws. A system audit evaluates controls; it does not change the system."
  },
  {
   "id": "e2-24",
   "domain": 2,
   "skill": "2.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which pairing of design step and matching test in the V-model is correct?",
   "options": [
    "Requirements definition ↔ unit test",
    "Programming ↔ acceptance test",
    "Internal design ↔ acceptance test",
    "External design ↔ system test"
   ],
   "answer": [
    3
   ],
   "explanation": "System tests check the whole system against the external (system) design. Requirements are checked by the acceptance test, and programming by the unit test."
  },
  {
   "id": "e2-25",
   "domain": 2,
   "skill": "2.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A developer improves the internal structure of working code to make it easier to read, without changing what the program does. What is this?",
   "options": [
    "Refactoring",
    "Reverse engineering",
    "Regression",
    "Prototyping"
   ],
   "answer": [
    0
   ],
   "explanation": "Refactoring improves internal structure while keeping external behaviour the same. Reverse engineering analyses an existing program to recover its design."
  },
  {
   "id": "e2-26",
   "domain": 2,
   "skill": "2.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "For a large banking system with clear, stable requirements and strict documentation needs, which development model is traditionally used?",
   "options": [
    "Prototyping model only",
    "Waterfall model",
    "Hackathon",
    "Pair programming only"
   ],
   "answer": [
    1
   ],
   "explanation": "The waterfall model runs steps in order with documents at each stage, which suits large systems with stable requirements. Prototyping suits unclear requirements."
  },
  {
   "id": "e2-27",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which chart shows each project activity as a horizontal bar along a timeline so the team can compare plan and progress?",
   "options": [
    "Arrow diagram",
    "Scatter diagram",
    "Gantt chart",
    "Cause-and-effect diagram"
   ],
   "answer": [
    2
   ],
   "explanation": "A Gantt chart draws activities as bars on a calendar and is used to track progress. An arrow diagram shows dependencies and is used to find the critical path."
  },
  {
   "id": "e2-28",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "hard",
   "question": "A project's critical path is 20 days. The customer asks to finish 2 days earlier. Which action can shorten the project?",
   "options": [
    "Shorten an activity that has 5 days of float",
    "Add staff to an activity that is not on the critical path",
    "Delay the start of all activities",
    "Shorten activities on the critical path, checking whether another path becomes critical"
   ],
   "answer": [
    3
   ],
   "explanation": "Only shortening critical-path activities reduces the project duration; then the other paths must be rechecked because one may become the new critical path. Activities with float do not affect the end date."
  },
  {
   "id": "e2-29",
   "domain": 2,
   "skill": "2.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which best describes a project?",
   "options": [
    "A temporary effort with a start and an end that creates a unique result",
    "Routine daily operations that repeat without end",
    "A permanent department of the company",
    "A contract for buying office supplies"
   ],
   "answer": [
    0
   ],
   "explanation": "A project is temporary and produces a unique product, service or result. Routine operations repeat continuously and are not projects."
  },
  {
   "id": "e2-30",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Before the IT team updates the firewall rules, it records the request, assesses its impact and risk, and gets approval. Which process is this?",
   "options": [
    "Incident management",
    "Change management",
    "Service desk",
    "Facility management"
   ],
   "answer": [
    1
   ],
   "explanation": "Change management assesses, approves and schedules changes to control their risk. Incident management restores service after a failure."
  },
  {
   "id": "e2-31",
   "domain": 2,
   "skill": "2.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "An SLA states \"monthly availability of 99.5% or more\". For a 30-day month (720 hours), roughly what is the maximum allowed downtime?",
   "options": [
    "0.5 hours",
    "36 hours",
    "3.6 hours",
    "7.2 hours"
   ],
   "answer": [
    2
   ],
   "explanation": "Allowed downtime = 720 × (1 − 0.995) = 720 × 0.005 = 3.6 hours. 7.2 hours would be 99.0% availability."
  },
  {
   "id": "e2-32",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Who is responsible for building and operating internal control in a company?",
   "options": [
    "The external system auditor",
    "Each customer of the company",
    "The internal audit department only",
    "Management (top management)"
   ],
   "answer": [
    3
   ],
   "explanation": "Management is responsible for designing and operating internal control. Auditors, internal or external, evaluate it independently."
  },
  {
   "id": "e2-33",
   "domain": 2,
   "skill": "2.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which describes IT governance?",
   "options": [
    "The board and management direct and control IT so that it supports the business strategy",
    "The service desk answers user questions",
    "Programmers test their own modules",
    "A vendor writes a proposal in reply to an RFP"
   ],
   "answer": [
    0
   ],
   "explanation": "IT governance is the direction and control of IT by top management to align it with business strategy (ISO/IEC 38500). The other options are operational activities."
  },
  {
   "id": "e2-34",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "What is the decimal number 25 in binary?",
   "options": [
    "10011",
    "11001",
    "11010",
    "10101"
   ],
   "answer": [
    1
   ],
   "explanation": "25 = 16 + 8 + 1, so the bits for 16, 8 and 1 are set: 11001. 10011 is 19, a reversed reading."
  },
  {
   "id": "e2-35",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In a search engine, which query returns pages containing both \"Tokyo\" and \"hotel\"?",
   "options": [
    "Tokyo OR hotel",
    "NOT Tokyo",
    "Tokyo AND hotel",
    "Tokyo XOR hotel"
   ],
   "answer": [
    2
   ],
   "explanation": "AND requires both words and narrows the results. OR returns pages with either word, and XOR would exclude pages that contain both."
  },
  {
   "id": "e2-36",
   "domain": 3,
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A data transfer of 1 GB is described in another unit. Which is the closest equivalent?",
   "options": [
    "1,000 KB",
    "1,000,000 GB",
    "1 TB",
    "1,000 MB"
   ],
   "answer": [
    3
   ],
   "explanation": "G is 10⁹ and M is 10⁶, so 1 GB = 1,000 MB (using the decimal prefixes common in exam questions). 1,000 KB is only 1 MB."
  },
  {
   "id": "e2-37",
   "domain": 3,
   "skill": "3.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A list of 1,024 sorted customer IDs is searched with binary search. What is the maximum number of comparisons needed, approximately?",
   "options": [
    "11",
    "512",
    "1,024",
    "32"
   ],
   "answer": [
    0
   ],
   "explanation": "Binary search halves the range each time: 1,024 = 2¹⁰, so about 10–11 comparisons at most. 1,024 would be the worst case for linear search."
  },
  {
   "id": "e2-38",
   "domain": 3,
   "skill": "3.1.2",
   "type": "single",
   "difficulty": "hard",
   "question": "Pseudo-language: array A = {4, 9, 2, 7}; m ← A[1]; for i from 2 to 4: if A[i] > m then m ← A[i]; end; output m. (Index starts at 1.) What is output and what does the algorithm do?",
   "options": [
    "4; it outputs the first element",
    "2; it finds the minimum",
    "9; it finds the maximum",
    "22; it adds all elements"
   ],
   "answer": [
    2
   ],
   "explanation": "m starts at 4, becomes 9 at i = 2, and stays 9 because 2 and 7 are smaller. The algorithm keeps the largest value seen, so it finds the maximum. With \"<\" it would find the minimum."
  },
  {
   "id": "e2-39",
   "domain": 3,
   "skill": "3.1.2",
   "type": "single",
   "difficulty": "easy",
   "question": "A text editor's \"undo\" feature cancels the most recent action first. Which data structure fits this behaviour?",
   "options": [
    "Queue",
    "Stack",
    "Array sorted by date only",
    "Relational table"
   ],
   "answer": [
    1
   ],
   "explanation": "Undo removes the most recent action first, which is last in, first out: a stack. A queue would undo the oldest action first."
  },
  {
   "id": "e2-40",
   "domain": 3,
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which statement about an SSD compared with an HDD is generally correct?",
   "options": [
    "An SSD uses spinning magnetic disks",
    "An SSD is volatile and loses data when switched off",
    "An SSD is always cheaper per gigabyte",
    "An SSD uses flash memory, is faster and resists shock better"
   ],
   "answer": [
    3
   ],
   "explanation": "SSDs use non-volatile flash memory, have no moving parts, are faster and resist shock. HDDs use spinning magnetic disks and are usually cheaper per gigabyte."
  },
  {
   "id": "e2-41",
   "domain": 3,
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "A new printer is connected to a PC, and the OS automatically installs the software needed to control it. What is that software called?",
   "options": [
    "Device driver",
    "Firmware update for the router",
    "Spreadsheet macro",
    "Compiler"
   ],
   "answer": [
    0
   ],
   "explanation": "A device driver lets the OS control specific hardware, and plug and play installs it automatically. A compiler translates source code into machine code."
  },
  {
   "id": "e2-42",
   "domain": 3,
   "skill": "3.2.2",
   "type": "single",
   "difficulty": "hard",
   "question": "Device A (availability 0.9) is connected in series with a pair of devices B, each with availability 0.8, arranged in parallel. What is the overall availability?",
   "options": [
    "0.576",
    "0.72",
    "0.864",
    "0.96"
   ],
   "answer": [
    2
   ],
   "explanation": "Parallel B: 1 − (1 − 0.8)² = 1 − 0.04 = 0.96. In series with A: 0.9 × 0.96 = 0.864. 0.576 treats all three as series."
  },
  {
   "id": "e2-43",
   "domain": 3,
   "skill": "3.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A microwave oven will not start heating while its door is open, so careless users cannot be harmed. Which design idea is this?",
   "options": [
    "Fail-soft",
    "Fault tolerance through duplication",
    "Load balancing",
    "Foolproof"
   ],
   "answer": [
    3
   ],
   "explanation": "Foolproof design prevents user mistakes from causing harm. Fail-safe and fail-soft describe behaviour when the device itself fails, not user errors."
  },
  {
   "id": "e2-44",
   "domain": 3,
   "skill": "3.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Employees use terminals that keep no applications or data locally; everything runs on servers. What is the main security benefit?",
   "options": [
    "A lost terminal leaks little data because data stays on the server",
    "Terminals no longer need any network connection",
    "Servers never fail",
    "Passwords become unnecessary"
   ],
   "answer": [
    0
   ],
   "explanation": "A thin client keeps data and applications on the server, so losing a terminal exposes little information. It still needs the network and authentication."
  },
  {
   "id": "e2-45",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "The same customer address is stored in many rows of an order table, and staff must update all of them when a customer moves. What fixes this design problem?",
   "options": [
    "Adding more indexes",
    "Normalisation: move customer data to its own table",
    "Rollback after each update",
    "Deleting the primary key"
   ],
   "answer": [
    1
   ],
   "explanation": "Normalisation removes duplicated data by splitting tables, so the address is stored once in a customer table and referenced by a foreign key. Indexes speed up searches but do not remove duplication."
  },
  {
   "id": "e2-46",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "hard",
   "question": "After a database disk fails, the administrator restores last night's backup. What should be done next to recover the updates committed today?",
   "options": [
    "Roll back using the backup",
    "Normalise all tables",
    "Roll forward using the update log (journal)",
    "Re-enter all of today's data by hand"
   ],
   "answer": [
    2
   ],
   "explanation": "Roll forward re-applies committed updates from the log after restoring the backup. Rollback cancels unfinished transactions; it does not recover committed work."
  },
  {
   "id": "e2-47",
   "domain": 3,
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "Which SQL clause is used with functions such as SUM to total sales for each store?",
   "options": [
    "ORDER BY",
    "WHERE only",
    "DELETE",
    "GROUP BY"
   ],
   "answer": [
    3
   ],
   "explanation": "GROUP BY groups rows by a column such as store so that SUM, AVG or COUNT can be calculated per group. ORDER BY only sorts the results."
  },
  {
   "id": "e2-48",
   "domain": 3,
   "skill": "3.3.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A new laptop joins the office Wi-Fi and is automatically given an IP address, subnet mask and default gateway. Which protocol does this?",
   "options": [
    "DHCP",
    "DNS",
    "FTP",
    "POP3"
   ],
   "answer": [
    0
   ],
   "explanation": "DHCP automatically assigns IP addresses and related network settings. DNS converts names into addresses, FTP transfers files and POP3 receives mail."
  },
  {
   "id": "e2-49",
   "domain": 3,
   "skill": "3.3.2",
   "type": "single",
   "difficulty": "easy",
   "question": "How many bits long is an IPv6 address?",
   "options": [
    "32 bits",
    "48 bits",
    "64 bits",
    "128 bits"
   ],
   "answer": [
    3
   ],
   "explanation": "IPv6 addresses are 128 bits, solving IPv4's shortage. IPv4 uses 32 bits and a MAC address uses 48 bits."
  },
  {
   "id": "e2-50",
   "domain": 3,
   "skill": "3.3.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Which device forwards packets between different networks, such as the office LAN and the internet, using IP addresses?",
   "options": [
    "Layer 2 switch",
    "Router",
    "Repeater hub",
    "UPS"
   ],
   "answer": [
    1
   ],
   "explanation": "A router forwards packets between networks based on IP addresses. A layer 2 switch forwards frames within a LAN using MAC addresses."
  },
  {
   "id": "e2-51",
   "domain": 3,
   "skill": "3.3.3",
   "type": "single",
   "difficulty": "medium",
   "question": "All the files on an office file server are suddenly encrypted and a message demands payment in crypto assets to unlock them. What has happened and what is the key preparation?",
   "options": [
    "A DDoS attack; add bandwidth",
    "Shoulder surfing; use privacy screens",
    "Ransomware; keep backups stored separately from the network",
    "Phishing site; register a trademark"
   ],
   "answer": [
    2
   ],
   "explanation": "Encrypting files and demanding a ransom is ransomware. Offline or separated backups let you restore without paying; backups on the same network may be encrypted too."
  },
  {
   "id": "e2-52",
   "domain": 3,
   "skill": "3.3.3",
   "type": "single",
   "difficulty": "medium",
   "question": "A web form passes user input straight into a database query, and an attacker enters crafted text that dumps the whole customer table. Which attack is this?",
   "options": [
    "SQL injection",
    "Brute force attack",
    "Social engineering",
    "DDoS attack"
   ],
   "answer": [
    0
   ],
   "explanation": "SQL injection inserts crafted SQL into input fields to manipulate the database. Countermeasures include placeholders (prepared statements), input validation and a WAF."
  },
  {
   "id": "e2-53",
   "domain": 3,
   "skill": "3.3.3",
   "type": "single",
   "difficulty": "hard",
   "question": "According to the fraud triangle, which combination of factors leads to insider fraud?",
   "options": [
    "Confidentiality, integrity and availability",
    "Plan, do and check",
    "Price, place and promotion",
    "Opportunity, motivation (pressure) and rationalisation"
   ],
   "answer": [
    3
   ],
   "explanation": "The fraud triangle says fraud happens when opportunity, motivation and rationalisation come together, so controls aim to remove opportunity. CIA is the set of security properties."
  },
  {
   "id": "e2-54",
   "domain": 3,
   "skill": "3.3.3",
   "type": "single",
   "difficulty": "easy",
   "question": "Which certifiable standard is used for an information security management system (ISMS)?",
   "options": [
    "JIS Q 20000 (ISO/IEC 20000)",
    "JIS Q 27001 (ISO/IEC 27001)",
    "JIS Q 21500 (ISO 21500)",
    "JIS Q 38500 (ISO/IEC 38500)"
   ],
   "answer": [
    1
   ],
   "explanation": "ISO/IEC 27001 (JIS Q 27001) is the ISMS standard. ISO/IEC 20000 covers IT service management, ISO 21500 project management and ISO/IEC 38500 IT governance."
  },
  {
   "id": "e2-55",
   "domain": 3,
   "skill": "3.3.4",
   "type": "single",
   "difficulty": "hard",
   "question": "Ms. Sato wants to send a file that only Mr. Tanaka can read, using public key cryptography. Which key should she use to encrypt it?",
   "options": [
    "Her own private key",
    "Her own public key",
    "Mr. Tanaka's public key",
    "Mr. Tanaka's private key"
   ],
   "answer": [
    2
   ],
   "explanation": "Encrypt with the receiver's public key so that only the receiver's private key can decrypt it. Encrypting with her own private key is how a signature works; it does not keep the content secret."
  },
  {
   "id": "e2-56",
   "domain": 3,
   "skill": "3.3.4",
   "type": "single",
   "difficulty": "medium",
   "question": "A company wants to centrally manage employees' business smartphones, including pushing settings and wiping a lost device remotely. What should it use?",
   "options": [
    "MDM",
    "DMZ",
    "POS",
    "RAID"
   ],
   "answer": [
    0
   ],
   "explanation": "MDM (mobile device management) centrally manages mobile devices, including settings, apps and remote wipe. A DMZ is a network zone for public servers."
  },
  {
   "id": "e2-57",
   "domain": 3,
   "skill": "3.3.4",
   "type": "single",
   "difficulty": "medium",
   "question": "Which approach assumes that no access is trusted by default, even from inside the company network, and verifies every access?",
   "options": [
    "Perimeter defence only",
    "Single sign-on",
    "Fail-soft",
    "Zero trust"
   ],
   "answer": [
    3
   ],
   "explanation": "Zero trust verifies every access regardless of location. Relying only on the perimeter assumes anything inside is safe, which fails once an attacker gets in."
  },
  {
   "id": "e2-58",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A retailer wants AI to divide its customers into groups with similar buying habits, without any predefined labels. Which type of learning fits?",
   "options": [
    "Supervised learning",
    "Unsupervised learning (clustering)",
    "Reinforcement learning",
    "Rule-based expert system"
   ],
   "answer": [
    1
   ],
   "explanation": "Grouping unlabelled data by similarity is clustering, a form of unsupervised learning. Supervised learning needs labelled examples with correct answers."
  },
  {
   "id": "e2-59",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A factory analyses camera images on a small computer next to the production line, instead of sending all video to the cloud, to detect defects in real time. What is this approach called?",
   "options": [
    "Edge computing",
    "Thin client",
    "Blockchain",
    "Metaverse"
   ],
   "answer": [
    0
   ],
   "explanation": "Edge computing processes data near its source to reduce delay and network load. A thin client does the opposite, moving processing to central servers."
  },
  {
   "id": "e2-60",
   "domain": 3,
   "skill": "3.4.1",
   "type": "single",
   "difficulty": "hard",
   "question": "A company builds a generative AI assistant that first searches its own approved manuals and then answers using the retrieved text. What is this technique, and what is its main benefit?",
   "options": [
    "Reinforcement learning; it removes the need for any data",
    "Deepfake; it creates realistic videos",
    "RAG; it grounds answers in trusted documents and reduces hallucination",
    "Data mining; it guarantees answers are always correct"
   ],
   "answer": [
    2
   ],
   "explanation": "Retrieval-augmented generation (RAG) has the model look up trusted documents before answering, which reduces hallucination on company-specific questions. It does not guarantee correctness, so human checks still matter."
  }
 ]
});
