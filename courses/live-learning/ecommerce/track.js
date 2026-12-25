/* E-commerce track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. People, companies and figures are fictional examples; fee rates are example values.
 * Rules are described as of 2025: general education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['E-commerce', 'EC · 電子商取引 (でんししょうとりひき) · selling goods and services online'],
        ['Own online shop', '自社EC (じしゃEC) · the brand’s own site, where it owns the customer data'],
        ['Marketplace (mall type)', 'モール型 (モールがた) · each seller runs its own store page inside the mall'],
        ['SKU', 'SKU · 在庫管理単位 (ざいこかんりたんい) · one stock item, e.g. size M in blue'],
        ['Cart abandonment', 'カゴ落ち (カゴおち) · a cart that never becomes an order'],
        ['Konbini payment', 'コンビニ払い (コンビニばらい) · pay cash at a convenience store with a payment number'],
        ['Cash on delivery', '代金引換 (だいきんひきかえ), 代引き · the carrier collects the money'],
        ['Deferred payment', '後払い (あとばらい) · pay after delivery; a provider takes the risk'],
        ['Point rebate', 'ポイント還元 (ポイントかんげん) · points given back on a purchase'],
        ['Redelivery', '再配達 (さいはいたつ) · a second delivery after nobody was home'],
        ['Seller disclosure', '特定商取引法に基づく表記 · seller name, address, fees, returns policy']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['CVR', 'orders ÷ sessions · often 1–3% for a general shop; compare by channel and device'],
        ['Cart abandonment', '1 − orders ÷ carts · around 70% is common; lower it with clear costs and short forms'],
        ['AOV', 'GMV ÷ orders · grow it with thresholds and bundles while CVR holds'],
        ['GMV', 'value of all orders before returns · not the same as revenue or profit'],
        ['CAC', 'marketing spend ÷ new customers · must be paid back by margin'],
        ['LTV', 'AOV × margin × orders a year × years · use margin, not revenue'],
        ['LTV : CAC', 'LTV ÷ CAC · 3 : 1 or more is a common target'],
        ['Return rate', 'returned ÷ shipped orders · low single digits in many categories, much higher in fashion'],
        ['Zero-result rate', 'searches with no results ÷ searches · track weekly and fix the top queries'],
        ['Contribution margin', 'price − goods − payment − shipping − marketing − returns, per order']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Storefront', 'web and app pages; headless when the front end talks to the back end by API · page views, sessions'],
        ['PIM', 'one record per product: attributes, text, images, prices · feeds site, marketplaces, ads'],
        ['Search', 'normalise → synonyms → match the index → rank · queries, clicks, zero results'],
        ['Cart & checkout', 'basket, address, delivery and payment choice · carts, checkout steps'],
        ['PSP', 'hosted fields, tokens, authorise, capture, refunds, payouts · payments, fees, disputes'],
        ['OMS', 'order states, allocation, cancellations, returns · orders, reservations'],
        ['WMS & carrier', 'stock locations, pick, pack, ship, tracking · stock, shipments'],
        ['CRM / CDP', 'one view per customer; emails and support · profiles, consent, segments'],
        ['Event stream → warehouse → BI', 'every event with time and ids · the source of every KPI']
      ]
    },
    {
      h: 'Payments, fraud and rules (as of 2025)',
      rows: [
        ['Authorise → capture → settle', 'hold the amount, claim it when shipping, get paid minus fees'],
        ['Token', 'stands for the card; card data stays with the PSP'],
        ['PCI DSS', 'card-brand security standard; hosted fields shrink the scope'],
        ['3-D Secure / SCA', 'the bank checks the cardholder; EU PSD2 SCA; required for online shops in Japan by end of March 2025'],
        ['Risk score', 'allow · review · decline; count fraud losses and lost good orders together'],
        ['Chargeback', 'a disputed payment pulled back by the issuer; keep delivery evidence'],
        ['Japan rules', 'tax-inclusive prices (総額表示) · 特商法 seller page · clear final confirmation screen · APPI for personal data']
      ]
    },
    {
      h: 'Japan market',
      rows: [
        ['Channels', 'own site + mall-type (楽天市場, Yahoo!ショッピング) + catalogue-type (Amazon.co.jp)'],
        ['Points', 'Rakuten Points, PayPay points, d POINT, Ponta, V Point; shoppers compare prices after points'],
        ['Sale events', 'campaign points are usually funded by the shop: check volume × margin'],
        ['Payment mix', 'cards lead; konbini, QR wallets, deferred payment, COD and carrier billing win the rest'],
        ['Delivery', 'time slots, redelivery, lockers and 置き配; the 2024 overtime cap made delivery tighter']
      ]
    }
  ],
  project: {
    title: 'Launch plan and KPI model for a small online shop in Japan',
    intro: 'You advise Hoshi Tea, a fictional tea brand that will open an online shop in Japan. Build a one-page launch plan with its unit economics, systems map, payment mix and a KPI dashboard design, using the methods from all four levels.',
    steps: [
      '<b>Unit economics.</b> For a ¥4,000 (before tax) gift box with ¥1,400 product cost, list every cost of one order (payment, shipping, packing, marketing, returns) and compute the contribution margin.',
      '<b>Funnel and revenue.</b> Assume 15,000 sessions a month, a CVR and an AOV, and compute monthly revenue = sessions × CVR × AOV. Say which lever you would pull first and why.',
      '<b>Channels.</b> Choose own site and/or marketplaces for year one. Compare the margin per order per channel with example fee and point rates.',
      '<b>Systems map.</b> Draw storefront, PIM, search, checkout, PSP, OMS, WMS, carrier, CRM and the event stream. Mark what you buy as a service and what you build.',
      '<b>Payments and delivery.</b> Pick the payment methods (cards with 3-D Secure, konbini, a QR wallet, deferred payment) and delivery options, and describe the konbini order states.',
      '<b>Risk and rules.</b> Write the checkout checklist: tax-inclusive prices, 特商法 page, final confirmation screen, consent, hosted card fields, a fraud policy (allow / review / decline).',
      '<b>KPI dashboard.</b> Define CVR, AOV, CAC, LTV, LTV : CAC and return rate: formula, source events, target and owner.'
    ],
    starter: [
      '# Hoshi Tea · launch plan (fill in)',
      '## 1. One order',
      'price ¥4,000 · goods ¥1,400 · payment ? · shipping ? · marketing ? · returns ?',
      'contribution margin = ?',
      '## 2. Funnel',
      'sessions 15,000 · CVR ?% · AOV ¥? → revenue ¥?',
      '## 3. Channels (margin per order)',
      'own site ¥? · marketplace ¥? (example rates)',
      '## 4. Systems map: (diagram)',
      '## 5. Payments & delivery: methods, konbini states',
      '## 6. Rules & fraud checklist',
      '## 7. KPI table: formula · events · target · owner'
    ].join('\n'),
    done: [
      'Every cost of one order is listed and the contribution margin is positive, or you explain how to make it positive',
      'Revenue is computed from sessions × CVR × AOV with your stated assumptions',
      'At least two channels are compared on margin per order, including fees and points',
      'The systems map shows where each KPI’s events come from',
      'The konbini flow includes “awaiting payment”, the deadline and the auto-cancel',
      'The checklist covers prices, seller page, final confirmation, card security, consent and fraud',
      'Each KPI has a formula, a source, a target and an owner'
    ],
    stretch: [
      'Add an LTV : CAC estimate for gift buyers vs regular tea drinkers, and say which group to target first.',
      'Model a points ×10 sale: the volume needed for the sale week to beat a normal week.',
      'Design an A/B test for a “goes well with” widget: metric, guardrails and sample size.'
    ]
  }
};
