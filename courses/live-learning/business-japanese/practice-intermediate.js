/* Business Japanese & Keigo track — "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'business-email': {
    quiz: [
      {
        q: 'Which <b>subject line</b> is most useful to a busy client?',
        o: ['お願い', 'Re: Re: Re: 件名なし', '見積書ご確認のお願い（1/15まで）', 'こんにちは'],
        a: 2,
        why: 'Topic + action + date: the reader knows what you need and by when before opening the email.'
      },
      {
        q: 'You are writing to a client you have not contacted for a year. Which opening fits?',
        o: ['お疲れ様です。', 'ご無沙汰しております。', '初めてご連絡いたします。', 'もしもし。'],
        a: 1,
        why: 'ご無沙汰しております = “it has been a long time”. お疲れ様です is for colleagues inside the company.'
      },
      {
        q: 'What does ご査収ください (go-sashū kudasai) ask the reader to do?',
        o: ['Reply immediately', 'Check and accept the attached document', 'Delete the email', 'Forward it to a colleague'],
        a: 1,
        why: 'A formal phrase used with attachments and documents: “please check and accept”.'
      },
      {
        q: 'Which deadline request is clear <b>and</b> polite?',
        o: [
          '早く返事してください。',
          'お手数ですが、1月15日（金）までにご返信いただけますと幸いです。',
          '返事を待っています。',
          'いつでもいいです。'
        ],
        a: 1,
        why: 'A cushion (お手数ですが), a date with the weekday, and a soft request form (いただけますと幸いです).'
      }
    ],
    tryit: {
      task: '<b>Write the email.</b> You (Lee, Hoshizora Tech) need a regular client, Ogawa-sama at Midori Trading, to confirm the meeting minutes you attached, by Wednesday, January 20, 2027. Write the subject and the body in Japanese business style.',
      hint: 'Subject: topic + action + date. Then: recipient with 様, いつもお世話になっております, your name, purpose, attachment line (ご査収ください or ご確認ください), deadline with お手数ですが and the weekday, closing. Short lines.',
      solution: [
        '件名: 議事録ご確認のお願い（1/20まで）',
        '',
        'ミドリ商事株式会社　小川様',
        '',
        'いつもお世話になっております。',
        'ほしぞらテックのリーです。',
        '',
        '先日の打ち合わせの議事録を',
        '添付いたしましたので、ご確認ください。',
        'お手数ですが、1月20日（水）までに',
        'ご返信いただけますと幸いです。',
        '',
        'ご不明な点がございましたら、',
        'お気軽にお知らせください。',
        'よろしくお願いいたします。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'requests-refusals': {
    quiz: [
      {
        q: 'Which request is <b>highest</b> on the ladder (most polite)?',
        o: ['確認してください', '確認してもらえますか', '確認していただけますか', 'ご確認いただけないでしょうか'],
        a: 3,
        why: 'お/ご〜いただけないでしょうか is a humble, negative, tentative question — it leaves the most room to say no.'
      },
      {
        q: 'Why can 確認してください sound wrong when said to a client?',
        o: ['It is grammatically wrong', 'It sounds like an instruction', 'It is too casual for friends', 'It is only for writing'],
        a: 1,
        why: '〜てください is polite in form but tells someone to do something. To a client, ask instead: 〜ていただけますか.'
      },
      {
        q: 'Which is the best <b>order</b> for a polite refusal to a client?',
        o: [
          'Soft no → apology → long list of reasons',
          'Apology → short reason → soft no → alternative',
          'できません → alternative',
          'Silence, then an email a week later'
        ],
        a: 1,
        why: 'Sorry, a short reason, a soft no (難しい状況です), then an alternative so the conversation stays open.'
      },
      {
        q: 'What does 〜いたしかねます (itashikanemasu) mean?',
        o: ['We will gladly do it', 'We are unable to do it (formal)', 'We have already done it', 'Please do it for us'],
        a: 1,
        why: 'A formal, humble “cannot”, common in written customer service: 返品はお受けいたしかねます.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> (1) Ask your client Ogawa-sama to send the test data by Friday — it is extra work for them. (2) Ogawa-sama asks you to join a call on Monday at 9:00, but you are presenting at another client then. Refuse politely and offer another time.',
      hint: '(1) Cushion + a high rung: お忙しいところ恐れ入りますが、… いただけないでしょうか。 (2) Four parts: 申し訳ございませんが / short reason / 難しい状況です / 〜でしたら、いかがでしょうか.',
      solution: [
        '# 1. Request',
        'お忙しいところ恐れ入りますが、',
        '金曜日までにテストデータを',
        'お送りいただけないでしょうか。',
        '',
        '# 2. Refusal',
        '申し訳ございませんが、',
        'その時間は別のお客様との',
        '打ち合わせが入っておりまして、',
        '参加が難しい状況です。',
        '同じ日の午後2時以降でしたら可能ですが、',
        'いかがでしょうか。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'meeting-phrases': {
    quiz: [
      {
        q: 'A client makes a point you agree with. What is a warm, respectful reply?',
        o: ['違います。', 'おっしゃるとおりです。', 'そうか。', '知っています。'],
        a: 1,
        why: 'おっしゃるとおりです = “exactly as you say”; おっしゃる is the respect form of 言う.'
      },
      {
        q: 'Which is the softest way to <b>disagree</b> with a client in a meeting?',
        o: [
          '違います。それはだめです。',
          '確かにそうですね。ただ、品質の面が少し気になります。',
          'いいえ、反対です。',
          '(say nothing and do it your way)'
        ],
        a: 1,
        why: 'Accept the point first (確かに), then ただ + your concern. It keeps face for everyone.'
      },
      {
        q: 'You are not sure you understood the decision. What do you say?',
        o: [
          'わかりました。(and hope)',
          'では、リリースを4月中旬にずらす、ということでよろしいでしょうか。',
          'もう一回！',
          '何ですか。'
        ],
        a: 1,
        why: 'Restate the point and ask 〜ということでよろしいでしょうか — it checks without blaming anyone.'
      },
      {
        q: 'What should you do <b>after</b> the meeting?',
        o: [
          'Nothing; everyone remembers',
          'Send the minutes (議事録) the same day, with decisions, owners and dates',
          'Send the minutes next month',
          'Call each person to repeat the meeting'
        ],
        a: 1,
        why: 'Same-day minutes fix the decisions in writing and give people a chance to correct them.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You facilitate a 30-minute online meeting with a client. Write the phrases you will use to (1) open, (2) give the agenda (two items: budget and schedule), (3) ask the client lead Fujita-sama for their view, (4) disagree softly with cutting the test phase, (5) confirm the decision, (6) close.',
      hint: 'Use the phrases from each section of the notes: それでは… / 本日の議題は… / 〜のご意見を伺えますか / 確かに…ただ… / 〜ということでよろしいでしょうか / 決定事項を確認させてください / お時間をいただき…',
      solution: [
        '1. それでは、時間になりましたので始めます。',
        '   本日はお忙しいところ、ありがとうございます。',
        '2. 本日の議題は二点です。予算とスケジュールです。',
        '3. 予算について、藤田様のご意見を伺えますか。',
        '4. 確かに、期間は短くなりますね。',
        '   ただ、品質の面が少し気になります。',
        '5. では、テスト期間は今のままで進める、',
        '   ということでよろしいでしょうか。',
        '6. 最後に、本日の決定事項を確認させてください。…',
        '   本日はお時間をいただき、ありがとうございました。',
        '   (send the 議事録 today)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
