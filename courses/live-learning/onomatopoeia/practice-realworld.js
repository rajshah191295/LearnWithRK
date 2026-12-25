/* Japanese Onomatopoeia track: "Check yourself" quizzes and Try-it tasks for the Real world lessons.
 * Every sentence and question is original, written for this track. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'onm-register': {
    quiz: [
      { q: 'Which is the best way to write “we are swamped this week” to a client?', o: ['今週はバタバタしてて…', '今週は立て込んでおりまして…', '今週はぎりぎりで…', '今週はサクッと…'], a: 1,
        why: '立て込んでおります is the formal choice. バタバタ is fine with your team and common even in polite mail, but softer.' },
      { q: 'What is the formal partner of ざっくり (roughly) for a quote?', o: ['概算', 'ばっちり', '手短に', '万全'], a: 0,
        why: '概算 (gaisan) is a rough estimate: 概算のお見積もり.' },
      { q: 'Which mimetic word is fine even in a formal email?', o: ['サクッと', 'バタバタ', 'ばっちり', 'しっかり'], a: 3,
        why: 'しっかり (and きちんと, はっきり) are standard: 内容をしっかり確認いたします.' },
      { q: 'Why avoid 「ぎりぎり間に合います」 with a client?', o: ['It is grammatically wrong', 'It is too formal', 'It stresses the risk; say what you will do: 期限までにお送りします', 'It is a sound word'], a: 2,
        why: 'ぎりぎり tells the client it might slip. A clear promise sounds more reliable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this team-chat message for a client email: 「資料はばっちりです！明日の会議でサクッと説明します。」',
      hint: 'Swap ばっちり and サクッと for their formal partners, and use humble verbs (いたします).',
      solution: '資料の準備は整っております。明日の会議で簡潔にご説明いたします。 (The materials are ready. I will explain them briefly at tomorrow’s meeting.)',
      lang: 'notes'
    }
  },
  'onm-copy': {
    quiz: [
      { q: 'Out of 200 comments, 64 use もちもち. What share is that?', o: ['26%', '32%', '64%', '19%'], a: 1,
        why: '64 ÷ 200 = 0.32, so 32%.' },
      { q: 'Group A sold 90 loaves per store per week, group B sold 123. What is the lift?', o: ['+33%', '+27%', '+36.7%', '+123%'], a: 2,
        why: '(123 − 90) ÷ 90 = 0.367: about +36.7%. Dividing by the new number (123) gives 27%, a common mistake.' },
      { q: 'What should the team do next?', o: ['Swap the copy between store groups and test again', 'Roll copy B out to all stores today', 'Drop the test: the numbers are fictional', 'Use サクサク because it sounds nicer'], a: 0,
        why: 'Different stores have different customers. Swapping and repeating shows whether the copy, not the store, made the difference.' },
      { q: 'Testers did not find the bread springy at all. Should the label say もちもち?', o: ['Yes, it sells better', 'Yes, if the price is low', 'Only in English', 'No: the claim must be true, and misleading claims are regulated'], a: 3,
        why: 'Copy must match the product. Japan regulates misleading claims; check the official source (消費者庁).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Bakery (fictional) adds a crisp-crusted melon bread. Tester comments: サクサク 70, ふわふわ 50, other 30. Write a shelf-card line and the share of the top word.',
      hint: 'Add the comments first: 70 + 50 + 30. Then build the line around the top word, with a contrast if it helps.',
      solution: 'Total 150 comments; サクサク is 70 ÷ 150 ≈ 47%.\nLine: 「外はサクサク、中はふわふわのメロンパン」 (crisp outside, fluffy inside). Test it against a plain line before rolling it out.',
      lang: 'notes'
    }
  },
  'onm-manga': {
    quiz: [
      { q: 'What does シーン show in a manga panel?', o: ['A loud crash', 'Silence', 'A sliding door', 'A sparkle'], a: 1,
        why: 'シーン is the manga sign for silence: a “sound” for no sound.' },
      { q: 'Redraw 108 effects at 30 minutes each. How many hours?', o: ['36 h', '108 h', '18.9 h', '54 h'], a: 3,
        why: '108 × 30 = 3,240 minutes; ÷ 60 = 54 hours.' },
      { q: 'Which effects are worth redrawing first?', o: ['The ones that carry the story', 'Every background effect', 'Only the smallest ones', 'None: always gloss'], a: 0,
        why: 'Redrawing is costly, so spend it where the effect matters to the scene. Background effects can be glossed or left.' },
      { q: 'Why keep an SFX glossary?', o: ['It replaces the translator', 'It is required by law', 'So each effect is translated the same way in every chapter', 'To count pages'], a: 2,
        why: 'A glossary keeps choices consistent across chapters and translators.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A 60-page chapter has 300 effects. Plan: redraw 20%, gloss 70%, leave 10%, at 30 and 3 minutes each. How many hours, and which two effects from this lesson would you redraw?',
      hint: 'Counts first: 20% of 300, 70% of 300, 10% of 300. Then minutes ÷ 60.',
      solution: 'Redraw 60 × 30 min = 1,800 min = 30 h; gloss 210 × 3 min = 630 min = 10.5 h; leave 30 = 0 h. Total 40.5 h.\nRedraw ガラッ (the door opens at a key moment) and ドキッ (the story turns on it); gloss シーン; leave キラキラ.',
      lang: 'notes'
    }
  }
});
