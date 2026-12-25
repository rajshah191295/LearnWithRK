/* IT Services & System Integration track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'its-case-bid': {
    quiz: [
      { q: 'Why did Sakura propose requirements under 準委任 and only then a fixed price?', o: ['準委任 is always cheaper for the client', 'The law forbids fixed prices for requirements', 'A fair fixed price needs a known scope, which requirements work produces', 'To avoid writing a proposal'], a: 2,
        why: 'Before requirements, any fixed price is a guess. Pay for careful work first, then fix the price for design to test.' },
      { q: 'Design to test is 40 person-months with 15% contingency at ¥1,000,000. What is the stage 2 price?', o: ['¥40,000,000', '¥46,000,000', '¥52,000,000', '¥34,000,000'], a: 1,
        why: '40 × 1.15 = 46 person-months × ¥1,000,000 = ¥46M. Stages 1 and 2 together are ¥52M.' },
      { q: 'Weights: price 40, approach 30, team 20, maintenance 10. Sakura scores 3, 5, 4, 5. What is its weighted score?', o: ['3.5', '4.25', '4.0', '4.5'], a: 2,
        why: '(3×40 + 5×30 + 4×20 + 5×10) ÷ 100 = 400 ÷ 100 = 4.0. Kumo Tech, cheaper, scores 3.5.' },
      { q: 'A rival is ¥8M cheaper. What is the best response in the proposal?', o: ['Explain the risk of a fixed price on unclear scope and show why your plan is credible', 'Match the price and hope for change requests', 'Say the rival is incompetent', 'Withdraw the bid'], a: 0,
        why: 'Clients weigh risk as well as price. A clear, credible plan wins more often than a lower number you cannot deliver.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Midori asks Sakura to cut stage 2 from ¥46M to ¥42M. List three options that keep the project safe, and say which one you would offer first.',
      hint: 'Think about scope, contingency, rates and how the work is split.',
      solution: 'Options: (1) move a lower-priority feature (e.g. the dashboard) to a later release, cutting about 4 person-months; (2) reduce contingency only if the client accepts named assumptions, with change requests if they break; (3) offshore part of the build to lower cost. First offer: option 1 — same quality and risk, smaller scope, and the client keeps the choice.',
      lang: 'notes'
    }
  },
  'its-case-red-project': {
    quiz: [
      { q: 'Defects found per week were 22, 38, 52, 61. What does the curve tell you?', o: ['Testing is nearly finished', 'The team is testing badly', 'Quality is improving', 'Defects have not peaked yet, so the end is not in sight'], a: 3,
        why: 'A healthy test phase peaks and then falls. A rising curve in week 4 means much more work is still hidden.' },
      { q: 'Price ¥60M, forecast cost ¥66M. What is the forecast margin?', o: ['−¥6,000,000', '+¥15,000,000', '−¥66,000,000', '+¥6,000,000'], a: 0,
        why: '60 − 66 = −¥6M, compared with the planned +¥15M. Report it early, with a plan.' },
      { q: 'Of 120 open items, 36 are questions, duplicates or new requests. Why does triage matter?', o: ['It hides defects from the client', 'It separates real defects from work that may be paid by a change request', 'It reduces the number of testers', 'It is required by the Subcontract Act'], a: 1,
        why: 'Fixing “defects” that are really new requests for free makes the loss worse; triage focuses the team and supports the change request.' },
      { q: 'After a ¥5M change request, ¥2M of seniors and ¥4M of rework saved, what is the new forecast margin?', o: ['+¥5,000,000', '−¥1,000,000', '+¥1,000,000', '+¥9,000,000'], a: 2,
        why: 'Price 60 + 5 = 65; cost 66 + 2 − 4 = 64; margin +¥1M (1.5%): out of the red, far below plan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first message to the client’s project owner after your re-forecast: what happened, what you will do, and what you need from them. Keep it to six lines.',
      hint: 'Facts first, no blame; then the plan; then one or two clear requests with dates.',
      solution: '“Integration test is finding more defects than planned (61 last week, still rising). Our review shows three causes: unclear requirements, gaps in detailed design, and a partner’s unit tests. From Monday we will triage all open items daily with your test lead, add two senior engineers, and gate partner code. Six items found in test are outside the signed design; we will send a change request by Friday. We need your test lead for 30 minutes a day and a decision on the change request within a week.”',
      lang: 'notes'
    }
  },
  'its-japan-market': {
    quiz: [
      { q: 'What is a <b>ユーザー系</b> SIer?', o: ['A firm owned by its users’ union', 'A firm that grew out of a computer maker', 'An SIer that began as the IT department of a large user company', 'A firm that only sells to consumers'], a: 2,
        why: 'User-affiliated SIers were spun out of the IT departments of banks, trading houses, manufacturers and others, and often still serve their group.' },
      { q: 'Where do most IT engineers in Japan work, compared with the US?', o: ['At IT vendors in Japan; at user companies in the US', 'At user companies in both countries', 'At IT vendors in both countries', 'At user companies in Japan; at IT vendors in the US'], a: 0,
        why: 'Japanese user companies rely on SIers for most system work, which is one reason the SIer and person-month model grew so large.' },
      { q: 'In the lesson, Aiko’s billed rate goes from ¥600,000 (PG) to ¥1,600,000 (consultant). Roughly how many times higher is that?', o: ['1.6×', '2.0×', '3.5×', '2.7×'], a: 3,
        why: '1,600,000 ÷ 600,000 ≈ 2.7. The figures are illustrative: the point is that upstream roles are billed far higher.' },
      { q: 'Which skill set raises an engineer’s value most in Japanese SI work?', o: ['Typing speed', 'Upstream skills (requirements, client talk) plus cloud, data or PM, and business Japanese', 'Knowing one programming language very deeply, nothing else', 'Avoiding client meetings'], a: 1,
        why: 'Clients pay most for people who decide what to build and lead delivery; for client-facing roles, business Japanese is often required.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are an SE at a 2nd-tier partner, writing code from other firms’ designs. Plan your next three years to move upstream. Name three concrete steps and how you would show progress.',
      hint: 'Think about the role, the skills, and the firm’s position in the layers.',
      solution: '(1) Year 1: write detailed designs myself and join review meetings; pass a cloud certification. (2) Year 2: lead a small team as PL and take part in a basic design phase with the client; raise business Japanese (e.g. aim for JLPT N2 or N1). (3) Year 3: move to a prime SIer or a partner that contracts directly, in a role that includes requirements. Evidence: documents I authored, a certification, a project I led.',
      lang: 'notes'
    }
  }
});
