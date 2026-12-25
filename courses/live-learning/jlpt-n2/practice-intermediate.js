/* JLPT N2 (original) track — "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Unofficial practice: every sentence and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n2-bakarika': {
    quiz: [
      { q: '「このアプリは無料な＿＿、広告も一切出ない。」 Which fits?', o: ['どころか', 'ばかりか', 'ばかりに', 'からこそ'], a: 1,
        why: 'Free, and on top of that no ads at all: a second, bigger point → ばかりか. (無料な keeps な before ばかりか.)' },
      { q: 'Which sentence uses どころか correctly?', o: ['彼は英語どころか、フランス語も話せる。', '貯金どころか、毎月赤字だ。', '安いどころか、質もいい。', '雨どころか、傘を持っていこう。'], a: 1,
        why: 'どころか rejects A and states the opposite: far from saving money, I am in the red every month.' },
      { q: 'Which is the best choice for a formal written report?', o: ['〜だけじゃなくて', '〜のみならず', '〜どころか', '〜ばっかり'], a: 1,
        why: 'のみならず is the formal, written “not only”. だけじゃなくて and ばっかり are casual speech.' },
      { q: 'Why is 「資料ばかりか、名刺もお持ちください。」 unnatural?', o: ['名刺 is not a noun', 'ばかりか cannot be followed by a request', 'ばかりか needs な after a noun', 'お持ちください is rude'], a: 1,
        why: 'ばかりか is not used before requests or orders. Say 資料だけでなく、名刺もお持ちください。' }
    ],
    tryit: {
      task: '<b>Write a short review.</b> A fictional hotel, ホテル青空, was cheap, the staff were kind, and breakfast was even free. Write one sentence with ばかりか, and one with どころか about a second hotel where the room was not quiet at all — there was construction noise all night.',
      hint: 'Put the bigger point in B with も / まで. For どころか, A is what you hoped for (静か) and B is the opposite.',
      solution: 'ホテル青空は安いばかりか、スタッフも親切で、朝食まで無料だった。\nもう一つのホテルは、静かどころか、一晩中工事の音がしていた。',
      lang: 'notes'
    }
  },
  'n2-wakedewanai': {
    quiz: [
      { q: '「彼は毎日ジムに通っている。体力があるわけだ。」 What does わけだ add?', o: ['a guess with no evidence', 'a conclusion that follows from the fact', 'a strong denial', 'a duty'], a: 1,
        why: 'わけだ draws the natural conclusion from a known fact: he goes to the gym every day, so no wonder he is fit.' },
      { q: '「日本人がみんな納豆を好きなわけではない。」 means…', o: ['No Japanese person likes natto.', 'Not every Japanese person likes natto.', 'Every Japanese person likes natto.', 'Japanese people must like natto.'], a: 1,
        why: 'わけではない is a partial denial: not all, not always.' },
      { q: 'Your client is waiting. Which is right? 「お客様を待たせる＿＿。」', o: ['わけがない', 'わけではない', 'わけにはいかない', 'わけだ'], a: 2,
        why: 'You can’t, because of duty and manners → わけにはいかない.' },
      { q: 'How does 静か connect to わけがない?', o: ['静かわけがない', '静かなわけがない', '静かのわけがない', '静かだわけがない'], a: 1,
        why: 'わけ is a noun, so a な-adjective keeps な: 静かなわけがない.' }
    ],
    tryit: {
      task: '<b>Soften a disagreement.</b> In a meeting, you don’t oppose a colleague’s plan, but you think the schedule is too tight. Write one polite sentence using わけではありません.',
      hint: 'Start with 反対しているわけではありません, then add the real concern with が and a soft ending (〜と思います / 〜ではないでしょうか).',
      solution: '反対しているわけではありませんが、このスケジュールでは少し厳しいのではないかと思います。',
      lang: 'notes'
    }
  },
  'n2-nichigainai': {
    quiz: [
      { q: 'The train timetable says the next train comes at 8:10. Which fits? 「次の電車は8時10分に来る＿＿。」', o: ['に違いない', 'はずだ', 'に決まっている', 'かもしれない'], a: 1,
        why: 'You know the timetable, so the expectation is based on a plan → はずだ.' },
      { q: 'Which sentence is <b>wrong</b>?', o: ['犯人は彼に違いない。', '彼は今、暇に違いない。', 'あの店は休みだに違いない。', '雨が降ったに違いない。'], a: 2,
        why: 'Nouns and な-adjectives drop だ before に違いない: 休みに違いない.' },
      { q: '「高い服が質がいいとは限らない。」 means…', o: ['Expensive clothes are always good quality.', 'Expensive clothes are never good quality.', 'Expensive clothes aren’t necessarily good quality.', 'Expensive clothes must be good quality.'], a: 2,
        why: 'とは限らない = not necessarily; it denies “always”, not the whole idea.' },
      { q: 'Which ending fits best in a written report?', o: ['原因は設定ミスに決まっている。', '原因は設定ミスだと考えられる。', '原因は設定ミスかもね。', '原因は設定ミスでしょ。'], a: 1,
        why: '〜と考えられる is the neutral written way to state a conclusion; the others are spoken or pushy.' }
    ],
    tryit: {
      task: '<b>Play detective.</b> You come back to the office: the lights are on, there is a warm cup of coffee on Ota-san’s desk, and the coat is gone. Write a conclusion with に違いない, then a sentence with はずだ about the meeting that, according to the schedule, started at 3:00.',
      hint: 'Clues → に違いない (太田さんは少し前までここにいた). A known schedule → はずだ.',
      solution: '太田さんはさっきまでここにいたに違いない。\n予定表によると、会議は三時に始まったはずだ。',
      lang: 'notes'
    }
  },
  'n2-keigo-business': {
    quiz: [
      { q: 'A client will come to your office. Which is correct? 「森様は何時に＿＿か。」', o: ['参ります', '伺います', 'いらっしゃいます', 'おります'], a: 2,
        why: 'The client’s action is raised with 尊敬語: 来る → いらっしゃる. 参る and 伺う are humble (for you).' },
      { q: 'Which is the humble form of 見る, used for your own action?', o: ['ご覧になる', '拝見する', 'お見になる', '見られる'], a: 1,
        why: '拝見する lowers your own action: 資料を拝見しました.' },
      { q: 'A client asks for your manager, 田村部長, who is in a meeting. Which reply is correct?', o: ['田村部長は会議中でいらっしゃいます。', '田村さんは会議に出ていらっしゃいます。', '田村はただいま会議中でございます。', '田村部長様は会議中です。'], a: 2,
        why: 'To an outsider your manager is ウチ: no title, no さん, no 尊敬語. ございます is polite language for the listener.' },
      { q: 'What is wrong with 「先生がおっしゃられました。」?', o: ['nothing', 'it is double keigo', 'おっしゃる is humble', 'it should be 申されました'], a: 1,
        why: 'おっしゃる is already 尊敬語; adding 〜られる makes double keigo. Say おっしゃいました.' }
    ],
    tryit: {
      task: '<b>Fix the email line.</b> Rewrite with correct keigo: 「明日、うちの田村部長が御社に行かれます。資料はもうご覧になりました。」 (You are writing to a client; you read the client’s documents yourself.)',
      hint: 'Your own manager is ウチ: 弊社の田村, humble 伺う. Reading the client’s documents is your action: 拝見する.',
      solution: '明日、弊社の田村が御社に伺います。資料はすでに拝見いたしました。',
      lang: 'notes'
    }
  }
});
