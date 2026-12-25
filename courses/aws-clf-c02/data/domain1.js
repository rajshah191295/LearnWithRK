/* People, companies and figures in scenarios are fictional examples. All explanations and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Cloud Concepts",
  "weight": 24,
  "summary": "Domain 1 checks that you understand why organizations move to AWS and how they get value from it. You will learn the six advantages of cloud computing and the difference between elasticity, scalability, high availability and fault tolerance; the six pillars of the AWS Well-Architected Framework; the AWS Cloud Adoption Framework and the 7 Rs of migration with the tools that support them; and the economics of the cloud, from fixed vs variable costs to total cost of ownership, licensing and rightsizing. Questions are short business scenarios, so the skill is to read what the company needs and name the benefit, pillar, perspective, strategy or cost lever that fits.",
  "objectives": [
    "Describe the six advantages of cloud computing and recognize each one in a business scenario.",
    "Distinguish elasticity, scalability, high availability, fault tolerance and agility.",
    "Name the six pillars of the AWS Well-Architected Framework and match design principles to each pillar.",
    "Explain what the AWS Well-Architected Tool does and when to use it.",
    "Identify the six perspectives of the AWS Cloud Adoption Framework, its four business outcomes and its transformation domains.",
    "Choose the right migration strategy from the 7 Rs for a described application.",
    "Select the right AWS migration tool (AWS Application Migration Service, AWS DMS, AWS DataSync, AWS Snow Family, AWS Migration Hub) for a data or server move.",
    "Explain fixed vs variable cost and the components of total cost of ownership.",
    "Compare bring-your-own-license with license-included pricing.",
    "Describe how rightsizing, automation and managed services reduce cost and operational burden."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Define the benefits of the AWS Cloud.",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Explain the value proposition of the AWS Cloud, including agility, elasticity, economies of scale, pay-as-you-go pricing, global reach and high availability.",
          "title": "The Value of the AWS Cloud",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "**Cloud computing** is the on-demand delivery of IT resources (compute, storage, databases, networking, software) over the internet with pay-as-you-go pricing. Instead of buying, owning and maintaining physical data centers and servers, you rent technology services from a provider such as Amazon Web Services (AWS) only when you need them. The exam does not ask you to configure anything in this domain; it asks whether you can recognize *why* a business would move to the cloud and name the benefit a scenario describes. AWS sums up the business case in **six advantages of cloud computing**. Learn them as a set, and learn the everyday words that point to each one, because questions rarely quote them word for word."
            },
            {
              "type": "h",
              "text": "The six advantages of cloud computing"
            },
            {
              "type": "table",
              "headers": [
                "Advantage",
                "What it means",
                "Words that signal it in a question"
              ],
              "rows": [
                [
                  "Trade fixed expense for variable expense",
                  "Pay only for what you consume instead of investing heavily in data centers and servers up front (capital expense, or capex, becomes operating expense, or opex).",
                  "\"no up-front investment\", \"pay only for what we use\", \"avoid buying servers\""
                ],
                [
                  "Benefit from massive economies of scale",
                  "AWS aggregates usage from hundreds of thousands of customers, so it buys and runs infrastructure more cheaply and passes savings on as lower prices.",
                  "\"lower prices over time\", \"cheaper than we could do ourselves\""
                ],
                [
                  "Stop guessing capacity",
                  "Scale up or down in minutes instead of buying for a peak you might never reach, or running out of capacity when demand spikes.",
                  "\"unpredictable traffic\", \"idle servers\", \"over-provisioned\""
                ],
                [
                  "Increase speed and agility",
                  "New resources are a click or an API call away, so the time to experiment and deliver drops from weeks to minutes.",
                  "\"experiment quickly\", \"faster time to market\", \"try and discard\""
                ],
                [
                  "Stop spending money running and maintaining data centers",
                  "Focus people and money on projects that differentiate your business, not on racking, stacking and powering servers.",
                  "\"undifferentiated heavy lifting\", \"focus on customers\""
                ],
                [
                  "Go global in minutes",
                  "Deploy into AWS Regions around the world with a few clicks to give users lower latency at minimal cost.",
                  "\"expand to a new country\", \"users far away\", \"low latency worldwide\""
                ]
              ]
            },
            {
              "type": "h",
              "text": "Elasticity, scalability, availability and fault tolerance"
            },
            {
              "type": "p",
              "text": "Several technical words are easy to confuse, and the exam likes to put them side by side as answer options. **Scalability** is the ability of a system to handle more load by adding resources, either bigger resources (scaling up, or vertical scaling) or more resources (scaling out, or horizontal scaling). **Elasticity** goes one step further: resources grow *and shrink* automatically as demand changes, so you stop paying for capacity the moment you no longer need it. A website that adds servers on Black Friday and removes them on Monday is elastic; one that can only grow is merely scalable. Keep in mind that the cloud is not cheaper by magic: a server left running at full size around the clock can cost as much as it did on premises, so the value comes from matching resources to real demand."
            },
            {
              "type": "ul",
              "items": [
                "**High availability**: the system stays up and usable with minimal downtime, typically by running across multiple Availability Zones so one failure does not take the service down.",
                "**Fault tolerance**: the system keeps working *without interruption* even when a component fails, because redundant components take over automatically. It is a stricter goal than high availability.",
                "**Reliability**: the system performs its intended function correctly and consistently, and recovers from failures. It is also one of the Well-Architected pillars.",
                "**Agility**: the speed at which the organization can try new ideas, because resources are available on demand and cost little to discard."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Elastic vs scalable",
              "text": "If the scenario mentions demand going **down** as well as up, or paying nothing for unused capacity, the answer is **elasticity**. If it only mentions growth, **scalability** is usually the better fit."
            },
            {
              "type": "scenario",
              "situation": "A ticket-booking startup called PaperKite sells concert tickets. Traffic is quiet most of the month but rises twentyfold for about an hour when a big show goes on sale. On premises they would need to buy enough servers for that one hour.",
              "question": "Which cloud benefits does moving to AWS give PaperKite, and which one is the key idea?",
              "answer": "The key idea is **elasticity**, which lets PaperKite **stop guessing capacity**: Amazon EC2 Auto Scaling adds servers when the sale starts and removes them afterwards, so they pay for the extra capacity for about an hour, not all month. The model also **trades fixed expense for variable expense**, because they never buy the peak hardware. Running across several Availability Zones adds **high availability** for the busiest hour of the month."
            }
          ],
          "keyTerms": [
            {
              "term": "Cloud computing",
              "def": "On-demand delivery of IT resources over the internet with pay-as-you-go pricing."
            },
            {
              "term": "Elasticity",
              "def": "Automatically adding and removing resources as demand rises and falls, so you pay only for what you use."
            },
            {
              "term": "Scalability",
              "def": "The ability to handle growing load by adding resources, either larger ones (vertical) or more of them (horizontal)."
            },
            {
              "term": "High availability",
              "def": "Designing a system to remain usable with minimal downtime, for example by running in multiple Availability Zones."
            },
            {
              "term": "Fault tolerance",
              "def": "The ability of a system to keep operating without interruption when one of its components fails."
            },
            {
              "term": "Economies of scale",
              "def": "Lower unit costs that AWS achieves by aggregating the usage of very many customers, passed on as lower prices."
            },
            {
              "term": "Capex vs opex",
              "def": "Capital expense is up-front investment in assets such as servers; operating expense is ongoing pay-as-you-go spending."
            },
            {
              "term": "Agility",
              "def": "The speed with which an organization can experiment and deliver, because resources are available in minutes."
            }
          ],
          "examTips": [
            "Memorize the six advantages of cloud computing; many questions are a scenario that maps to exactly one of them.",
            "\"Stop guessing capacity\" and \"elasticity\" usually go together; \"economies of scale\" is about AWS's size lowering prices, not your own scaling.",
            "Fault tolerance means no interruption at all; high availability means minimal downtime. Choose the stricter term only when the scenario demands zero interruption.",
            "\"Go global in minutes\" points to AWS Regions and edge locations reducing latency for users in other countries."
          ],
          "sources": [
            {
              "title": "Overview of Amazon Web Services: Six advantages of cloud computing",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html"
            },
            {
              "title": "What is cloud computing?",
              "url": "https://aws.amazon.com/what-is-cloud-computing/"
            }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Identify design principles of the AWS Cloud.",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Identify the six pillars of the AWS Well-Architected Framework and match design principles and business needs to the correct pillar.",
          "title": "The AWS Well-Architected Framework",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "The **AWS Well-Architected Framework** is a set of best practices, design principles and review questions that help you build secure, reliable, efficient, cost-effective and sustainable workloads on AWS. It was written by AWS solutions architects from experience with thousands of customer systems. It is not a service you switch on and it does not enforce anything; it is a consistent way to ask \"is this architecture sound?\" and to find and fix weaknesses. For the Cloud Practitioner exam you need to name the six pillars and match a short description or design principle to the right pillar."
            },
            {
              "type": "h",
              "text": "The six pillars"
            },
            {
              "type": "table",
              "headers": [
                "Pillar",
                "Focus",
                "Example design principles"
              ],
              "rows": [
                [
                  "Operational excellence",
                  "Running and monitoring systems to deliver business value, and continually improving processes.",
                  "Perform operations as code; make frequent, small, reversible changes; anticipate failure; learn from all operational events."
                ],
                [
                  "Security",
                  "Protecting data, systems and assets while delivering business value.",
                  "Implement a strong identity foundation (least privilege); enable traceability; apply security at all layers; protect data in transit and at rest; keep people away from data."
                ],
                [
                  "Reliability",
                  "A workload performing its intended function correctly and consistently, and recovering quickly from failure.",
                  "Automatically recover from failure; test recovery procedures; scale horizontally; stop guessing capacity; manage change through automation."
                ],
                [
                  "Performance efficiency",
                  "Using computing resources efficiently as demand and technology change.",
                  "Democratize advanced technologies (use managed services); go global in minutes; use serverless architectures; experiment more often."
                ],
                [
                  "Cost optimization",
                  "Delivering business value at the lowest price point.",
                  "Adopt a consumption model; measure overall efficiency; stop spending on undifferentiated heavy lifting; analyze and attribute expenditure."
                ],
                [
                  "Sustainability",
                  "Minimizing the environmental impact of running cloud workloads.",
                  "Understand your impact; maximize utilization; use managed services; reduce the downstream impact of your workloads."
                ]
              ]
            },
            {
              "type": "p",
              "text": "A memory aid many learners use is **\"SPORCS\"**: Security, Performance efficiency, Operational excellence, Reliability, Cost optimization, Sustainability. The sixth pillar, sustainability, was added in 2021, so older material may list only five. If an answer option offers a pillar such as \"scalability\", \"availability\" or \"agility\", it is a distractor: those are qualities the pillars help you achieve, not pillar names. The pillars can also pull against each other: a standby database in a second Region improves reliability but raises cost, so the framework expects conscious trade-offs, while security and operational excellence are generally not traded away."
            },
            {
              "type": "h",
              "text": "General design principles"
            },
            {
              "type": "ul",
              "items": [
                "**Stop guessing your capacity needs**: scale with demand instead of buying for a forecast.",
                "**Test systems at production scale**: create a full-size test environment on demand and delete it afterwards.",
                "**Automate with architectural experimentation in mind**: automation makes it cheap to try and roll back changes.",
                "**Consider evolutionary architectures**: design so the system can change as needs change.",
                "**Drive architectures using data**: collect data on how the workload behaves and make fact-based decisions.",
                "**Improve through game days**: simulate events in production-like conditions to test how people and systems respond."
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "The AWS Well-Architected Tool",
              "text": "The **AWS Well-Architected Tool** is a free service in the AWS Management Console. You describe a workload, answer the framework's questions pillar by pillar, and the tool reports high-risk and medium-risk issues with an improvement plan and links to guidance. You can also apply **lenses** (extra question sets for areas such as serverless, SaaS or machine learning) and save milestones to track progress over time."
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems runs an order-processing workload. A review shows that every deployment is done by hand on a Friday evening, there are no runbooks, and when something breaks the team does not hold a post-incident review.",
              "question": "Which Well-Architected pillar is the main concern, and what would a review recommend?",
              "answer": "This is **operational excellence**. A Well-Architected review (for example in the AWS Well-Architected Tool) would recommend performing operations as code (automated, repeatable deployments), making frequent, small, reversible changes instead of large manual releases, documenting runbooks, and learning from every operational event through post-incident analysis. Reliability is affected too, but the cause described is how the team *operates* the workload."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS Well-Architected Framework",
              "def": "AWS best practices and questions for designing and operating reliable, secure, efficient, cost-effective and sustainable workloads."
            },
            {
              "term": "Pillar",
              "def": "One of six areas of focus: operational excellence, security, reliability, performance efficiency, cost optimization and sustainability."
            },
            {
              "term": "AWS Well-Architected Tool",
              "def": "A free console service for reviewing a workload against the framework and producing an improvement plan."
            },
            {
              "term": "Lens",
              "def": "An extra set of Well-Architected questions for a specific technology or industry, such as serverless or machine learning."
            },
            {
              "term": "Game day",
              "def": "A planned exercise that simulates failures or events to test how systems and people respond."
            },
            {
              "term": "Undifferentiated heavy lifting",
              "def": "Work such as managing hardware that every company must do but that does not set the business apart."
            }
          ],
          "examTips": [
            "Know all six pillar names exactly; distractors such as \"scalability\", \"elasticity\" or \"availability\" are not pillars.",
            "Recovering automatically from failure and testing recovery map to reliability; operations as code and small reversible changes map to operational excellence.",
            "Using managed and serverless services to try new technology quickly maps to performance efficiency; reducing energy and maximizing utilization maps to sustainability.",
            "The Well-Architected Tool is free and reviews workloads; it does not deploy or change resources."
          ],
          "sources": [
            {
              "title": "AWS Well-Architected Framework",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html"
            },
            {
              "title": "What is the AWS Well-Architected Tool?",
              "url": "https://docs.aws.amazon.com/wellarchitected/latest/userguide/intro.html"
            }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Understand the benefits of and strategies for migration to the AWS Cloud.",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Describe the AWS Cloud Adoption Framework (AWS CAF), its six perspectives, its business outcomes and its transformation domains.",
          "title": "The AWS Cloud Adoption Framework (AWS CAF)",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Moving to the cloud is not only a technology project. Organizations stall when finance does not understand the new cost model, staff fear their roles will disappear, or security teams block every change. The **AWS Cloud Adoption Framework (AWS CAF)** uses AWS experience with thousands of customers to help organizations plan a cloud transformation that covers people, process and technology. Where Well-Architected asks \"is this workload built well?\", AWS CAF asks \"is the whole organization ready to get value from the cloud?\" It groups capabilities into six perspectives: the first three are **business capabilities** owned by business leaders, the last three are **technical capabilities** owned by technology leaders."
            },
            {
              "type": "h",
              "text": "Six perspectives"
            },
            {
              "type": "table",
              "headers": [
                "Perspective",
                "Typical stakeholders",
                "Focus and example capabilities"
              ],
              "rows": [
                [
                  "Business",
                  "CEO, CFO, COO, chief information officer, chief strategy officer",
                  "Make sure cloud investments accelerate business goals: strategy management, portfolio management, product management, data monetization."
                ],
                [
                  "People",
                  "Chief human resources officer, CIO, HR leaders",
                  "Bridge technology and business, evolve culture: culture evolution, transformational leadership, workforce transformation, cloud fluency (training)."
                ],
                [
                  "Governance",
                  "Chief transformation officer, CFO, chief data officer, chief risk officer",
                  "Orchestrate initiatives while maximizing benefit and minimizing risk: program and project management, benefits management, risk management, cloud financial management."
                ],
                [
                  "Platform",
                  "Chief technology officer, technology leaders, architects, engineers",
                  "Build an enterprise-grade, scalable hybrid cloud platform: platform architecture, data architecture, provisioning and orchestration, modern application development."
                ],
                [
                  "Security",
                  "Chief information security officer, security managers and analysts",
                  "Achieve confidentiality, integrity and availability of data and workloads: identity and access management, threat detection, data protection, incident response."
                ],
                [
                  "Operations",
                  "Infrastructure and operations leaders, site reliability engineers, IT service managers",
                  "Deliver cloud services at the agreed level: observability, event management, incident and problem management, change and release management."
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Spot the perspective from the concern",
              "text": "Training staff and changing culture point to **People**. Budgets, risk and program oversight point to **Governance**. Business strategy and return on investment point to **Business**. Architecture and provisioning point to **Platform**. Monitoring and incident handling point to **Operations**. Protecting data and access point to **Security**."
            },
            {
              "type": "p",
              "text": "AWS CAF links cloud capabilities to four **business outcomes**, which the exam treats as the benefits of using it (listed below). It also describes four **transformation domains** that form a value chain: technology transformation enables process transformation, which enables organizational transformation, which enables product transformation. Finally, it suggests an iterative journey in four phases: **Envision** (identify and prioritize opportunities), **Align** (find capability gaps across the six perspectives), **Launch** (deliver pilots in production that show value) and **Scale** (expand pilots to the desired business impact)."
            },
            {
              "type": "ul",
              "items": [
                "**Reduced business risk**: better reliability, performance and security.",
                "**Improved environmental, social and governance (ESG) performance**: for example, a lower carbon footprint and better use of data for sustainability goals.",
                "**Increased revenue**: new products, services and markets reached faster.",
                "**Increased operational efficiency**: lower operating cost and higher productivity."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Transformation domain",
                "What changes"
              ],
              "rows": [
                [
                  "Technology",
                  "Using the cloud to migrate and modernize legacy infrastructure, applications and data platforms."
                ],
                [
                  "Process",
                  "Digitizing, automating and optimizing business operations, for example with data analytics and machine learning."
                ],
                [
                  "Organization",
                  "Reimagining how business and technology teams are structured around customer value, often as agile, product-oriented teams."
                ],
                [
                  "Product",
                  "Reimagining the business model by creating new value propositions, products, services and revenue streams."
                ]
              ]
            },
            {
              "type": "scenario",
              "situation": "A regional bank is starting its cloud journey. The chief human resources officer worries that operations staff lack cloud skills and that the culture resists change, while the CFO wants a clear way to track the benefits and risks of each migration wave.",
              "question": "Which AWS CAF perspectives address each concern?",
              "answer": "The skills and culture concern belongs to the **People** perspective (workforce transformation, cloud fluency, culture evolution). Tracking benefits and risks across migration waves belongs to the **Governance** perspective (benefits management, risk management, program and project management, cloud financial management)."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS Cloud Adoption Framework (AWS CAF)",
              "def": "AWS guidance that helps organizations plan and accelerate a cloud transformation across business and technical capabilities."
            },
            {
              "term": "Perspective",
              "def": "One of six groupings of capabilities in AWS CAF: business, people, governance, platform, security, operations."
            },
            {
              "term": "Transformation domains",
              "def": "Technology, process, organization and product: the value chain through which cloud adoption creates business outcomes."
            },
            {
              "term": "ESG",
              "def": "Environmental, social and governance performance; improving it is one of the AWS CAF business outcomes."
            },
            {
              "term": "Cloud fluency",
              "def": "A shared, organization-wide understanding of cloud concepts, built through training; part of the People perspective."
            },
            {
              "term": "Envision, Align, Launch, Scale",
              "def": "The four iterative phases of a cloud transformation journey in AWS CAF."
            }
          ],
          "examTips": [
            "Business, people and governance are the business-side perspectives; platform, security and operations are the technical ones.",
            "Training, skills and culture always point to the People perspective.",
            "The four benefits are reduced business risk, improved ESG performance, increased revenue and increased operational efficiency; options such as \"eliminates all IT staff\" or \"guarantees fixed costs\" are distractors.",
            "AWS CAF is about organizational readiness; the Well-Architected Framework is about the design of individual workloads."
          ],
          "sources": [
            {
              "title": "An Overview of the AWS Cloud Adoption Framework",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/overview-aws-cloud-adoption-framework/welcome.html"
            },
            {
              "title": "AWS Cloud Adoption Framework (AWS CAF)",
              "url": "https://aws.amazon.com/cloud-adoption-framework/"
            }
          ]
        },
        {
          "id": "1.3.2",
          "skill": "Choose the right migration strategy (the 7 Rs) and the right AWS migration tool for a given workload and data-transfer situation.",
          "title": "Migration Strategies and Tools (the 7 Rs)",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "When an organization moves to AWS, it rarely treats every application the same way. Some applications move as they are, some get small improvements on the way, some are rebuilt, and some are switched off. AWS describes these choices as the **7 Rs** of migration. Each application in the portfolio is assessed and given one strategy, based on business value, effort, risk and urgency. Many organizations rehost first to exit a data center quickly, then replatform or refactor once the workloads are on AWS. On the exam you will see a short description of what a company does with an application and must name the strategy."
            },
            {
              "type": "h",
              "text": "The 7 Rs"
            },
            {
              "type": "table",
              "headers": [
                "Strategy",
                "What happens",
                "Typical reason"
              ],
              "rows": [
                [
                  "Retire",
                  "Decommission the application because it is no longer useful.",
                  "Discovery shows nobody uses it, or another system already provides the function."
                ],
                [
                  "Retain (revisit)",
                  "Keep the application where it is for now.",
                  "Recently upgraded, compliance or latency constraints, or not worth moving yet."
                ],
                [
                  "Rehost (\"lift and shift\")",
                  "Move servers to Amazon EC2 without changing the application.",
                  "Migrate quickly at scale and optimize later; often automated with AWS Application Migration Service."
                ],
                [
                  "Relocate (\"hypervisor-level lift and shift\")",
                  "Move a whole virtualized environment, for example VMware workloads to VMware Cloud on AWS, without buying hardware or changing applications.",
                  "Move many virtual machines fast with existing tools and skills."
                ],
                [
                  "Replatform (\"lift, tinker and shift\")",
                  "Make a few cloud optimizations without changing the core architecture, such as moving a self-managed database to Amazon RDS.",
                  "Gain tangible benefits (less admin work) with modest effort."
                ],
                [
                  "Repurchase (\"drop and shop\")",
                  "Replace the application with a different product, typically software as a service (SaaS).",
                  "Move from a self-hosted CRM or HR system to a SaaS subscription."
                ],
                [
                  "Refactor / re-architect",
                  "Reimagine the application using cloud-native features, for example breaking a monolith into microservices or going serverless.",
                  "Need scale, speed or features the current architecture cannot deliver; highest effort, greatest long-term benefit."
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Order by effort",
              "text": "Roughly from least to most change: retire and retain (no move), rehost and relocate (no code changes), replatform (small changes), repurchase (new product), refactor (rebuild). If a scenario stresses \"as fast as possible with no code changes\", think **rehost**. If it stresses \"cloud-native\" or \"microservices\", think **refactor**."
            },
            {
              "type": "h",
              "text": "Migration tools"
            },
            {
              "type": "ul",
              "items": [
                "**AWS Application Migration Service (AWS MGN)**: the primary service for rehosting. It continuously replicates source servers (physical, virtual or from another cloud) to AWS and launches them as EC2 instances at cutover with minimal downtime.",
                "**AWS Database Migration Service (AWS DMS)**: migrates databases to AWS while the source stays operational, between the same engines (homogeneous) or different engines (heterogeneous, with schema conversion through DMS Schema Conversion or the AWS Schema Conversion Tool).",
                "**AWS DataSync**: an online service that automates and accelerates copying large amounts of file and object data between on-premises storage and AWS storage such as Amazon S3, Amazon EFS and Amazon FSx.",
                "**AWS Snow Family (AWS Snowball Edge)**: rugged physical devices shipped to your site to move very large datasets offline when network transfer would take too long, and to run edge computing in disconnected locations. AWS has retired some members (Snowmobile and Snowcone) and limits new Snowball customers, so check current availability.",
                "**AWS Migration Hub**: a single place to discover servers, plan and track migrations across AWS and partner tools. AWS also offers **AWS Transform** for AI-assisted migration planning and modernization."
              ]
            },
            {
              "type": "scenario",
              "situation": "A media company called Northwind Pixel has 600 TB of video archives in its data center and a 1 Gbps internet link that is already busy. It wants the archives in Amazon S3 within a few weeks. It also has a VMware estate of 300 virtual machines it wants to move without retraining staff or changing applications.",
              "question": "Which tools and strategies fit?",
              "answer": "At 1 Gbps, 600 TB would take well over two months even with the whole link, so an **offline transfer using AWS Snowball Edge devices** is the realistic choice for the archives. For the virtual machines, **relocate** them to **VMware Cloud on AWS**: the team keeps its VMware tools and skills, and no applications change. Rehosting each server with AWS Application Migration Service would also work, but it moves the workloads onto EC2, which is not what \"no retraining\" implies."
            }
          ],
          "keyTerms": [
            {
              "term": "Rehost",
              "def": "Lift and shift: move an application to Amazon EC2 without changing it."
            },
            {
              "term": "Replatform",
              "def": "Lift, tinker and shift: make small cloud optimizations, such as moving to a managed database, without changing the core architecture."
            },
            {
              "term": "Refactor",
              "def": "Re-architect an application to use cloud-native features such as microservices or serverless."
            },
            {
              "term": "Repurchase",
              "def": "Replace an application with a different product, usually a SaaS offering."
            },
            {
              "term": "Relocate",
              "def": "Move a virtualized environment, such as VMware, to the cloud at the hypervisor level without changes."
            },
            {
              "term": "AWS Application Migration Service",
              "def": "Service that replicates servers to AWS and launches them as EC2 instances for rehost migrations."
            },
            {
              "term": "AWS Database Migration Service (AWS DMS)",
              "def": "Service that migrates databases to AWS with minimal downtime, between the same or different engines."
            },
            {
              "term": "AWS Snowball Edge",
              "def": "A physical device for moving very large amounts of data to AWS offline and for edge computing."
            }
          ],
          "examTips": [
            "\"Lift and shift\" is rehost; \"lift, tinker and shift\" is replatform; \"drop and shop\" or \"move to SaaS\" is repurchase.",
            "Moving a self-managed database to Amazon RDS with no code changes is a classic replatform example.",
            "Large data plus a slow or unavailable network points to the Snow Family; ongoing online file transfer points to AWS DataSync; databases point to AWS DMS; whole servers point to AWS Application Migration Service.",
            "Retire and retain are real strategies; not every application has to move."
          ],
          "sources": [
            {
              "title": "AWS Prescriptive Guidance: About the migration strategies",
              "url": "https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html"
            },
            {
              "title": "What is AWS Application Migration Service?",
              "url": "https://docs.aws.amazon.com/mgn/latest/ug/what-is-application-migration-service.html"
            },
            {
              "title": "What is AWS Database Migration Service?",
              "url": "https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html"
            }
          ]
        }
      ]
    },
    {
      "id": "1.4",
      "title": "Understand concepts of cloud economics.",
      "lessons": [
        {
          "id": "1.4.1",
          "skill": "Explain the economics of the cloud, including fixed vs variable costs, total cost of ownership, licensing options, rightsizing, automation and managed services.",
          "title": "Cloud Economics and Total Cost of Ownership",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Cloud economics is about understanding where the money goes before and after a move to AWS. On premises, most IT cost is **fixed**: you buy servers, storage and network gear up front, lease data center space, and pay for power and staff whether the servers are busy or idle. In the cloud, most cost becomes **variable**: you pay per second, per gigabyte or per request for what you actually use. This shift changes how finance plans budgets, but it also means waste becomes visible, and fixable, every month."
            },
            {
              "type": "p",
              "text": "A fair comparison between on premises and AWS must look at **total cost of ownership (TCO)**, not just the price of a server versus the price of an EC2 instance. Many on-premises costs are indirect or sit in other budgets (facilities, power, staff), so simple comparisons make the data center look cheaper than it is. The table shows the main TCO components and how each changes on AWS."
            },
            {
              "type": "table",
              "headers": [
                "Cost area",
                "On premises (you pay)",
                "On AWS"
              ],
              "rows": [
                [
                  "Hardware",
                  "Servers, storage, network equipment, refreshed every few years",
                  "Included in the service price"
                ],
                [
                  "Facilities",
                  "Data center space, racks, cooling, physical security",
                  "Included; AWS runs the facilities"
                ],
                [
                  "Power",
                  "Electricity for servers and cooling, often in a separate budget",
                  "Included in the service price"
                ],
                [
                  "Staff (labor)",
                  "People to rack, patch, repair and replace hardware and to manage databases and operating systems",
                  "Reduced, especially with managed services"
                ],
                [
                  "Software licensing",
                  "Licenses bought up front plus annual support",
                  "Bring your own license (BYOL) or license-included pricing"
                ],
                [
                  "Over-provisioning",
                  "Capacity bought for peak demand sits idle",
                  "Scale to demand; pay only for what runs"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Licensing: BYOL vs license-included",
              "text": "With **bring your own license (BYOL)** you reuse licenses you already own (for example Microsoft Windows Server or Oracle Database) on AWS, subject to the vendor's license terms; Amazon EC2 Dedicated Hosts help where licenses are tied to physical cores or sockets. With **license-included** pricing, the license cost is built into the hourly price of the instance or database, so you buy no separate license. AWS License Manager helps track license usage either way."
            },
            {
              "type": "h",
              "text": "Levers that lower cloud cost"
            },
            {
              "type": "ul",
              "items": [
                "**Rightsizing**: match instance types and sizes to actual workload needs, using tools such as AWS Compute Optimizer and Cost Explorer recommendations. Over-sized instances are one of the most common sources of waste.",
                "**Automation**: turn off development and test environments at night and at weekends, scale with Auto Scaling, and build environments from code so they can be created and deleted on demand.",
                "**Managed services**: services such as Amazon RDS, Amazon DynamoDB and AWS Lambda shift patching, backups and server management to AWS, cutting labor cost and operational burden.",
                "**Pricing models**: commit to steady usage with Savings Plans or Reserved Instances, and use Spot Instances for interruptible work (covered in Domain 4).",
                "**Economies of scale**: AWS's purchasing power and efficiency lower unit prices, and AWS has reduced prices many times since it launched."
              ]
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems compares its on-premises costs with AWS. The IT team's spreadsheet only lists server purchase prices and shows AWS as more expensive. The finance director suspects the comparison is incomplete.",
              "question": "What should a proper TCO analysis add?",
              "answer": "It should add the costs the spreadsheet leaves out: **data center facilities** (space, cooling, physical security), **power**, **staff time** for hardware and software maintenance, **software licensing and support**, hardware refresh cycles, and the cost of idle capacity bought for peaks. On the AWS side it should assume rightsized instances, automation to switch off unused environments, managed services that reduce labor, and suitable pricing models. AWS Pricing Calculator estimates the AWS side."
            },
            {
              "type": "p",
              "text": "Cloud economics is also about value, not only cost. Faster experiments, quicker releases and the ability to enter new markets can be worth more than the hardware savings. AWS describes this as the **cloud value framework**: cost savings, staff productivity, operational resilience and business agility. A good business case includes all four, and the exam may describe any of them as a benefit of moving to AWS."
            }
          ],
          "keyTerms": [
            {
              "term": "Fixed cost",
              "def": "A cost that stays the same regardless of usage, such as purchased servers or a data center lease."
            },
            {
              "term": "Variable cost",
              "def": "A cost that rises and falls with usage, such as paying per hour for an EC2 instance."
            },
            {
              "term": "Total cost of ownership (TCO)",
              "def": "All direct and indirect costs of running IT, including hardware, facilities, power, staff and licensing."
            },
            {
              "term": "Rightsizing",
              "def": "Matching resource types and sizes to the workload's real performance and capacity needs at the lowest cost."
            },
            {
              "term": "Bring your own license (BYOL)",
              "def": "Using software licenses you already own on AWS, subject to the vendor's license terms."
            },
            {
              "term": "License-included",
              "def": "Pricing where the software license cost is built into the AWS hourly or monthly price."
            },
            {
              "term": "Managed service",
              "def": "An AWS service where AWS handles operational tasks such as patching, backups and scaling."
            }
          ],
          "examTips": [
            "Moving to AWS turns mostly fixed costs into mostly variable costs; questions may phrase this as \"capex to opex\".",
            "TCO comparisons must include facilities, power, staff and licensing, not only hardware.",
            "Rightsizing, automation (switching off idle resources) and managed services are the core cost levers the exam names.",
            "Managed services reduce operational burden and labor cost, even when their unit price looks higher than a self-managed server."
          ],
          "sources": [
            {
              "title": "How AWS Pricing Works",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/how-aws-pricing-works/welcome.html"
            },
            {
              "title": "AWS Pricing",
              "url": "https://aws.amazon.com/pricing/"
            },
            {
              "title": "AWS Cloud Economics",
              "url": "https://aws.amazon.com/economics/"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q01",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A startup called PaperKite runs a ticketing site whose traffic jumps twentyfold for one hour when popular events go on sale, then falls back. The founders do not want to pay for idle servers the rest of the month. Which benefit of the AWS Cloud addresses this need?",
      "options": [
        "Elasticity, adding and removing capacity as demand changes",
        "Economies of scale, because AWS buys hardware in bulk",
        "Fault tolerance, because components are redundant",
        "Global reach, because Regions exist on many continents"
      ],
      "answer": [
        0
      ],
      "explanation": "Elasticity lets resources grow for the peak and shrink afterwards, so PaperKite pays only for the hour of extra capacity. Economies of scale lower AWS's unit prices in general but do not remove idle capacity. Fault tolerance and global reach are real benefits but do not address paying for unused servers."
    },
    {
      "id": "d1-q02",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer's finance team notes that before the move to AWS it spent a large sum every four years on new servers, but now its IT spending appears as a monthly bill that follows usage. Which advantage of cloud computing does this describe?",
      "options": [
        "Benefit from massive economies of scale",
        "Stop spending money running data centers",
        "Trade fixed expense for variable expense",
        "Increase speed and agility of delivery"
      ],
      "answer": [
        2
      ],
      "explanation": "Replacing large up-front hardware purchases (capital expense) with pay-as-you-go spending that follows usage is trading fixed expense for variable expense. Economies of scale describe why AWS prices are low, not how the spending pattern changes. Speed and agility relate to time to deliver, not to the shape of the bill."
    },
    {
      "id": "d1-q03",
      "skill": "1.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Sakura Systems is preparing a business case for moving to AWS. Which TWO statements correctly describe benefits of the AWS Cloud? (Choose two.)",
      "options": [
        "AWS passes on savings from aggregated customer usage as lower prices",
        "AWS guarantees that every workload costs less than on premises",
        "Customers must sign multi-year contracts before using any service",
        "Moving to AWS removes all security responsibility from the customer",
        "Resources can be launched in Regions worldwide within minutes"
      ],
      "answer": [
        0,
        4
      ],
      "explanation": "Economies of scale let AWS lower prices for everyone, and deploying into Regions around the world in minutes is the \"go global in minutes\" advantage. AWS does not guarantee lower cost for every workload; savings depend on rightsizing and usage. Most services need no long-term contract, and customers always keep security responsibilities in the cloud."
    },
    {
      "id": "d1-q04",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A solutions architect is designing a workload so that it automatically recovers when an instance fails and regularly tests its recovery procedures. Which pillar of the AWS Well-Architected Framework do these practices belong to?",
      "options": [
        "Performance efficiency",
        "Reliability",
        "Operational excellence",
        "Cost optimization"
      ],
      "answer": [
        1
      ],
      "explanation": "Automatically recovering from failure and testing recovery procedures are design principles of the reliability pillar. Operational excellence is tempting because it covers running workloads, but its principles focus on operations as code, small reversible changes and learning from events. Performance efficiency and cost optimization address resource efficiency and spend."
    },
    {
      "id": "d1-q05",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A company wants to review several of its workloads against AWS best practices, record the high-risk issues found, and track improvements over time at no extra cost. Which AWS offering should it use?",
      "options": [
        "AWS Trusted Advisor",
        "AWS Config",
        "AWS Cloud Adoption Framework",
        "AWS Well-Architected Tool"
      ],
      "answer": [
        3
      ],
      "explanation": "The AWS Well-Architected Tool is a free console service that reviews workloads against the framework's pillars, lists high and medium risks, produces an improvement plan and saves milestones. AWS Trusted Advisor runs automated checks on account resources rather than a structured workload review. AWS Config tracks resource configuration, and AWS CAF is guidance for organizational cloud adoption."
    },
    {
      "id": "d1-q06",
      "skill": "1.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "An architecture review board is checking that a training slide lists the pillars of the AWS Well-Architected Framework correctly. Which TWO items are pillars of the framework? (Choose two.)",
      "options": [
        "Scalability",
        "Sustainability",
        "Elasticity",
        "Agility",
        "Operational excellence"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "The six pillars are operational excellence, security, reliability, performance efficiency, cost optimization and sustainability. Scalability, elasticity and agility are cloud benefits that the pillars help you achieve, but none of them is a pillar name, which is why they make convincing distractors."
    },
    {
      "id": "d1-q07",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A regional bank adopting the cloud finds that its operations staff lack cloud skills and that teams resist new ways of working. Which perspective of the AWS Cloud Adoption Framework (AWS CAF) focuses on this challenge?",
      "options": [
        "Governance",
        "Operations",
        "People",
        "Platform"
      ],
      "answer": [
        2
      ],
      "explanation": "The People perspective covers culture evolution, transformational leadership, workforce transformation and cloud fluency (training). Operations is tempting because operations staff are involved, but that perspective covers how cloud services are run and monitored, not skills and culture. Governance covers program, risk and financial oversight."
    },
    {
      "id": "d1-q08",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The CFO of a logistics company asks how adopting AWS, guided by the AWS Cloud Adoption Framework, can benefit the business. Which outcome does AWS CAF identify as a business benefit of cloud transformation?",
      "options": [
        "Elimination of all on-premises IT staff",
        "Improved environmental, social and governance (ESG) performance",
        "A guaranteed fixed IT budget for five years",
        "Automatic compliance with every industry regulation"
      ],
      "answer": [
        1
      ],
      "explanation": "AWS CAF names four business outcomes: reduced business risk, improved ESG performance, increased revenue and increased operational efficiency. The cloud changes roles rather than removing all IT staff, spending becomes variable rather than fixed, and compliance remains a shared responsibility rather than something AWS provides automatically."
    },
    {
      "id": "d1-q09",
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "During migration planning, a company decides to move its self-managed MySQL database from an on-premises server to Amazon RDS for MySQL. The application code will not change. Which migration strategy is this?",
      "options": [
        "Rehost",
        "Refactor",
        "Repurchase",
        "Replatform"
      ],
      "answer": [
        3
      ],
      "explanation": "Moving to a managed database service to gain benefits such as automated backups and patching, without changing the core application, is replatforming (\"lift, tinker and shift\"). Rehost is tempting, but it would move the database server to Amazon EC2 unchanged. Refactor means re-architecting the application, and repurchase means switching to a different product such as SaaS."
    },
    {
      "id": "d1-q10",
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "hard",
      "question": "Northwind Pixel needs to move 500 TB of archived video from its data center to Amazon S3 within a few weeks. Its internet connection is slow and already heavily used. Which AWS service is the MOST suitable for the transfer?",
      "options": [
        "AWS Snowball Edge",
        "AWS DataSync",
        "AWS Database Migration Service",
        "AWS Application Migration Service"
      ],
      "answer": [
        0
      ],
      "explanation": "Snowball Edge devices move very large datasets offline by shipping physical storage, avoiding a slow, busy network link. AWS DataSync is tempting because it copies files to Amazon S3, but it transfers data over the network, which would take far too long here. AWS DMS migrates databases, and AWS Application Migration Service replicates whole servers."
    },
    {
      "id": "d1-q11",
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An IT manager builds a spreadsheet comparing on-premises costs with AWS but includes only server purchase prices. Which additional cost should a total cost of ownership (TCO) comparison include?",
      "options": [
        "The price of AWS training courses for executives",
        "Fees for using the AWS Pricing Calculator",
        "Data center power, cooling and facility space",
        "The one-time fee for opening an AWS account"
      ],
      "answer": [
        2
      ],
      "explanation": "A TCO analysis must include indirect on-premises costs such as power, cooling, facility space, staff and licensing, which are often missing from simple hardware comparisons. AWS Pricing Calculator is free, and there is no fee to open an AWS account, so neither adds cost. Optional training is not a core TCO component."
    },
    {
      "id": "d1-q12",
      "skill": "1.4.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A software company wants to lower its ongoing AWS costs and reduce the time its small team spends on routine administration. Which TWO actions support these goals? (Choose two.)",
      "options": [
        "Buy extra instance capacity in advance for possible future growth",
        "Rightsize instances to match measured CPU and memory usage",
        "Run every development environment 24 hours a day for convenience",
        "Keep all databases self-managed on EC2 to control patching",
        "Move self-managed databases to a managed service such as Amazon RDS"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Rightsizing removes the waste of over-sized instances, and managed services such as Amazon RDS shift patching, backups and maintenance to AWS, reducing operational burden. Buying capacity in advance for growth that may not come recreates on-premises over-provisioning, and leaving development environments running around the clock wastes money that automation could save. Self-managing databases adds to the team's workload."
    }
  ]
};
