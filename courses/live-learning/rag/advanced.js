/* RAG & Knowledge Systems track — advanced lessons: metadata filters & freshness, knowledge graphs (GraphRAG),
 * RAG over PDFs / tables / images, long context vs RAG.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (with checks that throw if they drift),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture.
 * CSS: advanced.css (every class and element id is prefixed rg3-). Practice: practice-advanced.js. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, W = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pad = function (s, n) { s = String(s); while (s.length < n) s += ' '; return s; };
  var f2 = function (v) { return v.toFixed(2); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. Metadata, filters & freshness ======================= */
  /* sim is stored in hundredths (integers); age is months since the chunk was last updated */
  var MF = [
    { id: 'refund-us', tx: 'Refunds within 14 days', rg: 'US', age: 3, sim: 91 },
    { id: 'refund-us-faq', tx: 'Refund in 14 days, keep the receipt', rg: 'US', age: 8, sim: 90 },
    { id: 'refund-eu-2023', tx: 'Refunds within 14 days', rg: 'EU', age: 36, sim: 89 },
    { id: 'refund-eu-2026', tx: 'Refunds within 30 days', rg: 'EU', age: 2, sim: 86 },
    { id: 'shipping-eu', tx: 'Shipping takes 3–5 days', rg: 'EU', age: 5, sim: 52 },
    { id: 'warranty', tx: '1-year warranty on all items', rg: 'ALL', age: 10, sim: 48 }
  ];
  var MF_K = 3, MF_HALF = 12, MF_WS = 0.8, MF_WF = 0.2, MF_USER = 'EU';
  var mfOk = function (i) { return MF[i].rg === MF_USER || MF[i].rg === 'ALL'; };
  var mfBySim = function (list) { return list.slice().sort(function (x, y) { return MF[y].sim - MF[x].sim; }); };
  MF.forEach(function (c) { c.fresh = Math.pow(0.5, c.age / MF_HALF); c.score = MF_WS * c.sim / 100 + MF_WF * c.fresh; });
  var MF_ALL = mfBySim(range(MF.length)).slice(0, MF_K);          /* plain vector search */
  var MF_POST = MF_ALL.filter(mfOk);                                /* filter after search */
  var MF_POOL = range(MF.length).filter(mfOk);                      /* filter before search */
  var MF_TOP = mfBySim(MF_POOL).slice(0, MF_K);
  var MF_RANK = MF_TOP.slice().sort(function (x, y) { return MF[y].score - MF[x].score; });
  if (MF_ALL.join() !== '0,1,2' || MF_POST.join() !== '2' || MF_POOL.join() !== '2,3,4,5' || MF_TOP.join() !== '2,3,4' ||
      MF_RANK.join() !== '3,2,4' || MF_RANK.map(function (i) { return f2(MF[i].score); }).join() !== '0.87,0.74,0.57') throw new Error('metadata: data');
  var mfS = function (i) { return f2(MF[i].sim / 100); };

  var mfRow = function (i) {
    var c = MF[i], p = 'rg3-mf-r' + i;
    return I(p, 30, 72 + i * 32,
      '<span class="rg3-c-id">' + c.id + '</span><span class="rg3-c-tx" id="' + p + 't">' + c.tx + '</span>' +
      '<span class="rg3-c-rg hidden" id="' + p + 'g">' + c.rg + '</span><span class="rg3-c-ag hidden" id="' + p + 'a">' + c.age + ' mo</span>' +
      '<b class="rg3-c-n" id="' + p + 's">–</b><b class="rg3-c-n" id="' + p + 'f">–</b>',
      { w: 540, h: 28, cls: 'rg3-mr gray hidden' });
  };
  var mfRows = ids('rg3-mf-r', MF.length);
  var mfPanel = function (a, list, vals, status) {
    range(MF_K).forEach(function (k) {
      if (k < list.length) { a.show('rg3-mf-p' + k); a.set('rg3-mf-p' + k, '<b>' + vals[k] + '</b> ' + MF[list[k]].id); }
      else a.hide('rg3-mf-p' + k);
    });
    a.set('rg3-mf-ps', status);
  };
  var mfAns = function (a, html, t) { a.show('rg3-mf-ans'); a.set('rg3-mf-ans', html); tone(a, 'rg3-mf-ans', t); };

  S.push({
    level: 'adv', id: 'metadata-filters', title: 'Metadata, Filters & Freshness', pillar: 'Filtering', file: 'filtered_search.py',
    tag: 'Store <b>metadata</b> with every chunk, <b>filter</b> on it before ranking, and give newer chunks a <b>freshness</b> boost.',
    code: [
      'def llm(prompt): return "<answer>"            # stand-in model call',
      'def sim(q, c): return c["sim"]                 # toy cosine similarity',
      '',
      'CHUNKS = [  # metadata is saved with each chunk at index time'
    ].concat(MF.map(function (c, i) {
      return '    {"id": ' + pad('"' + c.id + '",', 17) + ' "region": ' + pad('"' + c.rg + '",', 7) + ' "age": ' + pad(c.age + ',', 4) +
        ' "sim": ' + mfS(i) + '},';
    }), [
      ']   # age = months since the chunk was last updated',
      '',
      'def search(q, user, k=' + MF_K + ', half_life=' + MF_HALF + '):',
      '    pool = [c for c in CHUNKS if c["region"] in (user["region"], "ALL")]',
      '    top = sorted(pool, key=lambda c: sim(q, c), reverse=True)[:k]',
      '    def score(c):',
      '        fresh = 0.5 ** (c["age"] / half_life)   # 1.0 now, 0.5 after a year',
      '        return ' + MF_WS + ' * sim(q, c) + ' + MF_WF + ' * fresh',
      '    return sorted(top, key=score, reverse=True)',
      '',
      'hits = search("How long is the refund window?", {"region": "' + MF_USER + '"})',
      'answer = llm(f"Answer only from these chunks: {hits}")',
      '# ' + MF_RANK.map(function (i) { return MF[i].id + ' ' + f2(MF[i].score); }).join(' · ')
    ]).join('\n'),
    html:
      I('rg3-mf-q', 30, 14, 'customer in <b>' + MF_USER + '</b> asks: <b>“How long is the refund window?”</b>', { cls: 'chip amber hidden' }) +
      I('rg3-mf-h', 30, 50, '<span class="rg3-c-id">chunk</span><span class="rg3-c-tx">text</span><span class="rg3-c-rg">region</span>' +
        '<span class="rg3-c-ag">age</span><b class="rg3-c-n">sim</b><b class="rg3-c-n">score</b>', { w: 540, h: 20, cls: 'rg3-mr rg3-mh hidden' }) +
      range(MF.length).map(mfRow).join('') +
      I('rg3-mf-pan', 590, 50, '<div class="hd">sent to the LLM</div>' +
        range(MF_K).map(function (k) { return '<div class="rg3-ln rg3-pl hidden" id="rg3-mf-p' + k + '"></div>'; }).join('') +
        '<div class="rg3-st" id="rg3-mf-ps">waiting</div>' +
        '<div class="rg3-ans gray hidden" id="rg3-mf-ans"></div>', { w: 180, h: 214, cls: 'card purple rg3-card hidden' }) +
      I('rg3-mf-f', 30, 280, '<b>score</b> = ' + MF_WS + ' × similarity + ' + MF_WF + ' × freshness · freshness = 0.5<sup>age / ' + MF_HALF +
        ' months</sup> → 1.0 today, 0.5 after a year', { w: 740, cls: 'rg3-note blue rg3-center hidden' }) +
      I('rg3-mf-note', 30, 326, 'Know a page was <b>replaced</b>? Delete it or mark it <b>archived</b> when you index — decay is for when you can’t tell. ' +
        'Other useful metadata: <b>access group</b>, doc type, language, product version.', { w: 740, cls: 'rg3-note amber hidden' }) +
      moral('rg3-mf-moral', 400, 'Filter by who and where first, then prefer what is fresh'),
    steps: [
      { line: 20, say: 'An <b>EU</b> customer asks about refunds. The index holds six chunks — some for the US, some old, some current.', run: function (a) {
        a.show('rg3-mf-q rg3-mf-h rg3-mf-pan');
        a.show(mfRows);
      }, wait: 2800 },
      { line: [1, 14], say: 'Plain vector search ranks by <b>similarity only</b>. The top 3 are two US chunks and an old EU one, so the model answers <b>“14 days”</b> — wrong for this customer.', run: function (a) {
        MF.forEach(function (c, i) { a.set('rg3-mf-r' + i + 's', mfS(i)); });
        tone(a, mfRows, 'gray'); tone(a, MF_ALL.map(function (i) { return 'rg3-mf-r' + i; }), 'blue');
        mfPanel(a, MF_ALL, MF_ALL.map(mfS), 'top ' + MF_K + ' by similarity');
        mfAns(a, '“14 days” ✗', 'red');
      }, wait: 3400 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10], say: 'The fix starts at index time: save <b>metadata</b> with every chunk — here the <b>region</b> and how many <b>months</b> since it was updated.', run: function (a) {
        a.show(ids('rg3-mf-r', MF.length).map(function (p) { return p + 'g'; }).concat(ids('rg3-mf-r', MF.length).map(function (p) { return p + 'a'; })));
      }, wait: 3000 },
      { line: 13, say: 'Filtering <b>after</b> the search is a trap: both US chunks drop out and only <b>' + MF_POST.length + ' of ' + MF_K + '</b> is left — the old 2023 one.', run: function (a) {
        MF_ALL.forEach(function (i) { if (MF_POST.indexOf(i) < 0) { a.add('rg3-mf-r' + i, 'dim'); tone(a, 'rg3-mf-r' + i, 'red'); } });
        mfPanel(a, MF_POST, MF_POST.map(mfS), 'post-filter: ' + MF_POST.length + ' of ' + MF_K + ' left');
        mfAns(a, '“14 days” ✗ (old)', 'red');
      }, wait: 3200 },
      { line: [13, 14], say: 'Filter <b>before</b> ranking instead: search only the ' + MF_POOL.length + ' chunks for EU or ALL. The top 3 is full again.', run: function (a) {
        tone(a, mfRows, 'gray');
        range(MF.length).forEach(function (i) { if (!mfOk(i)) a.add('rg3-mf-r' + i, 'dim'); });
        tone(a, MF_TOP.map(function (i) { return 'rg3-mf-r' + i; }), 'blue');
        mfPanel(a, MF_TOP, MF_TOP.map(mfS), 'pre-filter: searched ' + MF_POOL.length + ' of ' + MF.length);
        mfAns(a, '“14 days” ✗ (old)', 'amber');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'But the 2023 chunk still wins on similarity. Add <b>freshness</b>: it halves every ' + MF_HALF + ' months, and it counts for ' +
        (MF_WF * 100) + '% of the score.', run: function (a) {
        a.show('rg3-mf-f');
        MF_TOP.forEach(function (i) { a.set('rg3-mf-r' + i + 'f', f2(MF[i].score)); });
      }, wait: 3400 },
      { line: 18, say: 'Re-sort by score. The 2026 chunk (' + MF[3].age + ' months old) now leads with <b>' + f2(MF[3].score) + '</b>; the 2023 one (' + MF[2].age +
        ' months) falls to <b>' + f2(MF[2].score) + '</b>.', run: function (a) {
        tone(a, 'rg3-mf-r' + MF_RANK[0], 'green'); tone(a, 'rg3-mf-r' + MF_RANK[1], 'amber');
        mfPanel(a, MF_RANK, MF_RANK.map(function (i) { return f2(MF[i].score); }), 'ranked by score');
        a.add('rg3-mf-r' + MF_RANK[0], 'glow');
      }, wait: 3200 },
      { line: [20, 21], say: 'The model gets the right chunk first and answers <b>“30 days”</b>, citing <b>' + MF[MF_RANK[0]].id + '</b>.', run: function (a) {
        a.rm('rg3-mf-r' + MF_RANK[0], 'glow');
        mfAns(a, '“30 days” ✓ <i>[' + MF[MF_RANK[0]].id + ']</i>', 'green');
        a.add('rg3-mf-ans', 'glow');
      }, wait: 3000 },
      { line: [3, 13], say: 'Freshness is a soft hint. If you <b>know</b> a page was replaced, remove or archive it at index time. The same filters also enforce <b>who may see</b> what.', run: function (a) {
        a.rm('rg3-mf-ans', 'glow');
        a.show('rg3-mf-note');
      }, wait: 3400 },
      { line: [13, 16], say: 'Filter by who and where first, then prefer what is fresh.', run: function (a) {
        a.show('rg3-mf-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Knowledge graphs & GraphRAG ======================= */
  var GR_N = ['Billing', 'Team Atlas', 'Mina Sato', 'Invoices', 'Refunds', 'Tokyo'];
  var GR_P = [[440, 112], [590, 112], [735, 112], [440, 226], [590, 226], [735, 226]];
  var GR_C = [
    { tx: 'Billing is owned by Team Atlas.', sim: 82 },
    { tx: 'Team Atlas is led by Mina Sato.', sim: 31 },
    { tx: 'Billing sends invoices on the 1st.', sim: 78 },
    { tx: 'Team Atlas also owns Refunds.', sim: 29 },
    { tx: 'Mina Sato is based in Tokyo.', sim: 12 }
  ];
  /* (subject, relation, object, source chunk) — node indexes */
  var GR_T = [[0, 'owned by', 1, 0], [1, 'led by', 2, 1], [0, 'sends', 3, 2], [1, 'owns', 4, 3], [2, 'based in', 5, 4]];
  var GR_START = 0, GR_HOPS = 2, GR_VK = 2;
  var GR_HOP = [], GR_FACTS = [];
  (function () {
    var frontier = [GR_START];
    for (var h = 0; h < GR_HOPS; h++) {
      var step = range(GR_T.length).filter(function (k) { return frontier.indexOf(GR_T[k][0]) >= 0; });
      GR_FACTS = GR_FACTS.concat(step);
      frontier = step.map(function (k) { return GR_T[k][2]; });
      GR_HOP.push({ facts: step, nodes: frontier });
    }
  })();
  var GR_SRC = GR_FACTS.map(function (k) { return GR_T[k][3]; }).sort();
  var GR_VEC = range(GR_C.length).sort(function (x, y) { return GR_C[y].sim - GR_C[x].sim; }).slice(0, GR_VK);
  var GR_PATH = [0, 1];                                  /* facts on the answer path: owned by → led by */
  if (GR_HOP[0].nodes.join() !== '1,3' || GR_HOP[1].nodes.join() !== '2,4' || GR_FACTS.join() !== '0,2,1,3' || GR_SRC.join() !== '0,1,2,3' ||
      GR_VEC.join() !== '0,2' || GR_VEC.indexOf(1) >= 0 || GR_FACTS.indexOf(4) >= 0) throw new Error('graph: data');
  var grQ = function (s) { return '"' + s + '"'; };

  var grEdge = function (t, k) {
    var p = GR_P[t[0]], q = GR_P[t[2]];
    return p[1] === q[1] ? W('rg3-gr-e' + k, 'M' + (p[0] + 44) + ',' + p[1] + ' L' + (q[0] - 46) + ',' + q[1], { cls: 'rg3-wire' })
      : W('rg3-gr-e' + k, 'M' + p[0] + ',' + (p[1] + 16) + ' L' + q[0] + ',' + (q[1] - 18), { cls: 'rg3-wire' });
  };
  var grLabel = function (t, k) {
    var p = GR_P[t[0]], q = GR_P[t[2]];
    return p[1] === q[1] ? I('rg3-gr-l' + k, (p[0] + q[0]) / 2 - 31, p[1] - 27, t[1], { w: 62, cls: 'rg3-elab rg3-center hidden' })
      : p[0] > 700 ? I('rg3-gr-l' + k, p[0] - 69, (p[1] + q[1]) / 2 - 9, t[1], { w: 62, cls: 'rg3-elab rg3-right hidden' })
      : I('rg3-gr-l' + k, p[0] + 7, (p[1] + q[1]) / 2 - 9, t[1], { cls: 'rg3-elab hidden' });
  };
  var grNodes = ids('rg3-gr-n', GR_N.length), grEdges = ids('rg3-gr-e', GR_T.length), grRows = ids('rg3-gr-c', GR_C.length);
  var grLit = function (a, upto) {          /* colour the walk up to hop `upto` (0 = start only) */
    tone(a, grNodes, 'gray'); tone(a, grEdges, '');
    tone(a, 'rg3-gr-n' + GR_START, 'amber');
    for (var h = 0; h < upto; h++) {
      tone(a, GR_HOP[h].nodes.map(function (n) { return 'rg3-gr-n' + n; }), 'green');
      tone(a, GR_HOP[h].facts.map(function (k) { return 'rg3-gr-e' + k; }), 'green');
    }
  };

  S.push({
    level: 'adv', id: 'graph-rag', title: 'Knowledge Graphs & GraphRAG', pillar: 'GraphRAG', file: 'graph_rag.py',
    tag: 'Turn chunks into <b>facts</b> (entity → relation → entity), then <b>walk the links</b> to answer questions that need several hops.',
    code: [
      'def llm(prompt): return "<answer>"              # stand-in model call',
      '',
      '# index time: the model reads each chunk and pulls out facts',
      '# (subject, relation, object, chunk id)'
    ].concat(GR_T.map(function (t, k) {
      return (k ? '           ' : 'TRIPLES = [') + '(' + grQ(GR_N[t[0]]) + ', ' + grQ(t[1]) + ', ' + grQ(GR_N[t[2]]) + ', ' + t[3] + ')' +
        (k === GR_T.length - 1 ? ']' : ',');
    }), [
      '',
      'def graph_search(entity, hops=' + GR_HOPS + '):',
      '    found, frontier = [], [entity]',
      '    for _ in range(hops):                       # breadth-first walk',
      '        step = [t for t in TRIPLES if t[0] in frontier]',
      '        found, frontier = found + step, [t[2] for t in step]',
      '    return found',
      '',
      'q = "Who leads the team that owns the Billing service?"',
      '# vector search alone: top-' + GR_VK + ' = ' + GR_VEC.map(function (i) { return 'c' + i; }).join(', ') + ' -> the leader is missing',
      'facts = graph_search(' + grQ(GR_N[GR_START]) + ')               # entity found in the question',
      'sources = sorted({t[3] for t in facts})        # cite chunks [' + GR_SRC.join(', ') + ']',
      'answer = llm(f"Facts: {facts}\\nSources: {sources}\\nQ: {q}")',
      '# -> "Mina Sato leads Team Atlas, which owns Billing [c0][c1]"'
    ]).join('\n'),
    html:
      I('rg3-gr-reg', 370, 52, '<span class="region-l">knowledge graph</span>', { w: 410, h: 218, cls: 'region hidden' }) +
      svg(GR_T.map(grEdge).join('')) +
      I('rg3-gr-q', 30, 14, 'question: <b>“Who leads the team that owns the Billing service?”</b>', { cls: 'chip amber hidden' }) +
      GR_C.map(function (c, i) {
        return I('rg3-gr-c' + i, 30, 56 + i * 43, '<b class="rg3-cid">c' + i + '</b><span class="rg3-c-tx">' + c.tx + '</span><b class="rg3-c-n" id="rg3-gr-c' + i + 's">–</b>',
          { w: 322, h: 36, cls: 'rg3-mr gray hidden' });
      }).join('') +
      GR_T.map(grLabel).join('') +
      GR_N.map(function (n, i) { return I('rg3-gr-n' + i, GR_P[i][0] - 44, GR_P[i][1] - 16, n, { w: 88, h: 32, cls: 'rg3-node gray hidden' }); }).join('') +
      I('rg3-gr-stat', 560, 246, GR_N.length + ' entities · ' + GR_T.length + ' relations', { w: 210, cls: 'rg3-st rg3-right hidden' }) +
      I('rg3-gr-v', 30, 284, '<div class="hd">vector search only</div><div class="rg3-ln" id="rg3-gr-vt"></div>', { w: 360, h: 58, cls: 'card gray rg3-card hidden' }) +
      I('rg3-gr-g', 410, 284, '<div class="hd">graph search</div><div class="rg3-ln" id="rg3-gr-gt"></div>', { w: 360, h: 58, cls: 'card gray rg3-card hidden' }) +
      I('rg3-gr-note', 30, 352, '<b>Global questions</b> (“What are the main themes?”): GraphRAG groups the graph into <b>communities</b> and writes a summary for each, ahead of time.',
        { w: 740, cls: 'rg3-note purple hidden' }) +
      moral('rg3-gr-moral', 402, 'Vectors find similar text; graphs follow the links between facts'),
    steps: [
      { line: 17, say: 'The question needs <b>two facts</b>: who owns Billing, and who leads that team. They sit in <b>different chunks</b>.', run: function (a) {
        a.show('rg3-gr-q'); a.show(grRows);
      }, wait: 2800 },
      { line: 18, say: 'Vector search picks the chunks most <b>like the question</b>: c0 and c2. c1 names the leader but never says “Billing”, so it scores only <b>' + f2(GR_C[1].sim / 100) + '</b>.', run: function (a) {
        GR_C.forEach(function (c, i) { a.set('rg3-gr-c' + i + 's', f2(c.sim / 100)); });
        tone(a, grRows, 'gray'); tone(a, GR_VEC.map(function (i) { return 'rg3-gr-c' + i; }), 'blue');
        a.show('rg3-gr-v'); tone(a, 'rg3-gr-v', 'red');
        a.set('rg3-gr-vt', 'c0 + c2 → “Team Atlas owns Billing… <b>leader unknown</b>” ✗');
      }, wait: 3600 },
      { line: [2, 3, 4, 5, 6, 7, 8], say: 'At index time, a model reads every chunk and writes its <b>facts</b> as triples. Together they form a <b>graph</b>: ' + GR_N.length +
        ' entities, ' + GR_T.length + ' relations.', run: function (a) {
        tone(a, grRows, 'gray');
        a.show('rg3-gr-reg rg3-gr-stat');
        a.show(grNodes); a.show(ids('rg3-gr-l', GR_T.length)); a.draw(grEdges);
        tone(a, grNodes, 'gray'); tone(a, grEdges, '');
      }, wait: 3400 },
      { line: 19, say: 'At query time, find the <b>entity</b> named in the question — <b>Billing</b> — and start the walk there.', run: function (a) {
        grLit(a, 0);
        a.add('rg3-gr-n' + GR_START, 'glow');
      }, wait: 2800 },
      { line: [12, 13, 14], say: '<b>Hop 1</b>: follow every link out of Billing. It is owned by <b>Team Atlas</b> and sends <b>Invoices</b>.', run: function (a) {
        a.rm('rg3-gr-n' + GR_START, 'glow');
        grLit(a, 1);
      }, wait: 3000 },
      { line: [12, 13, 14], say: '<b>Hop 2</b>: follow the links out of those. Team Atlas is led by <b>Mina Sato</b> and owns <b>Refunds</b>. Tokyo is 3 hops away, so it is left out.', run: function (a) {
        grLit(a, 2);
      }, wait: 3200 },
      { line: 20, say: 'Each fact remembers its <b>source chunk</b>, so the walk also gives the chunks to cite: ' + GR_SRC.map(function (i) { return 'c' + i; }).join(', ') +
        '. The path Billing → Team Atlas → Mina Sato answers the question.', run: function (a) {
        tone(a, grRows, 'gray');
        tone(a, GR_SRC.map(function (i) { return 'rg3-gr-c' + i; }), 'green');
        GR_PATH.forEach(function (k) { a.add('rg3-gr-n' + GR_T[k][2], 'glow'); });
      }, wait: 3400 },
      { line: [21, 22], say: 'The model gets the facts plus their sources and answers: <b>Mina Sato</b>, citing c0 and c1.', run: function (a) {
        GR_PATH.forEach(function (k) { a.rm('rg3-gr-n' + GR_T[k][2], 'glow'); });
        a.show('rg3-gr-g'); tone(a, 'rg3-gr-g', 'green');
        a.set('rg3-gr-gt', '“<b>Mina Sato</b> leads Team Atlas” <i>[c0][c1]</i> ✓');
      }, wait: 3200 },
      { line: [2, 3], say: 'Graphs also help with <b>global</b> questions, through community summaries. The price: a model call per chunk at index time, and entity names must be matched carefully.', run: function (a) {
        a.show('rg3-gr-note');
      }, wait: 3600 },
      { line: [10, 19], say: 'Vectors find similar text; graphs follow the links between facts.', run: function (a) {
        a.show('rg3-gr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. RAG over PDFs, tables & images ======================= */
  var TP_HEAD = 'Q2 results', TP_TEXT = 'Sales grew in North and West.';
  var TP_TB = [['Region', 'Q1', 'Q2'], ['North', 120, 140], ['South', 95, 80], ['West', 60, 75]];
  var TP_ONL = [40, 50], TP_PAGE = 3, TP_CUT = 12, TP_ROW = 2;          /* online sales Q1 → Q2; asked row = South */
  var TP_WORDS = [TP_HEAD, TP_TEXT].concat(TP_TB.map(function (r) { return r.join(' '); })).join(' ').split(' ');
  var TP_NAIVE = [];
  for (var tw = 0; tw < TP_WORDS.length; tw += TP_CUT) TP_NAIVE.push(TP_WORDS.slice(tw, tw + TP_CUT).join(' '));
  var TP_ROWS = TP_TB.slice(1).map(function (r) { return r.map(function (v, j) { return TP_TB[0][j] + ': ' + v; }).join(' | '); });
  var TP_UP = Math.round(100 * (TP_ONL[1] - TP_ONL[0]) / TP_ONL[0]);
  var TP_TOT = sum(TP_TB.slice(1).map(function (r) { return r[2]; }));
  var TP_HIT = TP_NAIVE.findIndex(function (c) { return c.indexOf(TP_TB[TP_ROW][0]) >= 0; });
  if (TP_WORDS.length !== 20 || TP_NAIVE.length !== 2 || TP_HIT !== 1 || TP_NAIVE[1] !== '120 140 South 95 80 West 60 75' ||
      TP_ROWS[1] !== 'Region: South | Q1: 95 | Q2: 80' || TP_UP !== 25 || TP_TOT !== 295) throw new Error('tables: data');
  var TP_CAP = 'Bar chart: online sales ' + TP_ONL[0] + ' → ' + TP_ONL[1] + ' (+' + TP_UP + '%)';
  var TP_KIND = ['heading', 'text', 'table', 'figure'], TP_KT = ['gray', 'blue', 'purple', 'amber'];
  /* layout-aware chunks: heading, text, one per table row, the figure caption */
  var TP_LC = [{ k: 0, t: TP_HEAD }, { k: 1, t: TP_TEXT }].concat(TP_ROWS.map(function (r) { return { k: 2, t: r }; }), [{ k: 3, t: TP_CAP }]);
  var TP_LROW = 2 + (TP_ROW - 1);                                       /* index of the South row chunk */

  var tpBlk = function (k, inner) {
    return '<div class="rg3-blk" id="rg3-tp-b' + k + '"><i class="rg3-btag ' + TP_KT[k] + ' hidden" id="rg3-tp-t' + k + '">' + TP_KIND[k] + '</i>' + inner + '</div>';
  };
  var tpTable = '<table class="rg3-tbl">' + TP_TB.map(function (r, i) {
    return '<tr>' + r.map(function (v) { return i ? '<td>' + v + '</td>' : '<th>' + v + '</th>'; }).join('') + '</tr>';
  }).join('') + '</table>';
  var tpFig = '<div class="rg3-fig">' + TP_ONL.map(function (v, i) {
    return '<span><i style="height:' + Math.round(36 * v / TP_ONL[1]) + 'px"></i><small>Q' + (i + 1) + '</small></span>';
  }).join('') + '<em>online sales</em></div>';
  var tpQA = function (r, q) {
    var p = 'rg3-tp-a' + r;
    return I(p, 30, 292 + r * 36, '<span class="rg3-qq">' + q + '</span><span class="rg3-qa hidden" id="' + p + 'n"></span><span class="rg3-qa hidden" id="' + p + 'g"></span>',
      { w: 740, h: 30, cls: 'rg3-qrow gray hidden' });
  };
  var tpBlocks = ids('rg3-tp-b', 4), tpTags = ids('rg3-tp-t', 4);

  S.push({
    level: 'adv', id: 'tables-pdfs', title: 'RAG over PDFs, Tables & Images', pillar: 'Documents', file: 'parse_pdf.py',
    tag: 'Plain text extraction breaks tables and drops images. <b>Parse the layout</b>: keep headers with every row, and turn figures into <b>captions</b>.',
    code: [
      'def llm(prompt): return "<answer>"               # stand-in model call',
      'def caption(img): return "<chart description>"   # stand-in vision model',
      '',
      '# naive: all text in one string, cut every ' + TP_CUT + ' words -> tables lose headers',
      '# layout-aware parser: typed blocks from page ' + TP_PAGE,
      'PAGE = [("heading", "' + TP_HEAD + '"),',
      '        ("text", "' + TP_TEXT + '"),',
      '        ("table", [' + TP_TB.slice(0, 2).map(function (r) { return '[' + r.map(function (v) { return typeof v === 'number' ? v : '"' + v + '"'; }).join(', ') + ']'; }).join(', ') + ',',
      '                   ' + TP_TB.slice(2).map(function (r) { return '["' + r[0] + '", ' + r[1] + ', ' + r[2] + ']'; }).join(', ') + ']),',
      '        ("figure", "fig2.png")]',
      '',
      'def to_chunks(blocks, page=' + TP_PAGE + '):',
      '    out = []',
      '    for kind, body in blocks:',
      '        if kind == "table":                       # one chunk per row,',
      '            head = body[0]                        # header in every row',
      '            for row in body[1:]:',
      '                cells = [f"{h}: {v}" for h, v in zip(head, row)]',
      '                out.append((kind, " | ".join(cells), page))',
      '        elif kind == "figure":                    # image -> caption text',
      '            out.append((kind, caption(body), page))',
      '        else:',
      '            out.append((kind, body, page))',
      '    return out',
      '# ("table", "' + TP_ROWS[TP_ROW - 1] + '", ' + TP_PAGE + ')'
    ].join('\n'),
    html:
      I('rg3-tp-pdf', 30, 14, '<div class="hd">report.pdf · page ' + TP_PAGE + '</div>' +
        tpBlk(0, '<b class="rg3-pdh">' + TP_HEAD + '</b>') + tpBlk(1, '<span class="rg3-pdt">' + TP_TEXT + '</span>') + tpBlk(2, tpTable) + tpBlk(3, tpFig),
        { w: 236, h: 266, cls: 'card gray rg3-card rg3-pdf hidden' }) +
      I('rg3-tp-nv', 284, 14, '<div class="hd">plain text, ' + TP_CUT + ' words</div>' +
        TP_NAIVE.map(function (c, i) { return '<div class="rg3-nc hidden" id="rg3-tp-n' + i + '"><b>n' + i + '</b> ' + c + '</div>'; }).join('') +
        '<div class="rg3-nc rg3-none hidden" id="rg3-tp-nf"><b>figure</b> (no text found)</div>', { w: 226, h: 266, cls: 'card blue rg3-card hidden' }) +
      I('rg3-tp-lv', 526, 14, '<div class="hd">layout-aware chunks</div>' +
        TP_LC.map(function (c, i) { return '<div class="rg3-lc ' + TP_KT[c.k] + ' hidden" id="rg3-tp-r' + i + '">' + c.t + '</div>'; }).join(''),
        { w: 230, h: 266, cls: 'card green rg3-card hidden' }) +
      tpQA(0, 'What was South’s Q2 revenue?') + tpQA(1, 'How did online sales change?') +
      I('rg3-tp-note', 30, 366, 'Need a total? Q2 = ' + TP_TB.slice(1).map(function (r) { return r[2]; }).join(' + ') + ' = <b>' + TP_TOT +
        '</b>. Compute it in code from the stored table — don’t ask the model to add.', { w: 740, cls: 'rg3-note amber rg3-center hidden' }) +
      moral('rg3-tp-moral', 404, 'Parse the layout: whole tables with headers, captions for images'),
    steps: [
      { line: [4, 5, 6, 7, 8, 9], say: 'A PDF page from a sales report: a heading, a sentence, a <b>table</b> and a <b>chart</b>. A user asks about one number in the table.', run: function (a) {
        a.show('rg3-tp-pdf rg3-tp-a0');
      }, wait: 2800 },
      { line: 3, say: 'The naive way: pull out the plain text and cut every ' + TP_CUT + ' words. The table is flattened into a line of numbers, split across chunks, and the chart gives <b>no text at all</b>.', run: function (a) {
        a.show('rg3-tp-nv'); a.show(ids('rg3-tp-n', TP_NAIVE.length)); a.show('rg3-tp-nf');
      }, wait: 3600 },
      { line: 3, say: 'Search finds n1 because it says “South”. But it has <b>no header</b>: is 95 or 80 the Q2 figure? The model guesses <b>95</b>.', run: function (a) {
        a.add('rg3-tp-n' + TP_HIT, 'rg3-bad');
        a.show('rg3-tp-a0n'); a.set('rg3-tp-a0n', 'naive: “' + TP_TB[TP_ROW][1] + '” ✗'); tone(a, 'rg3-tp-a0n', 'red');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 9], say: 'A <b>layout-aware parser</b> reads the page as typed blocks — heading, text, table, figure — and keeps the page number.', run: function (a) {
        tpBlocks.forEach(function (id, k) { a.add(id, 'on'); tone(a, id, TP_KT[k]); });
        a.show(tpTags);
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: 'Tables become <b>one chunk per row</b>, with the header repeated in each: “' + TP_ROWS[TP_ROW - 1] + '”. Every chunk now makes sense alone.', run: function (a) {
        a.show('rg3-tp-lv'); a.show(ids('rg3-tp-r', 2 + TP_ROWS.length));
      }, wait: 3400 },
      { line: [18, 24], say: 'The same question now hits the South row and the answer is <b>' + TP_TB[TP_ROW][2] + '</b>, with a citation to page ' + TP_PAGE + '.', run: function (a) {
        a.add('rg3-tp-r' + TP_LROW, 'glow');
        a.show('rg3-tp-a0g'); a.set('rg3-tp-a0g', 'layout-aware: “' + TP_TB[TP_ROW][2] + '” <i>[p.' + TP_PAGE + ', table]</i> ✓'); tone(a, 'rg3-tp-a0g', 'green');
      }, wait: 3000 },
      { line: [1, 19, 20], say: 'The chart has no text, so a <b>vision model</b> writes a caption. The caption is embedded; the image link is kept for the answer.', run: function (a) {
        a.rm('rg3-tp-r' + TP_LROW, 'glow');
        a.show('rg3-tp-r' + (TP_LC.length - 1));
        a.add('rg3-tp-r' + (TP_LC.length - 1), 'glow');
      }, wait: 3200 },
      { line: [19, 20], say: 'A question about the chart: naive chunks have nothing to find. The caption answers it: <b>+' + TP_UP + '%</b> (' + TP_ONL[0] + ' → ' + TP_ONL[1] + ').', run: function (a) {
        a.rm('rg3-tp-r' + (TP_LC.length - 1), 'glow');
        a.show('rg3-tp-a1 rg3-tp-a1n rg3-tp-a1g');
        a.set('rg3-tp-a1n', 'naive: nothing found ✗'); tone(a, 'rg3-tp-a1n', 'red');
        a.set('rg3-tp-a1g', 'layout-aware: “+' + TP_UP + '%” <i>[p.' + TP_PAGE + ', figure]</i> ✓'); tone(a, 'rg3-tp-a1g', 'green');
      }, wait: 3200 },
      { line: [7, 8], say: 'For sums and comparisons, keep the table as <b>data</b> too, and do the maths in code: Q2 total = <b>' + TP_TOT + '</b>.', run: function (a) {
        a.show('rg3-tp-note');
      }, wait: 3200 },
      { line: [14, 19], say: 'Parse the layout: whole tables with headers, captions for images.', run: function (a) {
        a.show('rg3-tp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Long context vs RAG ======================= */
  var LC_WIN = 200000, LC_CENTS_PER_M = 300, LC_SPEED = 20000, LC_K = 5, LC_CHUNK = 600;
  var LC_RAG = LC_K * LC_CHUNK;
  var LC_CASES = [
    { key: 'contract review', name: 'Contract review', tokens: 60000, q: 10 },
    { key: 'contract helpdesk', name: 'Contract help desk', tokens: 60000, q: 1000 },
    { key: 'company wiki', name: 'Company wiki', tokens: 3600000, q: 1000 }
  ];
  var lcPlan = function (c) { return c.tokens > LC_WIN ? 'rag' : c.q > 100 ? 'rag' : 'long'; };
  var lcCents = function (tok, q) { return tok * q * LC_CENTS_PER_M / 1000000; };
  var money = function (cents) { return '$' + (cents / 100).toFixed(2); };
  var secs = function (tok) { return (tok / LC_SPEED).toFixed(2) + ' s'; };
  var lcK = function (t) { return t >= 1000000 ? (t / 1000000).toFixed(1) + 'M' : (t / 1000) + 'k'; };
  LC_CASES.forEach(function (c) {
    c.fits = c.tokens <= LC_WIN; c.mode = lcPlan(c);
    c.long = lcCents(c.tokens, c.q); c.rag = lcCents(LC_RAG, c.q);
  });
  var LC_FILL = LC_CASES[0].tokens / LC_WIN, LC_OVER = LC_CASES[2].tokens / LC_WIN;
  var LC_SAVE = LC_CASES[1].long / LC_CASES[1].rag;
  if (LC_CASES.map(function (c) { return c.mode; }).join() !== 'long,rag,rag' || money(LC_CASES[0].long) !== '$1.80' || money(LC_CASES[0].rag) !== '$0.09' ||
      money(LC_CASES[1].long) !== '$180.00' || money(LC_CASES[1].rag) !== '$9.00' || money(LC_CASES[2].rag) !== '$9.00' ||
      secs(LC_CASES[0].tokens) !== '3.00 s' || secs(LC_RAG) !== '0.15 s' || LC_FILL !== 0.3 || LC_OVER !== 18 || LC_SAVE !== 20) throw new Error('long-context: data');
  var MODE_LBL = { long: 'long context', rag: 'RAG' };

  var lcBar = function (r, c) {
    var p = 'rg3-lc-b' + r;
    return I(p, 30, 52 + r * 38, '<span class="rg3-bl">' + c.name + ' · <b>' + lcK(c.tokens) + '</b></span>' +
      '<span class="rg3-win"><i id="' + p + 'f"></i>' + (r ? '' : '<em class="rg3-needle hidden" id="rg3-lc-nd" style="left:' + pct(LC_FILL / 2) + '"></em>') + '</span>' +
      '<b class="rg3-bv" id="' + p + 'v">–</b>', { w: 740, h: 30, cls: 'rg3-brow gray hidden' });
  };
  var lcCard = function (i) {
    var c = LC_CASES[i], p = 'rg3-lc-c' + i;
    return I(p, 30 + i * 254, 136, '<div class="hd">' + c.name + '</div>' +
      '<div class="rg3-st">' + lcK(c.tokens) + ' tokens · ' + c.q.toLocaleString('en-US') + ' questions</div>' +
      '<div class="rg3-cr" id="' + p + 'l"><span>long context</span><b>' + (c.fits ? money(c.long) + ' · ' + secs(c.tokens) : 'does not fit') + '</b></div>' +
      '<div class="rg3-cr" id="' + p + 'r"><span>RAG (top ' + LC_K + ')</span><b>' + money(c.rag) + ' · ' + secs(LC_RAG) + '</b></div>' +
      '<div class="rg3-verd" id="' + p + 'v">→ ' + MODE_LBL[c.mode] + '</div>', { w: 232, h: 150, cls: 'card gray rg3-card hidden' });
  };
  var lcPick = function (a, i) {
    var c = LC_CASES[i], p = 'rg3-lc-c' + i;
    a.show(p);
    tone(a, p, c.mode === 'long' ? 'blue' : 'purple');
    tone(a, p + 'l', c.mode === 'long' ? 'green' : c.fits ? 'amber' : 'red');
    tone(a, p + 'r', c.mode === 'rag' ? 'green' : 'gray');
  };

  S.push({
    level: 'adv', id: 'long-context-vs-rag', title: 'Long Context vs RAG', pillar: 'Trade-offs', file: 'long_or_rag.py',
    tag: 'If it fits and you ask rarely, <b>read it all</b>. If it is big, busy or changing, <b>retrieve</b>. Count tokens, money and seconds.',
    code: [
      'WINDOW = ' + (LC_WIN / 1000) + '_000              # tokens the model can read in one call',
      'PRICE = ' + (LC_CENTS_PER_M / 100) + ' / 1_000_000         # toy price: $' + (LC_CENTS_PER_M / 100) + ' per 1M input tokens',
      'SPEED = ' + (LC_SPEED / 1000) + '_000                # toy reading speed: tokens per second',
      '',
      'def llm(prompt): return "<answer>"          # stand-in model call',
      '',
      'def plan(corpus, questions, k=' + LC_K + ', chunk=' + LC_CHUNK + '):',
      '    if corpus > WINDOW:',
      '        return "rag", k * chunk             # does not fit: retrieve',
      '    if questions > 100:',
      '        return "rag", k * chunk             # re-reading it all costs too much',
      '    return "long", corpus                   # fits and rare: read it all',
      ''
    ].concat(LC_CASES.map(function (c, i) {
      var t = c.tokens.toLocaleString('en-US').replace(/,/g, '_'), qq = c.q.toLocaleString('en-US').replace(/,/g, '_');
      return (i ? '         ' : 'CASES = {') + pad('"' + c.key + '":', 20) + ' (' + t + ', ' + qq + ')' + (i === LC_CASES.length - 1 ? '}' : ',') +
        (i ? '' : '   # (tokens, questions)');
    }), [
      '',
      'for name, (corpus, questions) in CASES.items():',
      '    mode, per_q = plan(corpus, questions)',
      '    cost = per_q * questions * PRICE',
      '    print(name, mode, f"${cost:.2f}", f"{per_q / SPEED:.2f} s")'
    ], LC_CASES.map(function (c) {
      return '# ' + c.key + ' ' + c.mode + ' ' + money(c.mode === 'long' ? c.long : c.rag) + ' ' + secs(c.mode === 'long' ? c.tokens : LC_RAG);
    })).join('\n'),
    html:
      I('rg3-lc-chip', 30, 14, 'context window <b>' + lcK(LC_WIN) + '</b> tokens · toy price <b>$' + (LC_CENTS_PER_M / 100) + ' / 1M</b> · toy speed <b>' +
        lcK(LC_SPEED) + ' tokens/s</b>', { cls: 'chip amber hidden' }) +
      lcBar(0, LC_CASES[0]) + lcBar(1, LC_CASES[2]) +
      range(LC_CASES.length).map(lcCard).join('') +
      I('rg3-lc-n1', 30, 298, '<span id="rg3-lc-n1t"></span>', { w: 740, cls: 'rg3-note blue hidden' }) +
      I('rg3-lc-n2', 30, 346, '<b>Mix them:</b> retrieve generously (top 20, whole sections) into a large window, and <b>cache</b> a long fixed prefix you send again and again.',
        { w: 740, cls: 'rg3-note purple hidden' }) +
      moral('rg3-lc-moral', 402, 'Small and rare → read it all; big, busy or changing → retrieve'),
    steps: [
      { line: 0, say: 'A model can read up to <b>' + lcK(LC_WIN) + ' tokens</b> in one call. Why not skip retrieval and send everything?', run: function (a) {
        a.show('rg3-lc-chip rg3-lc-b0 rg3-lc-b1');
      }, wait: 2800 },
      { line: [11, 13], say: 'One 60-page contract is <b>' + lcK(LC_CASES[0].tokens) + ' tokens</b>: ' + Math.round(LC_FILL * 100) + '% of the window. It fits.', run: function (a) {
        a.css('rg3-lc-b0f', 'width', pct(LC_FILL)); a.set('rg3-lc-b0v', 'fits · ' + Math.round(LC_FILL * 100) + '%'); tone(a, 'rg3-lc-b0', 'green');
      }, wait: 2800 },
      { line: 11, say: 'Long context shines on <b>whole-document</b> tasks: summarise it, cross-check two clauses. No chunking, no retrieval misses.', run: function (a) {
        a.show('rg3-lc-n1');
        a.text('rg3-lc-n1t', '<b>Long context:</b> sees everything at once — best for summaries and cross-checks inside one document.');
      }, wait: 3200 },
      { line: 11, say: 'But a fact deep in the <b>middle</b> of a long prompt is easier to miss, and every token you send costs money and adds wait.', run: function (a) {
        a.show('rg3-lc-nd');
        a.set('rg3-lc-n1t', '<b>Long context:</b> sees everything, but facts <b>in the middle</b> are easier to miss, and every token adds cost and wait.');
      }, wait: 3200 },
      { line: [7, 8, 15], say: 'The company wiki is <b>' + lcK(LC_CASES[2].tokens) + ' tokens</b> — ' + LC_OVER + '× the window. It cannot fit, so we must retrieve.', run: function (a) {
        a.css('rg3-lc-b1f', 'width', '100%'); a.set('rg3-lc-b1v', LC_OVER + '× too big'); tone(a, 'rg3-lc-b1', 'red');
      }, wait: 3000 },
      { line: [11, 17, 18, 19, 20, 21], say: 'Case 1: a lawyer asks <b>' + LC_CASES[0].q + ' questions</b> about the contract. Long context costs ' + money(LC_CASES[0].long) +
        ' in total — cheap, and it sees every clause. Read it all.', run: function (a) {
        lcPick(a, 0);
      }, wait: 3400 },
      { line: [9, 10, 22], say: 'Case 2: a help desk asks <b>' + LC_CASES[1].q.toLocaleString('en-US') + '</b> questions about the same contract. Re-reading it each time costs <b>' +
        money(LC_CASES[1].long) + '</b>; RAG costs <b>' + money(LC_CASES[1].rag) + '</b> — ' + LC_SAVE + '× cheaper and ' + LC_SAVE + '× faster.', run: function (a) {
        lcPick(a, 1);
      }, wait: 3600 },
      { line: [7, 8, 23], say: 'Case 3: the wiki does not fit at all. RAG reads only ' + LC_K + ' × ' + LC_CHUNK + ' = <b>' + lcK(LC_RAG) + ' tokens</b> per question. It also brings freshness, access control and citations.', run: function (a) {
        lcPick(a, 2);
      }, wait: 3400 },
      { line: [6, 8], say: 'It is not either-or: retrieve <b>more and bigger</b> pieces into a large window, and <b>cache</b> a long prefix that you reuse.', run: function (a) {
        a.show('rg3-lc-n2');
      }, wait: 3200 },
      { line: [6, 7, 9, 11], say: 'Small and rare: read it all. Big, busy or changing: retrieve.', run: function (a) {
        a.show('rg3-lc-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'metadata-filters': {
      facts: [
        ['Metadata', 'Fields saved with each chunk at index time: source, region, date, version, language, access group'],
        ['Pre-filter', 'Apply the filter inside the search, so the top k is chosen only from allowed chunks'],
        ['Post-filter', 'Filter the top k after the search — simple, but it can leave few or no results'],
        ['Freshness', 'A score boost that fades with age, e.g. halves every 12 months; a soft hint, not a rule']
      ],
      pitfalls: [
        'Filtering after the search with a small k, so most results are thrown away.',
        'Keeping replaced pages in the index and hoping the freshness boost hides them — archive or delete them instead.',
        'Too strong a freshness weight: a brand-new but off-topic chunk beats the right older one.',
        'Free-text metadata (“Europe”, “EU”, “eu-west”) that never matches the filter. Use fixed values.'
      ],
      uses: [
        'Region- or product-specific help centres, where the same question has different answers.',
        'Access control: each user searches only the chunks their groups may read.',
        'News, policies and release notes, where the newest version should usually win.'
      ],
      interview: [
        { q: 'Pre-filter or post-filter — which do you prefer and why?', a: 'Pre-filter, when the index supports it: the top k is drawn only from allowed chunks, so you never end up with too few results. Post-filtering needs a much larger k to be safe.' },
        { q: 'How would you add freshness to ranking?', a: 'Blend similarity with a decay score, such as 0.5 to the power of age over a half-life, and tune the weight on a test set. For known replacements, archive the old document instead.' },
        { q: 'Where does metadata come from?', a: 'From the source system (author, dates, permissions), from the file (title, headings, page) and sometimes from a model that tags topic or language at index time.' }
      ]
    },

    'graph-rag': {
      facts: [
        ['Triple', 'One fact: subject → relation → object, e.g. Billing → owned by → Team Atlas'],
        ['Knowledge graph', 'Entities as nodes and relations as edges, each edge linked to its source chunk'],
        ['Multi-hop', 'Answering by following several links, e.g. service → team → leader'],
        ['Community summaries', 'Groups of closely linked entities, each with a pre-written summary, for “big picture” questions']
      ],
      pitfalls: [
        'The same entity under different names (“Team Atlas”, “Atlas team”) becomes two nodes — normalise names when you extract.',
        'Extraction costs a model call per chunk, and every document update means re-extracting.',
        'Walking too many hops pulls in a huge, noisy neighbourhood. Limit hops and relation types.',
        'Using a graph where plain vector search already works — simple fact lookups rarely need it.'
      ],
      uses: [
        'Org charts, ownership and dependency questions: who owns what, what breaks if X goes down.',
        'Research across many reports: people, companies and products linked by events.',
        'Summaries of a whole collection: main themes, recurring issues.'
      ],
      interview: [
        { q: 'Why can vector search miss a multi-hop answer?', a: 'Each chunk is scored by how similar it is to the question. A chunk with the second fact may not share any words or meaning with the question, so it never reaches the top k.' },
        { q: 'How is a knowledge graph built for RAG?', a: 'A model reads each chunk and extracts entities and relations as triples; names are normalised and each triple keeps a link to its source chunk for citations.' },
        { q: 'Would you combine graph and vector search?', a: 'Yes, often: vector search finds entry points and relevant text, and the graph expands along relations; the results are merged before the model answers.' }
      ]
    },

    'tables-pdfs': {
      facts: [
        ['Layout-aware parsing', 'Reads a page as typed blocks — headings, paragraphs, tables, figures — with page numbers'],
        ['Row chunks', 'Each table row becomes a chunk with the header repeated, so it makes sense on its own'],
        ['Captions', 'A vision model describes charts and images in text; the caption is embedded, the image is kept'],
        ['Structured copy', 'Keep tables as data too, so totals and filters are computed in code']
      ],
      pitfalls: [
        'Fixed-size chunks that cut a table in half and separate numbers from their headers.',
        'Scanned PDFs with no text layer — they need OCR first, or search finds nothing.',
        'Multi-column pages read straight across, mixing sentences from two columns.',
        'Letting the model add up or compare many numbers instead of computing them from the table.'
      ],
      uses: [
        'Financial and sales reports with many tables.',
        'Product manuals with diagrams and spec sheets.',
        'Research papers and slide decks full of charts.'
      ],
      interview: [
        { q: 'How would you chunk a large table?', a: 'One chunk per row (or a few rows) with the header and table title repeated, plus a short summary chunk for the whole table. Keep the table as structured data for exact queries.' },
        { q: 'How do you make images searchable?', a: 'Generate a text caption or description with a vision model, embed that text, and keep a link to the image so it can be shown or re-checked.' },
        { q: 'Why keep page numbers?', a: 'For citations: users can open the exact page and check the answer, and you can show the source table or figure next to it.' }
      ]
    },

    'long-context-vs-rag': {
      facts: [
        ['Context window', 'The most tokens a model can read in one call, prompt and documents together'],
        ['Long context', 'Send the whole document; best when it fits and questions need the full picture'],
        ['RAG', 'Send only the top-k chunks; best for large, changing or access-controlled knowledge and many questions'],
        ['Cost', 'Input tokens are paid on every call, so cost grows with document size × number of questions']
      ],
      pitfalls: [
        'Filling the window just because you can: more tokens mean more cost, more wait and more distraction.',
        'Facts in the middle of very long prompts are easier to miss — test with questions about the middle.',
        'Using RAG for a task that needs the whole document, such as “summarise this contract”.',
        'Forgetting that a long fixed prefix can be cached, which changes the cost picture.'
      ],
      uses: [
        'Long context: reviewing one contract, one codebase file set, or one long report.',
        'RAG: help desks, company wikis, product catalogues and anything that changes daily.',
        'Hybrid: retrieve whole sections, then let a large window read them together.'
      ],
      interview: [
        { q: 'Models now have huge context windows. Is RAG dead?', a: 'No. Most knowledge bases are still far bigger than any window, and re-reading everything for every question is slow and costly. RAG also adds freshness, access control and citations.' },
        { q: 'How would you decide between them for a new project?', a: 'Measure the corpus size, the number of questions and how often the data changes; estimate tokens, cost and latency for both, then test answer quality on real questions.' },
        { q: 'What is “lost in the middle”?', a: 'Models tend to use information at the start and end of a long prompt better than information in the middle, so long inputs can hide key facts.' }
      ]
    }
  });
})();
