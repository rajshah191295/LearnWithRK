/* Japanese Conversation Scenes track: "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Every sentence and question is original, written for this track. Names, shops and prices are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cs-restaurant': {
    quiz: [
      { q: 'Staff ask 「何名様ですか。」 You are a group of two. What do you say?', o: ['二つです。', '二名様です。', '二人です。', 'ににんです。'], a: 2,
        why: 'People are counted with 人, and two is irregular: 二人 (futari). 名様 is the staff’s polite word; you do not use 様 about yourself.' },
      { q: 'How do you order one gyoza and two beers?', o: ['餃子を一つとビールを二つください。', '餃子が一つとビールが二つあります。', '餃子を一人とビールを二人ください。', '一つ餃子、二つビールにください。'], a: 0,
        why: 'Item を number, join items with と, end with ください. 一人・二人 count people, not dishes.' },
      { q: 'In the lesson, the order was soy ramen 900円, miso ramen 950円, gyoza 400円 and a draft beer 550円. What is the bill?', o: ['2,700円', '2,800円', '2,850円', '3,080円'], a: 1,
        why: '900 + 950 + 400 + 550 = 2,800円. Menu prices include tax (税込), so no tax is added on top.' },
      { q: 'You have finished eating at a casual ramen shop. What is the usual way to pay?', o: ['Leave the money and a tip on the table.', 'Wait at the table until staff bring a card machine.', 'Take the slip to the register by the door and say お会計お願いします.', 'Pay the next time you visit.'], a: 2,
        why: 'In most casual places you pay at the register (レジ). There is no tipping in Japan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You enter a family restaurant with two friends. Write the short exchange: answer how many people, ask for a recommendation, order three dishes, and ask for the bill.',
      hint: 'You are three: 三人. Ask おすすめは何ですか, choose with 〜にします or 〜をください, and use お会計お願いします at the end.',
      solution: 'Staff: 何名様ですか。 — You: 三人です。 — You: おすすめは何ですか。 — Staff: ハンバーグが人気です。 — You: じゃあ、ハンバーグを二つとカレーを一つください。 — (later) You: お会計お願いします。カードは使えますか。 — (leaving) ごちそうさまでした。',
      lang: 'notes'
    }
  },
  'cs-shopping': {
    quiz: [
      { q: 'A shop assistant is holding a bag near herself. You want to know its price. What do you say?', o: ['これはいくらですか。', 'それはいくらですか。', 'あれはいくらですか。', 'どれはいくらですか。'], a: 1,
        why: 'The bag is near the listener, so it is それ. これ is near you, あれ is far from both.' },
      { q: 'At the convenience store you are asked 「袋はご利用ですか。」 You don’t need a bag. What is the clearest answer?', o: ['大丈夫です。', 'はい、大丈夫です。', 'いいえ、大丈夫です。', 'はい、お願いします。'], a: 2,
        why: 'A bare 大丈夫です can sound like yes or no. いいえ、大丈夫です is a clear, polite “no, thank you”.' },
      { q: 'Which sentence asks for a bigger one?', o: ['もう少し大きいはありますか。', 'もう少し大きいのはありますか。', 'もう少し大きくてありますか。', 'もう少し大きいをください。'], a: 1,
        why: 'An adjective needs の (“one”) to stand for a thing: 大きいの = a bigger one.' },
      { q: 'You want to try on a jacket. What do you ask?', o: ['試着してもいいですか。', '試着してください。', '試着しましょうか。', '試着しなくてもいいですか。'], a: 0,
        why: '〜てもいいですか asks permission. 試着してください would tell the staff to try it on.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You see a sweater you like, but it is too small and you want it in black. Write what you say to the assistant, from the price question to buying it.',
      hint: 'これはいくらですか → もう少し大きいのはありますか → 黒いのはありますか → これをください. Add 試着してもいいですか if you like.',
      solution: 'すみません、これはいくらですか。 — 3,300円です。 — もう少し大きいのはありますか。黒いのがいいんですが。 — はい、こちらです。 — 試着してもいいですか。 — (after) じゃあ、これをください。 — 袋はご利用ですか。 — いいえ、大丈夫です。',
      lang: 'notes'
    }
  },
  'cs-station': {
    quiz: [
      { q: 'What does 港中央行き mean on a departure board?', o: ['Leaves from Minato-Chuo', 'Bound for Minato-Chuo', 'Stops at every station to Minato-Chuo', 'Minato-Chuo exit'], a: 1,
        why: '〜行き (-yuki) means “bound for”: the train’s final destination.' },
      { q: 'Your station is small. Which train type is always safe to take?', o: ['特急', '急行', '快速', '各駅停車'], a: 3,
        why: '各駅停車 (also called 普通) stops at every station. Faster types skip some stops.' },
      { q: 'How do you ask whether this train stops at Sakuradai?', o: ['この電車は桜台に止まりますか。', 'この電車は桜台を乗り換えますか。', 'この電車は桜台行きですか。', 'この電車は桜台で降りますか。'], a: 0,
        why: '止まりますか checks the stop. 桜台行きですか asks if Sakuradai is the final destination, a different question.' },
      { q: 'The announcement says 「まもなく、2番線に電車が参ります。」 What does it mean?', o: ['The train on platform 2 has left.', 'A train is arriving shortly on platform 2.', 'Platform 2 is closed.', 'Please change trains at platform 2.'], a: 1,
        why: 'まもなく = shortly, 2番線 = platform 2, 参ります = (humbly) is coming.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You need to get to Kitayama (a fictional station) for a meeting. Ask station staff: which platform, whether the rapid train stops there, and where to change if needed.',
      hint: 'Open with 北山に行きたいんですが. Then 何番線ですか, 快速は北山に止まりますか, どこで乗り換えますか.',
      solution: 'すみません、北山に行きたいんですが、何番線ですか。 — 3番線です。 — 快速は北山に止まりますか。 — いいえ、各駅停車に乗ってください。 — 乗り換えはありますか。 — いいえ、乗り換えはありません。 — ありがとうございます。',
      lang: 'notes'
    }
  }
});
