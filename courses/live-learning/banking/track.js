/* Banking track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons. People, companies and figures are fictional examples; Japan facts are structural, as of 2026.
 * General education, not legal or financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Deposit', '預金 yokin · money customers hold at the bank; a liability for the bank'],
        ['Loan', '貸出金 kashidashikin · money lent to customers; the bank\'s main asset'],
        ['Net interest income', '資金利益 shikin rieki · interest earned minus interest paid'],
        ['Fee income', '役務取引等利益 ekimu torihikitou rieki · income from services'],
        ['Credit costs', '与信関係費用 yoshin kankei hiyou · provisions and write-offs for bad loans'],
        ['Loan-loss allowance', '貸倒引当金 kashidaore hikiatekin · money set aside for expected losses'],
        ['Non-performing loan', '不良債権 furyou saiken · 90+ days late or unlikely to pay'],
        ['Journal entry / ledger', '仕訳 shiwake / 元帳 motochou · double-entry records'],
        ['Identity verification', '本人確認 honnin kakunin · the first step of KYC'],
        ['Credit transfer', '振込 furikomi · sending money to another account']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['NIM', 'NII ÷ interest-earning assets · higher is better; about 1% is thin, 3%+ is wide'],
        ['Cost-income ratio (OHR)', 'Expenses ÷ revenue · lower is better; under 50% is lean, 60%+ is common for regional banks'],
        ['NPL ratio', 'Non-performing loans ÷ total loans · lower is better; under 2% is healthy'],
        ['ROE', 'Net profit ÷ equity · above the cost of capital (often put around 8–10%)'],
        ['Loan-to-deposit (預貸率)', 'Loans ÷ deposits · balanced; very high means reliance on market funding'],
        ['Capital ratio (自己資本比率)', 'Capital ÷ risk-weighted assets · above the minimum (8% international, 4% domestic standard) with a buffer'],
        ['Expected loss', 'PD × LGD × EAD · covered by pricing and provisions']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Core banking (勘定系)', 'System of record · CIF, deposit and loan accounts, general ledger'],
        ['Channels (チャネル系)', 'Branch, ATM, internet and app, partner APIs · no balances of their own'],
        ['Integration layer', 'API gateway, ESB, queues · security, routing, format conversion'],
        ['External links (対外系)', 'Payments hub to Zengin, card networks, SWIFT · payment messages'],
        ['Data & analytics (情報系)', 'Data warehouse, regulatory reports, risk models · copies of core data'],
        ['AML monitoring', 'Screening and transaction monitoring · alerts, cases, STRs'],
        ['End-of-day batch', 'Interest accrual, fees, GL posting, statements, business-date change']
      ]
    },
    {
      h: 'Money flows',
      rows: [
        ['Balance sheet', 'Assets (loans, securities, cash) = liabilities (deposits, borrowing) + equity'],
        ['Profit chain', 'NII + fees = revenue − expenses = pre-provision profit − credit costs = pretax profit'],
        ['Double entry', 'Cash deposit: Dr cash / Cr customer deposit · debits always equal credits'],
        ['Clearing vs settlement', 'Exchange payment messages · then move money between central-bank accounts'],
        ['Netting', 'Settle only each bank\'s net position: far less liquidity than paying gross']
      ]
    },
    {
      h: 'Risk & regulation (structure, as of 2026)',
      rows: [
        ['Credit risk', 'Borrowers not repaying · PD, LGD, EAD; provisions for expected, capital for unexpected'],
        ['Liquidity risk', 'Deposits leaving faster than assets can be sold · cash and securities buffers'],
        ['Basel III', 'Capital against risk-weighted assets; international banks: CET1 4.5%, total 8%, plus buffers'],
        ['KYC / AML', 'Verify identity and beneficial owner, rate risk, monitor transactions, report suspicious ones'],
        ['Japan AML law', 'Act on Prevention of Transfer of Criminal Proceeds (犯罪収益移転防止法)'],
        ['Model risk', 'Validate, explain, test for bias, monitor drift, keep human sign-off']
      ]
    },
    {
      h: 'Japan context',
      rows: [
        ['Bank types', 'Megabank groups · regional banks (地銀) · shinkin banks and credit co-ops · internet banks · a postal bank'],
        ['Authorities', 'FSA (金融庁) supervises · Bank of Japan runs policy and BOJ-NET · deposit insurance up to ¥10 million'],
        ['Rates', 'Near-zero and negative rates squeezed NIM; negative rates ended March 2024'],
        ['Payments', 'Zengin system for domestic transfers; More Time 24/7 at participating banks since 2018'],
        ['IT', 'Mainframe cores, shared (joint-use) systems, careful cut-overs on long weekends'],
        ['Peaks', 'Payday (often the 25th), month-end and 五十日 days drive transfer volumes']
      ]
    }
  ],
  project: {
    title: 'A one-page health check for a regional bank',
    intro: 'You are advising Asahigawa Bank (fictional), a regional bank, before its board meeting. Using its summary figures, build a one-page health check: KPIs with a short reading, a sketch of its systems, and three recommendations.',
    steps: [
      '<b>Compute the KPIs.</b> From the starter figures, work out NIM, cost-income ratio, NPL ratio, ROE (30% tax), loan-to-deposit ratio and the capital ratio.',
      '<b>Read them.</b> Mark each KPI good / watch / weak against the cheat-sheet guide, and write one sentence on what the six say together.',
      '<b>Stress the loans.</b> Compute expected loss for the two loan segments, then double the PDs. Compare the stressed loss with provisions and pre-provision profit.',
      '<b>Sketch the systems.</b> Draw channels, integration layer, core (勘定系), external links (対外系) and data (情報系), and mark the two biggest risks you see.',
      '<b>Recommend.</b> Write three recommendations with a reason and a first step each, for example on costs, the core system or credit concentration.',
      '<b>Fit it on one page.</b> Headline first, numbers in a small table, recommendations last; English or Japanese.'
    ],
    starter: [
      '# Asahigawa Bank (fictional) · ¥ billion, one year',
      'Total assets 2,000 (all interest-earning) · loans 1,300 · deposits 1,700 · equity 120',
      'Interest earned 26.0 · interest paid 4.0 · fees 7.0 · expenses 22.0 · credit costs 3.0',
      'Non-performing loans 39 · capital 90 · risk-weighted assets 1,000',
      'Loan segments: mortgages EAD 700, PD 0.5%, LGD 20% · SME EAD 600, PD 3%, LGD 45%',
      'Provisions held 9.0',
      'Systems: 1990s mainframe core, own data centre, app launched 2021, AML rules only'
    ].join('\n'),
    done: [
      'Six KPIs computed with formulas shown (check: NIM 1.10%, cost-income 75.9%, NPL 3.0%, ROE 2.3%)',
      'Each KPI marked good / watch / weak with a one-line reason',
      'Expected loss and stressed loss computed (check: EL 8.8, stressed 17.6 vs provisions 9.0)',
      'A system sketch with the five layers and two marked risks',
      'Three recommendations, each with a reason and a first step, on one page'
    ],
    stretch: [
      'Add a rate scenario: +0.25 pt on floating loans, +0.05 pt on deposits; recompute NII and NIM.',
      'Compare with a fictional peer and show where Asahigawa ranks on each KPI.',
      'Translate the page into Japanese using the glossary terms.'
    ]
  }
};
