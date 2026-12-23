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
    a.text(P + 'dz-ct', 'セグメント s' + i + ' · ' + (i * DZ_SEC).toFixed(1) + '–' + ((i + 1) * DZ_SEC).toFixed(1) + ' s');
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
    level: 'adv', id: 'diarization', title: '誰がいつ話したか', pillar: '話者ダイアライゼーション', file: 'diarize.py',
    tag: '<b>話者ダイアライゼーション</b>は、音声の各区間に話者のラベルを付けます。音声を断片に切り分け、それぞれの声をベクトルで表し、そのベクトルを<b>クラスタリング</b>します。',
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
      B('dz-lb', 30, 6, '通話音声 · <b>' + DZ_TOTAL + ' 秒</b> · 2 人の声、名前なし', { cls: 'label hidden' }) +
      B('dz-w', 30, 28, DZ_WAVE, { w: 740, h: 48, cls: 'vai-b-wbox gray hidden' }) +
      range(DZ_N).map(function (i) {
        return B('dz-s' + i, dzX(i), 84, '<b>s' + i + '</b><i' + hid('dz-s' + i + 'l') + '>' + (i * DZ_SEC).toFixed(1) + ' s</i>',
          { w: 88, h: 28, cls: 'vai-b-seg gray hidden' });
      }).join('') +
      range(DZ_N).map(function (i) {
        return B('dz-g' + i, dzX(i), 117, '正解 ' + DZ_GOLD[DZ[i].g], { w: 88, h: 22, cls: 'vai-b-truth ' + (DZ[i].g ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      B('dz-plot', 30, 150, '<span class="region-l">声の埋め込み（簡略化した 2 次元）</span>', { w: 300, h: 236, cls: 'region hidden' }) +
      range(DZ_N).map(function (i) {
        var p = dzPt(DZ[i].v);
        return B('dz-p' + i, p[0] - 10, p[1] - 10, String(i), { w: 20, h: 20, cls: 'vai-b-pt gray hidden' });
      }).join('') +
      B('dz-card', 350, 150, '<div class="hd"' + hid('dz-ct') + '>セグメント</div>' +
        '<div class="field"><i>S1 との cos（S1 の声の平均）</i><b' + hid('dz-c0') + '>—</b></div>' +
        '<div class="field"><i>S2 との cos</i><b' + hid('dz-c1') + '>—</b></div>' +
        '<div class="field"><i>判定</i><b' + hid('dz-cd') + '>—</b></div>', { w: 420, cls: 'card gray hidden' }) +
      B('dz-rule', 350, 296, 'ルール：cos ≥ <b>' + DZ_TH + '</b> なら最も近い話者に加え、そうでなければ新しい話者を始める。何人いるかは誰も教えてくれません。',
        { w: 420, cls: 'vai-b-note gray hidden' }) +
      B('dz-tx', 350, 150, '<div class="hd">話者付きの書き起こし</div>' + DZ_TURNS.map(function (u, j) {
        return '<div class="vai-b-tl"' + hid('dz-t' + j) + '><b class="' + DZ_TONE[u.k] + '">' + DZ_SPK[u.k] + '</b><i>' + (u.a * DZ_SEC).toFixed(1) + '–' +
          (u.b * DZ_SEC).toFixed(1) + '</i><span>' + u.txt.join(' ') + '</span></div>';
      }).join(''), { w: 420, cls: 'card green hidden' }) +
      B('dz-der', 350, 320, '<div class="vai-b-eq">DER = 誤った時間 / 合計 = ' + (DZ_WRONG.length * DZ_SEC) + ' s / ' + DZ_TOTAL + ' s = <b>' + p1(DZ_DER) + '</b></div>' +
        '<div class="vai-b-small">s5 は話が重なった中での笑い声。S1 のように聞こえたが、実際は B だった。</div>', { w: 420, cls: 'vai-b-note red hidden' }) +
      moral('dz-moral', 398, '言葉ではなく声をクラスタリングし、そのあとで言葉をターンに割り当てる'),
    steps: [
      { line: 23, say: 'A ' + DZ_TOTAL + '秒間の、2 人による通話です。音声認識は言葉を出しますが、<b>誰が</b>話したかは教えてくれません。', run: function (a) {
        a.show(N('dz-lb dz-w'));
      }, wait: 2600 },
      { line: 6, say: '音声を短い断片に切り分けます：<b>' + DZ_N + ' セグメント</b>、各 ' + DZ_SEC + ' 秒。実際のシステムでは、まず音声区間検出で無音を取り除きます。', run: function (a) {
        dzSegs.forEach(function (id, i) { a.later(i * 90, function () { a.show(id); }); });
      }, wait: 2600 },
      { line: 7, say: '<b>声の埋め込み</b>モデルは、各断片を、何を言ったかではなく<b>声がどう聞こえるか</b>を表すベクトルに変換します。', run: function (a) {
        a.show(N('dz-plot')); a.draw(N('dz-ax dz-ay'));
        a.later(300, function () { a.show(dzPts); });
      }, wait: 2800 },
      { line: [9, 10, 11, 17, 18, 19, 20], say: 's0：まだ話者がいないので、<b>S1</b> を新しく始めます。', run: function (a) {
        a.show(N('dz-card dz-rule'));
        dzLabel(a, 0); dzCard(a, 0, '新しい話者 → S1');
      }, wait: 2800 },
      { line: [12, 13, 14, 15, 16], say: 's1：S1 とのコサイン類似度は <b>' + f2(DZ_SIMS[1][0]) + '</b> ≥ ' + DZ_TH + '、よって S1 に加わります。', run: function (a) {
        dzLabel(a, 1); dzCard(a, 1, f2(DZ_SIMS[1][0]) + ' ≥ ' + DZ_TH + ' → S1');
      }, wait: 2600 },
      { line: [12, 13, 14, 17, 18, 19], say: 's2：S1 とのコサイン類似度はわずか <b>' + f2(DZ_SIMS[2][0]) + '</b> で、別の声です。<b>S2</b> を新しく始めます。', run: function (a) {
        dzLabel(a, 2); dzCard(a, 2, f2(DZ_SIMS[2][0]) + ' < ' + DZ_TH + ' → 新しい S2');
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15, 16, 20], say: '残りも同じルールに従います。s5 は両方に近いのですが（' + f2(DZ_SIMS[5][0]) + ' vs ' + f2(DZ_SIMS[5][1]) + '）、<b>S1</b> に割り当てられます。', run: function (a) {
        range(DZ_N).forEach(function (i) { a.later(i * 120, function () { dzLabel(a, i); }); });
        dzCard(a, 5, '最も近い： ' + f2(DZ_SIMS[5][0]) + ' → S1');
      }, wait: 3200 },
      { line: [22, 23], say: '同じラベルの隣り合うセグメントをまとめて <b>' + DZ_TURNS.length + ' ターン</b>にし、音声認識で得た時刻付きの単語を割り当てます。', run: function (a) {
        range(DZ_N).forEach(function (i) { dzLabel(a, i); });
        a.rm(dzSegs.concat(dzPts), 'glow');
        a.hide(N('dz-card dz-rule'));
        a.show(N('dz-tx'));
      }, wait: 3000 },
      { line: 24, say: '正解と比べると、誤りは s5 だけです。<b>DER</b>（ダイアライゼーション誤り率）= ' + (DZ_WRONG.length * DZ_SEC) + ' / ' + DZ_TOTAL + ' s = <b>' + p1(DZ_DER) + '</b>。', run: function (a) {
        a.show(dzTruth);
        a.add([P + 'dz-s5', P + 'dz-p5', P + 'dz-g5', P + 'dz-t2'], 'vai-b-bad');
        a.show(N('dz-der'));
      }, wait: 3400 },
      { line: [11, 12, 13, 14], say: '話者ダイアライゼーションが最も失敗しやすいのは、短い発話や重なった発話です。', run: function (a) {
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
  var NA_ACC = ['アクセント A', 'アクセント B', 'アクセント C'];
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
    a.text(P + 'na-ovl', '全体の WER · ' + (v ? 'v2' : 'v1'));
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
    level: 'adv', id: 'noise-accents', title: 'ノイズ、アクセントと頑健性', pillar: '頑健性', file: 'robust.py',
    tag: '平均の WER だけでは、うまくいっていないユーザーが見えません。<b>信号対雑音比</b>を測り、テストセットを<b>ノイズとアクセント</b>で分け、最も悪いスライスで学習させます。',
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
      B('na-snr', 410, 22, '<div class="hd">信号対雑音比（café）</div>' +
        '<div class="field"><i>音声のパワー ps</i><b>' + NA_PS.toFixed(3) + '</b></div>' +
        '<div class="field"><i>雑音のパワー pn</i><b>' + NA_PN.toFixed(3) + '</b></div>' +
        '<div class="vai-b-eq">10·log10(ps / pn) = <b>' + NA_DB.toFixed(0) + ' dB</b></div>' +
        '<div class="vai-b-eq vai-b-hide"' + hid('na-k') + '>0 dB: k = √(' + NA_PS.toFixed(3) + ' / ' + NA_PN.toFixed(3) + ') = <b>' + f2(NA_K0) + '</b></div>',
        { w: 360, cls: 'card amber hidden' }) +
      B('na-fix', 410, 22, '<div class="hd">学習データの外へ</div>' +
        '<div class="vai-b-li">想定される単語をブーストする：製品名、コード</div>' +
        '<div class="vai-b-li">重要な値を読み上げて確認する：“Did you say <b>fifteen</b>?”</div>' +
        '<div class="vai-b-li">切り替え手段を用意する：キーパッド、テキスト、または人</div>' +
        '<div class="vai-b-li">リリースのたびに最悪のスライスを再確認する</div>', { w: 360, cls: 'card green hidden' }) +
      B('na-gh', 30, 186, '<span>テストセット</span>' + NA_NOISE.map(function (n, j) { return '<span>' + n + ' · ' + NA_WORDS[j] + ' w</span>'; }).join(''),
        { w: 440, h: 22, cls: 'vai-b-gh hidden' }) +
      NA_ACC.map(function (n, i) {
        return B('na-r' + i, 30, 214 + i * 54, n, { w: 88, h: 46, cls: 'vai-b-rh hidden' }) +
          range(3).map(function (j) { return B('na-c' + i + j, 124 + j * 116, 214 + i * 54, '–', { w: 108, h: 46, cls: 'vai-b-cell gray hidden' }); }).join('');
      }).join('') +
      B('na-ovc', 490, 184, '<div class="vai-b-ovl"><span' + hid('na-ovl') + '>全体の WER · v1</span><b' + hid('na-ov') + '>–</b></div>',
        { w: 280, cls: 'card blue hidden' }) +
      B('na-sl', 490, 238, '<div class="vai-b-sh">ノイズ別</div>' + NA_NOISE.map(function (n, k) { return naBarRow('n', k, n); }).join('') +
        '<div class="vai-b-sh vai-b-hide"' + hid('na-ah') + '>アクセント別</div><div class="vai-b-hide"' + hid('na-ab') + '>' +
        NA_ACC.map(function (n, k) { return naBarRow('a', k, n); }).join('') + '</div>', { w: 280, cls: 'vai-b-panel hidden' }) +
      moral('na-moral', 398, '平均だけでなく、最悪のスライスを報告する'),
    steps: [
      { line: [], say: '同じ音声リクエストを 3 か所で録音します。静かな部屋、カフェ、にぎやかな通りです。', run: function (a) {
        a.show(N('na-w0 na-w1 na-w2'));
      }, wait: 2600 },
      { line: [2, 3, 4, 5], say: '<b>信号対雑音比</b>：音声の電力を雑音の電力で割った比を、デシベルで表したものです。 ' + NA_PS.toFixed(3) + ' / ' + NA_PN.toFixed(3) + ' = 10× → <b>' + NA_DB.toFixed(0) + ' dB</b> です。', run: function (a) {
        a.show(N('na-snr')); a.add(N('na-w1'), 'glow');
      }, wait: 3000 },
      { line: [7, 8, 9, 10, 11], say: '<b>0 dB</b>（雑音が音声と同じ大きさ）でテスト（または学習）するには、雑音を k = <b>' + f2(NA_K0) + '</b> 倍して加えます。', run: function (a) {
        a.rm(N('na-w1'), 'glow'); a.add(N('na-w2'), 'glow');
        a.rm(N('na-k'), 'vai-b-hide');
      }, wait: 3000 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20], say: 'テストセットの単語数は ' + (3 * sum(NA_WORDS)) + ' 語です。モデルを実行すると、全体の WER は <b>' + p1(naAll(0)) + '</b> です。問題なさそうですが、誰にとって問題ないのでしょうか？', run: function (a) {
        a.rm(N('na-w2'), 'glow');
        a.show(N('na-ovc')); a.set(P + 'na-ov', p1(naAll(0)));
      }, wait: 3000 },
      { line: 21, say: 'ノイズ別に分けると：clean <b>' + p1(naByNoise(0, 0)) + '</b>、café <b>' + p1(naByNoise(0, 1)) + '</b>、street <b>' + p1(naByNoise(0, 2)) + '</b>。テストの単語の大半が clean だったので、平均は良く見えていました。', run: function (a) {
        a.show(N('na-sl'));
        a.later(200, function () { naBars(a, 0, 'n'); });
      }, wait: 3200 },
      { line: 22, say: 'アクセント別に分けると：アクセント C の WER は <b>' + p1(naByAcc(0, 2)) + '</b> で、アクセント A の 2 倍です。その話し方の音声が学習データにほとんど含まれていなかったのです。', run: function (a) {
        a.rm(N('na-ah na-ab'), 'vai-b-hide');
        a.later(200, function () { naBars(a, 0, 'a'); });
      }, wait: 3200 },
      { line: [13, 21, 22], say: '両方を掛け合わせると、最悪のセルは <b>' + NA_ACC[NA_W0[0]] + ' × street — ' + p1(naCell(0, NA_W0[0], NA_W0[1])) + '</b> で、平均の 4 倍です。', run: function (a) {
        a.show(N('na-gh')); a.show(N('na-r0 na-r1 na-r2')); a.show(naCells);
        naGrid(a, 0);
        a.add(P + 'na-c' + NA_W0[0] + NA_W0[1], 'glow');
      }, wait: 3400 },
      { line: [23, 24], say: '対策：café と street の雑音を 20 → 0 dB で混ぜたコピーで学習し、アクセント C の音声を増やします。v2：最悪のセルは <b>' + p1(naCell(1, 2, 2)) + '</b>、全体は <b>' + p1(naAll(1)) + '</b>。', run: function (a) {
        a.rm(P + 'na-c' + NA_W0[0] + NA_W0[1], 'glow');
        a.later(200, function () { naGrid(a, 1); naBars(a, 1, 'n'); naBars(a, 1, 'a'); });
      }, wait: 3400 },
      { line: [], say: 'プロダクト側でも助けられます。重要な単語を想定し、数字は読み上げて確認し、常に別の手段を用意しておきます。', run: function (a) {
        a.hide(N('na-snr')); a.show(N('na-fix'));
      }, wait: 3200 },
      { line: [21, 22], say: '平均が良く見えていても、一部のユーザーには質の悪いプロダクトになっていることがある', run: function (a) {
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
  var CL_RES_T = { ok: 'ok · 許可', none: '同意なし', scope: '範囲外', exp: '期限切れ' };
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
    { k: 'urgent', t: '「今日中に送金が必要」' },
    { k: 'new_payee', t: '一度も支払ったことのない取引先口座' },
    { k: 'secret', t: '「ここだけの話にして」' },
    { k: 'new_channel', t: '知らない番号から' }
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
    level: 'adv', id: 'voice-cloning-risk', title: '音声クローン：リスクと同意', pillar: '安全の欲求', file: 'voice_policy.py',
    tag: '合成音声は実在の人物のように聞こえることがあります。音声は<b>記録された同意</b>がある場合にだけ作成し、出力には<b>ラベルと透かし</b>を付け、聞き慣れた声を決して<b>本人確認の証拠</b>として扱わないでください。',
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
      B('cl-th', 30, 120, '<div class="hd">合成音声にルールが必要な理由</div>' +
        '<div class="vai-b-li"><b>なりすまし：</b>偽の「上司」や「親族」がお金やパスワードを求める</div>' +
        '<div class="vai-b-li"><b>声だけのログイン：</b>「私の声がパスワード」はだまされうる</div>' +
        '<div class="vai-b-li"><b>声の持ち主：</b>言っていない言葉を、同意していない場面で使われる</div>' +
        '<div class="vai-b-li">このレッスンで扱うのは<b>防御</b>のみ：同意、ラベル、確認</div>', { w: 740, cls: 'card red hidden' }) +
      B('cl-lb', 30, 8, '音声サービスへのリクエスト · 本日 <b>' + CL_TODAY + '</b>', { cls: 'label hidden' }) +
      CL_REQ.map(function (r, i) {
        return B('cl-r' + i, 30, 32 + i * 38, '<b>r' + i + '</b><span>音声 <code>' + r.voice + '</code> · 用途： ' + r.use + '</span><em' + hid('cl-r' + i + 'v') + '>?</em>',
          { w: 440, h: 32, cls: 'vai-b-req gray hidden' });
      }).join('') +
      B('cl-reg', 490, 8, '<div class="hd">同意記録</div>' +
        Object.keys(CL_CONSENT).map(function (k) {
          var c = CL_CONSENT[k];
          return '<div class="vai-b-rec"><code>' + k + '</code><span>' + c.scope.join(', ') + '</span><b>期限 ' + c.until + '</b></div>';
        }).join('') +
        '<div class="vai-b-small">話者本人が署名：何に、どこで、いつまで。本人はいつでも撤回できる。</div>', { w: 280, cls: 'card blue hidden' }) +
      B('cl-out', 30, 186, '<b>r0</b><span>出力 → 音声 + 聞こえない<b>透かし</b> + ラベル「<b>AI 生成の音声</b>」</span>', { w: 440, h: 30, cls: 'vai-b-req green hidden' }) +
      B('cl-call', 30, 224, '<div class="hd">経理チームへの着信</div>' +
        '<div class="vai-b-quote">「もしもし、Dana です。新しい取引先に今日中に至急支払いが必要なの。ここだけの話にしてね」</div>' +
        '<div class="vai-b-small">Dana の声にそっくり。しかし、それは何の証明にもならない。</div>', { w: 330, cls: 'card amber hidden' }) +
      B('cl-sig', 380, 224, '<div class="hd">リスクのシグナル（声の一致は含まない）</div>' +
        CL_SIG.map(function (s, k) {
          return '<div class="vai-b-sig gray"' + hid('cl-g' + k) + '><span>' + s.t + '</span><b>+' + CL_RISK[s.k] + '</b></div>';
        }).join('') +
        '<div class="vai-b-score">スコア <b' + hid('cl-sc') + '>0</b> · しきい値 ' + CL_TH + ' <em class="vai-b-hide"' + hid('cl-dec') + '>→ 折り返し電話</em></div>',
        { w: 390, cls: 'card gray hidden' }) +
      B('cl-def', 30, 8, '<div class="hd">多層防御</div>' +
        '<div class="vai-b-cols">' +
        '<div class="vai-b-li">お金、パスワード、アカウント変更は<b>声だけで承認しない</b></div>' +
        '<div class="vai-b-li">手元にある番号に<b>折り返し電話</b>するか、別のチャネルを使う</div>' +
        '<div class="vai-b-li">リスクの高いリクエストには<b>合言葉</b>や追加の確認を</div>' +
        '<div class="vai-b-li"><b>検出器</b>はシグナルの 1 つであり、関門ではない：新しい手法を見逃す</div>' +
        '<div class="vai-b-li"><b>人を教育する</b>：手を止めて確認することは常に許される</div>' +
        '<div class="vai-b-li"><b>提供者：</b>同意の確認、透かし、不正利用の通報窓口</div>' +
        '</div>', { w: 740, cls: 'card green hidden' }) +
      moral('cl-moral', 398, '聞き慣れた声は証拠ではない。声ではなくリクエストを確認する'),
    steps: [
      { line: [], say: '現代の音声合成は、短い録音から人の声の特徴を再現できます。これは役に立つ（失われた声の再現、吹き替え）一方で、害にもなります。', run: function (a) {
        a.show(N('cl-th'));
      }, wait: 3400 },
      { line: [2, 3, 4, 5, 6, 7], say: '責任ある音声サービスは<b>同意の記録</b>を保持します。誰が、どの用途に、いつまで同意したかを記録し、同意が撤回されたら削除します。', run: function (a) {
        a.hide(N('cl-th'));
        a.show(N('cl-lb cl-reg')); a.show(clRows);
      }, wait: 3200 },
      { line: [8, 9, 12, 14, 16], say: 'r0：<code>v-mia</code> を広告に使用、期限 2027-06-30 以前。同意の範囲内なので<b>許可</b>です。', run: function (a) {
        clResult(a, 0);
      }, wait: 2600 },
      { line: [12, 13], say: 'r1：同じ声を電話ボットに使用。話者が同意したのは広告だけなので<b>範囲外</b>です。', run: function (a) {
        clResult(a, 1);
      }, wait: 2600 },
      { line: [9, 10, 11, 14, 15], say: 'r2：記録がまったくない → <b>同意なし</b>。r3：記録の期限が 2026-12-31 で終了 → <b>期限切れ</b>。', run: function (a) {
        clResult(a, 2);
        a.later(400, function () { clResult(a, 3); });
      }, wait: 3000 },
      { line: 16, say: '許可された出力は聞き手に<b>開示</b>され、<b>透かし</b>が入るので、後から追跡・識別できます。', run: function (a) {
        a.show(N('cl-out'));
      }, wait: 3000 },
      { line: [18, 19, 20, 21], say: '今度は逆の立場です。同僚にそっくりな声の電話がかかってきます。<b>リクエスト</b>をスコア化します： ' +
        CL_SIG.map(function (s) { return '+' + CL_RISK[s.k]; }).join(' ') + ' = <b>' + CL_SCORE + '</b>。', run: function (a) {
        a.show(N('cl-call cl-sig'));
        range(CL_SIG.length).forEach(function (k) { a.later(250 * k, function () { clSig(a, k + 1); }); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: CL_SCORE + ' ≥ ' + CL_TH + '：電話を切り、登録済みの番号に<b>折り返し電話</b>します。聞き慣れた声はスコアに何も加えていません。', run: function (a) {
        clSig(a, CL_SIG.length);
        tone(a, P + 'cl-sig', 'red');
        a.rm(P + 'cl-dec', 'vai-b-hide');
      }, wait: 3200 },
      { line: [], say: '単一の対策では不十分なので、プロセス、人、技術を重ねて多層で守ります。', run: function (a) {
        a.hide(N('cl-lb cl-reg cl-out')); a.hide(clRows);
        a.show(N('cl-def'));
      }, wait: 3600 },
      { line: [16, 22], say: '出力するときは同意とラベル、受け取るときは確認', run: function (a) {
        a.show(N('cl-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'diarization': {
      facts: [
        ['話者ダイアライゼーション', '「誰がいつ話したか」に答える。名前ではなく、開始・終了時刻付きの話者ラベル'],
        ['典型的なパイプライン', '音声区間検出 → 短いセグメント → 話者埋め込み → クラスタリング → 再セグメンテーション'],
        ['話者埋め込み', '話す内容に関係なく、同じ声なら近いベクトルになるよう学習されたベクトル（多くは 192–512 次元）'],
        ['DER', 'ダイアライゼーション誤り率 =（発話の見逃し + 誤検出 + 話者の取り違え）÷ 発話時間の合計']
      ],
      pitfalls: [
        '重なった発話：2 人が同時に話すことが最大の誤りの原因であり、単純なクラスタリングでは各時点に 1 つのラベルしか付けられません。',
        'あるマイクで調整した固定のしきい値が、別のマイクでは 1 人を 2 人の話者に分けてしまう（または似た 2 人の声をまとめてしまう）こと。',
        '非常に短いターン（“yes”、笑い声）は音声が少なすぎて、信頼できる埋め込みが得られません。',
        '話者ラベルは身元ではありません。「S1」に名前を付けるには事前登録と同意が必要で、プライバシーに関わる判断です。'
      ],
      uses: [
        '「オペレーター」と「顧客」のターンに分かれた議事録やコールセンターの書き起こし。',
        '1 人あたりの発話時間の測定や、誰がアクションアイテムに同意したかの特定。',
        'ポッドキャストやインタビューの編集、話者の切り替わりを示す字幕。'
      ],
      interview: [
        { q: '話者ダイアライゼーションと話者認識はどう違いますか？', a: '話者ダイアライゼーションは、話者が誰かを知らないまま、声ごとにセグメントをグループ化します。話者認識は、声を登録済みの既知の話者と比較して、名前を特定したり本人確認したりします。' },
        { q: 'しきい値がそれほど重要なのはなぜですか？', a: '低すぎると別々の人が 1 人の話者にまとめられ、高すぎると 1 人が複数に分けられてしまいます。通常は対象環境のラベル付き音声で調整するか、既知または推定の話者数を使うクラスタリングに置き換えます。' },
        { q: '重なった発話にはどう対処しますか？', a: '重なりを検出して同時に 2 つのラベルを付けられるモデル（エンドツーエンドのニューラルダイアライゼーション）を使うか、先に音源を分離します。最低限、重なった区間は信頼度が低いとマークします。' }
      ]
    },

    'noise-accents': {
      facts: [
        ['SNR', '<code>10 · log10(P_speech / P_noise)</code> dB。20 dB は静かなオフィス、0 dB は雑音が音声と同じ大きさ'],
        ['ノイズによるデータ拡張', '録音した雑音をランダムな SNR できれいな学習用音声に混ぜる。部屋の反響や電話回線のフィルタリングも加える'],
        ['スライス別の指標', 'ノイズレベル、アクセント、デバイス、年齢層ごとの WER を、各スライスの単語数とともに報告する'],
        ['プールした WER', 'スライス内では、誤りの総数を単語の総数で割る。発話ごとの率の平均ではない']
      ],
      pitfalls: [
        'プロダクトを作ったチームが静かな部屋で録音したテストセット。測れるのは最良のケースだけです。',
        '小さすぎるスライス。50 語では WER が数ポイント揺れるので、件数と信頼区間も報告しましょう。',
        'アクセントによる差を「ユーザーの誤り」として扱うこと。それはプロダクトチームが責任を持つべきデータの不足です。',
        'アクセントのラベルを配慮なく収集すること。本人に尋ね、自分で記述してもらい、評価のためだけに保存しましょう。'
      ],
      uses: [
        'リリースゲート：どのスライスも、合意した幅を超えて悪化してはならない。',
        '公開ベンチマークではなく、自社ユーザーの音声でベンダーを比較・選定すること。',
        'データ収集予算の使い道の判断：ユーザーが最も多い、最悪のスライスから。'
      ],
      interview: [
        { q: '全体の WER は改善したのに、苦情が増えました。何が起きたのでしょうか？', a: 'おそらく平均が改善する一方で、あるスライスが悪化したのです。例えば、きれいな音声は改善したが、雑音の多い音声やアクセントのある音声は悪化した、などです。ユーザーの違いに合わせて評価をスライスに分け、スライスごとに比較します。' },
        { q: '指定した SNR で雑音を加えるにはどうしますか？', a: '音声と雑音の電力を測定し、雑音を sqrt(P_s / (P_n · 10^(dB/10))) 倍してから加えます。これで混ぜた音声がちょうど目標の SNR になります。' },
        { q: '再学習以外に、音声プロダクトの頑健性を高めるにはどうしますか？', a: '想定される単語に認識を寄せ、重要な値は読み上げて確認し、数字などには制約付きの文法を使い、常に別の入力手段や人への切り替えを用意します。' }
      ]
    },

    'voice-cloning-risk': {
      facts: [
        ['同意型', '十分な説明を受けたうえでの、書面による、用途を限定した、期限付きで撤回可能な同意。合成リクエストのたびに確認する'],
        ['開示', '合成音声であることを聞き手に伝える。多くのプラットフォームや一部の法律（2026 年時点）がこれを求めている'],
        ['透かし（ウォーターマーク）', '聞こえない印や署名付きの来歴メタデータにより、提供者は後から自社の出力を識別できる'],
        ['検証', 'お金、パスワード、アカウント変更には、既知の番号への折り返し電話、別のチャネル、合言葉を使う']
      ],
      pitfalls: [
        'リスクの高い操作で、声の生体認証を唯一の要素として使うこと。',
        'ディープフェイク検出器を関門として頼ること。検出器は新しい生成手法を見逃し、誤検知も起こします。',
        '同意を一般的な利用規約の中に埋もれさせること、または撤回後に一度も再確認しないこと。',
        '契約終了後も、話者の録音や音声モデルを保持し続けること。'
      ],
      uses: [
        '話す能力を失いつつある人の声を、本人の同意のもとで再現すること。',
        'ナレーターの同意と明確なラベルのある吹き替えやオーディオブック。',
        '通常と異なるリクエストには折り返し電話を必須とする、経理やヘルプデスクの対応手順書。'
      ],
      interview: [
        { q: 'カスタム音声機能の同意をどう設計しますか？', a: '話者ごとに、許可する用途、終了日、撤回の手段を記した署名付きの記録を作り、リクエストのたびに確認します。同意している本人が話者であることを確かめ（ランダムな原稿をその場で読み上げてもらう）、利用をログに残し、同意が終わったらモデルを削除します。' },
        { q: 'CFO にそっくりな声の人物から電話があり、至急の送金を求められました。どのような手順にすべきですか？', a: 'その声は未確認として扱います。リクエストをスコア化し（緊急、新しい支払先、秘密、新しいチャネル）、リスクが高いものは、実行前に社内名簿の番号へ折り返し電話するか、別のチャネルで確認します。' },
        { q: '検出だけでは防御として不十分なのはなぜですか？', a: '検出器は既知の生成手法で学習されているため、新しい手法、電話品質の音声、雑音下では性能が落ちます。偽物を見抜けることに依存しないプロセス上の対策と併せて、シグナルの 1 つとして使います。' }
      ]
    }
  });
})();
