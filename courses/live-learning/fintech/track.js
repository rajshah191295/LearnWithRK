/* FinTech & Digital Banking track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Laws as of 2026, by structure only. People, companies and figures are fictional examples.
 * General education, not legal or financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Neobank', 'ネオバンク · a bank that lives in an app, often on a partner bank\'s licence'],
        ['Embedded finance', '組込型金融 · finance offered inside a non-financial brand\'s app'],
        ['BaaS (banking as a service)', 'BaaS · a licensed bank\'s services sold as APIs to other firms'],
        ['Buy now, pay later', '後払い (BNPL) · a purchase split into parts, mostly paid for by the merchant'],
        ['Interchange', 'インターチェンジフィー · the card issuer side\'s share of the merchant fee'],
        ['eKYC', 'オンライン本人確認 (eKYC) · identity checks done online'],
        ['Funds transfer service', '資金移動業 · moving money for customers; three types by transfer size'],
        ['Prepaid payment instrument', '前払式支払手段 · stored value that can be spent but not cashed out'],
        ['Electronic payment agency', '電子決済等代行業 · reaching bank accounts by API for a customer'],
        ['Cashless ratio', 'キャッシュレス決済比率 · cashless payments ÷ private consumption']
      ]
    },
    {
      h: 'Unit economics',
      rows: [
        ['Contribution per user', 'ARPU − cost to serve (Tsubame: ¥750 − ¥450 = ¥300 a month)'],
        ['CAC', 'Spend to win customers ÷ new active customers'],
        ['Payback', 'CAC ÷ monthly contribution; good: under 12 months for many consumer apps'],
        ['LTV', 'Monthly contribution ÷ monthly churn (simple form, no discounting)'],
        ['LTV : CAC', '3 or more is a common rule of thumb; check by channel and cohort'],
        ['Take rate', 'Your revenue ÷ the volume through you; always say which volume']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Active rate', 'Active ÷ all customers · rising, with one fixed definition of "active"'],
        ['Primary share', 'Primary accounts ÷ active · the biggest driver of ARPU'],
        ['Step conversion', 'Next funnel step ÷ this step · fix the biggest leak first'],
        ['Fraud loss (bp)', 'Fraud losses ÷ card spend × 10,000 · low and stable, against a target'],
        ['Contacts per 1,000 active', 'Support contacts × 1,000 ÷ active users · falling month by month'],
        ['Precision / recall', 'Fraud caught ÷ alerts / fraud caught ÷ all fraud · both up, alerts within capacity']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Brand app', 'Screens and customer relationship · profiles, consents, events'],
        ['BaaS API and auth service', 'Accounts, cards, approve or decline · requests, decisions, time per hop'],
        ['Ledger', 'Every balance in double entry · postings, holds, idempotency keys'],
        ['Fraud engine and KYC vendor', 'Scores payments, checks IDs · scores, reasons, alerts, cases'],
        ['Card processor and network', 'Card messages and settlement files · authorisations, clearing records'],
        ['Data warehouse', 'KPIs, reports, reconciliation · events from every system']
      ]
    },
    {
      h: 'Japan context (as of 2026)',
      rows: [
        ['Supervisors', 'FSA (金融庁) for most finance · METI for the Installment Sales Act'],
        ['Payment Services Act', 'Prepaid instruments, funds transfer, crypto assets, stablecoins (since June 2023)'],
        ['Prepaid deposit', 'Half the unused balance on each base date (end of March, end of September), once over ¥10 million'],
        ['AML law', 'Act on Prevention of Transfer of Criminal Proceeds (犯罪収益移転防止法)'],
        ['Market', 'Cashless ratio 42.8% in 2024 (METI) · code payments and points ecosystems'],
        ['Recent changes', 'Digital salary payment since April 2023 · funds transfer firms can join Zengin since 2022']
      ]
    }
  ],
  project: {
    title: 'A launch memo for an embedded card',
    intro: 'Sakura Systems (fictional) runs a travel booking app with 2 million members and wants its own branded card through a BaaS partner. Write a two-page launch memo: unit economics, a system sketch, the licence and partner set-up, KPIs and the top risks.',
    steps: [
      '<b>Revenue per active user.</b> From the starter figures, work out yearly interchange and subscription revenue per active cardholder, and the contribution after costs.',
      '<b>CAC, payback and LTV.</b> Compute CAC, simple payback and LTV : CAC, and say whether the plan is worth funding.',
      '<b>Take rate.</b> Show who keeps what from a ¥10,000 payment (network side, partner bank, BaaS, Sakura) and Sakura\'s take rate.',
      '<b>System sketch.</b> Draw the boxes from the architecture lesson and mark who owns each one, the time limit and the fallback on the payment path.',
      '<b>Licence and partners.</b> State which firm holds the licence, who does KYC and AML, and which features would need a different licence later.',
      '<b>KPIs and risks.</b> Pick five KPIs with targets and owners, and list four risks with a control each (include a reconciliation break).'
    ],
    starter: [
      '# Sakura Systems travel card (fictional) · one year',
      'Members 2,000,000 · cardholders at 15% · active 60% of cardholders',
      'Card spend per active cardholder ¥600,000 a year · Sakura share of interchange 1.0%',
      'Premium plan ¥600 a month, taken by 10% of active cardholders',
      'Cost to serve ¥3,000 per active cardholder a year (BaaS fees, support, fraud)',
      'Marketing ¥540M to win the first year\'s active cardholders · monthly churn 1.5%',
      'Payment split on ¥10,000: merchant fee ¥300 · network side ¥100 · bank ¥40 · BaaS ¥60 · Sakura ¥100'
    ].join('\n'),
    done: [
      'Revenue and contribution per active cardholder shown with formulas (check: ¥6,000 + ¥720 − ¥3,000 = ¥3,720 a year)',
      'CAC, payback and LTV : CAC computed (check: 180,000 active · CAC ¥3,000 · payback about 10 months · LTV ¥20,667 · 6.9×)',
      'A payment split that adds up to the ¥300 merchant fee, with Sakura\'s take rate of 1.0%',
      'A system sketch with owners, time limits and fallbacks',
      'Five KPIs with targets and owners, and four risks with controls'
    ],
    stretch: [
      'Stress the plan: churn doubles to 3% and interchange share falls to 0.8%. Is it still worth funding?',
      'Add a foreign-currency feature and estimate its FX revenue; check which licence questions it raises.',
      'Write the memo\'s one-paragraph summary in Japanese using the glossary.'
    ]
  }
};
