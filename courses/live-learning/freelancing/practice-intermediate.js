/* Freelancing & Consulting track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'client-pipeline': {
    quiz: [
      {
        q: 'In the lesson, which channel had the best <b>win rate per lead</b>?',
        o: ['Cold outreach', 'Platforms', 'Referrals', 'Network'],
        a: 2,
        why: 'Referrals: 2 clients from 6 leads, 33%. They arrive with trust already built.'
      },
      {
        q: '74 leads became 4 clients. Roughly how many leads would you need for 8 clients at the same rate?',
        o: ['About 148', 'About 16', 'About 80', 'About 37'],
        a: 0,
        why: 'The rate is about 5%. Twice the clients needs about twice the leads: 74 × 2 = 148.'
      },
      {
        q: 'Platforms gave 20 leads and 1 client for 20 hours of sales work. What is the cost per client in hours?',
        o: ['1 hour', '5 hours', '20 hours', '2.5 hours'],
        a: 2,
        why: '20 hours ÷ 1 client = 20 hours per client. Referrals cost only 2.5 hours per client.'
      },
      {
        q: 'A project ends well and the client is happy. What is the best next sales move?',
        o: [
          'Wait: if they liked it, they will recommend you on their own',
          'Ask for a short testimonial and one introduction to someone who has a similar problem',
          'Offer a 30% discount on the next project',
          'Send them a cold email template to forward'
        ],
        a: 1,
        why: 'A specific, easy ask at the moment of success turns a happy client into a referral source.'
      }
    ],
    tryit: {
      task: '<b>Design your pipeline.</b> You want 3 new clients next quarter. List the channels you will use, the number of leads you aim for in each, and one concrete action per week to keep the pipeline moving.',
      hint: 'Use the lesson’s rates as a first guess: referrals turn about one lead in three into a client, cold outreach almost none. Plan more warm leads.',
      solution: '# Model answer: target 3 clients\n- Referrals: 6 leads (ask 6 past clients for one introduction)\n- Network: 10 leads (message 20 former colleagues about my new offer)\n- Platform: 10 leads (2 quality bids a week, only in my niche)\n- Weekly: Monday update the lead list; Wednesday 2 follow-ups; Friday one post showing recent work\n- Check at week 6: enough calls booked? If not, add more network messages',
      lang: 'notes'
    }
  },

  'pricing-models': {
    quiz: [
      {
        q: 'A fixed price of ¥637,500 takes 90 hours. What is the effective hourly rate?',
        o: ['¥10,625', '¥8,500', '¥7,083', '¥6,375'],
        a: 2,
        why: '637,500 ÷ 90 = ¥7,083, below the ¥8,300 floor. At 60 hours it would have been ¥10,625.'
      },
      {
        q: 'With <b>hourly</b> pricing, who carries the risk when the work takes longer than planned?',
        o: ['The client', 'The freelancer', 'Nobody', 'The platform'],
        a: 0,
        why: 'The client pays for every hour worked, so overruns cost them; with fixed or value pricing the freelancer absorbs them.'
      },
      {
        q: 'When is <b>value-based</b> pricing a good fit?',
        o: [
          'When the scope is unclear and changes every week',
          'When the client only wants to buy your hours',
          'When the work is very small and quick',
          'When the result is measurable, agreed with the client, and you can influence it'
        ],
        a: 3,
        why: 'Value pricing needs a credible number for the gain and real influence over the result.'
      },
      {
        q: 'A client wants a fixed price, but their requirements are still vague. What is the best answer?',
        o: [
          'Quote a low fixed price to win the work',
          'Propose a short paid discovery, then a fixed price for a written scope',
          'Refuse to work with them',
          'Quote a fixed price with no buffer and hope it works out'
        ],
        a: 1,
        why: 'Discovery turns unknowns into a written scope, so the fixed price that follows is safe for both sides.'
      }
    ],
    tryit: {
      task: '<b>Price it three ways.</b> A clinic wants an online booking page. You estimate 40 hours; your rate is ¥9,000. The clinic expects ¥3,000,000 a year of extra bookings. Give an hourly, a fixed (with a 25% buffer) and a value price (10% of yearly gain), and say which you would offer and why.',
      hint: 'Hourly = hours × rate. Fixed = hours × 1.25 × rate. Value = 10% of the yearly gain. Then think about how clear the scope is.',
      solution: '# Model answer\n- Hourly: 40 × 9,000 = ¥360,000 (more if it grows)\n- Fixed: 50 × 9,000 = ¥450,000\n- Value: 10% × 3,000,000 = ¥300,000\n- Offer fixed ¥450,000: the scope (one booking page) is clear\n- Value is lower than fixed here, so it is not the right model',
      lang: 'notes'
    }
  },

  'winning-proposal': {
    quiz: [
      {
        q: 'What should a strong proposal start with?',
        o: [
          'A page about your experience and awards',
          'The price, in large letters',
          'The client’s problem, in their own words',
          'Your standard terms and conditions'
        ],
        a: 2,
        why: 'Starting with their problem shows you listened, and the rest of the proposal reads as the answer to it.'
      },
      {
        q: 'Why write what is <b>out of scope</b>?',
        o: [
          'To make the proposal look longer',
          'So later requests can be discussed as changes, not as “it was included”',
          'Because the law requires it in every country',
          'To show the client what you cannot do'
        ],
        a: 1,
        why: 'A clear “out” list prevents misunderstandings and makes change requests easy to raise.'
      },
      {
        q: 'Why offer three options instead of one?',
        o: [
          'Clients compare options instead of deciding yes or no',
          'It lets you charge three times',
          'It hides the real price',
          'Clients always choose the cheapest one'
        ],
        a: 0,
        why: 'The question becomes “which one?”. Many clients choose the middle option.'
      },
      {
        q: 'When should you send the proposal after a good discovery call?',
        o: [
          'After two or three weeks, to look busy',
          'Only if the client asks twice',
          'Within about two days, then follow up',
          'At the end of the month with your other paperwork'
        ],
        a: 2,
        why: 'Interest is highest right after the call; a quick proposal and planned follow-ups keep momentum.'
      }
    ],
    tryit: {
      task: '<b>Outline a proposal.</b> A small Kyoto hotel says: “Guests keep emailing the same five questions and our front desk spends two hours a day answering them.” Write a six-part proposal outline for an FAQ page and auto-reply set-up, with three options.',
      hint: 'Follow the six parts: problem, outcome, scope in/out, three options, timeline, next step.',
      solution: '# Model answer\n1. Problem: the front desk spends 2 h a day on the same 5 questions\n2. Outcome: cut that to 30 minutes a day\n3. Scope in: FAQ page, auto-reply email; out: booking system, translations\n4. Options: Basic ¥150,000 (FAQ page) · Standard ¥250,000 (+ auto-reply) · Plus ¥400,000 (+ 3 months of updates)\n5. Timeline: week 1 draft, week 2 live\n6. Next step: reply by 15 June to start on 20 June',
      lang: 'notes'
    }
  }
});
