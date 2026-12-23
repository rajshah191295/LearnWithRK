/* Fine-Tuning track — Foundations: prompt / RAG / fine-tune, preparing training data, the SFT loop.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed ftn-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'ftn-a-note amber hidden' }); };
  var setNote = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var field = function (id, label) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">–</b></div>'; };

  var S = [];

  /* ======================= 1. Prompt, RAG or fine-tune? ======================= */
  /* [short name, what the team needs, facts change?, prompt-only accuracy, labelled examples] */
  var WF_NEEDS = [
    ['prices', '今週の価格表をもとに回答する', true, 0.62, 0],
    ['json', '固定 3 項目の JSON で返答する', false, 0.96, 40],
    ['tags', 'チケットを 40 カテゴリに分類する', false, 0.71, 2400],
    ['legal', '社内の書き方で契約書を要約する', false, 0.58, 60]
  ];
  var WF_TARGET = 0.90, WF_MIN_EX = 500;
  var WF_OUT = [['RAG', 'blue'], ['プロンプト', 'green'], ['ファインチューニング', 'purple'], ['さらに多くのデータ', 'amber']];
  var wfChoose = function (n) { if (n[2]) return 0; if (n[3] >= WF_TARGET) return 1; if (n[4] >= WF_MIN_EX) return 2; return 3; };
  var WF_RES = WF_NEEDS.map(wfChoose);
  var WF_CALLS = 300000, WF_P = 0.50, WF_PFT = 1.00, WF_TRAIN = 40;
  var WF_FEW = WF_CALLS * 2000 / 1e6 * WF_P;
  var WF_FT_RUN = WF_CALLS * 200 / 1e6 * WF_PFT;
  var WF_FT = WF_FT_RUN + WF_TRAIN;
  if (WF_RES.join() !== '0,1,2,3' || WF_FEW !== 300 || WF_FT_RUN !== 60 || WF_FT !== 100) throw new Error('when-finetune: data');
  var wfRows = ids('ftn-a-wf-n', 4), wfQs = ids('ftn-a-wf-q', 3), wfOuts = ids('ftn-a-wf-o', 4);
  var wfTree = wfQs.concat(wfOuts, ['ftn-a-wf-yn', 'ftn-a-wf-w0', 'ftn-a-wf-w1', 'ftn-a-wf-w2', 'ftn-a-wf-w3', 'ftn-a-wf-w4', 'ftn-a-wf-w5']);
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  /* upto: how many needs are decided; sum: show all results with no highlight */
  var wfShow = function (a, upto, sum) {
    a.show(wfRows); a.show(wfTree); a.draw(wfTree.slice(-6));
    a.hide('ftn-a-wf-cost');
    var act = sum ? -1 : upto - 1, o = act >= 0 ? WF_RES[act] : -1;
    wfRows.forEach(function (id, i) {
      a.rm(id, 'glow dim');
      if (i < upto) { tone(a, id, WF_OUT[WF_RES[i]][1]); a.text(id + 'r', WF_OUT[WF_RES[i]][0]); }
      else { tone(a, id, 'gray'); a.text(id + 'r', '–'); }
    });
    if (act >= 0) a.add(wfRows[act], 'glow');
    wfQs.forEach(function (id, q) { tone(a, id, o >= 0 && q <= Math.min(o, 2) ? 'amber' : 'gray'); });
    wfOuts.forEach(function (id, k) {
      a.rm(id, 'glow dim');
      if (o >= 0) a.add(id, k === o ? 'glow' : 'dim');
    });
  };
  var wfCost = function (a, ft) {
    a.hide(wfTree); a.rm(wfTree.slice(-6), 'drawn'); a.show('ftn-a-wf-cost');
    a.css('ftn-a-wf-c0b', 'width', Math.round(WF_FEW / WF_FEW * 100) + '%');
    a.text('ftn-a-wf-c0v', '$' + WF_FEW);
    if (ft) { a.show('ftn-a-wf-c1'); a.css('ftn-a-wf-c1b', 'width', Math.round(WF_FT / WF_FEW * 100) + '%'); a.text('ftn-a-wf-c1v', '$' + WF_FT); }
    else { a.hide('ftn-a-wf-c1'); a.css('ftn-a-wf-c1b', 'width', '0%'); a.text('ftn-a-wf-c1v', '–'); }
  };

  S.push({
    level: 'core', id: 'when-finetune', title: 'プロンプト、RAG、ファインチューニングのどれ？', pillar: '選択', file: 'choose.py',
    tag: 'モデルを業務に合わせる方法は 3 つあります。<b>プロンプト</b>が最も安く、<b>RAG</b> は変化する事実を取り込み、<b>ファインチューニング</b>は多くの例から安定した振る舞いを教えます。',
    code: [
      '# (facts change?, prompt acc, examples)',
      'NEEDS = {',
      '    "prices": (True,  0.62, 0),',
      '    "json":   (False, 0.96, 40),',
      '    "tags":   (False, 0.71, 2400),',
      '    "legal":  (False, 0.58, 60),',
      '}',
      'def choose(fresh, acc, ex, target=0.90):',
      '    if fresh:             # facts change',
      '        return "RAG"',
      '    if acc >= target:     # good enough',
      '        return "prompt"',
      '    if ex >= 500:         # enough data',
      '        return "fine-tune"',
      '    return "collect data first"',
      'for name, need in NEEDS.items():',
      '    print(name, "->", choose(*need))',
      '# monthly cost for "tags", 300k calls',
      'CALLS, PRICE, PRICE_FT = 300_000, 0.50, 1.00',
      'few_shot = CALLS * 2000 / 1e6 * PRICE',
      'tuned = CALLS * 200 / 1e6 * PRICE_FT + 40',
      'print(few_shot, tuned)   # 300.0 100.0'
    ].join('\n'),
    html: svg(
      wire('ftn-a-wf-w0', 'M640,81 L664,81', { cls: 'ftn-a-arr' }) +
      wire('ftn-a-wf-w1', 'M535,106 L535,134', { cls: 'ftn-a-arr' }) +
      wire('ftn-a-wf-w2', 'M640,161 L664,161', { cls: 'ftn-a-arr' }) +
      wire('ftn-a-wf-w3', 'M535,186 L535,214', { cls: 'ftn-a-arr' }) +
      wire('ftn-a-wf-w4', 'M640,241 L664,241', { cls: 'ftn-a-arr' }) +
      wire('ftn-a-wf-w5', 'M535,266 L535,294', { cls: 'ftn-a-arr' })
    ) +
      I('ftn-a-wf-h', 20, 14, 'ShopCo サポートチーム · <b>ニーズ 4 件</b> · 目標 <b>' + pct(WF_TARGET) + '</b>', { cls: 'ftn-a-lbl hidden' }) +
      WF_NEEDS.map(function (n, i) {
        return I('ftn-a-wf-n' + i, 20, 48 + i * 68, '<b class="ftn-a-tagn">' + n[0] + '</b><div class="ftn-a-rt"><span>' + n[1] + '</span>' +
          '<small>' + (n[2] ? '変わる' : '安定') + ' · プロンプト ' + pct(n[3]) + ' · ' + n[4] + ' 件の例</small></div>' +
          '<b class="ftn-a-res" id="ftn-a-wf-n' + i + 'r">–</b>', { w: 390, h: 58, cls: 'ftn-a-row gray hidden' });
      }).join('') +
      I('ftn-a-wf-q0', 430, 56, '<b>事実は変わるか？</b><code>if fresh</code>', { w: 210, h: 50, cls: 'ftn-a-q gray hidden' }) +
      I('ftn-a-wf-q1', 430, 136, '<b>プロンプトで十分か？</b><code>acc ≥ ' + WF_TARGET.toFixed(2) + '</code>', { w: 210, h: 50, cls: 'ftn-a-q gray hidden' }) +
      I('ftn-a-wf-q2', 430, 216, '<b>例は十分にあるか？</b><code>ex ≥ ' + WF_MIN_EX + '</code>', { w: 210, h: 50, cls: 'ftn-a-q gray hidden' }) +
      I('ftn-a-wf-o0', 668, 60, 'RAG', { w: 112, h: 42, cls: 'ftn-a-out blue hidden' }) +
      I('ftn-a-wf-o1', 668, 140, 'プロンプト', { w: 112, h: 42, cls: 'ftn-a-out green hidden' }) +
      I('ftn-a-wf-o2', 668, 220, 'ファインチューニング', { w: 112, h: 42, cls: 'ftn-a-out purple hidden' }) +
      I('ftn-a-wf-o3', 430, 296, 'まずデータを集める', { w: 210, h: 42, cls: 'ftn-a-out amber hidden' }) +
      I('ftn-a-wf-yn', 640, 62, '<span style="position:absolute;left:4px;top:0">はい</span><span style="position:absolute;left:4px;top:80px">はい</span>' +
        '<span style="position:absolute;left:4px;top:160px">はい</span><span style="position:absolute;left:-98px;top:50px">いいえ</span>' +
        '<span style="position:absolute;left:-98px;top:130px">いいえ</span><span style="position:absolute;left:-98px;top:210px">いいえ</span>',
        { w: 30, h: 10, cls: 'ftn-a-yn hidden' }) +
      I('ftn-a-wf-cost', 430, 48, '<div class="hd">月額コスト · “tags” · 呼び出し 300k 回</div>' +
        '<div class="ftn-a-cb"><span>few-shot プロンプト · 1 回 <b>2,000</b> トークン</span><div class="ftn-a-cbr"><div class="ftn-a-bar"><i id="ftn-a-wf-c0b"></i></div><b id="ftn-a-wf-c0v">–</b></div></div>' +
        '<div class="ftn-a-cb hidden" id="ftn-a-wf-c1"><span>ファインチューニング済み · <b>200</b> トークン · 2 倍の価格 + $' + WF_TRAIN + ' の学習費</span>' +
        '<div class="ftn-a-cbr"><div class="ftn-a-bar"><i id="ftn-a-wf-c1b"></i></div><b id="ftn-a-wf-c1v">–</b></div></div>',
        { w: 350, cls: 'card purple hidden' }) +
      note('ftn-a-wf-note', 430, 300, 350) +
      moral('ftn-a-wf-moral', 398, 'まずプロンプト · 事実は RAG · 振る舞いはファインチューニング'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'ShopCo のサポートチームには<b>4 つのニーズ</b>があります。それぞれについて、事実が変わるか、良いプロンプトで今どこまでできるか、ラベル付きの例がいくつあるかが分かっています。', run: function (a) {
        a.show('ftn-a-wf-h'); a.show(wfRows);
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>“prices”</b> は毎週変わります。ファインチューニングすると、先週の価格が重みに焼き込まれてしまいます。変化する事実は <b>RAG</b> に任せ、質問のたびに取得します。', run: function (a) {
        wfShow(a, 1);
      }, wait: 3400 },
      { line: [10, 11], say: '<b>“json”</b>：例を 2 つ入れた明確なプロンプトで、すでに <b>' + pct(WF_NEEDS[1][3]) + '</b> に達しています。目標を上回っているので、ここで止めます。最も安い解決策が勝ちです。', run: function (a) {
        wfShow(a, 2);
      }, wait: 3200 },
      { line: [12, 13], say: '<b>“tags”</b>：カテゴリは 40 個あり、最良のプロンプトでも <b>' + pct(WF_NEEDS[2][3]) + '</b> にとどまります。ラベル付きチケットが <b>' + WF_NEEDS[2][4] + '</b> 件あるので、ファインチューニングでこの振る舞いを教えられます。', run: function (a) {
        wfShow(a, 3);
      }, wait: 3400 },
      { line: [14], say: '<b>“legal”</b> もプロンプトのテストに不合格ですが、例は <b>' + WF_NEEDS[3][4] + '</b> 件しかありません。うまくファインチューニングするには少なすぎます。まずデータを集めて確認しましょう。', run: function (a) {
        wfShow(a, 4);
      }, wait: 3200 },
      { line: [15, 16], say: 'ニーズが 4 つあれば、答えも 4 通りです。ファインチューニングはモデルの<b>振る舞い方</b>を変えるもので、<b>事実</b>を蓄える手段としては不向きです。', run: function (a) {
        wfShow(a, 4, true);
        setNote(a, 'ftn-a-wf-note', 'purple', 'これらは組み合わせられます。ファインチューニング済みモデルでも、新しい事実は <b>RAG</b> で取り込めます。');
        a.css('ftn-a-wf-note', 'top', '348px');
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'コストも重要です。“tags” のプロンプトは、呼び出しのたびに約 <b>2,000</b> トークン分の例を送ります。仮の価格で、月 <b>$' + WF_FEW + '</b> です。', run: function (a) {
        wfShow(a, 4, true); a.hide('ftn-a-wf-note');
        wfCost(a, false);
      }, wait: 3400 },
      { line: [20, 21], say: 'ファインチューニング済みモデルなら、プロンプトに例は不要で <b>200</b> トークンで済みます。価格が 2 倍で学習費 $' + WF_TRAIN + ' がかかっても、月額は <b>$' + WF_FT + '</b>.', run: function (a) {
        wfShow(a, 4, true); a.hide('ftn-a-wf-note');
        wfCost(a, true);
        setNote(a, 'ftn-a-wf-note', 'amber', 'ここでの価格は仮のものです。利用するプロバイダーの学習価格<b>と</b>ホスティング価格を確認してください。');
        a.css('ftn-a-wf-note', 'top', '300px');
      }, wait: 3600 },
      { line: [7], say: 'まずは安い手段から試します。安定した振る舞いを学ぶのに多くの例が必要なときに、ファインチューニングを使います。', run: function (a) {
        a.hide('ftn-a-wf-note');
        a.show('ftn-a-wf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Preparing training data ======================= */
  var TD_RAW = [
    ['Where is my parcel?', 'shipping'],
    ['Refund for order 1182', 'refund'],
    ['where is my parcel? ', 'shipping'],
    ['Mail me: ana@x.test', 'account'],
    ['', 'refund'],
    ['Refund not received', 'refund'],
    ['Package is late', 'shipping'],
    ['Change my password', 'account']
  ];
  /* same steps as the Python: skip empty / duplicate (strip + lower), mask emails, then val = rows[::3] */
  var TD = (function () {
    var seen = {}, rows = [], dup = [], empty = [], masked = [];
    TD_RAW.forEach(function (r, i) {
      var key = r[0].trim().toLowerCase();
      if (!key) { empty.push(i); return; }
      if (seen[key]) { dup.push(i); return; }
      seen[key] = 1;
      var t = r[0].replace(/\S+@\S+/g, '<EMAIL>');
      if (t !== r[0]) masked.push(i);
      rows.push({ raw: i, text: t.trim(), label: r[1] });
    });
    var val = rows.filter(function (r, k) { return k % 3 === 0; });
    var train = rows.filter(function (r, k) { return k % 3 !== 0; });
    return { rows: rows, dup: dup, empty: empty, masked: masked, val: val, train: train };
  })();
  var tdLabels = function (list) { var s = {}; list.forEach(function (r) { s[r.label] = 1; }); return Object.keys(s).length; };
  if (TD.rows.length !== 6 || TD.dup.join() !== '2' || TD.empty.join() !== '4' || TD.masked.join() !== '3' ||
    TD.val.map(function (r) { return r.raw; }).join() !== '0,5' || TD.train.map(function (r) { return r.raw; }).join() !== '1,3,6,7' ||
    tdLabels(TD.train) !== 3 || TD.train[0].text !== 'Refund for order 1182') throw new Error('training-data: data');
  var tdRows = ids('ftn-a-td-r', TD_RAW.length);
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var tdShown = function (s) { return '"' + esc(s) + '"'; };
  /* stage of the clean-up: 0 raw, 1 dup, 2 empty, 3 mask, 4 clean, 5 split */
  var tdState = function (a, k) {
    a.show('ftn-a-td-h ftn-a-td-st'); a.show(tdRows);
    tdRows.forEach(function (id, i) {
      a.rm(id, 'ftn-a-gone glow'); tone(a, id, 'gray'); a.text(id + 's', '');
      a.text(id + 't', tdShown(TD_RAW[i][0]));
    });
    if (k >= 1) TD.dup.forEach(function (i) { a.add(tdRows[i], 'ftn-a-gone'); tone(a, tdRows[i], 'red'); a.text(tdRows[i] + 's', '0 行目と重複'); });
    if (k >= 2) TD.empty.forEach(function (i) { a.add(tdRows[i], 'ftn-a-gone'); tone(a, tdRows[i], 'red'); a.text(tdRows[i] + 's', '空の行'); });
    if (k >= 3) TD.masked.forEach(function (i) {
      a.text(tdRows[i] + 't', tdShown(TD_RAW[i][0].replace(/\S+@\S+/g, '<EMAIL>')));
      tone(a, tdRows[i], 'amber'); a.text(tdRows[i] + 's', 'マスク済み');
    });
    if (k >= 4) TD.rows.forEach(function (r) { if (k === 4) { tone(a, tdRows[r.raw], 'blue'); a.text(tdRows[r.raw] + 's', '保持'); } });
    if (k >= 5) {
      TD.train.forEach(function (r) { tone(a, tdRows[r.raw], 'green'); a.text(tdRows[r.raw] + 's', '学習'); });
      TD.val.forEach(function (r) { tone(a, tdRows[r.raw], 'purple'); a.text(tdRows[r.raw] + 's', '検証'); });
    }
    a.text('ftn-a-td-f0', String(TD_RAW.length));
    a.text('ftn-a-td-f1', k >= 1 ? '−' + TD.dup.length : '–');
    a.text('ftn-a-td-f2', k >= 2 ? '−' + TD.empty.length : '–');
    a.text('ftn-a-td-f3', k >= 3 ? String(TD.masked.length) : '–');
    a.text('ftn-a-td-f4', k >= 4 ? String(TD.rows.length) : '–');
    a.text('ftn-a-td-f5', k >= 5 ? TD.train.length + ' / ' + TD.val.length : '–');
  };
  var TD_T0 = TD.train[0];
  var TD_JSON = '{"messages": [\n  {"role": "user",\n   "content": "<b>' + esc(TD_T0.text) + '</b>"},\n' +
    '  {"role": "assistant",\n   "content": "<b>' + TD_T0.label + '</b>"}]}';

  S.push({
    level: 'core', id: 'training-data', title: '学習データの準備', pillar: 'データ', file: 'prepare.py',
    tag: 'ファインチューニングは例をそのまま真似します。誤りも含めてです。<b>重複</b>と<b>空の行</b>を削除し、<b>個人データ</b>をマスクし、<b>検証</b>セットを分けてから、チャット形式の <b>JSONL</b> を書き出します。',
    code: [
      'import json, re',
      'RAW = [("Where is my parcel?", "shipping"),',
      '       ("Refund for order 1182", "refund"),',
      '       ("where is my parcel? ", "shipping"),',
      '       ("Mail me: ana@x.test", "account"),',
      '       ("", "refund"),',
      '       ("Refund not received", "refund"),',
      '       ("Package is late", "shipping"),',
      '       ("Change my password", "account")]',
      'seen, rows = set(), []',
      'for t, label in RAW:',
      '    key = t.strip().lower()',
      '    if not key or key in seen:',
      '        continue           # empty / dup',
      '    seen.add(key)',
      '    t = re.sub(r"\\S+@\\S+", "<EMAIL>", t)',
      '    rows.append((t.strip(), label))',
      'val = rows[::3]                 # 1 in 3',
      'train = [r for r in rows if r not in val]',
      'def to_chat(text, label):',
      '    user = {"role": "user", "content": text}',
      '    bot = {"role": "assistant",',
      '           "content": label}',
      '    return {"messages": [user, bot]}',
      'print(json.dumps(to_chat(*train[0])))'
    ].join('\n'),
    html: svg() +
      I('ftn-a-td-h', 20, 14, 'tickets.csv · <b>' + TD_RAW.length + '</b> 件の生データ行 · テキスト → ラベル', { cls: 'ftn-a-lbl hidden' }) +
      TD_RAW.map(function (r, i) {
        return I('ftn-a-td-r' + i, 20, 40 + i * 38, '<b class="ftn-a-tagn">' + i + '</b><span class="ftn-a-tx" id="ftn-a-td-r' + i + 't">' + tdShown(r[0]) + '</span>' +
          '<span class="ftn-a-lb">' + r[1] + '</span><b class="ftn-a-st" id="ftn-a-td-r' + i + 's"></b>', { w: 470, h: 32, cls: 'ftn-a-row ftn-a-drow gray hidden' });
      }).join('') +
      I('ftn-a-td-st', 510, 12, '<div class="hd">クリーニング</div>' + field('ftn-a-td-f0', '生データ行') + field('ftn-a-td-f1', '重複') +
        field('ftn-a-td-f2', '空の行') + field('ftn-a-td-f3', 'マスクしたメール') + field('ftn-a-td-f4', 'クリーンな行') + field('ftn-a-td-f5', '学習 / 検証'),
        { w: 270, cls: 'card blue hidden' }) +
      I('ftn-a-td-js', 500, 12, '<div class="hd">チャット形式 · 例 1 件</div><pre class="ftn-a-json">' + TD_JSON + '</pre>', { w: 290, cls: 'card green hidden' }) +
      I('ftn-a-td-f', 510, 186, 'train.jsonl · <b>' + TD.train.length + '</b> 行', { cls: 'chip green hidden' }) +
      I('ftn-a-td-g', 510, 226, 'val.jsonl · <b>' + TD.val.length + '</b> 行', { cls: 'chip purple hidden' }) +
      note('ftn-a-td-note', 20, 350, 470) +
      moral('ftn-a-td-moral', 398, 'クリーニングし、重複を除き、マスクしてから分割する'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'ShopCo はサポートチケット <b>' + TD_RAW.length + '</b> 件を、それぞれ正しいラベル付きで書き出しました。ファインチューニングはこれらの例を、誤りも含めてそのまま真似します。', run: function (a) {
        tdState(a, 0);
      }, wait: 3200 },
      { line: [9, 10, 11, 12, 13, 14], say: '2 行目は 0 行目と同じ内容で、大文字・小文字と末尾の空白だけが違います。<b>正規化したキー</b>（strip + lower）で比較し、重複を削除します。', run: function (a) {
        tdState(a, 1); a.flash('ftn-a-td-r2', 'shake');
      }, wait: 3200 },
      { line: [12, 13], say: '4 行目にはラベルがありますが、<b>テキストがありません</b>。これで学習すると、何もない入力に “refund” と答えるようになります。削除します。', run: function (a) {
        tdState(a, 2); a.flash('ftn-a-td-r4', 'shake');
      }, wait: 3000 },
      { line: [15], say: '3 行目には顧客の<b>メールアドレス</b>が含まれています。モデルは学習テキストを記憶して再現することがあるため、個人データは学習の<b>前に</b>マスクします。', run: function (a) {
        tdState(a, 3); a.flash('ftn-a-td-r3t', 'changed');
      }, wait: 3200 },
      { line: [16], say: '<b>' + TD.rows.length + '</b> 行がきれいな行として残りました（元は ' + TD_RAW.length + '行）。実際のデータセットではもっと多く減ります。小さくてもきれいなデータセットは、大きくてノイズの多いデータセットに勝ります。', run: function (a) {
        tdState(a, 4);
      }, wait: 3000 },
      { line: [17, 18], say: '3 行ごとに 1 行を<b>検証</b>用に取り分けます。モデルが学習に使わない ' + TD.val.length + ' 行です。学習用には <b>' + TD.train.length + '</b> 行が残り、3 つのラベルすべてをカバーしています。', run: function (a) {
        tdState(a, 5);
      }, wait: 3200 },
      { line: [9, 17], say: '順序が重要です。<b>先に重複を除き、それから分割</b>します。そうしないと、2 行目で学習し、その双子である 0 行目でテストすることになりかねません。これはリークで、スコアが実際より良く見えます。', run: function (a) {
        tdState(a, 5);
        setNote(a, 'ftn-a-td-note', 'red', 'リークチェック：検証用テキストが（正規化後に）学習セットに現れてはいけません。');
        a.add('ftn-a-td-r0 ftn-a-td-r2', 'glow');
      }, wait: 3600 },
      { line: [19, 20, 21, 22, 23, 24], say: '各例は<b>チャット</b>になります。ユーザーのメッセージと、その後に望ましいアシスタントの返答です。1 行に JSON オブジェクトを 1 つ置いたファイルが <b>JSONL</b> です。', run: function (a) {
        tdState(a, 5); a.hide('ftn-a-td-note');
        a.hide('ftn-a-td-st'); a.show('ftn-a-td-js'); a.add('ftn-a-td-r' + TD_T0.raw, 'glow');
        a.send('ftn-a-td-r' + TD_T0.raw, 'ftn-a-td-js', '行 ' + TD_T0.raw, 'ok');
      }, wait: 3400 },
      { line: [24], say: '学習には 2 つのファイルを渡します。学習用の <b>train.jsonl</b>（' + TD.train.length + ' 行）と、進捗確認用の <b>val.jsonl</b>（' + TD.val.length + ' 行）です。', run: function (a) {
        tdState(a, 5); a.hide('ftn-a-td-note ftn-a-td-st'); a.show('ftn-a-td-js');
        a.show('ftn-a-td-f ftn-a-td-g');
      }, wait: 3200 },
      { line: [11, 15, 17], say: 'ファインチューニングの問題の多くはデータから始まります。データをきれいにし、保護し、公平なテストセットを分けておきましょう。', run: function (a) {
        a.show('ftn-a-td-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Supervised fine-tuning, step by step ======================= */
  var SL_TOK = ['Tag:', 'Package', 'is', 'late', 'ship', 'ping', '<end>'];
  var SL_NP = 4;                                          /* prompt tokens */
  var SL_MASK = SL_TOK.map(function (t, i) { return i < SL_NP ? 0 : 1; });
  var SL_Z0 = [0.4, -1.0, 0.2, -0.5, -2.9, -1.4, -0.8];
  var SL_LR = 2.0;
  var sig = function (z) { return 1 / (1 + Math.exp(-z)); };
  var slLoss = function (z, mask) {
    var s = 0, n = 0;
    z.forEach(function (v, i) { if (mask[i]) { s += -Math.log(sig(v)); n += 1; } });
    return s / n;
  };
  var SL_ALL = SL_TOK.map(function () { return 1; });
  var SL_Z = [SL_Z0];                                     /* z after epoch 0..3 */
  for (var e = 0; e < 3; e++) {
    SL_Z.push(SL_Z[e].map(function (v, i) { return v + SL_LR * (1 - sig(v)) * SL_MASK[i]; }));
  }
  var SL_L = SL_Z.map(function (z) { return slLoss(z, SL_MASK); });
  var SL_P = SL_Z.map(function (z) { return z.map(sig); });
  if (SL_L.map(f2).join() !== '1.92,0.79,0.34,0.20' || f2(slLoss(SL_Z0, SL_ALL)) !== '1.31' ||
    SL_P[0].map(f2).join() !== '0.60,0.27,0.55,0.38,0.05,0.20,0.31' ||
    SL_P[3].slice(SL_NP).map(f2).join() !== '0.77,0.83,0.85' ||
    SL_P[3].slice(0, SL_NP).map(f2).join() !== SL_P[0].slice(0, SL_NP).map(f2).join()) throw new Error('sft-loop: data');
  var SL_X = function (i) { return 34 + i * 106; };
  var slCols = ids('ftn-a-sl-c', SL_TOK.length), slMasks = ids('ftn-a-sl-m', SL_TOK.length), slToks = ids('ftn-a-sl-t', SL_TOK.length);
  var slBars = function (a, ep, masked) {
    a.show(slCols);
    SL_TOK.forEach(function (t, i) {
      var p = SL_P[ep][i];
      a.css('ftn-a-sl-c' + i + 'f', 'height', Math.round(p * 100) + '%');
      a.text('ftn-a-sl-c' + i + 'p', 'p ' + f2(p));
      a.text('ftn-a-sl-c' + i + 'n', masked && !SL_MASK[i] ? '無視' : '−log p ' + f2(-Math.log(p)));
      a.rm('ftn-a-sl-c' + i, 'ftn-a-off');
      if (masked && !SL_MASK[i]) a.add('ftn-a-sl-c' + i, 'ftn-a-off');
    });
  };
  var slEpochs = function (a, upto) {
    a.show('ftn-a-sl-ep');
    SL_L.forEach(function (l, k) {
      a.css('ftn-a-sl-e' + k + 'i', 'height', k <= upto ? Math.round(l / SL_L[0] * 40) + 'px' : '0px');
      a.text('ftn-a-sl-e' + k + 'v', k <= upto ? f2(l) : '–');
      a.rm('ftn-a-sl-e' + k, 'ftn-a-off'); if (k > upto) a.add('ftn-a-sl-e' + k, 'ftn-a-off');
    });
  };
  var slBase = function (a) {
    a.show('ftn-a-sl-h'); a.show(slToks); a.show(slMasks);
  };

  S.push({
    level: 'core', id: 'sft-loop', title: '教師ありファインチューニングを順に見る', pillar: '学習', file: 'sft.py',
    tag: '<b>SFT</b> では、モデルはプロンプトと回答を 1 つの系列として読みますが、損失に数えるのは<b>回答</b>のトークンだけです。更新のたびに、正しい回答の確率が上がります。',
    code: [
      'import numpy as np',
      'sig = lambda z: 1 / (1 + np.exp(-z))',
      'prompt = ["Tag:", "Package", "is", "late"]',
      'answer = ["ship", "ping", "<end>"]',
      'tokens = prompt + answer      # one sequence',
      'mask = np.array([0] * 4 + [1] * 3)',
      '# score of the RIGHT token at each place',
      'z = np.array([.4, -1., .2, -.5,',
      '              -2.9, -1.4, -.8])',
      'def loss(z):',
      '    nll = -np.log(sig(z))     # per token',
      '    return (nll * mask).sum() / mask.sum()',
      'print(round(loss(z), 2))      # 1.92',
      'lr = 2.0',
      'for epoch in range(3):',
      '    p = sig(z)',
      '    grad = -(1 - p) * mask    # answer only',
      '    z = z - lr * grad',
      '    print(epoch + 1, round(loss(z), 2))',
      'print(sig(z)[4:].round(2))    # .77 .83 .85'
    ].join('\n'),
    html: svg() +
      I('ftn-a-sl-h', 34, 12, '学習例 1 件 · <b>' + SL_NP + '</b> プロンプト + <b>' + (SL_TOK.length - SL_NP) + '</b> 回答トークン', { cls: 'ftn-a-lbl hidden' }) +
      I('ftn-a-sl-gen', 476, 6, 'モデルの出力：<b>ship·ping</b> → “shipping” ✓', { cls: 'chip green hidden' }) +
      SL_TOK.map(function (t, i) {
        return I('ftn-a-sl-t' + i, SL_X(i), 40, esc(t), { w: 96, h: 40, cls: 'ftn-a-tok ' + (i < SL_NP ? 'blue' : 'green') + ' hidden' }) +
          I('ftn-a-sl-m' + i, SL_X(i) + 24, 88, 'mask ' + SL_MASK[i], { w: 48, cls: 'ftn-a-mk ' + (SL_MASK[i] ? 'green' : 'gray') + ' hidden' }) +
          I('ftn-a-sl-c' + i, SL_X(i), 124, '<div class="ftn-a-vbar"><i id="ftn-a-sl-c' + i + 'f"></i></div><b id="ftn-a-sl-c' + i + 'p">–</b>' +
            '<small id="ftn-a-sl-c' + i + 'n">–</small>', { w: 96, cls: 'ftn-a-col ' + (i < SL_NP ? 'blue' : 'green') + ' hidden' });
      }).join('') +
      I('ftn-a-sl-loss', 34, 290, '<div class="hd">損失 · −log p の平均</div>' + field('ftn-a-sl-l0', '回答トークンのみ') + field('ftn-a-sl-l1', '全 7 トークン（マスクなし）'),
        { w: 330, cls: 'card amber hidden' }) +
      I('ftn-a-sl-ep', 400, 290, '<div class="hd">エポックごとの損失</div><div class="ftn-a-ep">' + SL_L.map(function (l, k) {
        return '<div class="ftn-a-epc" id="ftn-a-sl-e' + k + '"><b id="ftn-a-sl-e' + k + 'v">–</b><i id="ftn-a-sl-e' + k + 'i"></i><small>エポック ' + k + '</small></div>';
      }).join('') + '</div>', { w: 366, cls: 'card purple hidden' }) +
      moral('ftn-a-sl-moral', 400, '質問ではなく回答で学習する'),
    steps: [
      { line: [2], say: 'ShopCo のチケット分類器の学習例 1 件です。<b>プロンプト</b>はチケット本文 “Tag: Package is late” です。', run: function (a) {
        a.show('ftn-a-sl-h'); a.show(slToks.slice(0, SL_NP));
      }, wait: 2800 },
      { line: [3, 4], say: '望ましい<b>回答</b>は “shipping” で、これをトークンにし、最後に終了トークンを付けます。プロンプトと回答は<b>1 つの系列</b>につなげます。', run: function (a) {
        a.show('ftn-a-sl-h'); a.show(slToks);
      }, wait: 3000 },
      { line: [5], say: '<b>マスク</b>は、どのトークンを数えるかを示します。プロンプトは 0、回答は 1 です。モデルに学ばせたいのは<b>回答</b>することで、チケットを書くことではありません。', run: function (a) {
        slBase(a);
      }, wait: 3200 },
      { line: [6, 7, 8, 9, 10], say: '順伝播：各位置で、モデルは<b>正しい</b>トークンに確率を割り当てます。学習前の “ship” の確率はわずか <b>' + f2(SL_P[0][4]) + '</b>.', run: function (a) {
        slBase(a); slBars(a, 0, false);
      }, wait: 3400 },
      { line: [9, 10, 11, 12], say: '損失 = <b>回答</b>トークンだけで取った −log p の平均：<b>' + f2(SL_L[0]) + '</b>。マスクがなければ、プロンプトのトークンも数えられます（' + f2(slLoss(SL_Z0, SL_ALL)) + ').', run: function (a) {
        slBase(a); slBars(a, 0, true);
        a.show('ftn-a-sl-loss'); a.text('ftn-a-sl-l0', f2(SL_L[0])); a.text('ftn-a-sl-l1', f2(slLoss(SL_Z0, SL_ALL)));
      }, wait: 3600 },
      { line: [13, 14, 15, 16, 17], say: '逆伝播と更新：マスクされたトークンでは勾配が<b>ゼロ</b>です。回答のスコアだけが上がり、p が低かったところほど大きく動きます。', run: function (a) {
        slBase(a); slBars(a, 1, true);
        a.show('ftn-a-sl-loss'); a.text('ftn-a-sl-l0', f2(SL_L[1])); a.text('ftn-a-sl-l1', '–');
        a.send('ftn-a-sl-loss', 'ftn-a-sl-c5', '更新', 'ok');
      }, wait: 3400 },
      { line: [14, 18], say: 'データ全体を 1 周することを<b>エポック</b>と呼びます。損失は次のように下がります： ' + SL_L.map(f2).join(' → ') + '。プロンプトの確率は一度も変わっていません。', run: function (a) {
        slBase(a); slBars(a, 3, true);
        a.hide('ftn-a-sl-loss'); slEpochs(a, 3);
      }, wait: 3600 },
      { line: [19], say: 'これで正しい回答トークンの確率は <b>' + SL_P[3].slice(SL_NP).map(f2).join(', ') + '</b> になりました。このチケットに対して、モデルは “shipping” と書きます。', run: function (a) {
        slBase(a); slBars(a, 3, true); slEpochs(a, 3);
        a.show('ftn-a-sl-gen'); a.add('ftn-a-sl-gen', 'glow');
      }, wait: 3200 },
      { line: [16], say: '実際の SFT も同じことを、数百万の重みと数千の例で行います。順伝播、マスク付き損失、逆伝播、更新です。', run: function (a) {
        a.rm('ftn-a-sl-gen', 'glow');
        a.show('ftn-a-sl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'when-finetune': {
      facts: [
        ['プロンプト', '入力だけを変える。最も手早く試せて学習も不要だが、長いプロンプトは呼び出しのたびにトークン代がかかる'],
        ['RAG', '質問時に文書を取得する。変化する事実や出典が必要な事実に最適'],
        ['ファインチューニング', '自分の例で重みを変える。安定した形式、文体、ラベル付けのタスクに最適'],
        ['試す順番', 'プロンプト → 改善したプロンプト + 例 → RAG（事実が足りない場合）→ ファインチューニング（振る舞いがまだ違う場合）'],
        ['必要なデータ', '狭いタスクなら、きれいなラベル付きの例が数百〜数千件。広い振る舞いにはさらに多く必要'],
        ['隠れたコスト', '学習の実行、カスタムモデルのホスティング、ベースモデルやタスクが変わったときの再学習']
      ],
      pitfalls: [
        '変化する事実をファインチューニングで教える：モデルは古い事実で答え続ける。',
        'プロンプトのベースラインを取らず、ファインチューニングが役立ったのか誰にも分からない。',
        '保守を無視する：ベースモデルの新バージョンが出るたびに、新しいファインチューニングと新しい評価が必要になる。'
      ],
      uses: [
        'チケット、メール、文書を多数の社内カテゴリに分類する。',
        '出力を毎回、厳格な形式や社内の文体に従わせる。',
        '大量に処理するタスクのプロンプトを短くし、コストとレイテンシを下げる。'
      ],
      interview: [
        { q: 'チームがボットに最新の製品価格を覚えさせるためにファインチューニングしたいと言っています。どう提案しますか？', a: '代わりに RAG を使います。価格は変わるもので、ファインチューニングで覚えた知識は古くなり、更新も出典の提示も難しくなります。ファインチューニングは振る舞いのためのもので、変化する事実のためのものではありません。' },
        { q: 'ファインチューニングでコストを節約できるのはどんなときですか？', a: '大量に処理するタスクで、長い few-shot プロンプトが必要なときです。ファインチューニング済みモデルなら短いプロンプトでタスクをこなせるため、トークンの節約が学習費やトークン単価の上昇を上回ることがあります。' },
        { q: 'ファインチューニングを始める前に何が必要ですか？', a: 'プロンプトだけのベースラインのスコア、明確な目標、十分な量のきれいなラベル付きの例、そして両者を比べるためのホールドアウトのテストセットです。' }
      ]
    },

    'training-data': {
      facts: [
        ['チャット形式', '各例はメッセージのリスト（system、user、assistant）。モデルが書けるように学ぶのは assistant のターン'],
        ['JSONL', '1 行に JSON オブジェクト 1 つ。ストリーム処理、件数の確認、分割、差分の比較がしやすい'],
        ['重複排除', '正規化したキー（大文字・小文字、空白）で比較する。ほぼ重複したものは埋め込みでも見つけられる'],
        ['検証用の分割', '通常は 10〜20% を取り分ける。同じ例が両方のセットに入らないよう、重複排除の後に分割する'],
        ['PII', '学習前に氏名、メールアドレス、電話番号、ID をマスクまたは削除する。モデルは学習テキストを再現することがある'],
        ['ラベルのバランス', 'ラベルごとに例の数を数える。少ないラベルは例を増やさないと、モデルに無視される']
      ],
      pitfalls: [
        '重複排除の前に分割してしまい、テスト項目のコピーが学習セットに入る。',
        '誤っていた回答や、もうポリシーに合わない古い回答で学習する。',
        '例ごとに形式が混在している（system プロンプトやラベルの表記が違う）。'
      ],
      uses: [
        'ヘルプデスクのエクスポートを、チケット分類器の学習セットに変える。',
        '承認済みの過去の返信から指示データを作る。',
        '固定の検証セットを作り、ファインチューニングの結果を継続的に比較する。'
      ],
      interview: [
        { q: '学習用と検証用に分割する前に、重複排除が必要なのはなぜですか？', a: 'そうしないと、一方のコピーが学習に、もう一方が検証に入ることがあります。モデルは答えを見たことになるため、検証スコアが実際の性能より良く見えてしまいます。' },
        { q: '学習データに顧客のメールアドレスを残すと、どんなリスクがありますか？', a: 'モデルは学習テキストを記憶して再現することがあるため、個人データが回答に漏れるおそれがあります。プライバシー規則に違反する可能性もあります。先にマスクするか削除してください。' },
        { q: 'ファインチューニングでは、データは多ければ多いほど良いのですか？', a: 'いいえ。モデルは見たパターンを何でも真似するため、きれいで一貫した正しい例の小さなセットのほうが、ノイズの多い大きなセットより通常は良い結果になります。' }
      ]
    },

    'sft-loop': {
      facts: [
        ['SFT', '教師ありファインチューニング：（プロンプト、理想的な回答）のペアで、通常の次トークン損失を使って学習する'],
        ['Teacher Forcing', '各位置で、モデルには自分の予測ではなく、正しい直前のトークンが与えられる'],
        ['損失マスク', 'プロンプトのトークンは重み 0 にし、回答のトークンだけを学習する（“train on completions only” とも呼ばれる）'],
        ['交差エントロピー', 'トークンごとの損失は −log p(正しいトークン)。p = 1 なら 0、p が小さいと大きくなる'],
        ['エポック', '学習セットを 1 周すること。ファインチューニングでは 1〜3 エポックだけのことが多い'],
        ['ニューラルネットワークのトラックとの違い', 'あちらのレッスンは一般的な学習ループを示す。ここで新しいのは、つなげた系列とマスク']
      ],
      pitfalls: [
        'マスクを忘れ、モデルがユーザーのメッセージまで真似するように学習してしまう。',
        '終了トークンを入れず、モデルがどこで止めるかを学ばない。',
        '学習損失が下がったことを、検証データを確認せずに成功とみなす。'
      ],
      uses: [
        '決まった出力形式やラベルのセットを教える。',
        '質問と回答のペアで、ベースモデルを指示チューニングする。',
        '承認済みの返信例から、トーンと文体を合わせる。'
      ],
      interview: [
        { q: '損失でプロンプトのトークンをマスクするのはなぜですか？', a: 'モデルには、プロンプトが与えられたときに回答を出すことを学ばせたいからです。プロンプトのトークンを数えると、ユーザーの文章を予測することに学習が費やされます。それは目的ではなく、振る舞いが望まない形で変わることもあります。' },
        { q: '更新で、確率の低いトークンほど大きく動くのはなぜですか？', a: '−log p の場合、正しいトークンのスコアに対する勾配は −(1 − p) です。p が小さいと勾配が大きくなるため、間違っていそうなトークンほど大きく押し上げられます。' },
        { q: '回答に終了トークンを含めるのはなぜですか？', a: '回答がどこで終わるかをモデルに学ばせるためです。これがないと、ファインチューニング済みモデルはラベルの後もテキストを生成し続けることがあります。' }
      ]
    }
  });
})();
