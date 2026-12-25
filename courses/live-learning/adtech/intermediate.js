/* Advertising & Marketing Tech track: Intermediate lessons (level 'mid'): real-time bidding (the sample
 * architecture), running and pacing a campaign, attribution models, and the CRM / CDP martech stack.
 * Notes panel: each step finds its lines by a fixed KEY. Every number on stage comes from the fixed data at
 * the top of each lesson, with a check that throws if it drifts. Every step paints its full end state.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* f('Total: {v}', { v: 3 }): one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* kit(prefix, items, wires): paint(a, 'x y') shows exactly those items and draws exactly those wires */
  var kit = function (pre, items, wires) {
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return pre + x; }).join(' '); };
    var K = {
      $: full,
      paint: function (a, on) {
        var list = String(on || '').split(' ').filter(Boolean);
        list.forEach(function (x) { if (items.indexOf(x) < 0 && wires.indexOf(x) < 0) throw new Error(pre + ': unknown item ' + x); });
        var off = items.filter(function (x) { return list.indexOf(x) < 0; });
        var onI = items.filter(function (x) { return list.indexOf(x) >= 0; });
        if (off.length) a.hide(full(off.join(' ')));
        if (onI.length) a.show(full(onI.join(' ')));
        wires.forEach(function (w) { if (list.indexOf(w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(full(ids), TONES); if (t) a.add(full(ids), t); },
      steps: function (list, state) {
        return list.map(function (s, k) {
          return { line: s.line, say: s.say, wait: s.wait || 3500, run: function (a) {
            K.paint(a, s.on); if (state) state(a, k); if (s.fx) s.fx(a);
          } };
        });
      }
    };
    return K;
  };
  var S = [];

  /* ======================= 1. Real-Time Bidding ======================= */
  (function () {
    var N = [
      ['t', '# Real-Time Bidding'],
      ['t1', 'One ad slot, one auction, about 100 ms'],
      ['', ''],
      ['s', '# Sell side'],
      ['s1', '- The publisher page has an empty slot'],
      ['s2', '- SSP: sells the slot for the publisher'],
      ['s3', '- Bid request: size, page, device, consent'],
      ['', ''],
      ['b', '# Buy side'],
      ['b1', '- The exchange asks many DSPs at once'],
      ['b2', '- DSP: buys for advertisers, sets a bid'],
      ['b3', '- Late answers are dropped (timeout)'],
      ['', ''],
      ['w', '# Win'],
      ['w1', '- Highest bid above the floor wins'],
      ['w2', '- The ad loads; one impression is counted'],
      ['w3', '- Every hop keeps a fee']
    ];
    var at = finder(N, 'rtb-flow');
    var FLOOR = 300, TIMEOUT = 100, SSP_PCT = 20;
    /* name, campaign, bid (¥ CPM), answer time (ms) */
    var D = [['DSP A', 'Sports shoes', 420, 70], ['DSP B', 'Hanami Tea', 510, 85], ['DSP C', 'Travel site', 600, 130]];
    var valid = [0, 1, 2].filter(function (k) { return D[k][3] <= TIMEOUT && D[k][2] >= FLOOR; });
    var WIN = valid.sort(function (x, y) { return D[y][2] - D[x][2]; })[0];
    var BID = D[WIN][2], FEE = BID * SSP_PCT / 100, PUB = BID - FEE;
    var PER = '¥' + (BID / 1000).toFixed(2);
    if (WIN !== 1 || valid.length !== 2 || FEE !== 102 || PUB !== 408 || PER !== '¥0.51') throw new Error('rtb-flow: data drifted');
    var T = [5, 15, 20, 85, 100, 100, 180, 180, 180];      /* ms on the timeline at each step */
    var p = 'tadtech-m-r-';
    var K = kit(p, 'page ssp req pay d0 d1 d2 tl moral'.split(' '), 'w0 w1 w2 w3'.split(' '));
    var state = function (a, k) {
      a.css(p + 'tf', 'width', (T[k] / 2) + '%');
      a.text(p + 'tt', f('{v} ms', { v: T[k] }));
      D.forEach(function (d, j) {
        var late = d[3] > TIMEOUT;
        a.text(p + 'bd' + j, late ? (k >= 4 ? 'Late' : '—') : (k >= 3 ? yen(d[2]) : '—'));
        a.text(p + 'tm' + j, late ? (k >= 4 ? f('Over {v} ms', { v: TIMEOUT }) : '—') : (k >= 3 ? f('{v} ms', { v: d[3] }) : '—'));
        K.tone(a, 'd' + j, k >= 5 ? (j === WIN ? 'green' : 'gray') : 'blue');
        a[late && k >= 4 ? 'add' : 'rm'](p + 'd' + j, 'tadtech-dim');
      });
      a.text(p + 'slot', k >= 6 ? f('Ad · {n}', { n: D[WIN][1] }) : '300 × 250 ad slot');
      a[k >= 6 ? 'add' : 'rm'](p + 'slot', 'tadtech-won');
    };
    S.push({
      level: 'mid', id: 'rtb-flow', title: 'Real-Time Bidding in 100 Milliseconds', pillar: 'Ad tech', file: 'rtb-flow.md',
      tag: 'On the open web each ad slot is sold in a live auction: the <b>SSP</b> asks, <b>DSPs</b> bid, and the winner’s ad loads in about a tenth of a second.',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M180 105 L208 105') + wire(p + 'w1', 'M380 95 L558 60') + wire(p + 'w2', 'M380 105 L558 165') + wire(p + 'w3', 'M380 115 L558 270')) +
        I(p + 'page', 20, 55, '<div class="hd">Publisher</div><b>Kyoto Recipes</b><div class="tadtech-slot" id="' + p + 'slot">300 × 250 ad slot</div>', { w: 160, cls: 'card green hidden' }) +
        I(p + 'ssp', 210, 55, '<div class="hd">SSP + exchange</div><div class="tadtech-sub">Sells the slot and runs the auction</div>' +
          '<div class="field"><i>Floor</i><b>' + f('{v} CPM', { v: yen(FLOOR) }) + '</b></div>', { w: 170, cls: 'card purple hidden' }) +
        I(p + 'req', 210, 190, '<div class="hd">Bid request</div>' +
          '<div class="tadtech-row"><i>Slot</i><b>300 × 250</b></div><div class="tadtech-row"><i>Page</i><b>Recipes · matcha</b></div>' +
          '<div class="tadtech-row"><i>Device</i><b>Phone · Osaka</b></div><div class="tadtech-row"><i>Consent</i><b>Ads allowed</b></div>', { w: 300, cls: 'card gray hidden' }) +
        I(p + 'pay', 210, 190, '<div class="hd">Who gets what</div>' +
          '<div class="tadtech-row"><i>Winning bid</i><b>' + f('{v} CPM', { v: yen(BID) }) + '</b></div><div class="tadtech-row"><i>This one view</i><b>' + PER + '</b></div>' +
          '<div class="tadtech-row"><i>' + f('SSP fee {v}%', { v: SSP_PCT }) + '</i><b>' + f('{v} CPM', { v: yen(FEE) }) + '</b></div><div class="tadtech-row"><i>Publisher</i><b>' + f('{v} CPM', { v: yen(PUB) }) + '</b></div>',
          { w: 300, cls: 'card amber hidden' }) +
        D.map(function (d, j) {
          return I(p + 'd' + j, 560, 20 + j * 108, '<div class="hd">' + d[0] + '</div><div class="tadtech-sub">' + f('Buys for: {n}', { n: d[1] }) + '</div>' +
            '<div class="tadtech-bid"><span><i>Bid</i> <b id="' + p + 'bd' + j + '">—</b></span><span><i>Time</i> <b id="' + p + 'tm' + j + '">—</b></span></div>', { w: 220, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'tl', 20, 352, '<div class="tadtech-tl"><i id="' + p + 'tf"></i><span>Timeout</span></div><div class="tadtech-sub" id="' + p + 'tt">0 ms</div>', { w: 760, cls: 'hidden' }) +
        moral(p + 'moral', 'Every ad slot is a tiny auction, over in a tenth of a second'),
      steps: K.steps([
        { line: at('t', 't1', 's', 's1'), on: 'page tl', say: 'A reader opens <b>Kyoto Recipes</b>, a publisher site. The page has an empty 300 × 250 ad slot to fill.' },
        { line: at('s2', 's3'), on: 'page ssp req tl w0', say: 'The page asks its <b>SSP</b> (supply-side platform) to sell the slot. The SSP sends a <b>bid request</b>: slot size, page, device, area and the consent signal.',
          fx: function (a) { a.later(200, function () { a.send(p + 'page', p + 'ssp', 'req'); }); } },
        { line: at('b', 'b1', 'b2'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: 'The exchange sends the same request to many <b>DSPs</b> (demand-side platforms) at the same moment. Each DSP buys for many advertisers.' },
        { line: at('b2'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: f('Each DSP checks its campaigns in milliseconds. {a} bids {x} CPM; {b} bids {y} CPM for Hanami Tea.', { a: D[0][0], x: yen(D[0][2]), b: D[1][0], y: yen(D[1][2]) }) },
        { line: at('b3'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: f('At {t} ms the auction closes. {c} would bid {v}, but its answer comes at {m} ms: <b>too late</b>, so it does not count.', { t: TIMEOUT, c: D[2][0], v: yen(D[2][2]), m: D[2][3] }) },
        { line: at('w', 'w1'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: f('The highest bid above the {f} floor wins: <b>{b} at {v} CPM</b>. Most exchanges use first price, so it pays its own bid.', { f: yen(FLOOR), b: D[WIN][0], v: yen(BID) }) },
        { line: at('w2'), on: 'page ssp req tl w0 d0 d1 d2 w1 w2 w3', say: 'The ad comes back, the page shows it and a tracking pixel fires. Only now is one <b>impression</b> counted.',
          fx: function (a) { a.flash(p + 'slot'); } },
        { line: at('w3'), on: 'page ssp pay tl w0 d0 d1 d2 w1 w2 w3', say: f('{v} CPM means <b>{e}</b> for this one view. The SSP keeps {s}%, so the publisher earns <b>{u} CPM</b>.', { v: yen(BID), e: PER, s: SSP_PCT, u: yen(PUB) }) },
        { line: at('t1', 'w3'), on: 'page ssp pay tl w0 d0 d1 d2 w1 w2 w3 moral', say: 'Every ad slot is <b>a tiny auction</b>, over in about a tenth of a second.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. Campaign Pacing ======================= */
  (function () {
    var N = [
      ['t', '# Running a Campaign'],
      ['t1', 'Seven steps from brief to report'],
      ['', ''],
      ['b', '# 1. Brief: goal, budget, dates'],
      ['p', '# 2. Plan: placements and daily budget'],
      ['k', '# 3. Trafficking'],
      ['k1', '- Ad tags and tracking links go live'],
      ['k2', '- UTM tags name source, medium, campaign'],
      ['l', '# 4. Launch'],
      ['c', '# 5. Pacing'],
      ['c1', '- Pacing = spent ÷ planned to date'],
      ['c2', '- Over 100%: the money runs out early'],
      ['o', '# 6. Optimize'],
      ['o1', '- Move budget to the lowest CPA'],
      ['r', '# 7. Report'],
      ['r1', '- Results, actions, next steps']
    ];
    var at = finder(N, 'campaign-pacing');
    var BUDGET = 3000000, DAYS = 30, DAY = 12, TARGET = 5000;
    /* placement, daily plan, spend to date, sales to date */
    var PL = [['A · News sites', 60000, 960000, 300], ['B · Video app', 40000, 600000, 75]];
    var PLAN_DAY = BUDGET / DAYS, PLANNED = PLAN_DAY * DAY;
    var SPENT = PL[0][2] + PL[1][2], SALES = PL[0][3] + PL[1][3];
    var PACE = SPENT / PLANNED * 100, RATE = SPENT / DAY, EMPTY = Math.ceil(BUDGET / RATE);
    var LEFT = BUDGET - SPENT, CAP = LEFT / (DAYS - DAY);
    var cpa = function (j) { return PL[j][2] / PL[j][3]; };
    if (PLAN_DAY !== PL[0][1] + PL[1][1] || PLANNED !== 1200000 || SPENT !== 1560000 || PACE !== 130 || RATE !== 130000 || EMPTY !== 24 ||
      CAP !== 80000 || cpa(0) !== 3200 || cpa(1) !== 8000 || SPENT / SALES !== 4160) throw new Error('campaign-pacing: data drifted');
    var STEP = ['Brief', 'Plan', 'Traffic', 'Launch', 'Pace', 'Optimize', 'Report'];
    var ACT = [0, 1, 2, 3, 4, 4, 5, 5, 6];
    var base = 's0 s1 s2 s3 s4 s5 s6 ';
    var p = 'tadtech-m-p-';
    var K = kit(p, 's0 s1 s2 s3 s4 s5 s6 brief plan utm pace opt rep moral'.split(' '), []);
    var state = function (a, k) {
      STEP.forEach(function (s, j) { K.tone(a, 's' + j, j < ACT[k] ? 'green' : (j === ACT[k] ? 'blue' : 'gray')); });
      a.text(p + 'day', k >= 4 ? f('Day {d} of {n}', { d: DAY, n: DAYS }) : (k >= 3 ? f('Day {d} of {n}', { d: 1, n: DAYS }) : '—'));
      a.text(p + 'v0', k >= 4 ? yen(PLANNED) : '—'); a.text(p + 'v1', k >= 4 ? yen(SPENT) : '—');
      a.css(p + 'b0', 'width', k >= 4 ? (PLANNED / BUDGET * 100) + '%' : '0%');
      a.css(p + 'b1', 'width', k >= 4 ? (SPENT / BUDGET * 100) + '%' : '0%');
      a.text(p + 'pc', k >= 4 ? PACE + '%' : '—');
      a[k >= 4 ? 'add' : 'rm'](p + 'pc', 'tadtech-bad');
      a[k >= 5 ? 'rm' : 'add'](p + 'fc', 'tadtech-off');
      a[k >= 7 ? 'rm' : 'add'](p + 'fx', 'tadtech-off');
      a[k >= 6 ? 'add' : 'rm'](p + 'q1', 'tadtech-bad');
      a[k >= 6 ? 'add' : 'rm'](p + 'q0', 'tadtech-ok');
    };
    S.push({
      level: 'mid', id: 'campaign-pacing', title: 'Running a Campaign: Plan, Launch, Pace', pillar: 'Operations', file: 'campaign-pacing.md',
      tag: 'A campaign runs from <b>brief</b> to <b>report</b>, and the daily <b>pacing</b> check stops the budget from running out before the end.',
      code: notes(N),
      html:
        STEP.map(function (s, j) { return I(p + 's' + j, 20 + j * 110, 12, '<b>' + s + '</b>', { w: 100, cls: 'card gray tadtech-proc hidden' }); }).join('') +
        I(p + 'brief', 20, 70, '<div class="hd">Brief · Hanami Tea</div><div class="tadtech-grid2">' +
          '<div class="tadtech-row"><i>Goal</i><b>Gift-set sales</b></div><div class="tadtech-row"><i>Target CPA</i><b>' + yen(TARGET) + '</b></div>' +
          '<div class="tadtech-row"><i>Budget</i><b>' + yen(BUDGET) + '</b></div><div class="tadtech-row"><i>Dates</i><b>' + f('{n} days', { n: DAYS }) + '</b></div></div>', { w: 360, cls: 'card gray hidden' }) +
        I(p + 'plan', 20, 168, '<div class="hd">Media plan</div>' + PL.map(function (r) {
          return '<div class="tadtech-row"><i>' + r[0] + '</i><b>' + f('{v} a day', { v: yen(r[1]) }) + '</b></div>';
        }).join('') + '<div class="tadtech-row"><i>Total</i><b>' + f('{v} a day', { v: yen(PLAN_DAY) }) + '</b></div>', { w: 360, cls: 'card blue hidden' }) +
        I(p + 'utm', 20, 168, '<div class="hd">Tracking link</div><div class="tadtech-code">shop.example/gift?utm_source=kumo<br>&amp;utm_medium=display&amp;utm_campaign=gift</div>' +
          '<div class="tadtech-sub">Every click says where it came from</div>', { w: 360, cls: 'card purple hidden' }) +
        I(p + 'opt', 20, 282, '<table class="tadtech-tbl"><tr><th>Placement</th><th>Spend</th><th>Sales</th><th>CPA</th></tr>' + PL.map(function (r, j) {
          return '<tr><td>' + r[0] + '</td><td class="tadtech-n">' + yen(r[2]) + '</td><td class="tadtech-n">' + r[3] + '</td><td class="tadtech-n" id="' + p + 'q' + j + '">' + yen(cpa(j)) + '</td></tr>';
        }).join('') + '</table>', { w: 360, cls: 'card gray hidden' }) +
        I(p + 'pace', 400, 70, '<div class="hd">Pacing check</div><div class="tadtech-sub" id="' + p + 'day">—</div>' +
          '<div class="tadtech-row"><i>Planned to date</i><b id="' + p + 'v0">—</b></div><div class="tadtech-bar"><i id="' + p + 'b0" style="--c:var(--blue)"></i></div>' +
          '<div class="tadtech-row"><i>Spent</i><b id="' + p + 'v1">—</b></div><div class="tadtech-bar"><i id="' + p + 'b1" style="--c:var(--red)"></i></div>' +
          '<div class="tadtech-row"><i>Pacing</i><b id="' + p + 'pc">—</b></div>' +
          '<div class="tadtech-sub tadtech-bad tadtech-off" id="' + p + 'fc">' + f('At {r} a day the budget is gone on day {e}', { r: yen(RATE), e: EMPTY }) + '</div>' +
          '<div class="tadtech-sub tadtech-ok tadtech-off" id="' + p + 'fx">' + f('New cap: {c} a day for {n} days', { c: yen(CAP), n: DAYS - DAY }) + '</div>', { w: 380, cls: 'card amber hidden' }) +
        I(p + 'rep', 400, 290, '<div class="hd">Weekly report</div><div class="tadtech-note">' + f('CPA so far <b>{c}</b> (target {t}). Actions: daily cap, budget moved to news sites.', { c: yen(SPENT / SALES), t: yen(TARGET) }) + '</div>', { w: 380, cls: 'card green hidden' }) +
        moral(p + 'moral', 'Check pacing every day, and judge spend by cost per sale'),
      steps: K.steps([
        { line: at('t', 't1', 'b'), on: base + 'brief', say: f('The brief: Hanami Tea wants gift-set sales at a <b>CPA under {t}</b>, with {b} over {n} days.', { t: yen(TARGET), b: yen(BUDGET), n: DAYS }) },
        { line: at('p'), on: base + 'brief plan', say: f('The media plan splits the money: {a} a day on news sites and {b} on a video app, <b>{c} a day</b> in total.', { a: yen(PL[0][1]), b: yen(PL[1][1]), c: yen(PLAN_DAY) }) },
        { line: at('k', 'k1', 'k2'), on: base + 'brief utm', say: '<b>Trafficking</b>: ad tags and tracking links go live. UTM tags on every link tell analytics where each click came from.' },
        { line: at('l'), on: base + 'brief utm pace', say: 'Launch on day 1. From now on someone checks <b>pacing</b> every day: is the spend on plan?' },
        { line: at('c', 'c1'), on: base + 'brief utm pace', say: f('Day {d}: the plan says {p} spent by now, but <b>{s}</b> is gone. Pacing is <b>{v}%</b>.', { d: DAY, p: yen(PLANNED), s: yen(SPENT), v: PACE }),
          fx: function (a) { a.flash(p + 'pc'); } },
        { line: at('c2'), on: base + 'brief utm pace', say: f('At {r} a day the budget runs out on <b>day {e}</b>, and the last days of the campaign get no ads at all.', { r: yen(RATE), e: EMPTY }) },
        { line: at('o', 'o1'), on: base + 'brief utm pace opt', say: f('Look at results, not only spend: news sites sell at <b>{a}</b> per sale, the video app at <b>{b}</b>, far above the {t} target.', { a: yen(cpa(0)), b: yen(cpa(1)), t: yen(TARGET) }) },
        { line: at('o1', 'c1'), on: base + 'brief utm pace opt', say: f('Fix both at once: cap spend at <b>{c} a day</b> ({l} left ÷ {n} days) and move most of it to news sites.', { c: yen(CAP), l: yen(LEFT), n: DAYS - DAY }) },
        { line: at('r', 'r1'), on: base + 'brief utm pace opt rep moral', say: f('The report shows CPA so far, <b>{c}</b>, and what changed. Check pacing every day.', { c: yen(SPENT / SALES) }), wait: 3400 }
      ], state)
    });
  })();

  /* ======================= 3. Attribution ======================= */
  (function () {
    var N = [
      ['t', '# Who Gets Credit?'],
      ['t1', 'One sale, many ads before it'],
      ['', ''],
      ['j', '# The journey'],
      ['j1', '- Tracking links each touch to the buyer'],
      ['', ''],
      ['m', '# Rule-based models'],
      ['m1', '- Last click: all credit to the last touch'],
      ['m2', '- First click: all to the first touch'],
      ['m3', '- Linear: split evenly'],
      ['m4', '- Data-driven: a model learns the split'],
      ['', ''],
      ['d', '# The danger'],
      ['d1', '- Budget follows credit'],
      ['d2', '- Credit is not cause: test it (holdouts)']
    ];
    var at = finder(N, 'attribution');
    var CH = ['Video', 'Social', 'Email', 'Search'];
    /* journey = channel indexes in order, number of sales with that journey */
    var J = [[[0, 1, 2, 3], 40], [[1, 3], 40], [[3], 20]];
    var MODELS = ['Last', 'First', 'Linear'];
    var credit = function (m) {
      var c = [0, 0, 0, 0];
      J.forEach(function (j) {
        var path = j[0], n = j[1];
        if (m === 0) c[path[path.length - 1]] += n;
        else if (m === 1) c[path[0]] += n;
        else path.forEach(function (x) { c[x] += n / path.length; });
      });
      return c;
    };
    var C = [credit(0), credit(1), credit(2)];
    if (C[0].join() !== '0,0,0,100' || C[1].join() !== '40,40,0,20' || C[2].join() !== '10,30,10,50') throw new Error('attribution: data drifted');
    var TONE = ['purple', 'blue', 'amber', 'green'];
    var p = 'tadtech-m-a-';
    var K = kit(p, 'j0 j1 j2 tb warn dda moral'.split(' '), []);
    var state = function (a, k) {
      var m = k === 2 ? 0 : k === 3 ? 1 : k >= 4 ? 2 : -1;
      J.forEach(function (j, x) {
        j[0].forEach(function (c, i) {
          var hit = m === 2 || (m === 0 && i === j[0].length - 1) || (m === 1 && i === 0);
          a[hit ? 'add' : 'rm'](p + 'c' + x + '-' + i, 'tadtech-hit');
        });
      });
      for (var mm = 0; mm < 3; mm++) CH.forEach(function (c, i) {
        var shown = (mm === 0 && k >= 2) || (mm === 1 && k >= 3) || (mm === 2 && k >= 4);
        a.text(p + 'v' + mm + '-' + i, shown ? String(C[mm][i]) : '—');
      });
      a[k === 5 ? 'add' : 'rm'](p + 'r0', 'tadtech-flag');
    };
    S.push({
      level: 'mid', id: 'attribution', title: 'Attribution: Who Gets Credit for a Sale?', pillar: 'Measurement', file: 'attribution.md',
      tag: 'Buyers see several ads before they buy. The <b>attribution model</b> decides which ad gets the credit, and the budget follows that credit.',
      code: notes(N),
      html:
        J.map(function (j, x) {
          return I(p + 'j' + x, 20, 20 + x * 82, '<div class="hd">' + f('Journey {n}', { n: x + 1 }) + '</div><div class="tadtech-path">' +
            j[0].map(function (c, i) { return (i ? '<span class="tadtech-arr">→</span>' : '') + '<span class="chip ' + TONE[c] + '" id="' + p + 'c' + x + '-' + i + '">' + CH[c] + '</span>'; }).join('') +
            '<span class="tadtech-arr">→</span><b>' + f('{n} sales', { n: j[1] }) + '</b></div>', { w: 430, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'tb', 470, 20, '<table class="tadtech-tbl"><tr><th>Channel</th>' + MODELS.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>' +
          CH.map(function (c, i) {
            return '<tr id="' + p + 'r' + i + '"><td>' + c + '</td>' + MODELS.map(function (m, mm) { return '<td class="tadtech-n" id="' + p + 'v' + mm + '-' + i + '">—</td>'; }).join('') + '</tr>';
          }).join('') + '<tr><td><b>Total</b></td><td class="tadtech-n">100</td><td class="tadtech-n">100</td><td class="tadtech-n">100</td></tr></table>', { w: 310, cls: 'card blue hidden' }) +
        I(p + 'dda', 470, 236, '<div class="hd">Data-driven</div><div class="tadtech-note">A model compares journeys that ended in a sale with ones that did not. Better, but still <b>correlation</b>.</div>', { w: 310, cls: 'card purple hidden' }) +
        I(p + 'warn', 20, 270, '<div class="hd">Budget follows credit</div><div class="tadtech-note">Under last click, video looks worthless. Cut it, and next month fewer people search for the brand at all.</div>', { w: 430, cls: 'card red hidden' }) +
        moral(p + 'moral', 'Attribution is a model, not the truth: check it with tests'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'j0 j1 j2', say: 'Hanami Tea sold <b>100 gift sets</b>. Tracking shows which ads each buyer saw before buying.' },
        { line: at('j', 'j1'), on: 'j0 j1 j2', say: f('There are three typical journeys: {a} buyers started with a video, {b} with social, and {c} only searched.', { a: J[0][1], b: J[1][1], c: J[2][1] }) },
        { line: at('m', 'm1'), on: 'j0 j1 j2 tb', say: f('<b>Last click</b> gives all the credit to the last touch. Search gets all {n} sales; video gets nothing.', { n: C[0][3] }) },
        { line: at('m2'), on: 'j0 j1 j2 tb', say: f('<b>First click</b> credits whoever started the journey: video {a}, social {b}, search {c}.', { a: C[1][0], b: C[1][1], c: C[1][3] }) },
        { line: at('m3'), on: 'j0 j1 j2 tb', say: f('<b>Linear</b> splits each sale evenly over its touches: video {a}, social {b}, email {c}, search {d}.', { a: C[2][0], b: C[2][1], c: C[2][2], d: C[2][3] }) },
        { line: at('m1', 'm2', 'm3'), on: 'j0 j1 j2 tb', say: f('Same data, three stories: video earned <b>{a}, {b} or {c}</b> sales, depending only on the rule.', { a: C[0][0], b: C[1][0], c: C[2][0] }) },
        { line: at('d', 'd1'), on: 'j0 j1 j2 tb warn', say: 'This matters because <b>budget follows credit</b>. Under last click a team would cut video and social, which start most journeys.' },
        { line: at('m4'), on: 'j0 j1 j2 tb warn dda', say: '<b>Data-driven</b> attribution lets a model learn the split from many journeys. It is better, but it still shows correlation, not cause.' },
        { line: at('d2'), on: 'j0 j1 j2 tb warn dda moral', say: 'Attribution is a model, not the truth: <b>check it with tests</b> such as holdouts.', wait: 3400 }
      ], state)
    });
  })();

  /* ======================= 4. CRM, CDP and the Martech Stack ======================= */
  (function () {
    var N = [
      ['t', '# The Martech Stack'],
      ['t1', 'From scattered records to one customer'],
      ['', ''],
      ['s', '# Sources'],
      ['s1', '- Online shop: orders, logins'],
      ['s2', '- App: events and push opt-ins'],
      ['s3', '- CRM: store members and service history'],
      ['', ''],
      ['c', '# CDP (customer data platform)'],
      ['c1', '- Matches records by email, member ID'],
      ['c2', '- Builds segments from behaviour'],
      ['', ''],
      ['a', '# Activation'],
      ['a1', '- Email and LINE messages'],
      ['a2', '- Ad platforms: customer lists (consent!)'],
      ['a3', '- BI: reports on everything'],
      ['', ''],
      ['h', '# Holdout'],
      ['h1', '- Keep 10% unmessaged to see the real lift']
    ];
    var at = finder(N, 'martech-stack');
    var SRC = [['Online shop', 120000], ['App', 50000], ['CRM · members', 80000]];
    var RECORDS = SRC[0][1] + SRC[1][1] + SRC[2][1], UNIQUE = 180000, DUP = RECORDS - UNIQUE;
    var SEG = 24000, HOLD_PCT = 10, HOLD = SEG * HOLD_PCT / 100, SENT = SEG - HOLD;
    var CTR = 4, CVR = 1, BASE = 0.5, AOV = 6000;          /* % of people sent / held out */
    var CLICKS = SENT * CTR / 100, ORDERS = SENT * CVR / 100, REV = ORDERS * AOV;
    var CTRL = HOLD * BASE / 100, ANYWAY = SENT * BASE / 100, INC = ORDERS - ANYWAY, INC_REV = INC * AOV;
    if (RECORDS !== 250000 || DUP !== 70000 || HOLD !== 2400 || SENT !== 21600 || CLICKS !== 864 || ORDERS !== 216 ||
      REV !== 1296000 || CTRL !== 12 || INC !== 108 || INC_REV !== 648000) throw new Error('martech-stack: data drifted');
    var OUT = [['Email · LINE', 'Messages to the segment'], ['Ad platforms', 'Customer lists, hashed'], ['BI dashboard', 'Reports and KPIs']];
    var p = 'tadtech-m-s-';
    var K = kit(p, 'x0 x1 x2 cdp o0 o1 o2 res moral'.split(' '), 'w0 w1 w2 v0 v1 v2'.split(' '));
    var state = function (a, k) {
      a.text(p + 'un', k >= 2 ? num(UNIQUE) : '—');
      a.text(p + 'dp', k >= 2 ? f('{v} duplicates merged', { v: num(DUP) }) : f('{v} records in total', { v: num(RECORDS) }));
      a[k >= 3 ? 'rm' : 'add'](p + 'sg', 'tadtech-off');
      a.text(p + 'h0', k >= 5 ? num(SENT) : '—'); a.text(p + 'h1', k >= 5 ? num(HOLD) : '—');
      a.text(p + 'k0', k >= 6 ? num(CLICKS) : '—'); a.text(p + 'k1', k >= 6 ? num(ORDERS) : '—'); a.text(p + 'k2', k >= 6 ? yen(REV) : '—');
      a.text(p + 'k3', k >= 7 ? num(CTRL) : '—'); a.text(p + 'k4', k >= 7 ? num(INC) : '—'); a.text(p + 'k5', k >= 7 ? yen(INC_REV) : '—');
      a[k >= 7 ? 'add' : 'rm'](p + 'k5', 'tadtech-ok');
    };
    S.push({
      level: 'mid', id: 'martech-stack', title: 'CRM, CDP and the Martech Stack', pillar: 'Systems', file: 'martech-stack.md',
      tag: 'A <b>CDP</b> joins the shop, app and <b>CRM</b> records into one customer, builds segments and sends them to email, ads and reports.',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M190 50 L238 120') + wire(p + 'w1', 'M190 128 L238 135') + wire(p + 'w2', 'M190 206 L238 150') +
          wire(p + 'v0', 'M440 120 L498 50') + wire(p + 'v1', 'M440 135 L498 128') + wire(p + 'v2', 'M440 150 L498 206')) +
        SRC.map(function (s, j) {
          return I(p + 'x' + j, 20, 20 + j * 78, '<div class="hd">' + s[0] + '</div><div class="tadtech-row"><i>Records</i><b>' + num(s[1]) + '</b></div>', { w: 170, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'cdp', 240, 70, '<div class="hd">CDP</div><div class="tadtech-sub">Unique people</div><div class="tadtech-big" id="' + p + 'un">—</div>' +
          '<div class="tadtech-sub" id="' + p + 'dp">—</div><div class="tadtech-chipline tadtech-off" id="' + p + 'sg"><span class="chip amber">' +
          f('Segment: {v} one-time buyers', { v: num(SEG) }) + '</span></div>', { w: 200, cls: 'card purple hidden' }) +
        OUT.map(function (o, j) {
          return I(p + 'o' + j, 500, 20 + j * 78, '<div class="hd">' + o[0] + '</div><div class="tadtech-sub">' + o[1] + '</div>', { w: 280, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'res', 20, 258, '<table class="tadtech-tbl"><tr><th>Group</th><th>People</th><th>Clicks</th><th>Orders</th><th>Revenue</th></tr>' +
          '<tr><td>Got the email</td><td class="tadtech-n" id="' + p + 'h0">—</td><td class="tadtech-n" id="' + p + 'k0">—</td><td class="tadtech-n" id="' + p + 'k1">—</td><td class="tadtech-n" id="' + p + 'k2">—</td></tr>' +
          '<tr><td>' + f('Holdout {v}%', { v: HOLD_PCT }) + '</td><td class="tadtech-n" id="' + p + 'h1">—</td><td class="tadtech-n">—</td><td class="tadtech-n" id="' + p + 'k3">—</td><td class="tadtech-n">—</td></tr>' +
          '<tr><td>Caused by the email</td><td class="tadtech-n">—</td><td class="tadtech-n">—</td><td class="tadtech-n" id="' + p + 'k4">—</td><td class="tadtech-n" id="' + p + 'k5">—</td></tr></table>', { w: 760, cls: 'card green hidden' }) +
        moral(p + 'moral', 'One view of the customer, then test what the message changed'),
      steps: K.steps([
        { line: at('t', 't1', 's', 's1', 's2', 's3'), on: 'x0 x1 x2', say: 'Hanami Tea keeps customer data in three systems: the <b>online shop</b>, the <b>app</b> and the <b>CRM</b> that holds store members.' },
        { line: at('s3'), on: 'x0 x1 x2 cdp w0 w1 w2', say: f('Together they hold <b>{v} records</b>, but many people are in two or three systems.', { v: num(RECORDS) }) },
        { line: at('c', 'c1'), on: 'x0 x1 x2 cdp w0 w1 w2', say: f('A <b>CDP</b> matches records by email, member ID and login: <b>{u}</b> real people, {d} duplicates merged.', { u: num(UNIQUE), d: num(DUP) }),
          fx: function (a) { a.flash(p + 'un'); } },
        { line: at('c2'), on: 'x0 x1 x2 cdp w0 w1 w2', say: f('Now it can build a <b>segment</b>: {v} people who bought once in the last 90 days and never again.', { v: num(SEG) }) },
        { line: at('a', 'a1', 'a2', 'a3'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2', say: 'The CDP sends the segment to <b>email and LINE</b>, to ad platforms as a hashed customer list (only with consent), and to the BI dashboard.' },
        { line: at('h', 'h1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res', say: f('Before sending, keep a <b>{h}% holdout</b>: {n} people get nothing, {s} get the email.', { h: HOLD_PCT, n: num(HOLD), s: num(SENT) }) },
        { line: at('a1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res', say: f('The email gets {c} clicks and <b>{o} orders</b>: {r} in revenue. It looks like a big win.', { c: num(CLICKS), o: ORDERS, r: yen(REV) }) },
        { line: at('h1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res', say: f('But {b}% of the holdout bought anyway. Only <b>{i} orders</b> ({v}) were really caused by the email.', { b: BASE, i: INC, v: yen(INC_REV) }) },
        { line: at('t1', 'h1'), on: 'x0 x1 x2 cdp w0 w1 w2 o0 o1 o2 v0 v1 v2 res moral', say: 'One view of the customer, then <b>test what the message really changed</b>.', wait: 3400 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rtb-flow': {
      facts: [
        ['RTB', 'Real-time bidding: each impression is auctioned while the page or app loads'],
        ['SSP', 'Supply-side platform: software that sells a publisher’s ad space to many buyers'],
        ['DSP', 'Demand-side platform: software that buys impressions for advertisers and agencies'],
        ['Ad exchange', 'The marketplace that runs the auction; many SSPs run their own'],
        ['Bid request', 'The message describing the slot, page, device and consent; OpenRTB is the common format'],
        ['Floor price', 'The lowest price the seller accepts for the slot'],
        ['Header bidding', 'The page asks several SSPs at once before the ad server picks, so more buyers compete']
      ],
      pitfalls: [
        'Thinking a bid is a payment: only the winner pays, and only when the impression is served.',
        'Ignoring timeouts: a slow DSP or page script loses auctions it could have won.',
        'Assuming every hop is visible: fees between DSP, exchange and SSP are often hard to see.'
      ],
      uses: [
        'A brand buys open-web display and video through a DSP with its own targeting rules.',
        'A news publisher fills unsold space through several SSPs and sets floor prices.',
        'An agency trader checks win rate and average clearing price per exchange each week.'
      ],
      interview: [
        { q: 'Walk me through what happens when an ad loads on a news site.', a: 'The page calls the SSP, which sends a bid request to DSPs through an exchange. DSPs bid within the timeout, the highest valid bid wins, the creative is returned and rendered, and a pixel counts the impression.' },
        { q: 'What is the difference between an SSP and a DSP?', a: 'The SSP works for the publisher and tries to sell each impression at the best price; the DSP works for the advertiser and tries to buy the right impressions at the lowest price.' }
      ]
    },
    'campaign-pacing': {
      facts: [
        ['Brief', 'The goal, audience, budget, dates and KPI targets agreed before planning'],
        ['Media plan', 'Placements, budgets, dates and expected results per channel'],
        ['Trafficking', 'Setting up ads, tags and tracking links in the ad server and platforms'],
        ['UTM parameters', 'Tags added to a link (source, medium, campaign) so analytics knows where a visit came from'],
        ['Pacing', 'Spend to date ÷ planned spend to date; near 100% is on plan'],
        ['Flight', 'The dates a campaign runs'],
        ['入稿 (nyūkō)', 'Handing in ad creative and settings to the media, the Japanese term for trafficking']
      ],
      pitfalls: [
        'Checking pacing only weekly and finding the budget gone with a week to go.',
        'Underspending quietly: a pacing of 70% also misses the plan and wastes the time slot.',
        'Launching without tracking links, so sales cannot be traced to placements.'
      ],
      uses: [
        'An agency team runs a daily pacing sheet for every live campaign.',
        'A trader caps the daily budget after a strong weekend overspend.',
        'A marketer moves budget between placements by CPA each week.'
      ],
      interview: [
        { q: 'A ¥3,000,000 campaign over 30 days has spent ¥1,560,000 by day 12. What do you do?', a: 'Pacing is 130%, so it would run out on day 24. Cap the remaining ¥1,440,000 at ¥80,000 a day and move the money to the placements with the best CPA.' },
        { q: 'Why add UTM parameters to ad links?', a: 'So web analytics can attribute each visit and sale to its source, medium and campaign, independent of the ad platform’s own report.' }
      ]
    },
    'attribution': {
      facts: [
        ['Touchpoint', 'Any tracked contact with the buyer: an ad view, click, email or visit'],
        ['Last click', 'All credit to the final click before the sale; simple but favours search and brand terms'],
        ['First click', 'All credit to the first touch; favours channels that find new people'],
        ['Linear', 'Equal credit to every touch'],
        ['Position-based', 'More credit to the first and last touch, the rest split over the middle'],
        ['Data-driven attribution', 'A statistical model sets the credit from converting and non-converting paths'],
        ['Lookback window', 'How many days before a sale a touch can still get credit']
      ],
      pitfalls: [
        'Treating attribution credit as proof that an ad caused a sale.',
        'Comparing channels from different platforms, each counting the same sale as its own.',
        'Changing the model and calling the shift in credit a change in performance.'
      ],
      uses: [
        'A marketing team compares channel credit under several models before a budget review.',
        'An analyst finds search is credited with sales that video started.',
        'A company backs up its attribution report with holdout tests.'
      ],
      interview: [
        { q: 'Why might last-click attribution lead to bad budget decisions?', a: 'It gives all credit to the final touch, often branded search or retargeting, so channels that create demand look worthless and get cut.' },
        { q: 'Two platforms each claim the same 100 sales. How do you handle it?', a: 'De-duplicate with your own analytics or order data and one attribution model, and test the biggest channels with holdouts to see their real effect.' }
      ]
    },
    'martech-stack': {
      facts: [
        ['CRM', 'Customer relationship management: records of customers, contacts and service history'],
        ['CDP', 'Customer data platform: unifies customer data from many sources into profiles and segments'],
        ['Identity resolution', 'Matching records of the same person by email, member ID, phone or login'],
        ['Segment', 'A group of customers defined by rules, e.g. one-time buyers in the last 90 days'],
        ['Customer match', 'Uploading hashed customer lists to ad platforms to reach or exclude them'],
        ['Holdout group', 'Customers who deliberately get no message, used as the comparison'],
        ['LINE official account', 'A brand account on LINE, widely used in Japan for messages and coupons']
      ],
      pitfalls: [
        'Counting every order from emailed customers as caused by the email.',
        'Uploading customer lists to ad platforms without the right consent and notice.',
        'Trusting email open rates: some mail apps load images automatically, which inflates opens.'
      ],
      uses: [
        'A retailer merges store-member and online data to see true repeat rates.',
        'A brand sends a win-back offer to one-time buyers and keeps a 10% holdout.',
        'Marketing excludes recent buyers from acquisition ads to save money.'
      ],
      interview: [
        { q: 'What is the difference between a CRM and a CDP?', a: 'A CRM manages customer records and interactions, often for sales and service teams. A CDP collects data from many systems, joins it into one profile per person and sends segments to marketing tools.' },
        { q: 'Why keep a holdout group in CRM campaigns?', a: 'Some customers would buy anyway. Comparing with an unmessaged group shows the incremental orders the message really caused.' }
      ]
    }
  });
})();
