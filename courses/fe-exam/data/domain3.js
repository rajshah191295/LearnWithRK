/* Domain 3 of the FE course: Technology Elements: Database, Network, Security (技術要素).
   Everything is our own writing: explanations, scenarios and questions. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Technology Elements: Database, Network, Security (技術要素)",
  "weight": 18,
  "summary": "This is the largest 科目A domain. It covers three pillars of modern systems: relational databases (design, normalization, SQL and transactions), networks (the TCP/IP protocol suite, addressing and the services that make the internet work) and information security (cryptography, authentication, attacks and countermeasures). Database and network questions are often small calculations or 'what does this SQL return' puzzles; security questions test whether you can match a threat to the right control. Security also carries straight into 科目B, where four of the twenty questions are security scenarios.",
  "objectives": [
    "Design tables with primary and foreign keys, normalize them to third normal form, and predict the result of SELECT, JOIN, GROUP BY and subqueries",
    "Explain ACID, locking, deadlocks, logs and backup methods, and choose the right recovery action after a failure",
    "Relate protocols and devices to OSI layers, calculate subnets and transfer times, and explain DNS, DHCP, NAT and ports",
    "Choose between common-key and public-key cryptography, explain hashes, digital signatures, PKI and multi-factor authentication",
    "Recognise common attacks (malware, phishing, SQL injection, XSS, CSRF, DoS, password attacks) and match them to countermeasures and risk treatments"
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Design, query and protect relational databases",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Design relational tables with keys, normalize them to third normal form, and read and write SQL queries with joins, grouping and subqueries.",
          "title": "Relational databases, normalization and SQL",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "A relational database stores data in **tables (表)** of rows and columns. A **primary key (主キー)** uniquely identifies each row and may not be NULL; a **foreign key (外部キー)** refers to the primary key of another table, and **referential integrity (参照制約)** stops it from pointing at a row that does not exist." },
            { "type": "h", "text": "Normalization (正規化)" },
            { "type": "table", "headers": ["Form", "Rule", "Fix"], "rows": [
              ["First normal form (第1正規形)", "Every value is atomic; no repeating groups", "Move each repeating item to its own row"],
              ["Second normal form (第2正規形)", "1NF, and no non-key column depends on only part of a composite key (no partial dependency, 部分関数従属)", "Split out columns that depend on part of the key"],
              ["Third normal form (第3正規形)", "2NF, and no non-key column depends on another non-key column (no transitive dependency, 推移関数従属)", "Split out columns that depend on a non-key column"]
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: normalizing an order form", "text": "Unnormalized: Order(order_no, order_date, customer_no, customer_name, {product_code, product_name, qty}). 1NF: one row per order line, key (order_no, product_code). 2NF: order_date and customer_no depend only on order_no, and product_name only on product_code, so split into Order(order_no, order_date, customer_no, customer_name), Product(product_code, product_name) and OrderLine(order_no, product_code, qty). 3NF: customer_name depends on customer_no, a non-key column, so move it to Customer(customer_no, customer_name)." },
            { "type": "h", "text": "SQL essentials" },
            { "type": "ul", "items": [
              "`SELECT columns FROM table WHERE row-condition GROUP BY columns HAVING group-condition ORDER BY columns`. WHERE filters rows before grouping; HAVING filters groups after aggregation.",
              "Aggregate functions: COUNT, SUM, AVG, MAX, MIN. `COUNT(column)` ignores NULLs.",
              "**Inner join**: only rows with a match on both sides. **Left outer join**: every row of the left table, with NULLs where the right side has no match.",
              "Subquery: `WHERE price > (SELECT AVG(price) FROM PRODUCT)` compares each row with a value computed from the whole table.",
              "A **view (ビュー)** is a stored query that looks like a table; an **index (インデックス)** speeds up searches on a column but slows down inserts and updates."
            ] },
            { "type": "table", "headers": ["DEPT d", "EMP e (dept_code)", "Inner join rows", "Left outer join rows (DEPT on the left)"], "rows": [
              ["D1 Sales, D2 Dev, D3 HR", "E1 (D1), E2 (D1), E3 (D2), E4 (NULL)", "Sales–E1, Sales–E2, Dev–E3 (3 rows)", "Sales–E1, Sales–E2, Dev–E3, HR–NULL (4 rows)"]
            ] },
            { "type": "scenario", "situation": "A library table Loan(loan_id, member_id, member_phone, book_id, loan_date) has primary key loan_id. Staff complain that when a member changes phone number, some loan rows still show the old one.", "question": "Which normal form is violated and how should the table be fixed?", "answer": "member_phone depends on member_id, a non-key column, which is a transitive dependency, so the table is in 2NF but not 3NF. Move member_phone to a Member(member_id, member_phone) table and keep only member_id in Loan; the phone number is then stored once and updated in one place." }
          ],
          "keyTerms": [
            { "term": "Primary key (主キー)", "def": "Column or columns whose value uniquely identifies each row; must be unique and not NULL." },
            { "term": "Foreign key (外部キー)", "def": "Column that refers to the primary key of another table, enforcing referential integrity." },
            { "term": "Normalization (正規化)", "def": "Splitting tables to remove redundancy and update anomalies, stage by stage from 1NF to 3NF." },
            { "term": "Partial functional dependency (部分関数従属)", "def": "A non-key column depending on only part of a composite key; removed in 2NF." },
            { "term": "Transitive functional dependency (推移関数従属)", "def": "A non-key column depending on another non-key column; removed in 3NF." },
            { "term": "Outer join (外部結合)", "def": "Join that keeps unmatched rows from one or both tables, filling missing columns with NULL." },
            { "term": "HAVING clause", "def": "Condition applied to groups after GROUP BY and aggregation, unlike WHERE, which filters rows first." }
          ],
          "examTips": [
            "Normal-form questions: first find the key, then ask 'does this column depend on the whole key, and only the key?'",
            "For 'how many rows does this SQL return', write out the intermediate table: rows after WHERE, groups after GROUP BY, then HAVING.",
            "Left outer join returns at least as many rows as the left table has.",
            "AVG ignores NULLs; > versus >= on the boundary value is a favourite trap."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "IPA: Fundamental Information Technology Engineer Examination", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Explain ACID properties, locking and deadlocks, and use logs, checkpoints and backups to recover a database after a failure.",
          "title": "Transactions and concurrency",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "A **transaction (トランザクション)** is a unit of work that must succeed or fail as a whole, such as moving money from one account to another. Databases guarantee four **ACID** properties for transactions." },
            { "type": "table", "headers": ["Property", "Meaning", "Example"], "rows": [
              ["Atomicity (原子性)", "All or nothing", "The debit and the credit are both applied, or neither is"],
              ["Consistency (一貫性)", "The database moves between valid states", "Total money is unchanged by a transfer"],
              ["Isolation (独立性)", "Concurrent transactions do not see each other's half-finished work", "A report never sees the debit without the credit"],
              ["Durability (耐久性)", "Committed results survive failures", "After COMMIT, a crash cannot lose the transfer"]
            ] },
            { "type": "h", "text": "Concurrency control (排他制御)" },
            { "type": "table", "headers": ["Held by T1 / requested by T2", "Shared lock (共有ロック)", "Exclusive lock (専有ロック)"], "rows": [
              ["Shared lock", "Granted (both may read)", "Waits"],
              ["Exclusive lock", "Waits", "Waits"]
            ] },
            { "type": "ul", "items": [
              "Without control, anomalies occur: **lost update** (two writers overwrite each other), **dirty read** (reading uncommitted data that is later rolled back), **non-repeatable read** and **phantom read**.",
              "**Two-phase locking (2相ロック)**: acquire all locks before releasing any; this guarantees serializable results.",
              "**Deadlock (デッドロック)**: two transactions each wait for a lock the other holds. Prevent it by locking resources in a fixed order; detect it with a wait-for graph and roll one transaction back.",
              "Lock granularity: locking whole tables is simple but reduces concurrency; row locks allow more concurrency but cost more overhead."
            ] },
            { "type": "h", "text": "Logs, checkpoints and recovery" },
            { "type": "p", "text": "The DBMS writes a **log (ログ, journal)** with the **before-image (更新前ログ)** and **after-image (更新後ログ)** of every update. At a **checkpoint (チェックポイント)** buffered updates are written to disk. After a system crash, transactions committed after the last checkpoint are redone with after-images (**rollforward, ロールフォワード**) and transactions not committed at the crash are undone with before-images (**rollback, ロールバック**). After a disk failure, restore the latest backup and roll forward with the log." },
            { "type": "callout", "kind": "example", "title": "Worked example: full, differential and incremental backups", "text": "Full backup on Sunday; the disk fails on Thursday morning. With **differential (差分)** backups (all changes since the last full) taken Monday to Wednesday, restore Sunday's full plus only Wednesday's differential: 2 sets. With **incremental (増分)** backups (changes since the previous backup of any kind), restore Sunday's full plus Monday's, Tuesday's and Wednesday's incrementals in order: 4 sets. Differential backups take longer to make each day but restore faster." },
            { "type": "scenario", "situation": "In a ticket system, a clerk's transaction reduced the seats left from 5 to 4 but had not committed. A second clerk's screen read 4 and sold accordingly. The first transaction then failed and rolled back.", "question": "What anomaly occurred, and what prevents it?", "answer": "A dirty read: the second transaction read data that was never committed. An exclusive lock held until commit (or an isolation level of at least READ COMMITTED) stops other transactions from reading the uncommitted value." }
          ],
          "keyTerms": [
            { "term": "ACID", "def": "Atomicity, consistency, isolation and durability: the guarantees a DBMS gives transactions." },
            { "term": "Exclusive lock (専有ロック)", "def": "Lock for updating; no other transaction may lock the resource while it is held." },
            { "term": "Shared lock (共有ロック)", "def": "Lock for reading; other shared locks are allowed but exclusive locks must wait." },
            { "term": "Deadlock (デッドロック)", "def": "Two or more transactions each waiting for locks held by another, so none can proceed." },
            { "term": "Rollforward (ロールフォワード)", "def": "Redoing committed updates from after-images in the log." },
            { "term": "Rollback (ロールバック)", "def": "Undoing uncommitted updates using before-images in the log." },
            { "term": "Differential backup (差分バックアップ)", "def": "Backup of all changes since the last full backup." }
          ],
          "examTips": [
            "Recovery questions: committed after the checkpoint → rollforward; not committed at failure → rollback; committed before the checkpoint → nothing.",
            "Shared + shared is the only compatible lock combination.",
            "Deadlock prevention = same lock order; deadlock resolution = abort one transaction.",
            "Differential restore = full + latest differential; incremental restore = full + every incremental since."
          ],
          "sources": [
            { "title": "IPA: Examination syllabus (試験要綱・シラバス)", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Understand networks and the TCP/IP protocol suite",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Relate protocols and devices to OSI layers, calculate IPv4 subnets and transfer times, and explain TCP, UDP, DNS, DHCP, NAT and well-known ports.",
          "title": "Networks and TCP/IP",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "The **OSI reference model (OSI参照モデル)** splits communication into seven layers; the internet uses the four-layer TCP/IP model. Knowing which layer a protocol or device works at answers many questions directly." },
            { "type": "table", "headers": ["OSI layer", "Examples", "Device"], "rows": [
              ["7 Application (アプリケーション層)", "HTTP, SMTP, POP3, IMAP, DNS, FTP, SSH", "Gateway, proxy"],
              ["4 Transport (トランスポート層)", "TCP, UDP", "–"],
              ["3 Network (ネットワーク層)", "IP, ICMP", "Router (ルータ), L3 switch"],
              ["2 Data link (データリンク層)", "Ethernet, MAC addresses", "Switch (L2スイッチ), bridge"],
              ["1 Physical (物理層)", "Cables, signals", "Repeater, hub"]
            ] },
            { "type": "h", "text": "IPv4 addressing and subnets" },
            { "type": "p", "text": "An IPv4 address is 32 bits, written as four decimal numbers. The **subnet mask (サブネットマスク)** or CIDR prefix (/26) says how many leading bits form the network part. With h host bits, a subnet has 2^h addresses and 2^h − 2 usable hosts, because the all-0s host part is the network address and the all-1s host part is the broadcast address. Private address ranges (RFC 1918) are 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31) and 192.168.0.0/16. IPv6 addresses are 128 bits." },
            { "type": "callout", "kind": "example", "title": "Worked example: subnet and transfer time", "text": "Host 172.16.5.130/26: 6 host bits → blocks of 64 (0–63, 64–127, 128–191, …). 130 lies in 128–191, so network 172.16.5.128, broadcast 172.16.5.191, usable hosts 64 − 2 = 62. Transfer time: a 100 MB file over a 100 Mbps line with 80% effective use takes 100 × 8 Mbit ÷ (100 × 0.8 Mbps) = 800 ÷ 80 = 10 seconds. Always convert bytes to bits (× 8)." },
            { "type": "h", "text": "TCP, UDP and key services" },
            { "type": "ul", "items": [
              "**TCP**: connection-oriented (3-way handshake), ordered and reliable with acknowledgements and retransmission. Used for web, email, file transfer.",
              "**UDP**: connectionless, no retransmission, low overhead. Used for DNS queries, VoIP and streaming, where speed matters more than perfect delivery.",
              "Well-known ports: HTTP 80, HTTPS 443, SMTP 25, POP3 110, IMAP 143, DNS 53, SSH 22, FTP 20/21, Telnet 23.",
              "**DNS** turns domain names into IP addresses; **DHCP** hands out IP addresses and settings automatically; **ARP** finds the MAC address for an IP address on the local network.",
              "**NAT** translates private to global addresses; **NAPT** also translates port numbers so many hosts can share one global address."
            ] },
            { "type": "scenario", "situation": "A video-conferencing product sends voice packets every 20 ms. A packet that arrives late is useless, because the moment has passed.", "question": "Should the voice stream use TCP or UDP, and why?", "answer": "UDP. TCP would retransmit lost packets and hold back later ones until the gap is filled, adding delay that is worse than a brief glitch. UDP delivers what arrives immediately, and the application tolerates occasional loss." }
          ],
          "keyTerms": [
            { "term": "OSI reference model (OSI参照モデル)", "def": "Seven-layer model of network communication, from physical (1) to application (7)." },
            { "term": "Subnet mask (サブネットマスク)", "def": "Bit mask separating the network part from the host part of an IP address." },
            { "term": "Private IP address (プライベートIPアドレス)", "def": "Addresses reserved for internal networks by RFC 1918: 10/8, 172.16/12, 192.168/16." },
            { "term": "TCP", "def": "Connection-oriented transport protocol providing reliable, ordered delivery." },
            { "term": "UDP", "def": "Connectionless transport protocol with low overhead and no delivery guarantee." },
            { "term": "DNS", "def": "Service that resolves domain names to IP addresses." },
            { "term": "NAPT", "def": "Address translation that also rewrites port numbers so many private hosts share one global address." }
          ],
          "examTips": [
            "Usable hosts = 2^(host bits) − 2. A /23 has 9 host bits: 510 hosts.",
            "Transfer time: bytes × 8 ÷ (line speed × efficiency). Watch MB vs Mbps.",
            "Router = layer 3 (IP addresses), switch = layer 2 (MAC addresses), repeater/hub = layer 1.",
            "172.16.0.0/12 runs only up to 172.31.255.255: 172.32.x.x is a global address."
          ],
          "sources": [
            { "title": "RFC 791: Internet Protocol", "url": "https://www.rfc-editor.org/rfc/rfc791" },
            { "title": "RFC 9293: Transmission Control Protocol (TCP)", "url": "https://www.rfc-editor.org/rfc/rfc9293" },
            { "title": "RFC 1918: Address Allocation for Private Internets", "url": "https://www.rfc-editor.org/rfc/rfc1918" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "Protect information with cryptography, authentication and security controls",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Choose between common-key and public-key cryptography, and explain hash functions, digital signatures, PKI and authentication methods including multi-factor authentication.",
          "title": "Cryptography and authentication",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "Information security protects three properties: **confidentiality (機密性)**, **integrity (完全性)** and **availability (可用性)**, the CIA triad. Cryptography mainly serves the first two." },
            { "type": "table", "headers": ["", "Common-key (共通鍵暗号)", "Public-key (公開鍵暗号)"], "rows": [
              ["Keys", "One shared secret key for encrypting and decrypting", "A key pair: public key (shared) and private key (kept secret)"],
              ["Examples", "AES", "RSA, elliptic-curve cryptography"],
              ["Speed", "Fast", "Slow"],
              ["Keys for n people to talk pairwise", "n(n − 1) ÷ 2 (10 people → 45)", "2n (10 people → 20)"],
              ["Main problem", "Delivering the key safely", "Proving a public key really belongs to its owner"]
            ] },
            { "type": "callout", "kind": "definition", "title": "Hybrid cryptography (ハイブリッド暗号)", "text": "Real protocols such as TLS combine both: the bulk data is encrypted with a randomly generated common key (fast), and that common key is encrypted with the recipient's public key (solving key delivery). Only the recipient's private key can recover the common key." },
            { "type": "h", "text": "Hashes, signatures and PKI" },
            { "type": "ul", "items": [
              "A **hash function (ハッシュ関数)** such as SHA-256 produces a fixed-length digest from any input. It is one-way (the input cannot be recovered) and collision-resistant (finding two inputs with the same digest is infeasible). Any change to the input changes the digest.",
              "**Digital signature (デジタル署名)**: the sender hashes the message and encrypts the digest with the sender's **private key**. The receiver decrypts it with the sender's **public key** and compares it with a fresh hash, proving origin (authentication), integrity and non-repudiation.",
              "**PKI**: a **certificate authority (認証局, CA)** signs a **digital certificate** binding a public key to its owner. Verifiers check the certificate's signature with the CA's public key, and check revocation with a CRL or OCSP.",
              "A **MAC (message authentication code)** uses a shared secret key with a hash to prove integrity and origin between two parties, but not non-repudiation."
            ] },
            { "type": "h", "text": "Authentication (認証)" },
            { "type": "p", "text": "Authentication factors are **knowledge** (password, PIN), **possession** (smartphone, IC card, hardware token) and **inherence** (fingerprint, face, vein). **Multi-factor authentication (多要素認証)** combines two or more different factors; a password plus a PIN is still single-factor. Biometric systems trade off the **false acceptance rate (FAR, 他人受入率)** against the **false rejection rate (FRR, 本人拒否率)**: making one stricter raises the other. A one-time password or challenge–response stops a captured password from being replayed." },
            { "type": "scenario", "situation": "A design firm emails large CAD files to a partner. The files must stay confidential, the partner must be sure they came from the firm unaltered, and nobody wants to arrange a shared password in advance.", "question": "What combination of techniques fits?", "answer": "Sign the file (hash, then encrypt the digest with the firm's private key) and encrypt it with hybrid cryptography: a random common key encrypts the file, and the partner's public key, verified through its CA certificate, encrypts that common key. The partner decrypts with its private key and verifies the signature with the firm's public key." }
          ],
          "keyTerms": [
            { "term": "Common-key cryptography (共通鍵暗号方式)", "def": "Encryption where sender and receiver share the same secret key; fast, but key delivery is hard. Example: AES." },
            { "term": "Public-key cryptography (公開鍵暗号方式)", "def": "Encryption with a key pair: data encrypted with one key can only be decrypted with the other. Example: RSA." },
            { "term": "Hash function (ハッシュ関数)", "def": "One-way function producing a fixed-length digest; used to detect tampering." },
            { "term": "Digital signature (デジタル署名)", "def": "Hash of a message encrypted with the signer's private key, verified with the signer's public key." },
            { "term": "Certificate authority (認証局, CA)", "def": "Trusted third party that issues digital certificates binding public keys to their owners." },
            { "term": "Multi-factor authentication (多要素認証)", "def": "Authentication using two or more different factor types: knowledge, possession, inherence." },
            { "term": "False acceptance rate (他人受入率)", "def": "Probability that a biometric system wrongly accepts an impostor." }
          ],
          "examTips": [
            "Who uses which key: encrypt with the recipient's public key; sign with the sender's private key; verify a certificate with the CA's public key.",
            "A hash alone gives integrity, not confidentiality: it is not encryption and cannot be 'decrypted'.",
            "Two things you know is not MFA; MFA needs two different factor types.",
            "Lowering FAR (stricter) raises FRR, and vice versa."
          ],
          "sources": [
            { "title": "NIST FIPS 197: Advanced Encryption Standard (AES)", "url": "https://csrc.nist.gov/pubs/fips/197/final" },
            { "title": "NIST FIPS 180-4: Secure Hash Standard (SHS)", "url": "https://csrc.nist.gov/pubs/fips/180-4/upd1/final" }
          ]
        },
        {
          "id": "3.3.2",
          "skill": "Recognise common threats and attacks and match them to technical, physical and organisational countermeasures, including risk treatment and ISMS.",
          "title": "Threats, attacks and countermeasures",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "A **threat (脅威)** exploits a **vulnerability (脆弱性)** to harm an asset; the resulting **risk (リスク)** depends on likelihood and impact. FE questions describe an attack and ask you to name it, or name an attack and ask for the most effective countermeasure." },
            { "type": "table", "headers": ["Attack", "What happens", "Key countermeasure"], "rows": [
              ["SQL injection (SQLインジェクション)", "Input changes the structure of an SQL statement", "Placeholders (prepared statements)"],
              ["Cross-site scripting, XSS (クロスサイトスクリプティング)", "A script injected into a page runs in other users' browsers", "Escape output (HTML entity encoding)"],
              ["Cross-site request forgery, CSRF", "A trap page makes a logged-in user's browser send an unwanted request", "Secret token in forms, re-authentication for important actions"],
              ["DoS / DDoS", "Floods a service so legitimate users cannot use it", "Rate limiting, CDN or DDoS protection services"],
              ["Password list attack (パスワードリスト攻撃)", "ID/password pairs leaked from another site are tried", "No password reuse, multi-factor authentication"],
              ["Brute force / reverse brute force", "Many passwords for one ID / one common password for many IDs", "Lockout (for brute force), MFA, monitoring"],
              ["Phishing, business email compromise", "Fake emails or sites trick users into giving credentials or paying", "Training, sender authentication (SPF, DKIM, DMARC), verification by phone"],
              ["Ransomware (ランサムウェア)", "Encrypts data and demands payment", "Offline backups, patching, network isolation on infection"]
            ] },
            { "type": "h", "text": "Network defences" },
            { "type": "ul", "items": [
              "**Firewall (ファイアウォール)**: allows or blocks traffic by address and port. A **DMZ** holds public servers between the internet and the internal LAN.",
              "**WAF (Web Application Firewall)**: inspects HTTP content to block SQL injection, XSS and similar attacks against web applications.",
              "**IDS** detects and alerts on suspicious traffic; **IPS** sits inline and also blocks it.",
              "**VPN** creates an encrypted tunnel over the internet for remote access or site-to-site links.",
              "Social engineering (ソーシャルエンジニアリング) attacks people, not systems: shoulder surfing, impersonation calls, trashing (searching discarded paper)."
            ] },
            { "type": "h", "text": "Risk management and ISMS" },
            { "type": "callout", "kind": "example", "title": "The four risk treatments", "text": "**Risk reduction (低減)**: lower likelihood or impact, e.g. install a WAF or encrypt laptops. **Risk avoidance (回避)**: stop the risky activity, e.g. discontinue an insecure service. **Risk transfer (移転)**: shift the financial impact, e.g. buy cyber insurance or outsource under contract. **Risk acceptance (受容)**: knowingly take a small risk without further action. An **ISMS (情報セキュリティマネジメントシステム)** based on ISO/IEC 27001 runs this as a PDCA cycle, and a **CSIRT** handles incidents when they happen." },
            { "type": "scenario", "situation": "An online shop's login logs show thousands of attempts from many IP addresses, each using a different customer ID with exactly the password that customer uses on a gaming site that was recently breached.", "question": "What attack is this, and what are the best countermeasures?", "answer": "A password list attack (credential stuffing): the attackers replay ID/password pairs leaked elsewhere, so each account is hit only once and lockout never triggers. Offer or require multi-factor authentication, alert users about suspicious logins, check passwords against known leaked lists and advise customers never to reuse passwords." }
          ],
          "keyTerms": [
            { "term": "Vulnerability (脆弱性)", "def": "A weakness that a threat can exploit, such as an unpatched bug or weak password." },
            { "term": "Cross-site scripting, XSS (クロスサイトスクリプティング)", "def": "Attack that injects a script into a web page so it runs in other users' browsers." },
            { "term": "CSRF (クロスサイトリクエストフォージェリ)", "def": "Attack that makes a logged-in user's browser send a request the user did not intend." },
            { "term": "Password list attack (パスワードリスト攻撃)", "def": "Logging in with ID/password pairs leaked from other services, exploiting password reuse." },
            { "term": "WAF", "def": "Firewall that inspects web application traffic to block attacks such as SQL injection and XSS." },
            { "term": "IPS (侵入防止システム)", "def": "System that detects attacks in network traffic and blocks them in real time." },
            { "term": "Risk transfer (リスク移転)", "def": "Shifting a risk's financial impact to another party, for example through insurance." },
            { "term": "ISMS", "def": "Information security management system: an organisation-wide PDCA framework for managing security risks (ISO/IEC 27001)." }
          ],
          "examTips": [
            "Match the fix to the attack: SQL injection → placeholders; XSS → escape output; CSRF → tokens; password list → MFA and no reuse.",
            "IDS only detects; IPS detects and blocks.",
            "Insurance is always risk transfer; stopping the activity is always risk avoidance.",
            "Read IPA's annual '10 Major Security Threats' list: its themes appear in both 科目A and 科目B."
          ],
          "sources": [
            { "title": "IPA: 10 Major Security Threats (情報セキュリティ10大脅威)", "url": "https://www.ipa.go.jp/security/10threats/index.html" },
            { "title": "IPA: How to Secure Your Web Site (安全なウェブサイトの作り方)", "url": "https://www.ipa.go.jp/security/vuln/websecurity/about.html" },
            { "title": "OWASP Top 10", "url": "https://owasp.org/Top10/" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A table Employee(emp_no, emp_name, dept_code, dept_name) has the primary key emp_no. All values are atomic, and dept_name is determined by dept_code. Which statement is correct?",
      "options": [
        "It is in first normal form but not second, because dept_name depends on part of the key",
        "It is in second normal form but not third, because dept_name depends on the non-key column dept_code",
        "It is in third normal form, because the primary key is a single column",
        "It is not in first normal form, because department data repeats for each employee"
      ],
      "answer": [1],
      "explanation": "With a single-column key there can be no partial dependency, so the table is automatically in 2NF. But emp_no → dept_code → dept_name is a transitive dependency, which 3NF forbids; dept_name belongs in a Department table. A single-column key does not guarantee 3NF, and repeated values across rows are redundancy, not a repeating group."
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "single", "difficulty": "hard",
      "question": "Table DEPT has rows (D1, Sales), (D2, Dev), (D3, HR). Table EMP has rows (E1, D1), (E2, D1), (E3, D2), (E4, NULL), where the second column is dept_code. How many rows does this query return?\n`SELECT d.dept_name, e.emp_no`\n`  FROM DEPT d LEFT OUTER JOIN EMP e`\n`  ON d.dept_code = e.dept_code`",
      "options": ["3", "5", "12", "4"],
      "answer": [3],
      "explanation": "A left outer join keeps every DEPT row: Sales matches E1 and E2 (2 rows), Dev matches E3 (1 row), and HR has no employee, so it appears once with NULL (1 row), total 4. An inner join would return 3 (dropping HR). E4 has no department and is not on the preserved side, so it does not appear; 5 would be a full outer join, and 12 is the cross product."
    },
    {
      "id": "d3-q3", "skill": "3.1.2", "type": "multi", "difficulty": "medium",
      "question": "Transaction T1 currently holds a shared lock on row R. Which two statements correctly describe what happens when transaction T2 requests a lock on R? Select TWO.",
      "options": [
        "A shared lock request from T2 is granted immediately",
        "An exclusive lock request from T2 is granted immediately",
        "An exclusive lock request from T2 must wait until T1 releases its lock",
        "A shared lock request from T2 must wait until T1 releases its lock",
        "T1's lock is automatically upgraded to exclusive so that T2 can read safely"
      ],
      "answer": [0, 2],
      "explanation": "Shared locks are compatible with each other, so several transactions may read R at once. An exclusive lock is incompatible with any other lock, so T2's request for one waits until T1 releases its shared lock. Granting the exclusive lock immediately would let T2 change data T1 is reading."
    },
    {
      "id": "d3-q4", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "A shop's database is fully backed up every Sunday night, and a differential backup is taken every other night. The disk fails on Thursday at 10:00, before that night's backup. Which backups are needed to restore the database to its state at Wednesday night's backup?",
      "options": [
        "Sunday's full backup plus Monday's, Tuesday's and Wednesday's differential backups",
        "Wednesday's differential backup only",
        "Sunday's full backup plus Wednesday's differential backup",
        "Sunday's full backup only"
      ],
      "answer": [2],
      "explanation": "A differential backup contains every change since the last full backup, so Wednesday's differential already includes Monday's and Tuesday's changes: restore Sunday's full, then Wednesday's differential. Applying every night's backup in turn is the procedure for incremental backups. A differential on its own is useless without the full backup it is based on."
    },
    {
      "id": "d3-q5", "skill": "3.1.2", "type": "single", "difficulty": "medium",
      "question": "In a banking system, transaction T1 updates an account balance from 50,000 to 20,000 but has not committed. Transaction T2 reads the balance as 20,000 and rejects a customer's withdrawal. T1 then fails and is rolled back, so the balance returns to 50,000. What problem did T2 experience?",
      "options": ["Dirty read", "Lost update", "Phantom read", "Deadlock"],
      "answer": [0],
      "explanation": "T2 read a value written by a transaction that never committed, which is a dirty read and a failure of isolation. A lost update is two writers overwriting each other; a phantom read is new rows appearing when a query is repeated; a deadlock is two transactions waiting for each other's locks."
    },
    {
      "id": "d3-q6", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "A company assigns the network 10.20.30.0/23 to a new office floor. How many host addresses can be assigned to devices in this subnet?",
      "options": ["254", "512", "1,022", "510"],
      "answer": [3],
      "explanation": "A /23 prefix leaves 32 − 23 = 9 host bits, giving 2^9 = 512 addresses. The all-0s address is the network address and the all-1s address is the broadcast address, so 512 − 2 = 510 hosts can be assigned. 512 forgets those two reserved addresses, and 254 is the figure for a /24."
    },
    {
      "id": "d3-q7", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "A 100 MB backup file is sent over a 100 Mbps line. Because of protocol overhead, only 80% of the line speed is available for the data. About how long does the transfer take? (1 MB = 10^6 bytes, 1 Mbps = 10^6 bits per second.)",
      "options": ["10 seconds", "8 seconds", "1.25 seconds", "6.4 seconds"],
      "answer": [0],
      "explanation": "Data = 100 × 10^6 × 8 = 800 × 10^6 bits. Effective speed = 100 × 10^6 × 0.8 = 80 × 10^6 bits per second. Time = 800 ÷ 80 = 10 seconds. 8 seconds ignores the 80% efficiency, 1.25 seconds forgets to convert bytes to bits, and 6.4 seconds multiplies by the efficiency instead of dividing."
    },
    {
      "id": "d3-q8", "skill": "3.2.1", "type": "single", "difficulty": "easy",
      "question": "A network engineer is planning addresses for an internal LAN that will reach the internet through NAPT. Which of these addresses is a private address under RFC 1918?",
      "options": ["172.32.0.1", "192.169.0.10", "172.20.1.5", "100.64.0.1"],
      "answer": [2],
      "explanation": "RFC 1918 reserves 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 to 172.31.255.255) and 192.168.0.0/16. 172.20.1.5 is inside 172.16.0.0/12. 172.32.0.1 is just outside that range and 192.169.0.10 is outside 192.168.0.0/16; 100.64.0.0/10 is shared address space for carrier-grade NAT, defined separately, not an RFC 1918 private range."
    },
    {
      "id": "d3-q9", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A secure messaging app encrypts each message with a randomly generated AES key, then encrypts that AES key with the recipient's RSA public key and sends both. Why does it combine the two methods instead of encrypting the whole message with RSA?",
      "options": [
        "Because RSA cannot encrypt data at all and can only create signatures",
        "Because common-key encryption is fast for bulk data, while public-key encryption solves the problem of delivering the common key safely",
        "Because using two algorithms doubles the key length, making the message twice as hard to break",
        "Because the recipient's private key is shared with the app's server, which needs to read the AES key"
      ],
      "answer": [1],
      "explanation": "This is hybrid cryptography: AES is much faster than RSA for large data, and RSA lets the sender deliver the AES key so that only the holder of the matching private key can read it, with no pre-shared secret. RSA can encrypt, but slowly and only small amounts. Combining algorithms does not simply add key lengths, and a private key must never be shared."
    },
    {
      "id": "d3-q10", "skill": "3.3.1", "type": "multi", "difficulty": "medium",
      "question": "A software publisher lists the SHA-256 hash value of each installer on its download page. Which two statements about cryptographic hash functions such as SHA-256 are correct? Select TWO.",
      "options": [
        "The original data can be recovered from the hash value if you know the key",
        "The hash value has the same fixed length no matter how large the input is",
        "A larger input file produces a proportionally longer hash value",
        "Hash values are used to encrypt confidential files before sending them",
        "It is computationally infeasible to find two different inputs that produce the same hash value"
      ],
      "answer": [1, 4],
      "explanation": "SHA-256 always outputs 256 bits, whatever the input size, and it is designed to be collision-resistant, so a downloaded installer whose hash matches has almost certainly not been altered. A hash is one-way and uses no key, so nothing can be recovered or decrypted from it; it provides integrity checking, not confidentiality."
    },
    {
      "id": "d3-q11", "skill": "3.3.2", "type": "single", "difficulty": "medium",
      "question": "A travel site notices thousands of login attempts from many different IP addresses. Each attempt uses a different customer ID, and a high share of them succeed on the first try. The IDs and passwords match a list leaked from an unrelated online game. What attack is this?",
      "options": [
        "Brute-force attack",
        "Reverse brute-force attack",
        "Dictionary attack",
        "Password list attack (credential stuffing)"
      ],
      "answer": [3],
      "explanation": "Using ID/password pairs leaked from another service, which succeed because customers reuse passwords, is a password list attack (パスワードリスト攻撃). Brute force tries many passwords against one ID, reverse brute force tries one common password against many IDs, and a dictionary attack tries words from a list against an account. MFA and not reusing passwords are the main defences."
    },
    {
      "id": "d3-q12", "skill": "3.3.2", "type": "multi", "difficulty": "medium",
      "question": "An e-commerce company's ISMS committee reviews its risk treatment plan. Which two measures are matched to the correct risk treatment? Select TWO.",
      "options": [
        "Buying cyber insurance that covers losses from a data breach: risk transfer",
        "Installing a WAF in front of the online shop: risk acceptance",
        "Deciding to take no action on a risk judged to be very small: risk transfer",
        "Discontinuing an old, insecure file-upload service altogether: risk avoidance",
        "Encrypting the hard disks of all sales staff's laptops: risk avoidance"
      ],
      "answer": [0, 3],
      "explanation": "Insurance shifts the financial impact to the insurer (transfer), and stopping the risky activity entirely removes the risk (avoidance). A WAF and laptop encryption lower the likelihood or impact, which is risk reduction, not acceptance or avoidance. Consciously doing nothing about a small risk is risk acceptance."
    }
  ]
};
