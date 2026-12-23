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
    level: 'mid', id: 'video-gen', title: 'Video Generation', pillar: 'Video', file: 'video.py',
    tag: 'A video is a stack of frames. Generate each frame alone and things <b>flicker</b>; generate the clip <b>together</b> and motion stays smooth — at a much higher cost.',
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
      I('gmd-a-vg-p', 30, 10, 'prompt: <b>“a ball rolls right”</b> · 6 frames', { cls: 'chip amber hidden' }) +
      I('gmd-a-vg-ha', 70, 46, '<b>A</b> · each frame on its own seed', { cls: 'label hidden' }) +
      I('gmd-a-vg-hb', 450, 46, '<b>B</b> · the whole clip denoised together', { cls: 'label hidden' }) +
      range(VF).map(function (f) {
        return I('gmd-a-vg-l' + f, 26, VY(f) + 4, 'f' + f, { w: 36, cls: 'gmd-a-cap hidden' }) +
          I('gmd-a-vg-m' + f, 406, VY(f) + 4, 'f' + f, { w: 36, cls: 'gmd-a-cap hidden' }) +
          grid('gmd-a-vg-a' + f, 70, VY(f), 276, 24, vBall(VA[f]), 'gmd-a-c12 red') +
          grid('gmd-a-vg-b' + f, 450, VY(f), 276, 24, vBall(VB[f]), 'gmd-a-c12 green');
      }).join('') +
      cap('gmd-a-vg-ca', 70, 234, 276, 'ball at <b>' + VA.join(', ') + '</b>', 'red') +
      cap('gmd-a-vg-cb', 450, 234, 276, 'ball at <b>' + VB.join(', ') + '</b>', 'green') +
      meter('gmd-a-vg-ja', 70, 256, 276, 'avg jump', 'red') +
      meter('gmd-a-vg-jb', 450, 256, 276, 'avg jump', 'green') +
      I('gmd-a-vg-cost', 30, 292, '<div class="hd">why video is costly · 5 s clip, 1280 × 720</div><div class="gmd-a-f2">' +
        '<div class="field"><i>5 s × 24 fps</i><b>' + V_FR + ' frames</b></div>' +
        '<div class="field"><i>tokens per latent frame (÷16 per side)</i><b>' + thou(V_LAT) + '</b></div>' +
        '<div class="field"><i>4 frames share 1 latent frame</i><b>' + thou(V_TOK) + ' tokens</b></div>' +
        '<div class="field" id="gmd-a-vg-rt"><i>attention pairs vs one image</i><b>' + V_RATIO + '×</b></div></div>', { w: 740, cls: 'card purple hidden' }) +
      moral('gmd-a-vg-moral', 398, 'A video is one object in space and time: generate the frames together'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: 'A video is a stack of <b>frames</b>. In this toy, each frame is one row of 12 pixels with a 2-pixel ball, and the clip has 6 frames.', run: function (a) {
        vBase(a);
      }, wait: 2800 },
      { line: [7, 8, 10], say: 'The stand-in model puts the ball where the noise is brightest. Frame 0, seed 120: the ball starts at pixel <b>' + VA[0] + '</b>.', run: function (a) {
        vBase(a); vShowA(a, 1);
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Method A makes every frame <b>on its own</b>, each with its own seed. The ball lands at ' + VA.join(', ') + '.', run: function (a) {
        vBase(a); vShowA(a, VF);
      }, wait: 3000 },
      { line: [17, 18], say: 'Average jump between frames: <b>' + f1(VJA) + ' px</b>, back and forth. On screen the ball teleports — that is <b>flicker</b>.', run: function (a) {
        vBase(a); vShowA(a, VF); a.show('gmd-a-vg-ca'); vMeter(a, 'gmd-a-vg-ja', VJA, 3);
        a.add('gmd-a-vg-ja', 'shake');
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: 'Method B treats the clip as <b>one object</b>: one noise for all frames, denoised together, so frame 0 decides and the motion carries on.', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake');
        vBase(a); vShowA(a, VF); a.show('gmd-a-vg-ca'); vMeter(a, 'gmd-a-vg-ja', VJA, 3);
        vShowB(a, VF);
      }, wait: 3200 },
      { line: [17, 18], say: 'Now the ball moves <b>' + f1(VJB) + ' px</b> per frame, smoothly. Real models get this from <b>temporal attention</b>: every frame looks at the others.', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.add('gmd-a-vg-jb', 'glow');
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 23], say: 'The price: a 5-second clip is ' + V_FR + ' frames. Even compressed into latents and patches, that is <b>' + thou(V_TOK) + ' tokens</b>, vs ' + thou(V_LAT) + ' for one image.', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake'); a.rm('gmd-a-vg-jb', 'glow');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.show('gmd-a-vg-cost'); a.rm('gmd-a-vg-rt', 'gmd-a-hot');
      }, wait: 3400 },
      { line: 24, say: 'Attention compares every token with every other: 30× the tokens means <b>' + V_RATIO + '×</b> the pairs. That is why clips are short and often made small, then upscaled.', run: function (a) {
        a.rm('gmd-a-vg-ja', 'shake'); a.rm('gmd-a-vg-jb', 'glow');
        vBase(a); vShowA(a, VF); vShowB(a, VF); a.show('gmd-a-vg-ca gmd-a-vg-cb');
        vMeter(a, 'gmd-a-vg-ja', VJA, 3); vMeter(a, 'gmd-a-vg-jb', VJB, 3);
        a.show('gmd-a-vg-cost'); a.add('gmd-a-vg-rt', 'gmd-a-hot');
      }, wait: 3400 },
      { line: [12, 13, 14, 15], say: 'Consistency across frames is the whole game in video — and it is paid for in compute.', run: function (a) {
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
    a.text('gmd-a-au-ph', 'next note after <b>' + prev + '</b> (pick ' + (k + 1) + ')');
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
    level: 'mid', id: 'audio-gen', title: 'Music & Sound Generation', pillar: 'Audio', file: 'music.py',
    tag: 'Sound is thousands of numbers per second. Models squeeze it into <b>tokens</b> with a neural codec, generate the tokens, then <b>decode</b> them back to a waveform.',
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
      I('gmd-a-au-pr', 30, 10, 'prompt: <b>“calm piano”</b> · seed 42', { cls: 'chip amber hidden' }) +
      I('gmd-a-au-pc', 30, 50, '<div class="hd" id="gmd-a-au-ph">–</div>' +
        AU_NOTES.map(function (n, j) {
          return '<div class="gmd-a-meter gray gmd-a-au-row" id="gmd-a-au-p' + j + '"><span class="gmd-a-ml">' + n + '</span>' +
            '<span class="gmd-a-bar"><i id="gmd-a-au-p' + j + 'b"></i></span><b class="gmd-a-mv" id="gmd-a-au-p' + j + 'v">–</b></div>';
        }).join('') +
        '<div class="field"><i>seeded number</i><b id="gmd-a-au-u">–</b></div>', { w: 300, cls: 'card blue hidden' }) +
      I('gmd-a-au-nl', 360, 14, 'song · one token per note', { cls: 'label hidden' }) +
      AU.song.map(function (n, k) { return I('gmd-a-au-n' + k, 360 + k * 52, 40, n, { w: 44, h: 36, cls: 'gmd-a-au-note ' + (k ? 'green' : 'blue') + ' hidden' }); }).join('') +
      I('gmd-a-au-wr', 352, 100, '<span class="region-l" id="gmd-a-au-wl">waveform · ' + AU_SR + ' numbers per second</span>', { w: 426, h: 100, cls: 'region hidden' }) +
      I('gmd-a-au-num', 30, 268, '<div class="hd">numbers vs tokens</div>' +
        '<div class="field"><i>' + AU_DUR + ' s × ' + thou(AU_SR) + ' samples/s</i><b>' + thou(AU_SAMPLES) + ' numbers</b></div>' +
        '<div class="field"><i>codec: 50 frames/s × 4 codebooks</i><b>' + AU_TOK + ' tokens</b></div>' +
        '<div class="field"><i>30 s song at 32 kHz</i><b>' + thou(AU_BIG.s) + ' → ' + thou(AU_BIG.t) + '</b></div>', { w: 360, cls: 'card purple hidden' }) +
      I('gmd-a-au-var', 410, 268, '<div class="hd">same model, other settings</div>' +
        '<div class="field"><i>seed 42 · temp 1.0</i><b>' + AU.song.join(' ') + '</b></div>' +
        '<div class="field"><i>seed 42 · temp 0.3</i><b>' + AU_LOW.song.join(' ') + '</b></div>' +
        '<div class="field"><i>seed 7 · temp 1.0</i><b>' + AU_7.song.join(' ') + '</b></div>', { w: 360, cls: 'card amber hidden' }) +
      moral('gmd-a-au-moral', 398, 'Compress sound into tokens, generate the tokens, decode back to sound'),
    steps: [
      { line: 2, say: 'Sound is a list of numbers: the air pressure, measured <b>' + thou(AU_SR) + '</b> times a second here (CD audio: 44,100).', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr');
      }, wait: 2800 },
      { line: 24, say: 'A 2-second clip is already <b>' + thou(AU_SAMPLES) + '</b> numbers. Too many to generate one by one, so a <b>neural codec</b> packs them into a few hundred tokens.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
      }, wait: 3200 },
      { line: [5, 6], say: 'Our toy uses <b>notes</b> as tokens. The stand-in has “learned” which note tends to follow which in calm piano music.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 0); auShowNotes(a, 1);
      }, wait: 3000 },
      { line: [8, 9, 10, 11, 13, 16], say: 'Pick 1: after C the chances are ' + AU_CH.C.map(f1).join(' / ') + '. The seeded number u = ' + f3(AU.u[0]) + ' falls in the first slice, so the next note is <b>' + AU.song[1] + '</b>.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 0); auShowNotes(a, 2);
      }, wait: 3400 },
      { line: [14, 15, 16, 17], say: 'Repeat 7 times, each pick feeding the next — just like a language model writing words. Song: <b>' + AU.song.join(' ') + '</b>.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 6); auShowNotes(a, 8);
      }, wait: 3200 },
      { line: [18, 19, 20, 21, 22, 23], say: '<b>Decode</b>: turn each token back into sound — here a sine wave per note, 0.25 s each. Out come ' + thou(AU_SAMPLES) + ' samples.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow');
        a.draw('gmd-a-au-w');
      }, wait: 3200 },
      { line: [8, 9, 13], say: 'Same model, other settings: <b>temperature 0.3</b> sharpens the odds, so the tune loops; <b>seed 7</b> gives a different tune.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow'); a.draw('gmd-a-au-w');
        a.show('gmd-a-au-var');
      }, wait: 3400 },
      { line: 24, say: 'Real systems either predict <b>codec tokens</b> like this or run <b>diffusion</b> on a spectrogram or audio latent. A 30-second song is ' + thou(AU_BIG.t) + ' tokens, not ' + thou(AU_BIG.s) + ' numbers.', run: function (a) {
        a.show('gmd-a-au-pr gmd-a-au-wr gmd-a-au-num gmd-a-au-var');
        auProb(a, 6); auShowNotes(a, 8); a.rm(auNotes, 'glow'); a.draw('gmd-a-au-w');
        a.add('gmd-a-au-num', 'glow');
      }, wait: 3400 },
      { line: [16, 21, 22], say: 'Music generation is text generation over sound tokens, plus a good decoder.', run: function (a) {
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
  var QN = ['top left', 'top right', 'bottom left', 'bottom right'];
  var CS_FQ = CS_FREE.map(where);
  if (CS_FQ.join() !== '3,1,2' || CS_IF.map(f2).join() !== '0.00,0.00,0.00' || CS_IC.map(f2).join() !== '1.00,1.00,1.00' ||
    CS_HITS.join() !== '0,3' || f1(CS_HMAX) !== '0.5') throw new Error('control-signals: data');
  var CS_X = function (k) { return 196 + k * 132; };
  var csFree = ids('gmd-a-cs-f', 3), csFreeC = ids('gmd-a-cs-fc', 3), csCtrl = ids('gmd-a-cs-c', 3), csCtrlC = ids('gmd-a-cs-cc', 3);
  var csRow1 = function (a, scores) {
    a.show('gmd-a-cs-p gmd-a-cs-r1'); a.show(csFree.concat(csFreeC));
    CS_SEEDS.forEach(function (sd, k) {
      a.text('gmd-a-cs-fc' + k, 'seed ' + sd + '<br>' + QN[CS_FQ[k]] + (scores ? '<br>IoU <b>' + f2(CS_IF[k]) + '</b>' : ''));
    });
  };
  var csMap = function (a) { a.show('gmd-a-cs-m gmd-a-cs-mc'); };
  var csRow2 = function (a) {
    a.show('gmd-a-cs-r2'); a.show(csCtrl.concat(csCtrlC));
    a.show('gmd-a-cs-hit');
  };

  S_.push({
    level: 'mid', id: 'control-signals', title: 'Controlling Output (pose, depth, reference)', pillar: 'Control', file: 'control.py',
    tag: 'A prompt says <b>what</b>; it is weak at <b>where</b>. Control maps (pose, depth, edges) fix the layout, and a reference image can fix the look.',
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
      I('gmd-a-cs-p', 30, 10, 'prompt: <b>“a sun”</b>', { cls: 'chip amber hidden' }) +
      I('gmd-a-cs-r1', CS_X(0), 14, 'prompt only', { cls: 'label hidden' }) +
      CS_FREE.map(function (x, k) { return grid('gmd-a-cs-f' + k, CS_X(k), 38, 96, 96, x, 'red'); }).join('') +
      CS_SEEDS.map(function (sd, k) { return cap('gmd-a-cs-fc' + k, CS_X(k) - 18, 138, 132, '–', 'red'); }).join('') +
      grid('gmd-a-cs-m', 30, 84, 120, 120, CS_MAP, 'purple', PAL_EDGE) +
      cap('gmd-a-cs-mc', 20, 208, 140, 'control map<br>edges: sun top left', 'purple') +
      I('gmd-a-cs-r2', CS_X(0), 196, 'prompt + control map', { cls: 'label hidden' }) +
      CS_CTRL.map(function (x, k) { return grid('gmd-a-cs-c' + k, CS_X(k), 220, 96, 96, x, 'green'); }).join('') +
      CS_SEEDS.map(function (sd, k) {
        return cap('gmd-a-cs-cc' + k, CS_X(k) - 18, 320, 132, 'seed ' + sd + '<br>' + QN[where(CS_CTRL[k])] + '<br>IoU <b>' + f2(CS_IC[k]) + '</b>', 'green');
      }).join('') +
      I('gmd-a-cs-hit', 30, 290, 'on target: <b>' + CS_HITS[0] + '/3 → ' + CS_HITS[1] + '/3</b>', { cls: 'chip green hidden' }) +
      I('gmd-a-cs-kinds', 590, 30, '<div class="hd">kinds of control</div>' +
        '<div class="gmd-a-cs-k"><b>pose</b> stick figure → body position</div>' +
        '<div class="gmd-a-cs-k"><b>depth</b> near / far map → 3-D layout</div>' +
        '<div class="gmd-a-cs-k"><b>edges</b> outlines → shapes</div>' +
        '<div class="gmd-a-cs-k"><b>segments</b> regions → what goes where</div>' +
        '<div class="gmd-a-cs-k"><b>reference</b> image → style or identity</div>', { w: 176, cls: 'card blue hidden' }) +
      I('gmd-a-cs-kl', 600, 202, 'strength k = 0.5', { cls: 'label hidden' }) +
      grid('gmd-a-cs-h', 600, 226, 80, 80, CS_HALF, 'amber') +
      cap('gmd-a-cs-hc', 590, 310, 100, 'two faint suns<br>max ' + f1(CS_HMAX), 'amber') +
      grid('gmd-a-cs-ref', 590, 30, 80, 80, CS_REF, 'purple', PAL_REF) +
      cap('gmd-a-cs-refc', 580, 114, 100, 'reference', 'purple') +
      grid('gmd-a-cs-out', 686, 30, 80, 80, CS_CTRL[1], 'green', PAL_REF) +
      cap('gmd-a-cs-outc', 676, 114, 100, 'its colours', 'green') +
      moral('gmd-a-cs-moral', 398, 'Prompt = what · control map = where · reference = look · seed = details'),
    steps: [
      { line: [10, 11], say: 'An art director wants the sun <b>top left</b>. With the prompt alone, the seed decides: ' + CS_FQ.map(function (q) { return QN[q]; }).join(', ') + '.', run: function (a) {
        csRow1(a, false);
      }, wait: 3000 },
      { line: [13, 14], say: 'Score overlap with the wanted spot (IoU, 0 to 1): <b>' + CS_IF.map(f2).join(', ') + '</b>. Rewording the prompt rarely fixes layout reliably.', run: function (a) {
        csRow1(a, true);
      }, wait: 3000 },
      { line: [0, 3, 4, 8], say: 'Add a <b>control map</b>: an extra input image — here an edge map of a sun in the top left. A control adapter is trained to obey it.', run: function (a) {
        csRow1(a, true); csMap(a);
      }, wait: 3200 },
      { line: [12, 13, 14], say: 'Same three seeds, now with the map: IoU <b>' + CS_IC.map(f2).join(', ') + '</b>. On target went from <b>' + CS_HITS[0] + '/3 to ' + CS_HITS[1] + '/3</b>.', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
      }, wait: 3200 },
      { line: [4, 15, 16], say: '<b>k</b> sets how hard the map is obeyed. At k = 0.5 the model splits the difference: two faint suns (brightness ' + f1(CS_HMAX) + '). Tune k per job.', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
      }, wait: 3200 },
      { line: [0, 3, 4], say: 'The map can be a <b>pose</b> skeleton, a <b>depth</b> map, <b>edges</b> or <b>segments</b> — each from a photo, a sketch or a 3-D scene.', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.show('gmd-a-cs-kinds');
      }, wait: 3200 },
      { line: [17, 18], say: 'A <b>reference image</b> steers the look instead. Our toy just copies its colours; real adapters feed image features in, for style or a consistent character.', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-kinds');
        a.show('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.send('gmd-a-cs-ref', 'gmd-a-cs-out', 'look');
      }, wait: 3400 },
      { line: [8, 17], say: 'Only use reference photos and likenesses you have the <b>rights</b> to — see Rights, Consent &amp; Likeness.', run: function (a) {
        csRow1(a, true); csMap(a); csRow2(a);
        a.show('gmd-a-cs-kl gmd-a-cs-h gmd-a-cs-hc');
        a.hide('gmd-a-cs-kinds');
        a.show('gmd-a-cs-ref gmd-a-cs-refc gmd-a-cs-out gmd-a-cs-outc');
        a.add('gmd-a-cs-ref', 'glow');
      }, wait: 3000 },
      { line: [10, 11, 12], say: 'Split the jobs: each input controls one thing, so results become predictable.', run: function (a) {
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
        ['Data shape', 'Video = frames × height × width × colour. Models work on compressed latents and cut them into space-time patches'],
        ['Temporal attention', 'Tokens attend across frames as well as within a frame, so objects keep their shape and motion'],
        ['Cost', 'Tokens grow with frames; full attention grows with tokens², so short, low-resolution clips plus upscaling are common'],
        ['Image-to-video', 'Many tools animate a given first frame, which fixes the look and leaves only motion to generate']
      ],
      pitfalls: [
        'Stitching independently generated frames: flicker and identity drift.',
        'Asking for long clips in one go — quality and consistency drop; generate short shots and edit them together.',
        'Ignoring cost: one video can cost as much compute as hundreds of images.'
      ],
      uses: [
        'Short product loops, social clips and animated backgrounds.',
        'Storyboards and pre-visualisation before a real shoot.',
        'Animating a still image (image-to-video) for ads and presentations.'
      ],
      interview: [
        { q: 'Why do frames generated one by one flicker?', a: 'Each frame starts from its own noise and has no knowledge of the others, so details and positions change between frames. Joint generation with temporal attention shares information across frames.' },
        { q: 'Why is video generation so much more expensive than images?', a: 'There are many more tokens (frames × spatial tokens), and attention cost grows with the square of the token count. Compression in time and space helps but does not remove the gap.' },
        { q: 'How would you make a 30-second video with a model that does 5-second clips?', a: 'Plan shots, generate each short clip (often from a chosen first frame for consistency), keep characters consistent with references, then edit and add sound in a normal editor.' }
      ]
    },
    'audio-gen': {
      facts: [
        ['Sample rate', 'Speech often uses 16 kHz, music 32–48 kHz, CD audio 44.1 kHz'],
        ['Neural codec', 'Compresses audio into a few dozen frames per second, each a stack of codebook tokens; a decoder turns tokens back into a waveform'],
        ['Two families', 'Token models (generate codec tokens like text) and diffusion models (denoise a spectrogram or audio latent)'],
        ['Temperature', 'Low temperature → safe, repetitive; high → varied but less coherent']
      ],
      pitfalls: [
        'Judging quality on a laptop speaker — check on headphones and at the target loudness.',
        'Long pieces drifting in key or tempo: generate sections and arrange them.',
        'Prompting for a living artist’s voice or style without rights — see the rights lesson.'
      ],
      uses: [
        'Background music and jingles for videos and apps.',
        'Sound effects from a text description (“door creak, small room”).',
        'Speech and voice (covered in the Voice AI track).'
      ],
      interview: [
        { q: 'Why not generate raw audio samples directly?', a: 'There are tens of thousands of samples per second, and music has structure over minutes. A codec reduces the sequence a lot so a model can handle long-range structure.' },
        { q: 'What is a codebook in an audio codec?', a: 'A learned list of vectors. Each audio frame is described by the index of the closest entry; several codebooks in a row (residual quantisation) add finer detail.' },
        { q: 'How do temperature and seed differ?', a: 'The seed fixes the random numbers used for sampling; temperature reshapes the probabilities those numbers sample from. Same seed with different temperature can give a different result.' }
      ]
    },
    'control-signals': {
      facts: [
        ['Control adapters', 'A trainable copy or side network feeds a control image (pose, depth, edges, segments) into the denoiser at every step'],
        ['Strength', 'A scale (often 0–1 or more) and a step range set how strongly and when the control is applied'],
        ['Reference adapters', 'Feed image features from a reference image to steer style or keep a character consistent'],
        ['Preprocessors', 'Pose, depth and edge maps are usually extracted from a photo or sketch by small detector models']
      ],
      pitfalls: [
        'Control strength too high: stiff, traced-looking images; too low: the map is ignored.',
        'A control map whose aspect ratio or size does not match the output.',
        'Using a person’s photo as a pose or identity reference without consent.'
      ],
      uses: [
        'Fixed layouts for product shots and ad templates.',
        'Matching a character’s pose to a storyboard sketch.',
        'Keeping brand style consistent across a set of images.'
      ],
      interview: [
        { q: 'Why is a prompt alone weak at layout?', a: 'Text is a poor description of exact positions and the starting noise decides the coarse layout. A spatial input such as an edge or depth map gives the model the positions directly.' },
        { q: 'How would you choose the control strength?', a: 'Try a small grid of values on several seeds and measure what matters, for example overlap with the wanted layout and a quality check, then pick the lowest value that hits the target reliably.' },
        { q: 'Control map vs reference image?', a: 'A control map fixes geometry (where things are); a reference image steers appearance (style, colours, identity). They are often used together.' }
      ]
    }
  });
})();
