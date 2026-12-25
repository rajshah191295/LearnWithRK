/* Meetings in Japanese track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All sentences are original; names and companies are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Meeting flow and roles',
      rows: [
        ['開始 kaishi', 'Open: お疲れさまです。時間になりましたので、始めます。'],
        ['議題確認 gidai kakunin', 'Agenda: 本日の議題は三つです。'],
        ['報告 → 議論', 'Reports, then discussion: ご意見はありますか。'],
        ['決定事項の確認', 'Decisions: では、本日の決定事項を確認します。'],
        ['司会 / 書記', 'Chair (time and turns) / note-taker (議事録)'],
        ['残り5分です', 'Five minutes left: the chair keeps time']
      ]
    },
    {
      h: '報連相 (report, inform, consult)',
      rows: [
        ['報告 hōkoku', 'Results and progress to your boss; conclusion first'],
        ['連絡 renraku', 'Facts to everyone concerned: ご連絡です。'],
        ['相談 sōdan', 'Before deciding: ご相談したいことがあるのですが…'],
        ['結論から申し上げますと', 'To start with the conclusion…'],
        ['悪い報告ほど早く', 'The worse the news, the sooner']
      ]
    },
    {
      h: 'Speaking up and asking',
      rows: [
        ['一点よろしいでしょうか', 'May I raise one point?'],
        ['以上です', 'That is all (end of my turn)'],
        ['補足させていただきます', 'Let me add something'],
        ['「〜」というのは、〜でしょうか', 'By “~”, do you mean ~?'],
        ['〜という理解でよろしいでしょうか', 'Is it right that I understand ~?'],
        ['恐れ入りますが、もう一度お願いできますか', 'Sorry, could you say that once more?']
      ]
    },
    {
      h: 'Presenting and summarising',
      rows: [
        ['PREP', '結論 → 理由 → 具体例 → 結論'],
        ['こちらのグラフをご覧ください', 'Please look at this chart'],
        ['次に、〜についてです', 'Next, about ~'],
        ['ここまでの内容をまとめます', 'Let me sum up so far'],
        ['決定事項 / 継続検討 / 宿題', 'Decided / still open / action items'],
        ['認識に相違はありませんか', 'Any difference in understanding?']
      ]
    },
    {
      h: 'Agreement, disagreement and decisions',
      rows: [
        ['根回し nemawashi', 'Talk to each key person before the meeting'],
        ['受け止める → ただ → 代案', 'Accept, cushion, offer an alternative'],
        ['〜という案もあるかと思います', 'There may also be the option of ~'],
        ['検討します', 'We will consider it (often a soft no)'],
        ['持ち帰って検討します', 'We will take it back (internal approval needed)'],
        ['稟議 ringi', 'Written approval route: 起案 → 課長 → 部長 → …']
      ]
    },
    {
      h: 'With clients',
      rows: [
        ['いつもお世話になっております', 'Standard greeting to clients'],
        ['確認のうえ、改めてご連絡いたします', 'I will check and get back to you'],
        ['次回の日程を決めさせていただけますか', 'May we set the next date?'],
        ['お詫び → 事実 → 原因 → 対策 → 今後', 'Order for reporting bad news'],
        ['【議事録】', 'Minutes subject tag; send the same day']
      ]
    }
  ],
  project: {
    title: 'Run a Meeting in Japanese, Start to Finish',
    intro: 'You will prepare, run and follow up a 30-minute meeting in Japanese for a fictional team: Hoshizora Systems is deciding whether to switch its team chat tool. You write every line yourself, so you can use it as a script in a real meeting.',
    steps: [
      '<b>Groundwork.</b> List three stakeholders (your boss, finance, IT), one concern each, and how you will adjust the plan. Write the line you use to ask each of them for time.',
      '<b>Agenda.</b> Write a three-item agenda in Japanese with minutes per item that add up to 30.',
      '<b>Opening and agenda lines.</b> Write the chair’s opening and agenda lines.',
      '<b>Your update.</b> Write a PREP update: the trial ran with 15 people for two weeks; 12 of 15 want to keep the tool; the cost would be ¥22,500 a month.',
      '<b>Disagreement.</b> Finance suggests waiting until next year. Write a soft reply with accept, cushion and an alternative.',
      '<b>Summary.</b> Write the closing summary: decisions, one open item, and at least two action items with who, what and by when.',
      '<b>Minutes.</b> Write the 議事録 email the same day, with subject, fields and closing line.'
    ],
    starter: [
      '# Meeting script · チャットツールの検討',
      '根回し:',
      '  課長 — concern: … / line: …',
      '  経理 — concern: … / line: …',
      '  情シス — concern: … / line: …',
      '議題 (30 min): 1. … ( ) 2. … ( ) 3. … ( )',
      '開始: …',
      'PREP: 結論 … / 理由 … / 具体例 … / 結論 …',
      '反対意見への返答: …',
      'まとめ: 決定事項 … / 継続検討 … / 宿題 …',
      '議事録メール: 件名 … / 本文 …'
    ].join('\n'),
    done: [
      'The agenda minutes add up to exactly 30',
      'The update starts with the conclusion and uses 12 of 15 (80%)',
      'The soft reply has all three parts: accept, cushion, alternative',
      'Every action item has who, what and by when',
      'The minutes email has a 【議事録】 subject and invites corrections',
      'Every line has a reading or an English note where a learner would need it'
    ],
    stretch: [
      'Record yourself reading the script aloud and time it against the agenda.',
      'Rewrite the opening and summary for an online meeting (mute, screen share, chat).',
      'Write the same update for a client instead of your team, in more formal keigo.'
    ]
  }
};
