/* How Human Behaviour Works — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'choice-architecture': {
    quiz: [
      {
        q: 'Kestrel offers the same savings plan two ways. With <b>opt-in</b>, 400 of 1,000 staff join. With <b>opt-out</b>, 900 stay in. What changed?',
        o: [
          'The plan got better',
          'Staff were forced to join',
          'Different staff were asked',
          'Only the default: what happens if a person does nothing'
        ],
        a: 3,
        why: 'The plan, the people and the freedom to choose were the same. Only the default changed, and doing nothing is what most people do.'
      },
      {
        q: 'A 5-step sign-up form keeps 80% of people at each step. Out of 1,000 who start, about how many finish?',
        o: ['800', '600', '328', '200'],
        a: 2,
        why: '1,000 × 0.8 × 0.8 × 0.8 × 0.8 × 0.8 ≈ 328. Each extra step multiplies the loss, so removing steps (friction) has a big effect.'
      },
      {
        q: 'Which of these is <b>sludge</b>, not a nudge?',
        o: [
          'Putting fruit first on the canteen counter, with cake still on sale',
          'Enrolling staff in a pension with a one-click opt-out',
          'A free trial that can only be cancelled by phone during office hours',
          'Showing 6 clear options with a sensible default'
        ],
        a: 2,
        why: 'Sludge is friction that works against the person. The other three make a good option easy while leaving people free to choose otherwise.'
      },
      {
        q: 'Why is “we just won’t design the choice, so we don’t influence anyone” not possible?',
        o: [
          'Because laws require a default',
          'Because any layout still has a first option, a default and some steps',
          'Because people always choose randomly',
          'Because nudges only work online'
        ],
        a: 1,
        why: 'There is no neutral design. Even a plain list has an order, and even an empty form has a “do nothing” outcome. The question is only whether you design it with care.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Only 30% of staff at your company finish the yearly security training. The current process: an e-mail link, a log-in page, a 40-minute video, then a 20-question test. Use the four tools (default, order, friction, fewer options) to redesign it, and check each change with the nudge-or-sludge test.',
      hint: 'Where can you set a default (for example a booked time slot)? Which steps can go? Can the training be split into smaller parts? Can people still opt out or reschedule easily?',
      solution: [
        '# Model answer · security training',
        'Default: book everyone a 15-min slot in their',
        '  calendar; one click to move it',
        'Friction: link opens the course already signed in;',
        '  no separate log-in page',
        'Fewer options: 3 short videos of 5 min each,',
        '  each with 3 questions, not one long test',
        'Order: the most useful topic (phishing) first',
        'Timely: send it on a quiet day, not month end',
        '',
        '# Nudge or sludge check',
        '- Easy to reschedule? yes, one click',
        '- Would we explain it in public? yes',
        'Measure: finish rate before vs after'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'framing-effect': {
    quiz: [
      {
        q: 'In the classic study, 72% chose “200 people will be saved” but only 22% chose “400 people will die”. Why is this surprising?',
        o: [
          'Because 400 is more than 200',
          'Because both describe exactly the same outcome out of 600',
          'Because people did not read the question',
          'Because the second option was a gamble'
        ],
        a: 1,
        why: 'Out of 600 people, “200 saved” and “400 die” are the same result. Only the description changed, yet the choices flipped.'
      },
      {
        q: 'According to the lesson, how does the frame change how much risk people take?',
        o: [
          'Gain frames make people play safe; loss frames make them gamble',
          'Gain frames make people gamble; loss frames make them play safe',
          'Frames change what people say but not what they choose',
          'Only experts are affected'
        ],
        a: 0,
        why: 'When outcomes feel like gains, people prefer the sure thing. When they feel like losses, people take a gamble to try to avoid a sure loss.'
      },
      {
        q: 'A yoghurt label says “95% fat-free” instead of “5% fat”. Which kind of framing is this?',
        o: ['Risky-choice framing', 'Attribute framing', 'Goal framing', 'Anchoring'],
        a: 1,
        why: 'Attribute framing describes one feature of a thing in a positive or negative way. No risk or goal is involved.'
      },
      {
        q: 'Which is the best way to protect a decision from framing?',
        o: [
          'Always choose the option described as a gain',
          'Always choose the safest option',
          'Restate each option the other way and give both counts',
          'Decide quickly before the frame takes effect'
        ],
        a: 2,
        why: 'Flipping the frame (“200 saved” and “400 die”) puts both sides in front of you, so the description no longer chooses for you.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Your team’s monthly report says: “Our website was up 99% of the time this month — excellent!” and “A new checkout raised sales by 2%.” Rewrite both lines so the reader sees both frames, using counts where you can (a month has about 720 hours; last month had 5,000 sales).',
      hint: '1% of 720 hours is how many hours down? 2% of 5,000 is how many extra sales? Say the good side and the other side in the same sentence.',
      solution: [
        '# Model answer · both frames',
        'Uptime: up 99% of the time = about 713 of 720',
        '  hours; down for about 7 hours (1%).',
        '  Is 7 hours of downtime OK for our users?',
        '',
        'Sales: +2% = about 100 more sales',
        '  (5,000 → 5,100). Compared with what?',
        '  Was there a sale or holiday this month?',
        '',
        'Rule: give the count, the other side,',
        'and the reference point.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'anchoring': {
    quiz: [
      {
        q: 'Ana sees “$1,600” and ends at $900; Ben sees “$200” and ends at $600. What explains the $300 gap?',
        o: [
          'Ana knows more about bikes',
          'The bike changed in value between their guesses',
          'Each adjusted from their anchor and stopped at the first value that seemed plausible',
          'Ben was trying to buy it cheaply'
        ],
        a: 2,
        why: 'Both adjusted in the right direction but stopped at the edge of the plausible range nearest their anchor: the top for Ana, the bottom for Ben.'
      },
      {
        q: 'What is <b>selective accessibility</b>?',
        o: [
          'Only some people are affected by anchors',
          'People pick the option that is easiest to reach',
          'People ignore numbers they do not trust',
          'The anchor brings to mind facts that match it, which then shape the estimate'
        ],
        a: 3,
        why: 'Thinking “could it be worth $1,600?” makes you search for reasons it could (barely used, top brand). A low anchor brings up flaws instead.'
      },
      {
        q: 'In the simple midpoint model, the buyer always counters $700. The seller opens at $1,200 instead of $900. How much higher is the deal?',
        o: ['$50', '$150', '$300', '$500'],
        a: 1,
        why: 'Midpoints: (1,200 + 700) / 2 = $950 and (900 + 700) / 2 = $800. The higher first offer moves the deal by $150.'
      },
      {
        q: 'A seller opens far too high. What is the best reply for the buyer?',
        o: [
          'Reply with a small step down from their number',
          'Accept to keep things friendly',
          'Answer with your own evidence-based number and the reasons for it',
          'Ask them to split the difference'
        ],
        a: 2,
        why: 'A small step from their number accepts their anchor. Re-anchoring with your own evidence moves the starting point of the talk.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Your manager asks “The vendor says this project will take 12 months. How long do you think it will take?” Plan how you would make an estimate that is not pulled by the 12-month anchor. Write at least four concrete steps.',
      hint: 'Think: estimate before you look again, use outside data (similar past projects), consider the opposite, and ask others to estimate on their own first.',
      solution: [
        '# Model answer · estimate without the anchor',
        '1. Break the work into parts; estimate each part',
        '   before looking at the vendor number again',
        '2. Reference class: how long did our last 3',
        '   similar projects take? (e.g. 15, 18, 20 months)',
        '3. Consider the opposite: why could 12 months',
        '   be wrong? (new tech, a team still hiring)',
        '4. Ask 3 people to estimate alone, then compare',
        '5. Give a range: 15–20 months, most likely 17,',
        '   and say what it is based on'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'sunk-cost': {
    quiz: [
      {
        q: 'Orbit has cost $80k. Finishing needs $40k more and it will be worth $30k. Beacon needs $40k and will be worth $70k. Looking only forward, what is the net result of each?',
        o: [
          'Orbit −$10k, Beacon +$30k',
          'Orbit −$90k, Beacon −$50k',
          'Orbit +$70k, Beacon +$30k',
          'Both the same, because $80k is already spent'
        ],
        a: 0,
        why: 'Future value minus future cost: Orbit 30 − 40 = −10; Beacon 70 − 40 = +30. The $80k is gone in both futures, so it does not change the gap.'
      },
      {
        q: 'Why does the $80k already spent <b>not</b> help choose between continuing and switching?',
        o: [
          'Because $80k is a small amount',
          'Because it is the same in both options, so it cannot tell them apart',
          'Because it was spent by another team',
          'Because accountants ignore old costs'
        ],
        a: 1,
        why: 'A cost that is paid whatever you choose appears in every option. Adding it to all options changes every total by the same amount and leaves the best choice the same.'
      },
      {
        q: 'Which of these should <b>still</b> be counted when deciding whether to stop a project?',
        o: [
          'The hours the team has already worked',
          'The money already spent on licences',
          'A cancellation fee you would have to pay if you stop',
          'The pride the sponsor feels in the original plan'
        ],
        a: 2,
        why: 'A cancellation fee is a future cost of one option, so it belongs in the comparison. Hours and money already spent are sunk.'
      },
      {
        q: 'Which question best avoids the sunk cost trap at a project review?',
        o: [
          '“How much have we spent so far?”',
          '“How close are we to done?”',
          '“If we were starting today, would we fund this?”',
          '“Who approved this project?”'
        ],
        a: 2,
        why: 'The starting-today question removes the past from the decision and compares the remaining cost and value with other uses of the same money and people.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> You paid $500 for a 10-week evening course. After 4 weeks you find it slow and you are learning little. A free online course covers the same topic better, and the evenings could go to it instead. The school refunds nothing. Decide whether to continue, and show your reasoning without using the sunk cost.',
      hint: 'The $500 is gone either way. Compare the next 6 weeks of each option: what you will learn, the time it takes, any extra money. Are there real future reasons to stay (a certificate you need, people you meet)?',
      solution: [
        '# Model answer · course decision',
        'Sunk: $500 and 4 weeks (same in every option)',
        '',
        'Option 1 · stay 6 more weeks',
        '  cost: 6 evenings · value: little new learning',
        '  + a certificate (do I need it?)',
        'Option 2 · switch to the free course',
        '  cost: same evenings · value: better learning',
        '',
        'Decision: switch, unless the certificate is',
        'needed for work (a real future value).',
        'Stop rule for next time: review after week 2.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
