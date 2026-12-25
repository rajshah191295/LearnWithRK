/* Medical Devices track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. General education, not regulatory advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'md-qms': {
    quiz: [
      { q: 'Which standard do Japan’s QMS ordinance and the US QMSR both build on?',
        o: ['ISO 9001', 'ISO 13485', 'ISO 14971', 'IEC 62304'], a: 1,
        why: 'ISO 13485 is the QMS standard for medical devices. ISO 14971 is risk management and IEC 62304 is software life-cycle; ISO 9001 is the general quality standard.' },
      { q: 'Bench tests show the pump meets every written requirement. What has been shown?',
        o: ['Validation', 'Design transfer', 'Verification', 'Post-market surveillance'], a: 2,
        why: 'Outputs meeting inputs is verification (“built it right”). Validation needs evidence that the device meets user needs, such as usability tests.' },
      { q: 'Which record shows how one particular lot was made?',
        o: ['The device history record (DHR)', 'The design history file (DHF)', 'The device master record (DMR)', 'The risk management file'], a: 0,
        why: 'The DHR is per lot or unit. The DMR is the recipe for the model, and the DHF records how the design was developed.' },
      { q: 'Kumo opened 6 CAPAs and 4 were closed as effective. What must happen before the other 2 can close?',
        o: ['Six months must pass', 'The regulator must approve them', 'A new product must be launched', 'The fix must be in place and an effectiveness check must show it worked'], a: 3,
        why: 'A CAPA closes only after the root cause is fixed and data shows the problem did not come back. Closing without that check is a classic audit finding.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A user need says “nurses can set up the pump quickly”. Turn it into two testable design inputs and say how you would verify and validate them.',
      hint: 'Make the input measurable (time, steps, error rate). Verification tests the design; validation involves real users.',
      solution: '• Input 1: a trained nurse completes set-up in 8 steps or fewer. • Input 2: set-up takes under 90 seconds for 90% of trained users in testing. • Verification: count the steps in the final design and time scripted runs in the lab. • Validation: a usability study with real nurses in a simulated ward, checking time, errors and whether the need is met.',
      lang: 'notes'
    }
  },
  'md-systems': {
    quiz: [
      { q: 'Which system holds the design data, drawings and design history?',
        o: ['ERP', 'PLM', 'CRM', 'MES'], a: 1,
        why: 'PLM is the source of truth for “what is the product”. ERP handles orders and stock, MES the factory floor, CRM customers and service.' },
      { q: 'A service engineer notes a fault during a hospital visit. Where must that information end up?',
        o: ['Only in the CRM visit record', 'In the ERP invoice', 'In the eQMS as a complaint', 'In the PLM drawing'], a: 2,
        why: 'A reported fault is a complaint and must be assessed in the complaint process. Lost CRM-to-eQMS hand-offs are a common audit finding.' },
      { q: 'Lot S2407 of 1,200 sets went to 5 hospitals. Which system answers “who received it?” fastest?',
        o: ['ERP shipment records', 'The RIM system', 'The design history file', 'The training records'], a: 0,
        why: 'ERP links each lot to its shipments and customers. With linked systems the trace takes minutes.' },
      { q: 'Why is a cloud (SaaS) eQMS still validated by the device company?',
        o: ['Because cloud tools are always less reliable', 'Because the vendor is not allowed to test it', 'It is not; SaaS tools are exempt', 'Because the company must show the tool works for its own intended use and configuration'], a: 3,
        why: 'The company is responsible for software that holds its quality records. Vendor evidence helps, but the configuration and use must be validated, risk-based.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A device maker keeps its product master separately in PLM, ERP and the label printing tool, and UDIs sometimes differ. List four steps to fix this.',
      hint: 'Pick one owner for the master data, then think about integration, checks and change control.',
      solution: '• Make PLM the single source for part numbers and device identifiers, with one data owner. • Feed ERP and the label tool from PLM by integration, not retyping. • Add automatic checks: label UDI must match the master before printing. • Route every master-data change through eQMS change control and run a mock recall to prove the trace works.',
      lang: 'notes'
    }
  },
  'md-kpis': {
    quiz: [
      { q: '90 complaints on 2,000,000 sets. What is the complaint rate per million?',
        o: ['4.5', '45', '450', '0.45'], a: 1,
        why: '90 ÷ 2,000,000 × 1,000,000 = 45 per million. Per million keeps tiny rates readable.' },
      { q: '4,750 of 5,000 pumps passed every test the first time. Against a 97% target, the first-pass yield is…',
        o: ['95.0%, so it needs watching', '97.0%, so the target is met', '105%, above target', '5.0%, far below target'], a: 0,
        why: '4,750 ÷ 5,000 = 95.0%, below the 97% target, so it is amber. A falling yield can warn of a supplier or process change.' },
      { q: 'The complaint rate fell sharply right after a support hotline closed. What should you do first?',
        o: ['Celebrate the quality improvement', 'Lower the complaint target', 'Check whether reporting dropped rather than faults', 'Stop tracking complaints'], a: 2,
        why: 'Fewer reports is not fewer faults. Check the reporting channels and compare with service and field data.' },
      { q: 'CAPAs closed in 40, 55, 62, 70, 85 and 108 days. What is the average, and how many exceeded 90 days?',
        o: ['62 days, 2 over', '85 days, 0 over', '108 days, 1 over', '70 days, 1 over'], a: 3,
        why: '420 ÷ 6 = 70 days. Only the 108-day CAPA exceeded 90. Look at the oldest ones, not only the average.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a one-page monthly quality dashboard for a device maker. List five KPIs with their formula and one target each.',
      hint: 'Cover quality, factory, supply and the field; keep formulas exact so every site counts the same way.',
      solution: '• Complaint rate = complaints ÷ units sold × 1,000,000 (target ≤ 50 per million, split by type). • CAPA cycle time = days open to closed effective (average ≤ 90, none over 180). • First-pass yield = passed first time ÷ built (≥ 97%). • On-time delivery = on-time orders ÷ all orders (≥ 95%). • Field failure rate = failures ÷ units in use per year (≤ 2%). Each with an owner and a 12-month trend.',
      lang: 'notes'
    }
  }
});
