/* Payments & Cards track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Domain track: JP/EN glossary, KPI table, systems & data, plus process and risk sections. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Issuer', 'イシュアー（カード発行会社）· gives the card and approves payments'],
        ['Acquirer', 'アクワイアラー（加盟店契約会社）· signs up shops and pays them'],
        ['Card network (scheme)', '国際ブランド · rules, routing, clearing and settlement'],
        ['PSP', '決済代行会社 · checkout, one contract, connections to acquirers'],
        ['Merchant discount rate (MDR)', '加盟店手数料 · share of each sale the shop pays'],
        ['Interchange', 'インターチェンジフィー · paid by the acquirer to the issuer'],
        ['Authorisation · capture', 'オーソリ · 売上確定 · the hold, then the final amount'],
        ['Chargeback', 'チャージバック · a payment reversed by the issuer after a dispute'],
        ['Token', 'トークン · a stand-in for the card number'],
        ['Konbini payment', 'コンビニ払い · pay an online order in cash at a convenience store']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Approval rate', 'approved ÷ attempts · high 80s to mid 90s % online, watch by issuer and acquirer'],
        ['Cost of acceptance', '(fees + fraud + dispute fees) ÷ volume · falling, explained by card mix'],
        ['Fraud rate', 'fraud losses ÷ volume, in bps · low and stable, read with approvals'],
        ['Chargeback ratio', 'chargebacks ÷ sales · well under the network monitoring thresholds'],
        ['p95 latency', 'slowest 5% of payment calls · under about a second'],
        ['Match rate', 'reconciled items ÷ all items · near 100%, no old breaks']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Checkout / hosted fields', 'collects card data for the PSP · keeps the shop out of PCI scope'],
        ['Token vault', 'card number ↔ token · the only place that may detokenise'],
        ['Risk engine', 'scores each payment · features, scores, reason codes'],
        ['Router', 'picks the acquirer · cost, approval rate, health'],
        ['Ledger', 'double-entry record of every amount · balances, fees, payouts'],
        ['Settlement and reconciliation', 'reads acquirer files · matches orders, files and bank']
      ]
    },
    {
      h: 'Payment life cycle',
      rows: [
        ['Authorise', 'seconds · the issuer approves and holds the amount'],
        ['Capture', 'at shipping or check-out · the final amount to claim'],
        ['Clear', 'that night · sale records go acquirer → network → issuer'],
        ['Settle', 'next day or so · net money moves between banks'],
        ['Pay out', 'on the contract date · the shop gets sales minus fees'],
        ['Dispute', 'weeks later · chargeback, representment, arbitration']
      ]
    },
    {
      h: 'Risk and rules',
      rows: [
        ['PCI DSS', 'card data security standard · use hosted fields and tokens'],
        ['EMV 3-D Secure', 'issuer authentication online · liability shift; asked for in Japan'],
        ['AML / KYC', 'know your merchants · ownership, goods, sanctions'],
        ['Installment Sales Act (割賦販売法)', 'Japan · card data protection, acquirer registration, merchant screening'],
        ['Payment Services Act (資金決済法)', 'Japan · prepaid instruments and funds transfer, so most QR wallets']
      ]
    }
  ],
  project: {
    title: 'A payments health report for an online shop',
    intro: 'You are the payments analyst for a fictional Japanese online shop. Using one month of made-up data, you write a one-page health report that explains the fees, finds the money leaks and recommends three actions.',
    steps: [
      '<b>Make the data.</b> Invent one month: 10,000 attempts with approved, soft and hard declines, an average order value, an MDR, fraud losses, chargebacks by reason and a settlement file total.',
      '<b>Explain the fee.</b> For one typical sale, split the MDR into interchange, scheme fees and the acquirer margin, as in the lesson.',
      '<b>Compute the KPIs.</b> Approval rate, cost of acceptance, fraud bps, chargeback ratio and match rate, each with its formula.',
      '<b>Reconcile one day.</b> Match five orders to a settlement file and a bank deposit, and list every break with a likely cause.',
      '<b>Find the leaks.</b> Name the three biggest sources of lost money: declines, fees, fraud, disputes or breaks, with a yen amount for each.',
      '<b>Recommend.</b> Write three actions (for example smart retries, network tokens, 3DS bands, a clearer descriptor) with the expected gain and how you will measure it.'
    ],
    starter: 'A one-page report (notes or a spreadsheet): data table, fee split, KPI table, one reconciliation, three leaks and three actions.',
    done: [
      'Every number comes from your data table and the sums check out',
      'The fee split adds up to the MDR in yen',
      'All five KPIs are shown with their formulas',
      'Each recommended action has an expected gain in yen and a KPI to measure it'
    ],
    stretch: [
      'Compare two PSP offers (blended vs interchange++) on your card mix and work out the payback of switching',
      'Add the Japanese checkout mix (cards, QR, konbini) and estimate the orders lost without local methods',
      'Write a short incident playbook for an acquirer outage, with the alert rule and the failover action'
    ]
  }
};
