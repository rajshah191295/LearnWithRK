/* Generative Media track — advanced lessons (builder B): latent space & VAEs, watermarks & content
 * provenance, rights / consent / likeness.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: advanced.css (every class and id prefixed gmd-b-; shared helpers there are reused by realworld.js). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var PF = 'gmd-b-';
  /* prefix every id: P('a b') -> 'gmd-b-a gmd-b-b' */
  var P = function (s) {
    return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return PF + x; }).join(' ');
  };
  var moral = function (id, y, text) { return I(P(id), 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var pids = function (p, n) { return range(n).map(function (k) { return PF + p + k; }); };
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var vec = function (v) { return '[' + num(v[0]) + ', ' + num(v[1]) + ']'; };
  var wire = function (id, x1, y1, x2, y2, cls, mk) {
    return '<path id="' + P(id) + '" class="wire ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  var field = function (label, id, val) {
    return '<div class="field"><i>' + label + '</i><b id="' + P(id) + '">' + (val === undefined ? '–' : val) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Latent space & VAEs ======================= */
  var LS_PX = 512 * 512 * 3, LS_LT = 64 * 64 * 4, LS_RATIO = LS_PX / LS_LT;
  var LS_MU = [0.8, -0.4], LS_LV = [-2, -2], LS_EPS = [0.5, -1.0];
  var LS_SD = LS_LV.map(function (l) { return Math.exp(0.5 * l); });
  var LS_Z = LS_MU.map(function (m, k) { return m + LS_SD[k] * LS_EPS[k]; });
  var LS_KL = 0.5 * LS_MU.reduce(function (s, m, k) { return s + m * m + Math.exp(LS_LV[k]) - 1 - LS_LV[k]; }, 0);
  var LS_X = [0.9, 0.2, 0.7, 0.1], LS_XH = [0.8, 0.3, 0.7, 0.2];
  var LS_REC = LS_X.reduce(function (s, v, k) { return s + (v - LS_XH[k]) * (v - LS_XH[k]); }, 0) / LS_X.length;
  var LS_BETA = 0.01, LS_LOSS = LS_REC + LS_BETA * LS_KL;
  var LS_ZB = [-0.6, 0.9];
  var LS_VAE = [LS_Z, LS_ZB, [0.7, 0.6], [-0.5, -0.6]];
  var LS_AE = [[2.4, 1.8], [-2.6, 2.0], [2.7, -2.2], [-2.3, -2.5]];
  var LS_S = [0.3, 0.2];
  var dist = function (p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); };
  var nearest = function (pts) { return Math.min.apply(null, pts.map(function (p) { return dist(p, LS_S); })); };
  var LS_DAE = nearest(LS_AE), LS_DVAE = nearest(LS_VAE);
  var LS_T = [0, 0.25, 0.5, 0.75, 1];
  var LS_MIX = LS_T.map(function (t) { return [(1 - t) * LS_Z[0] + t * LS_ZB[0], (1 - t) * LS_Z[1] + t * LS_ZB[1]]; });
  if (LS_PX !== 786432 || LS_LT !== 16384 || LS_RATIO !== 48 || num(LS_SD[0]) !== '0.37' || vec(LS_Z) !== '[0.98, −0.77]' ||
    num(LS_KL) !== '1.54' || LS_REC.toFixed(4) !== '0.0075' || LS_LOSS.toFixed(3) !== '0.023' ||
    num(LS_DAE) !== '2.64' || num(LS_DVAE) !== '0.57' || vec(LS_MIX[2]) !== '[0.19, 0.07]') throw new Error('latent-space: data');

  var LS_O = [190, 262], LS_SC = 40;
  var lsPt = function (v) { return [Math.round(LS_O[0] + v[0] * LS_SC), Math.round(LS_O[1] - v[1] * LS_SC)]; };
  var lsDot = function (id, v, r, label, cls) {
    var p = lsPt(v);
    return I(P(id), p[0] - r, p[1] - r, label || '', { w: 2 * r, h: 2 * r, cls: 'gmd-b-pt ' + cls + ' hidden' });
  };
  var LS_R = 40; /* prior circle radius in px = 1 unit */
  var lsBlob = (function () {
    var p = lsPt(LS_MU), r = Math.round(2 * LS_SD[0] * LS_SC);
    return I(P('ls-blob'), p[0] - r, p[1] - r, '', { w: 2 * r, h: 2 * r, cls: 'gmd-b-blob amber hidden' });
  })();

  S.push({
    level: 'adv', id: 'latent-space', title: 'Latent Space & VAEs', pillar: 'Latent space', file: 'latent.py',
    tag: 'Image models work in a small <b>latent space</b>: a VAE squeezes 786,432 pixel values into 16,384 numbers, and its <b>KL</b> term keeps that space smooth enough to sample and blend.',
    code: [
      'import numpy as np',
      'rng = np.random.default_rng(0)',
      '',
      '# a 512x512 RGB image vs its latent',
      'pixels = 512 * 512 * 3     # 786,432',
      'latent = 64 * 64 * 4       # 16,384',
      'ratio = pixels // latent   # 48x smaller',
      '',
      'def encode(x):             # a distribution',
      '    return enc_net(x)      # mu, logvar',
      '',
      'def sample(mu, logvar):    # reparam trick',
      '    std = np.exp(0.5 * logvar)',
      '    eps = rng.standard_normal(mu.shape)',
      '    return mu + std * eps',
      '',
      'def kl(mu, logvar):        # pull to N(0,1)',
      '    return 0.5 * np.sum(mu**2 - 1',
      '        + np.exp(logvar) - logvar)',
      '',
      'def vae_loss(x, beta=0.01):',
      '    mu, logvar = encode(x)',
      '    x_hat = decode(sample(mu, logvar))',
      '    rec = np.mean((x - x_hat) ** 2)',
      '    return rec + beta * kl(mu, logvar)',
      '',
      'def lerp(za, zb, t):       # blend 2 codes',
      '    return (1 - t) * za + t * zb'
    ].join('\n'),
    html: svg(
      wire('ls-w0', 200, 52, 220, 52, '', true) + wire('ls-w1', 302, 52, 316, 52, '', true) +
      wire('ls-w2', 488, 52, 508, 52, '', true) + wire('ls-w3', 590, 52, 602, 52, '', true) +
      wire('ls-ax', 44, LS_O[1], 336, LS_O[1], 'gmd-b-axis') + wire('ls-ay', LS_O[0], 136, LS_O[0], 384, 'gmd-b-axis') +
      '<path id="' + P('ls-prior') + '" class="wire dashed gmd-b-prior" d="M' + (LS_O[0] - LS_R) + ',' + LS_O[1] +
      ' a' + LS_R + ',' + LS_R + ' 0 1,0 ' + 2 * LS_R + ',0 a' + LS_R + ',' + LS_R + ' 0 1,0 ' + (-2 * LS_R) + ',0"/>' +
      wire('ls-path', lsPt(LS_Z)[0], lsPt(LS_Z)[1], lsPt(LS_ZB)[0], lsPt(LS_ZB)[1], 'gmd-b-lerp')
    ) +
      I(P('ls-img'), 30, 20, '<div class="hd">image · 512×512×3</div><div class="gmd-b-big"><b>' + fmt(LS_PX) + '</b> numbers</div>',
        { w: 170, cls: 'card blue hidden' }) +
      I(P('ls-enc'), 222, 36, 'encoder', { w: 80, h: 32, cls: 'gmd-b-box purple hidden' }) +
      I(P('ls-lat'), 318, 20, '<div class="hd">latent · 64×64×4</div><div class="gmd-b-big"><b>' + fmt(LS_LT) + '</b> numbers</div>',
        { w: 170, cls: 'card amber hidden' }) +
      I(P('ls-dec'), 510, 36, 'decoder', { w: 80, h: 32, cls: 'gmd-b-box purple hidden' }) +
      I(P('ls-out'), 604, 20, '<div class="hd">reconstruction</div><div class="gmd-b-big">x̂ ≈ x</div>', { w: 166, cls: 'card green hidden' }) +
      I(P('ls-ratio'), 318, 92, '<b>' + LS_RATIO + '×</b> fewer numbers to work on', { cls: 'label hidden' }) +
      I(P('ls-plot'), 30, 120, '<span class="region-l">2-D latent space (toy)</span>', { w: 320, h: 270, cls: 'region hidden' }) +
      I(P('ls-pl'), LS_O[0] + 30, LS_O[1] - 58, 'N(0, 1)', { cls: 'gmd-b-tiny hidden' }) +
      lsBlob +
      lsDot('ls-z', LS_Z, 8, '', 'red') +
      lsDot('ls-zb', LS_ZB, 8, '', 'blue') +
      lsDot('ls-v2', LS_VAE[2], 6, '', 'green') + lsDot('ls-v3', LS_VAE[3], 6, '', 'green') +
      LS_AE.map(function (v, i) { return lsDot('ls-ae' + i, v, 7, '', 'gray'); }).join('') +
      lsDot('ls-s', LS_S, 7, '', 'amber gmd-b-ring') +
      LS_MIX.slice(1, 4).map(function (v, i) { return lsDot('ls-m' + i, v, 5, '', 'purple'); }).join('') +
      I(P('ls-dist'), 380, 120, '<div class="hd">encoder output · red mug</div>' +
        field('mean μ', 'ls-mu', vec(LS_MU)) + field('σ = exp(½ · logvar)', 'ls-sd', vec(LS_SD)) +
        field('z = μ + σ · ε', 'ls-zv'), { w: 390, cls: 'card amber hidden' }) +
      I(P('ls-loss'), 380, 264, '<div class="hd">VAE loss</div>' +
        field('reconstruction (MSE)', 'ls-rec') + field('KL to N(0, 1)', 'ls-kl') +
        field('loss = rec + ' + LS_BETA + ' × KL', 'ls-tot'), { w: 390, cls: 'card purple hidden' }) +
      I(P('ls-gap'), 380, 264, '<div class="hd">decode a random z = ' + vec(LS_S) + '</div>' +
        field('nearest · plain autoencoder', 'ls-dae', num(LS_DAE) + ' away ✗') +
        field('nearest · VAE', 'ls-dvae', num(LS_DVAE) + ' away ✓') +
        '<div class="gmd-b-small">Far from every code = the decoder never learned it → mush.</div>', { w: 390, cls: 'card amber hidden' }) +
      I(P('ls-mix'), 380, 264, '<div class="hd">lerp: red mug → blue mug</div><div class="gmd-b-thumbs">' +
        LS_T.map(function (t) {
          return '<div><span class="gmd-b-thumb" style="background:color-mix(in srgb, var(--blue) ' + Math.round(t * 100) + '%, var(--red))"></span>' +
            '<small>t = ' + t + '</small></div>';
        }).join('') + '</div>', { w: 390, cls: 'card purple hidden' }) +
      I(P('ls-cost'), 380, 120, 'A diffusion model denoises the <b>' + fmt(LS_LT) + '</b>-number latent at every step, not the <b>' + fmt(LS_PX) +
        '</b> pixels: about <b>' + LS_RATIO + '×</b> less data per step. The decoder turns the result into pixels once, at the end.',
        { w: 390, cls: 'gmd-b-note blue hidden' }) +
      moral('ls-moral', 400, 'Compress, keep the space smooth, then generate there'),
    steps: [
      { line: [3, 4], say: 'A 512×512 colour image is <b>' + fmt(LS_PX) + '</b> numbers. Denoising all of them 30 times is slow.', run: function (a) {
        a.show(P('ls-img'));
      }, wait: 2400 },
      { line: [5, 6], say: 'A <b>VAE encoder</b> squeezes it into a 64×64×4 <b>latent</b>: ' + fmt(LS_LT) + ' numbers, <b>' + LS_RATIO + '× smaller</b>.', run: function (a) {
        a.show(P('ls-enc ls-lat ls-ratio'));
        a.draw(P('ls-w0 ls-w1'));
      }, wait: 2800 },
      { line: [8, 9], say: 'A VAE encoder does not output one point. It outputs a <b>mean μ</b> and a spread <b>σ</b>: a small cloud in latent space.', run: function (a) {
        a.show(P('ls-plot ls-pl ls-dist ls-blob'));
        a.draw(P('ls-ax ls-ay ls-prior'));
      }, wait: 3000 },
      { line: [11, 12, 13, 14], say: '<b>Reparameterisation</b>: z = μ + σ · ε with random ε = ' + vec(LS_EPS) + '. Here z = <b>' + vec(LS_Z) + '</b>, inside the cloud.', run: function (a) {
        a.set(P('ls-zv'), vec(LS_Z));
        a.show(P('ls-z'));
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: 'The <b>decoder</b> rebuilds the image from z. Reconstruction error (MSE on our 4 toy pixels) = <b>' + LS_REC.toFixed(4) + '</b>.', run: function (a) {
        a.show(P('ls-dec ls-out ls-loss'));
        a.draw(P('ls-w2 ls-w3'));
        a.later(400, function () { a.set(P('ls-rec'), LS_REC.toFixed(4)); });
      }, wait: 3000 },
      { line: [16, 17, 18, 24], say: 'The <b>KL</b> term pulls every cloud towards N(0, 1), the dashed circle. KL = <b>' + num(LS_KL) + '</b>, so loss = <b>' + LS_LOSS.toFixed(3) + '</b>.', run: function (a) {
        a.set(P('ls-rec'), LS_REC.toFixed(4));
        a.set(P('ls-kl'), num(LS_KL));
        a.set(P('ls-tot'), LS_LOSS.toFixed(3));
        a.flash(P('ls-prior'), 'pulse');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'Why it matters: a plain autoencoder scatters codes far apart (gray). A random z lands <b>' + num(LS_DAE) +
        '</b> from any code → mush. In a VAE the nearest code is only <b>' + num(LS_DVAE) + '</b> away.', run: function (a) {
        a.hide(P('ls-loss ls-mix ls-m0 ls-m1 ls-m2'));
        a.show(P('ls-gap ls-s ls-zb ls-v2 ls-v3'));
        a.show(pids('ls-ae', LS_AE.length));
      }, wait: 3600 },
      { line: [26, 27], say: 'A smooth space can be <b>blended</b>: walk in a straight line from the red mug’s code to the blue mug’s and decode each step.', run: function (a) {
        a.hide(P('ls-gap ls-s ls-v2 ls-v3'));
        a.hide(pids('ls-ae', LS_AE.length));
        a.show(P('ls-mix ls-zb'));
        a.draw(P('ls-path'));
        a.later(400, function () { a.show(P('ls-m0 ls-m1 ls-m2')); });
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'Diffusion runs <b>in this latent</b> and decodes once at the end. Compress first, then generate there.', run: function (a) {
        a.hide(P('ls-dist'));
        a.show(P('ls-cost ls-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Watermarks & content provenance ======================= */
  var PV_X = [42, 48, 51, 46, 39, 44, 55, 58, 36, 41, 49, 53, 33, 38, 45, 50];
  var PV_K = [-1, 1, -1, -1, 1, 1, 1, -1, -1, 1, 1, -1, -1, 1, -1, 1];
  var PV_D = 3, PV_T = 1.5;
  var PV_NOISE = [1, -1, 0, 2, -2, 1, 0, -1, 1, 0, -1, 1, -2, 0, 1, -1];
  var PV_Y = PV_X.map(function (v, i) { return v + PV_D * PV_K[i]; });
  var PV_N = PV_Y.map(function (v, i) { return v + PV_NOISE[i]; });
  var PV_PAINT = 30;
  var PV_H = PV_Y.map(function (v, i) { return i >= 8 ? PV_PAINT : v; });
  var pvScore = function (px) {
    var m = px.reduce(function (s, v) { return s + v; }, 0) / px.length;
    return px.reduce(function (s, v, i) { return s + PV_K[i] * (v - m); }, 0) / px.length;
  };
  var pvFp = function (px) { return px.reduce(function (s, v, i) { return s + (i + 1) * v; }, 0) % 9973; };
  var PV_EDIT = 5, PV_ED = 10;
  var PV_E = PV_Y.map(function (v, i) { return i === PV_EDIT ? v + PV_ED : v; });
  var PV_S = [pvScore(PV_X), pvScore(PV_Y), pvScore(PV_N), pvScore(PV_H)];
  var PV_F = pvFp(PV_Y), PV_FE = pvFp(PV_E);
  if (num(PV_S[0]) !== '0.00' || num(PV_S[1]) !== '3.00' || num(PV_S[2]) !== '2.56' || num(PV_S[3]) !== '0.81' ||
    PV_F !== 6146 || PV_FE !== 6206 || !(PV_S[2] >= PV_T) || PV_S[3] >= PV_T) throw new Error('provenance: data');

  var PV_CELL = function (gx, gy, i) { return [gx + (i % 4) * 46, gy + Math.floor(i / 4) * 46]; };
  var pvPx = function (a, px) { px.forEach(function (v, i) { a.text(P('pv-p' + i), String(v)); a.css(P('pv-p' + i), '--v', String(v)); }); };
  var pvMark = function (v, ok) { return num(v) + (ok ? ' ✓' : ' ✗'); };

  S.push({
    level: 'adv', id: 'provenance', title: 'Watermarks & Content Provenance', pillar: 'Provenance', file: 'provenance.py',
    tag: 'Two tools tell people where media came from: an invisible <b>watermark</b> inside the pixels, and signed <b>content credentials</b> beside them. Each fails differently, so use both.',
    code: [
      'import json, numpy as np',
      '',
      'def embed(px, key, d=3):     # invisible',
      '    return px + d * key       # +/-3 shift',
      '',
      'def detect(px, key, t=1.5):',
      '    s = np.mean(key * (px - px.mean()))',
      '    return s, s >= t',
      '',
      'def fp(px):                  # real: SHA-256',
      '    w = np.arange(1, px.size + 1)',
      '    return int(w @ px.ravel()) % 9973',
      '',
      'def manifest(px, claims):    # C2PA-style',
      '    m = dict(claims, hash=fp(px))',
      '    return m, sign(json.dumps(m))',
      '',
      'def verify(px, m, sig):',
      '    if m is None:',
      '        return "no credentials"',
      '    if not check_sig(m, sig):',
      '        return "manifest tampered"',
      '    if fp(px) != m["hash"]:',
      '        return "pixels changed"',
      '    return "valid"',
      '',
      'y = embed(img, KEY)          # at creation',
      'm, sig = manifest(y, {"gen": "sim-v2"})'
    ].join('\n'),
    html: svg() +
      I(P('pv-il'), 30, 28, 'generated image · <b>4×4 toy pixels</b>', { cls: 'label hidden' }) +
      PV_X.map(function (v, i) {
        var c = PV_CELL(30, 54, i);
        return I(P('pv-p' + i), c[0], c[1], String(v), { w: 42, h: 42, cls: 'gmd-b-px hidden', style: '--v:' + v + ';' });
      }).join('') +
      I(P('pv-kl'), 236, 28, 'secret key · <b>+1 / −1</b>', { cls: 'label hidden' }) +
      PV_K.map(function (k, i) {
        var c = PV_CELL(236, 54, i);
        return I(P('pv-k' + i), c[0], c[1], k > 0 ? '+' : '−', { w: 42, h: 42, cls: 'gmd-b-key ' + (k > 0 ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(P('pv-det'), 450, 34, '<div class="hd">watermark detector · threshold ' + PV_T + '</div>' +
        field('no mark', 'pv-s0') + field('watermarked', 'pv-s1') +
        field('re-saved with noise', 'pv-s2') + field('half painted over', 'pv-s3'), { w: 320, cls: 'card purple hidden' }) +
      I(P('pv-man'), 30, 246, '<div class="hd">content credentials · signed manifest</div>' +
        field('claims', 'pv-cl', 'gen: sim-v2 · action: created') + field('fingerprint of pixels', 'pv-fp', String(PV_F)) +
        field('signature', 'pv-sg', 'ShopCo Studio key ✓'), { w: 390, cls: 'card blue hidden' }) +
      I(P('pv-ver'), 450, 246, '<div class="hd">verify on upload</div>' +
        field('fingerprint now', 'pv-fn') + field('result', 'pv-res'), { w: 320, cls: 'card gray hidden' }) +
      I(P('pv-lay'), 450, 246, '<div class="hd">layer them</div>' +
        '<div class="gmd-b-small"><b>Watermark</b> survives copying but can be weakened by heavy edits.<br><b>Credentials</b> carry rich history but are lost when metadata is stripped.<br><b>Visible label</b> tells people directly.</div>',
        { w: 320, cls: 'card green hidden' }) +
      moral('pv-moral', 400, 'Mark it inside, sign it beside, label it on top'),
    steps: [
      { line: [26], say: 'ShopCo’s image generator has just made a picture. Here it is as <b>16 toy pixel values</b>.', run: function (a) {
        a.show(P('pv-il')); a.show(pids('pv-p', 16));
        pvPx(a, PV_X);
      }, wait: 2400 },
      { line: [2, 3, 26], say: '<b>Watermark</b>: add +3 where a secret key is +1 and −3 where it is −1. The change is too small to see.', run: function (a) {
        a.show(P('pv-kl')); a.show(pids('pv-k', 16));
        a.later(400, function () { pvPx(a, PV_Y); a.flash(pids('pv-p', 16), 'changed'); });
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'The detector multiplies the pixels by the key. Unmarked: <b>' + num(PV_S[0]) + '</b>. Marked: <b>' + num(PV_S[1]) +
        '</b>, above the ' + PV_T + ' threshold.', run: function (a) {
        a.show(P('pv-det'));
        pvPx(a, PV_Y);
        a.set(P('pv-s0'), pvMark(PV_S[0], false)); a.set(P('pv-s1'), pvMark(PV_S[1], true));
      }, wait: 3000 },
      { line: [5, 6, 7], say: 'Re-compression adds noise, and the score still passes (<b>' + num(PV_S[2]) + '</b>). Paint over half the image and it drops to <b>' +
        num(PV_S[3]) + '</b>: the mark is lost.', run: function (a) {
        a.set(P('pv-s2'), pvMark(PV_S[2], true));
        pvPx(a, PV_H);
        a.add(pids('pv-p', 16).slice(8), 'gmd-b-painted');
        a.later(300, function () { a.set(P('pv-s3'), pvMark(PV_S[3], false)); });
      }, wait: 3400 },
      { line: [9, 10, 11, 13, 14, 15], say: '<b>Content credentials</b> (C2PA-style): a manifest with claims and a <b>fingerprint</b> of the pixels, signed with the studio’s key.', run: function (a) {
        pvPx(a, PV_Y);
        a.rm(pids('pv-p', 16), 'gmd-b-painted');
        a.show(P('pv-man'));
      }, wait: 3000 },
      { line: [17, 22, 23, 24], say: 'On upload a site recomputes the fingerprint: <b>' + PV_F + '</b> = ' + PV_F + ', signature checks out → <b>valid</b>.', run: function (a) {
        a.show(P('pv-ver'));
        tone(a, P('pv-ver'), 'green');
        a.set(P('pv-fn'), String(PV_F)); a.set(P('pv-res'), 'valid ✓');
      }, wait: 3000 },
      { line: [22, 23], say: 'Change one pixel by ' + PV_ED + ' and the fingerprint becomes <b>' + PV_FE + '</b>: “pixels changed”. Honest editors add a new signed edit step instead.', run: function (a) {
        a.text(P('pv-p' + PV_EDIT), String(PV_E[PV_EDIT])); a.add(P('pv-p' + PV_EDIT), 'gmd-b-edit');
        tone(a, P('pv-ver'), 'red');
        a.set(P('pv-fn'), String(PV_FE)); a.set(P('pv-res'), 'pixels changed ✗');
      }, wait: 3200 },
      { line: [18, 19], say: 'A screenshot or a re-upload can <b>strip</b> the manifest. “No credentials” means <b>unknown</b>, not fake and not real.', run: function (a) {
        a.text(P('pv-p' + PV_EDIT), String(PV_Y[PV_EDIT])); a.rm(P('pv-p' + PV_EDIT), 'gmd-b-edit');
        a.add(P('pv-man'), 'gmd-b-gone');
        tone(a, P('pv-ver'), 'amber');
        a.set(P('pv-fn'), '–'); a.set(P('pv-res'), 'no credentials → unknown');
      }, wait: 3200 },
      { line: [26, 27], say: 'Each tool fails in a different way, so platforms <b>layer</b> them: watermark, credentials and a visible label.', run: function (a) {
        a.hide(P('pv-ver'));
        a.show(P('pv-lay pv-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Rights, consent & likeness ======================= */
  var RC_PEOPLE = [
    { k: 'mika', n: 'Mika Tanaka', uses: ['catalog'], until: '2027-03-31', rev: false },
    { k: 'jordan', n: 'Jordan Avery', uses: ['catalog', 'social'], until: '2027-06-30', rev: true },
    { k: 'sam', n: 'Sam Okafor', uses: ['social'], until: '2026-10-31', rev: false }
  ];
  var RC_TODAY = '2026-12-01';
  /* p: person key (null = synthetic person), u: use, st: style of a named living artist */
  var RC_REQ = [
    { t: 'Mika Tanaka · catalog photo', p: 'mika', u: 'catalog' },
    { t: 'Mika Tanaka · TV advert', p: 'mika', u: 'broadcast' },
    { t: 'Jordan Avery · social post', p: 'jordan', u: 'social' },
    { t: 'Sam Okafor · social post', p: 'sam', u: 'social' },
    { t: 'face from an uploaded photo · catalog', p: 'unknown', u: 'catalog' },
    { t: 'poster “in the style of” a named living illustrator', p: null, u: 'social', st: true },
    { t: 'synthetic model, no real person · catalog', p: null, u: 'catalog' }
  ];
  var RC_REASON = { ok: 'allow', rev: 'block · revoked', exp: 'block · expired', scope: 'block · out of scope', none: 'block · no record', review: 'human review' };
  var rcCheck = function (r) {
    if (r.st) return 'review';
    if (r.p === null) return 'ok';
    var rec = RC_PEOPLE.filter(function (x) { return x.k === r.p; })[0];
    if (!rec) return 'none';
    if (rec.rev) return 'rev';
    if (RC_TODAY > rec.until) return 'exp';
    if (rec.uses.indexOf(r.u) === -1) return 'scope';
    return 'ok';
  };
  var RC_D = RC_REQ.map(rcCheck);
  var rcCount = function (pred) { return RC_D.filter(pred).length; };
  var RC_NOK = rcCount(function (d) { return d === 'ok'; }), RC_NREV = rcCount(function (d) { return d === 'review'; });
  var RC_NBLK = RC_D.length - RC_NOK - RC_NREV;
  var RC_LIC = [{ k: 'own', n: 'made in-house', c: 18, use: true }, { k: 'lic', n: 'licensed', c: 12, use: true },
    { k: 'unk', n: 'source unknown', c: 7, use: false }, { k: 'opt', n: 'creator opted out', c: 3, use: false }];
  var RC_TOT = RC_LIC.reduce(function (s, x) { return s + x.c; }, 0);
  var RC_USE = RC_LIC.reduce(function (s, x) { return s + (x.use ? x.c : 0); }, 0);
  if (RC_D.join() !== 'ok,scope,rev,exp,none,review,ok' || RC_NOK !== 2 || RC_NBLK !== 4 || RC_NREV !== 1 ||
    RC_TOT !== 40 || RC_USE !== 30) throw new Error('rights-consent: data');
  var RC_TONE = { ok: 'green', review: 'amber' };
  var RC_Y = function (i) { return 40 + i * 42; };
  var rcDecide = function (a, i) {
    var d = RC_D[i];
    tone(a, P('rc-r' + i), RC_TONE[d] || 'red');
    a.set(P('rc-d' + i), RC_REASON[d]);
  };
  var rcHot = function (a, list) {
    a.rm(pids('rc-r', RC_REQ.length), 'glow');
    a.rm(pids('rc-p', RC_PEOPLE.length), 'gmd-b-hot');
    list.forEach(function (i) { a.add(P('rc-r' + i), 'glow'); });
  };
  var rcRec = function (a, k) { a.add(P('rc-p' + k), 'gmd-b-hot'); };

  S.push({
    level: 'adv', id: 'rights-consent', title: 'Rights, Consent & Likeness', pillar: 'Consent', file: 'consent.py',
    tag: 'Before generating a <b>real person’s</b> face or voice, check a <b>consent record</b>: who agreed, to which uses, until when, and whether they took it back.',
    code: [
      'from datetime import date',
      'TODAY = date(2026, 12, 1)',
      '',
      'CONSENT = {  # person: (uses, valid until)',
      '  "mika": ({"catalog"}, date(2027, 3, 31)),',
      '  "jordan": ({"catalog", "social"},',
      '             date(2027, 6, 30)),',
      '  "sam": ({"social"}, date(2026, 10, 31)),',
      '}',
      'REVOKED = {"jordan"}   # withdrawn 2026-11',
      '',
      'def check(person, use, style=None):',
      '    if style in LIVING_ARTISTS:',
      '        return "review"      # our policy',
      '    if person is None:',
      '        return "allow"       # synthetic',
      '    if person not in CONSENT:',
      '        return "block: no record"',
      '    if person in REVOKED:',
      '        return "block: revoked"',
      '    uses, until = CONSENT[person]',
      '    if TODAY > until:',
      '        return "block: expired"',
      '    if use not in uses:',
      '        return "block: out of scope"',
      '    return "allow"',
      '',
      'train = [a for a in assets',
      '    if a.licence in {"own", "licensed"}]'
    ].join('\n'),
    html: svg() +
      I(P('rc-hd'), 30, 14, 'generation requests · <b>ShopCo marketing</b>', { cls: 'label hidden' }) +
      RC_REQ.map(function (r, i) {
        return I(P('rc-r' + i), 30, RC_Y(i), '<b class="gmd-b-ix">R' + (i + 1) + '</b><span class="gmd-b-txt">' + r.t + '</span>' +
          '<b class="gmd-b-dec" id="' + P('rc-d' + i) + '">?</b>', { w: 470, h: 36, cls: 'gmd-b-row gray hidden' });
      }).join('') +
      I(P('rc-reg'), 520, 14, '<div class="hd">consent records · today ' + RC_TODAY + '</div>' +
        RC_PEOPLE.map(function (x, k) {
          return '<div class="gmd-b-rec" id="' + P('rc-p' + k) + '"><b>' + x.n + '</b><span>uses: ' + x.uses.join(', ') + '</span>' +
            '<span>' + (x.rev ? 'revoked 2026-11' : 'until ' + x.until) + '</span></div>';
        }).join(''), { w: 250, cls: 'card blue hidden' }) +
      I(P('rc-lic'), 520, 14, '<div class="hd">reference assets · ' + RC_TOT + '</div>' +
        RC_LIC.map(function (x, k) {
          return '<div class="gmd-b-lrow ' + (x.use ? 'green' : 'red') + '"><span>' + x.n + '</span><span class="gmd-b-bar"><i id="' + P('rc-l' + k) +
            '"></i></span><b>' + x.c + '</b></div>';
        }).join('') + field('usable', 'rc-use'), { w: 250, cls: 'card gray hidden' }) +
      I(P('rc-aud'), 520, 250, '<div class="hd">audit log</div>' +
        field('allowed', 'rc-n0') + field('blocked', 'rc-n1') + field('sent to review', 'rc-n2'), { w: 250, cls: 'card purple hidden' }) +
      I(P('rc-law'), 30, 338, 'Laws on likeness, copyright and AI differ by country and change. This is general education, not legal advice.',
        { w: 470, cls: 'gmd-b-note gray hidden' }) +
      moral('rc-moral', 400, 'No record, no likeness'),
    steps: [
      { line: [11], say: 'ShopCo’s marketing team sends <b>' + RC_REQ.length + ' requests</b>. Some show real people.', run: function (a) {
        a.show(P('rc-hd')); a.show(pids('rc-r', RC_REQ.length));
      }, wait: 2400 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: 'Each real person has a <b>consent record</b>: what they agreed to, until when, and whether they took it back.', run: function (a) {
        a.show(P('rc-reg'));
      }, wait: 2800 },
      { line: [16, 18, 20, 21, 23, 25], say: 'R1: Mika agreed to <b>catalog</b> use until 2027-03-31. Today is inside that window → <b>allow</b>.', run: function (a) {
        rcHot(a, [0]); rcRec(a, 0); rcDecide(a, 0);
      }, wait: 2800 },
      { line: [23, 24], say: 'R2: a TV advert was <b>never in scope</b>. Agreeing to one use is not agreeing to all → block, and ask again.', run: function (a) {
        rcDecide(a, 0);
        rcHot(a, [1]); rcRec(a, 0); rcDecide(a, 1);
      }, wait: 3000 },
      { line: [18, 19, 21, 22], say: 'R3: Jordan <b>withdrew</b> consent, so no new work. R4: Sam’s consent <b>expired</b> on 2026-10-31.', run: function (a) {
        rcDecide(a, 1);
        rcHot(a, [2, 3]); rcRec(a, 1); rcRec(a, 2); rcDecide(a, 2); rcDecide(a, 3);
      }, wait: 3200 },
      { line: [16, 17], say: 'R5: a face from an uploaded photo. There is <b>no record</b> of who this is or what they agreed to → block.', run: function (a) {
        rcDecide(a, 2); rcDecide(a, 3);
        rcHot(a, [4]); rcDecide(a, 4);
      }, wait: 3000 },
      { line: [12, 13, 14, 15], say: 'R6 copies a named <b>living artist’s</b> style: ShopCo’s policy sends it to a human. R7 shows a <b>synthetic</b> person → allow.', run: function (a) {
        rcDecide(a, 4);
        rcHot(a, [5, 6]); rcDecide(a, 5); rcDecide(a, 6);
        a.show(P('rc-law'));
      }, wait: 3400 },
      { line: [27, 28], say: 'The same idea applies to data. Only <b>' + RC_USE + ' of ' + RC_TOT + '</b> reference assets have clear rights; unknown or opted-out ones stay out.', run: function (a) {
        rcHot(a, []);
        range(RC_REQ.length).forEach(function (i) { rcDecide(a, i); });
        a.hide(P('rc-reg')); a.show(P('rc-lic'));
        a.later(300, function () {
          RC_LIC.forEach(function (x, k) { a.css(P('rc-l' + k), 'width', (100 * x.c / RC_TOT).toFixed(1) + '%'); });
          a.set(P('rc-use'), RC_USE + ' / ' + RC_TOT + ' = ' + Math.round(100 * RC_USE / RC_TOT) + '%');
        });
      }, wait: 3200 },
      { line: [11, 25], say: 'Log every decision with the record it used: <b>' + RC_NOK + '</b> allowed, <b>' + RC_NBLK + '</b> blocked, <b>' + RC_NREV + '</b> for review.', run: function (a) {
        a.show(P('rc-aud'));
        a.set(P('rc-n0'), String(RC_NOK)); a.set(P('rc-n1'), String(RC_NBLK)); a.set(P('rc-n2'), String(RC_NREV));
        a.show(P('rc-moral'));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'latent-space': {
      facts: [
        ['Latent diffusion', 'Image models such as Stable Diffusion denoise a compressed latent (often 8× smaller per side, 4 channels) and decode it once at the end'],
        ['VAE outputs', 'The encoder gives a mean μ and a log-variance per latent number; <code>z = μ + σ · ε</code> keeps sampling differentiable'],
        ['KL term', '<code>½ Σ (μ² + σ² − 1 − log σ²)</code>: zero when the code is exactly N(0, 1); it keeps the space packed and smooth'],
        ['Not the anomaly lesson', 'The anomaly track uses autoencoder <i>reconstruction error</i> to flag odd data; here the latent is a space to <i>generate</i> in']
      ],
      pitfalls: [
        'Setting the KL weight β too high: codes collapse towards the prior and images come out blurry.',
        'Decoding with a different VAE than the model was trained with — colours and details shift.',
        'Thinking a straight line between two latents always gives meaningful in-between images; for noisy latents spherical interpolation (slerp) often works better.'
      ],
      uses: [
        'Making diffusion fast enough for laptops and phones by working on a latent instead of pixels.',
        'Blending styles or products by interpolating between codes.',
        'Compressing audio and video for generative models in the same way (audio and video VAEs).'
      ],
      interview: [
        { q: 'Why do image diffusion models run in latent space?', a: 'The latent has far fewer numbers (here 48× fewer), so every denoising step is cheaper, while the VAE decoder restores the fine pixel detail once at the end.' },
        { q: 'What is the reparameterisation trick?', a: 'Instead of sampling z directly, sample ε from N(0, 1) and compute z = μ + σ·ε. The randomness sits in ε, so gradients can flow through μ and σ during training.' },
        { q: 'What does the KL term do in a VAE?', a: 'It penalises codes that drift from a standard normal. That keeps the space compact without gaps, so a random or blended code still decodes to a sensible image.' }
      ]
    },
    'provenance': {
      facts: [
        ['Invisible watermark', 'A hidden pattern added to pixels (or audio samples) at creation; a detector with the key finds it statistically'],
        ['Content credentials', 'A signed manifest (C2PA is an open standard for this, as of 2026) that records who made the media, with what tool, and which edits followed'],
        ['Fingerprint', 'A cryptographic hash such as SHA-256 of the content; any change to the pixels changes it'],
        ['Rules', 'Some jurisdictions, including the EU through its AI Act, have transparency rules for AI-generated or manipulated content (as of 2026). Check current rules; this is general education, not legal advice']
      ],
      pitfalls: [
        'Treating “no credentials” as proof that media is fake — or real. Metadata is easily stripped; absence only means unknown.',
        'Trusting a single watermark detector score near the threshold; report confidence and allow for false positives.',
        'Publishing the watermark key or the detector without rate limits, which makes the mark easier to remove or forge.'
      ],
      uses: [
        'Image and video generators that mark every output and attach credentials by default.',
        'Newsrooms and stock libraries that show a “content credentials” panel to readers.',
        'Platforms that combine detection, credentials and user reports to apply “AI-generated” labels.'
      ],
      interview: [
        { q: 'Watermark or content credentials — which is more robust?', a: 'Neither alone. A watermark lives in the pixels and survives copying, but heavy edits can weaken it. Credentials carry rich, signed history, but are lost when metadata is stripped. Use both, plus a visible label.' },
        { q: 'Why sign the manifest instead of just storing the hash?', a: 'Anyone could write a new hash next to edited pixels. The signature proves that a known key holder made the claims and that they were not changed afterwards.' },
        { q: 'How should a platform treat media without credentials?', a: 'As unknown. It can still run watermark detection and other signals, but it must not label the media fake or real based on missing metadata alone.' }
      ]
    },
    'rights-consent': {
      facts: [
        ['Consent record', 'Who agreed, to which uses, for how long, and whether they withdrew — stored, versioned and checked before every generation'],
        ['Scope', 'Consent for one use (a catalog) is not consent for another (a TV advert); widen it by asking again'],
        ['Withdrawal', 'When someone withdraws, stop new work at once and follow your policy for work already published'],
        ['Law', 'Rules on likeness, personality rights, copyright and AI training differ by country and are changing (as of 2026). This lesson is general education, not legal advice']
      ],
      pitfalls: [
        'Assuming a public photo means the person agreed to be generated in new scenes.',
        'Storing consent in an email thread that the generation pipeline can never check.',
        'Letting “in the style of” prompts for named living artists through with no policy at all.'
      ],
      uses: [
        'Brand ambassadors and models who license their likeness for a defined campaign and period.',
        'Voice actors who agree to a synthetic voice for specific products only.',
        'Clean training and reference sets built only from owned or licensed assets.'
      ],
      interview: [
        { q: 'A request shows a real person but no consent record exists. What should the pipeline do?', a: 'Block it and route it to someone who can ask for consent. No record means no permission, whatever the prompt claims.' },
        { q: 'How would you handle consent that is withdrawn?', a: 'Mark the record revoked so every new request is blocked, log the date, and follow the agreed policy for existing assets, such as removing them from future campaigns.' },
        { q: 'Why keep an audit log of consent decisions?', a: 'It shows which record and which rule allowed or blocked each asset, so the team can answer questions later and find mistakes quickly.' }
      ]
    }
  });
})();
