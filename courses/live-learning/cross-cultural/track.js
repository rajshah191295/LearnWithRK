/* Cross-Cultural Collaboration track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: culture dimensions, high vs low context, feedback styles, trust styles, decision styles,
 * time styles, remote teams across time zones, working in a shared second language, conflict across cultures,
 * Japan–India collaboration, leading a multicultural team, a team collaboration playbook.
 * Patterns described here are common tendencies, not rules about any one person. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Culture dimensions',
      rows: [
        ['Hofstede', 'Six dimensions: power distance, individualism–collectivism, masculinity–femininity (achievement vs caring), uncertainty avoidance, long- vs short-term orientation, indulgence–restraint'],
        ['Culture Map', 'Erin Meyer’s 8 scales: communicating, evaluating, persuading, leading, deciding, trusting, disagreeing, scheduling'],
        ['Relative, not absolute', 'What matters is where you sit compared with the other person, not your score on its own'],
        ['Averages ≠ individuals', 'Country scores describe tendencies; age, company, region and personality vary a lot'],
        ['Use it well', '✓ a starting question (“how do you like to …?”) · ✗ a label or an excuse']
      ]
    },
    {
      h: 'Context & feedback',
      rows: [
        ['Low context', 'Meaning is in the words: explicit, repeated, written down (Edward T. Hall)'],
        ['High context', 'Meaning is also in tone, timing, relationship and what is not said; “reading the air”'],
        ['Mixed teams', 'Default to low context: write decisions, owners and dates; check understanding'],
        ['Direct vs indirect feedback', 'Some cultures criticise openly; others in private, softly, or through a third person'],
        ['Upgraders / downgraders', '“Totally wrong” vs “maybe slightly off” — the same problem can sound huge or tiny'],
        ['Do / Don’t', '✓ ask how each person likes feedback · ✓ same facts, adjusted wrapping · ✗ criticise in public by default']
      ]
    },
    {
      h: 'Trust, decisions & time',
      rows: [
        ['Task-based trust', 'Built by reliable work: deliver what you promise, on time'],
        ['Relationship-based trust', 'Built by knowing the person: meals, small talk, time together — business follows'],
        ['Consensual decisions', 'Slow to decide, fast to execute (e.g. Japanese nemawashi and ringi)'],
        ['Top-down decisions', 'Fast to decide by the leader; may be revised later'],
        ['Linear vs flexible time', 'Deadline = fixed promise, or deadline = target that may move with priorities'],
        ['Bridge it', 'Say how a decision will be made · mark deadlines hard or soft · write the time zone']
      ]
    },
    {
      h: 'Remote & time zones',
      rows: [
        ['Overlap window', 'Find the shared working hours; put stand-ups and decisions there'],
        ['Async first', 'Written updates, recorded demos, clear tickets — work moves while others sleep'],
        ['Handoffs', 'End-of-day note: done, next, blockers, questions — so the next site can start at once'],
        ['Fairness', 'Rotate early/late meetings; don’t always ask the same site to stay late'],
        ['Always the zone', 'Write “13:30 JST / 10:00 IST”, never just “13:30”'],
        ['Example', 'Japan (UTC+9) and India (UTC+5:30): 3 h 30 min apart, about 5 shared office hours']
      ]
    },
    {
      h: 'A shared second language',
      rows: [
        ['Speak', 'Slower, short sentences, one idea at a time; pause for questions'],
        ['Avoid', 'Idioms, slang, sports metaphors, jokes that rely on word play, heavy abbreviations'],
        ['Write it down', 'Agenda before, key points in chat or slides, minutes after'],
        ['Check, don’t test', '“What will you do first?” instead of “Do you understand?”'],
        ['Native speakers adapt most', 'Fluent speakers often dominate — slow down and invite others in'],
        ['Glossary', 'A shared list of project terms in both languages (e.g. JP/EN)']
      ]
    },
    {
      h: 'Conflict across cultures',
      rows: [
        ['Confrontational vs avoiding', 'Some see open debate as healthy; others see it as damaging to the relationship'],
        ['Face', 'Avoid making anyone lose face in public; raise problems 1:1 first'],
        ['Separate idea and person', '“I see a risk in this plan” — not “your plan is wrong”'],
        ['Ask before you judge', '“Help me understand how you see it” — differences in style look like bad intent'],
        ['Thomas–Kilmann', 'Five conflict modes: competing, collaborating, compromising, avoiding, accommodating'],
        ['Escalate kindly', 'Through agreed steps and the right person, not by surprise in a big meeting']
      ]
    },
    {
      h: 'Japan–India collaboration',
      rows: [
        ['Reporting', 'Many Japanese managers expect early, frequent updates (報連相 ho-ren-so) — bad news first'],
        ['Daily report', '日報 nippō: done, next, issues, status — exact numbers, every day'],
        ['“Yes”', 'May mean “I heard you” — confirm what, who, by when, in writing'],
        ['Quality', 'Agree a Definition of Done + checklist; typos and layout slips can cost trust'],
        ['Specs', 'Unwritten assumptions → a shared Q&A sheet (QA表); answer within 1 working day'],
        ['Both ways', 'India side: report early, commit after checking · Japan side: write the context and the why, give clear feedback, build the relationship · a bridge SE helps']
      ]
    },
    {
      h: 'Leading & the playbook',
      rows: [
        ['Map the team', 'Self-ratings on Culture Map scales; discuss the biggest gaps'],
        ['Adapt per person', 'Same message, different wrapping; ask about feedback and decision preferences'],
        ['Inclusive meetings', 'Pre-read 24 h before, round-robin turns, written input counts'],
        ['Two kinds of trust', 'Deliver reliably and invest in the relationship (1:1s, social time)'],
        ['Working agreement', 'Purpose & roles · channels & reply times · hours · language · decisions & escalation · quality & feedback · calendar · review'],
        ['Keep it alive', 'Test with scenarios; health check every 4 weeks; v1 → v2']
      ]
    }
  ],
  project: {
    title: 'Write a working-agreement playbook for a two-country team',
    intro: 'Put the whole track into practice by writing a one-page <b>working agreement</b> for a team spread across two countries — your own team, or a practice team such as a client in Tokyo and developers in Pune. You will map the team’s styles, work out the shared hours, agree channels and reply times, set rules for language, decisions, quality and feedback, and plan how to review it. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Map the team.</b> Ask each person to rate themselves 1–10 on four Culture Map scales (communicating, feedback, deciding, scheduling). Note the two biggest gaps — the playbook must handle those first.',
      '<b>Find the shared window.</b> Write both sites’ office hours, convert them to one time zone, and find the overlap. Choose the stand-up time and write it in both zones.',
      '<b>Channels and reply times.</b> For chat, email, tickets and meetings, write what each is for and how fast people reply — with numbers.',
      '<b>Language.</b> Write three rules for a shared second language (e.g. short sentences, no idioms, key points in writing) and start a glossary of ten project terms in both languages.',
      '<b>Decisions and escalation.</b> Say who decides what, how (I decide after input / we agree / delegated), and when a blocked task goes to the lead and to the managers.',
      '<b>Quality and feedback.</b> Write the Definition of Done for one deliverable and your feedback norm (private, specific, both directions). Add the reporting rhythm, such as a daily report.',
      '<b>Calendar and review.</b> List the main holidays of both countries for the next six months, and set the date of the first health check (4 weeks). Then test the playbook with one realistic scenario, step by step, and fix any gap you find.'
    ],
    starter: [
      '# Team playbook v1 · [site A] × [site B]',
      'Made together on [date] by [names from both sites]',
      '',
      '# 0. Team map (biggest gaps)',
      '- [scale]: gap [n] → handled in section [ ]',
      '- [scale]: gap [n] → handled in section [ ]',
      '',
      '# 1. Purpose & roles',
      'Goal: [one sentence both sites can repeat]',
      'Owners: [part → person] · Bridge: [name]',
      '',
      '# 2. Channels & reply times',
      'Chat: [urgent] → reply ≤ [ ] h in the window',
      'Email: [decisions] → reply ≤ [ ] working day',
      'Tickets: [every task and bug]',
      '',
      '# 3. Hours (always write the zone)',
      'Site A: [ ]–[ ] [zone] · Site B: [ ]–[ ] [zone]',
      'Shared window: [ ]–[ ] [zone] = [ ]–[ ] [zone]',
      'Stand-up: [time zone A] = [time zone B]',
      '',
      '# 4. Language',
      '- [rule 1] · [rule 2] · [rule 3]',
      '- Glossary: [link or first 3 terms]',
      '',
      '# 5. Decisions & escalation',
      'Mode: [I decide after input / we agree / owner decides]',
      'Blocked > [ ] day → [lead] · > [ ] days → [managers]',
      '',
      '# 6. Quality & feedback',
      'Definition of Done: [3–5 checks]',
      'Reporting: [daily report at … / weekly …]',
      'Feedback: [private? specific? both directions?]',
      '',
      '# 7. Calendar',
      'Site A holidays: [ ] · Site B holidays: [ ]',
      'No release within [ ] days before a long break',
      '',
      '# 8. Review',
      'Health check (1–5) on [date]: clear expectations,',
      'fast answers, I feel heard, right first time'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Run the workshop:</b> hold a 60–90 minute session with both sites and fill the template together instead of alone.',
      '<b>Scenario test:</b> write two “what happens if…” cases (a bug found just before the other site’s day ends; a deadline that will slip) and walk them through the playbook.',
      '<b>Onboarding:</b> add a “first week” section for new members: who to meet, what to read, how to ask questions.',
      '<b>v2:</b> after four weeks, run the health check, discuss the lowest score and publish version 2 with what changed.'
    ]
  }
};
