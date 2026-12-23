/* Generative Media track — Foundations (builder A): how diffusion makes images, prompts / guidance / seeds,
 * inpainting & editing. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every picture on stage is an 8 x 8 toy image computed below with the same arithmetic as the Python panel:
 * a Park–Miller RNG (seed * 16807 % 2147483647), a stand-in "model" that draws a shape in the brightest
 * quadrant of the current image, and a deterministic DDIM-style update. Checks throw if numbers drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed gmd-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f2 = function (v) { return v.toFixed(2); };

  /* ---------------- the toy image engine (mirrors the Python panels) ---------------- */
  var N = 8;
  var rng = function (seed, n) {                       /* noise(seed, n) */
    var o = [];
    for (var i = 0; i < n; i++) { seed = seed * 16807 % 2147483647; o.push(seed / 2147483647); }
    return o;
  };
  var blur = function (x) {                            /* 3 x 3 average, edges use the cells that exist */
    var o = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var s = 0, k = 0;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        var rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < N && cc >= 0 && cc < N) { s += x[rr * N + cc]; k++; }
      }
      o.push(s / k);
    }
    return o;
  };
  var SHAPES = {
    sun: ['.##.', '####', '####', '.##.'],
    moon: ['.##.', '#...', '#...', '.##.'],
    cloud: ['....', '.##.', '.###', '....']
  };
  var draw = function (shape, q) {                     /* 4 x 4 shape in quadrant q (0 TL, 1 TR, 2 BL, 3 BR) */
    var o = range(N * N).map(function () { return 0.15; });
    if (!shape) return o;
    var r0 = q < 2 ? 0 : 4, c0 = q % 2 ? 4 : 0;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (SHAPES[shape][r].charAt(c) === '#') o[(r0 + r) * N + c0 + c] = 0.85;
    return o;
  };
  var where = function (x) {                           /* brightest quadrant */
    var m = [0, 0, 0, 0];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) m[(r < 4 ? 0 : 2) + (c < 4 ? 0 : 1)] += x[r * N + c];
    var b = 0; for (var i = 1; i < 4; i++) if (m[i] > m[b]) b = i;
    return b;
  };
  var S = [1, 0.6, 0.3, 0.1, 0];
  /* stand-in model: its "idea" (the prompt's shape) blended with a blur of what it sees */
  var model = function (x, s, prompt, o) {
    var bx = blur(x);
    if (!prompt) return bx;
    var img = draw(prompt, o.q !== undefined ? o.q : where(x));
    var a = 1 - 0.7 * s;
    return img.map(function (v, i) { return a * v + (1 - a) * bx[i]; });
  };
  /* o: { w (guidance), clip, from (start level), q (fixed place), mask, orig, eps0 } */
  var sample = function (x, prompt, o) {
    o = o || {};
    var w = o.w === undefined ? 1 : o.w, k0 = o.from === undefined ? 0 : S.indexOf(o.from);
    var H = { x: [x.slice()], g: [], calls: 0 };
    for (var k = k0; k < 4; k++) {
      var s = S[k], nx = S[k + 1];
      var c = model(x, s, prompt, o), g = c;
      H.calls++;
      if (w !== 1) { var u = model(x, s, '', o); g = u.map(function (v, i) { return v + w * (c[i] - v); }); H.calls++; }
      if (o.clip) g = g.map(function (v) { return Math.min(1, Math.max(0, v)); });
      var e = x.map(function (v, i) { return (v - (1 - s) * g[i]) / s; });
      x = g.map(function (v, i) { return (1 - nx) * v + nx * e[i]; });
      if (o.mask) x = x.map(function (v, i) { return o.mask[i] ? v : (1 - nx) * o.orig[i] + nx * o.eps0[i]; });
      H.x.push(x.slice()); H.g.push(g);
    }
    H.out = x;
    return H;
  };
  var dist = function (x, t) { var s = 0; x.forEach(function (v, i) { s += Math.abs(v - t[i]); }); return s / x.length; };

  /* ---------------- pixel rendering ---------------- */
  var PAL = [[24, 32, 58], [255, 207, 84]];            /* night navy → sun gold (it is an image, same in both themes) */
  var hex = function (v) { var h = Math.round(v).toString(16); return h.length < 2 ? '0' + h : h; };
  var col = function (v, pal) {
    var t = Math.max(0, Math.min(1, v)), p = pal || PAL;
    return '#' + hex(p[0][0] + (p[1][0] - p[0][0]) * t) + hex(p[0][1] + (p[1][1] - p[0][1]) * t) + hex(p[0][2] + (p[1][2] - p[0][2]) * t);
  };
  var grid = function (id, x, y, size, vals, cls) {
    return I(id, x, y, vals.map(function (v) { return '<i style="background:' + col(v) + '"></i>'; }).join(''),
      { w: size, h: size, cls: 'gmd-a-grid ' + (cls || '') + ' hidden' });
  };
  var cap = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'gmd-a-cap ' + (cls || '') + ' hidden' }); };
  var meter = function (id, x, y, w, label, tn) {
    return I(id, x, y, '<span class="gmd-a-ml">' + label + '</span><span class="gmd-a-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="gmd-a-mv" id="' + id + 'v">–</b>', { w: w, h: 26, cls: 'gmd-a-meter ' + tn + ' hidden' });
  };
  var node = function (id, x, y, w, icon, title, sub, tn) {
    return I(id, x, y, '<div class="gmd-a-nt"><span class="gmd-a-ic">' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="gmd-a-nv" id="' + id + 'v">' + sub + '</div>', { w: w, h: 50, cls: 'gmd-a-node ' + tn + ' hidden' });
  };

  var S_ = [];

  /* ======================= 1. How diffusion makes images ======================= */
  var DB = sample(rng(42, 64), 'sun');
  var DB_Q = where(DB.out);
  var DB_T = draw('sun', DB_Q);
  var DB_D = DB.x.map(function (x) { return dist(x, DB_T); });
  var DB_STEP_S = 0.05;                                /* illustrative seconds per model call */
  var DB_REAL = [4, 30, 50];
  if (DB_Q !== 3 || DB_D.map(f2).join() !== '0.34,0.28,0.20,0.10,0.01' || DB.calls !== 4) throw new Error('diffusion-basics: data');
  var DB_X = function (k) { return 30 + k * 152; };
  var dbGrids = ids('gmd-a-db-x', 5), dbCaps = ids('gmd-a-db-c', 5), dbMeters = ids('gmd-a-db-d', 5),
    dbArr = ids('gmd-a-db-a', 4), dbGuess = ids('gmd-a-db-g', 4);
  /* show grids 0..k (plus their arrows and captions); m: also show distance meters */
  var dbUpTo = function (a, k, m) {
    a.show(dbGrids.slice(0, k + 1).concat(dbCaps.slice(0, k + 1))); a.hide(dbGrids.slice(k + 1).concat(dbCaps.slice(k + 1)));
    a.rm(dbArr, 'drawn'); a.draw(dbArr.slice(0, k));
    a.rm(dbGrids, 'glow'); a.add('gmd-a-db-x' + k, 'glow');
    if (m) { a.show(dbMeters.slice(0, k + 1)); a.hide(dbMeters.slice(k + 1)); } else a.hide(dbMeters);
    range(5).forEach(function (j) {
      a.css('gmd-a-db-d' + j + 'b', 'width', (100 * DB_D[j] / DB_D[0]).toFixed(1) + '%');
      a.text('gmd-a-db-d' + j + 'v', f2(DB_D[j]));
    });
  };
  var dbGuessShow = function (a, k) {
    a.show('gmd-a-db-gl gmd-a-db-gc gmd-a-db-f'); a.hide(dbGuess); if (k >= 0) a.show('gmd-a-db-g' + k);
    a.text('gmd-a-db-gc', k >= 0 ? '推測 · ノイズ ' + S[k] + ' · a = ' + f2(1 - 0.7 * S[k]) : '–');
  };

  S_.push({
    level: 'core', id: 'diffusion-basics', title: '拡散モデルが画像を作るしくみ', pillar: '拡散モデル', file: 'sample.py',
    tag: '画像モデルは<b>純粋なノイズ</b>から始め、それを少しずつ取り除きます。各ステップで<b>きれいな画像を推測</b>し、ノイズを少しだけ減らして残します。',
    code: [
      'import numpy as np',
      'from toy import blur, draw, where',
      '',
      'def noise(seed, n=64):          # toy RNG',
      '    out = []',
      '    for _ in range(n):',
      '        seed = seed * 16807 % 2147483647',
      '        out.append(seed / 2147483647)',
      '    return np.array(out)',
      '',
      'def model(x, s, prompt):        # stand-in',
      '    img = draw(prompt, where(x)) # its idea',
      '    a = 1 - 0.7 * s              # trust',
      '    return a * img + (1 - a) * blur(x)',
      '',
      'S = [1.0, 0.6, 0.3, 0.1, 0.0]   # noise',
      'x = noise(42).reshape(8, 8)     # step 0',
      'for s, nxt in zip(S, S[1:]):',
      '    guess = model(x, s, "a sun")',
      '    eps = (x - (1 - s) * guess) / s',
      '    x = (1 - nxt) * guess + nxt * eps',
      '# distance to a clean sun, per step:',
      '# ' + DB_D.map(f2).join(', '),
      '# 4 model calls here; real tools: 20-50'
    ].join('\n'),
    html: svg(
      wire('gmd-a-db-w0', 'M 222 37 L 252 37') + wire('gmd-a-db-w1', 'M 412 37 L 442 37') + wire('gmd-a-db-w2', 'M 612 37 L 642 37') +
      range(4).map(function (k) { return wire('gmd-a-db-a' + k, 'M ' + (DB_X(k) + 104) + ' 142 L ' + (DB_X(k + 1) - 6) + ' 142'); }).join('')
    ) +
      I('gmd-a-db-p', 30, 22, 'プロンプト: <b>“a sun”</b>', { w: 190, cls: 'chip amber hidden' }) +
      node('gmd-a-db-n0', 254, 12, 156, '🔤', 'テキストエンコーダー', '単語 → 数値', 'blue') +
      node('gmd-a-db-n1', 444, 12, 166, '🌀', 'デノイザー', 'ループで実行 · ×4', 'purple') +
      node('gmd-a-db-n2', 644, 12, 124, '🖼️', '画像', '8 × 8 ピクセル', 'green') +
      DB.x.map(function (x, k) { return grid('gmd-a-db-x' + k, DB_X(k), 92, 100, x, 'purple'); }).join('') +
      DB.x.map(function (x, k) {
        return cap('gmd-a-db-c' + k, DB_X(k) - 10, 198, 120, (k === 0 ? '開始' : 'ステップ ' + k) + ' · ノイズ <b>' + S[k] + '</b>');
      }).join('') +
      DB.x.map(function (x, k) { return meter('gmd-a-db-d' + k, DB_X(k) - 10, 222, 120, '距離', 'amber'); }).join('') +
      I('gmd-a-db-gl', 30, 262, 'モデルが推測したきれいな画像', { cls: 'label hidden' }) +
      DB.g.map(function (g, k) { return grid('gmd-a-db-g' + k, 30, 284, 84, g, 'blue'); }).join('') +
      cap('gmd-a-db-gc', 170, 262, 240, '–', 'gmd-a-left') +
      I('gmd-a-db-f', 128, 286, '<div class="hd">1 ステップ</div>' +
        '<div class="gmd-a-eq">guess = a·idea + (1−a)·blur(x)</div>' +
        '<div class="gmd-a-eq">eps = (x − (1−s)·guess) / s</div>' +
        '<div class="gmd-a-eq">x = (1−next)·guess + next·eps</div>', { w: 300, cls: 'card blue hidden' }) +
      I('gmd-a-db-cost', 452, 270, '<div class="hd">ステップ数 = モデル呼び出し回数（1 回 ≈' + DB_STEP_S + ' 秒、説明用の値）</div>' +
        DB_REAL.map(function (n) {
          return '<div class="field"><i>' + n + ' ステップ</i><b>' + n + ' 回 ≈ ' + (n * DB_STEP_S).toFixed(1) + ' s</b></div>';
        }).join(''), { w: 318, cls: 'card amber hidden' }) +
      moral('gmd-a-db-moral', 398, 'ノイズから始め、プロンプトに導かれて少しずつ取り除く'),
    steps: [
      { line: 18, say: 'テキストから画像（text-to-image）：<b>プロンプト</b>を入れると画像が出てきます。内部では<b>デノイザー</b>モデルがループで何度も実行されます。', run: function (a) {
        a.show('gmd-a-db-p gmd-a-db-n0 gmd-a-db-n1 gmd-a-db-n2');
        a.draw('gmd-a-db-w0 gmd-a-db-w1 gmd-a-db-w2');
      }, wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8, 16], say: '出発点は<b>純粋なノイズ</b>です。<b>シード 42</b> から作った 64 個のランダムなピクセルで、太陽はまだどこにもありません。', run: function (a) {
        dbUpTo(a, 0, false);
      }, wait: 2800 },
      { line: [10, 11, 12, 13, 18], say: 'モデルはノイズを見て<b>きれいな画像を推測</b>します。ノイズ 1.0 ではまだ自信がなく（a = 0.30）、右下にかすかな塊が見えるだけです。', run: function (a) {
        dbUpTo(a, 0, false); dbGuessShow(a, 0);
      }, wait: 3200 },
      { line: [19, 20], say: 'ここで 1 ステップ進みます。推測を残し、ノイズを <b>60%</b> だけ戻します。画像が少し落ち着きました。', run: function (a) {
        dbUpTo(a, 1, false); dbGuessShow(a, 0);
        a.send('gmd-a-db-x0', 'gmd-a-db-x1', 'ステップ');
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'これを繰り返します。推測は<b>より確かに</b>なり（ノイズが減るほど a が大きくなる）、各ステップで残すノイズも 30%、10% と減っていきます。', run: function (a) {
        dbUpTo(a, 3, false); dbGuessShow(a, 2);
      }, wait: 3200 },
      { line: [17, 18, 19, 20], say: '最後のステップではノイズを <b>0%</b> にします。残ったものが画像、つまり右下の隅にある太陽です。', run: function (a) {
        dbUpTo(a, 4, false); dbGuessShow(a, 3);
      }, wait: 2800 },
      { line: [21, 22], say: 'きれいな太陽との距離はステップごとに小さくなります：<b>' + DB_D.map(f2).join(' → ') + '</b>。太陽の位置は早い段階で決まり、最後のステップは輪郭をはっきりさせるだけです。', run: function (a) {
        dbUpTo(a, 4, true); dbGuessShow(a, 3);
      }, wait: 3400 },
      { line: 23, say: '1 ステップは 1 回のモデル呼び出しです。ここでは 4 回ですが、実際のツールは <b>20–50</b> 回使います。ステップが多いほど細部はきれいになりますが、遅く、コストも高くなります。', run: function (a) {
        dbUpTo(a, 4, true);
        a.hide(dbGuess.concat(['gmd-a-db-gl', 'gmd-a-db-gc', 'gmd-a-db-f']));
        a.show('gmd-a-db-cost');
      }, wait: 3400 },
      { line: [17, 18, 19, 20], say: '拡散モデルは一気に描くのではなく、ノイズを少しずつ何度も片付けていく方法です。', run: function (a) {
        dbUpTo(a, 4, true);
        a.hide(dbGuess.concat(['gmd-a-db-gl', 'gmd-a-db-gc', 'gmd-a-db-f'])); a.show('gmd-a-db-cost');
        a.show('gmd-a-db-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Prompts, guidance & seeds ======================= */
  var PG_SEEDS = [42, 42, 7];
  var PG_S = PG_SEEDS.map(function (sd) { return sample(rng(sd, 64), 'sun', { clip: true }); });
  var PG_SAME = PG_S[0].out.filter(function (v, i) { return v === PG_S[1].out[i]; }).length;
  var PG_Q = PG_S.map(function (h) { return where(h.out); });
  var PG_W = [0, 1, 3, 9];
  var PG_T = draw('sun', PG_Q[0]);
  var PG = PG_W.map(function (w) {
    var h = sample(rng(42, 64), 'sun', { w: w, clip: true }), x = h.out;
    var on = 0, off = 0, no = 0, nf = 0, cl = 0;
    x.forEach(function (v, i) {
      if (PG_T[i] > 0.5) { on += v; no++; } else { off += v; nf++; }
      if (v <= 1e-9 || v >= 1 - 1e-9) cl++;
    });
    return { x: x, contrast: on / no - off / nf, clipped: cl, calls: h.calls, d: dist(x, PG_T) };
  });
  var QN = ['左上', '右上', '左下', '右下'];
  if (PG_SAME !== 64 || PG_Q.join() !== '3,3,1' || PG.map(function (p) { return f2(p.contrast); }).join() !== '0.01,0.67,0.79,0.85' ||
    PG.map(function (p) { return p.clipped; }).join() !== '0,0,13,43' || PG[2].calls !== 8 || PG[1].calls !== 4) throw new Error('prompts-guidance: data');
  var PG_LABEL = ['プロンプトを無視', 'ふつう', 'メリハリ強め', '白飛び'];
  var PG_TN = ['red', 'blue', 'green', 'red'];
  var pgSeedIds = ids('gmd-a-pg-s', 3), pgSeedCaps = ids('gmd-a-pg-sc', 3), pgW = ids('gmd-a-pg-w', 4), pgWC = ids('gmd-a-pg-wc', 4);
  var pgSeeds = function (a, n) {
    a.show('gmd-a-pg-sl');
    a.show(pgSeedIds.slice(0, n).concat(pgSeedCaps.slice(0, n))); a.hide(pgSeedIds.slice(n).concat(pgSeedCaps.slice(n)));
  };
  var pgWs = function (a, n) {
    a.show('gmd-a-pg-wl');
    a.show(pgW.slice(0, n).concat(pgWC.slice(0, n))); a.hide(pgW.slice(n).concat(pgWC.slice(n)));
    a.rm(pgW, 'glow'); if (n) a.add('gmd-a-pg-w' + (n - 1), 'glow');
  };

  S_.push({
    level: 'core', id: 'prompts-guidance', title: 'プロンプト、ガイダンス、シード', pillar: '制御', file: 'guidance.py',
    tag: '<b>シード</b>は最初のノイズを固定するので、レイアウトを決めます。<b>ガイダンススケール</b>は、モデルをどれだけ強くプロンプトに寄せるかを決めます。',
    code: [
      'def guided(x, s, prompt, w, neg=""):',
      '    c = model(x, s, prompt)  # with prompt',
      '    u = model(x, s, neg)     # "" -> blur(x)',
      '    return u + w * (c - u)   # CFG',
      '',
      'def sample(prompt, seed, w=1.0):',
      '    x = noise(seed).reshape(8, 8)',
      '    for s, nxt in zip(S, S[1:]):',
      '        g = guided(x, s, prompt, w)',
      '        g = g.clip(0, 1)     # pixel range',
      '        eps = (x - (1 - s) * g) / s',
      '        x = (1 - nxt) * g + nxt * eps',
      '    return x',
      '',
      'a = sample("a sun", seed=42)',
      'b = sample("a sun", seed=42)',
      'assert (a == b).all()       # same seed',
      'c = sample("a sun", seed=7)  # new layout',
      '',
      'for w in (0, 1, 3, 9):      # guidance',
      '    img = sample("a sun", 42, w)',
      '# 0: no sun   1: plain   3: punchier',
      '# 9: ' + PG[3].clipped + ' of 64 pixels clipped, artifacts'
    ].join('\n'),
    html: svg() +
      I('gmd-a-pg-sl', 30, 12, 'シード · プロンプト <b>“a sun”</b> · w = 1', { cls: 'label hidden' }) +
      PG_S.map(function (h, k) { return grid('gmd-a-pg-s' + k, 30 + k * 124, 38, 100, h.out, 'purple'); }).join('') +
      PG_SEEDS.map(function (sd, k) {
        return cap('gmd-a-pg-sc' + k, 20 + k * 124, 144, 120, 'シード <b>' + sd + '</b>' + (k === 1 ? '（もう一度）' : '') + '<br>' +
          (k === 1 ? '<span class="gmd-a-ok">' + PG_SAME + '/64 ピクセルが一致 ✓</span>' : QN[PG_Q[k]]));
      }).join('') +
      I('gmd-a-pg-cfg', 420, 14, '<div class="hd">classifier-free guidance（CFG）</div>' +
        '<div class="field"><i>c = model(x, “a sun”)</i><b>プロンプトあり</b></div>' +
        '<div class="field"><i>u = model(x, “”)</i><b>プロンプトなし</b></div>' +
        '<div class="field"><i>g = u + w·(c − u)</i><b>w 倍押し出す</b></div>' +
        '<div class="field hidden" id="gmd-a-pg-neg"><i>ネガティブプロンプト</i><b>u = model(x, “blurry”)</b></div>' +
        '<div class="gmd-a-small">1 ステップあたり 2 回のモデル呼び出し： ' + PG[1].calls + ' → ' + PG[2].calls + ' 回</div>', { w: 350, cls: 'card purple hidden' }) +
      I('gmd-a-pg-wl', 30, 200, 'ガイダンススケール w · 同じシード 42', { cls: 'label hidden' }) +
      PG.map(function (p, k) { return grid('gmd-a-pg-w' + k, 40 + k * 190, 226, 100, p.x, PG_TN[k]); }).join('') +
      PG.map(function (p, k) {
        return cap('gmd-a-pg-wc' + k, 10 + k * 190, 330, 160, 'w = <b>' + PG_W[k] + '</b> · ' + PG_LABEL[k] + '<br>コントラスト ' + f2(p.contrast) +
          '<br>クリップ ' + p.clipped + '/64', PG_TN[k]);
      }).join('') +
      moral('gmd-a-pg-moral', 398, 'シード = レイアウト · プロンプト = 内容 · ガイダンス = 従う強さ'),
    steps: [
      { line: [5, 6, 7, 8, 9, 10, 11, 12], say: '前のレッスンと同じサンプラーに、<b>シード</b>と<b>ガイダンススケール w</b> という 2 つのつまみを加えます。', run: function (a) {
        pgSeeds(a, 0);
      }, wait: 2600 },
      { line: [6, 14], say: 'シード 42 から 1 つの初期ノイズが決まります。そのノイズで最も明るい隅が勝ち、太陽の位置は <b>' + QN[PG_Q[0]] + '</b>。', run: function (a) {
        pgSeeds(a, 1);
      }, wait: 2800 },
      { line: [15, 16], say: 'シード 42 でもう一度実行すると、<b>' + PG_SAME + ' / 64</b> ピクセルが同一です。同じシード + 同じ設定 = 同じ画像です。作業を再現できるようにシードを保存しましょう。', run: function (a) {
        pgSeeds(a, 2);
        a.send('gmd-a-pg-s0', 'gmd-a-pg-s1', '= ');
      }, wait: 3200 },
      { line: 17, say: 'シード 7 は別のノイズから始まるので、太陽の位置は <b>' + QN[PG_Q[2]] + '</b> になります。プロンプトは変わっておらず、変わったのはレイアウトです。', run: function (a) {
        pgSeeds(a, 3);
      }, wait: 3000 },
      { line: [0, 1, 2, 3], say: '<b>ガイダンス</b>：1 ステップごとにプロンプトありとなしでモデルを 2 回実行し、その差の方向に推測を <b>w 倍</b>押し出します。', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg'); a.add('gmd-a-pg-neg', 'hidden');
      }, wait: 3200 },
      { line: [19, 20, 21], say: 'w = 0 ではプロンプトなしの推測だけを使うので、太陽はまったく現れません（コントラスト ' + f2(PG[0].contrast) + '）。w = 1 は素のプロンプトで、きれいな太陽になります。', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg');
        pgWs(a, 2);
      }, wait: 3200 },
      { line: [19, 20, 21], say: 'w = 3 はより強く押し出します。コントラストが上がり（' + f2(PG[2].contrast) + '）、 ' + PG[2].clipped + ' 個のピクセルがすでに上限に達して<b>クリップ</b>されています。', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg');
        pgWs(a, 3);
      }, wait: 3000 },
      { line: [19, 20, 22], say: 'w = 9 は行き過ぎです。<b>' + PG[3].clipped + ' / 64</b> ピクセルがクリップされ、余計な明るいピクセルが現れます。ガイダンスが強すぎると、焼けたような彩度過多の画像になります。', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg');
        pgWs(a, 4);
      }, wait: 3400 },
      { line: [0, 2], say: '<b>ネガティブプロンプト</b>は u の空のプロンプトを置き換えるので、ガイダンスはそれ（例：「blurry」）から<b>離れる</b>方向に押し出します。実際のツールの既定値は w ≈ 4–8 です。', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg'); a.rm('gmd-a-pg-neg', 'hidden');
        pgWs(a, 4);
      }, wait: 3400 },
      { line: [14, 17, 19], say: '3 つのつまみに 3 つの役割があります。再現にはシードを保ち、内容はプロンプトで書き、強さは w で調整します。', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg'); a.rm('gmd-a-pg-neg', 'hidden');
        pgWs(a, 4); a.rm(pgW, 'glow');
        a.show('gmd-a-pg-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Inpainting & editing ======================= */
  var IP_ORIG = draw('sun', 0);
  var IP_MASK = range(N * N).map(function (i) { return Math.floor(i / N) < 4 && i % N >= 4 ? 1 : 0; });
  var IP = sample(rng(42, 64), 'cloud', { q: 1, mask: IP_MASK, orig: IP_ORIG, eps0: rng(43, 64) });
  var IP_OUT_CH = IP.out.filter(function (v, i) { return !IP_MASK[i] && v !== IP_ORIG[i]; }).length;
  var IP_IN = IP_MASK.filter(function (m) { return m; }).length;
  var IP_IN_D = (function () {
    var t = draw('cloud', 1), s = 0;
    IP.out.forEach(function (v, i) { if (IP_MASK[i]) s += Math.abs(v - t[i]); });
    return s / IP_IN;
  })();
  var IP_ST = [0.3, 0.6, 1];
  var IP_E = IP_ST.map(function (st) {
    var n = rng(42, 64);
    var x0 = IP_ORIG.map(function (v, i) { return (1 - st) * v + st * n[i]; });
    var h = sample(x0, 'moon', { from: st });
    return { x: h.out, calls: h.calls, q: where(h.out), d: dist(h.out, IP_ORIG) };
  });
  if (IP_OUT_CH !== 0 || IP_IN !== 16 || f2(IP_IN_D) !== '0.02' || IP_E.map(function (e) { return e.calls; }).join() !== '2,3,4' ||
    IP_E.map(function (e) { return e.q; }).join() !== '0,0,3' || IP_E.map(function (e) { return f2(e.d); }).join() !== '0.07,0.07,0.20') throw new Error('inpainting: data');
  var IP_X = [180, 280, 380, 480];
  var ipSteps = ids('gmd-a-ip-x', 4), ipStepC = ids('gmd-a-ip-xc', 4), ipE = ids('gmd-a-ip-e', 3), ipEC = ids('gmd-a-ip-ec', 3);
  var ipUpTo = function (a, k) {                       /* inpaint grids after steps 1..k */
    a.show(ipSteps.slice(0, k).concat(ipStepC.slice(0, k))); a.hide(ipSteps.slice(k).concat(ipStepC.slice(k)));
    a.rm('gmd-a-ip-a0', 'drawn'); if (k) a.draw('gmd-a-ip-a0');
  };
  var ipEdits = function (a, n) {
    a.show('gmd-a-ip-el gmd-a-ip-src gmd-a-ip-sc');
    a.show(ipE.slice(0, n).concat(ipEC.slice(0, n))); a.hide(ipE.slice(n).concat(ipEC.slice(n)));
    a.rm(ipE, 'glow'); if (n) a.add('gmd-a-ip-e' + (n - 1), 'glow');
  };
  var ipTop = function (a) {                           /* finished inpaint row */
    a.show('gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m gmd-a-ip-fin gmd-a-ip-fc gmd-a-ip-fm');
    ipUpTo(a, 4); a.draw('gmd-a-ip-a1');
  };

  S_.push({
    level: 'core', id: 'inpainting', title: 'インペインティングと編集', pillar: '編集', file: 'edit.py',
    tag: '<b>インペインティング</b>は<b>マスク</b>の下のピクセルだけを生成し直します。<b>image-to-image</b> は手元の画像に少しノイズを加えた状態から始め、<b>strength（強度）</b>でどれだけ変えてよいかを決めます。',
    code: [
      'def inpaint(orig, mask, prompt, seed):',
      '    x = noise(seed).reshape(8, 8)',
      '    eps0 = noise(seed + 1).reshape(8, 8)',
      '    for s, nxt in zip(S, S[1:]):',
      '        g = model(x, s, prompt, mask)',
      '        eps = (x - (1 - s) * g) / s',
      '        x = (1 - nxt) * g + nxt * eps',
      '        # outside the mask: the original,',
      '        # noised to the same level',
      '        known = (1-nxt) * orig + nxt * eps0',
      '        x = np.where(mask, x, known)',
      '    return x',
      '',
      'def edit(orig, prompt, strength, seed):',
      '    n = noise(seed).reshape(8, 8)',
      '    x = (1-strength) * orig + strength * n',
      '    i = S.index(strength)    # skip steps',
      '    for s, nxt in zip(S[i:], S[i + 1:]):',
      '        g = model(x, s, prompt)',
      '        eps = (x - (1 - s) * g) / s',
      '        x = (1 - nxt) * g + nxt * eps',
      '    return x',
      '',
      'out = inpaint(photo, box, "a cloud", 42)',
      'moon = edit(photo, "a moon", 0.3, 42)'
    ].join('\n'),
    html: svg(
      wire('gmd-a-ip-a0', 'M 146 96 L 174 96') + wire('gmd-a-ip-a1', 'M 566 96 L 600 96')
    ) +
      I('gmd-a-ip-tl', 30, 8, 'インペイント · プロンプト <b>“a cloud”</b> · マスク = 右上', { cls: 'label hidden' }) +
      grid('gmd-a-ip-ph', 30, 40, 112, IP_ORIG, 'blue') +
      I('gmd-a-ip-m', 86, 40, '<span>マスク</span>', { w: 56, h: 56, cls: 'gmd-a-mask hidden' }) +
      cap('gmd-a-ip-pc', 20, 156, 132, '写真 · 太陽は左上') +
      IP.x.slice(1).map(function (x, k) { return grid('gmd-a-ip-x' + k, IP_X[k], 56, 80, x, 'purple'); }).join('') +
      IP.x.slice(1).map(function (x, k) { return cap('gmd-a-ip-xc' + k, IP_X[k] - 10, 140, 100, 'ステップ ' + (k + 1) + ' · ' + S[k + 1]); }).join('') +
      grid('gmd-a-ip-fin', 606, 40, 112, IP.out, 'green') +
      I('gmd-a-ip-fm', 662, 40, '', { w: 56, h: 56, cls: 'gmd-a-mask green hidden' }) +
      cap('gmd-a-ip-fc', 584, 156, 156, 'マスクの外: <b>' + IP_OUT_CH + ' / ' + (64 - IP_IN) + '</b> 個が変化', 'green') +
      I('gmd-a-ip-el', 30, 200, 'image-to-image · プロンプト <b>“a moon”</b> · シード 42', { cls: 'label hidden' }) +
      grid('gmd-a-ip-src', 30, 240, 96, IP_ORIG, 'blue') +
      cap('gmd-a-ip-sc', 10, 340, 136, '写真 + ノイズ<br>（量 = strength）') +
      IP_E.map(function (e, k) { return grid('gmd-a-ip-e' + k, 230 + k * 190, 240, 96, e.x, k === 2 ? 'red' : 'green'); }).join('') +
      IP_E.map(function (e, k) {
        return cap('gmd-a-ip-ec' + k, 188 + k * 190, 340, 180, 'strength <b>' + IP_ST[k] + '</b><br>' + e.calls + ' 回のモデル呼び出し · 差 ' + f2(e.d) + '<br>' +
          (e.q === 0 ? '同じ位置' : '移動: ' + QN[e.q]), k === 2 ? 'red' : 'green');
      }).join('') +
      moral('gmd-a-ip-moral', 398, 'マスクは「どこを」、strength は「どれだけ」を決める'),
    steps: [
      { line: 23, say: 'ShopCo には、何もない空に太陽が 1 つある写真があります。右上に<b>雲</b>を加えたいのですが、ほかは一切変えてはいけません。', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc');
      }, wait: 2800 },
      { line: [0, 23], say: '生成し直す領域に<b>マスク</b>を塗ります： ' + IP_IN + ' ピクセルです。残りの ' + (64 - IP_IN) + ' ピクセルは「既知」の領域です。', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m');
      }, wait: 2800 },
      { line: [1, 3, 4, 5, 6], say: 'サンプリングはいつもどおりノイズから始まります。モデルはマスクも見ているので、雲を<b>枠の中に</b>描きます。', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m');
        ipUpTo(a, 1);
      }, wait: 3000 },
      { line: [2, 7, 8, 9, 10], say: '各ステップの後、マスクの<b>外</b>のピクセルは、同じレベルまでノイズを加えた元の写真で置き換えます。こうすることで境界がなじみます。', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m');
        ipUpTo(a, 3);
      }, wait: 3200 },
      { line: [3, 9, 10, 11], say: '最後のステップではノイズが 0 なので、マスクの外は写真そのものです。変化したピクセルは <b>' + IP_OUT_CH + ' / ' + (64 - IP_IN) + '</b> です。雲は太陽の隣に収まりました。', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
      }, wait: 3200 },
      { line: [13, 14, 15, 16], say: '<b>image-to-image</b>：写真に少しノイズを<b>加えた</b>状態から始め、序盤のステップを飛ばします。<b>strength</b> = 加えるノイズの量です。', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 0);
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20, 24], say: 'strength 0.3 では、モデル呼び出しは ' + IP_E[0].calls + ' 回だけです。レイアウトが残るので、太陽は<b>同じ場所の月</b>に変わります。', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 1);
      }, wait: 3200 },
      { line: [14, 15, 16], say: 'strength 0.6 でも位置は保たれます。strength 1.0 では再び純粋なノイズになり、写真は忘れられ、月の位置は <b>' + QN[IP_E[2].q] + '</b>。', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 3);
      }, wait: 3400 },
      { line: [0, 13], say: '部分的な修正にはマスク、スタイル変更には低い strength を使い、高い strength はまったく新しいものが欲しいときだけにします。', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 3); a.rm(ipE, 'glow');
        a.show('gmd-a-ip-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S_);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'diffusion-basics': {
      facts: [
        ['このレッスンと「拡散モデル」の違い', 'AI トラックの「拡散モデル」レッスンは学習の数学（順方向のノイズ付加、ε の予測）を扱います。このレッスンは利用者の視点で、1 回のサンプリングステップが何をするのか、なぜステップに時間がかかるのかを扱います'],
        ['1 ステップ', 'モデルがきれいな画像（またはノイズ）を推測し、サンプラーが残すノイズの割合を小さくします。DDIM、Euler、DPM-Solver は異なる更新ルールです'],
        ['手順', '一般的なサンプラーは 20–50 ステップを使います。蒸留した 「turbo」 モデルや consistency モデルは 1–8 ステップです'],
        ['テキストによる条件付け', 'テキストエンコーダーがプロンプトをベクトルに変換し、デノイザーは各ステップでクロスアテンションを通してそれを読み取ります']
      ],
      pitfalls: [
        'ステップを増やせば必ず良くなると考えること。ある点を過ぎると、追加のステップは時間がかかるだけで画像はほとんど変わりません。',
        '異なるシードで 2 つの設定を比較すること。シードだけでも画像が変わるので、テストではシードを固定します。',
        '1 ステップが 1 回のモデル呼び出しであることを忘れること。ステップ数 × 解像度 × バッチサイズが GPU の請求額になります。'
      ],
      uses: [
        'マーケティング画像、コンセプトアート、モックアップ向けの text-to-image ツール。',
        '同じループが、データの形を変えて動画・音声・3D の生成にも使われています。',
        '少ないステップで動く高速モデルにより、ユーザーの入力中にライブプレビューができます。'
      ],
      interview: [
        { q: '拡散モデルはなぜ多くのステップを必要とするのですか？', a: '各ステップはノイズの一部しか取り除きません。モデルは、あるノイズレベルで小さく確実な修正をするように学習されており、大きく飛ばすと推測がぼやけたり誤ったりします。ステップを減らすには、専用のサンプラーや蒸留モデルが必要です。' },
        { q: 'なぜ細部より先にレイアウトが現れるのですか？', a: 'ノイズが多いうちは大まかな構造しか見えないので、推測はまず大きな形を決めます。細部はノイズがほとんど消えてから判断できるため、最後のステップで現れます。' },
        { q: 'text-to-image でテキストエンコーダーは何をしますか？', a: 'プロンプトをベクトルの列に変換します。デノイザーは各ステップでそのベクトルにアテンションを向けるので、プロンプトがすべての推測を導きます。' }
      ]
    },
    'prompts-guidance': {
      facts: [
        ['シード', '最初のノイズを決めます。同じモデル + プロンプト + シード + 設定 → 同じ画像'],
        ['Classifier-free guidance（CFG）', '<code>g = u + w·(c − u)</code>：c はプロンプトありの推測、u はプロンプトなし（またはネガティブプロンプトあり）の推測'],
        ['コスト', 'CFG は 1 ステップごとにモデルを 2 回実行するので、計算量がおよそ 2 倍になります。蒸留モデルの中にはガイダンスを組み込み済みのものもあります'],
        ['一般的な w', '多くの画像ツールの既定値は 4–8 程度です。高すぎると色が焼けたようになり、アーティファクトが出ます']
      ],
      pitfalls: [
        'モデルのバージョン、サンプラー、解像度が違っても同じシードなら同じ画像になると期待すること。同じにはなりません。',
        'ガイダンスを上げて悪い画像を直そうとすること。プロンプトにより従うどころか、彩度過多になることがよくあります。',
        'インターネットからコピーした長いネガティブプロンプトが、メインのプロンプトと打ち消し合うこと。'
      ],
      uses: [
        'すべてのアセットにプロンプト、シード、モデルのバージョン、設定を保存し、再現や監査ができるようにする。',
        '複数のシードでグリッド状に生成し、最良のレイアウトを選んでから、そのシードで仕上げる。',
        '望まないスタイルや物体を避けるためのネガティブプロンプト。'
      ],
      interview: [
        { q: '同じプロンプトでなぜ異なる画像が出るのですか？', a: '実行ごとに異なるランダムノイズから始まるからです。ノイズが初期の大まかな構造を決めるのでレイアウトが変わります。シードを固定すればノイズも固定されます。' },
        { q: 'Classifier-free guidance を説明してください。', a: 'プロンプトありとなしでデノイザーを実行し、その差を取って w 倍します。w = 1 は通常の条件付けです。w を大きくするとプロンプトにより強く従いますが、多様性が犠牲になり、高すぎると画質も落ちます。' },
        { q: 'ネガティブプロンプトはどのように働きますか？', a: '条件なし側の空のプロンプトを置き換えるので、ガイダンスの方向がネガティブな概念から離れる向きになります。' }
      ]
    },
    'inpainting': {
      facts: [
        ['マスク', '白（1）= 生成し直す、黒（0）= 残す。境界をぼかす（フェザー）となじみやすくなります'],
        ['既知の領域', '各ステップで、マスクの外に（現在のレベルまでノイズを加えた）元画像を貼り付けます。インペインティング専用モデルは、マスクと写真も入力として受け取ります'],
        ['強さ', 'image-to-image では、strength 0.3 はステップの最後の約 30% だけを実行します。1.0 では入力画像は無視されます'],
        ['指示による編集', '新しいモデルは「夜にして」のような指示をテキストで受け取り、同一性を保ったまま画像全体を編集します']
      ],
      pitfalls: [
        'マスクが狭すぎること。新しい物体の入る余地がなく、輪郭が切り抜いたように見えます。',
        '小さな変更に高い strength を使うこと。レイアウト、顔、文字がずれていきます。',
        '実在の人物の写真を同意なしに編集すること。「権利・同意・肖像」のレッスンを参照してください。'
      ],
      uses: [
        '物体の除去、背景の差し替え、画像の枠外への拡張（アウトペインティング）。',
        '商品写真：商品のピクセルはそのまま残し、周りのシーンを生成し直す。',
        '低い strength でスケッチや写真のスタイルを変える。'
      ],
      interview: [
        { q: 'マスクの外のピクセルが変わらないことを、どう保証しますか？', a: '各ステップで元画像に置き換え、最後に元画像を合成し直します。VAE を通ることでわずかに変わるモデルもあるため、最後に貼り戻すのが一般的です。' },
        { q: 'image-to-image で strength は何をしますか？', a: '入力に加えるノイズの量、つまり実行するノイズ除去ステップの数を決めます。低い strength はレイアウトと色を保ち、高い strength ではモデルがより多くを変えます。1.0 は text-to-image と同じです。' },
        { q: 'インペインティングとアウトペインティングの違いは？', a: 'インペインティングは画像内部のマスク領域を埋めます。アウトペインティングはキャンバスを広げ、元画像を既知の文脈として、新しくできた周辺領域を埋めます。' }
      ]
    }
  });
})();
