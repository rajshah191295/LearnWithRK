/* Managing People — "Check yourself" quizzes and "What would you do?" tasks for the Foundations (core) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'situational-leadership': {
    quiz: [
      { q: 'Which two “dials” does Situational Leadership combine into four styles?',
        o: ['Pay and recognition', 'Directive behaviour and supportive behaviour', 'Speed and quality', 'Authority and responsibility'], a: 1,
        why: 'Directive = telling what, how and when. Supportive = listening, encouraging, involving. High/low on each gives Directing, Coaching, Supporting and Delegating.' },
      { q: 'Month 3: Maya’s skills are growing but her confidence has dropped. Which style fits?',
        o: ['Delegating: leave her alone to build confidence', 'Directing: tell her exactly what to do, no discussion', 'Supporting: stop explaining and only listen', 'Coaching: keep direction high and add lots of support'], a: 3,
        why: 'A “disillusioned learner” (D2) still needs direction on the task, plus encouragement. That is high directive, high supportive: Coaching.' },
      { q: 'Maya is a confident, skilled analyst. She is asked to pitch to a client for the first time. What should Leo do?',
        o: ['Go back to Directing for the pitch: plan it step by step', 'Keep Delegating, because she is an expert', 'Skip the pitch: assign it to someone else', 'Use Supporting, since she was skilled last month'], a: 0,
        why: 'Development level is per task, not per person. On a brand-new task she is a beginner again (D1), so Directing fits, just for the pitch.' },
      { q: 'A manager uses Directing with a senior expert on work they have done for years. How is it likely to feel?',
        o: ['Supportive', 'Abandoning', 'Micromanaging', 'Coaching'], a: 2,
        why: 'Too much direction for a capable person signals distrust: it feels like micromanaging. The opposite mismatch, delegating to a novice, feels like abandoning.' }
    ],
    tryit: {
      task: '<b>Diagnose your team.</b> Pick three people (real or imagined) and one important task for each. For each pair, write their competence and commitment on that task, their development level (D1–D4), the style you will use (S1–S4) and one sentence you would say to open the conversation.',
      hint: 'Competence: can they do this task now? Commitment: confidence and motivation for it. D1 = low skill, high enthusiasm; D2 = some skill, low commitment; D3 = good skill, wobbly confidence; D4 = high on both.',
      solution: [
        'Aiko · first budget plan',
        '  competence low · commitment high → D1 → S1 Directing',
        '  “Let’s build the first one together, step by step.”',
        'Ben · on-call runbooks (3 months in)',
        '  competence some · commitment low → D2 → S2 Coaching',
        '  “It’s normal to find this hard. Let’s work through the next one.”',
        'Chie · code reviews (senior)',
        '  competence high · commitment high → D4 → S4 Delegating',
        '  “The review rota is yours. Tell me if you need anything.”',
        'Tell each person which mode you are in, and review it',
        '  when the task or their confidence changes.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'feedback-sbi': {
    quiz: [
      { q: 'Why does “You’re unprofessional” usually make people defensive?',
        o: ['It is said in private', 'It is too short', 'It is a judgement with no facts and nothing specific to fix', 'It mentions the client'], a: 2,
        why: 'A label attacks the person. Without a situation and an observable behaviour, the listener cannot check it or change anything, so they defend themselves.' },
      { q: 'In SBI, which of these is a <b>Behavior</b>?',
        o: ['“You interrupted the client three times.”', '“You don’t care about clients.”', '“In Tuesday’s client call…”', '“They stopped sharing details.”'], a: 0,
        why: 'Behavior is what you actually saw or heard. “Don’t care” is a guess about motives; “Tuesday’s call” is the Situation; “stopped sharing” is the Impact.' },
      { q: 'Leo has given SBI feedback. What does he do next, according to the lesson?',
        o: ['Repeat the feedback in writing to HR', 'End the meeting so Maya can think', 'Give a rating for the behaviour', 'Ask “How did it look from your side?” and agree next steps together'], a: 3,
        why: 'SBI opens a two-way talk. Asking for their view surfaces missing context (Maya feared running out of time), and agreeing next steps ends in a plan, not a verdict.' },
      { q: 'Which timing and place rule did the lesson give?',
        o: ['Save feedback for the yearly review', 'Give it soon; criticism in private; praise the way the person prefers', 'Always give praise in public', 'Give criticism in the team meeting so everyone learns'], a: 1,
        why: 'Fresh feedback is easier to connect to the behaviour. Criticism in public humiliates; praise style depends on the person.' }
    ],
    tryit: {
      task: '<b>Rewrite it.</b> Turn these two vague comments into SBI, then add one question to make each a two-way talk: (1) “Your documentation is sloppy.” (2) “Nice work on the launch.”',
      hint: 'Situation = a specific time and place. Behavior = what someone could have filmed. Impact = the effect on users, the team or the work. Then ask for their view.',
      solution: [
        '1. Criticism (in private, soon)',
        '  S: “In the API guide you shared on Monday,”',
        '  B: “three endpoints had no request examples,”',
        '  I: “so the partner team opened 5 tickets asking how to call them.”',
        '  Ask: “What got in the way? How can we make examples easy?”',
        '2. Praise (as they prefer)',
        '  S: “During Thursday’s launch,”',
        '  B: “you posted status updates every 15 minutes,”',
        '  I: “so support answered customers without escalating to us.”',
        '  Ask: “Want to turn that into the launch checklist?”'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'one-on-ones': {
    quiz: [
      { q: 'In the “trap” version of Leo and Sam’s 1:1, what went wrong?',
        o: ['It was cancelled too often', 'It was too long', 'Sam brought too many topics', 'It became a status update with Leo doing most of the talking'], a: 3,
        why: 'Status took about 26 of the 30 minutes and Leo talked about 80% of the time. Status belongs in the tracker; the 1:1 is for the person.' },
      { q: 'Whose agenda is a 1:1, and who adds topics last?',
        o: ['The manager’s; the report adds last', 'The report’s; the manager adds theirs last', 'HR’s; both add topics in the meeting', 'Nobody needs an agenda'], a: 1,
        why: 'It is their meeting. The report adds topics beforehand; the manager adds theirs last so they don’t crowd out what matters to the report.' },
      { q: 'Which question best invites <b>feedback both ways</b>?',
        o: ['“So, what’s the status?”', '“Any blockers?”', '“What could I do better for you?”', '“Did you finish the ticket?”'], a: 2,
        why: 'Asking how you can do better puts the manager’s own work on the agenda and builds trust. The others are about tasks.' },
      { q: 'How does the next 1:1 build trust, according to the lesson?',
        o: ['It opens with last week’s actions, checked off', 'It starts with a new status report', 'It moves to a new time slot each week', 'It skips the notes to save time'], a: 0,
        why: 'Shared notes with an owner and a date per action, reviewed at the start of the next 1:1, show that what was agreed actually happens.' }
    ],
    tryit: {
      task: '<b>Design a 1:1.</b> Write a reusable 30-minute 1:1 template for one of your reports: cadence, who adds topics and when, a balanced list of topic prompts (wins, blockers, growth, wellbeing, feedback both ways) and how actions are recorded and followed up.',
      hint: 'Keep status out (it lives in the tracker). Give each topic one open question. Decide where the shared notes live and that the next 1:1 opens with them.',
      solution: [
        '1:1 · Sam + Leo · every Thursday 14:00 · 30 min',
        'Before: Sam adds topics in the shared doc; Leo adds his last',
        'Prompts (pick what matters this week):',
        '  Wins: “What went well since last time?”',
        '  Blockers: “What is slowing you down that I can remove?”',
        '  Growth: “What do you want to learn this quarter?”',
        '  Wellbeing: “How are you, really?”',
        '  Feedback: “What could I do better for you?”',
        'Actions: ☐ owner · action · date, in the same doc',
        'Next 1:1 opens with last week’s actions: done or not?',
        'Rule: move it rather than cancel it'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'delegation': {
    quiz: [
      { q: 'At delegation level 3, <b>Recommend</b>, who makes the final decision?',
        o: ['The manager, after hearing the recommendation', 'The person, who then informs the manager', 'Nobody until a meeting votes', 'The person, without telling anyone'], a: 0,
        why: 'Level 3: “Which would you pick? I’ll decide.” At level 4 (Decide and inform) the person decides and then tells the manager.' },
      { q: 'Which two factors does the lesson use to choose the delegation level?',
        o: ['Seniority and salary', 'Deadline and budget', 'Skill on this task and the risk if it goes wrong', 'Team size and location'], a: 2,
        why: 'Low skill or high risk → a lower level. High skill and low risk → a higher level.' },
      { q: 'Maya is skilled at vendor choices, but this one is a big new contract. Which level did Leo choose?',
        o: ['Level 5: full ownership', 'Level 3: recommend, and Leo decides', 'Level 1: do as told', 'Level 4: decide and inform'], a: 1,
        why: 'High skill but high risk. Leo keeps the final call this time while still using Maya’s expertise.' },
      { q: 'What usually happens to check-ins as the level rises and trust grows?',
        o: ['They stay daily so nothing slips', 'They stop completely at level 2', 'They become surprise inspections', 'They scale down: daily → weekly → monthly'], a: 3,
        why: 'Less frequent check-ins are part of handing over autonomy. At level 1 Leo checked in daily; at level 5 monthly.' }
    ],
    tryit: {
      task: '<b>Pick the levels.</b> For four tasks on your team, write who would do it, their skill on it, the risk, the delegation level (1–5), the exact sentence you would say to hand it over, and how often you would check in.',
      hint: 'Say the level out loud so both of you know who decides. High risk lowers the level even for skilled people; low risk and high skill raise it.',
      solution: [
        'Weekly report · Ken · skill high · risk low',
        '  Level 5: “The weekly report is yours now.” · check-in monthly',
        'Choose a CI tool · Mia · skill high · risk medium',
        '  Level 4: “Your call; tell me what you chose.” · weekly',
        'New cloud contract · Mia · skill high · risk high',
        '  Level 3: “Compare and recommend; I’ll decide.” · twice a week',
        'First incident review · Joe · skill low · risk medium',
        '  Level 2: “Gather the timeline and report back.” · every other day',
        'Avoid: dumping (no context) and micromanaging (no need)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'motivation-herzberg': {
    quiz: [
      { q: 'What is Herzberg’s main idea?',
        o: ['Pay is the strongest motivator', 'Satisfaction and dissatisfaction sit on two separate scales', 'Motivation is fixed at birth', 'People are motivated only by fear'], a: 1,
        why: 'Hygiene factors drive dissatisfaction; motivators drive engagement. Removing dissatisfaction does not by itself create motivation.' },
      { q: 'Which of these is a <b>hygiene factor</b>?',
        o: ['Working conditions', 'Achievement', 'Growth', 'Responsibility'], a: 0,
        why: 'Pay, policies, working conditions, supervision and job security are hygiene factors. The others are motivators.' },
      { q: 'Pay is already fair and Maya gets another raise. What did the lesson show?',
        o: ['Motivation rises and stays high', 'Dissatisfaction rises', 'She asks for a new role', 'A short blip in motivation, then it falls back'], a: 3,
        why: 'Once a hygiene factor is fine, improving it more gives only a brief lift. Lasting engagement comes from motivators like meaningful work and growth.' },
      { q: 'Maya is engaged by her work, then her pay starts to feel unfair. What happens?',
        o: ['Nothing: motivators cancel it out', 'She becomes more motivated', 'Dissatisfaction comes back, and motivators cannot cancel it', 'Her growth factor drops to zero'], a: 2,
        why: 'The two scales are separate. You need to fix hygiene to stop dissatisfaction and build motivators for engagement.' }
    ],
    tryit: {
      task: '<b>Two lists.</b> For your team (or a team you know), list the hygiene factors that are causing complaints now and the motivators that are present or missing. Then choose one action for each list for the next month.',
      hint: 'Hygiene: pay, policies, conditions, supervision, security. Motivators: achievement, recognition, meaningful work, growth, responsibility. One fix does not replace the other.',
      solution: [
        'Hygiene (stop dissatisfaction)',
        '  ✗ laptops are slow (conditions)',
        '  ✗ on-call pay unclear (pay & policy)',
        '  ✓ job security, supervision OK',
        'Motivators (build engagement)',
        '  ✓ meaningful work: users love the product',
        '  ✗ little recognition, no growth plan',
        'Actions this month',
        '  Hygiene: publish the on-call pay rule; order new laptops',
        '  Motivators: one specific thank-you a week; growth goal in each 1:1'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'handling-conflict': {
    quiz: [
      { q: 'Which two axes define the Thomas–Kilmann conflict modes?',
        o: ['Speed and cost', 'Power and status', 'Assertiveness and cooperativeness', 'Logic and emotion'], a: 2,
        why: 'Assertiveness = pursuing my own concerns; cooperativeness = meeting the other person’s. The five styles sit on that grid.' },
      { q: 'Maya says “Ship Friday!” and Sam says “Not yet!”. What are these?',
        o: ['Interests', 'Options', 'Hygiene factors', 'Positions'], a: 3,
        why: 'They are positions: what each person demands. Behind them are interests: Maya needs client trust, Sam needs a safe launch.' },
      { q: 'What is Leo’s first move as mediator?',
        o: ['Separate the people from the problem: “It’s us versus the problem.”', 'Pick the more senior person’s position', 'Tell them to sort it out alone', 'Split the difference straight away'], a: 0,
        why: 'Turning both people to face the shared problem lowers the personal clash. Then he asks for interests and builds options.' },
      { q: 'A safety issue needs a decision in the next five minutes. Which style fits best?',
        o: ['Avoiding', 'Competing', 'Collaborating', 'Accommodating'], a: 1,
        why: 'Competing fits emergencies and safety calls. Collaborating is best when the issue is important and there is time to talk.' }
    ],
    tryit: {
      task: '<b>Mediate it.</b> Two team members clash: the designer wants two more weeks to polish a feature; the product lead wants it out this Friday for a trade show. Write what you would say at each step: separate people from the problem, ask for interests, list at least three options, and the agreement.',
      hint: 'Write each person’s position, then ask “What matters most to you here?” to find the interest behind it. Look for options that meet both interests, not a winner and a loser.',
      solution: [
        'Positions: “Two more weeks!” / “Out on Friday!”',
        '1. “Let’s look at this together: it’s us versus the deadline.”',
        '2. Interests',
        '  Designer: no confusing screens in front of users',
        '  Product lead: something real to demo at the show',
        '3. Options',
        '  a. Demo build on Friday, public release in two weeks',
        '  b. Ship Friday with the polished core flow only',
        '  c. Ship to trade-show visitors as a beta',
        '4. Agreement: (a) — demo on Friday, polish, release on the 14th',
        'Style used: collaborating (important, and there was time)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
