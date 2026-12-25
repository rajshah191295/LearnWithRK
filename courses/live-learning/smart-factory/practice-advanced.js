/* Industrial IoT & Smart Factory track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'smf-ot-security': {
    quiz: [
      { q: 'In IEC 62443, what is a conduit?', o: ['A cable tray in the plant', 'The controlled communication path between two zones', 'A group of devices with the same security needs', 'A type of PLC'], a: 1,
        why: 'A zone groups assets with the same needs; a conduit is the controlled path between zones, such as a firewall with named rules.' },
      { q: 'The plant has 64 devices: 20 in the office zone, 4 in the DMZ, 12 supervisory and 28 in control cells. Malware lands in the office zone and the conduits hold. How many devices can it reach?', o: ['64', '44', '20', '4'], a: 2,
        why: 'It stays in the office zone: 20 devices instead of all 64 on a flat network.' },
      { q: 'What does security level SL 4 aim to resist?', o: ['Skilled attackers with large resources', 'Only accidental mistakes', 'Power cuts', 'Simple attacks with few resources'], a: 0,
        why: 'SL 1 covers mistakes and casual misuse; SL 4 covers skilled attackers with large resources.' },
      { q: 'Which basic step most often decides whether a plant recovers quickly from ransomware?', o: ['A bigger internet link', 'Newer office PCs', 'More dashboards', 'Offline backups and a tested recovery plan'], a: 3,
        why: 'Backups kept off the network, plus practised recovery, let the plant rebuild HMIs and servers without paying or waiting.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A machine builder asks for permanent remote access to a press line’s PLCs “to help with support”. Write the conditions under which you would allow it.',
      hint: 'Think of which zone the connection lands in, who approves each session, how long it lasts and what is recorded.',
      solution: 'Allow it only through a conduit: the builder connects to a jump host in the DMZ, never straight to the PLCs. Each session is requested and approved by the plant, limited in time, uses a named account with multi-factor login, and is logged (ideally recorded). Access is limited to that line’s cell, and switched off by default.',
      lang: 'notes'
    }
  },
  'smf-predictive': {
    quiz: [
      { q: 'What is the P–F interval?', o: ['The time between two planned stops', 'The time a part takes through the line', 'The time from the first detectable sign of a defect to failure', 'The time a technician needs for a repair'], a: 2,
        why: 'P is the first moment a defect can be detected; F is functional failure. The longer the interval, the more time to plan.' },
      { q: 'Vibration is 4.1 mm/s and rising 0.5 mm/s a week. The trip limit is 7.1. In how many weeks will it reach the limit?', o: ['3 weeks', '8 weeks', '14 weeks', '6 weeks'], a: 3,
        why: '(7.1 − 4.1) ÷ 0.5 = 6 weeks.' },
      { q: 'Of 20 alerts, 14 were real problems. What is the precision?', o: ['70%', '93.3%', '30%', '14%'], a: 0,
        why: 'Precision = real alerts ÷ all alerts = 14 ÷ 20 = 70%. Recall (14 of 15 real problems caught) is 93.3%.' },
      { q: 'A breakdown costs about ¥4.6M; a planned swap costs ¥250,000. What turns the alert into that saving?', o: ['A bigger dashboard', 'A work order with parts ready, done at a planned stop', 'Sending the alert to more people', 'Raising the alert threshold'], a: 1,
        why: 'An alert alone fixes nothing. The value comes when it becomes planned work at a planned stop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A plant has 200 motors. A vendor offers vibration sensors at ¥80,000 each. Decide which motors to cover first and explain why, in four or five lines.',
      hint: 'Rank by what a failure costs, whether failure gives early warning, and how hard a spare is to get.',
      solution: 'Rank by risk: cost of a stop × likelihood. Start with motors that stop a whole line when they fail, have long spare lead times, and fail slowly (bearings, imbalance), so vibration gives weeks of warning. Skip cheap, quickly swapped motors and ones with spares on the shelf. For example, cover the 25 critical motors first (¥2M), measure avoided breakdowns for six months, then decide on the rest.',
      lang: 'notes'
    }
  },
  'smf-vision-ai': {
    quiz: [
      { q: 'A cracked housing passes inspection and ships. What is this mistake called?', o: ['A false reject (false positive)', 'An escape (false negative)', 'A correct pass', 'Data drift'], a: 1,
        why: 'An escape is a defect that the inspection passed.' },
      { q: 'At threshold 0.5 there are 10 escapes and 297 false rejects. An escape costs ¥150,000 and a false reject ¥500. What is the daily cost?', o: ['¥148,500', '¥1,500,000', '¥696,000', '¥1,648,500'], a: 3,
        why: '10 × ¥150,000 + 297 × ¥500 = ¥1,500,000 + ¥148,500 = ¥1,648,500.' },
      { q: 'You lower the threshold from 0.5 to 0.3. What happens?', o: ['Fewer escapes and more false rejects', 'More escapes and fewer false rejects', 'Both mistakes fall', 'Nothing changes'], a: 0,
        why: 'A lower threshold rejects more parts: escapes fall from 10 to 2, false rejects rise from 297 to 792.' },
      { q: 'Only 1% of parts are cracked. Why is “99% accuracy” a weak claim?', o: ['Accuracy is always wrong for images', 'Cameras cannot see cracks', 'A model that passes every part is also 99% accurate', 'Accuracy ignores good parts'], a: 2,
        why: 'Passing everything is right 99% of the time and catches no cracks. Look at caught defects and false rejects instead.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The plant moves the camera station to a new, brighter area. Escapes stay low, but false rejects jump from 3% to 9%. What do you do this week and this month?',
      hint: 'Think about what changed in the images, who rechecks the extra rejects, and how the model learns the new conditions.',
      solution: 'This week: confirm the cause (compare new images with training images), keep people rechecking rejects so no good parts are scrapped, and restore lighting as close as possible to the old set-up, for example with a hood or diffuser. This month: collect and label images from the new area, retrain or fine-tune, re-measure escapes and false rejects at several thresholds, and agree the new threshold with quality assurance before switching.',
      lang: 'notes'
    }
  },
  'smf-digital-twin': {
    quiz: [
      { q: 'Cycle times are Cast 40 s, Trim 30 s, Machine 60 s, Inspect 20 s. Which station is the bottleneck?', o: ['Cast', 'Inspect', 'Trim', 'Machine'], a: 3,
        why: 'The slowest station, Machine at 60 s, sets the pace for the whole line.' },
      { q: 'At one part every 60 s, how many parts does an 8-hour shift make?', o: ['480', '600', '720', '28,800'], a: 0,
        why: '8 × 3,600 = 28,800 s ÷ 60 s = 480 parts.' },
      { q: 'Casting is sped up from 40 s to 30 s. What happens to output?', o: ['It rises to 640', 'It rises by 25%', 'It stays at 480, because machining is still the bottleneck', 'It falls'], a: 2,
        why: 'Improving a station that is not the bottleneck does not raise output.' },
      { q: 'A second machining centre halves the machining time to 30 s. What is the new output per shift?', o: ['960', '720', '480', '600'], a: 1,
        why: 'Casting at 40 s becomes the bottleneck: 28,800 ÷ 40 = 720 parts, +50%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After option B, the line runs Cast 40 s, Trim 30 s, Machine 30 s, Inspect 20 s. Management wants 900 parts a shift. Which station must change, to what cycle time, and what will limit the line next?',
      hint: 'Work out the cycle time needed: 28,800 s ÷ 900 parts. Then check every station against it.',
      solution: '900 parts need one part every 28,800 ÷ 900 = 32 s. Cast (40 s) is too slow and must reach 32 s or less, for example with a second casting cell or a shorter cooling time. Trim and Machine at 30 s then become the new near-bottlenecks, with only 2 s spare. Test it in the twin, including stops, before buying.',
      lang: 'notes'
    }
  }
});
