/* AI Agents track — Foundations: the agent loop, tool calling, memory, planning & task decomposition.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed ag1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var toF = function (c) { return c * 9 / 5 + 32; };

  /* a box with an icon, a title and one value line (id + 'v') */
  var node = function (id, x, y, w, h, icon, title, val, tn) {
    return I(id, x, y, '<div class="ag1-nt"><span class="ag1-ic">' + icon + '</span><b>' + title + '</b></div>' +
      '<div class="ag1-nv" id="' + id + 'v">' + val + '</div>', { w: w, h: h, cls: 'ag1-node ' + tn + ' hidden' });
  };
  /* one chat message: a role badge and a line of text (id + 't') */
  var msg = function (id, x, y, w, role, text, tn) {
    return I(id, x, y, '<span class="ag1-role">' + role + '</span><span class="ag1-mt" id="' + id + 't">' + text + '</span>',
      { w: w, h: 34, cls: 'ag1-msg ' + tn + ' hidden' });
  };

  var S = [];

  /* ======================= 1. The agent loop ======================= */
  var AL_C = 21;                                   /* weather("Lisbon") in °C */
  var AL_F = toF(AL_C);                            /* to_f(21) */
  var AL_MAX = 5, AL_USED = 3;
  /* role key, text, tone */
  var AL_M = [
    ['user', 'How hot is Lisbon in °F?', 'blue'],
    ['assistant', 'call weather(city="Lisbon")', 'purple'],
    ['tool', String(AL_C), 'amber'],
    ['assistant', 'call to_f(c=' + AL_C + ')', 'purple'],
    ['tool', String(AL_F), 'amber'],
    ['assistant', '✓ Lisbon is ' + AL_F + ' °F now.', 'green']
  ];
  if (AL_F !== 69.8 || AL_M.length !== 2 * AL_USED || AL_USED > AL_MAX) throw new Error('agent-loop: data');
  var alRows = ids('ag1-al-m', AL_M.length);
  var AL_NODES = { m: 'ag1-al-nm', a: 'ag1-al-na', t: 'ag1-al-nt', o: 'ag1-al-no' };
  var AL_ARCS = { m: 'ag1-al-w3', a: 'ag1-al-w0', t: 'ag1-al-w1', o: 'ag1-al-w2' };  /* arc leading into each node */
  var alAllNodes = Object.keys(AL_NODES).map(function (k) { return AL_NODES[k]; });
  var alAllArcs = Object.keys(AL_ARCS).map(function (k) { return AL_ARCS[k]; });
  var alMsgs = function (a, n) {                    /* first n messages visible, newest one glowing */
    a.show(alRows.slice(0, n)); a.hide(alRows.slice(n));
    a.rm(alRows, 'glow');
    if (n) a.add(alRows[n - 1], 'glow');
    a.text('ag1-al-len', 'len(msgs) = <b>' + n + '</b>');
  };
  var alFocus = function (a, k) {                   /* k: m | a | t | o | '' */
    a.rm(alAllNodes, 'glow'); a.rm(alAllArcs, 'ag1-hot');
    if (k) { a.add(AL_NODES[k], 'glow'); a.add(AL_ARCS[k], 'ag1-hot'); }
  };
  var alStep = function (a, n, done) {             /* the step counter in the middle of the loop */
    a.text('ag1-al-cn', n + ' / ' + AL_MAX);
    range(AL_MAX).forEach(function (k) { a.rm('ag1-al-d' + k, 'on'); if (k < n) a.add('ag1-al-d' + k, 'on'); });
    tone(a, 'ag1-al-c', done ? 'green' : 'gray');
    a.text('ag1-al-cs', done ? 'done ✓' : 'step');
  };
  var alVals = function (a, m, ac, t, o) {
    a.text('ag1-al-nmv', m); a.text('ag1-al-nav', ac); a.text('ag1-al-ntv', t); a.text('ag1-al-nov', o);
  };

  S.push({
    level: 'core', id: 'agent-loop', title: 'The Agent Loop', pillar: 'Core loop', file: 'agent.py',
    tag: 'An agent is a loop: the model <b>thinks</b>, picks an <b>action</b>, a tool runs, and the <b>result</b> goes back in — until it is done.',
    code: [
      'def weather(city): return 21     # fake, °C',
      'def to_f(c): return c * 9 / 5 + 32',
      'TOOLS = {"weather": weather, "to_f": to_f}',
      'SCRIPT = [            # what the model picks',
      '    {"tool": "weather",',
      '     "args": {"city": "Lisbon"}},',
      '    {"tool": "to_f", "args": {"c": 21}},',
      '    {"answer": "Lisbon is 69.8 °F now."}]',
      'def llm(msgs):              # stand-in model',
      '    return SCRIPT[len(msgs) // 2]',
      'def msg(role, text):',
      '    return {"role": role, "content": text}',
      '',
      'def run_agent(goal, max_steps=5):',
      '    msgs = [msg("user", goal)]   # messages',
      '    for step in range(max_steps):',
      '        reply = llm(msgs)        # think',
      '        msgs.append(msg("assistant", reply))',
      '        if "answer" in reply:    # done?',
      '            return reply["answer"]',
      '        tool = TOOLS[reply["tool"]]   # act',
      '        result = tool(**reply["args"])',
      '        msgs.append(msg("tool", result))',
      '    return "Stopped: hit max_steps"',
      'print(run_agent("How hot is Lisbon in °F?"))'
    ].join('\n'),
    html: svg(
      wire('ag1-al-w0', 'M296,103 Q359,103 359,184', { cls: 'ag1-arc purple' }) +
      wire('ag1-al-w1', 'M359,250 Q359,325 301,325', { cls: 'ag1-arc blue' }) +
      wire('ag1-al-w2', 'M143,325 Q101,325 101,252', { cls: 'ag1-arc amber' }) +
      wire('ag1-al-w3', 'M101,186 Q101,103 141,103', { cls: 'ag1-arc green' })
    ) +
      I('ag1-al-goal', 30, 12, 'goal: <b>How hot is Lisbon in °F?</b>', { cls: 'chip blue big hidden' }) +
      I('ag1-al-reg', 20, 56, '<span class="region-l">the agent loop</span>', { w: 420, h: 322, cls: 'region hidden' }) +
      node('ag1-al-nm', 145, 74, 150, 58, '🧠', 'Model', 'think + choose', 'purple') +
      node('ag1-al-na', 284, 190, 150, 58, '➜', 'Action', 'pick a tool', 'blue') +
      node('ag1-al-nt', 145, 296, 150, 58, '🔧', 'Tool runs', 'your code', 'amber') +
      node('ag1-al-no', 26, 190, 150, 58, '👁', 'Observation', 'result → msgs', 'green') +
      I('ag1-al-c', 186, 186, '<div class="ag1-cs" id="ag1-al-cs">step</div><div class="ag1-cn" id="ag1-al-cn">0 / ' + AL_MAX + '</div>' +
        '<div class="ag1-dots">' + range(AL_MAX).map(function (k) { return '<i id="ag1-al-d' + k + '"></i>'; }).join('') + '</div>',
        { w: 68, h: 68, cls: 'ag1-count gray hidden' }) +
      I('ag1-al-mr', 460, 56, '<span class="region-l">messages · the agent’s working memory</span>', { w: 320, h: 322, cls: 'region hidden' }) +
      I('ag1-al-len', 472, 82, 'len(msgs) = <b>0</b>', { cls: 'label hidden' }) +
      AL_M.map(function (m, i) { return msg('ag1-al-m' + i, 472, 108 + i * 44, 296, m[0], m[1], m[2]); }).join('') +
      I('ag1-al-note', 20, 392, '<b>Safety net:</b> max_steps = ' + AL_MAX + '. A confused model could loop forever, so the loop always has a limit. ' +
        'This run needed <b>' + AL_USED + '</b>.', { w: 760, cls: 'ag1-note ag1-center amber hidden' }) +
      moral('ag1-al-moral', 398, 'Think → act → observe → repeat, until the goal is done'),
    steps: [
      { line: [13, 14, 24], say: 'The user gives the agent a <b>goal</b>. It becomes the first entry in a list called <b>messages</b>.', run: function (a) {
        a.show('ag1-al-goal ag1-al-reg ag1-al-mr ag1-al-len ag1-al-c');
        a.show(alAllNodes); a.draw(alAllArcs);
        alVals(a, 'think + choose', 'pick a tool', 'your code', 'result → msgs');
        alStep(a, 0, false); alFocus(a, '');
        alMsgs(a, 1);
      }, wait: 2600 },
      { line: [15, 16], say: 'Turn 1: the <b>model</b> reads every message and thinks: “I need today’s temperature first.”', run: function (a) {
        alStep(a, 1, false); alFocus(a, 'm');
        a.set('ag1-al-nmv', 'need temp first');
        a.send('ag1-al-m0', 'ag1-al-nm', 'read 1 msg');
      }, wait: 2600 },
      { line: [16, 17], say: 'It picks an <b>action</b>: call the weather tool with city = Lisbon. The choice is saved as a message too.', run: function (a) {
        alFocus(a, 'a');
        a.set('ag1-al-nav', 'weather(Lisbon)');
        alMsgs(a, 2);
      }, wait: 2600 },
      { line: [20, 21, 0], say: 'Your code <b>runs the tool</b> — the model never runs anything itself. The tool returns <b>' + AL_C + '</b> (°C).', run: function (a) {
        alFocus(a, 't');
        a.set('ag1-al-ntv', '→ ' + AL_C);
      }, wait: 2600 },
      { line: 22, say: 'The <b>observation</b> is fed back as a tool message. The list now holds <b>3</b> messages.', run: function (a) {
        alFocus(a, 'o');
        a.set('ag1-al-nov', 'tool: ' + AL_C);
        alMsgs(a, 3);
        a.send('ag1-al-no', 'ag1-al-m2', String(AL_C));
      }, wait: 2600 },
      { line: [15, 16, 20, 21, 22], say: 'Turn 2: the model sees 21 °C and calls <b>to_f(c=21)</b>. The tool returns <b>' + AL_F + '</b>. Now there are <b>5</b> messages.', run: function (a) {
        alStep(a, 2, false);
        alFocus(a, 'm'); a.set('ag1-al-nmv', 'convert to °F');
        a.later(500, function () { alFocus(a, 'a'); a.set('ag1-al-nav', 'to_f(c=' + AL_C + ')'); alMsgs(a, 4); });
        a.later(1000, function () { alFocus(a, 't'); a.set('ag1-al-ntv', '→ ' + AL_F); });
        a.later(1500, function () { alFocus(a, 'o'); a.set('ag1-al-nov', 'tool: ' + AL_F); alMsgs(a, 5); });
      }, wait: 3400 },
      { line: [16, 18, 19], say: 'Turn 3: the model has everything, so it writes the <b>answer</b> instead of a tool call. That is the <b>stop condition</b>.', run: function (a) {
        alStep(a, 3, true);
        alFocus(a, 'm'); a.rm(alAllArcs, 'ag1-hot');
        alVals(a, 'can answer now', 'none: answer', 'not needed', '–');
        a.add('ag1-al-na ag1-al-nt ag1-al-no', 'dim');
        alMsgs(a, 6);
      }, wait: 3200 },
      { line: [13, 15, 23], say: 'If the model never answers, <b>max_steps</b> ends the loop anyway. This run finished in <b>' + AL_USED + ' of ' + AL_MAX + '</b> steps.', run: function (a) {
        a.rm('ag1-al-na ag1-al-nt ag1-al-no', 'dim');
        alFocus(a, '');
        a.add('ag1-al-c', 'glow');
        a.show('ag1-al-note');
      }, wait: 3400 },
      { line: [15, 16, 20, 21, 22], say: 'Every agent, however big, is this loop: think, act, observe, repeat.', run: function (a) {
        a.rm('ag1-al-c', 'glow');
        a.hide('ag1-al-note');
        a.show('ag1-al-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Tool calling ======================= */
  var TC_C = 21, TC_F = toF(TC_C), TC_OK = ['C', 'F'];
  var TC_TRY = ['K', 'F'];                          /* the unit the model asks for on each turn */
  var tcValid = function (u) { return TC_OK.indexOf(u) !== -1; };
  if (TC_F !== 69.8 || tcValid(TC_TRY[0]) || !tcValid(TC_TRY[1])) throw new Error('tool-calling: data');
  var tcCall = function (u) {
    return '<span class="ag1-k">"name"</span>: <span class="ag1-s">"weather"</span>,<br>' +
      '<span class="ag1-k">"arguments"</span>: {<br>&nbsp;&nbsp;<span class="ag1-k">"city"</span>: <span class="ag1-s">"Lisbon"</span>,<br>' +
      '&nbsp;&nbsp;<span class="ag1-k">"unit"</span>: <span class="ag1-s ag1-u">"' + u + '"</span> }';
  };
  /* validator rows: 0 = city present, 1 = unit allowed, 2 = run the tool. state: '' | ok | bad | skip */
  var tcCheck = function (a, k, st, text) {
    var id = 'ag1-tc-k' + k;
    tone(a, id, st === 'ok' ? 'green' : st === 'bad' ? 'red' : 'gray');
    a.text(id + 'm', st === 'ok' ? '✓' : st === 'bad' ? '✗' : st === 'skip' ? '–' : '…');
    if (text !== undefined) a.text(id + 't', text);
  };
  var TC_DEF = ['ag1-tc-d0', 'ag1-tc-d1', 'ag1-tc-d2'];

  S.push({
    level: 'core', id: 'tool-calling', title: 'Tool Calling', pillar: 'Tools', file: 'tools.py',
    tag: 'A tool is a <b>name</b>, a <b>description</b> and a <b>JSON schema</b>. The model asks for a call; <b>your code</b> checks it and runs it.',
    code: [
      'weather_tool = {"name": "weather",',
      '  "description": "Temperature in a city",',
      '  "input_schema": {"properties": {',
      '      "city": {"type": "string"},',
      '      "unit": {"enum": ["C", "F"]}},',
      '    "required": ["city"]}}',
      'def weather(city, unit="C"):      # fake API',
      '    return 21 if unit == "C" else 21*9/5+32',
      'def llm(msgs, tools):             # stand-in',
      '    u = "K" if len(msgs) == 1 else "F"',
      '    return {"name": "weather",',
      '            "arguments": {"city": "Lisbon",',
      '                          "unit": u}}',
      'msg = lambda r, c: {"role": r, "content": c}',
      'def validate(a):              # a = arguments',
      '    if "city" not in a: return "need city"',
      '    if a.get("unit", "C") not in ["C", "F"]:',
      '        return "unit must be C or F"',
      'msgs = [msg("user", "Lisbon in °F?")]',
      'for turn in range(2):        # K fails, F ok',
      '    call = llm(msgs, tools=[weather_tool])',
      '    args = call["arguments"]',
      '    out = validate(args) or weather(**args)',
      '    msgs.append(msg("assistant", call))',
      '    msgs.append(msg("tool", out))'
    ].join('\n'),
    html: svg(
      wire('ag1-tc-w0', 'M282,104 L326,104', { cls: 'ag1-arc purple' }) +
      wire('ag1-tc-w1', 'M396,134 L396,156', { cls: 'ag1-arc purple' }) +
      wire('ag1-tc-w2', 'M496,196 L528,196', { cls: 'ag1-arc blue' }) +
      wire('ag1-tc-w3', 'M650,222 L650,304', { cls: 'ag1-arc amber' })
    ) +
      I('ag1-tc-q', 330, 12, 'user: <b>Lisbon in °F?</b>', { cls: 'chip blue hidden' }) +
      I('ag1-tc-def', 20, 52, '<div class="hd">tool definition</div>' +
        '<div class="ag1-dr" id="ag1-tc-d0"><i>name</i><b>weather</b></div>' +
        '<div class="ag1-dr" id="ag1-tc-d1"><i>description</i><b class="ag1-wrap">Temperature in a city</b></div>' +
        '<div class="ag1-dr" id="ag1-tc-d2"><i>input schema</i>' +
          '<div class="ag1-sch">city: <b>string</b> · <em>required</em></div>' +
          '<div class="ag1-sch">unit: <b>"C" | "F"</b> · optional</div></div>',
        { w: 262, cls: 'card purple hidden' }) +
      node('ag1-tc-m', 330, 76, 132, 58, '🧠', 'Model', 'reads the tools', 'purple') +
      I('ag1-tc-call', 296, 158, '<div class="hd">tool call · JSON</div><div class="ag1-json" id="ag1-tc-cj">' + tcCall(TC_TRY[0]) + '</div>',
        { w: 200, cls: 'card blue hidden' }) +
      I('ag1-tc-code', 530, 52, '<div class="hd">your code</div>' +
        ['validate: city given?', 'validate: unit is C or F?', 'run weather()'].map(function (t, k) {
          return '<div class="ag1-ck gray" id="ag1-tc-k' + k + '"><b class="ag1-cm" id="ag1-tc-k' + k + 'm">…</b>' +
            '<span id="ag1-tc-k' + k + 't">' + t + '</span></div>';
        }).join(''), { w: 258, cls: 'card amber hidden' }) +
      I('ag1-tc-ml', 30, 288, 'messages sent back to the model', { cls: 'label hidden' }) +
      msg('ag1-tc-a0', 30, 308, 290, 'assistant', 'weather(unit="' + TC_TRY[0] + '")', 'purple') +
      msg('ag1-tc-t0', 330, 308, 440, 'tool', 'unit must be C or F', 'red') +
      msg('ag1-tc-a1', 30, 350, 290, 'assistant', 'weather(unit="' + TC_TRY[1] + '")', 'purple') +
      msg('ag1-tc-t1', 330, 350, 440, 'tool', String(TC_F), 'green') +
      moral('ag1-tc-moral', 398, 'The model asks for a tool. Your code checks it and runs it.'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'A tool is three things: a <b>name</b>, a <b>description</b> the model reads, and a <b>JSON schema</b> for its arguments.', run: function (a) {
        a.show('ag1-tc-def');
        a.rm(TC_DEF, 'ag1-hl');
        TC_DEF.forEach(function (id, k) {
          a.later(500 * k, function () { a.rm(TC_DEF, 'ag1-hl'); a.add(id, 'ag1-hl'); });
        });
        a.later(1600, function () { a.rm(TC_DEF, 'ag1-hl'); });
      }, wait: 3000 },
      { line: [18, 20], say: 'You send the model the conversation <b>and</b> the list of tools it may use.', run: function (a) {
        a.show('ag1-tc-q ag1-tc-m'); a.draw('ag1-tc-w0');
        a.add('ag1-tc-m', 'glow');
        a.send('ag1-tc-def', 'ag1-tc-m', 'tools=[weather]');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12, 20], say: 'The model does <b>not</b> run anything. It replies with a <b>structured call</b>: a tool name plus arguments.', run: function (a) {
        a.rm('ag1-tc-m', 'glow');
        a.text('ag1-tc-mv', 'writes a call');
        a.draw('ag1-tc-w1'); a.show('ag1-tc-call');
        a.text('ag1-tc-cj', tcCall(TC_TRY[0]));
        a.add('ag1-tc-call', 'glow');
      }, wait: 2800 },
      { line: [14, 15, 16, 21, 22], say: 'Never trust arguments blindly. Your code <b>validates</b> them: city is there ✓, but unit <b>"K"</b> is not C or F ✗.', run: function (a) {
        a.rm('ag1-tc-call', 'glow');
        a.draw('ag1-tc-w2'); a.show('ag1-tc-code');
        tcCheck(a, 0, ''); tcCheck(a, 1, ''); tcCheck(a, 2, '', 'run weather()');
        a.later(400, function () { tcCheck(a, 0, 'ok'); });
        a.later(900, function () { tcCheck(a, 1, 'bad'); a.add('ag1-tc-call', 'ag1-badu'); });
      }, wait: 3000 },
      { line: [22, 23, 24], say: 'Invalid, so the tool is <b>not</b> run. The error goes back as a <b>tool message</b> so the model can fix its call.', run: function (a) {
        tcCheck(a, 0, 'ok'); tcCheck(a, 1, 'bad'); tcCheck(a, 2, 'skip', 'run weather(): skipped');
        a.draw('ag1-tc-w3');
        a.show('ag1-tc-ml ag1-tc-a0 ag1-tc-t0');
        a.add('ag1-tc-t0', 'glow');
      }, wait: 3000 },
      { line: [9, 19, 20], say: 'Turn 2: the model reads the error and sends a <b>corrected</b> call — unit <b>"F"</b>.', run: function (a) {
        a.rm('ag1-tc-t0', 'glow'); a.rm('ag1-tc-call', 'ag1-badu');
        a.add('ag1-tc-m', 'glow');
        a.send('ag1-tc-t0', 'ag1-tc-m', 'error', 'bad');
        a.later(600, function () {
          a.rm('ag1-tc-m', 'glow');
          a.set('ag1-tc-cj', tcCall(TC_TRY[1]));
          tcCheck(a, 0, ''); tcCheck(a, 1, ''); tcCheck(a, 2, '', 'run weather()');
        });
      }, wait: 2800 },
      { line: [15, 16, 22], say: 'Validation runs again: city ✓, unit ✓. This call is safe to run.', run: function (a) {
        a.rm('ag1-tc-m', 'glow');
        a.later(300, function () { tcCheck(a, 0, 'ok'); });
        a.later(700, function () { tcCheck(a, 1, 'ok'); });
      }, wait: 2600 },
      { line: [6, 7, 22, 24], say: 'Now your code runs <b>weather()</b>: 21 × 9 / 5 + 32 = <b>' + TC_F + ' °F</b>. The result goes back as a tool message.', run: function (a) {
        tcCheck(a, 0, 'ok'); tcCheck(a, 1, 'ok');
        tcCheck(a, 2, 'ok', 'ran weather() → <b>' + TC_F + '</b>');
        a.show('ag1-tc-a1 ag1-tc-t1');
        a.add('ag1-tc-t1', 'glow');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'The model only <b>asks</b>. Your code decides whether the call is valid and does the work.', run: function (a) {
        a.rm('ag1-tc-t1', 'glow');
        a.show('ag1-tc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Memory ======================= */
  var ME_WIN = 6, ME_OLD = 4;
  /* session 1 messages: role key, text, tone */
  var ME_M = [
    ['user', 'Plan a trip to Kyoto', 'blue'],
    ['assistant', 'Sure! Which dates?', 'purple'],
    ['user', 'May 3–6. I’m vegetarian', 'blue'],
    ['assistant', 'Noted: vegetarian.', 'purple'],
    ['user', 'Budget is $100 a night', 'blue'],
    ['assistant', 'OK, searching hotels…', 'purple'],
    ['user', 'Any near the station?', 'blue']
  ];
  var ME_FACTS = [['diet', 'vegetarian', 2], ['budget', '$100/night', 4]];   /* key, value, message it came from */
  var ME_AFTER = 1 + (ME_M.length - ME_OLD);       /* summary + recent messages */
  if (ME_M.length !== ME_WIN + 1 || ME_AFTER !== 4 || ME_AFTER > ME_WIN) throw new Error('agent-memory: data');
  var ME_KNOWN = 'Known: ' + ME_FACTS.map(function (f) { return f[0] + '=' + f[1]; }).join(', ');
  var meRows = ids('ag1-me-m', ME_M.length);
  var ME_SY = function (s) { return 84 + s * 36; };
  var meMeter = function (a, n) {
    a.css('ag1-me-barf', 'width', Math.min(100, n / ME_WIN * 100) + '%');
    a.text('ag1-me-barv', n + ' / ' + ME_WIN);
    tone(a, 'ag1-me-bar', n > ME_WIN ? 'red' : n === ME_WIN ? 'amber' : 'green');
  };
  /* place session-1 messages: slot k = position, -1 = overflow row, null = hidden */
  var mePlace = function (a, slots) {
    slots.forEach(function (s, i) {
      var id = 'ag1-me-m' + i;
      if (s === null) { a.hide(id); return; }
      a.show(id);
      a.move(id, 44, s < 0 ? 358 : ME_SY(s));
    });
  };
  var meFact = function (a, n) {
    ME_FACTS.forEach(function (f, k) { if (k < n) a.show('ag1-me-f' + k); else a.hide('ag1-me-f' + k); });
  };

  S.push({
    level: 'core', id: 'agent-memory', title: 'Memory', pillar: 'Memory', file: 'memory.py',
    tag: '<b>Short-term</b> memory is the context window and fills up. <b>Long-term</b> memory saves facts so a later session can recall them.',
    code: [
      'WINDOW = 6                # messages that fit',
      'memory = {}               # long-term (a DB)',
      'msg = lambda r, c: {"role": r, "content": c}',
      'def summarize(msgs):      # stand-in llm()',
      '    return "Kyoto trip May 3-6; vegetarian"',
      '',
      'def add(context, m):',
      '    context.append(m)',
      '    if len(context) > WINDOW:   # it\'s full',
      '        old, new = context[:4], context[4:]',
      '        note = msg("system", summarize(old))',
      '        context[:] = [note] + new',
      '',
      '# session 1 (Monday)',
      'context = []',
      'add(context, msg("user", "I\'m vegetarian"))',
      'memory["diet"] = "vegetarian"  # save it',
      'memory["budget"] = "$100/night"',
      '',
      '# session 2, next week: context starts empty',
      'context = []',
      'known = "Known: " + ", ".join(',
      '    f"{k}={v}" for k, v in memory.items())',
      'add(context, msg("system", known))',
      'add(context, msg("user", "Book dinner"))'
    ].join('\n'),
    html: svg() +
      I('ag1-me-ses', 30, 12, '<b id="ag1-me-sest">Session 1 · Monday</b>', { cls: 'chip blue big hidden' }) +
      I('ag1-me-st', 30, 50, '<span class="region-l">short-term · context window · ' + ME_WIN + ' messages</span>', { w: 440, h: 296, cls: 'region hidden' }) +
      range(ME_WIN).map(function (s) { return I('ag1-me-sl' + s, 44, ME_SY(s), '', { w: 412, h: 32, cls: 'ag1-slot hidden' }); }).join('') +
      ME_M.map(function (m, i) { return msg('ag1-me-m' + i, 44, ME_SY(Math.min(i, ME_WIN - 1)), 412, m[0], m[1], m[2]); }).join('') +
      msg('ag1-me-sum', 44, ME_SY(0), 412, 'system', 'Kyoto trip May 3–6; vegetarian', 'gray') +
      msg('ag1-me-k', 44, ME_SY(0), 412, 'system', ME_KNOWN, 'gray') +
      msg('ag1-me-u2', 44, ME_SY(1), 412, 'user', 'Book dinner', 'blue') +
      msg('ag1-me-a2', 44, ME_SY(2), 412, 'assistant', 'Here are 3 vegetarian places near you.', 'green') +
      I('ag1-me-bar', 44, 308, '<span class="ag1-bl">used</span><span class="ag1-bar"><i id="ag1-me-barf"></i></span><b id="ag1-me-barv">0 / ' + ME_WIN + '</b>',
        { w: 412, h: 26, cls: 'ag1-meter green hidden' }) +
      I('ag1-me-over', 500, 362, '7 &gt; ' + ME_WIN + ' · window full!', { cls: 'chip red hidden' }) +
      I('ag1-me-lt', 500, 50, '<span class="region-l">long-term · memory store</span>', { w: 280, h: 170, cls: 'region hidden' }) +
      ME_FACTS.map(function (f, k) {
        return I('ag1-me-f' + k, 514, 84 + k * 46, '<i>' + f[0] + '</i><b>' + f[1] + '</b>', { w: 252, h: 36, cls: 'ag1-fact purple hidden' });
      }).join('') +
      I('ag1-me-ltn', 514, 186, 'kept on disk · survives sessions', { w: 252, cls: 'label ag1-center hidden' }) +
      I('ag1-me-card', 500, 236, '<div class="hd" id="ag1-me-ch">–</div><div class="ag1-ct" id="ag1-me-cb">–</div>', { w: 280, cls: 'card amber hidden' }) +
      moral('ag1-me-moral', 398, 'The context forgets. The memory store remembers.'),
    steps: [
      { line: [0, 1], say: 'An agent has two kinds of memory: the <b>context window</b> (short-term) and a <b>memory store</b> (long-term).', run: function (a) {
        a.show('ag1-me-ses ag1-me-st ag1-me-bar ag1-me-lt ag1-me-ltn');
        a.show(ids('ag1-me-sl', ME_WIN));
        meMeter(a, 0);
      }, wait: 2800 },
      { line: [6, 7, 13, 14], say: 'Session 1: each turn is added to the context. The model re-reads all of it on every call.', run: function (a) {
        var sl = [null, null, null, null, null, null, null];
        range(4).forEach(function (i) { a.later(300 * i, function () { sl[i] = i; mePlace(a, sl); meMeter(a, i + 1); }); });
      }, wait: 2800 },
      { line: [15, 16], say: '“I’m vegetarian” is a fact worth keeping, so the agent <b>saves it</b> to the long-term store.', run: function (a) {
        mePlace(a, [0, 1, 2, 3, null, null, null]); meMeter(a, 4);
        a.add('ag1-me-m2', 'glow');
        a.send('ag1-me-m2', 'ag1-me-f0', 'diet = vegetarian');
        a.later(600, function () { meFact(a, 1); });
      }, wait: 2800 },
      { line: [7, 17], say: 'Two more turns: the budget is saved too, and the window is now <b>full</b> — ' + ME_WIN + ' of ' + ME_WIN + '.', run: function (a) {
        a.rm('ag1-me-m2', 'glow');
        mePlace(a, [0, 1, 2, 3, 4, 5, null]); meMeter(a, ME_WIN);
        a.add('ag1-me-m4', 'glow');
        a.send('ag1-me-m4', 'ag1-me-f1', 'budget');
        a.later(600, function () { meFact(a, 2); a.rm('ag1-me-m4', 'glow'); });
      }, wait: 2800 },
      { line: [7, 8], say: 'A 7th message arrives. 7 &gt; ' + ME_WIN + ': it does not fit. Something has to go.', run: function (a) {
        a.rm('ag1-me-m4', 'glow'); meFact(a, 2);
        mePlace(a, [0, 1, 2, 3, 4, 5, -1]); meMeter(a, ME_WIN + 1);
        a.show('ag1-me-over'); a.add('ag1-me-m6', 'shake');
      }, wait: 2800 },
      { line: [9, 10, 3, 4], say: 'Instead of deleting them, the agent <b>summarises</b> the oldest ' + ME_OLD + ' messages into <b>one</b> short note.', run: function (a) {
        a.rm('ag1-me-m6', 'shake');
        a.add(meRows.slice(0, ME_OLD), 'dim');
        a.show('ag1-me-card');
        a.text('ag1-me-ch', 'summarise old turns');
        a.text('ag1-me-cb', '<b>' + ME_OLD + '</b> old messages → <b>1</b> summary. The details are gone, the key facts stay.');
        a.later(500, function () {
          meRows.slice(0, ME_OLD).forEach(function (id) { a.move(id, 44, ME_SY(0)); });
          a.hide(meRows.slice(0, ME_OLD));
          a.show('ag1-me-sum'); a.add('ag1-me-sum', 'glow');
        });
      }, wait: 3000 },
      { line: 11, say: 'The context is now the summary + the 3 recent messages: <b>' + ME_AFTER + ' of ' + ME_WIN + '</b>. Room to keep talking.', run: function (a) {
        a.rm(meRows, 'dim'); a.rm('ag1-me-sum', 'glow');
        a.show('ag1-me-sum'); a.hide('ag1-me-over');
        mePlace(a, [null, null, null, null, 1, 2, 3]); meMeter(a, ME_AFTER);
        a.text('ag1-me-cb', '<b>' + ME_OLD + '</b> old messages → <b>1</b> summary. Context: ' + ME_AFTER + ' / ' + ME_WIN + '.');
      }, wait: 2800 },
      { line: [19, 20], say: 'A week later, a <b>new session</b> starts. The context window is empty — but the memory store is still there.', run: function (a) {
        a.set('ag1-me-sest', 'Session 2 · next week');
        tone(a, 'ag1-me-ses', 'green');
        mePlace(a, [null, null, null, null, null, null, null]); a.hide('ag1-me-sum');
        meMeter(a, 0);
        a.add(ids('ag1-me-f', ME_FACTS.length), 'glow');
        a.text('ag1-me-ch', 'new session');
        a.text('ag1-me-cb', 'Short-term memory starts from zero. Long-term facts are still saved.');
      }, wait: 2800 },
      { line: [21, 22, 23, 24], say: 'The agent <b>recalls</b> the saved facts into the context. Asked to book dinner, it picks <b>vegetarian</b> places without asking again.', run: function (a) {
        a.rm(ids('ag1-me-f', ME_FACTS.length), 'glow');
        a.show('ag1-me-k');
        a.send('ag1-me-f0', 'ag1-me-k', 'recall');
        a.later(500, function () { a.show('ag1-me-u2'); meMeter(a, 2); });
        a.later(1000, function () { a.show('ag1-me-a2'); a.add('ag1-me-a2', 'glow'); meMeter(a, 3); });
        a.text('ag1-me-ch', 'recall');
        a.text('ag1-me-cb', 'Saved preference used in a later session: <b>diet = vegetarian</b>.');
      }, wait: 3200 },
      { line: [1, 8, 21], say: 'Keep short-term small with summaries. Put what must last in long-term memory.', run: function (a) {
        a.rm('ag1-me-a2', 'glow');
        a.show('ag1-me-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Planning & task decomposition ======================= */
  var PL_T = ['Pick dates', 'Fetch DB sales', 'Sum by region', 'Email team', 'Load backup CSV'];
  var PL_INIT = [0, 1, 2, 3], PL_FIX = [4], PL_FAILS = 1;   /* task 1 raises TimeoutError */
  /* replay the code in JS: order of tasks and their final status */
  var PL_SIM = (function () {
    var plan = PL_INIT.map(function (t) { return { t: t, s: 'todo' }; });
    for (var i = 0; i < plan.length; i++) {
      if (plan[i].t === PL_FAILS) {
        plan[i].s = 'failed';
        plan.splice.apply(plan, [i + 1, 0].concat(PL_FIX.map(function (t) { return { t: t, s: 'todo' }; })));
      } else plan[i].s = 'done';
    }
    return plan;
  })();
  var PL_ORDER = PL_SIM.map(function (p) { return p.t; });
  var PL_DONE = PL_SIM.filter(function (p) { return p.s === 'done'; }).length;
  if (PL_ORDER.join() !== '0,1,4,2,3' || PL_DONE !== 4) throw new Error('planning: data');
  var PL_ST = {                                    /* status key → label, tone */
    todo: ['todo', 'gray'], doing: ['doing…', 'blue'], done: ['done ✓', 'green'], failed: ['failed ✗', 'red']
  };
  var PL_Y = function (slot) { return 82 + slot * 52; };
  var plRows = ids('ag1-pl-r', PL_T.length);
  /* state: array indexed by task id → status key or null (hidden); slots: task id → slot */
  var plDraw = function (a, st, slots) {
    st.forEach(function (s, t) {
      var id = 'ag1-pl-r' + t;
      if (!s) { a.hide(id); return; }
      a.show(id);
      a.move(id, 250, PL_Y(slots[t]));
      a.text(id + 'n', String(slots[t] + 1));
      a.text(id + 's', PL_ST[s][0]);
      tone(a, id, PL_ST[s][1]);
    });
    var c = { todo: 0, doing: 0, done: 0, failed: 0 };
    st.forEach(function (s) { if (s) c[s]++; });
    Object.keys(c).forEach(function (k) { a.text('ag1-pl-c' + k, String(c[k])); });
  };
  var SLOT_A = [0, 1, 2, 3, 2], SLOT_B = [0, 1, 3, 4, 2];   /* before / after the re-plan */

  S.push({
    level: 'core', id: 'planning', title: 'Planning & Task Decomposition', pillar: 'Planning', file: 'planner.py',
    tag: 'Break a big goal into <b>ordered sub-tasks</b>, track each one’s <b>status</b>, and <b>re-plan</b> when a step fails.',
    code: [
      'def llm_plan(goal, error=None):  # stand-in',
      '    if error: return ["Load backup CSV"]',
      '    return ["Pick dates", "Fetch DB sales",',
      '            "Sum by region", "Email team"]',
      'def run(task):                   # fake tool',
      '    if task == "Fetch DB sales":',
      '        raise TimeoutError("db timeout")',
      'def todo(tasks):',
      '    return [{"task": t, "status": "todo"}',
      '            for t in tasks]',
      '',
      'goal = "Send the weekly sales report"',
      'plan = todo(llm_plan(goal))       # decompose',
      'i = 0',
      'while i < len(plan):             # in order',
      '    step = plan[i]',
      '    step["status"] = "doing"',
      '    try:',
      '        run(step["task"])',
      '        step["status"] = "done"',
      '    except TimeoutError as err:',
      '        step["status"] = "failed" # re-plan:',
      '        new = todo(llm_plan(goal, err))',
      '        plan[i + 1:i + 1] = new',
      '    i += 1'
    ].join('\n'),
    html: svg() +
      I('ag1-pl-goal', 30, 12, 'goal: <b>Send the weekly sales report</b><b id="ag1-pl-gd"></b>', { cls: 'chip amber big hidden' }) +
      node('ag1-pl-pn', 30, 74, 190, 62, '🧠', 'Planner (model)', 'reads the goal', 'purple') +
      I('ag1-pl-err', 30, 150, '<div class="hd" id="ag1-pl-eh">–</div><div class="ag1-ct" id="ag1-pl-eb">–</div>', { w: 190, cls: 'card red hidden' }) +
      I('ag1-pl-cnt', 30, 250, '<div class="hd">status board</div><div class="ag1-grid">' +
        ['todo', 'doing', 'done', 'failed'].map(function (k) {
          return '<div class="ag1-cr ' + PL_ST[k][1] + '"><i>' + PL_ST[k][0] + '</i><b id="ag1-pl-c' + k + '">0</b></div>';
        }).join('') + '</div>', { w: 190, cls: 'card gray hidden' }) +
      I('ag1-pl-pr', 238, 52, '<span class="region-l">the plan · in order</span>', { w: 544, h: 326, cls: 'region hidden' }) +
      PL_T.map(function (t, k) {
        return I('ag1-pl-r' + k, 250, PL_Y(SLOT_A[k]), '<b class="ag1-pn" id="ag1-pl-r' + k + 'n">' + (SLOT_A[k] + 1) + '</b>' +
          '<span class="ag1-pt">' + t + '</span><b class="ag1-ps" id="ag1-pl-r' + k + 's">todo</b>',
          { w: 520, h: 42, cls: 'ag1-task gray hidden' });
      }).join('') +
      moral('ag1-pl-moral', 398, 'Break it down, track every step, re-plan when one fails'),
    steps: [
      { line: 11, say: 'The goal “send the weekly sales report” is too big for <b>one</b> action.', run: function (a) {
        a.show('ag1-pl-goal ag1-pl-pn ag1-pl-pr ag1-pl-cnt');
        plDraw(a, [null, null, null, null, null], SLOT_A);
      }, wait: 2400 },
      { line: [0, 2, 3, 7, 8, 9, 12], say: 'The planner <b>decomposes</b> it into 4 small sub-tasks, in order. Each one starts as <b>todo</b>.', run: function (a) {
        a.add('ag1-pl-pn', 'glow'); a.set('ag1-pl-pnv', 'writes 4 steps');
        var st = [null, null, null, null, null];
        PL_INIT.forEach(function (t, k) { a.later(250 * k, function () { st[t] = 'todo'; plDraw(a, st.slice(), SLOT_A); }); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18, 19], say: 'Work through the list in order. Step 1 goes <b>doing</b> → <b>done</b>.', run: function (a) {
        a.rm('ag1-pl-pn', 'glow');
        plDraw(a, ['doing', 'todo', 'todo', 'todo', null], SLOT_A);
        a.later(700, function () { plDraw(a, ['done', 'todo', 'todo', 'todo', null], SLOT_A); });
      }, wait: 2600 },
      { line: [16, 18, 4, 5, 6], say: 'Step 2 tries to fetch sales from the database… and the tool raises <b>TimeoutError</b>.', run: function (a) {
        plDraw(a, ['done', 'doing', 'todo', 'todo', null], SLOT_A);
        a.later(700, function () {
          plDraw(a, ['done', 'failed', 'todo', 'todo', null], SLOT_A);
          a.add('ag1-pl-r1', 'shake');
          a.show('ag1-pl-err');
          a.text('ag1-pl-eh', 'step 2 failed');
          a.text('ag1-pl-eb', 'TimeoutError: <b>db timeout</b>');
        });
      }, wait: 2800 },
      { line: [20, 21], say: 'Don’t pretend it worked, and don’t give up. Mark it <b>failed</b> and tell the planner <b>what went wrong</b>.', run: function (a) {
        a.rm('ag1-pl-r1', 'shake');
        a.show('ag1-pl-err');
        a.text('ag1-pl-eh', 'step 2 failed'); a.text('ag1-pl-eb', 'TimeoutError: <b>db timeout</b>');
        a.add('ag1-pl-pn', 'glow'); a.set('ag1-pl-pnv', 'thinking: new route?');
        a.send('ag1-pl-err', 'ag1-pl-pn', 'db timeout', 'bad');
      }, wait: 2800 },
      { line: [1, 22, 23], say: '<b>Re-plan</b>: the planner adds “Load backup CSV” right after the failed step. The later steps move down.', run: function (a) {
        a.set('ag1-pl-pnv', '+1 step: backup CSV');
        tone(a, 'ag1-pl-err', 'amber');
        a.text('ag1-pl-eh', 're-planned');
        a.text('ag1-pl-eb', 'new step 3: <b>Load backup CSV</b>');
        plDraw(a, ['done', 'failed', 'todo', 'todo', null], SLOT_A);
        a.later(400, function () { plDraw(a, ['done', 'failed', 'todo', 'todo', 'todo'], SLOT_B); a.add('ag1-pl-r4', 'glow'); });
      }, wait: 3000 },
      { line: [14, 15, 16, 18, 19], say: 'The loop carries on with the new step 3. The backup CSV loads fine: <b>done</b>.', run: function (a) {
        a.rm('ag1-pl-pn', 'glow'); a.rm('ag1-pl-r4', 'glow');
        plDraw(a, ['done', 'failed', 'todo', 'todo', 'doing'], SLOT_B);
        a.later(700, function () { plDraw(a, ['done', 'failed', 'todo', 'todo', 'done'], SLOT_B); });
      }, wait: 2600 },
      { line: [14, 15, 16, 18, 19, 24], say: 'Then the remaining steps: sum by region ✓, email the team ✓.', run: function (a) {
        plDraw(a, ['done', 'failed', 'doing', 'todo', 'done'], SLOT_B);
        a.later(500, function () { plDraw(a, ['done', 'failed', 'done', 'doing', 'done'], SLOT_B); });
        a.later(1000, function () { plDraw(a, ['done', 'failed', 'done', 'done', 'done'], SLOT_B); });
      }, wait: 2800 },
      { line: [14, 24], say: 'The board shows <b>' + PL_DONE + ' done</b> and <b>' + PL_FAILS + ' failed</b> with a recovery. The goal is reached.', run: function (a) {
        plDraw(a, ['done', 'failed', 'done', 'done', 'done'], SLOT_B);
        a.add('ag1-pl-cnt', 'glow');
        tone(a, 'ag1-pl-goal', 'green');
        a.text('ag1-pl-gd', ' · ✓ sent');
      }, wait: 3000 },
      { line: [12, 14, 22], say: 'Plan first, track every step, and change the plan when reality changes.', run: function (a) {
        a.rm('ag1-pl-cnt', 'glow');
        a.show('ag1-pl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'agent-loop': {
      facts: [
        ['Agent', 'A model in a loop that can take actions (tool calls) and see their results until a goal is met'],
        ['One turn', 'Think → choose an action → your code runs the tool → the result is appended to <code>messages</code>'],
        ['Stop conditions', 'The model gives a final answer, or a limit is hit: max steps, max time, max cost'],
        ['Also called', 'ReAct (reason + act), the tool-use loop, or the agentic loop']
      ],
      pitfalls: [
        'No step limit: a confused model can call the same tool forever and burn money.',
        'Throwing away tool results instead of appending them — the model then repeats the same call.',
        'Letting the messages list grow without limit until it no longer fits in the context window.'
      ],
      uses: [
        'Coding assistants that read files, run tests and edit code until the tests pass.',
        'Support bots that look up an order, check a policy, then reply.',
        'Research agents that search, read pages and write a summary.'
      ],
      interview: [
        { q: 'What makes an “agent” different from a single LLM call?', a: 'A single call maps one prompt to one reply. An agent runs in a loop: it can call tools, see their results, and decide the next step until the goal is reached or a limit stops it.' },
        { q: 'How does an agent know when to stop?', a: 'The model returns a final answer instead of a tool call. As a safety net, the code also stops after a maximum number of steps, time or tokens.' },
        { q: 'Why is the whole message history sent on every turn?', a: 'The model has no memory between calls. The messages list is its working memory, so every past action and observation must be sent again.' }
      ]
    },

    'tool-calling': {
      facts: [
        ['Tool definition', 'A <code>name</code>, a <code>description</code> and a JSON schema for the arguments'],
        ['Tool call', 'The model returns structured data such as <code>{name, arguments}</code>, not a result'],
        ['Tool result', 'Your code runs the tool and sends the output back as a <b>tool</b> message'],
        ['Descriptions matter', 'The model chooses tools mainly from their names and descriptions']
      ],
      pitfalls: [
        'Running a call without validating it: types, required fields, allowed values and permissions.',
        'Vague descriptions, so the model picks the wrong tool or invents arguments.',
        'Crashing on a bad call instead of returning the error so the model can fix it.'
      ],
      uses: [
        'Looking up live data: weather, stock, order status, calendar.',
        'Taking actions: sending an email, creating a ticket, booking a room.',
        'Exact work models are bad at: maths, database queries, running code.'
      ],
      interview: [
        { q: 'Who actually executes a tool — the model or your code?', a: 'Your code. The model only outputs a structured request. Your application validates it, runs the function and returns the result.' },
        { q: 'Why validate tool arguments if the schema was given to the model?', a: 'The model can still produce missing fields, wrong types or values outside the allowed set. Validation protects your systems and lets you return a clear error the model can correct.' },
        { q: 'What should you put in a tool description?', a: 'What the tool does, when to use it and when not to, what each argument means, its units or format, and what it returns.' }
      ]
    },

    'agent-memory': {
      facts: [
        ['Short-term memory', 'The messages in the current context window; lost when the session ends'],
        ['Long-term memory', 'Facts saved outside the model (database, files, vector store) and loaded back later'],
        ['Summarising', 'Replace old turns with a short summary when the context gets full'],
        ['Recall', 'Look up relevant saved facts and put them in the prompt at the start of a session']
      ],
      pitfalls: [
        'Saving everything: the store fills with noise and the wrong facts get recalled.',
        'Summaries that drop a detail the user cares about, such as a date or a number.',
        'Storing personal data without consent or a way to delete it.'
      ],
      uses: [
        'Assistants that remember your name, language or preferences.',
        'Long chats that keep going by summarising older turns.',
        'Agents that keep notes or a to-do file across many work sessions.'
      ],
      interview: [
        { q: 'What is the difference between short-term and long-term memory in an agent?', a: 'Short-term memory is what is in the context window right now. Long-term memory is stored outside the model and must be retrieved and added to the context to be used.' },
        { q: 'What can you do when a conversation no longer fits in the context window?', a: 'Drop the oldest turns, summarise them into a short note, or move facts to long-term storage and retrieve only what is relevant.' },
        { q: 'How do you decide what to save to long-term memory?', a: 'Save stable, reusable facts such as preferences, decisions and key results. Skip small talk and data that will soon be stale.' }
      ]
    },

    'planning': {
      facts: [
        ['Decomposition', 'Split a goal into small, ordered sub-tasks that each need one or a few tool calls'],
        ['Status tracking', 'Each task is todo, doing, done or failed, so progress is visible'],
        ['Re-planning', 'When a step fails, feed the error back and let the planner change the remaining plan'],
        ['Plan-and-execute', 'A common pattern: one call writes the plan, then a loop executes it step by step']
      ],
      pitfalls: [
        'Ignoring a failed step and carrying on as if it worked.',
        'Plans that are too vague (“do the report”) or far too detailed to follow.',
        'Re-planning forever: cap the number of retries and ask a human when stuck.'
      ],
      uses: [
        'Coding agents that keep a to-do list for a multi-file change.',
        'Data agents that fetch, clean, analyse and report in stages.',
        'Travel or shopping agents that search, compare, then book.'
      ],
      interview: [
        { q: 'Why make a plan instead of acting one step at a time?', a: 'A plan keeps a long task on track, shows progress, makes it easier to spot a failed step and lets a human review the approach before work begins.' },
        { q: 'What should an agent do when a step fails?', a: 'Record the failure, pass the error back to the planner, and change the plan — retry, use another route or ask for help — instead of hiding the error.' },
        { q: 'How do you stop re-planning from looping forever?', a: 'Limit retries per step and total steps, detect repeated failures, and escalate to a human when the limits are reached.' }
      ]
    }
  });
})();
