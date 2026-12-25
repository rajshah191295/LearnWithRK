/* Psychology Basics track: Foundations (level 'core'): perception, memory, attention.
 * Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it shows, looked up by their full text with a finder (it throws if a line is missing).
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the
 * same picture as playback. Every number on stage comes from the fixed data at the top of each lesson,
 * with a check that throws if it drifts. Every class and id starts with psy1- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not medical advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* fm('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };

  var S = [];

  /* ======================= 1. Seeing Is Interpreting ======================= */
  var pcCode = [
    '# 見ることは解釈すること',
    '知覚 = 感じ取る + 意味づける',
    '脳は「最善の推測」を組み立てる',
    '',
    '# ボトムアップ',
    '- 生の信号：光、輪郭、音',
    '',
    '# トップダウン',
    '- 予想と文脈が見え方を形づくる',
    '',
    '# 文脈効果',
    '- 同じ形が、文字の間では B と読める',
    '- …数字の間では 13 と読める',
    '',
    '# ゲシュタルトのまとまり',
    '- 近接：近いものはひとまとまりに見える',
    '- 類同：似たものはひとまとまりに見える',
    '',
    '# なぜ大切か',
    '- 同じものでも人によって見え方が違う',
    '- 行動する前に自分の推測を確かめる'
  ];
  var pcAt = finder(pcCode, 'perception');
  /* 12 dots: 3 rows x 4 columns; proximity pulls the columns into 2 pairs */
  var ROWS = 3, COLS = 4, GX = [470, 540, 610, 680], PX = [470, 506, 644, 680], GY = [104, 160, 216];
  var NDOT = ROWS * COLS, PAIRS = COLS / 2;
  if (NDOT !== 12 || PAIRS !== 2 || GX.length !== COLS || PX.length !== COLS) throw new Error('perception: data');
  var dot = function (k) { return I('psy1-pc-d' + k, GX[k % COLS], GY[Math.floor(k / COLS)], '', { cls: 'psy1-dot gray hidden' }); };
  var GLYPH = '<svg viewBox="0 0 48 64" class="psy1-glyph" aria-hidden="true"><path d="M8 6 L8 58"/>' +
    '<path d="M17 6 Q42 6 42 18 Q42 30 22 31 Q44 32 44 45 Q44 58 17 58"/></svg>';
  S.push({
    level: 'core', id: 'perception', title: '見ることは解釈すること', pillar: '知覚', file: 'perception.md',
    tag: '脳は世界を記録するのではなく、信号と予想から<b>最善の推測</b>を作ります。',
    code: pcCode.join('\n'),
    html:
      svg(wire('psy1-pc-w1', 'M 184 70 L 226 70') + wire('psy1-pc-w2', 'M 226 104 L 184 104')) +
      I('psy1-pc-eye', 30, 40, '<div class="hd">感覚</div><div class="psy1-sm">光、輪郭、音</div>', { w: 150, cls: 'card blue hidden' }) +
      I('psy1-pc-brain', 230, 40, '<div class="hd">脳</div><div class="psy1-sm">最善の推測を作る</div>', { w: 150, cls: 'card purple hidden' }) +
      I('psy1-pc-bu', 30, 140, 'ボトムアップ：データが入る', { cls: 'chip blue hidden' }) +
      I('psy1-pc-td', 226, 140, 'トップダウン：予想', { cls: 'chip purple hidden' }) +
      I('psy1-pc-box', 30, 186, '', { w: 350, h: 196, cls: 'card gray hidden' }) +
      I('psy1-pc-q', 46, 198, 'これは何？', { cls: 'chip gray hidden' }) +
      I('psy1-pc-a', 128, 260, 'A', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-c', 262, 260, 'C', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-n12', 186, 196, '12', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-n14', 186, 324, '14', { cls: 'psy1-ch hidden' }) +
      I('psy1-pc-g', 188, 258, GLYPH, { w: 48, cls: 'hidden' }) +
      I('psy1-pc-read', 46, 336, '', { cls: 'chip gray hidden' }) +
      I('psy1-pc-gc', 420, 40, '<div class="hd">ゲシュタルトのまとまり</div>', { w: 360, h: 250, cls: 'card gray hidden' }) +
      range(NDOT).map(dot).join('') +
      I('psy1-pc-gcap', 440, 250, '', { w: 320, cls: 'psy1-cap hidden' }) +
      I('psy1-pc-p1', 420, 306, '文章を読む Aya：「B」', { cls: 'chip blue hidden' }) +
      I('psy1-pc-p2', 420, 346, '価格を読む Ken：「13」', { cls: 'chip amber hidden' }) +
      moral('psy1-pc-moral', '見えているのは推測。行動の前に確かめよう'),
    steps: [
      { line: pcAt('# 見ることは解釈すること', '知覚 = 感じ取る + 意味づける', '脳は「最善の推測」を組み立てる'), say: '<b>知覚</b>には 2 つの段階があります。感覚が信号を拾い、脳がそれを<b>最善の推測</b>に変えます。', run: function (a) {
        a.show('psy1-pc-eye psy1-pc-brain');
      }, wait: 3400 },
      { line: pcAt('# ボトムアップ', '- 生の信号：光、輪郭、音'), say: '<b>ボトムアップ</b>：光や輪郭などの生の信号が、感覚から脳へ届きます。', run: function (a) {
        a.draw('psy1-pc-w1'); a.show('psy1-pc-bu'); a.send('psy1-pc-eye', 'psy1-pc-brain', '輪郭');
      }, wait: 3200 },
      { line: pcAt('# トップダウン', '- 予想と文脈が見え方を形づくる'), say: '<b>トップダウン</b>：予想や文脈が逆向きに流れ、見え方を形づくります。', run: function (a) {
        a.draw('psy1-pc-w2'); a.show('psy1-pc-td'); a.send('psy1-pc-brain', 'psy1-pc-eye', '予想', 'ok');
      }, wait: 3200 },
      { line: pcAt('# 文脈効果'), say: 'この形だけを見てください。文字でしょうか、数字でしょうか。信号だけでは決まりません。', run: function (a) {
        a.show('psy1-pc-box psy1-pc-q psy1-pc-g');
      }, wait: 3200 },
      { line: pcAt('- 同じ形が、文字の間では B と読める'), say: '横に <b>A</b> と <b>C</b> を置くと、ほとんどの人が <b>B</b> と読みます。', run: function (a) {
        a.hide('psy1-pc-q'); a.show('psy1-pc-a psy1-pc-c psy1-pc-read');
        a.text('psy1-pc-read', '読み方：B'); tone(a, 'psy1-pc-read', 'blue'); a.flash('psy1-pc-read');
      }, wait: 3400 },
      { line: pcAt('- …数字の間では 13 と読める'), say: '今度は上に <b>12</b>、下に <b>14</b> を置きます。同じピクセルが <b>13</b> と読めます。文脈のしわざです。', run: function (a) {
        a.add('psy1-pc-a psy1-pc-c', 'dim'); a.show('psy1-pc-n12 psy1-pc-n14');
        a.text('psy1-pc-read', '読み方：13'); tone(a, 'psy1-pc-read', 'amber'); a.flash('psy1-pc-read psy1-pc-g');
      }, wait: 3600 },
      { line: pcAt('# ゲシュタルトのまとまり', '- 近接：近いものはひとまとまりに見える'), say: fm('脳はまとめて見ることもします。{0} 個の点を、列が 2 つずつ組になるよう動かすと、<b>{1} つのグループ</b>に見えます。これが近接です。', NDOT, PAIRS), run: function (a) {
        a.show('psy1-pc-gc psy1-pc-gcap ' + ids('psy1-pc-d', NDOT));
        range(NDOT).forEach(function (k) { a.move('psy1-pc-d' + k, PX[k % COLS], GY[Math.floor(k / COLS)]); });
        a.text('psy1-pc-gcap', fm('近接：列のペアが {0} 組', PAIRS));
      }, wait: 3600 },
      { line: pcAt('- 類同：似たものはひとまとまりに見える'), say: fm('もう一度等間隔に戻して行ごとに色を変えると、<b>{0} 本の行</b>に見えます。類同が勝ちます。', ROWS), run: function (a) {
        range(NDOT).forEach(function (k) {
          var r = Math.floor(k / COLS);
          a.move('psy1-pc-d' + k, GX[k % COLS], GY[r]); tone(a, 'psy1-pc-d' + k, ['blue', 'amber', 'purple'][r]);
        });
        a.text('psy1-pc-gcap', fm('類同：色分けした行が {0} 本', ROWS));
      }, wait: 3600 },
      { line: pcAt('# なぜ大切か', '- 同じものでも人によって見え方が違う', '- 行動する前に自分の推測を確かめる'), say: '職場でも、Aya と Ken は同じグラフを見て違うことを読み取ります。行動する前に<b>自分の推測を確かめましょう</b>。', run: function (a) {
        a.show('psy1-pc-p1 psy1-pc-p2'); a.flash('psy1-pc-p1 psy1-pc-p2');
      }, wait: 3600 },
      { say: '見えているのは<b>最善の推測</b>。行動の前に確かめましょう。', run: function (a) {
        a.show('psy1-pc-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. How Memory Works ======================= */
  var mmCode = [
    '# 記憶のしくみ',
    '3 つの貯蔵庫と 3 つのプロセス',
    '',
    '# 3 つの貯蔵庫',
    '- 感覚記憶：1 秒ほど、またはそれ以下',
    '- ワーキングメモリ：少しの項目を数秒間',
    '- 長期記憶：大きく、長く続く',
    '',
    '# ワーキングメモリは小さい',
    '- 一度に約 4 チャンク（最近の推定）',
    '- チャンク化：項目を意味のある単位にまとめる',
    '',
    '# 符号化と検索',
    '- 符号化：注意と意味づけ',
    '- 検索：記憶から取り出すこと',
    '',
    '# 忘却曲線',
    '- 復習しないと、最初に急に思い出せなくなる',
    '- 間隔をあけた想起：復習のたびに低下がゆるやかに'
  ];
  var mmAt = finder(mmCode, 'memory-model');
  var SENSE = ['K', '7', 'R', 'M', '2', 'T'], KEEP = [1, 4];
  var DIGITS = '08044172390', CHUNKS = ['080', '4417', '2390'], SLOTS = 4;
  if (DIGITS.length !== 11 || CHUNKS.join('') !== DIGITS || CHUNKS.length > SLOTS || DIGITS.length <= SLOTS) throw new Error('memory-model: data');
  /* illustrative forgetting model: recall = e^(-t/S); each review resets recall and multiplies S */
  var S0 = 3, MULT = 2.5, REVIEWS = [1, 3, 7, 14], DAYS = 30;
  var rNone = function (t) { return Math.exp(-t / S0); };
  var rSpaced = function (t) { var last = 0, s = S0; REVIEWS.forEach(function (r) { if (t >= r) { last = r; s *= MULT; } }); return Math.exp(-(t - last) / s); };
  var pctR = function (v) { return Math.round(v * 100); };
  var END_NONE = pctR(rNone(DAYS)), END_SP = pctR(rSpaced(DAYS)), D7 = pctR(rNone(7));
  if (END_NONE !== 0 || END_SP !== 87 || D7 !== 10) throw new Error('memory-model: curve drifted');
  var CX0 = 50, CW = 640, CY0 = 22, CH = 112;
  var cx = function (t) { return (CX0 + t / DAYS * CW).toFixed(1); };
  var cy = function (r) { return (CY0 + (1 - r) * CH).toFixed(1); };
  var curve = function (f, spaced) {
    var d = 'M ' + cx(0) + ' ' + cy(1);
    for (var t = 0.25; t <= DAYS + 0.001; t += 0.25) {
      if (spaced && REVIEWS.indexOf(t) >= 0) d += ' L ' + cx(t) + ' ' + cy(f(t - 0.001));
      d += ' L ' + cx(t) + ' ' + cy(f(t));
    }
    return d;
  };
  var CHART = '<svg class="psy1-chart" viewBox="0 0 760 150" aria-hidden="true">' +
    '<path class="psy1-axis" d="M ' + CX0 + ' ' + CY0 + ' L ' + CX0 + ' ' + (CY0 + CH) + ' L ' + (CX0 + CW) + ' ' + (CY0 + CH) + '"/>' +
    '<text x="' + (CX0 - 8) + '" y="' + (CY0 + 4) + '" text-anchor="end">100%</text><text x="' + (CX0 - 8) + '" y="' + (CY0 + CH) + '" text-anchor="end">0</text>' +
    [0, 7, 14, 30].map(function (t) { return '<text x="' + cx(t) + '" y="' + (CY0 + CH + 15) + '" text-anchor="middle">' + fm('{0} 日目', t) + '</text>'; }).join('') +
    '<path id="psy1-mm-l0" class="wire psy1-l-red" pathLength="1" d="' + curve(rNone, false) + '"/>' +
    '<path id="psy1-mm-l1" class="wire psy1-l-green" pathLength="1" d="' + curve(rSpaced, true) + '"/>' +
    REVIEWS.map(function (r, k) { return '<circle id="psy1-mm-r' + k + '" class="psy1-rev hidden" cx="' + cx(r) + '" cy="' + cy(1) + '" r="4.5"/>'; }).join('') +
    '</svg>';
  S.push({
    level: 'core', id: 'memory-model', title: '記憶のしくみ', pillar: '記憶', file: 'memory.md',
    tag: '記憶は 3 つの貯蔵庫と 3 つのステップでできています。<b>チャンク化</b>と<b>間隔をあけた復習</b>で、その限界とうまく付き合えます。',
    code: mmCode.join('\n'),
    html:
      svg(wire('psy1-mm-w1', 'M 222 98 L 286 98') + wire('psy1-mm-w2', 'M 512 98 L 576 98') + wire('psy1-mm-w3', 'M 640 168 Q 545 196 450 168')) +
      I('psy1-mm-sen', 20, 40, '<div class="hd">感覚記憶</div><div class="psy1-sm">約 1 秒</div><div class="psy1-row">' +
        SENSE.map(function (c, k) { return '<span class="psy1-tok hidden" id="psy1-mm-t' + k + '">' + c + '</span>'; }).join('') + '</div>', { w: 200, h: 126, cls: 'card gray hidden' }) +
      I('psy1-mm-wm', 290, 40, '<div class="hd">ワーキングメモリ</div><div class="psy1-sm">少しの項目を数秒</div><div class="psy1-row">' +
        range(SLOTS).map(function (k) { return '<span class="psy1-slot" id="psy1-mm-s' + k + '"></span>'; }).join('') + '</div>', { w: 220, h: 126, cls: 'card blue hidden' }) +
      I('psy1-mm-ltm', 580, 40, '<div class="hd">長期記憶</div><div class="psy1-sm">事実、技能、出来事</div><div class="psy1-sm" id="psy1-mm-lt">大きく、長く続く</div>', { w: 200, h: 126, cls: 'card purple hidden' }) +
      I('psy1-mm-num', 290, 178, '', { cls: 'chip red hidden' }) +
      I('psy1-mm-enc', 596, 178, '符号化：意味づけ', { cls: 'chip purple hidden' }) +
      I('psy1-mm-ret', 388, 206, '検索', { cls: 'chip green hidden' }) +
      I('psy1-mm-cc', 20, 234, '<div class="hd">ある事実の想起率（説明用モデル）</div>' + CHART, { w: 760, h: 160, cls: 'card gray hidden' }) +
      I('psy1-mm-e0', 548, 310, fm('復習なし：{1} 日目に {0}%', END_NONE, DAYS), { cls: 'chip red hidden' }) +
      I('psy1-mm-e1', 548, 342, fm('復習 4 回：{1} 日目に {0}%', END_SP, DAYS), { cls: 'chip green hidden' }) +
      moral('psy1-mm-moral', 'まとめて保ち、思い出して残す'),
    steps: [
      { line: mmAt('# 記憶のしくみ', '3 つの貯蔵庫と 3 つのプロセス', '# 3 つの貯蔵庫'), say: '記憶のシンプルなモデルには<b>3 つの貯蔵庫</b>があり、容量も保持時間もそれぞれ違います。', run: function (a) {
        a.show('psy1-mm-sen psy1-mm-wm psy1-mm-ltm');
      }, wait: 3200 },
      { line: mmAt('- 感覚記憶：1 秒ほど、またはそれ以下'), say: '<b>感覚記憶</b>は見聞きしたほぼすべてを保ちますが、1 秒ほどしか持ちません。', run: function (a) {
        a.show(ids('psy1-mm-t', SENSE.length)); a.flash('psy1-mm-sen');
      }, wait: 3200 },
      { line: mmAt('- ワーキングメモリ：少しの項目を数秒間'), say: fm('<b>注意を向けた</b>ものだけが先へ進みます。ここでは {1} 個の信号のうち {0} 個がワーキングメモリに届き、残りは消えます。', KEEP.length, SENSE.length), run: function (a) {
        a.draw('psy1-mm-w1');
        range(SENSE.length).forEach(function (k) { if (KEEP.indexOf(k) < 0) a.add('psy1-mm-t' + k, 'dim'); });
        KEEP.forEach(function (k, j) { a.text('psy1-mm-s' + j, SENSE[k]); a.add('psy1-mm-s' + j, 'psy1-full'); });
        a.send('psy1-mm-sen', 'psy1-mm-wm', SENSE[KEEP[0]]);
      }, wait: 3600 },
      { line: mmAt('# ワーキングメモリは小さい', '- 一度に約 4 チャンク（最近の推定）'), say: fm('ワーキングメモリに入るのは約 <b>{0} チャンク</b>です。{1} 桁の電話番号を 1 桁ずつでは入りきりません。', SLOTS, DIGITS.length), run: function (a) {
        a.text('psy1-mm-num', fm('{0}：{1} 項目 &gt; {2} 枠', DIGITS, DIGITS.length, SLOTS)); a.show('psy1-mm-num'); a.flash('psy1-mm-num', 'shake');
        range(SLOTS).forEach(function (k) { a.text('psy1-mm-s' + k, DIGITS[k]); a.add('psy1-mm-s' + k, 'psy1-full'); });
        tone(a, 'psy1-mm-wm', 'red');
      }, wait: 3600 },
      { line: mmAt('- チャンク化：項目を意味のある単位にまとめる'), say: fm('<b>チャンク化</b>で数字を意味のある {0} つのかたまりにまとめます。これで収まり、枠が 1 つ余ります。', CHUNKS.length), run: function (a) {
        range(SLOTS).forEach(function (k) { a.text('psy1-mm-s' + k, CHUNKS[k] || ''); if (!CHUNKS[k]) a.rm('psy1-mm-s' + k, 'psy1-full'); });
        a.text('psy1-mm-num', fm('{0}：{1} チャンク', CHUNKS.join('-'), CHUNKS.length)); tone(a, 'psy1-mm-num', 'green'); tone(a, 'psy1-mm-wm', 'blue');
      }, wait: 3600 },
      { line: mmAt('# 符号化と検索', '- 符号化：注意と意味づけ'), say: '<b>符号化</b>で長期記憶に移します。「歯医者の番号」のように意味と結びつけると定着します。', run: function (a) {
        a.draw('psy1-mm-w2'); a.show('psy1-mm-enc'); a.send('psy1-mm-wm', 'psy1-mm-ltm', '意味');
        a.text('psy1-mm-lt', '保存：歯医者の番号');
      }, wait: 3600 },
      { line: mmAt('- 検索：記憶から取り出すこと'), say: '<b>検索</b>は、必要なときにワーキングメモリへ呼び戻すことです。思い出せるたびに記憶は強くなります。', run: function (a) {
        a.draw('psy1-mm-w3'); a.show('psy1-mm-ret'); a.send('psy1-mm-ltm', 'psy1-mm-wm', '想起', 'ok');
      }, wait: 3400 },
      { line: mmAt('# 忘却曲線', '- 復習しないと、最初に急に思い出せなくなる'), say: fm('復習しないと想起率は<b>最初に急に</b>下がります。このモデルでは 7 日目に {0}%、{2} 日目に {1}% です。', D7, END_NONE, DAYS), run: function (a) {
        a.show('psy1-mm-cc psy1-mm-e0'); a.draw('psy1-mm-l0');
      }, wait: 3800 },
      { line: mmAt('- 間隔をあけた想起：復習のたびに低下がゆるやかに'), say: fm('{0}、{1}、{2}、{3} 日目に復習します。思い出すたびに低下がゆるやかになり、{4} 日目は <b>{5}%</b> です。', REVIEWS[0], REVIEWS[1], REVIEWS[2], REVIEWS[3], DAYS, END_SP), run: function (a) {
        a.draw('psy1-mm-l1'); a.show(ids('psy1-mm-r', REVIEWS.length) + ' psy1-mm-e1');
      }, wait: 4000 },
      { say: '<b>まとめて</b>保ち、<b>思い出して</b>残しましょう。', run: function (a) {
        a.show('psy1-mm-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Attention Is a Spotlight ======================= */
  var atCode = [
    '# 注意はスポットライト',
    '届く情報のうち、処理できるのはごく一部',
    '',
    '# 選択的注意',
    '- 1 つの流れに集中し、残りはふるい落とす',
    '- 自分の名前は、それでも割り込んでくる',
    '',
    '# 非注意性盲目',
    '- 作業に夢中だと、予想外のものを見落とす',
    '- 有名な研究：パスを数えてゴリラの着ぐるみを見逃す',
    '',
    '# マルチタスクは切り替え',
    '- 心は 2 つを同時ではなく、交互に処理している',
    '- 切り替えのたびに時間がかかり、ミスが増える',
    '',
    '# 集中を守る',
    '- メッセージはまとめて処理し、難しい作業は 1 つずつ'
  ];
  var atAt = finder(atCode, 'attention');
  var FIELD = ['メール通知', '車の音', 'レポート', 'チャット', 'コーヒー', '電話', 'ラジオ', 'プリンター', '雨の音'];
  var FOCUS = 2;
  var FXY = function (k) { return [36 + (k % 3) * 120, 76 + Math.floor(k / 3) * 54]; };
  /* example switching cost: two 30-minute tasks, swapped every 5 minutes, 1 minute lost per switch */
  var TASK = 30, SLICE = 5, COST = 1, PXM = 4.4;
  var blocks = 2 * TASK / SLICE, switches = blocks - 1, total = 2 * TASK + switches * COST, extra = total - 2 * TASK;
  var PASSES = 15;
  if (blocks !== 12 || switches !== 11 || total !== 71 || FIELD.length !== 9) throw new Error('attention: data');
  var seg = function (cls, min) { return '<i class="' + cls + '" style="width:' + (min * PXM).toFixed(1) + 'px"></i>'; };
  var mixBar = range(blocks).map(function (k) { return seg(k % 2 ? 'psy1-tb' : 'psy1-ta', SLICE) + (k < blocks - 1 ? seg('psy1-tx', COST) : ''); }).join('');
  S.push({
    level: 'core', id: 'attention', title: '注意はスポットライト', pillar: '注意', file: 'attention.md',
    tag: '注意は狭い<b>スポットライト</b>です。外にあるものは見落とされやすく、向け直すにはコストがかかります。',
    code: atCode.join('\n'),
    html:
      I('psy1-at-fc', 20, 40, '<div class="hd" id="psy1-at-fh">周りのすべて</div>', { w: 380, h: 220, cls: 'card gray hidden' }) +
      I('psy1-at-spot', FXY(FOCUS)[0] - 24, FXY(FOCUS)[1] - 24, '', { w: 132, h: 76, cls: 'psy1-spot hidden' }) +
      FIELD.map(function (t, k) { return I('psy1-at-f' + k, FXY(k)[0], FXY(k)[1], t, { cls: 'chip gray hidden' }); }).join('') +
      I('psy1-at-name', 244, 222, '「…Yui さん、今いい？」', { cls: 'chip amber hidden' }) +
      I('psy1-at-cnt', 60, 120, fm('数えたパス：{0}', PASSES), { cls: 'psy1-big hidden' }) +
      I('psy1-at-gor', 30, 186, '🦍', { cls: 'psy1-gor slow hidden' }) +
      I('psy1-at-stat', 40, 270, '有名な研究：約半数が見逃した', { cls: 'chip red hidden' }) +
      I('psy1-at-tc', 420, 40, '<div class="hd">30 分の作業が 2 つ</div>' +
        '<div class="psy1-tl hidden" id="psy1-at-b0"><span>1 つずつ</span><div class="psy1-bar">' + seg('psy1-ta', TASK) + seg('psy1-tb', TASK) + '</div><b>' + fm('{0} 分', 2 * TASK) + '</b></div>' +
        '<div class="psy1-tl hidden" id="psy1-at-b1"><span>5 分ごとに切り替え</span><div class="psy1-bar">' + mixBar + '</div><b>' + fm('{0} 分', total) + '</b></div>' +
        '<div class="psy1-key"><i class="psy1-ta"></i>作業 A <i class="psy1-tb"></i>作業 B <i class="psy1-tx"></i>切り替えコスト</div>',
        { w: 360, h: 200, cls: 'card gray hidden' }) +
      I('psy1-at-ex', 420, 260, fm('切り替え {0} 回：+{1} 分、ミスも増える', switches, extra), { cls: 'chip red hidden' }) +
      I('psy1-at-tip', 20, 330, '<span class="chip green">メッセージはまとめて</span> <span class="chip green">通知オフ</span> <span class="chip green">難しい作業は 1 つ</span>', { w: 560, cls: 'hidden' }) +
      moral('psy1-at-moral', 'スポットライトは意図して向け、そこに保とう'),
    steps: [
      { line: atAt('# 注意はスポットライト', '届く情報のうち、処理できるのはごく一部'), say: '音、画面、人。すべてが同時に届きます。でも<b>処理できるのはごく一部</b>です。', run: function (a) {
        a.show('psy1-at-fc ' + ids('psy1-at-f', FIELD.length));
      }, wait: 3200 },
      { line: atAt('# 選択的注意', '- 1 つの流れに集中し、残りはふるい落とす'), say: '<b>選択的注意</b>はスポットライトのようなものです。Yui がレポートに集中すると、ほかは薄れていきます。', run: function (a) {
        a.show('psy1-at-spot');
        range(FIELD.length).forEach(function (k) { if (k !== FOCUS) a.add('psy1-at-f' + k, 'dim'); });
        tone(a, 'psy1-at-f' + FOCUS, 'blue');
      }, wait: 3400 },
      { line: atAt('- 自分の名前は、それでも割り込んでくる'), say: 'それでも割り込むものがあります。近くの会話に出てきた<b>自分の名前</b>などです。「カクテルパーティー効果」と呼ばれます。', run: function (a) {
        a.show('psy1-at-name'); a.flash('psy1-at-name', 'shake');
      }, wait: 3400 },
      { line: atAt('# 非注意性盲目', '- 作業に夢中だと、予想外のものを見落とす'), say: '新しい課題：球技のパスを数えます。カウントが増えていく…その間に、何か変なものが横切ります。', run: function (a) {
        a.hide('psy1-at-spot psy1-at-name ' + ids('psy1-at-f', FIELD.length));
        a.text('psy1-at-fh', '課題：パスを数える'); a.show('psy1-at-cnt psy1-at-gor');
        a.move('psy1-at-gor', 330, 186);
      }, wait: 3600 },
      { line: atAt('- 有名な研究：パスを数えてゴリラの着ぐるみを見逃す'), say: '1999 年の有名な研究では、パスを数えていた人の約<b>半数</b>が、ゴリラの着ぐるみの人に気づきませんでした。', run: function (a) {
        a.add('psy1-at-gor', 'dim'); a.show('psy1-at-stat');
      }, wait: 3800 },
      { line: atAt('# マルチタスクは切り替え'), say: fm('今度は {0} 分の作業が 2 つ。1 つずつ順に進めれば <b>{1} 分</b>です。', TASK, 2 * TASK), run: function (a) {
        a.show('psy1-at-tc psy1-at-b0');
      }, wait: 3400 },
      { line: atAt('- 心は 2 つを同時ではなく、交互に処理している'), say: fm('「マルチタスク」の正体は<b>切り替え</b>です。{0} 分ごとに交代すると、ブロックが {1} 個、切り替えが {2} 回になります。', SLICE, blocks, switches), run: function (a) {
        a.show('psy1-at-b1'); a.flash('psy1-at-b1');
      }, wait: 3600 },
      { line: atAt('- 切り替えのたびに時間がかかり、ミスが増える'), say: fm('切り替え 1 回に約 {0} 分かかるとすると（例としての数字）、同じ作業に <b>{1} 分</b>かかり、ミスも増えます。', COST, total), run: function (a) {
        a.show('psy1-at-ex'); a.flash('psy1-at-ex');
      }, wait: 3800 },
      { line: atAt('# 集中を守る', '- メッセージはまとめて処理し、難しい作業は 1 つずつ'), say: '集中を守るには、メッセージは<b>まとめて</b>処理し、通知を切り、難しい作業は 1 つずつ進めます。', run: function (a) {
        a.show('psy1-at-tip');
      }, wait: 3400 },
      { say: '<b>スポットライト</b>は意図して向け、そこに保ちましょう。', run: function (a) {
        a.show('psy1-at-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'perception': {
      facts: [['感覚', '信号を拾うこと：目に入る光、肌に感じる圧力'], ['知覚', '信号を整理・解釈して、物や意味にすること'], ['ボトムアップ処理', '生の特徴から積み上げて像を作ること'], ['トップダウン処理', '知識・予想・文脈が知覚を導くこと'], ['ゲシュタルト原理', 'まとまりの法則：近接、類同、閉合、連続']],
      pitfalls: ['グラフ・メール・表情の第一印象を、推測ではなく事実として扱う。', '誰もが自分と同じものを見ていると思い込む。文脈も経験も人それぞれ。', '無関係な項目を近くに並べた画面を作り、ユーザーが誤ってまとめて捉える。'],
      uses: ['UI デザイン：関連する操作は近くに置き、見た目をそろえる。', 'データのグラフ：軸と文脈を明記し、読み手が推測で穴を埋めないようにする。', '目撃証言やインシデント報告：「何が起きたと思うか」ではなく「何を見たか」を聞く。'],
      interview: [{ q: 'ボトムアップ処理とトップダウン処理の違いは？', a: 'ボトムアップは感覚の生の特徴から知覚を組み立て、トップダウンは予想・知識・文脈を使って解釈します。実際の知覚は両方の組み合わせで、だから同じ形が B にも 13 にも読めます。' }]
    },
    'memory-model': {
      facts: [['ワーキングメモリ', 'いま考えていることを置いておく、小さく短命な作業場'], ['チャンク', '単語やなじみの数字のまとまりなど、意味のある単位'], ['容量', '古い推定は「7 ± 2」項目（Miller, 1956）。最近の研究では約 4 チャンク'], ['忘却曲線', '学習直後に急に忘れ、その後はゆっくりになる（Ebbinghaus）'], ['テスト効果', '記憶から思い出すほうが、読み返すより記憶が強くなる']],
      pitfalls: ['ノートを読み返して「わかった」と感じる。見覚えがあることと思い出せることは違う。', '間隔をあけずに、前の晩に全部詰め込む。', '長い手順のリストを、一度に頭で覚えさせる。'],
      uses: ['復習の間隔を毎回のばしていくフラッシュカードアプリ。', 'オンボーディング：1 回に少しのチャンクを教え、翌日に練習する。', '手順を短い番号付きのまとまりで書く。'],
      interview: [{ q: '新しいチームメンバーに複雑なプロセスを覚えてもらうには？', a: '名前の付いた少数の段階に分け、それぞれを既に知っていることと結びつけます。文書を読み返してもらうのではなく、1 日後と 1 週間後に記憶から思い出してもらいます。' }]
    },
    'attention': {
      facts: [['選択的注意', '1 つの情報源に集中し、他をふるい落とすこと'], ['カクテルパーティー効果', '聞き流していた会話の中の自分の名前に気づくこと'], ['非注意性盲目', '注意が作業に向いているため、見えているものに気づかないこと'], ['タスク切り替え', '作業の間を行き来すると時間がかかり、ミスが増えること'], ['変化盲', '特に短い中断の間に起きた場面の変化を見落とすこと']],
      pitfalls: ['自分はマルチタスクが得意だと信じる。多くの人が過大評価している。', '重要なアラートを多数の小さなアラートに埋もれさせ、すべて無視される。', '30 分の空きだらけの日に、集中が必要な作業を入れる。'],
      uses: ['安全：はっきりした警報を 1 つ、人がすでに見ている場所に置く。', 'カレンダーに集中ブロックを入れ、チャットを「応答不可」にする。', '1 項目の見落としが高くつく作業のチェックリスト。'],
      interview: [{ q: '「マルチタスク」が集中作業の問題になるのはなぜ？', a: '負荷の高い作業では、心は 2 つを同時に処理するのではなく切り替えています。切り替えのたびに文脈の読み込み直しで時間がかかりミスが増えるので、まとめて処理し 1 つずつ進めるほうが同じ作業を早く終えられます。' }]
    }
  });
})();
