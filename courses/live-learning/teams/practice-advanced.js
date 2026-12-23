/* Managing Teams track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (remote & hybrid teams, five dysfunctions, scaling teams). Written from what each animation and its notes show. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'remote-teams': {
    quiz: [
      { q: 'A daily status call at 16:00 UTC is 21:30 for Dev (UTC+5:30), every day. What is the best fix?', o: ['Move the call to 06:00 UTC', 'Replace it with a written update that each person posts in their own working hours', 'Ask Dev to work evenings from now on', 'Record the call and require everyone to watch it'], a: 1,
        why: 'Status does not need everyone live at once. A written update lets each person contribute in their own day, and live time is kept for things that need it.' },
      { q: 'Ana works 9–17 at UTC−5 and Dev works 9–17 at UTC+5:30. How much of their working day overlaps?', o: ['2 hours', '30 minutes', '2.5 hours', 'None'], a: 3,
        why: 'Ana works 14:00–22:00 UTC and Dev works 03:30–11:30 UTC. The two windows never meet, so they must work through writing.' },
      { q: 'The team’s shared overlap is only about two hours. What should it be spent on?', o: ['1:1s, hard debates and team connection', 'Reading status updates aloud', 'Quiet individual focus work', 'Watching each other do code reviews'], a: 0,
        why: 'Overlap is scarce. Use it for things that are hard to do in writing: trust, difficult discussions and 1:1s.' },
      { q: 'In a hybrid meeting, three people sit in a room and two join from home. Which rule keeps it fair?', o: ['People in the room speak first', 'Remote people mainly listen', 'If one person dials in, everyone dials in from their own laptop', 'Only hold meetings when everyone is in the office'], a: 2,
        why: 'When everyone joins the same way, nobody is a second-class attendee who cannot hear the side talk in the room.' }
    ],
    tryit: {
      task: '<b>Map the overlap.</b> Kai works in Tokyo (UTC+9), Lena in Berlin (UTC+1) and Raúl in São Paulo (UTC−3), each 9–17 local. Work out each person’s day in UTC, the overlap for every pair and for all three, and then write a short plan: what goes async, what needs live time, and your reply-time norms.',
      hint: 'Convert “9–17 local” to UTC by subtracting the offset: start = 9 − offset. Overlap of two windows = from the later start to the earlier end (none if that is negative).',
      solution: [
        'Days in UTC (9–17 local):',
        '- Kai   UTC+9 → 00:00–08:00',
        '- Lena  UTC+1 → 08:00–16:00',
        '- Raúl  UTC−3 → 12:00–20:00',
        'Overlap:',
        '- Kai ↔ Lena: none (Kai ends as Lena starts)',
        '- Lena ↔ Raúl: 12:00–16:00 = 4 h',
        '- Kai ↔ Raúl: none · all three: none',
        'Plan:',
        '- Status and decisions: written thread, owner + date',
        '- Lena ↔ Raúl: use the 4 h for debates and 1:1s',
        '- Kai: rotate a monthly slot at 07:30 UTC',
        '  (16:30 Kai, 08:30 Lena) so the cost is shared',
        'Norms: chat same day · docs 24 h · urgent = call'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'five-dysfunctions': {
    quiz: [
      { q: 'In Lencioni’s pyramid, which dysfunction sits at the <b>base</b>, holding up all the others?', o: ['Inattention to results', 'Fear of conflict', 'Absence of trust', 'Lack of commitment'], a: 2,
        why: 'Without trust people hide mistakes and avoid real debate, so every layer above it fails too.' },
      { q: 'In a meeting everyone says “Sounds good”, but several people privately think the plan will fail. Which dysfunction is this?', o: ['Fear of conflict', 'Inattention to results', 'Absence of trust', 'Avoidance of accountability'], a: 0,
        why: 'This is artificial harmony: real doubts are not said out loud, so the idea is never properly tested.' },
      { q: 'After the meeting, people ask each other “So… what did we actually decide?”. Which layer is broken?', o: ['Absence of trust', 'Fear of conflict', 'Inattention to results', 'Lack of commitment'], a: 3,
        why: 'Fuzzy decisions and quiet opt-outs show a lack of commitment. Clear decisions, and “disagree and commit”, fix it.' },
      { q: 'How does a leader usually start to rebuild a team that shows these dysfunctions?', o: ['Set stricter targets for each person', 'Go first: admit their own mistakes and ask for help', 'Stop debates so people calm down', 'Rank people by their individual results'], a: 1,
        why: 'Trust is the base. When the leader shows vulnerability first, it becomes safe for others to do the same.' }
    ],
    tryit: {
      task: '<b>Diagnose a team.</b> Symptoms: nobody admits when they are stuck; meetings are quiet and short; deadlines slip and nobody mentions it; each person reports their own numbers as great while the team goal is at 40%. Name the <b>lowest</b> broken layer, explain how it causes the others, and list three concrete actions in order.',
      hint: 'Read the pyramid bottom-up. Start with the lowest layer the symptoms point to: fixing a higher layer first will not hold.',
      solution: [
        'Lowest broken layer: absence of trust',
        '- Nobody admits being stuck (trust)',
        '- Quiet meetings = no real debate (conflict)',
        '- Slips nobody mentions (accountability)',
        '- Own numbers over team goal (results)',
        'Actions, in order:',
        '1. Lead goes first: share a recent mistake',
        '   and ask the team for help with it',
        '2. In each decision meeting, ask every person',
        '   for one risk; then decide and write it down',
        '3. Show one shared team scoreboard; review',
        '   slips together each week, peer to peer'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'scaling-teams': {
    quiz: [
      { q: 'How many lines of communication does one group of <b>30</b> people have?', o: ['66', '150', '300', '435'], a: 3,
        why: 'n(n−1)/2 = 30 × 29 / 2 = 435. Each person would juggle 29 relationships.' },
      { q: 'In Team Topologies, which team type offers <b>self-service internal tools</b> so other teams do not wait on tickets?', o: ['Stream-aligned', 'Enabling', 'Platform', 'Complicated-subsystem'], a: 2,
        why: 'A platform team builds internal services that stream-aligned teams can use on their own.' },
      { q: '30 people are split into four teams of 6 and two teams of 3. How many lines are there <b>inside</b> the teams?', o: ['435', '66', '30', '105'], a: 1,
        why: '4 × (6×5/2) + 2 × (3×2/2) = 4 × 15 + 2 × 3 = 66, far fewer than 435.' },
      { q: 'Why does the lesson say to keep teams <b>long-lived</b>?', o: ['Teams keep the trust and context they built; bring the work to the team', 'It saves on desks and laptops', 'Stable teams need no interfaces', 'Dunbar’s number requires it'], a: 0,
        why: 'Every new team has to form, storm and norm again. A stable team keeps that progress.' }
    ],
    tryit: {
      task: '<b>Split a growing team.</b> Your single team has grown to 18 people working on an online shop (checkout, search and the mobile app), and they share a lot of build and deploy tooling. Count the lines of communication now, propose a split, count the in-team lines after it, name each team’s type, and write the “team API” for one team.',
      hint: 'Use n(n−1)/2 for each group. Split along product flows (stream-aligned), not technical layers, and consider whether the shared tooling deserves a platform team.',
      solution: [
        'Now: 18 × 17 / 2 = 153 lines',
        'Split (6 + 5 + 4 + 3):',
        '- Checkout · stream-aligned · 6 → 15 lines',
        '- Search · stream-aligned · 5 → 10 lines',
        '- Mobile app · stream-aligned · 4 → 6 lines',
        '- Build & deploy · platform · 3 → 3 lines',
        'In-team lines: 15 + 10 + 6 + 3 = 34 (was 153)',
        'Team API · Platform team:',
        '- Offers: pipeline templates, deploy tool, docs',
        '- Ask us: #platform-help, reply within 1 day',
        '- Changes announced 2 weeks ahead'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
