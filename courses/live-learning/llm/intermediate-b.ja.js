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
    ['pp-sys', 'gray', 'system · 役割とルール', 'You triage support tickets. Labels: refund, shipping, billing, tech.', 50, 62],
    ['pp-ex', 'amber', 'few-shot の例 · user → assistant', '“Charged twice this month” → billing<br>“Mug arrived cracked” → refund', 120, 66],
    ['pp-cot', 'purple', 'user · ステップバイステップ', 'Think step by step and write the reasoning first.', 194, 46],
    ['pp-fmt', 'green', 'system · 出力形式', 'Reply only with JSON: {"reason", "label", "priority": low or high}', 248, 62]
  ];
  var PP_USER = ['pp-usr', 'blue', 'user · タスク', 'Ticket: “' + PP_TICKET + '”', 318, 62];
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
    ['正しいラベル（refund）', function (v) { return v.label === PP_RIGHT; }],
    ['優先度を設定', function (v) { return !!v.priority; }],
    ['有効な JSON', function (v) { return v.json; }]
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
    level: 'mid', id: 'prompt-patterns', title: 'プロンプトエンジニアリングのパターン', pillar: 'プロンプト', file: 'prompt.py',
    tag: 'モデルもタスクも同じまま、<b>system</b> ロール、<b>few-shot</b> の例、<b>ステップバイステップ</b>の推論、明確な<b>出力形式</b>を加えるたびに、回答が良くなります。',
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
      I('pp-reg', 20, 20, '<span class="region-l">prompt = メッセージのリスト</span>', { w: 384, h: 368, cls: 'region hidden' }) +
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
      I('pp-lad', 424, 306, '<div class="hd">プロンプトごとの合格チェック数</div><div class="ib-lad">' +
        PP_V.map(function (v, k) {
          return '<div class="ib-col"><div class="ib-bw"><i id="pp-b' + k + '"></i><em id="pp-s' + k + '"></em></div>' +
            '<small id="pp-l' + k + '">' + v.name + '</small></div>';
        }).join('') + '</div>', { w: 356, h: 86, cls: 'card blue hidden' }) +
      moral('pp-moral', 398, '構造を入れれば構造が返る：ロール + 例 + ステップ + 形式'),
    steps: [
      { line: [15, 16, 19], say: '<b>ゼロショット</b>：プロンプトはタスクだけで、1 つの user メッセージです。ロールも例も形式もありません。', run: function (a) {
        a.show('pp-reg'); a.later(300, function () { a.show('pp-usr'); });
        a.later(600, function () { a.show('pp-llm pp-chk pp-lad'); ppChecks(a, null); });
      }, wait: 2400 },
      { line: 20, say: 'モデルは答えますが、チケットを<b>説明</b>しているだけです。これではコードで振り分けられません。4 つのチェックのうち合格は 0 です。', run: function (a) {
        ppVersion(a, 0);
      }, wait: 3000 },
      { line: [2, 3, 11], say: '<b>system メッセージ</b>でロールと使えるラベルを指定します。ラベルを選ぶようになりましたが、間違ったラベル（shipping）です。', run: function (a) {
        ppVersion(a, 1);
      }, wait: 3200 },
      { line: [4, 5, 12, 13, 14], say: '<b>few-shot の例</b>で、求める振る舞いを具体的に示します。「Mug arrived cracked」→ refund なので、今度は <b>refund</b> と答えます。', run: function (a) {
        ppVersion(a, 2);
      }, wait: 3200 },
      { line: [6, 15, 16], say: '<b>ステップバイステップ</b>：推論が先、答えが後です。「asked twice（2 回目の問い合わせ）」に気づき、優先度 high を付けます。', run: function (a) {
        ppVersion(a, 3);
      }, wait: 3400 },
      { line: [7, 8, 11], say: '<b>出力形式</b>を指定すると、回答がコードで読める JSON になります。推論は "reason" フィールドの中に残ります。', run: function (a) {
        ppVersion(a, 4);
      }, wait: 3400 },
      { line: [21, 22], say: 'これで <code>json.loads</code> が動き、プログラムが回答に基づいて処理できます。route("refund", "high") により、緊急扱いで返金キューに送られます。', run: function (a) {
        a.show('pp-route'); a.flash('pp-route');
      }, wait: 2800 },
      { line: [10, 17, 20], say: 'モデルもチケットも同じ、temperature も 0 です。変えたのはプロンプトだけで、合格したチェック数は ' + PP_SCORES + '.', run: function (a) {
        a.add('pp-lad', 'glow');
      }, wait: 3200 },
      { line: 20, say: '<b>System</b> = すべてのリクエストに適用されるルール。<b>User</b> = 今回のリクエスト。例と形式が推測の余地をなくします。', run: function (a) {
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
      a.set('so-val', r.bad.length ? '無効 · エラー: ' + r.bad.length : '有効 · エラー: 0');
      tone(a, 'so-val', r.bad.length ? 'red' : 'green');
    });
  };
  var soReset = function (a) {
    SO_F.forEach(function (f, k) { tone(a, 'so-s' + k, 'gray'); a.text('so-s' + k + 'i', '·'); });
    a.text('so-val', '検証: 待機中'); tone(a, 'so-val', 'gray');
  };

  S.push({
    level: 'mid', id: 'structured-output', title: '構造化出力とツールスキーマ', pillar: 'プロンプト', file: 'extract.py',
    tag: '<b>スキーマ</b>に合う JSON を求め、<b>検証</b>し、エラーがあれば返して<b>再試行</b>させ、最後にコードが信頼できる型付きオブジェクトを得ます。',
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
      I('so-sch', 24, 108, '<div class="hd">スキーマ: Booking</div>' +
        SO_F.map(function (f, k) {
          return '<div class="ib-srow gray" id="so-s' + k + '"><b>' + f.k + '</b><span>' + f.type + '</span><em id="so-s' + k + 'i">·</em></div>';
        }).join(''), { w: 320, h: 176, cls: 'card purple hidden' }) +
      I('so-llm', 370, 20, '<div class="hd">client.chat()</div>' +
        '<div class="field"><i>attempt</i><b id="so-at">–</b></div>' +
        '<div class="field"><i>messages</i><b id="so-n">–</b></div>', { w: 220, cls: 'card purple hidden' }) +
      I('so-json', 370, 138, '<div class="hd">reply.content (JSON)</div><pre class="ib-pre ib-json">{\n' +
        SO_F.map(function (f, k) { return '<span id="so-j' + k + '"></span>'; }).join('\n') + '\n}</pre>',
        { w: 410, h: 146, cls: 'card amber hidden' }) +
      I('so-val', 596, 146, '検証: 待機中', { w: 172, cls: 'ib-route ib-vchip gray hidden' }) +
      I('so-err', 370, 296, '<div class="hd">フィードバック → モデル（user メッセージ）</div><div class="ib-txt">Invalid JSON: ' +
        SO_BAD.err + '<br>Fix it and reply again.</div>', { w: 410, h: 84, cls: 'card red hidden' }) +
      I('so-obj', 24, 296, '<div class="hd">typed object</div><pre class="ib-pre">' +
        'Booking(name="' + SO_OK.name + '", party_size=' + SO_OK.party_size + ',\n' +
        '        day=' + SO_OK.day + ', start=' + SO_OK.start + ')</pre>' +
        '<div class="ib-route ib-corner hidden" id="so-use">party_size + 1 = ' + (SO_OK.party_size + 1) + '</div>',
        { w: 320, h: 88, cls: 'card green hidden' }) +
      moral('so-moral', 398, '生のテキストを信用しない：スキーマで検証し、エラーを返して再試行'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'まず<b>スキーマ</b>を書きます。4 つのフィールドにそれぞれ型があります。これが応答が満たすべき契約です。', run: function (a) {
        a.show('so-sch'); soReset(a);
      }, wait: 2600 },
      { line: [9, 10, 11, 12], say: 'ユーザーのメールはメッセージとして入力され、スキーマ（JSON Schema 形式）もリクエストと一緒に送られます。', run: function (a) {
        a.show('so-mail so-llm');
        a.set('so-at', '–'); a.set('so-n', String(SO_MSGS0));
        a.send('so-mail', 'so-llm', 'email');
        a.later(500, function () { a.send('so-sch', 'so-llm', 'schema'); });
      }, wait: 2600 },
      { line: [14, 15], say: '1 回目の試行：モデルは JSON テキストで応答します。一見正しそうですが、<b>party_size</b> が単語の「four」になっています。', run: function (a) {
        a.set('so-at', '1 / 3');
        a.send('so-llm', 'so-json', 'JSON');
        a.later(500, function () { a.show('so-json'); soJson(a, 0); });
      }, wait: 2800 },
      { line: [16, 17], say: 'フィールドごとに<b>検証</b>します。name、day、start は合格です。party_size は整数でなければならないので不合格です。', run: function (a) {
        a.show('so-val');
        a.send('so-json', 'so-sch', 'check');
        soValidate(a, 0);
      }, wait: 3400 },
      { line: [19, 20, 21, 22], say: 'クラッシュさせず、推測もしません。新しいメッセージとして、<b>検証エラーをモデルに返します</b>。', run: function (a) {
        a.show('so-err');
        a.set('so-n', String(SO_MSGS0 + 2));
        a.send('so-val', 'so-err', 'エラー 1 件');
        a.later(700, function () { a.send('so-err', 'so-llm', '修正して'); });
      }, wait: 3000 },
      { line: [14, 15], say: '2 回目の試行：モデルは正確なエラーを読み、そのフィールドだけを修正します。party_size の値は ' + SO_OK.party_size + '.', run: function (a) {
        a.set('so-at', '2 / 3');
        soReset(a);
        a.add('so-err', 'dim');
        a.send('so-llm', 'so-json', 'JSON');
        a.later(500, function () { soJson(a, 1); a.flash('so-j' + SO_BADI, 'changed'); });
      }, wait: 2800 },
      { line: [16, 17], say: 'もう一度検証すると、4 つのフィールドすべてが緑に点灯します。エラーは 0 件です。', run: function (a) {
        a.send('so-json', 'so-sch', 'check');
        soValidate(a, 1);
      }, wait: 3200 },
      { line: [17, 18], say: 'パースすると、文字列の dict ではなく<b>型付きオブジェクト</b>が得られます。day は date、start は time、party_size は int です。', run: function (a) {
        a.send('so-json', 'so-obj', 'Booking');
        a.later(400, function () { a.show('so-obj'); });
      }, wait: 3000 },
      { line: 26, say: 'コードで安全に使えます：party_size + 1 = ' + (SO_OK.party_size + 1) + '。生のテキスト「four」のままだと、この行はクラッシュします。', run: function (a) {
        a.show('so-use'); a.flash('so-use');
      }, wait: 2800 },
      { line: [14, 23, 24], say: '再試行には上限（ここでは 3 回）を設け、それでも失敗したらはっきりエラーにします。<b>ツール呼び出し</b>が引数を受け取る仕組みも、同じスキーマの考え方です。', run: function (a) {
        a.show('so-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prompt-patterns': {
      facts: [
        ['メッセージのロール', '<b>system</b>（常に適用されるルール）、<b>user</b>（リクエスト）、<b>assistant</b>（モデルの発言。例にも使用）'],
        ['ゼロショットと few-shot', 'ゼロショットは指示だけ。few-shot は入力 → 出力の具体例を 2〜5 個追加'],
        ['Chain of Thought（思考の連鎖）', '答えの前に推論を求めると複数ステップのタスクに効果的。答えは最後に置く'],
        ['出力形式', 'コードで応答をパースできるよう、正確な形（JSON のキー、許可される値）を指定']
      ],
      pitfalls: [
        '例はそのまま真似されます。例がすべて短かったり、すべて同じラベルだったりすると、回答もその方向に偏ります。',
        '「JSON のみ」と「ステップバイステップで考えて」を同時に求めると衝突することがあります。推論用に専用のフィールドを設けるか、先に推論してから整形させます。',
        'テストセットなしでプロンプトを変更すること：あるチケットへの修正が、知らないうちに他の 10 件を壊すことがあります。'
      ],
      uses: [
        '分類とルーティング：サポートチケット、意図、モデレーションラベル。',
        '抽出：メール、請求書、メモを、プログラムが保存できるフィールドに変換。',
        '固定の system メッセージと可変の user 部分からなる、再利用可能なプロンプトテンプレート。'
      ],
      interview: [
        { q: 'system メッセージと user メッセージには、それぞれ何を入れますか？', a: 'system メッセージには、すべてのリクエストに適用されるルール（ロール、制約、使えるラベル、出力形式）を入れます。user メッセージには、その個別のリクエストとデータを入れます。' },
        { q: '長い指示の代わりに few-shot の例を使うのはどんなときですか？', a: 'ラベル付けのスタイルや出力の形など、求める振る舞いが説明するより見せるほうが簡単なときです。明確な例をいくつか示すほうが、ルールを 1 段落書くより効果的なことが多いですが、呼び出しのたびにトークンを消費します。' },
        { q: 'プロンプトの変更が改善だとどうやって判断しますか？', a: '固定の評価セットに対して、チェック（正しいラベル、有効な形式など）付きで新旧のプロンプトを実行し、temperature 0 で、または複数回のサンプリングでスコアを比較します。' }
      ]
    },
    'structured-output': {
      facts: [
        ['スキーマ言語', 'JSON Schema：型、必須キー、列挙値（enum）、範囲、文字列パターン'],
        ['検証 → 再試行ループ', '失敗したら検証エラーをメッセージとして返す。再試行には上限を設ける（多くは 2〜3 回）'],
        ['制約付きデコーディング', 'スキーマに対して JSON が有効であり続けるトークンだけにサンプリングを制限する API もある'],
        ['ツール呼び出し', 'ツールのパラメーターは JSON Schema。モデルによる呼び出しは、そのスキーマに対する構造化出力']
      ],
      pitfalls: [
        '有効な JSON であることと、データが正しいことは別です。間違った日付が抽出されても、スキーマではわかりません。',
        '緩いパースでは、気づかないうちに型変換されることがあります（例：文字列 "4" が int の 4 になる）。重要な箇所では strict モードを使います。',
        '無限に再試行したり、エラー文を付けずに再試行したりすると、同じ間違いを繰り返してトークンを浪費するだけです。'
      ],
      uses: [
        'データベースの行やフォームへの情報抽出。',
        'エージェントにおける関数呼び出し・ツール呼び出し（引数が各ツールのスキーマに一致する必要がある）。',
        'モデルとコードのインターフェース：型付きの結果を返す分類器、ルーター、プランナー。'
      ],
      interview: [
        { q: 'すでに JSON を求めているのに、モデルの出力を検証するのはなぜですか？', a: 'モデルはテキストを生成するので、キーが欠けたり、型が間違っていたり、範囲外の値になったりすることがあります。検証すれば、そうしたケースを後でクラッシュや不正なデータになる前に、明確なエラーにできます。' },
        { q: '検証に失敗したら、何を送り返しますか？', a: 'モデルの前回の応答と、正確な検証エラー（どのフィールドで、何が期待されていたか）、そして修正の依頼です。具体的なエラーなら、たいてい 1 回の再試行で直ります。' },
        { q: '構造化出力とツール呼び出しはどう関係していますか？', a: 'ツール定義は、名前、説明、引数の JSON Schema からなります。モデルがツールを呼び出すとき、モデルはそのスキーマに対する構造化出力を生成しているので、同じ検証と再試行のパターンが使えます。' }
      ]
    }
  });

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'prompt-patterns': {
      quiz: [
        { q: '<b>すべての</b>リクエストに適用されるルール（ロール、使えるラベル、出力形式）はどこに置くべきですか？', o: ['user メッセージに、毎回繰り返して', 'system メッセージに', 'assistant メッセージに', 'temperature の設定に'], a: 1, why: 'system メッセージには常に適用される指示を入れます。user メッセージには個別のリクエストとそのデータを入れます。' },
        { q: '<b>few-shot</b> プロンプティングとは何ですか？', o: ['モデルを数回呼び出して多数決をとること', '応答を数トークンに制限すること', '入力 → 出力の具体例をいくつかプロンプトに含めること', '数百件の例でファインチューニングすること'], a: 2, why: 'few-shot とは、タスクの例をプロンプト内で示すことです。モデルはそのパターンを真似します。重みは変わりません。' },
        { q: 'ステップバイステップの推論<b>と</b>、コードでパースできる JSON の両方が欲しい場合、最もうまくいく方法はどれですか？', o: ['JSON のみを求め、黙って推論してくれることを期待する', '推論を求め、応答全体を JSON としてパースする', '形式の指定をやめ、自由テキストを正規表現でパースする', '推論用の JSON フィールドを、答えより前に設ける'], a: 3, why: '"reason" フィールドを先頭に置くと、モデルはラベルを確定する前に考えることができ、応答全体も有効な JSON のままです。' },
        { q: 'レッスンで、v0 から v4 にかけて回答が良くなったのはなぜですか？', o: ['バージョンごとにプロンプトに構造が追加されたから', '毎回 temperature が上がったから', '呼び出しの間にモデルが再学習されたから', 'チケットの文面が書き換えられたから'], a: 0, why: 'モデル、チケット、temperature は固定のままでした。変わったのはプロンプト（ロール、例、推論、形式）だけです。' }
      ],
      tryit: {
        task: '次の内容を含むメッセージリストを返す <code>build(ticket)</code> を書いてください：system メッセージ（ロール、ラベル、JSON の出力形式）、few-shot の例 2 組、そして答えの前にステップバイステップの推論を求める user メッセージ。',
        hint: '例は user メッセージの後に assistant メッセージを続けます。形式は system メッセージに入れ、JSON では <code>"reason"</code> キーを先頭にします。',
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
        { q: 'モデルが <code>{"party_size": "four"}</code> を返しましたが、スキーマでは <code>int</code> です。コードはどうすべきですか？', o: ['クラッシュしてユーザーにエラーを表示する', '検証エラーをモデルに返して再試行する', 'とりあえず "four" をデータベースに保存する', 'temperature を上げ、フィードバックなしでもう一度尋ねる'], a: 1, why: '正確なエラーを含めて再試行すれば、たいてい 1 回でフィールドが直ります。再試行の回数には上限を設けます。' },
        { q: '有効な結果からは、文字列の生の <code>dict</code> にはない何が得られますか？', o: ['使用トークンの削減', 'より高速なモデル', 'int や date のような、信頼できる型付きのフィールド', '事実が正しいという保証'], a: 2, why: '検証で形と型をチェックするので、<code>party_size + 1</code> が動きます。ただし、抽出された事実が正しいかどうかはチェックできません。' },
        { q: '<code>while True</code> ではなく <code>for attempt in range(3)</code> でループするのはなぜですか？', o: ['コストに上限を設け、モデルがいつまでも正解できない場合ははっきり失敗させるため', 'Python には while ループがないから', 'JSON Schema で 3 回と決まっているから', 'モデルは 3 つのメッセージしか受け付けないから'], a: 0, why: '<code>else: raise</code> 付きの回数制限のあるループなら、再試行の暴走を止め、失敗を目に見える形にできます。' },
        { q: '<b>ツール呼び出し</b>は構造化出力とどう関係していますか？', o: ['無関係な機能である', 'ツール呼び出しでは検証が不要', 'ツールはプレーンテキストしか受け付けない', 'ツールの引数は、そのツールの JSON Schema に対する構造化出力である'], a: 3, why: '各ツールはパラメーターの JSON Schema を宣言します。ツール呼び出しはそれに一致すべき JSON なので、同じように検証と再試行を行います。' }
      ],
      tryit: {
        task: '<code>label</code>（refund、shipping、billing、tech のいずれか）と <code>priority</code>（low または high）を持つ <code>Ticket</code> スキーマを定義してください。モデルを呼び出して応答を検証し、<code>ValidationError</code> が出たらエラーを返します。3 回試してだめなら諦めます。',
        hint: '固定の選択肢には <code>Literal[...]</code> を使います。次の試行の前に、不正な応答を assistant メッセージとして、エラーを user メッセージとして追加します。',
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
