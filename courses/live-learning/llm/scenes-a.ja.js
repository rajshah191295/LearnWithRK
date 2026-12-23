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
    { a: 0, b: 2, t: 'amber', l: 'まれな語 → 3 トークン' }, { a: 3, b: 3, t: 'green' },
    { a: 4, b: 5, t: 'amber', l: '2 トークン' }, { a: 6, b: 6, t: 'green', l: 'よく使う語 → 1 トークン' },
    { a: 7, b: 7, t: 'green' }];
  var wordText = function (w) { return TK.slice(w.a, w.b + 1).map(function (t) { return t[0]; }).join(''); };
  var tkToks = ids('tk-t', 8), tkIds = ids('tk-i', 8), tkWords = ids('tk-w', 5);
  var MERGES = ['␣ l e a r n', '␣ <b>le</b> a r n', '␣ <b>lea</b> r n', '␣ <b>lear</b> n', '␣ <b>learn</b>', '<b>␣learn</b>'];
  var merged = function (a) {
    TK.forEach(function (t, k) { a.add('tk-t' + k, 'lla-merged'); a.move('tk-t' + k, tkMX[k], TY); a.css('tk-t' + k, 'width', tkMW[k] + 'px'); });
  };

  S.push({
    id: 'tokenization', title: 'トークン化', pillar: '入力', file: 'tokenizer.py',
    tag: 'モデルが読むのは文字や単語ではなく<b>トークン</b>です。学習済みの BPE 語彙がテキストをサブワードに分割し、整数 ID を割り当てます。',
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
      I('tk-m', 490, 236, '<div class="hd">␣learn の BPE マージ</div>' +
        MERGES.map(function (m, k) { return '<div class="lla-mline hidden" id="tk-m' + k + '">' + m + '</div>'; }).join(''),
        { w: 270, cls: 'card blue hidden' }) +
      I('tk-v', 40, 236, '<div class="hd">語彙 · トークン → ID（例）</div><div class="lla-vocab">' +
        TK.map(function (t, k) { return '<div id="tk-r' + k + '"><span>"' + vis(t[0]) + '"</span><b>' + t[1] + '</b></div>'; }).join('') +
        '</div>', { w: 420, cls: 'card purple hidden' }) +
      I('tk-a', 490, 236, '<div class="hd">ids（8 トークン）</div><div class="lla-mono">[' +
        TK.slice(0, 4).map(function (t) { return '<b>' + t[1] + '</b>'; }).join(', ') + ',<br>&nbsp;' +
        TK.slice(4).map(function (t) { return '<b>' + t[1] + '</b>'; }).join(', ') + ']</div>' +
        '<div class="lla-note">モデルが目にするのはこれだけ</div>', { w: 270, cls: 'card purple hidden' }) +
      moral(398, 'テキスト → サブワードトークン → 整数 ID'),
    steps: [
      { line: 15, say: 'モデルは生のテキストを読めません。まず<b>トークナイザー</b>が数値に変換する必要があります。', run: function (a) {
        a.show('tk-s');
      }, wait: 2000 },
      { line: 16, say: '正規表現で単語と句読点を事前に分割します。先頭のスペース（<b>␣</b>）は後ろの単語にくっつきます。', run: function (a) {
        tkWords.forEach(function (w, k) { a.later(k * 140, function () { a.spawn(w, 'tk-s'); }); });
      }, wait: 2300 },
      { line: 4, say: 'BPE はまず各単語を<b>1 文字ずつ</b>の並びにします。', run: function (a) {
        a.hide(tkWords); a.show(tkToks);
      }, wait: 2000 },
      { line: [7, 8, 12], say: '学習時に得た順位の高い隣接ペアから順にマージを続けます：␣ l e a r n → <b>␣learn</b>。', run: function (a) {
        a.show('tk-m');
        range(6).forEach(function (k) { a.later(k * 330, function () { a.show('tk-m' + k); a.add('tk-m' + k, 'lla-on'); if (k) a.rm('tk-m' + (k - 1), 'lla-on'); }); });
        a.later(1900, function () { merged(a); });
      }, wait: 3400 },
      { line: [9, 10], say: 'よく使う単語は最終的に<b>1 トークン</b>になります。まれな単語はマージが尽きて分割されたまま残ります：<b>Un·believ·ably</b>。', run: function (a) {
        range(6).forEach(function (k) { a.show('tk-m' + k); a.rm('tk-m' + k, 'lla-on'); });
        a.add('tk-m5', 'lla-on'); merged(a);
        TW.forEach(function (w, k) {
          range(w.b - w.a + 1).forEach(function (j) { tone(a, 'tk-t' + (w.a + j), w.t); });
          if (w.a !== w.b || w.l) a.show('tk-b' + k); if (w.l) a.show('tk-bl' + k);
        });
      }, wait: 3000 },
      { line: 20, say: '各トークンを<b>語彙</b>で引いて、整数 ID を得ます。', run: function (a) {
        a.hide('tk-m'); a.show('tk-v');
        TK.forEach(function (t, k) {
          a.later(250 + k * 180, function () { a.add('tk-r' + k, 'lla-hit'); a.spawn('tk-i' + k, 'tk-r' + k); });
        });
      }, wait: 3000 },
      { line: [21, 22], say: 'モデルが目にするのは、この<b>8 個の整数</b>のリストだけです。', run: function (a) {
        a.show('tk-a');
        TK.forEach(function (t, k) { a.send('tk-i' + k, 'tk-a', String(t[1]), 'lla-pk'); });
        a.add(tkIds, 'glow');
      }, wait: 2600 },
      { say: 'まれな単語ほど多くのトークンを消費します。料金を決めるのが単語数ではなくトークン数なのはこのためです。', run: function (a) {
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
    id: 'positional-encoding', title: '位置エンコーディング', pillar: '入力', file: 'positional.py',
    tag: 'アテンションには順序の感覚がないため、各位置に固有の<b>サイン/コサインの指紋</b>を作り、埋め込みに加算します。',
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
      }).join('') + '<div class="lla-muted">d3…d7：さらにゆっくりした波</div>', { w: 290, cls: 'lla-legend hidden' }) +
      I('pe-card', 480, 186, '<div class="hd">x = emb + pe  · “sat”, p=2</div><div class="lla-sum">' +
        '<span class="lla-sh"></span><span class="lla-sh">emb</span><span class="lla-sh lla-c1">+ pe</span><span class="lla-sh lla-c2">= x</span>' +
        range(PD).map(function (j) {
          return '<span class="lla-sd">d' + j + '</span><span>' + num(EMB[j]) + '</span><span class="lla-c1" style="' + heat(PE2[j]) + '">' + num(PE2[j]) +
            '</span><span class="lla-c2"><b>' + num(XS[j]) + '</b></span>';
        }).join('') + '</div>', { w: 290, cls: 'card purple lla-pecard hidden' }) +
      moral(398, '位置 = サイン波の指紋。すべての埋め込みに加算'),
    steps: [
      { line: 13, say: '6 つのトークン埋め込みが届きます。各単語が<b>何か</b>は分かりますが、<b>どこにあるか</b>は分かりません。', run: function (a) {
        PWD.forEach(function (w, p) { a.later(p * 110, function () { a.show('pe-t' + p); }); });
      }, wait: 2100 },
      { line: 13, say: 'アテンションはこれらを集合として扱います。<b>cat</b> と <b>mat</b> を入れ替えても違いが分かりません。', run: function (a) {
        tone(a, 'pe-t1 pe-t5', 'red');
        a.move('pe-t1', px(5) - 26, 44); a.move('pe-t5', px(1) - 26, 44);
        a.later(1300, function () { a.move('pe-t1', px(1) - 26, 44); a.move('pe-t5', px(5) - 26, 44); tone(a, 'pe-t1 pe-t5', 'gray'); });
      }, wait: 2900 },
      { line: [4, 5], say: '各次元ペアには、それぞれ固有の周波数の波を割り当てます：1、1/10、1/100、1/1000。', run: function (a) {
        a.draw('pe-w0 pe-w1 pe-w2'); a.show('pe-leg');
      }, wait: 2400 },
      { line: [7, 8], say: 'すべての波を位置 <b>p</b> で読み取ります。偶数次元にはサイン、奇数次元にはコサインを入れます。', run: function (a) {
        a.rm(peGuides, 'lla-off'); a.show(pePos);
        range(6).forEach(function (p) { a.later(p * 140, function () { WAVES.forEach(function (w, wi) { a.show('pe-d' + wi + '-' + p); }); }); });
      }, wait: 2600 },
      { line: 14, say: 'こうして各位置は 8 つの値からなる<b>固有のパターン</b>を持ちます（青 = +、赤 = −）。', run: function (a) {
        a.show(ids('pe-dl', PD));
        range(6).forEach(function (p) { a.later(p * 140, function () { a.show('pe-col' + p); }); });
      }, wait: 2600 },
      { line: 13, say: '位置 2 の <b>sat</b> を例にとります。これがその埋め込みです…', run: function (a) {
        tone(a, 'pe-t2 pe-col2', 'purple'); a.add('pe-t2 pe-col2', 'glow');
        a.add(peCols.filter(function (c) { return c !== 'pe-col2'; }), 'dim');
        a.show('pe-card');
      }, wait: 2300 },
      { line: 15, say: '…そこに位置ベクトルを単に<b>加算</b>します。これで x は「何か」<b>と</b>「どこか」の両方を表します。', run: function (a) {
        a.add('pe-card', 'lla-s1');
        a.later(700, function () { a.add('pe-card', 'lla-s2'); });
      }, wait: 2900 },
      { say: '近い位置どうしは似たパターンになるため、モデルは距離についても推論できます。', run: function (a) {
        a.rm('pe-t2 pe-col2', 'glow'); a.rm(peCols, 'dim'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Multi-Head Attention ======================= */
  var MW7 = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired'];
  var LX = function (k) { return 140 + 66 * k; };
  var LY = [132, 228, 324];
  var HT = ['blue', 'amber', 'green'];
  var HDESC = ['it → 名詞', 'prev token', 'すべて → 動詞'];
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
    id: 'multi-head-attention', title: 'マルチヘッドアテンション', pillar: 'アーキテクチャ', file: 'multihead.py',
    tag: '複数のアテンション<b>ヘッド</b>がそれぞれ独自の射影を持って並列に動くため、ヘッドごとに異なる関係を学習できます。',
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
          I('mh-vl' + h, 584, LY[h] - 17, '「it」 · 4 次元', { w: 72, cls: 'lla-tick hidden' }) +
          I('mh-v' + h, 588, LY[h] + 3, vcells(HV[h], HT[h]), { w: 64, h: 18, cls: 'lla-vec ' + HT[h] + ' hidden' });
      }).join('') +
      I('mh-catl', 664, 126, 'concat', { w: 50, cls: 'lla-tick hidden' }) +
      I('mh-cat', 680, 150, range(3).map(function (h) {
        return vcells(HV[h], HT[h]);
      }).join(''), { w: 20, cls: 'lla-vcol lla-empty hidden' }) +
      I('mh-wol', 698, 219, 'W_O', { w: 44, cls: 'lla-tick hidden' }) +
      I('mh-outl', 732, 126, 'out', { w: 40, cls: 'lla-tick hidden' }) +
      I('mh-out', 742, 150, vcells(OV, 'purple'), { w: 20, cls: 'lla-vcol purple hidden' }) +
      I('mh-sh', 18, 362, 'X (7×12) → 3 ヘッド × (7×4) → 連結 (7×12) → W_O → (7×12)', { cls: 'label lla-monol hidden' }) +
      moral(398, 'ヘッドが多い = 多種類の関係を並列に学習'),
    steps: [
      { line: 11, say: '1 つの文が、サイズ <b>d_model = 12</b> の 7 つのトークンベクトルとして入力されます。', run: function (a) {
        a.show('mh-x');
        range(7).forEach(function (k) { a.later(k * 100, function () { a.show('mh-x' + k); }); });
      }, wait: 2100 },
      { line: [13, 14, 15, 16], say: '<b>3 つのヘッド</b>はそれぞれ独自の Wq、Wk、Wv を持ち、12 → <b>d_k = 4</b> に射影します。', run: function (a) {
        range(3).forEach(function (h) {
          a.later(h * 260, function () {
            a.show('mh-l' + h);
            range(7).forEach(function (k) { a.spawn('mh-c' + h + '-' + k, 'mh-x' + k); });
          });
        });
        a.show('mh-sh');
      }, wait: 2600 },
      { line: 17, say: 'すべてのヘッドが<b>並列に</b>アテンションを計算し、それぞれ異なるパターンを学習します。', run: function (a) {
        a.draw(mhArcs[0].concat(mhArcs[1], mhArcs[2]));
      }, wait: 2500 },
      { line: [6, 7, 8], say: 'ヘッド 1 は代名詞 <b>it</b> を、それが指す名詞 <b>cat</b> に結び付けます。', run: function (a) {
        a.add(lane(1).concat(lane(2)), 'dim'); a.add(mhArcs[1].concat(mhArcs[2]), 'lla-faint');
        a.text('mh-ld0', HDESC[0]);
        tone(a, 'mh-c0-4 mh-c0-1', 'blue'); a.add('mh-c0-1', 'glow');
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'ヘッド 2 は<b>直前のトークン</b>に注目します。語順の把握に役立ちます。', run: function (a) {
        a.rm(lane(1), 'dim'); a.rm(mhArcs[1], 'lla-faint'); a.add(lane(0), 'dim'); a.add(mhArcs[0], 'lla-faint');
        a.rm('mh-c0-1', 'glow'); a.text('mh-ld0', HDESC[0]); a.text('mh-ld1', HDESC[1]);
        tone(a, ids('mh-c1-', 7), 'amber');
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'ヘッド 3 はすべての単語を動詞 <b>sat</b> に向けます。', run: function (a) {
        a.rm(lane(2), 'dim'); a.rm(mhArcs[2], 'lla-faint'); a.add(lane(0).concat(lane(1)), 'dim'); a.add(mhArcs[0].concat(mhArcs[1]), 'lla-faint');
        a.rm('mh-c0-1', 'glow'); a.text('mh-ld0', HDESC[0]); a.text('mh-ld1', HDESC[1]); a.text('mh-ld2', HDESC[2]);
        tone(a, ids('mh-c1-', 7), 'amber');
        tone(a, 'mh-c2-2', 'green'); a.add('mh-c2-2', 'glow');
      }, wait: 2600 },
      { line: 19, say: '各ヘッドはトークンごとに 4 次元ベクトルを返し、3 つを<b>連結</b>して 12 次元に戻します。', run: function (a) {
        a.rm(lane(0).concat(lane(1), lane(2)), 'dim'); a.rm(mhArcs[0].concat(mhArcs[1], mhArcs[2]), 'lla-faint');
        a.rm('mh-c2-2', 'glow');
        range(3).forEach(function (h) { tone(a, 'mh-c' + h + '-4', HT[h]); a.show('mh-v' + h + ' mh-vl' + h); });
        a.show('mh-cat mh-catl');
        a.later(500, function () {
          range(3).forEach(function (h) { a.send('mh-v' + h, [690, 181 + 61 * h], '', 'lla-dot ' + HT[h]); });
        });
        a.later(1200, function () { a.rm('mh-cat', 'lla-empty'); });
      }, wait: 3000 },
      { line: 20, say: '最後の射影 <b>W_O</b>（12×12）がヘッドを混ぜ合わせ、トークンごとに 1 つの出力ベクトルにします。', run: function (a) {
        a.rm('mh-cat', 'lla-empty');
        a.show('mh-wol mh-outl'); a.draw('mh-wo');
        a.later(600, function () { a.show('mh-out'); a.add('mh-out', 'glow'); });
      }, wait: 2700 },
      { say: '実際のモデルも同じことを大規模に行います。GPT-2 small は 12 ヘッド × 64 = 768 です。', run: function (a) {
        a.rm('mh-out', 'glow'); a.hide('mh-sh'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Transformer Block ======================= */
  var BX = 70, BWD = 200, BCX = BX + BWD / 2;
  var BOX = [ /* id, y, h, title, sub */
    ['tb-att', 276, 44, 'マスク付き自己アテンション', '12 ヘッド × 64'],
    ['tb-n1', 226, 32, 'Add &amp; LayerNorm', ''],
    ['tb-ff', 160, 44, 'フィードフォワード MLP', '768 → 3072 → 768'],
    ['tb-n2', 104, 32, 'Add &amp; LayerNorm', '']];
  var TBW = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
  var MC = 26, MGX = 530, MGY = 112;
  var layerY = function (k) { return 344 - 24 * k; };
  /* the token's vector after each block — deterministic, drifts a little per layer */
  var VEC = function (k, j) { return Math.sin(1.3 * j + 0.9 + 0.32 * k * (1 + (j % 3))) * (0.55 + 0.035 * k); };
  var vecHtml = function (k) { return range(8).map(function (j) { return '<i style="' + heat(VEC(k, j)) + '"></i>'; }).join(''); };
  var tbM = ids('tb-mc', 6).concat(ids('tb-mr', 6));

  S.push({
    id: 'transformer-block', title: 'Transformer ブロック', pillar: 'アーキテクチャ', file: 'block.py',
    tag: 'アテンションとフィードフォワード MLP を、それぞれ<b>残差の加算と正規化（add &amp; norm）</b>で包んだもの。これを何層も積み重ねて GPT を作ります。',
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
      I('tb-mh', 440, 64, '因果マスク：行 = クエリ、列 = キー', { cls: 'label hidden' }) +
      TBW.map(function (w, c) { return I('tb-mc' + c, MGX + MC * c, MGY - 18, w, { w: MC, cls: 'lla-tick hidden' }); }).join('') +
      TBW.map(function (w, r) { return I('tb-mr' + r, MGX - 40, MGY + MC * r + 6, w, { w: 34, cls: 'lla-tick lla-right hidden' }); }).join('') +
      I('tb-mask', MGX, MGY, range(36).map(function (k) {
        return (k % 6) > Math.floor(k / 6) ? '<i class="lla-x">−∞</i>' : '<i class="lla-ok"></i>';
      }).join(''), { w: MC * 6, h: MC * 6, cls: 'lla-mask blue hidden' }) +
      I('tb-mf', 440, 280, '未来のトークン → −∞ → softmax 後の重みは 0', { cls: 'label hidden' }) +
      /* feed-forward */
      I('tb-fh', 440, 64, 'フィードフォワード：各トークンを個別に処理', { cls: 'label hidden' }) +
      I('tb-f0', 560, 300, '768', { w: 80, h: 26, cls: 'lla-bar blue hidden' }) +
      I('tb-f1', 440, 200, '3072 · GELU', { w: 320, h: 34, cls: 'lla-bar amber hidden' }) +
      I('tb-f2', 560, 112, '768', { w: 80, h: 26, cls: 'lla-bar green hidden' }) +
      I('tb-fl1', 440, 258, '線形層：×4 に拡大', { w: 320, cls: 'lla-tick hidden' }) +
      I('tb-fl2', 440, 160, '線形層：元の次元へ射影', { w: 320, cls: 'lla-tick hidden' }) +
      /* stack of 12 */
      I('tb-sh', 440, 60, '12 ブロック · 1 トークンのベクトル', { cls: 'label hidden' }) +
      range(12).map(function (k) {
        return I('tb-L' + k, 450, layerY(k), 'block ' + (k + 1), { w: 160, h: 20, cls: 'lla-layer hidden' });
      }).join('') +
      I('tb-vec', 640, layerY(-1) + 4, vecHtml(-1), { w: 110, h: 20, cls: 'lla-vec lla-rise purple hidden' }) +
      moral(398, 'アテンションがトークンを混ぜ、MLP が各トークンを洗練し、残差接続が安定させる'),
    steps: [
      { line: 15, say: 'ブロックはトークンごとに 1 つの <b>768 次元</b>ベクトルを受け取ります。形状は <b>(T, 768)</b> です。', run: function (a) {
        a.show('tb-reg tb-in'); a.show(BOX.map(function (b) { return b[0]; }));
        a.draw('tb-e0 tb-e1 tb-e2 tb-e3 tb-e4');
      }, wait: 2300 },
      { line: [16, 17, 23], say: 'マスク付き自己アテンションが他のトークンの情報を混ぜます。ただし各トークンが見られるのは自分自身と<b>それより前</b>のトークンだけです。', run: function (a) {
        tone(a, 'tb-att', 'purple'); a.add('tb-att', 'glow');
        a.send('tb-in', 'tb-att', 'x');
        a.show('tb-mh tb-mask tb-mf'); a.show(tbM);
      }, wait: 3000 },
      { line: 18, say: '<b>Add &amp; norm</b>：入力はアテンションを迂回して足し戻され、その後レイヤー正規化されます。', run: function (a) {
        a.rm('tb-att', 'glow'); tone(a, 'tb-n1', 'blue'); a.add('tb-n1', 'glow');
        a.draw('tb-r1'); a.show('tb-res1');
        a.send('tb-att', 'tb-n1', 'a'); a.send([BCX, 338], [312, 242], 'x', 'lla-pk');
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: 'MLP は各トークンを個別に処理します：768 → <b>3072</b> に拡大し、GELU を通し、768 に射影し直します。', run: function (a) {
        a.rm('tb-n1', 'glow'); tone(a, 'tb-ff', 'amber'); a.add('tb-ff', 'glow');
        a.hide('tb-mh tb-mask tb-mf'); a.hide(tbM);
        a.send('tb-n1', 'tb-ff', 'x');
        a.show('tb-fh tb-f0'); a.rm('tb-p1', 'lla-off');
        a.later(400, function () { a.show('tb-f1 tb-fl1'); a.rm('tb-p2', 'lla-off'); });
        a.later(800, function () { a.show('tb-f2 tb-fl2'); });
      }, wait: 3000 },
      { line: 19, say: 'もう一度残差の <b>add &amp; norm</b> を行い、入力と同じ形状が出力されます。', run: function (a) {
        a.rm('tb-ff', 'glow'); tone(a, 'tb-n2', 'blue'); a.add('tb-n2', 'glow');
        a.draw('tb-r2'); a.show('tb-res2');
        a.send('tb-ff', 'tb-n2', 'f'); a.send([BCX, 216], [312, 120], 'x', 'lla-pk');
        a.later(700, function () { a.show('tb-out'); a.add('tb-out', 'glow'); });
      }, wait: 2700 },
      { line: [24, 25], say: '入力と出力の形状が同じなので、ブロックを<b>積み重ね</b>られます。GPT-2 small は 12 個使います。', run: function (a) {
        a.rm('tb-n2 tb-out', 'glow');
        a.hide('tb-fh tb-f0 tb-f1 tb-f2 tb-fl1 tb-fl2'); a.add('tb-p1 tb-p2', 'lla-off');
        a.show('tb-sh tb-vec');
        range(12).forEach(function (k) { a.later(k * 70, function () { a.show('tb-L' + k); }); });
      }, wait: 2400 },
      { line: [26, 27], say: '1 つのトークンのベクトルが 12 ブロックすべてを通り、各層で少しずつ洗練されます。', run: function (a) {
        range(12).forEach(function (k) {
          a.later(150 + k * 230, function () {
            a.move('tb-vec', 640, layerY(k)); a.text('tb-vec', vecHtml(k));
            a.add('tb-L' + k, 'lla-lit');
          });
        });
      }, wait: 3600 },
      { say: '最後のブロックを通ると、ベクトルは次のトークンを予測する準備が整います。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LLM_SCENES = (window.LLM_SCENES || []).concat(S);
})();
