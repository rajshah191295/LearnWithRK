/* IT Passport, domain 3: Technology (テクノロジ系). Our own writing throughout (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
 "id": "d3",
 "number": 3,
 "title": "Technology (テクノロジ系)",
 "weight": 45,
 "summary": "The technology field (テクノロジ系) is the largest, about 45 of the 100 questions. It covers basic theory (number systems, logic and simple statistics), algorithms and programming (including the pseudo-language questions), computer components and system configurations, databases, networks, information security and the new technologies every business now uses: AI and generative AI, IoT, big data and blockchain. No coding is required, but you must follow a short algorithm, convert binary numbers and calculate availability.",
 "objectives": [
  "Convert between binary, decimal and hexadecimal, and apply AND, OR, NOT and XOR.",
  "Trace a short algorithm in pseudo-language and choose suitable data structures such as stacks and queues.",
  "Explain computer components, system configurations and calculate availability.",
  "Describe relational databases, SQL, normalisation and transactions, and the basics of TCP/IP networks.",
  "Identify security threats and choose countermeasures, including encryption, digital signatures and authentication.",
  "Explain AI, generative AI, IoT, big data and blockchain and their business risks."
 ],
 "tasks": [
  {
   "id": "3.1",
   "title": "Basic theory (基礎理論)",
   "lessons": [
    {
     "id": "3.1.1",
     "skill": "Convert number systems, measure data in bits and bytes, apply logic operations and basic statistics.",
     "title": "Number Systems, Logic and Basic Statistics",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Computers store everything as **bits** (0 or 1). **8 bits = 1 byte**. With n bits you can represent **2ⁿ** different values: 8 bits give 256 values (0–255). IT Passport expects quick conversions between **binary** (2進数), **decimal** (10進数) and **hexadecimal** (16進数)."
      },
      {
       "type": "table",
       "headers": [
        "Conversion",
        "Method",
        "Example"
       ],
       "rows": [
        [
         "Binary → decimal",
         "Add the place values (1, 2, 4, 8, 16…) where the bit is 1.",
         "1011 = 8 + 2 + 1 = 11"
        ],
        [
         "Decimal → binary",
         "Divide by 2 repeatedly and read the remainders from bottom to top.",
         "13 → 1101"
        ],
        [
         "Binary ↔ hexadecimal",
         "Group bits in fours; each group is one hex digit (0–9, A–F).",
         "1010 1111 = AF"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Logic operations"
      },
      {
       "type": "table",
       "headers": [
        "A",
        "B",
        "AND (論理積)",
        "OR (論理和)",
        "XOR (排他的論理和)"
       ],
       "rows": [
        [
         "0",
         "0",
         "0",
         "0",
         "0"
        ],
        [
         "0",
         "1",
         "0",
         "1",
         "1"
        ],
        [
         "1",
         "0",
         "0",
         "1",
         "1"
        ],
        [
         "1",
         "1",
         "1",
         "1",
         "0"
        ]
       ]
      },
      {
       "type": "p",
       "text": "**NOT** (否定) flips a bit. In a search engine, AND narrows results (both words), OR widens them (either word). A **Venn diagram** (ベン図) shows these sets visually."
      },
      {
       "type": "h",
       "text": "Basic statistics"
      },
      {
       "type": "ul",
       "items": [
        "**Mean** (平均値): total ÷ count. **Median** (中央値): the middle value when sorted. **Mode** (最頻値): the most frequent value.",
        "**Variance** and **standard deviation** (分散・標準偏差) measure how spread out the data is. A **correlation coefficient** (相関係数) ranges from −1 to 1.",
        "Units: k (10³), M (10⁶), G (10⁹), T (10¹²); and small units m (10⁻³), μ (10⁻⁶), n (10⁻⁹), p (10⁻¹²)."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "To count how many values n bits can hold, use 2ⁿ. To find bits needed for N items, find the smallest n with 2ⁿ ≥ N: 100 items need 7 bits (2⁷ = 128)."
      }
     ],
     "keyTerms": [
      {
       "term": "Bit / byte (ビット・バイト)",
       "def": "A bit is a single 0 or 1; a byte is 8 bits."
      },
      {
       "term": "Hexadecimal (16進数)",
       "def": "Base-16 notation using 0–9 and A–F; one digit equals four bits."
      },
      {
       "term": "XOR (排他的論理和)",
       "def": "A logic operation that is 1 only when the two inputs differ."
      },
      {
       "term": "Median (中央値)",
       "def": "The middle value of sorted data; less affected by extreme values than the mean."
      }
     ],
     "examTips": [
      "Check whether a question is about values (2ⁿ) or the largest value (2ⁿ − 1). 8 bits hold 256 values; the largest is 255.",
      "With extreme values in the data (one very high salary), the median describes the typical case better than the mean."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "3.1.2",
     "skill": "Follow algorithms in flowcharts and pseudo-language, choose data structures, and know basic sorting and searching.",
     "title": "Algorithms, Data Structures and Programming",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "An **algorithm** (アルゴリズム) is a step-by-step procedure for solving a problem. Every algorithm is built from three structures: **sequence** (順次), **selection** (選択, if) and **repetition** (繰返し, loops). IT Passport includes questions written in a **pseudo-language** (擬似言語) and expects you to trace the values of variables step by step."
      },
      {
       "type": "h",
       "text": "Data structures"
      },
      {
       "type": "table",
       "headers": [
        "Structure",
        "Rule",
        "Example use"
       ],
       "rows": [
        [
         "Array (配列)",
         "Elements of the same type accessed by index number.",
         "Monthly sales[1]…[12]"
        ],
        [
         "Stack (スタック)",
         "**LIFO**: last in, first out. push / pop.",
         "Undo history, function calls"
        ],
        [
         "Queue (キュー)",
         "**FIFO**: first in, first out. enqueue / dequeue.",
         "Print jobs waiting in order"
        ],
        [
         "List (リスト)",
         "Each element holds a pointer to the next; easy insert and delete.",
         "Playlists"
        ],
        [
         "Tree (木構造)",
         "Hierarchical parent-child structure.",
         "Folder structure"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Searching and sorting"
      },
      {
       "type": "ul",
       "items": [
        "**Linear search** (線形探索): check items one by one from the start; works on unsorted data.",
        "**Binary search** (2分探索): compare with the middle item and discard half each time; **data must be sorted**. For 1,000 items it needs at most about 10 comparisons.",
        "**Sorting** (整列): bubble sort swaps neighbouring items; selection sort repeatedly picks the smallest; faster methods include quicksort."
       ]
      },
      {
       "type": "scenario",
       "situation": "Pseudo-language: x ← 0; for i from 1 to 4: x ← x + i × 2; end; output x.",
       "question": "What is output?",
       "answer": "x = 2 + 4 + 6 + 8 = **20**. Trace one loop at a time and write the variable values in a small table."
      },
      {
       "type": "p",
       "text": "**Programming languages** include Python (popular for AI and data analysis), Java, C and JavaScript (runs in web browsers). **Markup languages** such as **HTML** (web page structure) and **XML** (data with user-defined tags) describe structure rather than steps. **CSS** sets the look of HTML pages."
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "Stack = a pile of plates (take the top one). Queue = a line at a till (first come, first served). Questions often push and pop a few items and ask what comes out."
      }
     ],
     "keyTerms": [
      {
       "term": "Stack (スタック)",
       "def": "A last-in, first-out data structure."
      },
      {
       "term": "Queue (キュー)",
       "def": "A first-in, first-out data structure."
      },
      {
       "term": "Binary search (2分探索)",
       "def": "A search on sorted data that halves the range at each comparison."
      },
      {
       "term": "Pseudo-language (擬似言語)",
       "def": "A simplified, language-neutral notation used in exam questions to describe algorithms."
      }
     ],
     "examTips": [
      "Binary search requires sorted data; if an option applies it to unsorted data, it is wrong.",
      "For pseudo-language questions, build a trace table with one column per variable and one row per loop."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    }
   ]
  },
  {
   "id": "3.2",
   "title": "Computer systems (コンピュータシステム)",
   "lessons": [
    {
     "id": "3.2.1",
     "skill": "Explain the five main units of a computer, CPU performance, memory types, storage and input/output interfaces.",
     "title": "Computer Components",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "A computer has five main units: **input**, **output**, **storage (memory)**, **arithmetic** and **control**. The arithmetic and control units together form the **CPU** (中央処理装置). CPU speed depends on its **clock frequency** (e.g. 3 GHz = 3 billion cycles per second) and on the number of **cores**: a **multi-core** processor can run several tasks in parallel."
      },
      {
       "type": "table",
       "headers": [
        "Memory / storage",
        "Feature"
       ],
       "rows": [
        [
         "Register (レジスタ)",
         "Inside the CPU; fastest, tiny."
        ],
        [
         "Cache memory (キャッシュメモリ)",
         "Small, fast SRAM between CPU and main memory to hide the speed gap."
        ],
        [
         "Main memory (主記憶, DRAM)",
         "Holds running programs and data; **volatile** (lost when power is off); needs refresh."
        ],
        [
         "ROM / flash memory",
         "**Non-volatile**; keeps data without power. Flash is used in SSDs and USB memory."
        ],
        [
         "SSD / HDD",
         "Auxiliary storage. SSD: flash, fast, shock-resistant. HDD: magnetic disks, cheap per GB."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Interfaces"
      },
      {
       "type": "ul",
       "items": [
        "**USB**: general-purpose wired connection; supports **bus power** and **hot plug** (connect while running).",
        "**HDMI**: digital video and audio in one cable. **DisplayPort** is another display interface.",
        "**Bluetooth**: short-range wireless for keyboards, earphones. **NFC**: very short range (a few cm), used for contactless payment and IC cards.",
        "A **device driver** (デバイスドライバ) is software that lets the OS control a specific device. **Plug and play** installs it automatically."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "The memory hierarchy runs register → cache → main memory → SSD/HDD: faster and smaller at the top, slower and larger at the bottom. Cache works because programs reuse recently used data."
      }
     ],
     "keyTerms": [
      {
       "term": "CPU (中央処理装置)",
       "def": "The unit that combines control and arithmetic functions and executes instructions."
      },
      {
       "term": "Cache memory (キャッシュメモリ)",
       "def": "Fast, small memory between the CPU and main memory that reduces waiting time."
      },
      {
       "term": "Volatile memory (揮発性メモリ)",
       "def": "Memory whose contents are lost when power is removed, such as DRAM."
      },
      {
       "term": "Device driver (デバイスドライバ)",
       "def": "Software that lets the operating system control a particular piece of hardware."
      }
     ],
     "examTips": [
      "DRAM is main memory and needs refreshing; SRAM is faster and used for cache. Both are volatile.",
      "NFC is the answer when the question mentions touching a card or phone to a reader."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "3.2.2",
     "skill": "Explain system configurations, availability and reliability design, OS and file management, backup and OSS.",
     "title": "System Configurations, Availability and Software",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "How systems are arranged affects speed, cost and reliability. In a **client-server system** clients request and servers provide services. A **thin client** keeps applications and data on the server, so lost terminals leak little data. **Virtualisation** (仮想化) runs several virtual machines on one physical server, and **VDI** delivers desktops from a server."
      },
      {
       "type": "h",
       "text": "Availability (稼働率)"
      },
      {
       "type": "p",
       "text": "**Availability = MTBF ÷ (MTBF + MTTR)**. **MTBF** (mean time between failures) is the average running time between failures; **MTTR** (mean time to repair) is the average repair time. For devices connected **in series** (all must work), multiply: 0.9 × 0.9 = **0.81**. **In parallel** (at least one must work): 1 − (1 − 0.9) × (1 − 0.9) = **0.99**."
      },
      {
       "type": "table",
       "headers": [
        "Design idea",
        "Meaning"
       ],
       "rows": [
        [
         "Fault tolerance (フォールトトレランス)",
         "Keep running despite a failure, e.g. duplicated parts."
        ],
        [
         "Fail-safe (フェールセーフ)",
         "On failure, move to the safe side, e.g. traffic lights all turn red."
        ],
        [
         "Fail-soft (フェールソフト)",
         "On failure, keep running with reduced function."
        ],
        [
         "Foolproof (フールプルーフ)",
         "Design so that user mistakes cannot cause harm."
        ],
        [
         "RAID 1 / RAID 5",
         "RAID 1 mirrors data on two disks; RAID 5 spreads data and parity over 3+ disks and survives one disk failure. RAID 0 (striping) is fast but has no redundancy."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Software and files"
      },
      {
       "type": "ul",
       "items": [
        "The **OS** (operating system) manages hardware, memory, files and tasks. Paths can be **absolute** (from the root) or **relative** (from the current directory; `..` means the parent).",
        "**Backup**: a **full** backup copies everything; a **differential** backup copies changes since the last full backup; an **incremental** backup copies changes since the last backup of any kind. Restoring from incremental needs the full plus every incremental.",
        "**OSS** examples: Linux (OS), Apache (web server), MySQL / PostgreSQL (DBMS). OSS is free to use and modify under its licence, but it is not necessarily free of all conditions."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "Parallel systems are more available than either part; series systems are less available than either part. If your answer goes the other way, recheck."
      }
     ],
     "keyTerms": [
      {
       "term": "Availability (稼働率)",
       "def": "MTBF ÷ (MTBF + MTTR): the share of time a system is working."
      },
      {
       "term": "Fail-safe (フェールセーフ)",
       "def": "A design that moves a system to a safe state when it fails."
      },
      {
       "term": "RAID 5",
       "def": "Distributes data and parity across three or more disks so that one disk can fail without data loss."
      },
      {
       "term": "Thin client (シンクライアント)",
       "def": "A terminal with minimal functions; applications and data stay on the server."
      }
     ],
     "examTips": [
      "Fail-safe = safety first (stop safely). Fail-soft = keep going partly. Foolproof = protects against user error. These three are often mixed up in options.",
      "Differential backup restore = full + latest differential. Incremental restore = full + every incremental in order."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    }
   ]
  },
  {
   "id": "3.3",
   "title": "Technical elements: databases, networks and security (技術要素)",
   "lessons": [
    {
     "id": "3.3.1",
     "skill": "Explain relational databases, keys, normalisation, basic SQL and transaction processing (ACID, locking, recovery).",
     "title": "Databases and SQL",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "A **database** stores shared data so that many users and programs can use it consistently. A **DBMS** (database management system) controls it. The most common type is the **relational database** (関係データベース), which stores data in **tables** of **rows** (records) and **columns** (fields)."
      },
      {
       "type": "table",
       "headers": [
        "Term",
        "Meaning"
       ],
       "rows": [
        [
         "Primary key (主キー)",
         "A column (or set of columns) that uniquely identifies each row; cannot be empty or duplicated."
        ],
        [
         "Foreign key (外部キー)",
         "A column that refers to the primary key of another table, linking the tables."
        ],
        [
         "Normalisation (正規化)",
         "Splitting tables to remove duplicated data so updates happen in one place."
        ],
        [
         "Index (インデックス)",
         "A structure that speeds up searches on a column."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Basic SQL"
      },
      {
       "type": "ul",
       "items": [
        "**Selection** (選択): pick rows that meet a condition — `SELECT * FROM 社員 WHERE 部署 = '営業'`.",
        "**Projection** (射影): pick columns — `SELECT 氏名, 部署 FROM 社員`.",
        "**Join** (結合): combine tables on a common column, such as an order table and a customer table on customer ID.",
        "Other statements: `INSERT`, `UPDATE`, `DELETE`; `GROUP BY` with `SUM` / `AVG` / `COUNT` for totals; `ORDER BY` to sort."
       ]
      },
      {
       "type": "h",
       "text": "Transactions"
      },
      {
       "type": "p",
       "text": "A **transaction** is a unit of work that must succeed or fail as a whole, such as moving money between accounts. The DBMS guarantees the **ACID** properties: atomicity, consistency, isolation, durability. **Commit** (コミット) confirms the changes; **rollback** (ロールバック) cancels them. **Exclusive control** (排他制御) locks data so two users cannot overwrite each other; two transactions each waiting for the other's lock is a **deadlock** (デッドロック). After a disk failure, the DBMS restores the backup and **rolls forward** (ロールフォワード) using the update log."
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "Selection = rows, projection = columns. A **NoSQL** database (key-value, document) handles huge or loosely structured data such as big data more flexibly than a relational database."
      }
     ],
     "keyTerms": [
      {
       "term": "Primary key (主キー)",
       "def": "A column or columns whose value uniquely identifies each row of a table."
      },
      {
       "term": "Normalisation (正規化)",
       "def": "Organising tables to remove redundancy and update anomalies."
      },
      {
       "term": "Exclusive control (排他制御)",
       "def": "Locking data during an update so simultaneous updates do not conflict."
      },
      {
       "term": "Rollback (ロールバック)",
       "def": "Cancelling a transaction's changes and returning to the state before it began."
      }
     ],
     "examTips": [
      "Questions show a small table and ask which SQL or which operation produces a given result. Read the WHERE condition carefully, especially AND versus OR.",
      "Rollback undoes an unfinished transaction; roll forward re-applies committed updates after restoring a backup."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "3.3.2",
     "skill": "Explain LAN/WAN, TCP/IP and common protocols, IP addressing, wireless and mobile communication, and network devices.",
     "title": "Networks and the Internet",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "A **LAN** (local area network) connects devices within a building; a **WAN** connects distant sites through a carrier. The internet runs on the **TCP/IP** protocol suite. Every device has an **IP address**: **IPv4** uses 32 bits (about 4.3 billion addresses) and **IPv6** uses 128 bits. Each network card also has a fixed 48-bit **MAC address**."
      },
      {
       "type": "table",
       "headers": [
        "Protocol",
        "Use"
       ],
       "rows": [
        [
         "HTTP / HTTPS",
         "Web pages; HTTPS encrypts with TLS."
        ],
        [
         "SMTP",
         "Sending email (and relaying between mail servers)."
        ],
        [
         "POP3 / IMAP",
         "Receiving email. POP3 downloads to the device; IMAP keeps mail on the server so several devices see the same mailbox."
        ],
        [
         "DNS",
         "Translates domain names (www.example.jp) into IP addresses."
        ],
        [
         "DHCP",
         "Automatically assigns IP addresses to devices that join the network."
        ],
        [
         "NTP / FTP",
         "NTP synchronises clocks; FTP transfers files."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Addresses and devices"
      },
      {
       "type": "ul",
       "items": [
        "**Private IP addresses** (e.g. 192.168.x.x) are used inside a LAN; **NAT / NAPT** translates them into a global address for the internet.",
        "A **router** forwards packets between networks using IP addresses; a **switch** (L2) forwards frames within a LAN using MAC addresses; a **default gateway** is the router a device uses to leave its own network.",
        "A **proxy server** relays web access for clients, for caching and filtering."
       ]
      },
      {
       "type": "h",
       "text": "Wireless and mobile"
      },
      {
       "type": "ul",
       "items": [
        "**Wi-Fi** (wireless LAN, IEEE 802.11): the network name is the **ESSID**; use **WPA3** encryption (WEP is broken).",
        "**5G**: high speed, ultra-low latency and many simultaneous connections. **LPWA** (low power wide area): low speed but very low power and long range, ideal for IoT sensors.",
        "**Tethering** shares a smartphone's mobile connection with a PC; an **MVNO** offers mobile service using another carrier's network; **eSIM** is a SIM built into the device."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "If a PC can reach other PCs by IP address but not by name, suspect DNS. If it gets no IP address at all, suspect DHCP."
      }
     ],
     "keyTerms": [
      {
       "term": "TCP/IP",
       "def": "The protocol suite on which the internet runs."
      },
      {
       "term": "DNS",
       "def": "The system that converts domain names into IP addresses."
      },
      {
       "term": "DHCP",
       "def": "A protocol that automatically assigns IP addresses and network settings."
      },
      {
       "term": "LPWA (省電力広域通信)",
       "def": "Low-power, wide-area wireless communication suited to IoT devices."
      }
     ],
     "examTips": [
      "Sending mail = SMTP. Receiving = POP3 (download) or IMAP (keep on server). This trio appears often.",
      "IPv4 = 32 bits, IPv6 = 128 bits, MAC = 48 bits."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      },
      {
       "title": "MIC: cybersecurity site for citizens (国民のためのサイバーセキュリティサイト)",
       "url": "https://www.soumu.go.jp/main_sosiki/cybersecurity/kokumin/"
      }
     ]
    },
    {
     "id": "3.3.3",
     "skill": "Identify information security threats and attacks, and explain risk management, ISMS and security organisations.",
     "title": "Security Threats and Security Management",
     "minutes": 17,
     "content": [
      {
       "type": "p",
       "text": "**Information security** protects three properties, the **CIA**: **confidentiality** (機密性, only authorised people can see data), **integrity** (完全性, data is accurate and not tampered with) and **availability** (可用性, data and systems can be used when needed). Some definitions add authenticity, accountability, non-repudiation and reliability."
      },
      {
       "type": "table",
       "headers": [
        "Threat",
        "What it is"
       ],
       "rows": [
        [
         "Ransomware (ランサムウェア)",
         "Encrypts files and demands a ransom; newer forms also threaten to publish stolen data."
        ],
        [
         "Worm / Trojan horse (ワーム・トロイの木馬)",
         "A worm spreads by itself over networks; a Trojan pretends to be useful software."
        ],
        [
         "Phishing (フィッシング)",
         "Fake emails or sites that trick people into giving passwords or card numbers."
        ],
        [
         "Targeted attack (標的型攻撃)",
         "Carefully crafted emails aimed at a specific organisation to plant malware."
        ],
        [
         "Social engineering (ソーシャルエンジニアリング)",
         "Tricking people, not machines: phone pretexting, shoulder surfing, searching rubbish (trashing)."
        ],
        [
         "SQL injection / XSS",
         "SQL injection sends crafted input to manipulate a database; cross-site scripting injects scripts into web pages viewed by others."
        ],
        [
         "DDoS attack",
         "Many machines (often a **botnet**) flood a server to stop the service."
        ],
        [
         "Brute force / password list attack",
         "Trying every combination, or reusing ID-password pairs leaked from another site."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Risk management and ISMS"
      },
      {
       "type": "p",
       "text": "**Risk assessment** (リスクアセスメント) = risk identification, risk analysis and risk evaluation. Then choose a **risk treatment**: avoid, reduce (mitigate), transfer (share) or retain (accept). An **ISMS** (information security management system) runs security as a PDCA cycle; **JIS Q 27001** (ISO/IEC 27001) is the certifiable standard. The top-level document is the **information security policy** (情報セキュリティ方針), approved by management."
      },
      {
       "type": "ul",
       "items": [
        "A **CSIRT** is the team that responds to security incidents; a **SOC** monitors networks and devices around the clock.",
        "A **zero-day attack** exploits a vulnerability before a fix is released. Apply **security patches** quickly and keep antivirus definitions updated.",
        "Insider threat: the **fraud triangle** (不正のトライアングル) says fraud needs **opportunity**, **motivation (pressure)** and **rationalisation**."
       ]
      },
      {
       "type": "scenario",
       "situation": "An accountant receives an urgent email that seems to come from the company president, asking for a payment to a new overseas account today.",
       "question": "What is this and what should they do?",
       "answer": "It is likely **business email compromise** (ビジネスメール詐欺, BEC), a form of social engineering. Do not pay; confirm with the president through a separate, known channel such as a phone call, and report it."
      }
     ],
     "keyTerms": [
      {
       "term": "Confidentiality (機密性)",
       "def": "Only authorised people can access the information."
      },
      {
       "term": "Ransomware (ランサムウェア)",
       "def": "Malware that encrypts data and demands payment to restore it."
      },
      {
       "term": "Social engineering (ソーシャルエンジニアリング)",
       "def": "Getting confidential information by exploiting human psychology rather than technology."
      },
      {
       "term": "ISMS",
       "def": "Information security management system: managing security risks with a PDCA cycle (ISO/IEC 27001)."
      }
     ],
     "examTips": [
      "Match the threat to the CIA property it harms: leak = confidentiality, tampering = integrity, service stop (DDoS) = availability.",
      "Password list attacks work because people reuse passwords; the countermeasure is unique passwords and multi-factor authentication."
     ],
     "sources": [
      {
       "title": "IPA: Top 10 information security threats (情報セキュリティ10大脅威)",
       "url": "https://www.ipa.go.jp/security/10threats/index.html"
      },
      {
       "title": "ISMS-AC: information security management system certification",
       "url": "https://isms.jp/"
      }
     ]
    },
    {
     "id": "3.3.4",
     "skill": "Explain security technologies: encryption (common key, public key, hybrid), hashes and digital signatures, PKI, authentication, and network defences.",
     "title": "Security Technology: Encryption, Authentication and Defences",
     "minutes": 17,
     "content": [
      {
       "type": "p",
       "text": "**Encryption** (暗号化) turns plain text into unreadable cipher text. In **common key cryptography** (共通鍵暗号方式), sender and receiver share one secret key: fast, but key distribution is hard, and n people need n(n − 1) ÷ 2 keys. In **public key cryptography** (公開鍵暗号方式), each person has a key pair: data encrypted with the receiver's **public key** can only be decrypted with the receiver's **private key** (秘密鍵). **Hybrid encryption** (as in TLS) uses public key cryptography to exchange a common key, then the fast common key for the data."
      },
      {
       "type": "h",
       "text": "Digital signatures and PKI"
      },
      {
       "type": "ol",
       "items": [
        "The sender makes a **hash value** (message digest) of the message. A hash is a fixed-length value; any change in the message changes the hash.",
        "The sender encrypts the hash with the **sender's private key**: this is the **digital signature** (ディジタル署名).",
        "The receiver decrypts the signature with the **sender's public key** and compares it with a hash of the received message. A match proves **who sent it** (authenticity) and that it was **not tampered with** (integrity).",
        "A **certification authority** (CA, 認証局) issues a **digital certificate** that binds a public key to its owner. This system of trust is **PKI** (public key infrastructure)."
       ]
      },
      {
       "type": "h",
       "text": "Authentication"
      },
      {
       "type": "ul",
       "items": [
        "**Multi-factor authentication** (多要素認証) combines different factors: **knowledge** (password), **possession** (smartphone, IC card) and **inherence** (biometrics such as fingerprints, face, veins). Two passwords are still one factor.",
        "A **one-time password** changes every login; **SSO** (single sign-on) lets one login give access to several systems; **CAPTCHA** checks that the user is a human.",
        "Biometrics can wrongly reject the real person (false rejection) or wrongly accept someone else (false acceptance); tightening one usually raises the other."
       ]
      },
      {
       "type": "table",
       "headers": [
        "Defence",
        "Role"
       ],
       "rows": [
        [
         "Firewall (ファイアウォール)",
         "Allows or blocks traffic between the internet and the internal network by rules."
        ],
        [
         "DMZ",
         "A zone between the internet and the internal LAN for public servers (web, mail)."
        ],
        [
         "WAF",
         "Inspects web application traffic and blocks attacks such as SQL injection and XSS."
        ],
        [
         "IDS / IPS",
         "Detects intrusions (IDS) or detects and blocks them (IPS)."
        ],
        [
         "VPN",
         "An encrypted virtual private line over the internet."
        ],
        [
         "MDM",
         "Centrally manages company smartphones: settings, apps, remote wipe if lost."
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "Signature: sign with the **sender's private** key, verify with the **sender's public** key. Confidential message: encrypt with the **receiver's public** key, decrypt with the **receiver's private** key. **Zero trust** means trusting no access by default, even from inside the network."
      }
     ],
     "keyTerms": [
      {
       "term": "Public key cryptography (公開鍵暗号方式)",
       "def": "Encryption with a key pair: a public key to encrypt, a matching private key to decrypt."
      },
      {
       "term": "Digital signature (ディジタル署名)",
       "def": "A hash encrypted with the sender's private key that proves the sender and detects tampering."
      },
      {
       "term": "Certification authority (認証局)",
       "def": "A trusted body that issues digital certificates binding public keys to their owners."
      },
      {
       "term": "Multi-factor authentication (多要素認証)",
       "def": "Authentication that combines two or more different factor types: knowledge, possession, inherence."
      }
     ],
     "examTips": [
      "A digital signature alone does not keep the message secret; it proves origin and integrity. For secrecy, also encrypt.",
      "Public web servers go in the DMZ, not in the internal LAN."
     ],
     "sources": [
      {
       "title": "IPA: information security (情報セキュリティ)",
       "url": "https://www.ipa.go.jp/security/index.html"
      },
      {
       "title": "National cybersecurity office (NISC)",
       "url": "https://www.nisc.go.jp/"
      }
     ]
    }
   ]
  },
  {
   "id": "3.4",
   "title": "New technologies: AI, IoT and data (新しい技術)",
   "lessons": [
    {
     "id": "3.4.1",
     "skill": "Explain AI, machine learning and generative AI and their risks, and describe IoT, big data, blockchain, AR/VR and other DX technologies.",
     "title": "AI, Generative AI, IoT and Data",
     "minutes": 18,
     "content": [
      {
       "type": "p",
       "text": "**AI** (artificial intelligence, 人工知能) lets computers perform tasks that need human-like judgement. Most AI today uses **machine learning** (機械学習): the system learns patterns from data instead of following hand-written rules. **Deep learning** (ディープラーニング) uses multi-layer **neural networks** and powers image recognition, speech recognition and translation."
      },
      {
       "type": "table",
       "headers": [
        "Type of learning",
        "How it learns",
        "Example"
       ],
       "rows": [
        [
         "Supervised learning (教師あり学習)",
         "From data labelled with the correct answer.",
         "Spam filtering, demand forecasting"
        ],
        [
         "Unsupervised learning (教師なし学習)",
         "Finds structure in unlabelled data.",
         "Customer clustering"
        ],
        [
         "Reinforcement learning (強化学習)",
         "Learns actions by trial and error to maximise a reward.",
         "Game play, robot control"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Generative AI"
      },
      {
       "type": "ul",
       "items": [
        "**Generative AI** (生成AI) creates new text, images, audio or code from a **prompt** (プロンプト, the instruction). Text generators are built on **LLMs** (large language models, 大規模言語モデル) trained on huge amounts of text.",
        "**Hallucination** (ハルシネーション): the AI produces confident but false content. Always check facts and sources before using outputs.",
        "Risks: leaking confidential data typed into prompts, infringing copyright, **bias** from training data, and deepfakes. Organisations set usage rules; Japan's **AI Guidelines for Business** (AI事業者ガイドライン) describe principles such as human-centredness, fairness, safety, transparency and accountability.",
        "**RAG** (retrieval-augmented generation) has the model look up trusted documents before answering, which reduces hallucination on company-specific questions."
       ]
      },
      {
       "type": "h",
       "text": "IoT, data and other technologies"
      },
      {
       "type": "ul",
       "items": [
        "**IoT** (Internet of Things): sensors collect data from things and **actuators** move them (motors, valves). **Edge computing** processes data near the device to cut delay and network load.",
        "**Big data** is characterised by volume, variety and velocity. A **data scientist** analyses it; **data mining** finds hidden patterns; **open data** is public data free to reuse.",
        "**Blockchain** (ブロックチェーン): a ledger shared across many computers in which each block holds the hash of the previous block, so past records are very hard to tamper with. It underpins crypto assets and **NFTs**.",
        "**AR** (augmented reality) overlays digital information on the real world; **VR** (virtual reality) creates a fully virtual space; a **digital twin** is a virtual copy of a real object or process used for simulation; the **metaverse** is a shared virtual space."
       ]
      },
      {
       "type": "scenario",
       "situation": "A sales team wants to paste customer contracts into a public generative AI chat service to get summaries faster.",
       "question": "What is the main risk and a sensible response?",
       "answer": "Confidential and personal data may leave the company and could be stored or used for training. Follow the company's AI usage rules: use an approved service whose terms exclude training on inputs, remove personal data, and check the summary for hallucinations."
      }
     ],
     "keyTerms": [
      {
       "term": "Machine learning (機械学習)",
       "def": "AI that learns patterns from data rather than following hand-written rules."
      },
      {
       "term": "Generative AI (生成AI)",
       "def": "AI that creates new content such as text, images or code from a prompt."
      },
      {
       "term": "Hallucination (ハルシネーション)",
       "def": "Plausible-sounding but false output from an AI model."
      },
      {
       "term": "Edge computing (エッジコンピューティング)",
       "def": "Processing data near where it is generated to reduce latency and network load."
      }
     ],
     "examTips": [
      "Labelled data = supervised; no labels = unsupervised; rewards by trial and error = reinforcement.",
      "For generative AI questions, the safe answer usually involves human checking of outputs and protecting confidential input data."
     ],
     "sources": [
      {
       "title": "IPA: AI-related resources",
       "url": "https://www.ipa.go.jp/digital/ai/index.html"
      },
      {
       "title": "IPA: digital transformation (DX) resources",
       "url": "https://www.ipa.go.jp/digital/index.html"
      }
     ]
    }
   ]
  }
 ],
 "quiz": [
  {
   "id": "d3-q1",
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "easy",
   "question": "What is the binary number 11010 in decimal?",
   "options": [
    "18",
    "26",
    "24",
    "52"
   ],
   "answer": [
    1
   ],
   "explanation": "11010 = 16 + 8 + 0 + 2 + 0 = 26. Choosing 52 is the result of shifting one place too far (doubling)."
  },
  {
   "id": "d3-q2",
   "skill": "3.1.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A warehouse wants a fixed-length binary code for each of its 300 product types. What is the minimum number of bits needed?",
   "options": [
    "8 bits",
    "9 bits",
    "10 bits",
    "300 bits"
   ],
   "answer": [
    1
   ],
   "explanation": "8 bits give 256 codes, which is not enough; 9 bits give 512, which covers 300. So 9 bits is the minimum."
  },
  {
   "id": "d3-q3",
   "skill": "3.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Values are added to an empty stack in the order 1, 2, 3. Then two values are taken out, and 4 is added, then one value is taken out. What is the last value taken out?",
   "options": [
    "1",
    "2",
    "3",
    "4"
   ],
   "answer": [
    3
   ],
   "explanation": "A stack is last in, first out: taking two out removes 3 and then 2, leaving 1. Adding 4 puts it on top, so the next value taken out is 4. With a queue the answer would differ."
  },
  {
   "id": "d3-q4",
   "skill": "3.1.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "Which statements about searching are correct? (Choose two.)",
   "options": [
    "Binary search requires the data to be sorted",
    "Linear search can only be used on sorted data",
    "For large sorted data, binary search usually needs far fewer comparisons than linear search",
    "Binary search checks every item from the start",
    "A queue is the best structure for binary search"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "Binary search halves a sorted range each time, so it needs about log₂N comparisons. Linear search checks items one by one from the start and works on unsorted data too."
  },
  {
   "id": "d3-q5",
   "skill": "3.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "Which memory sits between the CPU and main memory to reduce the effect of their speed difference?",
   "options": [
    "Cache memory",
    "Virtual memory",
    "HDD",
    "ROM"
   ],
   "answer": [
    0
   ],
   "explanation": "Cache memory is small, fast SRAM that holds recently used data close to the CPU. Virtual memory uses auxiliary storage to extend main memory, which is slower, not faster."
  },
  {
   "id": "d3-q6",
   "skill": "3.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "Two servers, each with availability 0.9, are connected so that the system works if at least one of them works. What is the system's availability?",
   "options": [
    "0.81",
    "0.90",
    "0.99",
    "1.80"
   ],
   "answer": [
    2
   ],
   "explanation": "This is a parallel configuration: 1 − (1 − 0.9) × (1 − 0.9) = 1 − 0.01 = 0.99. The value 0.81 is the series result, where both must work."
  },
  {
   "id": "d3-q7",
   "skill": "3.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "When a railway signalling system detects a fault, it switches all signals to red so that trains stop. Which design idea is this?",
   "options": [
    "Fail-soft",
    "Foolproof",
    "Fail-safe",
    "Load balancing"
   ],
   "answer": [
    2
   ],
   "explanation": "Fail-safe moves the system to the safe side when a failure occurs. Fail-soft would keep running with reduced function, and foolproof protects against operator mistakes."
  },
  {
   "id": "d3-q8",
   "skill": "3.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "In a relational database, which operation takes only the columns 'name' and 'department' from an employee table?",
   "options": [
    "Selection",
    "Projection",
    "Join",
    "Rollback"
   ],
   "answer": [
    1
   ],
   "explanation": "Projection picks columns. Selection picks rows that meet a condition, a join combines tables, and rollback cancels a transaction."
  },
  {
   "id": "d3-q9",
   "skill": "3.3.1",
   "type": "multi",
   "difficulty": "hard",
   "question": "Two staff members try to update the same stock record at the same moment. Which statements are correct? (Choose two.)",
   "options": [
    "Without exclusive control, one update can overwrite the other and the stock count becomes wrong",
    "Locking the record during an update prevents this conflict",
    "Normalisation alone solves simultaneous updates",
    "A deadlock means the update finished successfully",
    "Rollback permanently saves both updates"
   ],
   "answer": [
    0,
    1
   ],
   "explanation": "Exclusive control (locking) stops lost updates when two users change the same data. Normalisation removes redundancy but does not control concurrency; a deadlock is two transactions waiting for each other; rollback cancels changes."
  },
  {
   "id": "d3-q10",
   "skill": "3.3.2",
   "type": "single",
   "difficulty": "easy",
   "question": "Staff want to read the same mailbox from a PC and a smartphone, with messages kept on the mail server. Which protocol fits for receiving mail?",
   "options": [
    "SMTP",
    "POP3",
    "IMAP",
    "DHCP"
   ],
   "answer": [
    2
   ],
   "explanation": "IMAP manages mail on the server, so several devices see the same state. POP3 normally downloads mail to one device, SMTP sends mail, and DHCP assigns IP addresses."
  },
  {
   "id": "d3-q11",
   "skill": "3.3.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A factory plans hundreds of battery-powered sensors spread over a large site, each sending a few bytes every hour for years. Which communication suits best?",
   "options": [
    "LPWA",
    "HDMI",
    "Wired Gigabit Ethernet to every sensor",
    "NFC"
   ],
   "answer": [
    0
   ],
   "explanation": "LPWA offers low power consumption and long range at low speed, which suits small, infrequent IoT data. NFC works only over a few centimetres, HDMI is for video, and wiring every sensor would be costly."
  },
  {
   "id": "d3-q12",
   "skill": "3.3.3",
   "type": "single",
   "difficulty": "medium",
   "question": "An attacker uses ID and password pairs leaked from one shopping site to log in to many other sites. Which attack is this, and what helps most?",
   "options": [
    "DDoS attack; add more servers",
    "Password list attack; use different passwords per site and multi-factor authentication",
    "SQL injection; validate input",
    "Shoulder surfing; use privacy screens"
   ],
   "answer": [
    1
   ],
   "explanation": "Reusing leaked pairs on other sites is a password list attack; it works only when people reuse passwords. Unique passwords and multi-factor authentication defeat it. The other options are different attacks."
  },
  {
   "id": "d3-q13",
   "skill": "3.3.4",
   "type": "single",
   "difficulty": "hard",
   "question": "A sends B a contract file with a digital signature. Which key does B use to verify the signature?",
   "options": [
    "A's private key",
    "A's public key",
    "B's private key",
    "B's public key"
   ],
   "answer": [
    1
   ],
   "explanation": "A signs with A's private key, so anyone can verify with A's public key, proving A sent it and it was not changed. B's keys are used when someone wants to send B a message only B can read."
  },
  {
   "id": "d3-q14",
   "skill": "3.4.1",
   "type": "multi",
   "difficulty": "medium",
   "question": "A company is introducing a generative AI assistant for staff. Which rules are appropriate? (Choose two.)",
   "options": [
    "Check facts and sources in outputs before using them externally",
    "Paste customer personal data freely, because the AI is always accurate",
    "Do not enter confidential information into services not approved by the company",
    "Publish all AI outputs without review to save time",
    "Assume AI outputs never infringe copyright"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "Generative AI can hallucinate, so outputs need human checks, and confidential data must stay in approved services. AI is not always accurate, unreviewed publishing spreads errors, and outputs can resemble protected works."
  }
 ]
};
