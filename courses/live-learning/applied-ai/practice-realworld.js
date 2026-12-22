/* Applied AI track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ab-testing': {
    quiz: [
      { q: 'Group A converts at 4.20% and group B at 4.90%. What is the <b>relative lift</b> of B?', o: ['+0.70%', '+4.90%', '+16.7%', '+70%'], a: 2,
        why: 'Lift = (4.90 − 4.20) / 4.20 ≈ 0.167, so +16.7%. The absolute gap is 0.70 percentage points.' },
      { q: 'Why must users be split into A and B <b>at random</b>?', o: ['So both groups are alike in every way except the model they see', 'Random splits need fewer visitors', 'It makes the p-value smaller', 'So the new model sees the best customers'], a: 0,
        why: 'Randomisation makes the groups comparable, so any gap in results can be put down to the change you made.' },
      { q: 'A test gives p = 0.009. What does that mean?', o: ['There is a 0.9% chance that B is better', 'B is 0.9% better than A', 'The model is 99.1% accurate', 'If B were no better, a gap this big would appear by chance only about 0.9% of the time'], a: 3,
        why: 'The p-value measures how surprising the result would be if there were no real difference. Below 0.05 we call it significant.' },
      { q: 'A new model improves offline AUC from 0.86 to 0.91. What should the team do next?', o: ['Ship it everywhere — the accuracy proves it', 'Run an A/B test on a business metric such as orders', 'Retrain until AUC reaches 0.95', 'Compare it with last year’s sales'], a: 1,
        why: 'Offline accuracy is measured on old data and is only a proxy. A controlled online test shows whether it changes what customers actually do.' }
    ],
    tryit: {
      task: 'Write <code>ab_test(va, oa, vb, ob)</code> that returns the relative lift, the z score and the two-sided p-value for visitors <code>va, vb</code> and orders <code>oa, ob</code>. Check it with the lesson’s numbers (12,000 / 504 and 12,000 / 588), then try 2,000 / 84 and 2,000 / 98 — is that still significant?',
      hint: 'Use the pooled rate <code>p = (oa + ob) / (va + vb)</code>, <code>se = sqrt(p(1 − p)(1/va + 1/vb))</code>, <code>z = (rb − ra) / se</code> and <code>p_value = erfc(|z| / √2)</code>.',
      solution: [
        'import math',
        '',
        'def ab_test(va, oa, vb, ob):',
        '    ra, rb = oa / va, ob / vb',
        '    p = (oa + ob) / (va + vb)',
        '    se = math.sqrt(p * (1 - p) * (1 / va + 1 / vb))',
        '    z = (rb - ra) / se',
        '    p_value = math.erfc(abs(z) / math.sqrt(2))',
        '    return round((rb - ra) / ra, 3), round(z, 2), round(p_value, 3)',
        '',
        'print(ab_test(12000, 504, 12000, 588))  # (0.167, 2.6, 0.009)',
        'print(ab_test(2000, 84, 2000, 98))      # (0.167, 1.06, 0.288): same lift, not significant'
      ].join('\n'),
      lang: 'python'
    }
  },

  'build-vs-buy-roi': {
    quiz: [
      { q: 'Over 3 years an option brings $666,667 of benefit and costs $280,000. What is its ROI?', o: ['42%', '138%', '238%', '$386,667'], a: 1,
        why: 'ROI = (benefit − cost) / cost = 386,667 / 280,000 ≈ 1.38, so 138%. $386,667 is the net gain, not the ROI.' },
      { q: 'What is the <b>payback period</b>?', o: ['The first month when cumulative net cash turns positive', 'The length of the vendor contract', 'The time it takes to build the model', 'The month when the benefit starts'], a: 0,
        why: 'Payback is when the money gained since go-live has covered everything spent so far.' },
      { q: 'Why did “build” have the worst ROI in the lesson even though its running cost was low?', o: ['Its model was less accurate', 'It needed more servers', 'It went live in month 9, so it lost 9 months of benefit and had the biggest upfront cost', 'Building is always more expensive'], a: 2,
        why: 'Time to value matters: benefit only starts at go-live, and a large upfront cost takes longer to pay back.' },
      { q: 'When is building your own AI system usually the right call?', o: ['Whenever you have engineers', 'When the AI is a core differentiator, the data is unique and volume makes vendor fees too high', 'When you need it next month', 'When the task is common, such as OCR or translation'], a: 1,
        why: 'Build for your edge; buy commodity capabilities and get value fast.' }
    ],
    tryit: {
      task: 'Write <code>three_years(upfront, run, live_at, benefit=250_000)</code> that returns the 3-year ROI and the payback month. Check the lesson’s three options, then find the highest yearly fee for <b>buy</b> (in $5,000 steps) at which its ROI beats fine-tune’s.',
      hint: 'Live months = 36 − live_at. Benefit and run cost only count for live months. Payback = <code>live_at + ceil(upfront / ((benefit − run) / 12))</code>. Loop over fees in steps of $5,000.',
      solution: [
        'import math',
        '',
        'def three_years(upfront, run, live_at, benefit=250_000, months=36):',
        '    live = months - live_at',
        '    gain = benefit * live / 12',
        '    cost = upfront + run * live / 12',
        '    net = (benefit - run) / 12',
        '    return round((gain - cost) / cost, 2), live_at + math.ceil(upfront / net)',
        '',
        'print(three_years(300_000, 60_000, 9))   # (0.29, 28)',
        'print(three_years(20_000, 120_000, 1))   # (0.97, 3)',
        'print(three_years(120_000, 60_000, 4))   # (1.38, 12)',
        '',
        'ft_roi = three_years(120_000, 60_000, 4)[0]',
        'for fee in range(120_000, 0, -5_000):',
        '    if three_years(20_000, fee, 1)[0] > ft_roi:',
        '        print("buy beats fine-tune at a fee of", fee)  # 95000',
        '        break'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ai-case-study': {
    quiz: [
      { q: 'Why did FreshCart run the pilot with a <b>control group</b> of similar stores?', o: ['To train the model on more data', 'To show the waste drop came from the AI and not from the season', 'Because the AI was too expensive for 10 stores', 'To test the order screen design'], a: 1,
        why: 'Waste can fall for many reasons. Comparing with similar stores that did not get the AI isolates its effect.' },
      { q: 'What is <b>data drift</b>?', o: ['A bug in the data pipeline', 'Training data that is too small', 'Inputs in production changing over time, so the model’s accuracy drops', 'A model that slowly forgets its weights'], a: 2,
        why: 'New products, seasons or customer behaviour change the data. Monitoring error and inputs catches it so you can retrain.' },
      { q: 'Managers accepted 82% of suggestions by week 8. What is the override rate, and why track it?', o: ['18% — it shows trust and adoption, and the edits become training data', '82% — it is the model’s accuracy', '18% — it is the waste rate', '0% — overrides should be blocked'], a: 0,
        why: 'Override rate = 100% − acceptance. It is an adoption KPI, and each override is a labelled example for the next model.' },
      { q: 'Why scale in waves (5 → 40 → 200 stores) instead of all at once?', o: ['Servers cannot handle 200 stores', 'Waves are cheaper to train', 'The model needs one store at a time', 'Each wave proves the KPIs hold before more stores are exposed to any problem'], a: 3,
        why: 'Waves limit the damage from surprises and give time to fix data, training and support issues.' }
    ],
    tryit: {
      task: 'Write <code>weekly_check(mape_by_week, threshold=0.15)</code> that returns the weeks (1-based) where the forecast error passed the threshold. Test it with <code>[0.12, 0.11, 0.12, 0.13, 0.12, 0.16, 0.19]</code>. Then write <code>value(stores, sales, before, after)</code> and check that 200 stores with $4M sales and waste 6.0% → 4.8% give $9.6M a year.',
      hint: 'Use <code>enumerate(..., start=1)</code> to get 1-based week numbers. The value is <code>stores × sales × (before − after) / 100</code>.',
      solution: [
        'def weekly_check(mape_by_week, threshold=0.15):',
        '    return [w for w, m in enumerate(mape_by_week, start=1) if m > threshold]',
        '',
        'def value(stores, sales, before, after):',
        '    return stores * sales * (before - after) / 100',
        '',
        'print(weekly_check([0.12, 0.11, 0.12, 0.13, 0.12, 0.16, 0.19]))  # [6, 7]',
        'print(round(value(200, 4_000_000, 6.0, 4.8)))  # 9600000'
      ].join('\n'),
      lang: 'python'
    }
  }
});
