/* LLM track — intermediate lessons B: prompt engineering patterns, structured output & tool schemas.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every value on stage comes from the fixed data below, and every step sets its end state explicitly,
 * so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: intermediate-b.css (ib-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  var S = [];

  /* ======================= 1. Prompt engineering patterns ======================= */
  /* One support ticket, one model, temperature 0. Each version of the prompt adds one piece of
   * structure; the toy replies below are what this (deterministic) model returns for each version. */
  var PP_TICKET = 'Order 8812 arrived broken. I want my money back. Second time asking!';
  var PP_RIGHT = 'refund';
  var PP_EXAMPLES = 2;                          /* few-shot pairs → 2 messages each */
  /* prompt blocks: [id, tone, tag, text, y, h] — shown cumulatively, the task block is always there */
  var PP_BLK = [
    ['pp-sys', 'gray', 'system · role and rules', 'You triage support tickets. Labels: refund, shipping, billing, tech.', 50, 62],
    ['pp-ex', 'amber', 'few-shot examples · user → assistant', '“Charged twice this month” → billing<br>“Mug arrived cracked” → refund', 120, 66],
    ['pp-cot', 'purple', 'user · step by step', 'Think step by step and write the reasoning first.', 194, 46],
    ['pp-fmt', 'green', 'system · output format', 'Reply only with JSON: {"reason", "label", "priority": low or high}', 248, 62]
  ];
  var PP_USER = ['pp-usr', 'blue', 'user · the task', 'Ticket: “' + PP_TICKET + '”', 318, 62];
  /* versions: which blocks are in the prompt, and the model's reply */
  var PP_V = [
    { name: 'zero-shot', sys: 0, ex: 0, reply: 'The customer seems upset that\ntheir order arrived broken.', label: null, priority: null, json: false },
    { name: '+system', sys: 1, ex: 0, reply: 'Shipping. The parcel was probably\ndamaged in transit.', label: 'shipping', priority: null, json: false },
    { name: '+examples', sys: 1, ex: 1, reply: 'refund', label: 'refund', priority: null, json: false },
    { name: '+steps', sys: 1, ex: 1, reply: 'Item is broken, they want money back,\nso: refund. Asked twice, so: high.\nAnswer: refund, high', label: 'refund', priority: 'high', json: false },
    { name: '+format', sys: 1, ex: 1, reply: '{"reason": "broken, asked twice",\n "label": "refund",\n "priority": "high"}', label: 'refund', priority: 'high', json: true }
  ];
  var PP_CHK = [
    ['picks one label', function (v) { return !!v.label; }],
    ['right label (refund)', function (v) { return v.label === PP_RIGHT; }],
    ['sets a priority', function (v) { return !!v.priority; }],
    ['valid JSON', function (v) { return v.json; }]
  ];
  PP_V.forEach(function (v) {
    v.checks = PP_CHK.map(function (c) { return c[1](v); });
    v.score = v.checks.filter(Boolean).length;
    v.msgs = 1 + v.sys + v.ex * PP_EXAMPLES * 2;
  });
  if (PP_V[0].score !== 0 || PP_V[4].score !== PP_CHK.length) throw new Error('prompt-patterns: scores');
  var PP_BAR = 22;                               /* ladder bar height at 4 / 4 */
  var PP_SCORES = PP_V.map(function (v) { return v.score; }).join(' → ');

  var ppBlock = function (b) {
    return I(b[0], 32, b[4], '<b>' + b[2] + '</b><span>' + b[3] + '</span>', { w: 360, h: b[5], cls: 'ib-blk ' + b[1] + ' hidden' });
  };
  var ppChecks = function (a, v) {
    PP_CHK.forEach(function (c, k) {
      var on = v ? v.checks[k] : null;
      tone(a, 'pp-c' + k, on === null ? 'gray' : on ? 'green' : 'red');
      a.text('pp-c' + k + 'i', on === null ? '–' : on ? '✓' : '✗');
    });
  };
  /* show prompt version k: blocks 0..k-1, model fields, reply, checks and its ladder bar */
  var ppVersion = function (a, k) {
    var v = PP_V[k];
    a.show(PP_BLK.slice(0, k).map(function (b) { return b[0]; }));
    a.set('pp-ver', v.name); a.set('pp-n', String(v.msgs));
    a.send('pp-reg', 'pp-llm', 'msgs');
    a.later(700, function () {
      a.show('pp-ans');
      a.set('pp-rep', esc(v.reply));
      tone(a, 'pp-ans', v.score === PP_CHK.length ? 'green' : v.score >= 2 ? 'amber' : 'red');
      a.send('pp-llm', 'pp-ans', 'reply');
      ppChecks(a, v);
      a.css('pp-b' + k, 'height', Math.round(PP_BAR * v.score / PP_CHK.length) + 'px');
      a.text('pp-s' + k, v.score + '/4');
      a.add('pp-l' + k, 'ib-cur');
      if (k) a.rm('pp-l' + (k - 1), 'ib-cur');
    });
  };

  S.push({
    level: 'mid', id: 'prompt-patterns', title: 'Prompt Engineering Patterns', pillar: 'Prompting', file: 'prompt.py',
    tag: 'Same model, same task: a <b>system</b> role, <b>few-shot</b> examples, <b>step-by-step</b> reasoning and a clear <b>output format</b> each make the answer better.',
    code: [
      'import json',
      '',
      'SYSTEM = ("You triage support tickets. "',
      '          "Labels: refund, shipping, billing, tech.")',
      'EXAMPLES = [("Charged twice this month", "billing"),',
      '            ("Mug arrived cracked", "refund")]',
      'STEPS = "Think step by step and write the reasoning first."',
      'FORMAT = (\'Reply only with JSON: {"reason": str, \'',
      '          \'"label": str, "priority": "low" | "high"}\')',
      '',
      'def build(ticket):',
      '    msgs = [{"role": "system", "content": SYSTEM + "\\n" + FORMAT}]',
      '    for text, label in EXAMPLES:              # few-shot',
      '        msgs.append({"role": "user", "content": text})',
      '        msgs.append({"role": "assistant", "content": label})',
      '    msgs.append({"role": "user",',
      '                 "content": STEPS + "\\nTicket: " + ticket})',
      '    return msgs',
      '',
      'ticket = "Order 8812 arrived broken. I want my money back. Second time asking!"',
      'reply = client.chat(build(ticket), temperature=0)',
      'result = json.loads(reply.content)',
      'route(result["label"], result["priority"])'
    ].join('\n'),
    html: svg() +
      I('pp-reg', 20, 20, '<span class="region-l">prompt = list of messages</span>', { w: 384, h: 368, cls: 'region hidden' }) +
      PP_BLK.map(ppBlock).join('') + ppBlock(PP_USER) +
      I('pp-llm', 606, 50, '<div class="hd">client.chat()</div>' +
        '<div class="field"><i>prompt</i><b id="pp-ver">–</b></div>' +
        '<div class="field"><i>messages</i><b id="pp-n">–</b></div>' +
        '<div class="field"><i>temperature</i><b>0</b></div>', { w: 174, cls: 'card purple ib-tight hidden' }) +
      I('pp-chk', 424, 20, '<div class="hd">answer checks</div>' +
        PP_CHK.map(function (c, k) {
          return '<div class="ib-chk gray" id="pp-c' + k + '"><b id="pp-c' + k + 'i">–</b><span>' + c[0] + '</span></div>';
        }).join(''), { w: 170, cls: 'card gray hidden' }) +
      I('pp-ans', 424, 194, '<div class="hd">model reply</div><pre class="ib-pre" id="pp-rep"></pre>' +
        '<div class="ib-route ib-corner hidden" id="pp-route">route("' + PP_RIGHT + '", "high")</div>',
        { w: 356, h: 104, cls: 'card red hidden' }) +
      I('pp-lad', 424, 306, '<div class="hd">checks passed, prompt by prompt</div><div class="ib-lad">' +
        PP_V.map(function (v, k) {
          return '<div class="ib-col"><div class="ib-bw"><i id="pp-b' + k + '"></i><em id="pp-s' + k + '"></em></div>' +
            '<small id="pp-l' + k + '">' + v.name + '</small></div>';
        }).join('') + '</div>', { w: 356, h: 86, cls: 'card blue hidden' }) +
      moral('pp-moral', 398, 'Structure in, structure out: role + examples + steps + format'),
    steps: [
      { line: [15, 16, 19], say: '<b>Zero-shot</b>: the prompt is just the task, as one user message. No role, no examples, no format.', run: function (a) {
        a.show('pp-reg'); a.later(300, function () { a.show('pp-usr'); });
        a.later(600, function () { a.show('pp-llm pp-chk pp-lad'); ppChecks(a, null); });
      }, wait: 2400 },
      { line: 20, say: 'The model answers, but it only <b>describes</b> the ticket. Our code can’t route that: 0 of 4 checks pass.', run: function (a) {
        ppVersion(a, 0);
      }, wait: 3000 },
      { line: [2, 3, 11], say: 'A <b>system message</b> sets the role and the allowed labels. Now it picks a label, but the wrong one: shipping.', run: function (a) {
        ppVersion(a, 1);
      }, wait: 3200 },
      { line: [4, 5, 12, 13, 14], say: '<b>Few-shot examples</b> show the exact behaviour we want. “Mug arrived cracked” → refund, so now it answers <b>refund</b>.', run: function (a) {
        ppVersion(a, 2);
      }, wait: 3200 },
      { line: [6, 15, 16], say: '<b>Step by step</b>: reasoning first, answer last. It notices “asked twice” and adds a priority: high.', run: function (a) {
        ppVersion(a, 3);
      }, wait: 3400 },
      { line: [7, 8, 11], say: 'An <b>output format</b> turns the answer into JSON your code can read. The reasoning stays inside, in a "reason" field.', run: function (a) {
        ppVersion(a, 4);
      }, wait: 3400 },
      { line: [21, 22], say: 'Now <code>json.loads</code> works and the program can act on the answer: route("refund", "high") sends it to the refunds queue, marked urgent.', run: function (a) {
        a.show('pp-route'); a.flash('pp-route');
      }, wait: 2800 },
      { line: [10, 17, 20], say: 'Same model, same ticket, temperature 0. Only the prompt changed, and the checks went ' + PP_SCORES + '.', run: function (a) {
        a.add('pp-lad', 'glow');
      }, wait: 3200 },
      { line: 20, say: '<b>System</b> = rules that hold for every request. <b>User</b> = this request. Examples and format remove guesswork.', run: function (a) {
        a.rm('pp-lad', 'glow');
        a.show('pp-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Structured output & tool schemas ======================= */
  var SO_EMAIL = 'Table for four on 25 Dec at 7pm, please. Name: Sato.';
  /* schema fields: key, type shown on stage, validator, error message (a full sentence) */
  var SO_F = [
    { k: 'name', type: 'str', ok: function (v) { return typeof v === 'string' && v.length > 0; }, err: 'name: Input should be a non-empty string.' },
    { k: 'party_size', type: 'int, 1 to 20', ok: function (v) { return typeof v === 'number' && Math.floor(v) === v && v >= 1 && v <= 20; }, err: 'party_size: Input should be a valid integer.' },
    { k: 'day', type: 'date YYYY-MM-DD', ok: function (v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v); }, err: 'day: Input should be a valid date.' },
    { k: 'start', type: 'time HH:MM', ok: function (v) { return typeof v === 'string' && /^\d{2}:\d{2}$/.test(v); }, err: 'start: Input should be a valid time.' }
  ];
  /* what the model returns on attempt 1 and on attempt 2 (after it reads the validation error) */
  var SO_TRY = [
    { name: 'Sato', party_size: 'four', day: '2026-12-25', start: '19:00' },
    { name: 'Sato', party_size: 4, day: '2026-12-25', start: '19:00' }
  ];
  var SO_RES = SO_TRY.map(function (t) {
    var oks = SO_F.map(function (f) { return f.ok(t[f.k]); });
    return { oks: oks, bad: SO_F.filter(function (f, i) { return !oks[i]; }) };
  });
  if (SO_RES[0].bad.length !== 1 || SO_RES[1].bad.length !== 0) throw new Error('structured-output: validation data');
  var SO_BAD = SO_RES[0].bad[0];
  var SO_BADI = SO_F.indexOf(SO_BAD);
  var SO_OK = SO_TRY[1];
  var SO_MSGS0 = 2;                                   /* system + user */
  var soLine = function (t, f, k) { return '  "' + f.k + '": ' + JSON.stringify(t[f.k]) + (k < SO_F.length - 1 ? ',' : ''); };
  var soJson = function (a, n) {
    var t = SO_TRY[n];
    SO_F.forEach(function (f, k) { a.text('so-j' + k, esc(soLine(t, f, k))); a.rm('so-j' + k, 'ib-jbad ib-jok'); });
  };
  /* light up schema rows (and JSON lines) for attempt n, one after another */
  var soValidate = function (a, n) {
    var r = SO_RES[n];
    SO_F.forEach(function (f, k) {
      a.later(250 + k * 380, function () {
        tone(a, 'so-s' + k, r.oks[k] ? 'green' : 'red');
        a.text('so-s' + k + 'i', r.oks[k] ? '✓' : '✗');
        a.add('so-j' + k, r.oks[k] ? 'ib-jok' : 'ib-jbad');
        a.flash('so-s' + k);
      });
    });
    a.later(250 + SO_F.length * 380, function () {
      a.set('so-val', r.bad.length ? 'invalid · errors: ' + r.bad.length : 'valid · errors: 0');
      tone(a, 'so-val', r.bad.length ? 'red' : 'green');
    });
  };
  var soReset = function (a) {
    SO_F.forEach(function (f, k) { tone(a, 'so-s' + k, 'gray'); a.text('so-s' + k + 'i', '·'); });
    a.text('so-val', 'validate: waiting'); tone(a, 'so-val', 'gray');
  };

  S.push({
    level: 'mid', id: 'structured-output', title: 'Structured Output & Tool Schemas', pillar: 'Prompting', file: 'extract.py',
    tag: 'Ask for JSON that matches a <b>schema</b>, <b>validate</b> it, send any error back for a <b>retry</b>, and end with a typed object your code can trust.',
    code: [
      'from datetime import date, time',
      'from pydantic import BaseModel, Field, ValidationError',
      '',
      'class Booking(BaseModel):',
      '    name: str',
      '    party_size: int = Field(ge=1, le=20)',
      '    day: date',
      '    start: time',
      '',
      'EMAIL = "Table for four on 25 Dec at 7pm, please. Name: Sato."',
      'msgs = [{"role": "system", "content": "Extract the booking as JSON."},',
      '        {"role": "user", "content": EMAIL}]',
      'schema = Booking.model_json_schema()',
      '',
      'for attempt in range(3):',
      '    reply = client.chat(msgs, json_schema=schema)',
      '    try:',
      '        booking = Booking.model_validate_json(reply.content)',
      '        break                         # valid: a typed object',
      '    except ValidationError as err:',
      '        msgs.append({"role": "assistant", "content": reply.content})',
      '        msgs.append({"role": "user", "content":',
      '            f"Invalid JSON: {err}. Fix it and reply again."})',
      'else:',
      '    raise RuntimeError("No valid JSON after 3 tries")',
      '',
      'print(booking.party_size + 1)         # 5: a real int, not text'
    ].join('\n'),
    html: svg() +
      I('so-mail', 24, 20, '<div class="hd">user message</div><div class="ib-txt">' + SO_EMAIL + '</div>', { w: 320, h: 76, cls: 'card blue hidden' }) +
      I('so-sch', 24, 108, '<div class="hd">schema: Booking</div>' +
        SO_F.map(function (f, k) {
          return '<div class="ib-srow gray" id="so-s' + k + '"><b>' + f.k + '</b><span>' + f.type + '</span><em id="so-s' + k + 'i">·</em></div>';
        }).join(''), { w: 320, h: 176, cls: 'card purple hidden' }) +
      I('so-llm', 370, 20, '<div class="hd">client.chat()</div>' +
        '<div class="field"><i>attempt</i><b id="so-at">–</b></div>' +
        '<div class="field"><i>messages</i><b id="so-n">–</b></div>', { w: 220, cls: 'card purple hidden' }) +
      I('so-json', 370, 138, '<div class="hd">reply.content (JSON)</div><pre class="ib-pre ib-json">{\n' +
        SO_F.map(function (f, k) { return '<span id="so-j' + k + '"></span>'; }).join('\n') + '\n}</pre>',
        { w: 410, h: 146, cls: 'card amber hidden' }) +
      I('so-val', 596, 146, 'validate: waiting', { w: 172, cls: 'ib-route ib-vchip gray hidden' }) +
      I('so-err', 370, 296, '<div class="hd">feedback → model (user message)</div><div class="ib-txt">Invalid JSON: ' +
        SO_BAD.err + '<br>Fix it and reply again.</div>', { w: 410, h: 84, cls: 'card red hidden' }) +
      I('so-obj', 24, 296, '<div class="hd">typed object</div><pre class="ib-pre">' +
        'Booking(name="' + SO_OK.name + '", party_size=' + SO_OK.party_size + ',\n' +
        '        day=' + SO_OK.day + ', start=' + SO_OK.start + ')</pre>' +
        '<div class="ib-route ib-corner hidden" id="so-use">party_size + 1 = ' + (SO_OK.party_size + 1) + '</div>',
        { w: 320, h: 88, cls: 'card green hidden' }) +
      moral('so-moral', 398, 'Never trust raw text: validate against a schema, retry with the error'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'First write the <b>schema</b>: four fields, each with a type. This is the contract the reply must meet.', run: function (a) {
        a.show('so-sch'); soReset(a);
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: 'The user’s email goes in as a message, and the schema (as JSON Schema) is sent along with the request.', run: function (a) {
        a.show('so-mail so-llm');
        a.set('so-at', '–'); a.set('so-n', String(SO_MSGS0));
        a.send('so-mail', 'so-llm', 'email');
        a.later(500, function () { a.send('so-sch', 'so-llm', 'schema'); });
      }, wait: 2600 },
      { line: [14, 15], say: 'Attempt 1: the model replies with JSON text. It looks right, but <b>party_size</b> is the word “four”.', run: function (a) {
        a.set('so-at', '1 / 3');
        a.send('so-llm', 'so-json', 'JSON');
        a.later(500, function () { a.show('so-json'); soJson(a, 0); });
      }, wait: 2800 },
      { line: [16, 17], say: '<b>Validate</b> field by field. name, day and start pass. party_size fails: it must be an integer.', run: function (a) {
        a.show('so-val');
        a.send('so-json', 'so-sch', 'check');
        soValidate(a, 0);
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: 'Don’t crash and don’t guess: send the <b>validation error back</b> to the model as a new message.', run: function (a) {
        a.show('so-err');
        a.set('so-n', String(SO_MSGS0 + 2));
        a.send('so-val', 'so-err', '1 error');
        a.later(700, function () { a.send('so-err', 'so-llm', 'fix it'); });
      }, wait: 3000 },
      { line: [14, 15], say: 'Attempt 2: the model reads the exact error and fixes only that field: party_size is now ' + SO_OK.party_size + '.', run: function (a) {
        a.set('so-at', '2 / 3');
        soReset(a);
        a.add('so-err', 'dim');
        a.send('so-llm', 'so-json', 'JSON');
        a.later(500, function () { soJson(a, 1); a.flash('so-j' + SO_BADI, 'changed'); });
      }, wait: 2800 },
      { line: [16, 17], say: 'Validate again: all four fields light up green. Zero errors.', run: function (a) {
        a.send('so-json', 'so-sch', 'check');
        soValidate(a, 1);
      }, wait: 3200 },
      { line: [17, 18], say: 'Parsing gives a <b>typed object</b>, not a dict of strings: day is a date, start is a time, party_size is an int.', run: function (a) {
        a.send('so-json', 'so-obj', 'Booking');
        a.later(400, function () { a.show('so-obj'); });
      }, wait: 3000 },
      { line: 26, say: 'Your code can use it safely: party_size + 1 = ' + (SO_OK.party_size + 1) + '. With the raw text “four”, this line would crash.', run: function (a) {
        a.show('so-use'); a.flash('so-use');
      }, wait: 2800 },
      { line: [14, 23, 24], say: 'Cap the retries (here 3), then fail loudly. The same schema idea is how <b>tool calls</b> get their arguments.', run: function (a) {
        a.show('so-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prompt-patterns': {
      facts: [
        ['Message roles', '<b>system</b> (standing rules), <b>user</b> (the request), <b>assistant</b> (model turns, also used for examples)'],
        ['Zero-shot vs few-shot', 'Zero-shot gives only the instruction; few-shot adds 2–5 worked input → output examples'],
        ['Chain of thought', 'Asking for reasoning before the answer helps multi-step tasks; put the answer last'],
        ['Output format', 'Name the exact shape (JSON keys, allowed values) so code can parse the reply']
      ],
      pitfalls: [
        'Examples are copied closely: if they are all short or all one label, the answers drift that way too.',
        'Asking for “JSON only” and “think step by step” together can clash. Give the reasoning its own field, or reason first and format after.',
        'Changing a prompt without a test set: a fix for one ticket can quietly break ten others.'
      ],
      uses: [
        'Classification and routing: support tickets, intents, moderation labels.',
        'Extraction: turning emails, invoices or notes into fields a program can store.',
        'Reusable prompt templates with a fixed system message and a variable user part.'
      ],
      interview: [
        { q: 'What goes in the system message and what goes in the user message?', a: 'The system message holds rules that apply to every request: role, constraints, allowed labels, output format. The user message holds this particular request and its data.' },
        { q: 'When would you use few-shot examples instead of a longer instruction?', a: 'When the wanted behaviour is easier to show than to describe, such as a labelling style or an output shape. A few clear examples often beat a paragraph of rules, but they cost tokens on every call.' },
        { q: 'How do you know a prompt change is an improvement?', a: 'Run old and new prompts on a fixed evaluation set with checks (right label, valid format, and so on) and compare scores, at temperature 0 or over several samples.' }
      ]
    },
    'structured-output': {
      facts: [
        ['Schema language', 'JSON Schema: types, required keys, enums, ranges and string patterns'],
        ['Validate → retry loop', 'On failure, send the validation error back as a message; cap retries (often 2–3)'],
        ['Constrained decoding', 'Some APIs restrict sampling to tokens that keep the JSON valid for the schema'],
        ['Tool calling', 'A tool’s parameters are a JSON Schema; the model’s call is structured output for that schema']
      ],
      pitfalls: [
        'Valid JSON is not the same as correct data: a schema can’t tell that the wrong date was extracted.',
        'Lax parsing can coerce silently, e.g. the string "4" becomes the int 4. Use strict mode where it matters.',
        'Retrying forever, or retrying without the error text, just repeats the same mistake and burns tokens.'
      ],
      uses: [
        'Information extraction into database rows or forms.',
        'Function and tool calling in agents, where the arguments must match each tool’s schema.',
        'Model-to-code interfaces: classifiers, routers and planners that return typed results.'
      ],
      interview: [
        { q: 'Why validate model output when you already asked for JSON?', a: 'The model generates text, so it can still miss a key, use a wrong type or go out of range. Validation turns those cases into clear errors instead of crashes or bad data later on.' },
        { q: 'What do you send back on a validation failure?', a: 'The model’s previous reply plus the exact validation error (which field, what was expected), and a request to fix it. Specific errors usually get fixed in one retry.' },
        { q: 'How does structured output relate to tool calling?', a: 'A tool definition is a name, a description and a JSON Schema for its arguments. When the model calls a tool it is producing structured output for that schema, so the same validate-and-retry pattern applies.' }
      ]
    }
  });

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'prompt-patterns': {
      quiz: [
        { q: 'Where should rules that apply to <b>every</b> request (role, allowed labels, output format) go?', o: ['In the user message, repeated each time', 'In the system message', 'In the assistant message', 'In the temperature setting'], a: 1, why: 'The system message holds standing instructions. The user message carries the specific request and its data.' },
        { q: 'What is <b>few-shot</b> prompting?', o: ['Calling the model a few times and voting', 'Limiting the reply to a few tokens', 'Including a few worked input → output examples in the prompt', 'Fine-tuning on a few hundred examples'], a: 2, why: 'Few-shot means showing examples of the task inside the prompt. The model copies the pattern; no weights change.' },
        { q: 'You want step-by-step reasoning <b>and</b> JSON your code can parse. What works best?', o: ['Ask for JSON only and hope it reasons silently', 'Ask for reasoning and parse the whole reply as JSON', 'Drop the format and parse free text with regex', 'Put the reasoning in its own JSON field that comes before the answer'], a: 3, why: 'A "reason" field placed first lets the model think before it commits to the label, and the whole reply stays valid JSON.' },
        { q: 'In the lesson, why did the answer improve from v0 to v4?', o: ['Each version added structure to the prompt', 'The temperature went up each time', 'The model was retrained between calls', 'The ticket text was rewritten'], a: 0, why: 'Model, ticket and temperature stayed fixed. Only the prompt changed: role, examples, reasoning and format.' }
      ],
      tryit: {
        task: 'Write <code>build(ticket)</code> that returns a message list with: a system message (role, labels and a JSON output format), two few-shot example pairs, and a user message that asks for step-by-step reasoning before the answer.',
        hint: 'Examples are a user message followed by an assistant message. Put the format in the system message, and a <code>"reason"</code> key first in the JSON.',
        solution: [
          'import json',
          '',
          'SYSTEM = ("You triage support tickets. Labels: refund, shipping, billing, tech.\\n"',
          '          \'Reply only with JSON: {"reason": str, "label": str, "priority": "low" | "high"}\')',
          'EXAMPLES = [',
          '    ("Charged twice this month",',
          '     {"reason": "double charge", "label": "billing", "priority": "low"}),',
          '    ("Mug arrived cracked, please refund",',
          '     {"reason": "damaged item, wants money", "label": "refund", "priority": "low"}),',
          ']',
          '',
          'def build(ticket):',
          '    msgs = [{"role": "system", "content": SYSTEM}]',
          '    for text, answer in EXAMPLES:',
          '        msgs.append({"role": "user", "content": text})',
          '        msgs.append({"role": "assistant", "content": json.dumps(answer)})',
          '    msgs.append({"role": "user",',
          '                 "content": "Think step by step in reason first.\\nTicket: " + ticket})',
          '    return msgs',
          '',
          'reply = client.chat(build("Order 8812 arrived broken. Second time asking!"), temperature=0)',
          'result = json.loads(reply.content)',
          'print(result["label"], result["priority"])   # refund high'
        ].join('\n'),
        lang: 'python'
      }
    },
    'structured-output': {
      quiz: [
        { q: 'The model returns <code>{"party_size": "four"}</code> but the schema says <code>int</code>. What should your code do?', o: ['Crash and show the user an error', 'Send the validation error back to the model and retry', 'Store "four" in the database anyway', 'Raise the temperature and ask again with no feedback'], a: 1, why: 'A retry that includes the exact error usually fixes the field in one try. Cap the number of retries.' },
        { q: 'What does a valid result give you that a raw <code>dict</code> of strings does not?', o: ['Fewer tokens used', 'A faster model', 'Typed fields you can rely on, like an int and a date', 'A guarantee that the facts are correct'], a: 2, why: 'Validation checks shape and types, so <code>party_size + 1</code> works. It cannot check that the extracted facts are true.' },
        { q: 'Why loop with <code>for attempt in range(3)</code> instead of <code>while True</code>?', o: ['To cap cost and fail loudly if the model never gets it right', 'Python has no while loops', 'Three is required by JSON Schema', 'The model only accepts three messages'], a: 0, why: 'A bounded loop with an <code>else: raise</code> stops runaway retries and makes failures visible.' },
        { q: 'How is <b>tool calling</b> related to structured output?', o: ['They are unrelated features', 'Tool calls skip validation', 'Tools only accept plain text', 'Tool arguments are structured output for the tool’s JSON Schema'], a: 3, why: 'Each tool declares a JSON Schema for its parameters; a tool call is JSON that must match it, so validate and retry the same way.' }
      ],
      tryit: {
        task: 'Define a <code>Ticket</code> schema with <code>label</code> (one of refund, shipping, billing, tech) and <code>priority</code> (low or high). Call the model, validate the reply, and on a <code>ValidationError</code> send the error back. Give up after 3 attempts.',
        hint: 'Use <code>Literal[...]</code> for fixed choices. Append the bad reply as an assistant message and the error as a user message before the next attempt.',
        solution: [
          'from typing import Literal',
          'from pydantic import BaseModel, ValidationError',
          '',
          'class Ticket(BaseModel):',
          '    label: Literal["refund", "shipping", "billing", "tech"]',
          '    priority: Literal["low", "high"]',
          '',
          'def classify(text, max_tries=3):',
          '    msgs = [{"role": "system", "content": "Classify the ticket. Reply with JSON only."},',
          '            {"role": "user", "content": text}]',
          '    schema = Ticket.model_json_schema()',
          '    for attempt in range(max_tries):',
          '        reply = client.chat(msgs, json_schema=schema)',
          '        try:',
          '            return Ticket.model_validate_json(reply.content)',
          '        except ValidationError as err:',
          '            msgs.append({"role": "assistant", "content": reply.content})',
          '            msgs.append({"role": "user",',
          '                         "content": f"Invalid JSON: {err}. Fix it and reply again."})',
          '    raise RuntimeError(f"No valid JSON after {max_tries} tries")',
          '',
          'ticket = classify("Order 8812 arrived broken. I want my money back.")',
          'print(ticket.label, ticket.priority)'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
