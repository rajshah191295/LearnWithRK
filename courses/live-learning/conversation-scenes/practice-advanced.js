/* Japanese Conversation Scenes track: "Check yourself" quizzes and Try-it tasks for the Advanced lessons.
 * Every sentence and question is original. Prices are example prices; emergency items are general education. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cs-phone-booking': {
    quiz: [
      { q: 'Which sentence books a table for four at 7:00 on Friday?', o: ['金曜日の4時から7名でお願いします。', '金曜日の7時から4名でお願いします。', '金曜日に7名、4時です。', '7時の金曜日から4名をください。'], a: 1,
        why: 'Day の time から people で: 金曜日の7時から4名. The first option swaps time and people, a classic phone mistake.' },
      { q: 'The shop says 「あいにく7時は満席でございます。」 What should you listen for next?', o: ['The price of the course', 'An alternative time they can offer', 'Their address', 'The cancellation policy'], a: 1,
        why: 'あいにく signals bad news; it is usually followed by an offer, e.g. 8時でしたらご用意できます.' },
      { q: 'How is 4 usually read when you give a phone number?', o: ['shi', 'yo', 'yon', 'yottsu'], a: 2,
        why: 'Use yon for 4 (and nana for 7) so the number is not misheard.' },
      { q: 'In the lesson, four people book a 5,000円 course, and a same-day cancellation costs 50%. What is the fee?', o: ['2,500円', '5,000円', '10,000円', '20,000円'], a: 2,
        why: '4 × 5,000 = 20,000円; 50% of that is 10,000円. (Example policy: each shop sets its own.)' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Phone a restaurant to book a table for three on Saturday at 6:30. They are full at 6:30 but can do 7:00. Accept, give your name and number (080-2468-1357), and mention that one person cannot eat pork.',
      hint: 'Open with 予約をお願いしたいんですが. Accept with 7時でお願いします. Read the number digit by digit with の at the dashes. For the allergy-like restriction: 一人、豚肉が食べられません.',
      solution: '予約をお願いしたいんですが。土曜日の6時半から3名でお願いします。 — あいにく6時半は満席で、7時でしたら…。 — じゃあ、7時でお願いします。 — お名前とお電話番号を。 — リーです。ゼロハチゼロの、ニーヨンロクハチの、イチサンゴーナナです。 — 一人、豚肉が食べられないんですが、大丈夫ですか。',
      lang: 'notes'
    }
  },
  'cs-renting': {
    quiz: [
      { q: 'Which move-in payment is usually NOT returned when you leave?', o: ['敷金', '礼金', 'Both', 'Neither'], a: 1,
        why: '礼金 (key money) is a one-off payment to the owner. 敷金 (deposit) is mostly returned, minus repair costs.' },
      { q: 'What does 1LDK mean?', o: ['One room with a kitchen inside it', 'One bedroom plus a living-dining-kitchen', 'One floor with a lift', 'A flat 1 km from the station'], a: 1,
        why: 'The number counts the rooms; LDK = living, dining, kitchen.' },
      { q: 'In the lesson (rent 80,000円, maintenance 5,000円), the move-in costs were deposit 1 month, key money 1 month, agent fee 1 month + 10% tax, and the first month’s rent + maintenance. What is the total?', o: ['245,000円', '320,000円', '325,000円', '333,000円'], a: 3,
        why: '80,000 + 80,000 + 88,000 + 85,000 = 333,000円 (example figures).' },
      { q: 'An agent pushes you to apply today, but you want time. What do you say?', o: ['いりません。', 'すぐ決めます。', '少し考えさせてください。', '考えてください。'], a: 2,
        why: '少し考えさせてください (please let me think a little) asks for time politely without saying no.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tell an agent what you want: rent under 70,000円, within 15 minutes’ walk of a station, a 1K or bigger, pets allowed. Then write two questions you would ask at the viewing.',
      hint: 'Start with 部屋を探しているんですが. Use 〜以内 (within) and 〜がいいです. At the viewing: 日当たり, 夜は静か, 退去のとき.',
      solution: '部屋を探しているんですが。家賃は7万円以内で、駅から徒歩15分以内がいいです。間取りは1K以上で、ペット可の部屋はありますか。 — (viewing) 日当たりはどうですか。夜は静かですか。',
      lang: 'notes'
    }
  },
  'cs-emergency': {
    quiz: [
      { q: 'Someone collapses on the street. Which number do you call?', o: ['110', '119', '117', '177'], a: 1,
        why: '119 is for fire and ambulance; 110 is the police.' },
      { q: 'What is the 119 dispatcher’s first question?', o: ['お名前は？', '火事ですか、救急ですか。', '何歳ですか。', '保険証はありますか。'], a: 1,
        why: 'They first ask fire or ambulance: answer 救急です or 火事です.' },
      { q: 'You do not know the address. What is the best thing to say?', o: ['わかりません。', '日本です。', '桜台駅の東口の前です。', 'あとで電話します。'], a: 2,
        why: 'Give a landmark such as a station exit, so the ambulance can find you.' },
      { q: 'How do you describe a long, black wallet?', o: ['黒い、長い財布です。', '黒くて、長い財布です。', '黒いで、長い財布です。', '黒く長いの財布です。'], a: 1,
        why: 'Join い-adjectives with くて: 黒くて、長い財布.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You left a grey backpack on the 18:20 local train, the second car from the back. Write what you say to station staff, including what was inside (a laptop and a notebook).',
      hint: 'Start with 電車にリュックを忘れました. Give the train time and type, then 後ろから2両目. Describe it: グレーのリュック, 中にパソコンとノートが入っています.',
      solution: 'すみません、電車にリュックを忘れました。18時20分の各駅停車で、後ろから2両目です。グレーのリュックで、中にパソコンとノートが入っています。 — 確認しますので、少々お待ちください。',
      lang: 'notes'
    }
  }
});
