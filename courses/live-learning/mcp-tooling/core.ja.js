/* MCP & Agent Tooling track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (K.paint shows exactly the listed items and draws exactly the listed
 * wires), so jumping lands on the same picture as playback. Every class and id starts with tmcptooling-
 * (CSS: core.css holds the shared pieces used by all four levels).
 * People, companies and figures are fictional examples. Code runs with the Python standard library only;
 * real MCP servers and clients usually use an official MCP SDK, which handles the protocol details. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* a small kit per lesson: every key is prefixed, paint() shows exactly the listed keys */
  var kit = function (pre, keys, wires) {
    var f = function (k) { return (Array.isArray(k) ? k : String(k).split(' ')).filter(Boolean).map(function (x) { return pre + x; }); };
    var K = {
      id: function (k) { return pre + k; },
      f: f,
      I: function (k, x, y, html, o) { return I(pre + k, x, y, html, o); },
      W: function (k, d, o) { return wire(pre + k, d, o); },
      paint: function (a, shown, drawn) {
        var on = String(shown || '').split(' ').filter(Boolean);
        var off = keys.split(' ').filter(function (k) { return k && on.indexOf(k) < 0; });
        if (off.length) a.hide(f(off));
        if (on.length) a.show(f(on));
        var dw = String(drawn || '').split(' ');
        String(wires || '').split(' ').filter(Boolean).forEach(function (w) {
          if (dw.indexOf(w) < 0) a.rm(pre + w, 'drawn'); else a.add(pre + w, 'drawn');
        });
      },
      tone: function (a, k, t) { a.rm(f(k), TONES); if (t) a.add(f(k), t); },
      glow: function (a, k, on) { if (on) a.add(f(k), 'glow'); else a.rm(f(k), 'glow'); },
      text: function (a, k, html) { a.text(f(k), html); },
      note: function (a, k, t, html) { a.rm(pre + k, TONES); if (t) a.add(pre + k, t); a.text(pre + k + 't', html); },
      send: function (a, from, to, label, cls) { a.send(pre + from, pre + to, label, cls); },
      move: function (a, k, x, y) { a.move(pre + k, x, y); }
    };
    return K;
  };
  var noteHtml = function (K, k, x, y, w) { return K.I(k, x, y, '<span id="' + K.id(k) + 't"></span>', { w: w, cls: 'tmcptooling-note hidden' }); };
  var moralHtml = function (K, text) { return K.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r; };

  var S = [];

  /* ======================= 1. Why agents need tools ======================= */
  var WT_ORDER = 4471, WT_ETA = 2;
  var WT_APPS = ['チャットアシスタント', 'コードエディター', 'CRM ボット', '人事ボット'];
  var WT_SYS = ['注文 DB', 'Wiki', 'チケット', 'カレンダー', 'ファイル共有'];
  var WT_PAIRS = WT_APPS.length * WT_SYS.length, WT_HUB = WT_APPS.length + WT_SYS.length;
  if (WT_PAIRS !== 20 || WT_HUB !== 9) throw new Error('why-tools: data drifted');
  var WA_Y = function (i) { return 40 + i * 70; }, WS_Y = function (j) { return 20 + j * 62; };
  var wtD = [], wtH = [];
  WT_APPS.forEach(function (_, i) { WT_SYS.forEach(function (_, j) { wtD.push([i, j]); }); });
  var WT = kit('tmcptooling-c-wt-',
    'user model app tools db call res ans cnt loop n gl hub moral ' + seq('a', 4).join(' ') + ' ' + seq('s', 5).join(' '),
    seq('d', WT_PAIRS).join(' ') + ' ' + seq('h', WT_HUB).join(' '));
  var wtCnt = function (a, m, t) { WT.text(a, 'cm', String(m)); WT.text(a, 'ct', String(t)); };
  var WT_ALLD = seq('d', WT_PAIRS).join(' '), WT_ALLH = seq('h', WT_HUB).join(' ');
  var WT_LOOP = 'user model app tools db cnt n';

  S.push({
    level: 'core', id: 'why-tools', title: 'エージェントにツールが必要な理由', pillar: '基本', file: 'agent_loop.py',
    tag: 'モデル単体では、学習した内容からしか答えられません。<b>ツール</b>があれば調べたり実行したりでき、共通のプロトコル（<b>MCP</b>）があれば、どのアプリも同じツールを再利用できます。',
    code: [
      '# Sakura Systems support bot · stand-in llm()',
      'ORDERS = {4471: {"status": "shipped",',
      '                 "eta_days": 2}}',
      'def get_order(order_id):',
      '    return ORDERS[order_id]',
      'TOOLS = {"get_order": get_order}',
      'def llm(history):          # stand-in for a model',
      '    if history[-1]["role"] == "user":',
      '        return {"tool": "get_order",',
      '                "args": {"order_id": 4471}}',
      '    return {"text": "Shipped: arrives in 2 days."}',
      'history = [{"role": "user",',
      '            "content": "Where is order 4471?"}]',
      'model_calls = tool_calls = 0',
      'while True:',
      '    out = llm(history); model_calls += 1',
      '    if "text" in out:',
      '        print(out["text"]); break',
      '    result = TOOLS[out["tool"]](**out["args"])',
      '    history.append({"role": "tool", "content": result})',
      '    tool_calls += 1',
      'print(model_calls, tool_calls)   # 2 1',
      'APPS, SYSTEMS = 4, 5',
      'print(APPS * SYSTEMS)   # 20 custom integrations',
      'print(APPS + SYSTEMS)   # 9 with one shared protocol'
    ].join('\n'),
    html: svg(
      wtD.map(function (p, k) { return WT.W('d' + k, 'M 210 ' + (WA_Y(p[0]) + 22) + ' L 590 ' + (WS_Y(p[1]) + 20), { cls: 'tmcptooling-thin', marker: 'none' }); }).join('') +
      WT_APPS.map(function (_, i) { return WT.W('h' + i, 'M 210 ' + (WA_Y(i) + 22) + ' L 330 167', { marker: 'none' }); }).join('') +
      WT_SYS.map(function (_, j) { return WT.W('h' + (WT_APPS.length + j), 'M 470 167 L 590 ' + (WS_Y(j) + 20), { marker: 'none' }); }).join('')) +
      WT.I('user', 20, 16, '<small>Mika · 顧客</small>「注文 ' + WT_ORDER + '?”', { w: 330, cls: 'tmcptooling-bub blue hidden' }) +
      WT.I('cnt', 560, 22, 'モデル呼び出し <b id="' + WT.id('cm') + '">0</b> · ツール呼び出し <b id="' + WT.id('ct') + '">0</b>', { w: 220, cls: 'tmcptooling-cnt purple hidden' }) +
      WT.I('model', 20, 96, '<div class="hd">モデル</div><div class="tmcptooling-sm">物知りですが、知っているのは学習データの時点までです。</div>', { w: 220, h: 104, cls: 'card purple hidden' }) +
      WT.I('app', 290, 96, '<div class="hd">あなたのアプリ</div><div class="tmcptooling-sm">質問とツール一覧をモデルに送り、モデルが求めたツールを実行します。</div>', { w: 220, h: 104, cls: 'card blue hidden' }) +
      WT.I('db', 560, 96, '<div class="hd">注文システム</div><div class="field"><i>注文</i><b>' + WT_ORDER + '</b></div><div class="field"><i>status</i><b>shipped</b></div>', { w: 220, h: 104, cls: 'card green hidden' }) +
      WT.I('tools', 290, 214, '<div class="hd">提供するツール</div><div class="tmcptooling-mono">get_order(order_id)</div><div class="tmcptooling-sm"><i>注文番号で注文を 1 件調べます。</i></div>', { w: 220, cls: 'card gray hidden' }) +
      WT.I('call', 20, 214, '<i>ツール呼び出し</i>\n{"tool": "<b>get_order</b>",\n "args": {"order_id": ' + WT_ORDER + '}}', { w: 240, cls: 'tmcptooling-msg blue hidden' }) +
      WT.I('res', 560, 214, '<i>結果</i>\n{"status": "shipped",\n "eta_days": ' + WT_ETA + '}', { w: 220, cls: 'tmcptooling-msg green hidden' }) +
      WT.I('loop', 20, 214, '<div class="row"><span class="chip">考える</span><span class="chip">→ ツールを呼ぶ</span><span class="chip">→ 結果を読む</span><span class="chip">→ 繰り返す</span></div>', { w: 250, cls: 'hidden' }) +
      WT.I('ans', 20, 300, '<span id="' + WT.id('anst') + '"></span>', { w: 470, cls: 'tmcptooling-bub hidden' }) +
      noteHtml(WT, 'n', 520, 300, 260) +
      WT_APPS.map(function (n, i) { return WT.I('a' + i, 40, WA_Y(i), n, { w: 170, h: 44, cls: 'card blue tmcptooling-c-sys hidden' }); }).join('') +
      WT_SYS.map(function (n, j) { return WT.I('s' + j, 590, WS_Y(j), n, { w: 170, h: 40, cls: 'card green tmcptooling-c-sys hidden' }); }).join('') +
      WT.I('hub', 330, 135, '<div class="hd center">MCP</div><div class="tmcptooling-sm">1 つの共通プロトコル</div>', { w: 140, h: 64, cls: 'card purple tmcptooling-c-hub hidden' }) +
      WT.I('gl', 40, 336, '<span id="' + WT.id('glt') + '"></span>', { w: 720, cls: 'tmcptooling-note hidden' }) +
      moralHtml(WT, 'ツールは推測するモデルを働くモデルに変え、MCP はツールを再利用可能にする'),
    steps: [
      { line: [11, 12], say: 'Mika がサポートボットに注文の状況を尋ねます。ボットの裏の<b>モデル</b>はたくさん読んできましたが、Sakura Systems の注文は一度も見たことがありません。', run: function (a) {
        WT.paint(a, 'user model cnt'); wtCnt(a, 0, 0);
      }, wait: 3200 },
      { line: [6, 10], say: 'ツールがなければ、モデルはそれらしい文章を作ることしかできません。<b>推測</b>するのです。実際の注文について自信満々に推測するのは、答えないより悪いことです。', run: function (a) {
        WT.paint(a, 'user model cnt ans n'); wtCnt(a, 0, 0);
        WT.tone(a, 'ans', 'red'); WT.text(a, 'anst', 'ボット: 「もう届いているはずです。」これは<b>推測</b>で、事実ではありません。');
        WT.note(a, 'n', 'red', 'モデル単体では何も調べられません。空白をそれらしく埋めるだけです。');
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5], say: 'そこでアプリはモデルに<b>ツール</b>を渡します。名前、説明、入力です。その裏のコードはモデルではなくアプリで動きます。', run: function (a) {
        WT.paint(a, WT_LOOP); wtCnt(a, 0, 0);
        WT.note(a, 'n', 'blue', '<b>ツール</b> = 名前 + 説明 + 入力パラメーター + <b>あなたのアプリ</b>が実行するコード。モデル自身が注文システムに触れることはありません。');
      }, wait: 3600 },
      { line: [7, 8, 9, 15], say: '今度はモデルが文章の代わりに<b>ツール呼び出し</b>で答えます。どのツールを、どの引数で使うかです。', run: function (a) {
        WT.paint(a, WT_LOOP + ' call'); wtCnt(a, 1, 0);
        WT.send(a, 'model', 'app', 'get_order');
        WT.note(a, 'n', 'blue', 'モデルは<b>頼む</b>だけです。アプリが実行前に確認できる構造化データを返します。');
      }, wait: 3200 },
      { line: [18], say: 'アプリが実際の注文システムに対して <code>get_order(' + WT_ORDER + ')</code> を実行し、本物のデータを受け取ります。', run: function (a) {
        WT.paint(a, WT_LOOP + ' call res'); wtCnt(a, 1, 1);
        WT.send(a, 'app', 'db', 'order_id ' + WT_ORDER);
        a.later(800, function () { WT.send(a, 'db', 'app', 'shipped', 'ok'); });
        WT.note(a, 'n', 'green', 'ツールは事実を返します: 状態は <b>shipped</b>、到着まで <b>' + WT_ETA + ' 日</b>です。');
      }, wait: 3200 },
      { line: [19, 15, 16, 17, 10], say: '結果は会話に戻され、モデルが<b>もう一度</b>呼ばれます。今度は事実に基づいて答えます。', run: function (a) {
        WT.paint(a, WT_LOOP + ' call res ans'); wtCnt(a, 2, 1);
        WT.send(a, 'app', 'model', 'result', 'ok');
        WT.tone(a, 'ans', 'green'); WT.text(a, 'anst', 'ボット: 「発送済みです。あと ' + WT_ETA + ' 日で届きます。」ツールの結果に基づく答えです。');
        WT.note(a, 'n', 'green', '1 つの質問に、モデル呼び出し <b>2</b> 回とツール呼び出し <b>1</b> 回で答えました。');
      }, wait: 3400 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: 'これが<b>エージェントループ</b>です。考え、ツールを呼び、結果を読み、答えが出るまで繰り返します。各呼び出しを本当に実行するかはアプリが決めます。', run: function (a) {
        WT.paint(a, WT_LOOP + ' loop ans'); wtCnt(a, 2, 1);
        WT.tone(a, 'ans', 'green'); WT.text(a, 'anst', 'ボット: 「発送済みです。あと ' + WT_ETA + ' 日で届きます。」ツールの結果に基づく答えです。');
        WT.note(a, 'n', 'amber', 'すべての呼び出しをアプリが実行するので、チェック、制限、承認の置き場所はアプリです。');
      }, wait: 3600 },
      { line: [22, 23], say: '規模を広げてみます。4 つの AI アプリが、それぞれ社内の 5 つのシステムを使いたい。標準がなければ、組み合わせごとに専用のつなぎコードが要ります。', run: function (a) {
        WT.paint(a, 'gl ' + seq('a', 4).join(' ') + ' ' + seq('s', 5).join(' '), WT_ALLD);
        WT.text(a, 'glt', WT_APPS.length + ' 個のアプリ × ' + WT_SYS.length + ' 個のシステム = <b>' + WT_PAIRS + '</b> 個の個別連携。それぞれ別々に作って直す必要があります。');
      }, wait: 3600 },
      { line: [24], say: '共通のプロトコルがあれば、各アプリは <b>MCP</b> を 1 回実装し、各システムは MCP サーバーを 1 つ持つだけです。これが MCP の解く問題です。', run: function (a) {
        WT.paint(a, 'gl hub moral ' + seq('a', 4).join(' ') + ' ' + seq('s', 5).join(' '), WT_ALLH);
        WT.text(a, 'glt', WT_APPS.length + ' + ' + WT_SYS.length + ' = <b>' + WT_HUB + '</b> 個の部品で、どのアプリも同じプロトコルでどのシステムでも使えます。');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Hosts, clients and servers ======================= */
  var AR_S = [['orders', ['get_order', 'list_returns']], ['wiki', ['search_wiki', 'read_page', 'list_spaces']]];
  var AR_N = AR_S.reduce(function (t, s) { return t + s[1].length; }, 0);
  if (AR_N !== 5 || AR_S[1][1][0] !== 'search_wiki') throw new Error('mcp-architecture: data drifted');
  var AR = kit('tmcptooling-c-ar-', 'host model cat c1 c2 s1 s2 msg n moral', 'w1 w2');
  var AR_BASE = 'host model cat s1 s2 c1 c2';
  var arMsg = function (a, t, html) { AR.tone(a, 'msg', t); AR.text(a, 'msg', html); };
  var arCat = function (a, full) {
    AR.text(a, 'catt', full ? AR_S.map(function (s) { return s[1].join('<br>'); }).join('<br>') : '<i>サーバーに問い合わせるまで空</i>');
  };
  var arReset = function (a) { AR.glow(a, 'c1 c2 s1 s2', false); };

  S.push({
    level: 'core', id: 'mcp-architecture', title: 'ホスト、クライアント、サーバー', pillar: 'アーキテクチャ', file: 'handshake.py',
    tag: 'MCP では<b>ホスト</b>が AI アプリで、接続ごとに<b>クライアント</b>を 1 つ動かし、各<b>サーバー</b>は 1 つのシステムの機能を提供します。どの接続も <code>initialize</code> のハンドシェイクから始まります。',
    code: [
      'VERSION = "YYYY-MM-DD"     # MCP versions are dates',
      'init = {"jsonrpc": "2.0", "id": 1,',
      '        "method": "initialize",',
      '        "params": {"protocolVersion": VERSION,',
      '                   "capabilities": {},',
      '                   "clientInfo": {"name": "sakura-desk",',
      '                                  "version": "1.0"}}}',
      'reply = {"jsonrpc": "2.0", "id": 1,',
      '         "result": {"protocolVersion": VERSION,',
      '                    "capabilities": {"tools": {}},',
      '                    "serverInfo": {"name": "orders",',
      '                                   "version": "0.3"}}}',
      'ready = {"jsonrpc": "2.0",',
      '         "method": "notifications/initialized"}',
      'assert reply["id"] == init["id"]   # matched by id',
      'assert "id" not in ready           # no reply expected',
      'SERVERS = {"orders": ["get_order", "list_returns"],',
      '           "wiki": ["search_wiki", "read_page",',
      '                    "list_spaces"]}',
      'catalog = {t: s for s, ts in SERVERS.items()',
      '           for t in ts}',
      'print(len(catalog))            # 5 tools for the model',
      'print(catalog["search_wiki"])  # route to: wiki'
    ].join('\n'),
    html: svg(AR.W('w1', 'M 404 95 L 560 95', { marker: 'none' }) + AR.W('w2', 'M 404 215 L 560 215', { marker: 'none' })) +
      AR.I('host', 20, 10, '<span class="region-l">ホスト · Sakura Desk（AI アプリ）</span>', { w: 400, h: 294, cls: 'region hidden' }) +
      AR.I('model', 36, 38, '<div class="hd">モデル</div><div class="tmcptooling-sm">ユーザーと会話し、1 つのリストからツールを選びます。</div>', { w: 176, h: 96, cls: 'card purple hidden' }) +
      AR.I('cat', 36, 146, '<div class="hd">ツール一覧</div><div class="tmcptooling-sm tmcptooling-mono" id="' + AR.id('catt') + '"></div>', { w: 176, h: 148, cls: 'card gray hidden' }) +
      AR.I('c1', 236, 50, '<div class="hd">クライアント 1</div><div class="tmcptooling-sm">接続は 1 本、<b>orders</b> だけ</div>', { w: 168, h: 90, cls: 'card blue hidden' }) +
      AR.I('c2', 236, 170, '<div class="hd">クライアント 2</div><div class="tmcptooling-sm">接続は 1 本、<b>wiki</b> だけ</div>', { w: 168, h: 90, cls: 'card blue hidden' }) +
      AR.I('s1', 560, 40, '<div class="hd">サーバー · orders</div><div class="tmcptooling-sm"><i>ローカルのプロセス</i></div><div class="tmcptooling-mono">get_order · list_returns</div>', { w: 220, h: 110, cls: 'card green hidden' }) +
      AR.I('s2', 560, 160, '<div class="hd">サーバー · wiki</div><div class="tmcptooling-sm"><i>リモートのサービス</i></div><div class="tmcptooling-mono">search_wiki · read_page · list_spaces</div>', { w: 220, h: 110, cls: 'card green hidden' }) +
      AR.I('msg', 20, 314, '', { w: 470, cls: 'tmcptooling-msg hidden' }) +
      noteHtml(AR, 'n', 510, 314, 270) +
      moralHtml(AR, 'ホストはモデルとユーザーを持ち、クライアントはつなぎ、サーバーは機能を提供する'),
    steps: [
      { line: [5, 6], say: '<b>ホスト</b>とは、人が実際に使う AI アプリです。チャットアプリ、IDE、デスクアシスタントなど。モデルと会話を持っています。', run: function (a) {
        AR.paint(a, 'host model cat n'); arCat(a, false); arReset(a);
        AR.note(a, 'n', 'gray', 'どのサーバーにつなぐか、モデルに何を見せるか、何にユーザーの承認が要るかを決めるのはホストです。');
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'MCP の<b>サーバー</b>は、1 つのシステムの機能を提供する小さなプログラムです。ここでは注文データベースとチームの Wiki です。', run: function (a) {
        AR.paint(a, 'host model cat s1 s2 n'); arCat(a, false); arReset(a);
        AR.note(a, 'n', 'green', 'サーバーはホストと同じマシンでも、リモートのサービスとしても動かせます。モデルのことは何も知りません。');
      }, wait: 3400 },
      { line: [0], say: 'ホストはサーバーごとに<b>クライアント</b>を 1 つ作ります。クライアントは 1 つのサーバーとちょうど 1 本の接続を持つので、サーバー同士は隔離されます。', run: function (a) {
        AR.paint(a, AR_BASE + ' n', 'w1 w2'); arCat(a, false); arReset(a);
        AR.note(a, 'n', 'blue', 'ホスト 1 つ → クライアント複数、クライアント 1 ↔ サーバー 1。Wiki サーバーは注文サーバーのデータを見られません。');
      }, wait: 3600 },
      { line: [1, 2, 3, 4, 5, 6], say: 'どの接続もハンドシェイクから始まります。クライアントは <code>initialize</code> を送ります。プロトコルのバージョン、自分の機能、自分が誰かです。', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, false); arReset(a); AR.glow(a, 'c1 s1', true);
        AR.send(a, 'c1', 's1', 'initialize');
        arMsg(a, 'blue', '{"jsonrpc": "2.0", "id": 1, "method": "<b>initialize</b>",\n "params": {"protocolVersion": "…", "capabilities": {},\n            "clientInfo": {"name": "sakura-desk", …}}}');
        AR.note(a, 'n', 'blue', 'メッセージは <b>JSON-RPC 2.0</b> です。リクエストには <code>id</code> と <code>method</code> があります。');
      }, wait: 3600 },
      { line: [7, 8, 9, 10, 11], say: 'サーバーは、使うバージョン、提供する機能（ここでは <b>tools</b>）、自分の名前を返します。', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, false); arReset(a); AR.glow(a, 'c1 s1', true);
        AR.send(a, 's1', 'c1', 'result', 'ok');
        arMsg(a, 'green', '{"jsonrpc": "2.0", "id": 1, "<b>result</b>": {\n  "protocolVersion": "…", "capabilities": {"tools": {}},\n  "serverInfo": {"name": "orders", …}}}');
        AR.note(a, 'n', 'green', '応答は <code>"id": 1</code> を繰り返すので、クライアントはどのリクエストへの答えか分かります。');
      }, wait: 3600 },
      { line: [12, 13, 15], say: '最後にクライアントが、準備ができたことを<b>通知</b>で送ります。通知には <code>id</code> がないので、何も返ってきません。', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, false); arReset(a); AR.glow(a, 'c1 s1', true);
        AR.send(a, 'c1', 's1', 'initialized');
        arMsg(a, 'amber', '{"jsonrpc": "2.0",\n "method": "<b>notifications/initialized</b>"}\n<i>id なし → 応答なし</i>');
        AR.note(a, 'n', 'amber', 'これでバージョンと機能が合意されました。クライアント 2 も Wiki サーバーと同じハンドシェイクを行います。');
      }, wait: 3400 },
      { line: [16, 17, 18, 19, 20, 21], say: '各クライアントがサーバーに <code>tools/list</code> を聞きます。ホストは答えをまとめて、モデル用の 1 つのリストにします: 2 + 3 = <b>' + AR_N + ' 個のツール</b>です。', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, true); arReset(a);
        AR.send(a, 's1', 'c1', 'ツール 2 個', 'ok'); AR.send(a, 's2', 'c2', 'ツール 3 個', 'ok');
        arMsg(a, 'green', '{"jsonrpc": "2.0", "id": 2, "result": {"tools": [\n  {"name": "search_wiki", "description": "…",\n   "inputSchema": {…}}, …]}}');
        AR.note(a, 'n', 'green', 'ホストは、各ツールがどのサーバーから来たかを覚えています。');
      }, wait: 3600 },
      { line: [22], say: 'モデルが <code>search_wiki</code> を選ぶと、ホストはクライアント 2 を通して <b>wiki</b> サーバーへ呼び出しを送ります。', run: function (a) {
        AR.paint(a, AR_BASE + ' msg n', 'w1 w2'); arCat(a, true); arReset(a); AR.glow(a, 'c2 s2', true);
        AR.send(a, 'model', 'c2', 'search_wiki');
        a.later(800, function () { AR.send(a, 'c2', 's2', 'tools/call'); });
        arMsg(a, 'blue', '{"jsonrpc": "2.0", "id": 7, "method": "<b>tools/call</b>",\n "params": {"name": "search_wiki",\n            "arguments": {"query": "returns policy"}}}');
        AR.note(a, 'n', 'blue', 'モデルがサーバーに接続することはありません。モデルは頼み、ホストが振り分けます。');
      }, wait: 3600 },
      { line: [21, 22], say: '3 つの役割、1 つのプロトコル。ホストが責任を持ち、クライアントがメッセージを運び、サーバーが自分のシステムで仕事をします。', run: function (a) {
        AR.paint(a, AR_BASE + ' moral', 'w1 w2'); arCat(a, true); arReset(a);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Tools, resources and prompts ======================= */
  var TP_COL = [
    ['ツール', 'モデルが呼べる操作や照会', 'create_ticket(title)', 'tools/call', 'モデルが決める', 'blue'],
    ['リソース', 'アプリが URI で読み込んで添付できるデータ', 'policy://returns', 'resources/read', 'アプリが決める', 'green'],
    ['プロンプト', '既製のメッセージテンプレート', 'summarize-incident(id)', 'prompts/get', 'ユーザーが選ぶ', 'purple']
  ];
  var TP_ITEMS = [['請求書を送る', 0], ['先月の売上レポート', 1], ['週次スタンドアップのテンプレート', 2],
    ['フライトを検索する', 0], ['データベースのスキーマ', 1], ['コードレビューのチェックリスト', 2]];
  var TP_X = [20, 280, 540];
  var TP_COUNT = [0, 0, 0];
  TP_ITEMS.forEach(function (it) { TP_COUNT[it[1]]++; });
  if (TP_COUNT.join() !== '2,2,2' || TP_ITEMS.length !== 6) throw new Error('tools-resources-prompts: data drifted');
  var TP = kit('tmcptooling-c-tp-', 'k0 k1 k2 r moral ' + seq('i', 6).join(' '));
  var tpRank = TP_ITEMS.map(function (it, k) { return TP_ITEMS.slice(0, k).filter(function (o) { return o[1] === it[1]; }).length; });
  var tpPool = function (a) { TP_ITEMS.forEach(function (it, k) { TP.move(a, 'i' + k, 20 + k * 130, 336); a.css(TP.id('i' + k), 'width', '122px'); TP.tone(a, 'i' + k, 'gray'); }); };
  var tpSort = function (a) { TP_ITEMS.forEach(function (it, k) { TP.move(a, 'i' + k, TP_X[it[1]] + 10, 200 + tpRank[k] * 50); a.css(TP.id('i' + k), 'width', '220px'); TP.tone(a, 'i' + k, TP_COL[it[1]][5]); }); };
  /* which parts of each column are visible: 'd' desc+example, 'm' method, 'c' control pill */
  var tpParts = function (a, cols, parts) {
    [0, 1, 2].forEach(function (c) {
      var on = cols.indexOf(c) >= 0;
      ['d', 'm', 'c'].forEach(function (p) {
        var id = TP.id('k' + c + p);
        if (on && parts.indexOf(p) >= 0) a.show(id); else a.hide(id);
      });
      TP.glow(a, 'k' + c, false);
    });
  };

  S.push({
    level: 'core', id: 'tools-resources-prompts', title: 'ツール、リソース、プロンプト', pillar: 'プリミティブ', file: 'primitives.py',
    tag: 'MCP サーバーは 3 種類のものを提供します。モデルが呼ぶ<b>ツール</b>、アプリが読む<b>リソース</b>、ユーザーが選ぶ<b>プロンプト</b>です。違いは<b>誰が主導権を持つか</b>です。',
    code: [
      '# Hoshi Logistics help-desk server (simplified:',
      '# real results wrap these in content/contents/messages)',
      'TOOLS = {"create_ticket": "Open a support ticket."}',
      'RESOURCES = {"policy://returns":',
      '             "Returns are accepted within 30 days."}',
      'PROMPTS = {"summarize-incident":',
      '           "Summarize incident {id} for the team."}',
      'CONTROL = {"tools": "model", "resources": "app",',
      '           "prompts": "user"}',
      'def handle(method, p):',
      '    if method == "tools/call":',
      '        return f"opened: {p[\'arguments\'][\'title\']}"',
      '    if method == "resources/read":',
      '        return RESOURCES[p["uri"]]',
      '    if method == "prompts/get":',
      '        t = PROMPTS[p["name"]].format(**p["arguments"])',
      '        return [{"role": "user", "content": t}]',
      'print(handle("tools/call", {"name": "create_ticket",',
      '      "arguments": {"title": "Late box"}}))',
      'print(handle("resources/read", {"uri": "policy://returns"}))',
      'print(handle("prompts/get", {"name": "summarize-incident",',
      '      "arguments": {"id": "INC-7"}}))',
      'SORT = [("Send an invoice", "tools"),',
      '        ("Sales report", "resources"),',
      '        ("Stand-up template", "prompts")]',
      'for item, kind in SORT:',
      '    print(item, "->", kind, "/", CONTROL[kind])'
    ].join('\n'),
    html: TP_COL.map(function (c, k) {
      return TP.I('k' + k, TP_X[k], 14, '<div class="hd">' + c[0] + '</div>' +
        '<div id="' + TP.id('k' + k + 'd') + '" class="hidden"><div class="tmcptooling-sm">' + c[1] + '</div><div class="tmcptooling-mono">' + c[2] + '</div></div>' +
        '<div id="' + TP.id('k' + k + 'm') + '" class="hidden"><span class="chip">' + c[3] + '</span></div>' +
        '<div id="' + TP.id('k' + k + 'c') + '" class="hidden"><span class="tmcptooling-c-pill">' + c[4] + '</span></div>',
        { w: 240, h: 306, cls: 'card tmcptooling-c-col ' + c[5] + ' hidden' });
    }).join('') +
      TP_ITEMS.map(function (it, k) { return TP.I('i' + k, 20 + k * 130, 336, it[0], { w: 122, cls: 'tmcptooling-c-it gray hidden' }); }).join('') +
      TP.I('r', 20, 336, '<b>操作や計算？</b> ツール。<b>読むデータ？</b> リソース。<b>人が始めるワークフロー？</b> プロンプト。', { w: 760, cls: 'tmcptooling-note amber hidden' }) +
      moralHtml(TP, '同じサーバー、3 つのプリミティブ。モデルが呼び、アプリが読み、ユーザーが選ぶ'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: 'MCP サーバーは 3 種類のものを提供できます。やり取りの形は似ていますが、<b>使う手が違う</b>のです。', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [], ''); tpPool(a);
      }, wait: 3000 },
      { line: [2, 10, 11, 17, 18], say: '<b>ツール</b>は操作や照会です。チケット作成、検索、計算など。いつ呼ぶかは<b>モデル</b>が決め、<code>tools/call</code> を使います。', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0], 'dm'); tpPool(a); TP.glow(a, 'k0', true);
      }, wait: 3400 },
      { line: [3, 4, 12, 13, 19], say: '<b>リソース</b>は URI を持つデータです。規程のページ、ファイル、テーブルのスキーマなど。何を添付するかは<b>アプリ</b>（またはアプリを通じたユーザー）が選び、<code>resources/read</code> を使います。', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0, 1], 'dm'); tpPool(a); TP.glow(a, 'k1', true);
      }, wait: 3600 },
      { line: [5, 6, 14, 15, 16, 20, 21], say: '<b>プロンプト</b>は再利用できるテンプレートで、スラッシュコマンドとして表示されることが多いものです。<b>ユーザー</b>が選ぶと、<code>prompts/get</code> が引数を埋めてメッセージを返します。', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0, 1, 2], 'dm'); tpPool(a); TP.glow(a, 'k2', true);
      }, wait: 3600 },
      { line: [7, 8], say: '本当の違いは<b>主導権</b>です。ツールはモデル主導、リソースはアプリ主導、プロンプトはユーザー主導です。', run: function (a) {
        TP.paint(a, 'k0 k1 k2'); tpParts(a, [0, 1, 2], 'dmc'); tpPool(a);
      }, wait: 3400 },
      { line: [22, 23, 24], say: 'チームが提供したいものが 6 つあります。それぞれどこに入るでしょう？', run: function (a) {
        TP.paint(a, 'k0 k1 k2 ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpPool(a);
      }, wait: 3000 },
      { line: [25, 26], say: '請求書の送付とフライト検索は<b>操作</b>なのでツール。レポートとスキーマは<b>データ</b>なのでリソース。スタンドアップのテンプレートとレビューのチェックリストは<b>人が始めるワークフロー</b>なのでプロンプトです。', run: function (a) {
        TP.paint(a, 'k0 k1 k2 ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpSort(a);
      }, wait: 4200 },
      { line: [9, 10, 12, 14], say: 'サーバーを設計するときの簡単な目安:', run: function (a) {
        TP.paint(a, 'k0 k1 k2 r ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpSort(a);
      }, wait: 3600 },
      { line: [7, 8], say: 'プリミティブは、作りやすさではなく、誰が主導権を持つべきかで選ぶ。', run: function (a) {
        TP.paint(a, 'k0 k1 k2 moral ' + seq('i', 6).join(' ')); tpParts(a, [0, 1, 2], 'dmc'); tpSort(a);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-tools': {
      facts: [
        ['ツール', 'モデルが実行を頼める名前付きの関数。名前、説明、入力スキーマ、そしてアプリが実行するコード'],
        ['ツール呼び出し', 'モデルが普通の文章の代わりに出す構造化された出力（ツール名 + 引数）'],
        ['エージェントループ', 'モデルを呼び、求められたツールを実行し、結果を加え、答えが出るまで再びモデルを呼ぶ'],
        ['N × M 問題', 'すべてのアプリがすべてのシステムを手作業でつなぐこと。共通プロトコルで N + M になる'],
        ['MCP', 'Model Context Protocol: AI アプリをツールやデータにつなぐためのオープンなプロトコル']
      ],
      pitfalls: [
        'モデルがツールを実行すると思い込む。モデルは頼むだけで、実行するのはアプリなので、アプリが確認しなければならない。',
        'ループを無限に回す。ステップ数とツール呼び出しの回数に上限を設ける。',
        'ライブデータなのにツールを使っていない流暢な答えを信じる。実際にツールが呼ばれたか確認する。'
      ],
      uses: [
        '推測せずに注文、チケット、アカウントを調べるサポートボット。',
        '別々のエディターで同じツールを通じてファイルを読み、テストを実行し、ドキュメントを検索するコーディングアシスタント。'
      ],
      interview: [
        { q: 'そもそもエージェントにツールが必要なのはなぜですか？', a: 'モデルは学習データしか知らず、行動もできません。ツールは新しいデータと実行する力を与え、実際に何が動くかはアプリが管理し続けます。' },
        { q: 'MCP のような標準はどんな問題を解きますか？', a: '標準がなければ、各アプリはシステムごとに専用コードが必要です（N × M）。プロトコルが 1 つなら、各アプリはクライアントを 1 回実装し、各システムはサーバーを 1 つ提供するだけです（N + M）。' }
      ]
    },
    'mcp-architecture': {
      facts: [
        ['ホスト', 'AI アプリ（チャットアプリ、IDE、アシスタント）。モデル、ユーザー、セキュリティの判断を持つ'],
        ['クライアント', 'ホストの中のコネクター。1 つのクライアントが 1 つのサーバーと 1 本の接続を持つ'],
        ['サーバー', '1 つのシステムのツール、リソース、プロンプトを提供するプログラム。ローカルでもリモートでもよい'],
        ['JSON-RPC 2.0', 'メッセージ形式: リクエスト（id あり）、レスポンス（同じ id）、通知（id なし）'],
        ['initialize', '最初のリクエスト: プロトコルのバージョン、機能、クライアント情報。その後 notifications/initialized']
      ],
      pitfalls: [
        'サーバー同士が話せる、または会話全体が見えると思い込む。サーバーに見えるのは自分のクライアントが送ったものだけ。',
        '機能の確認を省く。使うのはハンドシェイクで双方が宣言した機能だけにする。',
        '通知とリクエストを混同する。通知には決して応答しない。'
      ],
      uses: [
        '注文サーバー、Wiki サーバー、カレンダーサーバーに同時につながる 1 つのデスクアシスタント。',
        'ローカルのファイルシステムサーバーを起動しつつ、リモートの課題管理サーバーにもつながる IDE。'
      ],
      interview: [
        { q: 'MCP のホストとクライアントの違いは？', a: 'ホストはユーザーが見ている AI アプリ全体です。その中でホストはサーバー接続ごとにクライアントを 1 つ作り、各クライアントがちょうど 1 つのサーバーとのプロトコルを担当します。' },
        { q: '初期化では何が起きますか？', a: 'クライアントがプロトコルのバージョン、機能、情報を付けて initialize を送り、サーバーは使うバージョン、機能、情報を返し、クライアントが notifications/initialized を送ります。その後、tools/list のような通常のリクエストが流れます。' }
      ]
    },
    'tools-resources-prompts': {
      facts: [
        ['ツール', 'モデル主導の操作と照会。tools/list と tools/call'],
        ['リソース', 'URI で識別されるアプリ主導のデータ。resources/list と resources/read。URI の集まりにはテンプレート'],
        ['プロンプト', '引数を持つユーザー主導のテンプレート。prompts/list と prompts/get がメッセージを返す'],
        ['統制', '使うことを決めるのは誰か: モデル、アプリ、ユーザー']
      ],
      pitfalls: [
        '何でもツールにする。ユーザーが選ぶ参照専用のデータは、リソースのほうが良いことが多い。',
        '危険な操作を「読み取り」リソースの中に隠す。副作用のあるものは、承認を求められるツールにすべき。',
        'UI でユーザーに見えないプロンプトを書く。プロンプトは人が選ぶためのもの。'
      ],
      uses: [
        '規程文書ごとのリソース、チケットを開くツール、週次インシデント要約のプロンプト。',
        'テーブルのスキーマをリソースとして、参照専用クエリをツールとして公開するデータベースサーバー。'
      ],
      interview: [
        { q: 'ツールではなくリソースとして公開するのはどんなときですか？', a: '操作ではなく読むためのデータで、ファイルやスキーマのように、いつ含めるかをアプリやユーザーが決めるべきときです。ツールはモデルが実行を決めるもののためにあります。' },
        { q: 'MCP のプロンプトを主導するのは誰ですか？', a: 'ユーザーです。プロンプトはホストの UI に（例えばスラッシュコマンドとして）表示されるテンプレートで、ユーザーが選ぶと、サーバーが埋め込み済みのメッセージを返します。' }
      ]
    }
  });
})();
