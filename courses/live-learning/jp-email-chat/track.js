/* Japanese Email & Chat Writing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. All sentences are original. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The email frame',
      rows: [
        ['宛名', 'Company → department → title → name + 様 · e.g. 営業部　部長　高橋様'],
        ['挨拶', 'Regular: いつもお世話になっております · first contact: 初めてご連絡いたします · internal: お疲れ様です'],
        ['名乗り', 'Company first, then your name: クモワークスのマーティンです'],
        ['本文', 'Purpose first: 〜の件でご連絡いたしました · then details'],
        ['結び', 'よろしくお願いいたします (+ ご不明な点がございましたら、お知らせください)'],
        ['Layout', 'Lines of about 30–35 characters · a blank line between blocks · no indent']
      ]
    },
    {
      h: 'Addressing',
      rows: [
        ['様', 'A person outside the company · never with a title: ✗ 高橋部長様'],
        ['御中', 'An organization, no person named · never with 様'],
        ['各位', 'A group: 関係者各位 · ✗ 皆様各位'],
        ['Inside', 'The title is the honorific: 森課長 · peers: 田中さん'],
        ['株式会社', 'Copy the official name, before or after · never (株) in the 宛名']
      ]
    },
    {
      h: 'Requests, replies, refusals',
      rows: [
        ['Cushions', 'お手数ですが · 恐れ入りますが · お忙しいところ恐れ入りますが · 可能でしたら'],
        ['Soft asks', '〜いただけますか → 〜いただけますでしょうか → 〜いただけますと幸いです'],
        ['Deadline', 'Date + weekday: 1月15日（金）までに · never only なるべく早く'],
        ['Replies', '受領: 確かに受領いたしました · 承知: 承知いたしました · 御礼: ご連絡ありがとうございます'],
        ['Need time', '確認のうえ、〇日までにご連絡いたします'],
        ['Saying no', 'Thanks → 誠に恐縮ですが、見送らせていただきます → reason → 代案']
      ]
    },
    {
      h: 'Subjects, apologies, follow-ups',
      rows: [
        ['Subject', '【tag】 + topic + action (+ date): 【ご確認】見積書（1/22まで）'],
        ['Tags', '【ご依頼】 request · 【ご確認】 please check · 【共有】 FYI · 【至急】 urgent (rarely) · 【お詫び】 apology'],
        ['Attachments', '〜を添付いたしますので、ご査収ください · file name: date_topic_version'],
        ['Apology order', 'お詫び → 事実 → 原因 → 対応 → 再発防止 → お詫び'],
        ['Strength', '失礼いたしました (small) · 申し訳ございません (standard) · 深くお詫び申し上げます (serious)'],
        ['Follow-up', 'After 2–3 business days, same thread: その後いかがでしょうか · もし行き違いでしたら、ご容赦ください']
      ]
    },
    {
      h: 'Chat (Slack / Teams)',
      rows: [
        ['One post', 'Greeting + ask + deadline in one message, not お疲れ様です alone'],
        ['Mentions', '@name for the person you need · @channel / @here only for team-wide news'],
        ['Threads', 'Reply in the thread · incident posts start with 【time】'],
        ['Reactions', '✅ done · 👀 looking · 🙏 thanks: can replace a one-word reply'],
        ['Register', 'Client email: いただけますでしょうか · manager chat: お願いできますか · teammate: もらえますか'],
        ['OK words', '了解です (peers) · 承知しました (seniors, clients) · かしこまりました (customers)']
      ]
    },
    {
      h: 'Work situations',
      rows: [
        ['Incident', '第一報 fast → 続報 on time → 復旧報告 with numbers → 報告書 · 暫定対応 / 恒久対応'],
        ['Time zones', 'Write 日本時間 · JST = UTC+9, IST = UTC+5:30 (3.5 h) · three slots with weekdays'],
        ['Calendar', 'Check Japanese national holidays (e.g. 2/11, 2/23) and New Year / early-May closures'],
        ['AI drafts', 'Check frame, keigo for each side, weekdays and numbers against the source'],
        ['Data', 'Client data only in tools your company allows']
      ]
    }
  ],
  project: {
    title: 'Your Japanese Email & Chat Kit',
    intro: 'Build a personal kit for one real or realistic work situation: a request to a client that turns into a short email thread and a team chat. You will write the emails and chat posts in Japanese and check them with the track’s checklists.',
    steps: [
      '<b>Pick the situation.</b> Choose a client, a request (data, approval, a meeting), and a deadline. Write who the reader is and which side each person is on.',
      '<b>Signature and frame.</b> Write your signature block and a reusable frame: 宛名, 挨拶, 名乗り, a body placeholder, 結び.',
      '<b>The request email.</b> Subject with a 【tag】, topic and date; four parts in the body: cushion, soft ask, deadline with the weekday, reason.',
      '<b>The reply.</b> Write the client’s short reply (受領 or 承知) and your thank-you reply in the same thread, with “Re:”.',
      '<b>A follow-up.</b> Assume one reply never came: count 2–3 business days (check Japanese holidays) and write the reminder with a new date.',
      '<b>Team chat.</b> Write one complete chat post to a teammate asking for help, with a mention and a deadline, and the teammate’s reply in the thread.',
      '<b>A refusal or an apology.</b> Write one: decline an extra request in four moves, or apologize for a small mistake in the six-block order.',
      '<b>Review.</b> Run every message through the checklist below. If you used a translation tool, review it as in the AI-draft lesson.'
    ],
    starter: [
      '# 1 Situation',
      'Client: [company] [department] [name]様',
      'Request: [ ] · Deadline: [date + weekday]',
      '',
      '# 2 Signature',
      '―――――――――――',
      '[company]　[team]',
      '[your name]',
      '',
      '# 3 Request email',
      '件名：【ご依頼】[topic]（[m/d]まで）',
      '[company]　[name]様',
      'いつもお世話になっております。[my company]の[my name]です。',
      '[topic]の件でご連絡いたしました。',
      '[reason]ため、お手数ですが、',
      '[date + weekday]までに[verb]いただけますと幸いです。',
      'よろしくお願いいたします。',
      '',
      '# 4 Follow-up (after 2–3 business days)',
      '[date]にお送りした[topic]の件、その後いかがでしょうか。',
      'もし行き違いでしたら、ご容赦ください。',
      '',
      '# 5 Team chat',
      '@[name]さん お疲れ様です。',
      '[ask]をお願いできますか？ [time]までにいただけると助かります。'
    ].join('\n'),
    lang: 'notes',
    done: [
      'Every external email has all six blocks, with lines of about 35 characters or fewer.',
      'Every addressee line has exactly one honorific (様, 御中 or 各位).',
      'Every date has the correct weekday (checked against a calendar).',
      'No 〜てください to the client; requests use いただけますか or softer.',
      'Your own side never gets 様 or honorific verbs.',
      'The chat post is one complete message with a mention and a time.'
    ],
    stretch: [
      '<b>Incident drill:</b> write a 第一報, a 続報 and a 復旧報告 for a made-up outage, with times that add up.',
      '<b>Time zones:</b> schedule a meeting between Tokyo and a city with daylight saving (e.g. London) in both summer and winter.',
      '<b>Templates:</b> save your frame, request and follow-up as templates in your mail app.',
      '<b>Peer review:</b> swap emails with a classmate or a Japanese-speaking colleague and mark each other’s keigo.'
    ]
  }
};
