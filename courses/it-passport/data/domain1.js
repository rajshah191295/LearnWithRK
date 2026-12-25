/* IT Passport, domain 1: Strategy (ストラテジ系). Our own writing throughout (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
 "id": "d1",
 "number": 1,
 "title": "Strategy (ストラテジ系)",
 "weight": 35,
 "summary": "The strategy field (ストラテジ系) is about 35 of the 100 questions. It checks that you understand how a company works and how IT supports it: corporate activity and organisation, accounting basics, intellectual property and the laws every IT user must follow, business and marketing strategy, technology strategy, IT use in industry, and how information systems are planned and bought. Questions are short business situations; most can be answered with clear definitions and one or two simple calculations.",
 "objectives": [
  "Explain how companies are organised and managed, and choose the right analysis chart for a business problem.",
  "Read a simple income statement and balance sheet and calculate the break-even point (損益分岐点).",
  "Tell copyright, patents, trademarks and trade secrets apart and apply the main IT-related laws.",
  "Use SWOT, PPM, the marketing mix and the balanced scorecard to read a strategy scenario.",
  "Describe how IT and DX change industries, and how a system is planned, specified and procured."
 ],
 "tasks": [
  {
   "id": "1.1",
   "title": "Corporate activity and legal affairs (企業と法務)",
   "lessons": [
    {
     "id": "1.1.1",
     "skill": "Explain corporate management, organisation structures and the basic analysis charts used to solve business problems.",
     "title": "Corporate Activity, Organisations and Business Analysis",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "A company exists to create value for customers and to keep going over time. Its **management philosophy** (経営理念) says why it exists; its goals and plans turn that into action. Managers run the business with the **PDCA cycle** (Plan, Do, Check, Act), and good companies also think about **CSR** (corporate social responsibility), the **SDGs** and a **BCP** (business continuity plan, 事業継続計画) so they can keep core work running after a disaster."
      },
      {
       "type": "h",
       "text": "Organisation structures"
      },
      {
       "type": "table",
       "headers": [
        "Structure",
        "How it works",
        "Strength / weakness"
       ],
       "rows": [
        [
         "Functional organisation (職能別組織)",
         "Departments by function: sales, production, finance.",
         "Deep expertise; slow cross-department decisions."
        ],
        [
         "Divisional organisation (事業部制組織)",
         "Each division runs one product or region with its own profit responsibility.",
         "Fast, market-focused; functions are duplicated."
        ],
        [
         "Matrix organisation (マトリックス組織)",
         "Staff report to a function manager and a project or product manager.",
         "Flexible; two bosses can conflict."
        ],
        [
         "Project organisation (プロジェクト組織)",
         "A temporary team formed for one goal and dissolved after it.",
         "Focused; members return to home departments."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Analysis charts you must recognise"
      },
      {
       "type": "ul",
       "items": [
        "**Pareto chart** (パレート図): bars in descending order plus a cumulative line; used for **ABC analysis** to find the few items that cause most of the effect.",
        "**Cause-and-effect diagram** (特性要因図, fishbone): lists causes of one problem by category.",
        "**Scatter diagram** (散布図): shows whether two variables are correlated.",
        "**Histogram** (ヒストグラム): shows how data is distributed across ranges.",
        "**Control chart** (管理図): plots a process over time against upper and lower control limits to spot abnormal changes.",
        "**Brainstorming**: generate many ideas without criticising; the **affinity diagram** (親和図法) then groups them."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "If the question says \"find the small number of items that make up most of the sales or defects\", the answer is a Pareto chart / ABC analysis. If it says \"is there a relationship between X and Y\", it is a scatter diagram."
      },
      {
       "type": "scenario",
       "situation": "A bakery chain finds that complaints have risen. The quality team wants to list every possible cause under the headings people, materials, methods and equipment.",
       "question": "Which chart fits?",
       "answer": "A **cause-and-effect diagram** (特性要因図). It organises causes of one effect by category. A Pareto chart would rank causes once they are counted, which is a useful next step."
      }
     ],
     "keyTerms": [
      {
       "term": "PDCA cycle",
       "def": "Plan, Do, Check, Act: a repeating loop for managing and improving work."
      },
      {
       "term": "BCP (事業継続計画)",
       "def": "A plan that keeps core business running, or restores it quickly, after a disaster or major incident."
      },
      {
       "term": "Pareto chart (パレート図)",
       "def": "Descending bars with a cumulative line; the basis of ABC analysis."
      },
      {
       "term": "Matrix organisation (マトリックス組織)",
       "def": "A structure in which staff report both to a function manager and to a project or product manager."
      }
     ],
     "examTips": [
      "Expect one question that describes a chart's shape and asks for its name, or describes a goal and asks which chart to use.",
      "Know that a BCP focuses on continuing critical business, not on preventing every disaster."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "1.1.2",
     "skill": "Read basic financial statements and calculate profit, the break-even point and simple financial ratios.",
     "title": "Accounting and Finance Basics",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "IT Passport asks for accounting at the level a new employee needs: read the **income statement** (損益計算書, P/L), the **balance sheet** (貸借対照表, B/S) and the cash flow statement, and do one simple calculation. The most frequent calculation is the **break-even point** (損益分岐点)."
      },
      {
       "type": "h",
       "text": "Five profits on the income statement"
      },
      {
       "type": "ol",
       "items": [
        "**Gross profit** (売上総利益) = sales − cost of sales (売上原価)",
        "**Operating profit** (営業利益) = gross profit − selling, general and administrative expenses (販売費及び一般管理費)",
        "**Ordinary profit** (経常利益) = operating profit + non-operating income − non-operating expenses (e.g. interest)",
        "**Profit before tax** (税引前当期純利益) = ordinary profit + extraordinary gains − extraordinary losses",
        "**Net profit** (当期純利益) = profit before tax − corporate taxes"
       ]
      },
      {
       "type": "h",
       "text": "Break-even point"
      },
      {
       "type": "p",
       "text": "Costs are **fixed costs** (固定費, rent, salaries) or **variable costs** (変動費, materials that rise with sales). The **variable cost ratio** (変動費率) = variable cost ÷ sales. **Break-even sales = fixed costs ÷ (1 − variable cost ratio)**. At that sales level profit is exactly zero. Example: fixed costs 4 million yen, sales 10 million yen, variable costs 6 million yen → ratio 0.6 → break-even = 4 ÷ 0.4 = **10 million yen**."
      },
      {
       "type": "table",
       "headers": [
        "Item",
        "Meaning"
       ],
       "rows": [
        [
         "Balance sheet (貸借対照表)",
         "Financial position at a point in time: **assets = liabilities + net assets**."
        ],
        [
         "Current ratio (流動比率)",
         "Current assets ÷ current liabilities; short-term ability to pay. Higher is safer."
        ],
        [
         "ROE (自己資本利益率)",
         "Net profit ÷ equity; how well shareholders' money earns profit."
        ],
        [
         "Depreciation (減価償却)",
         "Spreading the cost of a long-lived asset (a server, a building) over its useful life."
        ],
        [
         "FIFO (先入先出法)",
         "Inventory valuation that assumes the oldest stock is sold first."
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "When the variable cost per unit is given instead of a ratio, use: break-even quantity = fixed costs ÷ (price − variable cost per unit). Write the formula down before you put numbers in."
      },
      {
       "type": "scenario",
       "situation": "A small app studio sells a subscription for 1,000 yen a month. Each subscriber costs 400 yen a month in server and payment fees. Fixed costs are 1.2 million yen a month.",
       "question": "How many subscribers does it need to break even?",
       "answer": "1,200,000 ÷ (1,000 − 400) = **2,000 subscribers**. Each subscriber contributes 600 yen (the contribution margin, 限界利益) towards fixed costs."
      }
     ],
     "keyTerms": [
      {
       "term": "Break-even point (損益分岐点)",
       "def": "The sales level at which profit is zero: fixed costs ÷ (1 − variable cost ratio)."
      },
      {
       "term": "Operating profit (営業利益)",
       "def": "Profit from the main business: gross profit minus SG&A expenses."
      },
      {
       "term": "Variable cost (変動費)",
       "def": "A cost that rises and falls with sales volume, such as materials."
      },
      {
       "term": "ROE (自己資本利益率)",
       "def": "Return on equity: net profit divided by shareholders' equity."
      }
     ],
     "examTips": [
      "Questions often give fixed cost, sales and variable cost and ask for break-even sales, or ask what sales are needed for a target profit: (fixed costs + target profit) ÷ (1 − variable cost ratio).",
      "Remember the order of the five profits; distractors swap operating and ordinary profit."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "1.1.3",
     "skill": "Distinguish the intellectual property rights (copyright, industrial property rights, trade secrets) and software licences.",
     "title": "Intellectual Property and Software Licences",
     "minutes": 13,
     "content": [
      {
       "type": "p",
       "text": "**Intellectual property rights** (知的財産権) protect creations of the mind. In Japan they split into **copyright** (著作権), which arises automatically the moment a work is created with no registration (無方式主義), and **industrial property rights** (産業財産権), which require an application to the **Japan Patent Office** (特許庁). Trade secrets are protected by the **Unfair Competition Prevention Act** (不正競争防止法)."
      },
      {
       "type": "table",
       "headers": [
        "Right",
        "Protects",
        "Term (from)"
       ],
       "rows": [
        [
         "Copyright (著作権)",
         "Expression: programs, documents, images, music. Not ideas, algorithms or programming languages.",
         "Generally 70 years after the author's death"
        ],
        [
         "Patent (特許権)",
         "Inventions: advanced technical ideas, incl. some business-method inventions.",
         "20 years from filing"
        ],
        [
         "Utility model (実用新案権)",
         "Devices: the shape or structure of an article.",
         "10 years from filing"
        ],
        [
         "Design (意匠権)",
         "The look of a product, incl. some screen images.",
         "25 years from filing"
        ],
        [
         "Trademark (商標権)",
         "Names, logos and marks for goods and services.",
         "10 years from registration, renewable"
        ]
       ]
      },
      {
       "type": "h",
       "text": "Trade secrets and work for hire"
      },
      {
       "type": "ul",
       "items": [
        "A **trade secret** (営業秘密) needs three conditions: kept secret and managed as such (秘密管理性), useful for business (有用性) and not publicly known (非公知性).",
        "**Work for hire** (職務著作): a program an employee writes as part of the job, published under the company's name, normally belongs to the company unless a contract says otherwise.",
        "When software is **commissioned** from an outside company, copyright stays with the developer unless the contract transfers it. Put ownership in the contract."
       ]
      },
      {
       "type": "h",
       "text": "Software licences"
      },
      {
       "type": "ul",
       "items": [
        "A **licence** grants the right to use software; buying a package does not transfer copyright.",
        "**Volume licence** / **site licence**: one contract covers many PCs. **Subscription**: pay per period of use.",
        "**OSS** (open source software): source code is public and can be modified and redistributed under its licence. A **copyleft** licence such as the GPL requires derived works to be released under the same terms."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "\"Protected without registration\" points to copyright. \"Registered with the Japan Patent Office\" points to a patent, utility model, design or trademark. A product name or logo is a trademark, not a copyright."
      }
     ],
     "keyTerms": [
      {
       "term": "Copyright (著作権)",
       "def": "Right over creative expression such as programs; arises automatically on creation."
      },
      {
       "term": "Industrial property rights (産業財産権)",
       "def": "Patent, utility model, design and trademark rights; granted by registration with the Japan Patent Office."
      },
      {
       "term": "Trade secret (営業秘密)",
       "def": "Confidential business information protected by the Unfair Competition Prevention Act when kept secret, useful and not public."
      },
      {
       "term": "Copyleft (コピーレフト)",
       "def": "An OSS licence condition that derived works must be distributed under the same licence."
      }
     ],
     "examTips": [
      "Algorithms and programming languages are not protected by copyright; the program code that expresses them is.",
      "A typical trap: \"the client paid for development, so the client owns the copyright\". Without a contract clause, the developer keeps it."
     ],
     "sources": [
      {
       "title": "Agency for Cultural Affairs: copyright (著作権)",
       "url": "https://www.bunka.go.jp/seisaku/chosakuken/"
      },
      {
       "title": "Japan Patent Office (特許庁)",
       "url": "https://www.jpo.go.jp/"
      }
     ]
    },
    {
     "id": "1.1.4",
     "skill": "Apply the main IT-related laws: security and privacy laws, labour and contract rules, compliance and standards.",
     "title": "Security, Privacy, Labour Law and Compliance",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "Every IT user works inside a legal framework. IT Passport focuses on laws that change what you may do with systems and data: the **Unauthorized Computer Access Act** (不正アクセス禁止法), the **Act on the Protection of Personal Information** (個人情報保護法), the crime of creating or spreading malware in the Penal Code, and the **Basic Act on Cybersecurity** (サイバーセキュリティ基本法)."
      },
      {
       "type": "table",
       "headers": [
        "Law",
        "What it covers"
       ],
       "rows": [
        [
         "Unauthorized Computer Access Act (不正アクセス禁止法)",
         "Using someone else's ID and password, or bypassing access controls, over a network. Also bans giving others' IDs to third parties and setting up phishing sites to collect them."
        ],
        [
         "Act on the Protection of Personal Information (個人情報保護法)",
         "Rules for businesses handling personal information: state the purpose of use, keep data secure, and get consent before giving it to third parties (with some exceptions)."
        ],
        [
         "Penal Code: malware crime (不正指令電磁的記録に関する罪)",
         "Creating, providing or storing a computer virus without a valid reason."
        ],
        [
         "Act on Electronic Signatures (電子署名法)",
         "An electronic signature made by the person can carry the same legal weight as a handwritten seal or signature."
        ]
       ]
      },
      {
       "type": "h",
       "text": "Personal information terms"
      },
      {
       "type": "ul",
       "items": [
        "**Personal information** (個人情報): information that can identify a living individual, including face images and **individual identification codes** such as My Number or passport numbers.",
        "**Special care-required personal information** (要配慮個人情報): race, creed, medical history, criminal record and similar; needs consent to collect.",
        "**Anonymously processed information** (匿名加工情報) cannot identify the person and cannot be restored; **pseudonymously processed information** (仮名加工情報) cannot identify the person without other data and is mainly for internal analysis."
       ]
      },
      {
       "type": "h",
       "text": "Dispatch vs contract work"
      },
      {
       "type": "table",
       "headers": [
        "Type",
        "Who directs the workers?"
       ],
       "rows": [
        [
         "Worker dispatch (労働者派遣)",
         "The client company (派遣先) gives day-to-day instructions; the agency (派遣元) employs them."
        ],
        [
         "Contract for work (請負)",
         "The contractor directs its own staff and is responsible for delivering the finished result."
        ],
        [
         "Quasi-mandate (準委任)",
         "The provider performs work with due care; no obligation to complete a deliverable."
        ]
       ]
      },
      {
       "type": "callout",
       "kind": "warning",
       "title": "Watch out",
       "text": "If a client gives direct instructions to a contractor's staff under a 請負 contract, it is **disguised contracting** (偽装請負), which is illegal. Instructions must go through the contractor's own manager."
      },
      {
       "type": "p",
       "text": "**Compliance** (コンプライアンス) means following laws and also internal rules and social norms. **Corporate governance** is the mechanism that monitors management for shareholders and other stakeholders. The **Whistleblower Protection Act** (公益通報者保護法) protects employees who report illegal acts. **Standards** such as JIS, ISO, IEC and IEEE, and codes such as the JAN barcode and QR code, let systems work together."
      }
     ],
     "keyTerms": [
      {
       "term": "Unauthorized Computer Access Act (不正アクセス禁止法)",
       "def": "Bans using others' credentials or bypassing access controls over a network, and related acts such as phishing for IDs."
      },
      {
       "term": "Special care-required personal information (要配慮個人情報)",
       "def": "Sensitive personal data such as medical history or criminal record that needs extra protection."
      },
      {
       "term": "Disguised contracting (偽装請負)",
       "def": "A contract for work that is really dispatch because the client directly instructs the contractor's staff; illegal."
      },
      {
       "term": "Compliance (コンプライアンス)",
       "def": "Following laws, internal rules and social norms."
      }
     ],
     "examTips": [
      "In dispatch, the client directs the workers. In 請負, the contractor directs its own workers. This contrast appears almost every sitting.",
      "Simply knowing someone's password is not illegal; using it to log in, or giving it to a third party without a reason, is."
     ],
     "sources": [
      {
       "title": "e-Gov Laws: search Japanese laws (法令検索)",
       "url": "https://laws.e-gov.go.jp/"
      },
      {
       "title": "Personal Information Protection Commission (個人情報保護委員会)",
       "url": "https://www.ppc.go.jp/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.2",
   "title": "Business strategy (経営戦略)",
   "lessons": [
    {
     "id": "1.2.1",
     "skill": "Use strategy frameworks such as SWOT, PPM, the five forces and competitive positions, and explain alliances and M&A.",
     "title": "Business Strategy Frameworks",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "A **business strategy** (経営戦略) decides where a company competes and how it wins. IT Passport expects you to recognise the standard frameworks and match each to the question it answers."
      },
      {
       "type": "table",
       "headers": [
        "Framework",
        "What it does"
       ],
       "rows": [
        [
         "SWOT analysis (SWOT分析)",
         "Internal **S**trengths and **W**eaknesses; external **O**pportunities and **T**hreats."
        ],
        [
         "PPM (Product Portfolio Management)",
         "Places businesses on market growth rate × relative market share."
        ],
        [
         "Five forces (ファイブフォース分析)",
         "Industry attractiveness from rivals, new entrants, substitutes, buyers and suppliers."
        ],
        [
         "Competitive positions (競争地位別戦略)",
         "Leader, challenger, follower and nicher each have a typical strategy."
        ],
        [
         "Core competence (コアコンピタンス)",
         "A company's unique strength that competitors cannot easily copy."
        ]
       ]
      },
      {
       "type": "h",
       "text": "The PPM quadrants"
      },
      {
       "type": "ul",
       "items": [
        "**Star** (花形): high growth, high share. Earns a lot but needs investment to keep up.",
        "**Cash cow** (金のなる木): low growth, high share. Generates cash to fund other businesses.",
        "**Question mark** (問題児): high growth, low share. Invest to make it a star, or withdraw.",
        "**Dog** (負け犬): low growth, low share. Candidate for withdrawal."
       ]
      },
      {
       "type": "h",
       "text": "Growing with others"
      },
      {
       "type": "ul",
       "items": [
        "**M&A**: buying or merging with another company to gain markets or technology quickly.",
        "**Alliance** (アライアンス): cooperation such as joint development without merging.",
        "**OEM**: making products sold under another company's brand. **Fabless**: a company that designs but owns no factory.",
        "**Outsourcing**: handing a function to an outside specialist. **Benchmarking**: comparing with the best practice of leading companies."
       ]
      },
      {
       "type": "scenario",
       "situation": "A games company has a mobile title with a small share of a fast-growing market, and a console series with a big share of a market that has stopped growing.",
       "question": "Where do they sit in PPM, and what is the usual advice?",
       "answer": "The mobile title is a **question mark** (問題児): decide whether to invest heavily or exit. The console series is a **cash cow** (金のなる木): use its cash to fund the mobile title."
      }
     ],
     "keyTerms": [
      {
       "term": "SWOT analysis (SWOT分析)",
       "def": "Analysis of internal strengths and weaknesses and external opportunities and threats."
      },
      {
       "term": "PPM",
       "def": "Portfolio matrix of market growth rate and relative market share: star, cash cow, question mark, dog."
      },
      {
       "term": "Core competence (コアコンピタンス)",
       "def": "A core strength that competitors find hard to imitate."
      },
      {
       "term": "Fabless (ファブレス)",
       "def": "A business model that designs products but outsources all manufacturing."
      }
     ],
     "examTips": [
      "In SWOT, a new law or a competitor's move is external (opportunity or threat); your own skilled staff or old equipment is internal (strength or weakness).",
      "A nicher focuses on a narrow segment the leader ignores; a follower imitates the leader at lower cost."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "1.2.2",
     "skill": "Explain marketing (4P/4C, product life cycle, CRM), performance management (BSC, KPI) and technology strategy.",
     "title": "Marketing, Business Performance and Technology Strategy",
     "minutes": 15,
     "content": [
      {
       "type": "p",
       "text": "**Marketing** decides what to offer to whom and how. The **marketing mix** is the **4P** from the seller's view (Product, Price, Place, Promotion) and the matching **4C** from the customer's view (Customer value, Cost, Convenience, Communication). Segmentation, targeting and positioning (**STP**) choose the market first."
      },
      {
       "type": "table",
       "headers": [
        "Stage of product life cycle (製品ライフサイクル)",
        "Typical situation"
       ],
       "rows": [
        [
         "Introduction (導入期)",
         "Low sales, high promotion cost; build awareness."
        ],
        [
         "Growth (成長期)",
         "Sales rise fast; competitors enter."
        ],
        [
         "Maturity (成熟期)",
         "Sales level off; differentiate and defend share."
        ],
        [
         "Decline (衰退期)",
         "Sales fall; cut costs or withdraw."
        ]
       ]
      },
      {
       "type": "ul",
       "items": [
        "**CRM** (customer relationship management): keeps long-term relationships with customers using shared customer data. **One to one marketing** tailors offers to each customer.",
        "**RFM analysis**: ranks customers by Recency, Frequency and Monetary value of purchases.",
        "**Penetration pricing** sets a low price to win share fast; **skimming pricing** starts high for early adopters.",
        "**SEO** improves a site's ranking in search results; **LTV** (lifetime value) is the profit a customer brings over the whole relationship."
       ]
      },
      {
       "type": "h",
       "text": "Measuring strategy: BSC, KGI, KPI"
      },
      {
       "type": "p",
       "text": "The **balanced scorecard** (BSC, バランススコアカード) looks at strategy from four perspectives: **financial**, **customer**, **internal business process** and **learning and growth**. A **KGI** (key goal indicator) measures the final goal; a **KPI** (key performance indicator) measures progress on the activities that lead to it. A **CSF** (critical success factor) is what must go right."
      },
      {
       "type": "h",
       "text": "Technology strategy (技術戦略)"
      },
      {
       "type": "ul",
       "items": [
        "**MOT** (management of technology): turning technology into business value. A **technology roadmap** shows when technologies will be developed or adopted.",
        "Barriers from research to business: the **devil's river** (魔の川, research → product development), the **valley of death** (死の谷, development → commercialisation) and the **Darwinian sea** (ダーウィンの海, surviving in the market).",
        "**Innovator's dilemma**: a market leader neglects a disruptive new technology and is overtaken. **Open innovation** combines outside ideas and technology with your own.",
        "**Design thinking** solves problems by starting from the user's needs and prototyping quickly; a **hackathon** is a short event where teams build prototypes."
       ]
      }
     ],
     "keyTerms": [
      {
       "term": "Marketing mix (4P)",
       "def": "Product, Price, Place and Promotion: the seller's controllable tools."
      },
      {
       "term": "Balanced scorecard (バランススコアカード)",
       "def": "Strategy evaluation from financial, customer, internal process, and learning and growth perspectives."
      },
      {
       "term": "KPI (重要業績評価指標)",
       "def": "A measure of progress on the activities that lead to the goal."
      },
      {
       "term": "Valley of death (死の谷)",
       "def": "The gap between developing a product and turning it into a profitable business."
      }
     ],
     "examTips": [
      "\"Learning and growth\" in BSC covers staff skills and knowledge; employee training hours are a typical KPI for it.",
      "Match 4P to 4C: Product ↔ Customer value, Price ↔ Cost, Place ↔ Convenience, Promotion ↔ Communication."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      }
     ]
    },
    {
     "id": "1.2.3",
     "skill": "Describe how IT is used across industries: e-business, retail and logistics systems, manufacturing, fintech and Society 5.0.",
     "title": "IT in Industry and E-business",
     "minutes": 14,
     "content": [
      {
       "type": "p",
       "text": "IT Passport asks how IT is used in real industries. You should recognise the common systems by their purpose and know the newer ideas the government promotes, such as **Society 5.0**: a human-centred society that merges cyberspace and physical space to solve social problems."
      },
      {
       "type": "table",
       "headers": [
        "System",
        "Purpose"
       ],
       "rows": [
        [
         "POS system",
         "Records each sale at the till, so stores know what sold, when and where."
        ],
        [
         "SCM (supply chain management)",
         "Manages the flow from suppliers through production and distribution to customers as one chain to cut stock and lead time."
        ],
        [
         "ERP (enterprise resource planning)",
         "Integrates core business data (accounting, sales, production, HR) in one system."
        ],
        [
         "SFA (sales force automation)",
         "Supports sales activities: visits, deals and forecasts."
        ],
        [
         "EDI (electronic data interchange)",
         "Exchanges orders and invoices between companies in a standard electronic format."
        ],
        [
         "CAD / CAM",
         "Computer-aided design / computer-aided manufacturing."
        ]
       ]
      },
      {
       "type": "h",
       "text": "E-business models"
      },
      {
       "type": "ul",
       "items": [
        "**B to B** (between companies), **B to C** (company to consumer), **C to C** (between consumers, e.g. flea-market apps), **G to C** (government to citizens, e.g. online tax filing).",
        "**Long tail**: online stores profit from many items that each sell a little. **O2O** (online to offline) uses online coupons to bring customers to physical stores; **omni-channel** links all sales channels.",
        "**Fintech**: finance plus technology, such as cashless payment, crowdfunding and **crypto assets** (暗号資産) built on blockchain."
       ]
      },
      {
       "type": "h",
       "text": "Manufacturing and embedded systems"
      },
      {
       "type": "ul",
       "items": [
        "**Just in time** (JIT, ジャストインタイム): produce what is needed, when it is needed, in the needed amount; the **kanban** (かんばん) system signals what to make.",
        "**Cell production** (セル生産方式): a small team builds a whole product, which suits many models in small volumes.",
        "**Embedded systems** (組込みシステム) are computers built into devices such as cars, home appliances and medical equipment, usually with real-time requirements.",
        "**RFID** tags identify items by radio without line of sight; used for stock control and self-checkout."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "If a question stresses \"whole flow from suppliers to customers\", choose SCM. If it stresses \"integrating core business data across departments\", choose ERP."
      }
     ],
     "keyTerms": [
      {
       "term": "SCM",
       "def": "Supply chain management: optimising the whole flow from procurement to delivery."
      },
      {
       "term": "ERP",
       "def": "Enterprise resource planning: an integrated system for core business data."
      },
      {
       "term": "Long tail (ロングテール)",
       "def": "Earning significant revenue from many low-selling items, typical of online retail."
      },
      {
       "term": "Society 5.0",
       "def": "Japan's vision of a human-centred society that merges cyberspace and physical space."
      }
     ],
     "examTips": [
      "POS data tells you what sold; it does not by itself manage the supply chain. Read each option for the system's main purpose.",
      "Crowdfunding raises money from many people over the internet; the reward, donation and investment types all appear in questions."
     ],
     "sources": [
      {
       "title": "IPA: IT Passport exam syllabus and outline (iパス)",
       "url": "https://www3.jitec.ipa.go.jp/JitesCbt/html/about/range.html"
      },
      {
       "title": "Digital Agency (デジタル庁)",
       "url": "https://www.digital.go.jp/"
      }
     ]
    }
   ]
  },
  {
   "id": "1.3",
   "title": "System strategy and planning (システム戦略)",
   "lessons": [
    {
     "id": "1.3.1",
     "skill": "Explain information system strategy, business process improvement and DX, cloud use, and how systems are planned and procured (requirements, RFP).",
     "title": "System Strategy, DX and System Planning",
     "minutes": 16,
     "content": [
      {
       "type": "p",
       "text": "An **information system strategy** (情報システム戦略) is decided from the business strategy: IT is a means, not a goal. The **CIO** (chief information officer) leads it. **Enterprise architecture** (EA) models the whole organisation's business, data, applications and technology so that systems can be optimised as a whole."
      },
      {
       "type": "h",
       "text": "Improving business processes"
      },
      {
       "type": "ul",
       "items": [
        "**BPR** (business process reengineering): radically redesign business processes from scratch.",
        "**BPM** (business process management): continuously improve processes with the PDCA cycle.",
        "**RPA** (robotic process automation): software robots repeat routine PC tasks such as copying data between systems.",
        "**DX** (digital transformation): using data and digital technology to transform products, services, business models and the organisation itself to gain competitive advantage. Simply digitising paper is only a first step."
       ]
      },
      {
       "type": "table",
       "headers": [
        "Cloud service model",
        "What the provider supplies"
       ],
       "rows": [
        [
         "SaaS",
         "A ready-to-use application (e.g. web mail, groupware)."
        ],
        [
         "PaaS",
         "A platform (OS, middleware, runtime) on which you run your own applications."
        ],
        [
         "IaaS",
         "Infrastructure: virtual servers, storage and networks; you manage the OS upward."
        ],
        [
         "On-premises (オンプレミス)",
         "The company owns and runs its own equipment."
        ]
       ]
      },
      {
       "type": "h",
       "text": "System planning and procurement"
      },
      {
       "type": "ol",
       "items": [
        "**Planning process** (企画プロセス): set the purpose and scope, and estimate cost and effect (e.g. **ROI** = profit from the investment ÷ investment).",
        "**Requirements definition** (要件定義): fix **functional requirements** (what the system does) and **non-functional requirements** (performance, availability, security, usability).",
        "**RFI** (request for information): ask vendors for information on technologies and products.",
        "**RFP** (request for proposal, 提案依頼書): give candidate vendors the system overview and requirements, and ask for proposals.",
        "Evaluate proposals with criteria set in advance, select a vendor and sign the contract."
       ]
      },
      {
       "type": "callout",
       "kind": "tip",
       "title": "Exam tip",
       "text": "Order matters: RFI → RFP → proposal → vendor selection → contract. The **RFP is issued by the buyer**; the **proposal comes from the vendor**."
      },
      {
       "type": "scenario",
       "situation": "A city office wants a new online application system. The IT team has listed the forms citizens need, and also that the system must handle 1,000 users at once and be available 99.9% of the time.",
       "question": "Which of these are non-functional requirements?",
       "answer": "The **1,000 concurrent users** (performance) and **99.9% availability** are non-functional requirements. The list of forms the system must handle is a functional requirement."
      }
     ],
     "keyTerms": [
      {
       "term": "BPR",
       "def": "Radically redesigning business processes from the ground up."
      },
      {
       "term": "DX (デジタルトランスフォーメーション)",
       "def": "Transforming business models and organisations with data and digital technology to gain competitive advantage."
      },
      {
       "term": "RFP (提案依頼書)",
       "def": "A document a buyer sends to vendors describing requirements and asking for proposals."
      },
      {
       "term": "Non-functional requirement (非機能要件)",
       "def": "A quality the system must have, such as performance, availability or security."
      }
     ],
     "examTips": [
      "If the option says \"the user manages the OS and applications on virtual servers\", the answer is IaaS; \"just use the application\" is SaaS.",
      "RPA automates routine PC operations; it is not AI by default and does not redesign the process. Choose BPR for radical redesign."
     ],
     "sources": [
      {
       "title": "IPA: digital transformation (DX) resources",
       "url": "https://www.ipa.go.jp/digital/index.html"
      },
      {
       "title": "IPA: software development and system planning resources",
       "url": "https://www.ipa.go.jp/digital/kaihatsu/index.html"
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
   "question": "A retailer wants to identify the small group of products that make up about 80% of its sales so it can manage them more closely. Which method fits best?",
   "options": [
    "Scatter diagram",
    "ABC analysis using a Pareto chart",
    "Control chart",
    "Cause-and-effect diagram"
   ],
   "answer": [
    1
   ],
   "explanation": "ABC analysis sorts items in descending order and uses the cumulative percentage on a Pareto chart to find the vital few. A scatter diagram checks a relationship between two variables, a control chart watches a process over time, and a cause-and-effect diagram organises causes."
  },
  {
   "id": "d1-q2",
   "skill": "1.1.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A company has fixed costs of 3 million yen, sales of 10 million yen and variable costs of 7 million yen. What is its break-even sales?",
   "options": [
    "4.3 million yen",
    "7 million yen",
    "10 million yen",
    "12 million yen"
   ],
   "answer": [
    2
   ],
   "explanation": "Variable cost ratio = 7 ÷ 10 = 0.7, so break-even sales = 3 ÷ (1 − 0.7) = 10 million yen; the company is exactly at break-even. Choosing 4.3 million yen comes from dividing by 0.7 instead of by 0.3."
  },
  {
   "id": "d1-q3",
   "skill": "1.1.2",
   "type": "single",
   "difficulty": "easy",
   "question": "On an income statement, which profit is calculated by subtracting selling, general and administrative expenses from gross profit?",
   "options": [
    "Ordinary profit",
    "Net profit",
    "Operating profit",
    "Profit before tax"
   ],
   "answer": [
    2
   ],
   "explanation": "Operating profit (営業利益) is the profit from the main business: gross profit minus SG&A. Ordinary profit then adds non-operating income and subtracts non-operating expenses such as interest."
  },
  {
   "id": "d1-q4",
   "skill": "1.1.3",
   "type": "single",
   "difficulty": "medium",
   "question": "A company asked an outside software house to build an ordering system and paid the full development fee. The contract says nothing about intellectual property. Who holds the copyright to the program?",
   "options": [
    "The ordering company, because it paid for the work",
    "The software house that developed it",
    "Both companies jointly, automatically",
    "Nobody, until it is registered"
   ],
   "answer": [
    1
   ],
   "explanation": "Copyright belongs to the creator, here the software house, unless a contract transfers it. Paying for the work does not transfer copyright, and copyright needs no registration. The buyer should have put the ownership in the contract."
  },
  {
   "id": "d1-q5",
   "skill": "1.1.3",
   "type": "multi",
   "difficulty": "medium",
   "question": "Which of the following are industrial property rights that require registration with the Japan Patent Office? (Choose two.)",
   "options": [
    "Copyright on a smartphone app",
    "Trademark right on a product logo",
    "Trade secret protection for a customer list",
    "Patent right on a new battery technology",
    "Copyright on a training manual"
   ],
   "answer": [
    1,
    3
   ],
   "explanation": "Patents and trademarks are industrial property rights granted by registration. Copyright arises automatically without registration, and trade secrets are protected by the Unfair Competition Prevention Act without registration."
  },
  {
   "id": "d1-q6",
   "skill": "1.1.4",
   "type": "single",
   "difficulty": "medium",
   "question": "Under a contract for work (請負), a client company's manager starts giving daily task instructions directly to the contractor's engineers working on site. What is the problem?",
   "options": [
    "Nothing, because the client is paying for the work",
    "It becomes disguised contracting, because under 請負 the contractor must direct its own staff",
    "It breaks the Unauthorized Computer Access Act",
    "It is only a problem if the engineers are part-time"
   ],
   "answer": [
    1
   ],
   "explanation": "In 請負 the contractor directs its own workers and delivers a result. A client who gives direct instructions turns it into disguised contracting (偽装請負). Direct instruction by the client is allowed only under worker dispatch."
  },
  {
   "id": "d1-q7",
   "skill": "1.1.4",
   "type": "multi",
   "difficulty": "hard",
   "question": "Which actions break Japan's Unauthorized Computer Access Act? (Choose two.)",
   "options": [
    "Logging in to a former colleague's cloud account with a password you remember",
    "Choosing a weak password for your own account",
    "Posting a colleague's ID and password on a forum without a valid reason",
    "Forgetting to lock your PC during lunch",
    "Reading a public web page"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "Using someone else's credentials to log in is unauthorized access, and giving others' credentials to third parties without a valid reason is also banned. A weak password or an unlocked PC is poor security practice but not a crime under this Act."
  },
  {
   "id": "d1-q8",
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "easy",
   "question": "In PPM, a business with a high relative market share in a low-growth market is called what, and what is it usually used for?",
   "options": [
    "Star; it needs heavy investment to grow",
    "Question mark; decide to invest or withdraw",
    "Cash cow; it generates funds for other businesses",
    "Dog; withdraw immediately"
   ],
   "answer": [
    2
   ],
   "explanation": "A cash cow (金のなる木) has high share in a mature market, so it needs little investment and produces cash to fund question marks and stars. A star has high share in a high-growth market and still needs investment."
  },
  {
   "id": "d1-q9",
   "skill": "1.2.1",
   "type": "single",
   "difficulty": "medium",
   "question": "During a SWOT analysis, a travel agency notes: \"Foreign tourist numbers are expected to grow strongly next year.\" Where does this go?",
   "options": [
    "Strength",
    "Weakness",
    "Opportunity",
    "Threat"
   ],
   "answer": [
    2
   ],
   "explanation": "A trend in the outside environment that can help the company is an opportunity. Strengths and weaknesses are internal, such as staff skills or systems the agency owns."
  },
  {
   "id": "d1-q10",
   "skill": "1.2.2",
   "type": "single",
   "difficulty": "medium",
   "question": "A company's balanced scorecard includes the goal \"increase the number of staff who hold a data analysis qualification\". Which perspective does this belong to?",
   "options": [
    "Financial",
    "Customer",
    "Internal business process",
    "Learning and growth"
   ],
   "answer": [
    3
   ],
   "explanation": "Developing staff skills and knowledge belongs to the learning and growth perspective, which supports improvement in the other three. Process measures such as defect rates belong to internal business process."
  },
  {
   "id": "d1-q11",
   "skill": "1.2.2",
   "type": "multi",
   "difficulty": "medium",
   "question": "Which statements about marketing are correct? (Choose two.)",
   "options": [
    "Penetration pricing sets a low price to gain market share quickly",
    "RFM analysis ranks products by their manufacturing cost",
    "In the 4C, Convenience corresponds to Place in the 4P",
    "In the maturity stage, sales grow faster than in any other stage",
    "CRM focuses on one-time sales to new customers only"
   ],
   "answer": [
    0,
    2
   ],
   "explanation": "Penetration pricing uses a low price to win share, and Convenience is the customer-side view of Place. RFM ranks customers by recency, frequency and monetary value; sales grow fastest in the growth stage; CRM aims at long-term relationships."
  },
  {
   "id": "d1-q12",
   "skill": "1.2.3",
   "type": "single",
   "difficulty": "easy",
   "question": "A manufacturer wants to share demand and inventory information with its suppliers and distributors to reduce stock across the whole flow from materials to customers. Which approach fits?",
   "options": [
    "SCM",
    "SFA",
    "CAD",
    "POS"
   ],
   "answer": [
    0
   ],
   "explanation": "Supply chain management optimises the whole chain across companies, from procurement to delivery. SFA supports sales staff, CAD supports design and POS records sales at the till."
  },
  {
   "id": "d1-q13",
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "When procuring a new system, which document does the buyer send to candidate vendors to describe the system overview and requirements and ask them to submit proposals?",
   "options": [
    "RFI",
    "RFP",
    "SLA",
    "Proposal"
   ],
   "answer": [
    1
   ],
   "explanation": "The RFP (提案依頼書) asks vendors for proposals against stated requirements. An RFI only asks for general information, an SLA agrees service levels, and the proposal is the vendor's reply to the RFP."
  },
  {
   "id": "d1-q14",
   "skill": "1.3.1",
   "type": "single",
   "difficulty": "medium",
   "question": "A company uses a cloud service that gives it virtual servers, storage and networks. Its own team installs and manages the OS, middleware and applications. Which service model is this?",
   "options": [
    "SaaS",
    "PaaS",
    "IaaS",
    "On-premises"
   ],
   "answer": [
    2
   ],
   "explanation": "IaaS supplies infrastructure only; the user manages everything from the OS up. PaaS would also supply the OS and middleware, SaaS the whole application, and on-premises means owning the equipment."
  }
 ]
};
