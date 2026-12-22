/* Decision Making track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pre-mortem': {
    quiz: [
      {
        q: 'What is the key instruction at the start of a pre-mortem?',
        o: [
          '“List everything that could possibly go wrong.”',
          '“Imagine it is months later and the project failed. Why did it fail?”',
          '“Vote on whether we should go ahead.”',
          '“Find out who would be to blame if it failed.”'
        ],
        a: 1,
        why: 'Treating failure as certain (prospective hindsight) helps people find more and more specific reasons than asking “could it fail?”.'
      },
      {
        q: 'Why does everyone write their reasons <b>alone</b> before sharing?',
        o: [
          'It is faster than talking',
          'So the first or most senior voice does not shape everyone else’s list',
          'So nobody has to speak in the meeting',
          'So the leader can grade the answers'
        ],
        a: 1,
        why: 'Writing alone first collects independent views. Once someone speaks, others tend to anchor on it or hold back.'
      },
      {
        q: 'Risk X has likelihood 2 and impact 5. Risk Y has likelihood 4 and impact 3. Which ranks higher by L × I?',
        o: ['X (10)', 'Y (12)', 'They are equal', 'You cannot compare them'],
        a: 1,
        why: 'X = 2 × 5 = 10, Y = 4 × 3 = 12. Still, use judgement: a rare but disastrous risk may need a plan even with a lower score.'
      },
      {
        q: 'What is the main job of a red team?',
        o: [
          'To approve the plan',
          'To find who made mistakes',
          'To attack the plan from the outside so its weak points show before launch',
          'To replace the project team'
        ],
        a: 2,
        why: 'A red team attacks the plan, never the people. The plan owner answers or changes the plan; the red team does not hold a veto.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team will move its office to a new city in 3 months. Everyone is excited. Run a quick pre-mortem in writing: state the prompt, list 5 reasons it failed, score two of them (likelihood × impact, 1–5) and give the top one an action and an owner.',
      hint: 'Start with “It is 3 months after the move and it went badly. Why?” Think about people, cost, timing, tools, customers.',
      solution: '# Model answer\nPrompt: “It is 3 months after the move. It went badly. Why?”\n\n# Reasons (written alone, then shared)\n- Two key people quit instead of moving\n- Internet at the new office not ready\n- Customers not told about the new address\n- Costs 40% over budget\n- Team too busy packing to ship work\n\n# Score\n- Key people quit: L 3 × I 5 = 15\n- Internet not ready: L 2 × I 4 = 8\n\n# Top risk → action · owner\n- Talk 1:1 with every person this month,\n  offer remote options · team lead',
      lang: 'notes'
    }
  },

  'groupthink': {
    quiz: [
      {
        q: 'Which is a classic sign of groupthink (Irving Janis)?',
        o: [
          'Long, heated debate before deciding',
          'People keeping doubts to themselves so the group looks united',
          'Asking an outside expert for advice',
          'Voting in writing'
        ],
        a: 1,
        why: 'Self-censorship and the illusion of unanimity are core symptoms: the room looks 100% agreed while private doubts stay hidden.'
      },
      {
        q: 'A leader wants honest views on a proposal. What is the best order?',
        o: [
          'Leader explains their view, then asks for comments',
          'Everyone writes a view alone, shares, then the leader speaks last',
          'Leader decides, then informs the team',
          'Only senior people speak'
        ],
        a: 1,
        why: 'Speaking last and collecting written views first stops the leader’s opinion from anchoring everyone else.'
      },
      {
        q: 'Why should the devil’s advocate role <b>rotate</b>?',
        o: [
          'So it never sticks to one person as “the negative one”',
          'Because it is boring',
          'So the leader can avoid criticism',
          'It does not matter who does it'
        ],
        a: 0,
        why: 'When the role rotates, arguing against is a job, not a personality. That makes challenge safe and keeps people listening.'
      },
      {
        q: 'What does “disagree and commit” ask of team members?',
        o: [
          'Never disagree',
          'Keep arguing after the decision until you win',
          'Argue openly before the decision, then fully support it once made',
          'Agree in the meeting, then quietly do it your own way'
        ],
        a: 2,
        why: 'Debate happens before the decision. After it, everyone commits, and the concerns are written down to review later.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You chair a weekly planning call with 8 people across two countries. Whatever the manager suggests, everyone agrees within a minute, and later, problems appear that people “knew about”. Plan your next meeting to bring out honest views.',
      hint: 'Think about who speaks first, how views are collected, a role for challenge, and what happens to the person who disagrees.',
      solution: '# Model answer\n- Send the proposal a day early\n- Start with 5 minutes of silent writing:\n  “What worries you about this plan?”\n  (shared doc, names optional)\n- Manager speaks last\n- Rotate a devil’s advocate each week\n- Ask quieter people by name, kindly,\n  or follow up 1:1 after the call\n- Thank anyone who raises a concern\n- Decide, then: disagree and commit;\n  write concerns down, review in 4 weeks',
      lang: 'notes'
    }
  },

  'reversible-decisions': {
    quiz: [
      {
        q: 'What question best tells a one-way door from a two-way door?',
        o: [
          'How much do I like this option?',
          'If we are wrong, how hard and costly is it to undo?',
          'What does my manager want?',
          'How many people are affected today?'
        ],
        a: 1,
        why: 'Reversibility is the test: easy to undo means decide fast; hard or impossible to undo means slow down.'
      },
      {
        q: 'Which is most clearly a <b>one-way</b> door?',
        o: [
          'Changing the text on a web page',
          'A 2-week trial of a new meeting format',
          'Permanently deleting customer records',
          'Showing a new price to 5% of users for a week'
        ],
        a: 2,
        why: 'Deleted data cannot be brought back. The others can be undone in hours or days.'
      },
      {
        q: 'A team uses a 3-week approval process for every small change. What is the main cost?',
        o: [
          'None: careful is always better',
          'Slow learning and lost time on decisions that were easy to undo',
          'Higher quality on every decision',
          'More risk on one-way doors'
        ],
        a: 1,
        why: 'Treating two-way doors as one-way makes the whole team slow. Save the heavy process for the decisions that need it.'
      },
      {
        q: 'How can you turn a one-way door into something closer to a two-way door?',
        o: [
          'Decide faster',
          'Use a pilot, a trial period, a staged rollout or an exit clause',
          'Ask fewer people',
          'Avoid writing the decision down'
        ],
        a: 1,
        why: 'Options to step back, such as a short contract, archive-before-delete or a 5% rollout, make a costly mistake much cheaper.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these into one-way or two-way doors and say how fast you would decide each: (1) rename an internal chat channel, (2) sign a 3-year contract with a new vendor, (3) switch the team to a 4-day sprint for one month, (4) announce a new product publicly. Then turn one of the one-way doors into a two-way door.',
      hint: 'For each one, ask how long and how costly it would be to undo. Public statements and long contracts are hard to take back.',
      solution: '# Model answer\n- (1) Two-way: decide today, alone\n- (3) Two-way: try it, review after 1 month\n- (2) One-way: slow down, compare vendors,\n  run a pre-mortem\n- (4) Mostly one-way: once public, hard to undo;\n  check with legal, support and sales\n\n# Make it two-way\n- (2) Ask for a 6-month pilot or a 1-year\n  contract with an option to extend\n- (4) Soft-launch to a small group first',
      lang: 'notes'
    }
  }
});
