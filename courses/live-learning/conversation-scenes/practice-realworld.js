/* Japanese Conversation Scenes track: "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Every sentence and question is original. Companies, prices and rules are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cs-client-dinner': {
    quiz: [
      { q: 'Where should the main client guest sit in a private room?', o: ['Nearest the door', 'Farthest from the door (上座)', 'Next to the host, by the door', 'Anywhere; seating does not matter'], a: 1,
        why: 'The 上座 is the seat farthest from the door. The most junior host sits nearest the door (下座).' },
      { q: 'In the lesson, the course was 6,000円 and drinks 2,000円 a head for four people. What was the total?', o: ['24,000円', '28,000円', '32,000円', '40,000円'], a: 2,
        why: '(6,000 + 2,000) × 4 = 32,000円, which is 8,000円 a head, within the 10,000円 example limit.' },
      { q: 'You are the host. How do you handle the bill?', o: ['Ask the waiter to bring it to the table at the end.', 'Split it with the client.', 'Slip out near the end and pay at the register.', 'Ask the client to pay and claim it later.'], a: 2,
        why: 'Settle it out of sight: 先にお会計をお願いできますか. The bill should never appear at the table.' },
      { q: 'What do you say to the client the next morning?', o: ['お疲れさまでした。', '昨日はありがとうございました。', 'またおごってください。', 'お会計は大丈夫でした。'], a: 1,
        why: '昨日はありがとうございました thanks them for their time. A short follow-up is expected.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Book a dinner for five (two clients, three from your company) next Wednesday. Ask for a private room, tell them it is for a client dinner, and check the budget: a 7,000円 course with 2,000円 drinks, limit 10,000円 a head.',
      hint: 'Use 接待で使いたいんですが and 個室はありますか. Work out (7,000 + 2,000) × 5 and compare the per-head figure with the limit.',
      solution: '来週の水曜日、5名で予約をお願いしたいんですが。接待で使いたいので、個室はありますか。 — 7,000円のコースに飲み放題をつけてください。 — Budget: 7,000 + 2,000 = 9,000円 a head (within 10,000円); 9,000 × 5 = 45,000円 in all.',
      lang: 'notes'
    }
  },
  'cs-business-trip': {
    quiz: [
      { q: 'Which seat guarantees you a place on the shinkansen?', o: ['自由席', '指定席', '立ち席', 'Any car'], a: 1,
        why: '指定席 (shiteiseki) is a reserved seat. 自由席 is first come, first served.' },
      { q: 'How do you ask for an aisle seat?', o: ['窓側でお願いします。', '通路側でお願いします。', '自由席でお願いします。', '前側でお願いします。'], a: 1,
        why: '通路側 = aisle side; 窓側 = window side.' },
      { q: 'At the hotel desk, how do you say you have a booking?', o: ['予約します、リーです。', '予約しているリーです。', 'リーを予約してください。', '予約がほしいです。'], a: 1,
        why: '予約している〜です = I have a booking (already made). 予約します means you are booking now.' },
      { q: 'In the lesson the example fares were 13,500円 each way and the hotel 9,800円. What is the claim total?', o: ['23,300円', '27,000円', '36,800円', '40,600円'], a: 2,
        why: '13,500 × 2 + 9,800 = 36,800円. Use the real receipts; fares change.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You arrive at the hotel at 11:00, before check-in time. Write what you say: tell them you have a booking, ask what time check-in and check-out are, and ask them to keep your bags until the evening.',
      hint: '予約しているリーです. Ask チェックインは何時からですか and チェックアウトは何時ですか. For the bags: 夕方まで荷物を預かってもらえますか.',
      solution: 'すみません、今日から1泊で予約しているリーです。チェックインは何時からですか。 — 15時からでございます。 — チェックアウトは何時ですか。 — 10時でございます。 — では、夕方まで荷物を預かってもらえますか。 — かしこまりました。',
      lang: 'notes'
    }
  },
  'cs-shop-staff': {
    quiz: [
      { q: 'A customer hands you a 2,000円 note. What do you say as you take it?', o: ['2,000円になります。', '2,000円からお預かりします。', '2,000円お預かりします。', '2,000円のお返しです。'], a: 2,
        why: 'The standard line is 〇〇円お預かりします. になります and the extra から are “part-time job keigo”.' },
      { q: 'The total is 1,280円 and the customer pays 2,000円. How much change do you give?', o: ['620円', '720円', '780円', '820円'], a: 1,
        why: '2,000 − 1,280 = 720円: 720円のお返しです.' },
      { q: 'Which is the standard way to say the price?', o: ['1,280円になります。', '1,280円でございます。', '1,280円でよろしかったでしょうか。', '1,280円のほうになります。'], a: 1,
        why: 'でございます (or です) is standard. になります suggests something is “becoming” a price.' },
      { q: 'A customer asks if a cake contains nuts, and you are not sure. What do you do?', o: ['Say いいえ to keep the line moving.', 'Say 少々お待ちください。確認いたします, then check.', 'Say わかりません and serve the next customer.', 'Guess from the cake’s colour.'], a: 1,
        why: 'Never guess about allergens. Say you will check, ask a manager or read the label, and come back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the full register script for this sale: a tea (450円) and a muffin (380円), eaten in, paid with a 1,000円 note.',
      hint: 'Add up the items first, then subtract from 1,000円. Use 店内でお召し上がりですか, 〇〇円でございます, 〇〇円お預かりします, 〇〇円のお返しです.',
      solution: 'いらっしゃいませ。 — 紅茶とマフィンをください。 — 店内でお召し上がりですか。 — はい。 — お会計、830円でございます。 — 1,000円お預かりします。 — 170円のお返しです。ありがとうございました。 (450 + 380 = 830; 1,000 − 830 = 170)',
      lang: 'notes'
    }
  }
});
