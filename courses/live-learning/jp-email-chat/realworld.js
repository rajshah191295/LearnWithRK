/* Japanese Email & Chat Writing track: Real world lessons (level 'pro'): reporting an incident, scheduling
 * across time zones, fixing a machine-translated draft. Uses the stage kit window.TJPEC from core.js.
 * Stage is 800 x 450 px. Steps find their note line by its Japanese key (text before " ·").
 * Every step paints its full end state. Every class and id starts with tjpemailcha- (CSS: realworld.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJPEC;
  var I = K.I, P = K.P, paint = K.paint, jp = K.jp;
  var S = [];
  var hm = function (min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; };
  var toMin = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };

  /* ======================= 11. Case: reporting an incident ======================= */
  var X = P + 'in-';
  var inCode = [
    '# Case: the client’s order site is down',
    '第一報 · a first report fast, even with little known',
    '続報 · updates at the times you promised',
    '復旧報告 · resolved: times, impact, next steps',
    '報告書 · a full written report later, with prevention',
    '',
    '# The first report',
    '件名 · 【障害】【第一報】 + the service',
    '事象 · what users see, and since when',
    '影響 · who is affected',
    '次回 · when the next update comes',
    '',
    '# Team chat during the incident',
    '状況 · short posts in one thread, each with a time',
    '',
    '# Words',
    '障害 · an incident or outage',
    '復旧 · recovery: back to normal',
    '暫定対応 · a temporary fix · 恒久対応 · the permanent fix'
  ];
  var inAt = K.finder(inCode, 'incident');
  /* the timeline: time, key, label */
  var IN_EV = [['09:12', '発生', 'starts'], ['09:15', '検知', 'alert'], ['09:30', '第一報', 'first report'], ['10:00', '続報', 'update'], ['10:41', '復旧', 'recovered'], ['10:55', '復旧報告', 'resolved report']];
  var IN_T0 = toMin('09:00'), IN_T1 = toMin('11:00');
  var IN_DOWN = toMin(IN_EV[4][0]) - toMin(IN_EV[0][0]);
  var IN_FIRST = toMin(IN_EV[2][0]) - toMin(IN_EV[0][0]);
  var IN_FAILED = 126;
  if (IN_DOWN !== 89 || IN_FIRST !== 18) throw new Error('incident: timeline data');
  var inX = function (t) { return Math.round(30 + (toMin(t) - IN_T0) / (IN_T1 - IN_T0) * 700); };
  var IN_ALL = [X + 'tl', X + 'chat', X + 'side', X + 'mail', X + 'words', X + 'moral'];
  var inTl = function (a, upto) {
    IN_EV.forEach(function (e, k) { a.rm(X + 'e' + k, P + 'on ' + P + 'done hidden'); if (k > upto) a.add(X + 'e' + k, 'hidden'); else a.add(X + 'e' + k, k === upto ? P + 'on' : P + 'done'); });
    a.css(X + 'bar', 'width', (upto >= 0 ? inX(IN_EV[Math.min(upto, 4)][0]) - inX(IN_EV[0][0]) : 0) + 'px');
  };
  var U = { bot: { who: 'monitor', av: '!', c: 'red' }, leo: { who: 'レオ', av: 'レ', c: 'blue' }, ken: { who: '田中', av: '田', c: 'green' } };
  var IN_POSTS = [
    [U.bot, '09:15', '<code>shop-api</code> エラー率 42% · 注文確定画面でエラー', 1],
    [U.leo, '09:18', '【09:18】対応開始します。原因調査中。お客様への第一報は私が送ります。', 2],
    [U.ken, '09:26', '【09:26】決済サービスへの接続でタイムアウトが発生しています。', 2],
    [U.ken, '09:52', '【09:52】暫定対応として、予備の接続先に切り替えます。', 3],
    [U.ken, '10:41', '【10:41】切り替え完了。注文が正常に完了することを確認しました。', 4]
  ];
  var inChat = function (a, upto, on) {
    K.chatSet(a, X + 'chat', { ch: '#inc-aozora-shop', sub: 'incident thread', msgs: IN_POSTS.filter(function (p) { return p[3] <= upto; }).slice(-4).map(function (p, k, arr) {
      return { who: p[0].who, av: p[0].av, c: p[0].c, tm: p[1], h: p[2], s: on && k === arr.length - 1 ? 'on' : '' };
    }) });
  };
  var mailHead = { ttl: 'New message', to: 'aozora-shop@aozora-foods.example' };
  var IN_M1 = [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　EC事業部　各位' },
    { t: '挨拶', tt: 'green', j: 'お世話になっております。クモワークスのマーティンです。' },
    { t: '概要', tt: 'red', j: 'オンラインショップで障害が発生しておりますので、第一報としてご報告いたします。' },
    { t: '事象', tt: 'amber', j: '発生：本日09:12頃から　注文確定画面でエラーが表示される', e: 'what users see, since when' },
    { t: '影響', tt: 'amber', j: '影響：一部のお客様がご注文を完了できない状態です', e: 'who is affected' },
    { t: '対応', tt: 'blue', j: '対応：原因を調査中です', e: 'what you are doing' },
    { t: '次回', tt: 'purple', j: '次回のご報告：10:00までに状況をお知らせいたします。', e: 'the next update time' },
    { t: '結び', tt: 'green', j: 'ご迷惑をおかけし、誠に申し訳ございません。' }
  ];
  var IN_M3 = [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　EC事業部　各位' },
    { t: '概要', tt: 'green', j: '本日発生した障害は、10:41に復旧いたしました。' },
    { t: '時間', tt: 'amber', j: '障害時間：09:12〜10:41（約' + IN_DOWN + '分間）', e: 'start → recovery, in minutes', s: 'on' },
    { t: '影響', tt: 'amber', j: '影響：注文' + IN_FAILED + '件が完了できませんでした', e: 'the impact, in numbers', s: 'on' },
    { t: '原因', tt: 'gray', j: '原因：決済サービスへの接続のタイムアウト（調査継続中）' },
    { t: '対応', tt: 'blue', j: '暫定対応：予備の接続先へ切り替え済み' },
    { t: '次回', tt: 'purple', j: '詳細な報告書は、2月26日（金）までにご提出いたします。', e: 'the full report, with a date', s: 'on' },
    { t: '結び', tt: 'green', j: 'ご迷惑をおかけしましたこと、深くお詫び申し上げます。' }
  ];
  if (K.wd(2027, 2, 26) !== '金') throw new Error('incident: report date');
  var IN_WORDS = [['障害', 'shōgai', 'incident, outage'], ['復旧', 'fukkyū', 'recovery'], ['暫定対応', 'zantei taiō', 'temporary fix'], ['恒久対応', 'kōkyū taiō', 'permanent fix'], ['第一報', 'daiippō', 'first report'], ['続報', 'zokuhō', 'follow-up report']];
  S.push({
    level: 'pro', id: 'jec-incident', title: 'Case: Reporting an Incident', pillar: 'Case', file: 'incident.md',
    tag: 'The client’s shop is down. Post short status updates in the team thread, and send the client a <b>first report</b> fast, then updates on time.',
    code: inCode.join('\n'),
    html: I(X + 'tl', 16, 10, '<div class="' + P + 'tlb"><i id="' + X + 'bar"></i></div>' + IN_EV.map(function (e, k) {
        var dx = k === 0 ? 66 : (k === 1 ? 6 : 36);   /* 09:12 and 09:15 are close: push their labels apart */
        return '<div class="' + P + 'ev hidden" id="' + X + 'e' + k + '" style="left:' + (inX(e[0]) - dx - 4) + 'px;--dx:' + dx + 'px"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
      }).join(''), { w: 768, h: 62, cls: P + 'tl hidden' }) +
      K.chat(X + 'chat', 16, 82, 470, 306) + K.side(X + 'side', 502, 82, 282, 306) +
      K.mail(X + 'mail', 16, 74, 768, 316) +
      I(X + 'words', 16, 82, '<div class="hd">Incident words</div><div class="' + P + 'wds">' + IN_WORDS.map(function (w) {
        return '<div class="' + P + 'wd"><b>' + w[0] + '</b><span class="' + P + 'ro">' + w[1] + '</span><small>' + w[2] + '</small></div>';
      }).join('') + '</div>', { w: 768, cls: 'card gray hidden' }) +
      K.moral(X + 'moral', 'Fast first report · updates on time · numbers in the recovery report'),
    steps: [
      { line: 0, say: 'You run a client’s online shop. At <b>09:15</b> the monitor posts an alert: orders are failing. The clock starts now.', run: function (a) {
        inTl(a, 1); inChat(a, 1, true);
        K.sideSet(a, X + 'side', 'The case', K.li('Client: Aozora Foods (online shop)') + K.li('You: Kumo Works, the team that runs it') + K.li('Started about 09:12', P + 'warn'), 'red');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4000 },
      { line: inAt('状況 ·'), say: 'In the team <b>thread</b>, each post starts with the time in 【】 and says one fact. Anyone joining late can read the story top to bottom.', run: function (a) {
        inTl(a, 1); inChat(a, 2, true);
        K.sideSet(a, X + 'side', 'Status posts', K.li('【time】 + one fact') + K.li('One thread, not many channels') + K.li('Say who talks to the client'), 'blue');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4200 },
      { line: inAt('第一報 ·'), say: 'The <b>第一報</b> (first report) goes out fast, here ' + IN_FIRST + ' minutes after the start, even though the cause is unknown. Silence worries a client more than “we are investigating”.', run: function (a) {
        inTl(a, 2); inChat(a, 2, false);
        K.sideSet(a, X + 'side', '第一報 · ' + IN_FIRST + ' min', K.li('Speed over completeness.') + K.li('“原因を調査中です” is an honest first line.', P + 'yes'), 'amber');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4400 },
      { line: inAt('件名 ·', '事象 ·'), say: 'The subject starts with <b>【障害】【第一報】</b>. The body says what users see and <b>since when</b>, as short labelled lines.', run: function (a) {
        inTl(a, 2);
        K.mailSet(a, X + 'mail', { ttl: mailHead.ttl, to: mailHead.to, sj: '【障害】【第一報】オンラインショップの注文エラーについて', rows: IN_M1.map(function (r) { var c = {}; for (var k in r) c[k] = r[k]; if (c.t === '事象') c.s = 'on'; return c; }) });
        paint(a, IN_ALL, X + 'tl ' + X + 'mail');
      }, wait: 4400 },
      { line: inAt('影響 ·', '次回 ·'), say: 'Then the <b>impact</b>, what you are doing, and the most important line: <b>when the next update comes</b> (10:00). Now the client can plan.', run: function (a) {
        inTl(a, 2);
        K.mailSet(a, X + 'mail', { ttl: mailHead.ttl, to: mailHead.to, sj: '【障害】【第一報】オンラインショップの注文エラーについて', rows: IN_M1.map(function (r) { var c = {}; for (var k in r) c[k] = r[k]; if (/^(影響|対応|次回)$/.test(c.t || '')) c.s = 'on'; return c; }) });
        paint(a, IN_ALL, X + 'tl ' + X + 'mail');
      }, wait: 4400 },
      { line: inAt('続報 ·', '暫定対応 ·'), say: 'At 10:00, as promised, a <b>続報</b> (update): the cause is a timeout to the payment service, and a <b>暫定対応</b> (temporary fix) is under way.', run: function (a) {
        inTl(a, 3); inChat(a, 3, true);
        K.sideSet(a, X + 'side', '続報 · 10:00', K.li(jp('【障害】【続報】', '', 'same thread, new tag')) + K.li('Cause found · temporary fix started · next update 11:00'), 'purple');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4400 },
      { line: inAt('復旧 ·'), say: 'At 10:41 the switch works: <b>復旧</b> (recovery). Down for ' + IN_DOWN + ' minutes, from 09:12 to 10:41.', run: function (a) {
        inTl(a, 4); inChat(a, 4, true);
        K.sideSet(a, X + 'side', '復旧 · ' + IN_DOWN + ' min', K.li('09:12 → 10:41 = <b>' + IN_DOWN + '</b> minutes') + K.li('Confirm with a real test order before you announce it.', P + 'warn'), 'green');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4200 },
      { line: inAt('復旧報告 ·', '報告書 ·'), say: 'The <b>復旧報告</b> gives exact times, the impact in numbers (' + IN_FAILED + ' orders), the cause so far, and a date for the full <b>報告書</b>.', run: function (a) {
        inTl(a, 5);
        K.mailSet(a, X + 'mail', { ttl: mailHead.ttl, to: mailHead.to, sj: '【障害】【復旧】オンラインショップの注文エラーについて', rows: IN_M3 });
        paint(a, IN_ALL, X + 'tl ' + X + 'mail');
      }, wait: 4600 },
      { line: inAt('障害 ·', '復旧 ·', '暫定対応 ·'), say: 'Learn the incident words: 障害, 復旧, 暫定対応 and 恒久対応. Then: a <b>fast first report</b>, updates <b>on time</b>, and <b>numbers</b> at the end.', run: function (a) {
        inTl(a, 5);
        paint(a, IN_ALL, X + 'tl ' + X + 'words ' + X + 'moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 12. Case: scheduling across time zones ======================= */
  var Z = P + 'tz-';
  var tzCode = [
    '# Case: a client in Tokyo, a team in Bengaluru',
    '時差 · Japan UTC+9 · India UTC+5:30 · 3.5 hours apart',
    '重なり · find the hours both sides are at work',
    '',
    '# The proposal email',
    '候補日 · three slots, as a numbered list',
    '曜日 · every date with its weekday',
    '日本時間 · write the time zone for the client',
    '所要時間 · the length: 1時間程度',
    '逃げ道 · if none fit, ask for their options',
    '',
    '# After they choose',
    '確定 · confirm the slot and send an invite',
    '',
    '# Japan calendar',
    '祝日 · check Japanese national holidays',
    '年末年始 · many offices close for several days at New Year'
  ];
  var tzAt = K.finder(tzCode, 'time-zones');
  var TZ_JST = 9 * 60, TZ_IST = 5 * 60 + 30, TZ_DIFF = TZ_JST - TZ_IST;
  var TZ_WORK = [9 * 60, 18 * 60];
  /* India's working day, shown in Japan time */
  var TZ_IN_JST = [TZ_WORK[0] + TZ_DIFF, TZ_WORK[1] + TZ_DIFF];
  var TZ_OV = [Math.max(TZ_WORK[0], TZ_IN_JST[0]), Math.min(TZ_WORK[1], TZ_IN_JST[1])];
  var TZ_OVH = (TZ_OV[1] - TZ_OV[0]) / 60;
  if (TZ_DIFF !== 210 || hm(TZ_OV[0]) !== '12:30' || TZ_OVH !== 5.5) throw new Error('time-zones: offset data');
  /* candidate slots: [y, m, d, JST start]; 2/23 is 天皇誕生日 (the Emperor’s Birthday, a national holiday) */
  var TZ_HOL = { '2-23': '天皇誕生日' };
  var TZ_TRY = [[2027, 2, 22, '14:00'], [2027, 2, 23, '13:00'], [2027, 2, 25, '15:00']];
  var TZ_SLOT = [[2027, 2, 22, '14:00'], [2027, 2, 24, '13:00'], [2027, 2, 25, '15:00']];
  var tzIst = function (t) { return hm(toMin(t) - TZ_DIFF); };
  var tzLabel = function (s) { return s[1] + '月' + s[2] + '日（' + K.wd(s[0], s[1], s[2]) + '）' + s[3] + '〜' + hm(toMin(s[3]) + 60); };
  TZ_SLOT.forEach(function (s) {
    var t = toMin(s[3]); var w = K.wd(s[0], s[1], s[2]);
    if (t < TZ_OV[0] || t + 60 > TZ_OV[1] || w === '土' || w === '日' || TZ_HOL[s[1] + '-' + s[2]]) throw new Error('time-zones: slot outside the overlap');
  });
  if (!TZ_HOL['2-23'] || K.wd(2027, 2, 23) !== '火' || tzIst('13:00') !== '09:30') throw new Error('time-zones: calendar data');
  var TZ_PX = 30;   /* px per hour on the bars, from 06:00 to 22:00 Japan time */
  var tzX = function (min) { return Math.round((min - 6 * 60) / 60 * TZ_PX); };
  var TZ_ALL = [Z + 'bars', Z + 'side', Z + 'cand', Z + 'mail', Z + 'chat', Z + 'cal', Z + 'moral'];
  var tzBars = function (a, ov, slot) {
    a.css(Z + 'ov', 'opacity', ov ? '1' : '0');
    TZ_SLOT.forEach(function (s, k) { a.css(Z + 's' + k, 'opacity', slot ? '1' : '0'); });
  };
  var tzCand = function (a, phase) {
    TZ_TRY.forEach(function (s, k) {
      var hol = TZ_HOL[s[1] + '-' + s[2]];
      a.rm(Z + 'c' + k, P + 'bad ' + P + 'good');
      var use = phase === 2 && hol ? TZ_SLOT[k] : s;
      a.text(Z + 'c' + k, '<b>' + '①②③'.charAt(k) + ' ' + tzLabel(use) + '</b><small>India: ' + tzIst(use[3]) + '–' + tzIst(hm(toMin(use[3]) + 60)) + (phase === 1 && hol ? ' · ' + hol : '') + '</small>');
      if (phase >= 1) a.add(Z + 'c' + k, hol && phase === 1 ? P + 'bad' : P + 'good');
    });
  };
  var TZ_MAIL = { ttl: 'New message', to: 'takahashi@aozora-foods.example', sj: '【日程調整】次期リリースのお打ち合わせ', rows: [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 },
    { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' },
    { t: '本文', tt: 'amber', j: '次期リリースのお打ち合わせについて、下記の候補からご都合のよい日時をお知らせください。' }, { gap: 1 }
  ].concat(TZ_SLOT.map(function (s, k) { return { t: '候補', tt: 'purple', j: '①②③'.charAt(k) + ' ' + tzLabel(s), s: 'on', e: k === 0 ? 'all times in Japan time' : '' }; })).concat([
    { t: '詳細', tt: 'gray', j: '※時間はすべて日本時間です。所要時間は1時間程度、オンラインで実施いたします。' },
    { t: '逃げ道', tt: 'green', j: 'いずれも難しい場合は、ご都合のよい候補をお知らせいただけますと幸いです。', e: 'an easy way out', s: 'on' }, { gap: 1 },
    { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ]) };
  S.push({
    level: 'pro', id: 'jec-scheduling', title: 'Case: Scheduling Across Time Zones', pillar: 'Case', file: 'scheduling.md',
    tag: 'Set up a meeting between a Tokyo client and a team in India: find the <b>overlap</b>, avoid Japanese <b>holidays</b>, and propose three clear slots.',
    code: tzCode.join('\n'),
    html: I(Z + 'bars', 16, 12, '<div class="' + P + 'hrs">' + [6, 9, 12, 15, 18, 21].map(function (h) {
        return '<span style="left:' + (tzX(h * 60) + 96) + 'px">' + h + ':00</span>';
      }).join('') + '</div>' +
        '<div class="' + P + 'bar"><span>Tokyo (JST)</span><i class="blue" style="left:' + (tzX(TZ_WORK[0]) + 96) + 'px;width:' + (tzX(TZ_WORK[1]) - tzX(TZ_WORK[0])) + 'px"></i></div>' +
        '<div class="' + P + 'bar"><span>Bengaluru (IST)</span><i class="amber" style="left:' + (tzX(TZ_IN_JST[0]) + 96) + 'px;width:' + (tzX(TZ_IN_JST[1]) - tzX(TZ_IN_JST[0])) + 'px"></i></div>' +
        '<div class="' + P + 'ov" id="' + Z + 'ov" style="left:' + (tzX(TZ_OV[0]) + 96) + 'px;width:' + (tzX(TZ_OV[1]) - tzX(TZ_OV[0])) + 'px"><b>overlap ' + hm(TZ_OV[0]) + '–' + hm(TZ_OV[1]) + '</b></div>' +
        TZ_SLOT.map(function (s, k) { return '<div class="' + P + 'sl" id="' + Z + 's' + k + '" style="left:' + (tzX(toMin(s[3])) + 96) + 'px;width:' + TZ_PX + 'px">' + '①②③'.charAt(k) + '</div>'; }).join(''),
        { w: 768, h: 150, cls: 'card gray hidden' }) +
      K.side(Z + 'side', 16, 176, 768, 206) +
      I(Z + 'cand', 16, 176, '<div class="hd">Three candidates · Japan time</div>' + TZ_TRY.map(function (s, k) { return '<div class="' + P + 'cd" id="' + Z + 'c' + k + '"></div>'; }).join(''), { w: 768, cls: 'card purple hidden' }) +
      K.mail(Z + 'mail', 16, 12, 768, 378) +
      K.chat(Z + 'chat', 16, 12, 768, 210) +
      I(Z + 'cal', 16, 236, '', { w: 768, cls: 'card amber hidden' }) +
      K.moral(Z + 'moral', 'Overlap first · no holidays · three slots with weekdays and the time zone'),
    steps: [
      { line: 0, say: 'You need one hour with a client in <b>Tokyo</b> and your developers in <b>Bengaluru</b>, India. First, find the time both sides are at work.', run: function (a) {
        tzBars(a, false, false);
        K.sideSet(a, Z + 'side', 'The case', K.li('Client: Takahashi-sama, Tokyo') + K.li('Your developers: Bengaluru, India') + K.li('Both work about 9:00–18:00 local time'), 'gray');
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'side');
      }, wait: 4000 },
      { line: tzAt('時差 ·'), say: 'Japan is <b>UTC+9</b> and India is <b>UTC+5:30</b>, with no daylight saving in either: 3.5 hours apart. 9:00 in Bengaluru is ' + hm(TZ_IN_JST[0]) + ' in Tokyo.', run: function (a) {
        tzBars(a, false, false);
        K.sideSet(a, Z + 'side', '時差 jisa · ' + TZ_DIFF / 60 + ' h', K.li('IST 09:00 = JST ' + hm(TZ_IN_JST[0])) + K.li('IST 18:00 = JST ' + hm(TZ_IN_JST[1])), 'blue');
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'side');
      }, wait: 4400 },
      { line: tzAt('重なり ·'), say: 'The <b>overlap</b> is ' + hm(TZ_OV[0]) + '–' + hm(TZ_OV[1]) + ' Japan time: ' + TZ_OVH + ' hours a day. Every slot must fit inside it.', run: function (a) {
        tzBars(a, true, false);
        K.sideSet(a, Z + 'side', '重なり · ' + TZ_OVH + ' h', K.li('Japan afternoon = India morning.') + K.li('Before 12:30 JST, India is not at work yet.', P + 'warn'), 'green');
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'side');
      }, wait: 4200 },
      { line: tzAt('祝日 ·'), say: 'Your first three dates include 2/23. That is <b>天皇誕生日</b>, the Emperor’s Birthday, a national holiday in Japan. Swap it for 2/24.', run: function (a) {
        tzBars(a, true, true); tzCand(a, 1);
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'cand');
      }, wait: 4400 },
      { line: tzAt('候補日 ·', '曜日 ·'), say: 'Now three good slots, each with its <b>weekday</b>, inside the overlap. India times are for your team; the client sees Japan time.', run: function (a) {
        tzBars(a, true, true); tzCand(a, 2);
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'cand');
      }, wait: 4200 },
      { line: tzAt('日本時間 ·', '所要時間 ·'), say: 'In the email, list the slots as <b>①②③</b>, say <b>日本時間</b> (Japan time), the length and the format.', run: function (a) {
        K.mailSet(a, Z + 'mail', TZ_MAIL);
        paint(a, TZ_ALL, Z + 'mail');
      }, wait: 4400 },
      { line: tzAt('逃げ道 ·'), say: 'End with an <b>easy way out</b>: if none fit, ask for their options. The client never has to say “none of these work”.', run: function (a) {
        K.mailSet(a, Z + 'mail', TZ_MAIL);
        paint(a, TZ_ALL, Z + 'mail');
        a.flash(Z + 'mail-b');
      }, wait: 4000 },
      { line: tzAt('確定 ·'), say: 'They pick ②. <b>Confirm</b> in writing with the date, weekday and time zone, send the invite, and tell your team in <b>their</b> time zone.', run: function (a) {
        K.chatSet(a, Z + 'chat', { ch: '#aozora-project', sub: 'Tokyo + Bengaluru', msgs: [
          { who: '高橋 (client)', av: '高', c: 'purple', tm: '11:20', h: '②の' + tzLabel(TZ_SLOT[1]) + 'でお願いいたします。' },
          { who: 'レオ', av: 'レ', c: 'blue', tm: '11:24', h: '承知いたしました。' + tzLabel(TZ_SLOT[1]) + '（日本時間）で確定いたします。招待をお送りしますね。', s: 'on' },
          { who: 'レオ', av: 'レ', c: 'blue', tm: '11:26', h: '<span class="' + P + 'at">@dev-team</span> Confirmed: Wed 24 Feb, ' + tzIst(TZ_SLOT[1][3]) + '–' + tzIst(hm(toMin(TZ_SLOT[1][3]) + 60)) + ' IST.' }
        ] });
        a.text(Z + 'cal', '<div class="hd">Confirm in both time zones</div>' + K.li('Client: ' + tzLabel(TZ_SLOT[1]) + ' 日本時間') + K.li('Team: ' + tzIst(TZ_SLOT[1][3]) + '–' + tzIst(hm(toMin(TZ_SLOT[1][3]) + 60)) + ' IST'));
        paint(a, TZ_ALL, Z + 'chat ' + Z + 'cal');
      }, wait: 4400 },
      { line: tzAt('年末年始 ·', '祝日 ·'), say: 'Keep a Japanese <b>holiday calendar</b> at hand: national holidays, and New Year, when many offices close for several days. Then: overlap, holidays, three clear slots.', run: function (a) {
        tzBars(a, true, true);
        a.text(Z + 'cal', '<div class="hd">Japan calendar checks</div>' + K.li('祝日: national holidays, e.g. 2/11 建国記念の日, 2/23 天皇誕生日') + K.li('年末年始 and the early-May holidays: many offices close. Check the client’s own calendar.', P + 'warn'));
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'cal ' + Z + 'moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 13. Case: fixing a machine-translated draft ======================= */
  var M = P + 'ai-';
  var aiCode = [
    '# Case: an AI draft for a client',
    '直訳 · literal translation of English habits',
    '敬語 · honorifics for your own side, or the wrong level',
    '型 · a missing frame: no opening, no closing',
    '事実 · names, dates and numbers must match the source',
    '',
    '# Review checklist',
    '宛名 · company, name, 様: no “Dear”',
    '自分側 · no honorific for your own side',
    '曜日 · the weekday matches the date',
    '数字 · amounts and units match the source',
    '',
    '# Rules',
    '責任 · you send it, you own it: read every line',
    '機密 · use only tools your company allows for client data'
  ];
  var aiAt = K.finder(aiCode, 'ai-draft');
  var AI_DUE = [2027, 2, 25];
  var AI_WD = K.wd(AI_DUE[0], AI_DUE[1], AI_DUE[2]);
  var AI_PRICE = 12000;
  if (AI_WD !== '木') throw new Error('ai-draft: date data');
  var AI_SRC = 'Tell Takahashi-san we will send the revised quote by Thu, Feb 25. Total: ¥12,000 per month. Our manager Yamada will join the call.';
  /* draft rows: issue key (or ''), draft, fixed, what changed */
  var AI_R = [
    ['宛名', 'Dear 高橋さん', 'あおぞらフーズ株式会社　高橋様', 'company + 様, no “Dear”'],
    ['型', '（no opening line）', 'いつもお世話になっております。クモワークスのマーティンです。', 'add the opening and your name'],
    ['直訳', '私はあなたに改訂版の見積もりについて知らせることを嬉しく思います。', '改訂版のお見積りについてご連絡いたします。', '“I am happy to inform you” → a plain purpose line'],
    ['曜日', '2月25日（水）までに送ります。', '2月25日（' + AI_WD + '）までにお送りいたします。', 'Feb 25, 2027 is a ' + AI_WD + ' (Thursday); humble お送りいたします'],
    ['数字', '合計は月額¥1,200です。', '合計金額は月額¥' + AI_PRICE.toLocaleString('en-US') + 'です。', 'the source says ¥12,000'],
    ['自分側', '弊社の山田部長様もいらっしゃいます。', '当日は、弊社部長の山田も同席いたします。', 'own side: no 様, humble 同席いたします'],
    ['型', 'ありがとう。', 'よろしくお願いいたします。', 'a business closing']
  ];
  var AI_N = AI_R.filter(function (r) { return r[0]; }).length;
  if (AI_N !== 7 || AI_R[4][2].indexOf('12,000') < 0) throw new Error('ai-draft: issue data');
  var AI_ALL = [M + 'mail', M + 'cnt', M + 'side', M + 'moral'];
  /* state per row: 0 draft, 1 flagged, 2 fixed */
  var aiMail = function (a, states) {
    var rows = AI_R.map(function (r, k) {
      var st = states[k] || 0;
      return { t: st ? r[0] : '', tt: st === 2 ? 'green' : 'red', j: st === 2 ? r[2] : r[1], e: st ? r[3] : '', s: st === 1 ? 'bad' : (st === 2 ? 'good' : '') };
    });
    K.mailSet(a, M + 'mail', { ttl: 'AI draft', to: 'takahashi@aozora-foods.example', sj: '見積もり', rows: rows });
    var fixed = states.filter(function (s) { return s === 2; }).length;
    a.text(M + 'cnt', '<b>' + fixed + '</b> / ' + AI_N + ' fixed');
  };
  var aiFix = function (fixIdx, flagIdx) {
    var st = AI_R.map(function () { return 0; });
    fixIdx.forEach(function (k) { st[k] = 2; }); (flagIdx || []).forEach(function (k) { st[k] = 1; });
    return st;
  };
  var aiStep = function (line, say, fix, flag, side) {
    return { line: line, say: say, run: function (a) {
      aiMail(a, aiFix(fix, flag));
      K.sideSet(a, M + 'side', side[0], side[1], side[2]);
      paint(a, AI_ALL, M + 'mail ' + M + 'cnt ' + M + 'side');
    }, wait: 4400 };
  };
  S.push({
    level: 'pro', id: 'jec-ai-draft', title: 'Case: Fixing a Machine-Translated Draft', pillar: 'Case', file: 'ai-draft.md',
    tag: 'An AI tool turned your English note into Japanese. It reads smoothly, but it has <b>' + AI_N + ' problems</b>. Review it like a pro before it reaches the client.',
    code: aiCode.join('\n'),
    html: K.mail(M + 'mail', 16, 12, 520, 378) +
      I(M + 'cnt', 552, 12, '', { w: 232, cls: P + 'cnt hidden' }) +
      K.side(M + 'side', 552, 64, 232, 326) +
      K.moral(M + 'moral', 'The tool drafts, you decide: check frame, keigo, dates and numbers'),
    steps: [
      { line: 0, say: 'You wrote a short English note and an AI tool translated it. At a glance it looks like Japanese. Read it against the <b>source</b>.', run: function (a) {
        aiMail(a, aiFix([]));
        K.sideSet(a, M + 'side', 'Your English note', '<div class="' + P + 'src">' + AI_SRC + '</div>' + K.li('The draft’s grammar looks fine. Does it sound like a Japanese business email?', P + 'warn'), 'blue');
        paint(a, AI_ALL, M + 'mail ' + M + 'cnt ' + M + 'side');
      }, wait: 4200 },
      aiStep(aiAt('宛名 ·'), '<b>宛名</b>: “Dear 高橋さん” is English email habit. Write the company and the name with <b>様</b>.', [0], [],
        ['宛名', K.li('✗ Dear 高橋さん', P + 'no') + K.li('✓ あおぞらフーズ株式会社　高橋様', P + 'yes')]),
      aiStep(aiAt('型 ·'), '<b>型</b> (the frame): the draft has no opening and ends with ありがとう. Add the opening and your name, and close with よろしくお願いいたします.', [0, 1, 6], [],
        ['型', K.li('+ いつもお世話になっております。') + K.li('ありがとう → よろしくお願いいたします')]),
      aiStep(aiAt('直訳 ·'), '<b>直訳</b>: “I am happy to inform you” became 知らせることを嬉しく思います. Natural Japanese just states the purpose.', [0, 1, 6, 2], [],
        ['直訳 chokuyaku', K.li('English politeness ≠ Japanese politeness.') + K.li('Purpose line: 〜についてご連絡いたします')]),
      aiStep(aiAt('自分側 ·', '敬語 ·'), 'The draft gives your own manager <b>様</b> and いらっしゃる. To a client, your side is humble: 部長の山田も同席いたします.', [0, 1, 6, 2, 5], [],
        ['自分側 jibungawa', K.li('✗ 弊社の山田部長様もいらっしゃいます', P + 'no') + K.li('✓ 弊社部長の山田も同席いたします', P + 'yes')]),
      aiStep(aiAt('曜日 ·'), 'Check the <b>weekday</b>: February 25, 2027 is a Thursday (木), not 水. A wrong weekday makes the reader doubt the date itself.', [0, 1, 6, 2, 5], [3],
        ['曜日 · ' + AI_DUE[1] + '/' + AI_DUE[2], K.li('Calendar: 2027-02-25 = ' + AI_WD) + K.li('Fix the weekday, not the date: the source says Thursday.')]),
      aiStep(aiAt('数字 ·', '事実 ·'), 'And a <b>number</b>: the draft says ¥1,200, but the source says ¥12,000. A wrong price in writing can become a real problem.', [0, 1, 6, 2, 5, 3], [4],
        ['数字', K.li('✗ ¥1,200', P + 'no') + K.li('✓ ¥12,000 (source)', P + 'yes') + K.li('Check every number against the source, one by one.', P + 'warn')]),
      aiStep(aiAt('宛名 ·', '曜日 ·', '数字 ·'), 'All <b>' + AI_N + '</b> issues fixed. A clear subject would help too, such as 【ご連絡】改訂版お見積りの送付予定（2/25）.', [0, 1, 2, 3, 4, 5, 6], [],
        ['Checklist', K.li('✓ 宛名 · ✓ 型 · ✓ 直訳', P + 'yes') + K.li('✓ 自分側 · ✓ 曜日 · ✓ 数字', P + 'yes')]),
      { line: aiAt('責任 ·', '機密 ·'), say: 'Two rules: <b>you</b> own what you send, so read every line; and put client data only into tools your company allows.', run: function (a) {
        aiMail(a, aiFix([0, 1, 2, 3, 4, 5, 6]));
        K.sideSet(a, M + 'side', 'Rules', K.li('責任: your name is on it.') + K.li('機密: check your company’s AI policy before pasting client data.', P + 'warn'), 'purple');
        paint(a, AI_ALL, M + 'mail ' + M + 'cnt ' + M + 'side ' + M + 'moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-incident': {
      facts: [
        ['第一報 daiippō', 'the first report: sent fast, even before the cause is known'],
        ['続報 zokuhō', 'a follow-up report, sent at the time you promised'],
        ['復旧 fukkyū', 'recovery: the service works normally again'],
        ['暫定対応・恒久対応', 'a temporary fix and the permanent fix'],
        ['障害報告書 shōgai hōkokusho', 'the full written incident report: timeline, impact, cause, fix and prevention']
      ],
      pitfalls: [
        'Waiting until the cause is known before telling the client.',
        'Promising an update time and missing it.',
        'Several chat channels for one incident, so nobody has the full story.',
        'Announcing recovery before checking with a real test.'
      ],
      uses: [
        'Outages of client systems you build or run.',
        'Delays in shipping, payment or data processing.',
        'Internal status updates to managers during an incident.'
      ],
      interview: [
        { q: 'What must a first incident report contain?', a: 'What happened and since when, who is affected, what you are doing, and when the next update will come. The cause can be “under investigation”.' },
        { q: 'Why post times in 【】 in the incident thread?', a: 'It builds a timeline as you go, so people joining late can catch up, and the final report can be written from the thread.' }
      ]
    },
    'jec-scheduling': {
      facts: [
        ['JST 日本標準時', 'Japan Standard Time, UTC+9, no daylight saving'],
        ['IST', 'India Standard Time, UTC+5:30, no daylight saving; 3.5 hours behind Japan'],
        ['日程調整 nittei chōsei', 'arranging a schedule; often used in the subject as 【日程調整】'],
        ['候補日 kōhobi', 'candidate dates'],
        ['国民の祝日', 'Japanese national holidays, set by law; check the Cabinet Office calendar for exact dates each year']
      ],
      pitfalls: [
        'Times with no time zone, so one side shows up 3.5 hours early or late.',
        'A slot on a Japanese holiday, or in the New Year or early-May holiday period.',
        'Only one option, so the client has to refuse it.',
        'Forgetting countries with daylight saving: their offset to Japan changes during the year.'
      ],
      uses: [
        'Meetings with offshore or overseas teams.',
        'Client meetings during holiday seasons.',
        'Webinars and release windows with people in several countries.'
      ],
      interview: [
        { q: 'Japan and India both work 9:00–18:00 local time. When can they meet?', a: 'India is 3.5 hours behind, so 9:00 in India is 12:30 in Japan. The overlap is 12:30–18:00 Japan time, 5.5 hours.' },
        { q: 'Why give three candidate slots?', a: 'The client can choose without having to say no, and the thread ends faster.' }
      ]
    },
    'jec-ai-draft': {
      facts: [
        ['機械翻訳 kikai hon’yaku', 'machine translation'],
        ['直訳 chokuyaku', 'literal translation, which often keeps English habits'],
        ['自分側・相手側', 'your side and the other side: humble forms for yours, honorifics for theirs'],
        ['ポストエディット post-editing', 'reviewing and correcting machine output by a person'],
        ['社内ルール', 'company rules on which AI tools may be used with client data']
      ],
      pitfalls: [
        'Trusting the draft because the grammar is correct.',
        'Missing a wrong weekday or a number that changed in translation.',
        'Honorifics for your own manager when writing to a client.',
        'Pasting confidential client data into an unapproved tool.'
      ],
      uses: [
        'Drafting client emails faster when Japanese is your second language.',
        'Translating English updates for Japanese stakeholders.',
        'A personal checklist before sending anything important.'
      ],
      interview: [
        { q: 'What do you check first in a machine-translated business email?', a: 'The frame (addressee, opening, closing), keigo for each side, and every fact against the source: names, dates with weekdays, and numbers.' },
        { q: 'Why is “Dear 高橋さん” a problem?', a: 'Japanese business emails do not start with “Dear”, and さん is too casual in an external addressee line. Use the company name and 高橋様.' }
      ]
    }
  });
})();
