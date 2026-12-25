/* Search & Ranking track: Real-world lessons (level 'pro'): online tests, an incident, and learning from clicks.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one draw(a, k) that paints the full end state of step k, so jumping lands on the same picture.
 * Every class and id starts with tsrk- (shared CSS in core.css, lesson bits in realworld.css).
 * Uses the helpers in window.TSRK from core.js. Companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSRK;
  var S = [];

  /* ======================= 1. A/B testing a ranking change ======================= */
  var AB_N = 40000, AB_CA = 12400, AB_CB = 12800;
  var AB_PA = AB_CA / AB_N, AB_PB = AB_CB / AB_N;
  var AB_POOL = (AB_CA + AB_CB) / (2 * AB_N);
  var AB_SE = Math.sqrt(AB_POOL * (1 - AB_POOL) * (2 / AB_N));
  var AB_Z = (AB_PB - AB_PA) / AB_SE;
  var AB_ROWS = [
    ['Searches', '40,000', '40,000'],
    ['Click-through rate', K.pct(AB_PA), K.pct(AB_PB)],
    ['Add to cart per search', '6.0%', '6.3%'],
    ['Zero-result rate', '2.1%', '2.1%'],
    ['Latency p95 (budget 200 ms)', '140 ms', '185 ms']
  ];
  K.check(AB_PA === 0.31 && AB_PB === 0.32 && AB_POOL === 0.315 && K.f(AB_SE, 5) === '0.00328' && K.f(AB_Z, 2) === '3.04', 'ab-test-search');

  var A = K.builder('tsrk-ab-');
  var abKv = function (side) {
    return AB_ROWS.map(function (r, i) { return '<div class="tsrk-kv" id="' + A.id(side + 'k' + i) + '"><i>' + r[0] + '</i><b id="' + A.id(side + 'v' + i) + '"></b></div>'; }).join('');
  };
  var AB_SHOW = [0, 0, 1, 2, 2, 5, 5, 5, 5]; /* how many metric rows are filled at each step */
  var abNotes = [
    ['blue', 'Offline: on 400 judged queries, ranker B lifts nDCG@10 from 0.712 to 0.741.'],
    ['gray', 'Users are split by a hash of their user id, so each person always sees the same ranker.'],
    ['green', 'Sample ratio check: 40,000 searches on each side, as planned. A lopsided split would mean a bug, not a result.'],
    ['blue', 'After two full weeks: click-through rate 31.0% for A, 32.0% for B. That is +1.0 point.'],
    ['blue', 'Pooled rate 0.315 · standard error 0.00328 · z = 0.010 ÷ 0.00328 = <b>3.04</b>'],
    ['green', '|z| = 3.04 is above 1.96, so the lift is very unlikely to be noise at the 5% level.'],
    ['amber', 'Guardrails: zero results unchanged, add to cart up, but p95 latency rose from 140 to 185 ms, close to the 200 ms budget.'],
    ['green', 'Decision: ship B, keep a small holdback group for a few weeks, and open a ticket to win back the latency.'],
    ['green', 'Decision: ship B, keep a small holdback group for a few weeks, and open a ticket to win back the latency.']
  ];
  var abDraw = function (a, k) {
    var keys = ['off', 'note'];
    if (k >= 1) keys = keys.concat(['la', 'lb']);
    if (k >= 4) keys.push('z');
    if (k === 8) keys.push('moral');
    A.paint(a, keys);
    var n = abNotes[k];
    A.say(a, 'note', n[0], n[1]);
    AB_ROWS.forEach(function (r, i) {
      var on = i < AB_SHOW[k] || (k === 2 && i === 0);
      a.text(A.id('av' + i), on ? r[1] : '');
      a.text(A.id('bv' + i), on ? r[2] : '');
      a.rm(A.ids(['ak' + i, 'bk' + i]), 'tsrk-ab-hl tsrk-ab-warn');
    });
    if (k === 2) a.add(A.ids(['ak0', 'bk0']), 'tsrk-ab-hl');
    if (k === 3 || k === 4 || k === 5) a.add(A.ids(['ak1', 'bk1']), 'tsrk-ab-hl');
    if (k === 6) a.add(A.ids(['bk4']), 'tsrk-ab-warn');
    a.text(A.id('zv'), k >= 5 ? 'z = 3.04 > 1.96 · significant' : 'z = 3.04');
    K.tone(a, A.id('z'), k >= 5 ? 'green' : 'purple');
    K.tone(a, A.id('lb'), k >= 7 ? 'green' : 'blue');
  };
  var abR = K.steps(abDraw);

  S.push({
    level: 'pro', id: 'ab-test-search', title: 'A/B Testing a Ranking Change', pillar: 'Experiments', file: 'ab_test.py',
    tag: 'An offline win is a promise, not a result. An <b>A/B test</b> shows whether real users do better, a <b>significance test</b> says whether the difference is bigger than noise, and <b>guardrails</b> catch what the main metric hides.',
    code: [
      'import math',
      '# fictional shop, two weeks, users split 50/50 by hash(user_id)',
      'n_a = n_b = 40_000                 # searches per arm',
      'clicks_a, clicks_b = 12_400, 12_800',
      'p_a, p_b = clicks_a / n_a, clicks_b / n_b      # 0.310  0.320',
      '',
      'p = (clicks_a + clicks_b) / (n_a + n_b)       # pooled 0.315',
      'se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))',
      'z = (p_b - p_a) / se',
      'print(round(se, 5), round(z, 2))              # 0.00328 3.04',
      'significant = abs(z) > 1.96                   # 5% level, two-sided',
      '',
      'GUARDRAILS = {"zero_result_rate": ("<=", 0.021),',
      '              "latency_p95_ms":  ("<=", 200)}',
      'b_metrics = {"zero_result_rate": 0.021, "latency_p95_ms": 185}',
      'ok = all(b_metrics[m] <= lim for m, (_, lim) in GUARDRAILS.items())',
      'print("ship" if significant and ok else "hold")  # ship'
    ].join('\n'),
    html:
      A.item('off', 20, 10, '<b>Offline</b>: ranker B, nDCG@10 0.712 → 0.741 on 400 judged queries', { w: 760, cls: 'tsrk-card blue' }) +
      A.item('la', 20, 62, '<div class="hd">A: current ranker (50%)</div>' + abKv('a'), { w: 370, cls: 'tsrk-card gray' }) +
      A.item('lb', 410, 62, '<div class="hd">B: new ranker (50%)</div>' + abKv('b'), { w: 370, cls: 'tsrk-card blue' }) +
      A.item('z', 20, 236, 'z = (p<sub>B</sub> − p<sub>A</sub>) ÷ √(p(1 − p)(1/n<sub>A</sub> + 1/n<sub>B</sub>)) · <b id="' + A.id('zv') + '"></b>', { w: 760, cls: 'tsrk-formula' }) +
      A.note('note', 20, 300, 760) +
      A.moral('moral', 398, 'Offline to choose, online to decide, guardrails to stay safe'),
    steps: [
      { line: [1], say: 'Our fictional shop has a new ranker B. Offline it wins on the judgment set. But judges are not shoppers, so we test it on real traffic.', run: abR(0), wait: 3600 },
      { line: [1, 2], say: 'Split <b>users</b>, not single searches, by hashing the user id. A person who saw B on Monday must still see B on Tuesday, or the comparison blurs.', run: abR(1), wait: 3800 },
      { line: [2], say: 'First check the split itself: the <b>sample ratio</b>. 40,000 searches on each side, as designed. A 52/48 split in a planned 50/50 test usually means a bug in assignment or logging.', run: abR(2), wait: 4000 },
      { line: [3, 4], say: 'After two full weeks, so every weekday is counted twice: click-through rate <b>31.0%</b> for A and <b>32.0%</b> for B.', run: abR(3), wait: 3600 },
      { line: [6, 7, 8, 9], say: 'Is +1 point real? A <b>two-proportion z-test</b>: pool the rates, compute the standard error, divide the difference by it. z = <b>3.04</b>.', run: abR(4), wait: 3800 },
      { line: [10], say: 'A |z| above 1.96 means a difference this large would be rare if the rankers were equal (two-sided, 5% level). Decide the metric and the test length before you start, not after peeking.', run: abR(5), wait: 4000 },
      { line: [12, 13, 14, 15], say: '<b>Guardrails</b> are metrics that must not get worse. Zero results are flat, carts are up, but p95 latency rose to 185 ms, close to the 200 ms budget.', run: abR(6), wait: 3800 },
      { line: [16], say: 'Ship B, keep a small <b>holdback</b> on A to confirm the effect lasts, and fix the latency before it eats the gain. Interleaving tests can detect such preferences with fewer users.', run: abR(7), wait: 3800 },
      { line: [16], say: 'Offline metrics pick candidates quickly; only an online test with guardrails decides what ships.', run: abR(8), wait: 3200 }
    ]
  });

  /* ======================= 2. Incident: zero results after a deploy ======================= */
  var ZR_T = ['09:20', '09:30', '09:40', '09:50', '10:00', '10:10', '10:20', '10:30', '10:40', '10:50', '11:00', '11:10'];
  var ZR_V = [3.0, 3.2, 3.1, 3.1, 11.4, 11.9, 11.8, 11.6, 3.3, 3.1, 3.0, 3.1];
  var ZR_PER = 9000; /* searches per 10 minutes */
  var ZR_BASE = K.sum(ZR_V.slice(0, 4)) / 4;
  var ZR_BAD = ZR_V.slice(4, 8);
  var ZR_EXTRA = Math.round(K.sum(ZR_BAD.map(function (v) { return (v - ZR_BASE) / 100 * ZR_PER; })));
  K.check(K.f(ZR_BASE, 1) === '3.1' && ZR_EXTRA === 3087 && ZR_V.length === ZR_T.length, 'zero-results-incident');

  var Z = K.builder('tsrk-zr-');
  var zX = function (i) { return 52 + i * 36; }, zY = function (v) { return 214 - v * 14; };
  var zChart = '<svg width="470" height="250" viewBox="0 0 470 250">' +
    [0, 5, 10].map(function (v) { return '<line class="gl" x1="44" x2="460" y1="' + zY(v) + '" y2="' + zY(v) + '"/><text x="38" y="' + (zY(v) + 4) + '" text-anchor="end">' + v + '%</text>'; }).join('') +
    '<line class="gl tsrk-zr-th" x1="44" x2="460" y1="' + zY(6) + '" y2="' + zY(6) + '"/><text class="tsrk-zr-tht" x="460" y="' + (zY(6) - 5) + '" text-anchor="end">alert at 6%</text>' +
    '<path class="ax" d="M44 14 V214 H462"/>' +
    ZR_T.map(function (t, i) { return i % 2 ? '' : '<text x="' + zX(i) + '" y="232" text-anchor="middle">' + t + '</text>'; }).join('') +
    '<line id="' + Z.id('mk1') + '" class="tsrk-zr-mk" x1="' + (zX(4) - 4) + '" x2="' + (zX(4) - 4) + '" y1="14" y2="214"/>' +
    '<text id="' + Z.id('mk1t') + '" class="k c" x="' + (zX(4) - 8) + '" y="26" text-anchor="end">deploy 4.18</text>' +
    '<line id="' + Z.id('mk2') + '" class="tsrk-zr-mk g" x1="' + (zX(8) - 4) + '" x2="' + (zX(8) - 4) + '" y1="14" y2="214"/>' +
    '<text id="' + Z.id('mk2t') + '" class="k b" x="' + zX(8) + '" y="26">rollback</text>' +
    ZR_V.map(function (v, i) {
      return (i ? '<line id="' + Z.id('s' + i) + '" class="ln b" x1="' + zX(i - 1) + '" y1="' + zY(ZR_V[i - 1]) + '" x2="' + zX(i) + '" y2="' + zY(v) + '"/>' : '') +
        '<circle id="' + Z.id('p' + i) + '" class="dt ' + (v > 6 ? 'c' : 'b') + '" r="4.5" cx="' + zX(i) + '" cy="' + zY(v) + '"/>';
    }).join('') +
    '</svg>';
  var ZR_UPTO = [3, 4, 6, 7, 7, 8, 11, 11, 11, 11]; /* last point shown at each step */
  var zTl = [['10:00', 'Release 4.18 deployed'], ['10:20', 'Alert: zero results > 6% · on-call paged'], ['10:31', 'Cause found: query analyser'], ['10:40', 'Rolled back to 4.17']];
  var ZR_TL = [0, 1, 2, 2, 3, 4, 4, 4, 4, 4];
  var zNotes = [
    ['gray', 'Normal: about 3% of searches on the fictional shop Sorano Market return nothing.'],
    ['red', '10:00, release 4.18 goes out. Ten minutes later, 11.4% of searches return nothing.'],
    ['amber', 'The alert needs two intervals above 6%, so it fires at 10:20 and pages the on-call engineer.'],
    ['blue', 'The failing queries share a pattern: half-width katakana and full-width letters.'],
    ['red', 'Index side: ｽﾆｰｶｰ → スニーカー. Query side in 4.18: ｽﾆｰｶｰ stays as typed. They no longer meet.'],
    ['green', '10:40, rollback to 4.17. The rate is back to 3.3% at once. Stop the damage first, then repair.'],
    ['blue', 'Impact: 4 intervals × 9,000 searches × (11.7% − 3.1%) ≈ <b>3,087</b> extra empty result pages.'],
    ['purple', 'Fixes: put NFKC back in the query analyser, test that index and query analysers match, and add a golden-query check to CI.'],
    ['purple', 'The postmortem is blameless: the review step had no test that could have caught it. Now it has.'],
    ['purple', 'The postmortem is blameless: the review step had no test that could have caught it. Now it has.']
  ];
  var zDraw = function (a, k) {
    var keys = ['ch', 'tl', 'note'];
    if (k === 3) keys.push('qs');
    if (k === 4) keys.push('an');
    if (k >= 7) keys.push('fix');
    if (k === 9) keys.push('moral');
    Z.paint(a, keys);
    var n = zNotes[k];
    Z.say(a, 'note', n[0], n[1]);
    var up = ZR_UPTO[k];
    ZR_V.forEach(function (v, i) {
      if (i <= up) a.rm(Z.id('p' + i), 'off'); else a.add(Z.id('p' + i), 'off');
      if (i) { if (i <= up) a.rm(Z.id('s' + i), 'off'); else a.add(Z.id('s' + i), 'off'); }
    });
    if (k >= 1) a.rm(Z.ids(['mk1', 'mk1t']), 'off'); else a.add(Z.ids(['mk1', 'mk1t']), 'off');
    if (k >= 5) a.rm(Z.ids(['mk2', 'mk2t']), 'off'); else a.add(Z.ids(['mk2', 'mk2t']), 'off');
    zTl.forEach(function (e, i) {
      var id = Z.id('t' + i);
      if (i < ZR_TL[k]) a.rm(id, 'tsrk-zr-off'); else a.add(id, 'tsrk-zr-off');
    });
    K.tone(a, Z.id('tl'), k >= 5 ? 'green' : k >= 1 ? 'red' : 'gray');
  };
  var zR = K.steps(zDraw);

  S.push({
    level: 'pro', id: 'zero-results-incident', title: 'Incident: Zero Results After a Deploy', pillar: 'Operations', file: 'postmortem.md', lang: 'notes',
    tag: 'A config change quietly breaks text normalisation and one search in nine finds nothing. Follow the incident from <b>alert</b> to <b>rollback</b> to the <b>test</b> that stops it coming back.',
    code: [
      '# Postmortem: zero-result spike, release 4.18 (fictional)',
      '## Impact',
      '- 10:00-10:40: zero-result rate 3.1% -> 11.7% (avg)',
      '- ~3,087 extra empty result pages (4 x 9,000 searches)',
      '## Detection',
      '- Alert: zero_result_rate > 6% for 2 intervals -> 10:20',
      '## Root cause',
      '- Analysis settings moved into a new index template',
      '- The query analyser lost its NFKC normaliser',
      '- Index: "ｽﾆｰｶｰ" -> "スニーカー"; query: "ｽﾆｰｶｰ" unchanged',
      '## Mitigation',
      '- 10:40 rollback to 4.17; rate back to 3.3% by 10:50',
      '## Actions',
      '- Restore NFKC in the query analyser (owner: search team)',
      '- CI: analyse(q) at index and query time must match',
      '- CI: golden queries (incl. full-width forms) must return results',
      '- Dashboard: zero-result rate by query script and device',
      '## What went well / what we learn',
      '- Alert and rollback worked; review had no test for analysers'
    ].join('\n'),
    html:
      Z.item('ch', 20, 20, '<div class="tsrk-lane-l">Zero-result rate per 10 minutes</div>' + zChart, { w: 470, h: 270, cls: 'tsrk-chart' }) +
      Z.item('tl', 510, 20, '<div class="hd">Timeline</div>' + zTl.map(function (e, i) {
        return '<div class="tsrk-kv tsrk-zr-ev" id="' + Z.id('t' + i) + '"><b>' + e[0] + '</b><i>' + e[1] + '</i></div>';
      }).join(''), { w: 270, cls: 'tsrk-card gray' }) +
      Z.item('qs', 510, 186, '<div class="tsrk-lane-l">Top zero-result queries</div><span class="tsrk-w miss">ｽﾆｰｶｰ</span><span class="tsrk-w miss">Ｔシャツ</span><span class="tsrk-w miss">ﾘｭｯｸ</span>', { w: 270, cls: 'tsrk-card amber' }) +
      Z.item('an', 510, 186, '<div class="tsrk-lane-l">analyse("ｽﾆｰｶｰ")</div><div class="tsrk-kv"><i>at index time</i><b>スニーカー</b></div><div class="tsrk-kv"><i>at query time (4.18)</i><b>ｽﾆｰｶｰ</b></div>', { w: 270, cls: 'tsrk-card red' }) +
      Z.item('fix', 510, 186, '<div class="hd">Actions</div>Restore NFKC · analyser parity test · golden queries in CI', { w: 270, cls: 'tsrk-card purple' }) +
      Z.note('note', 20, 312, 760) +
      Z.moral('moral', 398, 'Watch zero results, roll back fast, then add the test'),
    steps: [
      { line: [0], say: 'Sorano Market, a fictional Japanese online shop. On a normal morning about <b>3%</b> of searches return no results: typos, products it does not sell.', run: zR(0), wait: 3600 },
      { line: [7, 8], say: 'At 10:00 release 4.18 goes out. It moves analysis settings into a new index template. Ten minutes later, <b>11.4%</b> of searches find nothing.', run: zR(1), wait: 3800 },
      { line: [4, 5], say: 'The alert waits for two bad intervals, to avoid paging on a blip, then fires at 10:20. The on-call engineer opens the zero-result dashboard.', run: zR(2), wait: 3800 },
      { line: [9], say: 'The top failing queries share one trait: <b>half-width katakana</b> and <b>full-width</b> letters, typed on many phones and older PCs in Japan.', run: zR(3), wait: 3800 },
      { line: [7, 8, 9], say: 'Running the analyser both ways shows it: documents were normalised with NFKC, but the new <b>query analyser</b> skipped it. ｽﾆｰｶｰ never meets スニーカー.', run: zR(4), wait: 4000 },
      { line: [10, 11], say: 'At 10:40 the team <b>rolls back</b> to 4.17 instead of patching live. The rate drops to 3.3% at the next reading.', run: zR(5), wait: 3600 },
      { line: [1, 2, 3], say: 'Size the impact with the data: four bad intervals of 9,000 searches, 8.6 points above normal, about <b>3,087</b> empty result pages.', run: zR(6), wait: 3800 },
      { line: [12, 13, 14, 15, 16], say: 'Actions that make it impossible to repeat: restore NFKC, a <b>parity test</b> that runs the same text through both analysers, and <b>golden queries</b> in CI, including full-width forms.', run: zR(7), wait: 4000 },
      { line: [17, 18], say: 'The write-up is <b>blameless</b>: it asks why the process let the change through, not who made it.', run: zR(8), wait: 3400 },
      { line: [5, 11], say: 'Zero-result rate is a cheap, early health signal for any search system. Put it on the dashboard and alert on it.', run: zR(9), wait: 3200 }
    ]
  });

  /* ======================= 3. Learning from clicks: position bias ======================= */
  var CB_ITEMS = ['Rain jacket, navy', 'Waterproof jacket, light', 'Hooded shell', 'Packable poncho'];
  var CB_IMP = 10000, CB_CL = [3000, 1800, 1200, 900], CB_PROP = [1.0, 0.6, 0.4, 0.3];
  var CB_CTR = CB_CL.map(function (c) { return c / CB_IMP; });
  var CB_DEB = CB_CTR.map(function (c, i) { return c / CB_PROP[i]; });
  var CB_GEM = { t: 'Storm jacket, olive', pos: 3, imp: 2000, cl: 300 };
  var CB_GEM_CTR = CB_GEM.cl / CB_GEM.imp, CB_GEM_DEB = CB_GEM_CTR / CB_PROP[CB_GEM.pos - 1];
  K.check(CB_DEB.every(function (d) { return K.f(d, 2) === '0.30'; }) && CB_GEM_CTR === 0.15 && K.f(CB_GEM_DEB, 3) === '0.375', 'click-bias');

  var C = K.builder('tsrk-cb-');
  var cbRows = K.range(5).map(function (i) { return 'r' + i; });
  var cbData = CB_ITEMS.map(function (t, i) { return { pos: i + 1, t: t, imp: CB_IMP, cl: CB_CL[i], ctr: CB_CTR[i], prop: CB_PROP[i], deb: CB_DEB[i] }; })
    .concat([{ pos: CB_GEM.pos, t: CB_GEM.t, imp: CB_GEM.imp, cl: CB_GEM.cl, ctr: CB_GEM_CTR, prop: CB_PROP[CB_GEM.pos - 1], deb: CB_GEM_DEB }]);
  var cbNotes = [
    ['gray', 'One week of logs for the query <b>rain jacket</b>: each item at its usual rank.'],
    ['red', 'Naive reading: the item at rank 1 is more than three times as good as the item at rank 4.'],
    ['blue', 'Swap test: for a small share of traffic, randomly swap rank 1 with rank k. The <b>same</b> item gets fewer clicks lower down.'],
    ['blue', 'The swap test gives the chance a result at each rank is even looked at: 1.0 · 0.6 · 0.4 · 0.3'],
    ['green', 'Debiased CTR = CTR ÷ propensity = 0.30 for all four. They are equally attractive; the gap was <b>position</b>.'],
    ['green', 'Storm jacket, shown at rank 3 in other sessions: 15% CTR ÷ 0.4 = <b>0.375</b>, better than today’s rank 1.'],
    ['purple', 'In training, weight each click by 1 ÷ propensity (inverse propensity weighting), and cap the weight so rare deep clicks do not dominate.'],
    ['amber', 'A ranker trained on its own clicks keeps promoting its old winners. Keep a little randomised traffic so new items get seen.'],
    ['amber', 'A ranker trained on its own clicks keeps promoting its old winners. Keep a little randomised traffic so new items get seen.']
  ];
  var cbDraw = function (a, k) {
    var keys = ['q', 'hd', 'r0', 'r1', 'r2', 'r3', 'note'];
    if (k >= 5) keys.push('r4');
    if (k === 8) keys.push('moral');
    C.paint(a, keys);
    var n = cbNotes[k];
    C.say(a, 'note', n[0], n[1]);
    cbData.forEach(function (d, i) {
      a.text(C.id('r' + i + 'c'), k >= 1 ? K.f(d.ctr, 2) : '');
      a.text(C.id('r' + i + 'p'), k >= 3 ? K.f(d.prop, 1) : '');
      a.text(C.id('r' + i + 'd'), k >= 4 ? K.f(d.deb, i === 4 ? 3 : 2) : '');
      a.css(C.id('r' + i + 'b'), 'width', k >= 4 ? K.pct(d.deb / 0.4) : k >= 1 ? K.pct(d.ctr / 0.4) : '0%');
      var id = C.id('r' + i);
      a.rm(id, 'glow');
      K.tone(a, id, i === 4 ? 'green' : k === 1 ? (i === 0 ? 'green' : 'red') : k >= 4 ? 'blue' : 'gray');
      if (k === 5 && i === 4) a.add(id, 'glow');
      if (k === 2 && i === 3) a.add(id, 'glow');
    });
  };
  var cbR = K.steps(cbDraw);

  S.push({
    level: 'pro', id: 'click-bias', title: 'Learning from Clicks: Position Bias', pillar: 'Feedback', file: 'clicks.py',
    tag: 'Clicks are cheap labels, but people click what is on top. Estimate how likely each rank is to be <b>seen</b>, divide it out, and the click log starts telling the truth about <b>quality</b>.',
    code: [
      '# one week, query "rain jacket", 10,000 impressions per rank',
      'clicks = {1: 3000, 2: 1800, 3: 1200, 4: 900}',
      'ctr = {r: c / 10_000 for r, c in clicks.items()}   # .30 .18 .12 .09',
      '',
      '# examination propensity from a randomised swap test',
      'prop = {1: 1.0, 2: 0.6, 3: 0.4, 4: 0.3}',
      '',
      'debiased = {r: ctr[r] / prop[r] for r in ctr}',
      'print(debiased)    # all 0.30: the gap was position',
      '',
      'gem_ctr = 300 / 2_000              # Storm jacket, shown at rank 3',
      'print(gem_ctr / prop[3])           # 0.375 > 0.30',
      '',
      'def click_weight(rank, cap=10.0):  # inverse propensity weighting',
      '    return min(1 / prop[rank], cap)',
      '',
      '# keep ~1-5% of traffic lightly randomised to keep learning'
    ].join('\n'),
    html:
      C.item('q', 20, 6, 'Query: <b>rain jacket</b> · click log, one week', { cls: 'label' }) +
      C.item('hd', 20, 32, K.cell(40, 'Rank') + K.cell(0, 'Item', 'g') + K.cell(72, 'Shown', 'r') + K.cell(60, 'Clicks', 'r') + K.cell(78, 'Propensity', 'r') + K.cell(96, '') + K.cell(52, 'CTR', 'r') + K.cell(64, 'Debiased', 'r'), { w: 760, h: 24, cls: 'tsrk-row tsrk-head' }) +
      cbData.map(function (d, i) {
        return C.item('r' + i, 20, 60 + 42 * i, K.cell(40, String(d.pos), 'b') + K.cell(0, d.t, 'g') + K.cell(72, d.imp.toLocaleString('en-US'), 'r m') + K.cell(60, d.cl.toLocaleString('en-US'), 'r m') +
          K.cell(78, '', 'r m', C.id('r' + i + 'p')) +
          '<span class="tsrk-bar tsrk-cb-bar"><i id="' + C.id('r' + i + 'b') + '"></i></span>' + K.cell(52, '', 'r b', C.id('r' + i + 'c')) + K.cell(64, '', 'r b', C.id('r' + i + 'd')),
        { w: 760, h: 36, cls: 'tsrk-row gray' });
      }).join('') +
      C.note('note', 20, 290, 760) +
      C.moral('moral', 398, 'Clicks measure attention and quality: separate the two'),
    steps: [
      { line: [0, 1], say: 'The click log for <b>rain jacket</b>: four items, each shown 10,000 times at its usual rank. Clicks fall steeply from rank 1 to rank 4.', run: cbR(0), wait: 3600 },
      { line: [2], say: 'Click-through rates: 0.30, 0.18, 0.12, 0.09. Train a ranker on this as it is and it learns that the top item is three times better than the fourth.', run: cbR(1), wait: 3800 },
      { line: [4], say: 'But a result at rank 4 is often not even looked at. A <b>swap test</b> randomly exchanges two ranks for a small share of traffic and measures how clicks change for the <b>same</b> item.', run: cbR(2), wait: 4000 },
      { line: [5], say: 'That gives each rank an <b>examination propensity</b>: the chance a result there is seen. Here 1.0, 0.6, 0.4 and 0.3.', run: cbR(3), wait: 3600 },
      { line: [7, 8], say: 'Divide CTR by propensity. All four items come out at <b>0.30</b>: equally attractive once seen. The whole gap was <b>position bias</b>.', run: cbR(4), wait: 3800 },
      { line: [10, 11], say: 'Now the useful part. The storm jacket, shown at rank 3 in some sessions, got 15% CTR. Debiased: <b>0.375</b>, better than the current top item.', run: cbR(5), wait: 3800 },
      { line: [13, 14], say: 'In training, weight each click by <b>1 ÷ propensity</b>. Cap the weight: a single click at a rarely seen rank should not outweigh hundreds of others.', run: cbR(6), wait: 3800 },
      { line: [16], say: 'There is also a <b>feedback loop</b>: items never shown never get clicks. A small amount of randomised exploration keeps new products in the race.', run: cbR(7), wait: 3800 },
      { line: [7], say: 'Click data is the cheapest label you will ever get, as long as you correct for where things were shown.', run: cbR(8), wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ab-test-search': {
      facts: [['Randomisation unit', 'Usually the user (or a stable cookie), so each person sees one variant'],
        ['Sample ratio mismatch', 'A split that differs from the plan, a sign of assignment or logging bugs'],
        ['Two-proportion z-test', 'z = difference ÷ standard error; |z| > 1.96 ≈ significant at 5%, two-sided'],
        ['Guardrail metric', 'Must not get worse: latency, zero results, errors, revenue'],
        ['Interleaving', 'Mixes results from both rankers into one list and counts which side gets the clicks']],
      pitfalls: ['Peeking every day and stopping the first time p < 0.05, which inflates false wins.',
        'Running for a few days only, so weekday and weekend behaviour are not both counted.',
        'Splitting by search instead of by user, so one person sees both rankers.',
        'Watching only click-through rate: a ranker can raise clicks and lower purchases.'],
      uses: ['Every ranking change in large e-commerce and content search ships through online tests.',
        'Holdback groups confirm that a gain lasts after launch.'],
      interview: [{ q: 'The offline nDCG improved but the A/B test is flat. Why might that be?', a: 'The judgment set may not match real traffic, the gain may sit in queries few users run, judges and shoppers may value different things, or the test may be too small to detect the effect. Check the query mix, segment the results, and review the power calculation.' }]
    },
    'zero-results-incident': {
      facts: [['Zero-result rate', 'Share of searches that return nothing; a cheap, early health signal'],
        ['Analyser parity', 'Index-time and query-time analysis must produce matching terms'],
        ['Golden queries', 'A saved set of queries with expected behaviour, run in CI before deploys'],
        ['Blameless postmortem', 'An incident review that fixes the process, not the person']],
      pitfalls: ['Patching a live system under pressure instead of rolling back first.',
        'Alerting on a single noisy interval, which trains people to ignore pages.',
        'Testing only with ASCII queries in a market where users type full-width and half-width forms.'],
      uses: ['Search teams track zero-result rate, click-through and latency on one dashboard with alerts.',
        'Analyser and synonym changes go through the same review and CI as code.'],
      interview: [{ q: 'Zero results doubled after a deploy. What do you do first?', a: 'Mitigate: roll back to the last good release if the deploy is the likely cause. Then look at which queries fail, find the root cause offline, add a test that would have caught it, and write a blameless postmortem.' }]
    },
    'click-bias': {
      facts: [['Position bias', 'Higher results get more clicks partly because they are seen more'],
        ['Examination propensity', 'Probability that a result at a given rank is looked at'],
        ['Inverse propensity weighting', 'Weight each click by 1 ÷ propensity to remove the position effect'],
        ['Exploration', 'A small amount of randomised ranking so unseen items can collect feedback']],
      pitfalls: ['Treating raw clicks as relevance labels, which teaches the ranker to repeat its own past order.',
        'Uncapped inverse propensity weights, so a few deep clicks swamp the training data.',
        'Ignoring other biases: thumbnails, prices and badges also change who gets clicked.'],
      uses: ['Unbiased learning to rank from click logs in e-commerce and app stores.',
        'Estimating propensities with result randomisation or by comparing many rankers’ logs.'],
      interview: [{ q: 'How can you estimate position bias without hurting users much?', a: 'Randomise a small share of traffic, for example by swapping the result at rank 1 with the one at rank k, and compare how often the same item is clicked at each rank. Other methods reuse logs from several rankers that placed the same item at different ranks.' }]
    }
  });
})();
