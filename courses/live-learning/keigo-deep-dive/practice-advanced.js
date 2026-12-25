/* Keigo Deep Dive track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All sentences are original; names, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kdd-apology-size': {
    quiz: [
      { q: 'The invoice you sent a client had the wrong amount. Which apology fits?',
        o: ['すみません。', 'ごめんなさい。', '申し訳ございません。', '失礼。'], a: 2,
        why: 'Real trouble for a client needs 申し訳ございません. すみません is for small slips.' },
      { q: 'What should come <b>first</b> in a work apology?',
        o: ['The apology', 'The cause', 'The prevention step', 'The new deadline'], a: 0,
        why: 'Say sorry first; an explanation before it sounds like an excuse.' },
      { q: 'Which is the best prevention step?',
        o: ['今後は気をつけます。', '二度とないようにします。', '頑張ります。', '今後は送付前に二名で確認いたします。'], a: 3,
        why: 'A concrete change (two people check before sending) is what clients remember.' },
      { q: 'What does ご迷惑をおかけし add to an apology?',
        o: ['It blames the client', 'It names the trouble you caused', 'It makes it casual', 'It asks for payment'], a: 1,
        why: '“Having caused you trouble” names the impact on the other side.' }
    ],
    tryit: {
      task: '<b>Apologise in four parts.</b> You sent a client the wrong file. Write the apology: sorry, own it, fix it (with a time), prevent it.',
      hint: '申し訳ございません → こちらの確認不足でした → 本日中に正しいファイルをお送りいたします → 今後は〜いたします.',
      solution: [
        '# Model answer',
        '1. 申し訳ございません。',
        '2. こちらの確認不足でした。',
        '3. 本日中に正しいファイルをお送りいたします。',
        '4. 今後は送付前に二名で確認いたします。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: '申し訳', msg: 'Apologise with 申し訳ございません.' },
        { has: /不足|ミス|誤り/, msg: 'Own the cause on your side (確認不足).' },
        { has: /本日中|明日|時まで/, msg: 'Give the fix with a time.' },
        { has: '今後', msg: 'Add a prevention step starting with 今後は.' }
      ]
    }
  },
  'kdd-saying-no': {
    quiz: [
      { q: 'What does いたしかねます mean?',
        o: ['We can do it', 'We might do it', 'We are unable to', 'We will think about it'], a: 2,
        why: 'Humble いたす + かねる (cannot): soft in sound, firm in meaning.' },
      { q: 'What does かねません mean?',
        o: ['Might well (the opposite of かねます)', 'Cannot', 'Must', 'Will not'], a: 0,
        why: '〜かねない means something might well happen. Mixing it up reverses your message.' },
      { q: 'Which part keeps the deal alive after a no?',
        o: ['A cushion word', 'A long apology', 'Silence', 'Another way: 〜でしたら可能です'], a: 3,
        why: 'Offering another way turns a closed door into a choice.' },
      { q: 'The answer is already no. Why avoid 前向きに検討いたします?',
        o: ['It is rude', 'It can sound like a maybe and leaves the client waiting', 'It is casual', 'It is only for writing'], a: 1,
        why: 'Say no softly but clearly; a vague 検討 wastes the client’s time.' }
    ],
    tryit: {
      task: '<b>Say no well.</b> A client asks for a 10% discount. You cannot, but 5% is possible if they order more. Write the reply in four parts.',
      hint: 'Cushion (大変恐縮ですが), reason, polite cannot (いたしかねます), another way (〜でしたら可能ですが、いかがでしょうか).',
      solution: [
        '# Model answer',
        '大変恐縮ですが、原価の状況により、',
        '10%のお値引きはいたしかねます。',
        '数量を増やしていただけましたら、5%でしたら可能ですが、',
        'いかがでしょうか。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: /恐縮|あいにく|申し訳/, msg: 'Start with a cushion such as 大変恐縮ですが.' },
        { has: /かねます|難しい/, msg: 'Say cannot politely: いたしかねます.' },
        { not: 'かねません', msg: 'かねません means the opposite; use かねます.' },
        { has: /でしたら|代わりに/, msg: 'Offer another way: 〜でしたら可能です.' }
      ]
    }
  },
  'kdd-double-keigo': {
    quiz: [
      { q: 'Which is double keigo?',
        o: ['おっしゃいました', '申しました', 'おっしゃられました', '言いました'], a: 2,
        why: 'おっしゃる is already respectful; adding られる stacks a second layer.' },
      { q: 'What is wrong with お客様がお待ちしております?',
        o: ['It uses a humble form for the customer’s action', 'Nothing', 'It is double keigo', 'It is too casual'], a: 0,
        why: 'お待ちする lowers the subject. For the customer: お待ちになっています.' },
      { q: 'Which form is accepted by custom even though it is double in form?',
        o: ['おっしゃられます', 'ご覧になられます', 'お帰りになられます', 'お伺いします'], a: 3,
        why: 'お伺いする is listed as customary in Japan’s 2007 keigo guidelines; the others should be single forms.' },
      { q: 'Which is the clean form of ご注文は以上でよろしかったでしょうか?',
        o: ['ご注文は以上でよろしかったです。', 'ご注文は以上でよろしいでしょうか。', 'ご注文は以上のほうでよろしかったでしょうか。', 'ご注文は以上でよろしくて？'], a: 1,
        why: 'The order is now, so the present よろしい is enough.' }
    ],
    tryit: {
      task: '<b>Fix the keigo.</b> Correct each line: (1) 部長がおっしゃられました。 (2) お客様がお待ちしております。 (3) このカードはご利用できません。 (4) 弊社の森がおっしゃっていました。',
      hint: 'One layer only; humble for your side, sonkeigo for the customer; ご利用になれません / いただけません.',
      solution: [
        '# Model answer',
        '1. 部長がおっしゃいました。',
        '2. お客様がお待ちになっています。',
        '3. このカードはご利用いただけません。',
        '4. 弊社の森が申しておりました。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: 'おっしゃいました', msg: '(1) Drop the extra られる: おっしゃいました.' },
        { has: 'お待ちになって', msg: '(2) The customer waits: お待ちになっています.' },
        { has: /ご利用(いただけ|になれ)ません/, msg: '(3) Use ご利用いただけません or ご利用になれません.' },
        { has: '申して', msg: '(4) Mori is your side: 申しておりました.' }
      ]
    }
  }
});
