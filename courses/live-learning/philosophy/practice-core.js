/* Human Philosophy track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'socratic-method': {
    quiz: [
      {
        q: 'Why does Laches’ first definition of courage, <b>“standing firm in battle”</b>, fail?',
        o: [
          'Socrates says generals are not allowed to define virtues',
          'It is too long to remember',
          'A counter-example: some armies win by retreating and then turning to fight',
          'Laches changes his mind for no reason'
        ],
        a: 2,
        why: 'Socrates tests the definition against a case. Brave soldiers who retreat and then turn to fight do not “stand firm”, so the definition is too narrow.'
      },
      {
        q: 'What is <b>aporia</b>?',
        o: [
          'The puzzled state of realising you do not know what you thought you knew',
          'A final, proven definition of a virtue',
          'The Greek word for courage',
          'A trick for winning a debate'
        ],
        a: 0,
        why: 'Both definitions failed, and Laches ends saying he can no longer say what courage is. That honest puzzlement is aporia.'
      },
      {
        q: 'Which order matches the method shown in the lesson?',
        o: [
          'State the answer → ask students to memorise it → test them',
          'Collect everyone’s opinion → pick the majority view',
          'Write a book → test examples → ask for a definition',
          'Ask for a definition → test it with an example → revise → test again'
        ],
        a: 3,
        why: 'The notes list it: ask for a definition, take it seriously, test it against an example, revise, and test again — until you reach aporia.'
      },
      {
        q: 'Why does the lesson say that ending in aporia is <b>not</b> a failure?',
        o: [
          'Because Socrates secretly knew the answer all along',
          'Clearing out false certainty makes real inquiry possible',
          'Because the real goal was to embarrass Laches',
          'Because definitions are never useful'
        ],
        a: 1,
        why: '“False certainty blocks learning.” Once a wrong belief is gone, people start looking for a better answer.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> A teammate says: “Good code is code with <b>no bugs</b>.” Run a short Socratic dialogue in writing: their definition, a counter-example, a revised definition, and a second counter-example. End with what you both now know.',
      hint: 'Can code be bug-free and still be bad (unreadable, too slow, solves the wrong problem)? After the revision, look for a case that meets the new definition but still feels wrong.',
      solution: '# Model answer\nDefinition 1: good code = code with no bugs\nCounter-example: a bug-free script nobody can read or change\n\nDefinition 2: good code = bug-free AND easy to read\nCounter-example: clean, bug-free code that solves the wrong problem\n\nAporia (for now): “good” depends on purpose, readers and change\nNext question: good for whom, and for what?',
      lang: 'notes'
    }
  },

  'plato-cave': {
    quiz: [
      {
        q: 'What do the prisoners see on the cave wall?',
        o: [
          'Real trees and birds from outside',
          'Shadows of objects carried past a fire behind them',
          'Reflections of the sun in water',
          'Paintings made by the other prisoners'
        ],
        a: 1,
        why: 'Behind the prisoners a fire burns and people carry objects along a low wall. The prisoners see only the shadows and take them for reality.'
      },
      {
        q: 'When the freed prisoner first turns toward the fire, what happens?',
        o: [
          'He understands everything at once',
          'He sees the sun directly',
          'The fire goes out',
          'The light hurts his eyes, and the shadows still seem more real'
        ],
        a: 3,
        why: 'Turning is painful. At first the dazzled prisoner thinks the familiar shadows are more real than the objects in front of him.'
      },
      {
        q: 'In the allegory, what does the <b>sun</b> stand for?',
        o: [
          'The Form of the Good, which makes everything else understandable',
          'The ruler of the city',
          'Physical warmth and comfort',
          'The fire inside the cave'
        ],
        a: 0,
        why: 'Just as the sun lets us see real things, for Plato the Form of the Good is what makes everything else knowable.'
      },
      {
        q: 'What is Plato’s point about <b>education</b>?',
        o: [
          'It means memorising more shadows',
          'It should be forced on everyone at once',
          'It turns a person toward what is real, rather than pouring facts in',
          'It is useless because people mock the teacher'
        ],
        a: 2,
        why: 'The notes end with it: education is turning the soul toward the light — changing where someone looks, not filling them with facts.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Think of a “shadow” you once took for reality at work or school — a single metric, a rumour, a first impression. Describe the shadow, the “fire” that cast it, the real thing behind it, and how you turned to see it.',
      hint: 'A shadow is a simplified copy. Who or what produced it? What did you see when you looked at the source directly? Was it uncomfortable at first, like the dazzled prisoner?',
      solution: '# Model answer\nShadow: “lines of code per day” as the measure of a good developer\nFire: a dashboard that only counted commits\nReal thing: value delivered — working, simple, useful software\nTurning: I paired with a senior who deleted more code than she wrote\n- uncomfortable at first: my “productive” days looked worse\nLesson: ask what a number is a shadow of',
      lang: 'notes'
    }
  },

  'golden-mean': {
    quiz: [
      {
        q: 'A colleague is mocked in a meeting. In the lesson, what is the <b>mean</b>?',
        o: [
          'Say nothing to avoid trouble',
          'Shout and storm out',
          'Laugh along with the group',
          'Speak up, firmly and calmly'
        ],
        a: 3,
        why: 'Freezing is too little courage (cowardice); storming out is too much (rashness). Courage is the right act, at the right time, in the right way.'
      },
      {
        q: '<b>Generosity</b> is the mean between which two vices?',
        o: [
          'Truthfulness and boastfulness',
          'Stinginess and wastefulness',
          'Cowardice and rashness',
          'Mock modesty and pride'
        ],
        a: 1,
        why: 'The lesson shows the same pattern again: stinginess | generosity | wastefulness.'
      },
      {
        q: 'What does Aristotle’s example of food for <b>Milo the wrestler</b> show?',
        o: [
          'Athletes should eat less than beginners',
          'Virtue means always choosing the exact middle number',
          'The mean is relative to the person and situation, not an arithmetic middle',
          'Food has nothing to do with ethics'
        ],
        a: 2,
        why: 'The same amount of food is too little for Milo and too much for a beginner. The mean is “relative to us”.'
      },
      {
        q: 'How, according to Aristotle, do we <b>become</b> virtuous?',
        o: [
          'By habit: we become just by doing just acts',
          'By reading the correct rule once',
          'Only by being born with good character',
          'By avoiding all strong feelings'
        ],
        a: 0,
        why: '“We become just by doing just acts.” Each brave act makes the next easier until virtue becomes character.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Pick a virtue for your work, such as giving feedback in code reviews. Name the vice of <b>too little</b>, the vice of <b>too much</b>, and describe the mean in one concrete situation. Then say how you would build it as a habit.',
      hint: 'Too little feedback and too much feedback both fail the author. Remember the mean depends on the person: a new joiner and a senior need different amounts.',
      solution: '# Model answer\nVirtue: honest feedback in code reviews\nToo little: approve everything, never point out problems\nToo much: dozens of harsh nit-picks on every pull request\nThe mean: 2–3 clear points that matter most, said kindly,\n  more guidance for a new joiner, less for a senior\nHabit: before submitting a review, re-read it once and ask\n  “is this true, useful and kind?” — every time, for a month',
      lang: 'notes'
    }
  },

  'ethics-trolley': {
    quiz: [
      {
        q: 'Why does the <b>utilitarian</b> pull the lever?',
        o: [
          'It saves five at the cost of one: the best overall outcome',
          'Pulling levers is always a duty',
          'The one person agreed to be sacrificed',
          'Doing nothing is against the law'
        ],
        a: 0,
        why: 'Utilitarianism judges acts by their results. Five saved and one lost is a better total than five lost.'
      },
      {
        q: 'Why do many Kantians still <b>allow</b> pulling the lever?',
        o: [
          'Kant only cares about the numbers',
          'Kant says outcomes are all that matter',
          'The one person’s death is a side effect, not a means of stopping the trolley',
          'The person on the side track is guilty'
        ],
        a: 2,
        why: 'Switching tracks does not use the one person as a tool. They die as a foreseen side effect, so the duty not to treat people merely as means is not broken.'
      },
      {
        q: 'Why is pushing the man off the <b>footbridge</b> different for Kant?',
        o: [
          'The numbers are different from the lever case',
          'He would be used merely as a means to stop the trolley',
          'He is heavier than the trolley',
          'The footbridge belongs to someone else'
        ],
        a: 1,
        why: 'The numbers are the same, five against one. But here his body is the tool that stops the trolley — exactly what Kant forbids.'
      },
      {
        q: 'What does the lesson say <b>most people</b> do?',
        o: [
          'Push the man but refuse to pull the lever',
          'Pull the lever and push the man',
          'Refuse both',
          'Pull the lever but refuse to push the man'
        ],
        a: 3,
        why: 'Most people pull but won’t push. The two theories act as lenses that help explain why the cases feel different.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Change one detail of the trolley case — for example, the one person on the side track is a surgeon who will save many lives, or you must <b>lie</b> to a signal operator instead of pulling a lever. Predict what a utilitarian and a Kantian would say, and why.',
      hint: 'For the utilitarian, ask how the change affects the total outcome. For Kant, ask whether anyone is now used merely as a means, or whether a duty like honesty is broken.',
      solution: '# Model answer\nVariant: the one on the side track is a surgeon\nUtilitarian: count the future lives she would save;\n  pulling may now give a worse total, so maybe don’t pull\nKant: nothing changed about means and ends;\n  her death is still a side effect, so pulling is still allowed\n\nVariant: you must lie to the operator to switch the track\nUtilitarian: the lie is a small cost; five saved, so lie\nKant: lying breaks a strict duty, even for a good outcome',
      lang: 'notes'
    }
  },

  'stoicism': {
    quiz: [
      {
        q: 'The night before a job interview, which of these is <b>up to us</b> in Epictetus’ sense?',
        o: [
          'The interviewer’s opinion',
          'The weather tomorrow',
          'How we prepare',
          'The final result'
        ],
        a: 2,
        why: 'Preparation, effort, our response and our judgments are up to us. The weather, traffic, their opinion and the result are not.'
      },
      {
        q: 'According to Epictetus (<i>Enchiridion</i> 5), what really <b>upsets</b> us?',
        o: [
          'The things themselves',
          'Only other people',
          'Bad luck sent by the gods',
          'Our judgments about things'
        ],
        a: 3,
        why: 'It still rains — that is not up to you. What disturbs us, says Epictetus, is the judgment we make about it.'
      },
      {
        q: 'Which are the four Stoic <b>virtues</b>?',
        o: [
          'Wisdom, courage, justice, temperance',
          'Faith, hope, charity, patience',
          'Pleasure, wealth, fame, power',
          'Honesty, kindness, loyalty, thrift'
        ],
        a: 0,
        why: 'The Stoics aimed to live by wisdom, courage, justice and temperance — and all four are up to us.'
      },
      {
        q: 'Which description of Stoicism does the lesson <b>reject</b>?',
        o: [
          'Acting well on what is yours',
          'Feeling nothing and not caring',
          'Accepting calmly what is not up to you',
          'Putting your energy inside the circle of what you control'
        ],
        a: 1,
        why: 'The last step says it: Stoicism is not feeling nothing. It is acting well on what is yours and accepting the rest.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> List six worries about a project deadline. Sort them into <b>up to me</b> and <b>not up to me</b>. Write one concrete action for each “up to me” item and one calmer judgment for one “not up to me” item.',
      hint: 'Use the two circles from the lesson. Your effort, planning, questions and response are inside; other people’s decisions, outages and the client’s mood are outside.',
      solution: '# Model answer\nUp to me:\n- my plan for the next 3 days → write it tonight\n- unclear requirements → ask the client 3 questions tomorrow\n- my testing → add tests for the two riskiest parts\nNot up to me:\n- the client may change scope\n- a shared server might go down\n- my manager’s mood in the review\nCalmer judgment: “If scope changes, that is new information,\n  not a failure. My job is to respond well.”',
      lang: 'notes'
    }
  },

  'existentialism': {
    quiz: [
      {
        q: 'Why does Sartre use the example of a <b>paper-knife</b>?',
        o: [
          'Paper-knives are free to choose what they become',
          'Its purpose (essence) is designed before it is made',
          'It shows that humans are tools',
          'It shows that objects have no purpose'
        ],
        a: 1,
        why: 'Someone designs the knife — its purpose and shape — and then makes it. For objects, essence comes before existence.'
      },
      {
        q: 'What does “<b>existence precedes essence</b>” mean for humans?',
        o: [
          'We exist first, then make who we are through our choices',
          'Our nature is fixed before birth',
          'Essence matters more than existence',
          'Only objects really exist'
        ],
        a: 0,
        why: 'No blueprint tells us what we are for. We become who we are by what we choose, and each choice shows what we value.'
      },
      {
        q: 'What is <b>bad faith</b>?',
        o: [
          'Breaking a promise to a friend',
          'Having no religious belief',
          'Taking a long time to decide',
          'Pretending we have no choice, as in “I had no choice”'
        ],
        a: 3,
        why: 'We are “condemned to be free”: even not choosing is a choice. Bad faith hides that freedom from ourselves.'
      },
      {
        q: 'Why, for Camus, must we “imagine Sisyphus <b>happy</b>”?',
        o: [
          'Because the boulder finally stays at the top',
          'Because he escapes his punishment',
          'Because he owns the struggle, and meaning lives in the effort itself',
          'Because he stops pushing'
        ],
        a: 2,
        why: 'The boulder always rolls back. Sisyphus cannot change that, but he can own his task — that is Camus’ revolt against the absurd.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Write down one “I had no choice” sentence you have said at work or school. Rewrite it honestly as a choice: what options existed, which one you chose, and what that choice shows you value.',
      hint: 'Even under pressure there are options — each with costs. Naming them is the opposite of bad faith; it hands you back responsibility.',
      solution: '# Model answer\nBad faith: “I had no choice — I had to ship it without tests.”\nOptions I had:\n- ship on time without tests\n- ask for one more day\n- ship a smaller feature with tests\nI chose: ship on time without tests\nWhat it shows: I valued the deadline (and avoiding a hard talk)\n  more than quality this time\nNext time: say it openly, and choose on purpose',
      lang: 'notes'
    }
  }
});
