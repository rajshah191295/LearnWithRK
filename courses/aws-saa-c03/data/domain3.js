/* Domain 3: Design High-Performing Architectures (24%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Design High-Performing Architectures",
  "weight": 24,
  "summary": "This domain asks you to pick the storage, compute, database, network and data-ingestion services that meet performance needs as load grows. Most questions give a bottleneck (IOPS, latency, throughput, read load, distance) and ask which service or setting removes it with the least change.",
  "objectives": [
    "Choose block, file or object storage and the right volume or file system type for a workload.",
    "Pick EC2 families, placement groups, scaling policies and serverless settings for performance.",
    "Select a purpose-built database and add caching or read replicas to cut latency.",
    "Use CloudFront, Global Accelerator, Direct Connect and Transit Gateway for fast networks.",
    "Design streaming, analytics and data transfer pipelines that scale."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Determine high-performing and/or scalable storage solutions",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Choose block, file or object storage and tune it for IOPS, throughput and latency.",
          "title": "Block, file and object storage performance",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "Start with the access pattern. **Block** storage (EBS, instance store) is a disk for one instance. **File** storage (EFS, FSx) is shared by many clients. **Object** storage (S3) is for unlimited, HTTP-accessed data." },
            { "type": "table", "headers": ["EBS type", "Kind", "Good for"], "rows": [
              ["gp3", "General purpose SSD; IOPS and throughput set independently of size", "Most workloads, boot volumes"],
              ["io2 Block Express", "Provisioned IOPS SSD, highest IOPS and durability; Multi-Attach", "Critical databases needing sustained high IOPS"],
              ["st1", "Throughput-optimised HDD", "Big sequential reads: logs, data warehouses"],
              ["sc1", "Cold HDD", "Rarely accessed sequential data at lowest cost"]
            ] },
            { "type": "ul", "items": [
              "**Instance store**: very fast local NVMe, but data is lost when the instance stops — use for caches and scratch.",
              "**Amazon EFS**: NFS for Linux, scales automatically, Multi-AZ; Elastic throughput mode for spiky loads.",
              "**FSx for Windows File Server**: SMB with Active Directory integration.",
              "**FSx for Lustre**: sub-millisecond, hundreds of GB/s for HPC and ML; links to S3.",
              "**FSx for NetApp ONTAP / OpenZFS**: multi-protocol and lift-and-shift of NAS features."
            ] },
            { "type": "h", "text": "S3 performance" },
            { "type": "ul", "items": [
              "S3 scales per **prefix** (thousands of requests per second each) — spread keys across prefixes for very high rates.",
              "**Multipart upload** for large objects (recommended above 100 MB) and parallel uploads.",
              "**S3 Transfer Acceleration** speeds long-distance uploads through CloudFront edge locations.",
              "**Byte-range fetches** read parts of objects in parallel."
            ] },
            { "type": "scenario", "situation": "A genomics pipeline on 200 EC2 instances must read the same 50 TB dataset from S3 with sub-millisecond latency during runs.", "question": "Which storage fits?", "answer": "**Amazon FSx for Lustre** linked to the S3 bucket. It presents the S3 data as a high-performance parallel file system to all instances, then writes results back to S3." }
          ],
          "keyTerms": [
            { "term": "IOPS", "def": "Input/output operations per second: a measure of small random read/write performance." },
            { "term": "Throughput", "def": "Data moved per second, usually MB/s; matters for large sequential I/O." },
            { "term": "gp3", "def": "General purpose SSD EBS volume with configurable IOPS and throughput." },
            { "term": "Instance store", "def": "Temporary block storage physically attached to the host." },
            { "term": "Amazon FSx for Lustre", "def": "A high-performance parallel file system for compute-heavy workloads." }
          ],
          "examTips": [
            "Shared Linux file system across AZs → EFS. Windows/SMB with AD → FSx for Windows.",
            "HPC with S3 data → FSx for Lustre.",
            "Data must survive stop/start → not instance store."
          ],
          "sources": [
            { "title": "Amazon EBS User Guide: Volume types", "url": "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html" },
            { "title": "Amazon S3 User Guide: Performance design patterns", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html" },
            { "title": "Amazon FSx for Lustre User Guide", "url": "https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html" }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Design high-performing and elastic compute solutions",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Match EC2 families, placement groups, scaling policies and Lambda settings to performance needs.",
          "title": "Elastic compute: EC2, scaling policies and serverless performance",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "Choose the **instance family** for the bottleneck: **C** (compute), **R/X** (memory), **I/D** (storage I/O), **P/G/Inf/Trn** (accelerators), **M/T** (balanced, burstable). **Graviton** (g suffix) often gives better price-performance." },
            { "type": "table", "headers": ["Placement group", "Layout", "Use"], "rows": [
              ["Cluster", "Packed close together in one AZ", "Lowest latency, highest throughput between nodes (HPC)"],
              ["Spread", "Each instance on distinct hardware (max 7 per AZ)", "Few critical instances that must not fail together"],
              ["Partition", "Groups of instances on separate racks", "Large distributed systems: HDFS, Cassandra, Kafka"]
            ] },
            { "type": "h", "text": "Auto Scaling policies" },
            { "type": "ul", "items": [
              "**Target tracking**: keep a metric at a value (for example 50% CPU) — the simplest default.",
              "**Step scaling**: add more capacity for bigger alarm breaches.",
              "**Scheduled**: known peaks (every weekday at 08:00).",
              "**Predictive**: machine learning forecasts daily and weekly patterns and scales ahead.",
              "**Warm pools** keep pre-initialised instances to cut slow start-up times."
            ] },
            { "type": "callout", "kind": "tip", "title": "Lambda performance", "text": "Lambda CPU grows with **memory**, so raising memory can make a function faster and even cheaper. Use **provisioned concurrency** to remove cold starts for latency-sensitive APIs, and **reserved concurrency** to cap or guarantee capacity for one function." },
            { "type": "scenario", "situation": "A tightly coupled weather simulation runs on 32 instances and spends most of its time waiting on node-to-node messages.", "question": "What improves performance most?", "answer": "Launch the instances in a **cluster placement group** with **Elastic Fabric Adapter** (EFA) on a supported instance type. That gives the lowest-latency, highest-bandwidth network between nodes." }
          ],
          "keyTerms": [
            { "term": "Cluster placement group", "def": "Places instances close together in one AZ for low-latency networking." },
            { "term": "Elastic Fabric Adapter", "def": "A network interface for HPC and ML that supports OS-bypass communication." },
            { "term": "Target tracking scaling", "def": "A policy that adjusts capacity to keep a metric near a target." },
            { "term": "Predictive scaling", "def": "Scaling ahead of forecast demand based on history." },
            { "term": "Provisioned concurrency", "def": "Pre-initialised Lambda execution environments that avoid cold starts." }
          ],
          "examTips": [
            "Known daily peak → scheduled or predictive scaling, not just target tracking.",
            "Lowest latency between instances → cluster placement group.",
            "Lambda cold starts hurting latency → provisioned concurrency."
          ],
          "sources": [
            { "title": "Amazon EC2 User Guide: Placement groups", "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-groups.html" },
            { "title": "Amazon EC2 Auto Scaling: Scaling policies", "url": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scale-based-on-demand.html" },
            { "title": "AWS Lambda: Configuring provisioned concurrency", "url": "https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html" }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "Determine high-performing database solutions",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Choose a purpose-built database and add read replicas, RDS Proxy or caching for performance.",
          "title": "Choosing and speeding up databases",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "AWS offers **purpose-built databases**. Match the data model and access pattern first, then tune." },
            { "type": "table", "headers": ["Need", "Service"], "rows": [
              ["Relational, existing engine (MySQL, PostgreSQL, Oracle, SQL Server)", "Amazon RDS"],
              ["Relational, higher performance and fast failover, MySQL/PostgreSQL compatible", "Amazon Aurora"],
              ["Key-value at any scale, single-digit millisecond latency, serverless", "Amazon DynamoDB"],
              ["Data warehouse, complex SQL analytics on large data", "Amazon Redshift"],
              ["JSON documents, MongoDB compatible", "Amazon DocumentDB"],
              ["Graph relationships (social, fraud rings)", "Amazon Neptune"],
              ["Time series (IoT, metrics)", "Amazon Timestream"],
              ["Cassandra compatible wide-column", "Amazon Keyspaces"]
            ] },
            { "type": "h", "text": "Making reads faster" },
            { "type": "ul", "items": [
              "**Read replicas** (RDS up to 15, Aurora up to 15) offload read-heavy traffic; Aurora's **reader endpoint** load-balances them.",
              "**RDS Proxy** pools connections — vital when many Lambda functions open connections.",
              "**ElastiCache** (Redis OSS, Valkey, Memcached) caches query results in memory; Redis-compatible engines add replication and persistence.",
              "**DynamoDB Accelerator (DAX)** is an in-memory cache for DynamoDB with microsecond reads and no code rewrite beyond the client."
            ] },
            { "type": "callout", "kind": "note", "title": "Caching strategies", "text": "**Lazy loading** fills the cache on a miss (only requested data is cached, but first reads are slow and data can be stale). **Write-through** updates the cache on every write (fresh data, but you cache things nobody reads). Add a **TTL** to limit staleness." },
            { "type": "scenario", "situation": "A serverless API built on Lambda exhausts the connection limit of its Aurora MySQL database during traffic spikes.", "question": "What is the best fix?", "answer": "Put **Amazon RDS Proxy** between Lambda and Aurora. It pools and reuses connections, so thousands of concurrent functions share a small number of database connections." }
          ],
          "keyTerms": [
            { "term": "Purpose-built database", "def": "A database engine designed for a specific data model or access pattern." },
            { "term": "Amazon RDS Proxy", "def": "A managed database proxy that pools connections for RDS and Aurora." },
            { "term": "DAX", "def": "DynamoDB Accelerator, an in-memory cache for DynamoDB." },
            { "term": "Lazy loading", "def": "Caching strategy that loads data into the cache only after a miss." },
            { "term": "Reader endpoint", "def": "An Aurora endpoint that spreads connections across replicas." }
          ],
          "examTips": [
            "Read-heavy relational load → read replicas or ElastiCache.",
            "DynamoDB reads need microseconds → DAX.",
            "Too many connections from Lambda → RDS Proxy."
          ],
          "sources": [
            { "title": "AWS Decision Guide: Choosing an AWS database service", "url": "https://docs.aws.amazon.com/decision-guides/latest/databases-on-aws-how-to-choose/databases-on-aws-how-to-choose.html" },
            { "title": "Amazon RDS User Guide: RDS Proxy", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html" },
            { "title": "Amazon DynamoDB Developer Guide: DAX", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.html" }
          ]
        }
      ]
    },
    {
      "id": "3.4",
      "title": "Determine high-performing and/or scalable network architectures",
      "lessons": [
        {
          "id": "3.4.1",
          "skill": "Pick CloudFront, Global Accelerator, Direct Connect, VPN, Transit Gateway or peering for network performance.",
          "title": "Edge, hybrid and multi-VPC networking",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "Network questions are usually about **distance** (users far from the Region), **hybrid** links to a data centre, or **many VPCs** that must talk to each other." },
            { "type": "table", "headers": ["Service", "What it speeds up", "Notes"], "rows": [
              ["Amazon CloudFront", "HTTP(S) content and APIs via edge caching", "Static and dynamic content; Lambda@Edge and CloudFront Functions"],
              ["AWS Global Accelerator", "TCP/UDP traffic over the AWS backbone", "Two static anycast IPs, fast regional failover, no caching"],
              ["AWS Direct Connect", "Private dedicated link to AWS", "Consistent latency, high bandwidth; weeks to provision; not encrypted by default"],
              ["AWS Site-to-Site VPN", "Encrypted IPsec tunnels over the internet", "Quick to set up; backup for Direct Connect"],
              ["AWS Transit Gateway", "Hub for many VPCs and on-premises networks", "Transitive routing, scales to thousands of VPCs"],
              ["VPC peering", "Direct link between two VPCs", "No transitive routing; no overlapping CIDRs"]
            ] },
            { "type": "ul", "items": [
              "Need encryption over Direct Connect → run an **IPsec VPN over Direct Connect** or use MACsec on supported connections.",
              "Need resilience for Direct Connect → two connections at **two locations**, or Direct Connect plus VPN backup.",
              "Share services privately with many VPCs without full routing → **PrivateLink**."
            ] },
            { "type": "callout", "kind": "tip", "title": "CloudFront or Global Accelerator?", "text": "Cacheable HTTP content → **CloudFront**. Non-HTTP (gaming UDP, IoT TCP), static IPs, or fast failover between Regions → **Global Accelerator**." },
            { "type": "scenario", "situation": "A company has 30 VPCs across accounts and two data centres. Peering connections have become impossible to manage.", "question": "What should replace them?", "answer": "An **AWS Transit Gateway** shared with AWS RAM. Each VPC and the VPN or Direct Connect gateway attaches once, and route tables control which networks can talk." }
          ],
          "keyTerms": [
            { "term": "Edge location", "def": "A CloudFront point of presence that caches and serves content near users." },
            { "term": "AWS Global Accelerator", "def": "Routes user traffic over the AWS global network using static anycast IPs." },
            { "term": "AWS Direct Connect", "def": "A dedicated private network connection from your premises to AWS." },
            { "term": "Transit Gateway", "def": "A regional network hub that connects VPCs and on-premises networks." },
            { "term": "Transitive routing", "def": "Traffic passing through one network to reach another; VPC peering does not allow it." }
          ],
          "examTips": [
            "Hub-and-spoke for many VPCs → Transit Gateway.",
            "Consistent, high-bandwidth private link → Direct Connect; quick encrypted link → VPN.",
            "Static IPs and global TCP/UDP acceleration → Global Accelerator."
          ],
          "sources": [
            { "title": "Amazon CloudFront Developer Guide", "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html" },
            { "title": "AWS Global Accelerator Developer Guide", "url": "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html" },
            { "title": "Amazon VPC Transit Gateways", "url": "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html" }
          ]
        }
      ]
    },
    {
      "id": "3.5",
      "title": "Determine high-performing data ingestion and transformation solutions",
      "lessons": [
        {
          "id": "3.5.1",
          "skill": "Design streaming, analytics and data transfer pipelines with Kinesis, Glue, Athena, DataSync and the Snow Family.",
          "title": "Data ingestion, analytics and transfer",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "Ingestion questions ask how data arrives (streaming or batch, over the network or on a device) and where it is transformed and queried." },
            { "type": "table", "headers": ["Service", "Use"], "rows": [
              ["Amazon Kinesis Data Streams", "Real-time streams with custom consumers; you manage shards or use on-demand mode; replay up to 365 days"],
              ["Amazon Data Firehose", "Fully managed delivery of streams to S3, Redshift, OpenSearch, HTTP; buffering and simple transforms"],
              ["Amazon MSK", "Managed Apache Kafka for teams using Kafka APIs"],
              ["AWS Glue", "Serverless ETL and the Data Catalog of table schemas"],
              ["Amazon Athena", "Serverless SQL directly on S3 data; pay per data scanned"],
              ["Amazon EMR", "Managed Spark, Hadoop, Hive clusters for big data processing"],
              ["AWS Lake Formation", "Build and govern a data lake with fine-grained permissions"],
              ["Amazon QuickSight", "Business intelligence dashboards"]
            ] },
            { "type": "h", "text": "Moving data into AWS" },
            { "type": "ul", "items": [
              "**AWS DataSync**: online, scheduled, accelerated copy from NFS/SMB/HDFS/object storage to S3, EFS or FSx.",
              "**AWS Snowball Edge**: physical device for tens of terabytes up to petabytes when the network is too slow; also edge compute.",
              "**AWS Transfer Family**: managed SFTP, FTPS, FTP and AS2 endpoints into S3 or EFS.",
              "**AWS Storage Gateway**: hybrid access — S3 File Gateway (NFS/SMB to S3), Volume Gateway (iSCSI), Tape Gateway (virtual tapes).",
              "**AWS DMS**: migrate and continuously replicate databases, with the Schema Conversion Tool for engine changes."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Convert data in S3 to a **columnar format such as Parquet** and partition it: Athena scans less data, so queries are faster and cheaper." },
            { "type": "scenario", "situation": "A company must move 600 TB from a data centre with a 1 Gbps link that is already busy, within three weeks.", "question": "Which approach fits?", "answer": "Order several **AWS Snowball Edge** devices. At 1 Gbps, 600 TB would take well over two months even at full speed, so an offline transfer is faster; DataSync can then copy any changes." }
          ],
          "keyTerms": [
            { "term": "Shard", "def": "A unit of capacity in a Kinesis data stream." },
            { "term": "Amazon Data Firehose", "def": "A managed service that loads streaming data into storage and analytics destinations." },
            { "term": "AWS Glue Data Catalog", "def": "A central metadata store of table definitions used by Athena, EMR and Redshift Spectrum." },
            { "term": "AWS DataSync", "def": "An online data transfer service that automates and accelerates copying data." },
            { "term": "Columnar format", "def": "A file layout such as Parquet that stores data by column for faster analytics." }
          ],
          "examTips": [
            "Load streaming data into S3/Redshift with no code → Firehose; custom real-time consumers → Data Streams.",
            "Ad hoc SQL on S3 with no servers → Athena.",
            "Huge data, slow link, tight deadline → Snowball Edge; ongoing online sync → DataSync."
          ],
          "sources": [
            { "title": "Amazon Kinesis Data Streams Developer Guide", "url": "https://docs.aws.amazon.com/streams/latest/dev/introduction.html" },
            { "title": "Amazon Athena User Guide", "url": "https://docs.aws.amazon.com/athena/latest/ug/what-is.html" },
            { "title": "AWS DataSync User Guide", "url": "https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1", "skill": "3.1.1", "type": "single", "difficulty": "medium",
      "question": "A self-managed database on EC2 needs 60,000 sustained IOPS with consistent sub-millisecond latency and the data must persist across stops. Which storage should be used?",
      "options": ["EBS st1", "Instance store", "EBS io2 Block Express", "Amazon EFS"],
      "answer": [2],
      "explanation": "io2 Block Express provides high, consistent provisioned IOPS on persistent block storage. Instance store is fast but loses data when the instance stops."
    },
    {
      "id": "d3-q2", "skill": "3.1.1", "type": "single", "difficulty": "easy",
      "question": "Dozens of Linux EC2 instances in three AZs need a shared POSIX file system that grows automatically. Which service fits?",
      "options": ["Amazon S3 Glacier", "Amazon FSx for Windows File Server", "Amazon EFS", "Amazon EBS with Multi-Attach"],
      "answer": [2],
      "explanation": "EFS is a managed NFS file system for Linux that spans AZs and scales automatically. EBS Multi-Attach works only within one AZ for specific volume types and needs a cluster-aware file system."
    },
    {
      "id": "d3-q3", "skill": "3.1.1", "type": "multi", "difficulty": "medium",
      "question": "Users worldwide upload 5 GB video files to one S3 bucket and complain about slow, failed uploads. Which TWO changes help most? (Choose two.)",
      "options": ["Switch the bucket to S3 One Zone-IA", "Enable S3 Transfer Acceleration", "Enable S3 versioning", "Use multipart upload", "Enable S3 server access logging"],
      "answer": [1, 3],
      "explanation": "Multipart upload sends parts in parallel and retries only failed parts, and Transfer Acceleration routes uploads through nearby edge locations. Versioning and logging do nothing for upload speed."
    },
    {
      "id": "d3-q4", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "An e-commerce site's traffic rises sharply every weekday at 09:00, and new instances take 8 minutes to become ready, so users see slow pages each morning. What is the best fix?",
      "options": ["Use a target tracking policy on CPU only", "Use a larger instance type all day", "Move the site to a cluster placement group", "Add scheduled or predictive scaling to add capacity before 09:00"],
      "answer": [3],
      "explanation": "Scheduled or predictive scaling launches instances ahead of the known peak, covering the 8-minute warm-up. Target tracking reacts only after load rises, so users still see the slow period."
    },
    {
      "id": "d3-q5", "skill": "3.2.1", "type": "single", "difficulty": "medium",
      "question": "A latency-sensitive API on AWS Lambda has slow responses for the first requests after quiet periods. What should be configured?",
      "options": ["Provisioned concurrency", "A dead-letter queue", "Reserved concurrency", "A larger /tmp storage size"],
      "answer": [0],
      "explanation": "Provisioned concurrency keeps execution environments initialised, removing cold-start delays. Reserved concurrency only caps or guarantees the number of concurrent executions; it does not pre-warm them."
    },
    {
      "id": "d3-q6", "skill": "3.3.1", "type": "single", "difficulty": "medium",
      "question": "A DynamoDB table backs a product catalogue with very heavy repeated reads that now need microsecond response times. Code changes must be minimal. What should be added?",
      "options": ["Amazon Redshift", "DynamoDB Accelerator (DAX)", "DynamoDB global tables", "An Aurora read replica"],
      "answer": [1],
      "explanation": "DAX is a DynamoDB-compatible in-memory cache with microsecond reads and only a client change. Global tables replicate across Regions; they do not make reads faster than single-digit milliseconds."
    },
    {
      "id": "d3-q7", "skill": "3.3.1", "type": "single", "difficulty": "easy",
      "question": "A fraud team needs to query relationships such as 'which accounts share a device with accounts that share a phone number with this one' in milliseconds. Which database fits?",
      "options": ["Amazon RDS for MySQL", "Amazon Keyspaces", "Amazon Timestream", "Amazon Neptune"],
      "answer": [3],
      "explanation": "Neptune is a graph database built for traversing many-hop relationships quickly. A relational database can model it, but deep multi-join queries become slow as the graph grows."
    },
    {
      "id": "d3-q8", "skill": "3.3.1", "type": "multi", "difficulty": "hard",
      "question": "A news site on Amazon RDS for MySQL is slow during breaking news because the same articles are read millions of times. Which TWO actions reduce database load the most? (Choose two.)",
      "options": ["Add Amazon ElastiCache to cache article queries", "Increase the backup retention period", "Add RDS read replicas and send read traffic to them", "Enable Multi-AZ", "Switch storage from gp3 to st1"],
      "answer": [0, 2],
      "explanation": "Caching serves repeat reads from memory, and read replicas spread the remaining reads. Multi-AZ is the tempting choice but its standby (instance deployment) serves no reads; it only adds availability."
    },
    {
      "id": "d3-q9", "skill": "3.4.1", "type": "single", "difficulty": "medium",
      "question": "A multiplayer game uses UDP and players worldwide connect to servers in two Regions. The company wants lower jitter, two static IP addresses and fast failover between Regions. Which service fits?",
      "options": ["Amazon CloudFront", "AWS Direct Connect", "AWS Global Accelerator", "Amazon Route 53 latency routing"],
      "answer": [2],
      "explanation": "Global Accelerator carries TCP and UDP over the AWS backbone with two static anycast IPs and quick regional failover. CloudFront is built for HTTP(S) content, not raw UDP game traffic."
    },
    {
      "id": "d3-q10", "skill": "3.4.1", "type": "single", "difficulty": "medium",
      "question": "A company needs a consistent 10 Gbps private connection from its data centre to AWS, and the traffic must be encrypted. Which design meets the requirements?",
      "options": ["An IPsec Site-to-Site VPN over an AWS Direct Connect connection", "Amazon CloudFront with HTTPS", "VPC peering to the data centre", "AWS Direct Connect alone"],
      "answer": [0],
      "explanation": "Direct Connect gives consistent bandwidth, and an IPsec VPN over it adds encryption. Direct Connect alone is private but not encrypted by default, which is the trap."
    },
    {
      "id": "d3-q11", "skill": "3.5.1", "type": "single", "difficulty": "easy",
      "question": "Clickstream events must be delivered to S3 in near real time, compressed and in Parquet format, with no servers or custom consumers to manage. Which service fits best?",
      "options": ["Amazon SQS", "AWS DataSync", "Amazon Data Firehose", "Amazon Kinesis Data Streams with a custom consumer on EC2"],
      "answer": [2],
      "explanation": "Firehose is fully managed, buffers and compresses data, and can convert records to Parquet before delivering to S3. Data Streams would need consumers you build and run."
    },
    {
      "id": "d3-q12", "skill": "3.5.1", "type": "multi", "difficulty": "medium",
      "question": "Analysts run ad hoc SQL with Amazon Athena on CSV logs in S3. Queries are slow and expensive. Which TWO changes help most? (Choose two.)",
      "options": ["Convert the data to Apache Parquet", "Enable S3 Transfer Acceleration", "Increase the S3 bucket's storage quota", "Partition the data by date", "Move the data to S3 Glacier Flexible Retrieval"],
      "answer": [0, 3],
      "explanation": "Columnar Parquet files and date partitions let Athena scan far less data, cutting time and cost (Athena bills by data scanned). Glacier would make the data unavailable for direct Athena queries."
    }
  ]
};
