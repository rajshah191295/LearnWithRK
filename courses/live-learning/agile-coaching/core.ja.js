/* Agile Coaching & Scrum Master track: Foundations lessons (level 'core'): Scrum on one page, the Scrum Master's
 * stances, empiricism. This file also defines the small stage kit (window.TAGILECOACH) the other level files use;
 * it loads first. Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by key
 * (K.notes), so translated notes stay aligned. Every step paints its full end state (L.show shows exactly the
 * listed items and hides the rest), so a deep link lands on the same picture as playback.
 * Every number on stage comes from fixed data with checks that throw if it drifts.
 * People, teams and companies are fictional. Every class and id starts with tagilecoach- (CSS: core.css). */
(function () {
  'use strict';

  /* ======================= the stage kit ======================= */
  var K = window.TAGILECOACH = window.TAGILECOACH || {};
  K.TONES = 'gray blue green red amber purple';
  K.sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; at('key', ...) -> line index (or array) */
  K.notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key missing: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  K.FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tagilecoach-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tagilecoach-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tagilecoach-eye" cx="27" cy="18.5" r="1.8"/><circle class="tagilecoach-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tagilecoach-mo" d="M26.5 26 Q32 29.5 37.5 26"/></svg>';
  /* one lesson's items: short keys, all toggled through show() */
  K.lesson = function (pre) {
    var P = 'tagilecoach-' + pre + '-', all = [], wires = [];
    var L = {
      id: function (k) { return P + k; },
      ids: function (keys) { return keys.split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; all.push(P + k);
        return LL.item(P + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      W: function (k, d, o) { wires.push(P + k); return LL.wire(P + k, d, o || {}); },
      fig: function (k, x, y, name, role, tone) {
        return L.I(k, x, y, K.FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 90, cls: 'tagilecoach-fig ' + (tone || 'gray') });
      },
      moral: function (text) { return L.I('moral', 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral tagilecoach-moral' }); },
      /* show exactly these keys (and draw exactly the listed wires, when given) */
      show: function (a, keys, wireKeys) {
        var on = {};
        keys.split(/\s+/).filter(Boolean).forEach(function (k) { on[P + k] = 1; });
        var off = all.filter(function (i) { return !on[i]; });
        if (off.length) a.hide(off.join(' '));
        var s = Object.keys(on);
        if (s.length) a.show(s.join(' '));
        var w = {};
        (wireKeys || '').split(/\s+/).filter(Boolean).forEach(function (k) { w[P + k] = 1; });
        wires.forEach(function (i) { if (w[i]) a.draw(i); else a.rm(i, 'drawn'); });
      },
      tone: function (a, keys, t) { var i = L.ids(keys); a.rm(i, K.TONES); if (t) a.add(i, t); },
      /* add class c to exactly the listed keys among `among` */
      mark: function (a, among, keys, c) {
        var on = {};
        keys.split(/\s+/).filter(Boolean).forEach(function (k) { on[k] = 1; });
        among.split(/\s+/).filter(Boolean).forEach(function (k) { if (on[k]) a.add(P + k, c); else a.rm(P + k, c); });
      },
      text: function (a, k, html) { a.text(P + k, html); },
      move: function (a, k, x, y) { a.move(P + k, x, y); },
      flash: function (a, k) { a.flash(P + k); },
      send: function (a, from, to, label, cls) { if (!a.instant) a.send(P + from, P + to, label, cls); }
    };
    return L;
  };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tagilecoach-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  K.hd = hd; K.li = li;

  var S = [];

  /* ======================= 1. Scrum on one page ======================= */
  (function () {
    var L = K.lesson('c1');
    var N = K.notes('scrum-framework', [
      ['t', '# 1 ページでわかるスクラム'],
      ['t1', '複雑な仕事のための軽量なフレームワーク'],
      ['t2', '小さな 1 チーム、短いスプリント、検査と適応'],
      ['', ''],
      ['acc', '# 3 つの説明責任'],
      ['po', '- プロダクトオーナー：価値を最大化し、バックログを並べる'],
      ['sm', '- スクラムマスター：スクラムを機能させ、チームの改善を助ける'],
      ['dev', '- 開発者：スプリントごとに使えるインクリメントを作る'],
      ['', ''],
      ['ev', '# 5 つのイベント'],
      ['spr', '- スプリント：固定の長さで 1 か月以内'],
      ['plan', '- スプリントプランニング：なぜ、何を、どのように'],
      ['daily', '- デイリースクラム：15 分、開発者のため'],
      ['rev', '- スプリントレビュー：ステークホルダーと成果を検査'],
      ['retro', '- スプリントレトロスペクティブ：仕事の進め方を改善'],
      ['', ''],
      ['art', '# 3 つの作成物とその確約'],
      ['pb', '- プロダクトバックログ → プロダクトゴール'],
      ['sb', '- スプリントバックログ → スプリントゴール'],
      ['inc', '- インクリメント → 完成の定義'],
      ['', ''],
      ['size', '# 人数'],
      ['size1', '- 通常 10 人以下'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- すべての要素は 1 つのループのため：検査し、適応する']
    ]);
    var ITEMS = ['駅で検索', 'お気に入り保存', 'QR コード決済', '値下げ通知', 'ダークモード', 'リストを共有', '店内マップ'];
    var START = [3, 0, 4, 1, 2, 5];
    /* timeboxes for a one-month Sprint (maximums, Scrum Guide 2020), in hours; the Daily Scrum is 15 minutes */
    var TB = [['スプリントプランニング', 8], ['スプリントレビュー', 4], ['スプリントレトロスペクティブ', 3]];
    var TB_SUM = K.sum(TB.map(function (r) { return r[1]; }));
    if (ITEMS.length !== 7 || START.length !== 6 || TB_SUM !== 15) throw new Error('scrum-framework: data');
    var PBX = 32, PBY = 186, SBX = 272, SBY = 170, INX = 602, INY = 186, GAP = 34;
    var place = function (a, pb, sb, inc) {
      pb.forEach(function (k, j) { L.move(a, 'i' + k, PBX, PBY + j * GAP); });
      sb.forEach(function (k, j) { L.move(a, 'i' + k, SBX, SBY + j * GAP); });
      inc.forEach(function (k, j) { L.move(a, 'i' + k, INX, INY + j * GAP); });
      return pb.concat(sb, inc).map(function (k) { return 'i' + k; }).join(' ');
    };
    S.push({
      level: 'core', id: 'scrum-framework', title: '1 ページでわかるスクラム', pillar: 'スクラム', file: 'scrum.md',
      tag: '3 つの説明責任、5 つのイベント、3 つの作成物。すべてが 1 つのループ、<b>検査と適応</b>のためにあります。',
      code: N.code,
      html:
        L.I('pb', 20, 100, hd('プロダクトバックログ') + li('プロダクトゴール：<b>楽な買い物</b>'), { w: 190, h: 292, cls: 'card purple tagilecoach-box tagilecoach-c1-pb' }) +
        L.I('spr', 250, 100, '<span class="tagilecoach-rl">スプリント・2 週間</span>', { w: 310, h: 292, cls: 'tagilecoach-region blue' }) +
        L.I('goal', 262, 124, 'スプリントゴール：<b>支払いを速く</b>', { w: 170, cls: 'tagilecoach-tag blue' }) +
        L.I('daily', 448, 150, 'デイリースクラム<small>15 分・10 日中 6 日目</small>', { w: 104, h: 104, cls: 'tagilecoach-loop blue' }) +
        L.I('retro', 262, 322, '↻ レトロ：<b>ストーリーを小さく</b>', { w: 286, cls: 'tagilecoach-tag green' }) +
        L.I('inc', 590, 100, hd('インクリメント') + li('✓ <b>完成の定義</b>を満たす'), { w: 190, h: 292, cls: 'card green tagilecoach-box tagilecoach-c1-inc' }) +
        ITEMS.map(function (t, k) { return L.I('i' + k, PBX, PBY + k * GAP, t, { w: 166, h: 30, cls: 'tagilecoach-row ' + (k === 6 ? 'amber' : 'purple') }); }).join('') +
        L.fig('po', 70, 10, 'Mika', 'プロダクトオーナー', 'purple') +
        L.fig('devs', 300, 10, 'Ren, Sae, Tomo', '開発者', 'blue') +
        L.fig('sm', 430, 10, 'Kai', 'スクラムマスター', 'green') +
        L.fig('stk', 640, 10, '店舗スタッフ', 'ステークホルダー', 'amber') +
        L.I('tb', 250, 104, hd('タイムボックス・1 か月スプリント（最大）') +
          '<div class="tagilecoach-tb">' + TB.map(function (r) { return '<span>' + r[0] + '</span><b>' + r[1] + ' h</b>'; }).join('') +
          '<span>デイリースクラム</span><b>15 分</b><span>短いスプリント</span><b>通常はより短く</b></div>', { w: 310, cls: 'card blue tagilecoach-box' }) +
        L.moral('役割、イベント、作成物はすべて 1 つのループのため：検査し、適応する'),
      steps: [
        { line: N.at('t', 't1', 'pb'), say: 'スクラムは複雑な仕事のための軽量なフレームワークです。出発点は<b>プロダクトバックログ</b>：1 つの<b>プロダクトゴール</b>に向けて、プロダクトを良くしうるすべてのものです。', run: function (a) {
          var it = place(a, START, [], []);
          L.show(a, 'pb ' + it);
        }, wait: 3600 },
        { line: N.at('po'), say: '<b>プロダクトオーナー</b>が価値の順にバックログを並べます。最も価値の高い項目が上に来ます。', run: function (a) {
          var it = place(a, [0, 1, 2, 3, 4, 5], [], []);
          L.show(a, 'pb po ' + it);
        }, wait: 3400 },
        { line: N.at('plan', 'sb', 'dev'), say: '<b>スプリントプランニング</b>でチームは<b>スプリントゴール</b>に合意し、それに役立つ上位の項目を取り込みます。これが<b>スプリントバックログ</b>です。', run: function (a) {
          var it = place(a, [3, 4, 5], [0, 1, 2], []);
          L.show(a, 'pb po devs spr goal ' + it);
        }, wait: 3800 },
        { line: N.at('daily'), say: '開発者は毎日 15 分の<b>デイリースクラム</b>を行います：スプリントゴールに向けて順調か、今日何を変えるか？', run: function (a) {
          var it = place(a, [3, 4, 5], [0, 1, 2], []);
          L.show(a, 'pb devs spr goal daily ' + it);
        }, wait: 3600 },
        { line: N.at('inc'), say: '<b>完成の定義</b>を満たした作業だけが<b>インクリメント</b>に入ります。「ほぼ完成」は数えません：「QR コード決済」はまだ未完了です。', run: function (a) {
          var it = place(a, [3, 4, 5], [2], [0, 1]);
          L.show(a, 'pb devs spr goal daily inc ' + it);
        }, wait: 3800 },
        { line: N.at('rev'), say: '<b>スプリントレビュー</b>でステークホルダーがインクリメントを試します。そのフィードバックで「店内マップ」がバックログに加わり、未完了の項目もバックログに戻ります。', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb spr inc stk ' + it);
          L.send(a, 'stk', 'pb', 'feedback');
        }, wait: 4000 },
        { line: N.at('retro', 'sm'), say: '<b>スプリントレトロスペクティブ</b>では、チームの仕事の進め方を振り返り、改善を 1 つ選びます。<b>スクラムマスター</b>はすべてのイベントが行われ、役に立つようにします。', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb spr inc sm retro ' + it);
        }, wait: 3800 },
        { line: N.at('spr', 'size1'), say: 'どのイベントも<b>タイムボックス</b>があります。これは 1 か月スプリントの上限で、短いスプリントでは通常もっと短くなります。チームは通常 10 人以下です。', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb inc tb ' + it);
        }, wait: 4200 },
        { line: N.at('take', 'take1'), say: 'それぞれの要素がループの中で 1 つの役目を持ちます：仕事を<b>見える化</b>し、頻繁に<b>検査</b>し、<b>適応</b>する。', run: function (a) {
          var it = place(a, [2, 6, 3, 4, 5], [], [0, 1]);
          L.show(a, 'pb inc spr po devs sm stk moral ' + it);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. The Scrum Master's stances ======================= */
  (function () {
    var L = K.lesson('c2');
    var N = K.notes('scrum-master-stances', [
      ['t', '# スクラムマスターは 3 つのグループに奉仕する'],
      ['g1', '- 開発者：自己管理、集中、流れ'],
      ['g2', '- プロダクトオーナー：バックログ、ゴール、ステークホルダー'],
      ['g3', '- 組織：導入の支援、障壁を減らす'],
      ['', ''],
      ['st', '# 6 つのスタンス（その瞬間に 1 つ選ぶ）'],
      ['s0', '- ティーチャー：スクラムとその理由を説明する'],
      ['s1', '- メンター：自分の経験を共有する'],
      ['s2', '- ファシリテーター：良い会議を設計し進める'],
      ['s3', '- コーチ：問いかけて、本人が答えを見つける'],
      ['s4', '- 障害物の除去者：チームが自力で外せない障害を外す'],
      ['s5', '- 変革の担い手：チームを取り巻く仕組みを変える'],
      ['', ''],
      ['ch', '# 状況で選ぶ'],
      ['c1', '- スクラムが初めて → まず教える'],
      ['c2', '- チームが自分で解ける → 直さずにコーチする'],
      ['c3', '- 外部要因で止まっている → 取り除くかエスカレーション'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- チームに奉仕し、命令しない']
    ]);
    /* [name, short description, tone, position on the tell (0) .. ask (100) scale] */
    var ST = [
      ['ティーチャー', 'スクラムとその理由を説明', 'amber', 10],
      ['メンター', '自分の経験を共有', 'amber', 25],
      ['ファシリテーター', '良い会議を設計', 'blue', 55],
      ['コーチ', '問いかけ、本人が答えを出す', 'purple', 90],
      ['障害物の除去者', '外部の障害を外す', 'red', 30],
      ['変革の担い手', '仕組みを変える', 'green', 50]
    ];
    /* situations: [text, stance index] */
    var SIT = [
      ['新しいチームの質問：「なぜマネージャーがタスクを割り振ってはいけないの？」', 0],
      ['開発者 2 人が、大きなストーリーの分け方で言い争っている。', 2],
      ['テックリードの質問：「どうすれば若手が発言してくれますか？」', 3],
      ['他部署が管理する共用テストサーバーが 3 日間止まっている。', 4],
      ['マネージャーが毎月メンバーをチーム間で異動させる。', 5]
    ];
    if (ST.length !== 6 || SIT.length !== 5) throw new Error('scrum-master-stances: data');
    var SX = 240, SW = 320;
    var knob = function (a, pos) { L.move(a, 'knob', SX + Math.round(SW * pos / 100) - 11, 272); };
    var chipXY = function (k) { return { x: k < 3 ? 20 : 610, y: 92 + (k % 3) * 82 }; };
    var STK = ST.map(function (s, k) { return 's' + k; }).join(' ');
    var BASE = 'sm g1 g2 g3 ' + STK;
    var sit = function (a, n) {
      var s = SIT[n], k = s[1];
      L.text(a, 'sit', '<b>状況 ' + (n + 1) + '</b> · ' + s[0]);
      L.mark(a, STK, 's' + k, 'tagilecoach-on');
      L.mark(a, STK, STK.split(' ').filter(function (x) { return x !== 's' + k; }).join(' '), 'tagilecoach-dim');
      knob(a, ST[k][3]);
      L.show(a, BASE + ' sit scale knob tell ask', 'w1 w2 w3');
    };
    S.push({
      level: 'core', id: 'scrum-master-stances', title: 'スクラムマスターのスタンス', pillar: '役割', file: 'stances.md',
      tag: '1 つの役割、多くの<b>スタンス</b>：その瞬間に応じて、教える、ファシリテートする、コーチする、障害を取り除く。',
      code: N.code,
      html:
        svg3(L) +
        L.fig('sm', 355, 150, 'Kai', 'スクラムマスター', 'green') +
        L.I('g1', 160, 14, '開発者', { w: 150, cls: 'tagilecoach-tag blue' }) +
        L.I('g2', 325, 14, 'プロダクトオーナー', { w: 150, cls: 'tagilecoach-tag purple' }) +
        L.I('g3', 490, 14, '組織', { w: 150, cls: 'tagilecoach-tag amber' }) +
        ST.map(function (s, k) {
          var p = chipXY(k);
          return L.I('s' + k, p.x, p.y, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 170, h: 62, cls: 'tagilecoach-row tagilecoach-st ' + s[2] });
        }).join('') +
        L.I('scale', SX, 278, '', { w: SW, cls: 'tagilecoach-scale' }) +
        L.I('knob', SX - 11, 272, '', { cls: 'tagilecoach-knob' }) +
        L.I('tell', SX - 4, 296, '教える', { w: 120, cls: 'tagilecoach-cap' }) +
        L.I('ask', SX + SW - 116, 296, '<span style="display:block;text-align:right">問う</span>', { w: 120, cls: 'tagilecoach-cap' }) +
        L.I('sit', 120, 330, '', { w: 560, cls: 'card gray tagilecoach-box' }) +
        L.moral('その瞬間に必要なスタンスを選ぶ：奉仕し、命令しない'),
      steps: [
        { line: N.at('t', 'g1', 'g2', 'g3'), say: '<b>スクラムマスター</b>は 3 つのグループに奉仕します：開発者、プロダクトオーナー、そして組織全体です。', run: function (a) {
          L.show(a, 'sm g1 g2 g3', 'w1 w2 w3');
        }, wait: 3400 },
        { line: N.at('st', 's0', 's1', 's2', 's3', 's4', 's5'), say: 'この役割は<b>スタンス</b>で説明すると便利です。1 日に何度も切り替えます。', run: function (a) {
          L.mark(a, STK, '', 'tagilecoach-on'); L.mark(a, STK, '', 'tagilecoach-dim');
          L.show(a, BASE, 'w1 w2 w3');
        }, wait: 3600 },
        { line: N.at('s0', 's3'), say: '<b>教える</b>スタンス（ティーチャー、メンター）もあれば、<b>問う</b>スタンス（コーチ）もあります。良いスクラムマスターは、この軸の上を意図して移動します。', run: function (a) {
          L.mark(a, STK, 's0 s3', 'tagilecoach-on'); L.mark(a, STK, '', 'tagilecoach-dim');
          knob(a, 50);
          L.show(a, BASE + ' scale knob tell ask', 'w1 w2 w3');
        }, wait: 3600 },
        { line: N.at('c1', 's0'), say: 'スクラムが初めてのチームには、まず事実が必要です。<b>教える</b>：自己管理型チームは仕事の進め方を自分で決める、それがなぜ役立つのかを伝えます。', run: function (a) { sit(a, 0); }, wait: 3800 },
        { line: N.at('s2'), say: '白熱した設計の議論に必要なのは判定ではなく構造です。<b>ファシリテートする</b>：時間を区切り、選択肢を並べ、開発者に決めてもらいます。', run: function (a) { sit(a, 1); }, wait: 3800 },
        { line: N.at('c2', 's3'), say: 'テックリードは自分で解決できます。質問で<b>コーチする</b>：「今、若手がアイデアを持っているとき、何が起きていますか？」', run: function (a) { sit(a, 2); }, wait: 3800 },
        { line: N.at('c3', 's4'), say: 'チームは他部署のサーバーを直せません。これは<b>障害物</b>です：取り除きに行くか、事実を持ってエスカレーションします。', run: function (a) { sit(a, 3); }, wait: 3800 },
        { line: N.at('s5', 'g3'), say: '毎月の異動はチームの学習を壊します。原因はチームではなく仕組みです：マネージャーと一緒に<b>変革の担い手</b>として動きます。', run: function (a) { sit(a, 4); }, wait: 3800 },
        { line: N.at('take', 'take1'), say: '最良のスタンスはありません。状況を読み、意図して選び、チームがより<b>自己管理</b>できるよう育て続けます。', run: function (a) {
          L.mark(a, STK, STK, 'tagilecoach-on'); L.mark(a, STK, '', 'tagilecoach-dim');
          L.show(a, BASE + ' moral', 'w1 w2 w3');
        }, wait: 3600 }
      ]
    });
  })();

  /* wires from the Scrum Master to the three groups (lesson 2) */
  function svg3(L) {
    return LL.svg(L.W('w1', 'M 392 150 L 250 44', { marker: 'none' }) + L.W('w2', 'M 400 150 L 400 44', { marker: 'none' }) + L.W('w3', 'M 408 150 L 552 44', { marker: 'none' }));
  }

  /* ======================= 3. Empiricism ======================= */
  (function () {
    var L = K.lesson('c3');
    var N = K.notes('empiricism', [
      ['t', '# 経験主義'],
      ['t1', '知識は経験から生まれる'],
      ['t2', '推測ではなく、観察したことに基づいて決める'],
      ['', ''],
      ['p', '# 3 本の柱'],
      ['p1', '- 透明性：仕事と進み具合が見える'],
      ['p2', '- 検査：ゴールと仕事を頻繁に確かめる'],
      ['p3', '- 適応：ずれたらすぐに調整する'],
      ['', ''],
      ['loop', '# フィードバックループがコストを決める'],
      ['l1', '- 間違った推測は、次の検査まで生き続ける'],
      ['l2', '- ループが短い → 失敗が安くつく'],
      ['', ''],
      ['v', '# スクラムの 5 つの価値基準'],
      ['v1', '- 確約、集中、公開、尊敬、勇気'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- 短いループで失敗を安くする']
    ]);
    var TEAM = 5, DAYS = 20;
    /* [label, working days until the wrong guess is noticed] */
    var ROWS = [['月に 1 回確認', 20], ['2 週ごとのスプリントレビュー', 10], ['2 日ごとにユーザー確認', 2]];
    var WASTE = ROWS.map(function (r) { return r[1] * TEAM; });
    if (WASTE.join() !== '100,50,10' || DAYS !== 20) throw new Error('empiricism: data');
    var X0 = 40, PX = 19, Y0 = 120, RH = 66;
    var VALUES = ['確約', '集中', '公開', '尊敬', '勇気'];
    S.push({
      level: 'core', id: 'empiricism', title: '経験主義：早く検査し、早く適応する', pillar: '経験主義', file: 'empiricism.md',
      tag: '間違った推測は次の<b>検査</b>まで生き続けます。短いフィードバックループで失敗を安くしましょう。',
      code: N.code,
      html:
        L.I('axis', X0, Y0 - 24, '', { w: DAYS * PX, cls: 'tagilecoach-axis' }) +
        L.I('ax', X0, 56, '<span>1 日目</span><span style="float:right"> ' + DAYS + ' 日目（営業日）</span>', { w: DAYS * PX, cls: 'tagilecoach-cap' }) +
        L.I('bad', X0 - 6, Y0 - 34, '✗', { w: 20, cls: 'tagilecoach-tag red' }) +
        ROWS.map(function (r, k) {
          var y = Y0 + k * RH;
          return L.I('l' + k, X0, y, r[0], { w: 200, cls: 'tagilecoach-cap' }) +
            L.I('b' + k, X0, y + 20, r[1] + ' 日', { w: r[1] * PX, cls: 'tagilecoach-bar red' }) +
            L.I('v' + k, X0 + DAYS * PX - 180, y, '<span style="display:block;text-align:right"><b>' + WASTE[k] + '</b> 人日の損失</span>', { w: 180, cls: 'tagilecoach-cap red' });
        }).join('') +
        L.I('def', 470, 60, hd('経験主義') + li('知識は<b>経験</b>から生まれる。') + li('推測ではなく、<b>観察</b>したことで決める。'), { w: 310, cls: 'card blue tagilecoach-box' }) +
        L.I('case', 470, 60, hd('チーム Orca・Lumo Retail') + li('1 日目：<b>1 時間単位の配達枠</b>を作り始める。') + li('ユーザーが本当に欲しいのは<b>当日配達</b>：間違った推測。') +
          li('誰かが確かめるまで、5 人がその上に作り続ける。'), { w: 310, cls: 'card red tagilecoach-box' }) +
        L.I('p1', 470, 60, '<b>透明性</b><br><small>ボード、ゴール、完成の定義が全員に見える</small>', { w: 310, cls: 'tagilecoach-row blue' }) +
        L.I('p2', 470, 128, '<b>検査</b><br><small>デイリースクラム、レビュー、レトロ：頻繁に、計画的に</small>', { w: 310, cls: 'tagilecoach-row purple' }) +
        L.I('p3', 470, 196, '<b>適応</b><br><small>ずれたらすぐに計画やプロダクトを変える</small>', { w: 310, cls: 'tagilecoach-row green' }) +
        L.I('vals', 40, 330, VALUES.map(function (v) { return '<span class="chip amber">' + v + '</span>'; }).join(' '), { w: 720, cls: 'row' }) +
        L.moral('短いループで失敗を安くする'),
      steps: [
        { line: N.at('t', 't1', 't2'), say: 'スクラムは<b>経験主義</b>に基づいています：やってみて、見て学び、実際に見たことに基づいて決めます。', run: function (a) {
          L.show(a, 'def axis ax');
        }, wait: 3400 },
        { line: N.at('l1'), say: 'チーム Orca は 1 日目、ユーザーが求めるものについて<b>間違った推測</b>から始めます。まだ誰も気づいていません。', run: function (a) {
          L.show(a, 'case axis ax bad');
        }, wait: 3600 },
        { line: N.at('l1'), say: '月に 1 回しか確かめなければ、推測は <b>20 営業日</b>生き続けます：5 人 × 20 日 ＝ <b>100 人日</b>がその上に積み上がります。', run: function (a) {
          L.show(a, 'case axis ax bad l0 b0 v0');
        }, wait: 3800 },
        { line: N.at('l2'), say: '2 週ごとの<b>スプリントレビュー</b>なら 10 日に縮まります：<b>50 人日</b>。', run: function (a) {
          L.show(a, 'case axis ax bad l0 b0 v0 l1 b1 v1');
        }, wait: 3400 },
        { line: N.at('l2'), say: '2 日ごとに 2 人のユーザーにラフな試作を見せれば 2 日目に見つかります：わずか <b>10 人日</b>。同じチームでも、失敗のコストは下がります。', run: function (a) {
          L.show(a, 'case axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2');
        }, wait: 3800 },
        { line: N.at('p', 'p1'), say: 'まず<b>透明性</b>：見えるものしか検査できません。見えるボードと明確な完成の定義がそれを可能にします。', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1');
        }, wait: 3800 },
        { line: N.at('p2', 'p3'), say: '<b>検査</b>はすべてのイベントに組み込まれています。<b>適応</b>とは、ずれたら記録するだけでなく、本当に計画を変えることです。', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1 p2 p3');
        }, wait: 3800 },
        { line: N.at('v', 'v1'), say: 'スクラムの 5 つの<b>価値基準</b>があるから、悪い知らせを早く出せます。公開と勇気がなければ、問題は隠れたままです。', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1 p2 p3 vals');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'スクラムマスターとして、1 つの問いを続けましょう：これが間違っていたら、<b>どれだけ早く気づけるか</b>？', run: function (a) {
          L.show(a, 'axis ax bad l0 b0 v0 l1 b1 v1 l2 b2 v2 p1 p2 p3 moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scrum-framework': {
      facts: [
        ['スクラムガイド', 'ケン・シュエイバーとジェフ・サザーランドによるスクラムの公式な定義。現在の版は 2020 年版'],
        ['説明責任', 'プロダクトオーナー、スクラムマスター、開発者：1 つのスクラムチームで、サブチームや階層はない'],
        ['確約', 'プロダクトゴール、スプリントゴール、完成の定義：各作成物に 1 つずつ'],
        ['スプリント', 'ほかのすべてのイベントを入れる固定長の器。1 か月以内']
      ],
      pitfalls: ['スクラムを会議の一覧として扱い、検査と適応の部分を飛ばす。', '「ほぼ完成」を進捗として数え、インクリメントが実際には使えない。', 'プロダクトオーナーが委員会になっていて、誰もバックログを並べられない。'],
      uses: ['数週間ごとにソフトウェアをリリースするプロダクトチーム。', '新サービスやキャンペーンなど、正解を進めながら学ぶ複雑な仕事全般。'],
      interview: [{ q: 'スプリントの終わりに、未完了の作業はどうなりますか？', a: 'インクリメントには含まれません。プロダクトバックログに戻り、プロダクトオーナーがもう一度並べ直します。' }]
    },
    'scrum-master-stances': {
      facts: [
        ['奉仕する相手', '開発者、プロダクトオーナー、組織（スクラムガイド 2020）'],
        ['奉仕するリーダー', 'スクラムガイドでのスクラムマスターの表現：命令ではなく支援によって導く'],
        ['スタンス', 'その瞬間のふるまい方：ティーチャー、メンター、ファシリテーター、コーチ、障害物の除去者、変革の担い手'],
        ['自己管理', '誰が、何を、いつ、どのようにやるかをチームが決める']
      ],
      pitfalls: ['チームの秘書やタスク管理係になってしまう。', 'チームに知識が足りないだけなのに、質問でコーチする：まず教える。', 'チームの問題をすべて代わりに解決し、チームが自分で解く力を育てない。'],
      uses: ['脱線した会議でどう対応するかを選ぶ。', '「プロジェクトマネージャー」を期待するマネージャーに役割を説明する。'],
      interview: [{ q: 'コーチではなく教えるのは、どんなときですか？', a: '本人に知識が足りないとき、たとえばスクラムが初めてのチームです。コーチングは答えが本人の中にあることが前提で、教えることはまだ持っていない事実を渡すことです。' }]
    },
    'empiricism': {
      facts: [
        ['経験主義', '知識は経験から生まれ、観察したことに基づいて意思決定する'],
        ['3 本の柱', '透明性、検査、適応'],
        ['スクラムの価値基準', '確約、集中、公開、尊敬、勇気'],
        ['リーン思考', 'スクラムガイド 2020 はリーン思考も挙げている：ムダを省き、本質に集中する']
      ],
      pitfalls: ['適応しない検査：毎回のレトロで同じ問題を書き、何も変えない。', 'どのイベントでも検査できない隠れた仕事（横からの依頼、個人のタスクリスト）。', '悪い知らせを罰して、皆が透明でなくなる。'],
      uses: ['スプリントの長さを決める：リスクが高いときは短く。', '機能の完成を待たずに、早い段階の試作をユーザーに見せる。'],
      interview: [{ q: 'なぜ透明性が最初に挙げられているのですか？', a: '検査には見えるものが必要で、適応には良い検査が必要だからです。透明性がなければ、残りの 2 つは間違った情報で動いてしまいます。' }]
    }
  });
})();
