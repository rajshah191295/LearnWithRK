/* Negotiation track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tough-tactics': {
    quiz: [
      {
        q: 'A vendor opens at $90k when the market range is $36k–$42k. What is the best first response?',
        o: [
          'Counter at $20k to balance their extreme number',
          'Offer to split the difference',
          'Pause, then re-anchor on market data and ask how they reached $90k',
          'Walk out at once'
        ],
        a: 2,
        why: 'Countering or splitting an extreme anchor lets it pull the talk. Re-anchoring on objective data moves the talk back to reality.'
      },
      {
        q: 'What does Ury’s “go to the balcony” mean?',
        o: [
          'Take the talk somewhere more private',
          'Step back mentally, pause and see the situation from outside before reacting',
          'Escalate to a more senior person',
          'Use silence as a pressure tactic'
        ],
        a: 1,
        why: 'The balcony is an outside view: you pause, notice the tactic and your own reaction, and choose a response.'
      },
      {
        q: 'You get a “take it or leave it” offer of $46k. Your walk-away is $44k. What should decide your answer?',
        o: [
          'How firm their voice sounds',
          'How much time you have already spent',
          'Whether the offer beats your BATNA and walk-away',
          'Whether you like the salesperson'
        ],
        a: 2,
        why: 'Compare with your BATNA. $46k is worse than your $44k walk-away, so you politely decline and leave the door open.'
      },
      {
        q: 'Right after you agree, they add: “Oh, and setup is $2k extra.” This is a nibble. A good reply is…',
        o: [
          '“Fine, it’s only $2k.”',
          '“If we add setup, then we need the price fixed for two years.”',
          '“Then the whole deal is off.”',
          'Say nothing and pay later'
        ],
        a: 1,
        why: 'Trade it. An “if… then…” answer turns a free concession into an exchange and stops further nibbles.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are renewing a cloud contract. Last year you paid $50k. The account manager says: “The new price is $75k. This discount ends Friday, and my director won’t approve less.” You have a rival quote of $52k and switching would cost about $5k. Write your response plan: name the tactics, your walk-away, and what you will say.',
      hint: 'Which tactics are in that sentence (anchor? deadline? a higher authority / bad cop)? Work out your walk-away from the rival quote plus switching cost. Then answer with data and a question, not a counter-number.',
      solution: '# Tactics\n- Extreme anchor: $75k (+50%)\n- Exploding offer: “ends Friday”\n- Higher authority / bad cop: “my director”\n\n# My numbers\n- BATNA: rival at $52k\n- Walk-away: $52k + $5k switching = $57k\n\n# What I say\n- “Last year was $50k and our usage is flat.\n  What changed to justify $75k?”\n- “If the price is fair on Friday,\n  it will be fair next week too.”\n- “Could your director join a short call?\n  I’d like to hear the reasons directly.”\n- Above $57k: “Then we’ll move to our other\n  option, though we’d prefer to stay.”',
      lang: 'notes'
    }
  },

  'multi-party': {
    quiz: [
      {
        q: 'Mei, Tom and Ravi save $48k together; as pairs, Mei+Tom save $30k, Mei+Ravi $24k, Tom+Ravi $18k. Which split of the $48k is <b>unstable</b>?',
        o: [
          'Mei $20k · Tom $16k · Ravi $12k',
          'Mei $16k · Tom $16k · Ravi $16k',
          'Mei $10k · Tom $14k · Ravi $24k',
          'Mei $22k · Tom $18k · Ravi $8k'
        ],
        a: 2,
        why: 'Mei and Tom would get only 10 + 14 = $24k, but as a pair they can save $30k on their own, so they have a reason to leave. In the other splits every pair gets at least what it could make alone.'
      },
      {
        q: 'What is the “single-text” method?',
        o: [
          'Each party writes its own contract and the best one wins',
          'One shared draft that everyone comments on and that is improved in rounds',
          'Only one person is allowed to speak at a time',
          'All terms must fit on one page'
        ],
        a: 1,
        why: 'Roger Fisher’s single-text approach (used at Camp David) replaces competing drafts with one text everyone improves together.'
      },
      {
        q: 'Why is a quick 2-to-1 majority vote risky in a multi-party deal?',
        o: [
          'Votes are illegal in business',
          'The outvoted party may resist or block the deal later',
          'Majority votes always take longer',
          'It gives the losing party more money'
        ],
        a: 1,
        why: 'People who lose a vote often have ways to slow or block implementation. Consensus takes longer but holds.'
      },
      {
        q: 'Two partners propose a side deal without you. What is your strongest move?',
        o: [
          'Threaten to sue',
          'Show the value only the full group creates and offer each of them more than the side deal gives',
          'Accept being left out',
          'Agree to anything to stay in'
        ],
        a: 1,
        why: 'A coalition holds only if it beats each member’s alternative. Show how the full deal beats the side deal for them.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three departments (Sales, Support, Marketing) must share one new analytics tool and its $60k yearly cost. Sales wants dashboards fast, Support wants ticket data, Marketing wants campaign reports. Marketing says it will buy its own cheaper tool if it pays more than $15k. Plan how you would run this negotiation.',
      hint: 'Map each party (interests, BATNA). Agree the process first. Who do you talk to first? How will you check the final split?',
      solution: '# Map\n- Sales: speed · BATNA: spreadsheets\n- Support: ticket data · BATNA: current tool\n- Marketing: reports · BATNA: own tool, max $15k\n\n# Process first\n- Agree: one shared proposal doc, decide by\n  consensus, deadline in 3 weeks\n\n# Sequence\n- Talk 1:1 first with Support (closest interests)\n- Then Sales, then Marketing\n\n# A split to test\n- Sales $27k, Support $20k, Marketing $13k = $60k\n- Check: Marketing pays < $15k ✓\n- Check: each pays less than going alone ✓\n\n# Close\n- Write who owns setup, data and budget, by when',
      lang: 'notes'
    }
  },

  'cross-cultural-negotiation': {
    quiz: [
      {
        q: 'What is <b>nemawashi</b> (根回し)?',
        o: [
          'A formal contract signing ceremony',
          'Quiet one-to-one consensus building before a meeting',
          'A gift exchange at the first meeting',
          'A discount offered at the end of a deal'
        ],
        a: 1,
        why: 'Nemawashi, “preparing the roots”, means talking with each stakeholder first, so the meeting confirms rather than surprises.'
      },
      {
        q: 'In a ringi (稟議) process, a proposal…',
        o: [
          'is decided by one senior person in the meeting',
          'is written up and circulated for approval stamps up the hierarchy',
          'is voted on by all staff',
          'must be presented in English'
        ],
        a: 1,
        why: 'The ringi-sho collects hanko (stamps) from each approver. It takes time, but many people are on board once it is approved.'
      },
      {
        q: 'Which statement uses culture scales well?',
        o: [
          '“All Japanese people avoid saying no.”',
          '“My counterpart’s team often decides by consensus, so I’ll ask how their process works.”',
          '“Culture doesn’t matter in business.”',
          '“I should copy their style exactly.”'
        ],
        a: 1,
        why: 'Scales describe tendencies. Use them to ask better questions and plan, not to label individuals.'
      },
      {
        q: 'Your Japanese counterpart says “kentou shimasu” and the room goes quiet. Best next step?',
        o: [
          'Lower your price to break the silence',
          'Ask for a yes or no before leaving',
          'Agree a light next step, send written material, and follow up one-to-one',
          'Assume it is a yes and start the project'
        ],
        a: 2,
        why: '“We’ll consider it” is often not a yes. Pushing in the room risks loss of face; written material and a one-to-one follow-up fit the process.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your company wants to sign a partnership with a Japanese firm by the end of the quarter, 6 weeks away. Your boss says: “Fly to Tokyo, present on Monday, and get a signature by Friday.” How do you reset the plan and the expectations?',
      hint: 'Think about nemawashi, ringi, written material, relationship time, and what you can ask your main contact. What can your boss realistically expect in 6 weeks?',
      solution: '# Reset expectations\n- Tell my boss: the meeting will likely confirm,\n  not decide; approval needs ringi stamps\n- Goal for week 1: understanding, not signature\n\n# Before the trip\n- Send a written proposal (EN + JA) early\n- Ask my contact: “Who needs to agree,\n  and what would help them?”\n\n# In Tokyo\n- Time for relationship: meals, small talk\n- No yes/no push in the room\n- Follow up 1:1 with each stakeholder\n\n# After\n- Answer questions fast, in writing\n- Track the ringi route with my contact\n- Plan: approval in ~5–6 weeks, fast start after',
      lang: 'notes'
    }
  }
});
