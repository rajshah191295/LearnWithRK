/* Japanese Conversation Scenes track: "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Every sentence and question is original. Health and paperwork items are general education, not advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cs-clinic': {
    quiz: [
      { q: 'How do you say “I’ve had a fever since yesterday”?', o: ['昨日から熱があります。', '昨日まで熱が痛いです。', '昨日に熱が出ました。', '昨日から熱がいます。'], a: 0,
        why: 'Time word + から (since), and a fever “exists”: 熱があります. 痛い is for pain; いる is for living things.' },
      { q: 'Which symptom uses the verb 出る (to come out)?', o: ['熱', 'せき', '頭', '気分'], a: 1,
        why: 'せきが出ます (I have a cough). 熱がある, 頭が痛い, 気分が悪い use other words.' },
      { q: 'In the lesson the fee was 4,000円 and the patient paid 30%. How much did the patient pay?', o: ['400円', '1,000円', '1,200円', '2,800円'], a: 2,
        why: '4,000 × 0.3 = 1,200円. The remaining 2,800円 is paid by the insurance. (Example; check your own insurer.)' },
      { q: 'At the pharmacy you hear 「1日3回、食後に飲んでください。」 When do you take the medicine?', o: ['Three times a day, before meals', 'Once a day, after three meals', 'Three times a day, after meals', 'Every three days, with food'], a: 2,
        why: '1日3回 = three times a day; 食後 = after meals (食前 would be before meals).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have had a sore throat and a cough for two days, and no fever. Write what you say to the doctor after 「どうしましたか。」, and answer 「熱はありますか。」',
      hint: 'Start with the time: 二日前から. Join two symptoms with the て form: のどが痛くて、せきが出ます. Answer the fever question with いいえ.',
      solution: '二日前からのどが痛くて、せきが出ます。 — 熱はありますか。 — いいえ、熱はありません。 (Two days ago my throat started hurting and I have a cough. No fever.) General education, not medical advice.',
      lang: 'notes'
    }
  },
  'cs-city-office': {
    quiz: [
      { q: 'You have just moved into a new city. Which notice do you file at the new city office?', o: ['転出届', '転入届', '住民票', '婚姻届'], a: 1,
        why: '転入届 is the moving-in notice. 転出届 goes to the city you leave; 住民票 is a certificate you can request.' },
      { q: 'Within how many days of moving should the moving-in notice usually be filed?', o: ['7 days', '14 days', '30 days', '3 months'], a: 1,
        why: 'The usual rule is within 14 days of the move. Check your city’s official site, since procedures can change.' },
      { q: 'You did not catch what the clerk said. What is the most helpful reply?', o: ['わかりません。', 'はい、はい。', 'すみません、もう一度ゆっくりお願いします。', 'それ、何？'], a: 2,
        why: 'It is polite and tells the clerk exactly what helps: once more, slowly.' },
      { q: 'On a form, what does フリガナ ask for?', o: ['Your signature', 'Your name in katakana', 'Your date of birth', 'Your previous address'], a: 1,
        why: 'フリガナ (furigana) is the reading of your name, written in katakana on most forms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You need a 住民票 (certificate of residence) for a new job. Write what you say at the information desk, and how you ask what a word on the form means.',
      hint: '住民票がほしいんですが or 住民票を取りたいんですが, どの窓口ですか. For a word: 「〜」はどういう意味ですか.',
      solution: 'すみません、住民票を取りたいんですが、どの窓口ですか。 — 1階の3番窓口です。番号札を取ってお待ちください。 — (at the counter) すみません、「使用目的」はどういう意味ですか。 — 何に使うか、という意味です。 — じゃあ、「就職」と書きます。',
      lang: 'notes'
    }
  },
  'cs-returns': {
    quiz: [
      { q: 'What is the difference between 交換 and 返品?', o: ['交換 is a refund; 返品 is a swap', '交換 is a swap for another item; 返品 is a return for a refund', 'They mean the same', '交換 is for food; 返品 is for clothes'], a: 1,
        why: '交換 (kōkan) = exchange for another item; 返品 (henpin) = return the item, usually for a refund.' },
      { q: 'Which opening sounds like a request for help rather than a complaint?', o: ['返品！', '返品したいです！', '昨日買ったんですが、サイズが合わなかったんです。', 'このお店、だめですね。'], a: 2,
        why: 'Plain form + んですが explains the situation and leaves room for the staff to help.' },
      { q: 'An item costs 3,000円 before tax, taxed at 10%. What does the receipt show as the total?', o: ['3,010円', '3,100円', '3,240円', '3,300円'], a: 3,
        why: '3,000 + 10% (300) = 3,300円 tax included (税込).' },
      { q: 'On a 領収書, what is the 宛名?', o: ['The shop’s name', 'The name it is made out to', 'What the purchase was for', 'The date'], a: 1,
        why: '宛名 (atena) is who the receipt is made out to; 但し書き says what it was for.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A pair of headphones you bought last week does not switch on. Write what you say to the shop staff to ask for an exchange, and then ask for a 領収書 made out to your company, “Hoshizora Tech”.',
      hint: 'Explain with 先週これを買ったんですが、電源が入らないんです. Ask 交換できますか. For the receipt: 領収書をお願いできますか. 宛名は「株式会社ホシゾラテック」で.',
      solution: 'すみません、先週これを買ったんですが、電源が入らないんです。交換できますか。 — レシートはお持ちですか。 — はい、これです。 — (after) 領収書をお願いできますか。宛名は「株式会社ホシゾラテック」でお願いします。',
      lang: 'notes'
    }
  }
});
