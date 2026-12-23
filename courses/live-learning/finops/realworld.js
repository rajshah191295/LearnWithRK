/* Cloud Cost & FinOps track — real-world lessons (level 'pro'): cutting a bill by 30% with stacked
 * savings, a monthly showback report to teams, and starting a FinOps practice. Fictional company:
 * Brightcart; all prices and targets are fictional examples. Stage is 800 x 450 px. Step `line`
 * numbers are 0-indexed lines of `code`. Every number on stage is computed from the fixed data below
 * and checked (throws if it drifts); every step sets its end state, so fast-forward matches playback.
 * Every class and element id is prefixed fno-b-. CSS: realworld.css (+ shared helpers in advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'fno-b-';
  var q = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return P + x; }); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var must = function (ok, what) { if (!ok) throw new Error('finops realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v, d) {
    var s = Math.abs(v).toFixed(d || 0), parts = s.split('.');
    return (v < 0 ? '−' : '') + '$' + fmt(parts[0]) + (parts[1] ? '.' + parts[1] : '');
  };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };
  var spc = function (v) { return (v >= 0 ? '+' : '−') + (100 * Math.abs(v)).toFixed(1) + '%'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (label, k, v) {
    return '<div class="fno-b-kv"><i>' + label + '</i><b' + hid(k) + '>' + (v === undefined ? '–' : v) + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Case: cutting a bill by 30% ======================= */
  var CT_BILL = [['compute · production', 20000], ['compute · dev/test', 6000], ['database', 9000],
    ['storage', 7000], ['data transfer', 4000], ['other', 4000]];
  var CT_TOTAL = sum(CT_BILL.map(function (r) { return r[1]; }));
  var CT_TARGET = 0.30 * CT_TOTAL;
  var CT_PROD = CT_BILL[0][1], CT_NONPROD = CT_BILL[1][1];
  var CT_S1 = CT_NONPROD * (1 - 264 / 720);
  var CT_S2 = CT_PROD * 0.5 * 0.5;
  var CT_PROD2 = CT_PROD - CT_S2;
  var CT_S3 = CT_PROD2 * 0.8 * 0.30;
  var CT_S4 = CT_BILL[3][1] * 0.6 * 0.45;
  var CT_S5 = CT_BILL[4][1] * 0.25;
  var CT_S = [CT_S1, CT_S2, CT_S3, CT_S4, CT_S5].map(function (v) { return Math.round(v * 100) / 100; });
  var CT_SAVED = sum(CT_S);
  var CT_NAIVE3 = CT_PROD * 0.8 * 0.30;
  var CT_NAIVE = CT_SAVED - CT_S3 + CT_NAIVE3;
  var CT_LEVEL = [CT_TOTAL];
  CT_S.forEach(function (v, k) { CT_LEVEL.push(CT_LEVEL[k] - v); });
  must(CT_TOTAL === 50000 && CT_TARGET === 15000 && CT_S.join() === '3800,5000,3600,1890,1000' && CT_SAVED === 15290 &&
    CT_PROD2 === 15000 && CT_NAIVE3 === 4800 && CT_NAIVE === 16490 && CT_LEVEL[5] === 34710 && (CT_SAVED / CT_TOTAL).toFixed(4) === '0.3058', 'cut-30 data');
  var CT_NAME = ['dev/test<br>hours', 'rightsize', 'commit', 'storage<br>tier', 'cache'];
  var CT_TONE = ['green', 'amber', 'purple', 'green', 'green'];
  /* waterfall geometry: $30k..$50k over y 300..70 */
  var CT_BASE = 300, CT_K = 230 / 20000;
  var ctY = function (v) { return Math.round(CT_BASE - (v - 30000) * CT_K); };
  var ctX = function (k) { return 334 + k * 64; };
  var ctBar = function (id, k, hi, lo, cls) {
    return I(P + id, ctX(k), ctY(hi), '', { w: 46, h: Math.max(3, ctY(lo) - ctY(hi)), cls: 'fno-b-wf ' + cls + ' hidden' });
  };
  var ctLever = function (a, k) {                /* reveal lever k (0-based) */
    a.show(q(['w' + (k + 1), 'wv' + (k + 1), 'wn' + (k + 1)]));
    var saved = sum(CT_S.slice(0, k + 1));
    a.set(P + 'g0', money(saved));
    a.set(P + 'g1', pc(saved / CT_TOTAL));
    a.css(P + 'gb', 'width', pc(Math.min(1, saved / CT_TARGET), 1));
  };

  S.push({
    level: 'pro', id: 'fo-cut-30', title: 'Case: Cutting a Bill by 30%', pillar: 'Savings plan', file: 'cut_30.py',
    tag: 'Leaders ask for <b>30% off</b> a ' + money(CT_TOTAL) + ' bill. Stack the levers in the right <b>order</b> — waste, size, then commit — because savings multiply, they do not add.',
    code: [
      'bill = {"compute": 26_000,',
      '        "database": 9_000,',
      '        "storage": 7_000,',
      '        "transfer": 4_000,',
      '        "other": 4_000}',
      'total = sum(bill.values())       # 50000',
      'target = 0.30 * total            # 15000',
      'nonprod, prod = 6_000, 20_000    # compute',
      '',
      '# 1 dev/test on 264 of 720 hours',
      's1 = nonprod * (1 - 264 / 720)   # 3800',
      '# 2 rightsize: half the fleet -1 size',
      's2 = prod * 0.5 * 0.5            # 5000',
      'prod -= s2                       # 15000',
      '# 3 commit 80% of the NEW base, -30%',
      's3 = prod * 0.8 * 0.30           # 3600',
      '# 4 cold data to a cheaper tier',
      's4 = bill["storage"] * 0.6 * 0.45  # 1890',
      '# 5 cache, so less data transfer',
      's5 = bill["transfer"] * 0.25     # 1000',
      'saved = s1 + s2 + s3 + s4 + s5   # 15290',
      'print(saved / total)             # 0.3058',
      '# commit BEFORE rightsizing claims',
      '# 20000 * 0.8 * 0.30 = 4800: too much'
    ].join('\n'),
    html: svg(
      wire(P + 'wx', 'M300,' + CT_BASE + ' L770,' + CT_BASE, { cls: 'fno-b-axis', marker: 'none' }) +
      wire(P + 'wt', 'M300,' + ctY(CT_TOTAL - CT_TARGET) + ' L770,' + ctY(CT_TOTAL - CT_TARGET), { cls: 'fno-b-line red fno-b-dash', marker: 'none' })
    ) +
      I(P + 'bill', 20, 14, '<div class="hd">Brightcart · monthly bill</div>' +
        CT_BILL.map(function (r, k) { return kv(r[0], 'bl' + k, money(r[1])); }).join('') +
        '<div class="fno-b-kv fno-b-tot"><i>total</i><b>' + money(CT_TOTAL) + '</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I(P + 'goal', 20, 220, '<div class="hd">target: −30% = ' + money(CT_TARGET) + '</div>' +
        kv('saved so far', 'g0', '$0') + kv('share of bill', 'g1', '0.0%') +
        '<div class="fno-b-gauge"><i' + hid('gb') + '></i></div>', { w: 250, cls: 'card amber hidden' }) +
      I(P + 'wch', 286, 14, '<span class="region-l">monthly bill, step by step · axis starts at $30k</span>', { w: 494, h: 326, cls: 'region hidden' }) +
      I(P + 'wy1', 292, ctY(40000) - 7, '$40k', { cls: 'fno-b-tiny hidden' }) +
      I(P + 'wtl', ctX(1) - 6, ctY(CT_TOTAL - CT_TARGET) - 18, 'target ' + money(CT_TOTAL - CT_TARGET), { cls: 'fno-b-tiny red hidden' }) +
      ctBar('w0', 0, CT_TOTAL, 30000, 'blue') +
      I(P + 'wv0', ctX(0) - 8, ctY(CT_TOTAL) - 18, money(CT_TOTAL), { w: 62, cls: 'fno-b-tiny fno-b-center hidden' }) +
      I(P + 'wn0', ctX(0) - 8, CT_BASE + 6, 'bill', { w: 62, cls: 'fno-b-wn hidden' }) +
      CT_S.map(function (v, k) {
        return ctBar('w' + (k + 1), k + 1, CT_LEVEL[k], CT_LEVEL[k + 1], CT_TONE[k]) +
          I(P + 'wv' + (k + 1), ctX(k + 1) - 8, ctY(CT_LEVEL[k]) - 18, '−' + money(v), { w: 62, cls: 'fno-b-tiny fno-b-center ' + CT_TONE[k] + ' hidden' }) +
          I(P + 'wn' + (k + 1), ctX(k + 1) - 8, CT_BASE + 6, (k + 1) + ' ' + CT_NAME[k], { w: 62, cls: 'fno-b-wn hidden' });
      }).join('') +
      ctBar('w6', 6, CT_LEVEL[5], 30000, 'green') +
      I(P + 'wv6', ctX(6) - 8, ctY(CT_LEVEL[5]) - 18, money(CT_LEVEL[5]), { w: 62, cls: 'fno-b-tiny fno-b-center green hidden' }) +
      I(P + 'wn6', ctX(6) - 8, CT_BASE + 6, 'after', { w: 62, cls: 'fno-b-wn hidden' }) +
      I(P + 'trap', 20, 348, '–', { w: 760, cls: 'fno-b-note red hidden' }) +
      moral('ctm', 398, 'Remove waste, resize, then commit to what is left'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'Brightcart’s cloud bill is <b>' + money(CT_TOTAL) + '</b> a month. Leaders want it <b>30% lower</b> next quarter without hurting customers.', run: function (a) {
        a.show(q('bill wch wy1 w0 wv0 wn0'));
        a.draw(q('wx'));
      }, wait: 2800 },
      { line: [6], say: '30% is <b>' + money(CT_TARGET) + '</b> a month, so the target line sits at <b>' + money(CT_TOTAL - CT_TARGET) + '</b>. Each lever will step the bill down.', run: function (a) {
        a.show(q('goal wtl'));
        a.draw(q('wt'));
      }, wait: 2800 },
      { line: [7, 9, 10], say: 'Lever 1, no risk: dev and test machines run all <b>720 hours</b> of the month. Run them on weekdays, 12 h a day (<b>264 h</b>): −' + money(CT_S1) + '.', run: function (a) {
        ctLever(a, 0);
        a.add(q('bl1'), 'fno-b-hit');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'Lever 2: production averages low CPU, so move <b>half the fleet</b> one size down (half the price): −' + money(CT_S2) + '. Production compute is now <b>' + money(CT_PROD2) + '</b>.', run: function (a) {
        a.rm(q('bl1'), 'fno-b-hit');
        ctLever(a, 1);
        a.add(q('bl0'), 'fno-b-hit');
      }, wait: 3200 },
      { line: [14, 15], say: 'Lever 3: commit to <b>80% of the new, smaller base</b> for a 30% discount: 15,000 × 0.8 × 0.3 = −' + money(CT_S3) + '. Commit only after resizing.', run: function (a) {
        a.rm(q('bl0'), 'fno-b-hit');
        ctLever(a, 2);
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'Levers 4 and 5: move 60% of the data to a colder tier (−' + money(CT_S4) + ') and cache to cut data transfer (−' + money(CT_S5) + ').', run: function (a) {
        ctLever(a, 3); ctLever(a, 4);
        a.add(q('bl3 bl4'), 'fno-b-hit');
      }, wait: 3200 },
      { line: [20, 21], say: 'The bill falls to <b>' + money(CT_LEVEL[5]) + '</b>: ' + money(CT_SAVED) + ' saved, <b>' + pc(CT_SAVED / CT_TOTAL) + '</b>. Target met — with the database left for next quarter.', run: function (a) {
        a.rm(q('bl3 bl4'), 'fno-b-hit');
        a.show(q('w6 wv6 wn6'));
        tone(a, q('goal'), 'green');
        a.add(q('w6'), 'glow');
      }, wait: 3200 },
      { line: [22, 23], say: 'The trap: estimate every lever on the <b>original</b> bill and add them up, and you promise <b>' + money(CT_NAIVE) + '</b> (' + pc(CT_NAIVE / CT_TOTAL) + '). ' +
        money(CT_NAIVE - CT_SAVED) + ' of that is not real.', run: function (a) {
        a.rm(q('w6'), 'glow');
        a.show(q('trap'));
        a.set(P + 'trap', '<b>Order matters.</b> A commitment sized on ' + money(CT_PROD) + ' of compute covers ' + money(CT_PROD * 0.8) + ', but after rightsizing only ' +
          money(CT_PROD2) + ' is used — part of it is paid for and idle. Separate estimates add up to ' + money(CT_NAIVE) + '; the stacked plan saves ' + money(CT_SAVED) + '.');
      }, wait: 3600 },
      { line: [9, 11, 14], say: 'Waste first, size second, commit last — and count savings on what is left.', run: function (a) {
        a.show(q('ctm'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: showback to teams ======================= */
  var SB_T = ['shop', 'search', 'data', 'mobile'];
  var SB_DIR = [14000, 8000, 9500, 3500];
  var SB_CPU = [400, 250, 300, 50];
  var SB_SHARED = 10000;
  var SB_APR = [17000, 9000, 10000, 4200];
  var SB_BUD = [18500, 10000, 11000, 4500];
  var SB_DA = [85000, 3000, 200, 42], SB_DM = [100000, 3000, 250, 50];
  var SB_UNIT = ['$/order', '$/1k queries', '$/TB', '$/1k users'];
  var SB_UD = [2, 2, 0, 0];
  var SB = SB_T.map(function (t, i) {
    var share = SB_SHARED * SB_CPU[i] / sum(SB_CPU), may = SB_DIR[i] + share;
    return { share: share, may: may, mom: may / SB_APR[i] - 1, over: may - SB_BUD[i], u0: SB_APR[i] / SB_DA[i], u1: may / SB_DM[i], dem: SB_DM[i] / SB_DA[i] - 1 };
  });
  must(SB.map(function (r) { return r.may; }).join() === '18000,10500,12500,4000' && sum(SB.map(function (r) { return r.may; })) === 45000 &&
    SB.map(function (r) { return (100 * r.mom).toFixed(1); }).join() === '5.9,16.7,25.0,-4.8' && SB.map(function (r) { return r.over; }).join() === '-500,500,1500,-500' &&
    SB.map(function (r, i) { return r.u0.toFixed(SB_UD[i]) + '>' + r.u1.toFixed(SB_UD[i]); }).join() === '0.20>0.18,3.00>3.50,50>50,100>80' &&
    SB[2].dem === 0.25 && SB[1].dem === 0, 'showback data');
  var SB_VERD = [['efficient', 'green'], ['investigate', 'red'], ['real growth', 'amber'], ['efficient', 'green']];
  var SB_COLS = [['team', 64], ['direct', 70], ['+ shared', 70], ['= May', 74], ['vs April', 70], ['vs budget', 76], ['unit cost Apr → May', 200], ['verdict', 112]];
  var sbCell = function (i, j, v) { return '<span class="fno-b-sc"' + (i < 0 ? '' : hid('s' + i + 'c' + j)) + ' style="width:' + SB_COLS[j][1] + 'px">' + v + '</span>'; };
  var sbRow = function (t, i) {
    return I(P + 'sr' + i, 20, 72 + i * 44, sbCell(i, 0, '<b>' + t + '</b>') + sbCell(i, 1, money(SB_DIR[i])) +
      range(6).map(function (k) { return sbCell(i, k + 2, '–'); }).join(''), { w: 760, h: 36, cls: 'fno-b-srow blue hidden' });
  };
  var sbRows = range(4).map(function (i) { return 'sr' + i; });
  var sbSet = function (a, j, f) { range(4).forEach(function (i) { a.set(P + 's' + i + 'c' + j, f(SB[i], i)); }); };
  var sbNote = function (a, html, t) { a.show(q('sn')); a.set(P + 'sn', html); tone(a, q('sn'), t); };

  S.push({
    level: 'pro', id: 'fo-showback', title: 'Case: Showback to Teams', pillar: 'Showback', file: 'showback.py',
    tag: 'A monthly cost report each team will read and act on: allocated cost, change, budget — and <b>unit cost</b>, which tells real growth from waste.',
    code: [
      'TEAMS = ["shop", "search", "data", "mobile"]',
      'direct = [14_000, 8_000, 9_500, 3_500]',
      'cpu_h = [400, 250, 300, 50]    # on k8s',
      'SHARED = 10_000                # cluster',
      'april = [17_000, 9_000, 10_000, 4_200]',
      'budget = [18_500, 10_000, 11_000, 4_500]',
      '# demand: orders, 1k queries, TB, 1k users',
      'dem_apr = [85_000, 3_000, 200, 42]',
      'dem_may = [100_000, 3_000, 250, 50]',
      '',
      'for i, t in enumerate(TEAMS):',
      '    share = SHARED * cpu_h[i] / sum(cpu_h)',
      '    may = direct[i] + share',
      '    mom = may / april[i] - 1',
      '    over = may - budget[i]',
      '    u0 = april[i] / dem_apr[i]',
      '    u1 = may / dem_may[i]',
      '    print(t, may, f"{mom:+.1%}", over,',
      '          round(u0, 2), round(u1, 2))',
      '# search: +16.7%, flat demand, 3.0 -> 3.5',
      '# data: +25.0%, demand +25%, unit flat'
    ].join('\n'),
    html: svg() +
      I(P + 'stl', 20, 12, 'Brightcart · May showback · ' + money(sum(SB.map(function (r) { return r.may; }))) + ' in total', { cls: 'label hidden' }) +
      I(P + 'shd', 20, 42, SB_COLS.map(function (c, j) { return sbCell(-1, j, c[0]); }).join(''), { w: 760, h: 24, cls: 'fno-b-srow fno-b-head hidden' }) +
      SB_T.map(sbRow).join('') +
      I(P + 'ssh', 20, 256, '<div class="hd">shared k8s cluster · ' + money(SB_SHARED) + '</div>' +
        SB_T.map(function (t, i) { return kv(t + ' · ' + SB_CPU[i] + ' CPU-h', 'sh' + i, pc(SB_CPU[i] / sum(SB_CPU), 0) + ' = ' + money(SB[i].share)); }).join(''),
        { w: 280, cls: 'card purple hidden' }) +
      I(P + 'sn', 320, 256, '–', { w: 460, cls: 'fno-b-note blue hidden' }) +
      I(P + 'scb', 320, 256, '<div class="hd">showback → chargeback</div>' +
        '<div class="fno-b-cmp"><b>showback</b><span>teams see their cost; no money moves. Start here and fix the data together.</span></div>' +
        '<div class="fno-b-cmp"><b>chargeback</b><span>the cost is booked to each team’s budget. Only once teams trust the numbers.</span></div>',
        { w: 460, cls: 'card green hidden' }) +
      moral('sbm', 398, 'Put cost next to demand: unit cost tells growth from waste'),
    steps: [
      { line: [0, 1], say: 'May’s bill, already split by <b>tags</b>: each team’s direct cost. (The allocation lesson covers split methods; this case is about the report.)', run: function (a) {
        a.show(q(['stl', 'shd'].concat(sbRows)));
      }, wait: 2800 },
      { line: [2, 3, 11], say: 'The shared k8s cluster (' + money(SB_SHARED) + ') is split by each team’s <b>CPU-hours</b> — a usage measure teams can check themselves.', run: function (a) {
        a.show(q('ssh'));
        sbSet(a, 2, function (r) { return money(r.share); });
      }, wait: 3000 },
      { line: [12], say: 'Direct + shared = each team’s May cost. The four add up to <b>' + money(45000) + '</b>, the whole bill — nothing is left unowned.', run: function (a) {
        sbSet(a, 3, function (r) { return '<b>' + money(r.may) + '</b>'; });
      }, wait: 2800 },
      { line: [4, 13], say: 'Month over month, <b>data</b> grew most (' + spc(SB[2].mom) + ') and search ' + spc(SB[1].mom) + '. On these numbers alone, data looks like the problem.', run: function (a) {
        a.hide(q('ssh'));
        sbSet(a, 4, function (r) { return spc(r.mom); });
        tone(a, q('sr2'), 'red');
        sbNote(a, 'Raw change says: <b>data +25%</b> is the worst. But is it waste — or more work?', 'red');
      }, wait: 3000 },
      { line: [5, 14], say: 'Against budget: data is <b>' + money(SB[2].over) + '</b> over, search ' + money(SB[1].over) + ' over; shop and mobile are under.', run: function (a) {
        sbSet(a, 5, function (r) { return (r.over > 0 ? '+' : '') + money(r.over); });
        tone(a, q('sr1'), 'amber');
      }, wait: 3000 },
      { line: [6, 7, 8, 15, 16], say: 'Now divide by <b>demand</b>. Data’s cost per TB is flat at $50: it processed 25% more data. Search costs <b>$3.00 → $3.50</b> per 1k queries with flat traffic.', run: function (a) {
        sbSet(a, 6, function (r, i) { return money(r.u0, SB_UD[i]) + ' → ' + money(r.u1, SB_UD[i]) + ' <i>' + SB_UNIT[i] + '</i>'; });
        sbNote(a, 'Unit cost = cost ÷ demand. <b>Flat</b> unit cost + more demand = healthy growth. <b>Rising</b> unit cost + flat demand = waste.', 'blue');
      }, wait: 3400 },
      { line: [19, 20], say: 'So the verdicts flip: <b>search</b> needs a look (same work, 17% more cost); <b>data</b> needs a bigger budget; shop and mobile got cheaper per unit.', run: function (a) {
        range(4).forEach(function (i) { a.set(P + 's' + i + 'c7', SB_VERD[i][0]); tone(a, q('sr' + i), SB_VERD[i][1]); });
        a.add(q('sr1'), 'glow');
        sbNote(a, 'Send each team <b>its own row</b>, the driver, and one question — e.g. search: “what changed in May?”', 'red');
      }, wait: 3400 },
      { line: [17, 18], say: 'Start with <b>showback</b>: show the costs, move no money. Move to <b>chargeback</b> only when teams trust the split.', run: function (a) {
        a.rm(q('sr1'), 'glow');
        a.hide(q('sn'));
        a.show(q('scb'));
      }, wait: 3200 },
      { line: [15, 16], say: 'Show cost next to demand, and send it to the owner.', run: function (a) {
        a.show(q('sbm'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: starting a FinOps practice ======================= */
  var PR_PH = ['Inform', 'Optimize', 'Operate'];
  /* key, label, phase index, value, walk, run, higher is better */
  var PR_K = [
    ['allocated', 'spend with an owner', 0, 0.78, 0.80, 0.95, 1],
    ['fc_error', 'forecast error', 0, 0.12, 0.15, 0.05, 0],
    ['coverage', 'commitment coverage', 1, 0.45, 0.40, 0.70, 1],
    ['waste', 'idle spend', 1, 0.09, 0.10, 0.05, 0],
    ['fix_2d', 'fixed in ≤ 2 days', 2, 0.75, 0.70, 0.90, 1]
  ];
  var prMeets = function (v, g, up) { return up ? v >= g : v <= g; };
  var PR_LV = PR_K.map(function (k) { return prMeets(k[3], k[5], k[6]) ? 2 : prMeets(k[3], k[4], k[6]) ? 1 : 0; });
  var PR_AVG = PR_PH.map(function (_, p) {
    var l = PR_LV.filter(function (_, i) { return PR_K[i][2] === p; });
    return sum(l) / l.length;
  });
  var PR_FIRST = PR_AVG.indexOf(Math.min.apply(null, PR_AVG));
  must(PR_LV.join() === '0,1,1,1,1' && PR_AVG.join() === '0.5,1,1' && PR_FIRST === 0, 'practice data');
  var PR_LVN = ['crawl', 'walk', 'run'], PR_LVT = ['red', 'amber', 'green'];
  var PR_Q = ['who spends what, and why?', 'get more for each dollar', 'make it routine, every month'];
  var PR_POS = [[95, 46], [170, 178], [20, 178]];
  var goal = function (g, up) { return (up ? '≥ ' : '≤ ') + pc(g, 0); };
  var PR_COLS = [['KPI', 150], ['phase', 70], ['now', 46], ['walk', 54], ['run', 50], ['level', 54]];
  var prCell = function (i, j, v) { return '<span class="fno-b-sc"' + (i < 0 ? '' : hid('p' + i + 'c' + j)) + ' style="width:' + PR_COLS[j][1] + 'px">' + v + '</span>'; };

  S.push({
    level: 'pro', id: 'fo-practice', title: 'Case: Starting a FinOps Practice', pillar: 'Practice', file: 'scorecard.py',
    tag: 'Turn cost work into a habit: the <b>Inform → Optimize → Operate</b> loop, a few KPIs scored crawl / walk / run, and a 90-day plan that starts with the weakest phase.',
    code: [
      '# KPI: phase, value, walk, run, higher?',
      'KPI = {',
      '  "allocated": ("Inform", .78, .80, .95, 1),',
      '  "fc_error": ("Inform", .12, .15, .05, 0),',
      '  "coverage": ("Optimize", .45, .4, .7, 1),',
      '  "waste": ("Optimize", .09, .10, .05, 0),',
      '  "fix_2d": ("Operate", .75, .70, .90, 1),',
      '}   # example targets: set your own',
      '',
      'def meets(v, goal, up):',
      '    return v >= goal if up else v <= goal',
      '',
      'def level(v, walk, run, up):  # 0, 1, 2',
      '    if meets(v, run, up): return 2',
      '    if meets(v, walk, up): return 1',
      '    return 0                  # crawl',
      '',
      'phase = {}',
      'for k, (ph, v, w, r, up) in KPI.items():',
      '    lv = level(v, w, r, up)',
      '    phase.setdefault(ph, []).append(lv)',
      'avg = {p: sum(l) / len(l)',
      '       for p, l in phase.items()}',
      'first = min(avg, key=avg.get)  # Inform',
      'print(avg)   # Inform 0.5, others 1.0'
    ].join('\n'),
    html: svg(
      wire(P + 'pa0', 'M232,80 C292,96 300,140 268,176', {}) +
      wire(P + 'pa1', 'M168,212 L152,212', {}) +
      wire(P + 'pa2', 'M70,176 C40,140 50,96 92,80', {})
    ) +
      I(P + 'plp', 20, 14, '<span class="region-l">the FinOps loop</span>', { w: 300, h: 272, cls: 'region hidden' }) +
      PR_PH.map(function (ph, p) {
        return I(P + 'pn' + p, PR_POS[p][0], PR_POS[p][1], '<b>' + ph + '</b><small>' + PR_Q[p] + '</small>' +
          '<em class="hidden"' + hid('pl' + p) + '>–</em>', { w: 132, h: 70, cls: 'fno-b-ph blue hidden' });
      }).join('') +
      I(P + 'pcl', 108, 136, '↻ repeat every month', { w: 126, cls: 'fno-b-tiny fno-b-center hidden' }) +
      I(P + 'ppl', 20, 298, '<div class="hd">who takes part</div><div class="fno-b-chips">' +
        ['engineers', 'finance', 'product', 'leaders', 'FinOps lead'].map(function (r, k) {
          return '<span class="chip ' + (k === 4 ? 'purple' : 'blue') + '">' + r + '</span>';
        }).join('') + '</div>', { w: 300, cls: 'card gray hidden' }) +
      I(P + 'phd', 340, 18, PR_COLS.map(function (c, j) { return prCell(-1, j, c[0]); }).join(''), { w: 440, h: 24, cls: 'fno-b-srow fno-b-head hidden' }) +
      PR_K.map(function (k, i) {
        return I(P + 'pr' + i, 340, 46 + i * 42, prCell(i, 0, '<b>' + k[1] + '</b>') + prCell(i, 1, PR_PH[k[2]]) + prCell(i, 2, pc(k[3], 0)) +
          prCell(i, 3, '–') + prCell(i, 4, '–') + prCell(i, 5, '–'), { w: 440, h: 34, cls: 'fno-b-srow blue hidden' });
      }).join('') +
      I(P + 'pplan', 340, 266, '<div class="hd">first 90 days · focus: ' + PR_PH[PR_FIRST] + '</div>' +
        '<div class="fno-b-wk"><b>weeks 1–4</b><span>tag policy; an owner for every account</span></div>' +
        '<div class="fno-b-wk"><b>weeks 5–8</b><span>monthly showback and a weekly forecast</span></div>' +
        '<div class="fno-b-wk"><b>weeks 9–12</b><span>alerts to owners; first small commitment</span></div>', { w: 440, cls: 'card green hidden' }) +
      moral('prm', 398, 'Start small, measure, and loop: Inform → Optimize → Operate'),
    steps: [
      { line: [0], say: 'Brightcart wants cost work to stop being a yearly panic. The FinOps Foundation framework describes three phases that teams <b>loop</b> through.', run: function (a) {
        a.show(q('plp pn0 pn1 pn2 pcl'));
        a.draw(q('pa0 pa1 pa2'));
      }, wait: 3000 },
      { line: [7], say: 'It is a team sport: <b>engineers</b> own their spend, <b>finance</b> plans budgets, <b>product</b> weighs cost against value, and a small <b>FinOps lead</b> enables them.', run: function (a) {
        a.show(q('ppl'));
      }, wait: 3200 },
      { line: [1, 2, 3, 4, 5, 6], say: 'Pick a few <b>KPIs</b>, one or two per phase, measured from the data you already have.', run: function (a) {
        a.show(q(['phd'].concat(range(5).map(function (i) { return 'pr' + i; }))));
      }, wait: 2800 },
      { line: [7, 9, 10], say: 'Give each KPI a <b>walk</b> and a <b>run</b> target (example targets here). For error and waste, <b>lower</b> is better.', run: function (a) {
        PR_K.forEach(function (k, i) { a.set(P + 'p' + i + 'c3', goal(k[4], k[6])); a.set(P + 'p' + i + 'c4', goal(k[5], k[6])); });
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 18, 19], say: 'Score each one: <b>crawl</b>, <b>walk</b> or <b>run</b>. Only ' + pc(PR_K[0][3], 0) + ' of spend has an owner — below the walk target, so that is crawl.', run: function (a) {
        PR_K.forEach(function (k, i) { a.set(P + 'p' + i + 'c5', PR_LVN[PR_LV[i]]); tone(a, q('pr' + i), PR_LVT[PR_LV[i]]); });
      }, wait: 3200 },
      { line: [17, 20, 21, 22], say: 'Average by phase: Inform <b>' + PR_AVG[0] + '</b>, Optimize ' + PR_AVG[1].toFixed(1) + ', Operate ' + PR_AVG[2].toFixed(1) + '. <b>Inform</b> is the weakest.', run: function (a) {
        PR_PH.forEach(function (_, p) {
          a.show(q('pl' + p)); a.set(P + 'pl' + p, 'score ' + PR_AVG[p].toFixed(1));
          tone(a, q('pn' + p), PR_AVG[p] < 1 ? 'red' : 'amber');
        });
      }, wait: 3000 },
      { line: [23, 24], say: 'Start where you are weakest. You cannot optimise spend that nobody owns, so the first 90 days are about <b>visibility</b>.', run: function (a) {
        a.add(q('pn0'), 'glow');
        a.show(q('pplan'));
      }, wait: 3200 },
      { line: [4, 23], say: 'Crawl before you run: no big 3-year commitments until owners and forecasts exist. Re-score every quarter and move the focus round the loop.', run: function (a) {
        a.rm(q('pn0'), 'glow');
        a.add(q('pr2'), 'glow');
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Small habits, measured every month, beat a one-off cost-cutting sprint.', run: function (a) {
        a.rm(q('pr2'), 'glow');
        a.show(q('prm'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fo-cut-30': {
      facts: [
        ['Lever order', 'Remove waste (switch off, delete) → rightsize → buy commitments on what is left'],
        ['Stacking', 'Each lever works on the bill the previous one left. Estimate them in order, not all on the original bill'],
        ['Scheduling', 'A weekday 12-hour schedule is 264 of ~720 hours a month: about 63% off for dev/test'],
        ['Coverage', 'Commit to the steady base (often 70–80% of it), and leave the peaks on demand or spot'],
        ['Elsewhere on the site', 'Cloud & DevOps › Case: Finding Waste in a Cloud Bill finds owners and idle spend; this case plans to a savings target and stacks the levers in order']
      ],
      pitfalls: [
        'Buying a 1- or 3-year commitment before rightsizing — you lock in paying for capacity you will remove.',
        'Promising the sum of separate estimates; the real total is smaller because levers overlap.',
        'Cutting what hurts customers (backups, redundancy, monitoring) to hit a number.'
      ],
      uses: [
        'Answering a “cut X%” request with a ranked, realistic plan and a date for each lever.',
        'Quarterly savings reviews: re-measure the base, then refresh commitments.',
        'Comparing the effort and risk of each lever before engineers start work.'
      ],
      interview: [
        { q: 'Why should you rightsize before buying commitments?', a: 'A commitment is sized on current usage. If you rightsize afterwards, usage falls below the commitment and you keep paying for capacity you no longer use. Rightsize first, then commit to the smaller steady base.' },
        { q: 'Three levers each save 10% on their own. Do they save 30% together?', a: 'Usually not if they act on the same costs: each one works on what the previous one left, so the savings multiply rather than add. Estimate them in order on the remaining bill.' },
        { q: 'How do you rank savings levers?', a: 'By saving, effort and risk. Switching off idle and non-production resources is fast and safe; rightsizing needs testing; commitments are financial decisions that last years and come last.' }
      ]
    },

    'fo-showback': {
      facts: [
        ['Showback', 'Report each team’s cost to them; no money moves between budgets'],
        ['Chargeback', 'Book the cost to each team’s budget. Needs data teams trust and agree with'],
        ['Shared costs', 'Split by a usage measure teams can check (CPU-hours, requests, storage) — and say which'],
        ['Unit cost', 'Cost ÷ demand (per order, per 1k queries, per TB). Separates growth from inefficiency']
      ],
      pitfalls: [
        'Judging teams by raw month-over-month change: a growing product looks “worse” every month.',
        'A shared-cost split nobody can explain — teams argue about the method instead of acting.',
        'One big report for everyone. Each team needs its own row, the driver, and one clear question.'
      ],
      uses: [
        'Monthly cost reviews with engineering managers and product owners.',
        'Setting next quarter’s budgets from unit cost × expected demand.',
        'Spotting teams whose unit cost rises while demand is flat.'
      ],
      interview: [
        { q: 'What is the difference between showback and chargeback?', a: 'Showback shows each team its costs without moving money. Chargeback books the costs to each team’s budget. Most companies start with showback until tagging and the shared-cost split are trusted.' },
        { q: 'A team’s cost rose 25% this month. Is that bad?', a: 'Not by itself. Divide by demand: if the work grew 25% and unit cost is flat, it is healthy growth and the budget should follow. If demand is flat and unit cost rose, something is inefficient.' },
        { q: 'How would you split the cost of a shared Kubernetes cluster?', a: 'By a measured usage share such as requested or used CPU-hours and memory per namespace or team, published with the method so teams can check it. Idle cluster capacity can be shown as its own line.' }
      ]
    },

    'fo-practice': {
      facts: [
        ['Phases', 'The FinOps Foundation framework names three: Inform (visibility, allocation), Optimize (rates and usage), Operate (goals, process, habits)'],
        ['Maturity', 'Crawl, walk, run — judged per capability, not for the whole company at once'],
        ['KPIs', 'e.g. spend with an owner, forecast error, commitment coverage, idle spend, time to fix anomalies'],
        ['People', 'Engineers, finance, product and leaders share the work; a small central team enables it']
      ],
      pitfalls: [
        'Starting with big commitments or tools before anyone owns the spend.',
        'A central team that does all the cutting itself — the savings stop when it is busy elsewhere.',
        'Too many KPIs. A handful, reviewed every month, is better than a dashboard nobody reads.'
      ],
      uses: [
        'A first 90-day plan for a company new to cloud cost management.',
        'A quarterly scorecard to show leaders progress and choose the next focus.',
        'Onboarding new teams to tagging, showback and alerts.'
      ],
      interview: [
        { q: 'What are the three phases of the FinOps lifecycle?', a: 'Inform — make costs visible and allocated; Optimize — improve rates and usage; Operate — set goals, processes and habits so it keeps happening. Teams cycle through them again and again.' },
        { q: 'Where would you start a FinOps practice?', a: 'Usually with Inform: tagging, ownership and showback, because nobody can optimise spend they cannot see or do not own. A scorecard shows which phase is weakest.' },
        { q: 'Who should own cloud cost?', a: 'The engineering teams that create it, with finance and product as partners. A central FinOps function sets standards, provides data and tools, and handles shared decisions such as commitments.' }
      ]
    }
  });
})();
