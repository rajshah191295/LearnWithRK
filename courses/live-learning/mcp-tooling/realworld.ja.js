/* MCP & Agent Tooling track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (K.paint), so jumping lands on the same picture as playback.
 * Every class and id starts with tmcptooling- (CSS: realworld.css + the shared pieces in core.css).
 * People, companies, domains, incidents and figures are fictional examples. General education, not legal advice.
 * Code runs with the Python standard library only. */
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

  /* ======================= 1. Connecting company data safely ======================= */
  var CD_SRC = [
    ['Web サイトの FAQ', 'public', 'green', '接続', 1],
    ['配送マニュアル（Wiki）', 'internal', 'blue', '接続', 1],
    ['配送追跡 DB', 'internal', 'blue', '参照専用ビュー', 1],
    ['顧客記録（CRM）', 'confidential', 'amber', 'ユーザーごと、マスク', 1],
    ['売上予測', 'confidential', 'amber', '後で', 0],
    ['人事ファイルと給与', 'restricted', 'red', '接続しない', 0]
  ];
  var CD_PHASE1 = CD_SRC.filter(function (s) { return s[4] === 1; }).length;
  var CD_CRM = 1200, CD_OSAKA = 310, CD_PILOT = 20, CD_WEEKS = 4;
  if (CD_SRC.length !== 6 || CD_PHASE1 !== 4 || CD_OSAKA >= CD_CRM) throw new Error('company-data: data drifted');
  var CD = kit('tmcptooling-p-cd-', 'hd view rows mask audit plan n moral ' + seq('s', 6).join(' '));
  var CD_ROWS = seq('s', 6).join(' ');
  /* tagged: show class tags; decided: show decisions */
  var cdRows = function (a, tagged, decided, hot) {
    CD_SRC.forEach(function (s, k) {
      var id = 's' + k;
      CD.tone(a, id, tagged ? s[2] : 'gray');
      if (tagged) a.show(CD.id(id + 'k')); else a.hide(CD.id(id + 'k'));
      CD.text(a, id + 'v', decided ? s[3] : '…');
      CD.glow(a, id, hot === k);
      if (decided && s[4] === 0) a.add(CD.id(id), 'dim'); else a.rm(CD.id(id), 'dim');
    });
  };

  S.push({
    level: 'pro', id: 'company-data', title: '社内データを安全につなぐ', pillar: 'データ', file: 'company_data.py',
    tag: 'Hoshi Logistics は社員向けアシスタントで社内データを使いたいと考えています。全部をつながないこと: 各データソースを<b>分類</b>し、アシスタントには<b>参照専用ビュー</b>を渡し、<b>ユーザーとして</b>振る舞い、個人情報の項目を<b>マスク</b>し、すべての呼び出しを<b>記録</b>します。',
    code: [
      '# Hoshi Logistics: what may the assistant see?',
      'SOURCES = {',
      '  "website_faq": "public",',
      '  "shipping_wiki": "internal",',
      '  "tracking_db": "internal",',
      '  "crm_customers": "confidential",',
      '  "sales_forecast": "confidential",',
      '  "hr_salaries": "restricted"}',
      'PHASE1 = {"website_faq", "shipping_wiki",',
      '          "tracking_db", "crm_customers"}',
      'def can_connect(src):',
      '    return (SOURCES[src] != "restricted"',
      '            and src in PHASE1)',
      'def mask_phone(p):          # 090-1234-5678',
      '    return p[:4] + "****" + p[8:]',
      'CUSTOMERS = [',
      ' {"name": "Tanaka Freight", "branch": "osaka",',
      '  "phone": "090-1234-5678"},',
      ' {"name": "Mori Foods", "branch": "tokyo",',
      '  "phone": "080-2222-3333"}]',
      'def crm_search(user):       # acts as the user',
      '    rows = [c for c in CUSTOMERS',
      '            if c["branch"] == user["branch"]]',
      '    print("AUDIT", user["id"], "crm_search",',
      '          len(rows))',
      '    return [{**c, "phone": mask_phone(c["phone"])}',
      '            for c in rows]',
      'print(sum(map(can_connect, SOURCES)))  # 4 of 6',
      'print(crm_search({"id": "u-117",',
      '                  "branch": "osaka"}))'
    ].join('\n'),
    html:
      CD.I('hd', 20, 10, '<div class="tmcptooling-row tmcptooling-head"><span class="g">データソース</span><span style="width:96px">分類</span><span style="width:118px;text-align:right">フェーズ 1</span></div>', { w: 470, cls: 'hidden' }) +
      CD_SRC.map(function (s, k) {
        return CD.I('s' + k, 20, 38 + k * 46, '<span class="g">' + s[0] + '</span><span style="width:96px"><span class="tmcptooling-tag hidden" id="' + CD.id('s' + k + 'k') + '">' + s[1] + '</span></span>' +
          '<span class="tmcptooling-mono" style="width:118px;text-align:right" id="' + CD.id('s' + k + 'v') + '">…</span>', { w: 470, h: 40, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      CD.I('view', 510, 14, '<div class="hd">参照専用ビュー</div><div class="tmcptooling-sm">tracking_view: 出荷、状態、到着予定。住所なし、書き込み不可。</div>', { w: 270, cls: 'card blue tmcptooling-w hidden' }) +
      CD.I('rows', 510, 100, '<div class="hd">ユーザーとして振る舞う</div><div class="tmcptooling-sm">CRM の顧客は <b>' + CD_CRM.toLocaleString('en-US') + '</b> 件。大阪支店のユーザーに見えるのは <b>' + CD_OSAKA + '</b>.</div>', { w: 270, cls: 'card green tmcptooling-w hidden' }) +
      CD.I('mask', 510, 186, '<div class="hd">マスクする項目</div><div class="tmcptooling-sm tmcptooling-mono">phone 090-****-5678</div>', { w: 270, cls: 'card amber tmcptooling-w hidden' }) +
      CD.I('audit', 510, 258, '<div class="hd">監査ログ</div><div class="tmcptooling-sm tmcptooling-mono">u-117 · crm_search · 1 row</div>', { w: 270, cls: 'card purple tmcptooling-w hidden' }) +
      CD.I('plan', 510, 14, '<div class="hd">展開</div><div class="tmcptooling-sm">パイロット: 1 つの支店の社員 <b>' + CD_PILOT + '</b> 人で <b>' + CD_WEEKS + '</b> 週間。監査ログを毎週確認し、データソースを 1 つずつ追加します。</div>', { w: 270, cls: 'card green tmcptooling-w hidden' }) +
      noteHtml(CD, 'n', 20, 330, 760) +
      moralHtml(CD, '質問に答えられる最小限のデータを、尋ねる本人としてつなぐ'),
    steps: [
      { line: [0, 1], say: '東京の Hoshi Logistics は、社員向けアシスタントが社内データから質問に答えられるようにしたいと考えています。最初の要望は「全部つないで」、つまり<b>6 つ</b>のデータソースです。', run: function (a) {
        CD.paint(a, 'hd n ' + CD_ROWS); cdRows(a, false, false, -1);
        CD.note(a, 'n', 'gray', 'つないだデータソースはどれも、混乱したり騙されたりしたエージェントが読めて、漏らすかもしれないものです。');
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5, 6, 7], say: 'まず各データソースを<b>分類</b>します: 公開、社内、機密、極秘。会社の既存のデータ分類を使い、新しく作らないこと。', run: function (a) {
        CD.paint(a, 'hd n ' + CD_ROWS); cdRows(a, true, false, -1);
        CD.note(a, 'n', 'blue', 'データの所有者に聞きましょう。各システムに何が入っているかは、AI チームより所有者のほうが知っています。');
      }, wait: 3600 },
      { line: [8, 9, 10, 11, 12, 27], say: 'データソースごとに決めます。人事ファイルと給与は対象外: アシスタントには不要です。売上予測は後回し。フェーズ 1 でつなぐのは <b>' + CD_PHASE1 + ' / ' + CD_SRC.length + '</b>.', run: function (a) {
        CD.paint(a, 'hd n ' + CD_ROWS); cdRows(a, true, true, -1);
        CD.note(a, 'n', 'amber', '個人データにはプライバシー法も適用されます（日本では個人情報保護法）。つなぐ前に、目的とアクセスを法務チームと確認しましょう。');
      }, wait: 4000 },
      { line: [4], say: '配送追跡データベースには、アシスタントに必要な列だけを持つ<b>参照専用ビュー</b>を通してアクセスします。住所なし、書き込みなしです。', run: function (a) {
        CD.paint(a, 'hd view n ' + CD_ROWS); cdRows(a, true, true, 2);
        CD.note(a, 'n', 'blue', 'ビューはデータ自体を発生源で制限します。「住所は読まないでください」というツールの説明ではそうはいきません。');
      }, wait: 3600 },
      { line: [20, 21, 22, 28, 29], say: 'CRM サーバーは<b>ユーザーとして</b>振る舞います。誰が尋ねているかを受け取り、その人の通常の権限を適用します。大阪のユーザーに見えるのは ' + CD_OSAKA + ' 件で、全 ' + CD_CRM.toLocaleString('en-US') + '.', run: function (a) {
        CD.paint(a, 'hd view rows n ' + CD_ROWS); cdRows(a, true, true, 3);
        CD.note(a, 'n', 'green', 'アシスタントは、使っている本人がアシスタントなしで見られる以上のものを決して見てはいけません。');
      }, wait: 3800 },
      { line: [13, 14, 25, 26], say: '答えに不要な項目は、電話番号のように、サーバーから出る前に<b>マスク</b>します。', run: function (a) {
        CD.paint(a, 'hd view rows mask n ' + CD_ROWS); cdRows(a, true, true, 3);
        CD.note(a, 'n', 'amber', 'マスクはサーバーで。データがモデルに届くと、どの答えにも現れ得ます。');
      }, wait: 3400 },
      { line: [23, 24], say: 'すべての呼び出しを<b>記録</b>します: 誰が、どのツールを、どの引数で、何行。記録がなければ「アシスタントは何を読んだのか」に答えられません。', run: function (a) {
        CD.paint(a, 'hd view rows mask audit n ' + CD_ROWS); cdRows(a, true, true, 3);
        CD.note(a, 'n', 'purple', '記録するのは引数と行数で、マスクしたばかりの個人データそのものではありません。');
      }, wait: 3600 },
      { line: [8, 9], say: '小さく展開します: 1 つの支店で <b>' + CD_PILOT + '人のパイロット</b>を ' + CD_WEEKS + ' 週間行い、毎週監査ログを確認してから、次のデータソースへ。', run: function (a) {
        CD.paint(a, 'hd plan n ' + CD_ROWS); cdRows(a, true, true, -1);
        CD.note(a, 'n', 'green', '日本のチームは、全社展開の前に、慎重で文書化されたパイロット（とデータソースごとの明確な責任者）を好むことが多いものです。それを計画に入れましょう。');
      }, wait: 3800 },
      { line: [10, 11, 12], say: '少ないデータ、本人の権限、マスクした項目、そして記録。これが実務での「安全」の意味です。', run: function (a) {
        CD.paint(a, 'hd plan moral ' + CD_ROWS); cdRows(a, true, true, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Tool descriptions models use well ======================= */
  /* the stand-in model below (word overlap) runs on these English strings; keep them in English */
  var TD_BEFORE = [['query', 'Runs a query.'], ['get_data', 'Gets data.'], ['do_action', 'Performs an action.']];
  var TD_AFTER = [
    ['search_shipments', 'Find shipments and their delivery status by tracking number or customer name.'],
    ['get_invoice', 'Get one invoice by number: amount, due date and whether it is paid.'],
    ['reschedule_delivery', 'Move a delivery to a new day. Use only when the customer asks to change the date.']
  ];
  var TD_EVAL = [
    ['where is shipment 4471', 0], ['delivery status for Mori Foods', 0], ['is invoice INV-88 paid', 1],
    ['amount due on my invoice', 1], ['change the delivery date to Friday', 2], ['move my delivery to a new day', 2],
    ['find shipments for customer Tanaka', 0], ['when is invoice 2207 due', 1]
  ];
  var tdWords = function (t) {
    var o = {};
    t.split(/\s+/).forEach(function (w) { if (w.length > 3) o[w.replace(/^[.,:?]+|[.,:?]+$/g, '').toLowerCase()] = 1; });
    return o;
  };
  var tdPick = function (req, tools) {
    var rw = tdWords(req), best = 0, bs = -1;
    tools.forEach(function (t, k) {
      var tw = tdWords(t[0].replace(/_/g, ' ') + ' ' + t[1]), sc = 0;
      Object.keys(rw).forEach(function (w) { if (tw[w]) sc++; });
      if (sc > bs) { bs = sc; best = k; }
    });
    return best;
  };
  var TD_PB = TD_EVAL.map(function (e) { return tdPick(e[0], TD_BEFORE); });
  var TD_PA = TD_EVAL.map(function (e) { return tdPick(e[0], TD_AFTER); });
  var TD_HB = TD_EVAL.filter(function (e, k) { return TD_PB[k] === e[1]; }).length;
  var TD_HA = TD_EVAL.filter(function (e, k) { return TD_PA[k] === e[1]; }).length;
  if (TD_HB !== 3 || TD_HA !== 8 || TD_EVAL.length !== 8) throw new Error('tool-descriptions: data drifted');
  var TD = kit('tmcptooling-p-td-', 'tools sch score rules n moral ' + seq('e', 8).join(' '));
  var TD_ROWS = seq('e', 8).join(' ');
  /* which: null (not run), 'b' or 'a' */
  var tdEval = function (a, which) {
    TD_EVAL.forEach(function (e, k) {
      var id = 'e' + k;
      if (!which) { TD.tone(a, id, 'gray'); TD.text(a, id + 'v', '…'); return; }
      var p = which === 'a' ? TD_PA[k] : TD_PB[k], ok = p === e[1];
      TD.tone(a, id, ok ? 'green' : 'red');
      TD.text(a, id + 'v', (which === 'a' ? TD_AFTER : TD_BEFORE)[p][0]);
    });
    TD.text(a, 'sv', !which ? '–' : (which === 'a' ? TD_HA : TD_HB) + ' / ' + TD_EVAL.length);
    TD.tone(a, 'score', !which ? 'gray' : which === 'a' ? 'green' : 'red');
  };
  /* which tool list is shown: 'b' vague, 'n' renamed only, 'a' full */
  var tdTools = function (a, which) {
    var list = which === 'b' ? TD_BEFORE : TD_AFTER;
    TD.text(a, 'tl', list.map(function (t) {
      return '<div class="tmcptooling-p-tool"><b>' + t[0] + '</b>' + (which === 'n' ? '' : '<br><span>' + t[1] + '</span>') + '</div>';
    }).join(''));
    TD.tone(a, 'tools', which === 'b' ? 'red' : 'green');
  };

  S.push({
    level: 'pro', id: 'tool-descriptions', title: 'モデルが使いこなせるツールの説明', pillar: '設計', file: 'tool_evals.py',
    tag: 'モデルはツールを<b>名前、説明、スキーマ</b>だけから選びます。あいまいなツールは当てずっぽうで選ばれ、明確なツールは正しく選ばれます。実際の依頼を集めた小さな<b>評価セット</b>で測りましょう。',
    code: [
      '# Hoshi Logistics: do the descriptions work?',
      'BEFORE = {"query": "Runs a query.",',
      '          "get_data": "Gets data.",',
      '          "do_action": "Performs an action."}',
      'AFTER = {',
      ' "search_shipments": "Find shipments and their "',
      '   "delivery status by tracking number or "',
      '   "customer name.",',
      ' "get_invoice": "Get one invoice by number: "',
      '   "amount, due date and whether it is paid.",',
      ' "reschedule_delivery": "Move a delivery to a "',
      '   "new day. Use only when the customer asks "',
      '   "to change the date."}',
      'SAME = dict(zip(BEFORE, AFTER))   # old -> new',
      'S, I, R = AFTER    # short names for the answers',
      'EVAL = [("where is shipment 4471", S),',
      '  ("delivery status for Mori Foods", S),',
      '  ("is invoice INV-88 paid", I),',
      '  ("amount due on my invoice", I),',
      '  ("change the delivery date to Friday", R),',
      '  ("move my delivery to a new day", R),',
      '  ("find shipments for customer Tanaka", S),',
      '  ("when is invoice 2207 due", I)]',
      'def words(t):',
      '    return {w.strip(".,:?").lower()',
      '            for w in t.split() if len(w) > 3}',
      'def llm_pick(req, tools):  # stand-in for a model',
      '    best = max(tools, key=lambda n: len(words(req)',
      '        & words(n.replace("_", " ") + " " + tools[n])))',
      '    return SAME.get(best, best)',
      'for tools in (BEFORE, AFTER):',
      '    hits = sum(llm_pick(r, tools) == want',
      '               for r, want in EVAL)',
      '    print(hits, "/", len(EVAL))   # 3 / 8, then 8 / 8'
    ].join('\n'),
    html:
      TD.I('tools', 20, 14, '<div class="hd">モデルに見えるツール</div><div id="' + TD.id('tl') + '"></div>', { w: 330, cls: 'card hidden' }) +
      TD.I('sch', 20, 236, '<i>inputSchema · get_invoice</i>\n"number": {"type": "string",\n  "description": "Invoice number,\n   e.g. INV-88"}', { w: 330, cls: 'tmcptooling-msg blue hidden' }) +
      TD_EVAL.map(function (e, k) {
        return TD.I('e' + k, 370, 14 + k * 36, '<span class="g">' + e[0] + '</span><span class="tmcptooling-mono" style="width:150px;text-align:right" id="' + TD.id('e' + k + 'v') + '">…</span>', { w: 410, h: 31, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      TD.I('score', 370, 308, '<span class="tmcptooling-cnt">評価スコア: <b id="' + TD.id('sv') + '">–</b></span>', { w: 200, cls: 'hidden' }) +
      TD.I('rules', 20, 14, '<div class="hd">ツールごとのチェックリスト</div><div class="tmcptooling-sm">✓ 何をするか分かる verb_noun の名前<br>✓ 何を返すか<br>✓ いつ使うか、いつ使わ<b>ない</b>か<br>✓ 全パラメーター: 形式、単位、例<br>✓ 重ならない少数のツール<br>✓ 直し方を伝えるエラー</div>', { w: 330, cls: 'card green tmcptooling-w hidden' }) +
      noteHtml(TD, 'n', 20, 340, 760) +
      moralHtml(TD, 'ツールの説明はモデルに向けて書き、コードのように測定する'),
    steps: [
      { line: [1, 2, 3], say: 'Hoshi の最初のアシスタントには <code>query</code>、<code>get_data</code>、<code>do_action</code> という 3 つのツールがありました。開発者が手で呼ぶ分には問題なく動いていました。', run: function (a) {
        TD.paint(a, 'tools n'); tdTools(a, 'b'); tdEval(a, null);
        TD.note(a, 'n', 'gray', 'モデルに見えるのは名前、説明、入力スキーマだけです。コードについてそれ以外は何も分かりません。');
      }, wait: 3400 },
      { line: [14, 15, 16, 17, 18, 19, 20, 21, 22], say: 'そこで<b>評価セット</b>を作ります。サポートチケットから集めた実際の依頼 8 件と、それぞれに答えるべきツールです。', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'b'); tdEval(a, null);
        TD.note(a, 'n', 'blue', '実際の言い回しが大切です。顧客は「荷物はどこ？」と言い、「出荷をクエリ」とは言いません。');
      }, wait: 3400 },
      { line: [26, 27, 28, 29, 30, 31, 32, 33], say: 'あいまいなツールでは、モデルには手がかりがありません。毎回最初のツールに頼り、正解は <b>' + TD_HB + ' / ' + TD_EVAL.length + '</b>。しかも偶然です。', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'b'); tdEval(a, 'b');
        TD.note(a, 'n', 'red', '間違ったツールは、ツールがないより悪いのです。モデルは間違った結果を自信満々に説明してしまいます。');
      }, wait: 3800 },
      { line: [4, 5, 8, 10], say: 'ステップ 1: <b>名前を変える</b>。何が起きるかを正確に表す動詞と名詞: <code>search_shipments</code>、<code>get_invoice</code>、<code>reschedule_delivery</code>。', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'n'); tdEval(a, null);
        TD.note(a, 'n', 'green', '名前は重ならないように。どちらも「データを取る」ように見える 2 つのツールは混同されます。');
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: 'ステップ 2: 各ツールが何をして何を返すかを、利用者が実際に使う言葉で<b>説明する</b>。', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, null);
        TD.note(a, 'n', 'green', '“amount, due date and whether it is paid”（金額、期日、支払い済みか）があれば、このツールが支払いの質問に答えるとモデルに伝わります。');
      }, wait: 3400 },
      { line: [10, 11, 12], say: 'ステップ 3: <b>いつ使うか、いつ使わないか</b>を書く。配達日変更は内容を変えるので、“use only when the customer asks to change the date”（顧客が日付の変更を求めたときだけ使う）と書きます。', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, null);
        TD.note(a, 'n', 'amber', '説明に書いた制限はモデルを助け、コードに書いた制限はシステムを守ります。両方を残しましょう。');
      }, wait: 3600 },
      { line: [8, 9], say: 'ステップ 4: スキーマの全<b>パラメーター</b>に、形式とモデルがまねできる例を書く。', run: function (a) {
        TD.paint(a, 'tools sch score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, null);
        TD.note(a, 'n', 'blue', '形式と例（“e.g. INV-88”）があれば、間違った引数のほとんどがなくなります。');
      }, wait: 3400 },
      { line: [30, 31, 32, 33], say: '同じ評価をもう一度: <b>' + TD_HA + ' / ' + TD_EVAL.length + '</b>。評価セットを CI に入れ、ツールや説明が変わるたびに再実行します。', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, 'a');
        TD.note(a, 'n', 'green', 'ここでの代役のモデルは単語を照合するだけです。本物のモデルはもっと賢いですが、あいまいなツールでは同じように失敗します。');
      }, wait: 3800 },
      { line: [0], say: 'チームが新しいツールごとに使うようになったチェックリスト:', run: function (a) {
        TD.paint(a, 'rules score moral ' + TD_ROWS); tdEval(a, 'a');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: the tool that did too much ======================= */
  var TI_TEST = 62, TI_REAL = 1178, TI_ALL = TI_TEST + TI_REAL, TI_MAX = 100;
  var TI_T = [['10:02', 'Ken が運用エージェントに「ステージングのテストアカウントを片付けて」と頼む。'],
    ['10:03', 'エージェントが DELETE … LIKE \'%test%\' で <code>run_sql</code> を呼ぶ。既定の接続先: <b>本番</b>。'],
    ['10:41', 'サポートがログイン失敗の急増に気づく。'],
    ['11:05', 'インシデントを宣言。エージェントのデータベースアクセスを取り消す。'],
    ['13:15', 'バックアップからアカウントを復元し、確認。']];
  var tiMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var TI_DUR = tiMin(TI_T[4][0]) - tiMin(TI_T[1][0]);
  if (TI_ALL !== 1240 || TI_DUR !== 192 || TI_TEST > TI_MAX) throw new Error('tool-incident: data drifted');
  var TI = kit('tmcptooling-p-ti-', 'sql imp why fix1 fix2 fix3 n moral ' + seq('t', 5).join(' '));
  var tiLine = function (a, n, hot) {
    TI_T.forEach(function (_, k) {
      var id = 't' + k;
      if (k < n) a.show(TI.id(id)); else a.hide(TI.id(id));
      TI.tone(a, id, k === hot ? 'red' : 'gray');
    });
  };
  var TI_HM = Math.floor(TI_DUR / 60) + ' 時間 ' + (TI_DUR % 60) + ' 分';

  S.push({
    level: 'pro', id: 'tool-incident', title: 'インシデント: やりすぎたツール', pillar: 'ポストモーテム', file: 'postmortem.py',
    tag: 'PaperKite のブレームレスなポストモーテム: 生の <code>run_sql</code> ツールを持つ運用エージェントが <b>' + TI_ALL.toLocaleString('en-US') + '</b> 件のアカウントを削除し、その大半は本物でした。対策はより良いプロンプトではなく、<b>より狭いツール</b>、<b>ドライラン</b>、そして<b>承認</b>でした。',
    code: [
      '# PaperKite postmortem: the run_sql tool',
      'ACCOUNTS = (["qa-test-%d@paperkite.example" % i',
      '             for i in range(62)] +',
      '            ["user%d@contest-mail.example" % i',
      '             for i in range(1178)])',
      'def run_sql_like(pattern):    # what the agent ran',
      '    return [a for a in ACCOUNTS if pattern in a]',
      'hit = run_sql_like("test")',
      'real = [a for a in hit if "qa-test-" not in a]',
      'print(len(hit), len(real))     # 1240 1178',
      '# after: a narrow tool with hard limits',
      'MAX_DELETE = 100',
      'def delete_test_accounts(env, ids, approved=False):',
      '    if env not in ("dev", "staging"):',
      '        return "refused: only dev or staging"',
      '    bad = [i for i in ids if "qa-test-" not in i]',
      '    if bad or len(ids) > MAX_DELETE:',
      '        return f"refused: {len(bad)} non-test ids"',
      '    if not approved:',
      '        return f"dry run: would delete {len(ids)}"',
      '    return f"deleted {len(ids)} in {env}"',
      'tests = [a for a in ACCOUNTS if "qa-test-" in a]',
      'print(delete_test_accounts("prod", tests))',
      'print(delete_test_accounts("staging", tests))',
      'print(delete_test_accounts("staging", hit))'
    ].join('\n'),
    html:
      TI_T.map(function (t, k) {
        return TI.I('t' + k, 20, 14 + k * 58, '<span class="tmcptooling-mono" style="width:52px">' + t[0] + '</span><span class="g">' + t[1] + '</span>', { w: 380, h: 52, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      TI.I('sql', 420, 14, '<i>ツール呼び出し · run_sql</i>\nDELETE FROM accounts\nWHERE email LIKE \'%test%\'', { w: 360, cls: 'tmcptooling-msg red hidden' }) +
      TI.I('imp', 420, 104, '<div class="hd">影響</div><div class="field"><i>削除されたアカウント</i><b>' + TI_ALL.toLocaleString('en-US') + '</b></div><div class="field"><i>実際の顧客（例: contest-mail…）</i><b>' + TI_REAL.toLocaleString('en-US') + '</b></div><div class="field"><i>実際のテストアカウント</i><b>' + TI_TEST + '</b></div><div class="field"><i>復旧まで</i><b>' + TI_HM + '</b></div>', { w: 360, cls: 'card red hidden' }) +
      TI.I('why', 20, 14, '<div class="hd">なぜ起きたのか？</div><div class="tmcptooling-sm">1 · ツールが<b>どんな SQL でも</b>受け付けた。<br>2 · エージェントのアカウントが<b>本番に書き込め</b>た。<br>3 · 既定の接続先が<b>本番</b>だった。<br>4 · 削除に<b>ドライラン</b>も<b>承認</b>もなかった。<br>5 · あいまいなパターンが実在のメールアドレスに一致した。</div>', { w: 380, cls: 'card amber tmcptooling-w hidden' }) +
      TI.I('fix1', 420, 14, '<div class="hd">対策 1 · 狭いツール</div><div class="tmcptooling-sm tmcptooling-mono">delete_test_accounts(env, ids)</div><div class="tmcptooling-sm">env は dev か staging のみ · ids は qa-test-… のみ · 最大 ' + TI_MAX + '</div>', { w: 360, cls: 'card green tmcptooling-w hidden' }) +
      TI.I('fix2', 420, 130, '<div class="hd">対策 2 · ドライラン + 承認</div><div class="tmcptooling-sm">「テストアカウント <b>' + TI_TEST + '</b> 件を <b>staging</b> で削除しますか？」Ken は先に件数と一覧を確認します。</div>', { w: 360, cls: 'card green tmcptooling-w hidden' }) +
      TI.I('fix3', 420, 230, '<div class="hd">対策 3 · 多層防御</div><div class="tmcptooling-sm">エージェントには本番で参照専用のロール · 大量削除でアラート · すべての呼び出しを監査ログに</div>', { w: 360, cls: 'card green tmcptooling-w hidden' }) +
      noteHtml(TI, 'n', 20, 340, 760) +
      moralHtml(TI, '最悪のミスでも被害が小さく済むようにツールを設計する'),
    steps: [
      { line: [0], say: 'これは<b>非難しない</b>ポストモーテムです。誰かを責めるのではなく、被害を許したシステムの条件を探します。10:02、Ken は運用エージェントにいつもの片付けを頼みます。', run: function (a) {
        TI.paint(a, 'n'); tiLine(a, 1, -1);
        TI.note(a, 'n', 'gray', '依頼自体は妥当でした。問題は、妥当な依頼がなぜこれほどの被害を生んだかです。');
      }, wait: 3600 },
      { line: [5, 6, 7], say: '10:03、エージェントは唯一のデータベースツール <code>run_sql</code> を使い、<code>LIKE \'%test%\'</code> の DELETE を書きます。このツールの既定の接続先は<b>本番</b>です。', run: function (a) {
        TI.paint(a, 'sql n'); tiLine(a, 2, 1);
        TI.note(a, 'n', 'red', '止めるものは何もありませんでした。ツールはどんな SQL も受け付け、背後のアカウントはどこにでも書き込めました。');
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'パターンに一致したのは <b>' + TI_ALL.toLocaleString('en-US') + '</b> 件。テストアカウントは ' + TI_TEST + ' 件だけで、 ' + TI_REAL.toLocaleString('en-US') + ' 件は実在の顧客で、<i>contest-mail</i> のようにアドレスに「test」を含んでいました。', run: function (a) {
        TI.paint(a, 'sql imp n'); tiLine(a, 2, 1);
        TI.note(a, 'n', 'red', '小さな言葉のずれ（「テストアカウント」）が広いパターンになり、広いパターンが大量削除になりました。');
      }, wait: 4000 },
      { line: [9], say: 'サポートが 10:41 にログイン失敗に気づき、11:05 にインシデントを宣言し、13:15 までにアカウントを復旧しました。影響時間は <b>' + TI_HM + '</b> です。', run: function (a) {
        TI.paint(a, 'imp n ' + seq('t', 5).join(' ')); tiLine(a, 5, -1);
        TI.note(a, 'n', 'amber', '検知まで ' + (tiMin(TI_T[2][0]) - tiMin(TI_T[1][0])) + ' 分かかり、しかも顧客からの報告でした。異常な削除へのアラートはありませんでした。');
      }, wait: 3800 },
      { line: [5, 6], say: 'なぜ起きたのか。寄与要因は 5 つあり、どれも「モデルが間違えた」ではありません。モデルは間違えるものです。システムがその間違いを障害にしてしまいました。', run: function (a) {
        TI.paint(a, 'why n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'amber', '変えられるものにたどり着くまで「何がこれを可能にしたか」を何度も問います。');
      }, wait: 4000 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 22, 24], say: '対策 1: 生の SQL を<b>狭いツール</b>に置き換えます。本番を拒否し、テストアカウントでない id を拒否し、一度に ' + TI_MAX + ' 件を超える削除も拒否します。', run: function (a) {
        TI.paint(a, 'why fix1 n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'green', 'インシデントのデータで試すと、新しいツールは本番への呼び出しも ' + TI_REAL.toLocaleString('en-US') + ' 件の実在アドレスも拒否します。');
      }, wait: 4000 },
      { line: [18, 19, 20, 23], say: '対策 2: 削除はまず<b>ドライラン</b>から始め、本当の削除には正確な件数を示した Ken の<b>承認</b>が必要です: ' + TI_TEST + ' 件（staging）。', run: function (a) {
        TI.paint(a, 'why fix1 fix2 n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'green', '60 件ほどのつもりなのに件数が ' + TI_ALL.toLocaleString('en-US') + ' 件と出たら、そこで止めます。');
      }, wait: 3800 },
      { line: [0], say: '対策 3: 下にも層を重ねます。エージェントは本番では<b>読み取り専用</b>ロール、大量削除は<b>アラート</b>を出し、すべての呼び出しが<b>監査ログ</b>に残ります。', run: function (a) {
        TI.paint(a, 'why fix1 fix2 fix3 n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'purple', 'どの層も、単独でこのインシデントを止めるか短くできました。');
      }, wait: 3800 },
      { line: [10, 11, 12], say: 'プロンプトを良くしても効果は少しです。ツール・権限・承認を良くすると、起こりうる失敗そのものが変わります。', run: function (a) {
        TI.paint(a, 'fix1 fix2 fix3 moral'); tiLine(a, 0, -1);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'company-data': {
      facts: [
        ['データ分類', '公開・社内・機密・極秘（または自社の分類）'],
        ['参照専用ビュー', '必要な列だけを持ち、書き込みできないデータベースビュー'],
        ['ユーザーとして動く', 'サーバーがすべてのクエリに、依頼したユーザー本人の権限を適用する'],
        ['マスキング', '電話番号や住所などの項目を、サーバーから出る前に隠すか短くする'],
        ['監査ログ', '誰がどのツールをどの引数で呼び、どれだけ返ったか']
      ],
      pitfalls: [
        '全ユーザーで共有する、何でも読める 1 つのサービスアカウント。',
        '用途がないのに「後で使うかも」と極秘データを接続すること。',
        '監査ログに個人データをそのまま記録すること。'
      ],
      uses: [
        'マニュアル、配送データ、絞り込んだ CRM を使う社員向けアシスタント。',
        'レビューのたびにデータソースを 1 つずつ足す段階的な展開。'
      ],
      interview: [
        { q: 'CRM を社内 AI アシスタントに安全につなぐには？', a: 'データを分類し、ログイン中のユーザーとしてその権限で動く読み取り専用サーバーを公開し、アシスタントに不要な項目をマスクし、すべての呼び出しを記録し、広く展開する前に少人数で試行します。' },
        { q: '強力なサービスアカウント 1 つではなく、ユーザーとして動くのはなぜ？', a: '本人が見られないデータをアシスタントが見せることがなくなり、監査ログにすべてのクエリの本当の利用者が残るからです。' }
      ]
    },
    'tool-descriptions': {
      facts: [
        ['モデルが見るもの', 'ツール名、説明、入力スキーマ。コードは見ない'],
        ['名前の付け方', 'verb_noun、具体的、ツール同士で重ならない'],
        ['説明', '何をするか、何を返すか、いつ使い、いつ使わないか'],
        ['パラメーターの説明', 'すべての項目に形式・単位・例'],
        ['ツール選択の評価', '正しいツールのラベル付きの実際の依頼。変更のたびに採点する']
      ],
      pitfalls: [
        'query、run、do_action のような汎用的な名前。',
        '重なり合うツールを何十個も 1 つの一覧に並べること。長く似た一覧からはモデルがうまく選べません。',
        '評価を再実行せずに説明を変えること。'
      ],
      uses: [
        'モデルを変えずにアシスタントの精度を上げる。',
        'サードパーティの MCP サーバーを接続する前にレビューする。'
      ],
      interview: [
        { q: 'モデルが間違ったツールを呼び続けます。まず何を確認しますか？', a: 'モデルが見るツール名と説明です。具体的で重ならず、ユーザーの言葉で書かれ、いつ使うかの案内があるか。そのうえで小さなラベル付き評価セットを作り、改善を測ります。' },
        { q: 'ツールの説明が良いかどうかはどう測りますか？', a: '期待するツールと引数のラベルを付けた現実的な依頼のセットを自動で採点し、ツールやモデルが変わるたびに再実行します。' }
      ]
    },
    'tool-incident': {
      facts: [
        ['非難しないポストモーテム', '責める人ではなく、被害を許したシステムの条件を見つける'],
        ['寄与要因', 'たいてい複数: 広いツール、広い権限、危険な既定値、欠けたチェック'],
        ['狭いツール', '仕事は 1 つ、コードで固い制限（環境、id の形式、最大件数）'],
        ['ドライラン', '実行する前に、何が起きるかを件数付きで示す'],
        ['多層防御', '独立した複数の層: ツールの制限、権限、承認、アラート、監査']
      ],
      pitfalls: [
        'プロンプトを直して終わりにすること。',
        '「柔軟だから」とエージェントに生の SQL やシェルを渡すこと。',
        '本番を指す既定値。'
      ],
      uses: [
        '本番アクセスを与える前にエージェントのツールをレビューする。',
        '具体的なツールと権限の変更につながるポストモーテムを書く。'
      ],
      interview: [
        { q: 'エージェントが本番データを削除しました。ポストモーテムで何に注目しますか？', a: 'タイムラインと影響、次にそれを可能にした条件: ツールの範囲、認証情報、既定値、ドライランと承認の欠如、検知時間。対策はツールを狭め、権限を絞り、承認とアラートを加えることです。' },
        { q: 'モデルに「もっと注意して」と伝えるだけではだめなのはなぜ？', a: 'プロンプトは確率を下げますが、限界は決めません。ツールと権限の固い制限があれば、モデルや人が間違えても最悪の結果は小さく済みます。' }
      ]
    }
  });
})();
