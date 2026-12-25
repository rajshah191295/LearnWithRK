/* Japanese Job Hunting track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lesson data. All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jjh-manners': {
    quiz: [
      { q: 'Your interview is at 14:00. When should you arrive at reception?',
        o: ['13:30, to be safe', '14:00 exactly', 'About 13:50–13:55', '14:05, so they are ready'], a: 2,
        why: '5–10 minutes early is the norm. 30 minutes early makes the staff deal with you before they are ready.' },
      { q: 'You have entered the room and bowed. What do you do next?',
        o: ['Sit down at once', 'Walk to the side of the chair and give your name', 'Shake hands with each interviewer', 'Put your bag on the desk'], a: 1,
        why: 'Stand beside the chair, give your name and 「よろしくお願いいたします」, and wait for 「どうぞおかけください」.' },
      { q: 'What do you say as you enter, as you sit and as you leave?',
        o: ['失礼いたします', 'すみません', 'お疲れ様です', 'ありがとうございます'], a: 0,
        why: '失礼いたします covers all three moments. お疲れ様です is for colleagues, not interviewers.' },
      { q: 'When does the interview really end?',
        o: ['When they say 「以上です」', 'When you stand up', 'When you leave the room', 'When you leave the building'], a: 3,
        why: 'Staff may still see you in the corridor, the lift and at reception. Stay polite until you are outside.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the five things you say, in order, from reception to the door, for an interview at 10:30 with the fictional company 株式会社ミドリ工房.',
      hint: 'Reception (time + name), entering, beside the chair, sitting, and two lines at the end.',
      solution: '1 受付: 「本日10時30分から面接のお約束をいただいております、〇〇と申します。」 2 入室: 「失礼いたします。」 3 椅子の横: 「〇〇と申します。本日はよろしくお願いいたします。」 4 着席: 「失礼いたします。」 5 退室: 「本日はありがとうございました。」 → at the door 「失礼いたします。」',
      lang: 'notes'
    }
  },
  'jjh-questions': {
    quiz: [
      { q: 'How long should a 自己紹介 in an interview be?',
        o: ['About 10 seconds', 'About 1 minute', 'About 3 minutes', 'As long as you like'], a: 1,
        why: 'About one minute: career, one strength and a greeting. Details come in later questions.' },
      { q: 'Which answer to 「転職理由は？」 works best?',
        o: ['「上司と合わなかったからです。」', '「給料が安いからです。」', '「より大きな規模で、性能改善に挑戦したいからです。」', '「特に理由はありません。」'], a: 2,
        why: 'A forward-looking reason shows what you want next. Complaints make the interviewer worry you will complain about them too.' },
      { q: 'How do you answer 「ご自身の弱みは何ですか」?',
        o: ['Say you have no weakness', 'Name a strength as a weakness (“I work too hard”)', 'Change the subject', 'Name a real weakness and how you manage it'], a: 3,
        why: 'A real weakness plus your action shows self-awareness. “No weakness” and fake weaknesses sound rehearsed.' },
      { q: 'At the 逆質問, which question is best in a first interview?',
        o: ['「入社後3か月で期待される役割を教えていただけますか。」', '「特にありません。」', '「残業は全くありませんか。」', '「有給は何日ありますか。」'], a: 0,
        why: 'It shows you picture yourself doing the job. Pay and leave questions are fine later, often through the agency or HR.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your real reason for leaving is “my company gives me no chance to use English or work with overseas teams.” Write a forward-looking 転職理由 in two sentences of Japanese.',
      hint: 'Do not mention what is missing. Say what you want to do, then link it to this company.',
      solution: '「英語を使い、海外のチームと一緒にプロダクトを作る仕事に挑戦したいと考えています。御社は海外拠点との開発が多いと伺い、これまでの経験を活かせると考えました。」',
      lang: 'notes'
    }
  },
  'jjh-online': {
    quiz: [
      { q: 'Where should the main light be in an online interview?',
        o: ['Behind you', 'In front of you', 'Above the camera only, turned off', 'It does not matter'], a: 1,
        why: 'Light in front lights your face. Light behind you (often a window) turns your face into a dark shape.' },
      { q: 'The interview starts at 14:00. When do you join?',
        o: ['14:00 exactly', '13:30', '14:05', 'About 13:55, after testing at 13:50'], a: 3,
        why: 'Test camera and sound about 10 minutes before, join about 5 minutes before.' },
      { q: 'What are the usual parts of an aptitude test such as SPI?',
        o: ['言語, 非言語 and 性格', 'Only an English test', 'A drawing test and a group talk', 'Only a personality test'], a: 0,
        why: 'Verbal (言語), numbers (非言語) and personality (性格). Some companies also add English or other tests.' },
      { q: 'An item costs 2,000 yen. How much is it at 15% off?',
        o: ['300 yen', '1,850 yen', '1,700 yen', '1,500 yen'], a: 2,
        why: '2,000 × (1 − 0.15) = 2,000 × 0.85 = 1,700 yen. 300 yen is the discount, not the price.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your online interview is at 9:30 from home. Write a checklist of six items with times, and the Japanese sentence you will use if the sound cuts out.',
      hint: 'Think place, light, camera, connection, the time you test and the time you join.',
      solution: '9:00 quiet room, plain wall, family told · light in front · laptop raised to eye level · charger in, phone on silent, notifications off · 9:20 test camera and sound · 9:25 join with full name. If the sound cuts out: 「申し訳ございません、音声が途切れてしまったようです。もう一度お願いできますでしょうか。」',
      lang: 'notes'
    }
  }
});
