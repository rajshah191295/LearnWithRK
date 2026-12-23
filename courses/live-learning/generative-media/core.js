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
    a.text('gmd-a-db-gc', k >= 0 ? 'guess at noise ' + S[k] + ' · a = ' + f2(1 - 0.7 * S[k]) : '–');
  };

  S_.push({
    level: 'core', id: 'diffusion-basics', title: 'How Diffusion Makes Images', pillar: 'Diffusion', file: 'sample.py',
    tag: 'An image model starts from <b>pure noise</b> and removes it a little at a time. At each step it <b>guesses the clean image</b>, then keeps a bit less noise.',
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
      I('gmd-a-db-p', 30, 22, 'prompt: <b>“a sun”</b>', { w: 190, cls: 'chip amber hidden' }) +
      node('gmd-a-db-n0', 254, 12, 156, '🔤', 'text encoder', 'words → numbers', 'blue') +
      node('gmd-a-db-n1', 444, 12, 166, '🌀', 'denoiser', 'runs in a loop · ×4', 'purple') +
      node('gmd-a-db-n2', 644, 12, 124, '🖼️', 'image', '8 × 8 pixels', 'green') +
      DB.x.map(function (x, k) { return grid('gmd-a-db-x' + k, DB_X(k), 92, 100, x, 'purple'); }).join('') +
      DB.x.map(function (x, k) {
        return cap('gmd-a-db-c' + k, DB_X(k) - 10, 198, 120, (k === 0 ? 'start' : 'step ' + k) + ' · noise <b>' + S[k] + '</b>');
      }).join('') +
      DB.x.map(function (x, k) { return meter('gmd-a-db-d' + k, DB_X(k) - 10, 222, 120, 'dist', 'amber'); }).join('') +
      I('gmd-a-db-gl', 30, 262, 'model’s clean guess', { cls: 'label hidden' }) +
      DB.g.map(function (g, k) { return grid('gmd-a-db-g' + k, 30, 284, 84, g, 'blue'); }).join('') +
      cap('gmd-a-db-gc', 170, 262, 240, '–', 'gmd-a-left') +
      I('gmd-a-db-f', 128, 286, '<div class="hd">one step</div>' +
        '<div class="gmd-a-eq">guess = a·idea + (1−a)·blur(x)</div>' +
        '<div class="gmd-a-eq">eps = (x − (1−s)·guess) / s</div>' +
        '<div class="gmd-a-eq">x = (1−next)·guess + next·eps</div>', { w: 300, cls: 'card blue hidden' }) +
      I('gmd-a-db-cost', 452, 270, '<div class="hd">steps = model calls (≈' + DB_STEP_S + ' s each, illustrative)</div>' +
        DB_REAL.map(function (n) {
          return '<div class="field"><i>' + n + ' steps</i><b>' + n + ' calls ≈ ' + (n * DB_STEP_S).toFixed(1) + ' s</b></div>';
        }).join(''), { w: 318, cls: 'card amber hidden' }) +
      moral('gmd-a-db-moral', 398, 'Start from noise; remove a little at a time, guided by the prompt'),
    steps: [
      { line: 18, say: 'Text-to-image: a <b>prompt</b> goes in, an image comes out. Inside, a <b>denoiser</b> model runs again and again in a loop.', run: function (a) {
        a.show('gmd-a-db-p gmd-a-db-n0 gmd-a-db-n1 gmd-a-db-n2');
        a.draw('gmd-a-db-w0 gmd-a-db-w1 gmd-a-db-w2');
      }, wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8, 16], say: 'It starts from <b>pure noise</b>: 64 random pixels made from <b>seed 42</b>. No sun anywhere yet.', run: function (a) {
        dbUpTo(a, 0, false);
      }, wait: 2800 },
      { line: [10, 11, 12, 13, 18], say: 'The model looks at the noise and <b>guesses the clean image</b>. At noise 1.0 it is unsure (a = 0.30): a faint blob, bottom right.', run: function (a) {
        dbUpTo(a, 0, false); dbGuessShow(a, 0);
      }, wait: 3200 },
      { line: [19, 20], say: 'Now take one step: keep the guess, put back <b>60%</b> of the noise. The picture is a little calmer.', run: function (a) {
        dbUpTo(a, 1, false); dbGuessShow(a, 0);
        a.send('gmd-a-db-x0', 'gmd-a-db-x1', 'step');
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'Repeat. Each guess is <b>more sure</b> (a grows as noise falls), and each step keeps less noise: 30%, then 10%.', run: function (a) {
        dbUpTo(a, 3, false); dbGuessShow(a, 2);
      }, wait: 3200 },
      { line: [17, 18, 19, 20], say: 'The last step keeps <b>0%</b> noise. What is left is the image: a sun in the bottom-right corner.', run: function (a) {
        dbUpTo(a, 4, false); dbGuessShow(a, 3);
      }, wait: 2800 },
      { line: [21, 22], say: 'Distance to a clean sun falls every step: <b>' + DB_D.map(f2).join(' → ') + '</b>. Where the sun goes was settled early; the last steps only sharpen.', run: function (a) {
        dbUpTo(a, 4, true); dbGuessShow(a, 3);
      }, wait: 3400 },
      { line: 23, say: 'Every step is one full model call. 4 here; real tools use <b>20–50</b>. More steps = cleaner detail, but slower and more costly.', run: function (a) {
        dbUpTo(a, 4, true);
        a.hide(dbGuess.concat(['gmd-a-db-gl', 'gmd-a-db-gc', 'gmd-a-db-f']));
        a.show('gmd-a-db-cost');
      }, wait: 3400 },
      { line: [17, 18, 19, 20], say: 'Diffusion is not painting in one go: it is many small clean-ups of noise.', run: function (a) {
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
  var QN = ['top left', 'top right', 'bottom left', 'bottom right'];
  if (PG_SAME !== 64 || PG_Q.join() !== '3,3,1' || PG.map(function (p) { return f2(p.contrast); }).join() !== '0.01,0.67,0.79,0.85' ||
    PG.map(function (p) { return p.clipped; }).join() !== '0,0,13,43' || PG[2].calls !== 8 || PG[1].calls !== 4) throw new Error('prompts-guidance: data');
  var PG_LABEL = ['ignores the prompt', 'plain', 'punchier', 'burnt out'];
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
    level: 'core', id: 'prompts-guidance', title: 'Prompts, Guidance & Seeds', pillar: 'Control', file: 'guidance.py',
    tag: 'The <b>seed</b> fixes the starting noise, so it decides the layout. The <b>guidance scale</b> sets how hard the model is pushed toward the prompt.',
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
      I('gmd-a-pg-sl', 30, 12, 'seeds · prompt <b>“a sun”</b> · w = 1', { cls: 'label hidden' }) +
      PG_S.map(function (h, k) { return grid('gmd-a-pg-s' + k, 30 + k * 124, 38, 100, h.out, 'purple'); }).join('') +
      PG_SEEDS.map(function (sd, k) {
        return cap('gmd-a-pg-sc' + k, 20 + k * 124, 144, 120, 'seed <b>' + sd + '</b>' + (k === 1 ? ' again' : '') + '<br>' +
          (k === 1 ? '<span class="gmd-a-ok">' + PG_SAME + '/64 pixels equal ✓</span>' : QN[PG_Q[k]]));
      }).join('') +
      I('gmd-a-pg-cfg', 420, 14, '<div class="hd">classifier-free guidance (CFG)</div>' +
        '<div class="field"><i>c = model(x, “a sun”)</i><b>with prompt</b></div>' +
        '<div class="field"><i>u = model(x, “”)</i><b>without</b></div>' +
        '<div class="field"><i>g = u + w·(c − u)</i><b>push w×</b></div>' +
        '<div class="field hidden" id="gmd-a-pg-neg"><i>negative prompt</i><b>u = model(x, “blurry”)</b></div>' +
        '<div class="gmd-a-small">2 model calls per step: ' + PG[1].calls + ' → ' + PG[2].calls + ' calls</div>', { w: 350, cls: 'card purple hidden' }) +
      I('gmd-a-pg-wl', 30, 200, 'guidance scale w · same seed 42', { cls: 'label hidden' }) +
      PG.map(function (p, k) { return grid('gmd-a-pg-w' + k, 40 + k * 190, 226, 100, p.x, PG_TN[k]); }).join('') +
      PG.map(function (p, k) {
        return cap('gmd-a-pg-wc' + k, 10 + k * 190, 330, 160, 'w = <b>' + PG_W[k] + '</b> · ' + PG_LABEL[k] + '<br>contrast ' + f2(p.contrast) +
          '<br>clipped ' + p.clipped + '/64', PG_TN[k]);
      }).join('') +
      moral('gmd-a-pg-moral', 398, 'Seed = layout · prompt = content · guidance = how hard to obey'),
    steps: [
      { line: [5, 6, 7, 8, 9, 10, 11, 12], say: 'The same sampler as last lesson, now with two knobs: the <b>seed</b> and the <b>guidance scale w</b>.', run: function (a) {
        pgSeeds(a, 0);
      }, wait: 2600 },
      { line: [6, 14], say: 'Seed 42 gives one starting noise. The brightest corner of that noise wins: the sun lands <b>' + QN[PG_Q[0]] + '</b>.', run: function (a) {
        pgSeeds(a, 1);
      }, wait: 2800 },
      { line: [15, 16], say: 'Run seed 42 again: <b>' + PG_SAME + ' of 64</b> pixels are identical. Same seed + same settings = the same image. Save seeds to reproduce work.', run: function (a) {
        pgSeeds(a, 2);
        a.send('gmd-a-pg-s0', 'gmd-a-pg-s1', '= ');
      }, wait: 3200 },
      { line: 17, say: 'Seed 7 starts from different noise, so the sun lands <b>' + QN[PG_Q[2]] + '</b>. The prompt did not change — the layout did.', run: function (a) {
        pgSeeds(a, 3);
      }, wait: 3000 },
      { line: [0, 1, 2, 3], say: '<b>Guidance</b>: run the model twice per step, with and without the prompt, then push the guess <b>w times</b> along the difference.', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg'); a.add('gmd-a-pg-neg', 'hidden');
      }, wait: 3200 },
      { line: [19, 20, 21], say: 'w = 0 uses only the no-prompt guess: no sun at all (contrast ' + f2(PG[0].contrast) + '). w = 1 is the plain prompt: a clean sun.', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg');
        pgWs(a, 2);
      }, wait: 3200 },
      { line: [19, 20, 21], say: 'w = 3 pushes harder: more contrast (' + f2(PG[2].contrast) + '), and ' + PG[2].clipped + ' pixels already hit the limit and are <b>clipped</b>.', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg');
        pgWs(a, 3);
      }, wait: 3000 },
      { line: [19, 20, 22], say: 'w = 9 overshoots: <b>' + PG[3].clipped + ' of 64</b> pixels clipped and stray bright pixels appear. Too much guidance = burnt, over-saturated images.', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg');
        pgWs(a, 4);
      }, wait: 3400 },
      { line: [0, 2], say: 'A <b>negative prompt</b> replaces the empty prompt in u, so guidance pushes <b>away</b> from it (e.g. “blurry”). Real tools default to w ≈ 4–8.', run: function (a) {
        pgSeeds(a, 3); a.show('gmd-a-pg-cfg'); a.rm('gmd-a-pg-neg', 'hidden');
        pgWs(a, 4);
      }, wait: 3400 },
      { line: [14, 17, 19], say: 'Three knobs, three jobs: keep the seed to reproduce, write the prompt for content, tune w for strength.', run: function (a) {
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
    level: 'core', id: 'inpainting', title: 'Inpainting & Editing', pillar: 'Editing', file: 'edit.py',
    tag: '<b>Inpainting</b> regenerates only the pixels under a <b>mask</b>. <b>Image-to-image</b> starts from your picture plus some noise; <b>strength</b> sets how much may change.',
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
      I('gmd-a-ip-tl', 30, 8, 'inpaint · prompt <b>“a cloud”</b> · mask = top right', { cls: 'label hidden' }) +
      grid('gmd-a-ip-ph', 30, 40, 112, IP_ORIG, 'blue') +
      I('gmd-a-ip-m', 86, 40, '<span>mask</span>', { w: 56, h: 56, cls: 'gmd-a-mask hidden' }) +
      cap('gmd-a-ip-pc', 20, 156, 132, 'photo · sun top left') +
      IP.x.slice(1).map(function (x, k) { return grid('gmd-a-ip-x' + k, IP_X[k], 56, 80, x, 'purple'); }).join('') +
      IP.x.slice(1).map(function (x, k) { return cap('gmd-a-ip-xc' + k, IP_X[k] - 10, 140, 100, 'step ' + (k + 1) + ' · ' + S[k + 1]); }).join('') +
      grid('gmd-a-ip-fin', 606, 40, 112, IP.out, 'green') +
      I('gmd-a-ip-fm', 662, 40, '', { w: 56, h: 56, cls: 'gmd-a-mask green hidden' }) +
      cap('gmd-a-ip-fc', 584, 156, 156, 'outside mask: <b>' + IP_OUT_CH + ' of ' + (64 - IP_IN) + '</b> changed', 'green') +
      I('gmd-a-ip-el', 30, 200, 'image-to-image · prompt <b>“a moon”</b> · seed 42', { cls: 'label hidden' }) +
      grid('gmd-a-ip-src', 30, 240, 96, IP_ORIG, 'blue') +
      cap('gmd-a-ip-sc', 10, 340, 136, 'photo + noise<br>(how much = strength)') +
      IP_E.map(function (e, k) { return grid('gmd-a-ip-e' + k, 230 + k * 190, 240, 96, e.x, k === 2 ? 'red' : 'green'); }).join('') +
      IP_E.map(function (e, k) {
        return cap('gmd-a-ip-ec' + k, 188 + k * 190, 340, 180, 'strength <b>' + IP_ST[k] + '</b><br>' + e.calls + ' model calls · diff ' + f2(e.d) + '<br>' +
          (e.q === 0 ? 'same place' : 'moved: ' + QN[e.q]), k === 2 ? 'red' : 'green');
      }).join('') +
      moral('gmd-a-ip-moral', 398, 'The mask says where; strength says how much'),
    steps: [
      { line: 23, say: 'ShopCo has a photo: a sun in an empty sky. They want a <b>cloud</b> in the top right — and nothing else may change.', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc');
      }, wait: 2800 },
      { line: [0, 23], say: 'Paint a <b>mask</b> over the area to regenerate: ' + IP_IN + ' pixels. The other ' + (64 - IP_IN) + ' are “known”.', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m');
      }, wait: 2800 },
      { line: [1, 3, 4, 5, 6], say: 'Sampling starts from noise as usual. The model also sees the mask, so it draws the cloud <b>inside the box</b>.', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m');
        ipUpTo(a, 1);
      }, wait: 3000 },
      { line: [2, 7, 8, 9, 10], say: 'After every step, pixels <b>outside</b> the mask are replaced by the original photo, noised to the same level — so the edges blend in.', run: function (a) {
        a.show('gmd-a-ip-tl gmd-a-ip-ph gmd-a-ip-pc gmd-a-ip-m');
        ipUpTo(a, 3);
      }, wait: 3200 },
      { line: [3, 9, 10, 11], say: 'At the last step the noise is 0, so outside the mask it is exactly the photo: <b>' + IP_OUT_CH + ' of ' + (64 - IP_IN) + '</b> pixels changed. The cloud sits next to the sun.', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
      }, wait: 3200 },
      { line: [13, 14, 15, 16], say: '<b>Image-to-image</b>: start from the photo <b>plus</b> some noise, and skip the early steps. <b>Strength</b> = how much noise is added.', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 0);
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20, 24], say: 'Strength 0.3: only ' + IP_E[0].calls + ' model calls. The layout survives, so the sun becomes a <b>moon in the same place</b>.', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 1);
      }, wait: 3200 },
      { line: [14, 15, 16], say: 'Strength 0.6 still keeps the place. Strength 1.0 is pure noise again: the photo is forgotten and the moon lands <b>' + QN[IP_E[2].q] + '</b>.', run: function (a) {
        a.show('gmd-a-ip-tl'); ipTop(a);
        ipEdits(a, 3);
      }, wait: 3400 },
      { line: [0, 13], say: 'Use a mask for local fixes, low strength for restyles, high strength only when you want something new.', run: function (a) {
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
        ['This lesson vs “Diffusion Models”', 'The AI track’s Diffusion Models lesson covers the training maths (forward noising, predicting ε). This one is the user’s view: what one sampling step does and why steps cost time'],
        ['One step', 'The model guesses the clean image (or the noise), then the sampler keeps a smaller share of noise. DDIM, Euler and DPM-Solver are different update rules'],
        ['Steps', 'Typical samplers use 20–50 steps; distilled “turbo” or consistency models use 1–8'],
        ['Text conditioning', 'A text encoder turns the prompt into vectors; the denoiser reads them through cross-attention at every step']
      ],
      pitfalls: [
        'Thinking more steps always helps: after a point, extra steps cost time but barely change the image.',
        'Comparing two settings with different seeds — the seed alone changes the picture, so fix it when you test.',
        'Forgetting that every step is a full model call: steps × resolution × batch size is your GPU bill.'
      ],
      uses: [
        'Text-to-image tools for marketing images, concept art and mock-ups.',
        'The same loop powers video, audio and 3-D generation with different data shapes.',
        'Fast few-step models make live previews possible while the user types.'
      ],
      interview: [
        { q: 'Why does a diffusion model need many steps?', a: 'Each step only removes part of the noise. The model is trained to make a small, reliable correction at a given noise level; big jumps make its guesses blurry or wrong. Fewer steps need special samplers or distilled models.' },
        { q: 'Why does the layout appear before the details?', a: 'At high noise only coarse structure is visible, so the guesses fix the big shapes first. Fine details can only be judged once most noise is gone, so they come in the last steps.' },
        { q: 'What does the text encoder do in text-to-image?', a: 'It turns the prompt into a sequence of vectors. The denoiser attends to those vectors at every step, so the prompt steers every guess.' }
      ]
    },
    'prompts-guidance': {
      facts: [
        ['Seed', 'Sets the starting noise. Same model + prompt + seed + settings → the same image'],
        ['Classifier-free guidance', '<code>g = u + w·(c − u)</code>: c is the guess with the prompt, u without (or with the negative prompt)'],
        ['Cost', 'CFG runs the model twice per step, so it roughly doubles compute; some distilled models bake guidance in'],
        ['Typical w', 'Many image tools default to about 4–8; too high gives burnt colours and artifacts']
      ],
      pitfalls: [
        'Expecting a seed to give the same picture on a different model version, sampler or resolution — it will not.',
        'Fixing a bad image by raising guidance: it often over-saturates instead of following the prompt better.',
        'Long negative prompts copied from the internet that fight the main prompt.'
      ],
      uses: [
        'Store prompt, seed, model version and settings with every asset so it can be reproduced or audited.',
        'Generate a grid of seeds, pick the best layout, then refine that seed.',
        'Negative prompts to avoid unwanted styles or objects.'
      ],
      interview: [
        { q: 'Why does the same prompt give different images?', a: 'Each run starts from different random noise. The noise decides the early, coarse structure, so the layout changes; fixing the seed fixes the noise.' },
        { q: 'Explain classifier-free guidance.', a: 'Run the denoiser with and without the prompt, take the difference, and scale it by w. w = 1 is plain conditioning; larger w follows the prompt more strongly at the cost of diversity and, if too high, image quality.' },
        { q: 'How does a negative prompt work?', a: 'It replaces the empty prompt in the unconditional branch, so the guidance direction points away from the negative concept.' }
      ]
    },
    'inpainting': {
      facts: [
        ['Mask', 'White (1) = regenerate, black (0) = keep. Feathering the edge helps blending'],
        ['Known region', 'Each step pastes the original (noised to the current level) outside the mask; dedicated inpainting models also take the mask and photo as inputs'],
        ['Strength', 'In image-to-image, strength 0.3 runs only the last ~30% of the steps; 1.0 ignores the input image'],
        ['Instruction editing', 'Newer models take “make it night” as text and edit the whole image while keeping identity']
      ],
      pitfalls: [
        'A mask that is too tight: the new object has no room and its edges look cut out.',
        'Using high strength for a small change: layout, faces and text drift.',
        'Editing photos of real people without consent — see the Rights, Consent & Likeness lesson.'
      ],
      uses: [
        'Removing an object, replacing a background or extending an image beyond its border (outpainting).',
        'Product shots: keep the product pixels exact, regenerate the scene around it.',
        'Restyling a sketch or photo with low strength.'
      ],
      interview: [
        { q: 'How do you guarantee pixels outside the mask do not change?', a: 'Replace them with the original at every step and composite the original back at the end. Some models still change them slightly through the VAE, so a final paste-back is common.' },
        { q: 'What does strength do in image-to-image?', a: 'It sets how much noise is added to the input and so how many denoising steps run. Low strength keeps layout and colours; high strength lets the model change more, and 1.0 is the same as text-to-image.' },
        { q: 'Inpainting vs outpainting?', a: 'Inpainting fills a masked area inside the image; outpainting enlarges the canvas and fills the new border area, using the original as known context.' }
      ]
    }
  });
})();
