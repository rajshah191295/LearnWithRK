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
    ['prices', 'Answer from this week’s price list', true, 0.62, 0],
    ['json', 'Reply as JSON with 3 fixed fields', false, 0.96, 40],
    ['tags', 'Sort tickets into 40 categories', false, 0.71, 2400],
    ['legal', 'Summarise contracts the house way', false, 0.58, 60]
  ];
  var WF_TARGET = 0.90, WF_MIN_EX = 500;
  var WF_OUT = [['RAG', 'blue'], ['Prompt', 'green'], ['Fine-tune', 'purple'], ['More data', 'amber']];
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
    level: 'core', id: 'when-finetune', title: 'Prompt, RAG or Fine-Tune?', pillar: 'Choosing', file: 'choose.py',
    tag: 'Three ways to make a model fit your job. <b>Prompting</b> is cheapest, <b>RAG</b> brings in facts that change, and <b>fine-tuning</b> teaches a stable behaviour from many examples.',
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
      I('ftn-a-wf-h', 20, 14, 'ShopCo support team · <b>4 needs</b> · target <b>' + pct(WF_TARGET) + '</b>', { cls: 'ftn-a-lbl hidden' }) +
      WF_NEEDS.map(function (n, i) {
        return I('ftn-a-wf-n' + i, 20, 48 + i * 68, '<b class="ftn-a-tagn">' + n[0] + '</b><div class="ftn-a-rt"><span>' + n[1] + '</span>' +
          '<small>' + (n[2] ? 'changes' : 'stable') + ' · prompt ' + pct(n[3]) + ' · ' + n[4] + ' examples</small></div>' +
          '<b class="ftn-a-res" id="ftn-a-wf-n' + i + 'r">–</b>', { w: 390, h: 58, cls: 'ftn-a-row gray hidden' });
      }).join('') +
      I('ftn-a-wf-q0', 430, 56, '<b>Do the facts change?</b><code>if fresh</code>', { w: 210, h: 50, cls: 'ftn-a-q gray hidden' }) +
      I('ftn-a-wf-q1', 430, 136, '<b>Prompt good enough?</b><code>acc ≥ ' + WF_TARGET.toFixed(2) + '</code>', { w: 210, h: 50, cls: 'ftn-a-q gray hidden' }) +
      I('ftn-a-wf-q2', 430, 216, '<b>Enough examples?</b><code>ex ≥ ' + WF_MIN_EX + '</code>', { w: 210, h: 50, cls: 'ftn-a-q gray hidden' }) +
      I('ftn-a-wf-o0', 668, 60, 'RAG', { w: 112, h: 42, cls: 'ftn-a-out blue hidden' }) +
      I('ftn-a-wf-o1', 668, 140, 'Prompt', { w: 112, h: 42, cls: 'ftn-a-out green hidden' }) +
      I('ftn-a-wf-o2', 668, 220, 'Fine-tune', { w: 112, h: 42, cls: 'ftn-a-out purple hidden' }) +
      I('ftn-a-wf-o3', 430, 296, 'Collect data first', { w: 210, h: 42, cls: 'ftn-a-out amber hidden' }) +
      I('ftn-a-wf-yn', 640, 62, '<span style="position:absolute;left:4px;top:0">yes</span><span style="position:absolute;left:4px;top:80px">yes</span>' +
        '<span style="position:absolute;left:4px;top:160px">yes</span><span style="position:absolute;left:-98px;top:50px">no</span>' +
        '<span style="position:absolute;left:-98px;top:130px">no</span><span style="position:absolute;left:-98px;top:210px">no</span>',
        { w: 30, h: 10, cls: 'ftn-a-yn hidden' }) +
      I('ftn-a-wf-cost', 430, 48, '<div class="hd">monthly cost · “tags” · 300k calls</div>' +
        '<div class="ftn-a-cb"><span>few-shot prompt · <b>2,000</b> tokens a call</span><div class="ftn-a-cbr"><div class="ftn-a-bar"><i id="ftn-a-wf-c0b"></i></div><b id="ftn-a-wf-c0v">–</b></div></div>' +
        '<div class="ftn-a-cb hidden" id="ftn-a-wf-c1"><span>fine-tuned · <b>200</b> tokens · 2× price + $' + WF_TRAIN + ' training</span>' +
        '<div class="ftn-a-cbr"><div class="ftn-a-bar"><i id="ftn-a-wf-c1b"></i></div><b id="ftn-a-wf-c1v">–</b></div></div>',
        { w: 350, cls: 'card purple hidden' }) +
      note('ftn-a-wf-note', 430, 300, 350) +
      moral('ftn-a-wf-moral', 398, 'Prompt first · RAG for facts · fine-tune for behaviour'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'ShopCo’s support team has <b>four needs</b>. For each we know: do the facts change, how well a good prompt does today, and how many labelled examples exist.', run: function (a) {
        a.show('ftn-a-wf-h'); a.show(wfRows);
      }, wait: 3200 },
      { line: [7, 8, 9], say: '<b>“prices”</b> changes every week. Fine-tuning would bake last week’s prices into the weights. Facts that change belong in <b>RAG</b>, fetched at question time.', run: function (a) {
        wfShow(a, 1);
      }, wait: 3400 },
      { line: [10, 11], say: '<b>“json”</b>: a clear prompt with two examples already gets <b>' + pct(WF_NEEDS[1][3]) + '</b>. That beats the target, so stop here — the cheapest fix wins.', run: function (a) {
        wfShow(a, 2);
      }, wait: 3200 },
      { line: [12, 13], say: '<b>“tags”</b>: 40 categories, and the best prompt reaches only <b>' + pct(WF_NEEDS[2][3]) + '</b>. With <b>' + WF_NEEDS[2][4] + '</b> labelled tickets, fine-tuning can teach this behaviour.', run: function (a) {
        wfShow(a, 3);
      }, wait: 3400 },
      { line: [14], say: '<b>“legal”</b> also fails the prompt test, but only <b>' + WF_NEEDS[3][4] + '</b> examples exist. Too few to fine-tune well — collect and check more data first.', run: function (a) {
        wfShow(a, 4);
      }, wait: 3200 },
      { line: [15, 16], say: 'Four needs, four different answers. Fine-tuning changes <b>how</b> the model behaves; it is a poor way to store <b>facts</b>.', run: function (a) {
        wfShow(a, 4, true);
        setNote(a, 'ftn-a-wf-note', 'purple', 'The tools combine: a fine-tuned model can still use <b>RAG</b> for fresh facts.');
        a.css('ftn-a-wf-note', 'top', '348px');
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'Cost matters too. The “tags” prompt carries about <b>2,000</b> tokens of examples on every call: <b>$' + WF_FEW + '</b> a month at a made-up price.', run: function (a) {
        wfShow(a, 4, true); a.hide('ftn-a-wf-note');
        wfCost(a, false);
      }, wait: 3400 },
      { line: [20, 21], say: 'The fine-tuned model needs no examples in the prompt: <b>200</b> tokens. Even at 2× the price plus $' + WF_TRAIN + ' training, the month costs <b>$' + WF_FT + '</b>.', run: function (a) {
        wfShow(a, 4, true); a.hide('ftn-a-wf-note');
        wfCost(a, true);
        setNote(a, 'ftn-a-wf-note', 'amber', 'Prices here are made up. Check your provider’s training <b>and</b> hosting prices.');
        a.css('ftn-a-wf-note', 'top', '300px');
      }, wait: 3600 },
      { line: [7], say: 'Try the cheap tools first. Fine-tune when a stable behaviour needs many examples to learn.', run: function (a) {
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
    if (k >= 1) TD.dup.forEach(function (i) { a.add(tdRows[i], 'ftn-a-gone'); tone(a, tdRows[i], 'red'); a.text(tdRows[i] + 's', 'dup of 0'); });
    if (k >= 2) TD.empty.forEach(function (i) { a.add(tdRows[i], 'ftn-a-gone'); tone(a, tdRows[i], 'red'); a.text(tdRows[i] + 's', 'empty'); });
    if (k >= 3) TD.masked.forEach(function (i) {
      a.text(tdRows[i] + 't', tdShown(TD_RAW[i][0].replace(/\S+@\S+/g, '<EMAIL>')));
      tone(a, tdRows[i], 'amber'); a.text(tdRows[i] + 's', 'masked');
    });
    if (k >= 4) TD.rows.forEach(function (r) { if (k === 4) { tone(a, tdRows[r.raw], 'blue'); a.text(tdRows[r.raw] + 's', 'kept'); } });
    if (k >= 5) {
      TD.train.forEach(function (r) { tone(a, tdRows[r.raw], 'green'); a.text(tdRows[r.raw] + 's', 'train'); });
      TD.val.forEach(function (r) { tone(a, tdRows[r.raw], 'purple'); a.text(tdRows[r.raw] + 's', 'val'); });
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
    level: 'core', id: 'training-data', title: 'Preparing Training Data', pillar: 'Data', file: 'prepare.py',
    tag: 'A fine-tune copies its examples — mistakes included. Remove <b>duplicates</b> and <b>empty rows</b>, mask <b>personal data</b>, split off a <b>validation</b> set, then write chat-format <b>JSONL</b>.',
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
      I('ftn-a-td-h', 20, 14, 'tickets.csv · <b>' + TD_RAW.length + '</b> raw rows · text → label', { cls: 'ftn-a-lbl hidden' }) +
      TD_RAW.map(function (r, i) {
        return I('ftn-a-td-r' + i, 20, 40 + i * 38, '<b class="ftn-a-tagn">' + i + '</b><span class="ftn-a-tx" id="ftn-a-td-r' + i + 't">' + tdShown(r[0]) + '</span>' +
          '<span class="ftn-a-lb">' + r[1] + '</span><b class="ftn-a-st" id="ftn-a-td-r' + i + 's"></b>', { w: 470, h: 32, cls: 'ftn-a-row ftn-a-drow gray hidden' });
      }).join('') +
      I('ftn-a-td-st', 510, 12, '<div class="hd">clean-up</div>' + field('ftn-a-td-f0', 'raw rows') + field('ftn-a-td-f1', 'duplicates') +
        field('ftn-a-td-f2', 'empty') + field('ftn-a-td-f3', 'emails masked') + field('ftn-a-td-f4', 'clean rows') + field('ftn-a-td-f5', 'train / val'),
        { w: 270, cls: 'card blue hidden' }) +
      I('ftn-a-td-js', 500, 12, '<div class="hd">chat format · one example</div><pre class="ftn-a-json">' + TD_JSON + '</pre>', { w: 290, cls: 'card green hidden' }) +
      I('ftn-a-td-f', 510, 186, 'train.jsonl · <b>' + TD.train.length + '</b> lines', { cls: 'chip green hidden' }) +
      I('ftn-a-td-g', 510, 226, 'val.jsonl · <b>' + TD.val.length + '</b> lines', { cls: 'chip purple hidden' }) +
      note('ftn-a-td-note', 20, 350, 470) +
      moral('ftn-a-td-moral', 398, 'Clean, de-duplicate and mask — then split'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'ShopCo exported <b>' + TD_RAW.length + '</b> support tickets with the right label for each. A fine-tune will copy these examples — including their mistakes.', run: function (a) {
        tdState(a, 0);
      }, wait: 3200 },
      { line: [9, 10, 11, 12, 13, 14], say: 'Row 2 is row 0 again, with a different case and a trailing space. Compare a <b>normalised key</b> (strip + lower) and drop repeats.', run: function (a) {
        tdState(a, 1); a.flash('ftn-a-td-r2', 'shake');
      }, wait: 3200 },
      { line: [12, 13], say: 'Row 4 has a label but <b>no text</b>. Training on it teaches the model to answer “refund” to nothing. Drop it.', run: function (a) {
        tdState(a, 2); a.flash('ftn-a-td-r4', 'shake');
      }, wait: 3000 },
      { line: [15], say: 'Row 3 holds a customer’s <b>email address</b>. A model can memorise and repeat training text, so mask personal data <b>before</b> training.', run: function (a) {
        tdState(a, 3); a.flash('ftn-a-td-r3t', 'changed');
      }, wait: 3200 },
      { line: [16], say: '<b>' + TD.rows.length + '</b> clean rows are left out of ' + TD_RAW.length + '. Real data sets lose far more — a smaller, clean set beats a large, noisy one.', run: function (a) {
        tdState(a, 4);
      }, wait: 3000 },
      { line: [17, 18], say: 'Hold out every third row as <b>validation</b>: ' + TD.val.length + ' rows the model never trains on. Train keeps <b>' + TD.train.length + '</b> rows and still covers all 3 labels.', run: function (a) {
        tdState(a, 5);
      }, wait: 3200 },
      { line: [9, 17], say: 'Order matters: <b>de-duplicate first, then split</b>. Otherwise row 2 could train while its twin, row 0, is tested — a leak that makes scores look better than they are.', run: function (a) {
        tdState(a, 5);
        setNote(a, 'ftn-a-td-note', 'red', 'Leak check: no validation text may appear (normalised) in the training set.');
        a.add('ftn-a-td-r0 ftn-a-td-r2', 'glow');
      }, wait: 3600 },
      { line: [19, 20, 21, 22, 23, 24], say: 'Each example becomes a <b>chat</b>: the user message, then the assistant reply we want. One JSON object per line is a <b>JSONL</b> file.', run: function (a) {
        tdState(a, 5); a.hide('ftn-a-td-note');
        a.hide('ftn-a-td-st'); a.show('ftn-a-td-js'); a.add('ftn-a-td-r' + TD_T0.raw, 'glow');
        a.send('ftn-a-td-r' + TD_T0.raw, 'ftn-a-td-js', 'row ' + TD_T0.raw, 'ok');
      }, wait: 3400 },
      { line: [24], say: 'Two files go to training: <b>train.jsonl</b> (' + TD.train.length + ' lines) to learn from and <b>val.jsonl</b> (' + TD.val.length + ' lines) to check progress.', run: function (a) {
        tdState(a, 5); a.hide('ftn-a-td-note ftn-a-td-st'); a.show('ftn-a-td-js');
        a.show('ftn-a-td-f ftn-a-td-g');
      }, wait: 3200 },
      { line: [11, 15, 17], say: 'Most fine-tuning problems start in the data. Clean it, protect it, and keep a fair test set apart.', run: function (a) {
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
      a.text('ftn-a-sl-c' + i + 'n', masked && !SL_MASK[i] ? 'ignored' : '−log p ' + f2(-Math.log(p)));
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
    level: 'core', id: 'sft-loop', title: 'Supervised Fine-Tuning, Step by Step', pillar: 'Training', file: 'sft.py',
    tag: 'In <b>SFT</b> the model reads prompt + answer as one sequence, but the loss counts only the <b>answer</b> tokens. Each update raises the probability of the right answer.',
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
      I('ftn-a-sl-h', 34, 12, 'one training example · <b>' + SL_NP + '</b> prompt + <b>' + (SL_TOK.length - SL_NP) + '</b> answer tokens', { cls: 'ftn-a-lbl hidden' }) +
      I('ftn-a-sl-gen', 476, 6, 'model writes: <b>ship·ping</b> → “shipping” ✓', { cls: 'chip green hidden' }) +
      SL_TOK.map(function (t, i) {
        return I('ftn-a-sl-t' + i, SL_X(i), 40, esc(t), { w: 96, h: 40, cls: 'ftn-a-tok ' + (i < SL_NP ? 'blue' : 'green') + ' hidden' }) +
          I('ftn-a-sl-m' + i, SL_X(i) + 24, 88, 'mask ' + SL_MASK[i], { w: 48, cls: 'ftn-a-mk ' + (SL_MASK[i] ? 'green' : 'gray') + ' hidden' }) +
          I('ftn-a-sl-c' + i, SL_X(i), 124, '<div class="ftn-a-vbar"><i id="ftn-a-sl-c' + i + 'f"></i></div><b id="ftn-a-sl-c' + i + 'p">–</b>' +
            '<small id="ftn-a-sl-c' + i + 'n">–</small>', { w: 96, cls: 'ftn-a-col ' + (i < SL_NP ? 'blue' : 'green') + ' hidden' });
      }).join('') +
      I('ftn-a-sl-loss', 34, 290, '<div class="hd">loss · mean of −log p</div>' + field('ftn-a-sl-l0', 'answer tokens only') + field('ftn-a-sl-l1', 'all 7 tokens (no mask)'),
        { w: 330, cls: 'card amber hidden' }) +
      I('ftn-a-sl-ep', 400, 290, '<div class="hd">loss per epoch</div><div class="ftn-a-ep">' + SL_L.map(function (l, k) {
        return '<div class="ftn-a-epc" id="ftn-a-sl-e' + k + '"><b id="ftn-a-sl-e' + k + 'v">–</b><i id="ftn-a-sl-e' + k + 'i"></i><small>epoch ' + k + '</small></div>';
      }).join('') + '</div>', { w: 366, cls: 'card purple hidden' }) +
      moral('ftn-a-sl-moral', 400, 'Train on the answer, not the question'),
    steps: [
      { line: [2], say: 'One training example for ShopCo’s ticket tagger. The <b>prompt</b> is the ticket: “Tag: Package is late”.', run: function (a) {
        a.show('ftn-a-sl-h'); a.show(slToks.slice(0, SL_NP));
      }, wait: 2800 },
      { line: [3, 4], say: 'The <b>answer</b> we want is “shipping”, written as tokens, then an end token. Prompt and answer are joined into <b>one sequence</b>.', run: function (a) {
        a.show('ftn-a-sl-h'); a.show(slToks);
      }, wait: 3000 },
      { line: [5], say: 'A <b>mask</b> marks which tokens count: 0 for the prompt, 1 for the answer. We want the model to learn to <b>answer</b>, not to write tickets.', run: function (a) {
        slBase(a);
      }, wait: 3200 },
      { line: [6, 7, 8, 9, 10], say: 'Forward pass: at each place the model gives a probability to the <b>right</b> token. Before training, “ship” gets only <b>' + f2(SL_P[0][4]) + '</b>.', run: function (a) {
        slBase(a); slBars(a, 0, false);
      }, wait: 3400 },
      { line: [9, 10, 11, 12], say: 'Loss = mean of −log p over the <b>answer</b> tokens only: <b>' + f2(SL_L[0]) + '</b>. Without the mask, the prompt tokens would count too (' + f2(slLoss(SL_Z0, SL_ALL)) + ').', run: function (a) {
        slBase(a); slBars(a, 0, true);
        a.show('ftn-a-sl-loss'); a.text('ftn-a-sl-l0', f2(SL_L[0])); a.text('ftn-a-sl-l1', f2(slLoss(SL_Z0, SL_ALL)));
      }, wait: 3600 },
      { line: [13, 14, 15, 16, 17], say: 'Backward pass and update: the gradient is <b>zero</b> on masked tokens. Only the answer scores move up — by more where p was low.', run: function (a) {
        slBase(a); slBars(a, 1, true);
        a.show('ftn-a-sl-loss'); a.text('ftn-a-sl-l0', f2(SL_L[1])); a.text('ftn-a-sl-l1', '–');
        a.send('ftn-a-sl-loss', 'ftn-a-sl-c5', 'update', 'ok');
      }, wait: 3400 },
      { line: [14, 18], say: 'One pass over the data is an <b>epoch</b>. Loss falls: ' + SL_L.map(f2).join(' → ') + '. The prompt probabilities never changed.', run: function (a) {
        slBase(a); slBars(a, 3, true);
        a.hide('ftn-a-sl-loss'); slEpochs(a, 3);
      }, wait: 3600 },
      { line: [19], say: 'Now the right answer tokens get <b>' + SL_P[3].slice(SL_NP).map(f2).join(', ') + '</b>. Given this ticket, the model writes “shipping”.', run: function (a) {
        slBase(a); slBars(a, 3, true); slEpochs(a, 3);
        a.show('ftn-a-sl-gen'); a.add('ftn-a-sl-gen', 'glow');
      }, wait: 3200 },
      { line: [16], say: 'Real SFT does the same with millions of weights and thousands of examples: forward, masked loss, backward, update.', run: function (a) {
        a.rm('ftn-a-sl-gen', 'glow');
        a.show('ftn-a-sl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'when-finetune': {
      facts: [
        ['Prompting', 'Changes the input only. Fastest to try, no training, but long prompts cost tokens on every call'],
        ['RAG', 'Fetches documents at question time. Best for facts that change or must be cited'],
        ['Fine-tuning', 'Changes the weights with your examples. Best for a stable format, style or labelling task'],
        ['Order to try', 'Prompt → better prompt + examples → RAG (if facts are missing) → fine-tune (if behaviour is still wrong)'],
        ['Data needed', 'Hundreds to thousands of clean, labelled examples for a narrow task; more for broad behaviour'],
        ['Hidden costs', 'Training runs, hosting a custom model, re-training when the base model or the task changes']
      ],
      pitfalls: [
        'Fine-tuning to teach facts that change: the model keeps answering with old facts.',
        'Skipping the prompt baseline, so nobody knows if the fine-tune helped.',
        'Ignoring the upkeep: every new base model version means a new fine-tune and a new evaluation.'
      ],
      uses: [
        'Classifying tickets, emails or documents into many in-house categories.',
        'Making output follow a strict format or house style every time.',
        'Shortening prompts for a high-volume task to cut cost and latency.'
      ],
      interview: [
        { q: 'A team wants to fine-tune so the bot knows the latest product prices. What do you suggest?', a: 'Use RAG instead. Prices change, and fine-tuned knowledge goes stale and is hard to update or cite. Fine-tuning is for behaviour, not changing facts.' },
        { q: 'When can fine-tuning save money?', a: 'When a high-volume task needs long few-shot prompts. A fine-tuned model can do the task with a short prompt, so the token savings can outweigh the training and higher per-token price.' },
        { q: 'What do you need before you start a fine-tune?', a: 'A prompt-only baseline score, a clear target, enough clean labelled examples, and a held-out test set to compare the two.' }
      ]
    },

    'training-data': {
      facts: [
        ['Chat format', 'Each example: a list of messages (system, user, assistant). The assistant turn is what the model learns to write'],
        ['JSONL', 'One JSON object per line. Easy to stream, count, split and diff'],
        ['De-duplication', 'Compare a normalised key (case, spaces); near-duplicates can also be found with embeddings'],
        ['Validation split', 'Usually 10–20% held out, split after de-duplication so no example is in both sets'],
        ['PII', 'Mask or remove names, emails, phone numbers and IDs before training — models can repeat training text'],
        ['Label balance', 'Count examples per label; rare labels need more examples or the model will ignore them']
      ],
      pitfalls: [
        'Splitting before de-duplicating, so copies of test items sit in the training set.',
        'Training on old answers that were wrong or no longer policy.',
        'Mixing formats (different system prompts or label spellings) across examples.'
      ],
      uses: [
        'Turning a help-desk export into a ticket classifier training set.',
        'Building instruction data from approved past replies.',
        'Creating a fixed validation set to compare fine-tunes over time.'
      ],
      interview: [
        { q: 'Why must you de-duplicate before splitting train and validation?', a: 'Otherwise one copy can land in training and another in validation. The model has seen the answer, so validation scores look better than real-world performance.' },
        { q: 'What is the risk of leaving customer emails in training data?', a: 'Models can memorise and repeat training text, so private data could leak in answers. It may also break privacy rules. Mask or remove it first.' },
        { q: 'Is more data always better for fine-tuning?', a: 'No. A smaller set of clean, consistent, correct examples usually beats a larger noisy one, because the model copies whatever patterns it sees.' }
      ]
    },

    'sft-loop': {
      facts: [
        ['SFT', 'Supervised fine-tuning: train on (prompt, ideal answer) pairs with the normal next-token loss'],
        ['Teacher forcing', 'At every position the model is given the true previous tokens, not its own guesses'],
        ['Loss mask', 'Prompt tokens get weight 0, so only the answer tokens are learned (often called “train on completions only”)'],
        ['Cross-entropy', 'Loss per token is −log p(right token); 0 when p = 1, large when p is small'],
        ['Epoch', 'One full pass over the training set; fine-tunes often use only 1–3'],
        ['Different from the neural track', 'That lesson shows a general training loop; here the new parts are the joined sequence and the mask']
      ],
      pitfalls: [
        'Forgetting the mask, so the model also learns to imitate user messages.',
        'Leaving out the end token, so the model does not learn when to stop.',
        'Reading falling training loss as success without checking validation data.'
      ],
      uses: [
        'Teaching a fixed output format or label set.',
        'Instruction tuning a base model on question–answer pairs.',
        'Adapting tone and style from approved example replies.'
      ],
      interview: [
        { q: 'Why mask the prompt tokens in the loss?', a: 'We want the model to learn to produce answers given prompts. Counting prompt tokens spends learning on predicting user text, which is not the goal and can change behaviour in unwanted ways.' },
        { q: 'Why does the update move low-probability tokens more?', a: 'For −log p, the gradient on the right token’s score is −(1 − p). When p is small the gradient is large, so wrong-looking tokens get the biggest push.' },
        { q: 'Why include an end token in the answer?', a: 'So the model learns where the answer stops. Without it, the fine-tuned model may keep generating text after the label.' }
      ]
    }
  });
})();
