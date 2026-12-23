/* Voice AI track — advanced lessons (builder B): who spoke when (diarization), noise & accents,
 * voice cloning risks & consent (defensive only).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts.
 * Steps are cumulative and every timed change also runs instantly on fast-forward, so a jump lands on
 * the same picture as playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: advanced.css (every class and id prefixed vai-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'vai-b-';
  var N = function (s) { return (Array.isArray(s) ? s : s.split(' ')).map(function (x) { return P + x; }); };
  var B = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var hid = function (s) { return ' id="' + P + s + '"'; };
  var moral = function (id, y, text) { return B(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var p1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var f2 = function (v) { return v.toFixed(2); };

  /* deterministic pseudo-random numbers (Park–Miller) for waveforms */
  var rng = function (seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  /* an SVG waveform: f(t) in −1..1 for t in 0..1 */
  var wave = function (w, h, n, f) {
    var d = '';
    for (var i = 0; i <= n; i++) {
      var y = h / 2 - Math.max(-1, Math.min(1, f(i / n))) * (h / 2 - 2);
      d += (i ? 'L' : 'M') + (i / n * w).toFixed(1) + ',' + y.toFixed(1);
    }
    return '<svg class="vai-b-wv" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><path d="' + d + '"/></svg>';
  };

  var S = [];

  /* ======================= 1. Diarization: who spoke when ======================= */
  var DZ_SEC = 1.5;
  /* toy 2-D voice embeddings per 1.5 s segment; gold = who really spoke (A or B) */
  var DZ = [
    { v: [0.95, 0.22], g: 0, t: 'Thanks for joining.' },
    { v: [0.84, 0.42], g: 0, t: 'Shall we start with the budget?' },
    { v: [0.20, 0.97], g: 1, t: 'Yes, I have the new numbers.' },
    { v: [0.38, 0.88], g: 1, t: 'Costs went up 4%.' },
    { v: [0.90, 0.33], g: 0, t: 'Is that the cloud bill?' },
    { v: [0.76, 0.58], g: 1, t: '(laughs) Mostly, yes.' },
    { v: [0.27, 0.80], g: 1, t: 'We can cut it next month.' },
    { v: [0.80, 0.27], g: 0, t: 'Great, let’s plan that.' }
  ];
  var DZ_N = DZ.length, DZ_TH = 0.85, DZ_TOTAL = DZ_N * DZ_SEC;
  var dzCos = function (a, b) { return (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1])); };
  var dzMean = function (g) { return [sum(g.map(function (v) { return v[0]; })) / g.length, sum(g.map(function (v) { return v[1]; })) / g.length]; };
  var DZ_SIMS = [], DZ_LAB = [];
  (function () {
    var groups = [];
    DZ.forEach(function (s) {
      var sims = groups.map(function (g) { return dzCos(s.v, dzMean(g)); });
      var best = sims.length ? sims.indexOf(Math.max.apply(null, sims)) : -1;
      var k;
      if (best >= 0 && sims[best] >= DZ_TH) { k = best; groups[k].push(s.v); } else { k = groups.length; groups.push([s.v]); }
      DZ_SIMS.push(sims); DZ_LAB.push(k);
    });
  })();
  /* merge runs of the same label into turns */
  var DZ_TURNS = [];
  DZ_LAB.forEach(function (k, i) {
    var last = DZ_TURNS[DZ_TURNS.length - 1];
    if (last && last.k === k) { last.b = i + 1; last.txt.push(DZ[i].t); } else DZ_TURNS.push({ k: k, a: i, b: i + 1, txt: [DZ[i].t] });
  });
  var DZ_WRONG = range(DZ_N).filter(function (i) { return DZ_LAB[i] !== DZ[i].g; });
  var DZ_DER = DZ_WRONG.length * DZ_SEC / DZ_TOTAL;
  if (DZ_LAB.join() !== '0,0,1,1,0,0,1,0' || f2(DZ_SIMS[1][0]) !== '0.97' || f2(DZ_SIMS[2][0]) !== '0.52' ||
    f2(DZ_SIMS[5][0]) !== '0.95' || f2(DZ_SIMS[5][1]) !== '0.82' || DZ_TURNS.length !== 5 || DZ_WRONG.join() !== '5' ||
    p1(DZ_DER) !== '12.5%') throw new Error('diarization: data');

  var DZ_SPK = ['S1', 'S2'], DZ_TONE = ['blue', 'amber'], DZ_GOLD = ['A', 'B'];
  var dzX = function (i) { return 30 + i * 92.5; };
  var DZ_O = [60, 374];  /* plot zoomed to x 0.15–1.0, y 0.2–1.0 */
  var dzPt = function (v) { return [Math.round(80 + (v[0] - 0.15) * 258), Math.round(362 - (v[1] - 0.2) * 220)]; };
  var dzSegs = range(DZ_N).map(function (i) { return P + 'dz-s' + i; });
  var dzPts = range(DZ_N).map(function (i) { return P + 'dz-p' + i; });
  var dzTruth = range(DZ_N).map(function (i) { return P + 'dz-g' + i; });
  /* give segment i its speaker label (colour on the timeline and the plot) */
  var dzLabel = function (a, i) {
    var k = DZ_LAB[i];
    tone(a, [P + 'dz-s' + i, P + 'dz-p' + i], DZ_TONE[k]);
    a.text(P + 'dz-s' + i + 'l', DZ_SPK[k]);
  };
  var dzCard = function (a, i, decision) {
    a.text(P + 'dz-ct', 'segment s' + i + ' · ' + (i * DZ_SEC).toFixed(1) + '–' + ((i + 1) * DZ_SEC).toFixed(1) + ' s');
    [0, 1].forEach(function (k) { a.text(P + 'dz-c' + k, DZ_SIMS[i][k] === undefined ? '—' : f2(DZ_SIMS[i][k])); });
    a.set(P + 'dz-cd', decision);
    a.rm(dzSegs.concat(dzPts), 'glow');
    a.add([P + 'dz-s' + i, P + 'dz-p' + i], 'glow');
  };
  var dzR = rng(7);
  var DZ_WAVE = wave(740, 48, 420, function (t) {
    var x = t * DZ_N, i = Math.min(DZ_N - 1, Math.floor(x)), u = x - i;
    var env = u < 0.06 || u > 0.94 ? 0 : Math.pow(Math.sin(Math.PI * u), 0.5) * (0.55 + 0.45 * Math.abs(Math.sin(u * 9 + i)));
    var fr = DZ[i].g ? 31 : 47;
    return env * Math.sin(t * fr * 2 * Math.PI * 4) * (0.55 + 0.45 * dzR()) * (DZ[i].g ? 0.85 : 1);
  });

  S.push({
    level: 'adv', id: 'diarization', title: 'Who Spoke When', pillar: 'Diarization', file: 'diarize.py',
    tag: '<b>Diarization</b> labels each stretch of audio with a speaker: cut it into pieces, describe each voice as a vector, and <b>cluster</b> the vectors.',
    code: [
      'import numpy as np',
      '',
      'def cos(a, b):',
      '    n = np.linalg.norm',
      '    return a @ b / (n(a) * n(b))',
      '',
      'segs = split(audio, sec=1.5)  # 8 pieces',
      'embs = [voice_emb(s) for s in segs]',
      '',
      'TH = 0.85            # same-voice cutoff',
      'groups, labels = [], []',
      'for e in embs:',
      '    sims = [cos(e, np.mean(g, 0))',
      '            for g in groups]',
      '    if sims and max(sims) >= TH:',
      '        k = int(np.argmax(sims))',
      '        groups[k].append(e)',
      '    else:                 # a new voice',
      '        k = len(groups)',
      '        groups.append([e])',
      '    labels.append(k)',
      '',
      'turns = merge_runs(labels)  # 5 turns',
      'script = align(stt(audio), turns)',
      'der = wrong_sec / total_sec  # 1.5 / 12'
    ].join('\n'),
    html: svg(
      LL.wire(P + 'dz-ax', 'M' + (DZ_O[0] - 14) + ',' + DZ_O[1] + ' L318,' + DZ_O[1], { cls: 'vai-b-axis', marker: 'none' }) +
      LL.wire(P + 'dz-ay', 'M' + DZ_O[0] + ',' + (DZ_O[1] + 10) + ' L' + DZ_O[0] + ',172', { cls: 'vai-b-axis', marker: 'none' })
    ) +
      B('dz-lb', 30, 6, 'call audio · <b>' + DZ_TOTAL + ' s</b> · two voices, no names', { cls: 'label hidden' }) +
      B('dz-w', 30, 28, DZ_WAVE, { w: 740, h: 48, cls: 'vai-b-wbox gray hidden' }) +
      range(DZ_N).map(function (i) {
        return B('dz-s' + i, dzX(i), 84, '<b>s' + i + '</b><i' + hid('dz-s' + i + 'l') + '>' + (i * DZ_SEC).toFixed(1) + ' s</i>',
          { w: 88, h: 28, cls: 'vai-b-seg gray hidden' });
      }).join('') +
      range(DZ_N).map(function (i) {
        return B('dz-g' + i, dzX(i), 117, 'truth ' + DZ_GOLD[DZ[i].g], { w: 88, h: 22, cls: 'vai-b-truth ' + (DZ[i].g ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      B('dz-plot', 30, 150, '<span class="region-l">voice embeddings (toy 2-D)</span>', { w: 300, h: 236, cls: 'region hidden' }) +
      range(DZ_N).map(function (i) {
        var p = dzPt(DZ[i].v);
        return B('dz-p' + i, p[0] - 10, p[1] - 10, String(i), { w: 20, h: 20, cls: 'vai-b-pt gray hidden' });
      }).join('') +
      B('dz-card', 350, 150, '<div class="hd"' + hid('dz-ct') + '>segment</div>' +
        '<div class="field"><i>cos to S1 (mean of its voices)</i><b' + hid('dz-c0') + '>—</b></div>' +
        '<div class="field"><i>cos to S2</i><b' + hid('dz-c1') + '>—</b></div>' +
        '<div class="field"><i>decision</i><b' + hid('dz-cd') + '>—</b></div>', { w: 420, cls: 'card gray hidden' }) +
      B('dz-rule', 350, 296, 'Rule: join the closest speaker if cos ≥ <b>' + DZ_TH + '</b>; otherwise start a new speaker. Nobody tells it how many people there are.',
        { w: 420, cls: 'vai-b-note gray hidden' }) +
      B('dz-tx', 350, 150, '<div class="hd">transcript with speakers</div>' + DZ_TURNS.map(function (u, j) {
        return '<div class="vai-b-tl"' + hid('dz-t' + j) + '><b class="' + DZ_TONE[u.k] + '">' + DZ_SPK[u.k] + '</b><i>' + (u.a * DZ_SEC).toFixed(1) + '–' +
          (u.b * DZ_SEC).toFixed(1) + '</i><span>' + u.txt.join(' ') + '</span></div>';
      }).join(''), { w: 420, cls: 'card green hidden' }) +
      B('dz-der', 350, 320, '<div class="vai-b-eq">DER = wrong time / total = ' + (DZ_WRONG.length * DZ_SEC) + ' s / ' + DZ_TOTAL + ' s = <b>' + p1(DZ_DER) + '</b></div>' +
        '<div class="vai-b-small">s5 is a laugh over cross-talk: it sounded like S1, but it was B.</div>', { w: 420, cls: 'vai-b-note red hidden' }) +
      moral('dz-moral', 398, 'Cluster voices, not words: then attach the words to the turns'),
    steps: [
      { line: 23, say: 'A ' + DZ_TOTAL + '-second call with two people. Speech-to-text gives the words, but not <b>who</b> said them.', run: function (a) {
        a.show(N('dz-lb dz-w'));
      }, wait: 2600 },
      { line: 6, say: 'Cut the audio into short pieces: <b>' + DZ_N + ' segments</b> of ' + DZ_SEC + ' s. Real systems first drop silence with voice activity detection.', run: function (a) {
        dzSegs.forEach(function (id, i) { a.later(i * 90, function () { a.show(id); }); });
      }, wait: 2600 },
      { line: 7, say: 'A <b>voice embedding</b> model turns each piece into a vector that describes <b>how the voice sounds</b>, not what was said.', run: function (a) {
        a.show(N('dz-plot')); a.draw(N('dz-ax dz-ay'));
        a.later(300, function () { a.show(dzPts); });
      }, wait: 2800 },
      { line: [9, 10, 11, 17, 18, 19, 20], say: 's0: there are no speakers yet, so it starts <b>S1</b>.', run: function (a) {
        a.show(N('dz-card dz-rule'));
        dzLabel(a, 0); dzCard(a, 0, 'new speaker → S1');
      }, wait: 2800 },
      { line: [12, 13, 14, 15, 16], say: 's1: cosine to S1 is <b>' + f2(DZ_SIMS[1][0]) + '</b> ≥ ' + DZ_TH + ', so it joins S1.', run: function (a) {
        dzLabel(a, 1); dzCard(a, 1, f2(DZ_SIMS[1][0]) + ' ≥ ' + DZ_TH + ' → S1');
      }, wait: 2600 },
      { line: [12, 13, 14, 17, 18, 19], say: 's2: cosine to S1 is only <b>' + f2(DZ_SIMS[2][0]) + '</b> — a different voice. It starts <b>S2</b>.', run: function (a) {
        dzLabel(a, 2); dzCard(a, 2, f2(DZ_SIMS[2][0]) + ' < ' + DZ_TH + ' → new S2');
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15, 16, 20], say: 'The rest follow the same rule. s5 is close to both (' + f2(DZ_SIMS[5][0]) + ' vs ' + f2(DZ_SIMS[5][1]) + '), so it goes to <b>S1</b>.', run: function (a) {
        range(DZ_N).forEach(function (i) { a.later(i * 120, function () { dzLabel(a, i); }); });
        dzCard(a, 5, 'closest: ' + f2(DZ_SIMS[5][0]) + ' → S1');
      }, wait: 3200 },
      { line: [22, 23], say: 'Merge neighbours with the same label into <b>' + DZ_TURNS.length + ' turns</b>, then attach the timed words from speech-to-text.', run: function (a) {
        range(DZ_N).forEach(function (i) { dzLabel(a, i); });
        a.rm(dzSegs.concat(dzPts), 'glow');
        a.hide(N('dz-card dz-rule'));
        a.show(N('dz-tx'));
      }, wait: 3000 },
      { line: 24, say: 'Compare with the truth: only s5 is wrong. <b>DER</b> (diarization error rate) = ' + (DZ_WRONG.length * DZ_SEC) + ' / ' + DZ_TOTAL + ' s = <b>' + p1(DZ_DER) + '</b>.', run: function (a) {
        a.show(dzTruth);
        a.add([P + 'dz-s5', P + 'dz-p5', P + 'dz-g5', P + 'dz-t2'], 'vai-b-bad');
        a.show(N('dz-der'));
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: 'Short, overlapping speech is where diarization fails most.', run: function (a) {
        a.show(N('dz-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Noise, accents & robustness ======================= */
  var NA_PS = 0.04, NA_PN = 0.004;              /* speech power, café noise power */
  var naSnr = function (ps, pn) { return 10 * Math.log10(ps / pn); };
  var NA_DB = naSnr(NA_PS, NA_PN);
  var NA_K0 = Math.sqrt(NA_PS / (NA_PN * Math.pow(10, 0 / 10)));   /* scale for 0 dB */
  var NA_NOISE = ['clean', 'café', 'street'];
  var NA_ACC = ['accent A', 'accent B', 'accent C'];
  var NA_WORDS = [800, 300, 100];               /* words per accent in each noise condition */
  /* errors[version][accent][noise] */
  var NA_ERR = [
    [[32, 21, 12], [40, 27, 16], [56, 45, 31]],
    [[32, 18, 9], [40, 21, 11], [48, 27, 14]]
  ];
  var naCell = function (v, i, j) { return NA_ERR[v][i][j] / NA_WORDS[j]; };
  var naAll = function (v) {
    var e = 0, w = 0;
    range(3).forEach(function (i) { range(3).forEach(function (j) { e += NA_ERR[v][i][j]; w += NA_WORDS[j]; }); });
    return e / w;
  };
  var naByNoise = function (v, j) { return sum(range(3).map(function (i) { return NA_ERR[v][i][j]; })) / (3 * NA_WORDS[j]); };
  var naByAcc = function (v, i) { return sum(NA_ERR[v][i]) / sum(NA_WORDS); };
  var naWorst = function (v) {
    var best = [0, 0];
    range(3).forEach(function (i) { range(3).forEach(function (j) { if (naCell(v, i, j) > naCell(v, best[0], best[1])) best = [i, j]; }); });
    return best;
  };
  var NA_W0 = naWorst(0), NA_W1 = naWorst(1);
  if (NA_DB.toFixed(0) !== '10' || f2(NA_K0) !== '3.16' || p1(naAll(0)) !== '7.8%' || p1(naAll(1)) !== '6.1%' ||
    p1(naByNoise(0, 0)) !== '5.3%' || p1(naByNoise(0, 1)) !== '10.3%' || p1(naByNoise(0, 2)) !== '19.7%' ||
    p1(naByAcc(0, 0)) !== '5.4%' || p1(naByAcc(0, 1)) !== '6.9%' || p1(naByAcc(0, 2)) !== '11.0%' ||
    NA_W0.join() !== '2,2' || NA_W1.join() !== '2,2' || p1(naCell(0, 2, 2)) !== '31.0%' || p1(naCell(1, 2, 2)) !== '14.0%') throw new Error('noise-accents: data');

  var naR = rng(11);
  var naSpeech = function (t) {
    var u = (t * 5) % 1;
    var env = u < 0.08 || u > 0.92 ? 0.04 : Math.pow(Math.sin(Math.PI * u), 0.6);
    return env * Math.sin(t * 2 * Math.PI * 70) * 0.8;
  };
  var naNoise = function () { return (naR() * 2 - 1); };
  var NA_WV = [
    wave(270, 38, 300, function (t) { return naSpeech(t); }),
    wave(270, 38, 300, function (t) { return naSpeech(t) + 0.25 * naNoise(); }),
    wave(270, 38, 300, function (t) { return naSpeech(t) * 0.8 + 0.8 * naNoise(); })
  ];
  var NA_TONE_C = function (v) { return v >= 0.2 ? 'red' : v >= 0.1 ? 'amber' : 'green'; };
  var naCells = []; range(3).forEach(function (i) { range(3).forEach(function (j) { naCells.push(P + 'na-c' + i + j); }); });
  var naGrid = function (a, v) {
    range(3).forEach(function (i) {
      range(3).forEach(function (j) {
        var id = P + 'na-c' + i + j, x = naCell(v, i, j);
        a.text(id, '<b>' + p1(x) + '</b><i>' + NA_ERR[v][i][j] + ' / ' + NA_WORDS[j] + '</i>');
        tone(a, id, NA_TONE_C(x));
      });
    });
    a.set(P + 'na-ov', p1(naAll(v)));
    a.text(P + 'na-ovl', 'overall WER · ' + (v ? 'v2' : 'v1'));
  };
  var naBars = function (a, v, kind) {
    range(3).forEach(function (k) {
      var x = kind === 'n' ? naByNoise(v, k) : naByAcc(v, k);
      a.css(P + 'na-' + kind + k + 'b', 'width', pct(x / 0.25));
      a.text(P + 'na-' + kind + k + 'v', p1(x));
    });
  };
  var naBarRow = function (kind, k, label) {
    return '<div class="vai-b-br"><span>' + label + '</span><span class="vai-b-bar"><i' + hid('na-' + kind + k + 'b') + '></i></span><b' + hid('na-' + kind + k + 'v') + '>–</b></div>';
  };

  S.push({
    level: 'adv', id: 'noise-accents', title: 'Noise, Accents & Robustness', pillar: 'Robustness', file: 'robust.py',
    tag: 'One average WER hides the users it fails. Measure <b>signal-to-noise</b>, slice the test set by <b>noise and accent</b>, and train on the worst slices.',
    code: [
      'import numpy as np',
      '',
      'def snr_db(sig, noise):',
      '    ps = np.mean(sig ** 2)     # power',
      '    pn = np.mean(noise ** 2)',
      '    return 10 * np.log10(ps / pn)',
      '',
      'def add_noise(sig, noise, db):',
      '    ps = np.mean(sig ** 2)',
      '    pn = np.mean(noise ** 2)',
      '    k = np.sqrt(ps / (pn * 10 ** (db / 10)))',
      '    return sig + k * noise',
      '',
      'def wer_by(results, key):',
      '    tot = {}',
      '    for r in results:   # one per utterance',
      '        e, w = tot.get(r[key], (0, 0))',
      '        tot[r[key]] = (e + r["errs"],',
      '                       w + r["words"])',
      '    return {k: e / w',
      '            for k, (e, w) in tot.items()}',
      'by_noise = wer_by(results, "noise")',
      'by_accent = wer_by(results, "accent")',
      'aug = [add_noise(x, cafe, db)',
      '       for db in (20, 10, 5, 0)]'
    ].join('\n'),
    html: svg() +
      NA_NOISE.map(function (n, j) {
        return B('na-w' + j, 30, 22 + j * 52, '<span class="vai-b-wl">' + n + '</span>' + NA_WV[j], { w: 360, h: 44, cls: 'vai-b-wrow ' + ['green', 'amber', 'red'][j] + ' hidden' });
      }).join('') +
      B('na-snr', 410, 22, '<div class="hd">signal-to-noise ratio (café)</div>' +
        '<div class="field"><i>speech power ps</i><b>' + NA_PS.toFixed(3) + '</b></div>' +
        '<div class="field"><i>noise power pn</i><b>' + NA_PN.toFixed(3) + '</b></div>' +
        '<div class="vai-b-eq">10·log10(ps / pn) = <b>' + NA_DB.toFixed(0) + ' dB</b></div>' +
        '<div class="vai-b-eq vai-b-hide"' + hid('na-k') + '>0 dB: k = √(' + NA_PS.toFixed(3) + ' / ' + NA_PN.toFixed(3) + ') = <b>' + f2(NA_K0) + '</b></div>',
        { w: 360, cls: 'card amber hidden' }) +
      B('na-fix', 410, 22, '<div class="hd">beyond training data</div>' +
        '<div class="vai-b-li">Boost the words you expect: product names, codes</div>' +
        '<div class="vai-b-li">Read back key values: “Did you say <b>fifteen</b>?”</div>' +
        '<div class="vai-b-li">Offer a switch: keypad, text, or a person</div>' +
        '<div class="vai-b-li">Re-check the worst slice before every release</div>', { w: 360, cls: 'card green hidden' }) +
      B('na-gh', 30, 186, '<span>test set</span>' + NA_NOISE.map(function (n, j) { return '<span>' + n + ' · ' + NA_WORDS[j] + ' w</span>'; }).join(''),
        { w: 440, h: 22, cls: 'vai-b-gh hidden' }) +
      NA_ACC.map(function (n, i) {
        return B('na-r' + i, 30, 214 + i * 54, n, { w: 88, h: 46, cls: 'vai-b-rh hidden' }) +
          range(3).map(function (j) { return B('na-c' + i + j, 124 + j * 116, 214 + i * 54, '–', { w: 108, h: 46, cls: 'vai-b-cell gray hidden' }); }).join('');
      }).join('') +
      B('na-ovc', 490, 184, '<div class="vai-b-ovl"><span' + hid('na-ovl') + '>overall WER · v1</span><b' + hid('na-ov') + '>–</b></div>',
        { w: 280, cls: 'card blue hidden' }) +
      B('na-sl', 490, 238, '<div class="vai-b-sh">by noise</div>' + NA_NOISE.map(function (n, k) { return naBarRow('n', k, n); }).join('') +
        '<div class="vai-b-sh vai-b-hide"' + hid('na-ah') + '>by accent</div><div class="vai-b-hide"' + hid('na-ab') + '>' +
        NA_ACC.map(function (n, k) { return naBarRow('a', k, n); }).join('') + '</div>', { w: 280, cls: 'vai-b-panel hidden' }) +
      moral('na-moral', 398, 'Report the worst slice, not just the average'),
    steps: [
      { line: [], say: 'The same voice request, recorded in three places: a quiet room, a café and a busy street.', run: function (a) {
        a.show(N('na-w0 na-w1 na-w2'));
      }, wait: 2600 },
      { line: [2, 3, 4, 5], say: '<b>Signal-to-noise ratio</b>: speech power over noise power, in decibels. ' + NA_PS.toFixed(3) + ' / ' + NA_PN.toFixed(3) + ' = 10× → <b>' + NA_DB.toFixed(0) + ' dB</b>.', run: function (a) {
        a.show(N('na-snr')); a.add(N('na-w1'), 'glow');
      }, wait: 3000 },
      { line: [7, 8, 9, 10, 11], say: 'To test (or train) at <b>0 dB</b> — noise as loud as speech — scale the noise by k = <b>' + f2(NA_K0) + '</b> and add it.', run: function (a) {
        a.rm(N('na-w1'), 'glow'); a.add(N('na-w2'), 'glow');
        a.rm(N('na-k'), 'vai-b-hide');
      }, wait: 3000 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20], say: 'Run the model on a test set of ' + (3 * sum(NA_WORDS)) + ' words. Overall WER: <b>' + p1(naAll(0)) + '</b>. Looks fine — but who is it fine for?', run: function (a) {
        a.rm(N('na-w2'), 'glow');
        a.show(N('na-ovc')); a.set(P + 'na-ov', p1(naAll(0)));
      }, wait: 3000 },
      { line: 21, say: 'Slice by noise: clean <b>' + p1(naByNoise(0, 0)) + '</b>, café <b>' + p1(naByNoise(0, 1)) + '</b>, street <b>' + p1(naByNoise(0, 2)) + '</b>. Most test words were clean, so the average looked good.', run: function (a) {
        a.show(N('na-sl'));
        a.later(200, function () { naBars(a, 0, 'n'); });
      }, wait: 3200 },
      { line: 22, say: 'Slice by accent: accent C has <b>' + p1(naByAcc(0, 2)) + '</b> WER, twice accent A. Too little of that speech was in the training data.', run: function (a) {
        a.rm(N('na-ah na-ab'), 'vai-b-hide');
        a.later(200, function () { naBars(a, 0, 'a'); });
      }, wait: 3200 },
      { line: [13, 21, 22], say: 'Cross both: the worst cell is <b>' + NA_ACC[NA_W0[0]] + ' in the street — ' + p1(naCell(0, NA_W0[0], NA_W0[1])) + '</b>, four times the average.', run: function (a) {
        a.show(N('na-gh')); a.show(N('na-r0 na-r1 na-r2')); a.show(naCells);
        naGrid(a, 0);
        a.add(P + 'na-c' + NA_W0[0] + NA_W0[1], 'glow');
      }, wait: 3400 },
      { line: [23, 24], say: 'Fix: train on copies with café and street noise at 20 → 0 dB, and add more accent C speech. v2: worst cell <b>' + p1(naCell(1, 2, 2)) + '</b>, overall <b>' + p1(naAll(1)) + '</b>.', run: function (a) {
        a.rm(P + 'na-c' + NA_W0[0] + NA_W0[1], 'glow');
        a.later(200, function () { naGrid(a, 1); naBars(a, 1, 'n'); naBars(a, 1, 'a'); });
      }, wait: 3400 },
      { line: [], say: 'The product can help too: expect key words, read back numbers, and always offer another way in.', run: function (a) {
        a.hide(N('na-snr')); a.show(N('na-fix'));
      }, wait: 3200 },
      { line: [21, 22], say: 'An average can look good while one group of users gets a bad product.', run: function (a) {
        a.show(N('na-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Voice cloning: risks & consent (defensive) ======================= */
  var CL_TODAY = '2027-01-10';
  var CL_CONSENT = {                             /* voice key → scope and end date (ISO strings compare in order) */
    'v-mia': { scope: ['ads'], until: '2027-06-30' },
    'v-sol': { scope: ['ads', 'games'], until: '2026-12-31' }
  };
  var CL_REQ = [
    { voice: 'v-mia', use: 'ads' },
    { voice: 'v-mia', use: 'phone-bot' },
    { voice: 'v-ren', use: 'ads' },
    { voice: 'v-sol', use: 'games' }
  ];
  var CL_RES_T = { ok: 'ok · allowed', none: 'no consent', scope: 'out of scope', exp: 'expired' };
  var clCheck = function (r) {
    var c = CL_CONSENT[r.voice];
    if (!c) return 'none';
    if (c.scope.indexOf(r.use) === -1) return 'scope';
    if (CL_TODAY > c.until) return 'exp';
    return 'ok';
  };
  var CL_RES = CL_REQ.map(clCheck);
  var CL_RISK = { urgent: 2, new_payee: 3, secret: 2, new_channel: 2 };
  var CL_SIG = [
    { k: 'urgent', t: '“It has to go out today”' },
    { k: 'new_payee', t: 'a supplier account never paid before' },
    { k: 'secret', t: '“Keep this between us”' },
    { k: 'new_channel', t: 'from an unknown number' }
  ];
  var CL_SCORE = sum(CL_SIG.map(function (s) { return CL_RISK[s.k]; }));
  var CL_TH = 4;
  if (CL_RES.join() !== 'ok,scope,none,exp' || CL_SCORE !== 9 || CL_SCORE < CL_TH) throw new Error('voice-cloning-risk: data');

  var clRows = range(CL_REQ.length).map(function (i) { return P + 'cl-r' + i; });
  var clResult = function (a, i) {
    var r = CL_RES[i];
    a.set(P + 'cl-r' + i + 'v', CL_RES_T[r]);
    tone(a, P + 'cl-r' + i, r === 'ok' ? 'green' : 'red');
  };
  var clSig = function (a, n) {
    range(CL_SIG.length).forEach(function (k) {
      if (k < n) { a.add(P + 'cl-g' + k, 'vai-b-on'); tone(a, P + 'cl-g' + k, 'red'); }
    });
    var s = sum(CL_SIG.slice(0, n).map(function (x) { return CL_RISK[x.k]; }));
    a.set(P + 'cl-sc', String(s));
  };

  S.push({
    level: 'adv', id: 'voice-cloning-risk', title: 'Voice Cloning: Risks & Consent', pillar: 'Safety', file: 'voice_policy.py',
    tag: 'A synthetic voice can sound like a real person. Build voices only with <b>recorded consent</b>, <b>label and watermark</b> the output, and never treat a familiar voice as <b>proof of identity</b>.',
    code: [
      'from datetime import date',
      '',
      'CONSENT = {  # signed, scoped, can expire',
      '  "v-mia": {"scope": {"ads"},',
      '            "until": date(2027, 6, 30)},',
      '  "v-sol": {"scope": {"ads", "games"},',
      '            "until": date(2026, 12, 31)},',
      '}  # revoked? delete the record',
      'def may_synth(voice, use, today):',
      '    c = CONSENT.get(voice)',
      '    if c is None:',
      '        return "no consent"',
      '    if use not in c["scope"]:',
      '        return "out of scope"',
      '    if today > c["until"]:',
      '        return "expired"',
      '    return "ok"     # + watermark + label',
      '',
      'RISK = {"urgent": 2, "new_payee": 3,',
      '        "secret": 2, "new_channel": 2}',
      'def check_call(signals):',
      '    score = sum(RISK[s] for s in signals)',
      '    if score >= 4:   # a voice match adds 0',
      '        return "call back"',
      '    return "ok"'
    ].join('\n'),
    html: svg() +
      B('cl-th', 30, 120, '<div class="hd">why synthetic voices need rules</div>' +
        '<div class="vai-b-li"><b>Impersonation:</b> a fake “boss” or “relative” asks for money or passwords</div>' +
        '<div class="vai-b-li"><b>Voice-only login:</b> “my voice is my password” can be fooled</div>' +
        '<div class="vai-b-li"><b>The voice owner:</b> words they never said, used where they never agreed</div>' +
        '<div class="vai-b-li">This lesson covers <b>defences</b> only: consent, labels, verification</div>', { w: 740, cls: 'card red hidden' }) +
      B('cl-lb', 30, 8, 'requests to a voice service · today <b>' + CL_TODAY + '</b>', { cls: 'label hidden' }) +
      CL_REQ.map(function (r, i) {
        return B('cl-r' + i, 30, 32 + i * 38, '<b>r' + i + '</b><span>voice <code>' + r.voice + '</code> · use: ' + r.use + '</span><em' + hid('cl-r' + i + 'v') + '>?</em>',
          { w: 440, h: 32, cls: 'vai-b-req gray hidden' });
      }).join('') +
      B('cl-reg', 490, 8, '<div class="hd">consent records</div>' +
        Object.keys(CL_CONSENT).map(function (k) {
          var c = CL_CONSENT[k];
          return '<div class="vai-b-rec"><code>' + k + '</code><span>' + c.scope.join(', ') + '</span><b>until ' + c.until + '</b></div>';
        }).join('') +
        '<div class="vai-b-small">Signed by the speaker: what, where, how long. They can withdraw it.</div>', { w: 280, cls: 'card blue hidden' }) +
      B('cl-out', 30, 186, '<b>r0</b><span>output → audio + inaudible <b>watermark</b> + label “<b>AI-generated voice</b>”</span>', { w: 440, h: 30, cls: 'vai-b-req green hidden' }) +
      B('cl-call', 30, 224, '<div class="hd">incoming call to the finance team</div>' +
        '<div class="vai-b-quote">“Hi, it’s Dana. We need an urgent payment to a new supplier today. Keep it between us.”</div>' +
        '<div class="vai-b-small">It sounds exactly like Dana. That proves nothing.</div>', { w: 330, cls: 'card amber hidden' }) +
      B('cl-sig', 380, 224, '<div class="hd">risk signals (the voice match is not one)</div>' +
        CL_SIG.map(function (s, k) {
          return '<div class="vai-b-sig gray"' + hid('cl-g' + k) + '><span>' + s.t + '</span><b>+' + CL_RISK[s.k] + '</b></div>';
        }).join('') +
        '<div class="vai-b-score">score <b' + hid('cl-sc') + '>0</b> · threshold ' + CL_TH + ' <em class="vai-b-hide"' + hid('cl-dec') + '>→ call back</em></div>',
        { w: 390, cls: 'card gray hidden' }) +
      B('cl-def', 30, 8, '<div class="hd">layered defences</div>' +
        '<div class="vai-b-cols">' +
        '<div class="vai-b-li"><b>No voice-only approval</b> for money, passwords or account changes</div>' +
        '<div class="vai-b-li"><b>Call back</b> on a number you already have, or use a second channel</div>' +
        '<div class="vai-b-li"><b>Code word</b> or step-up check for high-risk requests</div>' +
        '<div class="vai-b-li"><b>Detectors</b> are one signal, not a gate: they miss new methods</div>' +
        '<div class="vai-b-li"><b>Train people</b>: pausing to verify is always allowed</div>' +
        '<div class="vai-b-li"><b>Providers:</b> consent checks, watermarks, abuse reports</div>' +
        '</div>', { w: 740, cls: 'card green hidden' }) +
      moral('cl-moral', 398, 'A familiar voice is not proof: verify the request, not the sound'),
    steps: [
      { line: [], say: 'Modern speech synthesis can copy how a person sounds from a short recording. That helps (lost voices, dubbing) and harms.', run: function (a) {
        a.show(N('cl-th'));
      }, wait: 3400 },
      { line: [2, 3, 4, 5, 6, 7], say: 'A responsible voice service keeps <b>consent records</b>: who agreed, for which uses, until when — and deletes them when consent is withdrawn.', run: function (a) {
        a.hide(N('cl-th'));
        a.show(N('cl-lb cl-reg')); a.show(clRows);
      }, wait: 3200 },
      { line: [8, 9, 12, 14, 16], say: 'r0: <code>v-mia</code> for ads, before 2027-06-30. Consent covers it: <b>allowed</b>.', run: function (a) {
        clResult(a, 0);
      }, wait: 2600 },
      { line: [12, 13], say: 'r1: the same voice for a phone bot. The speaker agreed to ads only: <b>out of scope</b>.', run: function (a) {
        clResult(a, 1);
      }, wait: 2600 },
      { line: [9, 10, 11, 14, 15], say: 'r2: no record at all → <b>no consent</b>. r3: the record ended on 2026-12-31 → <b>expired</b>.', run: function (a) {
        clResult(a, 2);
        a.later(400, function () { clResult(a, 3); });
      }, wait: 3000 },
      { line: 16, say: 'Allowed output is <b>disclosed</b> to listeners and carries a <b>watermark</b>, so it can be traced and recognised later.', run: function (a) {
        a.show(N('cl-out'));
      }, wait: 3000 },
      { line: [18, 19, 20, 21], say: 'Now the other side: a call that sounds exactly like a colleague. Score the <b>request</b>: ' +
        CL_SIG.map(function (s) { return '+' + CL_RISK[s.k]; }).join(' ') + ' = <b>' + CL_SCORE + '</b>.', run: function (a) {
        a.show(N('cl-call cl-sig'));
        range(CL_SIG.length).forEach(function (k) { a.later(250 * k, function () { clSig(a, k + 1); }); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: CL_SCORE + ' ≥ ' + CL_TH + ': hang up and <b>call back</b> on the number already on file. The familiar voice added nothing to the score.', run: function (a) {
        clSig(a, CL_SIG.length);
        tone(a, P + 'cl-sig', 'red');
        a.rm(P + 'cl-dec', 'vai-b-hide');
      }, wait: 3200 },
      { line: [], say: 'No single control is enough, so layer them: process, people and technology.', run: function (a) {
        a.hide(N('cl-lb cl-reg cl-out')); a.hide(clRows);
        a.show(N('cl-def'));
      }, wait: 3600 },
      { line: [16, 22], say: 'Consent and labels on the way out; verification on the way in.', run: function (a) {
        a.show(N('cl-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'diarization': {
      facts: [
        ['Diarization', 'Answers “who spoke when” — speaker labels with start and end times, not names'],
        ['Typical pipeline', 'Voice activity detection → short segments → speaker embeddings → clustering → re-segmentation'],
        ['Speaker embeddings', 'Vectors (often 192–512 numbers) trained so that the same voice gives nearby vectors, whatever the words'],
        ['DER', 'Diarization error rate = (missed speech + false alarm + speaker confusion) ÷ total speech time']
      ],
      pitfalls: [
        'Overlapping speech: two people at once is the biggest source of errors, and simple clustering gives each moment one label only.',
        'A fixed threshold tuned on one microphone splits one person into two speakers on another (or merges two similar voices).',
        'Very short turns (“yes”, a laugh) carry too little audio for a reliable embedding.',
        'Speaker labels are not identities: naming “S1” needs enrolment and consent, and is a privacy decision.'
      ],
      uses: [
        'Meeting notes and call-centre transcripts with “Agent” and “Customer” turns.',
        'Measuring talk time per person, or finding who agreed to an action item.',
        'Podcast and interview editing; captioning with speaker changes.'
      ],
      interview: [
        { q: 'How is diarization different from speaker recognition?', a: 'Diarization groups segments by voice without knowing who the people are. Speaker recognition compares a voice with enrolled, known speakers to name or verify them.' },
        { q: 'Why does the threshold matter so much?', a: 'Too low and different people merge into one speaker; too high and one person is split into several. It is usually tuned on labelled audio from the target setting, or replaced by clustering with a known or estimated speaker count.' },
        { q: 'How would you handle overlapping speech?', a: 'Use a model that detects overlap and allows two labels at once (end-to-end neural diarization), or separate the sources first; at minimum, mark overlapped regions as low confidence.' }
      ]
    },

    'noise-accents': {
      facts: [
        ['SNR', '<code>10 · log10(P_speech / P_noise)</code> dB. 20 dB is a quiet office; 0 dB means noise as loud as speech'],
        ['Noise augmentation', 'Mix recorded noise into clean training audio at random SNRs; also add room echo and phone-line filtering'],
        ['Slice metrics', 'Report WER per noise level, accent, device and age group, with the number of words in each slice'],
        ['Pooled WER', 'Within a slice, divide total errors by total words — not the mean of per-utterance rates']
      ],
      pitfalls: [
        'A test set recorded in a quiet room by the team that built the product — it measures the best case only.',
        'Tiny slices: 50 words can swing WER by several points, so report counts and confidence intervals.',
        'Treating accent gaps as “user error”: they are data gaps the product team owns.',
        'Collecting accent labels without care: ask, let people self-describe, and store them only for evaluation.'
      ],
      uses: [
        'Release gates: no slice may get worse by more than an agreed margin.',
        'Choosing between vendors on your own users’ audio rather than published benchmarks.',
        'Deciding where to spend data-collection budget: the worst slice with the most users.'
      ],
      interview: [
        { q: 'Overall WER improved but complaints went up. What happened?', a: 'Probably a slice got worse while the average improved — for example clean speech got better but noisy or accented speech regressed. Slice the evaluation the way your users differ and compare per slice.' },
        { q: 'How do you add noise at a given SNR?', a: 'Measure the power of the speech and the noise, then scale the noise by sqrt(P_s / (P_n · 10^(dB/10))) before adding it, so the mix has exactly the target SNR.' },
        { q: 'Besides retraining, how can a voice product be more robust?', a: 'Bias recognition towards expected words, confirm critical values by reading them back, use a constrained grammar for things like digits, and always offer another input method or a person.' }
      ]
    },

    'voice-cloning-risk': {
      facts: [
        ['Consent', 'Informed, written, specific to uses, time-limited and revocable; check it on every synthesis request'],
        ['Disclosure', 'Tell listeners when a voice is synthetic; many platforms and some laws (as of 2026) expect this'],
        ['Watermarks', 'Inaudible marks or signed provenance metadata let a provider recognise its own output later'],
        ['Verification', 'For money, passwords or account changes: call back on a known number, use a second channel or a code word']
      ],
      pitfalls: [
        'Using voice biometrics as the only factor for high-risk actions.',
        'Relying on a deepfake detector as a gate: detectors miss new generation methods and produce false alarms.',
        'Consent buried in general terms of service, or never re-checked after it is withdrawn.',
        'Keeping the speaker’s recordings and voice model after the agreement ends.'
      ],
      uses: [
        'Restoring a voice for people who are losing their ability to speak, with their consent.',
        'Dubbing and audiobooks with the narrator’s agreement and clear labels.',
        'Finance and help-desk playbooks that require call-backs for unusual requests.'
      ],
      interview: [
        { q: 'How would you design consent for a custom-voice feature?', a: 'A signed record per speaker with allowed uses, an end date and a revocation path; check it on every request; verify the speaker is the person consenting (live reading of a random script); log uses; delete models when consent ends.' },
        { q: 'A caller sounds exactly like the CFO and asks for an urgent transfer. What should the process be?', a: 'Treat the voice as unverified. Score the request (urgent, new payee, secrecy, new channel), and for anything high risk call back on a number from the directory or confirm in a second channel before acting.' },
        { q: 'Why is detection alone not a sufficient defence?', a: 'Detectors are trained on known generation methods and degrade on new ones, on phone-quality audio and under noise. Use them as one signal alongside process controls that do not depend on spotting the fake.' }
      ]
    }
  });
})();
