/* Human Philosophy track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'utilitarianism': {
    quiz: [
      {
        q: 'In the Riverton example, why does the fireworks festival score <b>7,600</b> and not 10,000?',
        o: [
          'Mill counts fireworks as a lower pleasure',
          'Bentham counts only half of a short pleasure',
          'The council rounded the number down',
          'The noise pain of 800 neighbours (800 × 3 × 1 = 2,400) is subtracted'
        ],
        a: 3,
        why: 'Pleasure counts plus and pain counts minus. 5,000 × 2 × 1 = 10,000 for visitors, minus 2,400 for neighbours, gives a net 7,600.'
      },
      {
        q: 'What does “<b>everybody to count for one, nobody for more than one</b>” require?',
        o: [
          'Each person’s happiness gets the same weight — your own and your friends’ included',
          'Each person gets exactly one vote in an election',
          'Only the majority’s happiness counts',
          'Family members count double'
        ],
        a: 0,
        why: 'Utilitarianism is impartial: a stranger, your friend and the councillor all count as 1. It is about welfare, not voting.'
      },
      {
        q: 'How did <b>Mill</b> change Bentham’s view?',
        o: [
          'He dropped happiness as the goal of ethics',
          'He added quality: higher pleasures of the mind count for more than lower ones',
          'He said only duty matters, never results',
          'He counted only how many people are affected, ignoring intensity'
        ],
        a: 1,
        why: 'Bentham measured quantity. Mill added quality: “better Socrates dissatisfied than a fool satisfied”, as judged by people who know both.'
      },
      {
        q: 'Kai promised to help a friend move, but a charity drive would do a little more good. What would a <b>rule</b> utilitarian most likely say?',
        o: [
          'Break it: count only the results of this one act',
          'It depends only on what Kai feels like doing',
          'Keep it: the rule “keep promises” does most good when generally followed',
          'Promises do not matter to any utilitarian'
        ],
        a: 2,
        why: 'Act utilitarians judge each act alone; rule utilitarians ask which rule does most good if everyone follows it. Reliable promises keep trust alive.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Riverton adds Option D, a free bus line: <b>1,200</b> commuters gain intensity 2 for 4 years, and <b>100</b> shop owners on the route lose intensity 1 for 4 years. Compute D’s net units with the lesson’s formula, rank all four options, and name one thing the calculation leaves out.',
      hint: 'Units = people × intensity × years; pains are subtracted. The other totals were A 6,000, B 9,000 and C 7,600. Think about Bentham’s other measures (certainty, nearness…) and about fairness.',
      solution: '# Model answer\nD gains: 1,200 × 2 × 4 = 9,600\nD pains: 100 × 1 × 4 = 400\nD net: 9,600 − 400 = 9,200\n\nRanking: D 9,200 > B 9,000 > C 7,600 > A 6,000\n\nLeft out:\n- certainty: will commuters really use the bus?\n- fairness: the shop owners carry all the cost\n- rights or promises the council made earlier\nD and B are close: a small error in the estimates could flip them',
      lang: 'notes'
    }
  },

  'kant-duty': {
    quiz: [
      {
        q: 'The shopkeeper gives correct change because it is <b>good for business</b>. What would Kant say?',
        o: [
          'He acts in line with duty but not from duty, so the act lacks moral worth',
          'He acts from duty, so the act has full moral worth',
          'He acts wrongly, because making a profit is evil',
          'Only the customer’s intention matters'
        ],
        a: 0,
        why: 'The act is right, but the reason is profit. For Kant, moral worth comes only from doing the right thing because it is right.'
      },
      {
        q: 'Which of these is a <b>categorical</b> imperative?',
        o: [
          '“If you want to pass, study.”',
          '“If you want good coffee, grind fresh beans.”',
          '“Do not lie.”',
          '“If you want to be liked, be polite.”'
        ],
        a: 2,
        why: 'A hypothetical imperative has an “if”: it binds you only while you want the goal. A categorical one binds everyone, whatever they want.'
      },
      {
        q: 'Why does the <b>false-promise</b> maxim fail the universal-law test?',
        o: [
          'It would make people unhappy overall',
          'Banks have rules against it',
          'Kant disliked borrowing money',
          'If everyone made false promises, no one would believe a promise, so the maxim defeats itself'
        ],
        a: 3,
        why: 'Trust fell to 0% when everyone adopted the maxim. A false promise only works if most promises are kept — the universal version contradicts itself. That is a test of logic, not of total happiness.'
      },
      {
        q: 'Which act treats someone <b>merely</b> as a means?',
        o: [
          'Paying a taxi driver the fare he agreed to',
          'Paying a taxi driver with a fake banknote',
          'Asking a colleague for help and thanking them',
          'Hiring a plumber at a fair, agreed price'
        ],
        a: 1,
        why: 'Using people is fine when they agree and are respected as ends. Tricking the driver uses him for a ride he never agreed to give.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Test this maxim with both of Kant’s formulas: “When a deadline is tight, I will tell the client a feature is <b>finished</b> when it is not.” Write the universal version, say whether it defeats itself, and check the humanity formula.',
      hint: 'Imagine every supplier doing this. What happens to the word “finished”? Then ask: does the client agree to be misled? Are they being treated as someone who makes their own decisions?',
      solution: '# Model answer\nMaxim: when a deadline is tight, report unfinished work as finished\nUniversal version: every supplier says “finished” when it is not\n→ “finished” would carry no meaning; no client would believe it\n→ the lie only works because most reports are honest\n→ self-defeating: fails Formula 1\n\nHumanity: the client plans and spends money on false information\n→ they are used merely as a means to avoid my awkward moment\n→ fails Formula 2\n\nKantian alternative: tell the truth and offer options\n  (smaller scope now, the rest next week)',
      lang: 'notes'
    }
  },

  'free-will': {
    quiz: [
      {
        q: 'What is <b>determinism</b>?',
        o: [
          'Everything happens at random',
          'Every event follows from earlier causes plus the laws of nature',
          'People always get what they want',
          'The future cannot be predicted, even in principle'
        ],
        a: 1,
        why: 'Determinism says the past and the laws fix what happens next. Laplace’s imagined intellect could therefore predict everything.'
      },
      {
        q: 'Which position says free will and determinism can <b>both</b> be true?',
        o: [
          'Hard determinism',
          'Libertarianism',
          'Fatalism',
          'Compatibilism'
        ],
        a: 3,
        why: 'Compatibilists (Hobbes, Hume) say yes and yes. Hard determinists deny free will; libertarians deny determinism.'
      },
      {
        q: 'For a <b>compatibilist</b>, which of these is <b>not</b> a free act?',
        o: [
          'Drinking tea because you want tea',
          'Choosing tea after thinking it over',
          'Drinking coffee because someone threatens you',
          'Changing your order because you changed your mind'
        ],
        a: 2,
        why: 'Free means acting on your own wants without force. A threat makes you act against your will, so it is not free — even if determinism is true either way.'
      },
      {
        q: 'What does <b>Frankfurt’s</b> hidden-device case aim to show?',
        o: [
          'You can be responsible even if you could not have done otherwise',
          'Devices can control every human choice',
          'Determinism is false',
          'Nobody is ever really responsible'
        ],
        a: 0,
        why: 'The device would have forced tea, but it never acted: Mia chose tea on her own. She could not have done otherwise, yet she is still responsible.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> A teammate missed an important deadline. Write how a <b>hard determinist</b>, a <b>libertarian</b> and a <b>compatibilist</b> would each judge whether blame is fair — and what the compatibilist would want to find out first.',
      hint: 'The hard determinist doubts blame in the deep sense but may still want to change causes. The libertarian says the person could have chosen otherwise. The compatibilist asks: did they act on their own will, or were they forced?',
      solution: '# Model answer\nHard determinist: the miss had causes (workload, sleep, habits);\n  deep blame is unfair, but we can change the causes\nLibertarian: they could have chosen otherwise,\n  so they are responsible for that choice\nCompatibilist: blame is fair if they acted on their own will\n  without force or deception\n\nThe compatibilist first asks:\n- were they overloaded or blocked by others? (constraint)\n- did they know the deadline? (knowledge)\n- did they choose to put it off? (their own will)',
      lang: 'notes'
    }
  },

  'social-contract': {
    quiz: [
      {
        q: 'In the farmers’ game with <b>no state</b>, why do both farmers raid?',
        o: [
          'They hate each other',
          'Raiding gives the highest total for the valley',
          'Raiding pays more whatever the other farmer does, so each picks it',
          'A sovereign orders them to raid'
        ],
        a: 2,
        why: 'If Ben shares, raiding gives Ana 5 instead of 3; if Ben raids, it gives 1 instead of 0. Both reason the same way and end with 2 in total instead of 6.'
      },
      {
        q: 'What does the sovereign’s <b>fine of 3</b> change?',
        o: [
          'Both farmers lose everything',
          'Raiding a sharer now pays 2, less than sharing’s 3, so sharing becomes the best choice',
          'It makes raiding pay even more',
          'Nothing: the payoffs stay the same'
        ],
        a: 1,
        why: '5 − 3 = 2 < 3. Once raiding is punished, each farmer’s best move is to share, and the valley gets 6.'
      },
      {
        q: 'How does <b>Locke</b> differ from Hobbes?',
        o: [
          'Rights to life, liberty and property exist before the state, and people may resist a government that breaks that trust',
          'Locke wanted a sovereign with unlimited power',
          'Locke thought the state of nature was a war of all against all',
          'Locke rejected the idea of consent'
        ],
        a: 0,
        why: 'For Locke, government holds power on trust and by consent, to protect rights people already have.'
      },
      {
        q: 'Behind Rawls’ veil, why choose society <b>B (7 / 6 / 5)</b> over <b>A (10 / 6 / 2)</b>?',
        o: [
          'B has the higher average',
          'A has the highest top position',
          'B has more people in it',
          'Both average 6, but B’s worst-off position is better (5 instead of 2)'
        ],
        a: 3,
        why: 'Not knowing which place you will get, Rawls argued you would protect the worst-off position (maximin). Here the averages are equal, so the worst-off decides.'
      }
    ],
    tryit: {
      task: '<b>Try it.</b> Your team is writing a “contract” for code reviews. Use the veil of ignorance: you do not know if you will be the <b>new junior author</b>, the <b>busy senior reviewer</b> or the <b>on-call engineer</b> who fixes problems at night. Propose four rules and say which role each one protects.',
      hint: 'For each role, ask: what is the worst thing that can happen to me in that role? Then write rules that make that worst case better, even if they cost the other roles a little.',
      solution: '# Model answer\n1. Reviews within one working day\n   → protects the junior author from being blocked\n2. Pull requests under ~400 lines, with a clear description\n   → protects the busy reviewer\n3. Any change to alerts or deploys needs a rollback note\n   → protects the on-call engineer at night\n4. Comments explain “why” and are about the code, not the person\n   → protects the junior author, the most exposed role\nTest: I would accept all four without knowing my role',
      lang: 'notes'
    }
  }
});
