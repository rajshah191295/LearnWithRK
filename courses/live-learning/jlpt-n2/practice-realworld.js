/* JLPT N2 (original) track — "Check yourself" quizzes and Try-it tasks for the Real world lessons.
 * Unofficial practice: every email, notice, article and question is original, written for this track. Names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n2-work-email': {
    quiz: [
      { q: 'Which request is the most polite for a client?', o: ['資料を送ってください。', '資料を送っていただけますか。', '資料を送っていただけないでしょうか。', '資料を送ってほしいです。'], a: 2,
        why: 'The negative question 〜ていただけないでしょうか is the softest request form.' },
      { q: 'Where should the purpose (用件) of a business email go?', o: ['Right after the greeting and your name', 'At the very end', 'In the signature', 'Only in a second email'], a: 0,
        why: 'After 挨拶 and 名乗り, say why you are writing: 〜の件でご連絡いたしました.' },
      { q: 'In a meeting you disagree with a client. Which is best?', o: ['それは違います。', 'その案はだめだと思います。', 'その点については、もう少し検討が必要ではないでしょうか。', '反対です。'], a: 2,
        why: 'A soft question ending (〜ではないでしょうか) disagrees without confronting.' },
      { q: 'What does 「一度社内で検討して、改めてご連絡いたします」 do?', o: ['Accepts the offer', 'Refuses the offer', 'Buys time to discuss internally', 'Asks for a discount'], a: 2,
        why: 'It promises a reply after internal discussion instead of deciding on the spot.' }
    ],
    tryit: {
      task: '<b>Write a short email.</b> You are 林 from サクラ電機. Ask 山本様 at 東和工業 to send the quote (見積書) by Friday. Use all eight parts.',
      hint: '宛名 → いつもお世話になっております → 名乗り → 〜の件でご連絡いたしました → お手数ですが…いただけないでしょうか → 結び → 署名. Skip the apology if you cause no trouble.',
      solution: '東和工業株式会社\n山本様\n\nいつもお世話になっております。\nサクラ電機の林です。\n\n先日ご相談した部品の見積書の件でご連絡いたしました。\nお手数ですが、今週金曜日までにお送りいただけないでしょうか。\n\nどうぞよろしくお願いいたします。\n\nサクラ電機株式会社 購買部 林 まゆ',
      lang: 'notes'
    }
  },
  'n2-internal-notice': {
    quiz: [
      { q: 'What does 社員各位 mean?', o: ['To the president', 'To all staff', 'To new staff only', 'From all staff'], a: 1,
        why: '各位 = to everyone (respectful); 社員各位 = to all employees.' },
      { q: 'A notice says 「申請書を15日までに提出すること。」 What is it?', o: ['A suggestion', 'An instruction you must follow', 'A question', 'A past event'], a: 1,
        why: 'A sentence ending in 〜こと in a notice is a rule or instruction.' },
      { q: '「対象：全社員（パート社員を除く）」 — who is <b>not</b> included?', o: ['Managers', 'New staff', 'Part-time staff', 'Nobody'], a: 2,
        why: '〜を除く = excluding.' },
      { q: 'What usually comes right after ただし?', o: ['A greeting', 'An exception or condition', 'The sender', 'The title'], a: 1,
        why: 'ただし introduces an exception: read it carefully, it may apply to you.' }
    ],
    tryit: {
      task: '<b>Read this original notice.</b> 「社員各位　下記のとおり、健康診断を実施します。記　1. 日時：6月10日（水）　2. 対象：全社員　3. 前日21時以降は食事をしないこと。ただし、水は飲んでもよい。以上」 Answer: who, when, and what must you do?',
      hint: 'Look after 記: 日時, 対象, then the こと sentence and the ただし line.',
      solution: 'Who: all staff. When: Wednesday 10 June.\nMust do: no food after 21:00 the night before (〜こと).\nException: water is allowed (ただし).',
      lang: 'notes'
    }
  },
  'n2-summary': {
    quiz: [
      { q: 'Which part of an article usually belongs in a summary?', o: ['A quote from one resident', 'The writer’s claim', 'A list of examples', 'The date of the interview'], a: 1,
        why: 'Keep the trend and the claim; cut examples and quotes.' },
      { q: 'Why write 筆者は〜と述べている in a summary?', o: ['It sounds longer', 'It shows the view is the writer’s', 'It is the past tense', 'It adds your opinion'], a: 1,
        why: 'A summary reports the writer’s view, not yours.' },
      { q: 'Which is <b>not</b> a good summary habit?', o: ['Reading the first sentence of each paragraph', 'Copying the last sentence word for word', 'Keeping key nouns', 'Writing in である style'], a: 1,
        why: 'Copying is not summarising: restate the idea in your own words.' },
      { q: 'A sentence ends with 〜必要がある. What role does it usually play?', o: ['Data', 'Example', 'The writer’s claim', 'A quote'], a: 2,
        why: '〜必要がある, 〜べきだ and 〜のではないか usually carry the claim.' }
    ],
    tryit: {
      task: '<b>Summarise in one sentence (≤ 80 characters).</b> 「駅前の商店街では、閉店する店が増えている。客の多くが郊外の大型店に移ったためだ。例えば、50年続いた本屋も昨年閉店した。商店街を守るには、地域の人が積極的に利用することが大切だと筆者は考える。」',
      hint: 'Keep: shops closing, the reason, the claim. Cut: the bookshop example. End with と筆者は述べている.',
      solution: '客が郊外の大型店に移り、駅前商店街では閉店が増えているため、地域の人が積極的に利用することが大切だと筆者は述べている。',
      lang: 'notes'
    }
  },
  'n2-interview': {
    quiz: [
      { q: 'In a spoken interview, how do you say “your company”?', o: ['貴社', '御社', 'あなたの会社', '弊社'], a: 1,
        why: '御社 in speech; 貴社 in writing; 弊社 is your own company.' },
      { q: 'What is the best order for an answer?', o: ['理由 → 結論 → 貢献 → 具体例', '具体例 → 理由 → 結論 → 貢献', '結論 → 理由 → 具体例 → 貢献', '貢献 → 具体例 → 結論 → 理由'], a: 2,
        why: 'Conclusion first, then the reason, a concrete example, and what you will contribute.' },
      { q: 'Which ending sounds right in an interview?', o: ['〜って感じです。', '〜と考えております。', '〜みたいな。', '〜かなと。'], a: 1,
        why: '〜と考えております is calm and humble; the others are casual.' },
      { q: 'What makes the example 「消費電力を15%減らす改良に取り組みました」 strong?', o: ['It is long', 'It has a concrete number and action', 'It uses 御社', 'It is about the future'], a: 1,
        why: 'A specific action with a number makes the claim believable.' }
    ],
    tryit: {
      task: '<b>Answer 「あなたの強みは何ですか。」</b> in three sentences: the strength, a real episode (with a number if you can), and how you will use it at work.',
      hint: '私の強みは〜です。〜の時、〜しました。入社後は、この〜を生かして、〜したいと考えております。',
      solution: '私の強みは計画性です。\n大学の文化祭では、30人のチームのスケジュールを管理し、準備を予定より一週間早く終えました。\n入社後は、この計画性を生かして、プロジェクトを期限内に進めたいと考えております。',
      lang: 'notes'
    }
  }
});
