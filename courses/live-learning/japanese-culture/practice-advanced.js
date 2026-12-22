/* Japanese Culture track — "Check yourself" quizzes and "What would you do?" tasks for the advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shinto-buddhism': {
    quiz: [
      { q: 'You walk through a big red <b>torii</b> gate. Where are you?', o: ['A Buddhist temple', 'A Shinto shrine', 'A tea house', 'A castle'], a: 1,
        why: 'The torii marks the entrance to the sacred space of a Shinto shrine (jinja). Temples usually have a gate called a <i>sanmon</i> and an incense burner.' },
      { q: 'What is the usual way to pray at a <b>shrine</b>?', o: ['Light incense and stay silent', 'Clap once, then bow three times', '2 bows, 2 claps, a silent prayer, 1 bow', 'Ring the bell five times'], a: 2,
        why: 'Nirei nihakushu ichirei: two bows, two claps, one bow. A few shrines use a different count; follow any sign you see.' },
      { q: 'At a <b>temple</b>, what should you NOT do when you pray?', o: ['Put your palms together', 'Bow quietly', 'Clap your hands', 'Waft incense smoke over yourself'], a: 2,
        why: 'Clapping is a shrine custom. At a temple, pray quietly with palms together (gasshō).' },
      { q: 'Your omikuji says <b>凶 (kyō, bad luck)</b>. What do people usually do?', o: ['Throw it in the bin at home', 'Tie it to the rack at the shrine and leave it', 'Ask for a refund', 'Burn it in the incense burner'], a: 1,
        why: 'Tying a bad fortune at the shrine “leaves the bad luck behind”. Good fortunes are often kept, for example in a wallet.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese colleague invites you to <b>hatsumōde</b> on 2 January. You will visit a shrine first, then a nearby temple. You are not religious and worry about doing something rude. Write your plan for each place: what to do at the gate, at the water basin, when praying, and if you draw an omikuji.',
      hint: 'Think of four moments: torii (gate), temizuya (water), praying (shrine vs temple are different!), omikuji. Remember that taking part is about custom, not belief.',
      solution: [
        'Shrine:',
        '- At the torii, bow lightly and walk at the side of the path.',
        '- At the temizuya: rinse left hand, right hand, pour water',
        '  into my palm to rinse my mouth, then rinse the ladle handle.',
        '- At the hall: coin in the box, 2 bows, 2 claps,',
        '  a silent wish, 1 bow. Copy my colleague if unsure.',
        'Temple:',
        '- Waft some incense smoke over me if others do.',
        '- Palms together, quiet bow. No clapping.',
        'Omikuji: if it is bad luck, tie it to the rack and leave it.',
        'Taking part is custom and respect; nobody expects belief.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'aesthetics': {
    quiz: [
      { q: 'Which object best shows <b>wabi-sabi</b>?', o: ['A shiny, factory-perfect plastic cup', 'A handmade tea bowl with an uneven rim and worn glaze', 'A gold-plated statue', 'A brand-new, mirror-polished table'], a: 1,
        why: 'Wabi-sabi values simplicity, natural materials and the marks of age and use.' },
      { q: 'What does <b>kintsugi</b> do with a broken bowl?', o: ['Hides the crack with matching paint', 'Throws it away and buys a new one', 'Mends it with lacquer and gold so the repair is visible', 'Melts it down and recasts it'], a: 2,
        why: 'The golden seam shows the bowl’s history; the break becomes part of its beauty.' },
      { q: 'In a meeting, your Japanese partner pauses for several seconds after your proposal. In the spirit of <b>ma</b>, what is the best reading?', o: ['They are offended; apologise at once', 'The pause may be careful thought; give it space', 'They did not hear; repeat louder', 'They agree; move to the contract'], a: 1,
        why: 'Ma treats a pause as meaningful. Rushing to fill silence can feel pushy; wait, then gently check understanding.' },
      { q: 'Why are cherry blossoms a classic example of <b>mono no aware</b>?', o: ['They are the national flower by law', 'They bloom all year', 'Their beauty is short, and that brief life moves people', 'They are expensive'], a: 2,
        why: 'Mono no aware is a gentle sadness and appreciation for things that pass; sakura bloom for only about a week or two.' }
    ],
    tryit: {
      task: '<b>Spot it.</b> Your team’s product brochure for a Japanese client has 9 photos, 6 colours and text in every corner of each page. A colleague suggests “more ma”. List three concrete changes, and name which idea (wabi, sabi, ma, mono no aware) each one uses.',
      hint: 'Ma = deliberate space. Wabi = simple, natural, humble. Mono no aware = awareness of seasons and passing time. Pick changes you could actually make to a page.',
      solution: [
        'Ma: cut to 1–2 photos per page and leave white space',
        '  around them; one clear message per page.',
        'Wabi: a calm palette of 2–3 natural colours,',
        '  plain type, honest photos of real materials.',
        'Mono no aware: a seasonal touch (spring blossom on',
        '  the cover for an April launch), not decoration everywhere.',
        'Check: does each page give the eye a place to rest?'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'omotenashi': {
    quiz: [
      { q: 'A shop worker says <b>“Irasshaimase!”</b> as you enter. What is expected of you?', o: ['Reply “Irasshaimase” back', 'Nothing special; a nod or smile is fine', 'Bow deeply and introduce yourself', 'Buy something'], a: 1,
        why: 'It is a formal greeting from staff to customers. No reply is needed; a small nod is friendly.' },
      { q: 'Which is the clearest example of omotenashi?', o: ['Staff wait until you complain before helping', 'Water and an oshibori arrive before you ask', 'A tip jar at the register', 'A loud sales pitch at the door'], a: 1,
        why: 'Omotenashi anticipates needs before the guest has to ask.' },
      { q: 'Your bill is ¥1,650 and you pay with ¥2,000. How is the change usually returned?', o: ['Thrown on the counter', '¥350 on a small tray or with two hands, receipt included, with a bow', '¥300, the rest is a tip', 'By bank transfer'], a: 1,
        why: '2,000 − 1,650 = 350. Change is handed carefully, often on a tray or with two hands, together with the receipt.' },
      { q: 'You loved the service at a restaurant. What is the best way to show it?', o: ['Leave 15% on the table', 'Say “gochisōsama deshita” and thank them as you leave', 'Hand cash to the chef', 'Leave coins under your plate'], a: 1,
        why: 'Japan has no tipping culture; staff may chase you to return money. Warm thanks is the right reward.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three Japanese clients are visiting your office for the first time. Using the idea of omotenashi, write what you would prepare <b>before</b> they arrive, what you would do <b>when</b> they arrive, and how you would see them <b>off</b>.',
      hint: 'Think like a ryokan: what might they need before they ask? Names, materials, drinks, Wi-Fi, directions, the next appointment… and the send-off is part of the welcome.',
      solution: [
        'Before:',
        '- Send clear directions and a contact number.',
        '- Learn their names and roles; print materials and',
        '  name cards; room ready, drinks set, Wi-Fi code on the table.',
        'On arrival:',
        '- Meet them at the entrance, not at the meeting room.',
        '- Offer a drink and a place for coats and bags.',
        'Seeing off:',
        '- Walk them to the lift or door; bow and wait',
        '  until the doors close. Send a thank-you mail that day.',
        'No gifts of cash; care and preparation are the message.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'monozukuri-kaizen': {
    quiz: [
      { q: 'What is the core idea of <b>kaizen</b>?', o: ['One big redesign every five years', 'Continuous small improvements by everyone', 'Cutting staff to save cost', 'Inspecting every product at the end'], a: 1,
        why: 'Kai-zen = change for the better: small, frequent improvements from the people doing the work.' },
      { q: 'In the lesson’s loop, time per unit went 60 → 54 → 50 → 47 s. How much was saved in total?', o: ['7 s (12%)', '13 s (22%)', '47 s (78%)', '3 s (5%)'], a: 1,
        why: '60 − 47 = 13 s, and 13 / 60 ≈ 22%. Three small rounds add up.' },
      { q: 'Which PDCA step turns a successful change into the <b>new standard</b>?', o: ['Plan', 'Do', 'Check', 'Act'], a: 3,
        why: 'Act: if Check shows it works, make it the standard (the wedge on the slope); if not, adjust and loop again.' },
      { q: 'Which 5S step is <b>Seiton</b>?', o: ['Sort and remove what is not needed', 'Set in order: a marked place for each tool', 'Shine: clean and inspect', 'Sustain: make it a habit'], a: 1,
        why: 'Seiri = sort, Seiton = set in order, Seisō = shine, Seiketsu = standardise, Shitsuke = sustain.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s weekly report always takes about 3 hours: people search old folders, copy numbers by hand and fix mistakes. Plan one small kaizen loop. Include a genba step, what you would try for each PDCA step, and one 5S idea.',
      hint: 'Genba first: watch someone actually make the report. Then pick ONE small change, try it once, measure the time, and decide whether it becomes the standard.',
      solution: [
        'Genba: sit with the person making the report; note',
        '  where time goes (40 min just finding files).',
        'Plan: one shared folder with fixed names for each source.',
        'Do: try it for one week on one report.',
        'Check: time it. 3 h → 2 h 20 min? Errors fewer?',
        'Act: if better, write it down as the standard;',
        '  next round, automate the copy step.',
        '5S: Seiri, delete old drafts; Seiton, one place per file;',
        '  Shitsuke, a 5-minute tidy every Friday.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
