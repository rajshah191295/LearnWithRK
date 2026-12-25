/* People, companies and figures in scenarios are fictional examples. All explanations and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.exams.push({
  "id": "exam2",
  "title": "Practice Exam 2",
  "durationMinutes": 90,
  "description": "65 questions in 90 minutes, mixed like the real exam: about 16 Cloud Concepts (24%), 19 Security and Compliance (30%), 22 Cloud Technology and Services (34%) and 8 Billing, Pricing, and Support (12%).",
  "questions": [
    {
      "id": "e2-q01",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A regional insurer's claims portal is quiet most of the year, but traffic jumps tenfold for a few days after every major storm. The insurer wants capacity that grows during the surge and shrinks again afterwards without manual purchasing. Which benefit of the AWS Cloud does this describe?",
      "options": [
        "Economies of scale",
        "Elasticity",
        "Global reach",
        "Fault tolerance"
      ],
      "answer": [
        1
      ],
      "explanation": "Elasticity is the ability to add and remove resources automatically as demand rises and falls, so the insurer pays for storm-surge capacity only while it is needed. Economies of scale explains why AWS prices are low, not how capacity follows demand. Fault tolerance is about continuing to run when components fail, which is a different goal."
    },
    {
      "id": "e2-q02",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A public broadcaster has won the rights to stream an international sporting event in five weeks. It needs servers close to viewers on three continents where it has no facilities today. Which benefit of the AWS Cloud BEST matches this need?",
      "options": [
        "Stop guessing capacity",
        "Benefit from economies of scale",
        "Trade fixed expense for variable expense",
        "Go global in minutes"
      ],
      "answer": [
        3
      ],
      "explanation": "Go global in minutes means a company can deploy into existing AWS Regions around the world in a short time instead of building or leasing data centres abroad. Trading fixed for variable expense is also true of the move, but it describes how the broadcaster pays, not how it reaches viewers on other continents within weeks."
    },
    {
      "id": "e2-q03",
      "domain": 1,
      "skill": "1.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A wildlife charity runs a fundraising website that is busy for one month each year. In the past it bought servers sized for that peak, and they sat almost idle for the other eleven months. Which two benefits of the AWS Cloud address this problem? (Choose two.)",
      "options": [
        "Physical access to AWS data centres for its own hardware",
        "Paying only for the resources used while the campaign runs",
        "A fixed annual price regardless of how much is used",
        "No responsibility for securing its own website",
        "No more guessing capacity, because resources follow real demand"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "With pay-as-you-go pricing the charity pays for peak capacity only during the campaign month, and because capacity can be scaled to actual demand it no longer has to guess and over-buy. AWS does not offer customers physical access to its data centres, and pricing is usage-based rather than a fixed annual fee. Under the shared responsibility model the charity still secures its own website."
    },
    {
      "id": "e2-q04",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "The architecture team at a machine-tools manufacturer wants a free AWS service that walks it through questions about each workload, compares the answers with AWS best practices across the six pillars, and tracks the resulting improvement plan. Which service should it use?",
      "options": [
        "AWS Well-Architected Tool",
        "AWS Trusted Advisor",
        "AWS Config",
        "AWS Artifact"
      ],
      "answer": [
        0
      ],
      "explanation": "The AWS Well-Architected Tool reviews a workload against the six pillars of the Well-Architected Framework through guided questions and records an improvement plan. Trusted Advisor is tempting because it also gives best-practice recommendations, but it runs automated checks on account resources rather than a question-based review of a workload's design."
    },
    {
      "id": "e2-q05",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A parcel delivery company has set a goal to reduce the energy and hardware footprint of its route-planning workloads. Its plan includes choosing more efficient instance types, scheduling batch jobs to avoid idle resources and deleting data it no longer needs. Which pillar of the AWS Well-Architected Framework does this goal fall under?",
      "options": [
        "Cost optimization",
        "Performance efficiency",
        "Sustainability",
        "Operational excellence"
      ],
      "answer": [
        2
      ],
      "explanation": "The sustainability pillar focuses on minimising the environmental impact of workloads, for example by maximising utilisation and removing unneeded data. These steps often save money too, which makes cost optimization tempting, but the stated goal here is reducing energy and hardware footprint rather than reducing spend."
    },
    {
      "id": "e2-q06",
      "domain": 1,
      "skill": "1.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A bank's payments team is reviewing its design against the Reliability pillar of the AWS Well-Architected Framework. Which two items are design principles of the Reliability pillar? (Choose two.)",
      "options": [
        "Automatically recover from failure",
        "Apply security at all layers",
        "Stop guessing capacity",
        "Analyze and attribute expenditure",
        "Use serverless architectures"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Automatically recovering from failure and stopping guessing capacity are both Reliability design principles: monitor for failures and recover, and scale to meet demand instead of fixing capacity in advance. Applying security at all layers belongs to the Security pillar, analysing and attributing expenditure belongs to Cost Optimization, and using serverless architectures is a Performance Efficiency principle."
    },
    {
      "id": "e2-q07",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "During a cloud migration at a mid-sized insurer, claims adjusters worry that their roles will disappear, and managers are unsure which new skills their teams need. Leadership wants a plan for training, role redesign and change communication. Which perspective of the AWS Cloud Adoption Framework (AWS CAF) addresses this?",
      "options": [
        "Governance perspective",
        "People perspective",
        "Operations perspective",
        "Platform perspective"
      ],
      "answer": [
        1
      ],
      "explanation": "The People perspective covers culture, organisational change, workforce skills and transformation leadership, which is exactly what the insurer needs. The Governance perspective is tempting because it involves planning, but it focuses on programme management, risk and cloud financial management rather than people and skills."
    },
    {
      "id": "e2-q08",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A national tax agency has started a multi-year cloud programme. Its steering committee wants to prioritise initiatives across departments, track cloud spending against expected benefits and manage programme risks. Which perspective of the AWS Cloud Adoption Framework (AWS CAF) gives guidance for these capabilities?",
      "options": [
        "Business perspective",
        "Security perspective",
        "Operations perspective",
        "Governance perspective"
      ],
      "answer": [
        3
      ],
      "explanation": "The Governance perspective includes programme and project management, benefits management, risk management and cloud financial management, so it fits a steering committee that orchestrates initiatives and tracks spend. The Business perspective is the tempting answer, but it is about making sure cloud investments support business outcomes and strategy, not about running the programme and controlling its risks and costs."
    },
    {
      "id": "e2-q09",
      "domain": 1,
      "skill": "1.3.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "The board of a non-profit organisation asks which business outcomes the AWS Cloud Adoption Framework (AWS CAF) says cloud adoption can help deliver. Which two should the IT director mention? (Choose two.)",
      "options": [
        "Removing all security responsibility from the organisation",
        "Guaranteed zero downtime for every application",
        "Reduced business risk",
        "No further need for any in-house IT staff",
        "Improved environmental, social and governance (ESG) performance"
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "AWS CAF names four business outcomes: reduced business risk, improved ESG performance, increased revenue and increased operational efficiency. Security remains a shared responsibility, no provider guarantees zero downtime, and cloud adoption changes the skills an organisation needs rather than removing the need for IT staff."
    },
    {
      "id": "e2-q10",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "While planning its migration, a media company discovers an old in-house video transcoding application that no team has used for two years. Its functions are already covered by other tools. Which migration strategy should the company apply to this application?",
      "options": [
        "Retire",
        "Retain",
        "Relocate",
        "Repurchase"
      ],
      "answer": [
        0
      ],
      "explanation": "Retire means switching off applications that are no longer useful, which removes their cost and risk instead of migrating them. Retain is tempting, but it means keeping an application where it is for now, usually because it is still needed but not ready to move."
    },
    {
      "id": "e2-q11",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A furniture manufacturer is moving its production-planning system to AWS. It will keep the application code largely as it is, but move the self-managed database from its own servers to Amazon RDS so that AWS handles backups and engine patching. Which migration strategy is this?",
      "options": [
        "Rehost",
        "Refactor",
        "Replatform",
        "Relocate"
      ],
      "answer": [
        2
      ],
      "explanation": "Replatform, sometimes called lift, tinker and shift, makes a few cloud optimisations such as moving to a managed database without changing the core architecture. Rehost would move the servers as they are, with the database still self-managed. Refactor would mean re-architecting the application, which the manufacturer is not doing."
    },
    {
      "id": "e2-q12",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A savings bank wants to move its customer database from an on-premises database server to Amazon Aurora. The source database must stay online and keep accepting changes during the move so that downtime is kept to a minimum. Which AWS service should it use?",
      "options": [
        "AWS DataSync",
        "AWS Database Migration Service (AWS DMS)",
        "AWS Application Migration Service",
        "AWS Backup"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS DMS migrates databases to AWS while the source stays fully operational, and it can replicate ongoing changes until cut-over, which keeps downtime low. AWS DataSync copies files and objects between storage systems, not live database changes. AWS Application Migration Service rehosts whole servers rather than moving data into a different database engine."
    },
    {
      "id": "e2-q13",
      "domain": 1,
      "skill": "1.3.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "An auto-parts manufacturer has two migration needs. First, it wants to move 60 running application servers to Amazon EC2 with as little change as possible. Second, it wants to copy 80 TB of engineering files from an on-premises file server to Amazon EFS over its network connection. Which two AWS services meet these needs? (Choose two.)",
      "options": [
        "AWS Application Migration Service",
        "AWS Database Migration Service",
        "AWS Config",
        "AWS DataSync",
        "AWS Artifact"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "AWS Application Migration Service replicates running servers to AWS for a rehost migration with minimal change. AWS DataSync transfers large amounts of file data online between on-premises storage and AWS storage services such as Amazon EFS and Amazon S3. AWS DMS is the tempting distractor, but it migrates databases, not servers or file shares."
    },
    {
      "id": "e2-q14",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A small community foundation currently buys its own servers every five years. It plans to move its systems to AWS. How will the way it pays for IT infrastructure change?",
      "options": [
        "From variable expense to upfront capital expense",
        "From usage-based pricing to a fixed monthly fee",
        "Costs stay identical; only the server location changes",
        "From upfront capital expense to variable expense based on usage"
      ],
      "answer": [
        3
      ],
      "explanation": "Moving to AWS replaces large upfront hardware purchases (capital expense) with pay-as-you-go charges that vary with use (variable or operating expense). The first option reverses the change. AWS pricing is usage-based rather than a fixed monthly fee, and the cost structure clearly changes, not just the location."
    },
    {
      "id": "e2-q15",
      "domain": 1,
      "skill": "1.4.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "The finance team of a regional bank is building a total cost of ownership (TCO) comparison between its on-premises data centre and AWS. The first draft includes only server purchase prices. Which two on-premises costs should be added to make the comparison fair? (Choose two.)",
      "options": [
        "Charges for data transfer into AWS after the migration",
        "Power, cooling and floor space for the data centre",
        "Staff time spent on hardware maintenance and refresh",
        "AWS Support plan fees for the on-premises servers",
        "Reserved Instance discounts applied to on-premises hardware"
      ],
      "answer": [
        1,
        2
      ],
      "explanation": "A fair TCO comparison includes the hidden costs of running servers yourself, such as facilities (power, cooling, space) and the staff time needed to maintain and refresh hardware. Data transfer into AWS is generally free and is not an on-premises cost. AWS Support plans and Reserved Instances apply to AWS usage, not to on-premises hardware."
    },
    {
      "id": "e2-q16",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A food-packaging manufacturer already owns database software licences that its vendor allows it to use in the cloud. It wants to avoid paying for those licences a second time when it moves to Amazon EC2. Which licensing approach should it choose?",
      "options": [
        "Bring your own license (BYOL)",
        "License-included Amazon EC2 instances",
        "Amazon EC2 Spot Instances",
        "A new AWS Marketplace subscription"
      ],
      "answer": [
        0
      ],
      "explanation": "Bring your own license (BYOL) lets a customer reuse eligible licences it already owns on AWS, so it pays only for the infrastructure. License-included instances are the tempting choice for simplicity, but their price already includes the software licence, so the manufacturer would effectively pay for the licence twice. Spot Instances are a pricing model for compute, not a licensing option."
    },
    {
      "id": "e2-q17",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A life insurance company runs its policy administration application on Amazon EC2 instances. Under the AWS shared responsibility model, who is responsible for installing security patches on the guest operating system of those instances?",
      "options": [
        "AWS, because the instances run on AWS hardware",
        "AWS Support, as part of the Basic Support plan",
        "The insurance company, as the customer",
        "AWS Trusted Advisor, which patches automatically"
      ],
      "answer": [
        2
      ],
      "explanation": "Amazon EC2 is infrastructure as a service, so the customer is responsible for the guest operating system, including patches, as well as applications and data. AWS is responsible for the physical hardware and the virtualisation layer beneath the instance, which is why the first option is tempting but wrong."
    },
    {
      "id": "e2-q18",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A freight forwarder moves its shipment-tracking database from MySQL installed on Amazon EC2 to Amazon RDS for MySQL. Which responsibility moves from the company to AWS as a result?",
      "options": [
        "Patching the database engine and its operating system",
        "Creating database users and granting permissions",
        "Classifying which tables hold sensitive data",
        "Configuring security group rules for the database"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon RDS is a managed service, so AWS takes over tasks such as patching the database engine and underlying operating system and running the host. The customer still manages database users and permissions, decides how its data is classified and protected, and configures network access such as security groups."
    },
    {
      "id": "e2-q19",
      "domain": 2,
      "skill": "2.1.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A digital magazine publisher builds its image-processing pipeline with AWS Lambda functions that read and write objects in Amazon S3. Which two security tasks remain the publisher's responsibility? (Choose two.)",
      "options": [
        "Patching the operating system that runs the functions",
        "Physical security of the data centre facilities",
        "Capacity management of the servers that run Lambda",
        "The IAM permissions given to each function",
        "Who can access the S3 buckets and the data stored in them"
      ],
      "answer": [
        3,
        4
      ],
      "explanation": "Even with serverless services the customer controls access: the IAM permissions granted to functions and the access settings and contents of its S3 buckets. AWS manages the operating system, the underlying server capacity and the physical facilities for Lambda, which is why patching the OS is a tempting but wrong choice here."
    },
    {
      "id": "e2-q20",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "External auditors at a commercial bank ask for AWS's own SOC reports so they can assess the controls in the data centres that host the bank's workloads. Where can the bank download these reports on demand?",
      "options": [
        "AWS Audit Manager",
        "AWS Config",
        "Amazon Inspector",
        "AWS Artifact"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Artifact is the self-service portal for AWS compliance reports, such as SOC and ISO reports, and for agreements with AWS. AWS Audit Manager is tempting, but it collects evidence about the customer's own use of AWS to support the customer's audits rather than providing AWS's third-party reports."
    },
    {
      "id": "e2-q21",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A city council's cloud team notices that a security group protecting its permit-application servers was deleted last night. It needs to find out which identity made the change and when. Which AWS service provides this information?",
      "options": [
        "Amazon CloudWatch metrics",
        "AWS Config",
        "AWS CloudTrail",
        "AWS Trusted Advisor"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS CloudTrail records API calls made in an account, including who made the call, from where and when, so it can show which identity deleted the security group. AWS Config is tempting because it tracks configuration changes over time, but it focuses on what a resource looked like rather than which caller performed the action."
    },
    {
      "id": "e2-q22",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A chemicals manufacturer's internal policy says every Amazon S3 bucket must have versioning turned on. The security team wants to record resource configurations continuously and be told when any bucket does not meet this rule. Which AWS service should it use?",
      "options": [
        "AWS Config",
        "AWS CloudTrail",
        "Amazon Macie",
        "AWS Artifact"
      ],
      "answer": [
        0
      ],
      "explanation": "AWS Config records the configuration of resources over time and evaluates them against rules, flagging any resource that is non-compliant. CloudTrail records API activity but does not judge whether a resource's settings meet a policy. Macie looks for sensitive data inside S3, not bucket settings such as versioning."
    },
    {
      "id": "e2-q23",
      "domain": 2,
      "skill": "2.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A health insurer in a country with strict data-residency laws is preparing for a regulatory audit. It wants to collect evidence from its AWS accounts continuously and map it to the controls of a compliance framework, and it must keep customer data inside the country. Which two actions meet these requirements? (Choose two.)",
      "options": [
        "Use AWS Audit Manager to collect evidence against framework controls",
        "Use AWS Artifact to collect evidence from its own resources",
        "Use Amazon CloudFront to keep all data within the country",
        "Turn on AWS Shield Advanced for every account",
        "Store data in an AWS Region located in that country"
      ],
      "answer": [
        0,
        4
      ],
      "explanation": "AWS Audit Manager continuously collects evidence from the customer's AWS usage and maps it to controls in frameworks. Customer content stays in the AWS Region the customer chooses unless the customer moves it, so choosing an in-country Region supports data residency. AWS Artifact provides AWS's own compliance reports rather than evidence about the customer's resources, and CloudFront caches content at edge locations worldwide, which does not keep data in one country."
    },
    {
      "id": "e2-q24",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A children's charity stores donor spreadsheets in Amazon S3 and suspects some files contain personal information such as names and bank details. Which AWS service can automatically discover and report sensitive data in its S3 buckets?",
      "options": [
        "Amazon GuardDuty",
        "Amazon Macie",
        "Amazon Inspector",
        "AWS Shield"
      ],
      "answer": [
        1
      ],
      "explanation": "Amazon Macie uses machine learning and pattern matching to discover sensitive data, such as personal and financial information, in Amazon S3. GuardDuty is tempting because it is also a security service, but it detects threats from account and network activity rather than inspecting the contents of files."
    },
    {
      "id": "e2-q25",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A bank's regulator requires that its encryption keys be generated and stored in dedicated, single-tenant hardware security modules that only the bank controls. Which AWS service meets this requirement?",
      "options": [
        "AWS KMS with AWS managed keys",
        "AWS Secrets Manager",
        "AWS Certificate Manager",
        "AWS CloudHSM"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS CloudHSM provides dedicated hardware security modules in the AWS Cloud that are controlled by the customer. AWS KMS is the tempting answer because it also creates and protects keys, but it is a managed multi-tenant service, and with AWS managed keys AWS manages the keys on the customer's behalf."
    },
    {
      "id": "e2-q26",
      "domain": 2,
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A video streaming company wants to encrypt traffic between viewers and its website with TLS certificates that renew automatically. It also wants to stop storing database passwords in application code and rotate them on a schedule. Which two AWS services should it use? (Choose two.)",
      "options": [
        "Amazon Macie",
        "AWS Artifact",
        "AWS Certificate Manager (ACM)",
        "AWS Secrets Manager",
        "AWS IAM Identity Center"
      ],
      "answer": [
        2,
        3
      ],
      "explanation": "AWS Certificate Manager provisions and manages TLS certificates for encryption in transit and can renew the certificates it issues. AWS Secrets Manager stores credentials such as database passwords and can rotate them automatically. IAM Identity Center manages workforce sign-in rather than application secrets, and Macie discovers sensitive data in S3."
    },
    {
      "id": "e2-q27",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A logistics start-up has just created its first AWS account. What should it do to protect the root user?",
      "options": [
        "Create root user access keys for automation scripts",
        "Share the root credentials with the on-call team",
        "Enable MFA on the root user and use it only for tasks that require it",
        "Delete the root user once an administrator exists"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS recommends turning on multi-factor authentication for the root user, not creating root access keys, and using the root user only for the few tasks that require it. Day-to-day work should use other identities with limited permissions. The root user cannot simply be deleted from an account, and sharing its credentials removes accountability."
    },
    {
      "id": "e2-q28",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A public broadcaster set up a separate AWS account for a documentary project that has now ended. An administrator with full IAM permissions wants to perform one final task that can only be done by signing in as the root user. Which task is this?",
      "options": [
        "Create an IAM role for Amazon EC2",
        "Close the AWS account",
        "Launch an Amazon EC2 instance",
        "Attach a policy to an IAM group"
      ],
      "answer": [
        1
      ],
      "explanation": "Closing an AWS account is one of the tasks that requires the root user credentials. Creating roles, launching instances and attaching policies can all be done by IAM identities with the right permissions, which is why AWS advises against using the root user for everyday tasks."
    },
    {
      "id": "e2-q29",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An application running on Amazon EC2 at a textile manufacturer needs to read production reports from an Amazon S3 bucket. What is the MOST secure way to give the application this access?",
      "options": [
        "Save an IAM user's access keys in a file on the instance",
        "Put the root user's access keys in the application code",
        "Make the bucket public so no credentials are needed",
        "Attach an IAM role with S3 read permissions to the instance"
      ],
      "answer": [
        3
      ],
      "explanation": "An IAM role attached to the instance supplies temporary credentials that rotate automatically, and its policy can be limited to reading the one bucket. Long-term access keys stored on the instance can leak and must be rotated by hand, root keys should never be used by applications, and a public bucket exposes the data to everyone."
    },
    {
      "id": "e2-q30",
      "domain": 2,
      "skill": "2.3.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A state transport department has 30 AWS accounts and an existing corporate identity provider. Staff should sign in once with their existing credentials and receive only the permissions their job needs in each account. Which two actions should the department take? (Choose two.)",
      "options": [
        "Create an IAM user in every account for each employee",
        "Use AWS IAM Identity Center connected to the existing identity provider",
        "Give everyone AdministratorAccess to reduce access requests",
        "Assign permission sets that grant only what each job role needs",
        "Share each account's root credentials with team leads"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "IAM Identity Center provides single sign-on across many AWS accounts and can federate with an existing identity provider, and its permission sets let the department apply least privilege per job role. Creating IAM users in 30 accounts means many separate long-term credentials to manage, while AdministratorAccess for everyone and shared root credentials break least privilege."
    },
    {
      "id": "e2-q31",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A car insurer's security team identifies an IP address range that is sending malicious traffic. It wants to block that range from reaching every instance in a particular subnet. What should the team do?",
      "options": [
        "Add a deny rule to the subnet's network ACL",
        "Add a deny rule to the instances' security group",
        "Detach the internet gateway from the VPC",
        "Turn on AWS Shield Standard"
      ],
      "answer": [
        0
      ],
      "explanation": "Network ACLs work at the subnet level and support explicit deny rules, so they can block a specific IP range for every instance in the subnet. Security groups are the tempting answer, but they support only allow rules and cannot explicitly deny an address. Detaching the internet gateway would cut off all legitimate internet traffic too."
    },
    {
      "id": "e2-q32",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A news website served through Amazon CloudFront is receiving SQL injection attempts and large volumes of requests from bad bots. The publisher wants to filter these HTTP requests with rules before they reach its application. Which AWS service should it use?",
      "options": [
        "AWS Shield Standard",
        "Network ACLs",
        "AWS WAF",
        "Amazon GuardDuty"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS WAF is a web application firewall that inspects HTTP and HTTPS requests and can block common attacks such as SQL injection and unwanted bot traffic, and it integrates with CloudFront. Shield Standard protects against common network and transport layer DDoS attacks but does not filter requests by their content. Network ACLs filter by IP address and port, not by what is inside a web request."
    },
    {
      "id": "e2-q33",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "hard",
      "question": "An online bank has been targeted by large distributed denial of service (DDoS) attacks. It wants 24/7 access to the AWS Shield Response Team during attacks and protection against cost spikes when its resources scale because of an attack. Which AWS offering meets these needs?",
      "options": [
        "AWS Shield Standard",
        "AWS Shield Advanced",
        "AWS Firewall Manager",
        "AWS Network Firewall"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS Shield Advanced adds enhanced DDoS detection, 24/7 access to the Shield Response Team and cost protection for scaling charges caused by a DDoS attack. Shield Standard is included automatically at no extra cost but does not include those features. Firewall Manager centrally manages firewall rules across accounts and is not itself the DDoS response service."
    },
    {
      "id": "e2-q34",
      "domain": 2,
      "skill": "2.4.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A machinery manufacturer wants its Amazon EC2 instances and container images to be scanned automatically and continually for known software vulnerabilities. Which AWS service should it use?",
      "options": [
        "Amazon GuardDuty",
        "Amazon Detective",
        "Amazon Macie",
        "Amazon Inspector"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon Inspector automatically scans workloads such as EC2 instances, container images and Lambda functions for software vulnerabilities and unintended network exposure. GuardDuty is tempting, but it detects threats by analysing activity such as logs and network traffic rather than scanning software for known vulnerabilities."
    },
    {
      "id": "e2-q35",
      "domain": 2,
      "skill": "2.4.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A shipping company uses Amazon GuardDuty, Amazon Inspector and Amazon Macie across many AWS accounts. Its security team wants one place that gathers all these findings and also checks the accounts against security best-practice standards. Which AWS service should it use?",
      "options": [
        "Amazon Detective",
        "AWS Security Hub",
        "AWS Trusted Advisor",
        "Amazon CloudWatch"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS Security Hub aggregates and prioritises findings from AWS security services across accounts and runs automated checks against security standards. Amazon Detective is tempting because it works with these findings, but its purpose is to help investigate the root cause of a specific finding rather than to be the central collection and posture-checking view."
    },
    {
      "id": "e2-q36",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "The two-person IT team at a regional library network wants to run AWS CLI commands from their web browser. They do not want to install anything on their laptops or store access keys on them. Which AWS option meets this need?",
      "options": [
        "Amazon WorkSpaces",
        "AWS CloudShell",
        "AWS Systems Manager Session Manager",
        "AWS Elastic Beanstalk"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS CloudShell is a browser-based shell that opens from the Management Console. It comes with the AWS CLI already installed and uses the credentials of the user who is signed in, so no local install or stored keys are needed. Session Manager is a tempting choice, but it opens shell sessions on managed instances; it does not give you a ready-made AWS CLI environment. WorkSpaces gives users full virtual desktops, which is far more than this need calls for."
    },
    {
      "id": "e2-q37",
      "domain": 3,
      "skill": "3.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "An insurance company must build identical test environments in three AWS Regions many times a year. Its architects also want every infrastructure change to go through the same code review as application code. Which AWS services support this approach? (Choose two.)",
      "options": [
        "AWS Config",
        "AWS CloudFormation",
        "Launch wizards in the AWS Management Console",
        "AWS Cloud Development Kit (AWS CDK)",
        "AWS Trusted Advisor"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "Infrastructure as code turns environments into repeatable, version-controlled definitions. CloudFormation uses JSON or YAML templates, and the AWS CDK lets teams define infrastructure in programming languages and turns it into CloudFormation. Console wizards are manual, one-off steps, so they cannot be reviewed or repeated reliably. AWS Config records and evaluates resource configurations, but it does not provision environments."
    },
    {
      "id": "e2-q38",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A car-parts manufacturer runs quality-inspection software that must respond to factory machines within a few milliseconds, and production data must stay inside the plant. The company still wants to use the same AWS APIs, tools and services it uses in the cloud. Which option fits BEST?",
      "options": [
        "AWS Local Zones",
        "AWS Wavelength Zones",
        "AWS Outposts",
        "Amazon CloudFront edge locations"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS Outposts installs AWS-managed infrastructure in the customer's own facility. Workloads get very low latency to on-site equipment, data stays on premises, and the APIs and tools are the same as in the cloud. Local Zones are tempting because they also reduce latency, but they are AWS facilities in metro areas, so the data would leave the plant. Wavelength Zones sit inside 5G carrier networks for mobile devices, and CloudFront edge locations cache content rather than run plant systems."
    },
    {
      "id": "e2-q39",
      "domain": 3,
      "skill": "3.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A government benefits agency needs its application to keep running if a single data centre fails. It also needs to be able to recover if a disaster affects a whole geographic area. Which design choices meet these two goals? (Choose two.)",
      "options": [
        "Run the application across at least two Availability Zones in the primary Region",
        "Serve the application from multiple Amazon CloudFront edge locations",
        "Move to a larger instance type in a single Availability Zone",
        "Replicate data and keep a recovery environment in a second AWS Region",
        "Place an AWS Local Zone next to every agency office"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "Availability Zones are separate groups of data centres within a Region, so spreading across them protects against the failure of a single facility. Regions are far apart from each other, so copying data and keeping a recovery environment in a second Region protects against a regional disaster. A larger instance in one AZ is still a single point of failure. Edge locations cache content close to users but do not run or protect the application's backend."
    },
    {
      "id": "e2-q40",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Every night a freight company runs thousands of route-optimisation jobs. It wants AWS to queue the jobs, choose the compute, and scale it up and down automatically, with no batch scheduling software to manage. Which service should it use?",
      "options": [
        "Amazon Lightsail",
        "AWS Elastic Beanstalk",
        "Amazon EC2 Auto Scaling",
        "AWS Batch"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Batch is a managed service for batch jobs. It queues jobs, provisions the right amount and type of compute, and scales it down when the work is done. EC2 Auto Scaling changes the number of instances, but it has no job queues or scheduling, so the company would still need its own batch software. Elastic Beanstalk deploys web applications, and Lightsail offers simple virtual servers at a fixed monthly price."
    },
    {
      "id": "e2-q41",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A streaming media company wants to speed up video transcoding and visual-effects rendering by running them on GPUs. Which Amazon EC2 instance family is designed for this kind of work?",
      "options": [
        "General purpose",
        "Memory optimized",
        "Storage optimized",
        "Accelerated computing"
      ],
      "answer": [
        3
      ],
      "explanation": "Accelerated computing instances include hardware accelerators such as GPUs, which suit graphics rendering, video encoding and machine learning. Memory optimized instances are for workloads that hold large datasets in memory, such as in-memory databases, and do not add GPU power. General purpose instances balance compute, memory and networking, and storage optimized instances are built for high, sequential disk I/O."
    },
    {
      "id": "e2-q42",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A non-profit's donation platform already runs as containers, and its engineers use Kubernetes tools and manifests every day. The organisation wants to stop patching and scaling the servers underneath the containers. Which option fits BEST?",
      "options": [
        "Amazon EKS with AWS Fargate",
        "Amazon ECS on self-managed EC2 instances",
        "AWS Lambda functions deployed as .zip archives",
        "Kubernetes installed manually on Amazon EC2"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon EKS runs managed Kubernetes, so the team keeps its existing tools and manifests. AWS Fargate supplies serverless compute for the pods, so there are no EC2 servers to patch or scale. ECS on self-managed EC2 is tempting because it is also a managed container service, but the team would still look after the instances and would have to drop its Kubernetes tooling. Lambda would mean re-architecting the application, and a manual Kubernetes install adds operational work instead of removing it."
    },
    {
      "id": "e2-q43",
      "domain": 3,
      "skill": "3.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An insurer's fraud unit wants to find organised fraud rings by exploring links between claimants, addresses, phone numbers, vehicles and repair shops, often several connections deep. Which AWS database is purpose-built for this?",
      "options": [
        "Amazon Neptune",
        "Amazon DynamoDB",
        "Amazon Keyspaces (for Apache Cassandra)",
        "Amazon ElastiCache"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon Neptune is a managed graph database. It stores entities and the relationships between them, and it can quickly follow many links in a row, which is what fraud-ring detection needs. DynamoDB is tempting because it scales and responds very quickly, but it is a key-value and document store, and multi-step relationship queries in it are complex and slow. Keyspaces is a wide-column store, and ElastiCache is an in-memory cache."
    },
    {
      "id": "e2-q44",
      "domain": 3,
      "skill": "3.4.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A manufacturer is moving its on-premises Oracle production database to Amazon Aurora PostgreSQL. The schema and stored code must be converted to the new engine, and the factory systems can only accept a few minutes of downtime at cutover. Which AWS tools should the team use? (Choose two.)",
      "options": [
        "AWS DataSync",
        "AWS Schema Conversion Tool (AWS SCT)",
        "AWS Application Migration Service",
        "AWS Snowball Edge",
        "AWS Database Migration Service (AWS DMS)"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Oracle to Aurora PostgreSQL is a heterogeneous migration. AWS SCT converts the schema and much of the stored code to the target engine. AWS DMS then moves the data and can keep replicating changes, so the source stays live until a short cutover. Application Migration Service is tempting, but it rehosts whole servers as they are and does not convert database engines. DataSync and Snowball Edge move files and bulk data, not live database changes."
    },
    {
      "id": "e2-q45",
      "domain": 3,
      "skill": "3.5.1",
      "type": "single",
      "difficulty": "easy",
      "question": "The images and video clips on a news publisher's website load slowly for readers on other continents. Which AWS service caches this content close to readers to cut load times?",
      "options": [
        "AWS Direct Connect",
        "Amazon Route 53",
        "Amazon CloudFront",
        "AWS Transit Gateway"
      ],
      "answer": [
        2
      ],
      "explanation": "Amazon CloudFront is AWS's content delivery network. It caches content at edge locations around the world and serves readers from the nearest one. Route 53 is tempting because it also uses the global network, but it resolves domain names and routes requests; it does not cache content. Direct Connect is a private link from a data centre to AWS, and Transit Gateway connects VPCs and networks to each other."
    },
    {
      "id": "e2-q46",
      "domain": 3,
      "skill": "3.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A logistics group has more than 40 VPCs and two on-premises data centres, all linked by a growing web of point-to-point connections. It wants one central hub that every network attaches to. Which service should it use?",
      "options": [
        "VPC peering between every pair of VPCs",
        "AWS Transit Gateway",
        "An internet gateway in each VPC",
        "AWS Client VPN"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS Transit Gateway is a regional hub. VPCs, VPN connections and Direct Connect attach to it, so a full mesh becomes a simple hub-and-spoke design. VPC peering is the source of the current problem: connections are one-to-one and not transitive, so the number of links grows quickly. Internet gateways give VPCs internet access, and Client VPN connects individual users, not networks."
    },
    {
      "id": "e2-q47",
      "domain": 3,
      "skill": "3.5.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A bank's application servers run in private subnets. They need to download operating-system patches from the internet, but nothing on the internet may be able to start a connection to them. Which steps meet this requirement? (Choose two.)",
      "options": [
        "Assign public IP addresses to the application servers",
        "Place a NAT gateway in a public subnet",
        "Add a route in the private subnets' route table that sends internet-bound traffic to the NAT gateway",
        "Order an AWS Direct Connect connection",
        "Remove the security groups from the application servers"
      ],
      "answer": [
        1,
        2
      ],
      "explanation": "A NAT gateway sits in a public subnet, which has a route to the internet gateway. It lets instances in private subnets start outbound connections while blocking connections that start from the internet. The private subnets need a route-table entry that sends 0.0.0.0/0 to the NAT gateway. Giving the servers public IPs would make them reachable from the internet, which breaks the requirement. Direct Connect links on-premises networks to AWS; it does not provide internet access."
    },
    {
      "id": "e2-q48",
      "domain": 3,
      "skill": "3.6.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A national records office must keep scanned historical documents for decades. Someone may ask for a file once a year at most, and waiting up to 12 hours for it is acceptable. Which storage option has the lowest cost for this?",
      "options": [
        "Amazon S3 Standard",
        "Amazon S3 Glacier Deep Archive",
        "Amazon S3 Standard-Infrequent Access",
        "Amazon EBS Cold HDD (sc1) volumes"
      ],
      "answer": [
        1
      ],
      "explanation": "S3 Glacier Deep Archive is the lowest-cost S3 storage class. It is built for long-term retention, with retrievals that take hours, which fits rare access and a 12-hour wait. S3 Standard-IA is tempting because it is also for infrequent access, but it costs much more per GB because it serves data in milliseconds, which these records do not need. EBS volumes are block storage attached to instances, not an archive."
    },
    {
      "id": "e2-q49",
      "domain": 3,
      "skill": "3.6.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A post-production studio's video editors work on Windows workstations. They need a shared file system that uses the SMB protocol and Microsoft Active Directory permissions. Which fully managed AWS service fits?",
      "options": [
        "Amazon FSx for Windows File Server",
        "Amazon Elastic File System (Amazon EFS)",
        "Amazon S3 Standard",
        "Amazon EBS Multi-Attach volumes"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon FSx for Windows File Server provides fully managed Windows file shares over SMB and works with Active Directory. Amazon EFS is tempting because it is also a shared file system, but it uses NFS and is aimed at Linux workloads. S3 is object storage without SMB file semantics, and EBS Multi-Attach is a specialised block-storage feature for certain instance types, not a shared Windows file service."
    },
    {
      "id": "e2-q50",
      "domain": 3,
      "skill": "3.6.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A claims-processing team at an insurer stores claim documents in Amazon S3. After a script overwrote some files by mistake, the team wants to be able to restore earlier versions. Regulators also require that documents cannot be deleted or changed for seven years. Which S3 features should the team enable? (Choose two.)",
      "options": [
        "S3 Transfer Acceleration",
        "S3 Intelligent-Tiering",
        "S3 Versioning",
        "S3 Requester Pays",
        "S3 Object Lock"
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "S3 Versioning keeps every version of an object, so an overwritten or deleted object can be restored. S3 Object Lock adds write-once-read-many (WORM) protection that stops versions from being deleted or changed during a retention period; Object Lock also requires versioning to be on. Intelligent-Tiering is tempting because it is about managing data automatically, but it only moves objects between access tiers to save cost and gives no protection. Transfer Acceleration and Requester Pays affect upload speed and who pays for requests."
    },
    {
      "id": "e2-q51",
      "domain": 3,
      "skill": "3.7.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A city council receives thousands of scanned paper permit applications that include tables and handwritten fields. It wants to pull this data out automatically into its case system. Which AWS service is built for this?",
      "options": [
        "Amazon Comprehend",
        "Amazon Rekognition",
        "Amazon Kendra",
        "Amazon Textract"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon Textract extracts printed and handwritten text, forms (key-value pairs) and tables from scanned documents. Comprehend is tempting because it also works with text, but it analyses text you already have, for example finding sentiment or entities; it cannot read text from an image. Rekognition analyses images and video for objects and faces, and Kendra is an intelligent enterprise search service."
    },
    {
      "id": "e2-q52",
      "domain": 3,
      "skill": "3.7.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A non-profit crisis helpline wants to turn recorded calls into text, then find the overall sentiment and key phrases in each call so it can improve its training. Which AWS services should it combine? (Choose two.)",
      "options": [
        "Amazon Comprehend",
        "Amazon Polly",
        "Amazon Lex",
        "Amazon Translate",
        "Amazon Transcribe"
      ],
      "answer": [
        0,
        4
      ],
      "explanation": "Amazon Transcribe converts speech to text, and Amazon Comprehend uses natural language processing on that text to find sentiment, key phrases and entities. Polly is the opposite of Transcribe: it turns text into speech. Lex is tempting because it handles conversations, but it is for building chatbots and voice bots, not for analysing recordings. Translate converts text between languages."
    },
    {
      "id": "e2-q53",
      "domain": 3,
      "skill": "3.7.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A trucking company writes vehicle telematics data to Amazon S3 as CSV files. Its analysts want to run ad hoc SQL queries on the files where they are, without loading them into a database or managing any servers. Which service should they use?",
      "options": [
        "Amazon Athena",
        "An Amazon Redshift provisioned cluster",
        "Amazon EMR",
        "Amazon RDS for MySQL"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon Athena is a serverless, interactive query service that runs standard SQL directly on data in S3. You pay per query and there is no infrastructure to manage. A Redshift provisioned cluster is tempting for SQL analytics, but it is a data warehouse with clusters to size and run, and you would normally load the data into it. EMR runs big-data frameworks on clusters, and RDS is a transactional database that would need the data imported."
    },
    {
      "id": "e2-q54",
      "domain": 3,
      "skill": "3.7.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A broadcaster collects millions of viewer interaction events per second during live sports. Several separate applications must each read the same events in real time, and the team must be able to replay recent events after a bug fix. Which service fits BEST?",
      "options": [
        "Amazon Data Firehose delivering to Amazon S3",
        "An Amazon SQS standard queue",
        "An AWS Glue crawler",
        "Amazon Kinesis Data Streams"
      ],
      "answer": [
        3
      ],
      "explanation": "Kinesis Data Streams keeps ordered records for a retention period. Several consumer applications can read the same stream at the same time, and they can reread records to replay them. An SQS queue is tempting for decoupling, but each message normally goes to one consumer and is deleted after processing, so it does not support many independent readers or replay. Data Firehose delivers streams into destinations such as S3 and does not support custom real-time consumers. A Glue crawler catalogues data at rest."
    },
    {
      "id": "e2-q55",
      "domain": 3,
      "skill": "3.8.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A parcel carrier's order-intake website must keep accepting orders even when the warehouse system is slow or briefly offline. Orders should wait safely until the warehouse can process them. Which service decouples these two systems?",
      "options": [
        "Amazon Simple Queue Service (Amazon SQS)",
        "Amazon Simple Notification Service (Amazon SNS)",
        "Amazon Simple Email Service (Amazon SES)",
        "AWS AppSync"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon SQS is a fully managed message queue. Producers add messages and consumers process them at their own pace, so a slow or offline consumer does not lose orders. SNS is tempting because it also sends messages between systems, but it is publish/subscribe and pushes each message to subscribers straight away; it does not hold work until a consumer is ready. SES sends email, and AppSync builds GraphQL APIs."
    },
    {
      "id": "e2-q56",
      "domain": 3,
      "skill": "3.8.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A national tax agency wants a cloud-based contact centre for citizens who phone with filing questions. It also wants to send confirmation emails in bulk after each tax return is filed. Which AWS services meet these needs? (Choose two.)",
      "options": [
        "Amazon Simple Email Service (Amazon SES)",
        "AWS Amplify",
        "AWS IoT Core",
        "Amazon Connect",
        "Amazon WorkSpaces"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "Amazon Connect is AWS's cloud contact centre service for voice and chat with customers. Amazon SES is a scalable service for sending transactional and bulk email. WorkSpaces is tempting because contact-centre staff might use virtual desktops, but it provides desktops, not telephony or a contact centre. Amplify is for building web and mobile frontends, and IoT Core connects devices."
    },
    {
      "id": "e2-q57",
      "domain": 3,
      "skill": "3.8.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A bank is growing from 5 to 60 AWS accounts. It wants a multi-account environment, built to AWS best practices, with preventive and detective guardrails, centralised logging, and a standard way to create new accounts. Which service sets this up fastest?",
      "options": [
        "AWS Service Catalog",
        "AWS Systems Manager",
        "AWS Control Tower",
        "Amazon CloudWatch"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS Control Tower sets up and governs a multi-account landing zone. It builds on AWS Organizations and applies guardrails (controls), centralised logging and an Account Factory for creating new accounts. Service Catalog is tempting because it also standardises things, but it governs which approved products users can launch; it does not build the account structure. Systems Manager handles operations on resources, and CloudWatch monitors metrics and logs."
    },
    {
      "id": "e2-q58",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An animation studio renders frames in large batches. If a render job is interrupted, it can simply be restarted later. The studio wants the lowest possible compute cost. Which EC2 purchasing option should it use?",
      "options": [
        "On-Demand Instances",
        "Spot Instances",
        "Dedicated Hosts",
        "Standard Reserved Instances"
      ],
      "answer": [
        1
      ],
      "explanation": "Spot Instances use spare EC2 capacity at large discounts. AWS can reclaim them at short notice, which is acceptable for jobs that can be interrupted and restarted, such as rendering. On-Demand Instances have no commitment and are not interrupted, but they cost far more than Spot. Reserved Instances suit steady, predictable use over one or three years, and Dedicated Hosts serve licensing or compliance needs."
    },
    {
      "id": "e2-q59",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A manufacturer has a steady compute baseline it expects to keep for three years. Over that time it plans to move workloads from EC2 to AWS Fargate and AWS Lambda, change instance families, and possibly move to another Region. Which pricing model gives a discount while keeping this flexibility?",
      "options": [
        "EC2 Instance Savings Plans",
        "Standard Reserved Instances with zonal scope",
        "Compute Savings Plans",
        "On-Demand Capacity Reservations"
      ],
      "answer": [
        2
      ],
      "explanation": "Compute Savings Plans give a discount for a committed amount of compute spend per hour. The discount applies across instance families, sizes and Regions, and to Fargate and Lambda as well. EC2 Instance Savings Plans are tempting because they can give larger discounts, but they are tied to one instance family in one Region and do not cover Fargate or Lambda. Zonal Standard RIs are even less flexible, and Capacity Reservations reserve capacity without giving a discount on their own."
    },
    {
      "id": "e2-q60",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Before opening an AWS account, a small charity wants to estimate the monthly cost of a planned website and database so it can include the figure in a grant application. Which AWS tool should it use?",
      "options": [
        "AWS Cost Explorer",
        "AWS Budgets",
        "AWS Cost Anomaly Detection",
        "AWS Pricing Calculator"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Pricing Calculator is a free web tool for estimating the cost of a planned architecture, and you do not need an AWS account to use it. Cost Explorer is tempting because it can forecast, but it bases forecasts on actual usage history in an existing account. Budgets sets alerts on actual or forecast spend, and Cost Anomaly Detection flags unusual spending, so both need real usage."
    },
    {
      "id": "e2-q61",
      "domain": 4,
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A logistics group runs 12 AWS accounts. Finance wants a single monthly bill that benefits from combined usage discounts, and it wants to report costs by department even when one department uses several accounts. Which actions meet these goals? (Choose two.)",
      "options": [
        "Activate cost allocation tags in the management account and tag resources by department",
        "Download compliance reports from AWS Artifact",
        "Use AWS Organizations with consolidated billing",
        "Model each department in AWS Pricing Calculator",
        "Run AWS Trusted Advisor checks every week"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Consolidated billing in AWS Organizations produces one bill and adds usage across accounts together, so volume pricing tiers are reached sooner. Cost allocation tags, once activated in the management account, let Cost Explorer and billing reports break costs down by department across accounts. Pricing Calculator is tempting, but it only produces estimates for planned workloads, not reports of actual spend. Artifact provides compliance documents, and Trusted Advisor gives best-practice recommendations."
    },
    {
      "id": "e2-q62",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A large bank runs critical payment systems on AWS. It wants a designated Technical Account Manager who knows its environment, the fastest available response for business-critical outages, and proactive architecture and operations reviews. Which AWS Support plan fits?",
      "options": [
        "Business",
        "Enterprise On-Ramp",
        "Enterprise",
        "Developer"
      ],
      "answer": [
        2
      ],
      "explanation": "The Enterprise plan includes a designated Technical Account Manager, the fastest response times for business-critical system-down cases, and proactive guidance such as well-architected and operations reviews. Enterprise On-Ramp is tempting because it also provides TAM support, but that support comes from a pool of TAMs rather than a designated one, and its critical response times are slower. AWS updates its plans from time to time, so check the current Support plans page."
    },
    {
      "id": "e2-q63",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A media startup now runs production workloads on AWS. It wants 24/7 phone, chat and email access to Cloud Support engineers and the full set of AWS Trusted Advisor checks, at the lowest cost. Which Support plan should it choose?",
      "options": [
        "Developer",
        "Business",
        "Basic",
        "Enterprise"
      ],
      "answer": [
        1
      ],
      "explanation": "The Business plan is the lowest-cost plan that offers 24/7 phone, chat and email access to Cloud Support engineers and the full set of Trusted Advisor checks. Developer is tempting because it is cheaper, but it offers business-hours email access only and a limited set of checks. Basic covers billing and account help plus the core checks, and Enterprise adds features the startup has not asked for at a higher cost."
    },
    {
      "id": "e2-q64",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A state transport department has a small IT team. It wants to hire an experienced, AWS-validated outside firm to plan and carry out the migration of its permit systems to AWS. Where should it look?",
      "options": [
        "AWS re:Post",
        "AWS Knowledge Center",
        "AWS Trust & Safety",
        "AWS Partner Network (APN)"
      ],
      "answer": [
        3
      ],
      "explanation": "The AWS Partner Network includes consulting and services partners whose AWS expertise has been validated. Customers can search for partners by specialisation, such as migration or the public sector. re:Post is tempting because experts answer questions there, but it is a community Q&A site, not a way to hire a firm for a project. The Knowledge Center answers common support questions, and Trust & Safety handles abuse reports."
    },
    {
      "id": "e2-q65",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "The security team at a food-processing company sees repeated login attacks on its public website coming from IP addresses that belong to AWS. How should it report this activity?",
      "options": [
        "Open a case with AWS Professional Services",
        "Post the details on AWS re:Post",
        "Report it to the AWS Trust & Safety team",
        "Contact a seller in AWS Marketplace"
      ],
      "answer": [
        2
      ],
      "explanation": "The AWS Trust & Safety team, formerly known as the AWS Abuse team, investigates reports that AWS resources are being used for abusive or illegal activity, such as attacks, spam or malware. Anyone can report abuse, even people who are not AWS customers. re:Post is tempting because it is public and easy to use, but it is a community forum and cannot act against another customer's resources. Professional Services and Marketplace sellers do not handle abuse reports."
    }
  ]
});
