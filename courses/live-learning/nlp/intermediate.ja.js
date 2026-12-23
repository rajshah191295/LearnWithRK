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
    ['単語単位', '単語まるごと'],
    ['BPE', 'マージ規則'],
    ['WordPiece', '最長一致'],
    ['Unigram', '最大確率']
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
    level: 'mid', id: 'subword-tokenization', title: 'サブワードトークナイザーの比較', pillar: 'トークン化', file: 'subword.py',
    tag: '珍しい単語を既知のピースに分ける 3 つの方法（<b>BPE</b>、<b>WordPiece</b>、<b>Unigram</b>）と、語彙サイズのコストを学びます。',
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
      I(P + 'sw-w', 172, 16, '<span class="' + P + 'k">珍しい単語 1 つ</span><code>"' + SW_W + '"</code>', { w: 392, h: 40, cls: P + 'word hidden' }) +
      range(4).map(swRow).join('') +
      I(P + 'sw-c', 172, 304, '<div class="hd">Unigram：各分割をスコア付け（対数確率の合計）</div>' + range(3).map(swCandRow).join(''),
        { w: 392, cls: 'card purple hidden' }) +
      I(P + 'sw-v', 20, 304, '<div class="hd">語彙サイズ × 768 = 埋め込みテーブル</div><div class="' + P + 'vg">' +
        SW_V.map(function (x) {
          return '<div><small>' + x.m + ' · ' + x.a + '</small><span>' + x.v.toLocaleString('en-US') + '</span><b>' + swM(x.v) + '</b></div>';
        }).join('') + '</div>', { w: 760, cls: 'card blue hidden' }) +
      moral(P + 'sw-moral', 398, '同じ単語でも分割は違う：決めるのは語彙とルール'),
    steps: [
      { line: 0, say: '珍しい単語 <b>“' + SW_W + '”</b> を、4 通りの方法でトークンにします。', run: function (a) {
        a.show(P + 'sw-w');
        a.show(ids(P + 'sw-l', 4)); a.show(ids(P + 'sw-r', 4));
      }, wait: 2400 },
      { line: [1, 2], say: '<b>単語単位</b>の語彙には「token」はあっても「tokenizers」はないため、単語は <b>[UNK]</b> になり、意味が失われます。', run: function (a) {
        a.text(P + 'sw-r0', chip('[UNK]', 'red'));
        a.text(P + 'sw-n0t', '未知語：意味が失われる'); tone(a, P + 'sw-n0', 'red'); a.show(P + 'sw-n0');
      }, wait: 2800 },
      { line: [4, 5], say: '<b>BPE</b> は文字から始め、学習した順番どおりにマージを再生します：<b>' + SW_BPE.join(' · ') + '</b>.', run: function (a) {
        a.text(P + 'sw-r1', chips(SW_W.split(''), 'gray'));
        a.later(900, function () { a.set(P + 'sw-r1', chips(SW_BPE, 'blue')); });
        a.text(P + 'sw-n1t', SW_MERGES.length + ' 個のマージを順番に適用'); tone(a, P + 'sw-n1', 'blue'); a.show(P + 'sw-n1');
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 12, 13, 14, 15], say: '<b>WordPiece</b> は貪欲法です。先頭から、語彙にある<b>最長</b>のピースを取ります。「tokenizers」「tokenizer」… はなし、<b>「token」</b>はあり。', run: function (a) {
        a.text(P + 'sw-r2', chip('token', 'green') + chip('izers', 'gray'));
        a.text(P + 'sw-n2t', '語彙にある最長の接頭辞：token'); tone(a, P + 'sw-n2', 'green'); a.show(P + 'sw-n2');
      }, wait: 3200 },
      { line: [16, 17, 18], say: '残りの部分でも同じことを繰り返します。単語の途中のピースには <b>##</b> が付きます：<b>' + SW_WPO.join(' · ') + '</b>。どれにも一致しなければ、単語全体が [UNK] になります。', run: function (a) {
        a.set(P + 'sw-r2', chips(SW_WPO, 'green'));
        a.text(P + 'sw-n2t', '## = 単語の続き');
      }, wait: 3000 },
      { line: [20, 21, 22], say: '<b>Unigram</b> は各ピースに対数確率を与え、分割全体をスコア付けします。高い（0 に近い）ほど良い分割です。', run: function (a) {
        a.text(P + 'sw-r3', chip('?', 'gray'));
        a.show(P + 'sw-c');
      }, wait: 3000 },
      { line: [23, 24], say: '合計が最も良いものを採用します：<b>' + SW_CAND[SW_BEST].join(' · ') + ' = ' + num(SW_SC[SW_BEST], 1) + '</b>。少なくて確率の高いピースが勝ちます。', run: function (a) {
        a.add(P + 'sw-c' + SW_BEST, P + 'best');
        a.set(P + 'sw-r3', chips(SW_CAND[SW_BEST], 'purple'));
        a.text(P + 'sw-n3t', '合計対数確率が最大'); tone(a, P + 'sw-n3', 'purple'); a.show(P + 'sw-n3');
      }, wait: 3000 },
      { line: [0, 18], say: '語彙サイズはトレードオフです。語彙を<b>大きく</b>すると系列は短くなりますが、埋め込みテーブルも大きくなります（' +
        SW_V[0].v.toLocaleString('en-US') + ' × 768 = <b>' + swM(SW_V[0].v) + '</b> 個の数値）。', run: function (a) {
        a.hide(P + 'sw-c');
        a.show(P + 'sw-v');
      }, wait: 3400 },
      { say: '[UNK] を出さない、系列を短くする、テーブルを収まるサイズにする。サブワードトークナイザーはこの 3 つのバランスを取ります。', run: function (a) {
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
      '<div class="' + P + 'kv"><i>事前確率</i><b>' + NB_PRI[c] + '/' + NB_TR.length + '</b></div>' +
      '<div class="' + P + 'kv"><i>単語数 n</i><b>' + NB_N[c] + '</b></div>' +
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
    level: 'mid', id: 'text-classification', title: 'ナイーブベイズによるテキスト分類', pillar: '分類', file: 'naive_bayes.py',
    tag: '<b>クラスごとに単語を数え</b>、カウントを平滑化し、対数確率が最も高いクラスを選んで、サポートチケットを振り分けます。',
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
      I(P + 'nb-tl', 20, 18, '学習用チケット · <b>' + NB_TR.length + '</b>', { cls: 'label hidden' }) +
      NB_TR.map(function (d, k) {
        return I(P + 'nb-d' + k, 20, 48 + k * 40, '<span>' + d[0] + '</span><b>' + NB_C[d[1]] + '</b>', { w: 300, h: 32, cls: P + 'doc ' + NB_T[d[1]] + ' hidden' });
      }).join('') +
      I(P + 'nb-x', 340, 12, '<span class="' + P + 'k">新しいチケット</span><code>“' + NB_X + '”</code>', { w: 410, h: 36, cls: P + 'word amber hidden' }) +
      range(3).map(nbCard).join('') +
      I(P + 'nb-f', 20, 300, '<div class="hd">ラプラススムージング</div><div class="' + P + 'eq">P(w | c) = (count + 1) / (n + V)</div>' +
        '<div class="' + P + 'eq">V = <b>' + NB_V + '</b> 種類の単語</div>', { w: 300, cls: 'card green hidden' }) +
      I(P + 'nb-r', 340, 300, '<div class="hd">argmax → ' + NB_C[NB_BEST] + ' (' + pct(NB_PR[NB_BEST]) + ')</div>' +
        '<div class="' + P + 'eq ' + P + 'p">「charged」と「twice」は billing の単語。「app」だけが bug を示しました。</div>', { w: 436, cls: 'card amber hidden' }) +
      I(P + 'nb-z', 340, 300, '<div class="hd">なぜ +1 で、なぜ対数なのか？</div>' +
        '<div class="' + P + 'eq ' + P + 'p">+1 がないと、「app」（billing では未出現）で P = 0 になり、クラスが消えてしまいます。</div>' +
        '<div class="' + P + 'eq ' + P + 'p">小さな確率を何個も掛けるとアンダーフローしますが、対数を足せばそうなりません。</div>', { w: 436, cls: 'card red hidden' }) +
      moral(P + 'nb-moral', 398, 'ナイーブベイズ：クラスごとに単語を数え、平滑化し、対数を足して、最大のものを選ぶ'),
    steps: [
      { line: [3, 4, 5, 6, 7, 8, 9], say: 'ラベル付きのチケットが 6 件、クラスは <b>billing</b>、<b>bug</b>、<b>login</b> の 3 つです。', run: function (a) {
        a.show(P + 'nb-tl');
        range(NB_TR.length).forEach(function (k) { a.later(k * 120, function () { a.show(P + 'nb-d' + k); }); });
      }, wait: 2400 },
      { line: [10, 11, 12], say: '学習はただの<b>カウント</b>です。クラスごとの単語数（billing は ' + NB_N[0] + '、bug は ' + NB_N[1] + '、login は ' + NB_N[2] + '）と、<b>事前確率</b>のためのクラスごとのチケット数を数えます。', run: function (a) {
        range(3).forEach(function (c) { a.later(c * 150, function () { a.show(P + 'nb-k' + c); }); });
      }, wait: 2800 },
      { line: [13, 19, 20], say: 'P(word | class) = (count + 1) / (n + V)。<b>+1</b>（ラプラススムージング）により、どの単語も確率 0 になりません。V = ' + NB_V + '.', run: function (a) {
        a.show(P + 'nb-f');
      }, wait: 3000 },
      { line: 23, say: '新しいチケットが届きました：<b>“' + NB_X + '”</b>.', run: function (a) {
        a.add(ids(P + 'nb-d', NB_TR.length), 'dim');
        a.show(P + 'nb-x');
      }, wait: 2200 },
      { line: [15, 16, 17, 18, 19, 20, 21], say: '<b>billing</b> のスコア：log(' + NB_PRI[0] + '/' + NB_TR.length + ') + ' + NB_XW.map(function (w) { return 'log(' + nbK(0, w) + '/' + (NB_N[0] + NB_V) + ')'; }).join(' + ') + ' = <b>' + num(NB_LP[0]) + '</b>.', run: function (a) {
        a.add(P + 'nb-k0', 'glow');
        nbWords(a, 0, true);
      }, wait: 3200 },
      { line: [15, 16, 17, 18, 19, 20, 21], say: 'ほかのクラスも同様です：bug = <b>' + num(NB_LP[1]) + '</b>（「app」は効きますが、ほかの単語は効きません）、login = <b>' + num(NB_LP[2]) + '</b>.', run: function (a) {
        a.rm(P + 'nb-k0', 'glow');
        nbWords(a, 1, true); nbWords(a, 2, true);
      }, wait: 3200 },
      { line: 24, say: '最も高いスコアが勝ちます：<b>' + NB_C[NB_BEST] + '</b>。確率に戻すと： ' + pct(NB_PR[0]) + ' · ' + pct(NB_PR[1]) + ' · ' + pct(NB_PR[2]) + '.', run: function (a) {
        range(3).forEach(function (c) {
          a.rm(P + 'nb-k' + c + 'p', P + 'off');
          a.css(P + 'nb-k' + c + 'b', 'width', pct(NB_PR[c]));
          if (c !== NB_BEST) a.add(P + 'nb-k' + c, 'dim');
        });
        a.add(P + 'nb-k' + NB_BEST, 'glow');
        a.hide(P + 'nb-z'); a.show(P + 'nb-r');
      }, wait: 3200 },
      { line: [19, 20], say: 'うまく動くのは 2 つの工夫のおかげです。未出現の単語でクラスが 0 にならないための <b>+1</b> と、小さな積がアンダーフローしないための<b>対数</b>です。', run: function (a) {
        a.hide(P + 'nb-r'); a.show(P + 'nb-z');
      }, wait: 3400 },
      { say: '高速で小さく、強力なベースラインです。大きなモデルを試す前に、まずナイーブベイズを試しましょう。', run: function (a) {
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
    level: 'mid', id: 'sequence-labeling', title: 'Viterbi による系列ラベリング', pillar: '系列ラベリング', file: 'viterbi.py',
    tag: 'トークンごとに最良のタグを選ぶと BIO のルールを破ることがあります。<b>Viterbi</b> は代わりに最良の<b>系列全体</b>を見つけます。',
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
          return I(vtId(t, k), VT_CX[t], VT_RY[k], '<small>放出 ' + num(VT_E[t][k], 1) + '</small><b id="' + vtId(t, k) + 'v">·</b>',
            { w: VT_CW, h: VT_CH, cls: P + 'cell gray hidden' });
        }).join('');
      }).join('') +
      I(P + 'vt-gr', 20, 314, '<div class="hd">貪欲法：トークンごとの最良タグ</div><div class="' + P + 'eq">' + vtTagSeq(VT_G) + '</div>' +
        '<div class="' + P + 'eq ' + P + 'bad">O の直後の I-ORG：有効なスパンではない</div>', { w: 370, cls: 'card red hidden' }) +
      I(P + 'vt-tr', 410, 314, '<div class="hd">遷移スコア（タグ → タグ）</div>' +
        '<div class="' + P + 'eq">O → I-ORG ' + num(VT_T[0][2], 0) + ' · B-ORG → I-ORG +' + num(VT_T[1][2], 1) + '</div>' +
        '<div class="' + P + 'eq">O → O +' + num(VT_T[0][0], 1) + ' · start → I-ORG ' + num(VT_S[2], 0) + '</div>', { w: 370, cls: 'card blue hidden' }) +
      I(P + 'vt-ok', 410, 314, '<div class="hd">Viterbi：最良のパス全体</div><div class="' + P + 'eq">' + vtTagSeq(VT_PATH) + '</div>' +
        '<div class="' + P + 'eq">合計スコア <b>' + num(VT_SCORE, 1) + '</b> · “Nimbus Labs” = ORG</div>', { w: 370, cls: 'card green hidden' }) +
      moral(P + 'vt-moral', 398, '1 トークンずつではなく、系列全体をスコア付けする'),
    steps: [
      { line: [1, 2], say: '4 つのトークンに、それぞれ 3 つのタグ候補があります。これは 3<sup>4</sup> = 81 通りのタグ系列からなる<b>ラティス</b>です。', run: function (a) {
        a.show(ids(P + 'vt-t', VT_N)); a.show(ids(P + 'vt-g', 3));
        range(VT_N).forEach(function (t) { range(3).forEach(function (k) { a.show(vtId(t, k)); }); });
      }, wait: 2600 },
      { line: 3, say: 'モデルは各トークンのすべてのタグを個別にスコア付けします。これが<b>放出（emission）</b>スコアです。', run: function (a) {
        range(VT_N).forEach(function (t) { range(3).forEach(function (k) { a.add(vtId(t, k), P + 'em'); }); });
      }, wait: 2600 },
      { line: 6, say: '貪欲法はトークンごとに最高スコアを取ります：<b>' + vtTagSeq(VT_G) + '</b>。しかし I-ORG は O の後には来られません。スパンに始まりがないからです。', run: function (a) {
        VT_G.forEach(function (k, t) { tone(a, vtId(t, k), 'red'); });
        a.show(P + 'vt-gr');
      }, wait: 3200 },
      { line: [4, 5], say: '<b>遷移（transition）</b>スコアがこれを直します。B-ORG → I-ORG は良く（+1.0）、O → I-ORG はほぼ禁止（−9）です。', run: function (a) {
        VT_G.forEach(function (k, t) { tone(a, vtId(t, k), 'gray'); });
        a.add(P + 'vt-gr', 'dim');
        a.show(P + 'vt-tr');
      }, wait: 3200 },
      { line: [8, 9], say: 'Viterbi の 1 列目：best = 開始 + 放出。“joined” を O とするスコアは <b>' + num(VT_B[0][0], 1) + '</b>.', run: function (a) {
        vtCol(a, 0);
      }, wait: 2800 },
      { line: [11, 12, 13, 14], say: '次の各セルは<b>最良の入り方</b>だけを残します。“Nimbus” の B-ORG = ' + num(VT_B[0][0], 1) + ' + ' + num(VT_T[0][1], 1) + ' + ' +
        num(VT_E[1][1], 1) + ' = <b>' + num(VT_B[1][1], 1) + '</b>、O から来ます。', run: function (a) {
        vtCol(a, 1);
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: 'すべての列で繰り返します。“Labs” の I-ORG = ' + num(VT_B[1][1], 1) + ' + ' + num(VT_T[1][2], 1) + ' + ' + num(VT_E[2][2], 1) + ' = <b>' + num(VT_B[2][2], 1) + '</b>、B-ORG から来ます。', run: function (a) {
        vtCol(a, 2);
        a.later(700, function () { vtCol(a, 3); });
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 20, 21], say: '最良の最終セル（' + num(VT_SCORE, 1) + '）から始めて、バックポインタをたどります：<b>' + vtTagSeq(VT_PATH) + '</b>.', run: function (a) {
        a.add(range(VT_N).map(function (t) { return range(3).map(function (k) { return vtId(t, k); }); }).reduce(function (x, y) { return x.concat(y); }, []), 'dim');
        a.add(range(VT_N - 1).map(function (t) { return vtWires(t + 1); }).reduce(function (x, y) { return x.concat(y); }, []), 'dim');
        VT_PATH.forEach(function (k, t) {
          a.rm(vtId(t, k), 'dim'); tone(a, vtId(t, k), 'green');
          if (t > 0) { a.rm(P + 'vt-w' + t + k, 'dim'); a.add(P + 'vt-w' + t + k, P + 'on'); }
        });
        a.hide(P + 'vt-tr'); a.show(P + 'vt-ok');
      }, wait: 3400 },
      { say: 'HMM や CRF のタガーも、BERT の上に載せる CRF 層も、すべてこの方法でデコードします。', run: function (a) {
        a.show(P + 'vt-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Evaluation metrics: entity F1 and BLEU ======================= */
  var EV_GOLD = [['PER', 'Aiko Tanaka'], ['ORG', 'Vela Corp'], ['LOC', '大阪'], ['DATE', 'May 3']];
  var EV_PRED = [['PER', 'Aiko Tanaka'], ['ORG', 'Vela'], ['LOC', '大阪'], ['DATE', 'May 3'], ['PER', 'Sales']];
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
    level: 'mid', id: 'nlp-metrics', title: 'NLP の評価：F1 と BLEU', pillar: '評価順序', file: 'metrics.py',
    tag: 'タガーは<b>エンティティ単位の適合率、再現率、F1</b> で、翻訳は <b>BLEU</b>（クリップした n-gram 一致と長さペナルティ）でスコア付けします。',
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
      I(P + 'ev-gl', 20, 10, '<b>正解</b>エンティティ · ' + EV_GOLD.length, { cls: 'label hidden' }) +
      I(P + 'ev-pl', 260, 10, '<b>予測</b> · ' + EV_PRED.length, { cls: 'label hidden' }) +
      EV_GOLD.map(function (s, k) { return evSpan(P + 'ev-g' + k, s, 20, 34 + k * 32); }).join('') +
      EV_PRED.map(function (s, k) { return evSpan(P + 'ev-p' + k, s, 260, 34 + k * 32); }).join('') +
      I(P + 'ev-s', 500, 34, '<div class="hd">エンティティ単位のスコア</div>' +
        '<div class="' + P + 'eq">TP <b>' + EV_TP + '</b> · FP <b>' + EV_FP + '</b> · FN <b>' + EV_FN + '</b></div>' +
        '<div class="' + P + 'eq">適合率 ' + EV_TP + '/' + EV_PRED.length + ' = <b>' + num(EV_P) + '</b></div>' +
        '<div class="' + P + 'eq">再現率 ' + EV_TP + '/' + EV_GOLD.length + ' = <b>' + num(EV_R) + '</b></div>' +
        '<div class="' + P + 'eq">F1 = 2PR / (P + R) = <b>' + num(EV_F) + '</b></div>', { w: 280, cls: 'card green hidden' }) +
      I(P + 'ev-bl', 20, 202, '<b>BLEU</b> · 翻訳', { cls: 'label hidden' }) +
      I(P + 'ev-rl', 20, 230, '参照訳', { w: 100, h: 30, cls: P + 'rl hidden' }) +
      I(P + 'ev-ol', 20, 270, '出力', { w: 100, h: 30, cls: P + 'rl hidden' }) +
      evRow(P + 'ev-f', EV_REF, 230) + evRow(P + 'ev-o', EV_OUT, 270) +
      I(P + 'ev-n', 20, 312, '<div class="hd">クリップ済み n-gram 適合率</div>' +
        '<div class="' + P + 'eq" id="' + P + 'ev-n1">ユニグラム <b>' + EV_P1[0] + '/' + EV_P1[1] + '</b></div>' +
        '<div class="' + P + 'eq ' + P + 'off" id="' + P + 'ev-n2">バイグラム <b>' + EV_P2[0] + '/' + EV_P2[1] + '</b>（“cat on” は参照訳にない）</div>',
        { w: 380, cls: 'card blue hidden' }) +
      I(P + 'ev-j', 416, 312, '<div class="hd">なぜクリップするのか？</div>' +
        '<div class="' + P + 'eq">“' + EV_JUNK.join(' ') + '”：そのまま ' + EV_JUNK.length + '/' + EV_JUNK.length + '、クリップ後 <b>' + EV_JC[0] + '/' + EV_JC[1] + '</b></div>' +
        '<div class="' + P + 'eq ' + P + 'p">“the” は最大 2 回まで：参照訳に 2 回あるからです。</div>', { w: 364, cls: 'card amber hidden' }) +
      I(P + 'ev-b', 416, 312, '<div class="hd">BLEU-2</div>' +
        '<div class="' + P + 'eq">BP = exp(1 − ' + EV_REF.length + '/' + EV_OUT.length + ') = <b>' + num(EV_BP) + '</b>（出力が短すぎる）</div>' +
        '<div class="' + P + 'eq">' + num(EV_BP) + ' × √(' + num(EV_P1[0] / EV_P1[1]) + ' × ' + num(EV_P2[0] / EV_P2[1]) + ') = <b>' + num(EV_BLEU) + '</b></div>',
        { w: 364, cls: 'card purple hidden' }) +
      moral(P + 'ev-moral', 398, 'タスクに合った指標を選び、その指標が見落とすものを知る'),
    steps: [
      { line: [2, 3, 4, 5], say: 'タガーが文中のエンティティを見つけました。<b>予測</b>したスパンを<b>正解</b>（gold）のスパンと比べます。', run: function (a) {
        a.show([P + 'ev-gl', P + 'ev-pl']);
        a.show(ids(P + 'ev-g', EV_GOLD.length)); a.show(ids(P + 'ev-p', EV_PRED.length));
      }, wait: 2800 },
      { line: 6, say: 'スパンが数えられるのは、<b>テキストと種類</b>の両方が完全に一致したときだけです：真陽性 ' + EV_TP + ' 件。', run: function (a) {
        EV_PHIT.forEach(function (h, k) { if (h) tone(a, P + 'ev-p' + k, 'green'); });
        EV_GHIT.forEach(function (h, k) { if (h) tone(a, P + 'ev-g' + k, 'green'); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: '“Vela” は<b>境界</b>の誤りで、“Sales” はエンティティではありません：偽陽性 ' + EV_FP + ' 件。正解の “Vela Corp” は見落とされました：偽陰性 ' + EV_FN + ' 件。', run: function (a) {
        EV_PHIT.forEach(function (h, k) { if (!h) tone(a, P + 'ev-p' + k, 'red'); });
        EV_GHIT.forEach(function (h, k) { if (!h) tone(a, P + 'ev-g' + k, 'amber'); });
      }, wait: 3400 },
      { line: [7, 8], say: '適合率 = TP / 予測数 = <b>' + num(EV_P) + '</b>。再現率 = TP / 正解数 = <b>' + num(EV_R) + '</b>。両者の調和平均である F1 = <b>' + num(EV_F) + '</b>.', run: function (a) {
        a.show(P + 'ev-s');
      }, wait: 3400 },
      { line: [22, 23], say: '翻訳には正解がたくさんあるので、<b>BLEU</b> は参照訳と共通する n-gram を数えます。', run: function (a) {
        a.add(ids(P + 'ev-g', EV_GOLD.length).concat(ids(P + 'ev-p', EV_PRED.length)).concat([P + 'ev-s']), 'dim');
        a.show([P + 'ev-bl', P + 'ev-rl', P + 'ev-ol']); a.show(evRef); a.show(evOut);
      }, wait: 3000 },
      { line: [10, 11, 14, 15, 16, 17], say: 'ユニグラム：<b>' + EV_P1[0] + ' / ' + EV_P1[1] + '</b>。出力の単語はすべて参照訳にあります。カウントは<b>クリップ</b>されるので、“the” を繰り返してもズルはできません。', run: function (a) {
        tone(a, evOut, 'green');
        a.show(P + 'ev-n'); a.show(P + 'ev-j');
      }, wait: 3400 },
      { line: [14, 15, 16, 17], say: 'バイグラム：<b>' + EV_P2[0] + ' / ' + EV_P2[1] + '</b> が一致します。出力が “is” を落としたため、“cat on” は参照訳にありません。', run: function (a) {
        tone(a, evOut, 'gray');
        EV_BG.forEach(function (h, i) { if (!h) tone(a, [P + 'ev-o' + i, P + 'ev-o' + (i + 1)], 'red'); });
        a.rm(P + 'ev-n2', P + 'off');
      }, wait: 3400 },
      { line: [18, 19, 20, 24], say: '短い出力にはペナルティがかかります：BP = exp(1 − ' + EV_REF.length + '/' + EV_OUT.length + ') = ' + num(EV_BP) + '。BLEU-2 = ' + num(EV_BP) + ' × √(' + num(EV_P1[0] / EV_P1[1]) + ' × ' + num(EV_P2[0] / EV_P2[1]) + ') = <b>' + num(EV_BLEU) + '</b>.', run: function (a) {
        a.hide(P + 'ev-j'); a.show(P + 'ev-b');
      }, wait: 3400 },
      { say: '完全一致の F1 は境界に厳しく、BLEU は意味ではなく共通する単語を評価します。必ず出力もいくつか読みましょう。', run: function (a) {
        a.show(P + 'ev-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'subword-tokenization': {
      facts: [
        ['BPE', '最も頻度の高い隣接ペアのマージを学習し、学習した順にマージを再生してトークン化します（GPT-2、RoBERTa、Llama）'],
        ['WordPiece', 'トークン化時に貪欲な最長一致を先頭から行います。<code>##</code> は単語の続きのピースを表します（BERT）'],
        ['Unigram', '大きなピースのリストから始めて刈り込み、Viterbi で最も確率の高い分割を選びます（T5、SentencePiece 経由の XLM-R）'],
        ['埋め込みのコスト', 'パラメータ数 = 語彙サイズ × 隠れ層サイズ：BERT-base では 30,522 × 768 ≈ 23.4M']
      ],
      pitfalls: [
        '推論時に学習時と違うトークナイザー（やバージョン）を使う：ID が同じピースを指さなくなります。',
        '上限がトークン数なのに単語数で数える：コード、数値、英語以外のテキストは、1 単語あたりのトークン数がずっと多くなりがちです。',
        '主に英語で学習した語彙は、ほかの言語を細かいピースに分けてしまい、コンテキストとコストを消費します。',
        '大文字小文字を区別するトークナイザーの前に小文字化やアクセント除去をすると、学習時に見ていたピースが変わってしまいます。'
      ],
      uses: [
        '新しい言語やドメインのモデルを事前学習するときの、トークナイザーと語彙サイズの選択。',
        'プロンプト、文書、データセットのトークン数（とコスト）の見積もり。',
        'サブワード正則化：学習中に異なる Unigram 分割をサンプリングすると、スペルの揺れに強いモデルになります。'
      ],
      interview: [
        { q: 'BPE、WordPiece、Unigram はどう違いますか？', a: 'BPE は頻出ペアをマージして語彙を作り、学習した順にマージを適用します。WordPiece は尤度の増加でマージを選び、トークン化は最長一致の貪欲法で行います。Unigram は大きな語彙から始め、尤度への寄与が小さいピースを刈り込み、最も確率の高い分割を選びます。' },
        { q: '語彙を大きくすると何が起きますか？', a: '単語がより少ないトークンに分かれるので、系列が短くなり処理が速くなります。ただし埋め込み層と出力層が大きくなり、珍しいピースの学習例は少なくなります。' },
        { q: 'サブワードトークナイザーがほとんど [UNK] を出さないのはなぜですか？', a: '語彙にすべての 1 文字（またはバイト）が含まれているので、大きなピースが一致しなくても、どんな単語も小さなピースで綴れるからです。' }
      ]
    },
    'text-classification': {
      facts: [
        ['ルール', 'log P(c) + Σ log P(w | c) が最大のクラス c を選ぶ'],
        ['ナイーブな仮定', 'クラスが決まれば単語は互いに独立とみなす。現実には誤りだが、順位付けはたいてい正しい'],
        ['ラプラススムージング', 'P(w | c) = (count + 1) / (n + V)。scikit-learn では +1 を <code>alpha</code> と呼ぶ'],
        ['速度', '学習はカウントを 1 回走らせるだけなので、数百万件の文書にもスケールする']
      ],
      pitfalls: [
        '平滑化を省く：未出現の単語が 1 つあるだけで、クラスの確率が 0 になります。',
        '生の確率を掛け合わせる：長いテキストは 0.0 にアンダーフローします。代わりに対数を足しましょう。',
        '確率を信用しすぎる：たいてい過信気味なので、本当の確信度が必要ならキャリブレーションしましょう。',
        'クラスの不均衡：大きな事前確率が単語の影響をかき消すことがあります。正解率だけでなく、クラスごとの再現率を確認しましょう。'
      ],
      uses: [
        'スパムフィルタとサポートチケットの振り分け。',
        'ロジスティック回帰やファインチューニングした Transformer を試す前の、高速なベースライン。',
        '言語の判定と、簡単なトピックのタグ付け。'
      ],
      interview: [
        { q: 'ナイーブベイズが「ナイーブ（単純）」と呼ばれるのはなぜですか？', a: 'クラスが分かれば、すべての単語が互いに独立だと仮定することです。語順やフレーズは無視されます。' },
        { q: 'なぜすべてのカウントに 1 を足すのですか？', a: '足さないと、あるクラスで一度も見たことのない単語の確率が 0 になり、ほかの単語が何を示していてもそのクラスが消えてしまうからです。' },
        { q: 'ナイーブベイズとロジスティック回帰、どちらを使いますか？', a: 'ナイーブベイズは一瞬で学習でき、少ないデータでもうまく動きます。データが多ければ、独立性を仮定せず重みを直接学習するロジスティック回帰のほうがたいてい勝ちます。' }
      ]
    },
    'sequence-labeling': {
      facts: [
        ['ラティス', 'n トークン × k タグ。タグ系列は kⁿ 通りある'],
        ['Viterbi', '動的計画法：各セルへの最良スコアだけを残すので、コストは O(kⁿ) ではなく O(n·k²)'],
        ['放出 + 遷移', '放出スコアはタグがトークンにどれだけ合うか、遷移スコアはタグが前のタグにどれだけ自然に続くかを表す'],
        ['CRF', '線形連鎖 CRF は遷移スコアを学習する。BERT + CRF は NER の定番構成']
      ],
      pitfalls: [
        'トークンごとに単独でデコード（argmax）すると、O の後の I-ORG のような無効な BIO 系列になります。',
        '開始スコアを忘れる：系列は I- タグで始まってもいけません。',
        'NER をトークン正解率で測る：ほとんどのトークンは O なので、エンティティが間違っていても正解率は高く見えます。'
      ],
      uses: [
        '固有表現抽出、品詞タグ付け、チャンキング。',
        'チャットボットのスロットフィリング（日付、都市、商品名）。',
        'グリッド上の最良パスが必要なあらゆるタスク：音声認識、遺伝子発見、スペル修正。'
      ],
      interview: [
        { q: 'トークンごとに最良のタグを取るだけではなぜダメなのですか？', a: 'タグは互いに依存しているからです。独立に選ぶと「I-X は B-X か I-X の後に続く」といったルールを破ることがあります。Viterbi は系列全体をスコア付けし、有効な系列のうち最良のものを返します。' },
        { q: 'Viterbi の時間計算量は？', a: 'O(n·k²) です。n 個のトークンと k 個のタグのそれぞれについて、k 個の前のタグを調べます。' },
        { q: 'HMM と CRF の違いは？', a: 'HMM は生成モデルで、P(token | tag) と P(tag | previous tag) をモデル化します。CRF は識別モデルで、学習した特徴量でタグ系列全体をスコア付けするため、入力の豊富で重なり合う特徴量を使えます。' }
      ]
    },
    'nlp-metrics': {
      facts: [
        ['適合率（Precision）', 'TP / (TP + FP)：モデルが予測したもののうち、どれだけ正しかったか'],
        ['再現率（Recall）', 'TP / (TP + FN)：実際にあったもののうち、モデルがどれだけ見つけたか'],
        ['F1', '調和平均 2PR / (P + R)。どちらかが低いと低くなる'],
        ['BLEU', 'クリップした 1〜4-gram 適合率の幾何平均 × 簡潔性ペナルティ。通常はテストセット全体で報告する']
      ],
      pitfalls: [
        'NER をトークン正解率で測る：O トークンが多いと、弱いモデルでも良く見えます。エンティティ単位の F1（seqeval）を使いましょう。',
        '異なるトークン化や設定で出した BLEU の数値を比べる：sacreBLEU のような標準ツールを使いましょう。',
        '文単位の BLEU はノイズが大きく、4-gram が 1 つ欠けるだけで 0 になることもあります。コーパス単位のスコアを報告しましょう。',
        '重なりベースの指標は言い換えを見逃します。“car” と “automobile” は 0 点です。人によるレビューや埋め込みベースの指標を加えましょう。'
      ],
      uses: [
        'ホールドアウトしたテストセットでの NER、分類、タグ付けモデルの比較。',
        'モデルのバージョンをまたいだ翻訳・要約の品質の追跡（BLEU、ROUGE、chrF）。',
        '適合率と再現率を天秤にかけた判定しきい値の選択。'
      ],
      interview: [
        { q: '適合率より再現率を優先するのはどんなときですか？', a: '見落としのコストが高い場面。たとえば伏せるべき個人データの検出や不正のスクリーニング。誤検知は人が後で取り除けます。' },
        { q: 'BLEU はなぜカウントをクリップするのですか？', a: 'よくある単語を繰り返すだけで高得点にならないようにするためです。各 n-gram は、参照訳に現れる回数までしか数えません。' },
        { q: '簡潔性ペナルティは何をしますか？', a: '適合率だけだと非常に短い出力が有利になるため、出力が参照訳より短いときに BLEU に exp(1 − ref/out) を掛けます。' }
      ]
    }
  });
})();
