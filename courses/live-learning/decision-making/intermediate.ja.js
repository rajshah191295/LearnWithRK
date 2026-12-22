/* Decision Making track — Intermediate lessons (level 'mid'): the weighted decision matrix,
 * expected value & probabilistic thinking, second-order thinking. Stage is 800 x 450 px; the
 * right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the note line(s) it
 * illustrates, looked up by text with `at` (it throws if a line is missing, so notes and steps
 * cannot drift apart). Every number on stage is computed from the fixed data below, with checks
 * that throw if it drifts. Every step sets its end state directly (a.later runs immediately while
 * fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS: intermediate.css (dm2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="dm2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="dm2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="dm2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="dm2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="dm2-eye" cx="27" cy="18.5" r="1.8"/><circle class="dm2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="dm2-mo dm2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="dm2-mo dm2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="dm2-mo dm2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'dm2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'dm2-hap dm2-sad'); if (m) a.add(id, 'dm2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'dm2-bub dm2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. The Weighted Decision Matrix ======================= */
  var dxCode = [
    '# 重み付き意思決定マトリクス',
    '使う場面：選択肢が複数、評価基準も複数',
    '目的：トレードオフを見える化する（自動では決めない）',
    '',
    '# 1. まず必須条件',
    '- 必須条件を満たさない選択肢は外す',
    '- 例：データをエクスポートできない → 除外',
    '',
    '# 2. 評価基準を選ぶ',
    '- 基準は本当に重要なものを 3–6 個',
    '- 基準同士を分ける（二重計上しない）',
    '',
    '# 3. 採点の前に重みを決める',
    '- 重みの合計は 100',
    '- 重みは選択肢を見る前に合意する',
    '',
    '# 4. 各選択肢を 1–5 で採点',
    '- 1 つの基準ずつ、全選択肢を横断して採点',
    '- 各スコアに短い理由を書く',
    '',
    '# 5. 掛けて足す',
    '- 合計 = (重み × スコア) の総和 ÷ 100',
    '- 単純合計だと別の勝者になることがある',
    '',
    '# 6. 結果を検証する',
    '- 感度分析：重みの間で 10 ポイント動かす',
    '- 勝者が入れ替わるなら、僅差の判断',
    '- 直感チェック：しっくりこないなら、何が欠けている？',
    '（マトリクスは判断材料。決めるのは人）'
  ];
  var dxAt = finder(dxCode, 'decision-matrix');
  /* criteria: label, base weight, sensitivity weight (10 points moved from Cost to Ease of use) */
  var CRIT = [['コスト', 30, 20], ['使いやすさ', 25, 35], ['連携', 30, 30], ['支援', 15, 15]];
  var OPTS = ['FlowBoard', 'TaskNest', 'PlanPal'];
  /* SC[criterion][option], scores 1..5 */
  var SC = [[4, 5, 2], [3, 4, 5], [5, 2, 4], [3, 4, 5]];
  var W0 = CRIT.map(function (c) { return c[1]; }), W1 = CRIT.map(function (c) { return c[2]; });
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var plain = OPTS.map(function (o, c) { return sum(SC.map(function (row) { return row[c]; })); });
  var total = function (W) { return OPTS.map(function (o, c) { return sum(SC.map(function (row, r) { return W[r] * row[c]; })); }); };
  var argmax = function (xs) { var b = 0; xs.forEach(function (x, k) { if (x > xs[b]) b = k; }); return b; };
  var T0 = total(W0), T1 = total(W1);
  if (sum(W0) !== 100 || sum(W1) !== 100 || plain.join() !== '15,15,16' || T0.join() !== '390,370,380' ||
      T1.join() !== '380,360,410' || argmax(plain) !== 2 || argmax(T0) !== 0 || argmax(T1) !== 2) throw new Error('decision-matrix: data');
  var f2 = function (p) { return (p / 100).toFixed(2); };
  var BARW = 128; /* px for a total of 5.00 */
  var dxWin = function (a, k) {
    OPTS.forEach(function (o, c) { a.rm('dm2-dx-h' + c + ' dm2-dx-t' + c + ' dm2-dx-br' + c, 'dm2-win'); });
    if (k >= 0) a.add('dm2-dx-h' + k + ' dm2-dx-t' + k + ' dm2-dx-br' + k, 'dm2-win');
  };
  var dxWeights = function (a, W, flash) {
    W.forEach(function (w, r) { if (flash && w !== W0[r]) a.set('dm2-dx-w' + r, w); else a.text('dm2-dx-w' + r, w); });
  };
  var dxTotals = function (a, T) {
    T.forEach(function (t, c) {
      a.text('dm2-dx-t' + c, f2(t)); a.text('dm2-dx-bv' + c, f2(t));
      a.css('dm2-dx-b' + c, 'width', Math.round(t / 500 * BARW) + 'px');
    });
    dxWin(a, argmax(T));
  };
  var dxCard = function (a, hd, html, t) { a.show('dm2-dx-card'); a.set('dm2-dx-st', hd); a.text('dm2-dx-tx', html); tone(a, 'dm2-dx-card', t); };
  var cell = function (id, txt, cls) { return '<span id="' + id + '" class="' + (cls || '') + '">' + txt + '</span>'; };
  S.push({
    level: 'mid', id: 'decision-matrix', title: '重み付き意思決定マトリクス', pillar: '選択', file: 'decision-matrix.md',
    tag: '<b>重み付き</b>の評価基準で選択肢を比べてトレードオフを見える化し、小さな変更でも勝者が変わらないかを検証します。',
    code: dxCode.join('\n'),
    html:
      I('dm2-dx-opts', 20, 46, OPTS.concat(['QuickList']).map(function (o, k) {
        return '<span class="chip ' + (k === 3 ? 'red' : 'blue') + '" id="dm2-dx-o' + k + '">' + o + '</span>';
      }).join(' ') + ' <span class="dm2-tag red hidden" id="dm2-dx-out">✗ データのエクスポート不可</span>', { w: 520, cls: 'hidden' }) +
      I('dm2-dx-mx', 20, 92,
        '<div class="dm2-mrow dm2-mhead">' + cell('', '基準') + cell('', '重み') +
          OPTS.map(function (o, c) { return cell('dm2-dx-h' + c, o); }).join('') + '</div>' +
        CRIT.map(function (cr, r) {
          return '<div class="dm2-mrow hidden" id="dm2-dx-r' + r + '">' + cell('', cr[0], 'dm2-mname') +
            cell('dm2-dx-w' + r, '', 'dm2-mw') + OPTS.map(function (o, c) { return cell('dm2-dx-s' + r + c, '', 'dm2-ms'); }).join('') + '</div>';
        }).join('') +
        '<div class="dm2-mrow dm2-mtot hidden" id="dm2-dx-ru">' + cell('', '単純合計', 'dm2-mname') + cell('', '') +
          OPTS.map(function (o, c) { return cell('dm2-dx-u' + c, plain[c]); }).join('') + '</div>' +
        '<div class="dm2-mrow dm2-mtot dm2-mbig hidden" id="dm2-dx-rt">' + cell('', '重み付き', 'dm2-mname') + cell('', '÷ 100') +
          OPTS.map(function (o, c) { return cell('dm2-dx-t' + c, ''); }).join('') + '</div>',
        { w: 520, cls: 'card gray hidden' }) +
      I('dm2-dx-card', 560, 46, '<div class="hd" id="dm2-dx-st">–</div><div class="dm2-tx" id="dm2-dx-tx"></div>', { w: 220, h: 150, cls: 'card blue hidden' }) +
      I('dm2-dx-bars', 560, 212, '<div class="hd">重み付き合計 / 5</div>' + OPTS.map(function (o, c) {
        return '<div class="dm2-brow" id="dm2-dx-br' + c + '"><span>' + o + '</span><i><b id="dm2-dx-b' + c + '"></b></i><em id="dm2-dx-bv' + c + '">–</em></div>';
      }).join('') + '<div class="dm2-flip hidden" id="dm2-dx-flip">勝者が入れ替わる → 僅差の判断</div>', { w: 220, cls: 'card purple hidden' }) +
      moral('dm2-dx-moral', '重みが先、スコアは後。少し揺らしても勝者が変わらないときだけマトリクスを信じる'),
    steps: [
      { line: dxAt('# 重み付き意思決定マトリクス', '使う場面', '目的：トレードオフを'), say: 'Asha のチームはプロジェクト管理ツールを 1 つ選ばなければなりません。<b>選択肢は 4 つ</b>、意見はさまざまです。マトリクスを使うとトレードオフが見えるようになります。', run: function (a) {
        a.show('dm2-dx-opts');
        dxCard(a, '決めること', '12 人のチームで使うプロジェクト管理ツールを 1 つ選ぶ。<br><small>選択肢 4 つ · 意見はさまざま</small>', 'blue');
      }, wait: 3000 },
      { line: dxAt('- 必須条件を満たさない選択肢', '- 例：データをエクスポートできない'), say: 'まずは<b>必須条件</b>です。QuickList はデータをエクスポートできないので、採点の前に除外します。', run: function (a) {
        a.add('dm2-dx-o3', 'dm2-gone'); a.show('dm2-dx-out'); a.flash('dm2-dx-out');
        dxCard(a, 'ステップ 1 · 必須条件', '必須条件はスコアではなく<b>フィルター</b>です。満たさなければ除外です。', 'red');
      }, wait: 3000 },
      { line: dxAt('- 基準は本当に', '- 基準同士を分ける'), say: '次に、本当に重要な<b>評価基準を 3–6 個</b>選び、同じものを二重に数えないよう互いに分けておきます。', run: function (a) {
        a.show('dm2-dx-mx');
        CRIT.forEach(function (cr, r) { a.later(r * 250, function () { a.show('dm2-dx-r' + r); }); });
        dxCard(a, 'ステップ 2 · 評価基準', 'コスト、使いやすさ、連携、サポート。<br><small>「価格」と「コスト」では同じ基準を 2 回数えることになる</small>', 'blue');
      }, wait: 3000 },
      { line: dxAt('- 重みの合計は 100', '- 重みは選択肢を見る前に'), say: '続いて<b>重み</b>です。合計を 100 にし、誰かが各選択肢のスコアを見る<b>前に</b>合意します。', run: function (a) {
        dxWeights(a, W0, false);
        CRIT.forEach(function (cr, r) { a.later(r * 200, function () { a.flash('dm2-dx-w' + r); }); });
        dxCard(a, 'ステップ 3 · 重み', CRIT.map(function (c) { return c[1]; }).join(' + ') + ' = <b>' + sum(W0) + '</b><br><small>重みを先に決めれば、お気に入りに合わせて調整されるのを防げる</small>', 'amber');
      }, wait: 3400 },
      { line: dxAt('- 1 つの基準ずつ', '- 各スコアに短い理由'), say: '各選択肢を <b>1–5</b> で採点します。1 つの基準ずつ全選択肢を横断して採点し、それぞれに短い理由を添えます。', run: function (a) {
        SC.forEach(function (row, r) {
          a.later(r * 350, function () { row.forEach(function (s, c) { a.text('dm2-dx-s' + r + c, s); }); a.flash('dm2-dx-r' + r); });
        });
        dxCard(a, 'ステップ 4 · スコア', '例：連携 FlowBoard <b>5</b>、「チャットとリポジトリにつながる」。', 'green');
      }, wait: 3400 },
      { line: dxAt('- 単純合計'), say: '重み<b>なし</b>でスコアを足すと、PlanPal が ' + plain[2] + '点で首位です。でもこれでは、サポートをコストと同じ重さで扱っています。', run: function (a) {
        a.show('dm2-dx-ru'); a.flash('dm2-dx-ru');
        dxCard(a, '単純合計', OPTS.map(function (o, c) { return o + ' ' + plain[c]; }).join(' · ') + '<br><small>ここではどの基準も同じ重さ</small>', 'gray');
      }, wait: 3200 },
      { line: dxAt('# 5. 掛けて足す', '- 合計 ='), say: '各スコアに重みを掛けて足します。勝つのは FlowBoard で <b>' + f2(T0[0]) + '</b>、わずかな差で 2 位の PlanPal は ' + f2(T0[2]) + '.', run: function (a) {
        a.show('dm2-dx-rt dm2-dx-bars'); dxWeights(a, W0, false); dxTotals(a, T0); a.flash('dm2-dx-rt');
        dxCard(a, 'ステップ 5 · 重み付き合計', 'FlowBoard: (30×4 + 25×3 + 30×5 + 15×3) ÷ 100 = <b>' + f2(T0[0]) + '</b>', 'purple');
      }, wait: 3600 },
      { line: dxAt('- 感度分析：', '- 勝者が入れ替わる'), say: 'ここで<b>感度分析</b>です。コストから使いやすさへ 10 ポイント移します。PlanPal は ' + f2(T1[2]) + ' に跳ね上がり、勝者が<b>入れ替わります</b>。', run: function (a) {
        dxWeights(a, W1, true); dxTotals(a, T1); a.show('dm2-dx-flip'); a.flash('dm2-dx-flip');
        dxCard(a, 'ステップ 6 · 感度分析', 'コスト 30 → <b>20</b>、使いやすさ 25 → <b>35</b>。<br>小さく妥当な変更 1 つで逆転する：<b>僅差の判断</b>。', 'amber');
      }, wait: 3800 },
      { line: dxAt('- 直感チェック', '（マトリクスは判断材料'), say: 'つまり本当の論点は<b>重み</b>です。このチームにとって、コストと使いやすさのどちらが重要でしょうか？ そこを話し合ってから決めます。', run: function (a) {
        dxWeights(a, W0, false); dxTotals(a, T0); a.hide('dm2-dx-flip');
        a.add('dm2-dx-h2', 'dm2-win');
        dxCard(a, '直感チェック', '最終候補は FlowBoard と PlanPal の 2 つ。<br>結果がしっくりこないなら、<b>欠けている基準は何か？</b>と問う。', 'green');
      }, wait: 3800 },
      { say: '重みが先、スコアは後。<b>少し揺らしても勝者が変わらない</b>ときだけ、マトリクスを信じましょう。', run: function (a) {
        a.show('dm2-dx-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Expected Value & Probabilistic Thinking ======================= */
  var evCode = [
    '# 期待値（EV）',
    'EV = (確率 × 結果) の総和',
    '（同じ賭けを何度も繰り返せたときの平均の結果）',
    '',
    '# 確率で考える',
    '- 「うまくいくか？」ではなく「どのくらいの確率か？」',
    '- 結果を列挙し、それぞれに確率をつける',
    '- 確率の合計は 100% にする',
    '',
    '# 選択肢 A：今のアプリを改良する',
    '- 90% → +$50k, 10% → +$10k',
    'A の EV = 0.9×50 + 0.1×10 = $46k',
    '',
    '# 選択肢 B：新製品を出す',
    '- 25% → +$300k（ヒット）',
    '- 50% → +$40k（そこそこ）',
    '- 25% → −$100k（失敗）',
    'B の EV = 0.25×300 + 0.5×40 − 0.25×100 = $70k',
    '',
    '# EV は長期的な平均',
    '- 20 回出すと：ヒット 5、そこそこ 10、失敗 5',
    '- でも実際に経験するのは平均ではなく、1 つの結果だけ',
    '',
    '# まず破滅を避ける',
    '- 最悪のケースを乗り切れるか？',
    '- 手元資金 $80k < 損失 $100k → このままではリスクが大きすぎる',
    '',
    '# 情報を買う',
    '- $10k のパイロットで、本格投入の前に失敗を見抜く',
    '- 失敗しそうなら、代わりに A を選ぶ',
    'パイロット付きの B の EV = 0.25×300 + 0.5×40 + 0.25×46 − 10 = $96.5k',
    '- 最悪のケースは −$100k ではなく $0k に'
  ];
  var evAt = finder(evCode, 'expected-value');
  /* outcomes: [chance %, value $k]; EV = sum(p × v) / 100 */
  var OA = [[90, 50], [10, 10]], OB = [[25, 300], [50, 40], [25, -100]];
  var BUFFER = 80, PILOT = 10;
  var ev = function (o) { return sum(o.map(function (x) { return x[0] * x[1]; })) / 100; };
  var EVA = ev(OA), EVB = ev(OB);
  var OBP = [[25, 300], [50, 40], [25, EVA]]; /* with a pilot: a flop is spotted and you do A instead */
  var EVP = ev(OBP) - PILOT;
  /* 20 imagined launches in proportion to the chances */
  var TILES = [];
  OB.forEach(function (o, k) { for (var n = 0; n < o[0] / 5; n++) TILES.push(k); });
  var tileAvg = sum(TILES.map(function (k) { return OB[k][1]; })) / TILES.length;
  var ONE = 17; /* the single launch you actually live through (a flop) */
  if (sum(OA.map(function (o) { return o[0]; })) !== 100 || sum(OB.map(function (o) { return o[0]; })) !== 100 ||
      EVA !== 46 || EVB !== 70 || EVP !== 96.5 || TILES.length !== 20 || tileAvg !== EVB || TILES[ONE] !== 2 ||
      !(-OB[2][1] > BUFFER)) throw new Error('expected-value: data');
  var money = function (v) { return (v < 0 ? '−' : '+') + '$' + Math.abs(v) + 'k'; };
  var LEAF = [[310, 60, 'A', 0], [310, 130, 'A', 1], [310, 220, 'B', 0], [310, 280, 'B', 1], [310, 340, 'B', 2]];
  var leafHtml = function (o) { return '<b>' + o[0] + '%</b><span>' + money(o[1]) + '</span>'; };
  var evCard = function (a, hd, html, t) { a.show('dm2-ev-card'); a.set('dm2-ev-hd', hd); a.text('dm2-ev-tx', html); tone(a, 'dm2-ev-card', t); };
  S.push({
    level: 'mid', id: 'expected-value', title: '期待値と確率的思考', pillar: '不確実性', file: 'expected-value.md',
    tag: '各結果をその<b>確率</b>で重み付けして平均を比べます。そして、最悪のケースを乗り切れない賭けには決して乗りません。',
    code: evCode.join('\n'),
    html: svg(
      wire('dm2-ev-wa', 'M 110 206 L 160 108') + wire('dm2-ev-wb', 'M 110 206 L 160 278') +
      wire('dm2-ev-w0', 'M 270 108 L 310 77') + wire('dm2-ev-w1', 'M 270 108 L 310 147') +
      wire('dm2-ev-w2', 'M 270 278 L 310 237') + wire('dm2-ev-w3', 'M 270 278 L 310 297') + wire('dm2-ev-w4', 'M 270 278 L 310 357')) +
      I('dm2-ev-root', 20, 184, '決める', { w: 90, h: 44, cls: 'dm2-node dm2-sq blue hidden' }) +
      I('dm2-ev-na', 160, 90, 'A · 改良', { w: 110, h: 36, cls: 'dm2-node green hidden' }) +
      I('dm2-ev-nb', 160, 260, 'B · 新製品', { w: 110, h: 36, cls: 'dm2-node purple hidden' }) +
      LEAF.map(function (l, k) {
        var o = (l[2] === 'A' ? OA : OB)[l[3]];
        var t = o[1] < 0 ? 'red' : o[1] >= 100 ? 'green' : 'blue';
        return I('dm2-ev-l' + k, l[0], l[1], leafHtml(o), { w: 150, h: 34, cls: 'dm2-leaf ' + t + ' hidden' });
      }).join('') +
      I('dm2-ev-ta', 160, 134, 'EV ' + money(EVA), { w: 110, cls: 'dm2-tag green hidden' }) +
      I('dm2-ev-tb', 160, 304, 'EV ' + money(EVB), { w: 110, cls: 'dm2-tag purple hidden' }) +
      fig('dm2-ev-mei', 30, 296, 'Mei', 'プロダクトリーダー', 'blue hidden') +
      bub('dm2-ev-bm', 20, 246, 250, 'bl', 'blue') +
      I('dm2-ev-card', 480, 46, '<div class="hd" id="dm2-ev-hd">–</div><div class="dm2-tx" id="dm2-ev-tx"></div>', { w: 300, h: 150, cls: 'card blue hidden' }) +
      I('dm2-ev-tiles', 480, 212, '<div class="hd">20 回出したと想像すると</div><div class="dm2-tiles">' + TILES.map(function (k, n) {
        return '<i id="dm2-ev-x' + n + '" class="' + ['green', 'blue', 'red'][k] + '"></i>';
      }).join('') + '</div><div class="dm2-leg"><span class="green">+300 × 5</span><span class="blue">+40 × 10</span><span class="red">−100 × 5</span></div>' +
        '<div class="dm2-avg" id="dm2-ev-avg">平均 = <b>' + money(tileAvg) + '</b> = EV(B)</div>', { w: 300, cls: 'card gray hidden' }) +
      I('dm2-ev-ruin', 480, 212, '<div class="hd">最悪のケースを乗り切れるか？</div>' +
        '<div class="dm2-brow dm2-wide green"><span>手元資金</span><i><b style="width:' + BUFFER + 'px"></b></i><em>$' + BUFFER + 'k</em></div>' +
        '<div class="dm2-brow dm2-wide red" id="dm2-ev-rw"><span id="dm2-ev-rl">最悪のケース</span><i><b id="dm2-ev-rb" style="width:' + (-OB[2][1]) + 'px"></b></i><em id="dm2-ev-rv">' + money(OB[2][1]) + '</em></div>' +
        '<div class="dm2-verdict red" id="dm2-ev-rx">損失 > 手元資金 → 破滅のリスク</div>', { w: 300, cls: 'card red hidden' }) +
      moral('dm2-ev-moral', '期待値で比べる。ただし、まず最悪のケースを乗り切れるようにする'),
    steps: [
      { line: evAt('# 期待値（EV）', 'EV = (確率 × 結果)', '（同じ賭けを何度も'), say: '<b>期待値</b>とは、起こりうる各結果をその確率で重み付けして足し合わせたものです。何度も繰り返したときの平均の結果です。', run: function (a) {
        a.show('dm2-ev-root dm2-ev-mei');
        talk(a, 'dm2-ev-bm', '今のアプリを改良する？ それとも新しいものを出す？');
        evCard(a, '期待値', 'EV = Σ (確率 × 結果)<br><small>同じ選択を何度も繰り返せたときの平均</small>', 'blue');
      }, wait: 3200 },
      { line: evAt('- 「うまくいくか？」ではなく', '- 結果を列挙し'), say: '「うまくいくか？」と問うのはやめましょう。「それぞれの結果は<b>どのくらいの確率</b>か？」と問い、選択肢を木の形で描きます。', run: function (a) {
        a.hide('dm2-ev-bm'); a.draw('dm2-ev-wa dm2-ev-wb'); a.show('dm2-ev-na dm2-ev-nb');
        evCard(a, '確率で考える', 'イエス / ノーではなく確率で：<br>「ヒットする確率は約 <b>25%</b>」のほうが「うまくいく」より誠実。', 'blue');
      }, wait: 3200 },
      { line: evAt('# 選択肢 A', '- 90% → +$50k', 'A の EV ='), say: '選択肢 A は手堅い改良です。90% の確率で +$50k、10% で +$10k。EV = <b>' + money(EVA) + '</b>.', run: function (a) {
        a.draw('dm2-ev-w0 dm2-ev-w1'); a.show('dm2-ev-l0 dm2-ev-l1');
        a.later(600, function () { a.show('dm2-ev-ta'); a.flash('dm2-ev-ta'); });
        evCard(a, 'EV(A)', '0.9 × 50 + 0.1 × 10<br>= 45 + 1 = <b>$' + EVA + 'k</b>', 'green');
      }, wait: 3200 },
      { line: evAt('# 選択肢 B', '- 25% → +$300k', '- 50% → +$40k', '- 25% → −$100k', '- 確率の合計は'), say: '選択肢 B は新製品です。ヒット、そこそこ、または<b>失敗</b>。確率の合計が 100% になっているか確認します。', run: function (a) {
        a.draw('dm2-ev-w2 dm2-ev-w3 dm2-ev-w4');
        [2, 3, 4].forEach(function (k, n) { a.later(n * 300, function () { a.show('dm2-ev-l' + k); }); });
        evCard(a, '確率のチェック', OB.map(function (o) { return o[0] + '%'; }).join(' + ') + ' = <b>' + sum(OB.map(function (o) { return o[0]; })) + '%</b> ✓<br><small>100% でなければ、抜けている結果がある</small>', 'purple');
      }, wait: 3400 },
      { line: evAt('B の EV ='), say: 'EV(B) = 75 + 20 − 25 = <b>' + money(EVB) + '</b>。平均では、B が A を上回る差は $' + (EVB - EVA) + 'k.', run: function (a) {
        a.show('dm2-ev-tb'); a.flash('dm2-ev-tb'); a.add('dm2-ev-nb', 'glow');
        evCard(a, 'EV(B)', '0.25×300 + 0.5×40 + 0.25×(−100)<br>= 75 + 20 − 25 = <b>$' + EVB + 'k</b><br><small>B: $' + EVB + 'k &gt; A: $' + EVA + 'k</small>', 'purple');
      }, wait: 3400 },
      { line: evAt('# EV は長期的', '- 20 回出すと'), say: '<b>20 回出す</b>ところを想像してください。ヒット 5、そこそこ 10、失敗 5。その平均はちょうど EV と同じ $' + tileAvg + 'k.', run: function (a) {
        a.rm('dm2-ev-nb', 'glow'); a.hide('dm2-ev-ruin'); a.show('dm2-ev-tiles');
        TILES.forEach(function (k, n) { a.rm('dm2-ev-x' + n, 'dm2-dim dm2-one'); });
        a.flash('dm2-ev-avg');
      }, wait: 3400 },
      { line: evAt('- でも実際に経験するのは'), say: 'でも実際に出せるのは 20 回ではなく <b>1 回</b>だけです。今回は失敗するかもしれません。', run: function (a) {
        TILES.forEach(function (k, n) { if (n !== ONE) a.add('dm2-ev-x' + n, 'dm2-dim'); });
        a.add('dm2-ev-x' + ONE, 'dm2-one'); a.add('dm2-ev-l4', 'glow');
      }, wait: 3200 },
      { line: evAt('# まず破滅を避ける', '- 最悪のケースを乗り切れるか', '- 手元資金'), say: 'だからまず問いましょう。最悪のケースを<b>乗り切れる</b>か？ $100k の損失は手元資金の $' + BUFFER + 'k を上回ります。', run: function (a) {
        a.hide('dm2-ev-tiles'); a.show('dm2-ev-ruin'); mood(a, 'dm2-ev-mei', 'sad');
        a.text('dm2-ev-rl', '最悪の場合'); a.text('dm2-ev-rv', money(OB[2][1])); a.css('dm2-ev-rb', 'width', (-OB[2][1]) + 'px');
        tone(a, 'dm2-ev-rw', 'red'); tone(a, 'dm2-ev-rx', 'red'); tone(a, 'dm2-ev-ruin', 'red'); a.text('dm2-ev-rx', '損失 > 手元資金 → 破滅のリスク');
        evCard(a, '破滅を避ける', '悪い結果 1 つで<b>ゲームが終わる</b>なら、EV が高くても意味がない。<br><small>まず生き残り、それから最大化する</small>', 'red');
      }, wait: 3600 },
      { line: evAt('# 情報を買う', '- $10k のパイロット', '- 失敗しそうなら', 'パイロット付きの B の EV', '- 最悪のケースは'), say: '<b>情報</b>を買いましょう。$10k のパイロットで失敗を早めに見抜ければ、A に切り替えられます。EV は <b>$' + EVP + 'k</b> に上がり、最悪のケースは $0k になります。', run: function (a) {
        a.rm('dm2-ev-l4', 'glow'); a.text('dm2-ev-l4', '<b>' + OB[2][0] + '%</b><span>→ A ' + money(EVA) + '</span>'); tone(a, 'dm2-ev-l4', 'amber');
        a.set('dm2-ev-tb', 'EV $' + EVP + 'k'); mood(a, 'dm2-ev-mei', 'hap');
        a.text('dm2-ev-rl', '最悪の場合'); a.text('dm2-ev-rv', '$0k'); a.css('dm2-ev-rb', 'width', '0px');
        tone(a, 'dm2-ev-rw', 'green'); tone(a, 'dm2-ev-rx', 'green'); tone(a, 'dm2-ev-ruin', 'green'); a.text('dm2-ev-rx', '最悪のケース $0k → 乗り切れる');
        evCard(a, 'EV(B + パイロット)', '0.25×300 + 0.5×40 + 0.25×46 − 10<br>= 75 + 20 + 11.5 − 10 = <b>$' + EVP + 'k</b>', 'amber');
      }, wait: 4000 },
      { say: '期待値で比べましょう。ただし、まず最悪のケースを<b>乗り切れる</b>ようにしておくことです。', run: function (a) {
        a.show('dm2-ev-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Second-Order Thinking ======================= */
  var soCode = [
    '# 二次的思考',
    '1 次：すぐに現れる、明らかな効果',
    '2 次：その結果として起きること',
    '問い続ける：「それでどうなる？」',
    '',
    '# アイデア',
    '- チームのリリースが遅い',
    '- 対策：チケットを 1 件クローズするごとにボーナス',
    '',
    '# 1 次（最初の数週間）',
    '- クローズしたチケット数が急増',
    '',
    '# 2 次（その後の数か月）',
    '- タスクを細かく分け、簡単なチケットを選ぶ',
    '- テストが省かれる → バグが増える',
    '',
    '# 3 次（さらに後）',
    '- バグと手戻りが積み上がる',
    '- 実際のデリバリーは以前より遅くなる',
    '',
    '# 他に誰が反応する？',
    '- チーム：数字に合わせて動く',
    '- 顧客：信頼を失う',
    '- 他チーム：手戻りを引き受ける',
    '',
    '# 時間軸で見る',
    '- 今は良く、後で悪い：魅力的な罠',
    '- 今は悪く、後で良い：例）テストへの投資',
    '',
    '# 問うべき質問',
    '- それでどうなる？（3 回問う）',
    '- 他に誰が影響を受け、どう反応するか？',
    '- 10 日後、10 か月後、10 年後にどう見えるか？',
    '- 全員がこれをやったら？'
  ];
  var soAt = finder(soCode, 'second-order-thinking');
  /* delivery index over time (100 = today): plan A = ticket bonus, plan B = invest in testing */
  var WK = [0, 2, 4, 8, 12, 16];
  var PA = [100, 140, 135, 110, 90, 80], PB = [100, 90, 95, 110, 120, 125];
  if (WK.length !== PA.length || PB.length !== PA.length || !(PA[1] > PB[1]) || !(PA[5] < PB[5]) || PA[5] >= 100) throw new Error('second-order-thinking: data');
  var CW = 270, CH = 118, YLO = 70, YHI = 150;
  var cx = function (w) { return Math.round(16 + w / 16 * (CW - 30)); };
  var cy = function (v) { return Math.round(CH - 8 - (v - YLO) / (YHI - YLO) * (CH - 16)); };
  var cpath = function (P) { return P.map(function (v, k) { return (k ? 'L ' : 'M ') + cx(WK[k]) + ' ' + cy(v); }).join(' '); };
  var CHAIN = [
    ['1 次 · 数週間', 'クローズしたチケット <b>+' + (PA[1] - 100) + '%</b>', 'green'],
    ['2 次 · 数か月', 'タスクの細分化、簡単なチケット優先、テスト省略', 'amber'],
    ['3 次 · さらに後', 'バグと手戻りが積み上がる', 'red'],
    ['最終的な影響', '実際のデリバリー <b>−' + (100 - PA[5]) + '%</b>（以前比）', 'red']
  ];
  var CHY = [108, 178, 248, 318];
  var WHO = [['チーム', '数字に合わせる', 'green'], ['顧客', '信頼を失う', 'purple'], ['運用チーム', '手戻りを抱える', 'amber']];
  var soQ = function (a, k) { a.show('dm2-so-q'); a.move('dm2-so-q', 120, CHY[k] - 15); a.flash('dm2-so-q'); };
  S.push({
    level: 'mid', id: 'second-order-thinking', title: '二次的思考', pillar: '影響の連鎖', file: 'second-order.md',
    tag: '最初の効果の先を見ます。「<b>それでどうなる？</b>」、他に誰が反応するか、時間がたつとどう見えるかを問い続けます。',
    code: soCode.join('\n'),
    html:
      I('dm2-so-dec', 20, 46, '<div class="hd" id="dm2-so-dh">課題 · デリバリーが遅い</div><div class="dm2-tx" id="dm2-so-dt">チームのリリースが遅い。</div>', { w: 310, h: 56, cls: 'card blue hidden' }) +
      CHAIN.map(function (c, k) {
        return I('dm2-so-c' + k, 20, CHY[k], '<div class="hd">' + c[0] + '</div><div class="dm2-tx">' + c[1] + '</div>', { w: 310, h: 58, cls: 'card ' + c[2] + ' hidden' });
      }).join('') +
      I('dm2-so-q', 120, 93, 'それでどうなる？', { cls: 'dm2-tag purple hidden' }) +
      fig('dm2-so-dana', 360, 60, 'Dana', 'チームマネージャー', 'blue dm2-mgr hidden') +
      bub('dm2-so-bd', 450, 60, 250, 'bl', 'blue') +
      WHO.map(function (w, k) { return fig('dm2-so-w' + k, 470 + k * 110, 60, w[0], w[1], w[2] + ' hidden'); }).join('') +
      I('dm2-so-qs', 20, 46, '<div class="hd">行動する前の 4 つの質問</div>' +
        ['それでどうなる？ ×3', '他に誰が反応する？', '10 日後 · 10 か月後 · 10 年後は？', '全員がこれをやったら？'].map(function (q, k) {
          return '<div class="dm2-q"><i>' + (k + 1) + '</i>' + q + '</div>';
        }).join(''), { w: 420, cls: 'card purple dm2-qcard hidden' }) +
      I('dm2-so-chart', 470, 206, '<div class="hd">デリバリー速度（100 = 現在）</div>' +
        '<svg class="dm2-chart" viewBox="0 0 ' + CW + ' ' + CH + '" width="' + CW + '" height="' + CH + '" aria-hidden="true">' +
          '<path class="dm2-base" d="M 16 ' + cy(100) + ' L ' + (CW - 14) + ' ' + cy(100) + '"/>' +
          '<path id="dm2-so-pa" class="wire dm2-line red" pathLength="1" d="' + cpath(PA) + '"/>' +
          '<path id="dm2-so-pb" class="wire dm2-line green" pathLength="1" d="' + cpath(PB) + '"/>' +
          WK.map(function (w) { return '<text class="dm2-ax" x="' + cx(w) + '" y="' + CH + '">' + (w === 16 ? '16 週' : w) + '</text>'; }).join('') +
        '</svg><div class="dm2-leg"><span class="red" id="dm2-so-la">チケットごとのボーナス</span><span class="green hidden" id="dm2-so-lb">テストへの投資</span></div>',
        { w: 310, cls: 'card gray hidden' }) +
      moral('dm2-so-moral', '行動する前に「それでどうなる？」を少なくとも 3 回問う'),
    steps: [
      { line: soAt('1 次：', '2 次：', '問い続ける'), say: '<b>一次的</b>思考は明らかな効果で止まります。<b>二次的</b>思考は、その効果の<b>結果として</b>何が起きるかを問います。', run: function (a) {
        a.show('dm2-so-dec dm2-so-dana');
      }, wait: 3000 },
      { line: soAt('- チームのリリースが遅い', '- 対策：'), say: 'Dana のチームはリリースが遅れがちです。Dana の手っ取り早い対策は、<b>チケットを 1 件クローズするごとのボーナス</b>です。', run: function (a) {
        talk(a, 'dm2-so-bd', '簡単な解決策：チケット 1 件クローズごとにボーナス！');
        a.set('dm2-so-dt', '<b>アイデア：</b>チケット 1 件クローズごとにボーナス。');
      }, wait: 3000 },
      { line: soAt('# 1 次', '- クローズしたチケット数が'), say: '1 次の効果（数週間以内）：クローズしたチケットが <b>+' + (PA[1] - 100) + '%</b> 跳ね上がります。成功したように見えます。', run: function (a) {
        a.show('dm2-so-c0'); a.flash('dm2-so-c0'); mood(a, 'dm2-so-dana', 'hap');
        talk(a, 'dm2-so-bd', 'ほら、効いてる！');
      }, wait: 3000 },
      { line: soAt('# 2 次', '- タスクを細かく分け', '- テストが省かれる'), say: '「<b>それでどうなる？</b>」人はタスクを細かく分け、簡単なチケットを選び、テストを省きます。数えられることをするのです。', run: function (a) {
        soQ(a, 1); a.show('dm2-so-c1'); a.flash('dm2-so-c1');
      }, wait: 3200 },
      { line: soAt('# 3 次', '- バグと手戻り', '- 実際のデリバリーは'), say: '「それでどうなる？」バグと手戻りが積み上がり、実際のデリバリーは以前より<b>遅く</b>なってしまいます。', run: function (a) {
        soQ(a, 2); a.show('dm2-so-c2');
        a.later(700, function () { a.show('dm2-so-c3'); a.flash('dm2-so-c3'); });
        mood(a, 'dm2-so-dana', 'sad'); talk(a, 'dm2-so-bd', 'あれ…前より遅くなってる？');
      }, wait: 3600 },
      { line: soAt('# 他に誰が反応する？', '- チーム：', '- 顧客：', '- 他チーム：'), say: '<b>他に誰が反応するか</b>も問いましょう。チームは数字に合わせて動き、顧客は信頼を失い、運用チームは手戻りを引き受けることになります。', run: function (a) {
        a.hide('dm2-so-bd dm2-so-q');
        WHO.forEach(function (w, k) { a.later(k * 300, function () { a.show('dm2-so-w' + k); mood(a, 'dm2-so-w' + k, k ? 'sad' : 'hap'); }); });
      }, wait: 3400 },
      { line: soAt('- 今は良く、後で悪い'), say: '時間軸で見ると様子が逆転します。最初は大きく伸び、その後 <b>' + PA[5] + '</b> まで落ちます。「今は良く、後で悪い」は魅力的な<b>罠</b>です。', run: function (a) {
        a.show('dm2-so-chart'); a.draw('dm2-so-pa');
      }, wait: 3400 },
      { line: soAt('- 今は悪く、後で良い'), say: 'Dana は逆を試します。テストへの投資です。最初は遅くなりますが、その後 <b>' + PB[5] + '</b>（16 週目）に達します。今は悪く、後で良い、です。', run: function (a) {
        WHO.forEach(function (w, k) { a.hide('dm2-so-w' + k); });
        a.draw('dm2-so-pb'); a.show('dm2-so-lb'); mood(a, 'dm2-so-dana', 'hap');
        talk(a, 'dm2-so-bd', '今月は遅くなるけど、この先はずっと速くなる。');
        a.set('dm2-so-dt', '<b>新しい計画：</b>テストに投資する。');
      }, wait: 3600 },
      { line: soAt('- それでどうなる？（', '- 他に誰が影響を受け', '- 10 日後', '- 全員が'), say: '行動する前の 4 つの質問：<b>それでどうなる？</b> 他に誰が反応する？ 10 日後、10 か月後、10 年後にどう見える？ 全員がこれをやったら？', run: function (a) {
        a.hide('dm2-so-dec dm2-so-c0 dm2-so-c1 dm2-so-c2 dm2-so-c3 dm2-so-bd dm2-so-dana'); a.move('dm2-so-chart', 470, 120); a.show('dm2-so-qs'); a.flash('dm2-so-qs');
      }, wait: 4000 },
      { say: '行動する前に「<b>それでどうなる？</b>」を少なくとも 3 回問いましょう。', run: function (a) {
        a.show('dm2-so-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'decision-matrix': {
      facts: [
        ['別名', '重み付きスコアリングモデル、Pugh マトリクス（近い手法）、多基準意思決定分析（MCDA）'],
        ['必須条件', '採点の<b>前に</b>適用する合否のフィルター。重みはつけない'],
        ['重み', '通常は合計 100（または 1.0）。お気に入りに合わせて調整されないよう、採点の前に合意する'],
        ['スコア', '1–5 などの固定の尺度。1、3、5 が何を意味するかを文章で定義しておく'],
        ['合計', '重み × スコアの総和。100 で割ると 1–5 の尺度のまま比べられる'],
        ['感度分析', '重みを 1 つ少しだけ変える。勝者が入れ替わるなら、判断はその重みにかかっている']
      ],
      pitfalls: [
        '採点の後に重みを決め、もともと気に入っていた選択肢を数字で「証明」してしまう。',
        '基準が多すぎる：小さな重みが 12 個もあると、本当に重要なことが埋もれる。',
        '二重計上：「価格」と「総コスト」を別々の基準にする。',
        '見せかけの精度：3.90 対 3.80 を明確な勝ちとみなす。',
        'マトリクスだけに決めさせる。マトリクスは判断材料であり、判断そのものではない。'
      ],
      uses: [
        'ベンダー、ツール、仕入先の選定。',
        '採用：合意した基準で候補者を比較し、バイアスを減らす。',
        '今四半期に予算をつけるプロジェクトの選定。',
        '個人の意思決定：内定、住まい、講座。'
      ],
      interview: [
        { q: 'マトリクスでは選択肢 A が 0.1 差で勝ちました。どうしますか？', a: '引き分けとして扱います。重みの感度分析を行い、欠けている基準を探し、本当に差がある 1～2 個の要因で決めるか、小さく試してみます。' },
        { q: 'なぜ採点の前に重みを合意するのですか？', a: '人はスコアを見ると、お気に入りが勝つように重みを調整しがちです。重みを先に固定すれば、比較が公正に保たれます。' }
      ]
    },
    'expected-value': {
      facts: [
        ['期待値', 'Σ 確率 × 結果。同じ選択を繰り返したときの長期的な平均の結果'],
        ['決定木', '四角は選択、丸は偶然の事象、葉は結果'],
        ['確率', 'すべての結果を網羅し、合計 100% にする。最初は幅（「20–30%」）でもよい'],
        ['破滅のリスク', '損失でゲームが終わる（倒産、チームを失う）なら、EV が高くても避ける'],
        ['情報の価値', '決める前に何かを知ることで EV がどれだけ上がるか。テストやパイロットにかけてよい上限'],
        ['基準率（ベースレート）', '似たものがどのくらいの頻度でうまくいくか（例：似た新製品のうち何件が成功するか）から始めて、調整する']
      ],
      pitfalls: [
        '結果の幅ではなく、「最善の推測」1 つだけを使う。',
        '確率の合計が 100% を超える（または下回る）。',
        '実際に経験するのは平均ではなく 1 つの結果だということを忘れる。',
        '基準率を無視し、「確実なこと」に過信する。',
        '下振れを乗り切れない、一度きりの人生を変える賭けに EV を使う。'
      ],
      uses: [
        '製品の賭け：出す、パイロット、待つ。',
        '保険のような選択の値踏み：追加のコストに見合う保護か？',
        'どの実験を行うかの選択（情報の価値）。',
        '日常の判断：払い戻し可能なチケットは高い値段に見合うか？'
      ],
      interview: [
        { q: '選択肢 X は EV が高いものの、耐えられない損失が出る確率が 10% あります。どうしますか？', a: 'そのままでは選びません。まず下振れを小さくします。パイロット、より小さな第一歩、保険、リスクを分け合うパートナーなどです。そのうえで改めて比較します。' },
        { q: 'データがない確率はどのように見積もりますか？', a: '似たケースの基準率から始め、違う点を考慮して調整し、幅で示します。さらに、比べる前に他の人にも独立して見積もってもらいます。' }
      ]
    },
    'second-order-thinking': {
      facts: [
        ['一次の効果', '行動による直接的で明らかな効果'],
        ['二次の効果', 'その効果がもたらす効果。人やシステムがどう反応するか'],
        ['「それでどうなる？」', 'シンプルな習慣：行動する前に少なくとも 3 回問う'],
        ['セカンドレベル思考', '投資家 Howard Marks の用語。誰もが見る明らかな答えの先まで考えること'],
        ['コブラ効果', '問題をなくすための報酬が、かえってその問題を増やしてしまうこと'],
        ['10/10/10', 'その判断が 10 分後または 10 日後、10 か月後、10 年後にどう見えるかを問う']
      ],
      pitfalls: [
        '最初の 1 週間の結果で変更を評価する。',
        '人はインセンティブに適応し、しばしば想定外の動き方をすることを忘れる。',
        'その場にいないステークホルダーを無視する。',
        '分析麻痺：すべては予測できないので、起こりそうな効果をいくつか選んで注視する。'
      ],
      uses: [
        'インセンティブ、目標、ボーナスの設計。',
        '価格変更（と競合の反応）。',
        'チーム内のルールやプロセスの変更。',
        '技術的な判断：今の近道か、後の保守か。'
      ],
      interview: [
        { q: '経営陣がコードの行数でエンジニアを順位付けしようとしています。どのような二次の効果が予想されますか？', a: 'コピペで長くなったコード、リファクタリングや削除の減少、他の人を助けることの減少、数字のごまかしです。品質とチームワークが低下します。代わりに成果指標とピアレビューを組み合わせることを提案します。' },
        { q: '「今は悪く、後で良い」の例を挙げてください。', a: '技術的負債の返済や自動テストの追加です。1～2 スプリントはデリバリーが遅くなりますが、その後はより速く、より確実になります。' }
      ]
    }
  });
})();
