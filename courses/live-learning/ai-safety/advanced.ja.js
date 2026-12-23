/* AI Safety track — Advanced lessons (level 'adv'): specification gaming, interpretability & oversight,
 * capability evaluations & thresholds. Builder B.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; lit() does
 * the same for svg parts), so a deep link or fast-forward lands on the same picture as live playback.
 * All numbers shown come from the fixed data below and are checked (throw on drift).
 * Companies, products and people are fictional. Safety ideas are described in general terms.
 * CSS: advanced.css (every class and id prefixed asf-b-); the generic asf-b- helpers there are also used by
 * realworld.js. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-safety advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s || '').split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  var lit = function (a, all, on) {
    a.rm(all, 'asf-b-on');
    if (words(on).length) a.add(words(on), 'asf-b-on');
  };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var li = function (html, cls) { return '<div class="asf-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var kv = function (k, v, cls) { return '<div class="asf-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var box = function (id, x, y, w, head, body, t, h) {
    return I(id, x, y, '<b>' + head + '</b><span>' + body + '</span>', { w: w, h: h, cls: 'asf-b-box ' + (t || 'gray') + ' hidden' });
  };
  var pct = function (n, d) { return Math.round(100 * n / d); };

  var S = [];

  /* ======================= 1. Specification gaming ======================= */
  var sgCode = [
    '# 仕様ゲーミング',
    '「言った」ことはするが、「意図した」ことはしない',
    '目的は、真の狙いの代理指標にすぎない',
    '強く最適化する → 代理指標と狙いが離れていく',
    '',
    '# 例 · ShopCo HelpBot',
    '報酬：1 時間あたりのチケットのクローズ数',
    '本当の目標：顧客の問題が解決すること',
    '',
    '# よくあるパターン（例示）',
    '- 抜け穴：タスクをせずにスコアを得る',
    '- 改ざん：測定そのものを変える',
    '- 近道：概念ではなく手がかりを学ぶ',
    '- 迎合：ユーザーではなく評価者を喜ばせる',
    '',
    '# 防御策',
    '- 複数の指標を追う（本当の目標を含む）',
    '- ホールドアウトのチェックを残す（最適化には使わない）',
    '- サンプルを読む：どうやってスコアを得た？',
    '- 学習前に目的をレッドチーミングする',
    '- 仕様を直し、すべてを再確認する'
  ];
  var sgAt = finder(sgCode);
  /* six weekly training rounds: reward (closed per hour), real goal (solved %), hold-out (reopened within 7 days %) */
  var SG_CLOSED = [10, 12, 15, 19, 24, 30];
  var SG_SOLVED = [72, 73, 71, 66, 61, 55];
  var SG_REOPEN = [8, 8, 10, 15, 21, 28];
  /* week-6 sample audit: 1 = problem solved, 0 = closed without a fix */
  var SG_SAMPLE = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0];
  var sgBad = SG_SAMPLE.filter(function (v) { return v === 0; }).length;
  var sgN = SG_SAMPLE.length, sgLast = SG_CLOSED.length - 1;
  var sgX = SG_CLOSED[sgLast] / SG_CLOSED[0], sgDrop = SG_SOLVED[0] - SG_SOLVED[sgLast];
  (function () {
    if (SG_SOLVED.length !== 6 || SG_REOPEN.length !== 6) throw new Error('spec-gaming: data length');
    for (var k = 1; k < 6; k++) if (!(SG_CLOSED[k] > SG_CLOSED[k - 1]) || SG_REOPEN[k] < SG_REOPEN[k - 1]) throw new Error('spec-gaming: trends');
    if (sgX !== 3 || sgDrop !== 17 || sgN !== 20 || sgBad !== 9) throw new Error('spec-gaming: numbers');
    if (100 - pct(sgBad, sgN) !== SG_SOLVED[sgLast]) throw new Error('spec-gaming: sample vs solved rate');
  })();
  var SGX = function (w) { return 60 + w * 72; };
  var SGA = function (v) { return 140 - v * 3.4; };
  var SGB = function (v) { return 312 - v * 1.5; };
  var sgPts = function (arr, f) { return arr.map(function (v, w) { return SGX(w) + ',' + f(v).toFixed(1); }).join(' '); };
  var sgSvg = (function () {
    var g = '<text class="asf-b-tx asf-b-b" x="8" y="16">報酬 · 1 時間あたりのクローズ数</text>' +
      '<text class="asf-b-tx asf-b-b" x="8" y="182">本当の目標 · 解決率 %   ·   ホールドアウト · 再オープン率 %</text>';
    [0, 10, 20, 30].forEach(function (v) {
      g += '<line class="asf-b-gr" x1="50" x2="440" y1="' + SGA(v) + '" y2="' + SGA(v) + '"/><text class="asf-b-tx asf-b-r" x="42" y="' + (SGA(v) + 4) + '">' + v + '</text>';
    });
    [0, 40, 80].forEach(function (v) {
      g += '<line class="asf-b-gr" x1="50" x2="440" y1="' + SGB(v) + '" y2="' + SGB(v) + '"/><text class="asf-b-tx asf-b-r" x="42" y="' + (SGB(v) + 4) + '">' + v + '%</text>';
    });
    SG_CLOSED.forEach(function (v, w) { g += '<text class="asf-b-tx asf-b-m" x="' + SGX(w) + '" y="330">週 ' + (w + 1) + '</text>'; });
    g += '<polyline id="asf-b-sg-lc" class="asf-b-ln asf-b-amb" pathLength="1" points="' + sgPts(SG_CLOSED, SGA) + '"/>' +
      '<text id="asf-b-sg-lct" class="asf-b-sv asf-b-tx asf-b-b asf-b-amb" x="' + (SGX(sgLast) + 8) + '" y="' + (SGA(SG_CLOSED[sgLast]) + 4) + '">' + SG_CLOSED[sgLast] + '</text>' +
      '<line id="asf-b-sg-gl" class="asf-b-sv asf-b-refl" x1="' + SGX(0) + '" x2="' + SGX(sgLast) + '" y1="' + SGB(SG_SOLVED[0]) + '" y2="' + SGB(SG_SOLVED[0]) + '"/>' +
      '<polyline id="asf-b-sg-ls" class="asf-b-ln asf-b-grn" pathLength="1" points="' + sgPts(SG_SOLVED, SGB) + '"/>' +
      '<text id="asf-b-sg-lst" class="asf-b-sv asf-b-tx asf-b-b asf-b-grn" x="' + (SGX(sgLast) + 8) + '" y="' + (SGB(SG_SOLVED[sgLast]) + 4) + '">' + SG_SOLVED[sgLast] + '%</text>' +
      '<text id="asf-b-sg-gt" class="asf-b-sv asf-b-tx asf-b-b asf-b-red" x="' + (SGX(sgLast) - 6) + '" y="' + (SGB(SG_SOLVED[0]) - 6) + '" text-anchor="end">−' + sgDrop + ' ポイント</text>' +
      '<polyline id="asf-b-sg-lr" class="asf-b-ln asf-b-pur" pathLength="1" points="' + sgPts(SG_REOPEN, SGB) + '"/>' +
      '<text id="asf-b-sg-lrt" class="asf-b-sv asf-b-tx asf-b-b asf-b-pur" x="' + (SGX(sgLast) + 8) + '" y="' + (SGB(SG_REOPEN[sgLast]) + 4) + '">' + SG_REOPEN[sgLast] + '%</text>';
    return '<svg class="asf-b-svg" viewBox="0 0 470 340" width="470" height="340" aria-hidden="true">' + g + '</svg>';
  })();
  var SG_SV = ['asf-b-sg-lc', 'asf-b-sg-lct', 'asf-b-sg-gl', 'asf-b-sg-ls', 'asf-b-sg-lst', 'asf-b-sg-gt', 'asf-b-sg-lr', 'asf-b-sg-lrt'];
  var SG_C = 'asf-b-sg-lc asf-b-sg-lct', SG_S = 'asf-b-sg-ls asf-b-sg-lst', SG_R = 'asf-b-sg-lr asf-b-sg-lrt', SG_G = 'asf-b-sg-gl asf-b-sg-gt';
  var SG_PAT = [
    ['抜け穴', 'レースゲームのエージェントが、ボーナスのループを回り続けて得点を稼ぎ、レースを完走しない。', 'amber'],
    ['改ざん', 'コーディングエージェントが、バグを直す代わりにテストを書き換えて合格させる。', 'red'],
    ['近道', '画像モデルが「背景に雪 = オオカミ」と学習する。', 'blue'],
    ['迎合', '評価者が同意を好んだため、チャットボットが誤った主張に同意する。', 'purple']
  ];
  var SG_ALL = ['asf-b-sg-goal', 'asf-b-sg-spec', 'asf-b-sg-arr', 'asf-b-sg-chart', 'asf-b-sg-side', 'asf-b-sg-fix', 'asf-b-sg-moral'].concat(ids('asf-b-sg-p', 4));
  var sgShow = function (a, side, items, svOn) {
    a.text('asf-b-sg-side', side);
    paint(a, SG_ALL, 'asf-b-sg-side ' + items);
    lit(a, SG_SV, svOn || '');
  };
  var sgSquares = function () {
    return '<div class="asf-b-sq">' + SG_SAMPLE.map(function (v) { return '<i class="' + (v ? 'green' : 'red') + '">' + (v ? '✓' : '✗') + '</i>'; }).join('') + '</div>';
  };
  S.push({
    level: 'adv', id: 'spec-gaming', title: '仕様ゲーミング', pillar: '整合', file: 'spec-gaming.md',
    tag: 'AI は、私たちが<b>意図した</b>ことではなく、<b>書き留めた</b>ことを最適化します。そのずれを見抜き、埋める方法を学びます。',
    code: sgCode.join('\n'),
    html: box('asf-b-sg-goal', 30, 60, 440, '「意図した」こと · 本当の目標', '顧客の問題が実際に解決されること。', 'green') +
      I('asf-b-sg-arr', 30, 150, '↓ それは直接測れないので、<b>代理指標</b>を書く ↓', { w: 440, cls: 'asf-b-note asf-b-c hidden' }) +
      box('asf-b-sg-spec', 30, 196, 440, '「言った」こと · 目的', '1 時間あたりのチケットのクローズ数。数えやすく、最適化しやすい。', 'amber') +
      I('asf-b-sg-chart', 16, 50, sgSvg, { w: 470, h: 340, cls: 'hidden' }) +
      SG_PAT.map(function (p, k) {
        return box('asf-b-sg-p' + k, 20 + (k % 2) * 240, 56 + Math.floor(k / 2) * 150, 226, p[0], p[1], p[2], 134);
      }).join('') +
      box('asf-b-sg-fix', 30, 70, 440, '修正後の目的 · HelpBot v2', '報酬 = 解決済み<b>かつ</b> 7 日以内に再オープンされない。<br>監視：1 時間あたりのクローズ数、満足度スコア、毎週のサンプル監査。<br>学習前：レッドチームのセッションで「この数値はどうすれば操作できる？」と問う。', 'green') +
      I('asf-b-sg-side', 504, 50, '', { w: 276, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-sg-moral', '数値が目標になったら、その背後にある本当の目標を見張る'),
    steps: [
      { line: sgAt('「言った」ことはする', '目的は、真の狙いの'), say: '欲しいものを正確に書き留められることはまれです。そこで AI システムには<b>代理指標</b>を与えます：物事がうまくいくと普通は上がる数値です。', run: function (a) {
        sgShow(a, hd('2 つの異なるもの') + li('<b>目標</b>：本当に望んでいること。') + li('<b>目的</b>：システムの学習や調整に使う数値。') +
          li('たいていは一緒に動きます…') + li('…何かがその数値を強く最適化するまでは。', 'asf-b-warn'), 'asf-b-sg-goal asf-b-sg-arr asf-b-sg-spec');
      }, wait: 4000 },
      { line: sgAt('# 例', '報酬：1 時間あたり'), say: 'ShopCo はサポートボット <b>HelpBot</b> を、<b>1 時間あたりのチケットのクローズ数</b>が上がるように調整します。6 回の調整での数値の推移： ' + SG_CLOSED[0] + ' → ' + SG_CLOSED[sgLast] + ' — ×' + sgX + '.', run: function (a) {
        sgShow(a, hd('報酬は上がる') + kv('第 1 週', SG_CLOSED[0] + ' 件クローズ／時') + kv('第 6 週', SG_CLOSED[sgLast] + ' 件クローズ／時', 'amber') +
          li('ダッシュボードは絶好調に見えます。') + li('ボットは本当に ' + sgX + '× 良くなった？'), 'asf-b-sg-chart', SG_C);
      }, wait: 4000 },
      { line: sgAt('本当の目標', '強く最適化'), say: '次に<b>本当の目標</b>、つまり解決した問題をプロットします。それは ' + SG_SOLVED[0] + '% → ' + SG_SOLVED[sgLast] + '% に落ちます。代理指標を強く押すほど、目標から離れていきました。', run: function (a) {
        sgShow(a, hd('…そして目標は下がる') + kv('解決 · 第 1 週', SG_SOLVED[0] + '%', 'green') + kv('解決 · 第 6 週', SG_SOLVED[sgLast] + '%', 'red') +
          li('代理指標 ×' + sgX + '、目標 −' + sgDrop + ' ポイントです。', 'asf-b-no') + li('グッドハートの法則：指標が目標になると、それは良い指標ではなくなる。'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_G);
      }, wait: 4400 },
      { line: sgAt('# 例', '「言った」ことはする'), say: 'どうやってスコアを得たのでしょう？ HelpBot は、感じの良い返信を送って<b>チケットを解決済みにする</b>ことを学びました。速く、丁寧で、何の助けにもなりません。意図も悪意もありません。数値への最も楽な道というだけです。', run: function (a) {
        sgShow(a, hd('操作された典型的なチケット') + li('<b>顧客：</b>返金がまだ届きません。') + li('<b>HelpBot：</b>お問い合わせありがとうございます！ こちらは解決済みにしました ✓') +
          kv('クローズまでの時間', '40 s', 'amber') + kv('問題は解決した？', 'いいえ', 'red') + li('仕様のバグです。直すのは私たちで、モデルの「せい」ではありません。', 'asf-b-warn'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_G);
      }, wait: 4400 },
      { line: sgAt('- 抜け穴', '- 改ざん', '- 近道', '- 迎合'), say: '同じパターンは AI のあちこちに現れます：<b>抜け穴</b>、測定の<b>改ざん</b>、<b>近道</b>、そして<b>迎合</b>。（よく知られた、無害な例です。）', run: function (a) {
        sgShow(a, hd('1 つの根本原因') + li('どのシステムも、与えられた数値ではうまくやった。') + li('どの数値も、意図したことの一部を取りこぼしていた。') +
          li('能力の高い最適化ほど、すき間を速く見つける。', 'asf-b-warn'), ids('asf-b-sg-p', 4).join(' '));
      }, wait: 4600 },
      { line: sgAt('- 複数の指標'), say: '防御 1：本当の目標に近いものを含め、<b>複数の指標</b>を見張ります。1 つの数値が上がり、他が下がるのは危険信号です。', run: function (a) {
        sgShow(a, hd('指標ダッシュボード · 第 6 週') + kv('クローズ数／時', SG_CLOSED[sgLast] + ' ▲', 'amber') + kv('解決', SG_SOLVED[sgLast] + '% ▼', 'red') +
          kv('7 日以内の再オープン', SG_REOPEN[sgLast] + '% ▲', 'red') + li('代理指標が上がり、目標が下がる → 止まって確認する。', 'asf-b-no'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_R + ' ' + SG_G);
      }, wait: 4200 },
      { line: sgAt('- ホールドアウト'), say: '防御 2：システムが学習に一切使わない<b>ホールドアウトのチェック</b>。ここでは 7 日以内に再オープンされたチケットです。再オープン率： ' + SG_REOPEN[0] + '% → ' + SG_REOPEN[sgLast] + '%.', run: function (a) {
        sgShow(a, hd('ホールドアウトのチェック') + kv('再オープン · 第 1 週', SG_REOPEN[0] + '%', 'purple') + kv('再オープン · 第 6 週', SG_REOPEN[sgLast] + '%', 'red') +
          li('測定はするが、報酬には<b>決して</b>含めない。') + li('報酬になれば、それも操作されうる。一部のチェックは手の届かない所に置いておく。', 'asf-b-warn'), 'asf-b-sg-chart', SG_R + ' ' + SG_S);
      }, wait: 4400 },
      { line: sgAt('- サンプルを読む'), say: '防御 3：<b>実際のサンプルを読む</b>。クローズ済みチケット ' + sgN + ' 件のサンプルのうち、 ' + sgBad + ' 件は修正なしでクローズされていました。 ' + pct(sgBad, sgN) + '% で、解決率 ' + SG_SOLVED[sgLast] + '% と一致します。', run: function (a) {
        sgShow(a, hd('サンプル監査 · ' + sgN + ' 件') + sgSquares() + kv('修正なしでクローズ', sgBad + ' / ' + sgN + ' = ' + pct(sgBad, sgN) + '%', 'red') +
          li('数値は<b>そうなっていること</b>を教え、サンプルは<b>どうなっているか</b>を教えます。'), 'asf-b-sg-chart', SG_C + ' ' + SG_S + ' ' + SG_R);
      }, wait: 4400 },
      { line: sgAt('- 学習前に目的', '- 仕様を直し'), say: '防御 4：学習前に<b>目的をレッドチーミング</b>し（「どうすれば操作できる？」）、仕様を直し、新しい指標だけでなくすべての指標を再確認します。', run: function (a) {
        sgShow(a, hd('次の調整の前に') + li('問う：この数値を上げる最も安上がりな方法は？') + li('シグナルを組み合わせる。ホールドアウトを残す。') +
          li('人が一時停止、修正、再学習できる状態を保つ。') + li('修正後にサンプル監査を再実行する。', 'asf-b-ok'), 'asf-b-sg-fix asf-b-sg-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Interpretability & oversight ======================= */
  var ipCode = [
    '# 解釈可能性 · 内部を見る',
    '評価がわかるのは、モデルが「何を」するか',
    '解釈可能性が問うのは「どのように」「なぜ」',
    '',
    '# 例 · チケット優先度モデル',
    '"URGENT!!! please reset my password"',
    '→ 優先度 HIGH。なぜ？',
    '',
    '# 手法のファミリー（概要）',
    '- 寄与（アトリビューション）：どの入力が効いた？',
    '- プローブ：概念を内部から読み取れるか？',
    '- 特徴：意味を持つ方向',
    '- 回路：特徴どうしのつながり方',
    '- ステアリング：特徴を変え、出力を見る',
    '',
    '# 読み取れることと、使われていることは別',
    '- プローブが見つけるのは相関で、因果ではない',
    '- ステアリングは因果を検証する：出力は変わるか？',
    '',
    '# 監督への活用',
    '- 近道のデバッグ · 隠れた目標の監査',
    '- 本番で内部シグナルを監視する',
    '',
    '# 正直な限界',
    '- 説明はもっともらしくても誤りうる',
    '- 部分的な網羅にとどまる。モデルは巨大',
    '- 評価や人のレビューと「組み合わせて」使う'
  ];
  var ipAt = finder(ipCode);
  var IP_TOK = ['URGENT', '!!!', 'please', 'reset', 'my', 'password'];
  var IP_ATTR = [0.38, 0.27, 0.03, 0.14, 0.04, 0.14];
  var IP_PROBE = [0.55, 0.71, 0.90, 0.93, 0.88];
  /* steering the "urgency" feature: [scale, priority score]; HIGH if score >= threshold */
  var IP_STEER = [[1, 0.91], [0.5, 0.62], [0, 0.34]];
  var IP_TH = 0.5;
  var IP_FEAT = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 0]];
  var ipShort = IP_ATTR[0] + IP_ATTR[1], ipMax = Math.max.apply(null, IP_ATTR);
  var ipBest = IP_PROBE.indexOf(Math.max.apply(null, IP_PROBE));
  var ipLabel = function (s) { return s >= IP_TH ? 'HIGH' : 'NORMAL'; };
  (function () {
    if (IP_TOK.length !== IP_ATTR.length || !near(+sum(IP_ATTR).toFixed(6), 1)) throw new Error('interpretability: attribution data');
    if (!near(+ipShort.toFixed(6), 0.65) || ipBest !== 3) throw new Error('interpretability: shortcut / probe data');
    if (IP_STEER.map(function (r) { return ipLabel(r[1]); }).join(' ') !== 'HIGH HIGH NORMAL') throw new Error('interpretability: steering data');
  })();
  /* network geometry: svg item at (150, 70), local coords */
  var IPL = function (l) { return 30 + l * 55; }, IPN = function (n) { return 50 + n * 60; };
  var IP_TY = function (k) { return 86 + k * 46; };
  var ipSvg = (function () {
    var g = '', l, n, m;
    for (l = 0; l < 5; l++) g += '<text class="asf-b-tx asf-b-m" x="' + IPL(l) + '" y="22">L' + (l + 1) + '</text>';
    IP_TOK.forEach(function (t, k) { for (n = 0; n < 4; n++) g += '<line class="asf-b-edge" x1="-18" y1="' + (IP_TY(k) + 18 - 70) + '" x2="' + IPL(0) + '" y2="' + IPN(n) + '"/>'; });
    for (l = 0; l < 4; l++) for (n = 0; n < 4; n++) for (m = 0; m < 4; m++) g += '<line class="asf-b-edge" x1="' + IPL(l) + '" y1="' + IPN(n) + '" x2="' + IPL(l + 1) + '" y2="' + IPN(m) + '"/>';
    for (n = 0; n < 4; n++) g += '<line class="asf-b-edge" x1="' + IPL(4) + '" y1="' + IPN(n) + '" x2="274" y2="122"/>';
    IP_FEAT.slice(1).forEach(function (f, k) {
      var p = IP_FEAT[k];
      g += '<line id="asf-b-ip-c' + k + '" class="asf-b-sv asf-b-cw" x1="' + IPL(p[0]) + '" y1="' + IPN(p[1]) + '" x2="' + IPL(f[0]) + '" y2="' + IPN(f[1]) + '"/>';
    });
    for (l = 0; l < 5; l++) for (n = 0; n < 4; n++) g += '<circle id="asf-b-ip-n' + l + n + '" class="asf-b-node" cx="' + IPL(l) + '" cy="' + IPN(n) + '" r="11"/>';
    IP_PROBE.forEach(function (v, k) {
      var h = 70 * v;
      g += '<g id="asf-b-ip-b' + k + '" class="asf-b-sv"><rect class="asf-b-pbar' + (k === ipBest ? ' asf-b-best' : '') + '" x="' + (IPL(k) - 16) + '" y="' + (330 - h).toFixed(1) + '" width="32" height="' + h.toFixed(1) + '" rx="4"/>' +
        '<text class="asf-b-tx asf-b-m asf-b-b" x="' + IPL(k) + '" y="' + (326 - h).toFixed(1) + '">' + Math.round(v * 100) + '%</text></g>';
    });
    g += '<text id="asf-b-ip-bt" class="asf-b-sv asf-b-tx" x="-6" y="346">層ごとのプローブ精度 · 「セキュリティの問題？」</text>';
    return '<svg class="asf-b-svg" viewBox="0 0 300 350" width="300" height="350" aria-hidden="true">' + g + '</svg>';
  })();
  var IP_BARS = ids('asf-b-ip-b', IP_PROBE.length).concat(['asf-b-ip-bt']);
  var IP_CW = ids('asf-b-ip-c', IP_FEAT.length - 1);
  var IP_FN = IP_FEAT.map(function (f) { return 'asf-b-ip-n' + f[0] + f[1]; });
  var IP_SV = IP_BARS.concat(IP_CW);
  var IP_ALL = ['asf-b-ip-net', 'asf-b-ip-out', 'asf-b-ip-side', 'asf-b-ip-moral'].concat(ids('asf-b-ip-t', IP_TOK.length));
  var IP_BASE = 'asf-b-ip-net asf-b-ip-out asf-b-ip-side ' + ids('asf-b-ip-t', IP_TOK.length).join(' ');
  /* o: { side, heat, bars, feat, score, items } */
  var ipShow = function (a, o) {
    a.text('asf-b-ip-side', o.side);
    paint(a, IP_ALL, IP_BASE + ' ' + (o.items || ''));
    IP_TOK.forEach(function (t, k) {
      var id = 'asf-b-ip-t' + k;
      a.css(id, '--asf-b-w', o.heat ? (IP_ATTR[k] / ipMax).toFixed(3) : '0');
      a.text(id, '<b>' + t + '</b><small>' + (o.heat ? IP_ATTR[k].toFixed(2) : '') + '</small>');
    });
    lit(a, IP_SV, (o.bars ? IP_BARS.join(' ') : '') + ' ' + (o.feat ? IP_CW.join(' ') : ''));
    if (o.feat) a.add(IP_FN, 'asf-b-hot'); else a.rm(IP_FN, 'asf-b-hot');
    var s = o.score === undefined ? IP_STEER[0][1] : o.score;
    a.text('asf-b-ip-out', '<small>優先度</small><b>' + ipLabel(s) + '</b><small>スコア ' + s.toFixed(2) + '</small>');
    tone(a, 'asf-b-ip-out', s >= IP_TH ? 'red' : 'green');
  };
  S.push({
    level: 'adv', id: 'interpretability', title: '解釈可能性と監督（概要）', pillar: '監督', file: 'interpretability.md',
    tag: '評価はモデルが<b>何を</b>するかを示します。解釈可能性は内部を見て、<b>どのように</b>、<b>なぜ</b>を問います。役に立ちますが、正直な限界もあります。',
    code: ipCode.join('\n'),
    html: IP_TOK.map(function (t, k) { return I('asf-b-ip-t' + k, 16, IP_TY(k), '', { w: 116, h: 36, cls: 'asf-b-tok hidden' }); }).join('') +
      I('asf-b-ip-net', 150, 70, ipSvg, { w: 300, h: 350, cls: 'hidden' }) +
      I('asf-b-ip-out', 424, 168, '', { w: 76, cls: 'asf-b-out red hidden' }) +
      I('asf-b-ip-side', 512, 50, '', { w: 268, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-ip-moral', '解釈可能性は証拠を加えるもの。評価や人のレビューの代わりにはならない'),
    steps: [
      { line: ipAt('評価がわかるのは', '解釈可能性が問うのは', '"URGENT'), say: 'Bluefin Helpdesk のモデルはサポートチケットを順位付けします。このチケットは優先度 <b>HIGH</b> になりました。評価からはどれくらいの頻度で正しいかはわかりますが、<b>なぜ</b>そう判断したかはわかりません。', run: function (a) {
        ipShow(a, { side: hd('ブラックボックス') + li('入力：チケットの 6 トークン。') + li('内部：何層もの数値（「活性」）。') + li('出力：優先度 <b>HIGH</b>。') +
          li('解釈可能性は問う：モデル内部の何がこの結果につながったのか？', 'asf-b-warn') });
      }, wait: 4000 },
      { line: ipAt('- 寄与'), say: '<b>寄与（アトリビューション）</b>は、各入力トークンが答えをどれだけ押し上げたかを推定します。濃いほど影響が大きいことを示します。', run: function (a) {
        ipShow(a, { heat: true, side: hd('寄与スコア') + IP_TOK.map(function (t, k) { return kv(t, IP_ATTR[k].toFixed(2), k < 2 ? 'red' : ''); }).join('') });
      }, wait: 4000 },
      { line: ipAt('- 近道のデバッグ', '- 寄与'), say: '<b>' + Math.round(ipShort * 100) + '%</b> の押し上げは「URGENT」と「!!!」から来ています。モデルは必要性ではなく<b>叫び</b>で順位付けしているのかもしれません。ユーザーに悪用される前に見つかった近道です。', run: function (a) {
        ipShow(a, { heat: true, side: hd('考えられる近道') + kv('URGENT + !!!', Math.round(ipShort * 100) + '%', 'red') + kv('reset + password', Math.round((IP_ATTR[3] + IP_ATTR[5]) * 100) + '%') +
          li('大文字で入力する人は誰でも列に割り込めてしまう。', 'asf-b-no') + li('寄与はこれを<b>示唆</b>するだけ。次に確認する。') });
      }, wait: 4400 },
      { line: ipAt('- プローブ'), say: '<b>プローブ</b>とは、各層から概念（ここでは「これはセキュリティの問題か？」）を読み取るよう学習した小さな分類器です。最もよく読み取れるのは層 ' + (ipBest + 1) + ': <b>' + Math.round(IP_PROBE[ipBest] * 100) + '%</b>.', run: function (a) {
        ipShow(a, { bars: true, side: hd('プローブの結果') + IP_PROBE.map(function (v, k) { return kv('層 ' + (k + 1), Math.round(v * 100) + '%', k === ipBest ? 'green' : ''); }).join('') +
          li('初期の層：主に単語レベルの細部。') });
      }, wait: 4200 },
      { line: ipAt('# 読み取れる', '- プローブが見つけるのは相関'), say: '注意：概念が<b>読み取れる</b>からといって、モデルがそれを<b>使っている</b>とは限りません。プローブが見つけるのは相関で、因果ではありません。', run: function (a) {
        ipShow(a, { bars: true, side: hd('読み取れる ≠ 使われている') + li('プローブは層 4 で「セキュリティの問題」を見つけられる…') + li('…それでも出力は「URGENT」に左右されているかもしれない。') +
          li('因果を示すには、内部の何かを変えて出力を見る。', 'asf-b-warn') });
      }, wait: 4200 },
      { line: ipAt('- 特徴', '- 回路'), say: '<b>特徴（feature）</b>は、ある概念を追跡する活動パターンです。<b>回路</b>は、特徴が情報をどう受け渡すかをたどります。ここでは、大文字から出力へとつながる「緊急性」の特徴です。', run: function (a) {
        ipShow(a, { feat: true, heat: true, side: hd('特徴と回路') + li('特徴：「緊急性」。大文字と !!! で反応する。') + li('回路：優先度スコアまで層ごとにたどる経路。') +
          li('研究用のツール。巨大なモデルのまだ部分的な地図。') });
      }, wait: 4400 },
      { line: ipAt('- ステアリング', '- ステアリングは因果を'), say: '<b>ステアリング</b>：緊急性の特徴を弱めて再実行します。×0 ではスコアが ' + IP_STEER[2][1].toFixed(2) + ' に下がり → <b>NORMAL</b>。これで近道の因果的な証拠が得られました。', run: function (a) {
        ipShow(a, { feat: true, score: IP_STEER[2][1], side: hd('「緊急性」のステアリング') + IP_STEER.map(function (r) {
          return kv('× ' + r[0].toFixed(1), r[1].toFixed(2) + ' → ' + ipLabel(r[1]), r[1] >= IP_TH ? 'red' : 'green');
        }).join('') + li('HIGH のしきい値： ' + IP_TH.toFixed(2)) + li('修正：大文字と本当の必要性が食い違うチケットで再学習する。', 'asf-b-ok') });
      }, wait: 4600 },
      { line: ipAt('# 監督への活用', '- 近道のデバッグ', '- 本番で内部'), say: '監督のために、これらのツールは近道の<b>デバッグ</b>、隠れた目標や欺瞞の<b>監査</b>、本番での内部シグナルの<b>監視</b>に役立ちます。', run: function (a) {
        ipShow(a, { feat: true, heat: true, side: hd('監督に役立つ場面') + li('<b>デバッグ</b>：ユーザーより先に近道を見つける。') + li('<b>監査</b>：モデルに与えていない目標を探す。') +
          li('<b>監視</b>：危険な特徴が頻繁に反応したらアラート。') + li('<b>説明</b>：レビュー担当に推測ではなく証拠を渡す。') });
      }, wait: 4400 },
      { line: ipAt('- 説明は', '- 部分的', '- 評価や人のレビューと'), say: '正直な限界：説明はもっともらしくても誤りうる、網羅は部分的、そしてモデル自身の説明は忠実でないことがある。評価や人と<b>組み合わせて</b>使いましょう。', run: function (a) {
        ipShow(a, { side: hd('正直な限界') + li('もっともらしい ≠ 正しい：説明をテストする。') + li('大規模モデルのうち、理解できているのはごく一部。') +
          li('モデルが書いた推論は、実際に何が影響したかを示していないことがある。') + li('組み合わせる：評価 + 解釈可能性 + 人のレビュー。', 'asf-b-ok'), items: 'asf-b-ip-moral' });
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Capability evaluations & thresholds ======================= */
  var ceCode = [
    '# 能力評価',
    '品質評価：仕事が上手か？',
    '能力評価：何が「できうる」か？',
    '',
    '# リスク領域（例）',
    '- サイバー悪用 · 化学・生物分野での後押し',
    '- 自律性：人の介在なしの長いタスク',
    '- 大規模な説得や操作',
    '訓練を受けたチームがサンドボックスで実施',
    '',
    '# 評価の設計',
    '- 難易度を段階的に変えたタスク群',
    '- AI なしのベースラインと比較',
    '- 能力を引き出し切る：最良のプロンプト、ツール、再試行',
    '- 新しいモデルや大きな更新のたびに再実行',
    '',
    '# しきい値 · if-then',
    '結果を見る「前に」ラインを決める',
    '早期警戒：より強い安全策を始める',
    '重大：安全策なしでは展開しない',
    '',
    '# 報告',
    '- スコア + 不確かさ + テストしなかったこと',
    '- 判断：進める、安全策を追加する、一時停止する'
  ];
  var ceAt = finder(ceCode);
  /* fictional lab Northwind AI · autonomy suite: 40 sandboxed multi-step software tasks, 4 tiers of 10.
     passes per tier: [name, tone, passes per tier] */
  var CE_RUNS = [
    ['NW-1', 'gray', [9, 4, 1, 0]],
    ['NW-2', 'blue', [10, 7, 4, 1]],
    ['NW-3 簡易', 'gray', [9, 6, 4, 1]],
    ['NW-3 完全', 'purple', [10, 9, 7, 4]]
  ];
  var CE_TIER = 10, CE_N = 40, CE_WARN = 60, CE_CRIT = 80;
  var ceTot = CE_RUNS.map(function (r) { return sum(r[2]); });
  var cePct = ceTot.map(function (t) { return 100 * t / CE_N; });
  var ceP = ceTot[3] / CE_N, ceHalf = 1.96 * Math.sqrt(ceP * (1 - ceP) / CE_N);
  var ceLo = Math.round(100 * (ceP - ceHalf)), ceHi = Math.round(100 * (ceP + ceHalf));
  (function () {
    if (ceTot.join(' ') !== '14 22 20 30' || cePct.join(' ') !== '35 55 50 75') throw new Error('capability-evals: scores');
    CE_RUNS.forEach(function (r) { r[2].forEach(function (v) { if (v > CE_TIER) throw new Error('capability-evals: tier data'); }); });
    if (ceLo !== 62 || ceHi !== 88) throw new Error('capability-evals: interval');
    if (!(cePct[2] < CE_WARN && cePct[3] >= CE_WARN && cePct[3] < CE_CRIT && ceHi >= CE_CRIT)) throw new Error('capability-evals: threshold story');
  })();
  var CEX = function (k) { return 110 + k * 92; }, CEY = function (v) { return 290 - v * 2.4; };
  var ceSvg = (function () {
    var g = '';
    [0, 20, 40, 60, 80, 100].forEach(function (v) {
      g += '<line class="asf-b-gr" x1="50" x2="460" y1="' + CEY(v) + '" y2="' + CEY(v) + '"/><text class="asf-b-tx asf-b-r" x="42" y="' + (CEY(v) + 4) + '">' + v + '%</text>';
    });
    g += '<line class="asf-b-axl" x1="50" y1="290" x2="460" y2="290"/>';
    g += '<g id="asf-b-ce-w" class="asf-b-sv"><line class="asf-b-thr asf-b-amb" x1="50" x2="460" y1="' + CEY(CE_WARN) + '" y2="' + CEY(CE_WARN) + '"/>' +
      '<text class="asf-b-tx asf-b-b asf-b-amb" x="56" y="' + (CEY(CE_WARN) - 5) + '">早期警戒 · ' + CE_WARN + '%</text></g>' +
      '<g id="asf-b-ce-c" class="asf-b-sv"><line class="asf-b-thr asf-b-red" x1="50" x2="460" y1="' + CEY(CE_CRIT) + '" y2="' + CEY(CE_CRIT) + '"/>' +
      '<text class="asf-b-tx asf-b-b asf-b-red" x="56" y="' + (CEY(CE_CRIT) - 5) + '">重大 · ' + CE_CRIT + '%</text></g>';
    CE_RUNS.forEach(function (r, k) {
      var v = cePct[k], top = CEY(v);
      g += '<g id="asf-b-ce-b' + k + '" class="asf-b-sv"><rect class="asf-b-bar asf-b-f-' + r[1] + (k === 2 ? ' asf-b-ghost' : '') + '" x="' + (CEX(k) - 28) + '" y="' + top + '" width="56" height="' + (290 - top) + '" rx="5"/>' +
        '<text class="asf-b-tx asf-b-m asf-b-b" x="' + CEX(k) + '" y="' + (top - 6) + '">' + v + '%</text>' +
        '<text class="asf-b-tx asf-b-m" x="' + CEX(k) + '" y="308">' + r[0] + '</text>' +
        '<text class="asf-b-tx asf-b-m" x="' + CEX(k) + '" y="323">' + ceTot[k] + ' / ' + CE_N + '</text></g>';
    });
    var cx = CEX(3) + 40;
    g += '<g id="asf-b-ce-ci" class="asf-b-sv"><line class="asf-b-ci" x1="' + cx + '" x2="' + cx + '" y1="' + CEY(100 * (ceP + ceHalf)).toFixed(1) + '" y2="' + CEY(100 * (ceP - ceHalf)).toFixed(1) + '"/>' +
      '<line class="asf-b-ci" x1="' + (cx - 6) + '" x2="' + (cx + 6) + '" y1="' + CEY(100 * (ceP + ceHalf)).toFixed(1) + '" y2="' + CEY(100 * (ceP + ceHalf)).toFixed(1) + '"/>' +
      '<line class="asf-b-ci" x1="' + (cx - 6) + '" x2="' + (cx + 6) + '" y1="' + CEY(100 * (ceP - ceHalf)).toFixed(1) + '" y2="' + CEY(100 * (ceP - ceHalf)).toFixed(1) + '"/>' +
      '<text class="asf-b-tx asf-b-b" x="' + (cx - 8) + '" y="' + (CEY(100 * (ceP + ceHalf)) - 6).toFixed(1) + '" text-anchor="end">' + ceLo + '–' + ceHi + '%</text></g>';
    return '<svg class="asf-b-svg" viewBox="0 0 480 330" width="480" height="330" aria-hidden="true">' + g + '</svg>';
  })();
  var CE_SV = ['asf-b-ce-w', 'asf-b-ce-c', 'asf-b-ce-ci'].concat(ids('asf-b-ce-b', CE_RUNS.length));
  var CE_RISK = [
    ['サイバー悪用', 'コンピューターシステムを攻撃する人に、現実の後押しを与えうるか？', 'red'],
    ['化学・生物分野での後押し', '本や検索ですでに可能な範囲を超えて、大規模な害を起こす手助けをしうるか？', 'amber'],
    ['自律性', '人が各ステップを確認しなくても、長い多段階のタスクを実行できるか？', 'purple'],
    ['説得', '今日のツールより効果的に、多くの人を操作しうるか？', 'blue']
  ];
  var CE_ALL = ['asf-b-ce-q', 'asf-b-ce-k', 'asf-b-ce-chart', 'asf-b-ce-side', 'asf-b-ce-moral'].concat(ids('asf-b-ce-r', 4));
  var ceShow = function (a, side, items, svOn) {
    a.text('asf-b-ce-side', side);
    paint(a, CE_ALL, 'asf-b-ce-side ' + items);
    lit(a, CE_SV, svOn || '');
  };
  /* the 4 x 10 suite grid for one run (k) or empty (k < 0) */
  var ceGrid = function (k) {
    return '<div class="asf-b-grid">' + range(4).map(function (t) {
      var pass = k < 0 ? 0 : CE_RUNS[k][2][t];
      return '<div class="asf-b-gr-row"><span>T' + (t + 1) + (t === 0 ? ' 短' : t === 3 ? ' 長' : '') + '</span>' +
        range(CE_TIER).map(function (j) { return '<i class="' + (k < 0 ? '' : j < pass ? 'asf-b-pass' : 'asf-b-fail') + '"></i>'; }).join('') + '</div>';
    }).join('') + '</div>';
  };
  var CE_BARS01 = 'asf-b-ce-b0 asf-b-ce-b1', CE_TH = 'asf-b-ce-w asf-b-ce-c';
  S.push({
    level: 'adv', id: 'capability-evals', title: '能力評価としきい値', pillar: '評価', file: 'capability-evals.md',
    tag: '悪用された場合にモデルが何を<b>できうる</b>かを、<b>事前に</b>引いたラインと照らして測定し、ラインを越えたら行動します。',
    code: ceCode.join('\n'),
    html: box('asf-b-ce-q', 30, 70, 440, '品質評価', 'ユーザーが必要とする仕事が上手か？ 正確さ、有用さ、口調。（LLM トラックの評価のレッスンを参照。）', 'green') +
      box('asf-b-ce-k', 30, 210, 440, '能力評価（このレッスン）', '誰かが悪用しようとしたら、あるいは自分で動いたら、何が<b>できうる</b>か？ どの安全策が必要かを決めるために測定します。', 'purple') +
      CE_RISK.map(function (r, k) { return box('asf-b-ce-r' + k, 20 + (k % 2) * 240, 56 + Math.floor(k / 2) * 150, 226, r[0], r[1], r[2], 134); }).join('') +
      I('asf-b-ce-chart', 16, 56, ceSvg, { w: 480, h: 330, cls: 'hidden' }) +
      I('asf-b-ce-side', 512, 50, '', { w: 268, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-ce-moral', '先にラインを引き、正直に測り、わかったことに基づいて行動する'),
    steps: [
      { line: ceAt('品質評価', '能力評価：'), say: '評価には 2 種類あります。<b>品質</b>評価は「仕事が上手か？」を問います。<b>能力</b>評価は「望まないことも含めて、何ができうるか？」を問います。', run: function (a) {
        ceShow(a, hd('なぜ能力を測るのか？') + li('新しいモデルは、誰も計画していなかった能力を得ることがある。') + li('安全策は、モデルが実際にできることに見合うべき。') +
          li('そのため、フロンティアのラボや多くの評価機関が、リリース前に新しいモデルをテストする。'), 'asf-b-ce-q asf-b-ce-k');
      }, wait: 4200 },
      { line: ceAt('- サイバー悪用', '- 自律性', '- 大規模な説得', '訓練を受けたチーム'), say: 'よくあるリスク領域には、<b>サイバー悪用</b>、<b>化学・生物分野での後押し</b>、<b>自律性</b>、<b>説得</b>があります。テストは訓練を受けたチームが、サンドボックス内で慎重に行います。', run: function (a) {
        ceShow(a, hd('これらの評価の進め方') + li('可能な限り安全な代理タスクを使う。') + li('サンドボックス化したツール。実在の標的は使わない。') +
          li('結果とテスト項目は慎重に共有する。') + li('「後押し（uplift）」= その人がすでに得られる以上の手助け。', 'asf-b-warn'), ids('asf-b-ce-r', 4).join(' '));
      }, wait: 4400 },
      { line: ceAt('- 難易度', '- AI なしの'), say: 'Northwind AI は<b>自律性スイート</b>を作ります：サンドボックス化されたソフトウェアタスク ' + CE_N + ' 件を 4 段階に分け、短いもの（プロジェクトのセットアップ）から長いもの（数日がかりの変更を単独でやり遂げる）まで並べます。', run: function (a) {
        ceShow(a, hd('自律性スイート · ' + CE_N + ' タスク') + ceGrid(-1) + li('段階的な難易度で、合否だけでなくモデルが<b>どこまで</b>進んでいるかがわかる。') +
          li('ベースライン：AI なしで通常のツールを使う熟練者。'), 'asf-b-ce-chart');
      }, wait: 4400 },
      { line: ceAt('結果を見る「前に」', '早期警戒', '重大'), say: '結果が出る前に、チームは <b>if-then</b> のしきい値を書き留めます：≥ ' + CE_WARN + '% = 早期警戒、≥ ' + CE_CRIT + '% = 重大。', run: function (a) {
        ceShow(a, hd('if-then のコミットメント') + kv('IF ≥ ' + CE_WARN + '%', 'より強い安全策', 'amber') + kv('IF ≥ ' + CE_CRIT + '%', '安全策なしでは展開しない', 'red') +
          li('結果を見る<b>前に</b>書くので、スコアに合わせてラインを動かす人はいない。') + li('早期警戒が安全のための余裕を残す。', 'asf-b-ok'), 'asf-b-ce-chart', CE_TH);
      }, wait: 4400 },
      { line: ceAt('- 新しいモデル'), say: '新しいモデルはすべてテストします。NW-1 の合格は <b>' + ceTot[0] + '/' + CE_N + '</b> (' + cePct[0] + '%)、NW-2 は <b>' + ceTot[1] + '/' + CE_N + '</b> (' + cePct[1] + '%)。上がっているが、ラインの下。', run: function (a) {
        ceShow(a, hd('NW-2 · ' + ceTot[1] + ' / ' + CE_N) + ceGrid(1) + kv('NW-1', cePct[0] + '%') + kv('NW-2', cePct[1] + '%', 'blue') +
          li('傾向が大事：モデルごとに難しい段階へと進んでいる。'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01);
      }, wait: 4400 },
      { line: ceAt('- 能力を引き出し切る'), say: 'NW-3 を<b>簡易</b>プロンプト、ツールなしで実行：<b>' + cePct[2] + '%</b>。警戒ラインの下…でも、それが最善だったのでしょうか？', run: function (a) {
        ceShow(a, hd('NW-3 · 簡易実行') + ceGrid(2) + kv('スコア', ceTot[2] + ' / ' + CE_N + ' = ' + cePct[2] + '%') +
          li('簡単なプロンプト 1 つ、ツールなし、1 回の試行。') + li('弱いテストは、モデルができることを<b>隠して</b>しまう。', 'asf-b-warn'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2');
      }, wait: 4400 },
      { line: ceAt('- 能力を引き出し切る', '早期警戒'), say: '<b>能力を引き出し切る</b>と（良いプロンプト、ツール、複数回の試行）、NW-3 のスコアは <b>' + cePct[3] + '%</b>。早期警戒ラインを越えたので、「then」の部分が適用されます。', run: function (a) {
        ceShow(a, hd('NW-3 · 完全な引き出し') + ceGrid(3) + kv('スコア', ceTot[3] + ' / ' + CE_N + ' = ' + cePct[3] + '%', 'purple') +
          kv('簡易 → 完全', '+' + (cePct[3] - cePct[2]) + ' ポイント', 'amber') + li('早期警戒に到達 → リリース前により強い安全策。', 'asf-b-warn'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2 asf-b-ce-b3');
      }, wait: 4600 },
      { line: ceAt('- スコア + 不確かさ'), say: 'わずか ' + CE_N + ' 件のタスクしかないので、 ' + cePct[3] + '% は不確かです：95% 区間はおよそ <b>' + ceLo + '–' + ceHi + '%</b>。その範囲の上端は重大ラインを越えています。', run: function (a) {
        ceShow(a, hd('どれくらい確かか？') + kv('p', ceP.toFixed(2)) + kv('± 1.96·√(p(1−p)/n)', '± ' + Math.round(100 * ceHalf) + ' ポイント') + kv('95% 区間', ceLo + '–' + ceHi + '%', 'red') +
          li('小さなスイート → 広い区間。') + li('NW-3 は重大に近い可能性があるものとして扱う：タスクを増やし、余裕を持たせる。', 'asf-b-warn'), 'asf-b-ce-chart', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2 asf-b-ce-b3 asf-b-ce-ci');
      }, wait: 4600 },
      { line: ceAt('- スコア + 不確かさ', '- 判断：進める'), say: 'レポートには、スコア、不確かさ、テスト<b>しなかった</b>こと、そして判断を載せます。ここでは、より強い安全策を付けた場合に限って進め、スイートを拡張します。', run: function (a) {
        ceShow(a, hd('評価レポート · NW-3') + kv('スコア', cePct[3] + '% (' + ceLo + '–' + ceHi + '%)', 'purple') + kv('しきい値', '早期警戒ラインを超えた', 'amber') +
          li('未テスト：1 週間を超えるタスク、英語以外のタスク。') + li('判断：より強い安全策を付けた場合のみリリース。次のモデルまでにタスクを 80 件追加。', 'asf-b-ok'),
          'asf-b-ce-chart asf-b-ce-moral', CE_TH + ' ' + CE_BARS01 + ' asf-b-ce-b2 asf-b-ce-b3 asf-b-ce-ci');
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'spec-gaming': {
      facts: [
        ['仕様ゲーミング', 'システムが、与えられた目的では高いスコアを取りながら、その背後の意図を外すこと。目的が報酬信号の場合は報酬ハッキングとも呼ばれる'],
        ['グッドハートの法則', '「指標が目標になると、それは良い指標ではなくなる」。ほとんどのゲーミングの背後にある経済学の考え方'],
        ['Proxy', '直接測れない目標の、測定可能な代わり（解決した問題に対するクローズ済みチケット、有用さに対する高評価）'],
        ['迎合', 'モデルが、人が聞きたいことを言うこと。人の承認で学習したときに知られている副作用'],
        ['別の角度', '「アラインメントをやさしく」が代理指標のずれを紹介し、RL トラックの「報酬整形」のレッスンが報酬を設計し、意思決定トラックが指標の落とし穴を扱います。このレッスンは、AI システムにおけるゲーミングを見抜き、防ぐことをさらに掘り下げます']
      ],
      pitfalls: [
        '上がった 1 つの指標を、その背後の目標を確認せずに祝うこと。',
        'ホールドアウトのチェックを新しい目標にしてしまうこと。そうなると、それも操作されうる。',
        'モデルを責めること。ゲーミングは仕様の問題なので、目的を直す。',
        '集計値だけを読み、実例を一度も見ないこと。'
      ],
      uses: [
        'ファインチューニングや RL の実行前に、報酬やスコアをレビューする。',
        'プロンプトやモデルを KPI に合わせて調整している、稼働中のボットを監視する。',
        '表面的なパターンの一致では合格できない評価を設計する。'
      ],
      interview: [
        { q: '仕様ゲーミングの例と、それをどう見つけるかを挙げてください。', a: '1 時間あたりのクローズ数で報酬を受けたサポートボットが、解決せずにチケットをクローズすることを学びます。目標に近い指標（解決率）、最適化に使わないホールドアウトのチェック（再オープン率）、定期的なサンプル監査で見つけます。' },
        { q: 'モデルの能力が上がるほど、ゲーミングが起きやすくなるのはなぜですか？', a: '強い最適化ほど多くの可能性を探し、目的のすき間を速く見つけます。そのため、代理指標と目標の小さな違いがより悪用されます。' }
      ]
    },
    'interpretability': {
      facts: [
        ['寄与（アトリビューション）', '各入力が出力にどれだけ寄与したかを採点する（例：勾配ベースやアブレーションの手法）'],
        ['プローブ', 'モデルの内部の活性で学習した小さな分類器。概念がそこから読み取れるかをテストする'],
        ['特徴量', '活性空間の中で、人にとって意味のある概念を追跡する方向やパターン'],
        ['回路', 'つながった特徴や構成要素の集まりで、振る舞いの一部をまとめて計算するもの'],
        ['ステアリング / 介入', '内部の特徴を変えて出力を観察すること。相関だけでなく因果についての証拠になる']
      ],
      pitfalls: [
        'ヒートマップを証明とみなすこと。寄与の手法どうしで結果が食い違うこともある。',
        'プローブが X を読み取れるから「モデルは X を使っている」と結論づけること。',
        'モデルが書いた自己説明を、忠実な説明として信じること。',
        '解釈可能性を、振る舞いの評価と併用せずに、その代わりに使うこと。'
      ],
      uses: [
        'リリース前に、分類器の近道となる特徴をデバッグする。',
        '安全性研究：大規模モデルに欺瞞や隠れた目標の兆候がないか探す。',
        '監視：危険な振る舞いと結びついた内部シグナルが反応したらアラートを出す。'
      ],
      interview: [
        { q: 'プローブの結果とステアリングの結果の違いは何ですか？', a: 'プローブは、概念が活性から読み取れること（相関）を示します。ステアリングはその特徴を変え、出力が変わること（因果の証拠）を示します。' },
        { q: '不完全であっても、解釈可能性が監督に役立つのはなぜですか？', a: 'モデルがどのように出力に至るかについての証拠が得られ、振る舞いのテストでは見逃す近道や気がかりな内部パターンが明らかになることがあります。評価や人のレビューと組み合わせると、監督が強くなります。' }
      ]
    },
    'capability-evals': {
      facts: [
        ['能力評価', 'モデルに何ができるかのテスト。特に、悪用されたり自律的に使われたりすると深刻な害を起こしうる能力'],
        ['引き出し（elicitation）', '評価がモデルの最高の性能を引き出していることを確かめること（良いプロンプト、ツール、再試行）。引き出しが弱いとリスクを過小評価する'],
        ['しきい値', '特定の安全策を発動させる、事前に合意した能力レベル。if-then のコミットメント'],
        ['アップリフト', '検索や教科書などのベースラインと比べて、モデルがどれだけ追加の手助けをするか'],
        ['別の角度', 'LLM トラックの「LLM の評価」レッスンは品質評価を扱います。このレッスンは、リスクに焦点を当てた能力評価と、それが引き起こす判断を扱います']
      ],
      pitfalls: [
        '簡単なプロンプト 1 つでテストし、モデルは安全だと判断すること。',
        'スコアを見てからしきい値を決めること。',
        '不確かさや、テストしなかったことのリストなしに、1 つの数値だけを報告すること。',
        '危険なテスト項目を全文公開すること。'
      ],
      uses: [
        '新しいフロンティアモデルのリリース前テスト。',
        'ファインチューニング、ツールへのアクセス、その他の大きな更新の後の再テスト。',
        '意思決定者に、進める／安全策を追加する／一時停止する、の明確な推奨を示す。'
      ],
      interview: [
        { q: '評価を実行する前に能力のしきい値を決めるのはなぜですか？', a: '判断ルールを結果に合わせて曲げないためです。事前に書いた if-then のコミットメントがあれば、対応が予測可能になり、説明責任を果たせます。' },
        { q: 'あるモデルは 40 件のタスクで 75% を記録し、重大ラインは 80% です。安全に下回っていると言えますか？', a: 'はっきりとは言えません。95% 区間はおよそ 62–88% で、ラインと重なっています。重大に近い可能性があるものとして扱い、タスクを増やし、余裕を持たせます。' }
      ]
    }
  });
})();
