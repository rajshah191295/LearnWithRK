/* Search & Ranking track: Real-world lessons (level 'pro'): online tests, an incident, and learning from clicks.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one draw(a, k) that paints the full end state of step k, so jumping lands on the same picture.
 * Every class and id starts with tsrk- (shared CSS in core.css, lesson bits in realworld.css).
 * Uses the helpers in window.TSRK from core.js. Companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSRK;
  var S = [];

  /* ======================= 1. A/B testing a ranking change ======================= */
  var AB_N = 40000, AB_CA = 12400, AB_CB = 12800;
  var AB_PA = AB_CA / AB_N, AB_PB = AB_CB / AB_N;
  var AB_POOL = (AB_CA + AB_CB) / (2 * AB_N);
  var AB_SE = Math.sqrt(AB_POOL * (1 - AB_POOL) * (2 / AB_N));
  var AB_Z = (AB_PB - AB_PA) / AB_SE;
  var AB_ROWS = [
    ['検索数', '40,000', '40,000'],
    ['クリック率', K.pct(AB_PA), K.pct(AB_PB)],
    ['検索あたりのカート追加', '6.0%', '6.3%'],
    ['ゼロ件率', '2.1%', '2.1%'],
    ['p95 レイテンシ (予算 200 ms)', '140 ms', '185 ms']
  ];
  K.check(AB_PA === 0.31 && AB_PB === 0.32 && AB_POOL === 0.315 && K.f(AB_SE, 5) === '0.00328' && K.f(AB_Z, 2) === '3.04', 'ab-test-search');

  var A = K.builder('tsrk-ab-');
  var abKv = function (side) {
    return AB_ROWS.map(function (r, i) { return '<div class="tsrk-kv" id="' + A.id(side + 'k' + i) + '"><i>' + r[0] + '</i><b id="' + A.id(side + 'v' + i) + '"></b></div>'; }).join('');
  };
  var AB_SHOW = [0, 0, 1, 2, 2, 5, 5, 5, 5]; /* how many metric rows are filled at each step */
  var abNotes = [
    ['blue', 'オフライン: 評価済みクエリ 400 件で、ランカー B は nDCG@10 を 0.712 から 0.741 に上げます。'],
    ['gray', 'ユーザーはユーザー ID のハッシュで分けるので、各人は常に同じランカーを見ます。'],
    ['green', 'サンプル比率のチェック: 予定どおり各群 40,000 件の検索。偏った分割なら、それは結果ではなくバグです。'],
    ['blue', 'まる 2 週間後: クリック率は A が 31.0%、B が 32.0%。+1.0 ポイントです。'],
    ['blue', 'プールした率 0.315 · 標準誤差 0.00328 · z = 0.010 ÷ 0.00328 = <b>3.04</b>'],
    ['green', '|z| = 3.04 は 1.96 を超えるので、5% 水準でこの差が雑音である可能性は非常に低いです。'],
    ['amber', 'ガードレール: ゼロ件は変わらず、カート追加は増加。ただし p95 レイテンシは 140 から 185 ms に上がり、予算 200 ms に近づきました。'],
    ['green', '判断: B をリリースし、数週間は小さなホールドバック群を残し、レイテンシを取り戻すチケットを切ります。'],
    ['green', '判断: B をリリースし、数週間は小さなホールドバック群を残し、レイテンシを取り戻すチケットを切ります。']
  ];
  var abDraw = function (a, k) {
    var keys = ['off', 'note'];
    if (k >= 1) keys = keys.concat(['la', 'lb']);
    if (k >= 4) keys.push('z');
    if (k === 8) keys.push('moral');
    A.paint(a, keys);
    var n = abNotes[k];
    A.say(a, 'note', n[0], n[1]);
    AB_ROWS.forEach(function (r, i) {
      var on = i < AB_SHOW[k] || (k === 2 && i === 0);
      a.text(A.id('av' + i), on ? r[1] : '');
      a.text(A.id('bv' + i), on ? r[2] : '');
      a.rm(A.ids(['ak' + i, 'bk' + i]), 'tsrk-ab-hl tsrk-ab-warn');
    });
    if (k === 2) a.add(A.ids(['ak0', 'bk0']), 'tsrk-ab-hl');
    if (k === 3 || k === 4 || k === 5) a.add(A.ids(['ak1', 'bk1']), 'tsrk-ab-hl');
    if (k === 6) a.add(A.ids(['bk4']), 'tsrk-ab-warn');
    a.text(A.id('zv'), k >= 5 ? 'z = 3.04 > 1.96 · 有意' : 'z = 3.04');
    K.tone(a, A.id('z'), k >= 5 ? 'green' : 'purple');
    K.tone(a, A.id('lb'), k >= 7 ? 'green' : 'blue');
  };
  var abR = K.steps(abDraw);

  S.push({
    level: 'pro', id: 'ab-test-search', title: 'ランキング変更の A/B テスト', pillar: '実験', file: 'ab_test.py',
    tag: 'オフラインでの勝利は約束であって結果ではありません。<b>A/B テスト</b>は実際のユーザーにとって良くなるかを示し、<b>有意性検定</b>は差が雑音より大きいかを示し、<b>ガードレール</b>は主指標が隠すものを捉えます。',
    code: [
      'import math',
      '# fictional shop, two weeks, users split 50/50 by hash(user_id)',
      'n_a = n_b = 40_000                 # searches per arm',
      'clicks_a, clicks_b = 12_400, 12_800',
      'p_a, p_b = clicks_a / n_a, clicks_b / n_b      # 0.310  0.320',
      '',
      'p = (clicks_a + clicks_b) / (n_a + n_b)       # pooled 0.315',
      'se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))',
      'z = (p_b - p_a) / se',
      'print(round(se, 5), round(z, 2))              # 0.00328 3.04',
      'significant = abs(z) > 1.96                   # 5% level, two-sided',
      '',
      'GUARDRAILS = {"zero_result_rate": ("<=", 0.021),',
      '              "latency_p95_ms":  ("<=", 200)}',
      'b_metrics = {"zero_result_rate": 0.021, "latency_p95_ms": 185}',
      'ok = all(b_metrics[m] <= lim for m, (_, lim) in GUARDRAILS.items())',
      'print("ship" if significant and ok else "hold")  # ship'
    ].join('\n'),
    html:
      A.item('off', 20, 10, '<b>オフライン</b>: ランカー B、評価済みクエリ 400 件で nDCG@10 0.712 → 0.741', { w: 760, cls: 'tsrk-card blue' }) +
      A.item('la', 20, 62, '<div class="hd">A: 現行のランカー (50%)</div>' + abKv('a'), { w: 370, cls: 'tsrk-card gray' }) +
      A.item('lb', 410, 62, '<div class="hd">B: 新しいランカー (50%)</div>' + abKv('b'), { w: 370, cls: 'tsrk-card blue' }) +
      A.item('z', 20, 236, 'z = (p<sub>B</sub> − p<sub>A</sub>) ÷ √(p(1 − p)(1/n<sub>A</sub> + 1/n<sub>B</sub>)) · <b id="' + A.id('zv') + '"></b>', { w: 760, cls: 'tsrk-formula' }) +
      A.note('note', 20, 300, 760) +
      A.moral('moral', 398, '選ぶのはオフライン、決めるのはオンライン、守るのはガードレール'),
    steps: [
      { line: [1], say: '架空のお店に新しいランカー B があります。オフラインでは評価セットで勝ちます。でも評価者は買い物客ではないので、実際のトラフィックで試します。', run: abR(0), wait: 3600 },
      { line: [1, 2], say: '個々の検索ではなく<b>ユーザー</b>を、ユーザー ID のハッシュで分けます。月曜日に B を見た人は火曜日にも B を見なければ、比較がぼやけます。', run: abR(1), wait: 3800 },
      { line: [2], say: 'まず分割そのものを確かめます: <b>サンプル比率</b>。設計どおり各群 40,000 件の検索です。50/50 の予定で 52/48 になったら、たいてい割り当てかログのバグです。', run: abR(2), wait: 4000 },
      { line: [3, 4], say: '各曜日を 2 回ずつ数えるため、まる 2 週間後: クリック率は A が <b>31.0%</b>、B が <b>32.0%</b>。', run: abR(3), wait: 3600 },
      { line: [6, 7, 8, 9], say: '+1 ポイントは本物でしょうか? <b>2 標本の比率の z 検定</b>: 率をプールし、標準誤差を計算し、差をそれで割ります。z = <b>3.04</b>。', run: abR(4), wait: 3800 },
      { line: [10], say: '|z| が 1.96 を超えるということは、ランカーが同等ならこれほど大きな差はまれだという意味です (両側、5% 水準)。指標とテスト期間は、途中で結果を覗いた後ではなく、始める前に決めましょう。', run: abR(5), wait: 4000 },
      { line: [12, 13, 14, 15], say: '<b>ガードレール</b>は悪化してはいけない指標です。ゼロ件は横ばい、カート追加は増加。ただし p95 レイテンシは 185 ms に上がり、予算 200 ms に近づきました。', run: abR(6), wait: 3800 },
      { line: [16], say: 'B をリリースし、効果が続くことを確かめるため A に小さな<b>ホールドバック</b>を残し、利益を食いつぶす前にレイテンシを直します。インターリービングのテストなら、より少ないユーザーでこうした好みを検出できます。', run: abR(7), wait: 3800 },
      { line: [16], say: 'オフライン指標は候補を素早く選びます。何をリリースするかを決めるのは、ガードレール付きのオンラインテストだけです。', run: abR(8), wait: 3200 }
    ]
  });

  /* ======================= 2. Incident: zero results after a deploy ======================= */
  var ZR_T = ['09:20', '09:30', '09:40', '09:50', '10:00', '10:10', '10:20', '10:30', '10:40', '10:50', '11:00', '11:10'];
  var ZR_V = [3.0, 3.2, 3.1, 3.1, 11.4, 11.9, 11.8, 11.6, 3.3, 3.1, 3.0, 3.1];
  var ZR_PER = 9000; /* searches per 10 minutes */
  var ZR_BASE = K.sum(ZR_V.slice(0, 4)) / 4;
  var ZR_BAD = ZR_V.slice(4, 8);
  var ZR_EXTRA = Math.round(K.sum(ZR_BAD.map(function (v) { return (v - ZR_BASE) / 100 * ZR_PER; })));
  K.check(K.f(ZR_BASE, 1) === '3.1' && ZR_EXTRA === 3087 && ZR_V.length === ZR_T.length, 'zero-results-incident');

  var Z = K.builder('tsrk-zr-');
  var zX = function (i) { return 52 + i * 36; }, zY = function (v) { return 214 - v * 14; };
  var zChart = '<svg width="470" height="250" viewBox="0 0 470 250">' +
    [0, 5, 10].map(function (v) { return '<line class="gl" x1="44" x2="460" y1="' + zY(v) + '" y2="' + zY(v) + '"/><text x="38" y="' + (zY(v) + 4) + '" text-anchor="end">' + v + '%</text>'; }).join('') +
    '<line class="gl tsrk-zr-th" x1="44" x2="460" y1="' + zY(6) + '" y2="' + zY(6) + '"/><text class="tsrk-zr-tht" x="460" y="' + (zY(6) - 5) + '" text-anchor="end">アラート 6%</text>' +
    '<path class="ax" d="M44 14 V214 H462"/>' +
    ZR_T.map(function (t, i) { return i % 2 ? '' : '<text x="' + zX(i) + '" y="232" text-anchor="middle">' + t + '</text>'; }).join('') +
    '<line id="' + Z.id('mk1') + '" class="tsrk-zr-mk" x1="' + (zX(4) - 4) + '" x2="' + (zX(4) - 4) + '" y1="14" y2="214"/>' +
    '<text id="' + Z.id('mk1t') + '" class="k c" x="' + (zX(4) - 8) + '" y="26" text-anchor="end">4.18 をデプロイ</text>' +
    '<line id="' + Z.id('mk2') + '" class="tsrk-zr-mk g" x1="' + (zX(8) - 4) + '" x2="' + (zX(8) - 4) + '" y1="14" y2="214"/>' +
    '<text id="' + Z.id('mk2t') + '" class="k b" x="' + zX(8) + '" y="26">ロールバック</text>' +
    ZR_V.map(function (v, i) {
      return (i ? '<line id="' + Z.id('s' + i) + '" class="ln b" x1="' + zX(i - 1) + '" y1="' + zY(ZR_V[i - 1]) + '" x2="' + zX(i) + '" y2="' + zY(v) + '"/>' : '') +
        '<circle id="' + Z.id('p' + i) + '" class="dt ' + (v > 6 ? 'c' : 'b') + '" r="4.5" cx="' + zX(i) + '" cy="' + zY(v) + '"/>';
    }).join('') +
    '</svg>';
  var ZR_UPTO = [3, 4, 6, 7, 7, 8, 11, 11, 11, 11]; /* last point shown at each step */
  var zTl = [['10:00', 'リリース 4.18 をデプロイ'], ['10:20', 'アラート: ゼロ件 > 6% · 当番を呼び出し'], ['10:31', '原因判明: クエリのアナライザー'], ['10:40', '4.17 にロールバック']];
  var ZR_TL = [0, 1, 2, 2, 3, 4, 4, 4, 4, 4];
  var zNotes = [
    ['gray', '通常時: 架空のお店ソラノマーケットでは、検索の約 3% が何も返しません。'],
    ['red', '10:00、リリース 4.18 が出ます。10 分後には検索の 11.4% が何も返しません。'],
    ['amber', 'アラートは 6% 超えが 2 区間続く必要があるので、10:20 に発報し、当番のエンジニアを呼び出します。'],
    ['blue', '失敗しているクエリには共通点があります: 半角カタカナと全角英字です。'],
    ['red', 'インデックス側: ｽﾆｰｶｰ → スニーカー。4.18 のクエリ側: ｽﾆｰｶｰ は入力のまま。もう出会えません。'],
    ['green', '10:40、4.17 にロールバック。率はすぐ 3.3% に戻ります。まず被害を止め、それから直します。'],
    ['blue', '影響: 4 区間 × 9,000 件の検索 × (11.7% − 3.1%) ≈ <b>3,087</b> 件の余分な空の結果ページ。'],
    ['purple', '対策: クエリのアナライザーに NFKC を戻し、インデックスとクエリのアナライザーが一致するかをテストし、CI にゴールデンクエリのチェックを加えます。'],
    ['purple', 'ポストモーテムは非難なしで行います。レビューの段階に、これを捕まえられるテストがなかったのです。今はあります。'],
    ['purple', 'ポストモーテムは非難なしで行います。レビューの段階に、これを捕まえられるテストがなかったのです。今はあります。']
  ];
  var zDraw = function (a, k) {
    var keys = ['ch', 'tl', 'note'];
    if (k === 3) keys.push('qs');
    if (k === 4) keys.push('an');
    if (k >= 7) keys.push('fix');
    if (k === 9) keys.push('moral');
    Z.paint(a, keys);
    var n = zNotes[k];
    Z.say(a, 'note', n[0], n[1]);
    var up = ZR_UPTO[k];
    ZR_V.forEach(function (v, i) {
      if (i <= up) a.rm(Z.id('p' + i), 'off'); else a.add(Z.id('p' + i), 'off');
      if (i) { if (i <= up) a.rm(Z.id('s' + i), 'off'); else a.add(Z.id('s' + i), 'off'); }
    });
    if (k >= 1) a.rm(Z.ids(['mk1', 'mk1t']), 'off'); else a.add(Z.ids(['mk1', 'mk1t']), 'off');
    if (k >= 5) a.rm(Z.ids(['mk2', 'mk2t']), 'off'); else a.add(Z.ids(['mk2', 'mk2t']), 'off');
    zTl.forEach(function (e, i) {
      var id = Z.id('t' + i);
      if (i < ZR_TL[k]) a.rm(id, 'tsrk-zr-off'); else a.add(id, 'tsrk-zr-off');
    });
    K.tone(a, Z.id('tl'), k >= 5 ? 'green' : k >= 1 ? 'red' : 'gray');
  };
  var zR = K.steps(zDraw);

  S.push({
    level: 'pro', id: 'zero-results-incident', title: 'インシデント: デプロイ後のゼロ件', pillar: '運用', file: 'postmortem.md', lang: 'notes',
    tag: '設定の変更が気付かないうちにテキストの正規化を壊し、検索の 9 回に 1 回が何も見つけられなくなります。<b>アラート</b>から<b>ロールバック</b>、そして再発を防ぐ<b>テスト</b>まで、インシデントを追いましょう。',
    code: [
      '# ポストモーテム: ゼロ件の急増、リリース 4.18 (架空)',
      '## 影響',
      '- 10:00-10:40: ゼロ件率 3.1% -> 11.7% (平均)',
      '- 余分な空の結果ページ ~3,087 件 (4 x 9,000 件の検索)',
      '## 検知',
      '- アラート: zero_result_rate > 6% が 2 区間 -> 10:20',
      '## 根本原因',
      '- 解析の設定を新しいインデックステンプレートに移した',
      '- クエリのアナライザーが NFKC 正規化を失った',
      '- インデックス: "ｽﾆｰｶｰ" -> "スニーカー"、クエリ: "ｽﾆｰｶｰ" のまま',
      '## 緩和',
      '- 10:40 に 4.17 へロールバック。10:50 までに率は 3.3% に戻った',
      '## 対応',
      '- クエリのアナライザーに NFKC を戻す (担当: 検索チーム)',
      '- CI: インデックス時とクエリ時の analyse(q) が一致すること',
      '- CI: ゴールデンクエリ (全角の形を含む) が結果を返すこと',
      '- ダッシュボード: クエリの文字種と端末ごとのゼロ件率',
      '## うまくいったこと / 学んだこと',
      '- アラートとロールバックは機能した。レビューにアナライザーのテストがなかった'
    ].join('\n'),
    html:
      Z.item('ch', 20, 20, '<div class="tsrk-lane-l">10 分ごとのゼロ件率</div>' + zChart, { w: 470, h: 270, cls: 'tsrk-chart' }) +
      Z.item('tl', 510, 20, '<div class="hd">タイムライン</div>' + zTl.map(function (e, i) {
        return '<div class="tsrk-kv tsrk-zr-ev" id="' + Z.id('t' + i) + '"><b>' + e[0] + '</b><i>' + e[1] + '</i></div>';
      }).join(''), { w: 270, cls: 'tsrk-card gray' }) +
      Z.item('qs', 510, 186, '<div class="tsrk-lane-l">ゼロ件の多いクエリ</div><span class="tsrk-w miss">ｽﾆｰｶｰ</span><span class="tsrk-w miss">Ｔシャツ</span><span class="tsrk-w miss">ﾘｭｯｸ</span>', { w: 270, cls: 'tsrk-card amber' }) +
      Z.item('an', 510, 186, '<div class="tsrk-lane-l">analyse("ｽﾆｰｶｰ")</div><div class="tsrk-kv"><i>インデックス時</i><b>スニーカー</b></div><div class="tsrk-kv"><i>クエリ時 (4.18)</i><b>ｽﾆｰｶｰ</b></div>', { w: 270, cls: 'tsrk-card red' }) +
      Z.item('fix', 510, 186, '<div class="hd">対応</div>NFKC を戻す · アナライザー一致テスト · CI でゴールデンクエリ', { w: 270, cls: 'tsrk-card purple' }) +
      Z.note('note', 20, 312, 760) +
      Z.moral('moral', 398, 'ゼロ件を監視し、素早く戻し、テストを加える'),
    steps: [
      { line: [0], say: '架空の日本のネットショップ、ソラノマーケット。普段の朝は検索の約 <b>3%</b> が結果なしです。タイプミスや、扱っていない商品です。', run: zR(0), wait: 3600 },
      { line: [7, 8], say: '10:00 にリリース 4.18 が出ます。解析の設定を新しいインデックステンプレートに移すものです。10 分後、検索の <b>11.4%</b> が何も見つけられません。', run: zR(1), wait: 3800 },
      { line: [4, 5], say: 'アラートは一時的な揺れで呼び出さないよう悪い区間が 2 回続くのを待ち、10:20 に発報します。当番のエンジニアがゼロ件のダッシュボードを開きます。', run: zR(2), wait: 3800 },
      { line: [9], say: '失敗の多いクエリには共通点が一つあります: <b>半角カタカナ</b>と<b>全角</b>英字。日本では多くのスマホや古い PC で入力されます。', run: zR(3), wait: 3800 },
      { line: [7, 8, 9], say: 'アナライザーを両方の経路で実行すると分かります。文書は NFKC で正規化されていたのに、新しい<b>クエリのアナライザー</b>はそれを飛ばしていました。ｽﾆｰｶｰ は スニーカー に出会えません。', run: zR(4), wait: 4000 },
      { line: [10, 11], say: '10:40、チームはその場で修正せず 4.17 に<b>ロールバック</b>します。次の計測で率は 3.3% に下がります。', run: zR(5), wait: 3600 },
      { line: [1, 2, 3], say: '影響はデータで見積もります: 9,000 件の検索の悪い区間が 4 つ、通常より 8.6 ポイント高く、空の結果ページは約 <b>3,087</b> 件。', run: zR(6), wait: 3800 },
      { line: [12, 13, 14, 15, 16], say: '再発を不可能にする対応: NFKC を戻す、同じテキストを両方のアナライザーに通す<b>一致テスト</b>、そして全角の形を含む<b>ゴールデンクエリ</b>を CI に。', run: zR(7), wait: 4000 },
      { line: [17, 18], say: '報告書は<b>非難なし</b>で書きます。誰が変更したかではなく、なぜプロセスがその変更を通したかを問います。', run: zR(8), wait: 3400 },
      { line: [5, 11], say: 'ゼロ件率は、どんな検索システムにとっても安価で早い健康のサインです。ダッシュボードに載せ、アラートを設定しましょう。', run: zR(9), wait: 3200 }
    ]
  });

  /* ======================= 3. Learning from clicks: position bias ======================= */
  var CB_ITEMS = ['Rain jacket, navy', 'Waterproof jacket, light', 'Hooded shell', 'Packable poncho'];
  var CB_IMP = 10000, CB_CL = [3000, 1800, 1200, 900], CB_PROP = [1.0, 0.6, 0.4, 0.3];
  var CB_CTR = CB_CL.map(function (c) { return c / CB_IMP; });
  var CB_DEB = CB_CTR.map(function (c, i) { return c / CB_PROP[i]; });
  var CB_GEM = { t: 'Storm jacket, olive', pos: 3, imp: 2000, cl: 300 };
  var CB_GEM_CTR = CB_GEM.cl / CB_GEM.imp, CB_GEM_DEB = CB_GEM_CTR / CB_PROP[CB_GEM.pos - 1];
  K.check(CB_DEB.every(function (d) { return K.f(d, 2) === '0.30'; }) && CB_GEM_CTR === 0.15 && K.f(CB_GEM_DEB, 3) === '0.375', 'click-bias');

  var C = K.builder('tsrk-cb-');
  var cbRows = K.range(5).map(function (i) { return 'r' + i; });
  var cbData = CB_ITEMS.map(function (t, i) { return { pos: i + 1, t: t, imp: CB_IMP, cl: CB_CL[i], ctr: CB_CTR[i], prop: CB_PROP[i], deb: CB_DEB[i] }; })
    .concat([{ pos: CB_GEM.pos, t: CB_GEM.t, imp: CB_GEM.imp, cl: CB_GEM.cl, ctr: CB_GEM_CTR, prop: CB_PROP[CB_GEM.pos - 1], deb: CB_GEM_DEB }]);
  var cbNotes = [
    ['gray', 'クエリ <b>rain jacket</b> の 1 週間分のログ: 各アイテムはいつもの順位にあります。'],
    ['red', '素朴な読み方: 1 位のアイテムは 4 位のアイテムの 3 倍以上良い。'],
    ['blue', '入れ替えテスト: トラフィックの一部で 1 位と k 位をランダムに入れ替えます。<b>同じ</b>アイテムでも下に置くとクリックが減ります。'],
    ['blue', '入れ替えテストで、各順位の結果がそもそも見られる確率が分かります: 1.0 · 0.6 · 0.4 · 0.3'],
    ['green', '補正後の CTR = CTR ÷ 傾向スコア = 4 件とも 0.30。魅力は同じで、差は<b>位置</b>によるものでした。'],
    ['green', '他のセッションで 3 位に表示された Storm jacket: CTR 15% ÷ 0.4 = <b>0.375</b>。今の 1 位より良い値です。'],
    ['purple', '学習では各クリックを 1 ÷ 傾向スコアで重み付けし (逆傾向スコア重み付け)、まれな深い位置のクリックが支配しないよう重みに上限を設けます。'],
    ['amber', '自分のクリックで学んだランカーは昔の勝者を推し続けます。少しランダムなトラフィックを残し、新しいアイテムも見てもらいましょう。'],
    ['amber', '自分のクリックで学んだランカーは昔の勝者を推し続けます。少しランダムなトラフィックを残し、新しいアイテムも見てもらいましょう。']
  ];
  var cbDraw = function (a, k) {
    var keys = ['q', 'hd', 'r0', 'r1', 'r2', 'r3', 'note'];
    if (k >= 5) keys.push('r4');
    if (k === 8) keys.push('moral');
    C.paint(a, keys);
    var n = cbNotes[k];
    C.say(a, 'note', n[0], n[1]);
    cbData.forEach(function (d, i) {
      a.text(C.id('r' + i + 'c'), k >= 1 ? K.f(d.ctr, 2) : '');
      a.text(C.id('r' + i + 'p'), k >= 3 ? K.f(d.prop, 1) : '');
      a.text(C.id('r' + i + 'd'), k >= 4 ? K.f(d.deb, i === 4 ? 3 : 2) : '');
      a.css(C.id('r' + i + 'b'), 'width', k >= 4 ? K.pct(d.deb / 0.4) : k >= 1 ? K.pct(d.ctr / 0.4) : '0%');
      var id = C.id('r' + i);
      a.rm(id, 'glow');
      K.tone(a, id, i === 4 ? 'green' : k === 1 ? (i === 0 ? 'green' : 'red') : k >= 4 ? 'blue' : 'gray');
      if (k === 5 && i === 4) a.add(id, 'glow');
      if (k === 2 && i === 3) a.add(id, 'glow');
    });
  };
  var cbR = K.steps(cbDraw);

  S.push({
    level: 'pro', id: 'click-bias', title: 'クリックから学ぶ: 位置バイアス', pillar: 'フィードバック', file: 'clicks.py',
    tag: 'クリックは安価なラベルですが、人は上にあるものをクリックします。各順位が<b>見られる</b>確率を推定して割り戻せば、クリックログは<b>品質</b>について本当のことを語り始めます。',
    code: [
      '# one week, query "rain jacket", 10,000 impressions per rank',
      'clicks = {1: 3000, 2: 1800, 3: 1200, 4: 900}',
      'ctr = {r: c / 10_000 for r, c in clicks.items()}   # .30 .18 .12 .09',
      '',
      '# examination propensity from a randomised swap test',
      'prop = {1: 1.0, 2: 0.6, 3: 0.4, 4: 0.3}',
      '',
      'debiased = {r: ctr[r] / prop[r] for r in ctr}',
      'print(debiased)    # all 0.30: the gap was position',
      '',
      'gem_ctr = 300 / 2_000              # Storm jacket, shown at rank 3',
      'print(gem_ctr / prop[3])           # 0.375 > 0.30',
      '',
      'def click_weight(rank, cap=10.0):  # inverse propensity weighting',
      '    return min(1 / prop[rank], cap)',
      '',
      '# keep ~1-5% of traffic lightly randomised to keep learning'
    ].join('\n'),
    html:
      C.item('q', 20, 6, 'クエリ: <b>rain jacket</b> · クリックログ、1 週間', { cls: 'label' }) +
      C.item('hd', 20, 32, K.cell(40, '順位') + K.cell(0, 'アイテム', 'g') + K.cell(72, '表示', 'r') + K.cell(60, 'クリック', 'r') + K.cell(78, '傾向スコア', 'r') + K.cell(96, '') + K.cell(52, 'CTR', 'r') + K.cell(64, '補正後', 'r'), { w: 760, h: 24, cls: 'tsrk-row tsrk-head' }) +
      cbData.map(function (d, i) {
        return C.item('r' + i, 20, 60 + 42 * i, K.cell(40, String(d.pos), 'b') + K.cell(0, d.t, 'g') + K.cell(72, d.imp.toLocaleString('en-US'), 'r m') + K.cell(60, d.cl.toLocaleString('en-US'), 'r m') +
          K.cell(78, '', 'r m', C.id('r' + i + 'p')) +
          '<span class="tsrk-bar tsrk-cb-bar"><i id="' + C.id('r' + i + 'b') + '"></i></span>' + K.cell(52, '', 'r b', C.id('r' + i + 'c')) + K.cell(64, '', 'r b', C.id('r' + i + 'd')),
        { w: 760, h: 36, cls: 'tsrk-row gray' });
      }).join('') +
      C.note('note', 20, 290, 760) +
      C.moral('moral', 398, 'クリックは注目と品質を測る。この 2 つを切り分ける'),
    steps: [
      { line: [0, 1], say: '<b>rain jacket</b> のクリックログ: 4 つのアイテムが、いつもの順位でそれぞれ 10,000 回表示されています。クリックは 1 位から 4 位へ急に減ります。', run: cbR(0), wait: 3600 },
      { line: [2], say: 'クリック率: 0.30、0.18、0.12、0.09。これをそのまま使ってランカーを学習させると、1 位のアイテムは 4 位の 3 倍良いと学びます。', run: cbR(1), wait: 3800 },
      { line: [4], say: 'しかし 4 位の結果は、見られてさえいないことがよくあります。<b>入れ替えテスト</b>はトラフィックの一部で 2 つの順位をランダムに入れ替え、<b>同じ</b>アイテムのクリックがどう変わるかを測ります。', run: cbR(2), wait: 4000 },
      { line: [5], say: 'これで各順位の<b>閲覧傾向スコア</b>、つまりその位置の結果が見られる確率が分かります。ここでは 1.0、0.6、0.4、0.3。', run: cbR(3), wait: 3600 },
      { line: [7, 8], say: 'CTR を傾向スコアで割ります。4 つのアイテムはすべて <b>0.30</b>: 見られれば同じくらい魅力的です。差はすべて<b>位置バイアス</b>でした。', run: cbR(4), wait: 3800 },
      { line: [10, 11], say: 'ここからが役に立つ部分です。一部のセッションで 3 位に表示された Storm jacket は CTR 15%。補正後は <b>0.375</b> で、今の 1 位のアイテムより良い値です。', run: cbR(5), wait: 3800 },
      { line: [13, 14], say: '学習では各クリックを <b>1 ÷ 傾向スコア</b>で重み付けします。重みには上限を設けます。めったに見られない順位での 1 回のクリックが、何百もの他のクリックより重くなってはいけません。', run: cbR(6), wait: 3800 },
      { line: [16], say: '<b>フィードバックループ</b>もあります: 表示されないアイテムは決してクリックされません。少しのランダムな探索が、新しい商品を競争に残します。', run: cbR(7), wait: 3800 },
      { line: [7], say: 'クリックデータは、どこに表示されたかを補正しさえすれば、手に入る中で最も安価なラベルです。', run: cbR(8), wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ab-test-search': {
      facts: [['ランダム化の単位', '普通はユーザー (または安定した Cookie)。各人が 1 つの案だけを見る'],
        ['サンプル比率の不一致', '予定と異なる分割。割り当てやログのバグの兆候'],
        ['2 標本の比率の z 検定', 'z = 差 ÷ 標準誤差。|z| > 1.96 ≈ 5% 水準で有意 (両側)'],
        ['ガードレール指標', '悪化してはいけない指標: レイテンシ、ゼロ件、エラー、売上'],
        ['インターリービング', '両方のランカーの結果を 1 つのリストに混ぜ、どちら側がクリックされるかを数える']],
      pitfalls: ['毎日結果を覗き、p < 0.05 になった最初の時点で止めること。偽の勝利が増えます。',
        '数日しか実行せず、平日と週末の行動の両方を数えないこと。',
        'ユーザーではなく検索単位で分け、1 人が両方のランカーを見ること。',
        'クリック率だけを見ること。クリックを増やして購入を減らすランカーもありえます。'],
      uses: ['大規模な EC やコンテンツ検索では、ランキングの変更はすべてオンラインテストを経てリリースされます。',
        'ホールドバック群で、リリース後も効果が続くことを確かめます。'],
      interview: [{ q: 'オフラインの nDCG は改善したのに、A/B テストは横ばいです。なぜでしょう?', a: '評価セットが実際のトラフィックと合っていない、改善が少数のユーザーしか使わないクエリに偏っている、評価者と買い物客の価値観が違う、またはテストが小さすぎて効果を検出できない、などが考えられます。クエリの構成を確かめ、結果をセグメントに分け、検出力の計算を見直しましょう。' }]
    },
    'zero-results-incident': {
      facts: [['ゼロ件率', '何も返さなかった検索の割合。安価で早い健康のサイン'],
        ['アナライザーの一致', 'インデックス時とクエリ時の解析は、一致する語を生成しなければならない'],
        ['ゴールデンクエリ', '期待される動作を持つクエリの保存セット。デプロイ前に CI で実行する'],
        ['非難なしのポストモーテム', '人ではなくプロセスを直すインシデントの振り返り']],
      pitfalls: ['先にロールバックせず、プレッシャーの中で本番システムをその場で修正すること。',
        '雑音の多い 1 区間だけでアラートを出すこと。人が呼び出しを無視するようになります。',
        'ユーザーが全角や半角で入力する市場で、ASCII のクエリだけでテストすること。'],
      uses: ['検索チームはゼロ件率、クリック率、レイテンシを 1 つのダッシュボードで追跡し、アラートを設定します。',
        'アナライザーや同義語の変更も、コードと同じレビューと CI を通します。'],
      interview: [{ q: 'デプロイ後にゼロ件が 2 倍になりました。最初に何をしますか?', a: '影響を止めます: デプロイが原因らしければ、直前の正常なリリースにロールバックします。次にどのクエリが失敗するかを見て、オフラインで根本原因を探し、それを捕まえられたはずのテストを加え、非難なしのポストモーテムを書きます。' }]
    },
    'click-bias': {
      facts: [['位置バイアス', '上の結果ほどクリックが多いのは、一部はよく見られるからである'],
        ['閲覧傾向スコア', 'ある順位の結果が見られる確率'],
        ['逆傾向スコア重み付け', '位置の効果を取り除くため、各クリックを 1 ÷ 傾向スコアで重み付けする'],
        ['探索', 'まだ表示されていないアイテムがフィードバックを集められるよう、少しだけランダムに並べること']],
      pitfalls: ['生のクリックを関連度のラベルとして扱うこと。ランカーが自分の過去の順位を繰り返すようになります。',
        '上限のない逆傾向スコアの重み。深い位置の少数のクリックが学習データを押し流します。',
        '他のバイアスを無視すること: サムネイル、価格、バッジもクリックされるものを変えます。'],
      uses: ['EC やアプリストアでの、クリックログからのバイアス補正付きランキング学習。',
        '結果のランダム化や、多くのランカーのログの比較による傾向スコアの推定。'],
      interview: [{ q: 'ユーザーにあまり迷惑をかけずに、位置バイアスを推定するには?', a: 'トラフィックのごく一部をランダム化します。たとえば 1 位の結果を k 位の結果と入れ替え、同じアイテムが各順位でどれだけクリックされるかを比べます。同じアイテムを別の順位に置いた複数のランカーのログを再利用する方法もあります。' }]
    }
  });
})();
