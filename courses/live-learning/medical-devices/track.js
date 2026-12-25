/* Medical Devices track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; standards and Japan facts are structural, as of 2026.
 * General education, not regulatory or legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Medical device', '医療機器 iryō kiki · used to diagnose, prevent, monitor or treat, mainly by physical means'],
        ['Intended use', '使用目的 shiyō mokuteki · what the device is for, for whom, by whom, where'],
        ['Marketing authorization holder', '製造販売業者 seizō hanbai gyōsha · the company responsible on the Japanese market'],
        ['Notification / certification / approval', '届出 todokede / 認証 ninshō / 承認 shōnin · the three routes in Japan'],
        ['Quality management system', '品質マネジメントシステム · documented way of working (ISO 13485)'],
        ['Risk management', 'リスクマネジメント · hazard → hazardous situation → harm (ISO 14971)'],
        ['Complaint', '苦情 kujō · a report that a marketed device fell short'],
        ['Recall / field correction', '回収 kaishū / 改修 kaishū · taking back or fixing devices in the field'],
        ['Post-market surveillance', '市販後調査 · watching devices in use'],
        ['Unique device identifier', 'UDI · device identifier (model) + production identifier (lot, serial)']
      ]
    },
    {
      h: 'Classes and routes',
      rows: [
        ['Japan', 'Class I (一般) · II (管理) · III and IV (高度管理): notification, certification or approval'],
        ['United States', 'Class I, II, III; most Class II need a 510(k), most Class III a PMA'],
        ['European Union', 'Class I, IIa, IIb, III under the MDR; a notified body assesses above the lowest class'],
        ['Rule of thumb', 'More invasive, longer contact, active, worse failure → higher class, more evidence']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Complaint rate', 'Complaints ÷ units sold × 1,000,000 · low and stable, trended by type'],
        ['CAPA cycle time', 'Days from open to closed effective · within target (e.g. ≤ 90), no very old ones'],
        ['First-pass yield', 'Passed first time ÷ built · high (e.g. ≥ 97%) and stable'],
        ['On-time delivery', 'On-time orders ÷ all orders · ≥ 95% for consumables'],
        ['Field failure rate', 'Failures ÷ units in use per year · low and falling'],
        ['Late reportability decisions', 'Late decisions ÷ all decisions · close to 0%']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['PLM', 'Design data, parts lists, drawings, software versions, design history'],
        ['eQMS', 'Documents, training, change control, CAPA, complaints, audits'],
        ['MES', 'Work orders, in-process checks, device history records'],
        ['ERP', 'Orders, stock, lots, shipments: the lot-to-customer trace'],
        ['CRM and service', 'Installed base, visits, service calls that may be complaints'],
        ['RIM', 'Submissions and registrations per country and version']
      ]
    },
    {
      h: 'Standards to know',
      rows: [
        ['ISO 13485', 'Quality management systems for medical devices'],
        ['ISO 14971', 'Risk management for medical devices'],
        ['IEC 62304', 'Software life-cycle processes; safety classes A, B, C'],
        ['IEC 62366-1', 'Usability engineering for medical devices'],
        ['IEC 60601 series', 'Safety and essential performance of medical electrical equipment']
      ]
    }
  ],
  project: {
    title: 'Market-entry and quality plan for a connected device',
    intro: 'You advise Hoshi Health (fictional), which wants to launch a connected home infusion pump in Japan and one other market. Build a short plan that a product team could act on: class and route, top risks, systems and data, and the KPIs to watch after launch.',
    steps: [
      '<b>Intended use.</b> Write one paragraph: what the pump does, for which patients, who uses it, and where.',
      '<b>Classify.</b> Make a table with one row per market: class, route (e.g. 届出 / 認証 / 承認), who reviews, rough time.',
      '<b>Risks.</b> List five hazard → hazardous situation → harm chains, score them (severity × probability) and give controls in the right order.',
      '<b>Cybersecurity.</b> Name two threats to the connected pump and three controls; say what goes in the SBOM.',
      '<b>Systems.</b> Draw the six systems (PLM, eQMS, MES, ERP, CRM, RIM) and mark the data flows for complaints and lot trace.',
      '<b>KPIs.</b> Pick five KPIs with exact formulas, owners and targets for the first year.',
      '<b>Japan.</b> Say who the MAH will be and how the device will be paid for (own price or procedure fee).'
    ],
    starter: [
      '# Hoshi Health home pump plan (fictional)',
      '## Intended use',
      '- ...',
      '## Class and route',
      '| Market | Class | Route | Reviewer | Time |',
      '## Top risks (S × P → controls)',
      '1. ...',
      '## Cybersecurity',
      '## Systems and data flows',
      '## KPIs (formula · owner · target)',
      '## Japan: MAH and reimbursement'
    ].join('\n'),
    done: [
      'The intended use names the purpose, patients, users and setting',
      'Each market has its own class and route row',
      'Five risks are scored, with controls in the order design → protection → information',
      'Complaint and lot-trace data flows are drawn across the systems',
      'Every KPI has a formula, an owner and a target',
      'The Japan section names the MAH and the payment route'
    ],
    stretch: [
      'Add a field-action playbook: who decides, how units are traced by UDI, and how hospitals are told.',
      'Add an AI feature (e.g. occlusion prediction) with its validation data, metrics and drift monitoring plan.',
      'Estimate the razor-and-blade revenue of one pump over six years from your own example prices.'
    ]
  }
};
