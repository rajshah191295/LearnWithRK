/* Media & Entertainment track: Real-world lessons (level 'pro').
 * Real work situations: Japan's anime production committee and its windows, an incident during a live concert
 * stream, and a client case (license a catalogue overseas or launch a direct service).
 * The right-hand panel is a NOTES panel; steps find their lines by fixed key with N.at('key').
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. People, companies and figures are fictional examples. General education, not
 * legal or financial advice. CSS: core.css (shared kit classes mde-) and realworld.css (this level's ids mdr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. The anime production committee ======================= */
  /* "Sky Lantern" (fictional TV anime). Members: [name, stake %, window they handle, ¥m earned in that window, tone] */
  var PCM = [['Publisher', 30, 'Overseas licences', 140, 'purple'], ['TV and streaming', 25, 'Domestic streaming', 70, 'blue'],
    ['Music label', 15, 'Music', 30, 'green'], ['Toy maker', 20, 'Merchandise', 90, 'amber'], ['Studio', 10, 'Discs', 20, 'red']];
  var PCM_BUD = 240, PCM_FEE = 20;                   /* production budget ¥m, window fee % kept by the handling member */
  var pcmInv = function (r) { return PCM_BUD * r[1] / 100; };
  var pcmFee = function (r) { return r[3] * PCM_FEE / 100; };
  var PCM_REV = sum(PCM.map(function (r) { return r[3]; }));
  var PCM_FEES = sum(PCM.map(pcmFee));
  var PCM_POOL = PCM_REV - PCM_FEES, PCM_PROFIT = PCM_POOL - PCM_BUD;
  var pcmShare = function (r) { return PCM_PROFIT * r[1] / 100; };
  var pcmGot = function (r) { return pcmFee(r) + pcmShare(r); };
  if (sum(PCM.map(function (r) { return r[1]; })) !== 100 || PCM_REV !== 350 || PCM_FEES !== 70 || PCM_POOL !== 280 || PCM_PROFIT !== 40 ||
    pcmGot(PCM[0]) !== 40 || pcmGot(PCM[4]) !== 8 || pcmInv(PCM[0]) !== 72) throw new Error('me-production-committee: data');
  var pc = notes('me-production-committee', [
    ['h1', '# Sky Lantern · production committee (製作委員会)'],
    ['m1', f('Budget ¥{0}m, shared by five companies', PCM_BUD)],
    ['m2', 'Each member invests for a % stake'],
    ['m3', 'The studio is paid the budget to make the show'],
    ['b1', ''],
    ['h2', '# Windows (窓口 madoguchi)'],
    ['w1', 'Each member handles one channel'],
    ['w2', f('Revenue ¥{0}m · window fees {1}% = ¥{2}m', PCM_REV, PCM_FEE, PCM_FEES)],
    ['w3', f('Pool ¥{0}m − budget ¥{1}m = profit ¥{2}m', PCM_POOL, PCM_BUD, PCM_PROFIT)],
    ['w4', 'Profit split by stake'],
    ['b2', ''],
    ['h3', '# Trade-offs'],
    ['t1', 'Shared risk, many channels, slow decisions'],
    ['t2', 'Small stake → small upside for the studio'],
    ['take', '→ Who holds a window decides who earns']
  ]);
  var PCM_M = ids('mdr-pc-m', 5), PCM_R = ids('mdr-pc-r', 5);
  var PCM_ALL = PCM_M.concat(PCM_R, ['mdr-pc-bud', 'mdr-pc-std', 'mdr-pc-pool', 'mdr-pc-tbl', 'mdr-pc-side', 'mdr-pc-moral']);
  var PCM_RX = 150, PCM_PX = 1.5;
  /* member card: st 0 stake, 1 + window, 2 + revenue */
  var pcmCards = function (a, st) {
    PCM.forEach(function (r, k) {
      a.text('mdr-pc-m' + k, '<b>' + r[0] + '</b><small>' + f('{0}% · ¥{1}m', r[1], pcmInv(r)) + '</small>');
      a.text('mdr-pc-r' + k, '<span>' + r[2] + (st >= 2 ? ' · ¥' + r[3] + 'm' : '') + '</span>');
      a.css('mdr-pc-r' + k, 'width', (st >= 2 ? Math.round(r[3] * PCM_PX) + 120 : 200) + 'px');
    });
  };
  var pcmTable = function (split) {
    return '<table><tr><th>Member</th><th class="n">Invested</th><th class="n">Window fee</th><th class="n">Profit share</th><th class="n">Total</th></tr>' +
      PCM.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td class="n">' + pcmInv(r) + '</td><td class="n">' + pcmFee(r) + '</td><td class="n">' + (split ? pcmShare(r) : '?') + '</td><td class="n">' + (split ? pcmGot(r) : '?') + '</td></tr>';
      }).join('') + '</table>';
  };
  var PCM_CARDS = PCM_M.join(' ');
  var pcStep = scene(pc, PCM_ALL, [], 'mdr-pc-side');
  S.push({
    level: 'pro', id: 'me-production-committee', title: 'Japan\'s Anime Production Committee', pillar: 'Japan', file: 'committee.md',
    tag: 'Many Japanese anime are funded by a <b>production committee</b>: several companies share the risk, and each runs <b>one window</b> of the business.',
    code: pc.code,
    html:
      I('mdr-pc-bud', 0, 8, f('<b>Sky Lantern</b> · TV anime · budget <b>¥{0}m</b>', PCM_BUD), { w: 486, cls: 'mde-tag purple hidden' }) +
      PCM.map(function (r, k) {
        var y = 52 + k * 50;
        return I('mdr-pc-m' + k, 0, y, '', { w: 140, h: 42, cls: 'mde-box ' + r[4] + ' hidden' }) +
          I('mdr-pc-r' + k, PCM_RX, y + 7, '', { w: 200, h: 28, cls: 'mde-bar ' + r[4] + ' hidden' });
      }).join('') +
      I('mdr-pc-std', 150, 302, f('Studio is paid ¥{0}m to make the series', PCM_BUD), { w: 336, cls: 'mde-tag red hidden' }) +
      I('mdr-pc-pool', 0, 302, '', { w: 486, cls: 'mde-tag green hidden' }) +
      I('mdr-pc-tbl', 0, 44, '', { w: 486, cls: 'mde-tbl hidden' }) +
      side('mdr-pc-side') +
      moral('mdr-pc-moral', 'Who holds a window, and how big a stake, decides who earns'),
    steps: [
      pcStep({ k: ['h1', 'm1'], say: f('A publisher wants to turn its hit manga <b>Sky Lantern</b> into a TV anime. The budget is <b>¥{0}m</b>: too much risk for one company.', PCM_BUD),
        h: 'Why a committee', li: ['A <b>production committee</b> (製作委員会, seisaku iinkai) is a group of companies that fund a title together.', 'If the show flops, no single member carries the whole loss.'],
        on: 'mdr-pc-bud', pre: function (a) { pcmCards(a, 0); }, wait: 3800 }),
      pcStep({ k: ['m2'], say: 'Five companies join, each investing for a <b>stake</b>: the publisher, a TV and streaming group, a music label, a toy maker and the studio.',
        h: 'Members and stakes', li: [f('Publisher {0}% = ¥{1}m; studio {2}% = ¥{3}m.', PCM[0][1], pcmInv(PCM[0]), PCM[4][1], pcmInv(PCM[4])), 'Members are chosen for what they bring, not only for money.'],
        on: 'mdr-pc-bud ' + PCM_CARDS, pre: function (a) { pcmCards(a, 0); } }),
      pcStep({ k: ['m3'], say: f('The committee pays the <b>studio</b> ¥{0}m to make the series. That money covers production cost; it is not profit.', PCM_BUD),
        h: 'The studio\'s position', li: ['The studio is often a contractor with a small stake, or none.', 'If the series becomes a hit, most of the upside goes to the investors.'],
        on: 'mdr-pc-bud mdr-pc-std ' + PCM_CARDS, pre: function (a) { pcmCards(a, 0); }, fx: function (a) { a.flash('mdr-pc-m4'); } }),
      pcStep({ k: ['h2', 'w1'], say: 'Each member also takes a <b>window</b> (窓口, madoguchi): the right to run one channel, such as overseas licensing, streaming, music or goods.',
        h: 'Madoguchi rights', li: ['The member who runs a window does the work and keeps a <b>handling fee</b>.', 'This is why members join: the window can matter more than the stake.'],
        on: 'mdr-pc-bud ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 1); } }),
      pcStep({ k: ['w2'], say: f('The series is a hit. The five windows earn <b>¥{0}m</b> in total, led by overseas licences (¥{1}m) and merchandise (¥{2}m).', PCM_REV, PCM[0][3], PCM[3][3]),
        h: 'Revenue by window', li: ['Overseas demand for anime makes licensing a large window.', 'Merchandise follows popularity, often for years.'],
        on: 'mdr-pc-bud ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 2); } }),
      pcStep({ k: ['w2', 'w3'], say: f('Each window member keeps a {0}% fee (¥{1}m in total) and passes the rest to the committee: a pool of <b>¥{2}m</b>.', PCM_FEE, PCM_FEES, PCM_POOL),
        h: 'Fees first', li: ['Fees are paid before profit, so a window earns even when the show only breaks even.', 'Fee rates and costs are set in the committee contract.'],
        on: 'mdr-pc-bud mdr-pc-pool ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-pool', f('¥{0}m − fees ¥{1}m = pool <b>¥{2}m</b>', PCM_REV, PCM_FEES, PCM_POOL)); } }),
      pcStep({ k: ['w3'], say: f('The pool first <b>recoups</b> the ¥{0}m budget. What is left, <b>¥{1}m</b>, is profit for the investors.', PCM_BUD, PCM_PROFIT),
        h: 'Recoupment', li: ['Nobody shares profit until the investment is paid back.', f('Pool ¥{0}m − budget ¥{1}m = ¥{2}m.', PCM_POOL, PCM_BUD, PCM_PROFIT)],
        on: 'mdr-pc-bud mdr-pc-pool ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-pool', f('Pool ¥{0}m − budget ¥{1}m = profit <b>¥{2}m</b>', PCM_POOL, PCM_BUD, PCM_PROFIT)); }, fx: function (a) { a.flash('mdr-pc-pool'); } }),
      pcStep({ k: ['w4'], say: f('Profit is split by stake. The publisher gets ¥{0}m fee + ¥{1}m share = <b>¥{2}m</b>; the studio only <b>¥{3}m</b>.', pcmFee(PCM[0]), pcmShare(PCM[0]), pcmGot(PCM[0]), pcmGot(PCM[4])),
        h: 'Who earns', li: ['Windows with big revenue give their holder big fees.', 'Amounts in ¥ million.'],
        on: 'mdr-pc-bud mdr-pc-tbl', pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-tbl', pcmTable(true)); } }),
      pcStep({ k: ['h3', 't1', 't2', 'take'], say: 'The model shares risk well, but decisions need <b>every member</b> to agree, and studios gain little from hits. Some studios now invest themselves.',
        h: 'Trade-offs', li: ['Changing overseas rights may need the whole committee\'s consent.', 'Some titles are now funded by one platform or by the studio itself.'],
        on: 'mdr-pc-bud mdr-pc-tbl mdr-pc-moral', pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-tbl', pcmTable(true)); }, wait: 4200 })
    ]
  });

  /* ======================= 2. Incident: a live concert stream ======================= */
  var LV_PLAN = 250000, LV_ACT = 380000, LV_TOP = 5, LV_CAP_TOP = 3.5;    /* viewers, average Mbps before/after the cap */
  var LV_CDN = [['CDN A', 1000], ['CDN B', 600]];                         /* committed capacity, Gbps */
  var LV_CAP = sum(LV_CDN.map(function (r) { return r[1]; }));
  var LV_D_PLAN = LV_PLAN * LV_TOP / 1000, LV_D_ACT = LV_ACT * LV_TOP / 1000, LV_D_FIX = LV_ACT * LV_CAP_TOP / 1000;
  var LV_REBUF = [0.5, 4.0, 0.7];                                         /* rebuffering ratio % normal / peak / after fix */
  var LV_HEAD = Math.round((LV_CAP - LV_D_PLAN) * 100 / LV_CAP);
  if (LV_CAP !== 1600 || LV_D_PLAN !== 1250 || LV_D_ACT !== 1900 || LV_D_FIX !== 1330 || LV_HEAD !== 22 || LV_D_ACT <= LV_CAP || LV_D_FIX >= LV_CAP) throw new Error('me-live-incident: data');
  var lv = notes('me-live-incident', [
    ['h1', '# Kumo Live · Saturday concert stream'],
    ['p1', f('Plan: {0} viewers × {1} Mbps = {2} Gbps', num(LV_PLAN), LV_TOP, num(LV_D_PLAN))],
    ['p2', f('Capacity: CDN A {0} + CDN B {1} = {2} Gbps', num(LV_CDN[0][1]), LV_CDN[1][1], num(LV_CAP))],
    ['b1', ''],
    ['h2', '# Timeline'],
    ['t1', '19:30 · login spike, ticket checks slow'],
    ['t2', f('20:00 · {0} viewers = {1} Gbps > capacity', num(LV_ACT), num(LV_D_ACT))],
    ['t3', f('20:04 · rebuffering {0}% (normal {1}%)', LV_REBUF[1].toFixed(1), LV_REBUF[0].toFixed(1))],
    ['t4', f('20:09 · cap top quality → {0} Gbps', num(LV_D_FIX))],
    ['t5', '20:15 · status page + replay extended'],
    ['b2', ''],
    ['h3', '# Review (blameless)'],
    ['r1', 'Late ticket sales never reached the capacity plan'],
    ['r2', 'Actions: link sales to capacity, test at 2×'],
    ['take', '→ Plan for the peak you might get']
  ]);
  var LV_BX = [['Plan', LV_D_PLAN, 'blue'], ['Actual', LV_D_ACT, 'red'], ['After fix', LV_D_FIX, 'green']];
  var LV_B = ids('mdr-lv-b', 3), LV_BL = ids('mdr-lv-l', 3);
  var LV_ALL = LV_B.concat(LV_BL, ['mdr-lv-cap', 'mdr-lv-capl', 'mdr-lv-ax', 'mdr-lv-ic', 'mdr-lv-q', 'mdr-lv-k0', 'mdr-lv-k1', 'mdr-lv-k2', 'mdr-lv-side', 'mdr-lv-moral']);
  var LV_BASE = 300, LV_PX = 0.12, LV_X = 30;
  var lvH = function (g) { return Math.round(g * LV_PX); };
  /* tiles: viewers, Gbps, rebuffer for phase p: 0 plan, 1 peak, 2 fixed */
  var lvTiles = function (a, p) {
    var v = p === 0 ? LV_PLAN : LV_ACT, g = [LV_D_PLAN, LV_D_ACT, LV_D_FIX][p], r = LV_REBUF[p];
    a.text('mdr-lv-k0', '<small>Viewers</small><b>' + num(v) + '</b><i>' + (p === 0 ? 'forecast' : 'live') + '</i>');
    a.text('mdr-lv-k1', '<small>Traffic</small><b>' + num(g) + '</b><i>' + f('Gbps of {0}', num(LV_CAP)) + '</i>');
    a.text('mdr-lv-k2', '<small>Rebuffering</small><b>' + r.toFixed(1) + '%</b><i>of viewing time</i>');
    tone(a, 'mdr-lv-k1', g > LV_CAP ? 'red' : 'green');
    tone(a, 'mdr-lv-k2', r > 1 ? 'red' : 'green');
  };
  var lvBars = function (n) { return LV_B.slice(0, n).concat(LV_BL.slice(0, n)).join(' ') + ' mdr-lv-cap mdr-lv-capl mdr-lv-ax'; };
  var LV_K = 'mdr-lv-k0 mdr-lv-k1 mdr-lv-k2';
  var lvStep = scene(lv, LV_ALL, [], 'mdr-lv-side');
  S.push({
    level: 'pro', id: 'me-live-incident', title: 'Incident: A Live Concert Stream at Peak', pillar: 'Operations', file: 'live-incident.md',
    tag: 'Live events break capacity plans. Find the <b>bottleneck</b>, cut demand fast, tell viewers, and fix the <b>process</b> afterwards.',
    code: lv.code,
    html:
      LV_BX.map(function (r, k) {
        var h = lvH(r[1]);
        return I('mdr-lv-b' + k, LV_X + 20 + k * 100, LV_BASE - h, '<span>' + num(r[1]) + '</span>', { w: 70, h: h, cls: 'mde-bar mde-vbar ' + r[2] + ' hidden' }) +
          I('mdr-lv-l' + k, LV_X + 5 + k * 100, LV_BASE + 6, r[0], { w: 100, cls: 'mde-tick hidden' });
      }).join('') +
      I('mdr-lv-ax', LV_X, LV_BASE, '', { w: 320, h: 2, cls: 'mde-axis hidden' }) +
      I('mdr-lv-cap', LV_X, LV_BASE - lvH(LV_CAP), '', { w: 320, h: 2, cls: 'mdr-lv-capline hidden' }) +
      I('mdr-lv-capl', LV_X + 200, LV_BASE - lvH(LV_CAP) - 22, f('capacity {0} Gbps', num(LV_CAP)), { w: 120, cls: 'mde-tick hidden' }) +
      I('mdr-lv-k0', 372, 60, '', { w: 116, cls: 'mde-kpi blue hidden' }) +
      I('mdr-lv-k1', 372, 150, '', { w: 116, cls: 'mde-kpi green hidden' }) +
      I('mdr-lv-k2', 372, 240, '', { w: 116, cls: 'mde-kpi green hidden' }) +
      I('mdr-lv-ic', 0, 10, '', { w: 360, cls: 'mde-tag red hidden' }) +
      I('mdr-lv-q', 0, 340, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      side('mdr-lv-side') +
      moral('mdr-lv-moral', 'Plan for the peak you might get, and link sales data to capacity'),
    steps: [
      lvStep({ k: ['h1', 'p1', 'p2'], say: f('Kumo Live sells online tickets for a Saturday concert. The plan: {0} viewers × {1} Mbps = <b>{2} Gbps</b>, on two CDNs with {3} Gbps in total.', num(LV_PLAN), LV_TOP, num(LV_D_PLAN), num(LV_CAP)),
        h: 'The capacity plan', li: [f('Headroom: ({0} − {1}) ÷ {0} = {2}%.', num(LV_CAP), num(LV_D_PLAN), LV_HEAD), 'Two CDNs: if one fails, traffic can move to the other.'],
        on: lvBars(1) + ' ' + LV_K, pre: function (a) { lvTiles(a, 0); }, wait: 4000 }),
      lvStep({ k: ['h2', 't1'], say: 'At 19:30, half an hour before the show, everyone logs in at once. The <b>ticket check</b> (entitlement) service slows and some logins fail.',
        h: 'First warning', li: ['A <b>waiting room</b> lets viewers in at a steady rate instead of all at once.', 'Login and entitlement must be load-tested, not only video delivery.'],
        on: lvBars(1) + ' ' + LV_K + ' mdr-lv-q', pre: function (a) { lvTiles(a, 0); a.text('mdr-lv-q', '19:30 · login errors rise → waiting room switched on'); } }),
      lvStep({ k: ['t2'], say: f('At 20:00, <b>{0}</b> viewers are watching, not {1}. Demand is {2} Gbps, more than the {3} Gbps capacity.', num(LV_ACT), num(LV_PLAN), num(LV_D_ACT), num(LV_CAP)),
        h: 'Over capacity', li: ['Edge servers fill up, and players cannot fetch segments in time.', 'Viewers see the spinning wheel: <b>rebuffering</b>.'],
        on: lvBars(2) + ' ' + LV_K, pre: function (a) { lvTiles(a, 1); }, fx: function (a) { a.flash('mdr-lv-b1'); } }),
      lvStep({ k: ['t3'], say: f('Rebuffering jumps from {0}% to <b>{1}%</b>. The on-call lead declares an <b>incident</b> and names an incident commander.', LV_REBUF[0].toFixed(1), LV_REBUF[1].toFixed(1)),
        h: 'Declare the incident', li: ['One commander decides; others investigate, and one person handles communication.', 'Write a timeline as you go: it feeds the review.'],
        on: lvBars(2) + ' ' + LV_K + ' mdr-lv-ic', pre: function (a) { lvTiles(a, 1); a.text('mdr-lv-ic', 'INCIDENT · severity 1 · live event degraded'); } }),
      lvStep({ k: ['t4'], say: f('Fastest safe fix: <b>cap the top quality</b>. At {0} Mbps on average, {1} viewers need {2} Gbps, which fits.', LV_CAP_TOP, num(LV_ACT), num(LV_D_FIX)),
        h: 'Cut demand first', li: ['Removing the top rung of the ABR ladder is one config change.', 'Slightly softer picture is far better than a frozen one.'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-ic', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-ic', 'INCIDENT · mitigated · top quality capped'); }, fx: function (a) { a.flash('mdr-lv-b2'); } }),
      lvStep({ k: ['t4'], say: f('Traffic is also rebalanced across both CDNs by capacity. Rebuffering falls to <b>{0}%</b> within minutes.', LV_REBUF[2].toFixed(1)),
        h: 'Spread the load', li: [f('CDN A carries {0}%, CDN B {1}%.', LV_CDN[0][1] * 100 / LV_CAP, LV_CDN[1][1] * 100 / LV_CAP), 'Watch the metrics for 15 minutes before calling it stable.'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-ic', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-ic', 'INCIDENT · mitigated · top quality capped'); } }),
      lvStep({ k: ['t5'], say: 'Communication: a status message in the app, posts on social media, and the <b>replay</b> window extended so ticket holders can watch it again.',
        h: 'Look after the viewers', li: ['Say what happened and what you are doing, in plain words.', 'Paying viewers expect a fair remedy, decided quickly.'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-q', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-q', '20:15 · status message sent · replay extended to 14 days'); } }),
      lvStep({ k: ['h3', 'r1'], say: 'The <b>blameless review</b> finds the root cause: ticket sales jumped in the last two days, but the capacity plan used numbers from a week before.',
        h: 'Root cause', li: ['Blameless: look for the process gap, not a person to blame.', 'The technical fix worked; the planning process failed.'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-q', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-q', 'Root cause: capacity plan frozen 7 days before the show'); } }),
      lvStep({ k: ['r2', 'take'], say: 'Actions: feed live ticket sales into the capacity plan, load-test logins and video at <b>2×</b> the forecast, and pre-agree the quality cap as a runbook step.',
        h: 'Takeaway', li: ['Live = no second chance: plan for the peak you might get.', 'Have demand-cutting levers ready before the show.'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-q mdr-lv-moral', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-q', 'Actions: live sales → capacity · test at 2× · quality cap in the runbook'); }, wait: 4200 })
    ]
  });

  /* ======================= 3. Client case: license or go direct overseas ======================= */
  /* Hoshi Comics (fictional publisher). Three years, ¥ million. */
  var GL_LIC = 300, GL_TEAM = 20;                                   /* licence fee a year, small rights team a year */
  var GL_SUBS = [100, 250, 400];                                    /* thousand subscribers (base case) */
  var GL_ARPU = 7200, GL_TECH = 500, GL_MKT = [800, 700, 600], GL_FEE = 10;   /* ¥ a year per subscriber, platform ¥m/yr, marketing, payment fees % */
  var glA = function () { return [0, 1, 2].map(function () { return GL_LIC - GL_TEAM; }); };
  var glB = function (scale) {
    return GL_SUBS.map(function (s, y) { var rev = s * scale * GL_ARPU / 1000; return rev - GL_TECH - GL_MKT[y] - rev * GL_FEE / 100; });
  };
  var GL_AN = glA(), GL_BN = glB(1), GL_BL = glB(0.5);
  var GL_AT = sum(GL_AN), GL_BT = sum(GL_BN), GL_LT = sum(GL_BL);
  if (GL_AT !== 840 || GL_BN.join() !== '-652,420,1492' || GL_BT !== 1260 || GL_BL.join() !== '-976,-390,196' || GL_LT !== -1170) throw new Error('me-global-launch: data');
  var gl = notes('me-global-launch', [
    ['h1', '# Client: Hoshi Comics · going global'],
    ['q1', 'License the catalogue, or launch our own service?'],
    ['b1', ''],
    ['h2', '# Option A · license to a global platform'],
    ['a1', f('¥{0}m a year − team ¥{1}m → 3 years ¥{2}m', GL_LIC, GL_TEAM, GL_AT)],
    ['h3', '# Option B · direct-to-consumer (D2C)'],
    ['b2', f('Subscribers {0}k → {1}k → {2}k at ¥{3} a year', GL_SUBS[0], GL_SUBS[1], GL_SUBS[2], num(GL_ARPU))],
    ['b3', f('Costs: platform ¥{0}m, marketing, fees {1}%', GL_TECH, GL_FEE)],
    ['b4', f('Net {0} / {1} / {2} → 3 years ¥{3}m', GL_BN[0], GL_BN[1], num(GL_BN[2]), num(GL_BT))],
    ['b5', f('Half the subscribers → ¥{0}m', num(GL_LT))],
    ['b6', ''],
    ['h4', '# Hidden constraints'],
    ['c1', 'Committee titles: all members must agree'],
    ['c2', 'Existing exclusive licences block some regions'],
    ['b7', ''],
    ['h5', '# Recommendation'],
    ['r1', 'Hybrid: license widely, pilot D2C in one region'],
    ['r2', 'Gate: scale only if year-1 targets are met'],
    ['take', '→ Compare upside and downside, not one forecast']
  ]);
  var GL_Z = 200, GL_PX = 0.08, GL_X0 = 40;
  var glBar = function (id, y, v, k, tone_) {
    var h = Math.max(2, Math.round(Math.abs(v) * GL_PX));
    return I(id, GL_X0 + y * 150 + k * 44, v >= 0 ? GL_Z - h : GL_Z, '', { w: 40, h: h, cls: 'mde-bar mde-vbar ' + tone_ + ' hidden' });
  };
  var GL_A = ids('mdr-gl-a', 3), GL_B = ids('mdr-gl-b', 3), GL_L = ids('mdr-gl-l', 3), GL_Y = ids('mdr-gl-y', 3), GL_V = ids('mdr-gl-v', 9);
  var GL_ALL = GL_A.concat(GL_B, GL_L, GL_Y, GL_V, ['mdr-gl-ax', 'mdr-gl-brief', 'mdr-gl-ta', 'mdr-gl-tb', 'mdr-gl-tl', 'mdr-gl-con', 'mdr-gl-rec', 'mdr-gl-side', 'mdr-gl-moral']);
  /* value labels above or below each bar */
  var glLab = function (a, set) {
    [GL_AN, GL_BN, GL_BL].forEach(function (arr, k) {
      arr.forEach(function (v, y) {
        var h = Math.max(2, Math.round(Math.abs(v) * GL_PX)), id = 'mdr-gl-v' + (k * 3 + y);
        a.text(id, num(v));
        a.css(id, 'left', (GL_X0 + y * 150 + k * 44 - 10) + 'px');
        a.css(id, 'top', (v >= 0 ? GL_Z - h - 16 : GL_Z + h + 2) + 'px');
      });
    });
  };
  var glVals = function (sets) { var o = []; sets.forEach(function (k) { o = o.concat(GL_V.slice(k * 3, k * 3 + 3)); }); return o.join(' '); };
  var GL_AX = 'mdr-gl-ax ' + GL_Y.join(' ');
  var glStep = scene(gl, GL_ALL, [], 'mdr-gl-side');
  S.push({
    level: 'pro', id: 'me-global-launch', title: 'Client Case: License or Go Direct Overseas?', pillar: 'Strategy', file: 'global-launch.md',
    tag: 'A Japanese publisher wants overseas fans. A <b>licence</b> pays a safe fee; a <b>direct service</b> can earn more but can also lose a lot.',
    code: gl.code,
    html:
      I('mdr-gl-brief', 0, 8, '<b>Hoshi Comics</b> · 40 anime titles · two options', { w: 486, cls: 'mde-tag purple hidden' }) +
      I('mdr-gl-ax', GL_X0 - 10, GL_Z, '', { w: 450, h: 2, cls: 'mde-axis hidden' }) +
      [0, 1, 2].map(function (y) {
        return glBar('mdr-gl-a' + y, y, GL_AN[y], 0, 'blue') + glBar('mdr-gl-b' + y, y, GL_BN[y], 1, 'green') + glBar('mdr-gl-l' + y, y, GL_BL[y], 2, 'red') +
          I('mdr-gl-y' + y, GL_X0 + y * 150, 296, f('Year {0}', y + 1), { w: 150, cls: 'mde-tick hidden' });
      }).join('') +
      GL_V.map(function (id) { return I(id, 0, 0, '', { w: 60, cls: 'mde-tick hidden' }); }).join('') +
      I('mdr-gl-ta', 0, 318, f('A · licence: <b>¥{0}m</b>', GL_AT), { w: 240, cls: 'mde-tag blue hidden' }) +
      I('mdr-gl-tb', 246, 318, f('B · D2C base: <b>¥{0}m</b>', num(GL_BT)), { w: 240, cls: 'mde-tag green hidden' }) +
      I('mdr-gl-tl', 246, 358, f('B · half the users: <b>−¥{0}m</b>', num(-GL_LT)), { w: 240, cls: 'mde-tag red hidden' }) +
      I('mdr-gl-con', 0, 46, '', { w: 486, cls: 'card amber hidden' }) +
      I('mdr-gl-rec', 0, 46, '', { w: 486, cls: 'card green hidden' }) +
      side('mdr-gl-side') +
      moral('mdr-gl-moral', 'Compare the upside and the downside, then add a gate'),
    steps: [
      glStep({ k: ['h1', 'q1'], say: 'Your client, <b>Hoshi Comics</b>, holds 40 anime titles that overseas fans want. Should it <b>license</b> them to a global platform, or <b>launch its own</b> service?',
        h: 'The brief', li: ['You are the consultant: build the numbers and a recommendation.', 'Agree the question and the time frame (3 years) with the client first.'],
        on: 'mdr-gl-brief', pre: function (a) { glLab(a); }, wait: 3800 }),
      glStep({ k: ['h2', 'a1'], say: f('Option A: a global platform pays <b>¥{0}m a year</b>. After a small rights team, Hoshi keeps ¥{1}m a year: <b>¥{2}m</b> over three years.', GL_LIC, GL_LIC - GL_TEAM, GL_AT),
        h: 'Option A · licence', li: ['Safe and simple: the fee is fixed in the contract.', 'But the platform owns the viewers and their data.'],
        on: 'mdr-gl-brief mdr-gl-ta ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + glVals([0]), pre: function (a) { glLab(a); } }),
      glStep({ k: ['h3', 'b2'], say: f('Option B: launch a <b>direct-to-consumer</b> service. The plan: {0}k, {1}k, then {2}k subscribers paying ¥{3} a year.', GL_SUBS[0], GL_SUBS[1], GL_SUBS[2], num(GL_ARPU)),
        h: 'Option B · D2C', li: ['Hoshi owns the fans, the data and the brand.', 'It also pays for the platform, marketing and payments.'],
        on: 'mdr-gl-brief mdr-gl-ta ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + glVals([0]), pre: function (a) { glLab(a); } }),
      glStep({ k: ['b3', 'b4'], say: f('Year 1 loses <b>¥{0}m</b> (platform and launch marketing), then the service turns positive: <b>¥{1}m</b> over three years in the base case.', -GL_BN[0], num(GL_BT)),
        h: 'The J-curve', li: [f('Year 1: ¥{0}m revenue − ¥{1}m platform − ¥{2}m marketing − fees.', num(GL_SUBS[0] * GL_ARPU / 1000), GL_TECH, GL_MKT[0]), 'Losses first, profit later: the classic J-curve.'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + glVals([0, 1]), pre: function (a) { glLab(a); }, fx: function (a) { a.flash('mdr-gl-b0'); } }),
      glStep({ k: ['b4', 'a1'], say: f('On the base case, B beats A by <b>¥{0}m</b>. But the base case is only one forecast.', num(GL_BT - GL_AT)),
        h: 'Do not stop here', li: ['Forecasts for new services are often too optimistic.', 'Ask: what if subscribers come in at half the plan?'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + glVals([0, 1]), pre: function (a) { glLab(a); } }),
      glStep({ k: ['b5'], say: f('With <b>half the subscribers</b>, B loses <b>¥{0}m</b> over three years. The gap between upside and downside is huge.', num(-GL_LT)),
        h: 'Downside case', li: ['Fixed costs (platform, marketing) do not shrink with fewer users.', 'Show the client the range, not a single number.'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb mdr-gl-tl ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + GL_L.join(' ') + ' ' + glVals([0, 1, 2]), pre: function (a) { glLab(a); }, fx: function (a) { a.flash('mdr-gl-tl'); } }),
      glStep({ k: ['h4', 'c1', 'c2'], say: 'Then the Japan-specific catch: many titles belong to <b>production committees</b>, and some regions are tied up by <b>exclusive licences</b>.',
        h: 'Rights first', li: ['Every committee member may need to agree before overseas rights change.', 'Allow time for <b>nemawashi</b> (根回し): informal consensus-building before the formal decision.'],
        on: 'mdr-gl-brief mdr-gl-con', pre: function (a) { glLab(a); a.text('mdr-gl-con', hd('Hidden constraints') + li('Committee titles: overseas rights often sit with one member\'s window') + li('Exclusive licences still running in some regions') + li('Subtitles and dubbing in each language add cost and time')); } }),
      glStep({ k: ['h5', 'r1', 'r2'], say: 'Recommendation: a <b>hybrid</b>. Keep licensing in most regions, and pilot a direct service in one region where Hoshi holds clear rights, with a <b>go / no-go gate</b>.',
        h: 'Recommendation', li: ['The pilot tests real subscriber numbers before big spending.', 'Gate: scale only if year-1 subscribers and churn hit agreed targets.'],
        on: 'mdr-gl-brief mdr-gl-rec', pre: function (a) { glLab(a); a.text('mdr-gl-rec', hd('Hybrid plan') + li('Renew licences in most regions (safe income)') + li('Pilot D2C in one region with clean rights') + li('Gate after 12 months: subscribers, churn, CAC vs plan')); } }),
      glStep({ k: ['take'], say: 'The lesson for client work: show <b>both cases</b>, surface the <b>rights constraints</b> early, and turn a big bet into steps with gates.',
        h: 'Takeaway', li: ['Upside and downside, not one forecast.', 'In Japan, rights and consensus can set the timeline.'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb mdr-gl-tl mdr-gl-moral ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + GL_L.join(' ') + ' ' + glVals([0, 1, 2]), pre: function (a) { glLab(a); }, wait: 4200 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-production-committee': {
      facts: [['製作委員会 seisaku iinkai', 'Production committee: companies that fund a title together and share its rights'], ['窓口 madoguchi', 'A member\'s right to run one channel (window) and keep a handling fee'],
        ['Recoupment', 'Paying back the investment before any profit is shared'], ['Stake', 'A member\'s share of the investment, and so of the profit']],
      pitfalls: ['Reading a studio\'s hit as a studio\'s profit: the studio may hold little or no stake.',
        'Planning overseas deals without checking which member holds that window.',
        'Forgetting that window fees are paid before profit is shared.'],
      uses: ['Explaining to an overseas partner who can sign a licence for a Japanese title.', 'Modelling what each member earns from a hit or a flop.'],
      interview: [{ q: 'Why do companies join a production committee if their profit share is small?', a: 'For the window. A toy maker gets merchandise rights and a music label gets the soundtrack, and each earns handling fees and business in its own field even if the shared profit is small. Shared funding also spreads the risk of a flop.' }]
    },
    'me-live-incident': {
      facts: [['Rebuffering ratio', 'Share of viewing time spent waiting for video to load'], ['Incident commander', 'The one person who leads the response and makes decisions'],
        ['Waiting room', 'A queue that admits users at a controlled rate'], ['Blameless review', 'A post-incident review that looks for process causes, not people to blame'],
        ['Multi-CDN', 'Using more than one CDN, so traffic can be spread or moved']],
      pitfalls: ['Load-testing video delivery but not login and entitlement.',
        'Freezing the capacity plan days before a live event while sales keep moving.',
        'Fixing things silently while paying viewers get no message.'],
      uses: ['Running a live sports, concert or esports stream.', 'Writing the runbook for a big premiere.'],
      interview: [{ q: 'Demand exceeds CDN capacity during a live event. What is your first move?', a: 'Cut demand quickly and safely, for example by capping the top bitrate, and rebalance traffic across CDNs. Then stabilise, communicate with viewers, and in the review fix the planning gap that caused it.' }]
    },
    'me-global-launch': {
      facts: [['D2C', 'Direct-to-consumer: selling to viewers through your own service'], ['J-curve', 'Losses in the early years, then growing profit'],
        ['Downside case', 'A forecast with weaker assumptions, used to see how much could be lost'], ['Stage gate', 'A planned go / no-go decision based on agreed results'],
        ['根回し nemawashi', 'Informal consensus-building before a formal decision']],
      pitfalls: ['Presenting only the base case to the client.',
        'Ignoring that fixed costs stay the same when subscribers fall short.',
        'Planning a launch before checking who holds the overseas rights to each title.'],
      uses: ['Advising a publisher, studio or broadcaster on international strategy.', 'Structuring a big investment as a pilot with gates.'],
      interview: [{ q: 'The client loves the D2C upside. How do you keep the decision balanced?', a: 'Show the base and downside cases side by side, name the assumptions that drive them, and propose a pilot with clear gate criteria. That keeps the upside open while capping the loss if the forecast is wrong.' }]
    }
  });
})();
