/* Interview Prep track: Intermediate (level 'mid'): problem patterns, a system design frame, a story bank.
 * Stage is 800 x 450 px. NOTES panel lines have fixed keys; steps find them with `at(...)`.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * People, companies and figures are fictional examples. CSS: intermediate.css + core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };
  var big = function (n) { return n.toLocaleString('en-US'); };
  var range = function (p, n) { var o = []; for (var i = 0; i < n; i++) o.push(p + i); return o.join(' '); };

  var S = [];

  /* ======================= 4. Problem Patterns ======================= */
  var L4 = notes([
    ['h', '# 問題のパターン'],
    ['why', 'ほとんどの問題は、姿を変えた既知のパターン'],
    ['', ''],
    ['h2', '# 手がかり → パターン'],
    ['c0', '- 「前に出た?」「数える」→ ハッシュマップかセット'],
    ['c1', '- 「最少の手数」、グリッド、ネットワーク → BFS'],
    ['c2', '- ソート済みの入力、組 → 2 つのポインタ'],
    ['c3', '- 「上位 k 件」「小さい順に k 件」→ ヒープ'],
    ['c4', '- 最長 / 最短の連続 → スライディングウィンドウ'],
    ['', ''],
    ['h3', '# まずサイズを確認'],
    ['z0', '- n がどれだけ大きくなるか聞く'],
    ['z1', '- 目安: 1 秒に約 10^8 回の単純な処理'],
    ['z2', '- n = 100,000: O(n²) は遅すぎ、O(n log n) なら大丈夫'],
    ['', ''],
    ['h4', '# 声に出して言う'],
    ['s0', '- パターンの名前と、合う理由を言う'],
    ['s1', '- 次に時間とメモリのコストを言う']
  ], 'problem-patterns');
  var PRICE = 5000, TOPK = 10;
  var BK = [
    ['ハッシュマップ / セット', '前に出た? 数える? 速い検索', 'green'],
    ['2 つのポインタ', 'ソート済み、組、両端から', 'blue'],
    ['スライディングウィンドウ', '最長または最短の連続', 'purple'],
    ['ヒープ', '上位 k、下位 k、次に来るもの', 'amber'],
    ['グラフ上の BFS', '最少の手数、階層、グリッド', 'red']
  ];
  /* clue text, bucket index */
  var CL = [
    ['同じ注文 ID が 2 回出ていますか?', 0],
    ['2 駅間の乗り換えを最少にする', 4],
    [f('ソート済みの価格: 合計 ¥{p} になる 2 つを探す', { p: big(PRICE) }), 1],
    [f('何百万人の中で最も活発な {k} 人', { k: TOPK }), 3],
    ['予算内に収まった最長の連続日数', 2]
  ];
  var N = 100000, OPS = 1e8;
  var COST = [['O(n)', N], ['O(n log n)', Math.round(N * Math.log2(N))], ['O(n²)', N * N]];
  var SECS = COST.map(function (c) { return c[1] / OPS; });
  if (COST[1][1] !== 1660964 || SECS[2] !== 100 || SECS[0] !== 0.001 || CL.map(function (c) { return c[1]; }).sort().join() !== '0,1,2,3,4') throw new Error('problem-patterns: data drifted');
  var secTxt = ['0.001 s', '≈ 0.02 s', f('≈ {s} s', { s: SECS[2] })];
  if (Math.abs(SECS[1] - 0.02) > 0.005) throw new Error('problem-patterns: n log n time');
  var ROW = 64, Y0 = 18;
  var l4Html = function () {
    var h = '', w = '';
    BK.forEach(function (b, i) {
      h += I('ipp-l4-b' + i, 380, Y0 + i * ROW, '<div class="hd">' + b[0] + '</div><div class="ipp-sm">' + b[1] + '</div>', { w: 400, cls: 'card gray ipp-bk hidden' });
    });
    CL.forEach(function (c, i) {
      h += I('ipp-l4-c' + i, 20, Y0 + i * ROW + 8, '<div class="ipp-clue">' + c[0] + '</div>', { w: 310, cls: 'card gray hidden' });
      w += wire('ipp-l4-w' + i, 'M334 ' + (Y0 + i * ROW + 30) + ' C 356 ' + (Y0 + i * ROW + 30) + ' 356 ' + (Y0 + c[1] * ROW + 30) + ' 378 ' + (Y0 + c[1] * ROW + 30));
    });
    var bars = COST.map(function (c, i) {
      return '<div class="ipp-bar" style="--lw:96px"><span>' + c[0] + '</span><div class="ipp-trk"><i class="ipp-fill ' + ['green', 'blue', 'red'][i] + '" id="ipp-l4-f' + i + '"></i></div><b>' + secTxt[i] + '</b></div>' +
        '<div class="ipp-sm" style="margin:2px 0 0 104px">' + f('{n} 回の処理', { n: big(c[1]) }) + '</div>';
    }).join('');
    h += I('ipp-l4-size', 20, Y0, '<div class="hd">' + f('n = {n} 個', { n: big(N) }) + '</div>' + bars +
      '<div class="ipp-sm" style="margin-top:10px">' + f('バーの長さ: 対数目盛 · 時間は 1 秒に約 10^{e} 回で計算', { e: Math.log10(OPS) }) + '</div>', { w: 340, cls: 'card gray hidden' });
    h += I('ipp-l4-say', 20, 236, '「価格はソート済みなので 2 つのポインタ: 時間 O(n)、メモリ O(1) です。」', { w: 340, cls: 'card green ipp-t hidden' });
    return svg(w) + h + moral('ipp-l4-moral', '手がかりを読み、パターンを名づけ、サイズを確かめる');
  };
  var l4Clue = function (a, k) {
    for (var i = 0; i < CL.length; i++) {
      var b = 'ipp-l4-b' + CL[i][1];
      if (i <= k) { a.show('ipp-l4-c' + i); a.draw('ipp-l4-w' + i); tone(a, b, BK[CL[i][1]][2]); tone(a, 'ipp-l4-c' + i, i === k ? BK[CL[i][1]][2] : 'gray'); }
      if (i === k) { a.add(b, 'ipp-now'); a.flash(b); } else a.rm(b, 'ipp-now');
    }
  };
  var clueStep = function (k, keys, say) {
    return { line: L4.at.apply(null, keys), say: say, run: function (a) { l4Clue(a, k); }, wait: 3200 };
  };
  S.push({
    level: 'mid', id: 'problem-patterns', title: '問題のパターンを見抜く', pillar: 'コーディング', file: 'problem-patterns.md',
    tag: 'コーディングの問題の多くには<b>既知のパターン</b>が隠れています。手がかりの言葉を覚え、入力サイズを確かめましょう。',
    code: L4.code,
    html: l4Html(),
    steps: [
      { line: L4.at('h', 'why', 'h2'), say: '面接の問題のほとんどは、<b>姿を変えた既知のパターン</b>です。5 つのパターンで多くをカバーできます。', run: function (a) {
        a.show(range('ipp-l4-b', 5));
      }, wait: 3200 },
      clueStep(0, ['c0'], '「2 回出た?」は<b>前に出たか</b>の質問です。ハッシュセットを持ち、各 ID を 1 回ずつ調べます。'),
      clueStep(1, ['c1'], '「乗り換え最少」は<b>最少の手数</b>です。駅がノード、路線がエッジなので BFS を使います。'),
      clueStep(2, ['c2'], '<b>ソート済み</b>の入力と組: 両端にポインタを 1 つずつ置き、互いに近づけていきます。'),
      clueStep(3, ['c3'], f('何百万の中の「上位 {k}」: 全部をソートせず、サイズ {k} の小さな<b>ヒープ</b>を持ちます。', { k: TOPK })),
      clueStep(4, ['c4'], '「最長の連続」は<b>スライディングウィンドウ</b>です。右端を伸ばし、条件が崩れたら左端を縮めます。'),
      { line: L4.at('h3', 'z0', 'z1', 'z2'), say: f('次にサイズを確かめます。n = {n} なら O(n²) は {s} 回の処理で、約 <b>{t} 秒</b>かかります。O(n log n) なら大丈夫です。', { n: big(N), s: big(COST[2][1]), t: SECS[2] }), run: function (a) {
        a.hide(range('ipp-l4-c', 5)); a.rm(range('ipp-l4-w', 5), 'drawn'); a.rm(range('ipp-l4-b', 5), 'ipp-now');
        a.show('ipp-l4-size');
        COST.forEach(function (c, i) { a.css('ipp-l4-f' + i, 'width', (Math.log10(c[1]) / 10 * 100) + '%'); });
      }, wait: 4200 },
      { line: L4.at('h4', 's0', 's1'), say: '声に出して言います。パターン、合う<b>理由</b>、時間とメモリのコストです。', run: function (a) {
        a.show('ipp-l4-say'); tone(a, 'ipp-l4-b1', 'blue'); a.add('ipp-l4-b1', 'ipp-now');
      }, wait: 3400 },
      { say: '手がかりを読み、<b>パターンを名づけ</b>、サイズを確かめる。', run: function (a) {
        a.show('ipp-l4-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 5. System Design in 45 Minutes ======================= */
  var L5 = notes([
    ['h', '# 45 分でシステム設計'],
    ['why', '正解は 1 つではない: 見られるのは決め方'],
    ['', ''],
    ['h2', '# 進め方の型'],
    ['p0', '- 要件 (5 分): 機能、規模、制約'],
    ['p1', '- 見積もり (5 分): 秒間リクエスト数、ストレージ'],
    ['p2', '- API (5 分): 主な呼び出し'],
    ['p3', '- 全体設計 (15 分): 箱と矢印'],
    ['p4', '- 深掘り (10 分): 難しい部分を 1 つ詳しく'],
    ['p5', '- まとめ (5 分): ボトルネックと次の一手'],
    ['', ''],
    ['h3', '# 例: 短縮 URL サービス TinyHop'],
    ['e0', '- 月 100M 件の新規リンク、書き込み 1 回に読み取り 100 回'],
    ['e1', '- 62 種類の記号から作る 7 文字のコード'],
    ['', ''],
    ['h4', '# 習慣'],
    ['b0', '- 数字は書き出して丸める'],
    ['b1', '- トレードオフを 1 つずつ声に出す']
  ], 'system-design-frame');
  var PH = [['要件', 5, 'purple'], ['数字', 5, 'blue'], ['API', 5, 'gray'], ['全体設計', 15, 'green'], ['深掘り', 10, 'amber'], ['まとめ', 5, 'red']];
  var MIN_PX = 15, TOTAL = PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var LINKS = 100e6, RW = 100, SEC_MONTH = 30 * 24 * 3600, BYTES = 500, YEARS = 5, CODE_LEN = 7;
  var WPS = Math.round(LINKS / SEC_MONTH), RPS = Math.round(LINKS * RW / SEC_MONTH);
  var STORE_TB = BYTES * LINKS * 12 * YEARS / 1e12, CODES = Math.pow(62, CODE_LEN), NEED = LINKS * 12 * YEARS;
  if (TOTAL !== 45 || SEC_MONTH !== 2592000 || WPS !== 39 || RPS !== 3858 || STORE_TB !== 3 || CODES !== 3521614606208 || NEED !== 6e9 || CODES < NEED * 100) throw new Error('system-design-frame: data drifted');
  var P5 = [
    '<div class="hd">要件</div>' + li('ipp-l5-r0', '必須: URL を短縮し、すばやくリダイレクト') + li('ipp-l5-r1', '規模: 書き込みよりはるかに多い読み取り') + li('ipp-l5-r2', '制約: 低遅延、常に稼働') + li('ipp-l5-r3', '対象外: ユーザーアカウント'),
    '<div class="hd">ざっくり見積もり</div>' +
      li('ipp-l5-n0', f('{l}M リンク ÷ 1 か月 {s} 秒', { l: LINKS / 1e6, s: big(SEC_MONTH) })) +
      li('ipp-l5-n1', f('≈ <b>{w} writes/s</b>', { w: WPS })) +
      li('ipp-l5-n2', f('× 書き込み 1 回あたり読み取り {r} 回 ≈ <b>{p} reads/s</b>', { r: RW, p: big(RPS) })) +
      li('ipp-l5-n3', f('{b} B × {l}M × 12 × {y} 年 ≈ <b>{t} TB</b>', { b: BYTES, l: LINKS / 1e6, y: YEARS, t: STORE_TB })),
    '<div class="hd">API</div><div class="ipp-code"><span>POST /links  {url}  →  {code}</span><span>GET  /{code}  →  302 で url へ</span></div>' +
      '<div class="ipp-sm" style="margin-top:8px">302 (一時的) なら毎回のクリックがこちらを通るので数えられます。301 はブラウザにキャッシュさせます。</div>',
    '<div class="hd">全体設計</div>' + li('ipp-l5-h0', 'ロードバランサーの後ろにステートレスなアプリサーバー') + li('ipp-l5-h1', 'キーバリューストア: コード → URL') + li('ipp-l5-h2', '読み取りが中心なので前段にキャッシュ'),
    '<div class="hd">深掘り: 短いコード</div>' +
      li('ipp-l5-d0', f('62 種類の記号 (a–z, A–Z, 0–9) から {n} 文字', { n: CODE_LEN })) +
      li('ipp-l5-d1', f('62^{n} ≈ <b>{c} 兆</b>通りのコード', { n: CODE_LEN, c: (CODES / 1e12).toFixed(1) })) +
      li('ipp-l5-d2', f('{y} 年で必要なのは {k} 件: 余裕は十分', { y: YEARS, k: big(NEED) })),
    '<div class="hd">まとめ</div>' + li('ipp-l5-u0', 'ボトルネック: 読み取りの量 → キャッシュ') + li('ipp-l5-u1', 'リスク: リージョンが 1 つ → 後で 2 つ目を追加') + li('ipp-l5-u2', '次の一手: キュー経由のクリック分析')
  ];
  var l5Panel = function (a, k) { P5.forEach(function (p, i) { if (i === k) a.rm('ipp-l5-p' + i, 'ipp-off'); else a.add('ipp-l5-p' + i, 'ipp-off'); }); a.flash('ipp-l5-left'); };
  S.push({
    level: 'mid', id: 'system-design-frame', title: '45 分でシステム設計', pillar: 'システム設計', file: 'system-design-frame.md',
    tag: '「X を設計してください」という自由な質問への決まった型。<b>要件、数字、API、設計、深掘り、まとめ</b>です。',
    code: L5.code,
    html:
      I('ipp-l5-tl', 20, 14, '<div class="hd">' + f('{m} 分のシステム設計面接 · TinyHop (架空)', { m: TOTAL }) + '</div><div class="ipp-stack">' +
        PH.map(function (p, i) { return '<i class="ipp-seg ' + p[2] + ' hidden" id="ipp-l5-s' + i + '" style="width:' + (p[1] * MIN_PX) + 'px">' + p[0] + '</i>'; }).join('') +
        '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l5-left', 20, 112, P5.map(function (p, i) { return '<div class="ipp-off" id="ipp-l5-p' + i + '">' + p + '</div>'; }).join(''), { w: 370, cls: 'card blue hidden' }) +
      svg(wire('ipp-l5-w0', 'M532 150 L596 150') + wire('ipp-l5-w1', 'M675 178 L675 222') + wire('ipp-l5-w2', 'M752 158 C 792 160 792 330 752 332')) +
      I('ipp-l5-cl', 416, 124, '<div class="hd">ブラウザ</div><div class="ipp-sm">リンクをクリック</div>', { w: 114, cls: 'card gray ipp-node hidden' }) +
      I('ipp-l5-app', 598, 124, '<div class="hd">アプリサーバー</div><div class="ipp-sm">ロードバランサーの後ろ</div>', { w: 154, cls: 'card green ipp-node hidden' }) +
      I('ipp-l5-ca', 598, 224, '<div class="hd">キャッシュ</div><div class="ipp-sm">よく使うコードをメモリに</div>', { w: 154, cls: 'card amber ipp-node hidden' }) +
      I('ipp-l5-db', 598, 306, '<div class="hd">キーバリュー DB</div><div class="ipp-sm">コード → URL</div>', { w: 154, cls: 'card blue ipp-node hidden' }) +
      moral('ipp-l5-moral', 'まず要件と数字、箱はその後'),
    steps: [
      { line: L5.at('h', 'why', 'h2'), say: f('「短縮 URL サービスを設計してください。」正解は 1 つではありません。{m} 分間で見られるのは<b>決め方</b>です。', { m: TOTAL }), run: function (a) {
        a.show('ipp-l5-tl');
      }, wait: 3200 },
      { line: L5.at('p0'), say: 'まず<b>要件</b>です。何をすべきか、どれくらいの規模か、何が対象外か。推測せずに質問します。', run: function (a) {
        a.show('ipp-l5-s0 ipp-l5-left'); l5Panel(a, 0);
      }, wait: 3600 },
      { line: L5.at('p1', 'e0', 'b0'), say: f('<b>見積もり</b>: 月 {l}M リンクは、<b>秒間わずか約 {w} 回の書き込み</b>です。', { l: LINKS / 1e6, w: WPS }), run: function (a) {
        a.show('ipp-l5-s1'); l5Panel(a, 1); a.hide('ipp-l5-n2 ipp-l5-n3');
      }, wait: 3600 },
      { line: L5.at('e0'), say: f('書き込み 1 回に読み取り {r} 回なので<b>秒間約 {p} 回の読み取り</b>、{y} 年で {t} TB です。設計を決めるのは読み取りです。', { r: RW, p: big(RPS), t: STORE_TB, y: YEARS }), run: function (a) {
        a.show('ipp-l5-n2 ipp-l5-n3'); a.flash('ipp-l5-n2');
      }, wait: 3800 },
      { line: L5.at('p2'), say: '<b>API</b> は 2 つ。短いコードを作る呼び出しと、そこからリダイレクトする呼び出しです。', run: function (a) {
        a.show('ipp-l5-s2'); l5Panel(a, 2);
      }, wait: 3400 },
      { line: L5.at('p3'), say: '<b>全体設計</b>: ブラウザ → アプリサーバー → キーバリューストア。読み取りが中心なので、前段にキャッシュを置きます。', run: function (a) {
        a.show('ipp-l5-s3 ipp-l5-cl ipp-l5-app ipp-l5-ca ipp-l5-db'); l5Panel(a, 3);
        a.draw('ipp-l5-w0 ipp-l5-w1 ipp-l5-w2');
        a.later(500, function () { a.send('ipp-l5-cl', 'ipp-l5-app', 'GET'); });
        a.later(1300, function () { a.send('ipp-l5-app', 'ipp-l5-ca', 'ヒット?'); });
      }, wait: 4000 },
      { line: L5.at('p4', 'e1'), say: f('難しい部分を 1 つ<b>深掘り</b>します。62 種類の記号から {n} 文字で、約 {c} 兆通りのコードになります。', { n: CODE_LEN, c: (CODES / 1e12).toFixed(1) }), run: function (a) {
        a.show('ipp-l5-s4'); l5Panel(a, 4);
      }, wait: 3800 },
      { line: L5.at('p5', 'b1'), say: '<b>まとめ</b>: ボトルネック、リスク、次に作るものを挙げ、トレードオフを声に出します。', run: function (a) {
        a.show('ipp-l5-s5'); l5Panel(a, 5); a.flash('ipp-l5-ca');
      }, wait: 3600 },
      { say: 'まず要件と数字、<b>箱はその後</b>。', run: function (a) {
        a.show('ipp-l5-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 6. Building a Story Bank ======================= */
  var L6 = notes([
    ['h', '# ストーリーバンクを作る'],
    ['why', '質問は多くてもテーマは少ない: 話は一度準備する'],
    ['', ''],
    ['h2', '# よくあるテーマ'],
    ['t0', '- 対立、失敗、リーダーシップ、曖昧な目標、成果'],
    ['', ''],
    ['h3', '# 話をテーマに割り当てる'],
    ['m0', '- 最近の仕事から本当の話を 5–6 個'],
    ['m1', '- 1 つの話で複数のテーマをカバーできる'],
    ['m2', '- 1 テーマに少なくとも 2 つの話を目指す'],
    ['', ''],
    ['h4', '# どの話もすぐ話せるように'],
    ['k0', '- 数字の入った 1 行の見出し'],
    ['k1', '- 声に出して練習: 1 つ約 2 分']
  ], 'story-bank');
  var TH = ['対立', '失敗', 'リード', '曖昧', '成果'];
  var ST6 = ['決済の障害', '締め切りに異議を唱えた', '移行が遅れた', '新人を指導した', 'DB の選定で意見が対立', 'あいまいなレポート依頼'];
  var M = [[0, 1, 0, 1, 1], [1, 0, 1, 0, 0], [0, 1, 0, 0, 1], [0, 0, 1, 0, 1], [1, 0, 0, 0, 1], [0, 0, 1, 1, 0]];
  var colSum = function (rows) { return TH.map(function (t, c) { return rows.reduce(function (s, r) { return s + r[c]; }, 0); }); };
  var SUM5 = colSum(M.slice(0, 5)), SUM6 = colSum(M), GOAL = 2;
  var GAP = SUM5.indexOf(Math.min.apply(null, SUM5));
  if (SUM5.join() !== '2,2,2,1,4' || SUM6.join() !== '2,2,3,2,4' || GAP !== 3 || Math.min.apply(null, SUM6) < GOAL) throw new Error('story-bank: data drifted');
  var HEAD = { min: 6, err: 0.5 };
  var l6Html = function () {
    var g = '<div></div>' + TH.map(function (t, c) { return '<div class="ipp-gh hidden" id="ipp-l6-h' + c + '">' + t + '</div>'; }).join('');
    ST6.forEach(function (s, r) {
      g += '<div class="ipp-gs hidden" id="ipp-l6-s' + r + '">' + s + '</div>';
      TH.forEach(function (t, c) { g += '<div class="ipp-gc hidden" id="ipp-l6-c' + r + c + '"></div>'; });
    });
    g += '<div class="ipp-gs hidden" id="ipp-l6-sn"><b>テーマごとの話の数</b></div>' + TH.map(function (t, c) { return '<div class="ipp-gn gray hidden" id="ipp-l6-n' + c + '"></div>'; }).join('');
    return I('ipp-l6-grid', 20, 18, '<div class="hd">Ren のストーリーバンク</div><div class="ipp-grid">' + g + '</div>', { w: 560, cls: 'card gray hidden' }) +
      I('ipp-l6-head', 600, 18, '<div class="hd">見出し</div><div class="ipp-t">' + f('「決済障害: {m} 分でロールバック、エラーは {e}% 未満に。」', { m: HEAD.min, e: HEAD.err }) + '</div>' +
        '<div class="ipp-sm" style="margin-top:6px">最初に言える 1 行。そのあと STAR で話します。</div>', { w: 180, cls: 'card blue hidden' }) +
      I('ipp-l6-gapt', 20, 302, f('不足:「{t}」は {n} つだけ', { t: TH[GAP], n: SUM5[GAP] }), { cls: 'ipp-tag red hidden' }) +
      I('ipp-l6-ok', 20, 302, f('どのテーマにも {g} つ以上の話 ✓', { g: GOAL }), { cls: 'ipp-tag green hidden' }) +
      I('ipp-l6-prac', 20, 342, '<div class="ipp-chips"><span class="chip purple">各 2 分で話す</span><span class="chip purple">一度録音して聞く</span><span class="chip purple">面接前に読み返す</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l6-moral', '強い話をいくつか準備し、テーマに割り当てる');
  };
  var tickRow = function (a, r) {
    a.show('ipp-l6-s' + r);
    TH.forEach(function (t, c) { var id = 'ipp-l6-c' + r + c; a.show(id); if (M[r][c]) { a.add(id, 'ipp-on'); a.text(id, '✓'); } });
  };
  var counts = function (a, sums) {
    a.show('ipp-l6-sn');
    sums.forEach(function (n, c) { var id = 'ipp-l6-n' + c; a.show(id); a.text(id, String(n)); tone(a, id, n >= GOAL ? 'green' : 'red'); });
  };
  var gapCol = function (a, on) { ST6.forEach(function (s, r) { var id = 'ipp-l6-c' + r + GAP; if (on && !M[r][GAP]) a.add(id, 'ipp-gap'); else a.rm(id, 'ipp-gap'); }); };
  S.push({
    level: 'mid', id: 'story-bank', title: 'ストーリーバンクを作る', pillar: '行動面接', file: 'story-bank.md',
    tag: '行動面接の質問は少数のテーマを繰り返します。<b>5–6 個の話</b>をテーマに割り当て、足りない所を埋めましょう。',
    code: L6.code,
    html: l6Html(),
    steps: [
      { line: L6.at('h', 'why', 'h2', 't0'), say: '行動面接の質問の形はさまざまでも、繰り返すのは<b>少数のテーマ</b>です。対立、失敗、リーダーシップ、曖昧な目標、成果です。', run: function (a) {
        a.show('ipp-l6-grid ' + range('ipp-l6-h', 5));
      }, wait: 3600 },
      { line: L6.at('h3', 'm0'), say: f('Ren は最近の仕事から<b>本当の話を {n} 個</b>挙げます。本当の話なら深掘りの質問にも耐えられます。', { n: M.length - 1 }), run: function (a) {
        a.show(range('ipp-l6-s', 5));
      }, wait: 3200 },
      { line: L6.at('m1'), say: '決済の障害の話は<b>3 つのテーマ</b>をカバーします。失敗、曖昧な状況、そして実際の成果です。', run: function (a) {
        tickRow(a, 0);
      }, wait: 3400 },
      { line: L6.at('m1'), say: 'Ren は他の話も同じように割り当てます。1 つの話で複数の質問に答えられます。', run: function (a) {
        [1, 2, 3, 4].forEach(function (r, k) { a.later(300 * k, function () { tickRow(a, r); }); });
      }, wait: 3400 },
      { line: L6.at('m2'), say: f('列ごとに数えます。目標は<b>1 テーマに {g} つ以上の話</b>。そうすれば同じ話の繰り返しを避けられます。', { g: GOAL }), run: function (a) {
        counts(a, SUM5);
      }, wait: 3400 },
      { line: L6.at('m2'), say: f('「{t}」は {n} つしかありません。面接の前に埋めるべき<b>不足</b>です。', { t: TH[GAP], n: SUM5[GAP] }), run: function (a) {
        gapCol(a, true); a.show('ipp-l6-gapt');
      }, wait: 3400 },
      { line: L6.at('m0', 'm2'), say: 'Ren は、目標をはっきりさせる必要があったあいまいな依頼を思い出します。新しい話で不足が埋まり、すべてのテーマがそろいました。', run: function (a) {
        gapCol(a, false); a.hide('ipp-l6-gapt'); tickRow(a, 5); counts(a, SUM6); a.show('ipp-l6-ok');
      }, wait: 3800 },
      { line: L6.at('h4', 'k0'), say: 'どの話にも数字の入った<b>1 行の見出し</b>をつけます。まずそれを言い、それから話します。', run: function (a) {
        a.show('ipp-l6-head'); a.add('ipp-l6-s0', 'ipp-hit');
      }, wait: 3400 },
      { line: L6.at('k1'), say: 'どの話も約 2 分で<b>声に出して</b>練習し、面接の前にバンクを読み返します。', run: function (a) {
        a.show('ipp-l6-prac');
      }, wait: 3200 },
      { say: '強い話をいくつか準備し、<b>テーマに割り当てる</b>。', run: function (a) {
        a.show('ipp-l6-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'problem-patterns': {
      facts: [
        ['ハッシュマップ / セット', '挿入と検索が平均 O(1)。「前に出た」「数える」「グループ化」の定番'],
        ['2 つのポインタ', 'ソート済みデータを 2 つの位置で進む。O(n²) の代わりに O(n) になることが多い'],
        ['スライディングウィンドウ', '配列や文字列の上を動く範囲。伸びたり縮んだりする'],
        ['ヒープ', '最小 (または最大) の要素をすぐ取り出せる。上位 k 件は O(n log k)'],
        ['BFS', '階層ごとに探索するので、重みのないグラフで最少の手数が見つかる'],
        ['サイズの目安', '1 秒に約 10^8 回の単純な処理。おおまかな見積もりにだけ使う']
      ],
      pitfalls: [
        '1 つの単語に飛びつき、条件に合わないパターンを当てはめる。',
        '入力がどれだけ大きくなるかを聞き忘れる。',
        'パターンにつながる手がかりではなく、解答を丸暗記する。'
      ],
      uses: [
        'パターン記録をつける: 解いた問題ごとに、パターンを示した手がかりを書く。',
        'ハッシュマップ、ヒープ、BFS は実際のコードにも出てくる: キャッシュ、スケジューラー、依存関係グラフ。'
      ],
      interview: [
        { q: 'なぜここでヒープを選んだのですか?', a: '必要なのは上位 k 件だけなので、サイズ k のヒープなら全体をソートせず、時間 O(n log k)、メモリ O(k) で済みます。' },
        { q: 'もっと少ないメモリでできますか?', a: '入力がソート済みなら、ハッシュマップの代わりに 2 つのポインタで追加メモリ O(1) にできます。' }
      ]
    },
    'system-design-frame': {
      facts: [
        ['機能要件', 'システムが何をするか: 短縮、リダイレクト'],
        ['非機能要件', 'どれだけうまく: 遅延、可用性、規模、コスト'],
        ['ざっくり見積もり', '切りのよい数字でのおおまかな計算: 秒間リクエスト数、ストレージ、帯域'],
        ['読み書きの比率', 'どこに力を入れるかがわかる: 読み取りにはキャッシュ、書き込みにはキュー'],
        ['Base62', 'a–z, A–Z, 0–9 の 62 記号。7 文字で 62^7 ≈ 3.5 兆通り']
      ],
      pitfalls: [
        '規模や要件を聞く前に箱を描く。',
        '何の問題を解くかを言わずにツール名を挙げる (「Kafka を使う」)。',
        '全部を深掘りして、まとめの前に時間切れになる。'
      ],
      uses: [
        '同じ型は職場の設計レビューでも使える: 要件、数字、API、設計、リスク。',
        '見積もりをホワイトボードに書き、後の判断がそこを指せるようにする。'
      ],
      interview: [
        { q: 'なぜキーバリューストアなのですか?', a: '読み取りはすべてコードでの検索で、結合がなく、キーバリューストアは横に広げやすいからです。' },
        { q: 'リダイレクトは 301 と 302 のどちらですか?', a: '302 なら毎回のクリックがこちらを通り、分析に必要なデータが取れます。301 はブラウザにキャッシュさせ、負荷を減らします。' }
      ]
    },
    'story-bank': {
      facts: [
        ['ストーリーバンク', '自分の本当の仕事の話の短いリスト。それぞれが示すテーマに割り当てる'],
        ['テーマ / コンピテンシー', '質問が探している資質。例: 主体性、対立への対応、学ぶ力'],
        ['見出し', '結果と数字を入れた 1 文。詳細の前に言う'],
        ['価値観に基づく質問', '価値観を公開し、それに沿って質問を作る会社もある']
      ],
      pitfalls: [
        '1 テーマに話が 1 つだけで、似た質問が 2 つ来ると繰り返してしまう。',
        '最近の話があるのに、何年も前の話を使う。',
        '台本を一字一句覚える: 体験ではなく朗読に聞こえる。'
      ],
      uses: [
        '会社ごとに公開されている価値観を読み、自分の話にタグをつける。',
        'バンクをメモにまとめ、プロジェクトが終わるたびに話を足す。'
      ],
      interview: [
        { q: '目標がはっきりしなかった経験を教えてください。', a: 'あいまいなレポート依頼: 誰がどの判断に使うのかを聞き、1 ページの案を書き、1 日でフィードバックをもらいました。' },
        { q: '別の例を挙げてもらえますか?', a: 'テーマごとに 2 つ目の話を用意しておき、「別の例は…」と言って見出しを伝えます。' }
      ]
    }
  });
})();
