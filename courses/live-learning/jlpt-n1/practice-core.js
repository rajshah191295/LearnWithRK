/* JLPT N1 (original practice) — "Check yourself" quizzes and Try-it tasks for the Foundations lessons.
 * Unofficial practice: every sentence and question is original (not from any JLPT paper or published book).
 * Names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n1-formal': {
    quiz: [
      {
        q: 'Which is the <b>である-style</b> version of 「これは重要な問題なんです。」?',
        o: ['これは重要な問題であります。', 'これは重要な問題なのである。', 'これは重要な問題だろうです。', 'これは重要な問題なのでございます。'],
        a: 1,
        why: '〜なんです → 〜なのである. であります is a spoken-formal speech style, and でございます is polite keigo, not essay style.'
      },
      {
        q: 'Which sentence uses <b>べく</b> correctly?',
        o: ['参加すべく、こちらに名前を書いてください。', '雨が降るべく、傘を持って出かけた。', 'データを分析すべく、専用のソフトを導入した。', '彼は医者になるべくだ。'],
        a: 2,
        why: 'べく is a purpose with resolve, followed by the action taken. It cannot lead into a request, needs a deliberate action (not rain), and does not end a sentence like this.'
      },
      {
        q: 'In a notice, 「本日をもって受付を終了いたします」 means:',
        o: ['Applications open today.', 'Applications close as of today.', 'Applications are taken by means of today’s form.', 'Applications depend on today’s results.'],
        a: 1,
        why: 'With a time word, をもって marks an end point: “as of today”.'
      },
      {
        q: 'Fill the gap: 「理由の＿＿を問わず、返品には応じられません。」',
        o: ['もって', '即して', 'いかん', 'べく'],
        a: 2,
        why: 'N のいかんを問わず = regardless of N. 「理由のいかんを問わず」 = whatever the reason.'
      }
    ],
    tryit: {
      task: '<b>Rewrite as a formal notice.</b> Turn this casual message into written style, using at least four patterns from the lesson (である / stems as commas / べく / をもって / に即して / いかん):<br>「来月の終わりで、今のシステムを使うのをやめます。セキュリティを強くするために、新しいシステムに移ります。テストの結果によっては、日にちが変わるかもしれません。」',
      hint: 'End point → をもって. Purpose with resolve → べく. “Depending on” → いかんでは. Swap native verbs for kango: 強くする → 強化する, 移る → 移行する.',
      solution: [
        '# Model answer',
        '現行システムは来月末をもって',
        '利用を終了する。',
        '(genkō shisutemu wa raigetsu-matsu',
        ' o motte riyō o shūryō suru)',
        'セキュリティを強化すべく、',
        '新システムへ移行するものである。',
        '(sekyuriti o kyōka subeku,',
        ' shin-shisutemu e ikō suru',
        ' mono de aru)',
        '検証の結果いかんでは、日程が',
        '変更となる可能性もある。',
        '(kenshō no kekka ikan de wa,',
        ' nittei ga henkō to naru',
        ' kanōsei mo aru)',
        '',
        '# Patterns used',
        'をもって · べく · いかんでは · である',
        'kango: 強化する, 移行する, 変更'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-emphasis': {
    quiz: [
      {
        q: 'Fill the gap: 「彼の無責任な態度には、怒りを＿＿。」',
        o: ['てやまない', '禁じ得ない', '極まりない', 'の至りだ'],
        a: 1,
        why: 'A feeling noun + を禁じ得ない = “cannot help feeling”. 怒りを禁じ得ない.'
      },
      {
        q: 'Which sentence is correct?',
        o: ['一秒たりとも気を抜いた。', 'たりとも一秒気が抜けない。', '一秒たりとも気が抜けない。', '一秒たりとも気が抜けるだろう。'],
        a: 2,
        why: 'One + counter + たりとも, then a negative: 一秒たりとも気が抜けない (“I can’t relax for even a second”).'
      },
      {
        q: 'In an award speech, which word fits 「＿＿の至りです」?',
        o: ['嬉しい', '光栄', '楽しさ', '感謝する'],
        a: 1,
        why: 'の至り lives in fixed phrases: 光栄の至り, 恐縮の至り, 若気の至り. It does not take free adjectives or verbs.'
      },
      {
        q: 'Which statement about <b>すら</b> is true?',
        o: ['It is casual slang.', 'It replaces さえ in the さえ〜ば “if only” pattern.', 'It is a more written version of “even” (さえ).', 'It only follows verbs.'],
        a: 2,
        why: 'すら ≈ さえ in a more written register (専門家ですら). The conditional さえ〜ば has no すら version.'
      }
    ],
    tryit: {
      task: '<b>Write three sentences.</b> (1) A closing line for a farewell speech using <b>てやまない</b>. (2) A complaint about a fictional company, Kumo Rail, cancelling trains without notice, using <b>極まりない</b>. (3) A line about your own study using <b>一〜たりとも</b>.',
      hint: '(1) Verbs that fit: 願う, 祈る, 期待する. (2) na-adjective stem + 極まりない: 不親切, 無責任. (3) One + counter + たりとも + negative.',
      solution: [
        '# Model answers',
        '1. 皆様のさらなるご活躍を',
        '   願ってやみません。',
        '   (minasama no sara naru',
        '    go-katsuyaku o negatte',
        '    yamimasen)',
        '2. 予告もなく運休するとは、',
        '   クモ鉄道は無責任極まりない。',
        '   (yokoku mo naku unkyū suru',
        '    to wa, Kumo Tetsudō wa',
        '    musekinin kiwamarinai)',
        '3. 試験まで、一日たりとも',
        '   単語の復習を欠かさなかった。',
        '   (shiken made, ichinichi',
        '    taritomo tango no fukushū',
        '    o kakasanakatta)'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-abstract-vocab': {
    quiz: [
      {
        q: 'What is the opposite of <b>促進</b> (そくしん, promote)?',
        o: ['緩和', '是正', '抑制', '拡大'],
        a: 2,
        why: '促進 ⇔ 抑制 (よくせい, restrain). 緩和 pairs with 強化; 拡大 with 縮小.'
      },
      {
        q: 'Which collocation is natural?',
        o: ['懸念をする', '懸念を抱く', '弊害を抱く', '均衡が図る'],
        a: 1,
        why: '懸念を抱く / 懸念を示す / 懸念される. 弊害が生じる, 均衡を保つ, 是正を図る.'
      },
      {
        q: '「この規則はすでに形骸化している。」 means:',
        o: ['The rule exists only in name now.', 'The rule is being strengthened.', 'The rule is brand new.', 'The rule is extremely strict.'],
        a: 0,
        why: '形骸化 (けいがいか) = becoming an empty shell: the form remains, the substance is gone.'
      },
      {
        q: 'Fill the gap (logically justified): 「法的に見て、この判断は＿＿だ。」',
        o: ['顕著', '深刻', '懸念', '妥当'],
        a: 3,
        why: '妥当 (だとう) = valid, reasonable. 顕著 = marked, 深刻 = serious, 懸念 = concern.'
      }
    ],
    tryit: {
      task: '<b>Decode an editorial.</b> Give the reading of the key abstract words (依存, 深刻, 打撃, 均衡), the cluster it belongs to, and an English version:<br>「過度な外部依存は、供給網の混乱が生じた際に深刻な打撃となりかねない。均衡のとれた調達体制の構築が急務である。」',
      hint: 'Key words: 依存, 深刻, 打撃, 均衡. Clusters: relations, evaluation, concerns & effects. 〜かねない = could well (lead to something bad).',
      solution: [
        '# Model answer',
        '依存 いぞん · relations · reliance',
        '深刻 しんこく · evaluation · serious',
        '打撃 だげき · effects · a blow',
        '均衡 きんこう · relations · balance',
        '(also: 供給網 きょうきゅうもう',
        ' supply chain, 急務 きゅうむ',
        ' urgent task)',
        '',
        '# English',
        '“Too much reliance on outside',
        ' suppliers could deal a serious',
        ' blow when the supply chain is',
        ' disrupted. Building a balanced',
        ' procurement system is urgent.”'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
