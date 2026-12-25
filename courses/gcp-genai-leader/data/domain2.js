/* Domain 2: Google Cloud's gen AI offerings (~35%). Our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Google Cloud's gen AI offerings",
  "weight": 35,
  "summary": "Section 2 is the largest. It asks why an enterprise would choose Google Cloud for gen AI (AI-first research, enterprise-ready platform, open approach, AI-optimized infrastructure) and, above all, which offering fits which need: ready-made tools for employees (Gemini app, Gemini in Google Workspace, Gemini Enterprise), customer-experience offerings (Agent Search, Customer Engagement Suite), and builder tools (Agent Platform, Model Garden, RAG offerings, agent tooling, Agent Studio and Google AI Studio). Expect 'which product should they use?' scenarios where the right answer is the least effort that meets the need.",
  "objectives": [
    "Explain Google Cloud's strengths: AI-first approach, enterprise readiness, ecosystem, open approach and data control.",
    "Describe AI-optimized infrastructure: AI Hypercomputer, TPUs, GPUs and global data centers.",
    "Match employee productivity needs to the Gemini app (with Gems), Gemini in Google Workspace and Gemini Enterprise.",
    "Match customer-experience needs to Agent Search and the Customer Engagement Suite (Conversational Agents, Agent Assist, Conversational Insights, Contact Center as a Service).",
    "Describe what Agent Platform offers builders: Model Garden, Agent Studio, AutoML, RAG offerings and custom agents.",
    "Explain how agents use tools (extensions, functions, data stores, plugins) and name Google Cloud services and pre-built AI APIs used as tools.",
    "Decide between Agent Studio and Google AI Studio."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "Describe Google Cloud's strengths in the field of gen AI.",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Describe Google's AI-first approach, enterprise-ready platform, comprehensive ecosystem, open approach and data control.",
          "title": "Why Google Cloud for Gen AI",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "The exam expects you to explain, in business terms, why Google Cloud is a strong gen AI partner. Five themes recur: **AI-first research**, an **enterprise-ready platform**, a **comprehensive ecosystem**, an **open approach** and **customer control of data**."
            },
            {
              "type": "table",
              "headers": [
                "Strength",
                "What it means for a business"
              ],
              "rows": [
                [
                  "AI-first approach",
                  "Decades of Google research (for example the Transformer architecture that modern LLMs use) flow into products quickly."
                ],
                [
                  "Enterprise-ready",
                  "Responsible, secure, private, reliable and scalable: built-in security controls, compliance, regional choices and SLAs."
                ],
                [
                  "Comprehensive ecosystem",
                  "Gen AI is integrated across Google products: Workspace, Search, Android, Cloud, so value appears where people already work."
                ],
                [
                  "Open approach",
                  "Choice of Google, partner and open models in Model Garden; open frameworks such as the Agent Development Kit; support for open agent standards; avoids lock-in."
                ],
                [
                  "Data control",
                  "Your prompts and data stay yours; enterprise terms say customer data is not used to train Google's models without permission; governance and access controls."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Democratizing AI"
            },
            {
              "type": "ul",
              "items": [
                "**No-code and low-code tools** (for example building agents in Gemini Enterprise, AutoML) let business teams build without deep ML skills.",
                "**Pre-trained models and APIs** (Vision, Speech-to-Text, Translation, Natural Language, Document AI) give ready capabilities with an API call.",
                "**Pre-built and customizable solutions** shorten time to value."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "When a stem worries about lock-in or wants a non-Google model, the 'open approach' and Model Garden are the key. When it worries about data being used to train public models, the answer is Google Cloud's enterprise data commitments and controls."
            },
            {
              "type": "scenario",
              "situation": "A hospital group fears that patient data typed into an AI tool could be used to train a public model.",
              "question": "Which Google Cloud strength addresses this concern?",
              "answer": "Enterprise readiness and data control: under Google Cloud's enterprise terms, customer data is not used to train Google's foundation models without permission, and it is protected by security, privacy and access controls. The leader should still confirm the specific product terms and set up governance."
            }
          ],
          "keyTerms": [
            {
              "term": "AI-first",
              "def": "Google's strategy of putting AI research and capabilities at the centre of its products."
            },
            {
              "term": "Open approach",
              "def": "Offering choice of models, frameworks and standards to avoid vendor lock-in."
            },
            {
              "term": "Enterprise-ready",
              "def": "Meeting business needs for security, privacy, reliability, scale and responsible use."
            },
            {
              "term": "Democratization of AI",
              "def": "Making AI usable by non-specialists through no-code tools, pre-trained models and APIs."
            }
          ],
          "examTips": [
            "Memorise the five enterprise-ready words from the guide: responsible, secure, private, reliable, scalable."
          ],
          "sources": [
            {
              "title": "Google Cloud: Gemini enterprise platform",
              "url": "https://cloud.google.com/vertex-ai"
            },
            {
              "title": "Google Cloud: Responsible AI",
              "url": "https://cloud.google.com/responsible-ai"
            }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Identify the components and benefits of Google Cloud's AI-optimized infrastructure (AI Hypercomputer, TPUs, GPUs, data centers).",
          "title": "AI-Optimized Infrastructure: TPUs, GPUs and AI Hypercomputer",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "Training and serving foundation models needs enormous compute. Google Cloud's advantage is infrastructure designed for AI end to end."
            },
            {
              "type": "table",
              "headers": [
                "Component",
                "What it is",
                "Benefit"
              ],
              "rows": [
                [
                  "TPU (Tensor Processing Unit)",
                  "Google's custom-designed chip for machine learning",
                  "High performance and cost efficiency for training and serving large models; Google uses TPUs for its own models"
                ],
                [
                  "GPU",
                  "Graphics processors (for example from NVIDIA) offered on Google Cloud",
                  "Flexibility and broad framework support"
                ],
                [
                  "AI Hypercomputer",
                  "An integrated supercomputing architecture combining hardware (TPUs, GPUs, storage, networking), open software and flexible consumption",
                  "Better performance per dollar and easier scaling than assembling parts yourself"
                ],
                [
                  "Global data centers and network",
                  "Google's worldwide infrastructure",
                  "Scale, low latency, regional choice and reliability"
                ]
              ]
            },
            {
              "type": "p",
              "text": "For a leader the message is business-level: purpose-built infrastructure lowers the cost of training and inference, lets workloads scale with demand, and lets you pay for what you use rather than buy hardware."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "'Google's custom-designed chip for ML' = TPU. 'Integrated system of hardware, software and consumption models for AI' = AI Hypercomputer."
            },
            {
              "type": "scenario",
              "situation": "A research company plans to train its own large model and is worried about compute cost and the time to buy hardware.",
              "question": "What should the leader highlight about Google Cloud?",
              "answer": "On-demand access to TPUs and GPUs through AI Hypercomputer: no up-front hardware purchase, the ability to scale for training runs and then scale down, and performance-per-dollar benefits from Google's custom TPUs."
            }
          ],
          "keyTerms": [
            {
              "term": "TPU",
              "def": "Tensor Processing Unit: Google's custom chip built for machine learning workloads."
            },
            {
              "term": "GPU",
              "def": "Graphics Processing Unit, widely used to accelerate AI training and inference."
            },
            {
              "term": "AI Hypercomputer",
              "def": "Google Cloud's integrated architecture of AI-optimized hardware, software and consumption options."
            }
          ],
          "examTips": [
            "Infrastructure questions are about business benefit (cost, scale, speed), not chip specifications."
          ],
          "sources": [
            {
              "title": "Google Cloud TPU",
              "url": "https://cloud.google.com/tpu"
            },
            {
              "title": "Google Cloud AI Hypercomputer",
              "url": "https://cloud.google.com/ai-hypercomputer"
            }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Describe how Google Cloud's prebuilt gen AI offerings enable AI-powered work.",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Recognize the functionality, use cases and value of the Gemini app (including Gems) and Gemini for Google Workspace.",
          "title": "The Gemini App, Gems and Gemini in Google Workspace",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "The fastest way to get gen AI value is a finished product. Two of these are aimed at individuals and teams doing everyday work."
            },
            {
              "type": "h",
              "text": "The Gemini app"
            },
            {
              "type": "p",
              "text": "The **Gemini app** is Google's conversational AI assistant on the web and mobile. Users can write, brainstorm, analyse files and images, and research. Paid tiers (the exam guide uses the name **Gemini Advanced**) give access to more capable models and features. **Gems** are custom versions of Gemini that a user sets up with instructions (and optionally files) for a repeated task, such as a 'brand-voice editor' or a 'meeting-prep coach'."
            },
            {
              "type": "h",
              "text": "Gemini in Google Workspace"
            },
            {
              "type": "p",
              "text": "**Gemini for Google Workspace** brings Gemini into the apps people already use: drafting in Gmail and Docs, creating slides and images, organising data in Sheets, taking notes and summarising in Meet, and asking questions across Drive files. Value comes from saving time inside existing workflows, with Workspace's enterprise security and admin controls."
            },
            {
              "type": "table",
              "headers": [
                "Need",
                "Best fit"
              ],
              "rows": [
                [
                  "A person wants a general AI assistant for ideas and research",
                  "Gemini app"
                ],
                [
                  "A repeated personal task with the same instructions every time",
                  "A Gem"
                ],
                [
                  "Draft emails, summarise meetings, write docs in the tools staff already use",
                  "Gemini in Google Workspace"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If the stem says employees already use Gmail, Docs and Meet and want help 'where they work', choose Gemini for Google Workspace. If it says one user repeats the same instructions every day, Gems."
            },
            {
              "type": "scenario",
              "situation": "A sales manager pastes the same long instructions into the Gemini app every morning to turn call notes into a follow-up email in the company style.",
              "question": "What feature saves this repeated effort?",
              "answer": "Create a Gem with those instructions (and an example of the house style). The Gem then applies them every time without re-pasting."
            }
          ],
          "keyTerms": [
            {
              "term": "Gemini app",
              "def": "Google's conversational AI assistant for writing, research, analysis and ideas."
            },
            {
              "term": "Gems",
              "def": "Custom, reusable versions of Gemini set up with your own instructions for a specific task."
            },
            {
              "term": "Gemini for Google Workspace",
              "def": "Gemini features built into Gmail, Docs, Sheets, Slides, Meet and Drive."
            }
          ],
          "examTips": [
            "Workspace = AI inside existing productivity apps; Gemini app = standalone assistant; Gems = saved custom assistants."
          ],
          "sources": [
            {
              "title": "Gemini: Gems overview",
              "url": "https://gemini.google/overview/gems/"
            },
            {
              "title": "Google Workspace: AI features",
              "url": "https://workspace.google.com/solutions/ai/"
            }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Recognize the functionality, use cases and value of Gemini Enterprise (multimodal search across company data, agents and custom agent capabilities).",
          "title": "Gemini Enterprise: AI for the Whole Company",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "**Gemini Enterprise** is Google Cloud's agent platform for the workplace: one place where employees chat with Gemini, **search across company data**, and use or build **AI agents** that complete work. It connects to the systems a company already runs, including Google Workspace and third-party applications, so answers draw on the organization's own information with its permissions respected."
            },
            {
              "type": "ul",
              "items": [
                "**Multimodal enterprise search**: ask one question and get an answer drawn from documents, email, tickets and other connected sources.",
                "**Pre-built agents**: for example deep research and NotebookLM-style document understanding.",
                "**Custom agents**: business users can create agents with a no-code designer; developers can bring agents built on Agent Platform or with the Agent Development Kit.",
                "**Governance**: central admin, security and visibility of agents across the organization."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Compare",
                "Gemini in Workspace",
                "Gemini Enterprise"
              ],
              "rows": [
                [
                  "Focus",
                  "Help inside each Workspace app",
                  "Company-wide search and agents across many systems"
                ],
                [
                  "Data reach",
                  "Workspace content",
                  "Workspace plus connected third-party data sources"
                ],
                [
                  "Agents",
                  "Limited",
                  "Central: use, build and govern agents"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Names change",
              "text": "Gemini Enterprise brought together earlier offerings (Google Agentspace was its predecessor). The exam tests the capabilities: enterprise search, agents and governance, so focus on those."
            },
            {
              "type": "scenario",
              "situation": "Employees waste hours hunting for answers spread across a CRM, a ticketing tool, shared drives and an HR portal. The COO wants one assistant that can find answers across all of them and help automate routine requests.",
              "question": "Which offering fits best?",
              "answer": "Gemini Enterprise: it connects to many company data sources for multimodal search and lets the company use and build agents for routine tasks, all under central governance. Gemini in Workspace helps inside Google apps but does not span the other systems."
            }
          ],
          "keyTerms": [
            {
              "term": "Gemini Enterprise",
              "def": "Google Cloud's workplace AI platform for company-wide search, chat and agents connected to enterprise data."
            },
            {
              "term": "Enterprise search",
              "def": "Searching across an organization's own content and systems with permission awareness."
            },
            {
              "term": "No-code agent builder",
              "def": "A visual tool that lets non-developers create AI agents."
            },
            {
              "term": "NotebookLM",
              "def": "A Google AI tool that answers and summarises using the sources you give it."
            }
          ],
          "examTips": [
            "'Across many systems' + 'agents for employees' = Gemini Enterprise."
          ],
          "sources": [
            {
              "title": "Google Cloud: Gemini Enterprise",
              "url": "https://cloud.google.com/gemini-enterprise"
            },
            {
              "title": "NotebookLM",
              "url": "https://notebooklm.google/"
            }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Describe how Google Cloud's gen AI offerings improve the customer experience.",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Recognize the functionality and benefits of Google Cloud's external search offerings (Agent Search and Google Search grounding).",
          "title": "Search for Customers: Agent Search",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "Customers expect to type a question on a website or app and get a direct, accurate answer. **Agent Search** (on Gemini Enterprise Agent Platform; earlier material calls it **Vertex AI Search**) gives organizations Google-quality search and gen AI answers over **their own content**: product catalogs, help articles, documents and websites."
            },
            {
              "type": "ul",
              "items": [
                "Out-of-the-box search and recommendations with little ML expertise.",
                "Gen AI answers with citations, grounded in the company's content, reducing hallucinations.",
                "Works with structured data (catalogs) and unstructured data (PDFs, web pages).",
                "Also serves as a prebuilt RAG engine for developers (see lesson 3.3.1)."
              ]
            },
            {
              "type": "p",
              "text": "**Google Search** brings world knowledge: models can be grounded with Google Search so answers reflect fresh, public information. Use company content for 'what does our policy say?' and Google Search for 'what is happening in the world now?'."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "'Our website visitors can't find products/answers' → Agent Search. 'The answer needs today's public information' → grounding with Google Search."
            },
            {
              "type": "scenario",
              "situation": "An electronics retailer's site search returns irrelevant products when customers type natural questions such as 'quiet dishwasher for a small flat'.",
              "question": "What should it adopt?",
              "answer": "Agent Search over its product catalog: it understands natural-language intent and returns relevant results and answers without the retailer building its own search ML."
            }
          ],
          "keyTerms": [
            {
              "term": "Agent Search",
              "def": "Google Cloud's managed search and gen AI answer service over an organization's own content (formerly Vertex AI Search)."
            },
            {
              "term": "Grounding with Google Search",
              "def": "Connecting a model's answers to current public web information from Google Search."
            }
          ],
          "examTips": [
            "Own content → Agent Search. Public, current content → Google Search grounding."
          ],
          "sources": [
            {
              "title": "Google Cloud: enterprise search (Agent Search)",
              "url": "https://cloud.google.com/enterprise-search"
            },
            {
              "title": "Google Cloud: Grounding overview",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/grounding/overview"
            }
          ]
        },
        {
          "id": "2.3.2",
          "skill": "Recognize the functionality and value of the Customer Engagement Suite (Conversational Agents, Agent Assist, Conversational Insights, Google Cloud Contact Center as a Service).",
          "title": "The Customer Engagement Suite",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "Contact centers are one of the clearest gen AI wins. Google's **Customer Engagement Suite** bundles four capabilities that cover the whole customer conversation."
            },
            {
              "type": "table",
              "headers": [
                "Capability",
                "Who it helps",
                "What it does"
              ],
              "rows": [
                [
                  "Conversational Agents",
                  "Customers",
                  "Virtual agents (chat and voice) that understand natural language and resolve requests 24/7; combine gen AI with controlled, deterministic flows where needed"
                ],
                [
                  "Agent Assist",
                  "Human agents",
                  "Real-time help during live calls and chats: suggested replies, knowledge articles, summaries"
                ],
                [
                  "Conversational Insights",
                  "Managers and analysts",
                  "Analyses conversations at scale: topics, sentiment, trends, reasons for contact"
                ],
                [
                  "Google Cloud Contact Center as a Service (CCaaS)",
                  "The whole contact center",
                  "A cloud contact center platform for routing calls and chats across channels, with the AI built in"
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "Self-service with Conversational Agents lowers cost per contact and waiting time.",
                "Agent Assist raises first-contact resolution and shortens handling time.",
                "Conversational Insights reveals why customers call so the business can fix root causes."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Match by who benefits: customer self-service → Conversational Agents; the human agent during a call → Agent Assist; analysis after calls → Conversational Insights; running the contact center itself → CCaaS."
            },
            {
              "type": "scenario",
              "situation": "Call-center managers don't know why call volume jumped 30% last month. They have recordings and transcripts of every call.",
              "question": "Which capability answers their question?",
              "answer": "Conversational Insights: it analyses large volumes of conversations to surface topics, sentiment and drivers of contact. Agent Assist helps during calls, not with after-the-fact analysis."
            }
          ],
          "keyTerms": [
            {
              "term": "Customer Engagement Suite",
              "def": "Google Cloud's set of AI contact-center capabilities: Conversational Agents, Agent Assist, Conversational Insights and CCaaS."
            },
            {
              "term": "Conversational Agents",
              "def": "AI virtual agents that handle customer conversations by chat or voice."
            },
            {
              "term": "Agent Assist",
              "def": "Real-time AI suggestions and summaries for human contact-center agents."
            },
            {
              "term": "Conversational Insights",
              "def": "Analytics over customer conversations to find topics, sentiment and trends."
            },
            {
              "term": "CCaaS",
              "def": "Contact Center as a Service: a cloud-based contact center platform."
            }
          ],
          "examTips": [
            "Know the four names and who each one serves."
          ],
          "sources": [
            {
              "title": "Google Cloud: Customer Engagement Suite",
              "url": "https://cloud.google.com/solutions/customer-engagement-ai"
            },
            {
              "title": "Google Cloud: Agent Assist",
              "url": "https://cloud.google.com/agent-assist"
            },
            {
              "title": "Google Cloud: Conversational Insights",
              "url": "https://cloud.google.com/conversational-insights"
            }
          ]
        }
      ]
    },
    {
      "id": "2.4",
      "title": "Describe how Google Cloud empowers developers to build with AI.",
      "lessons": [
        {
          "id": "2.4.1",
          "skill": "Recognize the functionality and value of Agent Platform (Model Garden, Agent Search, AutoML), Google Cloud's RAG offerings and building custom agents.",
          "title": "Agent Platform: Building with Models and Agents",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "When ready-made products are not enough, developers build on **Gemini Enterprise Agent Platform** (the exam guide says **Agent Platform**; it grew out of **Vertex AI**). It is Google Cloud's unified platform to access models, customise them, ground them in company data, build agents, and deploy and govern everything."
            },
            {
              "type": "table",
              "headers": [
                "Component",
                "What it gives you"
              ],
              "rows": [
                [
                  "Model Garden",
                  "A catalog of Google (Gemini, Gemma, Imagen, Veo), partner and open models to discover, test and deploy"
                ],
                [
                  "Agent Studio",
                  "A console workspace to try prompts, compare models, tune and prototype (earlier: Vertex AI Studio)"
                ],
                [
                  "AutoML",
                  "Train custom models on your own data (images, tables, text) with little or no code"
                ],
                [
                  "Agent Search and RAG APIs",
                  "Prebuilt RAG with Agent Search, or RAG building blocks for developers who want more control"
                ],
                [
                  "Agent building",
                  "Build custom agents (for example with the open-source Agent Development Kit), then deploy, scale and govern them on the platform"
                ],
                [
                  "MLOps and governance",
                  "Evaluation, monitoring, model registry, feature store and access controls"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Prebuilt RAG vs RAG APIs"
            },
            {
              "type": "ul",
              "items": [
                "**Prebuilt RAG with Agent Search**: fastest; Google manages ingestion, indexing, retrieval and ranking.",
                "**RAG APIs**: building blocks (document processing, embeddings, vector search, ranking, grounded generation checks) for custom pipelines and more control."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "'Compare several models including non-Google ones' → Model Garden. 'Train a custom image classifier without ML expertise' → AutoML. 'Answers from our documents fast, little engineering' → prebuilt RAG with Agent Search."
            },
            {
              "type": "scenario",
              "situation": "A fintech's developers want to build an agent that reads customer documents, checks a pricing system and drafts loan offers, with monitoring and access control for production.",
              "question": "Where should they build it?",
              "answer": "On Agent Platform: build the custom agent (for example with the Agent Development Kit), give it tools for the pricing system and document data, ground it on company data, and deploy it with the platform's evaluation, monitoring and IAM controls."
            }
          ],
          "keyTerms": [
            {
              "term": "Agent Platform",
              "def": "Gemini Enterprise Agent Platform: Google Cloud's unified platform for models, agents, RAG, tuning and MLOps (formerly Vertex AI)."
            },
            {
              "term": "Model Garden",
              "def": "A catalog of first-party, partner and open models on Google Cloud."
            },
            {
              "term": "Agent Development Kit (ADK)",
              "def": "Google's open-source framework for building AI agents."
            },
            {
              "term": "RAG APIs",
              "def": "Building blocks for developers to create custom retrieval-augmented generation pipelines."
            }
          ],
          "examTips": [
            "Agent Platform is the 'build' answer; Gemini Enterprise is the 'use across the company' answer."
          ],
          "sources": [
            {
              "title": "Google Cloud: Gemini enterprise platform",
              "url": "https://cloud.google.com/gemini/platform"
            },
            {
              "title": "Google Cloud Model Garden",
              "url": "https://cloud.google.com/model-garden"
            },
            {
              "title": "Agent Development Kit documentation",
              "url": "https://google.github.io/adk-docs/"
            }
          ]
        }
      ]
    },
    {
      "id": "2.5",
      "title": "Define the purpose and types of tooling for gen AI agents.",
      "lessons": [
        {
          "id": "2.5.1",
          "skill": "Identify how agents use tools (extensions, functions, data stores, plugins), the Google Cloud services and pre-built AI APIs used as tools, and when to use Agent Studio vs Google AI Studio.",
          "title": "Agent Tooling and Pre-built AI APIs",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "A model on its own can only produce text. An **agent** becomes useful when it can use **tools** to look things up and take actions in the outside world. The agent reasons about the goal, picks a tool, reads the result and continues until the task is done."
            },
            {
              "type": "table",
              "headers": [
                "Tool type",
                "What it does",
                "Example"
              ],
              "rows": [
                [
                  "Extensions",
                  "Connect the agent to an external API in a standard way",
                  "Call a weather or flight-status API"
                ],
                [
                  "Functions (function calling)",
                  "The model outputs a structured request to call a function your code runs",
                  "create_ticket(customer_id, issue)"
                ],
                [
                  "Data stores",
                  "Give the agent searchable knowledge to ground answers",
                  "Product manuals indexed for retrieval"
                ],
                [
                  "Plugins",
                  "Packaged add-ons that give the agent new skills",
                  "A calendar or CRM plugin"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Google Cloud services agents often use"
            },
            {
              "type": "ul",
              "items": [
                "**Storage and data**: Cloud Storage (files), databases such as BigQuery, Cloud SQL, Firestore.",
                "**Run code**: Cloud Run functions (Cloud Functions) and Cloud Run to host tool endpoints.",
                "**Pre-built AI APIs**: Speech-to-Text, Text-to-Speech, Translation API, Document Translation, Document AI (extract data from forms and invoices), Cloud Vision (image analysis), Video Intelligence (video analysis), Natural Language (sentiment, entities).",
                "**Google Cloud API Library**: the catalog where teams find and enable APIs."
              ]
            },
            {
              "type": "h",
              "text": "Agent Studio vs Google AI Studio"
            },
            {
              "type": "table",
              "headers": [
                "",
                "Agent Studio (on Agent Platform)",
                "Google AI Studio"
              ],
              "rows": [
                [
                  "Audience",
                  "Enterprises building production solutions on Google Cloud",
                  "Developers and individuals prototyping quickly with Gemini"
                ],
                [
                  "Strengths",
                  "Enterprise security, IAM, data governance, tuning, model choice, MLOps",
                  "Fast, free-to-start experimentation and an API key for the Gemini API"
                ],
                [
                  "Pick when",
                  "Data governance, compliance, scale or Google Cloud integration matter",
                  "Exploring ideas or building a quick prototype"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "'Extract fields from scanned invoices' → Document AI. 'Transcribe calls' → Speech-to-Text. 'Quick prototype, no enterprise requirements' → Google AI Studio. 'Production, governed, on Google Cloud' → Agent Studio / Agent Platform."
            }
          ],
          "keyTerms": [
            {
              "term": "Tool (agent)",
              "def": "An external capability an agent can call to get information or take an action."
            },
            {
              "term": "Function calling",
              "def": "A model producing a structured call to a defined function, which the application then runs."
            },
            {
              "term": "Data store",
              "def": "An indexed collection of content an agent searches to ground its answers."
            },
            {
              "term": "Document AI",
              "def": "Google Cloud service that extracts structured data from documents."
            },
            {
              "term": "Google AI Studio",
              "def": "A web tool for quickly prototyping with Gemini models and getting a Gemini API key."
            }
          ],
          "examTips": [
            "Use the pre-built API when it exactly fits; build custom only when it doesn't."
          ],
          "sources": [
            {
              "title": "Google Cloud AI APIs",
              "url": "https://cloud.google.com/ai/apis"
            },
            {
              "title": "Google AI Studio",
              "url": "https://aistudio.google.com/"
            },
            {
              "title": "Google Cloud Document AI",
              "url": "https://cloud.google.com/document-ai"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A CTO wants to use a mix of Google, partner and open-source models and avoid being tied to one provider's models. Which Google Cloud strength addresses this MOST directly?",
      "options": [
        "Gemini for Google Workspace",
        "Conversational Insights",
        "Custom-designed TPUs",
        "The open approach, with model choice through Model Garden"
      ],
      "answer": [
        3
      ],
      "explanation": "Google Cloud's open approach offers first-party, partner and open models in Model Garden, which reduces lock-in. TPUs are infrastructure, Workspace is a productivity product, and Conversational Insights is contact-center analytics."
    },
    {
      "id": "d2-q2",
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "What is a TPU?",
      "options": [
        "A no-code agent builder",
        "Google's custom-designed chip for machine learning workloads",
        "A Google Cloud pricing plan",
        "A contact center platform"
      ],
      "answer": [
        1
      ],
      "explanation": "A Tensor Processing Unit is Google's custom accelerator for training and serving ML models. The other options are not hardware."
    },
    {
      "id": "d2-q3",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "An HR team spends hours writing emails, summarizing Meet calls and drafting policies in Docs. They want AI help without new tools. What fits best?",
      "options": [
        "Speech-to-Text API",
        "AutoML",
        "AI Hypercomputer",
        "Gemini for Google Workspace"
      ],
      "answer": [
        3
      ],
      "explanation": "Gemini for Google Workspace adds AI directly into Gmail, Meet and Docs, where the team already works. AutoML trains custom models, AI Hypercomputer is infrastructure, and Speech-to-Text only transcribes audio."
    },
    {
      "id": "d2-q4",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A company wants employees to ask one assistant questions that are answered from its CRM, ticketing system and shared drives, and to build simple agents without code. Which offering fits?",
      "options": [
        "Google AI Studio",
        "Cloud Vision API",
        "Gemini Enterprise",
        "Gemma"
      ],
      "answer": [
        2
      ],
      "explanation": "Gemini Enterprise connects to company data sources for search and lets users build and govern agents, including with no-code tools. Google AI Studio is for prototyping, Cloud Vision analyses images, and Gemma is an open model, not a workplace product."
    },
    {
      "id": "d2-q5",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An online bookstore wants customers to search its catalog in natural language and get relevant results, without building its own search models. What should it use?",
      "options": [
        "Agent Assist",
        "Agent Search",
        "Cloud Run",
        "Conversational Insights"
      ],
      "answer": [
        1
      ],
      "explanation": "Agent Search (formerly Vertex AI Search) provides managed, Google-quality search over a company's own content such as a catalog. Agent Assist helps human agents, Cloud Run hosts code, and Conversational Insights analyses conversations."
    },
    {
      "id": "d2-q6",
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "During live calls, human support agents need suggested answers and relevant knowledge articles in real time. Which capability fits?",
      "options": [
        "Agent Assist",
        "Conversational Agents",
        "Conversational Insights",
        "Document AI"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Assist supports human agents during live conversations with suggestions and knowledge. Conversational Agents serve customers directly, Conversational Insights analyses conversations afterwards, and Document AI processes documents."
    },
    {
      "id": "d2-q7",
      "skill": "2.3.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "A bank wants to (1) let customers resolve simple requests by voice at any hour and (2) understand the top reasons customers contact it. Which TWO capabilities should it choose? (Choose two.)",
      "options": [
        "Conversational Agents",
        "Agent Assist",
        "Conversational Insights",
        "Imagen",
        "AutoML"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Conversational Agents handle self-service by voice or chat, and Conversational Insights reveals contact reasons and trends. Agent Assist helps human agents rather than replacing them for simple requests; Imagen and AutoML do not address either need."
    },
    {
      "id": "d2-q8",
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team wants to compare Gemini with several open and partner models before choosing one for a project. Where on Google Cloud should they look?",
      "options": [
        "Gemini app",
        "Security Command Center",
        "Model Garden",
        "Contact Center as a Service"
      ],
      "answer": [
        2
      ],
      "explanation": "Model Garden is the catalog of Google, partner and open models on Agent Platform. Security Command Center is a security tool, the Gemini app is an end-user assistant, and CCaaS is a contact center platform."
    },
    {
      "id": "d2-q9",
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer with no data scientists wants to train a model that recognises its own product types in photos. Which option requires the least ML expertise?",
      "options": [
        "AutoML on Agent Platform",
        "Writing a model from scratch on GPUs",
        "Fine-tuning Gemma on local servers",
        "Grounding with Google Search"
      ],
      "answer": [
        0
      ],
      "explanation": "AutoML trains custom models on your labeled data with little or no code. Writing a model from scratch or self-hosting Gemma needs expertise, and Google Search grounding adds web knowledge, not image classification."
    },
    {
      "id": "d2-q10",
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "An agent must pull vendor name, total and due date out of thousands of scanned invoices before routing them for approval. Which pre-built API is the best tool?",
      "options": [
        "Translation API",
        "Natural Language API",
        "Text-to-Speech API",
        "Document AI"
      ],
      "answer": [
        3
      ],
      "explanation": "Document AI extracts structured fields from documents such as invoices. The Natural Language API analyses text sentiment and entities but does not parse document layouts, Translation changes language, and Text-to-Speech produces audio."
    },
    {
      "id": "d2-q11",
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A developer wants to try a few Gemini prompts this afternoon for a personal prototype, with no enterprise governance needs. What is the simplest starting point?",
      "options": [
        "Agent Studio with full IAM and VPC setup",
        "Google AI Studio",
        "Customer Engagement Suite",
        "AI Hypercomputer"
      ],
      "answer": [
        1
      ],
      "explanation": "Google AI Studio is designed for quick prototyping with Gemini. Agent Studio is better when enterprise security, governance and Google Cloud integration matter; the other options are not prototyping tools."
    },
    {
      "id": "d2-q12",
      "skill": "2.5.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO are ways an agent uses tools to act on the outside world? (Choose two.)",
      "options": [
        "Calling a defined function to create a support ticket",
        "Raising the temperature setting",
        "Searching a data store of product manuals",
        "Increasing the context window",
        "Choosing a larger model"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Function calls and data stores are agent tools: one takes action, the other retrieves knowledge. Temperature, context window and model size change how the model behaves, but they are not tools that connect the agent to external systems."
    }
  ]
};
