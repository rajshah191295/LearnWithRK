/* Keigo Deep Dive track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All sentences are original; names, companies and the phone number are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'kdd-requests': {
    quiz: [
      { q: 'Which request leaves the client the most room to say no?',
        o: ['送ってください。', '送っていただけますか。', '送っていただけないでしょうか。', '送ってもらえる？'], a: 2,
        why: 'Asking in the negative with でしょうか (いただけないでしょうか) is the softest; save it for big asks.' },
      { q: 'Which させていただく form is correct for 読む?',
        o: ['読ませていただく', '読まさせていただく', '読みさせていただく', '読むさせていただく'], a: 0,
        why: 'Godan verbs take せて from the ない stem: 読まない → 読ませて. The extra さ is a common slip.' },
      { q: 'When is させていただく most natural?',
        o: ['For every action in a presentation', 'Only for the client’s actions', 'Only in casual speech', 'When the other side really allows it or it benefits them'], a: 3,
        why: 'It means “with your permission I humbly do it”. Without real permission or benefit, ご〜いたします is cleaner.' },
      { q: 'What is the right order for a strong request?',
        o: ['Request, reason, cushion', 'Cushion, reason, request', 'Reason, request, cushion', 'Request only'], a: 1,
        why: 'Cushion (恐れ入りますが), short reason (社内確認のため), then the ask.' }
    ],
    tryit: {
      task: '<b>Ask for more time.</b> You need a client to wait until Friday for your answer, because you must check internally. Write one polite sentence with a cushion, a reason and a request.',
      hint: 'Cushion: 恐れ入りますが. Reason: 社内確認のため. Request: お待ちいただけますか (or いただけないでしょうか).',
      solution: [
        '# Model answer',
        '恐れ入りますが、社内確認のため、',
        'お返事は金曜日までお待ちいただけますでしょうか。',
        '(osoreirimasu ga, shanai kakunin no tame,',
        ' o-henji wa kin’yōbi made o-machi itadakemasu deshō ka.)'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: /恐れ入りますが|恐縮ですが|お手数ですが/, msg: 'Start with a cushion such as 恐れ入りますが.' },
        { has: 'ため', msg: 'Give a short reason with 〜のため.' },
        { has: /いただけ(ます|ない)/, msg: 'Ask with いただけますか or いただけないでしょうか.' }
      ]
    }
  },
  'kdd-phone-out': {
    quiz: [
      { q: 'Your boss is out of the office. What do you tell a client?',
        o: ['森さんはいません。', '森部長は外出なさっています。', '森は外出しております。', '森は休んでいらっしゃいます。'], a: 2,
        why: 'Bare name and the humble おります. いません sounds blunt, and sonkeigo is wrong for your own side.' },
      { q: 'What does 折り返しお電話いたします mean?',
        o: ['We will call you back', 'Please call again', 'The line is bad', 'He is on another line'], a: 0,
        why: '折り返し is a return call. お + 電話 + いたす is humble because your side makes the call.' },
      { q: 'The line is bad and you cannot hear. What is the polite thing to say?',
        o: ['声が小さいです。', 'もう一回言ってください。', '聞こえません。', 'お電話が少し遠いようです。'], a: 3,
        why: 'Blame the line (電話が遠い), not the caller’s voice.' },
      { q: 'Why say 私、アレックスが承りました at the end?',
        o: ['To sound casual', 'So your boss knows who took the message', 'Because it is required by law', 'To end the call faster'], a: 1,
        why: 'It tells the caller (and later your boss) who took the message, so either can follow up.' }
    ],
    tryit: {
      task: '<b>Take the call.</b> Mr Okada of Kawase Foods calls for your department head Mori, who is off today. Write three lines: (1) say Mori is off today, (2) offer to take a message, (3) ask for his number just in case.',
      hint: 'Use あいにく, 本日は休みを取っております, ご用件を承ります and 念のため.',
      solution: [
        '# Model answer',
        '1. あいにく森は本日休みを取っております。',
        '2. よろしければ、ご用件を承ります。',
        '3. 念のため、お電話番号をお願いできますか。'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: '森は', msg: 'Name Mori with the bare name: 森は…' },
        { has: /休み|休んで/, msg: 'Say he is off today (休みを取っております).' },
        { has: '承ります', msg: 'Offer to take the message: ご用件を承ります.' },
        { has: '念のため', msg: 'Ask for the number “just in case” with 念のため.' }
      ]
    }
  },
  'kdd-email-shape': {
    quiz: [
      { q: 'You email a department but have no contact name. Which addressee is right?',
        o: ['川瀬フーズ 購買部 様', '川瀬フーズ 購買部 各位', '川瀬フーズ 購買部 御中', '川瀬フーズ 御中 佐伯様'], a: 2,
        why: '御中 is for an organisation with no name. Never put 御中 and 様 together.' },
      { q: 'What usually comes right after the addressee?',
        o: ['いつもお世話になっております。', 'The signature', 'The closing line', 'The attachment list'], a: 0,
        why: 'The greeting line comes next, then who you are, then the body.' },
      { q: 'What is wrong with 佐伯部長様?',
        o: ['Nothing', 'It is too casual', '部長 must come after 様', 'Title + 様 doubles the respect'], a: 3,
        why: 'A title is already respect. Write 部長 佐伯様: the title before the name, then 様.' },
      { q: 'Which subject is clearest?',
        o: ['お世話になっております', '【ご確認】12月分お見積書の送付', 'ご連絡', 'アレックスです'], a: 1,
        why: 'A good subject says the point; a 【】 tag shows the purpose at a glance.' }
    ],
    tryit: {
      task: '<b>Write the frame.</b> Write a short email to Ms Saeki (Purchasing, Kawase Foods) sending the January quote and asking her to check it by Wednesday. Include all seven parts.',
      hint: 'Subject, addressee, greeting, who you are, body (point first, then the ask), closing, signature.',
      solution: [
        '# Model answer',
        '件名：【ご確認】1月分お見積書の送付',
        '株式会社川瀬フーズ',
        '購買部 佐伯様',
        'いつもお世話になっております。',
        '青葉ロジスティクスのアレックスです。',
        '1月分のお見積書を添付いたします。',
        '水曜日までにご確認いただけますと幸いです。',
        '何卒よろしくお願いいたします。',
        'アレックス 青葉ロジスティクス 営業部'
      ].join('\n'),
      lang: 'notes',
      checks: [
        { has: '件名', msg: 'Add a subject line (件名).' },
        { has: '佐伯様', msg: 'Address her as 佐伯様.' },
        { has: 'お世話になっております', msg: 'Add the greeting line.' },
        { has: /幸いです|お願いいたします/, msg: 'Ask politely and close with a fixed line.' }
      ]
    }
  }
});
