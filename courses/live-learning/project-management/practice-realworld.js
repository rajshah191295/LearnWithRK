/* Project Management track — "Check yourself" quizzes and "What would you do?" tasks for the Real world cases (builder B). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pg-rescue': {
    quiz: [
      {
        q: 'You take over a late project. What do you do <b>first</b>?',
        o: [
          'Promise the sponsor a new date the same day',
          'Re-estimate the remaining work with the team and compare it with real capacity',
          'Ask everyone to work weekends',
          'Find out who caused the delay'
        ],
        a: 1,
        why: 'Facts first: a bottom-up re-estimate and honest capacity show the real gap. Promises or blame before that make things worse.'
      },
      {
        q: 'Four people, 4 weeks of 5 days, 10% lost to meetings and support. What is the real capacity?',
        o: ['80 person-days', '72 person-days', '64 person-days', '88 person-days'],
        a: 1,
        why: '4 × 5 × 4 = 80, minus 10% = 72 person-days.'
      },
      {
        q: 'The sponsor wants to add five new developers in the last month. What is the usual risk?',
        o: [
          'None — more people always means faster',
          'Onboarding and coordination slow the team down first (Brooks’s law)',
          'It is cheaper than cutting scope',
          'The client will not notice'
        ],
        a: 1,
        why: 'New people need time from the busiest experts and add communication paths. It can help early on, rarely at the very end.'
      },
      {
        q: 'Why is a <b>watermelon</b> status report dangerous?',
        o: [
          'It uses too many colours',
          'It looks green but hides red problems, so action comes too late',
          'It is too detailed',
          'Sponsors don’t read reports'
        ],
        a: 1,
        why: 'Status based on feelings instead of measured progress (earned value, burndown) hides problems until they are hard to fix.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have 3 weeks left, 3 people (no overhead), and 70 person-days of remaining work: 40 must, 20 should, 10 could. The client insists on the date. Write the two options you would bring to the sponsor, with numbers.',
      hint: 'Capacity = 3 × 5 × 3. Which classes fit? How long would the rest take at 15 pd per week?',
      solution: 'Capacity: 3 × 5 × 3 = 45 pd.\nGap: 70 − 45 = 25 pd.\n\nOption A (keep the date): release musts\n(40 pd) on the date, 5 pd buffer; shoulds\n(20 pd) about 1.5 weeks later; coulds to\nthe backlog.\n\nOption B (keep the scope): move the date by\nabout 2 weeks (25 pd ÷ 15 pd/week ≈ 1.7).\n\nRecommend A; show the risks of each and\nask for a decision by Friday.',
      lang: 'notes'
    }
  },

  'pg-kickoff': {
    quiz: [
      {
        q: 'In a <b>fixed-price</b> contract, who usually carries the cost of overruns?',
        o: ['The client', 'The vendor', 'Both equally', 'Nobody — the price changes automatically'],
        a: 1,
        why: 'The price is fixed, so extra effort comes out of the vendor’s reserve and margin. That is why scope must be precise.'
      },
      {
        q: 'The SOW says “integrate with existing systems”. What do you do?',
        o: [
          'Assume the smallest meaning and say nothing',
          'Write a clarification question and agree the answer in writing',
          'Build integrations with every system to be safe',
          'Leave it until testing'
        ],
        a: 1,
        why: 'Vague phrases become disputes later. Clarify which systems and what kind of integration, in writing, at the start.'
      },
      {
        q: 'Cost 200k, reserve 30k, margin 30k. The work overruns by 50k. How much margin is left?',
        o: ['30k', '20k', '10k', '0k'],
        a: 2,
        why: 'The reserve absorbs the first 30k; the remaining 20k comes out of the margin: 30 − 20 = 10k.'
      },
      {
        q: 'What should the <b>reserve</b> be used for?',
        o: [
          'Extra features the client asks for',
          'Known risks that happen — not unpriced scope',
          'Team bonuses',
          'Nothing; it is just profit'
        ],
        a: 1,
        why: 'Reserve covers risks. New scope goes through the change process and is priced separately.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You will lead a fixed-price project to build an online shop for a bakery chain. Write three assumptions, two exclusions and one acceptance criterion you would agree before work starts.',
      hint: 'Assumptions: what the client must provide and by when. Exclusions: what people might expect but is not in the price.',
      solution: 'Assumptions\n- Client sends product photos and texts\n  by week 3\n- Payment provider account ready by week 4\n- Client reviews within 5 working days\n\nExclusions\n- Moving data from the old system\n- Writing or translating content\n\nAcceptance criterion\n- Checkout: all 30 agreed test cases pass,\n  0 critical defects; signed by the client\n  owner within 5 working days.',
      lang: 'notes'
    }
  },

  'pg-closure': {
    quiz: [
      {
        q: 'Which item belongs to <b>administrative</b> closure?',
        o: ['Writing user stories', 'Removing temporary accounts and closing contracts', 'Running the daily stand-up', 'Estimating the next phase'],
        a: 1,
        why: 'Admin closure covers contracts, invoices, cost codes, licences, access and archiving.'
      },
      {
        q: 'What makes a lesson learned <b>useful</b>?',
        o: [
          'It is long and detailed',
          'It names who made the mistake',
          'It has a cause, an action and an owner, and changes a template or checklist',
          'It is stored in the project folder'
        ],
        a: 2,
        why: 'Lessons help only if they change how the next project works — put the action where the next team will look.'
      },
      {
        q: 'Who usually owns the <b>benefits review</b> months after go-live?',
        o: ['The project manager', 'The sponsor or business owner', 'The test team', 'The vendor’s sales team'],
        a: 1,
        why: 'The project has ended by then; the business owner or sponsor is accountable for the benefits.'
      },
      {
        q: 'Planned cost 200k, actual 214k. What is the cost variance in percent?',
        o: ['+14%', '+7%', '−7%', '+6.5%'],
        a: 1,
        why: '(214 − 200) / 200 = 0.07 → +7%.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your project went live last week. Half the team has already moved to new work, there is no sign-off yet, and operations keep calling your developers. Write your closure plan for the next two weeks.',
      hint: 'Order matters: acceptance and handover first, then plan vs actual and lessons, admin, people, benefits review.',
      solution: 'Week 1\n- Book a sign-off meeting; list deliverables\n  vs criteria; agree fixes for open defects\n- Handover pack: runbook, known issues,\n  contacts; ops runs it once with us\n- Agree roll-off dates for the rest of\n  the team after handover\n\nWeek 2\n- Plan vs actual with one-line reasons\n- 60-min lessons session: what, why,\n  action, owner → update templates\n- Close access, licences, cost code; send\n  final invoice after sign-off\n- Thank people specifically; feedback to\n  their managers\n- Sponsor books a 3-month benefits review',
      lang: 'notes'
    }
  }
});
