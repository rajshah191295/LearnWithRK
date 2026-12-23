/* Business Japanese & Keigo track — "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'keigo-three': {
    quiz: [
      {
        q: 'A client <b>looked at</b> your proposal. Which verb fits <i>their</i> action?',
        o: ['拝見しました (haiken shimashita)', 'ご覧になりました (goran ni narimashita)', '見ました (mimashita)', '参りました (mairimashita)'],
        a: 1,
        why: 'Their action → sonkeigo. ご覧になる is the respect form of 見る. 拝見する is humble, for your own looking.'
      },
      {
        q: 'Which sentence uses <b>kenjōgo</b> (humble) correctly for your own action?',
        o: ['私がおっしゃいます。', '明日、御社へ伺います。', '山本様がご説明いたします。(about the client)', '山本様が参りました。'],
        a: 1,
        why: '伺う is the humble “visit/go” for your own action. おっしゃる raises the speaker (wrong for yourself), and 参る lowers the client.'
      },
      {
        q: 'Using the formula, how do you say “I will wait (for you)” humbly?',
        o: ['お待ちになります', 'お待ちします', 'お待ちになられます', '待たれます'],
        a: 1,
        why: 'お + stem + する is the humble pattern: お待ちする → お待ちします. お待ちになる raises the other person.'
      },
      {
        q: 'What is <b>teineigo</b>?',
        o: [
          'Words that raise the other person’s actions',
          'Words that lower your own actions',
          'Polite speech to the listener: です・ます, and でございます / ございます',
          'Casual speech among friends'
        ],
        a: 2,
        why: 'Teineigo is about the listener, not whose action it is: です・ます, and the extra-polite でございます.'
      }
    ],
    tryit: {
      task: '<b>Rewrite in keigo.</b> You are talking to a client, Yamamoto-sama. Make each line polite and correct: (1) 「山本さん、資料を見ましたか。」 (2) 「明日、私がそちらに行きます。」 (3) 「山本さんは何を食べますか。」 (4) 「部長の中村が言いました。」',
      hint: 'For each line ask: whose action is it? Theirs → sonkeigo (raise). Mine or my company’s → kenjōgo (lower). Use the special verbs table.',
      solution: [
        '# Model answer',
        '1. 山本様、資料をご覧になりましたか。',
        '   (Yamamoto-sama, shiryō o goran ni',
        '    narimashita ka) — their action ↑',
        '2. 明日、私がそちらに伺います。',
        '   (ashita, watashi ga sochira ni',
        '    ukagaimasu) — my action ↓',
        '3. 山本様は何を召し上がりますか。',
        '   (… nani o meshiagarimasu ka) ↑',
        '4. 部長の中村が申しておりました。',
        '   (buchō no Nakamura ga mōshite',
        '    orimashita) — my company = uchi ↓'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'business-intro': {
    quiz: [
      {
        q: 'Which order fits a short <b>jikoshōkai</b> on your first day?',
        o: [
          'Hobby → background → name → greeting',
          'Greeting → name → team & role → background → one hook → close',
          'Name → salary → close',
          'Close → greeting → name'
        ],
        a: 1,
        why: 'Greeting, name (と申します), role, one line of background, one personal hook, よろしくお願いいたします — about 30 seconds.'
      },
      {
        q: 'You introduce your manager Nakamura to a client. What do you say?',
        o: ['こちらは中村部長です。', 'こちらは中村さんです。', 'こちらは部長の中村です。', 'こちらは中村様です。'],
        a: 2,
        why: 'To a client your manager is uchi: no -san, no title after the name. 部長の中村です gives the role without raising them.'
      },
      {
        q: 'When two companies meet, who do you introduce first?',
        o: ['The client to your side', 'Your own side to the client', 'The youngest person in the room', 'It does not matter'],
        a: 1,
        why: 'Introduce your own side (uchi) to the client first, then the client to your side.'
      },
      {
        q: 'What does 〜を担当いたします (o tantō itashimasu) mean?',
        o: ['I am responsible for / in charge of …', 'I used to work at …', 'My hobby is …', 'Please teach me …'],
        a: 0,
        why: '担当 tantō = being in charge; いたします is the humble form of します.'
      }
    ],
    tryit: {
      task: '<b>Write your own 30-second jikoshōkai</b> for your first morning meeting in a Japanese team. Use the six parts. Then write the one line you would use to introduce your manager to a client.',
      hint: 'Six parts: はじめまして → 〜と申します → 〜を担当いたします → 前職では〜 → 趣味は〜 → よろしくお願いいたします. For the client: こちらは部長の〜です (no -san).',
      solution: [
        '# Model answer (example: Priya Rao, QA)',
        'はじめまして。本日から配属になりました、',
        'ラオと申します。',
        '品質保証チームで、テスト自動化を担当いたします。',
        '前職では、3年間テストエンジニアをしておりました。',
        '趣味は料理です。おすすめのお店があれば、',
        'ぜひ教えてください。',
        'どうぞよろしくお願いいたします。(bow)',
        '',
        '# To a client',
        'こちらは、部長の中村です。',
        '(kochira wa, buchō no Nakamura desu)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'phone-calls': {
    quiz: [
      {
        q: 'How do you answer the office phone?',
        o: ['もしもし。', 'はい、ほしぞらテックでございます。', 'はい、リーです。何ですか。', 'こんにちは！'],
        a: 1,
        why: 'Work calls start with the company name and でございます. もしもし is for private calls.'
      },
      {
        q: 'A client asks for your manager Nakamura, who is out. Which is correct?',
        o: [
          '中村さんは外出していらっしゃいます。',
          '中村部長はいらっしゃいません。',
          '申し訳ございません。中村は外出しております。',
          '中村様はいません。'
        ],
        a: 2,
        why: 'Your manager is uchi to the client: no -san or title, and humble おります. Then give a return time or offer a call-back.'
      },
      {
        q: 'What is 折り返し (orikaeshi)?',
        o: ['Putting a call on hold', 'A return call', 'Transferring a call', 'Hanging up first'],
        a: 1,
        why: '折り返しお電話いたします = “(we) will call you back”.'
      },
      {
        q: 'Why do you say 復唱いたします and read the message back?',
        o: [
          'It is required by law',
          'To catch wrong names and numbers while the caller is still on the line',
          'To make the call longer',
          'Only when the caller is angry'
        ],
        a: 1,
        why: 'Reading back names, numbers and the topic prevents mistakes, and shows care. Then: わたくし、〜が承りました.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> The phone rings five times before you reach it. It is Kato-sama from Sakura Logistics, asking for your colleague Sato, who is in a meeting until 3 p.m. Write the call from your side, start to finish.',
      hint: 'Five rings → お待たせいたしました. Company name. こちらこそお世話になっております. Sato is uchi (no -san). Offer a call-back, take the number 念のため, read it back, say who took it, end with 失礼いたします and let the caller hang up first.',
      solution: [
        '# Model answer',
        'お待たせいたしました。ほしぞらテックでございます。',
        '(Kato-sama: サクラ物流の加藤です…)',
        'こちらこそ、お世話になっております。',
        '申し訳ございません。佐藤はただいま会議中でございます。',
        '15時に終わる予定です。',
        '戻りましたら、折り返しお電話いたしましょうか。',
        '念のため、お電話番号を伺えますか。',
        '復唱いたします。サクラ物流の加藤様、',
        '番号は〜、佐藤から折り返し、ですね。',
        'わたくし、リーが承りました。',
        '失礼いたします。(wait for them to hang up)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
