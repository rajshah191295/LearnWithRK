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
    a.text('taiapis-c-cc-rsl', call === 2 ? 'レスポンス · 呼び出し 2' : 'レスポンス · 呼び出し 1');
    a.text('taiapis-c-cc-inv', String(call === 2 ? CC_IN2 : CC_IN1));
    a.rm('taiapis-c-cc-in', 'glow');
  };
  var CC_BASE = 'taiapis-c-cc-app taiapis-c-cc-api taiapis-c-cc-w';
  var CC_REQ = CC_BASE + ' taiapis-c-cc-rq taiapis-c-cc-sys taiapis-c-cc-m0 taiapis-c-cc-par';
  var CC_RESP = CC_REQ + ' taiapis-c-cc-rs taiapis-c-cc-txt taiapis-c-cc-stop taiapis-c-cc-in taiapis-c-cc-out';

  S.push({
    level: 'core', id: 'chat-call', title: 'はじめてのチャット API 呼び出し', pillar: '基本', file: 'first_call.py',
    tag: 'チャット呼び出しでは、<b>システムプロンプト</b>とロール付きの<b>メッセージのリスト</b>を送り、回答テキスト・<b>停止理由</b>・<b>トークン使用量</b>を受け取ります。',
    code: CC_CODE.join('\n'),
    html: svg(wire('taiapis-c-cc-w', 'M 200 46 L 600 46', { cls: 'taiapis-c-wire' })) +
      I('taiapis-c-cc-app', 20, 20, '<div class="hd">PaperKite アプリ</div><small class="taiapis-c-sub">あなたのバックエンド</small>', { w: 180, cls: 'card blue hidden' }) +
      I('taiapis-c-cc-api', 600, 20, '<div class="hd">モデル API</div><small class="taiapis-c-sub">任意のプロバイダー</small>', { w: 180, cls: 'card purple hidden' }) +
      I('taiapis-c-cc-rq', 20, 100, 'リクエスト', { cls: 'label hidden' }) +
      I('taiapis-c-cc-sys', 20, 122, row('system', 'あなたは PaperKite のサポートアシスタントです。3 文以内で答えてください。'), { w: 380, cls: 'taiapis-c-row amber hidden' }) +
      I('taiapis-c-cc-m0', 20, 172, row('user', 'パスワードを再設定するには？'), { w: 380, cls: 'taiapis-c-row blue hidden' }) +
      I('taiapis-c-cc-m1', 20, 214, row('assistant', '設定 → セキュリティを開き…'), { w: 380, cls: 'taiapis-c-row purple hidden' }) +
      I('taiapis-c-cc-m2', 20, 256, row('user', 'モバイルでは？'), { w: 380, cls: 'taiapis-c-row blue hidden' }) +
      I('taiapis-c-cc-par', 20, 304, '<span class="taiapis-c-kv"><i>model</i><b>medium</b></span><span class="taiapis-c-kv"><i>max_tokens</i><b>300</b></span>',
        { w: 380, cls: 'taiapis-c-row gray hidden' }) +
      I('taiapis-c-cc-rs', 430, 100, '<span id="taiapis-c-cc-rsl">レスポンス · 呼び出し 1</span>', { cls: 'label hidden' }) +
      I('taiapis-c-cc-txt', 430, 122, '<i class="taiapis-c-k">text</i><span class="taiapis-c-txt">設定 → セキュリティを開き、「パスワードを再設定」を選んでください。30 分間有効なリンクをメールでお送りします。</span>',
        { w: 350, cls: 'taiapis-c-row taiapis-c-col green hidden' }) +
      I('taiapis-c-cc-stop', 430, 206, '<span class="taiapis-c-kv"><i>stop_reason</i><b>"end"</b></span>', { w: 350, cls: 'taiapis-c-row green hidden' }) +
      I('taiapis-c-cc-in', 430, 246, '<span class="taiapis-c-kv"><i>usage.input_tokens</i><b id="taiapis-c-cc-inv">42</b></span>', { w: 350, cls: 'taiapis-c-row blue hidden' }) +
      I('taiapis-c-cc-out', 430, 286, '<span class="taiapis-c-kv"><i>usage.output_tokens</i><b>' + CC_OUT1 + '</b></span>', { w: 350, cls: 'taiapis-c-row purple hidden' }) +
      noteBox('taiapis-c-cc-n', 430, 330, 350) +
      moral('taiapis-c-cc-moral', '入力はシステムプロンプト＋全メッセージ、出力はテキスト・停止理由・使用量'),
    steps: [
      { line: cc('generic stand-in'), say: 'チャット API は Web のエンドポイントです。バックエンドが<b>リクエスト</b>を送り、モデルが<b>レスポンス</b>を返します。ここでの <code>client</code> は、どのプロバイダーにも当てはまる汎用の代役です。', run: function (a) {
        ccState(a, CC_BASE, 1);
      }, wait: 3200 },
      { line: [cc('SYSTEM = ('), cc('3 sentences')], say: '<b>システムプロンプト</b>はチャット全体のルールを決めます。アシスタントの役割、口調、制限です。エンドユーザーには見えません。', run: function (a) {
        ccState(a, CC_BASE + ' taiapis-c-cc-rq taiapis-c-cc-sys', 1);
        a.flash('taiapis-c-cc-sys');
      }, wait: 3200 },
      { line: [cc('messages = ['), cc('reset my password'), cc(']')], say: '会話は<b>メッセージのリスト</b>です。各メッセージは<b>ロール</b>（<code>user</code> または <code>assistant</code>）と内容を持ちます。このチャットはユーザーの質問 1 つから始まります。', run: function (a) {
        ccState(a, CC_BASE + ' taiapis-c-cc-rq taiapis-c-cc-sys taiapis-c-cc-m0', 1);
        a.flash('taiapis-c-cc-m0');
      }, wait: 3400 },
      { line: [cc('resp = client.chat('), cc('model="medium"'), cc('system=SYSTEM,'), cc('    messages=messages,'), cc('max_tokens=300,'), cc(')')],
        say: '1 回の呼び出しで、<b>モデル</b>名、システムプロンプト、メッセージのリスト、そして回答が使える最大トークン数 <b>max_tokens</b> を送ります。', run: function (a) {
          ccState(a, CC_REQ, 1);
          a.send('taiapis-c-cc-app', 'taiapis-c-cc-api', 'リクエスト');
        }, wait: 3200 },
      { line: cc('print(resp.text)'), say: 'レスポンスには回答の<b>テキスト</b>が入っています。モデルがシステムプロンプトのルールに従って書いたものです。', run: function (a) {
        ccState(a, CC_REQ + ' taiapis-c-cc-rs taiapis-c-cc-txt', 1);
        a.send('taiapis-c-cc-api', 'taiapis-c-cc-app', 'レスポンス', 'ok');
      }, wait: 3000 },
      { line: [cc('stop_reason'), cc('input_tokens)  # 42'), cc('output_tokens')], say: 'さらに<b>止まった理由</b>（<code>"end"</code>：回答が完了）と<b>使用量</b>（入力 42 トークン、出力 38 トークン）も返します。料金はこの使用量で決まります。', run: function (a) {
        ccState(a, CC_RESP, 1);
        a.flash('taiapis-c-cc-stop taiapis-c-cc-in taiapis-c-cc-out');
      }, wait: 3400 },
      { line: [cc('no memory'), cc('"assistant"'), cc('And on mobile')], say: 'API は呼び出しの間で<b>何も覚えていません</b>。会話を続けるには、アシスタントの返答と次のユーザー発言を<b>自分のリスト</b>に追加します。', run: function (a) {
        ccState(a, CC_RESP + ' taiapis-c-cc-m1 taiapis-c-cc-m2 taiapis-c-cc-n', 1);
        note(a, 'taiapis-c-cc-n', 'amber', '履歴を持つのはあなたのコードです。モデルが見るのは、この呼び出しで送った内容だけです。');
      }, wait: 3400 },
      { line: [cc('resp2 = '), cc('messages=messages, max_tokens'), cc('92 = ')], say: '2 回目の呼び出しでは<b>リスト全体をもう一度</b>送ります。入力 92 トークン = 42 + 38 + 新しい質問の 12 です。ターンが増えるほど次の呼び出しは大きくなります。', run: function (a) {
        ccState(a, CC_RESP + ' taiapis-c-cc-m1 taiapis-c-cc-m2 taiapis-c-cc-n', 2);
        a.add('taiapis-c-cc-in', 'glow');
        note(a, 'taiapis-c-cc-n', 'blue', '呼び出し 2 の入力：<b>42 + 38 + 12 = 92</b> トークン。履歴の分は毎回あらためて課金されます。');
        a.send('taiapis-c-cc-app', 'taiapis-c-cc-api', 'メッセージ 3 件');
      }, wait: 3600 },
      { line: [cc('cost = '), cc('6.96')], say: 'medium の例示価格（100 万トークンあたり入力 $3、出力 $15）では、呼び出し 1 は約 $0.0007 なので、<b>10,000 回で $6.96</b> です。', run: function (a) {
        ccState(a, CC_RESP + ' taiapis-c-cc-m1 taiapis-c-cc-m2 taiapis-c-cc-n taiapis-c-cc-moral', 1);
        note(a, 'taiapis-c-cc-n', 'green', '(42 × $3 + 38 × $15) ÷ 1M ≈ 1 回 <b>$0.0007</b> → 10,000 回で <b>$6.96</b>。');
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
    level: 'core', id: 'tokens-context', title: 'トークンとコンテキストウィンドウ', pillar: 'トークン', file: 'context.py',
    tag: 'モデルは単語ではなく<b>トークン</b>で読み、課金します。プロンプト・履歴・回答はすべて<b>コンテキストウィンドウ</b>に収まる必要があり、回答の長さは <b>max_tokens</b> で上限が決まります。',
    code: TK_CODE.join('\n'),
    html: svg() +
      I('taiapis-c-tk-sent', 40, 18, '<span class="taiapis-c-mono">“Reset your password in Settings”</span> <small class="taiapis-c-subi">5 単語</small>', { w: 720, cls: 'hidden' }) +
      I('taiapis-c-tk-chips', 40, 50, TK_PIECES.map(function (p, i) {
        return '<b class="taiapis-c-tok ' + TK_TONE[i] + ' hidden" id="taiapis-c-tk-p' + i + '">' + p.replace(/ /g, '␣') + '</b>';
      }).join('') + '<small class="taiapis-c-subi">= 6 トークン</small>', { w: 720, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tk-rule', 40, 96, '<span id="taiapis-c-tk-rulet">–</span>', { w: 720, cls: 'taiapis-c-note blue hidden' }) +
      I('taiapis-c-tk-wl', 40, 170, 'コンテキストウィンドウ · <b>8,000 トークン</b>（説明用のサイズ）', { cls: 'label hidden' }) +
      TK_SEGS.map(function (s, i) {
        var w = s[1] * TK_K;
        return I(tkSegIds[i], TK_X, 200, w >= 50 ? '<small>' + comma(s[1]) + '</small>' : '', { w: w, h: 34, cls: 'taiapis-c-seg ' + s[2] + ' hidden' });
      }).join('') +
      I('taiapis-c-tk-lim', TK_X + TK_WIN * TK_K - 1, 188, '<small>8,000</small>', { w: 3, h: 58, cls: 'taiapis-c-lim green hidden' }) +
      I('taiapis-c-tk-leg', 40, 248, '<span class="taiapis-c-kv amber"><i>システム</i><b>300</b></span><span class="taiapis-c-kv blue"><i>履歴</i><b id="taiapis-c-tk-legh">6,400</b></span>' +
        '<span class="taiapis-c-kv green"><i>質問</i><b>200</b></span><span class="taiapis-c-kv purple"><i>最大出力</i><b id="taiapis-c-tk-legm">–</b></span>', { w: 560, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tk-tot', 620, 246, '<span class="taiapis-c-kv"><i>合計</i><b id="taiapis-c-tk-totv">–</b></span>', { w: 140, cls: 'taiapis-c-row green hidden' }) +
      I('taiapis-c-tk-cap', 40, 292, '<div class="taiapis-c-capl">回答に必要 <b>180</b> · <code>max_tokens=120</code></div>' +
        '<div class="taiapis-c-capbar" style="width:' + TK_NEED * 1.5 + 'px"><i class="taiapis-c-capok" style="width:' + TK_CAP * 1.5 + 'px"></i>' +
        '<i class="taiapis-c-capcut" style="width:' + (TK_NEED - TK_CAP) * 1.5 + 'px"></i></div>' +
        '<div class="taiapis-c-capl"><code>stop_reason = "max_tokens"</code></div>', { w: 300, cls: 'hidden' }) +
      noteBox('taiapis-c-tk-n', 370, 292, 390) +
      moral('taiapis-c-tk-moral', 'トークンを予算化：プロンプト＋履歴＋回答をウィンドウに収める'),
    steps: [
      { line: [tk('def rough_tokens'), tk('print(rough_tokens')], say: 'モデルは文字や単語を読むのではなく、<b>トークン</b>を読みます。決まった語彙にある、よく使われる単語の断片です。サポート用の文を 1 つ見てみましょう。', run: function (a) {
        tkState(a, 'taiapis-c-tk-sent', 0, false, false);
      }, wait: 3000 },
      { line: tk('print(rough_tokens'), say: 'トークンに分けると、5 単語が <b>6 トークン</b>になります。“password” のような長い単語は 2 つに分かれることがあり、スペースはふつう次の単語にくっつきます。', run: function (a) {
        tkState(a, 'taiapis-c-tk-sent taiapis-c-tk-chips', TK_PIECES.length, false, false);
        if (!a.instant) tkChips.forEach(function (id, i) { a.hide(id); a.later(150 * i, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: [tk('rough rule'), tk('def rough_tokens'), tk('return max(1')], say: '見積もりには、英語なら<b>1 トークンあたり約 4 文字</b>という目安が使えます。ここでは 7 と推定し、実際の 6 に近い値です。', run: function (a) {
        tkState(a, TK_TOP, TK_PIECES.length, false, false);
        a.text('taiapis-c-tk-rulet', '31 文字 ÷ 4 ≈ <b>7 トークン</b>（実際は 6）。計画には十分です。正確な数はプロバイダーのカウンターで測ります。');
      }, wait: 3200 },
      { line: [tk('Japanese often'), tk('token counter')], say: '言語によって違います。<b>日本語は同じ意味でもトークンが多くなりがち</b>なので、日本語のサポートボットは高くつくことがあります。推測せず、測りましょう。', run: function (a) {
        tkState(a, TK_TOP, TK_PIECES.length, false, false);
        a.text('taiapis-c-tk-rulet', '日本語の文では 4 文字ルールは当てはまりません。価格を決める前に、自社のサンプル文で<b>実際のトークン数を数えましょう</b>。');
        a.flash('taiapis-c-tk-rule');
      }, wait: 3400 },
      { line: [tk('WINDOW = '), tk('SYSTEM, NEW_Q'), tk('history = [')], say: '<b>コンテキストウィンドウ</b>は、1 回の呼び出しに入るトークンの上限です。そこにシステムプロンプト、<b>履歴全体</b>、新しい質問が入ります。', run: function (a) {
        tkState(a, TK_WINS, TK_PIECES.length, false, false);
      }, wait: 3200 },
      { line: [tk('def total'), tk('return SYSTEM'), tk('8400 > 8000')], say: '回答も収まる必要があるので、<b>max_tokens</b> の分を確保します。300 + 6,400 + 200 + 1,500 = <b>8,400</b> で、8,000 のウィンドウを超えます。', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-n', TK_PIECES.length, false, true);
        note(a, 'taiapis-c-tk-n', 'red', '大きすぎます。プロバイダーが呼び出しを拒否するか、回答の余地がなくなります。');
        a.flash('taiapis-c-tk-tot', 'shake');
      }, wait: 3400 },
      { line: [tk('while total()'), tk('history.pop(0)'), tk('7600: fits')], say: '簡単な対策は、収まるまで<b>古いターンから削る</b>ことです。800 トークンのターンを 1 つ消すと <b>7,600</b> になります。実際のアプリでは古いターンを要約することもあります。', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-n', TK_PIECES.length, true, true);
        note(a, 'taiapis-c-tk-n', 'green', '最も古いターンを削除：8,400 − 800 = <b>7,600</b> ≤ 8,000。システムプロンプトと最新のターンは残します。');
      }, wait: 3400 },
      { line: [tk('max_tokens=120'), tk('stop_reason == "max_tokens"'), tk('cut off')], say: '<b>max_tokens</b> は絶対的な上限です。回答に 180 トークン必要でも上限が 120 なら<b>途中で切れ</b>、<code>stop_reason</code> は <code>"max_tokens"</code> になります。', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-cap taiapis-c-tk-n', TK_PIECES.length, true, true);
        note(a, 'taiapis-c-tk-n', 'amber', '<code>stop_reason</code> は必ず確認しましょう。切れた回答もユーザーには完全に見えることがあり、切れた JSON はパースできません。');
      }, wait: 3600 },
      { line: [tk('total()'), tk('stop_reason')], say: 'トークンを数え、合計をウィンドウ内に収め、すべての回答がなぜ止まったかを確認しましょう。', run: function (a) {
        tkState(a, TK_WINS + ' taiapis-c-tk-cap taiapis-c-tk-n taiapis-c-tk-moral', TK_PIECES.length, true, true);
        note(a, 'taiapis-c-tk-n', 'green', 'ウィンドウ = 入力 + 出力。履歴は削るか要約し、<b>max_tokens</b> は良い回答の最長に合わせます。');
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
      a.text('taiapis-c-tp-tv', '生の点数');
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
    level: 'core', id: 'temperature', title: '温度とサンプリング', pillar: 'サンプリング', file: 'temperature.py',
    tag: 'モデルは次に来うるすべてのトークンに点数をつけ、1 つを<b>サンプリング</b>します。<b>温度（temperature）</b>はその確率を尖らせたり平らにしたりします。正確さが必要なら低く、アイデア出しなら高めにします。',
    code: TP_CODE.join('\n'),
    html: svg() +
      I('taiapis-c-tp-pr', 40, 16, 'プロンプト：<b>“Suggest a name for our help bot:”</b> → 次に来るトークンは？', { w: 720, cls: 'label hidden' }) +
      I('taiapis-c-tp-t', 40, 50, '<span id="taiapis-c-tp-tv">raw scores</span>', { cls: 'chip gray hidden' }) +
      TP_W.map(function (w, i) {
        return I(tpBarIds[i], 40, 96 + i * 40, '<b class="taiapis-c-w">' + w + '</b><span class="taiapis-c-track"><i id="taiapis-c-tp-b' + i + 'f"></i></span>' +
          '<b class="taiapis-c-pv" id="taiapis-c-tp-b' + i + 'v">–</b>', { w: 390, h: 32, cls: 'taiapis-c-brow ' + TP_TONE[i] + ' hidden' });
      }).join('') +
      I('taiapis-c-tp-l0', 460, 92, '10 回実行 · <b>temperature 1.0</b>', { cls: 'label hidden' }) +
      I('taiapis-c-tp-r0', 460, 116, dots(0), { w: 320, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tp-s0', 460, 152, '<small class="taiapis-c-sub">名前は 4 種類：Kite ×4、Helper ×3、Sora ×2、Nimbus ×1</small>', { w: 320, cls: 'hidden' }) +
      I('taiapis-c-tp-l1', 460, 186, '10 回実行 · <b>temperature 0.2</b>', { cls: 'label hidden' }) +
      I('taiapis-c-tp-r1', 460, 210, dots(1), { w: 320, cls: 'taiapis-c-flow hidden' }) +
      I('taiapis-c-tp-s1', 460, 246, '<small class="taiapis-c-sub">Kite ×9、Helper ×1：ほぼ毎回同じ</small>', { w: 320, cls: 'hidden' }) +
      I('taiapis-c-tp-lo', 460, 284, '<div class="hd">低 (0–0.3)</div>項目抽出、チケット分類、コード生成', { w: 155, cls: 'card blue taiapis-c-small hidden' }) +
      I('taiapis-c-tp-hi', 625, 284, '<div class="hd">高め (0.7–1)</div>名前、アイデア、下書き', { w: 155, cls: 'card amber taiapis-c-small hidden' }) +
      noteBox('taiapis-c-tp-n', 40, 304, 390) +
      moral('taiapis-c-tp-moral', '正確な答えには低い温度、多様さには高めの温度'),
    steps: [
      { line: [tp('WORDS'), tp('SCORES')], say: 'モデルは各ステップで、次に来うるすべてのトークンに<b>点数</b>をつけます。ボット名の上位 5 候補を見てみましょう。', run: function (a) {
        tpState(a, TP_BASE, 'raw');
      }, wait: 3000 },
      { line: [tp('def probs'), tp('math.exp'), tp('return [x / sum'), tp('probs(1.0)')], say: '<b>ソフトマックス</b>は点数を合計 100% の確率に変えます。温度 1.0 では “Kite” が 43%、“Helper” が 26%、最下位は 6% です。', run: function (a) {
        tpState(a, TP_BASE, 1.0);
      }, wait: 3400 },
      { line: tp('probs(1.0)'), say: '次にモデルは<b>サンプリング</b>します。重み付きのサイコロを振るイメージです。同じプロンプトを 10 回実行すると、<b>4 種類の名前</b>が出ました。', run: function (a) {
        tpState(a, TP_BASE + TP_R1, 1.0);
        if (!a.instant) TP_R.forEach(function (r, j) { var id = 'taiapis-c-tp-r0-' + j; a.hide(id); a.later(120 * j, function () { a.show(id); }); });
      }, wait: 3400 },
      { line: tp('probs(0.2)'), say: '温度はソフトマックスの前に点数を割ります。<b>低い温度 (0.2)</b> では差が広がり、“Kite” は 92% に跳ね上がります。', run: function (a) {
        tpState(a, TP_BASE + TP_R1, 0.2);
      }, wait: 3200 },
      { line: tp('probs(0.2)'), say: '今度は 10 回中 9 回が “Kite” です。低い温度は<b>予測しやすい</b>出力を生みます。正解が 1 つのときに向いています。', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2, 0.2);
        if (!a.instant) TP_R.forEach(function (r, j) { var id = 'taiapis-c-tp-r1-' + j; a.hide(id); a.later(120 * j, function () { a.show(id); }); });
      }, wait: 3400 },
      { line: tp('probs(1.5)'), say: '<b>高い温度 (1.5)</b> は確率を平らにします。“Nimbus” は 6% から 9% に上がります。意外性は増えますが、変な選択や誤りも増えます。', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2, 1.5);
      }, wait: 3400 },
      { line: tp('temperature 0: always'), say: '<b>温度 0</b> では毎回いちばん上のトークンを選びます（貪欲法）。出力はほぼ再現できますが、まったく同じ文になるとはプロバイダーも保証していません。', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-n', 0);
        note(a, 'taiapis-c-tp-n', 'blue', '温度 0 → “Kite” 100%。同じ入力から（ほぼ）同じ出力。テストしやすくなります。');
      }, wait: 3400 },
      { line: [tp('extraction, classification'), tp('temperature=0,'), tp('EXTRACT')], say: '正解があるときは<b>低い温度</b>を使います。メールから注文番号を抜き出す、チケットにタグを付ける、コードを書く、などです。', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-lo taiapis-c-tp-n', 0);
        note(a, 'taiapis-c-tp-n', 'blue', '正確さが必要なタスク：温度 0–0.3。ここでの多様さはバグの元でしかありません。');
        a.flash('taiapis-c-tp-lo');
      }, wait: 3400 },
      { line: [tp('names, ideas'), tp('temperature=1.0,'), tp('IDEAS')], say: '選択肢がほしいときは<b>高めの温度</b>を使います。名前、アイデア、下書きなどです。何回か実行して、人が選びます。', run: function (a) {
        tpState(a, TP_BASE + TP_R1 + TP_R2 + ' taiapis-c-tp-lo taiapis-c-tp-hi taiapis-c-tp-n', 1.0);
        note(a, 'taiapis-c-tp-n', 'amber', '創造的なタスク：温度 0.7–1 程度。既定値と範囲はプロバイダーのドキュメントで確認しましょう。');
        a.flash('taiapis-c-tp-hi');
      }, wait: 3400 },
      { line: [tp('temperature=0,'), tp('temperature=1.0,')], say: '温度を変えてもモデルが賢くなったり、正確になったりはしません。決めるのは<b>サンプリングがどれだけ冒険的か</b>だけです。', run: function (a) {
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
    a.text('taiapis-c-ky-brk', safe ? 'キーなし ✓' : 'JS にキー ✗');
    tone(a, 'taiapis-c-ky-brk', safe ? 'green' : 'red');
    tone(a, 'taiapis-c-ky-br', safe ? 'blue' : 'red');
    a.text('taiapis-c-ky-gitt', safe ? 'コードにキーなし · <code>.env</code> は git 管理外' : 'コミット <code>a41f9c</code> にキー · 履歴に残る');
    tone(a, 'taiapis-c-ky-git', safe ? 'green' : 'red');
    a.text('taiapis-c-ky-billv', '$' + spend);
    a.css('taiapis-c-ky-billf', 'width', (100 * spend / KY_BILL) + '%');
    tone(a, 'taiapis-c-ky-bill', spend > KY_CAP ? 'red' : 'amber');
    a.text('taiapis-c-ky-billc', spend > KY_CAP ? '40,000 回 × $0.02' : '上限 $50 到達 → 停止');
    a.text('taiapis-c-ky-k2', keys === 2 ? 'prod v1 無効化' : 'prod');
    tone(a, 'taiapis-c-ky-k2', keys === 2 ? 'red' : 'purple');
    if (keys === 2) a.show('taiapis-c-ky-k3'); else a.hide('taiapis-c-ky-k3');
  };
  var KY_LEAK = 'taiapis-c-ky-br taiapis-c-ky-api taiapis-c-ky-wd';
  var KY_SAFE = 'taiapis-c-ky-br taiapis-c-ky-be taiapis-c-ky-api taiapis-c-ky-w1 taiapis-c-ky-w2 taiapis-c-ky-git';

  S.push({
    level: 'core', id: 'api-keys', title: 'API キーを安全に保つ', pillar: 'セキュリティ', file: 'keys.py',
    tag: 'API キーは、あなたのお金を使えるパスワードです。<b>サーバー側</b>に置き、コードや git には入れず、<b>環境ごとに 1 つ</b>用意し、ローテーションし、<b>利用上限</b>で守りましょう。',
    code: KY_CODE.join('\n'),
    html: svg(
      wire('taiapis-c-ky-wd', 'M 200 56 L 600 56', { cls: 'taiapis-c-bad' }) +
      wire('taiapis-c-ky-wl', 'M 110 104 L 110 226', { cls: 'taiapis-c-bad' }) +
      wire('taiapis-c-ky-wa', 'M 200 250 L 600 130', { cls: 'taiapis-c-bad' }) +
      wire('taiapis-c-ky-w1', 'M 200 56 L 306 56', { cls: 'taiapis-c-good' }) +
      wire('taiapis-c-ky-w2', 'M 494 56 L 600 56', { cls: 'taiapis-c-good' })) +
      I('taiapis-c-ky-br', 20, 20, '<div class="hd">ブラウザアプリ</div><b class="taiapis-c-tag red" id="taiapis-c-ky-brk">JS にキー ✗</b>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-be', 310, 20, '<div class="hd">バックエンド</div><div class="field"><i>キー</i><b>環境変数</b></div>' +
        '<div id="taiapis-c-ky-ctl" class="hidden"><div class="field"><i>ログイン</i><b>必須</b></div><div class="field"><i>1 人</i><b>10 回/分</b></div>' +
        '<div class="field"><i>max_tokens</i><b>≤ 400</b></div></div>', { w: 180, cls: 'card green hidden' }) +
      I('taiapis-c-ky-api', 600, 20, '<div class="hd">モデル API</div><small class="taiapis-c-sub">キーの持ち主に請求</small>', { w: 180, cls: 'card purple hidden' }) +
      I('taiapis-c-ky-x', 20, 226, '<div class="hd">第三者</div><small class="taiapis-c-sub">開発者ツールからキーをコピー</small>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-git', 310, 226, '<div class="hd">Git リポジトリ</div><small class="taiapis-c-sub" id="taiapis-c-ky-gitt">–</small>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-bill', 600, 226, '<div class="hd">今夜の支出</div><b class="taiapis-c-big" id="taiapis-c-ky-billv">$800</b>' +
        '<span class="taiapis-c-track"><i id="taiapis-c-ky-billf"></i></span><small class="taiapis-c-sub" id="taiapis-c-ky-billc">–</small>', { w: 180, cls: 'card red hidden' }) +
      I('taiapis-c-ky-keys', 520, 356, '<b class="taiapis-c-tag blue">dev</b><b class="taiapis-c-tag amber">stg</b><b class="taiapis-c-tag purple" id="taiapis-c-ky-k2">prod</b>' +
        '<b class="taiapis-c-tag green hidden" id="taiapis-c-ky-k3">prod v2</b>', { w: 260, cls: 'taiapis-c-flow hidden' }) +
      noteBox('taiapis-c-ky-n', 20, 326, 480) +
      moral('taiapis-c-ky-moral', 'キーはサーバーに。環境ごとに分け、ローテーションし、利用上限で守る'),
    steps: [
      { line: ky('never: KEY'), say: 'つい選びたくなる近道：キーを JavaScript に貼り付けて、<b>ブラウザから直接</b>モデル API を呼ぶ方法です。初日からちゃんと動きます。', run: function (a) {
        kyState(a, KY_LEAK, false, KY_BILL, 0);
        a.send('taiapis-c-ky-br', 'taiapis-c-ky-api', 'pk-live-7f3a…', 'bad');
      }, wait: 3200 },
      { line: ky('never: KEY'), say: 'しかし、ブラウザに送ったものはすべて<b>公開</b>されているのと同じです。誰でも開発者ツールを開いてキーを読み、コピーできます。', run: function (a) {
        kyState(a, KY_LEAK + ' taiapis-c-ky-x taiapis-c-ky-wl', false, KY_BILL, 0);
        a.send('taiapis-c-ky-br', 'taiapis-c-ky-x', 'pk-live-7f3a…', 'bad');
      }, wait: 3200 },
      { line: ky('never: KEY'), say: 'そのキーで、相手は<b>あなたとして</b> API を呼べます。40,000 回 × $0.02 = <b>一晩で $800</b>、請求先はあなたです。', run: function (a) {
        kyState(a, KY_LEAK + ' taiapis-c-ky-x taiapis-c-ky-wl taiapis-c-ky-wa taiapis-c-ky-bill', false, KY_BILL, 0);
        a.send('taiapis-c-ky-x', 'taiapis-c-ky-api', '40,000 回の呼び出し', 'bad');
      }, wait: 3400 },
      { line: ky('never: KEY'), say: 'git からも漏れます。コミットに入ったキーは、その行を消しても<b>履歴に残り</b>、ボットは公開リポジトリのキーを常に探しています。', run: function (a) {
        kyState(a, KY_LEAK + ' taiapis-c-ky-x taiapis-c-ky-wl taiapis-c-ky-wa taiapis-c-ky-bill taiapis-c-ky-git', false, KY_BILL, 0);
        a.flash('taiapis-c-ky-git', 'shake');
      }, wait: 3400 },
      { line: [ky('os.environ'), ky('if not KEY'), ky('raise SystemExit'), ky('Client(api_key')], say: 'キーは<b>バックエンド</b>に移します。環境変数やシークレットマネージャーに置き、起動時に読み込みます。コードには決して書きません。', run: function (a) {
        kyState(a, KY_SAFE, true, KY_BILL, 0);
        a.send('taiapis-c-ky-br', 'taiapis-c-ky-be', '質問', 'ok');
      }, wait: 3400 },
      { line: [ky('LIMITS = '), ky('def handle'), ky('logged_in'), ky('too_many'), ky('max_tokens=LIMITS')], say: 'これでバックエンドはルール付きの<b>プロキシ</b>になります。ログイン済みユーザーのみ、1 人あたり毎分 10 回まで、max_tokens は 400 が上限です。', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl', true, KY_BILL, 0);
        a.send('taiapis-c-ky-be', 'taiapis-c-ky-api', 'リクエスト', 'ok');
      }, wait: 3400 },
      { line: ky('one key per environment'), say: '<b>環境ごとに 1 つのキー</b>（開発・ステージング・本番）を使い、それぞれ必要な権限だけを与えます。開発用キーが漏れても本番には触れません。', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-n', true, KY_BILL, 1);
        note(a, 'taiapis-c-ky-n', 'blue', 'キーを分けると使用量も分かれるので、どの環境がいくら使っているかが見えます。');
      }, wait: 3400 },
      { line: ky('rotate:'), say: 'キーが漏れたかもしれないときは<b>ローテーション</b>します。新しいキーを作ってデプロイし、古いキーを無効にします。古いキーでの呼び出しは拒否されます。', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-n', true, KY_BILL, 2);
        note(a, 'taiapis-c-ky-n', 'amber', '先に新しいキー、その後に無効化すれば停止時間はありません。漏えい時だけでなく、定期的にもローテーションしましょう。');
      }, wait: 3400 },
      { line: ky('spend limit'), say: '最後の防衛線は、プロバイダーのコンソールの<b>利用上限とアラート</b>です（用意されている場合）。1 日 $50 の上限なら、$800 になるはずの夜も <b>$50</b> で止まります。', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-bill taiapis-c-ky-n', true, KY_CAP, 2);
        note(a, 'taiapis-c-ky-n', 'green', '予算の 80% でアラート、100% で停止。漏えいは大惨事ではなく、少額の請求と警告で済みます。');
      }, wait: 3600 },
      { line: [ky('os.environ'), ky('one key per'), ky('rotate:'), ky('spend limit')], say: 'サーバー側のキー、環境ごとのキー、定期ローテーション、利用上限。この 4 つの習慣で、漏えいを大ごとにしません。', run: function (a) {
        kyState(a, KY_SAFE + ' taiapis-c-ky-ctl taiapis-c-ky-keys taiapis-c-ky-bill taiapis-c-ky-moral', true, KY_CAP, 2);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chat-call': {
      facts: [
        ['システムプロンプト', 'チャット全体への指示（役割・口調・ルール・形式）。毎回の呼び出しで送る'],
        ['メッセージ', 'ターンを順に並べたリスト。各ターンはロール（user / assistant）と内容を持つ'],
        ['ステートレス', 'API は呼び出し間で何も覚えない。履歴はコードが保存して毎回送り直す'],
        ['停止理由', '回答が終わった理由：完了、max_tokens に到達、ツールを呼びたい'],
        ['使用量', 'その呼び出しの入力・出力トークン数。請求の基準']
      ],
      pitfalls: [
        'ユーザーの文をシステムプロンプトに入れること。ユーザーがルールを書き換えられてしまいます。ユーザー入力は user メッセージに入れましょう。',
        '停止理由を無視して、途中で切れた回答を完全なものとして表示すること。',
        '毎回履歴を送り直していることを忘れ、長いチャットほど 1 ターンあたりの費用が静かに増えること。',
        '会話中の個人データを含むリクエスト全体を、平文でログに残すこと。'
      ],
      uses: [
        '固定のシステムプロンプトのもとで製品の質問に答えるサポートアシスタント。',
        '1 回の呼び出しでチケットやメールを要約する社内ツール。',
        '呼び出しごとの使用量を記録し、機能別コストのダッシュボードを作る。'
      ],
      interview: [
        { q: 'チャットの 2 ターン目が 1 ターン目より高くなるのはなぜですか？', a: 'API はステートレスなので、2 回目の呼び出しではシステムプロンプト、最初の質問と回答を入力トークンとして送り直し、そこに新しい質問が加わるからです。' },
        { q: '「3 文で答える」のようなルールはどこに書くべきで、それはなぜですか？', a: 'システムプロンプトです。会話全体に適用され、毎回の呼び出しで送られ、ユーザーの文とは分けて管理できるからです。' }
      ]
    },
    'tokens-context': {
      facts: [
        ['トークン', 'モデルの語彙にあるテキストの断片。単語、単語の一部、句読点など'],
        ['目安', '英語は 1 トークン約 4 文字。他の言語は異なるので、確実にするには数える'],
        ['コンテキストウィンドウ', '1 回の呼び出しに入るトークンの上限：システム＋履歴＋入力＋回答'],
        ['max_tokens', '回答の長さの絶対的な上限。達すると停止理由は "max_tokens"'],
        ['トークンカウンター', 'プロバイダーはトークナイザーやカウント用エンドポイントを提供している。実数はそれで測る']
      ],
      pitfalls: [
        '日本語の製品を英語のトークン比率で見積もり、実際の請求が高くなること。',
        'max_tokens を低くしすぎて、回答や JSON が途中で切れること。',
        '履歴を削るときにシステムプロンプトまで消し、ボットがルールを忘れること。',
        'ウィンドウが大きいからといって詰め込むこと。入力が増えるほど費用は上がり、回答も遅くなります。'
      ],
      uses: [
        '履歴が伸びたら古いターンを削るか要約するチャットアプリ。',
        '実際のサンプル文でトークンを数えて作る、リリース前のコスト見積もり。',
        '停止理由 "max_tokens" で終わる回答が増えたときのアラート。'
      ],
      interview: [
        { q: 'ボットの回答がときどき文の途中で終わります。まず何を確認しますか？', a: '停止理由です。"max_tokens" なら、その回答には上限が低すぎます。上限を上げるか、モデルに短く答えるよう頼みます。' },
        { q: '履歴がウィンドウに収まらなくなりました。対策を 2 つ挙げてください。', a: '古いターンから削る（システムプロンプトと最近のターンは残す）か、古いターンを短い要約に置き換えます。関連する過去のターンだけを検索して入れるのが 3 つ目の方法です。' }
      ]
    },
    'temperature': {
      facts: [
        ['ロジット / 点数', '次に来うる各トークンにモデルがつける生の点数'],
        ['ソフトマックス', '点数を合計 1 の確率に変える'],
        ['温度（temperature）', 'ソフトマックスの前に点数を割る。低い＝尖る、高い＝平ら'],
        ['貪欲法', '温度 0：常にいちばん上のトークンを選ぶ。出力はほぼ再現可能'],
        ['Top-p', 'もう 1 つのサンプリング設定。確率の合計が p に達する最小のトークン集合からだけ選ぶ']
      ],
      pitfalls: [
        '「モデルを賢くするため」に温度を上げること。増えるのは多様さだけで、誤りも増えがちです。',
        '抽出や分類に高い温度を使い、ランダムな誤ラベルに悩まされること。',
        '温度 0 なら毎回完全に同じ出力になると期待すること。プロバイダーはそれを保証していません。',
        '温度と top-p を同時に変え、どちらが効いたのか分からなくなること。'
      ],
      uses: [
        'サポートメールから注文番号や日付を抜き出すときは温度 0。',
        '温度 0.8 前後で件名の候補をいくつか出し、人が 1 つ選ぶ。',
        '自動テストでは低い温度にして、実行ごとの結果を安定させる。'
      ],
      interview: [
        { q: '温度は実際に何を変えるのですか？', a: 'モデルの確率分布から次のトークンをどうサンプリングするかです。低いと上位のトークンが支配的になり、高いと下位のトークンにもチャンスが増えます。' },
        { q: 'チケット分類器にはどの温度を使いますか？その理由は？', a: '0 前後の低い値です。正しいラベルは 1 つで、多様さはテストしにくいばらつきを増やすだけだからです。' }
      ]
    },
    'api-keys': {
      facts: [
        ['API キー', '呼び出しを認証し、費用をあなたのアカウントに請求させる秘密情報'],
        ['環境変数 / シークレットマネージャー', '実行時にキーを置く場所。ソースコードやフロントエンドには置かない'],
        ['バックエンドプロキシ', 'サーバーがユーザーの代わりに API を呼び、認証・レート制限・上限を加える'],
        ['ローテーション', '新しいキーを作ってデプロイし、古いキーを無効化。定期的に、そして漏えいのたびに'],
        ['利用上限', 'プロバイダーのコンソールで設定する、アラートや強制停止つきの予算（用意されている場合）']
      ],
      pitfalls: [
        'モバイルアプリや Web バンドルにキーを含めて配布すること。抜き取られる可能性があります。',
        '漏れたキーをコードから消すだけで無効化しないこと。git の履歴にはまだ残っています。',
        'すべての環境とチームで 1 つのキーを共有し、漏えいやバグがすべてに影響すること。',
        'ユーザーごとのレート制限がなく、バグのあるクライアントや悪用者 1 人で月の予算を使い切られること。'
      ],
      uses: [
        'モデルを呼ぶ前にユーザーのセッションを確認するバックエンドのルート。',
        'CI でシークレットスキャンを行い、キーのパターンを含むコミットを止める。',
        '開発・ステージング・本番でキーを分け、それぞれに予算とアラートを設定する。'
      ],
      interview: [
        { q: '開発者が公開リポジトリにキーをプッシュし、その後削除しました。もう安全ですか？', a: 'いいえ。キーは履歴に残っており、すでにコピーされているかもしれません。すぐにローテーションします。新しいキー、デプロイ、古いキーの無効化、そして使用量に悪用がないか確認します。' },
        { q: 'なぜブラウザから直接モデル API を呼んではいけないのですか？', a: 'キーが公開されてしまうからです。バックエンドプロキシならキーを秘密に保ち、ログイン確認、レート制限、コストの上限も加えられます。' }
      ]
    }
  });
})();
