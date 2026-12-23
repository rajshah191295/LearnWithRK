/* How Human Behaviour Works — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'emotions-brain': {
    quiz: [
      {
        q: 'You jump back from a curvy stick before you know what it is. Which route made that happen?',
        o: [
          'The high road: thalamus → sensory cortex',
          'The low road: thalamus → amygdala',
          'The prefrontal cortex deciding to jump',
          'A conditioned reflex learned last week'
        ],
        a: 1,
        why: 'The low road is fast but rough: a quick copy of the signal reaches the amygdala, which sounds the alarm and readies the body before the detailed picture arrives.'
      },
      {
        q: 'In the animation, what does the <b>high road</b> add?',
        o: [
          'A faster alarm',
          'More adrenaline',
          'A slower, detailed look that recognises “just a stick”',
          'Nothing; it only repeats the low road'
        ],
        a: 2,
        why: 'The sensory cortex builds a fuller picture (bark, a twig). It is slower, but it lets the prefrontal cortex correct the alarm.'
      },
      {
        q: 'The prefrontal cortex has calmed the alarm. Why is the heart still beating faster than at rest?',
        o: [
          'The alarm is still firing at full strength',
          'Adrenaline and other body changes take minutes to settle',
          'The high road speeds the heart up',
          'Naming the feeling raises the heart rate'
        ],
        a: 1,
        why: 'The body runs on chemistry, not switches. Once released, adrenaline lingers, which is why you can still feel shaky after you know you are safe.'
      },
      {
        q: 'Mid-argument, someone says “You always…”, and you feel the urge to snap back. Which two steps from the lesson help most?',
        o: [
          'Speak faster and louder',
          'Hold your breath and push the feeling away',
          'Pause with a slow breath (longer exhale) and name the feeling',
          'Leave and never discuss it again'
        ],
        a: 2,
        why: 'A slow breath with a longer exhale calms the body, and labelling the feeling (“I feel defensive”) can quiet the alarm so reasoning can catch up.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Think of a recent moment when you reacted faster than you thought (a sharp email reply, a near miss in traffic, a tense meeting). Write it as the lesson’s sequence: trigger, low road, body, high road, and what you could do next time.',
      hint: 'Use the same steps as the animation: what set off the alarm, what your body did, what the slower check would have noticed, and one pause-and-name action.',
      solution: [
        '# Example: a sharp email reply',
        'Trigger: “As I already explained twice…”',
        'Low road: alarm → “I’m being attacked”',
        'Body: hot face, fast heartbeat, typing fast',
        'High road (later): the sender was rushed,',
        '  not hostile; my earlier email was unclear',
        '',
        '# Next time',
        '1. Pause: three slow breaths, longer exhale',
        '2. Name it: “I feel defensive”',
        '3. Wait 10 minutes before pressing Send',
        '4. Reply to the facts, not the tone'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'motivation-sdt': {
    quiz: [
      {
        q: 'Which three needs does Self-Determination Theory say feed intrinsic motivation?',
        o: [
          'Money, status and security',
          'Autonomy, competence and relatedness',
          'Cue, routine and reward',
          'Safety, esteem and self-actualization'
        ],
        a: 1,
        why: 'Deci and Ryan’s three basic needs: autonomy (“I chose this”), competence (“I’m getting better”) and relatedness (“I belong here”).'
      },
      {
        q: 'In the drawing study, which children later spent the <b>least</b> free time drawing?',
        o: [
          'Children who got no reward',
          'Children who got a surprise reward',
          'Children who expected a reward for drawing',
          'All three groups drew the same amount'
        ],
        a: 2,
        why: 'Children who drew to earn a promised prize later drew about half as much as the others (≈9% vs ≈17–18% of free time). This is the overjustification effect.'
      },
      {
        q: 'Which reward is <b>least</b> likely to undermine interest?',
        o: [
          '“Finish this drawing and you get a prize”',
          'Specific, unexpected praise: “Great progress on the shading!”',
          'A bonus that depends on being watched while you work',
          'A fine for not finishing on time'
        ],
        a: 1,
        why: 'Informational feedback that is not used to control the person usually supports competence. Expected, controlling rewards are the ones that can crowd out interest.'
      },
      {
        q: 'When do rewards usually help rather than hurt?',
        o: [
          'When the task is already deeply interesting',
          'When the task is dull and nobody would do it for its own sake',
          'Never: all rewards reduce motivation',
          'Only when they are very large'
        ],
        a: 1,
        why: 'There is little intrinsic interest to crowd out in a dull task, so a reward simply adds a reason to do it. Context matters, as the lesson notes say.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> A team lead wants people to write better code reviews and plans to pay $10 per review. Redesign the plan using autonomy, competence and relatedness, and say where (if anywhere) a reward still fits.',
      hint: 'For each need, give one concrete change. Then ask: is the reward controlling (“do X, get Y”) or informational?',
      solution: [
        '# Risk of the $10 plan',
        'Controlling reward → people chase the count,',
        'reviews get shorter, interest may drop',
        '',
        '# Feed the three needs',
        'Autonomy: reviewers choose which areas they review',
        'Competence: a short checklist + monthly examples',
        '  of great reviews, with specific feedback',
        'Relatedness: pair reviews; thank reviewers in',
        '  the team channel for what they caught',
        '',
        '# Where a reward fits',
        '- Fair pay first; review time counted as real work',
        '- Occasional surprise recognition, not per-review pay'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'loss-aversion': {
    quiz: [
      {
        q: 'According to prospect theory, about how strongly does losing $100 feel compared with winning $100?',
        o: ['About the same', 'About half as strong', 'Roughly twice as strong', 'About ten times as strong'],
        a: 2,
        why: 'The loss side of the value curve is steeper. Estimates vary (roughly 1.5–2.5×), and the lesson uses about 2×.'
      },
      {
        q: 'A coin-flip bet: heads you win $150, tails you lose $100. Why do many people refuse it?',
        o: [
          'Its expected value is negative',
          'Its expected value is +$25, but the loss feels bigger than the gain',
          'People cannot calculate odds',
          'Coins are not fair'
        ],
        a: 1,
        why: '0.5 × 150 + 0.5 × (−100) = +$25 on average. But a $100 loss weighs about twice as much as a gain, so the bet feels like a loss overall.'
      },
      {
        q: 'Owners asked about $7 for a mug that buyers would pay only about $3 for. What is this called?',
        o: ['The anchoring effect', 'The endowment effect', 'The bystander effect', 'The decoy effect'],
        a: 1,
        why: 'Once something is ours, giving it up feels like a loss, so we value it more. Kahneman, Knetsch and Thaler (1990) showed this with mugs.'
      },
      {
        q: 'You are deciding whether to keep a gadget you own. Which question best avoids loss aversion?',
        o: [
          '“How much did I pay for it?”',
          '“Would I buy it today at its current price?”',
          '“How bad would it feel to lose it?”',
          '“What do my friends own?”'
        ],
        a: 1,
        why: 'Asking whether you would buy it today removes the “it’s mine” frame and puts keeping and buying on the same footing.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> A colleague is offered a new job: +$8,000 salary, but they would lose a $5,000 yearly bonus that is “theirs” today. They feel it is a bad deal. Use the lesson’s three “decide better” steps to help them think it through.',
      hint: 'Reframe it both ways, think in final totals rather than gains and losses, and ask the “would I choose this today?” question.',
      solution: [
        '# 1. Reframe both ways',
        'Loss frame: “I lose my $5,000 bonus”',
        'Gain frame: “I gain $8,000 in salary”',
        '',
        '# 2. Think in final totals',
        'Net change: +8,000 − 5,000 = +$3,000 a year',
        '(also compare: is the bonus guaranteed? is the',
        ' salary? other benefits, commute, growth)',
        '',
        '# 3. “Would I choose this today?”',
        'If both offers were new, which would I pick?',
        'If the new job wins on totals and fit, the',
        'bonus feels big mainly because it is already “mine”'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
