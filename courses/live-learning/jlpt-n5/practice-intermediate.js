/* JLPT N5 (original) track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All questions are original practice, not JLPT items. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n5-particles': {
    quiz: [
      { q: 'こうえん（　）はしります。 “I run in the park.” Which particle?', o: ['を', 'に', 'で', 'へ'], a: 2,
        why: 'Running is an action that happens in the park, so the place takes で.' },
      { q: 'Which question is correct for “Who is coming?”', o: ['だれが きますか。', 'だれは きますか。', 'だれを きますか。', 'だれで きますか。'], a: 0,
        why: 'Question words like だれ and なに take が as the subject, never は.' },
      { q: 'あした（　）いきます。 “I will go tomorrow.” What goes in the gap?', o: ['に', 'nothing', 'で', 'を'], a: 1,
        why: 'Relative time words (あした, きょう, まいにち) take no particle. Clock times and days do: 3時に, 月曜日に.' },
      { q: 'In でんしゃで がっこうへ いきます, what does で mean?', o: ['at (place of action)', 'towards', 'by (means of transport)', 'and'], a: 2,
        why: 'With a vehicle, で marks the means: by train. へ marks the direction: to school.' }
    ],
    tryit: {
      task: '<b>Fill the particles.</b> Complete: (1) わたし＿ まいばん テレビ＿ みます。 (2) ともだち＿ レストラン＿ ばんごはん＿ たべました。 (3) 8時＿ かいしゃ＿ いきます。',
      hint: 'Ask what job each word does: topic, object, place of action, time or destination.',
      solution: '(1) わたしは まいばん テレビを みます。 (I watch TV every evening.)\n(2) ともだちと レストランで ばんごはんを たべました。 (I ate dinner at a restaurant with a friend; と = with.)\n(3) 8時に かいしゃへ (or に) いきます。 (I go to the office at eight.)',
      lang: 'notes'
    }
  },
  'n5-verbs': {
    quiz: [
      { q: 'What is the ます form of のむ (drink)?', o: ['のむます', 'のめます', 'のみます', 'のります'], a: 2,
        why: 'のむ is an う-verb: the last sound む moves to the i column, み, then ます.' },
      { q: 'Which ending means “did not”?', o: ['ませんでした', 'ません', 'ました', 'ます'], a: 0,
        why: 'ませんでした is the polite past negative.' },
      { q: 'きのう えいがを（　）。 “I saw a film yesterday.”', o: ['みます', 'みません', 'みませんでした', 'みました'], a: 3,
        why: 'きのう is yesterday, and the sentence is positive: みました.' },
      { q: 'What is the ます form of くる (come)?', o: ['くります', 'きます', 'こます', 'くます'], a: 1,
        why: 'くる is irregular: きます. The other irregular is する → します.' }
    ],
    tryit: {
      task: '<b>Your week.</b> Write three sentences: something you did yesterday, something you did not do yesterday, and something you will do tomorrow.',
      hint: 'Start with きのう or あした, then object + を, then the right ending: ました, ませんでした or ます.',
      solution: 'きのう としょかんで べんきょうしました。 (Yesterday I studied at the library.)\nきのう テレビを みませんでした。 (Yesterday I did not watch TV.)\nあした ともだちに あいます。 (Tomorrow I will meet a friend.)',
      lang: 'notes'
    }
  },
  'n5-adjectives': {
    quiz: [
      { q: 'What is the polite negative of さむい (cold)?', o: ['さむいじゃありません', 'さむくないです', 'さむいないです', 'さむかったです'], a: 1,
        why: 'さむい is an い-adjective: drop い, add くないです.' },
      { q: 'How do you say “a pretty flower”?', o: ['きれい はな', 'きれいの はな', 'きれかった はな', 'きれいな はな'], a: 3,
        why: 'きれい is a な-adjective, so it needs な before a noun.' },
      { q: 'The test was easy: テストは（　）。', o: ['やさしかったです', 'やさしいでした', 'やさしいかったです', 'やさしくないです'], a: 0,
        why: 'For the past of an い-adjective, い becomes かった; です stays.' },
      { q: 'What is the past of いい (good)?', o: ['いかったです', 'いいでした', 'よかったです', 'よいでした'], a: 2,
        why: 'いい uses the stem よ for its changed forms: よかったです, よくないです.' }
    ],
    tryit: {
      task: '<b>Review a trip.</b> Describe a trip in three sentences: the place was quiet, the food was delicious, and the hotel was not expensive.',
      hint: 'しずか is a な-adjective (でした); おいしい and たかい are い-adjectives (かったです, くなかったです).',
      solution: 'まちは しずかでした。 (The town was quiet.)\nりょうりは おいしかったです。 (The food was delicious.)\nホテルは たかくなかったです。 (The hotel was not expensive.)',
      lang: 'notes'
    }
  },
  'n5-numbers-time': {
    quiz: [
      { q: 'How do you read 600円?', o: ['ろくひゃくえん', 'ろっぴゃくえん', 'ろくびゃくえん', 'むっつひゃくえん'], a: 1,
        why: '600 has a sound change: ろっぴゃく.' },
      { q: 'Which counter is used for sheets of paper?', o: ['本', '人', 'つ', '枚'], a: 3,
        why: '枚 (まい) counts flat, thin things like paper, tickets and shirts.' },
      { q: 'How do you say 4 o’clock?', o: ['よじ', 'よんじ', 'しじ', 'よっつじ'], a: 0,
        why: '4:00 is よじ. Learn it together with しちじ (7) and くじ (9).' },
      { q: 'Coffee is 280円 and a cake is 350円. What is the total?', o: ['530円', '620円', '630円', '730円'], a: 2,
        why: '280 + 350 = 630円: ろっぴゃくさんじゅうえん.' }
    ],
    tryit: {
      task: '<b>Order and pay.</b> At a stand, ask for two bottles of water and one sandwich. Water is 120円 a bottle; the sandwich is 380円. Say the order and the total in Japanese.',
      hint: 'Bottles are long: 本 (にほん). The sandwich is a general thing: ひとつ. Add the prices: 2 × 120 + 380.',
      solution: 'みずを にほんと サンドイッチを ひとつ ください。\nTotal: 2 × 120 + 380 = 620円 → ろっぴゃくにじゅうえん.',
      lang: 'notes'
    }
  }
});
