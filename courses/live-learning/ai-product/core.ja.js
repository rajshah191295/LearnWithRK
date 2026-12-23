/* AI Product Management track — Foundations lessons (level 'core'): the AI product manager, is AI the right
 * tool, and designing for uncertain output.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: core.css (every class and id prefixed apm-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(100 * n / d); };

  /* note-line lookup: at('text a', 'text b') -> index (or array) of the first note line containing each text */
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* per-lesson id helpers: Q('a b') -> 'apm-a-x-a apm-a-x-b'; paint shows exactly `on` among `all` (short keys) */
  var ider = function (pre) {
    return function (s) { return String(s).trim().split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }).join(' '); };
  };
  var painter = function (Q, all) {
    var list = all.trim().split(/\s+/);
    return function (a, on) {
      var keep = {};
      on.trim().split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
      var off = list.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(Q(off.join(' ')));
      if (on.trim()) a.show(Q(on));
    };
  };
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="apm-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="apm-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="apm-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="apm-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="apm-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="apm-a-mo apm-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="apm-a-mo apm-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="apm-a-mo apm-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'apm-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'apm-a-hap apm-a-sad'); if (m) a.add(id, 'apm-a-' + m); };
  var li = function (html, cls) { return '<div class="apm-a-li ' + (cls || '') + '">' + html + '</div>'; };
  var bar = function (label, w, val, t) {
    return '<div class="apm-a-bar ' + (t || 'gray') + '"><span>' + label + '</span><em><i style="width:' + w + '%"></i></em><b>' + val + '</b></div>';
  };
  var card = function (id, x, y, w, t, h) { return I(id, x, y, '', { w: w, h: h, cls: 'card ' + (t || 'gray') + ' apm-a-side hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'apm-a-tag ' + (t || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. The AI Product Manager ======================= */
  var rlCode = [
    '# AI で変わること',
    '- 同じ入力でも出力が変わる',
    '- 「完了」＝十分な品質を、十分な頻度で',
    '- 品質は曲線であり、チェックボックスではない',
    '',
    '# AI PM の追加の仕事',
    '1. 定義：「良い」を実例で示す',
    '2. 値付け：エラーの種類ごとにコストを付ける',
    '3. データ計画：どこから来るのかを把握する',
    '4. モデル選定：モデルとベンダーをチームで選ぶ',
    '5. 誤り前提の設計：AI が間違えたときに備える',
    '',
    '# 一緒に働く相手',
    '- ML / データサイエンス：何が可能か',
    '- エンジニアリング：速度、コスト、信頼性',
    '- デザイン：信頼感、信頼度、リカバリー',
    '- 法務・リスク：データ、安全性、表示内容',
    '',
    '# ループに終わりはない',
    'リリース → 計測 → データ収集 → 改善'
  ];
  var rlAt = finder(rlCode, 'ai-pm-role');
  var Rq = ider('apm-a-r-');
  /* five runs of the same ticket through an AI summariser: [summary, 1 = good] */
  var RL_AI = [
    ['商品が壊れて届いた。返金希望', 1],
    ['注文 418 が破損 → 返金依頼', 1],
    ['顧客が配達時期を問い合わせ', 0],
    ['注文が破損、返金を希望', 1],
    ['返金依頼：商品が壊れて届いた', 1]
  ];
  var RL_GOOD = sum(RL_AI.map(function (r) { return r[1]; }));
  var RL_PCT = pct(RL_GOOD, RL_AI.length);
  if (RL_GOOD !== 4 || RL_PCT !== 80) throw new Error('ai-pm-role: run data');
  /* weekly quality (% good on the team's example set) and the launch target */
  var RL_Q = [62, 71, 78, 83, 86, 88], RL_TARGET = 85;
  var RL_HIT = RL_Q.findIndex(function (v) { return v >= RL_TARGET; });
  var RL_GAIN = RL_Q.slice(1).map(function (v, k) { return v - RL_Q[k]; });
  if (RL_HIT !== 4 || RL_GAIN.join() !== '9,7,5,3,2') throw new Error('ai-pm-role: quality data');
  /* error prices for an "urgent ticket" flag */
  var RL_FA = 0.5, RL_MISS = 40, RL_RATIO = RL_MISS / RL_FA;
  if (RL_RATIO !== 80) throw new Error('ai-pm-role: error prices');
  var RL_JOBS = ['① 「良い」の定義', '② エラーの値付け', '③ データ', '④ モデル', '⑤ 誤ったとき'];
  var RL_SAY = ['良い要約とはどういうものか、合意できますか？', 'どちらの誤りの方が痛いですか？ それはどのくらい？', '事例はどこから集めますか？ 使ってよいものですか？', '', 'AI が間違えたとき、ユーザーはどうしますか？'];
  var RL_TEAM = [
    ['t0', 120, 70, 'Ana', 'ML · データサイエンス', '何が可能か', 'purple'],
    ['t1', 616, 70, 'Kenji', 'エンジニアリング', '速度 · コスト · 信頼性', 'blue'],
    ['t2', 120, 262, 'Sam', 'デザイン', '信頼感 · リカバリー', 'amber'],
    ['t3', 616, 262, 'Lee', '法務・リスク', 'データ · 安全性 · 表示内容', 'red']
  ];
  var RL_LOOP = [['l0', 330, 52, 'リリース', '小さく、フラグの裏で', 'blue'], ['l1', 560, 168, '測定する', '品質 · 利用 · コスト', 'purple'],
    ['l2', 330, 284, 'データ収集', '編集 · 評価', 'amber'], ['l3', 100, 168, '改善', 'プロンプト · データ · モデル', 'green']];
  var rlChart = function () {
    var X = function (k) { return 50 + k * 72; }, Y = function (v) { return 220 - (v - 55) * 5; };
    var pts = RL_Q.map(function (v, k) { return X(k) + ',' + Y(v); }).join(' ');
    return '<div class="hd">事例セットでの品質（週ごと）</div><svg width="440" height="250" viewBox="0 0 440 250">' +
      '<line class="apm-a-ax" x1="40" y1="225" x2="430" y2="225"/><line class="apm-a-ax" x1="40" y1="20" x2="40" y2="225"/>' +
      '<line class="apm-a-tg" x1="40" y1="' + Y(RL_TARGET) + '" x2="430" y2="' + Y(RL_TARGET) + '"/>' +
      '<text class="apm-a-tgl" x="300" y="' + (Y(RL_TARGET) + 18) + '">ローンチ目標 ' + RL_TARGET + '%</text>' +
      '<polyline class="apm-a-ln" points="' + pts + '"/>' +
      RL_Q.map(function (v, k) {
        return '<circle class="apm-a-dot' + (v >= RL_TARGET ? ' apm-a-ok' : '') + '" cx="' + X(k) + '" cy="' + Y(v) + '" r="5"/>' +
          '<text class="apm-a-v" x="' + (X(k) - 8) + '" y="' + (Y(v) - 10) + '">' + v + '</text>' +
          '<text x="' + (X(k) - 9) + '" y="243">W' + (k + 1) + '</text>';
      }).join('') + '</svg>';
  };
  var rlJobs = function (a, on) {
    range(RL_JOBS.length).forEach(function (k) {
      a.rm(Rq('j' + k), 'apm-a-on apm-a-dim');
      a.add(Rq('j' + k), on.indexOf(k) >= 0 ? 'apm-a-on' : 'apm-a-dim');
    });
  };
  var rlRuns = function (a, n) { range(RL_AI.length).forEach(function (k) { if (k < n) a.rm(Rq('a' + k), 'apm-a-off'); else a.add(Rq('a' + k), 'apm-a-off'); }); };
  var rlWires = function (a, on) { range(4).forEach(function (k) { if (on) a.draw(Rq('w' + k)); else a.rm(Rq('w' + k), 'drawn'); }); };
  var rlLoop = function (a, on) { range(4).forEach(function (k) { if (on) a.draw(Rq('lw' + k)); else a.rm(Rq('lw' + k), 'drawn'); }); };
  var rlPaint = painter(Rq, 'cls ai res1 res2 chart why jobs priya say ex tiles data ui moral hub ' +
    RL_TEAM.map(function (t) { return t[0] + ' ' + t[0] + 'g'; }).join(' ') + ' ' + RL_LOOP.map(function (l) { return l[0]; }).join(' '));
  var RL_JV = 'jobs priya';
  S.push({
    level: 'core', id: 'ai-pm-role', title: 'AI プロダクトマネージャー', pillar: '役割', file: 'ai-pm-role.md',
    tag: 'ほかの PM と同じ仕事に加え、<b>確率的な</b>出力、エラーのコスト、データ、モデルを管理します。',
    code: rlCode.join('\n'),
    html: svg(RL_TEAM.map(function (t, k) {
      return wire(Rq('w' + k), 'M 400 222 L ' + (t[1] + 32) + ' ' + (t[2] + 40), { cls: 'dashed', marker: 'none' });
    }).join('') +
      wire(Rq('lw0'), 'M 470 90 Q 600 100 620 162') + wire(Rq('lw1'), 'M 620 230 Q 600 300 472 318') +
      wire(Rq('lw2'), 'M 330 318 Q 200 300 180 236') + wire(Rq('lw3'), 'M 180 162 Q 200 100 328 88')) +
      /* view 1: classic vs AI */
      I(Rq('cls'), 30, 56, '<span class="region-l">従来の機能 · 注文合計</span><div class="apm-a-in">入力：3 × $4.00（毎回同じ）</div>' +
        range(5).map(function (k) { return '<div class="apm-a-run green"><i>実行 ' + (k + 1) + '</i><span>$12.00</span><b>✓</b></div>'; }).join(''),
        { w: 330, h: 290, cls: 'region apm-a-runs hidden' }) +
      I(Rq('ai'), 380, 56, '<span class="region-l">AI 機能 · チケット #418 の要約</span><div class="apm-a-in">入力：同じチケットを 5 回</div>' +
        RL_AI.map(function (r, k) {
          return '<div id="' + Rq('a' + k) + '" class="apm-a-run ' + (r[1] ? 'green' : 'red') + '"><i>実行 ' + (k + 1) + '</i><span>' + r[0] + '</span><b>' + (r[1] ? '✓' : '✗') + '</b></div>';
        }).join(''), { w: 390, h: 290, cls: 'region apm-a-runs hidden' }) +
      tag(Rq('res1'), 70, 356, 250, '決定的 · 5 / 5 が同一', 'green') +
      tag(Rq('res2'), 435, 356, 280, RL_GOOD + ' / ' + RL_AI.length + ' 件が良好 = ' + RL_PCT + '% · ばらつきあり', 'amber') +
      /* view 2: quality curve */
      I(Rq('chart'), 30, 56, rlChart(), { w: 470, cls: 'card blue apm-a-chart hidden' }) +
      card(Rq('why'), 520, 56, 250, 'green') +
      /* view 3: the extra jobs */
      I(Rq('jobs'), 30, 14, RL_JOBS.map(function (j, k) { return '<span id="' + Rq('j' + k) + '" class="chip purple">' + j + '</span>'; }).join(''), { w: 640, cls: 'apm-a-row hidden' }) +
      fig(Rq('priya'), 60, 290, 'Priya', 'AI プロダクトマネージャー', 'blue') +
      I(Rq('say'), 150, 312, '', { w: 400, cls: 'apm-a-bub blue hidden' }) +
      I(Rq('ex'), 220, 56, '<div class="hd">チケット要約の「良い」— 実例で示す</div>' +
        '<div class="apm-a-ex">' + li('「商品が壊れて届いた。返金希望。」', 'apm-a-yes') + '<span class="chip green">✓ 良い</span></div>' +
        '<div class="apm-a-ex">' + li('「顧客が注文 418 で問題を抱えている。」') + '<span class="chip amber">~ 曖昧</span></div>' +
        '<div class="apm-a-ex">' + li('「顧客が配達時期を問い合わせ。」', 'apm-a-no') + '<span class="chip red">✗ 誤り</span></div>' +
        '<div class="apm-a-p" style="margin-top:8px">チームで合意したルール：<b>話題 + 顧客が望むこと</b>を、12 語以内で。</div>',
        { w: 550, cls: 'card purple hidden' }) +
      I(Rq('tiles'), 220, 56, '<div class="hd">「緊急チケット」フラグ：2 種類のエラー</div><div class="apm-a-two">' +
        '<div class="apm-a-tile amber"><b>誤報</b><small>フラグが立ったが緊急ではない</small><span class="apm-a-big">$' + RL_FA.toFixed(2) + '</span><small>担当者の時間 30 秒分</small></div>' +
        '<div class="apm-a-tile red"><b>緊急チケットの見逃し</b><small>緊急なのにフラグなし</small><span class="apm-a-big">$' + RL_MISS + '</span><small>顧客が怒り、離れるかもしれない</small></div>' +
        '</div><div class="apm-a-p" style="margin-top:8px">見逃しのコストは誤報の <b>' + RL_RATIO + '×</b> → 誤報が増えても、より多く拾うようにフラグを調整します。</div>',
        { w: 550, cls: 'card red hidden' }) +
      I(Rq('data'), 220, 56, '<div class="apm-a-two"><div><div class="hd">③ データ</div>' +
        li('担当者の要約付きの過去チケット 12,000 件') + li('担当者の編集が新しい事例になる') + li('プライバシーと同意を最初に確認') +
        '</div><div><div class="hd">④ モデルとベンダー</div>' +
        li('まずはベンダーの API から') + li('自社のテスト事例を持っておく') + li('利用量が増えたら選択を見直す') + '</div></div>',
        { w: 550, cls: 'card amber hidden' }) +
      I(Rq('ui'), 250, 70, '<div class="apm-a-uih"><span>チケット #418 · 要約</span><span class="apm-a-ai">AI の下書き · 要確認</span></div>' +
        '<div class="apm-a-uib">商品が壊れて届いた。顧客は返金を希望。</div>' +
        '<div class="apm-a-btns"><span class="apm-a-btn apm-a-pri">✎ 編集</span><span class="apm-a-btn">↻ もう一度</span><span class="apm-a-btn">自分で書く</span><span class="apm-a-btn">👎 誤り</span></div>',
        { w: 470, cls: 'apm-a-ui hidden' }) +
      /* view 4: team */
      fig(Rq('hub'), 368, 182, 'Priya', 'AI PM', 'blue') +
      RL_TEAM.map(function (t) {
        return fig(Rq(t[0]), t[1], t[2], t[3], t[4], t[6]) + tag(Rq(t[0] + 'g'), t[1] - 83, t[2] + 104, 230, t[5], t[6]);
      }).join('') +
      /* view 5: loop */
      RL_LOOP.map(function (l) { return I(Rq(l[0]), l[1], l[2], l[3] + '<small>' + l[4] + '</small>', { w: 140, h: 66, cls: 'apm-a-node ' + l[5] + ' hidden' }); }).join('') +
      moral(Rq('moral'), 'AI PM が管理するのは確率：「良い」を定義し、エラーに値段を付け、誤りに備える'),
    steps: [
      { line: rlAt('- 同じ入力'), say: '従来の機能は<b>決定的</b>です。同じ注文なら、合計はいつも同じです。', run: function (a) {
        rlRuns(a, 0); rlWires(a, false); rlLoop(a, false);
        rlPaint(a, 'cls res1');
      }, wait: 3000 },
      { line: rlAt('- 同じ入力'), say: 'AI 機能は<b>確率的</b>です。同じチケットを 5 回実行すると要約は 5 通りになり、1 つは誤っています。', run: function (a) {
        rlRuns(a, 0); rlWires(a, false); rlLoop(a, false);
        rlPaint(a, 'cls ai res1');
        range(RL_AI.length).forEach(function (k) { a.later(250 + k * 380, function () { rlRuns(a, k + 1); }); });
        a.later(250 + RL_AI.length * 380, function () { a.show(Rq('res2')); a.flash(Rq('res2')); });
      }, wait: 4200 },
      { line: rlAt('- 「完了」', '- 品質は曲線'), say: 'つまり「完了」とは<b>十分な品質を、十分な頻度で</b>出せることです。品質は週ごとに上がりますが、伸びは毎回小さくなります。', run: function (a) {
        rlWires(a, false); rlLoop(a, false);
        a.text(Rq('why'), '<div class="hd">曲線の読み方</div>' +
          li('目標 ' + RL_TARGET + '% の達成は <b>W ' + (RL_HIT + 1) + '</b>') +
          li('伸びは縮小：+' + RL_GAIN[0] + ' → +' + RL_GAIN[RL_GAIN.length - 1] + ' ポイント') +
          li('100% には決して届きません。始める前に、何をもって<b>十分</b>とするかを決めます', 'apm-a-hi'));
        rlPaint(a, 'chart why');
      }, wait: 4000 },
      { line: rlAt('1. 定義'), say: '仕事 ①：「良い」を形容詞ではなく<b>実例</b>で定義します。そうすれば全員が同じ基準で採点できます。', run: function (a) {
        rlJobs(a, [0]); a.text(Rq('say'), RL_SAY[0]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), null);
        rlPaint(a, RL_JV + ' say ex');
      }, wait: 3800 },
      { line: rlAt('2. 値付け'), say: '仕事 ②：エラーは同じではありません。種類ごとに<b>値段</b>を付け、安く済む誤りの方へ機能を調整します。', run: function (a) {
        rlJobs(a, [1]); a.text(Rq('say'), RL_SAY[1]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), null);
        rlPaint(a, RL_JV + ' say tiles');
      }, wait: 4000 },
      { line: rlAt('3. データ計画', '4. モデル選定'), say: '仕事 ③ と ④：<b>データ</b>の出どころを把握し、モデルやベンダーはチームと一緒に選びます。', run: function (a) {
        rlJobs(a, [2, 3]); a.text(Rq('say'), RL_SAY[2]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), null);
        rlPaint(a, RL_JV + ' say data');
      }, wait: 3800 },
      { line: rlAt('5. 誤り前提の設計'), say: '仕事 ⑤：AI はときどき<b>必ず</b>間違えます。AI だと明示し、ワンクリックで直せるようにします。', run: function (a) {
        rlJobs(a, [4]); a.text(Rq('say'), RL_SAY[4]); rlWires(a, false); rlLoop(a, false); mood(a, Rq('priya'), 'hap');
        rlPaint(a, RL_JV + ' say ui');
      }, wait: 3600 },
      { line: rlAt('- ML / データ', '- エンジニアリング', '- デザイン：', '- 法務'), say: 'AI PM は 4 つのパートナーの中心にいます。それぞれが「これはうまくいくか？」の別の側面を担います。', run: function (a) {
        rlLoop(a, false); rlWires(a, true);
        rlPaint(a, 'hub ' + RL_TEAM.map(function (t) { return t[0] + ' ' + t[0] + 'g'; }).join(' '));
      }, wait: 3800 },
      { line: rlAt('# ループ', 'リリース →'), say: 'そして終わりはありません。リリースし、計測し、データを集め、改善して、また一周します。', run: function (a) {
        rlWires(a, false); rlLoop(a, true);
        RL_LOOP.forEach(function (l) { a.rm(Rq(l[0]), 'apm-a-on'); });
        rlPaint(a, RL_LOOP.map(function (l) { return l[0]; }).join(' ') + ' moral');
        RL_LOOP.forEach(function (l, k) { a.later(300 + k * 450, function () { RL_LOOP.forEach(function (m) { a.rm(Rq(m[0]), 'apm-a-on'); }); a.add(Rq(l[0]), 'apm-a-on'); }); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Is AI the Right Tool? ======================= */
  var fiCode = [
    '# 4 つの質問：「AI を追加」する前に',
    'Q1 ルールで書くには曖昧すぎるパターンか？',
    'Q2 ユーザーは多少の誤答を許容できるか？',
    'Q3 データはあるか（または入手できるか）？',
    'Q4 シンプルなベースラインに明確に勝つか？',
    '',
    '# まずシンプルな方法を試す',
    '- ルール、検索、テンプレート、フォーム',
    '- AI は明確な差でそれを上回る必要がある',
    '',
    '# エラーに値段を付ける',
    '- 誤りだが発見される：コストは小さい',
    '- 誤りなのに信用される：コストは大きい',
    '- コスト = エラー率 × 1 件あたりのコスト',
    '',
    '# 通常は向いている用途',
    '- 人がレビューする下書き',
    '- 分類、タグ付け、ランキング、提案',
    '# 通常は向いていない用途',
    '- 正確な答え：金額、投薬量、法律',
    '- 誤りの余地がなく、人のチェックもない'
  ];
  var fiAt = finder(fiCode, 'is-ai-right');
  var Fq = ider('apm-a-f-');
  /* three ideas at Kumo Travel: [name, Q1, Q2, Q3] (1 = yes) */
  var FI_IDEAS = [
    ['メールの返信の下書き', 1, 1, 1],
    ['チケットを話題でタグ付け', 1, 1, 1],
    ['返金額の算出', 0, 0, 1]
  ];
  /* baseline vs AI on 1,000 past cases: [baseline name, baseline % right, AI % right, cost per error $] */
  var FI_BASE = [
    ['テンプレート返信', 55, 82, 0.5],
    ['キーワードルール', 71, 89, 2],
    ['ポリシールール', 100, 97, 40]
  ];
  var FI_N = 1000;
  var fiCost = function (right, price) { return Math.round((FI_N - right * FI_N / 100) * price); };
  var FI_COST = FI_BASE.map(function (b) { return [fiCost(b[1], b[3]), fiCost(b[2], b[3])]; });
  if (FI_COST.map(function (c) { return c.join('/'); }).join() !== '225/90,580/220,0/1200') throw new Error('is-ai-right: cost data');
  /* Q4: AI clearly better (cheaper errors) */
  var FI_Q4 = FI_COST.map(function (c) { return c[1] < c[0] ? 1 : 0; });
  var FI_VERDICT = FI_IDEAS.map(function (r, k) { return (r[1] && r[2] && r[3] && FI_Q4[k]) ? 1 : 0; });
  if (FI_VERDICT.join() !== '1,1,0') throw new Error('is-ai-right: verdict');
  var FI_HEAD = ['アイデア', 'Q1 曖昧か？', 'Q2 誤り OK？', 'Q3 データ？', 'Q4 ベースラインに勝つ？', '判定'];
  var fiGrid = function () {
    return FI_HEAD.map(function (h, c) { return '<span id="' + Fq('h' + c) + '" class="apm-a-gh' + (c === 0 ? ' apm-a-gi' : '') + '">' + h + '</span>'; }).join('') +
      FI_IDEAS.map(function (r, k) {
        return '<span class="apm-a-gi blue">' + r[0] + '</span>' + range(4).map(function (c) {
          return '<span id="' + Fq('c' + k + c) + '" class="apm-a-gc">·</span>';
        }).join('') + '<span id="' + Fq('v' + k) + '" class="apm-a-gv">·</span>';
      }).join('');
  };
  var fiVal = function (k, c) { return c < 3 ? FI_IDEAS[k][c + 1] : FI_Q4[k]; };
  /* fill columns 0..n-1 and optionally the verdict; highlight header `hi` */
  var fiFill = function (a, n, verdict, hi) {
    FI_IDEAS.forEach(function (r, k) {
      range(4).forEach(function (c) {
        var id = Fq('c' + k + c);
        if (c < n) { a.text(id, fiVal(k, c) ? '✓' : '✗'); tone(a, id, fiVal(k, c) ? 'green' : 'red'); }
        else { a.text(id, '·'); tone(a, id, null); }
      });
      var v = Fq('v' + k);
      if (verdict) { a.text(v, FI_VERDICT[k] ? 'AI を使う' : 'ルールを使う'); tone(a, v, FI_VERDICT[k] ? 'green' : 'amber'); }
      else { a.text(v, '·'); tone(a, v, null); }
    });
    range(FI_HEAD.length).forEach(function (c) { if (c === hi) a.add(Fq('h' + c), 'apm-a-on'); else a.rm(Fq('h' + c), 'apm-a-on'); });
  };
  var fiPaint = painter(Fq, 'title grid low moral');
  var fiLow = function (a, html, t) { a.text(Fq('low'), html); tone(a, Fq('low'), t); };
  S.push({
    level: 'core', id: 'is-ai-right', title: 'AI は適切な道具か？', pillar: 'フレーミング', file: 'is-ai-right.md',
    tag: '4 つの質問、<b>シンプルなベースライン</b>、<b>エラーの値段</b>から、AI を使うべきでない場面がわかります。',
    code: fiCode.join('\n'),
    html: I(Fq('title'), 30, 12, 'Kumo Travel · 「AI を追加しよう」というアイデア 3 つ', { w: 620, cls: 'apm-a-strip purple hidden' }) +
      I(Fq('grid'), 30, 60, fiGrid(), { w: 740, cls: 'apm-a-grid hidden' }) +
      I(Fq('low'), 30, 222, '', { w: 740, h: 166, cls: 'card gray hidden' }) +
      moral(Fq('moral'), 'AI を使うのは、曖昧なパターンに、安くて発見しやすいエラーが組み合わさる場面'),
    steps: [
      { line: fiAt('# 4 つの質問'), say: 'Kumo Travel は 3 か所に「AI を追加」したいと考えています。作る前に、PM は各アイデアについて<b>4 つの質問</b>をします。', run: function (a) {
        fiFill(a, 0, false, -1);
        fiLow(a, '<div class="hd">よくある罠</div>' + li('「競合が AI を入れた。うちにも AI が必要だ。」', 'apm-a-no') +
          li('よりよい方法：<b>課題</b>から出発し、AI がその最適な道具かどうかを確かめます。', 'apm-a-yes') +
          li('このレッスンは「ユースケースの設計」より一歩踏み込み、<b>エラー許容度</b>と<b>ベースライン</b>に焦点を当てます。'), 'gray');
        fiPaint(a, 'title grid low');
      }, wait: 3800 },
      { line: fiAt('Q1'), say: 'Q1：ルールで書くには曖昧すぎるパターンか？ 文章作成とタグ付けはそうです。返金は<b>明文化されたポリシー</b>に従います。', run: function (a) {
        fiFill(a, 1, false, 1);
        fiLow(a, '<div class="hd">Q1 · 曖昧なパターンか？</div>' + li('<b>返信、タグ：</b>言い回しは無数にあり、ルールとして書くのは困難です。') +
          li('<b>返金：</b>支払額はポリシーにすでに正確に書かれています。ルールで対応できます。', 'apm-a-no'), 'blue');
        fiPaint(a, 'title grid low');
      }, wait: 3600 },
      { line: fiAt('Q2'), say: 'Q2：ユーザーは多少の誤答を許容できるか？ 下書きはレビューされますが、誤った返金は<b>実際にお金が出ていきます</b>。', run: function (a) {
        fiFill(a, 2, false, 2);
        fiLow(a, '<div class="hd">Q2 · 誤りを許容できるか？</div>' + li('<b>下書き：</b>担当者が送信前にすべて読みます。', 'apm-a-yes') +
          li('<b>タグ：</b>誤ったタグは安く、簡単に直せます。', 'apm-a-yes') +
          li('<b>返金：</b>お金が会社から出ていき、顧客にもミスが見えます。', 'apm-a-no'), 'blue');
        fiPaint(a, 'title grid low');
      }, wait: 3600 },
      { line: fiAt('Q3'), say: 'Q3：データはあるか？ ここでは 3 つともあります。データがあるだけでは、AI が正しい選択だとは言えません。', run: function (a) {
        fiFill(a, 3, false, 3);
        fiLow(a, '<div class="hd">Q3 · データは？</div>' + li('過去の返信 40,000 件 · タグ付きチケット 8,000 件 · 返金履歴すべて') +
          li('データがあることは<b>必要条件</b>であり、<b>十分条件</b>ではありません。', 'apm-a-hi'), 'blue');
        fiPaint(a, 'title grid low');
      }, wait: 3400 },
      { line: fiAt('# まずシンプルな方法', '- ルール、検索', '- AI は明確な差で'), say: 'Q4 には検証が必要です。<b>うまくいきそうな最もシンプルな方法</b>と AI を、過去の ' + FI_N.toLocaleString('en-US') + ' 件で比較します。', run: function (a) {
        fiFill(a, 3, false, 4);
        fiLow(a, '<div class="hd">過去 ' + FI_N.toLocaleString('en-US') + ' 件での正解率 · シンプルなベースライン vs AI</div><table class="apm-a-tbl"><tr><th>アイデア</th><th>ベースライン</th><th class="apm-a-n">ベースライン</th><th class="apm-a-n">AI</th><th class="apm-a-n">AI − ベースライン</th></tr>' +
          FI_BASE.map(function (b, k) {
            var d = b[2] - b[1];
            return '<tr><td>' + FI_IDEAS[k][0] + '</td><td>' + b[0] + '</td><td class="apm-a-n">' + b[1] + '%</td><td class="apm-a-n">' + b[2] + '%</td><td class="apm-a-n" style="color:var(--' + (d > 0 ? 'green' : 'red') + ')">' + (d > 0 ? '+' : '') + d + '</td></tr>';
          }).join('') + '</table>', 'gray');
        fiPaint(a, 'title grid low');
      }, wait: 4200 },
      { line: fiAt('# エラーに値段', '- 誤りだが発見される', '- 誤りなのに信用される'), say: '正解率だけでは不十分です。誰かが<b>発見する</b>誤りは安く、誰かが<b>信じてしまう</b>誤りは高くつきます。', run: function (a) {
        fiFill(a, 3, false, 4);
        fiLow(a, '<div class="hd">エラー率は同じでも、コストは大違い</div><div class="apm-a-two">' +
          '<div class="apm-a-tile green"><b>誤りだが発見される</b><small>担当者が弱い下書きを書き直す</small><span class="apm-a-big">$' + FI_BASE[0][3].toFixed(2) + '</span><small>誤り 1 件あたり</small></div>' +
          '<div class="apm-a-tile red"><b>誤りなのに信用される</b><small>誤った金額で返金が支払われる</small><span class="apm-a-big">$' + FI_BASE[2][3] + '</span><small>誤り 1 件あたり</small></div></div>', 'amber');
        fiPaint(a, 'title grid low');
      }, wait: 3800 },
      { line: fiAt('- コスト = エラー率'), say: 'エラーのコスト = エラー率 × 1 件あたりのコスト。下書きとタグでは AI が勝ちますが、返金ルールはミスを<b>ゼロ</b>にします。', run: function (a) {
        fiFill(a, 3, false, 4);
        fiLow(a, '<div class="hd">エラーのコスト（ ' + FI_N.toLocaleString('en-US') + ' 件あたり）</div><table class="apm-a-tbl"><tr><th>アイデア</th><th class="apm-a-n">$ / エラー</th><th class="apm-a-n">ベースライン</th><th class="apm-a-n">AI</th></tr>' +
          FI_BASE.map(function (b, k) {
            return '<tr class="' + (k === 2 ? 'apm-a-hi' : '') + '"><td>' + FI_IDEAS[k][0] + '</td><td class="apm-a-n">$' + b[3].toFixed(2) + '</td><td class="apm-a-n">$' + FI_COST[k][0].toLocaleString('en-US') +
              '</td><td class="apm-a-n">$' + FI_COST[k][1].toLocaleString('en-US') + '</td></tr>';
          }).join('') + '</table>', 'amber');
        fiPaint(a, 'title grid low');
      }, wait: 4400 },
      { line: fiAt('Q4'), say: 'これで Q4 に答えが出て、結論は明確です。下書きとタグには AI、返金には<b>普通のルール</b>を使います。', run: function (a) {
        fiFill(a, 4, true, 5);
        fiLow(a, '<div class="hd">判断</div>' + li('<b>下書きとタグ：</b>AI で作り、ベースラインはフォールバックとして残します。', 'apm-a-yes') +
          li('<b>返金：</b>ポリシーのルールを維持します。それでも AI が顧客への返金の<b>説明</b>を担うことはできます。人がチェックする前提です。', 'apm-a-hi'), 'green');
        fiPaint(a, 'title grid low');
      }, wait: 4000 },
      { line: fiAt('- 人がレビュー', '- 分類', '- 正確な答え', '- 誤りの余地がなく'), say: 'パターンはこうです。AI は<b>人がチェックできる提案</b>に向き、正確な答えが 1 つだけ求められる場面には向きません。', run: function (a) {
        fiFill(a, 4, true, -1);
        fiLow(a, '<div class="apm-a-two"><div><div class="hd" style="color:var(--green)">通常は向いている用途</div>' + li('人がレビューする下書き', 'apm-a-yes') + li('分類 · タグ付け · ランキング · 提案', 'apm-a-yes') + li('意味を「理解する」検索', 'apm-a-yes') +
          '</div><div><div class="hd" style="color:var(--red)">通常は向いていない用途</div>' + li('正確な金額、投薬量、法的な答え', 'apm-a-no') + li('人のチェックがなく、エラーのコストが高い', 'apm-a-no') + li('シンプルなルールですでに足りている', 'apm-a-no') + '</div></div>', 'gray');
        fiPaint(a, 'title grid low moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Designing for Uncertain Output ======================= */
  var uxCode = [
    '# 期待値を設定する',
    '- できること・できないことを伝える',
    '- AI 生成の内容には明確にラベルを付ける',
    '',
    '# 信頼度に応じて動作を決める',
    '- 高い：自動入力し、取り消しを用意する',
    '- 中程度：提案し、ユーザーに選んでもらう',
    '- 低い：推測せず、尋ねる',
    '- 区分の境界はテストデータで決める',
    '- 言葉（「おそらく」）は「87.3%」に勝る',
    '',
    '# 簡単に直せるようにする',
    '- その場で編集、取り消し、再試行',
    '- 読み取り元を示し、ユーザーが確認できるようにする',
    '',
    '# 失敗しても使える状態を保つ',
    '- 役に立つフォールバックを用意し、行き止まりにしない',
    '',
    '# ユーザーから学ぶ',
    '- 取り消し、編集、選択はシグナルになる'
  ];
  var uxAt = finder(uxCode, 'uncertain-ux');
  var Uq = ider('apm-a-u-');
  /* receipts: [name, amount, best category, its confidence, second choice] */
  var UX_R = [
    ['京都タクシー', '¥3,200 · 3 月 12 日', '交通費', 0.96, null],
    ['Cafe Mori', '¥1,850 · 3 月 12 日', '飲食費', 0.81, '接待・贈答'],
    ['手書きのメモ', '¥5,000 · 3 月 13 日', null, 0.32, null]
  ];
  var UX_HI = 0.9, UX_MID = 0.6;
  var uxBand = function (c) { return c >= UX_HI ? 2 : c >= UX_MID ? 1 : 0; };
  if (UX_R.map(function (r) { return uxBand(r[3]); }).join() !== '2,1,0') throw new Error('uncertain-ux: receipt data');
  /* test set: per band [name, items, correct] */
  var UX_TEST = [['高 · ≥ 0.90', 120, 118], ['中 · 0.60–0.89', 50, 42], ['低 · < 0.60', 30, 15]];
  var UX_ACC = UX_TEST.map(function (t) { return pct(t[2], t[1]); });
  if (UX_ACC.join() !== '98,84,50' || sum(UX_TEST.map(function (t) { return t[1]; })) !== 200) throw new Error('uncertain-ux: test data');
  /* one week of user signals */
  var UX_SIG = [['自動入力の取り消し', 14], ['カテゴリーを編集', 37], ['提案から選択', 52]];
  var UX_SIGN = sum(UX_SIG.map(function (s) { return s[1]; }));
  if (UX_SIGN !== 103) throw new Error('uncertain-ux: signal data');
  /* row states: 'q' waiting, 'hi' auto-filled, 'mid' suggest, 'lo' ask, 'fix' corrected, 'src' with source */
  var uxRow = function (a, k, st) {
    var r = UX_R[k], s = '';
    if (st === 'q') s = '<span class="apm-a-mut">…</span>';
    if (st === 'hi') s = '<span class="chip green">✓ ' + r[2] + '</span><span class="apm-a-mut">自動入力</span><span class="apm-a-act">取り消し</span>';
    if (st === 'mid') s = '<span class="apm-a-mut">おそらく：</span><span class="chip blue">' + r[2] + '</span><span class="chip gray">' + r[4] + '</span>';
    if (st === 'lo') s = '<span class="apm-a-mut">読み取れませんでした。</span><span class="apm-a-act">カテゴリーを選択 ▾</span>';
    if (st === 'fix') s = '<span class="chip green">✓ ' + r[2] + '</span><span class="apm-a-act">✎ 編集</span><span class="apm-a-act">理由は？</span>';
    if (st === 'src') s = '<span class="apm-a-mut">読み取り：「TAXI … ¥3,200」</span><span class="apm-a-act">✎ 編集</span>';
    a.text(Uq('r' + k + 's'), s);
  };
  var uxRows = function (a, sts, on) {
    sts.forEach(function (s, k) { uxRow(a, k, s); if (k === on) a.add(Uq('r' + k), 'apm-a-on'); else a.rm(Uq('r' + k), 'apm-a-on'); });
  };
  var uxMk = function (a, on) { range(UX_R.length).forEach(function (k) { if (k === on) a.add(Uq('m' + k), 'apm-a-on'); else a.rm(Uq('m' + k), 'apm-a-on'); }); };
  var uxScale = function () {
    return '<div class="apm-a-scale"><span style="width:' + UX_MID * 100 + '%;background:color-mix(in srgb,var(--red) 28%,var(--card))">低 · 尋ねる</span>' +
      '<span style="width:' + (UX_HI - UX_MID) * 100 + '%;background:color-mix(in srgb,var(--blue) 28%,var(--card))">中 · 提案</span>' +
      '<span style="width:' + (1 - UX_HI) * 100 + '%;background:color-mix(in srgb,var(--green) 32%,var(--card))">高</span>' +
      UX_R.map(function (r, k) { return '<b id="' + Uq('m' + k) + '" class="apm-a-mk" style="left:' + r[3] * 100 + '%">' + r[3].toFixed(2) + '</b>'; }).join('') + '</div>';
  };
  var uxPaint = painter(Uq, 'phone info r0 r1 r2 side down moral mia say');
  var uxSay = function (a, txt, m) { a.text(Uq('say'), txt); mood(a, Uq('mia'), m || null); };
  var PH = 'phone r0 r1 r2';
  var uxSide = function (a, html, t) { a.text(Uq('side'), html); tone(a, Uq('side'), t); };
  S.push({
    level: 'core', id: 'uncertain-ux', title: '不確実な出力のためのデザイン', pillar: 'UX', file: 'uncertain-ux.md',
    tag: '<b>信頼度</b>で UI の動作を決めます。自動入力、提案、質問のどれにするかを選び、どの推測も簡単に直せるようにします。',
    code: uxCode.join('\n'),
    html: I(Uq('phone'), 40, 26, '<div class="apm-a-phh"><span>Tally · 経費</span><small>3 月</small></div>', { w: 300, h: 362, cls: 'apm-a-phone hidden' }) +
      I(Uq('info'), 56, 76, 'ⓘ <b>スマート分類</b>（AI）は印刷されたレシートを読み取ります。手書きは未対応です。', { w: 268, cls: 'apm-a-info hidden' }) +
      UX_R.map(function (r, k) {
        return I(Uq('r' + k), 56, 136 + k * 80, '<div class="apm-a-rct"><b>' + r[0] + '</b><small>' + r[1] + '</small></div><div id="' + Uq('r' + k + 's') + '" class="apm-a-rcs"></div>',
          { w: 268, cls: 'apm-a-rc hidden' });
      }).join('') +
      card(Uq('side'), 370, 56, 400, 'gray') +
      I(Uq('down'), 56, 76, '⚠ スマート分類は休止中です。<b>カテゴリーを手動で選んでください</b>。レシートは保存されています。', { w: 268, cls: 'apm-a-info hidden' }) +
      fig(Uq('mia'), 696, 296, 'Mia', 'Tally の利用者', 'amber') +
      I(Uq('say'), 384, 300, '', { w: 290, cls: 'apm-a-bub amber hidden' }) +
      moral(Uq('moral'), '信頼度が UI を決める：自動入力・提案・質問。そして必ず修正できるように'),
    steps: [
      { line: uxAt('- できること', '- AI 生成'), say: 'Tally はレシートを読み取り、カテゴリーを推測します。まずは<b>期待値を設定</b>します。AI に何ができ、何ができないかを伝えます。', run: function (a) {
        uxRows(a, ['q', 'q', 'q'], -1);
        uxSide(a, '<div class="hd">期待値を設定する</div>' + li('できることを伝える：<b>印刷されたレシートを読み取る</b>') + li('限界を最初に伝える：<b>手書きはまだ未対応</b>') +
          li('AI の出力だと明示し、確認が必要だとわかるようにする') + li('約束しすぎると、どのミスもバグのように感じられる', 'apm-a-no'), 'blue');
        uxSay(a, '手書きのは読めないのね。わかってよかった。', null); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('# 信頼度に応じて'), say: '推測にはそれぞれ<b>信頼度</b>が付きます。それを 3 つの区分に分け、区分ごとに UI の動作を決めます。', run: function (a) {
        uxRows(a, ['q', 'q', 'q'], -1);
        uxSide(a, '<div class="hd">信頼度 → 動作</div>' + uxScale() +
          li('<b>高</b> → 自動入力し、取り消しを用意', 'green') + li('<b>中</b> → 提案し、ユーザーが選ぶ', 'blue') + li('<b>低</b> → 推測せず、尋ねる', 'red'), 'purple');
        uxPaint(a, PH + ' info side');
      }, wait: 4000 },
      { line: uxAt('- 区分の境界'), say: '境界値はどこから決めるのでしょうか？ <b>テストデータ</b>からです。各区分が実際にどのくらい正しいかを見ます。', run: function (a) {
        uxRows(a, ['q', 'q', 'q'], -1);
        uxSide(a, '<div class="hd">テストセット · ' + sum(UX_TEST.map(function (t) { return t[1]; })) + ' 件のラベル付きレシート</div><table class="apm-a-tbl"><tr><th>区分</th><th class="apm-a-n">件数</th><th class="apm-a-n">正解</th><th class="apm-a-n">正解率</th></tr>' +
          UX_TEST.map(function (t, k) { return '<tr><td>' + t[0] + '</td><td class="apm-a-n">' + t[1] + '</td><td class="apm-a-n">' + t[2] + '</td><td class="apm-a-n">' + UX_ACC[k] + '%</td></tr>'; }).join('') + '</table>' +
          li('高は ' + UX_ACC[0] + '% の確率で正しい → 自動入力して安全。低はコイン投げ並み（' + UX_ACC[2] + '%）→ 尋ねる。', 'apm-a-hi'), 'purple');
        uxPaint(a, PH + ' info side');
      }, wait: 4400 },
      { line: uxAt('- 高い：'), say: '京都タクシー：信頼度 ' + UX_R[0][3].toFixed(2) + ' → <b>高</b>。「' + UX_R[0][2] + '」を自動入力し、取り消しを見える場所に置きます。', run: function (a) {
        uxRows(a, ['hi', 'q', 'q'], 0);
        uxSide(a, '<div class="hd">高 · 実行するが、取り消しを許す</div>' + uxScale() + li('ほとんどのレシートでユーザーのタップを 1 回減らせる') + li('取り消しは、誤る 2% のための安全網', 'apm-a-hi'), 'green');
        uxMk(a, 0);
        uxSay(a, 'タクシー → 交通費。合ってる。しかも取り消せる。', 'hap'); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- 中程度：'), say: 'Cafe Mori： ' + UX_R[1][3].toFixed(2) + ' → <b>中</b>。上位 2 つの候補を見せ、ユーザーに選んでもらいます。', run: function (a) {
        uxRows(a, ['hi', 'mid', 'q'], 1);
        uxSide(a, '<div class="hd">中 · 提案する</div>' + uxScale() + li('最有力の推測<b>と</b>次点の候補を提示') + li('ワンタップで確定。主導権はユーザーに', 'apm-a-hi'), 'blue');
        uxMk(a, 1);
        uxSay(a, '飲食費ね。ワンタップ。', 'hap'); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- 低い：'), say: '手書きのメモ： ' + UX_R[2][3].toFixed(2) + ' → <b>低</b>。半分は外れる推測を見せてはいけません。尋ねます。', run: function (a) {
        uxRows(a, ['hi', 'mid', 'lo'], 2);
        uxSide(a, '<div class="hd">低 · 推測せず、尋ねる</div>' + uxScale() + li('自信満々の誤答は信頼を損なう') + li('正直な「読み取れませんでした」の方が良い UX', 'apm-a-hi'), 'red');
        uxMk(a, 2);
        uxSay(a, 'それならしかたない。自分で選ぶわ。', null); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- 言葉'), say: '信頼度は<b>言葉やレベル</b>で示します。「87.3%」を見て行動できるユーザーはわずかですが、「おそらく」なら誰にでもわかります。', run: function (a) {
        uxRows(a, ['hi', 'mid', 'lo'], 1);
        uxSide(a, '<div class="hd">信頼度の見せ方</div><div class="apm-a-vs"><div class="red"><b>87.3%</b><small>精密に見えるが、行動につながりにくい</small></div>' +
          '<div class="green"><b>おそらく</b><small>平易な言葉 + 次にやることが明確</small></div></div>' +
          li('最良のシグナルは UI そのものであることも：自動入力か、提案か、質問か。', 'apm-a-hi'), 'amber');
        uxSay(a, '「おそらく」ならわかる。87.3% と言われても意味がわからない。', 'hap'); uxPaint(a, PH + ' info side' + ' mia say');
      }, wait: 3800 },
      { line: uxAt('- その場で編集', '- 読み取り元を示し', '- 役に立つフォールバック'), say: '直しやすくします。その場で編集でき、<b>何を読み取ったか</b>を示します。AI が停止していたら、エラーページではなく手動入力に切り替えます。', run: function (a) {
        uxRows(a, ['src', 'fix', 'lo'], 0);
        uxSide(a, '<div class="hd">直しやすく · 失敗しても使える</div>' + li('✎ 値のその場で編集できる') + li('読み取り元（「読み取り：TAXI … ¥3,200」）を示し、ユーザーが確認できる') +
          li('AI サービスが停止？ アプリは手動でも使える', 'apm-a-yes') + li('先に進めない「Error 503」', 'apm-a-no'), 'green');
        uxSay(a, 'AI が休止中でも使える。', 'hap'); uxPaint(a, 'phone r0 r1 r2 down side' + ' mia say');
      }, wait: 4200 },
      { line: uxAt('- 取り消し、編集'), say: '取り消し、編集、選択のひとつひとつが無料の<b>ラベル</b>です。今週はモデル改善に使えるシグナルが ' + UX_SIGN + ' 件ありました。', run: function (a) {
        uxRows(a, ['hi', 'fix', 'lo'], -1);
        uxSide(a, '<div class="hd">今週のシグナル</div>' + UX_SIG.map(function (s, k) { return bar(s[0], pct(s[1], UX_SIGN), s[1], ['red', 'amber', 'blue'][k]); }).join('') +
          li('= <b>' + UX_SIGN + '</b> 件の新しいラベル。モデルのバージョンと一緒に記録します（次：データフライホイール）', 'apm-a-hi'), 'purple');
        uxSay(a, '直すのに 2 秒しかかからなかった。', 'hap'); uxPaint(a, PH + ' info side moral' + ' mia say');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-pm-role': {
      facts: [
        ['確率的な出力', 'AI 機能は同じ入力に異なる答えを返すことがあります。品質は「はい / いいえ」ではなく率（「86% の確率で正しい」）です'],
        ['「良い」の定義', '文章化した評価基準（ルーブリック）とラベル付きの事例（良い / 曖昧 / 誤り）で、チーム全員がそれに照らして採点します'],
        ['エラーのコスト', 'ミスの種類（誤報、見逃し、有害な出力）ごとにビジネス上のコストが異なります。PM はそのコストを明示します'],
        ['収穫逓減', '品質は最初は速く、その後ゆっくり上がることが多いです。始める前に「ローンチできる十分な品質」を合意します'],
        ['終わりはない', 'モデル、データ、ユーザーの行動はドリフトするため、AI 機能には継続的な計測と改善が必要です']
      ],
      pitfalls: [
        '仕様書に「AI は正確であること」と書くこと。事例も目標もなければ、誰もテストできません。',
        'すばらしいデモ 1 回を証拠とみなすこと。デモは 5 回に 1 回の悪い回答を隠します。',
        'エラー処理を最後にエンジニアリング任せにし、初日から設計しないこと。',
        'モデルの選択を 1 人で抱えること。ML、エンジニアリング、デザイン、法務はそれぞれ別のリスクを見ています。'
      ],
      uses: [
        'キックオフ：開発を始める前に、入力例 20〜50 件と「良い」答えを書き出す。',
        '仕様レビュー：「エラー」の節を追加する。エラーの種類ごとに、そのコストと UI での扱いを書く。',
        '毎週：ダッシュボードの数字だけでなく、実際の出力のサンプルをチームで確認する。'
      ],
      interview: [
        { q: 'AI 機能のマネジメントは、通常の機能と何が違いますか？', a: '出力が確率的なので、「完了」は多数のケースにわたる品質目標になります。私は事例で「良い」を定義し、エラーの種類ごとに値段を付け、データを計画し、誤ったときのための UI を設計します。そしてローンチ後も改善を続けます。' },
        { q: 'エンジニアリングが「モデルの精度は 90%」と言っています。何を聞きますか？', a: 'どのデータで、誰の「正しい」の定義で 90% なのか？ 残りの 10% はどんなエラーか、安いのか高くつくのか？ ユーザーはそれにどう気付き、どう直すのか？' }
      ]
    },
    'is-ai-right': {
      facts: [
        ['ベースライン', '最もシンプルな AI 以外の解決策（ルール、検索、テンプレート、フォーム）。AI がコストとリスクに見合うには、これに明確に勝つ必要があります'],
        ['エラー許容度', '誤った答えがどれだけの害をもたらすか、そして問題になる前に人が発見できるか'],
        ['期待エラーコスト', 'エラー率 × 1 件あたりのコスト × 件数。ベースラインと AI 版で比較します'],
        ['ヒューマンインザループ', 'AI の出力が反映される前に人がレビューすること。「誤りなのに信用される」を「誤りだが発見される」に変えます'],
        ['別の角度', 'applied-ai トラックの「AI ユースケースの設計」は入力・出力・価値を扱います。このレッスンは AI を使う「べきでない」場面についてです']
      ],
      pitfalls: [
        'ユーザーの課題からではなく、「AI が必要だ」から出発すること。',
        'AI をシンプルなベースラインではなく、「何もしない」と比較すること。',
        '正解率だけを見ること。97% はすばらしく聞こえますが、3% のエラーが 1 件 $40 なら話は別です。',
        '比較の際に、運用コスト、レイテンシ、保守を忘れること。'
      ],
      uses: [
        '新しいアイデアごとに 1 ページの「AI を使うか否か」チェック：4 つの質問とエラーコスト表。',
        'AI が自信のないときや使えないときのフォールバックとして、ルールベースのベースラインを残しておく。',
        '組み合わせ：正確な答えはルールが決め、AI はそれを説明したりメッセージの下書きを書いたりする。'
      ],
      interview: [
        { q: 'CEO が顧客への返金額を AI で計算したいと言っています。どう答えますか？', a: '返金は明文化されたポリシーに従い、誤りは実際にお金の支払いにつながるので、ルールの方が正確で安上がりです。AI は返金の説明や返信の下書きに使い、人がチェックすることを提案します。' },
        { q: 'AI 機能を作る価値があるかどうか、どう判断しますか？', a: 'パターンは曖昧か？ エラーを許容（または発見）できるか？ データはあるか？ エラーのコストを含めてもシンプルなベースラインに勝つか？ どれか 1 つでも答えが「いいえ」なら、よりシンプルな道具から始めます。' }
      ]
    },
    'uncertain-ux': {
      facts: [
        ['信頼度の区分', 'モデルのスコアを少数のレベル（例：高 / 中 / 低）に対応させ、レベルごとに UI の動作を決めたもの'],
        ['キャリブレーション', 'スコアが言っているとおりの意味を持つかどうか。0.9 前後のスコアの項目は約 90% の確率で正しいはずです。テストデータで確認します'],
        ['グレースフルデグラデーション', 'AI が自信を持てないときや停止しているときも、失敗せずに製品が動き続けること（手入力、よりシンプルなルール）'],
        ['UI での説明可能性', 'AI が使ったもの（読み取ったテキスト、出典ドキュメント）を示し、ユーザーがすばやく確認できるようにすること'],
        ['暗黙的フィードバック', '取り消し、編集、選択、無視は、ユーザーが追加の手間なく与えてくれる品質のシグナルです']
      ],
      pitfalls: [
        '「87.3%」のような、ユーザーが行動に移せない生のスコアを見せること。',
        '信頼度の低いものも含めて、すべての推測を取り消しなしで自動適用すること。',
        'AI 生成であることを隠し、ユーザーが確認すべきだと気付けないようにすること。',
        'しきい値をラベル付きテストデータではなく、勘で決めること。'
      ],
      uses: [
        'メールやチャット：非常に自信があるときだけ自動補完し、それ以外は候補を 2〜3 個示す。',
        '文書からの抽出：自信のある項目は自動入力し、不確かな項目はレビュー用に強調表示する。',
        '検索と Q&A：AI の回答には必ず出典を並べて示す。'
      ],
      interview: [
        { q: 'AI の信頼度をユーザーにどう見せますか？', a: '通常は数値では見せません。動作と結び付いた区分を使います。取り消し付きの自動入力、選択肢の提案、または質問です。しきい値はテストデータで決め、明確なラベルと簡単な編集を組み合わせます。' },
        { q: 'モデルは 10% の確率で間違えます。それでもリリースできますか？', a: 'その 10% が安くて目に見えるなら、可能かもしれません。信頼度の低いケースはユーザーに回し、ワンクリックで直せるようにし、フォールバックを用意し、ユーザーがどのくらいの頻度で修正するかを計測します。' }
      ]
    }
  });
})();
