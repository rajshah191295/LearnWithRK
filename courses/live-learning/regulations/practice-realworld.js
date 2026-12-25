/* Industry Regulations Overview track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'compliance-checklist': {
    quiz: [
      { q: 'Why is the data map the first item on KumoCart’s checklist?',
        o: ['It is the cheapest item', 'Regulators ask for it first by law in every country', 'Every other item (bases, notices, rights, transfers) depends on knowing the data', 'It replaces the privacy notice'], a: 2,
        why: 'You cannot choose lawful bases, plan transfers or answer rights requests until you know what data you hold, where and why.' },
      { q: 'The app sends events to a US analytics tool with no legal route. Which fix closed the gap in the lesson?',
        o: ['Send only aggregate counts with no personal data', 'Hide the tool from the privacy notice', 'Rename the tool “internal”', 'Ask the analytics vendor to promise not to look'], a: 0,
        why: 'Aggregates with no row per person are not personal data, so no transfer route is needed. Hiding or renaming fixes nothing.' },
      { q: 'Why did points based on shopping habits trigger a DPIA?',
        o: ['Because the app has a logo', 'Because it is profiling people, which can be high risk', 'Because every app needs a DPIA by law', 'Because the team is in Tokyo'], a: 1,
        why: 'Evaluating people’s behaviour to score them is profiling. A DPIA checks risk and data needs; here it removed birth date.' },
      { q: 'What makes a checklist item “done” for go / no-go?',
        o: ['Someone said it was fine in a meeting', 'The item is in the backlog', 'It was done for a different product last year', 'A named owner and linked evidence'], a: 3,
        why: 'An owner and evidence (contract, test report, screenshot, job log) let you prove it later to auditors or regulators.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart wants to add “Scan your receipt for points”: users photograph paper receipts from other shops. Write the five checklist items you would add or re-check, each with an owner.',
      hint: 'Photos can include card digits, names and other shops’ data. Where do images go? How long? Which vendor reads them?',
      solution: '# Model answer\n- Data map: receipt images, OCR text, where stored (Aiko)\n- Minimise: crop or mask card digits before storage; keep only shop, date, total (Ben)\n- Vendor: OCR provider contract (DPA / 委託) and transfer route (Legal)\n- Retention: delete images after points are credited, e.g. 30 days (Ben)\n- Notice + DPIA update: new purpose of use in JA and EN (Aiko)',
      lang: 'notes'
    }
  },

  'breach-timeline': {
    quiz: [
      { q: 'When does the GDPR 72-hour clock start?',
        o: ['When the investigation is complete', 'When the controller becomes aware of the breach', 'When the bucket was first made public, months ago', 'When the first customer complains'], a: 1,
        why: 'The clock runs from awareness. You can report in phases if not all facts are known yet.' },
      { q: 'The exposed export held 1,240 customers (EU 300, Japan 940). Why is a PPC report needed under APPI?',
        o: ['Only the 940 Japanese customers count, and that is enough', 'Because every breach of any size must be reported', 'Because more than 1,000 people are affected', 'It is not needed because some customers are in the EU'], a: 2,
        why: 'APPI applies to all personal data KumoCart handles. 1,240 people is over the 1,000 threshold, so a report and notices are required.' },
      { q: 'What did KumoCart do first, at hour 2?',
        o: ['Deleted the bucket and all its logs', 'Emailed every customer', 'Called the press', 'Closed access and rotated keys, keeping the logs as evidence'], a: 3,
        why: 'Contain first, but preserve evidence. Wiping logs would make the scope impossible to prove.' },
      { q: 'If card numbers had been in the export, who should KumoCart also tell at once?',
        o: ['Its acquirer, following the card contract', 'Nobody: PCI DSS is not a law', 'Only the PPC', 'HHS in the US'], a: 0,
        why: 'Card breaches follow acquirer and card brand rules, which usually require immediate notice. HHS is for HIPAA health data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Friday 18:00 JST: a former contractor’s account still works and downloaded 600 Japanese customers’ addresses on Wednesday. Draft the first 48 hours: actions, owners, and the clocks you need to check.',
      hint: 'Contain the account, scope what was taken, preserve logs. Then: which laws? Is there a wrongful purpose? How many people?',
      solution: '# Model answer\n- Hour 0: disable the account, revoke tokens, keep logs (Mei)\n- Hour 0–12: scope: which records, which fields, where they went (Mei, Ben)\n- Check APPI: unauthorized access suggests a wrongful purpose, so reportable even under 1,000 people; quick report to the PPC promptly, final within 60 days for such cases (Aiko, Legal)\n- No EU data: GDPR clock likely not triggered; confirm\n- Prepare a customer notice; brief support (Sara)\n- Root cause: offboarding; fix leaver process',
      lang: 'notes'
    }
  },

  'multi-jurisdiction': {
    quiz: [
      { q: 'What is the core design idea in the lesson?',
        o: ['A separate copy of the product for each country', 'Follow only the law of the country where the servers are', 'One strict baseline for everyone, plus local deltas as configuration', 'Pick the loosest law and apply it everywhere'], a: 2,
        why: 'A shared baseline keeps fixes in one place, and a rules table adds what each region needs.' },
      { q: 'Which is a California (CCPA) delta in the lesson?',
        o: ['A “Do Not Sell or Share” link', 'A PPC breach report', 'A 72-hour authority notice', 'A published 利用目的'], a: 0,
        why: 'The opt-out of sale or sharing is a California requirement. The others are Japan (PPC, 利用目的) and EU (72 hours) items.' },
      { q: 'A new user signs up from Berlin. How does the product pick the rules?',
        o: ['From the server’s location in Tokyo', 'By asking the user to read three laws', 'It applies no rules until the user complains', 'It looks up the user’s region in the region rules table'], a: 3,
        why: 'Region is based on the user, and the rules table returns the EU settings (basis per use, 72-hour clock).' },
      { q: 'Why does KumoCart use one internal 72-hour incident clock for every region?',
        o: ['Because all laws require exactly 72 hours', 'So nobody has to check which law applies before acting', 'Because HIPAA requires 72 hours', 'To avoid notifying the PPC'], a: 1,
        why: 'The laws differ, but one short internal deadline is simple to follow and meets the strictest common case. Legal still checks each law’s own clock.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> KumoCart plans to launch in South Korea next year. Describe how you would add it to the region rules table without forking the code, and who must be involved.',
      hint: 'Do not guess the law’s details: who confirms them? What stays in the baseline? What becomes new config keys?',
      solution: '# Model answer\n- Assign a region owner; ask local counsel for the deltas (do not guess)\n- Map each delta to existing keys (notice text, consent flags, rights deadlines, breach clock, transfer rules)\n- Add new keys only where no existing one fits\n- Baseline stays: data map, encryption, least access, retention, rights portal, playbook\n- Translate notices; test sign-up with a Korean test user\n- Legal signs off the table change; add to the yearly review',
      lang: 'notes'
    }
  }
});
