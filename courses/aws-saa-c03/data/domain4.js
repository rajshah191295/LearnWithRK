/* Domain 4: Design Cost-Optimized Architectures (20%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Design Cost-Optimized Architectures",
  "weight": 20,
  "summary": "This domain tests whether you can meet requirements for the least money. You choose storage classes and lifecycle rules, the right purchasing option for each compute pattern, cost-effective database capacity modes, and network paths that avoid unnecessary data transfer charges — and you track spending with AWS cost tools.",
  "objectives": [
    "Pick S3 storage classes and lifecycle rules from access patterns.",
    "Use Cost Explorer, Budgets, tags and the Cost and Usage Report to see and control spend.",
    "Combine On-Demand, Savings Plans, Reserved Instances and Spot for each workload.",
    "Right-size compute and choose serverless where it is cheaper.",
    "Reduce database and data transfer costs without hurting requirements."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Design cost-optimized storage solutions",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Choose S3 storage classes, lifecycle rules and EBS/EFS options from access patterns.",
          "title": "Storage classes and lifecycle",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "Storage cost is about **how often data is read** and **how fast it must come back**. Colder classes are cheaper to store but charge for retrieval and have **minimum storage durations**." },
            { "type": "table", "headers": ["S3 class", "Access pattern", "Notes"], "rows": [
              ["S3 Standard", "Frequent", "No retrieval fee; multi-AZ"],
              ["S3 Intelligent-Tiering", "Unknown or changing", "Moves objects between tiers automatically; small monitoring fee per object; no retrieval fees"],
              ["S3 Standard-IA", "Infrequent, but needs milliseconds", "30-day minimum; retrieval fee"],
              ["S3 One Zone-IA", "Infrequent, re-creatable data", "Single AZ; cheaper than Standard-IA"],
              ["S3 Glacier Instant Retrieval", "About once a quarter, milliseconds", "90-day minimum"],
              ["S3 Glacier Flexible Retrieval", "Archive, minutes to hours", "90-day minimum; free bulk retrievals"],
              ["S3 Glacier Deep Archive", "Archive, rarely read, up to 12–48 hours", "Lowest cost; 180-day minimum"]
            ] },
            { "type": "ul", "items": [
              "**Lifecycle rules** transition objects to colder classes after N days and expire old objects or noncurrent versions.",
              "Use **S3 Storage Lens** and **Storage Class Analysis** to find the right transition age.",
              "**EBS gp3** is usually cheaper than gp2 for the same performance; delete unattached volumes; move old snapshots to the **snapshot archive tier**.",
              "**EFS Infrequent Access / Archive** classes with lifecycle management cut file storage cost."
            ] },
            { "type": "callout", "kind": "warning", "title": "Watch the minimums", "text": "Moving objects that are deleted after two weeks into Standard-IA can **cost more**, because you pay for the 30-day minimum. Small objects (under 128 KB) are also billed as 128 KB in IA classes." },
            { "type": "scenario", "situation": "A media company keeps raw footage. It is edited heavily for 30 days, rarely touched for a year, and must then be kept for 7 years but is almost never read.", "question": "What is the most cost-effective plan?", "answer": "S3 Standard for the first 30 days, a lifecycle transition to **Standard-IA** (or Glacier Instant Retrieval), then to **Glacier Deep Archive** after a year, with an expiration rule at the end of the retention period." }
          ],
          "keyTerms": [
            { "term": "Storage class", "def": "An S3 tier with its own price, availability and retrieval characteristics." },
            { "term": "Lifecycle rule", "def": "An S3 configuration that transitions or expires objects automatically." },
            { "term": "S3 Intelligent-Tiering", "def": "A class that moves objects between access tiers based on use." },
            { "term": "Minimum storage duration", "def": "The minimum number of days you are billed for an object in a class." },
            { "term": "Retrieval fee", "def": "A per-GB charge to read data from IA and Glacier classes." }
          ],
          "examTips": [
            "Unpredictable access → Intelligent-Tiering.",
            "Re-creatable, infrequent data → One Zone-IA.",
            "Archive read within 12 hours is fine → Glacier Deep Archive."
          ],
          "sources": [
            { "title": "Amazon S3 User Guide: Storage classes", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html" },
            { "title": "Amazon S3 User Guide: Managing the lifecycle of objects", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html" }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "See and control spending with Cost Explorer, Budgets, cost allocation tags, the Cost and Usage Report and Trusted Advisor.",
          "title": "Cost visibility and governance",
          "minutes": 12,
          "content": [
            { "type": "p", "text": "You cannot optimise what you cannot see. AWS gives several tools that answer different cost questions." },
            { "type": "table", "headers": ["Tool", "Answers"], "rows": [
              ["AWS Cost Explorer", "What did we spend, by service, account or tag, and what is the forecast? Also Savings Plans and RI recommendations"],
              ["AWS Budgets", "Alert or act when cost, usage or coverage crosses a threshold"],
              ["AWS Cost and Usage Report (Data Exports)", "The most detailed line-item billing data, delivered to S3 for Athena or QuickSight"],
              ["Cost allocation tags", "Which team, project or environment owns this cost?"],
              ["AWS Cost Anomaly Detection", "Has spending suddenly jumped unexpectedly?"],
              ["AWS Trusted Advisor", "Idle load balancers, underused instances, unattached volumes, and more"],
              ["AWS Pricing Calculator", "What will a planned architecture cost?"]
            ] },
            { "type": "ul", "items": [
              "Activate **user-defined cost allocation tags** in the Billing console before they appear in reports.",
              "Use **consolidated billing** in AWS Organizations so volume discounts and Savings Plans apply across accounts.",
              "**Budgets actions** can apply an IAM or SCP policy, or stop instances, when a budget is exceeded."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "\"Notify the finance team when monthly spend is forecast to exceed $10,000\" → **AWS Budgets** with a forecasted alert, not a CloudWatch billing alarm on actual charges only." },
            { "type": "scenario", "situation": "Leadership wants a monthly chargeback report showing cost per product team across 15 accounts.", "question": "What should the architect set up?", "answer": "Enforce a **team cost allocation tag** (with tag policies), activate it in Billing, and report with **Cost Explorer** grouped by tag — or the Cost and Usage Report queried with Athena for detail." }
          ],
          "keyTerms": [
            { "term": "AWS Cost Explorer", "def": "A tool to view, analyse and forecast AWS costs and usage." },
            { "term": "AWS Budgets", "def": "Sets cost or usage thresholds with alerts and optional actions." },
            { "term": "Cost allocation tag", "def": "A tag activated for billing so costs can be grouped by it." },
            { "term": "Consolidated billing", "def": "One bill for all accounts in an organisation with shared discounts." },
            { "term": "Cost and Usage Report", "def": "The most detailed AWS billing dataset, delivered to S3." }
          ],
          "examTips": [
            "Alert on forecasted spend → AWS Budgets.",
            "Cost per team/project → cost allocation tags.",
            "Find idle or underused resources quickly → Trusted Advisor or Compute Optimizer."
          ],
          "sources": [
            { "title": "AWS Cost Management User Guide: Cost Explorer", "url": "https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html" },
            { "title": "AWS Cost Management User Guide: AWS Budgets", "url": "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html" }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "Design cost-optimized compute solutions",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Combine On-Demand, Savings Plans, Reserved Instances and Spot, and right-size with Compute Optimizer and Graviton.",
          "title": "EC2 purchasing options and right-sizing",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "Match each **usage pattern** to a pricing model. Most real fleets mix them: a committed baseline, On-Demand for peaks, and Spot for anything that can be interrupted." },
            { "type": "table", "headers": ["Option", "Discount vs On-Demand", "Fits"], "rows": [
              ["On-Demand", "None", "Short, unpredictable or new workloads"],
              ["Compute Savings Plans", "Up to about 66%", "Steady spend that may change instance family, Region, or move to Fargate/Lambda"],
              ["EC2 Instance Savings Plans", "Up to about 72%", "Steady use of one instance family in one Region"],
              ["Reserved Instances (Standard / Convertible)", "Up to about 72%", "Steady use; also the model for RDS, ElastiCache, Redshift, OpenSearch reservations"],
              ["Spot Instances", "Up to about 90%", "Fault-tolerant, flexible jobs: batch, CI, big data, stateless web behind ASG"],
              ["Dedicated Hosts", "Premium", "Per-socket or per-core licences (BYOL), compliance"],
              ["On-Demand Capacity Reservations", "None (pay whether used or not)", "Guarantee capacity in an AZ for an event; combine with Savings Plans for a discount"]
            ] },
            { "type": "h", "text": "Right-sizing" },
            { "type": "ul", "items": [
              "**AWS Compute Optimizer** recommends instance types, sizes, EBS volumes and Lambda memory from real usage.",
              "**Graviton** (Arm) instances often give up to about 40% better price-performance for compatible software.",
              "Stop or schedule non-production instances outside working hours (Instance Scheduler).",
              "Choose **serverless** (Lambda, Fargate) for spiky or idle-heavy workloads so you do not pay for idle servers."
            ] },
            { "type": "callout", "kind": "tip", "title": "Spot done well", "text": "Use an **Auto Scaling group with mixed instances** across many instance types and AZs with the **price-capacity-optimized** allocation strategy, and handle the two-minute interruption notice by checkpointing." },
            { "type": "scenario", "situation": "A company runs 40 instances around the clock all year, but plans to move half the workload to containers on Fargate next year.", "question": "Which commitment gives savings without locking in?", "answer": "A **Compute Savings Plan**. It applies to EC2 of any family and Region, and to Fargate and Lambda, so the discount follows the move. EC2 Instance Savings Plans would not cover Fargate." }
          ],
          "keyTerms": [
            { "term": "Savings Plan", "def": "A commitment to a consistent amount of compute spend ($/hour) for 1 or 3 years in return for lower prices." },
            { "term": "Reserved Instance", "def": "A 1- or 3-year commitment to an instance configuration for a discount." },
            { "term": "Spot Instance", "def": "Spare EC2 capacity at a large discount that AWS can reclaim with a two-minute notice." },
            { "term": "AWS Compute Optimizer", "def": "Recommends optimal AWS resources based on usage metrics." },
            { "term": "Right-sizing", "def": "Matching instance types and sizes to actual workload needs." }
          ],
          "examTips": [
            "Interruptible, flexible → Spot. Steady 24/7 → Savings Plans or RIs.",
            "Commitment must cover Lambda/Fargate too → Compute Savings Plan.",
            "Per-core licensing → Dedicated Hosts."
          ],
          "sources": [
            { "title": "Amazon EC2 User Guide: Instance purchasing options", "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-purchasing-options.html" },
            { "title": "Savings Plans User Guide", "url": "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html" },
            { "title": "AWS Compute Optimizer User Guide", "url": "https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html" }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "Design cost-optimized database solutions",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Choose database capacity modes, serverless options, reservations and retention that cut cost.",
          "title": "Database cost optimisation",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Databases often run all the time, so the capacity model matters. Ask: is the load **steady, spiky, or idle most of the day**?" },
            { "type": "table", "headers": ["Situation", "Cost-effective choice"], "rows": [
              ["DynamoDB with unpredictable or new traffic", "On-demand capacity mode"],
              ["DynamoDB with steady, forecastable traffic", "Provisioned capacity with auto scaling (plus reserved capacity)"],
              ["Relational database idle nights and weekends, spiky by day", "Aurora Serverless v2"],
              ["Relational database running 24/7 for years", "RDS or Aurora reserved instances"],
              ["Rarely read DynamoDB items", "DynamoDB Standard-IA table class"],
              ["Data that expires (sessions, temporary records)", "DynamoDB TTL to delete items for free"]
            ] },
            { "type": "ul", "items": [
              "Offload reads to a **cache** instead of scaling the primary to a larger, more expensive instance.",
              "Keep **automated backup retention** to what policy requires; move long-term copies to cheaper storage with AWS Backup cold storage.",
              "Enable **RDS storage autoscaling** rather than over-provisioning disk up front.",
              "Stop dev/test RDS instances when not in use (they restart automatically after 7 days)."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Heavy analytics on the production OLTP database is expensive and slow — move it to **Redshift** or query exports in S3 with **Athena**." },
            { "type": "scenario", "situation": "A startup launches a new mobile app on DynamoDB and has no idea what traffic will look like.", "question": "Which capacity mode should it use?", "answer": "**On-demand** mode. It scales instantly and bills per request, so there is no risk of throttling or paying for idle provisioned capacity. Switch to provisioned later if traffic becomes steady." }
          ],
          "keyTerms": [
            { "term": "On-demand capacity mode", "def": "DynamoDB billing per read and write request with no capacity planning." },
            { "term": "Provisioned capacity", "def": "DynamoDB mode where you set read and write capacity units, optionally with auto scaling." },
            { "term": "Aurora Serverless v2", "def": "Aurora capacity that scales in fine-grained steps with load." },
            { "term": "DynamoDB TTL", "def": "A per-item expiry time after which DynamoDB deletes the item at no cost." },
            { "term": "Reserved DB instance", "def": "A discounted commitment for RDS or Aurora instances over 1 or 3 years." }
          ],
          "examTips": [
            "Unknown traffic → DynamoDB on-demand; steady → provisioned + auto scaling.",
            "Intermittent relational load → Aurora Serverless v2.",
            "Always-on database for years → reserved instances."
          ],
          "sources": [
            { "title": "Amazon DynamoDB Developer Guide: Read/write capacity mode", "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/capacity-mode.html" },
            { "title": "Amazon Aurora User Guide: Aurora Serverless v2", "url": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html" }
          ]
        }
      ]
    },
    {
      "id": "4.4",
      "title": "Design cost-optimized network architectures",
      "lessons": [
        {
          "id": "4.4.1",
          "skill": "Reduce data transfer and network costs with endpoints, placement, CloudFront and the right hybrid link.",
          "title": "Data transfer and network costs",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Data **into** AWS is free. Data **out** to the internet, **between Regions**, and **between AZs** is charged. NAT gateways add an hourly fee plus a per-GB processing fee." },
            { "type": "table", "headers": ["Cost driver", "Cheaper design"], "rows": [
              ["Private instances reach S3/DynamoDB through a NAT gateway", "Gateway VPC endpoints (no charge)"],
              ["Lots of data served to internet users from EC2/S3", "Amazon CloudFront (lower edge egress rates, caching cuts origin traffic)"],
              ["Chatty services in different AZs", "Keep tightly coupled components in the same AZ where availability allows"],
              ["One NAT gateway per AZ for dev accounts", "Fewer NAT gateways in non-production (accept lower availability)"],
              ["Large steady hybrid traffic over VPN/internet", "AWS Direct Connect (lower data transfer out rate)"],
              ["Many VPC-to-VPC flows through Transit Gateway", "VPC peering for high-volume pairs (no per-GB processing fee)"]
            ] },
            { "type": "ul", "items": [
              "Replicating data between Regions costs transfer fees — replicate only what DR needs.",
              "Using **private IPs** within the same AZ avoids charges that public or Elastic IP paths may incur.",
              "Compress data and cache API responses to cut bytes sent."
            ] },
            { "type": "callout", "kind": "note", "title": "Balance cost with resilience", "text": "Putting everything in one AZ is cheapest but fails the availability requirement. The exam answer meets **all** stated requirements first, then minimises cost." },
            { "type": "scenario", "situation": "A data processing fleet in private subnets pulls 50 TB a month from S3 through NAT gateways, and the NAT bill is the largest line item.", "question": "What is the quickest saving?", "answer": "Add an **S3 gateway endpoint** to the private route tables. S3 traffic bypasses the NAT gateway, removing its per-GB processing charge, and gateway endpoints have no cost." }
          ],
          "keyTerms": [
            { "term": "Data transfer out", "def": "Traffic leaving AWS to the internet, which is billed per GB." },
            { "term": "Inter-AZ data transfer", "def": "Traffic between Availability Zones, billed in each direction." },
            { "term": "NAT gateway processing charge", "def": "A per-GB fee for data passing through a NAT gateway." },
            { "term": "Gateway VPC endpoint", "def": "A free private route to S3 or DynamoDB." },
            { "term": "Egress", "def": "Outbound network traffic." }
          ],
          "examTips": [
            "High NAT cost for S3/DynamoDB traffic → gateway endpoint.",
            "Global users downloading content → CloudFront lowers egress and origin load.",
            "Steady, large on-premises traffic → Direct Connect over VPN."
          ],
          "sources": [
            { "title": "Amazon VPC User Guide: NAT gateway pricing and best practices", "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html" },
            { "title": "AWS Well-Architected Cost Optimization Pillar: Data transfer", "url": "https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/plan-for-data-transfer.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q1", "skill": "4.1.1", "type": "single", "difficulty": "easy",
      "question": "A company stores millions of objects with completely unpredictable access patterns and wants to save cost without managing lifecycle rules. Which S3 storage class fits?",
      "options": ["S3 Standard", "S3 One Zone-IA", "S3 Intelligent-Tiering", "S3 Glacier Deep Archive"],
      "answer": [2],
      "explanation": "Intelligent-Tiering moves objects between tiers automatically with no retrieval fees, which suits unknown patterns. One Zone-IA is cheaper per GB but charges retrieval fees and assumes infrequent access."
    },
    {
      "id": "d4-q2", "skill": "4.1.1", "type": "single", "difficulty": "medium",
      "question": "Thumbnails can be regenerated from originals and are read about once a month, but must load in milliseconds when requested. What is the MOST cost-effective class?",
      "options": ["S3 Standard-IA", "S3 One Zone-IA", "S3 Glacier Flexible Retrieval", "S3 Standard"],
      "answer": [1],
      "explanation": "One Zone-IA is the cheapest millisecond-access class and suits re-creatable data that can tolerate the loss of one AZ. Glacier Flexible Retrieval takes minutes to hours, so it fails the latency need."
    },
    {
      "id": "d4-q3", "skill": "4.1.1", "type": "multi", "difficulty": "medium",
      "question": "Log files are queried for 30 days, kept for audits for 7 years, and almost never read after 90 days. Which TWO lifecycle actions minimise cost? (Choose two.)",
      "options": ["Enable S3 Transfer Acceleration", "Expire objects after 7 years", "Transition to S3 Standard-IA after 1 day", "Transition to S3 Glacier Deep Archive after 90 days", "Keep all logs in S3 Standard"],
      "answer": [1, 3],
      "explanation": "Deep Archive is the cheapest class for data almost never read, and expiring after the retention period stops paying for unneeded data. Moving to Standard-IA after 1 day is tempting but breaks the 30-day minimum and adds retrieval fees during the busy query period."
    },
    {
      "id": "d4-q4", "skill": "4.1.2", "type": "single", "difficulty": "easy",
      "question": "Finance wants an email when the forecast for this month's AWS spend goes above the planned amount. Which service should be used?",
      "options": ["AWS Budgets", "AWS Cost and Usage Report", "AWS Trusted Advisor", "Amazon CloudWatch Logs"],
      "answer": [0],
      "explanation": "AWS Budgets can alert on forecasted as well as actual cost. The Cost and Usage Report gives detailed data but sends no alerts."
    },
    {
      "id": "d4-q5", "skill": "4.1.2", "type": "single", "difficulty": "medium",
      "question": "A company wants to show each product team its share of the AWS bill across many shared accounts. What should be done first?",
      "options": ["Enable AWS Shield Advanced", "Apply a consistent team tag to resources and activate it as a cost allocation tag", "Buy Reserved Instances for each team", "Create a separate AWS Organization for each team"],
      "answer": [1],
      "explanation": "Activated cost allocation tags let Cost Explorer and the Cost and Usage Report group costs by team. Separate organisations would add complexity and lose consolidated billing benefits."
    },
    {
      "id": "d4-q6", "skill": "4.2.1", "type": "single", "difficulty": "medium",
      "question": "A nightly batch job processes images. It can stop and restart from checkpoints, and finishing an hour late is acceptable. Which purchasing option is MOST cost-effective?",
      "options": ["EC2 Instance Savings Plan", "On-Demand Instances", "Dedicated Hosts", "Spot Instances"],
      "answer": [3],
      "explanation": "Spot gives the deepest discount for interruptible, flexible work, and checkpoints handle reclaims. A Savings Plan needs steady usage around the clock to pay off, which a nightly job does not have."
    },
    {
      "id": "d4-q7", "skill": "4.2.1", "type": "single", "difficulty": "hard",
      "question": "A company's compute spend is steady, but it will move workloads from EC2 to AWS Lambda and Fargate over the next year and may change Regions. Which commitment maximises savings while staying flexible?",
      "options": ["Compute Savings Plan", "Spot Instances", "Standard Reserved Instances for 3 years", "EC2 Instance Savings Plan"],
      "answer": [0],
      "explanation": "Compute Savings Plans apply across instance families, Regions, and to Fargate and Lambda. EC2 Instance Savings Plans and Standard RIs are tied to an instance family and Region and do not cover Lambda or Fargate."
    },
    {
      "id": "d4-q8", "skill": "4.2.1", "type": "multi", "difficulty": "medium",
      "question": "A web application has a steady baseline of 10 instances all day and short unpredictable peaks of up to 30 instances. Which TWO choices minimise cost while serving all traffic? (Choose two.)",
      "options": ["Cover the 10-instance baseline with a Savings Plan or Reserved Instances", "Run all 30 instances On-Demand all day", "Use On-Demand or Spot capacity in the Auto Scaling group for peaks", "Use Dedicated Hosts for the baseline", "Buy Reserved Instances for 30 instances"],
      "answer": [0, 2],
      "explanation": "Commit only to the steady baseline and pay as you go for peaks. Reserving 30 instances is tempting for maximum discount, but you would pay for 20 idle instances most of the day."
    },
    {
      "id": "d4-q9", "skill": "4.3.1", "type": "single", "difficulty": "medium",
      "question": "An internal reporting database on Aurora MySQL is busy during office hours and nearly idle at night and on weekends. Which change reduces cost with the LEAST management effort?",
      "options": ["Buy a 3-year reserved instance for the largest size", "Add more read replicas", "Move the data to DynamoDB", "Move to Aurora Serverless v2"],
      "answer": [3],
      "explanation": "Aurora Serverless v2 scales capacity down when load falls, so you stop paying for idle peak capacity. A reserved instance discounts a fixed size that is wasted at night."
    },
    {
      "id": "d4-q10", "skill": "4.3.1", "type": "single", "difficulty": "easy",
      "question": "A DynamoDB table stores user sessions that are useless after 24 hours. How can the company stop paying to store old sessions with no extra code?",
      "options": ["Enable point-in-time recovery", "Enable DynamoDB TTL on an expiry attribute", "Switch to provisioned capacity", "Run a nightly Lambda scan-and-delete job"],
      "answer": [1],
      "explanation": "TTL deletes expired items automatically and the deletes use no write capacity. A scan-and-delete job works but costs read and write capacity and needs code to maintain."
    },
    {
      "id": "d4-q11", "skill": "4.4.1", "type": "single", "difficulty": "medium",
      "question": "EC2 instances in private subnets send 40 TB a month to Amazon S3 in the same Region through a NAT gateway. What is the MOST cost-effective change?",
      "options": ["Move the instances to public subnets with Elastic IPs", "Add a gateway VPC endpoint for S3", "Enable S3 Transfer Acceleration", "Replace the NAT gateway with a NAT instance"],
      "answer": [1],
      "explanation": "A gateway endpoint routes S3 traffic privately with no hourly or per-GB charge, removing the NAT processing fee. Public subnets would also avoid NAT but weaken security, which the exam does not accept as the best answer."
    },
    {
      "id": "d4-q12", "skill": "4.4.1", "type": "multi", "difficulty": "hard",
      "question": "A video site serves large files from EC2 in one Region to users worldwide, and data transfer out is its biggest cost. Which TWO actions reduce cost? (Choose two.)",
      "options": ["Replicate the files to every AWS Region with S3 CRR", "Add a second NAT gateway", "Use AWS Global Accelerator in front of the EC2 instances", "Serve the files through Amazon CloudFront", "Store the files in S3 as the CloudFront origin instead of on EC2"],
      "answer": [3, 4],
      "explanation": "CloudFront caches content at the edge and has lower egress rates, and S3 as origin removes EC2 serving costs (S3-to-CloudFront transfer is free). Replicating to every Region adds storage and replication transfer costs instead of cutting them."
    }
  ]
};
