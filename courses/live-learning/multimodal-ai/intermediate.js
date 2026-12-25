/* Multimodal AI track — Intermediate (builder A): visual question answering, reading documents & charts, audio as tokens.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and id prefixed mma-a-; shared helpers such as .mma-a-note live in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var cells = function (n, cols, size) {
    return '<div class="mma-a-cells" style="grid-template-columns:repeat(' + cols + ',' + size + 'px);grid-auto-rows:' + size + 'px">' +
      range(n).map(function () { return '<i></i>'; }).join('') + '</div>';
  };
  var note = function (id, x, y, w) {
    return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'mma-a-note amber hidden' });
  };
  var say = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var kv = function (lbl, id) { return '<div class="mma-a-kv"><i>' + lbl + '</i><b id="' + id + '">–</b></div>'; };

  var S = [];

  /* ======================= 4. Visual question answering ======================= */
  var VQ_Q = ['What colour is the kettle?', 'How many mugs are there?', 'What does the sign say?', 'Is the plant left of the kettle?'];
  var VQ_TYPE = ['attribute', 'counting', 'reading', 'spatial'];
  var VQ_ANS = ['Red.', 'three', 'WASH CUPS', 'Yes'];
  var rep = function (v, n) { return range(n).map(function () { return v; }); };
  var VQ_H = [rep('red', 4).concat(['dark red']), rep('4', 4).concat(['3']), rep('wash cups', 5), rep('no', 4).concat(['yes'])];
  var VQ_NUM = { one: '1', two: '2', three: '3', four: '4' };
  var vqNorm = function (s) {                      /* same as norm() */
    s = s.toLowerCase().replace(/[^\w\s]/g, '').replace(/\b(a|an|the)\b/g, '');
    s = s.split(/\s+/).filter(Boolean).join(' ');
    return VQ_NUM[s] || s;
  };
  var VQ_N = VQ_ANS.map(function (a, i) { return VQ_H[i].filter(function (h) { return vqNorm(h) === vqNorm(a); }).length; });
  var VQ_ACC = VQ_N.map(function (n) { return Math.min(n / 3, 1); });
  var VQ_STRICT = VQ_ANS.filter(function (a, i) { return VQ_H[i].indexOf(a) >= 0; }).length;
  var VQ_MEAN = VQ_ACC.reduce(function (s, x) { return s + x; }, 0) / VQ_ACC.length;
  if (VQ_ANS.map(vqNorm).join('|') !== 'red|3|wash cups|yes' || VQ_N.join() !== '4,1,5,1' ||
    VQ_ACC.map(f2).join() !== '1.00,0.33,1.00,0.33' || VQ_STRICT !== 0 || f2(VQ_MEAN) !== '0.67') throw new Error('vqa: data');
  var VQ_HTXT = ['red ×4 · dark red ×1', '4 ×4 · 3 ×1', 'wash cups ×5', 'no ×4 · yes ×1'];
  var vqRows = ids('mma-a-v-r', 4);
  var vqCell = function (k, c) { return 'mma-a-v-r' + k + c; };
  var vqCol = function (c) { return vqRows.map(function (r) { return r + c; }); };
  var vqRaw = function (a) { VQ_ANS.forEach(function (s, k) { a.text(vqCell(k, 'a'), '“' + s + '”'); }); };
  var vqNormed = function (a) { VQ_ANS.forEach(function (s, k) { a.text(vqCell(k, 'a'), vqNorm(s)); }); };
  var vqScores = function (a) {
    VQ_ACC.forEach(function (x, k) {
      a.text(vqCell(k, 's'), f2(x)); tone(a, vqRows[k], x === 1 ? 'green' : 'red');
    });
  };

  S.push({
    level: 'mid', id: 'vqa', title: 'Asking Questions about Images', pillar: 'Vision + language', file: 'vqa.py',
    tag: '<b>Visual question answering</b>: give a model a photo and a question, get a short answer. Scoring it fairly needs <b>normalising</b> and <b>several human answers</b>.',
    code: [
      'import re',
      'NUM = {"one": "1", "two": "2",',
      '       "three": "3", "four": "4"}',
      'def norm(a):                 # tidy text',
      '    a = re.sub(r"[^\\w\\s]", "", a.lower())',
      '    a = re.sub(r"\\b(a|an|the)\\b", "", a)',
      '    a = " ".join(a.split())',
      '    return NUM.get(a, a)',
      'def vqa_acc(ans, humans):',
      '    n = sum(norm(ans) == norm(h)',
      '            for h in humans)',
      '    return min(n / 3, 1.0)',
      'ANS = ["Red.", "three", "WASH CUPS", "Yes"]',
      'def vlm(image, q):           # stand-in',
      '    return ANS[QS.index(q)]',
      'QS = ["What colour is the kettle?",',
      '      "How many mugs are there?",',
      '      "What does the sign say?",',
      '      "Is the plant left of the kettle?"]',
      'H = [["red"] * 4 + ["dark red"],  # 5 people',
      '     ["4"] * 4 + ["3"],',
      '     ["wash cups"] * 5,',
      '     ["no"] * 4 + ["yes"]]',
      'out = [vlm("kitchen.jpg", q) for q in QS]',
      'pairs = list(zip(out, H))',
      'strict = [a in h for a, h in pairs]',
      'print(sum(strict))           # 0 of 4',
      'acc = [vqa_acc(a, h) for a, h in pairs]',
      'print([round(x, 2) for x in acc])',
      'print(sum(acc) / len(acc))   # 0.67'
    ].join('\n'),
    html: svg() +
      I('mma-a-v-img', 20, 16, '<div class="mma-a-kit">' +
        '<span class="mma-a-sign">WASH CUPS</span>' +
        '<span class="mma-a-em" style="left:22px;top:118px">☕</span><span class="mma-a-em" style="left:62px;top:118px">☕</span>' +
        '<span class="mma-a-em" style="left:102px;top:118px">☕</span><span class="mma-a-em mma-a-half" style="left:136px;top:122px">☕</span>' +
        '<span class="mma-a-em mma-a-lg" style="left:144px;top:86px">🫖</span><span class="mma-a-em mma-a-lg" style="left:212px;top:84px">🪴</span>' +
        '<span class="mma-a-ring hidden" id="mma-a-v-k1" style="left:128px;top:112px;width:48px;height:48px"></span>' +
        '<span class="mma-a-ring hidden" id="mma-a-v-k3" style="left:204px;top:76px;width:64px;height:66px"></span>' +
        '<div class="mma-a-shelf"></div></div>', { w: 300, h: 226, cls: 'mma-a-frame hidden' }) +
      I('mma-a-v-pipe', 20, 256, '<span class="chip purple">🖼 photo</span><b>+</b><span class="chip blue">❓ question</span><b>→</b>' +
        '<span class="chip gray">🧠</span><b>→</b><span class="chip green">answer</span>', { w: 300, cls: 'mma-a-pipe hidden' }) +
      I('mma-a-v-mean', 20, 304, '<div class="hd" id="mma-a-v-mh">score</div><div class="mma-a-big"><b id="mma-a-v-mb">–</b><span id="mma-a-v-ms">–</span></div>',
        { w: 300, cls: 'card gray hidden' }) +
      I('mma-a-v-head', 336, 16, '<span>question</span><span>model answer</span><span>5 people said</span><span>score</span>', { w: 444, cls: 'mma-a-vh hidden' }) +
      vqRows.map(function (id, k) {
        return I(id, 336, 42 + k * 62, '<span class="mma-a-vq"><b class="mma-a-tagn">' + VQ_TYPE[k] + '</b>' + VQ_Q[k] + '</span>' +
          '<span class="mma-a-va" id="' + id + 'a">…</span><span class="mma-a-vhm" id="' + id + 'h">–</span><b class="mma-a-vs" id="' + id + 's">–</b>',
        { w: 444, h: 54, cls: 'mma-a-vrow gray hidden' });
      }).join('') +
      note('mma-a-v-note', 336, 298, 444) +
      moral('mma-a-v-moral', 398, 'Normalise, compare with several people, and report counting and spatial separately'),
    steps: [
      { line: [15, 16, 17, 18], say: 'A photo of a kitchen counter and four questions about it. Each question tests a different skill.', run: function (a) {
        a.show('mma-a-v-img mma-a-v-head'); a.show(vqRows);
      }, wait: 3000 },
      { line: [13, 14], say: 'How VQA works: the photo becomes <b>image tokens</b>, the question becomes text tokens, and one model writes a short answer.', run: function (a) {
        a.show('mma-a-v-pipe');
        say(a, 'mma-a-v-note', 'blue', 'Same model as in “What multimodal means” — the task is just a question plus a photo, with a short answer expected.');
      }, wait: 3200 },
      { line: [12, 23], say: 'The model answers all four: “Red.”, “three”, “WASH CUPS” and “Yes”.', run: function (a) {
        vqRaw(a);
        vqRows.forEach(function (id, k) { a.flash(vqCell(k, 'a'), 'pulse'); });
        a.hide('mma-a-v-note');
      }, wait: 2800 },
      { line: [19, 20, 21, 22], say: 'To score it, <b>5 people</b> answered each question too. They do not always agree: one said “dark red”.', run: function (a) {
        VQ_HTXT.forEach(function (t, k) { a.text(vqCell(k, 'h'), t); });
      }, wait: 3000 },
      { line: [24, 25, 26], say: 'Strict string match gives <b>' + VQ_STRICT + ' of 4</b>. “Red.” is not “red”. The answers are mostly right — the <b>format</b> is what fails.', run: function (a) {
        vqRaw(a);
        a.show('mma-a-v-mean'); tone(a, 'mma-a-v-mean', 'red');
        a.text('mma-a-v-mh', 'strict string match'); a.set('mma-a-v-mb', VQ_STRICT + ' / 4'); a.text('mma-a-v-ms', 'looks broken');
        tone(a, vqRows, 'red'); a.text(vqCol('s'), '✗');
      }, wait: 3200 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: '<b>Normalise</b> first: lower case, drop punctuation and “a/an/the”, turn number words into digits. “three” becomes <b>3</b>.', run: function (a) {
        vqNormed(a); tone(a, vqRows, 'gray'); a.text(vqCol('s'), '–');
        a.hide('mma-a-v-mean');
        vqRows.forEach(function (id, k) { a.flash(vqCell(k, 'a'), 'changed'); });
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 27, 28], say: '<b>VQA accuracy</b> = min(people who agree ÷ 3, 1). Agreeing with 3 or more people scores 1; with only 1 person, 0.33.', run: function (a) {
        vqNormed(a); vqScores(a);
        say(a, 'mma-a-v-note', 'amber', 'Partial credit for answers only some people gave: a fair score when the “right answer” is fuzzy.');
      }, wait: 3400 },
      { line: 29, say: 'Mean <b>' + f2(VQ_MEAN) + '</b>. Split by type: attribute ✓, reading ✓, but <b>counting</b> missed the half-hidden mug and <b>spatial</b> got left and right wrong.', run: function (a) {
        vqNormed(a); vqScores(a);
        a.show('mma-a-v-mean'); tone(a, 'mma-a-v-mean', 'amber');
        a.text('mma-a-v-mh', 'VQA accuracy · mean'); a.set('mma-a-v-mb', f2(VQ_MEAN)); a.text('mma-a-v-ms', 'counting ✗ · spatial ✗');
        a.show('mma-a-v-k1 mma-a-v-k3');
        say(a, 'mma-a-v-note', 'red', 'Counting and left/right are classic weak spots. One average hides them — report <b>per question type</b>.');
      }, wait: 3800 },
      { line: [3, 8, 29], say: 'Fair VQA scoring: normalise the text, compare with several people, and look at each skill on its own.', run: function (a) {
        a.hide('mma-a-v-note');
        a.show('mma-a-v-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Reading documents & charts ======================= */
  var DC_TRUE = [42, 58, 51, 69], DC_TOTAL = 220, DC_PPU = 2.5, DC_BASE = 290;
  var DC_READ = DC_TRUE.slice(); DC_READ[2] = 57;                        /* the misread */
  var sum = function (arr) { return arr.reduce(function (s, x) { return s + x; }, 0); };
  var growth = function (t) { return [1, 2, 3].map(function (k) { return t[k] - t[k - 1]; }); };
  var best = function (g) { var b = 0; g.forEach(function (v, i) { if (v > g[b]) b = i; }); return b + 1; };  /* quarter index */
  var DC_G1 = growth(DC_READ), DC_G2 = growth(DC_TRUE);
  var DC_PX = DC_TRUE[2] * DC_PPU;
  if (sum(DC_TRUE) !== DC_TOTAL || sum(DC_READ) !== 226 || DC_G1.join() !== '16,-1,12' || best(DC_G1) !== 1 ||
    DC_G2.join() !== '16,-7,18' || best(DC_G2) !== 3 || DC_PX !== 127.5 || DC_PX / DC_PPU !== 51) throw new Error('doc-understanding: data');
  var DC_OCR = ['Sign-ups (k)', 'Q1', 'Q2', 'Q3', 'Q4', 'Total 220'];
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };
  var dcBarX = function (k) { return 92 + k * 72; };
  var dcTable = function (a, vals, bad) {
    a.show('mma-a-d-tab');
    vals.forEach(function (v, k) {
      a.text('mma-a-d-t' + k, String(v));
      if (bad === k) a.add('mma-a-d-t' + k, 'mma-a-bad'); else a.rm('mma-a-d-t' + k, 'mma-a-bad');
    });
  };
  var dcSum = function (a, s, ok) {
    a.text('mma-a-d-ts', s === null ? '–' : s + (ok ? ' ✓' : ' ≠ 220 ✗'));
    tone(a, 'mma-a-d-tab', s === null ? 'blue' : ok ? 'green' : 'red');
  };
  var dcGrowth = function (a, g, tn) {
    a.show('mma-a-d-gr'); tone(a, 'mma-a-d-gr', tn);
    g.forEach(function (v, k) { a.text('mma-a-d-g' + k, sgn(v)); });
    a.text('mma-a-d-gb', 'Q' + (best(g) + 1) + ' grew most');
  };

  S.push({
    level: 'mid', id: 'doc-understanding', title: 'Reading Documents & Charts', pillar: 'Documents', file: 'chart_qa.py',
    tag: 'A vision-language model can read a <b>chart</b> that OCR cannot. Ask it for a <b>table</b>, then <b>check</b> the table against numbers the document already prints.',
    code: [
      'TOTAL = 220            # printed on chart',
      'PX_PER_UNIT = 2.5      # axis: 80 = 200 px',
      'def ocr(img):          # words only',
      '    return ["Sign-ups (k)", "Q1", "Q2",',
      '            "Q3", "Q4", "Total 220"]',
      'TRUE = {"Q1": 42, "Q2": 58,  # the chart',
      '        "Q3": 51, "Q4": 69}',
      'def vlm_read(img, crop=None):  # stand-in',
      '    if crop:                   # zoomed in',
      '        return TRUE[crop]',
      '    return {**TRUE, "Q3": 57}  # misread',
      'def best_growth(t):',
      '    q = list(t)',
      '    g = {b: t[b] - t[a]',
      '         for a, b in zip(q, q[1:])}',
      '    return max(g, key=g.get), g',
      'table = vlm_read("chart.png")',
      'print(best_growth(table))   # Q2: wrong',
      'if sum(table.values()) != TOTAL:',
      '    for q in table:         # re-read bars',
      '        table[q] = vlm_read("chart.png", q)',
      'print(127.5 / PX_PER_UNIT)  # Q3 bar: 51',
      'print(sum(table.values()))  # 220',
      'print(best_growth(table))   # Q4 +18'
    ].join('\n'),
    html: svg() +
      I('mma-a-d-chart', 20, 14, '<div class="hd">ShopCo app sign-ups (thousands)</div>', { w: 360, h: 330, cls: 'card gray hidden' }) +
      [0, 20, 40, 60, 80].map(function (v) {
        var y = DC_BASE - v * DC_PPU;
        return I('mma-a-d-y' + v, 36, y - 7, String(v), { w: 30, cls: 'mma-a-ytk hidden' }) +
          I('mma-a-d-l' + v, 72, y, '', { w: 292, cls: 'mma-a-gl hidden' });
      }).join('') +
      DC_TRUE.map(function (v, k) {
        return I('mma-a-d-b' + k, dcBarX(k), DC_BASE - v * DC_PPU, '', { w: 48, h: v * DC_PPU, cls: 'mma-a-bar blue hidden' }) +
          I('mma-a-d-q' + k, dcBarX(k), DC_BASE + 6, 'Q' + (k + 1), { w: 48, cls: 'mma-a-xtk hidden' });
      }).join('') +
      I('mma-a-d-tot', 250, 318, 'Total 220', { w: 114, cls: 'mma-a-ptot hidden' }) +
      I('mma-a-d-zoom', dcBarX(2) - 8, DC_BASE - DC_PX - 10, '', { w: 64, h: DC_PX + 14, cls: 'mma-a-zoom hidden' }) +
      I('mma-a-d-meas', dcBarX(2) - 36, DC_BASE - DC_PX - 44, '127.5 px ÷ 2.5 = <b>51</b>', { cls: 'mma-a-meas hidden' }) +
      I('mma-a-d-qq', 400, 14, 'question: <b>Which quarter grew the most?</b>', { w: 380, cls: 'chip blue hidden' }) +
      I('mma-a-d-ocr', 400, 58, '<div class="hd">OCR · words only</div><div class="mma-a-words">' +
        DC_OCR.map(function (w) { return '<i>' + w + '</i>'; }).join('') + '</div><div class="mma-a-verd">bar heights are not text → no numbers ✗</div>',
      { w: 380, cls: 'card red hidden' }) +
      I('mma-a-d-tab', 400, 150, '<div class="hd">model’s table</div>' +
        DC_TRUE.map(function (v, k) { return kv('Q' + (k + 1), 'mma-a-d-t' + k); }).join('') + kv('sum', 'mma-a-d-ts'),
      { w: 180, cls: 'card blue hidden' }) +
      I('mma-a-d-gr', 600, 150, '<div class="hd">growth</div>' +
        [1, 2, 3].map(function (k) { return kv('Q' + k + ' → Q' + (k + 1), 'mma-a-d-g' + (k - 1)); }).join('') +
        '<div class="mma-a-verd" id="mma-a-d-gb">–</div>', { w: 180, cls: 'card gray hidden' }) +
      note('mma-a-d-note', 400, 336, 380) +
      moral('mma-a-d-moral', 398, 'Extract a table, then check it against numbers the page already gives you'),
    steps: [
      { line: 16, say: 'A ShopCo report has a bar chart of app sign-ups. The bars carry <b>no printed numbers</b>, only a total. Question: which quarter grew the most?', run: function (a) {
        a.show('mma-a-d-chart mma-a-d-qq mma-a-d-tot');
        a.show(['mma-a-d-y0', 'mma-a-d-y20', 'mma-a-d-y40', 'mma-a-d-y60', 'mma-a-d-y80', 'mma-a-d-l0', 'mma-a-d-l20', 'mma-a-d-l40', 'mma-a-d-l60', 'mma-a-d-l80']);
        a.show(ids('mma-a-d-b', 4)); a.show(ids('mma-a-d-q', 4));
      }, wait: 3200 },
      { line: [2, 3, 4], say: '<b>OCR</b> reads the words: title, Q1–Q4, “Total 220”. But a bar’s height is not text, so OCR alone cannot answer.', run: function (a) {
        a.show('mma-a-d-ocr');
        say(a, 'mma-a-d-note', 'amber', 'The applied-ai track’s Document AI lesson extracts invoice <b>fields</b> with OCR. Charts need the model to <b>see</b> shapes.');
      }, wait: 3400 },
      { line: [5, 6, 7, 10, 16], say: 'A vision-language model looks at the picture itself and writes a <b>table</b>. It reads Q3 as <b>57</b>. Nothing looks wrong yet.', run: function (a) {
        a.add('mma-a-d-ocr', 'dim');
        dcTable(a, DC_READ, -1); dcSum(a, null, false);
        a.send('mma-a-d-chart', 'mma-a-d-tab', 'table');
        a.hide('mma-a-d-note');
      }, wait: 3200 },
      { line: [11, 12, 13, 14, 15, 17], say: 'From that table, the answer would be <b>Q2</b> (+16). Confident — and wrong, as we will see.', run: function (a) {
        dcGrowth(a, DC_G1, 'gray');
      }, wait: 3000 },
      { line: [0, 18], say: '<b>Check</b>: the table sums to <b>' + sum(DC_READ) + '</b>, but the chart prints <b>Total 220</b>. Something was misread.', run: function (a) {
        dcTable(a, DC_READ, -1); dcSum(a, sum(DC_READ), false);
        a.add('mma-a-d-tot', 'mma-a-hot'); tone(a, 'mma-a-d-gr', 'red');
        a.flash('mma-a-d-tab', 'shake');
      }, wait: 3200 },
      { line: [8, 9, 19, 20], say: 'Re-read each bar from a <b>zoomed crop</b>. Close up, Q3 is <b>51</b>, not 57.', run: function (a) {
        a.rm('mma-a-d-tot', 'mma-a-hot');
        a.show('mma-a-d-zoom'); tone(a, 'mma-a-d-b2', 'amber');
        dcTable(a, DC_TRUE, 2); dcSum(a, null, false);
      }, wait: 3000 },
      { line: [1, 21], say: 'A second check from geometry: the Q3 bar is 127.5 px tall, and the axis gives 2.5 px per unit, so 127.5 ÷ 2.5 = <b>51</b>.', run: function (a) {
        a.show('mma-a-d-meas');
      }, wait: 3200 },
      { line: 22, say: 'Now the table sums to <b>220</b> — it matches the printed total.', run: function (a) {
        dcTable(a, DC_TRUE, 2); dcSum(a, sum(DC_TRUE), true);
        a.add('mma-a-d-tot', 'mma-a-ok');
      }, wait: 2800 },
      { line: 23, say: 'Recompute the growth: Q2 +16, Q3 −7, Q4 <b>+18</b>. The answer flips to <b>Q4</b> — one misread digit changed the conclusion.', run: function (a) {
        dcGrowth(a, DC_G2, 'green'); a.add('mma-a-d-gr', 'glow');
        say(a, 'mma-a-d-note', 'green', 'Checks that cost nothing: totals, row sums, axis maths, dates in range. Use what the page already prints.');
      }, wait: 3600 },
      { line: [16, 18, 22], say: 'Let the model turn the chart into a table, then verify the table before you trust any answer built on it.', run: function (a) {
        a.rm('mma-a-d-gr', 'glow'); a.hide('mma-a-d-note');
        a.show('mma-a-d-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Audio as tokens ======================= */
  var AU_SR = 16000, AU_HOP = AU_SR / 100, AU_WIN = AU_SR / 40, AU_MELS = 80, AU_SEC = 10, AU_STRIDE = 2, AU_STACK = 4;
  var AU_SAMPLES = AU_SEC * AU_SR, AU_FRAMES = AU_SAMPLES / AU_HOP, AU_ENC = AU_FRAMES / AU_STRIDE, AU_TOK = Math.floor(AU_ENC / AU_STACK);
  var AU_RATE = AU_TOK / AU_SEC;
  var AU_SAY = 'Hi, this is Ren Mori. My order came today, but the box was crushed and one mug is broken. Can you send a new one before Friday, please?';
  var AU_WORDS = AU_SAY.split(' ').length, AU_TXT = Math.round(AU_WORDS * 1.3);
  var AU_MIN = 60 * AU_RATE, AU_HOUR = 3600 * AU_RATE;
  if (AU_HOP !== 160 || AU_WIN !== 400 || AU_SAMPLES !== 160000 || AU_FRAMES !== 1000 || AU_ENC !== 500 || AU_TOK !== 125 ||
    AU_RATE !== 12.5 || AU_WORDS !== 28 || AU_TXT !== 36 || AU_MIN !== 750 || AU_HOUR !== 45000) throw new Error('audio-tokens: data');
  var auWave = (function () {                       /* a fixed, speech-like wiggle */
    var d = 'M0,22', n = 368;
    for (var k = 1; k <= n; k++) {
      var env = Math.max(0, Math.sin(k / 23) * 0.6 + Math.sin(k / 7.3) * 0.4);
      d += ' L' + (k * 2) + ',' + (22 + Math.sin(k * 1.7) * 18 * env).toFixed(1);
    }
    return '<svg class="mma-a-wv" width="736" height="44" viewBox="0 0 736 44"><path d="' + d + '"/></svg>';
  })();
  var auHeat = range(40 * 10).map(function (k) {
    var c = k % 40, r = Math.floor(k / 40);
    var v = Math.max(0, Math.sin(c / 3.1) * 0.5 + 0.5) * Math.max(0, 1 - Math.abs(r - 3 - (c % 5) / 2) / 5);
    return '<i style="background:color-mix(in srgb,var(--purple) ' + Math.round(8 + v * 82) + '%,var(--card))"></i>';
  }).join('');
  var AU_LAD = [[comma(AU_SAMPLES), 'samples'], [comma(AU_FRAMES), 'frames × 80'], [String(AU_ENC), 'encoder steps'], [String(AU_TOK), 'tokens']];
  var AU_LTN = ['gray', 'blue', 'purple', 'green'];
  var auLad = ids('mma-a-a-l', 4);

  S.push({
    level: 'mid', id: 'audio-tokens', title: 'Audio as Tokens', pillar: 'Audio', file: 'audio_tokens.py',
    tag: 'Sound becomes tokens in four steps: <b>samples → frames → spectrogram → encoder tokens</b>. The count per second sets the cost of every voice note.',
    code: [
      'import numpy as np',
      'SR = 16_000          # samples per second',
      'HOP = SR // 100      # a frame every 10 ms',
      'WIN = SR // 40       # each frame 25 ms',
      'MELS = 80            # frequency bands',
      'def spectrogram(wave):     # stand-in',
      '    n = len(wave) // HOP   # 1000 frames',
      '    # real: energy per band in each WIN',
      '    return np.zeros((n, MELS))',
      'def encoder(spec, stride=2):',
      '    return spec[::stride]  # 500 steps',
      'def adapter(h, stack=4):',
      '    n = len(h) // stack',
      '    return h[:n * stack].reshape(n, -1)',
      'wave = np.zeros(10 * SR)   # 10 s note',
      'print(len(wave))           # 160000',
      'spec = spectrogram(wave)',
      'print(spec.shape)          # (1000, 80)',
      'tok = adapter(encoder(spec))',
      'print(len(tok), len(tok) / 10)  # 125 12.5',
      'words = 28                 # transcript',
      'print(round(words * 1.3))  # ~36 text',
      'print(60 * 12.5, 3600 * 12.5)'
    ].join('\n'),
    html: svg() +
      I('mma-a-a-wave', 20, 12, '<div class="hd">🎙 voice note · 10 s · 16 kHz</div>' + auWave, { w: 760, h: 92, cls: 'card green hidden' }) +
      I('mma-a-a-fr', 20, 116, '<div class="hd">frames</div><div class="mma-a-win">' +
        [0, 1, 2].map(function (k) { return '<i style="left:' + (k * 40) + 'px"></i>'; }).join('') + '</div>' +
        '<div class="mma-a-cnt">25 ms window · every 10 ms</div>', { w: 250, h: 120, cls: 'card blue hidden' }) +
      I('mma-a-a-sp', 284, 116, '<div class="hd">spectrogram · 80 bands</div><div class="mma-a-heat">' + auHeat + '</div>',
        { w: 250, h: 120, cls: 'card purple hidden' }) +
      I('mma-a-a-tk', 548, 116, '<div class="hd">tokens for the LLM</div>' + cells(AU_TOK, 25, 7) +
        '<div class="mma-a-cnt"><b>' + AU_RATE + '</b> tokens per second</div>', { w: 232, h: 120, cls: 'card green hidden' }) +
      auLad.map(function (id, k) {
        return I(id, 20 + k * 194, 250, '<b>' + AU_LAD[k][0] + '</b><span>' + AU_LAD[k][1] + '</span>', { w: 178, h: 56, cls: 'mma-a-lad ' + AU_LTN[k] + ' hidden' });
      }).join('') +
      note('mma-a-a-note', 20, 320, 760) +
      moral('mma-a-a-moral', 398, 'Samples → frames → spectrogram → tokens: ~12.5 tokens for every second of sound'),
    steps: [
      { line: 14, say: 'A customer leaves a <b>10-second</b> voice note. To the computer it is only a wiggly line of air pressure.', run: function (a) {
        a.show('mma-a-a-wave');
      }, wait: 2800 },
      { line: [1, 15], say: 'The microphone measures that pressure <b>16,000</b> times a second: 10 s = <b>160,000</b> numbers. Far too many to be tokens.', run: function (a) {
        a.show('mma-a-a-l0'); a.flash('mma-a-a-l0', 'pulse');
      }, wait: 3000 },
      { line: [2, 3, 6], say: 'Cut the sound into short <b>frames</b>: a 25 ms window every 10 ms, so they overlap. 10 s → <b>1,000</b> frames.', run: function (a) {
        a.show('mma-a-a-fr'); a.show('mma-a-a-l1');
        a.send('mma-a-a-l0', 'mma-a-a-l1', '÷ 160');
      }, wait: 3200 },
      { line: [4, 5, 7, 8, 16, 17], say: 'Each frame becomes <b>80 numbers</b>: the energy in 80 frequency bands. The result, 1,000 × 80, is a <b>spectrogram</b> — sound drawn as a picture.', run: function (a) {
        a.show('mma-a-a-sp');
        say(a, 'mma-a-a-note', 'purple', 'Low bands at the bottom, high at the top, time from left to right. Vowels, hisses and pauses all leave a visible shape.');
      }, wait: 3600 },
      { line: [9, 10], say: 'An <b>audio encoder</b> (a Transformer) reads the spectrogram and halves the time steps: <b>500</b> feature vectors.', run: function (a) {
        a.show('mma-a-a-l2'); a.send('mma-a-a-l1', 'mma-a-a-l2', '÷ 2');
        a.hide('mma-a-a-note');
      }, wait: 3000 },
      { line: [11, 12, 13, 18, 19], say: 'An <b>adapter</b> stacks 4 neighbours into one token in the LLM’s width: <b>125</b> tokens, or <b>12.5 per second</b>.', run: function (a) {
        a.show('mma-a-a-l3'); a.send('mma-a-a-l2', 'mma-a-a-l3', '÷ 4');
        a.spawn('mma-a-a-tk', 'mma-a-a-l3');
      }, wait: 3200 },
      { line: [20, 21], say: 'The transcript has ' + AU_WORDS + ' words ≈ <b>' + AU_TXT + '</b> text tokens. Audio costs about 3.5× more — but it keeps the <b>tone</b>, the pauses and the street noise.', run: function (a) {
        say(a, 'mma-a-a-note', 'amber', '“' + AU_SAY + '” · <b>' + AU_TXT + '</b> text tokens vs <b>' + AU_TOK + '</b> audio tokens. Only the audio shows the caller sounds upset.');
      }, wait: 3800 },
      { line: 22, say: 'Scale it up: 1 minute = <b>' + AU_MIN + '</b> tokens, 1 hour = <b>' + comma(AU_HOUR) + '</b>. Long recordings are split into chunks, or transcribed first.', run: function (a) {
        say(a, 'mma-a-a-note', 'red', '1 min → <b>' + AU_MIN + '</b> tokens · 1 h → <b>' + comma(AU_HOUR) + '</b> tokens. Choose: send audio (tone, speakers) or a transcript (cheap).');
      }, wait: 3600 },
      { line: [6, 10, 13], say: 'The same idea as image patches: chop the signal, encode it, and hand the LLM a short row of tokens. (To <b>speak</b>, models use a different kind: discrete codec tokens.)', run: function (a) {
        a.hide('mma-a-a-note');
        a.show('mma-a-a-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'vqa': {
      facts: [
        ['VQA', 'Visual question answering: image + question in, short answer out'],
        ['Normalising', 'Lower case, strip punctuation and articles, map number words to digits before comparing'],
        ['VQA accuracy', '<code>min(people who gave this answer ÷ 3, 1)</code>, so answers some people gave get partial credit'],
        ['Question types', 'Attribute, counting, reading text, spatial relations, yes/no — report each one separately'],
        ['Open answers', 'Long free-text answers need a different scorer, such as a rubric or an LLM judge']
      ],
      pitfalls: [
        'Strict string matching that marks “Red.” wrong against “red”.',
        'One average that hides a model which cannot count.',
        'Test photos that leak the answer in a caption or file name.'
      ],
      uses: [
        'Accessibility: answering questions about a photo for blind and low-vision users.',
        'Retail: “Is this the right size of box?” checks from a phone photo.',
        'Quality checks on factory or shelf images.'
      ],
      interview: [
        { q: 'Why compare with several human answers?', a: 'Many visual questions have more than one acceptable answer (“red” vs “dark red”). Several annotators show what people accept, and partial credit reflects that.' },
        { q: 'Which question types are usually hardest?', a: 'Counting, especially with hidden or overlapping objects, and spatial relations such as left/right. Reading small text is hard at low resolution.' },
        { q: 'How would you evaluate a VQA feature before launch?', a: 'Collect real user photos and questions, get several human answers, normalise, score with VQA accuracy, and report by question type with examples of failures.' }
      ]
    },

    'doc-understanding': {
      facts: [
        ['OCR pipeline', 'Find words and positions first, then reason over the text — strong on text, blind to shapes'],
        ['OCR-free reading', 'A vision-language model reads the page image directly: charts, layout, checkboxes'],
        ['Chart to table', 'Ask for a structured table first; answer questions from the table, not from a free-text glance'],
        ['Free checks', 'Printed totals, row sums, axis scale, units and date ranges catch many misreads'],
        ['Zoom', 'Cropping a region at full resolution fixes many small-text and thin-bar errors']
      ],
      pitfalls: [
        'Trusting a fluent answer about a chart without seeing the numbers it was built on.',
        'Downscaling a dense page so tick labels become unreadable.',
        'Ignoring reading order on two-column pages, which mixes sentences from different columns.'
      ],
      uses: [
        'Turning report charts into data for a spreadsheet.',
        'Answering questions about slides and dashboards.',
        'Reading forms with checkboxes and stamps that OCR misses.'
      ],
      interview: [
        { q: 'When is OCR not enough?', a: 'When the meaning is in shapes or layout: bar heights, lines on a chart, checked boxes, arrows, or which label belongs to which value.' },
        { q: 'How do you make chart answers more reliable?', a: 'Extract a table first, validate it against printed totals and the axis scale, re-read doubtful values from zoomed crops, then compute the answer in code.' },
        { q: 'Why compute in code instead of asking the model?', a: 'Once the numbers are in a table, arithmetic in code is exact and repeatable; the model is better used for reading than for adding.' }
      ]
    },

    'audio-tokens': {
      facts: [
        ['Sample rate', 'Speech models often use 16 kHz: 16,000 numbers per second'],
        ['Frames', 'Short overlapping windows, e.g. 25 ms long every 10 ms = 100 frames per second'],
        ['Spectrogram', 'Energy per frequency band for each frame; mel bands space frequencies the way people hear them'],
        ['Encoder + adapter', 'Shrinks time steps (stride, stacking) and maps to the LLM’s token width'],
        ['Codec tokens', 'For generating speech, a neural audio codec turns sound into discrete codes the model can predict']
      ],
      pitfalls: [
        'Sending hours of audio straight to a model and hitting the context limit.',
        'Resampling mistakes: feeding 44.1 kHz audio to a model trained on 16 kHz.',
        'Throwing away the audio after transcription when tone or speaker matters.'
      ],
      uses: [
        'Voice notes in support tickets.',
        'Meeting audio summarised with who sounded unsure or upset.',
        'Spoken questions about an image (“what is this?” plus a photo).'
      ],
      interview: [
        { q: 'Why not feed raw samples to an LLM?', a: 'Far too many: 16,000 per second. Framing, a spectrogram and an encoder compress a second of sound to around 10–50 tokens.' },
        { q: 'Audio tokens or transcript?', a: 'A transcript is cheaper and enough for content. Audio tokens keep tone, emotion, pauses and background sound, at a higher token cost.' },
        { q: 'What is a spectrogram?', a: 'A time × frequency grid of energies, built by taking a short window of sound every few milliseconds and measuring the strength of each frequency band.' }
      ]
    }
  });
})();
