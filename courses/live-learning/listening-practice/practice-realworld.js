/* Japanese Listening Practice track: "Check yourself" quizzes and Try-it tasks for the Real world lessons.
 * Every sentence and question is original, written for this track. Not JLPT material.
 * People, companies, dates and amounts are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'team-meeting': {
    quiz: [
      { q: 'A developer says 「リリースを二十二日に変更したいと考えています」. How do you record it in the minutes?', o: ['Decision: release on the 22nd', 'Proposal: move the release to the 22nd (to be decided)', 'Release cancelled', 'Nothing; it is just an opinion'], a: 1,
        why: '〜と考えています presents a proposal. It becomes a decision only when the manager agrees.' },
      { q: 'Testing was planned for one week and now takes two. The release was on 15 January. If nothing else changes, when is the new release?', o: ['22 January', '16 January', '29 January', '15 January'], a: 0,
        why: 'Testing slips by exactly one week, so the release moves one week: from the 15th to the 22nd.' },
      { q: 'The manager says 「林さん、お願いできますか」 and Hayashi answers 「承知しました」. What happened?', o: ['Hayashi refused a task', 'Hayashi asked a question', 'The meeting ended', 'A task was given and accepted'], a: 3,
        why: 'お願いできますか gives a task; 承知しました is the formal “certainly, I will”.' },
      { q: 'What does 今日中に mean as a deadline?', o: ['Tomorrow morning', 'Within this week', 'Before the end of today', 'At noon today'], a: 2,
        why: '〜中に (じゅうに) means “within”: 今日中に is before today ends. 今週中に would be within this week.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short meeting script (six lines, three people) about a delayed delivery. Include a status with a cause, a proposal with 〜と考えています, and two tasks with owners and deadlines. Then write the minutes in four lines.',
      hint: 'Use the structure status → cause → proposal → decision → tasks. Mark each task with お願いできますか / 承知しました and a deadline with 〜までに or 今日中に.',
      solution: 'Minutes: Status: 部品の納品が三日遅れ (仕入れ先の工場の停止) / Decision: 出荷を5日から8日に変更 / Action 1: 山本: お客様に連絡 · 今日中 / Action 2: 小川: 仕入れ先に確認 · 金曜まで',
      lang: 'notes'
    }
  },
  'client-call': {
    quiz: [
      { q: 'A client says 「できれば、チャット機能もあると助かります」. How should you list the chat feature?', o: ['Must', 'Out of scope', 'Deadline', 'Nice to have'], a: 3,
        why: 'できれば (if possible) and 助かります (it would help) mark a wish, not a condition.' },
      { q: 'The budget is 上限三百万円. What is the most you should propose?', o: ['3,000,000 yen', '300,000 yen', '30,000,000 yen', '3,000 yen'], a: 0,
        why: '三百万 = 300 × 万 (10,000) = 3,000,000 yen. 上限 means upper limit.' },
      { q: 'A Japanese client asks for go-live 「年度内」. What is the safest action?', o: ['Assume 31 December', 'Assume 31 March, and confirm the exact date with the client', 'Assume any time this calendar year', 'Ignore it; it is not a deadline'], a: 1,
        why: 'Many Japanese companies end their fiscal year in March, so 年度内 often means by 31 March. Not every company does, so confirm the date.' },
      { q: 'Why read the requirements back using the client’s own priority words?', o: ['It is shorter', 'It sounds more polite only', 'It checks both the items and their priority in one step', 'Clients expect English terms'], a: 2,
        why: 'Saying 必須 and 可能であれば back lets the client correct either the item or its priority before you write the proposal.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client says: 「会員登録は必須です。ポイント機能は、できれば欲しいですね。公開は十月までに、予算は上限五百万円でお願いします。」 Write the requirement sheet (item, priority, heard as) and your read-back in Japanese.',
      hint: 'Four lines: two features with their priority words, one deadline, one budget. Convert 五百万円 to digits.',
      solution: 'Sheet: 会員登録 · Must · 必須 / ポイント機能 · Nice to have · できれば / 公開 · Deadline: 10月末まで · までに / 予算 · Up to 5,000,000円 · 上限. Read-back: 確認させてください。会員登録は必須、ポイント機能は可能であれば、公開は十月まで、ご予算は五百万円まで、でよろしいでしょうか。',
      lang: 'notes'
    }
  },
  'support-call': {
    quiz: [
      { q: 'A customer says 「届いた服のサイズが違っていたんですけど…」 and stops. What should you say first?', o: ['ご注文番号は？', 'サイズを確認しましたか。', '大変申し訳ございません。', 'それはお客様のミスです。'], a: 2,
        why: 'The trailing けど carries a complaint. Apologise first; questions come after.' },
      { q: 'Today is Monday. The customer will be home しあさって. Which day is that?', o: ['Thursday', 'Wednesday', 'Tuesday', 'Friday'], a: 0,
        why: 'あさって is +2 days (Wednesday) and しあさって is +3 days: Thursday.' },
      { q: 'Four plates were ordered and two arrived broken. The customer wants an exchange. How many plates do you send?', o: ['Four', 'Six', 'One', 'Two'], a: 3,
        why: 'Only the broken plates are exchanged: two new plates.' },
      { q: 'What does 午前中 mean for a delivery slot?', o: ['At exactly noon', 'In the morning, before noon', 'In the afternoon', 'Any time today'], a: 1,
        why: '午前 is a.m.; 午前中 is “during the morning”, before 12:00.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a support call (eight lines) for a fictional online shop: a customer received the wrong colour of a bag. Include an apology before the first question, an order number read back, a choice of refund or exchange, and a delivery time with one self-correction. Then fill the five-slot ticket.',
      hint: 'Keep the order: feeling → order number → problem detail → wish → time → read-back.',
      solution: 'Ticket: Order: B-31058 / Item: バッグ (黒) × 1 / Problem: 色違い (茶色が届いた) / Wish: 交換 / Delivery: 明日… いや、あさっての夜 (19–21時). Key lines: 大変申し訳ございません。ご注文番号をお願いできますか。… 返金と交換、どちらがよろしいでしょうか。… かしこまりました。黒のバッグを、あさっての夜にお届けします。',
      lang: 'notes'
    }
  }
});
