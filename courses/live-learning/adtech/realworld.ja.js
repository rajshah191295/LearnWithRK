/* Advertising & Marketing Tech track: Real-world lessons (level 'pro'): a client case with a geo holdout,
 * launching a brand in Japan (media mix and the rules), and a tracking incident.
 * Notes panel: each step finds its lines by a fixed KEY. Every number on stage comes from the fixed data at
 * the top of each lesson, with a check that throws if it drifts. Every step paints its full end state.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* f('Total: {v}', { v: 3 }): one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* kit(prefix, items, wires): paint(a, 'x y') shows exactly those items and draws exactly those wires */
  var kit = function (pre, items, wires) {
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return pre + x; }).join(' '); };
    var K = {
      $: full,
      paint: function (a, on) {
        var list = String(on || '').split(' ').filter(Boolean);
        list.forEach(function (x) { if (items.indexOf(x) < 0 && wires.indexOf(x) < 0) throw new Error(pre + ': unknown item ' + x); });
        var off = items.filter(function (x) { return list.indexOf(x) < 0; });
        var onI = items.filter(function (x) { return list.indexOf(x) >= 0; });
        if (off.length) a.hide(full(off.join(' ')));
        if (onI.length) a.show(full(onI.join(' ')));
        wires.forEach(function (w) { if (list.indexOf(w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(full(ids), TONES); if (t) a.add(full(ids), t); },
      steps: function (list, state) {
        return list.map(function (s, k) {
          return { line: s.line, say: s.say, wait: s.wait || 3500, run: function (a) {
            K.paint(a, s.on); if (state) state(a, k); if (s.fx) s.fx(a);
          } };
        });
      }
    };
    return K;
  };
  var S = [];

  /* ======================= 1. Client Case: a Geo Holdout ======================= */
  (function () {
    var N = [
      ['t', '# クライアント事例：ブランド検索'],
      ['t1', 'Hanami Tea の問い：ブランド広告は割に合う？'],
      ['', ''],
      ['q', '# 問い'],
      ['q1', '- プラットフォームのレポートで ROAS 800%'],
      ['q2', '- でもこの人たちはもう当社を検索していた'],
      ['', ''],
      ['d', '# 設計：ジオ・ホールドアウト'],
      ['d1', '- 10 地域：5 つで広告オン、5 つでオフ'],
      ['d2', '- テスト前に両群がそろっているか確認'],
      ['', ''],
      ['r', '# 結果を読む'],
      ['r1', '- リフト = テスト − 対照'],
      ['r2', '- iROAS = リフト ÷ 広告費'],
      ['r3', '- 利益 = リフト × 粗利率 − 広告費'],
      ['', ''],
      ['x', '# 判断'],
      ['x1', '- ブランドの入札を下げ、少しだけ守りを残す'],
      ['x2', '- お金をテストつきの動画キャンペーンへ']
    ];
    var at = finder(N, 'lift-test-case');
    var SPEND = 1000000, ATTR = 8000000, MARGIN = 40;
    var PRE = [20000000, 20000000], DURING = [24000000, 22800000];     /* test, control (¥, 4 weeks) */
    var ROAS = ATTR / SPEND * 100, LIFT = DURING[0] - DURING[1] * PRE[0] / PRE[1];
    var IROAS = LIFT / SPEND * 100, GROSS = LIFT * MARGIN / 100, PROFIT = GROSS - SPEND;
    if (ROAS !== 800 || LIFT !== 1200000 || IROAS !== 120 || GROSS !== 480000 || PROFIT !== -520000) throw new Error('lift-test-case: data drifted');
    var TEST = [0, 2, 4, 7, 9];          /* region indexes with ads on (picked at random) */
    var p = 'tadtech-r-l-';
    var K = kit(p, 'rep ask map tb res dec moral'.split(' '), []);
    var state = function (a, k) {
      for (var j = 0; j < 10; j++) K.tone(a, 'g' + j, k >= 2 ? (TEST.indexOf(j) >= 0 ? 'blue' : 'gray') : 'gray');
      a.text(p + 'p0', k >= 3 ? yen(PRE[0]) : '—'); a.text(p + 'p1', k >= 3 ? yen(PRE[1]) : '—');
      a.text(p + 'd0', k >= 4 ? yen(DURING[0]) : '—'); a.text(p + 'd1', k >= 4 ? yen(DURING[1]) : '—');
      a.text(p + 'lf', k >= 5 ? yen(LIFT) : '—');
      a.text(p + 'x0', k >= 5 ? yen(LIFT) : '—'); a.text(p + 'x2', k >= 5 ? IROAS + '%' : '—');
      a.text(p + 'x3', k >= 6 ? yen(GROSS) : '—'); a.text(p + 'x4', k >= 6 ? '−' + yen(-PROFIT) : '—');
      a[k >= 6 ? 'add' : 'rm'](p + 'x4', 'tadtech-bad');
    };
    S.push({
      level: 'pro', id: 'lift-test-case', title: 'クライアント事例：ブランド検索広告は割に合う？', pillar: 'クライアント事例', file: 'lift-test-case.md',
      tag: 'ジオ・ホールドアウトで、レポート上は <b>ROAS 800%</b> のブランド検索広告が実際には <b>120%</b> しか上乗せせず、費用を引くと赤字だとわかります。',
      code: notes(N),
      html:
        I(p + 'rep', 20, 20, '<div class="hd">レポート · ブランド検索</div>' +
          '<div class="tadtech-row"><i>広告費（4週間）</i><b>' + yen(SPEND) + '</b></div><div class="tadtech-row"><i>計上された売上</i><b>' + yen(ATTR) + '</b></div>' +
          '<div class="tadtech-row"><i>ROAS</i><b class="tadtech-ok">' + ROAS + '%</b></div>', { w: 360, cls: 'card green hidden' }) +
        I(p + 'ask', 20, 150, '<div class="hd">CMO の問い</div><div class="tadtech-note">「この人たちは当社の名前を入力した。どうせ買っていたのでは？」</div>', { w: 360, cls: 'card purple hidden' }) +
        I(p + 'map', 400, 20, '<div class="hd">10 地域</div><div class="tadtech-grid">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) {
          return '<span class="card gray" id="' + p + 'g' + j + '">' + (j + 1) + '</span>';
        }).join('') + '</div><div class="tadtech-chipline"><span class="chip blue">テスト：広告オン</span><span class="chip gray">対照：広告オフ</span></div>', { w: 380, cls: 'card gray hidden' }) +
        I(p + 'tb', 400, 168, '<table class="tadtech-tbl"><tr><th>売上</th><th>テスト</th><th>対照</th></tr>' +
          '<tr><td>テスト前 4 週間</td><td class="tadtech-n" id="' + p + 'p0">—</td><td class="tadtech-n" id="' + p + 'p1">—</td></tr>' +
          '<tr><td>テスト中</td><td class="tadtech-n" id="' + p + 'd0">—</td><td class="tadtech-n" id="' + p + 'd1">—</td></tr>' +
          '<tr><td><b>リフト</b></td><td class="tadtech-n" id="' + p + 'lf">—</td><td></td></tr></table>', { w: 380, cls: 'card blue hidden' }) +
        I(p + 'res', 20, 150, '<div class="hd">広告が上乗せしたもの</div>' +
          '<div class="tadtech-row"><i>増分売上</i><b id="' + p + 'x0">—</b></div><div class="tadtech-row"><i>iROAS</i><b id="' + p + 'x2">—</b></div>' +
          '<div class="tadtech-row"><i>' + f('粗利（{m}%）', { m: MARGIN }) + '</i><b id="' + p + 'x3">—</b></div><div class="tadtech-row"><i>広告費を引くと</i><b id="' + p + 'x4">—</b></div>', { w: 360, cls: 'card amber hidden' }) +
        I(p + 'dec', 20, 300, '<div class="hd">判断</div><div class="tadtech-chipline"><span class="chip red">ブランドの入札を下げる</span><span class="chip amber">少しだけ守りを残す</span>' +
          '<span class="chip green">お金を動画へ（独自のテストつき）</span></div>', { w: 760, cls: 'card green hidden' }) +
        moral(p + 'moral', '広告が触れたものではなく、変えたものを問う'),
      steps: K.steps([
        { line: at('t', 't1', 'q', 'q1'), on: 'rep', say: f('クライアント：Hanami Tea。<b>ブランド検索</b>広告（ブランド名で検索したときに出る広告）は <b>ROAS {r}%</b> と報告されています。', { r: ROAS }) },
        { line: at('q2'), on: 'rep ask', say: 'CMO は疑問に思います：この人たちはもう Hanami Tea を探していた。すぐ下の通常の検索結果から<b>どうせ買っていたのでは？</b>' },
        { line: at('d', 'd1'), on: 'rep ask map', say: '広告会社は<b>ジオ・ホールドアウト</b>を提案します：10 地域のうち 5 つ（テスト）ではブランド広告を続け、5 つ（対照）では 4 週間止めます。' },
        { line: at('d2'), on: 'rep ask map tb', say: f('まず両群が似ているか確認：テスト前の 4 週間、どちらも <b>{v}</b> を売っていました。', { v: yen(PRE[0]) }) },
        { line: at('r'), on: 'rep ask map tb', say: f('テスト中、テスト地域の売上は <b>{a}</b>。ブランド広告のない対照地域でも <b>{b}</b> を売っています。', { a: yen(DURING[0]), b: yen(DURING[1]) }) },
        { line: at('r1', 'r2'), on: 'rep res map tb', say: f('本当のリフトは広告 {s} に対して {l}：<b>増分 ROAS は {i}%</b> で、{r}% ではありません。', { l: yen(LIFT), s: yen(SPEND), i: IROAS, r: ROAS }),
          fx: function (a) { a.flash(p + 'x2'); } },
        { line: at('r3'), on: 'rep res map tb', say: f('粗利率 {m}% なら増分の売上が生む粗利は {g}。広告費を引くと、広告は 4 週間ごとに <b>{p} の赤字</b>です。', { m: MARGIN, g: yen(GROSS), p: yen(-PROFIT) }) },
        { line: at('q2', 'r1'), on: 'rep res map tb', say: 'なぜこんなに違う？ レポートは広告クリック後の購入をすべて計上しますが、その多くの購入者は代わりに<b>通常の検索結果</b>をクリックしていたはずです。' },
        { line: at('x', 'x1', 'x2'), on: 'rep res map tb dec', say: '判断：ブランドの入札を下げ、競合がブランド名に入札する所では少し守りを残し、お金を<b>独自のテストつき</b>の動画による新規開拓へ移します。' },
        { line: at('t1', 'x2'), on: 'rep res map tb dec moral', say: '広告が触れたものではなく、<b>変えたもの</b>を問いましょう。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. Launching in Japan ======================= */
  (function () {
    var N = [
      ['t', '# 日本でブランドを立ち上げる'],
      ['t1', 'ローカルなメディア、ルール、クリエイティブ'],
      ['', ''],
      ['m', '# 市場'],
      ['m1', '- ネット広告費 > テレビ・新聞・ラジオ・'],
      ['m2', '  雑誌の合計（2021年から）'],
      ['m3', '- テレビは今も素早くリーチできる'],
      ['m4', '- LINE：主要なメッセージアプリ'],
      ['', ''],
      ['r', '# ルール'],
      ['r1', '- ステマ規制：有償の投稿は広告と明示'],
      ['r2', '- 薬機法：化粧品は「治る」と言えない'],
      ['r3', '- タグの公表と同意（電気通信事業法、個人情報保護法）'],
      ['', ''],
      ['l', '# ローカライズ'],
      ['l1', '- 翻訳ではなく日本語で作るクリエイティブ'],
      ['l2', '- 買う場所で売る：ドラッグストア']
    ];
    var at = finder(N, 'japan-launch');
    var BUDGET = 50;                              /* ¥ million, first year */
    var MIX = [['テレビ + コネクテッドテレビ', 15, '--blue'], ['LINE 広告 + 公式アカウント', 10, '--green'], ['検索', 8, '--purple'], ['Instagram・TikTok のクリエイター', 10, '--amber'], ['ドラッグストアのリテールメディア', 7, '--red']];
    var SUM = MIX.reduce(function (s, m) { return s + m[1]; }, 0);
    var pc = function (v) { return v * 100 / BUDGET; };
    if (SUM !== BUDGET || pc(MIX[0][1]) !== 30 || pc(MIX[2][1]) !== 16 || pc(MIX[4][1]) !== 14) throw new Error('japan-launch: data drifted');
    var SHOW = [0, 0, 1, 3, 5, 5, 5, 5, 5, 5];   /* how many mix rows are filled at each step */
    var RULE = [99, 99, 99, 99, 99, 0, 1, 2, 3, 3];   /* last rule ticked at each step (99: card hidden) */
    var p = 'tadtech-r-j-';
    var K = kit(p, 'cli mkt mix rules loc moral'.split(' '), []);
    var state = function (a, k) {
      MIX.forEach(function (m, j) {
        var on = j < SHOW[k];
        a.text(p + 'v' + j, on ? f('¥{v}M · {p}%', { v: m[1], p: pc(m[1]) }) : '—');
        a.css(p + 'b' + j, 'width', on ? (m[1] / 15 * 100) + '%' : '0%');
      });
      for (var j = 0; j < 4; j++) a[RULE[k] !== 99 && j <= RULE[k] ? 'add' : 'rm'](p + 'k' + j, 'tadtech-done');
    };
    var RULES = ['有償のクリエイター投稿は広告と明示（2023年10月から）', 'スキンケアの表現を薬機法で確認', 'タグが外部に送る情報をサイトで公表（電気通信事業法、2023年）', '個人と結びつくデータの共有前に同意（個人情報保護法）'];
    S.push({
      level: 'pro', id: 'japan-launch', title: '日本でブランドを立ち上げる', pillar: '日本市場', file: 'japan-launch.md',
      tag: '日本での立ち上げ計画は<b>テレビ、LINE、検索、クリエイター、リテールメディア</b>を組み合わせ、日本の広告ルールを初日から組み込みます。',
      code: notes(N),
      html:
        I(p + 'cli', 20, 20, '<div class="hd">クライアント</div><b>Lumi Skin</b><div class="tadtech-sub">欧州のスキンケア、日本は初進出</div>' +
          '<div class="field"><i>初年度予算</i><b>' + f('¥{v}M', { v: BUDGET }) + '</b></div>', { w: 250, cls: 'card purple hidden' }) +
        I(p + 'mkt', 290, 20, '<div class="hd">市場</div><div class="tadtech-note">2021年以降、インターネット広告費はテレビ、新聞、雑誌、ラジオの合計より大きくなっています。テレビは今も素早くリーチでき、LINE は主要なメッセージアプリです。</div>', { w: 490, cls: 'card gray hidden' }) +
        I(p + 'mix', 20, 160, '<div class="hd">メディアミックス</div>' + MIX.map(function (m, j) {
          return '<div class="tadtech-row"><i>' + m[0] + '</i><b id="' + p + 'v' + j + '">—</b></div><div class="tadtech-bar tadtech-thin"><i id="' + p + 'b' + j + '" style="--c:var(' + m[2] + ')"></i></div>';
        }).join(''), { w: 370, cls: 'card blue hidden' }) +
        I(p + 'rules', 410, 160, '<div class="hd">ルールのチェックリスト</div>' + RULES.map(function (r, j) {
          return '<div class="tadtech-check" id="' + p + 'k' + j + '">' + r + '</div>';
        }).join(''), { w: 370, cls: 'card red hidden' }) +
        I(p + 'loc', 410, 160, '<div class="hd">ローカライズ</div><div class="tadtech-chipline"><span class="chip green">日本語で作るクリエイティブ</span><span class="chip green">CRM 用の LINE アカウント</span>' +
          '<span class="chip amber">季節：春、夏の UV、ギフト</span><span class="chip blue">ドラッグストアの棚 + リテールメディア</span></div>', { w: 370, cls: 'card green hidden' }) +
        moral(p + 'moral', 'ローカルなメディア、ローカルなクリエイティブ、そしてルールを組み込む'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'cli', say: f('クライアント：<b>Lumi Skin</b>。日本に進出する欧州のスキンケアブランドで、初年度の予算は <b>¥{v}M</b>。', { v: BUDGET }) },
        { line: at('m', 'm1', 'm2', 'm3', 'm4'), on: 'cli mkt', say: 'まず市場：2021年以降、インターネット広告費は従来の四媒体の合計より大きくなっていますが、テレビは今も素早くリーチを作れます。' },
        { line: at('m3'), on: 'cli mkt mix', say: f('<b>テレビとコネクテッドテレビ</b>に {v}%：新しいブランドは、多くの人に素早く名前を知ってもらう必要があります。', { v: pc(MIX[0][1]) }) },
        { line: at('m4'), on: 'cli mkt mix', say: f('<b>LINE</b> 広告と LINE 公式アカウント（{a}%）、ブランドを調べる人をつかまえる<b>検索</b>（{b}%）。', { a: pc(MIX[1][1]), b: pc(MIX[2][1]) }) },
        { line: at('l2'), on: 'cli mkt mix', say: f('Instagram と TikTok の<b>クリエイター</b>（{a}%）、そしてスキンケアが買われるドラッグストアチェーンの<b>リテールメディア</b>（{b}%）。', { a: pc(MIX[3][1]), b: pc(MIX[4][1]) }) },
        { line: at('r', 'r1'), on: 'cli mkt mix rules', say: '次はルール。2023年10月から、投稿が有償であることを隠すと<b>不当表示</b>になるので、クリエイターの投稿はすべて広告と明示します。' },
        { line: at('r2'), on: 'cli mkt mix rules', say: '<b>薬機法</b>（PMD Act）は化粧品がうたえる内容を制限します：治す・治療するという約束はできません。表現はすべて法務チェックを受けます。' },
        { line: at('r3'), on: 'cli mkt mix rules', say: 'サイトにはタグが他社に送る情報を公表し、パートナーが個人と結びつけるデータは同意がある場合だけ共有します。' },
        { line: at('l', 'l1', 'l2'), on: 'cli mkt mix loc', say: '最後に<b>ローカライズ</b>：翻訳ではなく日本語で作るクリエイティブ、CRM 用の LINE アカウント、そして季節の行事。' },
        { line: at('t1'), on: 'cli mkt mix loc moral', say: 'ローカルなメディア、ローカルなクリエイティブ、そして<b>ルールを組み込む</b>。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 3. Incident: Tracking Breaks ======================= */
  (function () {
    var N = [
      ['t', '# インシデント：コンバージョン急減'],
      ['t1', '月曜 09:00、ダッシュボードが赤くなる'],
      ['', ''],
      ['a', '# 1. ビジネスの問題か、計測の問題か？'],
      ['a1', '- 自社の注文データと比べる'],
      ['a2', '- 一致率 = プラットフォーム ÷ 注文'],
      ['', ''],
      ['b', '# 2. 何が変わった？'],
      ['b1', '- 週末のリリース：新しい決済ページ'],
      ['b2', '- 新しいページにコンバージョンタグがない'],
      ['', ''],
      ['c', '# 3. 修正と後始末'],
      ['c1', '- タグを戻し、テスト注文をする'],
      ['c2', '- 壊れた日を入札から除外'],
      ['c3', '- できれば欠けた購入をアップロード'],
      ['', ''],
      ['d', '# 4. 再発防止'],
      ['d1', '- 一致率 < 80% でアラート'],
      ['d2', '- リリースごとに計測チェック']
    ];
    var at = finder(N, 'tracking-incident');
    var DAYS = ['木', '金', '土', '日'];
    var ORDERS = [300, 296, 304, 305], CONV = [291, 287, 295, 183], ALERT = 80;
    var match = function (j) { return Math.round(CONV[j] / ORDERS[j] * 100); };
    var DROP = Math.round((CONV[2] - CONV[3]) / CONV[2] * 100);
    if (match(0) !== 97 || match(1) !== 97 || match(2) !== 97 || match(3) !== 60 || DROP !== 38 || match(3) >= ALERT) throw new Error('tracking-incident: data drifted');
    var p = 'tadtech-r-t-';
    var K = kit(p, 'tb bid tl fix prev moral'.split(' '), []);
    var state = function (a, k) {
      DAYS.forEach(function (d, j) {
        a.text(p + 'o' + j, k >= 2 ? String(ORDERS[j]) : '—');
        a.text(p + 'c' + j, String(CONV[j]));
        a.text(p + 'm' + j, k >= 3 ? match(j) + '%' : '—');
      });
      a[k >= 3 ? 'add' : 'rm'](p + 'm3', 'tadtech-bad');
      a[k >= 0 ? 'add' : 'rm'](p + 'c3', 'tadtech-bad');
      for (var j = 0; j < 3; j++) a[k >= 4 + j ? 'add' : 'rm'](p + 'e' + j, 'tadtech-done');
    };
    S.push({
      level: 'pro', id: 'tracking-incident', title: 'インシデント：一晩でコンバージョンが急減', pillar: 'インシデント', file: 'tracking-incident.md',
      tag: '報告上の売上が急落したら、まず<b>ビジネスか計測か？</b>を問います。自社の注文データが答えを出し、一致率のアラートが次回は早く見つけます。',
      code: notes(N),
      html:
        I(p + 'tb', 20, 20, '<table class="tadtech-tbl"><tr><th>曜日</th><th>注文（自社）</th><th>広告側の購入</th><th>一致率</th></tr>' + DAYS.map(function (d, j) {
          return '<tr><td>' + d + '</td><td class="tadtech-n" id="' + p + 'o' + j + '">—</td><td class="tadtech-n" id="' + p + 'c' + j + '">—</td><td class="tadtech-n" id="' + p + 'm' + j + '">—</td></tr>';
        }).join('') + '</table>', { w: 470, cls: 'card blue hidden' }) +
        I(p + 'bid', 20, 210, '<div class="hd">自動入札</div><div class="tadtech-note">購入が減ったと見て入札を下げます。アクセスが減ると実際の売上も減ります。急いで対応を。</div>', { w: 470, cls: 'card red hidden' }) +
        I(p + 'tl', 510, 20, '<div class="hd">タイムライン</div><div class="tadtech-check" id="' + p + 'e0">土 23:00 リリース：新しい決済ページ</div>' +
          '<div class="tadtech-check" id="' + p + 'e1">月 11:00 タグ復旧、テスト注文を確認</div><div class="tadtech-check" id="' + p + 'e2">月 12:00 壊れた日を除外</div>', { w: 270, cls: 'card gray hidden' }) +
        I(p + 'fix', 20, 210, '<div class="hd">修正と後始末</div><div class="tadtech-chipline"><span class="chip green">タグを戻す</span><span class="chip green">テスト注文</span>' +
          '<span class="chip amber">壊れた日を除外</span><span class="chip amber">欠けた購入をアップ</span><span class="chip blue">レポートに注記</span></div>', { w: 470, cls: 'card green hidden' }) +
        I(p + 'prev', 510, 210, '<div class="hd">再発防止</div><div class="tadtech-note">' + f('一致率が <b>{v}%</b> を下回ったらアラート。リリースごとに担当者を決めて計測を確認します。', { v: ALERT }) + '</div>', { w: 270, cls: 'card purple hidden' }) +
        moral(p + 'moral', '計測は本番システムのように見張る：お金のかじを取っているから'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'tb', say: f('月曜 09:00：プラットフォームの日曜の購入は <b>{n} 件</b>で、{o} 件から {d}% 減。広告費は変わっていません。', { n: CONV[3], d: DROP, o: CONV[2] }),
          fx: function (a) { a.flash(p + 'c3'); } },
        { line: at('t1'), on: 'tb bid', say: '<b>自動入札</b>もこの減少を見て入札を下げ始めます。問題が続く 1 時間ごとに、実際の売上が失われます。' },
        { line: at('a', 'a1'), on: 'tb bid', say: f('最初の問い：ビジネスか計測か？ ショップ自身のシステムには日曜に <b>{v} 件の注文</b>があり、売上は問題ありません。', { v: ORDERS[3] }) },
        { line: at('a2'), on: 'tb bid', say: f('<b>一致率</b>（プラットフォーム ÷ 注文）は毎日 {m}% で、そこから <b>{x}%</b> に。ショップとプラットフォームの間で何かが壊れました。', { m: match(0), x: match(3) }),
          fx: function (a) { a.flash(p + 'm3'); } },
        { line: at('b', 'b1', 'b2'), on: 'tb tl bid', say: '何が変わった？ 土曜深夜の<b>リリース</b>で決済が新しいページに移り、そのページにコンバージョンタグが追加されていませんでした。' },
        { line: at('c', 'c1'), on: 'tb tl fix', say: '修正：タグを戻し、<b>テスト注文</b>でプラットフォームが再び購入を受け取ることを確認します。' },
        { line: at('c2', 'c3'), on: 'tb tl fix', say: '後始末：入札システムに<b>壊れた日を無視させ</b>（多くのプラットフォームにこの設定があります）、できるだけ欠けた購入をアップロードし、レポートに注記します。' },
        { line: at('d', 'd1', 'd2'), on: 'tb tl fix prev', say: f('再発防止：一致率が {v}% を下回ったら<b>アラート</b>を出し、リリースごとに担当者つきで計測を確認します。', { v: ALERT }) },
        { line: at('d1'), on: 'tb tl fix prev moral', say: '計測は<b>本番システムのように</b>見張りましょう。お金のかじを取っているのですから。', wait: 3200 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lift-test-case': {
      facts: [
        ['インクリメンタリティ（増分効果）', '広告がなければ起きなかった売上'],
        ['ジオ・ホールドアウト', '一部の地域で広告を止め、広告を続ける似た地域と比べること'],
        ['事前期間の確認', 'テスト開始前に、テスト群と対照群が同じように動いていたかを確かめること'],
        ['iROAS', '増分売上 ÷ 広告費。ROAS の正直な版'],
        ['ブランド検索', 'ブランド自身の名前で検索したときに出る広告'],
        ['防御的な入札', '競合が自社の名前に入札する所で、ブランド広告を一部残すこと']
      ],
      pitfalls: [
        'テスト地域を手で選び、強い地域が片方に偏る。',
        'テスト期間が短すぎて、普段のばらつきを超える差が見えない。',
        '粗利率を見ずにリフトを読む：iROAS がプラスでも赤字になりうる。'
      ],
      uses: [
        'ブランドが、ブランド検索、リターゲティング、テレビが本当に売上を増やすかをテストする。',
        '広告会社が、アトリビューションの手柄ではなくホールドアウトの結果で予算の移動を裏づける。',
        '財務チームが、支出を承認する前に ROAS ではなく増分の利益を求める。'
      ],
      interview: [
        { q: 'ブランド検索は ROAS 800%、でもホールドアウトでは iROAS 120%、粗利率 40%。何を提案する？', a: '広告は売上を増やすが赤字です：1.2 × 40% = 広告費の 0.48 しか利益として戻りません。ブランドの入札を下げ、競合への守りを少し残し、移した予算をテストします。' },
        { q: 'ジオテストを信頼できるものにするには？', a: '地域を無作為に割り当てるかそろえ、事前期間を確認し、十分な期間実施し、他の条件を変えず、開始前に成功の指標を合意します。' }
      ]
    },
    'japan-launch': {
      facts: [
        ['ステマ規制', '2023年10月1日から、隠れた広告は日本の景品表示法の下で不当表示として扱われる'],
        ['薬機法 (PMD Act)', '医薬品、医薬部外品、化粧品の表現を制限する。化粧品は治療や治癒をうたえない'],
        ['電通、博報堂 DY', '日本の二大広告会社グループ'],
        ['LINE 公式アカウント', 'LINE 上のブランドのアカウント。メッセージ、クーポン、会員証に使う'],
        ['リテールメディア', '小売企業が自社のアプリ、サイト、店舗で、買い物客のデータを使って売る広告'],
        ['日本の広告費', '電通による日本の広告費の年次レポート。市場規模の一般的な出典']
      ],
      pitfalls: [
        '日本向けのクリエイティブを作らず、海外の広告を一語一語翻訳する。',
        'クリエイターに、はっきりした広告表示なしで有償の投稿をさせる。',
        '他の市場のスキンケアの表現をそのまま使い、日本の薬機法に違反する。'
      ],
      uses: [
        '海外ブランドが日本での初年度を、リーチはテレビ、行動はデジタルで計画する。',
        '広告会社が化粧品の発売前に、すべての表現の法務チェックを行う。',
        'ブランドが LINE 公式アカウントで、初回購入者を会員に変える。'
      ],
      interview: [
        { q: '2023年10月、日本のインフルエンサーマーケティングで何が変わった？', a: 'ステルスマーケティングが景品表示法の指定告示による不当表示になり、有償の投稿は広告であることを明らかにする必要があります。責任を負うのは広告主です。' },
        { q: '日本の新しいブランドが今もテレビを使うのはなぜ？', a: 'テレビは特に年配の層に、広いリーチと信頼を素早く作ります。そしてデジタルのチャネルが、その認知を購入に変えます。' }
      ]
    },
    'tracking-incident': {
      facts: [
        ['コンバージョンタグ', '購入があったことを広告プラットフォームに伝えるスクリプトやピクセル'],
        ['一致率（マッチ率）', 'プラットフォームが報告するコンバージョン ÷ 自社システムの注文。急な変化に注意'],
        ['データ除外', 'データが壊れた日を自動入札に無視させる、一部のプラットフォームの設定'],
        ['オフラインコンバージョンのインポート', '自社システムの売上を広告プラットフォームにアップロードすること'],
        ['タグマネージャー', 'サイトのコードを編集せずにタグを追加・変更するツール'],
        ['リリースチェックリスト', '計測を確かめるテスト注文を含む、すべてのリリースが通るべき手順']
      ],
      pitfalls: [
        '実際の注文を確認する前に、計測のバグで予算を削る。',
        'タグは直したが、壊れた日を入札データに残したまま。',
        '計測の担当者がおらず、リリース時にだれもテストしない。'
      ],
      uses: [
        '分析チームが、プラットフォームとショップの数字がずれたらアラートを出す。',
        '開発者がリリースチェックリストにテスト購入を加える。',
        '計測の障害の後、広告会社がクライアント向けに短いインシデント報告を書く。'
      ],
      interview: [
        { q: '報告上のコンバージョンが一晩で 38% 減、広告費は横ばい。最初に何を確認する？', a: '自社システムの実際の注文です。通常どおりなら計測の問題：何が変わったか（リリース、タグ、同意の設定）を探して直し、テスト注文で確認し、入札データを整理します。' },
        { q: '同じ計測のインシデントの再発をどう防ぐ？', a: '一致率をアラートで監視し、リリースごとに計測テストを加え、タグの担当者を決めます。' }
      ]
    }
  });
})();
