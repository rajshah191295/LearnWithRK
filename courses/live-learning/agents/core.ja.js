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
    a.text('ag1-al-cs', done ? '完了 ✓' : 'ステップ');
  };
  var alVals = function (a, m, ac, t, o) {
    a.text('ag1-al-nmv', m); a.text('ag1-al-nav', ac); a.text('ag1-al-ntv', t); a.text('ag1-al-nov', o);
  };

  S.push({
    level: 'core', id: 'agent-loop', title: 'エージェントループ', pillar: 'コアループ', file: 'agent.py',
    tag: 'エージェントとはループです。モデルが<b>考え</b>、<b>アクション</b>を選び、ツールが実行され、<b>結果</b>が戻されます。これを完了するまで繰り返します。',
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
      I('ag1-al-goal', 30, 12, 'ゴール: <b>How hot is Lisbon in °F?</b>', { cls: 'chip blue big hidden' }) +
      I('ag1-al-reg', 20, 56, '<span class="region-l">エージェントループ</span>', { w: 420, h: 322, cls: 'region hidden' }) +
      node('ag1-al-nm', 145, 74, 150, 58, '🧠', 'モデル', '考えて選ぶ', 'purple') +
      node('ag1-al-na', 284, 190, 150, 58, '➜', 'アクション', 'ツールを選ぶ', 'blue') +
      node('ag1-al-nt', 145, 296, 150, 58, '🔧', 'ツール実行', 'あなたのコード', 'amber') +
      node('ag1-al-no', 26, 190, 150, 58, '👁', '観察', '結果 → msgs', 'green') +
      I('ag1-al-c', 186, 186, '<div class="ag1-cs" id="ag1-al-cs">ステップ</div><div class="ag1-cn" id="ag1-al-cn">0 / ' + AL_MAX + '</div>' +
        '<div class="ag1-dots">' + range(AL_MAX).map(function (k) { return '<i id="ag1-al-d' + k + '"></i>'; }).join('') + '</div>',
        { w: 68, h: 68, cls: 'ag1-count gray hidden' }) +
      I('ag1-al-mr', 460, 56, '<span class="region-l">messages · エージェントの作業記憶</span>', { w: 320, h: 322, cls: 'region hidden' }) +
      I('ag1-al-len', 472, 82, 'len(msgs) = <b>0</b>', { cls: 'label hidden' }) +
      AL_M.map(function (m, i) { return msg('ag1-al-m' + i, 472, 108 + i * 44, 296, m[0], m[1], m[2]); }).join('') +
      I('ag1-al-note', 20, 392, '<b>安全策:</b> max_steps = ' + AL_MAX + '。混乱したモデルは永遠にループしかねないため、ループには必ず上限を設けます。 ' +
        '今回の実行で必要だったステップ数: <b>' + AL_USED + '</b>。', { w: 760, cls: 'ag1-note ag1-center amber hidden' }) +
      moral('ag1-al-moral', 398, '考える → 行動する → 観察する → 繰り返す、ゴールを達成するまで'),
    steps: [
      { line: [13, 14, 24], say: 'ユーザーがエージェントに<b>ゴール</b>を与えます。それが <b>messages</b> というリストの最初の要素になります。', run: function (a) {
        a.show('ag1-al-goal ag1-al-reg ag1-al-mr ag1-al-len ag1-al-c');
        a.show(alAllNodes); a.draw(alAllArcs);
        alVals(a, '考えて選ぶ', 'ツールを選ぶ', 'あなたのコード', '結果 → msgs');
        alStep(a, 0, false); alFocus(a, '');
        alMsgs(a, 1);
      }, wait: 2600 },
      { line: [15, 16], say: 'ターン 1: <b>モデル</b>がすべてのメッセージを読み、「まず今日の気温が必要だ」と考えます。', run: function (a) {
        alStep(a, 1, false); alFocus(a, 'm');
        a.set('ag1-al-nmv', 'まず気温が必要');
        a.send('ag1-al-m0', 'ag1-al-nm', '1 件読む');
      }, wait: 2600 },
      { line: [16, 17], say: '<b>アクション</b>を選びます: city = Lisbon で weather ツールを呼び出します。この選択もメッセージとして保存されます。', run: function (a) {
        alFocus(a, 'a');
        a.set('ag1-al-nav', 'weather(Lisbon)');
        alMsgs(a, 2);
      }, wait: 2600 },
      { line: [20, 21, 0], say: '<b>ツールを実行する</b>のはあなたのコードです。モデル自身は何も実行しません。ツールは <b>' + AL_C + '</b> °C を返します。', run: function (a) {
        alFocus(a, 't');
        a.set('ag1-al-ntv', '→ ' + AL_C);
      }, wait: 2600 },
      { line: 22, say: '<b>観察</b>結果がツールメッセージとして戻されます。リストのメッセージは <b>3</b> 件になりました。', run: function (a) {
        alFocus(a, 'o');
        a.set('ag1-al-nov', 'tool: ' + AL_C);
        alMsgs(a, 3);
        a.send('ag1-al-no', 'ag1-al-m2', String(AL_C));
      }, wait: 2600 },
      { line: [15, 16, 20, 21, 22], say: 'ターン 2: モデルは 21 °C を見て <b>to_f(c=21)</b> を呼び出します。ツールは <b>' + AL_F + '</b> を返します。メッセージは <b>5</b> 件になりました。', run: function (a) {
        alStep(a, 2, false);
        alFocus(a, 'm'); a.set('ag1-al-nmv', '°F に変換');
        a.later(500, function () { alFocus(a, 'a'); a.set('ag1-al-nav', 'to_f(c=' + AL_C + ')'); alMsgs(a, 4); });
        a.later(1000, function () { alFocus(a, 't'); a.set('ag1-al-ntv', '→ ' + AL_F); });
        a.later(1500, function () { alFocus(a, 'o'); a.set('ag1-al-nov', 'tool: ' + AL_F); alMsgs(a, 5); });
      }, wait: 3400 },
      { line: [16, 18, 19], say: 'ターン 3: 必要な情報がそろったので、モデルはツール呼び出しではなく<b>回答</b>を書きます。これが<b>停止条件</b>です。', run: function (a) {
        alStep(a, 3, true);
        alFocus(a, 'm'); a.rm(alAllArcs, 'ag1-hot');
        alVals(a, 'すぐ回答できる', 'なし: 回答', '不要', '–');
        a.add('ag1-al-na ag1-al-nt ag1-al-no', 'dim');
        alMsgs(a, 6);
      }, wait: 3200 },
      { line: [13, 15, 23], say: 'モデルがいつまでも回答しなくても、<b>max_steps</b> がループを終わらせます。今回の実行は <b>' + AL_USED + ' / ' + AL_MAX + '</b> ステップで完了しました。', run: function (a) {
        a.rm('ag1-al-na ag1-al-nt ag1-al-no', 'dim');
        alFocus(a, '');
        a.add('ag1-al-c', 'glow');
        a.show('ag1-al-note');
      }, wait: 3400 },
      { line: [15, 16, 20, 21, 22], say: 'どんなに大きなエージェントも、このループです。考える、行動する、観察する、繰り返す。', run: function (a) {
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
    level: 'core', id: 'tool-calling', title: 'ツール呼び出し', pillar: 'ツール', file: 'tools.py',
    tag: 'ツールは<b>名前</b>、<b>説明</b>、<b>JSON スキーマ</b>でできています。モデルは呼び出しを依頼するだけで、それを確認して実行するのは<b>あなたのコード</b>です。',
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
      I('ag1-tc-q', 330, 12, 'ユーザー: <b>Lisbon in °F?</b>', { cls: 'chip blue hidden' }) +
      I('ag1-tc-def', 20, 52, '<div class="hd">ツール定義</div>' +
        '<div class="ag1-dr" id="ag1-tc-d0"><i>name</i><b>weather</b></div>' +
        '<div class="ag1-dr" id="ag1-tc-d1"><i>description</i><b class="ag1-wrap">Temperature in a city</b></div>' +
        '<div class="ag1-dr" id="ag1-tc-d2"><i>input schema</i>' +
          '<div class="ag1-sch">city: <b>string</b> · <em>required</em></div>' +
          '<div class="ag1-sch">unit: <b>"C" | "F"</b> · optional</div></div>',
        { w: 262, cls: 'card purple hidden' }) +
      node('ag1-tc-m', 330, 76, 132, 58, '🧠', 'モデル', 'ツールを読む', 'purple') +
      I('ag1-tc-call', 296, 158, '<div class="hd">ツール呼び出し · JSON</div><div class="ag1-json" id="ag1-tc-cj">' + tcCall(TC_TRY[0]) + '</div>',
        { w: 200, cls: 'card blue hidden' }) +
      I('ag1-tc-code', 530, 52, '<div class="hd">あなたのコード</div>' +
        ['検証: city はあるか？', '検証: unit は C か F か？', 'weather() を実行'].map(function (t, k) {
          return '<div class="ag1-ck gray" id="ag1-tc-k' + k + '"><b class="ag1-cm" id="ag1-tc-k' + k + 'm">…</b>' +
            '<span id="ag1-tc-k' + k + 't">' + t + '</span></div>';
        }).join(''), { w: 258, cls: 'card amber hidden' }) +
      I('ag1-tc-ml', 30, 288, 'モデルに返されるメッセージ', { cls: 'label hidden' }) +
      msg('ag1-tc-a0', 30, 308, 290, 'assistant', 'weather(unit="' + TC_TRY[0] + '")', 'purple') +
      msg('ag1-tc-t0', 330, 308, 440, 'tool', 'unit must be C or F', 'red') +
      msg('ag1-tc-a1', 30, 350, 290, 'assistant', 'weather(unit="' + TC_TRY[1] + '")', 'purple') +
      msg('ag1-tc-t1', 330, 350, 440, 'tool', String(TC_F), 'green') +
      moral('ag1-tc-moral', 398, 'モデルはツールを依頼する。確認して実行するのはあなたのコード。'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'ツールは 3 つの要素でできています: <b>名前</b>、モデルが読む<b>説明</b>、引数の <b>JSON スキーマ</b>です。', run: function (a) {
        a.show('ag1-tc-def');
        a.rm(TC_DEF, 'ag1-hl');
        TC_DEF.forEach(function (id, k) {
          a.later(500 * k, function () { a.rm(TC_DEF, 'ag1-hl'); a.add(id, 'ag1-hl'); });
        });
        a.later(1600, function () { a.rm(TC_DEF, 'ag1-hl'); });
      }, wait: 3000 },
      { line: [18, 20], say: 'モデルには会話<b>と</b>、使ってよいツールの一覧を送ります。', run: function (a) {
        a.show('ag1-tc-q ag1-tc-m'); a.draw('ag1-tc-w0');
        a.add('ag1-tc-m', 'glow');
        a.send('ag1-tc-def', 'ag1-tc-m', 'tools=[weather]');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12, 20], say: 'モデルは何も実行<b>しません</b>。ツール名と引数からなる<b>構造化された呼び出し</b>を返すだけです。', run: function (a) {
        a.rm('ag1-tc-m', 'glow');
        a.text('ag1-tc-mv', '呼び出しを書く');
        a.draw('ag1-tc-w1'); a.show('ag1-tc-call');
        a.text('ag1-tc-cj', tcCall(TC_TRY[0]));
        a.add('ag1-tc-call', 'glow');
      }, wait: 2800 },
      { line: [14, 15, 16, 21, 22], say: '引数をうのみにしてはいけません。あなたのコードが<b>検証</b>します: city はある ✓、しかし unit の <b>"K"</b> は C でも F でもない ✗。', run: function (a) {
        a.rm('ag1-tc-call', 'glow');
        a.draw('ag1-tc-w2'); a.show('ag1-tc-code');
        tcCheck(a, 0, ''); tcCheck(a, 1, ''); tcCheck(a, 2, '', 'weather() を実行');
        a.later(400, function () { tcCheck(a, 0, 'ok'); });
        a.later(900, function () { tcCheck(a, 1, 'bad'); a.add('ag1-tc-call', 'ag1-badu'); });
      }, wait: 3000 },
      { line: [22, 23, 24], say: '無効なので、ツールは実行<b>されません</b>。エラーは<b>ツールメッセージ</b>として返され、モデルが呼び出しを直せるようにします。', run: function (a) {
        tcCheck(a, 0, 'ok'); tcCheck(a, 1, 'bad'); tcCheck(a, 2, 'skip', 'weather() を実行: スキップ');
        a.draw('ag1-tc-w3');
        a.show('ag1-tc-ml ag1-tc-a0 ag1-tc-t0');
        a.add('ag1-tc-t0', 'glow');
      }, wait: 3000 },
      { line: [9, 19, 20], say: 'ターン 2: モデルはエラーを読み、<b>修正した</b>呼び出しを送ります — unit は <b>"F"</b> です。', run: function (a) {
        a.rm('ag1-tc-t0', 'glow'); a.rm('ag1-tc-call', 'ag1-badu');
        a.add('ag1-tc-m', 'glow');
        a.send('ag1-tc-t0', 'ag1-tc-m', 'error', 'bad');
        a.later(600, function () {
          a.rm('ag1-tc-m', 'glow');
          a.set('ag1-tc-cj', tcCall(TC_TRY[1]));
          tcCheck(a, 0, ''); tcCheck(a, 1, ''); tcCheck(a, 2, '', 'weather() を実行');
        });
      }, wait: 2800 },
      { line: [15, 16, 22], say: 'もう一度検証します: city ✓、unit ✓。この呼び出しは安全に実行できます。', run: function (a) {
        a.rm('ag1-tc-m', 'glow');
        a.later(300, function () { tcCheck(a, 0, 'ok'); });
        a.later(700, function () { tcCheck(a, 1, 'ok'); });
      }, wait: 2600 },
      { line: [6, 7, 22, 24], say: 'ここであなたのコードが <b>weather()</b> を実行します: 21 × 9 / 5 + 32 = <b>' + TC_F + ' °F</b>。結果はツールメッセージとして返されます。', run: function (a) {
        tcCheck(a, 0, 'ok'); tcCheck(a, 1, 'ok');
        tcCheck(a, 2, 'ok', 'weather() を実行済み → <b>' + TC_F + '</b>');
        a.show('ag1-tc-a1 ag1-tc-t1');
        a.add('ag1-tc-t1', 'glow');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'モデルは<b>依頼する</b>だけです。呼び出しが有効かどうかを判断し、実際に処理するのはあなたのコードです。', run: function (a) {
        a.rm('ag1-tc-t1', 'glow');
        a.show('ag1-tc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Memory ======================= */
  var ME_WIN = 6, ME_OLD = 4;
  /* session 1 messages: role key, text, tone */
  var ME_M = [
    ['user', '京都旅行を計画して', 'blue'],
    ['assistant', 'もちろんです！日程はいつですか？', 'purple'],
    ['user', '5 月 3〜6 日。ベジタリアンです', 'blue'],
    ['assistant', '了解: ベジタリアン。', 'purple'],
    ['user', '予算は 1 泊 $100', 'blue'],
    ['assistant', 'では、ホテルを探します…', 'purple'],
    ['user', '駅の近くはありますか？', 'blue']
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
    level: 'core', id: 'agent-memory', title: 'メモリ', pillar: 'メモリ', file: 'memory.py',
    tag: '<b>短期</b>記憶はコンテキストウィンドウで、いずれ埋まります。<b>長期</b>記憶は事実を保存し、後のセッションで思い出せるようにします。',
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
      I('ag1-me-ses', 30, 12, '<b id="ag1-me-sest">セッション 1 · 月曜日</b>', { cls: 'chip blue big hidden' }) +
      I('ag1-me-st', 30, 50, '<span class="region-l">短期 · コンテキストウィンドウ · ' + ME_WIN + ' 件のメッセージ</span>', { w: 440, h: 296, cls: 'region hidden' }) +
      range(ME_WIN).map(function (s) { return I('ag1-me-sl' + s, 44, ME_SY(s), '', { w: 412, h: 32, cls: 'ag1-slot hidden' }); }).join('') +
      ME_M.map(function (m, i) { return msg('ag1-me-m' + i, 44, ME_SY(Math.min(i, ME_WIN - 1)), 412, m[0], m[1], m[2]); }).join('') +
      msg('ag1-me-sum', 44, ME_SY(0), 412, 'system', 'Kyoto trip May 3–6; vegetarian', 'gray') +
      msg('ag1-me-k', 44, ME_SY(0), 412, 'system', ME_KNOWN, 'gray') +
      msg('ag1-me-u2', 44, ME_SY(1), 412, 'user', 'Book dinner', 'blue') +
      msg('ag1-me-a2', 44, ME_SY(2), 412, 'assistant', '近くのベジタリアン向けのお店を 3 つ紹介します。', 'green') +
      I('ag1-me-bar', 44, 308, '<span class="ag1-bl">使用量</span><span class="ag1-bar"><i id="ag1-me-barf"></i></span><b id="ag1-me-barv">0 / ' + ME_WIN + '</b>',
        { w: 412, h: 26, cls: 'ag1-meter green hidden' }) +
      I('ag1-me-over', 500, 362, '7 &gt; ' + ME_WIN + ' · ウィンドウが満杯！', { cls: 'chip red hidden' }) +
      I('ag1-me-lt', 500, 50, '<span class="region-l">長期 · メモリストア</span>', { w: 280, h: 170, cls: 'region hidden' }) +
      ME_FACTS.map(function (f, k) {
        return I('ag1-me-f' + k, 514, 84 + k * 46, '<i>' + f[0] + '</i><b>' + f[1] + '</b>', { w: 252, h: 36, cls: 'ag1-fact purple hidden' });
      }).join('') +
      I('ag1-me-ltn', 514, 186, 'ディスクに保存 · セッションをまたいで残る', { w: 252, cls: 'label ag1-center hidden' }) +
      I('ag1-me-card', 500, 236, '<div class="hd" id="ag1-me-ch">–</div><div class="ag1-ct" id="ag1-me-cb">–</div>', { w: 280, cls: 'card amber hidden' }) +
      moral('ag1-me-moral', 398, 'コンテキストは忘れる。メモリストアは覚えている。'),
    steps: [
      { line: [0, 1], say: 'エージェントには 2 種類の記憶があります: <b>コンテキストウィンドウ</b>（短期）と<b>メモリストア</b>（長期）です。', run: function (a) {
        a.show('ag1-me-ses ag1-me-st ag1-me-bar ag1-me-lt ag1-me-ltn');
        a.show(ids('ag1-me-sl', ME_WIN));
        meMeter(a, 0);
      }, wait: 2800 },
      { line: [6, 7, 13, 14], say: 'セッション 1: 各ターンがコンテキストに追加されます。モデルは呼び出しのたびにそのすべてを読み直します。', run: function (a) {
        var sl = [null, null, null, null, null, null, null];
        range(4).forEach(function (i) { a.later(300 * i, function () { sl[i] = i; mePlace(a, sl); meMeter(a, i + 1); }); });
      }, wait: 2800 },
      { line: [15, 16], say: '「ベジタリアンです」は残す価値のある事実なので、エージェントは長期ストアに<b>保存</b>します。', run: function (a) {
        mePlace(a, [0, 1, 2, 3, null, null, null]); meMeter(a, 4);
        a.add('ag1-me-m2', 'glow');
        a.send('ag1-me-m2', 'ag1-me-f0', 'diet = vegetarian');
        a.later(600, function () { meFact(a, 1); });
      }, wait: 2800 },
      { line: [7, 17], say: 'さらに 2 ターン。予算も保存され、ウィンドウは<b>満杯</b>になりました — ' + ME_WIN + ' / ' + ME_WIN + '。', run: function (a) {
        a.rm('ag1-me-m2', 'glow');
        mePlace(a, [0, 1, 2, 3, 4, 5, null]); meMeter(a, ME_WIN);
        a.add('ag1-me-m4', 'glow');
        a.send('ag1-me-m4', 'ag1-me-f1', 'budget');
        a.later(600, function () { meFact(a, 2); a.rm('ag1-me-m4', 'glow'); });
      }, wait: 2800 },
      { line: [7, 8], say: '7 件目のメッセージが届きます。7 &gt; ' + ME_WIN + 'なので収まりません。何かを外す必要があります。', run: function (a) {
        a.rm('ag1-me-m4', 'glow'); meFact(a, 2);
        mePlace(a, [0, 1, 2, 3, 4, 5, -1]); meMeter(a, ME_WIN + 1);
        a.show('ag1-me-over'); a.add('ag1-me-m6', 'shake');
      }, wait: 2800 },
      { line: [9, 10, 3, 4], say: 'エージェントは削除する代わりに<b>要約</b>します。最も古い ' + ME_OLD + ' 件のメッセージを<b>1 つ</b>の短いメモにまとめます。', run: function (a) {
        a.rm('ag1-me-m6', 'shake');
        a.add(meRows.slice(0, ME_OLD), 'dim');
        a.show('ag1-me-card');
        a.text('ag1-me-ch', '古いターンを要約');
        a.text('ag1-me-cb', '<b>' + ME_OLD + '</b> 件の古いメッセージ → <b>1</b> 件の要約。細部は消えますが、重要な事実は残ります。');
        a.later(500, function () {
          meRows.slice(0, ME_OLD).forEach(function (id) { a.move(id, 44, ME_SY(0)); });
          a.hide(meRows.slice(0, ME_OLD));
          a.show('ag1-me-sum'); a.add('ag1-me-sum', 'glow');
        });
      }, wait: 3000 },
      { line: 11, say: 'コンテキストは要約 + 直近 3 件のメッセージになりました: <b>' + ME_AFTER + ' / ' + ME_WIN + '</b>。会話を続ける余裕があります。', run: function (a) {
        a.rm(meRows, 'dim'); a.rm('ag1-me-sum', 'glow');
        a.show('ag1-me-sum'); a.hide('ag1-me-over');
        mePlace(a, [null, null, null, null, 1, 2, 3]); meMeter(a, ME_AFTER);
        a.text('ag1-me-cb', '<b>' + ME_OLD + '</b> 件の古いメッセージ → <b>1</b> 件の要約。コンテキスト: ' + ME_AFTER + ' / ' + ME_WIN + '。');
      }, wait: 2800 },
      { line: [19, 20], say: '1 週間後、<b>新しいセッション</b>が始まります。コンテキストウィンドウは空ですが、メモリストアは残っています。', run: function (a) {
        a.set('ag1-me-sest', 'セッション 2 · 翌週');
        tone(a, 'ag1-me-ses', 'green');
        mePlace(a, [null, null, null, null, null, null, null]); a.hide('ag1-me-sum');
        meMeter(a, 0);
        a.add(ids('ag1-me-f', ME_FACTS.length), 'glow');
        a.text('ag1-me-ch', '新しいセッション');
        a.text('ag1-me-cb', '短期記憶はゼロから始まります。長期の事実は保存されたままです。');
      }, wait: 2800 },
      { line: [21, 22, 23, 24], say: 'エージェントは保存された事実をコンテキストに<b>呼び戻し</b>ます。夕食の予約を頼まれると、聞き直さずに<b>ベジタリアン</b>向けのお店を選びます。', run: function (a) {
        a.rm(ids('ag1-me-f', ME_FACTS.length), 'glow');
        a.show('ag1-me-k');
        a.send('ag1-me-f0', 'ag1-me-k', 'recall');
        a.later(500, function () { a.show('ag1-me-u2'); meMeter(a, 2); });
        a.later(1000, function () { a.show('ag1-me-a2'); a.add('ag1-me-a2', 'glow'); meMeter(a, 3); });
        a.text('ag1-me-ch', 'recall');
        a.text('ag1-me-cb', '保存した好みを後のセッションで使用: <b>diet = vegetarian</b>。');
      }, wait: 3200 },
      { line: [1, 8, 21], say: '短期記憶は要約で小さく保つ。残すべきものは長期記憶へ。', run: function (a) {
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
    todo: ['todo', 'gray'], doing: ['実行中…', 'blue'], done: ['完了 ✓', 'green'], failed: ['失敗 ✗', 'red']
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
    level: 'core', id: 'planning', title: '計画とタスク分解', pillar: 'プランニング', file: 'planner.py',
    tag: '大きなゴールを<b>順序付きのサブタスク</b>に分解し、それぞれの<b>ステータス</b>を追跡し、ステップが失敗したら<b>再計画</b>します。',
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
      I('ag1-pl-goal', 30, 12, 'ゴール: <b>Send the weekly sales report</b><b id="ag1-pl-gd"></b>', { cls: 'chip amber big hidden' }) +
      node('ag1-pl-pn', 30, 74, 190, 62, '🧠', 'プランナー（モデル）', 'ゴールを読む', 'purple') +
      I('ag1-pl-err', 30, 150, '<div class="hd" id="ag1-pl-eh">–</div><div class="ag1-ct" id="ag1-pl-eb">–</div>', { w: 190, cls: 'card red hidden' }) +
      I('ag1-pl-cnt', 30, 250, '<div class="hd">ステータスボード</div><div class="ag1-grid">' +
        ['todo', 'doing', 'done', 'failed'].map(function (k) {
          return '<div class="ag1-cr ' + PL_ST[k][1] + '"><i>' + PL_ST[k][0] + '</i><b id="ag1-pl-c' + k + '">0</b></div>';
        }).join('') + '</div>', { w: 190, cls: 'card gray hidden' }) +
      I('ag1-pl-pr', 238, 52, '<span class="region-l">計画 · 順番どおり</span>', { w: 544, h: 326, cls: 'region hidden' }) +
      PL_T.map(function (t, k) {
        return I('ag1-pl-r' + k, 250, PL_Y(SLOT_A[k]), '<b class="ag1-pn" id="ag1-pl-r' + k + 'n">' + (SLOT_A[k] + 1) + '</b>' +
          '<span class="ag1-pt">' + t + '</span><b class="ag1-ps" id="ag1-pl-r' + k + 's">todo</b>',
          { w: 520, h: 42, cls: 'ag1-task gray hidden' });
      }).join('') +
      moral('ag1-pl-moral', 398, '分解し、すべてのステップを追跡し、失敗したら再計画する'),
    steps: [
      { line: 11, say: '「週次の売上レポートを送る」というゴールは、<b>1 つ</b>のアクションには大きすぎます。', run: function (a) {
        a.show('ag1-pl-goal ag1-pl-pn ag1-pl-pr ag1-pl-cnt');
        plDraw(a, [null, null, null, null, null], SLOT_A);
      }, wait: 2400 },
      { line: [0, 2, 3, 7, 8, 9, 12], say: 'プランナーはそれを順序付きの 4 つの小さなサブタスクに<b>分解</b>します。どれも <b>todo</b> から始まります。', run: function (a) {
        a.add('ag1-pl-pn', 'glow'); a.set('ag1-pl-pnv', '4 ステップを書く');
        var st = [null, null, null, null, null];
        PL_INIT.forEach(function (t, k) { a.later(250 * k, function () { st[t] = 'todo'; plDraw(a, st.slice(), SLOT_A); }); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18, 19], say: 'リストを順番に処理します。ステップ 1 は <b>doing</b> → <b>done</b> になります。', run: function (a) {
        a.rm('ag1-pl-pn', 'glow');
        plDraw(a, ['doing', 'todo', 'todo', 'todo', null], SLOT_A);
        a.later(700, function () { plDraw(a, ['done', 'todo', 'todo', 'todo', null], SLOT_A); });
      }, wait: 2600 },
      { line: [16, 18, 4, 5, 6], say: 'ステップ 2 はデータベースから売上を取得しようとしますが…ツールが <b>TimeoutError</b> を送出します。', run: function (a) {
        plDraw(a, ['done', 'doing', 'todo', 'todo', null], SLOT_A);
        a.later(700, function () {
          plDraw(a, ['done', 'failed', 'todo', 'todo', null], SLOT_A);
          a.add('ag1-pl-r1', 'shake');
          a.show('ag1-pl-err');
          a.text('ag1-pl-eh', 'ステップ 2 失敗');
          a.text('ag1-pl-eb', 'TimeoutError: <b>db timeout</b>');
        });
      }, wait: 2800 },
      { line: [20, 21], say: 'うまくいったふりはせず、諦めもしません。<b>failed</b> と記録し、<b>何が問題だったか</b>をプランナーに伝えます。', run: function (a) {
        a.rm('ag1-pl-r1', 'shake');
        a.show('ag1-pl-err');
        a.text('ag1-pl-eh', 'ステップ 2 失敗'); a.text('ag1-pl-eb', 'TimeoutError: <b>db timeout</b>');
        a.add('ag1-pl-pn', 'glow'); a.set('ag1-pl-pnv', '思考中: 別ルートは？');
        a.send('ag1-pl-err', 'ag1-pl-pn', 'DB タイムアウト', 'bad');
      }, wait: 2800 },
      { line: [1, 22, 23], say: '<b>再計画</b>: プランナーは失敗したステップの直後に「Load backup CSV」を追加します。後続のステップは 1 つずつ下がります。', run: function (a) {
        a.set('ag1-pl-pnv', '+1 ステップ: バックアップ CSV');
        tone(a, 'ag1-pl-err', 'amber');
        a.text('ag1-pl-eh', '再計画');
        a.text('ag1-pl-eb', '新しいステップ 3: <b>Load backup CSV</b>');
        plDraw(a, ['done', 'failed', 'todo', 'todo', null], SLOT_A);
        a.later(400, function () { plDraw(a, ['done', 'failed', 'todo', 'todo', 'todo'], SLOT_B); a.add('ag1-pl-r4', 'glow'); });
      }, wait: 3000 },
      { line: [14, 15, 16, 18, 19], say: 'ループは新しいステップ 3 で続行します。バックアップ CSV は問題なく読み込めます: <b>done</b>。', run: function (a) {
        a.rm('ag1-pl-pn', 'glow'); a.rm('ag1-pl-r4', 'glow');
        plDraw(a, ['done', 'failed', 'todo', 'todo', 'doing'], SLOT_B);
        a.later(700, function () { plDraw(a, ['done', 'failed', 'todo', 'todo', 'done'], SLOT_B); });
      }, wait: 2600 },
      { line: [14, 15, 16, 18, 19, 24], say: '続いて残りのステップ: 地域別に集計 ✓、チームにメール ✓。', run: function (a) {
        plDraw(a, ['done', 'failed', 'doing', 'todo', 'done'], SLOT_B);
        a.later(500, function () { plDraw(a, ['done', 'failed', 'done', 'doing', 'done'], SLOT_B); });
        a.later(1000, function () { plDraw(a, ['done', 'failed', 'done', 'done', 'done'], SLOT_B); });
      }, wait: 2800 },
      { line: [14, 24], say: 'ボードには <b>' + PL_DONE + ' 件 done</b>、<b>' + PL_FAILS + ' 件 failed</b>（リカバリー済み）と表示されます。ゴールを達成しました。', run: function (a) {
        plDraw(a, ['done', 'failed', 'done', 'done', 'done'], SLOT_B);
        a.add('ag1-pl-cnt', 'glow');
        tone(a, 'ag1-pl-goal', 'green');
        a.text('ag1-pl-gd', ' · ✓ 送信済み');
      }, wait: 3000 },
      { line: [12, 14, 22], say: 'まず計画し、すべてのステップを追跡し、現実が変われば計画を変える。', run: function (a) {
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
        ['エージェント', 'ゴールを達成するまで、アクション（ツール呼び出し）を実行してその結果を確認できる、ループの中のモデル'],
        ['1 ターン', '考える → アクションを選ぶ → あなたのコードがツールを実行 → 結果を <code>messages</code> に追加'],
        ['停止条件', 'モデルが最終回答を出すか、上限（最大ステップ数、最大時間、最大コスト）に達する'],
        ['別名', 'ReAct（reason + act）、ツール使用ループ、エージェントループ']
      ],
      pitfalls: [
        'ステップ数の上限がないこと。混乱したモデルが同じツールを延々と呼び出し、お金を浪費します。',
        'ツールの結果を追加せずに捨てること。モデルは同じ呼び出しを繰り返します。',
        'messages リストを際限なく増やし、コンテキストウィンドウに収まらなくなること。'
      ],
      uses: [
        'テストが通るまで、ファイルを読み、テストを実行し、コードを編集するコーディングアシスタント。',
        '注文を調べ、ポリシーを確認してから返信するサポートボット。',
        '検索し、ページを読み、要約を書くリサーチエージェント。'
      ],
      interview: [
        { q: '「エージェント」は 1 回の LLM 呼び出しと何が違いますか？', a: '1 回の呼び出しは、1 つのプロンプトに 1 つの返答を返すだけです。エージェントはループで動き、ゴールに達するか上限で止まるまで、ツールを呼び出し、その結果を見て、次のステップを決めます。' },
        { q: 'エージェントはどうやって止めるタイミングを知るのですか？', a: 'モデルがツール呼び出しではなく最終回答を返したときです。安全策として、コード側でも最大ステップ数、時間、トークン数に達したら停止します。' },
        { q: '毎ターン、メッセージ履歴全体を送るのはなぜですか？', a: 'モデルは呼び出し間の記憶を持たないからです。messages リストがその作業記憶なので、過去のアクションと観察結果をすべて送り直す必要があります。' }
      ]
    },

    'tool-calling': {
      facts: [
        ['ツール定義', '<code>name</code>、<code>description</code>、引数の JSON スキーマ'],
        ['ツール呼び出し', 'モデルが返すのは結果ではなく、<code>{name, arguments}</code> のような構造化データ'],
        ['ツールの結果', 'あなたのコードがツールを実行し、出力を <b>tool</b> メッセージとして返す'],
        ['説明が重要', 'モデルは主に名前と説明からツールを選ぶ']
      ],
      pitfalls: [
        '型、必須フィールド、許可された値、権限を検証せずに呼び出しを実行すること。',
        '曖昧な説明。モデルが間違ったツールを選んだり、引数をでっち上げたりします。',
        '不正な呼び出しでクラッシュすること。エラーを返せば、モデルが修正できます。'
      ],
      uses: [
        '天気、在庫、注文状況、カレンダーなどのリアルタイムデータの参照。',
        'メール送信、チケット作成、部屋の予約などのアクションの実行。',
        '計算、データベースクエリ、コード実行など、モデルが苦手な正確さを要する作業。'
      ],
      interview: [
        { q: '実際にツールを実行するのはモデルですか、それともあなたのコードですか？', a: 'あなたのコードです。モデルは構造化されたリクエストを出力するだけです。アプリケーションがそれを検証し、関数を実行して結果を返します。' },
        { q: 'モデルにスキーマを渡しているのに、ツールの引数を検証するのはなぜですか？', a: 'それでもモデルは、フィールドの欠落、誤った型、許可範囲外の値を出すことがあるからです。検証はシステムを守り、モデルが修正できる明確なエラーを返せるようにします。' },
        { q: 'ツールの説明には何を書くべきですか？', a: 'ツールが何をするか、いつ使うべきか・使うべきでないか、各引数の意味、単位や形式、そして何を返すかです。' }
      ]
    },

    'agent-memory': {
      facts: [
        ['短期記憶', '現在のコンテキストウィンドウ内のメッセージ。セッションが終わると失われる'],
        ['長期記憶', 'モデルの外（データベース、ファイル、ベクトルストア）に保存し、後で読み戻す事実'],
        ['要約', 'コンテキストが埋まってきたら、古いターンを短い要約に置き換える'],
        ['再現率（Recall）', 'セッションの開始時に、保存済みの関連する事実を検索してプロンプトに入れる']
      ],
      pitfalls: [
        '何でも保存すること。ストアがノイズで埋まり、間違った事実が呼び出されます。',
        '日付や数値など、ユーザーが重視する細部が抜け落ちた要約。',
        '同意も削除手段もないまま個人データを保存すること。'
      ],
      uses: [
        '名前、言語、好みを覚えているアシスタント。',
        '古いターンを要約しながら続く長いチャット。',
        '多くの作業セッションにわたってメモや To-Do ファイルを保持するエージェント。'
      ],
      interview: [
        { q: 'エージェントの短期記憶と長期記憶の違いは何ですか？', a: '短期記憶は、今コンテキストウィンドウにあるものです。長期記憶はモデルの外に保存されており、使うには取り出してコンテキストに追加する必要があります。' },
        { q: '会話がコンテキストウィンドウに収まらなくなったら、どうしますか？', a: '最も古いターンを削除するか、短いメモに要約するか、事実を長期ストレージに移して関連するものだけを取り出します。' },
        { q: '長期記憶に何を保存するかは、どう決めますか？', a: '好み、決定事項、重要な結果など、安定して再利用できる事実を保存します。雑談や、すぐに古くなるデータは保存しません。' }
      ]
    },

    'planning': {
      facts: [
        ['分解', 'ゴールを、それぞれ 1 回か数回のツール呼び出しで済む、順序付きの小さなサブタスクに分ける'],
        ['ステータス追跡', '各タスクは todo、doing、done、failed のいずれかで、進捗が見える'],
        ['再計画', 'ステップが失敗したら、エラーを戻し、プランナーに残りの計画を変更させる'],
        ['Plan-and-execute（計画して実行）', 'よくあるパターン。1 回の呼び出しで計画を書き、その後ループで 1 ステップずつ実行する']
      ],
      pitfalls: [
        '失敗したステップを無視し、成功したかのように進めること。',
        '曖昧すぎる計画（「レポートをやる」）や、細かすぎて従えない計画。',
        '延々と再計画すること。リトライ回数に上限を設け、行き詰まったら人に聞きます。'
      ],
      uses: [
        '複数ファイルにまたがる変更のために To-Do リストを管理するコーディングエージェント。',
        '取得、クリーニング、分析、レポートを段階的に行うデータエージェント。',
        '検索し、比較してから予約する旅行・ショッピングエージェント。'
      ],
      interview: [
        { q: '1 ステップずつ行動するのではなく、計画を立てるのはなぜですか？', a: '計画があれば長いタスクが脱線せず、進捗が見え、失敗したステップを見つけやすくなり、作業の開始前に人がアプローチを確認できるからです。' },
        { q: 'ステップが失敗したとき、エージェントは何をすべきですか？', a: 'エラーを隠さずに失敗を記録し、エラーをプランナーに戻し、計画を変更します。リトライする、別のルートを使う、助けを求める、などです。' },
        { q: '再計画が永遠にループしないようにするにはどうしますか？', a: 'ステップごとのリトライ回数と総ステップ数を制限し、繰り返される失敗を検出し、上限に達したら人にエスカレーションします。' }
      ]
    }
  });
})();
