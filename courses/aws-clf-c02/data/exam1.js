/* People, companies and figures in scenarios are fictional examples. All explanations and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "Practice Exam 1",
  "durationMinutes": 90,
  "description": "65 questions in 90 minutes, mixed like the real exam: about 16 Cloud Concepts (24%), 19 Security and Compliance (30%), 22 Cloud Technology and Services (34%) and 8 Billing, Pricing, and Support (12%).",
  "questions": [
    {
      "id": "e1-q01",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A small gaming studio is launching a new online title and has no reliable forecast of how many players will join in the first month. Which benefit of the AWS Cloud helps the studio MOST with this uncertainty?",
      "options": [
        "Trading operational expense for capital expense up front",
        "Receiving a fixed monthly bill regardless of player numbers",
        "Stopping guessing capacity by scaling resources with real demand",
        "Keeping every game server in a single data center for consistency"
      ],
      "answer": [
        2
      ],
      "explanation": "With the cloud you no longer have to guess capacity: you add resources when players arrive and release them when they leave. The first option is a reversed trap; the cloud lets you trade capital expense (buying servers) for variable operational expense, not the other way round. A fixed bill and a single data center do nothing to handle unknown demand."
    },
    {
      "id": "e1-q02",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An online travel agency based in Europe wants its booking site to load quickly for new customers in Southeast Asia from next month, without signing any data center leases in that region. Which AWS Cloud benefit does this describe?",
      "options": [
        "Benefiting from the economies of scale AWS achieves across all its customers",
        "Going global in minutes by deploying in Regions near the new customers",
        "Higher availability from spreading servers across Availability Zones",
        "Lower operating cost from managed services"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS lets you deploy into Regions around the world in minutes, putting the application close to new users for lower latency without building or leasing facilities. Availability Zones improve resilience inside one Region but do not bring the site closer to Asian customers. Economies of scale and managed services lower cost but do not solve the reach-and-latency problem in the question."
    },
    {
      "id": "e1-q03",
      "domain": 1,
      "skill": "1.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A school district runs an exam-results portal that is almost idle most of the year but gets huge traffic on two results days. Which benefits would the district gain by moving the portal to AWS? (Choose two.)",
      "options": [
        "Elasticity: capacity can grow for results days and shrink afterwards",
        "AWS becomes responsible for the security of the portal's own application code",
        "A guarantee that the portal will never experience downtime",
        "Paying only for the resources used instead of owning hardware sized for the peak",
        "A requirement to reserve peak hardware a year in advance"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "Elasticity and pay-as-you-go pricing fit a spiky workload: the district scales up for the two busy days and pays only for what it uses, instead of owning servers that sit idle all year. The application code remains the customer's responsibility under the shared responsibility model, and no cloud provider guarantees zero downtime. Reserving peak hardware in advance is exactly the on-premises habit the cloud removes."
    },
    {
      "id": "e1-q04",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A hospital runs its appointment-booking application on servers in two Availability Zones. During a power problem in one zone, patients can still book appointments through the servers in the other zone. Which cloud concept does this demonstrate?",
      "options": [
        "Elasticity",
        "High availability",
        "Economies of scale",
        "Pay-as-you-go pricing"
      ],
      "answer": [
        1
      ],
      "explanation": "High availability means a system keeps working when a component or location fails, and running across multiple Availability Zones is the standard way to achieve it on AWS. Elasticity is about adjusting capacity to demand, which is not what happened here. Economies of scale and pay-as-you-go pricing are cost benefits, not resilience benefits."
    },
    {
      "id": "e1-q05",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A video game publisher wants to cut the energy its workloads use, raise server utilization and choose Regions that support its environmental goals. Which pillar of the AWS Well-Architected Framework focuses on these goals?",
      "options": [
        "Cost optimization",
        "Performance efficiency",
        "Operational excellence",
        "Sustainability"
      ],
      "answer": [
        3
      ],
      "explanation": "The sustainability pillar focuses on reducing the environmental impact of workloads, for example by maximizing utilization and choosing Regions with lower-carbon energy. Cost optimization often moves in the same direction, but its goal is spending, not environmental impact. Performance efficiency is about using resources efficiently to meet performance requirements, and operational excellence is about running and improving operations."
    },
    {
      "id": "e1-q06",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The architecture team at an online fashion retailer wants to review its checkout workload against AWS best practices by answering a structured set of questions, then get a list of high-risk issues and an improvement plan. Which AWS offering is designed for this?",
      "options": [
        "AWS Trusted Advisor",
        "AWS Well-Architected Tool",
        "AWS Config",
        "AWS Audit Manager"
      ],
      "answer": [
        1
      ],
      "explanation": "The AWS Well-Architected Tool in the console walks you through the framework's questions for a workload, records your answers, flags high and medium risks and produces an improvement plan. Trusted Advisor is tempting, but it runs automated checks on your account's resources rather than a question-based review of a workload's design. AWS Config tracks resource configuration, and Audit Manager collects audit evidence against compliance frameworks."
    },
    {
      "id": "e1-q07",
      "domain": 1,
      "skill": "1.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "An online learning platform keeps having outages when its single large database server fails. Which design principles from the reliability pillar of the AWS Well-Architected Framework should the team apply? (Choose two.)",
      "options": [
        "Use the largest available instance size so the system never needs to scale",
        "Automatically recover from failure by monitoring key metrics and triggering automated responses",
        "Make large, infrequent changes so that there are fewer deployments to go wrong",
        "Grant broad permissions to all engineers so incidents can be fixed faster",
        "Scale horizontally, replacing one large resource with several smaller ones"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Automatic recovery from failure and horizontal scaling are reliability design principles: monitoring triggers automated fixes, and spreading load over several smaller resources removes a single point of failure. A bigger single server is still a single point of failure. Large, infrequent changes go against the operational excellence principle of small, frequent, reversible changes, and broad permissions break the security pillar's least-privilege principle."
    },
    {
      "id": "e1-q08",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A healthcare group planning a move to AWS finds that its biggest concerns are staff skills, cultural change and how teams will be organized after the migration. Which perspective of the AWS Cloud Adoption Framework (AWS CAF) addresses these concerns?",
      "options": [
        "People",
        "Governance",
        "Platform",
        "Operations"
      ],
      "answer": [
        0
      ],
      "explanation": "The People perspective covers culture, organizational structure, leadership and building cloud skills, so it is where workforce concerns belong. Governance is about managing the cloud program, risk and cloud finances. Platform covers building the technical cloud environment, and Operations covers running and supporting cloud services day to day."
    },
    {
      "id": "e1-q09",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A travel company wants its cloud program to have clear program management, tracking of expected benefits, risk management and control over cloud spending. Which AWS CAF perspective focuses on these capabilities?",
      "options": [
        "Business",
        "Security",
        "Governance",
        "Operations"
      ],
      "answer": [
        2
      ],
      "explanation": "The Governance perspective helps you orchestrate cloud initiatives to maximize benefits and minimize risk, and includes program and project management, benefits management, risk management and cloud financial management. The Business perspective is tempting because it involves benefits, but it focuses on making sure cloud investments support business outcomes and strategy, not on running the program. Security and Operations cover protection and day-to-day service running."
    },
    {
      "id": "e1-q10",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A department store chain tells its board that moving out of its old, power-hungry data center will help it meet carbon-reduction targets. Which AWS CAF business outcome does this benefit belong to?",
      "options": [
        "Reduced business risk",
        "Increased revenue",
        "Increased operational efficiency",
        "Improved environmental, social and governance (ESG) performance"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS CAF names four business outcomes: reduced business risk, improved ESG performance, increased revenue and increased operational efficiency. Lowering the carbon footprint is an environmental gain, so it falls under ESG performance. Operational efficiency is the most tempting distractor, but it refers to lower operating cost and better productivity rather than environmental impact."
    },
    {
      "id": "e1-q11",
      "domain": 1,
      "skill": "1.3.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A clinic network is reviewing its applications before migrating. An old fax-based referral system has had no users for a year. A lab system must stay on premises for now because it connects directly to medical equipment. Which migration strategies fit these two applications? (Choose two.)",
      "options": [
        "Rehost",
        "Retire",
        "Refactor",
        "Retain",
        "Repurchase"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "An application nobody uses should be retired (switched off), which saves cost and effort. An application that cannot move yet because of a dependency should be retained (kept where it is) and reviewed later. Rehost, refactor and repurchase all assume the application will move to the cloud or be replaced, which does not fit either case."
    },
    {
      "id": "e1-q12",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A game studio needs to move 400 TB of archived art assets from its office to Amazon S3. Over its internet connection the transfer would take several months. Which AWS option is the BEST fit?",
      "options": [
        "AWS Snowball Edge devices from the AWS Snow Family",
        "AWS DataSync over the studio's existing internet connection",
        "AWS Database Migration Service (AWS DMS)",
        "AWS Application Migration Service"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS Snow Family devices are shipped to you, loaded with data locally and sent back to AWS, which avoids months of network transfer for very large datasets. DataSync is a good online transfer service, but it is still limited by the slow link in the question. AWS DMS migrates databases and Application Migration Service rehosts servers; neither is meant for bulk file archives."
    },
    {
      "id": "e1-q13",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "hard",
      "question": "An online retailer moves its self-managed MySQL database from an on-premises server to Amazon RDS for MySQL. The application code does not change, but the team no longer installs database patches or manages backups. Which migration strategy is this?",
      "options": [
        "Rehost",
        "Relocate",
        "Replatform",
        "Refactor"
      ],
      "answer": [
        2
      ],
      "explanation": "Replatforming (sometimes called lift, tinker and shift) makes a few cloud optimizations, such as moving to a managed database, without changing the core application. Rehost is the tempting answer, but rehosting would mean running the same database software on an EC2 instance and still patching it yourself. Relocate moves workloads such as VMware environments without changes, and refactor means re-architecting the application itself."
    },
    {
      "id": "e1-q14",
      "domain": 1,
      "skill": "1.4.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A university's IT team is comparing the total cost of ownership (TCO) of its on-premises servers with AWS. Which costs should be included on the ON-PREMISES side because they are often forgotten? (Choose two.)",
      "options": [
        "Electricity and cooling for the university's server room",
        "Data transfer out charges from AWS",
        "Reserved Instance commitments",
        "AWS Support plan fees",
        "IT staff time spent replacing failed disks and racking servers"
      ],
      "answer": [
        0,
        4
      ],
      "explanation": "A fair TCO comparison includes indirect on-premises costs such as power, cooling, facilities and the staff time spent maintaining hardware, not just the server purchase price. Data transfer out, Reserved Instance commitments and AWS Support fees are real costs, but they belong on the AWS side of the comparison."
    },
    {
      "id": "e1-q15",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A tour operator already owns Microsoft SQL Server licenses with active Software Assurance and does not want to pay for the same software twice when it moves to AWS. Which licensing approach should it consider?",
      "options": [
        "License-included Amazon RDS for SQL Server instances",
        "Buying new licenses through AWS Marketplace",
        "Running SQL Server on Spot Instances to lower license cost",
        "Bring your own license (BYOL) on eligible infrastructure such as Dedicated Hosts"
      ],
      "answer": [
        3
      ],
      "explanation": "BYOL lets a company use licenses it already owns, within the vendor's terms, on eligible AWS infrastructure such as Dedicated Hosts, so it avoids paying for them again. License-included options are simpler but bundle a new license charge into the hourly price, which is the double payment the operator wants to avoid. Spot Instances change the compute price, not the licensing, and buying new licenses defeats the purpose."
    },
    {
      "id": "e1-q16",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A gaming company finds that its Amazon EC2 instances average 8% CPU use. Finance wants to buy a long-term savings commitment right away. Which action should come FIRST?",
      "options": [
        "Buy a three-year commitment for current usage so the savings start immediately",
        "Rightsize the instances to match actual use, then commit only for the remaining steady usage",
        "Move every instance to Spot Instances so that no commitment is needed",
        "Increase instance sizes so there is headroom for future growth"
      ],
      "answer": [
        1
      ],
      "explanation": "Rightsizing means matching instance types and sizes to real demand, and it should come before a commitment; otherwise you lock in a discount on capacity you do not need. Committing first is the tempting answer but builds the waste into a multi-year contract. Spot Instances can be interrupted, so they do not suit every workload, and making instances bigger increases the waste."
    },
    {
      "id": "e1-q17",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An online bookstore runs its website on Amazon EC2 instances. Under the AWS shared responsibility model, who is responsible for applying security patches to the instances' guest operating system?",
      "options": [
        "AWS, because Amazon EC2 is a service that AWS builds, operates and maintains",
        "AWS Support, but only for customers on a Business Support plan",
        "The bookstore, because the guest operating system is security in the cloud",
        "The manufacturer of the physical host hardware"
      ],
      "answer": [
        2
      ],
      "explanation": "Amazon EC2 is infrastructure as a service, so the customer manages the guest operating system, including patches, as part of security in the cloud. AWS is responsible for security of the cloud: the hardware, the hypervisor and the facilities. A support plan gives you guidance, but it does not transfer patching duties to AWS."
    },
    {
      "id": "e1-q18",
      "domain": 2,
      "skill": "2.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A healthcare startup moves its PostgreSQL database from Amazon EC2 to Amazon RDS. Which tasks REMAIN the startup's responsibility after the move? (Choose two.)",
      "options": [
        "Patching the operating system of the database host",
        "Replacing failed disks in the storage hardware",
        "Deciding who can connect to the database and with which permissions",
        "Classifying patient data and choosing to enable encryption",
        "Applying security patches to the hypervisor"
      ],
      "answer": [
        2,
        3
      ],
      "explanation": "With a managed service such as Amazon RDS, AWS takes over the host operating system and database software patching, but the customer still controls access to the database and decides how its data is classified and encrypted. Patching the database host OS was the startup's job on EC2, which makes it tempting, but with RDS it moves to AWS. Hardware and hypervisor are always AWS's responsibility."
    },
    {
      "id": "e1-q19",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A mobile game uses AWS Lambda functions to update its leaderboards. Which of these is the game company's responsibility?",
      "options": [
        "Securing the function code and the IAM permissions the functions receive",
        "Patching the operating system that the functions run on",
        "Adding servers when player traffic spikes",
        "Maintaining and patching the fleet of physical hosts that runs the language runtime"
      ],
      "answer": [
        0
      ],
      "explanation": "With a serverless service like Lambda, AWS manages the operating system, the runtime hosts and scaling, so the customer's share shrinks to its code, its data and the permissions it grants. The other three options are all handled by AWS for Lambda. The customer must still follow least privilege when it gives a function an IAM role."
    },
    {
      "id": "e1-q20",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "Which of the following is an example of a shared control under the AWS shared responsibility model, where AWS and the customer each have duties for the same area?",
      "options": [
        "Physical and environmental controls in the data centers that AWS operates worldwide",
        "Classifying the customer's own data by sensitivity",
        "Routing and zoning network traffic between the subnets inside the customer's own VPC",
        "Patch management, split between AWS infrastructure and the customer's guest systems"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS lists patch management, configuration management, and awareness and training as shared controls: AWS handles its own infrastructure, and the customer handles its guest systems, applications and staff. Physical and environmental controls are inherited controls that only AWS performs. Data classification and controlling traffic inside your own VPC are customer-specific controls."
    },
    {
      "id": "e1-q21",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "The compliance officer at a telehealth startup needs to download AWS's SOC 2 report and accept a Business Associate Addendum (BAA) for HIPAA. Where can they do both?",
      "options": [
        "AWS Config",
        "AWS Audit Manager",
        "AWS Artifact",
        "Amazon Inspector"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS Artifact is the self-service portal for AWS compliance reports, such as SOC and ISO reports, and for agreements such as the BAA. Audit Manager is tempting because it is about audits, but it collects evidence about your own AWS usage rather than providing AWS's reports. AWS Config records resource configurations, and Inspector scans for software vulnerabilities."
    },
    {
      "id": "e1-q22",
      "domain": 2,
      "skill": "2.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Auditors at an education company ask two questions: which user deleted an Amazon S3 bucket last Tuesday, and whether any security group has allowed SSH from the whole internet at any point in the last six months. Which AWS services answer these questions? (Choose two.)",
      "options": [
        "AWS CloudTrail",
        "Amazon CloudWatch",
        "AWS Config",
        "AWS Artifact",
        "Amazon Macie"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "AWS CloudTrail records API activity, so it shows who made the DeleteBucket call and when. AWS Config records the history of resource configurations and can evaluate them against rules, so it shows whether a security group was ever open to the world. CloudWatch monitors metrics and logs but is not the record of who did what or of configuration history. Artifact provides AWS compliance reports, and Macie finds sensitive data in S3."
    },
    {
      "id": "e1-q23",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "An online travel booking company is preparing for a PCI DSS assessment. It wants to collect evidence from its own AWS usage continuously and map it to the controls of that framework, so that the audit report is easier to build. Which service should it use?",
      "options": [
        "AWS Artifact",
        "AWS CloudTrail",
        "Amazon GuardDuty",
        "AWS Audit Manager"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Audit Manager continuously collects evidence from your AWS usage and organizes it against prebuilt frameworks such as PCI DSS, which simplifies audit preparation. AWS Artifact is the tempting answer, but it gives you AWS's own compliance reports about the AWS infrastructure, not evidence about your workloads. CloudTrail is one of the data sources Audit Manager can use, but it does not map evidence to controls, and GuardDuty is for threat detection."
    },
    {
      "id": "e1-q24",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "easy",
      "question": "An online grocery company stores thousands of files in Amazon S3 and needs to find out which buckets contain credit card numbers or other personal data. Which service should it use?",
      "options": [
        "Amazon Inspector",
        "Amazon Macie",
        "AWS Shield",
        "Amazon Detective"
      ],
      "answer": [
        1
      ],
      "explanation": "Amazon Macie uses machine learning and pattern matching to discover sensitive data, such as personal information and financial data, in Amazon S3. Inspector scans workloads for software vulnerabilities, Shield protects against DDoS attacks, and Detective helps investigate security findings; none of them classify data stored in S3."
    },
    {
      "id": "e1-q25",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A game server team has its database password written directly in a configuration file. They want to store the password centrally, retrieve it at run time and rotate it automatically. Which service fits BEST?",
      "options": [
        "AWS Secrets Manager",
        "AWS Key Management Service (AWS KMS)",
        "AWS Certificate Manager (ACM)",
        "Amazon Macie"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS Secrets Manager stores secrets such as database credentials and API keys, lets applications fetch them at run time, and can rotate them automatically. AWS KMS is tempting, but it creates and manages encryption keys; it is not a store for passwords with rotation of database credentials. ACM manages TLS certificates, and Macie discovers sensitive data in S3."
    },
    {
      "id": "e1-q26",
      "domain": 2,
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "A hospital has two requirements: TLS certificates for its patient portal that are issued and renewed automatically, and encryption keys kept in single-tenant hardware security modules that only the hospital controls. Which services meet these requirements? (Choose two.)",
      "options": [
        "AWS Secrets Manager",
        "AWS KMS with AWS managed keys",
        "AWS Certificate Manager (ACM)",
        "Amazon Macie",
        "AWS CloudHSM"
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "AWS Certificate Manager provisions TLS certificates for AWS services such as load balancers and CloudFront and renews them automatically. AWS CloudHSM gives you dedicated, single-tenant hardware security modules in your VPC under your exclusive control. AWS KMS also uses hardware security modules, but they are a multi-tenant managed service, so KMS with AWS managed keys does not meet the single-tenant requirement. Secrets Manager stores secrets and Macie finds sensitive data."
    },
    {
      "id": "e1-q27",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "The founders of a new tutoring startup have just created an AWS account. What should they do with the root user?",
      "options": [
        "Create access keys for the root user so scripts can run with full permissions",
        "Share the root password between both founders so either of them can manage billing and support cases",
        "Enable MFA on the root user, secure its credentials and use other identities for daily work",
        "Delete the root user once the first administrator identity exists"
      ],
      "answer": [
        2
      ],
      "explanation": "Best practice is to protect the root user with MFA, avoid creating root access keys and use it only for the few tasks that require it, while everyday work is done through other identities with least privilege. Root access keys and shared root passwords greatly increase risk. The root user cannot simply be deleted, so it must be protected instead."
    },
    {
      "id": "e1-q28",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An application running on Amazon EC2 for a furniture retailer needs to read product images from an Amazon S3 bucket. What is the MOST secure way to give the application access?",
      "options": [
        "Store an IAM user's long-term access keys in a configuration file on the instance's disk",
        "Put the root user's access keys in environment variables on the instance",
        "Make the S3 bucket public so that no credentials are needed",
        "Attach an IAM role to the instance so it receives temporary credentials automatically"
      ],
      "answer": [
        3
      ],
      "explanation": "An IAM role attached to an EC2 instance provides temporary credentials that are rotated automatically, so no long-term secrets are stored on the server. Storing an IAM user's access keys is the tempting answer because it works, but long-term keys on disk can leak and must be rotated by hand. Root keys and a public bucket break least privilege and expose data."
    },
    {
      "id": "e1-q29",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A travel group has 12 AWS accounts in AWS Organizations. It wants employees to sign in once with their existing corporate directory credentials and then reach only the accounts and permissions assigned to them. Which service should it use?",
      "options": [
        "AWS IAM Identity Center connected to the corporate identity provider",
        "Amazon Cognito user pools for each account",
        "A separate IAM user for each employee in every account",
        "One shared IAM user per team, used across all accounts"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS IAM Identity Center provides single sign-on for the workforce across the accounts in an organization and can connect to an existing identity provider, assigning permission sets per account. Amazon Cognito is tempting, but it manages sign-in for customers of your own web and mobile apps, not employee access to AWS accounts. Separate IAM users per account do not scale, and shared users break accountability."
    },
    {
      "id": "e1-q30",
      "domain": 2,
      "skill": "2.4.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A network engineer at an online game company is explaining traffic filtering in Amazon VPC to new hires. Which statements are correct? (Choose two.)",
      "options": [
        "Security groups support explicit deny rules for specific IP addresses",
        "Network ACLs are stateful and automatically allow return traffic",
        "Security groups are applied to an entire subnet rather than to instances",
        "Security groups are stateful, so return traffic for an allowed request is automatically allowed",
        "Network ACLs work at the subnet level and can include explicit deny rules"
      ],
      "answer": [
        3,
        4
      ],
      "explanation": "Security groups act at the instance (network interface) level, are stateful and support only allow rules. Network ACLs act at the subnet level, are stateless (return traffic must be allowed explicitly) and support both allow and deny rules. Each wrong option swaps one of these properties between the two features."
    },
    {
      "id": "e1-q31",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An online electronics store sees SQL injection attempts and bots repeatedly hitting its login page. It wants to filter this web traffic with rules in front of its Amazon CloudFront distribution. Which service should it use?",
      "options": [
        "AWS Shield Standard",
        "AWS WAF",
        "Network ACLs",
        "Amazon GuardDuty"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS WAF is a web application firewall that inspects HTTP(S) requests and can block common attacks such as SQL injection and control bots, and it integrates with CloudFront, Application Load Balancer and API Gateway. Shield Standard protects against common network-layer DDoS attacks but does not inspect application requests. Network ACLs filter by IP and port only, and GuardDuty detects threats rather than blocking web requests."
    },
    {
      "id": "e1-q32",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A multiplayer game company is often the target of large distributed denial-of-service (DDoS) attacks. It wants 24/7 access to the AWS Shield Response Team and protection against scaling charges caused by attacks. Which service provides this?",
      "options": [
        "AWS Shield Standard, which is already enabled at no extra cost",
        "AWS Firewall Manager",
        "AWS Shield Advanced",
        "AWS Network Firewall"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS Shield Advanced is a paid service that adds enhanced DDoS detection, 24/7 access to the Shield Response Team and cost protection for scaling charges caused by DDoS attacks. Shield Standard is tempting because every customer already has it, but it gives automatic baseline protection only, without the response team or cost protection. Firewall Manager centrally manages firewall rules across accounts, and Network Firewall filters traffic at the VPC level."
    },
    {
      "id": "e1-q33",
      "domain": 2,
      "skill": "2.4.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A health insurer wants a service that continuously analyzes AWS CloudTrail events, VPC Flow Logs and DNS logs to detect threats such as cryptocurrency mining or contact with known malicious IP addresses. Which service should it turn on?",
      "options": [
        "Amazon GuardDuty",
        "Amazon Inspector",
        "AWS Config",
        "Amazon Macie"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon GuardDuty is a threat detection service that analyzes data sources such as CloudTrail events, VPC Flow Logs and DNS logs for signs of malicious activity. Amazon Inspector looks for software vulnerabilities rather than live threats. AWS Config tracks configuration changes, and Macie discovers sensitive data in S3."
    },
    {
      "id": "e1-q34",
      "domain": 2,
      "skill": "2.4.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "The security team at an online course provider wants automated scanning of its EC2 instances and container images for known software vulnerabilities. It also wants one place that gathers findings from several AWS security services and checks the accounts against best-practice standards. Which services should it use? (Choose two.)",
      "options": [
        "Amazon Detective",
        "Amazon Inspector",
        "AWS Security Hub",
        "AWS Shield Advanced",
        "AWS Artifact"
      ],
      "answer": [
        1,
        2
      ],
      "explanation": "Amazon Inspector automatically scans EC2 instances, container images and Lambda functions for known software vulnerabilities (CVEs) and unintended network exposure. AWS Security Hub collects findings from services such as GuardDuty, Inspector and Macie in one view and runs checks against security standards. Detective investigates the root cause of findings, Shield Advanced protects against DDoS attacks, and Artifact provides compliance reports."
    },
    {
      "id": "e1-q35",
      "domain": 2,
      "skill": "2.4.2",
      "type": "single",
      "difficulty": "hard",
      "question": "Amazon GuardDuty flags unusual API calls from an IAM role in a cruise booking company's account. An analyst now wants to investigate the root cause by viewing related activity over time across users, roles and IP addresses. Which service is designed for this investigation?",
      "options": [
        "Amazon GuardDuty, by running the same detection again",
        "AWS Trusted Advisor security checks",
        "Amazon Inspector",
        "Amazon Detective"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon Detective automatically builds linked, visual views of log data so analysts can investigate the scope and root cause of findings from services such as GuardDuty. GuardDuty is tempting because it raised the alert, but its job is detection, not deep investigation. Trusted Advisor checks for best-practice gaps, and Inspector scans for vulnerabilities."
    },
    {
      "id": "e1-q36",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A game studio called Lanternfish Games wants its build engineers to run a few AWS CLI commands from a browser without installing anything or storing access keys on their laptops. Which option fits this need?",
      "options": [
        "AWS CloudShell",
        "AWS Cloud9 desktop agent",
        "AWS CloudFormation",
        "Amazon WorkSpaces"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS CloudShell is a browser-based shell launched from the Management Console; it comes with the AWS CLI preinstalled and uses the credentials of the signed-in console user, so no local install or stored keys are needed. CloudFormation provisions infrastructure from templates rather than giving you a shell, and WorkSpaces is a full virtual desktop, which is far more than the engineers need."
    },
    {
      "id": "e1-q37",
      "domain": 3,
      "skill": "3.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "An online tutoring company, BrightDesk, creates the same network, database and server setup by hand every time it opens a new country site, and each copy ends up slightly different. Which TWO AWS services let the team define this setup as code and deploy identical copies repeatedly? (Choose two.)",
      "options": [
        "AWS Systems Manager Session Manager",
        "AWS Management Console",
        "AWS CloudFormation",
        "AWS Trusted Advisor",
        "AWS Cloud Development Kit (AWS CDK)"
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "CloudFormation and the AWS CDK are infrastructure as code tools: CloudFormation uses JSON or YAML templates, and the CDK lets developers write the same definitions in familiar programming languages, which then synthesize to CloudFormation. The Management Console is ideal for one-time, manual work, but repeated clicking is exactly what causes the drift BrightDesk sees. Session Manager gives shell access to instances and Trusted Advisor gives recommendations; neither defines infrastructure."
    },
    {
      "id": "e1-q38",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A hospital group stores patient records and must keep them inside its own country under local health law. What should be its FIRST consideration when selecting where to deploy its workloads on AWS?",
      "options": [
        "The AWS Region with the lowest price for Amazon EC2",
        "An AWS Region located inside the country, to meet data residency rules",
        "The edge location nearest to the hospital headquarters",
        "The Region that offers the newest instance families"
      ],
      "answer": [
        1
      ],
      "explanation": "Compliance and data residency requirements come first when choosing a Region; data stored in a Region stays there unless you move it, so picking a Region inside the country satisfies the law. Price, latency and service availability matter too, but a cheaper Region is no use if it breaks the law. Edge locations cache content for delivery and are not where you choose to store the primary records."
    },
    {
      "id": "e1-q39",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A mobile game company, Pixel Harbor, runs a multiplayer game whose players in one metropolitan area need single-digit millisecond latency to game servers, and the nearest AWS Region is several hundred kilometres away. The players connect over home broadband, not 5G. Which AWS infrastructure option BEST meets this need?",
      "options": [
        "AWS Wavelength Zones",
        "Additional Availability Zones in the nearest Region",
        "AWS Local Zones",
        "Amazon CloudFront edge locations"
      ],
      "answer": [
        2
      ],
      "explanation": "Local Zones place compute, storage and other services close to large population centres, giving single-digit millisecond latency to end users in that metro area for workloads such as real-time gaming. Wavelength Zones are also low-latency, but they are embedded in telecom providers' 5G networks, so they suit mobile 5G users rather than home broadband players. Extra Availability Zones stay in the distant Region, and CloudFront edge locations cache content rather than running game servers."
    },
    {
      "id": "e1-q40",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A small travel blog run by two people needs a simple virtual server with a predictable monthly price, a bundled IP address and an easy setup screen. Which AWS service is the SIMPLEST fit?",
      "options": [
        "Amazon EKS",
        "AWS Batch",
        "Amazon EC2 Dedicated Hosts",
        "Amazon Lightsail"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon Lightsail is designed for simple workloads such as small websites and blogs; it bundles a virtual server, storage, data transfer and a static IP at a predictable monthly price with a simple console. Amazon EKS runs Kubernetes clusters, which is far more complex than a blog needs. AWS Batch is for batch computing jobs, and Dedicated Hosts are physical servers for licensing or compliance needs."
    },
    {
      "id": "e1-q41",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An online retailer, Tidewater Goods, wants to run containerized microservices but does not want to choose, patch or scale the underlying servers for its containers. Which AWS option meets this requirement?",
      "options": [
        "Amazon ECS on EC2 instances that the team manages",
        "Amazon ECS with AWS Fargate",
        "Amazon EC2 with an Auto Scaling group",
        "Amazon Elastic Container Registry (Amazon ECR) on its own"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS Fargate is a serverless compute engine for containers that works with Amazon ECS and Amazon EKS, so the team defines CPU and memory per task and AWS manages the servers. Running ECS on EC2 instances still leaves the team responsible for the instances, which is the tempting but wrong choice. Amazon ECR only stores container images; it does not run them."
    },
    {
      "id": "e1-q42",
      "domain": 3,
      "skill": "3.3.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A university exam portal sees almost no traffic for most of the term, then very heavy traffic during exam week. The web tier runs on Amazon EC2. Which TWO services together let the portal spread requests across instances and add or remove instances automatically as demand changes? (Choose two.)",
      "options": [
        "Amazon EC2 Auto Scaling",
        "Amazon Route 53 Resolver",
        "AWS Elastic Load Balancing",
        "AWS Compute Optimizer",
        "Amazon EC2 Dedicated Instances"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Elastic Load Balancing distributes incoming requests across healthy instances, and EC2 Auto Scaling adds instances when demand rises and removes them when it falls, so together they deliver elasticity and availability. Compute Optimizer recommends better instance sizes but does not scale anything in real time. Route 53 Resolver handles DNS resolution inside VPCs, and Dedicated Instances only control hardware tenancy."
    },
    {
      "id": "e1-q43",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A health-tech startup, CareLoop, wants a function to run each time a patient uploads a lab-result image, with no servers to manage and billing only for the time the code actually runs. Which service should it use?",
      "options": [
        "AWS Lambda",
        "Amazon EC2 On-Demand Instances",
        "AWS Elastic Beanstalk",
        "Amazon Lightsail containers"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS Lambda runs code in response to events such as an object upload to Amazon S3, scales automatically and charges per request and execution duration, so there is no cost when nothing runs. EC2 instances bill while they are running, even when idle. Elastic Beanstalk simplifies deployment of applications but still runs EC2 instances underneath, so the startup would pay for idle capacity."
    },
    {
      "id": "e1-q44",
      "domain": 3,
      "skill": "3.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A mobile game, Starfall Arena, must store player profiles and game state for millions of players with consistent single-digit millisecond responses at any scale. The data is accessed by player ID and does not need complex joins. Which database is the BEST fit?",
      "options": [
        "Amazon RDS for MySQL",
        "Amazon Redshift",
        "Amazon Neptune",
        "Amazon DynamoDB"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon DynamoDB is a serverless key-value and document NoSQL database that delivers single-digit millisecond performance at virtually any scale, which suits lookups by player ID. RDS for MySQL is relational and would work, but it is designed for joins and transactions and does not scale out as seamlessly for this access pattern. Redshift is a data warehouse for analytics, and Neptune is a graph database for relationship-heavy queries."
    },
    {
      "id": "e1-q45",
      "domain": 3,
      "skill": "3.4.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A regional pharmacy chain runs an on-premises Oracle database and wants to move to Amazon Aurora PostgreSQL with minimal downtime. Which TWO AWS tools help with this move? (Choose two.)",
      "options": [
        "AWS Schema Conversion Tool (AWS SCT)",
        "AWS DataSync",
        "AWS Database Migration Service (AWS DMS)",
        "AWS Application Migration Service",
        "AWS Storage Gateway"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Moving from Oracle to PostgreSQL is a heterogeneous migration: AWS SCT converts the schema and code objects to the target engine, and AWS DMS moves the data while the source stays online, keeping downtime low. DataSync copies files and objects, not database transactions. Application Migration Service rehosts whole servers, which would keep Oracle rather than move to Aurora."
    },
    {
      "id": "e1-q46",
      "domain": 3,
      "skill": "3.5.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An online bookstore wants to serve product images and videos faster to shoppers around the world by caching them close to the viewers. Which AWS service should it use?",
      "options": [
        "AWS Direct Connect",
        "Amazon CloudFront",
        "Amazon VPC peering",
        "AWS Site-to-Site VPN"
      ],
      "answer": [
        1
      ],
      "explanation": "Amazon CloudFront is a content delivery network that caches content at edge locations around the world, so shoppers receive images and videos from a nearby location with lower latency. Direct Connect and Site-to-Site VPN connect an on-premises network to AWS; they do not speed up delivery to public users. VPC peering connects two VPCs privately."
    },
    {
      "id": "e1-q47",
      "domain": 3,
      "skill": "3.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A travel booking company runs its booking database on Amazon EC2 instances in a private subnet. The instances must download operating system updates from the internet, but nothing on the internet should be able to start a connection to them. What should the company add?",
      "options": [
        "An internet gateway attached directly to the private subnet's instances",
        "An AWS Client VPN endpoint",
        "A NAT gateway in a public subnet, with a route from the private subnet",
        "An AWS Transit Gateway"
      ],
      "answer": [
        2
      ],
      "explanation": "A NAT gateway placed in a public subnet lets instances in a private subnet start outbound connections to the internet while blocking connections started from the internet. Routing the private subnet straight to an internet gateway would make it a public subnet, defeating the purpose. Client VPN gives remote users access into the VPC, and Transit Gateway connects many VPCs and networks together."
    },
    {
      "id": "e1-q48",
      "domain": 3,
      "skill": "3.5.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A hospital network, Meridian Health, needs a private, consistent-bandwidth link from its data centre to AWS for daily imaging transfers, and also wants an encrypted backup path over the internet in case that link fails. Which TWO services should it use? (Choose two.)",
      "options": [
        "AWS Direct Connect",
        "Amazon CloudFront",
        "AWS Global Accelerator",
        "AWS Site-to-Site VPN",
        "AWS Client VPN"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "AWS Direct Connect provides a dedicated private connection with more consistent network performance than the internet, and an AWS Site-to-Site VPN over the internet is a common, encrypted backup path for it. Client VPN is for individual remote users, not for linking a whole data centre. Global Accelerator and CloudFront improve performance for public users and do not connect a private data centre network."
    },
    {
      "id": "e1-q49",
      "domain": 3,
      "skill": "3.6.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An e-learning company stores lecture videos in Amazon S3. Some videos are watched constantly while others go untouched for months, and the access pattern is hard to predict. The company wants storage costs to adjust automatically without retrieval fees or extra work. Which storage class fits BEST?",
      "options": [
        "S3 Standard-Infrequent Access",
        "S3 Glacier Deep Archive",
        "S3 One Zone-Infrequent Access",
        "S3 Intelligent-Tiering"
      ],
      "answer": [
        3
      ],
      "explanation": "S3 Intelligent-Tiering monitors access and automatically moves objects between access tiers, with no retrieval fees, which suits unknown or changing access patterns. Standard-IA charges retrieval fees, so it becomes expensive for the popular videos. Glacier Deep Archive is for long-term archives with retrieval times of hours, and One Zone-IA stores data in a single Availability Zone with retrieval fees."
    },
    {
      "id": "e1-q50",
      "domain": 3,
      "skill": "3.6.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A retail analytics team needs a shared file system that dozens of Linux-based Amazon EC2 instances can mount at the same time, and it should grow and shrink automatically as files are added or removed. Which service fits?",
      "options": [
        "Amazon Elastic File System (Amazon EFS)",
        "Amazon Elastic Block Store (Amazon EBS)",
        "EC2 instance store",
        "Amazon S3 Glacier Flexible Retrieval"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon EFS is a fully managed, elastic file system using NFS that many Linux instances can mount at once, and it scales automatically. An EBS volume is block storage normally attached to one instance in one Availability Zone, so it is the tempting but wrong answer here. Instance store is temporary storage tied to a single host, and Glacier is an archive storage class, not a mountable file system."
    },
    {
      "id": "e1-q51",
      "domain": 3,
      "skill": "3.6.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A school district keeps its file servers on premises but wants its backups to land in AWS, and it wants one place to set backup schedules and retention for its Amazon EBS volumes and Amazon RDS databases. Which TWO services meet these needs? (Choose two.)",
      "options": [
        "Amazon FSx for Lustre",
        "AWS Storage Gateway",
        "Amazon EBS Multi-Attach",
        "AWS Backup",
        "AWS Snowball Edge"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "AWS Storage Gateway is a hybrid storage service that lets on-premises applications store files and backups in AWS storage, and AWS Backup centrally manages backup schedules and retention across services such as EBS and RDS. Snowball Edge is a physical device for one-off bulk transfers or edge computing, not ongoing backups. FSx for Lustre is a high-performance file system for compute-heavy workloads, and Multi-Attach lets one volume attach to several instances."
    },
    {
      "id": "e1-q52",
      "domain": 3,
      "skill": "3.7.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A hotel chain wants guests to book rooms by talking to a chatbot on its website and by phone, using natural conversation with intents such as \"book a room\" and \"change my dates\". Which AWS service is designed to build this conversational interface?",
      "options": [
        "Amazon Polly",
        "Amazon Lex",
        "Amazon Comprehend",
        "Amazon Kendra"
      ],
      "answer": [
        1
      ],
      "explanation": "Amazon Lex builds conversational interfaces using voice and text, with intents and slots such as dates and room types, and it can connect to Amazon Connect for phone calls. Amazon Polly turns text into speech but does not understand what the guest wants. Comprehend extracts meaning from text such as sentiment, and Kendra is an intelligent search service."
    },
    {
      "id": "e1-q53",
      "domain": 3,
      "skill": "3.7.1",
      "type": "single",
      "difficulty": "hard",
      "question": "An online fashion retailer, Velvet Loom, wants to add a generative AI feature that writes product descriptions. It wants to choose from several foundation models through one API and does not want to train models or manage any infrastructure. Which AWS service is the BEST fit?",
      "options": [
        "Amazon SageMaker AI",
        "Amazon Personalize",
        "Amazon Bedrock",
        "Amazon Rekognition"
      ],
      "answer": [
        2
      ],
      "explanation": "Amazon Bedrock is a fully managed service that offers foundation models from several AI companies through a single API, so the retailer can generate text without managing infrastructure or training a model. SageMaker AI is tempting because it supports generative AI too, but it is aimed at building, training and deploying your own models and involves more ML work. Personalize produces recommendations, and Rekognition analyses images and video."
    },
    {
      "id": "e1-q54",
      "domain": 3,
      "skill": "3.7.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A travel agency stores years of booking logs as files in Amazon S3. Analysts want to run ad hoc SQL queries directly on those files, without loading them into a database or managing servers, and pay only for the data scanned. Which service should they use?",
      "options": [
        "Amazon Athena",
        "Amazon Redshift provisioned clusters",
        "Amazon EMR",
        "Amazon RDS for PostgreSQL"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon Athena is a serverless, interactive query service that runs standard SQL directly against data in Amazon S3, and it charges based on the data each query scans. Redshift is a data warehouse that is powerful but involves loading or managing a cluster, and EMR runs big data frameworks such as Spark on clusters. RDS would require loading the logs into a relational database first."
    },
    {
      "id": "e1-q55",
      "domain": 3,
      "skill": "3.7.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "A gaming company, Nova Quest, wants to capture millions of in-game events per minute in real time and then show executives interactive dashboards of player behaviour. Which TWO services address these two needs? (Choose two.)",
      "options": [
        "AWS Glue Data Catalog",
        "Amazon Kinesis Data Streams",
        "Amazon Textract",
        "AWS Lake Formation",
        "Amazon QuickSight"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Amazon Kinesis Data Streams ingests large volumes of streaming data in real time, such as game events, and Amazon QuickSight is the business intelligence service for building interactive dashboards. The Glue Data Catalog stores metadata about datasets and Lake Formation governs access to a data lake; both are useful, but neither captures streams nor draws dashboards. Textract extracts text from documents."
    },
    {
      "id": "e1-q56",
      "domain": 3,
      "skill": "3.8.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An online store's order service must hand orders to a separate warehouse service. During flash sales the warehouse service falls behind, and orders must not be lost while it catches up. Which service decouples the two services in this way?",
      "options": [
        "Amazon Simple Notification Service (Amazon SNS)",
        "Amazon Simple Email Service (Amazon SES)",
        "AWS AppSync",
        "Amazon Simple Queue Service (Amazon SQS)"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon SQS is a message queue: the order service places messages in the queue and the warehouse service pulls them at its own pace, so nothing is lost during spikes. Amazon SNS pushes messages to subscribers immediately in a publish-subscribe pattern and does not hold work for a slow consumer in the same way, making it the most tempting wrong answer. SES sends email, and AppSync builds GraphQL APIs."
    },
    {
      "id": "e1-q57",
      "domain": 3,
      "skill": "3.8.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A healthcare software company has 40 AWS accounts and wants to apply a rule centrally so that no account can use AWS Regions outside two approved Regions. Which service provides this control?",
      "options": [
        "AWS Organizations with service control policies (SCPs)",
        "AWS Trusted Advisor",
        "Amazon CloudWatch alarms",
        "AWS Systems Manager Patch Manager"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS Organizations manages many accounts centrally, and service control policies set the maximum permissions for accounts, so an SCP can deny actions outside approved Regions across all of them. Trusted Advisor gives best-practice recommendations but cannot block actions. CloudWatch alarms notify you about metrics after the fact, and Patch Manager automates operating system patching."
    },
    {
      "id": "e1-q58",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A university research lab runs image-processing jobs that can be stopped and restarted at any time without harm, and it wants the lowest possible compute price. Which Amazon EC2 purchasing option fits BEST?",
      "options": [
        "On-Demand Instances",
        "Spot Instances",
        "Dedicated Hosts",
        "On-Demand Capacity Reservations"
      ],
      "answer": [
        1
      ],
      "explanation": "Spot Instances use spare EC2 capacity at large discounts compared with On-Demand prices, and AWS can reclaim them with a two-minute warning, which is acceptable for interruptible jobs. On-Demand Instances are flexible but cost more. Dedicated Hosts and Capacity Reservations add cost to guarantee hardware or capacity, which the lab does not need."
    },
    {
      "id": "e1-q59",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A retail company runs a steady base load on Amazon EC2 and AWS Lambda and expects to change instance families and Regions over the next three years. It wants a discount in exchange for a usage commitment. Which option gives the most flexibility?",
      "options": [
        "Standard Reserved Instances",
        "EC2 Instance Savings Plans",
        "Compute Savings Plans",
        "Spot Instances"
      ],
      "answer": [
        2
      ],
      "explanation": "Compute Savings Plans apply to EC2 usage across instance families, sizes and Regions, and also to AWS Fargate and AWS Lambda, in exchange for a committed hourly spend over one or three years. EC2 Instance Savings Plans give a larger discount but are locked to one instance family in one Region. Standard Reserved Instances are tied to specific instance attributes, and Spot Instances are not a commitment-based discount."
    },
    {
      "id": "e1-q60",
      "domain": 4,
      "skill": "4.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A game company, Hollow Pine Studios, is reviewing its data transfer charges. Which TWO statements about AWS data transfer pricing are generally true? (Choose two.)",
      "options": [
        "Data transferred into AWS from the internet is generally free",
        "Data transferred out of AWS to the internet is generally charged",
        "All data transfer between AWS Regions is free",
        "Data transfer is billed only for Amazon S3, not other services",
        "Data transfer out is free for accounts on the Business Support plan"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "As a general rule, inbound data transfer from the internet is free and outbound data transfer to the internet is charged per GB, which is why architects often use caching such as CloudFront to manage egress costs. Transfer between Regions is usually charged, so assuming it is free is a common mistake. Data transfer charges apply to many services, and Support plans do not change them."
    },
    {
      "id": "e1-q61",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "The finance lead at a chain of tutoring centres wants an email alert when the forecasted monthly AWS spend goes above a set amount. Which service should be configured?",
      "options": [
        "AWS Cost Explorer",
        "AWS Pricing Calculator",
        "AWS Budgets",
        "AWS Cost and Usage Report"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS Budgets lets you set cost or usage thresholds and sends alerts when actual or forecasted spend exceeds them; it can also trigger actions. Cost Explorer visualises and forecasts costs but is mainly for analysis rather than threshold alerts. The Pricing Calculator estimates costs before you build, and the Cost and Usage Report is a detailed data export."
    },
    {
      "id": "e1-q62",
      "domain": 4,
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A travel group has separate AWS accounts for its airline, hotel and tour businesses. It wants one combined bill with shared volume discounts, and it wants to see costs by project across all accounts. Which TWO actions achieve this? (Choose two.)",
      "options": [
        "Enable AWS Cost Anomaly Detection in each account",
        "Use AWS Organizations consolidated billing",
        "Buy On-Demand Capacity Reservations in each account",
        "Activate cost allocation tags and tag resources by project",
        "Create one IAM user per project in the management account"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "Consolidated billing in AWS Organizations combines usage from all member accounts into one bill so that volume pricing tiers are reached sooner, and activated cost allocation tags let Cost Explorer and billing reports break costs down by project. Cost Anomaly Detection is useful for spotting unusual spend but does not merge bills or group costs by project. Capacity Reservations and IAM users have nothing to do with cost reporting."
    },
    {
      "id": "e1-q63",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An e-commerce company runs business-critical production workloads on AWS. It wants 24/7 phone access to cloud support engineers and the full set of AWS Trusted Advisor checks, but it does not need a designated Technical Account Manager. Which is the lowest-cost AWS Support plan that meets these needs?",
      "options": [
        "Developer",
        "Enterprise On-Ramp",
        "Basic",
        "Business"
      ],
      "answer": [
        3
      ],
      "explanation": "The Business Support plan is the lowest tier with 24/7 phone, chat and email access to cloud support engineers and the full set of Trusted Advisor checks. Developer offers business-hours email support only, and Basic has no technical support cases. Enterprise On-Ramp adds a pool of Technical Account Managers and costs more, which the company does not need. AWS revises plans from time to time, so check the current Support plans page."
    },
    {
      "id": "e1-q64",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A hospital IT team wants to know whether a current AWS service event in its Region is affecting the specific resources in its account. Where should it look?",
      "options": [
        "AWS Health Dashboard, in the account's personalized view",
        "AWS Artifact",
        "AWS Marketplace",
        "AWS Pricing Calculator"
      ],
      "answer": [
        0
      ],
      "explanation": "The AWS Health Dashboard shows the general status of AWS services and, when you sign in, a personalized view of events that affect your own account's resources, along with guidance. AWS Artifact provides compliance reports and agreements, Marketplace sells third-party software, and the Pricing Calculator estimates costs; none reports service events."
    },
    {
      "id": "e1-q65",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A small online toy shop has no AWS Support plan beyond Basic. Its developer has a question about an S3 error message and wants answers from the AWS community and AWS experts. Which free resource fits BEST?",
      "options": [
        "AWS Professional Services",
        "AWS re:Post",
        "A Technical Account Manager",
        "AWS Concierge Support"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS re:Post is a free, community-driven question-and-answer site where AWS customers, partners and AWS experts answer technical questions. AWS Professional Services is a paid consulting engagement, and a Technical Account Manager and Concierge Support come with higher-tier support plans, not Basic."
    }
  ]
});
