/* Human Philosophy track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (eastern-philosophy, logic-fallacies, theory-of-knowledge). Written from what each animation and its notes show. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'eastern-philosophy': {
    quiz: [
      {
        q: 'In the animation the seeker moves from palace luxury to harsh fasting and then to the middle box. Why did the Buddha choose the <b>Middle Way</b>?',
        o: [
          'Neither pleasure nor self-punishment ended his restlessness, so he chose balance',
          'His teachers ordered him to stop fasting',
          'He decided pleasure was the highest good after all',
          'Fasting was forbidden by the law of his kingdom'
        ],
        a: 0,
        why: 'Luxury left him unsatisfied and fasting nearly killed him. The Middle Way rejects both extremes in favour of balance.'
      },
      {
        q: 'The lesson says the <b>Four Noble Truths</b> work “like a doctor’s diagnosis”. Which mapping is right?',
        o: [
          'Law, crime, trial, punishment',
          'Symptom (suffering), cause (craving), cure (cessation), treatment (the Eightfold Path)',
          'Birth, youth, old age, death',
          'Question, answer, doubt, faith'
        ],
        a: 1,
        why: 'Dukkha is the symptom, tanha (craving) the cause, nirodha the cure, and the Eightfold Path the treatment — the four boxes drawn in a cycle.'
      },
      {
        q: 'What picture does the lesson use for <b>wu wei</b>, the Taoist idea of effortless action?',
        o: [
          'A red arrow forcing its way straight through the rock',
          'A hammer breaking the rock into pieces',
          'Water yielding and flowing around the rock',
          'A stream that stops until the rock moves away'
        ],
        a: 2,
        why: 'The forcing arrow shakes against the rock and gets nowhere; the streams part and flow around it. Wu wei means acting in harmony with things, not forcing them.'
      },
      {
        q: 'Which statement fits Confucius’ <b>ren</b> as the lesson shows it?',
        o: [
          'Duties run only from the younger or junior person to the senior one',
          'Courtesy and ritual (li) matter only inside temples',
          'Ren simply means obeying the written law',
          'Humaneness is lived through relationships whose duties run both ways, and courtesy (li) shapes character'
        ],
        a: 3,
        why: 'The five relationships are drawn with ⇄ arrows: ruler ⇄ subject, parent ⇄ child and so on. Each side owes something to the other.'
      }
    ],
    tryit: {
      task: '<b>Apply it:</b> Kai, a fictional engineer, works 70-hour weeks for a month, burns out, then does almost nothing for the next month. Write 4–6 lines of advice using the <b>Middle Way</b>, <b>wu wei</b> and <b>ren</b>.',
      hint: 'Middle Way: what is the balanced pace between the two extremes? Wu wei: where is Kai forcing against a “rock”? Ren: which relationships (team, family) have duties running both ways?',
      solution: [
        '# Model answer',
        'Middle Way: neither 70 h nor 0 h — a steady,',
        '  sustainable week (e.g. 40 h with real rest).',
        'Wu wei: stop forcing the blocked task head-on;',
        '  ask for help or reorder the work, like water',
        '  finding a way around the rock.',
        'Ren: the team owes Kai a fair load, and Kai owes',
        '  the team honest signals before burning out.',
        'Thread: balance in effort, in action, between people.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'logic-fallacies': {
    quiz: [
      {
        q: 'An argument is <b>valid but not sound</b> when…',
        o: [
          'its premises are true but its conclusion is false',
          'its form forces the conclusion, but at least one premise is false',
          'it contains an ad hominem',
          'most people disagree with it'
        ],
        a: 1,
        why: 'Valid means true premises would force the conclusion. Sound means valid AND the premises really are true. (A valid form can never take true premises to a false conclusion.)'
      },
      {
        q: 'A argues “We should fund the new library.” B replies “You failed maths, so your plan is nonsense.” Which fallacy is this?',
        o: ['Straw man', 'False dilemma', 'Ad hominem', 'Slippery slope'],
        a: 2,
        why: 'The reply targets the speaker, not the claim. Whether A failed maths says nothing about whether the library deserves funding.'
      },
      {
        q: '“Back this plan, or you don’t care about kids.” Which <b>Spot it</b> question exposes the problem?',
        o: [
          'Would the speaker recognise this version of their view?',
          'Is each step in the chain actually likely?',
          'Would it be less true if fewer people believed it?',
          'Are there really only two choices — what about a third way?'
        ],
        a: 3,
        why: 'This is a false dilemma: a better plan, a partial plan or more study are all left out.'
      },
      {
        q: 'A says “We should trim the road budget a little.” B replies “So you want every road to crumble!” What went wrong?',
        o: [
          'Straw man: B attacks a distorted, weaker copy of A’s claim',
          'Appeal to popularity: B cites how many people use roads',
          'Ad hominem: B attacks A’s character',
          'Nothing: it is a valid syllogism'
        ],
        a: 0,
        why: '“Trim a little” became “let every road crumble”. A would not recognise that as their view.'
      }
    ],
    tryit: {
      task: '<b>Spot it at work:</b> Name the fallacy in each line from a fictional product meeting, then rewrite line 3 as a fair argument.<br>1. “Every competitor has an app, so we need one.”<br>2. “Either we launch Friday or the company fails.”<br>3. “Mo’s idea is from the junior team, so skip it.”<br>4. “If we allow one late feature, soon nothing ships on time.”',
      hint: 'Match each to: appeal to popularity, false dilemma, ad hominem, slippery slope. A fair rewrite talks about the idea’s merits and evidence.',
      solution: [
        '# Model answer',
        '1. Appeal to popularity: many doing it ≠ right for us',
        '2. False dilemma: launch later, or launch a smaller scope',
        '3. Ad hominem: judges the person, not the idea',
        '4. Slippery slope: is each step actually likely?',
        '',
        'Rewrite of 3:',
        '“Mo’s idea adds 2 weeks of work. Our goal is',
        ' retention; the idea targets sign-ups. So it fits',
        ' next quarter better than this one.”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'theory-of-knowledge': {
    quiz: [
      {
        q: 'Descartes peels away the senses, the outside world and even maths. What survives every doubt?',
        o: [
          'That 2 + 3 = 5',
          'That the outside world exists',
          'That he exists, because he is thinking: “I think, therefore I am”',
          'That his senses are reliable when he is careful'
        ],
        a: 2,
        why: 'Doubting is a kind of thinking, and thinking needs a thinker. So the cogito stands even if everything else could be false.'
      },
      {
        q: 'Why does Descartes doubt even <b>mathematics</b>?',
        o: [
          'Mathematicians of 1637 had made many mistakes',
          'Dreams never contain numbers',
          'A stick in water looks bent',
          'An all-powerful evil demon could, in principle, deceive him even about simple sums'
        ],
        a: 3,
        why: 'The bent stick undermines the senses and dreams undermine the outside world; only the evil-demon thought is strong enough to reach maths.'
      },
      {
        q: 'Locke’s <b>blank slate</b> means…',
        o: [
          'the mind starts empty, and every idea is built from experience',
          'some ideas, like logic, are born in us',
          'the mind shapes experience through space, time and cause',
          'nothing can be known at all'
        ],
        a: 0,
        why: 'That is empiricism. Innate ideas belong to the rationalists, and shaping through space, time and cause is Kant.'
      },
      {
        q: 'What is Kant’s <b>synthesis</b> of rationalism and empiricism?',
        o: [
          'Reason alone gives knowledge; the senses only mislead',
          'Knowledge begins with sensations, but the mind structures them through space, time and cause',
          'Concepts are only habits, so knowledge is impossible',
          'We can see causes directly if we look carefully'
        ],
        a: 1,
        why: 'In the animation raw sensations pass through the mind’s lens and come out as experience. “Thoughts without content are empty; intuitions without concepts are blind.”'
      }
    ],
    tryit: {
      task: '<b>Apply it:</b> At a fictional company, a manager says: “Sales rose the week we changed the button colour, so the new colour <b>caused</b> it.” Use Hume, the empiricists and Kant to write 4–6 lines on what we actually know and how to test it.',
      hint: 'Hume: we saw A then B, never the cause itself. Empiricism: what experience would show it? Kant: which concepts (cause, time) are we bringing to the data?',
      solution: [
        '# Model answer',
        'Seen: colour change (A), then more sales (B).',
        'Hume: we never observe the “cause” — only that B',
        '  followed A. Something else (a holiday, an ad) could explain it.',
        'Empiricist test: an A/B test — half the users see each',
        '  colour, same weeks, compare sales.',
        'Kant: “cause” is a frame we bring; the test gives it content.',
        'Claim for now: “sales rose after the change”, not “because of it”.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
