/* Negotiation track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'anchoring': {
    quiz: [
      {
        q: 'What is an <b>anchor</b> in a negotiation?',
        o: [
          'Your walk-away point',
          'The first number put on the table, which pulls later numbers toward it',
          'The final agreed price',
          'A clause that fixes the price for a year'
        ],
        a: 1,
        why: 'People adjust from the first number they hear, and usually adjust too little (Tversky & Kahneman).'
      },
      {
        q: 'The buyer opens at $6,000; you know similar work goes for $9,000–$11,000. What is the best response?',
        o: [
          'Counter at $7,000 to meet them halfway',
          'Accept, to keep the relationship',
          'Name the gap and re-anchor with market data and your own reasoned number',
          'Walk out immediately'
        ],
        a: 2,
        why: 'Countering from their number lets the anchor work on you. Set it aside and move the talk to objective data.'
      },
      {
        q: 'Which first offer is usually strongest?',
        o: [
          'A round, extreme number with no reasons',
          'An ambitious, precise number you can justify',
          'Your walk-away price, to show good faith',
          'Whatever you think they will accept straight away'
        ],
        a: 1,
        why: 'Ambitious but credible, with reasons. Precise numbers signal research and tend to draw smaller counters.'
      },
      {
        q: 'When is it often better to let the other side make the first offer?',
        o: [
          'When you know the market very well',
          'When you have little information about value',
          'Always',
          'Never'
        ],
        a: 1,
        why: 'With little information you risk anchoring badly. Ask questions first and let them show their hand.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are selling a used company van. Similar vans sell for $14,000–$16,000, and your walk-away is $13,000. A buyer emails first: “I can offer $9,000 cash.” Write your reply (2–4 sentences).',
      hint: 'Don’t counter from $9,000. Acknowledge, point to outside data, then put your own ambitious, precise, justified number on the table.',
      solution: '# Model answer\n- Thank them, don’t bargain from $9,000\n- Re-anchor with data:\n  “Similar vans are listing at $14,000–$16,000.”\n- Give your number with reasons:\n  “I’m asking $15,650: full service history,\n   new tyres, low mileage.”\n- Keep the door open:\n  “Happy to show you the records this week.”',
      lang: 'notes'
    }
  },

  'concessions': {
    quiz: [
      {
        q: 'Which concession pattern best signals that you are close to your limit?',
        o: ['−900, −500, −200 … then −200 again', '−200, −500, −900', '−500, −250, −100', '−300, −300, −300'],
        a: 2,
        why: 'Shrinking steps say “there is little left”. Growing or equal steps suggest more room, so the other side keeps pushing.'
      },
      {
        q: 'The client asks for faster delivery. What is the best first reply?',
        o: [
          '“Sure, no problem.”',
          '“If I deliver in 4 weeks, then can you pay 50% upfront?”',
          '“No, that is impossible.”',
          '“Let me lower the price as well.”'
        ],
        a: 1,
        why: 'Never give for free. A conditional “If you…, then I…” turns a concession into a trade.'
      },
      {
        q: 'You are at $11,600, they are at $10,000 and they say “Let’s split the difference.” Your target is $11,500. What do you do?',
        o: [
          'Agree to $10,800: splitting is always fair',
          'Counter with a number above your target plus something in return',
          'Drop to $10,000 to close fast',
          'Refuse to talk further'
        ],
        a: 1,
        why: 'The split ($10,800) is below your target. Splitting is only fair when both positions were fair.'
      },
      {
        q: 'After you shake hands, they add: “Oh, and could you include a logo?” This is called…',
        o: ['An anchor', 'A nibble', 'A BATNA', 'A MESO'],
        a: 1,
        why: 'A nibble is a small extra request after agreement. Answer with a small trade or a clear price, not a free gift.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You supply office chairs. You opened at $250 per chair for 100 chairs; your target is $225 and your walk-away is $205. The buyer asks for $200 and next-day delivery. Plan your next two concessions and how you will phrase them.',
      hint: 'Use shrinking steps, stay above target if you can, and attach a condition to each concession. Next-day delivery costs you something: trade it.',
      solution: '# Model answer\n- Concession 1 (−$15 → $235):\n  “If you order 120 chairs, I can do $235.”\n- Delivery is a separate trade:\n  “Next-day delivery is a stretch for us;\n   if you pay on order, I can arrange it.”\n- Concession 2 (smaller, −$7 → $228):\n  “If you sign today, $228 is my best price.”\n- Don’t split $250/$200 to $225 by reflex\n- Write down the whole package at the end',
      lang: 'notes'
    }
  },

  'creating-value': {
    quiz: [
      {
        q: 'What is the “mythical fixed pie”?',
        o: [
          'A fair way to split money 50/50',
          'The belief that any gain for one side must be a loss for the other',
          'A type of first offer',
          'The zone of possible agreement'
        ],
        a: 1,
        why: 'Many negotiators assume interests are opposite on every issue. Often they are not, and value can be created.'
      },
      {
        q: 'You value upfront payment a lot; the client values an early launch a lot. What is the best move?',
        o: [
          'Meet in the middle on both',
          'Give the early launch and ask for upfront payment',
          'Refuse both to keep leverage',
          'Talk only about price'
        ],
        a: 1,
        why: 'Logrolling: give on what they value more, get what you value more. Both sides end up better off.'
      },
      {
        q: 'In the lesson, meeting in the middle gave You 40 and Leo 50 points. Trading gave You 60 and Leo 70. How much value was created?',
        o: ['20', '30', '40', '130'],
        a: 2,
        why: 'Total value rose from 90 to 130: +40. That extra value still has to be divided fairly.'
      },
      {
        q: 'Why make <b>multiple equivalent simultaneous offers</b> (MESO)?',
        o: [
          'To confuse the other side',
          'Their choice reveals their priorities, and choosing feels better than being told',
          'To make your walk-away point clear',
          'To avoid writing anything down'
        ],
        a: 1,
        why: 'All packages are equal for you, so any choice is fine, and the one they pick tells you what matters to them.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are hiring a senior developer. Your salary budget is fixed, but the candidate wants a higher salary. You have some flexibility on start date, remote days, a training budget and the job title. How could you create value? Write two packages you could offer (a MESO).',
      hint: 'Ask what matters most to the candidate and why. Then build two or three packages that cost you about the same but mix the issues differently.',
      solution: '# Model answer\n- Ask first: “What matters most to you, and why?”\n- Package A: top-of-band salary,\n  2 remote days, standard title\n- Package B: mid-band salary + $3,000 training budget,\n  4 remote days, start one month later\n- Both cost the company about the same\n- Their choice shows their priorities\n- Then agree the details fairly and write them down',
      lang: 'notes'
    }
  }
});
