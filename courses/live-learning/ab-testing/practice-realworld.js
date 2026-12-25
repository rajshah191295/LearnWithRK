/* Experimentation & A/B Testing track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples (Hayate Delivery, Tsubame Travel, Komorebi are invented). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'marketplace-interference': {
    quiz: [
      { q: 'A coupon test in a delivery app shows +12.4% for treated users, but city orders grew only 3%. Most likely reason?', o: ['Treatment orders used shared couriers, so control got slower and ordered less', 'The coupon was too small', 'Too few users were in the test', 'The test ran during a holiday'], a: 0,
        why: 'This is interference: the treatment harmed the control through the shared courier pool, so the gap overstates the market-level effect.' },
      { q: 'What does a switchback test randomise?', o: ['Users', 'Couriers', 'Time slots for the whole market', 'Restaurants'], a: 2,
        why: 'Each slot (e.g. one hour) has the change on or off for everyone, on a random schedule, so arms do not compete for the same supply at the same time.' },
      { q: 'Why drop the first minutes of each switchback slot?', o: ['To save storage', 'Orders placed just before a switch spill into the next slot (carry-over)', 'Couriers change shifts then', 'Because the first minutes are always slow'], a: 1,
        why: 'Carry-over mixes the two conditions at the boundary. A short burn-in period keeps each slot clean.' },
      { q: 'What is the main cost of switchback or geo designs?', o: ['They are always biased', 'They need a new app version', 'They cannot measure revenue', 'Far fewer units, so results are noisier'], a: 3,
        why: 'A few dozen slots or regions give much less statistical power than thousands of users, so tests run longer or detect only bigger effects.' }
    ],
    tryit: {
      task: '<b>Analyse a switchback.</b> Given orders per hour for 12 slots and a random on/off schedule, print the average for on-slots and off-slots and the lift. Then drop the first slot after every switch (carry-over) and recompute.',
      hint: 'A slot follows a switch when its schedule value differs from the previous slot’s.',
      solution: [
        'SLOTS = [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0]',
        'ORDERS = [104, 101, 99, 102, 104, 101, 103, 100, 102, 103, 99, 100]',
        'def lift(keep):',
        '    on = [o for o, s, k in zip(ORDERS, SLOTS, keep) if s and k]',
        '    off = [o for o, s, k in zip(ORDERS, SLOTS, keep) if not s and k]',
        '    return sum(on) / len(on) / (sum(off) / len(off)) - 1',
        'all_slots = [True] * len(SLOTS)',
        'no_switch = [i == 0 or SLOTS[i] == SLOTS[i - 1] for i in range(len(SLOTS))]',
        'print(f"{lift(all_slots):+.1%} {lift(no_switch):+.1%}")',
        '# +3.0% +4.2%: with few slots, every slot moves the answer'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ship-decision': {
    quiz: [
      { q: 'The lift interval is +0.1% to +2.3%; the change needs +0.5% to pay off. Which decision fits the table?', o: ['Ship at once to 100%', 'Ship small with a ramp and watch', 'Kill it', 'The test is invalid'], a: 1,
        why: 'The interval is above zero but crosses the bar: probably worth it, not certain. Ship carefully, or run longer if the change is costly.' },
      { q: 'Why compare the interval with a business bar, not only with zero?', o: ['Zero is not a valid value', 'Regulators require a bar', 'A significant effect can still be too small to pay for itself', 'It makes the interval narrower'], a: 2,
        why: 'Statistical significance says the effect is probably not zero; the bar says whether it is worth building and running.' },
      { q: 'What should a staged ramp always include?', o: ['A written rollback rule tied to a guardrail', 'A new hypothesis', 'A larger MDE', 'A second control group'], a: 0,
        why: 'Ramping limits the blast radius; a pre-written rollback threshold turns monitoring into a fast, agreed decision.' },
      { q: 'A Japanese travel site’s test ends just before Golden Week. What is a sensible plan?', o: ['Use Golden Week data as the new baseline', 'Stop all monitoring during the holiday', 'Ramp to 100% during the holiday to finish faster', 'Hold the ramp through the holiday and judge against normal weeks'], a: 3,
        why: 'Booking behaviour in a major holiday period differs from normal weeks, so numbers from it should not be read as typical.' }
    ],
    tryit: {
      task: '<b>Encode the decision table.</b> Write <code>decide(lo, hi, bar)</code> returning "ship", "ship small, watch", "no evidence yet" or "kill". Test it on (0.8, 2.0, 0.5), (0.1, 2.3, 0.5), (−0.4, 1.1, 0.5) and (−1.5, −0.2, 0.5).',
      hint: 'Check the lower bound against the bar first, then against zero, then the upper bound against zero.',
      solution: [
        'def decide(lo, hi, bar):',
        '    if lo > bar:',
        '        return "ship"',
        '    if lo > 0:',
        '        return "ship small, watch"',
        '    if hi > 0:',
        '        return "no evidence yet"',
        '    return "kill"',
        'for ci in [(0.8, 2.0), (0.1, 2.3), (-0.4, 1.1), (-1.5, -0.2)]:',
        '    print(ci, decide(*ci, bar=0.5))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'winners-curse': {
    quiz: [
      { q: 'Ten shipped tests report lifts that sum to +14%, but the holdout shows +6.1%. Which is NOT a reason?', o: ['Winner’s curse', 'Novelty effects fading', 'The holdout is randomised', 'Lifts measured on subsets of users'], a: 2,
        why: 'Randomising the holdout is what makes its number trustworthy. The others all make summed lifts too high.' },
      { q: 'Why are the estimates of shipped (significant) tests too high on average?', o: ['Only estimates that noise pushed above the bar get selected', 'Teams round up', 'Significant tests have more users', 'Guardrails add to the lift'], a: 0,
        why: 'Each estimate is truth plus noise. Selecting the ones that cleared a bar keeps those with positive noise, so they overstate the truth.' },
      { q: 'A test shows +2.0% for the 30% of users who reach checkout. Roughly what is the site-wide lift?', o: ['+2.0%', '+6.7%', '+0.3%', '+0.6%'], a: 3,
        why: 'Dilute by the share of users affected: 2.0% × 0.30 ≈ 0.6%.' },
      { q: 'What is the main cost of a long-term global holdout?', o: ['It breaks randomisation', 'Those users miss improvements for months', 'It needs a separate website', 'It doubles the sample size of each test'], a: 1,
        why: 'That is why holdouts are kept small (a few percent) and refreshed regularly.' }
    ],
    tryit: {
      task: '<b>See the winner’s curse.</b> Simulate 1,000 tests whose true lift is always +0.5% with a standard error of 0.5%. “Ship” those with estimate > 1.96 × SE. Print how many shipped, their average estimate, and the true lift.',
      hint: 'estimate = 0.5 + random.gauss(0, 0.5). Average only the shipped estimates.',
      solution: [
        'import random',
        'random.seed(3)',
        'TRUE, SE = 0.5, 0.5',
        'est = [TRUE + random.gauss(0, SE) for _ in range(1_000)]',
        'shipped = [e for e in est if e > 1.96 * SE]',
        'print(len(shipped), round(sum(shipped) / len(shipped), 2), TRUE)',
        '# 149 shipped, average 1.26 vs a true 0.5'
      ].join('\n'),
      lang: 'python'
    }
  }
});
