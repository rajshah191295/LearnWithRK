/* Product Management track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons (builder B).
 * All products, people and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'product-metrics': {
    quiz: [
      {
        q: 'Which of these is the best <b>north star</b> for a team-planning app?',
        o: [
          'Total sign-ups since launch',
          'Monthly revenue',
          'Weekly teams that actively plan together',
          'Number of features shipped this quarter'
        ],
        a: 2,
        why: 'A north star counts the value customers get and moves within weeks. Totals only go up, revenue is a result (a lagging measure), and features shipped is output, not value.'
      },
      {
        q: 'A funnel shows Sign up 2,400 → First plan 1,320. What is the <b>step rate</b>?',
        o: ['13%', '55%', '45%', '182%'],
        a: 1,
        why: 'Step rate = this step ÷ the step before: 1,320 ÷ 2,400 = 55%.'
      },
      {
        q: 'Two retention curves: one slides to 2% by month 8, the other levels off at about 31%. What does the flat one suggest?',
        o: [
          'The product is losing users faster',
          'A core group keeps getting lasting value',
          'The data is wrong — curves always reach zero',
          'Marketing spend went up'
        ],
        a: 1,
        why: 'A retention curve that flattens above zero is a common sign that a core of users keeps finding value. A curve to zero is a leaky bucket.'
      },
      {
        q: 'Daily reminder emails lifted invite rate from 38% to 47%. Why also track <b>unsubscribes</b>?',
        o: [
          'It is a counter-metric that shows the damage the push may cause',
          'Unsubscribes are the new north star',
          'Regulators require it for every metric',
          'It makes the dashboard look fuller'
        ],
        a: 0,
        why: 'Counter-metrics catch the cost of pushing one number. Here unsubscribes rose from 1.1% to 3.9%, so the emails were not a good trade.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the PM for <b>RecipeBox</b>, a fictional meal-planning app. The CEO’s dashboard shows “2.1 million downloads”. Propose a north star, three input metrics, one counter-metric, and the first funnel you would look at.',
      hint: 'What value does a user get? How often? Which levers can one team move? What could go wrong if you push those levers hard?',
      solution: [
        '# Model answer',
        'North star: households that cook ≥ 2',
        '  planned meals in a week.',
        '  (counts real value; moves weekly)',
        '',
        'Input metrics:',
        '- New users who plan a first week',
        '- Recipes saved per active household',
        '- % who turn a plan into a shopping list',
        '',
        'Counter-metric:',
        '- Notification opt-outs (if we push',
        '  reminders too hard)',
        '',
        'First funnel:',
        'Install → sign up → first plan →',
        'shopping list → cooked meal in week 1.',
        'Compare each step rate with history',
        'and fix the biggest leak we can affect.',
        '',
        'Downloads: keep as context, not a goal.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'experiments-pm': {
    quiz: [
      {
        q: 'Which is a well-formed <b>hypothesis</b>?',
        o: [
          '“Let’s try the new checklist and see what happens.”',
          '“If we show a 3-step checklist, then more new teams create a first plan within 7 days, because interviews showed they don’t know where to start.”',
          '“The checklist will be great.”',
          '“We will measure everything and pick the best metric later.”'
        ],
        a: 1,
        why: 'A good hypothesis names the change, the metric expected to move and the reason, ideally from discovery evidence.'
      },
      {
        q: 'What is a <b>guardrail metric</b>?',
        o: [
          'The metric that decides whether the test wins',
          'A metric that must not get worse even if the primary metric wins',
          'The number of users in the control group',
          'A metric you choose after seeing the results'
        ],
        a: 1,
        why: 'Guardrails protect things like speed, errors, support load and revenue. A win that breaks a guardrail is not an automatic ship.'
      },
      {
        q: 'On day 4 of a planned 14-day test, the variant looks 6 points better. What should you do?',
        o: [
          'Stop and ship — it is clearly working',
          'Keep running to day 14 as planned',
          'Restart with a new primary metric',
          'Double the traffic to the variant'
        ],
        a: 1,
        why: 'Early results swing a lot and stopping on a peek raises the chance of a false win. Whole weeks also smooth out weekday and weekend behaviour.'
      },
      {
        q: 'You slice a finished test into 20 segments and one shows a “significant” win. Why be careful?',
        o: [
          'Segments are never useful',
          'With 20 slices at a 5% false-positive rate, the chance of at least one fluke is about 64%',
          'The other 19 segments must be broken',
          'Segments always show the true effect'
        ],
        a: 1,
        why: '1 − 0.95²⁰ ≈ 0.64. Name the segments you care about before the test; treat surprises as new hypotheses to test.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> At <b>ShopCo</b> (fictional), the team wants to test “free delivery over $40” instead of “over $50”. Write a one-page experiment brief: hypothesis, primary metric, two guardrails, run length and a decision table.',
      hint: 'What should rise? What could get worse (margin, returns, delivery cost)? What will you do for each possible result?',
      solution: [
        '# Experiment brief: delivery threshold',
        'Hypothesis: if free delivery starts',
        'at $40, then more carts turn into',
        'orders, because exit surveys say',
        'delivery cost is the top reason to quit.',
        '',
        'Primary: checkout conversion.',
        'Guardrails:',
        '- Gross margin per order ≥ −2%',
        '- Return rate ≤ +1 point',
        '',
        'Smallest lift worth it: +1 point.',
        'Run: 3 whole weeks, 50/50 random.',
        'No stopping early.',
        '',
        'Decision table:',
        '- Win, guardrails OK → ship',
        '- Win, margin broken → iterate',
        '  (try $45, or a member-only offer)',
        '- No clear win → stop, keep $50'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'pricing-packaging': {
    quiz: [
      {
        q: 'Which anchor sets the <b>ceiling</b> for a price?',
        o: ['Cost to serve', 'The value to the customer', 'The competitor’s logo', 'Last year’s price'],
        a: 1,
        why: 'Cost is the floor, alternatives shape what feels fair, and the value customers get is the ceiling.'
      },
      {
        q: 'What makes a good <b>value metric</b>?',
        o: [
          'It is the cheapest thing to count',
          'It grows as customers get more value, is easy to predict and fair to small customers',
          'It changes every month so revenue stays high',
          'It punishes heavy users'
        ],
        a: 1,
        why: 'A value metric like “active members” rises with value. Charging per plan created would punish the behaviour you want.'
      },
      {
        q: 'What is a <b>fence</b> in packaging?',
        o: [
          'A legal clause in the contract',
          'A limit or feature that separates tiers so each segment picks the right one',
          'A discount for annual payment',
          'A firewall setting'
        ],
        a: 1,
        why: 'For example: Free stops at 5 members; single sign-on and audit logs sit in Business, where larger companies need them.'
      },
      {
        q: 'You raise a price from $8 to $10. Above what share of customers leaving does revenue <b>fall</b>?',
        o: ['10%', '20%', '25%', '80%'],
        a: 1,
        why: 'Break-even churn = 1 − 8/10 = 20%. Below that, revenue rises; above it, revenue falls.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> <b>FitLog</b> (fictional) is a gym-class booking tool for studios. Today: one plan, $99 per studio per month. Small studios say it is too expensive; big chains want more control. Propose a value metric, three tiers with fences, and how you would roll out the change.',
      hint: 'What grows with value for a studio? What does a chain need that a single studio does not? How do you treat current customers?',
      solution: [
        '# Model answer (fictional prices)',
        'Value metric: active instructors',
        '(or bookings) per month — grows',
        'with the studio.',
        '',
        'Tiers:',
        '- Starter $0: 1 instructor, 50',
        '  bookings/month (fence: limits)',
        '- Studio $12 per instructor:',
        '  unlimited bookings, payments',
        '- Chain $20 per instructor: many',
        '  locations, admin roles, reports',
        '  (fence: multi-site features)',
        '',
        'Rollout:',
        '- New customers first',
        '- Existing: 60 days notice; keep',
        '  $99 for 6 months if cheaper',
        '- Watch conversion, downgrades,',
        '  churn for 2 billing cycles'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
