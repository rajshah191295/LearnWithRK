/* LLM track — hands-on live labs, one per lesson id.
 * Engine: LL.renderLab in ../assets/js/player.js. Everything is computed live in the browser:
 * a real BPE tokenizer, real sinusoidal encodings, real softmax attention, a char model trained by
 * gradient descent, TF-IDF retrieval, SVD for LoRA, a top-k router and a Monte-Carlo agent loop. */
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
  var C = { ink: 'var(--text)', muted: 'var(--muted)', line: 'var(--line-strong)', surf: 'var(--surface)',
    red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };

  /* ---------- helpers (same conventions as neural/labs.js) ---------- */
  function el(L, tag, attrs, style, parent) { var e = L.svg(tag, attrs || {}, parent); if (style) e.setAttribute('style', style); return e; }
  function T(L, x, y, s, o, parent) {
    o = o || {};
    var e = el(L, 'text', { x: x, y: y, 'text-anchor': o.a || 'start' },
      'font-size:' + (o.s || 15) + 'px;fill:' + (o.c || C.ink) + ';font-weight:' + (o.w || 500) + (o.mono ? ';font-family:var(--mono)' : ''), parent);
    e.textContent = s; return e;
  }
  function at(e, o) { for (var k in o) e.setAttribute(k, o[k]); return e; }
  function txt(e, s) { if (e.textContent !== String(s)) e.textContent = s; return e; }
  function f(v, d) { return (Math.abs(v) < 1e-12 ? 0 : v).toFixed(d === undefined ? 2 : d).replace('-', '−'); }
  function poly(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function gauss(rnd) { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function softmax(z) { var m = Math.max.apply(null, z), e = z.map(function (v) { return v === -Infinity ? 0 : Math.exp(v - m); }), s = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (v) { return v / s; }); }
  function entropy(p) { return -p.reduce(function (s, v) { return v > 0 ? s + v * Math.log2(v) : s; }, 0); }
  function frame(L, o) {
    var g = el(L, 'g');
    var F = { g: g, o: o,
      sx: function (v) { return o.x + (v - o.x0) / (o.x1 - o.x0) * o.w; },
      sy: function (v) { return o.y + o.h - (v - o.y0) / (o.y1 - o.y0) * o.h; },
      ix: function (px) { return o.x0 + (px - o.x) / o.w * (o.x1 - o.x0); } };
    el(L, 'rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: 6 }, 'fill:var(--surface);fill-opacity:.55;stroke:var(--line)', g);
    (o.xt || []).forEach(function (t) {
      el(L, 'line', { x1: F.sx(t), x2: F.sx(t), y1: o.y, y2: o.y + o.h }, 'stroke:var(--line)', g);
      T(L, F.sx(t), o.y + o.h + 18, o.xf ? o.xf(t) : t, { a: 'middle', s: 14, c: C.muted }, g);
    });
    (o.yt || []).forEach(function (t) {
      el(L, 'line', { x1: o.x, x2: o.x + o.w, y1: F.sy(t), y2: F.sy(t) }, 'stroke:var(--line)', g);
      T(L, o.x - 7, F.sy(t) + 5, o.yf ? o.yf(t) : t, { a: 'end', s: 14, c: C.muted }, g);
    });
    if (o.xl) T(L, o.x + o.w, o.y + o.h + 36, o.xl, { a: 'end', s: 14, c: C.muted }, g);
    if (o.yl) T(L, o.x + 6, o.y - 8, o.yl, { s: 14, c: C.muted }, g);
    return F;
  }
  /* a text box in the side panel */
  function textInput(L, label, value, placeholder) {
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span>';
    var inp = document.createElement('input'); inp.type = 'text'; inp.className = 'lb-in'; inp.value = value; inp.placeholder = placeholder || '';
    inp.setAttribute('spellcheck', 'false'); inp.maxLength = 80;
    w.appendChild(inp); L.panel.appendChild(w);
    inp.addEventListener('input', L.update);
    return inp;
  }
  /* theme colours resolved for canvas drawing */
  function cssVar(n, d) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d; }
  function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join(''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  /* diverging heat map (blue ← neutral → red) drawn into an <image> */
  function heat(L, x, y, w, h) {
    var img = el(L, 'image', { x: x, y: y, width: w, height: h, preserveAspectRatio: 'none' }, 'image-rendering:pixelated');
    el(L, 'rect', { x: x, y: y, width: w, height: h }, 'fill:none;stroke:var(--line-strong)');
    var cv = document.createElement('canvas');
    return function (rows, cols, val, max) {
      cv.width = cols; cv.height = rows;
      var cx = cv.getContext('2d'), im = cx.createImageData(cols, rows), mid = hex(cssVar('--surface', '#ffffff'));
      var R = [211, 38, 31], B = [59, 125, 216];
      for (var i = 0; i < rows; i++) for (var j = 0; j < cols; j++) {
        var v = clamp(val(i, j) / max, -1, 1), t = v >= 0 ? R : B, k = Math.abs(v), o = (i * cols + j) * 4;
        for (var c = 0; c < 3; c++) im.data[o + c] = Math.round(mid[c] + (t[c] - mid[c]) * k);
        im.data[o + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      img.setAttribute('href', cv.toDataURL());
    };
  }

  /* =====================================================================
   * 1. Tokenization — a real byte-pair-encoding tokenizer you train live
   * ===================================================================== */
  var CORPUS = 'the cat sat on the mat. the cats sat on the mats. a lower tower is slower than the newest tower. ' +
    'the newer token is the lowest. the model learns the tokens it sees most often. learning to tokenize text makes the model faster. ' +
    'low lower lowest new newer newest tower towers power powers slow slower slowest the the the token tokens tokenize';
  function bpeTrain(n) {
    var freq = {};
    CORPUS.split(/\s+/).forEach(function (w) { freq['▁' + w] = (freq['▁' + w] || 0) + 1; });
    var words = Object.keys(freq).map(function (w) { return { s: Array.from(w), n: freq[w] }; }), merges = [];
    for (var m = 0; m < n; m++) {
      var pc = {}, best = null, bn = 1;
      words.forEach(function (w) { for (var i = 0; i < w.s.length - 1; i++) { var k = w.s[i] + '\u0000' + w.s[i + 1]; pc[k] = (pc[k] || 0) + w.n; } });
      Object.keys(pc).forEach(function (k) { if (pc[k] > bn) { bn = pc[k]; best = k; } });
      if (!best) break;
      var pr = best.split('\u0000'); merges.push(pr);
      words.forEach(function (w) { w.s = applyMerge(w.s, pr); });
    }
    return merges;
  }
  function applyMerge(s, pr) {
    var out = [];
    for (var i = 0; i < s.length; i++) { if (i < s.length - 1 && s[i] === pr[0] && s[i + 1] === pr[1]) { out.push(pr[0] + pr[1]); i++; } else out.push(s[i]); }
    return out;
  }
  LABS['tokenization'] = {
    title: 'BPEトークナイザーを学習させ、好きな文字を入力しよう',
    goal: '文を入力し、マージ回数を増やしてみましょう。頻出する単語は1つのトークンにまとまり、珍しい単語は細かいまま残ります。',
    h: 250,
    build: function (L) {
      var ALL = bpeTrain(90);
      var inp = textInput(L, '入力テキスト', 'the newest tower is slower. Unbelievable!');
      var nm = L.slider({ label: '学習したBPEマージ', min: 0, max: ALL.length, step: 1, value: 40 });
      var oC = L.out('文字数'), oT = L.out('トークン'), oR = L.out('文字/トークン'), oV = L.out('語彙サイズ');
      var chips = el(L, 'g');
      var mergeT = T(L, 30, 238, '', { s: 14, c: C.muted, mono: true });
      var base = {};
      Array.from(CORPUS.replace(/\s+/g, '')).forEach(function (c) { base[c] = 1; }); base['▁'] = 1;
      var PAL = [C.blue, C.amber, C.purple, C.teal, C.red];
      L.on(function () {
        var merges = ALL.slice(0, nm.value), toks = [];
        inp.value.split(/\s+/).filter(Boolean).forEach(function (w) {
          var s = Array.from('▁' + w);
          merges.forEach(function (pr) { s = applyMerge(s, pr); });
          toks = toks.concat(s);
        });
        chips.innerHTML = '';
        var x = 30, y = 40, rowH = 44;
        toks.forEach(function (t, i) {
          var shown = t.replace(/▁/g, '·');
          var w = Math.max(30, shown.length * 10 + 18);
          if (x + w > 770) { x = 30; y += rowH; }
          if (y > 200) return;
          var col = PAL[i % PAL.length], unk = t.length === 1 && !base[t];
          el(L, 'rect', { x: x, y: y - 24, width: w, height: 34, rx: 8 }, 'fill:' + col + ';fill-opacity:.16;stroke:' + (unk ? C.red : col) + ';stroke-width:' + (unk ? 2.5 : 1.5) + (unk ? ';stroke-dasharray:4 3' : ''), chips);
          T(L, x + w / 2, y - 2, shown, { a: 'middle', s: 16, mono: true, w: 700 }, chips);
          x += w + 6;
        });
        var chars = inp.value.replace(/\s+/g, ' ').trim().length;
        txt(mergeT, merges.length ? '直近のマージ： ' + merges.slice(-4).map(function (p) { return (p[0] + '+' + p[1]).replace(/▁/g, '·'); }).join('   ') : 'まだマージなし：1文字が1トークン');
        oC.set(chars); oT.set(toks.length); oR.set(toks.length ? f(chars / toks.length, 2) : '—', chars / toks.length > 3 ? 'good' : ''); oV.set(Object.keys(base).length + merges.length);
        var rare = inp.value.split(/\s+/).filter(function (w) { return w && CORPUS.indexOf(w.toLowerCase().replace(/[^a-z]/g, '')) === -1; });
        L.say(nm.value === 0 ? 'マージ0回では文字レベルのトークナイザーです。トークン数は多く、語彙は極小です。'
          : '各マージは、学習で最も多く見た隣り合うペアをくっつけます（·は単語の先頭）。 ' +
            (rare.length ? '“' + rare[0] + '」は一度も出てこなかったので、<b>小さな断片</b>のままです — 大文字も小文字とは違うトークンになります。' : 'よく使う単語は1トークンで済むようになりました。'));
      });
    }
  };

  /* =====================================================================
   * 2. Positional encoding — sinusoids, and similarity that depends on distance
   * ===================================================================== */
  LABS['positional-encoding'] = {
    title: '正弦波の位置コードを試そう',
    goal: 'オレンジのマーカーをドラッグして位置を選びます。下のグラフは、他の各位置のコードがそれとどれだけ似ているかを示します。',
    h: 350,
    build: function (L) {
      var d = L.slider({ label: 'モデル幅 d', min: 8, max: 64, step: 8, value: 32 });
      var base = L.select({ label: 'ベース（波長）', options: [[100, '100'], [10000, '10 000']], value: 10000 });
      var oA = L.out('sim(p, p+1)'), oB = L.out('sim(p, p+10)'), oC = L.out('sim(p, p+40)');
      var N = 64, HX = 70, HW = 690;
      var draw = heat(L, HX, 20, HW, 150);
      T(L, HX - 8, 34, '次元0', { a: 'end', s: 14, c: C.muted }); var dl = T(L, HX - 8, 168, '', { a: 'end', s: 14, c: C.muted });
      T(L, HX + HW, 190, '位置 →', { a: 'end', s: 14, c: C.muted });
      var F = frame(L, { x: HX, y: 228, w: HW, h: 90, x0: 0, x1: N - 1, y0: -0.5, y1: 1, xt: [0, 16, 32, 48, 63], yt: [0, 1], yl: '' });
      T(L, HX + 200, 214, '位置pとの類似度（内積 ÷ d/2）', { s: 14, c: C.muted });
      var sp = el(L, 'path', { fill: 'none' }, 'stroke:#9B5FC0;stroke-width:2.5');
      var p = 20;
      var mk = el(L, 'rect', { y: 16, width: 14, height: 302, rx: 4 }, 'fill:#E8962E;fill-opacity:.25;stroke:#E8962E;stroke-width:2.5');
      var mt = T(L, 0, 13, '', { a: 'middle', s: 14, w: 700, c: '#C0761A' });
      var cw = HW / N;
      L.drag(mk, function (x) { p = clamp(Math.floor((x - HX) / cw), 0, N - 1); L.update(); }, { label: '位置：左右の矢印キー', step: cw });
      /* keyboard path (drag stays as a shortcut) */
      var pS = L.slider({ label: '位置 p', min: 0, max: N - 1, step: 1, value: p });
      pS.input.addEventListener('input', function () { p = pS.value; }, true);
      L.on(function () { pS.set(p); });
      L.click(function (x, y) { if (y < 175 && x > HX) { p = clamp(Math.floor((x - HX) / cw), 0, N - 1); L.update(); } });
      function pe(pos, D, B) { var v = []; for (var i = 0; i < D / 2; i++) { var a = pos / Math.pow(B, 2 * i / D); v.push(Math.sin(a), Math.cos(a)); } return v; }
      L.on(function () {
        var D = d.value, B = +base.value, P = [];
        for (var q = 0; q < N; q++) P.push(pe(q, D, B));
        draw(D, N, function (i, j) { return P[j][i]; }, 1);
        txt(dl, '次元' + (D - 1));
        var sim = P.map(function (v) { return v.reduce(function (s, x, k) { return s + x * P[p][k]; }, 0) / (D / 2); });
        at(sp, { d: poly(sim.map(function (v, q) { return [F.sx(q), F.sy(clamp(v, -0.5, 1))]; })) });
        at(mk, { x: HX + p * cw + cw / 2 - 7 }); at(mt, { x: HX + p * cw + cw / 2 }); txt(mt, 'p = ' + p);
        var s = function (k) { return p + k < N ? f(sim[p + k], 2) : '—'; };
        oA.set(s(1), 'good'); oB.set(s(10)); oC.set(s(40));
        L.say('低い次元（上の行）は速く、高い次元はゆっくり波打ちます。時計の針のようなものです。各位置に固有のパターンが生まれ、<b>近い位置は似た形</b>になります。類似度は、pがどこでも距離とともに下がります。' +
          (B === 100 ? ' baseが小さいとどの次元も速く回るので、遠く離れた位置どうしがまた似て見えることがあります。' : ''));
      });
    }
  };

  /* =====================================================================
   * 3. Multi-head attention — real Q·K softmax over a sentence
   * ===================================================================== */
  LABS['multi-head-attention'] = {
    title: '単語をクリックして、各ヘッドの注目先を見よう',
    goal: 'クエリ単語を選んで、ヘッドを切り替えてみましょう。各ヘッドは学習済みの異なる問いかけで、重みは本物のsoftmax(QKᵀ/√d)です。',
    h: 340,
    build: function (L) {
      var W = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'because', 'it', 'was', 'tired'];
      /* features: noun, animate, verb, pronoun, function word, adjective */
      var FE = [[0, 0, 0, 0, 1, 0], [1, 1, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 1]];
      var pe = function (i) { var v = []; [1, 2, 4, 8].forEach(function (w) { v.push(Math.sin(i / w), Math.cos(i / w)); }); return v; };
      var HEADS = {
        prev: { n: '直前の単語', q: function (i) { return pe(i - 1).map(function (x) { return x * 2.4; }); }, k: function (j) { return pe(j); } },
        subj: { n: '誰の話？', q: function (i) { var f = FE[i]; return [f[3] * 3 + f[5] * 2 + f[2] * 1.5, (f[3] + f[5]) * 3.5 + f[2] * 2, 0]; }, k: function (j) { var f = FE[j]; return [f[0], f[1], 0]; } },
        noun: { n: 'その名詞', q: function (i) { var f = FE[i], p = pe(i + 1); return p.map(function (x) { return x * f[4] * 1.6; }).concat([f[4] * 4]); }, k: function (j) { return pe(j).concat([FE[j][0]]); } }
      };
      var head = L.select({ label: 'ヘッド', options: [['prev', '直前'], ['subj', '誰が？'], ['noun', 'その名詞']], value: 'subj' });
      var temp = L.slider({ label: '温度', min: 0.25, max: 3, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2); } });
      var causal = L.check({ label: '因果マスク（GPT：先は見ない）', value: true });
      var oT = L.out('最上位キー'), oW = L.out('重み'), oE = L.out('エントロピー');
      var qi = 7, xs = [], cw = 76, x0 = 22;
      var arcs = el(L, 'g'), bars = el(L, 'g'), chipG = el(L, 'g');
      W.forEach(function (w, j) {
        var x = x0 + j * cw;
        xs.push(x + cw / 2 - 3);
        var r = el(L, 'rect', { x: x, y: 150, width: cw - 6, height: 36, rx: 8 }, '', chipG);
        var t = T(L, x + cw / 2 - 3, 174, w, { a: 'middle', s: 15, w: 700 }, chipG);
        r.style.cursor = t.style.cursor = 'pointer';
        [r, t].forEach(function (e) { e.addEventListener('click', function () { qi = j; L.update(); }); });
        llKey(r, 'q' + j, 'クエリの単語： ' + w, function () { qi = j; L.update(); });
        W[j] = { w: w, r: r, t: t };
      });
      L.on(function () {
        var H = HEADS[head.value], q = H.q(qi), dk = q.length, sc = [];
        for (var j = 0; j < W.length; j++) {
          var k = H.k(j), s = 0; for (var u = 0; u < dk; u++) s += q[u] * (k[u] || 0);
          sc.push(causal.value && j > qi ? -Infinity : s / Math.sqrt(dk) / temp.value);
        }
        var p = softmax(sc), best = 0;
        p.forEach(function (v, j) { if (v > p[best]) best = j; });
        arcs.innerHTML = ''; bars.innerHTML = '';
        W.forEach(function (o, j) {
          var masked = sc[j] === -Infinity;
          o.r.setAttribute('style', 'stroke-width:2;fill:' + (j === qi ? '#E8962E' : 'var(--surface)') + ';stroke:' + (j === qi ? '#E8962E' : masked ? 'var(--line)' : 'var(--line-strong)') + ';cursor:pointer');
          o.t.style.fill = j === qi ? '#fff' : masked ? C.muted : C.ink;
          if (p[j] > 0.01 && j !== qi) {
            var x1 = xs[qi], x2 = xs[j], h = Math.min(160, 20 + Math.abs(x2 - x1) * 0.3);
            el(L, 'path', { d: 'M ' + x1 + ' 148 Q ' + (x1 + x2) / 2 + ' ' + (148 - h * 1.6 + 30) + ' ' + x2 + ' 148', fill: 'none' }, 'stroke:#9B5FC0;stroke-linecap:round;stroke-width:' + (1 + p[j] * 14) + ';opacity:' + (0.25 + p[j] * 0.75), arcs);
          }
          var bh = p[j] * 110;
          el(L, 'rect', { x: xs[j] - 22, y: 205, width: 44, height: Math.max(masked ? 0 : 1.5, bh), rx: 4 }, 'fill:' + (j === best ? '#9B5FC0' : '#3B7DD8') + ';fill-opacity:' + (j === best ? 1 : 0.55), bars);
          T(L, xs[j], 335, masked ? 'マスク' : f(p[j] * 100, 0) + '%', { a: 'middle', s: 14, mono: true, c: masked ? C.muted : C.ink, w: j === best ? 800 : 500 }, bars);
        });
        oT.set(W[best].w, 'good'); oW.set(f(p[best] * 100, 0) + '%'); oE.set(f(entropy(p), 2) + ' ビット');
        var msg = {
          prev: 'このヘッドのクエリは単語の<b>直前の位置</b>なので、前のトークンをコピーします — 実際のモデルでも見られるパターンです。',
          subj: W[qi].w === 'it' || W[qi].w === 'tired' ? '代名詞や形容詞は「どの生き物の名詞？」と問います — だから「' + W[qi].w + '」は mat ではなく<b>cat</b>にアテンションします。' : 'このクエリには問うことがあまりないので、重みが広がります（エントロピーが高い）。',
          noun: '機能語は<b>後に続く名詞</b>を求めます — 「the」や「on」を試してみましょう' + (causal.value ? ' （causalマスクをオフに：名詞は先にあります！）' : '') + '.'
        }[head.value];
        L.say(msg + (temp.value > 1.5 ? ' 温度が高いとsoftmaxが平らになります。' : temp.value < 0.5 ? ' 温度が低いと1つの勝者に鋭く絞られます。' : ''));
      });
    }
  };

  /* =====================================================================
   * 4. Transformer block — residuals and LayerNorm through depth (real forward + backward)
   * ===================================================================== */
  LABS['transformer-block'] = {
    title: 'ブロックを積む：残差とLayerNormが重要な理由',
    goal: '残差接続とLayerNormをオン／オフし、深さを増やして、信号（青）と勾配（赤）の変化を見てみましょう。',
    h: 340,
    build: function (L) {
      var depth = L.slider({ label: 'ブロック数', min: 2, max: 48, step: 1, value: 24 });
      var gain = L.slider({ label: '重みのゲイン', min: 0.6, max: 2, step: 0.05, value: 1, fmt: function (v) { return '×' + v.toFixed(2); } });
      var res = L.check({ label: '残差接続 x + F(x)', value: true });
      var ln = L.check({ label: 'Pre-LayerNorm', value: true });
      var oA = L.out('出力サイズ'), oG = L.out('ブロック1での勾配'), oV = L.out('判定');
      var D = 48, S = 8, rnd = L.rand(9), W1 = [], W2 = [], X0 = [], G0 = [];
      var mat = function () { var m = new Float64Array(D * D); for (var k = 0; k < D * D; k++) m[k] = gauss(rnd) / Math.sqrt(D); return m; };
      for (var l = 0; l < 48; l++) { W1.push(mat()); W2.push(mat()); }
      for (var s = 0; s < S; s++) { var a = [], b = []; for (var k = 0; k < D; k++) { a.push(gauss(rnd)); b.push(gauss(rnd)); } X0.push(a); G0.push(b); }
      var mv = function (M, x, g, tr) { var y = new Array(D); for (var i = 0; i < D; i++) { var acc = 0; for (var j = 0; j < D; j++) acc += (tr ? M[j * D + i] : M[i * D + j]) * x[j]; y[i] = acc * g; } return y; };
      var rms = function (v) { var s = 0; v.forEach(function (x) { s += x * x; }); return Math.sqrt(s / v.length); };
      var F = frame(L, { x: 70, y: 30, w: 700, h: 260, x0: 0, x1: 48, y0: -6, y1: 4, xt: [0, 12, 24, 36, 48], yt: [-6, -3, 0, 3], yf: function (t) { return '10^' + t; }, xl: 'ブロック', yl: 'RMSサイズ（対数スケール）' });
      el(L, 'rect', { x: 70, y: F.sy(1), width: 700, height: F.sy(-1) - F.sy(1) }, 'fill:#2E9E4F;fill-opacity:.07');
      var pa = el(L, 'path', { fill: 'none' }, 'stroke:#3B7DD8;stroke-width:3');
      var pg = el(L, 'path', { fill: 'none' }, 'stroke:#D3261F;stroke-width:3;stroke-dasharray:8 5');
      el(L, 'rect', { x: 90, y: 40, width: 16, height: 6, rx: 3 }, 'fill:#3B7DD8'); T(L, 112, 48, '活性', { s: 14, w: 700 });
      el(L, 'rect', { x: 220, y: 40, width: 16, height: 6, rx: 3 }, 'fill:#D3261F'); T(L, 242, 48, '勾配', { s: 14, w: 700 });
      L.on(function () {
        var n = depth.value, g = gain.value, actR = [], grdR = [];
        var tapes = X0.map(function (x0) {
          var x = x0.slice(), tape = [];
          for (var l = 0; l < n; l++) {
            var mu = 0, sd = 0, xn = x;
            if (ln.value) { x.forEach(function (v) { mu += v; }); mu /= D; x.forEach(function (v) { sd += (v - mu) * (v - mu); }); sd = Math.sqrt(sd / D + 1e-12); xn = x.map(function (v) { return (v - mu) / sd; }); }
            var h = mv(W1[l], xn, g), r = h.map(function (v) { return v > 0 ? v : 0; }), fo = mv(W2[l], r, g);
            tape.push({ x: x, xn: xn, h: h, sd: sd });
            x = res.value ? x.map(function (v, i) { return v + fo[i]; }) : fo;
          }
          tape.push({ x: x });
          return tape;
        });
        for (var l = 0; l <= n; l++) actR.push(tapes.reduce(function (s, t) { return s + rms(t[l].x); }, 0) / S);
        var grads = []; for (l = 0; l <= n; l++) grads.push(0);
        tapes.forEach(function (tape, si) {
          var dy = G0[si].slice(); grads[n] += rms(dy) / S;
          for (var l = n - 1; l >= 0; l--) {
            var t = tape[l], dr = mv(W2[l], dy, g, true), dh = dr.map(function (v, i) { return t.h[i] > 0 ? v : 0; }), dxn = mv(W1[l], dh, g, true), dx = dxn;
            if (ln.value) {
              var m1 = 0, m2 = 0; dxn.forEach(function (v, i) { m1 += v; m2 += v * t.xn[i]; }); m1 /= D; m2 /= D;
              dx = dxn.map(function (v, i) { return (v - m1 - t.xn[i] * m2) / t.sd; });
            }
            dy = res.value ? dy.map(function (v, i) { return v + dx[i]; }) : dx;
            grads[l] += rms(dy) / S;
          }
        });
        var lg = function (v) { return clamp(Math.log10(v + 1e-30), -6, 4); };
        at(pa, { d: poly(actR.map(function (v, l) { return [F.sx(l), F.sy(lg(v))]; })) });
        at(pg, { d: poly(grads.map(function (v, l) { return [F.sx(l), F.sy(lg(v))]; })) });
        var A = actR[n], G = grads[0] / grads[n];
        var fmt = function (v) { return v < 0.01 || v > 999 ? v.toExponential(1) : f(v, 2); };
        var badA = A < 0.01 || A > 100, badG = G < 0.01 || G > 100;
        oA.set(fmt(A), badA ? 'bad' : 'good'); oG.set('×' + fmt(G), badG ? 'bad' : 'good');
        oV.set(badA || badG ? (A < 0.01 || G < 0.01 ? '消失' : '爆発') : '学習可能', badA || badG ? 'bad' : 'good');
        L.say(!res.value ? '残差経路がないと、どのブロックも信号を重みに通すしかないので、信号は ' + (A < 1 ? '<b>縮む</b>' : '<b>膨らむ</b>') + ' 一方です（ブロックを重ねるごと）。ブロック1での勾配は×' + fmt(G) + '.'
          : !ln.value ? '残差は勾配の通り道を保ちますが、LayerNormがないと各ブロックが値を足し続け、活性化は深さとともに<b>増大</b>し続けます。'
            : '残差 + pre-LayerNorm：勾配はほぼそのままブロック1に届きます（×' + fmt(G) + '）。通るブロック数が ' + n + ' でも同じです。だから100層のTransformerが学習できるのです。');
      });
    }
  };

  /* =====================================================================
   * 5. Next-token generation — a real n-gram model you drive token by token
   * ===================================================================== */
  var STORY = ('the cat sat on the mat . the cat ate the fish . the dog sat on the rug . the dog chased the cat . ' +
    'a cat sat on a hat . the bird sang on the tree . the dog ate the bone . the cat chased the bird . ' +
    'the bird sat on the cat . a dog sang to the bird . the cat sat on the dog .').split(' ');
  function ngram(order) {
    var M = {};
    for (var i = 0; i < STORY.length - 1; i++) {
      var ctx = order === 3 && i > 0 ? STORY[i - 1] + ' ' + STORY[i] : STORY[i];
      M[ctx] = M[ctx] || {}; M[ctx][STORY[i + 1]] = (M[ctx][STORY[i + 1]] || 0) + 1;
      if (order === 3) { M[STORY[i]] = M[STORY[i]] || {}; M[STORY[i]][STORY[i + 1]] = (M[STORY[i]][STORY[i + 1]] || 0) + 1; }
    }
    return M;
  }
  LABS['next-token'] = {
    title: 'デコーダになってみよう：次のトークンを選ぶ',
    goal: '候補のバーをクリックして追加するか、「貪欲」／「サンプル」に任せましょう。モデルは小さなコーパスから数え上げた本物のn-gramです。',
    h: 340,
    build: function (L) {
      var order = L.select({ label: 'モデルが見るコンテキスト', options: [[2, '1語（バイグラム）'], [3, '2語（トライグラム）']], value: 2 });
      var oN = L.out('トークン'), oP = L.out('P(直前の選択)'), oX = L.out('パープレキシティ');
      var seq = ['the'], probs = [], rnd = L.rand(4);
      var sentence = el(L, 'g'), bars = el(L, 'g');
      T(L, 30, 120, '次のトークンの確率（クリックして選択）：', { s: 14, c: C.muted });
      function dist() {
        var M = ngram(+order.value), last = seq[seq.length - 1], two = seq.length > 1 ? seq[seq.length - 2] + ' ' + last : null;
        var c = (+order.value === 3 && two && M[two]) ? M[two] : M[last] || {};
        var tot = 0; for (var k in c) tot += c[k];
        return Object.keys(c).map(function (k) { return [k, c[k] / tot]; }).sort(function (a, b) { return b[1] - a[1]; });
      }
      function pick(w, p) { if (seq.length >= 24) return; seq.push(w); probs.push(p); L.update(); }
      L.button('貪欲法', function () { var d = dist(); if (d.length) pick(d[0][0], d[0][1]); }, { primary: true });
      L.button('サンプル', function () { var d = dist(), r = rnd(), a = 0; for (var i = 0; i < d.length; i++) { a += d[i][1]; if (r <= a) { pick(d[i][0], d[i][1]); return; } } });
      L.button('元に戻す', function () { if (seq.length > 1) { seq.pop(); probs.pop(); L.update(); } });
      L.button('リセット', function () { seq = ['the']; probs = []; L.update(); });
      var loopTrap = false;
      L.on(function () {
        sentence.innerHTML = '';
        var x = 30, y = 50;
        seq.forEach(function (w, i) {
          var wd = w.length * 10 + 20;
          if (x + wd > 770) { x = 30; y += 38; }
          el(L, 'rect', { x: x, y: y - 22, width: wd, height: 32, rx: 7 }, 'fill:' + (i === seq.length - 1 ? '#E8962E' : 'var(--surface)') + ';stroke:var(--line-strong)', sentence);
          T(L, x + wd / 2, y, w, { a: 'middle', s: 15, mono: true, w: 700, c: i === seq.length - 1 ? '#fff' : C.ink }, sentence);
          x += wd + 5;
        });
        var d = dist().slice(0, 6);
        bars.innerHTML = '';
        d.forEach(function (o, i) {
          var y0 = 135 + i * 32, g = el(L, 'g', {}, 'cursor:pointer', bars);
          el(L, 'rect', { x: 30, y: y0, width: 740, height: 28, rx: 6 }, 'fill:transparent', g);
          T(L, 120, y0 + 20, o[0], { a: 'end', s: 15, mono: true, w: 700 }, g);
          el(L, 'rect', { x: 132, y: y0 + 4, width: Math.max(3, o[1] * 520), height: 20, rx: 4 }, 'fill:' + (i === 0 ? '#9B5FC0' : '#3B7DD8') + ';fill-opacity:' + (i === 0 ? 1 : 0.6), g);
          T(L, 140 + Math.max(3, o[1] * 520), y0 + 20, f(o[1] * 100, 0) + '%', { s: 14, mono: true }, g);
          g.addEventListener('click', function () { pick(o[0], o[1]); });
          llKey(g, 'nx' + i, '選ぶ： ' + o[0], function () { pick(o[0], o[1]); });
        });
        if (!d.length) T(L, 30, 160, '学習で続きを見たことがない — モデルは行き詰まり', { s: 15, c: C.red, w: 700 }, bars);
        var lp = probs.reduce(function (s, p) { return s + Math.log(p); }, 0);
        var ppl = probs.length ? Math.exp(-lp / probs.length) : 0;
        oN.set(seq.length); oP.set(probs.length ? f(probs[probs.length - 1] * 100, 0) + '%' : '—'); oX.set(probs.length ? f(ppl, 2) : '—', ppl && ppl < 2 ? 'good' : '');
        var s = seq.join(' ');
        loopTrap = seq.length > 8 && s.slice(-20).length && s.split(seq.slice(-4).join(' ')).length > 2;
        L.say(loopTrap ? '貪欲デコーディングが<b>ループ</b>に陥りました — 常にトップのトークンを選ぶと同じことを繰り返します。サンプリングでこの循環を断てます。'
          : +order.value === 3 ? '2語のコンテキストがあると選択肢は絞られます。モデルはより確信を持てます（パープレキシティが低い）が、見たものの繰り返ししかできません。'
            : 'LLMはまさにこれを1トークンずつ行います。すべての候補をスコア化し、スコアを確率に変換して1つ選び、追加して、繰り返します。');
      });
    }
  };

  /* =====================================================================
   * 6. Sampling — temperature, top-k, top-p on one distribution
   * ===================================================================== */
  LABS['sampling'] = {
    title: '温度、top-k、top-pを調整しよう',
    goal: 'プロンプト：「The weather today is …」。つまみを動かし、「サンプル 200」を押すと、モデルが実際に何と言うか確かめられます。',
    h: 350,
    build: function (L) {
      var V = [['sunny', 3.2], ['cloudy', 2.6], ['rainy', 2.3], ['warm', 1.9], ['cold', 1.7], ['nice', 1.5], ['perfect', 0.8], ['purple', -0.5], ['banana', -1.5], ['quantum', -2.2]];
      var Tm = L.slider({ label: '温度', min: 0.1, max: 2.5, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2); } });
      var K = L.slider({ label: 'Top-k', min: 1, max: 10, step: 1, value: 10 });
      var P = L.slider({ label: 'Top-p（nucleus）', min: 0.1, max: 1, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2); } });
      var oC = L.out('候補'), oE = L.out('エントロピー'), oN = L.out('P(ナンセンス)');
      var rnd = L.rand(12), counts = null;
      L.button('サンプル 200', function () {
        var p = dist(); counts = p.map(function () { return 0; });
        for (var n = 0; n < 200; n++) { var r = rnd(), a = 0; for (var i = 0; i < p.length; i++) { a += p[i]; if (r <= a) { counts[i]++; break; } } }
        L.update();
      }, { primary: true });
      L.button('明確', function () { counts = null; L.update(); });
      function dist() {
        var p = softmax(V.map(function (v) { return v[1] / Tm.value; }));
        var idx = p.map(function (v, i) { return i; }).sort(function (a, b) { return p[b] - p[a]; }), keep = {}, cum = 0;
        idx.forEach(function (i, r) { if (r < K.value && cum < P.value - 1e-9) { keep[i] = 1; cum += p[i]; } });
        var s = 0; p.forEach(function (v, i) { if (keep[i]) s += v; });
        return p.map(function (v, i) { return keep[i] ? v / s : 0; });
      }
      var rows = el(L, 'g');
      T(L, 130, 22, '確率', { s: 14, c: C.muted }); T(L, 600, 22, 'サンプル（200回中）', { s: 14, c: C.muted });
      var lastKey = '';
      L.on(function () {
        var key = Tm.value + '/' + K.value + '/' + P.value;
        if (key !== lastKey) { counts = null; lastKey = key; }
        var base = softmax(V.map(function (v) { return v[1]; })), p = dist();
        rows.innerHTML = '';
        V.forEach(function (v, i) {
          var y = 34 + i * 31, cut = p[i] === 0;
          T(L, 120, y + 19, v[0], { a: 'end', s: 15, mono: true, w: 700, c: cut ? C.muted : C.ink }, rows);
          el(L, 'rect', { x: 130, y: y + 4, width: Math.max(2, base[i] * 420), height: 22, rx: 4 }, 'fill:none;stroke:var(--line-strong);stroke-dasharray:3 3', rows);
          if (!cut) el(L, 'rect', { x: 130, y: y + 4, width: Math.max(2, Math.min(1, p[i]) * 420), height: 22, rx: 4 }, 'fill:' + (i >= 7 ? '#D3261F' : '#3B7DD8'), rows);
          T(L, 136 + Math.max(2, Math.min(1, cut ? base[i] : p[i]) * 420), y + 20, cut ? '除外' : f(p[i] * 100, 1) + '%', { s: 14, mono: true, c: cut ? C.muted : C.ink }, rows);
          if (counts) {
            el(L, 'rect', { x: 600, y: y + 4, width: Math.max(counts[i] ? 2 : 0, counts[i] / 200 * 170), height: 22, rx: 4 }, 'fill:#9B5FC0', rows);
            T(L, 606 + counts[i] / 200 * 170, y + 20, counts[i], { s: 14, mono: true }, rows);
          }
        });
        var n = p.filter(function (v) { return v > 0; }).length, nons = p[7] + p[8] + p[9];
        oC.set(n); oE.set(f(entropy(p), 2) + ' ビット'); oN.set(f(nons * 100, 1) + '%', nons > 0.01 ? 'bad' : 'good');
        L.say(Tm.value < 0.4 ? '低い温度では最上位のトークンが支配的になり、ほぼ<b>貪欲</b>です。安全ですが繰り返しが多くなります。'
          : nons > 0.01 ? 'この設定では「purple」や「banana」のような無意味な語が<b>' + f(nons * 100, 1) + '%</b>になります — おかしな出力はここから生まれます。Top-p 0.9やtop-k 5で裾を切り落とせます。'
            : '破線の輪郭 = 生のモデル、青 = 実際にサンプリングする分布。温度は形を変え、top-k/top-pは裾を切って再正規化します。');
      });
    }
  };

  /* =====================================================================
   * 7. How an LLM is trained — a character model learning by gradient descent
   * ===================================================================== */
  LABS['llm-training'] = {
    title: '小さな言語モデルを事前学習しよう',
    goal: '「学習」を押してください。文字レベルのモデルが、勾配降下法で次の文字の確率を学びます。損失が下がり、サンプルが良くなる様子を見ましょう。',
    h: 340,
    build: function (L) {
      var TXT = 'to be or not to be that is the question. the rain in spain stays mainly in the plain. ' +
        'a stitch in time saves nine. the early bird gets the worm. practice makes perfect. to see is to believe. ' +
        'the cat and the hat sat on the mat. better late than never. time is money. learning never ends.';
      var chars = Array.from(new Set(TXT.split(''))).sort(), V = chars.length, ix = {};
      chars.forEach(function (c, i) { ix[c] = i; });
      var N = [], tot = 0;
      for (var i = 0; i < V; i++) { N.push(new Float64Array(V)); }
      for (i = 0; i < TXT.length - 1; i++) { N[ix[TXT[i]]][ix[TXT[i + 1]]]++; tot++; }
      var rowN = N.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); });
      var Hmin = 0; N.forEach(function (r, a) { r.forEach(function (c) { if (c) Hmin -= c * Math.log(c / rowN[a]); }); }); Hmin /= tot;
      var lr = L.slider({ label: '学習率', min: 1, max: 100, step: 1, value: 30 });
      var oS = L.out('ステップ関数'), oL = L.out('損失'), oP = L.out('パープレキシティ');
      var Wt, hist, step, running = false, rnd;
      function reset() { Wt = []; for (var a = 0; a < V; a++) Wt.push(new Float64Array(V)); hist = [lossNow()]; step = 0; rnd = L.rand(3); }
      function probs(a) { return softmax(Array.from(Wt[a])); }
      function lossNow() {
        var l = 0; if (!Wt) return Math.log(V);
        for (var a = 0; a < V; a++) { if (!rowN[a]) continue; var p = probs(a); for (var b = 0; b < V; b++) if (N[a][b]) l -= N[a][b] * Math.log(p[b]); }
        return l / tot;
      }
      function train() {
        for (var a = 0; a < V; a++) {
          if (!rowN[a]) continue;
          var p = probs(a);
          for (var b = 0; b < V; b++) Wt[a][b] -= lr.value * (rowN[a] * p[b] - N[a][b]) / tot;
        }
        step++; hist.push(lossNow());
      }
      reset();
      var F = frame(L, { x: 60, y: 30, w: 400, h: 190, x0: 0, x1: 300, y0: 0, y1: 3.5, xt: [0, 100, 200, 300], yt: [0, 1, 2, 3], xl: '学習ステップ', yl: '損失（クロスエントロピー、nats）' });
      el(L, 'line', { x1: F.sx(0), x2: F.sx(300), y1: F.sy(Hmin), y2: F.sy(Hmin) }, 'stroke:#2E9E4F;stroke-width:2;stroke-dasharray:6 4');
      T(L, F.sx(300) - 4, F.sy(Hmin) - 6, '理論上の最小 ' + f(Hmin, 2), { a: 'end', s: 14, c: C.green, w: 700 });
      var cur = el(L, 'path', { fill: 'none' }, 'stroke:#D3261F;stroke-width:2.5');
      var draw = heat(L, 540, 30, 190, 190);
      T(L, 635, 22, 'P(次の文字 | 文字)', { a: 'middle', s: 14, c: C.muted });
      T(L, 30, 268, 'サンプル：', { s: 14, c: C.muted, w: 700 });
      var s1 = T(L, 30, 294, '', { s: 15, mono: true }), s2 = T(L, 30, 318, '', { s: 15, mono: true });
      var runB = L.button('学習', function () { if (step >= 300) reset(); running = !running; }, { primary: true });
      L.button('リセット', function () { running = false; reset(); L.update(); });
      L.loop(function () {
        runB.textContent = running ? '間を置く' : step >= 300 ? '最初から' : '学習';
        if (!running) return;
        if (step >= 300) { running = false; return; }
        for (var k = 0; k < 3; k++) train();
        L.update();
      });
      L.on(function () {
        at(cur, { d: poly(hist.map(function (v, k) { return [F.sx(k), F.sy(clamp(v, 0, 3.5))]; })) });
        draw(V, V, function (a, b) { return rowN[a] ? probs(a)[b] : 0; }, 0.5);
        var r = L.rand(step + 1), c = 't', out = 't';
        for (var k = 0; k < 110; k++) { var p = probs(ix[c]), u = r(), acc = 0, b = 0; for (; b < V - 1; b++) { acc += p[b]; if (u <= acc) break; } c = chars[b]; out += c; }
        txt(s1, out.slice(0, 66)); txt(s2, out.slice(66, 110));
        var l = hist[hist.length - 1];
        oS.set(step); oL.set(f(l, 3), l - Hmin < 0.1 ? 'good' : ''); oP.set(f(Math.exp(l), 1));
        L.say(step === 0 ? '学習前は、どの文字も同じ確率です（損失 = ln ' + V + ' = ' + f(Math.log(V), 2) + '）。なのでサンプルはノイズです。<b>Train</b>を押しましょう。'
          : l - Hmin < 0.1 ? '1文字の文脈でできる最善に近づきました。実際のLLMは数千トークンの文脈と数十億の重みを使います — 損失も勾配降下法も同じです。'
            : 'ステップ ' + step + '：モデルは「th」や「e 」のようなよく出るペアを覚えました。サンプルが英語らしく見え始めます。');
      });
    }
  };

  /* =====================================================================
   * 8. RAG — retrieve with TF-IDF, then build the prompt
   * ===================================================================== */
  LABS['rag'] = {
    title: '検索してから生成する',
    goal: '質問を選ぶか入力してください。リトリーバーが見つける文書と、LLMが受け取るプロンプトが見られます。「Can I get my money back?」を試してみましょう。',
    h: 350,
    build: function (L) {
      var DOCS = [
        ['Refunds', 'You can return any item within 30 days for a full refund.'],
        ['配送', 'Orders ship within 2 business days; express delivery costs extra.'],
        ['保証', 'Electronics carry a one-year warranty against defects.'],
        ['サポート時間', 'Our help desk is open 9am to 6pm, Monday to Friday.'],
        ['パスワード', 'Reset your password from the account settings page.'],
        ['ギフトカード', 'Gift cards never expire and cannot be exchanged for cash.']];
      var GROUPS = { refund: 'refund refunds return returns returned money reimburse', defect: 'warranty defect defects broke broken faulty repair laptop phone electronics',
        hours: 'hours open opening closed desk support', ship: 'shipping ship ships delivery deliver arrive arrives order orders',
        login: 'password passwords login reset locked account', gift: 'gift card cards voucher expire' };
      var CONCEPT = {}; Object.keys(GROUPS).forEach(function (g) { GROUPS[g].split(' ').forEach(function (w) { CONCEPT[w] = '#' + g; }); });
      var STOP = 'a an the i my is are to do can for of on in your you our any from and be it what how when where get after me have has with'.split(' ');
      var Q = L.select({ label: '質問', options: [[0, '返品期間は？'], [1, 'ヘルプデスクの営業時間は？'], [2, 'ノートPCが故障'], [3, '返金は？'], [4, 'カスタム']], value: 0 });
      var QS = ['How many days do I have to return something?', 'When is the help desk open?', 'My laptop broke after 3 months', 'Can I get my money back?'];
      var custom = textInput(L, 'カスタム質問', 'How fast will my order arrive?');
      var sem = L.check({ label: 'セマンティック埋め込み（同義語を理解）', value: false });
      var K = L.slider({ label: '上位k件の文書', min: 1, max: 3, step: 1, value: 2 });
      var oB = L.out('最良の一致'), oS = L.out('スコア'), oT = L.out('プロンプトのトークン数');
      function terms(s) {
        var out = [];
        s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).forEach(function (w) {
          if (!w || STOP.indexOf(w) !== -1) return;
          var st = w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w;
          out.push(st);
          if (sem.value && CONCEPT[w]) out.push(CONCEPT[w], CONCEPT[w]);
        });
        return out;
      }
      var rows = el(L, 'g'), prompt = el(L, 'g');
      L.on(function () {
        var q = +Q.value === 4 ? custom.value : QS[+Q.value];
        var docsT = DOCS.map(function (d) { return terms(d[0] + ' ' + d[1]); }), qT = terms(q), df = {};
        docsT.forEach(function (t) { Array.from(new Set(t)).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
        var vec = function (t) { var v = {}; t.forEach(function (w) { v[w] = (v[w] || 0) + 1; }); Object.keys(v).forEach(function (w) { v[w] *= Math.log(1 + DOCS.length / (df[w] || 0.5)); }); return v; };
        var cos = function (a, b) { var d = 0, na = 0, nb = 0; for (var k in a) { na += a[k] * a[k]; if (b[k]) d += a[k] * b[k]; } for (k in b) nb += b[k] * b[k]; return na && nb ? d / Math.sqrt(na * nb) : 0; };
        var qv = vec(qT), sc = docsT.map(function (t) { return cos(qv, vec(t)); });
        var order = sc.map(function (v, i) { return i; }).sort(function (a, b) { return sc[b] - sc[a]; });
        var top = order.slice(0, K.value).filter(function (i) { return sc[i] > 0.01; });
        rows.innerHTML = ''; prompt.innerHTML = '';
        T(L, 20, 22, 'クエリ: “' + (q.length > 70 ? q.slice(0, 70) + '…' : q) + '”', { s: 15, w: 700 }, rows);
        DOCS.forEach(function (d, i) {
          var y = 38 + i * 30, hit = top.indexOf(i) !== -1;
          el(L, 'rect', { x: 20, y: y, width: 450, height: 26, rx: 6 }, 'fill:' + (hit ? '#2E9E4F' : 'var(--surface)') + ';fill-opacity:' + (hit ? 0.14 : 1) + ';stroke:' + (hit ? '#2E9E4F' : 'var(--line)'), rows);
          T(L, 30, y + 18, d[0], { s: 14, w: 700, c: hit ? C.green : C.ink }, rows);
          el(L, 'rect', { x: 160, y: y + 6, width: Math.max(2, sc[i] * 240), height: 14, rx: 3 }, 'fill:' + (hit ? '#2E9E4F' : '#3B7DD8') + ';fill-opacity:' + (hit ? 1 : 0.5), rows);
          T(L, 166 + Math.max(2, sc[i] * 240), y + 18, f(sc[i], 2), { s: 14, mono: true }, rows);
        });
        el(L, 'rect', { x: 490, y: 34, width: 290, height: 300, rx: 10 }, 'fill:var(--surface);stroke:var(--line-strong)', prompt);
        T(L, 502, 56, 'LLMに送るプロンプト', { s: 14, w: 700, c: C.muted }, prompt);
        var lines = ['コンテキストだけを使って回答してください。', 'コンテキスト：'];
        if (top.length) top.forEach(function (i) { lines.push('[' + DOCS[i][0] + '] ' + DOCS[i][1]); }); else lines.push('（関連するものは見つかりませんでした）');
        lines.push('質問: ' + q);
        var y = 80, words = 0;
        lines.forEach(function (ln, li) {
          var parts = ln.split(' '), cur = '';
          words += parts.length;
          parts.forEach(function (w) {
            if ((cur + ' ' + w).length > 31) { if (y < 326) T(L, 502, y, cur, { s: 14, mono: true, c: li === 1 || li === lines.length - 1 ? C.ink : li === 0 ? C.muted : top.length ? C.green : C.red }, prompt); y += 19; cur = w; }
            else cur = cur ? cur + ' ' + w : w;
          });
          if (y < 326) T(L, 502, y, cur, { s: 14, mono: true, c: li === 1 || li === lines.length - 1 ? C.ink : li === 0 ? C.muted : top.length ? C.green : C.red }, prompt);
          y += li === 0 ? 24 : 21;
        });
        var best = order[0];
        oB.set(sc[best] > 0.01 ? DOCS[best][0] : 'none', sc[best] > 0.01 ? 'good' : 'bad'); oS.set(f(sc[best], 2)); oT.set('≈' + Math.round(words * 1.3));
        L.say(!top.length ? '質問と単語を共有する文書がないため、LLM には<b>根拠がありません</b>。推測（ハルシネーション）するしかありません。' + (sem.value ? '' : ' <b>セマンティック埋め込み</b>をオンにしましょう。')
          : sem.value ? 'セマンティックマッチングは、同じ意味の言葉を結び付けます（money ↔ refund、broke ↔ defect）。実際のシステムは密な埋め込みベクトルでこれを行います。'
            : 'キーワード検索は、質問が文書と同じ言葉を使っているときに機能します。検索したテキストはプロンプトに貼り付けられるため、回答は<b>根拠に基づいた</b>ものになります。');
      });
    }
  };

  /* =====================================================================
   * 9. LoRA — low-rank update: parameter count vs approximation error (real SVD)
   * ===================================================================== */
  LABS['lora'] = {
    title: 'LoRAのランクを選ぼう',
    goal: '目標のファインチューニング更新ΔW（左）は、ほぼ低ランクです。ランクrを上げると、それを捉えるのに何個のパラメータが必要でしょうか？',
    h: 330,
    build: function (L) {
      var r = L.slider({ label: 'ランク r', min: 1, max: 16, step: 1, value: 2 });
      var dSel = L.select({ label: '層の幅 d（実モデル）', options: [[1024, '1024'], [4096, '4096'], [8192, '8192']], value: 4096 });
      var oP = L.out('層あたりの学習可能数'), oF = L.out('vs full fine-tune'), oE = L.out('捉えた更新');
      var n = 24, rnd = L.rand(21), M = [], k;
      for (var i = 0; i < n; i++) M.push(new Float64Array(n));
      [[1.0], [0.6], [0.35]].forEach(function (s) {
        var u = [], v = []; for (var k = 0; k < n; k++) { u.push(gauss(rnd)); v.push(gauss(rnd)); }
        for (i = 0; i < n; i++) for (var j = 0; j < n; j++) M[i][j] += s[0] * u[i] * v[j] / 4;
      });
      for (i = 0; i < n; i++) for (var j = 0; j < n; j++) M[i][j] += gauss(rnd) * 0.06;
      /* SVD via power iteration with deflation */
      var R = M.map(function (row) { return Float64Array.from(row); }), comps = [];
      for (var c = 0; c < n; c++) {
        var v = []; for (k = 0; k < n; k++) v.push(gauss(rnd));
        for (var it = 0; it < 80; it++) {
          var u = R.map(function (row) { return row.reduce(function (s, x, j) { return s + x * v[j]; }, 0); });
          var w = v.map(function (_, j) { return R.reduce(function (s, row, i2) { return s + row[j] * u[i2]; }, 0); });
          var nw = Math.hypot.apply(null, w) || 1; v = w.map(function (x) { return x / nw; });
        }
        u = R.map(function (row) { return row.reduce(function (s, x, j) { return s + x * v[j]; }, 0); });
        var sg = Math.hypot.apply(null, u) || 1e-12; u = u.map(function (x) { return x / sg; });
        comps.push({ s: sg, u: u, v: v });
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) R[i][j] -= sg * u[i] * v[j];
      }
      var totE = comps.reduce(function (s, q) { return s + q.s * q.s; }, 0);
      var mx = 0; M.forEach(function (row) { row.forEach(function (x) { mx = Math.max(mx, Math.abs(x)); }); });
      var h1 = heat(L, 30, 40, 180, 180), h2 = heat(L, 250, 40, 180, 180), h3 = heat(L, 470, 40, 180, 180);
      T(L, 120, 30, '目標 ΔW', { a: 'middle', s: 15, w: 700 }); var t2 = T(L, 340, 30, '', { a: 'middle', s: 15, w: 700 }); T(L, 560, 30, '捉えきれていない部分', { a: 'middle', s: 15, w: 700 });
      T(L, 230, 136, '≈', { a: 'middle', s: 22, w: 700 }); T(L, 450, 136, '+', { a: 'middle', s: 22, w: 700 });
      /* singular value spectrum */
      var F = frame(L, { x: 690, y: 40, w: 90, h: 180, x0: 0, x1: 10, y0: 0, y1: 1, xt: [], yt: [] });
      T(L, 735, 30, 'σ スペクトル', { a: 'middle', s: 14, c: C.muted });
      var spec = el(L, 'g');
      var pBar = el(L, 'g');
      L.on(function () {
        var rr = r.value, A = [];
        for (i = 0; i < n; i++) { A.push(new Float64Array(n)); for (j = 0; j < n; j++) for (var q = 0; q < Math.min(rr, n); q++) A[i][j] += comps[q].s * comps[q].u[i] * comps[q].v[j]; }
        h1(n, n, function (a, b) { return M[a][b]; }, mx); h2(n, n, function (a, b) { return A[a][b]; }, mx); h3(n, n, function (a, b) { return M[a][b] - A[a][b]; }, mx);
        txt(t2, 'B·A  (ランク ' + rr + ')');
        spec.innerHTML = '';
        comps.slice(0, 10).forEach(function (q, k) { el(L, 'rect', { x: F.sx(k) + 1, y: F.sy(q.s / comps[0].s), width: 7, height: 220 - F.sy(q.s / comps[0].s), rx: 2 }, 'fill:' + (k < rr ? '#2E9E4F' : 'var(--line-strong)'), spec); });
        var cap = comps.slice(0, rr).reduce(function (s, q) { return s + q.s * q.s; }, 0) / totE;
        var d = +dSel.value, full = d * d, lora = 2 * d * rr;
        pBar.innerHTML = '';
        T(L, 30, 262, '' + d + '×' + d + ' の重み行列 1 つあたりの学習パラメータ数', { s: 14, c: C.muted }, pBar);
        el(L, 'rect', { x: 30, y: 272, width: 740, height: 20, rx: 5 }, 'fill:var(--line)', pBar);
        el(L, 'rect', { x: 30, y: 272, width: Math.max(3, 740 * lora / full), height: 20, rx: 5 }, 'fill:#9B5FC0', pBar);
        T(L, 30, 314, 'フル: ' + (full / 1e6).toFixed(1) + 'M      LoRA (A: r×d, B: d×r): ' + (lora / 1e3).toFixed(0) + 'k', { s: 14, mono: true }, pBar);
        oP.set((lora / 1e3).toFixed(0) + 'k'); oF.set(f(lora / full * 100, 2) + '%', 'good'); oE.set(f(cap * 100, 1) + '%', cap > 0.95 ? 'good' : cap > 0.8 ? 'warn' : 'bad');
        L.say(cap > 0.95 ? 'ランク ' + rr + ' は更新の ' + f(cap * 100, 0) + '% を捉えつつ、学習するのは重みの<b>' + f(lora / full * 100, 2) + '%</b>だけです。スペクトルの「膝」を越えると、ランクを増やしてもほとんどノイズに合わせるだけです。'
          : 'ランク ' + rr + ' では更新の一部（右側の明るいブロック）を取りこぼします。スペクトルを見ると、 ' + (3 - Math.min(rr, 3)) + ' 個の強い方向' + (3 - rr === 1 ? '' : '') + ' がまだ使われていません。');
      });
    }
  };

  /* =====================================================================
   * 10. Mixture of Experts — routing, top-k, capacity and load balancing
   * ===================================================================== */
  LABS['mixture-of-experts'] = {
    title: '96個のトークンをエキスパートにルーティングしよう',
    goal: 'エキスパート数とtop-kを変えてみましょう。負荷分散がないと、人気のエキスパートがあふれ、トークンが落とされます。',
    h: 340,
    build: function (L) {
      var NE = L.select({ label: 'エキスパート数', options: [[4, '4'], [8, '8'], [16, '16']], value: 8 });
      var K = L.slider({ label: 'トークンあたりのtop-kエキスパート', min: 1, max: 4, step: 1, value: 2 });
      var bal = L.check({ label: '負荷分散（ルーターのバイアス）', value: false });
      var oA = L.out('アクティブなエキスパートのパラメータ'), oM = L.out('最大負荷 / 平均'), oD = L.out('落とされたトークン');
      var T0 = 96, D = 8, rnd = L.rand(77), toks = [], EX = [];
      for (var t = 0; t < T0; t++) { var v = []; for (var k = 0; k < D; k++) v.push(gauss(rnd)); toks.push(v); }
      for (var e = 0; e < 16; e++) { v = []; for (k = 0; k < D; k++) v.push(gauss(rnd) * 0.6); EX.push(v); }
      var grid = el(L, 'g'), bars = el(L, 'g');
      T(L, 20, 22, 'トークン（緑 = すべてのエキスパートで処理、赤 = 満杯のエキスパートに落とされた）', { s: 14, c: C.muted });
      L.on(function () {
        var N = +NE.value, k = Math.min(K.value, N), bias = []; for (var e = 0; e < N; e++) bias.push(1.6 * Math.exp(-e / 2.2));
        function route() {
          return toks.map(function (tv) {
            var s = []; for (var e = 0; e < N; e++) s.push(tv.reduce(function (a, x, d) { return a + x * EX[e][d]; }, 0) + bias[e]);
            return s.map(function (x, i) { return i; }).sort(function (a, b) { return s[b] - s[a]; }).slice(0, k);
          });
        }
        var R = route();
        if (bal.value) for (var it = 0; it < 40; it++) {
          var ld = []; for (e = 0; e < N; e++) ld.push(0);
          R.forEach(function (r) { r.forEach(function (e2) { ld[e2]++; }); });
          var mean = T0 * k / N;
          for (e = 0; e < N; e++) bias[e] -= 0.08 * (ld[e] / mean - 1);
          R = route();
        }
        var cap = Math.ceil(1.25 * T0 * k / N), load = [], dropped = 0, ok = [];
        for (e = 0; e < N; e++) load.push(0);
        R.forEach(function (r) { var good = true; r.forEach(function (e2) { load[e2]++; if (load[e2] > cap) good = false; }); ok.push(good); if (!good) dropped++; });
        grid.innerHTML = '';
        for (var t = 0; t < T0; t++) el(L, 'rect', { x: 20 + (t % 32) * 23.6, y: 34 + Math.floor(t / 32) * 22, width: 19, height: 17, rx: 3 }, 'fill:' + L.color(ok[t] ? 'green' : 'red') + ';fill-opacity:' + (ok[t] ? 0.55 : 0.9), grid);
        bars.innerHTML = '';
        var maxL = Math.max.apply(null, load.concat([cap])) * 1.1, bw = 740 / N, sy = function (v) { return 300 - v / maxL * 170; };
        load.forEach(function (l, e) {
          var x = 30 + e * bw;
          el(L, 'rect', { x: x + 4, y: sy(Math.min(l, cap)), width: bw - 8, height: 300 - sy(Math.min(l, cap)), rx: 4 }, 'fill:' + L.color('blue'), bars);
          if (l > cap) el(L, 'rect', { x: x + 4, y: sy(l), width: bw - 8, height: sy(cap) - sy(l), rx: 4 }, 'fill:' + L.color('red'), bars);
          T(L, x + bw / 2, 320, 'E' + (e + 1), { a: 'middle', s: 14, c: C.muted }, bars);
          /* count above the bar, unless that would sit on the dashed capacity line: then inside the bar top */
          var onLine = Math.abs(sy(l) - 10 - sy(cap)) < 14 && 300 - sy(l) > 26;
          if (N <= 8) T(L, x + bw / 2, onLine ? sy(l) + 19 : sy(l) - 6, l, { a: 'middle', s: 14, mono: true, w: onLine ? 700 : 500, c: onLine ? 'var(--surface)' : undefined }, bars);
        });
        el(L, 'line', { x1: 30, x2: 770, y1: sy(cap), y2: sy(cap) }, 'stroke:' + L.color('red') + ';stroke-width:2;stroke-dasharray:6 4', bars);
        T(L, 770, sy(cap) - 6, '容量 ' + cap, { a: 'end', s: 14, c: C.red, w: 700 }, bars);
        var avg = T0 * k / N, mx = Math.max.apply(null, load);
        oA.set(k + ' / ' + N + ' (' + f(k / N * 100, 0) + '%)', 'good'); oM.set('×' + f(mx / avg, 2), mx / avg > 1.25 ? 'bad' : 'good'); oD.set(dropped, dropped ? 'bad' : 'good');
        L.say(dropped && !bal.value ? 'ルーターは最初のエキスパートばかり選びます。それらはあふれ（赤）、<b>' + dropped + ' 個のトークンが捨てられ</b>、ほかは遊んでいます。ロードバランシングをオンにしましょう。'
          : bal.value ? 'バランシングは、負荷がそろうまで各エキスパートのルーターバイアスを少しずつ調整します。すべてのトークンが処理され、各トークンが使うのはエキスパートの重みの<b>' + k + '/' + N + '</b>だけです。'
            : '各トークンが実行するエキスパートは ' + k + ' / ' + N + ' 個だけです。計算量は小さいまま、総パラメータ数を増やせます。');
      });
    }
  };

  /* =====================================================================
   * 11. AI agents — reliability of a multi-step tool-calling loop (Monte Carlo)
   * ===================================================================== */
  LABS['ai-agents'] = {
    title: 'あなたのエージェントはどれくらい信頼できる？',
    goal: 'タスクには、連続して複数のツール呼び出しが必要です。1ステップあたりの成功率とリトライの方針を設定して、2回の実行を000シミュレーションしましょう。',
    h: 340,
    build: function (L) {
      var n = L.slider({ label: 'タスクのステップ数（ツール呼び出し）', min: 1, max: 12, step: 1, value: 6 });
      var p = L.slider({ label: '1回の呼び出しの成功率', min: 0.5, max: 0.99, step: 0.01, value: 0.9, fmt: function (v) { return f(v * 100, 0) + '%'; } });
      var r = L.slider({ label: '失敗した呼び出し後のリトライ回数', min: 0, max: 3, step: 1, value: 0 });
      var ver = L.check({ label: '各結果を確認する（しないと失敗に気づけない）', value: true });
      var oS = L.out('タスク成功率'), oC = L.out('平均ツール呼び出し数'), oF = L.out('気づかれないエラー');
      var F = frame(L, { x: 70, y: 30, w: 420, h: 220, x0: 1, x1: 12, y0: 0, y1: 1, xt: [1, 3, 6, 9, 12], yt: [0, 0.5, 1], yf: function (t) { return (t * 100) + '%'; }, xl: 'タスクのステップ数', yl: '成功率' });
      var c0 = el(L, 'path', { fill: 'none' }, 'stroke:var(--line-strong);stroke-width:2;stroke-dasharray:5 4');
      var c1 = el(L, 'path', { fill: 'none' }, 'stroke:#9B5FC0;stroke-width:3');
      var mk = el(L, 'circle', { r: 10 }, 'fill:#E8962E;stroke:var(--surface);stroke-width:3');
      T(L, 90, 48, 'リトライありの場合', { s: 14, w: 700, c: C.purple }); T(L, 260, 48, 'リトライなし', { s: 14, c: C.muted });
      var trace = el(L, 'g');
      T(L, 530, 40, '1 回のシミュレーション', { s: 14, c: C.muted, w: 700 });
      L.on(function () {
        var N = n.value, P = p.value, R = ver.value ? r.value : 0;
        var stepP = 1 - Math.pow(1 - P, R + 1);
        var pts0 = [], pts1 = [];
        for (var m = 1; m <= 12; m++) { pts0.push([F.sx(m), F.sy(Math.pow(P, m))]); pts1.push([F.sx(m), F.sy(Math.pow(stepP, m))]); }
        at(c0, { d: poly(pts0) }); at(c1, { d: poly(pts1) });
        var rnd = L.rand(N * 131 + Math.round(P * 100) * 7 + R * 3 + (ver.value ? 1 : 0)), ok = 0, calls = 0, silent = 0, show = null;
        for (var run = 0; run < 2000; run++) {
          var good = true, log = [], wrong = false;
          for (var s = 0; s < N && good; s++) {
            var tries = 0, done = false;
            while (!done) {
              calls++; tries++;
              var hit = rnd() < P;
              if (hit) { log.push(tries > 1 ? 'r' : 'ok'); done = true; }
              else if (!ver.value) { log.push('bad'); wrong = true; done = true; }
              else if (tries > R) { log.push('fail'); good = false; done = true; }
              else log.push('x');
            }
          }
          if (good && !wrong) ok++;
          if (wrong) silent++;
          if (run === 0) show = log;
        }
        var rate = ok / 2000;
        at(mk, { cx: F.sx(N), cy: F.sy(rate) });
        trace.innerHTML = '';
        var col = { ok: '#2E9E4F', r: '#2E9E4F', x: '#E8962E', fail: '#D3261F', bad: '#D3261F' }, lab = { ok: '✓', r: '✓', x: '✗', fail: '✗', bad: '?' };
        show.slice(0, 24).forEach(function (s, i) {
          var x = 530 + (i % 6) * 40, y = 60 + Math.floor(i / 6) * 44;
          el(L, 'rect', { x: x, y: y, width: 32, height: 32, rx: 7 }, 'fill:' + col[s] + ';fill-opacity:' + (s === 'x' ? 0.25 : 0.85), trace);
          T(L, x + 16, y + 22, lab[s], { a: 'middle', s: 16, w: 800, c: s === 'x' ? '#C0761A' : '#fff' }, trace);
        });
        T(L, 530, 262, '✓ 成功 ✗ 失敗（オレンジ = リトライ）', { s: 14, c: C.muted }, trace);
        T(L, 530, 284, '? 誤った結果がそのまま渡された', { s: 14, c: C.muted }, trace);
        oS.set(f(rate * 100, 1) + '%', rate > 0.9 ? 'good' : rate > 0.6 ? 'warn' : 'bad'); oC.set(f(calls / 2000, 1)); oF.set(f(silent / 20, 1) + '%', silent ? 'bad' : 'good');
        L.say(!ver.value ? '結果を確認しないと、失敗した呼び出しが悪いデータを黙って先へ渡します。実行の<b>' + f(silent / 20, 0) + '%</b>が誤った答えのまま「完了」します。'
          : R === 0 ? f(P * 100, 0) + '%/ステップは良さそうですが、 ' + N + ' ステップでは <b>' + f(Math.pow(P, N) * 100, 0) + '%</b>のタスクしか成功しません。エラーは積み重なります。リトライを追加しましょう。'
            : R + ' 回のリトライ' + (R > 1 ? '' : '') + ' で各ステップの成功率は ' + f(stepP * 100, 1) + '% に上がり、タスク全体の成功率は ' + f(rate * 100, 0) + '% になります。平均呼び出し回数は ' + f(calls / 2000, 1) + ' 回です。');
      });
    }
  };
})();
