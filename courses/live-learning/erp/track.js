/* ERP Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Vendor-neutral; product names are examples only. Companies in the project are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['ERP', 'One integrated system for selling, buying, making, storing, paying and reporting'],
        ['Module', 'Screens and rules for one area (sales, purchasing, finance …) on shared data'],
        ['Master data', 'Long-lived records reused by many documents: customer, material, supplier, account'],
        ['Transaction', 'A dated event: order, delivery, invoice, payment; posted documents are reversed, never edited'],
        ['Configuration', 'Settings the vendor provides, such as terms, document types, account determination'],
        ['One database', 'One posting updates stock, finance and sales at once, all or nothing']
      ]
    },
    {
      h: 'Process flows',
      rows: [
        ['Order to cash', 'Quote → sales order (credit check) → delivery (goods issue) → invoice → payment (clearing)'],
        ['Procure to pay', 'Requisition → PO → goods receipt → supplier invoice (three-way match) → payment run'],
        ['Record to report', 'Event → journal → ledger → trial balance → statements → period close'],
        ['Plan to produce', 'Demand → MRP → work orders and purchase requisitions → production → goods receipt']
      ]
    },
    {
      h: 'Journals posted by events',
      rows: [
        ['Goods receipt (purchase)', 'Dr Inventory · Cr GR/IR'],
        ['Supplier invoice', 'Dr GR/IR · Cr Payables'],
        ['Goods issue (delivery)', 'Dr Cost of sales · Cr Inventory'],
        ['Billing', 'Dr Receivables · Cr Revenue (plus tax)'],
        ['Customer payment', 'Dr Bank · Cr Receivables'],
        ['Supplier payment', 'Dr Payables · Cr Bank']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['DSO', 'Receivables ÷ revenue × days · close to your payment terms'],
        ['Days to close', 'Working days after period end until final numbers · trending down, often under a week'],
        ['First-time match rate', 'Supplier invoices matched without manual work ÷ all · high and rising'],
        ['Inventory turns', 'Cost of sales ÷ average inventory · higher means less cash tied up'],
        ['Master data quality', 'Records passing checks (no duplicates, required fields) ÷ all · near 100%'],
        ['Interface errors', 'Messages in the error queue per day · low, and none older than a day']
      ]
    },
    {
      h: 'Systems & data around the ERP',
      rows: [
        ['EDI', 'Standard messages with trading partners, often in batches'],
        ['APIs', 'Real-time calls from web shops, apps and other systems'],
        ['Middleware / iPaaS', 'A hub for mapping, routing, retries, logs and alerts'],
        ['MDM', 'Master data management: owners, workflows and quality rules for masters'],
        ['Data warehouse / BI', 'Reporting across ERP and other systems'],
        ['Examples of ERP products', 'SAP S/4HANA, Oracle, Microsoft Dynamics 365, Odoo …, named only as examples']
      ]
    },
    {
      h: 'JP / EN glossary',
      rows: [
        ['基幹システム kikan shisutemu', 'Core business system (often means the ERP)'],
        ['受注 / 出荷 / 請求 / 入金', 'Order received / shipment / billing / payment received'],
        ['発注 / 入荷 / 支払', 'Purchase order / goods receipt / payment to supplier'],
        ['仕訳 shiwake', 'Journal entry'],
        ['月次決算 getsuji kessan', 'Monthly close'],
        ['マスタ masuta', 'Master data'],
        ['アドオン / 帳票', 'Custom add-on / business form'],
        ['本番移行 honban ikou', 'Cut-over to production']
      ]
    }
  ],
  project: {
    title: 'ERP blueprint for a small company',
    intro: 'Design the ERP basics for a fictional bakery chain, Komugi Bakery (one central kitchen, 8 shops, 60 staff). You will not install software: you will write the one-page blueprint a project team would start from. It brings together modules, master data, flows, journals and a go-live plan.',
    steps: [
      '<b>Scope.</b> List the modules for phase 1 and one module that can wait, with a reason each.',
      '<b>Master data.</b> Name the 5 most important master records, 3 key fields each, and an owner for each.',
      '<b>Flows.</b> Draw procure to pay for flour and order to cash for a café customer, document by document.',
      '<b>Journals.</b> Write the journal entry each event in your two flows should post.',
      '<b>Gaps.</b> Write three requests from the shops and decide adopt / configure / extend / modify for each.',
      '<b>Migration.</b> Say what you will migrate (and what not) and how you will reconcile it.',
      '<b>Go-live.</b> Write five go / no-go criteria and a one-day cut-over timeline.'
    ],
    starter: [
      '# Komugi Bakery · ERP blueprint',
      '## Scope (phase 1 / later)',
      '- ',
      '## Master data (record · key fields · owner)',
      '- ',
      '## Flows',
      '- P2P flour: requisition → …',
      '- O2C café order: …',
      '## Journals',
      '- ',
      '## Gaps (request · decision · why)',
      '- ',
      '## Migration (move / leave · how to reconcile)',
      '- ',
      '## Go-live (criteria · timeline)',
      '- '
    ].join('\n'),
    lang: 'notes',
    done: [
      'Every module in scope has a business reason',
      'Each master record has an owner',
      'Both flows list every document in order',
      'Every journal entry balances (debits = credits)',
      'Each gap has one of the four decisions and a reason',
      'The migration plan reconciles counts and values',
      'Go / no-go criteria are measurable'
    ],
    stretch: [
      'Add a recipe (bill of material) for one bread and work out its standard cost.',
      'Design a monitor for an EDI link with a large supermarket customer.',
      'Write a one-paragraph incident plan for a wrong price in the material master.'
    ]
  }
};
