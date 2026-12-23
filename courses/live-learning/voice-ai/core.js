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
      a.text('vai-a-sn-xe', '5 ms'); a.text('vai-a-sn-pl', '440 Hz tone · first 5 ms');
      a.text('vai-a-sn-ct', 'a pure tone: <b>440 Hz</b> · amplitude 0.5 · <b>1 second</b> at 16,000 Hz');
    } else {
      a.rm('vai-a-sn-c440', 'drawn'); a.add('vai-a-sn-d440 vai-a-sn-d4', 'vai-a-off');
      a.text('vai-a-sn-xe', '2 ms'); a.text('vai-a-sn-pl', '7,000 Hz tone · sampled at 8,000 Hz');
      a.text('vai-a-sn-ct', 'a fast tone: <b>7,000 Hz</b> · sampled at only <b>8,000 Hz</b>');
    }
  };

  S.push({
    level: 'core', id: 'sound-numbers', title: 'Sound as Numbers', pillar: 'Audio basics', file: 'sound.py',
    tag: 'A microphone turns air pressure into a long list of numbers: <b>samples</b>. Sample rate, bytes, aliasing and <b>frames</b> are the first things every voice system deals with.',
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
      I('vai-a-sn-plot', 20, 50, '<span class="region-l" id="vai-a-sn-pl">440 Hz tone · first 5 ms</span>' + SN_PLOT, { w: 500, h: 230, cls: 'region hidden' }) +
      I('vai-a-sn-tab', 540, 50, '<div class="hd">tone[:4]: first samples</div>' +
        range(4).map(function (k) {
          return '<div class="vai-a-kv"><span>sample ' + k + ' · ' + (k / 16).toFixed(4) + ' ms</span><b>' + SN_FIRST[k] + '</b></div>';
        }).join('') + '<div class="vai-a-kv vai-a-sum"><span>len(tone)</span><b>' + comma(SN_SR) + '</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('vai-a-sn-size', 540, 250, '<div class="hd">on disk · int16</div>' +
        '<div class="vai-a-eq">' + comma(SN_SR) + ' × 2 B = <b>' + comma(SN_BYTES) + ' B/s</b></div>' +
        '<div class="vai-a-eq">1 minute = <b>' + SN_MB_MIN.toFixed(2) + ' MB</b></div>', { w: 240, cls: 'card purple hidden' }) +
      I('vai-a-sn-nyq', 540, 50, '<div class="hd">Nyquist limit: SR / 2</div>' +
        '<div class="vai-a-kv"><span>8,000 Hz phone line</span><b>≤ 4 kHz</b></div>' +
        '<div class="vai-a-kv"><span>16,000 Hz speech models</span><b>≤ 8 kHz</b></div>' +
        '<div class="vai-a-kv"><span>48,000 Hz music</span><b>≤ 24 kHz</b></div>' +
        '<div class="vai-a-kv vai-a-sum red"><span>alias(7000, 8000)</span><b>' + snAlias(7000, 8000) + ' Hz</b></div>', { w: 240, cls: 'card amber hidden' }) +
      I('vai-a-sn-fr', 20, 290, '<span class="region-l">first 100 ms · frame 25 ms, hop 10 ms</span>', { w: 500, h: 100, cls: 'region hidden' }) +
      snFrames.map(function (id, i) {
        return I(id, 40 + i * 46, 316 + (i % 3) * 21, 'f' + i, { w: 115, h: 16, cls: 'vai-a-frame ' + (i ? 'blue' : 'amber') + ' hidden' });
      }).join('') +
      I('vai-a-sn-rms', 540, 290, '<div class="hd">frames</div>' +
        '<div class="vai-a-kv"><span>frames per second</span><b>' + SN_NFR + '</b></div>' +
        '<div class="vai-a-kv" id="vai-a-sn-rr"><span>frame 0: √mean(x²)</span><b>' + SN_RMS.toFixed(3) + '</b></div>', { w: 240, cls: 'card green hidden' }) +
      note('vai-a-sn-note', 20, 290, 500, 'amber') +
      moral('vai-a-sn-moral', 398, 'Audio is just numbers: samples per second, read in short frames'),
    steps: [
      { line: [0, 3], say: 'Sound is air pressure going up and down. A pure <b>440 Hz</b> tone goes up and down 440 times every second.', run: function (a) {
        a.show('vai-a-sn-cap vai-a-sn-plot');
        snMode(a, 0);
      }, wait: 2800 },
      { line: [1, 2], say: 'A microphone <b>measures</b> that pressure at fixed moments: <b>16,000 times a second</b> here. That is the <b>sample rate</b>. Each dot is one number.', run: function (a) {
        snMode(a, 0);
        a.rm('vai-a-sn-d440', 'vai-a-off');
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'So one second of audio is a list of <b>16,000</b> numbers. The first four are 0, 0.086, 0.169 and 0.248 — the start of the wave.', run: function (a) {
        snMode(a, 0); a.rm('vai-a-sn-d440 vai-a-sn-d4', 'vai-a-off');
        a.show('vai-a-sn-tab');
      }, wait: 3000 },
      { line: [7, 8], say: 'Files usually store each sample as a 16-bit integer: <b>2 bytes</b>. That is 32,000 bytes per second, or <b>1.92 MB</b> per minute — before any compression.', run: function (a) {
        snMode(a, 0); a.rm('vai-a-sn-d440 vai-a-sn-d4', 'vai-a-off');
        a.show('vai-a-sn-tab vai-a-sn-size');
      }, wait: 3200 },
      { line: [9, 10, 12], say: 'Too few samples and a fast wave <b>lies</b>. A 7,000 Hz tone sampled 8,000 times a second: the red dots trace a slow <b>1,000 Hz</b> wave instead.', run: function (a) {
        a.hide('vai-a-sn-tab vai-a-sn-size');
        snMode(a, 1);
        a.draw('vai-a-sn-c7k');
        a.later(500, function () { a.rm('vai-a-sn-d8k', 'vai-a-off'); });
        a.later(1100, function () { a.draw('vai-a-sn-c1k'); });
      }, wait: 3400 },
      { line: [9, 10, 11, 12], say: 'This is <b>aliasing</b>. The rule (Nyquist): the sample rate must be more than <b>twice</b> the highest frequency. Speech models usually take 16 kHz, so they hear up to 8 kHz.', run: function (a) {
        snMode(a, 1); a.draw('vai-a-sn-c7k vai-a-sn-c1k'); a.rm('vai-a-sn-d8k', 'vai-a-off');
        a.show('vai-a-sn-nyq');
        a.show('vai-a-sn-note');
        a.text('vai-a-sn-notet', 'Recorders filter out frequencies above SR / 2 <b>before</b> sampling. Resampling audio for a model needs the same filter.');
      }, wait: 3600 },
      { line: [13, 14, 15], say: 'Models do not read 16,000 numbers at once. They cut the audio into short, overlapping <b>frames</b>: 25 ms long, a new one every 10 ms — <b>98</b> per second.', run: function (a) {
        a.hide('vai-a-sn-nyq vai-a-sn-note');
        snMode(a, 0); a.rm('vai-a-sn-d440', 'vai-a-off'); a.add('vai-a-sn-d4', 'vai-a-off');
        a.show('vai-a-sn-fr');
        snFrames.forEach(function (id, i) { a.later(i * 120, function () { a.show(id); }); });
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'Each frame becomes a few numbers. The simplest is loudness, <b>RMS</b>: frame 0 gives <b>0.354</b>. Real models compute ~80 numbers per frame (a mel spectrogram).', run: function (a) {
        a.show('vai-a-sn-fr'); a.show(snFrames);
        a.show('vai-a-sn-rms');
        a.add('vai-a-sn-f0', 'glow');
        a.flash('vai-a-sn-rr', 'pulse');
      }, wait: 3400 },
      { line: [1, 13, 17], say: 'Samples, sample rate, frames, loudness: every voice system on this track starts from these four ideas.', run: function (a) {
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
    a.text('vai-a-st-ph', 'frame ' + f + ' · score per symbol');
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
    level: 'core', id: 'speech-to-text', title: 'Speech to Text', pillar: 'STT', file: 'stt.py',
    tag: 'A speech model scores every short <b>frame</b> of audio. Picking the best symbol per frame, then <b>collapsing</b> repeats and blanks (CTC), turns those scores into text.',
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
      I('vai-a-st-cap', 20, 12, 'audio: <b>“book a room”</b> · ' + ST_RAW.length + ' frames × 20 ms · <b>_</b> blank · <b>·</b> space', { cls: 'chip blue hidden' }) +
      I('vai-a-st-wave', ST_X0, 42, '<svg viewBox="0 0 ' + (ST_RAW.length * ST_CW) + ' 54" width="' + (ST_RAW.length * ST_CW) + '" height="44" preserveAspectRatio="none">' +
        curve('vai-a-st-wp', ST_WAVE, 'blue vai-a-thin') + '</svg>', { w: ST_RAW.length * ST_CW, h: 44, cls: 'hidden' }) +
      I('vai-a-st-l0', 14, 94, 'frame', { w: 88, cls: 'label vai-a-right hidden' }) +
      I('vai-a-st-l1', 14, 122, 'best symbol', { w: 88, cls: 'label vai-a-right hidden' }) +
      I('vai-a-st-l2', 14, 170, 'confidence', { w: 88, cls: 'label vai-a-right hidden' }) +
      I('vai-a-st-fn', ST_X0, 92, range(ST_RAW.length).map(function (k) { return '<span>' + k + '</span>'; }).join(''),
        { w: ST_RAW.length * ST_CW, cls: 'vai-a-fnum hidden' }) +
      stSym.map(function (id, k) {
        return I(id, ST_X0 + k * ST_CW + 2, 112, stShow(ST_RAW[k]), { w: ST_CW - 4, h: 34, cls: 'vai-a-sym gray hidden' });
      }).join('') +
      stConf.map(function (id, k) {
        return I(id, ST_X0 + k * ST_CW + 2, 152, '<span class="vai-a-cbar"><i style="height:' + Math.round(ST_CONF[k] * 100) + '%"></i></span>' +
          '<b>' + ST_CONF[k].toFixed(2).slice(1) + '</b>', { w: ST_CW - 4, h: 58, cls: 'vai-a-conf ' + (ST_CONF[k] < 0.5 ? 'red' : 'green') + ' hidden' });
      }).join('') +
      I('vai-a-st-prob', 20, 222, '<div class="hd" id="vai-a-st-ph">frame 2 · score per symbol</div><div class="vai-a-pgrid">' +
        ST_SYMS.map(function (s, i) {
          return '<div class="vai-a-prow" id="vai-a-st-p' + i + '"><code>' + stShow(s) + '</code><span class="vai-a-pbar"><i id="vai-a-st-pb' + i + '"></i></span>' +
            '<b id="vai-a-st-pv' + i + '">–</b></div>';
        }).join('') + '</div>', { w: 300, cls: 'card purple hidden' }) +
      I('vai-a-st-out', 340, 222, '<div class="hd">decode</div>' +
        '<div class="vai-a-dec" id="vai-a-st-o0"><span>raw (one per frame)</span><code>' + stTxt(ST_RAW.join('')) + '</code></div>' +
        '<div class="vai-a-dec" id="vai-a-st-o1"><span>merge repeats</span><code>' + stTxt(ST_MID) + '</code></div>' +
        '<div class="vai-a-dec green" id="vai-a-st-o2"><span>drop blanks _</span><code>' + stTxt(ST_TEXT) + '</code></div>' +
        '<div class="vai-a-dec red" id="vai-a-st-o3"><span>if the model had no blank</span><code>' + stTxt(ST_NOBLANK) + '</code></div>',
        { w: 440, cls: 'card blue hidden' }) +
            moral('vai-a-st-moral', 398, 'Score each frame, pick the best symbol, then collapse — and check the confidence'),
    steps: [
      { line: [2, 3, 4], say: 'Someone says “book a room”. The audio is cut into <b>17 frames</b> of 20 ms. A speech model reads them — here a stand-in returns fixed scores.', run: function (a) {
        a.show('vai-a-st-cap vai-a-st-wave vai-a-st-l0 vai-a-st-fn'); a.draw('vai-a-st-wp');
      }, wait: 3000 },
      { line: [1, 3, 4], say: 'For <b>every frame</b> the model gives a score to every symbol: the letters, a space, and a special <b>blank “_”</b> meaning “nothing new here”.', run: function (a) {
        a.show('vai-a-st-prob'); stDist(a, 2);
        a.add('vai-a-st-fn', 'vai-a-f2');
      }, wait: 3200 },
      { line: [5, 7], say: 'Greedy decoding: take the <b>highest score</b> in each frame. Frame 2 picks <b>o</b> with 0.83.', run: function (a) {
        a.show('vai-a-st-l1'); stSyms(a, true);
        a.add('vai-a-st-s2', 'glow');
      }, wait: 3000 },
      { line: [6], say: 'Keep each winning score too: it is the model’s <b>confidence</b> for that frame.', run: function (a) {
        stSyms(a, true); a.rm('vai-a-st-s2', 'glow');
        a.show('vai-a-st-l2'); a.show(stConf);
      }, wait: 2800 },
      { line: [8, 9], say: 'Read the symbols in order and you get <code>bbo_okk a rro_omm</code>. A long sound covers several frames, so letters <b>repeat</b>.', run: function (a) {
        stSyms(a, true); a.show(stConf);
        a.rm(stSym, 'vai-a-gone'); stOut(a, 1);
        a.hide('vai-a-st-prob'); a.rm('vai-a-st-fn', 'vai-a-f2');
      }, wait: 3200 },
      { line: [10, 11, 12, 13, 15], say: 'CTC rule 1: <b>merge repeats</b>. “bb” becomes “b”, “kk” becomes “k”. Struck-out frames add nothing new.', run: function (a) {
        stSyms(a, true); stOut(a, 2);
        a.rm(stSym, 'vai-a-gone'); ST_REP.forEach(function (k) { a.add('vai-a-st-s' + k, 'vai-a-gone'); });
      }, wait: 3000 },
      { line: [13, 14, 16, 17], say: 'Rule 2: <b>drop the blanks</b>. Result: <b>“book a room”</b>. The blank between the two o’s is what keeps <b>“oo”</b> from merging into one.', run: function (a) {
        stSyms(a, true); stOut(a, 3);
        a.rm(stSym, 'vai-a-gone'); ST_REP.concat(ST_BLANK).forEach(function (k) { a.add('vai-a-st-s' + k, 'vai-a-gone'); });
        a.flash('vai-a-st-o2', 'pulse');
      }, wait: 3400 },
      { line: [13], say: 'Without a blank, “o o” would merge and the text would read <b>“bok a rom”</b>. That is why CTC models learn a blank symbol.', run: function (a) {
        stOut(a, 4);
        a.flash('vai-a-st-o3', 'shake');
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'Mean confidence is <b>0.83</b>, but frame 10 is only <b>0.41</b>: “r” barely beat “b”. A careful product asks <b>“Did you say room?”</b> instead of guessing.', run: function (a) {
        stOut(a, 4);
        a.show('vai-a-st-prob'); stDist(a, 10);
        a.add('vai-a-st-c10 vai-a-st-s10', 'glow');
        a.add('vai-a-st-fn', 'vai-a-f10');
      }, wait: 3600 },
      { line: [5, 10, 19], say: 'Real recognisers add a language model and beam search on top, but the core is the same: score frames, decode, check confidence.', run: function (a) {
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
    '<text class="vai-a-tx" x="6" y="12">pitch</text>' +
    '<g id="vai-a-ts-pl" class="vai-a-off"><text class="vai-a-tx vai-a-purple" x="646" y="10" text-anchor="end">— statement “.” falls</text>' +
    '<text class="vai-a-tx vai-a-amber" x="646" y="23" text-anchor="end">- - question “?” rises</text></g>' +
    TS_PH.map(function (p, i) {
      var x = tsX(tsStart(i));
      return '<g id="vai-a-ts-b' + i + '" class="vai-a-pbx vai-a-off"><rect x="' + r1(x + 1) + '" y="80" width="' + r1(TS_MSP * TL_K - 2) + '" height="18" rx="4"/>' +
        '<text x="' + r1(x + TS_MSP * TL_K / 2) + '" y="93" text-anchor="middle">' + p.s + '</text></g>';
    }).join('') +
    '<g id="vai-a-ts-gap" class="vai-a-off"><rect class="vai-a-gap" x="' + r1(tsX(TS_MSP * 9) + 1) + '" y="80" width="' + r1(TS_PAUSE * TL_K - 2) + '" height="18" rx="4"/>' +
    '<text class="vai-a-tx" x="' + r1(tsX(TS_MSP * 9 + TS_PAUSE / 2)) + '" y="93" text-anchor="middle">pause</text></g>' +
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
    level: 'core', id: 'text-to-speech', title: 'Text to Speech', pillar: 'TTS', file: 'tts.py',
    tag: 'TTS runs speech recognition in reverse: <b>normalise</b> the text, turn letters into <b>sounds</b>, plan <b>timing and pitch</b>, then a vocoder makes the samples.',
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
      I('vai-a-ts-in', 20, 12, 'input text: <b>“' + TS_IN + '”</b>', { cls: 'chip blue big hidden' }) +
      tsRow('vai-a-ts-r0', 62, 1, 'normalise') +
      I('vai-a-ts-norm', 130, 54, tsWords.map(function (id, i) { return '<span class="vai-a-word gray" id="' + id + '">' + TS_WORDS[i] + '</span>'; }).join(''),
        { w: 650, cls: 'vai-a-line hidden' }) +
      tsRow('vai-a-ts-r1', 126, 2, 'sounds') +
      I('vai-a-ts-ph', 130, 112, TS_LEX.map(function (p, w) {
        return '<span class="vai-a-grp gray" id="vai-a-ts-g' + w + '"><em>' + TS_NORM[w].replace(/[,.]/g, '').toLowerCase() + '</em>' +
          p.map(function (s) { return '<i>' + s + '</i>'; }).join('') + '</span>';
      }).join(''), { w: 650, cls: 'vai-a-line hidden' }) +
      tsRow('vai-a-ts-r2', 196, 3, 'timing + pitch') +
      I('vai-a-ts-tl', 130, 162, TS_TL, { w: 650, h: 110, cls: 'hidden' }) +
      tsRow('vai-a-ts-r3', 300, 4, 'audio') +
      I('vai-a-ts-voc', 130, 282, '<div class="hd">acoustic model → vocoder</div>' +
        '<svg viewBox="0 0 340 44" width="340" height="30" preserveAspectRatio="none">' + curve('vai-a-ts-wv', TS_WAVE, 'green vai-a-thin') + '</svg>' +
        '<div class="vai-a-small">' + comma(TS_MS) + ' ms × 24,000 = <b>' + comma(TS_SAMPLES) + ' samples</b> (' + TS_SEC + ' s)</div>',
        { w: 370, cls: 'card green hidden' }) +
      I('vai-a-ts-rtf', 520, 282, '<div class="hd">real-time factor</div>' +
        '<div class="vai-a-eq">' + TS_RTF_SEC.toFixed(2) + ' s compute / ' + TS_SEC + ' s audio</div>' +
        '<div class="vai-a-big"><b>RTF ' + TS_RTF.toFixed(2) + '</b><span>&lt; 1 = faster than real time</span></div>',
        { w: 260, cls: 'card blue hidden' }) +
      note('vai-a-ts-note', 130, 176, 650, 'amber') +
      moral('vai-a-ts-moral', 398, 'Text → words → sounds → timing & pitch → samples'),
    steps: [
      { line: [20], say: 'A hotel bot must say <b>“Dr. Sato, room 12.”</b> A TTS system turns this text into 16-bit samples, like the ones from the first lesson.', run: function (a) {
        a.show('vai-a-ts-in vai-a-ts-r0 vai-a-ts-norm');
        tsNorm(a, false);
      }, wait: 2800 },
      { line: [2, 3, 4, 21], say: 'Step 1, <b>normalise</b>: write everything as spoken words. “Dr.” becomes “Doctor”, “12” becomes “twelve”.', run: function (a) {
        tsNorm(a, true);
        a.show('vai-a-ts-note');
        a.text('vai-a-ts-notet', 'Context matters: “Dr.” is <b>Drive</b> in “Sato Dr.”, and “12” is <b>twelve</b> here but “one two” in a PIN. Dates, times and prices all need rules.');
      }, wait: 3400 },
      { line: [5, 6, 7, 8, 9, 10, 11], say: 'Step 2, <b>letters → sounds</b> (g2p). English spelling is a poor guide: the “oo” in <i>room</i> is one sound, <b>UW</b>. A lexicon gives <b>17 phonemes</b>.', run: function (a) {
        tsNorm(a, true); a.hide('vai-a-ts-note');
        a.show('vai-a-ts-r1 vai-a-ts-ph');
        tone(a, tsGroups, 'blue');
      }, wait: 3200 },
      { line: [5, 6, 10, 11], say: 'Names are where TTS goes wrong most. If “Sato” is not in the lexicon, a model guesses from spelling. Products keep a <b>custom lexicon</b> for names and brands.', run: function (a) {
        a.show('vai-a-ts-ph'); tone(a, tsGroups, 'blue'); tone(a, 'vai-a-ts-g1', 'amber');
        a.add('vai-a-ts-g1', 'glow');
        a.show('vai-a-ts-note');
        a.text('vai-a-ts-notet', 'Neural TTS learns most pronunciations, but rare names, product codes and loan words still need a lexicon entry or a phonetic hint.');
      }, wait: 3400 },
      { line: [12, 13, 14, 15, 16, 17], say: 'Step 3, <b>timing</b>: each phoneme gets a duration (80 ms here) and the comma adds a 150 ms <b>pause</b>. Total: <b>1,510 ms</b>.', run: function (a) {
        a.rm('vai-a-ts-g1', 'glow'); tone(a, 'vai-a-ts-g1', 'blue'); a.hide('vai-a-ts-note');
        a.show('vai-a-ts-r2 vai-a-ts-tl');
        tsBarsOn(a);
      }, wait: 3200 },
      { line: [12, 16], say: 'And <b>pitch</b> (prosody): stressed vowels go up, and a statement <b>falls</b> at the end. The same words as a question would <b>rise</b>.', run: function (a) {
        a.show('vai-a-ts-tl'); tsBarsOn(a);
        a.draw('vai-a-ts-ps');
        a.later(700, function () { a.draw('vai-a-ts-pq'); a.rm('vai-a-ts-pl', 'vai-a-off'); });
      }, wait: 3400 },
      { line: [18, 19, 22, 23], say: 'Step 4: an acoustic model predicts sound frames and a <b>vocoder</b> turns them into samples: 1.51 s × 24,000 = <b>36,240 samples</b>.', run: function (a) {
        a.draw('vai-a-ts-ps vai-a-ts-pq'); a.rm('vai-a-ts-pl', 'vai-a-off');
        a.show('vai-a-ts-r3 vai-a-ts-voc');
        a.draw('vai-a-ts-wv');
      }, wait: 3400 },
      { line: [24], say: 'Speed is measured as <b>real-time factor</b>: compute time ÷ audio length. 0.30 s for 1.51 s of audio is <b>0.20</b> — five times faster than speaking it.', run: function (a) {
        a.show('vai-a-ts-voc vai-a-ts-rtf');
        a.flash('vai-a-ts-rtf', 'pulse');
      }, wait: 3400 },
      { line: [2, 9, 12, 18], say: 'Normalise, letters to sounds, timing and pitch, vocoder. Each stage can be fixed on its own when a voice sounds wrong.', run: function (a) {
        a.show('vai-a-ts-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sound-numbers': {
      facts: [
        ['Sample rate', 'Samples per second. 8 kHz for phone calls, 16 kHz for most speech models, 44.1 or 48 kHz for music and video'],
        ['Nyquist limit', 'A sample rate SR can only hold frequencies below <code>SR / 2</code>; anything higher folds back as a false tone (aliasing)'],
        ['Size', '16-bit mono PCM = 2 bytes × SR per second: 32 KB/s at 16 kHz, about 1.9 MB per minute'],
        ['Frames', 'Typical speech features: 25 ms windows every 10 ms, so about 100 frames per second, each with ~80 mel values']
      ],
      pitfalls: [
        'Feeding 44.1 kHz or 8 kHz audio to a model trained on 16 kHz without resampling — it still “works” but accuracy drops sharply.',
        'Downsampling by dropping samples instead of filtering first: high frequencies alias into the speech band as noise.',
        'Mixing up stereo and mono, or int16 and float32 (−1…1) — a wrong format can sound like silence or loud static.'
      ],
      uses: [
        'Checking an audio pipeline: sample rate, channels and format are the first three things to log.',
        'Estimating storage and bandwidth for call recordings or voice notes.',
        'Simple energy (RMS) per frame is the start of voice activity detection and level meters.'
      ],
      interview: [
        { q: 'Why do speech models often use 16 kHz rather than 48 kHz?', a: 'Most of the information needed to tell speech sounds apart is below 8 kHz. 16 kHz captures that (Nyquist) while using a third of the data of 48 kHz, so models are smaller and faster.' },
        { q: 'What is a frame and why overlap frames?', a: 'A frame is a short window (e.g. 25 ms) over which the sound is treated as steady. Overlapping hops (e.g. 10 ms) make sure no short sound falls between two frames and give a smooth sequence of features.' },
        { q: 'What is aliasing?', a: 'When a signal has frequencies above half the sample rate, the samples cannot tell it apart from a lower frequency, so it appears as a false tone. An anti-aliasing low-pass filter before sampling prevents it.' }
      ]
    },

    'speech-to-text': {
      facts: [
        ['CTC', 'Connectionist Temporal Classification: one prediction per frame plus a blank; decode by merging repeats and removing blanks'],
        ['Encoder–decoder ASR', 'Another family: an encoder reads the audio and a decoder writes tokens one by one, like an LLM'],
        ['Streaming vs batch', 'Streaming models emit partial text while you speak; batch models wait for the whole clip and are usually more accurate'],
        ['Confidence', 'Per-word scores let a product confirm, repeat or hand over when the recogniser is unsure']
      ],
      pitfalls: [
        'Treating the transcript as truth: names, numbers and rare words are the most likely to be wrong — and the most important.',
        'Trusting raw confidence scores as probabilities; they are often over-confident and need calibrating on your own data.',
        'Testing only on clean studio audio; real calls have noise, accents, crosstalk and 8 kHz phone lines.'
      ],
      uses: [
        'Voice agents and IVR menus, dictation, meeting notes, subtitles.',
        'Keyword spotting (“hey assistant”) uses a tiny always-on model before full recognition.',
        'Custom vocabulary or “boosting” for product names, people and places.'
      ],
      interview: [
        { q: 'Why does CTC need a blank symbol?', a: 'Without it, a doubled letter such as “oo” would be merged into one by the repeat rule, and frames with no new sound would have to be forced into a letter. The blank separates true repeats and absorbs silence.' },
        { q: 'What is the difference between greedy and beam search decoding?', a: 'Greedy takes the best symbol per frame. Beam search keeps several candidate texts and can add a language-model score, so it fixes many errors where acoustics are ambiguous.' },
        { q: 'How would you use confidence in a voice product?', a: 'Confirm low-confidence slots that matter (amounts, names, dates), ask the user to repeat when the whole utterance is unsure, and log low-confidence cases for review and retraining.' }
      ]
    },

    'text-to-speech': {
      facts: [
        ['Pipeline', 'Text normalisation → grapheme-to-phoneme → duration and pitch → acoustic features → vocoder → samples'],
        ['Real-time factor', 'Compute time ÷ audio duration. Below 1 is faster than real time; streaming voice agents need it well below 1'],
        ['SSML', 'A markup many TTS services accept for pauses, emphasis, rate and pronunciation hints (support varies by vendor)'],
        ['Sample rates', 'TTS commonly outputs 22.05–24 kHz for apps and 8 kHz (resampled) for phone lines']
      ],
      pitfalls: [
        'Skipping text normalisation: TTS reads “3/4” as a date or a fraction depending on rules you did not write.',
        'Long single requests: waiting for a full paragraph to be synthesised adds seconds of silence — synthesise sentence by sentence.',
        'Letting the LLM output markdown, emoji or URLs straight into TTS; strip or rewrite them for speech first.'
      ],
      uses: [
        'Voice agents, navigation, accessibility screen readers, audiobooks and announcements.',
        'A custom lexicon for brand, product and staff names so they are always pronounced the same way.',
        'Choosing voice, speed and style per channel (calm for support, brisk for alerts).'
      ],
      interview: [
        { q: 'What does a vocoder do?', a: 'It turns acoustic features such as a mel spectrogram into the waveform samples you can play. Neural vocoders made TTS sound natural.' },
        { q: 'Why is text normalisation hard?', a: 'The same characters are read differently by context: “Dr.” (Doctor/Drive), “1/2” (half/January 2nd), “2026” (a year or a number). Rules and context-aware models are both used.' },
        { q: 'How do you make TTS feel fast in a voice agent?', a: 'Stream: start synthesising the first sentence as soon as the LLM produces it, play audio while the rest is generated, and keep RTF well under 1.' }
      ]
    }
  });
})();
