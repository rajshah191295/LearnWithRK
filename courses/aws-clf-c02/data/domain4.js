/* People, companies and figures in scenarios are fictional examples. All explanations and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Billing, Pricing, and Support",
  "weight": 12,
  "summary": "Domain 4 checks that you can talk about money and help on AWS with confidence. You need to match a workload to the right purchase option (On-Demand, Savings Plans, Reserved Instances, Spot, Dedicated options and Capacity Reservations), understand what drives a bill such as outbound data transfer, and know what the AWS Free Tier offers. You also need to pick the right billing tool for a job (Budgets, Cost Explorer, Data Exports and the Cost and Usage Report, the Pricing Calculator, Cost Anomaly Detection, consolidated billing and cost allocation tags) and the right source of help, from AWS Support plans and the Technical Account Manager to re:Post, Partners and AWS Marketplace. Think like the exam: most questions describe a business need in one or two sentences and ask which option or tool fits it best.",
  "objectives": [
    "Compare On-Demand, Reserved Instances, Savings Plans and Spot Instances and choose the best fit for a described workload.",
    "Explain the differences between Standard and Convertible Reserved Instances, the term lengths and payment options, and regional versus zonal scope.",
    "Distinguish Dedicated Hosts from Dedicated Instances and explain when On-Demand Capacity Reservations are useful.",
    "Describe how data transfer is charged at a high level and name the three kinds of AWS Free Tier offers.",
    "Choose between AWS Budgets, AWS Cost Explorer, AWS Data Exports / Cost and Usage Report, AWS Pricing Calculator and AWS Cost Anomaly Detection for a given cost question.",
    "Explain the benefits of AWS Organizations consolidated billing and how cost allocation tags show who spends what.",
    "Compare the AWS Support plans at a high level, including response-time tiers, the Technical Account Manager, the Concierge Support team and Trusted Advisor access.",
    "Identify the right non-Support resource for a need: re:Post, Knowledge Center, documentation, Prescriptive Guidance, whitepapers, AWS Partners, AWS Marketplace, AWS Professional Services and AWS Training and Certification.",
    "Know how to report abuse of AWS resources to AWS Trust & Safety."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Compare AWS pricing models and choose the right one for a workload",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Choose the right AWS purchase option (On-Demand, Reserved Instances, Savings Plans, Spot, Dedicated options, Capacity Reservations) and explain data transfer charges and the Free Tier.",
          "title": "Pricing Models: On-Demand, Savings Plans, Reserved Instances, Spot and More",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "AWS sells the same compute capacity in several ways, and the price you pay depends mostly on **how much commitment and flexibility you offer AWS in return**. If you promise nothing, you pay the full On-Demand rate. If you commit to steady usage for one or three years, you get a large discount. If you can tolerate being interrupted, you can use spare capacity for the deepest discount of all. The exam rarely asks for numbers; it asks you to read a short description of a workload (steady, spiky, short-term, interruptible, licence-bound) and pick the option that fits."
            },
            {
              "type": "h",
              "text": "The main purchase options"
            },
            {
              "type": "table",
              "headers": [
                "Option",
                "How it works",
                "Best for"
              ],
              "rows": [
                [
                  "On-Demand",
                  "Pay per second or per hour for what you run. No commitment, no upfront payment, stop any time.",
                  "Short-term, spiky or unpredictable workloads; new applications; testing."
                ],
                [
                  "Savings Plans",
                  "Commit to a steady amount of spend per hour (for example, a set dollar amount per hour) for 1 or 3 years; usage up to that amount is billed at a lower rate.",
                  "Steady usage where you want discounts but also flexibility to change instance type, Region or service."
                ],
                [
                  "Reserved Instances (RIs)",
                  "Commit to a specific instance configuration for 1 or 3 years in exchange for a discount.",
                  "Steady, predictable workloads that will not change much, such as a database server that runs all the time."
                ],
                [
                  "Spot Instances",
                  "Use spare EC2 capacity at a steep discount. AWS can reclaim the instance with a two-minute warning.",
                  "Fault-tolerant, flexible jobs: batch processing, rendering, big data, CI/CD test runs."
                ],
                [
                  "Dedicated Hosts",
                  "A whole physical server for your use, with visibility of sockets and cores.",
                  "Bring-your-own-licence software licensed per socket or per core; strict compliance needs."
                ],
                [
                  "Dedicated Instances",
                  "Instances that run on hardware dedicated to your account, but you do not control or see the physical host.",
                  "Isolation requirements without the need to manage the host itself."
                ],
                [
                  "On-Demand Capacity Reservations",
                  "Reserve EC2 capacity in a specific Availability Zone for any duration, paid at On-Demand rates whether used or not.",
                  "Guaranteeing capacity for a known event or for disaster recovery; can be combined with Savings Plans or regional RIs for a discount."
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "**Compute Savings Plans** are the most flexible: the discount applies to EC2 in any family, size, Region or operating system, and also to AWS Fargate and AWS Lambda.",
                "**EC2 Instance Savings Plans** give a bigger discount but lock you to one instance family in one Region (size and OS can still change).",
                "**SageMaker AI Savings Plans** apply the same idea to eligible Amazon SageMaker AI usage.",
                "**Standard RIs** give the bigger RI discount; you can change some attributes (such as size within a family) and sell unused ones on the Reserved Instance Marketplace.",
                "**Convertible RIs** give a smaller discount but can be exchanged for RIs with a different instance family, OS or tenancy.",
                "**Terms and payment:** 1-year or 3-year terms; All Upfront, Partial Upfront or No Upfront. More upfront and a longer term mean a bigger discount.",
                "**Scope:** a **regional** RI applies its discount to matching usage in any AZ of the Region; a **zonal** RI also **reserves capacity** in one specific AZ."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "How to read an exam scenario",
              "text": "Look for the key phrase. \"Steady state for the next three years\" points to Savings Plans or Reserved Instances. \"Can be interrupted\" or \"can restart if stopped\" points to Spot. \"Unpredictable\" or \"only for two weeks\" points to On-Demand. \"Per-socket licensing\" points to Dedicated Hosts. \"Must be sure capacity exists in that AZ\" points to Capacity Reservations or zonal RIs."
            },
            {
              "type": "p",
              "text": "Moving data also costs money, and this surprises many beginners. As a general rule, **data coming into AWS from the internet is free**, while **data going out to the internet is charged** per GB. Data moving between Availability Zones or between Regions is usually charged too, while traffic inside the same AZ over private IP addresses is often free. This is one reason architects place a CDN such as Amazon CloudFront in front of content and keep chatty components close together."
            },
            {
              "type": "p",
              "text": "The **AWS Free Tier** lets you try services at no cost within limits. It has three kinds of offers: **Always Free** (does not expire, for example a monthly allowance of Lambda requests), **12 months free** style offers that start when an account is created, and **short-term trials** that start when you first use a service. AWS changed the Free Tier for accounts created from mid-2025 onward to a credit-based free plan for new customers, so always read the current terms on the Free Tier page rather than relying on old blog posts. Usage above any free limit is billed at normal rates, which is why a budget alert is a good idea even on a learning account."
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems runs a payroll database on EC2 around the clock and expects that to continue for three years. It also renders marketing videos overnight; the render jobs save progress and can restart if a server disappears. Finally, it is launching a two-week holiday campaign site with unknown traffic.",
              "question": "Which purchase option fits each workload?",
              "answer": "The always-on database suits a 3-year Savings Plan or Reserved Instance because usage is steady and predictable. The restartable overnight rendering suits Spot Instances because it tolerates interruption and gains the deepest discount. The short campaign site suits On-Demand because there is no long-term commitment and traffic is unknown."
            }
          ],
          "keyTerms": [
            {
              "term": "On-Demand",
              "def": "Pay for compute by the second or hour with no long-term commitment."
            },
            {
              "term": "Savings Plans",
              "def": "A 1- or 3-year commitment to a consistent amount of hourly spend in return for lower rates; Compute, EC2 Instance and SageMaker AI types."
            },
            {
              "term": "Reserved Instance",
              "def": "A 1- or 3-year commitment to a specific instance configuration for a discount; Standard or Convertible, regional or zonal."
            },
            {
              "term": "Spot Instance",
              "def": "Spare EC2 capacity at a large discount that AWS can reclaim with a two-minute warning."
            },
            {
              "term": "Dedicated Host",
              "def": "A physical server fully dedicated to you, with socket and core visibility for licensing."
            },
            {
              "term": "Capacity Reservation",
              "def": "Reserves EC2 capacity in a specific Availability Zone, billed at On-Demand rates whether used or not."
            },
            {
              "term": "Data transfer out",
              "def": "Data leaving AWS to the internet (or crossing AZs/Regions); generally charged, while inbound data is generally free."
            },
            {
              "term": "AWS Free Tier",
              "def": "No-cost offers within limits: Always Free, time-limited offers for new accounts, and short-term trials."
            }
          ],
          "examTips": [
            "Spot is the cheapest option but only for workloads that tolerate interruption. Never pick Spot for a critical database that must not stop.",
            "If a question stresses flexibility across instance families, Regions, Fargate or Lambda, the answer is Compute Savings Plans rather than Reserved Instances.",
            "Dedicated Hosts are the answer when licensing is tied to physical sockets or cores; Dedicated Instances do not give host-level visibility.",
            "Inbound data transfer from the internet is free; outbound to the internet is charged."
          ],
          "sources": [
            {
              "title": "Amazon EC2 pricing",
              "url": "https://aws.amazon.com/ec2/pricing/"
            },
            {
              "title": "What are Savings Plans?",
              "url": "https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html"
            },
            {
              "title": "AWS Free Tier",
              "url": "https://aws.amazon.com/free/"
            }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "Use AWS billing, budget and cost management tools",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Choose the right AWS billing and cost management tool to track, forecast, allocate and control spending.",
          "title": "Billing, Budgets and Cost Management Tools",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "Pay-as-you-go is powerful, but it also means a bill can grow quietly if nobody is watching. AWS gives you a family of tools inside the **AWS Billing and Cost Management console** to see where money goes, predict where it is heading, alert you before it gets out of hand and split the bill fairly between teams. The exam tests whether you can match each tool to its job: some look backward at what happened, some look forward, and some estimate costs before anything is built."
            },
            {
              "type": "h",
              "text": "Which tool does what"
            },
            {
              "type": "table",
              "headers": [
                "Tool",
                "What it does",
                "Typical question it answers"
              ],
              "rows": [
                [
                  "AWS Budgets",
                  "Set cost, usage, RI or Savings Plans budgets; send alerts by email or Amazon SNS when actual or forecasted spend crosses a threshold; optional budget actions (for example, apply a restrictive IAM policy).",
                  "\"Tell me before we spend more than our monthly limit.\""
                ],
                [
                  "AWS Cost Explorer",
                  "Interactive charts of past costs and usage (up to about 13 months), a forecast of future spend, and Savings Plans and RI recommendations.",
                  "\"Why did our bill rise last quarter, and what will next month look like?\""
                ],
                [
                  "AWS Data Exports / Cost and Usage Report (CUR)",
                  "The most detailed billing data, delivered as files to an Amazon S3 bucket for analysis with Athena, QuickSight or other tools.",
                  "\"Give our finance team line-item data to analyse in their own BI tool.\""
                ],
                [
                  "AWS Pricing Calculator",
                  "Estimates the cost of an architecture before you build it; estimates can be saved and shared.",
                  "\"What would this new project cost per month on AWS?\""
                ],
                [
                  "AWS Cost Anomaly Detection",
                  "Uses machine learning to spot unusual spend patterns and alerts you with a root-cause summary.",
                  "\"Warn us if spend suddenly spikes for no obvious reason.\""
                ],
                [
                  "AWS Billing Conductor",
                  "Creates custom pricing and billing views (pro forma bills) for groups of accounts.",
                  "\"We resell AWS to internal units or customers and need our own rates on their bills.\""
                ]
              ]
            },
            {
              "type": "p",
              "text": "**AWS Organizations** lets a company manage many AWS accounts together, and its **consolidated billing** feature brings them under one **management account** that pays a single bill. Usage from all member accounts is combined, so the organization reaches volume pricing tiers (for example, in Amazon S3 or data transfer) sooner, and Savings Plans and Reserved Instance discounts can be shared across accounts. Consolidated billing itself has no extra charge, and each account's costs are still visible separately."
            },
            {
              "type": "p",
              "text": "**Cost allocation tags** are key-value labels such as Project=Atlas or CostCenter=Marketing. After you **activate** them in the Billing console, they appear in Cost Explorer and in the cost reports so you can see spending by project, team or environment. AWS-generated tags (such as the creator of a resource) and user-defined tags must both be activated before they show up in billing data, and tags only apply from the time they are activated."
            },
            {
              "type": "ul",
              "items": [
                "Looking backward at what you already spent: Cost Explorer, Data Exports / CUR.",
                "Looking forward or setting limits: Budgets (thresholds, alerts, actions), Cost Explorer forecast.",
                "Before you build: Pricing Calculator.",
                "Catching surprises: Cost Anomaly Detection.",
                "Splitting and sharing costs: consolidated billing, cost allocation tags, Billing Conductor."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Budgets alert; they do not stop spending by default",
              "text": "An AWS Budgets alert tells you that a threshold was crossed, but by itself it does not shut anything down. If you need an automatic response, configure **budget actions** (such as applying an IAM or Service Control Policy, or stopping specific EC2 or RDS instances). Billing data can also be delayed by several hours, so leave some headroom in your thresholds."
            },
            {
              "type": "scenario",
              "situation": "PaperKite has five AWS accounts, one per product team, each paying its own bill. The finance director wants one invoice, lower overall rates, a breakdown of spend by product, and an email when the company is forecast to exceed its monthly budget.",
              "question": "Which combination of AWS features meets these needs?",
              "answer": "Use AWS Organizations with consolidated billing to get one bill and combined volume pricing across the five accounts. Activate cost allocation tags (for example, Product) and view them in Cost Explorer to break down spend by product. Create an AWS Budgets cost budget with a forecasted-spend alert to email the finance director before the limit is exceeded."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS Budgets",
              "def": "Sets custom cost or usage budgets and sends alerts (and optional actions) when actual or forecasted values cross a threshold."
            },
            {
              "term": "AWS Cost Explorer",
              "def": "Visualises historical cost and usage, forecasts future spend and recommends Savings Plans and Reserved Instances."
            },
            {
              "term": "AWS Cost and Usage Report",
              "def": "The most detailed line-item billing data, delivered to Amazon S3; now managed through AWS Data Exports."
            },
            {
              "term": "AWS Pricing Calculator",
              "def": "A free web tool to estimate the monthly cost of a planned architecture."
            },
            {
              "term": "Consolidated billing",
              "def": "An AWS Organizations feature that combines member accounts into one bill paid by the management account, with shared volume discounts."
            },
            {
              "term": "Cost allocation tag",
              "def": "A key-value tag activated in Billing so costs can be grouped by project, team or environment."
            },
            {
              "term": "AWS Cost Anomaly Detection",
              "def": "A machine-learning feature that detects unusual spending and alerts you with likely root causes."
            }
          ],
          "examTips": [
            "Alerts on a threshold point to AWS Budgets; exploring and forecasting past spend points to Cost Explorer; estimating before you build points to the Pricing Calculator.",
            "The most granular billing data delivered to S3 is the Cost and Usage Report, now managed through AWS Data Exports.",
            "Consolidated billing means one bill plus combined usage for volume discounts, at no extra cost.",
            "Tags appear in billing only after you activate them as cost allocation tags."
          ],
          "sources": [
            {
              "title": "What is AWS Billing and Cost Management?",
              "url": "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/billing-what-is.html"
            },
            {
              "title": "AWS Cost Management (overview)",
              "url": "https://aws.amazon.com/aws-cost-management/"
            },
            {
              "title": "Consolidated billing for AWS Organizations",
              "url": "https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html"
            }
          ]
        }
      ]
    },
    {
      "id": "4.3",
      "title": "Find technical resources and choose the right AWS Support option",
      "lessons": [
        {
          "id": "4.3.1",
          "skill": "Compare the AWS Support plans and their key features, and choose the right plan for an organization's needs.",
          "title": "AWS Support Plans",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Every AWS account gets some help for free, but the depth of help, how fast AWS responds and whether you get a named expert all depend on your **AWS Support plan**. The CLF-C02 exam guide covers five plans: **Basic**, **Developer**, **Business**, **Enterprise On-Ramp** and **Enterprise**. You do not need to memorise prices, which AWS changes, but you should know what each plan adds and which plan a described company needs, especially around response times, Trusted Advisor checks and the Technical Account Manager (TAM)."
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Always check the current plans page",
              "text": "AWS revises its Support plans, names, features and pricing from time to time. The comparison below follows what the CLF-C02 exam guide expects. Before you advise anyone or buy a plan, check the official page at https://aws.amazon.com/premiumsupport/plans/ for the current details."
            },
            {
              "type": "h",
              "text": "The five plans at a glance"
            },
            {
              "type": "table",
              "headers": [
                "Plan",
                "Who it suits",
                "Key features (high level)"
              ],
              "rows": [
                [
                  "Basic (included)",
                  "Every account; learning and experimenting",
                  "Customer service for account and billing questions, documentation, whitepapers, AWS re:Post, AWS Health Dashboard, core Trusted Advisor checks. No technical support cases."
                ],
                [
                  "Developer",
                  "Testing and early development",
                  "Business-hours email access to technical support; general guidance within a business day and faster for impaired systems; one primary contact; core Trusted Advisor checks."
                ],
                [
                  "Business",
                  "Production workloads",
                  "24/7 phone, email and chat with Cloud Support Engineers; full set of Trusted Advisor checks; production system down response within about an hour; AWS Support API; help with third-party software on AWS."
                ],
                [
                  "Enterprise On-Ramp",
                  "Production and business-critical workloads",
                  "Everything in Business, plus business-critical system down response within about 30 minutes, access to a pool of Technical Account Managers, and the Concierge Support team for billing and account help."
                ],
                [
                  "Enterprise",
                  "Mission-critical workloads at scale",
                  "Everything above, plus fastest response (about 15 minutes for business- or mission-critical system down), a designated Technical Account Manager, Concierge Support team, Infrastructure Event Management and proactive reviews."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Features the exam likes to test"
            },
            {
              "type": "ul",
              "items": [
                "**Technical Account Manager (TAM):** a technical point of contact who gives proactive guidance and advocacy. A pool of TAMs comes with Enterprise On-Ramp; a designated TAM comes with Enterprise.",
                "**Concierge Support team:** billing and account specialists, included with Enterprise On-Ramp and Enterprise.",
                "**AWS Trusted Advisor:** Basic and Developer get the core checks (for example, some security and service limit checks); Business and above get the full set across cost optimization, performance, security, fault tolerance, service limits and operational excellence.",
                "**AWS Health Dashboard:** available to all plans; shows the general status of AWS services and personalised events that affect your account.",
                "**Infrastructure Event Management:** planning help for big launches or migrations, included with Enterprise (available for an extra fee on lower plans)."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Pick the lowest plan that meets every requirement",
              "text": "Exam questions often list needs like \"24/7 phone access\" or \"a designated TAM\". Find the cheapest plan that covers all of them. 24/7 phone or full Trusted Advisor means at least Business. Any TAM means at least Enterprise On-Ramp. A designated TAM or the 15-minute critical response means Enterprise."
            },
            {
              "type": "scenario",
              "situation": "A regional bank is moving its core online banking platform to AWS. Leadership wants a named AWS technical contact who knows their environment, the fastest response if the platform goes down, and help planning a major launch weekend.",
              "question": "Which AWS Support plan fits, and why not a cheaper one?",
              "answer": "AWS Enterprise Support. It is the plan with a designated Technical Account Manager, the fastest response time for mission-critical outages, and Infrastructure Event Management included. Enterprise On-Ramp gives access to a pool of TAMs rather than a designated one and a slower critical response, so it does not fully meet the requirements."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS Basic Support",
              "def": "Included with every account: customer service, documentation, re:Post, AWS Health Dashboard and core Trusted Advisor checks."
            },
            {
              "term": "AWS Developer Support",
              "def": "Paid plan for testing and development with business-hours email access to technical support."
            },
            {
              "term": "AWS Business Support",
              "def": "Paid plan for production with 24/7 phone, email and chat access and the full set of Trusted Advisor checks."
            },
            {
              "term": "AWS Enterprise On-Ramp Support",
              "def": "Adds a pool of TAMs, the Concierge Support team and a faster business-critical response time."
            },
            {
              "term": "AWS Enterprise Support",
              "def": "Top plan with a designated TAM, Concierge Support, Infrastructure Event Management and the fastest critical response."
            },
            {
              "term": "Technical Account Manager (TAM)",
              "def": "An AWS technical contact who provides proactive guidance, architecture reviews and advocacy for the customer."
            },
            {
              "term": "Concierge Support team",
              "def": "AWS billing and account experts available to Enterprise On-Ramp and Enterprise customers."
            }
          ],
          "examTips": [
            "Full Trusted Advisor checks start at the Business plan.",
            "Any TAM means Enterprise On-Ramp or Enterprise; a designated TAM means Enterprise only.",
            "Basic Support does not include technical support cases, but account and billing questions are always supported.",
            "Know which features come with which plan rather than exact prices, which change."
          ],
          "sources": [
            {
              "title": "Compare AWS Support Plans",
              "url": "https://aws.amazon.com/premiumsupport/plans/"
            },
            {
              "title": "AWS Support User Guide",
              "url": "https://docs.aws.amazon.com/awssupport/latest/user/getting-started.html"
            },
            {
              "title": "AWS Trusted Advisor",
              "url": "https://aws.amazon.com/premiumsupport/technology/trusted-advisor/"
            }
          ]
        },
        {
          "id": "4.3.2",
          "skill": "Identify the right AWS resource beyond Support plans for help, learning, partners, software and abuse reporting.",
          "title": "Other Sources of Help: re:Post, Partners, Marketplace and More",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "A Support plan is only one way to get help on AWS. AWS publishes a large library of free guidance, runs a community question-and-answer site, certifies thousands of partner companies, sells third-party software through a marketplace and offers its own consultants. The exam presents a need such as \"find a certified consultant\", \"buy a pre-configured firewall product\" or \"report a compromised instance that is attacking us\" and asks which resource fits."
            },
            {
              "type": "h",
              "text": "Self-service knowledge resources"
            },
            {
              "type": "table",
              "headers": [
                "Resource",
                "What you find there"
              ],
              "rows": [
                [
                  "AWS re:Post",
                  "A community Q&A site where customers, AWS experts and partners answer questions. It replaced the old AWS Forums."
                ],
                [
                  "AWS Knowledge Center",
                  "Answers to the most frequent questions and requests that AWS Support receives, now part of re:Post."
                ],
                [
                  "AWS documentation",
                  "User guides, API references and developer guides for every service."
                ],
                [
                  "AWS Prescriptive Guidance",
                  "Proven strategies, guides and patterns from AWS and partners for migration, modernization and other projects."
                ],
                [
                  "AWS Whitepapers and Guides",
                  "In-depth papers on architecture, security, cost and best practices, including the Well-Architected Framework."
                ],
                [
                  "AWS Training and Certification / AWS Skill Builder",
                  "Digital and classroom training, learning plans, labs and certifications."
                ]
              ]
            },
            {
              "type": "h",
              "text": "People and companies who can help"
            },
            {
              "type": "ul",
              "items": [
                "**AWS Partner Network (APN):** a global community of partners. **Consulting/services partners** help you design, migrate and manage workloads; **technology/software partners** build products that run on or integrate with AWS. Partners can earn competencies that show proven expertise in an area.",
                "**AWS Marketplace:** a curated digital catalogue where you find, buy, deploy and manage third-party software, data and services; charges can appear on your AWS bill.",
                "**AWS Professional Services:** AWS's own team of experts who work with customers (often alongside partners) on large projects such as enterprise migrations.",
                "**AWS Solutions Architects:** AWS technical experts who help customers design architectures, often through account teams.",
                "**AWS IQ:** was a marketplace for hiring AWS Certified freelancers and firms for short projects; AWS has been winding it down, so check its current status.",
                "**AWS Trust & Safety team:** handles reports of abuse of AWS resources, such as spam, port scanning, denial-of-service attacks or malware coming from AWS IP addresses. Use the abuse report form or email the abuse team."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Free first, then paid",
              "text": "For general how-to questions, start with documentation, Knowledge Center and re:Post, which are free for everyone. For hands-on help with a project, look to AWS Partners or AWS Professional Services. For an urgent technical problem in production, open a case under a Support plan that includes technical support."
            },
            {
              "type": "scenario",
              "situation": "A startup called PaperKite notices that an EC2 instance outside its accounts is repeatedly trying to log in to its servers, and the source IP address belongs to AWS. Separately, the team wants to buy a ready-made security appliance that runs on AWS and is billed through its AWS account.",
              "question": "Where should PaperKite go for each need?",
              "answer": "Report the suspicious traffic from AWS IP addresses to the AWS Trust & Safety team using the abuse reporting process; they investigate abuse of AWS resources. Buy the security appliance through AWS Marketplace, which offers third-party software that can be deployed on AWS and billed on the AWS bill."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS re:Post",
              "def": "A community question-and-answer service for AWS, with answers from the community, AWS experts and partners."
            },
            {
              "term": "AWS Knowledge Center",
              "def": "Articles answering the most common questions AWS Support receives, hosted on re:Post."
            },
            {
              "term": "AWS Prescriptive Guidance",
              "def": "Strategies, guides and patterns from AWS and partners for migration and modernization projects."
            },
            {
              "term": "AWS Partner Network",
              "def": "AWS's global program of consulting/services and technology/software partners."
            },
            {
              "term": "AWS Marketplace",
              "def": "A curated catalogue of third-party software, data and services you can buy and deploy on AWS."
            },
            {
              "term": "AWS Professional Services",
              "def": "AWS's own consulting organization that helps customers with large cloud projects."
            },
            {
              "term": "AWS Trust & Safety",
              "def": "The AWS team that investigates reports of abuse of AWS resources, such as spam or attacks from AWS IP addresses."
            }
          ],
          "examTips": [
            "Community Q&A means re:Post; frequently asked Support questions means Knowledge Center.",
            "Buying third-party software that runs on AWS points to AWS Marketplace; hiring a company to help you migrate points to an AWS Partner or AWS Professional Services.",
            "Abuse coming from AWS resources (spam, scanning, DDoS) is reported to AWS Trust & Safety, not to AWS Support."
          ],
          "sources": [
            {
              "title": "AWS re:Post",
              "url": "https://repost.aws/"
            },
            {
              "title": "AWS Marketplace",
              "url": "https://aws.amazon.com/marketplace/"
            },
            {
              "title": "AWS Prescriptive Guidance",
              "url": "https://aws.amazon.com/prescriptive-guidance/"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q01",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A studio called Lantern Frames renders animation overnight. Each job saves checkpoints and can simply restart if a server is taken away. Which EC2 purchase option will give the lowest cost for this work?",
      "options": [
        "Spot Instances",
        "On-Demand Instances",
        "Dedicated Hosts",
        "On-Demand Capacity Reservations"
      ],
      "answer": [
        0
      ],
      "explanation": "Spot Instances use spare EC2 capacity at the deepest discount and suit fault-tolerant jobs that can restart after an interruption. On-Demand is tempting because it is flexible, but it costs much more and its no-interruption benefit is not needed here."
    },
    {
      "id": "d4-q02",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Sakura Systems expects steady compute usage for three years but plans to move some workloads from EC2 to AWS Fargate and AWS Lambda, and may change Regions. Which option gives a discount while keeping that flexibility?",
      "options": [
        "Standard Reserved Instances",
        "Compute Savings Plans",
        "EC2 Instance Savings Plans",
        "Zonal Reserved Instances"
      ],
      "answer": [
        1
      ],
      "explanation": "Compute Savings Plans apply across instance families, Regions and operating systems, and also cover Fargate and Lambda. EC2 Instance Savings Plans give a bigger discount but are tied to one instance family in one Region and do not cover Fargate or Lambda."
    },
    {
      "id": "d4-q03",
      "skill": "4.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which statements about AWS pricing are correct? (Choose two.)",
      "options": [
        "Data transferred into AWS from the internet is generally free.",
        "Convertible Reserved Instances give a larger discount than Standard ones.",
        "Spot Instances are guaranteed to run until you stop them.",
        "Dedicated Hosts give visibility of sockets and cores for licensing.",
        "Savings Plans can only be purchased for a 5-year term."
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "Inbound data transfer from the internet is generally free, and Dedicated Hosts expose sockets and cores, which helps with bring-your-own-licence software. Convertible RIs trade some discount for flexibility, so they give a smaller discount than Standard RIs; Spot can be reclaimed with a two-minute warning; and Savings Plans use 1- or 3-year terms."
    },
    {
      "id": "d4-q04",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A small charity wants to receive an email when its forecasted AWS spend for the month is likely to go over a set amount. Which service should it use?",
      "options": [
        "AWS Pricing Calculator",
        "AWS Cost and Usage Report",
        "AWS Budgets",
        "AWS Billing Conductor"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS Budgets lets you set a cost budget and send alerts when actual or forecasted spend crosses a threshold. The Cost and Usage Report is tempting because it holds detailed billing data, but it is a data export for analysis and does not send threshold alerts."
    },
    {
      "id": "d4-q05",
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A company has twelve AWS accounts, each billed separately. It wants one bill and lower rates from combined usage, and it wants to see spend broken down by project. Which actions meet these goals? (Choose two.)",
      "options": [
        "Buy the Enterprise Support plan for each account.",
        "Enable consolidated billing in AWS Organizations.",
        "Create an AWS Pricing Calculator estimate per account.",
        "Turn on Amazon Macie in the management account.",
        "Activate cost allocation tags for a Project tag key."
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Consolidated billing in AWS Organizations gives one bill and combines usage across accounts for volume pricing. Activated cost allocation tags let Cost Explorer and billing reports group costs by project. The Pricing Calculator only estimates planned costs and does not change billing or show actual spend."
    },
    {
      "id": "d4-q06",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A finance analyst at Northwind Clinics wants to review the last six months of spend by service, see a forecast for next month, and get Savings Plans purchase recommendations, all in one interactive tool. Which tool fits?",
      "options": [
        "AWS Budgets",
        "AWS Pricing Calculator",
        "AWS Cost Anomaly Detection",
        "AWS Cost Explorer"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Cost Explorer shows historical cost and usage, forecasts future spend and offers Savings Plans and Reserved Instance recommendations. AWS Budgets also uses forecasts, but its job is to alert on thresholds rather than to explore past spend by service."
    },
    {
      "id": "d4-q07",
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A growing online retailer runs production workloads on AWS and needs 24/7 phone access to AWS technical support and the full set of AWS Trusted Advisor checks. Which is the most cost-effective Support plan that meets both needs?",
      "options": [
        "Developer",
        "Basic",
        "Business",
        "Enterprise"
      ],
      "answer": [
        2
      ],
      "explanation": "Business Support is the lowest plan with 24/7 phone, email and chat access to technical support and the full set of Trusted Advisor checks. Enterprise also meets the needs but adds features such as a designated TAM, so it is not the most cost-effective choice; Developer offers only business-hours email support."
    },
    {
      "id": "d4-q08",
      "skill": "4.3.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A regional bank is choosing between AWS Support plans. Which features are included with Enterprise On-Ramp Support? (Choose two.)",
      "options": [
        "A designated Technical Account Manager.",
        "Infrastructure Event Management at no extra fee.",
        "Access to a pool of Technical Account Managers.",
        "Only core AWS Trusted Advisor checks.",
        "The Concierge Support team for billing and account help."
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "Enterprise On-Ramp includes access to a pool of TAMs and the Concierge Support team. A designated TAM is reserved for Enterprise Support, and Enterprise On-Ramp includes the full set of Trusted Advisor checks, not only the core ones. Plan details change, so confirm on the AWS Support plans page."
    },
    {
      "id": "d4-q09",
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A security team sees repeated port scans against its website coming from IP addresses that belong to AWS. Who should it contact so that AWS can investigate?",
      "options": [
        "AWS Trust & Safety team",
        "AWS Professional Services",
        "AWS re:Post community",
        "AWS Marketplace sellers"
      ],
      "answer": [
        0
      ],
      "explanation": "The AWS Trust & Safety team investigates reports of abuse that originates from AWS resources, such as port scanning, spam or denial-of-service traffic. re:Post is a community Q&A site, so posting there would not trigger an AWS investigation of the offending resources."
    },
    {
      "id": "d4-q10",
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A manufacturer called Orbit Tools wants to buy a third-party analytics product that deploys into its AWS account and is charged on its AWS bill. Where should it look?",
      "options": [
        "AWS Prescriptive Guidance",
        "AWS Marketplace",
        "AWS Knowledge Center",
        "AWS Skill Builder"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS Marketplace is a curated catalogue of third-party software, data and services that can be deployed on AWS and billed through the AWS account. AWS Prescriptive Guidance is tempting because it covers solutions, but it provides guides and patterns, not software to buy."
    }
  ]
};
