/* NLP track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Every number is computed live from the learner's input; nothing is pre-recorded. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  /* keyboard path for clickable SVG shapes: Tab to it, Enter / Space runs fn; focus follows the redraw */
  function llKey(node, key, label, fn) {
    node.setAttribute('tabindex', '0'); node.setAttribute('role', 'button'); node.setAttribute('data-llkey', key);
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); e.stopPropagation();
      var host = node.ownerSVGElement; fn(e);
      if (host) requestAnimationFrame(function () { var n = host.querySelector('[data-llkey="' + key + '"]'); if (n && n !== document.activeElement) n.focus({ preventScroll: true }); });
    });
  }
  var LABS = window.LL_LABS;
  var C = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };
  var INK = 'var(--text)', MUTED = 'var(--muted)', LINE = 'var(--line-strong)';

  /* small SVG kit: style-based fill / size so the theme (light / dark) always applies */
  function kit(L) {
    var K = {};
    K.g = function (p) { return L.svg('g', {}, p); };
    K.clr = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
    K.t = function (g, x, y, s, o) {
      o = o || {};
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start' }, g);
      e.textContent = s;
      e.style.fontSize = (o.fs || 15) + 'px';
      e.style.fill = o.fill || INK;
      if (o.w) e.style.fontWeight = o.w;
      if (o.mono) e.style.fontFamily = 'var(--mono)';
      return e;
    };
    K.r = function (g, x, y, w, h, fill, o) {
      o = o || {};
      var e = L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 4 : o.rx }, g);
      e.style.fill = fill;
      if (o.op != null) e.style.opacity = o.op;
      if (o.stroke) { e.style.stroke = o.stroke; e.style.strokeWidth = o.sw || 1.5; }
      return e;
    };
    K.l = function (g, x1, y1, x2, y2, stroke, o) {
      o = o || {};
      var e = L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2 }, g);
      e.style.stroke = stroke; e.style.strokeWidth = o.sw || 2;
      if (o.dash) e.style.strokeDasharray = o.dash;
      return e;
    };
    K.c = function (g, x, y, r, fill, o) {
      o = o || {};
      var e = L.svg('circle', { cx: x, cy: y, r: r }, g);
      e.style.fill = fill;
      if (o.stroke) { e.style.stroke = o.stroke; e.style.strokeWidth = o.sw || 2; }
      if (o.op != null) e.style.opacity = o.op;
      return e;
    };
    K.p = function (g, d, stroke, o) {
      o = o || {};
      var e = L.svg('path', { d: d }, g);
      e.style.fill = o.fill || 'none'; e.style.stroke = stroke; e.style.strokeWidth = o.sw || 2.5;
      e.style.strokeLinejoin = 'round';
      if (o.dash) e.style.strokeDasharray = o.dash;
      if (o.op != null) e.style.opacity = o.op;
      return e;
    };
    return K;
  }
  var fx = function (v, d) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(d == null ? 2 : d); };
  var pct = function (v) { return (v * 100).toFixed(1) + '%'; };
  var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
  var mean = function (a) { return a.length ? sum(a) / a.length : 0; };
  /* pandas-style quantile (linear interpolation) */
  var quant = function (a, q) {
    var s = a.slice().sort(function (x, y) { return x - y; }), p = (s.length - 1) * q, lo = Math.floor(p), hi = Math.ceil(p);
    return s[lo] + (s[hi] - s[lo]) * (p - lo);
  };
  var normal = function (r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  var STOP = 'a an the is are was were be been am i you he she it we they of to in on at for and or but with as by this that these those my your our their its do does did so not no isn t s what'.split(' ');
  /* a text box in the control panel (first = put it at the top) */
  function textBox(L, label, value, o) {
    o = o || {};
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span>' + (o.rows ? '<textarea class="lb-in" rows="' + o.rows + '" spellcheck="false"></textarea>' : '<input class="lb-in" type="text" spellcheck="false">');
    if (o.first) L.panel.insertBefore(w, L.panel.firstChild); else L.panel.appendChild(w);
    var el = w.querySelector('.lb-in'); el.value = value;
    if (o.max) el.maxLength = o.max;
    el.addEventListener('input', L.update);
    return el;
  }
  /* flowing chips: items { t, fill, op, strike, sub, subFill, bold } → returns the y after the last row */
  function chips(K, g, x, y, maxW, items, o) {
    o = o || {};
    var cx = x, rowH = o.rowH || (items.some(function (it) { return it.sub; }) ? 56 : 38), fs = o.fs || 15;
    items.forEach(function (it) {
      var w = Math.max(it.sub ? it.sub.length * 8.4 + 14 : 0, it.t.length * fs * 0.6 + 18);
      if (cx + w > x + maxW && cx > x) { cx = x; y += rowH; }
      var r = K.r(g, cx, y, w, 30, it.fill || C.blue, { rx: 7, op: it.op == null ? 0.16 : it.op, stroke: it.fill || C.blue, sw: 1.5 });
      if (it.dash) r.style.strokeDasharray = '4 3';
      var t = K.t(g, cx + w / 2, y + 20, it.t, { a: 'middle', fs: fs, mono: true, w: it.bold ? 800 : 500, fill: it.ink || INK });
      if (it.strike) { t.style.textDecoration = 'line-through'; t.style.opacity = 0.55; }
      if (it.sub) K.t(g, cx + w / 2, y + 47, it.sub, { a: 'middle', fs: 14, mono: true, w: 700, fill: it.subFill || MUTED });
      if (it.onclick) { r.style.cursor = 'pointer'; t.style.cursor = 'pointer'; r.addEventListener('pointerdown', it.onclick); t.addEventListener('pointerdown', it.onclick); llKey(r, 'tok' + cx + '-' + y, it.t, it.onclick); }
      cx += w + 8;
    });
    return y + rowH;
  }
  var words = function (s) { return (s.toLowerCase().match(/[a-z']+/g) || []).map(function (w) { return w.replace(/^'+|'+$/g, ''); }).filter(Boolean); };
  var softmax = function (a) { var m = Math.max.apply(null, a), e = a.map(function (v) { return Math.exp(v - m); }), z = sum(e); return e.map(function (v) { return v / z; }); };
  function bars(K, g, x, y, w, rows, o) {
    /* rows: [[label, value 0..1, text, colour]] */
    o = o || {};
    var lw = o.lw || 120;
    rows.forEach(function (r, k) {
      var yy = y + k * (o.gap || 34);
      K.t(g, x + lw - 10, yy + 18, r[0], { a: 'end', fs: 15, mono: true, w: k === 0 && o.boldFirst ? 800 : 500 });
      K.r(g, x + lw, yy + 2, w - lw - 70, 22, LINE, { rx: 5, op: 0.3 });
      K.r(g, x + lw, yy + 2, Math.max(2, (w - lw - 70) * r[1]), 22, r[3] || C.blue, { rx: 5 });
      K.t(g, x + w - 62, yy + 19, r[2], { fs: 14, mono: true, w: 700 });
    });
  }

  /* ---------------- 1. Text preprocessing ---------------- */
  var stem = function (w) {
    if (w.length <= 4) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (/ing$/.test(w)) { w = w.slice(0, -3); return /(.)\1$/.test(w) ? w.slice(0, -1) : w; }
    if (/ly$/.test(w)) return w.slice(0, -2);
    if (/ed$/.test(w)) { w = w.slice(0, -2); return /(.)\1$/.test(w) ? w.slice(0, -1) : w; }
    if (/es$/.test(w) && /(ss|sh|ch|x)es$/.test(w)) return w.slice(0, -2);
    if (/s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  };
  LABS['text-preprocessing'] = {
    title: 'Clean text into tokens',
    goal: 'Type anything and switch each step on or off. Watch the token list and the vocabulary shrink.',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var box = textBox(L, 'Your text', 'The cats were running quickly! Running is what cats DO best, isn\'t it? Cats run.', { rows: 3, first: true, max: 160 });
      var low = L.check({ label: 'Lowercase', value: true });
      var pun = L.check({ label: 'Remove punctuation', value: true });
      var stp = L.check({ label: 'Remove stop words', value: false });
      var stm = L.check({ label: 'Stem (running → run)', value: false });
      var oT = L.out('Tokens'), oV = L.out('Vocabulary');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var raw = box.value.match(/[A-Za-z']+|[^\sA-Za-z']/g) || [];
        var items = [], kept = [];
        raw.forEach(function (tok) {
          var t = tok, st = 'keep', sub = '';
          if (low.value) t = t.toLowerCase();
          if (!/[A-Za-z]/.test(t)) { if (pun.value) st = 'drop'; }
          else {
            if (pun.value) t = t.replace(/'/g, '');
            if (stp.value && STOP.indexOf(t.toLowerCase()) !== -1) { st = 'drop'; sub = 'stop'; }
            else if (stm.value) { var s2 = stem(t.toLowerCase()); if (s2 !== t.toLowerCase()) { sub = '→ ' + s2; t = s2; st = 'chg'; } }
          }
          if (st !== 'drop') kept.push(t);
          items.push({ t: st === 'chg' ? tok : (st === 'drop' ? tok : t), strike: st === 'drop', fill: st === 'drop' ? LINE : st === 'chg' ? C.amber : C.blue, sub: sub, subFill: st === 'chg' ? C.amber : MUTED });
        });
        K.t(g, 20, 26, 'tokens (struck = removed, amber = changed)', { fs: 14, w: 700, fill: MUTED });
        var y = chips(K, g, 20, 40, 760, items.slice(0, 40));
        var vocab = {}; kept.forEach(function (t) { vocab[t] = (vocab[t] || 0) + 1; });
        var vs = Object.keys(vocab).sort(function (a, b) { return vocab[b] - vocab[a]; });
        K.t(g, 20, Math.min(y + 24, 250), 'vocabulary: ' + vs.slice(0, 9).map(function (w) { return w + '×' + vocab[w]; }).join('  ') + (vs.length > 9 ? '  …' : ''), { fs: 14, mono: true, w: 700, fill: C.purple });
        oT.set(kept.length + ' / ' + raw.length); oV.set(String(vs.length), 'good');
        var caseDup = !low.value && kept.some(function (t) { return t !== t.toLowerCase() && kept.indexOf(t.toLowerCase()) !== -1; });
        L.say(caseDup ? 'Without lowercasing, <b>Cats</b> and <b>cats</b> count as two different words — the vocabulary is bigger than it should be.'
          : stm.value ? 'Stemming chops suffixes so <b>running / runs / run</b> share one entry. Crude, but it merges word forms; lemmatisation does it with a dictionary.'
          : stp.value ? 'Stop words carry grammar, not topic — dropping them helps keyword search but would <b>break sentiment</b> (“not good”).'
          : 'Every switch is a trade-off: smaller vocabulary and less noise vs. lost meaning. <b>' + vs.length + '</b> distinct tokens now.');
      });
    }
  };

  /* ---------------- 2. Bag of words & TF-IDF ---------------- */
  LABS['tf-idf'] = {
    title: 'Weigh words with TF-IDF',
    goal: 'Edit the three documents (one per line). Compare raw counts with TF-IDF: which words stop mattering?',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var box = textBox(L, 'Documents (one per line)', 'the batsman hit the ball for six\nthe chef cooked the rice and the dal\nthe batsman ate rice after the match', { rows: 4, first: true, max: 300 });
      var mode = L.select({ label: 'Cell value', options: [['tf', 'Count'], ['tfidf', 'TF-IDF']], value: 'tfidf' });
      var oV = L.out('Vocabulary'), oT = L.out('Top word, doc 1');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var docs = box.value.split('\n').map(words).filter(function (d) { return d.length; }).slice(0, 4);
        if (!docs.length) { L.say('Type at least one document.'); return; }
        var N = docs.length, df = {}, vocab = [];
        docs.forEach(function (d) { var seen = {}; d.forEach(function (w) { if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; } if (vocab.indexOf(w) === -1) vocab.push(w); }); });
        var idf = function (w) { return Math.log(N / df[w]); };
        var tf = function (d, w) { return d.filter(function (x) { return x === w; }).length / d.length; };
        var val = function (d, w) { return mode.value === 'tf' ? d.filter(function (x) { return x === w; }).length : tf(d, w) * idf(w); };
        /* columns: words ranked by best TF-IDF, plus the most common word for contrast */
        var common = vocab.slice().sort(function (a, b) { return df[b] - df[a]; })[0];
        var rank = vocab.slice().sort(function (a, b) {
          var ma = Math.max.apply(null, docs.map(function (d) { return tf(d, a) * idf(a); })), mb = Math.max.apply(null, docs.map(function (d) { return tf(d, b) * idf(b); }));
          return mb - ma;
        });
        /* round-robin: each document contributes its most distinctive words */
        var per = docs.map(function (d) { return rank.filter(function (w) { return d.indexOf(w) !== -1 && w !== common; }); });
        var cols = [common];
        for (var rr = 0; cols.length < 8 && rr < 8; rr++) per.forEach(function (lst) { if (lst[rr] && cols.length < 8 && cols.indexOf(lst[rr]) === -1) cols.push(lst[rr]); });
        var cw = 82, x0 = 100, y0 = 70, rh = 48;
        var mx = 0; docs.forEach(function (d) { cols.forEach(function (w) { mx = Math.max(mx, val(d, w)); }); });
        cols.forEach(function (w, j) {
          K.t(g, x0 + j * cw + cw / 2, y0 - 34, w.length > 9 ? w.slice(0, 8) + '…' : w, { a: 'middle', fs: 14, mono: true, w: 700 });
          K.t(g, x0 + j * cw + cw / 2, y0 - 14, 'idf ' + idf(w).toFixed(2), { a: 'middle', fs: 14, mono: true, fill: idf(w) === 0 ? C.red : MUTED });
        });
        docs.forEach(function (d, i) {
          K.t(g, 20, y0 + i * rh + 30, 'doc ' + (i + 1), { fs: 15, w: 700, fill: MUTED });
          cols.forEach(function (w, j) {
            var v = val(d, w), op = mx ? v / mx : 0;
            K.r(g, x0 + j * cw + 3, y0 + i * rh + 4, cw - 6, rh - 8, C.purple, { rx: 6, op: 0.08 + 0.85 * op });
            K.t(g, x0 + j * cw + cw / 2, y0 + i * rh + 30, mode.value === 'tf' ? String(v) : v.toFixed(3), { a: 'middle', fs: 14, mono: true, w: 700, fill: op > 0.55 ? '#fff' : INK });
          });
        });
        K.t(g, 20, y0 + N * rh + 30, 'tf-idf = (count ÷ words in doc) × ln(N ÷ docs containing the word),  N = ' + N, { fs: 14, mono: true, fill: MUTED });
        var top1 = vocab.slice().sort(function (a, b) { return val(docs[0], b) - val(docs[0], a); })[0];
        oV.set(String(vocab.length)); oT.set(top1, 'good');
        L.say(mode.value === 'tf' ? '“<b>' + common + '</b>” has the biggest counts but says nothing about what a document is about. Switch to TF-IDF.'
          : idf(common) === 0 ? '“<b>' + common + '</b>” appears in every document, so its idf = ln(1) = <b>0</b>: TF-IDF wipes it out and lifts the distinctive words.'
          : 'Words shared by many documents get small idf; words unique to one document get the biggest weight.');
      });
    }
  };

  /* ---------------- 3. N-gram language model ---------------- */
  LABS['n-grams'] = {
    title: 'Train an n-gram model on your own text',
    goal: 'Edit the training text and the context. The bars are next-word probabilities counted from that text.',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var corp = textBox(L, 'Training text', 'i love masala chai . i love hot masala dosa . i drink masala chai every morning . my friend loves hot coffee . i drink hot coffee at night .', { rows: 4, first: true, max: 500 });
      var ctxEl = textBox(L, 'Context (last words)', 'i drink hot', { max: 40 });
      var n = L.select({ label: 'Model', options: [['2', 'Bigram'], ['3', 'Trigram']], value: '2' });
      var k = L.slider({ label: 'Add-k smoothing', min: 0, max: 1, step: 0.1, value: 0, fmt: function (v) { return v.toFixed(1); } });
      var oC = L.out('Times context seen'), oV = L.out('Vocabulary');
      var gen = '', seed = 1;
      L.button('Generate 8 words', function () { seed++; gen = 'go'; L.update(); }, { primary: true });
      var g = K.g();
      var tok = function (s) { return (s.toLowerCase().match(/[a-z']+|\./g) || []); };
      L.on(function () {
        K.clr(g);
        var T = tok(corp.value), V = []; T.forEach(function (w) { if (V.indexOf(w) === -1) V.push(w); });
        var nn = +n.value;
        var dist = function (ctx) {
          var c = ctx.slice(-(nn - 1)), counts = {}, tot = 0;
          for (var i = 0; i + nn - 1 < T.length; i++) {
            var ok = true;
            for (var j = 0; j < nn - 1; j++) if (T[i + j] !== c[j]) { ok = false; break; }
            if (ok && c.length === nn - 1) { var nx = T[i + nn - 1]; counts[nx] = (counts[nx] || 0) + 1; tot++; }
          }
          var probs = V.map(function (w) { return [w, ((counts[w] || 0) + k.value) / (tot + k.value * V.length || 1)]; });
          probs.sort(function (a, b) { return b[1] - a[1]; });
          return { p: probs, tot: tot };
        };
        var ctx = tok(ctxEl.value);
        var d = dist(ctx);
        K.t(g, 20, 28, 'P( next | “' + ctx.slice(-(nn - 1)).join(' ') + '” )', { fs: 16, mono: true, w: 800, fill: C.purple });
        var rows = d.p.filter(function (r) { return r[1] > 0; }).slice(0, 6);
        if (!rows.length) K.t(g, 20, 80, 'never seen this context → every next word has probability 0', { fs: 15, fill: C.red, w: 700 });
        bars(K, g, 20, 44, 480, rows.map(function (r, i) { return [r[0], r[1], r[1].toFixed(2), i === 0 ? C.purple : C.blue]; }), { boldFirst: true });
        /* generated text */
        if (gen) {
          var r = L.rand(seed), out = ctx.slice(), line = [];
          for (var s = 0; s < 8; s++) {
            var dd = dist(out).p.filter(function (q) { return q[1] > 0; });
            if (!dd.length) { line.push('∅'); break; }
            var u = r(), acc = 0, pick = dd[dd.length - 1][0];
            for (var q = 0; q < dd.length; q++) { acc += dd[q][1]; if (u <= acc) { pick = dd[q][0]; break; } }
            out.push(pick); line.push(pick);
          }
          K.t(g, 520, 60, 'sampled continuation:', { fs: 14, w: 700, fill: MUTED });
          var y = chips(K, g, 520, 72, 260, [{ t: ctx.join(' ') || '…', fill: LINE, op: 0.25 }].concat(line.map(function (w2) { return { t: w2, fill: C.purple }; })), { fs: 14 });
          void y;
        } else K.t(g, 520, 60, 'press Generate to sample', { fs: 14, fill: MUTED });
        oC.set(String(d.tot), d.tot ? '' : 'bad'); oV.set(String(V.length));
        L.say(!d.tot && k.value === 0 ? 'The context never appears in the training text, so the model is <b>stuck at zero</b>. Smoothing or a shorter context (bigram) fixes it.'
          : !d.tot ? 'Add-k smoothing spreads a little probability to every word — so unseen contexts get a (flat) guess instead of zero.'
          : nn === 3 ? 'Trigrams use two words of context: sharper predictions, but contexts become <b>rarer</b> — sparsity grows fast with n.'
          : 'A bigram looks only at the last word. “' + ctx.slice(-1).join('') + '” was followed by these words in your text — the bars are just <b>counts ÷ total</b>.');
      });
    }
  };

  /* ---------------- 4. Sentiment analysis ---------------- */
  var LEX = { good: 2, great: 3, excellent: 3, amazing: 3, love: 3, loved: 3, tasty: 2, delicious: 3, nice: 2, fresh: 2, friendly: 2, happy: 2, fast: 1,
    bad: -2, terrible: -3, awful: -3, worst: -3, hate: -3, cold: -1, slow: -2, rude: -3, stale: -2, boring: -2, expensive: -1, dirty: -3, late: -1, disappointed: -2, poor: -2 };
  var NEG = ['not', 'never', 'no', "isn't", "wasn't", "don't", "didn't", 'hardly', 'isnt', 'wasnt', 'dont', 'didnt'];
  var INT = { very: 1.5, really: 1.5, so: 1.3, extremely: 2, super: 1.6 };
  LABS['sentiment-analysis'] = {
    title: 'Score a review word by word',
    goal: 'Write a review. Try “not good”, “very bad”, or a sarcastic one, and switch the rules on and off.',
    h: 320,
    build: function (L) {
      var K = kit(L);
      var box = textBox(L, 'Review', 'The dosa was not bad but the service was very slow', { rows: 3, first: true, max: 160 });
      var neg = L.check({ label: 'Handle negation (not, never…)', value: true });
      var ints = L.check({ label: 'Intensifiers (very, really…)', value: true });
      var oP = L.out('P(positive)'), oL = L.out('Label');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var toks = box.value.toLowerCase().match(/[a-z']+/g) || [], items = [], score = 0, flip = 0, mult = 1;
        toks.forEach(function (t) {
          var base = LEX[t] || 0, v = 0, sub = '';
          if (neg.value && NEG.indexOf(t) !== -1) { flip = 3; items.push({ t: t, fill: C.purple, sub: 'flip →', subFill: C.purple }); return; }
          if (ints.value && INT[t]) { mult = INT[t]; items.push({ t: t, fill: C.amber, sub: '×' + INT[t], subFill: C.amber }); return; }
          if (base) {
            v = base * mult; if (flip > 0) v = -v;
            sub = (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1);
            score += v; mult = 1;
          }
          if (flip > 0) flip--;
          items.push({ t: t, fill: v > 0 ? C.green : v < 0 ? C.red : LINE, op: v ? 0.22 : 0.1, sub: sub, subFill: v > 0 ? C.green : C.red, bold: !!v });
        });
        chips(K, g, 20, 20, 760, items.slice(0, 30));
        var p = 1 / (1 + Math.exp(-score * 0.8));
        /* meter */
        var X0 = 60, X1 = 740, Y = 260;
        var grd = L.svg('defs', {}, g); grd.innerHTML = '<linearGradient id="lbsent" x1="0" x2="1"><stop offset="0" stop-color="' + C.red + '"/><stop offset=".5" stop-color="#bbb"/><stop offset="1" stop-color="' + C.green + '"/></linearGradient>';
        K.r(g, X0, Y, X1 - X0, 16, 'url(#lbsent)', { rx: 8 });
        K.c(g, X0 + p * (X1 - X0), Y + 8, 13, 'var(--surface)', { stroke: INK, sw: 4 });
        K.t(g, X0, Y + 44, 'negative', { fs: 14, fill: C.red, w: 700 }); K.t(g, X1, Y + 44, 'positive', { a: 'end', fs: 14, fill: C.green, w: 700 });
        K.t(g, (X0 + X1) / 2, Y - 14, 'sum = ' + fx(score, 1) + '  →  σ(0.8 × sum) = ' + p.toFixed(2), { a: 'middle', fs: 15, mono: true, w: 700 });
        oP.set(p.toFixed(2), p > 0.6 ? 'good' : p < 0.4 ? 'bad' : 'warn'); oL.set(p > 0.6 ? 'positive' : p < 0.4 ? 'negative' : 'neutral', p > 0.6 ? 'good' : p < 0.4 ? 'bad' : 'warn');
        var hasNeg = toks.some(function (t) { return NEG.indexOf(t) !== -1; });
        L.say(hasNeg && !neg.value ? 'Negation is off: “not bad” counts as <b>bad</b>. Word-by-word models need rules — or context-aware models like BERT.'
          : hasNeg ? 'Negation flips the next few sentiment words, so “not bad” counts as mildly <b>positive</b>. Overall the review scores <b>' + fx(score, 1) + '</b> → ' + (p > 0.6 ? 'positive' : p < 0.4 ? 'negative' : 'neutral') + '.'
          : 'A lexicon model just adds word scores. It can’t see sarcasm (“great, another late bus”) — that is where learned models win.');
      });
    }
  };

  /* ---------------- 5. Named entity recognition ---------------- */
  var GAZ = {
    LOC: ['india', 'mumbai', 'pune', 'delhi', 'bengaluru', 'london', 'paris', 'tokyo', 'gujarat', 'chennai'],
    ORG: ['google', 'infosys', 'tata', 'isro', 'microsoft', 'rk', 'innovation', 'motors', 'reliance', 'un'],
    PER: ['raj', 'priya', 'amit', 'sara', 'rahul', 'anita', 'shah', 'kumar', 'mehta']
  };
  var MONTH = /^(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/;
  var ECOL = { PER: C.purple, ORG: C.blue, LOC: C.teal, DATE: C.amber, MONEY: C.green, MISC: C.red };
  LABS['ner'] = {
    title: 'Tag entities in your own sentence',
    goal: 'Write a sentence with people, companies, places, dates and money. Turn the features on and off.',
    h: 320,
    build: function (L) {
      var K = kit(L);
      var box = textBox(L, 'Sentence', 'Priya Mehta joined Tata Motors in Pune on 3 March 2025 for ₹12 lakh , said Vikram .', { rows: 3, first: true, max: 160 });
      var gaz = L.check({ label: 'Gazetteer (lists of known names)', value: true });
      var cap = L.check({ label: 'Capitalisation feature', value: true });
      var pat = L.check({ label: 'Date & money patterns', value: true });
      var oN = L.out('Entities found'), oU = L.out('Guessed (MISC)');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var toks = box.value.match(/₹|\$|[A-Za-z]+|\d+|[^\sA-Za-z\d]/g) || [], tags = toks.map(function () { return 'O'; });
        toks.forEach(function (t, i) {
          var lw = t.toLowerCase();
          if (pat.value && (MONTH.test(lw) || (/^\d{4}$/.test(t) && +t > 1900 && +t < 2100))) tags[i] = 'DATE';
          else if (pat.value && (t === '₹' || t === '$' || /^(lakh|crore|rupees|dollars)$/.test(lw))) tags[i] = 'MONEY';
          else if (gaz.value && GAZ.PER.indexOf(lw) !== -1) tags[i] = 'PER';
          else if (gaz.value && GAZ.ORG.indexOf(lw) !== -1) tags[i] = 'ORG';
          else if (gaz.value && GAZ.LOC.indexOf(lw) !== -1) tags[i] = 'LOC';
          else if (cap.value && /^[A-Z][a-z]+$/.test(t) && i > 0 && !/[.!?]/.test(toks[i - 1])) tags[i] = 'MISC';
        });
        /* numbers next to a date / money word join that entity */
        toks.forEach(function (t, i) {
          if (!/^\d+$/.test(t) || tags[i] !== 'O' || !pat.value) return;
          var nb = (tags[i - 1] || '') + (tags[i + 1] || '');
          if (/DATE/.test(nb)) tags[i] = 'DATE'; else if (/MONEY/.test(nb)) tags[i] = 'MONEY';
        });
        /* unknown capitalised word glued to a PER / ORG entity takes its type */
        for (var pass = 0; pass < 2; pass++) toks.forEach(function (t, i) {
          if (tags[i] !== 'MISC') return;
          var nb = [tags[i - 1], tags[i + 1]].filter(function (x) { return x === 'PER' || x === 'ORG' || x === 'LOC'; })[0];
          if (nb) tags[i] = nb;
        });
        var n = 0, misc = 0;
        var items = toks.map(function (t, i) {
          var tg = tags[i], begin = tg !== 'O' && tags[i - 1] !== tg;
          if (begin) { n++; if (tg === 'MISC') misc++; }
          return { t: t, fill: tg === 'O' ? LINE : ECOL[tg], op: tg === 'O' ? 0.1 : 0.25, bold: tg !== 'O', sub: tg === 'O' ? 'O' : (begin ? 'B-' : 'I-') + tg, subFill: tg === 'O' ? MUTED : ECOL[tg], dash: tg === 'MISC' };
        });
        var y = chips(K, g, 20, 20, 760, items.slice(0, 32));
        var lx = 20;
        Object.keys(ECOL).forEach(function (k2) { K.r(g, lx, Math.min(y + 10, 290), 14, 14, ECOL[k2], { rx: 3 }); K.t(g, lx + 20, Math.min(y + 10, 290) + 12, k2, { fs: 14, w: 700 }); lx += 100; });
        oN.set(String(n), n ? 'good' : 'warn'); oU.set(String(misc), misc ? 'warn' : '');
        L.say(!gaz.value && !cap.value ? 'With no features the tagger knows nothing — everything is <b>O</b> (outside). Real NER learns these features from labelled data.'
          : misc ? '<b>' + misc + '</b> capitalised word(s) aren’t in any list, so the tagger only knows “some entity” (MISC). Context (“said X”) tells a trained model it is a person.'
          : 'BIO tags mark the <b>B</b>eginning and <b>I</b>nside of multi-word entities, so “Tata Motors” is one ORG, not two.');
      });
    }
  };

  /* ---------------- 6. Seq2seq with attention ---------------- */
  LABS['seq2seq'] = {
    title: 'See where the decoder looks',
    goal: 'Step through the French output. Each row of the grid is one attention distribution over the English words.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var SRC = ['the', 'red', 'car', 'is', 'very', 'fast'], TGT = ['la', 'voiture', 'rouge', 'est', 'très', 'rapide'];
      var ALIGN = [0, 2, 1, 3, 4, 5];
      var step = L.slider({ label: 'Decoder step', min: 1, max: 6, value: 3, fmt: function (v) { return v + ' · “' + TGT[v - 1] + '”'; } });
      var sharp = L.slider({ label: 'Attention sharpness', min: 0, max: 6, step: 0.5, value: 3, fmt: function (v) { return v.toFixed(1); } });
      var pos = L.slider({ label: 'Position bias (diagonal)', min: 0, max: 2, step: 0.1, value: 0.4, fmt: function (v) { return v.toFixed(1); } });
      var att = L.check({ label: 'Attention on (off = one fixed context vector)', value: true });
      var oW = L.out('Looks at'), oP = L.out('Weight');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var A = TGT.map(function (_, i) {
          if (!att.value) return SRC.map(function () { return 1 / SRC.length; });
          return softmax(SRC.map(function (_, j) { return sharp.value * (j === ALIGN[i] ? 1 : 0) - pos.value * Math.abs(i - j); }));
        });
        var cs = 44, x0 = 240, y0 = 64, t = step.value - 1;   /* 6 rows × 44 px fit the 340 px stage */
        SRC.forEach(function (w, j) { K.t(g, x0 + j * cs + cs / 2, y0 - 12, w, { a: 'middle', fs: 15, mono: true, w: 700 }); });
        TGT.forEach(function (w, i) {
          var on = i === t, done = i <= t;
          K.t(g, x0 - 12, y0 + i * cs + cs / 2 + 5, w, { a: 'end', fs: 15, mono: true, w: on ? 800 : 500, fill: done ? (on ? C.purple : INK) : MUTED });
          SRC.forEach(function (_, j) {
            var a = A[i][j];
            K.r(g, x0 + j * cs + 2, y0 + i * cs + 2, cs - 4, cs - 4, C.purple, { rx: 5, op: done ? 0.06 + 0.9 * a : 0.04 });
            if (on) K.t(g, x0 + j * cs + cs / 2, y0 + i * cs + cs / 2 + 5, a.toFixed(2), { a: 'middle', fs: 14, mono: true, w: 700, fill: a > 0.5 ? '#fff' : INK });
          });
          if (on) { var rr = K.r(g, x0 - 2, y0 + i * cs, SRC.length * cs + 4, cs, 'none', { rx: 6, stroke: C.amber, sw: 3 }); rr.style.fill = 'none'; }
        });
        K.t(g, 20, y0 - 12, 'English →', { fs: 14, fill: MUTED, w: 700 });
        K.t(g, 20, y0 + 20, 'French ↓', { fs: 14, fill: MUTED, w: 700 });
        var row = A[t], best = 0; row.forEach(function (a, j) { if (a > row[best]) best = j; });
        /* context vector = weighted mix */
        var X = 590;
        K.t(g, X, 74, 'context for “' + TGT[t] + '”', { fs: 14, w: 700, fill: MUTED });
        SRC.forEach(function (w, j) {
          K.t(g, X + 60, 104 + j * 32, w, { a: 'end', fs: 14, mono: true });
          K.r(g, X + 68, 90 + j * 32, 120 * row[j], 20, j === best ? C.purple : C.blue, { rx: 4, op: j === best ? 1 : 0.5 });
        });
        oW.set('“' + SRC[best] + '”'); oP.set(row[best].toFixed(2), row[best] > 0.5 ? 'good' : 'warn');
        L.say(!att.value ? 'Without attention the decoder gets the <b>same blurred summary</b> at every step — long sentences lose detail through this bottleneck.'
          : t === 1 || t === 2 ? 'French puts the adjective after the noun: “voiture rouge”. Attention simply looks at <b>“car” then “red”</b> — word order is learned, not hard-coded.'
          : pos.value > 1.2 && sharp.value < 2 ? 'A strong position bias forces a diagonal — good for monotonic pairs, wrong where the languages <b>reorder</b> words.'
          : 'To write “' + TGT[t] + '” the decoder takes ' + Math.round(row[best] * 100) + '% of its context from “<b>' + SRC[best] + '</b>”.');
      });
    }
  };

  /* ---------------- 7. Beam search ---------------- */
  var LM = {
    '<s>': { the: 0.5, a: 0.4, my: 0.1 },
    the: { cat: 0.4, dog: 0.35, man: 0.25 }, a: { nice: 0.9, cat: 0.05, dog: 0.05 }, my: { dog: 0.7, cat: 0.2, man: 0.1 },
    cat: { sat: 0.5, ran: 0.3, slept: 0.2 }, dog: { ran: 0.6, sat: 0.2, barked: 0.2 }, man: { ran: 0.5, sat: 0.3, slept: 0.2 },
    nice: { day: 0.8, cat: 0.1, dog: 0.1 }
  };
  LABS['beam-search'] = {
    title: 'Widen the beam',
    goal: 'Greedy decoding (width 1) grabs the best next word every time. Widen the beam and compare the final sentence.',
    h: 345,
    build: function (L) {
      var K = kit(L);
      var W = L.slider({ label: 'Beam width', min: 1, max: 4, value: 1 });
      var lp = L.check({ label: 'Show log-probabilities', value: false });
      var oB = L.out('Best sentence'), oP = L.out('Its probability');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var beams = [{ w: ['<s>'], p: 1, y: 170 }], colX = [20, 200, 400, 600], all = [];
        K.c(g, colX[0] + 30, 170, 10, C.purple); K.t(g, colX[0] + 46, 175, '<s>', { fs: 15, mono: true, w: 700 });
        for (var s = 1; s <= 3; s++) {
          var cand = [];
          beams.forEach(function (b) {
            var nx = LM[b.w[b.w.length - 1]] || {};
            Object.keys(nx).forEach(function (w) { cand.push({ w: b.w.concat([w]), p: b.p * nx[w], par: b }); });
          });
          cand.sort(function (a, b) { return b.p - a.p; });
          var keep = cand.slice(0, W.value);
          var n = cand.length, gap = Math.min(28, 300 / n);
          cand.forEach(function (c, k) {
            c.y = 170 - (n - 1) * gap / 2 + k * gap; c.kept = k < W.value;
            var x = colX[s];
            var ln = K.l(g, colX[s - 1] + (s === 1 ? 40 : 150), c.par.y, x, c.y, c.kept ? C.purple : LINE, { sw: c.kept ? 2.5 : 1 });
            if (!c.kept) ln.style.opacity = 0.5;
            var lab = c.w[c.w.length - 1] + '  ' + (lp.value ? Math.log(c.p).toFixed(2) : c.p.toFixed(3));
            var t = K.t(g, x + 6, c.y + 5, lab, { fs: 14, mono: true, w: c.kept ? 800 : 400, fill: c.kept ? INK : MUTED });
            if (!c.kept) t.style.opacity = 0.7;
          });
          all.push(cand);
          beams = keep;
        }
        K.t(g, colX[1] + 6, 24, 'step 1', { fs: 14, w: 700, fill: MUTED }); K.t(g, colX[2] + 6, 24, 'step 2', { fs: 14, w: 700, fill: MUTED }); K.t(g, colX[3] + 6, 24, 'step 3', { fs: 14, w: 700, fill: MUTED });
        var best = beams[0];
        var greedy = ['the', 'cat', 'sat'], gp = 0.5 * 0.4 * 0.5;
        K.t(g, 20, 336, 'bold = kept in the beam · faded = pruned', { fs: 14, fill: MUTED });
        oB.set(best.w.slice(1).join(' '), W.value > 1 ? 'good' : 'warn'); oP.set(best.p.toFixed(3));
        L.say(W.value === 1 ? 'Greedy took “the” (0.5) over “a” (0.4) — and ended with “' + greedy.join(' ') + '” = <b>' + gp.toFixed(3) + '</b>. A locally best word can lead to a worse sentence.'
          : 'Width ' + W.value + ' keeps “a” alive long enough to find “a nice day” = <b>' + best.p.toFixed(3) + '</b>, almost 3× greedy’s ' + gp.toFixed(3) + '. Cost: ' + W.value + '× the work per step.');
      });
    }
  };

  /* ---------------- 8. BERT masked language modelling ---------------- */
  LABS['bert-mlm'] = {
    title: 'Fill the [MASK] with both sides of context',
    goal: 'Tap any word to mask it. Compare left-only context (like GPT) with BERT’s bidirectional context.',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var CORPUS = [
        'i went to the bank to deposit money', 'the bank gave me a loan', 'i withdrew money from the bank', 'she keeps her money in a bank account',
        'we went to the park to play cricket', 'the children play in the park', 'i went to the shop to buy bread', 'the shop sells fresh bread',
        'we sat on the river bank to fish', 'the boat sailed down the river', 'i went to the market to buy vegetables', 'he drank hot tea in the morning',
        'she drank cold coffee at night', 'we play cricket every sunday'
      ].map(words);
      var co = {}, uni = {}, vocab = [];
      CORPUS.forEach(function (s) {
        s.forEach(function (w) { uni[w] = (uni[w] || 0) + 1; if (vocab.indexOf(w) === -1 && STOP.indexOf(w) === -1) vocab.push(w); });
        s.forEach(function (a) { s.forEach(function (b) { if (a !== b) { co[a + '|' + b] = (co[a + '|' + b] || 0) + 1; } }); });
      });
      var box = textBox(L, 'Sentence', 'i went to the bank to deposit money', { first: true, max: 80 });
      var bi = L.check({ label: 'Use right-hand context (bidirectional)', value: true });
      var oT = L.out('Top guess'), oC = L.out('Context words used');
      var g = K.g(), mask = 4;
      L.on(function () {
        K.clr(g);
        var toks = words(box.value).slice(0, 14);
        if (mask >= toks.length) mask = Math.max(0, toks.length - 1);
        var ctx = toks.filter(function (w, i) { return i !== mask && (bi.value || i < mask) && STOP.indexOf(w) === -1; });
        K.t(g, 20, 26, 'tap a word to mask it', { fs: 14, w: 700, fill: MUTED });
        chips(K, g, 20, 38, 760, toks.map(function (w, i) {
          var used = ctx.indexOf(w) !== -1;
          return { t: i === mask ? '[MASK]' : w, fill: i === mask ? C.purple : used ? C.blue : LINE, op: i === mask ? 0.9 : used ? 0.2 : 0.08, ink: i === mask ? '#fff' : (i > mask && !bi.value ? MUTED : INK), bold: i === mask,
            onclick: (function (k) { return function () { mask = k; L.update(); }; })(i) };
        }));
        var sc = vocab.filter(function (w) { return ctx.indexOf(w) === -1; }).map(function (w) {
          var s = Math.log(uni[w]) * 0.3;
          ctx.forEach(function (c) { s += 1.6 * Math.log(1 + (co[w + '|' + c] || 0)); });
          return [w, s];
        });
        var pr = softmax(sc.map(function (x) { return x[1] * 1.8; }));
        var rows = sc.map(function (x, k) { return [x[0], pr[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
        K.t(g, 20, 130, 'predictions for [MASK]  (actual: “' + (toks[mask] || '') + '”)', { fs: 14, w: 700, fill: MUTED });
        bars(K, g, 20, 142, 600, rows.map(function (r, i) { return [r[0], r[1], (r[1] * 100).toFixed(0) + '%', r[0] === toks[mask] ? C.green : i === 0 ? C.purple : C.blue]; }), { boldFirst: true, lw: 140 });
        oT.set(rows[0][0], rows[0][0] === toks[mask] ? 'good' : 'warn'); oC.set(ctx.length ? ctx.join(', ') : '—');
        L.say(!bi.value ? 'Left-only, the model sees just “' + toks.slice(0, mask).join(' ') + ' …” — many words fit. Turn on the right context.'
          : rows[0][0] === toks[mask] ? 'Words on <b>both sides</b> (' + ctx.join(', ') + ') pin down the answer. BERT is trained exactly like this: mask 15% of words, predict them.'
          : 'Even with both sides the clues are weak here — this toy learned from just 14 sentences; BERT read 3.3 billion words.');
      });
    }
  };

  /* ---------------- 9. Topic modelling (LDA fold-in) ---------------- */
  LABS['topic-modeling'] = {
    title: 'Find the topic mix of any document',
    goal: 'Write a document. The model infers how much of it is sport, politics and tech, and colours each word by its topic.',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var TOP = [
        { n: 'sport', c: C.teal, w: 'team match cricket score won goal player coach stadium wicket captain league ball win run' },
        { n: 'politics', c: C.amber, w: 'minister election vote government parliament party policy law budget tax announced campaign leader state' },
        { n: 'tech', c: C.purple, w: 'app software data phone startup ai cloud model launch users code chip internet digital' }
      ].map(function (t) { var o = {}; t.w.split(' ').forEach(function (w) { o[w] = 1; }); t.set = o; return t; });
      var V = {}; TOP.forEach(function (t) { Object.keys(t.set).forEach(function (w) { V[w] = 1; }); });
      var nV = Object.keys(V).length;
      var phi = function (k, w) { return ((TOP[k].set[w] ? 6 : 0) + 0.2) / (Object.keys(TOP[k].set).length * 6 + 0.2 * (nV + 50)); };
      var box = textBox(L, 'Document', 'the minister announced a new cricket stadium and an app to book match tickets', { rows: 3, first: true, max: 220 });
      var alpha = L.slider({ label: 'α (prior: mixed ↔ focused)', min: 0.05, max: 3, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var oD = L.out('Main topic'), oK = L.out('Topic words');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var toks = words(box.value).filter(function (w) { return STOP.indexOf(w) === -1; }).slice(0, 30), known = toks.filter(function (w) { return V[w]; });
        /* EM fold-in: θ for this document with the topic-word table φ held fixed */
        var th = [1 / 3, 1 / 3, 1 / 3], resp = [];
        for (var it = 0; it < 40; it++) {
          var nk = [0, 0, 0];
          resp = known.map(function (w) {
            var r = th.map(function (t, k) { return t * phi(k, w); }), z = sum(r);
            r = r.map(function (v) { return v / z; }); r.forEach(function (v, k) { nk[k] += v; }); return r;
          });
          var tot = known.length + 3 * alpha.value;
          th = nk.map(function (v) { return (v + alpha.value) / tot; });
        }
        var items = toks.map(function (w) {
          var i = known.indexOf(w);
          if (i === -1) return { t: w, fill: LINE, op: 0.08, ink: MUTED };
          var r = resp[i], k = r.indexOf(Math.max.apply(null, r));
          return { t: w, fill: TOP[k].c, op: 0.3, bold: true };
        });
        chips(K, g, 20, 20, 760, items, { fs: 14 });
        K.t(g, 20, 200, 'θ — topic mix of this document', { fs: 14, w: 700, fill: MUTED });
        var x = 20;
        TOP.forEach(function (t, k) {
          var w = th[k] * 740;
          K.r(g, x, 214, Math.max(2, w - 3), 40, t.c, { rx: 6 });
          if (w > 70) K.t(g, x + 10, 240, t.n + ' ' + Math.round(th[k] * 100) + '%', { fs: 15, w: 800, fill: '#fff' });
          x += w;
        });
        TOP.forEach(function (t, k) { K.r(g, 20 + k * 150, 280, 14, 14, t.c, { rx: 3 }); K.t(g, 40 + k * 150, 292, t.n + ' ' + Math.round(th[k] * 100) + '%', { fs: 14, w: 700 }); });
        var best = th.indexOf(Math.max.apply(null, th));
        oD.set(TOP[best].n, 'good'); oK.set(known.length + ' / ' + toks.length);
        L.say(!known.length ? 'None of these words belong to a topic, so the mix stays at the prior (⅓ each).'
          : alpha.value > 2 ? 'A large α pulls every document towards an <b>even mix</b> of topics.'
          : alpha.value < 0.2 ? 'A small α prefers documents about <b>one</b> topic — the biggest one takes over.'
          : 'LDA sees a document as a <b>mixture</b> of topics: here ' + TOP.map(function (t, k) { return Math.round(th[k] * 100) + '% ' + t.n; }).join(', ') + '.');
      });
    }
  };
})();
