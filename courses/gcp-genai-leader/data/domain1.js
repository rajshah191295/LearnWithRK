/* Domain 1: Fundamentals of gen AI (~30%). Our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Fundamentals of gen AI",
  "weight": 30,
  "summary": "Section 1 checks that you can talk about generative AI precisely enough to lead decisions: what AI, machine learning, foundation models and large language models are; how models learn; the stages of the machine learning lifecycle; how to pick a foundation model; why data quality matters; the five layers of the gen AI landscape; and what Google's own model families (Gemini, Gemma, Imagen, Veo) are good at. Questions are business scenarios, not math: the best answer usually matches the need to the simplest concept or model that fits.",
  "objectives": [
    "Define AI, machine learning, deep learning, NLP, generative AI, foundation models, multimodal models, diffusion models and LLMs in plain language.",
    "Tell supervised, unsupervised and reinforcement learning apart and recognise each in a scenario.",
    "Name the stages of the machine learning lifecycle and the kind of Google Cloud tool used at each stage.",
    "Choose a foundation model using modality, context window, security, availability, cost, performance and customization needs.",
    "Match business needs to what gen AI can do: create, summarize, discover and automate.",
    "Explain data quality and accessibility, structured vs unstructured data, and labeled vs unlabeled data.",
    "Place a product or decision in the right layer: infrastructure, models, platforms, agents or applications.",
    "Pick between Gemini, Gemma, Imagen and Veo for a given use case."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Describe core generative AI concepts and use cases.",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Define core gen AI concepts: AI, NLP, machine learning, generative AI, foundation models, multimodal and diffusion models, LLMs, prompt engineering and prompt tuning.",
          "title": "The Vocabulary of Generative AI",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "The exam expects a leader who can use the words correctly in a meeting. Think of the terms as nested circles: **artificial intelligence** is the widest field (machines doing tasks that normally need human intelligence); **machine learning** is the part of AI where systems learn patterns from data instead of following hand-written rules; **deep learning** is machine learning with many-layered neural networks; and **generative AI** is the part of deep learning that creates new content such as text, images, audio, video and code."
            },
            {
              "type": "table",
              "headers": [
                "Term",
                "Plain meaning",
                "Say it when…"
              ],
              "rows": [
                [
                  "Natural language processing (NLP)",
                  "AI that understands or produces human language.",
                  "The task is reading, classifying, translating or writing text or speech."
                ],
                [
                  "Foundation model",
                  "A very large model trained on broad data that can be adapted to many tasks.",
                  "One model must serve many use cases instead of training one model per task."
                ],
                [
                  "Large language model (LLM)",
                  "A foundation model specialised in language: it predicts the next token of text.",
                  "The input and output are mostly text."
                ],
                [
                  "Multimodal foundation model",
                  "A model that takes in and/or produces several kinds of data: text, images, audio, video, code.",
                  "The scenario mixes, for example, photos and written questions."
                ],
                [
                  "Diffusion model",
                  "A generative model that learns to turn random noise step by step into an image or video.",
                  "The output is a picture or a video clip."
                ],
                [
                  "Prompt engineering",
                  "Writing and refining the input so the model gives a better answer.",
                  "The fix is in the instructions, not in the model."
                ],
                [
                  "Prompt tuning",
                  "A light, parameter-efficient way to adapt a model by learning a small 'soft prompt' from examples, without retraining the whole model.",
                  "You need consistent behaviour beyond what a written prompt gives, at low cost."
                ]
              ]
            },
            {
              "type": "h",
              "text": "Discriminative vs generative"
            },
            {
              "type": "p",
              "text": "Classic machine learning is mostly **predictive** (also called discriminative): it labels or scores something that already exists, such as 'is this transaction fraud?'. Generative AI **creates** something new, such as a draft email or a product image. Many real solutions combine both."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If the scenario asks for a forecast, a yes/no decision or a score, traditional ML may be enough. If it asks for new text, images, code or a conversational answer, it is generative AI. Distractors often offer a bigger AI tool than the problem needs."
            },
            {
              "type": "scenario",
              "situation": "A marketing director says: 'We need an LLM to sort incoming emails into five folders.' The emails are plain text and the folders never change.",
              "question": "Is an LLM required, and what term best describes the task?",
              "answer": "The task is classification, a predictive NLP task. An LLM can do it, but a simpler trained classifier or rules may be cheaper. A leader should name the task correctly before choosing the tool; an LLM becomes attractive if emails are varied, multilingual or need a summary as well."
            }
          ],
          "keyTerms": [
            {
              "term": "Artificial intelligence",
              "def": "The broad field of building systems that perform tasks normally needing human intelligence."
            },
            {
              "term": "Machine learning",
              "def": "AI that learns patterns from data rather than following explicit rules."
            },
            {
              "term": "Generative AI",
              "def": "AI that creates new content (text, images, audio, video, code) from what it learned."
            },
            {
              "term": "Foundation model",
              "def": "A large model trained on broad data that can be adapted to many downstream tasks."
            },
            {
              "term": "Large language model",
              "def": "A foundation model trained on large text collections to understand and generate language."
            },
            {
              "term": "Diffusion model",
              "def": "A generative model that creates images or video by gradually removing noise."
            }
          ],
          "examTips": [
            "Learn the nesting: AI ⊃ ML ⊃ deep learning ⊃ generative AI.",
            "Multimodal = more than one data type in or out; it is the clue whenever a scenario mixes images, audio or video with text."
          ],
          "sources": [
            {
              "title": "Google Cloud: What is generative AI?",
              "url": "https://cloud.google.com/learn/what-is-generative-ai"
            },
            {
              "title": "Google Cloud: What are foundation models?",
              "url": "https://cloud.google.com/discover/what-are-foundation-models"
            },
            {
              "title": "Google Cloud: What is a large language model?",
              "url": "https://cloud.google.com/discover/what-is-a-large-language-model"
            }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Describe supervised, unsupervised and reinforcement learning, and the stages of the ML lifecycle with Google Cloud tools for each stage.",
          "title": "How Models Learn and the ML Lifecycle",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Machine learning approaches differ by **what feedback the model gets**. In **supervised learning** the training data has labels (the right answers), so the model learns to map inputs to known outputs. In **unsupervised learning** there are no labels; the model finds structure on its own, such as clusters of similar customers. In **reinforcement learning** an agent acts, receives rewards or penalties, and learns a strategy that maximises reward over time."
            },
            {
              "type": "table",
              "headers": [
                "Approach",
                "Data",
                "Typical business use"
              ],
              "rows": [
                [
                  "Supervised",
                  "Labeled examples",
                  "Predict churn, classify support tickets, estimate delivery time"
                ],
                [
                  "Unsupervised",
                  "Unlabeled data",
                  "Customer segmentation, anomaly detection, topic discovery"
                ],
                [
                  "Reinforcement",
                  "Rewards from an environment",
                  "Robotics, game play, tuning a model to human preferences (RLHF)"
                ]
              ]
            },
            {
              "type": "h",
              "text": "The ML lifecycle"
            },
            {
              "type": "ol",
              "items": [
                "**Data ingestion**: bring data in from sources (for example Cloud Storage for files, BigQuery for analytics data, Pub/Sub for streams).",
                "**Data preparation**: clean, join, label and transform data (for example BigQuery, Dataflow, data labeling tools).",
                "**Model training**: train or tune a model on Google Cloud's AI platform (Gemini Enterprise Agent Platform, formerly Vertex AI), using AutoML for no-code training or custom training for full control.",
                "**Model deployment**: serve the model behind an endpoint so applications can call it.",
                "**Model management**: monitor quality and drift, version models, retrain and govern them (model registry, monitoring, feature store)."
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Product names",
              "text": "Google Cloud's managed AI platform was long called **Vertex AI**; the current exam guide calls it **Agent Platform** (Gemini Enterprise Agent Platform). Expect both names in study material. The exam asks which stage a tool supports, not how to configure it."
            },
            {
              "type": "scenario",
              "situation": "A retailer has two years of purchase history but no customer categories. The CMO wants to discover natural customer groups for targeted campaigns.",
              "question": "Which learning approach fits, and why not supervised learning?",
              "answer": "Unsupervised learning (clustering), because there are no labels saying which group each customer belongs to. Supervised learning needs known answers to learn from; here the groups are what we want to discover."
            }
          ],
          "keyTerms": [
            {
              "term": "Supervised learning",
              "def": "Learning from labeled examples to predict a known kind of output."
            },
            {
              "term": "Unsupervised learning",
              "def": "Finding patterns or groups in data without labels."
            },
            {
              "term": "Reinforcement learning",
              "def": "Learning by trial and error from rewards and penalties."
            },
            {
              "term": "ML lifecycle",
              "def": "Ingestion, preparation, training, deployment and management of a model."
            },
            {
              "term": "AutoML",
              "def": "Tools that train a good model from your data with little or no code."
            }
          ],
          "examTips": [
            "'Labels' or 'known outcomes' in the stem = supervised; 'discover groups' = unsupervised; 'reward' or 'feedback loop' = reinforcement.",
            "Monitoring and retraining belong to model management, the last stage, and never really end."
          ],
          "sources": [
            {
              "title": "Google Cloud: Supervised vs unsupervised learning",
              "url": "https://cloud.google.com/discover/supervised-vs-unsupervised-learning"
            },
            {
              "title": "Google Cloud: What is machine learning?",
              "url": "https://cloud.google.com/learn/what-is-machine-learning"
            }
          ]
        },
        {
          "id": "1.1.3",
          "skill": "Choose the appropriate foundation model for a business use case (modality, context window, security, availability and reliability, cost, performance, fine-tuning and customization).",
          "title": "Choosing the Right Foundation Model",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "There is no single best model. A leader picks the model that meets the use case's **requirements at the lowest total cost and risk**. The exam guide lists the factors to weigh; learn them as a checklist."
            },
            {
              "type": "table",
              "headers": [
                "Factor",
                "Question to ask"
              ],
              "rows": [
                [
                  "Modality",
                  "Which data types go in and come out: text, image, audio, video, code?"
                ],
                [
                  "Context window",
                  "How much input (documents, chat history) must the model consider at once?"
                ],
                [
                  "Security",
                  "Where does data go, who can see it, and is it used for training?"
                ],
                [
                  "Availability and reliability",
                  "Is the model offered in our region, with the uptime and quotas we need?"
                ],
                [
                  "Cost",
                  "What is the price per request or per token at our expected volume?"
                ],
                [
                  "Performance",
                  "Is the quality and speed (latency) good enough for this task?"
                ],
                [
                  "Fine-tuning and customization",
                  "Can we adapt it to our style, data or domain if prompting is not enough?"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Bigger is not always better"
            },
            {
              "type": "ul",
              "items": [
                "A large, most-capable model suits complex reasoning or long documents but costs more and responds more slowly.",
                "A smaller, faster model suits high-volume, simple tasks such as tagging or short replies.",
                "An open model (such as Gemma) suits teams that need to run the model in their own environment or on a device.",
                "Model Garden on Google Cloud lets teams compare Google, partner and open models in one place."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Read for the constraint the stem emphasises: 'thousands of requests per minute' points to cost and latency; 'a 300-page contract' points to context window; 'data must stay in our environment' points to security or an open model you host."
            },
            {
              "type": "scenario",
              "situation": "A bank wants a chatbot that answers simple balance and branch-hours questions for millions of customers a month. Answers are short and come from a small set of facts.",
              "question": "Should it choose the largest available model?",
              "answer": "No. The task is simple and high volume, so a smaller, faster and cheaper model, grounded on the bank's facts, will meet the need at far lower cost. The largest model adds cost and latency without real benefit."
            }
          ],
          "keyTerms": [
            {
              "term": "Modality",
              "def": "A type of data a model handles, such as text, image, audio or video."
            },
            {
              "term": "Context window",
              "def": "The maximum amount of input (measured in tokens) a model can consider in one request."
            },
            {
              "term": "Latency",
              "def": "How long the model takes to respond."
            },
            {
              "term": "Token",
              "def": "A small unit of text (part of a word) that models read and write; usage is often priced per token."
            }
          ],
          "examTips": [
            "The right model is the one that meets the requirement, not the newest or largest.",
            "Data residency or 'run it ourselves' requirements hint at open models or regional availability."
          ],
          "sources": [
            {
              "title": "Google Cloud Model Garden",
              "url": "https://cloud.google.com/model-garden"
            },
            {
              "title": "Google Cloud: Gemini models on the enterprise platform",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versions"
            }
          ]
        },
        {
          "id": "1.1.4",
          "skill": "Identify business use cases where gen AI can create, summarize, discover and automate.",
          "title": "Gen AI Use Cases: Create, Summarize, Discover, Automate",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "A simple way to spot gen AI opportunities is four verbs: **create**, **summarize**, **discover** and **automate**. Most business use cases fit one or more of them."
            },
            {
              "type": "table",
              "headers": [
                "Verb",
                "What gen AI does",
                "Examples"
              ],
              "rows": [
                [
                  "Create",
                  "Generates new content",
                  "Marketing copy, product images, code, training videos"
                ],
                [
                  "Summarize",
                  "Condenses long content",
                  "Meeting notes, contract summaries, call recaps"
                ],
                [
                  "Discover",
                  "Finds and explains information",
                  "Enterprise search over documents, data analysis in plain language"
                ],
                [
                  "Automate",
                  "Completes multi-step work",
                  "Agents that draft and file a claim, triage tickets, update records"
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "**Text generation**: drafts, replies, translations.",
                "**Image generation**: concept art, product variations, ads.",
                "**Code generation**: suggestions, tests, explanations of legacy code.",
                "**Video generation**: short clips for marketing or training.",
                "**Data analysis**: ask questions of data in natural language.",
                "**Personalized user experience**: content and offers tailored to each user."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Not every problem is a gen AI problem",
              "text": "If the task needs an exact, auditable calculation (payroll, tax), a deterministic system is safer. Gen AI is strongest where language, variety and creativity matter."
            },
            {
              "type": "scenario",
              "situation": "Support agents spend 6 minutes after every call writing notes. A manager wants to cut this time.",
              "question": "Which gen AI verb applies, and what is a sensible first measure of success?",
              "answer": "Summarize: generate a call summary for the agent to review. Measure after-call work time per call and the share of summaries accepted with few edits."
            }
          ],
          "keyTerms": [
            {
              "term": "Use case",
              "def": "A specific business task where a technology creates value."
            },
            {
              "term": "Personalization",
              "def": "Tailoring content or experiences to an individual user."
            },
            {
              "term": "Summarization",
              "def": "Producing a shorter version that keeps the key points."
            }
          ],
          "examTips": [
            "Map the stem to a verb first; the matching offering usually follows.",
            "Agents and automation fit multi-step tasks that call other systems."
          ],
          "sources": [
            {
              "title": "Google Cloud: What is generative AI?",
              "url": "https://cloud.google.com/learn/what-is-generative-ai"
            },
            {
              "title": "Google Cloud Transform: gen AI KPIs",
              "url": "https://cloud.google.com/transform/gen-ai-kpis-measuring-ai-success-deep-dive"
            }
          ]
        }
      ]
    },
    {
      "id": "1.2",
      "title": "Describe how various data types are used in gen AI and the business implications.",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Explain data quality and accessibility, structured vs unstructured data, and labeled vs unlabeled data.",
          "title": "Data Quality, Data Types and Labels",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Models are only as good as the data behind them. Poor data leads to wrong answers, bias and lost trust, so data work is usually the largest part of an AI project. The exam guide lists six characteristics of good, usable data."
            },
            {
              "type": "table",
              "headers": [
                "Characteristic",
                "Meaning",
                "Problem if missing"
              ],
              "rows": [
                [
                  "Completeness",
                  "No important gaps",
                  "The model never learns about missing cases"
                ],
                [
                  "Consistency",
                  "Same formats and definitions everywhere",
                  "Conflicting records confuse the model"
                ],
                [
                  "Relevance",
                  "Data fits the task",
                  "Noise drowns the signal"
                ],
                [
                  "Availability",
                  "The right people and systems can reach it",
                  "Projects stall waiting for access"
                ],
                [
                  "Cost",
                  "Affordable to collect, store and prepare",
                  "The business case fails"
                ],
                [
                  "Format",
                  "Usable by the tools",
                  "Heavy conversion work before any value"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Structured vs unstructured"
            },
            {
              "type": "p",
              "text": "**Structured data** fits rows and columns with a fixed schema: sales tables, inventory, account records. **Unstructured data** has no fixed schema: emails, PDFs, images, audio, video, chat logs. Most enterprise data is unstructured, and gen AI is especially good at using it. Semi-structured data (JSON, logs) sits in between."
            },
            {
              "type": "h",
              "text": "Labeled vs unlabeled"
            },
            {
              "type": "p",
              "text": "**Labeled data** has the correct answer attached (this image = 'damaged parcel'); it is needed for supervised learning and for tuning and evaluation, and labeling costs time and money. **Unlabeled data** is raw; foundation models are pre-trained largely on huge amounts of it."
            },
            {
              "type": "scenario",
              "situation": "An insurer wants a gen AI assistant to answer adjusters' questions using 20 years of claim files. Half the files are scanned paper with handwriting; many policies are duplicated with different dates.",
              "question": "Which data issues should the leader raise before choosing a model?",
              "answer": "Format (scans need document processing such as OCR), consistency (duplicate and conflicting policy versions) and possibly completeness. Fixing these will improve answers more than switching models."
            }
          ],
          "keyTerms": [
            {
              "term": "Structured data",
              "def": "Data organised in a fixed schema of rows and columns."
            },
            {
              "term": "Unstructured data",
              "def": "Data without a predefined schema, such as text documents, images, audio and video."
            },
            {
              "term": "Labeled data",
              "def": "Data that includes the correct output for each example."
            },
            {
              "term": "Data quality",
              "def": "How complete, consistent, accurate and relevant data is for its use."
            }
          ],
          "examTips": [
            "Spreadsheets and database tables are structured; emails, PDFs, photos and recordings are unstructured.",
            "When outputs are poor and the data is messy, fix the data before blaming the model."
          ],
          "sources": [
            {
              "title": "Google Cloud: What is structured data?",
              "url": "https://cloud.google.com/discover/what-is-structured-data"
            },
            {
              "title": "Google Cloud Document AI",
              "url": "https://cloud.google.com/document-ai"
            }
          ]
        }
      ]
    },
    {
      "id": "1.3",
      "title": "Identify the core layers of the gen AI landscape and the business implications.",
      "lessons": [
        {
          "id": "1.3.1",
          "skill": "Identify the five layers of the gen AI landscape: infrastructure, models, platforms, agents and applications.",
          "title": "The Five Layers of the Gen AI Landscape",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The gen AI landscape is easiest to explain as a stack of five layers. Each layer relies on the one below it, and an organization chooses how much of the stack to own and how much to buy."
            },
            {
              "type": "table",
              "headers": [
                "Layer",
                "What it is",
                "Google Cloud examples"
              ],
              "rows": [
                [
                  "Infrastructure",
                  "Compute, storage and networking that train and serve models",
                  "TPUs, GPUs, AI Hypercomputer, data centers"
                ],
                [
                  "Models",
                  "The foundation models themselves",
                  "Gemini, Gemma, Imagen, Veo; partner and open models in Model Garden"
                ],
                [
                  "Platforms",
                  "Tools to access, tune, evaluate, deploy and govern models",
                  "Gemini Enterprise Agent Platform (formerly Vertex AI)"
                ],
                [
                  "Agents",
                  "Software that reasons, plans and uses tools to complete tasks",
                  "Agents built with the Agent Development Kit (ADK) or Agent Platform; agents in Gemini Enterprise"
                ],
                [
                  "Applications",
                  "What end users touch",
                  "Gemini app, Gemini in Google Workspace, Gemini Enterprise, customer-facing chat"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Business implications"
            },
            {
              "type": "ul",
              "items": [
                "Higher layers mean faster time to value and less control; lower layers mean more control and more effort.",
                "Most businesses buy infrastructure and models and differentiate in agents, applications and their own data.",
                "A platform layer adds governance, security and choice of models, which matters for enterprises."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If a question asks 'what should a business user with no developers use?', look at the application layer. If it asks about building custom agents or choosing among models, look at the platform layer."
            },
            {
              "type": "scenario",
              "situation": "A logistics firm wants staff to draft emails and summarize documents next week, with no development work.",
              "question": "Which layer should it start at?",
              "answer": "The application layer: a ready-made product such as Gemini in Google Workspace or Gemini Enterprise. Building at the platform or infrastructure layer would add time and cost for a need that a finished application already meets."
            }
          ],
          "keyTerms": [
            {
              "term": "Infrastructure layer",
              "def": "The hardware and cloud resources used to train and run models."
            },
            {
              "term": "Platform layer",
              "def": "Managed tools for accessing, customizing, deploying and governing models."
            },
            {
              "term": "Agent",
              "def": "An AI system that reasons, plans and takes actions with tools toward a goal."
            },
            {
              "term": "Application layer",
              "def": "End-user products built on models and agents."
            }
          ],
          "examTips": [
            "Remember the order bottom-up: infrastructure → models → platforms → agents → applications."
          ],
          "sources": [
            {
              "title": "Google Cloud AI Hypercomputer",
              "url": "https://cloud.google.com/ai-hypercomputer"
            },
            {
              "title": "Google Cloud: What are AI agents?",
              "url": "https://cloud.google.com/discover/what-are-ai-agents"
            }
          ]
        }
      ]
    },
    {
      "id": "1.4",
      "title": "Identify the use cases and strengths of Google's foundation models.",
      "lessons": [
        {
          "id": "1.4.1",
          "skill": "Identify the use cases and strengths of Gemini, Gemma, Imagen and Veo.",
          "title": "Gemini, Gemma, Imagen and Veo",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "Google offers several families of foundation models. The exam asks you to match each family to the job it does best. Version numbers change often; learn the **families and strengths**, not the version names."
            },
            {
              "type": "table",
              "headers": [
                "Model family",
                "What it is",
                "Choose it when"
              ],
              "rows": [
                [
                  "Gemini",
                  "Google's most capable family of multimodal models: understands text, images, audio, video and code, with long context windows; offered in larger and lighter sizes",
                  "You need reasoning, chat, summarization, analysis across mixed media, or coding help"
                ],
                [
                  "Gemma",
                  "A family of lightweight **open** models built from the same research as Gemini",
                  "You want to run, inspect or fine-tune a model yourself, on your own infrastructure or on devices"
                ],
                [
                  "Imagen",
                  "Google's text-to-image model family",
                  "You need to generate or edit high-quality images from text prompts"
                ],
                [
                  "Veo",
                  "Google's video generation model family",
                  "You need short video clips generated from text or image prompts"
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "Gemini is the default answer for general multimodal understanding and generation.",
                "Gemma is the answer when 'open', 'self-hosted', 'on-device' or 'full control of weights' appears.",
                "Imagen = still images; Veo = video."
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "Watermarking",
              "text": "Google applies SynthID, an imperceptible digital watermark, to content from several of its generative models, which helps identify AI-generated media. This supports responsible use of image and video generation."
            },
            {
              "type": "scenario",
              "situation": "A manufacturer must run a language model inside a factory with no internet connection, and its engineers want to fine-tune it on maintenance manuals.",
              "question": "Which model family fits best?",
              "answer": "Gemma: an open model the company can download, fine-tune and run on its own hardware. Gemini is offered as a managed cloud service, so it does not fit an offline, self-hosted requirement."
            }
          ],
          "keyTerms": [
            {
              "term": "Gemini",
              "def": "Google's family of multimodal foundation models for reasoning, chat, analysis and code."
            },
            {
              "term": "Gemma",
              "def": "Google's family of lightweight open models that can be self-hosted and fine-tuned."
            },
            {
              "term": "Imagen",
              "def": "Google's text-to-image generation model family."
            },
            {
              "term": "Veo",
              "def": "Google's video generation model family."
            },
            {
              "term": "SynthID",
              "def": "Google technology that embeds an invisible watermark in AI-generated content."
            }
          ],
          "examTips": [
            "Open + self-hosted = Gemma. Image = Imagen. Video = Veo. Everything multimodal and managed = Gemini."
          ],
          "sources": [
            {
              "title": "Google DeepMind: Gemini",
              "url": "https://deepmind.google/models/gemini/"
            },
            {
              "title": "Gemma open models",
              "url": "https://ai.google.dev/gemma"
            },
            {
              "title": "Google DeepMind: Imagen and Veo",
              "url": "https://deepmind.google/models/veo/"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A design team wants to type a short description and receive several original product images. Which kind of model is MOST directly built for this?",
      "options": [
        "A clustering model",
        "A supervised classification model",
        "A diffusion-based image generation model",
        "A rules engine"
      ],
      "answer": [
        2
      ],
      "explanation": "Diffusion models generate images by turning noise into a picture that matches the prompt, so they fit text-to-image work. A classification model only labels existing images, clustering only groups data, and a rules engine cannot create new images."
    },
    {
      "id": "d1-q2",
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A telecom company has five years of customer records, each marked 'left' or 'stayed'. It wants to predict which current customers are likely to leave. Which learning approach applies?",
      "options": [
        "Supervised learning",
        "Reinforcement learning",
        "Unsupervised learning",
        "Prompt tuning"
      ],
      "answer": [
        0
      ],
      "explanation": "The records carry labels (left/stayed), so the model learns from known answers: supervised learning. Unsupervised learning is for data without labels, reinforcement learning needs rewards from actions, and prompt tuning adapts a foundation model rather than describing how the model learns."
    },
    {
      "id": "d1-q3",
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "A legal team wants a model to answer questions about very long contracts in a single request, without splitting them up. Which model selection factor matters MOST?",
      "options": [
        "Image generation quality",
        "Support for reinforcement learning",
        "Availability of a mobile app",
        "Context window size"
      ],
      "answer": [
        3
      ],
      "explanation": "The context window limits how much input the model can consider at once, so long contracts in one request need a large context window. Image quality and mobile apps are unrelated, and reinforcement learning is a training method, not a selection factor for this need."
    },
    {
      "id": "d1-q4",
      "skill": "1.1.4",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO are examples of the 'summarize' and 'discover' uses of gen AI? (Choose two.)",
      "options": [
        "Producing a one-paragraph recap of a 40-minute sales call",
        "Calculating monthly payroll tax to the cent",
        "Letting employees ask questions in plain language across thousands of internal documents",
        "Replacing the database that stores orders",
        "Encrypting files at rest"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "A call recap is summarization, and natural-language search across documents is discovery. Payroll tax needs exact deterministic calculation, a database replacement is not a gen AI use, and encryption is a security control."
    },
    {
      "id": "d1-q5",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Which of the following is unstructured data?",
      "options": [
        "A table of daily sales by store",
        "Recorded customer service calls",
        "An inventory spreadsheet with fixed columns",
        "A list of account numbers and balances"
      ],
      "answer": [
        1
      ],
      "explanation": "Audio recordings have no fixed schema, so they are unstructured. The other three are rows and columns with a defined schema, which is structured data."
    },
    {
      "id": "d1-q6",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A retailer's AI assistant gives conflicting answers about return policies. Investigation shows three versions of the policy, with different wording, stored in different systems. Which data quality characteristic is MOST lacking?",
      "options": [
        "Labeling",
        "Format",
        "Cost",
        "Consistency"
      ],
      "answer": [
        3
      ],
      "explanation": "Different versions of the same fact in different places is a consistency problem, and it explains conflicting answers. Format is about whether tools can read the data; cost and labeling are not the cause here."
    },
    {
      "id": "d1-q7",
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A CIO says: 'We will use a managed service to choose between models, tune them, evaluate results and govern access.' Which layer of the gen AI landscape is this?",
      "options": [
        "Infrastructure",
        "Applications",
        "Platforms",
        "Models"
      ],
      "answer": [
        2
      ],
      "explanation": "Choosing, tuning, evaluating and governing models is what the platform layer provides (for example Google Cloud's Agent Platform). Infrastructure is compute and hardware, models are the foundation models themselves, and applications are end-user products."
    },
    {
      "id": "d1-q8",
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A start-up wants an open model it can download, inspect and fine-tune on its own servers. Which Google model family fits?",
      "options": [
        "Veo",
        "Gemma",
        "Gemini",
        "Imagen"
      ],
      "answer": [
        1
      ],
      "explanation": "Gemma is Google's family of lightweight open models designed for self-hosting and fine-tuning. Gemini is offered as a managed service, Imagen generates images, and Veo generates video."
    },
    {
      "id": "d1-q9",
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A travel company wants to create short promotional video clips from text descriptions of destinations. Which Google model family is designed for this?",
      "options": [
        "Veo",
        "Imagen",
        "Gemma",
        "AutoML"
      ],
      "answer": [
        0
      ],
      "explanation": "Veo is Google's video generation model family. Imagen creates still images, Gemma is a family of open language models, and AutoML is a training tool, not a video model."
    },
    {
      "id": "d1-q10",
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A model was deployed six months ago and its accuracy is slowly falling as customer behaviour changes. In which ML lifecycle stage is this handled?",
      "options": [
        "Data ingestion",
        "Model training only",
        "Model management",
        "Data labeling"
      ],
      "answer": [
        2
      ],
      "explanation": "Monitoring for drift, versioning and triggering retraining are part of model management, the ongoing final stage. Retraining uses the training stage, but noticing and governing the decline belongs to management; ingestion and labeling are earlier steps."
    },
    {
      "id": "d1-q11",
      "skill": "1.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO statements about foundation models are correct? (Choose two.)",
      "options": [
        "They are trained on broad data and can be adapted to many tasks",
        "Each can only perform the single task it was trained for",
        "Multimodal foundation models can work with more than one type of data, such as text and images",
        "They never need grounding or human review",
        "They are the same thing as rule-based systems"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Foundation models are broadly trained and adaptable, and multimodal ones handle several data types. The single-task statement describes narrow models; all foundation models can still hallucinate and benefit from grounding and review; and they learn from data rather than following hand-written rules."
    },
    {
      "id": "d1-q12",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team wants to fine-tune a model to tag support tickets into 12 categories, but none of its historical tickets have categories attached. What is the main gap?",
      "options": [
        "The data is unlabeled",
        "The data is structured",
        "The context window is too large",
        "The data is too recent"
      ],
      "answer": [
        0
      ],
      "explanation": "Supervised tuning for classification needs labeled examples (tickets with the correct category). Without labels the team must label a sample first. Structured vs unstructured is not the issue, and context window size and recency do not block tuning."
    }
  ]
};
