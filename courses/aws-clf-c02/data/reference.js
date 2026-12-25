/* Course facts, study roadmap and reference pages for CLF-C02. examInfo facts change: they come from the
   official AWS pages listed in `sources` and were checked in December 2026. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "CLF-C02",
  "name": "AWS Certified Cloud Practitioner",
  "level": "Foundational",
  "status": "Current version CLF-C02 (checked 2026-12)",
  "questions": "65 questions: 50 scored and 15 unscored. Multiple choice (one right answer out of four) and multiple response (two or more right answers out of five or more).",
  "duration": "90 minutes",
  "durationNote": "Candidates taking the exam in a language other than their native one can request an extra 30 minutes (ESL +30) before booking; check the official page for the current accommodation rules.",
  "scoring": "Pass/fail on a scaled score of 100–1,000; 700 to pass. Compensatory scoring: you must pass the exam overall, not each domain. Unanswered questions count as wrong, so always answer.",
  "passingScore": 700,
  "price": "100 USD (local-currency and tax variations apply; check the official exam pricing page).",
  "languages": "English, Japanese, Korean, Simplified Chinese and several other languages; check the official page for the current list.",
  "delivery": "Pearson VUE testing centre or online proctored exam.",
  "validity": "3 years. Recertify by passing the current exam (or a higher-level AWS certification, as the official recertification page describes).",
  "retake": "If you do not pass, you must wait 14 days before retaking; each attempt is paid in full. Check the official policy page for current rules.",
  "officialUrl": "https://aws.amazon.com/certification/certified-cloud-practitioner/",
  "domains": [
    { "n": 1, "title": "Cloud Concepts", "weight": 24 },
    { "n": 2, "title": "Security and Compliance", "weight": 30 },
    { "n": 3, "title": "Cloud Technology and Services", "weight": 34 },
    { "n": 4, "title": "Billing, Pricing, and Support", "weight": 12 }
  ],
  "audience": "Anyone who needs a solid, non-technical-to-technical overview of the AWS Cloud: new cloud learners, sales, finance, project and business roles, and IT staff starting an AWS path. AWS suggests up to about 6 months of exposure to the AWS Cloud; no hands-on IT or coding experience is required.",
  "notes": [
    "This is an independent study guide. It is not affiliated with, sponsored by or endorsed by Amazon Web Services (AWS). AWS, AWS Certified Cloud Practitioner and all service names are trademarks of Amazon.com, Inc. or its affiliates.",
    "All lessons, scenarios and practice questions are our own writing. They follow the official exam guide's domains and weights, not any real exam questions.",
    "Format facts (65 questions, 50 scored + 15 unscored, 90 minutes, 100–1,000 scale with 700 to pass, domain weights 24/30/34/12) come from the official CLF-C02 exam guide.",
    "Price, languages, retake and recertification rules change from time to time: check the official exam page and AWS Certification policies before you book.",
    "AWS revises Support plans and some service names (for example Amazon SageMaker AI, AWS Data Exports). The lessons use the names current in 2026 and point to the official pages."
  ],
  "sources": [
    { "title": "AWS Certified Cloud Practitioner: official exam page", "url": "https://aws.amazon.com/certification/certified-cloud-practitioner/" },
    { "title": "AWS Certified Cloud Practitioner (CLF-C02) exam guide", "url": "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html" },
    { "title": "AWS Certification policies", "url": "https://aws.amazon.com/certification/policies/" }
  ],
  "examsIntro": "Two full-length practice exams, each 65 questions in 90 minutes, with the official domain mix (24% cloud concepts, 30% security and compliance, 34% technology and services, 12% billing, pricing and support). The real exam has 15 unscored questions you cannot spot, so every question here counts. Your result is shown as a percentage and as an estimated scaled score on the 100–1,000 scale; aim for 80% or more here before you book, since the 700 pass mark is a scaled score, not a percentage.",
  "servicesTitle": "Key AWS services cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Domain 1 · Cloud Concepts (24%)", hours: "4–5 h", items: [
    { id: "r1a", t: "Read the exam facts on the Reference page", link: "#reference" },
    { id: "r1b", t: "Benefits of the cloud and the Well-Architected Framework (tasks 1.1–1.2)", link: "#learn-d1", auto: "task:1.1,1.2" },
    { id: "r1c", t: "Cloud Adoption Framework, migration and cloud economics (tasks 1.3–1.4)", link: "#learn-d1", auto: "task:1.3,1.4" },
    { id: "r1d", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "Week", title: "Domain 2 · Security and Compliance (30%)", hours: "5–6 h", items: [
    { id: "r2a", t: "Shared responsibility, governance and data protection (tasks 2.1–2.2)", link: "#learn-d2", auto: "task:2.1,2.2" },
    { id: "r2b", t: "IAM and access management (task 2.3)", link: "#learn-d2", auto: "task:2.3" },
    { id: "r2c", t: "Network protection and threat detection (task 2.4)", link: "#learn-d2", auto: "task:2.4" },
    { id: "r2d", t: "Score 80%+ on the Domain 2 quiz", link: "#quiz-d2", auto: "quiz:d2" }] },
  { n: 3, label: "Week", title: "Domain 3 · Technology and Services, part 1", hours: "5–6 h", items: [
    { id: "r3a", t: "Deploying and operating; global infrastructure (tasks 3.1–3.2)", link: "#learn-d3", auto: "task:3.1,3.2" },
    { id: "r3b", t: "Compute and databases (tasks 3.3–3.4)", link: "#learn-d3", auto: "task:3.3,3.4" },
    { id: "r3c", t: "Networking and storage (tasks 3.5–3.6)", link: "#learn-d3", auto: "task:3.5,3.6" }] },
  { n: 4, label: "Week", title: "Domain 3 · Technology and Services, part 2 (34%)", hours: "4–5 h", items: [
    { id: "r4a", t: "AI/ML and analytics services (task 3.7)", link: "#learn-d3", auto: "task:3.7" },
    { id: "r4b", t: "Integration, management and developer tools (task 3.8)", link: "#learn-d3", auto: "task:3.8" },
    { id: "r4c", t: "Score 80%+ on the Domain 3 quiz", link: "#quiz-d3", auto: "quiz:d3" },
    { id: "r4d", t: "Go through the services cheat sheet once", link: "#reference" }] },
  { n: 5, label: "Week", title: "Domain 4 · Billing, Pricing, and Support (12%) and Practice Exam 1", hours: "4–5 h", items: [
    { id: "r5a", t: "Pricing models, cost tools and support plans (tasks 4.1–4.3)", link: "#learn-d4", auto: "task:4.1,4.2,4.3" },
    { id: "r5b", t: "Score 80%+ on the Domain 4 quiz", link: "#quiz-d4", auto: "quiz:d4" },
    { id: "r5c", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" }] },
  { n: 6, label: "Week", title: "Review, Practice Exam 2 and booking", hours: "4 h", items: [
    { id: "r6a", t: "Take a weak-skills quiz on what Exam 1 showed", link: "#weak", auto: "quizany:weak" },
    { id: "r6b", t: "Run all flashcards once", link: "#flashcards" },
    { id: "r6c", t: "Sit Practice Exam 2 (timed, no notes)", link: "#exams", auto: "exam:exam2" },
    { id: "r6d", t: "Both practice exams sat: book the real exam when you score 80%+", link: "#exams", auto: "examall:exam1,exam2" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "AWS Certified Cloud Practitioner: exam page", "url": "https://aws.amazon.com/certification/certified-cloud-practitioner/", "why": "Price, languages, booking and the latest exam news." },
  { "category": "Official exam", "title": "CLF-C02 exam guide", "url": "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html", "why": "The domains, task statements, weights and in-scope services this course follows." },
  { "category": "Official exam", "title": "AWS Certification policies", "url": "https://aws.amazon.com/certification/policies/", "why": "Retake waiting period, recertification and testing rules." },
  { "category": "Official training", "title": "AWS Skill Builder", "url": "https://skillbuilder.aws/", "why": "Free Cloud Practitioner Essentials course and official practice question sets." },
  { "category": "Whitepaper", "title": "Overview of Amazon Web Services", "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html", "why": "One-page descriptions of every service category on the exam." },
  { "category": "Whitepaper", "title": "AWS Well-Architected Framework", "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html", "why": "The six pillars and design principles behind Domain 1." },
  { "category": "Whitepaper", "title": "AWS Cloud Adoption Framework (CAF)", "url": "https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/welcome.html", "why": "The six perspectives and benefits for migration questions." },
  { "category": "Security", "title": "AWS shared responsibility model", "url": "https://aws.amazon.com/compliance/shared-responsibility-model/", "why": "The model behind many Domain 2 questions." },
  { "category": "Pricing", "title": "AWS Pricing overview", "url": "https://aws.amazon.com/pricing/", "why": "Pay-as-you-go, savings models and the Free Tier." },
  { "category": "Support", "title": "Compare AWS Support plans", "url": "https://aws.amazon.com/premiumsupport/plans/", "why": "Current Support plan tiers and features for Domain 4." },
  { "category": "Hands-on", "title": "AWS Free Tier", "url": "https://aws.amazon.com/free/", "why": "Try the core services yourself at low or no cost." }
];
window.COURSE_DATA.services = [
  { "name": "Amazon EC2", "what": "Resizable virtual servers (instances) in the cloud.", "businessUse": "Run any application that needs full control of the operating system.", "pricing": "On-Demand, Savings Plans, Reserved Instances, Spot, Dedicated Hosts.", "chooseWhen": "You need OS-level control or software that must run on a server.", "examAngle": "Customer patches the guest OS (shared responsibility); pick the purchase option from the usage pattern.", "sources": [{ "title": "Amazon EC2", "url": "https://aws.amazon.com/ec2/" }] },
  { "name": "AWS Lambda", "what": "Serverless compute that runs code in response to events.", "businessUse": "Event-driven tasks, APIs and automation without managing servers.", "pricing": "Per request and per duration (GB-seconds).", "chooseWhen": "Short, event-driven code; no servers to manage.", "examAngle": "Serverless = no servers to provision or patch; scales automatically.", "sources": [{ "title": "AWS Lambda", "url": "https://aws.amazon.com/lambda/" }] },
  { "name": "Amazon ECS / Amazon EKS / AWS Fargate", "what": "Container orchestration (ECS: AWS-native; EKS: Kubernetes) and a serverless engine for containers (Fargate).", "businessUse": "Run containerised microservices.", "pricing": "Pay for the EC2 or Fargate capacity used; EKS adds a cluster fee.", "chooseWhen": "You package apps as containers; Fargate when you don't want to manage hosts.", "examAngle": "Kubernetes in the question → EKS; 'no servers for containers' → Fargate.", "sources": [{ "title": "Containers on AWS", "url": "https://aws.amazon.com/containers/" }] },
  { "name": "Elastic Load Balancing and EC2 Auto Scaling", "what": "Spread traffic across targets; add or remove instances with demand.", "businessUse": "High availability and elasticity for web applications.", "pricing": "Load balancer hours and capacity units; Auto Scaling itself is free.", "chooseWhen": "Traffic varies or you need to survive the loss of an instance or AZ.", "examAngle": "Elasticity and high availability across Availability Zones.", "sources": [{ "title": "Elastic Load Balancing", "url": "https://aws.amazon.com/elasticloadbalancing/" }] },
  { "name": "Amazon S3", "what": "Object storage with very high durability and many storage classes.", "businessUse": "Backups, data lakes, static websites, media.", "pricing": "Per GB stored by class, requests and data transfer out.", "chooseWhen": "Files and objects accessed over HTTP; archive with Glacier classes.", "examAngle": "Storage class by access pattern; lifecycle rules; Intelligent-Tiering for unknown patterns.", "sources": [{ "title": "Amazon S3", "url": "https://aws.amazon.com/s3/" }] },
  { "name": "Amazon EBS / Amazon EFS / Amazon FSx", "what": "Block storage for one EC2 instance (EBS); shared Linux file system (EFS); managed Windows, Lustre and other file systems (FSx).", "businessUse": "Disks for servers; shared file storage.", "pricing": "Per GB provisioned (EBS) or used (EFS).", "chooseWhen": "EBS for a server's disk; EFS when many Linux instances share files; FSx for Windows file shares.", "examAngle": "Block vs file vs object.", "sources": [{ "title": "Cloud storage on AWS", "url": "https://aws.amazon.com/products/storage/" }] },
  { "name": "Amazon RDS and Amazon Aurora", "what": "Managed relational databases; Aurora is AWS's high-performance MySQL/PostgreSQL-compatible engine.", "businessUse": "Transactional applications that need SQL.", "pricing": "Instance hours, storage and I/O; Aurora Serverless by capacity used.", "chooseWhen": "You need SQL without managing database servers.", "examAngle": "AWS patches the DB engine and OS; the customer manages data, access and settings.", "sources": [{ "title": "Amazon RDS", "url": "https://aws.amazon.com/rds/" }] },
  { "name": "Amazon DynamoDB", "what": "Serverless key-value and document NoSQL database with single-digit millisecond performance.", "businessUse": "High-scale apps such as gaming, carts and IoT.", "pricing": "On-demand or provisioned capacity, plus storage.", "chooseWhen": "Massive scale, flexible schema, no servers.", "examAngle": "NoSQL + serverless + millisecond latency → DynamoDB.", "sources": [{ "title": "Amazon DynamoDB", "url": "https://aws.amazon.com/dynamodb/" }] },
  { "name": "Amazon VPC", "what": "Your own logically isolated network in AWS with subnets, route tables and gateways.", "businessUse": "Isolate and control network traffic to your resources.", "pricing": "No charge for the VPC; NAT gateways, endpoints and VPN are billed.", "chooseWhen": "Any network design question.", "examAngle": "Public vs private subnet, internet gateway vs NAT gateway, security group vs network ACL.", "sources": [{ "title": "Amazon VPC", "url": "https://aws.amazon.com/vpc/" }] },
  { "name": "Amazon CloudFront and Amazon Route 53", "what": "Content delivery network using edge locations (CloudFront); DNS and domain registration (Route 53).", "businessUse": "Faster global delivery; route users to healthy endpoints.", "pricing": "Data out and requests (CloudFront); hosted zones and queries (Route 53).", "chooseWhen": "Lower latency for global users; DNS and failover routing.", "examAngle": "Edge locations cache content; Route 53 routing policies.", "sources": [{ "title": "Amazon CloudFront", "url": "https://aws.amazon.com/cloudfront/" }] },
  { "name": "AWS Direct Connect and AWS Site-to-Site VPN", "what": "Dedicated private connection (Direct Connect) or encrypted tunnel over the internet (VPN) to AWS.", "businessUse": "Hybrid connectivity between a data centre and AWS.", "pricing": "Port hours and data out (Direct Connect); connection hours (VPN).", "chooseWhen": "Direct Connect for consistent, private, high bandwidth; VPN for quick, low-cost encrypted links.", "examAngle": "'Dedicated, not over the internet' → Direct Connect.", "sources": [{ "title": "AWS Direct Connect", "url": "https://aws.amazon.com/directconnect/" }] },
  { "name": "AWS IAM and IAM Identity Center", "what": "Users, groups, roles and policies (IAM); single sign-on across accounts and apps (Identity Center).", "businessUse": "Control who can do what in AWS.", "pricing": "No additional charge.", "chooseWhen": "Any access-control question.", "examAngle": "Least privilege, MFA on the root user, roles for services and temporary access.", "sources": [{ "title": "AWS IAM", "url": "https://aws.amazon.com/iam/" }] },
  { "name": "AWS KMS", "what": "Create and control encryption keys used across AWS services.", "businessUse": "Encrypt data at rest with audited key use.", "pricing": "Per key per month and per API request.", "chooseWhen": "Managed encryption keys; CloudHSM when you need dedicated hardware.", "examAngle": "Encryption at rest; keys are the customer's responsibility to manage.", "sources": [{ "title": "AWS KMS", "url": "https://aws.amazon.com/kms/" }] },
  { "name": "AWS WAF and AWS Shield", "what": "Web application firewall for layer 7 rules (WAF); DDoS protection (Shield Standard free, Shield Advanced paid).", "businessUse": "Protect websites and APIs from attacks.", "pricing": "WAF per web ACL, rule and request; Shield Advanced monthly fee.", "chooseWhen": "SQL injection or bad bots → WAF; DDoS → Shield.", "examAngle": "Shield Standard is automatic and free; Advanced adds a response team and cost protection.", "sources": [{ "title": "AWS Shield", "url": "https://aws.amazon.com/shield/" }] },
  { "name": "Amazon GuardDuty, Amazon Inspector, AWS Security Hub", "what": "Threat detection from logs (GuardDuty); vulnerability scanning of workloads (Inspector); central security findings (Security Hub).", "businessUse": "Find threats and weaknesses continuously.", "pricing": "Based on data analysed or resources scanned.", "chooseWhen": "Malicious activity → GuardDuty; CVEs in EC2, containers, Lambda → Inspector; one dashboard → Security Hub.", "examAngle": "Match the detection need to the right service.", "sources": [{ "title": "Amazon GuardDuty", "url": "https://aws.amazon.com/guardduty/" }] },
  { "name": "AWS CloudTrail, AWS Config, Amazon CloudWatch", "what": "API activity log (CloudTrail); resource configuration history and rules (Config); metrics, logs and alarms (CloudWatch).", "businessUse": "Audit, compliance and operational monitoring.", "pricing": "Per event, rule evaluation or metric/log volume.", "chooseWhen": "Who did what → CloudTrail; how was it configured → Config; how is it performing → CloudWatch.", "examAngle": "The classic three-way pick.", "sources": [{ "title": "AWS CloudTrail", "url": "https://aws.amazon.com/cloudtrail/" }] },
  { "name": "AWS Artifact", "what": "Self-service portal for AWS compliance reports and agreements.", "businessUse": "Give auditors AWS's SOC, ISO and PCI reports.", "pricing": "No charge.", "chooseWhen": "An auditor asks for AWS compliance evidence.", "examAngle": "Compliance reports → Artifact.", "sources": [{ "title": "AWS Artifact", "url": "https://aws.amazon.com/artifact/" }] },
  { "name": "AWS CloudFormation", "what": "Infrastructure as code: model resources in templates and deploy them as stacks.", "businessUse": "Repeatable, consistent environments.", "pricing": "No charge for AWS resources; you pay for what it creates.", "chooseWhen": "Repeatable deployments across accounts and Regions.", "examAngle": "Repeatable, version-controlled infrastructure → CloudFormation.", "sources": [{ "title": "AWS CloudFormation", "url": "https://aws.amazon.com/cloudformation/" }] },
  { "name": "Amazon SQS, Amazon SNS, Amazon EventBridge", "what": "Message queue (SQS); publish/subscribe notifications (SNS); event bus (EventBridge).", "businessUse": "Decouple application parts.", "pricing": "Per request or event.", "chooseWhen": "Buffer work → SQS; fan-out notifications → SNS; route events by rules → EventBridge.", "examAngle": "Loose coupling improves reliability.", "sources": [{ "title": "Application integration on AWS", "url": "https://aws.amazon.com/products/application-integration/" }] },
  { "name": "Amazon SageMaker AI, Amazon Bedrock, Amazon Q", "what": "Build, train and deploy ML models (SageMaker AI); foundation models through an API (Bedrock); generative AI assistant (Q).", "businessUse": "Custom ML, generative AI apps and assistants.", "pricing": "Usage-based (instances, tokens, users).", "chooseWhen": "Own models → SageMaker AI; use foundation models → Bedrock; ready assistant → Q.", "examAngle": "Match build vs use vs ready-made.", "sources": [{ "title": "AI on AWS", "url": "https://aws.amazon.com/ai/" }] },
  { "name": "Amazon Athena, AWS Glue, Amazon Redshift, Amazon QuickSight", "what": "SQL on S3 (Athena); ETL and data catalog (Glue); data warehouse (Redshift); dashboards (QuickSight).", "businessUse": "Analytics from raw data to reports.", "pricing": "Per data scanned, DPU-hour, node or user.", "chooseWhen": "Ad hoc SQL on S3 → Athena; warehouse → Redshift; BI dashboards → QuickSight.", "examAngle": "Pick the analytics step the scenario names.", "sources": [{ "title": "Analytics on AWS", "url": "https://aws.amazon.com/big-data/datalakes-and-analytics/" }] },
  { "name": "AWS Organizations and AWS Control Tower", "what": "Manage many accounts with consolidated billing and SCPs (Organizations); set up a governed multi-account landing zone (Control Tower).", "businessUse": "Governance and billing across accounts.", "pricing": "No additional charge (you pay for resources used).", "chooseWhen": "Many accounts; central guardrails; one bill.", "examAngle": "Consolidated billing combines usage for volume discounts; SCPs limit what accounts can do.", "sources": [{ "title": "AWS Organizations", "url": "https://aws.amazon.com/organizations/" }] },
  { "name": "AWS Budgets, AWS Cost Explorer, AWS Pricing Calculator", "what": "Alerts on cost or usage thresholds (Budgets); analyse and forecast spend (Cost Explorer); estimate before you build (Pricing Calculator).", "businessUse": "Plan, track and control spend.", "pricing": "Cost Explorer UI free; Budgets has a free allowance.", "chooseWhen": "Alert → Budgets; analyse past → Cost Explorer; estimate new → Pricing Calculator.", "examAngle": "The classic three-way cost-tool pick.", "sources": [{ "title": "AWS Cost Management", "url": "https://aws.amazon.com/aws-cost-management/" }] },
  { "name": "AWS Trusted Advisor", "what": "Best-practice checks for cost, performance, security, fault tolerance, service limits and operational excellence.", "businessUse": "Find savings and risks in an account.", "pricing": "Core checks for all; full checks with Business Support or higher.", "chooseWhen": "Recommendations on idle resources, open ports, quotas.", "examAngle": "Full checks depend on the Support plan.", "sources": [{ "title": "AWS Trusted Advisor", "url": "https://aws.amazon.com/premiumsupport/technology/trusted-advisor/" }] },
  { "name": "AWS Snow Family, AWS DMS, AWS Application Migration Service", "what": "Physical devices to move data offline (Snow); database migration (DMS); lift-and-shift server replication (Application Migration Service).", "businessUse": "Move data, databases and servers to AWS.", "pricing": "Per device/job, replication instance hours or server.", "chooseWhen": "Huge data and slow links → Snow; databases → DMS; rehost servers → Application Migration Service.", "examAngle": "Match migration tool to what is being moved.", "sources": [{ "title": "Migration on AWS", "url": "https://aws.amazon.com/cloud-migration/" }] }
];
window.COURSE_DATA.glossary = [
  { "term": "Agility", "def": "The ability to try ideas and deliver resources in minutes instead of weeks.", "domain": 1 },
  { "term": "Elasticity", "def": "Automatically adding or removing resources so capacity matches demand.", "domain": 1 },
  { "term": "Scalability", "def": "The ability of a system to handle more load by adding resources.", "domain": 1 },
  { "term": "Economies of scale", "def": "Lower prices for customers because AWS aggregates usage from very many customers.", "domain": 1 },
  { "term": "Capital expense (CapEx)", "def": "Up-front spending on physical assets such as servers and data centres.", "domain": 1 },
  { "term": "Operational expense (OpEx)", "def": "Ongoing, variable spending, such as paying for cloud resources as you use them.", "domain": 1 },
  { "term": "Total cost of ownership (TCO)", "def": "The full cost of running a workload, including hardware, power, facilities and staff.", "domain": 1 },
  { "term": "Well-Architected Framework", "def": "AWS guidance built on six pillars: operational excellence, security, reliability, performance efficiency, cost optimization and sustainability.", "domain": 1 },
  { "term": "AWS Cloud Adoption Framework (CAF)", "def": "Guidance organised into six perspectives (business, people, governance, platform, security, operations) for cloud transformation.", "domain": 1 },
  { "term": "Rehost", "def": "The 'lift and shift' migration strategy: move an application without changing it.", "domain": 1 },
  { "term": "Replatform", "def": "Migrate with a few cloud optimisations, such as moving a database to a managed service.", "domain": 1 },
  { "term": "Refactor", "def": "Re-architect an application to use cloud-native features.", "domain": 1 },
  { "term": "Rightsizing", "def": "Matching instance types and sizes to the actual workload to avoid paying for unused capacity.", "domain": 1 },
  { "term": "Shared responsibility model", "def": "AWS is responsible for security of the cloud; the customer for security in the cloud.", "domain": 2 },
  { "term": "Root user", "def": "The account owner identity with full access; protect it with MFA and use it only for the few tasks that need it.", "domain": 2 },
  { "term": "Principle of least privilege", "def": "Grant only the permissions needed to do a task, and no more.", "domain": 2 },
  { "term": "IAM role", "def": "An identity with permissions that users or services assume to get temporary credentials.", "domain": 2 },
  { "term": "IAM policy", "def": "A JSON document that allows or denies actions on resources.", "domain": 2 },
  { "term": "Multi-factor authentication (MFA)", "def": "Sign-in that needs a second factor, such as a device code, besides the password.", "domain": 2 },
  { "term": "Security group", "def": "A stateful virtual firewall that controls traffic to an instance.", "domain": 2 },
  { "term": "Network ACL", "def": "A stateless firewall that controls traffic in and out of a subnet.", "domain": 2 },
  { "term": "Encryption at rest", "def": "Protecting stored data by encrypting it, for example with keys in AWS KMS.", "domain": 2 },
  { "term": "Encryption in transit", "def": "Protecting data as it moves across a network, for example with TLS.", "domain": 2 },
  { "term": "AWS Artifact", "def": "The portal for AWS compliance reports and agreements.", "domain": 2 },
  { "term": "DDoS", "def": "Distributed denial of service: an attack that floods a system with traffic; AWS Shield protects against it.", "domain": 2 },
  { "term": "Region", "def": "A separate geographic area of AWS made up of multiple Availability Zones.", "domain": 3 },
  { "term": "Availability Zone (AZ)", "def": "One or more discrete data centres with redundant power and networking within a Region.", "domain": 3 },
  { "term": "Edge location", "def": "A site used by CloudFront and Route 53 to serve content and DNS close to users.", "domain": 3 },
  { "term": "High availability", "def": "Keeping a system running with minimal downtime, for example by spreading it across AZs.", "domain": 3 },
  { "term": "Infrastructure as code (IaC)", "def": "Defining infrastructure in templates or code so it can be deployed repeatably.", "domain": 3 },
  { "term": "Serverless", "def": "Running code or services without provisioning or managing servers; you pay for use.", "domain": 3 },
  { "term": "Container", "def": "A package of an application and its dependencies that runs the same everywhere.", "domain": 3 },
  { "term": "Object storage", "def": "Storage of whole objects with metadata in buckets, as in Amazon S3.", "domain": 3 },
  { "term": "Block storage", "def": "Storage presented as a disk volume to one instance, as in Amazon EBS.", "domain": 3 },
  { "term": "Subnet", "def": "A range of IP addresses in a VPC; public subnets route to an internet gateway.", "domain": 3 },
  { "term": "Content delivery network (CDN)", "def": "A network of edge sites that caches content near users; Amazon CloudFront on AWS.", "domain": 3 },
  { "term": "Loose coupling", "def": "Designing components so they interact through queues or events and can fail independently.", "domain": 3 },
  { "term": "On-Demand Instances", "def": "Pay for compute by the second or hour with no commitment.", "domain": 4 },
  { "term": "Reserved Instances", "def": "A 1- or 3-year commitment to an instance configuration in exchange for a discount.", "domain": 4 },
  { "term": "Savings Plans", "def": "A 1- or 3-year commitment to an amount of compute spend per hour, for a discount.", "domain": 4 },
  { "term": "Spot Instances", "def": "Spare EC2 capacity at a large discount that AWS can reclaim with a two-minute warning.", "domain": 4 },
  { "term": "Consolidated billing", "def": "One bill for all accounts in an AWS Organization, combining usage for volume discounts.", "domain": 4 },
  { "term": "Cost allocation tag", "def": "A label on resources used to group and track costs in billing reports.", "domain": 4 },
  { "term": "Technical Account Manager (TAM)", "def": "A named AWS technical contact included with the Enterprise Support plans.", "domain": 4 },
  { "term": "AWS Free Tier", "def": "Free usage offers: always free, 12-month free (for older accounts) or credits, and short-term trials.", "domain": 4 }
];
