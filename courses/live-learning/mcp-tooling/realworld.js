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
    ['Website FAQ', 'public', 'green', 'connect', 1],
    ['Shipping manuals (wiki)', 'internal', 'blue', 'connect', 1],
    ['Delivery tracking DB', 'internal', 'blue', 'read-only view', 1],
    ['Customer records (CRM)', 'confidential', 'amber', 'per user, masked', 1],
    ['Sales forecasts', 'confidential', 'amber', 'later', 0],
    ['HR files and salaries', 'restricted', 'red', 'not connected', 0]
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
    level: 'pro', id: 'company-data', title: 'Connecting Company Data Safely', pillar: 'Data', file: 'company_data.py',
    tag: 'Hoshi Logistics wants its staff assistant to use company data. Don’t connect everything: <b>classify</b> each source, give the assistant <b>read-only views</b>, act <b>as the user</b>, <b>mask</b> personal fields and <b>log</b> every call.',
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
      CD.I('hd', 20, 10, '<div class="tmcptooling-row tmcptooling-head"><span class="g">data source</span><span style="width:96px">class</span><span style="width:118px;text-align:right">phase 1</span></div>', { w: 470, cls: 'hidden' }) +
      CD_SRC.map(function (s, k) {
        return CD.I('s' + k, 20, 38 + k * 46, '<span class="g">' + s[0] + '</span><span style="width:96px"><span class="tmcptooling-tag hidden" id="' + CD.id('s' + k + 'k') + '">' + s[1] + '</span></span>' +
          '<span class="tmcptooling-mono" style="width:118px;text-align:right" id="' + CD.id('s' + k + 'v') + '">…</span>', { w: 470, h: 40, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      CD.I('view', 510, 14, '<div class="hd">Read-only view</div><div class="tmcptooling-sm">tracking_view: shipment, status, ETA. No addresses, no write access.</div>', { w: 270, cls: 'card blue tmcptooling-w hidden' }) +
      CD.I('rows', 510, 100, '<div class="hd">Acts as the user</div><div class="tmcptooling-sm">CRM has <b>' + CD_CRM.toLocaleString('en-US') + '</b> customers; an Osaka branch user sees <b>' + CD_OSAKA + '</b>.</div>', { w: 270, cls: 'card green tmcptooling-w hidden' }) +
      CD.I('mask', 510, 186, '<div class="hd">Masked fields</div><div class="tmcptooling-sm tmcptooling-mono">phone 090-****-5678</div>', { w: 270, cls: 'card amber tmcptooling-w hidden' }) +
      CD.I('audit', 510, 258, '<div class="hd">Audit log</div><div class="tmcptooling-sm tmcptooling-mono">u-117 · crm_search · 1 row</div>', { w: 270, cls: 'card purple tmcptooling-w hidden' }) +
      CD.I('plan', 510, 14, '<div class="hd">Rollout</div><div class="tmcptooling-sm">Pilot: <b>' + CD_PILOT + '</b> staff in one branch for <b>' + CD_WEEKS + '</b> weeks. Review the audit log weekly, then add sources one at a time.</div>', { w: 270, cls: 'card green tmcptooling-w hidden' }) +
      noteHtml(CD, 'n', 20, 330, 760) +
      moralHtml(CD, 'Connect the least data that answers the question, as the person asking'),
    steps: [
      { line: [0, 1], say: 'Hoshi Logistics in Tokyo wants its staff assistant to answer questions from company data. The first request is “connect everything”: <b>six</b> sources.', run: function (a) {
        CD.paint(a, 'hd n ' + CD_ROWS); cdRows(a, false, false, -1);
        CD.note(a, 'n', 'gray', 'Every source you connect is something a confused or tricked agent can read, and possibly leak.');
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5, 6, 7], say: 'Start by <b>classifying</b> each source: public, internal, confidential, restricted. Use the company’s existing data classes; don’t invent new ones.', run: function (a) {
        CD.paint(a, 'hd n ' + CD_ROWS); cdRows(a, true, false, -1);
        CD.note(a, 'n', 'blue', 'Ask the data owners. They know what is in each system better than the AI team does.');
      }, wait: 3600 },
      { line: [8, 9, 10, 11, 12, 27], say: 'Decide per source. HR files and salaries stay out: the assistant does not need them. Sales forecasts wait. Phase 1 connects <b>' + CD_PHASE1 + ' of ' + CD_SRC.length + '</b>.', run: function (a) {
        CD.paint(a, 'hd n ' + CD_ROWS); cdRows(a, true, true, -1);
        CD.note(a, 'n', 'amber', 'Personal data is also covered by privacy law (in Japan, the APPI). Check purpose and access with your legal team before connecting it.');
      }, wait: 4000 },
      { line: [4], say: 'The tracking database is reached through a <b>read-only view</b> with only the columns the assistant needs: no addresses, no writes.', run: function (a) {
        CD.paint(a, 'hd view n ' + CD_ROWS); cdRows(a, true, true, 2);
        CD.note(a, 'n', 'blue', 'A view limits the data at the source. A tool description that says “please don’t read addresses” does not.');
      }, wait: 3600 },
      { line: [20, 21, 22, 28, 29], say: 'The CRM server acts <b>as the user</b>: it receives who is asking and applies their normal permissions. An Osaka user sees ' + CD_OSAKA + ' customers, not all ' + CD_CRM.toLocaleString('en-US') + '.', run: function (a) {
        CD.paint(a, 'hd view rows n ' + CD_ROWS); cdRows(a, true, true, 3);
        CD.note(a, 'n', 'green', 'The assistant must never see more than the person using it could see without it.');
      }, wait: 3800 },
      { line: [13, 14, 25, 26], say: 'Fields the assistant does not need for its answers are <b>masked</b> before they leave the server, like the phone number.', run: function (a) {
        CD.paint(a, 'hd view rows mask n ' + CD_ROWS); cdRows(a, true, true, 3);
        CD.note(a, 'n', 'amber', 'Mask on the server. Once data reaches the model it can appear in any answer.');
      }, wait: 3400 },
      { line: [23, 24], say: 'Every call is <b>logged</b>: who, which tool, which arguments, how many rows. Without it you cannot answer “what did the assistant read?”', run: function (a) {
        CD.paint(a, 'hd view rows mask audit n ' + CD_ROWS); cdRows(a, true, true, 3);
        CD.note(a, 'n', 'purple', 'Log arguments and row counts, not the full personal data you just masked.');
      }, wait: 3600 },
      { line: [8, 9], say: 'Roll out small: a <b>' + CD_PILOT + '-person pilot</b> in one branch for ' + CD_WEEKS + ' weeks, a weekly look at the audit log, then the next source.', run: function (a) {
        CD.paint(a, 'hd plan n ' + CD_ROWS); cdRows(a, true, true, -1);
        CD.note(a, 'n', 'green', 'Japanese teams often prefer a careful, documented pilot (and a clear owner per source) before company-wide use. Plan for it.');
      }, wait: 3800 },
      { line: [10, 11, 12], say: 'Less data, the user’s own permissions, masked fields and a log: that is what “safe” means in practice.', run: function (a) {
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
    level: 'pro', id: 'tool-descriptions', title: 'Tool Descriptions Models Use Well', pillar: 'Design', file: 'tool_evals.py',
    tag: 'A model chooses tools from their <b>names, descriptions and schemas</b> only. Vague tools get picked at random; clear ones get picked right. Measure it with a small <b>eval set</b> of real requests.',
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
      TD.I('tools', 20, 14, '<div class="hd">Tools the model sees</div><div id="' + TD.id('tl') + '"></div>', { w: 330, cls: 'card hidden' }) +
      TD.I('sch', 20, 236, '<i>inputSchema · get_invoice</i>\n"number": {"type": "string",\n  "description": "Invoice number,\n   e.g. INV-88"}', { w: 330, cls: 'tmcptooling-msg blue hidden' }) +
      TD_EVAL.map(function (e, k) {
        return TD.I('e' + k, 370, 14 + k * 36, '<span class="g">' + e[0] + '</span><span class="tmcptooling-mono" style="width:150px;text-align:right" id="' + TD.id('e' + k + 'v') + '">…</span>', { w: 410, h: 31, cls: 'tmcptooling-row gray hidden' });
      }).join('') +
      TD.I('score', 370, 308, '<span class="tmcptooling-cnt">eval score: <b id="' + TD.id('sv') + '">–</b></span>', { w: 200, cls: 'hidden' }) +
      TD.I('rules', 20, 14, '<div class="hd">Checklist for every tool</div><div class="tmcptooling-sm">✓ verb_noun name that says what it does<br>✓ what it returns<br>✓ when to use it, and when <b>not</b> to<br>✓ every parameter: format, units, an example<br>✓ few tools that do not overlap<br>✓ errors that say how to fix the call</div>', { w: 330, cls: 'card green tmcptooling-w hidden' }) +
      noteHtml(TD, 'n', 20, 340, 760) +
      moralHtml(TD, 'Write tool descriptions for the model, then measure them like code'),
    steps: [
      { line: [1, 2, 3], say: 'Hoshi’s first assistant had three tools named <code>query</code>, <code>get_data</code> and <code>do_action</code>. They worked fine when the developers called them by hand.', run: function (a) {
        TD.paint(a, 'tools n'); tdTools(a, 'b'); tdEval(a, null);
        TD.note(a, 'n', 'gray', 'The model sees only the name, the description and the input schema. Nothing else about your code.');
      }, wait: 3400 },
      { line: [14, 15, 16, 17, 18, 19, 20, 21, 22], say: 'So build an <b>eval set</b>: eight real requests from support tickets, each with the tool that should answer it.', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'b'); tdEval(a, null);
        TD.note(a, 'n', 'blue', 'Real wording matters: customers say “where is my parcel”, not “query shipments”.');
      }, wait: 3400 },
      { line: [26, 27, 28, 29, 30, 31, 32, 33], say: 'With the vague tools the model has nothing to go on. It falls back to the first tool every time: <b>' + TD_HB + ' / ' + TD_EVAL.length + '</b> right, and only by luck.', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'b'); tdEval(a, 'b');
        TD.note(a, 'n', 'red', 'A wrong tool is worse than no tool: the model then explains a wrong result with confidence.');
      }, wait: 3800 },
      { line: [4, 5, 8, 10], say: 'Step 1: <b>rename</b>. A verb and a noun that say exactly what happens: <code>search_shipments</code>, <code>get_invoice</code>, <code>reschedule_delivery</code>.', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'n'); tdEval(a, null);
        TD.note(a, 'n', 'green', 'Names should not overlap. Two tools that could both “get data” will be confused.');
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: 'Step 2: <b>describe</b> what each tool does and what it returns, in the words users actually use.', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, null);
        TD.note(a, 'n', 'green', '“amount, due date and whether it is paid” tells the model this tool answers payment questions.');
      }, wait: 3400 },
      { line: [10, 11, 12], say: 'Step 3: say <b>when to use it, and when not</b>. Rescheduling changes things, so it says “use only when the customer asks to change the date”.', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, null);
        TD.note(a, 'n', 'amber', 'Limits written in the description help the model; limits written in code protect the system. Keep both.');
      }, wait: 3600 },
      { line: [8, 9], say: 'Step 4: describe every <b>parameter</b> in the schema, with the format and an example the model can copy.', run: function (a) {
        TD.paint(a, 'tools sch score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, null);
        TD.note(a, 'n', 'blue', 'Format plus example (“e.g. INV-88”) removes most wrong arguments.');
      }, wait: 3400 },
      { line: [30, 31, 32, 33], say: 'Run the same eval again: <b>' + TD_HA + ' / ' + TD_EVAL.length + '</b>. Keep the eval set in CI and rerun it whenever a tool or its description changes.', run: function (a) {
        TD.paint(a, 'tools score n ' + TD_ROWS); tdTools(a, 'a'); tdEval(a, 'a');
        TD.note(a, 'n', 'green', 'The stand-in model here matches words. A real model is smarter, but it fails the same way on vague tools.');
      }, wait: 3800 },
      { line: [0], say: 'The checklist the team now uses for every new tool:', run: function (a) {
        TD.paint(a, 'rules score moral ' + TD_ROWS); tdEval(a, 'a');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: the tool that did too much ======================= */
  var TI_TEST = 62, TI_REAL = 1178, TI_ALL = TI_TEST + TI_REAL, TI_MAX = 100;
  var TI_T = [['10:02', 'Ken asks the ops agent to “clean up the test accounts in staging”.'],
    ['10:03', 'Agent calls <code>run_sql</code> with a DELETE … LIKE \'%test%\'. Default connection: <b>production</b>.'],
    ['10:41', 'Support sees a spike in failed logins.'],
    ['11:05', 'Incident declared; the agent’s database access is revoked.'],
    ['13:15', 'Accounts restored from backup and checked.']];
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
  var TI_HM = Math.floor(TI_DUR / 60) + ' h ' + (TI_DUR % 60) + ' min';

  S.push({
    level: 'pro', id: 'tool-incident', title: 'Incident: The Tool That Did Too Much', pillar: 'Postmortem', file: 'postmortem.py',
    tag: 'A blameless postmortem at PaperKite: an ops agent with a raw <code>run_sql</code> tool deleted <b>' + TI_ALL.toLocaleString('en-US') + '</b> accounts, most of them real. The fix was not a better prompt but <b>narrower tools</b>, a <b>dry run</b> and <b>approval</b>.',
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
      TI.I('sql', 420, 14, '<i>tool call · run_sql</i>\nDELETE FROM accounts\nWHERE email LIKE \'%test%\'', { w: 360, cls: 'tmcptooling-msg red hidden' }) +
      TI.I('imp', 420, 104, '<div class="hd">Impact</div><div class="field"><i>accounts deleted</i><b>' + TI_ALL.toLocaleString('en-US') + '</b></div><div class="field"><i>real customers (e.g. contest-mail…)</i><b>' + TI_REAL.toLocaleString('en-US') + '</b></div><div class="field"><i>actual test accounts</i><b>' + TI_TEST + '</b></div><div class="field"><i>until restored</i><b>' + TI_HM + '</b></div>', { w: 360, cls: 'card red hidden' }) +
      TI.I('why', 20, 14, '<div class="hd">Why did it happen?</div><div class="tmcptooling-sm">1 · The tool accepted <b>any SQL</b>.<br>2 · The agent’s account could <b>write to production</b>.<br>3 · The default connection was <b>production</b>.<br>4 · No <b>dry run</b>, no <b>approval</b> for deletes.<br>5 · A vague pattern matched real e-mail addresses.</div>', { w: 380, cls: 'card amber tmcptooling-w hidden' }) +
      TI.I('fix1', 420, 14, '<div class="hd">Fix 1 · narrow tool</div><div class="tmcptooling-sm tmcptooling-mono">delete_test_accounts(env, ids)</div><div class="tmcptooling-sm">env only dev or staging · ids must be qa-test-… · at most ' + TI_MAX + '</div>', { w: 360, cls: 'card green tmcptooling-w hidden' }) +
      TI.I('fix2', 420, 130, '<div class="hd">Fix 2 · dry run + approval</div><div class="tmcptooling-sm">“Delete <b>' + TI_TEST + '</b> test accounts in <b>staging</b>?” Ken sees the count and list first.</div>', { w: 360, cls: 'card green tmcptooling-w hidden' }) +
      TI.I('fix3', 420, 230, '<div class="hd">Fix 3 · defence in depth</div><div class="tmcptooling-sm">Read-only production role for agents · alert on mass deletes · every call in the audit log</div>', { w: 360, cls: 'card green tmcptooling-w hidden' }) +
      noteHtml(TI, 'n', 20, 340, 760) +
      moralHtml(TI, 'Design tools so the worst possible mistake is small'),
    steps: [
      { line: [0], say: 'This is a <b>blameless</b> postmortem: we look for what in the system allowed the harm, not for someone to blame. At 10:02 Ken asks the ops agent for a routine clean-up.', run: function (a) {
        TI.paint(a, 'n'); tiLine(a, 1, -1);
        TI.note(a, 'n', 'gray', 'The request was reasonable. The question is why a reasonable request could cause so much damage.');
      }, wait: 3600 },
      { line: [5, 6, 7], say: 'At 10:03 the agent uses its only database tool, <code>run_sql</code>, and writes a DELETE with <code>LIKE \'%test%\'</code>. The tool’s default connection is <b>production</b>.', run: function (a) {
        TI.paint(a, 'sql n'); tiLine(a, 2, 1);
        TI.note(a, 'n', 'red', 'Nothing stopped it: the tool took any SQL, and the account behind it could write anywhere.');
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'The pattern matched <b>' + TI_ALL.toLocaleString('en-US') + '</b> accounts. Only ' + TI_TEST + ' were test accounts; ' + TI_REAL.toLocaleString('en-US') + ' real customers had “test” inside their address, like <i>contest-mail</i>.', run: function (a) {
        TI.paint(a, 'sql imp n'); tiLine(a, 2, 1);
        TI.note(a, 'n', 'red', 'A small wording gap (“test accounts”) became a broad pattern, and a broad pattern became a mass delete.');
      }, wait: 4000 },
      { line: [9], say: 'Support noticed failed logins at 10:41; the incident was declared at 11:05 and accounts were restored by 13:15: <b>' + TI_HM + '</b> of impact.', run: function (a) {
        TI.paint(a, 'imp n ' + seq('t', 5).join(' ')); tiLine(a, 5, -1);
        TI.note(a, 'n', 'amber', 'Detection took ' + (tiMin(TI_T[2][0]) - tiMin(TI_T[1][0])) + ' minutes and came from customers. There was no alert on unusual deletes.');
      }, wait: 3800 },
      { line: [5, 6], say: 'Why did it happen? Five contributing factors, and none of them is “the model made a mistake”. Models will make mistakes; the system let one become an outage.', run: function (a) {
        TI.paint(a, 'why n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'amber', 'Ask “what made this possible?” several times until you reach things you can change.');
      }, wait: 4000 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 22, 24], say: 'Fix 1: replace raw SQL with a <b>narrow tool</b>. It refuses production, refuses ids that are not test accounts and refuses more than ' + TI_MAX + ' at once.', run: function (a) {
        TI.paint(a, 'why fix1 n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'green', 'Run against the incident data, the new tool refuses both the production call and the ' + TI_REAL.toLocaleString('en-US') + ' real addresses.');
      }, wait: 4000 },
      { line: [18, 19, 20, 23], say: 'Fix 2: deletes start as a <b>dry run</b>, and the real delete needs Ken’s <b>approval</b> showing the exact count: ' + TI_TEST + ' accounts in staging.', run: function (a) {
        TI.paint(a, 'why fix1 fix2 n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'green', 'If the count says ' + TI_ALL.toLocaleString('en-US') + ' when you expected about 60, you stop.');
      }, wait: 3800 },
      { line: [0], say: 'Fix 3: layers underneath. Agents get a <b>read-only</b> role in production, mass deletes raise an <b>alert</b>, and every call is in the <b>audit log</b>.', run: function (a) {
        TI.paint(a, 'why fix1 fix2 fix3 n'); tiLine(a, 0, -1);
        TI.note(a, 'n', 'purple', 'Each layer would have stopped or shortened this incident on its own.');
      }, wait: 3800 },
      { line: [10, 11, 12], say: 'Better prompts help a little. Better tools, permissions and approvals change what can go wrong at all.', run: function (a) {
        TI.paint(a, 'fix1 fix2 fix3 moral'); tiLine(a, 0, -1);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'company-data': {
      facts: [
        ['Data classification', 'Public, internal, confidential, restricted (or your company’s own classes)'],
        ['Read-only view', 'A database view with only the needed columns and no write access'],
        ['Acting as the user', 'The server applies the requesting user’s own permissions to every query'],
        ['Masking', 'Hiding or shortening fields (phone, address) before they leave the server'],
        ['Audit log', 'Who called which tool with which arguments, and how much came back']
      ],
      pitfalls: [
        'One service account that can read everything, shared by all users.',
        'Connecting restricted data “for later” without a use case.',
        'Logging full personal data in the audit log.'
      ],
      uses: [
        'A staff assistant over manuals, tracking data and a filtered CRM.',
        'A phased rollout that adds one data source after each review.'
      ],
      interview: [
        { q: 'How would you connect a CRM to an internal AI assistant safely?', a: 'Classify the data, expose a read-only server that acts as the signed-in user with their permissions, mask fields the assistant does not need, log every call, and pilot with a small group before wider rollout.' },
        { q: 'Why act as the user instead of using one powerful service account?', a: 'So the assistant can never show someone data they could not see themselves, and the audit log shows the real person behind every query.' }
      ]
    },
    'tool-descriptions': {
      facts: [
        ['What the model sees', 'Tool name, description and input schema; not your code'],
        ['Naming', 'verb_noun, specific, no overlaps between tools'],
        ['Description', 'What it does, what it returns, when to use it and when not'],
        ['Parameter docs', 'Format, units and an example for every field'],
        ['Tool-selection eval', 'Real requests labelled with the right tool; score after every change']
      ],
      pitfalls: [
        'Generic names like query, run or do_action.',
        'Dozens of overlapping tools in one list; the model picks badly from long, similar lists.',
        'Changing a description without rerunning the eval.'
      ],
      uses: [
        'Improving an assistant’s accuracy without changing the model.',
        'Reviewing third-party MCP servers before connecting them.'
      ],
      interview: [
        { q: 'A model keeps calling the wrong tool. What do you check first?', a: 'The tool names and descriptions it sees: are they specific, non-overlapping and written in the users’ words, with when-to-use guidance? Then build a small labelled eval set to measure the fix.' },
        { q: 'How do you measure if a tool description is good?', a: 'With a set of realistic requests labelled with the expected tool and arguments, scored automatically, and rerun whenever tools or the model change.' }
      ]
    },
    'tool-incident': {
      facts: [
        ['Blameless postmortem', 'Find the system conditions that allowed harm, not a person to blame'],
        ['Contributing factors', 'Usually several: broad tools, broad permissions, risky defaults, missing checks'],
        ['Narrow tool', 'One job, hard limits in code (environment, id format, maximum count)'],
        ['Dry run', 'Show what would happen, with counts, before doing it'],
        ['Defence in depth', 'Several independent layers: tool limits, permissions, approval, alerts, audit']
      ],
      pitfalls: [
        'Fixing the prompt and calling it done.',
        'Giving agents raw SQL or shell access “because it is flexible”.',
        'Defaults that point at production.'
      ],
      uses: [
        'Reviewing agent tools before they get production access.',
        'Writing postmortems that produce concrete tool and permission changes.'
      ],
      interview: [
        { q: 'An agent deleted production data. What would your postmortem focus on?', a: 'The timeline and impact, then the conditions that made it possible: tool scope, credentials, defaults, missing dry run and approval, detection time. Actions would narrow the tool, restrict permissions, add approval and alerts.' },
        { q: 'Why not just tell the model to be more careful?', a: 'Prompts reduce the odds but do not set limits. Hard limits in tools and permissions make the worst outcome small even when the model or the person makes a mistake.' }
      ]
    }
  });
})();
