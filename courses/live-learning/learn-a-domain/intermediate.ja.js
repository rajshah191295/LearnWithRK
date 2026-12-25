/* How to Learn a New Domain Fast track: Intermediate lessons (level 'mid'):
 * reading a business process (swimlanes, as-is / to-be), interviewing clients and users,
 * mapping systems and data.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-m-
 * (CSS: intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tlearnadoma-m-';
  var TONES = 'gray blue green red amber purple';

  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var drawn = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      a[k >= r[0] && k <= r[1] ? 'add' : 'rm'](P + key, 'drawn');
    });
  };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var j = lines.indexOf(arguments[k]);
        if (j < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(j);
      }
      return out;
    };
  };
  var moral = function (key, text) { return I(P + key, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };

  var S = [];

  /* ======================= 1. Reading a Business Process ======================= */
  var N1 = [
    '# 業務プロセスを読む',
    'スイムレーンは、誰が何をどの順でするかを示す',
    '',
    '# スイムレーン',
    '- 役割や部署ごとに1レーン',
    '- 四角はタスク、ひし形は判断',
    '- レーンをまたぐ矢印は引き継ぎ',
    '',
    '# As-Is：今どう動いているか',
    '- 顧客が注文を FAX する',
    '- 営業が受注システムに再入力する',
    '- 在庫切れ？営業が顧客に電話する',
    '- 経理が納品伝票を再入力する',
    '',
    '# 痛いところを数える',
    '- 引き継ぎ：3回、それぞれ待ちやデータ消失の場所',
    '- 再入力：6 分 × 300 件 = 1日 30 時間',
    '',
    '# To-Be：どう動くべきか',
    '- 注文は Web か EDI で届く',
    '- システムが在庫を確認し、営業は例外を扱う',
    '- 請求書は納品データから作る',
    '',
    '# まとめ',
    '- As-Is は、その仕事をする人と一緒に描く'
  ];
  var at1 = finder(N1, 'reading-a-process');
  var LANES = ['顧客', '営業', '倉庫', '経理'];
  var LANE_Y = 14, LANE_H = 70, COL_X = 132, COL_W = 108, BOX_W = 96;
  /* [lane, column, label, kind]  kind: t = task, m = manual retype, d = decision */
  /* [lane, column, label, kind, minutes of retyping per order] */
  var ASIS = [[0, 0, 'FAX 注文', 't', 0], [1, 1, '注文を再入力', 'm', 4], [2, 2, '在庫あり？', 'd', 0], [2, 3, 'ピッキング・出荷', 't', 0], [3, 4, '伝票を再入力', 'm', 2], [3, 5, '請求書を送る', 't', 0]];
  var EXC = [1, 3, '顧客に電話', 't'];
  var TOBE = [[0, 0, 'Web / EDI 注文', 't'], [2, 2, '在庫を自動確認', 't'], [2, 3, 'ピッキング・出荷', 't'], [3, 5, 'データから請求書', 't']];
  var TOBE_EXC = [1, 3, '例外のみ', 't'];
  var handoffs = function (list) { var n = 0; for (var j = 1; j < list.length; j++) if (list[j][0] !== list[j - 1][0]) n++; return n; };
  var manual = function (list) { return list.filter(function (b) { return b[3] === 'm'; }).length; };
  var ORDERS = 300;
  var RETYPE_MIN = ASIS.filter(function (b) { return b[3] === 'm'; }).reduce(function (s, b) { return s + b[4]; }, 0);
  var HOURS = RETYPE_MIN * ORDERS / 60;
  if (handoffs(ASIS) !== 3 || handoffs(TOBE) !== 2 || manual(ASIS) !== 2 || manual(TOBE) !== 0 || RETYPE_MIN !== 6 || HOURS !== 30)
    throw new Error('reading-a-process: data drifted');
  var bx = function (b) { return [COL_X + b[1] * COL_W, LANE_Y + b[0] * LANE_H + 13]; };
  var BOX_H = 44;
  var box = function (key, b, extra) {
    var p = bx(b);
    return I(P + key, p[0], p[1], '<span>' + b[2] + '</span>', { w: BOX_W, h: BOX_H, cls: 'tlearnadoma-m-bx tlearnadoma-m-' + b[3] + ' ' + (extra || '') + ' hidden' });
  };
  /* elbow arrow from the right edge of box b0 to the left edge of box b1 (or down into it when same column) */
  var link = function (key, b0, b1, cls) {
    var p0 = bx(b0), p1 = bx(b1), y0 = p0[1] + BOX_H / 2, y1 = p1[1] + BOX_H / 2;
    var x0 = p0[0] + BOX_W, x1 = p1[0], xm = Math.round((x0 + x1) / 2);
    var d = y0 === y1 ? 'M' + x0 + ' ' + y0 + ' L' + x1 + ' ' + y1 : 'M' + x0 + ' ' + y0 + ' L' + xm + ' ' + y0 + ' L' + xm + ' ' + y1 + ' L' + x1 + ' ' + y1;
    return wire(P + key, d, { cls: cls || '' });
  };
  var excLink = function (key, from, to) {
    var p0 = bx(from), p1 = bx(to), x = p0[0] + BOX_W / 2;
    return wire(P + key, 'M' + x + ' ' + p0[1] + ' L' + x + ' ' + (p1[1] + BOX_H / 2) + ' L' + p1[0] + ' ' + (p1[1] + BOX_H / 2), { cls: 'tlearnadoma-m-wx' });
  };
  var stat = function (key, label) {
    return '<div class="tlearnadoma-m-srow"><span>' + label + '</span><b id="' + P + key + '"></b></div>';
  };
  var V1 = {
    lanes: [0, 8],
    a0: [1, 5], a1: [1, 5], a2: [2, 5], ax: [2, 5], a3: [3, 5], a4: [3, 5], a5: [3, 5],
    t0: [6, 8], t1: [6, 8], t2: [6, 8], t3: [6, 8], tx: [6, 8],
    st: [4, 8], m1: [8, 8]
  };
  var W1 = { l0: [1, 5], l1: [2, 5], lx: [2, 5], l2: [3, 5], l3: [3, 5], l4: [3, 5], k0: [6, 8], k1: [6, 8], k2: [6, 8], kx: [6, 8] };
  var paint1 = function (a, k) {
    vis(a, k, V1); drawn(a, k, W1);
    a[k >= 4 && k <= 5 ? 'add' : 'rm'](ids('l0 l1 l3'), 'tlearnadoma-m-hand');
    a[k === 5 ? 'add' : 'rm'](ids('a1 a4'), 'glow');
    a[k === 6 ? 'add' : 'rm'](ids('tx'), 'glow');
    a.text(P + 'sh', k >= 4 ? String(handoffs(ASIS)) + (k >= 6 ? ' → ' + handoffs(TOBE) : '') : '…');
    a.text(P + 'sm', k >= 5 ? String(manual(ASIS)) + (k >= 6 ? ' → ' + manual(TOBE) : '') : '…');
    a.text(P + 'sl', k >= 5 ? HOURS + ' 時間' + (k >= 6 ? ' → 0 時間' : '') : '…');
    a.text(P + 'sth', k >= 6 ? 'As-Is → To-Be' : 'As-Is(現在)');
    tone(a, 'st', k >= 6 ? 'green' : 'red');
    if (k === 1) a.send(P + 'a0', P + 'a1', 'FAX');
    if (k === 4) a.flash(P + 'sh');
    if (k === 5) a.flash(ids('sm sl'));
    if (k === 7) a.flash(P + 'st');
  };
  S.push({
    level: 'mid', id: 'reading-a-process', title: '業務プロセスを読む', pillar: '業務', file: 'reading-a-process.md',
    tag: '<b>スイムレーン</b>図は、誰が何をするかを示します。引き継ぎと再入力を数え、<b>To-Be</b> を描きます。',
    code: N1.join('\n'),
    html:
      I(P + 'lanes', 20, LANE_Y, LANES.map(function (l, j) {
        return '<div class="tlearnadoma-m-lane" style="top:' + j * LANE_H + 'px;height:' + LANE_H + 'px"><b>' + l + '</b></div>';
      }).join(''), { w: 760, h: LANES.length * LANE_H, cls: 'tlearnadoma-m-pool hidden' }) +
      svg(
        link('l0', ASIS[0], ASIS[1]) + link('l1', ASIS[1], ASIS[2]) + link('l2', ASIS[2], ASIS[3]) +
        link('l3', ASIS[3], ASIS[4]) + link('l4', ASIS[4], ASIS[5]) + excLink('lx', ASIS[2], EXC) +
        link('k0', TOBE[0], TOBE[1]) + link('k1', TOBE[1], TOBE[2]) + link('k2', TOBE[2], TOBE[3]) + excLink('kx', TOBE[1], TOBE_EXC)
      ) +
      ASIS.map(function (b, j) { return box('a' + j, b); }).join('') + box('ax', EXC, 'tlearnadoma-m-exc') +
      TOBE.map(function (b, j) { return box('t' + j, b, 'tlearnadoma-m-new'); }).join('') + box('tx', TOBE_EXC, 'tlearnadoma-m-exc tlearnadoma-m-new') +
      I(P + 'st', 132, 304, '<div class="hd" id="' + P + 'sth"></div><div class="tlearnadoma-m-stats">' +
        stat('sh', '引き継ぎ') + stat('sm', '手作業の再入力') + stat('sl', '1日の再入力') + '</div>', { w: 648, cls: 'card red hidden' }) +
      moral('m1', 'As-Is は、その仕事をする人と一緒に描く'),
    steps: steps([
      [at1('# 業務プロセスを読む', 'スイムレーンは、誰が何をどの順でするかを示す', '# スイムレーン', '- 役割や部署ごとに1レーン'), 'Ken は、注文が Hoshi Foods の中をどう流れるかを理解しなければなりません。<b>スイムレーン</b>図は役割ごとに1レーンを割り当てます。', 3600],
      [at1('# As-Is：今どう動いているか', '- 顧客が注文を FAX する', '- 営業が受注システムに再入力する'), 'まず<b>As-Is</b>、今の動き方から。顧客が注文を FAX し、営業がそれをもう一度システムに入力します。', 3800],
      [at1('- 四角はタスク、ひし形は判断', '- 在庫切れ？営業が顧客に電話する'), 'ひし形は<b>判断</b>です。在庫切れなら営業が顧客に電話します。これが例外の流れです。', 3800],
      [at1('- 経理が納品伝票を再入力する'), '倉庫がピッキングして出荷します。そして経理が請求書を作るために<b>納品伝票を再入力</b>します。', 3600],
      [at1('- レーンをまたぐ矢印は引き継ぎ', '# 痛いところを数える', '- 引き継ぎ：3回、それぞれ待ちやデータ消失の場所'), 'レーンをまたぐ矢印はすべて<b>引き継ぎ</b>です。3回あり、どれも仕事が待たされたりデータが失われたりする場所です。', 4000],
      [at1('- 再入力：6 分 × 300 件 = 1日 30 時間'), '二つのステップが<b>手作業の再入力</b>です：1件あたり 4 + 2 = 6 分。1日 300 件なら、入力だけで<b>30 時間</b>です。', 4000],
      [at1('# To-Be：どう動くべきか', '- 注文は Web か EDI で届く', '- システムが在庫を確認し、営業は例外を扱う', '- 請求書は納品データから作る'), '次に<b>To-Be</b>：注文は Web か EDI で届き、在庫は自動で確認され、請求書は納品データから作られます。', 4200],
      [at1('# 痛いところを数える', '# To-Be：どう動くべきか'), '二つを比べます：引き継ぎ 3 → 2、再入力 2 → 0。営業は<b>例外</b>だけを扱えばよくなります。', 3800],
      [at1('# まとめ', '- As-Is は、その仕事をする人と一緒に描く'), 'To-Be を描く前に、その仕事をする人と一緒に<b>As-Is</b> を描きましょう。', 3400]
    ], paint1)
  });

  /* ======================= 2. Interviewing Clients and Users ======================= */
  var N2 = [
    '# 顧客とユーザーへのヒアリング',
    '意見ではなく、実際の仕事について聞く',
    '',
    '# 準備',
    '- 目的1つ、テーマ3つ、45分',
    '- 質問は事前に送る',
    '',
    '# オープンな質問をする',
    '- ✗「システムを使っていますか？」→「はい」',
    '- ✓「昨日の最初の注文を順に教えてください」',
    '',
    '# 両方の階層と話す',
    '- 管理職：「注文のほとんどは EDI です」',
    '- 担当者の集計：EDI 120、FAX 135、電話 45',
    '- 注文の 60% は EDI ではない',
    '',
    '# 例外を聞く',
    '- 「先週、何がうまくいきませんでしたか？」',
    '- 回避策はシステムの弱点を示す',
    '',
    '# 復唱して確認する',
    '- 「つまりこういうことですね…合っていますか？」',
    '- 書き留めて、まとめを送る',
    '',
    '# まとめ',
    '- 一般論より実例'
  ];
  var at2 = finder(N2, 'interviewing-users');
  var CH = [['EDI', 120, 'green'], ['FAX', 135, 'amber'], ['電話', 45, 'red']];
  var TOTAL = CH.reduce(function (s, c) { return s + c[1]; }, 0);
  var NOT_EDI = Math.round((TOTAL - CH[0][1]) / TOTAL * 100);
  var SHORT_CALLS = 14;
  if (TOTAL !== 300 || NOT_EDI !== 60) throw new Error('interviewing-users: data drifted');
  var person = function (key, x, y, name, role, t) {
    return I(P + key, x, y, '<i class="tlearnadoma-m-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 130, cls: 'tlearnadoma-m-who ' + t + ' hidden' });
  };
  var V2 = {
    ken: [0, 8], prep: [0, 0], q0: [1, 1], q1: [2, 7], uen: [1, 7], r0: [1, 1], r1: [2, 2],
    oda: [3, 7], r2: [3, 3], tally: [4, 7], r3: [5, 6], wk: [6, 7], pb: [7, 7], r4: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    var Q = ['', 'システムを使っていますか？', '昨日の最初の注文を順に教えてください。', '昨日の最初の注文を順に教えてください。',
      '昨日の最初の注文を順に教えてください。', '先週、何がうまくいきませんでしたか？', 'なぜ倉庫に電話するのですか？', 'つまりこういうことですね…合っていますか？', ''];
    a.text(P + 'q1', Q[k]);
    tone(a, 'q1', k === 7 ? 'purple' : 'green');
    CH.forEach(function (c, j) { a.css(P + 'b' + j, 'width', (k >= 4 ? Math.round(c[1] / TOTAL * 100) : 0) + '%'); });
    a[k >= 4 ? 'rm' : 'add'](P + 'tv', 'tlearnadoma-m-off');
    a.text(P + 'r3', k === 6 ? '画面が1日遅れなので、確かめるために電話します。' : '豆腐が足りなくて、電話を ' + SHORT_CALLS + ' 本かけました。');
    a[k >= 4 && k <= 7 ? 'add' : 'rm'](P + 'oda', 'tlearnadoma-m-dim');
    if (k === 1) a.flash(P + 'r0');
    if (k === 2) a.flash(P + 'r1');
    if (k === 4) a.flash(P + 'tv');
    if (k === 6) a.flash(P + 'wk');
  };
  S.push({
    level: 'mid', id: 'interviewing-users', title: '顧客とユーザーへのヒアリング', pillar: 'ヒアリング', file: 'interviewing-users.md',
    tag: '<b>実際の最近の例</b>を聞き、管理職と現場の両方と話し、<b>復唱して確認</b>します。',
    code: N2.join('\n'),
    html:
      person('ken', 20, 300, 'Ken', 'Sakura Systems', 'blue') +
      person('uen', 340, 300, 'Ueno-san', '受注担当', 'purple') +
      person('oda', 640, 300, 'Oda-san', '営業部長', 'amber') +
      I(P + 'prep', 20, 20, '<div class="hd">Ken のヒアリング計画</div>' +
        '<div class="tlearnadoma-m-li">目的：今、注文をどう受けているか</div>' +
        '<div class="tlearnadoma-m-li">テーマ：普段の1日 · 例外 · ツール</div>' +
        '<div class="tlearnadoma-m-li">45分 · 質問は2日前に送付</div>', { w: 380, cls: 'card blue hidden' }) +
      I(P + 'q0', 20, 160, 'システムを使っていますか？', { w: 250, cls: 'tlearnadoma-m-bub red hidden' }) +
      I(P + 'q1', 20, 160, '', { w: 250, cls: 'tlearnadoma-m-bub green hidden' }) +
      I(P + 'r0', 330, 200, 'はい。', { w: 120, cls: 'tlearnadoma-m-bub gray hidden' }) +
      I(P + 'r1', 300, 20, '6:40 に FAX が来て、入力してから、豆腐を確かめに倉庫へ電話しました…', { w: 270, cls: 'tlearnadoma-m-bub purple hidden' }) +
      I(P + 'r2', 520, 190, '注文のほとんどは EDI です。', { w: 260, cls: 'tlearnadoma-m-bub amber hidden' }) +
      I(P + 'tally', 300, 20, '<div class="hd">Ueno-san の集計 · 昨日</div>' + CH.map(function (c, j) {
        return '<div class="tlearnadoma-m-bar"><span>' + c[0] + '</span><div class="tlearnadoma-m-track"><i class="' + c[2] + '" id="' + P + 'b' + j + '"></i></div><b>' + c[1] + '</b></div>';
      }).join('') + '<div class="tlearnadoma-m-note tlearnadoma-m-off" id="' + P + 'tv">' + NOT_EDI + '% (全 ' + TOTAL + ' 件)は EDI 以外</div>', { w: 300, cls: 'card purple hidden' }) +
      I(P + 'r3', 330, 200, '', { w: 260, cls: 'tlearnadoma-m-bub purple hidden' }) +
      I(P + 'wk', 620, 20, '<div class="hd">回避策</div>在庫画面の代わりに電話', { w: 160, cls: 'card red hidden' }) +
      I(P + 'pb', 20, 20, '<div class="hd">復唱</div><div class="tlearnadoma-m-li">60% が FAX か電話</div><div class="tlearnadoma-m-li">在庫画面は1日遅れ</div>', { w: 260, cls: 'card green hidden' }) +
      I(P + 'r4', 330, 200, 'はい、そのとおりです。それと、月曜が一番大変です。', { w: 210, cls: 'tlearnadoma-m-bub purple hidden' }) +
      moral('m2', '一般論より実例'),
    steps: steps([
      [at2('# 顧客とユーザーへのヒアリング', '意見ではなく、実際の仕事について聞く', '# 準備', '- 目的1つ、テーマ3つ、45分', '- 質問は事前に送る'), 'Ken はヒアリングを準備します：<b>目的</b>1つ、テーマ3つ、45分、そして質問は事前に送ります。', 3800],
      [at2('# オープンな質問をする', '- ✗「システムを使っていますか？」→「はい」'), '<b>クローズドな質問</b>には一言の答えしか返ってきません。Ken は何も新しく学べません。', 3200],
      [at2('- ✓「昨日の最初の注文を順に教えてください」'), '実際の最近のケースについての<b>オープンな質問</b>なら、全体の話が聞けます：FAX、再入力、電話。', 3800],
      [at2('# 両方の階層と話す', '- 管理職：「注文のほとんどは EDI です」'), '営業部長の Oda-san は<b>公式の見方</b>を話します：「注文のほとんどは EDI です」', 3400],
      [at2('- 担当者の集計：EDI 120、FAX 135、電話 45', '- 注文の 60% は EDI ではない'), 'Ueno-san が昨日の注文を数えます：EDI 120、FAX 135、電話 45。300 件の<b>60%</b>は EDI ではありません。', 4000],
      [at2('# 例外を聞く', '- 「先週、何がうまくいきませんでしたか？」'), '<b>例外</b>を聞きます：先週は豆腐が足りず、Ueno-san は電話を 14 本かけました。', 3600],
      [at2('- 回避策はシステムの弱点を示す'), 'そもそもなぜ電話を？在庫画面が1日遅れているからです。<b>回避策</b>はシステムの問題をまっすぐ指しています。', 3800],
      [at2('# 復唱して確認する', '- 「つまりこういうことですね…合っていますか？」', '- 書き留めて、まとめを送る'), 'Ken は<b>復唱して確認</b>します。Ueno-san は確認し、事実をもう一つ加えます。Ken はまとめを書面で送ります。', 3800],
      [at2('# まとめ', '- 一般論より実例'), '<b>実例</b>は一般論に勝ります。', 3200]
    ], paint2)
  });

  /* ======================= 3. Mapping Systems and Data ======================= */
  var N3 = [
    '# システムとデータを地図にする',
    'データをシステムからシステムへたどる',
    '',
    '# 棚卸し',
    '- すべてのシステム、シート、紙の帳票を挙げる',
    '- 責任者、利用者、保存しているもの',
    '',
    '# データの流れ',
    '- EDI → 受注システム：注文、自動',
    '- 受注システム → WMS：ピッキングリスト、30分ごと',
    '- WMS → 経理：納品伝票、再入力',
    '- 価格表 → 受注システム：価格、再入力',
    '',
    '# マスタデータ',
    '- 顧客は二つのシステムにある：1,200 対 1,186',
    '- 14 件の顧客が違う：どちらが正しい？',
    '',
    '# 正となるシステム',
    '- データの種類ごとに、持ち主のシステムは1つ',
    '- 他はそれを読み、決して再入力しない',
    '',
    '# まとめ',
    '- 再入力する流れは、未来のバグ'
  ];
  var at3 = finder(N3, 'mapping-systems-data');
  var SYS = {
    edi: [20, 30, 'EDI ゲートウェイ', '大手チェーンから'],
    ord: [300, 30, '受注システム', '営業 · 2009年から'],
    wms: [590, 30, 'WMS', '倉庫の在庫'],
    xls: [20, 170, '価格表', 'Excel · 営業'],
    acc: [590, 170, '経理', '請求書 · 元帳']
  };
  var FLOWS = [
    ['f0', 'edi', 'ord', '受注', true, 'M190 62 L300 62', [198, 36]],
    ['f1', 'ord', 'wms', 'ピッキング', true, 'M470 62 L590 62', [478, 36]],
    ['f2', 'wms', 'acc', '納品伝票', false, 'M675 100 L675 170', [520, 118]],
    ['f3', 'xls', 'ord', '価格', false, 'M190 205 L360 205 L360 100', [200, 212]],
    ['f4', 'ord', 'acc', '顧客', false, 'M440 100 L440 240 L590 240', [452, 246]]
  ];
  var CUST = { ord: 1200, acc: 1186 };
  var DIFF = CUST.ord - CUST.acc;
  var NMAN = FLOWS.filter(function (f) { return !f[4]; }).length;
  var NSYS = Object.keys(SYS).length;
  if (DIFF !== 14 || NMAN !== 3 || FLOWS.length !== 5 || NSYS !== 5) throw new Error('mapping-systems-data: data drifted');
  var TRUTH = [['顧客', '受注システム'], ['商品', 'WMS'], ['価格', '価格表 → 受注システム']];
  var V3 = {
    edi: [0, 8], ord: [0, 8], wms: [0, 8], xls: [0, 8], acc: [0, 8],
    c0: [1, 7], c1: [2, 7], c2: [3, 7], c3: [4, 7], c4: [5, 7],
    md: [5, 7], tr: [6, 7], sum: [7, 7], m3: [8, 8]
  };
  var W3 = { f0: [1, 7], f1: [2, 7], f2: [3, 7], f3: [4, 7], f4: [5, 7] };
  var paint3 = function (a, k) {
    vis(a, k, V3); drawn(a, k, W3);
    tone(a, 'ord', k >= 5 && k <= 6 ? 'amber' : 'blue');
    tone(a, 'acc', k >= 5 && k <= 6 ? 'amber' : 'blue');
    tone(a, 'xls', k === 4 ? 'red' : 'gray');
    a[k >= 6 && k <= 7 ? 'rm' : 'add'](P + 'mdok', 'tlearnadoma-m-off');
    if (k === 1) a.send(P + 'edi', P + 'ord', '受注');
    if (k === 2) a.send(P + 'ord', P + 'wms', 'ピッキングリスト');
    if (k === 3) a.flash(P + 'c2');
    if (k === 4) a.flash(P + 'c3');
    if (k === 5) a.flash(P + 'mdn');
    if (k === 6) a.flash(P + 'tr');
  };
  S.push({
    level: 'mid', id: 'mapping-systems-data', title: 'システムとデータを地図にする', pillar: 'システム', file: 'mapping-systems-data.md',
    tag: 'システムを挙げ、データの動きを描き、データの種類ごとに<b>正となるシステム</b>を見つけます。',
    code: N3.join('\n'),
    html:
      svg(FLOWS.map(function (f) { return wire(P + f[0], f[5], { cls: f[4] ? 'tlearnadoma-m-wa' : 'tlearnadoma-m-wm' }); }).join('')) +
      Object.keys(SYS).map(function (key) {
        var s = SYS[key];
        return I(P + key, s[0], s[1], '<div class="hd">' + s[2] + '</div><div class="tlearnadoma-m-sub">' + s[3] + '</div>', { w: 170, cls: 'card ' + (key === 'xls' ? 'gray' : 'blue') + ' hidden' });
      }).join('') +
      FLOWS.map(function (f, j) {
        return I(P + 'c' + j, f[6][0], f[6][1], (f[4] ? '⚙ ' : '✎ ') + f[3], { cls: 'chip ' + (f[4] ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(P + 'md', 20, 272, '<div class="hd">顧客マスタ</div>' +
        '<div class="field"><i>受注システム</i><b>' + CUST.ord.toLocaleString('en-US') + '</b></div>' +
        '<div class="field"><i>経理</i><b>' + CUST.acc.toLocaleString('en-US') + '</b></div>' +
        '<div class="tlearnadoma-m-note" id="' + P + 'mdn">' + DIFF + ' 件の顧客が不一致</div>' +
        '<div class="tlearnadoma-m-note tlearnadoma-m-ok tlearnadoma-m-off" id="' + P + 'mdok">持ち主：受注システム</div>', { w: 250, cls: 'card amber hidden' }) +
      I(P + 'tr', 290, 272, '<div class="hd">正となるシステム</div>' + TRUTH.map(function (t) {
        return '<div class="tlearnadoma-m-tr"><span>' + t[0] + '</span><b>' + t[1] + '</b></div>';
      }).join(''), { w: 300, cls: 'card green hidden' }) +
      I(P + 'sum', 610, 290, '<div class="tlearnadoma-m-big">' + NSYS + '</div><div>システム</div><div class="tlearnadoma-m-big red">' + NMAN + ' / ' + FLOWS.length + '</div><div>再入力の流れ</div>', { w: 170, cls: 'card red hidden' }) +
      moral('m3', '再入力する流れは、未来のバグ'),
    steps: steps([
      [at3('# システムとデータを地図にする', 'データをシステムからシステムへたどる', '# 棚卸し', '- すべてのシステム、シート、紙の帳票を挙げる', '- 責任者、利用者、保存しているもの'), 'Aya のチームは Hoshi Foods のすべての<b>システム</b>を挙げます。営業が共有ドライブに置いている Excel シートも含めてです。', 3800],
      [at3('# データの流れ', '- EDI → 受注システム：注文、自動'), '次にデータをたどります。大手チェーンからの注文は<b>EDI</b>で届き、自動で受注システムに入ります。', 3800],
      [at3('- 受注システム → WMS：ピッキングリスト、30分ごと'), '30分ごとに、受注システムが倉庫システム(WMS)に<b>ピッキングリスト</b>を送ります。', 3400],
      [at3('- WMS → 経理：納品伝票、再入力'), 'しかし納品伝票は紙で経理に届き、<b>再入力</b>されます。赤い線は手作業の流れです。', 3600],
      [at3('- 価格表 → 受注システム：価格、再入力'), '価格は<b>Excel シート</b>にあり、受注システムに再入力されます。どの価格もコピーが二つあります。', 3600],
      [at3('# マスタデータ', '- 顧客は二つのシステムにある：1,200 対 1,186', '- 14 件の顧客が違う：どちらが正しい？'), '顧客の<b>マスタデータ</b>は二つのシステムにあります：1,200 件対 1,186 件。14 件が違います。どちらが正しいのでしょう？', 4000],
      [at3('# 正となるシステム', '- データの種類ごとに、持ち主のシステムは1つ', '- 他はそれを読み、決して再入力しない'), '<b>正となるシステム</b>を合意します：データの種類ごとに持ち主のシステムを1つ決め、他はそこから読みます。', 3800],
      [at3('# データの流れ', '# 正となるシステム'), '地図には 5 つのシステムと 5 つの流れがあり、<b>そのうち 3 つが再入力</b>です。そこに誤りと遅れが潜んでいます。', 3600],
      [at3('# まとめ', '- 再入力する流れは、未来のバグ'), '<b>再入力する流れ</b>は、未来のバグです。', 3200]
    ], paint3)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'reading-a-process': {
      facts: [
        ['スイムレーン図', '役割や部署ごとに1レーンを持つフローチャート。誰が各ステップをするかが分かる'],
        ['BPMN', 'Business Process Model and Notation：OMG の業務プロセス図の標準記法(タスク、ゲートウェイ、イベント、プール、レーン)'],
        ['引き継ぎ', '仕事があるレーンから別のレーンへ移ること。待ち、データ消失、責任の押し付け合いが起きやすい'],
        ['As-Is / To-Be', '今の実際の業務と、変更後の目標業務(現行業務 / 新業務)'],
        ['例外の流れ', '通常のケースがうまくいかないときに起きること：在庫切れ、価格の誤り、トラックの遅れ']
      ],
      pitfalls: [
        '実際の仕事を見ずに、マニュアルや管理職の記憶から業務を描くこと。',
        '例外の流れを飛ばすこと。労力とコストの大半がそこにあることが多い。',
        '顧客が As-Is を正しいと合意する前に To-Be に飛ぶこと。',
        '1ページに詳細を詰め込みすぎること。1枚の図は1階層にし、サブプロセスへリンクする。'
      ],
      uses: [
        'システム案件のスコープ決め：手作業のステップは自動化の候補。',
        '削減効果の見積もり：ステップあたりの分 × 件数で1日の時間が出る。',
        '新メンバーに顧客のビジネスを1枚の絵で伝える。'
      ],
      interview: [
        { q: '業務プロセス図から改善点をどう見つけますか？', a: '引き継ぎ、手作業の再入力、待ち、例外の流れを数え、件数 × 1件あたりの時間で大きさを測ります。' },
        { q: 'どうせ置き換えるのに、なぜ As-Is を描くのですか？', a: '新しいシステムでも扱わなければならない隠れたルールや例外が見え、改善を測る基準にもなるからです。' }
      ]
    },
    'interviewing-users': {
      facts: [
        ['オープンな質問', 'はい/いいえで答えられない質問：「どのように…？」「順に教えてください…」'],
        ['クリティカル・インシデント', '特定の最近の出来事を1つ聞くこと。実際の出来事の記憶は一般的な意見より正確'],
        ['復唱', '理解したことを繰り返し、相手に訂正してもらうこと'],
        ['コンテキスチュアル・インクワイアリー', '実際の仕事をしている席で話を聞くこと'],
        ['言うこととやること', 'やっていると言うことと実際にやることは違うことが多い。できれば観察する']
      ],
      pitfalls: [
        '管理職だけに聞くこと。公式の業務と実際の業務は大きく違うことがある。',
        '答えを相手に言わせる誘導質問(「EDI が欲しいですよね？」)。',
        '問題を説明してもらう代わりに、解決策を設計してもらうこと。',
        'まとめを書き留めないこと。2週間後には誰も同じことを覚えていない。'
      ],
      uses: [
        'プロジェクト開始時の要件ヒアリング。',
        'システムの規模を決める前に、各チャネルの実際の件数を知る。',
        '日々の仕事に隠れた回避策や裏のスプレッドシートを見つける。'
      ],
      interview: [
        { q: '管理職と担当者で業務の説明が違います。どうしますか？', a: 'どちらの味方もしません。両方に最近の実例とデータを聞き、差を中立に示し、事実を一緒に合意します。' },
        { q: '要件ヒアリングをうまく締めくくるには？', a: '要点を復唱し、未決事項と担当者を確認し、その日のうちに書面でまとめを送ります。' }
      ]
    },
    'mapping-systems-data': {
      facts: [
        ['システム一覧', 'すべてのシステム、スプレッドシート、紙の帳票の一覧。責任者、利用者、保存データ付き'],
        ['マスタデータ', '多くの業務で共有される、変化の遅い基本データ：顧客、商品、価格、仕入先'],
        ['トランザクションデータ', '出来事の記録：受注、出荷、請求、入金'],
        ['正となるシステム', 'ある種類のデータを持つ唯一のシステム。他はそこから読む(「system of record」とも)'],
        ['WMS', '倉庫管理システム：在庫、ロケーション、ピッキング、出荷']
      ],
      pitfalls: [
        'スプレッドシートや紙を忘れること。最も重要な業務ルールがそこにあることが多い。',
        'スコープ内のシステムだけを地図にすること。データはスコープ外のシステムから出入りする。',
        '二つのシステムが同じデータを「持っている」ため、誰も差を直さないこと。',
        '各システムを何に使っているかビジネス側に聞かず、IT からシステム名だけをもらうこと。'
      ],
      uses: [
        '新しいシステムの連携とデータ移行を計画する。',
        '最初に自動化する再入力の流れを見つける。',
        'レポートが合わない理由を顧客に説明する。'
      ],
      interview: [
        { q: '二つのシステムで顧客数が違います。どう取り組みますか？', a: 'キーでレコードを比べ、差を一覧にし、それぞれのコピーがどう作られるかを調べ、どのシステムが顧客データを持つかをビジネス側と合意します。' },
        { q: 'システム関連図には何を載せますか？', a: '責任者付きの各システム、システム間のデータの流れ(方向・頻度・自動か手作業か)、主要なデータの種類ごとの正となるシステムです。' }
      ]
    }
  });
})();
