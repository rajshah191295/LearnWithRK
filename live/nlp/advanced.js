/* NLP track — advanced lessons: beam search, BERT masked language modeling, LDA topic modeling.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below; every step's end state is
 * static, so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS classes live in advanced.css (xn-*). Exposed as window.LL_ADVANCED. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.0+$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  /* probability without the leading zero: 0.8 -> .8 */
  var pr = function (p, d) { return p.toFixed(d === undefined ? 2 : d).replace(/^0/, ''); };
  /* 12.5px monospace chip width */
  var cw = function (s) { return Math.round(s.length * 7.6 + 20); };

  var S = [];

  /* ======================= 1. Beam Search ======================= */
  /* toy LM: P(next | "The") and P(next | "The w1"), top 3 candidates each */
  var B1 = [['nice', 0.5], ['dog', 0.4], ['car', 0.1]];
  var B2 = [[['woman', 0.4], ['house', 0.25], ['guy', 0.2]],     /* after "The nice" */
    [['has', 0.8], ['runs', 0.1], ['barks', 0.06]]];               /* after "The dog"  */
  var L1 = B1.map(function (c) { return Math.log(c[1]); });        /* −0.69 −0.92 −2.30 */
  var LEAF = [];                                                   /* 6 candidates after step 2 */
  B2.forEach(function (row, j) {
    row.forEach(function (c) {
      LEAF.push({ j: j, w: c[0], p: c[1], lp: L1[j] + Math.log(c[1]) });
    });
  });
  var ORDER = range(6).sort(function (x, y) { return LEAF[y].lp - LEAF[x].lp; });
  var TOP = ORDER.slice(0, 2);                                     /* dog has −1.14, nice woman −1.61 */
  var GLEAF = 0;                                                   /* greedy: nice (0.5) → woman (0.4) */
  var BEST = LEAF[TOP[0]], GRD = LEAF[GLEAF];
  var bsD1Y = [98, 262, 336], bsLY = [48, 98, 148, 212, 262, 312];
  var bsNode = function (id, x, y, w, h, word, sub) {
    return I(id, x, y, '<b>' + word + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'xn-node hidden' });
  };
  var bsC = function (x1, y1, x2, y2) {
    var m = (x1 + x2) / 2;
    return 'M ' + x1 + ' ' + y1 + ' C ' + m + ' ' + y1 + ', ' + m + ' ' + y2 + ', ' + x2 + ' ' + y2;
  };
  var bsW1 = function (i) { return bsC(116, 202, 160, bsD1Y[i] + 22); };
  var bsW2 = function (k) { return bsC(300, bsD1Y[LEAF[k].j] + 22, 360, bsLY[k] + 21); };
  var seqOf = function (k) { return 'The ' + B1[LEAF[k].j][0] + ' ' + LEAF[k].w; };
  S.push({
    id: 'beam-search', title: 'Beam Search Decoding', pillar: 'Generation', file: 'beam.py',
    tag: 'Decode by keeping the <b>k best partial sentences</b>, ranked by summed log-probability, instead of one greedy guess.',
    code: [
      'from math import log',
      '# next_probs(seq) -> {word: prob} from a',
      '# language model (top 3 shown on stage)',
      '',
      'def beam_search(k=2, steps=2):',
      '    beams = [(["The"], 0.0)]  # (seq, logp)',
      '    for _ in range(steps):',
      '        cand = []',
      '        for seq, lp in beams:',
      '            probs = next_probs(seq)',
      '            for w, p in probs.items():',
      '                c = (seq + [w], lp + log(p))',
      '                cand.append(c)',
      '        cand.sort(key=lambda c: -c[1])',
      '        beams = cand[:k]      # prune to k',
      '    return beams[0]',
      "# (['The','dog','has'], -1.14)  p = 0.32",
      '',
      'def greedy(steps=2):',
      '    seq, lp = ["The"], 0.0',
      '    for _ in range(steps):',
      '        p = next_probs(seq)',
      '        w = max(p, key=p.get)',
      '        seq, lp = seq + [w], lp + log(p[w])',
      '    return seq, lp',
      "# (['The','nice','woman'], -1.61) p=0.20",
      '',
      '# Hugging Face: the same idea, built in',
      'out = model.generate(ids, num_beams=2,',
      '                     max_new_tokens=2)'
    ].join('\n'),
    html: svg(
      wire('bs-g0', bsW1(0), { cls: 'xn-gw', marker: 'none' }) +
      wire('bs-g1', bsW2(GLEAF), { cls: 'xn-gw', marker: 'none' }) +
      range(3).map(function (i) { return wire('bs-w' + i, bsW1(i), { marker: 'none' }); }).join('') +
      range(6).map(function (k) { return wire('bs-v' + k, bsW2(k), { marker: 'none' }); }).join('')
    ) +
      I('bs-tl', 20, 16, 'prompt → step 1 → step 2 · node = <b>p</b> · <b>Σ log p</b>', { cls: 'label' }) +
      bsNode('bs-n', 20, 180, 96, 44, 'The', 'Σ 0.00') +
      B1.map(function (c, i) {
        return bsNode('bs-a' + i, 160, bsD1Y[i], 140, 44, c[0], 'p ' + pr(c[1]) + ' · Σ ' + num(L1[i]));
      }).join('') +
      LEAF.map(function (l, k) {
        return bsNode('bs-b' + k, 360, bsLY[k], 160, 42, l.w, 'p ' + pr(l.p) + ' · Σ ' + num(l.lp));
      }).join('') +
      I('bs-beams', 566, 48, '<div class="hd">beams · k = 2</div>' +
        '<div class="field" id="bs-k0"><i>The</i><b>0.00</b></div>' +
        '<div class="field hidden" id="bs-k1"><i></i><b></b></div>', { w: 220, cls: 'card purple xn-cmp hidden' }) +
      I('bs-gr', 566, 160, '<div class="hd">greedy · k = 1</div>' +
        '<div class="field"><i>' + seqOf(GLEAF) + '</i><b>' + num(GRD.lp) + '</b></div>', { w: 220, cls: 'card amber xn-cmp hidden' }) +
      I('bs-res', 566, 240, '<div class="hd">sentence probability</div>' +
        '<div class="field"><i>beam</i><b>e<sup>' + num(BEST.lp) + '</sup> = ' + Math.exp(BEST.lp).toFixed(2) + '</b></div>' +
        '<div class="field"><i>greedy</i><b>e<sup>' + num(GRD.lp) + '</sup> = ' + Math.exp(GRD.lp).toFixed(2) + '</b></div>',
        { w: 220, cls: 'card green xn-cmp hidden' }) +
      I('bs-hf', 566, 352, '<code>num_beams=1</code> is greedy', { w: 220, cls: 'label xn-c hidden' }) +
      moral(396, 'Beam search: keep the k best partial sentences by summed log-probability'),
    steps: [
      { line: [4, 5], say: 'Start with one beam: the prompt <b>The</b>, with log-probability 0.', run: function (a) {
        a.show('bs-n bs-beams'); a.add('bs-n', 'xn-keep');
      }, wait: 2200 },
      { line: [8, 9, 10, 11, 12], say: 'Expand: the model proposes next words; score = <b>sum of log-probs</b>.', run: function (a) {
        a.rm('bs-n', 'xn-keep');
        range(3).forEach(function (i) {
          a.later(i * 220, function () { a.draw('bs-w' + i); a.spawn('bs-a' + i, 'bs-n'); });
        });
      }, wait: 2600 },
      { line: [13, 14], say: 'Keep the best <b>k = 2</b>; “car” (log 0.1 = ' + num(L1[2]) + ') is pruned.', run: function (a) {
        a.add('bs-a0 bs-a1', 'xn-keep'); a.add('bs-a2', 'xn-cut'); a.add('bs-w2', 'dim');
        a.add('bs-w0 bs-w1', 'xn-hot');
        a.set('bs-k0', '<i>The nice</i><b>' + num(L1[0]) + '</b>');
        a.text('bs-k1', '<i>The dog</i><b>' + num(L1[1]) + '</b>'); a.show('bs-k1'); a.flash('bs-k1', 'changed');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12], say: 'Both beams expand; scores add: ' + num(L1[1]) + ' + log 0.8 (' + num(Math.log(0.8)) + ') = <b>' + num(BEST.lp) + '</b>.', run: function (a) {
        a.rm('bs-a0 bs-a1', 'xn-keep');
        range(6).forEach(function (k) {
          a.later(k * 160, function () { a.draw('bs-v' + k); a.spawn('bs-b' + k, 'bs-a' + LEAF[k].j); });
        });
      }, wait: 3000 },
      { line: [13, 14], say: 'Sort all 6 and keep 2: <b>dog has</b> (' + num(BEST.lp) + ') beats <b>nice woman</b> (' + num(GRD.lp) + ').', run: function (a) {
        range(6).forEach(function (k) {
          if (TOP.indexOf(k) < 0) { a.add('bs-b' + k, 'xn-cut'); a.add('bs-v' + k, 'dim'); }
          else { a.add('bs-b' + k, 'xn-keep'); a.add('bs-v' + k, 'xn-hot'); }
        });
        a.add('bs-a0 bs-a1', 'xn-keep');
        a.set('bs-k0', '<i>' + seqOf(TOP[0]) + '</i><b>' + num(LEAF[TOP[0]].lp) + '</b>');
        a.set('bs-k1', '<i>' + seqOf(TOP[1]) + '</i><b>' + num(LEAF[TOP[1]].lp) + '</b>');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22, 23], say: 'Greedy takes the single best word each time: <b>nice</b> (0.5), then <b>woman</b> (0.4).', run: function (a) {
        a.draw('bs-g0'); a.later(400, function () { a.draw('bs-g1'); });
        a.add('bs-a0 bs-b' + GLEAF, 'xn-gr'); a.show('bs-gr');
      }, wait: 2800 },
      { line: [15, 16, 24, 25], say: 'Keeping “dog” alive found a likelier sentence: <b>0.32 vs 0.20</b>.', run: function (a) {
        a.show('bs-res'); a.add('bs-b' + TOP[0], 'glow');
      }, wait: 3000 },
      { line: [27, 28, 29], say: 'In practice: <code>generate(num_beams=k)</code>; cost grows about k× over greedy.', run: function (a) {
        a.rm('bs-b' + TOP[0], 'glow'); a.show('bs-hf');
      }, wait: 2600 },
      { say: 'Wider beams find likelier text, but not always more interesting text.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. BERT Masked Language Modeling ======================= */
  var MT = ['[CLS]', 'the', 'dog', 'barked', 'at', 'the', 'cat', '.', '[SEP]'];
  var MK = 2;                                                       /* masked position */
  var mx = function (k) { return 26 + 84 * k; };                    /* token left edge, w = 76 */
  var mcx = function (k) { return mx(k) + 38; };
  /* illustrative attention from [MASK] to the other 8 tokens (sums to 1) */
  var MATT = { 0: 0.04, 1: 0.10, 3: 0.46, 4: 0.08, 5: 0.07, 6: 0.15, 7: 0.05, 8: 0.05 };
  var MOTH = [0, 1, 3, 4, 5, 6, 7, 8], MRIGHT = [3, 4, 5, 6, 7, 8];
  var MARC = function (k) {
    var x1 = mcx(MK), x2 = mcx(k), h = 22 + 0.16 * Math.abs(x2 - x1);
    return 'M ' + x1 + ' 204 Q ' + ((x1 + x2) / 2) + ' ' + Math.round(204 - 2 * h) + ' ' + x2 + ' 204';
  };
  /* illustrative fill-mask scores and the classification head output */
  var MPRED = [['dog', 0.82], ['puppy', 0.06], ['man', 0.03]];
  var MLOSS = -Math.log(MPRED[0][1]);                               /* 0.20 */
  var MCLS = [['acceptable', 0.94], ['unacceptable', 0.06]];
  var bar = function (id, w, label, frac, val, wTrack) {
    return '<div class="xn-br"><span class="xn-bw" style="width:' + w + 'px">' + label + '</span>' +
      '<span class="xn-bt" style="width:' + wTrack + 'px"><i id="' + id + '"></i></span><b>' + val + '</b></div>';
  };
  S.push({
    id: 'bert-mlm', title: 'BERT Masked Language Modeling', pillar: 'Pre-training', file: 'bert_mlm.py',
    tag: 'Hide a word and make the model guess it from <b>both sides</b>: that is how BERT learns language.',
    code: [
      'from transformers import (pipeline,',
      '    AutoModelForSequenceClassification)',
      '',
      '# tokenizer wraps input: [CLS] ... [SEP]',
      '# pre-training picks 15% of tokens:',
      '#   80% -> [MASK], 10% random, 10% same',
      's = "the [MASK] barked at the cat."',
      '',
      'fill = pipeline("fill-mask",',
      '                model="bert-base-uncased")',
      'for r in fill(s, top_k=3):  # both sides',
      '    print(r["token_str"],',
      '          round(r["score"], 2))',
      '# e.g. dog 0.82  puppy 0.06  man 0.03',
      '# loss = -log p("dog") = 0.20',
      '',
      '# GPT-style: causal mask, left side only',
      '',
      '# fine-tune: Linear head on [CLS] vector',
      'M = AutoModelForSequenceClassification',
      'clf = M.from_pretrained(',
      '    "bert-base-uncased", num_labels=2)'
    ].join('\n'),
    html: svg(
      MOTH.map(function (k) {
        var w = (1.4 + MATT[k] * 14).toFixed(1);
        return '<path id="bm-a' + k + '" class="wire xn-arc ' + (k < MK ? 'blue' : 'green') + '" d="' + MARC(k) +
          '" pathLength="1" style="stroke-width:' + w + 'px"/>';
      }).join('') +
      wire('bm-wp', 'M ' + mcx(MK) + ' 244 L ' + mcx(MK) + ' 276') +
      wire('bm-wc', 'M ' + mcx(0) + ' 244 L ' + mcx(0) + ' 290') +
      wire('bm-wl', 'M 170 314 L 204 314') +
      wire('bm-wo', 'M 380 314 L 414 314')
    ) +
      I('bm-note', 0, 52, 'pre-training: <b>15%</b> of tokens are picked · 80% → <b>[MASK]</b>, 10% → random word, 10% unchanged',
        { w: 800, cls: 'label xn-c hidden' }) +
      MT.map(function (t, k) {
        var sp = k === 0 || k === MT.length - 1;
        return I('bm-t' + k, mx(k), 206, t, { w: 76, h: 36, cls: 'xn-tok ' + (sp ? 'purple xn-sp' : 'gray') + ' hidden' });
      }).join('') +
      I('bm-wall', mx(MK + 1) - 5, 112, '<span>causal mask</span>', { h: 138, cls: 'xn-wall hidden' }) +
      I('bm-pred', 20, 278, '<div class="hd">MLM head → softmax (30,522 words)</div>' +
        MPRED.map(function (p, i) { return bar('bm-p' + i, 50, p[0], p[1], p[1].toFixed(2), 160); }).join('') +
        '<div class="xn-sm">loss = −log ' + MPRED[0][1] + ' = <b>' + MLOSS.toFixed(2) + '</b></div>',
        { w: 360, cls: 'card green hidden' }) +
      I('bm-gpt', 410, 278, '<div class="hd">GPT-style · left → right</div>' +
        '<div class="field"><i>context seen</i><b>[CLS] the</b></div>' +
        '<div class="field"><i>“barked … cat”</i><b>not visible</b></div>' +
        '<div class="field"><i>next word</i><b>dog? man? car?</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('bm-h', 20, 292, 'h<sub>[CLS]</sub> · 768-d', { w: 150, h: 44, cls: 'xn-box purple hidden' }) +
      I('bm-lin', 206, 292, 'Linear(768, 2)', { w: 172, h: 44, cls: 'xn-box blue hidden' }) +
      I('bm-out', 416, 278, '<div class="hd">softmax · is it grammatical?</div>' +
        MCLS.map(function (p, i) { return bar('bm-c' + i, 96, p[0], p[1], p[1].toFixed(2), 150); }).join(''),
        { w: 364, cls: 'card blue hidden' }) +
      moral(398, 'BERT: mask words, predict them from both sides, then fine-tune on [CLS]'),
    steps: [
      { line: [3, 6], say: 'The tokenizer wraps the sentence in special tokens <b>[CLS]</b> … <b>[SEP]</b>.', run: function (a) {
        MT.forEach(function (_, k) { a.later(k * 90, function () { a.show('bm-t' + k); }); });
      }, wait: 2300 },
      { line: [4, 5, 6], say: 'In pre-training ~<b>15%</b> of tokens are picked; here “dog” becomes <b>[MASK]</b>.', run: function (a) {
        a.show('bm-note'); a.set('bm-t' + MK, '[MASK]'); tone(a, 'bm-t' + MK, 'red');
      }, wait: 2600 },
      { line: [8, 9, 10], say: 'A <b>bidirectional</b> encoder lets [MASK] attend to every token, left and right.', run: function (a) {
        a.add('bm-note', 'dim');
        MOTH.forEach(function (k, i) { a.later(i * 110, function () { a.draw('bm-a' + k); }); });
      }, wait: 2800 },
      { line: 10, say: 'The strongest clue, <b>barked</b>, sits to the <b>right</b> of the mask.', run: function (a) {
        tone(a, 'bm-t3', 'green'); a.add('bm-t3', 'glow');
        MOTH.forEach(function (k) { if (k !== 3) a.add('bm-a' + k, 'xn-faint'); });
      }, wait: 2600 },
      { line: [11, 12, 13, 14], say: 'The MLM head turns [MASK]’s vector into probabilities: <b>dog 0.82</b>.', run: function (a) {
        a.rm('bm-t3', 'glow'); a.rm(ids(MOTH, 'bm-a'), 'xn-faint');
        a.draw('bm-wp'); a.show('bm-pred');
        MPRED.forEach(function (p, i) { a.css('bm-p' + i, 'width', Math.round(p[1] * 160) + 'px'); });
      }, wait: 3000 },
      { line: 16, say: 'A left-to-right <b>GPT-style</b> model would see only “[CLS] the” here.', run: function (a) {
        a.show('bm-wall bm-gpt'); a.add('bm-pred bm-wp', 'dim');
        a.add(ids(MRIGHT, 'bm-a'), 'xn-faint'); a.add(ids(MRIGHT, 'bm-t'), 'dim');
      }, wait: 3000 },
      { line: [18, 19, 20, 21], say: 'Fine-tuning: a <b>Linear</b> head on the <b>[CLS]</b> vector learns a new task.', run: function (a) {
        a.hide('bm-wall bm-gpt bm-pred'); a.rm('bm-wp', 'drawn dim');
        a.rm(ids(MRIGHT, 'bm-t'), 'dim'); a.add(ids(MOTH, 'bm-a'), 'xn-faint');
        a.add('bm-t0', 'glow'); a.draw('bm-wc'); a.show('bm-h');
        a.later(450, function () { a.draw('bm-wl'); a.show('bm-lin'); });
        a.later(900, function () {
          a.draw('bm-wo'); a.show('bm-out');
          MCLS.forEach(function (p, i) { a.css('bm-c' + i, 'width', Math.round(p[1] * 150) + 'px'); });
        });
      }, wait: 3200 },
      { say: 'Pre-train once on raw text, then fine-tune cheaply for many tasks.', run: function (a) {
        a.rm('bm-t0', 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Topic Modeling with LDA ======================= */
  var TOPIC = [{ n: 'sports', t: 'green' }, { n: 'food', t: 'amber' }, { n: 'tech', t: 'blue' }];
  /* words after preprocessing, each with its inferred topic (0 sports, 1 food, 2 tech) */
  var LD = [
    [['team', 0], ['goal', 0], ['match', 0], ['coach', 0], ['pizza', 1]],
    [['phone', 2], ['app', 2], ['coffee', 1], ['recipe', 1], ['battery', 2]],
    [['pasta', 1], ['recipe', 1], ['cheese', 1], ['app', 2], ['team', 0]],
    [['phone', 2], ['app', 2], ['pasta', 1], ['recipe', 1]]           /* unseen doc */
  ];
  /* doc-topic mixture θ = share of the doc's words in each topic (each row sums to 1) */
  var THETA = LD.map(function (d) {
    return range(3).map(function (t) { return d.filter(function (w) { return w[1] === t; }).length / d.length; });
  });
  /* topic-word distribution φ from the training docs' assignments; top 4 words */
  var PHI = range(3).map(function (t) {
    var c = {}, n = 0;
    LD.slice(0, 3).forEach(function (d) { d.forEach(function (w) { if (w[1] === t) { c[w[0]] = (c[w[0]] || 0) + 1; n++; } }); });
    return Object.keys(c).map(function (w) { return [w, c[w] / n]; })
      .sort(function (x, y) { return y[1] - x[1]; }).slice(0, 4);
  });
  var LY = [40, 84, 128, 186];
  var LBX = 440, LBW = 300;
  var tdChips = function (d, r) {
    var x = 64;
    return d.map(function (w, k) {
      var s = I('td-w' + r + k, x, LY[r], w[0], { w: cw(w[0]), h: 30, cls: 'xn-wd gray hidden' });
      x += cw(w[0]) + 6;
      return s;
    }).join('');
  };
  var tdMix = function (r) {
    return I('td-m' + r, LBX, LY[r] + 4, range(3).map(function (t) {
      return '<i id="td-s' + r + t + '" class="' + TOPIC[t].t + '">' + (THETA[r][t] ? pr(THETA[r][t], 1) : '') + '</i>';
    }).join(''), { w: LBW, h: 22, cls: 'xn-mix hidden' });
  };
  var tdColor = function (a, r) {
    LD[r].forEach(function (w, k) { tone(a, 'td-w' + r + k, TOPIC[w[1]].t); });
  };
  var tdFill = function (a, r) {
    range(3).forEach(function (t) { a.css('td-s' + r + t, 'width', Math.round(THETA[r][t] * LBW) + 'px'); });
  };
  S.push({
    id: 'topic-modeling', title: 'Topic Modeling with LDA', pillar: 'Unsupervised', file: 'lda.py',
    tag: 'Discover themes without labels: each document is a <b>mix of topics</b>, each topic a <b>mix of words</b>.',
    code: [
      'from sklearn.feature_extraction.text \\',
      '    import CountVectorizer',
      'from sklearn.decomposition import \\',
      '    LatentDirichletAllocation',
      '',
      'docs = ["team goal match coach pizza",',
      '        "phone app coffee recipe battery",',
      '        "pasta recipe cheese app team"]',
      'cv = CountVectorizer()',
      'X = cv.fit_transform(docs)   # word counts',
      '',
      'lda = LatentDirichletAllocation(',
      '    n_components=3, random_state=0)',
      'theta = lda.fit_transform(X)  # doc x topic',
      '',
      'words = cv.get_feature_names_out()',
      'for k, row in enumerate(lda.components_):',
      '    top = row.argsort()[::-1][:4]',
      '    print(k, [words[i] for i in top])',
      "# e.g. 0 ['team', 'goal', 'match', ...]",
      '',
      'print(theta.round(1))  # rows sum to 1',
      '# e.g. D1 [0.8 0.2 0. ]',
      'new = ["phone app pasta recipe"]',
      'print(lda.transform(cv.transform(new)))',
      '# e.g. [[0.  0.5 0.5]]'
    ].join('\n'),
    html: svg() +
      I('td-hl', 20, 14, 'documents (bag of words)', { cls: 'label' }) +
      I('td-hm', LBX, 14, 'topic mix θ per document', { cls: 'label hidden' }) +
      LD.map(function (d, r) {
        return I('td-l' + r, 20, LY[r], r < 3 ? 'D' + (r + 1) : 'new', { w: 40, h: 30, cls: 'xn-dl hidden' }) + tdChips(d, r) + tdMix(r) +
          I('td-e' + r, LBX + LBW + 8, LY[r] + 4, '= 1', { h: 22, cls: 'xn-eq hidden' });
      }).join('') +
      I('td-sep', 20, 172, '', { w: 760, h: 1, cls: 'xn-rule hidden' }) +
      I('td-nl', 0, 224, '<code>transform()</code> on an unseen doc', { w: LBX - 20, cls: 'label xn-r hidden' }) +
      TOPIC.map(function (tp, t) {
        return I('td-k' + t, 20 + 260 * t, 262, '<div class="hd">topic ' + t + ' <span class="xn-nm" id="td-n' + t + '">≈ ' + tp.n + '</span></div>' +
          PHI[t].map(function (w, i) { return bar('td-b' + t + i, 60, w[0], w[1], pr(w[1]), 104); }).join(''),
          { w: 240, cls: 'card ' + tp.t + ' hidden' });
      }).join('') +
      moral(398, 'LDA: documents are mixtures of topics, topics are distributions over words'),
    steps: [
      { line: [5, 6, 7, 8, 9], say: 'Three tiny documents; LDA only sees <b>word counts</b>, not word order.', run: function (a) {
        range(3).forEach(function (r) {
          a.later(r * 300, function () { a.show('td-l' + r + ' ' + ids(range(5), 'td-w' + r)); });
        });
      }, wait: 2400 },
      { line: [11, 12], say: 'Choose <b>K = 3</b> topics; LDA assumes every document mixes them.', run: function (a) {
        range(3).forEach(function (t) { a.later(t * 200, function () { a.show('td-k' + t); }); });
      }, wait: 2400 },
      { line: 13, say: 'Fitting assigns each word to a topic; words that co-occur share a colour.', run: function (a) {
        range(3).forEach(function (r) { a.later(r * 450, function () { tdColor(a, r); }); });
      }, wait: 2800 },
      { line: [15, 16, 17, 18, 19], say: 'Each topic is a <b>distribution over words</b>: topic 0 = team .40, goal .20, …', run: function (a) {
        range(3).forEach(function (t) {
          a.later(t * 250, function () {
            PHI[t].forEach(function (w, i) { a.css('td-b' + t + i, 'width', Math.round(w[1] * 200) + 'px'); });
          });
        });
      }, wait: 2800 },
      { line: 19, say: 'Topics have no names: <b>you</b> read the top words and call them sports, food, tech.', run: function (a) {
        a.add(ids(range(3), 'td-n'), 'xn-on');
      }, wait: 2600 },
      { line: [13, 21, 22], say: 'Each document is a <b>mixture</b>: D1 = 0.8 sports + 0.2 food; rows sum to 1.', run: function (a) {
        a.show('td-hm');
        range(3).forEach(function (r) {
          a.later(r * 300, function () { a.show('td-m' + r + ' td-e' + r); tdFill(a, r); });
        });
      }, wait: 3000 },
      { line: [23, 24, 25], say: '<code>transform()</code> infers the mix of an unseen doc: 0.5 food + 0.5 tech.', run: function (a) {
        a.show('td-sep td-nl td-l3 ' + ids(range(4), 'td-w3'));
        a.later(500, function () { tdColor(a, 3); });
        a.later(900, function () { a.show('td-m3 td-e3'); tdFill(a, 3); });
      }, wait: 3000 },
      { say: 'Use topic mixes to browse, cluster or tag large text collections.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
