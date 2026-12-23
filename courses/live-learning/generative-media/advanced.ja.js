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
    level: 'adv', id: 'latent-space', title: '潜在空間と VAE', pillar: '潜在空間', file: 'latent.py',
    tag: '画像モデルは小さな<b>潜在空間</b>で動きます。VAE は 786,432 個のピクセル値を 16,384 個の数値に圧縮し、その <b>KL</b> 項によって、サンプリングや混ぜ合わせができるほど空間をなめらかに保ちます。',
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
      I(P('ls-img'), 30, 20, '<div class="hd">画像 · 512×512×3</div><div class="gmd-b-big"><b>' + fmt(LS_PX) + '</b> 個の数値</div>',
        { w: 170, cls: 'card blue hidden' }) +
      I(P('ls-enc'), 222, 36, 'エンコーダー', { w: 80, h: 32, cls: 'gmd-b-box purple hidden' }) +
      I(P('ls-lat'), 318, 20, '<div class="hd">潜在表現 · 64×64×4</div><div class="gmd-b-big"><b>' + fmt(LS_LT) + '</b> 個の数値</div>',
        { w: 170, cls: 'card amber hidden' }) +
      I(P('ls-dec'), 510, 36, 'デコーダー', { w: 80, h: 32, cls: 'gmd-b-box purple hidden' }) +
      I(P('ls-out'), 604, 20, '<div class="hd">再構成</div><div class="gmd-b-big">x̂ ≈ x</div>', { w: 166, cls: 'card green hidden' }) +
      I(P('ls-ratio'), 318, 92, '<b>' + LS_RATIO + '分の 1</b> の数値で処理', { cls: 'label hidden' }) +
      I(P('ls-plot'), 30, 120, '<span class="region-l">2 次元の潜在空間（おもちゃの例）</span>', { w: 320, h: 270, cls: 'region hidden' }) +
      I(P('ls-pl'), LS_O[0] + 30, LS_O[1] - 58, 'N(0, 1)', { cls: 'gmd-b-tiny hidden' }) +
      lsBlob +
      lsDot('ls-z', LS_Z, 8, '', 'red') +
      lsDot('ls-zb', LS_ZB, 8, '', 'blue') +
      lsDot('ls-v2', LS_VAE[2], 6, '', 'green') + lsDot('ls-v3', LS_VAE[3], 6, '', 'green') +
      LS_AE.map(function (v, i) { return lsDot('ls-ae' + i, v, 7, '', 'gray'); }).join('') +
      lsDot('ls-s', LS_S, 7, '', 'amber gmd-b-ring') +
      LS_MIX.slice(1, 4).map(function (v, i) { return lsDot('ls-m' + i, v, 5, '', 'purple'); }).join('') +
      I(P('ls-dist'), 380, 120, '<div class="hd">エンコーダーの出力 · 赤いマグ</div>' +
        field('平均 μ', 'ls-mu', vec(LS_MU)) + field('σ = exp(½ · logvar)', 'ls-sd', vec(LS_SD)) +
        field('z = μ + σ · ε', 'ls-zv'), { w: 390, cls: 'card amber hidden' }) +
      I(P('ls-loss'), 380, 264, '<div class="hd">VAE の損失</div>' +
        field('再構成（MSE）', 'ls-rec') + field('N(0, 1) との KL', 'ls-kl') +
        field('loss = rec + ' + LS_BETA + ' × KL', 'ls-tot'), { w: 390, cls: 'card purple hidden' }) +
      I(P('ls-gap'), 380, 264, '<div class="hd">ランダムな z をデコード = ' + vec(LS_S) + '</div>' +
        field('最も近いコード · 通常のオートエンコーダー', 'ls-dae', num(LS_DAE) + ' 離れている ✗') +
        field('最も近いコード · VAE', 'ls-dvae', num(LS_DVAE) + ' 離れている ✓') +
        '<div class="gmd-b-small">どのコードからも遠い = デコーダーが学習していない場所 → ぐちゃぐちゃな画像。</div>', { w: 390, cls: 'card amber hidden' }) +
      I(P('ls-mix'), 380, 264, '<div class="hd">lerp：赤いマグ → 青いマグ</div><div class="gmd-b-thumbs">' +
        LS_T.map(function (t) {
          return '<div><span class="gmd-b-thumb" style="background:color-mix(in srgb, var(--blue) ' + Math.round(t * 100) + '%, var(--red))"></span>' +
            '<small>t = ' + t + '</small></div>';
        }).join('') + '</div>', { w: 390, cls: 'card purple hidden' }) +
      I(P('ls-cost'), 380, 120, '拡散モデルが各ステップでノイズ除去するのは <b>' + fmt(LS_LT) + '</b> 個の数値からなる潜在表現で、<b>' + fmt(LS_PX) +
        '</b> 個のピクセルではありません。1 ステップあたりのデータは約 <b>' + LS_RATIO + '分の 1</b> です。デコーダーは最後に 1 回だけ、結果をピクセルに変換します。',
        { w: 390, cls: 'gmd-b-note blue hidden' }) +
      moral('ls-moral', 400, '圧縮し、空間をなめらかに保ち、そこで生成する'),
    steps: [
      { line: [3, 4], say: '512×512 のカラー画像は <b>' + fmt(LS_PX) + '</b> 個の数値です。そのすべてを 30 回ノイズ除去するのは時間がかかります。', run: function (a) {
        a.show(P('ls-img'));
      }, wait: 2400 },
      { line: [5, 6], say: '<b>VAE エンコーダー</b>はこれを 64×64×4 の<b>潜在表現</b>に圧縮します： ' + fmt(LS_LT) + ' 個の数値で、<b>' + LS_RATIO + '分の 1</b> です。', run: function (a) {
        a.show(P('ls-enc ls-lat ls-ratio'));
        a.draw(P('ls-w0 ls-w1'));
      }, wait: 2800 },
      { line: [8, 9], say: 'VAE エンコーダーは 1 つの点を出力するのではありません。<b>平均 μ</b> と広がり <b>σ</b> を出力します。つまり潜在空間の中の小さな雲です。', run: function (a) {
        a.show(P('ls-plot ls-pl ls-dist ls-blob'));
        a.draw(P('ls-ax ls-ay ls-prior'));
      }, wait: 3000 },
      { line: [11, 12, 13, 14], say: '<b>再パラメータ化</b>：z = μ + σ · ε とし、ランダムな ε = ' + vec(LS_EPS) + '。ここでは z = <b>' + vec(LS_Z) + '</b> で、雲の内側にあります。', run: function (a) {
        a.set(P('ls-zv'), vec(LS_Z));
        a.show(P('ls-z'));
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: '<b>デコーダー</b>は z から画像を再構築します。再構成誤差（4 つのおもちゃのピクセルでの MSE）= <b>' + LS_REC.toFixed(4) + '</b>。', run: function (a) {
        a.show(P('ls-dec ls-out ls-loss'));
        a.draw(P('ls-w2 ls-w3'));
        a.later(400, function () { a.set(P('ls-rec'), LS_REC.toFixed(4)); });
      }, wait: 3000 },
      { line: [16, 17, 18, 24], say: '<b>KL</b> 項は、すべての雲を破線の円 N(0, 1) に引き寄せます。KL = <b>' + num(LS_KL) + '</b> なので、損失 = <b>' + LS_LOSS.toFixed(3) + '</b>。', run: function (a) {
        a.set(P('ls-rec'), LS_REC.toFixed(4));
        a.set(P('ls-kl'), num(LS_KL));
        a.set(P('ls-tot'), LS_LOSS.toFixed(3));
        a.flash(P('ls-prior'), 'pulse');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'これが重要な理由：通常のオートエンコーダーはコードを遠くにばらまきます（灰色）。ランダムな z はどのコードからも <b>' + num(LS_DAE) +
        '</b> 離れた所に落ち、ぐちゃぐちゃな画像になります。VAE では最も近いコードまでわずか <b>' + num(LS_DVAE) + '</b> の距離です。', run: function (a) {
        a.hide(P('ls-loss ls-mix ls-m0 ls-m1 ls-m2'));
        a.show(P('ls-gap ls-s ls-zb ls-v2 ls-v3'));
        a.show(pids('ls-ae', LS_AE.length));
      }, wait: 3600 },
      { line: [26, 27], say: 'なめらかな空間なら<b>混ぜ合わせ</b>ができます。赤いマグのコードから青いマグのコードへ直線上を進み、各点をデコードします。', run: function (a) {
        a.hide(P('ls-gap ls-s ls-v2 ls-v3'));
        a.hide(pids('ls-ae', LS_AE.length));
        a.show(P('ls-mix ls-zb'));
        a.draw(P('ls-path'));
        a.later(400, function () { a.show(P('ls-m0 ls-m1 ls-m2')); });
      }, wait: 3200 },
      { line: [4, 5, 6], say: '拡散は<b>この潜在空間で</b>実行し、最後に 1 回だけデコードします。まず圧縮し、そこで生成するのです。', run: function (a) {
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
    level: 'adv', id: 'provenance', title: '電子透かしとコンテンツの来歴', pillar: '来歴', file: 'provenance.py',
    tag: 'メディアの出どころを示す道具は 2 つあります。ピクセルの中に埋め込む見えない<b>電子透かし</b>と、その横に添える署名付きの<b>コンテンツクレデンシャル</b>です。それぞれ失敗の仕方が違うので、両方を使います。',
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
      I(P('pv-il'), 30, 28, '生成画像 · <b>4×4 のおもちゃのピクセル</b>', { cls: 'label hidden' }) +
      PV_X.map(function (v, i) {
        var c = PV_CELL(30, 54, i);
        return I(P('pv-p' + i), c[0], c[1], String(v), { w: 42, h: 42, cls: 'gmd-b-px hidden', style: '--v:' + v + ';' });
      }).join('') +
      I(P('pv-kl'), 236, 28, '秘密鍵 · <b>+1 / −1</b>', { cls: 'label hidden' }) +
      PV_K.map(function (k, i) {
        var c = PV_CELL(236, 54, i);
        return I(P('pv-k' + i), c[0], c[1], k > 0 ? '+' : '−', { w: 42, h: 42, cls: 'gmd-b-key ' + (k > 0 ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(P('pv-det'), 450, 34, '<div class="hd">透かし検出器 · しきい値 ' + PV_T + '</div>' +
        field('透かしなし', 'pv-s0') + field('透かしあり', 'pv-s1') +
        field('ノイズ入りで再保存', 'pv-s2') + field('半分を塗りつぶし', 'pv-s3'), { w: 320, cls: 'card purple hidden' }) +
      I(P('pv-man'), 30, 246, '<div class="hd">コンテンツクレデンシャル · 署名付きマニフェスト</div>' +
        field('主張', 'pv-cl', 'gen: sim-v2 · action: created') + field('ピクセルのフィンガープリント', 'pv-fp', String(PV_F)) +
        field('署名', 'pv-sg', 'ShopCo Studio の鍵 ✓'), { w: 390, cls: 'card blue hidden' }) +
      I(P('pv-ver'), 450, 246, '<div class="hd">アップロード時の検証</div>' +
        field('現在のフィンガープリント', 'pv-fn') + field('結果', 'pv-res'), { w: 320, cls: 'card gray hidden' }) +
      I(P('pv-lay'), 450, 246, '<div class="hd">重ねて使う</div>' +
        '<div class="gmd-b-small"><b>電子透かし</b>はコピーされても残るが、大きな編集で弱まることがある。<br><b>クレデンシャル</b>は詳しい履歴を運ぶが、メタデータを消されると失われる。<br><b>見えるラベル</b>は人に直接伝える。</div>',
        { w: 320, cls: 'card green hidden' }) +
      moral('pv-moral', 400, '中に透かしを、横に署名を、上にラベルを'),
    steps: [
      { line: [26], say: 'ShopCo の画像生成ツールが画像を 1 枚作りました。ここでは<b>16 個のおもちゃのピクセル値</b>として示します。', run: function (a) {
        a.show(P('pv-il')); a.show(pids('pv-p', 16));
        pvPx(a, PV_X);
      }, wait: 2400 },
      { line: [2, 3, 26], say: '<b>電子透かし</b>：秘密鍵が +1 の場所に +3、−1 の場所に −3 を加えます。変化が小さすぎて目には見えません。', run: function (a) {
        a.show(P('pv-kl')); a.show(pids('pv-k', 16));
        a.later(400, function () { pvPx(a, PV_Y); a.flash(pids('pv-p', 16), 'changed'); });
      }, wait: 3000 },
      { line: [5, 6, 7], say: '検出器はピクセルに鍵を掛け合わせます。透かしなし：<b>' + num(PV_S[0]) + '</b>。透かしあり：<b>' + num(PV_S[1]) +
        '</b> で、しきい値 ' + PV_T + ' を上回ります。', run: function (a) {
        a.show(P('pv-det'));
        pvPx(a, PV_Y);
        a.set(P('pv-s0'), pvMark(PV_S[0], false)); a.set(P('pv-s1'), pvMark(PV_S[1], true));
      }, wait: 3000 },
      { line: [5, 6, 7], say: '再圧縮でノイズが加わっても、スコアはまだ基準を満たします（<b>' + num(PV_S[2]) + '</b>）。画像の半分を塗りつぶすと <b>' +
        num(PV_S[3]) + '</b> に下がり、透かしは失われます。', run: function (a) {
        a.set(P('pv-s2'), pvMark(PV_S[2], true));
        pvPx(a, PV_H);
        a.add(pids('pv-p', 16).slice(8), 'gmd-b-painted');
        a.later(300, function () { a.set(P('pv-s3'), pvMark(PV_S[3], false)); });
      }, wait: 3400 },
      { line: [9, 10, 11, 13, 14, 15], say: '<b>コンテンツクレデンシャル</b>（C2PA 方式）：主張（クレーム）とピクセルの<b>フィンガープリント</b>を記したマニフェストを、スタジオの鍵で署名したものです。', run: function (a) {
        pvPx(a, PV_Y);
        a.rm(pids('pv-p', 16), 'gmd-b-painted');
        a.show(P('pv-man'));
      }, wait: 3000 },
      { line: [17, 22, 23, 24], say: 'アップロード時にサイトはフィンガープリントを再計算します：<b>' + PV_F + '</b> = ' + PV_F + '、署名も正しい → <b>valid</b>。', run: function (a) {
        a.show(P('pv-ver'));
        tone(a, P('pv-ver'), 'green');
        a.set(P('pv-fn'), String(PV_F)); a.set(P('pv-res'), 'valid ✓');
      }, wait: 3000 },
      { line: [22, 23], say: 'ピクセルを 1 つだけ ' + PV_ED + ' 変えると、フィンガープリントは <b>' + PV_FE + '</b> になり、“pixels changed” と判定されます。誠実な編集者は、代わりに署名付きの編集ステップを新たに追加します。', run: function (a) {
        a.text(P('pv-p' + PV_EDIT), String(PV_E[PV_EDIT])); a.add(P('pv-p' + PV_EDIT), 'gmd-b-edit');
        tone(a, P('pv-ver'), 'red');
        a.set(P('pv-fn'), String(PV_FE)); a.set(P('pv-res'), 'pixels changed ✗');
      }, wait: 3200 },
      { line: [18, 19], say: 'スクリーンショットや再アップロードでマニフェストが<b>消える</b>ことがあります。「クレデンシャルなし」は<b>不明</b>という意味で、偽物とも本物とも言えません。', run: function (a) {
        a.text(P('pv-p' + PV_EDIT), String(PV_Y[PV_EDIT])); a.rm(P('pv-p' + PV_EDIT), 'gmd-b-edit');
        a.add(P('pv-man'), 'gmd-b-gone');
        tone(a, P('pv-ver'), 'amber');
        a.set(P('pv-fn'), '–'); a.set(P('pv-res'), 'no credentials → 不明');
      }, wait: 3200 },
      { line: [26, 27], say: 'それぞれの道具は失敗の仕方が違うので、プラットフォームは電子透かし、クレデンシャル、見えるラベルを<b>重ねて</b>使います。', run: function (a) {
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
    { t: 'Mika Tanaka · カタログ写真', p: 'mika', u: 'catalog' },
    { t: 'Mika Tanaka · テレビ広告', p: 'mika', u: 'broadcast' },
    { t: 'Jordan Avery · SNS 投稿', p: 'jordan', u: 'social' },
    { t: 'Sam Okafor · SNS 投稿', p: 'sam', u: 'social' },
    { t: 'アップロードされた写真の顔 · カタログ', p: 'unknown', u: 'catalog' },
    { t: '存命のイラストレーターを名指しした「〜風」のポスター', p: null, u: 'social', st: true },
    { t: '合成モデル（実在の人物なし） · カタログ', p: null, u: 'catalog' }
  ];
  var RC_REASON = { ok: '許可', rev: 'ブロック · 撤回済み', exp: 'ブロック · 期限切れ', scope: 'ブロック · 範囲外', none: 'ブロック · 記録なし', review: '人によるレビュー' };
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
  var RC_LIC = [{ k: 'own', n: '社内で制作', c: 18, use: true }, { k: 'lic', n: 'ライセンス取得済み', c: 12, use: true },
    { k: 'unk', n: '出どころ不明', c: 7, use: false }, { k: 'opt', n: '作成者がオプトアウト', c: 3, use: false }];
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
    level: 'adv', id: 'rights-consent', title: '権利・同意・肖像', pillar: '同意型', file: 'consent.py',
    tag: '<b>実在の人物</b>の顔や声を生成する前に、<b>同意記録</b>を確認します。誰が、どの用途に、いつまで同意したか、そして同意を取り消していないかです。',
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
      I(P('rc-hd'), 30, 14, '生成リクエスト · <b>ShopCo マーケティング部</b>', { cls: 'label hidden' }) +
      RC_REQ.map(function (r, i) {
        return I(P('rc-r' + i), 30, RC_Y(i), '<b class="gmd-b-ix">R' + (i + 1) + '</b><span class="gmd-b-txt">' + r.t + '</span>' +
          '<b class="gmd-b-dec" id="' + P('rc-d' + i) + '">?</b>', { w: 470, h: 36, cls: 'gmd-b-row gray hidden' });
      }).join('') +
      I(P('rc-reg'), 520, 14, '<div class="hd">同意記録 · 本日 ' + RC_TODAY + '</div>' +
        RC_PEOPLE.map(function (x, k) {
          return '<div class="gmd-b-rec" id="' + P('rc-p' + k) + '"><b>' + x.n + '</b><span>用途: ' + x.uses.join(', ') + '</span>' +
            '<span>' + (x.rev ? '2026-11 に撤回' : '期限 ' + x.until) + '</span></div>';
        }).join(''), { w: 250, cls: 'card blue hidden' }) +
      I(P('rc-lic'), 520, 14, '<div class="hd">参照アセット · ' + RC_TOT + '</div>' +
        RC_LIC.map(function (x, k) {
          return '<div class="gmd-b-lrow ' + (x.use ? 'green' : 'red') + '"><span>' + x.n + '</span><span class="gmd-b-bar"><i id="' + P('rc-l' + k) +
            '"></i></span><b>' + x.c + '</b></div>';
        }).join('') + field('使用可能', 'rc-use'), { w: 250, cls: 'card gray hidden' }) +
      I(P('rc-aud'), 520, 250, '<div class="hd">監査ログ</div>' +
        field('許可', 'rc-n0') + field('ブロック', 'rc-n1') + field('レビューへ回付', 'rc-n2'), { w: 250, cls: 'card purple hidden' }) +
      I(P('rc-law'), 30, 338, '肖像、著作権、AI に関する法律は国によって異なり、変わることもあります。これは一般的な教育情報であり、法的助言ではありません。',
        { w: 470, cls: 'gmd-b-note gray hidden' }) +
      moral('rc-moral', 400, '記録がなければ、肖像は使わない'),
    steps: [
      { line: [11], say: 'ShopCo のマーケティングチームが <b>' + RC_REQ.length + ' 件のリクエスト</b>を送ってきました。実在の人物が写るものもあります。', run: function (a) {
        a.show(P('rc-hd')); a.show(pids('rc-r', RC_REQ.length));
      }, wait: 2400 },
      { line: [3, 4, 5, 6, 7, 8, 9], say: '実在の人物にはそれぞれ<b>同意記録</b>があります。何に同意したか、いつまでか、同意を取り消したかどうかです。', run: function (a) {
        a.show(P('rc-reg'));
      }, wait: 2800 },
      { line: [16, 18, 20, 21, 23, 25], say: 'R1：Mika は 2027-03-31 までの<b>カタログ</b>用途に同意しています。今日はその期間内 → <b>許可</b>。', run: function (a) {
        rcHot(a, [0]); rcRec(a, 0); rcDecide(a, 0);
      }, wait: 2800 },
      { line: [23, 24], say: 'R2：テレビ広告は<b>一度も範囲に含まれていません</b>。1 つの用途への同意は、すべての用途への同意ではありません → ブロックし、改めて同意を求めます。', run: function (a) {
        rcDecide(a, 0);
        rcHot(a, [1]); rcRec(a, 0); rcDecide(a, 1);
      }, wait: 3000 },
      { line: [18, 19, 21, 22], say: 'R3：Jordan は同意を<b>撤回</b>したので、新しい制作はできません。R4：Sam の同意は 2026-10-31 に<b>期限切れ</b>になりました。', run: function (a) {
        rcDecide(a, 1);
        rcHot(a, [2, 3]); rcRec(a, 1); rcRec(a, 2); rcDecide(a, 2); rcDecide(a, 3);
      }, wait: 3200 },
      { line: [16, 17], say: 'R5：アップロードされた写真の顔です。誰なのか、何に同意したのかの<b>記録がありません</b> → ブロック。', run: function (a) {
        rcDecide(a, 2); rcDecide(a, 3);
        rcHot(a, [4]); rcDecide(a, 4);
      }, wait: 3000 },
      { line: [12, 13, 14, 15], say: 'R6 は名指しされた<b>存命のアーティスト</b>のスタイルをまねるもので、ShopCo のポリシーにより人の判断に回します。R7 は<b>合成された</b>人物 → 許可。', run: function (a) {
        rcDecide(a, 4);
        rcHot(a, [5, 6]); rcDecide(a, 5); rcDecide(a, 6);
        a.show(P('rc-law'));
      }, wait: 3400 },
      { line: [27, 28], say: '同じ考え方はデータにも当てはまります。権利が明確な参照アセットは <b>' + RC_USE + ' / ' + RC_TOT + '</b> 件だけです。出どころ不明のものやオプトアウトされたものは使いません。', run: function (a) {
        rcHot(a, []);
        range(RC_REQ.length).forEach(function (i) { rcDecide(a, i); });
        a.hide(P('rc-reg')); a.show(P('rc-lic'));
        a.later(300, function () {
          RC_LIC.forEach(function (x, k) { a.css(P('rc-l' + k), 'width', (100 * x.c / RC_TOT).toFixed(1) + '%'); });
          a.set(P('rc-use'), RC_USE + ' / ' + RC_TOT + ' = ' + Math.round(100 * RC_USE / RC_TOT) + '%');
        });
      }, wait: 3200 },
      { line: [11, 25], say: '判断はすべて、根拠にした記録とともにログに残します：許可 <b>' + RC_NOK + '</b> 件、ブロック <b>' + RC_NBLK + '</b> 件、レビュー行き <b>' + RC_NREV + '</b> 件。', run: function (a) {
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
        ['潜在拡散', 'Stable Diffusion などの画像モデルは、圧縮した潜在表現（多くは各辺 8 分の 1、4 チャンネル）をノイズ除去し、最後に 1 回だけデコードします'],
        ['VAE の出力', 'エンコーダーは潜在表現の数値ごとに平均 μ と対数分散を出力します。<code>z = μ + σ · ε</code> によってサンプリングが微分可能になります'],
        ['KL 項', '<code>½ Σ (μ² + σ² − 1 − log σ²)</code>：コードがちょうど N(0, 1) のときに 0 になります。空間を密でなめらかに保ちます'],
        ['異常検知のレッスンとの違い', '異常検知トラックでは、オートエンコーダーの<i>再構成誤差</i>を使って変わったデータを見つけます。ここでは潜在表現は<i>生成</i>のための空間です']
      ],
      pitfalls: [
        'KL の重み β を高くしすぎること。コードが事前分布に向かって潰れ、画像がぼやけます。',
        'モデルの学習時とは別の VAE でデコードすること。色や細部がずれます。',
        '2 つの潜在表現を直線で結べば、必ず意味のある中間画像が得られると考えること。ノイズを含む潜在表現では、球面線形補間（slerp）のほうがうまくいくことが多いです。'
      ],
      uses: [
        'ピクセルではなく潜在表現で処理し、ノート PC やスマートフォンでも使えるほど拡散を高速にする。',
        'コード間を補間して、スタイルや商品を混ぜ合わせる。',
        '生成モデル向けに、音声や動画も同じ方法で圧縮する（音声・動画の VAE）。'
      ],
      interview: [
        { q: '画像拡散モデルはなぜ潜在空間で動くのですか？', a: '潜在表現の数値ははるかに少ない（ここでは 48 分の 1）ので、ノイズ除去の各ステップが安くなります。細かなピクセルの情報は、最後に VAE のデコーダーが 1 回で復元します。' },
        { q: '再パラメータ化トリックとは何ですか？', a: 'z を直接サンプリングする代わりに、N(0, 1) から ε をサンプリングして z = μ + σ·ε を計算します。ランダム性は ε にあるので、学習中に勾配が μ と σ を通って流れます。' },
        { q: 'VAE で KL 項は何をしますか？', a: '標準正規分布から外れるコードにペナルティを与えます。これで空間が隙間なくコンパクトに保たれ、ランダムなコードや混ぜ合わせたコードでも、まともな画像にデコードできます。' }
      ]
    },
    'provenance': {
      facts: [
        ['見えない電子透かし', '作成時にピクセル（または音声サンプル）に加える隠れたパターンです。鍵を持つ検出器が統計的に見つけます'],
        ['コンテンツクレデンシャル', '誰がどのツールでメディアを作り、その後どんな編集が加えられたかを記録する署名付きマニフェストです（2026 年時点で、C2PA がそのためのオープン標準です）'],
        ['フィンガープリント', 'コンテンツの SHA-256 などの暗号学的ハッシュです。ピクセルが少しでも変わると値が変わります'],
        ['ルール', 'AI 法（AI Act）を持つ EU を含め、一部の法域には AI で生成・加工されたコンテンツに関する透明性のルールがあります（2026 年時点）。最新のルールを確認してください。これは一般的な教育情報であり、法的助言ではありません']
      ],
      pitfalls: [
        '「クレデンシャルなし」を、メディアが偽物（あるいは本物）である証拠として扱うこと。メタデータは簡単に消えるので、ないことは「不明」を意味するだけです。',
        'しきい値付近の透かし検出スコア 1 つを信じ込むこと。確信度を示し、誤検知もありうる前提で扱いましょう。',
        '透かしの鍵を公開したり、検出器をレート制限なしで公開したりすること。透かしの除去や偽造が容易になります。'
      ],
      uses: [
        'すべての出力に透かしを入れ、既定でクレデンシャルを付ける画像・動画生成ツール。',
        '読者に「コンテンツクレデンシャル」パネルを見せる報道機関やストックフォトサービス。',
        '検出、クレデンシャル、ユーザーからの報告を組み合わせて「AI 生成」ラベルを付けるプラットフォーム。'
      ],
      interview: [
        { q: '電子透かしとコンテンツクレデンシャル、どちらが頑健ですか？', a: 'どちらも単独では不十分です。電子透かしはピクセルの中にあってコピーされても残りますが、大きな編集で弱まることがあります。クレデンシャルは署名付きの詳しい履歴を運びますが、メタデータを消されると失われます。両方を使い、さらに見えるラベルも付けましょう。' },
        { q: 'ハッシュを保存するだけでなく、マニフェストに署名するのはなぜですか？', a: '編集したピクセルの横に新しいハッシュを書くことは誰にでもできるからです。署名は、既知の鍵の持ち主がその主張をしたこと、そして後から変更されていないことを証明します。' },
        { q: 'プラットフォームはクレデンシャルのないメディアをどう扱うべきですか？', a: '「不明」として扱います。透かし検出などのシグナルは使えますが、メタデータがないことだけを根拠に、偽物や本物のラベルを付けてはいけません。' }
      ]
    },
    'rights-consent': {
      facts: [
        ['同意記録', '誰が、どの用途に、どれだけの期間同意したか、撤回したかどうか。保存してバージョン管理し、生成のたびに事前に確認します'],
        ['範囲', 'ある用途（カタログ）への同意は、別の用途（テレビ広告）への同意ではありません。範囲を広げるには改めて同意を求めます'],
        ['撤回', '撤回されたら、新しい制作はすぐに止め、公開済みのものは自社のポリシーに従って対応します'],
        ['法律', '肖像、パブリシティ権などの人格的権利、著作権、AI の学習に関するルールは国によって異なり、変化しています（2026 年時点）。このレッスンは一般的な教育情報であり、法的助言ではありません']
      ],
      pitfalls: [
        '公開されている写真なら、本人が新しい場面で生成されることに同意していると思い込むこと。',
        '生成パイプラインが確認できないメールのやり取りの中に同意を保管すること。',
        '存命のアーティストを名指しした「〜風」のプロンプトを、ポリシーもなく通してしまうこと。'
      ],
      uses: [
        '決められたキャンペーンと期間に限って自分の肖像の利用を許諾するブランドアンバサダーやモデル。',
        '特定の商品に限って合成音声の使用に同意する声優。',
        '自社所有またはライセンス済みのアセットだけで作った、クリーンな学習用・参照用データセット。'
      ],
      interview: [
        { q: '実在の人物が写るリクエストに同意記録がありません。パイプラインはどうすべきですか？', a: 'ブロックし、同意を求められる担当者に回します。プロンプトに何と書かれていても、記録がなければ許可はありません。' },
        { q: '撤回された同意はどう扱いますか？', a: '記録を「撤回済み」にして新しいリクエストをすべてブロックし、日付をログに残します。既存のアセットは、今後のキャンペーンから外すなど、合意済みのポリシーに従って扱います。' },
        { q: '同意に関する判断の監査ログを残すのはなぜですか？', a: '各アセットをどの記録とどのルールで許可またはブロックしたかがわかるので、後で質問に答えたり、間違いをすぐに見つけたりできます。' }
      ]
    }
  });
})();
