/* Vector Databases track: Real-world lessons (level 'pro'): choosing a store (pgvector vs a dedicated vector
 * database), sizing and cost, an incident with stale embeddings after a model change, multi-tenancy.
 * Uses the stage kit window.VDB from core.js. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state; numbers on stage come from fixed data and a check throws if they drift.
 * Prices are example prices; overhead factors and benchmark figures are stated assumptions. Prefix vdb-d-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var V = window.VDB, fmt = V.fmt, range = V.range, comma = V.comma;
  var moral = function (K, id, text) { return K.I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* ======================= 1. Choosing a store ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    /* criterion, weight, pgvector score, dedicated score (1-5) */
    var CR = [['One system to run', 3, 5, 2], ['Joins and transactions with app data', 3, 5, 2], ['Scale to 50M vectors', 2, 3, 5],
      ['Built-in hybrid search and tenancy', 1, 2, 5], ['Team already knows it', 2, 5, 2]];
    var tot = function (w) { var p = 0, d = 0; CR.forEach(function (c, i) { p += w[i] * c[2]; d += w[i] * c[3]; }); return [p, d]; };
    var W0 = CR.map(function (c) { return c[1]; }), W1 = W0.slice(); W1[2] = 5;
    var T0 = tot(W0), T1 = tot(W1);
    var MAX0 = 5 * W0.reduce(function (s, w) { return s + w; }, 0), MAX1 = 5 * W1.reduce(function (s, w) { return s + w; }, 0);
    if (T0.join() !== '48,31' || T1.join() !== '57,46' || MAX0 !== 55 || MAX1 !== 70) throw new Error('choosing-a-store: data');
    var rows = CR.map(function (c, i) { return 'vdb-d-cs-r' + i; });
    var fill = function (a, scores, w) {
      CR.forEach(function (c, i) {
        a.text(rows[i] + 'w', '× ' + w[i]);
        a.text(rows[i] + 'p', scores ? String(c[2]) : '–');
        a.text(rows[i] + 'd', scores ? String(c[3]) : '–');
      });
    };
    var totals = function (a, t, max) {
      a.text('vdb-d-cs-totp', fmt('{0} / {1}', t[0], max)); a.text('vdb-d-cs-totd', fmt('{0} / {1}', t[1], max));
      K.tone(a, 'vdb-d-cs-tot', 'green');
    };
    var base = 'vdb-d-cs-c vdb-d-cs-a vdb-d-cs-b';
    var table = base + ' vdb-d-cs-h ' + rows.join(' ');
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'choosing-a-store', title: 'Choosing a Store: pgvector or a Dedicated DB', pillar: 'Architecture', file: 'choose_store.py',
      tag: 'A client case: vectors inside the <b>Postgres</b> you already run (pgvector), or a <b>dedicated vector database</b>? Score the options against weighted criteria, test how sensitive the answer is, and agree when to revisit it.',
      code: [
        '# Hikari Support: pgvector or a dedicated vector DB?',
        'CRITERIA = {  # weight, pgvector, dedicated (1-5)',
        '    "one system to run":        (3, 5, 2),',
        '    "joins + transactions":     (3, 5, 2),',
        '    "scale to 50M vectors":     (2, 3, 5),',
        '    "built-in hybrid/tenancy":  (1, 2, 5),',
        '    "team already knows it":    (2, 5, 2)}',
        '',
        'def totals(c):',
        '    pg = sum(w * a for w, a, _ in c.values())',
        '    dd = sum(w * b for w, _, b in c.values())',
        '    return pg, dd',
        'print(totals(CRITERIA))                 # (48, 31)',
        '',
        'CRITERIA["scale to 50M vectors"] = (5, 3, 5)  # what if?',
        'print(totals(CRITERIA))                 # (57, 46)',
        '',
        '# pgvector, for reference (SQL):',
        '# CREATE INDEX ON docs',
        '#   USING hnsw (embedding vector_cosine_ops);',
        '# SELECT id FROM docs',
        '#   ORDER BY embedding <=> :q LIMIT 10;'
      ].join('\n'),
      html:
        I('vdb-d-cs-c', 20, 12, '<span class="vdb-d-client"><b>Hikari Support</b> · Tokyo help-desk SaaS · <b>3M</b> vectors now, maybe 50M in two years · already runs Postgres</span>',
          { w: 760, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-d-cs-a', 20, 64, '<div class="hd">A · pgvector in Postgres</div><ul><li>Vector column + <b>HNSW</b> or <b>IVFFlat</b> index</li>' +
          '<li><code>&lt;-&gt;</code> L2 · <code>&lt;#&gt;</code> −inner product · <code>&lt;=&gt;</code> cosine</li><li>Same SQL, joins, backups and access rules</li></ul>',
          { w: 370, cls: 'vdb-box vdb-d-opt', tone: 'blue' }) +
        I('vdb-d-cs-b', 410, 64, '<div class="hd">B · dedicated vector DB</div><ul><li>Built for scale-out: shards and replicas</li>' +
          '<li>Hybrid search, tenancy, quantisation often built in</li><li>One more system to run, secure, sync and pay for</li></ul>',
          { w: 370, cls: 'vdb-box vdb-d-opt', tone: 'amber' }) +
        I('vdb-d-cs-h', 20, 192, '<span class="vdb-c g">criterion</span><span class="vdb-c r" style="width:60px">weight</span><span class="vdb-c r" style="width:90px">pgvector</span>' +
          '<span class="vdb-c r" style="width:90px">dedicated</span>', { w: 760, h: 16, cls: 'vdb-row vdb-head' }) +
        CR.map(function (c, i) {
          return I(rows[i], 20, 212 + i * 29, '<span class="vdb-c g">' + c[0] + '</span><span class="vdb-c m r" style="width:60px">' + K.dyn(rows[i] + 'w', '× ' + c[1]) + '</span>' +
            '<span class="vdb-c m r" style="width:90px">' + K.dyn(rows[i] + 'p', '–') + '</span><span class="vdb-c m r" style="width:90px">' + K.dyn(rows[i] + 'd', '–') + '</span>',
            { w: 760, h: 26, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-d-cs-tot', 20, 358, '<span class="vdb-c g"><b>weighted total</b></span><span class="vdb-c r" style="width:60px"></span><span class="vdb-c m r" style="width:90px">' + K.dyn('vdb-d-cs-totp', '–') + '</span>' +
          '<span class="vdb-c m r" style="width:90px">' + K.dyn('vdb-d-cs-totd', '–') + '</span>', { w: 760, h: 30, cls: 'vdb-row', tone: 'gray' }) +
        I('vdb-d-cs-n', 20, 192, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-cs-moral', 'Start where your data already lives; write down when you will move'),
      steps: [
        { line: [0], say: '<b>Hikari Support</b> wants semantic search over its help articles and tickets. Today: 3M vectors and a Postgres database the team knows well.', run: function (a) {
          paint(a, 'vdb-d-cs-c');
        }, wait: 3600 },
        { line: [17, 18, 19, 20, 21], say: 'Option A: <b>pgvector</b>, a Postgres extension. Vectors sit next to the rows they describe, with HNSW or IVFFlat indexes and ordinary SQL.', run: function (a) {
          paint(a, 'vdb-d-cs-c vdb-d-cs-a');
        }, wait: 3800 },
        { line: [0], say: 'Option B: a <b>dedicated vector database</b>. Built to scale out, often with hybrid search and tenancy features, but it is one more system to run and keep in sync.', run: function (a) {
          paint(a, base);
        }, wait: 3800 },
        { line: [1, 2, 3, 4, 5, 6], say: 'Agree the <b>criteria and weights</b> with the client before scoring anything. Here operations and transactions matter most (weight 3).', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, false, W0);
        }, wait: 3800 },
        { line: [2, 3, 4, 5, 6], say: 'Score each option from 1 to 5. pgvector wins on simplicity, joins and skills; the dedicated store wins on scale and built-in features.', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, true, W0);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
        }, wait: 3800 },
        { line: [8, 9, 10, 11, 12], say: 'Weighted totals: pgvector <b>48</b>, dedicated <b>31</b> (out of 55). For today’s needs, pgvector is the better fit.', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, true, W0);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
          totals(a, T0, MAX0);
        }, wait: 3800 },
        { line: [14, 15], say: '<b>Sensitivity check</b>: what if scale matters much more (weight 2 → 5)? pgvector 57, dedicated 46. The decision holds, so it is robust.', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot');
          fill(a, true, W1);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
          a.add(rows[2], 'glow');
          totals(a, T1, MAX1);
        }, wait: 4000 },
        { line: [4], say: 'Write down <b>exit triggers</b> in the decision record, so the choice is revisited on facts, not feelings.', run: function (a) {
          paint(a, base + ' vdb-d-cs-n');
          K.tone(a, 'vdb-d-cs-n', 'amber');
          a.text('vdb-d-cs-n', 'Revisit when (example triggers): <b>more than 20M vectors</b> · golden-set <b>p95 over 100 ms</b> after tuning · index builds <b>disturb the main database</b> · a customer contract requires <b>isolated indexes</b>.');
        }, wait: 4200 },
        { line: [0], say: 'Pick the simplest store that meets today’s needs, prove it with data, and agree in advance what would make you move.', run: function (a) {
          paint(a, table + ' vdb-d-cs-tot vdb-d-cs-moral');
          fill(a, true, W0);
          CR.forEach(function (c, i) { K.tone(a, rows[i], c[2] > c[3] ? 'blue' : 'amber'); });
          totals(a, T0, MAX0);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Sizing and cost ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var N = 20000000, D = 1024, OVH = 1.5, REP = 2, NODE = 48, PRICE = 0.50, HOURS = 730, SSD = 0.10, PQM = 128;
    var RAW = N * D * 4 / 1e9;
    var plan = function (bpv, ssdGb) {
      var ram = N * bpv * OVH * REP / 1e9, nodes = Math.ceil(ram / NODE);
      return [ram, nodes, nodes * PRICE * HOURS + (ssdGb || 0) * REP * SSD];
    };
    var P = [plan(D * 4), plan(D * 2), plan(PQM, RAW)];
    var RECALL = [0.98, 0.98, 0.95];
    var OPT = ['float32', 'float16', 'PQ 128 B + SSD'];
    if (RAW !== 81.92 || P.map(function (p) { return p[0].toFixed(2) + '/' + p[1] + '/' + p[2].toFixed(2); }).join() !== '245.76/6/2190.00,122.88/3/1095.00,7.68/1/381.38')
      throw new Error('sizing-cost: data');
    var chain = [['raw = N × d × 4 bytes', RAW.toFixed(2) + ' GB'], ['× 1.5 index overhead', (RAW * OVH).toFixed(2) + ' GB'],
      ['× 2 replicas', (RAW * OVH * REP).toFixed(2) + ' GB'], ['÷ 48 GB per node', fmt('{0} nodes', P[0][1])], ['× $0.50 × 730 h', '$' + comma(P[0][2]) + ' / mo']];
    var ch = chain.map(function (c, i) { return 'vdb-d-sz-c' + i; });
    var opts = OPT.map(function (o, i) { return 'vdb-d-sz-o' + i; });
    var MAXC = P[0][2];
    var optBars = function (a, n) { P.forEach(function (p, i) { if (i < n) a.css(opts[i] + 'b', 'width', (100 * p[2] / MAXC).toFixed(0) + '%'); }); };
    var recalls = function (a) { RECALL.forEach(function (r, i) { a.text(opts[i] + 'r', r.toFixed(2)); }); };
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'sizing-cost', title: 'Sizing and Cost', pillar: 'Capacity', file: 'sizing.py',
      tag: 'Memory is the main cost of a vector index: <b>N × d × bytes × overhead × replicas</b>. Do the maths before you buy, then compare float32, half precision and quantisation against your recall target.',
      code: [
        '# Sizing a vector index · example prices',
        'import math',
        'N, D = 20_000_000, 1024',
        'OVERHEAD, REPLICAS = 1.5, 2     # assumed: measure yours',
        'NODE_GB, NODE_USD_H = 48, 0.50  # usable RAM, example',
        'SSD_USD_GB_MO = 0.10            # example price',
        '',
        'def plan(bytes_per_vec, ssd_gb=0):',
        '    ram = N * bytes_per_vec * OVERHEAD * REPLICAS / 1e9',
        '    nodes = math.ceil(ram / NODE_GB)',
        '    usd = nodes * NODE_USD_H * 730',
        '    usd += ssd_gb * REPLICAS * SSD_USD_GB_MO',
        '    return round(ram, 2), nodes, round(usd, 2)',
        '',
        'raw = N * D * 4 / 1e9',
        'print(raw)                     # 81.92 GB',
        'print(plan(D * 4))             # (245.76, 6, 2190.0)',
        'print(plan(D * 2))             # (122.88, 3, 1095.0)',
        'print(plan(128, ssd_gb=raw))   # (7.68, 1, 381.38)'
      ].join('\n'),
      html:
        I('vdb-d-sz-in', 20, 14, '<div class="hd">inputs · Lumen Docs search</div>' +
          '<div class="field"><i>vectors N</i><b>20,000,000</b></div><div class="field"><i>numbers per vector d</i><b>1,024</b></div>' +
          '<div class="field"><i>replicas · overhead (assumed)</i><b>2 · ×1.5</b></div><div class="field"><i>node: usable RAM · example price</i><b>48 GB · $0.50/h</b></div>',
          { w: 360, cls: 'card', tone: 'purple' }) +
        chain.map(function (c, i) {
          return I(ch[i], 400, 14 + i * 38, '<span class="vdb-c g">' + c[0] + '</span><span class="vdb-c m r">' + c[1] + '</span>', { w: 380, h: 32, cls: 'vdb-row', tone: 'gray' });
        }).join('') +
        I('vdb-d-sz-oh', 20, 214, '<span class="vdb-c" style="width:150px">option</span><span class="vdb-c r" style="width:90px">RAM</span><span class="vdb-c r" style="width:56px">nodes</span>' +
          '<span class="vdb-c r" style="width:96px">$ / month</span><span class="vdb-c g"></span><span class="vdb-c r" style="width:70px">recall</span>', { w: 760, h: 16, cls: 'vdb-row vdb-head' }) +
        OPT.map(function (o, i) {
          return I(opts[i], 20, 234 + i * 38, '<span class="vdb-c m" style="width:150px">' + o + '</span><span class="vdb-c m r" style="width:90px">' + P[i][0].toFixed(2) + ' GB</span>' +
            '<span class="vdb-c m r" style="width:56px">' + P[i][1] + '</span><span class="vdb-c m r" style="width:96px">$' + comma(P[i][2]) + '</span><span class="vdb-c g">' + K.bar(opts[i] + 'b') + '</span>' +
            '<span class="vdb-c m r" style="width:70px">' + K.dyn(opts[i] + 'r', '?') + '</span>', { w: 760, h: 32, cls: 'vdb-row', tone: ['gray', 'blue', 'green'][i] });
        }).join('') +
        I('vdb-d-sz-n', 20, 352, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-sz-moral', 'RAM = N × d × bytes × overhead × replicas: do the maths before you buy'),
      steps: [
        { line: [2, 3, 4, 5], say: 'Lumen Docs plans search over <b>20 million</b> chunks with 1,024-number embeddings. Start from the inputs, and label assumptions as assumptions.', run: function (a) {
          paint(a, 'vdb-d-sz-in');
        }, wait: 3600 },
        { line: [14, 15], say: 'Raw vectors first: 20M × 1,024 × 4 bytes = <b>81.92 GB</b> of float32.', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch[0]);
          K.tone(a, ch[0], 'blue');
        }, wait: 3400 },
        { line: [3, 8], say: 'The index adds overhead: graph links, ids, metadata. We <b>assume ×1.5</b> and will measure it on a sample. 122.88 GB.', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch.slice(0, 2).join(' '));
          K.tone(a, ch.slice(0, 2), 'blue');
        }, wait: 3600 },
        { line: [3, 8], say: 'Two <b>replicas</b> for availability double it: <b>245.76 GB</b> of RAM in total.', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch.slice(0, 3).join(' '));
          K.tone(a, ch.slice(0, 3), 'blue');
        }, wait: 3400 },
        { line: [9, 10, 16], say: 'At 48 GB usable per node that is <b>6 nodes</b>; at an example $0.50 per node-hour, about <b>$2,190 a month</b>.', run: function (a) {
          paint(a, 'vdb-d-sz-in ' + ch.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
        }, wait: 3600 },
        { line: [17], say: '<b>Half precision</b> (float16, 2 bytes a number) halves memory: 122.88 GB, 3 nodes, <b>$1,095</b>. Recall usually barely moves; measure it.', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh ' + ch.join(' ') + ' ' + opts.slice(0, 2).join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          a.later(200, function () { optBars(a, 2); });
        }, wait: 3800 },
        { line: [18], say: '<b>PQ</b> with 128-byte codes needs only 7.68 GB: 1 node. The full vectors move to SSD for re-scoring. About <b>$381</b> a month.', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh ' + ch.join(' ') + ' ' + opts.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          optBars(a, 3);
        }, wait: 3800 },
        { line: [18], say: 'Now bring in quality. On the team’s golden set (example): float32 0.98, float16 0.98, PQ + re-score <b>0.95</b>. With a 0.95 target, PQ just passes; float16 has margin.', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh vdb-d-sz-n ' + ch.join(' ') + ' ' + opts.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          optBars(a, 3); recalls(a);
          a.add(opts[1], 'glow');
          K.tone(a, 'vdb-d-sz-n', 'blue');
          a.text('vdb-d-sz-n', 'Recommendation: <b>float16</b> now ($1,095, recall 0.98). Trial PQ on a copy; switch if recall holds above 0.95 for a month.');
        }, wait: 4200 },
        { line: [0], say: 'A one-page sizing sheet like this turns a vague “vector DB will be expensive” into a choice with numbers.', run: function (a) {
          paint(a, 'vdb-d-sz-in vdb-d-sz-oh vdb-d-sz-moral ' + ch.join(' ') + ' ' + opts.join(' '));
          K.tone(a, ch.slice(0, 3), 'blue'); K.tone(a, ch.slice(3), 'red');
          optBars(a, 3); recalls(a);
          a.add(opts[1], 'glow');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Incident: stale embeddings ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var X0 = 40, Y0 = 380, U = 30;
    var px = function (p) { return [X0 + p[0] * U, Y0 - p[1] * U]; };
    var DOCS = [[2, 8], [3, 9], [2.5, 6.5], [7, 3], [8, 2], [9, 4], [6, 8], [8, 7]];
    var Q1 = [2.6, 7.8], Q2 = [8.6, 3.2];
    var REC = { ok: 0.92, bad: 0.11, v2: 0.94 };
    var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
    var T = [['10:00', 'deploy'], ['13:40', 'tickets spike'], ['14:05', 'rollback'], ['day 2', 're-embed'], ['day 3', 'cut-over']];
    var NDOC = 2400000, RATE = 800, DIM = 768;
    var DETECT = mins('13:40') - mins('10:00'), IMPACT = mins('14:05') - mins('10:00');
    if (DETECT !== 220 || IMPACT !== 245 || NDOC / RATE / 60 !== 50) throw new Error('stale-embeddings: data');
    var dots = DOCS.map(function (d, i) { return 'vdb-d-se-p' + i; });
    var tl = T.map(function (t, i) { return 'vdb-d-se-t' + i; });
    var tiles = ['vdb-d-se-m0', 'vdb-d-se-m1', 'vdb-d-se-m2', 'vdb-d-se-m3'];
    var idx = ['vdb-d-se-i1', 'vdb-d-se-i2', 'vdb-d-se-al'];
    var q1 = px(Q1), q2 = px(Q2);
    var metrics = function (a, rec, tickets) {
      a.text('vdb-d-se-m0v', rec.toFixed(2)); K.tone(a, tiles[0], rec < 0.5 ? 'red' : 'green');
      a.text('vdb-d-se-m3v', fmt('{0} / h', tickets)); K.tone(a, tiles[3], tickets > 10 ? 'red' : 'gray');
    };
    var tlUpTo = function (a, n, tones) { tl.forEach(function (id, i) { if (i < n) { a.show(id); K.tone(a, id, tones[i]); } }); };
    var TT = ['amber', 'red', 'green', 'blue', 'green'];
    var plane = 'vdb-d-se-plane vdb-d-se-emb ' + dots.join(' ');
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'stale-embeddings', title: 'Incident: Stale Embeddings After a Model Change', pillar: 'Incident', file: 'incident.py',
      tag: 'A deploy switched the <b>query</b> embedding model while the stored <b>documents</b> kept the old one. Same vector size, so nothing failed; search quietly returned nonsense. A blameless review: detect, roll back, re-embed, cut over, prevent.',
      code: [
        '# Incident review: query model changed, documents did not',
        'INDEX_MODEL = "embed-v1"     # model of all 2.4M docs',
        'QUERY_MODEL = "embed-v2"     # after the 10:00 deploy',
        'DIM = {"embed-v1": 768, "embed-v2": 768}  # same size!',
        '',
        'GOLDEN = {"v1": 0.92, "mixed": 0.11, "v2": 0.94}  # recall@10',
        '',
        'def minutes(hhmm):',
        '    h, m = map(int, hhmm.split(":"))',
        '    return h * 60 + m',
        'print(minutes("13:40") - minutes("10:00"))  # 220 to detect',
        'print(minutes("14:05") - minutes("10:00"))  # 245 of impact',
        '',
        'DOCS, PER_SEC = 2_400_000, 800',
        'print(DOCS / PER_SEC / 60, "min")   # 50.0 to re-embed',
        '# build docs_v2 beside docs_v1, check GOLDEN["v2"],',
        '# then point the alias "search" at docs_v2',
        '',
        'def check(query_model, index_model):   # the guard',
        '    if query_model != index_model:',
        '        raise ValueError(f"{query_model} vs {index_model}")',
        'try:',
        '    check(QUERY_MODEL, INDEX_MODEL)',
        'except ValueError as e:',
        '    print("blocked:", e)'
      ].join('\n'),
      html:
        T.map(function (t, i) { return I(tl[i], 20 + i * 154, 10, t[0] + '<small>' + t[1] + '</small>', { w: 146, cls: 'vdb-box vdb-d-time', tone: 'gray' }); }).join('') +
        I('vdb-d-se-plane', 20, 64, '<i class="vdb-ax y">document space of embed-v1</i>', { w: 330, h: 326, cls: 'vdb-plane' }) +
        DOCS.map(function (d, i) { var p = px(d); return I(dots[i], p[0], p[1], '', { cls: 'vdb-dot', tone: i < 3 ? 'green' : 'gray' }); }).join('') +
        I('vdb-d-se-q1', q1[0], q1[1], '<b>query (v1)</b>', { cls: 'vdb-dot vdb-q dn' }) +
        I('vdb-d-se-q2', q2[0], q2[1], '<b>query (v2)</b>', { cls: 'vdb-dot vdb-q up' }) +
        I('vdb-d-se-emb', 370, 64, '<span class="vdb-lbl">query embedder</span> <b>' + K.dyn('vdb-d-se-embv', 'embed-v1') + '</b> · <span class="vdb-lbl">documents</span> <b>embed-v1</b> · ' + DIM + ' dims',
          { w: 410, cls: 'vdb-box', tone: 'green' }) +
        [['golden-set recall@10', REC.ok.toFixed(2)], ['errors in logs', '0'], ['p95 latency', '42 ms'], ['support tickets', '3 / h']].map(function (t, i) {
          return I(tiles[i], 370 + (i % 2) * 210, 120 + Math.floor(i / 2) * 74, '<i>' + t[0] + '</i><b>' + (i === 0 || i === 3 ? K.dyn(tiles[i] + 'v', t[1]) : t[1]) + '</b>',
            { w: 200, h: 64, cls: 'vdb-tile', tone: 'gray' });
        }).join('') +
        I('vdb-d-se-i1', 370, 120, '<div class="vdb-d-idx">docs_v1<small>embed-v1 · serving</small></div>', { w: 190, cls: 'vdb-box', tone: 'green' }) +
        I('vdb-d-se-i2', 590, 120, '<div class="vdb-d-idx">docs_v2<small>' + K.dyn('vdb-d-se-i2v', 'embed-v2 · building, 50 min') + '</small></div>', { w: 190, cls: 'vdb-box', tone: 'blue' }) +
        I('vdb-d-se-al', 370, 186, '<div class="vdb-d-idx">' + K.dyn('vdb-d-se-alv', 'alias “search” → docs_v1') + '</div>', { w: 410, cls: 'vdb-box', tone: 'purple' }) +
        I('vdb-d-se-n', 370, 272, '–', { w: 410, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-se-moral', 'Queries and documents must share one model: version your embeddings'),
      steps: [
        { line: [1, 5], say: 'Normal day: help articles and queries are both embedded with <b>embed-v1</b>. A refund question lands among the refund articles; golden-set recall is <b>0.92</b>.', run: function (a) {
          paint(a, plane + ' vdb-d-se-q1 ' + tiles.join(' '));
          metrics(a, REC.ok, 3);
        }, wait: 3800 },
        { line: [2, 3], say: '10:00: a library upgrade switches the <b>query</b> embedder to embed-v2. It also returns <b>768 numbers</b>, so every call still succeeds.', run: function (a) {
          paint(a, plane + ' vdb-d-se-q1 ' + tiles.join(' '));
          tlUpTo(a, 1, TT);
          metrics(a, REC.ok, 3);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
        }, wait: 3800 },
        { line: [3], say: 'But v2 lives in a <b>different space</b>. The same refund question now lands somewhere unrelated among the v1 documents. Distances are meaningless.', run: function (a) {
          paint(a, plane + ' vdb-d-se-q2 ' + tiles.join(' '));
          tlUpTo(a, 1, TT);
          metrics(a, REC.ok, 3);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
          K.tone(a, dots.slice(3, 6), 'red'); a.add(dots.slice(3, 6), 'glow');
        }, wait: 4000 },
        { line: [5], say: 'No errors, latency normal, so no alert fires. Only quality dropped: golden-set recall would read <b>0.11</b>, but nobody runs it in production.', run: function (a) {
          paint(a, plane + ' vdb-d-se-q2 ' + tiles.join(' '));
          tlUpTo(a, 1, TT);
          metrics(a, REC.bad, 3);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
          K.tone(a, dots.slice(3, 6), 'red');
          K.tone(a, [tiles[1], tiles[2]], 'green');
        }, wait: 4000 },
        { line: [10], say: '13:40: support tickets jump from 3 to <b>27 an hour</b> (“search shows random articles”). Detection took <b>3 h 40 min</b>, and it came from customers.', run: function (a) {
          paint(a, plane + ' vdb-d-se-q2 ' + tiles.join(' '));
          tlUpTo(a, 2, TT);
          metrics(a, REC.bad, 27);
          a.text('vdb-d-se-embv', 'embed-v2'); K.tone(a, 'vdb-d-se-emb', 'red');
          K.tone(a, dots.slice(3, 6), 'red');
          K.tone(a, [tiles[1], tiles[2]], 'green');
        }, wait: 4000 },
        { line: [11], say: '14:05: <b>roll back</b> the query embedder to v1. Recall returns to 0.92 at once. Total impact: <b>4 h 05 min</b>. Mitigate first, then fix properly.', run: function (a) {
          paint(a, plane + ' vdb-d-se-q1 ' + tiles.join(' '));
          tlUpTo(a, 3, TT);
          metrics(a, REC.ok, 3);
        }, wait: 3800 },
        { line: [13, 14, 15], say: 'The proper upgrade: re-embed all 2.4M documents with v2 into a <b>new index</b>, docs_v2, at 800 docs a second: <b>50 minutes</b>. docs_v1 keeps serving meanwhile.', run: function (a) {
          paint(a, 'vdb-d-se-emb ' + idx.join(' '));
          tlUpTo(a, 4, TT);
          K.tone(a, 'vdb-d-se-emb', 'green');
        }, wait: 4000 },
        { line: [15, 16], say: 'Test docs_v2 with v2 queries on the golden set: <b>0.94</b>, better than before. Then flip the <b>alias</b> to docs_v2 in one step, and keep docs_v1 for a quick rollback.', run: function (a) {
          paint(a, 'vdb-d-se-emb ' + idx.join(' '));
          tlUpTo(a, 5, TT);
          a.text('vdb-d-se-embv', 'embed-v2');
          a.text('vdb-d-se-i2v', 'embed-v2 · serving · recall 0.94');
          a.text('vdb-d-se-alv', 'alias “search” → docs_v2');
          K.tone(a, 'vdb-d-se-i2', 'green'); K.tone(a, 'vdb-d-se-i1', 'gray');
          K.tone(a, 'vdb-d-se-emb', 'green');
        }, wait: 4200 },
        { line: [18, 19, 20, 21, 22, 23, 24], say: 'Prevention: store the <b>model id</b> with every index, refuse queries from a different model, and run the golden set in CI and as a canary after every deploy.', run: function (a) {
          paint(a, 'vdb-d-se-emb vdb-d-se-n vdb-d-se-moral ' + idx.join(' '));
          tlUpTo(a, 5, TT);
          a.text('vdb-d-se-embv', 'embed-v2');
          a.text('vdb-d-se-i2v', 'embed-v2 · serving · recall 0.94');
          a.text('vdb-d-se-alv', 'alias “search” → docs_v2');
          K.tone(a, 'vdb-d-se-i2', 'green'); K.tone(a, 'vdb-d-se-i1', 'gray');
          K.tone(a, 'vdb-d-se-emb', 'green');
          K.tone(a, 'vdb-d-se-n', 'blue');
          a.text('vdb-d-se-n', 'Blameless finding: the system allowed a silent mismatch. The fix is a <b>guard</b> and a <b>quality alert</b>, not a person.');
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 4. Multi-tenancy ======================= */
  (function () {
    var K = V.kit(), I = K.I;
    var TEN = 1200, SMALL = 1180, LARGE = 20, P95 = 40, P95_NOISY = 180;
    if (SMALL + LARGE !== TEN || P95_NOISY / P95 !== 4.5) throw new Error('multi-tenancy: data');
    /* dots inside the shared index: tenant (0 A, 1 B, 2 C), x, y */
    var DT = [[0, 290, 110], [1, 330, 130], [2, 380, 105], [0, 420, 150], [2, 470, 120], [1, 510, 160], [2, 300, 190], [0, 350, 210],
      [2, 400, 180], [1, 450, 220], [2, 500, 200], [0, 530, 240], [2, 320, 250], [1, 380, 240], [2, 460, 260]];
    var TC = ['blue', 'amber', 'green'], TN = ['A', 'B', 'C'];
    var dts = DT.map(function (d, i) { return 'vdb-d-mt-d' + i; });
    var own = ['vdb-d-mt-x0', 'vdb-d-mt-x1', 'vdb-d-mt-x2'];
    var tiles = ['vdb-d-mt-t0', 'vdb-d-mt-t1', 'vdb-d-mt-t2'];
    var tenDots = function (t) { return dts.filter(function (id, i) { return DT[i][0] === t; }); };
    var dimOthers = function (a, keep) { DT.forEach(function (d, i) { if (keep.indexOf(d[0]) < 0) a.add(dts[i], 'dim'); }); };
    var res = function (a, list) { a.text('vdb-d-mt-rv', list); };
    var shared = 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-sh vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res ' + dts.join(' ');
    var paint = K.paint;

    S.push({
      level: 'pro', id: 'multi-tenancy', title: 'Multi-Tenancy', pillar: 'SaaS', file: 'tenancy.py',
      tag: 'One search service, many customers. A <b>shared index with a tenant filter</b> is cheap but every query must carry the filter; an <b>index per tenant</b> isolates by design but costs more. Most SaaS products mix the two.',
      code: [
        '# Hikari Support: one search service, 1,200 tenants',
        'TENANTS = {"small": 1180, "large": 20}  # <50k / >1M vectors',
        '',
        'def search(index, q_vec, token, k=10):',
        '    tenant = token["tenant"]   # from the signed token,',
        '    if not tenant:             # never from the request body',
        '        raise PermissionError("no tenant")',
        '    return index.query(q_vec, k=k,',
        '                       filter={"tenant_id": tenant})',
        '',
        'def route(size):               # tiered layout',
        '    return "own index" if size == "large" else "shared + filter"',
        '',
        'print(sum(TENANTS.values()))   # 1200',
        'print(route("small"), "|", route("large"))',
        '',
        '# CI test: a tenant-A token must never see tenant-B ids',
        '# offboarding: drop the tenant index, or delete by',
        '# filter and compact the shared index'
      ].join('\n'),
      html: LL.svg(K.wire('vdb-d-mt-w0', 'M 120 116 L 120 150', { cls: 'vdb-w' }) + K.wire('vdb-d-mt-w1', 'M 222 184 L 262 184', { cls: 'vdb-w' }) +
        K.wire('vdb-d-mt-w2', 'M 562 184 L 586 184', { cls: 'vdb-w' })) +
        [['tenants', comma(TEN)], ['small · under 50k vectors', comma(SMALL)], ['large · over 1M vectors', String(LARGE)]].map(function (t, i) {
          return I(tiles[i], 20 + i * 256, 300, '<i>' + t[0] + '</i><b>' + t[1] + '</b>', { w: 248, h: 64, cls: 'vdb-tile', tone: ['purple', 'blue', 'green'][i] });
        }).join('') +
        I('vdb-d-mt-u', 20, 70, '<b>' + K.dyn('vdb-d-mt-uv', 'user of tenant A') + '</b><small style="display:block" class="vdb-lbl">token: tenant = A</small>', { w: 200, cls: 'vdb-box', tone: 'blue' }) +
        I('vdb-d-mt-api', 20, 156, '<div class="hd">search API</div>' + K.dyn('vdb-d-mt-apiv', 'adds filter tenant_id = A'), { w: 200, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-d-mt-sh', 264, 70, '<span class="vdb-lbl">' + K.dyn('vdb-d-mt-shv', 'shared index · tagged by tenant_id') + '</span>', { w: 296, h: 216, cls: 'vdb-box', tone: 'gray' }) +
        DT.map(function (d, i) { return I(dts[i], d[1], d[2], '<b>' + TN[d[0]] + '</b>', { cls: 'vdb-dot vdb-sm', tone: TC[d[0]] }); }).join('') +
        own.map(function (id, t) {
          return I(id, 264, 70 + t * 74, '<div class="vdb-d-idx">' + fmt('tenant {0} index', TN[t]) + '<small>' + K.dyn(id + 'v', 'own collection / namespace') + '</small></div>', { w: 296, h: 64, cls: 'vdb-box', tone: TC[t] });
        }).join('') +
        I('vdb-d-mt-res', 588, 70, '<div class="hd">results</div><span class="vdb-d-res">' + K.dyn('vdb-d-mt-rv', '') + '</span>', { w: 192, h: 216, cls: 'vdb-box', tone: 'gray' }) +
        I('vdb-d-mt-n', 20, 300, '–', { w: 760, cls: 'vdb-note' }) +
        moral(K, 'vdb-d-mt-moral', 'Isolate where it is cheap, enforce the filter everywhere else'),
      steps: [
        { line: [0, 1], say: 'Hikari Support serves <b>1,200</b> customer companies (tenants) from one search service. Most are small; 20 are very large.', run: function (a) {
          paint(a, tiles.join(' '));
        }, wait: 3400 },
        { line: [3, 7, 8], say: 'Model 1: <b>one shared index</b>. Every vector carries a tenant_id, and every query adds <b>filter tenant_id = A</b>. Tenant A sees only A’s documents.', run: function (a) {
          paint(a, shared + ' ' + tiles.join(' '));
          dimOthers(a, [0]);
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 3800 },
        { line: [7, 8], say: 'Then a new “similar tickets” endpoint ships <b>without the filter</b>. Tenant A’s user now sees a <b>tenant B</b> document. That is a data breach, not a bug.', run: function (a) {
          paint(a, shared + ' vdb-d-mt-n');
          a.text('vdb-d-mt-apiv', 'filter: (none!)'); K.tone(a, 'vdb-d-mt-api', 'red');
          res(a, 'A-doc-12<br>B-doc-31<br>A-doc-40');
          K.tone(a, 'vdb-d-mt-res', 'red');
          tenDots(1).forEach(function (id) { a.add(id, 'glow'); });
          K.tone(a, 'vdb-d-mt-n', 'red');
          a.text('vdb-d-mt-n', 'One missing line exposed another customer’s data. Filters that depend on every developer remembering them will be forgotten.');
        }, wait: 4200 },
        { line: [4, 5, 6, 16], say: 'Fix: the API takes the tenant from the <b>signed token</b> and adds the filter itself. A query without a tenant is refused, and a CI test checks that A can never see B.', run: function (a) {
          paint(a, shared + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', 'filter from token · enforced'); K.tone(a, 'vdb-d-mt-api', 'green');
          dimOthers(a, [0]);
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 4000 },
        { line: [10, 11], say: 'Model 2: <b>an index per tenant</b> (a collection or namespace). Isolation by construction, per-tenant settings, easy deletion. But 1,200 indexes, most tiny, add overhead.', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res ' + own.join(' ') + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', 'routes to tenant A’s index'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.add([own[1], own[2]], 'dim');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 4000 },
        { line: [1], say: '<b>Noisy neighbour</b>: in a shared index, large tenant C re-indexes 3M vectors. Everyone’s p95 rises from 40 ms to <b>180 ms</b> (example), though only C changed anything.', run: function (a) {
          paint(a, shared + ' vdb-d-mt-n');
          a.text('vdb-d-mt-apiv', 'filter from token · enforced'); K.tone(a, 'vdb-d-mt-api', 'green');
          tenDots(2).forEach(function (id) { a.add(id, 'glow'); });
          res(a, 'p95 40 ms → 180 ms');
          K.tone(a, 'vdb-d-mt-res', 'amber');
          K.tone(a, 'vdb-d-mt-n', 'amber');
          a.text('vdb-d-mt-n', 'Shared resources mean shared pain: big tenants’ bulk jobs slow down the small ones.');
        }, wait: 4000 },
        { line: [10, 11, 14], say: 'Model 3, <b>tiered</b>: the 1,180 small tenants share one index with the enforced filter; the <b>20 large</b> tenants each get their own. Cheap for the many, isolated for the heavy.', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res ' + own.join(' ') + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', 'small → shared · large → own'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.text(own[0] + 'v', 'shared · 1,180 small tenants');
          a.text(own[1] + 'v', 'large tenant · own index');
          a.text(own[2] + 'v', 'large tenant · own index');
          K.tone(a, own[0], 'purple');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 4200 },
        { line: [17, 18], say: '<b>Offboarding</b>: when a tenant leaves, dropping its own index is instant and complete. In the shared index it is a delete by filter, then compaction to remove the tombstones.', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res vdb-d-mt-n ' + own.join(' '));
          a.text('vdb-d-mt-apiv', 'small → shared · large → own'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.text(own[0] + 'v', 'shared · delete by filter + compact');
          a.text(own[1] + 'v', 'tenant left · index dropped');
          a.text(own[2] + 'v', 'large tenant · own index');
          K.tone(a, own[0], 'purple'); K.tone(a, own[1], 'red'); a.add(own[1], 'dim');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
          K.tone(a, 'vdb-d-mt-n', 'blue');
          a.text('vdb-d-mt-n', 'Contracts often require proof of deletion: know where every tenant’s vectors, backups and replicas live.');
        }, wait: 4200 },
        { line: [0], say: 'Choose isolation per tier, and make the tenant filter impossible to forget: enforced in one place, tested in CI.', run: function (a) {
          paint(a, 'vdb-d-mt-u vdb-d-mt-api vdb-d-mt-w0 vdb-d-mt-w1 vdb-d-mt-res vdb-d-mt-moral ' + own.join(' ') + ' ' + tiles.join(' '));
          a.text('vdb-d-mt-apiv', 'small → shared · large → own'); K.tone(a, 'vdb-d-mt-api', 'green');
          a.text(own[0] + 'v', 'shared · 1,180 small tenants');
          a.text(own[1] + 'v', 'large tenant · own index');
          a.text(own[2] + 'v', 'large tenant · own index');
          K.tone(a, own[0], 'purple');
          res(a, 'A-doc-12<br>A-doc-40<br>A-doc-7');
          K.tone(a, 'vdb-d-mt-res', 'green');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choosing-a-store': {
      facts: [['pgvector', 'A Postgres extension adding a vector type, distance operators and HNSW / IVFFlat indexes'],
        ['pgvector operators', '&lt;-&gt; L2 distance · &lt;#&gt; negative inner product · &lt;=&gt; cosine distance'],
        ['Dedicated vector DB', 'A database built around vector search, usually with scale-out, filtering and hybrid features'],
        ['Decision record', 'A short note of the options, criteria, scores, decision and exit triggers']],
      pitfalls: ['Choosing on hype or a benchmark of someone else’s data instead of your own golden set.',
        'Forgetting the sync cost: with a separate store, every insert, update and delete must reach two systems.',
        'Never writing exit triggers, so the choice is either never revisited or re-argued every month.'],
      uses: ['Small and mid-size products that already run Postgres often start with pgvector.',
        'Very large or very high-traffic search often moves to a dedicated, scaled-out store.',
        'Proofs of concept: start simple, measure, then decide.'],
      interview: [{ q: 'When would you keep vectors in Postgres with pgvector?', a: 'When the data already lives in Postgres, the scale fits one well-sized database, and you value joins, transactions and one system to run.' },
        { q: 'What is the hidden cost of a separate vector database?', a: 'Keeping it in sync with the source of truth, plus another system to secure, monitor, back up and pay for.' }]
    },
    'sizing-cost': {
      facts: [['Raw size', 'N × d × bytes per number (float32 = 4, float16 = 2)'],
        ['Index overhead', 'Graph links, ids and metadata on top of raw vectors; measure it on a sample'],
        ['Replicas', 'Multiply memory by the number of copies'],
        ['Quantisation', 'PQ or 8-bit codes cut memory, usually with a re-scoring step to protect recall']],
      pitfalls: ['Sizing from raw vectors only and forgetting overhead and replicas.',
        'Planning for 100% RAM use; leave headroom for growth and for rebuilds and compaction.',
        'Comparing options on cost alone without the recall each one delivers.'],
      uses: ['Budget requests for a new semantic search or RAG feature.',
        'Choosing between float32, float16 and quantised indexes.',
        'Capacity planning as the document count grows each quarter.'],
      interview: [{ q: 'How much RAM for 20M vectors of 1,024 float32 numbers, 1.5× overhead, 2 replicas?', a: '20M × 1,024 × 4 B = 81.92 GB; × 1.5 = 122.88 GB; × 2 = 245.76 GB.' },
        { q: 'How can you cut that memory without losing much quality?', a: 'Use float16 or quantisation (for example PQ), keep full vectors on SSD for re-scoring, and verify recall on a golden set.' }]
    },
    'stale-embeddings': {
      facts: [['Embedding space', 'Each model has its own; vectors from two models cannot be compared'],
        ['Silent failure', 'Same vector size means no error: only quality drops'],
        ['Index alias', 'A stable name pointing at a versioned index, switched in one step'],
        ['Golden set', 'Fixed queries with known good results, run after every change']],
      pitfalls: ['Upgrading the query model without re-embedding the documents (or the other way round).',
        'Monitoring only errors and latency, never result quality.',
        'Deleting the old index right after a cut-over, leaving no fast rollback.'],
      uses: ['Planned embedding-model upgrades: re-embed into a new index, evaluate, flip an alias.',
        'Storing the model name and version as index metadata and checking it on every query.',
        'Canary checks that run the golden set right after a deploy.'],
      interview: [{ q: 'Why did nothing fail when the query model changed?', a: 'The new model returned vectors of the same length, so every operation was valid; the numbers just meant something else.' },
        { q: 'How do you upgrade an embedding model safely?', a: 'Re-embed all documents into a new index, evaluate on a golden set, switch an alias in one step, and keep the old index for rollback.' }]
    },
    'multi-tenancy': {
      facts: [['Tenant', 'One customer organisation whose data must stay separate'],
        ['Shared index + filter', 'Cheap and simple; the tenant filter must be enforced on every query'],
        ['Index per tenant', 'Collection or namespace per tenant: strong isolation, more overhead'],
        ['Noisy neighbour', 'One tenant’s load degrading others on shared resources'],
        ['Tiered tenancy', 'Small tenants shared, large ones isolated']],
      pitfalls: ['Taking the tenant id from the request body instead of the authenticated token.',
        'Relying on each endpoint to add the filter instead of one enforced layer.',
        'Deleting a tenant by tombstones only and never compacting, so the data still sits on disk.'],
      uses: ['B2B SaaS search and RAG features over each customer’s own documents.',
        'Enterprise plans that sell a dedicated index as an isolation feature.',
        'Per-tenant quotas and rate limits to contain noisy neighbours.'],
      interview: [{ q: 'How do you stop cross-tenant leaks in a shared vector index?', a: 'Derive the tenant from the auth token, inject the filter in one server-side layer, reject queries without it, and test it in CI.' },
        { q: 'When would you give a tenant its own index?', a: 'When it is large, has a contractual isolation need, or its load disturbs others; small tenants can share with an enforced filter.' }]
    }
  });
})();
