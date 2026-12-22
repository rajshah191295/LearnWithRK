/* Negotiation track — "Check yourself" quizzes and "What would you do?" scenarios for the Real world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'salary-negotiation': {
    quiz: [
      {
        q: 'A recruiter calls with a job offer. What is usually the best <b>first</b> response?',
        o: [
          'Accept at once so they don’t change their mind',
          'Thank them, show you are pleased, and ask for the full offer in writing and a day or two to review',
          'Say the number is too low and hang up',
          'Tell them you have three other offers, even if you don’t'
        ],
        a: 1,
        why: 'Thanks and enthusiasm keep the relationship warm; the written offer and a little time let you check the whole package against your numbers.'
      },
      {
        q: 'Your BATNA is staying in your current job at $88k. You decide you would not move for less than $94k. What is $94k?',
        o: ['Your target', 'Your anchor', 'Your walk-away (reservation point)', 'The ZOPA'],
        a: 2,
        why: 'The walk-away is the worst deal you would still accept. It sits above your BATNA because moving has costs and risks.'
      },
      {
        q: 'Which ask is strongest?',
        o: [
          '“Could you do a bit more?”',
          '“I need more money because my rent went up.”',
          '“I’m excited to join. Based on market data for this role and my results on the pricing project, I’m asking for $106k.”',
          '“Pay me what I’m worth or I walk.”'
        ],
        a: 2,
        why: 'Enthusiasm, one clear number and a reason the recruiter can repeat to their manager. Personal costs are not a business reason.'
      },
      {
        q: 'The company says base salary is capped by the band. What is a good next move?',
        o: [
          'Accept the base and stop there',
          'Ask about other parts of the package: signing bonus, equity, start date, remote days, learning budget, an early review',
          'Insist on the higher base until they give in',
          'Withdraw from the process'
        ],
        a: 1,
        why: 'When one item is fixed, value can often be created elsewhere. Trade: “If base is capped, could we…?”'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You get an offer of <b>$70k</b> for a product analyst role. Your research shows $72–84k for this role in your city. Your current job pays $68k and you like it. Plan your reply: your numbers, what you say, and what you will trade if base is capped at $76k.',
      hint: 'Set BATNA, walk-away and target first. Then: thanks + enthusiasm → one number + reason → pause → package trades → written confirmation.',
      solution: [
        '# Model answer',
        'My numbers',
        '- BATNA: stay at $68k (a job I like)',
        '- Walk-away: $74k total value in year 1',
        '- Target: $80k (upper half of $72–84k)',
        '',
        'What I say',
        '“Thank you — I’m excited about this role.',
        ' Based on the market range for product analysts',
        ' here and my experience with A/B testing,',
        ' I’m asking for $80k.” (then I stop and wait)',
        '',
        'If base is capped at $76k',
        '“If base is capped, could we add a $4k signing',
        ' bonus and a salary review after 6 months?”',
        'Also possible: learning budget, remote days, start date.',
        '',
        'Close',
        '- Compare year-1 value with my $68k BATNA',
        '- Confirm everything by email, then accept once'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'vendor-negotiation': {
    quiz: [
      {
        q: 'Vendor A costs $40k/yr with a $10k setup fee and up to 10% yearly increases. Vendor B costs $36k/yr, $20k setup, 5% increases. What should you compare?',
        o: [
          'Only the first-year price',
          'Only the setup fee',
          'The total cost over the contract life (setup + every year’s fee)',
          'Whichever sales person is friendlier'
        ],
        a: 2,
        why: 'Total cost of ownership shows the real picture: here A is $142.4k over 3 years and B is $133.5k, even though the yearly prices are close.'
      },
      {
        q: 'Why is a real second quote so useful?',
        o: [
          'It is your BATNA: you can walk away calmly, and it tells you the market price',
          'Vendors are legally required to match it',
          'It lets you skip reading the contract',
          'It guarantees the lowest price'
        ],
        a: 0,
        why: 'A genuine alternative gives you confidence and information. Do not bluff about one you do not have.'
      },
      {
        q: 'Which request follows “trade, don’t give”?',
        o: [
          '“We’ll sign for 3 years.”',
          '“If we commit to 3 years, then can you cap renewal increases at 3%?”',
          '“Please give us a discount.”',
          '“We’ll prepay — no need to change anything.”'
        ],
        a: 1,
        why: 'Each give (a longer term, prepayment) is linked to a get (a cap, a discount) in the same sentence.'
      },
      {
        q: 'Which clause best keeps your options open after you sign?',
        o: [
          'A logo on the vendor’s website',
          'An exit clause plus full data export in a standard format',
          'A longer contract term',
          'Free coffee at the quarterly review'
        ],
        a: 1,
        why: 'Switching costs grow over time. A way out and your data in a usable format keep a BATNA alive during the contract.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team must renew a design-tool licence: 50 seats at $30/seat/month, and the vendor announces a 12% increase. You only use 40 seats actively, and there is a cheaper competitor your team could live with. Write your negotiation plan.',
      hint: 'Prepare (needs, BATNA, TCO) → levers beyond price → trades in “if… then…” form → what you want written in the contract.',
      solution: [
        '# Model answer',
        'Prepare',
        '- Need: 40 active seats, SSO, keep our files',
        '- BATNA: competitor quote (get it in writing)',
        '- TCO now: 50 × $30 × 12 = $18,000 / yr',
        '- With +12%: $20,160 / yr',
        '',
        'Levers',
        '- Seats: 40 not 50 · term: 1 vs 2 years',
        '- Renewal cap · annual prepay · training',
        '',
        'Trades',
        '“If we sign for 2 years, then can you keep',
        ' today’s price and cap the next renewal at 3%?”',
        '“If we prepay yearly, can you take 5% off?”',
        '',
        'Write down',
        '- Seat count can go down at renewal',
        '- Data export in standard formats',
        '- Owner on each side + a review before renewal'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'closing-deal': {
    quiz: [
      {
        q: 'Which is a sign the other side is ready to close?',
        o: [
          'Their concessions are getting bigger each round',
          'They ask about start dates, contacts and next steps',
          'They want to restart from the first offer',
          'They stop replying to emails'
        ],
        a: 1,
        why: 'Questions about details and timing (“when”, “who”, “how”) usually mean they are picturing the deal happening. Shrinking concessions are another sign.'
      },
      {
        q: 'What does a <b>trial close</b> sound like?',
        o: [
          '“Sign now or the price goes up.”',
          '“Is there anything that stops us agreeing today?”',
          '“Let’s meet again next month.”',
          '“Our lawyers will send something.”'
        ],
        a: 1,
        why: 'A trial close tests readiness and brings the last real issue into the open, without pressure.'
      },
      {
        q: 'Just before signing, the client asks: “…and you’ll include free training, right?” A good response is:',
        o: [
          '“Of course, anything you like.”',
          '“Then the whole deal is off.”',
          '“We can include 2 training days if we sign by Friday — otherwise it’s quoted separately.”',
          'Ignore it and hope they forget'
        ],
        a: 2,
        why: 'This is a nibble. Answer calmly with a trade (or a polite no) so small extras don’t pile up for free.'
      },
      {
        q: 'Which line belongs in a well-written agreement?',
        o: [
          '“Support will be reasonable.”',
          '“We will start ASAP.”',
          '“Support for 3 months after launch; replies within 1 business day.”',
          '“Details to be agreed later.”'
        ],
        a: 2,
        why: 'Precise numbers and dates leave nothing to read differently later. Replace vague words like “reasonable”, “ASAP” and “some”.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have agreed a deal to run 10 training workshops for a client for $25k. The draft email from the client says: “Workshops to start soon, reasonable materials included, payment on completion, details to follow.” Rewrite it as a short, precise agreement summary.',
      hint: 'Parties, scope, price and payment schedule, dates, what is included, changes, exit — and remove every vague word.',
      solution: [
        '# Model answer',
        'Parties: ClientCo Ltd · [my company]',
        'Scope: 10 workshops, 3 hours each, up to 20 people',
        'Dates: first workshop 6 May; last by 30 June',
        'Materials: slides + workbook PDF for each attendee',
        'Price: $25,000 · 50% at signing, 50% after workshop 10',
        'Changes: extra workshops $2,500 each, agreed by email',
        'Cancellation: 10 working days’ notice, or the fee is due',
        'Exit: either side, 30 days’ notice; pay for work done',
        'Contacts: [name] (client) · [name] (us)',
        '',
        'Check: read it against my notes, both sign the same version.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
