/* Software Development Methodologies track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'agile-manifesto': {
    quiz: [
      {
        q: 'The Manifesto says “working software <b>over</b> comprehensive documentation”. What does “over” mean here?',
        o: [
          'Documentation is banned in agile teams',
          'Both matter, but working software is valued more',
          'Documentation is written after the project ends',
          'Only the customer writes documentation'
        ],
        a: 1,
        why: 'The Manifesto adds: “while there is value in the items on the right, we value the items on the left more.” Just enough documentation is still expected.'
      },
      {
        q: 'Which of these is one of the four values?',
        o: [
          'Speed over quality',
          'Customer collaboration over contract negotiation',
          'Tools over people',
          'Estimates over deadlines'
        ],
        a: 1,
        why: 'The four values are: individuals & interactions, working software, customer collaboration, responding to change.'
      },
      {
        q: 'ShopCo releases every 2 weeks instead of once at the end of the year. What is the main benefit?',
        o: [
          'The total work is always smaller',
          'No testing is needed',
          'Users get value early and the team learns from real feedback many times',
          'The contract no longer matters'
        ],
        a: 2,
        why: 'Short releases give many feedback points (26 a year instead of 1), so wrong turns are found while they are still cheap to fix.'
      },
      {
        q: 'In which situation is an agile approach usually the <b>strongest</b> fit?',
        o: [
          'Scope is fixed, well known and unlikely to change',
          'The customer can never review work before the end',
          'Requirements are unclear and the customer can give feedback often',
          'The team must hand over all design documents before any coding'
        ],
        a: 2,
        why: 'Agile shines when learning is needed along the way. Stable, well-known scope can suit plan-driven methods just as well.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A manager at Sakura Systems says: “We’re agile now, so we can stop writing any design documents and stop planning.” Reply in a few sentences, using the Manifesto.',
      hint: 'Re-read the sentence under the four values. What does the Manifesto say about the items on the right? What should a plan look like in an agile team?',
      solution: '# Model answer\n- The Manifesto values working software MORE than documents,\n  but says the items on the right still have value\n- Keep just enough docs: what helps people use, run and change the system\n  (e.g. key decisions, interfaces, how to deploy)\n- Agile teams still plan, in shorter steps: a product goal,\n  a release forecast, and a plan for each sprint\n- The difference: we expect the plan to change and we update it\n  when we learn something new',
      lang: 'notes'
    }
  },
  'scrum': {
    quiz: [
      {
        q: 'Who is accountable for ordering the Product Backlog?',
        o: ['The Scrum Master', 'The Product Owner', 'The Developers', 'The line manager'],
        a: 1,
        why: 'The Product Owner maximises value and orders the Product Backlog. Others can add ideas, but the PO decides the order.'
      },
      {
        q: 'Which commitment belongs to the <b>Increment</b>?',
        o: ['Product Goal', 'Sprint Goal', 'Definition of Done', 'Velocity'],
        a: 2,
        why: 'Product Backlog → Product Goal, Sprint Backlog → Sprint Goal, Increment → Definition of Done (Scrum Guide 2020).'
      },
      {
        q: 'Mid-Sprint, sales asks the Developers to add an urgent banner. What usually happens in Scrum?',
        o: [
          'The Developers just add it and drop something silently',
          'The Scrum Master adds it to the Sprint',
          'The Product Owner decides; the Sprint Goal is protected and the item usually goes to the Product Backlog',
          'The Sprint is restarted from day 1'
        ],
        a: 2,
        why: 'Changes that would endanger the Sprint Goal are avoided. The PO orders the new item in the Product Backlog, often for the next Sprint.'
      },
      {
        q: 'An item is 90% finished at the end of the Sprint. What happens to it?',
        o: [
          'It is shown in the Sprint Review as done',
          'It counts as 90% of its points',
          'It is not part of the Increment and returns to the Product Backlog',
          'The Sprint is extended until it is done'
        ],
        a: 2,
        why: 'Only work that meets the Definition of Done is part of the Increment. The Sprint length is fixed.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the new Scrum Master at ShopCo. The Daily Scrum takes 40 minutes: each developer reports to the team manager, who assigns tasks. What would you change, and how would you introduce it?',
      hint: 'Who is the Daily Scrum for? What is its timebox? Who plans the work of the day? How can you change it without blaming anyone?',
      solution: '# Model answer\n- The Daily Scrum is for the Developers, to inspect progress\n  toward the Sprint Goal and plan the next day: 15 minutes\n- The manager does not need to run it or assign tasks;\n  the Developers self-manage their Sprint Backlog\n- Talk to the manager first, privately: explain the purpose,\n  agree how they will get updates (the board, the Sprint Review)\n- Try a change for one Sprint: stand at the board, walk the items\n  toward the goal, take long topics “after the Daily”\n- Review it in the Retrospective and adjust',
      lang: 'notes'
    }
  },
  'kanban': {
    quiz: [
      {
        q: 'What turns a simple task board into a Kanban system?',
        o: [
          'Using coloured cards',
          'Two-week sprints',
          'Explicit WIP limits and pulling work when there is capacity',
          'A Product Owner'
        ],
        a: 2,
        why: 'Visualising is step one. Limiting work in progress and pulling (not pushing) work is what controls flow.'
      },
      {
        q: 'A team has 12 items in progress and finishes 3 per day. Using Little’s Law, what is the average lead time?',
        o: ['3 days', '4 days', '9 days', '36 days'],
        a: 1,
        why: 'Lead time = WIP ÷ throughput = 12 ÷ 3 = 4 days.'
      },
      {
        q: 'The Review column is at its limit (2) and a developer finishes coding. What should they do?',
        o: [
          'Start a new item from To do',
          'Push the item into Review anyway',
          'Help finish or review the items already in Review',
          'Raise the Review limit to 5'
        ],
        a: 2,
        why: '“Stop starting, start finishing.” Helping the bottleneck frees a slot so work can flow.'
      },
      {
        q: 'On a cumulative flow diagram, the in-progress band keeps getting <b>wider</b>. What does that usually mean?',
        o: [
          'Flow is steady',
          'Work is being started faster than it is finished',
          'Throughput is rising',
          'The team is about to finish everything'
        ],
        a: 1,
        why: 'A widening WIP band means WIP is growing, so lead times are growing too. Parallel bands mean steady flow.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura Systems’ operations team handles support tickets, small changes and urgent incidents. Everyone works on 4–5 things at once and requesters complain about slow answers. Design a simple Kanban board for them.',
      hint: 'Which columns match their real steps? Which WIP limits would you start with? How do you handle urgent incidents? What will you measure?',
      solution: '# Model answer\n- Columns: To do → Doing → Review / Test → Done\n  (start with how they work today)\n- WIP limits: Doing ≤ team size (e.g. 4), Review ≤ 2\n- Pull rule: start new work only when a slot is free\n- Expedite lane for real incidents, max 1 at a time\n- Policies on the board: what “Done” means, who can expedite\n- Measure lead time and throughput every week;\n  review the board together and adjust limits in small steps',
      lang: 'notes'
    }
  },
  'stories-estimation': {
    quiz: [
      {
        q: 'Which is the best-written user story?',
        o: [
          'Create the cart_items table with an index',
          'As a shopper, I want my cart saved, so that I can finish buying later',
          'Improve the cart',
          'The system shall store carts for 30 days'
        ],
        a: 1,
        why: 'It names who, what and why, and offers user value. The others are a technical task, too vague, or a spec line without a user.'
      },
      {
        q: 'What do story points measure?',
        o: [
          'Exact hours per developer',
          'Relative size: effort, complexity and doubt, compared to a reference story',
          'The business value in yen',
          'How many developers are needed'
        ],
        a: 1,
        why: 'Points are relative sizes for one team. They are not hours and not value.'
      },
      {
        q: 'In Planning Poker the votes are 3, 8, 5, 3. What happens next?',
        o: [
          'Take the average, 4.75',
          'The most senior person decides',
          'The highest (8) and lowest (3) explain their thinking, then everyone votes again',
          'Pick the highest to be safe'
        ],
        a: 2,
        why: 'Outliers often know a risk or shortcut. Discussing it builds a shared understanding; then the team re-votes.'
      },
      {
        q: 'Velocity was 21, 18 and 24. 105 points are left. Which forecast is best?',
        o: [
          'Exactly 5 Sprints',
          'About 5–6 Sprints, updated each Sprint',
          '4 Sprints if the team works harder',
          'It cannot be forecast at all'
        ],
        a: 1,
        why: '105 ÷ 24 ≈ 4.4 → 5 and 105 ÷ 18 ≈ 5.8 → 6. A range is more honest than one number, and it is updated as you learn.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> ShopCo wants this requirement: “Shoppers should get an email when an item on their wish list goes on sale.” Write it as a user story with three acceptance criteria (Given / When / Then), and say how the team would size it.',
      hint: 'Who is the user? What do they want, and why? Think of the normal case, a case with no email permission, and a case with several items.',
      solution: '# Model answer\nAs a shopper, I want an email when a wish-list item goes on sale,\nso that I can buy it at a lower price.\n\nGiven an item on my wish list and email alerts on\nWhen its price drops\nThen I get one email with the item, old and new price\n\nGiven email alerts are off\nWhen a wish-list item goes on sale\nThen no email is sent\n\nGiven three of my items go on sale on the same day\nWhen the daily alert runs\nThen I get one email listing all three\n\n# Sizing\n- Planning Poker against a reference story (e.g. 2 = change email text)\n- If votes stay far apart, split it (e.g. single item first, digest later)',
      lang: 'notes'
    }
  }
});
