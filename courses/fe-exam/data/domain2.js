/* Domain 2 of the FE course: Computer Systems (コンピュータシステム).
   Everything is our own writing: explanations, scenarios and questions. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Computer Systems (コンピュータシステム)",
  "weight": 12,
  "summary": "This domain looks at the machine and the software that runs it: how fast a CPU executes instructions, how caches and pipelines speed it up, how systems are combined for reliability, and how the operating system shares the CPU and memory between programs. 科目A questions here are mostly short calculations (MIPS, effective access time, availability, page faults, scheduling) plus terminology such as RAID levels, fail-safe and open-source licences. The formulas are few and repeat every year, so practising them until they are automatic is the fastest way to secure these points.",
  "objectives": [
    "Calculate clock cycle time, CPI, MIPS, average instruction time and pipeline completion time",
    "Calculate effective memory access time and the cache hit ratio needed to reach a target",
    "Calculate availability from MTBF and MTTR and for series, parallel and k-out-of-n configurations",
    "Distinguish RAID levels and reliability design terms (fail-safe, fail-soft, foolproof, fault tolerance)",
    "Trace process states, CPU scheduling and FIFO/LRU page replacement, and explain thrashing and common OSS licences"
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Measure and improve processor and memory performance",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Calculate processor performance (clock, CPI, MIPS, pipelines) and memory performance (cache, effective access time), and recognise memory types and interrupts.",
          "title": "CPU, memory and performance",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "A CPU repeats a cycle of fetching, decoding and executing instructions, paced by its **clock (クロック)**. A 2 GHz clock ticks 2 × 10^9 times per second, so one **clock cycle** lasts 1 ÷ (2 × 10^9) s = 0.5 ns. Different instructions need different numbers of cycles; the average is the **CPI (cycles per instruction)**." },
            { "type": "table", "headers": ["Measure", "Formula", "Example (2 GHz, CPI 4)"], "rows": [
              ["Clock cycle time", "1 ÷ clock frequency", "1 ÷ 2 GHz = 0.5 ns"],
              ["Average instruction time", "CPI × cycle time", "4 × 0.5 ns = 2 ns"],
              ["MIPS (million instructions per second)", "clock frequency ÷ CPI ÷ 10^6", "2,000 ÷ 4 = 500 MIPS"],
              ["Weighted CPI for a mix", "Σ (share × cycles)", "50% × 2 + 40% × 4 + 10% × 10 = 3.6"]
            ] },
            { "type": "h", "text": "Cache memory and effective access time" },
            { "type": "p", "text": "**Cache memory (キャッシュメモリ)** is a small, fast memory (usually SRAM) between the CPU and main memory (usually DRAM). If the data is in the cache it is a hit; the **hit ratio (ヒット率)** is the fraction of accesses that hit. Effective access time (実効アクセス時間) = h × cache time + (1 − h) × main memory time." },
            { "type": "callout", "kind": "example", "title": "Worked example: hit ratio needed for a target", "text": "Cache 10 ns, main memory 110 ns, target effective time 20 ns. Solve 10h + 110(1 − h) = 20 → 110 − 100h = 20 → h = 0.9. So the hit ratio must be at least 90%. Check: 0.9 × 10 + 0.1 × 110 = 9 + 11 = 20 ns." },
            { "type": "h", "text": "Pipelines, memory types and interrupts" },
            { "type": "ul", "items": [
              "A **pipeline (パイプライン)** overlaps the stages of consecutive instructions. With k stages of time t and n instructions and no stalls: (k + n − 1) × t. Example: 4 stages of 3 ns, 50 instructions → (4 + 49) × 3 = 159 ns instead of 50 × 4 × 3 = 600 ns.",
              "Pipeline **hazards** (branches, data dependencies) cause stalls; branch prediction and speculative execution reduce them.",
              "**SRAM**: fast, no refresh needed, expensive → caches. **DRAM**: needs refresh, cheap and dense → main memory. **Flash memory**: non-volatile, erased in blocks → SSDs and USB sticks.",
              "**Interrupts (割込み)**: internal interrupts come from the running program (division by zero, page fault, supervisor call); external interrupts come from outside it (I/O completion, timer, hardware failure / machine check).",
              "Multi-core processors run several instruction streams in parallel, but only work that can be split into parallel parts speeds up."
            ] },
            { "type": "scenario", "situation": "A team must choose between CPU X (3 GHz, average CPI 2.5 on their workload) and CPU Y (2.4 GHz, average CPI 1.6).", "question": "Which runs their workload faster?", "answer": "X: 3,000 ÷ 2.5 = 1,200 MIPS. Y: 2,400 ÷ 1.6 = 1,500 MIPS. Y is faster despite its lower clock, because it needs fewer cycles per instruction; clock speed alone does not decide performance." }
          ],
          "keyTerms": [
            { "term": "Clock frequency (クロック周波数)", "def": "Number of clock cycles per second; its reciprocal is the cycle time." },
            { "term": "CPI (cycles per instruction)", "def": "Average number of clock cycles an instruction needs, weighted by the instruction mix." },
            { "term": "MIPS", "def": "Million instructions per second: clock frequency ÷ CPI ÷ 10^6." },
            { "term": "Cache memory (キャッシュメモリ)", "def": "Small, fast memory holding recently used data between the CPU and main memory." },
            { "term": "Hit ratio (ヒット率)", "def": "The fraction of memory accesses satisfied by the cache." },
            { "term": "Pipeline (パイプライン)", "def": "Technique that overlaps the stages of successive instructions so one completes every stage time." },
            { "term": "Interrupt (割込み)", "def": "Event that suspends the running program so the OS can handle it; internal (from the program) or external (from devices, timer, hardware)." }
          ],
          "examTips": [
            "Keep units straight: GHz → ns via 1 ÷ f; MIPS uses millions, so divide the clock in MHz by CPI.",
            "Weighted averages: multiply each CPI by its share first; never average the CPI values directly.",
            "Pipeline time is (stages + instructions − 1) × stage time, not stages × instructions.",
            "Cache = SRAM, main memory = DRAM; this pairing appears in recognition questions."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "IPA: Fundamental Information Technology Engineer Examination", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Design reliable system configurations and understand the operating system",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Calculate availability for single, series, parallel and k-out-of-n configurations, and choose RAID levels and reliability design approaches.",
          "title": "System configuration and reliability",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Reliability questions use two averages: **MTBF (mean time between failures, 平均故障間隔)**, how long a system runs between failures, and **MTTR (mean time to repair, 平均修復時間)**, how long it takes to fix. **Availability (稼働率)** = MTBF ÷ (MTBF + MTTR): the fraction of time the system is usable." },
            { "type": "table", "headers": ["Configuration", "Formula", "Example with 0.9 each"], "rows": [
              ["Single device", "MTBF ÷ (MTBF + MTTR)", "MTBF 1,900 h, MTTR 100 h → 0.95"],
              ["Series (all must work)", "a1 × a2 × …", "0.9 × 0.9 = 0.81"],
              ["Parallel (one is enough)", "1 − (1 − a1) × (1 − a2) × …", "1 − 0.1 × 0.1 = 0.99"],
              ["2 out of 3 must work", "a³ + 3a²(1 − a)", "0.729 + 3 × 0.81 × 0.1 = 0.972"]
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: improving MTTR", "text": "A server has MTBF 1,900 h and MTTR 100 h: availability 1,900 ÷ 2,000 = 0.95. If on-site spare parts cut MTTR to 50 h: 1,900 ÷ 1,950 ≈ 0.974. Reducing repair time raises availability even when the hardware fails just as often." },
            { "type": "h", "text": "RAID and redundancy" },
            { "type": "table", "headers": ["Level", "Method", "Usable capacity (n disks of size c)", "Survives"], "rows": [
              ["RAID 0", "Striping only", "n × c", "No disk failure"],
              ["RAID 1", "Mirroring", "c (two disks)", "One disk of the pair"],
              ["RAID 5", "Striping with distributed parity", "(n − 1) × c", "One disk"],
              ["RAID 6", "Striping with two parities", "(n − 2) × c", "Two disks"]
            ] },
            { "type": "ul", "items": [
              "**Duplex system (デュプレックスシステム)**: a primary and a standby. Hot standby is running and ready to take over at once; cold standby must be started first.",
              "**Dual system (デュアルシステム)**: two systems process the same work in parallel and compare results.",
              "**Fail-safe (フェールセーフ)**: on failure, move to the safe side (a railway signal turns red). **Fail-soft (フェールソフト)**: keep running with reduced functions.",
              "**Foolproof (フールプルーフ)**: design so that human mistakes cannot cause harm (input checks, a door that blocks operation while open). **Fault tolerance (フォールトトレランス)**: redundancy so that a failure does not stop the system. **Fault avoidance (フォールトアボイダンス)**: prevent failures with high-quality parts and maintenance.",
              "Performance terms: **throughput (スループット)** is work done per unit time; **response time (レスポンスタイム)** is the time from finishing input to the first output; **turnaround time** is from job submission to the full result."
            ] },
            { "type": "scenario", "situation": "A hospital's patient-monitoring display must keep showing vital signs even if the analytics module crashes, though advanced trend charts may disappear.", "question": "Which reliability approach is this?", "answer": "Fail-soft: the system degrades gracefully, keeping its essential function while dropping less important ones. Fail-safe would instead put the system into a safe stopped state, which is wrong for a monitor that must keep working." }
          ],
          "keyTerms": [
            { "term": "MTBF (平均故障間隔)", "def": "Mean time between failures: average operating time from one repair to the next failure." },
            { "term": "MTTR (平均修復時間)", "def": "Mean time to repair: average time to restore a failed system." },
            { "term": "Availability (稼働率)", "def": "MTBF ÷ (MTBF + MTTR): the fraction of time a system is usable." },
            { "term": "RAID 5", "def": "Disk array with striping and distributed parity; usable capacity (n − 1) disks; survives one disk failure." },
            { "term": "Fail-safe (フェールセーフ)", "def": "Design that moves a failed system into a safe state." },
            { "term": "Fail-soft (フェールソフト)", "def": "Design that keeps essential functions running, with reduced capability, after a failure." },
            { "term": "Foolproof (フールプルーフ)", "def": "Design that prevents human operating errors from causing problems." }
          ],
          "examTips": [
            "Draw the configuration: multiply availabilities along a series path, and use 1 − (product of unavailabilities) for parallel branches.",
            "k-out-of-n: add the probability of every acceptable case (all work, exactly one fails, …).",
            "MTBF grows with better parts; MTTR shrinks with better maintenance. Both raise availability.",
            "fail-safe = stop safely, fail-soft = keep running degraded, foolproof = guard against people, fault tolerance = redundancy."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Trace process states, CPU scheduling and virtual memory page replacement, and recognise OS concepts and open-source licences.",
          "title": "Operating systems and software",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "The **operating system (OS)** shares the CPU, memory and devices between programs. A **process (プロセス)** is a running program with its own memory space; a **thread (スレッド)** is a unit of execution inside a process, and threads of one process share its memory." },
            { "type": "table", "headers": ["Transition", "Cause"], "rows": [
              ["Ready → Running (実行可能 → 実行)", "The scheduler dispatches the process to the CPU"],
              ["Running → Ready", "Its time slice ends, or a higher-priority process becomes ready (preemption)"],
              ["Running → Waiting (待ち)", "It requests I/O or waits for an event"],
              ["Waiting → Ready", "The I/O or event completes; it must wait for the scheduler again, never jumping straight to Running"]
            ] },
            { "type": "h", "text": "CPU scheduling (スケジューリング)" },
            { "type": "ul", "items": [
              "**FCFS (到着順)**: run in arrival order. Simple, but a long job delays everyone behind it.",
              "**SJF (処理時間順)**: shortest job first; gives the minimum average waiting time when all burst times are known.",
              "**Round robin (ラウンドロビン)**: each process runs for at most one time slice (quantum), then goes to the back of the queue.",
              "**Priority scheduling**: highest priority first; aging raises the priority of long-waiting processes to avoid starvation."
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: FCFS vs SJF", "text": "Jobs A (4 ms), B (1 ms) and C (3 ms) arrive together in that order. FCFS: waits A 0, B 4, C 5 → average 9 ÷ 3 = 3 ms. SJF runs B, C, A: waits 0, 1, 4 → average 5 ÷ 3 ≈ 1.67 ms." },
            { "type": "h", "text": "Virtual memory and page replacement" },
            { "type": "p", "text": "**Virtual memory (仮想記憶)** lets programs use more memory than is physically present by dividing it into **pages** and keeping only some of them in physical frames. Referencing a page that is not in memory causes a **page fault (ページフォールト)**, and the OS must load it, evicting another page if the frames are full. **FIFO** evicts the page loaded earliest; **LRU** evicts the page unused for the longest time." },
            { "type": "table", "headers": ["Reference", "2", "3", "2", "1", "5", "2", "4", "5"], "rows": [
              ["FIFO (3 frames)", "F", "F", "hit", "F", "F (evict 2)", "F (evict 3)", "F (evict 1)", "hit"],
              ["LRU (3 frames)", "F", "F", "hit", "F", "F (evict 3)", "hit", "F (evict 1)", "hit"]
            ] },
            { "type": "p", "text": "FIFO causes 6 faults and LRU 5: FIFO threw out page 2 even though it had just been used. When too many processes compete for too few frames, the system spends most of its time swapping pages in and out, which is **thrashing (スラッシング)**; the fix is fewer concurrent processes or more physical memory." },
            { "type": "callout", "kind": "definition", "title": "Open-source software (OSS) licences", "text": "OSS licences allow anyone to use, modify and redistribute the code, but with conditions. **Copyleft** licences such as the GPL require derivative works that you distribute to be released under the same licence with source code. **Permissive** licences such as MIT, BSD and Apache allow use inside proprietary products as long as the copyright and licence notices are kept. OSS may be sold, and the Open Source Definition forbids restricting use by field, such as 'non-commercial only'." },
            { "type": "scenario", "situation": "After a batch server's job limit was raised from 8 to 30 concurrent jobs, CPU usage fell from 80% to 15%, the disk is constantly busy, and every job runs much slower.", "question": "What is happening and what should be done?", "answer": "Thrashing: the jobs' combined working sets no longer fit in memory, so page faults dominate and the CPU sits waiting for paging I/O. Lower the number of concurrent jobs (the degree of multiprogramming) or add physical memory." }
          ],
          "keyTerms": [
            { "term": "Process (プロセス)", "def": "A program in execution with its own memory space, managed by the OS." },
            { "term": "Thread (スレッド)", "def": "A unit of execution within a process; threads of the same process share its memory." },
            { "term": "Round robin (ラウンドロビン)", "def": "Scheduling that gives each ready process a fixed time slice in turn." },
            { "term": "Virtual memory (仮想記憶)", "def": "Technique that gives programs a large address space by keeping only needed pages in physical memory." },
            { "term": "Page fault (ページフォールト)", "def": "Reference to a page not currently in physical memory, forcing the OS to load it." },
            { "term": "LRU (Least Recently Used)", "def": "Page replacement that evicts the page that has gone unused for the longest time." },
            { "term": "Thrashing (スラッシング)", "def": "State where excessive paging leaves the CPU mostly idle and throughput collapses." },
            { "term": "Copyleft (コピーレフト)", "def": "Licence condition, as in the GPL, that distributed derivative works must carry the same licence and source." }
          ],
          "examTips": [
            "Page-replacement questions: draw the frames as columns and mark each reference F or hit. For LRU, track recency, not load time.",
            "A waiting process always goes back to Ready, never directly to Running.",
            "Average waiting time excludes the job's own run time; turnaround time includes it.",
            "GPL: derivatives you distribute must be GPL with source. MIT/BSD: keep the notice, otherwise do what you like."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "IPA: Fundamental Information Technology Engineer Examination", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "A 2 GHz processor runs a workload in which 50% of instructions take 2 cycles, 40% take 4 cycles and 10% take 10 cycles. What is the average execution time per instruction?",
      "options": ["7.2 ns", "2.67 ns", "1.8 ns", "0.5 ns"],
      "answer": [2],
      "explanation": "Weighted CPI = 0.5 × 2 + 0.4 × 4 + 0.1 × 10 = 1 + 1.6 + 1 = 3.6 cycles. One cycle at 2 GHz is 0.5 ns, so 3.6 × 0.5 = 1.8 ns. 2.67 ns comes from averaging 2, 4 and 10 without weights, and 7.2 ns multiplies the CPI by 2 instead of by the 0.5 ns cycle time."
    },
    {
      "id": "d2-q2", "skill": "2.1.1", "type": "single", "difficulty": "hard",
      "question": "A system's cache has an access time of 10 ns and its main memory 110 ns. Engineers need the effective memory access time to be no more than 20 ns. What is the minimum cache hit ratio required?",
      "options": ["90%", "80%", "95%", "82%"],
      "answer": [0],
      "explanation": "Solve 10h + 110(1 − h) ≤ 20: 110 − 100h ≤ 20, so h ≥ 0.9. Check: 0.9 × 10 + 0.1 × 110 = 9 + 11 = 20 ns. At 80% the time would be 8 + 22 = 30 ns, too slow."
    },
    {
      "id": "d2-q3", "skill": "2.1.1", "type": "single", "difficulty": "easy",
      "question": "A chip designer needs memory for a CPU's on-chip cache: it must be as fast as possible and should not need periodic refreshing, and a higher cost per bit is acceptable. Which memory type fits best?",
      "options": ["DRAM", "Flash memory", "Hard disk", "SRAM"],
      "answer": [3],
      "explanation": "SRAM stores each bit in a flip-flop, so it is fast and needs no refresh, but it is expensive and less dense: ideal for caches. DRAM stores bits as charge in capacitors that leak, so it must be refreshed; it is cheaper and denser and is used for main memory. Flash and disks are non-volatile storage, far too slow for a cache."
    },
    {
      "id": "d2-q4", "skill": "2.2.1", "type": "single", "difficulty": "hard",
      "question": "A storage cluster has three nodes, each with availability 0.9, failing independently. The cluster works as long as at least two of the three nodes are up. What is the cluster's availability?",
      "options": ["0.729", "0.972", "0.999", "0.990"],
      "answer": [1],
      "explanation": "Add the acceptable cases: all three up = 0.9³ = 0.729; exactly two up = 3 × 0.9² × 0.1 = 0.243 (three choices of which node is down). Total 0.729 + 0.243 = 0.972. 0.729 requires all three nodes (series), and 0.999 needs only one of three (parallel)."
    },
    {
      "id": "d2-q5", "skill": "2.2.1", "type": "multi", "difficulty": "medium",
      "question": "Which two statements correctly describe reliability design concepts? Select TWO.",
      "options": [
        "Fail-safe: when a failure occurs, the system moves to a safe state, as a level-crossing barrier comes down when its controller fails",
        "Foolproof: the system keeps running at full capacity even when a component fails",
        "Fail-soft: when part of the system fails, it keeps running with reduced functions",
        "Fault avoidance: duplicating components so that a single failure does not stop the system",
        "Fault tolerance: designing input screens so that users cannot enter invalid data"
      ],
      "answer": [0, 2],
      "explanation": "Fail-safe heads for safety on failure, and fail-soft keeps essential service running in a degraded mode. Keeping full service through component failures by duplication is fault tolerance, not foolproof or fault avoidance; fault avoidance means preventing failures with reliable parts and maintenance. Guarding against users' input mistakes is foolproof design."
    },
    {
      "id": "d2-q6", "skill": "2.2.1", "type": "single", "difficulty": "medium",
      "question": "A file server has an MTBF of 1,900 hours and an MTTR of 100 hours. The company keeps spare parts on site, which halves the MTTR while the MTBF stays the same. What is the new availability, to three decimal places?",
      "options": ["0.974", "0.950", "0.900", "0.997"],
      "answer": [0],
      "explanation": "New MTTR = 50 hours, so availability = 1,900 ÷ (1,900 + 50) = 1,900 ÷ 1,950 ≈ 0.974. 0.950 is the old availability (1,900 ÷ 2,000). Halving the repair time does not halve the downtime fraction exactly, because the total cycle also gets shorter."
    },
    {
      "id": "d2-q7", "skill": "2.2.2", "type": "single", "difficulty": "easy",
      "question": "A running process issues a request to read a file and is moved to the waiting state. When the disk read completes, which state does the OS move the process to?",
      "options": ["Running", "Terminated", "Waiting", "Ready"],
      "answer": [3],
      "explanation": "When the awaited event completes, the process becomes ready (実行可能) and joins the ready queue; the scheduler later dispatches it to the CPU. It does not jump straight to running, because another process may be using the CPU at that moment."
    },
    {
      "id": "d2-q8", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "Three processes arrive at time 0 in the order P1, P2, P3, with CPU burst times of 5 ms, 3 ms and 1 ms. The OS uses round-robin scheduling with a 2 ms time slice and context-switch time can be ignored. At what time does P2 finish?",
      "options": ["5 ms", "8 ms", "9 ms", "7 ms"],
      "answer": [1],
      "explanation": "Timeline: P1 0–2 (3 ms left), P2 2–4 (1 ms left), P3 4–5 (done), P1 5–7 (1 ms left), P2 7–8 (done), P1 8–9 (done). P2 finishes at 8 ms. 5 ms is when P3 finishes, and 9 ms is when P1 finishes."
    },
    {
      "id": "d2-q9", "skill": "2.2.2", "type": "single", "difficulty": "medium",
      "question": "On an application server, the number of page faults per second has risen sharply, the paging disk is constantly busy and CPU utilisation has dropped to under 20%, even though many processes are waiting to run. Which action is most likely to fix the problem?",
      "options": [
        "Raise the degree of multiprogramming so the CPU has more work",
        "Replace the CPU with a faster model",
        "Reduce the number of processes running at the same time, or add physical memory",
        "Shorten the round-robin time slice"
      ],
      "answer": [2],
      "explanation": "These are the signs of thrashing: the processes' working sets do not fit in physical memory, so the system spends its time paging. Fewer concurrent processes or more memory lets the working sets fit. Adding more processes makes it worse, and a faster CPU or shorter time slice does not address the memory shortage."
    },
    {
      "id": "d2-q10", "skill": "2.2.2", "type": "multi", "difficulty": "medium",
      "question": "A start-up wants to use open-source components in its commercial product. Which two statements about OSS licences are correct? Select TWO.",
      "options": [
        "Open-source software is in the public domain, so no licence conditions apply",
        "Software under the MIT licence may be included in a proprietary product if its copyright and licence notice are kept",
        "An OSS licence may restrict use to non-commercial purposes and still meet the Open Source Definition",
        "Software under the GPL may never be sold",
        "If you distribute a program derived from GPL software, you must release it under the GPL and provide its source code"
      ],
      "answer": [1, 4],
      "explanation": "MIT is a permissive licence that only asks you to keep the notices, and the GPL is a copyleft licence that requires distributed derivatives to be GPL with source. OSS is copyrighted and licensed, not public domain; the Open Source Definition forbids discriminating against fields of use such as commercial use; and GPL software may be sold, as long as the GPL's terms are respected."
    },
    {
      "id": "d2-q11", "skill": "2.1.1", "type": "single", "difficulty": "medium",
      "question": "While a program is running, it executes an instruction that divides by zero. The CPU stops the program and transfers control to an OS handler. How is this interrupt classified?",
      "options": [
        "Internal interrupt (program interrupt)",
        "External interrupt from an I/O device",
        "Timer interrupt",
        "Machine-check interrupt"
      ],
      "answer": [0],
      "explanation": "An interrupt caused by the running program itself, such as division by zero, an invalid instruction or a page fault, is an internal (program) interrupt. I/O completion, timer expiry and hardware malfunctions (machine check) come from outside the program and are external interrupts."
    }
  ]
};
