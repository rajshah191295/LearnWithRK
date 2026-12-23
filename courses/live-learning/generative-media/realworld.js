/* Generative Media track — real-world case lessons (builder B): product images for a shop,
 * a review-gated asset pipeline, and cost / speed / quality.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry short fixed keys.
 * CSS: realworld.css (every class and id prefixed gmd-b-; shared helpers come from advanced.css).
 * Prices, scores and rates are fictional and illustrative. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var PF = 'gmd-b-';
  var P = function (s) {
    return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return PF + x; }).join(' ');
  };
  var moral = function (id, y, text) { return I(P(id), 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var pids = function (p, n) { return range(n).map(function (k) { return PF + p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var usd = function (v, d) { return '$' + v.toFixed(d === undefined ? 2 : d); };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var field = function (label, id, val) {
    return '<div class="field"><i>' + label + '</i><b id="' + P(id) + '">' + (val === undefined ? '–' : val) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Case: product images for a shop ======================= */
  var PI_PROD = ['mug', 'desk lamp', 'tote bag', 'candle', 'sneaker', 'teapot'];
  /* per product, 4 candidates: [drift % of product pixels changed, brand score 0–1, artifact flag] */
  var PI_C = [
    [[0, 0.72, 0], [0, 0.81, 0], [1.8, 0.88, 0], [0, 0.55, 0]],
    [[0, 0.64, 0], [0, 0.70, 1], [0, 0.58, 0], [0.2, 0.66, 0]],
    [[2.4, 0.79, 0], [0, 0.61, 0], [0, 0.74, 0], [0, 0.49, 0]],
    [[0, 0.83, 0], [0, 0.77, 0], [0, 0.69, 1], [0.3, 0.62, 0]],
    [[3.1, 0.85, 0], [0, 0.52, 0], [0, 0.71, 1], [1.2, 0.66, 0]],
    [[0, 0.68, 0], [0, 0.75, 0], [0, 0.57, 0], [0, 0.79, 1]]
  ];
  var PI_DRIFT = 0.5, PI_MIN = 0.60, PI_PRICE = 0.04, PI_N = 4;
  /* first failing check per candidate: 1 drift, 2 score, 3 artifact, 0 pass */
  var PI_F = PI_C.map(function (row) {
    return row.map(function (c) { return c[0] > PI_DRIFT ? 1 : c[1] < PI_MIN ? 2 : c[2] ? 3 : 0; });
  });
  var PI_BEST = PI_C.map(function (row, i) {
    var b = -1;
    row.forEach(function (c, j) { if (!PI_F[i][j] && (b < 0 || c[1] > row[b][1])) b = j; });
    return b;
  });
  var piCount = function (k) { return sum(PI_F.map(function (r) { return r.filter(function (f) { return f === k; }).length; })); };
  var PI_NC = PI_PROD.length * PI_N, PI_COST = PI_NC * PI_PRICE;
  var PI_ACC = PI_BEST.filter(function (b) { return b >= 0; }).length;
  var PI_HUMAN = PI_BEST.indexOf(-1);
  if (piCount(1) !== 4 || piCount(2) !== 5 || piCount(3) !== 4 || piCount(0) !== 11 || PI_BEST.join() !== '1,3,2,0,-1,1' ||
    PI_ACC !== 5 || PI_HUMAN !== 4 || usd(PI_COST) !== '$0.96' || usd(PI_COST / PI_ACC) !== '$0.19') throw new Error('gm-product-images: data');
  var PI_Y = function (i) { return 60 + i * 44; };
  var PI_X = function (j) { return 140 + j * 72; };
  var piFail = function (a, k) {
    PI_F.forEach(function (r, i) { r.forEach(function (f, j) { if (f === k) { tone(a, P('pi-c' + i + '-' + j), 'red'); a.add(P('pi-c' + i + '-' + j), 'gmd-b-x'); } }); });
  };
  var piCells = [].concat.apply([], range(PI_PROD.length).map(function (i) { return range(PI_N).map(function (j) { return P('pi-c' + i + '-' + j); }); }));

  S.push({
    level: 'pro', id: 'gm-product-images', title: 'Case: Product Images for a Shop', pillar: 'Case study', file: 'shop_images.py',
    tag: 'Kumo Goods wants lifestyle photos for its catalogue. The rule that keeps listings honest: <b>generate the scene, never the product</b>, then check every candidate before it ships.',
    code: [
      'PRICE = 0.04            # $ per candidate',
      'N = 4                   # candidates each',
      '',
      'def make_scene(packshot, brief):',
      '    mask = segment(packshot)   # product',
      '    outs = []',
      '    for seed in range(N):',
      '        img = inpaint(packshot, ~mask,',
      '                      brief, seed=seed)',
      '        outs.append(img)',
      '    return mask, outs',
      '',
      'def passes(img, packshot, mask):',
      '    drift = changed(img, packshot, mask)',
      '    if drift > 0.005:      # product edited',
      '        return False',
      '    if score(img) < 0.60:  # brand fit',
      '        return False',
      '    return not artifacts(img)  # text, hands',
      '',
      'def pick(packshot, brief):',
      '    mask, outs = make_scene(packshot, brief)',
      '    ok = [o for o in outs',
      '          if passes(o, packshot, mask)]',
      '    if not ok:',
      '        return "human retouch"',
      '    best = max(ok, key=score)',
      '    return label(best, "AI background")'
    ].join('\n'),
    html: svg() +
      I(P('pi-hd'), 30, 16, 'Kumo Goods · <b>' + PI_PROD.length + ' sample products</b> · ' + PI_N + ' candidates each', { cls: 'label hidden' }) +
      PI_PROD.map(function (n, i) {
        return I(P('pi-p' + i), 30, PI_Y(i), n, { w: 100, h: 36, cls: 'gmd-b-box blue hidden' });
      }).join('') +
      range(PI_N).map(function (j) { return I(P('pi-h' + j), PI_X(j), 40, 'seed ' + j, { w: 64, cls: 'gmd-b-tiny gmd-b-ctr hidden' }); }).join('') +
      PI_C.map(function (row, i) {
        return row.map(function (c, j) {
          return I(P('pi-c' + i + '-' + j), PI_X(j), PI_Y(i), '<b>' + c[1].toFixed(2) + '</b><small>' + (c[2] ? 'artifact' : 'drift ' + c[0] + '%') + '</small>',
            { w: 64, h: 36, cls: 'gmd-b-cand gray hidden' });
        }).join('');
      }).join('') +
      I(P('pi-fig'), 450, 40, '<div class="hd">mask: lock the product</div><div class="gmd-b-fig"><span class="gmd-b-scene">generated</span>' +
        '<span class="gmd-b-prod">product pixels<br>locked</span></div>', { w: 320, cls: 'card purple hidden' }) +
      I(P('pi-chk'), 450, 226, '<div class="hd">checks, in order</div>' +
        field('1 · product drift ≤ ' + PI_DRIFT + '%', 'pi-k1') + field('2 · brand score ≥ ' + PI_MIN.toFixed(2), 'pi-k2') +
        field('3 · no artifacts', 'pi-k3'), { w: 320, cls: 'card amber hidden' }) +
      I(P('pi-cost'), 450, 40, '<div class="hd">cost of this batch</div>' +
        field(PI_NC + ' candidates × ' + usd(PI_PRICE), 'pi-m0') + field('accepted images', 'pi-m1') +
        field('cost per accepted image', 'pi-m2') + field('sent to a retoucher', 'pi-m3'), { w: 320, cls: 'card green hidden' }) +
      I(P('pi-lab'), 30, 334, 'Each image ships with an <b>“AI-generated background”</b> label and credentials. The product’s colour, shape and size stay exactly as photographed.',
        { w: 394, cls: 'gmd-b-note green hidden' }) +
      moral('pi-moral', 404, 'Generate the scene, never the product'),
    steps: [
      { line: [20], say: 'Kumo Goods has plain white <b>packshots</b> of every product. Here are ' + PI_PROD.length + ' of its 120 products.', run: function (a) {
        a.show(P('pi-hd')); a.show(pids('pi-p', PI_PROD.length));
      }, wait: 2400 },
      { line: [3, 4], say: 'First <b>segment</b> the product into a mask. Those pixels are locked; only the background will be generated.', run: function (a) {
        a.show(P('pi-fig'));
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10], say: '<b>Inpaint</b> outside the mask with ' + PI_N + ' seeds per product: ' + PI_NC + ' candidates, each with a brand score.', run: function (a) {
        a.show(pids('pi-h', PI_N));
        piCells.forEach(function (id, k) { a.later(40 * k, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [12, 13, 14, 15], say: 'Check 1: did the product itself change? <b>' + piCount(1) + '</b> candidates altered the product — a shopper would get a different item.', run: function (a) {
        a.show(piCells); a.show(P('pi-chk'));
        piFail(a, 1);
        a.set(P('pi-k1'), piCount(1) + ' fail');
      }, wait: 3000 },
      { line: [16, 17], say: 'Check 2: brand and aesthetic score below ' + PI_MIN.toFixed(2) + ' → <b>' + piCount(2) + '</b> more fail.', run: function (a) {
        piFail(a, 2);
        a.set(P('pi-k2'), piCount(2) + ' fail');
      }, wait: 2800 },
      { line: [18], say: 'Check 3: odd text, extra fingers or warped logos → <b>' + piCount(3) + '</b> more fail. <b>' + piCount(0) + '</b> of ' + PI_NC + ' pass.', run: function (a) {
        piFail(a, 3);
        a.set(P('pi-k3'), piCount(3) + ' fail');
        PI_F.forEach(function (r, i) { r.forEach(function (f, j) { if (!f) tone(a, P('pi-c' + i + '-' + j), 'green'); }); });
      }, wait: 3000 },
      { line: [22, 23, 24, 25, 26], say: 'Keep the best passing candidate per product. The <b>' + PI_PROD[PI_HUMAN] + '</b> has none, so it goes to a human retoucher.', run: function (a) {
        a.add(piCells, 'dim');
        PI_BEST.forEach(function (b, i) { if (b >= 0) { a.rm(P('pi-c' + i + '-' + b), 'dim'); a.add(P('pi-c' + i + '-' + b), 'glow'); } });
        tone(a, P('pi-p' + PI_HUMAN), 'amber');
        a.text(P('pi-p' + PI_HUMAN), PI_PROD[PI_HUMAN] + ' ✗');
      }, wait: 3200 },
      { line: [0, 1], say: PI_NC + ' candidates × ' + usd(PI_PRICE) + ' = <b>' + usd(PI_COST) + '</b> for ' + PI_ACC + ' accepted images: <b>' + usd(PI_COST / PI_ACC) +
        '</b> each. Measure cost per <b>accepted</b> image, not per try.', run: function (a) {
        a.hide(P('pi-fig')); a.show(P('pi-cost'));
        a.set(P('pi-m0'), usd(PI_COST)); a.set(P('pi-m1'), PI_ACC + ' / ' + PI_PROD.length);
        a.set(P('pi-m2'), usd(PI_COST / PI_ACC)); a.set(P('pi-m3'), '1 (' + PI_PROD[PI_HUMAN] + ')');
      }, wait: 3200 },
      { line: [27], say: 'Ship with a clear label. The scene is generated; the product is the real one.', run: function (a) {
        a.show(P('pi-lab pi-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Case: a review-gated asset pipeline ======================= */
  var RP_LOW = 0.2, RP_HIGH = 0.6, RP_MIN = 4;
  /* pre: blocked by the prompt precheck; r: risk score from automatic checks; rev: human verdict (1 approve, 0 reject) */
  var RP_A = [
    { t: 'snowy shop-window banner', r: 0.05 },
    { t: 'scarf on a wooden table', r: 0.12 },
    { t: 'crowd at a winter market', r: 0.35, rev: 1 },
    { t: 'advert featuring a named actor', pre: true },
    { t: 'gift box close-up', r: 0.08 },
    { t: 'faces in close-up, lifelike', r: 0.72 },
    { t: 'mug with a logo', r: 0.48, rev: 0 },
    { t: 'candles in a window', r: 0.15, spot: true },
    { t: 'price banner with lots of text', r: 0.55, rev: 1 },
    { t: 'gift-wrap pattern', r: 0.03 }
  ];
  var rpLane = function (x) { return x.pre ? 'pre' : x.r < RP_LOW ? 'auto' : x.r >= RP_HIGH ? 'block' : 'review'; };
  var RP_L = RP_A.map(rpLane);
  var rpN = function (l) { return RP_L.filter(function (v) { return v === l; }).length; };
  var RP_PUB = RP_A.map(function (x, i) { return RP_L[i] === 'auto' || (RP_L[i] === 'review' && x.rev === 1); });
  var RP_NPUB = RP_PUB.filter(Boolean).length, RP_GEN = RP_A.length - rpN('pre');
  var RP_REJ = RP_A.filter(function (x, i) { return RP_L[i] === 'review' && x.rev === 0; }).length;
  var RP_SPOT = Math.round(rpN('auto') / 5);
  if (rpN('auto') !== 5 || rpN('review') !== 3 || rpN('block') !== 1 || rpN('pre') !== 1 || RP_NPUB !== 7 || RP_REJ !== 1 ||
    RP_GEN !== 9 || RP_SPOT !== 1 || RP_A.filter(function (x) { return x.spot; }).length !== RP_SPOT) throw new Error('gm-review-pipeline: data');
  var RP_LANES = ['request', 'precheck', 'generate', 'auto checks', 'route', 'review', 'stamp', 'publish'];
  var RP_Y = function (i) { return 76 + i * 31; };
  var RP_DEC = { auto: 'auto-approve', review: 'human review', block: 'blocked · high risk', pre: 'blocked early' };
  var RP_TONE = { auto: 'green', review: 'amber', block: 'red', pre: 'red' };
  var rpLaneOn = function (a, k) {
    a.rm(pids('rp-l', RP_LANES.length), 'glow');
    tone(a, pids('rp-l', RP_LANES.length).slice(0, k + 1), 'blue');
    a.add(P('rp-l' + k), 'glow');
  };
  var rpRisk = function (a) {
    RP_A.forEach(function (x, i) {
      if (x.pre) return;
      a.css(P('rp-b' + i), 'width', pct(x.r));
      a.text(P('rp-v' + i), x.r.toFixed(2));
    });
  };
  var rpRoute = function (a) {
    RP_A.forEach(function (x, i) { tone(a, P('rp-r' + i), RP_TONE[RP_L[i]]); a.text(P('rp-d' + i), RP_DEC[RP_L[i]]); });
  };
  var rpReview = function (a) {
    RP_A.forEach(function (x, i) {
      if (RP_L[i] !== 'review') return;
      tone(a, P('rp-r' + i), x.rev ? 'green' : 'red');
      a.text(P('rp-d' + i), x.rev ? 'approved' : 'rejected');
    });
  };

  S.push({
    level: 'pro', id: 'gm-review-pipeline', title: 'Case: A Review-Gated Asset Pipeline', pillar: 'Case study', file: 'asset_pipeline.py',
    tag: 'Kumo Goods’ winter campaign needs ten assets. Automatic checks <b>route</b> each one: safe ones go straight out, risky ones wait for a person, and every published file carries <b>credentials</b>.',
    code: [
      'LOW, HIGH = 0.2, 0.6',
      '',
      'def precheck(req):',
      '    if names_real_person(req.prompt):',
      '        return has_consent(req)',
      '    return True',
      '',
      'def route(risk):',
      '    if risk < LOW:',
      '        return "auto"',
      '    if risk >= HIGH:',
      '        return "block"',
      '    return "review"',
      '',
      'def run(req, log):',
      '    if not precheck(req):',
      '        return log.add(req, "blocked early")',
      '    img = generate(req)',
      '    risk = checks(img)     # safety, brand',
      '    lane = route(risk)',
      '    if lane == "review":',
      '        lane = reviewer(img)    # human',
      '    elif lane == "auto" and spot_check():',
      '        reviewer(img)           # 1 in 5',
      '    if lane in ("auto", "approve"):',
      '        img = stamp(img, req)  # credentials',
      '        publish(img, label="AI-generated")',
      '    log.add(req, lane, risk)'
    ].join('\n'),
    html: svg() +
      RP_LANES.map(function (n, k) { return I(P('rp-l' + k), 30 + k * 94, 18, n, { w: 86, h: 36, cls: 'gmd-b-box gray hidden' }); }).join('') +
      RP_A.map(function (x, i) {
        return I(P('rp-r' + i), 30, RP_Y(i), '<b class="gmd-b-ix">A' + (i + 1) + '</b><span class="gmd-b-txt">' + x.t + '</span>' +
          '<span class="gmd-b-bar gmd-b-rbar"><i id="' + P('rp-b' + i) + '"></i></span><b class="gmd-b-rv" id="' + P('rp-v' + i) + '">' + (x.pre ? '' : '–') + '</b>' +
          '<b class="gmd-b-dec" id="' + P('rp-d' + i) + '">queued</b>', { w: 450, h: 27, cls: 'gmd-b-row gmd-b-slim gray hidden' });
      }).join('') +
      I(P('rp-cnt'), 496, 72, '<div class="hd">campaign so far</div>' +
        field('auto-approved', 'rp-n0') + field('human review', 'rp-n1') +
        field('blocked', 'rp-n2') + field('published', 'rp-n3') + field('review minutes', 'rp-n4'), { w: 274, cls: 'card blue hidden' }) +
      I(P('rp-rev'), 496, 284, '<div class="hd">reviewer notes</div><div class="gmd-b-small">' +
        '<b>A3</b> approve · people are synthetic, no real likeness<br><b>A7</b> reject · logo too close to another brand<br>' +
        '<b>A9</b> approve · prices and spelling checked</div>', { w: 274, cls: 'card amber hidden' }) +
      I(P('rp-stamp'), 496, 284, '<div class="hd">stamped on each published file</div><div class="gmd-b-small">' +
        'credentials: generator, request id, reviewer or “auto”, date<br>watermark in the pixels<br>visible label: <b>AI-generated</b></div>',
        { w: 274, cls: 'card green hidden' }) +
      moral('rp-moral', 404, 'Automate the easy, route the risky, record everything'),
    steps: [
      { line: [14], say: 'The winter campaign brings <b>' + RP_A.length + ' requests</b>. Each one passes through the same lanes.', run: function (a) {
        a.show(pids('rp-l', RP_LANES.length)); rpLaneOn(a, 0);
        a.show(pids('rp-r', RP_A.length));
      }, wait: 2400 },
      { line: [2, 3, 4, 5, 15, 16], say: '<b>Precheck</b> the prompt before spending GPU time: A4 names a real actor with no consent on file → blocked early.', run: function (a) {
        rpLaneOn(a, 1);
        tone(a, P('rp-r3'), 'red'); a.set(P('rp-d3'), RP_DEC.pre);
      }, wait: 3000 },
      { line: [17, 18], say: 'Generate the other <b>' + RP_GEN + '</b>, then automatic checks give each a <b>risk score</b> (safety, likeness, brand).', run: function (a) {
        rpLaneOn(a, 3);
        tone(a, P('rp-r3'), 'red'); a.text(P('rp-d3'), RP_DEC.pre);
        a.later(300, function () { rpRisk(a); });
      }, wait: 2800 },
      { line: [0, 7, 8, 9, 10, 11, 12, 19], say: '<b>Route</b>: below ' + RP_LOW + ' → auto (' + rpN('auto') + '), ' + RP_HIGH + ' or more → block (' + rpN('block') +
        '), in between → a person (' + rpN('review') + ').', run: function (a) {
        rpLaneOn(a, 4); rpRisk(a); rpRoute(a);
        a.show(P('rp-cnt'));
        a.set(P('rp-n0'), String(rpN('auto'))); a.set(P('rp-n1'), String(rpN('review'))); a.set(P('rp-n2'), String(rpN('block') + rpN('pre')));
      }, wait: 3200 },
      { line: [20, 21], say: 'Reviewers approve <b>2</b> and reject <b>' + RP_REJ + '</b>: the mug’s logo looks too much like another company’s.', run: function (a) {
        rpLaneOn(a, 5); rpRisk(a); rpRoute(a); rpReview(a);
        a.show(P('rp-rev'));
        a.set(P('rp-n2'), String(rpN('block') + rpN('pre') + RP_REJ));
      }, wait: 3200 },
      { line: [22, 23], say: '<b>Spot-check</b> 1 in 5 auto-approved assets so you learn when the checks miss something. A8 is sampled: fine.', run: function (a) {
        RP_A.forEach(function (x, i) { if (x.spot) { a.add(P('rp-r' + i), 'glow'); a.text(P('rp-d' + i), 'auto · spot-checked ✓'); } });
      }, wait: 3000 },
      { line: [24, 25, 26], say: 'Every published asset gets <b>credentials</b>, a watermark and a visible <b>AI-generated</b> label.', run: function (a) {
        rpLaneOn(a, 7);
        a.rm(pids('rp-r', RP_A.length), 'glow');
        a.hide(P('rp-rev')); a.show(P('rp-stamp'));
        RP_PUB.forEach(function (p, i) { if (!p) a.add(P('rp-r' + i), 'dim'); });
        a.set(P('rp-n3'), RP_NPUB + ' / ' + RP_A.length);
      }, wait: 3000 },
      { line: [20, 21], say: 'People reviewed <b>' + rpN('review') + '</b> assets (' + rpN('review') * RP_MIN + ' min) instead of all ' + RP_GEN + ' (' + RP_GEN * RP_MIN +
        ' min) — and their time went to the risky ones.', run: function (a) {
        a.set(P('rp-n4'), rpN('review') * RP_MIN + ' (not ' + RP_GEN * RP_MIN + ')');
      }, wait: 3000 },
      { line: [27], say: 'The log keeps every lane, score and verdict, so thresholds can be tuned with evidence.', run: function (a) {
        a.show(P('rp-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Case: cost, speed & quality ======================= */
  var CQ_GPU = 2.40 / 3600, CQ_REV = 0.20, CQ_VOL = 10000, CQ_WAIT = 5;
  var CQ_O = [
    { n: 'max quality', d: '50 steps', s: 6.0, w: 6.0, acc: 0.70 },
    { n: 'standard', d: '25 steps', s: 3.0, w: 3.0, acc: 0.66 },
    { n: 'fast', d: '8 steps, distilled', s: 1.0, w: 1.0, acc: 0.50 },
    { n: 'cascade', d: '4 drafts → 1 final', s: 4 * 1.0 + 3.0, w: 1.0 + 3.0, acc: 0.85 }
  ];
  CQ_O.forEach(function (o) { o.g = o.s * CQ_GPU; o.pa = (o.g + CQ_REV) / o.acc; o.mo = o.pa * CQ_VOL; });
  var CQ_MAXS = Math.max.apply(null, CQ_O.map(function (o) { return o.s; }));
  var CQ_MAXPA = Math.max.apply(null, CQ_O.map(function (o) { return o.pa; }));
  if (CQ_O.map(function (o) { return o.pa.toFixed(2); }).join() !== '0.29,0.31,0.40,0.24' || CQ_O[0].g.toFixed(4) !== '0.0040' ||
    CQ_O[2].g.toFixed(4) !== '0.0007' || fmt(CQ_O[3].mo) !== '2,408' || fmt(CQ_O[2].mo) !== '4,013' ||
    Math.round(CQ_REV / CQ_O[0].g) !== 50) throw new Error('gm-cost-quality: data');
  var CQ_Y = function (i) { return 64 + i * 56; };
  var cqCell = function (i, k, a, v) { a.set(P('cq-' + k + i), v); };
  var cqGpu = function (a) { CQ_O.forEach(function (o, i) { if (i < 3) { a.css(P('cq-sb' + i), 'width', pct(o.s / CQ_MAXS)); cqCell(i, 's', a, o.s.toFixed(1) + ' s'); } }); };

  S.push({
    level: 'pro', id: 'gm-cost-quality', title: 'Case: Cost, Speed & Quality', pillar: 'Case study', file: 'cost_quality.py',
    tag: 'Kumo Goods needs 10,000 approved banners a month, each ready in 5 seconds. Fewer steps look cheaper, until you count <b>human review</b> and <b>rejected</b> images.',
    code: [
      'GPU_S = 2.40 / 3600      # $ per GPU second',
      'REVIEW = 0.20            # $ check per image',
      '',
      'OPTS = {  # gpu seconds, acceptance',
      '    "max":  (6.0, 0.70),   # 50 steps',
      '    "std":  (3.0, 0.66),   # 25 steps',
      '    "fast": (1.0, 0.50),   # 8 steps',
      '}',
      '',
      'def per_image(sec):',
      '    return sec * GPU_S + REVIEW',
      '',
      'def per_accepted(sec, acc):',
      '    return per_image(sec) / acc',
      '',
      '# cascade: 4 fast drafts, auto-pick 1,',
      '# then 1 final render at 25 steps',
      'drafts, final = 4 * 1.0, 3.0',
      'casc_sec = drafts + final     # 7.0',
      'casc_wait = 1.0 + final       # parallel',
      'casc_acc = 0.85',
      '',
      'for name, (s, acc) in OPTS.items():',
      '    print(name, per_accepted(s, acc))',
      'print("cascade",',
      '      per_accepted(casc_sec, casc_acc))'
    ].join('\n'),
    html: svg() +
      I(P('cq-hd'), 30, 14, 'target · <b>' + fmt(CQ_VOL) + ' accepted banners / month</b> · wait ≤ <b>' + CQ_WAIT + ' s</b>', { cls: 'label hidden' }) +
      I(P('cq-th'), 30, 40, '<span class="gmd-b-c0">option</span><span class="gmd-b-c1">GPU time</span><span class="gmd-b-c2">GPU $</span>' +
        '<span class="gmd-b-c3">accepted</span><span class="gmd-b-c4">$ / accepted</span><span class="gmd-b-c5">wait</span>', { w: 740, cls: 'gmd-b-tab gmd-b-th hidden' }) +
      CQ_O.map(function (o, i) {
        return I(P('cq-r' + i), 30, CQ_Y(i), '<span class="gmd-b-c0"><b>' + o.n + '</b><small>' + o.d + '</small></span>' +
          '<span class="gmd-b-c1"><span class="gmd-b-bar"><i id="' + P('cq-sb' + i) + '"></i></span><b id="' + P('cq-s' + i) + '">–</b></span>' +
          '<span class="gmd-b-c2"><b id="' + P('cq-g' + i) + '">–</b></span>' +
          '<span class="gmd-b-c3"><span class="gmd-b-bar"><i id="' + P('cq-ab' + i) + '"></i></span><b id="' + P('cq-a' + i) + '">–</b></span>' +
          '<span class="gmd-b-c4"><span class="gmd-b-bar"><i id="' + P('cq-pb' + i) + '"></i></span><b id="' + P('cq-p' + i) + '">–</b></span>' +
          '<span class="gmd-b-c5"><b id="' + P('cq-w' + i) + '">–</b></span>', { w: 740, h: 48, cls: 'gmd-b-tab gmd-b-tr ' + (i === 3 ? 'purple' : 'gray') + ' hidden' });
      }).join('') +
      I(P('cq-rev'), 30, 296, 'Every image a person checks costs <b>' + usd(CQ_REV) + '</b> (20 s of review time) — about <b>' + Math.round(CQ_REV / CQ_O[0].g) +
        '×</b> the GPU cost of the slowest option.', { w: 740, cls: 'gmd-b-note amber hidden' }) +
      I(P('cq-f'), 30, 296, '<div class="hd">cost per accepted = (GPU $ + review $) ÷ acceptance</div>' +
        field('per month · ' + fmt(CQ_VOL) + ' accepted', 'cq-mo'), { w: 740, cls: 'card purple hidden' }) +
      moral('cq-moral', 404, 'Optimise cost per accepted asset, not per image'),
    steps: [
      { line: [3, 4, 5, 6, 7], say: 'Three settings for the same model. The target: <b>' + fmt(CQ_VOL) + '</b> accepted banners a month, each ready within ' + CQ_WAIT + ' s.', run: function (a) {
        a.show(P('cq-hd cq-th')); a.show(pids('cq-r', 3));
      }, wait: 2600 },
      { line: [4, 5, 6], say: 'GPU time grows with <b>denoising steps</b>: 50 steps take ' + CQ_O[0].s + ' s, a distilled 8-step model takes ' + CQ_O[2].s + ' s.', run: function (a) {
        cqGpu(a);
      }, wait: 2800 },
      { line: [0, 9, 10], say: 'At $2.40 per GPU hour, “fast” costs <b>' + usd(CQ_O[2].g, 4) + '</b> per image. It looks like the clear winner.', run: function (a) {
        cqGpu(a);
        CQ_O.forEach(function (o, i) { if (i < 3) cqCell(i, 'g', a, usd(o.g, 4)); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: 'But fewer steps mean more rejects: only <b>' + Math.round(CQ_O[2].acc * 100) + '%</b> of fast images pass review, against <b>' +
        Math.round(CQ_O[0].acc * 100) + '%</b> for max quality.', run: function (a) {
        CQ_O.forEach(function (o, i) { if (i < 3) { a.css(P('cq-ab' + i), 'width', pct(o.acc)); cqCell(i, 'a', a, Math.round(o.acc * 100) + '%'); } });
      }, wait: 2800 },
      { line: [1, 10], say: 'And every image still needs a <b>human check</b>. At ' + usd(CQ_REV) + ' per image, review dwarfs the GPU bill.', run: function (a) {
        a.show(P('cq-rev'));
      }, wait: 3000 },
      { line: [12, 13, 22, 23], say: 'Cost per <b>accepted</b> image flips the ranking: max <b>' + usd(CQ_O[0].pa) + '</b>, standard <b>' + usd(CQ_O[1].pa) +
        '</b>, fast <b>' + usd(CQ_O[2].pa) + '</b> — the “cheap” option is the most expensive.', run: function (a) {
        a.hide(P('cq-rev')); a.show(P('cq-f'));
        CQ_O.forEach(function (o, i) {
          if (i < 3) { a.css(P('cq-pb' + i), 'width', pct(o.pa / CQ_MAXPA)); cqCell(i, 'p', a, usd(o.pa)); }
        });
        tone(a, P('cq-r2'), 'red');
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19, 20, 24, 25], say: '<b>Cascade</b>: 4 cheap drafts in parallel, an automatic scorer picks one, then 1 final render. More GPU, but <b>' +
        Math.round(CQ_O[3].acc * 100) + '%</b> pass → <b>' + usd(CQ_O[3].pa) + '</b> per accepted image.', run: function (a) {
        a.show(P('cq-r3'));
        var o = CQ_O[3];
        a.css(P('cq-sb3'), 'width', pct(o.s / CQ_MAXS)); cqCell(3, 's', a, o.s.toFixed(1) + ' s');
        cqCell(3, 'g', a, usd(o.g, 4));
        a.css(P('cq-ab3'), 'width', pct(o.acc)); cqCell(3, 'a', a, Math.round(o.acc * 100) + '%');
        a.css(P('cq-pb3'), 'width', pct(o.pa / CQ_MAXPA)); cqCell(3, 'p', a, usd(o.pa));
        tone(a, P('cq-r3'), 'green'); a.add(P('cq-r3'), 'glow');
      }, wait: 3400 },
      { line: [18, 19], say: 'Check the wait too: max quality takes <b>' + CQ_O[0].w + ' s</b> and misses the ' + CQ_WAIT + ' s target; the cascade finishes in <b>' + CQ_O[3].w +
        ' s</b>. Per month: <b>$' + fmt(CQ_O[3].mo) + '</b> vs $' + fmt(CQ_O[2].mo) + ' for “fast”.', run: function (a) {
        CQ_O.forEach(function (o, i) {
          cqCell(i, 'w', a, o.w.toFixed(0) + ' s ' + (o.w <= CQ_WAIT ? '✓' : '✗'));
          if (o.w > CQ_WAIT) tone(a, P('cq-r' + i), 'amber');
        });
        a.set(P('cq-mo'), 'cascade $' + fmt(CQ_O[3].mo) + ' · max $' + fmt(CQ_O[0].mo) + ' · fast $' + fmt(CQ_O[2].mo));
      }, wait: 3600 },
      { line: [12, 13], say: 'Count what you actually ship: GPU, people and rejects together.', run: function (a) {
        a.show(P('cq-moral'));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gm-product-images': {
      facts: [
        ['Locked product', 'Segment the product, inpaint only the background, and paste the original product pixels back so colour and shape cannot drift'],
        ['Drift check', 'Compare product pixels before and after; any change above a tiny tolerance fails the candidate'],
        ['Candidates', 'Several seeds per product give the checks something to choose from; the number is a cost lever'],
        ['Honest listings', 'Shoppers rely on the product photo; label generated scenes and never change what the product looks like']
      ],
      pitfalls: [
        'Letting the model re-render the product “to match the lighting” — the colour or logo changes and returns follow.',
        'Judging cost per generation instead of per accepted image.',
        'Shadows and reflections that do not match the product’s angle; add them to the checks or the brief.'
      ],
      uses: [
        'Seasonal lifestyle scenes for hundreds of catalogue items from one photo shoot.',
        'Localised backgrounds (kitchen styles, seasons) for different markets.',
        'Quick mock-ups for A/B tests before paying for a real shoot.'
      ],
      interview: [
        { q: 'How would you stop a generator from changing the product itself?', a: 'Mask the product, generate only outside the mask, paste the original pixels back, and add an automatic drift check that rejects any candidate whose product pixels changed.' },
        { q: 'What do you do when no candidate passes?', a: 'Send the item to a human retoucher or a photo shoot, and log why it failed so the brief or checks can improve.' },
        { q: 'Which metric would you report to the business?', a: 'Cost and time per accepted image, plus the acceptance rate and the share of items that needed a human, rather than raw generations.' }
      ]
    },
    'gm-review-pipeline': {
      facts: [
        ['Precheck', 'Screen the request before generation; it is cheaper and safer to refuse early'],
        ['Risk routing', 'Two thresholds split assets into auto-approve, human review and block lanes'],
        ['Spot checks', 'Review a random sample of auto-approved assets to measure what the automatic checks miss'],
        ['Stamp', 'Published files carry credentials, a watermark and a visible label; the log records lane, score and verdict']
      ],
      pitfalls: [
        'Setting thresholds once and never tuning them against spot-check and reviewer data.',
        'Reviewers seeing only the image, not the prompt and the reason it was routed.',
        'Publishing first and stamping later, so some copies go out without credentials.'
      ],
      uses: [
        'Marketing teams producing many campaign assets a week.',
        'Marketplaces that let sellers generate listing images.',
        'Game and media studios tracking which assets are AI-generated and who approved them.'
      ],
      interview: [
        { q: 'Why not have a person review every asset?', a: 'It is slow and expensive, and reviewers tire on easy cases. Routing sends people the risky ones, while spot checks keep the automatic lane honest.' },
        { q: 'How would you choose the two thresholds?', a: 'Start from labelled examples, pick values that keep missed problems in the auto lane very low at an affordable review load, then retune with spot-check results.' },
        { q: 'What goes in the audit log?', a: 'The request, prompt check result, risk scores, lane, reviewer and verdict, credentials id and publish time — enough to explain every published asset later.' }
      ]
    },
    'gm-cost-quality': {
      facts: [
        ['Steps', 'GPU time is roughly proportional to denoising steps; distilled models need far fewer steps'],
        ['Resolution', 'Pixel count grows with the square of the side, so 1024 px costs about 4× 512 px per step'],
        ['Cost per accepted', '<code>(GPU $ + review $) ÷ acceptance rate</code> — rejects and human time count'],
        ['Cascade', 'Cheap drafts in parallel, automatic pick, one expensive final render; also: upscale only the chosen image']
      ],
      pitfalls: [
        'Comparing GPU cost per image and ignoring review time and rejects.',
        'Measuring average wait only; users feel the slowest requests (p95).',
        'Caching nothing: repeated prompts for the same product and template can reuse approved assets.'
      ],
      uses: [
        'Choosing model size, steps and resolution for an image feature.',
        'Budgeting a monthly generation programme for marketing.',
        'Deciding where a draft-then-final cascade or batching pays off.'
      ],
      interview: [
        { q: 'Why can the fastest setting be the most expensive?', a: 'If it is rejected more often, each accepted image needs more attempts and more human review, which costs far more than the GPU time saved.' },
        { q: 'How does a cascade save money?', a: 'Cheap drafts explore options, an automatic scorer picks the best, and only that one gets the expensive render, which raises acceptance and cuts wasted review.' },
        { q: 'Which numbers would you put on a cost dashboard?', a: 'GPU seconds, cost per accepted asset, acceptance rate, human review minutes, p50/p95 wait and cache hit rate, tracked per use case.' }
      ]
    }
  });
})();
