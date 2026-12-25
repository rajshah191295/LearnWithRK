/* People, companies and figures in scenarios are fictional examples. All explanations and questions are our own writing. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Cloud Technology and Services",
  "weight": 34,
  "summary": "Domain 3 is the largest part of the exam and asks whether you can recognize the main AWS services and match each one to a business need. It starts with how you work with AWS (console, CLI, SDKs, infrastructure as code, and cloud, hybrid and on-premises deployment) and how the global infrastructure of Regions, Availability Zones and edge locations supports availability, disaster recovery and low latency. It then covers the core building blocks: compute, databases, networking and storage, followed by AI/ML, analytics, application integration, end-user computing, IoT, business applications, and management and developer tools. Expect short scenarios that describe a requirement in plain words; the right answer is usually the service that meets it with the least operational effort.",
  "objectives": [
    "Choose the right way to access and manage AWS (Management Console, AWS CLI, SDKs, APIs, AWS CloudShell) and explain when infrastructure as code with AWS CloudFormation or the AWS CDK is the better choice.",
    "Compare cloud, hybrid and on-premises deployment models and recognize where AWS Outposts fits.",
    "Describe Regions, Availability Zones, edge locations, Local Zones and Wavelength Zones, and use them to design for high availability, disaster recovery and low latency.",
    "Select a Region based on data residency and compliance, latency to users, service availability and price.",
    "Match compute needs to Amazon EC2 instance families, containers (Amazon ECS, Amazon EKS, AWS Fargate), serverless (AWS Lambda) and simplified options such as AWS Elastic Beanstalk and Amazon Lightsail, and explain Auto Scaling and Elastic Load Balancing.",
    "Choose between self-managed and managed databases and pick the right purpose-built engine (relational, key-value, in-memory, document, graph, wide-column), including migration with AWS DMS and AWS SCT.",
    "Identify the core network services: Amazon VPC components, Amazon Route 53, Amazon CloudFront, AWS Global Accelerator, and the hybrid connectivity options (Site-to-Site VPN, Client VPN, Direct Connect, Transit Gateway).",
    "Distinguish object, block and file storage (Amazon S3 and its storage classes, Amazon EBS, Amazon EFS, Amazon FSx) and the hybrid, backup and recovery services that protect data.",
    "Recognize the purpose of the AWS AI/ML services (Amazon SageMaker AI, Amazon Bedrock, Amazon Q and the task-specific AI services) and the analytics services (Athena, Glue, EMR, Kinesis, Redshift, QuickSight, OpenSearch Service).",
    "Identify application integration, end-user computing, frontend, IoT, business application, management, governance and developer tool services from a description of what they do."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Explain the ways to deploy and operate in the AWS Cloud",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Choose an access method and deployment model for AWS, and explain why infrastructure as code beats manual setup for repeatable work.",
          "title": "Ways to Access, Deploy and Operate on AWS",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Every action in AWS, whether you click a button or run a script, ends up as a call to an AWS **API** (application programming interface). The different access methods are just different front doors to the same APIs. The **AWS Management Console** is the web interface: easy to learn, visual and good for exploring or for one-off tasks. The **AWS Command Line Interface (CLI)** lets you type or script commands, the **AWS SDKs** let developers call AWS from code written in languages such as Python, Java or JavaScript, and **AWS CloudShell** is a browser-based shell, already signed in with your console credentials and preloaded with the CLI, so you can run commands without installing anything."
            },
            {
              "type": "table",
              "headers": [
                "Method",
                "What it is",
                "Best for"
              ],
              "rows": [
                [
                  "AWS Management Console",
                  "Web-based graphical interface (also available as a mobile app)",
                  "Learning, exploring, one-time tasks, viewing dashboards"
                ],
                [
                  "AWS CLI",
                  "Command-line tool installed on your computer",
                  "Scripting and automating repeated admin tasks"
                ],
                [
                  "AWS SDKs",
                  "Libraries for programming languages",
                  "Applications that call AWS services from code"
                ],
                [
                  "AWS CloudShell",
                  "Browser-based shell with the CLI preinstalled and pre-authenticated",
                  "Quick commands without installing or configuring tools"
                ],
                [
                  "APIs (direct)",
                  "HTTPS requests to service endpoints",
                  "What all of the above use underneath"
                ]
              ]
            },
            {
              "type": "p",
              "text": "The CLI, SDKs and direct API calls are called **programmatic access**. They need credentials such as access keys or, better, temporary credentials from an IAM role or IAM Identity Center, while the console uses a user name and password plus MFA. On the exam, if a scenario talks about automation, scripts or an application calling AWS, the answer points to programmatic access; if it talks about a person clicking through a visual interface, it points to the console."
            },
            {
              "type": "p",
              "text": "Building an environment by clicking through the console works once, but it is slow to repeat and easy to get slightly wrong each time. **Infrastructure as code (IaC)** means describing your resources in a template file and letting AWS build them for you. **AWS CloudFormation** reads a JSON or YAML template and creates, updates or deletes the whole set of resources (called a **stack**) in the correct order. The **AWS Cloud Development Kit (AWS CDK)** lets developers define the same infrastructure in familiar programming languages, and it turns that code into CloudFormation templates. Because the template is a file, it can be version-controlled, reviewed and reused to create identical development, test and production environments, or the same setup in another Region."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "One-time vs repeatable",
              "text": "A **one-time** task (checking a setting, trying a service) suits the console. A **repeatable** task (deploying the same environment many times, rebuilding after a disaster, standardizing setups across accounts) suits infrastructure as code. If a question mentions consistency, avoiding human error or quickly recreating environments, think **AWS CloudFormation**."
            },
            {
              "type": "h",
              "text": "Deployment models: cloud, hybrid and on-premises"
            },
            {
              "type": "ul",
              "items": [
                "**Cloud (all-in cloud):** the application runs entirely on AWS, either built new in the cloud or fully migrated.",
                "**Hybrid:** some resources stay in your own data center and connect to AWS, for example a legacy system on premises with new services in the cloud.",
                "**On-premises (private cloud):** everything runs in your own data center using virtualization and management tools.",
                "**AWS Outposts** brings AWS-managed racks and servers into your own data center, so you can run AWS services on premises with the same APIs and tools. It suits workloads that need very low latency to on-site systems, local data processing or data that must stay on site."
              ]
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems sets up a three-tier web environment by hand in the console. Each time it builds a new test environment, small differences creep in and testing results do not match production.",
              "question": "What should the team change?",
              "answer": "Describe the environment once as infrastructure as code with AWS CloudFormation (or the AWS CDK, if developers prefer a programming language) and deploy every environment from that template. Each stack is then built the same way, changes are tracked in version control, and environments can be recreated in minutes. The console is fine for exploring, but it is the wrong tool for repeatable deployments."
            }
          ],
          "keyTerms": [
            {
              "term": "AWS Management Console",
              "def": "The web-based graphical interface for managing AWS services."
            },
            {
              "term": "AWS CLI",
              "def": "A command-line tool for controlling AWS services and scripting tasks."
            },
            {
              "term": "AWS SDK",
              "def": "Language-specific libraries that let application code call AWS APIs."
            },
            {
              "term": "AWS CloudShell",
              "def": "A browser-based, pre-authenticated shell with the AWS CLI already installed."
            },
            {
              "term": "Infrastructure as code (IaC)",
              "def": "Defining and provisioning infrastructure from template or code files instead of manual steps."
            },
            {
              "term": "AWS CloudFormation",
              "def": "The AWS service that provisions a stack of resources from a JSON or YAML template."
            },
            {
              "term": "AWS CDK",
              "def": "A framework to define cloud infrastructure in programming languages; it synthesizes CloudFormation templates."
            },
            {
              "term": "AWS Outposts",
              "def": "AWS-managed infrastructure installed in a customer's data center to run AWS services on premises."
            }
          ],
          "examTips": [
            "Automation, scripts or applications calling AWS mean programmatic access (CLI, SDK, API); a person working visually means the console.",
            "Repeatable, consistent environments with fewer human errors point to AWS CloudFormation or the AWS CDK.",
            "Running AWS services inside your own data center for low latency or local data processing points to AWS Outposts.",
            "CloudShell needs no local installation and uses the credentials of the signed-in console user."
          ],
          "sources": [
            {
              "title": "Overview of Amazon Web Services: Introduction",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html"
            },
            {
              "title": "What is AWS CloudFormation?",
              "url": "https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html"
            },
            {
              "title": "What is the AWS Command Line Interface?",
              "url": "https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Define the AWS global infrastructure",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Explain Regions, Availability Zones and edge locations, and use them to choose a Region and design for high availability and disaster recovery.",
          "title": "Regions, Availability Zones and the Edge",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "AWS runs its services from data centers spread around the world, organized in layers. A **Region** is a separate geographic area, such as Tokyo or Frankfurt, and each Region is isolated from the others. Inside each Region are several **Availability Zones (AZs)**: one or more discrete data centers with their own power, cooling and networking, physically separated by a meaningful distance but linked with high-bandwidth, low-latency connections. Most Regions have three or more AZs. Because AZs fail independently, spreading an application across at least two of them protects it from a single data center problem."
            },
            {
              "type": "table",
              "headers": [
                "Component",
                "What it is",
                "Typical use"
              ],
              "rows": [
                [
                  "Region",
                  "An isolated geographic area containing multiple AZs",
                  "Where your data and workloads live; data residency and disaster recovery"
                ],
                [
                  "Availability Zone",
                  "One or more data centers with independent power and networking inside a Region",
                  "High availability and fault tolerance within a Region"
                ],
                [
                  "Edge location",
                  "A site in many cities used by Amazon CloudFront, Route 53 and other edge services",
                  "Caching content and answering DNS close to users"
                ],
                [
                  "Local Zone",
                  "An extension of a Region placed near a large city",
                  "Single-digit millisecond latency for users in that metro area (media, gaming)"
                ],
                [
                  "Wavelength Zone",
                  "AWS compute and storage inside a telecom provider's 5G network",
                  "Ultra-low latency mobile and connected-device applications"
                ],
                [
                  "AWS Outposts",
                  "AWS racks and servers in your own data center",
                  "Low latency to on-site systems, local data processing"
                ]
              ]
            },
            {
              "type": "h",
              "text": "High availability vs disaster recovery"
            },
            {
              "type": "p",
              "text": "**High availability** means keeping an application running when part of the infrastructure fails. On AWS, the standard pattern is to run resources in **multiple Availability Zones** in one Region, for example EC2 instances in two AZs behind a load balancer, or an Amazon RDS Multi-AZ database. **Disaster recovery** protects against a larger event affecting a whole Region, so you copy data and, if needed, standby resources to **another Region**. AWS does not copy your data between Regions automatically; you choose to do it, which keeps you in control of where your data lives."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Multi-AZ is not multi-Region",
              "text": "A common trap: a question asks how to survive the failure of a single data center. The answer is to deploy across **multiple Availability Zones**, not multiple Regions. Use multiple Regions when the requirement is to survive a Region-wide outage, to serve users on different continents with low latency, or to meet a disaster recovery plan that names a second geography."
            },
            {
              "type": "h",
              "text": "Choosing a Region: four factors"
            },
            {
              "type": "ol",
              "items": [
                "**Compliance and data residency:** laws or contracts may require data to stay in a specific country. This usually comes first.",
                "**Latency (proximity to users):** a Region close to your customers gives faster responses.",
                "**Service and feature availability:** not every service or instance type is available in every Region, and new services often launch in a few Regions first.",
                "**Pricing:** prices for the same service differ between Regions because of local costs such as taxes, power and land."
              ]
            },
            {
              "type": "scenario",
              "situation": "A regional bank in Germany must keep customer data inside the European Union. Most customers are in Germany, and the bank wants its online banking site to stay up if one data center fails.",
              "question": "How should the bank place its workload?",
              "answer": "Choose an EU Region close to its customers, such as Europe (Frankfurt), to meet data residency and latency needs, and deploy across at least two Availability Zones in that Region for high availability. If the bank also wants disaster recovery for a Region-wide event, it can replicate data to a second EU Region so residency rules still hold."
            }
          ],
          "keyTerms": [
            {
              "term": "Region",
              "def": "A physically isolated geographic area of AWS that contains multiple Availability Zones."
            },
            {
              "term": "Availability Zone (AZ)",
              "def": "One or more discrete data centers with redundant power and networking within a Region."
            },
            {
              "term": "Edge location",
              "def": "A site close to end users where services such as CloudFront and Route 53 deliver content and DNS answers."
            },
            {
              "term": "Local Zone",
              "def": "An extension of a Region placed near a major city for very low latency."
            },
            {
              "term": "Wavelength Zone",
              "def": "AWS infrastructure embedded in telecom 5G networks for ultra-low latency mobile applications."
            },
            {
              "term": "High availability",
              "def": "Designing a system to keep running when components fail, typically by using multiple AZs."
            },
            {
              "term": "Disaster recovery",
              "def": "Preparing to restore workloads after a major event, often by replicating to another Region."
            }
          ],
          "examTips": [
            "Surviving a data center failure means multiple Availability Zones; surviving a Region-wide event means another Region.",
            "When a question mentions laws or data that must stay in a country, data residency drives the Region choice.",
            "Edge locations serve CloudFront and Route 53; they are far more numerous than Regions and are not where you launch EC2 instances.",
            "Data does not leave a Region unless you configure replication or transfer it."
          ],
          "sources": [
            {
              "title": "AWS Global Infrastructure",
              "url": "https://aws.amazon.com/about-aws/global-infrastructure/"
            },
            {
              "title": "Regions and Zones (Amazon EC2 User Guide)",
              "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.3",
      "title": "Identify AWS compute services",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Match a workload to the right AWS compute option (EC2 instance family, containers, serverless or a simplified platform) and explain how Auto Scaling and load balancing keep it available.",
          "title": "Compute: EC2, Containers and Serverless",
          "minutes": 15,
          "content": [
            {
              "type": "p",
              "text": "Compute is the processing power that runs your applications. AWS offers a range of options that trade control for convenience. **Amazon EC2** (Elastic Compute Cloud) gives you virtual servers, called **instances**, where you choose the operating system and manage patching and software yourself. **Containers** package an application with everything it needs so it runs the same way everywhere. **Serverless** compute with **AWS Lambda** runs your code only when an event triggers it, with no servers for you to manage at all. The further you move toward serverless, the less you manage and the more AWS takes on under the shared responsibility model."
            },
            {
              "type": "table",
              "headers": [
                "Family",
                "Balanced toward",
                "Example workloads"
              ],
              "rows": [
                [
                  "General purpose",
                  "Balance of CPU, memory and networking",
                  "Web servers, small databases, code repositories"
                ],
                [
                  "Compute optimized",
                  "High-performance processors",
                  "Batch processing, gaming servers, scientific modeling, high-traffic web servers"
                ],
                [
                  "Memory optimized",
                  "Large amounts of memory",
                  "In-memory databases, real-time big data analytics"
                ],
                [
                  "Storage optimized",
                  "High, fast access to local storage",
                  "Data warehousing, large transactional databases, log processing"
                ],
                [
                  "Accelerated computing",
                  "GPUs or other hardware accelerators",
                  "Machine learning training and inference, graphics, video encoding"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Containers and serverless"
            },
            {
              "type": "ul",
              "items": [
                "**Amazon ECS (Elastic Container Service):** AWS's own fully managed container orchestration service.",
                "**Amazon EKS (Elastic Kubernetes Service):** managed Kubernetes, for teams that already use or want open-source Kubernetes.",
                "**AWS Fargate:** a serverless compute engine for ECS and EKS, so you run containers without managing the underlying servers.",
                "**Amazon ECR (Elastic Container Registry):** a managed registry to store and share container images.",
                "**AWS Lambda:** runs code in response to events (a file upload, an API request, a schedule); you pay only for the compute time used, and it scales automatically. Each invocation has a maximum run time of 15 minutes."
              ]
            },
            {
              "type": "h",
              "text": "Scaling, load balancing and simpler platforms"
            },
            {
              "type": "p",
              "text": "**Amazon EC2 Auto Scaling** adds instances when demand rises and removes them when it falls, and it replaces unhealthy instances, so you pay for what you need and stay available. **Elastic Load Balancing (ELB)** spreads incoming traffic across healthy targets in multiple Availability Zones; together, Auto Scaling and ELB are the classic pattern for an elastic, highly available web tier. For teams that do not want to assemble these pieces, **AWS Elastic Beanstalk** takes your application code and handles provisioning, load balancing, scaling and monitoring for you, while you keep access to the underlying resources. **Amazon Lightsail** offers simple virtual private servers with a predictable monthly bundle, aimed at small websites and simple applications. **AWS Batch** plans and runs large numbers of batch computing jobs, choosing and scaling the compute for you."
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Read the clue words",
              "text": "\"Run code in response to events, no servers\" means **Lambda**. \"Containers without managing servers\" means **Fargate**. \"Kubernetes\" means **EKS**. \"Upload code and let AWS handle the infrastructure\" means **Elastic Beanstalk**. \"Simple, low-cost bundle for a small site\" means **Lightsail**. \"Full control of the operating system\" means **EC2**."
            },
            {
              "type": "scenario",
              "situation": "PaperKite, a small startup, resizes every image users upload. Uploads are rare at night and spike during marketing campaigns. The team has no operations staff.",
              "question": "Which compute option fits best?",
              "answer": "AWS Lambda, triggered by each upload to Amazon S3. It scales automatically with the number of uploads, costs nothing while idle and requires no server management. EC2 with Auto Scaling would also scale, but the team would still have to patch and manage the instances and would pay for at least one running instance during quiet periods."
            }
          ],
          "keyTerms": [
            {
              "term": "Amazon EC2",
              "def": "Resizable virtual servers (instances) where you control the operating system and software."
            },
            {
              "term": "Instance family",
              "def": "A group of EC2 instance types optimized for a resource profile, such as compute or memory."
            },
            {
              "term": "AWS Lambda",
              "def": "Serverless, event-driven compute that runs code without provisioning servers, billed for compute time used."
            },
            {
              "term": "AWS Fargate",
              "def": "Serverless compute engine for running containers on Amazon ECS or Amazon EKS."
            },
            {
              "term": "Amazon ECS / Amazon EKS",
              "def": "Managed container orchestration: ECS is AWS-native, EKS runs Kubernetes."
            },
            {
              "term": "Amazon EC2 Auto Scaling",
              "def": "Automatically adjusts the number of EC2 instances to match demand and replaces unhealthy ones."
            },
            {
              "term": "Elastic Load Balancing",
              "def": "Distributes incoming traffic across multiple healthy targets, often in several AZs."
            },
            {
              "term": "AWS Elastic Beanstalk",
              "def": "A service that deploys and runs applications while handling capacity, load balancing, scaling and health monitoring."
            }
          ],
          "examTips": [
            "Serverless and event-driven point to Lambda; containers without servers point to Fargate.",
            "Auto Scaling adjusts capacity; Elastic Load Balancing distributes traffic. Questions on elastic, highly available web tiers often need both.",
            "Match the EC2 family to the bottleneck: GPUs for ML means accelerated computing, in-memory databases mean memory optimized.",
            "Lightsail is the simple, fixed-price option for small projects; Elastic Beanstalk is a managed platform for developers who just upload code."
          ],
          "sources": [
            {
              "title": "Amazon EC2 Instance Types",
              "url": "https://aws.amazon.com/ec2/instance-types/"
            },
            {
              "title": "What is AWS Lambda?",
              "url": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html"
            },
            {
              "title": "Overview of Amazon Web Services: Compute",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/compute-services.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.4",
      "title": "Identify AWS database services",
      "lessons": [
        {
          "id": "3.4.1",
          "skill": "Choose between self-managed and managed databases, match a data need to the right purpose-built AWS database, and name the tools for migrating databases.",
          "title": "Databases: Managed, Relational and Purpose-Built",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "You can run a database on AWS in two broad ways. You can install it yourself on an **Amazon EC2 instance**, which gives you full control of the engine version and operating system but leaves you responsible for patching, backups, replication and scaling. Or you can use a **managed database service**, where AWS handles the hardware, operating system and database software patching, automated backups and high availability features, and you focus on your schema, queries and data. The exam favours managed services whenever a scenario stresses reducing operational overhead; self-managed on EC2 is the answer only when the scenario needs something a managed service does not allow, such as access to the operating system or an unsupported engine."
            },
            {
              "type": "h",
              "text": "Relational databases"
            },
            {
              "type": "p",
              "text": "**Amazon RDS** (Relational Database Service) runs familiar engines, including MySQL, PostgreSQL, MariaDB, Oracle and Microsoft SQL Server, as a managed service. A **Multi-AZ** deployment keeps a standby copy in another Availability Zone for automatic failover, and **read replicas** spread read traffic. **Amazon Aurora** is AWS's cloud-built relational database, compatible with MySQL and PostgreSQL, designed for higher performance and availability, with storage that is replicated across three Availability Zones. Choose relational databases when data has a fixed structure with relationships and you need SQL queries and transactions, such as orders, invoices or inventory."
            },
            {
              "type": "h",
              "text": "Purpose-built databases"
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "Type",
                "Typical use"
              ],
              "rows": [
                [
                  "Amazon DynamoDB",
                  "Key-value and document NoSQL, serverless",
                  "High-scale apps needing single-digit millisecond responses: shopping carts, gaming, user profiles"
                ],
                [
                  "Amazon ElastiCache",
                  "In-memory cache (Redis OSS, Valkey, Memcached compatible)",
                  "Speeding up reads by caching frequent queries and sessions"
                ],
                [
                  "Amazon MemoryDB",
                  "Durable in-memory database (Redis OSS and Valkey compatible)",
                  "Ultra-fast primary database for microservices"
                ],
                [
                  "Amazon DocumentDB",
                  "Document database (MongoDB compatible)",
                  "Content management, catalogs, JSON documents"
                ],
                [
                  "Amazon Neptune",
                  "Graph database",
                  "Social networks, fraud detection, recommendation relationships"
                ],
                [
                  "Amazon Keyspaces",
                  "Wide-column (Apache Cassandra compatible)",
                  "Running Cassandra workloads without managing clusters"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Migrating databases",
              "text": "**AWS Database Migration Service (AWS DMS)** moves data from a source database to AWS while the source stays in use, which keeps downtime low. It handles **homogeneous** moves (Oracle to Oracle) and **heterogeneous** moves (Oracle to Aurora PostgreSQL). For heterogeneous moves, the **AWS Schema Conversion Tool (AWS SCT)** converts the schema and code objects, such as stored procedures, to the target engine first."
            },
            {
              "type": "ul",
              "items": [
                "Fixed schema, relationships, SQL, transactions: **RDS** or **Aurora**.",
                "Massive scale, flexible schema, consistent low latency, serverless: **DynamoDB**.",
                "Reduce load on a database by caching repeated reads: **ElastiCache**.",
                "Highly connected data where relationships matter most: **Neptune**.",
                "Existing MongoDB or Cassandra skills and code: **DocumentDB** or **Keyspaces**."
              ]
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems runs an Oracle database on its own servers and wants to move to Amazon Aurora PostgreSQL to cut licensing costs, with as little downtime as possible.",
              "question": "Which AWS tools should it use?",
              "answer": "Use the AWS Schema Conversion Tool to convert the Oracle schema and code to PostgreSQL, then use AWS Database Migration Service to copy the data and keep it in sync while the old database stays live, cutting over when ready. Using DMS alone would not convert the Oracle-specific schema objects, because this is a heterogeneous migration."
            }
          ],
          "keyTerms": [
            {
              "term": "Managed database",
              "def": "A database service where AWS handles infrastructure, patching, backups and availability features."
            },
            {
              "term": "Amazon RDS",
              "def": "Managed relational database service for engines such as MySQL, PostgreSQL, MariaDB, Oracle and SQL Server."
            },
            {
              "term": "Amazon Aurora",
              "def": "AWS's MySQL- and PostgreSQL-compatible relational database built for the cloud."
            },
            {
              "term": "Amazon DynamoDB",
              "def": "Serverless key-value and document NoSQL database with single-digit millisecond performance at any scale."
            },
            {
              "term": "Amazon ElastiCache",
              "def": "Managed in-memory caching service to speed up applications and reduce database load."
            },
            {
              "term": "Amazon Neptune",
              "def": "Managed graph database for highly connected data."
            },
            {
              "term": "AWS DMS",
              "def": "Database Migration Service that migrates data with minimal downtime, between the same or different engines."
            },
            {
              "term": "AWS SCT",
              "def": "Schema Conversion Tool that converts database schemas and code for migrations between different engines."
            }
          ],
          "examTips": [
            "Reducing database administration effort points to a managed service (RDS, Aurora, DynamoDB), not a database on EC2.",
            "Relational plus SQL and transactions means RDS or Aurora; NoSQL key-value with massive scale means DynamoDB.",
            "Caching to speed up reads and offload a database means ElastiCache; relationships such as fraud rings or social graphs mean Neptune.",
            "Heterogeneous migration needs SCT for the schema and DMS for the data; homogeneous migration usually needs only DMS."
          ],
          "sources": [
            {
              "title": "AWS Cloud Databases",
              "url": "https://aws.amazon.com/products/databases/"
            },
            {
              "title": "What is Amazon RDS?",
              "url": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html"
            },
            {
              "title": "What is Amazon DynamoDB?",
              "url": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.5",
      "title": "Identify the AWS network services and what each one is for.",
      "lessons": [
        {
          "id": "3.5.1",
          "skill": "Identify the core AWS networking services (Amazon VPC and its parts, Route 53, CloudFront, Global Accelerator, VPN, Direct Connect, Transit Gateway, VPC peering) and match each to a business need.",
          "title": "Networking on AWS: VPCs, DNS, Content Delivery and Hybrid Connections",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "Every resource you launch on AWS needs a network to live in, and that network is the **Amazon Virtual Private Cloud (Amazon VPC)**: a logically isolated section of the AWS Cloud that you control. You choose its IP address range, split it into **subnets**, and decide which parts can talk to the internet. Think of a VPC as your own private office floor inside a very large shared building: AWS owns the building and its physical security, but you decide where the walls, doors and reception desk go. The Cloud Practitioner exam does not ask you to design networks, but it does expect you to name the right building block for a described need."
            },
            {
              "type": "table",
              "headers": [
                "Component",
                "What it does",
                "Everyday analogy"
              ],
              "rows": [
                [
                  "Subnet",
                  "A range of IP addresses in one Availability Zone. A **public subnet** has a route to an internet gateway; a **private subnet** does not.",
                  "A room on the office floor: the lobby (public) or the back office (private)."
                ],
                [
                  "Internet gateway",
                  "Lets resources in public subnets reach the internet and be reached from it.",
                  "The front door of the building."
                ],
                [
                  "NAT gateway",
                  "Lets resources in private subnets start outbound connections (for example, to download updates) while blocking inbound connections from the internet.",
                  "A mail room that sends letters out but never lets visitors in."
                ],
                [
                  "Route table",
                  "Rules that decide where network traffic from a subnet is sent.",
                  "Signs in the corridor pointing to each exit."
                ],
                [
                  "Security group",
                  "Stateful virtual firewall at the instance (resource) level; allow rules only.",
                  "A guard at each office door."
                ],
                [
                  "Network ACL",
                  "Stateless firewall at the subnet level; allow and deny rules, evaluated in order.",
                  "A checkpoint at the entrance to a whole wing."
                ]
              ]
            },
            {
              "type": "p",
              "text": "A common pattern puts web servers or load balancers in public subnets and databases in private subnets, so the database can never be reached directly from the internet. Security groups and network ACLs are covered in detail in Domain 2; for this domain, remember that security groups protect individual resources and remember return traffic (stateful), while network ACLs protect whole subnets and must allow both directions explicitly (stateless)."
            },
            {
              "type": "ul",
              "items": [
                "**Amazon Route 53** is the AWS Domain Name System (DNS) service: it registers domain names and translates names like www.paperkite.test into IP addresses. Routing policies (simple, weighted, latency-based, failover, geolocation and others) decide which endpoint answers, and health checks can steer users away from an unhealthy site.",
                "**Amazon CloudFront** is the content delivery network (CDN). It caches copies of web content, images and video at edge locations close to viewers, which lowers latency and takes load off the origin (for example, an S3 bucket or a web server).",
                "**AWS Global Accelerator** sends user traffic onto the AWS global network at the nearest edge location and gives you static anycast IP addresses. It improves performance and failover for TCP/UDP applications, including non-HTTP traffic such as gaming or VoIP, but it does not cache content."
              ]
            },
            {
              "type": "h",
              "text": "Connecting offices, data centers and other VPCs"
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "Connection type",
                "Choose it when"
              ],
              "rows": [
                [
                  "AWS Site-to-Site VPN",
                  "Encrypted tunnel over the public internet between your network and a VPC.",
                  "You need a secure link quickly and cheaply, and internet performance is acceptable."
                ],
                [
                  "AWS Client VPN",
                  "Managed VPN for individual users' devices.",
                  "Remote employees need secure access to AWS or on-premises resources from laptops."
                ],
                [
                  "AWS Direct Connect",
                  "Dedicated private network connection from your premises to AWS; does not travel over the public internet.",
                  "You need consistent bandwidth, predictable latency or large steady data transfer. Setup takes longer."
                ],
                [
                  "VPC peering",
                  "Private one-to-one connection between two VPCs.",
                  "Only a few VPCs need to talk to each other. Peering is not transitive."
                ],
                [
                  "AWS Transit Gateway",
                  "A central hub that connects many VPCs and on-premises networks.",
                  "You have dozens of VPCs and accounts and want hub-and-spoke instead of a mesh of peerings."
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Exam keyword map",
              "text": "**Private, dedicated, consistent performance, not over the internet** points to Direct Connect. **Encrypted over the internet, fast to set up** points to Site-to-Site VPN. **Cache content near users** points to CloudFront. **Static IP addresses and faster routing for non-HTTP apps** points to Global Accelerator. **DNS, domain registration, routing users by latency or failover** points to Route 53. **Many VPCs through one hub** points to Transit Gateway."
            },
            {
              "type": "scenario",
              "situation": "Sakura Systems runs its order database on AWS. The database must not be reachable from the internet, but it must download security patches. The company's head office also needs a private, high-bandwidth connection to AWS with predictable latency for nightly data loads.",
              "question": "Which AWS networking building blocks meet these needs?",
              "answer": "Place the database in a **private subnet** and give that subnet a route to a **NAT gateway** so it can make outbound connections for patches without accepting inbound traffic. Connect the head office with **AWS Direct Connect**, which provides a dedicated private link with consistent performance. A Site-to-Site VPN would be a tempting but weaker choice here, because it runs over the public internet and cannot guarantee the same predictable latency."
            }
          ],
          "keyTerms": [
            {
              "term": "Amazon VPC",
              "def": "A logically isolated virtual network in the AWS Cloud where you launch resources and control IP ranges, subnets and routing."
            },
            {
              "term": "Public vs private subnet",
              "def": "A public subnet has a route to an internet gateway; a private subnet does not and is used for resources that should not be reached from the internet."
            },
            {
              "term": "NAT gateway",
              "def": "A managed service that lets resources in private subnets make outbound internet connections while blocking unsolicited inbound connections."
            },
            {
              "term": "Amazon Route 53",
              "def": "Highly available DNS service for domain registration, DNS routing and health checking."
            },
            {
              "term": "Amazon CloudFront",
              "def": "Content delivery network that caches content at edge locations to reduce latency for viewers."
            },
            {
              "term": "AWS Direct Connect",
              "def": "A dedicated private network connection from on-premises to AWS that bypasses the public internet."
            },
            {
              "term": "AWS Transit Gateway",
              "def": "A network hub that connects many VPCs and on-premises networks through a single gateway."
            }
          ],
          "examTips": [
            "Direct Connect is private and consistent but slower to set up; Site-to-Site VPN is encrypted over the internet and quick to set up. Some companies use VPN as a backup for Direct Connect.",
            "CloudFront caches content; Global Accelerator does not cache but routes traffic over the AWS network using static IP addresses.",
            "Security groups are stateful and work at the resource level; network ACLs are stateless and work at the subnet level.",
            "VPC peering is one-to-one and not transitive; Transit Gateway is the hub for many networks."
          ],
          "sources": [
            {
              "title": "What is Amazon VPC?",
              "url": "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html"
            },
            {
              "title": "What is Amazon Route 53?",
              "url": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html"
            },
            {
              "title": "What is Amazon CloudFront?",
              "url": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.6",
      "title": "Identify the AWS storage services and when to use each type of storage.",
      "lessons": [
        {
          "id": "3.6.1",
          "skill": "Distinguish object, block and file storage on AWS, choose S3 storage classes and lifecycle rules, and identify hybrid storage, backup and disaster recovery services.",
          "title": "Storage on AWS: Object, Block, File, Hybrid and Backup",
          "minutes": 14,
          "content": [
            {
              "type": "p",
              "text": "AWS offers three basic kinds of storage, and most exam questions about storage start by asking, in disguise, which kind fits. **Object storage** keeps whole files as objects with metadata in a flat namespace and is reached over the web (Amazon S3). **Block storage** behaves like a hard drive attached to one server and is what operating systems and databases expect (Amazon EBS and instance store). **File storage** is a shared file system that many servers can mount at the same time (Amazon EFS and Amazon FSx). Once you know the kind, picking the service is usually easy."
            },
            {
              "type": "table",
              "headers": [
                "Kind",
                "Service",
                "Typical use",
                "Key facts"
              ],
              "rows": [
                [
                  "Object",
                  "Amazon S3",
                  "Backups, data lakes, images and video, static websites, log archives",
                  "Virtually unlimited capacity; designed for 11 nines (99.999999999%) durability; buckets and objects; pay for what you store."
                ],
                [
                  "Block",
                  "Amazon EBS",
                  "Boot volumes and databases on EC2",
                  "Persistent network-attached volume in one Availability Zone; snapshots are stored in S3; survives instance stop."
                ],
                [
                  "Block",
                  "Instance store",
                  "Temporary data: caches, buffers, scratch space",
                  "Physically attached to the host; very fast; data is lost if the instance stops, terminates or the host fails."
                ],
                [
                  "File",
                  "Amazon EFS",
                  "Shared Linux file system for many instances, containers and Lambda functions",
                  "Elastic: grows and shrinks automatically; NFS protocol; multi-AZ by default."
                ],
                [
                  "File",
                  "Amazon FSx",
                  "Fully managed third-party file systems: Windows File Server, Lustre (high-performance computing), NetApp ONTAP, OpenZFS",
                  "Choose FSx for Windows File Server for SMB shares and Active Directory integration; FSx for Lustre for fast HPC and ML workloads."
                ]
              ]
            },
            {
              "type": "p",
              "text": "S3 lets you trade retrieval speed and access cost for lower storage cost. Data you read every day belongs in **S3 Standard**. Data you read rarely but need instantly belongs in an **Infrequent Access** class. Archives you might not touch for years belong in a **Glacier** class. If you cannot predict access patterns, **S3 Intelligent-Tiering** watches access and moves each object between tiers automatically for a small monitoring fee, with no retrieval charges."
            },
            {
              "type": "ul",
              "items": [
                "**S3 Standard**: frequently accessed data, multiple Availability Zones, millisecond access.",
                "**S3 Intelligent-Tiering**: unknown or changing access patterns; automatic cost savings.",
                "**S3 Standard-IA**: infrequent access, millisecond retrieval, stored across multiple AZs. **S3 One Zone-IA** is cheaper but keeps data in a single AZ, so use it only for data you can re-create.",
                "**S3 Glacier Instant Retrieval**: archive data that is rarely read but needs millisecond access (for example, medical images).",
                "**S3 Glacier Flexible Retrieval**: archives retrieved in minutes to hours.",
                "**S3 Glacier Deep Archive**: lowest-cost class for data kept for years, such as compliance records; retrieval within hours.",
                "**Lifecycle policies** move objects to cheaper classes or delete them automatically after a set age. **Versioning** keeps every version of an object so you can recover from accidental overwrites or deletes."
              ]
            },
            {
              "type": "h",
              "text": "Hybrid storage, backup and disaster recovery"
            },
            {
              "type": "ul",
              "items": [
                "**AWS Storage Gateway** connects on-premises applications to cloud storage. It presents familiar interfaces (file shares, block volumes, virtual tape library) locally while storing data in AWS, with a local cache for fast access.",
                "**AWS Backup** centralizes and automates backups across services such as EBS, RDS, DynamoDB, EFS, FSx and S3 using backup plans and policies, including across accounts with AWS Organizations.",
                "**AWS Elastic Disaster Recovery** continuously replicates servers (on-premises or in the cloud) into a low-cost staging area in AWS so you can recover them in minutes if the source site fails."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Instance store is temporary",
              "text": "If a question mentions data that must survive an instance being stopped or replaced, instance store is the wrong answer. Use Amazon EBS for persistent block storage, or S3/EFS if the data must be shared or kept long term."
            },
            {
              "type": "scenario",
              "situation": "PaperKite, a design startup, keeps customer artwork in Amazon S3. Files are opened often during the first month, rarely after that, and must be kept for seven years for contract reasons. The team also has a Windows-based office file share that several on-premises PCs use.",
              "question": "How can PaperKite cut storage cost for the artwork, and which service can give the office PCs a file share backed by AWS?",
              "answer": "Add an **S3 lifecycle policy** that moves objects from S3 Standard to S3 Standard-IA after 30 days and to **S3 Glacier Deep Archive** later, then expires them after seven years. For the office, **AWS Storage Gateway** (File Gateway) provides a local file share that stores the files in AWS. Moving everything straight to Glacier would be the tempting wrong answer, because active files in their first month need fast, cheap retrieval."
            }
          ],
          "keyTerms": [
            {
              "term": "Object storage",
              "def": "Stores data as objects with metadata in buckets and is accessed through APIs over HTTP; Amazon S3."
            },
            {
              "term": "Block storage",
              "def": "Raw storage volumes attached to an instance, used like a hard drive; Amazon EBS and instance store."
            },
            {
              "term": "File storage",
              "def": "A shared file system that many clients can mount at the same time; Amazon EFS and Amazon FSx."
            },
            {
              "term": "S3 Intelligent-Tiering",
              "def": "An S3 storage class that automatically moves objects between access tiers based on changing access patterns."
            },
            {
              "term": "S3 Glacier Deep Archive",
              "def": "The lowest-cost S3 storage class, for long-term archives that are rarely accessed and can wait hours for retrieval."
            },
            {
              "term": "Lifecycle policy",
              "def": "Rules that automatically transition S3 objects to cheaper storage classes or delete them after a set time."
            },
            {
              "term": "AWS Storage Gateway",
              "def": "A hybrid storage service that gives on-premises applications access to virtually unlimited cloud storage."
            },
            {
              "term": "AWS Elastic Disaster Recovery",
              "def": "A service that replicates servers into AWS so they can be recovered quickly after an outage."
            }
          ],
          "examTips": [
            "Match the clue to the storage kind first: shared file system means EFS or FSx; disk for one EC2 instance means EBS; files over the web or a data lake means S3.",
            "Unknown or unpredictable access pattern points to S3 Intelligent-Tiering. Long-term, rarely accessed archives point to S3 Glacier Deep Archive.",
            "Windows file shares with Active Directory point to Amazon FSx for Windows File Server; Linux shared storage points to Amazon EFS.",
            "Hybrid (on-premises applications using cloud storage) points to AWS Storage Gateway; central backup policy across services points to AWS Backup."
          ],
          "sources": [
            {
              "title": "Understanding and managing Amazon S3 storage classes",
              "url": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html"
            },
            {
              "title": "Storage options for your Amazon EC2 instances",
              "url": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Storage.html"
            },
            {
              "title": "Overview of Amazon Web Services: Storage",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/storage-services.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.7",
      "title": "Identify the AWS artificial intelligence, machine learning and data analytics services.",
      "lessons": [
        {
          "id": "3.7.1",
          "skill": "Match AWS AI and ML services (SageMaker AI, Bedrock, Amazon Q and the pre-trained AI services) to business problems.",
          "title": "AI and Machine Learning Services on AWS",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "AWS offers AI in three layers, and knowing the layers makes most exam questions simple. At the top are **ready-made AI services** that solve one common task through an API call, with no machine learning skills needed: read text from a scanned form, turn speech into text, detect faces in a photo. In the middle are **generative AI services**: Amazon Bedrock gives access to foundation models, and Amazon Q is an AI assistant for work. At the bottom is **Amazon SageMaker AI**, a full platform for data scientists who want to build, train and deploy their own models. The higher the layer, the less expertise and effort you need, and the less control you have."
            },
            {
              "type": "h",
              "text": "Pre-trained AI services: one task, one API"
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "What it does",
                "Example use"
              ],
              "rows": [
                [
                  "Amazon Rekognition",
                  "Analyzes images and video: objects, faces, text, unsafe content.",
                  "Flag inappropriate user-uploaded photos."
                ],
                [
                  "Amazon Textract",
                  "Extracts printed and handwritten text, forms and tables from documents.",
                  "Read fields from scanned invoices."
                ],
                [
                  "Amazon Comprehend",
                  "Natural language processing: sentiment, key phrases, entities, language detection.",
                  "Measure the sentiment of product reviews."
                ],
                [
                  "Amazon Transcribe",
                  "Speech to text.",
                  "Create subtitles or call transcripts."
                ],
                [
                  "Amazon Polly",
                  "Text to lifelike speech.",
                  "Read news articles aloud in an app."
                ],
                [
                  "Amazon Translate",
                  "Neural machine translation between languages.",
                  "Translate support tickets into English."
                ],
                [
                  "Amazon Lex",
                  "Builds conversational chatbots and voice bots (the technology behind Alexa).",
                  "A booking chatbot on a website."
                ],
                [
                  "Amazon Kendra",
                  "Intelligent enterprise search using natural language questions over company documents.",
                  "Employees ask, 'What is our travel policy?'"
                ],
                [
                  "Amazon Personalize",
                  "Real-time personalized recommendations.",
                  "'Customers like you also bought' on a shop."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Generative AI and building your own models"
            },
            {
              "type": "ul",
              "items": [
                "**Amazon Bedrock**: a fully managed service that offers foundation models from Amazon and leading AI companies through one API. You can build generative AI apps, customize models with your own data, add knowledge bases (retrieval augmented generation), agents and guardrails, without managing servers.",
                "**Amazon Q**: a generative AI assistant. **Amazon Q Business** answers questions and completes tasks using a company's own data and systems; **Amazon Q Developer** helps developers write, explain and transform code and work with AWS resources.",
                "**Amazon SageMaker AI**: a fully managed service to prepare data and to build, train, tune, deploy and monitor custom ML models at scale. Choose it when the business needs its own model and has (or will hire) data science skills."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Speech direction trick",
              "text": "Trans**cribe** = speech becomes written text (a scribe writes). **Polly** = text becomes speech (a parrot talks). Textract reads text out of documents; Comprehend understands the meaning of text. Rekognition sees images and video."
            },
            {
              "type": "scenario",
              "situation": "A regional bank wants three things: a call-center tool that converts recorded calls into text, an analysis of whether each call's tone was positive or negative, and a chatbot that drafts answers to staff questions using internal policy documents. The bank has no data scientists.",
              "question": "Which AWS services fit, and why not SageMaker AI?",
              "answer": "Use **Amazon Transcribe** to turn the calls into text and **Amazon Comprehend** to detect sentiment. For the staff assistant, **Amazon Q Business** (or an app built on **Amazon Bedrock** with a knowledge base) can answer using internal documents. SageMaker AI is the tempting distractor, but it is for building custom models and needs ML expertise; pre-trained and generative AI services solve these common tasks with no model training."
            }
          ],
          "keyTerms": [
            {
              "term": "Amazon SageMaker AI",
              "def": "A fully managed platform to build, train, deploy and monitor custom machine learning models."
            },
            {
              "term": "Amazon Bedrock",
              "def": "A fully managed service that provides access to foundation models through a single API for building generative AI applications."
            },
            {
              "term": "Amazon Q",
              "def": "A generative AI assistant for business users (Q Business) and developers (Q Developer)."
            },
            {
              "term": "Foundation model",
              "def": "A large model pre-trained on broad data that can be adapted to many tasks, such as text generation or summarization."
            },
            {
              "term": "Amazon Rekognition",
              "def": "Image and video analysis service for detecting objects, faces, text and unsafe content."
            },
            {
              "term": "Amazon Textract",
              "def": "Service that extracts text, handwriting, forms and tables from scanned documents."
            },
            {
              "term": "Amazon Comprehend",
              "def": "Natural language processing service that finds sentiment, entities and key phrases in text."
            }
          ],
          "examTips": [
            "If the scenario says no ML expertise and a common task (speech, images, translation, documents), pick the matching pre-trained AI service, not SageMaker AI.",
            "Generative AI with a choice of foundation models through an API points to Amazon Bedrock; an AI assistant for employees or developers points to Amazon Q.",
            "Transcribe is speech to text, Polly is text to speech; Textract extracts text from documents, Comprehend finds meaning and sentiment in text."
          ],
          "sources": [
            {
              "title": "What is Amazon SageMaker AI?",
              "url": "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html"
            },
            {
              "title": "What is Amazon Bedrock?",
              "url": "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html"
            },
            {
              "title": "Overview of Amazon Web Services: Machine Learning",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/machine-learning.html"
            }
          ]
        },
        {
          "id": "3.7.2",
          "skill": "Identify AWS analytics services for ingesting, preparing, storing, querying and visualizing data (Athena, Glue, EMR, Kinesis, Redshift, QuickSight, OpenSearch Service, Lake Formation).",
          "title": "Data Analytics Services on AWS",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Analytics questions on the exam usually describe a step in a data pipeline and ask which service performs it. A simple way to organize the services is to follow data on its journey: it is **collected** (often as a live stream), **prepared** (cleaned and catalogued), **stored** (in a data lake on S3 or a data warehouse), **queried and processed**, and finally **visualized** for decision makers. Each analytics service has a home on that journey, and many are serverless, so you pay only for what you use."
            },
            {
              "type": "table",
              "headers": [
                "Stage",
                "Service",
                "What it does"
              ],
              "rows": [
                [
                  "Collect (streaming)",
                  "Amazon Kinesis Data Streams",
                  "Captures and stores real-time streaming data (clicks, IoT telemetry, logs) for custom processing applications."
                ],
                [
                  "Collect (streaming)",
                  "Amazon Data Firehose",
                  "Loads streaming data into destinations such as S3, Redshift or OpenSearch Service with no code to manage; can transform on the way."
                ],
                [
                  "Prepare",
                  "AWS Glue",
                  "Serverless data integration: ETL (extract, transform, load) jobs, plus the Glue Data Catalog that records what data exists and its schema."
                ],
                [
                  "Govern the data lake",
                  "AWS Lake Formation",
                  "Builds a secure data lake on S3 quickly and manages fine-grained access permissions centrally."
                ],
                [
                  "Store and analyze",
                  "Amazon Redshift",
                  "Fully managed, petabyte-scale data warehouse for fast SQL analytics on structured data."
                ],
                [
                  "Query in place",
                  "Amazon Athena",
                  "Serverless interactive SQL queries directly on data in S3; pay per query, nothing to load or manage."
                ],
                [
                  "Process big data",
                  "Amazon EMR",
                  "Managed big data frameworks such as Apache Spark, Hadoop and Hive for large-scale processing."
                ],
                [
                  "Search and log analytics",
                  "Amazon OpenSearch Service",
                  "Search, log analytics and real-time application monitoring with OpenSearch dashboards."
                ],
                [
                  "Visualize",
                  "Amazon QuickSight",
                  "Serverless business intelligence: interactive dashboards and reports, with natural-language questions."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Telling similar services apart"
            },
            {
              "type": "ul",
              "items": [
                "**Athena vs Redshift**: Athena runs ad hoc SQL directly on files in S3 with no infrastructure; Redshift is a data warehouse built for complex, repeated queries over large structured datasets and many concurrent users.",
                "**Glue vs EMR**: Glue is serverless ETL and cataloguing; EMR gives you managed clusters of open-source big data frameworks when you need more control.",
                "**Kinesis Data Streams vs Data Firehose**: Data Streams is for custom real-time processing; Firehose simply delivers streaming data to a destination with minimal setup.",
                "**QuickSight vs OpenSearch Service**: QuickSight builds business dashboards; OpenSearch Service powers full-text search and log analysis."
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Data lake in one sentence",
              "text": "A data lake stores raw data of any kind in Amazon S3. Glue catalogues it, Lake Formation secures it, Athena or EMR queries it, and QuickSight shows the results. Expect questions that name one link in this chain."
            },
            {
              "type": "scenario",
              "situation": "A logistics company called Tsubame Freight stores years of delivery logs as CSV files in Amazon S3. An analyst wants to run a few SQL queries next week to check late deliveries by region, and the company does not want to load data into a database or manage any servers.",
              "question": "Which service fits best, and what would display the results to managers?",
              "answer": "**Amazon Athena** runs SQL directly on the files in S3, is serverless and charges per query, which suits occasional ad hoc analysis. **Amazon QuickSight** can then turn the results into dashboards for managers. Amazon Redshift is the tempting alternative, but it requires loading data into a warehouse and is better for heavy, ongoing analytics."
            }
          ],
          "keyTerms": [
            {
              "term": "Amazon Athena",
              "def": "Serverless query service that analyzes data directly in Amazon S3 using standard SQL."
            },
            {
              "term": "AWS Glue",
              "def": "Serverless data integration service for ETL jobs and the Glue Data Catalog."
            },
            {
              "term": "Amazon Redshift",
              "def": "Fully managed, petabyte-scale cloud data warehouse for SQL analytics."
            },
            {
              "term": "Amazon Kinesis",
              "def": "Services for collecting and processing real-time streaming data, including Kinesis Data Streams."
            },
            {
              "term": "Amazon EMR",
              "def": "Managed platform for running big data frameworks such as Apache Spark and Hadoop."
            },
            {
              "term": "Amazon QuickSight",
              "def": "Serverless business intelligence service for interactive dashboards and visualizations."
            },
            {
              "term": "AWS Lake Formation",
              "def": "Service that makes it easy to set up, secure and manage permissions for a data lake."
            }
          ],
          "examTips": [
            "Query data in S3 with SQL and no servers points to Athena; a data warehouse points to Redshift.",
            "ETL or a data catalog points to AWS Glue; real-time streaming data points to Kinesis or Data Firehose.",
            "Dashboards and BI for business users point to QuickSight; log search and analytics point to OpenSearch Service."
          ],
          "sources": [
            {
              "title": "Overview of Amazon Web Services: Analytics",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/analytics.html"
            },
            {
              "title": "What is Amazon Athena?",
              "url": "https://docs.aws.amazon.com/athena/latest/ug/what-is.html"
            },
            {
              "title": "What is AWS Glue?",
              "url": "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html"
            }
          ]
        }
      ]
    },
    {
      "id": "3.8",
      "title": "Identify services from the other in-scope AWS service categories.",
      "lessons": [
        {
          "id": "3.8.1",
          "skill": "Identify AWS services for application integration, end-user computing, frontend web and mobile, IoT and business applications.",
          "title": "Application Integration, End-User Computing, IoT and Business Apps",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Modern applications are built from many small parts that must pass messages and events to each other. If one part calls another directly and waits, a slowdown in one part spreads to the whole system. **Application integration** services let parts communicate **loosely coupled**: a sender drops a message or event off and carries on, and the receiver handles it when ready. This makes systems more resilient and easier to scale, which is exactly the Well-Architected reliability idea the exam likes to test."
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "Pattern",
                "Choose it when"
              ],
              "rows": [
                [
                  "Amazon SQS (Simple Queue Service)",
                  "Message **queue**: messages wait until a consumer pulls and processes them.",
                  "You need to buffer work between components so spikes do not overwhelm the back end (decoupling)."
                ],
                [
                  "Amazon SNS (Simple Notification Service)",
                  "**Publish/subscribe**: one message is pushed to many subscribers (email, SMS, HTTP, SQS, Lambda).",
                  "You need to fan out a notification to many receivers at once."
                ],
                [
                  "Amazon EventBridge",
                  "Serverless **event bus** that routes events from AWS services, your apps and SaaS partners using rules; also schedules.",
                  "You want event-driven architecture that reacts to changes, such as an order being placed."
                ],
                [
                  "AWS Step Functions",
                  "Visual **workflow orchestration** of multiple steps and services, with retries and error handling.",
                  "A business process has ordered steps, branches or human approval."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Other categories you must recognize"
            },
            {
              "type": "ul",
              "items": [
                "**End-user computing**: **Amazon WorkSpaces** provides managed virtual desktops (Windows or Linux) that staff use from any device. **Amazon AppStream 2.0** streams individual desktop applications to a browser without a full desktop.",
                "**Frontend web and mobile**: **AWS Amplify** helps developers build, host and deploy full-stack web and mobile apps quickly. **AWS AppSync** provides managed GraphQL APIs with real-time data and offline sync.",
                "**Internet of Things (IoT)**: **AWS IoT Core** securely connects billions of devices and routes their messages to AWS services. **AWS IoT Greengrass** runs code, ML inference and messaging locally on edge devices, even when they are offline.",
                "**Business applications**: **Amazon Connect** is an omnichannel cloud contact center you can set up in minutes. **Amazon Simple Email Service (Amazon SES)** sends marketing, notification and transactional email at scale."
              ]
            },
            {
              "type": "callout",
              "kind": "tip",
              "title": "Queue, topic, bus, workflow",
              "text": "SQS = a **queue** (one consumer pulls each message). SNS = a **topic** (push to many). EventBridge = an **event bus** with routing rules. Step Functions = a **workflow** with ordered steps. SNS can send email to subscribers, but bulk marketing or transactional email from your app is SES."
            },
            {
              "type": "scenario",
              "situation": "An online shop called KumoMart crashes during flash sales because the web tier sends every order directly to a slow order-processing service. Management also wants 200 contract staff to use a standard Windows desktop for two months without buying laptops.",
              "question": "Which services address each problem?",
              "answer": "Put an **Amazon SQS** queue between the web tier and the order-processing service so orders are buffered and processed at a steady rate, decoupling the two. Give contractors **Amazon WorkSpaces** virtual desktops they can reach from their own devices and turn off after two months. SNS is the tempting wrong answer for the first problem, but it pushes messages immediately to subscribers rather than holding them in a queue."
            }
          ],
          "keyTerms": [
            {
              "term": "Loose coupling",
              "def": "Designing components so they communicate through intermediaries and a failure or slowdown in one does not cascade to others."
            },
            {
              "term": "Amazon SQS",
              "def": "Fully managed message queue service for decoupling and buffering work between components."
            },
            {
              "term": "Amazon SNS",
              "def": "Fully managed publish/subscribe messaging service that pushes messages to many subscribers."
            },
            {
              "term": "Amazon EventBridge",
              "def": "Serverless event bus that routes events between AWS services, applications and SaaS providers."
            },
            {
              "term": "AWS Step Functions",
              "def": "Visual workflow service that orchestrates multiple AWS services into ordered business processes."
            },
            {
              "term": "Amazon WorkSpaces",
              "def": "Managed, secure virtual desktops in the cloud."
            },
            {
              "term": "AWS IoT Core",
              "def": "Managed service that connects IoT devices to the cloud and routes their messages."
            },
            {
              "term": "Amazon Connect",
              "def": "Cloud-based omnichannel contact center service."
            }
          ],
          "examTips": [
            "Decouple or buffer between components points to SQS; fan-out notifications to many subscribers points to SNS.",
            "Coordinate multiple steps in a workflow points to Step Functions; react to events from many sources with rules points to EventBridge.",
            "Virtual desktops point to WorkSpaces; streaming a single application points to AppStream 2.0; a cloud contact center points to Amazon Connect."
          ],
          "sources": [
            {
              "title": "Overview of Amazon Web Services: Application Integration",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/application-integration.html"
            },
            {
              "title": "Overview of Amazon Web Services: End User Computing",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/end-user-computing.html"
            },
            {
              "title": "Overview of Amazon Web Services: Internet of Things",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/internet-of-things-services.html"
            }
          ]
        },
        {
          "id": "3.8.2",
          "skill": "Identify AWS management, governance and developer tools for monitoring, operating, governing multiple accounts, and building and deploying code.",
          "title": "Management, Governance and Developer Tools",
          "minutes": 13,
          "content": [
            {
              "type": "p",
              "text": "Once workloads are running, someone has to watch them, keep them patched, control who can create what, and ship new code safely. AWS groups the services for this into **management and governance** and **developer tools**. On the exam, these questions often hinge on one verb: **monitor** (CloudWatch), **operate and patch** (Systems Manager), **govern many accounts** (Organizations, Control Tower), **offer approved products** (Service Catalog), **recommend** (Trusted Advisor, Compute Optimizer) or **build and deploy** (the Code services)."
            },
            {
              "type": "table",
              "headers": [
                "Service",
                "What it does"
              ],
              "rows": [
                [
                  "Amazon CloudWatch",
                  "Collects metrics and logs from AWS resources and applications; alarms trigger actions (for example, notify or scale) when thresholds are crossed; dashboards show health at a glance."
                ],
                [
                  "AWS Systems Manager",
                  "Central operations hub: patch fleets of servers, run commands, manage configuration, store parameters, and connect to instances with Session Manager without opening SSH ports."
                ],
                [
                  "AWS Health Dashboard",
                  "Shows AWS service events and, in the personalized view, events and scheduled maintenance that affect your own resources."
                ],
                [
                  "AWS Trusted Advisor",
                  "Checks your account against best practices for cost optimization, performance, security, fault tolerance, service limits and operational excellence. The full set of checks depends on your Support plan."
                ],
                [
                  "AWS Compute Optimizer",
                  "Uses machine learning on utilization history to recommend right-sized EC2 instances, Auto Scaling groups, EBS volumes, Lambda functions and more."
                ],
                [
                  "AWS X-Ray",
                  "Traces requests as they travel through a distributed application to find bottlenecks and errors."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Govern many accounts"
            },
            {
              "type": "ul",
              "items": [
                "**AWS Organizations** groups multiple AWS accounts into organizational units, applies **service control policies (SCPs)** that set maximum permissions for accounts, and provides consolidated billing.",
                "**AWS Control Tower** sets up and governs a secure multi-account environment (a **landing zone**) using best-practice blueprints and guardrails (controls), built on top of Organizations.",
                "**AWS Service Catalog** lets administrators publish a catalog of approved products (for example, CloudFormation templates) that users can launch on their own while staying within company standards.",
                "**AWS License Manager** tracks and enforces software license usage (such as Microsoft or Oracle licenses) across AWS and on premises."
              ]
            },
            {
              "type": "h",
              "text": "Build and deploy code (CI/CD)"
            },
            {
              "type": "ol",
              "items": [
                "**AWS CodePipeline** orchestrates the release process: each code change moves through stages automatically.",
                "**AWS CodeBuild** compiles source code, runs tests and produces packages, with no build servers to manage.",
                "**AWS CodeDeploy** automates deployment of the built application to EC2, on-premises servers, Lambda or ECS."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "CloudWatch vs CloudTrail vs Config",
              "text": "These three are a favorite trap. **CloudWatch** monitors performance (metrics, logs, alarms). **CloudTrail** records who made which API call and when (auditing). **AWS Config** records resource configuration changes and checks them against rules (compliance). Read the question for the verb: performance, who did it, or is it compliant."
            },
            {
              "type": "scenario",
              "situation": "Hoshi Health is growing from one AWS account to twenty, one per team. Leadership wants a best-practice multi-account setup with guardrails from day one, wants to stop any account from using Regions outside Japan, and wants an alert when a production server's CPU stays above 90 percent.",
              "question": "Which services meet these needs?",
              "answer": "Use **AWS Control Tower** to set up the governed landing zone; it builds on **AWS Organizations**, where a **service control policy** can deny actions outside the approved Regions. Use an **Amazon CloudWatch alarm** on the CPU metric to send the alert. AWS Config is a tempting distractor, but it evaluates configuration compliance; it does not set up accounts or alarm on CPU load."
            }
          ],
          "keyTerms": [
            {
              "term": "Amazon CloudWatch",
              "def": "Monitoring service for metrics, logs, alarms and dashboards across AWS resources and applications."
            },
            {
              "term": "AWS Systems Manager",
              "def": "Operations hub to patch, configure and manage servers and resources at scale."
            },
            {
              "term": "AWS Organizations",
              "def": "Service to centrally manage multiple AWS accounts with organizational units, service control policies and consolidated billing."
            },
            {
              "term": "AWS Control Tower",
              "def": "Service that sets up and governs a secure, multi-account AWS landing zone with guardrails."
            },
            {
              "term": "Service control policy (SCP)",
              "def": "An Organizations policy that sets the maximum permissions available to accounts in an organization."
            },
            {
              "term": "AWS Service Catalog",
              "def": "Service for creating and managing catalogs of approved IT products that users can deploy themselves."
            },
            {
              "term": "AWS Compute Optimizer",
              "def": "Service that recommends optimal AWS compute resources based on utilization data."
            }
          ],
          "examTips": [
            "Metrics, logs and alarms point to CloudWatch; API activity history points to CloudTrail; configuration compliance points to AWS Config.",
            "Many accounts with central policies points to Organizations; a ready-made governed multi-account landing zone points to Control Tower.",
            "Patch or run commands on many servers points to Systems Manager; right-sizing recommendations point to Compute Optimizer (and Trusted Advisor cost checks).",
            "CodePipeline orchestrates, CodeBuild builds and tests, CodeDeploy deploys."
          ],
          "sources": [
            {
              "title": "Overview of Amazon Web Services: Management and Governance",
              "url": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/management-governance.html"
            },
            {
              "title": "What is AWS Organizations?",
              "url": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html"
            },
            {
              "title": "What is Amazon CloudWatch?",
              "url": "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q01",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A developer at PaperKite wants to run a few AWS CLI commands from a borrowed laptop without installing any software or saving access keys on it. Which option meets this need?",
      "options": [
        "Install the AWS SDK for Python on the laptop",
        "Create an IAM user with access keys for the laptop",
        "Use AWS CloudShell from the AWS Management Console",
        "Write an AWS CloudFormation template for the commands"
      ],
      "answer": [
        2
      ],
      "explanation": "AWS CloudShell is a browser-based shell that already has the AWS CLI installed and uses the credentials of the signed-in console user, so nothing is installed and no keys are stored locally. Creating access keys for the laptop is tempting but puts long-term credentials on a device the developer does not control, which is exactly what they want to avoid."
    },
    {
      "id": "d3-q02",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An online retailer runs its web application on Amazon EC2 instances in a single Availability Zone. Management wants the application to keep running if that data center has an outage. What should the company do?",
      "options": [
        "Run instances in two or more Availability Zones behind a load balancer",
        "Move the instances to a larger instance type in the same zone",
        "Copy the application to an edge location used by Amazon CloudFront",
        "Move the whole application to a different AWS Region"
      ],
      "answer": [
        0
      ],
      "explanation": "Availability Zones have independent power and networking, so spreading instances across at least two AZs behind Elastic Load Balancing keeps the application running when one fails. Moving to a different Region only relocates the single point of failure; multiple Regions are for Region-wide disasters, not a single data center outage."
    },
    {
      "id": "d3-q03",
      "skill": "3.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "A healthcare company in Japan is choosing an AWS Region for a new patient records application. Which factors should influence the choice? (Choose two.)",
      "options": [
        "The number of edge locations in the country",
        "Legal requirements for where patient data is stored",
        "The number of AWS Support plans offered in the Region",
        "The Availability Zone names shown in the console",
        "Network latency between the Region and its users"
      ],
      "answer": [
        1,
        4
      ],
      "explanation": "Data residency and compliance requirements, and proximity to users for low latency, are two of the four main factors in choosing a Region (the others are service availability and price). Edge locations are tempting, but they serve content delivery and DNS and do not decide where data and applications are stored; Support plans apply to the account, not to a Region."
    },
    {
      "id": "d3-q04",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A media company wants to run its application in Docker containers on Amazon ECS but does not want to provision, patch or scale the underlying servers. Which service should it use?",
      "options": [
        "Amazon Lightsail",
        "Amazon EC2 Auto Scaling",
        "Amazon Elastic Container Registry",
        "AWS Fargate"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Fargate is the serverless compute engine for Amazon ECS and Amazon EKS, so the company runs containers without managing any servers. Amazon ECR is tempting because it is a container service, but it only stores container images; it does not run them."
    },
    {
      "id": "d3-q05",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A research team needs EC2 instances to train deep learning models that rely heavily on GPUs. Which instance family is the BEST fit?",
      "options": [
        "Memory optimized",
        "Accelerated computing",
        "Storage optimized",
        "General purpose"
      ],
      "answer": [
        1
      ],
      "explanation": "Accelerated computing instances include GPUs and other hardware accelerators designed for machine learning training, graphics and video processing. Memory optimized instances are tempting for large datasets, but they add RAM rather than the GPUs that deep learning training depends on."
    },
    {
      "id": "d3-q06",
      "skill": "3.4.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "A regional bank wants to move its on-premises Microsoft SQL Server database to Amazon Aurora PostgreSQL with minimal downtime. Which AWS services should it use? (Choose two.)",
      "options": [
        "AWS Schema Conversion Tool",
        "AWS DataSync",
        "Amazon ElastiCache",
        "AWS Database Migration Service",
        "AWS CloudFormation"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "This is a heterogeneous migration, so the AWS Schema Conversion Tool converts the SQL Server schema and code objects to PostgreSQL, and AWS Database Migration Service moves the data while the source stays online to keep downtime low. AWS DataSync is tempting because it transfers data, but it copies files and objects between storage systems, not live database records."
    },
    {
      "id": "d3-q07",
      "skill": "3.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A mobile gaming startup needs a database for player profiles and session data that delivers single-digit millisecond responses at any scale, with no servers to manage and a flexible schema. Which service fits?",
      "options": [
        "Amazon RDS for MySQL",
        "Amazon Neptune",
        "Amazon DynamoDB",
        "Amazon Aurora"
      ],
      "answer": [
        2
      ],
      "explanation": "Amazon DynamoDB is a serverless key-value and document NoSQL database that delivers single-digit millisecond performance at any scale with a flexible schema. Aurora is tempting because it is fast and highly available, but it is a relational database with a fixed schema and is the better choice when the scenario needs SQL and transactions."
    },
    {
      "id": "d3-q08",
      "skill": "3.5.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A media startup called PaperKite serves video clips to viewers in Europe, Asia and South America from a single Amazon S3 bucket in one Region. Viewers far from that Region report slow loading. Which AWS service should the company use to reduce latency for these viewers?",
      "options": [
        "AWS Direct Connect",
        "Amazon CloudFront",
        "AWS Transit Gateway",
        "Amazon Route 53 Resolver"
      ],
      "answer": [
        1
      ],
      "explanation": "Amazon CloudFront is a content delivery network that caches content at edge locations near viewers, so clips load faster worldwide. Direct Connect is tempting because it sounds fast, but it is a private link between a company's own premises and AWS, not a way to deliver content to public viewers."
    },
    {
      "id": "d3-q09",
      "skill": "3.5.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Sakura Systems needs to connect its on-premises data center to its Amazon VPC. The company wants an encrypted connection available within a day, and later a dedicated private connection with consistent performance that does not use the public internet. Which AWS services meet these two needs? (Choose two.)",
      "options": [
        "AWS Site-to-Site VPN",
        "VPC peering",
        "AWS Global Accelerator",
        "AWS Direct Connect",
        "NAT gateway"
      ],
      "answer": [
        0,
        3
      ],
      "explanation": "AWS Site-to-Site VPN creates an encrypted tunnel over the internet and can be set up quickly, while AWS Direct Connect provides a dedicated private connection with consistent performance. VPC peering is tempting but connects two VPCs, not a data center to a VPC; a NAT gateway only gives private subnets outbound internet access."
    },
    {
      "id": "d3-q10",
      "skill": "3.6.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A research team stores millions of files in Amazon S3. Some files are read daily for a while and then ignored, but nobody can predict which files or when. The team wants to lower cost automatically without managing rules or paying retrieval fees. Which storage class should they use?",
      "options": [
        "S3 One Zone-Infrequent Access",
        "S3 Glacier Deep Archive",
        "S3 Intelligent-Tiering",
        "S3 Standard with versioning"
      ],
      "answer": [
        2
      ],
      "explanation": "S3 Intelligent-Tiering monitors access and moves each object between tiers automatically, with no retrieval charges, which suits unpredictable access patterns. Glacier Deep Archive is the cheapest storage, but it is meant for long-term archives and retrieval takes hours, so it fits poorly when files may be needed daily."
    },
    {
      "id": "d3-q11",
      "skill": "3.6.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A company runs several Linux-based Amazon EC2 instances across multiple Availability Zones that all need to read and write the same set of files at the same time. Storage should grow and shrink automatically. Which AWS service fits this requirement?",
      "options": [
        "Amazon EBS",
        "EC2 instance store",
        "AWS Storage Gateway",
        "Amazon EFS"
      ],
      "answer": [
        3
      ],
      "explanation": "Amazon EFS is an elastic, shared file system that many Linux instances across Availability Zones can mount at once. Amazon EBS is the tempting choice because it is common EC2 storage, but a standard EBS volume is block storage tied to one Availability Zone and typically attached to one instance, so it is not a shared, multi-AZ file system."
    },
    {
      "id": "d3-q12",
      "skill": "3.7.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An insurance company receives thousands of scanned claim forms each day and wants to pull out printed and handwritten fields and tables automatically. The company has no machine learning experts. Which AWS service should it use?",
      "options": [
        "Amazon Textract",
        "Amazon Comprehend",
        "Amazon SageMaker AI",
        "Amazon Rekognition"
      ],
      "answer": [
        0
      ],
      "explanation": "Amazon Textract is a pre-trained service that extracts text, handwriting, forms and tables from scanned documents with no ML expertise required. Amazon Comprehend is tempting because it works with text, but it analyzes the meaning of text that is already extracted (sentiment, entities); it does not read scanned forms."
    },
    {
      "id": "d3-q13",
      "skill": "3.7.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "A retail chain keeps raw sales data as files in Amazon S3. Analysts want to run occasional SQL queries on the data where it sits, without loading it into a database or managing servers, and managers want interactive dashboards of the results. Which AWS services meet these needs? (Choose two.)",
      "options": [
        "Amazon EMR",
        "Amazon Kinesis Data Streams",
        "Amazon Athena",
        "AWS Glue",
        "Amazon QuickSight"
      ],
      "answer": [
        2,
        4
      ],
      "explanation": "Amazon Athena runs serverless SQL queries directly on data in S3, and Amazon QuickSight builds interactive business dashboards. AWS Glue is tempting because it often appears alongside Athena, but it performs ETL and cataloguing rather than serving ad hoc queries or dashboards; EMR requires managing clusters."
    },
    {
      "id": "d3-q14",
      "skill": "3.8.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An online ticketing company's web tier sends purchase requests directly to a payment-processing service. During big sales the payment service falls behind and requests are lost. The company wants to decouple the two tiers so requests are held until they can be processed. Which AWS service should it use?",
      "options": [
        "Amazon SNS",
        "Amazon SQS",
        "AWS Step Functions",
        "Amazon SES"
      ],
      "answer": [
        1
      ],
      "explanation": "Amazon SQS is a message queue that stores requests durably until the consumer is ready, which decouples the tiers and absorbs traffic spikes. Amazon SNS is the tempting choice, but it pushes each message immediately to subscribers instead of holding it in a queue for later processing."
    },
    {
      "id": "d3-q15",
      "skill": "3.8.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A financial services firm is moving to dozens of AWS accounts. It wants a ready-made, best-practice multi-account environment with guardrails applied automatically to every new account, with as little custom setup as possible. Which AWS service should it use?",
      "options": [
        "AWS Service Catalog",
        "AWS Config",
        "AWS Systems Manager",
        "AWS Control Tower"
      ],
      "answer": [
        3
      ],
      "explanation": "AWS Control Tower sets up and governs a secure multi-account landing zone with preconfigured guardrails, building on AWS Organizations. AWS Config is a tempting distractor because it checks resource compliance, but it does not create or govern a multi-account environment; Service Catalog only offers approved products to users."
    }
  ]
};
