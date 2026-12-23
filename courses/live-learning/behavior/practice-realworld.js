/* How Human Behaviour Works — "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Companies and people are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'bh-habit-app': {
    quiz: [
      {
        q: 'Pebble’s old onboarding kept 80 of 1,000 sign-ups to day 30; the new one kept 150. What is the day-30 retention of each?',
        o: ['0.8% and 1.5%', '8% and 15%', '80% and 150%', '8% and 23%'],
        a: 1,
        why: 'Retention = still active ÷ sign-ups: 80 / 1,000 = 8% and 150 / 1,000 = 15%. That is about 1.9 times as many learners kept.'
      },
      {
        q: 'Why is “After my morning coffee, I do one lesson” a better cue than a push notification at noon?',
        o: [
          'Notifications are always ignored',
          'It ties the action to a routine that already happens every day in the same context',
          'Coffee makes people learn faster',
          'It removes the need for any reward'
        ],
        a: 1,
        why: 'Habits form through repetition in a stable context. Anchoring to an existing routine gives a reliable cue the user chose; a random alert at a random moment does not.'
      },
      {
        q: 'The first lesson shrinks from 15 minutes to 2. Which part of the habit loop does this change?',
        o: ['The cue', 'The craving', 'The effort needed for the response', 'The reward'],
        a: 2,
        why: 'It makes the response easy. Starting is the hardest part, and a tiny first step lowers the barrier, so the loop actually runs and can repeat.'
      },
      {
        q: 'Of 400 users who broke a streak, 180 quit within a week. A weekly “streak freeze” cut that to 100. What does this show?',
        o: [
          'Streaks should be removed from every app',
          'A sticky feature can also push people away; soften the loss and measure it',
          'People who break streaks were never real users',
          'Quitting has nothing to do with streaks'
        ],
        a: 1,
        why: 'A long streak becomes something to lose. When it breaks, the loss can end the habit (45% quit). The freeze cut that to 25% while keeping the daily cue.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> StepUp (fictional) is an app that reminds office workers to take a 5-minute walk. Of 1,000 sign-ups, 600 are active on day 1 and only 60 on day 30. The app sends a reminder every 2 hours and shows a weekly report on Sundays. Redesign the cue, effort, reward and repeat, and say how you will test it.',
      hint: 'Look at each part of the loop: is the cue tied to something stable? Is the action small? Does the reward come right away? Then plan a fair A/B test with one fixed metric.',
      solution: [
        '# Diagnosis',
        'Day-30 retention: 60 / 1,000 = 6%',
        'Cue: alerts every 2 h, random moments → easy to ignore',
        'Effort: 5 minutes in the middle of work → often “not now”',
        'Reward: only on Sundays → too late to link to the walk',
        '',
        '# Redesign',
        '1. Cue: user picks an anchor: “After my first meeting”',
        '2. Effort: start with a 1-minute stretch at the desk',
        '3. Reward: a step count and a tick right after',
        '4. Repeat: same anchor every workday',
        'Streaks: count weekdays only, one free miss a week',
        '',
        '# Test',
        '- Randomly split new sign-ups: old vs new, same weeks',
        '- Main metric: active on day 30 (decided in advance)',
        '- Also watch: quits after a missed day, opt-outs',
        '- Ship only if day-30 retention is clearly higher'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'bh-change-at-work': {
    quiz: [
      {
        q: 'In COM-B, what does the “O” stand for, and which example fits it?',
        o: [
          'Obligation: the rule says you must',
          'Opportunity: the old form is one click away, the new tool is three',
          'Outcome: the result you want',
          'Ownership: the manager owns the change'
        ],
        a: 1,
        why: 'Opportunity covers what the setting allows: time, tools, defaults, access, and what people around you do. A harder-to-reach tool is an opportunity barrier.'
      },
      {
        q: 'Of 140 non-users, 28 say “I don’t know how”, 70 “the old form is easier”, 42 “I don’t see the point”. What should come first?',
        o: [
          'A stronger memo about why the tool matters',
          'Training for everyone',
          'Make the new tool the easy default and retire the old form',
          'Wait for people to get used to it'
        ],
        a: 2,
        why: 'Opportunity is the biggest barrier (70 of 140 = 50%). Fix it first. A memo targets motivation (30%) and training targets capability (20%).'
      },
      {
        q: 'Why did the first memo raise adoption only to 30%?',
        o: [
          'Memos are never read',
          'It only tried to change motivation, while most people were blocked by the setting',
          'The tool was bad',
          'Staff dislike change'
        ],
        a: 1,
        why: 'A behaviour needs capability, opportunity and motivation together. A memo touches only motivation, so people who wanted to but found the old form easier did not switch.'
      },
      {
        q: 'Adoption reaches 86%. What is the best next step for the last 14%?',
        o: [
          'Report them to their managers',
          'Ask them what still blocks them, and keep a fallback for real edge cases',
          'Remove the fallback at once',
          'Ignore them; 86% is enough'
        ],
        a: 1,
        why: 'The last holdouts often have a real reason, such as a type of expense the tool cannot handle. Asking finds those gaps; a fallback keeps the change fair.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> At Harbor Clinic (fictional), only 25% of 120 nurses use the new shift-swap app; the rest still swap shifts on a paper board. A quick survey of the 90 non-users says: “no time to learn it” (18), “the board is right next to the break room” (27), “my team still uses the board, so swaps happen there” (45). Use COM-B to plan the rollout in order.',
      hint: 'Put each answer in C, O or M (social opportunity counts as O). Work out the percentages, then fix the biggest barrier first.',
      solution: [
        '# Diagnose (90 non-users)',
        'Capability: no time to learn it → 18 = 20%',
        'Opportunity (physical): board is next to the break room → 27 = 30%',
        'Opportunity (social): my team uses the board → 45 = 50%',
        '→ Opportunity is 80% of the problem',
        '',
        '# Plan, biggest barrier first',
        '1. Social: move whole teams at once; charge nurses go first',
        '   and post each team’s swaps in the app',
        '2. Physical: a tablet with the app where the board was;',
        '   retire the board after 2 weeks',
        '3. Capability: a 5-minute demo at shift handover',
        '',
        '# Keep it fair',
        '- Keep a paper fallback for app outages',
        '- Ask remaining non-users what still blocks them',
        '- Measure: share of swaps made in the app, weekly'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'bh-pricing': {
    quiz: [
      {
        q: 'Which option is a <b>decoy</b> for the $12 Plus plan (100 GB + sharing)?',
        o: [
          'A $5 Basic plan with 5 GB',
          'An $11 plan with 100 GB and no sharing',
          'A $30 Team plan with 2 TB',
          'A free trial of Plus'
        ],
        a: 1,
        why: 'A decoy is clearly worse than the target on what matters but close in price. For one dollar more, Plus adds sharing, so Plus suddenly looks like a bargain.'
      },
      {
        q: 'Per 100 buyers: 42 pick Basic ($5), 4 pick Plus Storage ($11), 54 pick Plus ($12). What is the revenue?',
        o: ['$752', '$860', '$902', '$1,000'],
        a: 2,
        why: '42 × 5 + 4 × 11 + 54 × 12 = 210 + 44 + 648 = $902.'
      },
      {
        q: 'Revenue rose 20%, but by month 3 Plus cancellations went from 10% to 15%. What should the team conclude?',
        o: [
          'The decoy failed; remove it',
          'The decoy still helps, but less than it first seemed; judge it on revenue that stays',
          'Cancellations do not matter',
          'Raise the price of Basic'
        ],
        a: 1,
        why: 'Revenue from people still paying rose from $683 to $784, about 15%. Still a gain, but smaller. Some buyers were nudged into a plan they did not need.'
      },
      {
        q: 'Which version of the decoy is <b>not</b> honest?',
        o: [
          'Plus Storage is a real plan that you can buy and use',
          'Every plan shows its full price',
          'Plus Storage cannot actually be bought; the button says “sold out”',
          'Customers can downgrade online at any time'
        ],
        a: 2,
        why: 'A fake option misleads people about their real choices. An honest decoy is a real, clearly described plan; it only changes the comparison.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Bean Box (fictional) sells coffee subscriptions: Small, 250 g for $9, and Large, 1 kg for $24. Per 100 buyers, 70 choose Small and 30 choose Large. The team wants more Large buyers. Design one honest decoy, estimate revenue if shares move to 50 / 5 / 45 (Small / decoy / Large), and list what you will check before keeping it.',
      hint: 'Make the decoy a bit worse than Large at almost the same price. Revenue = Σ buyers × price. Then think beyond the first month.',
      solution: [
        '# Decoy',
        'Medium: 750 g for $23 (only $1 less than 1 kg)',
        'Next to it, Large looks like the best deal',
        '',
        '# Revenue per 100 buyers',
        'Now:  70 × 9 + 30 × 24 = 630 + 720 = $1,350',
        'Test: 50 × 9 + 5 × 23 + 45 × 24',
        '    = 450 + 115 + 1,080 = $1,645 (+22%)',
        '',
        '# Check before keeping it',
        '- Run it as an A/B test on new visitors only',
        '- Month 2–3: cancellations and skipped deliveries',
        '  (do Large buyers end up with too much coffee?)',
        '- Revenue from customers still subscribed',
        '',
        '# Keep it honest',
        '- Medium is a real plan, delivered as described',
        '- Easy to change size or pause online'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'bh-ethical-persuasion': {
    quiz: [
      {
        q: 'Which question belongs to the three-question test in the lesson?',
        o: [
          'Does it raise conversion this week?',
          'Would it still work if users saw it clearly?',
          'Do competitors do the same?',
          'Is it cheap to build?'
        ],
        a: 1,
        why: 'The test asks: is it open (still works when seen), is the user free (easy to say no or undo), and is it for them (would they thank you later)?'
      },
      {
        q: 'A “No thanks, I like paying more” button is an example of…',
        o: ['Social proof', 'A helpful default', 'Confirmshaming', 'A reminder nudge'],
        a: 2,
        why: 'Confirmshaming makes people feel bad for saying no. It fails the “free” test because refusing comes with a small insult.'
      },
      {
        q: 'Per 1,000 bookings a pre-ticked box sells 380 policies and 160 ask for refunds; a clear opt-in sells 150 with 6 refunds. How many policies are kept in each case?',
        o: ['380 and 150', '220 and 144', '160 and 6', '540 and 156'],
        a: 1,
        why: 'Kept = sold − refunded: 380 − 160 = 220 and 150 − 6 = 144. The pre-tick looks better on sales, but most of the gap disappears in refunds.'
      },
      {
        q: 'Why did the honest flow earn more over a year in the case?',
        o: [
          'Insurance became more expensive',
          'Customers who were not tricked came back more often (310 vs 240 repeat bookings)',
          'Refunds were not counted',
          'The EU paid a bonus for honest design'
        ],
        a: 1,
        why: 'Repeat bookings at $40 margin (12,400 vs 9,600) outweighed the lost insurance revenue (2,736 vs 4,180): $15,136 against $13,780.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Audit the sign-up flow of LoopFit (fictional), a gym app, with the three-question test: (1) a free trial that turns into a paid plan with no reminder, (2) the “monthly” plan is selected by default and shows its price clearly, (3) a banner “12 people near you joined today” that shows a real count, (4) cancelling needs a visit to the gym. Mark each nudge or dark pattern and propose a fix.',
      hint: 'For each item ask: open? free? for them? One failure is enough to call it a dark pattern.',
      solution: [
        '# Audit (open · free · for them)',
        '1. Silent trial → paid: ✗ · ✓ · ✗ → dark',
        '   Fix: email 3 days before the first charge,',
        '   one-click cancel in that email',
        '2. Monthly plan by default, price clear: ✓ · ✓ · ✓ → nudge',
        '   (most users want monthly; easy to change)',
        '3. “12 people near you joined today” (true): ✓ · ✓ · ✓ → nudge',
        '   Keep it only while the number is real',
        '4. Cancel in person only: ✓ · ✗ · ✗ → dark',
        '   Fix: cancel online in the same number of steps as sign-up',
        '',
        '# Business case to bring',
        '- Refunds and chargebacks from surprise charges',
        '- Complaints and app-store reviews',
        '- Rejoin rate of people who left on good terms',
        '- Legal risk (auto-renewal and cancellation rules)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
