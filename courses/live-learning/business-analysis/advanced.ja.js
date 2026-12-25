/* Business Analysis & Requirements track: Advanced lessons (level 'adv').
 * 7. Prioritising with MoSCoW · 8. Traceability and change impact · 9. Business rules and decision tables.
 * Client: Aozora Logistics (fictional), release 1 of the expense app.
 * Stage is 800 x 450 px. Notes panel; steps find note lines by fixed keys. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: advanced.css). */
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

  /* ======================= 7. Prioritising with MoSCoW ======================= */
  (function () {
    var X = stage('bza-m-');
    var N = notes('prioritization', [
      ['h1', '# リリース1のMoSCoW · 容量40人日'],
      ['k1', 'Must：これがないとリリースできない'],
      ['k2', 'Should：重要だが回避策がある'],
      ['k3', 'Could：時間があれば入れたい'],
      ['k4', 'Won’t（今回は）：合意して記録する'],
      ['b1', ''],
      ['h2', '# 1回目：ほぼすべてがMust'],
      ['f1', 'Must 34日 = 容量の85% · 要望の合計は50日'],
      ['f2', '目安（DSDM）：Mustは工数の約60%まで'],
      ['b2', ''],
      ['h3', '# Mustを1つずつ確かめる'],
      ['t1', '「これがなければリリースを延期しますか？」'],
      ['t2', 'プッシュ通知・ダッシュボード → Should · AI → Won’t'],
      ['b3', ''],
      ['h4', '# 結果'],
      ['r1', 'Must 22（55%）· Should 12 · Could 6 = 40'],
      ['r2', 'Mustが20%遅れ → 26.4 + 12 = 38.4、Couldを外す'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', 'Mustを小さく保てば期日を守れる']
    ]);
    var BK = [['Must（必須）', 'これがないとリリースできない', 'red'], ['Should（重要）', '重要だが回避策がある', 'amber'], ['Could（あれば良い）', '時間があれば入れたい', 'blue'], ['Won’t（今回はやらない）', '今回は対象外、記録する', 'gray']];
    /* [item, person-days, first-pass bucket, final bucket] */
    var IT = [
      ['社員IDでログイン', 4, 0, 0], ['領収書の写真送信', 6, 0, 0], ['規程ルールのチェック', 5, 0, 0], ['上長の承認', 4, 0, 0],
      ['会計システムへの出力', 3, 0, 0], ['承認者へのプッシュ通知', 4, 0, 1], ['経費ダッシュボード', 8, 0, 1],
      ['ダークモード', 2, 2, 2], ['PDFレポート出力', 4, 2, 2], ['AIによる費目の提案', 10, 1, 3]
    ];
    var CAP = 40, LIMIT = 0.6;
    var tot = function (pass, b) { return sum(IT.filter(function (t) { return t[pass] === b; }).map(function (t) { return t[1]; })); };
    var F = [0, 1, 2, 3].map(function (b) { return tot(2, b); }), G = [0, 1, 2, 3].map(function (b) { return tot(3, b); });
    var F_PCT = Math.round(100 * F[0] / CAP), G_PCT = Math.round(100 * G[0] / CAP), OVER = Math.round(G[0] * 1.2 * 10) / 10;
    check(F.join() === '34,10,6,0' && G.join() === '22,12,6,10' && F_PCT === 85 && G_PCT === 55 && G[0] + G[1] + G[2] === CAP &&
      OVER === 26.4 && OVER + G[1] <= CAP && CAP * LIMIT === 24, 'prioritization');
    var BX = function (b) { return 20 + b * 192; };
    var LIST = IT.map(function (t, k) { return { x: 40 + (k % 2) * 370, y: 46 + Math.floor(k / 2) * 52 }; });
    var place = function (pass) {
      var n = [0, 0, 0, 0];
      return IT.map(function (t) { var b = t[pass]; return { x: BX(b) + 7, y: 92 + 30 * n[b]++ }; });
    };
    var P1 = place(2), P2 = place(3);
    var PX = 15, BY = 344;
    var html =
      BK.map(function (b, k) { return X.I('bk' + k, BX(k), 30, b[0] + '<small>' + b[1] + '</small>', { w: 184, h: 292, cls: 'bza-col ' + b[2] }); }).join('') +
      IT.map(function (t, k) { return X.I('c' + k, LIST[k].x, LIST[k].y, '', { w: 340, cls: 'bza-card gray' }); }).join('') +
      X.I('capt', 20, 330, fmt('リリース1の容量：<b>{0}人日</b>', CAP), { w: 760, cls: 'bza-cap bza-ctrt' }) +
      X.I('sM', 20, BY, '', { w: 10, h: 26, cls: 'bza-bar red' }) +
      X.I('sS', 30, BY, '', { w: 10, h: 26, cls: 'bza-bar amber' }) +
      X.I('sC', 40, BY, '', { w: 10, h: 26, cls: 'bza-bar blue' }) +
      X.I('l60', 20 + CAP * LIMIT * PX, BY - 4, '<span>60%</span>', { w: 2, h: 34, cls: 'bza-line' }) +
      X.I('lcap', 20 + CAP * PX, BY - 4, '<span>40日</span>', { w: 2, h: 34, cls: 'bza-line' }) +
      X.I('tq', 470, 300, '「これがなければリリースを延期しますか？」', { w: 310, cls: 'bza-tag purple' }) +
      X.I('wont', 410, 332, 'Won’t = リリース1には入れない。理由を添えて記録するので、毎週同じ要望が蒸し返されません。', { w: 376, cls: 'bza-box gray' }) +
      X.I('risk', 20, 332, fmt('Mustが20%遅れた場合：{0} + {1} = {2}日 ≤ {3}。まずCouldを外します。', OVER, G[1], Math.round((OVER + G[1]) * 10) / 10, CAP), { w: 374, cls: 'bza-box amber' }) +
      moral(X, 'Mustを小さく保てば期日を守れる');
    var cards = function (a, mode) {
      IT.forEach(function (t, k) {
        var p = mode === 'list' ? LIST[k] : mode === 'first' ? P1[k] : P2[k];
        var b = mode === 'list' ? -1 : mode === 'first' ? t[2] : t[3];
        a.move(X.id('c' + k), p.x, p.y);
        a.css(X.id('c' + k), 'width', (mode === 'list' ? 340 : 170) + 'px');
        a.text(X.id('c' + k), fmt('{0} <small>{1}日</small>', t[0], t[1]));
        X.tone(a, 'c' + k, b < 0 ? 'gray' : BK[b][2]);
      });
    };
    /* capacity bar: widths in person-days for Must, Should, Could */
    var bar = function (a, w) {
      var x = 20;
      ['sM', 'sS', 'sC'].forEach(function (id, k) {
        a.move(X.id(id), x, BY); a.css(X.id(id), 'width', Math.max(w[k] * PX, 2) + 'px');
        a.text(X.id(id), w[k] ? String(w[k]) : '');
        x += w[k] * PX;
      });
    };
    var BKS = names('bk', 4), CS = names('c', IT.length), BAR = 'sM sS sC l60 lcap';
    S.push({
      level: 'adv', id: 'prioritization', title: 'MoSCoWで優先順位をつける', pillar: '優先順位', file: 'moscow.md',
      tag: '要求を<b>Must・Should・Could・Won’t</b>に分け、期日を守れるようMustを小さく保ちます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1'), say: 'リリース1の容量は<b>40人日</b>。候補は10項目で、合計50日分あります。', run: function (a) {
          X.paint(a, CS); cards(a, 'list');
        }, wait: 3600 },
        { line: N.at('k1', 'k2', 'k3', 'k4'), say: '<b>MoSCoW</b>は4つの箱です。Mustは「ないとリリースできない」、Won’tは「今回はやらないと合意した」ものです。', run: function (a) {
          X.paint(a, BKS + ' capt');
        }, wait: 4000 },
        { line: N.at('h2'), say: '関係者との1回目の仕分けでは<b>Mustが7つ</b>。誰もが自分の要望を「不可欠」と考えます。', run: function (a) {
          X.paint(a, BKS + ' ' + CS); cards(a, 'first');
        }, wait: 3600 },
        { line: N.at('f1', 'f2'), say: 'Mustが40日中34日、<b>85%</b>を占めます。DSDMの目安はMust約60%で、想定外に備える余裕を残します。', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' ' + BAR); cards(a, 'first'); bar(a, F.slice(0, 3)); X.tone(a, 'sM', 'red');
        }, wait: 4200 },
        { line: N.at('h3', 't1'), say: 'Mustはすべて1つの質問で確かめます。<b>「これがなければリリースを延期しますか？」</b>', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' tq'); cards(a, 'first'); a.flash(X.id('tq'));
        }, wait: 3800 },
        { line: N.at('t2'), say: 'プッシュ通知とダッシュボードには回避策があるので<b>Should</b>へ。AIの提案はWon’tに移します。', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' tq'); cards(a, 'final');
        }, wait: 4000 },
        { line: N.at('h4', 'r1'), say: 'これでMustは22日、<b>55%</b>。Must + Should + Couldでちょうど40日になります。', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' ' + BAR); cards(a, 'final'); bar(a, G.slice(0, 3)); X.tone(a, 'sM', 'green');
        }, wait: 4000 },
        { line: N.at('k4', 'r2'), say: '<b>Won’t</b>はすべて理由と一緒に記録します。Mustが20%遅れても、Couldを外せば期日を守れます。', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' wont risk'); cards(a, 'final');
        }, wait: 4400 },
        { line: N.at('h5', 'm1'), say: '優先順位の目的は<b>期日</b>です。Mustを小さくし、ShouldとCouldで余裕を持たせればチームは届けられます。', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' ' + BAR + ' moral'); cards(a, 'final'); bar(a, G.slice(0, 3)); X.tone(a, 'sM', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 8. Traceability and change impact ======================= */
  (function () {
    var X = stage('bza-t-');
    var N = notes('traceability', [
      ['h1', '# 要求トレーサビリティマトリクス（RTM）'],
      ['r1', '目的 → 要求 → 設計 → テスト'],
      ['r2', 'どの要求も目的までさかのぼれる'],
      ['r3', 'そして設計とテストへつながる'],
      ['b1', ''],
      ['h2', '# カバレッジ'],
      ['c1', 'R4の出力にテストなし → 4件中3件 = 75%'],
      ['c2', 'T6を追加 → 4件中4件 = 100%'],
      ['b2', ''],
      ['h3', '# 変更要求 CR-07'],
      ['x1', '承認上限 ¥50,000 → ¥30,000'],
      ['x2', 'リンクをたどる：R3 → S4 → T4、T5'],
      ['x3', '影響：4項目 · 見積もり3日'],
      ['b3', ''],
      ['h4', '# 変更管理'],
      ['d1', 'オーナーが判断 · ベースライン v1.0 → v1.1 · RTMを更新'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', 'リンクがあれば「何が壊れる？」にすぐ答えられる']
    ]);
    var RQ = [['R1', '写真で申請'], ['R2', '規程チェック'], ['R3', '承認上限 ¥50,000'], ['R4', '会計システムへの出力']];
    /* [id, design item / story, requirement index] */
    var DS = [['S1', '写真の撮影', 0], ['S2', '日付と金額の読み取り', 0], ['S3', '規程ルールエンジン', 1], ['S4', '承認ルート', 2], ['S5', '会計用CSV出力', 3]];
    /* [id, test, design index] */
    var TS = [['T1', '写真を保存', 0], ['T2', '項目を読取', 1], ['T3', 'ルール該当', 2], ['T4', '上限以下', 3], ['T5', '上限超え', 3], ['T6', 'CSV一致', 4]];
    var covered = function (nTests) {
      return RQ.filter(function (r, ri) {
        return TS.slice(0, nTests).some(function (t) { return DS[t[2]][2] === ri; });
      }).length;
    };
    var COV5 = covered(5), COV6 = covered(6);
    var IMPACT = ['r2', 'd3', 't3', 't4'];
    check(COV5 === 3 && COV6 === 4 && Math.round(100 * COV5 / RQ.length) === 75 && IMPACT.length === 4 &&
      TS.filter(function (t) { return t[2] === 3; }).length === 2, 'traceability');
    var RY = function (k) { return 44 + k * 76; }, DY = function (k) { return 36 + k * 60; }, TY = function (k) { return 36 + k * 50; };
    var GOAL = { x: 20, y: 130, w: 150, h: 70 };
    var html = svg(
      RQ.map(function (r, k) { return X.W('wg' + k, 'M 170 165 L 198 ' + (RY(k) + 20), { marker: 'none' }); }).join('') +
      DS.map(function (d, k) { return X.W('wr' + k, 'M 370 ' + (RY(d[2]) + 20) + ' L 398 ' + (DY(k) + 16), { marker: 'none' }); }).join('') +
      TS.map(function (t, k) { return X.W('wd' + k, 'M 570 ' + (DY(t[2]) + 16) + ' L 598 ' + (TY(k) + 14), { marker: 'none' }); }).join('')) +
      ['目的', '要求', '設計 / ストーリー', 'テスト'].map(function (h, k) { return X.I('h' + k, [20, 200, 400, 600][k], 8, h, { w: 170, cls: 'bza-cap' }); }).join('') +
      X.I('goal', GOAL.x, GOAL.y, '<b>BO-1</b><small>3日以内に精算する</small>', { w: GOAL.w, h: GOAL.h, cls: 'bza-box bza-ctr purple' }) +
      RQ.map(function (r, k) { return X.I('r' + k, 200, RY(k), '<b>' + r[0] + '</b> ' + r[1], { w: 170, h: 40, cls: 'bza-card blue' }); }).join('') +
      DS.map(function (d, k) { return X.I('d' + k, 400, DY(k), '<b>' + d[0] + '</b> ' + d[1], { w: 170, h: 32, cls: 'bza-card green' }); }).join('') +
      TS.map(function (t, k) { return X.I('t' + k, 600, TY(k), '<b>' + t[0] + '</b> ' + t[1], { w: 180, h: 28, cls: 'bza-card amber' }); }).join('') +
      X.I('gap', 200, 352, 'R4にテストがない', { w: 170, cls: 'bza-tag red' }) +
      X.I('cov', 20, 240, '', { w: 150, cls: 'bza-box bza-ctr gray' }) +
      X.I('cr', 20, 344, hd('CR-07 · 経理部から') + '承認上限を¥50,000から¥30,000に変更します。', { w: 360, cls: 'bza-box red' }) +
      X.I('imp', 400, 344, '影響：要求1件、設計1件、テスト2件 · 見積もり3日', { w: 380, cls: 'bza-box amber' }) +
      X.I('dec', 400, 344, 'オーナーが承認 · ベースライン v1.0 → v1.1 · RTMを更新', { w: 380, cls: 'bza-box green' }) +
      moral(X, 'リンクがあれば「何が壊れる？」にすぐ答えられる');
    var HD = names('h', 4), RS = names('r', 4), DSS = names('d', 5), T5 = names('t', 5), T6 = names('t', 6);
    var WG = names('wg', 4), WR = names('wr', 5), WD5 = names('wd', 5), WD6 = names('wd', 6);
    var cov = function (a, n, ok) {
      a.text(X.id('cov'), fmt('<div class="bza-big">{0}%<small>要求{2}件中{1}件をテスト済み</small></div>', Math.round(100 * n / RQ.length), n, RQ.length));
      X.tone(a, 'cov', ok ? 'green' : 'red');
    };
    var hot = function (a, on) {
      X.mark(a, RS + ' ' + DSS + ' ' + T6, on ? IMPACT.join(' ').replace('r2', 'r2') : '', 'bza-hot');
      X.mark(a, 'wr3 wd3 wd4', on ? 'wr3 wd3 wd4' : '', 'bza-hw');
    };
    S.push({
      level: 'adv', id: 'traceability', title: 'トレーサビリティと変更の影響', pillar: 'トレーサビリティ', file: 'traceability.md',
      tag: 'すべての要求を目的にさかのぼり、設計とテストへつなげます。抜けや変更の影響が<b>見える</b>ようになります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'r1', 'r2'), say: '<b>トレーサビリティマトリクス</b>は、各要求をそれが役立つビジネス目的に結びつけます。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS, WG); hot(a, false);
        }, wait: 3600 },
        { line: N.at('r3'), say: '前方へのリンクは、各要求をそれを実現する<b>設計項目</b>やストーリーにつなぎます。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS, WG + ' ' + WR); hot(a, false);
        }, wait: 3600 },
        { line: N.at('r3'), say: 'さらに各設計項目を、それを証明する<b>テスト</b>へ。目的から証明までが1本につながります。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T5, WG + ' ' + WR + ' ' + WD5); hot(a, false);
        }, wait: 3600 },
        { line: N.at('h2', 'c1'), say: 'リンクをたどると<b>抜け</b>が見えます。会計出力にテストがありません。カバレッジは4件中3件、75%です。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T5 + ' gap cov', WG + ' ' + WR + ' ' + WD5); hot(a, false); cov(a, COV5, false);
          X.mark(a, RS, 'r3', 'bza-bad');
        }, wait: 4000 },
        { line: N.at('c2'), say: 'テストT6を追加すると、すべての要求がカバーされます。<b>100%</b>です。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov', WG + ' ' + WR + ' ' + WD6); hot(a, false); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 3400 },
        { line: N.at('h3', 'x1'), say: '2週間後、経理部が<b>CR-07</b>を出します。承認上限を¥50,000から¥30,000に下げたいという要望です。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov cr', WG + ' ' + WR + ' ' + WD6); hot(a, false); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad'); a.flash(X.id('r2'));
        }, wait: 3800 },
        { line: N.at('x2', 'x3'), say: '<b>影響分析</b>はリンクをたどります。R3 → S4 → T4とT5。変わるのは4項目で、作業と再テストで約3日です。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov cr imp', WG + ' ' + WR + ' ' + WD6); hot(a, true); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 4400 },
        { line: N.at('h4', 'd1'), say: 'オーナーが<b>変更管理</b>を通して承認します。ベースラインはv1.1になり、マトリクスも更新されます。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov cr dec', WG + ' ' + WR + ' ' + WD6); hot(a, true); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 4000 },
        { line: N.at('h5', 'm1'), say: 'リンクがないと「これを変えたら何が壊れる？」に何日も推測が続きます。リンクがあれば<b>数分</b>です。', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov moral', WG + ' ' + WR + ' ' + WD6); hot(a, false); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 9. Business rules and decision tables ======================= */
  (function () {
    var X = stage('bza-d-');
    var N = notes('business-rules', [
      ['h1', '# 文章に隠れたルール'],
      ['p1', '「経費精算には領収書が必要。規程外の申請は'],
      ['p2', '  経理へ。¥50,000を超える場合は部長も承認する。」'],
      ['b1', ''],
      ['h2', '# デシジョンテーブル'],
      ['d1', '条件：領収書あり？ 規程内？ ¥50,000超？'],
      ['d2', 'アクション：差し戻し · 経理確認 · 上長 · 部長'],
      ['d3', 'はい/いいえの条件3つ → 2 × 2 × 2 = 8列'],
      ['b2', ''],
      ['h3', '# 「–」（どちらでもよい）でまとめる'],
      ['s1', '8列 → 4ルール（4 + 2 + 1 + 1 = 8をカバー）'],
      ['s2', 'テスト：¥12,000 → ルール3 · ¥80,000 → ルール4'],
      ['s3', '  · ¥5,000、領収書なし → ルール1'],
      ['b3', ''],
      ['h4', '# 抜けを発見'],
      ['g1', '規程外かつ¥50,000超：部長の承認も必要？'],
      ['g2', 'ルールのオーナーに聞く。推測しない'],
      ['b4', ''],
      ['h5', '# ルールカタログ'],
      ['c1', 'BR-04 · オーナー：経理部 · 出典：規程 v3 §4'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['m1', '表にするとルールは完全でテストできる']
    ]);
    var COND = ['領収書あり？', '規程内？', '¥50,000超？'];
    var ACT = ['社員に差し戻し', '経理が確認', '上長が承認', '部長も承認'];
    /* the rule as code: returns the action indexes */
    var decide = function (r, p, o) { return !r ? [0] : !p ? [1] : o ? [2, 3] : [2]; };
    var FULL = [];
    [1, 0].forEach(function (r) { [1, 0].forEach(function (p) { [1, 0].forEach(function (o) { FULL.push([r, p, o]); }); }); });
    /* simplified rules: condition values (1, 0 or -1 = does not matter) */
    var RULES = [[0, -1, -1], [1, 0, -1], [1, 1, 0], [1, 1, 1]];
    var covers = function (rule) { return rule.filter(function (v) { return v < 0; }).length; };
    var SPAN = RULES.map(function (r) { return Math.pow(2, covers(r)); });
    var match = function (c) { for (var k = 0; k < RULES.length; k++) if (RULES[k].every(function (v, i) { return v < 0 || v === c[i]; })) return k; return -1; };
    /* [amount in yen, receipt, within policy] */
    var CLAIMS = [[12000, 1, 1], [80000, 1, 1], [5000, 0, 1]];
    var HIT = CLAIMS.map(function (c) { return match([c[1], c[2], c[0] > 50000 ? 1 : 0]); });
    check(FULL.length === 8 && sum(SPAN) === 8 && SPAN.join() === '4,2,1,1' && HIT.join() === '2,3,0' &&
      FULL.every(function (c) { var k = match(c); return k >= 0 && decide(c[0], c[1], c[2]).join() === decide(RULES[k][0], RULES[k][1] < 0 ? 1 : RULES[k][1], RULES[k][2] < 0 ? 0 : RULES[k][2]).join(); }), 'business-rules');
    var yn = function (v) { return v < 0 ? '–' : v ? '<span class="bza-y">Y</span>' : '<span class="bza-n">N</span>'; };
    /* table html: cols = list of condition vectors; acts = true to fill actions; hl = highlighted column indexes */
    var table = function (cols, acts, hl, simple) {
      var cell = function (k, inner) { return '<td' + (hl.indexOf(k) >= 0 ? ' class="bza-hl"' : '') + '>' + inner + '</td>'; };
      var head = '<tr><th class="bza-l"></th>' + cols.map(function (c, k) { return '<th' + (hl.indexOf(k) >= 0 ? ' class="bza-hl"' : '') + '>' + (k + 1) + '</th>'; }).join('') + '</tr>';
      var cond = COND.map(function (t, i) { return '<tr><td class="bza-l">' + t + '</td>' + cols.map(function (c, k) { return cell(k, yn(c[i])); }).join('') + '</tr>'; }).join('');
      var act = ACT.map(function (t, j) {
        return '<tr><td class="bza-l"><b>' + t + '</b></td>' + cols.map(function (c, k) {
          var on = decide(c[0], c[1] < 0 ? 1 : c[1], c[2] < 0 ? 0 : c[2]).indexOf(j) >= 0;
          return cell(k, acts && on ? '✓' : '');
        }).join('') + '</tr>';
      }).join('');
      return '<table class="bza-tbl">' + head + cond + act + '</table>' + (simple ? '' : '');
    };
    var html =
      X.I('txt', 20, 30, '「経費精算には領収書が必要。規程外の申請は経理へ回す。¥50,000を超える場合は部長も承認する。」<small>経費規程 v3、第4節</small>', { w: 560, cls: 'bza-box gray' }) +
      X.I('cc', 20, 130, hd('条件') + COND.map(function (c) { return li(c); }).join(''), { w: 270, cls: 'bza-box blue' }) +
      X.I('ca', 310, 130, hd('アクション') + ACT.map(function (c) { return li(c); }).join(''), { w: 270, cls: 'bza-box green' }) +
      X.I('tbl', 20, 30, '', { w: 560, cls: 'bza-box bza-tblbox gray' }) +
      X.I('cnt', 600, 30, '', { w: 180, cls: 'bza-box bza-ctr purple' }) +
      CLAIMS.map(function (c, k) {
        return X.I('cl' + k, 600, 150 + k * 62, fmt('<b>{0}</b> · {1}<small>→ ルール{2}</small>', yen(c[0]), c[1] ? '領収書あり' : '領収書なし', HIT[k] + 1), { w: 180, cls: 'bza-box amber' });
      }).join('') +
      X.I('gapq', 600, 150, hd('抜け？') + '規程外<b>かつ</b>¥50,000超：部長はそれでも確認する必要がある？', { w: 180, cls: 'bza-box red' }) +
      X.I('ask', 600, 290, 'ルールのオーナー（経理部）に聞く。推測しない。', { w: 180, cls: 'bza-tag red' }) +
      X.I('cat', 20, 300, hd('ルールカタログ · BR-04') + '¥50,000を超える申請は部長の承認も必要。<small>オーナー：経理部 · 出典：経費規程 v3 §4 · 利用先：承認ルート</small>', { w: 560, cls: 'bza-box purple' }) +
      moral(X, '表にするとルールは完全でテストできる');
    var tbl = function (a, cols, acts, hl) { a.text(X.id('tbl'), table(cols, acts, hl)); };
    var cnt = function (a, big, small) { a.text(X.id('cnt'), '<div class="bza-big">' + big + '<small>' + small + '</small></div>'); };
    var RET = [4, 5, 6, 7];
    S.push({
      level: 'adv', id: 'business-rules', title: 'ビジネスルールとデシジョンテーブル', pillar: 'ルール', file: 'decision-table.md',
      tag: 'ルールを文章から<b>デシジョンテーブル</b>に取り出し、どの組み合わせにも答えとテストを持たせます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'p1', 'p2'), say: '経費規程は承認ルールを<b>文章</b>で書いています。読みやすいですが、すべてのケースをカバーしているでしょうか？', run: function (a) {
          X.paint(a, 'txt');
        }, wait: 3600 },
        { line: N.at('h2', 'd1', 'd2'), say: '<b>条件</b>（はい/いいえで答える問い）と<b>アクション</b>（何が起きるか）を取り出します。', run: function (a) {
          X.paint(a, 'txt cc ca');
        }, wait: 3800 },
        { line: N.at('d3'), say: 'はい/いいえの条件が3つなら、2 × 2 × 2 = <b>8通りの組み合わせ</b>。それぞれが1列になります。', run: function (a) {
          X.paint(a, 'tbl cnt'); tbl(a, FULL, false, []); cnt(a, '8', '通りの組み合わせ');
        }, wait: 3800 },
        { line: N.at('d2'), say: 'すべての列にアクションを埋めます。5〜8列はどれも<b>差し戻し</b>。領収書がなければ、ほかの条件は関係ありません。', run: function (a) {
          X.paint(a, 'tbl cnt'); tbl(a, FULL, true, RET); cnt(a, '8', '通りの組み合わせ');
        }, wait: 4000 },
        { line: N.at('h3', 's1'), say: '<b>「–」</b>（どちらでもよい）でまとめると、8列が4ルールになり、8ケースすべてを今もカバーします。', run: function (a) {
          X.paint(a, 'tbl cnt'); tbl(a, RULES, true, []); cnt(a, '4', 'ルール · 4 + 2 + 1 + 1 = 8');
        }, wait: 4000 },
        { line: N.at('s2', 's3'), say: 'どの申請も<b>ちょうど1つ</b>のルールに当てはまります。領収書付きの¥80,000はルール4：上長と部長です。', run: function (a) {
          X.paint(a, 'tbl cnt cl0 cl1 cl2'); tbl(a, RULES, true, [3]); cnt(a, '4', 'ルール · 4 + 2 + 1 + 1 = 8');
        }, wait: 4000 },
        { line: N.at('h4', 'g1', 'g2'), say: '表は文章が隠していた<b>疑問</b>も明らかにします。ルール2は金額を見ていません。経理部の意図どおりでしょうか？', run: function (a) {
          X.paint(a, 'tbl cnt gapq ask'); tbl(a, RULES, true, [1]); cnt(a, '4', 'ルール · 4 + 2 + 1 + 1 = 8');
        }, wait: 4200 },
        { line: N.at('h5', 'c1'), say: 'ルールは<b>ルールカタログ</b>に1回だけ、オーナーと出典を付けて、プロセスとは別に保管します。変更は1か所で済みます。', run: function (a) {
          X.paint(a, 'tbl cnt cat'); tbl(a, RULES, true, [3]); cnt(a, '4', 'ルール · 4 + 2 + 1 + 1 = 8');
        }, wait: 4200 },
        { line: N.at('h6', 'm1'), say: 'デシジョンテーブルは<b>完全</b>（どのケースにも答えがある）で、各列がそのままテストになります。', run: function (a) {
          X.paint(a, 'tbl cnt cat moral'); tbl(a, RULES, true, []); cnt(a, '4', 'ルール · 4 + 2 + 1 + 1 = 8');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prioritization': {
      facts: [
        ['MoSCoW', 'Must・Should・Could・Won’t（今回は）。DSDM発祥で、今はアジャイルチームで広く使われる'],
        ['Must', 'ないとリリースが無意味・違法・危険になる。回避策がない'],
        ['60%の目安', 'DSDMはMustを工数の約60%以内にするよう勧めている'],
        ['ほかの手法', '価値×工数のグリッド、重み付けスコア、狩野モデル、遅延コスト']
      ],
      pitfalls: ['すべてにMustのラベルを付け、ラベルが意味を失う。', '容量の確認がない：工数の数字なしで優先順位を決める。', 'Won’tの項目を記録せず、毎週同じ要望が戻ってくる。'],
      uses: ['期日が決まったリリースの計画。', '複数の関係者グループとのスコープ交渉。', '作業が遅れたときに何を外すかの判断。'],
      interview: [
        { q: '関係者が「全部Mustだ」と譲りません。どうしますか？', a: '各項目を「これがなければリリースを延期するか？」で確かめ、容量バーを見せます。テストに通らない項目には回避策か後のリリースを提案します。' },
        { q: 'なぜMustを工数の約60%以下に抑えるのですか？', a: '見積もりは不確かだからです。ShouldとCouldが予備になり、Mustが超過したらそれを外せば期日を守れます。' }
      ]
    },
    'traceability': {
      facts: [
        ['RTM', '要求トレーサビリティマトリクス：目的・要求・設計・テストのつながり'],
        ['後方トレース', '要求 → 目的：なぜこれが存在するのか？'],
        ['前方トレース', '要求 → 設計 → テスト：作られ、証明されたか？'],
        ['ベースライン', '承認され、版管理された要求の集まり。変更は変更管理を通す']
      ],
      pitfalls: ['監査のために一度作り、その後更新されないマトリクス。', '細かすぎる単位でトレースし、維持コストが効果を上回る。', '廊下での立ち話で変更を受け、変更管理を通さない。'],
      uses: ['変更要求の影響分析。', '本番稼働前のテストカバレッジの提示。', '規制のある業務（金融・医療・安全）の監査。'],
      interview: [
        { q: '変更要求の影響をどう見積もりますか？', a: '変更する要求からトレースリンクをたどり、設計項目・テスト・文書・インターフェースを洗い出します。変わるものを数え、それぞれ見積もり、再テストの時間を加えます。' },
        { q: '後方トレースのない要求から何がわかりますか？', a: '合意されたどの目的にも役立っていない可能性があります。誰がなぜ必要なのか聞きます。過剰品質（ゴールドプレーティング）かもしれません。' }
      ]
    },
    'business-rules': {
      facts: [
        ['ビジネスルール', 'ビジネスを定義または制約する決まり。持ち主はビジネス側'],
        ['デシジョンテーブル', '条件 × アクション。各列が1つの組み合わせ'],
        ['組み合わせ', 'はい/いいえの条件がn個なら2ⁿ列'],
        ['DMN', 'Decision Model and Notation。デシジョンテーブルと意思決定モデルのOMG標準']
      ],
      pitfalls: ['ルールを多くの画面やプログラムにコピーし、変更がどこかで漏れる。', '抜けたケースをオーナーに聞かずに推測する。', 'ルールが重なり、1つのケースが2つの答えに当てはまる。'],
      uses: ['承認・価格・割引・資格判定のロジック。', 'テスト設計：1列につき1テスト。', '業務担当者が更新できるルールエンジン。'],
      interview: [
        { q: 'なぜビジネスルールをプロセスモデルと分けるのですか？', a: 'ルールはフローより頻繁に変わるからです。1つのカタログにまとめれば、ルールの変更は1回で済み、プロセスは安定したままです。' },
        { q: 'デシジョンテーブルが完全かどうか、どう確かめますか？', a: 'ケースを数えます。「どちらでもよい」がk個のルールは2ᵏケースをカバーし、合計が重なりなく2ⁿになる必要があります。' }
      ]
    }
  });
})();
