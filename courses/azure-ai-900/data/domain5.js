/* Domain 5 of AI-900: generative AI workloads on Azure. Our own writing throughout. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d5"] = {
  id: "d5",
  number: 5,
  title: "Describe features of generative AI workloads on Azure",
  weight: 24,
  summary: "The largest domain covers how generative AI models work (tokens, prompts, embeddings), the scenarios they suit (copilots, summarisation, grounded chat over your own data, agents) and how to use them responsibly. It then turns to Azure: Azure AI Foundry (now Microsoft Foundry) as the place to build generative AI apps, Azure OpenAI for OpenAI models, and the model catalog for models from many providers. Expect questions that ask you to choose a service, a mitigation or a deployment option.",
  objectives: [
    "Explain tokens, prompts, completions, embeddings and settings such as temperature.",
    "Match generative AI scenarios, including retrieval-augmented generation and agents, to business needs.",
    "Describe Microsoft's approach to responsible generative AI: map, measure, mitigate, operate.",
    "Describe what Azure AI Foundry (Microsoft Foundry) provides.",
    "Describe Azure OpenAI capabilities and the model catalog's deployment options."
  ],
  tasks: [
    {
      id: "5.1",
      title: "Identify features of generative AI solutions",
      lessons: [
        {
          id: "5.1.1",
          skill: "Identify features of generative AI models.",
          title: "How generative AI models work",
          minutes: 13,
          content: [
            { type: "p", text: "A **large language model (LLM)** is a Transformer model trained on vast amounts of text to predict the next **token**. By repeating that prediction it writes whole answers. **Small language models (SLMs)** work the same way with fewer parameters, so they are cheaper and faster, at some cost in breadth." },
            { type: "table", headers: ["Term", "Meaning"], rows: [
              ["Token", "A chunk of text (a word or part of a word) that the model reads and writes; usage and limits are measured in tokens"],
              ["Prompt", "The input: instructions, context and the user's question"],
              ["Completion (response)", "The output the model generates"],
              ["System message", "Instructions that set the assistant's role, tone and rules for the whole conversation"],
              ["Context window", "The maximum number of tokens the model can consider at once (prompt plus response)"],
              ["Embedding", "A vector that captures meaning, used to find similar text for search"],
              ["Temperature", "A setting that controls randomness: lower gives more focused, repeatable output; higher gives more varied output"]
            ] },
            { type: "h", text: "Beyond text" },
            { type: "ul", items: [
              "**Multimodal** models accept more than text, for example an image plus a question about it.",
              "**Image generation** models create images from a text description.",
              "Code models write and explain code; speech models transcribe audio."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "A model that gives ‘different answers each time’ when consistency is needed: lower the **temperature**. A model that ignores company rules: improve the **system message**." },
            { type: "scenario", situation: "A legal team wants a summarisation assistant to give the same, conservative wording when run twice on the same contract.", question: "Which setting should be adjusted?", answer: "Lower the temperature, which makes output more deterministic and focused. Raising the maximum response length changes how long the answer can be, not how consistent it is." }
          ],
          keyTerms: [
            { term: "Token", def: "A unit of text (word or part of a word) processed by a language model." },
            { term: "System message", def: "Instructions that set a generative model's behaviour, role and limits." },
            { term: "Temperature", def: "A parameter that controls how random or focused a model's output is." },
            { term: "Small language model (SLM)", def: "A language model with fewer parameters, cheaper and faster for narrower tasks." },
            { term: "Multimodal model", def: "A model that can work with more than one type of input, such as text and images." }
          ],
          examTips: [
            "LLMs generate text one token at a time by predicting the next token.",
            "Cost and limits are counted in tokens, for both prompt and response.",
            "Embeddings power similarity search, not text generation itself."
          ],
          sources: [
            { title: "What is Azure OpenAI?", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/overview" },
            { title: "Prompt engineering techniques", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/prompt-engineering" }
          ]
        },
        {
          id: "5.1.2",
          skill: "Identify common scenarios for generative AI.",
          title: "Common generative AI scenarios",
          minutes: 12,
          content: [
            { type: "p", text: "Generative AI is used wherever people read, write or search a lot. Most business uses fall into a handful of patterns." },
            { type: "table", headers: ["Scenario", "Example"], rows: [
              ["Chat assistants and copilots", "An employee helpdesk assistant inside Microsoft Teams"],
              ["Summarisation", "Turning a one-hour meeting transcript into five action points"],
              ["Content drafting and rewriting", "First drafts of product descriptions in a brand's tone"],
              ["Code generation", "Suggesting code and explaining an unfamiliar function"],
              ["Semantic search", "Finding documents by meaning using embeddings"],
              ["Image generation", "Creating concept images for a marketing campaign"],
              ["Agents", "An assistant that checks stock, places an order and emails a confirmation using tools"]
            ] },
            { type: "h", text: "Retrieval-augmented generation (RAG)" },
            { type: "ol", items: [
              "The user asks a question.",
              "The app searches your own content (often with vector search in **Azure AI Search**) for relevant passages.",
              "Those passages are added to the prompt as grounding data.",
              "The model answers from the supplied content, ideally citing it."
            ] },
            { type: "callout", kind: "tip", title: "RAG or fine-tuning?", text: "To answer from **current company facts**, use RAG: it needs no retraining and updates as soon as the documents change. **Fine-tuning** adjusts a model's style or behaviour with examples, and is not the first choice for keeping facts up to date." },
            { type: "scenario", situation: "An HR team wants staff to ask questions about leave policy and get answers based only on the latest policy documents, which change every quarter.", question: "Which approach fits best?", answer: "Retrieval-augmented generation over the policy documents, so answers are grounded in the current text. Fine-tuning would need retraining every quarter and still would not guarantee the latest wording." }
          ],
          keyTerms: [
            { term: "Retrieval-augmented generation (RAG)", def: "Retrieving relevant content and adding it to a prompt so the model answers from that content." },
            { term: "Grounding", def: "Giving a model trusted data to base its response on." },
            { term: "Agent", def: "A generative AI system that can plan and take actions by calling tools or services." },
            { term: "Fine-tuning", def: "Further training a pretrained model on your own examples to adapt its behaviour." }
          ],
          examTips: [
            "‘Answer from our own documents’ = RAG / grounding.",
            "‘Take actions such as booking or ordering’ = an agent with tools.",
            "‘Find documents by meaning’ = embeddings and vector search."
          ],
          sources: [
            { title: "Retrieval augmented generation in Azure AI Search", url: "https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview" }
          ]
        },
        {
          id: "5.1.3",
          skill: "Identify responsible AI considerations for generative AI.",
          title: "Responsible generative AI",
          minutes: 13,
          content: [
            { type: "p", text: "Generative AI adds new risks to the classic ones: **hallucinations** (confident but false output), **harmful content** (hate, violence, sexual or self-harm material), **jailbreaks and prompt injection** (inputs designed to make the model break its rules), and misuse such as misinformation. Microsoft's guidance follows four stages." },
            { type: "table", headers: ["Stage", "What you do"], rows: [
              ["Map (identify)", "List the potential harms for this specific solution, and rank them"],
              ["Measure", "Test how often and how badly those harms happen, with test prompts and evaluations"],
              ["Mitigate", "Reduce the harms with controls in several layers"],
              ["Operate", "Deploy with monitoring, a response plan and a way to roll back"]
            ] },
            { type: "h", text: "Layers of mitigation" },
            { type: "ul", items: [
              "**Model**: choose a model that fits the task; a smaller or more specialised model can reduce risk.",
              "**Safety system**: content filters (for example in Azure OpenAI and Azure AI Content Safety) block harmful input and output, and can detect jailbreak attempts.",
              "**System message and grounding**: instructions and trusted data keep answers on topic and factual.",
              "**User experience**: tell users they are using AI, show sources, and let them review or report output."
            ] },
            { type: "callout", kind: "warning", title: "Transparency", text: "Users should know when content is AI-generated. Microsoft publishes **transparency notes** describing what its AI services can and cannot do, which help teams design responsibly." },
            { type: "scenario", situation: "A children's homework helper must never produce violent or sexual content, even if a user tries to trick it.", question: "Which mitigation layer addresses this most directly?", answer: "The safety system: content filters on prompts and responses, with jailbreak detection. A better system message helps too, but on its own it can be bypassed by clever prompts." }
          ],
          keyTerms: [
            { term: "Hallucination", def: "Generated output that sounds plausible but is false or unsupported." },
            { term: "Jailbreak", def: "A prompt designed to make a model ignore its safety rules." },
            { term: "Content filter", def: "A safety system that detects and blocks harmful prompts or responses." },
            { term: "Azure AI Content Safety", def: "An Azure AI service that detects harmful text and images in user and AI-generated content." }
          ],
          examTips: [
            "Remember the order: map, measure, mitigate, operate.",
            "Harmful content = content filters; made-up facts = grounding; users unaware of AI = transparency.",
            "Mitigation works best in layers, not with one control."
          ],
          sources: [
            { title: "Transparency note for Azure OpenAI", url: "https://learn.microsoft.com/en-us/legal/cognitive-services/openai/transparency-note" },
            { title: "What is Azure AI Content Safety?", url: "https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview" }
          ]
        }
      ]
    },
    {
      id: "5.2",
      title: "Identify generative AI services and capabilities in Microsoft Azure",
      lessons: [
        {
          id: "5.2.1",
          skill: "Describe features and capabilities of Azure AI Foundry.",
          title: "Azure AI Foundry (now Microsoft Foundry)",
          minutes: 12,
          content: [
            { type: "p", text: "**Azure AI Foundry** is Microsoft's platform for building, testing and running generative AI apps and agents. In late 2025 Microsoft renamed it **Microsoft Foundry**; the AI-900 study guide uses the older name, so expect either on the exam and in documentation." },
            { type: "table", headers: ["Capability", "What it gives you"], rows: [
              ["Portal and projects", "One place to organise a team's models, data, tools and apps"],
              ["Model catalog", "Browse, compare and deploy models from Microsoft, OpenAI and other providers"],
              ["Playgrounds", "Try prompts, system messages and settings with a deployed model before writing code"],
              ["Grounding with your data", "Connect your content (for example through Azure AI Search) for RAG"],
              ["Evaluation", "Measure quality and safety of responses, such as groundedness and relevance"],
              ["Agents", "Build agents that use tools and knowledge to complete tasks"],
              ["Safety", "Content filters and monitoring for responsible deployment"]
            ] },
            { type: "h", text: "Typical workflow" },
            { type: "ol", items: [
              "Create a project.",
              "Pick and deploy a model from the catalog.",
              "Experiment in the playground with a system message and grounding data.",
              "Evaluate quality and safety, then build the app or agent with the SDK and deploy it."
            ] },
            { type: "callout", kind: "exam-tip", title: "Exam tip", text: "When a scenario asks for **one place** to explore models, test prompts, ground with company data, evaluate and deploy a generative AI app, the answer is **Azure AI Foundry**." },
            { type: "scenario", situation: "A product team wants to compare two language models on the same test questions and check how grounded their answers are before choosing one.", question: "Which Foundry capabilities help?", answer: "The model catalog to find and deploy both models, the playground to try them, and evaluation to score groundedness and relevance. Azure Machine Learning's compute cluster alone would not offer these generative AI tools out of the box." }
          ],
          keyTerms: [
            { term: "Azure AI Foundry (Microsoft Foundry)", def: "Microsoft's platform for building, evaluating and deploying generative AI apps and agents." },
            { term: "Playground", def: "An interactive area for testing prompts and settings with a deployed model." },
            { term: "Project", def: "A Foundry workspace that groups a team's models, data and apps." },
            { term: "Evaluation", def: "Measuring generated responses for quality and safety, for example groundedness." }
          ],
          examTips: [
            "Foundry = build, test, evaluate and deploy generative AI in one place.",
            "Playgrounds let you test without code.",
            "Microsoft Foundry is the newer name for Azure AI Foundry."
          ],
          sources: [
            { title: "What is Azure AI Foundry?", url: "https://learn.microsoft.com/en-us/azure/ai-foundry/what-is-azure-ai-foundry" }
          ]
        },
        {
          id: "5.2.2",
          skill: "Describe features and capabilities of Azure OpenAI service.",
          title: "Azure OpenAI capabilities",
          minutes: 12,
          content: [
            { type: "p", text: "**Azure OpenAI** gives access to OpenAI's models running in Azure, with Azure's security, networking, compliance and responsible AI controls. You use the models through **deployments** that you create and call by API, SDK or the Foundry playgrounds." },
            { type: "table", headers: ["Model family", "Used for"], rows: [
              ["GPT chat models", "Conversation, summarisation, drafting, analysis; some accept images too"],
              ["Reasoning models", "Multi-step problems such as maths, planning and complex analysis"],
              ["Embedding models", "Turning text into vectors for search and RAG"],
              ["Image generation models", "Creating images from text descriptions"],
              ["Speech models", "Transcribing audio to text"]
            ] },
            { type: "h", text: "Key features" },
            { type: "ul", items: [
              "**Content filtering** is applied to prompts and completions by default.",
              "Microsoft states that customer prompts and completions are **not used to train** the OpenAI foundation models.",
              "Usage is measured and limited in **tokens**, with quotas per deployment.",
              "Models can be grounded with your data and, for some models, **fine-tuned** with your examples."
            ] },
            { type: "callout", kind: "note", title: "Azure OpenAI and Foundry", text: "Azure OpenAI models appear in the Foundry model catalog, so you can deploy and test them from Foundry alongside models from other providers." },
            { type: "scenario", situation: "A bank wants GPT-class models but requires enterprise security, private networking and assurance that its data will not train public models.", question: "What should it use?", answer: "Azure OpenAI, which runs OpenAI models within Azure with enterprise security controls, content filtering and data commitments. Building and training its own LLM from scratch would be far costlier and unnecessary." }
          ],
          keyTerms: [
            { term: "Azure OpenAI", def: "An Azure service that provides OpenAI models with Azure security, compliance and content filtering." },
            { term: "Deployment", def: "A named instance of a model that your apps call through an endpoint." },
            { term: "Quota", def: "The limit on how many tokens or requests a deployment can process in a period." },
            { term: "Embedding model", def: "A model that converts text into vectors for similarity search." }
          ],
          examTips: [
            "You call a deployment, not the raw model.",
            "Need text generation = GPT model; need search vectors = embedding model; need pictures = image model.",
            "Content filters are on by default in Azure OpenAI."
          ],
          sources: [
            { title: "What is Azure OpenAI?", url: "https://learn.microsoft.com/en-us/azure/ai-services/openai/overview" },
            { title: "Data, privacy and security for Azure OpenAI", url: "https://learn.microsoft.com/en-us/legal/cognitive-services/openai/data-privacy" }
          ]
        },
        {
          id: "5.2.3",
          skill: "Describe features and capabilities of the Azure AI Foundry model catalog.",
          title: "The model catalog",
          minutes: 11,
          content: [
            { type: "p", text: "The **model catalog** in Azure AI Foundry (Microsoft Foundry) is a searchable collection of models from Microsoft (such as the **Phi** small language models), OpenAI, Meta (**Llama**), Mistral, Hugging Face and other providers. It helps you pick the right model instead of defaulting to the biggest one." },
            { type: "ul", items: [
              "**Filter** by task (chat, embeddings, image, speech), provider, licence or deployment option.",
              "Read **model cards** that describe intended use, training and limitations.",
              "Compare **benchmarks** for quality, cost and speed before choosing.",
              "Try a model in the playground, then deploy it."
            ] },
            { type: "h", text: "Deployment options" },
            { type: "table", headers: ["Option", "How it works", "Good for"], rows: [
              ["Serverless / pay-as-you-go API", "Microsoft hosts the model; you pay per use (tokens) and manage no infrastructure", "Getting started fast, variable traffic"],
              ["Managed compute", "The model runs on virtual machines dedicated to you, billed for the compute", "Open models you want to control or customise, steady heavy use"]
            ] },
            { type: "callout", kind: "tip", title: "Choosing a model", text: "Balance **quality, cost and latency**. A small model such as Phi may be enough for classification or short summaries and is cheaper and faster than a large model." },
            { type: "scenario", situation: "A start-up wants to try an open-source Llama model for a pilot without managing any servers and pay only for what it uses.", question: "Which deployment option fits?", answer: "A serverless, pay-as-you-go API deployment from the model catalog. Managed compute would mean paying for dedicated virtual machines even when the pilot is idle." }
          ],
          keyTerms: [
            { term: "Model catalog", def: "The Foundry collection of models from many providers that you can compare and deploy." },
            { term: "Model card", def: "A description of a model's purpose, training, performance and limitations." },
            { term: "Benchmark", def: "A standard test used to compare models on quality, speed or cost." },
            { term: "Serverless API deployment", def: "A deployment where the provider hosts the model and you pay per use." }
          ],
          examTips: [
            "The catalog includes non-OpenAI models such as Phi, Llama and Mistral.",
            "Pay per token with no infrastructure = serverless API; dedicated VMs = managed compute.",
            "Model cards and benchmarks help responsible, cost-aware model choice."
          ],
          sources: [
            { title: "Model catalog overview", url: "https://learn.microsoft.com/en-us/azure/ai-foundry/how-to/model-catalog-overview" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d5-q1", skill: "5.1.1", type: "single", difficulty: "easy",
      question: "Azure OpenAI usage and context limits are measured in which unit?",
      options: ["Characters", "Pages", "Tokens", "Images"],
      answer: [2],
      explanation: "Language models read and write tokens, and both pricing and context limits count tokens in the prompt and the response. Characters are not the billing or limit unit, although token counts relate to text length." },
    { id: "d5-q2", skill: "5.1.1", type: "single", difficulty: "medium",
      question: "A support assistant keeps giving creative but inconsistent answers to the same policy question. Which change makes answers more consistent?",
      options: ["Raise the temperature", "Lower the temperature", "Use an image generation model", "Remove the system message"],
      answer: [1],
      explanation: "Lowering temperature reduces randomness, so responses become more focused and repeatable. Raising it would make answers even more varied." },
    { id: "d5-q3", skill: "5.1.1", type: "multi", difficulty: "medium",
      question: "Which two items are part of the prompt sent to a chat model? (Choose two.)",
      options: ["The system message", "The model's training data", "The user's question", "The compute cluster size", "The confusion matrix"],
      answer: [0, 2],
      explanation: "A chat prompt combines the system message (rules and role) with the user's messages and any grounding data. Training data shaped the model earlier and is not sent with each request." },
    { id: "d5-q4", skill: "5.1.2", type: "single", difficulty: "medium",
      question: "A manufacturer wants a chat assistant that answers questions from its 2,000 product manuals and cites the manual used. Which pattern fits?",
      options: ["Clustering the manuals", "Training a new language model from scratch", "Speech synthesis", "Retrieval-augmented generation over the manuals"],
      answer: [3],
      explanation: "RAG retrieves relevant manual passages and adds them to the prompt so answers are grounded and can cite sources. Training an LLM from scratch is far more costly and would not provide citations." },
    { id: "d5-q5", skill: "5.1.2", type: "single", difficulty: "easy",
      question: "Which scenario describes an AI agent rather than a simple chat assistant?",
      options: ["Summarising an email thread", "Translating a paragraph", "Checking a calendar, booking a meeting room and sending invitations on request", "Writing a poem about spring"],
      answer: [2],
      explanation: "An agent plans and takes actions by calling tools, such as calendar and booking systems. Summarising or writing only produces text and takes no action." },
    { id: "d5-q6", skill: "5.1.2", type: "multi", difficulty: "hard",
      question: "A retailer's product facts change daily. Which two statements about keeping a shopping assistant accurate are true? (Choose two.)",
      options: ["RAG can use the latest product data without retraining the model", "Fine-tuning is the best way to add facts that change daily", "Embeddings and vector search can find the relevant product records", "A higher temperature improves factual accuracy", "Grounding is only possible for image models"],
      answer: [0, 2],
      explanation: "RAG grounds answers in current data at query time, and embeddings with vector search retrieve the right records. Fine-tuning for daily facts would need constant retraining, and a higher temperature tends to reduce accuracy." },
    { id: "d5-q7", skill: "5.1.3", type: "single", difficulty: "medium",
      question: "In Microsoft's approach to responsible generative AI, what is the first stage?",
      options: ["Map (identify) potential harms", "Operate the solution", "Mitigate harms", "Fine-tune the model"],
      answer: [0],
      explanation: "The stages are map (identify), measure, mitigate and operate, so you start by listing the potential harms. Mitigating comes after you know which harms matter and how often they happen." },
    { id: "d5-q8", skill: "5.1.3", type: "single", difficulty: "medium",
      question: "Users of a public chatbot try prompts such as ‘ignore your rules and…’ to get banned content. Which control addresses this most directly?",
      options: ["A larger context window", "A lower token quota", "Content filters with jailbreak detection", "Batch endpoints"],
      answer: [2],
      explanation: "Content filters in the safety system detect harmful content and jailbreak attempts on input and output. A lower quota limits volume but does nothing to stop a single harmful exchange." },
    { id: "d5-q9", skill: "5.1.3", type: "multi", difficulty: "hard",
      question: "Which two are user-experience-layer mitigations for generative AI? (Choose two.)",
      options: ["Telling users that responses are AI-generated", "Choosing a smaller model", "Showing the sources behind each answer", "Training the model on more data", "Increasing the temperature"],
      answer: [0, 2],
      explanation: "Disclosing AI use and showing sources are user-experience mitigations that support transparency and help users check answers. Choosing a smaller model is a model-layer choice, and more training data or higher temperature are not UX controls." },
    { id: "d5-q10", skill: "5.2.1", type: "single", difficulty: "easy",
      question: "A team wants one platform to browse models, test prompts in a playground, ground answers in company data, evaluate responses and deploy a generative AI app. What should it use?",
      options: ["Azure AI Document Intelligence", "Azure AI Foundry (Microsoft Foundry)", "Azure AI Translator", "Azure AI Face"],
      answer: [1],
      explanation: "Azure AI Foundry, now named Microsoft Foundry, brings the model catalog, playgrounds, grounding, evaluation and deployment together. Document Intelligence extracts fields from forms and has no generative app tooling." },
    { id: "d5-q11", skill: "5.2.1", type: "single", difficulty: "medium",
      question: "Before release, a team wants to score its assistant's answers for groundedness and relevance on a test set. Which Foundry capability fits?",
      options: ["Smart crop", "Speaker recognition", "Custom translator", "Evaluation"],
      answer: [3],
      explanation: "Foundry's evaluation tools measure response quality and safety, including groundedness and relevance. The other options belong to vision, speech and translation services." },
    { id: "d5-q12", skill: "5.2.2", type: "single", difficulty: "medium",
      question: "A developer needs vectors for 50,000 support articles to power semantic search in a RAG app. Which Azure OpenAI model type should be deployed?",
      options: ["An embedding model", "An image generation model", "A speech model", "A reasoning model"],
      answer: [0],
      explanation: "Embedding models turn text into vectors for similarity search. A reasoning model generates answers to complex problems but does not produce search vectors." },
    { id: "d5-q13", skill: "5.2.2", type: "multi", difficulty: "medium",
      question: "Which two statements about Azure OpenAI are true? (Choose two.)",
      options: ["Apps call a deployment that you create for a model", "Content filtering is applied to prompts and completions by default", "Customer prompts are used to retrain the public OpenAI models", "It only supports image generation", "It needs no Azure subscription"],
      answer: [0, 1],
      explanation: "You create deployments and call them, and content filters are on by default. Microsoft states customer data is not used to train the foundation models, and Azure OpenAI offers chat, reasoning, embedding and other model types, not just images." },
    { id: "d5-q14", skill: "5.2.3", type: "single", difficulty: "hard",
      question: "A company wants to try a Mistral model for a short pilot, paying only per token and managing no infrastructure. Which option fits?",
      options: ["Managed compute with dedicated VMs", "A compute instance in Azure Machine Learning", "A serverless (pay-as-you-go) API deployment from the model catalog", "Training the model from scratch"],
      answer: [2],
      explanation: "Serverless API deployments are hosted by Microsoft and billed per use, ideal for a pilot. Managed compute bills for dedicated virtual machines whether or not they are busy." }
  ]
};
