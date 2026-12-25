/* Strategy & Business Models track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'strategy-kernel': {
    quiz: [
      { q: 'Which part of the kernel is “Weekends are full; weekday rooms sit empty”?',
        o: ['The guiding policy', 'A coherent action', 'The diagnosis', 'A goal'], a: 2,
        why: 'A diagnosis says what is really going on, backed by data (92% vs 38%). The policy and actions follow from it.' },
      { q: 'Why is “Grow sales 20%” not a strategy?',
        o: ['20% is too high', 'It is a goal; it says nothing about how or where', 'Sales are the wrong measure', 'It should be written in yen'], a: 1,
        why: 'Goals name results. A strategy explains the challenge and the approach that will reach the result.' },
      { q: 'With 200 rooms, weekday occupancy from 38% to 55% and 260 weekday nights, how many extra room-nights is that?',
        o: ['8,840', '4,420', '34', '13,000'], a: 0,
        why: '200 × 17% = 34 extra rooms a night; 34 × 260 = 8,840 room-nights a year.' },
      { q: 'What is nemawashi?',
        o: ['The formal written approval document', 'A discount for weekday guests', 'A kind of inn', 'Talking to key people one by one to build agreement before the meeting'], a: 3,
        why: 'Nemawashi prepares the ground informally. The ringi is the formal written approval that follows.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A regional bus company’s plan says: “Be customer-centric, increase riders 10%, go digital.” Riders fell 30% since most offices moved to hybrid work, but school and hospital routes are full. Rewrite it as a kernel: a diagnosis, a guiding policy and three coherent actions.',
      hint: 'Where is demand still strong, and where has it gone? The policy should say which riders to serve first.',
      solution: '# Model answer\n- Diagnosis: commuter demand fell with hybrid work; school and hospital routes are full and are now the core\n- Guiding policy: rebuild the network around fixed daily trips (schools, hospitals, shopping), not office peaks\n- Action 1: more buses at school and hospital times; fewer rush-hour runs\n- Action 2: on-demand minibuses for quiet evening areas\n- Action 3: a monthly pass for students and seniors, sold through schools and clinics',
      lang: 'notes'
    }
  },

  'japan-market-entry': {
    quiz: [
      { q: 'Direct scores 2, 2, 5, 2 on criteria weighted 30%, 30%, 20%, 20%. What is its weighted score?',
        o: ['2.75', '3.0', '2.6', '3.8'], a: 2,
        why: '2×0.3 + 2×0.3 + 5×0.2 + 2×0.2 = 0.6 + 0.6 + 1.0 + 0.4 = 2.6.' },
      { q: 'What is a ringi?',
        o: ['A written proposal that several managers approve in turn', 'A trade fair', 'A government licence for software', 'A discount for first customers'], a: 0,
        why: 'Many Japanese companies decide by ringi: the proposal passes through several approvers, which takes time but builds shared commitment.' },
      { q: 'Why does the partner route score high on trust with large firms?',
        o: ['Partners always charge less', 'Partners own the product', 'Foreign firms cannot sign contracts in Japan', 'Many large Japanese firms already buy IT through system integrators they trust'], a: 3,
        why: 'An existing SIer relationship gives credibility and local support. The cost is margin and less direct customer contact.' },
      { q: 'When should the criteria weights be agreed?',
        o: ['After seeing which option scores best', 'Before scoring the options', 'Only if the result is close', 'Never; use equal weights always'], a: 1,
        why: 'Setting weights first stops people tuning the numbers to fit a favourite option.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A European project-management app wants to enter Japan. List four things to localise, sketch the buying process at a large company, and score two entry routes (direct, partner) on three criteria with weights you choose.',
      hint: 'Think language, documents, tax and business calendar. Then: who must approve, and what do they need to see first?',
      solution: '# Model answer\n- Localise: Japanese screens and help; contracts and invoices in Japanese; local support hours; data stored to meet client rules\n- Buying: team trial → pilot with one department → ringi with IT, security and finance → contract, often timed to the fiscal year\n- Weights: speed 40%, trust 40%, cost 20%\n- Direct: 2, 2, 2 → 2.0\n- Partner: 4, 4, 4 → 4.0\n- Choose a partner; keep an own customer-success person for key accounts\n- Tax and invoice rules: check the official source',
      lang: 'notes'
    }
  },

  'price-increase': {
    quiz: [
      { q: 'Price ¥5,000, serving cost ¥1,000, 2,000 customers. What is the monthly contribution today?',
        o: ['¥10.0M', '¥8.0M', '¥2.0M', '¥9.0M'], a: 1,
        why: '(¥5,000 − ¥1,000) × 2,000 = ¥8,000,000. ¥10M is revenue, before serving costs.' },
      { q: 'At ¥5,500, how many customers must stay to match ¥8.0M?',
        o: ['1,600', '1,818', '1,778', '2,000'], a: 2,
        why: '¥8,000,000 ÷ ¥4,500 ≈ 1,778. 1,818 is what you get if you wrongly use revenue (¥10M ÷ ¥5,500) instead of contribution.' },
      { q: 'The pilot region lost 4% of customers. What happens to monthly contribution?',
        o: ['It rises to ¥8.64M (+¥640k)', 'It falls to ¥7.65M', 'It stays at ¥8.0M', 'It rises to ¥11M'], a: 0,
        why: '2,000 × 96% = 1,920 customers × ¥4,500 = ¥8,640,000, which is ¥640k more than today.' },
      { q: 'Which step best reduces churn from the price change?',
        o: ['Raise the price without telling anyone', 'Raise it twice in one year', 'Offer the old price only to new customers', 'Explain the reason, give notice and add a feature customers wanted'], a: 3,
        why: 'Customers accept a change they understand and see value in. Surprise increases cause the most cancellations.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A gym has 1,200 members paying ¥8,000 a month; each member costs ¥2,000 a month to serve. It plans ¥8,800. How many members can it lose before it is worse off? Draft three lines for the price-revision notice.',
      hint: 'Old contribution per member vs new. Total today ÷ new contribution per member = members you must keep.',
      solution: '# Model answer\n- Today: (8,000 − 2,000) × 1,200 = ¥7.2M\n- New contribution: 8,800 − 2,000 = ¥6,800\n- Must keep: 7,200,000 ÷ 6,800 ≈ 1,059 members\n- Can lose: about 141 (11.8%)\n- Notice line 1: From 1 June, the monthly fee will be ¥8,800\n- Notice line 2: The reason: higher energy costs and new equipment\n- Notice line 3: Members on yearly plans keep the old fee until renewal',
      lang: 'notes'
    }
  }
});
