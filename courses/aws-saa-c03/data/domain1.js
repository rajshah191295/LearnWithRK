/* Domain 1: Design Secure Architectures (30%). All explanations, scenarios and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Design Secure Architectures",
  "weight": 30,
  "summary": "The largest domain. It tests whether you can control who and what can reach AWS resources, protect workloads at the network and application layers, and choose the right controls for data at rest and in transit. Expect scenarios that ask for the MOST secure option that still keeps operational overhead low, often across several accounts.",
  "objectives": [
    "Apply least privilege with IAM roles, policies and permissions boundaries.",
    "Govern many accounts with AWS Organizations, SCPs and IAM Identity Center.",
    "Design VPC layers with security groups, network ACLs and VPC endpoints.",
    "Protect internet-facing applications with AWS WAF, Shield, CloudFront and Cognito.",
    "Choose encryption, key management and audit controls for each data store."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Design secure access to AWS resources",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Grant the least privilege needed using IAM users, groups, roles and the right policy types.",
          "title": "IAM identities, policies and least privilege",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "AWS Identity and Access Management (IAM) answers two questions for every request: **who is calling** (authentication) and **are they allowed** (authorisation). On the exam the secure answer almost always prefers **roles with temporary credentials** over long-lived access keys." },
            { "type": "table", "headers": ["Identity", "Use it for", "Credentials"], "rows": [
              ["Root user", "A few account-level tasks only (billing settings, closing the account)", "Password + MFA; no access keys"],
              ["IAM user", "Rare cases that need long-term keys; prefer federation for people", "Password and/or access keys"],
              ["IAM group", "Attaching the same policies to many users", "None (not an identity that signs requests)"],
              ["IAM role", "EC2, Lambda, ECS tasks, other accounts, federated users", "Temporary credentials from AWS STS"]
            ] },
            { "type": "h", "text": "How a request is evaluated" },
            { "type": "ol", "items": [
              "Everything starts as an **implicit deny**.",
              "An **explicit deny** in any applicable policy always wins.",
              "SCPs, resource control policies and permissions boundaries set the **maximum** permissions; they never grant on their own.",
              "An **allow** in an identity-based or resource-based policy is needed for the request to succeed."
            ] },
            { "type": "ul", "items": [
              "**Identity-based policies** attach to users, groups or roles. Prefer customer managed policies you can reuse and version.",
              "**Resource-based policies** (S3 bucket policies, KMS key policies, SQS queue policies) name a principal and can grant access across accounts.",
              "**Permissions boundaries** cap what a role or user created by a developer can ever do — useful for delegated administration.",
              "**Conditions** narrow access further, for example `aws:SourceIp`, `aws:PrincipalOrgID` or `aws:MultiFactorAuthPresent`."
            ] },
            { "type": "callout", "kind": "warning", "title": "Never put access keys on an instance", "text": "If an application on EC2 needs to call S3, attach an **instance profile** (an IAM role). Keys baked into code or AMIs are the classic wrong answer." },
            { "type": "scenario", "situation": "A team lead wants developers to create IAM roles for their Lambda functions, but must stop them from ever creating a role with administrator access.", "question": "Which control fits?", "answer": "Allow developers to create roles only if they attach a **permissions boundary** that the security team manages. Any role they create can never exceed the boundary, even if they attach AdministratorAccess to it." }
          ],
          "keyTerms": [
            { "term": "Least privilege", "def": "Granting only the permissions needed for a task, nothing more." },
            { "term": "IAM role", "def": "An identity with policies but no long-term credentials; callers assume it to get temporary credentials." },
            { "term": "Instance profile", "def": "The container that passes an IAM role to an EC2 instance." },
            { "term": "Permissions boundary", "def": "A managed policy that sets the maximum permissions an IAM user or role can have." },
            { "term": "Explicit deny", "def": "A Deny statement that overrides any Allow in policy evaluation." }
          ],
          "examTips": [
            "\"Application on EC2 needs AWS access\" → IAM role via instance profile, never access keys.",
            "Protect the root user with MFA and do not create access keys for it.",
            "If two policies conflict, an explicit Deny wins every time."
          ],
          "sources": [
            { "title": "IAM User Guide: Security best practices in IAM", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html" },
            { "title": "IAM User Guide: Policy evaluation logic", "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Secure many accounts with AWS Organizations, SCPs, IAM Identity Center, federation and cross-account roles.",
          "title": "Multi-account access and federation",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Real companies run **many AWS accounts** to separate environments, teams and blast radius. **AWS Organizations** groups accounts into organisational units (OUs), gives consolidated billing, and lets you apply **service control policies (SCPs)** as guardrails." },
            { "type": "ul", "items": [
              "**SCPs** limit the maximum permissions for every principal in member accounts (including their root users). They do **not** grant anything and do not affect the management account.",
              "**AWS Control Tower** sets up a governed multi-account landing zone with preventive and detective controls on top of Organizations.",
              "**IAM Identity Center** gives workforce users single sign-on to all accounts with permission sets, using its own directory or an external identity provider (SAML 2.0 / SCIM).",
              "**Amazon Cognito** is for customer (app) users, not employees."
            ] },
            { "type": "h", "text": "Cross-account access" },
            { "type": "p", "text": "To let account B work in account A, create a role in A whose **trust policy** names account B (optionally with an **external ID** for third parties). Users in B call **AWS STS AssumeRole** and get temporary credentials. Alternatively, some services accept **resource-based policies** that name the other account directly (S3, KMS, SQS, SNS, Lambda)." },
            { "type": "table", "headers": ["Need", "Best fit"], "rows": [
              ["Stop any account from leaving an approved Region", "SCP with a Deny on aws:RequestedRegion"],
              ["Employees sign in once to 40 accounts", "IAM Identity Center with permission sets"],
              ["Auditor in another account reads one bucket", "Bucket policy or a cross-account role"],
              ["Partner SaaS tool needs access", "Cross-account role with an external ID"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "An SCP that allows only `s3:*` does not give anyone S3 access — users still need an IAM policy that allows it. SCPs filter; IAM grants." }
          ],
          "keyTerms": [
            { "term": "Service control policy (SCP)", "def": "An Organizations policy that sets the maximum available permissions for member accounts." },
            { "term": "Organizational unit (OU)", "def": "A group of accounts in an organisation that shares policies." },
            { "term": "IAM Identity Center", "def": "AWS's workforce single sign-on service for multiple accounts and applications." },
            { "term": "AssumeRole", "def": "The STS call that returns temporary credentials for a role." },
            { "term": "External ID", "def": "A value in a role trust policy that guards against the confused-deputy problem with third parties." }
          ],
          "examTips": [
            "\"Prevent all accounts, even admins, from…\" → SCP.",
            "Workforce SSO across accounts → IAM Identity Center; app customers → Cognito.",
            "Third-party access → cross-account role + external ID, never shared keys."
          ],
          "sources": [
            { "title": "AWS Organizations User Guide: Service control policies", "url": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html" },
            { "title": "IAM Identity Center User Guide", "url": "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html" }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Design secure workloads and applications",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Layer VPC controls: subnets, security groups, network ACLs, NAT and VPC endpoints.",
          "title": "VPC network security",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "A secure VPC puts only load balancers and NAT gateways in **public subnets** (route to an internet gateway) and keeps application servers and databases in **private subnets**. Instances in private subnets reach the internet for updates through a **NAT gateway**, which allows outbound connections only." },
            { "type": "table", "headers": ["", "Security group", "Network ACL"], "rows": [
              ["Applies to", "Elastic network interface (instance level)", "Whole subnet"],
              ["State", "Stateful: return traffic allowed automatically", "Stateless: return traffic needs its own rule (ephemeral ports)"],
              ["Rules", "Allow only", "Allow and deny, evaluated in number order"],
              ["Typical use", "Main firewall; reference other security groups", "Block a specific IP range at the subnet edge"]
            ] },
            { "type": "h", "text": "Keeping traffic private with VPC endpoints" },
            { "type": "ul", "items": [
              "**Gateway endpoints** for Amazon S3 and DynamoDB: a route-table target, no hourly charge.",
              "**Interface endpoints** (AWS PrivateLink) for most other services: an ENI with a private IP in your subnet, billed per hour and per GB.",
              "**Endpoint policies** and bucket policies with `aws:SourceVpce` restrict which endpoint and which buckets can be used.",
              "**VPC Flow Logs** record accepted and rejected traffic for troubleshooting and audit."
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "Chain security groups: allow the database SG to accept port 3306 only from the **app tier security group ID**, not from a CIDR range. It keeps working as instances scale." },
            { "type": "scenario", "situation": "EC2 instances in a private subnet upload large files to S3 through a NAT gateway. The security team wants the traffic off the internet path and the finance team wants lower NAT data charges.", "question": "What should the architect add?", "answer": "A **gateway VPC endpoint for S3** in the private subnets' route tables. Traffic stays on the AWS network, and gateway endpoints carry no hourly or data-processing charge, unlike the NAT gateway." }
          ],
          "keyTerms": [
            { "term": "Security group", "def": "A stateful, allow-only virtual firewall attached to network interfaces." },
            { "term": "Network ACL", "def": "A stateless subnet-level firewall with ordered allow and deny rules." },
            { "term": "NAT gateway", "def": "A managed service that lets private subnets start outbound IPv4 connections to the internet." },
            { "term": "Gateway endpoint", "def": "A free VPC endpoint type for S3 and DynamoDB that works through route tables." },
            { "term": "AWS PrivateLink", "def": "Private connectivity to services through interface endpoints in your VPC." }
          ],
          "examTips": [
            "\"Block one malicious IP\" → network ACL deny rule (security groups cannot deny).",
            "Return traffic failing only with NACLs → open ephemeral ports 1024–65535 outbound.",
            "Private access to S3/DynamoDB → gateway endpoint; to other services → interface endpoint."
          ],
          "sources": [
            { "title": "Amazon VPC User Guide: Security groups", "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html" },
            { "title": "Amazon VPC User Guide: Network ACLs", "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html" },
            { "title": "AWS PrivateLink: Gateway endpoints", "url": "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html" }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Protect applications and detect threats with WAF, Shield, CloudFront, Cognito, Secrets Manager and GuardDuty.",
          "title": "Protecting applications and detecting threats",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "Internet-facing apps need protection at the **edge**, sign-in for **users**, safe handling of **secrets**, and continuous **threat detection**. Each job has a purpose-built managed service." },
            { "type": "table", "headers": ["Service", "Job"], "rows": [
              ["AWS WAF", "Layer 7 rules on CloudFront, ALB, API Gateway, AppSync: SQL injection, XSS, rate limits, geo match, managed rule groups"],
              ["AWS Shield Standard / Advanced", "DDoS protection; Standard is automatic and free, Advanced adds response team support and cost protection"],
              ["Amazon CloudFront + OAC", "Serve S3 content only through CloudFront; the bucket stays private"],
              ["Amazon Cognito", "User pools for sign-up/sign-in, identity pools for temporary AWS credentials"],
              ["AWS Secrets Manager", "Store and automatically rotate database credentials and API keys"],
              ["Amazon GuardDuty", "Threat detection from CloudTrail, VPC Flow Logs and DNS logs"],
              ["Amazon Inspector", "Vulnerability scanning of EC2, container images and Lambda"],
              ["AWS Security Hub", "Central view of findings and best-practice checks"]
            ] },
            { "type": "callout", "kind": "note", "title": "Secrets Manager or Parameter Store?", "text": "Both store encrypted values. Choose **Secrets Manager** when you need **built-in rotation** (for example RDS passwords). Parameter Store SecureString is cheaper for configuration that rarely changes." },
            { "type": "ul", "items": [
              "Put WAF on the **ALB or CloudFront**, not on EC2 instances.",
              "Use **rate-based rules** to slow HTTP floods and credential stuffing.",
              "Cognito user pools integrate directly with ALB and API Gateway for authentication."
            ] },
            { "type": "scenario", "situation": "A mobile game stores the database password in a config file on each server. Auditors require the password to change every 30 days with no code redeploy.", "question": "What should the team use?", "answer": "Store the credential in **AWS Secrets Manager** with automatic rotation enabled, and let the application read it at runtime through its IAM role. Rotation updates the database and the secret together." }
          ],
          "keyTerms": [
            { "term": "AWS WAF", "def": "A web application firewall that filters HTTP(S) requests by rules." },
            { "term": "Origin access control (OAC)", "def": "Lets CloudFront sign requests to a private S3 origin." },
            { "term": "Cognito user pool", "def": "A managed user directory for app sign-up and sign-in." },
            { "term": "Amazon GuardDuty", "def": "A managed threat detection service analysing account and network activity." },
            { "term": "Secret rotation", "def": "Automatically replacing a credential on a schedule." }
          ],
          "examTips": [
            "SQL injection / XSS / rate limiting → AWS WAF.",
            "Large DDoS with expert help and cost protection → Shield Advanced.",
            "Automatic credential rotation → Secrets Manager."
          ],
          "sources": [
            { "title": "AWS WAF Developer Guide", "url": "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html" },
            { "title": "AWS Secrets Manager User Guide", "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html" },
            { "title": "Amazon GuardDuty User Guide", "url": "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html" }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Determine appropriate data security controls",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Choose encryption at rest and in transit with AWS KMS, CloudHSM and ACM.",
          "title": "Encryption at rest and in transit",
          "minutes": 16,
          "content": [
            { "type": "p", "text": "**AWS KMS** is the default answer for encryption keys. Services use **envelope encryption**: KMS protects a data key, and the data key encrypts the data. Your choice is mostly about **who controls the key** and **who can audit its use**." },
            { "type": "table", "headers": ["Key type", "Control", "When"], "rows": [
              ["AWS owned key", "None; invisible to you", "Default for some services; no audit needed"],
              ["AWS managed key (aws/s3, aws/ebs…)", "AWS rotates it; you cannot change its policy", "Simple encryption with CloudTrail visibility"],
              ["Customer managed key", "You own the key policy, rotation, grants and deletion", "Cross-account sharing, separation of duties, custom rotation"],
              ["AWS CloudHSM", "Single-tenant HSMs you manage", "Compliance needing dedicated FIPS 140-3 hardware you control"]
            ] },
            { "type": "h", "text": "S3 encryption options" },
            { "type": "ul", "items": [
              "**SSE-S3**: S3 manages keys; on by default for new objects.",
              "**SSE-KMS**: KMS keys, CloudTrail audit of key use; high request rates can hit KMS quotas — enable **S3 Bucket Keys** to cut KMS calls and cost.",
              "**DSSE-KMS**: two layers of encryption for strict compliance.",
              "**SSE-C**: you send the key with each request; AWS never stores it.",
              "**Client-side encryption**: data is encrypted before it leaves your application."
            ] },
            { "type": "p", "text": "In transit, use TLS everywhere. **AWS Certificate Manager (ACM)** issues and renews public certificates free for use on ELB, CloudFront and API Gateway. Enforce HTTPS on S3 with a bucket policy that denies requests where `aws:SecureTransport` is false." },
            { "type": "callout", "kind": "warning", "title": "Encrypting an existing unencrypted RDS database", "text": "You cannot switch encryption on in place. Take a snapshot, **copy the snapshot with encryption enabled**, and restore a new instance from it." },
            { "type": "scenario", "situation": "A company must share encrypted EBS snapshots with a separate analytics account.", "question": "What is required?", "answer": "The snapshots must be encrypted with a **customer managed KMS key** whose key policy allows the analytics account. Snapshots encrypted with the AWS managed key cannot be shared across accounts." }
          ],
          "keyTerms": [
            { "term": "Envelope encryption", "def": "Encrypting data with a data key, and the data key with a KMS key." },
            { "term": "Customer managed key", "def": "A KMS key you create and control, including its key policy." },
            { "term": "Key policy", "def": "The resource policy that controls access to a KMS key." },
            { "term": "S3 Bucket Key", "def": "A bucket-level key that reduces calls from S3 to KMS." },
            { "term": "AWS Certificate Manager", "def": "Issues, deploys and renews TLS certificates for AWS services." }
          ],
          "examTips": [
            "Need to audit who used a key → SSE-KMS (CloudTrail logs each use).",
            "Cross-account encrypted snapshots or buckets → customer managed key.",
            "Dedicated HSM under your sole control → CloudHSM."
          ],
          "sources": [
            { "title": "AWS KMS Developer Guide: Concepts", "url": "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html" },
            { "title": "Amazon S3 User Guide: Protecting data with encryption", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html" }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Protect and govern data with S3 access controls, Object Lock, Macie, CloudTrail, Config and backups.",
          "title": "Data protection, governance and audit",
          "minutes": 14,
          "content": [
            { "type": "p", "text": "Encryption is one control. Data also needs **access controls**, **immutability** where rules demand it, **discovery** of sensitive content, and an **audit trail** of who did what." },
            { "type": "ul", "items": [
              "**S3 Block Public Access** at the account level stops any bucket from becoming public by mistake.",
              "**Bucket policies** with conditions (`aws:PrincipalOrgID`, `aws:SourceVpce`) restrict who and where.",
              "**Versioning** keeps every version; **MFA Delete** protects against deleting versions.",
              "**S3 Object Lock** (WORM): **compliance mode** — nobody, not even root, can delete before the retention date; **governance mode** — special permission can override; **legal hold** has no end date."
            ] },
            { "type": "table", "headers": ["Service", "Answers the question"], "rows": [
              ["AWS CloudTrail", "Who made which API call, when and from where?"],
              ["AWS Config", "What did this resource look like over time, and is it compliant with our rules?"],
              ["Amazon Macie", "Where is personal or sensitive data in S3?"],
              ["AWS Backup", "Are backups taken centrally with retention and a locked vault?"]
            ] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "For an organisation-wide audit trail, create an **organization trail** in CloudTrail, deliver it to a central log-archive account, and enable **log file validation** so tampering can be detected." },
            { "type": "scenario", "situation": "A bank must keep trade records unchanged for seven years, and regulators say no administrator may delete them early.", "question": "Which S3 feature meets this?", "answer": "**S3 Object Lock in compliance mode** with a seven-year retention period. Governance mode is wrong because privileged users could bypass it." }
          ],
          "keyTerms": [
            { "term": "S3 Object Lock", "def": "Write-once-read-many protection for S3 object versions." },
            { "term": "Compliance mode", "def": "An Object Lock mode no user can override until retention ends." },
            { "term": "AWS CloudTrail", "def": "Records API activity in AWS accounts." },
            { "term": "AWS Config", "def": "Records resource configuration and evaluates compliance rules." },
            { "term": "Amazon Macie", "def": "Discovers sensitive data in S3 using machine learning and pattern matching." }
          ],
          "examTips": [
            "Find PII in S3 → Macie. Detect threats → GuardDuty. Audit API calls → CloudTrail.",
            "\"No one can delete, not even root\" → Object Lock compliance mode.",
            "Track configuration drift and compliance → AWS Config rules."
          ],
          "sources": [
            { "title": "Amazon S3 User Guide: Object Lock", "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html" },
            { "title": "AWS CloudTrail User Guide", "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html" },
            { "title": "Amazon Macie User Guide", "url": "https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "An application on Amazon EC2 must read objects from one S3 bucket. The security team bans long-term credentials on servers. What should the architect do?",
      "options": ["Make the bucket public and restrict it with a network ACL", "Embed the root user's keys in the AMI", "Store an IAM user's access keys in the application's config file", "Attach an IAM role with read access to the bucket through an instance profile"],
      "answer": [3],
      "explanation": "An instance profile gives the instance temporary credentials from STS that rotate automatically, with least-privilege access to one bucket. Access keys in a config file are long-term credentials, exactly what the team banned."
    },
    {
      "id": "d1-q2", "skill": "1.1.2", "type": "single", "difficulty": "medium",
      "question": "A company with 60 AWS accounts in AWS Organizations must make sure no one in any member account can disable AWS CloudTrail, including account administrators. Which solution requires the LEAST ongoing effort?",
      "options": ["Use AWS Config rules to restart CloudTrail when it stops", "Attach an IAM policy denying cloudtrail:StopLogging to every user", "Attach an SCP to the root OU that denies cloudtrail:StopLogging and cloudtrail:DeleteTrail", "Ask each account owner to enable MFA delete"],
      "answer": [2],
      "explanation": "An SCP at the root applies to every principal in every member account, including administrators, and cannot be removed from inside the account. Per-user IAM policies must be maintained in 60 accounts and an admin could simply detach them."
    },
    {
      "id": "d1-q3", "skill": "1.2.1", "type": "single", "difficulty": "medium",
      "question": "Web servers in a public subnet are attacked from a single IP address. The servers' security group allows HTTPS from 0.0.0.0/0. How can the team block that address quickly for the whole subnet?",
      "options": ["Move the servers to a private subnet", "Add a deny rule for the IP address to the subnet's network ACL", "Add a deny rule for the IP address to the security group", "Remove the internet gateway"],
      "answer": [1],
      "explanation": "Network ACLs support explicit deny rules and apply to the whole subnet. Security groups only have allow rules, so a 'deny' cannot be added there."
    },
    {
      "id": "d1-q4", "skill": "1.2.1", "type": "multi", "difficulty": "medium",
      "question": "Instances in private subnets must call Amazon DynamoDB and AWS Secrets Manager without traffic crossing the internet. Which TWO resources should be created? (Choose two.)",
      "options": ["A VPC peering connection to the DynamoDB VPC", "A NAT gateway in each private subnet", "An internet gateway", "An interface VPC endpoint for Secrets Manager", "A gateway VPC endpoint for DynamoDB"],
      "answer": [3, 4],
      "explanation": "DynamoDB (like S3) supports gateway endpoints; Secrets Manager is reached privately through an interface endpoint (PrivateLink). A NAT gateway still sends traffic to public service endpoints over the internet path, and there is no customer-visible DynamoDB VPC to peer with."
    },
    {
      "id": "d1-q5", "skill": "1.2.2", "type": "single", "difficulty": "easy",
      "question": "An online shop behind an Application Load Balancer sees SQL injection attempts and bursts of login requests from bots. Which service addresses both with managed rules and rate limits?",
      "options": ["Amazon GuardDuty", "AWS WAF on the ALB", "Amazon Inspector", "AWS Shield Standard"],
      "answer": [1],
      "explanation": "AWS WAF inspects HTTP requests and offers managed SQL injection rules and rate-based rules. Shield Standard defends against network-layer DDoS, not application-layer attacks like SQL injection."
    },
    {
      "id": "d1-q6", "skill": "1.2.2", "type": "single", "difficulty": "medium",
      "question": "Static assets are served from an S3 bucket through Amazon CloudFront. Users are bypassing CloudFront and downloading directly from the bucket URL. What should the architect do?",
      "options": ["Configure origin access control on the distribution and allow only CloudFront in the bucket policy", "Enable S3 Transfer Acceleration", "Add a network ACL to the bucket", "Turn on S3 versioning"],
      "answer": [0],
      "explanation": "With origin access control, CloudFront signs its requests and the bucket policy allows only that distribution, so the bucket can stay private. Transfer Acceleration speeds uploads; it does not restrict access."
    },
    {
      "id": "d1-q7", "skill": "1.3.1", "type": "single", "difficulty": "medium",
      "question": "A healthcare company must encrypt S3 data, control who can use the key, and show auditors every use of the key. Which option meets the requirements with the LEAST operational overhead?",
      "options": ["Client-side encryption with a library the team maintains", "SSE-KMS with a customer managed key", "SSE-C with keys stored on premises", "SSE-S3"],
      "answer": [1],
      "explanation": "SSE-KMS with a customer managed key gives a key policy you control and CloudTrail records of each use, while S3 does the encryption. SSE-S3 is simpler but offers no per-key access control or key-use audit."
    },
    {
      "id": "d1-q8", "skill": "1.3.1", "type": "single", "difficulty": "hard",
      "question": "An existing Amazon RDS for MySQL instance was created without encryption. The company now requires encryption at rest. What is the correct approach?",
      "options": ["Enable SSL connections in the parameter group", "Modify the instance and tick 'Enable encryption'", "Create an encrypted read replica and keep the source", "Create a snapshot, copy it with encryption enabled, and restore a new instance from the copy"],
      "answer": [3],
      "explanation": "Encryption cannot be enabled on an existing unencrypted RDS instance; the snapshot-copy-restore path produces an encrypted copy. SSL protects data in transit only, and you cannot create an encrypted read replica from an unencrypted source."
    },
    {
      "id": "d1-q9", "skill": "1.3.2", "type": "single", "difficulty": "easy",
      "question": "Compliance rules state that audit files in S3 must not be deleted or overwritten for five years by anyone, including the root user. Which feature meets this?",
      "options": ["S3 Object Lock in governance mode", "S3 Object Lock in compliance mode", "S3 versioning only", "An S3 lifecycle rule to Glacier Deep Archive"],
      "answer": [1],
      "explanation": "Compliance mode prevents deletion by every user until the retention date passes. Governance mode can be bypassed by users with special permission, so it does not meet 'including root'."
    },
    {
      "id": "d1-q10", "skill": "1.3.2", "type": "multi", "difficulty": "medium",
      "question": "A security team wants to (1) find buckets holding credit-card numbers and (2) know who changed a bucket policy last week. Which TWO services should they use? (Choose two.)",
      "options": ["Amazon Detective", "Amazon Inspector", "AWS Shield", "Amazon Macie", "AWS CloudTrail"],
      "answer": [3, 4],
      "explanation": "Macie discovers sensitive data such as card numbers in S3, and CloudTrail records the PutBucketPolicy API call with the caller's identity. Inspector scans for software vulnerabilities, not data content."
    },
    {
      "id": "d1-q11", "skill": "1.1.2", "type": "multi", "difficulty": "hard",
      "question": "A third-party monitoring vendor needs read-only access to CloudWatch metrics in a customer's account. Which TWO steps follow AWS best practice? (Choose two.)",
      "options": ["Require an external ID in the role's trust policy", "Attach AdministratorAccess so the vendor's tool never fails", "Create an IAM user for the vendor and email the access keys", "Create an IAM role that trusts the vendor's AWS account", "Share the root user password with the vendor"],
      "answer": [0, 3],
      "explanation": "A cross-account role gives the vendor temporary credentials, and the external ID protects against the confused-deputy problem. Emailing long-term access keys is the tempting shortcut but leaves credentials that must be rotated and can leak."
    },
    {
      "id": "d1-q12", "skill": "1.1.1", "type": "single", "difficulty": "medium",
      "question": "A developer's IAM policy allows s3:* on all resources, but the bucket policy contains an explicit Deny for s3:DeleteObject for everyone except the backup role. What happens when the developer tries to delete an object?",
      "options": ["The result depends on which policy was created first", "The delete is denied because an explicit deny overrides any allow", "The delete succeeds because the identity policy allows s3:*", "The delete succeeds only if MFA is used"],
      "answer": [1],
      "explanation": "In IAM policy evaluation an explicit Deny in any applicable policy always overrides an Allow. The broad s3:* allow is tempting, but it cannot beat the bucket policy's deny."
    }
  ]
};
