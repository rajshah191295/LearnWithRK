/* Transformers & LLMs track, part A — tokenization, positional encoding, multi-head attention,
 * transformer block. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every value on stage is computed from the fixed data below (the same data the code describes),
 * and every step's end state is static per step, so fast-forward (a.instant) lands on exactly the
 * same picture as live playback. CSS classes for these scenes live in track-a.css (lla-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }); };
  /* number → text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  /* heat colour for a value in [-1, 1]: blue = positive, red = negative */
  var heat = function (v) {
    var p = Math.round(12 + 70 * Math.min(1, Math.abs(v)));
    return 'background:color-mix(in srgb, var(' + (v >= 0 ? '--blue' : '--red') + ') ' + p + '%, var(--card));';
  };
  /* single-hue intensity (for vectors whose colour marks where they came from) */
  var shade = function (v, col) {
    return 'background:color-mix(in srgb, var(--' + col + ') ' + Math.round(18 + 70 * Math.min(1, Math.abs(v))) + '%, var(--card));';
  };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };

  var S = [];

  /* ======================= 1. Tokenization ======================= */
  /* [token, illustrative id, word index] — a toy BPE vocabulary, not a real one */
  var TK = [['Un', 3118, 0], ['believ', 6299, 0], ['ably', 1346, 0], [',', 11, 1],
    [' transform', 5408, 2], ['ers', 364, 2], [' learn', 2193, 3], ['!', 0, 4]];
  var vis = function (t) { return t.replace(/^ /, '␣'); };
  var CW = 15, MW = 9.6;                       /* char-cell width / merged glyph width */
  var TY = 112, TH = 38;
  /* character view: every char is a 15px cell, words separated by 14px */
  var tkCX = [], tkMX = [], tkMW = [];
  (function () {
    var cw = 0, mw = 0;
    TK.forEach(function (t, k) {
      cw += t[0].length * CW + (k && TK[k - 1][2] !== t[2] ? 14 : 0);
      tkMW.push(Math.round(t[0].length * MW + 16));
      mw += tkMW[k] + (k ? (TK[k - 1][2] !== t[2] ? 18 : 5) : 0);
    });
    var cx = (800 - cw) / 2, mx = Math.round((800 - mw) / 2);
    TK.forEach(function (t, k) {
      if (k) { cx += TK[k - 1][2] !== t[2] ? 14 : 0; mx += TK[k - 1][2] !== t[2] ? 18 : 5; }
      tkCX.push(Math.round(cx)); tkMX.push(mx);
      cx += t[0].length * CW; mx += tkMW[k];
    });
  })();
  var TW = [ /* words: first/last token, bracket tone + label */
    { a: 0, b: 2, t: 'amber', l: 'rare → 3 tokens' }, { a: 3, b: 3, t: 'green' },
    { a: 4, b: 5, t: 'amber', l: '2 tokens' }, { a: 6, b: 6, t: 'green', l: 'common → 1 token' },
    { a: 7, b: 7, t: 'green' }];
  var wordText = function (w) { return TK.slice(w.a, w.b + 1).map(function (t) { return t[0]; }).join(''); };
  var tkToks = ids('tk-t', 8), tkIds = ids('tk-i', 8), tkWords = ids('tk-w', 5);
  var MERGES = ['␣ l e a r n', '␣ <b>le</b> a r n', '␣ <b>lea</b> r n', '␣ <b>lear</b> n', '␣ <b>learn</b>', '<b>␣learn</b>'];
  var merged = function (a) {
    TK.forEach(function (t, k) { a.add('tk-t' + k, 'lla-merged'); a.move('tk-t' + k, tkMX[k], TY); a.css('tk-t' + k, 'width', tkMW[k] + 'px'); });
  };

  S.push({
    id: 'tokenization', title: 'Tokenization', pillar: 'Input', file: 'tokenizer.py',
    tag: 'Models read <b>tokens</b>, not letters or words: a learned BPE vocabulary splits text into subword pieces with integer IDs.',
    code: [
      'import re',
      '',
      'def bpe(word, ranks):',
      '    # ranks: learned merges, low = first',
      '    parts = list(word)           # chars',
      '    while len(parts) > 1:',
      '        pairs = list(zip(parts, parts[1:]))',
      '        best = min(pairs, key=lambda p:',
      '                   ranks.get(p, 1e9))',
      '        if best not in ranks:',
      '            break                # no merge',
      '        i = pairs.index(best)',
      '        parts[i:i+2] = [best[0] + best[1]]',
      '    return parts',
      '',
      'text = "Unbelievably, transformers learn!"',
      'words = re.findall(r" ?\\w+|[^\\w\\s]", text)',
      'tokens = [t for w in words',
      '          for t in bpe(w, ranks)]',
      '# toy vocab: IDs are illustrative only',
      'ids = [vocab[t] for t in tokens]',
      '# [3118, 6299, 1346, 11, 5408, 364,',
      '#  2193, 0]'
    ].join('\n'),
    html: svg() +
      I('tk-s', 40, 46, '“Unbelievably, transformers learn!”', { cls: 'chip big blue hidden' }) +
      TW.map(function (w, k) {
        var x0 = tkCX[w.a], x1 = tkCX[w.b] + TK[w.b][0].length * CW;
        return I('tk-w' + k, x0, TY, vis(wordText(w)), { w: x1 - x0, h: TH, cls: 'lla-wbox hidden' });
      }).join('') +
      TK.map(function (t, k) {
        return I('tk-t' + k, tkCX[k], TY, vis(t[0]).split('').map(function (c) { return '<i>' + c + '</i>'; }).join(''),
          { w: t[0].length * CW, h: TH, cls: 'lla-tok blue hidden' });
      }).join('') +
      TW.map(function (w, k) {
        if (w.a === w.b && !w.l) return '';
        var x0 = tkMX[w.a], x1 = tkMX[w.b] + tkMW[w.b], lw = Math.max(x1 - x0, 130);
        return I('tk-b' + k, x0, TY + TH + 6, '', { w: x1 - x0, h: 9, cls: 'lla-brk ' + w.t + ' hidden' }) +
          (w.l ? I('tk-bl' + k, (x0 + x1 - lw) / 2, TY + TH + 19, w.l, { w: lw, cls: 'lla-blab ' + w.t + ' hidden' }) : '');
      }).join('') +
      TK.map(function (t, k) {
        return I('tk-i' + k, tkMX[k], 200, String(t[1]), { w: tkMW[k], h: 24, cls: 'lla-id purple hidden' });
      }).join('') +
      I('tk-m', 490, 236, '<div class="hd">BPE merges for ␣learn</div>' +
        MERGES.map(function (m, k) { return '<div class="lla-mline hidden" id="tk-m' + k + '">' + m + '</div>'; }).join(''),
        { w: 270, cls: 'card blue hidden' }) +
      I('tk-v', 40, 236, '<div class="hd">vocab · token → ID (toy)</div><div class="lla-vocab">' +
        TK.map(function (t, k) { return '<div id="tk-r' + k + '"><span>"' + vis(t[0]) + '"</span><b>' + t[1] + '</b></div>'; }).join('') +
        '</div>', { w: 420, cls: 'card purple hidden' }) +
      I('tk-a', 490, 236, '<div class="hd">ids  (8 tokens)</div><div class="lla-mono">[' +
        TK.slice(0, 4).map(function (t) { return '<b>' + t[1] + '</b>'; }).join(', ') + ',<br>&nbsp;' +
        TK.slice(4).map(function (t) { return '<b>' + t[1] + '</b>'; }).join(', ') + ']</div>' +
        '<div class="lla-note">all the model ever sees</div>', { w: 270, cls: 'card purple hidden' }) +
      moral(398, 'Text → subword tokens → integer IDs'),
    steps: [
      { line: 15, say: 'A model can’t read raw text — a <b>tokenizer</b> must turn it into numbers first.', run: function (a) {
        a.show('tk-s');
      }, wait: 2000 },
      { line: 16, say: 'A regex pre-splits words and punctuation; a leading space (<b>␣</b>) sticks to its word.', run: function (a) {
        tkWords.forEach(function (w, k) { a.later(k * 140, function () { a.spawn(w, 'tk-s'); }); });
      }, wait: 2300 },
      { line: 4, say: 'BPE starts every word as a row of <b>single characters</b>.', run: function (a) {
        a.hide(tkWords); a.show(tkToks);
      }, wait: 2000 },
      { line: [7, 8, 12], say: 'It keeps merging the best-ranked adjacent pair it learned in training: ␣ l e a r n → <b>␣learn</b>.', run: function (a) {
        a.show('tk-m');
        range(6).forEach(function (k) { a.later(k * 330, function () { a.show('tk-m' + k); a.add('tk-m' + k, 'lla-on'); if (k) a.rm('tk-m' + (k - 1), 'lla-on'); }); });
        a.later(1900, function () { merged(a); });
      }, wait: 3400 },
      { line: [9, 10], say: 'Common words end as <b>one token</b>; a rare word runs out of merges and stays split: <b>Un·believ·ably</b>.', run: function (a) {
        range(6).forEach(function (k) { a.show('tk-m' + k); a.rm('tk-m' + k, 'lla-on'); });
        a.add('tk-m5', 'lla-on'); merged(a);
        TW.forEach(function (w, k) {
          range(w.b - w.a + 1).forEach(function (j) { tone(a, 'tk-t' + (w.a + j), w.t); });
          if (w.a !== w.b || w.l) a.show('tk-b' + k); if (w.l) a.show('tk-bl' + k);
        });
      }, wait: 3000 },
      { line: 20, say: 'Each token is looked up in the <b>vocabulary</b> to get its integer ID.', run: function (a) {
        a.hide('tk-m'); a.show('tk-v');
        TK.forEach(function (t, k) {
          a.later(250 + k * 180, function () { a.add('tk-r' + k, 'lla-hit'); a.spawn('tk-i' + k, 'tk-r' + k); });
        });
      }, wait: 3000 },
      { line: [21, 22], say: 'The model only ever sees this list of <b>8 integers</b>.', run: function (a) {
        a.show('tk-a');
        TK.forEach(function (t, k) { a.send('tk-i' + k, 'tk-a', String(t[1]), 'lla-pk'); });
        a.add(tkIds, 'glow');
      }, wait: 2600 },
      { say: 'Rare words cost more tokens — that’s why token counts, not word counts, set the price.', run: function (a) {
        a.rm(tkIds, 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Positional Encoding ======================= */
  var PWD = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
  var PD = 8;
  var peVal = function (p, j) {                       /* PE(p,2i)=sin(p/10000^(2i/d)), PE(p,2i+1)=cos(...) */
    var f = Math.pow(10000, -(j - j % 2) / PD);
    return j % 2 ? Math.cos(p * f) : Math.sin(p * f);
  };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var EMB = [0.31, 0.12, -0.45, 0.27, 0.08, -0.36, 0.52, -0.19];   /* embedding of "sat" (illustrative) */
  var PE2 = range(PD).map(function (j) { return r2(peVal(2, j)); });
  var XS = range(PD).map(function (j) { return r2(EMB[j] + PE2[j]); });
  var px = function (p) { return 100 + 66 * p; };
  var py = function (v) { return 165 - 50 * v; };
  var wave = function (fn) {
    var d = '';
    for (var p = -0.3; p <= 5.301; p += 0.05) d += (d ? ' L ' : 'M ') + px(p).toFixed(1) + ' ' + py(fn(p)).toFixed(1);
    return d;
  };
  var WAVES = [ /* dim, tone, label, dashed */
    { j: 0, t: 'blue', l: 'd0 = sin(p)' }, { j: 1, t: 'purple', l: 'd1 = cos(p)', dash: 1 },
    { j: 2, t: 'amber', l: 'd2 = sin(p/10)' }];
  var peDots = [], peCols = ids('pe-col', 6), peGuides = ids('pe-g', 6), pePos = ids('pe-p', 6);
  WAVES.forEach(function (w, wi) { range(6).forEach(function (p) { peDots.push('pe-d' + wi + '-' + p); }); });

  S.push({
    id: 'positional-encoding', title: 'Positional Encoding', pillar: 'Input', file: 'positional.py',
    tag: 'Attention has no sense of order, so each position gets a unique <b>sine/cosine fingerprint</b> added to its embedding.',
    code: [
      'import numpy as np',
      '',
      'def positional_encoding(n, d):',
      '    pos = np.arange(n)[:, None]   # (n, 1)',
      '    i = np.arange(0, d, 2)        # 0 2 4 6',
      '    freq = 1 / 10000 ** (i / d)   # 1 .1 ..',
      '    pe = np.zeros((n, d))',
      '    pe[:, 0::2] = np.sin(pos * freq)',
      '    pe[:, 1::2] = np.cos(pos * freq)',
      '    return pe',
      '',
      '# E: embedding table (vocab, 8)',
      'words = "The cat sat on the mat".split()',
      'emb = E[ids]          # (6, 8): no order',
      'pe = positional_encoding(6, 8)',
      'x = emb + pe          # what + where',
      '# pe[2] = [' + PE2.map(function (v) { return v === Math.round(v) ? Math.round(v) + '.' : v.toFixed(2).replace(/^(-?)0/, '$1'); }).join(' ') + ']'
    ].join('\n'),
    html: svg(
      range(6).map(function (p) { return path('pe-g' + p, 'M ' + px(p) + ' 104 L ' + px(p) + ' 224', 'lla-guide lla-off'); }).join('') +
      '<path class="lla-axis" d="M 72 165 L 455 165"/>' +
      WAVES.map(function (w, wi) {
        return LL.wire('pe-w' + wi, wave(function (p) { return peVal(p, w.j); }), { marker: 'none', cls: 'lla-wave ' + w.t + (w.dash ? ' dashed' : '') });
      }).join('')) +
      PWD.map(function (w, p) { return I('pe-t' + p, px(p) - 26, 44, w, { w: 52, h: 28, cls: 'lla-wd gray hidden' }); }).join('') +
      WAVES.map(function (w, wi) {
        return range(6).map(function (p) { return I('pe-d' + wi + '-' + p, px(p) - 5, py(peVal(p, w.j)) - 5, '', { w: 10, h: 10, cls: 'lla-pt ' + w.t + ' hidden' }); }).join('');
      }).join('') +
      range(6).map(function (p) { return I('pe-p' + p, px(p) - 22, 228, 'p=' + p, { w: 44, cls: 'lla-tick hidden' }); }).join('') +
      range(PD).map(function (j) { return I('pe-dl' + j, 36, 250 + 16 * j, 'd' + j, { w: 34, h: 14, cls: 'lla-tick lla-dl hidden' }); }).join('') +
      range(6).map(function (p) {
        return I('pe-col' + p, px(p) - 20, 248, range(PD).map(function (j) { return '<i style="' + heat(peVal(p, j)) + '"></i>'; }).join(''),
          { w: 40, cls: 'lla-col gray hidden' });
      }).join('') +
      I('pe-leg', 480, 100, WAVES.map(function (w) {
        return '<div><span class="lla-sw ' + w.t + (w.dash ? ' lla-dash' : '') + '"></span>' + w.l + '</div>';
      }).join('') + '<div class="lla-muted">d3…d7: ever slower waves</div>', { w: 290, cls: 'lla-legend hidden' }) +
      I('pe-card', 480, 186, '<div class="hd">x = emb + pe  · “sat”, p=2</div><div class="lla-sum">' +
        '<span class="lla-sh"></span><span class="lla-sh">emb</span><span class="lla-sh lla-c1">+ pe</span><span class="lla-sh lla-c2">= x</span>' +
        range(PD).map(function (j) {
          return '<span class="lla-sd">d' + j + '</span><span>' + num(EMB[j]) + '</span><span class="lla-c1" style="' + heat(PE2[j]) + '">' + num(PE2[j]) +
            '</span><span class="lla-c2"><b>' + num(XS[j]) + '</b></span>';
        }).join('') + '</div>', { w: 290, cls: 'card purple lla-pecard hidden' }) +
      moral(398, 'Position = a sine-wave fingerprint, added to every embedding'),
    steps: [
      { line: 13, say: 'Six token embeddings arrive — they say <b>what</b> each word is, but not <b>where</b>.', run: function (a) {
        PWD.forEach(function (w, p) { a.later(p * 110, function () { a.show('pe-t' + p); }); });
      }, wait: 2100 },
      { line: 13, say: 'Attention treats them as a set: swap <b>cat</b> and <b>mat</b> and it can’t tell the difference.', run: function (a) {
        tone(a, 'pe-t1 pe-t5', 'red');
        a.move('pe-t1', px(5) - 26, 44); a.move('pe-t5', px(1) - 26, 44);
        a.later(1300, function () { a.move('pe-t1', px(1) - 26, 44); a.move('pe-t5', px(5) - 26, 44); tone(a, 'pe-t1 pe-t5', 'gray'); });
      }, wait: 2900 },
      { line: [4, 5], say: 'Each dimension pair gets a wave with its own frequency: 1, 1/10, 1/100, 1/1000.', run: function (a) {
        a.draw('pe-w0 pe-w1 pe-w2'); a.show('pe-leg');
      }, wait: 2400 },
      { line: [7, 8], say: 'Read every wave at position <b>p</b>: sine fills the even dims, cosine the odd ones.', run: function (a) {
        a.rm(peGuides, 'lla-off'); a.show(pePos);
        range(6).forEach(function (p) { a.later(p * 140, function () { WAVES.forEach(function (w, wi) { a.show('pe-d' + wi + '-' + p); }); }); });
      }, wait: 2600 },
      { line: 14, say: 'So each position gets its own <b>unique pattern</b> of 8 values (blue = +, red = −).', run: function (a) {
        a.show(ids('pe-dl', PD));
        range(6).forEach(function (p) { a.later(p * 140, function () { a.show('pe-col' + p); }); });
      }, wait: 2600 },
      { line: 13, say: 'Take <b>sat</b> at position 2: here is its embedding…', run: function (a) {
        tone(a, 'pe-t2 pe-col2', 'purple'); a.add('pe-t2 pe-col2', 'glow');
        a.add(peCols.filter(function (c) { return c !== 'pe-col2'; }), 'dim');
        a.show('pe-card');
      }, wait: 2300 },
      { line: 15, say: '…and the position vector is simply <b>added</b>: x now encodes what <b>and</b> where.', run: function (a) {
        a.add('pe-card', 'lla-s1');
        a.later(700, function () { a.add('pe-card', 'lla-s2'); });
      }, wait: 2900 },
      { say: 'Nearby positions get similar patterns, so the model can also reason about distance.', run: function (a) {
        a.rm('pe-t2 pe-col2', 'glow'); a.rm(peCols, 'dim'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Multi-Head Attention ======================= */
  var MW7 = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired'];
  var LX = function (k) { return 140 + 66 * k; };
  var LY = [132, 228, 324];
  var HT = ['blue', 'amber', 'green'];
  var HDESC = ['it → noun', 'prev token', 'all → verb'];
  /* each head's strongest key for every query (its learned pattern) */
  var PEAK = [
    function (q) { return q === 4 ? 1 : q; },          /* coreference: it → cat */
    function (q) { return Math.max(q - 1, 0); },       /* previous token */
    function () { return 2; }                          /* the verb "sat" */
  ];
  var arcD = function (h, q, k) {
    var y = LY[h] - 2, d = Math.abs(q - k);
    return 'M ' + LX(q) + ' ' + y + ' Q ' + (LX(q) + LX(k)) / 2 + ' ' + (y - 16 - 14 * d) + ' ' + LX(k) + ' ' + (y - 1);
  };
  var mhArcs = [[], [], []];
  var HV = [[0.7, -0.4, 0.5, 0.2], [-0.3, 0.8, 0.1, -0.6], [0.4, 0.3, -0.7, 0.9]];   /* head outputs for "it" */
  var OV = [0.5, -0.2, 0.8, 0.1, -0.6, 0.3, 0.7, -0.4, 0.2, 0.9, -0.3, 0.4];          /* (cat @ W_o) for "it" */
  var vcells = function (vals, col) { return vals.map(function (v) { return '<i style="' + shade(v, col) + '"></i>'; }).join(''); };
  var lane = function (h) {
    return ids('mh-c' + h + '-', 7).concat(['mh-l' + h]);
  };

  S.push({
    id: 'multi-head-attention', title: 'Multi-Head Attention', pillar: 'Architecture', file: 'multihead.py',
    tag: 'Several attention <b>heads</b> run side by side, each with its own projections, so each can learn a different relationship.',
    code: [
      'import numpy as np',
      '',
      'd_model, h = 12, 3',
      'd_k = d_model // h           # 4 per head',
      '',
      'def attention(Q, K, V):',
      '    s = Q @ K.T / np.sqrt(d_k)  # (7, 7)',
      '    w = np.exp(s - s.max(1, keepdims=True))',
      '    w /= w.sum(1, keepdims=True)  # softmax',
      '    return w @ V                # (7, 4)',
      '',
      '# X: (7, 12)  Wq/Wk/Wv[i]: (12, 4)',
      'heads = []',
      'for i in range(h):           # in parallel',
      '    Q = X @ Wq[i]            # (7, 4)',
      '    K = X @ Wk[i]',
      '    V = X @ Wv[i]',
      '    heads.append(attention(Q, K, V))',
      '',
      'cat = np.concatenate(heads, axis=1)',
      'out = cat @ W_o           # W_o: (12, 12)'
    ].join('\n'),
    html: svg(
      range(3).map(function (h) {
        return range(7).map(function (q) {
          var k = PEAK[h](q);
          if (k === q) return '';
          mhArcs[h].push('mh-a' + h + '-' + q);
          return LL.wire('mh-a' + h + '-' + q, arcD(h, q, k), { cls: 'lla-arc ' + HT[h] });
        }).join('');
      }).join('') +
      LL.wire('mh-wo', 'M 702 242 L 738 242', {})) +
      I('mh-x', 18, 50, '<b>X</b> (7×12)', { w: 88, cls: 'label hidden' }) +
      MW7.map(function (w, k) { return I('mh-x' + k, LX(k) - 29, 46, w, { w: 58, h: 24, cls: 'lla-wd gray hidden' }); }).join('') +
      range(3).map(function (h) {
        return I('mh-l' + h, 18, LY[h] - 10, '<b>head ' + (h + 1) + '</b><small id="mh-ld' + h + '">Q K V: 12→4</small>', { w: 90, cls: 'lla-lane ' + HT[h] + ' hidden' }) +
          MW7.map(function (w, k) { return I('mh-c' + h + '-' + k, LX(k) - 29, LY[h], w, { w: 58, h: 24, cls: 'lla-wd gray hidden' }); }).join('') +
          I('mh-vl' + h, 584, LY[h] - 17, '“it” · 4-d', { w: 72, cls: 'lla-tick hidden' }) +
          I('mh-v' + h, 588, LY[h] + 3, vcells(HV[h], HT[h]), { w: 64, h: 18, cls: 'lla-vec ' + HT[h] + ' hidden' });
      }).join('') +
      I('mh-catl', 664, 126, 'concat', { w: 50, cls: 'lla-tick hidden' }) +
      I('mh-cat', 680, 150, range(3).map(function (h) {
        return vcells(HV[h], HT[h]);
      }).join(''), { w: 20, cls: 'lla-vcol lla-empty hidden' }) +
      I('mh-wol', 698, 219, 'W_O', { w: 44, cls: 'lla-tick hidden' }) +
      I('mh-outl', 732, 126, 'out', { w: 40, cls: 'lla-tick hidden' }) +
      I('mh-out', 742, 150, vcells(OV, 'purple'), { w: 20, cls: 'lla-vcol purple hidden' }) +
      I('mh-sh', 18, 362, 'X (7×12) → 3 heads × (7×4) → concat (7×12) → W_O → (7×12)', { cls: 'label lla-monol hidden' }) +
      moral(398, 'Many heads = many kinds of relationships, learned side by side'),
    steps: [
      { line: 11, say: 'One sentence enters as 7 token vectors of size <b>d_model = 12</b>.', run: function (a) {
        a.show('mh-x');
        range(7).forEach(function (k) { a.later(k * 100, function () { a.show('mh-x' + k); }); });
      }, wait: 2100 },
      { line: [13, 14, 15, 16], say: 'Each of <b>3 heads</b> has its own Wq, Wk, Wv, projecting 12 → <b>d_k = 4</b>.', run: function (a) {
        range(3).forEach(function (h) {
          a.later(h * 260, function () {
            a.show('mh-l' + h);
            range(7).forEach(function (k) { a.spawn('mh-c' + h + '-' + k, 'mh-x' + k); });
          });
        });
        a.show('mh-sh');
      }, wait: 2600 },
      { line: 17, say: 'All heads compute attention <b>in parallel</b> — and each learns a different pattern.', run: function (a) {
        a.draw(mhArcs[0].concat(mhArcs[1], mhArcs[2]));
      }, wait: 2500 },
      { line: [6, 7, 8], say: 'Head 1 links the pronoun <b>it</b> to the noun it refers to: <b>cat</b>.', run: function (a) {
        a.add(lane(1).concat(lane(2)), 'dim'); a.add(mhArcs[1].concat(mhArcs[2]), 'lla-faint');
        a.text('mh-ld0', HDESC[0]);
        tone(a, 'mh-c0-4 mh-c0-1', 'blue'); a.add('mh-c0-1', 'glow');
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'Head 2 attends to the <b>previous token</b> — handy for word order.', run: function (a) {
        a.rm(lane(1), 'dim'); a.rm(mhArcs[1], 'lla-faint'); a.add(lane(0), 'dim'); a.add(mhArcs[0], 'lla-faint');
        a.rm('mh-c0-1', 'glow'); a.text('mh-ld0', HDESC[0]); a.text('mh-ld1', HDESC[1]);
        tone(a, ids('mh-c1-', 7), 'amber');
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'Head 3 points every word to the verb <b>sat</b>.', run: function (a) {
        a.rm(lane(2), 'dim'); a.rm(mhArcs[2], 'lla-faint'); a.add(lane(0).concat(lane(1)), 'dim'); a.add(mhArcs[0].concat(mhArcs[1]), 'lla-faint');
        a.rm('mh-c0-1', 'glow'); a.text('mh-ld0', HDESC[0]); a.text('mh-ld1', HDESC[1]); a.text('mh-ld2', HDESC[2]);
        tone(a, ids('mh-c1-', 7), 'amber');
        tone(a, 'mh-c2-2', 'green'); a.add('mh-c2-2', 'glow');
      }, wait: 2600 },
      { line: 19, say: 'Each head returns a 4-d vector per token; the three are <b>concatenated</b> back to 12-d.', run: function (a) {
        a.rm(lane(0).concat(lane(1), lane(2)), 'dim'); a.rm(mhArcs[0].concat(mhArcs[1], mhArcs[2]), 'lla-faint');
        a.rm('mh-c2-2', 'glow');
        range(3).forEach(function (h) { tone(a, 'mh-c' + h + '-4', HT[h]); a.show('mh-v' + h + ' mh-vl' + h); });
        a.show('mh-cat mh-catl');
        a.later(500, function () {
          range(3).forEach(function (h) { a.send('mh-v' + h, [690, 181 + 61 * h], '', 'lla-dot ' + HT[h]); });
        });
        a.later(1200, function () { a.rm('mh-cat', 'lla-empty'); });
      }, wait: 3000 },
      { line: 20, say: 'A final projection <b>W_O</b> (12×12) blends the heads into one output vector per token.', run: function (a) {
        a.rm('mh-cat', 'lla-empty');
        a.show('mh-wol mh-outl'); a.draw('mh-wo');
        a.later(600, function () { a.show('mh-out'); a.add('mh-out', 'glow'); });
      }, wait: 2700 },
      { say: 'Real models do the same at scale: GPT-2 small uses 12 heads × 64 = 768.', run: function (a) {
        a.rm('mh-out', 'glow'); a.hide('mh-sh'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Transformer Block ======================= */
  var BX = 70, BWD = 200, BCX = BX + BWD / 2;
  var BOX = [ /* id, y, h, title, sub */
    ['tb-att', 276, 44, 'Masked self-attention', '12 heads × 64'],
    ['tb-n1', 226, 32, 'Add &amp; LayerNorm', ''],
    ['tb-ff', 160, 44, 'Feed-forward MLP', '768 → 3072 → 768'],
    ['tb-n2', 104, 32, 'Add &amp; LayerNorm', '']];
  var TBW = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
  var MC = 26, MGX = 530, MGY = 112;
  var layerY = function (k) { return 344 - 24 * k; };
  /* the token's vector after each block — deterministic, drifts a little per layer */
  var VEC = function (k, j) { return Math.sin(1.3 * j + 0.9 + 0.32 * k * (1 + (j % 3))) * (0.55 + 0.035 * k); };
  var vecHtml = function (k) { return range(8).map(function (j) { return '<i style="' + heat(VEC(k, j)) + '"></i>'; }).join(''); };
  var tbM = ids('tb-mc', 6).concat(ids('tb-mr', 6));

  S.push({
    id: 'transformer-block', title: 'Transformer Block', pillar: 'Architecture', file: 'block.py',
    tag: 'Attention + a feed-forward MLP, each wrapped in a <b>residual add &amp; norm</b> — stacked many times to make a GPT.',
    code: [
      'import torch',
      'import torch.nn as nn',
      '',
      'class Block(nn.Module):',
      '    def __init__(self, d=768, h=12):',
      '        super().__init__()',
      '        self.attn = nn.MultiheadAttention(',
      '            d, h, batch_first=True)',
      '        self.ln1 = nn.LayerNorm(d)',
      '        self.ff = nn.Sequential(',
      '            nn.Linear(d, 4 * d),  # 768→3072',
      '            nn.GELU(),',
      '            nn.Linear(4 * d, d))  # →768',
      '        self.ln2 = nn.LayerNorm(d)',
      '',
      '    def forward(self, x, mask):',
      '        a, _ = self.attn(x, x, x,',
      '                         attn_mask=mask)',
      '        x = self.ln1(x + a)   # add & norm',
      '        x = self.ln2(x + self.ff(x))',
      '        return x',
      '',
      'T = x.shape[1]                  # tokens',
      'mask = torch.ones(T, T).triu(1).bool()',
      'blocks = nn.ModuleList(',
      '    [Block() for _ in range(12)])',
      'for blk in blocks:              # ×12',
      '    x = blk(x, mask)'
    ].join('\n'),
    html: svg(
      LL.wire('tb-e0', 'M ' + BCX + ' 350 L ' + BCX + ' 322', {}) +
      LL.wire('tb-e1', 'M ' + BCX + ' 276 L ' + BCX + ' 260', {}) +
      LL.wire('tb-e2', 'M ' + BCX + ' 226 L ' + BCX + ' 206', {}) +
      LL.wire('tb-e3', 'M ' + BCX + ' 160 L ' + BCX + ' 138', {}) +
      LL.wire('tb-e4', 'M ' + BCX + ' 104 L ' + BCX + ' 68', {}) +
      LL.wire('tb-r1', 'M ' + BCX + ' 338 L 312 338 L 312 242 L ' + (BX + BWD + 2) + ' 242', { cls: 'lla-res' }) +
      LL.wire('tb-r2', 'M ' + BCX + ' 216 L 312 216 L 312 120 L ' + (BX + BWD + 2) + ' 120', { cls: 'lla-res' }) +
      '<polygon id="tb-p1" class="lla-poly lla-off" points="560,300 640,300 760,236 440,236"/>' +
      '<polygon id="tb-p2" class="lla-poly lla-off" points="440,198 760,198 640,138 560,138"/>') +
      I('tb-reg', 40, 72, '<span class="region-l">decoder block</span>', { w: 290, h: 262, cls: 'region hidden' }) +
      BOX.map(function (b) {
        return I(b[0], BX, b[1], '<b>' + b[3] + '</b>' + (b[4] ? '<small>' + b[4] + '</small>' : ''), { w: BWD, h: b[2], cls: 'lla-box gray hidden' });
      }).join('') +
      I('tb-res1', 318, 280, 'residual', { cls: 'lla-tick lla-left hidden' }) +
      I('tb-res2', 318, 160, 'residual', { cls: 'lla-tick lla-left hidden' }) +
      I('tb-in', BCX - 60, 350, 'x: (T, 768)', { w: 120, h: 26, cls: 'lla-wd blue hidden' }) +
      I('tb-out', BCX - 60, 40, 'out: (T, 768)', { w: 120, h: 26, cls: 'lla-wd green hidden' }) +
      /* causal mask */
      I('tb-mh', 440, 64, 'causal mask: row = query, col = key', { cls: 'label hidden' }) +
      TBW.map(function (w, c) { return I('tb-mc' + c, MGX + MC * c, MGY - 18, w, { w: MC, cls: 'lla-tick hidden' }); }).join('') +
      TBW.map(function (w, r) { return I('tb-mr' + r, MGX - 40, MGY + MC * r + 6, w, { w: 34, cls: 'lla-tick lla-right hidden' }); }).join('') +
      I('tb-mask', MGX, MGY, range(36).map(function (k) {
        return (k % 6) > Math.floor(k / 6) ? '<i class="lla-x">−∞</i>' : '<i class="lla-ok"></i>';
      }).join(''), { w: MC * 6, h: MC * 6, cls: 'lla-mask blue hidden' }) +
      I('tb-mf', 440, 280, 'future tokens → −∞ → weight 0 after softmax', { cls: 'label hidden' }) +
      /* feed-forward */
      I('tb-fh', 440, 64, 'feed-forward: each token on its own', { cls: 'label hidden' }) +
      I('tb-f0', 560, 300, '768', { w: 80, h: 26, cls: 'lla-bar blue hidden' }) +
      I('tb-f1', 440, 200, '3072 · GELU', { w: 320, h: 34, cls: 'lla-bar amber hidden' }) +
      I('tb-f2', 560, 112, '768', { w: 80, h: 26, cls: 'lla-bar green hidden' }) +
      I('tb-fl1', 440, 258, 'Linear: expand ×4', { w: 320, cls: 'lla-tick hidden' }) +
      I('tb-fl2', 440, 160, 'Linear: project back', { w: 320, cls: 'lla-tick hidden' }) +
      /* stack of 12 */
      I('tb-sh', 440, 60, '12 blocks · one token’s vector', { cls: 'label hidden' }) +
      range(12).map(function (k) {
        return I('tb-L' + k, 450, layerY(k), 'block ' + (k + 1), { w: 160, h: 20, cls: 'lla-layer hidden' });
      }).join('') +
      I('tb-vec', 640, layerY(-1) + 4, vecHtml(-1), { w: 110, h: 20, cls: 'lla-vec lla-rise purple hidden' }) +
      moral(398, 'Attention mixes tokens · MLP refines each · residuals keep it stable'),
    steps: [
      { line: 15, say: 'A block takes one <b>768-d</b> vector per token: shape <b>(T, 768)</b>.', run: function (a) {
        a.show('tb-reg tb-in'); a.show(BOX.map(function (b) { return b[0]; }));
        a.draw('tb-e0 tb-e1 tb-e2 tb-e3 tb-e4');
      }, wait: 2300 },
      { line: [16, 17, 23], say: 'Masked self-attention mixes in other tokens — but each may only look at itself and <b>earlier</b> ones.', run: function (a) {
        tone(a, 'tb-att', 'purple'); a.add('tb-att', 'glow');
        a.send('tb-in', 'tb-att', 'x');
        a.show('tb-mh tb-mask tb-mf'); a.show(tbM);
      }, wait: 3000 },
      { line: 18, say: '<b>Add &amp; norm</b>: the input skips around attention, is added back, then layer-normalized.', run: function (a) {
        a.rm('tb-att', 'glow'); tone(a, 'tb-n1', 'blue'); a.add('tb-n1', 'glow');
        a.draw('tb-r1'); a.show('tb-res1');
        a.send('tb-att', 'tb-n1', 'a'); a.send([BCX, 338], [312, 242], 'x', 'lla-pk');
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: 'The MLP works on each token alone: expand 768 → <b>3072</b>, GELU, project back to 768.', run: function (a) {
        a.rm('tb-n1', 'glow'); tone(a, 'tb-ff', 'amber'); a.add('tb-ff', 'glow');
        a.hide('tb-mh tb-mask tb-mf'); a.hide(tbM);
        a.send('tb-n1', 'tb-ff', 'x');
        a.show('tb-fh tb-f0'); a.rm('tb-p1', 'lla-off');
        a.later(400, function () { a.show('tb-f1 tb-fl1'); a.rm('tb-p2', 'lla-off'); });
        a.later(800, function () { a.show('tb-f2 tb-fl2'); });
      }, wait: 3000 },
      { line: 19, say: 'Another residual <b>add &amp; norm</b> — and out comes the same shape that went in.', run: function (a) {
        a.rm('tb-ff', 'glow'); tone(a, 'tb-n2', 'blue'); a.add('tb-n2', 'glow');
        a.draw('tb-r2'); a.show('tb-res2');
        a.send('tb-ff', 'tb-n2', 'f'); a.send([BCX, 216], [312, 120], 'x', 'lla-pk');
        a.later(700, function () { a.show('tb-out'); a.add('tb-out', 'glow'); });
      }, wait: 2700 },
      { line: [24, 25], say: 'Same shape in and out, so blocks <b>stack</b>: GPT-2 small uses 12 of them.', run: function (a) {
        a.rm('tb-n2 tb-out', 'glow');
        a.hide('tb-fh tb-f0 tb-f1 tb-f2 tb-fl1 tb-fl2'); a.add('tb-p1 tb-p2', 'lla-off');
        a.show('tb-sh tb-vec');
        range(12).forEach(function (k) { a.later(k * 70, function () { a.show('tb-L' + k); }); });
      }, wait: 2400 },
      { line: [26, 27], say: 'One token’s vector rises through all 12 blocks and is refined a little at each layer.', run: function (a) {
        range(12).forEach(function (k) {
          a.later(150 + k * 230, function () {
            a.move('tb-vec', 640, layerY(k)); a.text('tb-vec', vecHtml(k));
            a.add('tb-L' + k, 'lla-lit');
          });
        });
      }, wait: 3600 },
      { say: 'After the last block, the vector is ready to predict the next token.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LLM_SCENES = (window.LLM_SCENES || []).concat(S);
})();
