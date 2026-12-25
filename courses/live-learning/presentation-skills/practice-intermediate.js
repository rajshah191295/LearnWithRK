/* Presentation Skills track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'slide-design': {
    quiz: [
      { q: 'Which is an <b>action title</b>?', o: ['Q3 Results', 'Sales overview', 'Q3 sales grew 12%, led by online', 'Online and store channels'], a: 2,
        why: 'An action title is a full sentence with the takeaway. The other three are topic labels that leave the audience to find the point.' },
      { q: 'Sales went from ¥50.0M to ¥56.0M. What growth goes in the title?', o: ['+12%', '+6%', '+10.7%', '+16%'], a: 0,
        why: '56.0 / 50.0 = 1.12, so +12%. Dividing the gain by the new value (6 / 56 ≈ 10.7%) is a common slip.' },
      { q: 'A draft slide covers sales, costs, hiring and an office move. What is the best fix?', o: ['Use a smaller font so it all fits', 'Make one slide per idea and move the rest elsewhere', 'Add a different colour for each topic', 'Turn every bullet into an icon'], a: 1,
        why: 'One idea per slide. Smaller fonts and more colours keep the overload; splitting gives each point room.' },
      { q: 'How should colour be used on a chart slide?', o: ['A different colour for every bar', 'Bright colours everywhere to keep attention', 'Colour only in the logo', 'One highlight colour for the point, grey for the rest'], a: 3,
        why: 'A single accent colour tells the eye where to look; everything else should step back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this slide. Title: “Customer support update”. Bullets: tickets fell from 1,200 to 900 after the new FAQ; average reply time went from 6 hours to 4 hours; two agents are on leave next month; the team lunch is on Friday; we plan to test a chatbot in Q4. Give an action title, say what stays on this slide, where the rest goes, and what visual you would use.',
      hint: 'Find the one result with numbers. Work out the change, put it in the title, and ask which bullets support it.',
      solution: 'Action title: “The new FAQ cut tickets by 25% and replies are 2 hours faster”. (1,200 → 900 is −300 / 1,200 = −25%.)\nKeep: tickets and reply time, shown as two simple before/after bars, the FAQ part highlighted.\nMove: agent leave → team planning slide; lunch → chat message; chatbot test → its own slide or the roadmap.\nCheck: big text, one highlight colour, glance test with a colleague.',
      lang: 'notes'
    }
  },
  'data-charts': {
    quiz: [
      { q: 'You want to compare ticket counts across five channels. Which chart fits best?', o: ['A pie with five slices', 'A sorted bar chart', 'A line chart', 'A 3D column chart'], a: 1,
        why: 'Bars on a common baseline are easiest to compare. Sorting shows the ranking at once. A line suggests change over time.' },
      { q: 'Chat has 610 of 1,800 tickets. What share goes in the title?', o: ['61%', '29%', '30%', '34%'], a: 3,
        why: '610 / 1,800 ≈ 0.339, so about 34%.' },
      { q: 'Chat has 610 tickets and phone 420. If the bar axis starts at 400, chat looks about how many times bigger?', o: ['1.5×', '10.5×', '4×', '2×'], a: 1,
        why: '(610 − 400) / (420 − 400) = 210 / 20 = 10.5×. From zero it is 610 / 420 ≈ 1.5×. That is why bar axes start at zero.' },
      { q: 'Which change removes clutter <b>without</b> losing information?', o: ['Label the bars directly and drop the legend', 'Remove the axis labels and values', 'Delete the smallest category', 'Switch to 3D for depth'], a: 0,
        why: 'Direct labels carry the same information as a legend with less effort for the eye. The other options lose or distort data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A teammate’s slide shows monthly website sign-ups for a year as a pie chart with 12 slices, a rainbow palette and the title “Sign-ups”. The real story is that sign-ups doubled after the March redesign (from about 400 to about 800 a month). Describe the chart you would use instead, what to highlight, the title, and what to add at the bottom.',
      hint: 'Is this a comparison of items or a change over time? Then think about where the eye should land.',
      solution: 'Use a line chart (months left to right), because it is change over time. Grey line for the whole year, with the months after March in the highlight colour and a small marker labelled “Redesign”.\nTitle: “Sign-ups doubled after the March redesign: about 400 → 800 a month”.\nAt the bottom: unit (sign-ups per month) and source (web analytics export). No legend, direct labels on the first and last points.',
      lang: 'notes'
    }
  },
  'rehearsal-qa': {
    quiz: [
      { q: 'Kenta’s runs took 12:40, 11:05, 10:20 and 9:40 for a 10:00 slot. How much did he save in total?', o: ['2:20', '3:00', '2:40', '3:20'], a: 1,
        why: '760 s − 580 s = 180 s = 3:00 (95 + 45 + 40 s across the three fixes).' },
      { q: 'Your rehearsal runs 90 seconds long. What is the best first fix?', o: ['Speak faster on the day', 'Skip the Q&amp;A', 'Cut or shorten the weakest point', 'Remove the opening'], a: 2,
        why: 'Cutting content keeps a pace people can follow. Speeding up and dropping Q&amp;A or the opening hurt the talk.' },
      { q: 'What is the right order to answer a question?', o: ['Listen, restate, answer, check', 'Answer, then listen', 'Restate, answer, apologise', 'Answer, check, listen'], a: 0,
        why: 'Listening to the end and restating make sure you answer the real question and the whole room hears it; checking closes the loop.' },
      { q: 'A director asks something you don’t know. What do you say?', o: ['Give your best guess with confidence', 'Change the subject to your next slide', 'Say it is out of scope', '“I don’t know yet. I’ll send it by Friday.”'], a: 3,
        why: 'An honest answer with a dated follow-up keeps trust. A wrong guess, found out later, costs much more.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present a budget request to finance next week. Plan your rehearsals (how many, how, what you will record and fix) and list the three hardest questions finance could ask, each with a one- or two-sentence answer.',
      hint: 'Think about what finance always asks: cost, return, risk, and what happens if they say no.',
      solution: 'Rehearsals: 3–4 out-loud runs, standing, timed; record run 2 on my phone and note stumbles and fillers; after each run cut or rewrite one thing; learn the first and last 30 s.\nHard questions:\n1. “What is the payback?” → “About 14 months, from the hours saved; the model is in backup slide A1.”\n2. “Why now?” → “The current contract ends in June; renewing costs more than switching.”\n3. “What if it fails?” → “We start with one team for 2 months and can stop with no exit fee.”',
      lang: 'notes'
    }
  }
});
