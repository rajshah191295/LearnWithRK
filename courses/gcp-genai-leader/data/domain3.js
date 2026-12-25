/* Domain 3: Techniques to improve gen AI model output (~20%). Our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Techniques to improve gen AI model output",
  "weight": 20,
  "summary": "Section 3 is about making foundation models trustworthy and useful: knowing their limits (data dependency, knowledge cutoff, bias, hallucinations, edge cases), choosing the right fix (prompt engineering, grounding, RAG, fine-tuning, human in the loop), monitoring models over time, using prompting techniques from zero-shot to ReAct, grounding with first-party, third-party and world data, and setting sampling parameters such as temperature and top-p. The exam rewards picking the lightest technique that solves the stated problem.",
  "objectives": [
    "Name common foundation model limitations and match each to a remedy.",
    "Recognise practices for continuous monitoring and evaluation: KPIs, versioning, drift monitoring, model upgrades and patches.",
    "Use zero-shot, one-shot, few-shot, role prompting and prompt chaining appropriately.",
    "Explain when chain-of-thought and ReAct prompting help.",
    "Explain grounding with first-party, third-party and world data, and how RAG changes output.",
    "Choose between prebuilt RAG with Agent Search, RAG APIs and grounding with Google Search.",
    "Set temperature, top-p, output length, token limits and safety settings for a goal."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "Describe how to proactively overcome foundation model limitations.",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Identify foundation model limitations (data dependency, knowledge cutoff, bias, fairness, hallucinations, edge cases) and the recommended practices to address them (grounding, RAG, prompt engineering, fine-tuning, human in the loop).",
          "title": "Model Limitations and How to Address Them",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Foundation models are powerful but imperfect. A leader must anticipate their limits and plan the fix **before** launch, not after a public mistake."
            },
            {
              "type": "table",
              "headers": [
                "Limitation",
                "What it looks like",
                "Typical remedy"
              ],
              "rows": [
                [
                  "Data dependency",
                  "Output only as good as training data",
                  "Ground on quality company data; improve data"
                ],
                [
                  "Knowledge cutoff",
                  "Doesn't know events after training",
                  "Grounding with Google Search or RAG on fresh data"
                ],
                [
                  "Bias and fairness",
                  "Unequal or stereotyped outputs",
                  "Diverse evaluation data, testing, safety filters, human review"
                ],
                [
                  "Hallucinations",
                  "Confident but false statements",
                  "Grounding/RAG, citations, lower temperature, human review"
                ],
                [
                  "Edge cases",
                  "Fails on rare or unusual inputs",
                  "Testing with edge cases, fallback rules, human in the loop"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Choosing the remedy: lightest first"
            },
            {
              "type": "ol",
              "items": [
                "**Prompt engineering**: clearer instructions, examples, format. Cheapest, try first.",
                "**Grounding / RAG**: connect the model to trusted, current sources when it lacks facts.",
                "**Fine-tuning**: adapt the model with labeled examples when you need a consistent style, format or specialised behaviour that prompts cannot achieve. Costs more and needs good data.",
                "**Human in the loop (HITL)**: people review or approve outputs where errors are costly (medical, legal, financial)."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Missing or outdated facts → grounding/RAG, not fine-tuning. Wrong tone or format consistently → better prompts first, fine-tuning if that fails. High-stakes decisions → add human in the loop."
            },
            {
              "type": "scenario",
              "situation": "A pharmaceutical company's internal assistant sometimes invents study results when asked about recent trials.",
              "question": "Which two measures should the leader insist on?",
              "answer": "Ground the assistant on the company's approved trial documents (RAG with citations) so answers come from real sources, and keep a human expert review step for anything used in decisions or external communication."
            }
          ],
          "keyTerms": [
            {
              "term": "Hallucination",
              "def": "A confident model output that is false or not supported by sources."
            },
            {
              "term": "Knowledge cutoff",
              "def": "The date after which a model has no training knowledge."
            },
            {
              "term": "Fine-tuning",
              "def": "Further training a pre-trained model on task-specific examples to change its behaviour."
            },
            {
              "term": "Human in the loop (HITL)",
              "def": "Including human review or approval in an AI workflow."
            },
            {
              "term": "Edge case",
              "def": "A rare or unusual input that the model handles poorly."
            }
          ],
          "examTips": [
            "Fine-tuning teaches style and behaviour; RAG supplies facts."
          ],
          "sources": [
            {
              "title": "Google Cloud: What are AI hallucinations?",
              "url": "https://cloud.google.com/discover/what-is-ai-hallucination"
            },
            {
              "title": "Google Cloud: Tune models overview",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models"
            }
          ]
        },
        {
          "id": "3.1.2",
          "skill": "Recognize practices for continuous monitoring and evaluation of gen AI models (model upgrades, KPIs, security patches, versioning, performance tracking, drift monitoring, Feature Store).",
          "title": "Monitoring and Evaluating Gen AI in Production",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "Launch is the start, not the end. Models, data and user behaviour change, so gen AI solutions need **continuous monitoring and evaluation** like any critical system."
            },
            {
              "type": "ul",
              "items": [
                "**KPIs**: define business and quality measures up front (accuracy, groundedness, user satisfaction, resolution rate, cost per interaction, latency).",
                "**Performance tracking**: watch those KPIs over time with dashboards and alerts.",
                "**Drift monitoring**: detect when input data or outputs shift away from what the model was built for.",
                "**Versioning**: record which model version, prompt and settings produced each result so you can compare and roll back.",
                "**Model upgrades**: managed models get new versions; test new versions against your evaluation set before switching, and plan for older versions being retired.",
                "**Security patches and updates**: keep the surrounding software and infrastructure current.",
                "**Feature Store**: a managed place to store, share and serve consistent ML features for training and serving (Agent Platform Feature Store)."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Signal",
                "Likely action"
              ],
              "rows": [
                [
                  "Quality falls slowly as customer behaviour changes",
                  "Investigate drift; refresh grounding data or retrain/tune"
                ],
                [
                  "Provider announces a new model version",
                  "Run evaluations on the new version, then switch with versioned rollback"
                ],
                [
                  "Cost per interaction rises",
                  "Review prompt length, model size and caching"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "No evaluation set, no safe upgrade",
              "text": "Keep a fixed set of test prompts with expected answers. Without it, you cannot tell whether a model change made things better or worse."
            },
            {
              "type": "scenario",
              "situation": "Six months after launch, a customer chatbot's satisfaction score drops after the business launches new products.",
              "question": "What is the likely cause and response?",
              "answer": "Data drift: customers ask about products the grounding data or tuning does not cover. Update the knowledge sources (and evaluation set), monitor the KPI, and add drift alerts so it is caught earlier next time."
            }
          ],
          "keyTerms": [
            {
              "term": "Drift",
              "def": "A change in data or behaviour over time that reduces model performance."
            },
            {
              "term": "KPI",
              "def": "Key performance indicator: a measurable value showing whether a goal is met."
            },
            {
              "term": "Versioning",
              "def": "Tracking versions of models, prompts and settings so results are reproducible and reversible."
            },
            {
              "term": "Feature Store",
              "def": "A managed repository for storing and serving ML features consistently."
            }
          ],
          "examTips": [
            "Evaluate before you upgrade; monitor after you launch."
          ],
          "sources": [
            {
              "title": "Google Cloud: Feature Store overview",
              "url": "https://cloud.google.com/vertex-ai/docs/featurestore/latest/overview"
            },
            {
              "title": "Google Cloud: Model versions and lifecycle",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versions"
            }
          ]
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Describe prompt engineering techniques and how they drive better results.",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Define prompt engineering and use zero-shot, one-shot, few-shot, role prompting and prompt chaining.",
          "title": "Prompting Techniques: Zero-shot to Prompt Chaining",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "**Prompt engineering** is designing the input to get a better output. It is the cheapest and fastest way to improve results, so it is always the first lever."
            },
            {
              "type": "table",
              "headers": [
                "Technique",
                "How",
                "Use when"
              ],
              "rows": [
                [
                  "Zero-shot",
                  "Ask directly, no examples",
                  "Simple, common tasks"
                ],
                [
                  "One-shot",
                  "Give one example of input and desired output",
                  "You need a specific format"
                ],
                [
                  "Few-shot",
                  "Give several examples",
                  "The pattern is subtle or needs consistency"
                ],
                [
                  "Role prompting",
                  "Tell the model who to act as ('You are a senior tax advisor…')",
                  "Tone, expertise level and perspective matter"
                ],
                [
                  "Prompt chaining",
                  "Split a big task into steps; each output feeds the next prompt",
                  "Complex tasks: research → outline → draft → review"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Elements of a good prompt"
            },
            {
              "type": "ul",
              "items": [
                "Clear task and goal.",
                "Context the model needs (audience, background).",
                "Constraints: length, style, what to avoid.",
                "Output format: bullet list, table, JSON.",
                "Examples when format or style matters."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If outputs have the wrong format, add examples (one-/few-shot). If tone is off, role prompting. If a long task gets muddled, prompt chaining."
            },
            {
              "type": "scenario",
              "situation": "A team asks a model to classify customer reviews as positive, neutral or negative, but it keeps returning long explanations instead of a single label.",
              "question": "Which prompting change helps most?",
              "answer": "Few-shot prompting with a clear output instruction: show several reviews each followed by only the label, and state 'Answer with one word: positive, neutral or negative.'"
            }
          ],
          "keyTerms": [
            {
              "term": "Prompt engineering",
              "def": "Designing and refining prompts to get better model outputs."
            },
            {
              "term": "Zero-shot prompting",
              "def": "Asking the model to do a task without examples."
            },
            {
              "term": "Few-shot prompting",
              "def": "Including several examples in the prompt to show the desired pattern."
            },
            {
              "term": "Role prompting",
              "def": "Assigning the model a persona or role to shape its responses."
            },
            {
              "term": "Prompt chaining",
              "def": "Breaking a task into a sequence of prompts where each uses the previous output."
            }
          ],
          "examTips": [
            "Count the examples: none = zero-shot, one = one-shot, several = few-shot."
          ],
          "sources": [
            {
              "title": "Google Cloud: Introduction to prompting",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/learn/prompts/introduction-prompt-design"
            },
            {
              "title": "Google Cloud: What is prompt engineering?",
              "url": "https://cloud.google.com/discover/what-is-prompt-engineering"
            }
          ]
        },
        {
          "id": "3.2.2",
          "skill": "Identify advanced prompting techniques (chain-of-thought, ReAct) and when to use them.",
          "title": "Chain-of-Thought and ReAct",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "Some tasks need the model to reason through several steps or to act in the world. Two advanced techniques help."
            },
            {
              "type": "table",
              "headers": [
                "Technique",
                "Idea",
                "Best for"
              ],
              "rows": [
                [
                  "Chain-of-thought (CoT)",
                  "Ask the model to work through intermediate reasoning steps before the final answer",
                  "Multi-step logic, math word problems, policy decisions with several conditions"
                ],
                [
                  "ReAct (Reason + Act)",
                  "The model alternates thinking ('I need the order status'), acting (calling a tool) and observing the result, then repeats",
                  "Agents that must look up information or use tools to finish a task"
                ]
              ]
            },
            {
              "type": "p",
              "text": "Chain-of-thought improves accuracy on reasoning tasks because errors are less likely when steps are made explicit. ReAct is the pattern behind many agents: it grounds reasoning in real tool results instead of guesses."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Reasoning only, no external info → chain-of-thought. Reasoning plus looking things up or taking actions → ReAct."
            },
            {
              "type": "scenario",
              "situation": "An airline wants an assistant that can check live flight status, look up a customer's booking and then propose rebooking options.",
              "question": "Which prompting pattern fits?",
              "answer": "ReAct: the assistant reasons about what it needs, calls the flight-status and booking tools, observes results, and continues until it can propose options. Chain-of-thought alone cannot fetch live data."
            }
          ],
          "keyTerms": [
            {
              "term": "Chain-of-thought prompting",
              "def": "Prompting the model to reason step by step before answering."
            },
            {
              "term": "ReAct prompting",
              "def": "A pattern where the model interleaves reasoning with tool actions and observations."
            }
          ],
          "examTips": [
            "ReAct is the agent pattern; CoT is the reasoning pattern."
          ],
          "sources": [
            {
              "title": "Google Cloud: Introduction to prompting",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/learn/prompts/introduction-prompt-design"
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
      "id": "3.3",
      "title": "Identify grounding techniques and their use cases.",
      "lessons": [
        {
          "id": "3.3.1",
          "skill": "Describe grounding with first-party, third-party and world data; how RAG affects output; and Google Cloud grounding offerings (prebuilt RAG with Agent Search, RAG APIs, grounding with Google Search).",
          "title": "Grounding and Retrieval-Augmented Generation",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "**Grounding** connects a model's answer to verifiable sources of information, so the output is based on facts rather than only on what the model memorised. **Retrieval-augmented generation (RAG)** is the most common way to ground: retrieve relevant passages first, then give them to the model with the question."
            },
            {
              "type": "ol",
              "items": [
                "User asks a question.",
                "The system searches a knowledge source for relevant passages.",
                "The passages are added to the prompt as context.",
                "The model answers using that context, ideally with citations."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Grounding source",
                "Meaning",
                "Example"
              ],
              "rows": [
                [
                  "First-party enterprise data",
                  "Your own organization's data",
                  "Policies, product docs, CRM records"
                ],
                [
                  "Third-party data",
                  "Data licensed or obtained from other providers",
                  "Market data feeds, partner catalogs"
                ],
                [
                  "World data",
                  "Public, general information",
                  "Current news and web pages via Google Search"
                ]
              ]
            },
            {
              "type": "h",
              "text": "Google Cloud grounding offerings"
            },
            {
              "type": "ul",
              "items": [
                "**Prebuilt RAG with Agent Search**: managed, quick to set up over your content.",
                "**RAG APIs**: building blocks for custom pipelines and more control.",
                "**Grounding with Google Search**: adds current public information with links to sources."
              ]
            },
            {
              "type": "p",
              "text": "Effects of RAG on output: more accurate and current answers, citations users can check, fewer hallucinations, and answers that respect what the knowledge base contains. It does not change the model's weights, so updating knowledge is as simple as updating the documents."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "'Must answer from our latest internal documents' → RAG on first-party data. 'Must reflect today's news' → grounding with Google Search. RAG is preferred over fine-tuning when facts change often."
            }
          ],
          "keyTerms": [
            {
              "term": "Grounding",
              "def": "Linking model outputs to verifiable sources of information."
            },
            {
              "term": "Retrieval-augmented generation (RAG)",
              "def": "Retrieving relevant information and adding it to the prompt so the model answers from it."
            },
            {
              "term": "Embedding",
              "def": "A numeric representation of content that captures meaning, used to find similar passages."
            },
            {
              "term": "Citation",
              "def": "A reference showing which source supports part of a generated answer."
            }
          ],
          "examTips": [
            "RAG = facts at answer time; fine-tuning = behaviour baked into the model."
          ],
          "sources": [
            {
              "title": "Google Cloud: Grounding overview",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/grounding/overview"
            },
            {
              "title": "Google Cloud: What is retrieval-augmented generation?",
              "url": "https://cloud.google.com/use-cases/retrieval-augmented-generation"
            }
          ]
        },
        {
          "id": "3.3.2",
          "skill": "Identify how sampling parameters and settings control model behaviour (token count, temperature, top-p, safety settings, output length).",
          "title": "Sampling Parameters: Temperature, Top-p and More",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "The same prompt can give very different outputs depending on a few **settings**. Leaders don't tune them by hand, but they must know which knob fixes which problem."
            },
            {
              "type": "table",
              "headers": [
                "Setting",
                "What it controls",
                "Low value",
                "High value"
              ],
              "rows": [
                [
                  "Temperature",
                  "Randomness of word choice",
                  "Focused, predictable, repeatable (facts, extraction)",
                  "Varied, creative (brainstorming, slogans)"
                ],
                [
                  "Top-p (nucleus sampling)",
                  "Picks from the smallest set of likely tokens whose probabilities add up to p",
                  "Safer, narrower choices",
                  "Wider, more diverse choices"
                ],
                [
                  "Max output tokens / output length",
                  "How long the response can be",
                  "Short answers, lower cost",
                  "Longer answers, higher cost"
                ],
                [
                  "Token count (input)",
                  "How much context is sent",
                  "Cheaper, faster",
                  "More context but more cost and latency"
                ],
                [
                  "Safety settings",
                  "Thresholds for blocking harmful categories of content",
                  "Block less",
                  "Block more"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Need consistent, factual answers → lower temperature. Need creative variety → higher temperature. Responses cut off → raise max output tokens. Harmful content risk → tighten safety settings."
            },
            {
              "type": "scenario",
              "situation": "A finance team uses a model to extract figures from reports, but the same document gives slightly different answers each run.",
              "question": "Which setting should change?",
              "answer": "Lower the temperature (towards 0) to make outputs more deterministic. For extraction, creativity is a defect."
            }
          ],
          "keyTerms": [
            {
              "term": "Temperature",
              "def": "A setting that controls randomness in a model's output."
            },
            {
              "term": "Top-p",
              "def": "Nucleus sampling: limiting choices to the most likely tokens whose total probability reaches p."
            },
            {
              "term": "Max output tokens",
              "def": "The limit on how long a generated response can be."
            },
            {
              "term": "Safety settings",
              "def": "Configurable thresholds that block content in harmful categories."
            }
          ],
          "examTips": [
            "Temperature and top-p both shape randomness; temperature is the one exams usually name."
          ],
          "sources": [
            {
              "title": "Google Cloud: Content generation parameters",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/content-generation-parameters"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q1",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A model gives wrong answers about a product launched last month because it was trained before the launch. Which limitation is this, and what is the best remedy?",
      "options": [
        "Bias; fine-tune on more diverse data",
        "Context window; use a smaller model",
        "Edge cases; raise the temperature",
        "Knowledge cutoff; ground the model on current product information"
      ],
      "answer": [
        3
      ],
      "explanation": "The model lacks knowledge after its training date, a knowledge cutoff. Grounding/RAG on current product data supplies the facts. Fine-tuning for bias doesn't add new facts efficiently, and temperature or model size don't fix missing knowledge."
    },
    {
      "id": "d3-q2",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A health insurer uses gen AI to draft claim denial letters. Errors could harm customers and create legal risk. Which practice is MOST important to add?",
      "options": [
        "Higher temperature",
        "A larger context window",
        "Human in the loop review before letters are sent",
        "Zero-shot prompting"
      ],
      "answer": [
        2
      ],
      "explanation": "High-stakes outputs need human review and approval. Higher temperature increases variability, a larger context window doesn't ensure correctness, and zero-shot prompting is just a prompting style."
    },
    {
      "id": "d3-q3",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A company needs every product description to follow a very specific brand style and structure. Careful prompts with examples still produce inconsistent results across thousands of products. What is the next logical step?",
      "options": [
        "Switch to grounding with Google Search",
        "Fine-tune the model with labeled examples of approved descriptions",
        "Increase top-p to the maximum",
        "Remove all examples from the prompt"
      ],
      "answer": [
        1
      ],
      "explanation": "When prompt engineering cannot deliver a consistent style or format, fine-tuning on approved examples is the recommended next step. Google Search grounding adds public facts, not brand style; higher top-p adds variety; removing examples makes it worse."
    },
    {
      "id": "d3-q4",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Google announces a newer version of the model your application uses. What should the team do FIRST?",
      "options": [
        "Run the new version against the team's evaluation set and compare KPIs",
        "Switch immediately in production",
        "Delete the old prompt versions",
        "Turn off monitoring during the change"
      ],
      "answer": [
        0
      ],
      "explanation": "Recommended practice is to evaluate a new version against a fixed evaluation set and KPIs, then switch with versioning so you can roll back. Switching blindly, deleting versions or disabling monitoring increase risk."
    },
    {
      "id": "d3-q5",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "What is drift monitoring for?",
      "options": [
        "Choosing the cheapest model",
        "Encrypting training data",
        "Detecting when data or model behaviour shifts over time and performance drops",
        "Generating images"
      ],
      "answer": [
        2
      ],
      "explanation": "Drift monitoring watches for changes in inputs or outputs that reduce performance so the team can retrain or update data. It is not encryption, model selection or image generation."
    },
    {
      "id": "d3-q6",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "A prompt includes three example customer emails, each followed by the ideal reply, and then a new email to answer. Which technique is this?",
      "options": [
        "Few-shot",
        "One-shot",
        "Zero-shot",
        "ReAct"
      ],
      "answer": [
        0
      ],
      "explanation": "Several examples make it few-shot prompting. Zero-shot has no examples, one-shot has exactly one, and ReAct interleaves reasoning with tool actions."
    },
    {
      "id": "d3-q7",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team's single prompt asks the model to research a topic, outline a report, write it and check it, and the results are muddled. What technique should they try?",
      "options": [
        "Reducing max output tokens",
        "Raising temperature",
        "Role prompting only",
        "Prompt chaining"
      ],
      "answer": [
        3
      ],
      "explanation": "Prompt chaining splits the work into sequential steps, each feeding the next, which suits complex multi-stage tasks. Temperature and token limits don't fix task structure, and a role alone won't separate the steps."
    },
    {
      "id": "d3-q8",
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "An assistant must decide whether an expense claim follows a policy with several conditions (amount limits, categories, approvals). It often skips conditions. Which technique helps MOST, without needing external tools?",
      "options": [
        "ReAct",
        "Chain-of-thought prompting",
        "Grounding with Google Search",
        "Higher temperature"
      ],
      "answer": [
        1
      ],
      "explanation": "Chain-of-thought asks the model to reason through each condition step by step, improving multi-step logic. ReAct is for tool use, Google Search adds public facts, and higher temperature adds randomness."
    },
    {
      "id": "d3-q9",
      "skill": "3.3.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which TWO are benefits of retrieval-augmented generation (RAG)? (Choose two.)",
      "options": [
        "Answers can include citations to source documents",
        "It permanently changes the model's weights",
        "Knowledge can be updated by updating documents, without retraining",
        "It removes the need for any data governance",
        "It guarantees zero errors"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "RAG supplies retrieved passages at answer time, enabling citations and easy knowledge updates. It doesn't change model weights, still needs data governance, and reduces but doesn't eliminate errors."
    },
    {
      "id": "d3-q10",
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A news-summary app must reflect events from the last few hours. Which grounding option fits best?",
      "options": [
        "Fine-tuning monthly",
        "AutoML",
        "Few-shot prompting",
        "Grounding with Google Search"
      ],
      "answer": [
        3
      ],
      "explanation": "Grounding with Google Search brings current public (world) information into answers. Monthly fine-tuning is too slow and costly for fresh facts; prompting and AutoML don't add new information."
    },
    {
      "id": "d3-q11",
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "A marketing team wants many varied, creative slogan ideas. Which setting change helps?",
      "options": [
        "Lower the temperature to 0",
        "Reduce the max output tokens to 5",
        "Raise the temperature",
        "Tighten safety settings to the maximum"
      ],
      "answer": [
        2
      ],
      "explanation": "Higher temperature increases variety and creativity. Temperature 0 makes outputs predictable, very low token limits cut answers short, and safety settings control harmful content, not creativity."
    },
    {
      "id": "d3-q12",
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Users complain that the assistant's answers stop mid-sentence. Which setting is MOST likely responsible?",
      "options": [
        "Temperature too low",
        "Maximum output tokens set too low",
        "Top-p set too high",
        "Safety settings too relaxed"
      ],
      "answer": [
        1
      ],
      "explanation": "The output token limit caps response length, so answers are cut off when it is too low. Temperature and top-p affect randomness, and relaxed safety settings would allow more content, not truncate it."
    }
  ]
};
