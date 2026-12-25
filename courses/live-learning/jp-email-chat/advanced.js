/* Japanese Email & Chat Writing track: Advanced lessons (level 'adv'): declining politely, apology emails,
 * following up without pressure. Uses the stage kit window.TJPEC from core.js.
 * Stage is 800 x 450 px. Steps find their note line by its Japanese key (text before " ·").
 * Every step paints its full end state. Every class and id starts with tjpemailcha- (CSS: advanced.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJPEC;
  var I = K.I, P = K.P, paint = K.paint, jp = K.jp;
  var psvg = function (inner) { return '<svg class="' + P + 'svg" width="440" height="370" viewBox="0 0 440 370" aria-hidden="true">' + inner + '</svg>'; };
  var S = [];

  /* ======================= 8. Declining politely in writing ======================= */
  var N = P + 'dc-';
  var dcCode = [
    '# Saying no in four moves',
    '感謝 · thank them for the offer first',
    '結論 · the answer, softened: 見送らせていただきます',
    '理由 · a short, true reason',
    '代案 · an alternative, or a door left open',
    '',
    '# Softeners',
    '誠に恐縮ですが · I am truly sorry, but',
    'あいにく · unfortunately',
    '大変残念ですが · it is a great pity, but',
    '',
    '# Avoid',
    '曖昧 · 検討します when you mean no: they keep waiting',
    '直球 · できません alone: sounds cold',
    '',
    '# Leave the door open',
    '次回 · また機会がございましたら、ぜひお声がけください'
  ];
  var dcAt = K.finder(dcCode, 'decline');
  /* versions on a clarity x warmth chart: key, Japanese, English, clarity, warmth, tone */
  var DC_V = [
    ['cold', 'できません。', '“We can’t.”', 88, 12, 'red'],
    ['vague', '前向きに検討いたします。', '“We will consider it positively.” (but you mean no)', 15, 70, 'amber'],
    ['good', 'ご提案ありがとうございます。誠に恐縮ですが、今回は見送らせていただきます。', 'Thanks + softener + a clear no', 90, 88, 'green']
  ];
  var DC_BEST = DC_V[2];
  DC_V.slice(0, 2).forEach(function (v) { if (v[3] > DC_BEST[3] || v[4] > DC_BEST[4]) throw new Error('decline: chart data'); });
  var DC_PX = function (v) { return { x: 70 + v[3] * 3.4, y: 330 - v[4] * 2.9 }; };
  /* the four moves: key, Japanese, English, tone */
  var DC_M = [
    ['感謝', '機能追加のご提案をいただき、ありがとうございます。', 'Thank you for suggesting the new feature.', 'purple'],
    ['結論', '誠に恐縮ですが、今回のリリースでの対応は見送らせていただきます。', 'We are very sorry, but we will not include it in this release.', 'red'],
    ['理由', '3月末の公開に向けて、テスト期間を確保する必要があるためです。', 'We need to keep the test period for the end-of-March launch.', 'gray'],
    ['代案', '次期リリース（5月予定）でのご提案は可能ですので、ご検討いただけますと幸いです。', 'We can propose it for the next release (planned for May).', 'green']
  ];
  DC_M.forEach(function (m) { dcAt(m[0] + ' ·'); });
  var DC_ALL = [N + 'ask', N + 'chart', N + 'side', N + 'mail', N + 'moral'].concat(DC_V.map(function (v, k) { return N + 'p' + k; }));
  var dcChart = function (a, on) {
    DC_V.forEach(function (v, k) { a.rm(N + 'p' + k, P + 'on'); if (k === on) a.add(N + 'p' + k, P + 'on'); });
  };
  var dcMail = function (a, upto) {
    var rows = [{ t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 }, { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' }, { gap: 1 }];
    DC_M.forEach(function (m, k) { if (k <= upto) rows.push({ t: m[0], tt: m[3], j: m[1], e: m[2], s: k === upto ? 'on' : '' }); });
    rows.push({ gap: 1 }, { t: '結び', tt: 'green', j: '引き続きよろしくお願いいたします。' });
    K.mailSet(a, N + 'mail', { ttl: 'Reply', to: 'takahashi@aozora-foods.example', sj: 'Re: 【ご相談】ポイント機能の追加について', rows: rows });
  };
  var dcStep = function (k, say) {
    return { line: dcAt(DC_M[k][0] + ' ·'), say: say, run: function (a) { dcMail(a, k); paint(a, DC_ALL, N + 'mail'); }, wait: 4200 };
  };
  S.push({
    level: 'adv', id: 'jec-decline', title: 'Declining Politely in Writing', pillar: 'Email', file: 'decline.md',
    tag: 'A good refusal is <b>clear</b> and <b>warm</b> at the same time. Four moves get you there: thanks, a soft no, a reason, a way forward.',
    code: dcCode.join('\n'),
    html: I(N + 'ask', 16, 12, '<div class="hd">The client asks · あおぞらフーズ</div>' + K.li(jp('ポイント機能を今回のリリースに追加していただけないでしょうか。', '', 'Could you add a points feature to this release?')) +
        K.li('Launch: end of March · budget and schedule are fixed', P + 'warn'), { w: 768, cls: 'card blue hidden' }) +
      I(N + 'chart', 16, 12, psvg('<line class="' + P + 'ax" x1="70" y1="330" x2="420" y2="330"/><line class="' + P + 'ax" x1="70" y1="330" x2="70" y2="30"/>' +
        '<rect class="' + P + 'goal" x="345" y="30" width="75" height="75"/>') +
        '<span class="' + P + 'axl" style="left:300px;top:340px">clear →</span><span class="' + P + 'axl" style="left:6px;top:20px">warm ↑</span>' +
        '<span class="' + P + 'axl" style="left:336px;top:110px">the goal</span>', { w: 440, h: 370, cls: P + 'plot hidden' }) +
      DC_V.map(function (v, k) { var p = DC_PX(v); return I(N + 'p' + k, p.x + 16 - 9, p.y + 12 - 9, '', { w: 18, h: 18, cls: P + 'dot ' + v[5] + ' hidden' }); }).join('') +
      K.side(N + 'side', 470, 12, 314, 370) +
      K.mail(N + 'mail', 16, 12, 768, 378) +
      K.moral(N + 'moral', 'Thanks → a soft but clear no → a true reason → a way forward'),
    steps: [
      { line: 0, say: 'A regular client asks for a <b>new feature</b> in a release whose budget and date are fixed. You have to say no and keep the relationship.', run: function (a) {
        paint(a, DC_ALL, N + 'ask');
      }, wait: 3800 },
      { line: dcAt('直球 ·'), say: 'Plain <b>できません</b> is clear, but alone it sounds cold. On the chart: high clarity, low warmth.', run: function (a) {
        dcChart(a, 0);
        K.sideSet(a, N + 'side', 'Version 1 · cold', K.li(jp(DC_V[0][1], '', DC_V[0][2])) + K.li('Clear: ' + DC_V[0][3] + ' · warm: ' + DC_V[0][4], P + 'no'), 'red');
        paint(a, DC_ALL, N + 'chart ' + N + 'side ' + N + 'p0');
      }, wait: 4000 },
      { line: dcAt('曖昧 ·'), say: 'The opposite trap: <b>前向きに検討いたします</b> when you mean no. It sounds kind, but the client plans around a yes that never comes.', run: function (a) {
        dcChart(a, 1);
        K.sideSet(a, N + 'side', 'Version 2 · vague', K.li(jp(DC_V[1][1], '', DC_V[1][2])) + K.li('Clear: ' + DC_V[1][3] + ' · warm: ' + DC_V[1][4], P + 'no'), 'amber');
        paint(a, DC_ALL, N + 'chart ' + N + 'side ' + N + 'p0 ' + N + 'p1');
      }, wait: 4200 },
      { line: dcAt('誠に恐縮ですが ·', 'あいにく ·', '大変残念ですが ·'), say: 'A <b>softener</b> plus a clear verb gets both: 誠に恐縮ですが、見送らせていただきます. Warm, and nobody can read it as a yes.', run: function (a) {
        dcChart(a, 2);
        K.sideSet(a, N + 'side', 'Version 3 · clear and warm', K.li(jp(DC_V[2][1], '', DC_V[2][2])) + K.li('Clear: ' + DC_V[2][3] + ' · warm: ' + DC_V[2][4], P + 'yes'), 'green');
        paint(a, DC_ALL, N + 'chart ' + N + 'side ' + N + 'p0 ' + N + 'p1 ' + N + 'p2');
      }, wait: 4200 },
      dcStep(0, 'Now the full reply. Move 1, <b>感謝</b>: thank them for the idea before anything else.'),
      dcStep(1, 'Move 2, <b>結論</b>: the answer early, softened. 見送らせていただきます (“we will pass this time”) is polite and final.'),
      dcStep(2, 'Move 3, <b>理由</b>: one short, true reason. Here, protecting the test period for the March launch.'),
      dcStep(3, 'Move 4, <b>代案</b>: offer a way forward, such as the next release. The no is about now, not about the client.'),
      { line: dcAt('次回 ·', '感謝 ·', '代案 ·'), say: 'Clear and warm: <b>thanks</b>, a <b>soft but clear no</b>, a <b>true reason</b>, and a <b>way forward</b>.', run: function (a) {
        dcMail(a, 3);
        paint(a, DC_ALL, N + 'mail ' + N + 'moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 9. Writing an apology email ======================= */
  var W = P + 'ap-';
  var apCode = [
    '# The order of an apology',
    'お詫び · apologize first, clearly',
    '事実 · what happened, with numbers',
    '原因 · why, without blaming others',
    '対応 · what you did and will do now',
    '再発防止 · how it will not happen again',
    '結び · apologize once more at the end',
    '',
    '# Match the strength',
    '失礼いたしました · a small slip',
    '申し訳ございません · the standard apology',
    '深くお詫び申し上げます · a serious problem',
    '',
    '# Avoid',
    '言い訳 · excuses before the apology',
    '他責 · blaming a supplier or a colleague'
  ];
  var apAt = K.finder(apCode, 'apology');
  /* the invoice error: licences billed vs ordered, unit price, consumption tax 10% */
  var AP_UNIT = 8000, AP_BILLED = 12, AP_ORDERED = 10, AP_TAX = 0.10;
  var apTotal = function (n) { return Math.round(n * AP_UNIT * (1 + AP_TAX)); };
  var AP_WRONG = apTotal(AP_BILLED), AP_RIGHT = apTotal(AP_ORDERED), AP_DIFF = AP_WRONG - AP_RIGHT;
  if (AP_WRONG !== 105600 || AP_RIGHT !== 88000 || AP_DIFF !== 17600) throw new Error('apology: invoice data');
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  /* apology strength: phrase, reading, when, level */
  var AP_LV = [
    ['失礼いたしました', 'shitsurei itashimashita', 'a small slip: a typo, a late reply', 30],
    ['申し訳ございません', 'mōshiwake gozaimasen', 'the standard business apology', 62],
    ['深くお詫び申し上げます', 'fukaku owabi mōshiagemasu', 'a serious problem for the client', 92]
  ];
  AP_LV.forEach(function (l) { apAt(l[0] + ' ·'); });
  /* the six blocks: key, Japanese, English, tone */
  var AP_B = [
    ['お詫び', '1月分のご請求書に誤りがございました。誠に申し訳ございません。', 'There was an error in the January invoice. We sincerely apologize.', 'red'],
    ['事実', 'ライセンス数を' + AP_ORDERED + '件のところ' + AP_BILLED + '件で計上しており、' + yen(AP_DIFF) + '（税込）多くご請求しておりました。', K.fmt('We billed {0} licences instead of {1}: {2} (incl. tax) too much.', AP_BILLED, AP_ORDERED, yen(AP_DIFF)), 'amber'],
    ['原因', '契約変更の内容が、請求システムに反映されていなかったことが原因です。', 'The contract change had not been entered in our billing system.', 'gray'],
    ['対応', '正しいご請求書（' + yen(AP_RIGHT) + '）を本日添付にてお送りいたします。', 'The corrected invoice (' + yen(AP_RIGHT) + ') is attached today.', 'blue'],
    ['再発防止', '今後は契約変更時に、二名で請求内容を確認いたします。', 'From now on, two people will check invoices after any contract change.', 'green'],
    ['結び', 'このたびはご迷惑をおかけし、誠に申し訳ございませんでした。', 'We are very sorry for the trouble this caused.', 'red']
  ];
  AP_B.forEach(function (b) { apAt(b[0] + ' ·'); });
  var AP_ALL = [W + 'inv', W + 'lv', W + 'side', W + 'mail', W + 'flow', W + 'moral'];
  var apMail = function (a, upto) {
    var rows = [{ t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　経理部　中村様' }, { gap: 1 }, { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスの佐藤です。' }, { gap: 1 }];
    AP_B.forEach(function (b, k) { if (k <= upto) rows.push({ t: b[0], tt: b[3], j: b[1], e: k === upto ? b[2] : '', s: k === upto ? 'on' : '' }); });
    K.mailSet(a, W + 'mail', { ttl: 'New message', to: 'nakamura@aozora-foods.example', sj: '【お詫び】1月分ご請求書の誤りについて', rows: rows });
    K.flowSet(a, W + 'flow', AP_B.length, upto);
  };
  var apStep = function (k, say) {
    return { line: apAt(AP_B[k][0] + ' ·'), say: say, run: function (a) { apMail(a, k); paint(a, AP_ALL, W + 'mail ' + W + 'flow'); }, wait: 4200 };
  };
  S.push({
    level: 'adv', id: 'jec-apology', title: 'Writing an Apology Email', pillar: 'Email', file: 'apology.md',
    tag: 'When you get it wrong, the <b>order</b> matters: apologize first, then facts, cause, fix and prevention, and apologize once more.',
    code: apCode.join('\n'),
    html: I(W + 'inv', 16, 12, '<div class="hd">請求書 · January invoice</div>' +
        '<div class="field"><i>Licences</i><b id="' + W + 'n">' + AP_BILLED + '</b></div>' +
        '<div class="field"><i>Unit price</i><b>' + yen(AP_UNIT) + '</b></div>' +
        '<div class="field"><i>Total incl. 10% tax</i><b id="' + W + 'tot">' + yen(AP_WRONG) + '</b></div>' +
        '<div class="' + P + 'ivn" id="' + W + 'ivn"></div>', { w: 340, cls: 'card gray hidden' }) +
      I(W + 'lv', 16, 12, '<div class="hd">How strong should it be?</div>' + AP_LV.map(function (l, k) {
        return '<div class="' + P + 'alv" id="' + W + 'l' + k + '"><span class="' + P + 'j">' + l[0] + '</span><span class="' + P + 'ro">' + l[1] + '</span>' +
          '<small>' + l[2] + '</small><i><b style="width:' + l[3] + '%"></b></i></div>';
      }).join(''), { w: 768, cls: 'card red hidden' }) +
      K.side(W + 'side', 372, 12, 412, 280) +
      K.flow(W + 'flow', 16, 12, 768, AP_B.map(function (b) { return b[0]; })) +
      K.mail(W + 'mail', 16, 58, 768, 330) +
      K.moral(W + 'moral', 'Apologize → facts → cause → fix → prevention → apologize again'),
    steps: [
      { line: 0, say: 'Your team sent a client an invoice for <b>' + AP_BILLED + '</b> licences. They ordered <b>' + AP_ORDERED + '</b>. The client’s accounting team found it.', run: function (a) {
        a.text(W + 'n', String(AP_BILLED)); a.text(W + 'tot', yen(AP_WRONG)); a.text(W + 'ivn', '');
        K.sideSet(a, W + 'side', 'What the client sees', K.li('A bill that is too high, and extra work for their accounting team.') + K.li('Their question: can we trust the next invoice?', P + 'warn'), 'red');
        paint(a, AP_ALL, W + 'inv ' + W + 'side');
      }, wait: 4000 },
      { line: apAt('事実 ·'), say: 'First get the <b>facts</b> exact: ' + AP_BILLED + ' × ' + yen(AP_UNIT) + ' + 10% tax = ' + yen(AP_WRONG) + '. The right total is ' + yen(AP_RIGHT) + ', so ' + yen(AP_DIFF) + ' too much.', run: function (a) {
        a.set(W + 'n', AP_BILLED + ' → ' + AP_ORDERED); a.set(W + 'tot', yen(AP_WRONG) + ' → ' + yen(AP_RIGHT));
        a.text(W + 'ivn', 'Overcharged: <b>' + yen(AP_DIFF) + '</b>');
        K.sideSet(a, W + 'side', 'Numbers first', K.li(AP_ORDERED + ' × ' + yen(AP_UNIT) + ' × 1.10 = ' + yen(AP_RIGHT)) + K.li('Check them twice: a second wrong number would hurt more.', P + 'warn'), 'amber');
        paint(a, AP_ALL, W + 'inv ' + W + 'side');
      }, wait: 4400 },
      { line: apAt('失礼いたしました ·', '申し訳ございません ·', '深くお詫び申し上げます ·'), say: 'Match the <b>strength</b>: a wrong bill to a client is more than a slip, so use 誠に申し訳ございません. Save 深くお詫び申し上げます for serious harm.', run: function (a) {
        AP_LV.forEach(function (l, k) { a.rm(W + 'l' + k, P + 'on'); }); a.add(W + 'l1', P + 'on');
        paint(a, AP_ALL, W + 'lv');
      }, wait: 4400 },
      apStep(0, 'Block 1, <b>お詫び</b>: say what went wrong and apologize in the first lines. The subject starts with 【お詫び】.'),
      apStep(1, 'Block 2, <b>事実</b>: the exact numbers, ' + AP_BILLED + ' instead of ' + AP_ORDERED + ', and the amount overcharged.'),
      apStep(2, 'Block 3, <b>原因</b>: the cause in your own system, with no blame on a person or a supplier.'),
      apStep(3, 'Block 4, <b>対応</b>: what you have done, here the corrected invoice for ' + yen(AP_RIGHT) + ', attached today.'),
      apStep(4, 'Block 5, <b>再発防止</b>: a concrete change so it does not happen again. This answers “can we trust you?”'),
      { line: apAt('結び ·', '言い訳 ·', '他責 ·'), say: 'Block 6 repeats the <b>apology</b>. No excuses before it, and no names of colleagues or suppliers to blame.', run: function (a) {
        apMail(a, 5);
        paint(a, AP_ALL, W + 'mail ' + W + 'flow ' + W + 'moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 10. Following up without pressure ======================= */
  var F = P + 'fu-';
  var fuCode = [
    '# When there is no reply',
    '待つ · wait a reasonable time: many wait 2–3 business days',
    '営業日 · count business days: skip weekends and holidays',
    '',
    '# The reminder',
    '同じスレッド · reply in the same thread, so the history stays',
    '確認 · 先日お送りした〜の件、その後いかがでしょうか',
    '行き違い · もし行き違いでしたら、ご容赦ください',
    '再期限 · a new, concrete date',
    '',
    '# Chat nudge',
    'リマインド · a short reply in the thread, with a mention',
    '',
    '# Escalate step by step',
    '段階 · email → phone or chat → their manager, with care'
  ];
  var fuAt = K.finder(fuCode, 'follow-up');
  /* calendar: Feb 10-19, 2027; 2/11 is 建国記念の日 (National Foundation Day, a national holiday) */
  var FU_Y = 2027, FU_M = 2, FU_FROM = 10, FU_TO = 19;
  var FU_HOL = { 11: '建国記念の日' };
  var FU_DAYS = [];
  for (var d = FU_FROM; d <= FU_TO; d++) {
    var w = K.wd(FU_Y, FU_M, d);
    FU_DAYS.push({ d: d, w: w, off: w === '土' || w === '日' || !!FU_HOL[d] });
  }
  /* business days after the send day (2/10) */
  var fuBiz = []; FU_DAYS.forEach(function (x) { if (x.d > FU_FROM && !x.off) fuBiz.push(x.d); });
  var FU_REMIND = fuBiz[2], FU_NEW = fuBiz[5];
  if (K.wd(FU_Y, FU_M, FU_FROM) !== '水' || FU_REMIND !== 16 || FU_NEW !== 19 || FU_DAYS.length !== 10) throw new Error('follow-up: calendar data');
  var FU_SENT = FU_M + '月' + FU_FROM + '日（' + K.wd(FU_Y, FU_M, FU_FROM) + '）';
  var FU_NEWD = K.jd(FU_Y, FU_M, FU_NEW);
  var FU_ALL = [F + 'cal', F + 'side', F + 'side2', F + 'mail', F + 'chat', F + 'esc', F + 'moral'];
  var fuCal = function (a, upto) {
    var n = 0;
    FU_DAYS.forEach(function (x, k) {
      a.rm(F + 'd' + k, P + 'on ' + P + 'done');
      var c = F + 'c' + k;
      if (x.d === FU_FROM) { a.add(F + 'd' + k, P + 'done'); a.text(c, 'sent'); return; }
      if (x.off || x.d > upto) { a.text(c, x.off && x.d <= upto ? (FU_HOL[x.d] ? 'holiday' : 'weekend') : ''); return; }
      n++;
      a.add(F + 'd' + k, n === 3 ? P + 'on' : P + 'done');
      a.text(c, 'day ' + n);
    });
  };
  var FU_MAIL = { ttl: 'Reply', to: 'yamaguchi@kitakaze-logi.example', sj: 'Re: 【ご確認】配送料金表の改定案（2/12まで）', rows: [
    { t: '宛名', tt: 'blue', j: '北風ロジスティクス株式会社　山口様' }, { gap: 1 },
    { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' }, { gap: 1 },
    { t: '確認', tt: 'amber', j: FU_SENT + 'にお送りした改定案の件、その後いかがでしょうか。', e: 'how is it going?', s: 'on' },
    { t: '行き違い', tt: 'purple', j: 'もし行き違いでご連絡いただいておりましたら、ご容赦ください。', e: 'in case our mails crossed', s: 'on' },
    { t: '再期限', tt: 'red', j: 'お手数ですが、' + FU_NEWD + 'までにご確認いただけますと幸いです。', e: 'a new, concrete date', s: 'on' }, { gap: 1 },
    { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ] };
  var FU_ESC = [['Email', 'the same thread, polite'], ['Phone or chat', 'a short, friendly check'], ['Your manager → theirs', 'only for real business risk']];
  S.push({
    level: 'adv', id: 'jec-follow-up', title: 'Following Up Without Pressure', pillar: 'Email', file: 'follow-up.md',
    tag: 'No reply yet? Count <b>business days</b>, then send a reminder that gives the reader an easy way out and a <b>new date</b>.',
    code: fuCode.join('\n'),
    html: I(F + 'cal', 16, 12, '<div class="hd">February 2027</div><div class="' + P + 'cal">' + FU_DAYS.map(function (x, k) {
        return '<div class="' + P + 'day' + (x.off ? ' ' + P + 'off' : '') + '" id="' + F + 'd' + k + '"><b>' + x.d + '</b><span>' + x.w + '</span><small id="' + F + 'c' + k + '"></small></div>';
      }).join('') + '</div>', { w: 768, cls: 'card gray hidden' }) +
      K.side(F + 'side', 16, 182, 768, 200) + K.side(F + 'side2', 512, 12, 272, 300) +
      K.mail(F + 'mail', 16, 12, 768, 378) +
      K.chat(F + 'chat', 16, 12, 480, 300) +
      I(F + 'esc', 16, 12, '<div class="hd">Escalate one step at a time</div>' + FU_ESC.map(function (e, k) {
        return '<div class="' + P + 'esc" id="' + F + 'e' + k + '" style="margin-left:' + k * 60 + 'px"><b>' + (k + 1) + '</b><span>' + e[0] + '</span><small>' + e[1] + '</small></div>';
      }).join(''), { w: 768, cls: 'card amber hidden' }) +
      K.moral(F + 'moral', 'Count business days · same thread · an easy way out · a new date'),
    steps: [
      { line: 0, say: K.fmt('On {0} you asked a partner to check a price list by 2/12. It is now the next week, and <b>no reply</b> has come.', FU_SENT), run: function (a) {
        fuCal(a, FU_FROM);
        K.sideSet(a, F + 'side', 'The situation', K.li('Sent: ' + FU_SENT + ' to 山口様 (Kitakaze Logistics)') + K.li('No reply yet. Too early to worry? Too late to wait?', P + 'warn'), 'gray');
        paint(a, FU_ALL, F + 'cal ' + F + 'side');
      }, wait: 4000 },
      { line: fuAt('営業日 ·'), say: 'Count <b>business days</b>, not calendar days. 2/11 is 建国記念の日, a national holiday in Japan, and weekends do not count.', run: function (a) {
        fuCal(a, FU_TO);
        K.sideSet(a, F + 'side', '営業日 eigyōbi', K.li('2/11 (Thu): national holiday · 2/13–14: weekend') + K.li('Check the Japanese holiday calendar for partners in Japan.', P + 'warn'), 'blue');
        paint(a, FU_ALL, F + 'cal ' + F + 'side');
      }, wait: 4400 },
      { line: fuAt('待つ ·'), say: 'Many people wait about <b>two or three business days</b>. Three business days after the send day is ' + K.jd(FU_Y, FU_M, FU_REMIND) + ': a fair day to follow up.', run: function (a) {
        fuCal(a, FU_REMIND);
        K.sideSet(a, F + 'side', 'Follow up on ' + K.jd(FU_Y, FU_M, FU_REMIND), K.li('Business day 3 after the send day.') + K.li('If the deadline passed earlier, it is fine to ask sooner.'), 'green');
        paint(a, FU_ALL, F + 'cal ' + F + 'side');
      }, wait: 4200 },
      { line: fuAt('同じスレッド ·'), say: 'Reply in the <b>same thread</b>. The reader sees your first mail right below, and the subject keeps “Re:”.', run: function (a) {
        var st = { ttl: FU_MAIL.ttl, to: FU_MAIL.to, sj: FU_MAIL.sj, rows: FU_MAIL.rows.slice(0, 4) };
        K.mailSet(a, F + 'mail', st);
        paint(a, FU_ALL, F + 'mail');
        a.flash(F + 'mail-sj');
      }, wait: 3800 },
      { line: fuAt('確認 ·'), say: '<b>その後いかがでしょうか</b> (“how is it going?”) asks without blaming. It does not say “you did not reply”.', run: function (a) {
        var st = { ttl: FU_MAIL.ttl, to: FU_MAIL.to, sj: FU_MAIL.sj, rows: FU_MAIL.rows.slice(0, 5) };
        K.mailSet(a, F + 'mail', st);
        paint(a, FU_ALL, F + 'mail');
      }, wait: 4000 },
      { line: fuAt('行き違い ·'), say: 'Then give an easy way out: <b>もし行き違いでしたら</b>, “if our mails crossed”. If they already replied, nobody loses face.', run: function (a) {
        var st = { ttl: FU_MAIL.ttl, to: FU_MAIL.to, sj: FU_MAIL.sj, rows: FU_MAIL.rows.slice(0, 6) };
        K.mailSet(a, F + 'mail', st);
        paint(a, FU_ALL, F + 'mail');
      }, wait: 4200 },
      { line: fuAt('再期限 ·'), say: 'End with a <b>new, concrete date</b>, ' + FU_NEWD + ', and the usual closing.', run: function (a) {
        K.mailSet(a, F + 'mail', FU_MAIL);
        paint(a, FU_ALL, F + 'mail');
      }, wait: 4000 },
      { line: fuAt('リマインド ·'), say: 'In <b>chat</b>, nudge in the original thread with a mention: short, friendly, and with the date.', run: function (a) {
        K.chatSet(a, F + 'chat', { ch: '#kitakaze-shared', sub: 'shared channel', msgs: [
          { who: 'レオ', av: 'レ', c: 'blue', tm: '2/10 11:05', h: '料金表の改定案をお送りしました。2/12までにご確認いただけますと幸いです。', th: '💬 1 reply' },
          { who: 'レオ', av: 'レ', c: 'blue', tm: '2/16 10:00', h: '<span class="' + P + 'at">@山口さん</span> 先日の改定案の件、その後いかがでしょうか。' + FU_NEWD + 'までにご確認いただけると助かります。', s: 'on' }
        ] });
        K.sideSet(a, F + 'side2', 'Chat nudge', K.li('In the thread, not a new post') + K.li('@ the person · a date'), 'purple');
        paint(a, FU_ALL, F + 'chat ' + F + 'side2');
      }, wait: 4200 },
      { line: fuAt('段階 ·'), say: 'Still nothing? <b>Escalate one step at a time</b>: a call or chat first, and only then managers, when there is a real business risk.', run: function (a) {
        paint(a, FU_ALL, F + 'esc ' + F + 'moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-decline': {
      facts: [
        ['見送らせていただきます miokurasete itadakimasu', '“we will pass on it (this time)”: a polite, final no'],
        ['誠に恐縮ですが makoto ni kyōshuku desu ga', '“I am truly sorry, but”: a strong softener'],
        ['あいにく ainiku', '“unfortunately”: for things outside your control, such as dates'],
        ['検討します kentō shimasu', '“we will consider it”: often heard as a soft no, but not always; do not rely on it to say no'],
        ['代案 daian', 'an alternative proposal']
      ],
      pitfalls: [
        'Using 検討します to avoid saying no: the other side keeps planning.',
        'A long reason before the answer: it reads like an excuse.',
        'A reason that is not true: it can come back later.',
        'Ending without any way forward, when there is one.'
      ],
      uses: [
        'Declining extra scope, new features or price cuts.',
        'Turning down a meeting date or an event invitation.',
        'Saying no to a sales offer while staying on good terms.'
      ],
      interview: [
        { q: 'Why is 検討します a risky way to say no?', a: 'It can be read as a real “we will think about it”, so the other side may wait or plan. A clear phrase like 見送らせていただきます with a softener is kinder in the end.' },
        { q: 'What are the four moves of a written refusal?', a: 'Thanks, the answer softened but clear, a short true reason, and an alternative or an open door.' }
      ]
    },
    'jec-apology': {
      facts: [
        ['お詫び owabi', 'an apology; 【お詫び】 at the start of the subject marks an apology email'],
        ['申し訳ございません', 'the standard business apology'],
        ['深くお詫び申し上げます', 'a formal, strong apology for serious problems'],
        ['再発防止 saihatsu bōshi', 'measures to stop the problem happening again'],
        ['消費税 shōhizei', 'consumption tax; the standard rate is 10% (a reduced 8% rate applies to some items such as food); check the official source for details']
      ],
      pitfalls: [
        'Explaining the cause before apologizing.',
        'Blaming a colleague, a supplier or “the system” by name.',
        'Vague facts (“some amounts were wrong”) instead of exact numbers.',
        'Promising a fix you cannot deliver.'
      ],
      uses: [
        'Billing, shipping or data errors.',
        'Missed deadlines and service outages.',
        'Follow-up to a phone apology, so there is a written record.'
      ],
      interview: [
        { q: 'In what order do you write an apology email?', a: 'Apology, facts with numbers, cause, what you did, prevention, and a final apology.' },
        { q: 'Why include prevention?', a: 'The client’s real question is whether it will happen again. A concrete check, such as a second reviewer, answers it.' }
      ]
    },
    'jec-follow-up': {
      facts: [
        ['営業日 eigyōbi', 'business days: weekdays that are not holidays'],
        ['その後いかがでしょうか sono go ikaga deshō ka', '“how is it going?”: a soft way to ask for an update'],
        ['行き違い ikichigai', 'messages crossing; もし行き違いでしたら gives the reader a way out'],
        ['ご容赦ください goyōsha kudasai', '“please forgive me (if so)”'],
        ['建国記念の日 kenkoku kinen no hi', 'National Foundation Day, February 11, a national holiday in Japan']
      ],
      pitfalls: [
        'Writing “you have not replied”: it sounds like blame.',
        'Starting a new thread, so the reader has to search for the first mail.',
        'Following up the next morning for a normal request.',
        'Going to the other person’s manager first.'
      ],
      uses: [
        'Waiting for approvals, quotes, documents or answers.',
        'Chasing internal reviews before a deadline.',
        'Chat nudges in shared channels.'
      ],
      interview: [
        { q: 'How long do you wait before following up?', a: 'It depends on the deadline, but for a normal request many people wait two or three business days, counting holidays as non-working days.' },
        { q: 'Why add もし行き違いでしたら?', a: 'If they already replied and you missed it, the phrase saves face on both sides.' }
      ]
    }
  });
})();
