/* Contracts & IT Law Basics track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons. People and companies are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'saas-review': {
    quiz: [
      { q: 'Eight clauses are scored 2, 3, 1, 3, 3, 2, 2, 2. What is the total, out of what maximum?', o: ['16 of 24', '18 of 32', '18 of 24', '9 of 24'], a: 2,
        why: '2+3+1+3+3+2+2+2 = 18. Eight clauses × 3 = 24.' },
      { q: 'Which clauses should be <b>must-fix</b>?', o: ['The ones scored 3', 'All of them', 'Only governing law', 'The shortest ones'], a: 0,
        why: 'High-risk clauses are the ones you would not sign without. Spend effort there first.' },
      { q: 'The vendor may use your data to “improve services”. Why is this a high risk?', o: ['It is illegal everywhere', 'It means the price will rise', 'It only affects the SLA', 'It could cover training models on your data'], a: 3,
        why: 'Vague wording can allow reuse of your data. Ask for a clear ban, or opt-in only.' },
      { q: 'Why does Minato give on auto-renewal and the SLA?', o: ['Because they are illegal', 'To win the high-risk points in a trade', 'Because the vendor refused to talk', 'They do not matter at all'], a: 1,
        why: 'Negotiation is a trade. Giving on low-risk points you can live with helps win the important ones.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Score these four clauses 1–3 and write your top ask: (a) Japanese law and Tokyo courts; (b) cap = fees of 1 month; (c) data deleted 90 days after the end; (d) vendor may change features with 30 days’ notice.',
      hint: 'Which clause could cost you the most money? Which matters for your daily use?',
      solution: [
        '# Model answer',
        '(a) Japanese law, Tokyo courts: 1 (good for a Japanese buyer).',
        '(b) Cap of 1 month: 3. Ask for 12 months plus a data super-cap.',
        '(c) Deletion after 90 days: 1–2. Add a data export before deletion.',
        '(d) Feature changes on 30 days: 2. Ask: no removal of key features.',
        'Top ask: the cap (b).'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'breach-response': {
    quiz: [
      { q: 'Notifying 3,400 customers costs ¥2,000 each, and forensics ¥4.0M. What is the total?', o: ['¥6.8M', '¥10.8M', '¥4.0M', '¥13.6M'], a: 1,
        why: '3,400 × ¥2,000 = ¥6.8M; plus ¥4.0M = ¥10.8M.' },
      { q: 'The general cap is ¥9.6M and the data breach super-cap is ¥19.2M. Costs are ¥10.8M. What can Minato recover?', o: ['¥9.6M', '¥1.2M', '¥19.2M', '¥10.8M'], a: 3,
        why: 'The breach falls under the super-cap, and ¥10.8M is below ¥19.2M, so all of it.' },
      { q: 'What should happen first when the leak is found?', o: ['Close the access and keep the logs', 'Delete all logs', 'Wait for the full investigation', 'Post on social media'], a: 0,
        why: 'Contain the exposure and preserve evidence. Logs show what was taken.' },
      { q: 'Who leads the report to the PPC here?', o: ['The vendor alone', 'Nobody, since it was the vendor’s fault', 'Minato, the business that holds the data', 'The customers'], a: 2,
        why: 'The business that entrusted the data leads. An entrusted vendor that tells it in time does not have to report separately.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft a one-page breach playbook outline for your company’s first 7 days.',
      hint: 'Contain, assess, report, tell people, contract, lessons. Who does each?',
      solution: [
        '# First 7 days',
        'Hour 0: contain, keep logs. Owner: IT security.',
        'Day 0–1: assess who and what; is it reportable? Owner: privacy lead.',
        'Day 1: tell management; check vendor contracts (notice, caps). Owner: legal.',
        'Day 3–5: quick report to the PPC. Owner: privacy lead.',
        'By day 7: tell affected people; open a contact desk. Owner: customer support.',
        'Day 30: full report; fix the cause; review vendor supervision.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'offshore-dev': {
    quiz: [
      { q: 'A lab team has 6 engineers at ¥550,000 a month each. What is the monthly cost?', o: ['¥3.3M', '¥5.5M', '¥0.55M', '¥33M'], a: 0,
        why: '6 × ¥550,000 = ¥3,300,000 = ¥3.3M.' },
      { q: 'What is <b>flow-down</b>?', o: ['Paying the subcontractor first', 'A type of arbitration', 'Passing the main contract’s duties on to subcontractors', 'A way to lower prices'], a: 2,
        why: 'Otherwise the prime carries duties towards the client that its subcontractor never agreed to.' },
      { q: 'Under Japanese law, what should an assignment of copyright in code name, so the right to adapt it transfers?', o: ['The source code file names', 'Articles 27 and 28 rights', 'The engineers’ salaries', 'The project start date'], a: 1,
        why: 'If Article 27 and 28 rights are not named, they are presumed to stay with the transferring side.' },
      { q: 'Why choose arbitration for a dispute between Japan and Vietnam?', o: ['It is always free', 'Courts cannot hear IT cases', 'It is required by the APPI', 'Awards can be enforced in both countries under the New York Convention'], a: 3,
        why: 'Both countries are parties to the New York Convention, so arbitral awards can be enforced there.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the Tokyo prime. List the clauses your subcontract with the offshore team must include, given that your client contract has confidentiality, security, data, audit and IP clauses.',
      hint: 'Mirror the client contract. Then add what only matters across borders.',
      solution: [
        '# Subcontract must include',
        'Flow-down: confidentiality, security rules, data handling, audit rights.',
        'IP: assignment naming Art. 27 and 28 rights; moral rights not exercised.',
        'Personal data: masked test data; real data only with APPI steps.',
        'Instructions only through our bridge SE.',
        'No further subcontracting without approval.',
        'Disputes: arbitration with a named institution and seat.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
