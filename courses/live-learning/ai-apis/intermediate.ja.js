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
  var ST_CH = ['ご返金', '（PK-2291）は', '月曜日に', '送金済みです。', '銀行での処理に', '3–5日かかるため、', '金曜日までには', '届く見込みです。'];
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
    a.text('taiapis-m-st-outt', n ? stJoin(n) : '<i>⏳ 回答の完成を待っています…</i>');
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
    level: 'mid', id: 'streaming', title: 'ストリーミング応答', pillar: 'レイテンシ', file: 'stream.py',
    tag: 'ストリーミングでは、回答が小さな<b>イベント</b>として届きます。ユーザーは<b>最初のトークンまでの時間</b>で文字を目にし、コードは<b>end</b>イベントの後にだけテキストを保存します。',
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
      I('taiapis-m-st-app', 20, 26, '<div class="hd">PaperKite アプリ</div><div class="taiapis-m-body">サポートチャット画面</div>', { w: 180, cls: 'card blue hidden' }) +
      I('taiapis-m-st-api', 600, 26, '<div class="hd">モデル API</div><div class="field"><i>model</i><b>small</b></div>', { w: 180, cls: 'card purple hidden' }) +
      stEv.map(function (id, k) { return I(id, 20 + k * 50, 112, evLabel(k), { w: 44, h: 42, cls: 'taiapis-m-ev hidden' }); }).join('') +
      I('taiapis-m-st-out', 20, 172, '<span class="taiapis-m-lbl">画面の表示</span><span id="taiapis-m-st-outt"></span>', { w: 500, h: 76, cls: 'taiapis-m-screen hidden' }) +
      I('taiapis-m-st-x', 548, 116, '✕ 接続が切れました', { cls: 'chip red hidden' }) +
      I('taiapis-m-st-inc', 548, 116, '⟳ 未完了 · 再試行中', { cls: 'chip amber hidden' }) +
      I('taiapis-m-st-b0', 20, 266, '<span class="taiapis-m-bl">ストリーミングなし：最初の文字</span><span class="taiapis-m-bt"><i id="taiapis-m-st-b0f"></i></span><b id="taiapis-m-st-b0v">–</b>', { w: 500, h: 28, cls: 'taiapis-m-trow hidden' }) +
      I('taiapis-m-st-b1', 20, 302, '<span class="taiapis-m-bl">ストリーミング：最初の文字</span><span class="taiapis-m-bt"><i id="taiapis-m-st-b1f"></i></span><b id="taiapis-m-st-b1v">–</b>', { w: 500, h: 28, cls: 'taiapis-m-trow hidden' }) +
      I('taiapis-m-st-use', 560, 172, '<div class="hd">end イベント</div>' +
        '<div class="field"><i>stop_reason</i><b>"end"</b></div>' +
        '<div class="field"><i>input_tokens</i><b>' + ST_IN + '</b></div>' +
        '<div class="field"><i>output_tokens</i><b>' + ST_OUT + '</b></div>' +
        '<div class="field"><i>total</i><b>' + (ST_TOTAL / 1000).toFixed(2) + ' s</b></div>', { w: 220, cls: 'card green taiapis-m-card hidden' }) +
      noteBox('taiapis-m-st-n', 20, 340, 500) +
      moral('taiapis-m-st-moral', 400, 'ユーザーにはストリーム、システムにはバッファ：保存は end イベントの後だけ'),
    steps: [
      { line: [0, 4], say: 'ストリーミングなしでは、アプリはリクエストを送ったあと、回答全体ができるまで<b>何も</b>表示できません。ここでは 1,600 ms のあいだ画面が空白です。', run: function (a) {
        stPaint(a, 'taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0');
        a.draw('taiapis-m-st-w');
        stScreen(a, 0);
        stBar(a, 0, ST_TOTAL, 'red');
        a.send('taiapis-m-st-app', 'taiapis-m-st-api', 'リクエスト');
      }, wait: 3200 },
      { line: [4, 5, 6], say: '<b>stream=True</b> にすると、同じ回答が小さな<b>イベント</b>の列として返ってきます。start、たくさんのテキスト差分（delta）、そして end です。', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stScreen(a, 0);
        stBar(a, 0, ST_TOTAL, 'red');
        stLane(a, -1);
      }, wait: 3000 },
      { line: [7, 8, 9, 11], say: '最初の delta は <b>400 ms</b> 後に届きます。これが<b>最初のトークンまでの時間</b>です。すぐに表示すれば、ユーザーはほぼ即座に文字を目にできます。', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stLane(a, 1);
        stScreen(a, 1);
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        a.send('taiapis-m-st-api', 'taiapis-m-st-e1', 'Δ1');
        a.flash('taiapis-m-st-out');
      }, wait: 3200 },
      { line: [10, 11], say: '新しい delta は画面<b>と</b>バッファの両方に追加します。ここでは約 160 ms ごとに 1 つ届きます。', run: function (a) {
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
      { line: [12, 13, 14], say: '最後のイベント <b>end</b> が<b>停止理由</b>と<b>トークン使用量</b>（入力 412、出力 48）を運びます。ここで初めて回答が完成します。', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1 taiapis-m-st-use'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        stLane(a, ST_N - 1);
        stScreen(a, ST_CH.length);
        a.flash('taiapis-m-st-use');
      }, wait: 3400 },
      { line: [15], say: '合計は変わらず <b>1,600 ms</b> です。ストリーミングでモデルが速くなるわけではなく、<b>最初の文字</b>までの待ち時間が 1,600 ms から 400 ms に縮むのです。', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-b0 taiapis-m-st-b1 taiapis-m-st-use taiapis-m-st-n'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stBar(a, 0, ST_TOTAL, 'red');
        stBar(a, 1, ST_TTFT, 'green');
        stLane(a, ST_N - 1);
        stScreen(a, ST_CH.length);
        note(a, 'taiapis-m-st-n', 'green', '合計時間もトークン数も料金も同じです。変わるのは<b>体感</b>の待ち時間だけで、全体の 25% になります。');
      }, wait: 3600 },
      { line: [6, 16], say: 'ネットワークは切れるものです。ここでは <b>5</b> 個の delta の後でストリームが途切れました。end イベントがないので、<b>停止理由</b>も使用量もありません。', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-x'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stLane(a, ST_CUT, ST_CUT + 1);
        stScreen(a, ST_CUT, 'red');
        a.flash('taiapis-m-st-x', 'shake');
      }, wait: 3400 },
      { line: [16, 17, 18], say: '途中までの回答を完成品として保存してはいけません。<b>未完了</b>と表示し、リクエスト全体を再試行するか「もう一度」ボタンを出します。', run: function (a) {
        stPaint(a, ['taiapis-m-st-app taiapis-m-st-api taiapis-m-st-w taiapis-m-st-out taiapis-m-st-inc taiapis-m-st-n'].concat(stEv));
        a.draw('taiapis-m-st-w');
        stLane(a, ST_CUT, ST_CUT + 1);
        stScreen(a, ST_CUT, 'amber');
        note(a, 'taiapis-m-st-n', 'amber', '途切れたストリームには停止理由がありません。<code>reason is None</code> は短い回答ではなくエラーとして扱います。');
      }, wait: 3600 },
      { line: [19], say: '速く感じさせるためにストリーミングし、データベースへの書き込みは <b>end</b> イベントが届いてから行います。', run: function (a) {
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
  var SO_A1 = ['"billing"', '"urgent"', '"PK-2291"', '"4,400"', '"3月分の二重請求"'];
  var SO_A2 = ['"billing"', '"high"', '"PK-2291"', '4400', '"3月分の二重請求"'];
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
    level: 'mid', id: 'structured-output', title: '構造化出力と JSON', pillar: '信頼性', file: 'extract.py',
    tag: '<b>スキーマ</b>に合う JSON を求め、コードで<b>パース</b>して<b>検証</b>します。具体的なエラーを添えて 1 回だけ再試行し、それでも失敗したものは人に回します。',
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
      I('taiapis-m-so-tk', 20, 20, '<div class="hd">チケット #8812</div><div class="taiapis-m-body">注文 PK-2291 で 3月分（¥4,400）が二重に請求されました。返金をお願いします。</div>', { w: 250, cls: 'card gray hidden' }) +
      I('taiapis-m-so-sc', 20, 150, '<div class="hd">スキーマ</div><div class="taiapis-m-mono">' +
        '<i>category</i> billing | bug | account | other<br><i>priority</i> low | normal | high<br>' +
        '<i>order_id</i> str<br><i>amount_yen</i> int<br><i>summary</i> str</div>', { w: 250, cls: 'card blue hidden' }) +
      I('taiapis-m-so-md', 300, 20, '<div class="hd">モデル</div><div class="field"><i>model</i><b>small</b></div><div class="field"><i>temperature</i><b>0</b></div>', { w: 180, cls: 'card purple hidden' }) +
      I('taiapis-m-so-js', 510, 20, '<div class="hd">JSON での回答</div>' + SO_KEYS.map(function (k, i) {
        return '<div class="taiapis-m-kv" id="taiapis-m-so-f' + i + '"><i>' + k + '</i><b id="taiapis-m-so-f' + i + 'v">–</b></div>';
      }).join(''), { w: 270, cls: 'card gray hidden' }) +
      I('taiapis-m-so-va', 510, 236, '<div class="hd">validate()</div><div class="taiapis-m-body" id="taiapis-m-so-vat">–</div>', { w: 270, cls: 'card gray hidden' }) +
      noteBox('taiapis-m-so-n', 300, 150, 190) +
      I('taiapis-m-so-hu', 300, 120, '👤 担当者キュー', { cls: 'chip amber hidden' }) +
      I('taiapis-m-so-st', 20, 322, '<span class="taiapis-m-lbl">テストチケット 1,000 件</span><div class="taiapis-m-stack">' +
        SO_RUN.map(function (n, k) { return '<i class="s' + k + '" id="taiapis-m-so-s' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="taiapis-m-legend"><span style="--c:var(--green)">1 回目で合格：<b>' + comma(SO_RUN[0]) + '</b></span>' +
        '<span style="--c:var(--amber)">再試行で修正：<b>' + SO_RUN[1] + '</b></span>' +
        '<span style="--c:var(--red)">人に回した：<b>' + SO_RUN[2] + '</b></span></div>', { w: 760, cls: 'hidden' }) +
      moral('taiapis-m-so-moral', 402, 'スキーマで依頼し、出力を検証、再試行は 1 回、その後は人へ'),
    steps: [
      { line: [14], say: 'サポートチケットは<b>自由記述</b>です。ヘルプデスクに必要なのは<b>項目</b>：カテゴリ、優先度、注文 ID、金額です。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-js');
        soFields(a, 0, false);
      }, wait: 3000 },
      { line: [1, 2, 3], say: '欲しい形を<b>スキーマ</b>として書き出します。項目名、型、そして許される値です。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-js');
        soFields(a, 0, false);
        a.flash('taiapis-m-so-sc');
      }, wait: 3000 },
      { line: [15, 16, 17], say: 'temperature 0 で、スキーマに合う <b>JSON だけ</b>を返すようモデルに頼みます。返ってくるのは、JSON に見えるただの<b>テキスト</b>です。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js');
        soFields(a, 1, false);
        a.send('taiapis-m-so-tk', 'taiapis-m-so-md', 'チケット + スキーマ');
        a.later(700, function () { a.send('taiapis-m-so-md', 'taiapis-m-so-js', '{ … }'); });
      }, wait: 3200 },
      { line: [18, 19, 21, 22], say: '<b>json.loads</b> でテキストを dict に変えます。パースも失敗することがあります。途中で切れた回答や余計な一文は正しい JSON ではありません。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-n');
        soFields(a, 1, false);
        note(a, 'taiapis-m-so-n', 'blue', 'パース済み：キー 5 個。<b>パースできても検証済みではありません。</b>値がルール違反の可能性があります。');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8, 9, 10, 11, 12, 20], say: '次に<b>検証</b>します。priority の「urgent」は許可された値ではなく、amount_yen は数値ではなく文字列「4,400」です。<b>エラー 2 件</b>です。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va');
        soFields(a, 1, true);
        soVal(a, 'red', '<b>エラー 2 件</b><br>priority：「urgent」は不可<br>amount_yen：int が必要');
        a.flash('taiapis-m-so-va', 'shake');
      }, wait: 3400 },
      { line: [23, 24, 25, 26], say: '<b>1 回だけ</b>再試行します。誤った回答を具体的なエラーと一緒に送り返します。指摘された誤りなら、モデルはたいてい直せます。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-n');
        soFields(a, 1, true);
        soVal(a, 'red', '<b>エラー 2 件</b><br>priority：「urgent」は不可<br>amount_yen：int が必要');
        note(a, 'taiapis-m-so-n', 'amber', '修正して：priority「urgent」は不可、amount_yen は int が必要。');
        a.send('taiapis-m-so-va', 'taiapis-m-so-md', 'エラー 2 件', 'bad');
      }, wait: 3400 },
      { line: [15, 16, 17, 20, 23, 24, 29, 30], say: '2 回目の回答は合格です。priority は <b>high</b>、金額は <b>4400</b>。これで保存できます。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>エラー 0 件 ✓</b><br>ヘルプデスクに保存');
        a.send('taiapis-m-so-md', 'taiapis-m-so-js', '{ … }', 'ok');
      }, wait: 3200 },
      { line: [27, 28], say: 'テストチケット 1,000 件のうち、<b>962</b> 件は 1 回目で合格、<b>31</b> 件は再試行で修正、<b>7</b> 件はなお誤りで人に回しました。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-st taiapis-m-so-hu');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>エラー 0 件 ✓</b><br>ヘルプデスクに保存');
        soStats(a, false);
        a.later(250, function () { soStats(a, true); });
      }, wait: 3600 },
      { line: [30], say: '<b>形式が正しいことと、内容が正しいことは別です。</b>注文 PK-2291 は存在するか、¥4,400 は本当に二重に請求されたかを、コードで確かめます。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-st taiapis-m-so-n');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>エラー 0 件 ✓</b><br>ヘルプデスクに保存');
        soStats(a, true);
        note(a, 'taiapis-m-so-n', 'red', '返金の前に：請求システムで PK-2291 と 2 件の請求を確認します。');
      }, wait: 3600 },
      { line: [15, 27], say: 'スキーマは欲しいものを伝え、コードがそれを確かめます。修正の試みは 1 回、その後は人へ。出力をうのみにしてはいけません。', run: function (a) {
        soPaint(a, 'taiapis-m-so-tk taiapis-m-so-sc taiapis-m-so-md taiapis-m-so-js taiapis-m-so-va taiapis-m-so-st taiapis-m-so-moral');
        soFields(a, 2, true);
        soVal(a, 'green', '<b>エラー 0 件 ✓</b><br>ヘルプデスクに保存');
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
  var TC_RES = '<code>tool</code> 結果<br>{"status": "shipped", "eta": "2026-12-26"}';
  var TC_ANS = '<code>end</code>「注文 PK-2291 は発送済みで、12月26日に届く予定です。」';

  S.push({
    level: 'mid', id: 'tool-calling', title: 'ツール呼び出しのループ', pillar: 'ツール', file: 'tools.py',
    tag: 'モデルはツールを<b>求める</b>だけです。コードが要求を確認して実行し、結果を返します。停止理由が <b>end</b> になるまで、上限付きでループします。',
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
      I('taiapis-m-tc-u', 20, 20, '<div class="hd">お客様</div><div class="taiapis-m-body">注文 PK-2291 はどこですか？届くのが遅れています。</div>', { w: 250, cls: 'card gray hidden' }) +
      I('taiapis-m-tc-def', 20, 122, '<div class="hd">ツール定義</div><div class="taiapis-m-mono">' +
        '<i>name</i> get_order<br><i>description</i> 注文 ID で注文を検索する<br><i>schema</i> {"order_id": "string"}</div>', { w: 250, cls: 'card blue hidden' }) +
      I('taiapis-m-tc-rp', 20, 262, '<span class="taiapis-m-lbl">最新のメッセージ</span><div class="taiapis-m-mono" id="taiapis-m-tc-rpt">–</div>', { w: 250, cls: 'taiapis-m-note gray hidden' }) +
      I('taiapis-m-tc-code', 312, 136, '<div class="hd">あなたのコード · ループ</div><div class="field"><i>step</i><b id="taiapis-m-tc-stv">–</b></div>' +
        '<div class="field"><i>MAX_STEPS</i><b>' + TC_MAX + '</b></div>', { w: 200, cls: 'card blue hidden' }) +
      I('taiapis-m-tc-md', 580, 20, '<div class="hd">モデル API</div><div class="field"><i>model</i><b>medium</b></div><div class="field"><i>tools</i><b>2</b></div>', { w: 200, cls: 'card purple hidden' }) +
      I('taiapis-m-tc-tl', 580, 236, '<div class="hd">ツール（自社サーバー）</div>' +
        '<div class="taiapis-m-tool" id="taiapis-m-tc-t0">get_order<small>自動で実行</small></div>' +
        '<div class="taiapis-m-tool" id="taiapis-m-tc-t1">refund<small>🔒 承認が必要</small></div>', { w: 200, cls: 'card green hidden' }) +
      I('taiapis-m-tc-us', 312, 250, '<div class="hd">ステップごとの使用量</div>' +
        '<div class="field"><i>#1</i><b id="taiapis-m-tc-us0">–</b></div><div class="field"><i>#2</i><b id="taiapis-m-tc-us1">–</b></div>' +
        '<div class="field"><i>Σ</i><b id="taiapis-m-tc-ust">–</b></div>', { w: 240, cls: 'card amber hidden' }) +
      noteBox('taiapis-m-tc-n', 312, 30, 240) +
      moral('taiapis-m-tc-moral', 404, 'モデルは求め、コードが判断して実行：上限付きで「end」までループ'),
    steps: [
      { line: [2, 3, 4, 5, 6, 7], say: '<b>ツール</b>は、名前、説明、引数の JSON スキーマからなります。モデルはそれを読んで、いつツールを求めるかを決めます。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-def taiapis-m-tc-tl');
        tcTools(a, false, false);
        a.flash('taiapis-m-tc-def');
      }, wait: 3200 },
      { line: [9, 10, 11, 12], say: '質問<b>と</b>ツール一覧を送ります。これは最大 5 回のうちループ 1 回目です。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 1);
        a.send('taiapis-m-tc-u', 'taiapis-m-tc-code', '質問');
        a.later(700, function () { a.send('taiapis-m-tc-code', 'taiapis-m-tc-md', 'msgs + tools'); });
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'モデルは何も実行しません。stop_reason <b>tool_call</b> で止まり、order_id「PK-2291」で get_order を呼ぶよう求めます。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 1);
        tcReply(a, 'purple', TC_CALL);
        a.send('taiapis-m-tc-md', 'taiapis-m-tc-code', 'tool_call');
      }, wait: 3200 },
      { line: [8, 17, 18, 19], say: '判断するのは<b>あなたのコード</b>です。get_order は許可リストにあり、引数も正しいので実行します。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, true, false);
        tcStep(a, 1);
        tcReply(a, 'purple', TC_CALL);
        a.send('taiapis-m-tc-code', 'taiapis-m-tc-tl', 'get_order()');
      }, wait: 3000 },
      { line: [20, 21, 11, 12], say: '結果は <b>tool</b> メッセージとして戻します：発送済み、12月26日着。そしてもう一度モデルを呼びます。ループ 2 回目です。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, true, false);
        tcStep(a, 2);
        tcReply(a, 'green', TC_RES);
        a.send('taiapis-m-tc-tl', 'taiapis-m-tc-code', '結果', 'ok');
        a.later(700, function () { a.send('taiapis-m-tc-code', 'taiapis-m-tc-md', 'msgs + 結果'); });
      }, wait: 3400 },
      { line: [15, 16, 22], say: '事実がそろったので、モデルは回答を書き、<b>end</b> で止まります。ループを抜けます。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        a.send('taiapis-m-tc-md', 'taiapis-m-tc-u', '回答', 'ok');
      }, wait: 3200 },
      { line: [12], say: 'ループの 1 回 1 回が、履歴全体を送り直す<b>完全な API 呼び出し</b>です。質問 1 つで 620 + 700 = <b>1,320</b> 入力トークンになります。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp taiapis-m-tc-us');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, false);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        tcUse(a, 2);
        a.flash('taiapis-m-tc-us');
      }, wait: 3400 },
      { line: [5, 6, 8, 19], say: '何かを変更するツールもあります。<b>refund</b> は決して自動実行しません。コードは「承認が必要」と返し、人が確認します。', run: function (a) {
        tcPaint(a, 'taiapis-m-tc-u taiapis-m-tc-def taiapis-m-tc-tl taiapis-m-tc-code taiapis-m-tc-md taiapis-m-tc-w0 taiapis-m-tc-w1 taiapis-m-tc-rp taiapis-m-tc-us taiapis-m-tc-n');
        a.draw('taiapis-m-tc-w0 taiapis-m-tc-w1');
        tcTools(a, false, true);
        tcStep(a, 2);
        tcReply(a, 'blue', TC_ANS);
        tcUse(a, 2);
        note(a, 'taiapis-m-tc-n', 'red', '読み取り専用のツールは自動で実行してかまいません。<b>お金やデータを動かす</b>ツールは人の確認を待ちます。');
      }, wait: 3400 },
      { line: [9, 11], say: 'ループは 5 回までに制限します。混乱したモデルは何度もツールを求めることがあり、1 回ごとに時間とお金がかかります。', run: function (a) {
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
    level: 'mid', id: 'conversation-state', title: '会話の状態', pillar: '記憶', file: 'session.py',
    tag: 'API は<b>ステートレス</b>です。毎回の呼び出しに履歴を載せる必要があります。入力はターンごとに増えるので、古いターンは要約に<b>まとめ</b>、セッションは<b>自社サーバー</b>に保存します。',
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
        return I(id, 20, CS_Y0 + k * CS_DY, '<span>ターン ' + (k + 1) + '</span><small>ユーザー ' + CS_U[k] + ' + 応答 ' + CS_A[k] + '</small>', { w: 270, h: 34, cls: 'taiapis-m-turn hidden' });
      }).join('') +
      I('taiapis-m-cs-sum', 20, CS_Y0, '<span>ターン 1–3 の要約</span><small>' + CS_SUM + ' tokens</small>', { w: 270, h: 34, cls: 'taiapis-m-turn purple hidden' }) +
      I('taiapis-m-cs-q', 20, 120, '🤖「どの注文のことですか？」', { cls: 'chip red hidden' }) +
      I('taiapis-m-cs-ss', 20, 300, '<div class="hd">セッションストア（自社サーバー）</div><div class="field"><i>s-7f3a</i><b>要約 + 5 件</b></div>' +
        '<div class="taiapis-m-body">ブラウザが送るもの：セッション ID + 新しいメッセージ</div>', { w: 270, cls: 'card green hidden' }) +
      csB.map(function (id, k) {
        return I(id, 330 + k * 74, 110, '<b id="' + id + 'v"></b><i id="' + id + 'f"></i><small>#' + (k + 1) + '</small>', { w: 54, h: 230, cls: 'taiapis-m-col hidden' });
      }).join('') +
      I('taiapis-m-cs-tot', 330, 26, '<div class="hd">呼び出しごとの入力トークン</div><div class="field"><i>Σ 6 回</i><b>' + comma(CS_TOTAL) + '</b></div>', { w: 210, cls: 'card blue hidden' }) +
      noteBox('taiapis-m-cs-n', 556, 26, 224) +
      moral('taiapis-m-cs-moral', 404, 'モデルは忘れる。サーバーが覚え、削り、送り直す'),
    steps: [
      { line: [12, 13, 14, 16], say: 'API は<b>ステートレス</b>で、呼び出しの間に何も保持しません。1 回目はシステムプロンプトとユーザーメッセージ 1 件を送ります：<b>340</b> 入力トークンです。', run: function (a) {
        csPaint(a, [csTurns(1), csBarsOn(1)]);
        csLayout(a, false);
        csBars(a, 1, false);
      }, wait: 3200 },
      { line: [7, 12], say: '2 回目に新しいメッセージ（「いつ届きますか？」）だけを送ると、モデルにはどの注文のことか分かりません。', run: function (a) {
        csPaint(a, [csTurns(1), csBarsOn(1), 'taiapis-m-cs-q']);
        csLayout(a, false);
        a.add('taiapis-m-cs-t0', 'dim');
        csBars(a, 1, false);
        a.flash('taiapis-m-cs-q', 'shake');
      }, wait: 3200 },
      { line: [6, 7, 14, 15], say: 'だから履歴は<b>あなた</b>が保持し、毎回すべて送ります。2 回目 = システム 300 + これまで 120 + 新規 60 = <b>480</b>。', run: function (a) {
        csPaint(a, [csTurns(2), csBarsOn(2)]);
        csLayout(a, false);
        csBars(a, 2, false);
      }, wait: 3200 },
      { line: [15, 16], say: '各ターンはそれ以降のすべての呼び出しに加わります。6 回目の入力は <b>1,105</b> トークン、6 回の合計は <b>4,300</b> です。', run: function (a) {
        csPaint(a, [csTurns(6), csBarsOn(6), 'taiapis-m-cs-tot']);
        csLayout(a, false);
        csBars(a, 6, false);
        a.flash('taiapis-m-cs-tot');
      }, wait: 3400 },
      { line: [8], say: '長いチャットは遅く高くなり、最後には<b>コンテキストウィンドウ</b>の上限に達します。古いターンの扱い方のルールが必要です。', run: function (a) {
        csPaint(a, [csTurns(6), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-n']);
        csLayout(a, false);
        csBars(a, 6, false);
        note(a, 'taiapis-m-cs-n', 'amber', 'ターン 1 は <b>6 回</b>送られます。合計はチャットそのものより速く増えます。');
      }, wait: 3400 },
      { line: [3, 8, 9, 10, 11], say: '直近の <b>2</b> ターンはそのまま残し、それより古いターンは約 100 トークンの短い<b>要約</b>にまとめます。', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum']);
        csLayout(a, true);
        csBars(a, 6, false);
        a.flash('taiapis-m-cs-sum');
      }, wait: 3400 },
      { line: [12, 13, 14], say: '6 回目は 1,105 ではなく 300 + 100 + 300 + 55 = <b>755</b> トークンになり、<b>32%</b> 減ります。', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-n']);
        csLayout(a, true);
        csBars(a, 6, true);
        note(a, 'taiapis-m-cs-n', 'green', '6 回目：入力 <b>1,105 → 755</b> トークン。古いターンも要約として残ります。');
      }, wait: 3400 },
      { line: [10], say: '要約には大事な事実を残します。注文 ID PK-2291、約束したこと、まだ未解決のことです。', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-n']);
        csLayout(a, true);
        csBars(a, 6, true);
        a.add('taiapis-m-cs-sum', 'glow');
        note(a, 'taiapis-m-cs-n', 'purple', 'ID、金額、約束は必ず残します。「PK-2291」が抜けた要約では、また「どの注文？」に戻ってしまいます。');
      }, wait: 3400 },
      { line: [1, 5, 6], say: '履歴は<b>セッションごとに自社サーバー</b>に保存します。ブラウザはセッション ID と新しいメッセージだけを送るので、誰も履歴を書き換えられません。', run: function (a) {
        csPaint(a, [csT.slice(CS_LAST - CS_KEEP).join(' '), csBarsOn(6), 'taiapis-m-cs-tot taiapis-m-cs-sum taiapis-m-cs-ss']);
        csLayout(a, true);
        a.rm('taiapis-m-cs-sum', 'glow');
        csBars(a, 6, true);
        a.flash('taiapis-m-cs-ss');
      }, wait: 3400 },
      { line: [5, 17], say: '記憶はモデルではなくあなたの仕事です。保持し、削り、送り直します。', run: function (a) {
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
        ['最初のトークンまでの時間（TTFT）', 'リクエスト送信から最初のテキスト delta までの時間。ユーザーが「速さ」として感じるもの'],
        ['delta イベント', '新しいテキストの小さな断片。画面とバッファに追加する'],
        ['end イベント', '最後のイベント。停止理由とトークン使用量はここで届き、それより前には来ない'],
        ['通信方式', '多くの API は、1 本の長い HTTP レスポンス上の Server-Sent Events（SSE）で配信する'],
        ['料金は同じ', 'ストリーミングで変わるのはテキストが届くタイミングで、支払うトークン数ではない']
      ],
      pitfalls: [
        'ストリームが切れたときにバッファを保存し、途中の回答が完全な回答に見えてしまう。',
        'プロキシやロードバランサーがレスポンスをため込み、結局ユーザーが全体を待たされる。',
        'チェック（JSON のパース、モデレーション）を完成した回答ではなく途中のテキストに対して行う。',
        '読み取りタイムアウトを忘れる。止まったストリームでリクエストが何分も固まることがある。'
      ],
      uses: [
        'チャット画面。合計時間より、1 秒以内に最初の文字が出ることのほうが大事。',
        '長いレポートやコード生成。残りが届く間にユーザーが読み始められる。',
        'バックエンドの処理には通常ストリーミングは<b>不要</b>です。誰も見ていないので、1 回のシンプルな応答のほうが扱いやすいからです。'
      ],
      interview: [
        { q: 'ストリーミングでレイテンシは下がりますか？', a: '下がるのは最初の文字が見えるまでの時間で、合計時間や料金ではありません。どちらの場合もモデルが生成するトークンの速さは同じです。' },
        { q: '途中で切れたストリームはどう扱いますか？', a: 'end イベントが届かなかったことを検知し、回答を未完了とし、リクエスト全体を再試行します（またはユーザーに再試行してもらいます）。途中のテキストを最終版として保存してはいけません。' }
      ]
    },
    'structured-output': {
      facts: [
        ['スキーマ', '回答が従うべき項目名、型、許される値'],
        ['JSON モード / 構造化出力', '多くの API は出力を正しい JSON や指定したスキーマに制限できる。それでも検証はする'],
        ['パースと検証', 'パースは構文を確かめ、検証は値が自分のルールに合うかを確かめる'],
        ['修正の再試行', '誤った回答と具体的なエラーを 1 回だけ送り返す。指摘された誤りの多くは直る'],
        ['Temperature 0', '抽出の再現性は上がるが、正しさの保証ではない']
      ],
      pitfalls: [
        '<code>json.loads</code> を呼んだだけで、検証せずに dict を使う。',
        'いつまでも再試行する。修正の試みは 1〜2 回にし、その後は人に回す。',
        '形式の正しい出力を事実とみなす。注文 ID が存在しないことも、金額がでっち上げのこともある。',
        '任意項目が多すぎる。モデルは推測で埋めてしまう。「本文にない」場合は <code>null</code> を許す。'
      ],
      uses: [
        'サポートチケット、メール、フォームを、ヘルプデスクや CRM の項目に変換する。',
        '文書を決まったカテゴリに分類し、確信度や理由の項目も付ける。',
        '正確な型が必要な他システム（データベース、API）にモデルの出力を渡す。'
      ],
      interview: [
        { q: 'モデルが誤った列挙値を含む JSON を返しました。どうしますか？', a: 'スキーマで検証し、具体的なエラーを添えて 1 回だけ送り返します。それでも失敗したら、人か安全な既定値に回します。失敗率は記録します。' },
        { q: 'API が正しい JSON を保証するなら、なぜ検証するのですか？', a: '構文が正しくても、値が正しいとも事実だとも限りません。業務ルール（注文は存在するか、金額は妥当か）は常に自分で確かめる必要があります。' }
      ]
    },
    'tool-calling': {
      facts: [
        ['ツール（関数）', '名前 + 説明 + 引数の JSON スキーマ。リクエストと一緒に送る'],
        ['ツール呼び出し', 'モデルは止まってツール名と引数を返す。自分でコードを実行することはない'],
        ['ツールの結果', 'コードがツールを実行し、出力を tool メッセージとして messages に加える'],
        ['ループ', '停止理由が「end」になるまで呼び直す。回数には上限を設ける'],
        ['許可リスト', '表にあるツールだけが実行できる。危険なものは人の承認が必要']
      ],
      pitfalls: [
        'モデルが返したツール名を、どんな引数でも確認せずに実行する。',
        '回数の上限がない。混乱したモデルが同じツールを何度も呼ぶ。',
        'ツールの説明があいまいで、モデルが違うツールを選んだり引数をでっち上げたりする。',
        '巨大なツール結果（表まるごと）を返し、コンテキストを埋めて以降すべてのステップの料金を上げる。'
      ],
      uses: [
        '注文、予約、アカウント状況を調べるサポートアシスタント。',
        'ユーザーに代わって社内文書を検索したり社内 API を呼んだりするアシスタント。',
        '複数のステップを計画し、その 1 つ 1 つをコードが確認するツール呼び出しとして行うエージェント。'
      ],
      interview: [
        { q: '関数呼び出し（function calling）でツールを実行するのは誰ですか？', a: 'あなたのアプリケーションです。モデルは引数付きの呼び出しを提案するだけで、コードがそれを検証し、ユーザーの権限で実行し、結果を返します。' },
        { q: '返金ツールを安全にするには？', a: '自動実行しないことです。引数を検証し、ユーザーの権限と上限を確認し、人の承認を必須にします。すべての要求を記録します。' }
      ]
    },
    'conversation-state': {
      facts: [
        ['ステートレス API', '各呼び出しは独立していて、モデルはそのリクエストに含まれるものしか見ない'],
        ['履歴', '毎ターン送り直す、これまでのユーザーとアシスタントのメッセージの一覧'],
        ['コンテキストウィンドウ', '1 回の呼び出しに収まる最大トークン数：システム + 履歴 + 新しいメッセージ + 回答'],
        ['トリミング', '古いターンを削るか要約する。最近のターンと固定した事実は残す'],
        ['セッションストア', 'セッション ID ごとにサーバーで保持する履歴。ブラウザから来たものは信用しない']
      ],
      pitfalls: [
        'ブラウザに履歴全体を送らせ、ユーザーが「アシスタントの発言」を書き換えられてしまう。',
        'ID、金額、約束が抜けた要約で、アシスタントが重要な事実を忘れる。',
        'まったく削らない。コンテキストウィンドウが埋まるまで、料金とレイテンシが毎ターン増える。',
        '弱い、または推測できるセッション ID で、ユーザー同士のセッションが混ざる。'
      ],
      uses: [
        '1 件の問い合わせについて何ターンも続くサポートチャット。',
        'セッション内でユーザーの選択（言語、製品、注文）を覚えておく必要があるアシスタント。',
        '古い詳細を随時更新する要約に置き換えていく、長く続く作業。'
      ],
      interview: [
        { q: 'なぜチャットはターンごとに高くなるのですか？', a: '毎回システムプロンプトと履歴全体を送り直すので、入力トークンがターンごとに増えるからです。古いターンを削るか要約すれば上限を保てます。' },
        { q: '会話履歴はどこに置くべきですか？', a: 'サーバー上に、セッション ID をキーとして、アクセス制御と保存期間のルール付きで置きます。クライアントはセッション ID と新しいメッセージだけを送ります。' }
      ]
    }
  });
})();
