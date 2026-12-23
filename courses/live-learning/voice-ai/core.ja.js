/* Voice AI track — Foundations (core.js): sound as numbers, speech to text, text to speech.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed vai-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* a polyline path from [[x, y], ...] */
  var pathD = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + r1(p[0]) + ',' + r1(p[1]); }).join(' '); };
  var curve = function (id, pts, cls) { return '<path id="' + id + '" class="wire vai-a-curve ' + (cls || '') + '" d="' + pathD(pts) + '" pathLength="1"/>'; };
  var note = function (id, x, y, w, tn) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'vai-a-note ' + tn + ' hidden' }); };

  var S = [];

  /* ======================= 1. Sound as numbers ======================= */
  var SN_SR = 16000, SN_F = 440, SN_A = 0.5;
  var snTone = function (k) { return SN_A * Math.sin(2 * Math.PI * SN_F * k / SN_SR); };
  var SN_FIRST = range(4).map(function (k) { return snTone(k).toFixed(3); });
  var SN_BYTES = SN_SR * 2;                                  /* int16 = 2 bytes per sample */
  var SN_MB_MIN = SN_BYTES * 60 / 1e6;
  var snAlias = function (f, sr) { return Math.abs(f - sr * Math.round(f / sr)); };
  var SN_FRAME = 400, SN_HOP = 160;
  var SN_NFR = 1 + Math.floor((SN_SR - SN_FRAME) / SN_HOP);
  var SN_RMS = Math.sqrt(range(SN_FRAME).reduce(function (s, k) { var v = snTone(k); return s + v * v; }, 0) / SN_FRAME);
  /* 7 kHz sampled at 8 kHz lands exactly on an (upside-down) 1 kHz wave */
  var SN_ALIAS_ERR = range(17).reduce(function (m, k) {
    return Math.max(m, Math.abs(Math.sin(2 * Math.PI * 7000 * k / 8000) + Math.sin(2 * Math.PI * 1000 * k / 8000)));
  }, 0);
  if (SN_FIRST.join() !== '0.000,0.086,0.169,0.248' || SN_BYTES !== 32000 || SN_MB_MIN.toFixed(2) !== '1.92' ||
    snAlias(440, 16000) !== 440 || snAlias(7000, 8000) !== 1000 || SN_NFR !== 98 || SN_RMS.toFixed(3) !== '0.354' ||
    SN_ALIAS_ERR > 1e-9) throw new Error('sound-numbers: data');

  /* plot geometry (inside a 500 x 230 svg): x 30..490, y0 = 124, 168 px per 1.0 */
  var SP_X0 = 30, SP_W = 460, SP_Y0 = 124, SP_K = 168;
  var spPts = function (f, ms, sign, n) {
    return range(n + 1).map(function (j) {
      var t = (ms / 1000) * j / n;
      return [SP_X0 + SP_W * j / n, SP_Y0 - SP_K * SN_A * sign * Math.sin(2 * Math.PI * f * t)];
    });
  };
  var spDots = function (id, f, ms, sr, r, cls) {
    var n = Math.round(sr * ms / 1000);
    return '<g id="' + id + '" class="vai-a-dots ' + cls + ' vai-a-off">' + range(n + 1).map(function (k) {
      var t = k / sr;
      return '<circle cx="' + r1(SP_X0 + SP_W * t / (ms / 1000)) + '" cy="' + r1(SP_Y0 - SP_K * SN_A * Math.sin(2 * Math.PI * f * t)) + '" r="' + r + '"/>';
    }).join('') + '</g>';
  };
  var SN_PLOT = '<svg class="vai-a-plot" viewBox="0 0 500 230" width="500" height="230">' +
    '<line class="vai-a-ax" x1="' + SP_X0 + '" y1="' + SP_Y0 + '" x2="' + (SP_X0 + SP_W) + '" y2="' + SP_Y0 + '"/>' +
    '<line class="vai-a-ax vai-a-axd" x1="' + SP_X0 + '" y1="' + (SP_Y0 - 84) + '" x2="' + (SP_X0 + SP_W) + '" y2="' + (SP_Y0 - 84) + '"/>' +
    '<line class="vai-a-ax vai-a-axd" x1="' + SP_X0 + '" y1="' + (SP_Y0 + 84) + '" x2="' + (SP_X0 + SP_W) + '" y2="' + (SP_Y0 + 84) + '"/>' +
    '<text class="vai-a-tx" x="24" y="' + (SP_Y0 - 80) + '" text-anchor="end">+.5</text>' +
    '<text class="vai-a-tx" x="24" y="' + (SP_Y0 + 4) + '" text-anchor="end">0</text>' +
    '<text class="vai-a-tx" x="24" y="' + (SP_Y0 + 88) + '" text-anchor="end">−.5</text>' +
    '<text class="vai-a-tx" x="' + SP_X0 + '" y="224">0 ms</text>' +
    '<text class="vai-a-tx" id="vai-a-sn-xe" x="' + (SP_X0 + SP_W) + '" y="224" text-anchor="end">5 ms</text>' +
    curve('vai-a-sn-c440', spPts(SN_F, 5, 1, 240), 'blue') +
    curve('vai-a-sn-c7k', spPts(7000, 2, 1, 560), 'gray') +
    curve('vai-a-sn-c1k', spPts(1000, 2, -1, 120), 'red vai-a-dash') +
    spDots('vai-a-sn-d440', SN_F, 5, SN_SR, 2.6, 'purple') +
    '<g id="vai-a-sn-d4" class="vai-a-dots amber vai-a-off">' + range(4).map(function (k) {
      var t = k / SN_SR;
      return '<circle cx="' + r1(SP_X0 + SP_W * t / 0.005) + '" cy="' + r1(SP_Y0 - SP_K * snTone(k)) + '" r="4.5"/>';
    }).join('') + '</g>' +
    spDots('vai-a-sn-d8k', 7000, 2, 8000, 4.5, 'red') +
    '</svg>';
  var snFrames = ids('vai-a-sn-f', 8);
  var snMode = function (a, m) {                    /* 0 = 440 Hz tone, 1 = aliasing demo */
    if (m === 0) {
      a.draw('vai-a-sn-c440'); a.rm('vai-a-sn-c7k vai-a-sn-c1k', 'drawn');
      a.add('vai-a-sn-d8k', 'vai-a-off');
      a.text('vai-a-sn-xe', '5 ms'); a.text('vai-a-sn-pl', '440 Hz の音 · 最初の 5 ms');
      a.text('vai-a-sn-ct', '純音：<b>440 Hz</b> · 振幅 0.5 · 16,000 Hz で <b>1 秒</b>');
    } else {
      a.rm('vai-a-sn-c440', 'drawn'); a.add('vai-a-sn-d440 vai-a-sn-d4', 'vai-a-off');
      a.text('vai-a-sn-xe', '2 ms'); a.text('vai-a-sn-pl', '7,000 Hz の音 · 8,000 Hz でサンプリング');
      a.text('vai-a-sn-ct', '速い音：<b>7,000 Hz</b> · わずか <b>8,000 Hz</b> でサンプリング');
    }
  };

  S.push({
    level: 'core', id: 'sound-numbers', title: '数値としての音', pillar: '音声の基礎', file: 'sound.py',
    tag: 'マイクは空気の圧力を長い数値の列、つまり<b>サンプル</b>に変換します。サンプリングレート、バイト数、エイリアシング、<b>フレーム</b>は、どの音声システムでも最初に扱う要素です。',
    code: [
      'import numpy as np',
      'SR = 16000              # samples / second',
      't = np.arange(SR) / SR  # 1 second',
      'tone = 0.5 * np.sin(2 * np.pi * 440 * t)',
      'print(len(tone))        # 16000',
      'print(tone[:4].round(3))',
      '# [0.    0.086 0.169 0.248]',
      'pcm = (tone * 32767).astype(np.int16)',
      'print(pcm.nbytes)       # 32000 bytes',
      'def alias(f, sr):       # what we hear',
      '    return abs(f - sr * round(f / sr))',
      'print(alias(440, 16000))  # 440: fine',
      'print(alias(7000, 8000))  # 1000: fake!',
      'FRAME, HOP = 400, 160   # 25 ms, 10 ms',
      'n = 1 + (len(tone) - FRAME) // HOP',
      'print(n)                # 98 frames',
      'def rms(x):             # loudness',
      '    return np.sqrt(np.mean(x ** 2))',
      'print(rms(tone[:FRAME]).round(3))  # 0.354'
    ].join('\n'),
    html: svg() +
      I('vai-a-sn-cap', 20, 12, '<span id="vai-a-sn-ct">–</span>', { cls: 'chip blue hidden' }) +
      I('vai-a-sn-plot', 20, 50, '<span class="region-l" id="vai-a-sn-pl">440 Hz の音 · 最初の 5 ms</span>' + SN_PLOT, { w: 500, h: 230, cls: 'region hidden' }) +
      I('vai-a-sn-tab', 540, 50, '<div class="hd">tone[:4]：最初のサンプル</div>' +
        range(4).map(function (k) {
          return '<div class="vai-a-kv"><span>サンプル ' + k + ' · ' + (k / 16).toFixed(4) + ' ms</span><b>' + SN_FIRST[k] + '</b></div>';
        }).join('') + '<div class="vai-a-kv vai-a-sum"><span>len(tone)</span><b>' + comma(SN_SR) + '</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('vai-a-sn-size', 540, 250, '<div class="hd">ディスク上 · int16</div>' +
        '<div class="vai-a-eq">' + comma(SN_SR) + ' × 2 B = <b>' + comma(SN_BYTES) + ' B/s</b></div>' +
        '<div class="vai-a-eq">1 分 = <b>' + SN_MB_MIN.toFixed(2) + ' MB</b></div>', { w: 240, cls: 'card purple hidden' }) +
      I('vai-a-sn-nyq', 540, 50, '<div class="hd">ナイキスト限界：SR / 2</div>' +
        '<div class="vai-a-kv"><span>8,000 Hz 電話回線</span><b>≤ 4 kHz</b></div>' +
        '<div class="vai-a-kv"><span>16,000 Hz 音声モデル</span><b>≤ 8 kHz</b></div>' +
        '<div class="vai-a-kv"><span>48,000 Hz 音楽</span><b>≤ 24 kHz</b></div>' +
        '<div class="vai-a-kv vai-a-sum red"><span>alias(7000, 8000)</span><b>' + snAlias(7000, 8000) + ' Hz</b></div>', { w: 240, cls: 'card amber hidden' }) +
      I('vai-a-sn-fr', 20, 290, '<span class="region-l">最初の 100 ms · フレーム 25 ms、ホップ 10 ms</span>', { w: 500, h: 100, cls: 'region hidden' }) +
      snFrames.map(function (id, i) {
        return I(id, 40 + i * 46, 316 + (i % 3) * 21, 'f' + i, { w: 115, h: 16, cls: 'vai-a-frame ' + (i ? 'blue' : 'amber') + ' hidden' });
      }).join('') +
      I('vai-a-sn-rms', 540, 290, '<div class="hd">フレーム</div>' +
        '<div class="vai-a-kv"><span>1 秒あたりのフレーム数</span><b>' + SN_NFR + '</b></div>' +
        '<div class="vai-a-kv" id="vai-a-sn-rr"><span>フレーム 0：√mean(x²)</span><b>' + SN_RMS.toFixed(3) + '</b></div>', { w: 240, cls: 'card green hidden' }) +
      note('vai-a-sn-note', 20, 290, 500, 'amber') +
      moral('vai-a-sn-moral', 398, '音声はただの数値：毎秒のサンプルを、短いフレーム単位で読む'),
    steps: [
      { line: [0, 3], say: '音とは、空気の圧力が上下する現象です。<b>440 Hz</b> の純音は、1 秒間に 440 回上下します。', run: function (a) {
        a.show('vai-a-sn-cap vai-a-sn-plot');
        snMode(a, 0);
      }, wait: 2800 },
      { line: [1, 2], say: 'マイクはその圧力を一定の間隔で<b>測定</b>します。ここでは<b>毎秒 16,000 回</b>です。これが<b>サンプリングレート</b>です。点の 1 つ 1 つが 1 個の数値です。', run: function (a) {
        snMode(a, 0);
        a.rm('vai-a-sn-d440', 'vai-a-off');
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'つまり 1 秒の音声は <b>16,000</b> 個の数値の列です。最初の 4 つは 0、0.086、0.169、0.248 で、波の立ち上がり部分です。', run: function (a) {
        snMode(a, 0); a.rm('vai-a-sn-d440 vai-a-sn-d4', 'vai-a-off');
        a.show('vai-a-sn-tab');
      }, wait: 3000 },
      { line: [7, 8], say: 'ファイルでは通常、各サンプルを 16 ビット整数、つまり <b>2 バイト</b>で保存します。毎秒 32,000 バイト、1 分あたり <b>1.92 MB</b> です（圧縮前）。', run: function (a) {
        snMode(a, 0); a.rm('vai-a-sn-d440 vai-a-sn-d4', 'vai-a-off');
        a.show('vai-a-sn-tab vai-a-sn-size');
      }, wait: 3200 },
      { line: [9, 10, 12], say: 'サンプルが少なすぎると、速い波は<b>偽りの形</b>を見せます。7,000 Hz の音を毎秒 8,000 回サンプリングすると、赤い点は代わりにゆっくりした <b>1,000 Hz</b> の波をなぞります。', run: function (a) {
        a.hide('vai-a-sn-tab vai-a-sn-size');
        snMode(a, 1);
        a.draw('vai-a-sn-c7k');
        a.later(500, function () { a.rm('vai-a-sn-d8k', 'vai-a-off'); });
        a.later(1100, function () { a.draw('vai-a-sn-c1k'); });
      }, wait: 3400 },
      { line: [9, 10, 11, 12], say: 'これが<b>エイリアシング</b>です。ルール（ナイキスト）：サンプリングレートは最高周波数の <b>2 倍</b>より大きくなければなりません。音声モデルは通常 16 kHz を入力とするので、8 kHz までを聞き取れます。', run: function (a) {
        snMode(a, 1); a.draw('vai-a-sn-c7k vai-a-sn-c1k'); a.rm('vai-a-sn-d8k', 'vai-a-off');
        a.show('vai-a-sn-nyq');
        a.show('vai-a-sn-note');
        a.text('vai-a-sn-notet', '録音機器はサンプリングの<b>前に</b> SR / 2 を超える周波数をフィルターで除去します。モデル用に音声をリサンプリングするときも、同じフィルターが必要です。');
      }, wait: 3600 },
      { line: [13, 14, 15], say: 'モデルは 16,000 個の数値を一度には読みません。音声を短く重なり合う<b>フレーム</b>に切り分けます。長さ 25 ms で、10 ms ごとに新しいフレームが始まり、1 秒で <b>98</b> 個になります。', run: function (a) {
        a.hide('vai-a-sn-nyq vai-a-sn-note');
        snMode(a, 0); a.rm('vai-a-sn-d440', 'vai-a-off'); a.add('vai-a-sn-d4', 'vai-a-off');
        a.show('vai-a-sn-fr');
        snFrames.forEach(function (id, i) { a.later(i * 120, function () { a.show(id); }); });
      }, wait: 3400 },
      { line: [16, 17, 18], say: '各フレームは少数の数値に変換されます。最も簡単なのは音量、つまり <b>RMS</b> で、フレーム 0 は <b>0.354</b> です。実際のモデルはフレームごとに約 80 個の数値（メルスペクトログラム）を計算します。', run: function (a) {
        a.show('vai-a-sn-fr'); a.show(snFrames);
        a.show('vai-a-sn-rms');
        a.add('vai-a-sn-f0', 'glow');
        a.flash('vai-a-sn-rr', 'pulse');
      }, wait: 3400 },
      { line: [1, 13, 17], say: 'サンプル、サンプリングレート、フレーム、音量。このトラックのすべての音声システムは、この 4 つの考え方から始まります。', run: function (a) {
        a.rm('vai-a-sn-f0', 'glow');
        a.show('vai-a-sn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Speech to text ======================= */
  var ST_SYMS = ['_', ' ', 'a', 'b', 'k', 'm', 'o', 'r'];       /* same order as list("_ abkmor") */
  var ST_RAW = ['b', 'b', 'o', '_', 'o', 'k', 'k', ' ', 'a', ' ', 'r', 'r', 'o', '_', 'o', 'm', 'm'];
  var ST_CONF = [0.91, 0.88, 0.83, 0.95, 0.79, 0.90, 0.86, 0.97, 0.74, 0.96, 0.41, 0.62, 0.85, 0.93, 0.81, 0.88, 0.90];
  /* full scores for two frames we zoom into (same symbol order) */
  var ST_DIST = {
    2: [0.06, 0.01, 0.03, 0.05, 0.00, 0.01, 0.83, 0.01],
    10: [0.09, 0.01, 0.02, 0.30, 0.01, 0.04, 0.12, 0.41]
  };
  var stCollapse = function (raw, keepBlank) {
    var out = [], prev = null;
    raw.forEach(function (s) { if (s !== prev && (keepBlank || s !== '_')) out.push(s); prev = s; });
    return out.join('');
  };
  var ST_TEXT = stCollapse(ST_RAW, false);
  var ST_MID = stCollapse(ST_RAW, true);                        /* repeats merged, blanks still there */
  var ST_NOBLANK = stCollapse(ST_RAW.filter(function (s) { return s !== '_'; }), false);
  var ST_REP = range(ST_RAW.length).filter(function (k) { return k > 0 && ST_RAW[k] === ST_RAW[k - 1]; });
  var ST_BLANK = range(ST_RAW.length).filter(function (k) { return ST_RAW[k] === '_'; });
  var ST_MEAN = ST_CONF.reduce(function (s, v) { return s + v; }, 0) / ST_CONF.length;
  var ST_LOW = range(ST_CONF.length).filter(function (k) { return ST_CONF[k] < 0.5; });
  var stArg = function (d) { var b = 0; d.forEach(function (v, i) { if (v > d[b]) b = i; }); return b; };
  var stSum = function (d) { return d.reduce(function (s, v) { return s + v; }, 0); };
  if (ST_RAW.length !== 17 || ST_CONF.length !== 17 || ST_TEXT !== 'book a room' || ST_MID !== 'bo_ok a ro_om' ||
    ST_NOBLANK !== 'bok a rom' || ST_MEAN.toFixed(2) !== '0.83' || ST_LOW.join() !== '10' ||
    [2, 10].some(function (f) { var d = ST_DIST[f]; return ST_SYMS[stArg(d)] !== ST_RAW[f] || d[stArg(d)] !== ST_CONF[f] || Math.abs(stSum(d) - 1) > 1e-9; }))
    throw new Error('speech-to-text: data');

  var ST_X0 = 110, ST_CW = 38;
  var stShow = function (s) { return s === ' ' ? '·' : s; };
  var stTxt = function (t) { return t.replace(/ /g, '·'); };
  var stSym = ids('vai-a-st-s', ST_RAW.length), stConf = ids('vai-a-st-c', ST_RAW.length);
  /* fake but fixed waveform: louder on letters, quiet on blanks and spaces */
  var ST_WAVE = (function () {
    var pts = [], per = 10;
    range(ST_RAW.length * per + 1).forEach(function (j) {
      var f = Math.min(ST_RAW.length - 1, Math.floor(j / per)), s = ST_RAW[f];
      var amp = s === '_' ? 0.12 : s === ' ' ? 0.04 : 0.85 * ST_CONF[f];
      var v = amp * (0.65 * Math.sin(j * 1.9) + 0.35 * Math.sin(j * 4.3 + 1));
      pts.push([j * ST_CW / per, 27 - 24 * v]);
    });
    return pts;
  })();
  var stDist = function (a, f) {
    a.text('vai-a-st-ph', 'フレーム ' + f + ' · 記号ごとのスコア');
    ST_SYMS.forEach(function (s, i) {
      a.css('vai-a-st-pb' + i, 'width', Math.round(ST_DIST[f][i] * 100) + '%');
      a.text('vai-a-st-pv' + i, ST_DIST[f][i].toFixed(2));
      a.rm('vai-a-st-p' + i, 'vai-a-top');
      if (i === stArg(ST_DIST[f])) a.add('vai-a-st-p' + i, 'vai-a-top');
    });
  };
  var stSyms = function (a, on) {
    stSym.forEach(function (id, k) {
      if (on) a.show(id); else a.hide(id);
      tone(a, id, ST_RAW[k] === '_' ? 'gray' : ST_RAW[k] === ' ' ? 'purple' : 'blue');
    });
  };
  var stOut = function (a, n) {               /* show the first n decode rows */
    a.show('vai-a-st-out');
    range(4).forEach(function (r) { if (r < n) a.rm('vai-a-st-o' + r, 'vai-a-ghost'); else a.add('vai-a-st-o' + r, 'vai-a-ghost'); });
  };

  S.push({
    level: 'core', id: 'speech-to-text', title: '音声からテキストへ（STT）', pillar: 'STT', file: 'stt.py',
    tag: '音声モデルは音声の短い<b>フレーム</b>ごとにスコアを付けます。フレームごとに最良の記号を選び、繰り返しとブランクを<b>まとめる</b>（CTC）ことで、スコアがテキストになります。',
    code: [
      'import numpy as np',
      'SYMS = list("_ abkmor")   # _ = blank',
      'def acoustic(audio):      # stand-in',
      '    return FAKE_P         # 17 x 8 scores',
      'P = acoustic(audio)       # 1 row/frame',
      'best = P.argmax(axis=1)   # top symbol',
      'conf = P.max(axis=1)      # its score',
      'raw = [SYMS[i] for i in best]',
      'print("".join(raw))',
      '# bbo_okk a rro_omm',
      'def collapse(raw):        # CTC greedy',
      '    out, prev = [], None',
      '    for s in raw:',
      '        if s != prev and s != "_":',
      '            out.append(s)',
      '        prev = s',
      '    return "".join(out)',
      'print(collapse(raw))      # book a room',
      'print(round(conf.mean(), 2))   # 0.83',
      'low = [i for i, c in enumerate(conf)',
      '       if c < 0.5]        # [10]',
      'if low:',
      '    print("Did you say \'room\'?")'
    ].join('\n'),
    html: svg() +
      I('vai-a-st-cap', 20, 12, '音声：<b>“book a room”</b> · ' + ST_RAW.length + ' フレーム × 20 ms · <b>_</b> ブランク · <b>·</b> スペース', { cls: 'chip blue hidden' }) +
      I('vai-a-st-wave', ST_X0, 42, '<svg viewBox="0 0 ' + (ST_RAW.length * ST_CW) + ' 54" width="' + (ST_RAW.length * ST_CW) + '" height="44" preserveAspectRatio="none">' +
        curve('vai-a-st-wp', ST_WAVE, 'blue vai-a-thin') + '</svg>', { w: ST_RAW.length * ST_CW, h: 44, cls: 'hidden' }) +
      I('vai-a-st-l0', 14, 94, 'フレーム', { w: 88, cls: 'label vai-a-right hidden' }) +
      I('vai-a-st-l1', 14, 122, '最良の記号', { w: 88, cls: 'label vai-a-right hidden' }) +
      I('vai-a-st-l2', 14, 170, '確信度', { w: 88, cls: 'label vai-a-right hidden' }) +
      I('vai-a-st-fn', ST_X0, 92, range(ST_RAW.length).map(function (k) { return '<span>' + k + '</span>'; }).join(''),
        { w: ST_RAW.length * ST_CW, cls: 'vai-a-fnum hidden' }) +
      stSym.map(function (id, k) {
        return I(id, ST_X0 + k * ST_CW + 2, 112, stShow(ST_RAW[k]), { w: ST_CW - 4, h: 34, cls: 'vai-a-sym gray hidden' });
      }).join('') +
      stConf.map(function (id, k) {
        return I(id, ST_X0 + k * ST_CW + 2, 152, '<span class="vai-a-cbar"><i style="height:' + Math.round(ST_CONF[k] * 100) + '%"></i></span>' +
          '<b>' + ST_CONF[k].toFixed(2).slice(1) + '</b>', { w: ST_CW - 4, h: 58, cls: 'vai-a-conf ' + (ST_CONF[k] < 0.5 ? 'red' : 'green') + ' hidden' });
      }).join('') +
      I('vai-a-st-prob', 20, 222, '<div class="hd" id="vai-a-st-ph">フレーム 2 · 記号ごとのスコア</div><div class="vai-a-pgrid">' +
        ST_SYMS.map(function (s, i) {
          return '<div class="vai-a-prow" id="vai-a-st-p' + i + '"><code>' + stShow(s) + '</code><span class="vai-a-pbar"><i id="vai-a-st-pb' + i + '"></i></span>' +
            '<b id="vai-a-st-pv' + i + '">–</b></div>';
        }).join('') + '</div>', { w: 300, cls: 'card purple hidden' }) +
      I('vai-a-st-out', 340, 222, '<div class="hd">デコード</div>' +
        '<div class="vai-a-dec" id="vai-a-st-o0"><span>生の出力（フレームごとに 1 つ）</span><code>' + stTxt(ST_RAW.join('')) + '</code></div>' +
        '<div class="vai-a-dec" id="vai-a-st-o1"><span>繰り返しをまとめる</span><code>' + stTxt(ST_MID) + '</code></div>' +
        '<div class="vai-a-dec green" id="vai-a-st-o2"><span>ブランク _ を削除</span><code>' + stTxt(ST_TEXT) + '</code></div>' +
        '<div class="vai-a-dec red" id="vai-a-st-o3"><span>モデルにブランクがなかったら</span><code>' + stTxt(ST_NOBLANK) + '</code></div>',
        { w: 440, cls: 'card blue hidden' }) +
            moral('vai-a-st-moral', 398, 'フレームごとにスコアを付け、最良の記号を選んでまとめる。そして信頼度を確認する'),
    steps: [
      { line: [2, 3, 4], say: '誰かが “book a room” と話します。音声は 20 ms の<b>フレーム 17 個</b>に切り分けられます。それを音声モデルが読み取ります。ここでは代役の関数が固定のスコアを返します。', run: function (a) {
        a.show('vai-a-st-cap vai-a-st-wave vai-a-st-l0 vai-a-st-fn'); a.draw('vai-a-st-wp');
      }, wait: 3000 },
      { line: [1, 3, 4], say: 'モデルは<b>フレームごとに</b>すべての記号にスコアを付けます。文字、スペース、そして「ここには新しいものはない」を意味する特別な<b>ブランク「_」</b>です。', run: function (a) {
        a.show('vai-a-st-prob'); stDist(a, 2);
        a.add('vai-a-st-fn', 'vai-a-f2');
      }, wait: 3200 },
      { line: [5, 7], say: '貪欲デコード：各フレームで<b>最も高いスコア</b>の記号を選びます。フレーム 2 は 0.83 で <b>o</b> を選びます。', run: function (a) {
        a.show('vai-a-st-l1'); stSyms(a, true);
        a.add('vai-a-st-s2', 'glow');
      }, wait: 3000 },
      { line: [6], say: '選ばれた記号のスコアも残しておきます。これがそのフレームに対するモデルの<b>信頼度</b>です。', run: function (a) {
        stSyms(a, true); a.rm('vai-a-st-s2', 'glow');
        a.show('vai-a-st-l2'); a.show(stConf);
      }, wait: 2800 },
      { line: [8, 9], say: '記号を順に読むと <code>bbo_okk a rro_omm</code> になります。長い音は複数のフレームにまたがるので、文字が<b>繰り返されます</b>。', run: function (a) {
        stSyms(a, true); a.show(stConf);
        a.rm(stSym, 'vai-a-gone'); stOut(a, 1);
        a.hide('vai-a-st-prob'); a.rm('vai-a-st-fn', 'vai-a-f2');
      }, wait: 3200 },
      { line: [10, 11, 12, 13, 15], say: 'CTC のルール 1：<b>繰り返しをまとめる</b>。「bb」は「b」に、「kk」は「k」になります。取り消し線のフレームは新しい情報を加えません。', run: function (a) {
        stSyms(a, true); stOut(a, 2);
        a.rm(stSym, 'vai-a-gone'); ST_REP.forEach(function (k) { a.add('vai-a-st-s' + k, 'vai-a-gone'); });
      }, wait: 3000 },
      { line: [13, 14, 16, 17], say: 'ルール 2：<b>ブランクを削除する</b>。結果は <b>“book a room”</b> です。2 つの o の間にあるブランクのおかげで、<b>「oo」</b>が 1 つにまとめられずに済みます。', run: function (a) {
        stSyms(a, true); stOut(a, 3);
        a.rm(stSym, 'vai-a-gone'); ST_REP.concat(ST_BLANK).forEach(function (k) { a.add('vai-a-st-s' + k, 'vai-a-gone'); });
        a.flash('vai-a-st-o2', 'pulse');
      }, wait: 3400 },
      { line: [13], say: 'ブランクがなければ「o o」はまとめられ、テキストは <b>“bok a rom”</b> になってしまいます。だから CTC モデルはブランク記号を学習します。', run: function (a) {
        stOut(a, 4);
        a.flash('vai-a-st-o3', 'shake');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: '平均信頼度は <b>0.83</b> ですが、フレーム 10 はわずか <b>0.41</b> で、「r」がかろうじて「b」に勝っただけです。慎重なプロダクトは推測せずに <b>“Did you say room?”</b> と確認します。', run: function (a) {
        stOut(a, 4);
        a.show('vai-a-st-prob'); stDist(a, 10);
        a.add('vai-a-st-c10 vai-a-st-s10', 'glow');
        a.add('vai-a-st-fn', 'vai-a-f10');
      }, wait: 3600 },
      { line: [5, 10, 19], say: '実際の音声認識器はさらに言語モデルとビームサーチを加えますが、核となる部分は同じです。フレームにスコアを付け、デコードし、信頼度を確認します。', run: function (a) {
        a.rm('vai-a-st-c10 vai-a-st-s10', 'glow');
        a.show('vai-a-st-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Text to speech ======================= */
  var TS_IN = 'Dr. Sato, room 12.';
  var TS_SR = 24000, TS_MSP = 80, TS_PAUSE = 150, TS_RTF_SEC = 0.30;
  var TS_WORDS = TS_IN.split(' ');                               /* Dr. | Sato, | room | 12. */
  var TS_NORM = ['Doctor', 'Sato,', 'room', 'twelve.'];
  var TS_LEX = [['D', 'AA', 'K', 'T', 'ER'], ['S', 'AA', 'T', 'OW'], ['R', 'UW', 'M'], ['T', 'W', 'EH', 'L', 'V']];
  var TS_STRESS = [[0, 1], [1, 1], [2, 1], [3, 2]];              /* [word, phone] of the stressed vowel */
  var TS_PH = [];
  TS_LEX.forEach(function (p, w) { p.forEach(function (s, k) { TS_PH.push({ w: w, k: k, s: s }); }); });
  var TS_COMMAS = (TS_IN.match(/,/g) || []).length;
  var TS_MS = TS_MSP * TS_PH.length + TS_PAUSE * TS_COMMAS;
  var TS_SAMPLES = TS_SR * TS_MS / 1000;
  var TS_SEC = TS_SAMPLES / TS_SR;
  var TS_RTF = TS_RTF_SEC / TS_SEC;
  if (TS_WORDS.length !== 4 || TS_PH.length !== 17 || TS_COMMAS !== 1 || TS_MS !== 1510 || TS_SAMPLES !== 36240 ||
    TS_SEC !== 1.51 || TS_RTF.toFixed(2) !== '0.20') throw new Error('text-to-speech: data');

  /* timeline geometry (svg 650 x 110): x 6..646 for 0..1510 ms */
  var TL_X0 = 6, TL_K = 640 / TS_MS;
  var tsStart = function (i) { var w = TS_PH[i].w; return TS_MSP * i + (w >= 2 ? TS_PAUSE : 0); };
  var tsX = function (ms) { return TL_X0 + ms * TL_K; };
  var tsIsStress = function (p) { return TS_STRESS.some(function (s) { return s[0] === p.w && s[1] === p.k; }); };
  /* pitch in Hz at each phone centre: slow fall + a bump on stressed vowels; the end falls (.) or rises (?) */
  var tsPitch = function (q) {
    return TS_PH.map(function (p, i) {
      var f = 210 - 30 * i / (TS_PH.length - 1) + (tsIsStress(p) ? 30 : 0);
      if (i >= TS_PH.length - 2) f = q ? (i === TS_PH.length - 1 ? 270 : 235) : (i === TS_PH.length - 1 ? 140 : 160);
      return [tsX(tsStart(i) + TS_MSP / 2), 74 - (f - 140) * 0.33];
    });
  };
  var TS_PS = tsPitch(false), TS_PQ = tsPitch(true);
  var TS_TL = '<svg viewBox="0 0 650 110" width="650" height="110">' +
    curve('vai-a-ts-ps', TS_PS, 'purple') +
    curve('vai-a-ts-pq', TS_PQ.slice(TS_PH.length - 4), 'amber vai-a-dash') +
    '<text class="vai-a-tx" x="6" y="12">ピッチ</text>' +
    '<g id="vai-a-ts-pl" class="vai-a-off"><text class="vai-a-tx vai-a-purple" x="646" y="10" text-anchor="end">— 平叙文「.」は下降</text>' +
    '<text class="vai-a-tx vai-a-amber" x="646" y="23" text-anchor="end">- - 疑問文「?」は上昇</text></g>' +
    TS_PH.map(function (p, i) {
      var x = tsX(tsStart(i));
      return '<g id="vai-a-ts-b' + i + '" class="vai-a-pbx vai-a-off"><rect x="' + r1(x + 1) + '" y="80" width="' + r1(TS_MSP * TL_K - 2) + '" height="18" rx="4"/>' +
        '<text x="' + r1(x + TS_MSP * TL_K / 2) + '" y="93" text-anchor="middle">' + p.s + '</text></g>';
    }).join('') +
    '<g id="vai-a-ts-gap" class="vai-a-off"><rect class="vai-a-gap" x="' + r1(tsX(TS_MSP * 9) + 1) + '" y="80" width="' + r1(TS_PAUSE * TL_K - 2) + '" height="18" rx="4"/>' +
    '<text class="vai-a-tx" x="' + r1(tsX(TS_MSP * 9 + TS_PAUSE / 2)) + '" y="93" text-anchor="middle">ポーズ</text></g>' +
    '<text id="vai-a-ts-t0" class="vai-a-tx vai-a-off" x="6" y="109">0 ms</text>' +
    '<text id="vai-a-ts-t1" class="vai-a-tx vai-a-off" x="646" y="109" text-anchor="end">' + comma(TS_MS) + ' ms</text>' +
    '</svg>';
  var TS_WAVE = (function () {
    var pts = [], n = 300;
    range(n + 1).forEach(function (j) {
      var ms = TS_MS * j / n, gap = ms >= TS_MSP * 9 && ms < TS_MSP * 9 + TS_PAUSE;
      var env = gap ? 0.03 : 0.35 + 0.6 * Math.abs(Math.sin(ms / 95));
      pts.push([j * 340 / n, 22 - 20 * env * Math.sin(j * 2.7)]);
    });
    return pts;
  })();
  var tsWords = ids('vai-a-ts-w', 4), tsGroups = ids('vai-a-ts-g', 4), tsBars = ids('vai-a-ts-b', TS_PH.length);
  var tsRow = function (id, y, n, text) { return I(id, 20, y, '<b>' + n + '</b> ' + text, { w: 104, cls: 'vai-a-rowl hidden' }); };
  var tsNorm = function (a, on) {
    tsWords.forEach(function (id, i) {
      a.text(id, on ? TS_NORM[i] : TS_WORDS[i]);
      tone(a, id, on && TS_NORM[i] !== TS_WORDS[i] ? 'green' : 'gray');
    });
  };
  var tsBarsOn = function (a) { a.rm(tsBars.concat(['vai-a-ts-gap', 'vai-a-ts-t0', 'vai-a-ts-t1']), 'vai-a-off'); };

  S.push({
    level: 'core', id: 'text-to-speech', title: 'テキストから音声へ（TTS）', pillar: 'TTS', file: 'tts.py',
    tag: 'TTS は音声認識を逆向きに行います。テキストを<b>正規化</b>し、文字を<b>音</b>に変え、<b>タイミングとピッチ</b>を決め、最後にボコーダーがサンプルを作ります。',
    code: [
      'import numpy as np',
      'SR = 24000                  # samples/s',
      'def normalise(t):           # say it out',
      '    t = t.replace("Dr.", "Doctor")',
      '    return t.replace("12", "twelve")',
      'LEX = {"doctor": "D AA K T ER",',
      '       "sato": "S AA T OW",',
      '       "room": "R UW M",',
      '       "twelve": "T W EH L V"}',
      'def g2p(word):              # to sounds',
      '    w = word.strip(",.?").lower()',
      '    return LEX[w].split()',
      'def tts(text):              # stand-in',
      '    words = normalise(text).split()',
      '    ph = [p for w in words',
      '          for p in g2p(w)]',
      '    ms = 80 * len(ph)       # 80 ms each',
      '    ms += 150 * text.count(",")',
      '    # real: mel frames -> vocoder -> wave',
      '    return np.zeros(SR * ms // 1000)',
      'text = "Dr. Sato, room 12."',
      'print(normalise(text))',
      'audio = tts(text)',
      'print(len(audio), len(audio) / SR)',
      'rtf = 0.30 / (len(audio) / SR)  # 0.2'
    ].join('\n'),
    html: svg() +
      I('vai-a-ts-in', 20, 12, '入力テキスト：<b>“' + TS_IN + '”</b>', { cls: 'chip blue big hidden' }) +
      tsRow('vai-a-ts-r0', 62, 1, '正規化') +
      I('vai-a-ts-norm', 130, 54, tsWords.map(function (id, i) { return '<span class="vai-a-word gray" id="' + id + '">' + TS_WORDS[i] + '</span>'; }).join(''),
        { w: 650, cls: 'vai-a-line hidden' }) +
      tsRow('vai-a-ts-r1', 126, 2, '発音') +
      I('vai-a-ts-ph', 130, 112, TS_LEX.map(function (p, w) {
        return '<span class="vai-a-grp gray" id="vai-a-ts-g' + w + '"><em>' + TS_NORM[w].replace(/[,.]/g, '').toLowerCase() + '</em>' +
          p.map(function (s) { return '<i>' + s + '</i>'; }).join('') + '</span>';
      }).join(''), { w: 650, cls: 'vai-a-line hidden' }) +
      tsRow('vai-a-ts-r2', 196, 3, 'タイミング + ピッチ') +
      I('vai-a-ts-tl', 130, 162, TS_TL, { w: 650, h: 110, cls: 'hidden' }) +
      tsRow('vai-a-ts-r3', 300, 4, '音声') +
      I('vai-a-ts-voc', 130, 282, '<div class="hd">音響モデル → ボコーダー</div>' +
        '<svg viewBox="0 0 340 44" width="340" height="30" preserveAspectRatio="none">' + curve('vai-a-ts-wv', TS_WAVE, 'green vai-a-thin') + '</svg>' +
        '<div class="vai-a-small">' + comma(TS_MS) + ' ms × 24,000 = <b>' + comma(TS_SAMPLES) + ' サンプル</b>（' + TS_SEC + ' s)</div>',
        { w: 370, cls: 'card green hidden' }) +
      I('vai-a-ts-rtf', 520, 282, '<div class="hd">リアルタイム係数</div>' +
        '<div class="vai-a-eq">' + TS_RTF_SEC.toFixed(2) + ' 秒の計算 / ' + TS_SEC + ' 秒の音声</div>' +
        '<div class="vai-a-big"><b>RTF ' + TS_RTF.toFixed(2) + '</b><span>&lt; 1 = 実時間より速い</span></div>',
        { w: 260, cls: 'card blue hidden' }) +
      note('vai-a-ts-note', 130, 176, 650, 'amber') +
      moral('vai-a-ts-moral', 398, 'テキスト → 単語 → 音 → タイミングとピッチ → サンプル'),
    steps: [
      { line: [20], say: 'ホテルのボットが <b>“Dr. Sato, room 12.”</b> と言う必要があります。TTS システムはこのテキストを、最初のレッスンで見たような 16 ビットのサンプルに変換します。', run: function (a) {
        a.show('vai-a-ts-in vai-a-ts-r0 vai-a-ts-norm');
        tsNorm(a, false);
      }, wait: 2800 },
      { line: [2, 3, 4, 21], say: 'ステップ 1、<b>正規化</b>：すべてを話し言葉の単語で書き直します。「Dr.」は「Doctor」に、「12」は「twelve」になります。', run: function (a) {
        tsNorm(a, true);
        a.show('vai-a-ts-note');
        a.text('vai-a-ts-notet', '文脈が重要です。「Sato Dr.」の「Dr.」は <b>Drive</b> ですし、「12」はここでは <b>twelve</b> ですが、PIN なら「one two」です。日付、時刻、価格にもすべてルールが必要です。');
      }, wait: 3400 },
      { line: [5, 6, 7, 8, 9, 10, 11], say: 'ステップ 2、<b>文字 → 音</b>（g2p）。英語の綴りは発音の手がかりとしては当てになりません。<i>room</i> の「oo」は 1 つの音 <b>UW</b> です。発音辞書（レキシコン）から <b>17 個の音素</b>が得られます。', run: function (a) {
        tsNorm(a, true); a.hide('vai-a-ts-note');
        a.show('vai-a-ts-r1 vai-a-ts-ph');
        tone(a, tsGroups, 'blue');
      }, wait: 3200 },
      { line: [5, 6, 10, 11], say: 'TTS が最も間違えやすいのは名前です。「Sato」が辞書になければ、モデルは綴りから推測します。プロダクトでは名前やブランド用に<b>カスタム辞書</b>を用意します。', run: function (a) {
        a.show('vai-a-ts-ph'); tone(a, tsGroups, 'blue'); tone(a, 'vai-a-ts-g1', 'amber');
        a.add('vai-a-ts-g1', 'glow');
        a.show('vai-a-ts-note');
        a.text('vai-a-ts-notet', 'ニューラル TTS はほとんどの発音を学習しますが、珍しい名前、製品コード、外来語には今でも辞書の登録や発音のヒントが必要です。');
      }, wait: 3400 },
      { line: [12, 13, 14, 15, 16, 17], say: 'ステップ 3、<b>タイミング</b>：各音素に長さ（ここでは 80 ms）を割り当て、カンマで 150 ms の<b>ポーズ</b>を加えます。合計は <b>1,510 ms</b> です。', run: function (a) {
        a.rm('vai-a-ts-g1', 'glow'); tone(a, 'vai-a-ts-g1', 'blue'); a.hide('vai-a-ts-note');
        a.show('vai-a-ts-r2 vai-a-ts-tl');
        tsBarsOn(a);
      }, wait: 3200 },
      { line: [12, 16], say: 'そして<b>ピッチ</b>（韻律）：強勢のある母音は高くなり、平叙文は文末で<b>下がります</b>。同じ言葉でも疑問文なら<b>上がります</b>。', run: function (a) {
        a.show('vai-a-ts-tl'); tsBarsOn(a);
        a.draw('vai-a-ts-ps');
        a.later(700, function () { a.draw('vai-a-ts-pq'); a.rm('vai-a-ts-pl', 'vai-a-off'); });
      }, wait: 3400 },
      { line: [18, 19, 22, 23], say: 'ステップ 4：音響モデルが音のフレームを予測し、<b>ボコーダー</b>がそれをサンプルに変換します。1.51 秒 × 24,000 = <b>36,240 サンプル</b>です。', run: function (a) {
        a.draw('vai-a-ts-ps vai-a-ts-pq'); a.rm('vai-a-ts-pl', 'vai-a-off');
        a.show('vai-a-ts-r3 vai-a-ts-voc');
        a.draw('vai-a-ts-wv');
      }, wait: 3400 },
      { line: [24], say: '速度は<b>リアルタイム係数</b>（計算時間 ÷ 音声の長さ）で測ります。1.51 秒の音声に 0.30 秒なら <b>0.20</b> で、実際に話すより 5 倍速いことになります。', run: function (a) {
        a.show('vai-a-ts-voc vai-a-ts-rtf');
        a.flash('vai-a-ts-rtf', 'pulse');
      }, wait: 3400 },
      { line: [2, 9, 12, 18], say: '正規化、文字から音へ、タイミングとピッチ、ボコーダー。音声がおかしいときは、各段階を個別に修正できます。', run: function (a) {
        a.show('vai-a-ts-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sound-numbers': {
      facts: [
        ['サンプリングレート', '1 秒あたりのサンプル数。電話は 8 kHz、ほとんどの音声モデルは 16 kHz、音楽や動画は 44.1 kHz または 48 kHz'],
        ['ナイキスト限界', 'サンプリングレート SR で表せるのは <code>SR / 2</code> 未満の周波数だけ。それより高い成分は偽の音として折り返される（エイリアシング）'],
        ['サイズ', '16 ビットのモノラル PCM = 毎秒 2 バイト × SR。16 kHz なら 32 KB/s、1 分あたり約 1.9 MB'],
        ['フレーム', '一般的な音声特徴量：10 ms ごとに 25 ms の窓を取るので 1 秒あたり約 100 フレーム、各フレームに約 80 個のメル値']
      ],
      pitfalls: [
        '16 kHz で学習したモデルに 44.1 kHz や 8 kHz の音声をリサンプリングせずに入力すること。一応「動く」ものの、精度は大きく下がります。',
        '先にフィルターをかけず、サンプルを間引くだけでダウンサンプリングすること。高い周波数が音声帯域に折り返され、ノイズになります。',
        'ステレオとモノラル、int16 と float32（−1…1）を取り違えること。形式を誤ると、無音や大きな雑音のように聞こえることがあります。'
      ],
      uses: [
        '音声パイプラインの確認：まずログに記録すべき 3 つは、サンプリングレート、チャンネル数、形式です。',
        '通話録音やボイスメモのストレージと帯域幅の見積もり。',
        'フレームごとの単純なエネルギー（RMS）は、音声区間検出やレベルメーターの出発点です。'
      ],
      interview: [
        { q: '音声モデルが 48 kHz ではなく 16 kHz をよく使うのはなぜですか？', a: '音声の音を聞き分けるのに必要な情報のほとんどは 8 kHz 未満にあります。16 kHz なら（ナイキストにより）それを捉えつつ、データ量は 48 kHz の 3 分の 1 で済むため、モデルを小さく高速にできます。' },
        { q: 'フレームとは何ですか？ なぜフレームを重ねるのですか？', a: 'フレームとは、音が一定とみなせる短い窓（例：25 ms）です。重なり合うホップ（例：10 ms）にすることで、短い音がフレームの間に抜け落ちることを防ぎ、なめらかな特徴量の系列が得られます。' },
        { q: 'エイリアシングとは何ですか？', a: '信号にサンプリングレートの半分を超える周波数が含まれると、サンプルからはそれを低い周波数と区別できず、偽の音として現れます。サンプリング前にアンチエイリアシング用のローパスフィルターをかけることで防げます。' }
      ]
    },

    'speech-to-text': {
      facts: [
        ['CTC', 'Connectionist Temporal Classification：フレームごとに 1 つの予測とブランク記号を使い、繰り返しをまとめてブランクを除くことでデコードする'],
        ['エンコーダー・デコーダー型 ASR', 'もう 1 つの系統。エンコーダーが音声を読み、デコーダーが LLM のようにトークンを 1 つずつ書き出す'],
        ['ストリーミングとバッチ', 'ストリーミングモデルは話している途中で部分的なテキストを出力する。バッチモデルはクリップ全体を待つ分、通常はより正確'],
        ['確信度', '単語ごとのスコアがあれば、認識器の自信がないときに、プロダクトが確認、聞き直し、人への引き継ぎを行える']
      ],
      pitfalls: [
        '書き起こしを正しいと決めつけること。名前、数字、珍しい単語は最も間違えやすく、しかも最も重要です。',
        '生の信頼度スコアを確率として信用すること。過信気味であることが多く、自社のデータで較正（キャリブレーション）する必要があります。',
        'きれいなスタジオ音声だけでテストすること。実際の通話にはノイズ、なまり、混線、8 kHz の電話回線があります。'
      ],
      uses: [
        '音声エージェントと IVR メニュー、音声入力、議事録、字幕。',
        'キーワード検出（「hey assistant」）では、本格的な認識の前に、常時動作する小さなモデルを使います。',
        '製品名、人名、地名のためのカスタム語彙や「ブースティング」。'
      ],
      interview: [
        { q: 'CTC にブランク記号が必要なのはなぜですか？', a: 'ブランクがないと、「oo」のような重なった文字は繰り返しのルールで 1 つにまとめられてしまい、新しい音のないフレームも無理やり何かの文字にしなければなりません。ブランクは本当の繰り返しを区切り、無音を吸収します。' },
        { q: '貪欲デコードとビームサーチによるデコードの違いは何ですか？', a: '貪欲デコードはフレームごとに最良の記号を選びます。ビームサーチは複数の候補テキストを保持し、言語モデルのスコアも加えられるため、音響的にあいまいな箇所の誤りを多く修正できます。' },
        { q: '音声プロダクトで信頼度をどう活用しますか？', a: '重要なスロット（金額、名前、日付）の信頼度が低ければ確認し、発話全体が不確かならユーザーに言い直してもらい、信頼度の低いケースはレビューと再学習のためにログに残します。' }
      ]
    },

    'text-to-speech': {
      facts: [
        ['パイプライン', 'テキスト正規化 → 書記素から音素への変換 → 長さとピッチ → 音響特徴量 → ボコーダー → サンプル'],
        ['リアルタイム係数', '計算時間 ÷ 音声の長さ。1 未満なら実時間より速い。ストリーミングの音声エージェントでは 1 を大きく下回る必要がある'],
        ['SSML', '多くの TTS サービスが受け付けるマークアップ言語。ポーズ、強調、話速、発音のヒントを指定できる（対応範囲はベンダーによって異なる）'],
        ['サンプリングレート', 'TTS の出力はアプリ向けで 22.05–24 kHz、電話回線向けで 8 kHz（リサンプリング）が一般的']
      ],
      pitfalls: [
        'テキスト正規化を省くこと。TTS は「3/4」を、あなたが書いていないルールしだいで日付とも分数とも読みます。',
        '長い一括リクエスト。段落全体の合成を待つと数秒の無音が生じます。文ごとに合成しましょう。',
        'LLM が出力したマークダウン、絵文字、URL をそのまま TTS に渡すこと。先に削除するか、読み上げ用に書き換えましょう。'
      ],
      uses: [
        '音声エージェント、ナビゲーション、アクセシビリティのためのスクリーンリーダー、オーディオブック、アナウンス。',
        'ブランド名、製品名、スタッフ名を常に同じ発音にするためのカスタム辞書。',
        'チャネルごとの声、速度、スタイルの選択（サポートには落ち着いた声、アラートにはきびきびした声）。'
      ],
      interview: [
        { q: 'ボコーダーは何をしますか？', a: 'メルスペクトログラムなどの音響特徴量を、再生できる波形サンプルに変換します。ニューラルボコーダーによって TTS は自然に聞こえるようになりました。' },
        { q: 'テキスト正規化が難しいのはなぜですか？', a: '同じ文字でも文脈によって読み方が変わるからです。「Dr.」（Doctor / Drive）、「1/2」（半分 / 1 月 2 日）、「2026」（年号か数値か）などです。ルールと文脈を考慮するモデルの両方が使われます。' },
        { q: '音声エージェントで TTS を速く感じさせるにはどうしますか？', a: 'ストリーミングします。LLM が最初の文を出力したらすぐに合成を始め、残りを生成している間に音声を再生し、RTF を 1 より十分小さく保ちます。' }
      ]
    }
  });
})();
