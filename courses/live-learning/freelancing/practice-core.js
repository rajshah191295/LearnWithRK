/* Freelancing & Consulting track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lesson data in core.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'independent-loop': {
    quiz: [
      {
        q: 'Which stage of the independent loop does a client actually <b>pay</b> for?',
        o: ['Find', 'Win', 'Deliver', 'Get paid'],
        a: 2,
        why: 'Clients pay for the delivered work. Finding, winning, contracts and billing are needed, but they are your unpaid time.'
      },
      {
        q: 'In the lesson’s realistic 40-hour week, how many hours are paid client work?',
        o: ['24 h (60%)', '40 h (100%)', '32 h (80%)', '16 h (40%)'],
        a: 0,
        why: '24 of 40 hours are client work; 8 go to sales, 5 to admin and billing, 3 to learning.'
      },
      {
        q: 'A designer is busy with one big project and stops all sales work for three months. What is the main risk?',
        o: [
          'The client will ask for a discount',
          'Nothing: sales only matter for new freelancers',
          'Their rate will automatically go down',
          'When the project ends, the pipeline is empty and income stops'
        ],
        a: 3,
        why: 'The loop must keep turning. Sales started today become work in one to three months, so a pause now is an empty month later.'
      },
      {
        q: 'Which description fits a <b>consultant</b> best?',
        o: [
          'Works inside the client’s team and bills by the hour',
          'Sells expertise: diagnosis, advice and help to reach an outcome',
          'Sells a finished deliverable such as a logo',
          'Is an employee of the client on a fixed salary'
        ],
        a: 1,
        why: 'A contractor sells time, a freelancer sells a deliverable, a consultant sells expertise and is judged by advice and results.'
      }
    ],
    tryit: {
      task: '<b>Plan your week.</b> You are a freelance web developer with one client project. Write a weekly plan of 40 hours that keeps all six stages of the loop alive (find, win, agree, deliver, get paid, grow). Give hours per block.',
      hint: 'Delivery can take about 24 hours. Where do the other 16 go? Put sales and follow-up on fixed days.',
      solution: '# Model answer: a 40-hour week\n- Deliver: 24 h (Mon–Thu mornings and afternoons)\n- Find + win: 6 h (2 coffee calls, 1 proposal, 2 posts)\n- Agree: 2 h (contract template, scope notes)\n- Get paid: 2 h (Friday: send invoices, check payments, reminders)\n- Grow: 2 h (ask last client for a referral and a testimonial)\n- Learning: 4 h\n- Rule: sales time stays even when busy',
      lang: 'notes'
    }
  },

  'billable-hours': {
    quiz: [
      {
        q: 'Why does an employee have <b>2,080</b> paid hours a year?',
        o: [
          'They work 2,080 billable hours for clients',
          '52 weeks × 40 hours, with holidays and paid leave included',
          'It is the legal maximum in Japan',
          '45 weeks × 40 hours, plus overtime'
        ],
        a: 1,
        why: 'The salary covers every week of the year, including holidays and leave. A freelancer is only paid for the hours they bill.'
      },
      {
        q: 'In the lesson, 45 working weeks × 40 h = 1,800 h, and 40% goes to non-billable work. How many hours are billable?',
        o: ['1,440 h', '1,800 h', '720 h', '1,080 h'],
        a: 3,
        why: '1,800 × 60% = 1,080 billable hours: sales 360 h, admin 180 h and learning 180 h are unpaid.'
      },
      {
        q: 'Which of these is <b>billable</b> time?',
        o: [
          'Fixing a bug in the client’s app under the agreed contract',
          'Writing a proposal for a new client',
          'Doing your bookkeeping for the month',
          'Taking an online course to learn a new tool'
        ],
        a: 0,
        why: 'Only work you can charge to a client is billable. The others are needed but come out of your own time.'
      },
      {
        q: 'Your billable share drops from 60% to 50% of 1,800 working hours. What happens?',
        o: [
          'Nothing changes as long as your rate stays the same',
          'Billable hours fall from 1,080 to 900, so you need a higher rate or more work to earn the same',
          'You can take more holidays without losing income',
          'Your costs go down by the same amount'
        ],
        a: 1,
        why: '1,800 × 50% = 900 h. The same yearly need divided by fewer hours means a higher hourly rate.'
      }
    ],
    tryit: {
      task: '<b>Count your own hours.</b> A freelance translator takes 4 weeks of vacation, loses 3 weeks to public holidays and 1 week to sickness and gaps. She works 35 hours a week and spends 30% of her time on non-billable work. How many billable hours does she have in a year? Show the steps.',
      hint: 'Start with 52 weeks, subtract the weeks off, multiply by the weekly hours, then keep the billable share.',
      solution: '# Model answer\n- Weeks: 52 − 4 − 3 − 1 = 44\n- Working hours: 44 × 35 = 1,540 h\n- Billable share: 100% − 30% = 70%\n- Billable hours: 1,540 × 0.7 = 1,078 h',
      lang: 'notes'
    }
  },

  'floor-rate': {
    quiz: [
      {
        q: 'Income ¥6,000,000, costs ¥720,000, tax and insurance set-aside 25% of revenue. What revenue is needed?',
        o: ['¥6,720,000', '¥8,400,000', '¥8,960,000', '¥7,500,000'],
        a: 2,
        why: 'Revenue = (6,000,000 + 720,000) ÷ (1 − 0.25) = ¥8,960,000. Adding 25% on top (¥8,400,000) is not enough, because the set-aside is a share of revenue.'
      },
      {
        q: 'With ¥8,960,000 revenue needed and 1,080 billable hours, what is the floor rate (rounded up to ¥100)?',
        o: ['¥4,300', '¥8,300', '¥2,900', '¥11,000'],
        a: 1,
        why: '8,960,000 ÷ 1,080 = ¥8,296, rounded up to ¥8,300. ¥4,300 would come from dividing by 2,080 hours.'
      },
      {
        q: 'What is the floor rate for?',
        o: [
          'It is the price you should quote to every client',
          'It is the market average for your skill',
          'It is what an employee in your job earns per hour',
          'It is the minimum: below it you are losing money'
        ],
        a: 3,
        why: 'The floor is a minimum. Price from the floor upward, toward the market rate and the value to the client.'
      },
      {
        q: 'A client offers ¥60,000 a day for 8-hour days. Your floor is ¥8,300 an hour. What do you do?',
        o: [
          'Accept: any day rate is better than none',
          'Accept, but work 6-hour days to make it fit',
          'Decline or counter: ¥60,000 ÷ 8 = ¥7,500 an hour, below your floor',
          'Accept, because day rates are always higher than hourly rates'
        ],
        a: 2,
        why: 'Convert to an hourly rate and compare: ¥7,500 is under ¥8,300. Counter with ¥66,400 a day or more, or change the scope.'
      }
    ],
    tryit: {
      task: '<b>Set your floor.</b> Yui wants an income of ¥4,800,000. Her costs are ¥600,000 a year, she sets aside 20% of revenue for tax and insurance, and she expects 1,000 billable hours. Work out her revenue need, her floor rate (round up to ¥100) and her day rate for 8 hours.',
      hint: 'Revenue = (income + costs) ÷ (1 − set-aside). Then divide by hours.',
      solution: '# Model answer\n- Revenue = (4,800,000 + 600,000) ÷ 0.8 = ¥6,750,000\n- Floor = 6,750,000 ÷ 1,000 = ¥6,750 → ¥6,800 an hour\n- Day rate = 6,800 × 8 = ¥54,400\n- Quote above the floor if the market allows',
      lang: 'notes'
    }
  }
});
