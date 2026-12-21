/* Managing People track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'situational-leadership': {
    facts: [
      ['Origin', 'Paul Hersey &amp; Ken Blanchard, late 1960s (“life cycle theory of leadership”); later split into Hersey’s model and Blanchard’s <b>SLII</b>'],
      ['Two dials', '<b>directive</b> behaviour (tell how, when, what) and <b>supportive</b> behaviour (listen, encourage, involve)'],
      ['Four styles', 'S1 <b>Directing</b> · S2 <b>Coaching</b> · S3 <b>Supporting</b> · S4 <b>Delegating</b>'],
      ['Matched to', 'the person’s development level <b>for this task</b>: competence × commitment (D1 enthusiastic beginner → D4 self-reliant achiever)'],
      ['Rule of thumb', 'diagnose per task, not per person — the same expert can be a beginner at a new task']
    ],
    pitfalls: [
      'Labelling a person once (“she’s an S4”) instead of re-diagnosing for each new task.',
      '<b>Over-supervising</b> a capable person — it signals distrust and kills motivation.',
      '<b>Under-supervising</b> a beginner (“sink or swim”) and blaming them when they fail.',
      'Jumping straight from directing to delegating without the coaching and supporting phases.',
      'Choosing a style without telling the person why — agree it together so it doesn’t feel random.'
    ],
    uses: [
      'Onboarding a new hire: start directive on unfamiliar tasks, step back as they gain skill.',
      'A senior engineer whose confidence dipped after a failed launch: low direction, high support.',
      'Handing an expert a new area (e.g. first budget): temporarily more directive, just for that task.',
      'Planning 1:1s: note each person’s main goals and the style each goal currently needs.'
    ],
    interview: [
      { q: 'How do you adapt your management style to different people?', a: 'I diagnose by task: how competent and how committed is this person on <b>this</b> goal? A beginner gets clear direction; someone skilled but unsure gets support; a confident expert gets delegation with check-ins. I tell them which mode we’re in and loosen it as they grow.' },
      { q: 'Give an example of over-managing and how you corrected it.', a: 'Describe a capable report you checked on too closely, the signal you noticed (less initiative, frustration), the conversation where you agreed outcomes and check-in points instead, and the result — more ownership and fewer escalations.' }
    ]
  },

  'feedback-sbi': {
    facts: [
      ['Origin', 'the <b>Situation–Behavior–Impact</b> model from the Center for Creative Leadership (CCL)'],
      ['Situation', 'when and where — specific, recent (“in Tuesday’s client call…”)'],
      ['Behavior', 'what you saw or heard — observable actions, not traits or motives'],
      ['Impact', 'the effect on you, the team, the customer or results'],
      ['Extension', '<b>SBII</b> adds <b>Intent</b>: ask what they were aiming for, then discuss'],
      ['Timing', 'soon after the event; praise in public is fine, correction in private']
    ],
    pitfalls: [
      'Judging character (“you’re careless”) instead of describing behaviour (“the report had three wrong totals”).',
      'The “feedback sandwich” — praise–criticism–praise blurs the message and makes praise feel like a warning.',
      'Saving feedback for the annual review, months after anyone remembers the details.',
      'Guessing motives (“you didn’t care”) — ask about intent instead.',
      'Giving only corrective feedback; reinforcing feedback tells people what to <b>keep</b> doing.'
    ],
    uses: [
      'Praising a specific action so it gets repeated (“when you… it meant…”).',
      'Addressing someone interrupting colleagues in meetings.',
      'Peer feedback in retrospectives and 360 reviews.',
      'Upward feedback to your own manager, kept factual and low-heat.'
    ],
    interview: [
      { q: 'How do you give difficult feedback?', a: 'Privately and promptly, using SBI: the specific situation, the observable behaviour, and its impact. Then I stop and ask for their view and intent, and we agree what changes. I follow up and recognise the improvement when I see it.' },
      { q: 'How do you make feedback a habit on your team?', a: 'Model it — ask for feedback on myself and act on it, give frequent small reinforcing feedback, use the same simple format so it feels routine, and make 1:1s a regular place for it in both directions.' }
    ]
  },

  'one-on-ones': {
    facts: [
      ['Whose meeting', 'the <b>report’s</b> — they own most of the agenda; the manager listens more than talks'],
      ['Cadence', 'commonly weekly or every two weeks, 30 minutes; consistency matters more than length'],
      ['Popularised by', 'Andy Grove, <i>High Output Management</i> (1983): “the most important managerial leverage”'],
      ['Mix of topics', 'blockers, wellbeing, feedback both ways, career growth — not just status'],
      ['Rule of thumb', 'move status updates to a written channel; keep 1:1 time for what can’t be written']
    ],
    pitfalls: [
      'Turning the 1:1 into a status meeting about tasks.',
      'Cancelling or rescheduling often — it tells the person they are the lowest priority.',
      'Manager talks most of the time; aim for the report to speak most.',
      'No notes or follow-up, so the same issues come back unresolved.',
      'Only discussing the urgent; career and growth topics never get time.'
    ],
    uses: [
      'Spotting burnout or disengagement early, before it shows in results.',
      'Giving and asking for feedback in a regular, low-stakes setting.',
      'Career conversations: goals, skills to build, next opportunities.',
      'A shared running doc with agenda, notes and action items.'
    ],
    interview: [
      { q: 'How do you run 1:1s?', a: 'Regular, protected time owned by the report: a shared agenda they add to first, my questions on blockers, wellbeing and growth, feedback both ways, and written action items we review next time. Status goes elsewhere.' },
      { q: 'A report says 1:1s are a waste of time. What do you do?', a: 'Ask what would make them valuable, adjust format or cadence, shift status updates to async, and bring better questions (career, frustrations, what I could do differently). Keep the slot but make it theirs.' }
    ]
  },

  'delegation': {
    facts: [
      ['Levels (common 5-step)', '1 <b>Do as I say</b> · 2 <b>Look into it and report back</b> · 3 <b>Recommend</b>, I decide · 4 <b>Decide</b>, then tell me · 5 <b>Act</b>, no need to report'],
      ['Related models', 'Tannenbaum &amp; Schmidt’s continuum (1958); Jurgen Appelo’s 7 delegation levels (Management 3.0)'],
      ['Delegate the outcome', 'what and why, plus constraints — not every step of how'],
      ['Agree up front', 'the level of authority, the deadline and the check-in points'],
      ['Rule of thumb', 'raise the level as trust and track record grow']
    ],
    pitfalls: [
      'Dumping tasks without context, authority or resources.',
      '<b>Reverse delegation</b>: taking the problem back when the person returns with “what should I do?”.',
      'Snoopervision — delegating, then redoing or checking every detail.',
      'Delegating only boring work, never the stretch assignments that grow people.',
      'Not saying which level applies, so the person either over-asks or over-reaches.'
    ],
    uses: [
      'Freeing your time for work only you can do (strategy, hiring, stakeholders).',
      'Growing a successor by handing over a recurring meeting or decision.',
      'Matching level to experience: level 2–3 for someone new, 4–5 for a proven owner.',
      'Writing a short delegation brief: outcome, deadline, constraints, level, check-ins.'
    ],
    interview: [
      { q: 'How do you decide what to delegate and to whom?', a: 'I keep what only I can do and delegate the rest by matching tasks to people’s skills and growth goals. I set the outcome, constraints and the level of authority explicitly, agree check-ins, and raise the level as they prove it.' },
      { q: 'What do you do when delegated work comes back wrong?', a: 'Treat it as a shared miss: check whether my brief and level were clear, review it with them using specific feedback, let them fix it rather than taking it back, and adjust the check-ins next time.' }
    ]
  },

  'motivation-herzberg': {
    facts: [
      ['Origin', 'Frederick Herzberg, <i>The Motivation to Work</i> (1959) — the <b>two-factor</b> or motivation–hygiene theory'],
      ['Hygiene factors', 'pay, policies, supervision, working conditions, job security, relationships — remove <b>dissatisfaction</b>'],
      ['Motivators', 'achievement, recognition, the work itself, responsibility, advancement, growth — create <b>satisfaction</b>'],
      ['Key idea', 'they are two separate scales: fixing hygiene gets you to “not unhappy”, not to “motivated”'],
      ['Related', 'Daniel Pink’s <i>Drive</i> (2009): autonomy, mastery, purpose']
    ],
    pitfalls: [
      'Trying to motivate with pay alone — a raise fixes unfairness but fades quickly as a motivator.',
      'Ignoring hygiene problems (unfair pay, bad tools) and pushing “purpose” talks instead.',
      'Assuming everyone is motivated by the same things — ask each person.',
      'Generic recognition (“great job, all”) instead of specific, timely recognition.',
      'Removing responsibility and autonomy “to help”, which removes the motivators too.'
    ],
    uses: [
      'Stay interviews: ask what keeps people and what might make them leave.',
      'Fix hygiene first (fair pay, working tools, clear policies), then build motivators.',
      'Give ownership of a meaningful problem and visible credit for solving it.',
      'Career growth plans with stretch assignments and learning time.'
    ],
    interview: [
      { q: 'How do you motivate a team?', a: 'First remove dissatisfiers — fair pay, decent tools, clear processes. Then build real motivators: meaningful work, ownership, growth and specific recognition. I ask each person what motivates them because it differs.' },
      { q: 'A strong performer is disengaged. What do you do?', a: 'Talk 1:1 to find the cause: is it a hygiene issue (pay, workload, conflict) or missing motivators (boredom, no growth, no recognition)? Fix what I can on hygiene, and find a stretch goal or new responsibility that matches what they want.' }
    ]
  },

  'handling-conflict': {
    facts: [
      ['Origin', 'Kenneth Thomas &amp; Ralph Kilmann, the <b>Thomas–Kilmann Conflict Mode Instrument</b> (TKI, 1974)'],
      ['Two axes', '<b>assertiveness</b> (my concerns) × <b>cooperativeness</b> (their concerns)'],
      ['Five modes', '<b>Competing</b> · <b>Collaborating</b> · <b>Compromising</b> · <b>Avoiding</b> · <b>Accommodating</b>'],
      ['Interests vs positions', 'from Fisher &amp; Ury, <i>Getting to Yes</i> (1981): a position is what someone demands; an interest is <b>why</b>'],
      ['Rule of thumb', 'no mode is always right — collaborate when it matters to both and time allows']
    ],
    pitfalls: [
      'Avoiding every conflict until it explodes or people quietly leave.',
      'Always competing — winning the argument but losing trust.',
      'Splitting the difference too early, before understanding interests (a compromise nobody likes).',
      'Taking sides based on who is more senior or louder.',
      'Treating a conflict as a personality clash when the root is unclear roles or goals.'
    ],
    uses: [
      'Two engineers disagree on an approach: surface the interests (speed vs maintainability) and find an option meeting both.',
      'Competing for an urgent safety or legal issue where there’s no time to debate.',
      'Accommodating on low-stakes issues to build goodwill.',
      'Mediating between teams fighting over priorities by going back to shared goals.'
    ],
    interview: [
      { q: 'Tell me about a conflict between two team members you resolved.', a: 'Use STAR: I met each person 1:1 to understand their interests, then together reframed positions into shared goals, generated options, agreed a decision rule and owners, and followed up. Mention the outcome and the relationship afterwards.' },
      { q: 'Which conflict style do you use?', a: 'It depends: collaborate when the issue matters and there’s time, compete in an urgent or safety situation, accommodate on low-stakes items, compromise when a quick fair split is fine, and avoid only to let tempers cool — never permanently.' }
    ]
  },

  'goals-okrs': {
    facts: [
      ['SMART', 'George T. Doran, <i>Management Review</i> (1981): Specific, Measurable, Assignable/Achievable, Realistic/Relevant, Time-related'],
      ['OKRs', 'Andy Grove at Intel (1970s), from Drucker’s Management by Objectives; spread to Google by John Doerr (1999), <i>Measure What Matters</i>'],
      ['Shape', '1 qualitative <b>Objective</b> + about 3 (2–5) measurable <b>Key Results</b>, usually quarterly'],
      ['Scoring', '0.0–1.0 per KR; on <b>stretch</b> (aspirational) OKRs about <b>0.6–0.7</b> is a good result; committed OKRs should hit 1.0'],
      ['Alignment', 'team OKRs ladder up to company ones; a healthy share is set bottom-up by teams'],
      ['Rule of thumb', 'key results are outcomes (“reply in 2h”), not activities (“hire 2 agents”)']
    ],
    pitfalls: [
      'Key results that are task lists instead of measurable outcomes.',
      'Too many OKRs — five objectives with five KRs each means no focus.',
      'Tying OKR scores directly to bonuses, which pushes people to set safe goals.',
      'Set-and-forget: no weekly check-ins, so the quarter-end score is a surprise.',
      'Cascading top-down only — teams don’t own goals they had no say in.'
    ],
    uses: [
      'Quarterly planning: agree 1–3 team objectives that ladder to company priorities.',
      'Turning a vague ask from leadership (“improve quality”) into a SMART target.',
      'Weekly check-ins: confidence per KR, blockers, tactic changes.',
      'Personal development goals for a report, written SMART-style.'
    ],
    interview: [
      { q: 'How do you set goals for your team?', a: 'Start from company priorities, then draft OKRs with the team: an inspiring objective and 2–4 measurable key results with baselines and targets. We check confidence weekly, change tactics when a KR is at risk, and score honestly at quarter end.' },
      { q: 'Your team scored 1.0 on every OKR. Good news?', a: 'Not necessarily — for stretch OKRs that usually means the goals were too safe. I’d celebrate the delivery, then set more ambitious targets next quarter and make clear that ~0.7 on a stretch is success, not failure.' },
      { q: 'What makes a good key result?', a: 'It’s a measurable outcome with a baseline, a target and a date, under the team’s influence — e.g. “first reply time from 8h to 2h”, not “launch a new tool”.' }
    ]
  },

  'difficult-conversations': {
    facts: [
      ['Origin', 'Douglas Stone, Bruce Patton &amp; Sheila Heen (Harvard Negotiation Project), <i>Difficult Conversations</i> (1999)'],
      ['Three conversations', '<b>What happened?</b> (facts, intentions, blame) · <b>Feelings</b> · <b>Identity</b> (what this says about me)'],
      ['Key shifts', 'from certainty to curiosity; from “your intentions were bad” to “here was the impact”; from blame to <b>contribution</b>'],
      ['Open with', 'a neutral, specific “third story” — how an observer would describe it'],
      ['Related', '<i>Crucial Conversations</i> (Patterson et al., 2002): make it safe, share facts first, then your story']
    ],
    pitfalls: [
      'Opening with a label (“you’re unreliable”) instead of specific facts.',
      'Delaying the talk until the problem is bigger and you are angrier.',
      'Arriving with the verdict already decided — no room to learn their side.',
      'Treating acknowledgment as agreement and skipping it.',
      'Ending without written next steps, owners and a review date.'
    ],
    uses: [
      'Underperformance: missed deadlines, quality drops.',
      'Behaviour issues: interrupting, lateness, disrespect to colleagues.',
      'Delivering bad news: no promotion, a role change, a rejected proposal.',
      'Repairing trust after a mistake you made as the manager.'
    ],
    interview: [
      { q: 'How do you handle an underperformance conversation?', a: 'Prepare facts and intent, meet privately and early, open with specific observations, then ask for their view and really listen. Acknowledge feelings, explore what each of us contributed, agree clear expectations, support and a review date — and document it.' },
      { q: 'The employee gets upset or defensive. What do you do?', a: 'Slow down, acknowledge the emotion (“I can see this is frustrating”), restate my intent to help, and ask questions rather than repeat the point. If needed, pause and continue later — but don’t drop the issue.' }
    ]
  },

  'coaching-grow': {
    facts: [
      ['Origin', 'Graham Alexander, Alan Fine and Sir John Whitmore (1980s); popularised in Whitmore’s <i>Coaching for Performance</i> (1992)'],
      ['Stages', '<b>Goal</b> → <b>Reality</b> → <b>Options</b> → <b>Will</b> (or Way forward)'],
      ['Core skill', 'open questions (what, how, what else) and listening; avoid leading “why didn’t you…” questions'],
      ['Commitment check', '“How sure are you, 1–10?” — below about 7, adjust the plan'],
      ['Tell ↔ ask', 'a spectrum from directive (instruct, advise) to non-directive (ask, reflect back)'],
      ['Related', 'Michael Bungay Stanier, <i>The Coaching Habit</i> (2016): “And what else?”']
    ],
    pitfalls: [
      'Asking questions while already holding the “right” answer — leading questions feel like a quiz.',
      'Jumping to Options before understanding Reality.',
      'Filling silences — let the person think after “what else?”.',
      'Ending without a specific, dated commitment.',
      'Coaching when telling is needed: urgent, safety-critical, or the person is brand new.'
    ],
    uses: [
      'A report asks “what should I do?” about a problem they can solve.',
      'Career and development conversations in 1:1s.',
      'Helping someone prepare for a hard meeting or presentation.',
      'Debriefing after a project or mistake to draw out the lessons.'
    ],
    interview: [
      { q: 'What is the difference between coaching and mentoring?', a: 'Mentoring shares the mentor’s experience and advice; coaching draws the answer out of the person with questions. Good managers switch between them — and to plain telling when it’s urgent.' },
      { q: 'Walk me through a coaching conversation.', a: 'Agree the goal for the session, explore the current reality and what they’ve tried, ask them to generate options (“what else?”), then help them choose one, set a date and rate their confidence. Follow up at the next 1:1.' },
      { q: 'When would you not coach?', a: 'In a crisis, for safety or compliance issues, or when someone is brand new and lacks the knowledge — then I tell clearly, and coach once the pressure is off.' }
    ]
  }
};
