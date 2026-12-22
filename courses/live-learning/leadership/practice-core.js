/* Leadership & Strategy track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'leading-vs-managing': {
    quiz: [
      {
        q: 'In John Kotter’s view, what does <b>leadership</b> mainly cope with?',
        o: ['Complexity', 'Change', 'Budgets', 'Hiring'],
        a: 1,
        why: 'Management copes with complexity (plans, budgets, control); leadership copes with change (direction, alignment, motivation).'
      },
      {
        q: 'Which activity is mostly <b>managing</b>?',
        o: [
          'Explaining why the team must move to live chat',
          'Making a weekly rota so every shift is covered',
          'Helping each person see their part in the new direction',
          'Telling the story of a customer who waited too long'
        ],
        a: 1,
        why: 'A rota is planning and organising: classic management. The others set direction, align or motivate.'
      },
      {
        q: 'A team hits every target, but nobody has noticed that the market is changing. What is it?',
        o: ['Over-led and under-managed', 'Strong on both', 'Over-managed and under-led', 'Neither: this is ideal'],
        a: 2,
        why: 'It runs well but does not adapt: orderly but stuck. It needs someone to ask “is this still the right plan?”.'
      },
      {
        q: 'A new team lead still answers most hard tickets herself. What is the main risk?',
        o: [
          'The tickets will be answered badly',
          'She has little time left to plan, coach and set direction',
          'The team will be too motivated',
          'There is no risk; leading by example is enough'
        ],
        a: 1,
        why: 'Some hands-on work is fine, but a lead who stays the top expert has no time for managing and leading. Protect time for both.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have led a 6-person team for a month. Everything runs well: targets met, rota covered. Your director mentions that, next year, half of your team’s work will be done by a new self-service tool. Your calendar is full of reports and ticket reviews. What do you do in the next two weeks?',
      hint: 'Ask: is today’s plan still right? Then think about direction, alignment and motivation, and about where the time will come from.',
      solution: '# Model answer\n1. Keep the management going: rota and targets stay; hand one weekly report to a senior teammate.\n2. Block 4 hours a week for leading.\n3. Set direction: “Next year we move from answering repeat questions to solving the hard ones.” Explain why.\n4. Align: in 1:1s, ask each person what part they want (testing the tool, writing content, complex cases).\n5. Motivate: share the why, admit the worries, plan training, celebrate the first small win.',
      lang: 'notes'
    }
  },
  'vision-purpose': {
    quiz: [
      {
        q: 'In the stonecutter parable, why does the third answer matter?',
        o: [
          'The third worker is faster than the others',
          'The third worker sees the purpose of the work, not only the task',
          'The third worker manages the other two',
          'The third worker has the most experience'
        ],
        a: 1,
        why: 'All three do the same work. The third connects it to a bigger purpose, which often brings more care and energy.'
      },
      {
        q: 'Which is the best <b>vision</b> for a support team?',
        o: [
          'Be the best support team in the world',
          'By 2029, every customer gets a real answer within 1 hour, on any channel',
          'Work hard and be nice to customers',
          'Close 30 tickets per person per day'
        ],
        a: 1,
        why: 'It is a picture you can see and check, with a time frame. “Best in the world” is vague; 30 tickets a day is a target, not a vision.'
      },
      {
        q: 'Which layer usually changes <b>most often</b>?',
        o: ['Purpose', 'Vision', 'Plan', 'They all change every month'],
        a: 2,
        why: 'Purpose lasts for many years, vision for a few years; the plan changes each year or quarter as you learn.'
      },
      {
        q: 'How can you tell a vision has really landed?',
        o: [
          'It is printed on a poster in the office',
          'The leader said it at the kick-off',
          'Most people can explain how their own work helps it',
          'It has more than 50 words'
        ],
        a: 2,
        why: 'Line of sight: people can say in their own words how their daily work connects to the vision, and decisions refer to it.'
      }
    ],
    tryit: {
      task: '<b>Write it.</b> Your team builds the mobile app for a fictional food-delivery company, “QuickBite”. Today the app often crashes, and ratings are 3.1 stars. Write a purpose (1 sentence), a vision (under 25 words, with a time frame) and three plan items for next year.',
      hint: 'Purpose: who you help and why. Vision: a picture someone could check. Plan: concrete things you will do this year.',
      solution: '# Model answer\nPurpose: Make ordering food quick and stress-free.\nVision: By 2028, QuickBite is the app people open without thinking: it never crashes and is rated 4.6 stars or more.\nPlan for next year:\n- Fix the top 10 crash causes\n- Cut checkout from 5 screens to 2\n- Release every 2 weeks with automated tests\n# Then: write it with the team, and repeat it in every planning meeting.',
      lang: 'notes'
    }
  },
  'okrs': {
    quiz: [
      {
        q: 'Which is a good <b>key result</b>?',
        o: [
          'Launch an FAQ page',
          'Questions solved by the FAQ: 10% → 30% by the end of Q1',
          'Customers feel looked after',
          'Work harder on customer service'
        ],
        a: 1,
        why: 'A key result is a measurable outcome: from X to Y by a date. “Launch an FAQ page” is a task (an initiative); “feel looked after” is an objective.'
      },
      {
        q: 'A KR goes from 80% to a 90% target. The quarter ends at 86%. What is the score?',
        o: ['0.86', '0.6', '0.9', '0.4'],
        a: 1,
        why: '(86 − 80) ÷ (90 − 80) = 6 ÷ 10 = 0.6.'
      },
      {
        q: 'At the week-6 check-in, one KR is stuck with low confidence. What is the usual move?',
        o: [
          'Lower the target so it looks green',
          'Delete the KR',
          'Keep the goal and change or add initiatives',
          'Wait until the end of the quarter'
        ],
        a: 2,
        why: 'Check-ins exist to adjust the work early. Change the initiatives; keep the goal unless you learn it was wrong.'
      },
      {
        q: 'Why do many teams keep OKR scores <b>separate</b> from bonuses?',
        o: [
          'Because scores are always wrong',
          'Because linking them pushes people to set safe goals and hide problems',
          'Because OKRs are secret',
          'Because bonuses are only for managers'
        ],
        a: 1,
        why: 'If pay depends on hitting 1.0, people sandbag their goals. Separating them keeps stretch goals and honest check-ins.'
      }
    ],
    tryit: {
      task: '<b>Write one OKR.</b> Your team runs ShopCo’s online checkout. Many customers give up at the payment step (35% drop-off today). Write one objective, three key results (from X to Y) and two initiatives for next quarter.',
      hint: 'Objective: inspiring, no numbers. KRs: measurable outcomes, not tasks. Initiatives: the projects you will try.',
      solution: '# Model answer\nO: Paying at ShopCo feels quick and safe\nKR1: Payment drop-off 35% → 20%\nKR2: Average checkout time 3 min → 1.5 min\nKR3: Payment-related support tickets 400 → 200 a month\nInitiatives (not KRs):\n- Add one-tap wallet payments\n- Show clear error messages on failed cards\n# Weekly check-in; about 0.7 at the end is a good stretch.',
      lang: 'notes'
    }
  }
});
