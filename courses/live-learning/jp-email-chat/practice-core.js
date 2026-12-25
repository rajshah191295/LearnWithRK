/* Japanese Email & Chat Writing track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * All sentences are original. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jec-email-anatomy': {
    quiz: [
      { q: 'Which order do the six blocks of a Japanese business email follow?', o: [
          'Opening → addressee → body → who you are → signature → closing',
          'Addressee → opening → who you are → body → closing → signature',
          'Who you are → addressee → body → opening → closing → signature',
          'Addressee → body → opening → closing → who you are → signature'], a: 1,
        why: '宛名 → 挨拶 → 名乗り → 本文 → 結び → 署名. The reader knows who it is for, who is writing, and then why.' },
      { q: 'What does いつもお世話になっております do at the top of an email?', o: [
          'It thanks the reader for a specific favour last week',
          'It apologizes for writing',
          'It is a set opening that marks an ongoing work relationship',
          'It tells the reader the email is urgent'], a: 2,
        why: 'It is a fixed phrase, not literal thanks. For a first contact, use 初めてご連絡いたします instead.' },
      { q: 'Where should the purpose of the email go?', o: [
          'In the first line of the body, e.g. 〜の件でご連絡いたしました',
          'In the closing, just before よろしくお願いいたします',
          'Only in the subject line',
          'In the signature block'], a: 0,
        why: 'State the purpose first so the reader knows why you wrote before reading the details.' },
      { q: 'The longest line in the lesson’s email is 23 characters. What is the usual guide for line length?', o: [
          'No limit: let the mail app wrap the text',
          'About 10–15 characters',
          'About 30–35 characters, with a blank line between blocks',
          'Exactly 40 characters on every line'], a: 2,
        why: 'Many writers break lines at about 30–35 characters and leave blank lines between blocks, so the mail is easy to scan.' }
    ],
    tryit: {
      task: '<b>Write the frame.</b> You are Priya Nair at Kumo Works. Write the six blocks of an email to a regular client, 小林様 in the 総務部 of 株式会社みなと電機, saying you are sending this month’s report. Keep each line under 35 characters.',
      hint: 'Company → department → name + 様; the regular-client opening; company then your name; a purpose line; よろしくお願いいたします; a signature.',
      solution: [
        '株式会社みなと電機',
        '総務部　小林様',
        '',
        'いつもお世話になっております。',
        'クモワークスのナイルです。',
        '',
        '今月の月次報告書をお送りいたします。',
        'ご確認のほど、よろしくお願いいたします。',
        '',
        '―――――――――――',
        'クモワークス株式会社　開発部',
        'プリヤ・ナイル'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'jec-addressing': {
    quiz: [
      { q: 'Which addressee line is correct for a department head named Takahashi at a client?', o: ['高橋部長様', '営業部　部長　高橋様', '営業部御中　高橋様', '高橋さん'], a: 1,
        why: 'Put the title before the name and use one honorific, 様. 高橋部長様 doubles the honorific; 御中 never goes with 様.' },
      { q: 'You are writing to a company’s general enquiry address with no person named. What do you use?', o: ['様', '各位', '御中', 'さん'], a: 2,
        why: '御中 goes after a company or department name when no individual is named.' },
      { q: 'Which line addresses a group correctly?', o: ['皆様各位', '関係者各位', '各位様', '関係者御中様'], a: 1,
        why: '各位 already includes respect, so 皆様各位 and 各位様 double it.' },
      { q: 'In an internal email to your section chief, Mori, which addressee fits?', o: ['森様', '森課長', '森課長様', '森御中'], a: 1,
        why: 'Inside the company the title works as the honorific. 様 is for people outside.' }
    ],
    tryit: {
      task: '<b>Fix the addressee lines.</b> Correct each one: (1) (株)ひかり物産　佐々木部長様 (2) 経理部御中　中島様 (3) 営業部の皆様各位',
      hint: 'Write 株式会社 in full; one honorific per line; 各位 stands alone.',
      solution: '(1) 株式会社ひかり物産　部長　佐々木様 (copy whether 株式会社 comes before or after from their signature)\n(2) 経理部　中島様 (a person is named, so no 御中)\n(3) 営業部各位, or 営業部の皆様',
      lang: 'notes'
    }
  },
  'jec-chat-register': {
    quiz: [
      { q: 'Which request fits an email to a client?', o: ['資料見てもらえる？', '資料、見てもらえますか？', '資料をご確認いただけますでしょうか。', '資料チェックよろしく。'], a: 2,
        why: 'いただけますでしょうか is one of the softest written requests and suits outside the company.' },
      { q: 'What does a chat message usually drop compared with an email?', o: [
          'です・ます with seniors',
          'The addressee block, the self-introduction and the signature',
          'The deadline',
          'お疲れ様です'], a: 1,
        why: 'The channel already shows who is writing. Keep politeness, the ask and the time.' },
      { q: 'You ask your manager in Teams to check a file. Which line fits best?', o: ['確認をお願いできますか？', '確認して。', 'ご確認賜りますよう、何卒お願い申し上げます。', '確認してもらえる？'], a: 0,
        why: 'Short and still です・ます. The third option is a formal letter style, too heavy for chat.' },
      { q: 'When is plain form (見てもらえる？) acceptable?', o: [
          'With any colleague, because chat is casual',
          'With clients in a shared Slack channel',
          'With a close peer who uses plain form with you',
          'With your manager after 6 p.m.'], a: 2,
        why: 'Plain form is for close peers. With seniors, clients or people you do not know well, keep です・ます.' }
    ],
    tryit: {
      task: '<b>One request, three readers.</b> You need someone to send you the latest slides by 17:00. Write the request (1) in an email to a client, (2) in chat to your manager, (3) in chat to a teammate.',
      hint: 'Client: お送りいただけますでしょうか + cushion. Manager: お願いできますか. Teammate: もらえますか.',
      solution: '(1) お忙しいところ恐れ入りますが、最新の資料を本日17時までにお送りいただけますでしょうか。\n(2) お疲れ様です。最新のスライド、17時までに共有をお願いできますか？\n(3) 最新のスライド、17時までに送ってもらえますか？',
      lang: 'notes'
    }
  }
});
