/* AI Product Management track — Advanced lessons (level 'adv'), builder B:
 * roadmaps for probabilistic products, pricing AI features (inference cost), staged launches & kill switches.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies, people, prices and figures are fictional. Every class and id is prefixed apm-b-.
 * CSS: advanced.css (shared apm-b- building blocks, also used by realworld.js). */
(function () {
  'use strict';
  var P = 'apm-b-';
  var I0 = LL.item, svg = LL.svg, wire0 = LL.wire;

  /* ---------- helpers: every id below is written WITHOUT the prefix and gets it here ---------- */
  var K = function (ids) {
    var list = Array.isArray(ids) ? ids : String(ids).split(/\s+/);
    return list.filter(Boolean).map(function (t) { return P + t; }).join(' ');
  };
  var I = function (id, x, y, html, o) {
    o = o || {};
    return I0(P + id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var wire = function (id, d, o) { return wire0(P + id, d, o); };
  var wrap = function (a) {
    var w = {};
    ['show', 'hide', 'add', 'rm', 'css', 'move', 'text', 'set', 'draw', 'flash'].forEach(function (m) {
      w[m] = function (ids) { var args = [].slice.call(arguments); args[0] = K(ids); return a[m].apply(a, args); };
    });
    w.send = function (f, t, label, cls) { a.send(P + f, P + t, label, cls); };
    w.later = function (ms, fn) { a.later(ms, fn); };
    return w;
  };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var finder = function (name, lines) {
    lines.forEach(function (l) { if (l.length > 44) throw new Error(name + ': note line too long: ' + l); });
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var step = function (line, say, fn, wait) { return { line: line, say: say, run: function (a) { fn(wrap(a)); }, wait: wait || 4000 }; };
  var money = function (v, d) { return '$' + v.toFixed(d === undefined ? 2 : d); };

  /* a person: head, body, eyes, mouths (ok / happy / sad) */
  var FIG = '<svg class="apm-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-b-mo apm-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-b-mo apm-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-b-mo apm-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'apm-b-fig ' + (t || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'apm-b-hap apm-b-sad'); if (m) a.add(id, 'apm-b-' + m); };
  var bub = function (id, x, y, w, tail, t) { return I(id, x, y, '', { w: w, cls: 'apm-b-bub apm-b-' + tail + ' ' + (t || 'gray') }); };
  var li = function (html, cls) { return '<div class="apm-b-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Roadmaps for probabilistic products ======================= */
  var rmCode = [
    '# 機能と日付のロードマップが破綻する理由',
    'モデル品質は試すまでわからない',
    '- 日付 + スコープの約束は当て推量になる',
    '',
    '# 課題と品質基準を軸に計画する',
    '- 行 = 課題 +「十分」の基準',
    '- e.g. 75% の項目が正しい → アシストモード',
    '',
    '# 出口基準のあるステージ',
    '探索 → プロトタイプ → ベータ → GA',
    '- タイムボックスで調査スパイクを区切る（例：2 週間）',
    '- 出口基準を満たしたときだけ次へ進む',
    '',
    '# 品質曲線を見る',
    '- 初期の伸びは速く、その後は横ばいになる',
    '- 小さなフォールバックスコープを計画する',
    '- タイムボックス終了時：出す・転換・中止',
    '',
    '# 賭けのポートフォリオ',
    '- 確率 × 価値 = 期待値',
    '- 安全な賭けとムーンショットを混ぜる',
    '',
    '# 確度で語る（日付ではなく）',
    '- Now / Next / Later + 確度レベル',
    '- 幅で示し、スプリントごとに更新する'
  ];
  var rmAt = finder('ai-roadmap', rmCode);
  /* offline eval score (% of CRM fields filled correctly) after each 2-week sprint — fictional */
  var RM_SCORE = [62, 71, 77, 80, 81, 81.5];
  var RM_ASSIST = 75, RM_AUTO = 90;
  var rmFirst = function (bar) { for (var k = 0; k < RM_SCORE.length; k++) if (RM_SCORE[k] >= bar) return k; return -1; };
  if (rmFirst(RM_ASSIST) !== 2 || rmFirst(RM_AUTO) !== -1) throw new Error('ai-roadmap: score data');
  var RM_LAST_GAIN = RM_SCORE[5] - RM_SCORE[4], RM_FIRST_GAIN = RM_SCORE[1] - RM_SCORE[0];
  if (!(RM_FIRST_GAIN === 9 && near(RM_LAST_GAIN, 0.5))) throw new Error('ai-roadmap: curve data');
  /* bets: [name, chance, value if it works (fictional points), tone, kind] */
  var RM_BETS = [
    ['通話の要約', 0.8, 30, 'green', '安全'],
    ['CRM 項目の自動入力', 0.5, 60, 'amber', '中'],
    ['商談リスクの予測', 0.2, 120, 'purple', 'ムーンショット']
  ];
  var RM_EV = RM_BETS.map(function (b) { return Math.round(b[1] * b[2] * 10) / 10; });
  var RM_EV_SUM = RM_EV.reduce(function (s, v) { return s + v; }, 0);
  if (RM_EV.join() !== '24,30,24' || RM_EV_SUM !== 78) throw new Error('ai-roadmap: bet data');
  /* chart geometry (inside the chart item, 480 x 330) */
  var rmX = function (k) { return 84 + k * 70; };
  var rmY = function (v) { return 290 - (v - 50) * 5.2; };
  var rmChart = (function () {
    var s = '<svg class="apm-b-chart" viewBox="0 0 480 330" width="480" height="330" aria-hidden="true">';
    [50, 60, 70, 80, 90, 100].forEach(function (v) {
      s += '<line class="apm-b-grid" x1="56" x2="470" y1="' + rmY(v) + '" y2="' + rmY(v) + '"/>' +
        '<text class="apm-b-ax" x="48" y="' + (rmY(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    });
    RM_SCORE.forEach(function (v, k) {
      s += '<text class="apm-b-ax" x="' + rmX(k) + '" y="312" text-anchor="middle">S' + (k + 1) + '</text>';
    });
    s += '<line class="apm-b-bar amber" x1="56" x2="470" y1="' + rmY(RM_ASSIST) + '" y2="' + rmY(RM_ASSIST) + '"/>' +
      '<text class="apm-b-barl amber" x="64" y="' + (rmY(RM_ASSIST) - 7) + '">アシスト基準 ' + RM_ASSIST + '%</text>' +
      '<line class="apm-b-bar green" x1="56" x2="470" y1="' + rmY(RM_AUTO) + '" y2="' + rmY(RM_AUTO) + '"/>' +
      '<text class="apm-b-barl green" x="64" y="' + (rmY(RM_AUTO) - 7) + '">自動化基準 ' + RM_AUTO + '%</text>' +
      '<line id="' + P + 'rm-tb" class="apm-b-tb apm-b-off" x1="' + (rmX(5) + 22) + '" x2="' + (rmX(5) + 22) + '" y1="24" y2="292"/>' +
      '<text id="' + P + 'rm-tbl" class="apm-b-barl red apm-b-off" x="' + (rmX(5) + 18) + '" y="20" text-anchor="end">タイムボックス終了</text>';
    RM_SCORE.forEach(function (v, k) {
      if (k) s += '<line id="' + P + 'rm-s' + k + '" class="apm-b-seg apm-b-off" x1="' + rmX(k - 1) + '" y1="' + rmY(RM_SCORE[k - 1]) + '" x2="' + rmX(k) + '" y2="' + rmY(v) + '"/>';
    });
    RM_SCORE.forEach(function (v, k) {
      s += '<circle id="' + P + 'rm-p' + k + '" class="apm-b-pt apm-b-off" cx="' + rmX(k) + '" cy="' + rmY(v) + '" r="6"/>' +
        '<text id="' + P + 'rm-v' + k + '" class="apm-b-ptl apm-b-off" x="' + rmX(k) + '" y="' + (rmY(v) + 22) + '" text-anchor="middle">' + v + '</text>';
    });
    return s + '<text class="apm-b-ax" x="263" y="328" text-anchor="middle">スプリント（各 2 週間）</text></svg>';
  })();
  var rmCurve = function (a, n) {
    range(RM_SCORE.length).forEach(function (k) {
      var list = ['rm-p' + k, 'rm-v' + k].concat(k ? ['rm-s' + k] : []);
      if (k < n) a.rm(list, 'apm-b-off'); else a.add(list, 'apm-b-off');
      if (k < n && RM_SCORE[k] >= RM_ASSIST) a.add('rm-p' + k, 'apm-b-pass'); else a.rm('rm-p' + k, 'apm-b-pass');
    });
  };
  var rmTimebox = function (a, on) { if (on) a.rm('rm-tb rm-tbl', 'apm-b-off'); else a.add('rm-tb rm-tbl', 'apm-b-off'); };
  var RM_STAGES = [
    ['探索', '2 週間のスパイク', '出口：プロトタイプがサンプル通話 50 件で 60% に到達', 'gray'],
    ['プロトタイプ', '4〜6 週間', '出口：オフライン評価 ≥ 75%（アシスト基準）', 'blue'],
    ['ベータ', '担当者の 5%', '出口：担当者が提案の ≥ 70% を採用し続ける', 'amber'],
    ['GA', '全員', '監視：品質、コスト、苦情', 'green']
  ];
  var RM_NNL = [
    ['今', '高', 'green', [['通話の要約', 'ベータ中 · 基準達成'], ['CRM 項目のアシストモード', '担当者が各項目を確認']]],
    ['次のステップ', '中', 'amber', [['簡単な 3 項目の自動入力', 'その 3 項目で ≥ 90% なら'], ['日本語での要約', '4〜8 週間']]],
    ['後で', '低', 'purple', [['商談リスクの予測', 'まず調査スパイク'], ['完全な自動入力', 'より良いモデルかデータが必要']]]
  ];
  var RM_ALL = ['rm-cls', 'rm-warn', 'rm-pm', 'rm-vp', 'rm-bp', 'rm-bv', 'rm-prob', 'rm-gate', 'rm-gnote', 'rm-chart', 'rm-side',
    'rm-port', 'rm-mix', 'rm-upd', 'rm-moral'].concat(ids('rm-st', 4), ids('rm-col', 3));
  var RM_PEOPLE = 'rm-pm rm-vp';
  var rmStage = function (a, on) { range(4).forEach(function (k) { a.rm('rm-st' + k, 'apm-b-now'); }); if (on >= 0) a.add('rm-st' + on, 'apm-b-now'); };
  S.push({
    level: 'adv', id: 'ai-roadmap', title: '確率的なプロダクトのロードマップ', pillar: '戦略', file: 'ai-roadmap.md',
    tag: '「十分な品質」になる日付は約束できません。AI の仕事は<b>品質基準付きの賭け</b>として、ステージとタイムボックスで計画します。',
    code: rmCode.join('\n'),
    html: svg(range(3).map(function (k) {
      var x = 30 + k * 186 + 170;
      return wire('rm-a' + k, 'M ' + (x + 2) + ' 150 L ' + (x + 14) + ' 150', {});
    }).join('')) +
      I('rm-cls', 90, 24, '<div class="hd">フィールドノート · 機能と日付のロードマップ（従来のやり方）</div><div class="apm-b-cols">' +
        [['Q1', '通話の要約'], ['Q2', 'CRM 項目の自動入力'], ['Q3', '商談リスクの予測']].map(function (c) {
          return '<div class="apm-b-colq"><em>' + c[0] + '</em><b>' + c[1] + '</b><span class="chip red">品質：?</span></div>';
        }).join('') + '</div>', { w: 620, cls: 'card gray' }) +
      I('rm-warn', 90, 196, 'どの日付も、モデルが十分な品質になる前提。それはまだ誰にもわからない', { w: 620, cls: 'apm-b-tag red' }) +
      I('rm-prob', 90, 24, '<div class="hd">機能ではなく課題を計画する</div>' +
        li('<b>課題</b> · 営業担当者は毎日約 20 分かけて通話メモを CRM に入力している') +
        '<div class="apm-b-bars">' +
        '<div class="apm-b-barrow amber"><b>' + RM_ASSIST + '%</b><span>の項目が正しい → <b>アシスト</b>：提案し、担当者が確認</span></div>' +
        '<div class="apm-b-barrow green"><b>' + RM_AUTO + '%</b><span>の項目が正しい → <b>自動化</b>：レビューなしで入力</span></div></div>',
        { w: 620, cls: 'card blue' }) +
      fig('rm-pm', 120, 300, 'Noor', 'AI PM', 'blue') +
      fig('rm-vp', 600, 300, 'Kai', '営業リード', 'purple') +
      bub('rm-bv', 420, 236, 300, 'br', 'purple') +
      bub('rm-bp', 60, 236, 330, 'bl', 'blue') +
      RM_STAGES.map(function (s, k) {
        return I('rm-st' + k, 30 + k * 186, 70, '<b>' + s[0] + '</b><em>' + s[1] + '</em><small>' + s[2] + '</small>', { w: 170, h: 160, cls: 'apm-b-stage ' + s[3] });
      }).join('') +
      I('rm-gate', 30, 24, 'ステージゲート · 各ステージにタイムボックスと出口基準がある', { w: 600, cls: 'apm-b-cap' }) +
      I('rm-gnote', 130, 262, 'タイムボックス時点で出口基準に届かない？ ずるずる続けず決める：小さく出す、転換する、中止する。', { w: 540, cls: 'apm-b-tag amber' }) +
      I('rm-chart', 24, 28, rmChart, { w: 480, h: 330, cls: 'apm-b-chartbox' }) +
      I('rm-side', 520, 50, '', { w: 260, cls: 'card gray' }) +
      I('rm-port', 90, 24, '<div class="hd">3 つの賭け · 期待値 = 確率 × 価値（架空のポイント）</div>' +
        RM_BETS.map(function (b, k) {
          return '<div class="apm-b-bet ' + b[3] + '"><span class="apm-b-betn"><b>' + b[0] + '</b><small>' + b[4] + '</small></span>' +
            '<span class="apm-b-betm">' + Math.round(b[1] * 100) + '% × ' + b[2] + '</span>' +
            '<span class="apm-b-betb"><i style="width:' + RM_EV[k] * 6 + 'px"></i></span><b class="apm-b-betv">' + RM_EV[k] + '</b></div>';
        }).join('') + '<div class="apm-b-betsum">ポートフォリオの期待値 <b>' + RM_EV_SUM + '</b></div>', { w: 620, cls: 'card gray' }) +
      I('rm-mix', 90, 300, '期待値は同程度でも、リスクは大違い。安全な賭けが学習の資金を生み、ムーンショットには日付ではなくスパイクを割り当てます。', { w: 620, cls: 'apm-b-tag purple' }) +
      RM_NNL.map(function (c, k) {
        return I('rm-col' + k, 30 + k * 248, 44, '<div class="hd">' + c[0] + ' <span class="chip ' + c[2] + '">確度： ' + c[1] + '</span></div>' +
          c[3].map(function (r) { return li('<b>' + r[0] + '</b><small>' + r[1] + '</small>'); }).join(''), { w: 232, h: 240, cls: 'card ' + c[2] });
      }).join('') +
      I('rm-upd', 130, 306, 'スプリントごとに更新 · 日付ではなく幅で · 遅れは驚きではなくニュース', { w: 540, cls: 'apm-b-tag blue' }) +
      moral('rm-moral', '約束するのは課題と基準。日付は証拠に決めさせる'),
    steps: [
      step(rmAt('# 機能と日付', 'モデル品質'), '従来のロードマップは<b>機能を日付で</b>約束します。AI では、モデルが十分な品質になるかどうか、まだ誰にもわかりません。', function (a) {
        a.text('rm-bv', '「じゃあ自動入力は Q2 に出るんだよね？ チームにもそう伝えたよ。」');
        mood(a, 'rm-vp', null); mood(a, 'rm-pm', 'sad');
        paint(a, RM_ALL, 'rm-cls rm-warn ' + RM_PEOPLE + ' rm-bv');
      }, 4200),
      step(rmAt('- 日付 + スコープ'), '固定の日付 + 固定のスコープ + 不明な品質 = <b>当て推量</b>。どこかにしわ寄せが来ます。たいていは品質です。', function (a) {
        a.text('rm-bv', '「じゃあ自動入力は Q2 に出るんだよね？ チームにもそう伝えたよ。」');
        a.text('rm-bp', '「Q2 は当て推量です。日付とスコープの固定が成り立つのは、モデルが十分な品質の場合だけ。それはまだわかりません。」');
        mood(a, 'rm-vp', 'sad'); mood(a, 'rm-pm', null);
        paint(a, RM_ALL, 'rm-cls rm-warn ' + RM_PEOPLE + ' rm-bp');
      }, 4200),
      step(rmAt('# 課題と品質基準', '- 行 = 課題', '- e.g. 75%'), '各行は<b>課題</b>と<b>品質基準</b>になります。何をもって「十分」とするか、そして各レベルで何を出すかです。', function (a) {
        a.text('rm-bp', '「約束するのは課題と基準です。75% に達したら、すぐにアシストモードを出せます。」');
        mood(a, 'rm-vp', 'hap'); mood(a, 'rm-pm', 'hap');
        paint(a, RM_ALL, 'rm-prob ' + RM_PEOPLE + ' rm-bp');
      }, 4400),
      step(rmAt('探索 → プロトタイプ', '- タイムボックス', '- 出口基準を満たした'), '仕事は<b>ステージ</b>を進みます。各ステージにはタイムボックスと出口基準があり、基準を満たしたときだけ右へ進みます。', function (a) {
        a.draw('rm-a0 rm-a1 rm-a2');
        rmStage(a, -1);
        paint(a, RM_ALL, 'rm-gate rm-gnote ' + ids('rm-st', 4).join(' '));
        a.later(400, function () { rmStage(a, 1); });
      }, 4400),
      step(rmAt('# 品質曲線', '- 初期の伸び'), 'オフライン評価のスコアをスプリントごとに追跡します。初期の伸びは速く（+' + RM_FIRST_GAIN + ' ポイント）、その後、曲線は<b>横ばい</b>になります。', function (a) {
        a.rm('rm-a0 rm-a1 rm-a2', 'drawn');
        rmCurve(a, 4); rmTimebox(a, false);
        a.text('rm-side', '<div class="hd">品質曲線</div>' +
          li('スプリント 1 → 2：<b>+' + RM_FIRST_GAIN + '</b> ポイント') +
          li('スプリント 3 → 4：<b>+' + (RM_SCORE[3] - RM_SCORE[2]) + '</b> ポイント') +
          li('今は 1 ポイントごとに、より多くの作業が必要。ML ではよくあること。'));
        paint(a, RM_ALL, 'rm-chart rm-side');
      }, 4400),
      step(rmAt('- 小さなフォールバック'), '<b>アシスト</b>基準（' + RM_ASSIST + '%）はスプリント ' + (rmFirst(RM_ASSIST) + 1) + 'で達成しました。これがフォールバックスコープ、つまり担当者が確認する提案です。', function (a) {
        rmCurve(a, 4); rmTimebox(a, false);
        a.text('rm-side', '<div class="hd">フォールバックスコープ</div>' +
          li('<b>' + RM_SCORE[2] + '%</b>（スプリント 3）≥ アシスト基準 ' + RM_ASSIST + '%', 'apm-b-yes') +
          li('<b>アシストモード</b>を今すぐベータに出す：担当者が各項目を確認する。') +
          li('チームが改善を続ける間も、ユーザーは価値を得られる。'));
        paint(a, RM_ALL, 'rm-chart rm-side');
      }, 4400),
      step(rmAt('- タイムボックス終了時'), 'タイムボックス終了時のスコアは ' + RM_SCORE[5] + '% (+' + RM_LAST_GAIN + ' 直近スプリント)。目標の ' + RM_AUTO + '% には遠く及びません。決めましょう。ずるずる続けないこと。', function (a) {
        rmCurve(a, 6); rmTimebox(a, true);
        a.text('rm-side', '<div class="hd">タイムボックス時点での判断</div>' +
          li('<b>出す</b>：アシストモードを全員に', 'apm-b-yes') +
          li('<b>転換</b>：最も簡単な 3 項目だけを自動入力') +
          li('<b>中止</b>：完全な自動入力は「後で」へ移す', 'apm-b-no') +
          li('より良いモデルやデータが手に入ったら再開する。'));
        paint(a, RM_ALL, 'rm-chart rm-side');
      }, 4600),
      step(rmAt('# 賭けのポートフォリオ', '- 確率 × 価値', '- 安全な賭け'), 'ロードマップを<b>賭けのポートフォリオ</b>として扱います：確率 × 価値。安全な賭け、中くらいの賭け、そしてムーンショットを 1 つ。', function (a) {
        rmCurve(a, 0); rmTimebox(a, false);
        paint(a, RM_ALL, 'rm-port rm-mix');
      }, 4400),
      step(rmAt('# 確度で語る', '- Now / Next', '- 幅で示し'), '<b>Now / Next / Later</b>（今 / 次 / 後で）の形で、確度レベルを添え、日付ではなく幅で共有し、スプリントごとに更新します。', function (a) {
        paint(a, RM_ALL, ids('rm-col', 3).join(' ') + ' rm-upd');
      }, 4400),
      step(rmAt('- 幅で示し'), 'ステークホルダーは、ずれていく日付の代わりに誠実さを得られます。', function (a) {
        paint(a, RM_ALL, ids('rm-col', 3).join(' ') + ' rm-upd rm-moral');
      }, 3600)
    ]
  });

  /* ======================= 2. Pricing AI features ======================= */
  var prCode = [
    '# AI 機能には実際の単価がある',
    'リクエストごとにトークン = お金を消費',
    '- コスト = 入力トークン × 入力単価',
    '-      + 出力トークン × 出力単価',
    '',
    '# 利用量は偏っている',
    '- 少数のヘビーユーザーがコストの大半を生む',
    '- 利益率はユーザー種別ごとに確認（平均でなく）',
    '',
    '# 価値から価格を決める（コストではなく）',
    '- コストは下限、価値は上限',
    '',
    '# テールを抑える料金モデルを選ぶ',
    '- 定額 + フェアユース · クレジット · 従量',
    '- ハイブリッド：プランに N 回込み、超過は追加料金',
    '',
    '# コストのレバーを引く',
    '- 簡単な処理は小さいモデルへルーティング',
    '- キャッシュで繰り返しを省き、コンテキストを削る',
    '',
    '# 請求ショックをなくす',
    '- 利用量メーターを表示し、上限前に警告',
    '（ここでの価格はすべて架空）'
  ];
  var prAt = finder('ai-pricing', prCode);
  /* fictional prices per 1,000 tokens and a typical meeting summary */
  var PR_IN = 6000, PR_OUT = 800, PR_PIN = 0.002, PR_POUT = 0.008;
  var PR_CIN = PR_IN / 1000 * PR_PIN, PR_COUT = PR_OUT / 1000 * PR_POUT, PR_COST = PR_CIN + PR_COUT;
  if (!near(PR_CIN, 0.012) || !near(PR_COUT, 0.0064) || !near(PR_COST, 0.0184)) throw new Error('ai-pricing: unit cost');
  var PR_PRICE = 8;
  /* user types: [key, label, share of users, summaries / month, tone] */
  var PR_U = [['l', 'ライト', 0.5, 10, 'green'], ['t', '標準', 0.4, 40, 'blue'], ['h', 'ヘビー', 0.1, 400, 'red']];
  var PR_UC = PR_U.map(function (u) { return u[3] * PR_COST; });
  var PR_MG = PR_UC.map(function (c) { return (PR_PRICE - c) / PR_PRICE * 100; });
  var PR_AVG = PR_U.reduce(function (s, u, k) { return s + u[2] * PR_UC[k]; }, 0);
  var PR_SHARE = PR_U.map(function (u, k) { return u[2] * PR_UC[k] / PR_AVG * 100; });
  if (PR_MG.map(function (m) { return m.toFixed(1); }).join() !== '97.7,90.8,8.0' || PR_AVG.toFixed(4) !== '1.1224' ||
      Math.round(PR_SHARE[2]) !== 66) throw new Error('ai-pricing: user data');
  /* hybrid plan: 100 included, then a fictional $0.04 per summary */
  var PR_INCL = 100, PR_OVER = 0.04;
  var PR_HBILL = PR_PRICE + Math.max(0, PR_U[2][3] - PR_INCL) * PR_OVER;
  var PR_HMG = (PR_HBILL - PR_UC[2]) / PR_HBILL * 100;
  if (!near(PR_HBILL, 20) || PR_HMG.toFixed(1) !== '63.2') throw new Error('ai-pricing: hybrid data');
  /* routing: 70% of summaries to a small model at a fictional $0.0023 each */
  var PR_SMALL = 0.0023, PR_ROUTE = 0.7;
  var PR_BLEND = (1 - PR_ROUTE) * PR_COST + PR_ROUTE * PR_SMALL;
  var PR_DROP = (1 - PR_BLEND / PR_COST) * 100;
  if (PR_BLEND.toFixed(5) !== '0.00713' || Math.round(PR_DROP) !== 61) throw new Error('ai-pricing: routing data');
  var PR_HROUTE = PR_U[2][3] * PR_BLEND, PR_HRMG = (PR_PRICE - PR_HROUTE) / PR_PRICE * 100;
  if (PR_HROUTE.toFixed(2) !== '2.85' || Math.round(PR_HRMG) !== 64) throw new Error('ai-pricing: heavy routing data');
  /* value: 10 min saved per summary, typical user, fictional $30/h */
  var PR_MIN = 10, PR_RATE = 30;
  var PR_HRS = PR_U[1][3] * PR_MIN / 60, PR_VAL = PR_HRS * PR_RATE;
  if (PR_HRS.toFixed(1) !== '6.7' || Math.round(PR_VAL) !== 200) throw new Error('ai-pricing: value data');
  var PR_USED = 82;
  var PR_MODELS = [
    ['定額 + フェアユース', '売りやすく、ソフトな上限で守れる', 'gray'],
    ['クレジット', 'プランにクレジットが含まれ、追加パックを購入', 'blue'],
    ['完全従量', '要約ごとに支払い。購入者は予算を立てにくい', 'amber'],
    ['ハイブリッド', '$' + PR_PRICE + ' で ' + PR_INCL + ' 件込み、さらに ' + money(PR_OVER) + ' / 件', 'green']
  ];
  var prUser = function (k, withMargin) {
    var u = PR_U[k];
    return '<div class="hd">' + u[1] + ' · ' + Math.round(u[2] * 100) + '% のユーザー</div>' +
      '<div class="field"><i>要約数 / 月</i><b>' + u[3] + '</b></div>' +
      '<div class="field"><i>AI コスト / 月</i><b>' + money(PR_UC[k]) + '</b></div>' +
      '<div class="apm-b-meter"><i style="width:' + Math.max(3, PR_UC[k] / PR_UC[2] * 100) + '%"></i></div>' +
      (withMargin ? '<div class="field apm-b-mg"><i>利益率 · $' + PR_PRICE + '</i><b>' + PR_MG[k].toFixed(1) + '%</b></div>' : '');
  };
  var prUsers = function (a, withMargin) {
    range(3).forEach(function (k) {
      a.text('pr-u' + k, prUser(k, withMargin));
      tone(a, 'pr-u' + k, withMargin && PR_MG[k] < 50 ? 'red' : PR_U[k][4]);
    });
  };
  var PR_ALL = ['pr-in', 'pr-model', 'pr-out', 'pr-cost', 'pr-vs', 'pr-math', 'pr-share', 'pr-val', 'pr-hy', 'pr-lev', 'pr-meter', 'pr-cap', 'pr-note', 'pr-lev2', 'pr-moral']
    .concat(ids('pr-u', 3), ids('pr-f', 3), ids('pr-m', 4));
  var PR_FLOW = 'pr-in pr-model pr-out pr-cost';
  var PR_USERS = ids('pr-u', 3).concat(ids('pr-f', 3)).join(' ');
  S.push({
    level: 'adv', id: 'ai-pricing', title: 'AI 機能の価格設定', pillar: 'ビジネス', file: 'ai-pricing.md',
    tag: 'AI のリクエストには毎回<b>実際のコスト</b>がかかります。価値から価格を決め、ユーザー種別ごとに利益率を確認し、ヘビーなテールに上限を設けます。',
    code: prCode.join('\n'),
    html: svg(wire('pr-w1', 'M 246 104 L 300 104', {}) + wire('pr-w2', 'M 484 104 L 538 104', {})) +
      I('pr-in', 40, 66, '<b>会議の文字起こし</b><small>' + PR_IN.toLocaleString('en-US') + ' 入力トークン</small>', { w: 204, h: 76, cls: 'apm-b-box blue' }) +
      I('pr-model', 302, 66, '<b>AI モデル</b><small>1,000 トークンあたりの価格</small>', { w: 180, h: 76, cls: 'apm-b-box purple' }) +
      I('pr-out', 540, 66, '<b>要約</b><small>' + PR_OUT + ' 出力トークン</small>', { w: 204, h: 76, cls: 'apm-b-box green' }) +
      I('pr-cost', 200, 168, '≈ <b>' + money(PR_COST, 4) + '</b>（要約 1 件あたり）· Notewise（価格は架空）', { w: 400, cls: 'apm-b-tag amber' }) +
      I('pr-vs', 150, 214, '従来の SaaS のボタンは、1 クリックあたりのコストがほぼゼロ。このボタンは押すたびにお金がかかる。', { w: 500, cls: 'apm-b-tag gray' }) +
      I('pr-math', 170, 262, '<div class="hd">要約 1 件あたりのコスト</div>' +
        '<div class="field"><i>' + PR_IN.toLocaleString('en-US') + ' 入力 × ' + money(PR_PIN, 3) + ' / 1k</i><b>' + money(PR_CIN, 4) + '</b></div>' +
        '<div class="field"><i>' + PR_OUT + ' 出力 × ' + money(PR_POUT, 3) + ' / 1k</i><b>' + money(PR_COUT, 4) + '</b></div>' +
        '<div class="field apm-b-tot"><i>合計</i><b>' + money(PR_COST, 4) + '</b></div>', { w: 460, cls: 'card amber' }) +
      range(3).map(function (k) {
        return fig('pr-f' + k, 40 + k * 246 + 82, 14, ['Lin', 'Ravi', 'Ola'][k], PR_U[k][1].toLowerCase() + ' ユーザー', PR_U[k][4]) +
          I('pr-u' + k, 40 + k * 246, 122, '', { w: 228, cls: 'card ' + PR_U[k][4] });
      }).join('') +
      I('pr-share', 40, 300, '<div class="apm-b-cap">AI コスト全体に占める割合</div><div class="apm-b-stack">' + PR_U.map(function (u, k) {
        return '<i class="' + u[4] + '" style="width:' + PR_SHARE[k].toFixed(1) + '%">' + (PR_SHARE[k] > 7 ? u[1] + ' ' + Math.round(PR_SHARE[k]) + '%' : '') + '</i>';
      }).join('') + '</div><div class="apm-b-p">ユーザーのわずか <b>' + Math.round(PR_U[2][2] * 100) + '%</b> が、コストの <b>' + Math.round(PR_SHARE[2]) + '%</b> を占めます。平均利益率（' +
        ((PR_PRICE - PR_AVG) / PR_PRICE * 100).toFixed(0) + '%）ではそれが見えません。</div>', { w: 720 }) +
      I('pr-val', 40, 40, '<div class="hd">価格はどこに置くべきか？（典型的なユーザー、縮尺は不正確）</div><div class="apm-b-ladder">' +
        '<div class="apm-b-rung red"><b>' + money(PR_UC[1]) + '</b><span>提供コスト</span><small>下限</small></div>' +
        '<div class="apm-b-rung blue"><b>$' + PR_PRICE + '</b><span>価格</span><small>アドオン / 月</small></div>' +
        '<div class="apm-b-rung green"><b>≈ $' + Math.round(PR_VAL) + '</b><span>ユーザーにとっての価値</span><small>' + PR_HRS.toFixed(1) + ' 時間の節約 × $' + PR_RATE + '/h</small></div></div>' +
        '<div class="apm-b-p">' + PR_U[1][3] + ' 件の要約 × ' + PR_MIN + ' 分の節約 = 月 ' + PR_HRS.toFixed(1) + ' 時間。価格は価値より十分低く、コストより十分高くします。</div>', { w: 720, cls: 'card gray' }) +
      PR_MODELS.map(function (m, k) {
        return I('pr-m' + k, 40 + (k % 2) * 366, 40 + Math.floor(k / 2) * 92, '<b>' + m[0] + '</b><small>' + m[1] + '</small>', { w: 350, h: 78, cls: 'apm-b-box ' + m[2] });
      }).join('') +
      I('pr-hy', 140, 236, '<div class="hd">ハイブリッドプランのヘビーユーザー</div>' +
        '<div class="field"><i>請求額：$' + PR_PRICE + ' + ' + (PR_U[2][3] - PR_INCL) + ' × ' + money(PR_OVER) + '</i><b>' + money(PR_HBILL) + '</b></div>' +
        '<div class="field"><i>AI コスト</i><b>' + money(PR_UC[2]) + '</b></div>' +
        '<div class="field apm-b-tot"><i>利益率（以前は ' + PR_MG[2].toFixed(1) + '%)</i><b>' + PR_HMG.toFixed(1) + '%</b></div>', { w: 520, cls: 'card green' }) +
      I('pr-lev', 40, 40, '<div class="hd">コストのレバー · 要約 1 件あたりのコスト</div>' +
        '<div class="apm-b-hbar"><span>ルーティング前</span><i class="red" style="width:100%"></i><b>' + money(PR_COST, 4) + '</b></div>' +
        '<div class="apm-b-hbar"><span>ルーティング後</span><i class="green" style="width:' + (100 * PR_BLEND / PR_COST).toFixed(1) + '%"></i><b>' + money(PR_BLEND, 4) + '</b></div>' +
        li('<b>ルーティング</b> ' + Math.round(PR_ROUTE * 100) + '% の要約（短く単純な会議）を小さいモデルへ。1 件 ' + money(PR_SMALL, 4) + ' → <b>−' + Math.round(PR_DROP) + '%</b>') +
        li('繰り返しの処理は<b>キャッシュ</b>し、送信前に文字起こしを<b>削る</b>（雑談を除く）') +
        li('レバーを引くたびに品質を確認する。安くても誤った要約は節約ではない。'), { w: 720, cls: 'card gray' }) +
      I('pr-meter', 140, 40, '<div class="hd">今月の AI 要約</div><div class="apm-b-meter apm-b-big"><i style="width:' + PR_USED + '%"></i><em style="left:80%"></em></div>' +
        '<div class="apm-b-p"><b>' + PR_USED + ' / ' + PR_INCL + '</b> の込み要約を使用 · 超過分は 1 件 ' + money(PR_OVER) + '</div>', { w: 520, cls: 'card amber' }) +
      I('pr-cap', 140, 160, '<span class="chip amber">80% で警告</span><span class="chip blue">管理者の支出上限</span><span class="chip red">無料プランはハードキャップ</span>', { w: 520, cls: 'apm-b-row' }) +
      I('pr-lev2', 120, 268, 'ヘビーユーザー（定額 $' + PR_PRICE + '）：コスト ' + money(PR_UC[2]) + ' → ' + money(PR_HROUTE) + ' · 利益率 ' + PR_MG[2].toFixed(0) + '% → ' + PR_HRMG.toFixed(0) + '%', { w: 560, cls: 'apm-b-tag green' }) +
      I('pr-note', 160, 214, '<b>Notewise</b> · 込みの要約の 80% を使用しました。追加分は 1 件 ' + money(PR_OVER) + ' です。または Team プランに切り替えてください。', { w: 480, cls: 'apm-b-bub apm-b-bl blue' }) +
      moral('pr-moral', '価値が価格を決め、コストが下限を決める。そしてヘビーなテールには上限が必要'),
    steps: [
      step(prAt('# AI 機能には', 'リクエストごとに'), 'AI の要約は無料では提供できません。リクエストのたびにモデルへ<b>トークン</b>が送られ、トークンにはお金がかかります。', function (a) {
        a.draw('pr-w1 pr-w2');
        paint(a, PR_ALL, PR_FLOW + ' pr-vs');
        a.later(300, function () { a.send('pr-in', 'pr-model', PR_IN.toLocaleString('en-US') + ' トークン'); });
        a.later(1100, function () { a.send('pr-model', 'pr-out', PR_OUT + ' トークン'); });
      }, 4200),
      step(prAt('- コスト = 入力トークン', '-      + 出力'), '1 リクエストのコスト = 入力トークン × 入力単価 + 出力トークン × 出力単価。ここでは <b>' + money(PR_COST, 4) + '</b>.', function (a) {
        a.draw('pr-w1 pr-w2');
        paint(a, PR_ALL, PR_FLOW + ' pr-math');
      }, 4200),
      step(prAt('# 利用量は偏っている', '- 少数のヘビーユーザー'), 'ユーザーによって大きく異なります。ヘビーユーザーは典型的なユーザーの <b>' + (PR_U[2][3] / PR_U[1][3]) + '×</b> の要約を作ります。', function (a) {
        a.rm('pr-w1 pr-w2', 'drawn');
        prUsers(a, false); mood(a, 'pr-f2', null);
        paint(a, PR_ALL, PR_USERS);
      }, 4200),
      step(prAt('- 利益率は'), '定額 <b>$' + PR_PRICE + '</b> では、ライトユーザーの利益率は ' + PR_MG[0].toFixed(0) + '% ですが、ヘビーユーザーはわずか <b>' + PR_MG[2].toFixed(1) + '%</b>.', function (a) {
        prUsers(a, true);
        paint(a, PR_ALL, PR_USERS);
        mood(a, 'pr-f2', 'sad');
        a.later(300, function () { a.flash('pr-u2'); });
      }, 4400),
      step(prAt('- 少数のヘビーユーザー', '- 利益率は'), '平均は問題なさそうですが、ユーザーの <b>' + Math.round(PR_U[2][2] * 100) + '%</b> がコストの <b>' + Math.round(PR_SHARE[2]) + '%</b> を生んでいます。テールに備えて計画します。', function (a) {
        prUsers(a, true);
        paint(a, PR_ALL, PR_USERS + ' pr-share');
        mood(a, 'pr-f2', 'sad');
      }, 4400),
      step(prAt('# 価値から価格', '- コストは下限'), 'コストは<b>下限</b>にすぎません。価格は<b>価値</b>、つまりユーザーが節約できる時間から決まります。', function (a) {
        paint(a, PR_ALL, 'pr-val');
      }, 4400),
      step(prAt('# テールを抑える', '- 定額 + フェアユース', '- ハイブリッド'), 'テールを抑える料金モデルを選びます。<b>ハイブリッド</b>プランなら、ヘビーユーザーでも利益率 ' + PR_HMG.toFixed(0) + '% で黒字を保てます。', function (a) {
        a.rm(ids('pr-m', 4), 'apm-b-now');
        a.add('pr-m3', 'apm-b-now');
        paint(a, PR_ALL, ids('pr-m', 4).join(' ') + ' pr-hy');
      }, 4600),
      step(prAt('# コストのレバー', '- 簡単な処理は', '- キャッシュ'), '下限そのものも下げます。簡単な処理は<b>小さいモデル</b>へルーティングし、キャッシュし、入力を削ります。そして品質を再確認します。', function (a) {
        paint(a, PR_ALL, 'pr-lev pr-lev2');
      }, 4600),
      step(prAt('# 請求ショックをなくす', '- 利用量メーター', '（ここでの価格'), '利用量を見える化します。メーター、上限前の警告、管理者向けの支出上限。請求ショックをなくします。', function (a) {
        paint(a, PR_ALL, 'pr-meter pr-cap pr-note pr-moral');
      }, 4200)
    ]
  });

  /* ======================= 3. Staged launches & kill switches ======================= */
  var slCode = [
    '# AI を一度に全員へ公開しない',
    '評価で見逃した失敗を実ユーザーが見つける',
    '',
    '# ロールアウトの階段',
    '社員 → 1% → 5% → 25% → 100%',
    '- 各段階で、学べるだけ十分に留まる',
    '',
    '# ゲートはローンチ前に合意する',
    '- 品質：低評価率',
    '- 安全性：1 万件あたりのフラグ付き回答',
    '- 速度 + コスト：p95 レイテンシ、$ / チャット',
    '- 赤のゲートが 1 つでも → 停止かロールバック',
    '',
    '# キルスイッチ',
    '- フラグ 1 つで AI の経路をオフにする',
    '- 指名された担当者が引く。会議は不要',
    '',
    '# フォールバック：良いものから安全なものへ',
    '大きいモデル → 小さいモデル → FAQ リンク',
    '→ 機能を隠す。ページは動き続ける',
    '',
    '# ローンチのランブック',
    '- ダッシュボード、オンコール、連絡の準備',
    '- 修正し、再テストしてから再び上る'
  ];
  var slAt = finder('staged-launch', slCode);
  /* gates: [label, limit, unit, decimals] — a value passes when value <= limit (fictional) */
  var SL_G = [
    ['低評価率', 8, '%', 1],
    ['1 万件あたりのフラグ', 2, '', 0],
    ['p95 レイテンシ', 3, ' s', 1],
    ['チャットあたりのコスト', 0.01, '', 3]
  ];
  /* rungs: [label, hold] */
  var SL_R = [['社内', '1 週間'], ['1%', '3 日'], ['5%', '1 週間'], ['25%', '1 週間'], ['100%', '監視']];
  /* measured values per rung (fictional); index 3 = first try at 25%, 4 = 25% after the fix, 5 = 100% */
  var SL_V = [
    [6.1, 0, 2.4, 0.008],
    [6.8, 1, 2.6, 0.008],
    [7.2, 1, 2.7, 0.009],
    [11.5, 2, 2.9, 0.009],
    [7.0, 1, 2.8, 0.009],
    [7.1, 1, 2.9, 0.009]
  ];
  var slPass = function (v) { return v.every(function (x, g) { return x <= SL_G[g][1]; }); };
  if (SL_V.map(slPass).join() !== 'true,true,true,false,true,true' || !(SL_V[3][0] > SL_G[0][1])) throw new Error('staged-launch: gate data');
  var SL_FB = [
    ['大きいモデル', '最良の回答', 'green'],
    ['小さいモデル', '遅い・エラー時', 'blue'],
    ['FAQ リンク', '検索、AI なし', 'amber'],
    ['チャットを隠す', 'ページは動き続ける', 'gray']
  ];
  var slFmt = function (g, v) { var G = SL_G[g]; return (g === 3 ? '$' : '') + v.toFixed(G[3]) + G[2]; };
  var slGates = function (a, row) {
    SL_G.forEach(function (G, g) {
      var v = row ? row[g] : null, ok = v === null || v <= G[1];
      a.text('sl-gv' + g, v === null ? '—' : slFmt(g, v));
      a.text('sl-gs' + g, v === null ? '' : ok ? '✓' : '✗ 赤');
      tone(a, 'sl-gr' + g, v === null ? 'gray' : ok ? 'green' : 'red');
    });
  };
  /* rung states: string of 5 chars: d done, n now, f fail, t todo */
  var slLadder = function (a, st) {
    range(5).forEach(function (k) {
      a.rm('sl-r' + k, 'apm-b-now');
      tone(a, 'sl-r' + k, { d: 'green', n: 'blue', f: 'red', t: 'gray' }[st[k]]);
      if (st[k] === 'n' || st[k] === 'f') a.add('sl-r' + k, 'apm-b-now');
    });
  };
  var slSwitch = function (a, on) {
    if (on) a.add('sl-ks', 'apm-b-on'); else a.rm('sl-ks', 'apm-b-on');
    a.text('sl-kst', on ? 'ON' : 'OFF');
  };
  var slFb = function (a, n) { range(4).forEach(function (k) { if (k === n) a.add('sl-fb' + k, 'apm-b-now'); else a.rm('sl-fb' + k, 'apm-b-now'); }); };
  var SL_ALL = ['sl-big', 'sl-bigt', 'sl-crowd', 'sl-ksn', 'sl-lad', 'sl-gates', 'sl-side', 'sl-ks', 'sl-sam', 'sl-bs', 'sl-fbh', 'sl-msg', 'sl-run', 'sl-moral']
    .concat(ids('sl-r', 5), ids('sl-fb', 4));
  var SL_LAD = 'sl-lad ' + ids('sl-r', 5).join(' ');
  var slSide = function (a, hd, rows) { a.text('sl-side', '<div class="hd">' + hd + '</div>' + rows.map(function (r) { return li(r[0], r[1]); }).join('')); };
  S.push({
    level: 'adv', id: 'staged-launch', title: '段階的ローンチとキルスイッチ', pillar: 'ローンチ', file: 'staged-launch.md',
    tag: '事前に合意したゲートで<b>ロールアウトの階段</b>を上り、<b>キルスイッチ</b>とフォールバックを準備しておきます。',
    code: slCode.join('\n'),
    html: svg(range(3).map(function (k) {
      var x = 40 + k * 186 + 160;
      return wire('sl-fa' + k, 'M ' + (x + 2) + ' 236 L ' + (x + 24) + ' 236', {});
    }).join('')) +
      I('sl-big', 200, 60, '<b>1 日目：ユーザーの 100%</b><small>Shopwise ショッピングアシスタント · 一斉ローンチ</small>', { w: 400, h: 96, cls: 'apm-b-box red' }) +
      I('sl-bigt', 140, 190, '1 つの悪い回答パターンが、誰かが気付く前にすべての顧客に届く。', { w: 520, cls: 'apm-b-tag red' }) +
      I('sl-lad', 40, 20, 'ロールアウトの階段 · AI アシスタントを使えるユーザーの割合', { w: 600, cls: 'apm-b-cap' }) +
      SL_R.map(function (r, k) {
        return I('sl-r' + k, 40 + k * 142, 48, '<b>' + r[0] + '</b><small>維持 ' + r[1] + '</small>', { w: 128, h: 56, cls: 'apm-b-rungbox gray' });
      }).join('') +
      I('sl-gates', 40, 126, '<div class="hd">ローンチゲート · 1 日目の前に合意</div>' + SL_G.map(function (G, g) {
        return '<div id="' + P + 'sl-gr' + g + '" class="apm-b-gate gray"><span>' + G[0] + '</span><em>≤ ' + slFmt(g, G[1]) + '</em><b id="' + P + 'sl-gv' + g + '">—</b><i id="' + P + 'sl-gs' + g + '"></i></div>';
      }).join(''), { w: 430, cls: 'card gray' }) +
      I('sl-side', 494, 126, '', { w: 270, cls: 'card gray' }) +
      I('sl-ks', 470, 130, '<span class="apm-b-ksl">AI アシスタント</span><span class="apm-b-toggle"><i></i></span><b id="' + P + 'sl-kst">ON</b>', { w: 290, cls: 'apm-b-ks' }) +
      I('sl-ksn', 470, 200, '<div class="hd">良いキルスイッチ</div>' + li('フラグ 1 つ、デプロイ不要、数秒で効く') + li('指名された担当者：オンコールの PM、安全性の責任者') + li('インシデント中ではなく、ローンチ前にテスト済み'), { w: 290, cls: 'card red' }) +
      I('sl-crowd', 200, 250, range(40).map(function () { return '<i></i>'; }).join(''), { w: 400, cls: 'apm-b-crowd' }) +
      fig('sl-sam', 150, 280, 'Sam', 'オンコールの PM', 'blue') +
      bub('sl-bs', 60, 170, 340, 'bl', 'blue') +
      I('sl-fbh', 40, 150, 'フォールバックの連鎖 · 段階ごとに質は下がるが安全になる。ページは決して壊れない', { w: 600, cls: 'apm-b-cap' }) +
      SL_FB.map(function (f, k) {
        return I('sl-fb' + k, 40 + k * 186, 196, '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 160, h: 80, cls: 'apm-b-box ' + f[2] });
      }).join('') +
      I('sl-msg', 160, 300, '<b>顧客に見えるもの</b><br>「アシスタントはただいま休止中です。よくある質問への回答はこちらです：…」', { w: 480, cls: 'apm-b-bub apm-b-bl gray' }) +
      I('sl-run', 494, 126, '<div class="hd">ローンチのランブック</div>' +
        li('4 つのゲートすべてのライブダッシュボード') + li('オンコールの PM + エンジニアを指名') + li('スイッチを引ける人：Sam、Lee') +
        li('サポートチームに周知済み、ステータスメッセージも準備済み') + li('ロールバック = フラグの値を 1 つ変えるだけ'), { w: 270, cls: 'card blue' }) +
      moral('sl-moral', 'ゆっくり上り、ゲートを見守り、「オフ」をワンクリックの判断にする'),
    steps: [
      step(slAt('# AI を一度に全員へ', '実ユーザー'), '一斉ローンチでは、AI が<b>一度に全員</b>に表示されます。評価で見逃した失敗を実ユーザーが見つけます。', function (a) {
        a.rm(ids('sl-fa', 3), 'drawn');
        paint(a, SL_ALL, 'sl-big sl-bigt sl-crowd');
      }, 4000),
      step(slAt('# ロールアウトの階段', '社員 →', '- 各段階で'), '代わりに<b>階段</b>を上ります。まず社員、次に 1%、5%、25%、100%。各段階で、学べるだけ十分に留まります。', function (a) {
        slLadder(a, 'ttttt');
        paint(a, SL_ALL, SL_LAD);
        range(5).forEach(function (k) { a.later(200 + k * 250, function () { a.flash('sl-r' + k); }); });
      }, 4200),
      step(slAt('# ゲートは', '- 品質：', '- 安全性：', '- 速度 + コスト：'), '1 日目の前に<b>ゲート</b>を合意します。品質、安全性、速度、コストのそれぞれに上限と責任者を決めます。', function (a) {
        slLadder(a, 'ttttt'); slGates(a, null);
        slSide(a, 'なぜ先に合意するのか？', [['その場になると、誰もが続けたくなる。'], ['書かれた上限があれば、「止めるべき？」が事実の問題になる。'], ['ゲートごとの責任者：PM、安全性、エンジニア、財務。']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
      }, 4400),
      step(slAt('社員 →'), '社員が 1 週間使います。4 つのゲートはすべて<b>緑</b>なので、チームは次の段へ上ります。', function (a) {
        slLadder(a, 'ntttt'); slGates(a, SL_V[0]);
        slSide(a, '段 1 · 社員', [['社員が実際のタスクで試し、おかしな回答を報告。'], ['すべてのゲートが緑 ✓', 'apm-b-yes']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
      }, 4000),
      step(slAt('- 各段階で'), '顧客の 1%、次に 5% へ。低評価率はじわじわと ' + SL_V[2][0] + '% まで上がりましたが、まだ上限の ' + SL_G[0][1] + '% を下回っています。', function (a) {
        slLadder(a, 'ddntt'); slGates(a, SL_V[2]);
        slSide(a, '段 3 · ユーザーの 5%', [['低評価 ' + SL_V[1][0] + '% → ' + SL_V[2][0] + '%：要注意。'], ['すべてのゲートはまだ緑 ✓', 'apm-b-yes']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
      }, 4200),
      step(slAt('- 赤のゲートが'), '25% で低評価率が <b>' + SL_V[3][0] + '%</b> に急上昇。赤のゲートです。チームは同日中に 5% へロールバックします。', function (a) {
        slLadder(a, 'dddft'); slGates(a, SL_V[3]);
        slSide(a, '段 4 · 25% — 赤のゲート', [['低評価 ' + SL_V[3][0] + '% &gt; ' + SL_G[0][1] + '%', 'apm-b-no'], ['原因：スペイン語の質問が評価セットになかった。'], ['対応：5% に戻し、スペイン語の事例を 200 件追加。']]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-side');
        a.later(400, function () { a.flash('sl-gr0', 'shake'); });
      }, 4600),
      step(slAt('# キルスイッチ', '- フラグ 1 つで', '- 指名された担当者'), '深刻な事態（例：有害な回答）では、<b>キルスイッチ</b>で全員に対して AI の経路をオフにします。指名された担当者が引きます。会議は不要です。', function (a) {
        slLadder(a, 'dddft'); slSwitch(a, true);
        a.text('sl-bs', '「10 分でフラグ付きの回答が 2 件。オフにして、チームを呼び出します。」');
        paint(a, SL_ALL, SL_LAD + ' sl-ks sl-ksn sl-sam sl-bs');
        mood(a, 'sl-sam', 'sad');
        a.later(900, function () { slSwitch(a, false); a.flash('sl-ks'); });
      }, 4600),
      step(slAt('# フォールバック', '大きいモデル →', '→ 機能を隠す'), 'AI がオフになると、ページは段階的にフォールバックします。小さいモデル、次に単純な<b>FAQ リンク</b>、最後にチャットを隠します。', function (a) {
        slLadder(a, 'dddft'); slSwitch(a, false);
        a.draw(ids('sl-fa', 3));
        slFb(a, 2);
        paint(a, SL_ALL, 'sl-fbh sl-msg ' + ids('sl-fb', 4).join(' '));
      }, 4600),
      step(slAt('- 修正し、再テスト'), '修正後、評価セットにスペイン語が加わりました。25% は緑（' + SL_V[4][0] + '%）、続いて 100% も（' + SL_V[5][0] + '%).', function (a) {
        a.rm(ids('sl-fa', 3), 'drawn'); slFb(a, -1); slSwitch(a, true);
        slLadder(a, 'ddddn'); slGates(a, SL_V[5]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-run');
      }, 4400),
      step(slAt('# ローンチのランブック', '- ダッシュボード'), '短い<b>ランブック</b>があれば、手順が定型化されます。ダッシュボード、オンコールの担当者名、スイッチを引ける人、サポートへの周知です。', function (a) {
        a.rm(ids('sl-fa', 3), 'drawn'); slFb(a, -1); slSwitch(a, true);
        slLadder(a, 'ddddd'); slGates(a, SL_V[5]);
        paint(a, SL_ALL, SL_LAD + ' sl-gates sl-run sl-moral');
      }, 4200)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-roadmap': {
      facts: [
        ['確率的なプロダクト', '品質は「はい / いいえ」ではなく分布です。どこまで良くなるかは、作って計測して初めてわかります'],
        ['品質基準', '合意した評価セットで計測したレベル。そのレベルに達すれば、特定のスコープを安全かつ有用に出せます'],
        ['ステージゲート', '探索 → プロトタイプ → ベータ → GA。各ステージにタイムボックスと出口基準があります'],
        ['フォールバックスコープ', 'より低い基準で出せる、小さな版（自動化ではなくアシスト、項目を減らす、1 言語のみ）'],
        ['期待値', '成功確率 × うまくいった場合の価値。賭けを比較する方法であり、約束する予測ではありません'],
        ['ここでは扱わないこと', '一般的なアウトカム型ロードマップと RICE スコアリングはプロダクトマネジメントのトラックで扱います。このレッスンでは AI 特有の不確実性を加えます']
      ],
      pitfalls: [
        'プロトタイプもないうちに、スライドに「AI 自動入力 · Q2」と載せること。',
        '調査スパイクをタイムボックスなしで続けること（2 週間ごとに「あと 2 週間」）。',
        '固定の評価セットではなく、デモで進捗を測ること。',
        'ロードマップがムーンショットだけで、1 年間何も出ないこと。',
        '不確実性を隠すこと。予告なしに日付がずれると、ステークホルダーはだまされたと感じます。'
      ],
      uses: [
        '従来の機能と AI の賭けの両方を抱えるチームの四半期計画。',
        '営業が顧客に約束できることの説明（今はアシスト、自動化は「後で」）。',
        '頭打ちになったモデル改善に資金を出し続けるかどうかの判断。'
      ],
      interview: [
        { q: 'モデルがうまくいくかわからないとき、AI 機能をどうロードマップに載せますか？', a: '機能と日付の代わりに課題と品質基準を書き、タイムボックス付きのスパイクを実施し、確度レベルを添えて Now/Next/Later で示します。さらに、低い基準で出せるフォールバックスコープも定義します。' },
        { q: 'モデルは最初のスプリントで +9 ポイント、最後のスプリントで +0.5 ポイント改善しました。どうしますか？', a: '頭打ちとして扱います。タイムボックス終了時に、基準を満たすもの（例：アシストモード）を出すか、より狭いスコープに転換するか、中止します。新しいデータやより良いモデルなど、何があれば再開するかも書き留めます。' }
      ]
    },

    'ai-pricing': {
      facts: [
        ['単価', '入力トークン × 入力単価 + 出力トークン × 出力単価（ツールや検索の費用があれば加算）。ここでの価格は架空です'],
        ['ヘビーテール', 'AI 機能の利用量は大きく偏ることが多く、少数のユーザーがコストの大半を生むことがあります'],
        ['価値ベースの価格', '顧客にとっての価値（節約できる時間、収益）から決めます。コストは下限を決めます'],
        ['料金モデル', 'フェアユース付きの定額、クレジット、完全従量、またはハイブリッド（プランに N 回込み、以降は超過料金）'],
        ['コストのレバー', 'モデルのルーティング、キャッシュ、コンテキストの短縮、急がない処理のバッチ化。必ず品質を再確認します'],
        ['ここでは扱わないこと', '一般的な価格設定とパッケージング（ティア、アンカー、Good-Better-Best）はプロダクトマネジメントのトラックで扱います']
      ],
      pitfalls: [
        'AI アドオンを、「無制限」利用の従来の SaaS 機能のように価格設定すること。',
        '平均利益率だけを確認し、ヘビーユーザーを見落とすこと。',
        '現在のモデルコストを基に、変動への余裕なしで価格を約束すること。',
        '品質の低下を測らずに、小さいモデルでコストを削ること。',
        '顧客の解約につながる、予期しない超過請求。'
      ],
      uses: [
        '利用量の分布から、プランに含める量を決める。',
        '財務レビュー：ユーザーセグメントごとの利益率と、次の四半期のコスト予測。',
        '無料プランにハードキャップが必要かどうかの判断。'
      ],
      interview: [
        { q: 'AI 要約のアドオンをどう価格設定しますか？', a: '価値（節約できる時間）を見積もり、リクエストごと・ユーザーセグメントごとのコストを計算し、ヘビーなテールでも利益が出る料金モデルを選びます。多くの場合、込みの量と超過料金があるハイブリッドで、請求ショックが起きないよう利用量メーターも付けます。' },
        { q: 'AI アドオンの利益率が縮小しています。どんなレバーがありますか？', a: '単純なリクエストを小さいモデルへルーティングし、繰り返しの処理をキャッシュし、入力を削り、込みの量や超過料金を調整し、フェアユースの上限を加えます。変更のたびに品質を計測します。' }
      ]
    },

    'staged-launch': {
      facts: [
        ['ロールアウトの階段', '社員 → 少数の % → より多くの % → 全員。各段階で、実際の行動が見えるまで十分に留まります'],
        ['ローンチゲート', '品質、安全性、レイテンシ、コストについて事前に合意した上限。それぞれに責任者がいます'],
        ['キルスイッチ', 'デプロイなしで、AI の経路を即座にオフにするフィーチャーフラグ'],
        ['フォールバックの連鎖', 'より安全な経路（小さいモデル、AI なしの検索、非表示）へ段階的に縮退し、ページが動き続けるようにします'],
        ['ランブック', 'ダッシュボード、オンコールの担当者名、スイッチを引ける人、サポートと連絡の準備'],
        ['ここでは扱わないこと', 'フラグとカナリアの仕組みは DevOps（フィーチャーフラグ）と MLOps（カナリアと A/B）のレッスンで扱います。このレッスンは PM 側の視点、つまりゲート、フォールバック、判断です']
      ],
      pitfalls: [
        '誰もが続けたくなっているローンチ後に、ゲートの上限を合意すること。',
        '引くのにデプロイや会議が必要なキルスイッチ。',
        'フォールバックがなく、AI をオフにするとページが壊れること。',
        '割合だけで展開し、失敗しているセグメント（ある言語、ある地域）を見逃すこと。',
        '修正後に評価セットを再実行せずに、再び階段を上ること。'
      ],
      uses: [
        '顧客向けのチャットアシスタントのローンチ。',
        '同じ機能の裏で新しいモデルバージョンに切り替えること。',
        '新しい市場や言語で AI 機能をオンにすること。'
      ],
      interview: [
        { q: 'AI アシスタントのローンチ計画を設計してください。', a: '保持期間付きの階段（社員、1%、5%、25%、100%）。低評価率、フラグ付き回答、p95 レイテンシ、チャットあたりのコストのゲートを事前に合意。指名された担当者のいるキルスイッチ。フォールバックの連鎖。ダッシュボードと連絡体制を含むランブック。' },
        { q: '25% でゲートが赤になりました。どうなりますか？', a: '最後に緑だった段へロールバックし（安全性の問題ならキルスイッチを引き）、原因を見つけ、失敗したケースを評価セットに加え、修正し、再テストしてから、再び上ります。' }
      ]
    }
  });
})();
