/* Business Analysis & Requirements track: Advanced lessons (level 'adv').
 * 7. Prioritising with MoSCoW · 8. Traceability and change impact · 9. Business rules and decision tables.
 * Client: Aozora Logistics (fictional), release 1 of the expense app.
 * Stage is 800 x 450 px. Notes panel; steps find note lines by fixed keys. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: advanced.css). */
(function () {
  'use strict';
  /* ---------- helpers (the same block opens every level file) ---------- */
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var fmt = function (s) { var args = arguments; return String(s).replace(/\{(\d+)\}/g, function (m, k) { return args[+k + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, name) { if (!ok) throw new Error('bza-data-' + name); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="bza-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('bza-note-' + name + '-' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var items = [], wl = [];
    var full = function (s) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }); };
    return {
      id: function (k) { return pre + k; },
      I: function (k, x, y, html, o) { o = o || {}; var c = Object.assign({}, o); c.cls = (o.cls || '') + ' hidden'; items.push(pre + k); return I(pre + k, x, y, html, c); },
      W: function (k, d, o) { wl.push(pre + k); return wire(pre + k, d, o || {}); },
      paint: function (a, on, won) {
        var keep = {}, shown = full(on);
        shown.forEach(function (k) { keep[k] = 1; });
        var off = items.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(off);
        if (shown.length) a.show(shown);
        var wk = {};
        full(won).forEach(function (k) { wk[k] = 1; });
        wl.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
      },
      tone: function (a, k, t) { var i = full(k); a.rm(i, TONES); if (t) a.add(i, t); },
      mark: function (a, all, on, c) {
        var keep = {};
        full(on).forEach(function (k) { keep[k] = 1; });
        full(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
      }
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var names = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var moral = function (X, text) { return X.I('moral', 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral bza-moral' }); };

  var S = [];

  /* ======================= 7. Prioritising with MoSCoW ======================= */
  (function () {
    var X = stage('bza-m-');
    var N = notes('prioritization', [
      ['h1', '# MoSCoW for release 1 · capacity 40 person-days'],
      ['k1', 'Must: no launch without it'],
      ['k2', 'Should: important, but there is a workaround'],
      ['k3', 'Could: nice if time allows'],
      ['k4', 'Won’t (this time): agreed and recorded'],
      ['b1', ''],
      ['h2', '# First pass: almost everything is a Must'],
      ['f1', 'Must 34 days = 85% of capacity · total asked 50'],
      ['f2', 'Guide (DSDM): Musts at most about 60% of effort'],
      ['b2', ''],
      ['h3', '# Test each Must'],
      ['t1', '“Would we delay the launch without it?”'],
      ['t2', 'Push alerts, dashboard → Should · AI → Won’t'],
      ['b3', ''],
      ['h4', '# Result'],
      ['r1', 'Must 22 (55%) · Should 12 · Could 6 = 40'],
      ['r2', 'Musts 20% late → 26.4 + 12 = 38.4, drop Coulds'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Keep Musts small so the date can hold']
    ]);
    var BK = [['Must have', 'no launch without it', 'red'], ['Should have', 'important, has a workaround', 'amber'], ['Could have', 'nice if time allows', 'blue'], ['Won’t have', 'not this time, recorded', 'gray']];
    /* [item, person-days, first-pass bucket, final bucket] */
    var IT = [
      ['Log in with company ID', 4, 0, 0], ['Photo receipt upload', 6, 0, 0], ['Policy rule check', 5, 0, 0], ['Manager approval', 4, 0, 0],
      ['Export to accounting', 3, 0, 0], ['Push alerts for approvers', 4, 0, 1], ['Spending dashboard', 8, 0, 1],
      ['Dark mode', 2, 2, 2], ['PDF report export', 4, 2, 2], ['AI category suggestions', 10, 1, 3]
    ];
    var CAP = 40, LIMIT = 0.6;
    var tot = function (pass, b) { return sum(IT.filter(function (t) { return t[pass] === b; }).map(function (t) { return t[1]; })); };
    var F = [0, 1, 2, 3].map(function (b) { return tot(2, b); }), G = [0, 1, 2, 3].map(function (b) { return tot(3, b); });
    var F_PCT = Math.round(100 * F[0] / CAP), G_PCT = Math.round(100 * G[0] / CAP), OVER = Math.round(G[0] * 1.2 * 10) / 10;
    check(F.join() === '34,10,6,0' && G.join() === '22,12,6,10' && F_PCT === 85 && G_PCT === 55 && G[0] + G[1] + G[2] === CAP &&
      OVER === 26.4 && OVER + G[1] <= CAP && CAP * LIMIT === 24, 'prioritization');
    var BX = function (b) { return 20 + b * 192; };
    var LIST = IT.map(function (t, k) { return { x: 40 + (k % 2) * 370, y: 46 + Math.floor(k / 2) * 52 }; });
    var place = function (pass) {
      var n = [0, 0, 0, 0];
      return IT.map(function (t) { var b = t[pass]; return { x: BX(b) + 7, y: 92 + 30 * n[b]++ }; });
    };
    var P1 = place(2), P2 = place(3);
    var PX = 15, BY = 344;
    var html =
      BK.map(function (b, k) { return X.I('bk' + k, BX(k), 30, b[0] + '<small>' + b[1] + '</small>', { w: 184, h: 292, cls: 'bza-col ' + b[2] }); }).join('') +
      IT.map(function (t, k) { return X.I('c' + k, LIST[k].x, LIST[k].y, '', { w: 340, cls: 'bza-card gray' }); }).join('') +
      X.I('capt', 20, 330, fmt('Capacity for release 1: <b>{0} person-days</b>', CAP), { w: 760, cls: 'bza-cap bza-ctrt' }) +
      X.I('sM', 20, BY, '', { w: 10, h: 26, cls: 'bza-bar red' }) +
      X.I('sS', 30, BY, '', { w: 10, h: 26, cls: 'bza-bar amber' }) +
      X.I('sC', 40, BY, '', { w: 10, h: 26, cls: 'bza-bar blue' }) +
      X.I('l60', 20 + CAP * LIMIT * PX, BY - 4, '<span>60%</span>', { w: 2, h: 34, cls: 'bza-line' }) +
      X.I('lcap', 20 + CAP * PX, BY - 4, '<span>40 days</span>', { w: 2, h: 34, cls: 'bza-line' }) +
      X.I('tq', 470, 300, '“Would we delay the launch without it?”', { w: 310, cls: 'bza-tag purple' }) +
      X.I('wont', 410, 332, 'Won’t = not in release 1. Logged with a reason, so it is not asked for again every week.', { w: 376, cls: 'bza-box gray' }) +
      X.I('risk', 20, 332, fmt('If the Musts run 20% late: {0} + {1} = {2} days ≤ {3}. Drop the Coulds first.', OVER, G[1], Math.round((OVER + G[1]) * 10) / 10, CAP), { w: 374, cls: 'bza-box amber' }) +
      moral(X, 'Keep Musts small so the date can hold');
    var cards = function (a, mode) {
      IT.forEach(function (t, k) {
        var p = mode === 'list' ? LIST[k] : mode === 'first' ? P1[k] : P2[k];
        var b = mode === 'list' ? -1 : mode === 'first' ? t[2] : t[3];
        a.move(X.id('c' + k), p.x, p.y);
        a.css(X.id('c' + k), 'width', (mode === 'list' ? 340 : 170) + 'px');
        a.text(X.id('c' + k), fmt('{0} <small>{1} d</small>', t[0], t[1]));
        X.tone(a, 'c' + k, b < 0 ? 'gray' : BK[b][2]);
      });
    };
    /* capacity bar: widths in person-days for Must, Should, Could */
    var bar = function (a, w) {
      var x = 20;
      ['sM', 'sS', 'sC'].forEach(function (id, k) {
        a.move(X.id(id), x, BY); a.css(X.id(id), 'width', Math.max(w[k] * PX, 2) + 'px');
        a.text(X.id(id), w[k] ? String(w[k]) : '');
        x += w[k] * PX;
      });
    };
    var BKS = names('bk', 4), CS = names('c', IT.length), BAR = 'sM sS sC l60 lcap';
    S.push({
      level: 'adv', id: 'prioritization', title: 'Prioritising with MoSCoW', pillar: 'Prioritisation', file: 'moscow.md',
      tag: 'Sort requirements into <b>Must, Should, Could and Won’t</b>, and keep the Musts small enough to protect the date.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1'), say: 'Release 1 has <b>40 person-days</b> of capacity, and ten candidate items worth 50 days.', run: function (a) {
          X.paint(a, CS); cards(a, 'list');
        }, wait: 3600 },
        { line: N.at('k1', 'k2', 'k3', 'k4'), say: '<b>MoSCoW</b> gives four buckets. A Must means no launch without it; Won’t means agreed not this time.', run: function (a) {
          X.paint(a, BKS + ' capt');
        }, wait: 4000 },
        { line: N.at('h2'), say: 'First pass with the stakeholders: <b>seven Musts</b>. Everyone’s favourite is “vital”.', run: function (a) {
          X.paint(a, BKS + ' ' + CS); cards(a, 'first');
        }, wait: 3600 },
        { line: N.at('f1', 'f2'), say: 'Musts take 34 of 40 days, <b>85%</b>. DSDM guidance keeps Musts to about 60%, so there is room to absorb surprises.', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' ' + BAR); cards(a, 'first'); bar(a, F.slice(0, 3)); X.tone(a, 'sM', 'red');
        }, wait: 4200 },
        { line: N.at('h3', 't1'), say: 'Test every Must with one question: <b>would we delay the launch without it?</b>', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' tq'); cards(a, 'first'); a.flash(X.id('tq'));
        }, wait: 3800 },
        { line: N.at('t2'), say: 'Push alerts and the dashboard have workarounds, so they become <b>Should</b>. AI suggestions move to Won’t.', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' tq'); cards(a, 'final');
        }, wait: 4000 },
        { line: N.at('h4', 'r1'), say: 'Now Musts are 22 days, <b>55%</b>, and Must + Should + Could fill the 40 days exactly.', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' ' + BAR); cards(a, 'final'); bar(a, G.slice(0, 3)); X.tone(a, 'sM', 'green');
        }, wait: 4000 },
        { line: N.at('k4', 'r2'), say: 'Write down every <b>Won’t</b> with its reason. If the Musts run 20% late, dropping the Coulds still saves the date.', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' wont risk'); cards(a, 'final');
        }, wait: 4400 },
        { line: N.at('h5', 'm1'), say: 'Priority is about the <b>date</b>: small Musts plus Shoulds and Coulds give the team room to deliver.', run: function (a) {
          X.paint(a, BKS + ' ' + CS + ' ' + BAR + ' moral'); cards(a, 'final'); bar(a, G.slice(0, 3)); X.tone(a, 'sM', 'green');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 8. Traceability and change impact ======================= */
  (function () {
    var X = stage('bza-t-');
    var N = notes('traceability', [
      ['h1', '# Requirements traceability matrix (RTM)'],
      ['r1', 'Goal → requirement → design → test'],
      ['r2', 'Every requirement traces back to a goal'],
      ['r3', 'and forward to design and tests'],
      ['b1', ''],
      ['h2', '# Coverage'],
      ['c1', 'R4 export has no test → 3 of 4 = 75%'],
      ['c2', 'Add T6 → 4 of 4 = 100%'],
      ['b2', ''],
      ['h3', '# Change request CR-07'],
      ['x1', 'Approval limit ¥50,000 → ¥30,000'],
      ['x2', 'Follow the links: R3 → S4 → T4, T5'],
      ['x3', 'Impact: 4 items · estimate 3 days'],
      ['b3', ''],
      ['h4', '# Change control'],
      ['d1', 'Owner decides · baseline v1.0 → v1.1 · RTM updated'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Links turn “what breaks?” into a quick answer']
    ]);
    var RQ = [['R1', 'Submit by photo'], ['R2', 'Check against policy'], ['R3', 'Approval limit ¥50,000'], ['R4', 'Export to accounting']];
    /* [id, design item / story, requirement index] */
    var DS = [['S1', 'Photo capture', 0], ['S2', 'Read date and amount', 0], ['S3', 'Policy rules engine', 1], ['S4', 'Approval routing', 2], ['S5', 'Accounting CSV export', 3]];
    /* [id, test, design index] */
    var TS = [['T1', 'Photo saved', 0], ['T2', 'Fields read', 1], ['T3', 'Rule hit', 2], ['T4', 'Under limit', 3], ['T5', 'Over limit', 3], ['T6', 'CSV matches', 4]];
    var covered = function (nTests) {
      return RQ.filter(function (r, ri) {
        return TS.slice(0, nTests).some(function (t) { return DS[t[2]][2] === ri; });
      }).length;
    };
    var COV5 = covered(5), COV6 = covered(6);
    var IMPACT = ['r2', 'd3', 't3', 't4'];
    check(COV5 === 3 && COV6 === 4 && Math.round(100 * COV5 / RQ.length) === 75 && IMPACT.length === 4 &&
      TS.filter(function (t) { return t[2] === 3; }).length === 2, 'traceability');
    var RY = function (k) { return 44 + k * 76; }, DY = function (k) { return 36 + k * 60; }, TY = function (k) { return 36 + k * 50; };
    var GOAL = { x: 20, y: 130, w: 150, h: 70 };
    var html = svg(
      RQ.map(function (r, k) { return X.W('wg' + k, 'M 170 165 L 198 ' + (RY(k) + 20), { marker: 'none' }); }).join('') +
      DS.map(function (d, k) { return X.W('wr' + k, 'M 370 ' + (RY(d[2]) + 20) + ' L 398 ' + (DY(k) + 16), { marker: 'none' }); }).join('') +
      TS.map(function (t, k) { return X.W('wd' + k, 'M 570 ' + (DY(t[2]) + 16) + ' L 598 ' + (TY(k) + 14), { marker: 'none' }); }).join('')) +
      ['Goal', 'Requirements', 'Design / stories', 'Tests'].map(function (h, k) { return X.I('h' + k, [20, 200, 400, 600][k], 8, h, { w: 170, cls: 'bza-cap' }); }).join('') +
      X.I('goal', GOAL.x, GOAL.y, '<b>BO-1</b><small>Pay claims within 3 days</small>', { w: GOAL.w, h: GOAL.h, cls: 'bza-box bza-ctr purple' }) +
      RQ.map(function (r, k) { return X.I('r' + k, 200, RY(k), '<b>' + r[0] + '</b> ' + r[1], { w: 170, h: 40, cls: 'bza-card blue' }); }).join('') +
      DS.map(function (d, k) { return X.I('d' + k, 400, DY(k), '<b>' + d[0] + '</b> ' + d[1], { w: 170, h: 32, cls: 'bza-card green' }); }).join('') +
      TS.map(function (t, k) { return X.I('t' + k, 600, TY(k), '<b>' + t[0] + '</b> ' + t[1], { w: 180, h: 28, cls: 'bza-card amber' }); }).join('') +
      X.I('gap', 200, 352, 'R4 has no test', { w: 170, cls: 'bza-tag red' }) +
      X.I('cov', 20, 240, '', { w: 150, cls: 'bza-box bza-ctr gray' }) +
      X.I('cr', 20, 344, hd('CR-07 · raised by Finance') + 'Approval limit changes from ¥50,000 to ¥30,000.', { w: 360, cls: 'bza-box red' }) +
      X.I('imp', 400, 344, 'Impact: 1 requirement, 1 design item, 2 tests · estimate 3 days', { w: 380, cls: 'bza-box amber' }) +
      X.I('dec', 400, 344, 'Approved by the owner · baseline v1.0 → v1.1 · RTM updated', { w: 380, cls: 'bza-box green' }) +
      moral(X, 'Links turn “what breaks?” into a quick answer');
    var HD = names('h', 4), RS = names('r', 4), DSS = names('d', 5), T5 = names('t', 5), T6 = names('t', 6);
    var WG = names('wg', 4), WR = names('wr', 5), WD5 = names('wd', 5), WD6 = names('wd', 6);
    var cov = function (a, n, ok) {
      a.text(X.id('cov'), fmt('<div class="bza-big">{0}%<small>{1} of {2} requirements tested</small></div>', Math.round(100 * n / RQ.length), n, RQ.length));
      X.tone(a, 'cov', ok ? 'green' : 'red');
    };
    var hot = function (a, on) {
      X.mark(a, RS + ' ' + DSS + ' ' + T6, on ? IMPACT.join(' ').replace('r2', 'r2') : '', 'bza-hot');
      X.mark(a, 'wr3 wd3 wd4', on ? 'wr3 wd3 wd4' : '', 'bza-hw');
    };
    S.push({
      level: 'adv', id: 'traceability', title: 'Traceability and Change Impact', pillar: 'Traceability', file: 'traceability.md',
      tag: 'Link every requirement back to a goal and forward to design and tests, so gaps and change impact are <b>visible</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'r1', 'r2'), say: 'A <b>traceability matrix</b> links each requirement back to the business goal it serves.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS, WG); hot(a, false);
        }, wait: 3600 },
        { line: N.at('r3'), say: 'Forward links connect each requirement to the <b>design items</b> or stories that deliver it.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS, WG + ' ' + WR); hot(a, false);
        }, wait: 3600 },
        { line: N.at('r3'), say: 'And each design item to the <b>tests</b> that prove it. The chain now runs from goal to proof.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T5, WG + ' ' + WR + ' ' + WD5); hot(a, false);
        }, wait: 3600 },
        { line: N.at('h2', 'c1'), say: 'Follow the links and a <b>gap</b> shows: the accounting export has no test. Coverage is 3 of 4, 75%.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T5 + ' gap cov', WG + ' ' + WR + ' ' + WD5); hot(a, false); cov(a, COV5, false);
          X.mark(a, RS, 'r3', 'bza-bad');
        }, wait: 4000 },
        { line: N.at('c2'), say: 'Add test T6 and every requirement is covered: <b>100%</b>.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov', WG + ' ' + WR + ' ' + WD6); hot(a, false); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 3400 },
        { line: N.at('h3', 'x1'), say: 'Two weeks later Finance raises <b>CR-07</b>: the approval limit drops from ¥50,000 to ¥30,000.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov cr', WG + ' ' + WR + ' ' + WD6); hot(a, false); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad'); a.flash(X.id('r2'));
        }, wait: 3800 },
        { line: N.at('x2', 'x3'), say: '<b>Impact analysis</b> follows the links: R3 → S4 → T4 and T5. Four items change, about 3 days of work and retest.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov cr imp', WG + ' ' + WR + ' ' + WD6); hot(a, true); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 4400 },
        { line: N.at('h4', 'd1'), say: 'The owner approves it through <b>change control</b>. The baseline moves to v1.1 and the matrix is updated.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov cr dec', WG + ' ' + WR + ' ' + WD6); hot(a, true); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 4000 },
        { line: N.at('h5', 'm1'), say: 'Without links, “what breaks if we change this?” takes days of guessing. With them, it takes <b>minutes</b>.', run: function (a) {
          X.paint(a, HD + ' goal ' + RS + ' ' + DSS + ' ' + T6 + ' cov moral', WG + ' ' + WR + ' ' + WD6); hot(a, false); cov(a, COV6, true);
          X.mark(a, RS, '', 'bza-bad');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 9. Business rules and decision tables ======================= */
  (function () {
    var X = stage('bza-d-');
    var N = notes('business-rules', [
      ['h1', '# A rule hidden in prose'],
      ['p1', '“Claims need a receipt. Claims outside policy go'],
      ['p2', '  to finance. Over ¥50,000 the director approves too.”'],
      ['b1', ''],
      ['h2', '# Decision table'],
      ['d1', 'Conditions: receipt? within policy? over ¥50,000?'],
      ['d2', 'Actions: return · finance review · manager · director'],
      ['d3', '3 yes/no conditions → 2 × 2 × 2 = 8 columns'],
      ['b2', ''],
      ['h3', '# Simplify with “–” (does not matter)'],
      ['s1', '8 columns → 4 rules (covering 4 + 2 + 1 + 1 = 8)'],
      ['s2', 'Test: ¥12,000 → rule 3 · ¥80,000 → rule 4'],
      ['s3', '  · ¥5,000, no receipt → rule 1'],
      ['b3', ''],
      ['h4', '# Gap found'],
      ['g1', 'Outside policy and over ¥50,000: director too?'],
      ['g2', 'Ask the rule owner; never guess'],
      ['b4', ''],
      ['h5', '# Rule catalogue'],
      ['c1', 'BR-04 · owner: Finance · source: policy v3 §4'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['m1', 'Tables make rules complete and testable']
    ]);
    var COND = ['Receipt attached?', 'Within policy?', 'Over ¥50,000?'];
    var ACT = ['Return to employee', 'Finance review', 'Manager approves', 'Director approves too'];
    /* the rule as code: returns the action indexes */
    var decide = function (r, p, o) { return !r ? [0] : !p ? [1] : o ? [2, 3] : [2]; };
    var FULL = [];
    [1, 0].forEach(function (r) { [1, 0].forEach(function (p) { [1, 0].forEach(function (o) { FULL.push([r, p, o]); }); }); });
    /* simplified rules: condition values (1, 0 or -1 = does not matter) */
    var RULES = [[0, -1, -1], [1, 0, -1], [1, 1, 0], [1, 1, 1]];
    var covers = function (rule) { return rule.filter(function (v) { return v < 0; }).length; };
    var SPAN = RULES.map(function (r) { return Math.pow(2, covers(r)); });
    var match = function (c) { for (var k = 0; k < RULES.length; k++) if (RULES[k].every(function (v, i) { return v < 0 || v === c[i]; })) return k; return -1; };
    /* [amount in yen, receipt, within policy] */
    var CLAIMS = [[12000, 1, 1], [80000, 1, 1], [5000, 0, 1]];
    var HIT = CLAIMS.map(function (c) { return match([c[1], c[2], c[0] > 50000 ? 1 : 0]); });
    check(FULL.length === 8 && sum(SPAN) === 8 && SPAN.join() === '4,2,1,1' && HIT.join() === '2,3,0' &&
      FULL.every(function (c) { var k = match(c); return k >= 0 && decide(c[0], c[1], c[2]).join() === decide(RULES[k][0], RULES[k][1] < 0 ? 1 : RULES[k][1], RULES[k][2] < 0 ? 0 : RULES[k][2]).join(); }), 'business-rules');
    var yn = function (v) { return v < 0 ? '–' : v ? '<span class="bza-y">Y</span>' : '<span class="bza-n">N</span>'; };
    /* table html: cols = list of condition vectors; acts = true to fill actions; hl = highlighted column indexes */
    var table = function (cols, acts, hl, simple) {
      var cell = function (k, inner) { return '<td' + (hl.indexOf(k) >= 0 ? ' class="bza-hl"' : '') + '>' + inner + '</td>'; };
      var head = '<tr><th class="bza-l"></th>' + cols.map(function (c, k) { return '<th' + (hl.indexOf(k) >= 0 ? ' class="bza-hl"' : '') + '>' + (k + 1) + '</th>'; }).join('') + '</tr>';
      var cond = COND.map(function (t, i) { return '<tr><td class="bza-l">' + t + '</td>' + cols.map(function (c, k) { return cell(k, yn(c[i])); }).join('') + '</tr>'; }).join('');
      var act = ACT.map(function (t, j) {
        return '<tr><td class="bza-l"><b>' + t + '</b></td>' + cols.map(function (c, k) {
          var on = decide(c[0], c[1] < 0 ? 1 : c[1], c[2] < 0 ? 0 : c[2]).indexOf(j) >= 0;
          return cell(k, acts && on ? '✓' : '');
        }).join('') + '</tr>';
      }).join('');
      return '<table class="bza-tbl">' + head + cond + act + '</table>' + (simple ? '' : '');
    };
    var html =
      X.I('txt', 20, 30, '“Claims need a receipt. Claims outside policy go to finance. Over ¥50,000 the director approves as well.”<small>Expense policy v3, section 4</small>', { w: 560, cls: 'bza-box gray' }) +
      X.I('cc', 20, 130, hd('Conditions') + COND.map(function (c) { return li(c); }).join(''), { w: 270, cls: 'bza-box blue' }) +
      X.I('ca', 310, 130, hd('Actions') + ACT.map(function (c) { return li(c); }).join(''), { w: 270, cls: 'bza-box green' }) +
      X.I('tbl', 20, 30, '', { w: 560, cls: 'bza-box bza-tblbox gray' }) +
      X.I('cnt', 600, 30, '', { w: 180, cls: 'bza-box bza-ctr purple' }) +
      CLAIMS.map(function (c, k) {
        return X.I('cl' + k, 600, 150 + k * 62, fmt('<b>{0}</b> · {1}<small>→ rule {2}</small>', yen(c[0]), c[1] ? 'with receipt' : 'no receipt', HIT[k] + 1), { w: 180, cls: 'bza-box amber' });
      }).join('') +
      X.I('gapq', 600, 150, hd('Gap?') + 'Outside policy <b>and</b> over ¥50,000: does the director still need to see it?', { w: 180, cls: 'bza-box red' }) +
      X.I('ask', 600, 290, 'Ask the rule owner (Finance). Never guess.', { w: 180, cls: 'bza-tag red' }) +
      X.I('cat', 20, 300, hd('Rule catalogue · BR-04') + 'Claims over ¥50,000 also need director approval. <small>owner: Finance · source: Expense policy v3 §4 · used by: approval routing</small>', { w: 560, cls: 'bza-box purple' }) +
      moral(X, 'Tables make rules complete and testable');
    var tbl = function (a, cols, acts, hl) { a.text(X.id('tbl'), table(cols, acts, hl)); };
    var cnt = function (a, big, small) { a.text(X.id('cnt'), '<div class="bza-big">' + big + '<small>' + small + '</small></div>'); };
    var RET = [4, 5, 6, 7];
    S.push({
      level: 'adv', id: 'business-rules', title: 'Business Rules and Decision Tables', pillar: 'Rules', file: 'decision-table.md',
      tag: 'Pull rules out of prose into a <b>decision table</b>, so every combination has an answer and a test.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'p1', 'p2'), say: 'The expense policy states the approval rule in <b>prose</b>. It reads clearly, but does it cover every case?', run: function (a) {
          X.paint(a, 'txt');
        }, wait: 3600 },
        { line: N.at('h2', 'd1', 'd2'), say: 'Pull out the <b>conditions</b> (questions with yes/no answers) and the <b>actions</b> (what happens).', run: function (a) {
          X.paint(a, 'txt cc ca');
        }, wait: 3800 },
        { line: N.at('d3'), say: 'Three yes/no conditions give 2 × 2 × 2 = <b>8 combinations</b>. Each becomes a column.', run: function (a) {
          X.paint(a, 'tbl cnt'); tbl(a, FULL, false, []); cnt(a, '8', 'combinations');
        }, wait: 3800 },
        { line: N.at('d2'), say: 'Fill in the actions for every column. Columns 5–8 all <b>return</b> the claim: without a receipt, nothing else matters.', run: function (a) {
          X.paint(a, 'tbl cnt'); tbl(a, FULL, true, RET); cnt(a, '8', 'combinations');
        }, wait: 4000 },
        { line: N.at('h3', 's1'), say: 'Merge them with <b>“–”</b> (does not matter): 8 columns become 4 rules, still covering all 8 cases.', run: function (a) {
          X.paint(a, 'tbl cnt'); tbl(a, RULES, true, []); cnt(a, '4', 'rules · 4 + 2 + 1 + 1 = 8');
        }, wait: 4000 },
        { line: N.at('s2', 's3'), say: 'Each claim matches <b>exactly one</b> rule. ¥80,000 with a receipt hits rule 4: manager and director.', run: function (a) {
          X.paint(a, 'tbl cnt cl0 cl1 cl2'); tbl(a, RULES, true, [3]); cnt(a, '4', 'rules · 4 + 2 + 1 + 1 = 8');
        }, wait: 4000 },
        { line: N.at('h4', 'g1', 'g2'), say: 'The table also exposes a <b>question</b> the prose hid. Rule 2 ignores the amount: is that what Finance meant?', run: function (a) {
          X.paint(a, 'tbl cnt gapq ask'); tbl(a, RULES, true, [1]); cnt(a, '4', 'rules · 4 + 2 + 1 + 1 = 8');
        }, wait: 4200 },
        { line: N.at('h5', 'c1'), say: 'Store each rule once in a <b>rule catalogue</b> with an owner and a source, apart from the process. A change then touches one place.', run: function (a) {
          X.paint(a, 'tbl cnt cat'); tbl(a, RULES, true, [3]); cnt(a, '4', 'rules · 4 + 2 + 1 + 1 = 8');
        }, wait: 4200 },
        { line: N.at('h6', 'm1'), say: 'A decision table is <b>complete</b> (every case has an answer) and each column is a ready-made test.', run: function (a) {
          X.paint(a, 'tbl cnt cat moral'); tbl(a, RULES, true, []); cnt(a, '4', 'rules · 4 + 2 + 1 + 1 = 8');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prioritization': {
      facts: [
        ['MoSCoW', 'Must, Should, Could, Won’t (this time); from DSDM, now common in Agile teams'],
        ['Must', 'Without it the release is useless, illegal or unsafe: no workaround'],
        ['60% guide', 'DSDM suggests Musts take no more than about 60% of the effort'],
        ['Other methods', 'Value vs effort grid, weighted scoring, Kano model, cost of delay']
      ],
      pitfalls: ['Everything labelled Must, so the label means nothing.', 'No capacity check: priorities without effort numbers.', 'Won’t items not written down, so they come back every week.'],
      uses: ['Release planning with a fixed date.', 'Negotiating scope with several stakeholder groups.', 'Deciding what to drop when work runs late.'],
      interview: [
        { q: 'A stakeholder insists every item is a Must. What do you do?', a: 'Test each with “would we delay launch without it?” and show the capacity bar. Offer a workaround or a later release for items that fail the test.' },
        { q: 'Why keep Musts below about 60% of the effort?', a: 'Estimates are uncertain. The Shoulds and Coulds act as contingency: drop them if Musts overrun, and the date still holds.' }
      ]
    },
    'traceability': {
      facts: [
        ['RTM', 'Requirements traceability matrix: links between goals, requirements, design and tests'],
        ['Backward trace', 'Requirement → goal: why does this exist?'],
        ['Forward trace', 'Requirement → design → test: is it built and proven?'],
        ['Baseline', 'An approved, versioned set of requirements; changes go through change control']
      ],
      pitfalls: ['A matrix built once for an audit and never updated.', 'Tracing at too fine a level, so upkeep costs more than it saves.', 'Accepting changes in a hallway, outside change control.'],
      uses: ['Impact analysis for change requests.', 'Showing test coverage before go-live.', 'Audits in regulated work (finance, health, safety).'],
      interview: [
        { q: 'How do you estimate the impact of a change request?', a: 'Follow the trace links from the changed requirement to its design items, tests, documents and interfaces, count what changes, estimate each and add retest time.' },
        { q: 'What does a requirement with no backward trace tell you?', a: 'It may not serve any agreed goal. Ask who needs it and why; it may be gold-plating.' }
      ]
    },
    'business-rules': {
      facts: [
        ['Business rule', 'A statement that defines or constrains the business, owned by the business'],
        ['Decision table', 'Conditions × actions; every column is one combination'],
        ['Combinations', 'n yes/no conditions give 2ⁿ columns'],
        ['DMN', 'Decision Model and Notation, an OMG standard for decision tables and models']
      ],
      pitfalls: ['Rules copied into many screens and programs, so one change is missed somewhere.', 'Guessing a missing case instead of asking the owner.', 'Overlapping rules where one case matches two answers.'],
      uses: ['Approval, pricing, discount and eligibility logic.', 'Test design: one test per column.', 'Rule engines that business users can update.'],
      interview: [
        { q: 'Why separate business rules from process models?', a: 'Rules change more often than flows. Kept in one catalogue, a rule change is made once and the process stays stable.' },
        { q: 'How do you check a decision table is complete?', a: 'Count the cases: each rule with k “does not matter” cells covers 2ᵏ cases, and the total must equal 2ⁿ with no overlaps.' }
      ]
    }
  });
})();
