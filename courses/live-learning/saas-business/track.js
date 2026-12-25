/* SaaS Business track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Figures are fictional examples; benchmarks are common rules of thumb, not laws. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['SaaS', 'SaaS（サース）· software rented over the internet for a recurring fee'],
        ['MRR / ARR', '月次経常収益 / 年間経常収益 · monthly / yearly value of active subscriptions'],
        ['Churn', '解約（チャーン）· customers or revenue lost when customers cancel'],
        ['Expansion / contraction', 'アップセル / ダウングレード · existing customers pay more / less'],
        ['CAC', '顧客獲得コスト · sales and marketing spend per new customer'],
        ['LTV', '顧客生涯価値 · gross profit a customer brings over its life'],
        ['Deferred revenue', '前受収益 · billed or paid, not yet delivered'],
        ['Customer success', 'カスタマーサクセス · team that drives adoption, renewal and expansion'],
        ['Ringi', '稟議 · written proposal approved by several managers before a purchase'],
        ['Qualified invoice', '適格請求書 · invoice with the seller’s registration number (Japan, since Oct 2023)']
      ]
    },
    {
      h: 'KPIs: formula · what good looks like',
      rows: [
        ['Net new MRR', 'new + expansion − contraction − churn · positive and steady'],
        ['Quick ratio', '(new + expansion) ÷ (contraction + churn) · above 4 is very healthy'],
        ['GRR', '(start − contraction − churn) ÷ start · around 90%+ for mid-market and enterprise'],
        ['NRR', 'GRR + expansion ÷ start · above 100%: the base grows by itself'],
        ['CAC payback', 'CAC ÷ (MRR per customer × gross margin) · 12 months or less for SMB'],
        ['LTV:CAC', 'LTV ÷ CAC · 3 or more'],
        ['Gross margin', '(revenue − cost of revenue) ÷ revenue · often 70–80%+ for SaaS'],
        ['Rule of 40', 'growth % + profit margin % · 40 or more'],
        ['Burn multiple', 'net burn ÷ net new ARR · under 1 is efficient']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['CRM', 'Leads, deals, accounts · source of bookings and pipeline'],
        ['Subscription billing', 'Plans, prices, invoices, proration, dunning · source of MRR'],
        ['Usage metering', 'Counts units per customer for usage pricing · events'],
        ['Payments', 'Card and bank transfers, failed-payment retries · transactions'],
        ['Accounting / ERP', 'Revenue recognition, deferred revenue, ledgers · journal entries'],
        ['Product analytics', 'Activation, feature use, health scores · user events'],
        ['BI / warehouse', 'Joins billing, CRM and usage for the MRR bridge and cohorts']
      ]
    },
    {
      h: 'Pricing models',
      rows: [
        ['Per seat', 'Simple and predictable; can block adoption'],
        ['Usage-based', 'Follows value; harder to budget'],
        ['Tiered', 'Good / better / best packages with limits'],
        ['Hybrid', 'Platform fee + usage or credits; common for AI features'],
        ['Freemium', 'Free plan with limits; needs a clear upgrade trigger']
      ]
    },
    {
      h: 'Selling in Japan: checklist',
      rows: [
        ['Language', 'Japanese UI, documents, contracts and support'],
        ['Buying process', 'Ringi-ready materials; budgets set for an April fiscal year at many firms'],
        ['Payment', 'Invoice and bank transfer, yearly, with qualified invoices'],
        ['Trust', 'Audit reports, data in Japan if asked, ISMAP for government'],
        ['Channel', 'System integrators and resellers (販売代理店); plan their margin']
      ]
    }
  ],
  project: {
    title: 'Monthly SaaS Health Report for a Fictional Company',
    intro: 'You are the new RevOps analyst at “Hoshizora Forms”, a fictional form-builder SaaS. Turn one quarter of subscription data into a one-page health report with a clear recommendation for the leadership team.',
    steps: [
      '<b>Set the data.</b> Write down a small data set: 3 plans with prices, customers at the start of July, and for July–September the new, expansion, contraction and churn MRR. Add sales and marketing spend and gross margin.',
      '<b>Build the MRR bridge.</b> For each month: start + new + expansion − contraction − churn = end. Show net new MRR and the quick ratio.',
      '<b>Retention.</b> Take the July cohort and work out GRR and NRR for the quarter. Split it by SMB and mid-market.',
      '<b>Unit economics.</b> Work out CAC, CAC payback and LTV:CAC from the quarter’s spend and new customers.',
      '<b>Health checks.</b> Add gross margin, Rule of 40 (with a growth and margin you state) and runway.',
      '<b>Find one problem.</b> Point to the weakest number, explain the likely cause and who owns it.',
      '<b>Recommend.</b> Propose one action with a target and a trigger to review it.'
    ],
    starter: 'A one-page report (document or spreadsheet): a data table, the MRR bridge for three months, a KPI table with formulas, one chart, and five lines of recommendation.',
    done: [
      'Every month’s bridge adds up from start to end MRR',
      'GRR is 100% or less and NRR is calculated from the starting cohort only',
      'CAC payback and LTV use gross profit, not revenue',
      'One-off fees are kept out of MRR',
      'The recommendation names an owner, a target and a review date'
    ],
    stretch: [
      'Add a Japanese version of the one-page summary for a Japanese board member',
      'Model an AI feature with an allowance and overage price, and show its effect on gross margin',
      'Add a deferred revenue schedule for one annual contract'
    ]
  }
};
