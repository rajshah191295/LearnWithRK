/* IT Services & System Integration track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'its-waterfall-docs': {
    quiz: [
      { q: 'Which document describes the screens, reports and interfaces that users and other systems will see?', o: ['要件定義書', '詳細設計書', '基本設計書', 'Unit test results'], a: 2,
        why: 'Basic (external) design, 基本設計, defines what is visible from outside. Detailed design explains how the programs work inside.' },
      { q: 'In the V, which test level checks the <b>basic design</b>?', o: ['Unit test', 'System test (総合テスト)', 'Integration test', 'Acceptance test'], a: 1,
        why: 'Each test level mirrors a design level: unit ↔ build, integration ↔ detailed design, system ↔ basic design, acceptance ↔ requirements.' },
      { q: 'In the lesson’s 30 person-month project, what share of the effort went to the four test levels?', o: ['40%', '22%', '23%', '12%'], a: 0,
        why: '12 + 12 + 10 + 6 = 40%, more than the build (22%). Upstream work (requirements + basic design) was 23%.' },
      { q: 'Why are review gates placed between phases?', o: ['To add paperwork for auditors only', 'To let the client skip acceptance testing', 'So developers can start coding early', 'So each phase starts from an approved document, and later changes go through change control'], a: 3,
        why: 'An approved document becomes the baseline. Mistakes found at a gate are cheap; the same mistake found in system test costs far more.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client wants to skip basic design “to save a month” and go straight from requirements to coding with your offshore team. List three risks and a lighter alternative that still protects the project.',
      hint: 'Think about what the offshore team needs as input, what the system test will check against, and what the client must approve.',
      solution: 'Risks: (1) the offshore team guesses screen and interface details, causing rework; (2) there is nothing to test the system against, so system test becomes arguing; (3) the client sees the screens only at the end and changes them. Alternative: a slim basic design — screen mock-ups, interface list and data items — reviewed in two short workshops and approved before build.',
      lang: 'notes'
    }
  },
  'its-estimating': {
    quiz: [
      { q: 'The work items add up to 25 person-months. With 20% for PM & QA and 10% contingency, what is the total?', o: ['30 person-months', '33 person-months', '32.5 person-months', '35 person-months'], a: 1,
        why: '25 + 20% = 30; 30 + 10% = 33 person-months. At ¥1,000,000 per person-month, the price is ¥33,000,000.' },
      { q: 'What is the <b>cone of uncertainty</b>?', o: ['A risk register format', 'The idea that estimates are always too low by 20%', 'Estimate error is widest early and narrows as requirements and design firm up', 'A chart of defects over time'], a: 2,
        why: 'At the RFP the real effort might be half or double the estimate; after basic design it is much closer. So early estimates should be ranges.' },
      { q: 'A past project had 22 screens and took 35 person-months. Scaled to 20 screens, what does the analogy give?', o: ['About 31.8 person-months', 'About 38.5 person-months', 'Exactly 35 person-months', 'About 22 person-months'], a: 0,
        why: '35 × 20 ÷ 22 ≈ 31.8, close to the bottom-up 33, so both estimates support each other.' },
      { q: 'Which is the most common estimating mistake?', o: ['Using person-months as the unit', 'Leaving out project management, reviews and other work not tied to an item', 'Cross-checking with a second method', 'Giving a range instead of one number'], a: 1,
        why: 'Counting only screens and programs misses planning, meetings, reviews and configuration work, often 15–20% of the total.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Estimate a small project: 12 screens (0.5 person-months each), 4 interfaces (1 each), 6 reports (0.5 each). Add 20% PM & QA and 10% contingency, and price it at ¥950,000 per person-month. Then give the range you would quote at the RFP stage.',
      hint: 'Items first, then the two percentages in order, then the price. For the RFP range, use ×0.5 and ×2.',
      solution: 'Items: 6 + 4 + 3 = 13; +20% = 15.6; +10% = 17.16 ≈ 17.2 person-months; price ≈ ¥16.3M (17.16 × ¥950,000 = ¥16,302,000). RFP range: about 8.6–34.3 person-months, so quote a range and propose a 準委任 requirements phase before fixing the price.',
      lang: 'notes'
    }
  },
  'its-delivery-kpis': {
    quiz: [
      { q: '10 engineers have 1,600 available hours and bill 1,360. What is utilisation?', o: ['75%', '80%', '90%', '85%'], a: 3,
        why: '1,360 ÷ 1,600 = 85%. The other 240 hours went to bench time, training, proposals and admin.' },
      { q: 'Utilisation drops from 85% to 80%. Why does the margin fall from 32.6% to 28.4%?', o: ['Revenue falls but people cost stays the same', 'The hourly rate is cut automatically', 'Cost rises because of overtime', 'Defects increase'], a: 0,
        why: 'Engineers are paid whether they bill or not. Revenue falls to ¥7,680,000 while cost stays at ¥5,500,000.' },
      { q: 'A team found 30 defects in 20 KLOC during testing. What is the defect density?', o: ['0.67 per KLOC', '15 per KLOC', '1.5 per KLOC', '600 per KLOC'], a: 2,
        why: '30 ÷ 20 = 1.5 defects per thousand lines. Compare it with the firm’s baseline: too low can mean weak testing.' },
      { q: 'Why is 100% utilisation a poor target?', o: ['Clients refuse to pay above 90%', 'No time is left for training, proposals or cover, and people burn out', 'It is illegal in Japan', 'Timesheets cannot record it'], a: 1,
        why: 'Some non-billable time is an investment: skills, new deals and slack for problems. Many firms aim for roughly 75–85%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your 10-person team is at 80% utilisation this month. Two engineers sit on the bench for 3 weeks before a new project starts. List three actions to improve the month without burning anyone out, and what you would report to your manager.',
      hint: 'Think about billable short work, investments that pay later, and what the KPI dashboard should explain.',
      solution: 'Actions: (1) place them on a short paid task — a maintenance backlog or a client’s test support; (2) use part of the time for a certification the new project needs; (3) let them help a proposal that is due. Report: utilisation 80% (target 85%), the cause (a 3-week gap between projects), the actions, and the expected return to 85% next month.',
      lang: 'notes'
    }
  },
  'its-firm-systems': {
    quiz: [
      { q: 'Which system holds the sales pipeline and opportunities?', o: ['ERP', 'PSA', 'CRM', 'Data warehouse'], a: 2,
        why: 'CRM tracks leads and opportunities. When a deal is won, a project code is created in the PSA system.' },
      { q: 'Engineers log hours against a project code in which system?', o: ['PSA (project and timesheet system)', 'CRM', 'HR & skills database', 'BI dashboard'], a: 0,
        why: 'PSA holds the plan, staffing and timesheets. From there, hours flow to the ERP for invoices and cost.' },
      { q: 'What links a deal, its staff, its hours, its invoices and its costs?', o: ['The client’s name', 'The engineer’s ID', 'The invoice number', 'The project code'], a: 3,
        why: 'One project code across all systems lets data join up. Different codes in different systems break every report.' },
      { q: 'Timesheets are entered at month end, often late. What is the main business effect?', o: ['Nothing, as long as payroll is correct', 'T&M invoices go out late and utilisation and margin reports are wrong', 'The CRM pipeline shrinks', 'Engineers get paid more'], a: 1,
        why: 'Hours drive invoices, cost and KPIs. Weekly closing keeps cash flowing and dashboards true.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura’s CFO says: “Our margin report is always two weeks late and nobody trusts it.” Using the five systems in the lesson, find two likely causes and propose two fixes.',
      hint: 'Follow one hour of work from the timesheet to the dashboard. Where can it be late or wrong?',
      solution: 'Causes: (1) timesheets closed at month end and corrected later; (2) project codes differ between PSA and ERP, so finance maps them by hand. Fixes: weekly timesheet close with reminders and manager approval; one master list of project codes created from the won deal in CRM and used by PSA, ERP and the data warehouse.',
      lang: 'notes'
    }
  }
});
