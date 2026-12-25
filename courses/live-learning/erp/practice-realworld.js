/* ERP Basics track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons (Minato Seiki, Hoshi Cycle Co. and all figures are fictional). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-rollout': {
    quiz: [
      { q: 'What has SAP announced about mainstream maintenance for SAP ECC 6.0?', o: [
        'It ended in 2020',
        'It ends at the end of 2027, with optional paid extended maintenance to the end of 2030',
        'It continues with no end date',
        'It ends in 2030 with no extension'], a: 1,
        why: 'That is the announced schedule (always check the vendor’s current terms). In Japan it is often called the "2027 problem" (2027年問題).' },
      { q: 'Minato has 1,150 add-ons: 460 unused and 420 now covered by the standard. How many survive?', o: ['230', '270', '690', '880'], a: 1,
        why: '1,150 − 460 − 420 = 270 (230 as extensions, 40 as modifications), about 23% of the original.' },
      { q: 'Why include 現場 (genba) users in Fit to Standard workshops?', o: [
        'To make the workshops longer',
        'Because they know the real daily work, and they must accept the new process',
        'Because managers cannot attend',
        'It is a legal requirement in Japan'], a: 1,
        why: 'Frontline users spot real gaps and habits; when they help shape the solution, adoption at go-live is far better.' },
      { q: 'Which is the main weakness of converting the old system "as is"?', o: [
        'It always loses all data',
        'It keeps the add-ons and their upgrade cost',
        'It cannot run on new hardware',
        'It needs no testing'], a: 1,
        why: 'A technical conversion is often faster, but the customisations come along, so the next upgrade stays hard.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You lead a Fit to Standard workshop for purchasing at a Japanese manufacturer. The manager says: "Our approval form must stay exactly the same; it has 7 stamps (hanko)." Plan your response.',
      hint: 'Find the purpose behind the 7 approvals, then look at standard workflow options.',
      solution: [
        '# Response plan',
        '- Ask what each approval checks (budget? quality? legal?)',
        '- Map them to standard workflow steps with amount limits',
        '- Show it in the demo system with their real data',
        '- Drop approvals that check nothing new; e-approval replaces stamps',
        '- If a real gap remains: log it, owner, decide in steering'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'master-data-incident': {
    quiz: [
      { q: 'Brake pads cost ¥6,000 per box of 12. The unit is changed to pieces but the price stays ¥6,000. What is a box of 12 now billed at?', o: ['¥500', '¥6,000', '¥12,000', '¥72,000'], a: 3,
        why: '12 pieces × ¥6,000 = ¥72,000, twelve times the right ¥6,000.' },
      { q: 'What should happen <b>first</b> once the incident is confirmed?', o: [
        'Find who made the change',
        'Contain: block billing for the item so no more wrong invoices go out',
        'Write the postmortem',
        'Correct all invoices by hand'], a: 1,
        why: 'Stop the damage first. Root cause and blame-free review come after the bleeding has stopped.' },
      { q: '46 invoices, 1,380 pieces, billed at ¥6,000 each. The right price is ¥500 a piece. How much was overbilled?', o: ['¥690,000', '¥7,590,000', '¥8,280,000', '¥6,900,000'], a: 1,
        why: 'Billed 1,380 × 6,000 = ¥8,280,000; correct 1,380 × 500 = ¥690,000; difference ¥7,590,000.' },
      { q: 'Which control best prevents a repeat?', o: [
        'Telling the user to be more careful',
        'A request-and-approve workflow with a named data owner, plus a validation rule',
        'Deleting the change log',
        'Checking invoices once a year'], a: 1,
        why: 'Controls that do not rely on memory: ownership, four-eyes approval, validation and monitoring.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You find 214 duplicate supplier records, and two of them have different bank accounts. Write your incident-style response in five steps.',
      hint: 'Contain payment risk first, then size, fix, root cause, prevent.',
      solution: [
        '# Duplicate suppliers with different banks',
        '1. Contain: block payments to the duplicates; check upcoming runs',
        '2. Size: query payments to each bank account in the last 12 months',
        '3. Verify: call suppliers on known numbers; confirm the right account',
        '4. Fix: merge duplicates, keep the right bank, reverse wrong ones',
        '5. Prevent: duplicate check on create, bank changes need approval'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'testing-cutover': {
    quiz: [
      { q: 'Which test checks whole processes across modules and interfaces?', o: ['Unit test', 'System integration test (SIT)', 'Code review', 'Penetration test'], a: 1,
        why: 'SIT runs end-to-end flows (order to cash, procure to pay) with interfaces and migrated data.' },
      { q: 'Criteria: 0 critical and at most 5 high defects. Today: 0 critical, 3 high with workarounds, 17 medium. Decision?', o: [
        'No-go: any open defect blocks go-live',
        'Go: the agreed criteria are met',
        'No-go: medium defects must be zero',
        'Postpone the meeting'], a: 1,
        why: 'The criteria were agreed in advance and are met. Medium defects are planned for fixing after go-live.' },
      { q: 'The cut-over window is 56 hours. Mock 3 took 40 hours. What is the spare time?', o: ['8 hours', '16 hours', '22 hours', '40 hours'], a: 1,
        why: '56 − 40 = 16 hours of buffer for surprises on the real weekend. Mock 1 (62 h) would not have fitted.' },
      { q: 'When is rolling back to the old system simplest?', o: [
        'At any time in the first month',
        'Before the go decision, while no business has been posted in the new system',
        'After the first payment run',
        'Never; rollback is not possible'], a: 1,
        why: 'Once users post real orders and invoices in the new ERP, going back means moving those too, which is very hard.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft go / no-go criteria (at least six) for a mid-size ERP go-live, and say who signs each one.',
      hint: 'Defects, data, people, cut-over, support, business readiness.',
      solution: [
        '# Go / no-go criteria',
        '- 0 critical, ≤ 5 high defects with workarounds (test lead)',
        '- Data reconciled: counts and values (finance, data owners)',
        '- UAT signed by every process owner (business)',
        '- ≥ 90% of users trained (change lead)',
        '- Cut-over rehearsed within the window; rollback tested (cut-over lead)',
        '- Hypercare team and war room ready (support lead)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
