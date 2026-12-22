/* LLM track — real-world lessons B: cost & latency, RAG system design (CSS: realworld-b.css, rb-*)
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (and checked against the caption text),
 * and every step sets its end state explicitly so fast-forward (a.instant) lands on the same picture. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var commas = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var check = function (got, want, what) { if (got !== want) throw new Error('realworld-b: ' + what + ' = ' + got + ', expected ' + want); };

  var S = [];

  /* ======================= 1. Cost & latency ======================= */
  /* prices in units of 1e-8 $ per token  (= $ per 1M tokens × 100) — example numbers only */
  var CL_P = { large: { inp: 200, cached: 20, out: 1000 }, small: { inp: 20, cached: 2, out: 100 } };
  /* speeds in microseconds: base overhead, per fresh input token (prefill), per output token */
  var CL_V = { large: { base: 200000, pre: 150, tpot: 20000 }, small: { base: 100000, pre: 50, tpot: 8000 } };
  var CL_IN = 4000, CL_FIX = 3500, CL_OUT = 300, CL_EASY = 7;      /* 7 of 10 requests are easy */
  var clCost = function (m, cached) { var p = CL_P[m]; return (CL_IN - cached) * p.inp + cached * p.cached + CL_OUT * p.out; };
  var clLat = function (m, cached) {
    var v = CL_V[m], ttft = v.base + (CL_IN - cached) * v.pre;
    return { ttft: ttft, total: ttft + CL_OUT * v.tpot };
  };
  var CL = (function () {
    var base = clCost('large', 0), cache = clCost('large', CL_FIX), small = clCost('small', CL_FIX);
    var route = (CL_EASY * small + (10 - CL_EASY) * cache) / 10;
    var l0 = clLat('large', 0), l1 = clLat('large', CL_FIX), ls = clLat('small', CL_FIX);
    var l2 = {
      ttft: (CL_EASY * ls.ttft + (10 - CL_EASY) * l1.ttft) / 10,
      total: (CL_EASY * ls.total + (10 - CL_EASY) * l1.total) / 10
    };
    return { base: base, cache: cache, small: small, route: route, batch: route / 2, l0: l0, l1: l1, l2: l2 };
  })();
  var usd4 = function (u) { return '$' + (u / 1e8).toFixed(4); };                 /* per request */
  var per100k = function (u) { return '$' + commas(Math.round(u / 1000)); };      /* × 100,000 requests */
  var sec = function (us) { return (Math.round(us / 10000) / 100).toFixed(2) + ' s'; };
  var px = function (us) { return (us / 10000).toFixed(1) + 'px'; };                /* 100 px per second */
  check(usd4(CL.base), '$0.0110', 'baseline cost');
  check(per100k(CL.base), '$1,100', 'baseline per 100k');
  check(usd4(CL.cache), '$0.0047', 'cached cost');
  check(per100k(CL.cache), '$470', 'cached per 100k');
  check(usd4(CL.small), '$0.0005', 'small cost');
  check(usd4(CL.route), '$0.0017', 'routed cost');
  check(per100k(CL.route), '$174', 'routed per 100k');
  check(per100k(CL.batch), '$87', 'batch per 100k');
  check(sec(CL.l0.ttft) + ' ' + sec(CL.l0.total), '0.80 s 6.80 s', 'baseline latency');
  check(sec(CL.l1.ttft) + ' ' + sec(CL.l1.total), '0.28 s 6.28 s', 'cached latency');
  check(sec(CL.l2.ttft) + ' ' + sec(CL.l2.total), '0.17 s 3.65 s', 'routed latency');
  check(Math.round(100 * (1 - CL.route / CL.base)), 84, 'saving');

  var clTl = function (a, l, note) {
    a.css('cl-tf', 'width', px(l.ttft));
    a.css('cl-tg', 'width', px(l.total - l.ttft));
    a.text('cl-tlv', note);
  };
  var clRow = function (a, k, c, w) {
    a.show('cl-r' + k);
    a.set('cl-r' + k + 'c', usd4(c)); a.set('cl-r' + k + 'd', per100k(c)); a.set('cl-r' + k + 'w', w);
  };
  var clField = function (k, label) { return '<div class="field"><i id="cl-f' + k + 'i">' + label + '</i><b id="cl-f' + k + '">–</b></div>'; };
  var CL_ROWS = [
    ['baseline · large model', 'gray'],
    ['+ prompt caching', 'purple'],
    ['+ routing easy → small', 'blue'],
    ['+ streaming', 'green']
  ];
  var tw = function (n) { return (100 * n / (CL_IN + CL_OUT)).toFixed(1) + '%'; };

  S.push({
    level: 'pro', id: 'cost-latency', title: 'Cost & Latency', pillar: 'Production', file: 'costs.py',
    tag: 'Every request is paid <b>per token</b> and waited for <b>per token</b> — so caching, routing and streaming are the big levers.',
    code: [
      '# Example prices, $ per 1M tokens (made-up numbers)',
      'PRICE = {"large": {"in": 2.00, "cached": 0.20, "out": 10.00},',
      '         "small": {"in": 0.20, "cached": 0.02, "out": 1.00}}',
      'SPEED = {"large": {"base": 0.20, "prefill": 0.00015, "tpot": 0.020},',
      '         "small": {"base": 0.10, "prefill": 0.00005, "tpot": 0.008}}',
      '',
      'def cost(m, n_in, n_out, cached=0):',
      '    p = PRICE[m]',
      '    return ((n_in - cached) * p["in"] + cached * p["cached"]',
      '            + n_out * p["out"]) / 1_000_000',
      '',
      'def latency(m, n_in, n_out, cached=0):',
      '    s = SPEED[m]',
      '    ttft = s["base"] + (n_in - cached) * s["prefill"]',
      '    return ttft, ttft + n_out * s["tpot"]',
      '',
      '# one request: 4,000 tokens in (3,500 fixed prefix), 300 out',
      'cost("large", 4000, 300)               # $0.0110',
      'latency("large", 4000, 300)            # (0.80, 6.80) s',
      '',
      '# lever 1: prompt caching of the fixed prefix',
      'cost("large", 4000, 300, cached=3500)  # $0.0047',
      '',
      '# lever 2: route easy requests (70%) to the small model',
      'model = "small" if is_easy(req) else "large"',
      '',
      '# lever 3: stream to people, batch offline work',
      'for tok in llm(prompt, model=model, stream=True):',
      '    show(tok)                  # first word after ttft',
      'batch_submit(nightly_jobs)     # example: 50% off, done in hours'
    ].join('\n'),
    html: svg() +
      I('cl-req', 20, 12, '<div class="hd">one request · 4,300 tokens</div>' +
        '<div class="rb-tbar"><i id="cl-sp" class="rb-seg purple" style="width:' + tw(CL_FIX) + '"></i>' +
        '<i class="rb-seg blue" style="width:' + tw(CL_IN - CL_FIX) + '"></i>' +
        '<i class="rb-seg green" style="width:' + tw(CL_OUT) + '"></i></div>' +
        '<div class="field purple"><i><span class="rb-dot"></span><span id="cl-pl">fixed prefix (in)</span></i><b>3,500</b></div>' +
        '<div class="field blue"><i><span class="rb-dot"></span>question (in)</i><b>500</b></div>' +
        '<div class="field green"><i><span class="rb-dot"></span>answer (out)</i><b>300</b></div>', { w: 248, cls: 'card gray rb-cmp hidden' }) +
      I('cl-price', 282, 12, '<div class="hd">example $ per 1M tokens</div>' +
        '<div class="rb-pt"><span></span><i>input</i><i>cached</i><i>output</i>' +
        '<b>large</b><span>2.00</span><span>0.20</span><span>10.00</span>' +
        '<b>small</b><span>0.20</span><span>0.02</span><span>1.00</span></div>' +
        '<div class="rb-note">Made-up numbers for this lesson, not real quotes.</div>', { w: 238, cls: 'card amber rb-cmp hidden' }) +
      I('cl-cost', 532, 36, '<div class="hd">cost = tokens × price</div>' +
        clField(0, '4,000 in × 2.00') + clField(1, '0 cached × 0.20') + clField(2, '300 out × 10.00') +
        clField(3, 'total per request'), { w: 248, cls: 'card blue rb-cmp hidden' }) +
      I('cl-tlh', 20, 172, '<b>latency</b> = time to first token (TTFT) + output tokens × time per token', { cls: 'label hidden' }) +
      I('cl-tl', 20, 194, '<i id="cl-tf" class="rb-tf"></i><i id="cl-tg" class="rb-tg"></i>', { w: 760, h: 20, cls: 'rb-track hidden' }) +
      I('cl-tlv', 20, 220, '&nbsp;', { w: 760, cls: 'rb-tlv hidden' }) +
      I('cl-th', 20, 246, '<span>setup</span><span>per request</span><span>per 100k</span><span>user waits</span>', { w: 530, h: 22, cls: 'rb-row rb-h hidden' }) +
      CL_ROWS.map(function (r, k) {
        return I('cl-r' + k, 20, 272 + k * 29, '<span>' + r[0] + '</span><b id="cl-r' + k + 'c">–</b><b id="cl-r' + k + 'd">–</b><b id="cl-r' + k + 'w">–</b>',
          { w: 530, h: 25, cls: 'rb-row ' + r[1] + ' hidden' });
      }).join('') +
      I('cl-route', 566, 246, '<div class="hd">router · 10 requests</div>' +
        '<div class="field"><i>7 easy → small</i><b>' + usd4(CL.small) + '</b></div>' +
        '<div class="field"><i>3 hard → large</i><b>' + usd4(CL.cache) + '</b></div>' +
        '<div class="field"><i>average</i><b>' + usd4(CL.route) + '</b></div>', { w: 214, cls: 'card blue rb-cmp hidden' }) +
      I('cl-batch', 566, 246, '<div class="hd">offline jobs → batch</div>' +
        '<div class="field"><i>discount (example)</i><b>50%</b></div>' +
        '<div class="field"><i>per 100k</i><b>$174 → $87</b></div>' +
        '<div class="rb-note">Nobody is waiting, so results may take hours.</div>', { w: 214, cls: 'card amber rb-cmp hidden' }) +
      moral('cl-moral', 398, 'Cut tokens, cache the fixed part, route easy work, stream the rest'),
    steps: [
      { line: 16, say: 'One support-bot request: a <b>3,500-token fixed prefix</b> (system prompt + policies), a 500-token question, and a 300-token answer.', run: function (a) {
        a.show('cl-req');
      }, wait: 2800 },
      { line: [0, 1, 2], say: 'Providers charge per million tokens, and <b>output costs more than input</b>. These prices are example numbers only.', run: function (a) {
        a.show('cl-price');
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 17], say: 'Cost = 4,000 × $2 + 300 × $10, per million: <b>$0.0110</b> per request, or <b>$1,100</b> per 100,000 requests.', run: function (a) {
        a.show('cl-cost');
        a.send('cl-price', 'cl-cost', '$ / 1M');
        a.later(500, function () {
          a.set('cl-f0', usd4(4000 * CL_P.large.inp)); a.set('cl-f1', usd4(0)); a.set('cl-f2', usd4(CL_OUT * CL_P.large.out));
        });
        a.later(1000, function () { a.set('cl-f3', usd4(CL.base)); });
      }, wait: 3000 },
      { line: [3, 11, 12, 13, 14, 18], say: 'Latency = <b>0.80 s</b> to the first token, then 300 tokens × 20 ms = 6.00 s. The user waits <b>6.80 s</b>.', run: function (a) {
        a.show('cl-tlh cl-tl cl-tlv cl-th');
        clTl(a, CL.l0, 'TTFT <b>0.80 s</b> + 300 × 20 ms = 6.00 s → total <b>6.80 s</b>');
        a.later(600, function () { clRow(a, 0, CL.base, '6.80 s'); });
      }, wait: 3000 },
      { line: [20, 21, 13], say: '<b>Lever 1 · prompt caching:</b> the 3,500 fixed tokens are read from cache at a tenth of the price. Cost drops to <b>$0.0047</b>, and TTFT to 0.28 s.', run: function (a) {
        a.add('cl-sp', 'rb-cached'); a.text('cl-pl', 'prefix (cached)');
        a.text('cl-f0i', '500 in × 2.00'); a.text('cl-f1i', '3,500 cached × 0.20');
        a.set('cl-f0', usd4(500 * CL_P.large.inp)); a.set('cl-f1', usd4(CL_FIX * CL_P.large.cached));
        a.set('cl-f3', usd4(CL.cache));
        clTl(a, CL.l1, 'TTFT <b>0.28 s</b> + 300 × 20 ms = 6.00 s → total <b>6.28 s</b>');
        clRow(a, 1, CL.cache, '6.28 s');
      }, wait: 3400 },
      { line: [23, 24], say: '<b>Lever 2 · routing:</b> 7 in 10 requests are easy and go to the small model. The average cost falls to <b>$0.0017</b>, and the average wait to 3.65 s.', run: function (a) {
        a.show('cl-route');
        a.send('cl-r1', 'cl-route', '10 req');
        clTl(a, CL.l2, 'average: TTFT <b>0.17 s</b> + generation 3.48 s → total <b>3.65 s</b>');
        a.later(600, function () { clRow(a, 2, CL.route, '3.65 s'); });
      }, wait: 3400 },
      { line: [26, 27, 28], say: '<b>Lever 3 · streaming:</b> the total time is the same, but words appear after <b>0.17 s</b>, so the wait people feel almost disappears.', run: function (a) {
        a.add('cl-tg', 'rb-stream');
        clTl(a, CL.l2, 'first word after <b>0.17 s</b>, then the answer streams in while the user reads');
        clRow(a, 3, CL.route, '0.17 s to first word');
      }, wait: 3200 },
      { line: 29, say: 'Work that nobody waits for, such as nightly reports, goes to a <b>batch</b> queue. With an example 50% discount, $174 becomes <b>$87</b> per 100k.', run: function (a) {
        a.hide('cl-route'); a.show('cl-batch');
      }, wait: 3000 },
      { line: [17, 21, 24, 27], say: 'Together: <b>$1,100 → $174</b> per 100k requests (−84%), and the first word arrives after 0.17 s instead of 6.80 s.', run: function (a) {
        a.hide('cl-route'); a.show('cl-batch');
        a.add('cl-r3', 'glow');
        a.show('cl-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. RAG system design ======================= */
  var RS_DOCS = 1200, RS_AVG = 3000, RS_SIZE = 500, RS_OVER = 50, RS_DIM = 768, RS_K = 20, RS_KEEP = 3;
  var RS_PER = Math.ceil((RS_AVG - RS_OVER) / (RS_SIZE - RS_OVER));          /* 7 chunks per doc */
  var RS_N = RS_DOCS * RS_PER;                                               /* 8,400 */
  var RS_MB = (RS_N * RS_DIM * 4 / 1e6).toFixed(1) + ' MB';                  /* float32 */
  var RS_SYS = 200, RS_QT = 10;
  var RS_TOK = RS_SYS + RS_KEEP * RS_SIZE + RS_QT, RS_TOKALL = RS_SYS + RS_K * RS_SIZE + RS_QT;
  check(RS_PER, 7, 'chunks per doc'); check(RS_N, 8400, 'chunks'); check(RS_MB, '25.8 MB', 'index size');
  check(RS_TOK, 1710, 'prompt tokens'); check(RS_TOKALL, 10210, 'prompt tokens, all 20');
  /* top-5 (of k = 20) vector hits for the question: [id, text, source, cosine, rerank score] */
  var RS_C = [
    ['c212', 'Vacation: 20 days a year', 'p.12', 0.82, 0.41],
    ['c874', 'Up to 5 unused days carry over', 'p.15', 0.79, 0.93],
    ['c090', 'Sick leave is separate', 'p.13', 0.77, 0.22],
    ['c455', 'Days over 5 expire on 31 March', 'p.16', 0.74, 0.88],
    ['c601', 'Holiday party is in December', 'news', 0.71, 0.05]
  ];
  var RS_ORDER = range(RS_C.length).sort(function (i, j) { return RS_C[j][4] - RS_C[i][4]; });   /* by rerank */
  var RS_TOP = RS_ORDER.slice(0, RS_KEEP);
  check(RS_TOP.join(','), '1,3,0', 'rerank top-3');
  var RS_EV = { n: 50, wide: 47, vec3: 38, rr3: 45 };
  var pct = function (n) { return Math.round(100 * n / RS_EV.n) + '%'; };
  check(pct(RS_EV.wide) + pct(RS_EV.vec3) + pct(RS_EV.rr3), '94%76%90%', 'hit rates');
  var RS_ROWY = function (r) { return 262 + r * 24; };
  var rsRows = ids('rs-c', RS_C.length);
  var RS_STG = [  /* online lane: id, title, detail */
    ['rs-b0', 'question', 'user asks'],
    ['rs-b1', 'retrieve', 'k = 20'],
    ['rs-b2', 'rerank', 'keep 3'],
    ['rs-b3', 'prompt', '+ sources'],
    ['rs-b4', 'LLM', 'generate'],
    ['rs-b5', 'answer', '+ citations']
  ];
  var rsBox = function (id, x, y, w, title, small, tn) {
    return I(id, x, y, '<b>' + title + '</b><small>' + small + '</small>', { w: w, h: 56, cls: 'rb-box ' + tn + ' hidden' });
  };
  var rsEval = function (id, label, n, tn) {
    return '<div class="rb-hrow ' + tn + '"><span>' + label + '</span><span class="rb-hbar"><i id="' + id + '"></i></span><b>' + n + ' / ' + RS_EV.n + ' · ' + pct(n) + '</b></div>';
  };
  /* reranked state: rows re-ordered by rerank score, top 3 green, others dimmed */
  var rsReranked = function (a) {
    RS_ORDER.forEach(function (i, r) {
      a.move('rs-c' + i, 368, RS_ROWY(r));
      a.set('rs-c' + i + 'r', RS_C[i][4].toFixed(2));
      if (r < RS_KEEP) { a.rm('rs-c' + i, 'dim'); tone(a, 'rs-c' + i, 'green'); } else { a.add('rs-c' + i, 'dim'); tone(a, 'rs-c' + i, 'gray'); }
      a.set('rs-c' + i + 'n', '#' + (r + 1));
    });
  };
  var RS_W = 'M 178 62 L 218 62|M 372 62 L 412 62|M 566 62 L 606 62|M 690 92 L 690 112 L 203 112 L 203 146|' +
    'M 130 178 L 148 178|M 256 178 L 274 178|M 382 178 L 400 178|M 508 178 L 526 178|M 634 178 L 652 178';

  S.push({
    level: 'pro', id: 'rag-system', title: 'RAG System Design (end to end)', pillar: 'Production', file: 'rag_system.py',
    tag: 'A production RAG system is two pipelines — <b>ingest offline, answer online</b> — plus an eval loop that tells you which part to fix.',
    code: [
      '# --- offline: ingest (re-run when documents change) ---',
      'docs = load_docs("handbook/")                  # 1,200 docs',
      'chunks = [c for d in docs                      # ~3,000 tokens each',
      '          for c in split(d, size=500, overlap=50)]',
      'vecs = embed([c.text for c in chunks])         # 8,400 x 768',
      'index = VectorIndex(dim=768)',
      'index.add(vecs, meta=[(c.id, c.src, c.page) for c in chunks])',
      '',
      '# --- online: every question ---',
      'def retrieve(question, k=20, keep=3):',
      '    hits = index.search(embed(question), k=k)  # fast, rough',
      '    return rerank(question, hits)[:keep]       # slow, precise',
      '',
      'def answer(question):',
      '    hits = retrieve(question)',
      '    sources = "\\n".join(f"[{i+1}] {h.text} ({h.src} p.{h.page})"',
      '                        for i, h in enumerate(hits))',
      '    prompt = (f"{SYSTEM}\\nAnswer only from the sources and cite "',
      '              f"them like [1].\\n{sources}\\nQ: {question}")',
      '    reply = llm(prompt)',
      '    if not citations_valid(reply, n=len(hits)):   # guardrail',
      '        return "I could not find that in the handbook."',
      '    return reply',
      '',
      '# --- feedback loop: is the right chunk retrieved? ---',
      'def hit_rate(evalset, keep=3):',
      '    found = sum(q.gold in [h.id for h in retrieve(q.text, keep=keep)]',
      '                for q in evalset)',
      '    return found / len(evalset)                # 45 / 50 = 0.90'
    ].join('\n'),
    html: svg(RS_W.split('|').map(function (d, k) { return wire('rs-w' + k, d); }).join('') +
        wire('rs-fb', 'M 269 228 L 269 94', { cls: 'dashed rb-fb' })) +
      I('rs-off', 12, 8, '<span class="region-l">offline · ingest</span>', { w: 776, h: 94, cls: 'region hidden' }) +
      I('rs-on', 12, 122, '<span class="region-l" style="left:auto;right:13px">online · every question</span>', { w: 776, h: 94, cls: 'region hidden' }) +
      rsBox('rs-a0', 28, 34, 150, 'documents', '1,200 files', 'gray') +
      rsBox('rs-a1', 222, 34, 150, 'chunk', '500 + 50 overlap', 'blue') +
      rsBox('rs-a2', 416, 34, 150, 'embed', '768-d vectors', 'purple') +
      rsBox('rs-a3', 610, 34, 160, 'vector index', '8,400 vectors', 'purple') +
      RS_STG.map(function (s, k) {
        return rsBox(s[0], 24 + k * 126, 150, 106, s[1], s[2], k === 5 ? 'green' : k === 0 ? 'amber' : k === 4 ? 'purple' : 'blue');
      }).join('') +
      I('rs-st', 12, 228, '<div class="hd">ingest · numbers</div>' +
        '<div class="field"><i>documents</i><b id="rs-s0">–</b></div>' +
        '<div class="field"><i>chunks</i><b id="rs-s1">–</b></div>' +
        '<div class="field"><i>vectors</i><b id="rs-s2">–</b></div>' +
        '<div class="field"><i>index size (float32)</i><b id="rs-s3">–</b></div>', { w: 330, cls: 'card blue rb-cmp hidden' }) +
      I('rs-cd', 356, 228, '<div class="hd">Q: Can I carry over unused vacation days?</div>' +
        '<div class="rb-ch"><span>top 5 of k = 20</span><i>cosine</i><i>rerank</i></div>', { w: 432, h: 160, cls: 'card amber hidden' }) +
      RS_C.map(function (c, k) {
        return I('rs-c' + k, 368, RS_ROWY(k), '<b class="rb-n" id="rs-c' + k + 'n">#' + (k + 1) + '</b><span class="rb-ct">' + c[1] +
          ' <small>' + c[2] + '</small></span><i>' + c[3].toFixed(2) + '</i><b class="rb-rr" id="rs-c' + k + 'r">–</b>',
          { w: 408, h: 22, cls: 'rb-cand gray hidden' });
      }).join('') +
      I('rs-pr', 12, 228, '<div class="hd">prompt · 1,710 tokens</div>' +
        '<p class="rb-src rb-sys">SYSTEM: answer only from the sources, cite [n]</p>' +
        RS_TOP.map(function (i, n) {
          return '<p class="rb-src">[' + (n + 1) + '] ' + RS_C[i][1] + ' <small>(' + RS_C[i][2] + ')</small></p>';
        }).join('') +
        '<p class="rb-src rb-q">Q: Can I carry over unused vacation days?</p>' +
        '<div class="rb-note">3 chunks: 1,710 tokens · all 20 hits: 10,210</div>', { w: 336, cls: 'card purple hidden' }) +
      I('rs-an', 356, 228, '<div class="hd">answer with citations</div>' +
        '<p class="rb-ans">Yes. Up to 5 unused days carry over to next year <b>[1]</b>. Days beyond 5 expire on 31 March <b>[2]</b>.</p>' +
        '<p class="rb-cite">[1] handbook p.15 · [2] handbook p.16</p>', { w: 432, cls: 'card green hidden' }) +
      I('rs-gd', 356, 350, '✓ guardrail: every [n] points to a real source', { w: 432, cls: 'chip green rb-chip hidden' }) +
      I('rs-ev', 12, 228, '<div class="hd">eval · 50 questions, known chunk</div>' +
        rsEval('rs-h0', 'vector top-20', RS_EV.wide, 'gray') +
        rsEval('rs-h1', 'vector top-3', RS_EV.vec3, 'amber') +
        rsEval('rs-h2', 'rerank top-3', RS_EV.rr3, 'green') +
        '<div class="rb-note">5 misses: 3 were tables split by the chunker, so fix chunking and re-index.</div>', { w: 330, cls: 'card amber hidden' }) +
      moral('rs-moral', 398, 'RAG in production: ingest well, retrieve wide, rerank narrow, cite, measure'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>Offline</b>: 1,200 handbook documents are loaded and split into 500-token chunks with a 50-token overlap — 7 per document.', run: function (a) {
        a.show('rs-off rs-a0 rs-st');
        a.set('rs-s0', '1,200 × ~3,000 tokens');
        a.later(500, function () { a.show('rs-a1'); a.draw('rs-w0'); a.send('rs-a0', 'rs-a1', 'split'); });
        a.later(1000, function () { a.set('rs-s1', '7 per doc → 8,400'); });
      }, wait: 3000 },
      { line: [4, 5, 6], say: 'Each chunk is embedded once and stored in a <b>vector index</b> with its source and page: 8,400 vectors, about 25.8 MB.', run: function (a) {
        a.show('rs-a2'); a.draw('rs-w1');
        a.set('rs-s2', '8,400 × 768');
        a.later(500, function () { a.show('rs-a3'); a.draw('rs-w2'); a.send('rs-a2', 'rs-a3', 'vectors'); });
        a.later(1000, function () { a.set('rs-s3', RS_MB); });
      }, wait: 3000 },
      { line: [8, 9, 10, 13, 14], say: '<b>Online</b>: a question is embedded and the index returns the <b>k = 20</b> nearest chunks — fast, but the order is rough.', run: function (a) {
        a.show('rs-on rs-b0 rs-b1 rs-cd'); a.draw('rs-w3 rs-w4');
        a.send('rs-b0', 'rs-b1', 'embed(q)');
        a.later(400, function () { a.send('rs-a3', 'rs-b1', 'k = 20'); });
        rsRows.forEach(function (id, k) { a.later(500 + k * 120, function () { a.show(id); }); });
      }, wait: 3200 },
      { line: 11, say: 'A <b>reranker</b> reads the question with each candidate. The two carry-over rules rise to the top; the top 3 are kept.', run: function (a) {
        a.show('rs-b2'); a.draw('rs-w5');
        a.send('rs-b1', 'rs-b2', '20 hits');
        rsReranked(a);
      }, wait: 3400 },
      { line: [15, 16, 17, 18], say: 'The 3 chunks go into the <b>prompt</b> as numbered sources: 1,710 tokens instead of 10,210 with all 20 hits.', run: function (a) {
        a.show('rs-b3'); a.draw('rs-w6');
        a.hide('rs-st'); a.show('rs-pr');
        RS_TOP.forEach(function (i, n) { a.send('rs-c' + i, 'rs-pr', '[' + (n + 1) + ']', 'ok'); });
      }, wait: 3200 },
      { line: 19, say: 'The <b>LLM</b> answers from those sources only, and marks each claim with the source it came from.', run: function (a) {
        a.show('rs-b4 rs-b5'); a.draw('rs-w7 rs-w8');
        a.send('rs-b3', 'rs-b4', 'prompt');
        a.hide(['rs-cd'].concat(rsRows)); a.show('rs-an');
        a.add('rs-b5', 'glow');
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'A <b>guardrail</b> checks that every [n] points to a real source. If not, the bot says it could not find the answer instead of guessing.', run: function (a) {
        a.rm('rs-b5', 'glow');
        a.show('rs-gd'); a.flash('rs-gd');
      }, wait: 3000 },
      { line: [24, 25, 26, 27, 28], say: '<b>Feedback loop</b>: on 50 test questions the right chunk is in the top 3 for <b>45 (90%)</b> after reranking, versus 76% without it. The misses show what to fix next.', run: function (a) {
        a.hide('rs-pr'); a.show('rs-ev');
        [RS_EV.wide, RS_EV.vec3, RS_EV.rr3].forEach(function (n, k) {
          a.later(k * 300, function () { a.css('rs-h' + k, 'width', (100 * n / RS_EV.n) + '%'); });
        });
        a.later(1100, function () { a.draw('rs-fb'); a.add('rs-a1', 'glow'); });
      }, wait: 3800 },
      { line: [0, 8, 24], say: 'Two pipelines and one loop: build the index offline, answer with sources online, and <b>measure retrieval</b> to know what to improve.', run: function (a) {
        a.rm('rs-a1', 'glow');
        a.show('rs-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cost-latency': {
      facts: [
        ['Cost', 'input tokens × input price + output tokens × output price. Output tokens usually cost several times more than input tokens.'],
        ['Latency', 'Time to first token (TTFT: queueing plus reading the prompt) + output tokens × time per output token. Long answers are slow answers.'],
        ['Prompt caching', 'A repeated prompt <b>prefix</b> (system prompt, tool list, fixed documents) is kept after the first call. Later calls read it at a discount and skip re-processing it. Only an exact prefix match counts.'],
        ['Throughput vs latency', 'Servers batch many requests together on the GPU. That raises requests per second and lowers cost, but each single request may wait a little longer.']
      ],
      pitfalls: [
        'Putting something that changes (a timestamp, the user’s name) at the start of the prompt. It breaks the cached prefix on every call.',
        'Watching only the average latency. Users feel the slow tail, so track p95 and p99, and track TTFT separately from total time.',
        'Routing to a small model without an eval. You save money and quietly lose quality on the hard requests.'
      ],
      uses: [
        'Support chatbots: a long fixed policy prompt is cached, easy FAQs go to a small model, and answers are streamed.',
        'Nightly summaries, tagging and data labelling run through a batch queue at a lower price.',
        'Budgeting before launch: tokens per request × requests per day × price gives the monthly bill.'
      ],
      interview: [
        { q: 'An LLM feature costs too much. Where do you look first?', a: 'Measure tokens per request, split into input and output and into fixed and changing parts. Then cache the fixed prefix, trim the prompt and retrieved context, cap the output length, route easy requests to a smaller model, and batch anything that is not interactive. Re-run the eval after each change.' },
        { q: 'Why does streaming make an app feel faster when the total time is the same?', a: 'People react to the first words. Streaming shows tokens as they are generated, so the wait they feel is the time to first token, not the full generation time.' },
        { q: 'What makes time to first token grow?', a: 'Long prompts (more tokens to read before the first output), a busy server with a queue, and a cache miss. Prompt caching and shorter context both reduce it.' }
      ]
    },
    'rag-system': {
      facts: [
        ['Two pipelines', 'Offline ingest (load → chunk → embed → index) runs when documents change. The online path (embed question → retrieve → rerank → prompt → generate) runs on every question.'],
        ['Retrieve, then rerank', 'A vector index finds 20–100 candidates quickly but roughly. A cross-encoder reranker reads the question and each candidate together and orders them precisely. Only the best few go into the prompt.'],
        ['Hybrid search', 'Adding keyword search (such as BM25) to vector search catches exact terms — product codes, names, error numbers — that embeddings can blur.'],
        ['Measure each part', 'Retrieval: hit rate (recall@k) and MRR on questions with a known source chunk. Generation: faithfulness (is every claim backed by a source?) and answer correctness.']
      ],
      pitfalls: [
        'Judging only the final answers. When an answer is wrong you cannot tell whether retrieval missed the chunk or the model ignored it, so measure retrieval on its own.',
        'A stale index: documents change but are not re-ingested, or deleted documents stay searchable. Store a source id and version with every chunk.',
        'Ignoring permissions: retrieval returns chunks the user may not read. Filter by access rights inside the search, not after the answer is written.'
      ],
      uses: [
        'Internal help desks over HR, IT and policy documents, with a link to the exact page that was cited.',
        'Customer support assistants grounded in product manuals and past tickets.',
        'Legal, medical and research search, where every claim must point to a source.'
      ],
      interview: [
        { q: 'Users say the RAG bot gives wrong answers. How do you debug it?', a: 'Split the problem. Build an eval set of questions with known source chunks and check retrieval first: is the right chunk in the top k? If not, fix chunking, embeddings, hybrid search or reranking. If it is, fix the prompt, require citations, and check that answers are faithful to the sources.' },
        { q: 'Why retrieve 20 chunks and then keep only 3?', a: 'Vector search is fast and good at recall, but its ordering is rough. A reranker is precise but too slow to run over the whole corpus. Retrieving wide and reranking narrow gives good recall and precision, and keeps the prompt short and cheap.' },
        { q: 'How do you stop the model from answering without support?', a: 'Tell it to answer only from the sources and cite them, check that each citation points to a real source, answer “not found” when retrieval scores are low, and track faithfulness in your evals.' }
      ]
    }
  });

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'cost-latency': {
      quiz: [
        { q: 'With example prices of $2 per 1M input tokens and $10 per 1M output tokens, what does a request with 1,000 input and 500 output tokens cost?',
          o: ['$0.0012', '$0.0060', '$0.0070', '$0.0120'], a: 2,
          why: '1,000 × $2 / 1M = $0.002 for input, plus 500 × $10 / 1M = $0.005 for output: <b>$0.0070</b>.' },
        { q: 'What does streaming change for the user?',
          o: ['The wait before they see anything: it becomes the time to first token', 'The number of output tokens', 'The price per token', 'The length of the prompt'], a: 0,
          why: 'The total generation time stays the same, but words appear as soon as the first token is ready.' },
        { q: 'Why should the fixed system prompt come <b>first</b> in the prompt?',
          o: ['Models read the first line more carefully', 'It makes the answer shorter', 'Every API requires it', 'Caching matches an identical prefix, so the fixed part must come before anything that changes'], a: 3,
          why: 'Prompt caching reuses an exact prefix. Anything that changes placed early in the prompt breaks the match for everything after it.' },
        { q: 'Routing sends 80% of requests to a model that costs one tenth as much. About how much is the new average cost?',
          o: ['80% of before', '28% of before', '10% of before', '50% of before'], a: 1,
          why: '0.8 × 0.1 + 0.2 × 1 = 0.28, so the average is about <b>28%</b> of the old cost.' }
      ],
      tryit: {
        task: 'Write <code>monthly_cost(requests_per_day, n_in, n_out, cached, price)</code> that returns the cost of 30 days. Compare the baseline (4,000 in, 300 out, nothing cached) with caching 3,500 tokens, for 100,000 requests a day, using the example prices from the lesson.',
        hint: 'Cost per request = (fresh input × input price + cached × cached price + output × output price) / 1,000,000. Then multiply by requests per day and by 30.',
        solution: [
          'PRICE = {"in": 2.00, "cached": 0.20, "out": 10.00}   # example $ per 1M tokens',
          '',
          'def cost_per_request(n_in, n_out, cached, p):',
          '    fresh = n_in - cached',
          '    return (fresh * p["in"] + cached * p["cached"] + n_out * p["out"]) / 1_000_000',
          '',
          'def monthly_cost(requests_per_day, n_in, n_out, cached, p, days=30):',
          '    return requests_per_day * days * cost_per_request(n_in, n_out, cached, p)',
          '',
          'base = monthly_cost(100_000, 4000, 300, 0, PRICE)       # 33,000',
          'cached = monthly_cost(100_000, 4000, 300, 3500, PRICE)  # 14,100',
          'print(f"baseline ${base:,.0f}  cached ${cached:,.0f}  saved {1 - cached / base:.0%}")',
          '# baseline $33,000  cached $14,100  saved 57%'
        ].join('\n'),
        lang: 'python'
      }
    },
    'rag-system': {
      quiz: [
        { q: 'Which steps run <b>offline</b>, before any user asks a question?',
          o: ['Retrieve, rerank and generate', 'Load, chunk, embed and index the documents', 'Only the guardrail check', 'Nothing: everything happens per question'], a: 1,
          why: 'Ingest builds the index ahead of time. Only the question-specific steps run online.' },
        { q: 'What does a reranker do?',
          o: ['Splits documents into chunks', 'Stores vectors on disk', 'Writes the final answer', 'Scores each retrieved candidate together with the question and re-orders them more precisely'], a: 3,
          why: 'A reranker (often a cross-encoder) reads question and chunk together, which is slower but more accurate than comparing two vectors.' },
        { q: 'In an eval set of 50 questions, the correct chunk is in the top 3 for 45 of them. What is the hit rate at 3?',
          o: ['90%', '45%', '10%', '95%'], a: 0,
          why: '45 / 50 = <b>0.90</b>.' },
        { q: 'Answers are often wrong, but the retrieval hit rate is 95%. Where is the problem most likely?',
          o: ['The chunker', 'The vector index', 'The generation step: the prompt or the model is not using the sources well', 'The documents are missing'], a: 2,
          why: 'Retrieval almost always finds the right chunk, so look at how the prompt presents the sources and whether answers stay faithful to them.' }
      ],
      tryit: {
        task: 'Write <code>hit_rate(results, gold, k)</code>. <code>results</code> maps each question id to a ranked list of chunk ids, and <code>gold</code> maps it to the correct chunk id. Return the share of questions whose correct chunk is in the first <code>k</code> results. Then write <code>mrr(results, gold)</code>: the mean of 1 / rank of the correct chunk (0 when it is missing).',
        hint: '<code>gold[q] in results[q][:k]</code> is True or False, and <code>sum()</code> counts True as 1. For MRR the rank is <code>results[q].index(gold[q]) + 1</code>.',
        solution: [
          'def hit_rate(results, gold, k):',
          '    hits = sum(gold[q] in ranked[:k] for q, ranked in results.items())',
          '    return hits / len(results)',
          '',
          'def mrr(results, gold):',
          '    total = 0.0',
          '    for q, ranked in results.items():',
          '        if gold[q] in ranked:',
          '            total += 1 / (ranked.index(gold[q]) + 1)',
          '    return total / len(results)',
          '',
          'results = {"q1": ["c874", "c455", "c212"],',
          '           "q2": ["c090", "c212", "c601"],',
          '           "q3": ["c601", "c090", "c455"]}',
          'gold = {"q1": "c874", "q2": "c212", "q3": "c777"}',
          '',
          'print(hit_rate(results, gold, k=1))   # 0.333... (only q1)',
          'print(hit_rate(results, gold, k=3))   # 0.666... (q1 and q2)',
          'print(round(mrr(results, gold), 3))   # (1 + 1/2 + 0) / 3 = 0.5'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
