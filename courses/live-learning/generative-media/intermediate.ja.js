/* Generative Media track — Intermediate (builder A): video generation, music & sound generation,
 * controlling output with pose / depth / edge maps and reference images.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All pictures and numbers come from the fixed data and toy engines below (same arithmetic as the Python
 * panels: Park–Miller RNG, stand-in models); checks throw if anything drifts.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css, plus the shared gmd-a- pixel / caption classes in core.css (same builder, same page). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f1 = function (v) { return v.toFixed(1); };
  var f2 = function (v) { return v.toFixed(2); };
  var f3 = function (v) { return v.toFixed(3); };
  var thou = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ---------------- toy engine (same as core.js, plus control maps) ---------------- */
  var N = 8;
  var rng = function (seed, n) {
    var o = [];
    for (var i = 0; i < n; i++) { seed = seed * 16807 % 2147483647; o.push(seed / 2147483647); }
    return o;
  };
  var blur = function (x) {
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
  var SUN = ['.##.', '####', '####', '.##.'], CLOUD = ['....', '.##.', '.###', '....'];
  var draw = function (shape, q) {
    var o = range(N * N).map(function () { return 0.15; });
    var r0 = q < 2 ? 0 : 4, c0 = q % 2 ? 4 : 0;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (shape[r].charAt(c) === '#') o[(r0 + r) * N + c0 + c] = 0.85;
    return o;
  };
  var where = function (x) {
    var m = [0, 0, 0, 0];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) m[(r < 4 ? 0 : 2) + (c < 4 ? 0 : 1)] += x[r * N + c];
    var b = 0; for (var i = 1; i < 4; i++) if (m[i] > m[b]) b = i;
    return b;
  };
  var S = [1, 0.6, 0.3, 0.1, 0];
  /* model(x, s, prompt, ctrl, k): ctrl = quadrant the control map puts the sun in (or null) */
  var model = function (x, s, ctrl, k) {
    var bx = blur(x), free = draw(SUN, where(x)), img = free;
    if (ctrl !== null) { var cm = draw(SUN, ctrl); img = free.map(function (v, i) { return (1 - k) * v + k * cm[i]; }); }
    var a = 1 - 0.7 * s;
    return img.map(function (v, i) { return a * v + (1 - a) * bx[i]; });
  };
  var sample = function (seed, ctrl, k) {
    var x = rng(seed, 64);
    for (var j = 0; j < 4; j++) {
      var s = S[j], nx = S[j + 1], g = model(x, s, ctrl, k);
      var e = x.map(function (v, i) { return (v - (1 - s) * g[i]) / s; });
      x = g.map(function (v, i) { return (1 - nx) * v + nx * e[i]; });
    }
    return x;
  };
  var iou = function (x, t) {
    var a = 0, b = 0;
    x.forEach(function (v, i) { var p = v > 0.5, q = t[i] > 0.5; if (p && q) a++; if (p || q) b++; });
    return a / b;
  };

  /* ---------------- pixel rendering ---------------- */
  var PAL = [[24, 32, 58], [255, 207, 84]];            /* image content: night navy → gold */
  var PAL_EDGE = [[16, 16, 20], [236, 236, 240]];      /* a black / white control map */
  var PAL_REF = [[46, 22, 64], [255, 150, 196]];       /* the reference photo's plum → pink */
  var hex = function (v) { var h = Math.round(v).toString(16); return h.length < 2 ? '0' + h : h; };
  var col = function (v, p) {
    var t = Math.max(0, Math.min(1, v));
    return '#' + hex(p[0][0] + (p[1][0] - p[0][0]) * t) + hex(p[0][1] + (p[1][1] - p[0][1]) * t) + hex(p[0][2] + (p[1][2] - p[0][2]) * t);
  };
  var grid = function (id, x, y, w, h, vals, cls, pal) {
    return I(id, x, y, vals.map(function (v) { return '<i style="background:' + col(v, pal || PAL) + '"></i>'; }).join(''),
      { w: w, h: h, cls: 'gmd-a-grid ' + (cls || '') + ' hidden' });
  };
  var cap = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'gmd-a-cap ' + (cls || '') + ' hidden' }); };
  var meter = function (id, x, y, w, label, tn) {
    return I(id, x, y, '<span class="gmd-a-ml">' + label + '</span><span class="gmd-a-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="gmd-a-mv" id="' + id + 'v">–</b>', { w: w, h: 26, cls: 'gmd-a-meter ' + tn + ' hidden' });
  };
  var pctW = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };

  var S_ = [];

  /* ======================= 4. Video generation ======================= */
  var VW = 12, VF = 6;
  var vBall = function (p) { var r = range(VW).map(function () { return 0.15; }); r[p] = 0.85; r[p + 1] = 0.85; return r; };
  var vPick = function (eps) { var b = 0; for (var i = 1; i < VW - 1; i++) if (eps[i] > eps[b]) b = i; return b; };
  var VA = range(VF).map(function (f) { return vPick(rng(120 + f, VW)); });
  var V0 = vPick(rng(120, VW));
  var VB = range(VF).map(function (f) { return Math.min(V0 + f, VW - 2); });
  var vJump = function (p) { var s = 0; for (var i = 1; i < p.length; i++) s += Math.abs(p[i] - p[i - 1]); return s / (p.length - 1); };
  var VJA = vJump(VA), VJB = vJump(VB);
  var V_FR = 5 * 24, V_LAT = (1280 / 16) * (720 / 16), V_TOK = V_LAT * V_FR / 4, V_RATIO = Math.pow(V_TOK / V_LAT, 2);
  if (VA.join() !== '4,1,4,9,9,10' || VB.join() !== '4,5,6,7,8,9' || f1(VJA) !== '2.4' || f1(VJB) !== '1.0' ||
    V_FR !== 120 || V_LAT !== 3600 || V_TOK !== 108000 || V_RATIO !== 900) throw new Error('video-gen: data');
  var VY = function (f) { return 74 + f * 26; };
  var vaRows = ids('gmd-a-vg-a', VF), vbRows = ids('gmd-a-vg-b', VF), vLabs = ids('gmd-a-vg-l', VF).concat(ids('gmd-a-vg-m', VF));
  var vShowA = function (a, n) { a.show(vaRows.slice(0, n)); a.hide(vaRows.slice(n)); };
  var vShowB = function (a, n) { a.show(vbRows.slice(0, n)); a.hide(vbRows.slice(n)); };
  var vMeter = function (a, id, v, max) { a.show(id); a.css(id + 'b', 'width', pctW(v / max)); a.text(id + 'v', f1(v) + ' px'); };
  var vBase = function (a) { a.show('gmd-a-vg-p gmd-a-vg-ha gmd-a-vg-hb'); a.show(vLabs); };

  S_.push({
    level: 'mid', id: 'video-gen', title: '動画生成', pillar: '動画', file: 'video.py',
    tag: '動画はフレームの積み重ねです。フレームを 1 枚ずつ別々に生成すると<b>ちらつき</b>が出ます。クリップ全体を<b>まとめて</b>生成すると動きはなめらかになりますが、コストはずっと高くなります。',
    code: [
      'import numpy as np',
      'from toy import noise           # lesson 1',
      'W, F = 12, 6                    # px, frames',
      'def ball(p):                    # one frame',
      '    row = np.full(W, 0.15)',
      '    row[p:p + 2] = 0.85',
      '    return row',
      'def pick(eps):                  # stand-in',
      '    return int(np.argmax(eps[:W - 1]))',
      '# A: every frame on its own seed',
      'pa = [pick(noise(120 + f, W))',
      '      for f in range(F)]',
      '# B: one clip, denoised together',
      'p0 = pick(noise(120, W))',
      'pb = [min(p0 + f, W - 2)',
      '      for f in range(F)]',
      'clip = np.stack([ball(p) for p in pb])',
      'jump = lambda p: np.abs(np.diff(p)).mean()',
      'print(jump(pa), jump(pb))       # ' + f1(VJA) + ' ' + f1(VJB),
      '# cost: 5 s, 24 fps, 1280 x 720; latents',
      '# 8x smaller + 2x2 patches = 16x per side',
      'frames = 5 * 24                 # ' + V_FR,
      'lat = (1280 // 16) * (720 // 16)  # ' + thou(V_LAT),
      'toks = lat * frames // 4        # ' + thou(V_TOK),
      'ratio = (toks / lat) ** 2       # ' + V_RATIO + 'x'
    ].join('\n'),
    html: svg() +
      I('gmd-a-vg-p', 30, 10, 'プロンプト: <b>“a ball rolls right”</b> · 6 フレーム', { cls: 'chip amber hidden' }) +
      I('gmd-a-vg-ha', 70, 46, '<b>A</b> · フレームごとに別のシード', { cls: 'label hidden' }) +
      I('gmd-a-vg-hb', 450, 46, '<b>B</b> · クリップ全体をまとめてノイズ除去', { cls: 'label hidden' }) +
      range(VF).map(function (f) {
        return I('gmd-a-vg-l' + f, 26, VY(f) + 4, 'f' + f, { w: 36, cls: 'gmd-a-cap hidden' }) +
          I('gmd-a-vg-m' + f, 406, VY(f) + 4, 'f' + f, { w: 36, cls: 'gmd-a-cap hidden' }) +
          grid('gmd-a-vg-a' + f, 70, VY(f), 276, 24, vBall(VA[f]), 'gmd-a-c12 red') +
          grid('gmd-a-vg-b' + f, 450, VY(f), 276, 24, vBall(VB[f]), 'gmd-a-c12 green');
      }).join('') +
      cap('gmd-a-vg-ca', 70, 234, 276, 'ボールの位置 <b>' + VA.join(', ') + '</b>', 'red') +
      cap('gmd-a-vg-cb', 450, 234, 276, 'ボールの位置 <b>' + VB.join(', ') + '</b>', 'green') +
      meter('gmd-a-vg-ja', 70, 256, 276, '平均移動量', 'red') +
      meter('gmd-a-vg-jb', 450, 256, 276, '平均移動量', 'green') +
      I('gmd-a-vg-cost', 30, 292, '<div class="hd">動画が高コストな理由 · 5 秒のクリップ、1280 × 720</div><div class="gmd-a-f2">' +
        '<div class="field"><i>5 秒 × 24 fps</i><b>' + V_FR + ' フレーム</b></div>' +
        '<div class="field"><i>潜在フレームあたりのトークン数（各辺 ÷16）</i><b>' + thou(V_LAT) + '</b></div>' +
        '<div class="field"><i>4 フレームで 1 潜在フレームを共有</i><b>' + thou(V_TOK) + ' トークン</b></div>' +
        '<div class="field" id="gmd-a-vg-rt"><i>アテンションのペア数（画像 1 枚との比）</i><b>' + V_RATIO + '×</b></div></div>', { w: 740, cls: 'card purple hidden' }) +
      moral('gmd-a-vg-moral', 398, '動画は空間と時間にまたがる 1 つの対象。フレームはまとめて生成する'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: '動画は<b>フレーム</b>の積み重ねです。このおもちゃの例では、各フレームは 12 ピクセルの 1 行で、2 ピクセルのボールがあり、クリップは 6 フレームです。', run: function (a) {
        vBase(a);
      }, wait: 2800 },
      { line: [7, 8, 10], say: '代役のモデルは、ノイズが最も明るい場所にボールを置きます。フレーム 0、シード 120 では、ボールの開始位置はピクセル <b>' + VA[0] + '</b>。', run: function (a) {
        vBase(a); vShowA(a, 1);
      }, wait: 2800 },
      { line: [9, 10, 11], say: '方法 A は、すべてのフレームをそれぞれ別のシードで<b>単独に</b>作ります。ボールの位置は ' + VA.join(', ') + '.', run: function (a) {
        vBase(a); vShowA(a, VF);
      }, wait: 3000 },
      { line: [17, 18], say: 'フレーム間の平均移動量：<b>' + f1(VJA) + ' px</b>、行ったり来たりします。画面上ではボールが瞬間移動して見えます。これが<b>ちらつき</b>です。', run: function (a) {
        vBase(a); vShowA(a, VF); a.show('gmd-a-vg-ca'); vMeter(a, 'gmd-a-vg-ja', VJA, 3);
        a.add('gmd-a-vg-ja', 'shake');
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: '方法 B はクリップを<b>1 つの対象</b>として扱います。全フレームに 1 つのノイズを使ってまとめてノイズ除去するので、フレーム 0 で決まった位置から動きが続きます。', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake');
        vBase(a); vShowA(a, VF); a.show('gmd-a-vg-ca'); vMeter(a, 'gmd-a-vg-ja', VJA, 3);
        vShowB(a, VF);
      }, wait: 3200 },
      { line: [17, 18], say: '今度はボールが 1 フレームごとに <b>' + f1(VJB) + ' px</b> ずつなめらかに動きます。実際のモデルは<b>時間方向のアテンション（temporal attention）</b>でこれを実現します。各フレームがほかのフレームを参照します。', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.add('gmd-a-vg-jb', 'glow');
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 23], say: 'その代償として、5 秒のクリップは ' + V_FR + ' フレームになります。潜在表現とパッチに圧縮しても <b>' + thou(V_TOK) + ' トークン</b>で、画像 1 枚の ' + thou(V_LAT) + ' と比べてずっと多くなります。', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake'); a.rm('gmd-a-vg-jb', 'glow');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.show('gmd-a-vg-cost'); a.rm('gmd-a-vg-rt', 'gmd-a-hot');
      }, wait: 3400 },
      { line: 24, say: 'アテンションはすべてのトークンを互いに比較します。トークンが 30 倍になると、ペアの数は <b>' + V_RATIO + '倍</b>になります。だからクリップは短く、小さく作ってからアップスケールすることが多いのです。', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake'); a.rm('gmd-a-vg-jb', 'glow');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.show('gmd-a-vg-cost'); a.add('gmd-a-vg-rt', 'gmd-a-hot');
      }, wait: 3400 },
      { line: [12, 13, 14, 15], say: '動画ではフレーム間の一貫性がすべてです。そしてその代償は計算量で支払います。', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake'); a.rm('gmd-a-vg-jb', 'glow');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.show('gmd-a-vg-cost'); a.add('gmd-a-vg-rt', 'gmd-a-hot');
        a.show('gmd-a-vg-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Music & sound generation ======================= */
  var AU_NOTES = ['C', 'D', 'E', 'G', 'A'];
  var AU_HZ = [262, 294, 330, 392, 440];
  var AU_CH = { C: [0.1, 0.3, 0.4, 0.2, 0], D: [0.3, 0.1, 0.4, 0.1, 0.1], E: [0.1, 0.3, 0.1, 0.4, 0.1],
    G: [0.1, 0, 0.4, 0.1, 0.4], A: [0.1, 0, 0.1, 0.7, 0.1] };
  var AU_SR = 8000, AU_SEC = 0.25;
  var auNext = function (prev, u, temp) {
    var p = AU_CH[prev].map(function (v) { return Math.pow(v, 1 / temp); });
    var z = p.reduce(function (s, v) { return s + v; }, 0), c = 0;
    for (var j = 0; j < 5; j++) { c += p[j] / z; if (c >= u) return AU_NOTES[j]; }
    return AU_NOTES[4];
  };
  var auSong = function (seed, temp) {
    var u = rng(seed, 7), song = ['C'];
    for (var k = 0; k < 7; k++) song.push(auNext(song[song.length - 1], u[k], temp));
    return { song: song, u: u };
  };
  var AU = auSong(42, 1), AU_LOW = auSong(42, 0.3), AU_7 = auSong(7, 1);
  var AU_SAMPLES = AU.song.length * Math.round(AU_SR * AU_SEC);
  var AU_DUR = AU.song.length * AU_SEC;
  var AU_TOK = AU_DUR * 50 * 4;
  var AU_BIG = { s: 30 * 32000, t: 30 * 50 * 4 };
  if (AU.song.join(' ') !== 'C C E G E D C G' || AU_LOW.song.join(' ') !== 'C C E G E G E G' || AU_7.song.join(' ') !== 'C C G E D E G E' ||
    AU_SAMPLES !== 16000 || AU_TOK !== 400 || f3(AU.u[0]) !== '0.000' || f3(AU.u[6]) !== '0.976') throw new Error('audio-gen: data');
  /* waveform path: one sine segment per note (visual frequency scaled down) */
  var AW = { x: 360, y: 150, w: 410, amp: 30 };
  var auWave = function (song) {
    var seg = AW.w / song.length, d = '';
    song.forEach(function (n, k) {
      var hz = AU_HZ[AU_NOTES.indexOf(n)], cyc = hz / 80;
      for (var px = 0; px <= seg; px += 1.5) {
        var x = AW.x + k * seg + px, env = Math.min(1, px / 6, (seg - px) / 6);
        var y = AW.y + AW.amp * env * Math.sin(2 * Math.PI * cyc * px / seg);
        d += (d ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
    });
    return d;
  };
  var auNotes = ids('gmd-a-au-n', 8), auBars = ids('gmd-a-au-p', 5);
  /* probability card for the k-th pick (prev note = song[k]) */
  var auProb = function (a, k) {
    var prev = AU.song[k];
    a.show('gmd-a-au-pc');
    a.text('gmd-a-au-ph', '次の音 · 直前は <b>' + prev + '</b>（選択 ' + (k + 1) + ')');
    AU_CH[prev].forEach(function (p, j) {
      a.css('gmd-a-au-p' + j + 'b', 'width', pctW(p / 0.7));
      a.text('gmd-a-au-p' + j + 'v', f2(p));
      tone(a, 'gmd-a-au-p' + j, AU_NOTES[j] === AU.song[k + 1] ? 'green' : 'gray');
    });
    a.text('gmd-a-au-u', 'u = ' + f3(AU.u[k]) + ' → <b>' + AU.song[k + 1] + '</b>');
  };
  var auShowNotes = function (a, n) {
    a.show('gmd-a-au-nl'); a.show(auNotes.slice(0, n)); a.hide(auNotes.slice(n));
    a.rm(auNotes, 'glow'); if (n) a.add('gmd-a-au-n' + (n - 1), 'glow');
  };

  S_.push({
    level: 'mid', id: 'audio-gen', title: '音楽・効果音の生成', pillar: '音声', file: 'music.py',
    tag: '音は 1 秒あたり数千個の数値です。モデルはニューラルコーデックで音を<b>トークン</b>に圧縮し、トークンを生成してから波形に<b>デコード</b>して戻します。',
    code: [
      'import numpy as np',
      'from toy import noise            # lesson 1',
      'SR = 8000                        # samples/s',
      'HZ = {"C": 262, "D": 294, "E": 330,',
      '      "G": 392, "A": 440}',
      'NOTES = list(HZ)',
      'CHAIN = learned("calm piano")    # 5x5 probs',
      '',
      'def next_note(prev, u, temp=1.0):',
      '    p = CHAIN[prev] ** (1 / temp)',
      '    cdf = np.cumsum(p / p.sum())',
      '    return NOTES[np.searchsorted(cdf, u)]',
      '',
      'u = noise(42, 7)                 # seeded',
      'song = ["C"]',
      'for k in range(7):',
      '    song.append(next_note(song[-1], u[k]))',
      '# ' + AU.song.join(' '),
      'def tone(hz, sec=0.25):',
      '    t = np.arange(int(SR * sec)) / SR',
      '    return 0.5 * np.sin(2 * np.pi * hz * t)',
      'wave = np.concatenate(',
      '    [tone(HZ[n]) for n in song])',
      'print(len(wave))       # ' + AU_SAMPLES + ' samples',
      '# codec: 50 frames/s x 4 codebooks = ' + AU_TOK
    ].join('\n'),
    html: svg(wire('gmd-a-au-w', auWave(AU.song), { cls: 'gmd-a-au-wave', marker: 'none' })) +
      I('gmd-a-au-pr', 30, 10, 'プロンプト: <b>“calm piano”</b> · シード 42', { cls: 'chip amber hidden' }) +
      I('gmd-a-au-pc', 30, 50, '<div class="hd" id="gmd-a-au-ph">–</div>' +
        AU_NOTES.map(function (n, j) {
          return '<div class="gmd-a-meter gray gmd-a-au-row" id="gmd-a-au-p' + j + '"><span class="gmd-a-ml">' + n + '</span>' +
            '<span class="gmd-a-bar"><i id="gmd-a-au-p' + j + 'b"></i></span><b class="gmd-a-mv" id="gmd-a-au-p' + j + 'v">–</b></div>';
        }).join('') +
        '<div class="field"><i>シードから作った数値</i><b id="gmd-a-au-u">–</b></div>', { w: 300, cls: 'card blue hidden' }) +
      I('gmd-a-au-nl', 360, 14, '曲 · 1 音につき 1 トークン', { cls: 'label hidden' }) +
      AU.song.map(function (n, k) { return I('gmd-a-au-n' + k, 360 + k * 52, 40, n, { w: 44, h: 36, cls: 'gmd-a-au-note ' + (k ? 'green' : 'blue') + ' hidden' }); }).join('') +
      I('gmd-a-au-wr', 352, 100, '<span class="region-l" id="gmd-a-au-wl">波形 · ' + AU_SR + ' 個の数値/秒</span>', { w: 426, h: 100, cls: 'region hidden' }) +
      I('gmd-a-au-num', 30, 268, '<div class="hd">数値 vs トークン</div>' +
        '<div class="field"><i>' + AU_DUR + ' s × ' + thou(AU_SR) + ' サンプル/秒</i><b>' + thou(AU_SAMPLES) + ' 個の数値</b></div>' +
        '<div class="field"><i>コーデック：50 フレーム/秒 × 4 コードブック</i><b>' + AU_TOK + ' トークン</b></div>' +
        '<div class="field"><i>32 kHz で 30 秒の曲</i><b>' + thou(AU_BIG.s) + ' → ' + thou(AU_BIG.t) + '</b></div>', { w: 360, cls: 'card purple hidden' }) +
      I('gmd-a-au-var', 410, 268, '<div class="hd">同じモデル、別の設定</div>' +
        '<div class="field"><i>シード 42 · 温度 1.0</i><b>' + AU.song.join(' ') + '</b></div>' +
        '<div class="field"><i>シード 42 · 温度 0.3</i><b>' + AU_LOW.song.join(' ') + '</b></div>' +
        '<div class="field"><i>シード 7 · 温度 1.0</i><b>' + AU_7.song.join(' ') + '</b></div>', { w: 360, cls: 'card amber hidden' }) +
      moral('gmd-a-au-moral', 398, '音をトークンに圧縮し、トークンを生成し、音にデコードして戻す'),
    steps: [
      { line: 2, say: '音は数値のリストです。ここでは空気の圧力を 1 秒に <b>' + thou(AU_SR) + '</b> 回測っています（CD の音声は 44,100 回）。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr');
      }, wait: 2800 },
      { line: 24, say: '2 秒のクリップだけでも <b>' + thou(AU_SAMPLES) + '</b> 個の数値になります。1 つずつ生成するには多すぎるので、<b>ニューラルコーデック</b>で数百個のトークンにまとめます。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
      }, wait: 3200 },
      { line: [5, 6], say: 'このおもちゃの例では<b>音符</b>をトークンとして使います。代役のモデルは、穏やかなピアノ曲でどの音の次にどの音が来やすいかを「学習」しています。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 0); auShowNotes(a, 1);
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 13, 16], say: '選択 1：C の次に来る確率は ' + AU_CH.C.map(f1).join(' / ') + '。シードから作った数値 u = ' + f3(AU.u[0]) + ' は最初の区間に入るので、次の音は <b>' + AU.song[1] + '</b>。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 0); auShowNotes(a, 2);
      }, wait: 3400 },
      { line: [14, 15, 16, 17], say: 'これを 7 回繰り返し、選んだ音を次の選択に使います。言語モデルが単語を書くのとまったく同じです。曲：<b>' + AU.song.join(' ') + '</b>。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 6); auShowNotes(a, 8);
      }, wait: 3200 },
      { line: [18, 19, 20, 21, 22, 23], say: '<b>デコード</b>：各トークンを音に戻します。ここでは 1 音につき 0.25 秒の正弦波です。出てくるのは ' + thou(AU_SAMPLES) + ' サンプルです。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow');
        a.draw('gmd-a-au-w');
      }, wait: 3200 },
      { line: [8, 9, 13], say: '同じモデルで設定を変えます。<b>温度 0.3</b> では確率の差が強調されるのでメロディが繰り返し、<b>シード 7</b> では別のメロディになります。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow'); a.draw('gmd-a-au-w');
        a.show('gmd-a-au-var');
      }, wait: 3400 },
      { line: 24, say: '実際のシステムは、このように<b>コーデックトークン</b>を予測するか、スペクトログラムや音声の潜在表現に対して<b>拡散</b>を行います。30 秒の曲は ' + thou(AU_BIG.t) + ' トークンで、 ' + thou(AU_BIG.s) + ' 個の数値ではありません。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num gmd-a-au-var');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow'); a.draw('gmd-a-au-w');
        a.add('gmd-a-au-num', 'glow');
      }, wait: 3400 },
      { line: [16, 21, 22], say: '音楽生成とは、音のトークンに対するテキスト生成と、良いデコーダーの組み合わせです。', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num gmd-a-au-var');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow'); a.draw('gmd-a-au-w');
        a.rm('gmd-a-au-num', 'glow');
        a.show('gmd-a-au-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Controlling output ======================= */
  var CS_SEEDS = [42, 7, 99];
  var CS_Q = 0;                                        /* the art director wants the sun top left */
  var CS_MAP = draw(SUN, CS_Q);
  var CS_FREE = CS_SEEDS.map(function (sd) { return sample(sd, null, 0); });
  var CS_CTRL = CS_SEEDS.map(function (sd) { return sample(sd, CS_Q, 1); });
  var CS_HALF = sample(42, CS_Q, 0.5);
  var CS_IF = CS_FREE.map(function (x) { return iou(x, CS_MAP); }), CS_IC = CS_CTRL.map(function (x) { return iou(x, CS_MAP); });
  var CS_HITS = [CS_IF.filter(function (v) { return v > 0.5; }).length, CS_IC.filter(function (v) { return v > 0.5; }).length];
  var CS_HMAX = Math.max.apply(null, CS_HALF);
  var CS_REF = draw(CLOUD, 2);
  var QN = ['左上', '右上', '左下', '右下'];
  var CS_FQ = CS_FREE.map(where);
  if (CS_FQ.join() !== '3,1,2' || CS_IF.map(f2).join() !== '0.00,0.00,0.00' || CS_IC.map(f2).join() !== '1.00,1.00,1.00' ||
    CS_HITS.join() !== '0,3' || f1(CS_HMAX) !== '0.5') throw new Error('control-signals: data');
  var CS_X = function (k) { return 196 + k * 132; };
  var csFree = ids('gmd-a-cs-f', 3), csFreeC = ids('gmd-a-cs-fc', 3), csCtrl = ids('gmd-a-cs-c', 3), csCtrlC = ids('gmd-a-cs-cc', 3);
  var csRow1 = function (a, scores) {
    a.show('gmd-a-cs-p gmd-a-cs-r1'); a.show(csFree.concat(csFreeC));
    CS_SEEDS.forEach(function (sd, k) {
      a.text('gmd-a-cs-fc' + k, 'シード ' + sd + '<br>' + QN[CS_FQ[k]] + (scores ? '<br>IoU <b>' + f2(CS_IF[k]) + '</b>' : ''));
    });
  };
  var csMap = function (a) { a.show('gmd-a-cs-m gmd-a-cs-mc'); };
  var csRow2 = function (a) {
    a.show('gmd-a-cs-r2'); a.show(csCtrl.concat(csCtrlC));
    a.show('gmd-a-cs-hit');
  };

  S_.push({
    level: 'mid', id: 'control-signals', title: '出力の制御（ポーズ、深度、参照画像）', pillar: '制御', file: 'control.py',
    tag: 'プロンプトは<b>何を</b>描くかは伝えられますが、<b>どこに</b>は苦手です。制御マップ（ポーズ、深度、エッジ）でレイアウトを固定し、参照画像で見た目を固定できます。',
    code: [
      'def model(x, s, prompt, ctrl=None, k=1.0):',
      '    free = draw(prompt, where(x)) # idea',
      '    img = free',
      '    if ctrl is not None:          # obey',
      '        img = (1-k) * free + k * paint(ctrl)',
      '    a = 1 - 0.7 * s',
      '    return a * img + (1 - a) * blur(x)',
      '',
      'edge = load("sun_top_left_edges.png")',
      '# same sampler as lesson 1, extra input',
      'for seed in (42, 7, 99):',
      '    a = sample("a sun", seed)',
      '    b = sample("a sun", seed, ctrl=edge)',
      '    print(iou(a, edge), iou(b, edge))',
      '# free: 0.00 x3     with map: 1.00 x3',
      'half = sample("a sun", 42, ctrl=edge,',
      '              k=0.5)    # two faint suns',
      'look = palette(load("ref.png"))',
      'out = recolour(b, look)  # toy adapter'
    ].join('\n'),
    html: svg() +
      I('gmd-a-cs-p', 30, 10, 'プロンプト: <b>“a sun”</b>', { cls: 'chip amber hidden' }) +
      I('gmd-a-cs-r1', CS_X(0), 14, 'プロンプトのみ', { cls: 'label hidden' }) +
      CS_FREE.map(function (x, k) { return grid('gmd-a-cs-f' + k, CS_X(k), 38, 96, 96, x, 'red'); }).join('') +
      CS_SEEDS.map(function (sd, k) { return cap('gmd-a-cs-fc' + k, CS_X(k) - 18, 138, 132, '–', 'red'); }).join('') +
      grid('gmd-a-cs-m', 30, 84, 120, 120, CS_MAP, 'purple', PAL_EDGE) +
      cap('gmd-a-cs-mc', 20, 208, 140, '制御マップ<br>エッジ：太陽は左上', 'purple') +
      I('gmd-a-cs-r2', CS_X(0), 196, 'プロンプト + 制御マップ', { cls: 'label hidden' }) +
      CS_CTRL.map(function (x, k) { return grid('gmd-a-cs-c' + k, CS_X(k), 220, 96, 96, x, 'green'); }).join('') +
      CS_SEEDS.map(function (sd, k) {
        return cap('gmd-a-cs-cc' + k, CS_X(k) - 18, 320, 132, 'シード ' + sd + '<br>' + QN[where(CS_CTRL[k])] + '<br>IoU <b>' + f2(CS_IC[k]) + '</b>', 'green');
      }).join('') +
      I('gmd-a-cs-hit', 30, 290, '狙いどおり: <b>' + CS_HITS[0] + '/3 → ' + CS_HITS[1] + '/3</b>', { cls: 'chip green hidden' }) +
      I('gmd-a-cs-kinds', 590, 30, '<div class="hd">制御の種類</div>' +
        '<div class="gmd-a-cs-k"><b>ポーズ</b> 棒人間 → 体の位置</div>' +
        '<div class="gmd-a-cs-k"><b>深度</b> 近い / 遠いのマップ → 3D の配置</div>' +
        '<div class="gmd-a-cs-k"><b>エッジ</b> 輪郭 → 形</div>' +
        '<div class="gmd-a-cs-k"><b>セグメント</b> 領域 → 何をどこに置くか</div>' +
        '<div class="gmd-a-cs-k"><b>参照</b> 画像 → スタイルや同一性</div>', { w: 176, cls: 'card blue hidden' }) +
      I('gmd-a-cs-kl', 600, 202, '強度 k = 0.5', { cls: 'label hidden' }) +
      grid('gmd-a-cs-h', 600, 226, 80, 80, CS_HALF, 'amber') +
      cap('gmd-a-cs-hc', 590, 310, 100, '薄い太陽が 2 つ<br>最大 ' + f1(CS_HMAX), 'amber') +
      grid('gmd-a-cs-ref', 590, 30, 80, 80, CS_REF, 'purple', PAL_REF) +
      cap('gmd-a-cs-refc', 580, 114, 100, '参照画像', 'purple') +
      grid('gmd-a-cs-out', 686, 30, 80, 80, CS_CTRL[1], 'green', PAL_REF) +
      cap('gmd-a-cs-outc', 676, 114, 100, '参照の配色', 'green') +
      moral('gmd-a-cs-moral', 398, 'プロンプト = 何を · 制御マップ = どこに · 参照画像 = 見た目 · シード = 細部'),
    steps: [
      { line: [10, 11], say: 'アートディレクターは太陽を<b>左上</b>に置きたいと考えています。プロンプトだけでは位置はシードで決まり、結果は次のとおりです： ' + CS_FQ.map(function (q) { return QN[q]; }).join(', ') + '.', run: function (a) {
        csRow1(a, false);
      }, wait: 3000 },
      { line: [13, 14], say: '狙った位置との重なり（IoU、0〜1）を採点すると <b>' + CS_IF.map(f2).join(', ') + '</b> です。プロンプトの言い回しを変えても、レイアウトを確実に直せることはめったにありません。', run: function (a) {
        csRow1(a, true);
      }, wait: 3000 },
      { line: [0, 3, 4, 8], say: '<b>制御マップ</b>を追加します。これは追加の入力画像で、ここでは左上に太陽があるエッジマップです。制御アダプターはこれに従うように学習されています。', run: function (a) {
        csRow1(a, true); csMap(a);
      }, wait: 3200 },
      { line: [12, 13, 14], say: '同じ 3 つのシードにマップを加えると、IoU は <b>' + CS_IC.map(f2).join(', ') + '</b> です。狙いどおりの数は <b>' + CS_HITS[0] + '/3 から ' + CS_HITS[1] + '/3</b>.', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
      }, wait: 3200 },
      { line: [4, 15, 16], say: '<b>k</b> はマップにどれだけ強く従うかを決めます。k = 0.5 ではモデルが中間を取り、かすかな太陽が 2 つ現れます（明るさ ' + f1(CS_HMAX) + '）。k は用途ごとに調整します。', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
      }, wait: 3200 },
      { line: [0, 3, 4], say: 'マップには<b>ポーズ</b>の骨格、<b>深度</b>マップ、<b>エッジ</b>、<b>セグメント</b>が使え、いずれも写真、スケッチ、3D シーンから作れます。', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.show('gmd-a-cs-kinds');
      }, wait: 3200 },
      { line: [17, 18], say: '<b>参照画像</b>は、代わりに見た目を導きます。このおもちゃの例では色をコピーするだけですが、実際のアダプターは画像の特徴量を入力し、スタイルやキャラクターの一貫性を保ちます。', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-kinds');
        a.show('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.send('gmd-a-cs-ref', 'gmd-a-cs-out', '参照');
      }, wait: 3400 },
      { line: [8, 17], say: '参照写真や肖像は、<b>権利</b>を持っているものだけを使いましょう。「権利・同意・肖像」を参照してください。', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-kinds');
        a.show('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.add('gmd-a-cs-ref', 'glow');
      }, wait: 3000 },
      { line: [10, 11, 12], say: '役割を分けましょう。各入力が 1 つのことだけを制御すれば、結果が予測しやすくなります。', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-kinds'); a.rm('gmd-a-cs-ref', 'glow');
        a.show('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.show('gmd-a-cs-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S_);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'video-gen': {
      facts: [
        ['データの形', '動画 = フレーム × 高さ × 幅 × 色。モデルは圧縮した潜在表現を扱い、それを時空間のパッチに分割します'],
        ['時間方向のアテンション（temporal attention）', 'トークンがフレーム内だけでなくフレーム間でもアテンションを向けるので、物体の形と動きが保たれます'],
        ['コスト', 'トークン数はフレーム数とともに増え、フルアテンションのコストはトークン数² で増えます。そのため短く低解像度のクリップを作ってアップスケールするのが一般的です'],
        ['画像から動画（image-to-video）', '多くのツールは与えられた最初のフレームを動かします。見た目が固定されるので、生成するのは動きだけになります']
      ],
      pitfalls: [
        '別々に生成したフレームをつなぎ合わせること。ちらつきや同一性のずれが起きます。',
        '長いクリップを一度に生成させること。品質と一貫性が落ちます。短いショットを生成して編集でつなぎましょう。',
        'コストを無視すること。動画 1 本で、画像数百枚分の計算量がかかることがあります。'
      ],
      uses: [
        '短い商品紹介のループ動画、SNS 用クリップ、アニメーション背景。',
        '実際の撮影前の絵コンテやプリビズ。',
        '広告やプレゼン用に静止画を動かす（image-to-video）。'
      ],
      interview: [
        { q: '1 枚ずつ生成したフレームはなぜちらつくのですか？', a: '各フレームが別々のノイズから始まり、ほかのフレームを知らないため、細部や位置がフレーム間で変わるからです。時間方向のアテンションを使ってまとめて生成すると、フレーム間で情報が共有されます。' },
        { q: '動画生成はなぜ画像よりずっと高コストなのですか？', a: 'トークン数がはるかに多く（フレーム数 × 空間トークン数）、アテンションのコストはトークン数の 2 乗で増えるからです。時間と空間の圧縮は役立ちますが、差はなくなりません。' },
        { q: '5 秒のクリップしか作れないモデルで、30 秒の動画をどう作りますか？', a: 'ショットを計画し、短いクリップをそれぞれ生成します（一貫性のため、選んだ最初のフレームから作ることが多い）。参照画像でキャラクターの一貫性を保ち、通常の編集ソフトで編集して音を付けます。' }
      ]
    },
    'audio-gen': {
      facts: [
        ['サンプリングレート', '音声は 16 kHz、音楽は 32–48 kHz、CD の音声は 44.1 kHz がよく使われます'],
        ['ニューラルコーデック', '音声を 1 秒あたり数十フレームに圧縮し、各フレームはコードブックトークンの積み重ねです。デコーダーがトークンを波形に戻します'],
        ['2 つの系統', 'トークンモデル（テキストのようにコーデックトークンを生成）と拡散モデル（スペクトログラムや音声の潜在表現をノイズ除去）'],
        ['温度', '低い温度 → 無難で繰り返しが多い。高い温度 → 変化に富むがまとまりが弱い']
      ],
      pitfalls: [
        'ノート PC のスピーカーで品質を判断すること。ヘッドホンで、目標の音量で確認しましょう。',
        '長い曲でキーやテンポがずれていくこと。セクションごとに生成して構成しましょう。',
        '権利なしに、存命のアーティストの声やスタイルをプロンプトで求めること。権利のレッスンを参照してください。'
      ],
      uses: [
        '動画やアプリ向けの BGM やジングル。',
        'テキストの説明から作る効果音（「ドアのきしみ、狭い部屋」）。',
        '音声と声（音声 AI のトラックで扱います）。'
      ],
      interview: [
        { q: '生の音声サンプルを直接生成しないのはなぜですか？', a: '1 秒あたり数万個のサンプルがあり、音楽には数分にわたる構造があるからです。コーデックで系列を大幅に短くすると、モデルが長い範囲の構造を扱えるようになります。' },
        { q: '音声コーデックのコードブックとは何ですか？', a: '学習によって得たベクトルのリストです。各音声フレームは最も近いエントリのインデックスで表されます。複数のコードブックを順に重ねる（残差量子化）ことで、より細かな情報を加えます。' },
        { q: '温度とシードはどう違いますか？', a: 'シードはサンプリングに使う乱数を固定します。温度はその乱数でサンプリングする確率分布の形を変えます。同じシードでも温度が違えば結果が変わることがあります。' }
      ]
    },
    'control-signals': {
      facts: [
        ['制御アダプター', '学習可能なコピーや補助ネットワークが、各ステップで制御画像（ポーズ、深度、エッジ、セグメント）をデノイザーに入力します'],
        ['強さ', 'スケール（多くは 0–1 またはそれ以上）とステップの範囲で、制御をどれだけ強く、いつ適用するかを決めます'],
        ['参照アダプター', '参照画像の特徴量を入力し、スタイルを導いたりキャラクターの一貫性を保ったりします'],
        ['前処理器', 'ポーズ、深度、エッジのマップは、通常、小さな検出モデルで写真やスケッチから抽出します']
      ],
      pitfalls: [
        '制御の強度が高すぎると、硬くなぞったような画像になります。低すぎると、マップが無視されます。',
        'アスペクト比やサイズが出力と合わない制御マップ。',
        '人物の写真を、同意なしにポーズや同一性の参照として使うこと。'
      ],
      uses: [
        '商品写真や広告テンプレートのレイアウト固定。',
        'キャラクターのポーズを絵コンテのスケッチに合わせる。',
        '一連の画像でブランドのスタイルを統一する。'
      ],
      interview: [
        { q: 'プロンプトだけではレイアウトの制御が弱いのはなぜですか？', a: 'テキストは正確な位置を表すのが苦手で、大まかなレイアウトは最初のノイズで決まるからです。エッジマップや深度マップのような空間的な入力なら、モデルに位置を直接伝えられます。' },
        { q: '制御の強度はどう選びますか？', a: 'いくつかのシードで少数の値を格子状に試し、狙ったレイアウトとの重なりや品質チェックなど重要な指標を測ります。そして、確実に目標を満たす最も小さな値を選びます。' },
        { q: '制御マップと参照画像の違いは？', a: '制御マップは幾何（物がどこにあるか）を固定し、参照画像は見た目（スタイル、色、同一性）を導きます。両者はよく組み合わせて使われます。' }
      ]
    }
  });
})();
