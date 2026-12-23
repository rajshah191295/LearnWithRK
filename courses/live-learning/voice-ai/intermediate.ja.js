/* Voice AI track — Intermediate (intermediate.js): the voice agent pipeline, latency budgets & streaming,
 * turn-taking & barge-in.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and id prefixed vai-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var note = function (id, x, y, w, tn) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'vai-a-mnote ' + tn + ' hidden' }); };

  var S = [];

  /* ======================= 4. The voice agent pipeline ======================= */
  var VP_LEVELS = [1, 1, 0, 0, 0], VP_NEED = 3;
  var vpVad = function (lv) { return lv.slice(-VP_NEED).every(function (v) { return v === 0; }); };
  var vpLlm = function (text) {
    var n = text.split(' ').filter(function (w) { return /^\d+$/.test(w); });
    return { people: parseInt(n[0], 10), at: n[1] };
  };
  var VP_OK = 'table for 14 at 7', VP_BAD = 'table for 40 at 7';
  var VP_A1 = vpLlm(VP_OK), VP_A2 = vpLlm(VP_BAD);
  if (!vpVad(VP_LEVELS) || vpVad([1, 1, 0, 0]) || VP_A1.people !== 14 || VP_A1.at !== '7' || VP_A2.people !== 40)
    throw new Error('voice-pipeline: data');
  var vpJson = function (x) { return '{"people": ' + x.people + ', "at": "' + x.at + '"}'; };
  var VP_NODES = [
    { ic: '🎤', t: 'マイク', v: '音声フレーム' },
    { ic: '⏸', t: 'VAD', v: 'ターン終了？' },
    { ic: '📝', t: 'STT', v: '音声 → テキスト' },
    { ic: '🧠', t: 'LLM', v: 'テキスト → アクション' },
    { ic: '🗣', t: 'TTS', v: 'テキスト → 音声' },
    { ic: '🔊', t: 'スピーカー', v: '音声を再生' }
  ];
  var VP_X = function (i) { return 20 + i * 128; };
  var vpNodes = ids('vai-a-vp-n', 6), vpOuts = ids('vai-a-vp-o', 6), vpWires = ids('vai-a-vp-w', 5);
  var vpOut = function (a, i, tn, html) { a.show('vai-a-vp-o' + i); tone(a, 'vai-a-vp-o' + i, tn); a.text('vai-a-vp-o' + i + 't', html); };
  /* outputs of one full turn (stage, tone, html) */
  var vpTurn = function (a, act, heard, tn) {
    vpOut(a, 0, 'gray', '“…for <b>fourteen</b> at seven”');
    vpOut(a, 1, 'green', '<span class="vai-a-lv">' + VP_LEVELS.map(function (v) { return '<i class="' + (v ? 'vai-a-on' : '') + '"></i>'; }).join('') + '</span>無音 3 → 終了');
    vpOut(a, 2, tn, '“' + heard + '”');
    vpOut(a, 3, tn, '<code>' + vpJson(act) + '</code>');
    vpOut(a, 4, tn, '“Booked: ' + act.people + ' people.”');
    vpOut(a, 5, tn, '🔊 返答を再生');
  };
  var vpBook = function (a, r, tn, html) { a.show('vai-a-vp-b' + r); tone(a, 'vai-a-vp-b' + r, tn); a.text('vai-a-vp-b' + r + 't', html); };

  S.push({
    level: 'mid', id: 'voice-pipeline', title: '音声エージェントのパイプライン', pillar: 'アーキテクチャ', file: 'agent.py',
    tag: 'ほとんどの音声エージェントは<b>カスケード</b>構成です。発話の終わりを検出し、書き起こし、LLM に判断させ、返答を読み上げます。各段階は前の段階を信頼します。その誤りも含めてです。',
    code: [
      'BOOKINGS = []',
      'def vad(levels, need=3):  # turn over?',
      '    return levels[-need:] == [0] * need',
      'def stt(audio):           # stand-in',
      '    return audio["heard"]',
      'def llm(text):            # stand-in',
      '    n = [w for w in text.split()',
      '         if w.isdigit()]',
      '    return {"people": int(n[0]), "at": n[1]}',
      'def tts(text):            # stand-in',
      '    return "<audio> " + text',
      'def turn(audio):',
      '    if not vad(audio["levels"]):',
      '        return None       # still talking',
      '    act = llm(stt(audio)) # ears -> brain',
      '    BOOKINGS.append(act)  # hands',
      '    say = f"Booked: {act[\'people\']} people."',
      '    return tts(say)       # mouth',
      'ok = {"levels": [1, 1, 0, 0, 0],',
      '      "heard": "table for 14 at 7"}',
      'print(turn(ok))',
      'bad = dict(ok, heard="table for 40 at 7")',
      'print(turn(bad))          # sure & wrong',
      'def confirm(act):         # the fix',
      '    return f"{act[\'people\']} people, right?"'
    ].join('\n'),
    html: svg(range(5).map(function (i) {
      return wire('vai-a-vp-w' + i, 'M' + (VP_X(i) + 114) + ',61 L' + (VP_X(i + 1) - 2) + ',61');
    }).join('')) +
      VP_NODES.map(function (n, i) {
        return I('vai-a-vp-n' + i, VP_X(i), 30, '<div class="vai-a-nt"><span class="vai-a-ic">' + n.ic + '</span><b>' + n.t + '</b></div>' +
          '<div class="vai-a-nv">' + n.v + '</div>', { w: 112, h: 62, cls: 'vai-a-node ' + (i === 3 ? 'purple' : 'blue') + ' hidden' });
      }).join('') +
      range(6).map(function (i) {
        return I('vai-a-vp-o' + i, VP_X(i), 104, '<span id="vai-a-vp-o' + i + 't">–</span>', { w: 112, h: 70, cls: 'vai-a-out gray hidden' });
      }).join('') +
      I('vai-a-vp-who', 20, 190, '<div class="hd">発信者 · Bistro Kumo の予約電話</div><div class="vai-a-say" id="vai-a-vp-wt">–</div>',
        { w: 360, cls: 'card blue hidden' }) +
      I('vai-a-vp-bk', 404, 190, '<div class="hd">予約（ツール）</div>' + range(2).map(function (r) {
        return '<div class="vai-a-brow gray hidden" id="vai-a-vp-b' + r + '"><span id="vai-a-vp-b' + r + 't">–</span></div>';
      }).join(''), { w: 376, cls: 'card purple hidden' }) +
      note('vai-a-vp-note', 20, 306, 760, 'red') +
      I('vai-a-vp-cmp', 20, 190, '<div class="vai-a-cmp">' +
        '<div class="vai-a-col blue"><div class="hd">カスケード：VAD → STT → LLM → TTS</div><ul>' +
        '<li>✓ 途中にテキストがある：ログ、テスト、ガードレールが可能</li><li>✓ どの部品も交換できる（より良い STT、より安い LLM）</li>' +
        '<li>✗ 段階を経るごとに遅延が増える</li><li>✗ 声の調子は書き起こしで失われる</li></ul></div>' +
        '<div class="vai-a-col purple"><div class="hd">speech-to-speech：1 つのモデル</div><ul>' +
        '<li>✓ 遅延が小さく、声の調子や感情も聞き取れる</li><li>✓ より自然な間合い</li>' +
        '<li>✗ 中身の確認、テスト、制御が難しい</li><li>✗ モデルや声の選択肢が少ない</li></ul></div></div>',
        { w: 760, cls: 'hidden' }) +
      moral('vai-a-vp-moral', 398, '耳 → 脳 → 口。誤りは下流へ流れるので、重要なことは確認する'),
    steps: [
      { line: [11, 12, 14, 15, 17], say: 'レストラン <b>Bistro Kumo</b> の予約電話です。エージェントは連鎖構造で、<b>VAD</b>（発信者は話し終えた？）、<b>STT</b>、<b>LLM</b>、そして <b>TTS</b> でスピーカーに返します。', run: function (a) {
        vpNodes.forEach(function (id, i) { a.later(i * 140, function () { a.show(id); }); });
        a.later(800, function () { a.draw(vpWires); });
      }, wait: 3200 },
      { line: [0, 1, 2, 12, 13, 18], say: '発信者が話します。<b>VAD</b> はフレームごとの音量を監視し、<b>無音フレームが 3 つ</b>続くとターンが終わったと判断します。それまで <code>turn()</code> は待機します。', run: function (a) {
        a.show(vpNodes); a.draw(vpWires);
        a.show('vai-a-vp-who'); a.set('vai-a-vp-wt', '“A table for <b>fourteen</b> at seven, please.”');
        vpOut(a, 0, 'gray', '“…for <b>fourteen</b> at seven”');
        a.send('vai-a-vp-n0', 'vai-a-vp-n1', '音声');
        a.later(500, function () { vpOut(a, 1, 'green', '<span class="vai-a-lv">' + VP_LEVELS.map(function (v) { return '<i class="' + (v ? 'vai-a-on' : '') + '"></i>'; }).join('') + '</span>無音 3 → 終了'); });
      }, wait: 3200 },
      { line: [3, 4, 14, 19], say: 'STT が音声をテキストに変換します：<b>“table for 14 at 7”</b>。ここから先、音声を聞き直す段階はありません。あるのはこのテキストだけです。', run: function (a) {
        a.send('vai-a-vp-n1', 'vai-a-vp-n2', '音声');
        a.later(400, function () { vpOut(a, 2, 'blue', '“' + VP_OK + '”'); });
      }, wait: 3000 },
      { line: [5, 6, 7, 8, 14], say: 'LLM はテキストを読み、<b>アクション</b>を埋めます：<code>' + vpJson(VP_A1) + '</code>.', run: function (a) {
        vpOut(a, 2, 'blue', '“' + VP_OK + '”');
        a.send('vai-a-vp-n2', 'vai-a-vp-n3', 'テキスト');
        a.later(400, function () { vpOut(a, 3, 'blue', '<code>' + vpJson(VP_A1) + '</code>'); });
      }, wait: 3000 },
      { line: [9, 10, 15, 16, 17, 20], say: '予約ツールがそれを保存し、TTS が返答を読み上げます：<b>“Booked: 14 people.”</b> これで 1 ターンが完了です。', run: function (a) {
        vpTurn(a, VP_A1, VP_OK, 'blue');
        a.show('vai-a-vp-bk'); vpBook(a, 0, 'green', '✓ ' + VP_A1.people + ' 名 · ' + VP_A1.at + ' pm');
        a.send('vai-a-vp-n3', 'vai-a-vp-n4', '返答');
        a.later(400, function () { a.send('vai-a-vp-n4', 'vai-a-vp-n5', '音声'); });
      }, wait: 3200 },
      { line: [21, 22], say: '別の発信者が同じ言葉を話しますが、雑音の多い回線のため STT は <b>“40”</b> と聞き取ります。LLM は同じように自信満々で <b>40 名</b>の予約を入れます。', run: function (a) {
        vpTurn(a, VP_A2, VP_BAD, 'red');
        a.show('vai-a-vp-bk'); vpBook(a, 0, 'green', '✓ ' + VP_A1.people + ' 名 · ' + VP_A1.at + ' pm');
        vpBook(a, 1, 'red', '✗ ' + VP_A2.people + ' 名 · ' + VP_A2.at + ' pm — 誤り');
        a.add('vai-a-vp-o2', 'shake');
        a.show('vai-a-vp-note'); tone(a, 'vai-a-vp-note', 'red');
        a.text('vai-a-vp-notet', '<b>誤りは下流へ流れます。</b>LLM はテキストしか見ないので、聞き間違いに気付けません。「fourteen」と「forty」は典型的な取り違えです。');
      }, wait: 3600 },
      { line: [23, 24], say: '対策は、実行する前に重要な詳細（数字、名前、日付）を<b>確認</b>することです。エージェントが <b>“40 people, right?”</b> と尋ね、発信者が訂正します。', run: function (a) {
        a.rm('vai-a-vp-o2', 'shake');
        vpTurn(a, VP_A2, VP_BAD, 'red');
        vpOut(a, 4, 'amber', '“' + VP_A2.people + ' people, right?”');
        a.show('vai-a-vp-bk'); vpBook(a, 0, 'green', '✓ ' + VP_A1.people + ' 名 · ' + VP_A1.at + ' pm');
        vpBook(a, 1, 'amber', '⏸ ' + VP_A2.people + '? → 確認まで保留');
        a.set('vai-a-vp-wt', '“No — <b>fourteen</b>. One four.”');
        a.show('vai-a-vp-note'); tone(a, 'vai-a-vp-note', 'green');
        a.text('vai-a-vp-notet', 'STT の信頼度が低いとき、<b>または</b>アクションの影響が大きいときは確認します。数字は 1 桁ずつ読み上げて確認します（“one four”）。');
      }, wait: 3600 },
      { line: [11], say: 'この連鎖が<b>カスケード</b>です。新しい <b>speech-to-speech</b> モデルは、聞くことと答えることを 1 ステップで行います。どちらの設計にもトレードオフがあります。', run: function (a) {
        a.hide('vai-a-vp-who vai-a-vp-bk vai-a-vp-note');
        a.show('vai-a-vp-cmp');
      }, wait: 3800 },
      { line: [14, 23], say: 'どの設計でも、どの段階が誤ったのかを把握し、間違えると代償の大きいことは確認しましょう。', run: function (a) {
        a.show('vai-a-vp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Latency budgets & streaming ======================= */
  var LB_BUDGET = 1000;
  var LB_ROWS = ['vad', 'stt', 'llm', 'tts', 'net'];
  var LB_LABEL = ['無音待ち', '音声 → テキスト', 'LLM の返答', 'テキスト → 音声', 'ネットワーク'];
  var LB_BATCH = [500, 600, 1500, 900, 100];
  var LB_STREAM = [500, 100, 350, 150, 100];
  var LB_TUNED = [300, 100, 350, 150, 80];
  var LB_RUNS = [940, 980, 1010, 960, 2300, 970, 950, 990, 1000, 930];
  var lbSorted = LB_RUNS.slice().sort(function (x, y) { return x - y; });
  var LB_MEDIAN = (lbSorted[4] + lbSorted[5]) / 2, LB_MAX = lbSorted[9], LB_MEAN = sum(LB_RUNS) / LB_RUNS.length;
  var LB_OVER = LB_RUNS.filter(function (v) { return v > LB_BUDGET; }).length;
  if (sum(LB_BATCH) !== 3600 || sum(LB_STREAM) !== 1200 || sum(LB_TUNED) !== 980 || LB_MEDIAN !== 975 || LB_MAX !== 2300 ||
    LB_MEAN !== 1103 || LB_OVER !== 2) throw new Error('latency-budget: data');
  /* chart: x 150..750 is 0..scale ms */
  var LB_X0 = 150, LB_W = 600, LB_Y = function (r) { return 64 + r * 42; };
  var lbStarts = function (plan) { var t = 0; return plan.map(function (d) { var s = t; t += d; return s; }); };
  var lbBars = ids('vai-a-lb-b', 5), lbGhosts = ['vai-a-lb-g2', 'vai-a-lb-g3'];
  /* place bars for a plan on a time scale; ghosts: [start, end] for llm / tts continuation (or null) */
  var lbPlace = function (a, plan, scale, ghosts) {
    var st = lbStarts(plan);
    plan.forEach(function (d, r) {
      var id = 'vai-a-lb-b' + r;
      a.show(id);
      a.css(id, 'left', (LB_X0 + st[r] / scale * LB_W).toFixed(1) + 'px');
      a.css(id, 'width', Math.max(30, d / scale * LB_W).toFixed(1) + 'px');
      a.text(id + 't', String(d));
    });
    lbGhosts.forEach(function (id, k) {
      var g = ghosts && ghosts[k];
      if (!g) { a.hide(id); return; }
      var x1 = Math.min(g[1], scale);
      a.show(id);
      a.css(id, 'left', (LB_X0 + g[0] / scale * LB_W).toFixed(1) + 'px');
      a.css(id, 'width', ((x1 - g[0]) / scale * LB_W).toFixed(1) + 'px');
    });
    range(5).forEach(function (k) { a.text('vai-a-lb-t' + k, comma(scale * k / 4)); });
    a.css('vai-a-lb-bud', 'left', (LB_X0 + LB_BUDGET / scale * LB_W - 1).toFixed(1) + 'px');
    a.css('vai-a-lb-budl', 'left', (LB_X0 + LB_BUDGET / scale * LB_W - 60).toFixed(1) + 'px');
  };
  var lbTotal = function (a, plan, tn) {
    a.show('vai-a-lb-tot'); tone(a, 'vai-a-lb-tot', tn);
    a.set('vai-a-lb-totv', comma(sum(plan)) + ' ms');
  };
  var LB_GHOST = [[950, 2100], [1100, 2400]];

  S.push({
    level: 'mid', id: 'latency-budget', title: 'レイテンシ予算とストリーミング', pillar: 'レイテンシ', file: 'latency.py',
    tag: '音声通話では、約 1 秒の沈黙で故障したように感じられます。<b>発話の終わり</b>から<b>最初の音</b>までの各段階を合計し、<b>ストリーミング</b>を使って段階を順番待ちではなく重ねて動かします。',
    code: [
      'import statistics as st',
      'BUDGET = 1000            # ms to 1st sound',
      'batch = {"vad": 500,     # wait for quiet',
      '         "stt": 600,     # whole clip',
      '         "llm": 1500,    # whole reply',
      '         "tts": 900,     # whole audio',
      '         "net": 100}',
      'total = lambda s: sum(s.values())',
      'print(total(batch))      # 3600',
      'stream = dict(batch, stt=100,  # partials',
      '              llm=350,   # first sentence',
      '              tts=150)   # first chunk',
      'print(total(stream))     # 1200',
      'stream["vad"] = 300      # shorter wait',
      'stream["net"] = 80       # nearer region',
      'print(total(stream))     # 980',
      'print(total(stream) <= BUDGET)  # True',
      'runs = [940, 980, 1010, 960, 2300,',
      '        970, 950, 990, 1000, 930]',
      'print(st.median(runs), max(runs))',
      '# 975.0 2300 -> watch the slow tail'
    ].join('\n'),
    html: svg() +
      I('vai-a-lb-cap', 20, 12, '予算：<b>' + comma(LB_BUDGET) + ' ms</b>（「発信者が話し終える」から「最初の音」まで）', { cls: 'chip blue hidden' }) +
      I('vai-a-lb-tot', 530, 6, '<span>最初の音</span><b id="vai-a-lb-totv">–</b>', { w: 220, cls: 'vai-a-total gray hidden' }) +
      LB_ROWS.map(function (k, r) {
        return I('vai-a-lb-l' + r, 20, LB_Y(r) + 6, LB_LABEL[r], { w: 122, cls: 'label vai-a-right hidden' });
      }).join('') +
      I('vai-a-lb-axis', LB_X0, 274, '', { w: LB_W, h: 2, cls: 'vai-a-axis hidden' }) +
      range(5).map(function (k) {
        return I('vai-a-lb-k' + k, LB_X0 + k * 150 - 30, 280, '<span id="vai-a-lb-t' + k + '">0</span>', { w: 60, cls: 'vai-a-tick hidden' });
      }).join('') +
      I('vai-a-lb-ms', LB_X0 + LB_W - 20, 296, 'ms', { w: 40, cls: 'vai-a-tick hidden' }) +
      lbGhosts.map(function (id, k) {
        return I(id, LB_X0, LB_Y(k + 2), '', { w: 10, h: 28, cls: 'vai-a-ghost ' + (k ? 'green' : 'purple') + ' hidden' });
      }).join('') +
      lbBars.map(function (id, r) {
        var tn = ['gray', 'blue', 'purple', 'green', 'amber'][r];
        return I(id, LB_X0, LB_Y(r), '<b id="' + id + 't">0</b>', { w: 20, h: 28, cls: 'vai-a-bar ' + tn + ' hidden' });
      }).join('') +
      I('vai-a-lb-bud', LB_X0, 58, '', { w: 2, h: 218, cls: 'vai-a-budget hidden' }) +
      I('vai-a-lb-budl', LB_X0, 44, '予算', { w: 120, cls: 'vai-a-budl hidden' }) +
      note('vai-a-lb-note', 20, 312, 456, 'amber') +
      I('vai-a-lb-tail', 488, 304, '<div class="hd">実際の 10 ターン（ms）</div><div class="vai-a-runs">' +
        LB_RUNS.map(function (v) {
          return '<i class="' + (v > LB_BUDGET ? 'red' : 'green') + '" style="height:' + Math.round(v / LB_MAX * 40) + 'px"></i>';
        }).join('') + '</div><div class="vai-a-msmall">中央値 <b>' + LB_MEDIAN + '</b> · 平均 <b>' + comma(LB_MEAN) + '</b> · 最悪 <b>' + comma(LB_MAX) + '</b></div>',
        { w: 292, cls: 'card gray hidden' }) +
      moral('vai-a-lb-moral', 398, '発信者が話し終えた後の間に予算を設け、ストリーミングで段階を重ねる'),
    steps: [
      { line: [1], say: '発信者は、話し終えた後の<b>間</b>で判断します。会話では通常 1 秒足らずで返事をするので、多くのチームは最初の音を約 <b>1 秒</b>以内に出すことを目標にします。', run: function (a) {
        a.show('vai-a-lb-cap vai-a-lb-axis vai-a-lb-ms vai-a-lb-bud vai-a-lb-budl');
        a.show(ids('vai-a-lb-l', 5)); a.show(ids('vai-a-lb-k', 5));
        lbPlace(a, LB_BATCH, 3600, null); a.hide(lbBars);
      }, wait: 3200 },
      { line: [2, 3, 4, 5, 6, 7, 8], say: '単純な方法では、各段階が前の段階の<b>完了</b>を待ちます。無音を待ち、クリップを書き起こし、返答全体を書き、そのすべてを合成すると <b>3,600 ms</b> です。', run: function (a) {
        lbPlace(a, LB_BATCH, 3600, null);
        a.hide(lbBars);
        lbBars.forEach(function (id, r) { a.later(r * 250, function () { a.show(id); }); });
        a.later(1300, function () { lbTotal(a, LB_BATCH, 'red'); });
      }, wait: 3400 },
      { line: [4, 5], say: '最も悪いのは、TTS が LLM の返答<b>全体</b>を待ち、発信者が TTS の音声<b>全体</b>を待つ部分で、合計のうち 2.4 秒を占めます。', run: function (a) {
        lbPlace(a, LB_BATCH, 3600, null); lbTotal(a, LB_BATCH, 'red');
        a.add('vai-a-lb-b2 vai-a-lb-b3', 'glow');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'red');
        a.text('vai-a-lb-notet', 'バッチ = すべての段階が順番待ち。最も遅い段階が完全に終わるまで、発信者には何も届かない。');
      }, wait: 3200 },
      { line: [9], say: '<b>ストリーミング STT</b> は、発信者が話している<b>最中に</b>書き起こします。話し終えたときに残っているのは最後の部分だけで、600 ms ではなく <b>100 ms</b> で済みます。', run: function (a) {
        a.rm('vai-a-lb-b2 vai-a-lb-b3', 'glow');
        lbPlace(a, [500, 100, 1500, 900, 100], 3600, null);
        lbTotal(a, [500, 100, 1500, 900, 100], 'red');
        a.flash('vai-a-lb-b1', 'pulse');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'blue');
        a.text('vai-a-lb-notet', '発話中、部分的な書き起こしが数百 ms ごとに届きます。最後に認識器が確定させるのは、末尾の数語だけです。');
      }, wait: 3200 },
      { line: [10, 11], say: 'LLM はトークンを<b>ストリーミング</b>します。最初の<b>文</b>ができた時点（350 ms）で TTS が始まり、最初の音声チャンクは <b>150 ms</b> で準備できます。残りは発信者が聞いている間もストリーミングが続きます。', run: function (a) {
        lbPlace(a, LB_STREAM, 3600, LB_GHOST);
        lbTotal(a, LB_STREAM, 'amber');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'blue');
        a.text('vai-a-lb-notet', '破線のバー：返答の残りは再生<b>中に</b>生成・読み上げされるので、もう間には加算されません。');
      }, wait: 3600 },
      { line: [12], say: '拡大すると、最初の音は <b>1,200 ms</b> になりました。3 倍速くなりましたが、まだ予算を <b>200 ms</b> 超えています。', run: function (a) {
        lbPlace(a, LB_STREAM, 1500, LB_GHOST);
        lbTotal(a, LB_STREAM, 'amber');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'amber');
        a.text('vai-a-lb-notet', '残る最大の項目は<b>無音待ち</b>そのものです。何もしない 500 ms です。');
      }, wait: 3200 },
      { line: [13, 14, 15, 16], say: '無音待ちを 500 ms から <b>300 ms</b> にし、より近いリージョンから提供します（80 ms）。最初の音は <b>980 ms</b> で、予算内に収まります。', run: function (a) {
        lbPlace(a, LB_TUNED, 1500, [[750, 1500], [900, 1500]]);
        lbTotal(a, LB_TUNED, 'green');
        a.flash('vai-a-lb-b0', 'pulse');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'amber');
        a.text('vai-a-lb-notet', '注意：無音待ちを短くすると、考えるために間を置いた人の<b>話を遮って</b>しまうことがあります。このトレードオフは次のレッスンで扱います。');
      }, wait: 3600 },
      { line: [17, 18, 19, 20], say: '平均値は痛みを隠します。実際の 10 ターンの中央値は <b>975 ms</b> ですが、1 ターンは <b>2,300 ms</b> かかりました。平均だけでなく、段階ごとの p90/p95 を追跡しましょう。', run: function (a) {
        lbPlace(a, LB_TUNED, 1500, [[750, 1500], [900, 1500]]); lbTotal(a, LB_TUNED, 'green');
        a.show('vai-a-lb-note vai-a-lb-tail'); tone(a, 'vai-a-lb-note', 'gray');
        a.text('vai-a-lb-notet', '発信者は遅かったターンを覚えています。 ' + LB_OVER + ' / 10 ターンが予算を超えました。原因を突き止めるため、各段階の時間をログに残しましょう。');
      }, wait: 3800 },
      { line: [1, 9, 13], say: '発話の終わりから最初の音までを測り、すべての段階をストリーミングし、遅いテールを監視する', run: function (a) {
        a.hide('vai-a-lb-note');
        a.show('vai-a-lb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Turn-taking & barge-in ======================= */
  var TT_E = [0.02, 0.30, 0.42, 0.38, 0.35, 0.05, 0.04, 0.03, 0.04, 0.33, 0.40, 0.45,
    0.37, 0.31, 0.03, 0.02, 0.02, 0.03, 0.02, 0.02, 0.02, 0.03, 0.02, 0.02];
  var TT_TH = 0.1;
  /* end_of_turn with a wait that may depend on which pause we are in (seg = speech segments heard so far) */
  var ttEnd = function (waitFor) {
    var heard = false, quiet = 0, seg = 0, prevSpeech = false;
    for (var i = 0; i < TT_E.length; i++) {
      var sp = TT_E[i] > TT_TH;
      if (sp) { if (!prevSpeech) seg++; heard = true; quiet = 0; }
      else if (heard) { quiet++; if (quiet === waitFor(seg)) return i; }
      prevSpeech = sp;
    }
    return null;
  };
  var TT_END3 = ttEnd(function () { return 3; });
  var TT_END6 = ttEnd(function () { return 6; });
  var TT_ENDS = ttEnd(function (seg) { return seg === 1 ? 8 : 3; });   /* "I'd like to" looks unfinished */
  var TT_REPLY = ['Sure,', 'for', 'how', 'many', 'people', 'and', 'what', 'time?'];
  var TT_MIC = [0.02, 0.25, 0.03, 0.02, 0.36, 0.41, 0.40, 0.02];
  var ttSpeak = function (need) {
    var run = 0, runs = [];
    for (var k = 0; k < TT_REPLY.length; k++) {
      run = TT_MIC[k] > TT_TH ? run + 1 : 0; runs.push(run);
      if (run === need) return { stop: k, runs: runs };
    }
    return { stop: null, runs: runs };
  };
  var TT_SP = ttSpeak(2), TT_SP1 = ttSpeak(1);
  var TT_SAID = TT_REPLY.slice(0, TT_SP.stop).join(' ');
  if (TT_E.length !== 24 || TT_END3 !== 7 || TT_END6 !== 19 || TT_ENDS !== 16 || TT_SP.stop !== 5 || TT_SP1.stop !== 1 ||
    TT_SAID !== 'Sure, for how many people') throw new Error('turn-taking: data');

  var TT_X0 = 70, TT_CW = 28, TT_BASE = 236, TT_K = 300;
  var ttBars = ids('vai-a-tt-e', TT_E.length), ttFlags = ids('vai-a-tt-f', TT_E.length);
  var ttWords = ids('vai-a-tt-w', TT_REPLY.length), ttMic = ids('vai-a-tt-m', TT_MIC.length), ttRuns = ids('vai-a-tt-r', TT_MIC.length);
  var TB_X0 = 70, TB_CW = 84, TB_BASE = 236, TB_K = 250;
  var ttPartA = ttBars.concat(ttFlags, ['vai-a-tt-th', 'vai-a-tt-thl', 'vai-a-tt-s0', 'vai-a-tt-s1', 'vai-a-tt-end', 'vai-a-tt-endl',
    'vai-a-tt-x0', 'vai-a-tt-x1', 'vai-a-tt-x2', 'vai-a-tt-res', 'vai-a-tt-heard']);
  var ttPartB = ttWords.concat(ttMic, ttRuns, ['vai-a-tt-lb', 'vai-a-tt-lm', 'vai-a-tt-th2', 'vai-a-tt-stop', 'vai-a-tt-c0', 'vai-a-tt-c1']);
  /* mark the counted quiet frames and the end marker */
  var ttMark = function (a, from, to, end, tn) {
    a.rm(ttBars, 'vai-a-wait');
    for (var i = from; i <= to; i++) a.add('vai-a-tt-e' + i, 'vai-a-wait');
    tone(a, ttBars.filter(function (id, i) { return TT_E[i] <= TT_TH; }), 'gray');
    a.show('vai-a-tt-end vai-a-tt-endl'); tone(a, 'vai-a-tt-end vai-a-tt-endl', tn);
    a.css('vai-a-tt-end', 'left', (TT_X0 + (end + 1) * TT_CW - 1) + 'px');
    a.css('vai-a-tt-endl', 'left', (TT_X0 + (end + 1) * TT_CW - 60) + 'px');
  };
  var ttResult = function (a, tn, head, body, heard) {
    a.show('vai-a-tt-res vai-a-tt-heard'); tone(a, 'vai-a-tt-res', tn);
    a.text('vai-a-tt-rh', head); a.text('vai-a-tt-rt', body);
    a.text('vai-a-tt-ht', heard);
  };
  var ttRunsShow = function (a, upto) {
    ttRuns.forEach(function (id, k) {
      if (k <= upto) { a.show(id); a.text(id, '連続 ' + TT_SP.runs[k]); } else a.hide(id);
    });
  };

  S.push({
    level: 'mid', id: 'turn-taking', title: 'ターンテイキングとバージイン', pillar: '会話', file: 'turns.py',
    tag: '発信者はいつ<b>話し終えた</b>のか、そして<b>割り込んで</b>きたらどうするか。エンドポイント検出は相手の話を遮らずに無音を待ち、バージインは発信者が本当に話し始めた瞬間にボットを止めます。',
    code: [
      'E = [.02, .30, .42, .38, .35, .05,',
      '     .04, .03, .04, .33, .40, .45,',
      '     .37, .31, .03, .02, .02, .03,',
      '     .02, .02, .02, .03, .02, .02]',
      'TH = 0.1                  # speech level',
      'def end_of_turn(E, wait):  # in frames',
      '    heard, quiet = False, 0',
      '    for i, e in enumerate(E):',
      '        if e > TH:',
      '            heard, quiet = True, 0',
      '        elif heard:',
      '            quiet += 1',
      '            if quiet == wait:',
      '                return i',
      'print([end_of_turn(E, w) for w in (3, 6)])',
      'def pick_wait(text):      # looks done?',
      '    return 3 if text.endswith(".") else 8',
      'def speak(words, mic, need=2):',
      '    run = 0',
      '    for k, w in enumerate(words):',
      '        run = run + 1 if mic[k] > TH else 0',
      '        if run == need:   # real barge-in',
      '            return words[:k]  # stop TTS',
      '    return words',
      'history = [" ".join(speak(REPLY, MIC))]'
    ].join('\n'),
    html: svg() +
      I('vai-a-tt-cap', 20, 10, '<span id="vai-a-tt-ct">–</span>', { cls: 'chip blue hidden' }) +
      /* part A: endpointing */
      I('vai-a-tt-s0', TT_X0 + 1 * TT_CW, 52, '“I’d like to…”', { w: 4 * TT_CW, cls: 'vai-a-seg hidden' }) +
      I('vai-a-tt-s1', TT_X0 + 9 * TT_CW, 52, '“…book a table.”', { w: 5 * TT_CW, cls: 'vai-a-seg hidden' }) +
      ttBars.map(function (id, i) {
        var h = Math.round(TT_E[i] * TT_K);
        return I(id, TT_X0 + i * TT_CW + 3, TT_BASE - h, '', { w: TT_CW - 6, h: h, cls: 'vai-a-ebar blue hidden' });
      }).join('') +
      ttFlags.map(function (id, i) {
        return I(id, TT_X0 + i * TT_CW + 3, TT_BASE + 5, '', { w: TT_CW - 6, h: 9, cls: 'vai-a-flag gray hidden' });
      }).join('') +
      I('vai-a-tt-th', TT_X0, TT_BASE - Math.round(TT_TH * TT_K), '', { w: TT_E.length * TT_CW, h: 2, cls: 'vai-a-th hidden' }) +
      I('vai-a-tt-thl', TT_X0 + TT_E.length * TT_CW - 80, TT_BASE - Math.round(TT_TH * TT_K) - 18, 'TH = 0.1', { w: 80, cls: 'vai-a-thl hidden' }) +
      [0, 10, 20].map(function (f, k) {
        return I('vai-a-tt-x' + k, TT_X0 + f * TT_CW - 20, TT_BASE + 18, (f / 10) + ' s', { w: 40, cls: 'vai-a-tick hidden' });
      }).join('') +
      I('vai-a-tt-end', TT_X0, 74, '', { w: 3, h: 180, cls: 'vai-a-endm red hidden' }) +
      I('vai-a-tt-endl', TT_X0, 80, 'ターン終了', { w: 120, cls: 'vai-a-endl red hidden' }) +
      I('vai-a-tt-res', 20, 282, '<div class="hd" id="vai-a-tt-rh">–</div><div class="vai-a-mtxt" id="vai-a-tt-rt">–</div>', { w: 470, cls: 'card gray hidden' }) +
      I('vai-a-tt-heard', 510, 282, '<div class="hd">ボットが聞いた内容</div><div class="vai-a-mtxt" id="vai-a-tt-ht">–</div>', { w: 270, cls: 'card blue hidden' }) +
      /* part B: barge-in */
      I('vai-a-tt-lb', 14, 64, 'ボットの発話', { w: 52, cls: 'label hidden' }) +
      I('vai-a-tt-lm', 14, 190, '発信者のマイク', { w: 52, cls: 'label vai-a-wrap hidden' }) +
      ttWords.map(function (id, k) {
        return I(id, TB_X0 + k * TB_CW + 3, 56, TT_REPLY[k], { w: TB_CW - 6, h: 34, cls: 'vai-a-word2 purple hidden' });
      }).join('') +
      ttMic.map(function (id, k) {
        var h = Math.round(TT_MIC[k] * TB_K);
        return I(id, TB_X0 + k * TB_CW + 22, TB_BASE - h, '', { w: TB_CW - 44, h: h, cls: 'vai-a-ebar ' + (TT_MIC[k] > TT_TH ? 'blue' : 'gray') + ' hidden' });
      }).join('') +
      ttRuns.map(function (id, k) {
        return I(id, TB_X0 + k * TB_CW, TB_BASE + 6, 'run 0', { w: TB_CW, cls: 'vai-a-tick hidden' });
      }).join('') +
      I('vai-a-tt-th2', TB_X0, TB_BASE - Math.round(TT_TH * TB_K), '', { w: TT_REPLY.length * TB_CW, h: 2, cls: 'vai-a-th hidden' }) +
      I('vai-a-tt-stop', TB_X0 + TT_SP.stop * TB_CW - 1, 46, '', { w: 3, h: 214, cls: 'vai-a-endm red hidden' }) +
      I('vai-a-tt-c0', TB_X0 + 1 * TB_CW + 4, 102, '発信者：“mm-hm”', { w: TB_CW + 30, cls: 'vai-a-seg hidden' }) +
      I('vai-a-tt-c1', TB_X0 + 4 * TB_CW + 4, 102, '発信者：“Just two of us…”', { w: 2 * TB_CW + 40, cls: 'vai-a-seg hidden' }) +
      I('vai-a-tt-hist', 20, 282, '<div class="hd">次のターンで LLM に送る履歴</div><div class="vai-a-mtxt" id="vai-a-tt-hit">–</div>', { w: 470, cls: 'card green hidden' }) +
      note('vai-a-tt-note', 510, 282, 270, 'amber') +
      moral('vai-a-tt-moral', 398, '礼儀正しく十分に待ち、相手を尊重してすばやく止まる'),
    steps: [
      { line: [0, 1, 2, 3], say: '発信者が途中で考える間を置きながら “I’d like to… book a table.” と言います。これは <b>100 ms</b> ごとのフレームの音量です。', run: function (a) {
        a.hide(ttPartB.concat(['vai-a-tt-hist', 'vai-a-tt-note']));
        a.show('vai-a-tt-cap'); a.text('vai-a-tt-ct', 'ここでは 1 フレーム = <b>100 ms</b>（実際の VAD は 10–30 ms のフレームを使用）');
        a.show(ttBars); a.show('vai-a-tt-x0 vai-a-tt-x1 vai-a-tt-x2');
      }, wait: 3000 },
      { line: [4, 7, 8, 9], say: '<b>TH = 0.1</b> より大きいフレームを発話とみなします（緑）。これが単純な<b>音声区間検出器</b>（VAD）です。', run: function (a) {
        a.show(ttBars); a.show('vai-a-tt-th vai-a-tt-thl vai-a-tt-s0 vai-a-tt-s1');
        a.show(ttFlags);
        ttFlags.forEach(function (id, i) { tone(a, id, TT_E[i] > TT_TH ? 'green' : 'gray'); });
        ttBars.forEach(function (id, i) { tone(a, id, TT_E[i] > TT_TH ? 'blue' : 'gray'); });
      }, wait: 3000 },
      { line: [5, 10, 11, 12, 13, 14], say: 'ルール：<b>無音フレームが 3 つ</b>（300 ms）続いたらターン終了。発火するのはフレーム <b>' + TT_END3 + '</b> で、考えている間の真っ最中です。ボットが割り込んでしまいます。', run: function (a) {
        ttMark(a, 5, TT_END3, TT_END3, 'red');
        ttResult(a, 'red', '待機 = 3 フレーム → 終了フレーム ' + TT_END3, '✗ 話を遮りました。ボットは文の途中で答えてしまいます：“Sorry, like to what?”', '“I’d like to”');
      }, wait: 3400 },
      { line: [12, 14], say: '代わりに <b>6 フレーム</b>待つと、途中の間ではターンが終わらなくなり、終了はフレーム <b>' + TT_END6 + '</b> になります。しかし、すべての返答の前に <b>600 ms</b> の空白が入るようになります。', run: function (a) {
        ttMark(a, 14, TT_END6, TT_END6, 'amber');
        ttResult(a, 'amber', '待機 = 6 フレーム → 終了フレーム ' + TT_END6, '✓ 文全体を聞けたが、すべてのターンに 600 ms の待ちが加わる。1 秒の予算の半分以上', '“I’d like to book a table.”');
      }, wait: 3400 },
      { line: [15, 16], say: 'より賢い方法：<b>言葉</b>も見ます。“I’d like to” は途中に聞こえるので長めに待ち、“…book a table.” は言い終えたように聞こえるので 3 フレームで十分です。終了はフレーム <b>' + TT_ENDS + '</b>。', run: function (a) {
        ttMark(a, 14, TT_ENDS, TT_ENDS, 'green');
        ttResult(a, 'green', '意味的エンドポイント検出 → 終了フレーム ' + TT_ENDS, '✓ 間は保たれ（“like to” の後は 8 待機）、終わりは素早い（“table.” の後は 3 待機）。', '“I’d like to book a table.”');
      }, wait: 3600 },
      { line: [17, 18, 19], say: '今度は逆方向です。ボットが返答を 1 語ずつ話している間も、発信者のマイクは音を拾い続けています。これが<b>バージイン</b>です。', run: function (a) {
        a.hide(ttPartA);
        a.text('vai-a-tt-ct', 'ボットが話す · 発信者のマイクはオンのまま');
        a.show('vai-a-tt-lb vai-a-tt-lm vai-a-tt-th2');
        a.show(ttWords); a.rm(ttWords, 'vai-a-cut vai-a-now'); a.show(ttMic); a.hide('vai-a-tt-c0 vai-a-tt-c1');
        ttRunsShow(a, -1);
      }, wait: 3200 },
      { line: [20], say: '“for” の最中に、発信者が “mm-hm” と言います。大きな音のフレームは 1 つだけ：<b>run = 1</b>。これは割り込みではなく<b>相づち</b>（「聞いていますよ」）なので、話し続けます。', run: function (a) {
        a.rm(ttWords, 'vai-a-cut vai-a-now'); ttRunsShow(a, 3);
        a.add('vai-a-tt-w1', 'vai-a-now'); a.show('vai-a-tt-c0'); a.hide('vai-a-tt-c1');
        a.show('vai-a-tt-note'); tone(a, 'vai-a-tt-note', 'green');
        a.text('vai-a-tt-notet', 'ボットが話している間の “mm-hm”、“okay”、“right” は、たいてい<b>続けて</b>という意味です。そのたびに止まると落ち着きなく感じられます。');
      }, wait: 3400 },
      { line: [20, 21, 22], say: '“people” のところで発信者が本当に話し始めます：<b>大きな音のフレームが 2 つ</b>連続。バージインです。TTS はすぐに止まり、“and what time?” は再生されません。', run: function (a) {
        a.rm('vai-a-tt-w1', 'vai-a-now'); ttRunsShow(a, TT_SP.stop);
        a.show('vai-a-tt-stop vai-a-tt-c0 vai-a-tt-c1');
        for (var k = TT_SP.stop; k < TT_REPLY.length; k++) a.add('vai-a-tt-w' + k, 'vai-a-cut');
        a.show('vai-a-tt-note'); tone(a, 'vai-a-tt-note', 'amber');
        a.text('vai-a-tt-notet', 'マイクにはボット自身の声も入ります。まず<b>エコーキャンセル</b>でそれを取り除かないと、ボットが自分自身に割り込んでしまいます。');
      }, wait: 3600 },
      { line: [22, 24], say: '履歴には、発信者が<b>実際に聞いた</b>部分だけを保存します。そうしないと、LLM はすでに時刻を尋ねたと思い込みます。', run: function (a) {
        a.show('vai-a-tt-stop'); ttRunsShow(a, TT_SP.stop);
        for (var k = TT_SP.stop; k < TT_REPLY.length; k++) a.add('vai-a-tt-w' + k, 'vai-a-cut');
        a.show('vai-a-tt-hist'); a.set('vai-a-tt-hit', 'ボット：“<b>' + TT_SAID + '</b>” <i>（中断）</i>');
      }, wait: 3400 },
      { line: [5, 15, 17], say: '音声エージェントがどれだけ人間らしく感じられるかは、どの単一モデルよりも、エンドポイント検出とバージインで決まる', run: function (a) {
        a.hide('vai-a-tt-note');
        a.show('vai-a-tt-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'voice-pipeline': {
      facts: [
        ['カスケード', 'VAD → ストリーミング STT → LLM（ツール付き）→ TTS。すべての段階の間にテキストがある'],
        ['Speech-to-speech', '1 つのモデルが音声を受け取り音声を返す。遅延が小さく声の調子も保たれるが、中身を確認しにくい'],
        ['トランスポート', 'ブラウザやアプリは通常 WebRTC や WebSocket で音声をストリーミングする。電話はテレフォニープロバイダー経由で 8 kHz で届く'],
        ['誤りの累積', 'STT が重要な単語を 20 語に 1 語誤り、LLM の正答率が 95% なら、ターン全体が正しいのは約 90% にとどまる']
      ],
      pitfalls: [
        '数字、名前、金額を発信者に読み上げて確認せずに、LLM に実行させること。',
        'LLM が出力したマークダウン、リスト、URL をそのまま TTS に送ること。返答は耳で聞くために書き直しましょう：短い文で、記号は使わない。',
        '最終的な返答だけをログに残すこと。どの段階で失敗したか分かるよう、ターンごとに音声、書き起こし、LLM のアクション、TTS のテキストを残しましょう。'
      ],
      uses: [
        'レストランやクリニックの予約、注文状況の確認、予約のリマインダー。',
        '人が引き継ぐ前に詳細を聞き取るコールセンターの一次受付。',
        '画面を使えない車載アシスタントやハンズフリーアシスタント。'
      ],
      interview: [
        { q: 'カスケードと speech-to-speech、どう選びますか？', a: 'ログ、テスト、ガードレール、ツール呼び出し、部品の交換といった制御が必要ならカスケードです。自然な間合いと声の調子が最も重要で、タスクのリスクが低いなら speech-to-speech です。多くのプロダクトは両者を組み合わせます。例えば speech-to-speech に、ツールとログ用のテキストのサイドチャネルを加えます。' },
        { q: 'STT の誤りが誤ったアクションにつながるのを、どう防ぎますか？', a: 'STT の信頼度を使い、影響の大きいスロットや不確かなスロット（金額、日付、名前）を確認し、数字は 1 桁ずつ読み上げ、アクションを業務ルールで検証します（30 席のレストランに 40 名の予約は怪しいと判断できます）。' },
        { q: '各ターンで何をログに残しますか？', a: '段階ごとのタイムスタンプ、音声、信頼度付きの書き起こし、LLM の入力とアクション、TTS のテキスト、そして発信者が割り込んだかどうかです。これで、どの失敗もどの段階で起きたかを追跡できます。' }
      ]
    },

    'latency-budget': {
      facts: [
        ['測定するもの', '発信者の発話が終わってから、返答の最初の音が聞こえるまでの時間。返答全体の時間ではない'],
        ['一般的なステージ', 'エンドポイントの待ち時間、最終的な STT、LLM が最初の文を出すまでの時間、TTS が最初のチャンクを出すまでの時間、往復のネットワーク'],
        ['人間同士の間', '会話の研究によると、ターン間の典型的な間は数百ミリ秒。長い沈黙は通話が切れたように感じられる'],
        ['ストリーミング', '各段階が部分的な出力（部分的な書き起こし、トークン、音声チャンク）を次に渡すので、段階が重なり合う']
      ],
      pitfalls: [
        '平均だけを測ること。発信者の記憶に残るのは p95 と最悪のターンです。',
        'レイテンシを稼ぐために無音待ちを削り、発信者の話を遮ってしまうこと。ターンテイキングと合わせて調整しましょう。',
        'コールドスタート、ツール呼び出し、リトライを忘れること。遅いデータベース検索が 1 回あるだけで、予算全体を使い切ってしまうことがあります。'
      ],
      uses: [
        'どこに労力をかけるかの判断：まず予算の中で最も大きいバーから。',
        'モデルとリージョンの選定：最初の文にはより速く小さな LLM を、サーバーは発信者の近くに。',
        '避けられない待ち時間を、すぐに話す短い応答（「確認しますね」）で隠すこと。'
      ],
      interview: [
        { q: '音声エージェントの応答時間を 3 秒から 1 秒未満に短縮するにはどうしますか？', a: 'まず各段階を測定します。次に STT をストリーミングし、LLM の最初の文で TTS を開始し、音声をストリーミングで出力し、エンドポイントの待ちを短く賢くし、最初の返答には高速なモデルを使い、計算資源をユーザーの近くに移し、コールドスタートをなくします。' },
        { q: '文単位のチャンク分割が TTS に役立つのはなぜですか？', a: 'TTS は自然な韻律のためにある程度の文脈を必要とするので、トークンごとには話せません。しかし返答全体は必要ありません。文はちょうどよい単位で、音声を早く始められ、しかも自然に聞こえます。' },
        { q: '平均ではなく p95 を追跡するのはなぜですか？', a: 'ごく一部の非常に遅いターンは良好な平均に隠れてしまいますが、そのどれもが壊れた通話のように感じられます。段階ごとの p95 を見れば、それがどのくらいの頻度で起き、どの段階が原因かが分かります。' }
      ]
    },

    'turn-taking': {
      facts: [
        ['VAD', '音声区間検出（Voice Activity Detection）：フレームごとに発話か非発話かを判定する。単純なエネルギーのルールから小さなニューラルモデルまで'],
        ['エンドポイント検出', 'ターンが終わったと判断すること。無音タイムアウトに、言葉が言い終えたように聞こえるかを判定するモデルを組み合わせることが多い'],
        ['バージイン', '発信者が話し始めたら TTS を止め、返答のうち再生されなかった部分を破棄すること'],
        ['エコーキャンセル', 'ボット自身の音声をマイク信号から除去し、バージインが誤って発動しないようにする']
      ],
      pitfalls: [
        '全員に同じ固定の無音タイムアウトを使うこと。ゆっくり話す人は遮られ、速く話す人は待たされます。',
        'あらゆる音を割り込みとして扱うこと。咳、“mm-hm”、背景のテレビの音で、ボットが文の途中で止まってしまいます。',
        'バージインの後も返答全体を履歴に残すこと。LLM は、発信者が聞いていない内容まで聞いたと思い込んでしまいます。'
      ],
      uses: [
        '人がシステムの発話にかぶせて話す、電話エージェント、キオスク端末、車載アシスタント。',
        'いつ聞き取りをやめるかを判断する音声入力アプリ。',
        '誰がいつ話しているかを検出する会議ツール。'
      ],
      interview: [
        { q: '長い遅延を加えずに、ユーザーの話を遮らないようにするにはどうしますか？', a: '短い無音タイムアウトに、部分的な書き起こしの意味的なチェックを組み合わせます。言葉が途中に聞こえる（“I’d like to…”）ときは長めに待ち、言い終えたように聞こえるときはすぐに終了します。実際の通話データで調整します。' },
        { q: '相づちと本当の割り込みをどう見分けますか？', a: '発話が最低限の時間（例：数百 ms）続くことを条件にし、言葉（“mm-hm”、“okay”）を確認し、エコーキャンセルでボット自身の声を数えないようにします。' },
        { q: 'バージインの後、会話の状態はどうする必要がありますか？', a: 'TTS とキューにある音声をすべて止め、必要に応じて LLM の生成を取り消すか維持し、返答のうち実際に再生された部分だけを保存して、次のターンが正しい文脈を持てるようにします。' }
      ]
    }
  });
})();
