/* Mindfulness & Wellbeing track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * General education, not medical advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'resilience': {
    quiz: [
      { q: 'Which description of resilience matches the lesson?', o: ['Never feeling upset by setbacks', 'Bending under stress, then recovering and learning', 'A fixed trait you either have or don’t', 'Working longer hours than everyone else'], a: 1,
        why: 'Resilience includes the dip. It is the recovery, and it is a set of skills you can practise.' },
      { q: 'After a setback, Lena sorts things into “I control”, “I can influence” and “I can’t control”. Why?', o: ['To find someone to blame', 'To put her energy where it can actually help', 'To avoid feeling anything', 'To prove the setback wasn’t real'], a: 1,
        why: 'Worrying about what you can’t control drains energy. Acting where you have control rebuilds a sense of agency.' },
      { q: '“It all failed. I’ll never lead a project again.” Which thinking traps are these?', o: ['Mind-reading and labelling', 'All-or-nothing and catastrophising', 'Personalising and blaming others', 'There is no trap here'], a: 1,
        why: '“It all failed” is all-or-nothing; “never again” jumps to the worst case. A useful check is: what would I tell a friend?' },
      { q: 'When does the lesson suggest talking to a doctor or counsellor?', o: ['Only if you can no longer work at all', 'If low mood or hopelessness lasts more than two weeks, or daily life is hard', 'Never; resilience means handling it alone', 'After every disappointment'], a: 1,
        why: 'Asking for help early is part of resilience. Persistent low mood deserves a professional’s view.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your proposal for a new team process was rejected in front of senior leaders. You feel embarrassed and keep replaying it. Use the four steps from the lesson (notice and name, sort control, check thinking traps, one small step) and name one deposit for your resilience bank this week.',
      hint: 'Write the feeling in one sentence. List two things for each circle. Find the trap in your replay and write a balanced version. Make the next step small and dated.',
      solution: [
        'Name: “I’m embarrassed and disappointed. That’s normal.”',
        'Control: how I follow up; what I learn from the feedback.',
        'Influence: the leaders’ view next time; my manager’s support.',
        'Can’t control: the decision already made; the budget.',
        'Trap: “Everyone thinks I’m useless” (mind-reading).',
        'Balanced: “They rejected this version, not me.',
        '  Two leaders asked good questions I can answer.”',
        'Small step: Thursday, 15 min with my manager',
        '  to ask what would make version 2 stronger.',
        'Bank deposit: a walk with a friend on Saturday, no work talk.',
        'If I still feel low after two weeks: talk to my doctor.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'digital-wellbeing': {
    quiz: [
      { q: 'What is the first step the lesson suggests?', o: ['Delete all social apps', 'Look at your screen-time report without judging', 'Buy a basic phone', 'Turn the phone off for a month'], a: 1,
        why: 'Start with awareness. Then decide which uses help you and which drain you.' },
      { q: 'In the example, 12 quick checks each take 1 minute, plus 3 minutes to get back into the work. How much focus is lost?', o: ['12 minutes', '36 minutes', '48 minutes', '120 minutes'], a: 2,
        why: '12 × (1 + 3) = 48 minutes of a 120-minute block. It is an illustration: real refocus time varies.' },
      { q: 'Which change is an example of “designing your environment”?', o: ['Promising yourself to have more willpower', 'Turning off non-essential notifications and keeping the phone out of sight while focusing', 'Checking messages more often so the inbox stays empty', 'Using the phone in bed to relax'], a: 1,
        why: 'Changing what is around you makes the good choice the easy one, so you rely less on willpower.' },
      { q: 'Why did Kenji replace the evening feed with a walk instead of just deleting the app?', o: ['Walking burns more battery', 'A gap left empty tends to fill with the same habit; a replacement meets the need another way', 'The app was required for work', 'Deleting apps is not allowed'], a: 1,
        why: 'Replacing, not just removing, keeps the change kind and lasting.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You check work chat in bed every night, sleep poorly, and feel scattered all day. Your phone shows 6 hours of screen time and about 150 notifications a day. Design a one-week experiment: pick three changes (one for notifications, one for focus, one for sleep), one replacement habit, and how you will review it.',
      hint: 'Which notifications really need to reach you at once? When will you batch messages? Where will the phone charge at night? What will you do instead in the last hour? What numbers will you compare next week?',
      solution: [
        'Notifications: only calls, family and chat mentions.',
        '  Email and social apps: off.',
        'Focus: two 90-min blocks a day, phone in a drawer;',
        '  messages at 10:00, 13:30 and 16:30.',
        'Sleep: screens off at 22:00; charger in the kitchen;',
        '  a cheap alarm clock in the bedroom.',
        'Replacement: last hour = a book and a stretch.',
        'Work: status “off after 19:00”, agree an urgent route.',
        'Review next Sunday: screen time, pickups,',
        '  notifications, and how rested I feel (0–10).'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'burnout-signs': {
    quiz: [
      { q: 'How does the WHO (ICD-11) describe burnout?', o: ['A personality weakness', 'An occupational phenomenon from chronic work stress that has not been well managed', 'A short-term tiredness after one busy week', 'The same thing as depression'], a: 1,
        why: 'It is linked to work and is not classed as a medical condition on its own. A doctor can check for other causes.' },
      { q: 'Which are the three signs in Maslach’s model?', o: ['Anger, sadness, fear', 'Exhaustion, cynicism and reduced efficacy', 'Workload, control, reward', 'Stress, anxiety, insomnia'], a: 1,
        why: 'Workload, control and reward are among the six causes at work, not the signs.' },
      { q: 'Mira’s biggest issues are workload and lack of control. What helps most?', o: ['A two-week holiday and then the same job', 'Talking to her manager to change the workload and give her more say, plus protecting rest', 'Working harder to catch up', 'Keeping quiet so she doesn’t look weak'], a: 1,
        why: 'Burnout is mostly about the work. Rest helps, but if the causes stay the same, it often comes back.' },
      { q: 'A colleague says they have felt empty for a month and sometimes think about hurting themselves. What is right?', o: ['Tell them to take a weekend off', 'Wait and see if it passes', 'Treat it as urgent: help them contact emergency services or a crisis line now, and stay with them', 'Send them the burnout checklist'], a: 2,
        why: 'Thoughts of self-harm need urgent help: the local emergency number, an emergency department, or a crisis line. Don’t leave them alone.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For two months you have felt tired even after weekends, you snap at teammates, and you think “what’s the point?” about work you used to like. You took a week off and it came back in days. Write a short plan: what you notice, the likely causes at work, who you will talk to first, and when you would get professional help.',
      hint: 'Use the three signs and the warning signs. Check the six causes. Plan a conversation with your manager. Name the signs that mean “see a doctor or counsellor”, and where you would go (GP, counsellor, EAP). Note what counts as urgent.',
      solution: [
        'Notice: exhaustion (tired after rest), cynicism',
        '  (“what’s the point?”), irritability: about 2 months.',
        'Causes: workload (covering an empty role);',
        '  control (priorities change daily, no say).',
        'Talk first: my manager this week. Ask to pause one',
        '  project and agree who sets my priorities.',
        'Rest: real breaks, no chat after 19:00, see friends.',
        'Professional help: signs already > 2 weeks and a',
        '  holiday didn’t help → book my GP this week, and',
        '  call the company’s confidential EAP.',
        'Urgent: if I ever think about harming myself,',
        '  call the emergency number or a crisis line at once.',
        '(general education, not medical advice)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
