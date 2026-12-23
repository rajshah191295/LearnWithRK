/* Business Japanese & Keigo track — "Check yourself" quizzes and "What would you do?" tasks for the Real world cases.
 * All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'bj-client-visit': {
    quiz: [
      {
        q: 'What do you say at a client’s reception desk?',
        o: [
          'もしもし、森さんいますか。',
          'アオバシステムのプリヤと申します。14時に森様とお約束をいただいております。',
          '森様にお会いになりたいです。',
          'プリヤです。森、いらっしゃいますか。'
        ],
        a: 1,
        why: 'Company, your name with 申します, then who you are meeting and when. The others are too casual or use keigo the wrong way round.'
      },
      {
        q: 'The host says <b>お足元の悪い中、ありがとうございます</b>. What does it refer to?',
        o: ['Your shoes', 'The bad weather on your way', 'A long meeting', 'A late arrival'],
        a: 1,
        why: 'お足元の悪い中 is a set phrase thanking someone for coming despite rain or snow. A short, friendly reply is enough.'
      },
      {
        q: 'A client asks something you are not sure about. What is the best answer?',
        o: [
          'たぶん大丈夫だと思います。',
          'わかりません。',
          '確認して、ご連絡いたします。',
          '後で考えます。'
        ],
        a: 2,
        why: '「確認して、ご連絡いたします」 promises a checked answer instead of a guess or a bare “I don’t know”.'
      },
      {
        q: 'How should a first client meeting end?',
        o: [
          'With “we will be in touch”',
          'With a next step, an owner and a date with the weekday — then a thank-you email the same day',
          'With a long summary of your company history',
          'With a request for a decision on the spot'
        ],
        a: 1,
        why: 'A concrete next step (e.g. the quote by Wed Feb 10) and a same-day thank-you email that repeats it build trust.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tomorrow you visit a new client, Sato-sama (sales section manager) at Minami Logistics (fictional), at 10:30 to introduce your company’s scheduling tool. Write your script for the visit: what you say at reception, the greeting, the switch to business, the check for questions, the closing with a next step (a demo on a date one week later), the goodbye — plus the subject and first lines of the thank-you email.',
      hint: 'Use the eight moments from the lesson. Give dates with the weekday. Keep small talk to one or two lines.',
      solution: [
        '# Reception (arrive 10:20–10:25)',
        '〇〇の〇〇と申します。10時半に営業課の佐藤様とお約束をいただいております。',
        '',
        '# Greeting',
        'お忙しいところお時間をいただき、ありがとうございます。',
        '',
        '# Down to business',
        'それでは早速ですが、弊社の日程管理ツールについてご説明いたします。',
        '',
        '# Check',
        'ここまでで、ご不明な点はございませんか。',
        '(Unsure? 確認して、ご連絡いたします。)',
        '',
        '# Close with a next step',
        '来週〇曜日の〇月〇日に、デモのお時間をいただけますでしょうか。',
        '',
        '# Leaving',
        '本日はありがとうございました。失礼いたします。',
        '',
        '# Thank-you email (same day)',
        '件名:本日のお打ち合わせのお礼',
        '株式会社ミナミ物流 営業課 佐藤様',
        'いつもお世話になっております。〇〇の〇〇です。',
        '本日はお忙しいところ、お時間をいただき誠にありがとうございました。',
        'デモは〇月〇日(〇)にお願いできれば幸いです。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'bj-complaint': {
    quiz: [
      {
        q: 'An upset client starts explaining a problem. What do you do first?',
        o: [
          'Explain the cause right away',
          'Listen to the end with short responses such as さようでございますか',
          'Transfer the call immediately',
          'Say it is probably the carrier’s fault'
        ],
        a: 1,
        why: 'Let them finish. Short aizuchi show you are listening; interrupting to defend sounds like dodging.'
      },
      {
        q: 'Which line apologises for the <b>effect</b> on the client, before the cause is known?',
        o: [
          'ご迷惑をおかけし、大変申し訳ございません。',
          '私のせいではありません。',
          'よくあることです。',
          'すみません、わかりません。'
        ],
        a: 0,
        why: '「ご迷惑をおかけし…」 apologises for the trouble caused — you can say it honestly before you know why it happened.'
      },
      {
        q: 'Why repeat the facts back (復唱 fukushō)?',
        o: [
          'To delay the call',
          'To confirm the details and show you understood exactly',
          'To make the client repeat their complaint',
          'Because it is required by law'
        ],
        a: 1,
        why: 'Repeating “200 ordered, 150 arrived — is that right?” prevents mistakes and shows care.'
      },
      {
        q: 'You promised to call back by 15:00. When is the best time to call?',
        o: ['16:00, once everything is perfect', 'Exactly 15:00', 'Before 15:00, with the cause and the fix', 'Only if the client calls again'],
        a: 2,
        why: 'Keep — or beat — your promise. A call at 14:30 with the cause and the fix turns the complaint into trust.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kimura-sama from Sora Foods (fictional) calls: the 30 boxes delivered this morning were labels for a different product. Write what you say on the phone (listen, apologise, confirm, no excuses, promise a time) and your call-back two hours later, plus the four headings of the written report.',
      hint: 'さようでございますか → ご迷惑をおかけし… → 30箱すべて、ということでよろしいでしょうか → すぐに確認いたします → 〇時までに折り返し. Report: 経緯・原因・対応・再発防止策.',
      solution: [
        '# On the phone',
        'はい……。さようでございますか。',
        'ご迷惑をおかけし、大変申し訳ございません。',
        '確認させてください。本日お届けした30箱すべてのラベルが',
        '別の商品のものだった、ということでよろしいでしょうか。',
        'すぐにこちらで確認いたします。',
        '確認のうえ、本日12時までに折り返しご連絡いたします。',
        '',
        '# Call back (before 12:00)',
        '先ほどの件でご連絡いたしました。',
        '印刷時のデータ選択に誤りがございました。',
        '正しいラベルの30箱を、本日17時までにお届けいたします。',
        '',
        '# Written report',
        '件名:【お詫び】ラベル誤りについて',
        '経緯 · 原因 · 対応 · 再発防止策'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'bj-deadline': {
    quiz: [
      {
        q: 'You realise a delivery will be late. Who should hear first?',
        o: ['The client, right away', 'Your own manager (相談)', 'Nobody until you are sure', 'The whole client team by email'],
        a: 1,
        why: 'Ho-ren-so: consult your own manager first so the client hears one agreed message — then contact the client early.'
      },
      {
        q: 'Which opening is a strong <b>cushion</b> before bad news?',
        o: ['大変申し上げにくいのですが…', 'ちなみに…', 'とりあえず…', 'ところで…'],
        a: 0,
        why: '大変申し上げにくいのですが (“this is very hard to say, but…”) prepares the listener for unwelcome news.'
      },
      {
        q: 'How should you give the reason?',
        o: [
          'お客様が仕様を変えたせいです。',
          '先日の仕様変更により、作業が8人日ほど増えております。',
          'いろいろありまして…',
          'Give no reason at all'
        ],
        a: 1,
        why: 'State the facts — what changed and by how much — without blaming the client.'
      },
      {
        q: 'Besides a new date, what makes the request easier to accept?',
        o: [
          'A long apology with no plan',
          'An option, e.g. the main part on the original date and the rest later',
          'Asking the client to choose a date with no information',
          'Sending the request the day before the deadline'
        ],
        a: 1,
        why: 'A new date plus an option lets the client choose. Confirm both in writing, with weekdays.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team must deliver a test report to Hikari Shōji (fictional) on Fri Apr 9, 2027. A tester is ill: you need 12 person-days but have only 8 before the 9th. Plan the message: who you tell first, the call (cushion, reason, new date one week later, an option), and the email subject and option lines.',
      hint: 'Short 4 → one more week is enough if your team does about 8 person-days a week. Check the weekday: one week after Fri Apr 9 is Fri Apr 16. Option: the main test results on the 9th, the rest on the 16th.',
      solution: [
        '# Numbers',
        'Need 12 · have 8 · short 4 → +1 week',
        'Fri 4/9 → Fri 4/16 (one week later)',
        '',
        '# 1 Own manager first',
        '中村さん、ご相談があります。担当者の体調不良で、9日の納品が難しそうです。',
        '',
        '# 2 The call',
        '大変申し上げにくいのですが、4月9日(金)の納品が難しい状況です。',
        'テスト担当者の体調不良により、作業が4人日ほど不足しております。',
        'つきましては、納期を4月16日(金)に変更していただくことは可能でしょうか。',
        'もしくは、主要なテスト結果を9日に先にお届けし、',
        '残りを16日に納品する形でも対応可能です。',
        '',
        '# 3 Email',
        '件名:【ご相談】テスト報告書の納期変更のお願い',
        '案A:全体を4月16日(金)に納品',
        '案B:主要な結果を4月9日(金)、残りを4月16日(金)に納品',
        'お忙しいところ恐縮ですが、ご検討のほどよろしくお願いいたします。'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
