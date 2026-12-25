/* Domain 6 of the FE exam course: Strategy (ストラテジ系). All writing is original. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d6"] = {
  "id": "d6",
  "number": 6,
  "title": "Strategy (ストラテジ系)",
  "weight": 10,
  "summary": "Domain 6 is the business side of the FE exam: how a company makes and measures money, how it chooses where to compete, and how IT investment and the law fit into those choices. 科目A questions mix quick accounting calculations (break-even point, financial ratios, inventory and order quantities) with recognition of strategy frameworks (SWOT, PPM, 3C, 4P, Ansoff, balanced scorecard) and of IT-related law (copyright, personal information, unauthorised access, contracts). Expect around six questions; most can be answered in under a minute if you know the exact definitions and set calculations out in one line.",
  "objectives": [
    "Calculate break-even sales, profit targets and key financial ratios such as ROE, ROA, current ratio and equity ratio.",
    "Use inventory methods, economic order quantity and the QC seven tools to analyse operations.",
    "Apply SWOT, PPM, 3C, 4P/4C, Ansoff's matrix, the value chain and the balanced scorecard to a business situation.",
    "Explain what CRM, SCM and ERP systems do and which business problem each solves.",
    "Describe the steps from information system strategy to requirements definition and procurement with RFI and RFP, and evaluate IT investment.",
    "Apply the main Japanese IT-related laws and contract types to workplace situations."
  ],
  "tasks": [
    {
      "id": "6.1",
      "title": "Understand corporate activities, business strategy and systems strategy",
      "lessons": [
        {
          "id": "6.1.1",
          "skill": "Read financial statements and compute break-even points, financial ratios and inventory figures, and use QC tools to analyse business data.",
          "title": "Corporate Activities and Accounting",
          "minutes": 18,
          "content": [
            { "type": "p", "text": "Every IT system ultimately serves a company's goal of creating value and staying profitable. The FE exam expects you to read the three **financial statements (財務諸表)**: the **balance sheet (貸借対照表)**, a snapshot of assets, liabilities and equity at one moment; the **income statement (損益計算書)**, revenue, costs and profit over a period; and the **cash flow statement (キャッシュフロー計算書)**, cash in and out by operating, investing and financing activities." },
            { "type": "h", "text": "Break-even analysis" },
            { "type": "p", "text": "Costs split into **fixed costs (固定費)**, which do not change with volume (rent, salaries), and **variable costs (変動費)**, which rise with volume (materials). The **break-even point (損益分岐点)** is the sales level at which profit is zero: break-even sales = fixed costs ÷ (1 − variable cost ratio). To reach a target profit, add it to the fixed costs: required sales = (fixed costs + target profit) ÷ (1 − variable cost ratio)." },
            { "type": "callout", "kind": "example", "title": "Worked example: break-even and ratios", "text": "A product sells for 2,000 yen with a variable cost of 1,200 yen; fixed costs are 4,000,000 yen a year. Contribution per unit = 800 yen, so break-even volume = 4,000,000 ÷ 800 = 5,000 units, or 10,000,000 yen of sales (variable cost ratio 0.6, so 4,000,000 ÷ 0.4). Ratios for a company with net income 45, equity 300 and total assets 900 (million yen): ROE = 45 ÷ 300 = 15%, ROA = 45 ÷ 900 = 5%, equity ratio = 300 ÷ 900 ≈ 33.3%." },
            { "type": "table", "headers": ["Ratio", "Formula", "What it shows"], "rows": [
              ["ROE (自己資本利益率)", "Net income ÷ equity", "Return earned for shareholders"],
              ["ROA (総資産利益率)", "Net income ÷ total assets", "How efficiently all assets produce profit"],
              ["Current ratio (流動比率)", "Current assets ÷ current liabilities", "Short-term ability to pay; above 100% is safer"],
              ["Equity ratio (自己資本比率)", "Equity ÷ total assets (liabilities + equity)", "Long-term stability; higher means less debt"],
              ["Inventory turnover (棚卸資産回転率)", "Sales (or cost of sales) ÷ average inventory", "How fast stock sells"]
            ] },
            { "type": "h", "text": "Inventory and quality tools" },
            { "type": "ul", "items": [
              "Inventory valuation: **first-in first-out (先入先出法)** assumes the oldest stock is sold first; **moving average (移動平均法)** recomputes the unit cost after every purchase; **periodic average (総平均法)** uses one average for the whole period.",
              "**Economic order quantity (経済的発注量)** = √(2 × annual demand × cost per order ÷ annual holding cost per unit); it balances ordering cost against holding cost.",
              "The **fixed-quantity ordering method (定量発注方式)** orders a fixed amount when stock falls to the reorder point; the **fixed-period method (定期発注方式)** orders a variable amount at fixed intervals.",
              "**QC seven tools (QC七つ道具):** Pareto chart (focus on the few causes behind most problems, ABC analysis), cause-and-effect (fishbone) diagram, check sheet, histogram, scatter diagram (correlation between two variables), control chart (process out of control limits) and stratification.",
              "The **new QC seven tools** handle verbal data: affinity diagram (親和図), relations diagram, tree diagram, matrix diagram, arrow diagram, PDPC and matrix data analysis."
            ] },
            { "type": "scenario", "situation": "A call centre logs 1,200 complaints a month in 12 categories. The manager has budget to fix only two or three categories this quarter and wants the fixes to remove as many complaints as possible.", "question": "Which QC tool should the analyst prepare first, and what will it show?", "answer": "A Pareto chart: categories sorted by count in descending bars with a cumulative percentage line. It typically shows that a few categories cause most complaints (for example, the top three making up about 70%), so the manager can target them. A fishbone diagram is the next step, to analyse the causes of those top categories." }
          ],
          "keyTerms": [
            { "term": "Break-even point (損益分岐点)", "def": "Sales level at which total revenue equals total cost and profit is zero: fixed costs ÷ (1 − variable cost ratio)." },
            { "term": "Variable cost ratio (変動費率)", "def": "Variable costs ÷ sales; 1 minus it is the marginal profit (contribution) ratio." },
            { "term": "ROE (自己資本利益率)", "def": "Net income ÷ shareholders' equity." },
            { "term": "Current ratio (流動比率)", "def": "Current assets ÷ current liabilities, a measure of short-term solvency." },
            { "term": "Economic order quantity (経済的発注量)", "def": "Order size that minimises the sum of ordering and holding costs." },
            { "term": "Pareto chart (パレート図)", "def": "Bar chart sorted in descending order with a cumulative line, used to find the vital few causes." },
            { "term": "Control chart (管理図)", "def": "Time-series chart with control limits that shows whether a process is stable." }
          ],
          "examTips": [
            "Write the break-even formula with the target profit added to fixed costs; most variants of the question are one line of arithmetic.",
            "Equity ratio uses total assets (= liabilities + equity) as the denominator, not liabilities alone.",
            "In inventory questions, track units first, then values; FIFO ending stock is always the most recent purchases.",
            "\"Correlation between two variables\" is a scatter diagram; \"abnormal points over time against limits\" is a control chart; \"few items account for most of the total\" is a Pareto chart."
          ],
          "sources": [
            { "title": "IPA: Fundamental Information Technology Engineer Examination (FE)", "url": "https://www.ipa.go.jp/shiken/kubun/fe.html" },
            { "title": "IPA: Information Technology Engineers Examination syllabus", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" }
          ]
        },
        {
          "id": "6.1.2",
          "skill": "Apply business strategy and marketing frameworks and identify business systems such as CRM, SCM and ERP.",
          "title": "Business Strategy and Marketing",
          "minutes": 15,
          "content": [
            { "type": "p", "text": "**Business strategy (経営戦略)** decides where a company competes and how it wins. The FE exam tests whether you can name the framework that fits a described analysis and read its result. Most frameworks are two-by-two grids or short lists, so learn the axes and labels exactly." },
            { "type": "table", "headers": ["Framework", "What it analyses", "Key labels"], "rows": [
              ["SWOT analysis", "Internal strengths and weaknesses; external opportunities and threats", "Cross SWOT: S×O (attack), S×T (defend), W×O (improve), W×T (avoid or withdraw)"],
              ["PPM (プロダクトポートフォリオマネジメント)", "Products by market growth rate (vertical) and relative market share (horizontal)", "Star, cash cow (金のなる木), question mark (問題児), dog (負け犬)"],
              ["3C analysis", "Customer (market), Competitor, Company", "Find a winning position the competitor cannot easily copy"],
              ["4P / 4C", "Marketing mix from the seller's view / the buyer's view", "Product ↔ Customer value, Price ↔ Cost, Place ↔ Convenience, Promotion ↔ Communication"],
              ["Ansoff growth matrix", "Products (existing/new) × markets (existing/new)", "Market penetration, market development, product development, diversification"],
              ["Porter's generic strategies", "Source of competitive advantage and scope", "Cost leadership, differentiation, focus"],
              ["Value chain (バリューチェーン)", "Where value is created", "Primary activities (inbound logistics, operations, outbound logistics, marketing and sales, service) and support activities (infrastructure, HR, technology, procurement)"]
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: placing products on the PPM", "text": "A snack maker's data: Product P, market growth 15%, its share 40% vs the biggest rival's 20% → relative share 2.0 → **star**. Product Q, growth 2%, share 35% vs 10% → relative share 3.5 → **cash cow**, which funds the others. Product R, growth 14%, share 6% vs 24% → relative share 0.25 → **question mark**. Product S, growth 1%, share 5% vs 30% → about 0.17 → **dog**, a withdrawal candidate. Relative share = own share ÷ largest competitor's share (for the leader, ÷ the second company)." },
            { "type": "h", "text": "Measuring strategy and supporting it with systems" },
            { "type": "ul", "items": [
              "**Balanced scorecard (バランススコアカード)** sets goals and KPIs in four perspectives: financial, customer, internal business process, and learning and growth, linked by cause and effect.",
              "**KGI (重要目標達成指標)** is the final goal measure; **KPI (重要業績評価指標)** measures the process that leads to it; **CSF (重要成功要因)** is the key factor that must go right.",
              "**Core competence (コアコンピタンス)** is a capability competitors find hard to copy; **blue ocean strategy** creates uncontested market space instead of fighting in crowded red oceans.",
              "**CRM (顧客関係管理)** manages customer information and interactions to build long-term relationships; **SCM (サプライチェーンマネジメント)** coordinates procurement, production, logistics and sales across companies to cut stock and lead time; **ERP (企業資源計画)** integrates core processes such as accounting, HR, production and sales in one database.",
              "Product life cycle (製品ライフサイクル): introduction, growth, maturity, decline. Technology strategy terms include MOT (技術経営) and the \"valley of death\" between research and commercialisation."
            ] },
            { "type": "scenario", "situation": "A regional hotel chain has a well-known brand and highly rated staff (strengths) but old booking software (weakness). Inbound tourism to its region is rising (opportunity) while large online travel agencies are pushing up commission fees (threat).", "question": "Which cross-SWOT strategy uses a strength to seize an opportunity, and what might it look like?", "answer": "An S×O strategy, for example launching multilingual direct-booking campaigns that use the brand and staff reputation to capture the growing inbound demand. Replacing the booking software would be a W×O strategy (fix a weakness to catch an opportunity), and reducing dependence on online agencies through direct booking also addresses the threat." }
          ],
          "keyTerms": [
            { "term": "SWOT analysis", "def": "Analysis of internal strengths and weaknesses and external opportunities and threats." },
            { "term": "PPM (プロダクトポートフォリオマネジメント)", "def": "Matrix of market growth rate and relative market share used to allocate resources across products." },
            { "term": "Cash cow (金のなる木)", "def": "High-share product in a low-growth market that generates more cash than it needs." },
            { "term": "Ansoff growth matrix", "def": "Grid of existing/new products and markets giving four growth strategies." },
            { "term": "Balanced scorecard (バランススコアカード)", "def": "Performance framework with financial, customer, internal process, and learning and growth perspectives." },
            { "term": "CRM (顧客関係管理)", "def": "Managing customer data and interactions to increase loyalty and lifetime value." },
            { "term": "SCM (サプライチェーンマネジメント)", "def": "Coordinating the flow of goods and information from suppliers to customers across organisations." },
            { "term": "ERP (企業資源計画)", "def": "Integrated system that manages core business resources and processes in a single database." }
          ],
          "examTips": [
            "PPM's vertical axis is market growth rate and the horizontal axis is relative market share; question marks need investment, cash cows generate cash.",
            "Ansoff: an existing product in a new market is market development; a new product for existing customers is product development.",
            "Logistics and after-sales service are primary activities in the value chain; procurement and HR are support activities.",
            "Cost leadership targets the broad market; a focus strategy targets a narrow segment.",
            "Training hours and skill certifications belong to the learning and growth perspective of the balanced scorecard."
          ],
          "sources": [
            { "title": "IPA: Information Technology Engineers Examination syllabus", "url": "https://www.ipa.go.jp/shiken/syllabus/index.html" },
            { "title": "METI (Ministry of Economy, Trade and Industry)", "url": "https://www.meti.go.jp/" }
          ]
        },
        {
          "id": "6.1.3",
          "skill": "Plan information systems from strategy to procurement and apply Japanese IT-related laws and contract types.",
          "title": "Systems Strategy and IT Law",
          "minutes": 17,
          "content": [
            { "type": "p", "text": "**Information system strategy (情報システム戦略)** turns business strategy into a plan for which systems to build, buy or retire, in what order and at what cost. It flows into **systems planning (システム化計画)**, then **requirements definition (要件定義)** and **procurement (調達)**. Throughout, the company must stay within the law: intellectual property, personal information and computer crime laws, and the rules for contracts with vendors." },
            { "type": "h", "text": "From strategy to procurement" },
            { "type": "ol", "items": [
              "**Strategy and planning:** align IT with business goals (often with an enterprise architecture, EA) and decide priorities and budgets; CIO leadership and IT governance make sure IT investment is directed and monitored.",
              "**Requirements definition:** business requirements, then system requirements. **Functional requirements (機能要件)** say what the system does (calculate shipping fees); **non-functional requirements (非機能要件)** say how well (respond within 2 seconds, 99.9% availability, security, maintainability).",
              "**RFI (情報提供依頼書):** ask vendors for information about technologies and products before writing the specification.",
              "**RFP (提案依頼書):** send the requirements and conditions and ask vendors for proposals and quotes; evaluate them against criteria fixed in advance.",
              "**Contract and acceptance:** sign the contract, then perform acceptance (検収) of the deliverables."
            ] },
            { "type": "callout", "kind": "example", "title": "Worked example: evaluating an IT investment", "text": "A new warehouse system costs 12 million yen and is expected to save 4 million yen a year in labour. Payback period = 12 ÷ 4 = 3 years. Over a 5-year life the total saving is 20 million yen, so ROI = (20 − 12) ÷ 12 ≈ 66.7%. Methods that discount future cash (NPV) would give a lower value, because savings in later years are worth less today." },
            { "type": "h", "text": "Laws and contracts" },
            { "type": "table", "headers": ["Law or contract", "Key points for the exam"], "rows": [
              ["Copyright Act (著作権法)", "Protection arises automatically on creation (no registration). Programs are protected, but programming languages, protocols (rules) and algorithms are not. Work made in the course of duties and published under the employer's name belongs to the employer (職務著作)."],
              ["Industrial property rights (産業財産権)", "Patent (inventions), utility model (shapes and structures of articles), design (appearance), trademark (marks); all require application and registration with the Japan Patent Office."],
              ["Act on the Protection of Personal Information (個人情報保護法)", "Applies to all businesses that handle personal information. Providing data to a third party generally needs the person's consent; handing it to a contractor for outsourced work (委託) is not third-party provision, but the company must supervise the contractor."],
              ["Unauthorized Computer Access Act (不正アクセス禁止法)", "Using another person's ID and password without permission, attacking security holes, and obtaining or storing others' credentials to do so are offences, even if no data is damaged."],
              ["Contract for work (請負) vs worker dispatch (労働者派遣)", "請負: the vendor promises a finished result and directs its own staff. 派遣: the client directs the dispatched worker. Giving direct orders to a 請負 vendor's staff is disguised contracting (偽装請負). 準委任 promises work effort, not completion."],
              ["Open source licences", "GPL: if you distribute a modified program, you must also make its source code available under the GPL. Permissive licences such as MIT or BSD mainly require keeping the copyright notice."]
            ] },
            { "type": "scenario", "situation": "A manufacturer wants a new production-scheduling system but does not know which commercial packages or cloud services exist for its industry. Management wants a fair vendor selection within six months.", "question": "What should the project team send first, and what comes after it?", "answer": "First an RFI, to gather information on available products, technologies and vendors. With that knowledge the team writes the requirements and sends an RFP asking selected vendors for proposals and quotes, which are scored against evaluation criteria decided before the proposals arrive. Sending the RFP first would force the team to specify requirements without knowing what is possible." }
          ],
          "keyTerms": [
            { "term": "Requirements definition (要件定義)", "def": "Process of fixing the business and system requirements, both functional and non-functional, that the system must meet." },
            { "term": "Non-functional requirement (非機能要件)", "def": "Requirement on quality attributes such as performance, availability, security and maintainability." },
            { "term": "RFI (情報提供依頼書)", "def": "Request to vendors for information on products and technologies, sent before the specification is written." },
            { "term": "RFP (提案依頼書)", "def": "Document that presents requirements and asks vendors for proposals and quotes." },
            { "term": "Work for hire (職務著作)", "def": "Copyright work made by an employee in the course of duties and published under the employer's name; the employer is the author." },
            { "term": "Disguised contracting (偽装請負)", "def": "Illegal practice in which a client directly instructs a contractor's staff under a contract for work, as if they were dispatched workers." },
            { "term": "Payback period (回収期間)", "def": "Time needed for the cumulative benefits of an investment to recover its cost." }
          ],
          "examTips": [
            "RFI comes before RFP: information first, proposals second.",
            "\"Response within 2 seconds\" and \"available 99.9%\" are non-functional requirements, even though they are about a function.",
            "Outsourcing (委託) data to a contractor is not provision to a third party, but the company must supervise the contractor.",
            "Algorithms are not protected by copyright; they may be protected by a patent.",
            "Under 請負 the client never gives direct work instructions to the vendor's staff; under 派遣 it does."
          ],
          "sources": [
            { "title": "e-Gov laws database (Japanese laws)", "url": "https://laws.e-gov.go.jp/" },
            { "title": "Personal Information Protection Commission", "url": "https://www.ppc.go.jp/" },
            { "title": "Japan Patent Office", "url": "https://www.jpo.go.jp/" }
          ]
        }
      ]
    }
  ],
  "quiz": [
    { "id": "d6-q1", "skill": "6.1.1", "type": "single", "difficulty": "medium",
      "question": "A software company's financial statements show net income of 24 million yen, equity of 200 million yen and total assets of 600 million yen. What are its ROE and ROA?",
      "options": ["ROE 4%, ROA 12%", "ROE 12%, ROA 4%", "ROE 12%, ROA 6%", "ROE 8%, ROA 4%"],
      "answer": [1],
      "explanation": "ROE = net income ÷ equity = 24 ÷ 200 = 12%. ROA = net income ÷ total assets = 24 ÷ 600 = 4%. Swapping the two denominators gives the tempting first option. Because total assets include liabilities, ROA is always lower than ROE when the company has debt." },
    { "id": "d6-q2", "skill": "6.1.1", "type": "single", "difficulty": "hard",
      "question": "A shop sells 2,500 units of a printer cartridge a year. Each order costs 800 yen to place and holding one unit in stock for a year costs 100 yen. What is the economic order quantity?",
      "options": ["400 units", "141 units", "100 units", "200 units"],
      "answer": [3],
      "explanation": "EOQ = √(2 × annual demand × cost per order ÷ holding cost per unit) = √(2 × 2,500 × 800 ÷ 100) = √40,000 = 200 units. Forgetting the factor 2 gives √20,000 ≈ 141 units. At 200 units, annual ordering cost (12.5 orders × 800 = 10,000 yen) equals annual holding cost (100 average units × 100 = 10,000 yen), which is the EOQ balance point." },
    { "id": "d6-q3", "skill": "6.1.1", "type": "single", "difficulty": "easy",
      "question": "A factory records defects in nine categories. The quality manager wants to see which few categories account for about 80% of all defects so that improvement work can focus on them. Which tool is most suitable?",
      "options": ["Pareto chart", "Scatter diagram", "Control chart", "Histogram"],
      "answer": [0],
      "explanation": "A Pareto chart sorts categories by size with a cumulative percentage line, so the vital few that make up most of the total stand out. A scatter diagram shows the correlation between two variables; a control chart tracks a process over time against control limits; a histogram shows the distribution of one measured variable, not categories ranked by contribution." },
    { "id": "d6-q4", "skill": "6.1.1", "type": "multi", "difficulty": "medium",
      "question": "An IT consultancy's balance sheet shows current assets 300, current liabilities 200, total liabilities 500 and equity 250 (million yen). Which TWO statements are correct? Select TWO.",
      "options": ["The current ratio is 150%", "The equity ratio is 50%", "The current ratio is about 66.7%", "The equity ratio is about 33.3%", "Net income for the year can be read directly from this balance sheet"],
      "answer": [0, 3],
      "explanation": "Current ratio = 300 ÷ 200 = 150%. Total assets = liabilities + equity = 500 + 250 = 750, so equity ratio = 250 ÷ 750 ≈ 33.3%. The 50% figure divides equity by liabilities instead of total assets, and 66.7% inverts the current ratio. Net income is an income-statement figure over a period, not part of the balance-sheet snapshot." },
    { "id": "d6-q5", "skill": "6.1.2", "type": "single", "difficulty": "medium",
      "question": "A maker of home bread machines, popular in Japan, starts selling the same model in Southeast Asian countries where it has never sold before. In Ansoff's growth matrix, which strategy is this?",
      "options": ["Market penetration", "Product development", "Market development", "Diversification"],
      "answer": [2],
      "explanation": "Selling an existing product in a new market is market development. Market penetration sells existing products more in existing markets; product development offers new products to existing markets; diversification offers new products in new markets. The product here is unchanged, which rules out the last two." },
    { "id": "d6-q6", "skill": "6.1.2", "type": "single", "difficulty": "medium",
      "question": "A sports-goods retailer has a strong brand (strength) but a small online store (weakness). Online sales of fitness equipment are growing fast (opportunity). The company decides to invest in its online store to catch the growing online demand. Which cross-SWOT category does this strategy fall into?",
      "options": ["S × O: use a strength to seize an opportunity", "W × T: minimise weaknesses and avoid threats", "S × T: use a strength to counter a threat", "W × O: overcome a weakness to take advantage of an opportunity"],
      "answer": [3],
      "explanation": "The action fixes the weak online store so that the company can benefit from growing online demand, which is weakness × opportunity. It is tempting to pick S × O because of the strong brand, but the strategy described invests in the weakness rather than exploiting the strength. No threat is involved, so S × T and W × T do not apply." },
    { "id": "d6-q7", "skill": "6.1.2", "type": "single", "difficulty": "easy",
      "question": "A food manufacturer wants to share sales and inventory data with its raw-material suppliers and distribution partners so that the whole chain can cut excess stock and shorten lead times. Which kind of system addresses this goal?",
      "options": ["CRM", "SCM", "SFA", "ERP"],
      "answer": [1],
      "explanation": "Supply chain management coordinates procurement, production, logistics and sales across companies to reduce inventory and lead time. ERP integrates processes inside one company, which is the tempting option but does not by itself span suppliers and distributors. CRM and SFA focus on customers and sales activities." },
    { "id": "d6-q8", "skill": "6.1.2", "type": "multi", "difficulty": "medium",
      "question": "A strategy team is preparing a briefing on frameworks. Which TWO statements are correct? Select TWO.",
      "options": ["3C analysis examines the customer (market), competitors and the company itself", "A cost leadership strategy concentrates on one narrow market segment", "Blue ocean strategy aims to create new, uncontested market space rather than compete in existing markets", "In PPM, the vertical axis is relative market share", "In the value chain, outbound logistics is a support activity"],
      "answer": [0, 2],
      "explanation": "3C stands for customer, competitor and company, and blue ocean strategy seeks uncontested markets. Concentrating on a narrow segment is a focus strategy; cost leadership targets the broad market. PPM's vertical axis is market growth rate (relative share is horizontal). Outbound logistics is a primary activity in Porter's value chain." },
    { "id": "d6-q9", "skill": "6.1.3", "type": "single", "difficulty": "medium",
      "question": "A hospital plans to replace its appointment system but does not yet know which products or cloud services exist and what they can do. Before writing its requirements specification, what should it send to vendors?",
      "options": ["An RFI (request for information)", "An RFP (request for proposal)", "A purchase order", "An acceptance inspection report"],
      "answer": [0],
      "explanation": "An RFI collects information about available products, technologies and vendors, which helps the hospital write realistic requirements. An RFP comes next and asks for concrete proposals and quotes against those requirements; sending it first is the tempting mistake. A purchase order and acceptance report belong to later contract and delivery stages." },
    { "id": "d6-q10", "skill": "6.1.3", "type": "single", "difficulty": "hard",
      "question": "An online retailer handles customers' personal information. Under Japan's Act on the Protection of Personal Information, which case is NOT treated as providing personal data to a third party, so the customers' prior consent is not required for that reason?",
      "options": ["Selling the customer list to an advertising company", "Giving delivery addresses to a contracted shipping company so that it can deliver the orders, under a contract that supervises its handling", "Sharing purchase histories with a partner company for that company's own marketing", "Publishing the names of customers who won a prize campaign without telling them in advance"],
      "answer": [1],
      "explanation": "Entrusting personal data to a contractor within the scope needed for outsourced work (委託), such as delivery, is not third-party provision, although the retailer must supervise the contractor. Selling the list, letting a partner use the data for its own purposes or publishing names are all provisions to third parties (or the public) that generally need consent." },
    { "id": "d6-q11", "skill": "6.1.3", "type": "single", "difficulty": "easy",
      "question": "The requirements list for a new expense system includes: (1) employees can attach receipt images, (2) every screen responds within 2 seconds, (3) the system is available 99.5% of business hours, (4) managers can approve claims from a smartphone. Which items are non-functional requirements?",
      "options": ["(1) and (4)", "(2) only", "(1), (2) and (3)", "(2) and (3)"],
      "answer": [3],
      "explanation": "Response time and availability describe how well the system works, so (2) and (3) are non-functional requirements. Attaching receipts and approving claims describe what the system does, so they are functional requirements, even when they mention a device such as a smartphone." },
    { "id": "d6-q12", "skill": "6.1.3", "type": "single", "difficulty": "hard",
      "question": "A device maker modifies an open-source program licensed under the GPL and ships it inside a product sold to customers. Which obligation applies?",
      "options": ["None, as long as the company does not charge separately for the software", "It must register the modified program as its own copyright with the Agency for Cultural Affairs", "It must make the source code of the modified program available to recipients under the GPL", "It must delete the original authors' copyright notices and replace them with its own"],
      "answer": [2],
      "explanation": "The GPL is a copyleft licence: anyone who distributes a modified version must provide the corresponding source code under the same licence. Bundling it in a product counts as distribution, whether or not the software is priced separately. Copyright needs no registration, and removing the original copyright notices would violate the licence." }
  ]
};
