/* Japanese Job Hunting track: Real world lessons (level 'pro'): choosing channels in the Japan market,
 * reading the offer, accepting / declining / resigning, and a case: changing jobs on a work visa.
 * Uses window.JJH (core.js). Every step paints its full end state. Every class and id starts with jjh-
 * (CSS: core.css + realworld.css). Law and visa points are general education: check the official source.
 * All Japanese sentences are original. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var J = window.JJH, I = J.I, jp = J.jp, paint = J.paint, check = J.check, hl = J.hl;
  var S = [];

  /* ======================= 11. Choosing channels ======================= */
  var chCode = [
    '# 転職の入口 · four channels into a job',
    '求人サイト · you search and apply yourself',
    'エージェント · an adviser finds roles, checks documents, sets interviews',
    '費用 · free for you; the hiring company pays the agency a fee',
    'スカウト · companies or agents message you on a profile site',
    'リファラル · a friend inside the company refers you',
    '記録 · track every application: channel, stage, date',
    '比較 · compare channels by interviews, not by applications',
    '',
    '# まとめ · takeaway',
    '▸ Use two or three channels, and track them'
  ];
  var chAt = J.finder(chCode, 'jjh-channels');
  /* [Japanese, English, applied, interviews, offers, tone] */
  var CH = [
    ['求人サイト', 'job sites', 20, 3, 0, 'blue'],
    ['エージェント', 'agents', 8, 4, 1, 'purple'],
    ['スカウト', 'scouts', 5, 2, 1, 'amber'],
    ['リファラル', 'referral', 2, 2, 1, 'green']
  ];
  var chSum = function (i) { return CH.reduce(function (s, c) { return s + c[i]; }, 0); };
  var CH_RATE = CH.map(function (c) { return Math.round(c[3] / c[2] * 100); });
  check(chSum(2) === 35 && chSum(3) === 11 && chSum(4) === 3 && CH_RATE.join(',') === '15,50,40,100', 'channels data');
  /* what each card says: [how it works, good for] */
  var CH_D = [
    ['You search, you apply', 'many roles, your own pace'],
    ['An adviser introduces roles', 'document checks, interview prep, pay talks'],
    ['They message you first', 'a strong profile brings offers to you'],
    ['A friend inside refers you', 'trust, often a faster process']
  ];
  var CH_POS = [[20, 12], [540, 12], [20, 236], [540, 236]];
  var CH_ALL = ['jjh-ch-c0', 'jjh-ch-c1', 'jjh-ch-c2', 'jjh-ch-c3', 'jjh-ch-me', 'jjh-ch-fe', 'jjh-ch-tr', 'jjh-ch-moral'];
  var CH_BASE = 'jjh-ch-c0 jjh-ch-c1 jjh-ch-c2 jjh-ch-c3 jjh-ch-me';
  var chOn = function (a, k) {
    for (var i = 0; i < 4; i++) {
      a.rm('jjh-ch-c' + i, 'jjh-on jjh-dim');
      if (k >= 0) a.add('jjh-ch-c' + i, i === k ? 'jjh-on' : 'jjh-dim');
    }
  };
  var chTr = function (a, rates) {
    CH.forEach(function (c, k) {
      a.css('jjh-ch-b' + k, 'width', rates ? CH_RATE[k] + '%' : '0%');
      a.text('jjh-ch-p' + k, rates ? CH_RATE[k] + '%' : '');
    });
  };
  S.push({
    level: 'pro', id: 'jjh-channels', title: 'Choosing Channels in Japan', pillar: 'Market', file: 'tenshoku-channels.md',
    tag: 'Job sites, <b>agents</b>, scouts and <b>referrals</b> work differently. Use a few, and track which ones lead to interviews.',
    code: chCode.join('\n'),
    html:
      CH.map(function (c, k) {
        return I('jjh-ch-c' + k, CH_POS[k][0], CH_POS[k][1], '<div class="hd">' + c[0] + ' · ' + c[1] + '</div><div class="jjh-li">' + CH_D[k][0] + '</div><div class="jjh-li">' + CH_D[k][1] + '</div>', { w: 240, cls: 'card jjh-chc ' + c[5] + ' hidden' });
      }).join('') +
      J.fig('jjh-ch-me', 340, 160, 'Anna', 'looking for a job', 'blue') +
      I('jjh-ch-fe', 290, 300, '<div class="hd">who pays the agent?</div><div class="jjh-li">企業 (company) → fee → agent</div><div class="jjh-li jjh-yes">you → 0円</div>', { w: 220, cls: 'card purple hidden' }) +
      I('jjh-ch-tr', 20, 12, '<div class="hd">Anna’s tracker · 3 months</div><div class="jjh-tbl"><i>channel</i><i>applied</i><i>interviews</i><i>offers</i><i>interview rate</i>' +
        CH.map(function (c, k) {
          return '<span>' + c[0] + '</span><b>' + c[2] + '</b><b>' + c[3] + '</b><b>' + c[4] + '</b><div class="jjh-bar ' + c[5] + '"><i id="jjh-ch-b' + k + '"></i><span id="jjh-ch-p' + k + '"></span></div>';
        }).join('') + '<span><b>total</b></span><b>' + chSum(2) + '</b><b>' + chSum(3) + '</b><b>' + chSum(4) + '</b><span></span></div>', { w: 760, cls: 'card gray hidden' }) +
      J.moral('jjh-ch-moral', 'Use two or three channels, track them, and compare by interviews'),
    steps: [
      { line: chAt('# 転職の入口'), say: 'In Japan, mid-career jobs come through <b>four main channels</b>. Each works differently.', run: function (a) {
        chOn(a, -1); paint(a, CH_ALL, CH_BASE);
      }, wait: 3400 },
      { line: chAt('求人サイト'), say: 'On <b>求人サイト</b> (job sites) you search and apply yourself: many roles, but you do all the work.', run: function (a) {
        chOn(a, 0); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-me', 'jjh-ch-c0', '応募', 'blue');
      }, wait: 3600 },
      { line: chAt('エージェント'), say: 'A <b>転職エージェント</b> (recruitment agent) gives you an adviser who suggests roles, checks documents and sets interviews.', run: function (a) {
        chOn(a, 1); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-c1', 'jjh-ch-me', '求人', 'purple');
      }, wait: 4000 },
      { line: chAt('費用'), say: 'Agents are <b>free for you</b>: the hiring company pays the agent a success fee. So agents are paid when you are hired.', run: function (a) {
        chOn(a, 1); paint(a, CH_ALL, CH_BASE + ' jjh-ch-fe');
      }, wait: 4200 },
      { line: chAt('スカウト'), say: 'With <b>スカウト</b> (scouting), you post a profile and companies or agents <b>message you first</b>. A clear profile works like a 職務要約.', run: function (a) {
        chOn(a, 2); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-c2', 'jjh-ch-me', 'スカウト', 'amber');
      }, wait: 4000 },
      { line: chAt('リファラル'), say: 'With <b>リファラル</b> (referral), a friend inside the company recommends you. Fewer roles, but the company already trusts the link.', run: function (a) {
        chOn(a, 3); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-c3', 'jjh-ch-me', '紹介', 'green');
      }, wait: 4000 },
      { line: chAt('記録'), say: J.f('Track every application. In three months Anna applied {0} times, had {1} interviews and got {2} offers.', chSum(2), chSum(3), chSum(4)), run: function (a) {
        chTr(a, false); paint(a, CH_ALL, 'jjh-ch-tr');
      }, wait: 4000 },
      { line: chAt('比較'), say: J.f('Compare by <b>interview rate</b>, not by how many you sent: job sites {0}%, agents {1}%, referral {2}% (of only {3}).', CH_RATE[0], CH_RATE[1], CH_RATE[3], CH[3][2]), run: function (a) {
        paint(a, CH_ALL, 'jjh-ch-tr'); chTr(a, true);
      }, wait: 4600 },
      { line: chAt('# まとめ', '▸'), say: 'So: use <b>two or three</b> channels, track every application, and put your time where the <b>interviews</b> come from.', run: function (a) {
        paint(a, CH_ALL, 'jjh-ch-tr jjh-ch-moral'); chTr(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 12. Reading the offer ======================= */
  var ofCode = [
    '# 内定 naitei · read before you say yes',
    '労働条件通知書 · the written terms: ask for them',
    '月給 · monthly pay = 基本給 (base) + 固定残業代',
    '固定残業代 · fixed overtime pay for set hours (here 20 h)',
    '超過分 · hours above that are paid on top',
    '賞与 · bonus, often “〇か月分” of 基本給',
    '年収 = 月給 × 12 + 賞与',
    '試用期間 · probation, often 3–6 months',
    '転勤 · can they move you to another city?',
    '',
    '# まとめ · takeaway',
    '▸ Check base pay, overtime hours and bonus basis, in writing'
  ];
  var ofAt = J.finder(ofCode, 'jjh-offer');
  var OF = { gekkyu: 350000, kotei: 50000, koteiH: 20, workedH: 28, shotei: 160, bonusM: 4, prem: 1.25 };
  var ofKihon = OF.gekkyu - OF.kotei;
  var ofBonus = ofKihon * OF.bonusM, ofBonusWrong = OF.gekkyu * OF.bonusM;
  var ofNen = OF.gekkyu * 12 + ofBonus;
  var ofExtraH = OF.workedH - OF.koteiH;
  var ofHourly = ofKihon / OF.shotei * OF.prem;
  var ofExtraPay = ofExtraH * ofHourly;
  check(ofKihon === 300000 && ofBonus === 1200000 && ofBonusWrong - ofBonus === 200000 && ofNen === 5400000, 'offer pay data');
  check(ofExtraH === 8 && ofHourly === 2343.75 && ofExtraPay === 18750, 'offer overtime data');
  var OF_R = [
    ['職種', 'バックエンドエンジニア'],
    ['雇用形態', '正社員（期間の定めなし）'],
    ['月給', J.yen(OF.gekkyu) + '円<br><span class="jjh-sm">（固定残業代 ' + J.yen(OF.kotei) + '円・' + OF.koteiH + '時間分を含む）</span>'],
    ['賞与', '年2回・基本給の計' + OF.bonusM + 'か月分'],
    ['試用期間', '3か月（条件の変更なし）'],
    ['勤務地', '東京都港区（転勤なし）']
  ];
  var OF_ALL = ['jjh-of-ml', 'jjh-of-pa', 'jjh-of-ex', 'jjh-of-moral'];
  var ofEx = function (a, hd, body) { a.text('jjh-of-ex', '<div class="hd">' + hd + '</div>' + body); };
  var ofSplit = '<div class="jjh-stack"><div class="blue" style="width:' + (ofKihon / OF.gekkyu * 100) + '%">基本給 ' + J.yen(ofKihon) + '</div><div class="amber" style="width:' + (OF.kotei / OF.gekkyu * 100) + '%">' + J.yen(OF.kotei) + '</div></div>';
  S.push({
    level: 'pro', id: 'jjh-offer', title: 'Reading the Offer', pillar: 'Offer', file: 'naitei-terms.md',
    tag: 'Before you say yes, read the <b>written terms</b>: base pay, fixed overtime, the bonus basis, probation and transfers.',
    code: ofCode.join('\n'),
    html:
      I('jjh-of-ml', 20, 14, '<div class="hd">✉ 件名：内定のご連絡（株式会社ハルカゼ技研）</div>' + jp('選考の結果、リン様を採用させていただくことになりました。', '', '“After our selection, we would like to offer you the position.”') +
        '<div class="jjh-li">You do not have to answer at once: ask for the written terms and the reply deadline.</div>', { w: 760, cls: 'card green hidden' }) +
      I('jjh-of-pa', 20, 14, '<div class="jjh-ttl" style="letter-spacing:.1em">労働条件通知書</div>' + OF_R.map(function (r, k) {
        return '<div class="jjh-fr" id="jjh-of-r' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
      }).join(''), { w: 400, cls: 'jjh-paper hidden' }) +
      I('jjh-of-ex', 440, 14, '', { w: 340, cls: 'card blue hidden' }) +
      J.moral('jjh-of-moral', 'Check base pay, overtime hours and the bonus basis, in writing'),
    steps: [
      { line: ofAt('# 内定'), say: 'The offer arrives: <b>内定のご連絡</b>. Thank them, but you do not have to say yes on the spot. Ask for the <b>written terms</b> and the deadline.', run: function (a) {
        paint(a, OF_ALL, 'jjh-of-ml');
      }, wait: 4000 },
      { line: ofAt('労働条件通知書'), say: 'The terms come in a <b>労働条件通知書</b>. Japanese law requires key terms such as pay, hours and place in writing (check the official MHLW source).', run: function (a) {
        hl(a, 'jjh-of-r', 6, []);
        ofEx(a, '労働条件通知書 · written terms', '<div class="jjh-li">Pay, hours, days off, place, job, contract period</div><div class="jjh-li">Compare it with what you were told</div><div class="jjh-li">Ask before you sign, not after</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4400 },
      { line: ofAt('月給'), say: J.f('The 月給 of {0} yen <b>includes</b> fixed overtime pay: the real base pay (基本給) is <b>{1}</b> yen.', J.yen(OF.gekkyu), J.yen(ofKihon)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [2]);
        ofEx(a, '月給 = 基本給 + 固定残業代', ofSplit + '<div class="jjh-li">' + J.yen(OF.gekkyu) + ' − ' + J.yen(OF.kotei) + ' = <b>' + J.yen(ofKihon) + '円</b> base</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4200 },
      { line: ofAt('固定残業代', '超過分'), say: J.f('固定残業代 covers <b>{0} hours</b> of overtime. Work {1} hours and the extra <b>{2} hours</b> must be paid on top: about {3} yen here.', OF.koteiH, OF.workedH, ofExtraH, J.yen(ofExtraPay)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [2]);
        ofEx(a, 'overtime this month', '<div class="jjh-hrs"><i class="amber" style="left:0;width:' + (OF.koteiH / 30 * 100) + '%;background:color-mix(in srgb,var(--amber) 45%,transparent)"></i>' +
          '<i style="left:' + (OF.koteiH / 30 * 100) + '%;width:' + (ofExtraH / 30 * 100) + '%;background:color-mix(in srgb,var(--red) 50%,transparent)"></i>' +
          '<span style="left:' + (OF.koteiH / 30 * 100) + '%">' + OF.koteiH + 'h</span><span style="left:' + (OF.workedH / 30 * 100) + '%">' + OF.workedH + 'h</span></div>' +
          '<div class="jjh-li" style="margin-top:22px">' + ofExtraH + 'h × (' + J.yen(ofKihon) + ' ÷ ' + OF.shotei + 'h × ' + OF.prem + ') = <b>' + J.yen(ofExtraPay) + '円</b></div><div class="jjh-li">' + OF.shotei + 'h = scheduled hours a month (fictional)</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4800 },
      { line: ofAt('賞与'), say: J.f('The bonus is “{0} months” of <b>基本給</b>, not of 月給: {1} yen, not {2}. Always ask what the months are based on.', OF.bonusM, J.yen(ofBonus), J.yen(ofBonusWrong)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [3]);
        ofEx(a, '賞与 · what is a “month”?', '<div class="jjh-li jjh-yes">✓ ' + OF.bonusM + ' × ' + J.yen(ofKihon) + ' = <b>' + J.yen(ofBonus) + '円</b></div><div class="jjh-li jjh-no">✗ ' + OF.bonusM + ' × ' + J.yen(OF.gekkyu) + ' = ' + J.yen(ofBonusWrong) + '円</div><div class="jjh-li">Bonuses can also depend on results: ask about last year</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4600 },
      { line: ofAt('年収'), say: J.f('So 年収 = {0} × 12 + {1} = <b>{2} yen</b>, of which {3} is fixed overtime pay.', J.yen(OF.gekkyu), J.yen(ofBonus), J.yen(ofNen), J.yen(OF.kotei * 12)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [2, 3]);
        ofEx(a, '年収 · yearly pay', '<div class="jjh-stack"><div class="blue" style="width:' + (ofKihon * 12 / ofNen * 100) + '%">' + J.yen(ofKihon * 12) + '</div><div class="amber" style="width:' + (OF.kotei * 12 / ofNen * 100) + '%"></div><div class="green" style="width:' + (ofBonus / ofNen * 100) + '%">' + J.yen(ofBonus) + '</div></div>' +
          '<div class="jjh-li">base ' + J.yen(ofKihon * 12) + ' + fixed overtime ' + J.yen(OF.kotei * 12) + ' + bonus ' + J.yen(ofBonus) + '</div><div class="jjh-li jjh-yes">= <b>' + J.yen(ofNen) + '円</b></div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4600 },
      { line: ofAt('試用期間'), say: 'Check the <b>試用期間</b> (probation): how long, and whether pay or conditions change during it.', run: function (a) {
        hl(a, 'jjh-of-r', 6, [4]);
        ofEx(a, '試用期間 · probation', '<div class="jjh-li">Often 3–6 months</div><div class="jjh-li">Same pay or lower? Same benefits?</div><div class="jjh-li">Here: 3 months, no change</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 3800 },
      { line: ofAt('転勤'), say: 'Last, the <b>place</b>: can they transfer you (転勤) to another city? Ask anything unclear by email, so the answer is in writing.', run: function (a) {
        hl(a, 'jjh-of-r', 6, [5]);
        ofEx(a, 'ask in writing', jp('賞与の算定基礎は基本給でしょうか。', 'shōyo no santei kiso wa kihonkyū deshō ka', '“Is the bonus calculated on the base pay?”') + jp('転勤の可能性はございますか。', 'tenkin no kanōsei wa gozaimasu ka', '“Is there any chance of a transfer?”'));
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4400 },
      { line: ofAt('# まとめ', '▸'), say: 'So: check the <b>base pay</b>, the overtime hours inside it and the <b>bonus basis</b>, and get every answer in writing.', run: function (a) {
        hl(a, 'jjh-of-r', 6, [2, 3]);
        ofEx(a, 'checklist', '<div class="jjh-li jjh-yes">✓ 基本給 ' + J.yen(ofKihon) + '</div><div class="jjh-li jjh-yes">✓ 固定残業 ' + OF.koteiH + 'h, extra paid</div><div class="jjh-li jjh-yes">✓ 賞与 on 基本給</div><div class="jjh-li jjh-yes">✓ probation, place</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex jjh-of-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 13. Accept, decline and resign ======================= */
  var rsCode = [
    '# 内定承諾 · accept in writing, by the deadline',
    '辞退 · decline other offers early and politely',
    '# 退職 taishoku · leaving your job',
    '相談 · tell your boss first, in person',
    '退職願 · a request (can still be discussed)',
    '退職届 · a notice (final)',
    '民法 · no fixed term: 2 weeks’ notice can end the contract',
    '就業規則 · company rules often ask for 1 month: follow them',
    '引き継ぎ · handover document + meetings',
    '有給休暇 · use remaining paid leave before the last day',
    '',
    '# まとめ · takeaway',
    '▸ Tell your boss first, plan the handover, leave on good terms'
  ];
  var rsAt = J.finder(rsCode, 'jjh-resign');
  /* gantt rows: [Japanese, English, start week, length, tone] */
  var RS_G = [
    ['内定承諾', 'accept', 0, 1, 'green'],
    ['上司に相談', 'tell boss', 1, 1, 'blue'],
    ['退職届', 'notice', 1, 1, 'purple'],
    ['引き継ぎ', 'handover', 2, 3, 'amber'],
    ['有給休暇', 'paid leave', 5, 2, 'gray'],
    ['入社', 'new job', 8, 1, 'green']
  ];
  var rsNotice = (RS_G[4][2] + RS_G[4][3]) - RS_G[2][2];
  check(RS_G[3][2] + RS_G[3][3] === RS_G[4][2] && rsNotice === 6 && rsNotice >= 2 && rsNotice * 7 >= 30 && RS_G[5][2] >= RS_G[4][2] + RS_G[4][3], 'resign plan');
  var RS_ALL = ['jjh-rs-em', 'jjh-rs-ga', 'jjh-rs-moral'];
  var rsGantt = function (a, n) {
    RS_G.forEach(function (g, k) {
      if (k < n) { a.rm('jjh-rs-n' + k, 'jjh-dim'); a.rm('jjh-rs-g' + k, 'jjh-dim'); }
      else { a.add('jjh-rs-n' + k, 'jjh-dim'); a.add('jjh-rs-g' + k, 'jjh-dim'); }
    });
  };
  var rsEm = function (a, html, t) { a.text('jjh-rs-em', html); J.tone(a, 'jjh-rs-em', t || 'blue'); };
  S.push({
    level: 'pro', id: 'jjh-resign', title: 'Accept, Decline and Resign', pillar: 'Offer', file: 'taishoku.md',
    tag: 'Accept in writing, decline the others politely, then leave your current job <b>on good terms</b>: boss first, notice, handover, paid leave.',
    code: rsCode.join('\n'),
    html:
      I('jjh-rs-em', 20, 12, '', { w: 760, cls: 'card blue hidden' }) +
      I('jjh-rs-ga', 20, 176, '<div class="hd">Anna’s plan · weeks</div><div class="jjh-gantt"><i></i>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (w) { return '<i>W' + w + '</i>'; }).join('') +
        RS_G.map(function (g, k) {
          return '<b id="jjh-rs-n' + k + '">' + g[0] + ' <span class="jjh-sm">' + g[1] + '</span></b>' +
            '<div class="jjh-gb ' + g[4] + '" id="jjh-rs-g' + k + '" style="grid-column:' + (g[2] + 2) + ' / span ' + g[3] + '"></div>' +
            (g[2] + g[3] < 9 ? '<span style="grid-column:' + (g[2] + g[3] + 2) + ' / 11"></span>' : '');
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      J.moral('jjh-rs-moral', 'Boss first, notice by the rules, full handover, leave on good terms'),
    steps: [
      { line: rsAt('# 内定承諾'), say: 'Accept the offer <b>in writing</b> by the deadline, and confirm the start date.', run: function (a) {
        rsEm(a, '<div class="hd">✉ 内定承諾 · accept</div>' + jp('内定のご連絡をいただき、ありがとうございます。謹んでお受けいたします。', '', '“Thank you for the offer. I am pleased to accept it.”'), 'green');
        rsGantt(a, 1); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4000 },
      { line: rsAt('辞退'), say: 'Decline other offers <b>quickly and politely</b>. A short, honest email is enough; you do not need to give details.', run: function (a) {
        rsEm(a, '<div class="hd">✉ 内定辞退 · decline</div>' + jp('誠に恐縮ではございますが、このたびの内定を辞退させていただきたく、ご連絡いたしました。', '', '“I am very sorry, but I am writing to decline your offer.”'), 'gray');
        rsGantt(a, 1); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4200 },
      { line: rsAt('# 退職', '相談'), say: 'Now your current job. Tell your <b>boss first</b>, in person, before any colleague. Ask for time to talk.', run: function (a) {
        rsEm(a, '<div class="hd">上司に相談 · to your boss</div>' + jp('ご相談したいことがあるのですが、少しお時間をいただけますでしょうか。', '', '“There is something I would like to discuss. Could I have a little of your time?”'), 'blue');
        rsGantt(a, 2); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4200 },
      { line: rsAt('退職願', '退職届'), say: 'A <b>退職願</b> is a request; a <b>退職届</b> is a final notice. Many companies have their own form: ask HR which one they use.', run: function (a) {
        rsEm(a, '<div class="hd">two documents</div><div class="jjh-two"><div class="blue">' + jp('退職願', 'taishoku negai', 'a request to leave · can be discussed') + '</div><div class="purple">' + jp('退職届', 'taishoku todoke', 'a notice of leaving · final') + '</div></div>', 'purple');
        rsGantt(a, 3); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4400 },
      { line: rsAt('民法', '就業規則'), say: J.f('For a job with no fixed term, the Civil Code lets <b>2 weeks’ notice</b> end it, but company rules often ask for <b>1 month</b>. Anna gives {0} weeks (education only: check the official source).', rsNotice), run: function (a) {
        rsEm(a, '<div class="hd">notice · how early?</div>' +
          '<div class="jjh-brow"><b>民法 · law</b><div class="jjh-bar gray"><i style="width:' + (2 / rsNotice * 100) + '%"></i><span>2 weeks</span></div></div>' +
          '<div class="jjh-brow"><b>就業規則 · rules</b><div class="jjh-bar amber"><i style="width:' + (4.3 / rsNotice * 100) + '%"></i><span>1 month</span></div></div>' +
          '<div class="jjh-brow"><b>Anna’s plan</b><div class="jjh-bar green"><i style="width:100%"></i><span>' + rsNotice + ' weeks</span></div></div>', 'amber');
        rsGantt(a, 3); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4800 },
      { line: rsAt('引き継ぎ'), say: J.f('Spend {0} weeks on <b>引き継ぎ</b> (handover): a document of open work, contacts and how-to steps, plus meetings with your successor.', RS_G[3][3]), run: function (a) {
        rsEm(a, '<div class="hd">引き継ぎ書 · handover document</div><div class="row"><span class="chip">担当業務 · your tasks</span><span class="chip">進行中の案件 · open work</span><span class="chip">関係者 · contacts</span><span class="chip">手順書 · how-to</span></div>', 'amber');
        rsGantt(a, 4); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4400 },
      { line: rsAt('有給休暇'), say: 'Use remaining <b>paid leave</b> before your last day. Plan it with your boss early so the handover is not squeezed.', run: function (a) {
        rsEm(a, '<div class="hd">最終出社日 ・ 退職日</div><div class="jjh-li">最終出社日 · last day in the office → end of W' + (RS_G[3][2] + RS_G[3][3] - 1) + '</div><div class="jjh-li">退職日 · last day of employment → end of W' + (RS_G[4][2] + RS_G[4][3] - 1) + '</div>', 'gray');
        rsGantt(a, 5); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4200 },
      { line: rsAt('有給休暇'), say: J.f('The new job starts in <b>W{0}</b>, after the last day of employment, so the two jobs never overlap.', RS_G[5][2]), run: function (a) {
        rsEm(a, '<div class="hd">入社 · first day</div><div class="jjh-li">Last thanks to colleagues: 「大変お世話になりました。」</div><div class="jjh-li">Return your ID card and equipment</div>', 'green');
        rsGantt(a, 6); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4000 },
      { line: rsAt('# まとめ', '▸'), say: 'So: <b>boss first</b>, notice by the rules, a full handover, then leave on good terms. Your old team may be your next referral.', run: function (a) {
        rsEm(a, '<div class="hd">checklist</div><div class="row"><span class="chip green">✓ 承諾 in writing</span><span class="chip green">✓ boss first</span><span class="chip green">✓ ' + rsNotice + ' weeks’ notice</span><span class="chip green">✓ handover</span></div>', 'green');
        rsGantt(a, 6); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga jjh-rs-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 14. Case: changing jobs on a work visa ======================= */
  var vsCode = [
    '# 事例 · Ravi, backend engineer in Tokyo (fictional)',
    '在留資格 · 技術・人文知識・国際業務, a work status',
    '同じ職種 · same kind of work → the status usually still fits',
    '14日以内 · report the change of employer to Immigration within 14 days',
    '就労資格証明書 · optional certificate that the new job fits',
    '更新 · at renewal, the new job is checked',
    '空白 · 3+ months without that work can put the status at risk',
    '# 計画 · leave and join with no long gap',
    '',
    '# まとめ · takeaway',
    '▸ Same kind of work, report within 14 days, keep the gap short: check the official source'
  ];
  var vsAt = J.finder(vsCode, 'jjh-visa');
  var DAY = 86400000;
  var vsDays = function (a, b) { return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / DAY); };
  var VS_LEAVE = [2027, 3, 31], VS_JOIN = [2027, 4, 1], VS_BAD = [[2026, 12, 31], [2027, 4, 10]];
  var vsDue = new Date(Date.UTC(VS_JOIN[0], VS_JOIN[1] - 1, VS_JOIN[2]) + 14 * DAY);
  var vsGap = vsDays(VS_LEAVE, VS_JOIN) - 1, vsBadGap = vsDays(VS_BAD[0], VS_BAD[1]);
  check(vsGap === 0 && vsBadGap === 100 && vsDue.getUTCMonth() === 3 && vsDue.getUTCDate() === 15, 'visa dates');
  var VS_ALL = ['jjh-vs-me', 'jjh-vs-zc', 'jjh-vs-ex', 'jjh-vs-jb', 'jjh-vs-cl', 'jjh-vs-gp', 'jjh-vs-pl', 'jjh-vs-moral'];
  var vsEx = function (a, hd, body) { a.text('jjh-vs-ex', '<div class="hd">' + hd + '</div>' + body); };
  var vsZc = function (a, on) { hl(a, 'jjh-vs-z', 3, on); };
  var vsCal = '<div class="hd">届出 · within 14 days of joining</div><div class="jjh-days">' +
    Array.apply(null, Array(15)).map(function (x, d) {
      return '<span class="' + (d === 0 ? 'jjh-s' : d === 14 ? 'jjh-x' : '') + '">' + (VS_JOIN[1]) + '/' + (VS_JOIN[2] + d) + '</span>';
    }).join('') + '</div><div class="jjh-li">join ' + VS_JOIN[1] + '/' + VS_JOIN[2] + ' → report by ' + (vsDue.getUTCMonth() + 1) + '/' + vsDue.getUTCDate() + ' (online, by post or at a counter)</div>';
  S.push({
    level: 'pro', id: 'jjh-visa', title: 'Case: Changing Jobs on a Work Visa', pillar: 'Case', file: 'visa-job-change.md',
    tag: 'A foreign engineer changes jobs in Japan: same kind of work, a <b>report within 14 days</b>, and no long gap between jobs.',
    code: vsCode.join('\n'),
    html:
      J.fig('jjh-vs-me', 30, 20, 'Ravi', 'backend engineer', 'blue') +
      I('jjh-vs-zc', 170, 14, '<div class="hd">在留カード · residence card (sample)</div><div class="jjh-zairyu">' +
        '<div class="jjh-fr" id="jjh-vs-z0"><i>在留資格</i><span>技術・人文知識・国際業務</span></div>' +
        '<div class="jjh-fr" id="jjh-vs-z1"><i>在留期間</i><span>3年</span></div>' +
        '<div class="jjh-fr" id="jjh-vs-z2"><i>期限</i><span>2028年6月30日</span></div></div>', { w: 330, cls: 'card gray hidden' }) +
      I('jjh-vs-ex', 520, 14, '', { w: 260, cls: 'card blue hidden' }) +
      I('jjh-vs-jb', 20, 180, '<div class="hd">old job → new job</div><div class="jjh-two">' +
        '<div class="gray">株式会社ナギサテック<br><span class="jjh-sm">backend engineer</span></div><div class="green">株式会社ハルカゼ技研<br><span class="jjh-sm">backend engineer ✓ same kind</span></div></div>' +
        '<div class="jjh-li jjh-no">✗ engineer → restaurant floor staff: a different kind of work, not covered</div>', { w: 480, cls: 'card green hidden' }) +
      I('jjh-vs-cl', 20, 180, vsCal, { w: 760, cls: 'card amber hidden' }) +
      I('jjh-vs-gp', 20, 180, '<div class="hd">gap between jobs</div>' +
        '<div class="jjh-brow"><b>Ravi’s plan</b><div class="jjh-bar green"><i style="width:2%"></i><span>' + vsGap + ' days</span></div></div>' +
        '<div class="jjh-brow"><b>risky plan</b><div class="jjh-bar red"><i style="width:100%"></i><span>' + vsBadGap + ' days &gt; 3 months</span></div></div>', { w: 760, cls: 'card gray hidden' }) +
      I('jjh-vs-pl', 20, 180, '<div class="hd">Ravi’s plan</div><div class="jjh-pipe">' +
        [['内定', 'offer', '1/20'], ['退職', 'leave', VS_LEAVE[1] + '/' + VS_LEAVE[2]], ['入社', 'join', VS_JOIN[1] + '/' + VS_JOIN[2]], ['届出', 'report', 'by ' + (vsDue.getUTCMonth() + 1) + '/' + vsDue.getUTCDate()]].map(function (p, k) {
          return (k ? '<span class="jjh-pa">→</span>' : '') + '<div class="jjh-pb jjh-on">' + jp(p[0], '', p[1]) + '<span class="jjh-num">' + p[2] + '</span></div>';
        }).join('') + '</div>', { w: 760, cls: 'card green hidden' }) +
      J.moral('jjh-vs-moral', 'Same kind of work, report within 14 days, short gap: check the official source'),
    steps: [
      { line: vsAt('# 事例'), say: 'Ravi (fictional) is a backend engineer in Tokyo on a work visa. He has an offer from another company. What must he check?', run: function (a) {
        vsZc(a, []);
        vsEx(a, 'three questions', '<div class="jjh-li">1 · Does the new job fit my status?</div><div class="jjh-li">2 · What must I report, and when?</div><div class="jjh-li">3 · How long can the gap be?</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex');
      }, wait: 4000 },
      { line: vsAt('在留資格'), say: 'His 在留資格 (status of residence) is <b>技術・人文知識・国際業務</b>. It is tied to a <b>kind of work</b>, not to one company.', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, '在留資格 · status', '<div class="jjh-li">Covers work such as engineering, planning, translation</div><div class="jjh-li">The card shows status, period, expiry</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex');
      }, wait: 4200 },
      { line: vsAt('同じ職種'), say: 'The new job is the <b>same kind of work</b>, so his status usually still fits. A different kind of job could need a different status.', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, 'fit check', '<div class="jjh-li jjh-yes">✓ engineer → engineer</div><div class="jjh-li">Unsure? ask the company, a lawyer or 行政書士 (administrative scrivener)</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-jb');
      }, wait: 4200 },
      { line: vsAt('14日以内'), say: J.f('After the change he must <b>report it</b> to the Immigration Services Agency <b>within 14 days</b>: join on {0}/{1}, report by {2}/{3}.', VS_JOIN[1], VS_JOIN[2], vsDue.getUTCMonth() + 1, vsDue.getUTCDate()), run: function (a) {
        vsZc(a, []);
        vsEx(a, '所属機関に関する届出', '<div class="jjh-li">Report leaving the old employer and joining the new one</div><div class="jjh-li">Online, by post or at a counter</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-cl');
      }, wait: 4400 },
      { line: vsAt('就労資格証明書'), say: 'He may also apply for a <b>就労資格証明書</b>: an optional certificate that the new job fits his status. It can make the next renewal smoother.', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, '就労資格証明書', '<div class="jjh-li">Optional, not required</div><div class="jjh-li">Confirms the new job fits before renewal</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-jb');
      }, wait: 4200 },
      { line: vsAt('更新'), say: 'His status expires in 2028. At <b>renewal</b>, Immigration looks at the new job and company, so keep the new contract and documents.', run: function (a) {
        vsZc(a, [1, 2]);
        vsEx(a, '更新 · renewal', '<div class="jjh-li">Apply before the expiry date</div><div class="jjh-li">New employer’s documents are checked</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex');
      }, wait: 4200 },
      { line: vsAt('空白'), say: 'Keep the <b>gap</b> short. Three months or more without the work of your status, with no good reason, can put the status at risk.', run: function (a) {
        vsZc(a, []);
        vsEx(a, '空白 · gap', '<div class="jjh-li">Ravi: last day ' + VS_LEAVE[1] + '/' + VS_LEAVE[2] + ', first day ' + VS_JOIN[1] + '/' + VS_JOIN[2] + '</div><div class="jjh-li">Job hunting while employed is safer</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-gp');
      }, wait: 4400 },
      { line: vsAt('# 計画'), say: J.f('Ravi’s plan: offer in January, last day {0}/{1}, first day {2}/{3}, report by {4}/{5}. <b>No gap</b>, no missed deadline.', VS_LEAVE[1], VS_LEAVE[2], VS_JOIN[1], VS_JOIN[2], vsDue.getUTCMonth() + 1, vsDue.getUTCDate()), run: function (a) {
        vsZc(a, []);
        vsEx(a, 'also update', '<div class="jjh-li">Health insurance and pension move to the new company</div><div class="jjh-li">Tell the new HR your status and expiry</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-pl');
      }, wait: 4400 },
      { line: vsAt('# まとめ', '▸'), say: 'So: same kind of work, <b>report within 14 days</b>, keep the gap short. Rules change, so always <b>check the official source</b> (出入国在留管理庁).', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, 'official source', '<div class="jjh-li">出入国在留管理庁 · Immigration Services Agency of Japan</div><div class="jjh-li">This lesson is general education, not legal advice</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-pl jjh-vs-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-channels': {
      facts: [['求人サイト', 'Job sites: you search and apply'], ['転職エージェント', 'Recruitment agent: an adviser introduces roles; the hiring company pays the fee'],
        ['スカウト / ダイレクトリクルーティング', 'Companies contact you through your profile'], ['リファラル採用', 'Hiring through employee referrals'],
        ['書類通過率 / 面接率', 'Share of applications that pass documents / reach interviews']],
      pitfalls: ['Applying to the same company through two channels: it causes confusion over who introduced you.', 'Sending 50 applications on a site with one generic 職務経歴書.',
        'Letting an agent push you to roles you do not want: you can say no.', 'Judging a channel on 2 or 3 applications: small numbers swing a lot.'],
      uses: ['Planning your search: pick two or three channels that fit your field.', 'A simple spreadsheet tracker: company, channel, stage, date, next action.'],
      interview: [{ q: 'Why are recruitment agents free for job seekers in Japan?', a: 'The hiring company pays the agent a success fee when a candidate it introduced is hired, so the agent earns from the company, not from you.' }]
    },
    'jjh-offer': {
      facts: [['労働条件通知書', 'Written statement of working conditions'], ['基本給', 'Base pay'], ['固定残業代 / みなし残業', 'Fixed overtime pay for a set number of hours'],
        ['賞与', 'Bonus, often “〇か月分” of base pay'], ['試用期間', 'Probation period'], ['転勤', 'Transfer to another location']],
      pitfalls: ['Comparing 月給 between offers without checking fixed overtime inside it.', 'Assuming the bonus is a promise: it may depend on results.',
        'Accepting by phone and never seeing the written terms.', 'Not asking because it feels rude: polite written questions are normal.'],
      uses: ['Comparing two offers line by line.', 'Negotiating: agents often handle pay talks for you.'],
      interview: [{ q: 'An offer says 月給35万円（固定残業代5万円・20時間分を含む）. What is the base pay, and what happens at 28 hours of overtime?', a: 'Base pay is 300,000 yen. The 8 hours above the 20 included hours must be paid on top as overtime (education only: check the official source).' }]
    },
    'jjh-resign': {
      facts: [['内定承諾 / 内定辞退', 'Accepting / declining an offer'], ['退職願 / 退職届', 'Request to resign / notice of resignation'],
        ['引き継ぎ', 'Handover'], ['有給休暇', 'Paid leave'], ['最終出社日 / 退職日', 'Last day in the office / last day of employment']],
      pitfalls: ['Telling colleagues before your boss.', 'Giving notice before the new offer is confirmed in writing.',
        'Leaving no handover document.', 'Planning the start date with no buffer for the notice period.'],
      uses: ['Planning a job change backwards from the start date.', 'Writing polite accept and decline emails.'],
      interview: [{ q: 'いつから入社できますか。', a: 'Give a realistic date: your notice period under company rules plus handover, e.g. “about two months after the offer, from 1 April”.' }]
    },
    'jjh-visa': {
      facts: [['在留資格', 'Status of residence'], ['技術・人文知識・国際業務', 'A common work status for engineers, planners, translators and similar work'],
        ['所属機関に関する届出', 'Report of a change of employer, within 14 days'], ['就労資格証明書', 'Optional certificate that a job fits your status'],
        ['出入国在留管理庁', 'Immigration Services Agency of Japan: the official source']],
      pitfalls: ['Forgetting the 14-day report.', 'Taking a job of a different kind without checking the status.',
        'A long gap between jobs without a plan.', 'Relying on forums instead of the official source or an expert.'],
      uses: ['Planning a job change as a foreign worker in Japan.', 'HR teams onboarding foreign hires.'],
      interview: [{ q: '在留資格は何ですか。期限はいつまでですか。', a: 'Answer directly: the status name and the expiry date, and say if you need the company’s help at the next renewal.' }]
    }
  });
})();
