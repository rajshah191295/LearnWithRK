/* Japanese Listening Practice track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every sentence and question is original, written for this track. Not JLPT material. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'changed-plans': {
    quiz: [
      { q: 'You hear 「会議室は2階の…いや、4階です」. Where is the meeting?', o: ['2nd floor', 'Both floors', '4th floor', 'Not decided yet'], a: 2,
        why: 'いや corrects what came just before. The value after it, 4階, replaces 2階.' },
      { q: 'What does 「資料は紙じゃなくて、PDFでお願いします」 ask you to do?', o: ['Send it as a PDF', 'Bring it on paper', 'Send both paper and PDF', 'Do not send anything'], a: 0,
        why: 'X じゃなくて Y means “not X, but Y”. The request is for Y: a PDF.' },
      { q: 'The team lead says 「参加者は八人と言いましたが、やっぱり十人になりました」. How many people will come?', o: ['8', '18', 'Between 8 and 10', '10'], a: 3,
        why: '〜と言いましたが flags the earlier number, and やっぱり brings the change: ten people.' },
      { q: 'At the end of a call with many corrections, what should you read back?', o: ['Every value you heard, in order', 'Only the final values', 'Only the first values', 'Nothing; corrections are rare'], a: 1,
        why: 'Reading back only the final values checks your memo without bringing the old values back into play.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short message (four lines) in which a speaker corrects three facts about an event: the day, the time and the place, each with a different signal (違った, いや, じゃなくて or やっぱり). Then write a one-line read-back with only the final values.',
      hint: 'Put the wrong value first, then the signal, then the right value. The read-back starts with 確認します.',
      solution: '歓迎会は木曜日…あ、違った、金曜日です。時間は六時、いや、六時半からです。場所は駅前の店じゃなくて、会社の近くの店です。→ 確認します。金曜日、六時半から、会社の近くの店ですね。',
      lang: 'notes'
    }
  },
  'indirect-no': {
    quiz: [
      { q: 'You invite a colleague and hear 「土曜日はちょっと…」. What is the best reply?', o: ['Why? What are you doing?', 'Then how about Saturday afternoon?', 'Please think about it again.', 'そうですか。じゃあ、また今度。'], a: 3,
        why: 'ちょっと… is a soft no. Accept it at once and leave the door open; asking why or pushing makes it awkward.' },
      { q: 'A client says 「予算的に少し厳しいかもしれません」. What does it most likely mean?', o: ['The price is probably too high', 'The client will pay a little more', 'The budget is not decided yet', 'The client needs a discount of exactly 10%'], a: 0,
        why: '厳しい (tough) in a business reply usually means “not possible as it is”. The polite かもしれません softens it.' },
      { q: 'Which reply shows real interest after 「社内で検討します」?', o: ['A long silence', '「では、来週の水曜に、部長も入れてもう一度お話しできますか」', '「考えておきます」', '「そうですね…」'], a: 1,
        why: 'A concrete next step (a date and a person) shows real interest. Silence or vague phrases usually lean toward no.' },
      { q: 'Which phrase is the clearest yes?', o: ['考えておきます', '検討します', 'ぜひ！', 'ちょっと…'], a: 2,
        why: 'ぜひ (by all means) is a clear yes. The others range from unclear to no.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You proposed a new tool to another team and the lead replied 「なるほど…。今は少し時期的に難しいかもしれませんね。一度、持ち帰って検討します」. Write (1) what the clues tell you, and (2) a polite follow-up message in Japanese that tests for a next step.',
      hint: 'Look for the hesitation, the soft word and whether any date or name was offered. Then offer something small and specific.',
      solution: '(1) なるほど… (hesitation), 難しいかもしれません (soft no), 検討します with no date → likely no for now. (2) ありがとうございます。もしよろしければ、来月あらためて十五分ほどお時間をいただけないでしょうか。資料もお送りしておきます。',
      lang: 'notes'
    }
  },
  'keigo-who': {
    quiz: [
      { q: 'Your manager tells a client 「明日、こちらから伺います」. Who is visiting whom?', o: ['The client visits your office', 'Your side visits the client', 'Nobody; it is a phone call', 'The manager’s boss visits the manager'], a: 1,
        why: '伺う is humble: the speaker’s side acts. こちらから (from our side) confirms it.' },
      { q: 'A colleague says 「部長がそうおっしゃいました」. Who said it?', o: ['The department head', 'The colleague', 'You', 'A customer'], a: 0,
        why: 'おっしゃる is the honorific “say”, used for someone respected: here 部長.' },
      { q: 'What is the difference between お待ちになりますか and お待ちします?', o: ['None; both mean “I will wait”', 'The first is past, the second is future', 'Both mean “please wait”', 'The first asks if they will wait; the second says I will wait'], a: 3,
        why: 'お〜になる is honorific (they act); お〜する is humble (I act).' },
      { q: 'At reception you hear 「ただいま田中が参ります」. Who is Tanaka?', o: ['A visitor', 'A customer’s boss', 'A member of the receptionist’s company', 'The receptionist’s client'], a: 2,
        why: '参る is humble and 田中 has no さん: both show that Tanaka is on the receptionist’s side.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a five-line exchange at a hotel front desk with no spoken subjects. Use at least two honorific verbs and two humble verbs. Then list each keigo verb and who does the action.',
      hint: 'The guest’s actions take honorific forms (いらっしゃる, お〜になる). The hotel’s actions take humble forms (お〜する, 参る, いたす).',
      solution: 'Staff: いらっしゃいませ。ご予約はいただいておりますか。 Guest: はい、佐々木で予約しております。 Staff: お待ちしておりました。こちらにお名前をご記入ください。お部屋までご案内いたします。 → いただいております (hotel, humble), 予約しております (guest, humble about himself), お待ちしておりました (hotel), ご記入ください (guest), ご案内いたします (hotel).',
      lang: 'notes'
    }
  }
});
