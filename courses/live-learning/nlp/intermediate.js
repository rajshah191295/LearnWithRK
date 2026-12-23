/* NLP track — intermediate lessons: subword tokenizers compared, Naive Bayes text classification,
 * Viterbi sequence labelling, and evaluation metrics (entity F1, BLEU).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly, so fast-forward (a.instant) lands on the same picture
 * as live playback. CSS: intermediate.css (every class and id prefixed dnl-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dnl-m-';
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var pct = function (v) { return Math.round(100 * v) + '%'; };
  /* a token chip inside a flex row */
  var chip = function (t, tn) { return '<span class="' + P + 'tk ' + (tn || 'gray') + '">' + t + '</span>'; };
  var chips = function (list, tn) { return list.map(function (t) { return chip(t, tn); }).join(''); };

  var S = [];

  /* ======================= 1. Subword tokenization: BPE vs WordPiece vs Unigram ======================= */
  var SW_W = 'tokenizers';
  var SW_WORDS = { the: 1, token: 1, tokens: 1, model: 1, words: 1 };       /* a whole-word vocabulary */
  /* BPE: merges in the order they were learned */
  var SW_MERGES = [['t', 'o'], ['k', 'e'], ['e', 'r'], ['to', 'ke'], ['toke', 'n'], ['i', 'z'], ['er', 's'], ['iz', 'er']];
  var swBpe = function (w) {
    var p = w.split('');
    SW_MERGES.forEach(function (m) {
      for (var i = 0; i < p.length - 1; i++) {
        if (p[i] === m[0] && p[i + 1] === m[1]) { p.splice(i, 2, m[0] + m[1]); }
      }
    });
    return p;
  };
  /* WordPiece: greedy longest match, "##" marks a piece inside a word */
  var SW_WP = { token: 1, to: 1, t: 1, '##izer': 1, '##iz': 1, '##er': 1, '##s': 1, '##e': 1, '##n': 1 };
  var swWordPiece = function (w) {
    var out = [], i = 0;
    while (i < w.length) {
      var j = w.length, p = '';
      while (j > i) { p = (i ? '##' : '') + w.slice(i, j); if (SW_WP[p]) break; j--; }
      if (j === i) return ['[UNK]'];
      out.push(p); i = j;
    }
    return out;
  };
  /* Unigram: log-probabilities of pieces; the best split has the highest total */
  var SW_LP = { token: -3.0, izers: -6.5, izer: -5.0, s: -2.0, iz: -5.5, ers: -5.0 };
  var SW_CAND = [['token', 'izers'], ['token', 'izer', 's'], ['token', 'iz', 'ers']];
  var swScore = function (ps) { return ps.reduce(function (s, p) { return s + SW_LP[p]; }, 0); };
  var SW_SC = SW_CAND.map(swScore);
  var SW_BEST = SW_SC.indexOf(Math.max.apply(null, SW_SC));
  var SW_BPE = swBpe(SW_W), SW_WPO = swWordPiece(SW_W);
  /* embedding table size = vocabulary × hidden size (768) */
  var SW_D = 768;
  var SW_V = [{ m: 'BERT', a: 'WordPiece', v: 30522 }, { m: 'GPT-2', a: 'BPE', v: 50257 }, { m: 'XLM-R', a: 'Unigram', v: 250002 }];
  var swM = function (v) { return (v * SW_D / 1e6).toFixed(1) + 'M'; };
  if (SW_BPE.join(' ') !== 'token iz ers' || SW_WPO.join(' ') !== 'token ##izer ##s' || SW_BEST !== 0 ||
    num(SW_SC[0], 1) !== '−9.5' || num(SW_SC[1], 1) !== '−10.0' || num(SW_SC[2], 1) !== '−13.5' ||
    swM(SW_V[0].v) !== '23.4M' || swM(SW_V[2].v) !== '192.0M' || SW_WORDS[SW_W]) throw new Error('subword: data');

  var SW_RY = [70, 128, 186, 244];
  var SW_ROW = [
    ['Word-level', 'whole words'],
    ['BPE', 'merge rules'],
    ['WordPiece', 'longest match'],
    ['Unigram', 'best probability']
  ];
  var swRow = function (k) {
    return I(P + 'sw-l' + k, 20, SW_RY[k], '<b>' + SW_ROW[k][0] + '</b><small>' + SW_ROW[k][1] + '</small>', { w: 140, h: 44, cls: P + 'lab hidden' }) +
      I(P + 'sw-r' + k, 172, SW_RY[k], '', { w: 392, h: 44, cls: P + 'lane hidden' }) +
      I(P + 'sw-n' + k, 578, SW_RY[k], '<span id="' + P + 'sw-n' + k + 't"></span>', { w: 202, h: 44, cls: P + 'note hidden' });
  };
  var swCandRow = function (k) {
    return '<div class="' + P + 'crow" id="' + P + 'sw-c' + k + '"><span>' + SW_CAND[k].join(' · ') + '</span><i>' +
      SW_CAND[k].map(function (p) { return num(SW_LP[p], 1); }).join(' + ') + '</i><b>' + num(SW_SC[k], 1) + '</b></div>';
  };

  S.push({
    level: 'mid', id: 'subword-tokenization', title: 'Subword Tokenizers Compared', pillar: 'Tokenization', file: 'subword.py',
    tag: 'Three ways to split a rare word into known pieces — <b>BPE</b>, <b>WordPiece</b> and <b>Unigram</b> — and what vocabulary size costs.',
    code: [
      'w = "tokenizers"',
      '# word-level: whole words only',
      'w in words            # False -> [UNK]',
      '',
      '# BPE: replay learned merges in order',
      'bpe(w, merges)        # token iz ers',
      '',
      '# WordPiece: longest match, "##" = inside',
      'def wordpiece(w, vocab):',
      '    out, i = [], 0',
      '    while i < len(w):',
      '        j = len(w)',
      '        while j > i:',
      '            p = ("##" if i else "") + w[i:j]',
      '            if p in vocab: break',
      '            j -= 1',
      '        if j == i: return ["[UNK]"]',
      '        out.append(p); i = j',
      '    return out   # token ##izer ##s',
      '',
      '# Unigram: keep the most probable split',
      'def score(pieces):',
      '    return sum(logp[p] for p in pieces)',
      'score(["token", "izers"])      # -9.5',
      'score(["token", "izer", "s"])  # -10.0'
    ].join('\n'),
    html: svg() +
      I(P + 'sw-w', 172, 16, '<span class="' + P + 'k">one rare word</span><code>"' + SW_W + '"</code>', { w: 392, h: 40, cls: P + 'word hidden' }) +
      range(4).map(swRow).join('') +
      I(P + 'sw-c', 172, 304, '<div class="hd">Unigram: score each split (sum of log-probs)</div>' + range(3).map(swCandRow).join(''),
        { w: 392, cls: 'card purple hidden' }) +
      I(P + 'sw-v', 20, 304, '<div class="hd">Vocabulary size × 768 = embedding table</div><div class="' + P + 'vg">' +
        SW_V.map(function (x) {
          return '<div><small>' + x.m + ' · ' + x.a + '</small><span>' + x.v.toLocaleString('en-US') + '</span><b>' + swM(x.v) + '</b></div>';
        }).join('') + '</div>', { w: 760, cls: 'card blue hidden' }) +
      moral(P + 'sw-moral', 398, 'Same word, different splits: the vocabulary and the rule decide'),
    steps: [
      { line: 0, say: 'One rare word, <b>“' + SW_W + '”</b>, and four ways to turn it into tokens.', run: function (a) {
        a.show(P + 'sw-w');
        a.show(ids(P + 'sw-l', 4)); a.show(ids(P + 'sw-r', 4));
      }, wait: 2400 },
      { line: [1, 2], say: 'A <b>whole-word</b> vocabulary has “token” but not “tokenizers”, so the word becomes <b>[UNK]</b> and its meaning is lost.', run: function (a) {
        a.text(P + 'sw-r0', chip('[UNK]', 'red'));
        a.text(P + 'sw-n0t', 'unknown word: meaning lost'); tone(a, P + 'sw-n0', 'red'); a.show(P + 'sw-n0');
      }, wait: 2800 },
      { line: [4, 5], say: '<b>BPE</b> starts from characters and replays its merges in the order it learned them: <b>' + SW_BPE.join(' · ') + '</b>.', run: function (a) {
        a.text(P + 'sw-r1', chips(SW_W.split(''), 'gray'));
        a.later(900, function () { a.set(P + 'sw-r1', chips(SW_BPE, 'blue')); });
        a.text(P + 'sw-n1t', SW_MERGES.length + ' merges, applied in order'); tone(a, P + 'sw-n1', 'blue'); a.show(P + 'sw-n1');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15], say: '<b>WordPiece</b> is greedy: from the start, take the <b>longest</b> piece that is in the vocabulary. “tokenizers”, “tokenizer” … no; <b>“token”</b> yes.', run: function (a) {
        a.text(P + 'sw-r2', chip('token', 'green') + chip('izers', 'gray'));
        a.text(P + 'sw-n2t', 'longest prefix in vocab: token'); tone(a, P + 'sw-n2', 'green'); a.show(P + 'sw-n2');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Then it repeats on the rest. Pieces inside a word get <b>##</b>: <b>' + SW_WPO.join(' · ') + '</b>. If nothing matches, the whole word is [UNK].', run: function (a) {
        a.set(P + 'sw-r2', chips(SW_WPO, 'green'));
        a.text(P + 'sw-n2t', '## = continues the word');
      }, wait: 3000 },
      { line: [20, 21, 22], say: '<b>Unigram</b> gives every piece a log-probability and scores whole splits. Higher (closer to 0) is better.', run: function (a) {
        a.text(P + 'sw-r3', chip('?', 'gray'));
        a.show(P + 'sw-c');
      }, wait: 3000 },
      { line: [23, 24], say: 'It keeps the best total: <b>' + SW_CAND[SW_BEST].join(' · ') + ' = ' + num(SW_SC[SW_BEST], 1) + '</b>. Fewer, likelier pieces win.', run: function (a) {
        a.add(P + 'sw-c' + SW_BEST, P + 'best');
        a.set(P + 'sw-r3', chips(SW_CAND[SW_BEST], 'purple'));
        a.text(P + 'sw-n3t', 'highest total log-prob'); tone(a, P + 'sw-n3', 'purple'); a.show(P + 'sw-n3');
      }, wait: 3000 },
      { line: [0, 18], say: 'Vocabulary size is the trade-off: a <b>bigger</b> vocabulary gives shorter sequences but a bigger embedding table (' +
        SW_V[0].v.toLocaleString('en-US') + ' × 768 = <b>' + swM(SW_V[0].v) + '</b> numbers).', run: function (a) {
        a.hide(P + 'sw-c');
        a.show(P + 'sw-v');
      }, wait: 3400 },
      { say: 'No [UNK], short sequences, a table that fits: every subword tokenizer balances these three.', run: function (a) {
        a.show(P + 'sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Text classification: multinomial Naive Bayes ======================= */
  var NB_TR = [
    ['refund my payment', 0], ['charged twice for payment', 0],
    ['app crash on save', 1], ['crash when i upload', 1],
    ['reset my password', 2], ['cannot login password wrong', 2]
  ];
  var NB_C = ['billing', 'bug', 'login'];
  var NB_T = ['amber', 'red', 'blue'];
  var NB_X = 'app charged twice';
  var NB_XW = NB_X.split(' ');
  var NB_CNT = NB_C.map(function () { return {}; }), NB_N = [0, 0, 0], NB_PRI = [0, 0, 0], NB_VOC = {};
  NB_TR.forEach(function (d) {
    NB_PRI[d[1]]++;
    d[0].split(' ').forEach(function (w) { NB_CNT[d[1]][w] = (NB_CNT[d[1]][w] || 0) + 1; NB_N[d[1]]++; NB_VOC[w] = 1; });
  });
  var NB_V = Object.keys(NB_VOC).length;
  var nbK = function (c, w) { return (NB_CNT[c][w] || 0) + 1; };                 /* smoothed count */
  var NB_LP = range(3).map(function (c) {
    return NB_XW.reduce(function (s, w) { return s + Math.log(nbK(c, w) / (NB_N[c] + NB_V)); }, Math.log(NB_PRI[c] / NB_TR.length));
  });
  var NB_MX = Math.max.apply(null, NB_LP);
  var NB_Z = NB_LP.reduce(function (s, l) { return s + Math.exp(l - NB_MX); }, 0);
  var NB_PR = NB_LP.map(function (l) { return Math.exp(l - NB_MX) / NB_Z; });
  var NB_BEST = NB_LP.indexOf(NB_MX);
  if (NB_V !== 18 || NB_N.join() !== '7,8,7' || NB_BEST !== 0 || num(NB_LP[0]) !== '−9.37' || num(NB_LP[1]) !== '−10.18' ||
    num(NB_LP[2]) !== '−10.76' || pct(NB_PR[0]) !== '59%' || pct(NB_PR[1]) !== '26%' || pct(NB_PR[2]) !== '15%') throw new Error('naive bayes: data');

  var NB_CX = [340, 488, 636];
  var nbCard = function (c) {
    var q = P + 'nb-k' + c;
    return I(q, NB_CX[c], 56, '<div class="hd">' + NB_C[c] + '</div>' +
      '<div class="' + P + 'kv"><i>prior</i><b>' + NB_PRI[c] + '/' + NB_TR.length + '</b></div>' +
      '<div class="' + P + 'kv"><i>words n</i><b>' + NB_N[c] + '</b></div>' +
      NB_XW.map(function (w, j) {
        return '<div class="' + P + 'kv ' + P + 'off" id="' + q + 'w' + j + '"><i>' + w + '</i><b>' + nbK(c, w) + '/' + (NB_N[c] + NB_V) + '</b></div>';
      }).join('') +
      '<div class="' + P + 'kv ' + P + 'sum ' + P + 'off" id="' + q + 's"><i>log P</i><b>' + num(NB_LP[c]) + '</b></div>' +
      '<div class="' + P + 'pb ' + P + 'off" id="' + q + 'p"><span><i id="' + q + 'b"></i></span><b>' + pct(NB_PR[c]) + '</b></div>',
      { w: 140, h: 232, cls: 'card ' + NB_T[c] + ' ' + P + 'nbc hidden' });
  };
  var nbWords = function (a, c, on) {
    var q = P + 'nb-k' + c;
    a[on ? 'rm' : 'add'](range(NB_XW.length).map(function (j) { return q + 'w' + j; }).concat([q + 's']), P + 'off');
  };

  S.push({
    level: 'mid', id: 'text-classification', title: 'Text Classification with Naive Bayes', pillar: 'Classification', file: 'naive_bayes.py',
    tag: 'Route support tickets by <b>counting words per class</b>, smoothing the counts, and picking the class with the highest log-probability.',
    code: [
      'import math',
      'from collections import Counter',
      '',
      'train = [',
      '  ("refund my payment", "billing"),',
      '  ("charged twice for payment", "billing"),',
      '  ("app crash on save", "bug"),',
      '  ("crash when i upload", "bug"),',
      '  ("reset my password", "login"),',
      '  ("cannot login password wrong", "login")]',
      'cnt = {c: Counter() for _, c in train}',
      'for text, c in train:',
      '    cnt[c].update(text.split())',
      'V = len(set().union(*cnt.values()))  # 18',
      '',
      'def log_p(text, c):',
      '    n = sum(cnt[c].values())',
      '    lp = math.log(2 / 6)          # prior',
      '    for w in text.split():',
      '        k = cnt[c][w] + 1    # +1 smoothing',
      '        lp += math.log(k / (n + V))',
      '    return lp',
      '',
      'x = "app charged twice"',
      'best = max(cnt, key=lambda c: log_p(x, c))'
    ].join('\n'),
    html: svg() +
      I(P + 'nb-tl', 20, 18, 'training tickets · <b>' + NB_TR.length + '</b>', { cls: 'label hidden' }) +
      NB_TR.map(function (d, k) {
        return I(P + 'nb-d' + k, 20, 48 + k * 40, '<span>' + d[0] + '</span><b>' + NB_C[d[1]] + '</b>', { w: 300, h: 32, cls: P + 'doc ' + NB_T[d[1]] + ' hidden' });
      }).join('') +
      I(P + 'nb-x', 340, 12, '<span class="' + P + 'k">new ticket</span><code>“' + NB_X + '”</code>', { w: 410, h: 36, cls: P + 'word amber hidden' }) +
      range(3).map(nbCard).join('') +
      I(P + 'nb-f', 20, 300, '<div class="hd">Laplace smoothing</div><div class="' + P + 'eq">P(w | c) = (count + 1) / (n + V)</div>' +
        '<div class="' + P + 'eq">V = <b>' + NB_V + '</b> distinct words</div>', { w: 300, cls: 'card green hidden' }) +
      I(P + 'nb-r', 340, 300, '<div class="hd">argmax → ' + NB_C[NB_BEST] + ' (' + pct(NB_PR[NB_BEST]) + ')</div>' +
        '<div class="' + P + 'eq ' + P + 'p">“charged” and “twice” were billing words; “app” alone said bug.</div>', { w: 436, cls: 'card amber hidden' }) +
      I(P + 'nb-z', 340, 300, '<div class="hd">Why +1 and why logs?</div>' +
        '<div class="' + P + 'eq ' + P + 'p">Without +1, “app” (never seen in billing) gives P = 0 and kills the class.</div>' +
        '<div class="' + P + 'eq ' + P + 'p">Many small probabilities multiplied underflow; adding logs does not.</div>', { w: 436, cls: 'card red hidden' }) +
      moral(P + 'nb-moral', 398, 'Naive Bayes: count words per class, smooth, add the logs, pick the biggest'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8, 9], say: 'Six labelled tickets, three classes: <b>billing</b>, <b>bug</b> and <b>login</b>.', run: function (a) {
        a.show(P + 'nb-tl');
        range(NB_TR.length).forEach(function (k) { a.later(k * 120, function () { a.show(P + 'nb-d' + k); }); });
      }, wait: 2400 },
      { line: [10, 11, 12], say: 'Training is just <b>counting</b>: words per class (billing has ' + NB_N[0] + ', bug ' + NB_N[1] + ', login ' + NB_N[2] + ') and tickets per class for the <b>prior</b>.', run: function (a) {
        range(3).forEach(function (c) { a.later(c * 150, function () { a.show(P + 'nb-k' + c); }); });
      }, wait: 2800 },
      { line: [13, 19, 20], say: 'P(word | class) = (count + 1) / (n + V). The <b>+1</b> (Laplace smoothing) means no word is ever impossible. V = ' + NB_V + '.', run: function (a) {
        a.show(P + 'nb-f');
      }, wait: 3000 },
      { line: 23, say: 'A new ticket arrives: <b>“' + NB_X + '”</b>.', run: function (a) {
        a.add(ids(P + 'nb-d', NB_TR.length), 'dim');
        a.show(P + 'nb-x');
      }, wait: 2200 },
      { line: [15, 16, 17, 18, 19, 20, 21], say: 'Score <b>billing</b>: log(' + NB_PRI[0] + '/' + NB_TR.length + ') + ' + NB_XW.map(function (w) { return 'log(' + nbK(0, w) + '/' + (NB_N[0] + NB_V) + ')'; }).join(' + ') + ' = <b>' + num(NB_LP[0]) + '</b>.', run: function (a) {
        a.add(P + 'nb-k0', 'glow');
        nbWords(a, 0, true);
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20, 21], say: 'Same for the others: bug = <b>' + num(NB_LP[1]) + '</b> (“app” helps, the rest do not), login = <b>' + num(NB_LP[2]) + '</b>.', run: function (a) {
        a.rm(P + 'nb-k0', 'glow');
        nbWords(a, 1, true); nbWords(a, 2, true);
      }, wait: 3200 },
      { line: 24, say: 'The highest score wins: <b>' + NB_C[NB_BEST] + '</b>. Turned back into probabilities: ' + pct(NB_PR[0]) + ' · ' + pct(NB_PR[1]) + ' · ' + pct(NB_PR[2]) + '.', run: function (a) {
        range(3).forEach(function (c) {
          a.rm(P + 'nb-k' + c + 'p', P + 'off');
          a.css(P + 'nb-k' + c + 'b', 'width', pct(NB_PR[c]));
          if (c !== NB_BEST) a.add(P + 'nb-k' + c, 'dim');
        });
        a.add(P + 'nb-k' + NB_BEST, 'glow');
        a.hide(P + 'nb-z'); a.show(P + 'nb-r');
      }, wait: 3200 },
      { line: [19, 20], say: 'Two tricks make it work: <b>+1</b> so an unseen word does not zero a class, and <b>logs</b> so tiny products do not underflow.', run: function (a) {
        a.hide(P + 'nb-r'); a.show(P + 'nb-z');
      }, wait: 3400 },
      { say: 'Fast, tiny and a strong baseline: try Naive Bayes before anything bigger.', run: function (a) {
        a.show(P + 'nb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Sequence labelling: Viterbi decoding ======================= */
  var VT_TAG = ['O', 'B-ORG', 'I-ORG'];
  var VT_TOK = ['joined', 'Nimbus', 'Labs', 'today'];
  var VT_E = [[2.0, 0.1, 0.0], [0.9, 0.8, 1.0], [0.2, 0.3, 1.5], [2.0, 0.0, 0.2]];  /* token × tag scores */
  var VT_T = [[0.5, 0.0, -9], [0.0, -0.5, 1.0], [0.0, -0.5, 0.5]];                  /* from tag → to tag */
  var VT_S = [0, 0, -9];                                                          /* start → tag */
  var VT_N = VT_TOK.length;
  var vtArg = function (v) { return v.indexOf(Math.max.apply(null, v)); };
  var VT_G = VT_E.map(vtArg);                                                     /* greedy, token by token */
  var VT_B = [VT_S.map(function (s, k) { return s + VT_E[0][k]; })], VT_BP = [null];
  for (var vt = 1; vt < VT_N; vt++) {
    var row = [], bp = [];
    for (var vk = 0; vk < 3; vk++) {
      var cand = range(3).map(function (j) { return VT_B[vt - 1][j] + VT_T[j][vk] + VT_E[vt][vk]; });
      bp.push(vtArg(cand)); row.push(cand[bp[vk]]);
    }
    VT_B.push(row); VT_BP.push(bp);
  }
  var VT_PATH = [vtArg(VT_B[VT_N - 1])];
  for (var vb = VT_N - 1; vb > 0; vb--) VT_PATH.unshift(VT_BP[vb][VT_PATH[0]]);
  var VT_SCORE = VT_B[VT_N - 1][VT_PATH[VT_N - 1]];
  if (VT_G.join() !== '0,2,2,0' || VT_PATH.join() !== '0,1,2,0' || num(VT_SCORE, 1) !== '7.3' ||
    num(VT_B[1][1], 1) !== '2.8' || num(VT_B[2][2], 1) !== '5.3') throw new Error('viterbi: data');

  var VT_CX = [170, 320, 470, 620], VT_RY = [100, 172, 244], VT_CW = 112, VT_CH = 52;
  var vtId = function (t, k) { return P + 'vt-c' + t + k; };
  var vtWire = function (t, k) {   /* back-pointer from column t-1 into cell (t, k) */
    var j = VT_BP[t][k];
    var x1 = VT_CX[t - 1] + VT_CW, y1 = VT_RY[j] + VT_CH / 2, x2 = VT_CX[t] - 2, y2 = VT_RY[k] + VT_CH / 2;
    return wire(P + 'vt-w' + t + k, 'M' + x1 + ',' + y1 + ' C' + (x1 + 20) + ',' + y1 + ' ' + (x2 - 20) + ',' + y2 + ' ' + x2 + ',' + y2, { cls: P + 'bp' });
  };
  var vtWires = function (t) { return range(3).map(function (k) { return P + 'vt-w' + t + k; }); };
  var vtCol = function (a, t) {
    range(3).forEach(function (k) { a.set(vtId(t, k) + 'v', num(VT_B[t][k], 1)); });
    if (t > 0) a.draw(vtWires(t));
  };
  var vtTagSeq = function (seq) { return seq.map(function (k) { return '<span class="' + P + 'nw">' + VT_TAG[k] + '</span>'; }).join(' · '); };

  S.push({
    level: 'mid', id: 'sequence-labeling', title: 'Sequence Labelling with Viterbi', pillar: 'Sequence labelling', file: 'viterbi.py',
    tag: 'Picking the best tag for each token alone can break the BIO rules; <b>Viterbi</b> finds the best <b>whole sequence</b> instead.',
    code: [
      'import numpy as np',
      'tags = ["O", "B-ORG", "I-ORG"]',
      'toks = ["joined", "Nimbus", "Labs", "today"]',
      'E = np.array(emit)    # 4 x 3 token scores',
      'T = np.array(trans)   # 3 x 3 tag -> tag',
      '# O -> I-ORG is not allowed: score -9',
      'greedy = E.argmax(1)  # O I I O: invalid!',
      '',
      'def viterbi(E, T, start):',
      '    best = start + E[0]',
      '    back = []',
      '    for t in range(1, len(E)):',
      '        s = best[:, None] + T + E[t]',
      '        back.append(s.argmax(0))',
      '        best = s.max(0)',
      '    path = [int(best.argmax())]',
      '    for b in reversed(back):',
      '        path.insert(0, int(b[path[0]]))',
      '    return path, best.max()',
      '',
      'viterbi(E, T, start)',
      '# [0, 1, 2, 0] = O B-ORG I-ORG O, 7.3'
    ].join('\n'),
    html: svg(range(VT_N - 1).map(function (t) { return range(3).map(function (k) { return vtWire(t + 1, k); }).join(''); }).join('')) +
      VT_TOK.map(function (w, t) { return I(P + 'vt-t' + t, VT_CX[t], 40, w, { w: VT_CW, h: 36, cls: P + 'tok hidden' }); }).join('') +
      VT_TAG.map(function (g, k) { return I(P + 'vt-g' + k, 20, VT_RY[k], g, { w: 110, h: VT_CH, cls: P + 'tag hidden' }); }).join('') +
      range(VT_N).map(function (t) {
        return range(3).map(function (k) {
          return I(vtId(t, k), VT_CX[t], VT_RY[k], '<small>emit ' + num(VT_E[t][k], 1) + '</small><b id="' + vtId(t, k) + 'v">·</b>',
            { w: VT_CW, h: VT_CH, cls: P + 'cell gray hidden' });
        }).join('');
      }).join('') +
      I(P + 'vt-gr', 20, 314, '<div class="hd">greedy: best tag per token</div><div class="' + P + 'eq">' + vtTagSeq(VT_G) + '</div>' +
        '<div class="' + P + 'eq ' + P + 'bad">I-ORG right after O: not a valid span</div>', { w: 370, cls: 'card red hidden' }) +
      I(P + 'vt-tr', 410, 314, '<div class="hd">transition scores (tag → tag)</div>' +
        '<div class="' + P + 'eq">O → I-ORG ' + num(VT_T[0][2], 0) + ' · B-ORG → I-ORG +' + num(VT_T[1][2], 1) + '</div>' +
        '<div class="' + P + 'eq">O → O +' + num(VT_T[0][0], 1) + ' · start → I-ORG ' + num(VT_S[2], 0) + '</div>', { w: 370, cls: 'card blue hidden' }) +
      I(P + 'vt-ok', 410, 314, '<div class="hd">Viterbi: best whole path</div><div class="' + P + 'eq">' + vtTagSeq(VT_PATH) + '</div>' +
        '<div class="' + P + 'eq">total score <b>' + num(VT_SCORE, 1) + '</b> · “Nimbus Labs” = ORG</div>', { w: 370, cls: 'card green hidden' }) +
      moral(P + 'vt-moral', 398, 'Score the whole sequence, not one token at a time'),
    steps: [
      { line: [1, 2], say: 'Four tokens, three possible tags each. That is a <b>lattice</b> of 3<sup>4</sup> = 81 possible tag sequences.', run: function (a) {
        a.show(ids(P + 'vt-t', VT_N)); a.show(ids(P + 'vt-g', 3));
        range(VT_N).forEach(function (t) { range(3).forEach(function (k) { a.show(vtId(t, k)); }); });
      }, wait: 2600 },
      { line: 3, say: 'A model scores every tag for every token on its own: these are the <b>emission</b> scores.', run: function (a) {
        range(VT_N).forEach(function (t) { range(3).forEach(function (k) { a.add(vtId(t, k), P + 'em'); }); });
      }, wait: 2600 },
      { line: 6, say: 'Greedy takes the top score per token: <b>' + vtTagSeq(VT_G) + '</b>. But I-ORG cannot follow O: the span has no beginning.', run: function (a) {
        VT_G.forEach(function (k, t) { tone(a, vtId(t, k), 'red'); });
        a.show(P + 'vt-gr');
      }, wait: 3200 },
      { line: [4, 5], say: '<b>Transition</b> scores fix this: B-ORG → I-ORG is good (+1.0), O → I-ORG is almost forbidden (−9).', run: function (a) {
        VT_G.forEach(function (k, t) { tone(a, vtId(t, k), 'gray'); });
        a.add(P + 'vt-gr', 'dim');
        a.show(P + 'vt-tr');
      }, wait: 3200 },
      { line: [8, 9], say: 'Viterbi, column 1: best = start + emission. “joined” as O scores <b>' + num(VT_B[0][0], 1) + '</b>.', run: function (a) {
        vtCol(a, 0);
      }, wait: 2800 },
      { line: [11, 12, 13, 14], say: 'Each next cell keeps only its <b>best way in</b>: B-ORG at “Nimbus” = ' + num(VT_B[0][0], 1) + ' + ' + num(VT_T[0][1], 1) + ' + ' +
        num(VT_E[1][1], 1) + ' = <b>' + num(VT_B[1][1], 1) + '</b>, coming from O.', run: function (a) {
        vtCol(a, 1);
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: 'Repeat for every column. I-ORG at “Labs” = ' + num(VT_B[1][1], 1) + ' + ' + num(VT_T[1][2], 1) + ' + ' + num(VT_E[2][2], 1) + ' = <b>' + num(VT_B[2][2], 1) + '</b>, coming from B-ORG.', run: function (a) {
        vtCol(a, 2);
        a.later(700, function () { vtCol(a, 3); });
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 20, 21], say: 'Start from the best last cell (' + num(VT_SCORE, 1) + ') and follow the back-pointers: <b>' + vtTagSeq(VT_PATH) + '</b>.', run: function (a) {
        a.add(range(VT_N).map(function (t) { return range(3).map(function (k) { return vtId(t, k); }); }).reduce(function (x, y) { return x.concat(y); }, []), 'dim');
        a.add(range(VT_N - 1).map(function (t) { return vtWires(t + 1); }).reduce(function (x, y) { return x.concat(y); }, []), 'dim');
        VT_PATH.forEach(function (k, t) {
          a.rm(vtId(t, k), 'dim'); tone(a, vtId(t, k), 'green');
          if (t > 0) { a.rm(P + 'vt-w' + t + k, 'dim'); a.add(P + 'vt-w' + t + k, P + 'on'); }
        });
        a.hide(P + 'vt-tr'); a.show(P + 'vt-ok');
      }, wait: 3400 },
      { say: 'HMM and CRF taggers, and the CRF layer on top of BERT, all decode this way.', run: function (a) {
        a.show(P + 'vt-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Evaluation metrics: entity F1 and BLEU ======================= */
  var EV_GOLD = [['PER', 'Aiko Tanaka'], ['ORG', 'Vela Corp'], ['LOC', 'Osaka'], ['DATE', 'May 3']];
  var EV_PRED = [['PER', 'Aiko Tanaka'], ['ORG', 'Vela'], ['LOC', 'Osaka'], ['DATE', 'May 3'], ['PER', 'Sales']];
  var evKey = function (s) { return s[0] + ':' + s[1]; };
  var EV_GK = EV_GOLD.map(evKey), EV_PK = EV_PRED.map(evKey);
  var EV_PHIT = EV_PK.map(function (k) { return EV_GK.indexOf(k) >= 0; });
  var EV_GHIT = EV_GK.map(function (k) { return EV_PK.indexOf(k) >= 0; });
  var EV_TP = EV_PHIT.filter(Boolean).length, EV_FP = EV_PRED.length - EV_TP, EV_FN = EV_GOLD.length - EV_TP;
  var EV_P = EV_TP / EV_PRED.length, EV_R = EV_TP / EV_GOLD.length, EV_F = 2 * EV_P * EV_R / (EV_P + EV_R);
  var EV_REF = 'the cat is on the mat'.split(' '), EV_OUT = 'the cat on the mat'.split(' ');
  var evGrams = function (t, n) {
    var c = {};
    for (var i = 0; i + n <= t.length; i++) { var g = t.slice(i, i + n).join(' '); c[g] = (c[g] || 0) + 1; }
    return c;
  };
  var evPrec = function (cand, ref, n) {   /* clipped n-gram precision: [hits, total] */
    var c = evGrams(cand, n), r = evGrams(ref, n), hit = 0, tot = 0;
    Object.keys(c).forEach(function (g) { hit += Math.min(c[g], r[g] || 0); tot += c[g]; });
    return [hit, tot];
  };
  var EV_P1 = evPrec(EV_OUT, EV_REF, 1), EV_P2 = evPrec(EV_OUT, EV_REF, 2);
  var EV_BP = Math.min(1, Math.exp(1 - EV_REF.length / EV_OUT.length));
  var EV_BLEU = EV_BP * Math.sqrt(EV_P1[0] / EV_P1[1] * EV_P2[0] / EV_P2[1]);
  var EV_JUNK = 'the the the the'.split(' '), EV_JC = evPrec(EV_JUNK, EV_REF, 1);
  var EV_BG = (function () {   /* which candidate bigrams appear in the reference */
    var r = evGrams(EV_REF, 2);
    return range(EV_OUT.length - 1).map(function (i) { return !!r[EV_OUT[i] + ' ' + EV_OUT[i + 1]]; });
  })();
  if (EV_TP !== 3 || EV_FP !== 2 || EV_FN !== 1 || num(EV_P) !== '0.60' || num(EV_R) !== '0.75' || num(EV_F) !== '0.67' ||
    EV_P1.join() !== '5,5' || EV_P2.join() !== '3,4' || num(EV_BP) !== '0.82' || num(EV_BLEU) !== '0.71' ||
    EV_JC.join() !== '2,4' || EV_BG.join() !== 'true,false,true,true') throw new Error('metrics: data');

  var evSpan = function (id, s, x, y) {
    return I(id, x, y, '<b>' + s[0] + '</b><span>' + s[1] + '</span>', { w: 220, h: 26, cls: P + 'span gray hidden' });
  };
  var EV_TW = function (t) { return Math.round(t.length * 8.4 + 22); };
  var evRow = function (p, toks, y) {
    var x = 130;
    return toks.map(function (t, i) {
      var h = I(p + i, x, y, t, { w: EV_TW(t), h: 30, cls: P + 'tok ' + P + 'sm hidden' });
      x += EV_TW(t) + 8;
      return h;
    }).join('');
  };
  var evOut = ids(P + 'ev-o', EV_OUT.length), evRef = ids(P + 'ev-f', EV_REF.length);

  S.push({
    level: 'mid', id: 'nlp-metrics', title: 'Measuring NLP: F1 and BLEU', pillar: 'Evaluation', file: 'metrics.py',
    tag: 'Score a tagger with <b>entity-level precision, recall and F1</b>, and a translation with <b>BLEU</b>: clipped n-gram matches and a length penalty.',
    code: [
      'import math',
      'from collections import Counter',
      'gold = {"PER:Aiko Tanaka", "ORG:Vela Corp",',
      '        "LOC:Osaka", "DATE:May 3"}',
      'pred = gold - {"ORG:Vela Corp"} | {',
      '    "ORG:Vela", "PER:Sales"}',
      'tp = len(gold & pred)                  # 3',
      'p, r = tp / len(pred), tp / len(gold)',
      'f1 = 2 * p * r / (p + r)  # .60 .75 .67',
      '',
      'grams = lambda t, n: Counter(',
      '    zip(*(t[i:] for i in range(n))))',
      'def bleu2(cand, ref):',
      '    ps = []',
      '    for n in (1, 2):',
      '        c, r = grams(cand, n), grams(ref, n)',
      '        hit = sum((c & r).values())  # clip',
      '        ps.append(hit / sum(c.values()))',
      '    ratio = len(ref) / len(cand)',
      '    bp = min(1, math.exp(1 - ratio))',
      '    return bp * math.sqrt(ps[0] * ps[1])',
      '',
      'ref = "the cat is on the mat".split()',
      'out = "the cat on the mat".split()',
      'bleu2(out, ref)    # 0.82 * sqrt(.75) = .71'
    ].join('\n'),
    html: svg() +
      I(P + 'ev-gl', 20, 10, '<b>gold</b> entities · ' + EV_GOLD.length, { cls: 'label hidden' }) +
      I(P + 'ev-pl', 260, 10, '<b>predicted</b> · ' + EV_PRED.length, { cls: 'label hidden' }) +
      EV_GOLD.map(function (s, k) { return evSpan(P + 'ev-g' + k, s, 20, 34 + k * 32); }).join('') +
      EV_PRED.map(function (s, k) { return evSpan(P + 'ev-p' + k, s, 260, 34 + k * 32); }).join('') +
      I(P + 'ev-s', 500, 34, '<div class="hd">entity-level scores</div>' +
        '<div class="' + P + 'eq">TP <b>' + EV_TP + '</b> · FP <b>' + EV_FP + '</b> · FN <b>' + EV_FN + '</b></div>' +
        '<div class="' + P + 'eq">precision ' + EV_TP + '/' + EV_PRED.length + ' = <b>' + num(EV_P) + '</b></div>' +
        '<div class="' + P + 'eq">recall ' + EV_TP + '/' + EV_GOLD.length + ' = <b>' + num(EV_R) + '</b></div>' +
        '<div class="' + P + 'eq">F1 = 2PR / (P + R) = <b>' + num(EV_F) + '</b></div>', { w: 280, cls: 'card green hidden' }) +
      I(P + 'ev-bl', 20, 202, '<b>BLEU</b> · translation', { cls: 'label hidden' }) +
      I(P + 'ev-rl', 20, 230, 'reference', { w: 100, h: 30, cls: P + 'rl hidden' }) +
      I(P + 'ev-ol', 20, 270, 'output', { w: 100, h: 30, cls: P + 'rl hidden' }) +
      evRow(P + 'ev-f', EV_REF, 230) + evRow(P + 'ev-o', EV_OUT, 270) +
      I(P + 'ev-n', 20, 312, '<div class="hd">clipped n-gram precision</div>' +
        '<div class="' + P + 'eq" id="' + P + 'ev-n1">unigrams <b>' + EV_P1[0] + '/' + EV_P1[1] + '</b></div>' +
        '<div class="' + P + 'eq ' + P + 'off" id="' + P + 'ev-n2">bigrams <b>' + EV_P2[0] + '/' + EV_P2[1] + '</b> (“cat on” is not in the reference)</div>',
        { w: 380, cls: 'card blue hidden' }) +
      I(P + 'ev-j', 416, 312, '<div class="hd">why clip?</div>' +
        '<div class="' + P + 'eq">“' + EV_JUNK.join(' ') + '”: raw ' + EV_JUNK.length + '/' + EV_JUNK.length + ', clipped <b>' + EV_JC[0] + '/' + EV_JC[1] + '</b></div>' +
        '<div class="' + P + 'eq ' + P + 'p">“the” counts at most twice: the reference has it twice.</div>', { w: 364, cls: 'card amber hidden' }) +
      I(P + 'ev-b', 416, 312, '<div class="hd">BLEU-2</div>' +
        '<div class="' + P + 'eq">BP = exp(1 − ' + EV_REF.length + '/' + EV_OUT.length + ') = <b>' + num(EV_BP) + '</b> (output too short)</div>' +
        '<div class="' + P + 'eq">' + num(EV_BP) + ' × √(' + num(EV_P1[0] / EV_P1[1]) + ' × ' + num(EV_P2[0] / EV_P2[1]) + ') = <b>' + num(EV_BLEU) + '</b></div>',
        { w: 364, cls: 'card purple hidden' }) +
      moral(P + 'ev-moral', 398, 'Pick the metric that matches the task, and know what it misses'),
    steps: [
      { line: [2, 3, 4, 5], say: 'A tagger found entities in a sentence. Compare its <b>predicted</b> spans with the <b>gold</b> (correct) spans.', run: function (a) {
        a.show([P + 'ev-gl', P + 'ev-pl']);
        a.show(ids(P + 'ev-g', EV_GOLD.length)); a.show(ids(P + 'ev-p', EV_PRED.length));
      }, wait: 2800 },
      { line: 6, say: 'A span counts only if <b>text and type</b> both match exactly: ' + EV_TP + ' true positives.', run: function (a) {
        EV_PHIT.forEach(function (h, k) { if (h) tone(a, P + 'ev-p' + k, 'green'); });
        EV_GHIT.forEach(function (h, k) { if (h) tone(a, P + 'ev-g' + k, 'green'); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: '“Vela” is a <b>boundary</b> error and “Sales” is not an entity: ' + EV_FP + ' false positives. Gold “Vela Corp” was missed: ' + EV_FN + ' false negative.', run: function (a) {
        EV_PHIT.forEach(function (h, k) { if (!h) tone(a, P + 'ev-p' + k, 'red'); });
        EV_GHIT.forEach(function (h, k) { if (!h) tone(a, P + 'ev-g' + k, 'amber'); });
      }, wait: 3400 },
      { line: [7, 8], say: 'Precision = TP / predicted = <b>' + num(EV_P) + '</b>. Recall = TP / gold = <b>' + num(EV_R) + '</b>. F1, their harmonic mean = <b>' + num(EV_F) + '</b>.', run: function (a) {
        a.show(P + 'ev-s');
      }, wait: 3400 },
      { line: [22, 23], say: 'Translation has many right answers, so <b>BLEU</b> counts n-grams shared with a reference translation.', run: function (a) {
        a.add(ids(P + 'ev-g', EV_GOLD.length).concat(ids(P + 'ev-p', EV_PRED.length)).concat([P + 'ev-s']), 'dim');
        a.show([P + 'ev-bl', P + 'ev-rl', P + 'ev-ol']); a.show(evRef); a.show(evOut);
      }, wait: 3000 },
      { line: [10, 11, 14, 15, 16, 17], say: 'Unigrams: all <b>' + EV_P1[0] + ' of ' + EV_P1[1] + '</b> output words are in the reference. Counts are <b>clipped</b>, so repeating “the” cannot cheat.', run: function (a) {
        tone(a, evOut, 'green');
        a.show(P + 'ev-n'); a.show(P + 'ev-j');
      }, wait: 3400 },
      { line: [14, 15, 16, 17], say: 'Bigrams: <b>' + EV_P2[0] + ' of ' + EV_P2[1] + '</b> match. “cat on” is not in the reference, because the output dropped “is”.', run: function (a) {
        tone(a, evOut, 'gray');
        EV_BG.forEach(function (h, i) { if (!h) tone(a, [P + 'ev-o' + i, P + 'ev-o' + (i + 1)], 'red'); });
        a.rm(P + 'ev-n2', P + 'off');
      }, wait: 3400 },
      { line: [18, 19, 20, 24], say: 'A short output is penalised: BP = exp(1 − ' + EV_REF.length + '/' + EV_OUT.length + ') = ' + num(EV_BP) + '. BLEU-2 = ' + num(EV_BP) + ' × √(' + num(EV_P1[0] / EV_P1[1]) + ' × ' + num(EV_P2[0] / EV_P2[1]) + ') = <b>' + num(EV_BLEU) + '</b>.', run: function (a) {
        a.hide(P + 'ev-j'); a.show(P + 'ev-b');
      }, wait: 3400 },
      { say: 'Exact-match F1 is strict about boundaries; BLEU rewards shared words, not meaning. Always read some outputs too.', run: function (a) {
        a.show(P + 'ev-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'subword-tokenization': {
      facts: [
        ['BPE', 'Learns merges of the most frequent adjacent pair; tokenizes by replaying the merges in order (GPT-2, RoBERTa, Llama)'],
        ['WordPiece', 'Greedy longest-match-first at tokenization time; <code>##</code> marks a piece that continues a word (BERT)'],
        ['Unigram', 'Starts from a big piece list and prunes it; picks the most probable split with Viterbi (T5, XLM-R via SentencePiece)'],
        ['Embedding cost', 'Parameters = vocabulary size × hidden size: 30,522 × 768 ≈ 23.4M for BERT-base']
      ],
      pitfalls: [
        'Using a different tokenizer (or version) at inference than in training: the IDs no longer mean the same pieces.',
        'Counting words when the limit is in tokens: code, numbers and non-English text often need many more tokens per word.',
        'A vocabulary trained mostly on English splits other languages into many tiny pieces, which costs context and money.',
        'Lowercasing or stripping accents before a cased tokenizer changes the pieces it was trained to see.'
      ],
      uses: [
        'Choosing a tokenizer and vocabulary size when pre-training a model for a new language or domain.',
        'Estimating token counts (and cost) for prompts, documents and datasets.',
        'Subword regularization: sampling different Unigram splits in training makes models more robust to spelling noise.'
      ],
      interview: [
        { q: 'How do BPE, WordPiece and Unigram differ?', a: 'BPE builds a vocabulary by merging frequent pairs and applies merges in learned order. WordPiece chooses merges by likelihood gain and tokenizes greedily by longest match. Unigram starts large, prunes pieces that add little likelihood, and picks the most probable segmentation.' },
        { q: 'What happens with a bigger vocabulary?', a: 'Words split into fewer tokens, so sequences are shorter and faster to process, but the embedding and output layers grow and rare pieces get fewer training examples.' },
        { q: 'Why do subword tokenizers almost never produce [UNK]?', a: 'The vocabulary contains all single characters or bytes, so any word can be spelled from small pieces if no larger piece matches.' }
      ]
    },
    'text-classification': {
      facts: [
        ['Rule', 'Pick the class c with the largest log P(c) + Σ log P(w | c)'],
        ['Naive assumption', 'Words are treated as independent given the class; wrong, but the ranking is often still right'],
        ['Laplace smoothing', 'P(w | c) = (count + 1) / (n + V); scikit-learn calls the +1 <code>alpha</code>'],
        ['Speed', 'Training is one pass of counting, so it scales to millions of documents']
      ],
      pitfalls: [
        'Skipping smoothing: one unseen word sets a class probability to 0.',
        'Multiplying raw probabilities: long texts underflow to 0.0; add logs instead.',
        'Trusting the probabilities: they are usually over-confident, so calibrate them if you need real confidence values.',
        'Imbalanced classes: a large prior can swamp the words; check per-class recall, not just accuracy.'
      ],
      uses: [
        'Spam filters and support-ticket routing.',
        'A fast baseline before trying logistic regression or a fine-tuned transformer.',
        'Language identification and simple topic tagging.'
      ],
      interview: [
        { q: 'Why is Naive Bayes called “naive”?', a: 'It assumes every word is independent of the others once the class is known, which ignores word order and phrases.' },
        { q: 'Why add 1 to every count?', a: 'Without it, a word never seen with a class gives probability 0 and wipes out that class, whatever the other words say.' },
        { q: 'Naive Bayes or logistic regression?', a: 'Naive Bayes trains instantly and does well with little data; logistic regression usually wins with more data because it does not assume independence and learns weights directly.' }
      ]
    },
    'sequence-labeling': {
      facts: [
        ['Lattice', 'n tokens × k tags; there are kⁿ possible tag sequences'],
        ['Viterbi', 'Dynamic programming: keep only the best score into each cell, so cost is O(n·k²) instead of O(kⁿ)'],
        ['Emission + transition', 'Emission scores how well a tag fits a token; transition scores how well a tag follows the previous one'],
        ['CRF', 'A linear-chain CRF learns the transition scores; BERT + CRF is a common NER setup']
      ],
      pitfalls: [
        'Decoding each token alone (argmax) gives invalid BIO sequences such as I-ORG after O.',
        'Forgetting the start scores: a sequence must not begin with an I- tag either.',
        'Measuring token accuracy for NER: most tokens are O, so accuracy looks high even when entities are wrong.'
      ],
      uses: [
        'Named entity recognition, part-of-speech tagging and chunking.',
        'Slot filling in chatbots (dates, cities, product names).',
        'Any task that needs the best path through a grid: speech recognition, gene finding, spelling correction.'
      ],
      interview: [
        { q: 'Why not just take the best tag for each token?', a: 'Tags depend on each other. Independent choices can break rules like “I-X must follow B-X or I-X”; Viterbi scores whole sequences and returns the best valid one.' },
        { q: 'What is the time complexity of Viterbi?', a: 'O(n·k²): for each of n tokens and k tags you look at k previous tags.' },
        { q: 'HMM vs CRF?', a: 'An HMM is generative and models P(token | tag) and P(tag | previous tag). A CRF is discriminative and scores whole tag sequences with learned features, so it can use rich, overlapping features of the input.' }
      ]
    },
    'nlp-metrics': {
      facts: [
        ['Precision', 'TP / (TP + FP): of what the model predicted, how much was right'],
        ['Recall', 'TP / (TP + FN): of what was really there, how much the model found'],
        ['F1', 'Harmonic mean 2PR / (P + R); low if either side is low'],
        ['BLEU', 'Geometric mean of clipped 1- to 4-gram precisions × brevity penalty; usually reported on a whole test set']
      ],
      pitfalls: [
        'Token accuracy for NER: lots of O tokens make a weak model look good. Use entity-level F1 (seqeval).',
        'Comparing BLEU numbers made with different tokenization or settings; use a standard tool such as sacreBLEU.',
        'Sentence-level BLEU is noisy: one missing 4-gram can make it 0. Report corpus-level scores.',
        'Overlap metrics miss paraphrases: “car” vs “automobile” scores 0. Add human review or embedding-based metrics.'
      ],
      uses: [
        'Comparing NER, classification and tagging models on a held-out test set.',
        'Tracking translation and summarisation quality across model versions (BLEU, ROUGE, chrF).',
        'Choosing a decision threshold by trading precision against recall.'
      ],
      interview: [
        { q: 'When would you prefer recall over precision?', a: 'When missing a case is expensive, such as finding personal data to redact or screening for fraud; a person can then remove false alarms.' },
        { q: 'Why does BLEU clip counts?', a: 'So an output cannot score well by repeating a common word; each n-gram counts at most as often as it appears in the reference.' },
        { q: 'What does the brevity penalty do?', a: 'Precision alone rewards very short outputs, so BLEU multiplies by exp(1 − ref/out) when the output is shorter than the reference.' }
      ]
    }
  });
})();
