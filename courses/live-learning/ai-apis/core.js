/* Building with AI APIs track — Foundations: a chat API call, tokens & the context window, temperature, API keys.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * `client` in the code is a generic, provider-neutral stand-in, not a real SDK. Model tiers and prices are
 * fictional EXAMPLE prices per 1M tokens: small $0.25 / $1.25, medium $3 / $15, large $15 / $75 (in / out).
 * People, companies and figures are fictional examples (PaperKite is a made-up Tokyo SaaS).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Every class and id starts with taiapis-c- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'taiapis-c-note gray hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* paint(a, shown): show exactly `shown` of the lesson's ids, hide the rest */
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(' ');
      var off = all.split(' ').filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      a.show(shown);
    };
  };
  /* line index of the first code line containing s (code is never translated) */
  var at = function (lines, s) {
    for (var i = 0; i < lines.length; i++) if (lines[i].indexOf(s) >= 0) return i;
    throw new Error('ai-apis core: no code line ' + s);
  };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var row = function (role, text, roleId) {
    return '<b class="taiapis-c-role"' + (roleId ? ' id="' + roleId + '"' : '') + '>' + role + '</b><span class="taiapis-c-txt">' + text + '</span>';
  };
  var S = [];

  /* ======================= 1. Your first chat API call ======================= */
  var CC_IN1 = 42, CC_OUT1 = 38, CC_NEWQ = 12, CC_IN2 = 92;
  var CC_PRICE = [3, 15];                       /* medium tier, example $ per 1M tokens in / out */
  var CC_CALLS = 10000;
  var CC_COST = (CC_IN1 * CC_PRICE[0] + CC_OUT1 * CC_PRICE[1]) / 1e6;
  if (CC_IN1 + CC_OUT1 + CC_NEWQ !== CC_IN2 || (CC_COST * CC_CALLS).toFixed(2) !== '6.96' || CC_COST.toFixed(4) !== '0.0007')
    throw new Error('chat-call: data');
  var CC_CODE = [
    '# client: a generic stand-in for any provider, not a real SDK',
    'SYSTEM = ("You are PaperKite\'s support assistant. "',
    '          "Reply in 3 sentences or fewer.")',
    'messages = [',
    '    {"role": "user", "content": "How do I reset my password?"},',
    ']',
    'resp = client.chat(',
    '    model="medium",          # example tier',
    '    system=SYSTEM,',
    '    messages=messages,',
    '    max_tokens=300,          # cap on the answer',
    ')',
    'print(resp.text)                # the answer',
    'print(resp.stop_reason)         # "end"',
    'print(resp.usage.input_tokens)  # 42',
    'print(resp.usage.output_tokens) # 38',
    '# the API keeps no memory: send the history again',
    'messages.append({"role": "assistant", "content": resp.text})',
    'messages.append({"role": "user", "content": "And on mobile?"})',
    'resp2 = client.chat(model="medium", system=SYSTEM,',
    '                    messages=messages, max_tokens=300)',
    'print(resp2.usage.input_tokens)  # 92 = 42 + 38 + 12',
    'cost = (42 * 3 + 38 * 15) / 1_000_000  # example prices',
    'print(round(cost * 10_000, 2))         # 6.96 per 10,000 calls'
  ];
  var cc = function (s) { return at(CC_CODE, s); };
  var CC_ALL = 'taiapis-c-cc-app taiapis-c-cc-api taiapis-c-cc-w taiapis-c-cc-rq taiapis-c-cc-sys taiapis-c-cc-m0 taiapis-c-cc-m1 taiapis-c-cc-m2 ' +
    'taiapis-c-cc-par taiapis-c-cc-rs taiapis-c-cc-txt taiapis-c-cc-stop taiapis-c-cc-in taiapis-c-cc-out taiapis-c-cc-n taiapis-c-cc-moral';
  var ccPaint = painter(CC_ALL);
  /* call: 1 or 2 (which response the right side shows) */
  var ccState = function (a, shown, call) {
    ccPaint(a, shown);
    a.draw('taiapis-c-cc-w');
    a.text('taiapis-c-cc-rsl', call === 2 ? 'response · call 2' : 'response · call 1');
    a.text('taiapis-c-cc-inv', String(call === 2 ? CC_IN2 : CC_IN1));
    a.rm('taiapis-c-cc-in', 'glow');
  };
  var CC_BASE = 'taiapis-c-cc-app taiapis-c-cc-api taiapis-c-cc-w';
  var CC_REQ = CC_BASE + ' taiapis-c-cc-rq taiapis-c-cc-sys taiapis-c-cc-m0 taiapis-c-cc-par';
  var CC_RESP = CC_REQ + ' taiapis-c-cc-rs taiapis-c-cc-txt taiapis-c-cc-stop taiapis-c-cc-in taiapis-c-cc-out';

  S.push({
    level: 'core', id: 'chat-call', title: 'Your First Chat API Call', pillar: 'Basics', file: 'first_call.py',
    tag: 'A chat call sends a <b>system prompt</b> and a <b>list of messages</b> with roles, and gets back the answer text, a <b>stop reason</b> and <b>token usage</b>.',
    code: CC_CODE.join('\n'),
    html: svg(wire('taiapis-c-cc-w', 'M 200 46 L 600 46', { cls: 'taiapis-c-wire' })) +
      I('taiapis-c-cc-app', 20, 20, '<div class="hd">PaperKite app</div><small class="taiapis-c-sub">your backend</small>', { w: 180, cls: 'card blue hidden' }) +
      I('taiapis-c-cc-api', 600, 20, '<div class="hd">Model API</div><small class="taiapis-c-sub">any provider</small>', { w: 180, cls: 'card purple hidden' }) +
      I('taiapis-c-cc-rq', 20, 100, 'request', { cls: 'label hidden' }) +
      I('taiapis-c-cc-sys', 20, 122, row('system', 'You are PaperKite’s support assistant. Reply in 3 sentences or fewer.'), { w: 380, cls: 'taiapis-c-row amber hidden' }) +
      I('taiapis-c-cc-m0', 20, 172, row('user', 'How do I reset my password?'), { w: 380, cls: 'taiapis-c-row blue hidden' }) +
      I('taiapis-c-cc-m1', 20, 214, row('assistant', 'Open Settings → Security…'), { w: 380, cls: 'taiapis-c-row purple hidden' }) +
      I('taiapis-c-cc-m2', 20, 256, row('user', 'And on mobile?'), { w: 380, cls: 'taiapis-c-row blue hidden' }) +
      I('taiapis-c-cc-par', 20, 304, '<span class="taiapis-c-kv"><i>model</i><b>medium</b></span><span class="taiapis-c-kv"><i>max_tokens</i><b>300</b></span>',
        { w: 380, cls: 'taiapis-c-row gray hidden' }) +
      I('taiapis-c-cc-rs', 430, 100, '<span id="taiapis-c-cc-rsl">response · call 1</span>', { cls: 'label hidden' }) +
      I('taiapis-c-cc-txt', 430, 122, '<i class="taiapis-c-k">text</i><span class="taiapis-c-txt">Open Settings → Security and choose Reset password. We email you a link that works for 30 minutes.</span>',
        { w: 350, cls: 'taiapis-c-row taiapis-c-col green hidden' }) +
      I('taiapis-c-cc-stop', 430, 206, '<span class="taiapis-c-kv"><i>stop_reason</i><b>"end"</b></span>', { w: 350, cls: 'taiapis-c-row green hidden' }) +
      I('taiapis-c-cc-in', 430, 246, '<span class="taiapis-c-kv"><i>usage.input_tokens</i><b id="taiapis-c-cc-inv">42</b></span>', { w: 350, cls: 'taiapis-c-row blue hidden' }) +
      I('taiapis-c-cc-out', 430, 286, '<span class="taiapis-c-kv"><i>usage.output_tokens</i><b>' + CC_OUT1 + '</b></span>', { w: 350, cls: 'taiapis-c-row purple hidden' }) +
      noteBox('taiapis-c-cc-n', 430, 330, 350) +
      moral('taiapis-c-cc-moral', 'System prompt + full message list in → text, stop reason and usage out'),
    steps: [
      { line: cc('generic stand-in'), say: 'A chat API is a web endpoint. Your backend sends a <b>request</b> and the model sends back a <b>response</b>. Here <code>client</code> is a generic stand-in for any provider.', run: function (a) {
        ccState(a, CC_BASE, 1);
      }, wait: 3200 },
      { line: [cc('SYSTEM = ('), cc('3 sentences')], say: 'The <b>system prompt</b> sets the rules for the whole chat: who the assistant is, its tone and its limits. End users never see it.', run: function (a) {
        ccState(a, CC_BASE + ' taiapis-c-cc-rq taiapis-c-cc-sys', 1);
        a.flash('taiapis-c-cc-sys');
      }, wait: 3200 },
      { line: [cc('messages = ['), cc('reset my password'), cc(']')], say: 'The conversation is a <b>list of messages</b>. Each one has a <b>role</b> (<code>user</code> or <code>assistant</code>) and its content. This chat starts with one user question.', run: function (a) {
        ccState(a, CC_BASE + ' taiapis-c-cc-rq taiapis-c-cc-sys taiapis-c-cc-m0', 1);
        a.flash('taiapis-c-cc-m0');
      }, wait: 3400 },
      { line: [cc('resp = client.chat('), cc('model="medium"'), cc('system=SYSTEM,'), cc('    messages=messages,'), cc('max_tokens=300,'), cc(')')],
        say: 'One call sends the <b>model</b> name, the system prompt, the message list and <b>max_tokens</b>, the most tokens the answer may use.', run: function (a) {
          ccState(a, CC_REQ, 1);
          a.send('taiapis-c-cc-app', 'taiapis-c-cc-api', 'request');
        }, wait: 3200 },
      { line: cc('print(resp.text)'), say: 'The response carries the <b>text</b> of the answer, written by the model under the rules of the system prompt.', run: function (a) {
        ccState(a, CC_REQ + ' taiapis-c-cc-rs taiapis-c-cc-txt', 1);
        a.send('taiapis-c-cc-api', 'taiapis-c-cc-app', 'response', 'ok');
      }, wait: 3000 },
      { line: [cc('stop_reason'), cc('input_tokens)  # 42'), cc('output_tokens')], say: 'It also says <b>why it stopped</b> (<code>"end"</code>: the answer is complete) and the <b>usage</b>: 42 tokens in, 38 tokens out. Usage is what you pay for.', run: function (a) {
        ccState(a, CC_RESP, 1);
        a.flash('taiapis-c-cc-stop taiapis-c-cc-in taiapis-c-cc-out');
      }, wait: 3400 },
      { line: [cc('no memory'), cc('"assistant"'), cc('And on mobile')], say: 'The API <b>remembers nothing</b> between calls. To continue the chat, you append the assistant’s reply and the next user turn to <b>your own list</b>.', run: function (a) {
        ccState(a, CC_RESP + ' taiapis-c-cc-m1 taiapis-c-cc-m2 taiapis-c-cc-n', 1);
        note(a, 'taiapis-c-cc-n', 'amber', 'Your code owns the history. The model only sees what you send in this call.');
      }, wait: 3400 },
      { line: [cc('resp2 = '), cc('messages=messages, max_tokens'), cc('92 = ')], say: 'The second call sends the <b>whole list again</b>: 92 input tokens = 42 + 38 + 12 for the new question. Every turn makes the next call bigger.', run: function (a) {
        ccState(a, CC_RESP + ' taiapis-c-cc-m1 taiapis-c-cc-m2 taiapis-c-cc-n', 2);
        a.add('taiapis-c-cc-in', 'glow');
        note(a, 'taiapis-c-cc-n', 'blue', 'Call 2 input: <b>42 + 38 + 12 = 92</b> tokens. History is paid for again on every call.');
        a.send('taiapis-c-cc-app', 'taiapis-c-cc-api', '3 messages');
      }, wait: 3600 },
      { line: [cc('cost = '), cc('6.96')], say: 'At example medium prices ($3 in, $15 out per 1M tokens) call 1 costs about $0.0007, so <b>$6.96 per 10,000 calls</b>.', run: function (a) {
        ccState(a, CC_RESP + ' taiapis-c-cc-m1 taiapis-c-cc-m2 taiapis-c-cc-n taiapis-c-cc-moral', 1);
        note(a, 'taiapis-c-cc-n', 'green', '(42 × $3 + 38 × $15) ÷ 1M ≈ <b>$0.0007</b> per call → <b>$6.96</b> per 10,000 calls.');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Tokens and the context window ======================= */
  var TK_SENT = 'Reset your password in Settings';
  var TK_PIECES = ['Reset', ' your', ' pass', 'word', ' in', ' Settings'];
  var TK_ROUGH = Math.max(1, Math.floor(TK_SENT.length / 4));
  var TK_WIN = 8000, TK_SYS = 300, TK_Q = 200, TK_MAX = 1500;
  var TK_HIST = [800, 900, 700, 1000, 1100, 900, 1000];
  var TK_SUMH = TK_HIST.reduce(function (s, x) { return s + x; }, 0);
  var TK_TOTAL = TK_SYS + TK_SUMH + TK_Q + TK_MAX;
  var TK_TRIM = TK_TOTAL - TK_HIST[0];
  var TK_NEED = 180, TK_CAP = 120;
  if (TK_PIECES.join('') !== TK_SENT || TK_SENT.split(' ').length !== 5 || TK_PIECES.length !== 6 || TK_ROUGH !== 7 ||
    TK_SUMH !== 6400 || TK_TOTAL !== 8400 || TK_TOTAL <= TK_WIN || TK_TRIM !== 7600 || TK_TRIM > TK_WIN || TK_NEED <= TK_CAP)
    throw new Error('tokens-context: data');
  var TK_CODE = [
    '# rough rule for English text: about 4 characters per token',
    'def rough_tokens(text):',
    '    return max(1, len(text) // 4)',
    'print(rough_tokens("Reset your password in Settings"))  # 7',
    '# Japanese often needs more tokens for the same meaning:',
    '# measure with your provider\'s token counter',
    'WINDOW = 8_000               # teaching-size window',
    'SYSTEM, NEW_Q, MAX_OUT = 300, 200, 1_500',
    'history = [800, 900, 700, 1000, 1100, 900, 1000]  # per turn',
    'def total():',
    '    return SYSTEM + sum(history) + NEW_Q + MAX_OUT',
    'print(total())               # 8400 > 8000: does not fit',
    'while total() > WINDOW:',
    '    history.pop(0)           # drop the oldest turn',
    'print(total())               # 7600: fits',
    'resp = client.chat(model="small", messages=msgs, max_tokens=120)',
    'if resp.stop_reason == "max_tokens":',
    '    print("cut off: raise max_tokens or ask for less")'
  ];
  var tk = function (s) { return at(TK_CODE, s); };
  var TK_X = 40, TK_K = 0.08;                   /* bar: x origin, px per token */
  var TK_SEGS = [['s', TK_SYS, 'amber']].concat(TK_HIST.map(function (h, i) { return ['h' + i, h, 'blue']; }))
    .concat([['q', TK_Q, 'green'], ['m', TK_MAX, 'purple']]);
  var tkSegIds = TK_SEGS.map(function (s) { return 'taiapis-c-tk-g' + s[0]; });
  var tkChips = TK_PIECES.map(function (p, i) { return 'taiapis-c-tk-p' + i; });
  /* place the bar segments; trimmed = oldest history turn removed */
  var tkBar = function (a, trimmed, withMax) {
    var x = TK_X;
    TK_SEGS.forEach(function (s, i) {
      var id = tkSegIds[i];
      if ((trimmed && s[0] === 'h0') || (!withMax && s[0] === 'm')) { a.hide(id); return; }
      a.show(id); a.move(id, x, 200); x += s[1] * TK_K;
    });
    var tot = (trimmed ? TK_TRIM : withMax ? TK_TOTAL : TK_TOTAL - TK_MAX);
    a.text('taiapis-c-tk-totv', comma(tot));
    tone(a, 'taiapis-c-tk-tot', tot > TK_WIN ? 'red' : 'green');
    tone(a, 'taiapis-c-tk-lim', tot > TK_WIN ? 'red' : 'green');
  };
  var TK_ALL = 'taiapis-c-tk-sent taiapis-c-tk-chips taiapis-c-tk-rule taiapis-c-tk-wl taiapis-c-tk-lim taiapis-c-tk-leg taiapis-c-tk-tot ' +
    'taiapis-c-tk-cap taiapis-c-tk-n taiapis-c-tk-moral ' + tkSegIds.join(' ');
  var tkPaint = painter(TK_ALL);
  var TK_TOP = 'taiapis-c-tk-sent taiapis-c-tk-chips taiapis-c-tk-rule';
  var TK_WINS = TK_TOP + ' taiapis-c-tk-wl taiapis-c-tk-lim taiapis-c-tk-leg taiapis-c-tk-tot';
  var tkState = function (a, shown, nChips, trimmed, withMax) {
    tkPaint(a, shown);
    tkChips.forEach(function (id, i) { if (i < nChips) a.show(id); else a.hide(id); });
    if (shown.indexOf('taiapis-c-tk-wl') >= 0) tkBar(a, trimmed, withMax); else a.hide(tkSegIds);
    a.text('taiapis-c-tk-legm', withMax ? comma(TK_MAX) : '–');
    a.text('taiapis-c-tk-legh', comma(trimmed ? TK_SUMH - TK_HIST[0] : TK_SUMH));
  };
  var TK_TONE = ['blue', 'purple', 'green', 'amber', 'blue', 'purple'];

  S.push({
    level: 'core', id: 'tokens-context', title: 'Tokens and the Context Window', pillar: 'Tokens', file: 'context.py',
    tag: 'Models read and bill <b>tokens</b>, not words. The prompt, the history and the answer must all fit in the <b>context window</b>, and <b>max_tokens</b> caps the answer.',
    code: TK_CODE.join('\n'),
    html: svg() +
      I('taiapis-c-tk-sent', 40, 18, '<span class="taiapis-c-mono">“Reset your password in Settings”</span> <small class="taiapis-c-subi">5 words</small>', { w: 720, cls: 'hidden' }) +
      I('taiapis-c-tk-chips', 40, 50, TK_PIECES.map(function (p, i) {
        return '<b class="taiapis-c-tok ' + TK_TONE[i] + ' hidden" id="taiapis-c-tk-p' + i + '">' + p.replace(/ /g, '␣') + '</b>';
      }).join('') + '<small class="taiapis-c-subi">= 6 tokens</small>', { w: 720, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tk-rule', 40, 96, '<span id="taiapis-c-tk-rulet">–</span>', { w: 720, cls: 'taiapis-c-note blue hidden' }) +
      I('taiapis-c-tk-wl', 40, 170, 'context window · <b>8,000 tokens</b> (teaching size)', { cls: 'label hidden' }) +
      TK_SEGS.map(function (s, i) {
        var w = s[1] * TK_K;
        return I(tkSegIds[i], TK_X, 200, w >= 50 ? '<small>' + comma(s[1]) + '</small>' : '', { w: w, h: 34, cls: 'taiapis-c-seg ' + s[2] + ' hidden' });
      }).join('') +
      I('taiapis-c-tk-lim', TK_X + TK_WIN * TK_K - 1, 188, '<small>8,000</small>', { w: 3, h: 58, cls: 'taiapis-c-lim green hidden' }) +
      I('taiapis-c-tk-leg', 40, 248, '<span class="taiapis-c-kv amber"><i>system</i><b>300</b></span><span class="taiapis-c-kv blue"><i>history</i><b id="taiapis-c-tk-legh">6,400</b></span>' +
        '<span class="taiapis-c-kv green"><i>question</i><b>200</b></span><span class="taiapis-c-kv purple"><i>max output</i><b id="taiapis-c-tk-legm">–</b></span>', { w: 560, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tk-tot', 620, 246, '<span class="taiapis-c-kv"><i>total</i><b id="taiapis-c-tk-totv">–</b></span>', { w: 140, cls: 'taiapis-c-row green hidden' }) +
      I('taiapis-c-tk-cap', 40, 292, '<div class="taiapis-c-capl">answer needs <b>180</b> · <code>max_tokens=120</code></div>' +
        '<div class="taiapis-c-capbar" style="width:' + TK_NEED * 1.5 + 'px"><i class="taiapis-c-capok" style="width:' + TK_CAP * 1.5 + 'px"></i>' +
        '<i class="taiapis-c-capcut" style="width:' + (TK_NEED - TK_CAP) * 1.5 + 'px"></i></div>' +
        '<div class="taiapis-c-capl"><code>stop_reason = "max_tokens"</code></div>', { w: 300, cls: 'hidden' }) +
      noteBox('taiapis-c-tk-n', 370, 292, 390) +
      moral('taiapis-c-tk-moral', 'Budget tokens: prompt + history + answer must fit the window'),
    steps: [
      { line: [tk('def rough_tokens'), tk('print(rough_tokens')], say: 'Models do not read letters or words. They read <b>tokens</b>: common word pieces from a fixed vocabulary. Here is one support sentence.', run: function (a) {
        tkState(a, 'taiapis-c-tk-sent', 0, false, false);
      }, wait: 3000 },
      { line: tk('print(rough_tokens'), say: 'Split into tokens, 5 words become <b>6 tokens</b>: a long word like “password” can be two pieces, and the space usually travels with the next word.', run: function (a) {
        tkState(a, 'taiapis-c-tk-sent taiapis-c-tk-chips', TK_PIECES.length, false, false);
        if (!a.instant) tkChips.forEach(function (id, i) { a.hide(id); a.later(150 * i, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: [tk('rough rule'), tk('def rough_tokens'), tk('return max(1')], say: 'For budgets, a rough rule for English is <b>about 4 characters per token</b>. It guesses 7 here, close to the real 6.', run: function (a) {
        tkState(a, TK_TOP, TK_PIECES.length, false, false);
        a.text('taiapis-c-tk-rulet', '31 characters ÷ 4 ≈ <b>7 tokens</b> (real: 6). Good enough to plan; use the provider’s counter to be exact.');
      }, wait: 3200 },
      { line: [tk('Japanese often'), tk('token counter')], say: 'Other languages differ. <b>Japanese often needs more tokens</b> for the same meaning, so a Japanese support bot can cost more. Measure, do not guess.', run: function (a) {
        tkState(a, TK_TOP, TK_PIECES.length, false, false);
        a.text('taiapis-c-tk-rulet', 'Japanese text: the 4-character rule does not hold. <b>Count real tokens</b> on your own sample texts before you set prices.');
        a.flash('taiapis-c-tk-rule');
      }, wait: 3400 },
      { line: [tk('WINDOW = '), tk('SYSTEM, NEW_Q'), tk('history = [')], say: 'The <b>context window</b> is the most tokens one call can hold. In it go the system prompt, the <b>whole history</b> and the new question.', run: function (a) {
        tkState(a, TK_WINS, TK_PIECES.length, false, false);
      }, wait: 3200 },
      { line: [tk('def total'), tk('return SYSTEM'), tk('8400 > 8000')], say: 'The answer must fit too, so you reserve <b>max_tokens</b> for it. 300 + 6,400 + 200 + 1,500 = <b>8,400</b>: over the 8,000 window.', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-n', TK_PIECES.length, false, true);
        note(a, 'taiapis-c-tk-n', 'red', 'Too big: the provider rejects the call, or there is no room left for the answer.');
        a.flash('taiapis-c-tk-tot', 'shake');
      }, wait: 3400 },
      { line: [tk('while total()'), tk('history.pop(0)'), tk('7600: fits')], say: 'A simple fix: <b>drop the oldest turns</b> until it fits. Removing one 800-token turn brings it to <b>7,600</b>. Real apps also summarise old turns.', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-n', TK_PIECES.length, true, true);
        note(a, 'taiapis-c-tk-n', 'green', 'Oldest turn out: 8,400 − 800 = <b>7,600</b> ≤ 8,000. Keep the system prompt and the newest turns.');
      }, wait: 3400 },
      { line: [tk('max_tokens=120'), tk('stop_reason == "max_tokens"'), tk('cut off')], say: '<b>max_tokens</b> is a hard cap. If the answer needs 180 tokens but the cap is 120, it is <b>cut off</b> and <code>stop_reason</code> is <code>"max_tokens"</code>.', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-cap taiapis-c-tk-n', TK_PIECES.length, true, true);
        note(a, 'taiapis-c-tk-n', 'amber', 'Always check <code>stop_reason</code>. A cut-off answer can look complete to a user, and cut-off JSON will not parse.');
      }, wait: 3600 },
      { line: [tk('total()'), tk('stop_reason')], say: 'Count tokens, keep the total under the window, and check why every answer stopped.', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-cap taiapis-c-tk-n taiapis-c-tk-moral', TK_PIECES.length, true, true);
        note(a, 'taiapis-c-tk-n', 'green', 'Window = input + output. Trim or summarise history; size <b>max_tokens</b> for the longest good answer.');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Temperature and sampling ======================= */
  var TP_W = ['Kite', 'Helper', 'Sora', 'Pip', 'Nimbus'];
  var TP_S = [2.0, 1.5, 1.0, 0.5, 0.0];                       /* raw scores (logits) */
  var TP_TONE = ['blue', 'purple', 'green', 'amber', 'red'];
  var TP_R = [0.12, 0.55, 0.81, 0.33, 0.95, 0.47, 0.05, 0.70, 0.29, 0.62];   /* fixed random draws */
  var tpProbs = function (t) {
    if (t === 0) return TP_S.map(function (s, i) { return i === 0 ? 1 : 0; });
    var e = TP_S.map(function (s) { return Math.exp(s / t); });
    var z = e.reduce(function (x, y) { return x + y; }, 0);
    return e.map(function (x) { return x / z; });
  };
  var tpDraw = function (t) {
    var p = tpProbs(t);
    return TP_R.map(function (r) { var c = 0; for (var i = 0; i < p.length; i++) { c += p[i]; if (r < c) return i; } return p.length - 1; });
  };
  var tpPct = function (x) { return x === 0 ? '0%' : x < 0.01 ? '<1%' : Math.round(100 * x) + '%'; };
  var TP_D1 = tpDraw(1.0), TP_D02 = tpDraw(0.2);
  if (tpProbs(1.0).map(tpPct).join() !== '43%,26%,16%,10%,6%' || tpProbs(0.2).map(tpPct).join() !== '92%,8%,<1%,<1%,<1%' ||
    tpProbs(1.5).map(tpPct).join() !== '35%,25%,18%,13%,9%' || TP_D1.join('') !== '0120410201' || TP_D02.join('') !== '0000100000')
    throw new Error('temperature: data');
  var TP_CODE = [
    'import math',
    'WORDS  = ["Kite", "Helper", "Sora", "Pip", "Nimbus"]',
    'SCORES = [2.0, 1.5, 1.0, 0.5, 0.0]   # the model\'s raw scores',
    'def probs(t):                        # softmax with temperature',
    '    e = [math.exp(s / t) for s in SCORES]',
    '    return [x / sum(e) for x in e]',
    'print([round(p, 2) for p in probs(1.0)])  # 0.43 0.26 0.16 ...',
    'print([round(p, 2) for p in probs(0.2)])  # 0.92 0.08 ...: sharp',
    'print([round(p, 2) for p in probs(1.5)])  # 0.35 0.25 ...: flat',
    '# temperature 0: always the top token (greedy)',
    '# extraction, classification, code: low temperature',
    'resp = client.chat(model="small", temperature=0,',
    '                   messages=[{"role": "user", "content": EXTRACT}])',
    '# names, ideas, first drafts: higher temperature',
    'resp = client.chat(model="small", temperature=1.0,',
    '                   messages=[{"role": "user", "content": IDEAS}])'
  ];
  var tp = function (s) { return at(TP_CODE, s); };
  var tpBarIds = TP_W.map(function (w, i) { return 'taiapis-c-tp-b' + i; });
  /* draw the distribution: mode 'raw' (scores) or a temperature */
  var tpBars = function (a, t) {
    if (t === 'raw') {
      TP_S.forEach(function (s, i) { a.css('taiapis-c-tp-b' + i + 'f', 'width', (100 * s / 2.0) + '%'); a.text('taiapis-c-tp-b' + i + 'v', s.toFixed(1)); });
      a.text('taiapis-c-tp-tv', 'raw scores');
      return;
    }
    var p = tpProbs(t);
    p.forEach(function (x, i) { a.css('taiapis-c-tp-b' + i + 'f', 'width', (100 * x) + '%'); a.text('taiapis-c-tp-b' + i + 'v', tpPct(x)); });
    a.text('taiapis-c-tp-tv', 'temperature = ' + (t === 0 ? '0' : t.toFixed(1)));
  };
  var tpRuns = function (a, k, draws) {
    draws.forEach(function (d, j) {
      var id = 'taiapis-c-tp-r' + k + '-' + j;
      a.text(id, TP_W[d].charAt(0)); tone(a, id, TP_TONE[d]);
    });
  };
  var TP_ALL = 'taiapis-c-tp-pr taiapis-c-tp-t ' + tpBarIds.join(' ') + ' taiapis-c-tp-l0 taiapis-c-tp-r0 taiapis-c-tp-s0 taiapis-c-tp-l1 taiapis-c-tp-r1 taiapis-c-tp-s1 ' +
    'taiapis-c-tp-lo taiapis-c-tp-hi taiapis-c-tp-n taiapis-c-tp-moral';
  var tpPaint = painter(TP_ALL);
  var TP_BASE = 'taiapis-c-tp-pr taiapis-c-tp-t ' + tpBarIds.join(' ');
  var TP_R1 = ' taiapis-c-tp-l0 taiapis-c-tp-r0 taiapis-c-tp-s0';
  var TP_R2 = ' taiapis-c-tp-l1 taiapis-c-tp-r1 taiapis-c-tp-s1';
  var tpState = function (a, shown, t) {
    tpPaint(a, shown);
    tpBars(a, t);
    tpRuns(a, 0, TP_D1); tpRuns(a, 1, TP_D02);
    tone(a, 'taiapis-c-tp-t', t === 'raw' ? 'gray' : t >= 1.5 ? 'red' : t >= 1 ? 'amber' : 'blue');
  };
  var dots = function (k) {
    return TP_R.map(function (r, j) { return '<b class="taiapis-c-dot gray" id="taiapis-c-tp-r' + k + '-' + j + '">·</b>'; }).join('');
  };

  S.push({
    level: 'core', id: 'temperature', title: 'Temperature and Sampling', pillar: 'Sampling', file: 'temperature.py',
    tag: 'The model scores every possible next token and <b>samples</b> one. <b>Temperature</b> sharpens or flattens those odds: low for exact tasks, higher for ideas.',
    code: TP_CODE.join('\n'),
    html: svg() +
      I('taiapis-c-tp-pr', 40, 16, 'Prompt: <b>“Suggest a name for our help bot:”</b> → which token comes next?', { w: 720, cls: 'label hidden' }) +
      I('taiapis-c-tp-t', 40, 50, '<span id="taiapis-c-tp-tv">raw scores</span>', { cls: 'chip gray hidden' }) +
      TP_W.map(function (w, i) {
        return I(tpBarIds[i], 40, 96 + i * 40, '<b class="taiapis-c-w">' + w + '</b><span class="taiapis-c-track"><i id="taiapis-c-tp-b' + i + 'f"></i></span>' +
          '<b class="taiapis-c-pv" id="taiapis-c-tp-b' + i + 'v">–</b>', { w: 390, h: 32, cls: 'taiapis-c-brow ' + TP_TONE[i] + ' hidden' });
      }).join('') +
      I('taiapis-c-tp-l0', 460, 92, '10 runs · <b>temperature 1.0</b>', { cls: 'label hidden' }) +
      I('taiapis-c-tp-r0', 460, 116, dots(0), { w: 320, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tp-s0', 460, 152, '<small class="taiapis-c-sub">4 different names: Kite ×4, Helper ×3, Sora ×2, Nimbus ×1</small>', { w: 320, cls: 'hidden' }) +
      I('taiapis-c-tp-l1', 460, 186, '10 runs · <b>temperature 0.2</b>', { cls: 'label hidden' }) +
      I('taiapis-c-tp-r1', 460, 210, dots(1), { w: 320, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tp-s1', 460, 246, '<small class="taiapis-c-sub">Kite ×9, Helper ×1: nearly the same every time</small>', { w: 320, cls: 'hidden' }) +
      I('taiapis-c-tp-lo', 460, 284, '<div class="hd">Low (0–0.3)</div>extract fields, classify tickets, write code', { w: 155, cls: 'card blue taiapis-c-small hidden' }) +
      I('taiapis-c-tp-hi', 625, 284, '<div class="hd">Higher (0.7–1)</div>names, ideas, first drafts', { w: 155, cls: 'card amber taiapis-c-small hidden' }) +
      noteBox('taiapis-c-tp-n', 40, 304, 390) +
      moral('taiapis-c-tp-moral', 'Low temperature for exact answers, higher for variety'),
    steps: [
      { line: [tp('WORDS'), tp('SCORES')], say: 'At each step the model gives every possible next token a <b>score</b>. Here are the top five candidates for a bot name.', run: function (a) {
        tpState(a, TP_BASE, 'raw');
      }, wait: 3000 },
      { line: [tp('def probs'), tp('math.exp'), tp('return [x / sum'), tp('probs(1.0)')], say: '<b>Softmax</b> turns scores into probabilities that add up to 100%. At temperature 1.0, “Kite” gets 43%, “Helper” 26%, down to 6%.', run: function (a) {
        tpState(a, TP_BASE, 1.0);
      }, wait: 3400 },
      { line: tp('probs(1.0)'), say: 'The model then <b>samples</b>: it rolls a weighted die. Ten runs of the same prompt give <b>4 different names</b>.', run: function (a) {
        tpState(a, TP_BASE + TP_R1, 1.0);
        if (!a.instant) TP_R.forEach(function (r, j) { var id = 'taiapis-c-tp-r0-' + j; a.hide(id); a.later(120 * j, function () { a.show(id); }); });
      }, wait: 3400 },
      { line: tp('probs(0.2)'), say: 'Temperature divides the scores before softmax. A <b>low temperature (0.2)</b> stretches the gaps: “Kite” jumps to 92%.', run: function (a) {
        tpState(a, TP_BASE + TP_R1, 0.2);
      }, wait: 3200 },
      { line: tp('probs(0.2)'), say: 'Now ten runs give “Kite” nine times. Low temperature means <b>predictable</b> output: good when there is one right answer.', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2, 0.2);
        if (!a.instant) TP_R.forEach(function (r, j) { var id = 'taiapis-c-tp-r1-' + j; a.hide(id); a.later(120 * j, function () { a.show(id); }); });
      }, wait: 3400 },
      { line: tp('probs(1.5)'), say: 'A <b>high temperature (1.5)</b> flattens the odds: “Nimbus” rises from 6% to 9%. More surprise, but also more odd or wrong choices.', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2, 1.5);
      }, wait: 3400 },
      { line: tp('temperature 0: always'), say: 'At <b>temperature 0</b> the model takes the top token every time (greedy). Output is close to repeatable, though providers do not promise identical text.', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-n', 0);
        note(a, 'taiapis-c-tp-n', 'blue', 'Temperature 0 → “Kite” 100%. Same input, (nearly) same output: easier to test.');
      }, wait: 3400 },
      { line: [tp('extraction, classification'), tp('temperature=0,'), tp('EXTRACT')], say: 'Use <b>low temperature</b> when there is a right answer: pulling an order number out of an email, tagging a ticket, writing code.', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-lo taiapis-c-tp-n', 0);
        note(a, 'taiapis-c-tp-n', 'blue', 'Exact tasks: temperature 0–0.3. Variety here is just a source of bugs.');
        a.flash('taiapis-c-tp-lo');
      }, wait: 3400 },
      { line: [tp('names, ideas'), tp('temperature=1.0,'), tp('IDEAS')], say: 'Use a <b>higher temperature</b> when you want options: names, ideas, first drafts. Run it a few times and let a person pick.', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-lo taiapis-c-tp-hi taiapis-c-tp-n', 1.0);
        note(a, 'taiapis-c-tp-n', 'amber', 'Creative tasks: temperature around 0.7–1. Check the defaults and ranges in your provider’s docs.');
        a.flash('taiapis-c-tp-hi');
      }, wait: 3400 },
      { line: [tp('temperature=0,'), tp('temperature=1.0,')], say: 'Temperature does not make a model smarter or more factual. It only decides <b>how adventurous the sampling is</b>.', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-lo taiapis-c-tp-hi taiapis-c-tp-moral', 1.0);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Keeping API keys safe ======================= */
  var KY_CALLS = 40000, KY_PER = 0.02, KY_CAP = 50, KY_RATE = 10, KY_MAXT = 400;
  var KY_BILL = KY_CALLS * KY_PER;
  if (Math.round(KY_BILL) !== 800 || KY_CAP >= KY_BILL || KY_CAP / KY_BILL !== 0.0625) throw new Error('api-keys: data');
  var KY_CODE = [
    'import os',
    '# never: KEY = "pk-live-7f3a..." in code, the browser or git',
    'KEY = os.environ.get("MODEL_API_KEY")  # env var / secret manager',
    'if not KEY:',
    '    raise SystemExit("MODEL_API_KEY is missing")',
    'client = Client(api_key=KEY)  # generic stand-in, not a real SDK',
    'LIMITS = {"max_tokens": 400, "per_user_per_min": 10}',
    'def handle(user, question):   # the backend route the app calls',
    '    if not user.logged_in:',
    '        return 401',
    '    if too_many(user, LIMITS["per_user_per_min"]):',
    '        return 429',
    '    resp = client.chat(model="small",',
    '                       max_tokens=LIMITS["max_tokens"],',
    '                       messages=[{"role": "user", "content": question}])',
    '    return resp.text',
    '# one key per environment: dev, stg, prod',
    '# rotate: create new key -> deploy -> revoke old key',
    '# provider console: spend limit + alert at 80%'
  ];
  var ky = function (s) { return at(KY_CODE, s); };
  var KY_ALL = 'taiapis-c-ky-br taiapis-c-ky-be taiapis-c-ky-api taiapis-c-ky-x taiapis-c-ky-git taiapis-c-ky-bill taiapis-c-ky-keys ' +
    'taiapis-c-ky-wd taiapis-c-ky-wl taiapis-c-ky-wa taiapis-c-ky-w1 taiapis-c-ky-w2 taiapis-c-ky-ctl taiapis-c-ky-n taiapis-c-ky-moral';
  var kyPaint = painter(KY_ALL);
  /* safe: key moved to the backend; spend: bill value; keys: 0 none, 1 env keys, 2 rotated */
  var kyState = function (a, shown, safe, spend, keys) {
    kyPaint(a, shown);
    ['wd', 'wl', 'wa', 'w1', 'w2'].forEach(function (w) {
      var id = 'taiapis-c-ky-' + w;
      if (shown.split(' ').indexOf(id) >= 0) a.draw(id); else a.rm(id, 'drawn');
    });
    a.text('taiapis-c-ky-brk', safe ? 'no key ✓' : 'key in JS ✗');
    tone(a, 'taiapis-c-ky-brk', safe ? 'green' : 'red');
    tone(a, 'taiapis-c-ky-br', safe ? 'blue' : 'red');
    a.text('taiapis-c-ky-gitt', safe ? 'no keys in code · <code>.env</code> is git-ignored' : 'key in commit <code>a41f9c</code> · stays in history');
    tone(a, 'taiapis-c-ky-git', safe ? 'green' : 'red');
    a.text('taiapis-c-ky-billv', '$' + spend);
    a.css('taiapis-c-ky-billf', 'width', (100 * spend / KY_BILL) + '%');
    tone(a, 'taiapis-c-ky-bill', spend > KY_CAP ? 'red' : 'amber');
    a.text('taiapis-c-ky-billc', spend > KY_CAP ? '40,000 calls × $0.02' : '$50 cap hit → blocked');
    a.text('taiapis-c-ky-k2', keys === 2 ? 'prod v1 revoked' : 'prod');
    tone(a, 'taiapis-c-ky-k2', keys === 2 ? 'red' : 'purple');
    if (keys === 2) a.show('taiapis-c-ky-k3'); else a.hide('taiapis-c-ky-k3');
  };
  var KY_LEAK = 'taiapis-c-ky-br taiapis-c-ky-api taiapis-c-ky-wd';
  var KY_SAFE = 'taiapis-c-ky-br taiapis-c-ky-be taiapis-c-ky-api taiapis-c-ky-w1 taiapis-c-ky-w2 taiapis-c-ky-git';

  S.push({
    level: 'core', id: 'api-keys', title: 'Keeping API Keys Safe', pillar: 'Security', file: 'keys.py',
    tag: 'An API key is a password that spends your money. Keep it <b>on the server</b>, out of code and git, <b>one per environment</b>, rotated, behind a <b>spend limit</b>.',
    code: KY_CODE.join('\n'),
    html: svg(
      wire('taiapis-c-ky-wd', 'M 200 56 L 600 56', { cls: 'taiapis-c-bad' }) +
      wire('taiapis-c-ky-wl', 'M 110 104 L 110 226', { cls: 'taiapis-c-bad' }) +
      wire('taiapis-c-ky-wa', 'M 200 250 L 600 130', { cls: 'taiapis-c-bad' }) +
      wire('taiapis-c-ky-w1', 'M 200 56 L 306 56', { cls: 'taiapis-c-good' }) +
      wire('taiapis-c-ky-w2', 'M 494 56 L 600 56', { cls: 'taiapis-c-good' })) +
      I('taiapis-c-ky-br', 20, 20, '<div class="hd">Browser app</div><b class="taiapis-c-tag red" id="taiapis-c-ky-brk">key in JS ✗</b>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-be', 310, 20, '<div class="hd">PaperKite backend</div><div class="field"><i>key</i><b>env var</b></div>' +
        '<div id="taiapis-c-ky-ctl" class="hidden"><div class="field"><i>login</i><b>required</b></div><div class="field"><i>per user</i><b>10 / min</b></div>' +
        '<div class="field"><i>max_tokens</i><b>≤ 400</b></div></div>', { w: 180, cls: 'card green hidden' }) +
      I('taiapis-c-ky-api', 600, 20, '<div class="hd">Model API</div><small class="taiapis-c-sub">bills the key owner</small>', { w: 180, cls: 'card purple hidden' }) +
      I('taiapis-c-ky-x', 20, 226, '<div class="hd">Someone else</div><small class="taiapis-c-sub">copied the key from dev tools</small>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-git', 310, 226, '<div class="hd">Git repo</div><small class="taiapis-c-sub" id="taiapis-c-ky-gitt">–</small>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-bill', 600, 226, '<div class="hd">Spend tonight</div><b class="taiapis-c-big" id="taiapis-c-ky-billv">$800</b>' +
        '<span class="taiapis-c-track"><i id="taiapis-c-ky-billf"></i></span><small class="taiapis-c-sub" id="taiapis-c-ky-billc">–</small>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-keys', 520, 356, '<b class="taiapis-c-tag blue">dev</b><b class="taiapis-c-tag amber">stg</b><b class="taiapis-c-tag purple" id="taiapis-c-ky-k2">prod</b>' +
        '<b class="taiapis-c-tag green hidden" id="taiapis-c-ky-k3">prod v2</b>', { w: 260, cls: 'taiapis-c-flow hidden' }) +
      noteBox('taiapis-c-ky-n', 20, 326, 480) +
      moral('taiapis-c-ky-moral', 'Keys stay on the server: one per environment, rotated, behind a spend limit'),
    steps: [
      { line: ky('never: KEY'), say: 'The tempting shortcut: call the model API <b>straight from the browser</b>, with the key pasted into the JavaScript. It works on day one.', run: function (a) {
        kyState(a, KY_LEAK, false, KY_BILL, 0);
        a.send('taiapis-c-ky-br', 'taiapis-c-ky-api', 'pk-live-7f3a…', 'bad');
      }, wait: 3200 },
      { line: ky('never: KEY'), say: 'But everything sent to a browser is <b>public</b>. Anyone can open the developer tools, read the key and copy it.', run: function (a) {
        kyState(a, KY_LEAK + ' taiapis-c-ky-x taiapis-c-ky-wl', false, KY_BILL, 0);
        a.send('taiapis-c-ky-br', 'taiapis-c-ky-x', 'pk-live-7f3a…', 'bad');
      }, wait: 3200 },
      { line: ky('never: KEY'), say: 'With your key they call the API <b>as you</b>: 40,000 calls × $0.02 = <b>$800 in one night</b>, on your bill.', run: function (a) {
        kyState(a, KY_LEAK + ' taiapis-c-ky-x taiapis-c-ky-wl taiapis-c-ky-wa taiapis-c-ky-bill', false, KY_BILL, 0);
        a.send('taiapis-c-ky-x', 'taiapis-c-ky-api', '40,000 calls', 'bad');
      }, wait: 3400 },
      { line: ky('never: KEY'), say: 'Git leaks keys too: a key in a commit <b>stays in the history</b> even after you delete the line, and bots scan public repos for keys all the time.', run: function (a) {
        kyState(a, KY_LEAK + ' taiapis-c-ky-x taiapis-c-ky-wl taiapis-c-ky-wa taiapis-c-ky-bill taiapis-c-ky-git', false, KY_BILL, 0);
        a.flash('taiapis-c-ky-git', 'shake');
      }, wait: 3400 },
      { line: [ky('os.environ'), ky('if not KEY'), ky('raise SystemExit'), ky('Client(api_key')], say: 'Move the key to the <b>backend</b>. It lives in an environment variable or a secret manager and is read at start-up, never written in code.', run: function (a) {
        kyState(a, KY_SAFE, true, KY_BILL, 0);
        a.send('taiapis-c-ky-br', 'taiapis-c-ky-be', 'question', 'ok');
      }, wait: 3400 },
      { line: [ky('LIMITS = '), ky('def handle'), ky('logged_in'), ky('too_many'), ky('max_tokens=LIMITS')], say: 'Now the backend is a <b>proxy</b> with rules: only logged-in users, 10 calls per minute each, and max_tokens capped at 400.', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl', true, KY_BILL, 0);
        a.send('taiapis-c-ky-be', 'taiapis-c-ky-api', 'request', 'ok');
      }, wait: 3400 },
      { line: ky('one key per environment'), say: 'Use <b>one key per environment</b> (dev, staging, production), each with only the rights it needs. A leaked dev key cannot touch production.', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-n', true, KY_BILL, 1);
        note(a, 'taiapis-c-ky-n', 'blue', 'Separate keys also give separate usage numbers, so you can see which environment spends what.');
      }, wait: 3400 },
      { line: ky('rotate:'), say: 'If a key may have leaked, <b>rotate</b> it: create a new key, deploy it, then revoke the old one. Calls with the old key are refused.', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-n', true, KY_BILL, 2);
        note(a, 'taiapis-c-ky-n', 'amber', 'New key first, then revoke: no downtime. Rotate on a schedule too, not only after a leak.');
      }, wait: 3400 },
      { line: ky('spend limit'), say: 'Last line of defence: a <b>spend limit with alerts</b> in the provider console, where offered. With a $50 daily cap, the $800 night stops at <b>$50</b>.', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-bill taiapis-c-ky-n', true, KY_CAP, 2);
        note(a, 'taiapis-c-ky-n', 'green', 'Alert at 80% of the budget, block at 100%. A leak becomes a small bill and a warning, not a disaster.');
      }, wait: 3600 },
      { line: [ky('os.environ'), ky('one key per'), ky('rotate:'), ky('spend limit')], say: 'Server-side keys, one per environment, regular rotation and a spend limit: four habits that turn a leak into a non-event.', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-bill taiapis-c-ky-moral', true, KY_CAP, 2);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chat-call': {
      facts: [
        ['System prompt', 'Instructions for the whole chat: role, tone, rules, format. Sent with every call'],
        ['Messages', 'An ordered list of turns, each with a role (user / assistant) and content'],
        ['Stateless', 'The API keeps no memory between calls; your code stores and resends the history'],
        ['Stop reason', 'Why the answer ended: finished, hit max_tokens, or wants to call a tool'],
        ['Usage', 'Input and output token counts for the call; the basis of the bill']
      ],
      pitfalls: [
        'Putting user text inside the system prompt: users can then rewrite your rules. Keep user input in user messages.',
        'Ignoring the stop reason and showing a cut-off answer as if it were complete.',
        'Forgetting that every call resends the history, so long chats quietly cost more per turn.',
        'Logging the full request in plain text, including personal data from the conversation.'
      ],
      uses: [
        'A support assistant that answers product questions under a fixed system prompt.',
        'Internal tools that summarise tickets or emails with a one-shot call.',
        'Logging usage per call to build a cost-per-feature dashboard.'
      ],
      interview: [
        { q: 'Why does the second turn of a chat cost more than the first?', a: 'The API is stateless, so the second call resends the system prompt, the first question and the first answer as input tokens, plus the new question.' },
        { q: 'Where should rules like “answer in 3 sentences” go, and why?', a: 'In the system prompt: it applies to the whole conversation, is sent on every call, and is kept separate from user text.' }
      ]
    },
    'tokens-context': {
      facts: [
        ['Token', 'A piece of text from the model’s vocabulary: a word, part of a word, or punctuation'],
        ['Rule of thumb', 'English: about 4 characters per token. Other languages differ; count to be sure'],
        ['Context window', 'The most tokens one call can hold: system + history + input + the answer'],
        ['max_tokens', 'A hard cap on the answer length; hitting it gives stop reason "max_tokens"'],
        ['Token counter', 'Providers offer a tokenizer or counting endpoint; use it for real numbers']
      ],
      pitfalls: [
        'Budgeting a Japanese product with an English token ratio, then finding the real bill is higher.',
        'Setting max_tokens so low that answers or JSON are cut off in the middle.',
        'Dropping the system prompt when trimming history, so the bot forgets its rules.',
        'Filling the window just because it is large: more input means more cost and slower answers.'
      ],
      uses: [
        'A chat app that trims or summarises old turns when the history grows.',
        'Cost estimates before launch, made by counting tokens on real sample texts.',
        'Alerts when many answers end with stop reason "max_tokens".'
      ],
      interview: [
        { q: 'Your bot’s answers sometimes end mid-sentence. What do you check first?', a: 'The stop reason. If it is "max_tokens", the cap is too low for those answers: raise it, or ask the model for shorter answers.' },
        { q: 'The history no longer fits the window. Name two strategies.', a: 'Drop the oldest turns (keep the system prompt and recent turns), or replace old turns with a short summary. Retrieval of only relevant past turns is a third.' }
      ]
    },
    'temperature': {
      facts: [
        ['Logits / scores', 'The raw score the model gives each possible next token'],
        ['Softmax', 'Turns scores into probabilities that add up to 1'],
        ['Temperature', 'Divides scores before softmax: low = sharper, high = flatter'],
        ['Greedy', 'Temperature 0: always pick the top token; near-repeatable output'],
        ['Top-p', 'Another sampling knob: sample only from the smallest set of tokens whose odds add up to p']
      ],
      pitfalls: [
        'Raising temperature to “make the model smarter”: it only adds variety, often with more mistakes.',
        'Using a high temperature for extraction or classification, then fighting random wrong labels.',
        'Expecting temperature 0 to give byte-identical output every time; providers do not promise that.',
        'Changing temperature and top-p together, so you cannot tell which change helped.'
      ],
      uses: [
        'Temperature 0 for pulling order numbers and dates out of support emails.',
        'Temperature around 0.8 to propose several subject lines, then a person picks one.',
        'Low temperature in automated tests so results are stable between runs.'
      ],
      interview: [
        { q: 'What does temperature actually change?', a: 'How the next token is sampled from the model’s probability distribution. Low values make the top token dominate; high values give lower-ranked tokens more chance.' },
        { q: 'Which temperature for a ticket classifier, and why?', a: 'Low, around 0: there is one right label, and variety only adds inconsistent results that are hard to test.' }
      ]
    },
    'api-keys': {
      facts: [
        ['API key', 'A secret that authenticates calls and charges them to your account'],
        ['Env var / secret manager', 'Where keys live at runtime; never in source code or the frontend'],
        ['Backend proxy', 'Your server calls the API for the user and adds auth, rate limits and caps'],
        ['Rotation', 'Create a new key, deploy it, revoke the old one; on a schedule and after any leak'],
        ['Spend limit', 'A budget with alerts or a hard stop in the provider console, where offered']
      ],
      pitfalls: [
        'Shipping the key inside a mobile app or web bundle: it can be extracted.',
        'Deleting a leaked key from the code but not revoking it: it is still in git history.',
        'One shared key for every environment and team, so a leak or a bug affects everything.',
        'No per-user rate limit, so one buggy client or abuser can burn the monthly budget.'
      ],
      uses: [
        'A backend route that checks the user session before it calls the model.',
        'Secret scanning in CI to block commits that contain key patterns.',
        'Separate dev, staging and production keys with their own budgets and alerts.'
      ],
      interview: [
        { q: 'A developer pushed a key to a public repo and then deleted it. Are we safe?', a: 'No. The key is still in history and may already be copied. Rotate it now: new key, deploy, revoke the old one, then check usage for abuse.' },
        { q: 'Why not call the model API directly from the browser?', a: 'The key would be public. A backend proxy keeps the key secret and adds login checks, rate limits and caps on cost.' }
      ]
    }
  });
})();
