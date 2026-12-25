/* Practice exam 2 for the FE exam (基本情報技術者試験). All questions are original. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam2",
  "title": "Practice Exam 2",
  "durationMinutes": 160,
  "description": "60 questions in 160 minutes: 40 科目A-style multiple-choice questions across the technology, management and strategy areas, then 20 科目B-style questions (16 pseudo-language traces and fill-in-the-blanks, 4 information security scenarios). Aim for 60% or more on each part, as on the real exam.",
  "questions": [
    {
      "id": "e2-q1",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "In a factory, 4% of parts are defective. An automatic camera flags 90% of defective parts, but it also wrongly flags 5% of good parts. A part has just been flagged. What is the probability that it is really defective, to the nearest percent?",
      "options": [
        "36%",
        "90%",
        "43%",
        "75%"
      ],
      "answer": [
        2
      ],
      "explanation": "P(flag) = P(defective and flagged) + P(good and flagged) = 0.04 × 0.90 + 0.96 × 0.05 = 0.036 + 0.048 = 0.084. P(defective | flagged) = 0.036 ÷ 0.084 ≈ 0.43, so about 43%. The tempting 90% is the probability of being flagged given defective, which is the reverse condition; because good parts are so common, false alarms make up more than half of all flags."
    },
    {
      "id": "e2-q2",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A processor has a 5-stage pipeline (パイプライン) in which every stage takes 2 ns. Ignoring hazards and stalls, how long does it take to complete 200 instructions?",
      "options": [
        "408 ns",
        "400 ns",
        "410 ns",
        "2,000 ns"
      ],
      "answer": [
        0
      ],
      "explanation": "The first instruction needs all 5 stages (5 × 2 = 10 ns); after that one instruction completes every stage time, so the other 199 need 199 × 2 = 398 ns. Total = (5 + 200 − 1) × 2 = 408 ns. 410 ns forgets the − 1, 400 ns counts only one stage per instruction, and 2,000 ns is the time without pipelining (200 × 10 ns)."
    },
    {
      "id": "e2-q3",
      "domain": 5,
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "An internal system auditor (システム監査人) is auditing the access controls of a sales system. Which action is appropriate for the auditor?",
      "options": [
        "Correct the wrong access-control settings personally as soon as they are found",
        "Collect audit evidence such as access logs and interview records, base conclusions on it, and report findings and improvement recommendations to the person who commissioned the audit",
        "Audit the system together with the developers who built it, since they understand it best, and let them write the conclusion",
        "Join the project team during development and approve the access-control design as a team member"
      ],
      "answer": [
        1
      ],
      "explanation": "A system auditor must be independent of the audited target, base opinions on sufficient evidence, and report findings and recommendations to the requester (for example, the president); the audited department then makes the fixes. Fixing settings personally, letting the developers conclude, or approving the design as a project member would destroy the auditor's independence and objectivity."
    },
    {
      "id": "e2-q4",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "Sato sends a contract file to Tanaka using public-key cryptography (公開鍵暗号). The contract must be confidential, and Tanaka must be able to confirm that Sato sent it unchanged. Which keys are used, in order, to sign, encrypt, decrypt and verify?",
      "options": [
        "Sign with Sato's public key, encrypt with Tanaka's private key, decrypt with Tanaka's public key, verify with Sato's private key",
        "Sign with Tanaka's private key, encrypt with Sato's public key, decrypt with Sato's private key, verify with Tanaka's public key",
        "Sign with Sato's private key, encrypt with Tanaka's public key, decrypt with Tanaka's private key, verify with Sato's public key",
        "Sign with Sato's private key, encrypt with Sato's public key, decrypt with Sato's private key, verify with Tanaka's public key"
      ],
      "answer": [
        2
      ],
      "explanation": "A digital signature is created with the signer's own private key and checked with the signer's public key, so only Sato could have made it. Confidentiality needs encryption that only the recipient can undo: encrypt with Tanaka's public key and decrypt with Tanaka's private key. (In practice a random session key is encrypted with Tanaka's public key, but the key roles are the same.) Private keys are never used by anyone other than their owner."
    },
    {
      "id": "e2-q5",
      "domain": 1,
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A log-analysis routine has time complexity O(n log₂ n). It takes 2 seconds to process n = 2^10 records. Assuming the running time is proportional to n log₂ n, about how long will it take for n = 2^20 records?",
      "options": [
        "2,048 seconds",
        "About 2,100,000 seconds",
        "4,096 seconds",
        "40 seconds"
      ],
      "answer": [
        2
      ],
      "explanation": "Ratio = (2^20 × 20) ÷ (2^10 × 10) = 2^10 × 2 = 2,048, so the time is 2 × 2,048 = 4,096 seconds (about 68 minutes). 2,048 seconds forgets that log₂ n also doubles from 10 to 20, and about 2,100,000 seconds is what an O(n²) algorithm would need (ratio 2^20)."
    },
    {
      "id": "e2-q6",
      "domain": 5,
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team sizes a new system with the function point method (ファンクションポイント法). Counts and weights: external inputs 6 (weight 4), external outputs 5 (weight 5), external inquiries 4 (weight 4), internal logical files 3 (weight 10), external interface files 2 (weight 7). The value adjustment factor is 1.1. What is the adjusted function point count?",
      "options": [
        "109",
        "99.1",
        "119.9",
        "127.6"
      ],
      "answer": [
        2
      ],
      "explanation": "Unadjusted FP = 6 × 4 + 5 × 5 + 4 × 4 + 3 × 10 + 2 × 7 = 24 + 25 + 16 + 30 + 14 = 109. Adjusted FP = 109 × 1.1 = 119.9. 109 is the unadjusted count, and 99.1 divides by the factor instead of multiplying."
    },
    {
      "id": "e2-q7",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "On a recipe-sharing site, an attacker posts a comment containing a script. Every visitor who opens the recipe page runs the script, which sends the visitor's session cookie to the attacker's server. Which countermeasure most directly prevents this attack?",
      "options": [
        "Use prepared statements (placeholders) for every database query",
        "Escape special characters such as < > & \" when the application outputs user-supplied text into HTML",
        "Serve all pages over HTTPS",
        "Lock user accounts after five failed login attempts"
      ],
      "answer": [
        1
      ],
      "explanation": "This is stored cross-site scripting (XSS): user input is written into a page and executed in other users' browsers. Escaping output (and adding defences such as the HttpOnly cookie flag) stops the browser from treating the comment as script. Prepared statements prevent SQL injection, not XSS. HTTPS protects data in transit but the malicious script arrives inside the legitimate, encrypted page."
    },
    {
      "id": "e2-q8",
      "domain": 5,
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A company's email service stops. (1) The service desk restores service within 30 minutes by restarting the mail process. (2) Later, a team analyses why the process keeps hanging and records a known error. (3) The fix requires changing a production server setting, which must be assessed and authorised before it is applied. In ITIL terms, which processes handle (1), (2) and (3)?",
      "options": [
        "Problem management, incident management, release management",
        "Incident management, change management, problem management",
        "Service level management, problem management, incident management",
        "Incident management, problem management, change management"
      ],
      "answer": [
        3
      ],
      "explanation": "Incident management aims to restore normal service as quickly as possible, even with a workaround. Problem management finds the root cause and manages known errors. Change management (enablement) assesses and authorises changes to production before they are made; release management then deploys approved changes. Mixing up incident and problem management is the classic error: restoring service is not the same as removing the cause."
    },
    {
      "id": "e2-q9",
      "domain": 3,
      "skill": "3.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A team is reviewing the concurrency control (排他制御) of an inventory database. Which TWO statements are correct? Select TWO.",
      "options": [
        "A shared lock on a row can be granted while another transaction already holds a shared lock on that row",
        "An exclusive lock can be granted while another transaction holds a shared lock on the same row",
        "If every transaction acquires locks on resources in the same fixed global order, deadlock cannot occur",
        "Two-phase locking guarantees that deadlocks never occur",
        "Making the lock granularity finer (row instead of table) reduces the overhead of lock management"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Shared locks are compatible with each other, so several readers may hold them together. Deadlock needs a circular wait, and a fixed global lock order makes a cycle impossible. An exclusive lock conflicts with any existing lock. Two-phase locking guarantees serializability but deadlocks can still happen. Finer granularity raises concurrency but increases the number of locks to manage, so overhead goes up, not down."
    },
    {
      "id": "e2-q10",
      "domain": 6,
      "skill": "6.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A beverage maker analyses its products with PPM (プロダクトポートフォリオマネジメント). Product X is in a market growing 18% a year, but its market share is 12% while the leader has 30%, giving a relative share of 0.4. Which classification and basic strategy fit Product X?",
      "options": [
        "Star: keep investing to defend its leading position",
        "Cash cow: invest little and use its cash for other products",
        "Question mark (problem child): invest selectively to raise its share, or withdraw",
        "Dog: withdraw because the market is not growing"
      ],
      "answer": [
        2
      ],
      "explanation": "High market growth with low relative share is a question mark: it consumes cash and must either be grown into a star with focused investment or abandoned. A star needs high share, a cash cow is high share in a low-growth market, and a dog is low share in a low-growth market, but this market is growing fast."
    },
    {
      "id": "e2-q11",
      "domain": 4,
      "skill": "4.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO descriptions of development models and practices are correct? Select TWO.",
      "options": [
        "The waterfall model gathers customer feedback every two weeks and changes requirements freely",
        "The spiral model repeats cycles of planning, risk analysis, development and evaluation, growing the system with each cycle",
        "DevOps separates development and operations into isolated teams that communicate only through handover documents",
        "Prototyping builds an early working mock-up so that users can clarify vague requirements",
        "In XP, test cases are written only after the software has been released"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "The spiral model is iterative and puts risk analysis in every cycle, and prototyping exists to make vague requirements concrete by letting users try something early. Waterfall proceeds in sequential phases and resists requirement changes. DevOps is about close collaboration and automation between development and operations, not separation. XP practises test-first development, writing tests before the code."
    },
    {
      "id": "e2-q12",
      "domain": 6,
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Last year a company had sales of 50 million yen, variable costs of 30 million yen and fixed costs of 12 million yen. Assuming the variable cost ratio and fixed costs stay the same, what sales are needed to earn an operating profit of 10 million yen?",
      "options": [
        "55 million yen",
        "30 million yen",
        "52 million yen",
        "60 million yen"
      ],
      "answer": [
        0
      ],
      "explanation": "Variable cost ratio = 30 ÷ 50 = 0.6, so the marginal profit ratio is 0.4. Required sales = (fixed costs + target profit) ÷ marginal profit ratio = (12 + 10) ÷ 0.4 = 55 million yen. 30 million yen is the break-even point (損益分岐点) itself (12 ÷ 0.4), where profit is zero."
    },
    {
      "id": "e2-q13",
      "domain": 5,
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "At a status review, a project with a budget at completion (BAC) of 1,000 thousand yen shows planned value PV = 400, earned value EV = 360 and actual cost AC = 450 (thousand yen). Which statement is correct if the current cost efficiency continues to the end?",
      "options": [
        "The project is behind schedule and over budget; the estimate at completion is about 1,250 thousand yen",
        "The project is ahead of schedule and over budget; the estimate at completion is about 1,250 thousand yen",
        "The project is behind schedule and under budget; the estimate at completion is about 800 thousand yen",
        "The project is behind schedule and over budget; the estimate at completion is about 1,090 thousand yen"
      ],
      "answer": [
        0
      ],
      "explanation": "SPI = EV ÷ PV = 360 ÷ 400 = 0.9 (< 1, behind schedule). CPI = EV ÷ AC = 360 ÷ 450 = 0.8 (< 1, over budget). If cost efficiency stays at 0.8, EAC = BAC ÷ CPI = 1,000 ÷ 0.8 = 1,250. The 1,090 figure is AC + (BAC − EV) = 450 + 640, which assumes the remaining work will suddenly be done at the planned cost rate, contradicting the question's assumption."
    },
    {
      "id": "e2-q14",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "In a shipping system, module A passes the entire customer record structure (name, address, phone, credit limit, …) to module B, but B uses only the postal code. What is this kind of coupling (結合度), and how can it be weakened?",
      "options": [
        "Control coupling; pass a flag telling B which field to use",
        "Common coupling; place the customer record in a global area that both modules read",
        "Stamp coupling; pass only the postal code as a parameter, giving data coupling",
        "Content coupling; let B read A's local variables directly"
      ],
      "answer": [
        2
      ],
      "explanation": "Passing a whole data structure when only part of it is used is stamp coupling. Passing only the simple data item needed (the postal code) is data coupling, the weakest and most desirable kind. Using a global area (common coupling) or touching another module's internals (content coupling) would make the coupling stronger, and a flag that steers B's logic is control coupling, which is also stronger than data coupling."
    },
    {
      "id": "e2-q15",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A process has 3 page frames, all empty at the start. It references pages in the order 2, 5, 2, 8, 3, 5, 2, 9, 3, 2. How many page faults occur with LRU replacement and with FIFO replacement?",
      "options": [
        "LRU 6, FIFO 8",
        "LRU 7, FIFO 7",
        "LRU 8, FIFO 6",
        "LRU 8, FIFO 7"
      ],
      "answer": [
        2
      ],
      "explanation": "LRU: faults on 2, 5, (2 hit), 8, 3 (evicts 5), 5 (evicts 2), 2 (evicts 8), 9 (evicts 3), 3 (evicts 5), (2 hit) = 8 faults. FIFO: faults on 2, 5, (2 hit), 8, 3 (evicts 2, the oldest load), (5 hit), 2 (evicts 5), 9 (evicts 8), (3 hit), (2 hit) = 6 faults. LRU is usually better, but not for every reference string; here the reuse pattern happens to suit FIFO."
    },
    {
      "id": "e2-q16",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Table DEPT has 4 rows (dept_id D1, D2, D3, D4). Table EMP has 5 rows whose dept_id values are D1, D1, D3, D3 and NULL. How many rows does this query return? SELECT d.dept_id, e.emp_id FROM DEPT d LEFT OUTER JOIN EMP e ON d.dept_id = e.dept_id",
      "options": [
        "4",
        "5",
        "7",
        "6"
      ],
      "answer": [
        3
      ],
      "explanation": "A left outer join keeps every DEPT row. D1 matches 2 employees (2 rows), D2 matches none (1 row with NULL employee), D3 matches 2 (2 rows) and D4 matches none (1 row): 2 + 1 + 2 + 1 = 6. An inner join would give only the 4 matched rows; the employee with NULL dept_id does not appear because it is on the right side and matches no department (a full outer join would add it, giving 7)."
    },
    {
      "id": "e2-q17",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An online shop's system is a load balancer (availability 0.99), then two identical web servers in parallel (each 0.90, the service works if at least one is up), then a database server (0.95), all in series. What is the availability (稼働率) of the whole system, to three decimal places?",
      "options": [
        "0.846",
        "0.941",
        "0.990",
        "0.931"
      ],
      "answer": [
        3
      ],
      "explanation": "Parallel web tier = 1 − (1 − 0.90)² = 1 − 0.01 = 0.99. Series system = 0.99 × 0.99 × 0.95 = 0.931. 0.846 treats the web tier as a single 0.90 server (0.99 × 0.90 × 0.95), ignoring the redundancy."
    },
    {
      "id": "e2-q18",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An employee connects a laptop to the office network. (1) The laptop obtains its IP address, gateway and DNS server settings automatically. (2) It looks up the IP address of intranet.example.co.jp. (3) When it accesses an external website, the router replaces its private source address and port with the router's public address and a different port. Which protocols or functions perform (1), (2) and (3)?",
      "options": [
        "DHCP, DNS, NAPT",
        "DNS, DHCP, NAT",
        "ARP, DNS, DHCP",
        "DHCP, ARP, proxy server"
      ],
      "answer": [
        0
      ],
      "explanation": "DHCP assigns IP settings automatically, DNS resolves host names to IP addresses, and NAPT (IP masquerade) translates private addresses and port numbers to one public address. Plain NAT translates addresses only, not ports. ARP resolves an IP address to a MAC address on the local link, which is not name resolution."
    },
    {
      "id": "e2-q19",
      "domain": 6,
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A shop starts the month with 10 units at 100 yen each. It buys 20 units at 130 yen, sells 15 units, buys 10 units at 150 yen, and sells 15 units. What is the value of the ending inventory under the first-in first-out (先入先出法) method and under the moving average (移動平均法) method?",
      "options": [
        "FIFO 1,320 yen; moving average 1,500 yen",
        "FIFO 1,500 yen; moving average 1,200 yen",
        "FIFO 1,000 yen; moving average 1,320 yen",
        "FIFO 1,500 yen; moving average 1,320 yen"
      ],
      "answer": [
        3
      ],
      "explanation": "Ending stock is 10 + 20 − 15 + 10 − 15 = 10 units. FIFO: the oldest units are sold first, so the 10 remaining are the last purchase at 150 yen = 1,500 yen. Moving average: after the first purchase, (1,000 + 2,600) ÷ 30 = 120 yen; 15 units remain worth 1,800; after the second purchase, (1,800 + 1,500) ÷ 25 = 132 yen; 10 units remain = 1,320 yen. Swapping the two figures is the most common slip."
    },
    {
      "id": "e2-q20",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A DBMS takes a checkpoint at time t1 and the system crashes (memory lost, disk intact) at time t2. T1 committed before t1. T2 started before t1 and committed between t1 and t2. T3 started after t1 and committed before t2. T4 started before t1 and had not committed at t2. T5 started after t1 and had not committed at t2. What must the restart procedure do?",
      "options": [
        "Roll forward T1, T2 and T3; roll back T4 and T5",
        "Roll forward T2 and T3; roll back T4 and T5; nothing for T1",
        "Roll forward T3 only; roll back T2, T4 and T5",
        "Roll back T4 only; nothing for the others"
      ],
      "answer": [
        1
      ],
      "explanation": "Updates of T1 were written to disk at the checkpoint and T1 committed, so it needs nothing. T2 and T3 committed after the checkpoint, so their later updates may exist only in the log and must be redone (roll forward / ロールフォワード). T4 and T5 never committed, so any of their updates that reached the database must be undone (roll back). Rolling back T2 is wrong because its commit was recorded in the log before the crash, and durability requires it to survive."
    },
    {
      "id": "e2-q21",
      "domain": 6,
      "skill": "6.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Company P outsources development of a system to vendor Q under a contract for work (請負契約). Q's engineers work at P's office. Which statement is correct?",
      "options": [
        "P may give daily work instructions directly to Q's engineers because they work at P's office",
        "P must not give work instructions directly to Q's engineers; instructions go through Q, which directs its own staff",
        "Q has no obligation to complete the deliverable; it is paid for the hours worked",
        "Under this contract, Q's engineers are legally P's employees while on site"
      ],
      "answer": [
        1
      ],
      "explanation": "Under 請負, the contractor promises a finished result and directs its own workers; the client giving direct instructions turns it into disguised contracting (偽装請負), which is illegal. Direct instructions are allowed under worker dispatch (労働者派遣), where the client (派遣先) commands the dispatched worker. Paying for hours without a completion duty describes a quasi-mandate (準委任) contract."
    },
    {
      "id": "e2-q22",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "In the middle of a two-week Scrum sprint, the product owner learns about a new high-priority feature request from a major customer. The current sprint goal is still valid. What is the appropriate handling in Scrum?",
      "options": [
        "Have the product owner add it to the current sprint backlog and tell the developers to finish it in this sprint",
        "Have the Scrum Master extend the sprint by one week to make room for it",
        "Cancel the sprint immediately and start a new one containing only the request",
        "Add the request to the product backlog and order it, so it can be considered at the next sprint planning"
      ],
      "answer": [
        3
      ],
      "explanation": "The product owner manages the product backlog, so new work goes there and is ordered by value; it is pulled into a sprint at sprint planning. The developers own the sprint backlog, and the sprint length is fixed, so forcing work in or extending the sprint breaks Scrum's rules. Cancelling a sprint is reserved for when the sprint goal becomes obsolete, which the scenario says is not the case."
    },
    {
      "id": "e2-q23",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "In a project team of 30 people, every pair of members can already talk confidentially. One new member joins and must be able to talk confidentially with each of the 30. How many additional keys are needed with common-key (symmetric) cryptography, and with public-key cryptography?",
      "options": [
        "31 shared keys; 31 key pairs",
        "435 shared keys; 31 key pairs",
        "465 shared keys; 2 key pairs",
        "30 shared keys with symmetric cryptography; 1 key pair (2 keys) with public-key cryptography"
      ],
      "answer": [
        3
      ],
      "explanation": "With symmetric keys every pair needs its own secret key, so the newcomer needs one new key with each existing member: 30 keys (the total grows from 30 × 29 ÷ 2 = 435 to 31 × 30 ÷ 2 = 465). With public-key cryptography each person needs only their own key pair, so the newcomer adds 1 pair (a public and a private key). 435 and 465 are totals, not the additional keys."
    },
    {
      "id": "e2-q24",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A 2.4 GHz processor runs a workload in which 50% of instructions are ALU operations (CPI 1), 30% are loads/stores (CPI 3) and 20% are branches (CPI 2). What is its performance in MIPS?",
      "options": [
        "1,200 MIPS",
        "800 MIPS",
        "About 1,333 MIPS",
        "2,400 MIPS"
      ],
      "answer": [
        2
      ],
      "explanation": "Average CPI = 0.5 × 1 + 0.3 × 3 + 0.2 × 2 = 0.5 + 0.9 + 0.4 = 1.8. MIPS = clock (in MHz) ÷ CPI = 2,400 ÷ 1.8 ≈ 1,333. 1,200 MIPS assumes the simple average CPI of 2 ((1 + 3 + 2) ÷ 3), which ignores the instruction mix; 800 MIPS divides by the largest CPI only."
    },
    {
      "id": "e2-q25",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A sensor controller stores readings as 8-bit two's complement (2の補数) integers. It adds A = 1010 0110 and B = 0011 1001 in 8-bit arithmetic. What is the result in decimal, and does overflow occur?",
      "options": [
        "223, with no overflow",
        "−33, with no overflow",
        "−33, with overflow, so the stored result is invalid",
        "−95, with no overflow"
      ],
      "answer": [
        1
      ],
      "explanation": "A = 1010 0110 is 166 as unsigned, so as two's complement it is 166 − 256 = −90. B = 0011 1001 = 57. −90 + 57 = −33, and the 8-bit sum 1101 1111 (223 unsigned) is indeed 223 − 256 = −33. Overflow can only happen when two numbers of the same sign are added and the sign of the result changes; here a negative and a positive number are added, so overflow is impossible. 223 is the unsigned reading of the bit pattern, not its two's complement value."
    },
    {
      "id": "e2-q26",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A ticket system charges by age: 0–12 child, 13–64 adult, 65 and over senior; negative ages are rejected as invalid. Which set of test values is the minimal set for boundary value analysis (境界値分析) of the age input, covering every boundary on both sides?",
      "options": [
        "−1, 0, 12, 13, 64, 65",
        "0, 12, 13, 64, 65",
        "−1, 6, 30, 80",
        "0, 13, 65"
      ],
      "answer": [
        0
      ],
      "explanation": "Each boundary between neighbouring classes needs the value on each side: invalid/child (−1 and 0), child/adult (12 and 13), adult/senior (64 and 65). That gives −1, 0, 12, 13, 64, 65. The set without −1 never tests that a negative age is rejected; −1, 6, 30, 80 is one representative per class, which is equivalence partitioning, not boundary value analysis."
    },
    {
      "id": "e2-q27",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "For the three inputs X, Y and Z, consider the logical expression (X AND NOT Y) OR (Y AND Z) OR (NOT X AND NOT Z). For how many of the 8 input combinations is the output 1?",
      "options": [
        "4",
        "6",
        "5",
        "7"
      ],
      "answer": [
        1
      ],
      "explanation": "Check each combination (X Y Z): 000 → NOT X AND NOT Z = 1; 001 → 0; 010 → NOT X AND NOT Z = 1; 011 → Y AND Z = 1; 100 → X AND NOT Y = 1; 101 → X AND NOT Y = 1; 110 → 0; 111 → Y AND Z = 1. Only 001 and 110 give 0, so the output is 1 for 6 combinations. Here the three terms happen not to overlap (2 + 2 + 2); in general overlapping terms must not be double-counted, so a truth table is the safe method."
    },
    {
      "id": "e2-q28",
      "domain": 5,
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A project has these activities (days, predecessors): A 3 (none), B 4 (none), C 5 (A), D 2 (A, B), E 6 (B), F 3 (C, D), G 4 (D, E). The project ends when F and G are both finished. What is the shortest project duration, and how much total float does activity C have?",
      "options": [
        "14 days; C has 0 days of float",
        "11 days; C has 3 days of float",
        "14 days; C has 6 days of float",
        "14 days; C has 3 days of float"
      ],
      "answer": [
        3
      ],
      "explanation": "Earliest finishes: A 3, B 4, C 3 + 5 = 8, D max(3, 4) + 2 = 6, E 4 + 6 = 10, F max(8, 6) + 3 = 11, G max(6, 10) + 4 = 14. Duration = 14 days, and the critical path (クリティカルパス) is B → E → G. Working backward, F must finish by 14, so it can start at 11; C must finish by 11, so its latest start is 6, while its earliest start is 3: float = 3 days. 11 days is only the length of path A → C → F."
    },
    {
      "id": "e2-q29",
      "domain": 6,
      "skill": "6.1.3",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which TWO statements about Japanese IT-related law are correct? Select TWO.",
      "options": [
        "A program written by an employee as part of the job and published under the company's name belongs to the company as author, unless a contract or work rules say otherwise",
        "Copyright protects programming languages, protocols and algorithms themselves",
        "Copyright arises only after the work is registered with the Agency for Cultural Affairs",
        "Logging in to a server with another person's ID and password without permission is an offence under the Unauthorized Computer Access Act even if no data is changed or taken",
        "The Act on the Protection of Personal Information applies only to businesses that hold records on more than 5,000 people"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "Work made in the course of duties and published under the employer's name is a work for hire (職務著作), so the company is the author. Using someone else's credentials without permission is itself unauthorised access (不正アクセス禁止法), regardless of damage. The Copyright Act explicitly excludes programming languages, rules such as protocols, and algorithms from protection; copyright arises automatically on creation without registration; and the 5,000-person threshold was abolished in 2017."
    },
    {
      "id": "e2-q30",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "Table SALES(store, month, amount) contains the rows (A, 3, 200), (A, 4, 150), (A, 5, 180), (B, 4, 300), (B, 6, 20), (C, 2, 500), (C, 5, 250), (D, 4, 100), (D, 5, 100), (D, 6, 100). Which stores appear in the result of: SELECT store, SUM(amount) FROM SALES WHERE month >= 4 GROUP BY store HAVING SUM(amount) > 300",
      "options": [
        "A, B and C",
        "A and B",
        "A, B and D",
        "A, B, C and D"
      ],
      "answer": [
        1
      ],
      "explanation": "WHERE runs first and removes rows with month < 4: (A, 3) and (C, 2). Group sums: A = 150 + 180 = 330, B = 300 + 20 = 320, C = 250, D = 300. HAVING keeps sums greater than 300, so A and B. C would appear only if the month filter were ignored (C's total would be 750), and D would appear only with >= 300."
    },
    {
      "id": "e2-q31",
      "domain": 1,
      "skill": "1.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A finance app must store some decimal fractions exactly in binary floating point, with no rounding error (誤差). Which TWO of these decimal values have a finite binary representation? Select TWO.",
      "options": [
        "0.1",
        "0.375",
        "0.8125",
        "0.7",
        "0.3"
      ],
      "answer": [
        1,
        2
      ],
      "explanation": "A decimal fraction is exact in binary only if it can be written as k ÷ 2^n. 0.375 = 3/8 = 0.011 in binary, and 0.8125 = 13/16 = 0.1101 in binary. 0.1 = 1/10, 0.7 = 7/10 and 0.3 = 3/10 all have a factor 5 in the denominator, so their binary expansions repeat forever and must be rounded. This is why money is often handled as integer yen or with decimal types."
    },
    {
      "id": "e2-q32",
      "domain": 3,
      "skill": "3.3.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A security engineer is explaining network defences to a new team. Which TWO statements are correct? Select TWO.",
      "options": [
        "An IDS connected to a mirror port automatically drops malicious packets before they reach the servers",
        "The database server holding customer records should be placed in the DMZ so that web servers can reach it quickly",
        "A WAF inspects the contents of HTTP requests and can block patterns such as SQL injection payloads",
        "Signature-based antivirus reliably detects zero-day malware for which no signature exists yet",
        "A packet-filtering firewall allows or blocks traffic based on header information such as IP addresses, port numbers and protocol"
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "A WAF works at the application layer and examines request bodies and parameters, and a packet filter decides from header fields. An IDS on a mirror port only sees copies of traffic and raises alerts; blocking inline is the job of an IPS. Sensitive databases belong in the internal network, with the DMZ reserved for publicly reachable servers. Signature-based detection by definition cannot recognise malware that has no signature yet."
    },
    {
      "id": "e2-q33",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A CPU has an L1 cache (access 2 ns, hit rate 90%), an L2 cache (access 10 ns, hit rate 80% of the accesses that miss L1) and main memory (access 60 ns). Use the model in which each access takes only the time of the level where the data is found. What is the effective access time (実効アクセス時間)?",
      "options": [
        "2.8 ns",
        "14.6 ns",
        "24.0 ns",
        "3.8 ns"
      ],
      "answer": [
        3
      ],
      "explanation": "Fractions: L1 hit 0.9; L2 hit 0.1 × 0.8 = 0.08; main memory 0.1 × 0.2 = 0.02. Effective time = 0.9 × 2 + 0.08 × 10 + 0.02 × 60 = 1.8 + 0.8 + 1.2 = 3.8 ns. 14.6 ns comes from using 0.2 instead of 0.02 for main memory (the 20% applies only to the 10% that missed L1), and 2.8 ns treats every L1 miss as an L2 hit, ignoring main memory."
    },
    {
      "id": "e2-q34",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A host is configured with the IP address 172.16.45.200 and the prefix /22. What are the network address and the broadcast address of its subnet?",
      "options": [
        "172.16.45.0 and 172.16.45.255",
        "172.16.44.0 and 172.16.47.255",
        "172.16.40.0 and 172.16.47.255",
        "172.16.44.0 and 172.16.44.255"
      ],
      "answer": [
        1
      ],
      "explanation": "/22 means the mask 255.255.252.0, so the third octet moves in blocks of 4 (0, 4, …, 40, 44, 48). 45 falls in the block 44–47. Network address = 172.16.44.0 and broadcast = 172.16.47.255, giving 2^10 − 2 = 1,022 usable hosts. 172.16.45.0/.255 is what a /24 would give."
    },
    {
      "id": "e2-q35",
      "domain": 1,
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "The array {29, 10, 14, 37, 13} is sorted in ascending order by selection sort (選択整列): each pass finds the smallest remaining element and swaps it into the next position from the left. What does the array look like after the first two passes?",
      "options": [
        "10, 14, 13, 29, 37",
        "10, 13, 14, 37, 29",
        "10, 14, 29, 37, 13",
        "10, 13, 29, 14, 37"
      ],
      "answer": [
        1
      ],
      "explanation": "Pass 1: the minimum is 10, swapped with 29 → 10, 29, 14, 37, 13. Pass 2: the minimum of the remaining part {29, 14, 37, 13} is 13, swapped with 29 → 10, 13, 14, 37, 29. The option 10, 14, 13, 29, 37 is the state after two passes of bubble sort, and 10, 14, 29, 37, 13 is the state after two passes of insertion sort."
    },
    {
      "id": "e2-q36",
      "domain": 6,
      "skill": "6.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A company sets four KPIs for its balanced scorecard (バランススコアカード): (1) return on equity, (2) customer repeat-purchase rate, (3) order-to-delivery lead time, (4) number of staff holding a cloud certification. Which perspectives do they belong to, in order?",
      "options": [
        "Financial, customer, internal business process, learning and growth",
        "Financial, internal business process, customer, learning and growth",
        "Customer, financial, learning and growth, internal business process",
        "Financial, customer, learning and growth, internal business process"
      ],
      "answer": [
        0
      ],
      "explanation": "ROE is a financial measure, repeat-purchase rate reflects customer loyalty, lead time measures how well internal processes work, and staff certifications build capability for the future, which is the learning and growth perspective. Lead time is sometimes mistaken for a customer measure because customers feel it, but it is a process performance indicator."
    },
    {
      "id": "e2-q37",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Three jobs arrive at time 0 in the order A, B, C with CPU times A = 6 ms, B = 2 ms and C = 4 ms. The OS uses round-robin scheduling with a time quantum of 2 ms and no switching overhead. What is the average turnaround time?",
      "options": [
        "About 6.67 ms",
        "About 9.33 ms",
        "About 7.33 ms",
        "About 8.67 ms"
      ],
      "answer": [
        3
      ],
      "explanation": "Timeline: A 0–2, B 2–4 (B done at 4), C 4–6, A 6–8, C 8–10 (C done at 10), A 10–12 (A done at 12). Average turnaround = (12 + 4 + 10) ÷ 3 = 26 ÷ 3 ≈ 8.67 ms. 6.67 ms is the result of shortest-job-first (B, C, A finishing at 2, 6, 12), which round robin does not do."
    },
    {
      "id": "e2-q38",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A table ORDER_LINE(order_no, product_code, product_name, quantity, order_date, customer_no, customer_name) has the primary key (order_no, product_code). All values are atomic. Which statement describes its normal form (正規形)?",
      "options": [
        "It is in 2NF but not 3NF, because customer_name depends on customer_no",
        "It is in 1NF but not 2NF, because product_name and order_date depend on only part of the key",
        "It is in 3NF, because every column depends on the primary key",
        "It is not in 1NF, because it has a composite primary key"
      ],
      "answer": [
        1
      ],
      "explanation": "2NF requires no partial functional dependency on part of a composite key. product_name depends only on product_code, and order_date and customer_no depend only on order_no, so the table violates 2NF while being in 1NF (atomic values). The transitive dependency order_no → customer_no → customer_name is also present, but a table must satisfy 2NF before 3NF is even considered, so the 2NF-but-not-3NF option is wrong. A composite key has nothing to do with 1NF."
    },
    {
      "id": "e2-q39",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Keys are inserted into an empty binary search tree (2分探索木) in the order 42, 17, 63, 8, 25, 51, 70, 21, 30. Key 17 is then deleted, and because it has two children it is replaced by its in-order successor. Which key takes the place of 17?",
      "options": [
        "21",
        "25",
        "8",
        "30"
      ],
      "answer": [
        0
      ],
      "explanation": "The tree is: root 42; left child 17 (children 8 and 25); right child 63 (children 51 and 70); 21 is the left child of 25 and 30 is the right child of 25. The in-order successor of 17 is the smallest key in its right subtree: go to 25, then as far left as possible, reaching 21. 25 is the root of the right subtree but not its smallest key. 8 is the largest key of the left subtree, which is the in-order predecessor, the alternative rule the question does not use."
    },
    {
      "id": "e2-q40",
      "domain": 2,
      "skill": "2.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "An infrastructure team is choosing a RAID level for a file server. Which TWO statements are correct? Select TWO.",
      "options": [
        "RAID 0 improves both speed and fault tolerance by striping data",
        "RAID 5 built from four 2 TB disks gives about 6 TB of usable space and keeps working if any one disk fails",
        "RAID 1 built from two 4 TB disks gives 8 TB of usable space",
        "RAID 5 writes all parity to one dedicated parity disk",
        "RAID 6 keeps the data even if any two disks fail at the same time"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "RAID 5 spreads parity across all disks and loses one disk's worth of capacity: 4 × 2 TB − 2 TB = 6 TB, surviving one failure. RAID 6 keeps two independent parities, so it survives two simultaneous failures. RAID 0 is striping only and has no redundancy at all; RAID 1 mirrors, so two 4 TB disks give 4 TB; a single dedicated parity disk describes RAID 4, not RAID 5."
    },
    {
      "id": "e2-q41",
      "domain": 7,
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The function below is called as `f(4050)`. What value does it return? Integer ÷ integer truncates toward zero.\n`○ function f(integer: n) → integer`\n`  integer: r ← 0`\n`  while (n > 0)`\n`    r ← r × 10 + n mod 10`\n`    n ← n ÷ 10`\n`  endwhile`\n`  return r`",
      "options": [
        "504",
        "5040",
        "4050",
        "54"
      ],
      "answer": [
        0
      ],
      "explanation": "Each loop takes the last digit of n and appends it to r. n = 4050: r = 0, n = 405; n = 405: r = 5, n = 40; n = 40: r = 50, n = 4; n = 4: r = 504, n = 0, loop ends. The function reverses the digits, and the trailing zero of 4050 becomes a leading zero, which disappears in an integer, so the result is 504, not 0504 or 5040."
    },
    {
      "id": "e2-q42",
      "domain": 7,
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "After the procedure below finishes, what are the values of x and s? Arrays index from 1.\n`○ procedure chase()`\n`  integer array: a ← {4, 1, 5, 2, 3}`\n`  integer: x ← 1`\n`  integer: s ← 0`\n`  for (i from 1 to 4 step 1)`\n`    x ← a[x]`\n`    s ← s + x`\n`  endfor`",
      "options": [
        "x = 4, s = 11",
        "x = 1, s = 7",
        "x = 4, s = 12",
        "x = 2, s = 11"
      ],
      "answer": [
        0
      ],
      "explanation": "Trace table: i = 1: x = a[1] = 4, s = 4; i = 2: x = a[4] = 2, s = 6; i = 3: x = a[2] = 1, s = 7; i = 4: x = a[1] = 4, s = 11. The values follow the cycle 1 → 4 → 2 → 1, so after four steps x is back at 4 and s = 4 + 2 + 1 + 4 = 11. x = 1, s = 7 is the state after only three iterations."
    },
    {
      "id": "e2-q43",
      "domain": 7,
      "skill": "7.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "The function below performs binary search on an ascending array d. With d = {3, 8, 12, 17, 21, 26, 30, 34, 41, 47}, what are the return values of `find(d, 26)` and `find(d, 45)`? Integer ÷ integer truncates toward zero.\n`○ function find(integer array: d, integer: key) → integer`\n`  integer: lo ← 1`\n`  integer: hi ← length(d)`\n`  integer: mid`\n`  integer: steps ← 0`\n`  while (lo ≤ hi)`\n`    steps ← steps + 1`\n`    mid ← (lo + hi) ÷ 2`\n`    if (d[mid] = key)`\n`      return steps`\n`    elseif (d[mid] < key)`\n`      lo ← mid + 1`\n`    else`\n`      hi ← mid − 1`\n`    endif`\n`  endwhile`\n`  return −steps`",
      "options": [
        "3 and −3",
        "2 and −4",
        "3 and −4",
        "4 and −4"
      ],
      "answer": [
        2
      ],
      "explanation": "find(d, 26): mid = 5 (21 < 26, lo = 6); mid = 8 (34 > 26, hi = 7); mid = 6 (26 found) → returns 3. find(d, 45): mid = 5 (21, lo = 6); mid = 8 (34, lo = 9); mid = 9 (41, lo = 10); mid = 10 (47 > 45, hi = 9); now lo > hi, so the loop ends and −4 is returned. Stopping one step early on the absent key (−3) misses the final comparison with 47."
    },
    {
      "id": "e2-q44",
      "domain": 7,
      "skill": "7.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "The recursive function below is called as `m(7, 13)`. What value does it return, and how many times in total is m called (including the first call)? Integer ÷ integer truncates toward zero.\n`○ function m(integer: a, integer: b) → integer`\n`  if (b = 0)`\n`    return 0`\n`  elseif (b mod 2 = 0)`\n`    return m(a + a, b ÷ 2)`\n`  else`\n`    return m(a + a, b ÷ 2) + a`\n`  endif`",
      "options": [
        "91, called 4 times",
        "84, called 5 times",
        "98, called 4 times",
        "91, called 5 times"
      ],
      "answer": [
        3
      ],
      "explanation": "The calls are m(7, 13) → m(14, 6) → m(28, 3) → m(56, 1) → m(112, 0): 5 calls. Returning: m(112, 0) = 0; m(56, 1) = 0 + 56 = 56; m(28, 3) = 56 + 28 = 84; m(14, 6) = 84 (even, nothing added); m(7, 13) = 84 + 7 = 91. This is multiplication by doubling and halving (7 × 13 = 91). 84 forgets to add a in the outermost call; 4 calls forgets the final call with b = 0."
    },
    {
      "id": "e2-q45",
      "domain": 7,
      "skill": "7.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "At a trading company, a sales employee's laptop suddenly shows a message demanding payment in cryptocurrency, and files on the laptop and on a shared network drive have unreadable extensions. The company's security policy has a CSIRT and an incident response procedure. What should the employee do FIRST?",
      "options": [
        "Disconnect the laptop from the network (unplug the LAN cable, turn off Wi-Fi) without shutting it down, and report to the CSIRT following the procedure",
        "Pay the ransom quickly to limit business downtime, then report afterwards",
        "Shut the laptop down immediately and reinstall the OS so work can resume",
        "Copy the backup files from the shared drive onto the laptop to restore the documents straight away"
      ],
      "answer": [
        0
      ],
      "explanation": "The first priority is to stop the spread (here to the shared drive) and to preserve evidence, so the laptop should be isolated from the network while left powered on (memory contents can help analysis), and the CSIRT informed so it can coordinate. Shutting down and reinstalling destroys evidence and does not contain other infected machines. Restoring backups onto a still-infected machine risks encrypting them too, and paying the ransom guarantees nothing and funds criminals."
    },
    {
      "id": "e2-q46",
      "domain": 7,
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The function below is called as `g(84, 36)`. What value does it return, and how many times is the body of the while loop executed?\n`○ function g(integer: a, integer: b) → integer`\n`  integer: count ← 0`\n`  while (a ≠ b)`\n`    if (a > b)`\n`      a ← a − b`\n`    else`\n`      b ← b − a`\n`    endif`\n`    count ← count + 1`\n`  endwhile`\n`  return a`",
      "options": [
        "Returns 12; loop body runs 3 times",
        "Returns 6; loop body runs 4 times",
        "Returns 12; loop body runs 4 times",
        "Returns 12; loop body runs 5 times"
      ],
      "answer": [
        2
      ],
      "explanation": "Trace (a, b): (84, 36) → a = 48 (1) → a = 12 (2) → b = 24 (3) → b = 12 (4); now a = b, so the loop stops and 12 is returned. The function computes the greatest common divisor by repeated subtraction: gcd(84, 36) = 12. 6 is a common divisor but not the greatest."
    },
    {
      "id": "e2-q47",
      "domain": 7,
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "The procedure below scans the array d. What are the values of cur and best when the loop has finished?\n`○ procedure scan()`\n`  integer array: d ← {5, −2, 4, −6, 3, 1}`\n`  integer: best ← d[1]`\n`  integer: cur ← 0`\n`  for (i from 1 to length(d) step 1)`\n`    if (cur + d[i] > d[i])`\n`      cur ← cur + d[i]`\n`    else`\n`      cur ← d[i]`\n`    endif`\n`    if (cur > best)`\n`      best ← cur`\n`    endif`\n`  endfor`",
      "options": [
        "cur = 7, best = 7",
        "cur = 5, best = 7",
        "cur = 4, best = 7",
        "cur = 5, best = 5"
      ],
      "answer": [
        1
      ],
      "explanation": "cur is the best sum of a run of consecutive elements that ends at position i, and best is the largest cur seen. i = 1: cur = 5 (0 + 5 > 5 is false, so cur = 5), best = 5; i = 2: cur = 3; i = 3: cur = 7, best = 7; i = 4: 7 − 6 = 1 > −6, cur = 1; i = 5: cur = 4; i = 6: cur = 5. So cur = 5 and best = 7 (the run 5, −2, 4). cur = 4 is its value one step too early."
    },
    {
      "id": "e2-q48",
      "domain": 7,
      "skill": "7.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "The procedure below sorts array d by insertion sort. It must sort in **ascending** order and be **stable** (elements with equal keys keep their original order). Which combination fills blanks [a] and [b]? Assume `and` does not evaluate its right side when the left side is false.\n`○ procedure insertionSort(integer array: d)`\n`  integer: key`\n`  integer: j`\n`  for (i from 2 to length(d) step 1)`\n`    key ← d[i]`\n`    j ← i − 1`\n`    while (j ≥ 1 and [a])`\n`      d[j + 1] ← d[j]`\n`      j ← j − 1`\n`    endwhile`\n`    [b]`\n`  endfor`",
      "options": [
        "[a] d[j] ≥ key, [b] d[j + 1] ← key",
        "[a] d[j] > key, [b] d[j + 1] ← key",
        "[a] d[j] < key, [b] d[j + 1] ← key",
        "[a] d[j] > key, [b] d[j] ← key",
        "[a] d[j + 1] > key, [b] d[j] ← key"
      ],
      "answer": [
        1
      ],
      "explanation": "Elements larger than key shift one place right, and key goes into the gap at j + 1, the position just after the first element that is not larger. Using d[j] ≥ key also sorts ascending, but it moves key in front of equal elements, so equal keys swap order and the sort is no longer stable. d[j] < key sorts descending, and writing key to d[j] overwrites an element that was not moved (and d[0] when j reaches 0)."
    },
    {
      "id": "e2-q49",
      "domain": 7,
      "skill": "7.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "The function below evaluates an expression in reverse Polish notation using a stack. `push(st, v)` puts v on top of st, `pop(st)` removes and returns the top value, and `isNumber(s)` is true when s is a number. For t = {\"5\", \"1\", \"2\", \"+\", \"4\", \"×\", \"+\", \"3\", \"−\"}, what is the return value, and what is the largest number of values on the stack at any moment?\n`○ function evalRPN(string array: t) → integer`\n`  integer array: st ← {}   // empty stack`\n`  integer: x`\n`  integer: y`\n`  for (i from 1 to length(t) step 1)`\n`    if (isNumber(t[i]))`\n`      push(st, toInteger(t[i]))`\n`    else`\n`      y ← pop(st)`\n`      x ← pop(st)`\n`      if (t[i] = \"+\")`\n`        push(st, x + y)`\n`      elseif (t[i] = \"−\")`\n`        push(st, x − y)`\n`      else`\n`        push(st, x × y)`\n`      endif`\n`    endif`\n`  endfor`\n`  return pop(st)`",
      "options": [
        "Returns −14; at most 3 values",
        "Returns 14; at most 4 values",
        "Returns 20; at most 3 values",
        "Returns 14; at most 3 values"
      ],
      "answer": [
        3
      ],
      "explanation": "Stack trace: 5 → [5]; 1 → [5, 1]; 2 → [5, 1, 2] (3 values); + → [5, 3]; 4 → [5, 3, 4] (3 values); × → [5, 12]; + → [17]; 3 → [17, 3]; − → [14]. The expression is 5 + (1 + 2) × 4 − 3 = 14, and the stack never holds more than 3 values. −14 results from computing y − x instead of x − y: the first value popped is the right-hand operand."
    },
    {
      "id": "e2-q50",
      "domain": 7,
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "What are the return values of `h(1)` and `h(20)` for the function below? Integer ÷ integer truncates toward zero.\n`○ function h(integer: n) → integer`\n`  integer: k ← 0`\n`  do`\n`    n ← n ÷ 2`\n`    k ← k + 1`\n`  while (n > 1)`\n`  return k`",
      "options": [
        "0 and 4",
        "1 and 5",
        "1 and 4",
        "0 and 5"
      ],
      "answer": [
        2
      ],
      "explanation": "A do … while loop runs its body once before testing the condition. h(1): n = 0, k = 1, then 0 > 1 is false, so 1 is returned (a while loop with the test first would return 0). h(20): n = 10 (k = 1), 5 (k = 2), 2 (k = 3), 1 (k = 4); 1 > 1 is false, so 4 is returned."
    },
    {
      "id": "e2-q51",
      "domain": 7,
      "skill": "7.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A manufacturer keeps HR files in a file-server folder /HR with subfolders /HR/payroll, /HR/evaluations and /HR/recruiting. Access is controlled by groups. An external recruiting consultant will help for two weeks and needs to read, but not change, the documents in /HR/recruiting only. Which setup best follows the principle of least privilege (最小権限の原則)?",
      "options": [
        "Add the consultant's account to the existing HR staff group, which has read and write permission on all of /HR",
        "Let the consultant use the HR manager's account during the two weeks so no new account is needed",
        "Give the consultant read-only permission on /HR and its subfolders, and ask them not to open payroll or evaluations",
        "Create a personal account for the consultant with an expiry date two weeks ahead, and add it to a group that has read-only permission on /HR/recruiting only"
      ],
      "answer": [
        3
      ],
      "explanation": "Least privilege means granting only the access needed, only for as long as it is needed: read-only, one subfolder, a personal account (so actions are traceable) with an automatic expiry. The HR staff group grants write access and sensitive folders; sharing the manager's account destroys accountability; and read access to all of /HR relies on a promise instead of a technical control."
    },
    {
      "id": "e2-q52",
      "domain": 7,
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "The function below is called as `f(5)`. What value does it return?\n`○ function f(integer: n) → integer`\n`  integer: a ← 0`\n`  integer: b ← 1`\n`  integer: t`\n`  for (i from 1 to n step 1)`\n`    t ← a + 2 × b`\n`    a ← b`\n`    b ← t`\n`  endfor`\n`  return a`",
      "options": [
        "70",
        "12",
        "29",
        "41"
      ],
      "answer": [
        2
      ],
      "explanation": "Trace (a, b) after each iteration: i = 1: t = 0 + 2 = 2 → (1, 2); i = 2: t = 1 + 4 = 5 → (2, 5); i = 3: t = 2 + 10 = 12 → (5, 12); i = 4: t = 5 + 24 = 29 → (12, 29); i = 5: t = 12 + 58 = 70 → (29, 70). The function returns a = 29. 70 is the value of b, and 12 is a after only four iterations."
    },
    {
      "id": "e2-q53",
      "domain": 7,
      "skill": "7.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "The function below sorts d in ascending order by bubble sort and returns the number of passes of the outer loop. What are the return values for d = {6, 1, 2, 3, 4, 5} and for d = {2, 3, 4, 5, 6, 1}?\n`○ function bubble(integer array: d) → integer`\n`  integer: passes ← 0`\n`  integer: last ← length(d)`\n`  integer: tmp`\n`  boolean: swapped ← true`\n`  while (swapped)`\n`    swapped ← false`\n`    passes ← passes + 1`\n`    for (i from 1 to last − 1 step 1)`\n`      if (d[i] > d[i + 1])`\n`        tmp ← d[i]`\n`        d[i] ← d[i + 1]`\n`        d[i + 1] ← tmp`\n`        swapped ← true`\n`      endif`\n`    endfor`\n`    last ← last − 1`\n`  endwhile`\n`  return passes`",
      "options": [
        "2 and 6",
        "1 and 5",
        "2 and 5",
        "6 and 2"
      ],
      "answer": [
        0
      ],
      "explanation": "{6, 1, 2, 3, 4, 5}: in pass 1 the 6 bubbles all the way to the end, giving a sorted array; pass 2 makes no swap, so swapped stays false and 2 is returned. {2, 3, 4, 5, 6, 1}: the 1 moves only one position left per pass, so passes 1 to 5 each make a swap; pass 6 makes none (its inner loop is empty) and 6 is returned. A large value near the front moves fast, a small value near the end moves slowly. 1 and 5 forget the final pass that confirms no swap happened."
    },
    {
      "id": "e2-q54",
      "domain": 7,
      "skill": "7.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A queue (キュー) of up to 5 integers is stored in a circular array q (indexes 1 to 5). head is the index of the front element and count is the number of stored elements. Which combination fills blanks [a] and [b] so that enqueue and dequeue work correctly however many times they are called? (dequeue is only called when count > 0.)\n`integer array: q ← {0, 0, 0, 0, 0}`\n`integer: head ← 1`\n`integer: count ← 0`\n``\n`○ procedure enqueue(integer: x)`\n`  if (count = 5)`\n`    return   // full: ignore x`\n`  endif`\n`  q[[a]] ← x`\n`  count ← count + 1`\n``\n`○ function dequeue() → integer`\n`  integer: v ← q[head]`\n`  head ← [b]`\n`  count ← count − 1`\n`  return v`",
      "options": [
        "[a] (head + count) mod 5, [b] (head + 1) mod 5",
        "[a] head + count, [b] head + 1",
        "[a] (head + count − 1) mod 5 + 1, [b] head mod 5 + 1",
        "[a] (head + count − 1) mod 5 + 1, [b] (head + 1) mod 5",
        "[a] (head + count) mod 5 + 1, [b] head mod 5 + 1"
      ],
      "answer": [
        2
      ],
      "explanation": "The next free slot is count places after head, wrapped into 1 to 5: (head + count − 1) mod 5 + 1 (for head = 1, count = 0 it is 1; for head = 4, count = 2 it is 1 again after wrapping). Advancing head also wraps: head mod 5 + 1 turns 5 into 1. (head + 1) mod 5 and (head + count) mod 5 can produce index 0, which does not exist; head + count runs past 5; and (head + count) mod 5 + 1 leaves slot 1 empty on the first enqueue, so dequeue returns the wrong value."
    },
    {
      "id": "e2-q55",
      "domain": 7,
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The function below should return how many elements are strictly greater than the element just before them; for example `rises({4, 7, 7, 9, 2, 5})` must return 3. Which combination fills blanks [a] and [b]? Arrays index from 1.\n`○ function rises(integer array: d) → integer`\n`  integer: c ← 0`\n`  for (i from [a] to length(d) step 1)`\n`    if ([b])`\n`      c ← c + 1`\n`    endif`\n`  endfor`\n`  return c`",
      "options": [
        "[a] 2, [b] d[i − 1] > d[i]",
        "[a] 1, [b] d[i] > d[i − 1]",
        "[a] 1, [b] d[i] > d[i + 1]",
        "[a] 2, [b] d[i] > d[i − 1]"
      ],
      "answer": [
        3
      ],
      "explanation": "Each element from the second onward is compared with its predecessor, so i starts at 2 and the test is d[i] > d[i − 1]. For {4, 7, 7, 9, 2, 5} the rises are 4→7, 7→9 and 2→5 (7→7 is not strictly greater), giving 3. d[i − 1] > d[i] counts falls (1 here). Starting at 1 reads d[0], and d[i + 1] with i running to length(d) reads past the end; both indexes do not exist."
    },
    {
      "id": "e2-q56",
      "domain": 7,
      "skill": "7.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A mail-order company must send a spreadsheet containing 3,000 customers' names, addresses and purchase histories to a delivery partner to which it has outsourced shipping. The partner has signed a contract covering the handling of personal information. Which way of sending the file is most appropriate?",
      "options": [
        "Upload it to the company-approved file-transfer service, restrict access to the partner's named accounts, set an expiry date, and keep the download log",
        "Attach it as a password-protected ZIP file and send the password in a second email from the same account a minute later",
        "Upload it to an employee's personal cloud storage and send the partner a public link",
        "Delete the names column and send the rest by ordinary email, since addresses and purchase histories alone are not personal information"
      ],
      "answer": [
        0
      ],
      "explanation": "A controlled transfer service limits who can download, removes the file automatically and leaves an audit trail, which supports the company's duty to supervise its contractor (委託先の監督) under the personal information protection law. A ZIP password sent through the same channel (the so-called PPAP practice) gives little protection, because anyone who can read the first email can usually read the second. Personal cloud storage with a public link is uncontrolled, and an address with a purchase history can still identify a person."
    },
    {
      "id": "e2-q57",
      "domain": 7,
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "The function below is called as `cnt(6)`. What value does it return?\n`○ function cnt(integer: n) → integer`\n`  integer: c ← 0`\n`  for (i from 1 to n step 1)`\n`    for (j from i to n step i)`\n`      c ← c + 1`\n`    endfor`\n`  endfor`\n`  return c`",
      "options": [
        "14",
        "21",
        "12",
        "15"
      ],
      "answer": [
        0
      ],
      "explanation": "For each i the inner loop visits j = i, 2i, 3i, … up to n, which is n ÷ i times (truncated). For n = 6: i = 1 → 6, i = 2 → 3, i = 3 → 2, i = 4 → 1, i = 5 → 1, i = 6 → 1. Total = 6 + 3 + 2 + 1 + 1 + 1 = 14. 21 is what you get if the inner loop stepped by 1 (6 + 5 + 4 + 3 + 2 + 1)."
    },
    {
      "id": "e2-q58",
      "domain": 7,
      "skill": "7.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Keys are stored in a hash table of 7 slots (index 1 to 7, 0 means empty) with linear probing. The procedure below is called with 15, 22, 8, 29 and 10, in that order. In which slot is 10 stored, and how many occupied slots are examined before it is stored?\n`integer array: table ← {0, 0, 0, 0, 0, 0, 0}`\n``\n`○ procedure insert(integer: key)`\n`  integer: h ← key mod 7 + 1`\n`  while (table[h] ≠ 0)`\n`    h ← h mod 7 + 1`\n`  endwhile`\n`  table[h] ← key`",
      "options": [
        "Slot 4; 0 occupied slots examined",
        "Slot 6; 2 occupied slots examined",
        "Slot 6; 3 occupied slots examined",
        "Slot 5; 1 occupied slot examined"
      ],
      "answer": [
        1
      ],
      "explanation": "15, 22, 8 and 29 all give 15 mod 7 + 1 = 2 (a collision cluster): 15 → slot 2, 22 → slot 3, 8 → slot 4, 29 → slot 5. 10 mod 7 + 1 = 4; slot 4 (holding 8) and slot 5 (holding 29) are occupied, so 10 goes into slot 6 after examining 2 occupied slots. Slot 4 would be right only if the table were empty; this shows how clustering makes even keys with a different hash value probe further."
    },
    {
      "id": "e2-q59",
      "domain": 7,
      "skill": "7.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A singly linked list is stored in two arrays: val holds the data and nxt holds the index of the next node (0 marks the end). After the code below runs, what is the order of the values when the list is followed from head?\n`string array: val ← {\"P\", \"Q\", \"R\", \"S\", \"T\"}`\n`integer array: nxt ← {4, 0, 2, 5, 3}`\n`integer: head ← 1`\n`integer: p ← head`\n`while (val[nxt[p]] ≠ \"R\")`\n`  p ← nxt[p]`\n`endwhile`\n`nxt[p] ← nxt[nxt[p]]`",
      "options": [
        "P, S, T, R, Q",
        "P, Q, S, T",
        "P, S, T, Q",
        "P, S, Q"
      ],
      "answer": [
        2
      ],
      "explanation": "Following nxt from head: 1 (P) → 4 (S) → 5 (T) → 3 (R) → 2 (Q) → 0, so the list is P, S, T, R, Q. The loop stops at the node whose next node holds R, which is node 5 (T). Setting nxt[5] ← nxt[3] = 2 makes T point straight to Q, unlinking R. The result is P, S, T, Q. P, S, T, R, Q is the list before the deletion, and P, Q, S, T reads the val array in index order instead of following the links."
    },
    {
      "id": "e2-q60",
      "domain": 7,
      "skill": "7.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A company's cloud groupware locks an account after 5 consecutive failed logins. The security team reviews one night's authentication log: between 01:00 and 03:00, a few hundred different user IDs each had exactly 2 failed logins, all attempts used the same few passwords such as \"Winter2026!\", and the source IP addresses changed every few minutes. Three accounts then logged in successfully. Which countermeasure best prevents this type of attack from succeeding in future?",
      "options": [
        "Lower the lockout threshold from 5 to 3 consecutive failures",
        "Require multi-factor authentication for all logins, and block commonly used passwords when users set a password",
        "Add each source IP address seen in the log to the firewall's block list",
        "Force all users to change their passwords every 30 days"
      ],
      "answer": [
        1
      ],
      "explanation": "The pattern (many accounts, very few tries per account, common passwords, rotating IPs) is password spraying. It is designed to stay under per-account lockout, so lowering the threshold to 3 still lets 2 tries per account through; blocking IPs fails because the attacker keeps changing them. MFA stops a correct but stolen password from being enough, and banning common passwords removes the guesses the attack depends on. Frequent forced changes tend to produce predictable passwords like \"Winter2026!\" and do not stop the attack."
    }
  ]
});
