/* CRM & Customer Service track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 15 lessons: CRM basics, records, pipeline, journey, tickets, SLAs, contact centres, omnichannel,
 * single customer view, marketing automation, CSAT/NPS/churn, AI in service, a Japan rollout case, a backlog
 * crisis and privacy rules. Legal points are a summary, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core records',
      rows: [
        ['Lead', 'A possible buyer, not yet checked; qualify it (need, budget, timing, decision maker) before converting'],
        ['Account', 'The company you sell to; parent of contacts, deals, cases and contracts'],
        ['Contact', 'A person, linked to an account; record their role (user, decides, influences)'],
        ['Opportunity', 'A possible sale: amount, stage, close date, owner'],
        ['Activity', 'Call, email, meeting or task, logged on the records it concerns'],
        ['Case / ticket', 'One customer request or problem with an owner, priority and status']
      ]
    },
    {
      h: 'JP / EN glossary',
      rows: [
        ['顧客管理 · customer management', 'The everyday Japanese term for CRM work'],
        ['見込み客 · lead / prospect', 'Someone who may buy'],
        ['商談 · opportunity / deal', 'A sales conversation with a possible order'],
        ['取引先 · account', 'The customer company (also used for suppliers)'],
        ['問い合わせ · enquiry / ticket', 'A customer question or request to the support desk'],
        ['名刺 · business card', 'A key source of contact data in Japan'],
        ['代理店 · distributor / agent', 'A partner that sells your product to end customers'],
        ['根回し / 稟議 · nemawashi / ringi', 'Building agreement one by one / the formal approval form']
      ]
    },
    {
      h: 'KPIs: formula and what good looks like',
      rows: [
        ['Weighted pipeline', 'Σ amount × stage win chance · compare with target; coverage ~3× is a common rule of thumb'],
        ['Conversion rate', 'Next stage ÷ this stage · find the biggest drop and fix that step first'],
        ['First response / resolution', 'Time to first reply / to solved, in business hours minus pending · % met vs SLA goal (e.g. 90%)'],
        ['AHT', 'Talk + hold + after-call work · lower is not always better: watch FCR with it'],
        ['Service level', 'Calls answered within X s ÷ calls offered · common target 80% in 20 s'],
        ['FCR', 'Issues solved on the first contact ÷ all issues · higher means fewer repeat contacts'],
        ['CSAT', '4s and 5s ÷ all answers (1–5 scale) · track the trend and read the comments'],
        ['NPS', '% promoters (9–10) − % detractors (0–6) · from −100 to +100; compare within one market'],
        ['Churn / retention', 'Customers lost ÷ customers at start / 100% − churn · split by segment'],
        ['Containment', 'Contacts solved by self-service with no repeat contact ÷ all · measure “really solved”']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['CRM platform', 'Accounts, contacts, deals, activities (e.g. Salesforce, HubSpot, Dynamics 365, Zoho)'],
        ['Service desk', 'Tickets, SLAs, knowledge base (e.g. Zendesk, Freshdesk, ServiceNow, Service Cloud)'],
        ['Contact centre', 'IVR, ACD queues, routing, recording, workforce management (e.g. Amazon Connect, Genesys)'],
        ['Marketing automation', 'Segments, journeys, scoring, consent (e.g. Marketo, Pardot/Account Engagement, HubSpot)'],
        ['Customer data / MDM', 'Matching, merging, golden records with source cross-references'],
        ['Data flow', 'Channels → service platform → agent desktop ↔ CRM, orders, billing, knowledge; reports to BI']
      ]
    },
    {
      h: 'Service operations',
      rows: [
        ['Priority', 'Impact × urgency → P1–P5; a famous requester does not raise impact by itself'],
        ['Lifecycle', 'New → Open → Pending (customer) → Solved (can reopen) → Closed (final)'],
        ['Escalation', 'Functional to a more expert tier with notes; hierarchical to a manager for P1 or risk'],
        ['SLA / OLA', 'Promise to customers / internal targets that make the promise possible'],
        ['Backlog maths', 'Daily change = inflow − outflow; days to target = gap ÷ net burn-down'],
        ['Crisis moves', 'One lead · triage by priority then age · link duplicates to a problem · cut inflow · raise outflow · honest dates']
      ]
    },
    {
      h: 'Customer data & privacy (summary)',
      rows: [
        ['Purpose of use', 'APPI: specify it and make it known; new purposes generally need consent'],
        ['Minimum data', 'Collect only what the stated purpose needs; delete or anonymise when no longer needed'],
        ['Consent', 'Marketing email opt-in; separate, unticked choices per channel; store with a date'],
        ['Least privilege', 'Masked fields, role-based views, limited and logged exports'],
        ['Breach', 'APPI: report certain leaks (e.g. over 1,000 people) to the PPC and tell people · GDPR: authority within 72 h'],
        ['AI in service', 'Answers from approved sources, easy hand-off to a person, masked personal data, weekly review']
      ]
    }
  ],
  project: {
    title: 'Design the CRM and service setup for a small B2B company',
    intro: 'Put the whole track into practice. You advise “Tsubasa Supply”, a fictional 40-person company in Osaka that sells cleaning equipment to hotels and hospitals. Sales use Excel and business cards, support is one shared email inbox, and nobody knows which customers are unhappy. Write a short design document (3–5 pages, or a slide deck) that a manager could approve. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Records.</b> Define the account, contact, lead and opportunity fields you need (10–15 fields total), and draw how they link. Include an account hierarchy for hotel chains.',
      '<b>Pipeline.</b> Choose 4–5 sales stages with exit criteria and a win chance for each. Build a sample pipeline of 6 deals and compute the total, the weighted forecast and the coverage of a quarterly target.',
      '<b>Customer journey.</b> Map the 5 stages, the touchpoints, the team that owns each, and the CRM record created at each step. Mark one likely pain point.',
      '<b>Service desk.</b> Write a priority matrix (impact × urgency), the ticket lifecycle, and SLA targets for P1–P3 in business hours. Give one worked example of a due time with a pending pause.',
      '<b>Channels.</b> Pick the channels to offer (phone, email, web form, LINE …) and sketch the architecture: channels → platform → agent desktop ↔ CRM, orders, knowledge base.',
      '<b>Metrics.</b> Choose 5 KPIs with formulas and targets (e.g. weighted pipeline, SLA % met, FCR, CSAT, churn) and say who reviews each and how often.',
      '<b>Data and privacy.</b> Plan the migration (sources, dedupe rules, survivorship), the purpose of use, consent fields, role-based access and a one-paragraph breach plan.',
      '<b>Rollout.</b> Plan nemawashi, a pilot, phases and adoption KPIs. Say which old report you will stop.'
    ],
    starter: [
      '# CRM & service design: Tsubasa Supply',
      '',
      '## 1. Records',
      'Account fields: [ ]',
      'Contact fields: [ ]   Lead → convert when: [ ]',
      'Opportunity fields: [ ]',
      '',
      '## 2. Pipeline',
      'Stages (exit criteria · win %): [ ]',
      'Sample deals: [ ]   Total: [ ]   Weighted: [ ]   Target: [ ]   Coverage: [ ]×',
      '',
      '## 3. Journey',
      'Stage | touchpoints | owner | CRM record: [ ]',
      'Pain point: [ ]',
      '',
      '## 4. Service desk',
      'Priority matrix: [ ]',
      'SLA (respond / resolve): P1 [ ] · P2 [ ] · P3 [ ]',
      'Worked due-time example: [ ]',
      '',
      '## 5. Channels & architecture',
      '[ ] → [ ] → [ ]',
      '',
      '## 6. KPIs (formula · target · owner · cadence)',
      '[ ]',
      '',
      '## 7. Data & privacy',
      'Sources: [ ]   Match rules: [ ]   Survivorship: [ ]',
      'Purpose of use: [ ]   Consent fields: [ ]   Roles: [ ]',
      'Breach plan: [ ]',
      '',
      '## 8. Rollout',
      'Nemawashi with: [ ]   Pilot: [ ]   Phases: [ ]   Adoption KPIs: [ ]',
      'Report we will stop: [ ]'
    ].join('\n'),
    done: [
      'Records, fields and links are defined, including an account hierarchy',
      'The pipeline has stages with exit criteria, and the weighted forecast and coverage are computed correctly',
      'The journey map names an owner and a CRM record for every stage',
      'SLA targets are in business hours, with one worked due-time example that includes a pending pause',
      'The architecture shows channels, platform, agent desktop and the systems it reads',
      'Five KPIs each have a formula, a target, an owner and a review rhythm',
      'Migration has match and survivorship rules; privacy covers purpose, consent, access and breaches',
      'The rollout has a pilot, adoption KPIs and the old report you will stop'
    ],
    stretch: [
      'Model a backlog scenario for a product recall: inflow, outflow, peak and the day you are back to normal.',
      'Design a lead score with 6–8 rules and a threshold, and say how you will check it against won deals.',
      'Propose one AI use (routing, a chatbot or call summaries) with its success measure and two controls.',
      'Write the nemawashi talking points for the most sceptical branch manager.'
    ]
  }
};
