/* JLPT N1 (original practice) — "Check yourself" quizzes and Try-it tasks for the Intermediate lessons.
 * Unofficial practice: every sentence and question is original (not from any JLPT paper or published book).
 * Names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n1-concession': {
    quiz: [
      {
        q: 'Fill the gap: 「新しい機能を追加した＿＿、使う人はほとんどいなかった。」',
        o: ['たところで', 'ものの', 'ものを', 'といえども'],
        a: 1,
        why: 'A is a real past fact and B falls short of it → ものの. たところで needs a “what if”, ものを expresses regret, and といえども follows a noun.'
      },
      {
        q: 'Which sentence expresses <b>regret or reproach</b>?',
        o: ['早く言ってくれればよかったものを。', '早く言ったものの、間に合わなかった。', '早く言ったところで、変わらない。', '早く言ったにもかかわらず、無視された。'],
        a: 0,
        why: '〜ばよかったものを = “if only you had …”, a regretful or reproachful look back.'
      },
      {
        q: 'Which one can stand at the <b>start of a sentence</b> as “Even so, …”?',
        o: ['ものの、', 'たところで、', 'ものを、', 'とはいえ、'],
        a: 3,
        why: 'とはいえ、 (and とはいうものの、 / それにもかかわらず、) can open a sentence. ものの alone cannot.'
      },
      {
        q: 'Fill the gap: 「どんなに急いだ＿＿、今からでは間に合わない。」',
        o: ['ところで', 'ものの', 'にもかかわらず', 'とはいえ'],
        a: 0,
        why: 'どんなに〜たところで: even if (hypothetically) you hurried, it would be no use. The others need a real fact as A.'
      }
    ],
    tryit: {
      task: '<b>Four concessions about your own life.</b> Write one sentence each with <b>ものの</b>, <b>とはいえ</b>, <b>にもかかわらず</b> and <b>たところで</b>. For each, note whether A is a fact or a “what if”.',
      hint: 'ものの, とはいえ, にもかかわらず need a real A. たところで takes a hypothetical A and a “no use” B.',
      solution: [
        '# Model answers',
        '1. 毎日単語を覚えているものの、',
        '   会話ではなかなか使えない。',
        '   (A = fact)',
        '2. 試験まで三か月あるとはいえ、',
        '   読解はまだ不安だ。 (A = fact)',
        '3. 体調が悪かったにもかかわらず、',
        '   最後まで発表をやり遂げた。',
        '   (A = fact, reported)',
        '4. 前の晩に徹夜したところで、',
        '   語彙力は急には伸びない。',
        '   (A = what if)',
        '',
        '# Readings',
        '1. mainichi tango o oboete iru',
        '   monono, kaiwa de wa nakanaka',
        '   tsukaenai',
        '4. mae no ban ni tetsuya shita',
        '   tokoro de, goiryoku wa kyū ni',
        '   wa nobinai'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-scope': {
    quiz: [
      {
        q: 'Fill the gap: 「この干物は、地元の漁師＿＿の味だ。」',
        o: ['に限ったことではない', 'ならでは', 'を限りに', 'はおろか'],
        a: 1,
        why: 'N + ならではの = something only N can offer; praise.'
      },
      {
        q: 'Fill the gap: 「彼は漢字＿＿、ひらがなもまだ書けない。」',
        o: ['のみならず', 'にとどまらず', 'はおろか', 'を皮切りに'],
        a: 2,
        why: 'X はおろか Y も/さえ + negative: not even basic Y (hiragana), let alone X (kanji).'
      },
      {
        q: 'Fill the gap: 「来週の福岡公演＿＿、全国ツアーが始まる。」',
        o: ['を皮切りに', 'を限りに', 'に至るまで', 'ならでは'],
        a: 0,
        why: 'を皮切りに marks the first event of a series. を限りに marks the last time.'
      },
      {
        q: 'Which is closest in meaning to <b>のみならず</b>?',
        o: ['だけでなく', 'さえ', 'しか〜ない', 'に限って'],
        a: 0,
        why: 'のみならず is the written “not only … but also”, like だけでなく.'
      }
    ],
    tryit: {
      task: '<b>Describe a fictional company.</b> Hoshino Foods (星野食品) makes miso. Write five sentences about it using <b>ならでは</b>, <b>のみならず</b>, <b>にとどまらず</b>, <b>を皮切りに</b> and <b>に至るまで</b>.',
      hint: 'ならでは = only this maker; のみならず = X and Y; にとどまらず = spreads past a limit; を皮切りに = the first of a series; に至るまで = from A to a surprising detail.',
      solution: [
        '# Model answers',
        '1. 老舗ならではの深い味わいが',
        '   評判だ。',
        '2. 味噌のみならず、醤油も',
        '   製造している。',
        '3. 人気は国内にとどまらず、',
        '   海外にも広がっている。',
        '4. 来月のパリでの販売を皮切りに、',
        '   欧州へ進出する予定だ。',
        '5. 大豆の選び方からラベルの文字に',
        '   至るまで、社長が確認する。',
        '',
        '# Readings (1, 3)',
        '1. shinise naradewa no fukai',
        '   ajiwai ga hyōban da',
        '3. ninki wa kokunai ni',
        '   todomarazu, kaigai ni mo',
        '   hirogatte iru'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-compounds': {
    quiz: [
      {
        q: 'How is <b>執筆</b> (writing a text) read?',
        o: ['しつひつ', 'しゅうひつ', 'しっぴつ', 'しつぴつ'],
        a: 2,
        why: 'しつ + ひつ: つ before h becomes っ, and h becomes p → しっぴつ.'
      },
      {
        q: 'Which word is read <b>kun + on</b> (湯桶読み)?',
        o: ['本音', '手本', '学校', '地震'],
        a: 1,
        why: '手本 て (kun) + ほん (on). 本音 is on + kun (重箱読み); 学校 and 地震 are on + on.'
      },
      {
        q: 'How is <b>相殺</b> (offset, cancel out) read?',
        o: ['そうせつ', 'あいさつ', 'そうさい', 'しょうさい'],
        a: 2,
        why: 'そうさい is the standard reading. It is a classic trap word.'
      },
      {
        q: 'Why is 一人旅 read ひとりたび, not ひとりだび?',
        o: ['旅 is an on-reading.', 'たび already has a voiced sound (び), which blocks voicing.', 'Voicing only happens after ん.', 'It is a 重箱読み word.'],
        a: 1,
        why: 'Rendaku is blocked when the second part already contains a voiced consonant (Lyman’s law).'
      }
    ],
    tryit: {
      task: '<b>Read new compounds from their parts.</b> For each word, give a reading, the structure and a guessed meaning: 漸増, 拡散, 是認, 離脱, 発足. One of them is a trap reading.',
      hint: 'Use the parts you know: 漸 (gradually), 拡 (widen), 是 (right), 離 (leave), 発 (start). Structures: similar, opposite, modifier, verb + object.',
      solution: [
        '# Model answer',
        '漸増 ぜんぞう · modifier',
        '  gradual increase',
        '拡散 かくさん · similar',
        '  spread, diffuse',
        '是認 ぜにん · modifier',
        '  approve (accept as right)',
        '離脱 りだつ · similar',
        '  withdraw, leave',
        '発足 ほっそく · trap reading',
        '  launch (of a group); はっそく',
        '  is a rarer variant',
        '',
        '# Then check each one',
        'in a dictionary'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
