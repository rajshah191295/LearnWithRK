/* How Human Behaviour Works — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'maslow-needs': {
    quiz: [
      {
        q: 'Which order of needs, from the base up, does Maslow’s pyramid show?',
        o: [
          'Safety → physiological → esteem → love → self-actualisation',
          'Love → safety → physiological → esteem → self-actualisation',
          'Esteem → love → safety → physiological → self-actualisation',
          'Physiological → safety → love &amp; belonging → esteem → self-actualisation'
        ],
        a: 3,
        why: 'The base is food, water and sleep; then safety; then love and belonging; then esteem; and self-actualisation (growth, purpose) at the top.'
      },
      {
        q: 'Sam was learning to paint when he lost his job. What does the lesson say happens to his attention?',
        o: [
          'It drops back to safety: rent, bills and finding work',
          'It moves up to self-actualisation',
          'It stays the same; needs do not change',
          'It moves to esteem first'
        ],
        a: 0,
        why: 'When a lower need is threatened, attention drops back to that level. Higher goals wait until it feels safe again.'
      },
      {
        q: 'What did later research find about the strict order of the pyramid?',
        o: [
          'It is a precise law confirmed in every country',
          'Needs overlap; people pursue several at once',
          'Only physiological needs matter',
          'The order is exactly reversed'
        ],
        a: 1,
        why: 'The needs themselves hold up well, but they rise and overlap rather than being met one at a time. Sam still needs friends while he looks for work.'
      },
      {
        q: 'What is the best way to use Maslow’s hierarchy at work?',
        o: [
          'As a law that predicts exactly what each person will do',
          'As a lens: ask which need is unmet right now',
          'To rank employees by their level',
          'To decide pay only'
        ],
        a: 1,
        why: 'The lesson ends with “a lens, not a law”: it helps you ask what is missing (rest, safety, belonging, respect or growth).'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> A good developer on your team has seemed distracted for a month. You know their rent just went up, and the team recently moved to a new office where they sit alone. Use the five levels to list which needs might be unmet, and one action you could take for each.',
      hint: 'Go up the pyramid: physiological (sleep?), safety (money, job security), belonging (sitting alone), esteem (recognition), growth. Not every level will be a problem.',
      solution: [
        '# Model answer · needs check',
        'Physiological: sleeping badly from stress?',
        '  → ask gently; allow flexible hours this month',
        'Safety: rent up, money worries',
        '  → explain pay review timing; share any support',
        'Belonging: sits alone in the new office',
        '  → move desks near the team; invite to lunch',
        'Esteem: recent good work noticed?',
        '  → thank them specifically, in the team',
        'Growth: probably on hold until the above ease',
        '',
        'Remember: needs overlap; ask, do not assume.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'habit-loop': {
    quiz: [
      {
        q: 'What are the four parts of the habit loop, in order?',
        o: [
          'Reward → cue → response → craving',
          'Craving → cue → reward → response',
          'Cue → craving → response → reward',
          'Response → reward → cue → craving'
        ],
        a: 2,
        why: 'A cue (the phone buzzes) starts a craving (“who is it?”), which drives a response (check the phone), which brings a reward (something new).'
      },
      {
        q: 'In the animation, what happens to the loop as it repeats ×10, ×50, ×200?',
        o: [
          'It gets weaker each time',
          'The path gets thicker and the habit runs more on autopilot',
          'The reward disappears',
          'The cue changes every time'
        ],
        a: 1,
        why: 'Each loop strengthens the link, so less thought is needed. That is why old habits feel automatic.'
      },
      {
        q: 'According to the lesson, what is the best way to change a bad habit?',
        o: [
          'Remove the reward completely',
          'Ignore the cue and hope it goes away',
          'Punish yourself each time',
          'Keep the cue and the reward, and swap only the routine'
        ],
        a: 3,
        why: 'The cue still comes and you still want the reward. Swapping the routine (jot it down, check at a break) keeps the loop but changes what you do.'
      },
      {
        q: 'Putting a book on your pillow to read every night uses which rule for building a good habit?',
        o: ['Make it obvious', 'Make it attractive', 'Make it satisfying', 'Make it hard'],
        a: 0,
        why: 'The book on the pillow is a visible cue you cannot miss. The other rules are attractive, easy (just one page) and satisfying (tick a streak).'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> You want to stop checking social media as soon as you sit at your desk, and start each workday by planning your top three tasks instead. Describe the current loop (cue, craving, response, reward), then design the new loop using the four rules.',
      hint: 'What is the cue (sitting down, opening the laptop)? What reward does checking give (news, a sense of being connected)? Keep cue and reward, change the routine, and make the new one obvious, attractive, easy and satisfying.',
      solution: [
        '# Model answer · morning habit',
        'Old loop:',
        '  cue: sit down, open laptop',
        '  craving: “what did I miss?”',
        '  response: open social media',
        '  reward: news, novelty',
        '',
        'New loop (same cue, new routine):',
        '- Obvious: sticky note “top 3?” on the screen',
        '- Attractive: favourite coffee while planning',
        '- Easy: just write 3 lines, 2 minutes',
        '- Satisfying: tick the day in a streak chart;',
        '  social media allowed after the plan'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'cognitive-biases': {
    quiz: [
      {
        q: 'Mia sees 3 news items for her belief and 3 against. She lets in only the 3 that fit, and her confidence rises from 60% to 92%. Which bias is this?',
        o: ['Anchoring', 'Availability', 'Confirmation bias', 'Loss aversion'],
        a: 2,
        why: 'Confirmation bias: we notice and accept what fits our belief and discount what does not, so split evidence can still make us more sure.'
      },
      {
        q: 'People who first saw “$90” guessed the mug was worth $60; those who first saw “$15” guessed $25. What does this show?',
        o: [
          'The first number seen pulls the estimate (anchoring)',
          'The mug’s value changed',
          'People are bad at arithmetic',
          'Expensive mugs are better'
        ],
        a: 0,
        why: 'Same mug, different first number, different guess. The first number acts as an anchor.'
      },
      {
        q: 'Why does flying often <b>feel</b> riskier than driving, even though driving is far riskier per mile?',
        o: [
          'Because planes are newer technology',
          'Because vivid crash news is easy to recall (availability)',
          'Because people fly more often than they drive',
          'Because airlines hide their safety numbers'
        ],
        a: 1,
        why: 'The availability bias makes vivid, easy-to-recall events feel common. Everyday car accidents rarely make the news.'
      },
      {
        q: 'Which habit best counters the availability bias?',
        o: [
          'Seek out the strongest counter-case',
          'Make your own estimate before you hear others',
          'Check the real numbers (base rates)',
          'Trust your first feeling'
        ],
        a: 2,
        why: 'Availability makes vivid cases feel common, so checking the real numbers corrects it. Seeking the counter-case fights confirmation bias; estimating first fights anchoring.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Your team is choosing between two databases. The lead says: “I’m sure we should use DB-A; I read three great blog posts about it. And last year a company lost data with DB-B — it was all over the news.” Name the biases that may be at work and write one debiasing step for each.',
      hint: 'Three positive blog posts the lead found: which bias? One famous failure story: which bias? Is there a number someone said first that might anchor the cost estimate?',
      solution: [
        '# Model answer · database choice',
        'Confirmation bias: only read posts that agree',
        '  → each person finds the strongest case AGAINST',
        '    DB-A and FOR DB-B',
        'Availability: one vivid news story about DB-B',
        '  → check base rates: outage and data-loss',
        '    reports for both, per number of users',
        'Anchoring (if a cost was said first)',
        '  → everyone estimates cost alone, then compare',
        '',
        'Then decide with the same checklist for both.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'two-systems': {
    quiz: [
      {
        q: 'A bat and a ball cost $1.10 together. The bat costs $1.00 more than the ball. How much is the ball?',
        o: ['10¢', '5¢', '1¢', '$1.05'],
        a: 1,
        why: 'If the ball is x, the bat is x + $1.00, so 2x + $1.00 = $1.10, and x = 5¢. The fast answer, 10¢, would make the total $1.20.'
      },
      {
        q: 'Which of these is a typical <b>System 1</b> task?',
        o: ['Working out 17 × 24', 'Filling in a tax form', 'Reading the emotion on a face', 'Parking in a tight space'],
        a: 2,
        why: 'System 1 is fast, automatic and effortless: reading a face, 2 + 2, driving on an empty road. The others need slow, effortful System 2.'
      },
      {
        q: 'When does the lesson say you should slow down and call in System 2?',
        o: [
          'Only when you are tired',
          'Never; intuition is always better',
          'Only for maths homework',
          'When stakes are high, numbers are involved, the situation is new, or the answer feels too obvious'
        ],
        a: 3,
        why: 'Those are the four cues shown on stage. The bat-and-ball answer felt obvious, which is exactly when checking pays off.'
      },
      {
        q: 'What are System 1 and System 2, according to the lesson?',
        o: [
          'Two separate parts of the brain',
          'A useful model of two ways of thinking, not two brain parts',
          'The left and right halves of the brain',
          'Two personality types'
        ],
        a: 1,
        why: 'The notes end with “a useful model, not two brain parts”. They describe fast and slow modes of thinking.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> List three decisions you or your team made last week. For each, say whether it was mainly System 1 or System 2, and whether that was the right mode using the four “slow down” cues (high stakes, numbers, unfamiliar, feels too obvious).',
      hint: 'Small, familiar, easy-to-undo choices are fine for System 1. Anything with money, odds, a new situation or an instant “obviously!” deserves a System 2 check.',
      solution: [
        '# Model answer · decision review',
        '1. Lunch order → System 1 · fine',
        '   (low stakes, familiar, easy to undo)',
        '2. Accepted a vendor quote in 5 minutes',
        '   → System 1 · should have been System 2',
        '   (high stakes + numbers: compare 2 quotes)',
        '3. Fixed a production bug with the “obvious”',
        '   cause → System 1 · slow down next time',
        '   (felt too obvious; check logs first)',
        '',
        'Rule: make a quick checklist for cues 1–4.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'conditioning': {
    quiz: [
      {
        q: 'In Pavlov’s experiment, after many pairings the dog salivates to the bell alone. What is the bell now?',
        o: ['An unconditioned stimulus', 'A conditioned stimulus', 'A punishment', 'A reward'],
        a: 1,
        why: 'The bell was neutral. Paired with food again and again, it came to predict food, so it now triggers a conditioned response.'
      },
      {
        q: 'What is the key difference between classical and operant conditioning?',
        o: [
          'Classical is about rewards; operant is about bells',
          'Classical works only on dogs; operant only on rats',
          'Classical links a signal with an outcome; operant links a behaviour with its consequences',
          'There is no difference'
        ],
        a: 2,
        why: 'Pavlov: we learn what predicts good things. Skinner: we repeat what gets rewarded and do less of what gets punished.'
      },
      {
        q: 'Which reward schedule keeps a behaviour going the longest?',
        o: ['Reward every time', 'Fixed: every 4th time', 'Variable: unpredictable', 'No reward at all'],
        a: 2,
        why: 'Unpredictable (variable) rewards are the most persistent, which is why app streaks, likes and slot machines are so hard to put down.'
      },
      {
        q: 'According to the notes, what is the difference between reward and punishment in teaching?',
        o: [
          'Punishment teaches the new behaviour faster',
          'Punishment suppresses a behaviour; reward teaches what to do',
          'They work exactly the same way',
          'Reward only works on animals'
        ],
        a: 1,
        why: 'Punishment can make a behaviour happen less, but it does not show what to do instead. Rewarding the wanted behaviour teaches it.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> Your team often forgets to update tickets after finishing work. Design a plan using operant conditioning ideas to make updating tickets more likely. Say what the behaviour is, what the reward is, when it comes, and why you avoid punishment.',
      hint: 'Make the behaviour clear and small. Reward it soon after it happens. Think about whether some rewards could be variable. What would punishment (public blame) teach instead?',
      solution: [
        '# Model answer · ticket updates',
        'Behaviour: move the ticket + one-line note',
        '  when the work is done',
        'Reward, right away: the board turns green;',
        '  shout-out in chat for clear notes',
        'Variable reward: a random “note of the week”',
        '  is read out in the retro',
        'Make it easy: a ticket template with 1 field',
        'Avoid punishment: public blame teaches people',
        '  to hide work, not to update tickets',
        'Check after 4 weeks: % of tickets updated'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'social-influence': {
    quiz: [
      {
        q: 'In Asch’s line study, how often did the real participant go along with the wrong group answer?',
        o: ['Almost never', 'About 1 in 3 answers', 'Almost always', 'Exactly half the time'],
        a: 1,
        why: 'About a third of answers matched the clearly wrong group. Most people resisted most of the time, but group pressure was strong.'
      },
      {
        q: 'What happened when just <b>one</b> other person gave the right answer?',
        o: [
          'Conformity stayed the same',
          'Conformity rose',
          'Conformity fell sharply, to about 5%',
          'Everyone gave a third answer'
        ],
        a: 2,
        why: 'One ally breaks the illusion that everyone agrees. That is why the lesson says “find one ally, or be one”.'
      },
      {
        q: 'In the bystander study, 85% helped when alone. With 4 others present, how many helped?',
        o: ['85%', '62%', '31%', '5%'],
        a: 2,
        why: 'With more people around, each person feels less responsible. Pointing at one person (“You, call for help”) breaks this.'
      },
      {
        q: 'You see a long queue outside one restaurant and an empty one next door. Which influence is at work, and what is the lesson’s tip?',
        o: [
          'Authority: ask for the manager',
          'Conformity: join the queue anyway',
          'Bystander effect: call for help',
          'Social proof: ask why the place is busy'
        ],
        a: 3,
        why: 'Social proof makes a busy place seem good. It may be good, or it may just have one slow waiter. Ask why the crowd is there.'
      }
    ],
    tryit: {
      task: '<b>Exercise:</b> In a design review, the most senior engineer says a plan is fine and four others quickly agree. You have a serious doubt about security. Using the lesson’s ideas, plan how you would raise it and how the team could run reviews to reduce conformity and authority effects.',
      hint: 'Who could be your ally? Could people write views before discussion? Who should speak first? Is the senior person an expert in security specifically?',
      solution: [
        '# Model answer · speaking up in a review',
        'Now:',
        '- Find one ally before or during the meeting',
        '- State the doubt as a question with evidence:',
        '  “What stops X? I tested Y and saw Z.”',
        '- Ask: is this expert right here? (security?)',
        '',
        'Change the review format:',
        '- Everyone writes concerns before discussion',
        '- Most junior people speak first',
        '- Name one person as devil’s advocate',
        '- The senior person speaks last'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
