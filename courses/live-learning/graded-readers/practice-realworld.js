/* Japanese Through Stories track: "Check yourself" quizzes and Try-it tasks for the Real world lessons.
 * Unofficial practice: every sentence and question is original. Companies, shops and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gr-pro-deadline': {
    quiz: [
      { q: 'What does 相談 in 報連相 mean?', o: ['Reporting results after the work is done', 'Asking for advice before a problem grows', 'Sharing a meeting time with the team', 'Apologising to a client'], a: 1,
        why: '報告 = report, 連絡 = inform, 相談 = consult: ask early, while there is time to act.' },
      { q: 'When was the best moment for Chen to consult the manager?', o: ['On Monday, after the new deadline', 'Never: he should solve it alone', 'On Thursday, when the figures did not arrive', 'On Friday afternoon'], a: 2,
        why: 'As soon as he knew the figures were late. On Thursday the manager could still call the client.' },
      { q: 'What does ところが signal in line 2?', o: ['Something unexpected goes wrong', 'A list of reasons', 'A polite request', 'The end of the story'], a: 0,
        why: 'ところが = however, introducing an unexpected development.' },
      { q: 'In 締め切りを月曜日に延ばしてもらった, who did the favour of extending it?', o: ['Chen', 'The manager, for himself', 'Nobody: it extended itself', 'The client'], a: 3,
        why: 'The manager asked, and the client did the favour; もらう shows the manager’s side received it.' }
    ],
    tryit: {
      task: '<b>Write the message Chen should have sent.</b> It is Thursday evening. Write a short, polite chat message to the section manager that reports the problem and asks for advice (相談).',
      hint: 'Open with the topic (〜の件で), state the fact, say what you have done, then ask. Polite です・ます.',
      solution: '課長、お疲れさまです。金曜日締め切りの見積書の件で、ご相談があります。取引先からの数字がまだそろっておらず、明日までに完成するのが難しい状況です。先方には本日二回確認の連絡をしました。締め切りの調整について、ご相談させていただけますか。 — Hello. I would like to consult you about the quote due Friday. The client’s figures are still not all in, so finishing by tomorrow will be difficult. I contacted them twice today. Could I discuss adjusting the deadline with you?',
      lang: 'notes'
    }
  },
  'gr-pro-sweet-shop': {
    quiz: [
      { q: 'Using the lesson’s figures, by about how much did total monthly sales fall after the store opened?', o: ['About 25%', 'About 14%', 'About 50%', 'They did not fall'], a: 1,
        why: 'From 180 to 155 (¥10,000): a fall of 25, which is 25 / 180 ≈ 14%.' },
      { q: 'What does むしろ mean in 注文はむしろ増えていた?', o: ['Rather, on the contrary', 'Slowly', 'Again', 'Only'], a: 0,
        why: 'むしろ reverses the expectation: orders were not falling but actually rising.' },
      { q: 'Six months later sales are 55 (weekday) + 125 (weekend). What is true?', o: ['Weekday sales went back up', 'Total sales are lower than before the store', 'The total is back to 180 with a new mix', 'Weekend sales fell'], a: 2,
        why: '55 + 125 = 180, the old total, but most of it now comes from weekends.' },
      { q: 'Which word means customer traffic, how many people come to a shop?', o: ['売上', '贈答', '水準', '客足'], a: 3,
        why: '客足 = foot traffic. 売上 = sales, 贈答 = gift-giving, 水準 = level.' }
    ],
    tryit: {
      task: '<b>Write the next chapter.</b> In three or four plain-style lines, continue Tsubaki-ya’s story: online orders start, and something new happens. Use one data word (増える / 減る), <b>むしろ</b> or <b>そこで</b>, and keep any numbers consistent.',
      hint: 'Give one number and make sure it fits what came before (for example a share of the 180 total).',
      solution: 'ネット注文は、最初の月は売上の一割ほどだった。ところが、年末になると注文が三倍に増えた。そこで美咲は、近所の大学生を二人アルバイトに雇うことにした。店の前には、また少しずつ人が集まるようになった。 — Online orders were about a tenth of sales in the first month. But at the year end, orders tripled. So Misaki decided to hire two local university students part-time. Little by little, people began to gather in front of the shop again.',
      lang: 'notes'
    }
  },
  'gr-pro-write-story': {
    quiz: [
      { q: 'A 150-word draft has 3 words the readers do not know. What is its known-word coverage?', o: ['92%', '95%', '98%', '100%'], a: 2,
        why: '(150 − 3) / 150 = 0.98, so 98%.' },
      { q: 'Which change lowers the level of a sentence the most?', o: ['Adding more kanji', 'Splitting one long sentence into short ones with level grammar', 'Using 〜における instead of 〜で', 'Removing all furigana'], a: 1,
        why: 'Short sentences with target-level grammar help most; manual-style grammar keeps a text hard even with easy words.' },
      { q: 'Why repeat 火事のときは in the story?', o: ['Repetition teaches the key phrase without a glossary', 'To make the story longer', 'Because Japanese requires it', 'To sound more formal'], a: 0,
        why: 'Meeting a new word several times in context is how graded readers teach it.' },
      { q: 'What is the last step before you hand out the story?', o: ['Translate it into English', 'Add more N2 grammar', 'Print it in a larger font', 'Test it with two or three real readers at the target level'], a: 3,
        why: 'Real readers show you what they misread; then fix it.' }
    ],
    tryit: {
      task: '<b>Rewrite for N4.</b> Turn this manual sentence into two or three short N4 sentences for new staff: 「客室清掃終了後は、必ず施錠を確認し、鍵をフロントへ返却すること。」',
      hint: 'One idea per sentence: finish cleaning → check the lock → return the key. Use です・ます and 〜たら or 〜てから.',
      solution: '部屋のそうじが終わったら、かぎがかかっているか、かならず見てください。それから、かぎをフロントに返してください。 — When you finish cleaning a room, always check that it is locked. Then return the key to the front desk. (Original: “After guest-room cleaning is complete, always confirm the room is locked and return the key to the front desk.”)',
      lang: 'notes'
    }
  }
});
