/* NLP track — REAL-WORLD lessons (level 'pro') at the fictional shop Kestrel Goods:
 * routing support tickets with a confidence threshold, mining product reviews by aspect,
 * multilingual help-centre search, and redacting personal data before sharing chat logs.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python
 * would print), with a check that throws if they drift. Every step sets its end state, so a
 * fast-forward (a.instant) lands on the same picture as playback.
 * CSS lives in realworld.css; every class and id is prefixed `dnl-p-`. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dnl-p-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return P + p + k; }).join(' '); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var f2 = function (v) { return v.toFixed(2); };
  var pr = function (v) { return v.toFixed(2).replace(/^0/, ''); };
  var thou = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Routing support tickets ======================= */
  var TEAM = [{ n: 'billing', t: 'amber' }, { n: 'shipping', t: 'blue' }, { n: 'tech', t: 'purple' }];
  /* 10 labelled validation tickets, sorted by model confidence: p = predicted team, y = true team */
  var TK = [
    { x: 'Charged twice for order 5521', p: 0, y: 0, c: 0.97 },
    { x: 'Parcel stuck at the depot', p: 1, y: 1, c: 0.94 },
    { x: 'App crashes at checkout', p: 2, y: 2, c: 0.92 },
    { x: 'Refund has not arrived', p: 0, y: 0, c: 0.90 },
    { x: 'Tracking number shows nothing', p: 1, y: 1, c: 0.86 },
    { x: 'Promo code is rejected', p: 2, y: 0, c: 0.81 },
    { x: 'Cannot log in after reset', p: 2, y: 2, c: 0.77 },
    { x: 'Change my delivery address', p: 1, y: 1, c: 0.72 },
    { x: 'Invoice shows the wrong tax ID', p: 2, y: 0, c: 0.61 },
    { x: 'Card declined, then the app froze', p: 0, y: 2, c: 0.54 }
  ];
  var TR_HUMAN = 1, TR_MISS = 12, TR_N = 1000;
  var TR_TS = [0.5, 0.7, 0.85, 0.9];
  var TR_ACC = TK.filter(function (r) { return r.p === r.y; }).length / TK.length;
  var TR = TR_TS.map(function (t) {
    var auto = TK.filter(function (r) { return r.c >= t; });
    var wrong = auto.filter(function (r) { return r.p !== r.y; }).length;
    var k = TR_N / TK.length, human = (TK.length - auto.length) * k;
    return { t: t, n: auto.length, wrong: wrong, acc: wrong === 0 ? 1 : (auto.length - wrong) / auto.length,
      human: human, miss: wrong * k, cost: human * TR_HUMAN + wrong * k * TR_MISS };
  });
  var TR_BEST = TR.reduce(function (b, r, i) { return r.cost < TR[b].cost ? i : b; }, 0);
  var TR_MAX = Math.max.apply(null, TR.map(function (r) { return r.cost; }));
  if (TR_ACC !== 0.7 || TR.map(function (r) { return r.cost; }).join() !== '3600,1400,500,600' ||
      TR.map(function (r) { return r.n; }).join() !== '10,8,5,4' || TR_BEST !== 2) throw new Error('np-ticket-routing: data');

  var TR_Y0 = 50, TR_DY = 30;
  var trLineY = function (n) { return TR_Y0 + n * TR_DY - 4; };
  var trRow = function (r, k) {
    return I(P + 'tr-r' + k, 20, TR_Y0 + k * TR_DY,
      '<b class="dnl-p-tid">T' + (k + 1) + '</b><span class="dnl-p-tx">' + r.x + '</span>' +
      '<i class="dnl-p-team" id="' + P + 'tr-p' + k + '">–</i>' +
      '<span class="dnl-p-cf" id="' + P + 'tr-c' + k + '">–</span>' +
      '<span class="dnl-p-res" id="' + P + 'tr-o' + k + '"></span>', { w: 470, h: 26, cls: 'dnl-p-row gray hidden' });
  };
  var trBar = function (r, i) {
    var id = P + 'tr-b' + i;
    return I(id, 0, 0, '<span class="dnl-p-bl">t = ' + f2(r.t) + '</span><span class="dnl-p-track"><i id="' + id + 'f"></i></span>' +
      '<b class="dnl-p-bv">' + thou(r.cost) + '</b>', { w: 244, h: 22, cls: 'dnl-p-brow gray hidden', style: 'position:relative;left:0;top:0;' });
  };
  var trSetT = function (a, i) {
    var r = TR[i];
    a.show(P + 'tr-line'); a.move(P + 'tr-line', 14, trLineY(r.n));
    a.text(P + 'tr-lt', 't = ' + f2(r.t));
    TK.forEach(function (row, k) {
      var id = P + 'tr-r' + k;
      if (k < r.n) { a.rm(id, 'dnl-p-hum'); tone(a, id, row.p === row.y ? 'green' : 'red'); }
      else { a.add(id, 'dnl-p-hum'); tone(a, id, 'gray'); }
    });
    a.show(P + 'tr-card');
    a.set(P + 'tr-ft', f2(r.t));
    a.set(P + 'tr-fa', r.n + ' / ' + TK.length + ' · ' + pct(r.n / TK.length));
    a.set(P + 'tr-fc', pct(r.acc));
    a.set(P + 'tr-fh', thou(r.human) + ' tickets');
    a.set(P + 'tr-fm', thou(r.miss) + ' tickets');
    a.set(P + 'tr-fx', thou(r.cost) + ' min');
    tone(a, P + 'tr-fc', r.acc >= 0.95 ? 'green' : 'red');
    a.show(P + 'tr-bars');
    TR.forEach(function (q, j) {
      if (j <= i) { a.show(P + 'tr-b' + j); a.css(P + 'tr-b' + j + 'f', 'width', (q.cost / TR_MAX * 100).toFixed(1) + '%'); }
      else a.hide(P + 'tr-b' + j);
      a.rm(P + 'tr-b' + j, 'dnl-p-now');
    });
    a.add(P + 'tr-b' + i, 'dnl-p-now');
  };

  S.push({
    level: 'pro', id: 'np-ticket-routing', title: 'Routing Support Tickets', pillar: 'Automation', file: 'route.py',
    tag: 'Let a text classifier route only the tickets it is <b>sure</b> about, and pick the confidence threshold with a <b>cost</b> in minutes.',
    code: [
      '# Kestrel Goods: route support tickets',
      'TEAMS = ["billing", "shipping", "tech"]',
      'HUMAN = 1   # min to triage by hand',
      'MISS = 12   # min lost per misroute',
      '',
      '# val: 10 labelled tickets, last week',
      'P = model.predict_proba(val.text)',
      'val["pred"] = P.argmax(axis=1)',
      'val["conf"] = P.max(axis=1)',
      'print((val.pred == val.team).mean())',
      '# 0.7',
      'def route(conf, t):',
      '    return "auto" if conf >= t else "human"',
      '',
      'def cost(val, t, n=1000):',
      '    auto = val[val.conf >= t]',
      '    wrong = (auto.pred != auto.team).sum()',
      '    k = n / len(val)          # scale up',
      '    human = (len(val) - len(auto)) * k',
      '    return human * HUMAN + wrong * k * MISS',
      '',
      'TS = [0.5, 0.7, 0.85, 0.9]',
      'print([cost(val, t) for t in TS])',
      '# [3600, 1400, 500, 600] minutes',
      'best = min(TS, key=lambda t: cost(val, t))'
    ].join('\n'),
    html: svg() +
      I(P + 'tr-hd', 20, 26, '<b class="dnl-p-tid">id</b><span class="dnl-p-tx">ticket text</span>' +
        '<i class="dnl-p-team">model says</i><span class="dnl-p-cf">conf</span><span class="dnl-p-res">ok</span>',
        { w: 470, h: 20, cls: 'dnl-p-row dnl-p-head hidden' }) +
      TK.map(trRow).join('') +
      I(P + 'tr-all', 20, 356, 'model alone: <b>' + Math.round(TR_ACC * TK.length) + ' of ' + TK.length + ' right = ' + pct(TR_ACC) + '</b>',
        { cls: 'label hidden' }) +
      I(P + 'tr-line', 14, trLineY(TK.length), '<span id="' + P + 'tr-lt">t</span><em>auto ↑ · human ↓</em>',
        { w: 482, cls: 'dnl-p-line hidden' }) +
      I(P + 'tr-card', 512, 26, '<div class="hd">route(conf, t) · per 1,000</div>' +
        '<div class="field"><i>threshold t</i><b id="' + P + 'tr-ft">–</b></div>' +
        '<div class="field"><i>auto-routed</i><b id="' + P + 'tr-fa">–</b></div>' +
        '<div class="field"><i>auto accuracy</i><b id="' + P + 'tr-fc">–</b></div>' +
        '<div class="field"><i>human triage</i><b id="' + P + 'tr-fh">–</b></div>' +
        '<div class="field"><i>misroutes</i><b id="' + P + 'tr-fm">–</b></div>' +
        '<div class="field"><i>staff time</i><b id="' + P + 'tr-fx">–</b></div>', { w: 268, cls: 'card blue dnl-p-kv hidden' }) +
      I(P + 'tr-bars', 512, 240, '<div class="hd">staff minutes per 1,000</div>' + TR.map(trBar).join(''),
        { w: 268, cls: 'card purple dnl-p-bars hidden' }) +
      moral('tr-moral', 398, 'Automate the confident cases; send the unsure ones to people'),
    steps: [
      { line: [0, 1, 5], say: 'Kestrel Goods gets about 1,200 support tickets a day. People route each one to <b>billing</b>, <b>shipping</b> or <b>tech</b>. Here are 10 labelled tickets from last week.', run: function (a) {
        a.show(P + 'tr-hd');
        TK.forEach(function (r, k) { a.later(k * 90, function () { a.show(P + 'tr-r' + k); }); });
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'A text classifier gives each ticket a <b>team</b> and a <b>confidence</b>: the top class probability.', run: function (a) {
        TK.forEach(function (r, k) {
          a.set(P + 'tr-p' + k, TEAM[r.p].n); tone(a, P + 'tr-p' + k, TEAM[r.p].t);
          a.set(P + 'tr-c' + k, pr(r.c));
        });
      }, wait: 2800 },
      { line: [9, 10], say: 'Compared with the true teams, it gets <b>' + pct(TR_ACC) + '</b> right. Too many misroutes to automate every ticket.', run: function (a) {
        TK.forEach(function (r, k) {
          var ok = r.p === r.y;
          a.text(P + 'tr-o' + k, ok ? '✓' : '✗'); tone(a, P + 'tr-o' + k, ok ? 'green' : 'red');
        });
        a.show(P + 'tr-all');
      }, wait: 2800 },
      { line: [2, 3, 11, 12, 14, 15, 16, 17, 18, 19], say: 'A misroute costs about <b>12 minutes</b>; human triage costs <b>1</b>. With t = 0.50 every ticket is automatic: ' + thou(TR[0].miss) + ' misroutes per 1,000 = <b>' + thou(TR[0].cost) + ' min</b>.', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 0);
      }, wait: 3400 },
      { line: [11, 12, 15, 16, 18], say: 'Raise t to 0.70: the two least sure tickets go to a person. Only the promo-code ticket is still misrouted: <b>' + thou(TR[1].cost) + ' min</b>.', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 1);
      }, wait: 3000 },
      { line: [11, 12, 15, 16, 18], say: 'At t = 0.85 every automatic ticket is right. Half go to people: <b>' + thou(TR[2].cost) + ' min</b>.', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 2);
      }, wait: 3000 },
      { line: [11, 12, 18, 19], say: 'At t = 0.90 it is just as accurate, but one more ticket needs a person: <b>' + thou(TR[3].cost) + ' min</b>. Higher is not always better.', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, 3);
      }, wait: 3000 },
      { line: [21, 22, 23, 24], say: 'Pick the lowest cost: <b>t = ' + f2(TR[TR_BEST].t) + '</b>. It uses ' + thou(TR[TR_BEST].cost) + ' staff minutes per 1,000 tickets, against ' + thou(TR[0].cost) + ' if everything were automatic.', run: function (a) {
        a.hide(P + 'tr-all'); trSetT(a, TR_BEST);
        TR.forEach(function (q, j) { a.show(P + 'tr-b' + j); a.css(P + 'tr-b' + j + 'f', 'width', (q.cost / TR_MAX * 100).toFixed(1) + '%'); });
        tone(a, P + 'tr-b' + TR_BEST, 'green');
      }, wait: 3400 },
      { line: [24], say: 'Ten tickets is only a sketch: check the threshold on a few hundred labelled tickets, and again every month.', run: function (a) {
        a.show(P + 'tr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Mining product reviews by aspect ======================= */
  var RV_POS = ['fast', 'great'];
  var RV_NEG = ['leak', 'leaks', 'stiff', 'cracked', 'slow'];
  var RV_NOT = ['not', 'never', 'no'];
  var RV_ASP = { boils: 'speed', heats: 'speed', lid: 'lid', price: 'price', delivery: 'delivery' };
  var RV_KEYS = ['lid', 'delivery', 'speed', 'price'];
  /* each review: star rating and its clauses; w = the clause's words (fixed keys, not display text) */
  var RV = [
    { s: 5, c: [{ x: 'boils fast', w: ['boils', 'fast'] }, { x: 'great price', w: ['great', 'price'] }] },
    { s: 4, c: [{ x: 'lid leaks', w: ['lid', 'leaks'] }, { x: 'heats fast', w: ['heats', 'fast'] }] },
    { s: 5, c: [{ x: 'great price', w: ['great', 'price'] }, { x: 'delivery was slow', w: ['delivery', 'was', 'slow'] }] },
    { s: 4, c: [{ x: 'lid is stiff', w: ['lid', 'is', 'stiff'] }, { x: 'boils fast', w: ['boils', 'fast'] }] },
    { s: 2, c: [{ x: 'lid cracked', w: ['lid', 'cracked'] }, { x: 'delivery was slow', w: ['delivery', 'was', 'slow'] }] },
    { s: 4, c: [{ x: 'lid does not leak', w: ['lid', 'does', 'not', 'leak'] }, { x: 'great price', w: ['great', 'price'] }] }
  ];
  var rvPol = function (words, useNot) {
    var s = 0, flip = 1;
    words.forEach(function (w) {
      if (useNot && RV_NOT.indexOf(w) >= 0) flip = -1;
      else if (RV_POS.indexOf(w) >= 0) { s += flip; flip = 1; }
      else if (RV_NEG.indexOf(w) >= 0) { s -= flip; flip = 1; }
    });
    return s;
  };
  var rvAsp = function (words) {
    for (var i = 0; i < words.length; i++) if (RV_ASP[words[i]]) return RV_ASP[words[i]];
    return null;
  };
  var rvTable = function (useNot) {
    var t = {};
    RV_KEYS.forEach(function (k) { t[k] = { p: 0, n: 0 }; });
    RV.forEach(function (r) {
      r.c.forEach(function (c) {
        var asp = rvAsp(c.w), s = rvPol(c.w, useNot);
        if (!asp) return;
        if (s > 0) t[asp].p++;
        if (s < 0) t[asp].n++;
      });
    });
    return t;
  };
  var RV_AVG = RV.reduce(function (s, r) { return s + r.s; }, 0) / RV.length;
  var RV_HI = RV.filter(function (r) { return r.s >= 4; }).length;
  var RV_T = [rvTable(false), rvTable(true)];
  var RV_NEGALL = RV_KEYS.reduce(function (s, k) { return s + RV_T[1][k].n; }, 0);
  var RV_ALERT = RV_KEYS.filter(function (k) {
    var n = RV_T[1][k].p + RV_T[1][k].n;
    return n >= 3 && RV_T[1][k].n / n > 0.5;
  });
  var RV_LIDN = RV_T[1].lid.p + RV_T[1].lid.n;
  if (RV_AVG !== 4 || RV_HI !== 5 || RV_T[0].lid.n !== 4 || RV_T[0].lid.p !== 0 || RV_T[1].lid.n !== 3 || RV_T[1].lid.p !== 1 ||
      RV_T[1].delivery.n !== 2 || RV_T[1].speed.p !== 3 || RV_T[1].price.p !== 3 || RV_NEGALL !== 5 ||
      RV_ALERT.join() !== 'lid') throw new Error('np-review-analysis: data');
  var RV_FIX = [5, 0];                     /* review 6, clause 1: "lid does not leak" */
  var RV_ASPT = { lid: 'red', delivery: 'amber', speed: 'blue', price: 'purple' };

  var rvStars = function (s) { return '★★★★★'.slice(0, s) + '<span class="dnl-p-off">' + '★★★★★'.slice(s) + '</span>'; };
  var rvRow = function (r, k) {
    return I(P + 'rv-r' + k, 20, 40 + k * 52, '<span class="dnl-p-st">' + rvStars(r.s) + '</span>' +
      r.c.map(function (c, j) {
        var asp = rvAsp(c.w);
        return '<span class="dnl-p-cl gray" id="' + P + 'rv-c' + k + j + '"><b>' + c.x + '</b>' +
          '<small class="dnl-p-at ' + (asp ? RV_ASPT[asp] : '') + '">' + (asp || '') + '</small></span>';
      }).join(''), { w: 450, h: 44, cls: 'dnl-p-rev hidden' });
  };
  var rvAspRow = function (k) {
    return '<div class="dnl-p-arow ' + RV_ASPT[k] + '"><b>' + k + '</b>' +
      '<span class="dnl-p-stack"><i class="dnl-p-sp" id="' + P + 'rv-p' + k + '"></i><i class="dnl-p-sn" id="' + P + 'rv-n' + k + '"></i></span>' +
      '<em id="' + P + 'rv-v' + k + '">–</em></div>';
  };
  var rvTone = function (a, useNot) {
    RV.forEach(function (r, k) {
      r.c.forEach(function (c, j) {
        var s = rvPol(c.w, useNot);
        tone(a, P + 'rv-c' + k + j, s > 0 ? 'green' : s < 0 ? 'red' : 'gray');
      });
    });
  };
  var rvFill = function (a, useNot) {
    var t = RV_T[useNot ? 1 : 0];
    a.show(P + 'rv-tab');
    RV_KEYS.forEach(function (k) {
      var n = t[k].p + t[k].n;
      a.css(P + 'rv-p' + k, 'width', (t[k].p / 4 * 100) + '%');
      a.css(P + 'rv-n' + k, 'width', (t[k].n / 4 * 100) + '%');
      a.set(P + 'rv-v' + k, t[k].p + '+ ' + t[k].n + '− of ' + n);
    });
  };

  S.push({
    level: 'pro', id: 'np-review-analysis', title: 'Mining Product Reviews', pillar: 'Analytics', file: 'aspects.py',
    tag: 'A 4-star average can hide one broken part. Split reviews into <b>aspects</b>, score each one, and spot-check before you trust the totals.',
    code: [
      'POS = {"fast", "great"}',
      'NOT = {"not", "never", "no"}',
      'NEG = {"leak", "leaks", "stiff",',
      '       "cracked", "slow"}',
      'ASPECT = {"boils": "speed", "lid": "lid",',
      '    "heats": "speed", "price": "price",',
      '    "delivery": "delivery"}',
      '',
      'def polarity(words):',
      '    s, flip = 0, 1',
      '    for w in words:',
      '        if w in NOT: flip = -1',
      '        elif w in POS: s += flip; flip = 1',
      '        elif w in NEG: s -= flip; flip = 1',
      '    return s',
      'pos, neg = Counter(), Counter()',
      'for review in reviews:     # 6, avg 4.0',
      '    for clause in review.split(","):',
      '        ws = clause.lower().split()',
      '        s = polarity(ws)',
      '        for a in {ASPECT[w] for w in ws',
      '                  if w in ASPECT}:',
      '            pos[a] += s > 0; neg[a] += s < 0',
      'alerts = [a for a in neg if neg[a] >= 3',
      '          and neg[a] > pos[a]]'
    ].join('\n'),
    html: svg() +
      I(P + 'rv-hl', 20, 14, 'Aero kettle · 6 reviews', { cls: 'label hidden' }) +
      RV.map(rvRow).join('') +
      I(P + 'rv-avg', 494, 40, '<div class="hd">star rating</div>' +
        '<div class="field"><i>average</i><b>' + RV_AVG.toFixed(1) + ' ★</b></div>' +
        '<div class="field"><i>4★ or more</i><b>' + RV_HI + ' of ' + RV.length + '</b></div>', { w: 286, cls: 'card amber hidden' }) +
      I(P + 'rv-alert', 494, 40, '<div class="hd">weekly alert rule</div>' +
        '<div class="field"><i>lid · ' + RV_T[1].lid.n + ' of ' + RV_LIDN + ' negative</i><b>alert</b></div>' +
        '<div class="field"><i>delivery · ' + RV_T[1].delivery.n + ' mentions</i><b>watch</b></div>', { w: 286, cls: 'card red dnl-p-kv hidden' }) +
      I(P + 'rv-tab', 494, 170, '<div class="hd">aspect · positive / negative</div>' + RV_KEYS.map(rvAspRow).join(''),
        { w: 286, cls: 'card blue hidden' }) +
      moral('rv-moral', 398, 'Count by aspect, then read a sample before you trust the numbers'),
    steps: [
      { line: [16], say: 'Kestrel’s best-selling <b>Aero kettle</b> has 6 new reviews. The average is <b>' + RV_AVG.toFixed(1) + ' stars</b> and ' + RV_HI + ' of 6 are 4★ or more. Looks healthy.', run: function (a) {
        a.show(P + 'rv-hl');
        RV.forEach(function (r, k) { a.later(k * 120, function () { a.show(P + 'rv-r' + k); }); });
        a.later(700, function () { a.show(P + 'rv-avg'); });
      }, wait: 3000 },
      { line: [4, 5, 6, 17, 18, 20, 21], say: 'Split each review into clauses, and tag each clause with the product <b>aspect</b> it talks about, using a keyword list.', run: function (a) {
        a.add(ids('rv-r', range(6)), 'dnl-p-tagged');
      }, wait: 2800 },
      { line: [0, 2, 3, 8, 9, 10, 12, 13, 14, 19], say: 'Score each clause with a small word list: <b>+1</b> for “fast” or “great”, <b>−1</b> for “leaks”, “stiff”, “slow” …', run: function (a) {
        a.add(ids('rv-r', range(6)), 'dnl-p-tagged'); rvTone(a, false);
      }, wait: 2800 },
      { line: [15, 20, 21, 22], say: 'Count per aspect. The lid is negative in <b>' + RV_T[0].lid.n + ' of ' + RV_T[0].lid.n + '</b> mentions; speed and price are all positive.', run: function (a) {
        rvTone(a, false); rvFill(a, false);
      }, wait: 2800 },
      { line: [8, 13], say: 'Before you report, <b>read a sample</b>. “lid does not leak” is praise, but the score says complaint: “leak” counted, “not” ignored.', run: function (a) {
        rvTone(a, false); rvFill(a, false);
        a.add(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'glow');
        a.flash(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'shake');
      }, wait: 3200 },
      { line: [1, 11, 12, 13], say: 'Fix: a <b>negation</b> word flips the next sentiment word. The clause turns positive, and the lid row becomes <b>' + RV_T[1].lid.p + '+ ' + RV_T[1].lid.n + '−</b>.', run: function (a) {
        a.rm(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'glow');
        rvTone(a, true); rvFill(a, true);
        a.flash(P + 'rv-c' + RV_FIX[0] + RV_FIX[1], 'changed');
      }, wait: 3000 },
      { line: [15, 22], say: 'The star average hid it: the lid has <b>' + RV_T[1].lid.n + ' of the ' + RV_NEGALL + '</b> complaints and is mentioned in 4 of 6 reviews.', run: function (a) {
        rvTone(a, true); rvFill(a, true);
        RV.forEach(function (r, k) {
          r.c.forEach(function (c, j) { if (rvAsp(c.w) !== 'lid') a.add(P + 'rv-c' + k + j, 'dim'); });
        });
      }, wait: 3000 },
      { line: [23, 24], say: 'A weekly rule raises an <b>alert</b> when an aspect has 3+ complaints and more than half its mentions are negative. Lid: alert. Delivery: only 2, so watch it.', run: function (a) {
        rvTone(a, true); rvFill(a, true);
        a.rm(ids('rv-c', [0, 1, 2, 3, 4, 5].reduce(function (l, k) { return l.concat([k + '0', k + '1']); }, [])), 'dim');
        a.hide(P + 'rv-avg'); a.show(P + 'rv-alert');
      }, wait: 3200 },
      { line: [23, 24], say: 'The product team asks the supplier about the lid. Next month, the same script shows whether the fix worked.', run: function (a) {
        a.show(P + 'rv-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Multilingual help-centre search ======================= */
  /* articles and test queries; kw = index words (fixed keys), ang = direction in a 2-D sketch of
     the embedding space (cosine depends only on the angle) */
  var MA = [
    { n: 'returns', kw: ['return', 'an', 'item'], ang: 10, lx: -8, ly: -38 },
    { n: 'track', kw: ['track', 'your', 'parcel'], ang: 60, lx: 60, ly: -10 },
    { n: 'address', kw: ['change', 'delivery', 'address'], ang: 100, lx: 0, ly: -30 },
    { n: 'password', kw: ['reset', 'your', 'password'], ang: 150, lx: 10, ly: -30 }
  ];
  var MQ = [
    { x: 'how do I return an item', l: 'EN', kw: ['how', 'do', 'i', 'return', 'an', 'item'], want: 0, ang: 4 },
    { x: 'where is my parcel', l: 'EN', kw: ['where', 'is', 'my', 'parcel'], want: 1, ang: 52 },
    { x: 'forgot my password', l: 'EN', kw: ['forgot', 'my', 'password'], want: 3, ang: 158 },
    { x: '返品したい', l: 'JA', kw: ['返品したい'], want: 0, ang: 24 },
    { x: '荷物はどこ', l: 'JA', kw: ['荷物はどこ'], want: 1, ang: 82 },
    { x: 'パスワードを忘れた', l: 'JA', kw: ['パスワードを忘れた'], want: 3, ang: 136 }
  ];
  var rad = function (d) { return d * Math.PI / 180; };
  var msCos = function (q, a) { return Math.cos(rad(q.ang - a.ang)); };
  var msKey = function (q) {
    var n = MA.map(function (a) { return a.kw.filter(function (w) { return q.kw.indexOf(w) >= 0; }).length; });
    var m = Math.max.apply(null, n);
    return m ? [n.indexOf(m)] : [];
  };
  var msVec = function (q) {
    return range(MA.length).sort(function (i, j) { return msCos(q, MA[j]) - msCos(q, MA[i]); });
  };
  var msHit = function (f, k) {
    return MQ.filter(function (q) { return f(q).slice(0, k).indexOf(q.want) >= 0; }).length;
  };
  var MS_KW = MQ.map(function (q) { return msKey(q).indexOf(q.want) === 0; });
  var MS_V = MQ.map(function (q) { return msVec(q)[0] === q.want; });
  var MS_H = [msHit(msKey, 1), msHit(msVec, 1), msHit(msVec, 3)];
  var MS_MISS = 4;                                   /* q5 荷物はどこ */
  var MS_C = msVec(MQ[MS_MISS]).map(function (i) { return [i, msCos(MQ[MS_MISS], MA[i])]; });
  if (MS_H.join() !== '3,5,6' || MS_KW.join() !== 'true,true,true,false,false,false' || MS_V.indexOf(false) !== MS_MISS ||
      MS_C[0][0] !== 2 || MS_C[1][0] !== 1 || f2(MS_C[0][1]) !== '0.95' || f2(MS_C[1][1]) !== '0.93') throw new Error('np-multilingual-search: data');

  var MO = [228, 366], MRA = 205, MRQ = 128;
  var mxy = function (ang, r) { return [Math.round(MO[0] + Math.cos(rad(ang)) * r), Math.round(MO[1] - Math.sin(rad(ang)) * r)]; };
  var MS_ROWY = function (k) { return 46 + k * 34; };
  var msRow = function (q, k) {
    return I(P + 'ms-q' + k, 470, MS_ROWY(k), '<b class="dnl-p-qn">q' + (k + 1) + '</b><span class="dnl-p-qt">' + q.x + '</span>' +
      '<i class="dnl-p-lg">' + q.l + '</i><span class="dnl-p-hit" id="' + P + 'ms-k' + k + '">–</span>' +
      '<span class="dnl-p-hit" id="' + P + 'ms-v' + k + '">–</span>', { w: 312, h: 28, cls: 'dnl-p-qrow gray hidden' });
  };
  var msMark = function (a, id, ok) { a.text(id, ok ? '✓' : '✗'); tone(a, id, ok ? 'green' : 'red'); };
  var msKwFill = function (a, rows) { rows.forEach(function (k) { msMark(a, P + 'ms-k' + k, MS_KW[k]); }); };
  var msVecFill = function (a) {
    MQ.forEach(function (q, k) {
      msMark(a, P + 'ms-v' + k, MS_V[k]);
      a.draw(P + 'ms-l' + k);
      tone(a, P + 'ms-l' + k, MS_V[k] ? 'green' : 'red');
    });
  };
  var msTot = function (a, which) {
    a.show(P + 'ms-tot');
    a.set(P + 'ms-tk', MS_H[0] + '/6 · ' + pct(MS_H[0] / 6));
    if (which > 0) a.set(P + 'ms-tv', MS_H[1] + '/6 · ' + pct(MS_H[1] / 6));
  };

  S.push({
    level: 'pro', id: 'np-multilingual-search', title: 'Multilingual Help Search', pillar: 'Search', file: 'search.py',
    tag: 'Kestrel opens in Japan with English-only help pages. Measure <b>keyword</b> versus <b>multilingual embedding</b> search on a small test set, then decide.',
    code: [
      'import numpy as np',
      '# Kestrel help centre: English only',
      'ARTS = ["Return an item",',
      '        "Track your parcel",',
      '        "Change delivery address",',
      '        "Reset your password"]',
      'TESTS = [("how do I return an item", 0),',
      '         ("where is my parcel", 1),',
      '         ("forgot my password", 3),',
      '         ("返品したい", 0), ("荷物はどこ", 1),',
      '         ("パスワードを忘れた", 3)]',
      'def keyword(q):          # word overlap',
      '    qs = set(q.lower().split())',
      '    n = [len(qs & set(a.lower().split()))',
      '         for a in ARTS]',
      '    return [np.argmax(n)] if max(n) else []',
      'A = embed(ARTS)    # multilingual, unit',
      'def vector(q):           # by cosine',
      '    cos = A @ embed([q])[0]',
      '    return list(np.argsort(-cos))',
      '',
      'def hit(search, k=1):',
      '    return np.mean([w in search(q)[:k]',
      '                    for q, w in TESTS])',
      '# keyword .50 · vector .83 · vector@3 1.0'
    ].join('\n'),
    html: svg(
      '<path id="' + P + 'ms-arc" class="dnl-p-arc dnl-p-hide" d="M ' + (MO[0] + MRA) + ' ' + MO[1] + ' A ' + MRA + ' ' + MRA + ' 0 0 0 ' + (MO[0] - MRA) + ' ' + MO[1] + '"/>' +
      '<path id="' + P + 'ms-base" class="dnl-p-arc dnl-p-hide" d="M ' + (MO[0] - MRA - 10) + ' ' + MO[1] + ' L ' + (MO[0] + MRA + 10) + ' ' + MO[1] + '"/>' +
      MA.map(function (m, i) {
        var p = mxy(m.ang, MRA);
        return wire(P + 'ms-ray' + i, 'M ' + MO[0] + ' ' + MO[1] + ' L ' + p[0] + ' ' + p[1], { marker: 'none', cls: 'dnl-p-ray' });
      }).join('') +
      MQ.map(function (q, k) {
        var s = mxy(q.ang, MRQ), e = mxy(MA[msVec(q)[0]].ang, MRA - 9);
        return wire(P + 'ms-l' + k, 'M ' + s[0] + ' ' + s[1] + ' L ' + e[0] + ' ' + e[1], { marker: 'none', cls: 'dnl-p-near' });
      }).join('')
    ) +
      I(P + 'ms-pl', 20, 14, 'meaning space · a 2-D sketch of the embeddings', { cls: 'label hidden' }) +
      MA.map(function (m, i) {
        var p = mxy(m.ang, MRA);
        return I(P + 'ms-a' + i, p[0] - 9, p[1] - 9, '', { w: 18, h: 18, cls: 'dnl-p-dot blue hidden' }) +
          I(P + 'ms-al' + i, p[0] - 45 + m.lx, p[1] + m.ly, m.n, { w: 90, h: 20, cls: 'dnl-p-alab hidden' });
      }).join('') +
      MQ.map(function (q, k) {
        var p = mxy(q.ang, MRQ);
        return I(P + 'ms-d' + k, p[0] - 6, p[1] - 6, '', { w: 12, h: 12, cls: 'dnl-p-dot ' + (q.l === 'EN' ? 'amber' : 'purple') + ' hidden' }) +
          I(P + 'ms-dl' + k, p[0] + 8, p[1] - 20, 'q' + (k + 1), { cls: 'dnl-p-qlab hidden' });
      }).join('') +
      I(P + 'ms-hd', 470, 22, '<b class="dnl-p-qn"></b><span class="dnl-p-qt">test query</span><i class="dnl-p-lg"></i>' +
        '<span class="dnl-p-hit">kw</span><span class="dnl-p-hit">vec</span>', { w: 312, h: 18, cls: 'dnl-p-qrow dnl-p-head hidden' }) +
      MQ.map(msRow).join('') +
      I(P + 'ms-tot', 470, MS_ROWY(6) + 2, '<b class="dnl-p-qn"></b><span class="dnl-p-qt">hit@1</span>' +
        '<span class="dnl-p-tot" id="' + P + 'ms-tk">–</span><span class="dnl-p-tot" id="' + P + 'ms-tv">–</span>',
        { w: 312, h: 28, cls: 'dnl-p-qrow dnl-p-sum hidden' }) +
      I(P + 'ms-dbg', 470, 292, '<div class="hd">q5 · ' + MQ[MS_MISS].x + ' (where is my parcel?)</div>' +
        '<div class="field"><i>cos → ' + MA[MS_C[0][0]].n + '</i><b>' + f2(MS_C[0][1]) + '</b></div>' +
        '<div class="field"><i>cos → ' + MA[MS_C[1][0]].n + ' (right)</i><b>' + f2(MS_C[1][1]) + '</b></div>', { w: 312, cls: 'card red dnl-p-kv hidden' }) +
      I(P + 'ms-dec', 470, 292, '<div class="hd">decision</div>' +
        '<div class="field"><i>vector · top 3 shown</i><b>hit@3 = ' + pct(MS_H[2] / 6) + '</b></div>' +
        '<div class="field"><i>then</i><b>log misses as tests</b></div>', { w: 312, cls: 'card green dnl-p-kv hidden' }) +
      moral('ms-moral', 398, 'Search by meaning across languages, and measure it on real queries'),
    steps: [
      { line: [6, 7, 8, 9, 10], say: 'Kestrel opens in Japan, but its help centre has only 4 English articles. The team writes <b>6 test queries</b>: 3 English, 3 Japanese, each with the right article.', run: function (a) {
        a.show(P + 'ms-hd');
        MQ.forEach(function (q, k) { a.later(k * 110, function () { a.show(P + 'ms-q' + k); }); });
      }, wait: 3000 },
      { line: [11, 12, 13, 14, 15], say: 'Today’s search is <b>keyword overlap</b>. English queries share words with the titles, so all 3 find the right page.', run: function (a) {
        msKwFill(a, [0, 1, 2]);
      }, wait: 2800 },
      { line: [9, 10, 15], say: 'Japanese queries share <b>no words</b> with English titles, so they get no result. Keyword hit@1: <b>' + MS_H[0] + ' of 6 = ' + pct(MS_H[0] / 6) + '</b>.', run: function (a) {
        msKwFill(a, range(6)); msTot(a, 0);
      }, wait: 3000 },
      { line: [16], say: 'A <b>multilingual embedding</b> model maps text in any language into one space, where direction means meaning. Here are the 4 articles.', run: function (a) {
        a.show(P + 'ms-pl'); a.rm(P + 'ms-arc ' + P + 'ms-base', 'dnl-p-hide');
        MA.forEach(function (m, i) { a.draw(P + 'ms-ray' + i); a.show(P + 'ms-a' + i + ' ' + P + 'ms-al' + i); });
      }, wait: 3000 },
      { line: [17, 18], say: 'Each query lands near pages with the same meaning, whatever its language: q1 and q4 both point towards <b>returns</b>.', run: function (a) {
        MQ.forEach(function (q, k) { a.later(k * 120, function () { a.show(P + 'ms-d' + k + ' ' + P + 'ms-dl' + k); }); });
      }, wait: 3000 },
      { line: [17, 18, 19, 21, 22, 23], say: 'Return the article with the highest cosine. Vector hit@1: <b>' + MS_H[1] + ' of 6 = ' + pct(MS_H[1] / 6) + '</b>, up from ' + pct(MS_H[0] / 6) + '.', run: function (a) {
        msVecFill(a); msTot(a, 1);
      }, wait: 3000 },
      { line: [18, 19], say: 'Debug the miss: q5 (“where is my parcel?”) is a little closer to <b>address</b> (' + f2(MS_C[0][1]) + ') than to <b>track</b> (' + f2(MS_C[1][1]) + '). A near tie.', run: function (a) {
        msVecFill(a); msTot(a, 1);
        a.show(P + 'ms-dbg'); a.add(P + 'ms-q' + MS_MISS, 'glow'); tone(a, P + 'ms-q' + MS_MISS, 'red');
      }, wait: 3200 },
      { line: [21, 22, 23, 24], say: 'Show the <b>top 3</b> results and the right page is always there: hit@3 = <b>' + pct(MS_H[2] / 6) + '</b>. Ship it, and add every logged miss to the test set.', run: function (a) {
        a.hide(P + 'ms-dbg'); a.show(P + 'ms-dec');
        a.rm(P + 'ms-q' + MS_MISS, 'glow'); tone(a, P + 'ms-q' + MS_MISS, 'gray');
      }, wait: 3200 },
      { line: [24], say: 'Six queries is a start: grow the set from real search logs in both languages.', run: function (a) {
        a.show(P + 'ms-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Redacting personal data ======================= */
  /* chat lines as segments: [text] or [spanIndex, text] */
  var PX = [
    { g: 1, by: 'ner', s: 0.98, tag: 'NAME' },     /* 0 Mia Tanaka */
    { g: 1, by: 'rx', tag: 'EMAIL' },              /* 1 email */
    { g: 1, by: 'rx', tag: 'PHONE' },              /* 2 phone */
    { g: 1, by: 'ner', s: 0.91, tag: 'ADDRESS' },  /* 3 address */
    { g: 0, by: 'ner', s: 0.84, tag: 'NAME' },     /* 4 "Jordan" kettle model */
    { g: 0, by: 'ner', s: 0.57, tag: 'NAME' },     /* 5 "Nova" cup model */
    { g: 1, by: 'ner', s: 0.62, tag: 'NAME' }      /* 6 neighbour ken */
  ];
  var PL = [
    [['Hi, I am '], [0, 'Mia Tanaka'], [', order 5521 is late.']],
    [['Mail '], [1, 'mia.t@mail.example'], [' or call '], [2, '090-1234-5678'], ['.']],
    [['Please ship to '], [3, '4-2 Hana St, Sendai'], ['.']],
    [['My '], [4, 'Jordan'], [' kettle and '], [5, 'Nova'], [' cup broke.']],
    [['My neighbour '], [6, 'ken'], [' signed for the box.']]
  ];
  var PX_LEAK = 100, PX_OVER = 1;
  var PCFG = [null, { rx: true, t: 9 }, { rx: true, t: 0.8 }, { rx: true, t: 0.5 }];
  var pxFound = function (sp, c) { return !!c && (sp.by === 'rx' ? c.rx : sp.s >= c.t); };
  var PSC = PCFG.map(function (c) {
    if (!c) return null;
    var tp = 0, fn = 0, fp = 0;
    PX.forEach(function (sp) {
      var f = pxFound(sp, c);
      if (f && sp.g) tp++; else if (!f && sp.g) fn++; else if (f) fp++;
    });
    return { tp: tp, fn: fn, fp: fp, rec: tp / (tp + fn), prec: tp / (tp + fp), cost: fn * PX_LEAK + fp * PX_OVER };
  });
  var PX_GOLD = PX.filter(function (sp) { return sp.g; }).length;
  if (PX_GOLD !== 5 || PSC[1].tp !== 2 || PSC[1].cost !== 300 || PSC[2].tp !== 4 || PSC[2].fp !== 1 || PSC[2].cost !== 101 ||
      PSC[3].tp !== 5 || PSC[3].fp !== 2 || PSC[3].cost !== 2 || f2(PSC[3].prec) !== '0.71') throw new Error('np-pii-redaction: data');

  var pxLine = function (segs) {
    return '<p class="dnl-p-msg">' + segs.map(function (s) {
      if (s.length === 1) return s[0];
      var sp = PX[s[0]], id = P + 'px-s' + s[0];
      return '<mark class="dnl-p-pii" id="' + id + '"><span class="dnl-p-pt">' + s[1] + '</span>' +
        '<span class="dnl-p-pr">[' + sp.tag + ']</span>' +
        (sp.by === 'ner' ? '<sup class="dnl-p-sc">' + pr(sp.s) + '</sup>' : '') + '</mark>';
    }).join('') + '</p>';
  };
  var PX_ALL = range(PX.length);
  /* set every span's look for config c (0 = none … 3 = regex + NER at 0.5) */
  var pxApply = function (a, c) {
    var cfg = PCFG[c];
    PX.forEach(function (sp, k) {
      var id = P + 'px-s' + k, f = pxFound(sp, cfg);
      a.rm(id, 'dnl-p-ok dnl-p-leak dnl-p-over');
      if (!cfg) return;
      if (f && sp.g) a.add(id, 'dnl-p-ok');
      else if (sp.g) a.add(id, 'dnl-p-leak');
      else if (f) a.add(id, 'dnl-p-over');
    });
    if (!cfg) return;
    var r = PSC[c];
    a.show(P + 'px-card');
    a.set(P + 'px-ft', c === 1 ? 'regex only' : 'regex + NER ≥ ' + f2(cfg.t));
    a.set(P + 'px-fk', r.tp + ' of ' + PX_GOLD);
    a.set(P + 'px-fl', String(r.fn)); tone(a, P + 'px-fl', r.fn ? 'red' : 'green');
    a.set(P + 'px-fo', String(r.fp)); tone(a, P + 'px-fo', r.fp ? 'amber' : 'green');
    a.set(P + 'px-fr', pct(r.rec)); a.set(P + 'px-fp', pct(r.prec));
  };

  S.push({
    level: 'pro', id: 'np-pii-redaction', title: 'Redacting Personal Data', pillar: 'Privacy', file: 'redact.py',
    tag: 'Before chat logs leave the company, mask names, emails, phones and addresses. Measure <b>recall</b> on labelled chats and set the threshold by what a miss costs.',
    code: [
      'import re',
      'EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+\\.\\w+")',
      'PHONE = re.compile(r"\\d{3}-\\d{4}-\\d{4}")',
      'LEAK, OVER = 100, 1    # cost per error',
      'def find(text, ner, t):',
      '    hits = {m.span() for p in (EMAIL, PHONE)',
      '             for m in p.finditer(text)}',
      '    for e in ner(text):  # names, places',
      '        if e.score >= t:',
      '            hits.add(e.span)',
      '    return hits',
      '',
      'def score(found, gold):  # gold: labelled',
      '    tp = len(found & gold)',
      '    fn = len(gold - found)    # leaked',
      '    fp = len(found - gold)    # over-masked',
      '    cost = fn * LEAK + fp * OVER',
      '    return (tp / len(gold),',
      '            tp / len(found), cost)',
      '',
      'for t in (9, 0.8, 0.5):     # 9 = no NER',
      '    print(t, score(find(log, ner, t), GOLD))',
      '# 9 (0.4, 1.0, 300)   0.8 (0.8, 0.8, 101)',
      '# 0.5 (1.0, 0.71, 2)  -> use t = 0.5',
      'safe = redact(log, find(log, ner, 0.5))'
    ].join('\n'),
    html: svg() +
      I(P + 'px-log', 20, 30, '<div class="hd">chat_0912.txt · to share with a vendor</div>' + PL.map(pxLine).join(''),
        { w: 470, cls: 'card gray dnl-p-chat hidden' }) +
      I(P + 'px-leg', 20, 244, '<span class="dnl-p-lk dnl-p-g">labelled PII</span><span class="dnl-p-lk dnl-p-ok">masked</span>' +
        '<span class="dnl-p-lk dnl-p-leak">leaked</span><span class="dnl-p-lk dnl-p-over">over-masked</span>', { w: 470, cls: 'dnl-p-legend hidden' }) +
      I(P + 'px-cost', 20, 280, '<div class="hd">cost rule</div>' +
        '<div class="field"><i>one leaked item (privacy breach)</i><b>' + PX_LEAK + '</b></div>' +
        '<div class="field"><i>one extra mask (lost detail)</i><b>' + PX_OVER + '</b></div>', { w: 470, cls: 'card amber dnl-p-kv hidden' }) +
      I(P + 'px-card', 510, 30, '<div class="hd">score vs labels</div>' +
        '<div class="field"><i>detector</i><b id="' + P + 'px-ft">–</b></div>' +
        '<div class="field"><i>PII masked</i><b id="' + P + 'px-fk">–</b></div>' +
        '<div class="field"><i>leaked</i><b id="' + P + 'px-fl">–</b></div>' +
        '<div class="field"><i>over-masked</i><b id="' + P + 'px-fo">–</b></div>' +
        '<div class="field"><i>recall</i><b id="' + P + 'px-fr">–</b></div>' +
        '<div class="field"><i>precision</i><b id="' + P + 'px-fp">–</b></div>', { w: 270, cls: 'card blue dnl-p-kv hidden' }) +
      I(P + 'px-cmp', 510, 280, '<div class="hd">total cost</div>' +
        '<div class="field" id="' + P + 'px-c2"><i>NER ≥ 0.80</i><b>' + PSC[2].fn + '×' + PX_LEAK + ' + ' + PSC[2].fp + '×' + PX_OVER + ' = ' + PSC[2].cost + '</b></div>' +
        '<div class="field" id="' + P + 'px-c3"><i>NER ≥ 0.50</i><b>' + PSC[3].fn + '×' + PX_LEAK + ' + ' + PSC[3].fp + '×' + PX_OVER + ' = ' + PSC[3].cost + '</b></div>',
        { w: 270, cls: 'card green dnl-p-kv hidden' }) +
      moral('px-moral', 398, 'For privacy, a miss costs far more than an extra mask: tune for recall'),
    steps: [
      { line: [24], say: 'Kestrel wants an analytics vendor to study 50,000 support chats. The contract says: <b>no personal data</b> may leave the company.', run: function (a) {
        a.show(P + 'px-log');
      }, wait: 2800 },
      { line: [12], say: 'First, a person <b>labels</b> a sample by hand. This chat holds <b>' + PX_GOLD + '</b> personal items: a name, an email, a phone, an address and a neighbour’s name.', run: function (a) {
        a.add(ids('px-s', PX_ALL.filter(function (k) { return PX[k].g; })), 'dnl-p-g');
        a.show(P + 'px-leg');
      }, wait: 3000 },
      { line: [1, 2, 4, 5, 6], say: 'Regular expressions catch fixed formats: the <b>email</b> and the <b>phone</b>. Recall is only <b>' + pct(PSC[1].rec) + '</b>: names and addresses have no pattern.', run: function (a) {
        pxApply(a, 1);
      }, wait: 3000 },
      { line: [7], say: 'A <b>named-entity</b> model finds names and places, each with a confidence score. It also suspects two product names.', run: function (a) {
        pxApply(a, 1); a.add(P + 'px-log', 'dnl-p-scores');
      }, wait: 2800 },
      { line: [7, 8, 9, 13, 14, 15], say: 'Keep entities with score ≥ 0.80: recall <b>' + pct(PSC[2].rec) + '</b>, precision ' + pct(PSC[2].prec) + '.', run: function (a) {
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 2);
      }, wait: 2800 },
      { line: [14, 15], say: 'Debug the errors: lower-case “ken” scored only 0.62, so it <b>leaks</b>. “Jordan” is a kettle model, so masking it was <b>not needed</b>.', run: function (a) {
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 2);
        a.add(P + 'px-s6', 'glow'); a.flash(P + 'px-s6', 'shake');
      }, wait: 3200 },
      { line: [8, 9, 13, 14, 15], say: 'Lower the threshold to 0.50: “ken” is caught, and so is “Nova”, another product. Recall <b>' + pct(PSC[3].rec) + '</b>, precision ' + pct(PSC[3].prec) + '.', run: function (a) {
        a.rm(P + 'px-s6', 'glow');
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 3);
      }, wait: 3000 },
      { line: [3, 16, 20, 21, 22, 23], say: 'Which is better? A leak is a privacy breach; an extra mask only hides a product name. Weighted, <b>' + PSC[3].cost + '</b> beats <b>' + PSC[2].cost + '</b>: choose 0.50.', run: function (a) {
        a.add(P + 'px-log', 'dnl-p-scores'); pxApply(a, 3);
        a.show(P + 'px-cost ' + P + 'px-cmp');
        a.add(P + 'px-c3', 'dnl-p-win'); a.add(P + 'px-c2', 'dim');
      }, wait: 3400 },
      { line: [24], say: 'Each item becomes a <b>typed placeholder</b> such as [NAME] or [EMAIL], so the vendor can still see what kind of detail was there.', run: function (a) {
        a.rm(P + 'px-log', 'dnl-p-scores'); pxApply(a, 3);
        a.add(P + 'px-log', 'dnl-p-redacted');
      }, wait: 3200 },
      { line: [24], say: 'Re-check recall on a fresh labelled sample before every large export.', run: function (a) {
        a.show(P + 'px-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'np-ticket-routing': {
      facts: [
        ['Confidence', 'The top class probability. Use it to decide <b>who</b> handles a ticket, not only <b>which</b> team'],
        ['Coverage vs accuracy', 'A higher threshold sends fewer tickets automatically, but more of them are right'],
        ['Cost-based threshold', 'Give each outcome a cost (minutes, money) and pick the threshold with the lowest total'],
        ['Calibration', 'A confidence of 0.8 should be right about 80% of the time; check it with a reliability plot']
      ],
      pitfalls: [
        'Choosing the threshold on 10 tickets: use a validation set of hundreds, or each ticket moves the rate by 10 points.',
        'Assuming the model stays calibrated: new products and campaigns change the words customers use.',
        'Measuring only accuracy: a ticket sent to the wrong team costs far more than a quick human look.',
        'Class imbalance: if 70% of tickets are shipping, a rare team (refund fraud) can be misrouted every time while overall accuracy looks fine. Check accuracy per team.',
        'Noisy labels: agents re-route tickets without fixing the original tag, so “true” labels are sometimes wrong. Audit a sample before trusting the numbers.'
      ],
      uses: [
        'Help-desk routing, email triage and auto-tagging of feedback.',
        'Any “human in the loop” system: the model handles the easy cases, people the hard ones.',
        'Content moderation queues, where unsure cases go to a reviewer.'
      ],
      interview: [
        { q: 'How would you pick a confidence threshold for automation?', a: 'Measure on labelled validation data how many items are automated and how many of those are wrong at each threshold, put a cost on each error and each manual review, and pick the threshold with the lowest total cost. Re-check it regularly.' },
        { q: 'Why might a 0.9 confidence not mean 90% correct?', a: 'Many models are over- or under-confident. Calibrate them (for example with temperature scaling or isotonic regression) and check with a reliability plot.' },
        { q: 'What do you do with low-confidence tickets?', a: 'Send them to a person, and add their labels back into the training data, because they are exactly the cases the model finds hard.' }
      ]
    },
    'np-review-analysis': {
      facts: [
        ['Aspect-based sentiment', 'Find the <b>target</b> (lid, delivery, price) and the opinion about it, not one score per review'],
        ['Lexicon approach', 'Word lists with +1 / −1 and rules for negation; fast, explainable, but brittle'],
        ['Model approach', 'A fine-tuned transformer that tags aspects and polarity; more accurate, needs labelled data'],
        ['Alert rule', 'Require a minimum number of mentions so one angry review does not trigger an alert']
      ],
      pitfalls: [
        'Trusting totals without reading examples: one rule bug (negation) flipped a whole aspect.',
        'Ignoring sarcasm and comparisons (“better than the old one, which was awful”).',
        'Reporting percentages from tiny counts: 2 of 2 negative is not a trend.'
      ],
      uses: [
        'Product teams tracking complaints per part or feature after each release.',
        'Hotel and restaurant reviews split into food, service, price and location.',
        'App-store reviews tagged by feature to guide the roadmap.'
      ],
      interview: [
        { q: 'Why can a star average be misleading?', a: 'It mixes all aspects into one number. A product can average 4 stars while one part draws most of the complaints; aspect-level counts show where to act.' },
        { q: 'How do you handle negation in a lexicon method?', a: 'Flip the polarity of sentiment words that follow a negator such as “not” or “never”, usually within a short window or until punctuation.' },
        { q: 'How would you validate an aspect-sentiment pipeline?', a: 'Label a random sample by hand, measure precision and recall per aspect and polarity, and read the errors to find rule or model bugs.' }
      ]
    },
    'np-multilingual-search': {
      facts: [
        ['Multilingual embeddings', 'One encoder trained on many languages maps sentences with the same meaning to nearby vectors'],
        ['Cross-lingual search', 'Query in one language, find documents in another, with no translation step'],
        ['hit@k', 'Share of test queries whose right document is in the top k results'],
        ['Hybrid search', 'Combine keyword (BM25) and vector scores; keywords still win on exact codes and product names']
      ],
      pitfalls: [
        'Testing only in English: build the test set from real queries in every language you serve.',
        'Splitting Japanese on spaces: Japanese has no spaces, so keyword search needs a morphological analyser.',
        'Judging by one near tie: look at the scores, not only the top result.'
      ],
      uses: [
        'Help centres and FAQ search for international customers.',
        'Finding duplicate tickets written in different languages.',
        'Retrieval for a multilingual chatbot (RAG).'
      ],
      interview: [
        { q: 'Why does keyword search fail across languages?', a: 'It matches exact words, and a Japanese query shares no words with an English page. Embeddings compare meaning instead.' },
        { q: 'How would you evaluate a search change?', a: 'Collect real queries with their right document, measure hit@k (or MRR / nDCG) for the old and new systems on the same set, and look at the misses.' },
        { q: 'When would you keep keyword search?', a: 'For exact identifiers such as order numbers, error codes and product names, usually as part of a hybrid ranker.' }
      ]
    },
    'np-pii-redaction': {
      facts: [
        ['PII', 'Personally identifiable information: names, emails, phones, addresses, IDs, card numbers …'],
        ['Two detectors', 'Patterns (regex) for fixed formats; a named-entity model for names and places'],
        ['Recall first', 'A leak is a breach; an extra mask only loses detail, so tune for recall'],
        ['Typed placeholders', 'Replace with <code>[NAME]</code>, <code>[EMAIL]</code> … so the text stays useful for analysis']
      ],
      pitfalls: [
        'Testing only on clean text: real chats have lower-case names, typos and numbers split by spaces.',
        'Masking but keeping a lookup table next to the data, which makes it easy to re-identify people.',
        'Forgetting free-text fields in logs, tickets and screenshots.'
      ],
      uses: [
        'Sharing support logs with vendors or researchers.',
        'Cleaning data before training or fine-tuning a model.',
        'Masking personal data in application logs.'
      ],
      interview: [
        { q: 'Why combine regex and NER for PII?', a: 'Regex is precise for fixed formats such as emails and phone numbers; names and addresses have no fixed format, so a named-entity model is needed for them.' },
        { q: 'Recall or precision for PII redaction?', a: 'Usually recall: a missed item is a privacy leak, while an extra mask only hides some detail. Put costs on both and choose the threshold with the lowest total.' },
        { q: 'How do you know the redactor is good enough?', a: 'Label a random sample by hand, measure recall per PII type, read every miss, and repeat on fresh samples before large exports.' }
      ]
    }
  });
})();
