/* Japanese Email & Chat Writing track: Intermediate lessons (level 'mid'): request emails, replies,
 * subject lines and attachments, Slack and Teams basics. Uses the stage kit window.TJPEC from core.js.
 * Stage is 800 x 450 px. Steps find their note line by its Japanese key (text before " ·").
 * Every step paints its full end state. Every class and id starts with tjpemailcha- (CSS: intermediate.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJPEC;
  var I = K.I, P = K.P, paint = K.paint, jp = K.jp;
  var S = [];

  /* ======================= 4. Writing a request email ======================= */
  var Q = P + 'rq-';
  var RQ_D = [2027, 1, 15];
  var RQ_DATE = K.jd(RQ_D[0], RQ_D[1], RQ_D[2]);
  if (RQ_DATE !== '1月15日（金）') throw new Error('request-email: date data');
  var rqCode = [
    '# A request in four parts',
    '前置き · cushion: お忙しいところ恐れ入りますが',
    '依頼 · the ask: 〜いただけますでしょうか',
    '期限 · by when: ' + RQ_DATE + 'までに',
    '理由 · why, in one short line: 〜のため',
    '',
    '# Cushion words',
    'お手数ですが · sorry for the trouble',
    '恐れ入りますが · I am sorry to ask',
    '可能でしたら · if possible',
    '',
    '# From direct to soft',
    'してください · an instruction: too direct for clients',
    'していただけますか · a polite ask',
    'していただけますでしょうか · softer',
    'していただけますと幸いです · softest, for writing',
    '',
    '# Dates',
    '曜日 · always add the weekday'
  ];
  var rqAt = K.finder(rqCode, 'request-email');
  var PZ = {
    bare: ['資料を送ってください。', 'instruction', 'red'],
    ask: ['資料をお送りいただけますか。', 'polite ask', 'blue'],
    soft: ['資料をお送りいただけますでしょうか。', 'softer ask', 'purple'],
    soft2: ['資料をお送りいただけますでしょうか。', 'the ask', 'purple'],
    cush: ['お忙しいところ恐れ入りますが、', 'cushion', 'green'],
    date: [RQ_DATE + 'までに', 'deadline + weekday', 'amber'],
    why: ['社内の検討会議で使うため、', 'reason', 'gray']
  };
  /* formality of each version, 0-100; the meter must rise as the request softens */
  var RQ_LV = [30, 55, 72, 84, 84, 86];
  for (var qi = 1; qi < RQ_LV.length; qi++) if (RQ_LV[qi] < RQ_LV[qi - 1]) throw new Error('request-email: meter data');
  /* the four endings: ending, reading, note, meter value */
  var RQ_END = [
    ['してください', 'shite kudasai', 'an instruction', 30],
    ['していただけますか', 'shite itadakemasu ka', 'a polite ask', 55],
    ['していただけますでしょうか', 'shite itadakemasu deshō ka', 'softer', 72],
    ['していただけますと幸いです', 'shite itadakemasu to saiwai desu', 'softest, in writing', 90]
  ];
  RQ_END.forEach(function (e) { rqAt(e[0] + ' ·'); });
  var RQ_ROWS = [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　営業部　高橋様' },
    { gap: 1 }, { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' },
    { gap: 1 }, { t: '本文', tt: 'amber', j: '新店舗の売上データの件でご連絡いたしました。' },
    { t: '本文', tt: 'amber', j: '社内の検討会議で使うため、お忙しいところ恐れ入りますが、', e: 'reason + cushion', s: 'on' },
    { t: '本文', tt: 'amber', j: RQ_DATE + 'までにお送りいただけますと幸いです。', e: 'deadline + softest ask', s: 'on' },
    { gap: 1 }, { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ];
  var RQ_ALL = [Q + 'line', Q + 'meter', Q + 'side', Q + 'end', Q + 'mail', Q + 'moral'];
  var rqLine = function (step, pieces, verdict, lv, side) {
    return { line: step.line, say: step.say, run: function (a) {
      K.lineSet(a, Q + 'line', pieces, verdict);
      K.meterSet(a, Q + 'meter', lv);
      K.sideSet(a, Q + 'side', side[0], side[1], side[2]);
      paint(a, RQ_ALL, Q + 'line ' + Q + 'meter ' + Q + 'side');
    }, wait: step.wait || 4000 };
  };
  S.push({
    level: 'mid', id: 'jec-request-email', title: 'Writing a Request Email', pillar: 'Email', file: 'request-email.md',
    tag: 'A good request has four parts: a <b>cushion</b>, a soft <b>ask</b>, a <b>deadline</b> with the weekday, and a short <b>reason</b>.',
    code: rqCode.join('\n'),
    html: K.line(Q + 'line', 20, 16, 760) +
      K.meter(Q + 'meter', 160, 196, 480) +
      K.side(Q + 'side', 160, 252, 480, 132) +
      I(Q + 'end', 20, 16, '<div class="hd">Four endings, from direct to soft</div>' + RQ_END.map(function (e, k) {
        return '<div class="' + P + 'er" id="' + Q + 'e' + k + '"><span class="' + P + 'j">' + e[0] + '</span><span class="' + P + 'ro">' + e[1] + '</span>' +
          '<small>' + e[2] + '</small><i><b style="width:' + e[3] + '%"></b></i></div>';
      }).join(''), { w: 760, cls: 'card purple hidden' }) +
      K.mail(Q + 'mail', 60, 12, 680, 378) +
      K.moral(Q + 'moral', 'Cushion + soft ask + date with weekday + reason = a request people say yes to'),
    steps: [
      rqLine({ line: rqAt('してください ·'), say: 'You need sales data from a client. <b>送ってください</b> is grammatical, but it is an instruction: too direct for a client.' },
        [PZ.bare], [false, 'An instruction, not a request'], RQ_LV[0], ['てください', K.li('Fine for a colleague giving directions; to a client it sounds like an order.', P + 'warn')]),
      rqLine({ line: rqAt('していただけますか ·'), say: 'Turn it into a question with <b>いただけますか</b> (“could I receive the favour of…”), and use the polite お送り.' },
        [PZ.ask], [true, 'A polite request'], RQ_LV[1], ['お + stem + いただく', K.li('お送り + いただけますか: the reader does the favour, you receive it.')]),
      rqLine({ line: rqAt('していただけますでしょうか ·'), say: 'Adding <b>でしょうか</b> makes it softer still: it asks whether it is possible at all.' },
        [PZ.soft], [true, 'Softer'], RQ_LV[2], ['でしょうか', K.li('The most common soft ending in client emails.')]),
      rqLine({ line: rqAt('前置き ·', 'お手数ですが ·', '恐れ入りますが ·'), say: 'Put a <b>cushion</b> in front. お忙しいところ恐れ入りますが admits you are taking their time before you ask.' },
        [PZ.cush, PZ.soft2], [true, 'Cushion + ask'], RQ_LV[3], ['クッション言葉', K.li('お手数ですが · sorry for the trouble') + K.li('恐れ入りますが · I am sorry to ask') + K.li('可能でしたら · if possible')]),
      rqLine({ line: rqAt('期限 ·', '曜日 ·'), say: 'Now the <b>deadline</b>, with the weekday: ' + RQ_DATE + '. Without a date, “soon” means something different to every reader.' },
        [PZ.cush, PZ.date, PZ.soft2], [true, 'Cushion + deadline + ask'], RQ_LV[4], ['日付 + 曜日', K.li(RQ_DATE + ' · the weekday double-checks the date.') + K.li('✗ なるべく早く · “as soon as possible” sets no date', P + 'no')]),
      rqLine({ line: rqAt('理由 ·'), say: 'One short <b>reason</b> helps the reader act: 社内の検討会議で使うため, “for an internal review meeting”.' },
        [PZ.why, PZ.cush, PZ.date, PZ.soft2], [true, 'All four parts'], RQ_LV[5], ['理由', K.li('One line is enough. A long reason reads like an excuse.')]),
      { line: rqAt('していただけますと幸いです ·'), say: 'In writing, <b>いただけますと幸いです</b> (“I would be grateful if…”) is softest of all. Pick the level that fits the reader.', run: function (a) {
        RQ_END.forEach(function (e, k) { a.rm(Q + 'e' + k, P + 'on'); });
        a.add(Q + 'e3', P + 'on');
        paint(a, RQ_ALL, Q + 'end');
      }, wait: 4200 },
      { line: rqAt('理由 ·', '期限 ·'), say: 'In the email, the four parts sit in the <b>body</b>, right after the purpose line. Short lines, one idea each.', run: function (a) {
        K.mailSet(a, Q + 'mail', { ttl: 'New message', to: 'takahashi@aozora-foods.example', sj: '【ご依頼】新店舗の売上データ（1/15まで）', rows: RQ_ROWS });
        paint(a, RQ_ALL, Q + 'mail');
      }, wait: 4400 },
      { line: rqAt('前置き ·', '依頼 ·', '期限 ·', '理由 ·'), say: 'A request people say yes to: <b>cushion</b>, a soft <b>ask</b>, a <b>date with the weekday</b>, and one line of <b>reason</b>.', run: function (a) {
        K.mailSet(a, Q + 'mail', { ttl: 'New message', to: 'takahashi@aozora-foods.example', sj: '【ご依頼】新店舗の売上データ（1/15まで）', rows: RQ_ROWS });
        paint(a, RQ_ALL, Q + 'mail ' + Q + 'moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Replying: received, understood, thanks ======================= */
  var Y = P + 'rp-';
  var rpCode = [
    '# Reply fast, even if short',
    '受領 · got it: 確かに受領いたしました',
    '承知 · understood, will do: 承知いたしました',
    '御礼 · thanks first: ご連絡ありがとうございます',
    '',
    '# 了解 or 承知?',
    '了解です · fine with peers in chat',
    '承知しました · to seniors and clients',
    'かしこまりました · very polite, often to customers',
    '',
    '# Subject line',
    'Re: · keep it; one topic, one thread',
    '',
    '# Quoting',
    '引用 · quote only the lines you answer (>)',
    '',
    '# When you need time',
    '確認のうえ · I will check and reply by a date'
  ];
  var rpAt = K.finder(rpCode, 'replies');
  var RP_D = [2027, 1, 20];
  var RP_DATE = K.jd(RP_D[0], RP_D[1], RP_D[2]);
  if (RP_DATE !== '1月20日（水）') throw new Error('replies: date data');
  var RP_IN = { ttl: 'Inbox', to: 'From: 高橋 (あおぞらフーズ)', sj: '打ち合わせ日程のご確認', rows: [
    { j: 'クモワークス株式会社　マーティン様' }, { gap: 1 },
    { j: 'いつもお世話になっております。あおぞらフーズの高橋です。' }, { gap: 1 },
    { j: '次回の打ち合わせを' + RP_DATE + ' 14時からでお願いできますでしょうか。', e: 'the question', s: 'on' },
    { j: 'また、議事録を添付いたしましたので、ご確認ください。', e: 'a second item', s: 'on' }, { gap: 1 },
    { j: 'よろしくお願いいたします。' }
  ] };
  /* three short reply types: key, Japanese, reading, English, tone */
  var RP_T = [
    ['受領', '確かに受領いたしました。', 'tashika ni juryō itashimashita', 'I have received it.', 'blue'],
    ['承知', '承知いたしました。', 'shōchi itashimashita', 'Understood; I will do so.', 'green'],
    ['御礼', 'ご連絡ありがとうございます。', 'go-renraku arigatō gozaimasu', 'Thank you for your message.', 'purple']
  ];
  RP_T.forEach(function (t) { rpAt(t[0] + ' ·'); });
  /* “OK” words: word, reading, who, meter */
  var RP_OK = [
    ['了解です', 'ryōkai desu', 'peers, in chat', 30],
    ['承知しました', 'shōchi shimashita', 'seniors and clients', 70],
    ['かしこまりました', 'kashikomarimashita', 'customers, very polite', 88]
  ];
  RP_OK.forEach(function (w) { rpAt(w[0] + ' ·'); });
  var RP_OUT = function (quote) {
    return { ttl: 'Reply', to: 'takahashi@aozora-foods.example', sj: 'Re: 打ち合わせ日程のご確認', rows: [
      { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 },
      { t: '御礼', tt: 'purple', j: 'ご連絡ありがとうございます。クモワークスのマーティンです。' }, { gap: 1 }
    ].concat(quote ? [{ t: '引用', tt: 'gray', j: '> ' + RP_DATE + ' 14時からでお願いできますでしょうか。', s: 'done' }] : []).concat([
      { t: '承知', tt: 'green', j: RP_DATE + ' 14時から、承知いたしました。', s: quote ? 'on' : '' },
      { t: '受領', tt: 'blue', j: '議事録も確かに受領いたしました。', s: quote ? 'on' : '' },
      { t: '確認', tt: 'amber', j: '内容を確認のうえ、明日中にご連絡いたします。', s: quote ? 'on' : '' }, { gap: 1 },
      { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
    ]) };
  };
  var RP_ALL = [Y + 'in', Y + 'side', Y + 'types', Y + 'ok', Y + 'out', Y + 'moral'];
  S.push({
    level: 'mid', id: 'jec-replies', title: 'Replying: Received, Understood, Thanks', pillar: 'Email', file: 'replies.md',
    tag: 'A quick, short reply builds trust. Learn the <b>three reply moves</b>, the right word for “OK”, and how to keep the thread tidy.',
    code: rpCode.join('\n'),
    html: K.mail(Y + 'in', 16, 12, 480, 300) + K.side(Y + 'side', 512, 12, 272, 300) +
      I(Y + 'types', 16, 12, '<div class="hd">Three reply moves</div>' + RP_T.map(function (t, k) {
        return '<div class="' + P + 'tp ' + t[4] + '" id="' + Y + 't' + k + '"><b>' + t[0] + '</b><span>' + jp(t[1], t[2], t[3]) + '</span></div>';
      }).join(''), { w: 768, cls: 'card gray hidden' }) +
      I(Y + 'ok', 16, 12, '<div class="hd">Which “OK”?</div>' + RP_OK.map(function (w, k) {
        return '<div class="' + P + 'er" id="' + Y + 'o' + k + '"><span class="' + P + 'j">' + w[0] + '</span><span class="' + P + 'ro">' + w[1] + '</span>' +
          '<small>' + w[2] + '</small><i><b style="width:' + w[3] + '%"></b></i></div>';
      }).join(''), { w: 768, cls: 'card green hidden' }) +
      K.mail(Y + 'out', 16, 12, 768, 378) +
      K.moral(Y + 'moral', 'Thank, confirm, say what happens next — all in a few short lines'),
    steps: [
      { line: 0, say: 'Takahashi-sama asks to confirm a <b>meeting date</b> and sends minutes. Two items, so your reply should answer <b>both</b>.', run: function (a) {
        K.mailSet(a, Y + 'in', RP_IN);
        K.sideSet(a, Y + 'side', 'What they need', K.li('① a yes or no for ' + RP_DATE + ' 14:00') + K.li('② to know the minutes arrived'), 'amber');
        paint(a, RP_ALL, Y + 'in ' + Y + 'side');
      }, wait: 4000 },
      { line: rpAt('受領 ·', '承知 ·', '御礼 ·'), say: 'Most replies combine three small moves: <b>受領</b> (received), <b>承知</b> (understood) and <b>御礼</b> (thanks).', run: function (a) {
        RP_T.forEach(function (t, k) { a.rm(Y + 't' + k, P + 'on'); });
        paint(a, RP_ALL, Y + 'types');
      }, wait: 4000 },
      { line: rpAt('了解です ·'), say: '<b>了解です</b> (ryōkai desu) is fine with peers in chat, but many people find it too casual for seniors and clients.', run: function (a) {
        RP_OK.forEach(function (w, k) { a.rm(Y + 'o' + k, P + 'on'); }); a.add(Y + 'o0', P + 'on');
        paint(a, RP_ALL, Y + 'ok');
      }, wait: 4000 },
      { line: rpAt('承知しました ·', 'かしこまりました ·'), say: 'For a client, use <b>承知しました</b> or 承知いたしました. かしこまりました is even more polite, common with customers.', run: function (a) {
        RP_OK.forEach(function (w, k) { a.rm(Y + 'o' + k, P + 'on'); }); a.add(Y + 'o1', P + 'on'); a.add(Y + 'o2', P + 'on');
        paint(a, RP_ALL, Y + 'ok');
      }, wait: 4000 },
      { line: rpAt('Re: ·'), say: 'Hit <b>Reply</b> and keep “Re:” and the subject. One topic, one thread: the reader finds the history in one place.', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(false));
        a.text(Y + 'out-b', '');
        paint(a, RP_ALL, Y + 'out');
        a.flash(Y + 'out-sj');
      }, wait: 3800 },
      { line: rpAt('御礼 ·'), say: 'Open with <b>thanks</b> for their message instead of the usual opening, then name yourself.', run: function (a) {
        var st = RP_OUT(false); st.rows = st.rows.slice(0, 3);
        K.mailSet(a, Y + 'out', st);
        paint(a, RP_ALL, Y + 'out');
      }, wait: 3800 },
      { line: rpAt('承知 ·', '受領 ·', '確認のうえ ·'), say: 'Answer each item: <b>承知</b> for the date, <b>受領</b> for the minutes, and <b>確認のうえ</b> with a time for what you still need to read.', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(false));
        paint(a, RP_ALL, Y + 'out');
      }, wait: 4200 },
      { line: rpAt('引用 ·'), say: 'When a mail has many questions, <b>quote</b> just the line you answer with “>” and reply under it. Do not quote the whole mail back.', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(true));
        paint(a, RP_ALL, Y + 'out');
      }, wait: 4200 },
      { line: rpAt('受領 ·', '確認のうえ ·'), say: 'Reply <b>fast</b>, even if short: many teams aim for the same business day. If you need time, say when you will answer.', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(true));
        paint(a, RP_ALL, Y + 'out ' + Y + 'moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Subject lines and attachments ======================= */
  var J = P + 'sj-';
  var sjCode = [
    '# Subject = topic + action (+ date)',
    '悪い例 · お願い / 先日の件 / 無題',
    '良い例 · 【ご確認】見積書（1/22まで）',
    '',
    '# Bracket tags',
    '【ご依頼】 · a request',
    '【ご確認】 · please check',
    '【共有】 · for your information, no action',
    '【至急】 · urgent: use rarely',
    '',
    '# Attachments',
    '添付 · say it in the body: 〜を添付いたします',
    'ご査収 · please check and accept: ご査収ください',
    'ファイル名 · date + topic + version',
    '',
    '# Sending passwords',
    'PPAP · zip + password in a second mail: many firms dropped it',
    '共有リンク · a link with access control instead'
  ];
  var sjAt = K.finder(sjCode, 'subject-lines');
  if (K.wd(2027, 1, 22) !== '金') throw new Error('subject-lines: date data');
  /* inbox: subject, from, vague? */
  var SJ_IN = [
    ['お願い', '佐藤', 1],
    ['【ご確認】見積書（1/22まで）', '高橋', 0],
    ['先日の件', '山口', 1],
    ['【共有】1月の定例会議の議事録', '森', 0],
    ['無題', '小林', 1],
    ['【ご依頼】新店舗の売上データ（1/15まで）', 'マーティン', 0]
  ];
  var SJ_VAGUE = SJ_IN.filter(function (m) { return m[2]; }).length;
  if (SJ_IN.length !== 6 || SJ_VAGUE !== 3) throw new Error('subject-lines: inbox data');
  /* tags: tag, meaning, tone */
  var SJ_TAG = [['【ご依頼】', 'a request', 'blue'], ['【ご確認】', 'please check', 'green'], ['【共有】', 'FYI, no action', 'gray'], ['【至急】', 'urgent: rarely', 'red']];
  SJ_TAG.forEach(function (t) { sjAt(t[0] + ' ·'); });
  var SJ_FILE = '20270118_見積書_v2.pdf';
  var SJ_ALL = [J + 'inbox', J + 'side', J + 'side2', J + 'line', J + 'tags', J + 'mail', J + 'ppap', J + 'moral'];
  var sjInbox = function (a, mode) {
    SJ_IN.forEach(function (m, k) {
      a.rm(J + 'm' + k, P + 'bad ' + P + 'good');
      if (mode === 'judge') a.add(J + 'm' + k, m[2] ? P + 'bad' : P + 'good');
    });
  };
  var sjTags = function (a, on) { SJ_TAG.forEach(function (t, k) { a.rm(J + 't' + k, P + 'on'); if (on.indexOf(k) >= 0) a.add(J + 't' + k, P + 'on'); }); };
  var SJ_MAIL = { ttl: 'New message', to: 'takahashi@aozora-foods.example', sj: '【ご確認】見積書（1/22まで）', rows: [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 },
    { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' }, { gap: 1 },
    { t: '本文', tt: 'amber', j: 'ご依頼いただいた見積書を添付いたしますので、', e: 'say the attachment in the body', s: 'on' },
    { t: '本文', tt: 'amber', j: 'ご査収くださいますよう、お願いいたします。', e: 'please check and accept', s: 'on' },
    { t: '添付', tt: 'purple', j: '📎 ' + SJ_FILE, e: 'date + topic + version', s: 'on' }, { gap: 1 },
    { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ] };
  S.push({
    level: 'mid', id: 'jec-subject-lines', title: 'Subject Lines and Attachments', pillar: 'Email', file: 'subject-lines.md',
    tag: 'A busy reader decides from the <b>subject line</b>. Say the topic, the action and the date, and handle attachments safely.',
    code: sjCode.join('\n'),
    html: I(J + 'inbox', 16, 12, '<div class="' + P + 'ibh">Inbox · Takahashi</div>' + SJ_IN.map(function (m, k) {
        return '<div class="' + P + 'ib" id="' + J + 'm' + k + '"><span>' + m[1] + '</span><b>' + m[0] + '</b></div>';
      }).join(''), { w: 460, cls: P + 'mail hidden' }) +
      K.side(J + 'side', 492, 12, 292, 270) + K.side(J + 'side2', 590, 12, 194, 300) +
      K.line(J + 'line', 20, 20, 760) +
      I(J + 'tags', 20, 180, '<div class="hd">Bracket tags</div><div class="' + P + 'tgs">' + SJ_TAG.map(function (t, k) {
        return '<div class="' + P + 'tgc ' + t[2] + '" id="' + J + 't' + k + '"><b>' + t[0] + '</b><small>' + t[1] + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      K.mail(J + 'mail', 16, 12, 558, 378) +
      I(J + 'ppap', 20, 30, '<div class="' + P + 'pp" id="' + J + 'p0"><div class="hd">PPAP · two mails</div>' +
        '<div class="' + P + 'pm">✉ 1 · 見積書.zip 🔒</div><div class="' + P + 'pm">✉ 2 · パスワード: ********</div>' +
        '<div class="' + P + 'pw">Same channel: whoever gets mail 1 can usually get mail 2. Many security scanners cannot open the zip either.</div></div>' +
        '<div class="' + P + 'pp" id="' + J + 'p1"><div class="hd">Share link</div>' +
        '<div class="' + P + 'pm">🔗 storage.example/s/8F2K…</div><div class="' + P + 'pm">👤 takahashi@aozora-foods.example only</div>' +
        '<div class="' + P + 'pw">Access is checked by the storage service, and you can revoke the link later.</div></div>', { w: 760, cls: P + 'ppw hidden' }) +
      K.moral(J + 'moral', 'Tag + topic + action + date in the subject; say the attachment in the body'),
    steps: [
      { line: 0, say: 'Here is a client’s inbox. Only some subjects tell the reader <b>what</b> the mail is about before opening it.', run: function (a) {
        sjInbox(a, '');
        K.sideSet(a, J + 'side', 'The reader', K.li('Dozens of mails a day. Opens the clear ones first.'), 'gray');
        paint(a, SJ_ALL, J + 'inbox ' + J + 'side');
      }, wait: 3800 },
      { line: sjAt('悪い例 ·'), say: SJ_VAGUE + ' of ' + SJ_IN.length + ' subjects are <b>vague</b>: お願い, 先日の件, 無題. The reader cannot tell the topic, the action or the urgency.', run: function (a) {
        sjInbox(a, 'judge');
        K.sideSet(a, J + 'side', 'Vague: ' + SJ_VAGUE + ' of ' + SJ_IN.length, K.li('お願い · a request for what?', P + 'no') + K.li('先日の件 · which matter?', P + 'no') + K.li('無題 · no subject at all', P + 'no'), 'red');
        paint(a, SJ_ALL, J + 'inbox ' + J + 'side');
      }, wait: 4200 },
      { line: sjAt('良い例 ·'), say: 'A clear subject has a <b>topic</b>, an <b>action</b> and, if there is one, a <b>date</b>.', run: function (a) {
        K.lineSet(a, J + 'line', [['【ご確認】', 'action', 'green'], ['見積書', 'topic', 'blue'], ['（1/22まで）', 'date', 'amber']], [true, 'Readable in one second']);
        sjTags(a, []);
        paint(a, SJ_ALL, J + 'line');
      }, wait: 4000 },
      { line: sjAt('【ご依頼】 ·', '【ご確認】 ·', '【共有】 ·'), say: 'Many teams start the subject with a <b>bracket tag</b> in 【】. It tells the reader what kind of action you need.', run: function (a) {
        K.lineSet(a, J + 'line', [['【ご確認】', 'action', 'green'], ['見積書', 'topic', 'blue'], ['（1/22まで）', 'date', 'amber']], [true, 'Readable in one second']);
        sjTags(a, [0, 1, 2]);
        paint(a, SJ_ALL, J + 'line ' + J + 'tags');
      }, wait: 4000 },
      { line: sjAt('【至急】 ·'), say: '<b>【至急】</b> (urgent) works only if you rarely use it. For a real emergency, call or message as well.', run: function (a) {
        K.lineSet(a, J + 'line', [['【至急】', 'urgent', 'red'], ['見積書', 'topic', 'blue']], [false, 'Urgent every week = never urgent']);
        sjTags(a, [3]);
        paint(a, SJ_ALL, J + 'line ' + J + 'tags');
      }, wait: 4000 },
      { line: sjAt('添付 ·', 'ご査収 ·'), say: 'Say the attachment in the <b>body</b>: 添付いたしますので、ご査収ください, “please check and accept the attached”.', run: function (a) {
        K.mailSet(a, J + 'mail', SJ_MAIL);
        K.sideSet(a, J + 'side2', 'ご査収 go-sashū', K.li('Formal: for documents such as quotes and invoices.') + K.li('Simpler: ご確認ください'), 'purple');
        paint(a, SJ_ALL, J + 'mail ' + J + 'side2');
      }, wait: 4200 },
      { line: sjAt('ファイル名 ·'), say: 'Name the file so it sorts and explains itself: <b>date + topic + version</b>, like ' + SJ_FILE + '.', run: function (a) {
        K.mailSet(a, J + 'mail', SJ_MAIL);
        K.sideSet(a, J + 'side2', 'ファイル名', K.li('✗ 見積書(最新)(2).pdf', P + 'no') + K.li('✓ ' + SJ_FILE, P + 'yes'), 'green');
        paint(a, SJ_ALL, J + 'mail ' + J + 'side2');
      }, wait: 4000 },
      { line: sjAt('PPAP ·', '共有リンク ·'), say: 'An old habit, <b>PPAP</b>, sends a zip and then its password in a second mail. Many companies and offices have dropped it for <b>share links</b>.', run: function (a) {
        paint(a, SJ_ALL, J + 'ppap');
      }, wait: 4400 },
      { line: sjAt('良い例 ·', '添付 ·'), say: 'So: a tag, a topic, an action and a date in the <b>subject</b>; the attachment named in the <b>body</b>; and a safe way to share files.', run: function (a) {
        sjInbox(a, 'judge');
        K.sideSet(a, J + 'side', 'Rewrite the vague ones', K.li('お願い → 【ご依頼】請求書の再発行', P + 'yes') + K.li('先日の件 → 【ご確認】1/18の打ち合わせ内容', P + 'yes'), 'green');
        paint(a, SJ_ALL, J + 'inbox ' + J + 'side ' + J + 'moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 7. Slack and Teams basics ======================= */
  var C = P + 'cb-';
  var cbCode = [
    '# One message, not three',
    '単発 · ✗ お疲れ様です → wait → the ask',
    '一括 · greeting + ask + deadline in one post',
    '',
    '# Mentions',
    'メンション · @name when you need that person',
    '全体通知 · @channel / @here only for team-wide news',
    '',
    '# Threads',
    'スレッド · answer in the thread, not the channel',
    '',
    '# Reactions',
    'リアクション · 👀 seen · ✅ done · 🙏 thanks',
    '返信 · a ✅ can replace a 了解です message',
    '',
    '# Short and polite',
    '要件 · what, by when, why',
    '敬語 · lighter than email, still です・ます'
  ];
  var cbAt = K.finder(cbCode, 'chat-basics');
  var U = { leo: { who: 'レオ', av: 'レ', c: 'blue' }, saki: { who: '森 咲', av: '森', c: 'purple' }, ken: { who: '田中 健', av: '田', c: 'green' } };
  var msg = function (u, tm, h, extra) { var m = { who: u.who, av: u.av, c: u.c, tm: tm, h: h }; for (var k in extra) m[k] = extra[k]; return m; };
  /* the three-post pattern: minutes between the posts */
  var CB_T = ['10:02', '10:02', '10:41', '10:43'];
  var CB_WAIT = 41 - 2;
  if (CB_WAIT !== 39) throw new Error('chat-basics: time data');
  var CB_ONE = '<span class="' + P + 'at">@森さん</span> お疲れ様です。<br>明日の顧客向けデモ資料、15時までにレビューをお願いできますか？<br>3〜5ページの数字だけ見ていただければ大丈夫です。';
  var CB_ALL = [C + 'chat', C + 'side', C + 'moral'];
  var cbPaint = function (a, msgs, side, t, extra) {
    K.chatSet(a, C + 'chat', { ch: '#sales-demo', sub: '12 members', msgs: msgs });
    K.sideSet(a, C + 'side', side[0], side[1], t);
    paint(a, CB_ALL, C + 'chat ' + C + 'side' + (extra || ''));
  };
  S.push({
    level: 'mid', id: 'jec-chat-basics', title: 'Slack and Teams Basics', pillar: 'Chat', file: 'chat-basics.md',
    tag: 'Chat is fast, but it has its own manners: <b>one complete message</b>, mentions, threads and reactions.',
    code: cbCode.join('\n'),
    html: K.chat(C + 'chat', 16, 12, 500, 378) + K.side(C + 'side', 532, 12, 252, 378) +
      K.moral(C + 'moral', 'One complete post · @ the person · reply in the thread · react instead of “OK”', 16, 768),
    steps: [
      { line: cbAt('単発 ·'), say: 'A common habit: post <b>お疲れ様です</b> alone, wait for an answer, then ask. The other person waited ' + CB_WAIT + ' minutes for nothing.', run: function (a) {
        cbPaint(a, [msg(U.leo, CB_T[0], 'お疲れ様です。', { s: 'bad' }), msg(U.leo, CB_T[1], '今ちょっといいですか？', { s: 'bad' }),
          msg(U.saki, CB_T[2], 'はい、どうしましたか？'), msg(U.leo, CB_T[3], '明日のデモ資料なんですが…', { s: 'bad' })],
          ['Three posts', K.li('10:02 → 10:41: <b>' + CB_WAIT + ' min</b> before the real question.', P + 'no') + K.li('Each post can ping the reader again.', P + 'no')], 'red');
      }, wait: 4400 },
      { line: cbAt('一括 ·'), say: 'Put the greeting, the ask and the deadline in <b>one post</b>. The reader can answer the moment they read it.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE.replace('<span class="' + P + 'at">@森さん</span> ', ''), { s: 'good' })],
          ['One post', K.li('✓ greeting', P + 'yes') + K.li('✓ the ask + 15時までに', P + 'yes') + K.li('✓ how much work (3〜5ページ)', P + 'yes')], 'green');
      }, wait: 4200 },
      { line: cbAt('メンション ·'), say: 'In a busy channel, <b>@mention</b> the person you need, so it reaches them. Add さん after the name, as you would when speaking.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { s: 'on' })],
          ['@メンション', K.li('@森さん → a notification to Mori only.') + K.li('No mention → people may assume someone else will answer.', P + 'warn')], 'blue');
      }, wait: 4000 },
      { line: cbAt('全体通知 ·'), say: '<b>@channel</b> and <b>@here</b> notify everyone. Save them for real team-wide news, such as an outage or a deadline change.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE), msg(U.ken, '10:05', '<span class="' + P + 'at">@channel</span> 本日18時から社内システムのメンテナンスのため、30分ほど利用できません。', { s: 'on' })],
          ['@channel', K.li('✓ maintenance, outage, schedule change', P + 'yes') + K.li('✗ “who has the Wi-Fi password?”', P + 'no')], 'amber');
      }, wait: 4200 },
      { line: cbAt('スレッド ·'), say: 'Answer in the <b>thread</b> under the post, not as a new message in the channel. The channel stays readable for everyone.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { th: '💬 2 replies · 10:20' }), msg(U.ken, '10:05', '<span class="' + P + 'at">@channel</span> 本日18時から社内システムのメンテナンスのため、30分ほど利用できません。', { s: 'dim' })],
          ['In the thread', K.li(jp('承知しました。14時までに見ます！', '', 'Mori, in the thread')) + K.li(jp('ありがとうございます、助かります。', '', 'Leo, in the thread'))], 'purple');
      }, wait: 4200 },
      { line: cbAt('リアクション ·', '返信 ·'), say: 'A <b>reaction</b> often replaces a short reply: ✅ for done, 👀 for “looking at it”, 🙏 for thanks. Check what your team uses.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { th: '💬 2 replies · 10:20' }), msg(U.ken, '10:05', '<span class="' + P + 'at">@channel</span> 本日18時から社内システムのメンテナンスのため、30分ほど利用できません。', { r: ['✅ 9', '🙏 3'], s: 'on' })],
          ['Reactions', K.li('9 × ✅ instead of 9 × 了解です') + K.li('Some teams still prefer words with seniors.', P + 'warn')], 'green');
      }, wait: 4200 },
      { line: cbAt('要件 ·'), say: 'A good chat request still answers <b>what</b>, <b>by when</b> and <b>why</b>, just in fewer words than an email.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { s: 'on' })],
          ['What · when · why', K.li('What: review the demo deck') + K.li('When: 15時まで') + K.li('Scope: pages 3–5, numbers only')], 'blue');
      }, wait: 4000 },
      { line: cbAt('敬語 ·'), say: 'The <b>keigo</b> is lighter than email (お願いできますか, not いただけますでしょうか) but stays です・ます with seniors.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { s: 'on' })],
          ['Chat keigo', K.li('Email: ご確認いただけますでしょうか') + K.li('Chat: 確認をお願いできますか', P + 'yes') + K.li('Too casual: 見といて', P + 'no')], 'purple');
      }, wait: 4000 },
      { line: cbAt('一括 ·', 'スレッド ·', 'リアクション ·'), say: 'The four habits: <b>one complete post</b>, <b>@ the person</b>, <b>reply in the thread</b>, and <b>react</b> instead of a one-word reply.', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { th: '💬 2 replies · 10:20', r: ['👀 1'] })],
          ['Checklist', K.li('✓ one post', P + 'yes') + K.li('✓ @mention', P + 'yes') + K.li('✓ thread', P + 'yes') + K.li('✓ reaction', P + 'yes')], 'green', ' ' + C + 'moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-request-email': {
      facts: [
        ['クッション言葉 cushion words', 'set phrases before a request or a refusal: お手数ですが, 恐れ入りますが, 可能でしたら'],
        ['〜いただけますでしょうか', 'a soft request: “could you possibly…”'],
        ['〜いただけますと幸いです', '“I would be grateful if…”: very soft, mostly in writing'],
        ['お + stem + いただく', 'the humble pattern for receiving a favour: お送りいただく, ご確認いただく'],
        ['期限 kigen', 'the deadline; write it as a date with the weekday, e.g. ' + RQ_DATE]
      ],
      pitfalls: [
        'Using 〜てください to a client: correct grammar, but it reads as an instruction.',
        'No deadline, or only なるべく早く (“as soon as possible”).',
        'A date without the weekday, or 1/2 style dates that a reader abroad might read the other way round.',
        'Stacking three cushions and two soft endings: the request gets lost.'
      ],
      uses: [
        'Asking a client for data, documents or a decision.',
        'Asking another department for help on a project.',
        'Any message where you need action by a date.'
      ],
      interview: [
        { q: 'Why is 〜てください risky in a client email?', a: 'It is an instruction form. It is polite in grammar, but it tells the reader what to do. A request form such as 〜ていただけますでしょうか asks instead.' },
        { q: 'What four parts make a clear request?', a: 'A cushion phrase, a soft ask, a deadline with the weekday, and one short reason.' }
      ]
    },
    'jec-replies': {
      facts: [
        ['受領 juryō', 'receipt: 確かに受領いたしました, “I have received it”'],
        ['承知 shōchi', 'understanding and agreeing: 承知いたしました'],
        ['了解 ryōkai', '“OK, got it”: common among peers; many people avoid it with seniors and clients'],
        ['かしこまりました', 'a very polite “certainly”, common in customer service'],
        ['確認のうえ kakunin no ue', '“after checking”: 確認のうえ、ご連絡いたします']
      ],
      pitfalls: [
        'Waiting to reply until you have the full answer, so the sender hears nothing for days.',
        'Changing the subject line, which splits the thread.',
        'Answering only the first of several questions.',
        'Quoting the whole previous mail at the top with no clear answer.'
      ],
      uses: [
        'Confirming meeting dates, orders and documents.',
        'A quick “received, I will reply by …” when you need time.',
        'Replies in chat, where a reaction can replace a short 了解です.'
      ],
      interview: [
        { q: 'A client sends a request you cannot answer today. What do you send?', a: 'A short reply the same day: thanks, confirm you received it, and say when you will answer, for example 確認のうえ、明日中にご連絡いたします.' },
        { q: 'Is 了解しました wrong?', a: 'Not wrong, but many people see it as casual. To seniors and clients, 承知しました or かしこまりました is safer.' }
      ]
    },
    'jec-subject-lines': {
      facts: [
        ['件名 kenmei', 'the subject line'],
        ['【】 sumitsuki kakko', 'the bracket many writers use for a tag such as 【ご確認】 or 【共有】'],
        ['ご査収 go-sashū', '“please check and accept”: used for documents such as quotes and invoices'],
        ['PPAP', 'sending a password-protected zip and its password in a second email; many companies and public offices moved away from it from around 2020'],
        ['共有リンク', 'a link to cloud storage with access control, a common replacement for zip attachments']
      ],
      pitfalls: [
        'Subjects like お願い, 先日の件 or no subject at all.',
        'Using 【至急】 for normal requests.',
        'Attaching a file without mentioning it in the body.',
        'File names like 最新版(2)_修正.pdf that do not say which version is final.'
      ],
      uses: [
        'Every new email thread, internal and external.',
        'Sending quotes, invoices and contracts to clients.',
        'Following your company’s file-sharing rules (check your security policy).'
      ],
      interview: [
        { q: 'Write a subject line for asking a client to check a quote by Friday, January 22.', a: '【ご確認】見積書（1/22まで）: action tag, topic and date.' },
        { q: 'What is the problem with PPAP?', a: 'The password usually travels by the same channel as the file, so it adds little protection, and encrypted zips can block virus scanning. Many firms use access-controlled share links instead.' }
      ]
    },
    'jec-chat-basics': {
      facts: [
        ['メンション mention', '@name: notifies that person'],
        ['@channel / @here', 'notify everyone in the channel (@here: only people who are online); use rarely'],
        ['スレッド thread', 'replies grouped under one message'],
        ['リアクション reaction', 'an emoji on a message: often ✅ done, 👀 looking, 🙏 thanks'],
        ['ハドル / 通話', 'a quick voice call from the chat, for things that need back-and-forth']
      ],
      pitfalls: [
        'Posting a greeting alone and waiting for a reply before asking.',
        'Answering in the main channel instead of the thread.',
        'Using @channel for small questions.',
        'Plain-form chat with seniors because chat “feels casual”.'
      ],
      uses: [
        'Quick requests and updates inside the team.',
        'Status posts during an incident or a release.',
        'Shared channels with clients, where the client register still applies.'
      ],
      interview: [
        { q: 'Why is “お疲れ様です” alone a poor first message?', a: 'The reader has to answer and wait before they learn what you need. One complete post with the ask and the deadline lets them act at once.' },
        { q: 'When is a reaction better than a reply?', a: 'When the only message would be “OK” or “thanks”: a ✅ or 🙏 confirms without adding noise. If the team or the reader prefers words, write them.' }
      ]
    }
  });
})();
