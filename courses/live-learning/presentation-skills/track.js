/* Presentation Skills track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Plan the talk',
      rows: [
        ['Audience', 'Who is in the room, what they know, what they care about and fear'],
        ['Goal', 'An action they take afterwards: approve, try, fund, change'],
        ['One message', 'The one sentence you want repeated after the meeting'],
        ['So-what test', 'Ask “so what, for them?” of every point; cut it or move it to the appendix'],
        ['Shape', 'Opening ~10% (hook, why, preview) · body ~75% (three points) · close ~15% (recap, ask)'],
        ['Point', 'Claim → evidence → so what; strongest point first']
      ]
    },
    {
      h: 'Slides and charts',
      rows: [
        ['Action title', 'A full sentence with the takeaway: “Q3 sales grew 12%, led by online”'],
        ['One idea per slide', 'More points mean more slides, not more bullets'],
        ['Highlight', 'One accent colour for the point, grey for the rest'],
        ['Chart choice', 'Compare → sorted bars · over time → line · part of a whole → few slices only'],
        ['Honest axis', 'Bar axes start at zero; show unit and source'],
        ['Glance test', 'Show it for a few seconds: can someone say the point?']
      ]
    },
    {
      h: 'Delivery',
      rows: [
        ['Word budget', 'Minutes × pace (many speakers ~130–150 words a minute), minus time for pauses'],
        ['Pauses', 'Swap fillers for a short silence; pause before and after the key line'],
        ['Voice', 'Let statements fall at the end; stress the one word that matters'],
        ['Body', 'Feet apart, still, hands open; look at one person per sentence'],
        ['Rehearse', 'Out loud, standing, timed; record one run; cut content, not pace']
      ]
    },
    {
      h: 'Questions and hard moments',
      rows: [
        ['Answer a question', 'Listen to the end → restate → answer in 1–2 sentences → check'],
        ['Don’t know', '“I don’t know yet; I’ll send it by Friday” — then do it'],
        ['Hard question', 'Agree with what is true, correct what is not, offer a follow-up'],
        ['Plan B', 'PDF on USB and online · recorded demo · one-slide version · own adapter'],
        ['When it fails', 'One calm line, switch to the backup, keep talking to the people']
      ]
    },
    {
      h: 'Leaders, clients, remote',
      rows: [
        ['Executives', 'Decision first: what you need, why, cost; 3–5 slides, the rest in the appendix'],
        ['Story arc', 'Swing between what is and what could be; name the objection; end on the future'],
        ['Client pitch', 'Their situation first · value they can check · options + recommendation · dated next step'],
        ['Talk time', 'In a pitch, talk for about half the slot; leave the rest for discussion'],
        ['Remote', 'Camera at eye level, light in front, look into the lens, interact every few minutes'],
        ['Hybrid', 'Remote people first for questions; a good room mic and camera']
      ]
    },
    {
      h: 'Japan (common patterns)',
      rows: [
        ['根回し nemawashi', 'One-to-one talks before the meeting; change the plan in private'],
        ['資料 shiryō', 'Detailed handout, in Japanese, sent days early; slides conclusion first'],
        ['名刺交換 meishi kōkan', 'Exchange business cards with new attendees at the start'],
        ['稟議 ringi', 'Written proposal approved up the chain; plan weeks for it'],
        ['Silence', 'Few questions in the room is not a “no”; follow up one to one'],
        ['Fiscal year', 'Often April–March: it shapes budget timing']
      ]
    }
  ],
  project: {
    title: 'Build and Deliver a 7-Minute Proposal Talk',
    intro: 'Plan, design and rehearse a short talk that asks a real audience (your team, a manager or a client) for one decision. You hand in the plan, the slides and a timed recording, so you can see your own progress.',
    steps: [
      '<b>Plan.</b> Write the audience (who, what they know, what they care about), the goal as an action, and the one message. Run every idea through the so-what test.',
      '<b>Shape.</b> Make a time budget for 7 minutes (420 s): opening about 42 s, three points of about 105 s each, close about 63 s. Write one signpost per point.',
      '<b>Slides.</b> Build 4–6 slides with action titles, one idea each, one chart with one highlight colour, and an appendix of 2–3 backup slides.',
      '<b>Executive version.</b> Make a one-slide version: the decision, why, the cost or effort, the risk.',
      '<b>Questions.</b> List the five hardest questions and draft a one- or two-sentence answer for each.',
      '<b>Rehearse.</b> Do at least three timed out-loud runs. Record one, count fillers, and note one fix per run in a log.',
      '<b>Plan B.</b> Prepare a PDF copy, a recording if you demo anything, and your one-liners for when something fails.',
      '<b>Deliver and follow up.</b> Give the talk, write down the decision and owners, and send any promised follow-ups within a day.'
    ],
    starter: 'Hand in: a one-page plan (audience, goal, message, time budget), the slide deck with appendix, the one-slide version, the question list, the rehearsal log with times, and a recording of your final run.',
    done: [
      'The goal is written as an action the audience can take, with a date.',
      'Every slide title is a full sentence with a takeaway, and the glance test passes for each slide.',
      'The time budget adds up to 420 s, and the final timed run is at or under 7:00.',
      'Each chart starts its bar axis at zero and shows the unit and the source.',
      'The rehearsal log shows at least three runs, each with one fix.',
      'Five hard questions have short drafted answers, with backup slides for at least two.'
    ],
    stretch: [
      'Give the talk remotely as well: camera at eye level, an interaction every few minutes, and a co-host.',
      'Prepare a Japanese version of the handout for a Japanese audience, conclusion first.',
      'Ask two listeners to repeat your one message afterwards, and compare it with what you wrote.',
      'Turn the talk into a 2-minute version for a chance meeting with a senior leader.'
    ]
  }
};
