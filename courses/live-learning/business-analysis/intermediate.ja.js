/* Business Analysis & Requirements track: Intermediate lessons (level 'mid').
 * 4. Elicitation techniques · 5. As-is and to-be process models · 6. Use cases, user stories and acceptance criteria.
 * One fictional client runs through all three: Aozora Logistics (240 staff) replacing paper expense claims.
 * Stage is 800 x 450 px. Notes panel; steps find note lines by fixed keys. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: intermediate.css). */
(function () {
  'use strict';
  /* ---------- helpers (the same block opens every level file) ---------- */
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var fmt = function (s) { var args = arguments; return String(s).replace(/\{(\d+)\}/g, function (m, k) { return args[+k + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, name) { if (!ok) throw new Error('bza-data-' + name); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="bza-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('bza-note-' + name + '-' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var items = [], wl = [];
    var full = function (s) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }); };
    return {
      id: function (k) { return pre + k; },
      I: function (k, x, y, html, o) { o = o || {}; var c = Object.assign({}, o); c.cls = (o.cls || '') + ' hidden'; items.push(pre + k); return I(pre + k, x, y, html, c); },
      W: function (k, d, o) { wl.push(pre + k); return wire(pre + k, d, o || {}); },
      paint: function (a, on, won) {
        var keep = {}, shown = full(on);
        shown.forEach(function (k) { keep[k] = 1; });
        var off = items.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(off);
        if (shown.length) a.show(shown);
        var wk = {};
        full(won).forEach(function (k) { wk[k] = 1; });
        wl.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
      },
      tone: function (a, k, t) { var i = full(k); a.rm(i, TONES); if (t) a.add(i, t); },
      mark: function (a, all, on, c) {
        var keep = {};
        full(on).forEach(function (k) { keep[k] = 1; });
        full(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
      }
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var names = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var moral = function (X, text) { return X.I('moral', 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral bza-moral' }); };

  var S = [];

  /* ======================= 4. Elicitation techniques ======================= */
  (function () {
    var X = stage('bza-e-');
    var N = notes('elicitation', [
      ['h1', '# 要求の引き出し（エリシテーション）'],
      ['t1', 'インタビュー · ワークショップ · 観察 · アンケート'],
      ['t2', '文書分析 · プロトタイプ'],
      ['b1', ''],
      ['h2', '# あおぞら物流 · 経費精算（社員240人）'],
      ['p1', 'マネージャー6人にインタビュー · 経理を2日観察'],
      ['p2', '全員にアンケート：240人中96人が回答（40%）'],
      ['p3', '経費規程と3か月分の申請を読む'],
      ['b2', ''],
      ['h3', '# わかったこと'],
      ['l1', '話：「1件5分」 · 観察：12分'],
      ['l2', '一番の悩み：領収書の紛失41 · 承認が遅い33'],
      ['l3', '  · ルールが不明確22'],
      ['b3', ''],
      ['h4', '# 良い質問'],
      ['q1', '開いた質問：「最後に出した申請について教えてください。」'],
      ['q2', '誘導を避ける：「システム、遅いですよね？」'],
      ['b4', ''],
      ['h5', '# 確認'],
      ['c1', 'ワークショップで発見をニーズにまとめる'],
      ['c2', '24時間以内にメモを返す：理解は合っていますか？'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['m1', '手法を組み合わせる：言うこと、やること、書かれたことは違う']
    ]);
    /* [technique, what it gives, reach 1-3, depth 1-3, tone] */
    var TQ = [
      ['インタビュー', '深さ、1人ずつ', 1, 3, 'blue'],
      ['ワークショップ', '認識の共有、すばやい決定', 2, 2, 'purple'],
      ['観察', '人が実際にやること', 1, 3, 'green'],
      ['アンケート', '広さ：多くの人、短い回答', 3, 1, 'amber'],
      ['文書分析', 'ルール、様式、過去の記録', 2, 2, 'gray'],
      ['プロトタイプ', '目に見えるものへの反応', 2, 2, 'red']
    ];
    var STAFF = 240, REPLIES = 96, RATE = Math.round(100 * REPLIES / STAFF);
    var SAID = 5, SEEN = 12, GAP = SEEN / SAID;
    /* [pain, replies naming it as the top pain] */
    var PAIN = [['領収書の紛失', 41, 'red'], ['承認が遅い', 33, 'amber'], ['ルールが不明確', 22, 'blue']];
    check(RATE === 40 && GAP === 2.4 && sum(PAIN.map(function (p) { return p[1]; })) === REPLIES, 'elicitation');
    var dots = function (n) { return '●●●'.slice(0, n) + '○○○'.slice(0, 3 - n); };
    var GRID = TQ.map(function (t, k) { return { x: 20 + (k % 3) * 258, y: 40 + Math.floor(k / 3) * 110 }; });
    var COL = TQ.map(function (t, k) { return { x: 20, y: 30 + k * 58 }; });
    var USED = [0, 2, 3, 4];
    var NEEDS = ['領収書をその場で取り込む', '1営業日以内に承認する', '申請中にルールを見せる'];
    var html =
      TQ.map(function (t, k) { return X.I('t' + k, GRID[k].x, GRID[k].y, '', { w: 248, cls: 'bza-box ' + t[4] }); }).join('') +
      X.I('plan', 250, 30, hd('あおぞら物流での計画') +
        li('<b>インタビュー</b> マネージャー6人、各1時間') + li('<b>観察</b> 経理チームを2日間') +
        li(fmt('<b>アンケート</b> 社員{0}人全員：回答{1}件（{2}%）', STAFF, REPLIES, RATE)) + li('<b>読む</b> 経費規程と3か月分の申請'),
      { w: 530, cls: 'bza-box blue' }) +
      X.I('said', 250, 214, hd('インタビュー：人が言うこと') + fmt('「申請の入力は<b>{0}分</b>くらいです。」', SAID), { w: 255, cls: 'bza-box blue' }) +
      X.I('seen', 525, 214, hd('観察：人がやること') + fmt('20件を計測：平均<b>{0}分</b>、大半は再入力。', SEEN), { w: 255, cls: 'bza-box green' }) +
      X.I('gap', 250, 322, fmt('実際の作業は思っているより<b>{0}倍</b>長い', GAP), { w: 530, cls: 'bza-tag amber' }) +
      X.I('sh', 250, 210, fmt('アンケート：一番の悩み（回答{0}件）', REPLIES), { w: 530, cls: 'bza-cap' }) +
      PAIN.map(function (p, k) {
        return X.I('pl' + k, 250, 240 + k * 38, p[0], { w: 120, h: 28, cls: 'bza-lbl' }) +
          X.I('pb' + k, 380, 240 + k * 38, String(p[1]), { w: p[1] * 9, h: 28, cls: 'bza-bar ' + p[2] });
      }).join('') +
      X.I('qo', 250, 214, hd('開いた質問 ✓') + '「最後に出した申請について、手順どおりに教えてください。」', { w: 255, cls: 'bza-box green' }) +
      X.I('ql', 525, 214, hd('誘導質問 ✗') + '「システム、遅いですよね？」相手に答えを言わせてしまいます。', { w: 255, cls: 'bza-box red' }) +
      NEEDS.map(function (n, k) { return X.I('n' + k, 250 + k * 180, 214, fmt('<b>ニーズ{0}</b>', k + 1) + '<small>' + n + '</small>', { w: 170, h: 84, cls: 'bza-box purple' }); }).join('') +
      X.I('pback', 250, 320, '24時間以内にメモを返す：「理解は合っていますか？」', { w: 530, cls: 'bza-tag green' }) +
      moral(X, '手法を組み合わせる：言うこと、やること、書かれたことは違う');
    var cards = function (a, mode, on) {
      TQ.forEach(function (t, k) {
        var body = mode === 'rate' ? fmt('<small>広さ {0} · 深さ {1}</small>', dots(t[2]), dots(t[3])) : mode === 'short' ? '' : '<small>' + t[1] + '</small>';
        a.text(X.id('t' + k), '<b>' + t[0] + '</b>' + body);
        var p = mode === 'short' ? COL[k] : GRID[k];
        a.move(X.id('t' + k), p.x, p.y);
        a.css(X.id('t' + k), 'width', (mode === 'short' ? 210 : 248) + 'px');
      });
      X.mark(a, names('t', 6), on, 'bza-on');
      X.mark(a, names('t', 6), mode === 'short' ? 't1 t5' : '', 'bza-dim');
    };
    var T = names('t', 6);
    var L = T + ' plan';
    S.push({
      level: 'mid', id: 'elicitation', title: '要求を引き出す手法', pillar: 'エリシテーション', file: 'elicitation.md',
      tag: 'インタビュー、観察、アンケート、文書は、それぞれ事実の違う一面を見せます。<b>組み合わせましょう</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 't1', 't2'), say: '<b>エリシテーション</b>とは、人や文書からニーズを引き出すことです。よく使う手法は6つあります。', run: function (a) {
          X.paint(a, T); cards(a, 'what', '');
        }, wait: 3600 },
        { line: N.at('t1', 't2'), say: 'どの手法も<b>広さ</b>（何人に届くか）と<b>深さ</b>（どれだけ詳しいか）を交換します。アンケートは多くに届き、インタビューは深く掘れます。', run: function (a) {
          X.paint(a, T); cards(a, 'rate', '');
        }, wait: 4000 },
        { line: N.at('h2', 'p1', 'p2', 'p3'), say: 'あおぞら物流では、アナリストは<b>4つ</b>を選びます。インタビュー、観察、アンケート、そして経費規程です。', run: function (a) {
          X.paint(a, L); cards(a, 'short', 't0 t2 t3 t4');
        }, wait: 4000 },
        { line: N.at('h3', 'l1'), say: 'マネージャーは申請に5分かかると言いました。経理チームを観察すると<b>12分</b>。観察は、人が言い忘れることを見つけます。', run: function (a) {
          X.paint(a, L + ' said seen gap'); cards(a, 'short', 't0 t2');
        }, wait: 4200 },
        { line: N.at('l2', 'l3'), say: 'アンケートは<b>広さ</b>を加えます。回答96件のうち41件が、一番の悩みに領収書の紛失を挙げました。', run: function (a) {
          X.paint(a, L + ' sh pl0 pl1 pl2 pb0 pb1 pb2'); cards(a, 'short', 't3');
        }, wait: 3800 },
        { line: N.at('h4', 'q1', 'q2'), say: 'インタビューでは、実際の出来事について<b>開いた質問</b>をします。誘導質問は、自分がすでに信じていることを確かめるだけです。', run: function (a) {
          X.paint(a, L + ' qo ql'); cards(a, 'short', 't0');
        }, wait: 4000 },
        { line: N.at('h5', 'c1'), say: '短い<b>ワークショップ</b>で発見をまとめ、全員が合意する3つのニーズにします。', run: function (a) {
          X.paint(a, L + ' n0 n1 n2'); cards(a, 'short', 't1'); X.mark(a, names('t', 6), 't5', 'bza-dim');
        }, wait: 3800 },
        { line: N.at('c2'), say: 'そして<b>フィードバック</b>します。1日以内にメモを送り、「理解は合っていますか？」と聞きます。今なら間違いは安く直せます。', run: function (a) {
          X.paint(a, L + ' n0 n1 n2 pback'); cards(a, 'short', ''); X.mark(a, names('t', 6), 't5', 'bza-dim');
          a.send(X.id('n1'), X.id('t0'), 'メモ');
        }, wait: 4000 },
        { line: N.at('h6', 'm1'), say: '1つの手法だけでは足りません。人が言うこと、やること、書かれていることを<b>組み合わせます</b>。', run: function (a) {
          X.paint(a, L + ' n0 n1 n2 pback moral'); cards(a, 'short', 't0 t2 t3 t4');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 5. As-is and to-be process models ======================= */
  (function () {
    var X = stage('bza-p-');
    var N = notes('process-modeling', [
      ['h1', '# スイムレーンのプロセスモデル'],
      ['s1', '役割ごとに1レーン · 作業は順番に · 矢印 = 流れ'],
      ['b1', ''],
      ['h2', '# 現状（As-Is）· 紙の経費精算'],
      ['a1', '用紙に記入 → 領収書を郵送 → 上長が押印'],
      ['a2', '  → 経理が再入力 → 月次の支払いで精算'],
      ['a3', '待ち：3 + 4 + 2日 = リードタイム9日'],
      ['a4', '実作業：合計わずか35分'],
      ['b2', ''],
      ['h3', '# BPMNの基本'],
      ['n1', '○ イベント · ▭ タスク · ◇ ゲートウェイ（判断）'],
      ['n2', '→ シーケンスフロー · レーン = 誰がやるか'],
      ['b3', ''],
      ['h4', '# あるべき姿（To-Be）· ルールチェック付きアプリ'],
      ['t1', '写真 → 自動チェック → 規程内？'],
      ['t2', '  はい → スマホで承認 → 週次の支払い'],
      ['t3', '  いいえ → 社員に差し戻し'],
      ['t4', 'リードタイム3日 · 作業7分'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', '明日を設計する前に、今日をモデル化する']
    ]);
    /* lanes */
    var LANES = [['社員', 'blue'], ['システム', 'purple'], ['上長', 'amber'], ['経理', 'green']];
    var LY = function (k) { return 36 + k * 78; }, LH = 74, TW = 104, TH = 50;
    var ty = function (lane) { return LY(lane) + (LH - TH) / 2; };
    /* [lane, x, task, minutes of work, days of wait before it] */
    var AS = [[0, 132, '紙の用紙に記入', 10, 0], [0, 252, '用紙と領収書を郵送', 5, 0], [2, 372, '確認して押印', 5, 3],
      [3, 492, '確認して台帳に再入力', 12, 4], [3, 612, '月次の支払いで精算', 3, 2]];
    var TB = [[0, 132, '領収書を撮ってアプリで申請', 3, 0], [1, 252, '規程チェック', 0, 0], [2, 472, 'スマホで承認', 2, 1],
      [3, 592, '週次の支払いで精算', 2, 2]];
    var GW = { x: 384, y: LY(1) + 15, s: 44 };
    var LEAD_AS = sum(AS.map(function (t) { return t[4]; })), WORK_AS = sum(AS.map(function (t) { return t[3]; }));
    var LEAD_TB = sum(TB.map(function (t) { return t[4]; })), WORK_TB = sum(TB.map(function (t) { return t[3]; }));
    var SHARE = Math.round(1000 * WORK_AS / (LEAD_AS * 8 * 60)) / 10;
    check(LEAD_AS === 9 && WORK_AS === 35 && LEAD_TB === 3 && WORK_TB === 7 && SHARE === 0.8, 'process-modeling');
    var cy = function (lane) { return LY(lane) + LH / 2; };
    /* orthogonal arrow from the right edge of box p to the left edge of box q */
    var link = function (x1, y1, x2, y2) {
      if (y1 === y2) return 'M ' + x1 + ' ' + y1 + ' L ' + (x2 - 2) + ' ' + y2;
      var xm = Math.round((x1 + x2) / 2);
      return 'M ' + x1 + ' ' + y1 + ' L ' + xm + ' ' + y1 + ' L ' + xm + ' ' + y2 + ' L ' + (x2 - 2) + ' ' + y2;
    };
    var asW = [link(118, cy(0), AS[0][1], cy(0))].concat(AS.slice(1).map(function (t, k) {
      var p = AS[k]; return link(p[1] + TW, cy(p[0]), t[1], cy(t[0]));
    })).concat([link(AS[4][1] + TW, cy(3), 742, cy(3))]);
    var gwL = GW.x, gwR = GW.x + GW.s, gwC = cy(1);
    var tbW = [link(118, cy(0), TB[0][1], cy(0)), link(TB[0][1] + TW, cy(0), TB[1][1], cy(1)), link(TB[1][1] + TW, gwC, gwL, gwC),
      link(gwR, gwC, TB[2][1], cy(2)), link(TB[2][1] + TW, cy(2), TB[3][1], cy(3)), link(TB[3][1] + TW, cy(3), 742, cy(3)),
      'M ' + (GW.x + GW.s / 2) + ' ' + (GW.y) + ' L ' + (GW.x + GW.s / 2) + ' ' + (LY(0) + 6) + ' L ' + (TB[0][1] + TW / 2) + ' ' + (LY(0) + 6) + ' L ' + (TB[0][1] + TW / 2) + ' ' + (ty(0) - 2)];
    var html = svg(asW.map(function (d, k) { return X.W('aw' + k, d); }).join('') +
      tbW.map(function (d, k) { return X.W('bw' + k, d, k === 6 ? { cls: 'dashed' } : {}); }).join('')) +
      LANES.map(function (l, k) { return X.I('ln' + k, 20, LY(k), '<span>' + l[0] + '</span>', { w: 760, h: LH, cls: 'bza-lane ' + l[1] }); }).join('') +
      X.I('none', 540, LY(1) + 26, '今はシステムなし', { w: 200, cls: 'bza-cap bza-ctrt' }) +
      X.I('st', 106, cy(0) - 12, '', { w: 24, h: 24, cls: 'bza-ev' }) +
      X.I('en', 742, cy(3) - 12, '', { w: 24, h: 24, cls: 'bza-ev bza-end' }) +
      AS.map(function (t, k) { return X.I('as' + k, t[1], ty(t[0]), t[2], { w: TW, h: TH, cls: 'bza-task gray' }); }).join('') +
      AS.map(function (t, k) { return t[4] ? X.I('aw' + k + 'd', t[1] - 30, ty(t[0]) - 18, fmt('{0}日', t[4]), { w: 70, cls: 'bza-tag amber bza-sm' }) : ''; }).join('') +
      TB.map(function (t, k) { return X.I('tb' + k, t[1], ty(t[0]), t[2], { w: TW, h: TH, cls: 'bza-task blue' }); }).join('') +
      TB.map(function (t, k) { return t[4] ? X.I('tw' + k, t[1] - 36, ty(t[0]) - 18, fmt(t[4] === 1 ? '{0}日' : '{0}日', t[4]), { w: 70, cls: 'bza-tag amber bza-sm' }) : ''; }).join('') +
      X.I('gw', GW.x, GW.y, '<i></i>', { w: GW.s, h: GW.s, cls: 'bza-gw' }) +
      X.I('gwl', GW.x + 50, LY(1) + 4, '規程内？', { w: 110, cls: 'bza-cap' }) +
      X.I('gyes', GW.x + 52, cy(1) + 8, 'はい', { cls: 'bza-axl' }) +
      X.I('gno', GW.x - 2, LY(1) - 2, 'いいえ', { cls: 'bza-axl' }) +
      X.I('pain1', 470, LY(3) + LH - 2, '再入力のミス', { w: 150, cls: 'bza-tag red bza-sm' }) +
      X.I('pain2', 120, LY(1) + 24, '郵送中に紙がなくなる', { w: 210, cls: 'bza-tag red bza-sm' }) +
      X.I('tot', 20, 352, fmt('現状：リードタイム<b>{0}日</b> · 作業<b>{1}分</b>（勤務時間の1%未満）', LEAD_AS, WORK_AS), { w: 370, cls: 'bza-box amber' }) +
      X.I('leg', 410, 352, '○ イベント · ▭ タスク · ◇ ゲートウェイ · → 流れ · レーン = 役割（BPMN）', { w: 370, cls: 'bza-box gray' }) +
      X.I('cmp', 20, 352, fmt('リードタイム {0} → <b>{1}日</b> · 作業 {2} → <b>{3}分</b>', LEAD_AS, LEAD_TB, WORK_AS, WORK_TB), { w: 370, cls: 'bza-box green' }) +
      moral(X, '明日を設計する前に、今日をモデル化する');
    var LN = names('ln', 4);
    var ASI = names('as', 5) + ' st en', ASW = names('aw', 6);
    var WAITS = 'aw2d aw3d aw4d';
    var TBI = names('tb', 4) + ' st en gw gwl gyes gno tw2 tw3', TBW = names('bw', 7);
    var pain = function (a, on) { X.mark(a, names('as', 5), on, 'red'); X.mark(a, names('as', 5), on, 'bza-on'); };
    S.push({
      level: 'mid', id: 'process-modeling', title: '現状とあるべき姿のプロセスモデル', pillar: 'モデリング', file: 'process-model.md',
      tag: '今日のプロセスを<b>スイムレーン</b>で描き、時間がどこに消えるかを測ってから、より良いプロセスを設計します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 's1'), say: '<b>スイムレーン</b>図では役割ごとにレーンを持つので、人と人の受け渡しが見やすくなります。', run: function (a) {
          X.paint(a, LN + ' none'); pain(a, '');
        }, wait: 3400 },
        { line: N.at('h2', 'a1', 'a2'), say: 'あおぞら物流の<b>現状</b>プロセス：紙の用紙、郵送する領収書、押印、経理での再入力、月次の支払い。', run: function (a) {
          X.paint(a, LN + ' none ' + ASI, ASW); pain(a, '');
        }, wait: 4200 },
        { line: N.at('a3'), say: '時間の大半は書類箱の中での<b>待ち</b>です。3 + 4 + 2 = 領収書から支払いまで9日。', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS, ASW); pain(a, '');
        }, wait: 3800 },
        { line: N.at('a4'), say: 'それなのに実作業はわずか<b>35分</b>。8時間勤務の9日分の1%未満です。', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS + ' tot', ASW); pain(a, '');
        }, wait: 3800 },
        { line: N.at('a1', 'a2'), say: '<b>問題点</b>に印をつけます。紙の紛失、遅い承認、そして間違いやすい経理での再入力です。', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS + ' tot pain1 pain2', ASW); pain(a, 'as1 as3');
        }, wait: 3800 },
        { line: N.at('h3', 'n1', 'n2'), say: 'これらの図形は一般的な表記法<b>BPMN</b>に従っています。イベントは丸、タスクは四角、判断はひし形です。', run: function (a) {
          X.paint(a, LN + ' none ' + ASI + ' ' + WAITS + ' tot leg', ASW); pain(a, '');
        }, wait: 3800 },
        { line: N.at('h4', 't1', 't2', 't3'), say: '<b>あるべき姿</b>のプロセス：アプリで写真、自動の規程チェック、そして不備のある申請をすぐ差し戻すゲートウェイ。', run: function (a) {
          X.paint(a, LN + ' leg ' + TBI, TBW); pain(a, '');
        }, wait: 4400 },
        { line: N.at('t4'), say: 'リードタイムは9日から<b>3日</b>に、実作業は35分から<b>7分</b>に減ります。', run: function (a) {
          X.paint(a, LN + ' leg cmp ' + TBI, TBW); pain(a, ''); a.flash(X.id('cmp'));
        }, wait: 3800 },
        { line: N.at('h5', 'm1'), say: 'まず<b>今日</b>をモデル化します。出発点がなければ改善を測れません。', run: function (a) {
          X.paint(a, LN + ' leg cmp moral ' + TBI, TBW); pain(a, '');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 6. Use cases, user stories and acceptance criteria ======================= */
  (function () {
    var X = stage('bza-u-');
    var N = notes('use-cases-stories', [
      ['h1', '# ユースケース：アクター + 目的 + フロー'],
      ['u1', 'アクター：社員、上長 · システム：経費アプリ'],
      ['u2', '基本フロー：通常の流れを1歩ずつ'],
      ['u3', '代替フロー：3a 写真が読めない → 撮り直し'],
      ['b1', ''],
      ['h2', '# ユーザーストーリー'],
      ['s1', '社員として、領収書の写真で申請したい。'],
      ['s2', '  それは紙を保管したり郵送したりしないためだ'],
      ['s3', 'カード · 会話 · 確認'],
      ['b2', ''],
      ['h3', '# 受け入れ基準（Given / When / Then）'],
      ['c1', '鮮明な写真 → 日付と金額が入力される'],
      ['c2', '読めない写真 → 撮り直しを求められる'],
      ['c3', '¥50,000超 → 部長も承認する'],
      ['b3', ''],
      ['h4', '# INVESTチェック'],
      ['i1', '独立 · 交渉可能 · 価値がある'],
      ['i2', '見積もり可能 · 小さい · テスト可能'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', 'ユースケースは流れを示し、ストーリーは切り分け、'],
      ['m2', '  基準はテストできるようにする']
    ]);
    var FLOW = ['社員が「新規申請」を開く', '領収書の写真を撮る', 'システムが日付と金額を読み取る', '社員が費目を選んで申請する', 'システムが確認し、上長に知らせる'];
    var AC = [
      ['鮮明な領収書の写真がある', 'それを申請する', '日付と金額が入力される'],
      ['読めない写真がある', 'それを申請する', '撮り直しを求められる'],
      ['¥50,000を超える金額がある', 'それを申請する', '部長の承認も必要になる']
    ];
    var INV = ['独立（Independent）', '交渉可能（Negotiable）', '価値がある（Valuable）', '見積もり可能（Estimable）', '小さい（Small）', 'テスト可能'];
    check(FLOW.length === 5 && AC.length === 3 && INV.length === 6, 'use-cases-stories');
    var UC = [['申請する', 70], ['申請の状況を見る', 150], ['申請を承認・差し戻す', 250]];
    var html = svg(X.W('l0', 'M 84 92 L 208 95', { marker: 'none' }) + X.W('l1', 'M 84 100 L 208 172', { marker: 'none' }) +
      X.W('l2', 'M 84 268 L 208 275', { marker: 'none' })) +
      X.I('sys', 170, 30, '<span class="bza-sysl">経費アプリ</span>', { w: 290, h: 320, cls: 'bza-sys' }) +
      X.I('emp', 24, 64, '<i></i>社員', { w: 70, cls: 'bza-who blue' }) +
      X.I('mgr', 24, 240, '<i></i>上長', { w: 70, cls: 'bza-who amber' }) +
      UC.map(function (u, k) { return X.I('uc' + k, 210, u[1], u[0], { w: 220, h: 50, cls: 'bza-oval ' + (k === 2 ? 'amber' : 'blue') }); }).join('') +
      X.I('flow', 480, 30, hd('基本フロー · 申請する') + FLOW.map(function (f, k) { return li((k + 1) + '. ' + f); }).join(''), { w: 300, cls: 'bza-box blue' }) +
      X.I('alt', 480, 286, '<b>3a.</b> 写真が読めない → システムが撮り直しを求め、手順2に戻る', { w: 300, cls: 'bza-box red' }) +
      X.I('story', 24, 30, hd('ユーザーストーリー') + '<b>社員として</b>、<br><b>領収書を写真で申請したい</b>。<br><b>それは</b>紙を保管したり郵送したりしないためだ。', { w: 360, cls: 'bza-box purple' }) +
      X.I('ccc', 24, 150, 'カード（短く）· 会話（詳細）· 確認（基準）', { w: 360, cls: 'bza-tag purple' }) +
      AC.map(function (c, k) {
        return X.I('ac' + k, 404, 30 + k * 88, fmt('<b>Given</b> {0}<br><b>When</b> {1}<br><b>Then</b> {2}', c[0], c[1], c[2]), { w: 376, cls: 'bza-box green' });
      }).join('') +
      INV.map(function (v, k) { return X.I('iv' + k, 24 + (k % 3) * 122, 210 + Math.floor(k / 3) * 44, v, { w: 114, cls: 'bza-tag blue' }); }).join('') +
      AC.map(function (c, k) { return X.I('ts' + k, 404 + k * 128, 300, fmt('テスト{0} ✓', k + 1), { w: 120, cls: 'bza-tag green' }); }).join('') +
      X.I('done', 404, 340, '基準3つ → テスト3つ、すべて合格 → ストーリー完了', { w: 376, cls: 'bza-cap' }) +
      moral(X, 'ユースケースは流れを示し、ストーリーは切り分け、基準はテストできるようにする');
    var D = 'sys emp mgr uc0 uc1 uc2', DW = 'l0 l1 l2';
    var P2 = 'story ccc', ACS = names('ac', 3), IVS = names('iv', 6), TS = names('ts', 3);
    S.push({
      level: 'mid', id: 'use-cases-stories', title: 'ユースケース、ユーザーストーリー、受け入れ基準', pillar: '仕様化', file: 'use-cases.md',
      tag: '<b>ユースケース</b>は全体の流れを示し、<b>ユーザーストーリー</b>はそれを切り分け、<b>受け入れ基準</b>は各部分をテストできるようにします。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'u1'), say: '<b>ユースケース</b>は、システム境界の中のアクター（誰が）とその目的（楕円）から始まります。', run: function (a) {
          X.paint(a, D); X.mark(a, 'uc0', '', 'bza-on');
        }, wait: 3600 },
        { line: N.at('u1'), say: '線で各<b>アクター</b>を目的につなぎます。社員は申請と状況確認、上長は承認か差し戻しをします。', run: function (a) {
          X.paint(a, D, DW); X.mark(a, 'uc0', '', 'bza-on');
        }, wait: 3800 },
        { line: N.at('u2'), say: 'どのユースケースにも<b>基本フロー</b>があります。通常の流れを、わかりやすい言葉で1歩ずつ書きます。', run: function (a) {
          X.paint(a, D + ' flow', DW); X.mark(a, 'uc0', 'uc0', 'bza-on');
        }, wait: 4000 },
        { line: N.at('u3'), say: '<b>代替フロー</b>は、うまくいかない場合を扱います。ここでは写真が読めないと手順3が失敗します。', run: function (a) {
          X.paint(a, D + ' flow alt', DW); X.mark(a, 'uc0', 'uc0', 'bza-on');
        }, wait: 3800 },
        { line: N.at('h2', 's1', 's2', 's3'), say: 'アジャイルチームは作業を<b>ユーザーストーリー</b>に切り分けます。誰が、何を、なぜを短いカード1枚に書き、会話で補います。', run: function (a) {
          X.paint(a, P2);
        }, wait: 4000 },
        { line: N.at('h3', 'c1', 'c2', 'c3'), say: 'Given / When / Then形式の<b>受け入れ基準</b>は、ストーリーがいつ完成したかを正確に示します。うまくいかない場合も含めます。', run: function (a) {
          X.paint(a, P2 + ' ' + ACS);
        }, wait: 4200 },
        { line: N.at('h4', 'i1', 'i2'), say: '良いストーリーは<b>INVEST</b>チェックに通ります。独立、交渉可能、価値がある、見積もり可能、小さい、テスト可能です。', run: function (a) {
          X.paint(a, P2 + ' ' + ACS + ' ' + IVS);
        }, wait: 4000 },
        { line: N.at('c1', 'c2', 'c3'), say: '各基準が<b>テスト</b>になります。3つとも合格すればストーリーは完了。「完了」の意味で揉めません。', run: function (a) {
          X.paint(a, P2 + ' ' + ACS + ' ' + IVS + ' ' + TS + ' done');
        }, wait: 4000 },
        { line: N.at('h5', 'm1', 'm2'), say: '両方使いましょう。<b>ユースケース</b>は全体像を保ち、ストーリーは少しずつ届け、基準がそれぞれを証明します。', run: function (a) {
          X.paint(a, P2 + ' ' + ACS + ' ' + IVS + ' ' + TS + ' done moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'elicitation': {
      facts: [
        ['エリシテーション', '人、文書、システムからニーズを引き出すこと'],
        ['観察', '実際の仕事を見ること（ジョブシャドウイングとも言う）。人が忘れる手順が見つかる'],
        ['アンケートの回答率', '回答数 ÷ 依頼した人数：96 ÷ 240 = 40%'],
        ['フィードバック（プレイバック）', 'セッションの直後に、自分の理解を返して確認してもらうこと']
      ],
      pitfalls: ['マネージャーへのインタビューだけに頼る。', '自分の考えを確かめるだけの誘導質問。', 'メモの確認まで時間が空き、双方が細部を忘れる。'],
      uses: ['プロジェクト開始時の調査（ディスカバリー）。', '自動化する前のプロセスの確認。', '多くの拠点やチームからアンケートでニーズを集める。'],
      interview: [
        { q: 'インタビューの答えと観察結果が食い違います。どちらを信じますか？', a: 'どちらも鵜呑みにしません。観察は何が起きているかを、インタビューは意図と理由を示します。食い違いを本人たちに戻し、理由を探ります。' },
        { q: 'アンケートが向かないのはどんなときですか？', a: '理由や具体例、詳細が必要なとき、または対象が少人数のときです。アンケートで得られるのは広さと数字で、深さではありません。' }
      ]
    },
    'process-modeling': {
      facts: [
        ['現状 / あるべき姿', '今日のプロセス / 設計した将来のプロセス'],
        ['スイムレーン', '役割やシステムごとの帯で、各タスクを誰がやるかを示す'],
        ['BPMN', 'Business Process Model and Notation。OMGの標準（ISO/IEC 19510でもある）'],
        ['リードタイムと作業時間', '端から端までの経過時間と実作業の時間。差の大半は待ち']
      ],
      pitfalls: ['実際ではなく公式のプロセスをモデル化する。', '悪いプロセスを直さずに自動化する。', '1ページに詳細を詰め込みすぎる：階層に分ける。'],
      uses: ['システム導入前にムダや受け渡しを見つける。', '変更の範囲を関係者と合意する。', 'あるべき姿のフローで新人を教育する。'],
      interview: [
        { q: '置き換えるのに、なぜ現状をモデル化するのですか？', a: '今日の仕事に隠れたルールや例外を理解し、基準値を測り、自動化ではなく削除できる手順を見つけるためです。' },
        { q: 'ゲートウェイは何を示しますか？', a: '流れの中の判断や分岐です。たとえば「規程内？」で、「はい」と「いいえ」の道に分かれます。' }
      ]
    },
    'use-cases-stories': {
      facts: [
        ['ユースケース', 'システムに対するアクターの目的。基本フローと代替フローを持つ'],
        ['ユーザーストーリー', '〜として、〜したい、それは〜のためだ：価値の小さな切れ端'],
        ['3つのC', 'カード、会話、確認：ストーリーはカード以上のもの'],
        ['INVEST', '独立、交渉可能、価値がある、見積もり可能、小さい、テスト可能']
      ],
      pitfalls: ['「〜のため」がないストーリー：理由が失われる。', '受け入れ基準を開発の後に書く。', 'うまくいく場合の基準だけ：失敗や上限がテストされない。'],
      uses: ['スクラムチームでのバックログ作成。', '全体像が必要な複雑なフローや契約にはユースケース。', '自動テストになる受け入れ基準。'],
      interview: [
        { q: 'ユースケースとユーザーストーリー、どちらを選びますか？', a: '両方を併用できます。ユースケースは完全な流れと例外を示し、ストーリーはそれを小さく分けて1つずつ作りテストします。' },
        { q: '良い受け入れ基準の条件は何ですか？', a: '具体的でテストでき、1つの振る舞いを扱い、上限やエラーなどの境界ケースを含むことです。' }
      ]
    }
  });
})();
