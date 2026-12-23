/* Voice AI track — Intermediate (intermediate.js): the voice agent pipeline, latency budgets & streaming,
 * turn-taking & barge-in.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and id prefixed vai-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var note = function (id, x, y, w, tn) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'vai-a-mnote ' + tn + ' hidden' }); };

  var S = [];

  /* ======================= 4. The voice agent pipeline ======================= */
  var VP_LEVELS = [1, 1, 0, 0, 0], VP_NEED = 3;
  var vpVad = function (lv) { return lv.slice(-VP_NEED).every(function (v) { return v === 0; }); };
  var vpLlm = function (text) {
    var n = text.split(' ').filter(function (w) { return /^\d+$/.test(w); });
    return { people: parseInt(n[0], 10), at: n[1] };
  };
  var VP_OK = 'table for 14 at 7', VP_BAD = 'table for 40 at 7';
  var VP_A1 = vpLlm(VP_OK), VP_A2 = vpLlm(VP_BAD);
  if (!vpVad(VP_LEVELS) || vpVad([1, 1, 0, 0]) || VP_A1.people !== 14 || VP_A1.at !== '7' || VP_A2.people !== 40)
    throw new Error('voice-pipeline: data');
  var vpJson = function (x) { return '{"people": ' + x.people + ', "at": "' + x.at + '"}'; };
  var VP_NODES = [
    { ic: '🎤', t: 'Mic', v: 'audio frames' },
    { ic: '⏸', t: 'VAD', v: 'end of turn?' },
    { ic: '📝', t: 'STT', v: 'speech → text' },
    { ic: '🧠', t: 'LLM', v: 'text → action' },
    { ic: '🗣', t: 'TTS', v: 'text → speech' },
    { ic: '🔊', t: 'Speaker', v: 'plays audio' }
  ];
  var VP_X = function (i) { return 20 + i * 128; };
  var vpNodes = ids('vai-a-vp-n', 6), vpOuts = ids('vai-a-vp-o', 6), vpWires = ids('vai-a-vp-w', 5);
  var vpOut = function (a, i, tn, html) { a.show('vai-a-vp-o' + i); tone(a, 'vai-a-vp-o' + i, tn); a.text('vai-a-vp-o' + i + 't', html); };
  /* outputs of one full turn (stage, tone, html) */
  var vpTurn = function (a, act, heard, tn) {
    vpOut(a, 0, 'gray', '“…for <b>fourteen</b> at seven”');
    vpOut(a, 1, 'green', '<span class="vai-a-lv">' + VP_LEVELS.map(function (v) { return '<i class="' + (v ? 'vai-a-on' : '') + '"></i>'; }).join('') + '</span>3 quiet → done');
    vpOut(a, 2, tn, '“' + heard + '”');
    vpOut(a, 3, tn, '<code>' + vpJson(act) + '</code>');
    vpOut(a, 4, tn, '“Booked: ' + act.people + ' people.”');
    vpOut(a, 5, tn, '🔊 plays reply');
  };
  var vpBook = function (a, r, tn, html) { a.show('vai-a-vp-b' + r); tone(a, 'vai-a-vp-b' + r, tn); a.text('vai-a-vp-b' + r + 't', html); };

  S.push({
    level: 'mid', id: 'voice-pipeline', title: 'The Voice Agent Pipeline', pillar: 'Architecture', file: 'agent.py',
    tag: 'Most voice agents are a <b>cascade</b>: detect the end of speech, transcribe it, let an LLM decide, then speak the reply. Each stage trusts the one before it — including its mistakes.',
    code: [
      'BOOKINGS = []',
      'def vad(levels, need=3):  # turn over?',
      '    return levels[-need:] == [0] * need',
      'def stt(audio):           # stand-in',
      '    return audio["heard"]',
      'def llm(text):            # stand-in',
      '    n = [w for w in text.split()',
      '         if w.isdigit()]',
      '    return {"people": int(n[0]), "at": n[1]}',
      'def tts(text):            # stand-in',
      '    return "<audio> " + text',
      'def turn(audio):',
      '    if not vad(audio["levels"]):',
      '        return None       # still talking',
      '    act = llm(stt(audio)) # ears -> brain',
      '    BOOKINGS.append(act)  # hands',
      '    say = f"Booked: {act[\'people\']} people."',
      '    return tts(say)       # mouth',
      'ok = {"levels": [1, 1, 0, 0, 0],',
      '      "heard": "table for 14 at 7"}',
      'print(turn(ok))',
      'bad = dict(ok, heard="table for 40 at 7")',
      'print(turn(bad))          # sure & wrong',
      'def confirm(act):         # the fix',
      '    return f"{act[\'people\']} people, right?"'
    ].join('\n'),
    html: svg(range(5).map(function (i) {
      return wire('vai-a-vp-w' + i, 'M' + (VP_X(i) + 114) + ',61 L' + (VP_X(i + 1) - 2) + ',61');
    }).join('')) +
      VP_NODES.map(function (n, i) {
        return I('vai-a-vp-n' + i, VP_X(i), 30, '<div class="vai-a-nt"><span class="vai-a-ic">' + n.ic + '</span><b>' + n.t + '</b></div>' +
          '<div class="vai-a-nv">' + n.v + '</div>', { w: 112, h: 62, cls: 'vai-a-node ' + (i === 3 ? 'purple' : 'blue') + ' hidden' });
      }).join('') +
      range(6).map(function (i) {
        return I('vai-a-vp-o' + i, VP_X(i), 104, '<span id="vai-a-vp-o' + i + 't">–</span>', { w: 112, h: 70, cls: 'vai-a-out gray hidden' });
      }).join('') +
      I('vai-a-vp-who', 20, 190, '<div class="hd">caller · Bistro Kumo line</div><div class="vai-a-say" id="vai-a-vp-wt">–</div>',
        { w: 360, cls: 'card blue hidden' }) +
      I('vai-a-vp-bk', 404, 190, '<div class="hd">bookings (the tool)</div>' + range(2).map(function (r) {
        return '<div class="vai-a-brow gray hidden" id="vai-a-vp-b' + r + '"><span id="vai-a-vp-b' + r + 't">–</span></div>';
      }).join(''), { w: 376, cls: 'card purple hidden' }) +
      note('vai-a-vp-note', 20, 306, 760, 'red') +
      I('vai-a-vp-cmp', 20, 190, '<div class="vai-a-cmp">' +
        '<div class="vai-a-col blue"><div class="hd">cascade: VAD → STT → LLM → TTS</div><ul>' +
        '<li>✓ text in the middle: log it, test it, add guardrails</li><li>✓ swap any part (a better STT, a cheaper LLM)</li>' +
        '<li>✗ each hop adds delay</li><li>✗ tone of voice is lost in the transcript</li></ul></div>' +
        '<div class="vai-a-col purple"><div class="hd">speech-to-speech: one model</div><ul>' +
        '<li>✓ lower delay, hears tone and emotion</li><li>✓ more natural timing</li>' +
        '<li>✗ harder to inspect, test and control</li><li>✗ fewer choices of model and voice</li></ul></div></div>',
        { w: 760, cls: 'hidden' }) +
      moral('vai-a-vp-moral', 398, 'Ears → brain → mouth: and errors flow downstream, so confirm what matters'),
    steps: [
      { line: [11, 12, 14, 15, 17], say: 'A booking line for the restaurant <b>Bistro Kumo</b>. The agent is a chain: <b>VAD</b> (is the caller done?), <b>STT</b>, an <b>LLM</b>, then <b>TTS</b> back to the speaker.', run: function (a) {
        vpNodes.forEach(function (id, i) { a.later(i * 140, function () { a.show(id); }); });
        a.later(800, function () { a.draw(vpWires); });
      }, wait: 3200 },
      { line: [0, 1, 2, 12, 13, 18], say: 'The caller speaks. The <b>VAD</b> watches loudness per frame: after <b>3 quiet frames</b> in a row it decides the turn is over. Until then, <code>turn()</code> waits.', run: function (a) {
        a.show(vpNodes); a.draw(vpWires);
        a.show('vai-a-vp-who'); a.set('vai-a-vp-wt', '“A table for <b>fourteen</b> at seven, please.”');
        vpOut(a, 0, 'gray', '“…for <b>fourteen</b> at seven”');
        a.send('vai-a-vp-n0', 'vai-a-vp-n1', 'audio');
        a.later(500, function () { vpOut(a, 1, 'green', '<span class="vai-a-lv">' + VP_LEVELS.map(function (v) { return '<i class="' + (v ? 'vai-a-on' : '') + '"></i>'; }).join('') + '</span>3 quiet → done'); });
      }, wait: 3200 },
      { line: [3, 4, 14, 19], say: 'STT turns the audio into text: <b>“table for 14 at 7”</b>. From here on, nobody hears the audio again — only this text.', run: function (a) {
        a.send('vai-a-vp-n1', 'vai-a-vp-n2', 'audio');
        a.later(400, function () { vpOut(a, 2, 'blue', '“' + VP_OK + '”'); });
      }, wait: 3000 },
      { line: [5, 6, 7, 8, 14], say: 'The LLM reads the text and fills an <b>action</b>: <code>' + vpJson(VP_A1) + '</code>.', run: function (a) {
        vpOut(a, 2, 'blue', '“' + VP_OK + '”');
        a.send('vai-a-vp-n2', 'vai-a-vp-n3', 'text');
        a.later(400, function () { vpOut(a, 3, 'blue', '<code>' + vpJson(VP_A1) + '</code>'); });
      }, wait: 3000 },
      { line: [9, 10, 15, 16, 17, 20], say: 'The booking tool saves it, and TTS speaks the reply: <b>“Booked: 14 people.”</b> One full turn.', run: function (a) {
        vpTurn(a, VP_A1, VP_OK, 'blue');
        a.show('vai-a-vp-bk'); vpBook(a, 0, 'green', '✓ ' + VP_A1.people + ' people at ' + VP_A1.at + ' pm');
        a.send('vai-a-vp-n3', 'vai-a-vp-n4', 'reply');
        a.later(400, function () { a.send('vai-a-vp-n4', 'vai-a-vp-n5', 'audio'); });
      }, wait: 3200 },
      { line: [21, 22], say: 'Another caller says the same words, but on a noisy line STT hears <b>“40”</b>. The LLM is just as sure, and books <b>40 people</b>.', run: function (a) {
        vpTurn(a, VP_A2, VP_BAD, 'red');
        a.show('vai-a-vp-bk'); vpBook(a, 0, 'green', '✓ ' + VP_A1.people + ' people at ' + VP_A1.at + ' pm');
        vpBook(a, 1, 'red', '✗ ' + VP_A2.people + ' people at ' + VP_A2.at + ' pm — wrong');
        a.add('vai-a-vp-o2', 'shake');
        a.show('vai-a-vp-note'); tone(a, 'vai-a-vp-note', 'red');
        a.text('vai-a-vp-notet', '<b>Errors flow downstream.</b> The LLM only sees text, so it cannot notice the mishearing. “Fourteen” and “forty” are a classic confusion.');
      }, wait: 3600 },
      { line: [23, 24], say: 'The fix: <b>confirm</b> the details that matter — numbers, names, dates — before acting. The agent asks <b>“40 people, right?”</b> and the caller corrects it.', run: function (a) {
        a.rm('vai-a-vp-o2', 'shake');
        vpTurn(a, VP_A2, VP_BAD, 'red');
        vpOut(a, 4, 'amber', '“' + VP_A2.people + ' people, right?”');
        a.show('vai-a-vp-bk'); vpBook(a, 0, 'green', '✓ ' + VP_A1.people + ' people at ' + VP_A1.at + ' pm');
        vpBook(a, 1, 'amber', '⏸ ' + VP_A2.people + '? → on hold until confirmed');
        a.set('vai-a-vp-wt', '“No — <b>fourteen</b>. One four.”');
        a.show('vai-a-vp-note'); tone(a, 'vai-a-vp-note', 'green');
        a.text('vai-a-vp-notet', 'Confirm when STT confidence is low <b>or</b> the action is costly. Read numbers back digit by digit (“one four”).');
      }, wait: 3600 },
      { line: [11], say: 'This chain is a <b>cascade</b>. Newer <b>speech-to-speech</b> models hear and answer in one step. Each design has trade-offs.', run: function (a) {
        a.hide('vai-a-vp-who vai-a-vp-bk vai-a-vp-note');
        a.show('vai-a-vp-cmp');
      }, wait: 3800 },
      { line: [14, 23], say: 'Whatever the design: know which stage made a mistake, and confirm what is expensive to get wrong.', run: function (a) {
        a.show('vai-a-vp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Latency budgets & streaming ======================= */
  var LB_BUDGET = 1000;
  var LB_ROWS = ['vad', 'stt', 'llm', 'tts', 'net'];
  var LB_LABEL = ['wait for silence', 'speech → text', 'LLM reply', 'text → speech', 'network'];
  var LB_BATCH = [500, 600, 1500, 900, 100];
  var LB_STREAM = [500, 100, 350, 150, 100];
  var LB_TUNED = [300, 100, 350, 150, 80];
  var LB_RUNS = [940, 980, 1010, 960, 2300, 970, 950, 990, 1000, 930];
  var lbSorted = LB_RUNS.slice().sort(function (x, y) { return x - y; });
  var LB_MEDIAN = (lbSorted[4] + lbSorted[5]) / 2, LB_MAX = lbSorted[9], LB_MEAN = sum(LB_RUNS) / LB_RUNS.length;
  var LB_OVER = LB_RUNS.filter(function (v) { return v > LB_BUDGET; }).length;
  if (sum(LB_BATCH) !== 3600 || sum(LB_STREAM) !== 1200 || sum(LB_TUNED) !== 980 || LB_MEDIAN !== 975 || LB_MAX !== 2300 ||
    LB_MEAN !== 1103 || LB_OVER !== 2) throw new Error('latency-budget: data');
  /* chart: x 150..750 is 0..scale ms */
  var LB_X0 = 150, LB_W = 600, LB_Y = function (r) { return 64 + r * 42; };
  var lbStarts = function (plan) { var t = 0; return plan.map(function (d) { var s = t; t += d; return s; }); };
  var lbBars = ids('vai-a-lb-b', 5), lbGhosts = ['vai-a-lb-g2', 'vai-a-lb-g3'];
  /* place bars for a plan on a time scale; ghosts: [start, end] for llm / tts continuation (or null) */
  var lbPlace = function (a, plan, scale, ghosts) {
    var st = lbStarts(plan);
    plan.forEach(function (d, r) {
      var id = 'vai-a-lb-b' + r;
      a.show(id);
      a.css(id, 'left', (LB_X0 + st[r] / scale * LB_W).toFixed(1) + 'px');
      a.css(id, 'width', Math.max(30, d / scale * LB_W).toFixed(1) + 'px');
      a.text(id + 't', String(d));
    });
    lbGhosts.forEach(function (id, k) {
      var g = ghosts && ghosts[k];
      if (!g) { a.hide(id); return; }
      var x1 = Math.min(g[1], scale);
      a.show(id);
      a.css(id, 'left', (LB_X0 + g[0] / scale * LB_W).toFixed(1) + 'px');
      a.css(id, 'width', ((x1 - g[0]) / scale * LB_W).toFixed(1) + 'px');
    });
    range(5).forEach(function (k) { a.text('vai-a-lb-t' + k, comma(scale * k / 4)); });
    a.css('vai-a-lb-bud', 'left', (LB_X0 + LB_BUDGET / scale * LB_W - 1).toFixed(1) + 'px');
    a.css('vai-a-lb-budl', 'left', (LB_X0 + LB_BUDGET / scale * LB_W - 60).toFixed(1) + 'px');
  };
  var lbTotal = function (a, plan, tn) {
    a.show('vai-a-lb-tot'); tone(a, 'vai-a-lb-tot', tn);
    a.set('vai-a-lb-totv', comma(sum(plan)) + ' ms');
  };
  var LB_GHOST = [[950, 2100], [1100, 2400]];

  S.push({
    level: 'mid', id: 'latency-budget', title: 'Latency Budgets & Streaming', pillar: 'Latency', file: 'latency.py',
    tag: 'In a voice call, silence feels broken after about a second. Add up every stage from <b>end of speech</b> to <b>first sound</b>, then use <b>streaming</b> so stages overlap instead of queueing.',
    code: [
      'import statistics as st',
      'BUDGET = 1000            # ms to 1st sound',
      'batch = {"vad": 500,     # wait for quiet',
      '         "stt": 600,     # whole clip',
      '         "llm": 1500,    # whole reply',
      '         "tts": 900,     # whole audio',
      '         "net": 100}',
      'total = lambda s: sum(s.values())',
      'print(total(batch))      # 3600',
      'stream = dict(batch, stt=100,  # partials',
      '              llm=350,   # first sentence',
      '              tts=150)   # first chunk',
      'print(total(stream))     # 1200',
      'stream["vad"] = 300      # shorter wait',
      'stream["net"] = 80       # nearer region',
      'print(total(stream))     # 980',
      'print(total(stream) <= BUDGET)  # True',
      'runs = [940, 980, 1010, 960, 2300,',
      '        970, 950, 990, 1000, 930]',
      'print(st.median(runs), max(runs))',
      '# 975.0 2300 -> watch the slow tail'
    ].join('\n'),
    html: svg() +
      I('vai-a-lb-cap', 20, 12, 'budget: <b>' + comma(LB_BUDGET) + ' ms</b> from “caller stops” to “first sound”', { cls: 'chip blue hidden' }) +
      I('vai-a-lb-tot', 530, 6, '<span>first sound at</span><b id="vai-a-lb-totv">–</b>', { w: 220, cls: 'vai-a-total gray hidden' }) +
      LB_ROWS.map(function (k, r) {
        return I('vai-a-lb-l' + r, 20, LB_Y(r) + 6, LB_LABEL[r], { w: 122, cls: 'label vai-a-right hidden' });
      }).join('') +
      I('vai-a-lb-axis', LB_X0, 274, '', { w: LB_W, h: 2, cls: 'vai-a-axis hidden' }) +
      range(5).map(function (k) {
        return I('vai-a-lb-k' + k, LB_X0 + k * 150 - 30, 280, '<span id="vai-a-lb-t' + k + '">0</span>', { w: 60, cls: 'vai-a-tick hidden' });
      }).join('') +
      I('vai-a-lb-ms', LB_X0 + LB_W - 20, 296, 'ms', { w: 40, cls: 'vai-a-tick hidden' }) +
      lbGhosts.map(function (id, k) {
        return I(id, LB_X0, LB_Y(k + 2), '', { w: 10, h: 28, cls: 'vai-a-ghost ' + (k ? 'green' : 'purple') + ' hidden' });
      }).join('') +
      lbBars.map(function (id, r) {
        var tn = ['gray', 'blue', 'purple', 'green', 'amber'][r];
        return I(id, LB_X0, LB_Y(r), '<b id="' + id + 't">0</b>', { w: 20, h: 28, cls: 'vai-a-bar ' + tn + ' hidden' });
      }).join('') +
      I('vai-a-lb-bud', LB_X0, 58, '', { w: 2, h: 218, cls: 'vai-a-budget hidden' }) +
      I('vai-a-lb-budl', LB_X0, 44, 'budget', { w: 120, cls: 'vai-a-budl hidden' }) +
      note('vai-a-lb-note', 20, 312, 456, 'amber') +
      I('vai-a-lb-tail', 488, 304, '<div class="hd">10 real turns (ms)</div><div class="vai-a-runs">' +
        LB_RUNS.map(function (v) {
          return '<i class="' + (v > LB_BUDGET ? 'red' : 'green') + '" style="height:' + Math.round(v / LB_MAX * 40) + 'px"></i>';
        }).join('') + '</div><div class="vai-a-msmall">median <b>' + LB_MEDIAN + '</b> · mean <b>' + comma(LB_MEAN) + '</b> · worst <b>' + comma(LB_MAX) + '</b></div>',
        { w: 292, cls: 'card gray hidden' }) +
      moral('vai-a-lb-moral', 398, 'Budget the gap after the caller stops, then stream so stages overlap'),
    steps: [
      { line: [1], say: 'Callers judge the <b>gap</b> after they stop talking. In conversation people usually reply within a fraction of a second, so many teams aim for first sound within about <b>1 second</b>.', run: function (a) {
        a.show('vai-a-lb-cap vai-a-lb-axis vai-a-lb-ms vai-a-lb-bud vai-a-lb-budl');
        a.show(ids('vai-a-lb-l', 5)); a.show(ids('vai-a-lb-k', 5));
        lbPlace(a, LB_BATCH, 3600, null); a.hide(lbBars);
      }, wait: 3200 },
      { line: [2, 3, 4, 5, 6, 7, 8], say: 'The simple way: each stage waits for the one before to <b>finish</b>. Wait for silence, transcribe the clip, write the whole reply, synthesise all of it: <b>3,600 ms</b>.', run: function (a) {
        lbPlace(a, LB_BATCH, 3600, null);
        a.hide(lbBars);
        lbBars.forEach(function (id, r) { a.later(r * 250, function () { a.show(id); }); });
        a.later(1300, function () { lbTotal(a, LB_BATCH, 'red'); });
      }, wait: 3400 },
      { line: [4, 5], say: 'The worst part: TTS waits for the LLM’s <b>whole</b> reply, and the caller waits for TTS’s <b>whole</b> audio — 2.4 s of the total.', run: function (a) {
        lbPlace(a, LB_BATCH, 3600, null); lbTotal(a, LB_BATCH, 'red');
        a.add('vai-a-lb-b2 vai-a-lb-b3', 'glow');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'red');
        a.text('vai-a-lb-notet', 'Batch = every stage is a queue. Nothing reaches the caller until the slowest stage is completely done.');
      }, wait: 3200 },
      { line: [9], say: '<b>Streaming STT</b> transcribes <b>while</b> the caller is still talking. When they stop, only the last bit is left: <b>100 ms</b> instead of 600.', run: function (a) {
        a.rm('vai-a-lb-b2 vai-a-lb-b3', 'glow');
        lbPlace(a, [500, 100, 1500, 900, 100], 3600, null);
        lbTotal(a, [500, 100, 1500, 900, 100], 'red');
        a.flash('vai-a-lb-b1', 'pulse');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'blue');
        a.text('vai-a-lb-notet', 'Partial transcripts arrive every few hundred ms during speech. At the end, the recogniser only finalises the last words.');
      }, wait: 3200 },
      { line: [10, 11], say: 'The LLM <b>streams</b> tokens. As soon as the first <b>sentence</b> is done (350 ms), TTS starts, and its first audio chunk is ready in <b>150 ms</b>. The rest keeps streaming while the caller listens.', run: function (a) {
        lbPlace(a, LB_STREAM, 3600, LB_GHOST);
        lbTotal(a, LB_STREAM, 'amber');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'blue');
        a.text('vai-a-lb-notet', 'Dashed bars: the rest of the reply is written and spoken <b>during</b> playback, so it no longer adds to the gap.');
      }, wait: 3600 },
      { line: [12], say: 'Zoom in: first sound now at <b>1,200 ms</b>. Three times faster — but still <b>200 ms</b> over budget.', run: function (a) {
        lbPlace(a, LB_STREAM, 1500, LB_GHOST);
        lbTotal(a, LB_STREAM, 'amber');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'amber');
        a.text('vai-a-lb-notet', 'The biggest item left is the <b>wait for silence</b> itself: 500 ms of doing nothing.');
      }, wait: 3200 },
      { line: [13, 14, 15, 16], say: 'Wait <b>300 ms</b> of silence instead of 500, and serve from a nearer region (80 ms). First sound at <b>980 ms</b> — inside the budget.', run: function (a) {
        lbPlace(a, LB_TUNED, 1500, [[750, 1500], [900, 1500]]);
        lbTotal(a, LB_TUNED, 'green');
        a.flash('vai-a-lb-b0', 'pulse');
        a.show('vai-a-lb-note'); tone(a, 'vai-a-lb-note', 'amber');
        a.text('vai-a-lb-notet', 'Careful: a shorter silence wait can <b>cut people off</b> when they pause to think. The next lesson handles that trade-off.');
      }, wait: 3600 },
      { line: [17, 18, 19, 20], say: 'One average hides the pain. Over 10 real turns the median is <b>975 ms</b>, but one turn took <b>2,300 ms</b>. Track p90/p95 per stage, not just the mean.', run: function (a) {
        lbPlace(a, LB_TUNED, 1500, [[750, 1500], [900, 1500]]); lbTotal(a, LB_TUNED, 'green');
        a.show('vai-a-lb-note vai-a-lb-tail'); tone(a, 'vai-a-lb-note', 'gray');
        a.text('vai-a-lb-notet', 'Callers remember the slow turn. ' + LB_OVER + ' of 10 turns missed the budget; log each stage’s time to find out why.');
      }, wait: 3800 },
      { line: [1, 9, 13], say: 'Measure from the end of speech to first sound, stream every stage, and watch the slow tail.', run: function (a) {
        a.hide('vai-a-lb-note');
        a.show('vai-a-lb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Turn-taking & barge-in ======================= */
  var TT_E = [0.02, 0.30, 0.42, 0.38, 0.35, 0.05, 0.04, 0.03, 0.04, 0.33, 0.40, 0.45,
    0.37, 0.31, 0.03, 0.02, 0.02, 0.03, 0.02, 0.02, 0.02, 0.03, 0.02, 0.02];
  var TT_TH = 0.1;
  /* end_of_turn with a wait that may depend on which pause we are in (seg = speech segments heard so far) */
  var ttEnd = function (waitFor) {
    var heard = false, quiet = 0, seg = 0, prevSpeech = false;
    for (var i = 0; i < TT_E.length; i++) {
      var sp = TT_E[i] > TT_TH;
      if (sp) { if (!prevSpeech) seg++; heard = true; quiet = 0; }
      else if (heard) { quiet++; if (quiet === waitFor(seg)) return i; }
      prevSpeech = sp;
    }
    return null;
  };
  var TT_END3 = ttEnd(function () { return 3; });
  var TT_END6 = ttEnd(function () { return 6; });
  var TT_ENDS = ttEnd(function (seg) { return seg === 1 ? 8 : 3; });   /* "I'd like to" looks unfinished */
  var TT_REPLY = ['Sure,', 'for', 'how', 'many', 'people', 'and', 'what', 'time?'];
  var TT_MIC = [0.02, 0.25, 0.03, 0.02, 0.36, 0.41, 0.40, 0.02];
  var ttSpeak = function (need) {
    var run = 0, runs = [];
    for (var k = 0; k < TT_REPLY.length; k++) {
      run = TT_MIC[k] > TT_TH ? run + 1 : 0; runs.push(run);
      if (run === need) return { stop: k, runs: runs };
    }
    return { stop: null, runs: runs };
  };
  var TT_SP = ttSpeak(2), TT_SP1 = ttSpeak(1);
  var TT_SAID = TT_REPLY.slice(0, TT_SP.stop).join(' ');
  if (TT_E.length !== 24 || TT_END3 !== 7 || TT_END6 !== 19 || TT_ENDS !== 16 || TT_SP.stop !== 5 || TT_SP1.stop !== 1 ||
    TT_SAID !== 'Sure, for how many people') throw new Error('turn-taking: data');

  var TT_X0 = 70, TT_CW = 28, TT_BASE = 236, TT_K = 300;
  var ttBars = ids('vai-a-tt-e', TT_E.length), ttFlags = ids('vai-a-tt-f', TT_E.length);
  var ttWords = ids('vai-a-tt-w', TT_REPLY.length), ttMic = ids('vai-a-tt-m', TT_MIC.length), ttRuns = ids('vai-a-tt-r', TT_MIC.length);
  var TB_X0 = 70, TB_CW = 84, TB_BASE = 236, TB_K = 250;
  var ttPartA = ttBars.concat(ttFlags, ['vai-a-tt-th', 'vai-a-tt-thl', 'vai-a-tt-s0', 'vai-a-tt-s1', 'vai-a-tt-end', 'vai-a-tt-endl',
    'vai-a-tt-x0', 'vai-a-tt-x1', 'vai-a-tt-x2', 'vai-a-tt-res', 'vai-a-tt-heard']);
  var ttPartB = ttWords.concat(ttMic, ttRuns, ['vai-a-tt-lb', 'vai-a-tt-lm', 'vai-a-tt-th2', 'vai-a-tt-stop', 'vai-a-tt-c0', 'vai-a-tt-c1']);
  /* mark the counted quiet frames and the end marker */
  var ttMark = function (a, from, to, end, tn) {
    a.rm(ttBars, 'vai-a-wait');
    for (var i = from; i <= to; i++) a.add('vai-a-tt-e' + i, 'vai-a-wait');
    tone(a, ttBars.filter(function (id, i) { return TT_E[i] <= TT_TH; }), 'gray');
    a.show('vai-a-tt-end vai-a-tt-endl'); tone(a, 'vai-a-tt-end vai-a-tt-endl', tn);
    a.css('vai-a-tt-end', 'left', (TT_X0 + (end + 1) * TT_CW - 1) + 'px');
    a.css('vai-a-tt-endl', 'left', (TT_X0 + (end + 1) * TT_CW - 60) + 'px');
  };
  var ttResult = function (a, tn, head, body, heard) {
    a.show('vai-a-tt-res vai-a-tt-heard'); tone(a, 'vai-a-tt-res', tn);
    a.text('vai-a-tt-rh', head); a.text('vai-a-tt-rt', body);
    a.text('vai-a-tt-ht', heard);
  };
  var ttRunsShow = function (a, upto) {
    ttRuns.forEach(function (id, k) {
      if (k <= upto) { a.show(id); a.text(id, 'run ' + TT_SP.runs[k]); } else a.hide(id);
    });
  };

  S.push({
    level: 'mid', id: 'turn-taking', title: 'Turn-Taking & Barge-In', pillar: 'Conversation', file: 'turns.py',
    tag: 'When has the caller <b>finished</b>, and what if they <b>interrupt</b>? Endpointing waits for silence without cutting people off; barge-in stops the bot the moment the caller really talks.',
    code: [
      'E = [.02, .30, .42, .38, .35, .05,',
      '     .04, .03, .04, .33, .40, .45,',
      '     .37, .31, .03, .02, .02, .03,',
      '     .02, .02, .02, .03, .02, .02]',
      'TH = 0.1                  # speech level',
      'def end_of_turn(E, wait):  # in frames',
      '    heard, quiet = False, 0',
      '    for i, e in enumerate(E):',
      '        if e > TH:',
      '            heard, quiet = True, 0',
      '        elif heard:',
      '            quiet += 1',
      '            if quiet == wait:',
      '                return i',
      'print([end_of_turn(E, w) for w in (3, 6)])',
      'def pick_wait(text):      # looks done?',
      '    return 3 if text.endswith(".") else 8',
      'def speak(words, mic, need=2):',
      '    run = 0',
      '    for k, w in enumerate(words):',
      '        run = run + 1 if mic[k] > TH else 0',
      '        if run == need:   # real barge-in',
      '            return words[:k]  # stop TTS',
      '    return words',
      'history = [" ".join(speak(REPLY, MIC))]'
    ].join('\n'),
    html: svg() +
      I('vai-a-tt-cap', 20, 10, '<span id="vai-a-tt-ct">–</span>', { cls: 'chip blue hidden' }) +
      /* part A: endpointing */
      I('vai-a-tt-s0', TT_X0 + 1 * TT_CW, 52, '“I’d like to…”', { w: 4 * TT_CW, cls: 'vai-a-seg hidden' }) +
      I('vai-a-tt-s1', TT_X0 + 9 * TT_CW, 52, '“…book a table.”', { w: 5 * TT_CW, cls: 'vai-a-seg hidden' }) +
      ttBars.map(function (id, i) {
        var h = Math.round(TT_E[i] * TT_K);
        return I(id, TT_X0 + i * TT_CW + 3, TT_BASE - h, '', { w: TT_CW - 6, h: h, cls: 'vai-a-ebar blue hidden' });
      }).join('') +
      ttFlags.map(function (id, i) {
        return I(id, TT_X0 + i * TT_CW + 3, TT_BASE + 5, '', { w: TT_CW - 6, h: 9, cls: 'vai-a-flag gray hidden' });
      }).join('') +
      I('vai-a-tt-th', TT_X0, TT_BASE - Math.round(TT_TH * TT_K), '', { w: TT_E.length * TT_CW, h: 2, cls: 'vai-a-th hidden' }) +
      I('vai-a-tt-thl', TT_X0 + TT_E.length * TT_CW - 80, TT_BASE - Math.round(TT_TH * TT_K) - 18, 'TH = 0.1', { w: 80, cls: 'vai-a-thl hidden' }) +
      [0, 10, 20].map(function (f, k) {
        return I('vai-a-tt-x' + k, TT_X0 + f * TT_CW - 20, TT_BASE + 18, (f / 10) + ' s', { w: 40, cls: 'vai-a-tick hidden' });
      }).join('') +
      I('vai-a-tt-end', TT_X0, 74, '', { w: 3, h: 180, cls: 'vai-a-endm red hidden' }) +
      I('vai-a-tt-endl', TT_X0, 80, 'turn ends', { w: 120, cls: 'vai-a-endl red hidden' }) +
      I('vai-a-tt-res', 20, 282, '<div class="hd" id="vai-a-tt-rh">–</div><div class="vai-a-mtxt" id="vai-a-tt-rt">–</div>', { w: 470, cls: 'card gray hidden' }) +
      I('vai-a-tt-heard', 510, 282, '<div class="hd">bot heard</div><div class="vai-a-mtxt" id="vai-a-tt-ht">–</div>', { w: 270, cls: 'card blue hidden' }) +
      /* part B: barge-in */
      I('vai-a-tt-lb', 14, 64, 'bot says', { w: 52, cls: 'label hidden' }) +
      I('vai-a-tt-lm', 14, 190, 'caller mic', { w: 52, cls: 'label vai-a-wrap hidden' }) +
      ttWords.map(function (id, k) {
        return I(id, TB_X0 + k * TB_CW + 3, 56, TT_REPLY[k], { w: TB_CW - 6, h: 34, cls: 'vai-a-word2 purple hidden' });
      }).join('') +
      ttMic.map(function (id, k) {
        var h = Math.round(TT_MIC[k] * TB_K);
        return I(id, TB_X0 + k * TB_CW + 22, TB_BASE - h, '', { w: TB_CW - 44, h: h, cls: 'vai-a-ebar ' + (TT_MIC[k] > TT_TH ? 'blue' : 'gray') + ' hidden' });
      }).join('') +
      ttRuns.map(function (id, k) {
        return I(id, TB_X0 + k * TB_CW, TB_BASE + 6, 'run 0', { w: TB_CW, cls: 'vai-a-tick hidden' });
      }).join('') +
      I('vai-a-tt-th2', TB_X0, TB_BASE - Math.round(TT_TH * TB_K), '', { w: TT_REPLY.length * TB_CW, h: 2, cls: 'vai-a-th hidden' }) +
      I('vai-a-tt-stop', TB_X0 + TT_SP.stop * TB_CW - 1, 46, '', { w: 3, h: 214, cls: 'vai-a-endm red hidden' }) +
      I('vai-a-tt-c0', TB_X0 + 1 * TB_CW + 4, 102, 'caller: “mm-hm”', { w: TB_CW + 30, cls: 'vai-a-seg hidden' }) +
      I('vai-a-tt-c1', TB_X0 + 4 * TB_CW + 4, 102, 'caller: “Just two of us…”', { w: 2 * TB_CW + 40, cls: 'vai-a-seg hidden' }) +
      I('vai-a-tt-hist', 20, 282, '<div class="hd">history sent to the LLM next turn</div><div class="vai-a-mtxt" id="vai-a-tt-hit">–</div>', { w: 470, cls: 'card green hidden' }) +
      note('vai-a-tt-note', 510, 282, 270, 'amber') +
      moral('vai-a-tt-moral', 398, 'Wait long enough to be polite, stop fast enough to be respectful'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A caller says “I’d like to… book a table.” with a thinking pause in the middle. Here is the loudness of each <b>100 ms</b> frame.', run: function (a) {
        a.hide(ttPartB.concat(['vai-a-tt-hist', 'vai-a-tt-note']));
        a.show('vai-a-tt-cap'); a.text('vai-a-tt-ct', '1 frame = <b>100 ms</b> here (real VADs use 10–30 ms frames)');
        a.show(ttBars); a.show('vai-a-tt-x0 vai-a-tt-x1 vai-a-tt-x2');
      }, wait: 3000 },
      { line: [4, 7, 8, 9], say: 'Frames louder than <b>TH = 0.1</b> count as speech (green). That is a simple <b>voice activity detector</b> (VAD).', run: function (a) {
        a.show(ttBars); a.show('vai-a-tt-th vai-a-tt-thl vai-a-tt-s0 vai-a-tt-s1');
        a.show(ttFlags);
        ttFlags.forEach(function (id, i) { tone(a, id, TT_E[i] > TT_TH ? 'green' : 'gray'); });
        ttBars.forEach(function (id, i) { tone(a, id, TT_E[i] > TT_TH ? 'blue' : 'gray'); });
      }, wait: 3000 },
      { line: [5, 10, 11, 12, 13, 14], say: 'Rule: the turn ends after <b>3 quiet frames</b> (300 ms). It fires at frame <b>' + TT_END3 + '</b> — in the middle of the thinking pause. The bot jumps in.', run: function (a) {
        ttMark(a, 5, TT_END3, TT_END3, 'red');
        ttResult(a, 'red', 'wait = 3 frames → ends at frame ' + TT_END3, '✗ Cut off. The bot answers half a sentence: “Sorry, like to what?”', '“I’d like to”');
      }, wait: 3400 },
      { line: [12, 14], say: 'Wait <b>6 frames</b> instead: the pause no longer ends the turn, and it ends at frame <b>' + TT_END6 + '</b>. But every reply now starts with <b>600 ms</b> of dead air.', run: function (a) {
        ttMark(a, 14, TT_END6, TT_END6, 'amber');
        ttResult(a, 'amber', 'wait = 6 frames → ends at frame ' + TT_END6, '✓ Whole sentence, but 600 ms of waiting is added to every turn — over half of a 1 s budget.', '“I’d like to book a table.”');
      }, wait: 3400 },
      { line: [15, 16], say: 'Smarter: also look at the <b>words</b>. “I’d like to” sounds unfinished, so wait longer; “…book a table.” sounds done, so 3 frames is enough. Ends at frame <b>' + TT_ENDS + '</b>.', run: function (a) {
        ttMark(a, 14, TT_ENDS, TT_ENDS, 'green');
        ttResult(a, 'green', 'semantic endpointing → ends at frame ' + TT_ENDS, '✓ Pause kept (wait 8 after “like to”), quick end (wait 3 after “table.”).', '“I’d like to book a table.”');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'Now the other direction. The bot is speaking its reply, word by word, while the caller’s mic keeps listening. This is <b>barge-in</b>.', run: function (a) {
        a.hide(ttPartA);
        a.text('vai-a-tt-ct', 'the bot speaks · the caller’s mic is still on');
        a.show('vai-a-tt-lb vai-a-tt-lm vai-a-tt-th2');
        a.show(ttWords); a.rm(ttWords, 'vai-a-cut vai-a-now'); a.show(ttMic); a.hide('vai-a-tt-c0 vai-a-tt-c1');
        ttRunsShow(a, -1);
      }, wait: 3200 },
      { line: [20], say: 'During “for”, the caller says “mm-hm”. One loud frame: <b>run = 1</b>. That is a <b>backchannel</b> (“I’m listening”), not an interruption — keep talking.', run: function (a) {
        a.rm(ttWords, 'vai-a-cut vai-a-now'); ttRunsShow(a, 3);
        a.add('vai-a-tt-w1', 'vai-a-now'); a.show('vai-a-tt-c0'); a.hide('vai-a-tt-c1');
        a.show('vai-a-tt-note'); tone(a, 'vai-a-tt-note', 'green');
        a.text('vai-a-tt-notet', '“mm-hm”, “okay”, “right” while the bot talks usually mean <b>go on</b>. Stopping for them feels jumpy.');
      }, wait: 3400 },
      { line: [20, 21, 22], say: 'At “people” the caller really starts talking: <b>2 loud frames</b> in a row. Barge-in! TTS stops at once; “and what time?” is never played.', run: function (a) {
        a.rm('vai-a-tt-w1', 'vai-a-now'); ttRunsShow(a, TT_SP.stop);
        a.show('vai-a-tt-stop vai-a-tt-c0 vai-a-tt-c1');
        for (var k = TT_SP.stop; k < TT_REPLY.length; k++) a.add('vai-a-tt-w' + k, 'vai-a-cut');
        a.show('vai-a-tt-note'); tone(a, 'vai-a-tt-note', 'amber');
        a.text('vai-a-tt-notet', 'The mic also hears the bot’s own voice. <b>Echo cancellation</b> removes it first, or the bot would interrupt itself.');
      }, wait: 3600 },
      { line: [22, 24], say: 'Save only what the caller <b>actually heard</b> in the history. Otherwise the LLM thinks it already asked for the time.', run: function (a) {
        a.show('vai-a-tt-stop'); ttRunsShow(a, TT_SP.stop);
        for (var k = TT_SP.stop; k < TT_REPLY.length; k++) a.add('vai-a-tt-w' + k, 'vai-a-cut');
        a.show('vai-a-tt-hist'); a.set('vai-a-tt-hit', 'bot: “<b>' + TT_SAID + '</b>” <i>(interrupted)</i>');
      }, wait: 3400 },
      { line: [5, 15, 17], say: 'Endpointing and barge-in decide how human a voice agent feels — more than any single model.', run: function (a) {
        a.hide('vai-a-tt-note');
        a.show('vai-a-tt-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'voice-pipeline': {
      facts: [
        ['Cascade', 'VAD → streaming STT → LLM (with tools) → TTS. Text sits between every stage'],
        ['Speech-to-speech', 'One model takes audio in and gives audio out; lower delay and keeps tone, but is harder to inspect'],
        ['Transport', 'Browsers and apps usually stream audio over WebRTC or WebSockets; phone calls arrive through a telephony provider at 8 kHz'],
        ['Error compounding', 'If STT gets 1 key word in 20 wrong and the LLM is right 95% of the time, the whole turn is right only about 90% of the time']
      ],
      pitfalls: [
        'Letting the LLM act on numbers, names or money without reading them back to the caller.',
        'Sending markdown, lists or URLs from the LLM straight to TTS — rewrite replies for the ear: short sentences, no symbols.',
        'Logging only the final reply: keep the audio, the transcript, the LLM action and the TTS text per turn so you can find which stage failed.'
      ],
      uses: [
        'Restaurant and clinic bookings, order status, appointment reminders.',
        'Call-centre front doors that collect details before a human takes over.',
        'In-car and hands-free assistants where screens are not an option.'
      ],
      interview: [
        { q: 'Cascade or speech-to-speech: how would you choose?', a: 'Cascade when you need control: logs, testing, guardrails, tool calls and swappable parts. Speech-to-speech when natural timing and tone matter most and the task is low-risk. Many products mix them, e.g. speech-to-speech with a text side channel for tools and logging.' },
        { q: 'How do you stop an STT error from causing a wrong action?', a: 'Use STT confidence, confirm costly or uncertain slots (amounts, dates, names), read numbers back digit by digit, and validate actions against business rules (a table for 40 at a 30-seat restaurant is suspicious).' },
        { q: 'What would you log for each turn?', a: 'Timestamps per stage, the audio, the transcript with confidence, the LLM input and action, the TTS text, and whether the caller interrupted. That makes every failure traceable to a stage.' }
      ]
    },

    'latency-budget': {
      facts: [
        ['What to measure', 'Time from the end of the caller’s speech to the first audible sound of the reply — not the full reply time'],
        ['Typical stages', 'Endpoint wait, final STT, LLM time to first sentence, TTS time to first chunk, network both ways'],
        ['Human gap', 'Studies of conversation find typical gaps between turns of a few hundred milliseconds; long silences feel like a dropped call'],
        ['Streaming', 'Every stage passes partial output on (partial transcripts, tokens, audio chunks), so stages overlap']
      ],
      pitfalls: [
        'Measuring the average only: p95 and the worst turns are what callers remember.',
        'Cutting the silence wait to win latency and then cutting callers off — tune it together with turn-taking.',
        'Forgetting cold starts, tool calls and retries: one slow database lookup can blow the whole budget.'
      ],
      uses: [
        'Choosing where to spend effort: the biggest bar in the budget first.',
        'Picking models and regions: a faster, smaller LLM for the first sentence, servers near the callers.',
        'Hiding unavoidable waits with short acknowledgements (“Let me check that.”) spoken immediately.'
      ],
      interview: [
        { q: 'How would you cut a voice agent’s response time from 3 s to under 1 s?', a: 'Measure each stage first. Then stream STT, start TTS on the first LLM sentence, stream audio out, shorten and smarten the endpoint wait, use faster models for the first reply, move compute near users and remove cold starts.' },
        { q: 'Why does sentence-level chunking help TTS?', a: 'TTS needs some context for natural prosody, so it cannot speak token by token; but it does not need the whole reply. A sentence is a good unit: it starts audio early and still sounds natural.' },
        { q: 'Why track p95 instead of the mean?', a: 'A few very slow turns can hide in a good mean, yet each one feels like a broken call. p95 per stage shows how often that happens and which stage causes it.' }
      ]
    },

    'turn-taking': {
      facts: [
        ['VAD', 'Voice activity detection: frame-by-frame speech vs non-speech, from simple energy rules to small neural models'],
        ['Endpointing', 'Deciding the turn is over: a silence timeout, often combined with a model that judges whether the words sound finished'],
        ['Barge-in', 'Stopping TTS when the caller starts speaking, then discarding the unplayed part of the reply'],
        ['Echo cancellation', 'Removes the bot’s own audio from the mic signal so it does not trigger barge-in']
      ],
      pitfalls: [
        'One fixed silence timeout for everyone: slow speakers get cut off, fast ones wait.',
        'Treating every sound as an interruption — coughs, “mm-hm” and background TV stop the bot mid-sentence.',
        'Keeping the full reply in history after a barge-in, so the LLM believes the caller heard things they never heard.'
      ],
      uses: [
        'Phone agents, kiosks and in-car assistants where people talk over the system.',
        'Dictation apps deciding when to stop listening.',
        'Meeting tools detecting who is speaking and when.'
      ],
      interview: [
        { q: 'How do you avoid cutting users off without adding long delays?', a: 'Combine a short silence timeout with a semantic check of the partial transcript: wait longer when the words sound unfinished (“I’d like to…”), end quickly when they sound complete. Tune on real call data.' },
        { q: 'How would you tell a backchannel from a real interruption?', a: 'Require speech to last a minimum time (e.g. a few hundred ms), look at the words (“mm-hm”, “okay”), and use echo cancellation so the bot’s own voice does not count.' },
        { q: 'What must happen to the conversation state after a barge-in?', a: 'Stop TTS and any queued audio, cancel or keep the LLM generation as needed, and store only the part of the reply that was actually played so the next turn has the right context.' }
      ]
    }
  });
})();
