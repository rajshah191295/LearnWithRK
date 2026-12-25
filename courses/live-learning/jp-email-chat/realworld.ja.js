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
    '# ケース：顧客の注文サイトが停止',
    '第一報 · わかっていることが少なくても、すばやく第一報',
    '続報 · 約束した時刻に続報',
    '復旧報告 · 復旧：時刻、影響、次の対応',
    '報告書 · あとで再発防止策を含む正式な報告書',
    '',
    '# 第一報',
    '件名 · 【障害】【第一報】 ＋ サービス名',
    '事象 · ユーザーに何が見えているか、いつから',
    '影響 · 誰に影響があるか',
    '次回 · 次の報告はいつか',
    '',
    '# 障害対応中のチームチャット',
    '状況 · ひとつのスレッドに短い投稿、それぞれに時刻',
    '',
    '# 用語',
    '障害 · インシデント、システムの停止',
    '復旧 · 正常に戻ること',
    '暫定対応 · 一時的な対応 · 恒久対応 · 根本的な対応'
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
  var U = { bot: { who: '監視ツール', av: '!', c: 'red' }, leo: { who: 'レオ', av: 'レ', c: 'blue' }, ken: { who: '田中', av: '田', c: 'green' } };
  var IN_POSTS = [
    [U.bot, '09:15', '<code>shop-api</code> エラー率 42% · 注文確定画面でエラー', 1],
    [U.leo, '09:18', '【09:18】対応開始します。原因調査中。お客様への第一報は私が送ります。', 2],
    [U.ken, '09:26', '【09:26】決済サービスへの接続でタイムアウトが発生しています。', 2],
    [U.ken, '09:52', '【09:52】暫定対応として、予備の接続先に切り替えます。', 3],
    [U.ken, '10:41', '【10:41】切り替え完了。注文が正常に完了することを確認しました。', 4]
  ];
  var inChat = function (a, upto, on) {
    K.chatSet(a, X + 'chat', { ch: '#inc-aozora-shop', sub: '障害対応スレッド', msgs: IN_POSTS.filter(function (p) { return p[3] <= upto; }).slice(-4).map(function (p, k, arr) {
      return { who: p[0].who, av: p[0].av, c: p[0].c, tm: p[1], h: p[2], s: on && k === arr.length - 1 ? 'on' : '' };
    }) });
  };
  var mailHead = { ttl: '新規メッセージ', to: 'aozora-shop@aozora-foods.example' };
  var IN_M1 = [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　EC事業部　各位' },
    { t: '挨拶', tt: 'green', j: 'お世話になっております。クモワークスのマーティンです。' },
    { t: '概要', tt: 'red', j: 'オンラインショップで障害が発生しておりますので、第一報としてご報告いたします。' },
    { t: '事象', tt: 'amber', j: '発生：本日09:12頃から　注文確定画面でエラーが表示される', e: 'ユーザーに何が見えているか、いつから' },
    { t: '影響', tt: 'amber', j: '影響：一部のお客様がご注文を完了できない状態です', e: '誰に影響があるか' },
    { t: '対応', tt: 'blue', j: '対応：原因を調査中です', e: '対応状況' },
    { t: '次回', tt: 'purple', j: '次回のご報告：10:00までに状況をお知らせいたします。', e: '次回の報告時刻' },
    { t: '結び', tt: 'green', j: 'ご迷惑をおかけし、誠に申し訳ございません。' }
  ];
  var IN_M3 = [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　EC事業部　各位' },
    { t: '概要', tt: 'green', j: '本日発生した障害は、10:41に復旧いたしました。' },
    { t: '時間', tt: 'amber', j: '障害時間：09:12〜10:41（約' + IN_DOWN + '分間）', e: '発生 → 復旧、分単位で', s: 'on' },
    { t: '影響', tt: 'amber', j: '影響：注文' + IN_FAILED + '件が完了できませんでした', e: '影響を数字で', s: 'on' },
    { t: '原因', tt: 'gray', j: '原因：決済サービスへの接続のタイムアウト（調査継続中）' },
    { t: '対応', tt: 'blue', j: '暫定対応：予備の接続先へ切り替え済み' },
    { t: '次回', tt: 'purple', j: '詳細な報告書は、2月26日（金）までにご提出いたします。', e: '正式な報告書を日付付きで', s: 'on' },
    { t: '結び', tt: 'green', j: 'ご迷惑をおかけしましたこと、深くお詫び申し上げます。' }
  ];
  if (K.wd(2027, 2, 26) !== '金') throw new Error('incident: report date');
  var IN_WORDS = [['障害', 'shōgai', '障害、システムの停止'], ['復旧', 'fukkyū', '復旧'], ['暫定対応', 'zantei taiō', '一時的な対応'], ['恒久対応', 'kōkyū taiō', '根本的な対応'], ['第一報', 'daiippō', 'first report'], ['続報', 'zokuhō', '続報']];
  S.push({
    level: 'pro', id: 'jec-incident', title: 'ケース：障害を報告する', pillar: 'ケース', file: 'incident.md',
    tag: '顧客のショップが停止しました。チームのスレッドに短い状況報告を投稿し、顧客にはすばやく<b>第一報</b>を、その後は時間どおりに続報を送ります。',
    code: inCode.join('\n'),
    html: I(X + 'tl', 16, 10, '<div class="' + P + 'tlb"><i id="' + X + 'bar"></i></div>' + IN_EV.map(function (e, k) {
        var dx = k === 0 ? 66 : (k === 1 ? 6 : 36);   /* 09:12 and 09:15 are close: push their labels apart */
        return '<div class="' + P + 'ev hidden" id="' + X + 'e' + k + '" style="left:' + (inX(e[0]) - dx - 4) + 'px;--dx:' + dx + 'px"><b>' + e[0] + '</b><span>' + e[1] + '</span></div>';
      }).join(''), { w: 768, h: 62, cls: P + 'tl hidden' }) +
      K.chat(X + 'chat', 16, 82, 470, 306) + K.side(X + 'side', 502, 82, 282, 306) +
      K.mail(X + 'mail', 16, 74, 768, 316) +
      I(X + 'words', 16, 82, '<div class="hd">障害対応の用語</div><div class="' + P + 'wds">' + IN_WORDS.map(function (w) {
        return '<div class="' + P + 'wd"><b>' + w[0] + '</b><span class="' + P + 'ro">' + w[1] + '</span><small>' + w[2] + '</small></div>';
      }).join('') + '</div>', { w: 768, cls: 'card gray hidden' }) +
      K.moral(X + 'moral', 'すばやい第一報 · 時間どおりの続報 · 復旧報告には数字を'),
    steps: [
      { line: 0, say: 'あなたは顧客のオンラインショップを運用しています。<b>09:15</b>、監視ツールがアラートを投稿しました。注文が失敗しています。ここから時間との勝負です。', run: function (a) {
        inTl(a, 1); inChat(a, 1, true);
        K.sideSet(a, X + 'side', 'ケース', K.li('顧客：あおぞらフーズ（オンラインショップ）') + K.li('あなた：運用担当のクモワークス') + K.li('09:12ごろ発生', P + 'warn'), 'red');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4000 },
      { line: inAt('状況 ·'), say: 'チームの<b>スレッド</b>では、各投稿の頭に【】で時刻を書き、事実をひとつだけ伝えます。途中から加わった人も、上から順に経緯を追えます。', run: function (a) {
        inTl(a, 1); inChat(a, 2, true);
        K.sideSet(a, X + 'side', '状況報告の投稿', K.li('【時刻】 ＋ 事実ひとつ') + K.li('チャンネルを分けず、スレッドはひとつ') + K.li('顧客への連絡担当を明確に'), 'blue');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4200 },
      { line: inAt('第一報 ·'), say: '<b>第一報</b>はすばやく送ります。ここでは発生から ' + IN_FIRST + ' 分後、原因はまだ不明です。顧客にとっては「調査中」よりも、連絡がないことのほうが不安です。', run: function (a) {
        inTl(a, 2); inChat(a, 2, false);
        K.sideSet(a, X + 'side', '第一報 · ' + IN_FIRST + ' 分', K.li('完全さより速さ。') + K.li('「原因を調査中です」は正直な最初の一文。', P + 'yes'), 'amber');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4400 },
      { line: inAt('件名 ·', '事象 ·'), say: '件名は<b>【障害】【第一報】</b>で始めます。本文では、ユーザーに何が見えているか、<b>いつから</b>かを、ラベル付きの短い行で書きます。', run: function (a) {
        inTl(a, 2);
        K.mailSet(a, X + 'mail', { ttl: mailHead.ttl, to: mailHead.to, sj: '【障害】【第一報】オンラインショップの注文エラーについて', rows: IN_M1.map(function (r) { var c = {}; for (var k in r) c[k] = r[k]; if (c.t === '事象') c.s = 'on'; return c; }) });
        paint(a, IN_ALL, X + 'tl ' + X + 'mail');
      }, wait: 4400 },
      { line: inAt('影響 ·', '次回 ·'), say: '次に<b>影響</b>、対応の状況、そして最も大切な行：<b>次の報告はいつか</b>（10:00）。これで顧客は計画を立てられます。', run: function (a) {
        inTl(a, 2);
        K.mailSet(a, X + 'mail', { ttl: mailHead.ttl, to: mailHead.to, sj: '【障害】【第一報】オンラインショップの注文エラーについて', rows: IN_M1.map(function (r) { var c = {}; for (var k in r) c[k] = r[k]; if (/^(影響|対応|次回)$/.test(c.t || '')) c.s = 'on'; return c; }) });
        paint(a, IN_ALL, X + 'tl ' + X + 'mail');
      }, wait: 4400 },
      { line: inAt('続報 ·', '暫定対応 ·'), say: '約束どおり10:00に<b>続報</b>。原因は決済サービスへの接続のタイムアウトで、<b>暫定対応</b>を進めています。', run: function (a) {
        inTl(a, 3); inChat(a, 3, true);
        K.sideSet(a, X + 'side', '続報 · 10:00', K.li(jp('【障害】【続報】', '', '同じスレッド、新しいタグ')) + K.li('原因判明 · 暫定対応を開始 · 次回の報告は11:00'), 'purple');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4400 },
      { line: inAt('復旧 ·'), say: '10:41、切り替えが成功し<b>復旧</b>しました。障害時間は ' + IN_DOWN + ' 分、09:12から10:41まででした。', run: function (a) {
        inTl(a, 4); inChat(a, 4, true);
        K.sideSet(a, X + 'side', '復旧 · ' + IN_DOWN + ' 分', K.li('09:12 → 10:41 = <b>' + IN_DOWN + '</b> 分') + K.li('発表する前に、実際のテスト注文で確認しましょう。', P + 'warn'), 'green');
        paint(a, IN_ALL, X + 'tl ' + X + 'chat ' + X + 'side');
      }, wait: 4200 },
      { line: inAt('復旧報告 ·', '報告書 ·'), say: '<b>復旧報告</b>には、正確な時刻、数字での影響（注文' + IN_FAILED + ' 件）、現時点での原因、そして正式な<b>報告書</b>の提出日を書きます。', run: function (a) {
        inTl(a, 5);
        K.mailSet(a, X + 'mail', { ttl: mailHead.ttl, to: mailHead.to, sj: '【障害】【復旧】オンラインショップの注文エラーについて', rows: IN_M3 });
        paint(a, IN_ALL, X + 'tl ' + X + 'mail');
      }, wait: 4600 },
      { line: inAt('障害 ·', '復旧 ·', '暫定対応 ·'), say: '障害対応の用語を覚えましょう：障害、復旧、暫定対応、恒久対応。そして、<b>すばやい第一報</b>、<b>時間どおり</b>の続報、最後に<b>数字</b>。', run: function (a) {
        inTl(a, 5);
        paint(a, IN_ALL, X + 'tl ' + X + 'words ' + X + 'moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 12. Case: scheduling across time zones ======================= */
  var Z = P + 'tz-';
  var tzCode = [
    '# ケース：東京の顧客、ベンガルールのチーム',
    '時差 · 日本 UTC+9 · インド UTC+5:30 · 3.5時間の差',
    '重なり · 両方が働いている時間を探す',
    '',
    '# 提案のメール',
    '候補日 · 3つの枠を番号付きリストで',
    '曜日 · すべての日付に曜日を',
    '日本時間 · 顧客にはタイムゾーンを明記',
    '所要時間 · 長さ：1時間程度',
    '逃げ道 · どれも合わなければ、相手の候補を聞く',
    '',
    '# 相手が選んだら',
    '確定 · 枠を確定し、招待を送る',
    '',
    '# 日本のカレンダー',
    '祝日 · 日本の祝日を確認',
    '年末年始 · 年末年始は数日休む会社が多い'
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
      a.text(Z + 'c' + k, '<b>' + '①②③'.charAt(k) + ' ' + tzLabel(use) + '</b><small>インド： ' + tzIst(use[3]) + '–' + tzIst(hm(toMin(use[3]) + 60)) + (phase === 1 && hol ? ' · ' + hol : '') + '</small>');
      if (phase >= 1) a.add(Z + 'c' + k, hol && phase === 1 ? P + 'bad' : P + 'good');
    });
  };
  var TZ_MAIL = { ttl: '新規メッセージ', to: 'takahashi@aozora-foods.example', sj: '【日程調整】次期リリースのお打ち合わせ', rows: [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 },
    { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' },
    { t: '本文', tt: 'amber', j: '次期リリースのお打ち合わせについて、下記の候補からご都合のよい日時をお知らせください。' }, { gap: 1 }
  ].concat(TZ_SLOT.map(function (s, k) { return { t: '候補', tt: 'purple', j: '①②③'.charAt(k) + ' ' + tzLabel(s), s: 'on', e: k === 0 ? '時間はすべて日本時間' : '' }; })).concat([
    { t: '詳細', tt: 'gray', j: '※時間はすべて日本時間です。所要時間は1時間程度、オンラインで実施いたします。' },
    { t: '逃げ道', tt: 'green', j: 'いずれも難しい場合は、ご都合のよい候補をお知らせいただけますと幸いです。', e: '逃げ道', s: 'on' }, { gap: 1 },
    { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ]) };
  S.push({
    level: 'pro', id: 'jec-scheduling', title: 'ケース：タイムゾーンをまたぐ日程調整', pillar: 'ケース', file: 'scheduling.md',
    tag: '東京の顧客とインドのチームの会議を設定します。<b>重なる時間</b>を見つけ、日本の<b>祝日</b>を避け、わかりやすい3つの枠を提案しましょう。',
    code: tzCode.join('\n'),
    html: I(Z + 'bars', 16, 12, '<div class="' + P + 'hrs">' + [6, 9, 12, 15, 18, 21].map(function (h) {
        return '<span style="left:' + (tzX(h * 60) + 96) + 'px">' + h + ':00</span>';
      }).join('') + '</div>' +
        '<div class="' + P + 'bar"><span>東京（JST）</span><i class="blue" style="left:' + (tzX(TZ_WORK[0]) + 96) + 'px;width:' + (tzX(TZ_WORK[1]) - tzX(TZ_WORK[0])) + 'px"></i></div>' +
        '<div class="' + P + 'bar"><span>ベンガルール（IST）</span><i class="amber" style="left:' + (tzX(TZ_IN_JST[0]) + 96) + 'px;width:' + (tzX(TZ_IN_JST[1]) - tzX(TZ_IN_JST[0])) + 'px"></i></div>' +
        '<div class="' + P + 'ov" id="' + Z + 'ov" style="left:' + (tzX(TZ_OV[0]) + 96) + 'px;width:' + (tzX(TZ_OV[1]) - tzX(TZ_OV[0])) + 'px"><b>重なり ' + hm(TZ_OV[0]) + '–' + hm(TZ_OV[1]) + '</b></div>' +
        TZ_SLOT.map(function (s, k) { return '<div class="' + P + 'sl" id="' + Z + 's' + k + '" style="left:' + (tzX(toMin(s[3])) + 96) + 'px;width:' + TZ_PX + 'px">' + '①②③'.charAt(k) + '</div>'; }).join(''),
        { w: 768, h: 150, cls: 'card gray hidden' }) +
      K.side(Z + 'side', 16, 176, 768, 206) +
      I(Z + 'cand', 16, 176, '<div class="hd">3つの候補 · 日本時間</div>' + TZ_TRY.map(function (s, k) { return '<div class="' + P + 'cd" id="' + Z + 'c' + k + '"></div>'; }).join(''), { w: 768, cls: 'card purple hidden' }) +
      K.mail(Z + 'mail', 16, 12, 768, 378) +
      K.chat(Z + 'chat', 16, 12, 768, 210) +
      I(Z + 'cal', 16, 236, '', { w: 768, cls: 'card amber hidden' }) +
      K.moral(Z + 'moral', 'まず重なる時間 · 祝日を避ける · 曜日とタイムゾーン付きで3つの枠'),
    steps: [
      { line: 0, say: '<b>東京</b>の顧客と、インドの<b>ベンガルール</b>にいる開発者とで1時間の会議が必要です。まず、両方が働いている時間を探します。', run: function (a) {
        tzBars(a, false, false);
        K.sideSet(a, Z + 'side', 'ケース', K.li('顧客：高橋様（東京）') + K.li('開発者：インドのベンガルール') + K.li('どちらも現地時間のおよそ9:00〜18:00に勤務'), 'gray');
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'side');
      }, wait: 4000 },
      { line: tzAt('時差 ·'), say: '日本は<b>UTC+9</b>、インドは<b>UTC+5:30</b>で、どちらも夏時間はありません。差は3.5時間。ベンガルールの9:00は、東京では ' + hm(TZ_IN_JST[0]) + ' です。', run: function (a) {
        tzBars(a, false, false);
        K.sideSet(a, Z + 'side', '時差 jisa · ' + TZ_DIFF / 60 + ' 時間', K.li('IST 09:00 = JST ' + hm(TZ_IN_JST[0])) + K.li('IST 18:00 = JST ' + hm(TZ_IN_JST[1])), 'blue');
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'side');
      }, wait: 4400 },
      { line: tzAt('重なり ·'), say: '<b>重なる時間</b>は ' + hm(TZ_OV[0]) + '–' + hm(TZ_OV[1]) + ' （日本時間）、1日 ' + TZ_OVH + ' 時間です。すべての枠をこの中に収めます。', run: function (a) {
        tzBars(a, true, false);
        K.sideSet(a, Z + 'side', '重なり · ' + TZ_OVH + ' 時間', K.li('日本の午後 ＝ インドの午前。') + K.li('日本時間12:30より前は、インドはまだ始業前。', P + 'warn'), 'green');
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'side');
      }, wait: 4200 },
      { line: tzAt('祝日 ·'), say: '最初に考えた3つの日付に2/23が入っています。これは<b>天皇誕生日</b>で、日本の祝日です。2/24に差し替えましょう。', run: function (a) {
        tzBars(a, true, true); tzCand(a, 1);
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'cand');
      }, wait: 4400 },
      { line: tzAt('候補日 ·', '曜日 ·'), say: '重なる時間の中で、<b>曜日</b>付きのよい枠が3つそろいました。インドの時間はチーム用で、顧客には日本時間を見せます。', run: function (a) {
        tzBars(a, true, true); tzCand(a, 2);
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'cand');
      }, wait: 4200 },
      { line: tzAt('日本時間 ·', '所要時間 ·'), say: 'メールでは枠を<b>①②③</b>で並べ、<b>日本時間</b>であること、所要時間、形式を書きます。', run: function (a) {
        K.mailSet(a, Z + 'mail', TZ_MAIL);
        paint(a, TZ_ALL, Z + 'mail');
      }, wait: 4400 },
      { line: tzAt('逃げ道 ·'), say: '最後に<b>逃げ道</b>を用意します。どれも合わなければ、相手の都合を尋ねます。顧客は「どれも無理です」と言わずに済みます。', run: function (a) {
        K.mailSet(a, Z + 'mail', TZ_MAIL);
        paint(a, TZ_ALL, Z + 'mail');
        a.flash(Z + 'mail-b');
      }, wait: 4000 },
      { line: tzAt('確定 ·'), say: '相手は②を選びました。日付、曜日、タイムゾーンを添えて書面で<b>確定</b>し、招待を送り、チームには<b>チームの</b>タイムゾーンで伝えます。', run: function (a) {
        K.chatSet(a, Z + 'chat', { ch: '#aozora-project', sub: '東京 ＋ ベンガルール', msgs: [
          { who: '高橋（顧客）', av: '高', c: 'purple', tm: '11:20', h: '②の' + tzLabel(TZ_SLOT[1]) + 'でお願いいたします。' },
          { who: 'レオ', av: 'レ', c: 'blue', tm: '11:24', h: '承知いたしました。' + tzLabel(TZ_SLOT[1]) + '（日本時間）で確定いたします。招待をお送りしますね。', s: 'on' },
          { who: 'レオ', av: 'レ', c: 'blue', tm: '11:26', h: '<span class="' + P + 'at">@dev-team</span> Confirmed: Wed 24 Feb, ' + tzIst(TZ_SLOT[1][3]) + '–' + tzIst(hm(toMin(TZ_SLOT[1][3]) + 60)) + ' IST.' }
        ] });
        a.text(Z + 'cal', '<div class="hd">両方のタイムゾーンで確定</div>' + K.li('顧客： ' + tzLabel(TZ_SLOT[1]) + ' 日本時間') + K.li('チーム： ' + tzIst(TZ_SLOT[1][3]) + '–' + tzIst(hm(toMin(TZ_SLOT[1][3]) + 60)) + ' IST'));
        paint(a, TZ_ALL, Z + 'chat ' + Z + 'cal');
      }, wait: 4400 },
      { line: tzAt('年末年始 ·', '祝日 ·'), say: '日本の<b>祝日カレンダー</b>を手元に置きましょう。祝日、そして多くの会社が数日休む年末年始。まとめ：重なる時間、祝日、わかりやすい3つの枠。', run: function (a) {
        tzBars(a, true, true);
        a.text(Z + 'cal', '<div class="hd">日本のカレンダーの確認</div>' + K.li('祝日：たとえば2/11 建国記念の日、2/23 天皇誕生日') + K.li('年末年始や5月初めの連休：休む会社が多い。顧客の会社カレンダーを確認。', P + 'warn'));
        paint(a, TZ_ALL, Z + 'bars ' + Z + 'cal ' + Z + 'moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 13. Case: fixing a machine-translated draft ======================= */
  var M = P + 'ai-';
  var aiCode = [
    '# ケース：顧客あてのAIの下書き',
    '直訳 · 英語の習慣をそのまま訳す',
    '敬語 · 自分側への敬語、またはレベルの誤り',
    '型 · 型が欠けている：書き出しも結びもない',
    '事実 · 名前、日付、数字は元の文と一致させる',
    '',
    '# 見直しチェックリスト',
    '宛名 · 会社、名前、様：「Dear」は付けない',
    '自分側 · 自分側には敬称を付けない',
    '曜日 · 曜日が日付と合っている',
    '数字 · 金額と単位が元の文と一致',
    '',
    '# ルール',
    '責任 · 送るのはあなた、責任もあなた：全行を読む',
    '機密 · 顧客データには会社が認めたツールだけ'
  ];
  var aiAt = K.finder(aiCode, 'ai-draft');
  var AI_DUE = [2027, 2, 25];
  var AI_WD = K.wd(AI_DUE[0], AI_DUE[1], AI_DUE[2]);
  var AI_PRICE = 12000;
  if (AI_WD !== '木') throw new Error('ai-draft: date data');
  var AI_SRC = 'Tell Takahashi-san we will send the revised quote by Thu, Feb 25. Total: ¥12,000 per month. Our manager Yamada will join the call.';
  /* draft rows: issue key (or ''), draft, fixed, what changed */
  var AI_R = [
    ['宛名', 'Dear 高橋さん', 'あおぞらフーズ株式会社　高橋様', '会社 ＋ 様、「Dear」は付けない'],
    ['型', '（書き出しなし）', 'いつもお世話になっております。クモワークスのマーティンです。', '書き出しと名乗りを加える'],
    ['直訳', '私はあなたに改訂版の見積もりについて知らせることを嬉しく思います。', '改訂版のお見積りについてご連絡いたします。', '「I am happy to inform you」→ 用件をそのまま1行で'],
    ['曜日', '2月25日（水）までに送ります。', '2月25日（' + AI_WD + '）までにお送りいたします。', '2027年2月25日は ' + AI_WD + ' 曜日。謙譲語のお送りいたします'],
    ['数字', '合計は月額¥1,200です。', '合計金額は月額¥' + AI_PRICE.toLocaleString('en-US') + 'です。', '元の文では¥12,000'],
    ['自分側', '弊社の山田部長様もいらっしゃいます。', '当日は、弊社部長の山田も同席いたします。', '自分側：様を付けず、謙譲語の同席いたします'],
    ['型', 'ありがとう。', 'よろしくお願いいたします。', 'ビジネスの結び']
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
    K.mailSet(a, M + 'mail', { ttl: 'AIの下書き', to: 'takahashi@aozora-foods.example', sj: '見積もり', rows: rows });
    var fixed = states.filter(function (s) { return s === 2; }).length;
    a.text(M + 'cnt', '<b>' + fixed + '</b> / ' + AI_N + ' 件修正');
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
    level: 'pro', id: 'jec-ai-draft', title: 'ケース：機械翻訳の下書きを直す', pillar: 'ケース', file: 'ai-draft.md',
    tag: 'AIツールが英語のメモを日本語にしました。すらすら読めますが、<b>' + AI_N + ' つの問題</b>があります。顧客に届く前に、プロとして見直しましょう。',
    code: aiCode.join('\n'),
    html: K.mail(M + 'mail', 16, 12, 520, 378) +
      I(M + 'cnt', 552, 12, '', { w: 232, cls: P + 'cnt hidden' }) +
      K.side(M + 'side', 552, 64, 232, 326) +
      K.moral(M + 'moral', '下書きはツール、判断はあなた：型、敬語、日付、数字を確認'),
    steps: [
      { line: 0, say: '短い英語のメモを書き、AIツールで翻訳しました。一見、日本語らしく見えます。<b>元の文</b>と照らし合わせて読みましょう。', run: function (a) {
        aiMail(a, aiFix([]));
        K.sideSet(a, M + 'side', 'あなたの英語のメモ', '<div class="' + P + 'src">' + AI_SRC + '</div>' + K.li('下書きの文法は問題なさそうです。でも、日本語のビジネスメールらしく聞こえるでしょうか？', P + 'warn'), 'blue');
        paint(a, AI_ALL, M + 'mail ' + M + 'cnt ' + M + 'side');
      }, wait: 4200 },
      aiStep(aiAt('宛名 ·'), '<b>宛名</b>：「Dear 高橋さん」は英文メールの習慣です。会社名と、名前に<b>様</b>を付けて書きます。', [0], [],
        ['宛名', K.li('✗ Dear 高橋さん', P + 'no') + K.li('✓ あおぞらフーズ株式会社　高橋様', P + 'yes')]),
      aiStep(aiAt('型 ·'), '<b>型</b>：下書きには書き出しがなく、ありがとうで終わっています。書き出しと名乗りを加え、よろしくお願いいたしますで結びます。', [0, 1, 6], [],
        ['型', K.li('+ いつもお世話になっております。') + K.li('ありがとう → よろしくお願いいたします')]),
      aiStep(aiAt('直訳 ·'), '<b>直訳</b>：「I am happy to inform you」が知らせることを嬉しく思いますになっています。自然な日本語なら、用件をそのまま書きます。', [0, 1, 6, 2], [],
        ['直訳 chokuyaku', K.li('英語の丁寧さ ≠ 日本語の丁寧さ。') + K.li('用件の1行：〜についてご連絡いたします')]),
      aiStep(aiAt('自分側 ·', '敬語 ·'), '下書きでは自社の部長に<b>様</b>といらっしゃるを使っています。顧客に対しては自分側をへりくだり、部長の山田も同席いたしますとします。', [0, 1, 6, 2, 5], [],
        ['自分側 jibungawa', K.li('✗ 弊社の山田部長様もいらっしゃいます', P + 'no') + K.li('✓ 弊社部長の山田も同席いたします', P + 'yes')]),
      aiStep(aiAt('曜日 ·'), '<b>曜日</b>を確認します。2027年2月25日は木曜日（木）で、水ではありません。曜日が違うと、読み手は日付そのものを疑います。', [0, 1, 6, 2, 5], [3],
        ['曜日 · ' + AI_DUE[1] + '/' + AI_DUE[2], K.li('カレンダー：2027-02-25 ＝ ' + AI_WD) + K.li('日付ではなく曜日を直す：元の文には木曜日とある。')]),
      aiStep(aiAt('数字 ·', '事実 ·'), 'そして<b>数字</b>：下書きは¥1,200ですが、元の文では¥12,000です。書面での価格の誤りは、実際の問題に発展しかねません。', [0, 1, 6, 2, 5, 3], [4],
        ['数字', K.li('✗ ¥1,200', P + 'no') + K.li('✓ ¥12,000（元の文）', P + 'yes') + K.li('数字はひとつずつ、すべて元の文と照らし合わせる。', P + 'warn')]),
      aiStep(aiAt('宛名 ·', '曜日 ·', '数字 ·'), '<b>' + AI_N + '</b>件の問題をすべて修正しました。【ご連絡】改訂版お見積りの送付予定（2/25）のような、わかりやすい件名もあるとよいでしょう。', [0, 1, 2, 3, 4, 5, 6], [],
        ['チェックリスト', K.li('✓ 宛名 · ✓ 型 · ✓ 直訳', P + 'yes') + K.li('✓ 自分側 · ✓ 曜日 · ✓ 数字', P + 'yes')]),
      { line: aiAt('責任 ·', '機密 ·'), say: 'ルールは2つ：送る内容の責任は<b>あなた</b>にあるので全行を読むこと、そして顧客データは会社が認めたツールにだけ入れること。', run: function (a) {
        aiMail(a, aiFix([0, 1, 2, 3, 4, 5, 6]));
        K.sideSet(a, M + 'side', 'ルール', K.li('責任：あなたの名前で送られる。') + K.li('機密：顧客データを貼り付ける前に、会社のAIポリシーを確認。', P + 'warn'), 'purple');
        paint(a, AI_ALL, M + 'mail ' + M + 'cnt ' + M + 'side ' + M + 'moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-incident': {
      facts: [
        ['第一報 daiippō', '第一報：原因がわかる前でも、すばやく送る'],
        ['続報 zokuhō', '続報：約束した時刻に送る'],
        ['復旧 fukkyū', '復旧：サービスが正常に動く状態に戻ること'],
        ['暫定対応・恒久対応', '一時的な対応と、根本的な対応'],
        ['障害報告書 shōgai hōkokusho', '正式な障害報告書：経緯、影響、原因、対応、再発防止策']
      ],
      pitfalls: [
        '原因がわかるまで顧客に知らせない。',
        '続報の時刻を約束して守らない。',
        'ひとつの障害でチャットのチャンネルがいくつもあり、誰も全体像を把握していない。',
        '実際のテストで確認する前に復旧を発表する。'
      ],
      uses: [
        '自社が構築・運用する顧客システムの障害。',
        '配送、決済、データ処理の遅れ。',
        '障害対応中の、上司への社内の状況報告。'
      ],
      interview: [
        { q: '障害の第一報に必ず入れるものは何ですか？', a: '何がいつから起きているか、誰に影響があるか、何をしているか、次の報告はいつか。原因は「調査中」でもかまいません。' },
        { q: 'なぜ障害対応のスレッドで時刻を【】で書くのですか？', a: '対応しながら経緯の記録ができるからです。途中から加わった人も追いつけ、最終報告書もスレッドをもとに書けます。' }
      ]
    },
    'jec-scheduling': {
      facts: [
        ['JST 日本標準時', '日本標準時。UTC+9、夏時間なし'],
        ['IST', 'インド標準時。UTC+5:30、夏時間なし。日本より3.5時間遅い'],
        ['日程調整 nittei chōsei', 'スケジュールを調整すること。件名では【日程調整】のようによく使う'],
        ['候補日 kōhobi', '候補日'],
        ['国民の祝日', '法律で定められた日本の祝日。毎年の正確な日付は内閣府のカレンダーで確認']
      ],
      pitfalls: [
        'タイムゾーンのない時刻で、一方が3.5時間早く、または遅く来てしまう。',
        '日本の祝日や、年末年始・5月初めの連休中の枠。',
        '選択肢がひとつだけで、顧客が断らざるを得ない。',
        '夏時間のある国を忘れる：日本との時差が年の中で変わる。'
      ],
      uses: [
        'オフショアや海外のチームとの会議。',
        '休暇シーズンの顧客との会議。',
        '複数の国の人が参加するウェビナーやリリース作業。'
      ],
      interview: [
        { q: '日本とインドはどちらも現地時間の9:00〜18:00に働いています。いつ会議ができますか？', a: 'インドは3.5時間遅いので、インドの9:00は日本の12:30です。重なる時間は日本時間の12:30〜18:00で、5.5時間です。' },
        { q: 'なぜ候補を3つ出すのですか？', a: '顧客は断らずに選べ、やりとりも早く終わるからです。' }
      ]
    },
    'jec-ai-draft': {
      facts: [
        ['機械翻訳 kikai hon’yaku', '機械翻訳'],
        ['直訳 chokuyaku', '直訳。英語の習慣がそのまま残りやすい'],
        ['自分側・相手側', '自分側と相手側：自分側には謙譲語、相手側には尊敬語'],
        ['ポストエディット', '機械翻訳の結果を人が見直し、修正すること'],
        ['社内ルール', '顧客データにどのAIツールを使ってよいかを定めた会社のルール']
      ],
      pitfalls: [
        '文法が正しいからと下書きを信用する。',
        '翻訳で変わった曜日の誤りや数字を見落とす。',
        '顧客へのメールで、自社の上司に尊敬語を使う。',
        '承認されていないツールに顧客の機密データを貼り付ける。'
      ],
      uses: [
        '日本語が第二言語でも、顧客へのメールを速く下書きする。',
        '英語の報告を日本の関係者向けに翻訳する。',
        '大事なものを送る前の、自分用チェックリスト。'
      ],
      interview: [
        { q: '機械翻訳されたビジネスメールで、まず何を確認しますか？', a: '型（宛名、書き出し、結び）、それぞれの側に対する敬語、そして元の文と照らした事実のすべて：名前、曜日付きの日付、数字です。' },
        { q: 'なぜ「Dear 高橋さん」は問題なのですか？', a: '日本語のビジネスメールは「Dear」で始まらず、社外の宛名にさんはくだけすぎだからです。会社名と高橋様を使います。' }
      ]
    }
  });
})();
