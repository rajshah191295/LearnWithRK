/* Decision Making track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'decision-matrix': {
    quiz: [
      {
        q: 'In a weighted decision matrix, when should the team agree the <b>weights</b>?',
        o: [
          'After scoring, so the weights match the best option',
          'Before scoring the options',
          'Only if the plain sum gives a tie',
          'Weights are not needed if scores are 1–5'
        ],
        a: 1,
        why: 'Agreeing weights first stops people from tuning them, consciously or not, so that a favourite option wins.'
      },
      {
        q: 'Weights: Cost 40, Speed 60. Option X scores Cost 5, Speed 2. What is its weighted total (on the 1–5 scale)?',
        o: ['3.5', '3.2', '2.8', '7.0'],
        a: 1,
        why: '(40×5 + 60×2) ÷ 100 = (200 + 120) ÷ 100 = 3.2.'
      },
      {
        q: 'An option cannot meet a legal requirement. How should the matrix handle it?',
        o: [
          'Give it a 1 on a “legal” criterion',
          'Give the legal criterion a very high weight',
          'Remove it first: a must-have is a filter, not a score',
          'Keep it, since a high total could still make it worth it'
        ],
        a: 2,
        why: 'Must-haves are pass/fail. A failing option is dropped before any scoring, however well it scores elsewhere.'
      },
      {
        q: 'Moving 10 points between two weights changes the winner. What does that tell you?',
        o: [
          'The matrix is broken; start again',
          'It is a close call that depends on that weight, so discuss it',
          'The new winner is clearly better',
          'You should add more criteria until it stops flipping'
        ],
        a: 1,
        why: 'A sensitivity flip means the decision hangs on how much you value those two criteria. Talk about that trade-off directly.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are choosing between two job offers. Offer 1: higher pay, long commute. Offer 2: lower pay, remote, strong learning. Build a small weighted matrix (3–4 criteria, weights adding to 100, scores 1–5), compute both totals, then run one sensitivity check.',
      hint: 'Pick criteria such as pay, learning, commute/flexibility, team. Set the weights before you score. Then move 10 points between your two biggest weights and recompute.',
      solution: '# Model answer\nCriteria (weight): Pay 35 · Learning 30 · Flexibility 20 · Team 15\nOffer 1 scores: 5 · 3 · 2 · 4\n  = (175 + 90 + 40 + 60) ÷ 100 = 3.65\nOffer 2 scores: 3 · 5 · 5 · 3\n  = (105 + 150 + 100 + 45) ÷ 100 = 4.00\n\n# Sensitivity: Pay 45, Learning 20\nOffer 1 = (225 + 60 + 40 + 60) ÷ 100 = 3.85\nOffer 2 = (135 + 100 + 100 + 45) ÷ 100 = 3.80\n→ the winner flips: it depends on how much pay matters now\n\n# Gut check\n- What is missing? e.g. career path, visa, savings goal\n- Decide on the real trade-off: pay vs learning',
      lang: 'notes'
    }
  },

  'expected-value': {
    quiz: [
      {
        q: 'A bet pays +$100 with 30% chance and −$20 with 70% chance. What is its expected value?',
        o: ['+$40', '+$16', '+$30', '−$14'],
        a: 1,
        why: '0.3 × 100 + 0.7 × (−20) = 30 − 14 = +$16.'
      },
      {
        q: 'What does expected value describe best?',
        o: [
          'The most likely single outcome',
          'The worst outcome you should plan for',
          'The average result if the same choice were repeated many times',
          'The outcome you will definitely get'
        ],
        a: 2,
        why: 'EV is a long-run average. Any single time, you get just one of the outcomes, which may be far from the EV.'
      },
      {
        q: 'Option B has a higher EV, but a 25% chance of a loss bigger than your cash buffer. What is the best first move?',
        o: [
          'Take B: a higher EV always wins',
          'Reduce or remove the ruinous downside first (pilot, smaller step, insurance)',
          'Ignore the loss because it is less likely than not',
          'Pick the option with the lowest EV to be safe'
        ],
        a: 1,
        why: 'Avoid ruin first: a loss you cannot survive ends the game. Shrink the downside, then compare EVs again.'
      },
      {
        q: 'Your outcome chances for a project are 50%, 30% and 30%. What is wrong?',
        o: [
          'Nothing; chances can be any size',
          'They add up to 110%, so at least one estimate is off',
          'There should always be exactly two outcomes',
          'Chances must all be equal'
        ],
        a: 1,
        why: 'The outcomes should cover every case once, so the chances must add up to 100%.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team can (A) keep the current supplier: 100% chance of a $20k saving, or (B) switch: 60% chance of a $60k saving, 40% chance of a $30k extra cost from delays. Your budget can absorb a $50k overrun. Work out both EVs, then decide, and say what information you might buy first.',
      hint: 'EV = sum of probability × outcome. Then check the worst case of B against the $50k you can absorb. What cheap test could lower the 40%?',
      solution: '# Model answer\nEV of A = 1.0 × 20 = $20k\nEV of B = 0.6 × 60 − 0.4 × 30 = 36 − 12 = $24k\n\n# Survive the worst case?\n- Worst case of B: −$30k; we can absorb $50k → survivable\n\n# Decision\n- B has the higher EV and no ruin risk → lean to B\n- But the gap is small ($4k), so it is a close call\n\n# Buy information first\n- Ask the new supplier for a small trial order\n- Check references for delivery delays\n- If the delay chance drops, B gets clearly better',
      lang: 'notes'
    }
  },

  'second-order-thinking': {
    quiz: [
      {
        q: 'What is a <b>second-order</b> effect?',
        o: [
          'The main goal of a decision',
          'An effect that happens because of the first, direct effect',
          'The second option you considered',
          'An effect that is always negative'
        ],
        a: 1,
        why: 'First-order effects are direct; second-order effects follow from them, often through how people and systems respond.'
      },
      {
        q: 'A team is rewarded for each ticket closed. Which is the most likely second-order effect?',
        o: [
          'Tickets get split up and easy work is picked first',
          'The office gets quieter',
          'Nothing changes in how people work',
          'Customers report fewer bugs straight away'
        ],
        a: 0,
        why: 'People adapt to what is counted. Splitting tickets and cherry-picking raise the count without raising real delivery.'
      },
      {
        q: 'Which is an example of “bad now, good later”?',
        o: [
          'Skipping code review to ship faster this week',
          'Investing two sprints in automated tests',
          'Cutting prices to win a quick sale',
          'Adding one more meeting to stay informed'
        ],
        a: 1,
        why: 'Tests slow delivery at first, then make it faster and more reliable. The others are “good now, bad later” traps.'
      },
      {
        q: 'Which question helps most to spot second-order effects?',
        o: ['“Who is to blame?”', '“And then what?”', '“What did we do last time?”', '“What is the quickest option?”'],
        a: 1,
        why: 'Asking “and then what?” two or three times walks you down the chain of consequences.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> To cut costs, your manager proposes ending free coffee and snacks in the office (saving about $8k a year). Map the first-, second- and third-order effects, name who else reacts, and suggest what you would recommend.',
      hint: 'Start with the obvious saving. Then ask “and then what?” about people’s behaviour, time, mood and the message it sends. Who notices: staff, new hires, visitors?',
      solution: '# Model answer\n1st order: save about $8k a year\n2nd order: people leave the office for coffee (10–15 min, several times a day)\n  → less chance meeting at the coffee point; fewer quick chats\n3rd order: lost time can cost far more than $8k;\n  morale and the “we care” signal drop; small rise in attrition risk\n\n# Who else reacts?\n- Staff: feel the cut personally\n- New hires and visitors: read it as a sign of trouble\n\n# Recommendation\n- Keep basic coffee; trim the expensive extras\n- Or look for savings people do not see every day\n- Check in 3 months: did time away from desk change?',
      lang: 'notes'
    }
  }
});
