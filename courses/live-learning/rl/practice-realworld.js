/* Reinforcement Learning track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rlx-bandit-recommendations': {
    quiz: [
      {
        q: 'In the lesson, 9,000 visitors a day for 3 days could all have seen banner C (7%). The A/B test got 1,440 clicks. What is its <b>regret</b>?',
        o: ['1,440 clicks', '450 clicks', '240 clicks', '630 clicks'],
        a: 1,
        why: 'Best possible = 27,000 × 0.07 = 1,890 clicks. Regret = 1,890 − 1,440 = 450 clicks lost by showing the weaker banners.'
      },
      {
        q: 'Why does the bandit keep giving A and B <b>10% each</b> after day 1 instead of 0%?',
        o: [
          'Because an A/B test needs equal groups',
          'To make the total number of views add up to 9,000',
          'Because the leader can only take 80% by law',
          'So it keeps collecting data and can notice if an early estimate was wrong or a banner gets better'
        ],
        a: 3,
        why: 'With 0% the bandit never sees those banners again, so a wrong early guess could never be corrected. The floor is cheap insurance.'
      },
      {
        q: 'Banner A was shown 9,000 times in the A/B test but only 4,800 times by the bandit. What does that change?',
        o: [
          'The bandit’s estimate of A’s click rate has a wider margin of error (±0.55 vs ±0.40 points)',
          'The bandit’s estimate of A is more precise',
          'Nothing, because the true rate is the same',
          'The bandit got fewer total clicks'
        ],
        a: 0,
        why: 'The margin of a rate shrinks with √n. Fewer views of A means a less precise estimate. This is the price a bandit pays for earning more clicks.'
      },
      {
        q: 'Lumo Books wants to test a <b>new subscription price</b> and must report exactly how much it changes sign-ups. Which approach fits best?',
        o: [
          'A bandit, because it earns more during the test',
          'Always show the current price and guess',
          'An A/B test with a fixed split, because it gives a precise, unbiased effect size',
          'A bandit with no exploration floor'
        ],
        a: 2,
        why: 'When the goal is a precise measurement for a big decision, a fixed split is the right tool. Bandits suit short-lived choices where lost clicks matter more.'
      }
    ],
    tryit: {
      task: 'Write <code>regret(ctr, shows)</code>. It gets the true click rates and how many times each option was shown, and returns the clicks lost compared with showing the best option every time. Check it with the lesson’s bandit: <code>ctr = [0.04, 0.05, 0.07]</code>, <code>shows = [4800, 4800, 17400]</code> should give 240.',
      hint: 'Expected clicks = Σ shows[k] · ctr[k]. Best = (total shows) · max(ctr). Regret is the difference.',
      solution: [
        'def regret(ctr, shows):',
        '    got = sum(n * p for n, p',
        '              in zip(shows, ctr))',
        '    best = sum(shows) * max(ctr)',
        '    return best - got',
        '',
        'print(round(regret([0.04, 0.05, 0.07],',
        '                   [4800, 4800, 17400])))',
        '# 240'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rlx-inventory': {
    quiz: [
      {
        q: 'In the coffee kiosk MDP, what is the <b>state</b>?',
        o: ['The price of a case', 'The number of cases ordered', 'The number of cases left on the shelf on Monday', 'The profit for the year'],
        a: 2,
        why: 'The state is what you know when you decide. Here that is the stock left (0–3). The order size is the action, and profit is the reward.'
      },
      {
        q: 'With 1 case left the kiosk orders 1 (2 on the shelf) and sells nothing that week. Price 100, cost 40, holding 10 per unsold case. What is the reward?',
        o: ['−60', '−40', '0', '−20'],
        a: 0,
        why: 'Revenue 0, order cost −40, and 2 unsold cases × 10 = −20. Total −60, and next week starts with s = 2.'
      },
      {
        q: 'The plan says “order 2, 1, 0, 0” for s = 0, 1, 2, 3. How can staff say this as one rule?',
        o: ['Always refill to 3', 'Order 1 every week', 'Never order when the shelf has stock', 'Fill the shelf up to 2 cases'],
        a: 3,
        why: 'In each state the order brings the shelf to 2 (or leaves it as it is if it already has 2 or more). That “order up to” rule earned almost the same as the full plan.'
      },
      {
        q: 'Why should the team be careful with demand estimated from the sales log?',
        o: [
          'Sales logs are always too high',
          'In weeks when the shelf ran out, sales were lower than real demand, so demand is underestimated',
          'The MDP cannot use probabilities',
          'Planning only works with exactly 50 weeks of data'
        ],
        a: 1,
        why: 'This is <b>censored demand</b>: an empty shelf hides customers who wanted to buy. The model then plans for too little stock.'
      }
    ],
    tryit: {
      task: 'Using <code>week()</code> and <code>P</code> from the lesson, write <code>exp_reward(s, a)</code> that returns the expected reward for one week (no future). Check that <code>exp_reward(1, 1)</code> is 50, then find which order has the highest one-week reward from an empty shelf (s = 0).',
      hint: 'Sum <code>p * r</code> over the outcomes of <code>week(s, a)</code>. Then loop over <code>a</code> in <code>range(CAP + 1)</code>.',
      solution: [
        'def exp_reward(s, a):',
        '    return sum(p * r for p, r, _',
        '               in week(s, a))',
        '',
        'print(exp_reward(1, 1))   # 50.0',
        'best = max(range(CAP + 1),',
        '           key=lambda a: exp_reward(0, a))',
        'print(best)               # 1',
        '# One week alone says 1; planning a year',
        '# ahead says 2, because stock carries over.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rlx-sim-to-real': {
    quiz: [
      {
        q: 'The robot scored 96% in the simulator and 58% on the real floor. What is this difference called?',
        o: ['Overfitting to the reward', 'Exploration noise', 'Catastrophic forgetting', 'The reality gap (sim-to-real gap)'],
        a: 3,
        why: 'The simulator did not match the real world (here, floor friction), so a policy that was good in simulation failed on real floors.'
      },
      {
        q: 'What does <b>domain randomization</b> do in <code>train(0.30, 0.90)</code>?',
        o: [
          'It picks random actions during evaluation',
          'Each training episode uses a different friction drawn from 0.30–0.90, so the policy must work across that range',
          'It randomly removes floors from the test',
          'It changes the reward at random'
        ],
        a: 1,
        why: 'Sampling the simulator settings every episode forces the policy to cope with all of them, including the slippery real floors.'
      },
      {
        q: 'Why did the randomized policy score <b>lower</b> in the simulator (93% vs 96%)?',
        o: [
          'It was trained for fewer steps',
          'The simulator was broken',
          'It must work on many frictions, so it cannot exploit the one grippy value; it trades a little peak score for robustness',
          'Randomization always lowers every score'
        ],
        a: 2,
        why: 'A robust policy is more careful. It loses a little where conditions are easy and gains a lot where they are hard: 58% → 89% on the real site.'
      },
      {
        q: 'Which rollout is the safest for the new policy?',
        o: [
          'Shadow mode, then one aisle, then the whole site, with an automatic stop if success falls below 85%',
          'Switch the whole site at once, because the simulator score is high',
          'Run it only at night without monitoring',
          'Ask the robot to report its own confidence and skip testing'
        ],
        a: 0,
        why: 'Small, watched steps with a stop rule limit the damage if the real world surprises you again.'
      }
    ],
    tryit: {
      task: 'Write <code>site_score(share, rate)</code> that returns the weighted success over all floors, and use it to compute both policies from the lesson. Fixed policy rates: dry 0.92, polished 0.40, dusty 0.28. Randomized: 0.93, 0.88, 0.84. Shares: 0.40, 0.35, 0.25.',
      hint: 'Multiply each floor’s rate by its share and add them up. The shares must add up to 1.',
      solution: [
        'SHARE = {"dry": .40, "polished": .35,',
        '         "dusty": .25}',
        'fixed = {"dry": .92, "polished": .40,',
        '         "dusty": .28}',
        'rand = {"dry": .93, "polished": .88,',
        '        "dusty": .84}',
        '',
        'def site_score(share, rate):',
        '    return sum(share[f] * rate[f]',
        '               for f in share)',
        '',
        'print(round(site_score(SHARE, fixed), 3))',
        'print(round(site_score(SHARE, rand), 3))',
        '# 0.578 and 0.89'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rlx-pitfalls': {
    quiz: [
      {
        q: 'A random agent averages 20 and the trained bot scores 24 after 1M steps. What does this tell you first?',
        o: [
          'The bot has barely learned anything; look for a bug before tuning the algorithm',
          'The bot is 20% better, so it is ready to ship',
          'The random agent is too strong',
          'Training needs 100× more steps'
        ],
        a: 0,
        why: 'Being only slightly above random after a long run usually means a bug in the setup (rewards, done flags, observations), not a lack of tuning.'
      },
      {
        q: 'An episode ends because of a <b>500-step time limit</b> (truncated, not terminated). What should the value target be?',
        o: ['r only, because the episode ended', 'Zero', 'r + γ·V(s′), because the future still exists', 'r − γ·V(s′)'],
        a: 2,
        why: 'Only a real terminal state has no future. At a time limit the agent could have kept going, so you still bootstrap from V(s′).'
      },
      {
        q: 'Five seeds finish at 182, 175, 64, 190 and 179. Which report is honest?',
        o: [
          '“Our agent scores 190.”',
          'Mean 158, median 179, standard deviation 53, worst 64, over 5 seeds',
          '“4 runs scored about 180” (drop the failed one)',
          'Only the median, 179'
        ],
        a: 1,
        why: 'Report the spread and the worst run with the average. Hiding a collapsed seed makes the method look more reliable than it is.'
      },
      {
        q: 'Why did the team change the crash penalty from −1,000 to −10?',
        o: [
          'To make crashes allowed',
          'Because negative rewards are not allowed in RL',
          'To make the episode shorter',
          'Huge rewards make value targets swing by thousands, which makes training unstable; −10 still makes crashes clearly bad'
        ],
        a: 3,
        why: 'Keeping rewards on a moderate scale (or normalising them) keeps the value loss and gradients in a range the optimiser can handle.'
      }
    ],
    tryit: {
      task: 'Write <code>summary(finals, rule)</code> that returns a dict with the mean, median, standard deviation, worst run, and how many seeds beat a baseline score <code>rule</code>. Then decide: ship only if the mean beats <code>rule</code> <b>and</b> the worst run is at least 90% of <code>rule</code>. Test with <code>[182, 175, 64, 190, 179]</code> and <code>rule = 150</code>.',
      hint: 'Use <code>statistics.mean</code>, <code>median</code> and <code>stdev</code>. Count with <code>sum(f &gt; rule for f in finals)</code>.',
      solution: [
        'from statistics import mean, median, stdev',
        '',
        'def summary(finals, rule):',
        '    return {"mean": mean(finals),',
        '            "median": median(finals),',
        '            "sd": round(stdev(finals), 1),',
        '            "worst": min(finals),',
        '            "beat": sum(f > rule',
        '                        for f in finals)}',
        '',
        's = summary([182, 175, 64, 190, 179], 150)',
        'ship = (s["mean"] > 150',
        '        and s["worst"] >= 0.9 * 150)',
        'print(s, ship)',
        '# mean 158, worst 64 -> ship = False'
      ].join('\n'),
      lang: 'python'
    }
  }
});
