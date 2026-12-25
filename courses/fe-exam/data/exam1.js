/* Practice exam 1. The official FE format (科目A-style then 科目B-style) with all-new questions.
   `domain` is the domain number of each question. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "Practice Exam 1",
  "durationMinutes": 160,
  "description": "60 questions in 160 minutes: 40 科目A-style multiple-choice questions across the technology, management and strategy areas, then 20 科目B-style questions (16 pseudo-language traces, 4 security scenarios). Aim for 60%+ on each part.",
  "questions": [
    {
      "id": "e1-q1", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "A sensor stores temperature readings as 8-bit signed integers in two's complement (2の補数). One reading is the bit pattern 11010110. What decimal value does it represent?",
      "options": ["−42", "−86", "−41", "214"],
      "answer": [0],
      "explanation": "Read as unsigned, 11010110 is 128 + 64 + 16 + 4 + 2 = 214; in 8-bit two's complement a leading 1 means subtract 256, so 214 − 256 = −42 (check: invert 00101001 and add 1 to get 00101010 = 42). −86 is what you get by treating the top bit as a plain sign bit (sign and magnitude), and −41 is the one's complement reading."
    },
    {
      "id": "e1-q2", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "A branch office PC has IP address 192.168.10.77 with subnet mask 255.255.255.224. What is the broadcast address of the subnet this PC belongs to?",
      "options": ["192.168.10.63", "192.168.10.95", "192.168.10.127", "192.168.10.79"],
      "answer": [1],
      "explanation": "255.255.255.224 is /27, so each subnet has 256 − 224 = 32 addresses: 0–31, 32–63, 64–95, and so on. 77 falls in 64–95, so the network address is 192.168.10.64 and the broadcast address (host part all 1s) is 192.168.10.95. 192.168.10.63 is the broadcast of the previous block, and .127 would be correct only for a /26 mask."
    },
    {
      "id": "e1-q3", "domain": 6, "skill": "6.1.1", "type": "single", "difficulty": "hard",
      "question": "Last year a company had sales of 10,000 million yen, variable costs of 6,000 million yen and fixed costs of 3,000 million yen. Assuming the variable cost ratio and fixed costs stay the same, what sales (in million yen) are needed to make an operating profit of 1,200 million yen?",
      "options": ["7,500", "7,000", "10,500", "4,200"],
      "answer": [2],
      "explanation": "Variable cost ratio = 6,000 ÷ 10,000 = 0.6, so each yen of sales contributes 0.4 yen (限界利益率). Required sales = (fixed costs + target profit) ÷ 0.4 = (3,000 + 1,200) ÷ 0.4 = 10,500. 7,500 is only the break-even point (3,000 ÷ 0.4), and 7,000 comes from wrongly dividing by the variable cost ratio 0.6 instead of the contribution ratio."
    },
    {
      "id": "e1-q4", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "A processor runs at 1.6 GHz. In a benchmark, 60% of instructions take 1 clock cycle, 30% take 3 cycles and 10% take 5 cycles. What is the processor's performance in MIPS for this instruction mix?",
      "options": ["533", "1,600", "320", "800"],
      "answer": [3],
      "explanation": "Average CPI = 0.6 × 1 + 0.3 × 3 + 0.1 × 5 = 0.6 + 0.9 + 0.5 = 2.0 cycles per instruction. MIPS = clock rate ÷ CPI ÷ 10^6 = 1,600 × 10^6 ÷ 2.0 ÷ 10^6 = 800. 533 comes from averaging the three CPI values without weighting them (1,600 ÷ 3), which ignores how often each instruction type occurs."
    },
    {
      "id": "e1-q5", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "easy",
      "question": "An online insurance form accepts the applicant's age as an integer and treats 18 to 65 inclusive as valid; anything else is rejected. Using boundary value analysis (境界値分析), which set of test inputs is the most appropriate?",
      "options": ["17, 18, 65, 66", "18, 40, 65", "0, 18, 65, 100", "17, 40, 66"],
      "answer": [0],
      "explanation": "Boundary value analysis tests the values on each edge of the valid range and the nearest invalid values just outside it: 17 and 18 at the lower edge, 65 and 66 at the upper edge. Sets with 40 or 100 are picking representative values from each class, which is equivalence partitioning (同値分割); 17, 40, 66 misses the valid boundaries 18 and 65, where off-by-one mistakes such as writing < instead of ≤ show up."
    },
    {
      "id": "e1-q6", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "Alice sends a contract file to Bob. She wants Bob to be able to confirm that the file really came from her and was not altered, and she wants nobody but Bob to be able to read it. Using public-key cryptography, which keys should she use to sign the file and to encrypt it?",
      "options": [
        "Sign with Alice's public key; encrypt with Bob's private key",
        "Sign with Alice's private key; encrypt with Bob's public key",
        "Sign with Bob's public key; encrypt with Alice's private key",
        "Sign with Alice's private key; encrypt with Alice's public key"
      ],
      "answer": [1],
      "explanation": "A digital signature is made with the sender's private key (only Alice has it) and checked by anyone with Alice's public key. For confidentiality the data is encrypted with the recipient's public key, so only Bob's private key can decrypt it. Encrypting with Alice's own public key would mean only Alice could decrypt it, and Bob's private key is never available to Alice."
    },
    {
      "id": "e1-q7", "domain": 5, "skill": "5.1.1", "type": "single", "difficulty": "hard",
      "question": "A system migration has these activities (duration in days, predecessors): A 3 (none), B 5 (none), C 4 (after A), D 3 (after B), E 6 (after C and D), F 4 (after B). The project ends when both E and F are finished. What is the shortest project duration, and how many days of slack (float) does activity C have?",
      "options": ["13 days; 0 days", "14 days; 5 days", "14 days; 1 day", "15 days; 1 day"],
      "answer": [2],
      "explanation": "Paths: A–C–E = 3 + 4 + 6 = 13, B–D–E = 5 + 3 + 6 = 14, B–F = 5 + 4 = 9, so the critical path is B–D–E and the project takes 14 days. E cannot start until day 8 (end of D), while C finishes at day 7 at the earliest, so C can slip 1 day. 5 days is the slack of F (it may finish as late as day 14 but can finish on day 9), not of C."
    },
    {
      "id": "e1-q8", "domain": 1, "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A tray holds 8 parts, of which 3 are defective. An inspector picks 2 parts at random without putting the first one back. What is the probability that both parts are good?",
      "options": ["25/64", "15/28", "3/28", "5/14"],
      "answer": [3],
      "explanation": "Without replacement: P(first good) = 5/8, then P(second good) = 4/7, so P = 5/8 × 4/7 = 20/56 = 5/14. 25/64 assumes the first part is put back (5/8 × 5/8), 15/28 is the probability of exactly one defective (2 × 5/8 × 3/7), and 3/28 is the probability that both are defective."
    },
    {
      "id": "e1-q9", "domain": 2, "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "An order system consists of two application servers A (availability 0.9) and B (availability 0.8) running in parallel, so the service works if at least one is up, followed in series by a database server C (availability 0.95). What is the availability (稼働率) of the whole system?",
      "options": ["0.931", "0.684", "0.980", "0.855"],
      "answer": [0],
      "explanation": "Parallel part: 1 − (1 − 0.9) × (1 − 0.8) = 1 − 0.1 × 0.2 = 0.98. In series with C: 0.98 × 0.95 = 0.931. 0.684 treats all three as series (0.9 × 0.8 × 0.95), and 0.980 forgets that C is a single point of failure."
    },
    {
      "id": "e1-q10", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A table OrderDetail(order_no, product_code, product_name, quantity) has the primary key (order_no, product_code). All values are atomic, and product_name is determined by product_code alone. What is the highest normal form this table satisfies?",
      "options": [
        "None: it is not even in first normal form, because the key has two columns",
        "First normal form, but not second normal form",
        "Second normal form, but not third normal form",
        "Third normal form"
      ],
      "answer": [1],
      "explanation": "With atomic values and no repeating groups it is in 1NF. product_name depends on only part of the composite key (product_code), which is a partial functional dependency (部分関数従属), so it violates 2NF; product_name should move to a Product table. A two-column key is perfectly fine in 1NF, and 'not 3NF' would be about a transitive dependency between non-key columns, which is not the problem here."
    },
    {
      "id": "e1-q11", "domain": 6, "skill": "6.1.2", "type": "single", "difficulty": "easy",
      "question": "A company's smart-watch app sells in a market that grows about 25% a year, but the company's relative market share is small and the product needs heavy marketing investment. In product portfolio management (PPM), which category does this product belong to?",
      "options": ["Star (花形)", "Cash cow (金のなる木)", "Problem child (問題児)", "Dog (負け犬)"],
      "answer": [2],
      "explanation": "PPM plots market growth rate against relative market share. High growth with low share is the problem child (question mark): it consumes cash and must either be invested in to become a star or be dropped. A star has high growth and high share; a cash cow has low growth and high share; a dog has low growth and low share."
    },
    {
      "id": "e1-q12", "domain": 3, "skill": "3.3.2", "type": "single", "difficulty": "medium",
      "question": "During a penetration test, typing ' OR '1'='1 into the user-ID box of a web login page logged the tester in without a valid password. The application builds its SQL statement by joining the input strings directly. Which countermeasure fixes the root cause?",
      "options": [
        "Serve the login page only over HTTPS",
        "Escape HTML special characters when the page displays user input",
        "Lock the account after five failed login attempts",
        "Build the SQL with placeholders (prepared statements with bound parameters)"
      ],
      "answer": [3],
      "explanation": "This is SQL injection: the input changes the structure of the SQL statement. Placeholders (bind variables) send the input purely as data, so it can never become SQL syntax. HTTPS only protects data in transit, HTML escaping is the defence against cross-site scripting (XSS), and account lockout does nothing because the attack succeeds on the first try."
    },
    {
      "id": "e1-q13", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "hard",
      "question": "A process has 3 page frames, all empty at the start. It references pages in this order: 1, 2, 3, 1, 4, 1, 5, 2, 1. How many page faults occur with the LRU (Least Recently Used) replacement algorithm?",
      "options": ["6", "7", "5", "9"],
      "answer": [0],
      "explanation": "LRU: 1, 2, 3 fault (3). 1 hit. 4 faults and evicts 2, the least recently used (4). 1 hit. 5 faults and evicts 3 (5). 2 faults and evicts 4 (6). 1 hit. Total 6. FIFO would give 7, because at the second reference to 1 it would already have evicted page 1 (the oldest loaded) even though it was just used."
    },
    {
      "id": "e1-q14", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "The values 1, 2, 3, 4 are pushed onto an empty stack in that order, and pops may be done at any time in between (each popped value is output immediately). Which output sequence is impossible?",
      "options": ["2, 1, 4, 3", "1, 4, 2, 3", "3, 2, 4, 1", "4, 3, 2, 1"],
      "answer": [1],
      "explanation": "In 1, 4, 2, 3: push 1, pop 1; to output 4 next, 2 and 3 must be pushed first, so after popping 4 the stack holds 2 (bottom) and 3 (top). The next pop must give 3, not 2, so this order is impossible. The others work: for 3, 2, 4, 1 push 1–3, pop 3, pop 2, push 4, pop 4, pop 1."
    },
    {
      "id": "e1-q15", "domain": 5, "skill": "5.1.2", "type": "single", "difficulty": "easy",
      "question": "An online shop's checkout has failed three times this month. Each time the service desk restored service within 20 minutes by restarting the payment service. The operations manager now wants the underlying cause identified and removed so the failure stops recurring. In ITIL terms, which process handles this?",
      "options": ["Incident management", "Change management", "Problem management", "Release management"],
      "answer": [2],
      "explanation": "Problem management (問題管理) finds the root cause of one or more incidents and drives a permanent fix, recording known errors and workarounds along the way. Incident management aims to restore normal service as quickly as possible, which the restarts already did. Change and release management would control and deploy the eventual fix, but they do not investigate the cause."
    },
    {
      "id": "e1-q16", "domain": 3, "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "In a stock database, transaction T1 locks the record for item A and then requests item B, while transaction T2 locks item B and then requests item A. Both wait forever. Which measure prevents this kind of situation from occurring in the first place?",
      "options": [
        "Use shared locks instead of exclusive locks for updates",
        "Take checkpoints more often",
        "Enlarge the database buffer pool",
        "Make every transaction acquire locks in the same fixed order (for example, ascending item code)"
      ],
      "answer": [3],
      "explanation": "This is a deadlock caused by a circular wait. If all transactions lock resources in one agreed order, T2 would also have to lock A before B, so no cycle can form. Shared locks cannot be used for updates because they would allow two writers at once, and checkpoints and buffer size affect recovery and performance, not lock ordering."
    },
    {
      "id": "e1-q17", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "A team developing a ticket-booking app uses Scrum. Sales and support both want their features done first. In Scrum, who has the final say on the order of items in the product backlog?",
      "options": ["The Product Owner", "The Scrum Master", "The Developers", "A steering committee of department heads"],
      "answer": [0],
      "explanation": "The Product Owner is accountable for maximising the product's value and orders (prioritises) the product backlog; stakeholders influence it, but the Product Owner decides. The Scrum Master coaches the team and removes impediments but does not set priorities, and the Developers decide how to build the items they pull into the sprint."
    },
    {
      "id": "e1-q18", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A computer has a cache with an access time of 10 ns and main memory with an access time of 60 ns. The cache hit ratio is 90%. What is the effective (average) memory access time?",
      "options": ["55 ns", "15 ns", "35 ns", "9 ns"],
      "answer": [1],
      "explanation": "Effective access time = hit ratio × cache time + (1 − hit ratio) × memory time = 0.9 × 10 + 0.1 × 60 = 9 + 6 = 15 ns. 55 ns swaps the weights (0.9 × 60 + 0.1 × 10), and 35 ns is a simple unweighted average of the two times."
    },
    {
      "id": "e1-q19", "domain": 1, "skill": "1.1.2", "type": "multi", "difficulty": "medium",
      "question": "Which two logical expressions are equivalent to A XOR B (exclusive OR)? Select TWO.",
      "options": [
        "(A AND NOT B) OR (NOT A AND B)",
        "(A AND B) OR (NOT A AND NOT B)",
        "NOT A OR NOT B",
        "(A OR B) AND (NOT A OR NOT B)",
        "(A OR B) AND (A AND B)"
      ],
      "answer": [0, 3],
      "explanation": "XOR is true when exactly one input is true: 'A but not B, or B but not A' is the first form, and 'at least one is true, and not both' is (A OR B) AND NOT (A AND B), which by De Morgan is (A OR B) AND (NOT A OR NOT B). (A AND B) OR (NOT A AND NOT B) is XNOR (the opposite), NOT A OR NOT B is NAND (true when both are false), and the last expression simplifies to A AND B."
    },
    {
      "id": "e1-q20", "domain": 3, "skill": "3.2.1", "type": "multi", "difficulty": "medium",
      "question": "Which two statements about TCP/IP protocols are correct? Select TWO.",
      "options": [
        "DNS finds the MAC address that corresponds to a given IP address",
        "DHCP automatically gives a client an IP address and settings such as the default gateway",
        "ARP finds the MAC address of a host on the same network from its IP address",
        "SMTP is used by a mail client to download mail from its mailbox on the server",
        "NAT encrypts packets that travel between a private network and the internet"
      ],
      "answer": [1, 2],
      "explanation": "DHCP leases IP addresses and related settings (subnet mask, default gateway, DNS server) automatically, and ARP resolves an IP address to a MAC address on the local network. DNS maps domain names to IP addresses, not IP to MAC. SMTP sends and relays mail; downloading from a mailbox uses POP3 or IMAP. NAT translates addresses but does not encrypt anything."
    },
    {
      "id": "e1-q21", "domain": 6, "skill": "6.1.3", "type": "single", "difficulty": "medium",
      "question": "A retailer is bringing outside engineers in to work at its head office. Which statement correctly describes the difference between a contract for work (請負契約) and worker dispatch (労働者派遣) under Japanese law?",
      "options": [
        "Under a contract for work, the client's managers may give the contractor's engineers daily instructions directly",
        "Under worker dispatch, the dispatched engineers' employment contract is with the client company",
        "Under worker dispatch, the client company (派遣先) gives work instructions directly to the dispatched engineers",
        "Under a contract for work, the contractor is paid for hours worked and is not responsible for completing the deliverable"
      ],
      "answer": [2],
      "explanation": "In worker dispatch, the engineers are employed by the dispatch agency but take day-to-day instructions from the client (派遣先). In a contract for work, the contractor promises a finished result and directs its own staff; if the client instructs them directly, that is disguised contracting (偽装請負), which is illegal. Paying for effort without a duty to complete describes a quasi-mandate (準委任), not 請負."
    },
    {
      "id": "e1-q22", "domain": 5, "skill": "5.1.1", "type": "single", "difficulty": "medium",
      "question": "At a progress review, a project shows planned value (PV) = 5 million yen, earned value (EV) = 4 million yen and actual cost (AC) = 4.5 million yen. Which assessment is correct according to earned value management (EVM)?",
      "options": [
        "Ahead of schedule and under budget",
        "Behind schedule but under budget",
        "Ahead of schedule but over budget",
        "Behind schedule and over budget"
      ],
      "answer": [3],
      "explanation": "Schedule variance SV = EV − PV = 4 − 5 = −1 million (SPI 0.8), so less work is done than planned: behind schedule. Cost variance CV = EV − AC = 4 − 4.5 = −0.5 million (CPI about 0.89), so the work done cost more than it was worth: over budget. 'Under budget' comes from comparing AC with PV, which mixes cost and schedule and is the classic EVM mistake."
    },
    {
      "id": "e1-q23", "domain": 2, "skill": "2.2.1", "type": "multi", "difficulty": "medium",
      "question": "A file server is being designed with RAID. Which two statements are correct? Select TWO.",
      "options": [
        "RAID 0 stripes data across disks and keeps running if one disk fails",
        "RAID 5 keeps running even if two disks fail at the same time",
        "RAID 1 with two 4 TB disks gives 4 TB of usable capacity",
        "RAID 1 stores parity information on a dedicated parity disk",
        "RAID 5 with four 2 TB disks gives 6 TB of usable capacity and survives one disk failure"
      ],
      "answer": [2, 4],
      "explanation": "RAID 1 mirrors the same data on both disks, so two 4 TB disks give 4 TB usable. RAID 5 spreads one disk's worth of parity across all disks: (4 − 1) × 2 TB = 6 TB usable, and it survives one failure. RAID 0 has no redundancy at all, surviving two failures needs RAID 6, and a dedicated parity disk is RAID 4 (RAID 1 uses mirroring, not parity)."
    },
    {
      "id": "e1-q24", "domain": 3, "skill": "3.1.1", "type": "single", "difficulty": "hard",
      "question": "The table SALES(branch, month, amount) contains these rows: (Tokyo, 4, 300), (Tokyo, 5, 200), (Osaka, 4, 150), (Osaka, 5, 100), (Nagoya, 4, 400), (Fukuoka, 5, 120), (Fukuoka, 6, 90). Which branches does the query below return?\n`SELECT branch, SUM(amount) FROM SALES`\n`  WHERE month >= 5`\n`  GROUP BY branch`\n`  HAVING SUM(amount) >= 200`",
      "options": ["Tokyo and Fukuoka", "Fukuoka only", "Tokyo, Osaka, Nagoya and Fukuoka", "Tokyo and Nagoya"],
      "answer": [0],
      "explanation": "WHERE filters rows before grouping, leaving months 5 and 6: Tokyo 200, Osaka 100, Fukuoka 120 + 90 = 210 (Nagoya has no rows left). HAVING then keeps groups with a total of at least 200: Tokyo (200) and Fukuoka (210). Ignoring the WHERE clause would make all four branches qualify, and reading >= as > would drop Tokyo."
    },
    {
      "id": "e1-q25", "domain": 1, "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "A bank must sort 10 million transaction records by date each night. Records with the same date must keep their original order (a stable sort), and the worst-case running time must be guaranteed to be O(n log n). Extra working memory is available. Which algorithm meets these requirements?",
      "options": ["Quick sort", "Merge sort", "Heap sort", "Insertion sort"],
      "answer": [1],
      "explanation": "Merge sort runs in O(n log n) in every case and is stable, at the cost of O(n) extra memory, which is allowed here. Quick sort averages O(n log n) but degrades to O(n²) with bad pivots and is not stable. Heap sort guarantees O(n log n) but is not stable, and insertion sort is stable but O(n²) in the worst case."
    },
    {
      "id": "e1-q26", "domain": 3, "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A group of 20 people wants every pair of members to be able to exchange messages that no other member can read. How many keys are needed in total if they use common-key (symmetric) cryptography, and how many if they use public-key cryptography?",
      "options": ["380 and 20", "190 and 20", "190 and 40", "400 and 40"],
      "answer": [2],
      "explanation": "Symmetric: each pair shares its own secret key, so n(n − 1) ÷ 2 = 20 × 19 ÷ 2 = 190 keys. Public-key: each person needs one key pair (a public and a private key), so 2n = 40 keys, and anyone can encrypt to a member with that member's public key. 380 double-counts each pair, and 20 counts only one key per person instead of a pair."
    },
    {
      "id": "e1-q27", "domain": 4, "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "In a DevOps team, developers merge their code into the shared main branch several times a day, and every merge automatically triggers a build and an automated test run, so integration problems are found within minutes. What is this practice called?",
      "options": ["Refactoring", "Pair programming", "Timeboxing", "Continuous integration (CI)"],
      "answer": [3],
      "explanation": "Continuous integration means integrating small changes frequently, with each integration verified by an automated build and tests. Refactoring improves the internal structure of code without changing its behaviour, pair programming is two developers working at one workstation, and timeboxing fixes the length of an activity such as a sprint."
    },
    {
      "id": "e1-q28", "domain": 6, "skill": "6.1.1", "type": "single", "difficulty": "medium",
      "question": "A company's figures for the year (in million yen) are: sales 1,200, net income 60, total assets 1,000, shareholders' equity 400. What is its return on equity (ROE)?",
      "options": ["15%", "6%", "5%", "40%"],
      "answer": [0],
      "explanation": "ROE = net income ÷ shareholders' equity = 60 ÷ 400 = 15%. 6% is ROA (net income ÷ total assets = 60 ÷ 1,000), 5% is the net profit margin on sales (60 ÷ 1,200), and 40% is the equity ratio (400 ÷ 1,000)."
    },
    {
      "id": "e1-q29", "domain": 2, "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "Four jobs arrive at time 0 with these CPU burst times: P1 6 ms, P2 3 ms, P3 8 ms, P4 2 ms. The OS uses non-preemptive shortest job first (SJF) scheduling. What is the average waiting time?",
      "options": ["8.0 ms", "4.5 ms", "9.25 ms", "3.5 ms"],
      "answer": [1],
      "explanation": "SJF runs P4 (2), P2 (3), P1 (6), P3 (8). Waiting times: P4 0, P2 2, P1 5, P3 11, total 18, average 18 ÷ 4 = 4.5 ms. 8.0 ms is the result for first-come first-served in the order P1–P4 (0 + 6 + 9 + 17 = 32), and 9.25 ms is the SJF average turnaround time (2 + 5 + 11 + 19 = 37), not the waiting time."
    },
    {
      "id": "e1-q30", "domain": 3, "skill": "3.1.2", "type": "multi", "difficulty": "hard",
      "question": "A DBMS took a checkpoint, and some time later the server crashed (a system failure; the disks are intact). T1 started and committed before the checkpoint. T2 started before the checkpoint and committed after it, before the crash. T4 started before the checkpoint and had not committed when the crash happened. Which two recovery actions are correct on restart? Select TWO.",
      "options": [
        "Roll T2 forward using the after-images in the log",
        "Roll T1 forward using the after-images in the log",
        "Roll T4 back using the before-images in the log",
        "Roll T2 back using the before-images in the log",
        "Roll T4 forward using the after-images in the log"
      ],
      "answer": [0, 2],
      "explanation": "T2 committed, but some of its updates made after the checkpoint may not have reached the disk, so it is rolled forward (redone) from the checkpoint with after-images. T4 never committed, so any of its updates already written must be undone with before-images (rollback), keeping atomicity. T1's updates were all written out at the checkpoint, so it needs no action."
    },
    {
      "id": "e1-q31", "domain": 5, "skill": "5.1.1", "type": "single", "difficulty": "medium",
      "question": "A development job is estimated at 24 person-months and must be finished in 6 months. For the first 2 months, 3 people work on it, and progress matches the estimate exactly. Assuming everyone has the same productivity, how many people are needed for the remaining 4 months to finish on time?",
      "options": ["3", "4", "5", "6"],
      "answer": [2],
      "explanation": "Work done so far = 3 people × 2 months = 6 person-months, leaving 24 − 6 = 18 person-months. 18 ÷ 4 months = 4.5 people, and people come in whole numbers, so 5 are needed. Answering 4 rounds down and misses the deadline, and 6 (24 ÷ 4) ignores the work already done."
    },
    {
      "id": "e1-q32", "domain": 1, "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "A system stores fractions in binary with 4 bits after the binary point. Which decimal value can be stored exactly, with no rounding error?",
      "options": ["0.3", "0.1", "0.45", "0.6875"],
      "answer": [3],
      "explanation": "0.6875 = 0.5 + 0.125 + 0.0625 = 2^-1 + 2^-3 + 2^-4, which is 0.1011 in binary: exactly 4 bits. A decimal fraction is exact in binary only if it is a sum of powers of 1/2; 0.1, 0.3 and 0.45 all have a factor of 5 in the denominator (1/10, 3/10, 9/20), so their binary expansions repeat forever and must be rounded."
    },
    {
      "id": "e1-q33", "domain": 3, "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "In a small office, 40 PCs with private IP addresses share one global IP address on the broadband router. The router tells returning traffic apart by rewriting the source port number of each outgoing connection and remembering the mapping. What is this function called?",
      "options": ["NAPT (IP masquerade)", "Static NAT (one-to-one address translation)", "DHCP relay", "Proxy ARP"],
      "answer": [0],
      "explanation": "NAPT translates both the IP address and the port number, so many private hosts can share a single global address; the port tells the router which PC each reply belongs to. Static NAT maps one private address to one global address and could not serve 40 PCs with one address. DHCP relay forwards address requests between subnets, and proxy ARP answers ARP requests on behalf of other hosts."
    },
    {
      "id": "e1-q34", "domain": 6, "skill": "6.1.2", "type": "single", "difficulty": "easy",
      "question": "A logistics firm builds a balanced scorecard (バランススコアカード). Which KPI belongs in the learning and growth perspective?",
      "options": [
        "Return on equity (ROE)",
        "Average training hours and certification rate per employee",
        "Repeat-customer rate",
        "Order-to-delivery lead time"
      ],
      "answer": [1],
      "explanation": "The learning and growth perspective covers the people, skills and systems that drive future improvement, so training hours and certifications fit there. ROE belongs to the financial perspective, repeat-customer rate to the customer perspective, and lead time to the internal business process perspective."
    },
    {
      "id": "e1-q35", "domain": 2, "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "A CPU uses a 5-stage instruction pipeline, and each stage takes 2 ns. If 100 instructions run with no stalls or branch penalties, how long does it take to complete all of them?",
      "options": ["1,000 ns", "200 ns", "208 ns", "210 ns"],
      "answer": [2],
      "explanation": "The first instruction needs all 5 stages (5 × 2 = 10 ns); after that one instruction completes every stage time, so the remaining 99 need 99 × 2 = 198 ns: (5 + 99) × 2 = 208 ns. 1,000 ns is the time with no pipelining (100 × 5 × 2), and 210 ns counts the pipeline fill twice by using (5 + 100) × 2."
    },
    {
      "id": "e1-q36", "domain": 4, "skill": "4.1.2", "type": "single", "difficulty": "hard",
      "question": "A module contains the branch `if (A > 0 and B > 0)` with a 'then' part and an 'else' part. Which test set achieves decision coverage (branch coverage, 判定網羅) with the fewest test cases?",
      "options": [
        "(A = 1, B = 0) and (A = 0, B = 1)",
        "(A = 1, B = 1) only",
        "(A = 0, B = 0) and (A = 0, B = 1)",
        "(A = 1, B = 1) and (A = 1, B = 0)"
      ],
      "answer": [3],
      "explanation": "Decision coverage needs the whole condition to be true at least once and false at least once: (1, 1) gives true and (1, 0) gives false, so two cases are enough. The tempting first set makes each individual condition both true and false (condition coverage), but the decision is false both times, so the 'then' part never runs. One case can never cover both outcomes."
    },
    {
      "id": "e1-q37", "domain": 3, "skill": "3.3.2", "type": "multi", "difficulty": "medium",
      "question": "A company's firewall separates the internet, a DMZ that holds its public web server, and the internal LAN that holds file servers and staff PCs. Which two rules should the firewall permit? Select TWO.",
      "options": [
        "Internet to an internal file server, file-sharing (SMB) traffic",
        "Internet to the DMZ web server, TCP port 443 (HTTPS)",
        "DMZ web server to any internal host, any port",
        "Internal administrator PC to the DMZ web server, TCP port 22 (SSH)",
        "Internet to the DMZ web server, all ports"
      ],
      "answer": [1, 3],
      "explanation": "The DMZ exists so the public can reach only the published service (HTTPS on the web server), while staff can manage that server from inside. Letting the internet reach internal servers defeats the purpose of the DMZ, opening all ports exposes every service on the web server, and allowing the DMZ server to reach anything inside means one compromised web server gives an attacker the whole LAN."
    },
    {
      "id": "e1-q38", "domain": 5, "skill": "5.1.2", "type": "multi", "difficulty": "medium",
      "question": "A manufacturer's president orders a system audit of the new production-control system. Which two statements describe how the audit should be conducted? Select TWO.",
      "options": [
        "When the auditor finds a control weakness, the auditor should fix the system configuration directly",
        "The best auditor is the development team leader of the system, who knows it in the most detail",
        "The audit report should go only to the audited department, so that management is not involved",
        "The auditor should be independent of the audited department, both in organisation and in attitude",
        "Conclusions should rest on sufficient, appropriate audit evidence, recorded in working papers"
      ],
      "answer": [3, 4],
      "explanation": "System auditors must be independent in form and in mind, and they base their opinions on audit evidence documented in working papers (監査調書). The auditor reports to the person who requested the audit (here the president) and makes recommendations; the audited department carries out the fixes. Someone who built the system cannot audit it objectively."
    },
    {
      "id": "e1-q39", "domain": 1, "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "A hash table has 7 slots numbered 0 to 6 and uses the hash function key mod 7. Collisions are resolved by linear probing: try the next slot, wrapping from 6 back to 0. Starting empty, the keys 10, 17, 24, 5, 12 are inserted in that order. In which slot is 12 stored?",
      "options": ["0", "5", "6", "3"],
      "answer": [0],
      "explanation": "10 mod 7 = 3, so slot 3. 17 mod 7 = 3 is taken, so slot 4. 24 mod 7 = 3, slots 3 and 4 are taken, so slot 5. 5 mod 7 = 5 is taken, so slot 6. 12 mod 7 = 5: slots 5 and 6 are taken, so probing wraps to slot 0. Slot 5 is only the home position of 12, which is already occupied."
    },
    {
      "id": "e1-q40", "domain": 6, "skill": "6.1.3", "type": "single", "difficulty": "medium",
      "question": "A retailer orders a custom inventory program from a software vendor under a contract for work (請負契約). The contract says nothing about copyright, and the vendor's employees write the program as part of their jobs. Under Japanese copyright law, who holds the copyright to the program?",
      "options": [
        "The retailer, because it paid for the development",
        "The software vendor",
        "The individual programmers who wrote the code",
        "The retailer and the vendor jointly, half each"
      ],
      "answer": [1],
      "explanation": "Without a contract clause transferring it, copyright stays with the party that created the work. Because the vendor's employees wrote it in the course of their jobs, it is a work made for hire (職務著作), so the vendor, not the individuals, is the author. Paying for the work does not move copyright to the client; that needs an explicit transfer clause in the contract."
    },
    {
      "id": "e1-q41", "domain": 7, "skill": "7.1.1", "type": "single", "difficulty": "medium",
      "question": "The function below is called as `f(1230)`. Integer ÷ integer truncates toward zero. What does it return?\n`○ function f(integer: n) → integer`\n`  integer: r ← 0`\n`  while (n > 0)`\n`    r ← r × 10 + n mod 10`\n`    n ← n ÷ 10`\n`  endwhile`\n`  return r`",
      "options": ["3210", "1230", "321", "6"],
      "answer": [2],
      "explanation": "Each pass moves the last digit of n onto the end of r: (n, r) goes 1230, 0 → 123, 0 → 12, 3 → 1, 32 → 0, 321. The trailing 0 of 1230 is added first, while r is still 0, so it vanishes: the result is 321, not 3210. The function reverses digits; 6 would be the digit sum, which would need r ← r + n mod 10."
    },
    {
      "id": "e1-q42", "domain": 7, "skill": "7.1.2", "type": "single", "difficulty": "medium",
      "question": "The procedure below is called twice in a row on the array `a ← {4, 7, 1, 9, 3}` (arrays index from 1). What does the array contain afterwards?\n`○ procedure shift(integer array: a)`\n`  integer: i`\n`  integer: t ← a[length(a)]`\n`  for (i from length(a) down to 2 step 1)`\n`    a[i] ← a[i − 1]`\n`  endfor`\n`  a[1] ← t`",
      "options": ["{3, 4, 7, 1, 9}", "{1, 9, 3, 4, 7}", "{7, 1, 9, 3, 4}", "{9, 3, 4, 7, 1}"],
      "answer": [3],
      "explanation": "One call saves the last element, moves every element one place to the right (working from the end so nothing is overwritten too early), and puts the saved value first: {4, 7, 1, 9, 3} becomes {3, 4, 7, 1, 9}. The second call gives {9, 3, 4, 7, 1}. {3, 4, 7, 1, 9} is the state after only one call, and {7, 1, 9, 3, 4} is a rotation to the left."
    },
    {
      "id": "e1-q43", "domain": 7, "skill": "7.2.1", "type": "single", "difficulty": "hard",
      "question": "The procedure below sorts an array in ascending order. It is called with `a ← {5, 2, 4, 6, 1, 3}`. How many times is the line marked (★) executed in total?\n`○ procedure insertionSort(integer array: a)`\n`  integer: i, j, key`\n`  for (i from 2 to length(a) step 1)`\n`    key ← a[i]`\n`    j ← i − 1`\n`    // and stops evaluating as soon as its left side is false`\n`    while (j ≥ 1 and a[j] > key)`\n`      a[j + 1] ← a[j]  // (★)`\n`      j ← j − 1`\n`    endwhile`\n`    a[j + 1] ← key`\n`  endfor`",
      "options": ["9", "15", "6", "10"],
      "answer": [0],
      "explanation": "Each execution of (★) moves one larger element past key, so the total equals the number of inversions (pairs in the wrong order). For 5, 2, 4, 6, 1, 3: 5 is before 2, 4, 1, 3 (4 pairs), 2 before 1 (1), 4 before 1, 3 (2), 6 before 1, 3 (2), total 9. Per pass: i = 2 moves 1, i = 3 moves 1, i = 4 moves 0, i = 5 moves 4, i = 6 moves 3. 15 is the worst case for 6 elements (6 × 5 ÷ 2), which needs the array in descending order."
    },
    {
      "id": "e1-q44", "domain": 7, "skill": "7.2.2", "type": "single", "difficulty": "hard",
      "question": "The recursive function below is called as `f(6)`. What value does it return, and how many times is f called in total, counting the first call?\n`○ function f(integer: n) → integer`\n`  if (n ≤ 1)`\n`    return n`\n`  endif`\n`  return f(n − 1) + 2 × f(n − 2)`",
      "options": ["Returns 21; 15 calls", "Returns 21; 25 calls", "Returns 11; 15 calls", "Returns 43; 25 calls"],
      "answer": [1],
      "explanation": "Values bottom-up: f(0) = 0, f(1) = 1, f(2) = 1 + 0 = 1, f(3) = 1 + 2 = 3, f(4) = 3 + 2 = 5, f(5) = 5 + 6 = 11, f(6) = 11 + 10 = 21. Calls satisfy C(n) = 1 + C(n − 1) + C(n − 2) with C(0) = C(1) = 1, giving C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15, C(6) = 25. 11 and 15 are the figures for f(5), one level short."
    },
    {
      "id": "e1-q45", "domain": 7, "skill": "7.3.1", "type": "single", "difficulty": "medium",
      "question": "At a design office, an employee's PC suddenly shows a message that all files have been encrypted and demands payment in cryptocurrency. File names on the employee's mapped network drive are also starting to change. The company has a CSIRT and a written incident-response procedure. What should the employee do first?",
      "options": [
        "Shut the PC down immediately and reinstall the operating system so work can resume quickly",
        "Pay the ransom quickly, before the attacker raises the price, and ask for the decryption key",
        "Disconnect the PC from the network (unplug the LAN cable or turn off Wi-Fi) without powering it off, and report to the CSIRT following the procedure",
        "Restore yesterday's backup onto the network drive right away from the same PC"
      ],
      "answer": [2],
      "explanation": "The priority is to stop the ransomware spreading to shared drives and other hosts, so the PC is isolated from the network but left powered on to preserve memory and logs as evidence, and the CSIRT is told at once. Reinstalling destroys evidence and does not stop infections elsewhere, paying gives no guarantee of recovery, and restoring from the still-infected, still-connected PC lets the backup be encrypted too."
    },
    {
      "id": "e1-q46", "domain": 7, "skill": "7.1.1", "type": "single", "difficulty": "medium",
      "question": "Using the function below, what are the results of `grade(85, 80)`, `grade(50, 96)`, `grade(60, 70)` and `grade(59, 94)`, in that order?\n`○ function grade(integer: s, integer: a) → string`\n`  if (s ≥ 80 and a ≥ 90)`\n`    return \"A\"`\n`  elseif (s ≥ 80 or a ≥ 95)`\n`    return \"B\"`\n`  elseif (not (s < 60))`\n`    return \"C\"`\n`  else`\n`    return \"D\"`\n`  endif`",
      "options": ["A, B, C, D", "B, D, C, D", "B, B, D, D", "B, B, C, D"],
      "answer": [3],
      "explanation": "grade(85, 80): the first test fails because a < 90, the second passes because s ≥ 80, so B. grade(50, 96): only a ≥ 95 is true, and with or that is enough, so B. grade(60, 70): not (60 < 60) is true, so C. grade(59, 94): 59 < 60, so not (…) is false and the result is D. Reading the second test as and would wrongly give D for grade(50, 96)."
    },
    {
      "id": "e1-q47", "domain": 7, "skill": "7.1.2", "type": "single", "difficulty": "medium",
      "question": "The function below is called as `countPairs({2, 5, 3, 7, 5, 1}, 8)`. What value does it return, and how many times is the if condition evaluated in total?\n`○ function countPairs(integer array: d, integer: k) → integer`\n`  integer: c ← 0`\n`  for (i from 1 to length(d) − 1 step 1)`\n`    for (j from i + 1 to length(d) step 1)`\n`      if (d[i] + d[j] = k)`\n`        c ← c + 1`\n`      endif`\n`    endfor`\n`  endfor`\n`  return c`",
      "options": ["Returns 3; 15 evaluations", "Returns 3; 36 evaluations", "Returns 4; 15 evaluations", "Returns 2; 30 evaluations"],
      "answer": [0],
      "explanation": "j always starts after i, so each unordered pair of positions is checked once: 5 + 4 + 3 + 2 + 1 = 15 evaluations (6 × 5 ÷ 2). Pairs summing to 8: positions (2, 3) 5 + 3, (3, 5) 3 + 5 and (4, 6) 7 + 1, so c = 3. 36 would be the count if j ran from 1 to 6 for every i, which would also count pairs twice and pair elements with themselves."
    },
    {
      "id": "e1-q48", "domain": 7, "skill": "7.2.1", "type": "single", "difficulty": "hard",
      "question": "The function below runs a binary search on `d ← {3, 8, 12, 17, 21, 26, 30, 35, 41, 47}` (arrays index from 1; integer ÷ integer truncates). What do `search(d, 13)` and `search(d, 47)` return?\n`○ function search(integer array: d, integer: target) → integer`\n`  integer: lo ← 1`\n`  integer: hi ← length(d)`\n`  integer: mid`\n`  integer: n ← 0`\n`  while (lo ≤ hi)`\n`    mid ← (lo + hi) ÷ 2`\n`    n ← n + 1`\n`    if (d[mid] = target)`\n`      return n`\n`    elseif (d[mid] < target)`\n`      lo ← mid + 1`\n`    else`\n`      hi ← mid − 1`\n`    endif`\n`  endwhile`\n`  return −n`",
      "options": ["−3 and 4", "−4 and 4", "−4 and 3", "−3 and 3"],
      "answer": [1],
      "explanation": "search(d, 13): mid 5 (21 > 13, hi 4), mid 2 (8 < 13, lo 3), mid 3 (12 < 13, lo 4), mid 4 (17 > 13, hi 3); lo > hi, so it returns −4. search(d, 47): mid 5 (21), mid 8 (35), mid 9 (41), mid 10 (47 found), so it returns 4. The tempting −3 stops one step early: after mid 3 the range lo = hi = 4 is still non-empty and must be checked."
    },
    {
      "id": "e1-q49", "domain": 7, "skill": "7.2.2", "type": "single", "difficulty": "medium",
      "question": "The function below evaluates an expression in reverse Polish notation using a stack: `push(x)` puts x on top, `pop()` removes and returns the top value, and `toInteger(s)` converts a numeric string. It is called with `t ← {\"8\", \"2\", \"5\", \"×\", \"−\", \"3\", \"+\"}`. What does it return?\n`○ function evalRPN(string array: t) → integer`\n`  integer: a, b`\n`  for (i from 1 to length(t) step 1)`\n`    if (t[i] = \"+\" or t[i] = \"−\" or t[i] = \"×\")`\n`      b ← pop()`\n`      a ← pop()`\n`      if (t[i] = \"+\")`\n`        push(a + b)`\n`      elseif (t[i] = \"−\")`\n`        push(a − b)`\n`      else`\n`        push(a × b)`\n`      endif`\n`    else`\n`      push(toInteger(t[i]))`\n`    endif`\n`  endfor`\n`  return pop()`",
      "options": ["5", "33", "1", "−2"],
      "answer": [2],
      "explanation": "Stack trace: 8 → 8, 2 → 8, 2, 5 → '×' pops 5 and 2 and pushes 10 → 8, 10 → '−' pops b = 10, a = 8 and pushes 8 − 10 = −2 → 3 → '+' gives −2 + 3 = 1. The expression is 8 − 2 × 5 + 3 = 1. Swapping a and b gives 10 − 8 = 2, then 5, and 33 comes from evaluating left to right as (8 − 2) × 5 + 3."
    },
    {
      "id": "e1-q50", "domain": 7, "skill": "7.3.1", "type": "multi", "difficulty": "medium",
      "question": "A contractor joins a company's marketing department for three months and needs to read files in one folder, \\\\fs01\\marketing\\campaign2027, on the department file server. The rest of the department share holds pricing and customer data. Which two measures best follow the principle of least privilege and good account management? Select TWO.",
      "options": [
        "Create a group with read-only permission on the campaign2027 folder only, and add the contractor's own new account to it",
        "Let the contractor log in with a long-serving employee's account, so no new account is needed",
        "Give the contractor full control of the whole marketing share, so the contractor never has to ask for access",
        "Give the contractor local administrator rights on the file server, so needed tools can be installed",
        "Set the contractor's account to expire on the contract end date, and review the access at that time"
      ],
      "answer": [0, 4],
      "explanation": "Least privilege means granting only the access the job needs (read-only, one folder) to a personal account, ideally through a group so permissions are easy to review and revoke. An expiry date makes sure the access ends with the contract even if nobody remembers to delete the account. Sharing another person's account destroys accountability in the logs, and full control or admin rights expose the pricing and customer data for no business reason."
    },
    {
      "id": "e1-q51", "domain": 7, "skill": "7.1.1", "type": "single", "difficulty": "medium",
      "question": "In the Gregorian calendar, a year divisible by 4 is a leap year, except that a year divisible by 100 is not, except that a year divisible by 400 is. Which expression fills blank [a] so that the function below returns true exactly for leap years?\n`○ function isLeap(integer: y) → boolean`\n`  if ([a])`\n`    return true`\n`  endif`\n`  return false`",
      "options": [
        "y mod 4 = 0 or (y mod 100 ≠ 0 and y mod 400 = 0)",
        "y mod 400 = 0 or y mod 100 ≠ 0",
        "y mod 4 = 0 and y mod 100 ≠ 0",
        "(y mod 4 = 0 and y mod 100 ≠ 0) or y mod 400 = 0"
      ],
      "answer": [3],
      "explanation": "Leap years are those divisible by 4 but not by 100, plus all those divisible by 400; this checks out for 2024 (true), 1900 (false) and 2000 (true). The first option is true for 1900 because y mod 4 = 0 alone satisfies the or. The second is true for 2023, which is not divisible by 4. The third is false for 2000, which is a leap year."
    },
    {
      "id": "e1-q52", "domain": 7, "skill": "7.1.2", "type": "single", "difficulty": "medium",
      "question": "When the procedure below runs, what are the values of k and y after the loop ends?\n`○ procedure run()`\n`  integer: x ← 1`\n`  integer: y ← 100`\n`  integer: k ← 0`\n`  while (x < y)`\n`    x ← x × 2`\n`    y ← y − x`\n`    k ← k + 1`\n`  endwhile`",
      "options": ["k = 6, y = −26", "k = 5, y = 38", "k = 6, y = 38", "k = 7, y = −154"],
      "answer": [0],
      "explanation": "Trace (x, y, k) after each pass: (2, 98, 1), (4, 94, 2), (8, 86, 3), (16, 70, 4), (32, 38, 5), (64, −26, 6). After pass 5, x = 32 < y = 38, so the loop runs again; after pass 6, x = 64 is not less than y = −26, so it stops. k = 5, y = 38 stops one pass too early, forgetting that the condition is checked again after pass 5."
    },
    {
      "id": "e1-q53", "domain": 7, "skill": "7.2.1", "type": "single", "difficulty": "medium",
      "question": "The procedure below sorts an array in ascending order by selection sort. Which pair correctly fills blanks [a] and [b]?\n`○ procedure selectionSort(integer array: a)`\n`  integer: i, j, m, t`\n`  for (i from 1 to length(a) − 1 step 1)`\n`    m ← i`\n`    for (j from [a] to length(a) step 1)`\n`      if (a[j] < a[m])`\n`        [b]`\n`      endif`\n`    endfor`\n`    t ← a[i]`\n`    a[i] ← a[m]`\n`    a[m] ← t`\n`  endfor`",
      "options": [
        "[a] 1, [b] m ← j",
        "[a] i + 1, [b] m ← j",
        "[a] i + 1, [b] a[m] ← a[j]",
        "[a] i + 1, [b] i ← j"
      ],
      "answer": [1],
      "explanation": "Each pass searches the unsorted part a[i + 1] to a[length(a)] for something smaller than the current minimum a[m], records its position with m ← j, and then swaps it into position i. Starting j at 1 looks back into the sorted part (on the second pass it finds a[1] and swaps it back out). a[m] ← a[j] overwrites values instead of remembering a position, so elements are lost, and changing i corrupts the outer loop."
    },
    {
      "id": "e1-q54", "domain": 7, "skill": "7.2.2", "type": "single", "difficulty": "hard",
      "question": "The procedure below simulates round-robin scheduling with a time slice of 3. `enqueue(q, x)` adds x at the back of queue q, `dequeue(q)` removes and returns the front, `isEmpty(q)` is true when q is empty, and `print(k)` outputs k. q starts empty. It is called with `t ← {7, 2, 5, 3}` (t[k] is the time job k still needs). In what order are the job numbers printed?\n`○ procedure roundRobin(integer array: t)`\n`  integer: i, k`\n`  for (i from 1 to length(t) step 1)`\n`    enqueue(q, i)`\n`  endfor`\n`  while (not isEmpty(q))`\n`    k ← dequeue(q)`\n`    if (t[k] > 3)`\n`      t[k] ← t[k] − 3`\n`      enqueue(q, k)`\n`    else`\n`      print(k)`\n`    endif`\n`  endwhile`",
      "options": ["2, 4, 1, 3", "2, 3, 4, 1", "2, 4, 3, 1", "4, 2, 3, 1"],
      "answer": [2],
      "explanation": "Queue [1, 2, 3, 4]. Job 1: 7 > 3, so t[1] = 4, back of queue → [2, 3, 4, 1]. Job 2: 2, printed. Job 3: 5 → 2, requeued → [4, 1, 3]. Job 4: 3 is not > 3, printed. Job 1: 4 → 1, requeued → [3, 1]. Job 3: 2, printed. Job 1: 1, printed. Order: 2, 4, 3, 1. Printing 1 before 3 forgets that job 1 was put behind job 3 when it was requeued."
    },
    {
      "id": "e1-q55", "domain": 7, "skill": "7.3.1", "type": "single", "difficulty": "medium",
      "question": "A sales department must send a CSV file with 3,000 customers' names, addresses and phone numbers to an outsourced direct-mail vendor. The company has a signed outsourcing contract with the vendor that covers handling of personal data, and IT provides an approved file-transfer service. Which way of sending the file is the most appropriate?",
      "options": [
        "Attach the CSV file to an email as it is, because the vendor is under contract",
        "Put the file in a password-protected ZIP, attach it to an email, and send the password in a second email to the same address",
        "Upload the file to a personal cloud-storage account and share an 'anyone with the link' URL with the vendor",
        "Upload the file to the approved transfer service, restricted to the named vendor contact, with encryption in transit and an automatic expiry, and record the transfer"
      ],
      "answer": [3],
      "explanation": "The approved service limits access to the intended recipient, protects the data in transit, removes it automatically and leaves an audit trail, which meets both the contract and personal-information protection duties. A password ZIP with the password sent over the same channel (the so-called PPAP practice) gives little protection: whoever intercepts or misdirects one email will usually get the other. Plain attachments and public links can leak to anyone."
    },
    {
      "id": "e1-q56", "domain": 7, "skill": "7.1.1", "type": "single", "difficulty": "medium",
      "question": "Using the function below (integer ÷ integer truncates), what do `countSteps(6)` and `countSteps(1)` return?\n`○ function countSteps(integer: n) → integer`\n`  integer: c ← 0`\n`  do`\n`    if (n mod 2 = 0)`\n`      n ← n ÷ 2`\n`    else`\n`      n ← 3 × n + 1`\n`    endif`\n`    c ← c + 1`\n`  while (n ≠ 1)`\n`  return c`",
      "options": ["8 and 3", "8 and 0", "9 and 3", "7 and 1"],
      "answer": [0],
      "explanation": "countSteps(6): 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, which is 8 steps. countSteps(1): a do…while loop runs its body before testing, so 1 → 4 (c = 1), and then 4 → 2 → 1 (c = 3) before n ≠ 1 becomes false. Answering 0 treats it as a while loop that tests first, which is the trap."
    },
    {
      "id": "e1-q57", "domain": 7, "skill": "7.1.2", "type": "single", "difficulty": "hard",
      "question": "The function below is called with `d ← {3, 1, 3, 2, 1, 5, 1, 3}` (every value is 1 to 5). What does it return? And what would it return if ≥ in the if condition were changed to >?\n`○ function mostFrequent(integer array: d) → integer`\n`  integer array: cnt ← {0, 0, 0, 0, 0}  // cnt[v] counts value v`\n`  integer: best ← 1`\n`  for (i from 1 to length(d) step 1)`\n`    cnt[d[i]] ← cnt[d[i]] + 1`\n`    if (cnt[d[i]] ≥ cnt[best])`\n`      best ← d[i]`\n`    endif`\n`  endfor`\n`  return best`",
      "options": ["1 as written; 3 with >", "3 as written; 1 with >", "3 in both cases", "1 in both cases"],
      "answer": [1],
      "explanation": "Values 1 and 3 both end with count 3. With ≥, a value that ties the current best takes over, so the value that reached the top count last wins: after the final element, cnt[3] = 3 ties cnt[1] = 3 and best becomes 3. With >, a tie never replaces best: 1 takes the lead at the 7th element (count 3 versus 2) and the final 3 only ties it, so 1 is returned. The trace shows ≥ favours the latest value to reach the maximum, > the earliest."
    },
    {
      "id": "e1-q58", "domain": 7, "skill": "7.2.1", "type": "single", "difficulty": "medium",
      "question": "The function below merges two ascending arrays and returns the number of comparisons made. It is called with `x ← {2, 9, 15, 20}` and `y ← {4, 5, 11, 30, 31}`. What does it return, and what is r[5] when it finishes?\n`○ function mergeCount(integer array: x, integer array: y) → integer`\n`  integer array: r ← {}`\n`  integer: i ← 1`\n`  integer: j ← 1`\n`  integer: c ← 0`\n`  while (i ≤ length(x) and j ≤ length(y))`\n`    c ← c + 1`\n`    if (x[i] ≤ y[j])`\n`      append(r, x[i])`\n`      i ← i + 1`\n`    else`\n`      append(r, y[j])`\n`      j ← j + 1`\n`    endif`\n`  endwhile`\n`  // copy whatever is left in x, then in y (no comparisons)`\n`  while (i ≤ length(x))`\n`    append(r, x[i])`\n`    i ← i + 1`\n`  endwhile`\n`  while (j ≤ length(y))`\n`    append(r, y[j])`\n`    j ← j + 1`\n`  endwhile`\n`  return c`",
      "options": ["Returns 8; r[5] = 11", "Returns 7; r[5] = 9", "Returns 7; r[5] = 11", "Returns 9; r[5] = 15"],
      "answer": [2],
      "explanation": "Comparisons: 2 vs 4 (take 2), 9 vs 4 (4), 9 vs 5 (5), 9 vs 11 (9), 15 vs 11 (11), 15 vs 30 (15), 20 vs 30 (20); x is now used up, so the loop ends after 7 comparisons and 30, 31 are copied without comparing. r = {2, 4, 5, 9, 11, 15, 20, 30, 31}, so r[5] = 11. 8 assumes one more comparison for the leftovers, and r[5] = 9 counts from 0 instead of 1."
    },
    {
      "id": "e1-q59", "domain": 7, "skill": "7.2.2", "type": "single", "difficulty": "hard",
      "question": "A singly linked list is stored in arrays: val[p] is the value of node p, nxt[p] is the index of the next node (0 means the end), and head is the first node. Initially `val ← {40, 10, 30, 20, 50}`, `nxt ← {5, 4, 1, 3, 0}` and `head ← 2`. The procedure below is called as `removeValue(30)` and then `removeValue(10)`. What are head and nxt afterwards?\n`○ procedure removeValue(integer: v)`\n`  integer: p ← head`\n`  integer: prev ← 0`\n`  // and stops evaluating as soon as its left side is false`\n`  while (p ≠ 0 and val[p] ≠ v)`\n`    prev ← p`\n`    p ← nxt[p]`\n`  endwhile`\n`  if (p ≠ 0)`\n`    if (prev = 0)`\n`      head ← nxt[p]`\n`    else`\n`      nxt[prev] ← nxt[p]`\n`    endif`\n`  endif`",
      "options": [
        "head = 2, nxt = {5, 3, 1, 1, 0}",
        "head = 4, nxt = {5, 4, 0, 1, 0}",
        "head = 1, nxt = {5, 4, 1, 3, 0}",
        "head = 4, nxt = {5, 4, 1, 1, 0}"
      ],
      "answer": [3],
      "explanation": "The list starts 2 (10) → 4 (20) → 3 (30) → 1 (40) → 5 (50). Removing 30 finds p = 3 with prev = 4, so nxt[4] ← nxt[3] = 1. Removing 10 finds it at the head (prev = 0), so head ← nxt[2] = 4. The procedure never changes the removed nodes' own nxt entries, so nxt[2] stays 4 and nxt[3] stays 1: nxt = {5, 4, 1, 1, 0}, and the list now reads 20 → 40 → 50."
    },
    {
      "id": "e1-q60", "domain": 7, "skill": "7.3.1", "type": "single", "difficulty": "hard",
      "question": "A company's cloud email service locks an account after 5 failed logins in 10 minutes. Reviewing the sign-in logs, the security team sees one foreign IP address that, over two hours, tried about 1,200 different employee accounts, each only once or twice, always with common passwords such as 'Winter2026!'. No account was locked. Which assessment and response are most appropriate?",
      "options": [
        "It is password spraying; block the source address, check the logs for any successful sign-ins from it and reset those accounts, and enforce multi-factor authentication",
        "It is a brute-force attack on a single account; lowering the lockout threshold to 3 attempts is enough to stop it",
        "It is a DoS attack; adding mail-server capacity will solve the problem",
        "It is an offline dictionary attack on stolen password hashes; switching the hash algorithm from SHA-256 to MD5 will stop it"
      ],
      "answer": [0],
      "explanation": "Trying a few common passwords against many accounts is password spraying, designed to stay under per-account lockout thresholds, which is why nothing was locked. The response is to block the source, look for successful sign-ins (accounts with weak passwords may already be compromised) and add MFA, which stops a correct password alone from being enough. Lowering the threshold still would not trigger at one or two tries per account, and MD5 is weaker than SHA-256, not stronger."
    }
  ]
});
