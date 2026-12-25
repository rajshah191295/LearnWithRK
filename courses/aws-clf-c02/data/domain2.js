/* People, companies and figures in scenarios are fictional examples. All explanations and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Security and Compliance",
  "weight": 30,
  "summary": "Domain 2 is the second-largest part of the exam and asks whether you understand who secures what in the AWS Cloud and which AWS tools help you do your part. It starts with the shared responsibility model, then covers governance and compliance (AWS Artifact, AWS Config, AWS CloudTrail, AWS Audit Manager), data protection (encryption, AWS KMS, AWS CloudHSM, AWS Certificate Manager, AWS Secrets Manager, Amazon Macie) and identity and access management (the root user, IAM users, groups, roles, policies and IAM Identity Center). It finishes with network and application protection and with the threat-detection services and help resources AWS offers. Think like the exam: most questions describe a need in plain words and ask you to name the one service or the one party (AWS or the customer) that matches it.",
  "objectives": [
    "Explain the difference between security OF the cloud (AWS) and security IN the cloud (the customer).",
    "Describe how the customer's share of responsibility changes between Amazon EC2, Amazon RDS, AWS Lambda and Amazon S3.",
    "Identify shared and inherited controls, such as patch management, configuration management and awareness training.",
    "Find AWS compliance reports and agreements in AWS Artifact and explain what they prove and what they do not.",
    "Tell AWS CloudTrail (who did what), AWS Config (how resources are configured over time), Amazon CloudWatch (how resources are performing) and AWS Audit Manager (collecting audit evidence) apart.",
    "Explain encryption at rest and in transit and choose between AWS KMS, AWS CloudHSM, AWS Certificate Manager, AWS Secrets Manager and Amazon Macie.",
    "Protect the root user and apply least privilege with IAM users, groups, roles and policies.",
    "Choose IAM roles or IAM Identity Center instead of long-term access keys where possible.",
    "Compare security groups and network ACLs and choose between AWS WAF, AWS Shield, AWS Firewall Manager and AWS Network Firewall.",
    "Match threat-detection needs to Amazon GuardDuty, Amazon Inspector, AWS Security Hub and Amazon Detective, and know where to find security help."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Understand the AWS shared responsibility model.",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Explain which security tasks belong to AWS and which belong to the customer, and how that split changes from service to service.",
          "title": "The Shared Responsibility Model",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "When you move a workload to AWS, security does not move entirely to AWS, and it does not stay entirely with you. AWS uses the **shared responsibility model** to describe the split. AWS is responsible for **security OF the cloud**: the physical data centers, the hardware, the global network and the software that runs the AWS services themselves. You, the customer, are responsible for **security IN the cloud**: your data, who can access it, how you configure the services you use and, for some services, the operating system and applications you install. A good way to remember it: AWS secures the building and the locks on the building; you decide who gets a key to your room and what you leave lying around inside it."
            },
            {
              "type": "h",
              "text": "What each side owns"
            },
            {
              "type": "table",
              "headers": [
                "AWS: security OF the cloud",
                "Customer: security IN the cloud"
              ],
              "rows": [
                [
                  "Physical security of data centers (guards, fences, badge access)",
                  "Customer data, including classifying it and deciding whether to encrypt it"
                ],
                [
                  "Hardware, servers, storage devices and their disposal",
                  "Identity and access management: users, roles, permissions, MFA"
                ],
                [
                  "Global network infrastructure (Regions, Availability Zones, edge locations)",
                  "Guest operating system patching on Amazon EC2"
                ],
                [
                  "The virtualization layer (hypervisor) that isolates customers",
                  "Firewall settings such as security groups and network ACLs"
                ],
                [
                  "Patching and running managed services such as Amazon RDS database engines",
                  "Application code and the configuration of each service you use"
                ]
              ]
            },
            {
              "type": "p",
              "text": "The line between the two sides is not fixed: it moves depending on how much of the stack AWS manages. With **Amazon EC2** (infrastructure as a service) you rent a virtual server, so you patch the guest operating system, install and update software, and configure the firewall. With **Amazon RDS** (a managed database) AWS patches the operating system and the database engine and runs backups, while you still control database users, network access and whether encryption is turned on. With abstracted or serverless services such as **AWS Lambda** and **Amazon S3**, AWS runs everything underneath, and your job shrinks to your code, your data, your access policies and settings like bucket permissions."
            },
            {
              "type": "ul",
              "items": [
                "**Amazon EC2:** you manage the guest OS, patches, applications, security groups and data.",
                "**Amazon RDS:** AWS manages the OS and database engine patches; you manage database accounts, network access, encryption settings and data.",
                "**AWS Lambda:** AWS manages servers, OS and runtime patching; you manage your function code, its permissions and the data it handles.",
                "**Amazon S3:** AWS manages the storage infrastructure; you manage bucket policies, public access settings, encryption choice and the objects themselves."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Data is always yours",
              "text": "No matter how managed a service is, **your data and who can access it** always remain your responsibility. A publicly readable S3 bucket is a customer configuration mistake, not an AWS failure."
            },
            {
              "type": "p",
              "text": "AWS also describes some controls as **inherited** (you get them fully from AWS, such as physical and environmental controls) and some as **shared**, where each side does the same kind of work at its own layer. **Patch management**: AWS patches the infrastructure, you patch your guest OS and applications. **Configuration management**: AWS configures its infrastructure devices, you configure your own operating systems, databases and applications. **Awareness and training**: AWS trains its employees, you train your own staff. Finally, some controls are **customer-specific**, such as routing data inside your own environments to meet a particular regulation."
            },
            {
              "type": "scenario",
              "situation": "A small accounting firm runs its client portal on Amazon EC2 and stores scanned documents in Amazon S3. A security review finds that the web server is missing several months of operating system updates, and that one S3 bucket allows public read access.",
              "question": "Who is responsible for fixing each problem?",
              "answer": "Both are the customer's responsibility. On EC2, patching the guest operating system is security IN the cloud, so the firm must apply the updates. The S3 bucket permission is a configuration setting the firm controls, so the firm must block public access. AWS is responsible only for the underlying hardware, network and the S3 service itself."
            }
          ],
          "keyTerms": [
            {
              "term": "Shared responsibility model",
              "def": "The AWS framework that splits security duties between AWS (security of the cloud) and the customer (security in the cloud)."
            },
            {
              "term": "Security OF the cloud",
              "def": "AWS's part: physical facilities, hardware, network, virtualization and the software that runs AWS services."
            },
            {
              "term": "Security IN the cloud",
              "def": "The customer's part: data, identities and permissions, configuration, guest OS and application security."
            },
            {
              "term": "Inherited control",
              "def": "A control the customer receives entirely from AWS, such as physical and environmental protection of data centers."
            },
            {
              "term": "Shared control",
              "def": "A control both parties perform at their own layer, such as patch management, configuration management and awareness training."
            },
            {
              "term": "Guest operating system",
              "def": "The operating system running on a customer's EC2 instance, which the customer patches and secures."
            }
          ],
          "examTips": [
            "If the question mentions physical security, hardware, data center staff or the hypervisor, the answer is AWS.",
            "If it mentions data, permissions, security groups, encryption choices or the guest OS on EC2, the answer is the customer.",
            "Moving from EC2 to RDS to Lambda reduces the customer's share, but never removes responsibility for data and access.",
            "Patching is a shared control: AWS patches infrastructure and managed services, the customer patches what it installs."
          ],
          "sources": [
            {
              "title": "Shared Responsibility Model",
              "url": "https://aws.amazon.com/compliance/shared-responsibility-model/"
            },
            {
              "title": "Overview of Amazon Web Services: Security and compliance",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/security-and-compliance.html"
            }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Understand AWS Cloud security, governance and compliance concepts.",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Locate AWS compliance information and choose the right AWS service for auditing, configuration tracking, monitoring and audit evidence.",
          "title": "Compliance, Governance and Auditing",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "Regulated organizations such as banks, hospitals and public agencies must prove to auditors that their systems meet specific standards. On AWS, that proof comes in two layers. AWS proves that **its** infrastructure is compliant, through independent audits and certifications such as ISO 27001, SOC 1/2/3 and PCI DSS. The customer then proves that **its own** workloads, built on top of that infrastructure, are configured and operated correctly. This mirrors the shared responsibility model: running on a compliant platform helps, but it does not make your application compliant automatically."
            },
            {
              "type": "h",
              "text": "Where to find compliance information"
            },
            {
              "type": "ul",
              "items": [
                "**AWS Artifact:** a free, self-service portal in the console for downloading AWS security and compliance **reports** (for example SOC and ISO reports) and for reviewing and accepting **agreements** such as the Business Associate Addendum (BAA) for HIPAA.",
                "**AWS Compliance Programs page:** lists the certifications, laws and frameworks AWS aligns with, by country and industry.",
                "**AWS Services in Scope by Compliance Program:** shows which individual services are covered by a given program, such as HIPAA or PCI DSS.",
                "**AWS Customer Compliance Guides and whitepapers:** explain how to map AWS controls to common frameworks."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Artifact = paperwork",
              "text": "If an auditor asks for AWS's SOC report or ISO certificate, or the legal team needs to accept a BAA, the answer is **AWS Artifact**. It provides documents about AWS; it does not scan or monitor your own resources."
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "Question it answers",
                "Typical use"
              ],
              "rows": [
                [
                  "AWS CloudTrail",
                  "Who did what, when, and from where?",
                  "Records API calls and account activity for auditing and investigations, for example who deleted a bucket."
                ],
                [
                  "AWS Config",
                  "How is this resource configured, and how has that changed? Is it compliant with my rules?",
                  "Tracks configuration history and evaluates resources against rules, such as 'all EBS volumes must be encrypted'."
                ],
                [
                  "Amazon CloudWatch",
                  "How are my resources and applications performing right now?",
                  "Collects metrics and logs, sets alarms, for example CPU above 80 percent."
                ],
                [
                  "AWS Audit Manager",
                  "How do I collect evidence for my audit?",
                  "Continuously gathers evidence from your AWS usage and maps it to frameworks to prepare audit-ready reports."
                ]
              ]
            },
            {
              "type": "p",
              "text": "These services are often confused because they all 'watch' your account. A simple way to separate them: **CloudTrail** is the security camera that records every action taken through the AWS APIs; **Config** is the inventory and rulebook that keeps a history of how each resource is set up and flags settings that break your rules; **CloudWatch** is the dashboard of gauges that shows performance and raises alarms; and **Audit Manager** is the assistant that collects all this evidence into the format an auditor wants."
            },
            {
              "type": "p",
              "text": "Many laws require certain data to stay inside a country or region. On AWS, **you choose the Region** where your data is stored, and AWS does not move your content out of that Region unless you configure it to (for example, by setting up cross-Region replication). This makes the Region choice a key compliance decision, alongside latency, price and service availability. Governance tools such as AWS Organizations policies can also restrict which Regions accounts are allowed to use."
            },
            {
              "type": "scenario",
              "situation": "A healthcare startup called MediLoom is preparing for an audit. The auditor wants AWS's SOC 2 report, a record of which employee changed an S3 bucket policy last Tuesday, and proof that every database in the account has encryption enabled.",
              "question": "Which AWS services provide each item?",
              "answer": "AWS Artifact provides the SOC 2 report. AWS CloudTrail shows which identity made the bucket policy change and when. AWS Config, with a rule that checks database encryption, shows whether every database is compliant. AWS Audit Manager could then gather this evidence into an audit-ready assessment."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS Artifact",
              "def": "Self-service portal for on-demand access to AWS compliance reports and for accepting agreements such as the HIPAA BAA."
            },
            {
              "term": "AWS CloudTrail",
              "def": "Records API calls and user activity in an AWS account for auditing, governance and investigation."
            },
            {
              "term": "AWS Config",
              "def": "Records resource configurations and their changes over time and evaluates them against rules."
            },
            {
              "term": "Amazon CloudWatch",
              "def": "Monitoring service for metrics, logs and alarms on AWS resources and applications."
            },
            {
              "term": "AWS Audit Manager",
              "def": "Continuously collects evidence from AWS usage and maps it to compliance frameworks to simplify audits."
            },
            {
              "term": "Data residency",
              "def": "The requirement that data be stored in a specific geographic location; on AWS, met by choosing the Region."
            }
          ],
          "examTips": [
            "'Download a compliance report' or 'accept a BAA' points to AWS Artifact.",
            "'Who made this API call' points to CloudTrail; 'what did this resource look like last month' or 'is it compliant with a rule' points to Config.",
            "CloudWatch is about performance and operational monitoring, not about who made a change.",
            "AWS keeps your data in the Region you choose; Region selection is how you meet data residency requirements."
          ],
          "sources": [
            {
              "title": "What is AWS Artifact?",
              "url": "https://docs.aws.amazon.com/artifact/latest/ug/what-is-aws-artifact.html"
            },
            {
              "title": "What is AWS CloudTrail?",
              "url": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html"
            },
            {
              "title": "What is AWS Config?",
              "url": "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html"
            }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Explain encryption at rest and in transit and choose the AWS service that protects keys, certificates, secrets or sensitive data.",
          "title": "Data Protection and Encryption",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Data protection on AWS rests on one simple idea: if someone gets hold of your data without permission, it should be unreadable to them. That is what **encryption** does. AWS talks about two states. **Encryption at rest** protects data while it is stored, for example on an Amazon EBS volume, in an S3 bucket or in an RDS database. **Encryption in transit** protects data while it moves across a network, usually with TLS (the 'https' you see in a browser). Under the shared responsibility model, AWS provides the encryption features, but turning them on and managing access to keys is generally the customer's job."
            },
            {
              "type": "h",
              "text": "The data protection services"
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "What it does",
                "Pick it when..."
              ],
              "rows": [
                [
                  "AWS Key Management Service (AWS KMS)",
                  "Creates and manages encryption keys; integrated with most AWS services; every key use can be logged in CloudTrail.",
                  "You need managed encryption keys for S3, EBS, RDS and other services."
                ],
                [
                  "AWS CloudHSM",
                  "Gives you dedicated, single-tenant hardware security modules (HSMs) in the AWS Cloud that you control.",
                  "Regulations require keys in dedicated hardware under your exclusive control."
                ],
                [
                  "AWS Certificate Manager (ACM)",
                  "Provisions, manages and renews SSL/TLS certificates for AWS services such as load balancers and CloudFront.",
                  "You need HTTPS for a website and want automatic certificate renewal."
                ],
                [
                  "AWS Secrets Manager",
                  "Stores, retrieves and automatically rotates secrets such as database passwords and API keys.",
                  "Applications must not hard-code credentials and you want rotation."
                ],
                [
                  "Amazon Macie",
                  "Uses machine learning and pattern matching to discover and report sensitive data such as personal information in Amazon S3.",
                  "You need to find where PII is stored across many S3 buckets."
                ]
              ]
            },
            {
              "type": "p",
              "text": "AWS KMS and AWS CloudHSM both deal with keys, which makes them a favourite exam comparison. **AWS KMS** is a fully managed, multi-tenant service and the default answer for most encryption needs, because it plugs directly into services like S3 and EBS with a few clicks. **AWS CloudHSM** is chosen when a regulation or internal policy demands a dedicated hardware device that only you control. Both are about keys, while **ACM** is about certificates for encrypting traffic in transit, and **Secrets Manager** is about credentials your applications use."
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Macie finds, it does not encrypt",
              "text": "Amazon Macie discovers and classifies sensitive data in S3 and raises findings, for example a bucket full of credit card numbers that is publicly accessible. It does not encrypt data itself; you would use KMS-based encryption and access controls to fix what Macie finds."
            },
            {
              "type": "h",
              "text": "Good habits for protecting data"
            },
            {
              "type": "ul",
              "items": [
                "Turn on default encryption for storage services and use KMS keys where you need control and audit logs.",
                "Use HTTPS/TLS endpoints and ACM certificates for anything that travels over a network.",
                "Keep passwords and API keys in Secrets Manager instead of in code or configuration files.",
                "Run Macie regularly on S3 to find sensitive data stored in places it should not be.",
                "Restrict who can use or manage keys with IAM and key policies."
              ]
            },
            {
              "type": "scenario",
              "situation": "An online retailer called LanternMart stores order records in Amazon RDS and customer uploads in Amazon S3. Its developers currently keep the database password in a configuration file in the code repository, and the security lead suspects some uploads contain passport scans.",
              "question": "Which services should LanternMart use to address both concerns?",
              "answer": "Move the database password into AWS Secrets Manager, which stores it securely and can rotate it automatically, so it no longer lives in the code. Run Amazon Macie on the S3 buckets to discover and report objects that contain sensitive personal data such as passport numbers, then protect them with encryption and tighter access."
            }
          ],
          "keyTerms": [
            {
              "term": "Encryption at rest",
              "def": "Encrypting stored data, such as data on disks, in databases or in S3 buckets."
            },
            {
              "term": "Encryption in transit",
              "def": "Encrypting data while it moves over a network, typically with TLS."
            },
            {
              "term": "AWS KMS",
              "def": "Managed service to create, control and audit encryption keys used by AWS services and applications."
            },
            {
              "term": "AWS CloudHSM",
              "def": "Dedicated, single-tenant hardware security modules in the AWS Cloud under the customer's exclusive control."
            },
            {
              "term": "AWS Certificate Manager",
              "def": "Service that provisions, deploys and renews SSL/TLS certificates for AWS resources."
            },
            {
              "term": "AWS Secrets Manager",
              "def": "Service that stores and automatically rotates credentials, API keys and other secrets."
            },
            {
              "term": "Amazon Macie",
              "def": "Service that uses machine learning to discover and protect sensitive data stored in Amazon S3."
            }
          ],
          "examTips": [
            "Default answer for 'manage encryption keys' is AWS KMS; choose CloudHSM only when the question stresses dedicated hardware or exclusive control.",
            "SSL/TLS certificates point to AWS Certificate Manager.",
            "Database passwords with automatic rotation point to AWS Secrets Manager.",
            "'Find PII in S3' points to Amazon Macie."
          ],
          "sources": [
            {
              "title": "AWS Key Management Service Developer Guide",
              "url": "https://docs.aws.amazon.com/kms/latest/developerguide/overview.html"
            },
            {
              "title": "What is AWS Secrets Manager?",
              "url": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html"
            },
            {
              "title": "What is Amazon Macie?",
              "url": "https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html"
            }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Identify AWS access management capabilities.",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Protect the root user and grant least-privilege access with IAM users, groups, roles, policies, MFA and IAM Identity Center.",
          "title": "Identity and Access Management (IAM)",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Access management answers two questions: **who are you** (authentication) and **what are you allowed to do** (authorization). On AWS, the central service for this is **AWS Identity and Access Management (IAM)**, which is free and global. Every AWS account starts with a single **root user**, the email address and password used to create the account. The root user has complete, unrestricted access to everything in the account, including billing and closing the account, which is exactly why it must be protected and almost never used."
            },
            {
              "type": "h",
              "text": "Protecting the root user"
            },
            {
              "type": "ul",
              "items": [
                "Enable **multi-factor authentication (MFA)** on the root user immediately.",
                "Do **not** create access keys for the root user; delete any that exist.",
                "Create an administrative identity for daily work and lock the root credentials away.",
                "Use the root user only for the few tasks that require it, such as changing account settings like the root email, closing the account, changing the AWS Support plan or restoring IAM permissions if the only administrator is locked out."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Identity or object",
                "What it is",
                "Typical use"
              ],
              "rows": [
                [
                  "IAM user",
                  "A person or application with long-term credentials (a password and/or access keys).",
                  "Legacy or special cases; AWS now prefers federation and roles for people."
                ],
                [
                  "IAM group",
                  "A collection of IAM users; permissions attached to the group apply to every member.",
                  "Give all developers the same permissions in one place."
                ],
                [
                  "IAM role",
                  "An identity with permissions but no long-term credentials; it is assumed and gives temporary credentials.",
                  "Let an EC2 instance or Lambda function call S3; give access across accounts or to federated users."
                ],
                [
                  "IAM policy",
                  "A JSON document that allows or denies actions on resources.",
                  "Define exactly what an identity can do, following least privilege."
                ]
              ]
            },
            {
              "type": "p",
              "text": "IAM policies are written in **JSON** and list an Effect (Allow or Deny), Actions (such as s3:GetObject) and Resources. By default everything is denied, and an explicit Deny always wins over an Allow. The guiding rule is the **principle of least privilege**: grant only the permissions needed to do a job, nothing more. AWS managed policies are a quick way to start, and you can tighten them over time with customer managed policies."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Roles beat access keys",
              "text": "When an application on EC2 or Lambda needs AWS access, attach an **IAM role** rather than storing **access keys** on the server. Roles provide temporary credentials that rotate automatically, so there is nothing long-lived to leak. Access keys (an access key ID plus a secret access key) are for programmatic access and should be rare, rotated and never shared or committed to code."
            },
            {
              "type": "p",
              "text": "For people, AWS recommends **AWS IAM Identity Center** (the successor to AWS Single Sign-On). It gives workforce users one sign-in to all the AWS accounts in an AWS Organization and to business applications, and it can connect to an existing identity provider such as Microsoft Active Directory or another SAML 2.0 provider. This is called **federation**: users sign in with their corporate identity and receive temporary access, so you do not have to create and manage separate IAM users in every account. For credentials that applications need, such as database passwords, store them in AWS Secrets Manager rather than in code."
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems has 40 engineers spread across five AWS accounts. Today each engineer has a separate IAM user with a password in every account, and two engineers still use the root user for daily administration.",
              "question": "What should Sakura Systems change?",
              "answer": "Enable MFA on the root user, remove any root access keys and stop using root for daily work. Set up AWS IAM Identity Center connected to the company directory so engineers sign in once and get role-based, temporary access to each account, with permission sets that follow least privilege. Then remove the old per-account IAM users."
            }
          ],
          "keyTerms": [
            {
              "term": "Root user",
              "def": "The identity created with the AWS account; it has full access and should be secured with MFA and used only for root-only tasks."
            },
            {
              "term": "IAM user",
              "def": "An identity with long-term credentials for a person or application in one AWS account."
            },
            {
              "term": "IAM group",
              "def": "A set of IAM users that share the permissions attached to the group."
            },
            {
              "term": "IAM role",
              "def": "An identity that is assumed to receive temporary credentials; used by AWS services, other accounts and federated users."
            },
            {
              "term": "IAM policy",
              "def": "A JSON document that allows or denies specific actions on specific resources."
            },
            {
              "term": "Principle of least privilege",
              "def": "Granting only the minimum permissions needed to perform a task."
            },
            {
              "term": "Multi-factor authentication (MFA)",
              "def": "Requiring a second factor, such as a code from a device, in addition to a password."
            },
            {
              "term": "AWS IAM Identity Center",
              "def": "Service for single sign-on to multiple AWS accounts and applications, with federation to existing identity providers."
            }
          ],
          "examTips": [
            "First things to do with a new account: enable MFA on the root user and stop using it for everyday tasks.",
            "An AWS service (EC2, Lambda) needing access to another service means an IAM role, not access keys.",
            "Many accounts plus single sign-on or a corporate directory means AWS IAM Identity Center.",
            "Groups contain users only; a group cannot contain another group, and roles are not placed in groups."
          ],
          "sources": [
            {
              "title": "What is IAM?",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html"
            },
            {
              "title": "Tasks that require root user credentials",
              "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-tasks.html"
            },
            {
              "title": "What is IAM Identity Center?",
              "url": "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html"
            }
          ]
        }
      ]
    },
    {
      "id": "2.4",
      "title": "Identify components and resources for security.",
      "lessons": [
        {
          "id": "2.4.1",
          "skill": "Compare security groups and network ACLs and choose the right AWS service to protect networks and web applications.",
          "title": "Network and Application Protection",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "AWS gives you several layers of protection for traffic flowing to and from your resources. Inside an Amazon VPC, two built-in virtual firewalls control traffic: **security groups** and **network ACLs**. On top of these, managed services protect web applications from common attacks (AWS WAF), absorb distributed denial-of-service attacks (AWS Shield), filter traffic for a whole VPC (AWS Network Firewall) and let you manage all these rules centrally across many accounts (AWS Firewall Manager). Using several layers together is called **defense in depth**."
            },
            {
              "type": "h",
              "text": "Security groups vs network ACLs"
            },
            {
              "type": "table",
              "headers": [
                "Feature",
                "Security group",
                "Network ACL"
              ],
              "rows": [
                [
                  "Applies to",
                  "Instance level (elastic network interfaces)",
                  "Subnet level"
                ],
                [
                  "State",
                  "Stateful: return traffic is allowed automatically",
                  "Stateless: return traffic must be allowed explicitly"
                ],
                [
                  "Rule types",
                  "Allow rules only",
                  "Allow and deny rules"
                ],
                [
                  "Rule evaluation",
                  "All rules evaluated together",
                  "Rules evaluated in number order, first match wins"
                ],
                [
                  "Default",
                  "Denies all inbound, allows all outbound",
                  "Default NACL allows all inbound and outbound"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Need to block one IP address?",
              "text": "Security groups cannot deny traffic, they can only allow it. To explicitly **block** a specific IP address range at the subnet level, use a **network ACL** deny rule, or AWS WAF for web traffic."
            },
            {
              "type": "h",
              "text": "Managed protection services"
            },
            {
              "type": "ul",
              "items": [
                "**AWS WAF:** a web application firewall for CloudFront, Application Load Balancer, API Gateway and similar; filters HTTP(S) requests to block SQL injection, cross-site scripting, bad bots or requests from certain countries or IPs.",
                "**AWS Shield Standard:** automatic, no-cost protection against common network and transport layer DDoS attacks for all AWS customers.",
                "**AWS Shield Advanced:** a paid service with enhanced DDoS detection and mitigation, access to the AWS Shield Response Team and cost protection against scaling charges caused by an attack.",
                "**AWS Network Firewall:** a managed, stateful network firewall and intrusion prevention service that filters traffic at the VPC level.",
                "**AWS Firewall Manager:** centrally configures and enforces WAF rules, Shield Advanced protections, security groups and Network Firewall policies across all accounts in AWS Organizations."
              ]
            },
            {
              "type": "p",
              "text": "The exam often describes an attack and asks which service helps. Floods of traffic meant to overwhelm a site point to **AWS Shield**; malicious requests hidden inside normal-looking web traffic, such as SQL injection, point to **AWS WAF**. If the question stresses managing rules consistently across dozens of accounts, the answer is **AWS Firewall Manager**. Remember that Shield Standard is already on for everyone at no extra cost, so a question asking what extra protection to buy for a high-profile site under repeated DDoS attacks is pointing to Shield Advanced."
            },
            {
              "type": "scenario",
              "situation": "A ticketing startup called PaperKite runs its website behind Amazon CloudFront and an Application Load Balancer. During a big concert sale, logs show thousands of requests containing SQL injection strings, and the company also worries about large DDoS attacks on sale days.",
              "question": "Which services should PaperKite use?",
              "answer": "Attach AWS WAF to CloudFront or the load balancer with rules that block SQL injection patterns. Shield Standard already protects against common DDoS attacks at no extra cost; because the site is business-critical and a target on sale days, PaperKite could subscribe to Shield Advanced for enhanced mitigation, expert response team support and cost protection."
            }
          ],
          "keyTerms": [
            {
              "term": "Security group",
              "def": "Stateful virtual firewall at the instance level that supports allow rules only."
            },
            {
              "term": "Network ACL",
              "def": "Stateless firewall at the subnet level that supports allow and deny rules evaluated in order."
            },
            {
              "term": "AWS WAF",
              "def": "Web application firewall that filters HTTP(S) requests to protect against common web exploits."
            },
            {
              "term": "AWS Shield",
              "def": "DDoS protection service; Standard is automatic and free, Advanced is paid and adds enhanced protection and support."
            },
            {
              "term": "AWS Firewall Manager",
              "def": "Service to centrally manage firewall rules and protections across accounts in AWS Organizations."
            },
            {
              "term": "AWS Network Firewall",
              "def": "Managed stateful network firewall and intrusion prevention service for VPCs."
            },
            {
              "term": "Defense in depth",
              "def": "Using multiple layers of security controls so one failure does not expose the system."
            }
          ],
          "examTips": [
            "Stateful + instance level = security group; stateless + subnet level = network ACL.",
            "Only network ACLs can explicitly deny traffic; security groups allow only.",
            "SQL injection or cross-site scripting points to AWS WAF; DDoS points to AWS Shield.",
            "Central rule management across many accounts points to AWS Firewall Manager."
          ],
          "sources": [
            {
              "title": "Control traffic to your AWS resources using security groups",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html"
            },
            {
              "title": "Control subnet traffic with network access control lists",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html"
            },
            {
              "title": "AWS WAF, AWS Firewall Manager, and AWS Shield Advanced Developer Guide",
              "url": "https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html"
            }
          ]
        },
        {
          "id": "2.4.2",
          "skill": "Match threat-detection and vulnerability needs to the right AWS service and know where to find security help and third-party products.",
          "title": "Threat Detection and Security Resources",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Firewalls keep known-bad traffic out, but you also need to notice when something suspicious happens inside your account, find weaknesses before attackers do and investigate incidents. AWS offers a family of managed security services for this. Each one has a clear job, and the exam rewards you for keeping them apart. Most of them need little setup: you turn them on, and they start analysing data your account already produces, such as CloudTrail logs, VPC Flow Logs and DNS logs."
            },
            {
              "type": "h",
              "text": "Who does what"
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "Job",
                "Example finding"
              ],
              "rows": [
                [
                  "Amazon GuardDuty",
                  "Intelligent threat detection: continuously analyses logs using machine learning and threat intelligence.",
                  "An EC2 instance is communicating with a known cryptocurrency-mining server."
                ],
                [
                  "Amazon Inspector",
                  "Automated vulnerability management: scans EC2 instances, container images and Lambda functions for software vulnerabilities and unintended network exposure.",
                  "A container image includes a library with a critical known CVE."
                ],
                [
                  "AWS Security Hub",
                  "Central view of security posture: aggregates findings from GuardDuty, Inspector, Macie and partners and runs best-practice checks.",
                  "A single dashboard shows 23 high-severity findings across all accounts."
                ],
                [
                  "Amazon Detective",
                  "Investigation: builds a linked graph of activity so you can find the root cause of a finding.",
                  "Shows which IP addresses and users were involved before and after a GuardDuty alert."
                ],
                [
                  "AWS Trusted Advisor",
                  "Best-practice checks, including security checks.",
                  "Root user has no MFA; a security group allows unrestricted access to port 22."
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Detect, find, collect, investigate",
              "text": "A memory hook: **GuardDuty detects** threats, **Inspector finds** vulnerabilities, **Security Hub collects** findings in one place, and **Detective investigates** the root cause."
            },
            {
              "type": "h",
              "text": "Security help and resources"
            },
            {
              "type": "ul",
              "items": [
                "**AWS Marketplace:** a digital catalog where you can buy and deploy third-party security products, such as firewalls, endpoint protection and SIEM tools, often billed through your AWS bill.",
                "**AWS Security Center (aws.amazon.com/security):** AWS's hub for security services, best practices, compliance information and security bulletins.",
                "**AWS Knowledge Center and AWS re:Post:** answers to common questions, including many security how-tos.",
                "**AWS Security Blog and documentation:** guidance, new features and best-practice articles.",
                "**AWS Trust & Safety (Abuse) team:** contact them to report AWS resources being used for abusive or illegal purposes, such as spam, phishing, port scanning or DDoS from AWS IP addresses."
              ]
            },
            {
              "type": "p",
              "text": "Trusted Advisor deserves a note: a core set of security checks (such as MFA on the root user, S3 bucket permissions and open security group ports) is available to all customers, while the full set of checks across all categories comes with the Business support plan and higher. Because AWS updates which checks come with which plan, check the current AWS Support plans page rather than memorising exact lists."
            },
            {
              "type": "scenario",
              "situation": "A regional bank enables several AWS security services. One morning it receives an alert that an EC2 instance is making DNS requests to a domain linked to malware. The security team wants to understand which users and IP addresses were involved, and the CISO wants one dashboard of all security findings across 30 accounts.",
              "question": "Which services are at work here?",
              "answer": "Amazon GuardDuty raised the alert by analysing DNS logs against threat intelligence. Amazon Detective helps the team investigate the related users, IP addresses and timeline. AWS Security Hub gives the CISO a single aggregated view of findings across all accounts."
            }
          ],
          "keyTerms": [
            {
              "term": "Amazon GuardDuty",
              "def": "Threat detection service that monitors logs for malicious or unauthorized activity using machine learning and threat intelligence."
            },
            {
              "term": "Amazon Inspector",
              "def": "Automated vulnerability management service for EC2 instances, container images and Lambda functions."
            },
            {
              "term": "AWS Security Hub",
              "def": "Service that aggregates and prioritizes security findings and runs automated best-practice checks across accounts."
            },
            {
              "term": "Amazon Detective",
              "def": "Service that analyses and visualizes security data to investigate the root cause of findings."
            },
            {
              "term": "AWS Trusted Advisor",
              "def": "Service that inspects your account and recommends improvements, including security checks."
            },
            {
              "term": "AWS Marketplace",
              "def": "Curated catalog of third-party software, including security products, that runs on AWS."
            },
            {
              "term": "AWS Trust & Safety team",
              "def": "The AWS team that handles reports of abuse originating from AWS resources."
            }
          ],
          "examTips": [
            "Suspicious activity or compromised instances in your account: Amazon GuardDuty.",
            "Software vulnerabilities (CVEs) in EC2, containers or Lambda: Amazon Inspector.",
            "One place to see findings from many services and accounts: AWS Security Hub.",
            "Abuse coming from an AWS IP address (spam, attacks) is reported to the AWS Trust & Safety team."
          ],
          "sources": [
            {
              "title": "What is Amazon GuardDuty?",
              "url": "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html"
            },
            {
              "title": "What is Amazon Inspector?",
              "url": "https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html"
            },
            {
              "title": "What is AWS Security Hub?",
              "url": "https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub.html"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q01",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A nonprofit called GreenTrail moves its donor website to AWS. The board asks which security task AWS, not GreenTrail, is responsible for. Which task belongs to AWS?",
      "options": [
        "Configuring security group rules for the web servers",
        "Deciding which staff members can read donor records",
        "Physically securing the data centers that host the servers",
        "Encrypting the donor database before it is stored"
      ],
      "answer": [
        2
      ],
      "explanation": "Physical security of data centers is part of security OF the cloud, which AWS owns. Security group rules, access decisions and encryption choices are all configuration and data decisions that stay with the customer, even though AWS provides the tools to carry them out."
    },
    {
      "id": "d2-q02",
      "skill": "2.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A logistics company runs a reporting application on Amazon EC2 instances. Under the shared responsibility model, which tasks are the company's responsibility? (Choose two.)",
      "options": [
        "Maintaining the hypervisor that isolates instances",
        "Applying security patches to the guest operating system",
        "Replacing failed disks in the underlying servers",
        "Configuring the security groups attached to the instances",
        "Securing the network cabling between Availability Zones"
      ],
      "answer": [
        1,
        3
      ],
      "explanation": "On EC2 the customer manages the guest operating system, including patches, and configures firewall settings such as security groups. The hypervisor, physical disks and network infrastructure between Availability Zones are part of the infrastructure AWS secures, so those options are AWS responsibilities."
    },
    {
      "id": "d2-q03",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer moves its self-managed database from Amazon EC2 to Amazon RDS. How does this change the retailer's security responsibilities?",
      "options": [
        "AWS now patches the database engine and OS, but the retailer still manages database access and its data",
        "AWS now takes full responsibility for the data, including who can query it",
        "Nothing changes, because databases are always fully the customer's responsibility",
        "The retailer now patches the database engine, while AWS manages database user accounts"
      ],
      "answer": [
        0
      ],
      "explanation": "With a managed service like Amazon RDS, AWS takes over patching of the operating system and database engine, which shrinks the customer's share. The customer is still responsible for data, database users and network access, so AWS never takes full responsibility for who can query the data."
    },
    {
      "id": "d2-q04",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An external auditor asks a fintech startup for a copy of AWS's latest SOC 2 report. Where can the startup get it?",
      "options": [
        "AWS Config",
        "AWS Audit Manager",
        "AWS Trusted Advisor",
        "AWS Artifact"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Artifact is the self-service portal for downloading AWS compliance reports such as SOC and ISO reports and for accepting agreements like the BAA. AWS Audit Manager is tempting because it helps with audits, but it collects evidence about the customer's own AWS usage rather than providing AWS's third-party audit reports."
    },
    {
      "id": "d2-q05",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A security manager at Sakura Systems discovers that an Amazon S3 bucket was deleted over the weekend and needs to find out which identity made the request and from which IP address. Which AWS service provides this information?",
      "options": [
        "Amazon CloudWatch",
        "AWS CloudTrail",
        "AWS Config",
        "Amazon Inspector"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS CloudTrail records API calls, including the identity that made each call, the time and the source IP address. AWS Config tracks how resources are configured and how that changes, but it is not the tool for identifying who made an API call; CloudWatch focuses on performance metrics, logs and alarms."
    },
    {
      "id": "d2-q06",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A payments company must store its encryption keys in dedicated, single-tenant hardware security modules that only the company controls. Which AWS service meets this requirement?",
      "options": [
        "AWS Secrets Manager",
        "AWS Key Management Service (AWS KMS)",
        "AWS CloudHSM",
        "AWS Certificate Manager"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS CloudHSM provides dedicated, single-tenant hardware security modules under the customer's exclusive control. AWS KMS also manages keys and is the usual default, but it is a managed multi-tenant service, so it does not satisfy a strict dedicated-hardware requirement."
    },
    {
      "id": "d2-q07",
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A media company called BrightReel wants to stop storing database passwords in its application code and also needs to find which of its 200 Amazon S3 buckets contain personal information. Which AWS services should it use? (Choose two.)",
      "options": [
        "AWS Secrets Manager",
        "AWS Certificate Manager",
        "Amazon GuardDuty",
        "AWS Artifact",
        "Amazon Macie"
      ],
      "answer": [
        0,
        4
      ],
      "explanation": "AWS Secrets Manager stores credentials such as database passwords and can rotate them automatically, so they no longer live in code. Amazon Macie discovers and reports sensitive data like personal information in S3. Certificate Manager handles SSL/TLS certificates, and GuardDuty detects threats rather than classifying data."
    },
    {
      "id": "d2-q08",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A founder has just created a new AWS account using a personal email address. What is the BEST first step to secure the account's root user?",
      "options": [
        "Enable multi-factor authentication (MFA) on the root user",
        "Create access keys for the root user and store them safely",
        "Share the root password with a trusted co-founder as a backup",
        "Use the root user for daily work so activity is easy to track"
      ],
      "answer": [
        0
      ],
      "explanation": "Enabling MFA on the root user is one of the first recommended steps because the root user has unrestricted access. Creating root access keys might sound safe if they are stored carefully, but AWS recommends not creating root access keys at all; daily work should use other identities."
    },
    {
      "id": "d2-q09",
      "skill": "2.3.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "An application running on Amazon EC2 needs to read files from an Amazon S3 bucket. The security team wants to avoid long-term credentials and grant no more access than necessary. Which actions should the team take? (Choose two.)",
      "options": [
        "Store an IAM user's access keys in a file on the instance",
        "Attach the AdministratorAccess policy so the application never fails",
        "Attach an IAM role to the EC2 instance",
        "Grant only read permissions on that specific bucket in the role's policy",
        "Sign in to the application with the root user credentials"
      ],
      "answer": [
        2,
        3
      ],
      "explanation": "An IAM role gives the instance temporary credentials that rotate automatically, and limiting the role's policy to read access on that one bucket follows least privilege. Storing access keys on the instance creates long-term credentials that can leak, and AdministratorAccess grants far more than the application needs."
    },
    {
      "id": "d2-q10",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A consulting firm has 300 employees who need access to 25 AWS accounts in its AWS Organization. Employees already sign in to a corporate identity provider, and the firm wants one sign-in experience without creating IAM users in each account. Which solution fits BEST?",
      "options": [
        "Create one IAM user per employee in every account and add them to groups",
        "Share a small number of IAM users between teams in each account",
        "Create IAM groups in the management account and add every account to them",
        "Use AWS IAM Identity Center federated with the corporate identity provider"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS IAM Identity Center provides single sign-on to multiple accounts in an AWS Organization and can federate with an existing identity provider, so employees use their corporate sign-in. Creating IAM users in every account is possible but hard to manage at this scale, and IAM groups can contain only users, not accounts."
    },
    {
      "id": "d2-q11",
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A network engineer must block all traffic from a specific range of IP addresses to every instance in a subnet. Which AWS feature allows an explicit deny rule at the subnet level?",
      "options": [
        "Security group",
        "Network access control list (network ACL)",
        "IAM policy",
        "AWS Shield Standard"
      ],
      "answer": [
        1
      ],
      "explanation": "Network ACLs operate at the subnet level and support both allow and deny rules, so they can block a specific IP range. Security groups are tempting because they also filter traffic, but they work at the instance level and support allow rules only, so they cannot explicitly deny an address range."
    },
    {
      "id": "d2-q12",
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "hard",
      "question": "An online learning platform called Kumo Academy runs its website behind Amazon CloudFront. Attackers keep sending requests that contain SQL injection strings in the query parameters. Which service should the company use to filter these requests?",
      "options": [
        "AWS Shield Standard",
        "Amazon Inspector",
        "AWS WAF",
        "Network ACLs on the origin subnet"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS WAF inspects HTTP(S) requests and can block common web exploits such as SQL injection, and it integrates with Amazon CloudFront. AWS Shield Standard protects against network and transport layer DDoS attacks, not malicious content inside web requests, and network ACLs filter by IP and port rather than request content."
    },
    {
      "id": "d2-q13",
      "skill": "2.4.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A gaming studio wants a service that continuously monitors its AWS account and alerts it when an EC2 instance starts communicating with known malicious IP addresses. Which service should it enable?",
      "options": [
        "Amazon GuardDuty",
        "Amazon Detective",
        "AWS Artifact",
        "AWS Certificate Manager"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon GuardDuty is a threat detection service that analyses logs with machine learning and threat intelligence to flag activity such as communication with malicious IPs. Amazon Detective helps investigate the root cause after a finding exists, but it is not the service that continuously detects and raises those threats."
    },
    {
      "id": "d2-q14",
      "skill": "2.4.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A regional bank's security team wants to scan its container images and Lambda functions for known software vulnerabilities and then see those findings, together with findings from other security services, in one central dashboard across all accounts. Which services should it use? (Choose two.)",
      "options": [
        "AWS Firewall Manager",
        "Amazon Inspector",
        "Amazon Macie",
        "AWS Audit Manager",
        "AWS Security Hub"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Amazon Inspector scans EC2 instances, container images and Lambda functions for software vulnerabilities, and AWS Security Hub aggregates findings from Inspector and other services into one view across accounts. Amazon Macie looks for sensitive data in S3, not software vulnerabilities, and Firewall Manager manages firewall rules rather than collecting findings."
    }
  ]
};
