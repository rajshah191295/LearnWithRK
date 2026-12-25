/* Building with AI APIs track: Intermediate lessons (level 'mid'): streaming, structured output,
 * the tool-calling loop, conversation state.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * `client` in the code panels is a generic, provider-neutral stand-in, not a real SDK.
 * Model tiers and prices are fictional example prices. Numbers on stage come from the fixed data below;
 * a check throws if they drift. Every step paints its full end state, so jumping lands on the same
 * picture as playback. Every class and id starts with taiapis-m- (CSS: intermediate.css).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'taiapis-m-note amber hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  /* paint(a, shown): show exactly the listed ids of this lesson, hide the rest */
  var painter = function (all) {
    return function (a, shown) {
      var on = [].concat.apply([], [].concat(shown).map(function (s) { return String(s).split(/\s+/); })).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 1. Streaming responses ======================= */
  /* The answer arrives as 8 text deltas: first after 400 ms, then one every 160 ms; the end event 80 ms later. */
  var ST_CH = ['Your refund', 'for PK-2291', 'was sent on', 'Monday.', 'Banks take', '3–5 days,', 'so expect it', 'by Friday.'];
  /* join chunks: a space after Latin text, none after Japanese (the chunks are translated) */
  var stJoin = function (n) {
    return ST_CH.slice(0, n).reduce(function (t, c) { return t + (t && /[A-Za-z0-9.,]$/.test(t) ? ' ' : '') + c; }, '');
  };
  var ST_TTFT = 400, ST_GAP = 160, ST_END = 80, ST_IN = 412, ST_OUT = 48, ST_CUT = 5;
  var ST_AT = ST_CH.map(function (c, k) { return ST_TTFT + k * ST_GAP; });
  var ST_TOTAL = ST_AT[ST_AT.length - 1] + ST_END;
  if (ST_CH.length !== 8 || ST_TOTAL !== 1600 || ST_AT[0] !== 400 || ST_TTFT / ST_TOTAL !== 0.25 ||
    ST_IN !== 412 || ST_OUT !== 48 || ST_CUT !== 5) throw new Error('streaming: data');
  var ST_N = ST_CH.length + 2;                               /* start, 8 deltas, end */
  var stEv = ids('taiapis-m-st-e', ST_N);
  var ST_ALL = ['taiapis-m-st-app', 'taiapis-m-st-api', 'taiapis-m-st-w', 'taiapis-m-st-out', 'taiapis-m-st-b0', 'taiapis-m-st-b1',
    'taiapis-m-st-use', 'taiapis-m-st-x', 'taiapis-m-st-inc', 'taiapis-m-st-n', 'taiapis-m-st-moral'].concat(stEv);
  var stPaint = painter(ST_ALL);
  var stScreen = function (a, n, tn) {
    a.text('taiapis-m-st-outt', n ? stJoin(n) : '<i>⏳ waiting for the full answer…</i>');
    tone(a, 'taiapis-m-st-out', tn || 'blue');
  };
  /* colour the events: green up to `upto` (index in the lane), `bad` = red from that index on */
  var stLane = function (a, upto, bad) {
    stEv.forEach(function (id, k) {
      a.rm(id, 'dim');
      if (bad !== undefined && k >= bad) { tone(a, id, 'red'); a.add(id, 'dim'); }
      else tone(a, id, k <= upto ? 'green' : 'gray');
    });
  };
  var stBar = function (a, k, ms, tn) {
    a.css('taiapis-m-st-b' + k + 'f', 'width', (100 * ms / ST_TOTAL) + '%');
    tone(a, 'taiapis-m-st-b' + k + 'f', tn);
    a.text('taiapis-m-st-b' + k + 'v', comma(ms) + ' ms');
  };
  var evLabel = function (k) {
    if (k === 0) return '<b>start</b>';
    if (k === ST_N - 1) return '<b>end</b><small>' + ST_TOTAL + '</small>';
    return '<b>Δ' + k + '</b><small>' + ST_AT[k - 1] + '</small>';
  };

  S.push({
    level: 'mid', id: 'streaming', title: 'Streaming Responses', pillar: 'Latency', file: 'stream.py',
    tag: 'With streaming the answer arrives as small <b>events</b>. Users see words after the <b>time to first token</b>, and your code saves the text only after the <b>end</b> event.',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'import time',
      't0 = time.monotonic()',
      'parts, first, reason = [], None, None',
      'stream = client.chat(model="small", messages=msgs,',
      '                     stream=True)   # events, not one reply',
      'for ev in stream:',
      '    if ev.type == "delta":',
      '        if first is None:',
      '            first = time.monotonic() - t0   # 0.40 s',
      '        parts.append(ev.text)',
      '        ui.append(ev.text)                  # show at once',
      '    elif ev.type == "end":',
      '        reason = ev.stop_reason             # "end"',
      '        usage = ev.usage                    # 412 in / 48 out',
      'total = time.monotonic() - t0               # 1.60 s',
      'if reason is None:                          # stream was cut',
      '    ui.mark_incomplete()',
      '    raise StreamCut("retry the whole request")',
      'save("".join(parts))                        # only when complete'
    ].join('\n'),
    html: svg(wire('taiapis-m-st-w', 'M 202 62 L 598 62', { cls: 'hidden' })) +
      I('taiapis-m-st-app', 20, 26, '<div class="hd">PaperKite app</div><div class="taiapis-m-body">Support chat window</div>', { w: 180, cls: 'card blue hidden' }) +
      I('taiapis-m-st-api', 600, 26, '<div class="hd">model API</div><div class="field"><i>model</i><b>small</b></div>', { w: 180, cls: 'card purple hidden' }) +
      stEv.map(function (id, k) { return I(id, 20 + k * 50, 112, evLabel(k), { w: 44, h: 42, cls: 'taiapis-m-ev hidden' }); }).join('') +
      I('taiapis-m-st-out', 20, 172, '<span class="taiapis-m-lbl">on screen</span><span id="taiapis-m-st-outt"></span>', { w: 500, h: 76, cls: 'taiapis-m-screen hidden' }) +
      I('taiapis-m-st-x', 548, 116, '✕ connection lost', { cls: 'chip red hidden' }) +
      I('taiapis-m-st-inc', 548, 116, '⟳ incomplete · retrying', { cls: 'chip amber hidden' }) +
      I('taiapis-m-st-b0', 20, 266, '<span class="taiapis-m-bl">No streaming: first words at</span><span class="taiapis-m-bt"><i id="taiapis-m-st-b0f"></i></span><b id="taiapis-m-st-b0v">–</b>', { w: 500, h: 28, cls: 'taiapis-m-trow hidden' }) +
      I('taiapis-m-st-b1', 20, 302, '<span class="taiapis-m-bl">Streaming: first words at</span><span class="taiapis-m-bt"><i id="taiapis-m-st-b1f"></i></span><b id="taiapis-m-st-b1v">–</b>', { w: 500, h: 28, cls: 'taiapis-m-trow hidden' }) +
      I('taiapis-m-st-use', 560, 172, '<div class="hd">end event</div>' +
        '<div class="field"><i>stop_reason</i><b>"end"</b></div>' +
        '<div class="field"><i>input_tokens</i><b>' + ST_IN + '</b></div>' +
        '<div class="field"><i>output_tokens</i><b>' + ST_OUT + '</b></div>' +
        '<div class="field"><i>total</i><b>' + (ST_TOTAL / 1000).toFixed(2) + ' s</b></div>', { w: 220, cls: 'card green taiapis-m-card hidden' }) +
      noteBox('taiapis-m-st-n', 20, 340, 500) +
      moral('taiapis-m-st-moral', 400, 'Stream to the user, buffer for the system: save only after the end event'),
    steps: [
      { line: [0, 4], say: 'Without streaming, the app sends the request and shows <b>nothing</b> until the whole answer is ready: here 1,600 ms of blank screen.', run: function (a) {
        stPaint(a, 'taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0');
        a.draw('taiapis-m-st-w');
        stScreen(a, 0);
        stBar(a, 0, ST_TOTAL, 'red');
        a.send('taiapis-m-st-app', 'taiapis-m-st-api', 'request');
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'With <b>stream=True</b> the same answer comes back as a series of small <b>events</b>: a start, many text deltas, and an end.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stScreen(a, 0);
        stBar(a, 0, ST_TOTAL, 'red');
        stLane(a, -1);
      }, wait: 3000 },
      { line: [7, 8, 9, 11], say: 'The first delta lands after <b>400 ms</b>: the <b>time to first token</b>. Show it at once, so the user sees words almost straight away.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stLane(a, 1);
        stScreen(a, 1);
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        a.send('taiapis-m-st-api', 'taiapis-m-st-e1', 'Δ1');
        a.flash('taiapis-m-st-out');
      }, wait: 3200 },
      { line: [10, 11], say: 'Each new delta is added to the screen <b>and</b> to a buffer. Here one arrives about every 160 ms.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        stLane(a, 1);
        stScreen(a, 1);
        range(ST_CH.length - 1).forEach(function (j) {
          var n = j + 2;
          a.later(j * 320, function () {
            stLane(a, n);
            stScreen(a, n);
            a.send('taiapis-m-st-api', 'taiapis-m-st-e' + n, 'Δ' + n);
          });
        });
      }, wait: 3600 },
      { line: [12, 13, 14], say: 'The last event, <b>end</b>, carries the <b>stop reason</b> and the <b>token usage</b>: 412 in, 48 out. Only now is the answer complete.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1 taiapis-m-st-use'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        stLane(a, ST_N - 1);
        stScreen(a, ST_CH.length);
        a.flash('taiapis-m-st-use');
      }, wait: 3400 },
      { line: [15], say: 'The total is still <b>1,600 ms</b>. Streaming does not make the model faster; it cuts the wait before the <b>first words</b> from 1,600 ms to 400 ms.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1 taiapis-m-st-use taiapis-m-st-n'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        stLane(a, ST_N - 1);
        stScreen(a, ST_CH.length);
        note(a, 'taiapis-m-st-n', 'green', 'Same total time, same tokens, same price. Only the <b>perceived</b> wait changes: 25% of the full time.');
      }, wait: 3600 },
      { line: [6, 16], say: 'Networks drop. Here the stream breaks after <b>5</b> deltas: no end event, so <b>no stop reason</b> and no usage.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-x'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stLane(a, ST_CUT, ST_CUT + 1);
        stScreen(a, ST_CUT, 'red');
        a.flash('taiapis-m-st-x', 'shake');
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'Never save half an answer as if it were final. Mark it <b>incomplete</b>, then retry the whole request or offer a “try again” button.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-inc taiapis-m-st-n'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stLane(a, ST_CUT, ST_CUT + 1);
        stScreen(a, ST_CUT, 'amber');
        note(a, 'taiapis-m-st-n', 'amber', 'A cut stream has no stop reason. Treat <code>reason is None</code> as an error, not as a short answer.');
      }, wait: 3600 },
      { line: [19], say: 'Stream for a fast feel, but write to the database only when the <b>end</b> event has arrived.', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1 taiapis-m-st-use taiapis-m-st-moral'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        stLane(a, ST_N - 1);
        stScreen(a, ST_CH.length, 'green');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Structured output and JSON ======================= */
  var SO_KEYS = ['category', 'priority', 'order_id', 'amount_yen', 'summary'];
  var SO_A1 = ['"billing"', '"urgent"', '"PK-2291"', '"4,400"', '"Charged twice for March"'];
  var SO_A2 = ['"billing"', '"high"', '"PK-2291"', '4400', '"Charged twice for March"'];
  var SO_BAD = [1, 3];
  var SO_RUN = [962, 31, 7];                 /* 1,000 test tickets: valid first time, fixed by the retry, sent to a person */
  var SO_TOTAL = sum(SO_RUN);
  if (SO_TOTAL !== 1000 || SO_KEYS.length !== 5 ||
    range(5).filter(function (k) { return SO_A1[k] !== SO_A2[k]; }).join() !== SO_BAD.join() ||
    Math.round(1000 * (SO_RUN[0] + SO_RUN[1]) / SO_TOTAL) !== 993) throw new Error('structured-output: data');
  var soF = ids('taiapis-m-so-f', SO_KEYS.length);
  var SO_ALL = ['taiapis-m-so-tk', 'taiapis-m-so-sc', 'taiapis-m-so-md', 'taiapis-m-so-js', 'taiapis-m-so-va', 'taiapis-m-so-n', 'taiapis-m-so-st',
    'taiapis-m-so-hu', 'taiapis-m-so-moral'];
  var soPaint = painter(SO_ALL);
  /* fill the JSON card: which answer (0 = empty, 1, 2) and whether to colour by validity */
  var soFields = function (a, which, judged) {
    SO_KEYS.forEach(function (k, i) {
      var v = which === 1 ? SO_A1[i] : which === 2 ? SO_A2[i] : '–';
      a.text('taiapis-m-so-f' + i + 'v', v);
      var bad = which === 1 && SO_BAD.indexOf(i) >= 0;
      tone(a, 'taiapis-m-so-f' + i, !judged || !which ? 'gray' : bad ? 'red' : 'green');
    });
  };
  var soVal = function (a, tn, html) { tone(a, 'taiapis-m-so-va', tn); a.text('taiapis-m-so-vat', html); };
  var soStats = function (a, on) {
    SO_RUN.forEach(function (n, k) { a.css('taiapis-m-so-s' + k, 'width', on ? (100 * n / SO_TOTAL) + '%' : '0%'); });
  };

  S.push({
    level: 'mid', id: 'structured-output', title: 'Structured Output and JSON', pillar: 'Reliability', file: 'extract.py',
    tag: 'Ask for JSON that fits a <b>schema</b>, then <b>parse</b> and <b>validate</b> it in code. Retry once with the exact errors, and send what still fails to a person.',
    code: [
      'import json',
      'SCHEMA = {"category": ["billing", "bug", "account", "other"],',
      '          "priority": ["low", "normal", "high"],',
      '          "order_id": str, "amount_yen": int, "summary": str}',
      'def validate(d):',
      '    errs = []',
      '    for k, rule in SCHEMA.items():',
      '        v = d.get(k)',
      '        if isinstance(rule, list) and v not in rule:',
      '            errs.append(f"{k}: {v!r} not allowed")',
      '        elif isinstance(rule, type) and not isinstance(v, rule):',
      '            errs.append(f"{k}: expected {rule.__name__}")',
      '    return errs',
      '# client: a generic stand-in, not a real SDK',
      'msgs = [{"role": "user", "content": ticket}]',
      'for attempt in range(2):            # first try + one repair',
      '    resp = client.chat(model="small", system=ASK_JSON,',
      '                       messages=msgs, temperature=0)',
      '    try:',
      '        data = json.loads(resp.text)',
      '        errs = validate(data)',
      '    except json.JSONDecodeError as e:',
      '        errs = [f"invalid JSON: {e}"]',
      '    if not errs:',
      '        break',
      '    msgs += [{"role": "assistant", "content": resp.text},',
      '             {"role": "user", "content": "Fix: " + "; ".join(errs)}]',
      'if errs:',
      '    send_to_human(ticket)          # 7 in 1,000',
      'else:',
      '    save(data)                     # then check facts too'
    ].join('\n'),
    html: svg() +
      I('taiapis-m-so-tk', 20, 20, '<div class="hd">ticket #8812</div><div class="taiapis-m-body">I was charged twice for March (¥4,400) on order PK-2291. Please refund me.</div>', { w: 250, cls: 'card gray hidden' }) +
      I('taiapis-m-so-sc', 20, 150, '<div class="hd">schema</div><div class="taiapis-m-mono">' +
        '<i>category</i> billing | bug | account | other<br><i>priority</i> low | normal | high<br>' +
        '<i>order_id</i> str<br><i>amount_yen</i> int<br><i>summary</i> str</div>', { w: 250, cls: 'card blue hidden' }) +
      I('taiapis-m-so-md', 300, 20, '<div class="hd">model</div><div class="field"><i>model</i><b>small</b></div><div class="field"><i>temperature</i><b>0</b></div>', { w: 180, cls: 'card purple hidden' }) +
      I('taiapis-m-so-js', 510, 20, '<div class="hd">answer as JSON</div>' + SO_KEYS.map(function (k, i) {
        return '<div class="taiapis-m-kv" id="taiapis-m-so-f' + i + '"><i>' + k + '</i><b id="taiapis-m-so-f' + i + 'v">–</b></div>';
      }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('taiapis-m-so-va', 510, 236, '<div class="hd">validate()</div><div class="taiapis-m-body" id="taiapis-m-so-vat">–</div>', { w: 270, cls: 'card gray hidden' }) +
      noteBox('taiapis-m-so-n', 300, 150, 190) +
      I('taiapis-m-so-hu', 300, 120, '👤 human queue', { cls: 'chip amber hidden' }) +
      I('taiapis-m-so-st', 20, 322, '<span class="taiapis-m-lbl">1,000 test tickets</span><div class="taiapis-m-stack">' +
        SO_RUN.map(function (n, k) { return '<i class="s' + k + '" id="taiapis-m-so-s' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="taiapis-m-legend"><span style="--c:var(--green)">valid first time: <b>' + comma(SO_RUN[0]) + '</b></span>' +
        '<span style="--c:var(--amber)">fixed by the retry: <b>' + SO_RUN[1] + '</b></span>' +
        '<span style="--c:var(--red)">sent to a person: <b>' + SO_RUN[2] + '</b></span></div>', { w: 760, cls: 'hidden' }) +
      moral('taiapis-m-so-moral', 402, 'Schema in, validate out, retry once, then hand over to a person'),
    steps: [
      { line: [14], say: 'A support ticket is <b>free text</b>. The help desk needs <b>fields</b>: category, priority, order id, amount.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-js');
        soFields(a, 0, false);
      }, wait: 3000 },
      { line: [1, 2, 3], say: 'Write down the shape you want as a <b>schema</b>: field names, types and the allowed values.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-js');
        soFields(a, 0, false);
        a.flash('taiapis-m-so-sc');
      }, wait: 3000 },
      { line: [15, 16, 17], say: 'Ask the model for <b>only JSON</b> that fits the schema, with temperature 0. What comes back is still plain <b>text</b> that looks like JSON.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js');
        soFields(a, 1, false);
        a.send('taiapis-m-so-tk', 'taiapis-m-so-md', 'ticket + schema');
        a.later(700, function () { a.send('taiapis-m-so-md', 'taiapis-m-so-js', '{ … }'); });
      }, wait: 3200 },
      { line: [18, 19, 21, 22], say: '<b>json.loads</b> turns the text into a dict. Parsing can fail too: a cut-off answer or a stray sentence is not valid JSON.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-n');
        soFields(a, 1, false);
        note(a, 'taiapis-m-so-n', 'blue', 'Parsed: 5 keys. <b>Parsed is not checked.</b> The values may still break the rules.');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11, 12, 20], say: 'Now <b>validate</b>. Priority “urgent” is not an allowed value, and amount_yen is the text “4,400”, not a number: <b>2 errors</b>.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va');
        soFields(a, 1, true);
        soVal(a, 'red', '<b>2 errors</b><br>priority: “urgent” not allowed<br>amount_yen: expected int');
        a.flash('taiapis-m-so-va', 'shake');
      }, wait: 3400 },
      { line: [23, 24, 25, 26], say: 'Retry <b>once</b>: send the bad answer back with the exact errors. A model usually fixes a mistake that is named.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-n');
        soFields(a, 1, true);
        soVal(a, 'red', '<b>2 errors</b><br>priority: “urgent” not allowed<br>amount_yen: expected int');
        note(a, 'taiapis-m-so-n', 'amber', 'Fix: priority “urgent” not allowed; amount_yen expected int.');
        a.send('taiapis-m-so-va', 'taiapis-m-so-md', '2 errors', 'bad');
      }, wait: 3400 },
      { line: [15, 16, 17, 20, 23, 24, 29, 30], say: 'The second answer passes: priority <b>high</b>, amount <b>4400</b>. Now it can be saved.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>0 errors ✓</b><br>saved to the help desk');
        a.send('taiapis-m-so-md', 'taiapis-m-so-js', '{ … }', 'ok');
      }, wait: 3200 },
      { line: [27, 28], say: 'Out of 1,000 test tickets: <b>962</b> valid the first time, <b>31</b> fixed by the retry, <b>7</b> still wrong and sent to a person.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-st taiapis-m-so-hu');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>0 errors ✓</b><br>saved to the help desk');
        soStats(a, false);
        a.later(250, function () { soStats(a, true); });
      }, wait: 3600 },
      { line: [30], say: '<b>Valid is not the same as true.</b> Check the facts in code: does order PK-2291 exist, and was ¥4,400 really charged twice?', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-st taiapis-m-so-n');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>0 errors ✓</b><br>saved to the help desk');
        soStats(a, true);
        note(a, 'taiapis-m-so-n', 'red', 'Before a refund: look up PK-2291 and the two charges in the billing system.');
      }, wait: 3600 },
      { line: [15, 27], say: 'The schema says what you want; your code checks it. One repair attempt, then a person: never trust the output blindly.', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-st taiapis-m-so-moral');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>0 errors ✓</b><br>saved to the help desk');
        soStats(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The tool-calling loop ======================= */
  var TC_MAX = 5;
  var TC_USE = [[620, 40], [700, 55]];       /* per loop step: input, output tokens */
  var TC_IN = sum(TC_USE.map(function (u) { return u[0]; })), TC_OUT = sum(TC_USE.map(function (u) { return u[1]; }));
  if (TC_IN !== 1320 || TC_OUT !== 95 || TC_USE.length !== 2 || TC_MAX !== 5) throw new Error('tool-calling: data');
  var TC_ALL = ['taiapis-m-tc-u', 'taiapis-m-tc-def', 'taiapis-m-tc-code', 'taiapis-m-tc-md', 'taiapis-m-tc-tl', 'taiapis-m-tc-rp',
    'taiapis-m-tc-us', 'taiapis-m-tc-w0', 'taiapis-m-tc-w1', 'taiapis-m-tc-n', 'taiapis-m-tc-moral'];
  var tcPaint = painter(TC_ALL);
  var tcStep = function (a, k) { a.text('taiapis-m-tc-stv', k ? k + ' / ' + TC_MAX : '–'); };
  var tcReply = function (a, tn, html) { tone(a, 'taiapis-m-tc-rp', tn); a.text('taiapis-m-tc-rpt', html); };
  var tcUse = function (a, n) {
    TC_USE.forEach(function (u, k) { a.text('taiapis-m-tc-us' + k, k < n ? u[0] + ' in · ' + u[1] + ' out' : '–'); });
    a.text('taiapis-m-tc-ust', n >= 2 ? comma(TC_IN) + ' in · ' + TC_OUT + ' out' : '–');
  };
  var tcTools = function (a, run, lock) {
    tone(a, 'taiapis-m-tc-t0', run ? 'green' : 'gray');
    a[run ? 'add' : 'rm']('taiapis-m-tc-t0', 'glow');
    tone(a, 'taiapis-m-tc-t1', lock ? 'red' : 'gray');
    a[lock ? 'add' : 'rm']('taiapis-m-tc-t1', 'glow');
  };
  var TC_CALL = '<code>tool_call</code> get_order<br>{"order_id": "PK-2291"}';
  var TC_RES = '<code>tool</code> result<br>{"status": "shipped", "eta": "2026-12-26"}';
  var TC_ANS = '<code>end</code> “Order PK-2291 has shipped and should arrive on 26 December.”';

  S.push({
    level: 'mid', id: 'tool-calling', title: 'The Tool-Calling Loop', pillar: 'Tools', file: 'tools.py',
    tag: 'The model only <b>asks</b> for a tool; your code checks the request, runs it and sends the result back. Loop until the stop reason is <b>end</b>, with a cap.',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'import json',
      'TOOLS = [{"name": "get_order",',
      '          "description": "Look up an order by its id",',
      '          "schema": {"order_id": "string"}},',
      '         {"name": "refund",',
      '          "description": "Refund an order (needs approval)",',
      '          "schema": {"order_id": "string", "amount_yen": "integer"}}]',
      'RUN = {"get_order": get_order}     # refund is never auto-run',
      'MAX_STEPS = 5',
      'msgs = [{"role": "user", "content": "Where is order PK-2291?"}]',
      'for step in range(MAX_STEPS):',
      '    resp = client.chat(model="medium", messages=msgs, tools=TOOLS)',
      '    msgs.append({"role": "assistant", "content": resp.text,',
      '                 "tool_calls": resp.tool_calls})',
      '    if resp.stop_reason == "end":',
      '        break                       # final answer',
      '    for call in resp.tool_calls:    # the model asks, code decides',
      '        fn = RUN.get(call.name)',
      '        out = fn(**call.args) if fn else {"error": "needs approval"}',
      '        msgs.append({"role": "tool", "id": call.id,',
      '                     "content": json.dumps(out)})',
      'print(resp.text)'
    ].join('\n'),
    html: svg(wire('taiapis-m-tc-w0', 'M 512 160 L 578 96', { cls: 'hidden dashed', marker: 'none' }) +
        wire('taiapis-m-tc-w1', 'M 512 200 L 578 290', { cls: 'hidden dashed', marker: 'none' })) +
      I('taiapis-m-tc-u', 20, 20, '<div class="hd">customer</div><div class="taiapis-m-body">Where is order PK-2291? It is late.</div>', { w: 250, cls: 'card gray hidden' }) +
      I('taiapis-m-tc-def', 20, 122, '<div class="hd">tool definition</div><div class="taiapis-m-mono">' +
        '<i>name</i> get_order<br><i>description</i> Look up an order by its id<br><i>schema</i> {"order_id": "string"}</div>', { w: 250, cls: 'card blue hidden' }) +
      I('taiapis-m-tc-rp', 20, 262, '<span class="taiapis-m-lbl">latest message</span><div class="taiapis-m-mono" id="taiapis-m-tc-rpt">–</div>', { w: 250, cls: 'taiapis-m-note gray hidden' }) +
      I('taiapis-m-tc-code', 312, 136, '<div class="hd">your code · loop</div><div class="field"><i>step</i><b id="taiapis-m-tc-stv">–</b></div>' +
        '<div class="field"><i>MAX_STEPS</i><b>' + TC_MAX + '</b></div>', { w: 200, cls: 'card blue hidden' }) +
      I('taiapis-m-tc-md', 580, 20, '<div class="hd">model API</div><div class="field"><i>model</i><b>medium</b></div><div class="field"><i>tools</i><b>2</b></div>', { w: 200, cls: 'card purple hidden' }) +
      I('taiapis-m-tc-tl', 580, 236, '<div class="hd">tools (your server)</div>' +
        '<div class="taiapis-m-tool" id="taiapis-m-tc-t0">get_order<small>runs automatically</small></div>' +
        '<div class="taiapis-m-tool" id="taiapis-m-tc-t1">refund<small>🔒 needs approval</small></div>', { w: 200, cls: 'card green hidden' }) +
      I('taiapis-m-tc-us', 312, 250, '<div class="hd">usage per step</div>' +
        '<div class="field"><i>#1</i><b id="taiapis-m-tc-us0">–</b></div><div class="field"><i>#2</i><b id="taiapis-m-tc-us1">–</b></div>' +
        '<div class="field"><i>Σ</i><b id="taiapis-m-tc-ust">–</b></div>', { w: 240, cls: 'card amber hidden' }) +
      noteBox('taiapis-m-tc-n', 312, 30, 240) +
      moral('taiapis-m-tc-moral', 404, 'The model asks, your code decides and runs: loop to “end”, with a cap'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7], say: 'A <b>tool</b> is a name, a description and a JSON schema for its arguments. The model reads them to decide when to ask for one.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-def taiapis-m-tc-tl');
        tcTools(a, false, false);
        a.flash('taiapis-m-tc-def');
      }, wait: 3200 },
      { line: [9, 10, 11, 12], say: 'Send the question <b>and</b> the tool list. This is loop step 1 of at most 5.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 1);
        a.send('taiapis-m-tc-u', 'taiapis-m-tc-code', 'question');
        a.later(700, function () { a.send('taiapis-m-tc-code', 'taiapis-m-tc-md', 'msgs + tools'); });
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'The model does not run anything. It stops with stop_reason <b>tool_call</b> and asks for get_order with order_id “PK-2291”.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 1);
        tcReply(a, 'purple', TC_CALL);
        a.send('taiapis-m-tc-md', 'taiapis-m-tc-code', 'tool_call');
      }, wait: 3200 },
      { line: [8, 17, 18, 19], say: '<b>Your code</b> decides: get_order is on the allow-list and the argument is valid, so it runs.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, true, false);
        tcStep(a, 1);
        tcReply(a, 'purple', TC_CALL);
        a.send('taiapis-m-tc-code', 'taiapis-m-tc-tl', 'get_order()');
      }, wait: 3000 },
      { line: [20, 21, 11, 12], say: 'The result goes back as a <b>tool</b> message: shipped, arriving 26 December. Then call the model again: loop step 2.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, true, false);
        tcStep(a, 2);
        tcReply(a, 'green', TC_RES);
        a.send('taiapis-m-tc-tl', 'taiapis-m-tc-code', 'result', 'ok');
        a.later(700, function () { a.send('taiapis-m-tc-code', 'taiapis-m-tc-md', 'msgs + result'); });
      }, wait: 3400 },
      { line: [15, 16, 22], say: 'With the facts in hand, the model writes the answer and stops with <b>end</b>. The loop breaks.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        a.send('taiapis-m-tc-md', 'taiapis-m-tc-u', 'answer', 'ok');
      }, wait: 3200 },
      { line: [12], say: 'Each loop step is a <b>full API call</b> that sends the whole history again: 620 + 700 = <b>1,320</b> input tokens for one question.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp taiapis-m-tc-us');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        tcUse(a, 2);
        a.flash('taiapis-m-tc-us');
      }, wait: 3400 },
      { line: [5, 6, 8, 19], say: 'Some tools change things. <b>refund</b> is never run automatically: the code answers “needs approval”, and a person confirms it.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp taiapis-m-tc-us taiapis-m-tc-n');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, true);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        tcUse(a, 2);
        note(a, 'taiapis-m-tc-n', 'red', 'Read-only tools may run alone. Tools that <b>move money or data</b> wait for a person.');
      }, wait: 3400 },
      { line: [9, 11], say: 'Cap the loop at 5 steps. A confused model can ask for tools again and again, and every step costs time and money.', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp taiapis-m-tc-us taiapis-m-tc-moral');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, true);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        tcUse(a, 2);
        a.flash('taiapis-m-tc-code');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Conversation state ======================= */
  var CS_SYS = 300, CS_SUM = 100, CS_KEEP = 2;
  var CS_U = [40, 60, 50, 70, 45, 55];        /* user tokens per turn */
  var CS_A = [80, 90, 130, 70, 115, 145];     /* assistant tokens per turn */
  var CS_T = CS_U.map(function (u, k) { return u + CS_A[k]; });
  var CS_IN = CS_U.map(function (u, k) { return CS_SYS + sum(CS_T.slice(0, k)) + u; });
  var CS_TOTAL = sum(CS_IN);
  var CS_LAST = CS_IN.length - 1;
  var CS_TRIM = CS_SYS + CS_SUM + sum(CS_T.slice(CS_LAST - CS_KEEP, CS_LAST)) + CS_U[CS_LAST];
  var CS_SAVE = Math.round(100 * (CS_IN[CS_LAST] - CS_TRIM) / CS_IN[CS_LAST]);
  if (CS_IN.join() !== '340,480,620,820,935,1105' || CS_TOTAL !== 4300 || CS_TRIM !== 755 || CS_SAVE !== 32) throw new Error('conversation-state: data');
  var CS_MAXH = 190;
  var csT = ids('taiapis-m-cs-t', CS_U.length), csB = ids('taiapis-m-cs-b', CS_U.length);
  var CS_ALL = ['taiapis-m-cs-sum', 'taiapis-m-cs-q', 'taiapis-m-cs-tot', 'taiapis-m-cs-ss', 'taiapis-m-cs-n', 'taiapis-m-cs-moral'].concat(csT, csB);
  var csPaint = painter(CS_ALL);
  var CS_Y0 = 30, CS_DY = 42;
  /* trimmed: older turns folded into the summary row, the kept turns move up */
  var csLayout = function (a, trimmed) {
    csT.forEach(function (id, k) {
      var row = trimmed ? (k < CS_LAST - CS_KEEP ? 0 : k - (CS_LAST - CS_KEEP) + 1) : k;
      a.move(id, 20, CS_Y0 + row * CS_DY);
      tone(a, id, k === CS_LAST ? 'blue' : 'gray');
      a.rm(id, 'dim');
    });
  };
  var csBars = function (a, n, trimmed) {
    csB.forEach(function (id, k) {
      var v = k === CS_LAST && trimmed ? CS_TRIM : CS_IN[k];
      a.css(id + 'f', 'height', k < n ? Math.round(CS_MAXH * v / CS_IN[CS_LAST]) + 'px' : '0px');
      a.text(id + 'v', k < n ? comma(v) : '');
      tone(a, id + 'f', k === CS_LAST && trimmed ? 'green' : 'blue');
    });
  };
  var csTurns = function (n) { return csT.slice(0, n).join(' '); };
  var csBarsOn = function (n) { return csB.slice(0, n).join(' '); };

  S.push({
    level: 'mid', id: 'conversation-state', title: 'Conversation State', pillar: 'Memory', file: 'session.py',
    tag: 'The API is <b>stateless</b>: every call must carry the history. Input grows each turn, so <b>trim</b> old turns into a summary and keep sessions on <b>your server</b>.',
    code: [
      '# client: a generic stand-in, not a real SDK',
      'SESSIONS = {}      # session id -> {"summary": str, "msgs": list}',
      'SYSTEM = "You are PaperKite support."   # ~300 tokens in real life',
      'KEEP = 2           # last turns kept word for word',
      '',
      'def reply(sid, text):',
      '    s = SESSIONS.setdefault(sid, {"summary": "", "msgs": []})',
      '    s["msgs"].append({"role": "user", "content": text})',
      '    if len(s["msgs"]) > 2 * KEEP + 1:          # trim old turns',
      '        old = s["msgs"][:-(2 * KEEP + 1)]',
      '        s["summary"] = summarise(s["summary"], old)  # ~100 tokens',
      '        s["msgs"] = s["msgs"][-(2 * KEEP + 1):]',
      '    resp = client.chat(model="medium",',
      '                       system=SYSTEM + "\\nEarlier: " + s["summary"],',
      '                       messages=s["msgs"])',
      '    s["msgs"].append({"role": "assistant", "content": resp.text})',
      '    print(resp.usage.input_tokens)   # 340, 480, 620 ... grows',
      '    return resp.text'
    ].join('\n'),
    html: svg() +
      csT.map(function (id, k) {
        return I(id, 20, CS_Y0 + k * CS_DY, '<span>Turn ' + (k + 1) + '</span><small>user ' + CS_U[k] + ' + reply ' + CS_A[k] + '</small>', { w: 270, h: 34, cls: 'taiapis-m-turn hidden' });
      }).join('') +
      I('taiapis-m-cs-sum', 20, CS_Y0, '<span>Summary of turns 1–3</span><small>' + CS_SUM + ' tokens</small>', { w: 270, h: 34, cls: 'taiapis-m-turn purple hidden' }) +
      I('taiapis-m-cs-q', 20, 120, '🤖 “Which order do you mean?”', { cls: 'chip red hidden' }) +
      I('taiapis-m-cs-ss', 20, 300, '<div class="hd">session store (your server)</div><div class="field"><i>s-7f3a</i><b>summary + 5 msgs</b></div>' +
        '<div class="taiapis-m-body">Browser sends: session id + new message</div>', { w: 270, cls: 'card green hidden' }) +
      csB.map(function (id, k) {
        return I(id, 330 + k * 74, 110, '<b id="' + id + 'v"></b><i id="' + id + 'f"></i><small>#' + (k + 1) + '</small>', { w: 54, h: 230, cls: 'taiapis-m-col hidden' });
      }).join('') +
      I('taiapis-m-cs-tot', 330, 26, '<div class="hd">input tokens per call</div><div class="field"><i>Σ 6 calls</i><b>' + comma(CS_TOTAL) + '</b></div>', { w: 210, cls: 'card blue hidden' }) +
      noteBox('taiapis-m-cs-n', 556, 26, 224) +
      moral('taiapis-m-cs-moral', 404, 'The model forgets; your server remembers, trims and resends'),
    steps: [
      { line: [12, 13, 14, 16], say: 'The API is <b>stateless</b>: it keeps nothing between calls. Call 1 sends the system prompt and one user message: <b>340</b> input tokens.', run: function (a) {
        csPaint(a, [csTurns(1), csBarsOn(1)]);
        csLayout(a, false);
        csBars(a, 1, false);
      }, wait: 3200 },
      { line: [7, 12], say: 'If call 2 sends only the new message (“When will it arrive?”), the model has no idea which order “it” means.', run: function (a) {
        csPaint(a, [csTurns(1), csBarsOn(1), 'taiapis-m-cs-q']);
        csLayout(a, false);
        a.add('taiapis-m-cs-t0', 'dim');
        csBars(a, 1, false);
        a.flash('taiapis-m-cs-q', 'shake');
      }, wait: 3200 },
      { line: [6, 7, 14, 15], say: 'So <b>you</b> keep the history and send all of it every time. Call 2 = 300 system + 120 earlier + 60 new = <b>480</b>.', run: function (a) {
        csPaint(a, [csTurns(2), csBarsOn(2)]);
        csLayout(a, false);
        csBars(a, 2, false);
      }, wait: 3200 },
      { line: [15, 16], say: 'Every turn is added to every later call. By call 6 the input is <b>1,105</b> tokens, and the six calls used <b>4,300</b> in total.', run: function (a) {
        csPaint(a, [csTurns(6), csBarsOn(6), 'taiapis-m-cs-tot']);
        csLayout(a, false);
        csBars(a, 6, false);
        a.flash('taiapis-m-cs-tot');
      }, wait: 3400 },
      { line: [8], say: 'Long chats get slower and dearer, and in the end they hit the <b>context window</b>. You need a rule for old turns.', run: function (a) {
        csPaint(a, [csTurns(6), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-n']);
        csLayout(a, false);
        csBars(a, 6, false);
        note(a, 'taiapis-m-cs-n', 'amber', 'Turn 1 is sent <b>6 times</b>. The total grows faster than the chat itself.');
      }, wait: 3400 },
      { line: [3, 8, 9, 10, 11], say: 'Keep the last <b>2</b> turns word for word, and fold the older turns into a short <b>summary</b> of about 100 tokens.', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum']);
        csLayout(a, true);
        csBars(a, 6, false);
        a.flash('taiapis-m-cs-sum');
      }, wait: 3400 },
      { line: [12, 13, 14], say: 'Call 6 now sends 300 + 100 + 300 + 55 = <b>755</b> tokens instead of 1,105: <b>32%</b> less.', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-n']);
        csLayout(a, true);
        csBars(a, 6, true);
        note(a, 'taiapis-m-cs-n', 'green', 'Call 6: <b>1,105 → 755</b> input tokens. Older turns still count, as a summary.');
      }, wait: 3400 },
      { line: [10], say: 'The summary must keep the facts that matter: the order id PK-2291, what was promised, and what is still open.', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-n']);
        csLayout(a, true);
        csBars(a, 6, true);
        a.add('taiapis-m-cs-sum', 'glow');
        note(a, 'taiapis-m-cs-n', 'purple', 'Pin ids, amounts and promises. A summary that drops “PK-2291” brings back “Which order?”.');
      }, wait: 3400 },
      { line: [1, 5, 6], say: 'Store the history <b>per session on your server</b>. The browser sends only the session id and the new message, so nobody can edit the history.', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-ss']);
        csLayout(a, true);
        a.rm('taiapis-m-cs-sum', 'glow');
        csBars(a, 6, true);
        a.flash('taiapis-m-cs-ss');
      }, wait: 3400 },
      { line: [5, 17], say: 'Memory is your job, not the model’s: keep it, trim it, resend it.', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-ss taiapis-m-cs-moral']);
        csLayout(a, true);
        a.rm('taiapis-m-cs-sum', 'glow');
        csBars(a, 6, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'streaming': {
      facts: [
        ['Time to first token (TTFT)', 'Time from sending the request to the first text delta; what users feel as “speed”'],
        ['Delta event', 'A small piece of new text; append it to the screen and to a buffer'],
        ['End event', 'The last event: stop reason and token usage arrive here, not before'],
        ['Transport', 'Most APIs stream over server-sent events (SSE) on one long HTTP response'],
        ['Same cost', 'Streaming changes when text arrives, not how many tokens you pay for']
      ],
      pitfalls: [
        'Saving the buffer when the stream breaks, so a half answer looks like a full one.',
        'Proxies or load balancers that buffer the response, so the user still waits for everything.',
        'Running checks (JSON parsing, moderation) on partial text instead of on the finished answer.',
        'Forgetting a read timeout: a stalled stream can hang a request for minutes.'
      ],
      uses: [
        'Chat interfaces, where the first words in under a second matter more than total time.',
        'Long reports or code generation, so users can start reading while the rest arrives.',
        'Back-end jobs usually do <b>not</b> need streaming: nobody is watching, so one simple reply is easier.'
      ],
      interview: [
        { q: 'Does streaming reduce latency?', a: 'It reduces the time to the first visible words, not the total time or the cost. The model produces tokens at the same speed either way.' },
        { q: 'How do you handle a stream that drops halfway?', a: 'Detect that no end event arrived, mark the answer incomplete, and retry the whole request (or let the user retry). Never store the partial text as final.' }
      ]
    },
    'structured-output': {
      facts: [
        ['Schema', 'Field names, types and allowed values the answer must follow'],
        ['JSON mode / structured output', 'Many APIs can constrain output to valid JSON or to a given schema; still validate it'],
        ['Parse vs validate', 'Parsing checks the syntax; validation checks the values against your rules'],
        ['Repair retry', 'Send the bad answer plus the exact errors back once; most named mistakes get fixed'],
        ['Temperature 0', 'Makes extraction more repeatable, but it is not a guarantee of correctness']
      ],
      pitfalls: [
        'Calling <code>json.loads</code> and using the dict without any validation.',
        'Retrying forever: set one or two repair attempts, then send the case to a person.',
        'Treating valid output as true: the order id may not exist, the amount may be invented.',
        'Too many optional fields: the model fills them with guesses. Allow <code>null</code> for “not in the text”.'
      ],
      uses: [
        'Turning support tickets, emails or forms into fields for a help desk or CRM.',
        'Classifying documents into fixed categories with a confidence or reason field.',
        'Feeding model output into other systems (databases, APIs) that need exact types.'
      ],
      interview: [
        { q: 'The model returns JSON with a wrong enum value. What do you do?', a: 'Validate against the schema, send the answer back once with the exact error, and if it still fails, route it to a person or a safe default. Log the failure rate.' },
        { q: 'Why validate if the API promises valid JSON?', a: 'Valid syntax does not mean valid values or true facts. Business rules (does the order exist, is the amount plausible) always need your own checks.' }
      ]
    },
    'tool-calling': {
      facts: [
        ['Tool (function)', 'Name + description + JSON schema of the arguments, sent with the request'],
        ['Tool call', 'The model stops and returns a tool name and arguments; it never runs code itself'],
        ['Tool result', 'Your code runs the tool and adds the output to the messages as a tool message'],
        ['Loop', 'Call again until the stop reason is “end”; cap the number of steps'],
        ['Allow-list', 'Only tools in your table can run; risky ones need a person to approve']
      ],
      pitfalls: [
        'Running whatever tool name the model returns, with whatever arguments, without checks.',
        'No step cap: a confused model calls the same tool again and again.',
        'Vague tool descriptions, so the model picks the wrong tool or invents arguments.',
        'Returning huge tool results (whole tables), which fill the context and raise the cost of every later step.'
      ],
      uses: [
        'Support assistants that look up orders, bookings or account status.',
        'Assistants that search internal documents or call internal APIs on the user’s behalf.',
        'Agents that plan several steps, each one a tool call checked by code.'
      ],
      interview: [
        { q: 'Who executes a tool in function calling?', a: 'Your application. The model only proposes a call with arguments; your code validates it, runs it with the user’s permissions, and returns the result.' },
        { q: 'How do you make a refund tool safe?', a: 'Do not auto-run it. Validate the arguments, check the user’s rights and limits, and require human approval; log every request.' }
      ]
    },
    'conversation-state': {
      facts: [
        ['Stateless API', 'Each call is independent; the model sees only what this request contains'],
        ['History', 'The list of earlier user and assistant messages you resend every turn'],
        ['Context window', 'The maximum tokens one call can hold: system + history + new message + answer'],
        ['Trimming', 'Drop or summarise old turns; keep recent turns and pinned facts'],
        ['Session store', 'History kept on the server by session id, not trusted from the browser']
      ],
      pitfalls: [
        'Letting the browser send the full history, so users can edit what “the assistant said”.',
        'Summaries that lose ids, amounts or promises, so the assistant forgets the key facts.',
        'Never trimming: cost and latency grow every turn until the context window is full.',
        'Mixing users’ sessions by a weak or guessable session id.'
      ],
      uses: [
        'Support chats that run for many turns about one case.',
        'Assistants that must remember a user’s choices within a session (language, product, order).',
        'Long-running work where a running summary replaces old detail.'
      ],
      interview: [
        { q: 'Why does a chat get more expensive per turn?', a: 'Every call resends the system prompt and the whole history, so input tokens grow with each turn. Trimming or summarising old turns keeps it bounded.' },
        { q: 'Where should conversation history live?', a: 'On the server, keyed by a session id, with access control and a retention rule. The client sends only the session id and the new message.' }
      ]
    }
  });
})();
