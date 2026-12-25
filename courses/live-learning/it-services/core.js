/* IT Services & System Integration track: Foundations lessons (level 'core'):
 * how IT services firms make money, T&M vs fixed price, 請負 vs 準委任, and the SI value chain.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); notes are written as
 * [key, text] pairs and steps find their lines by key (N.at('key')), so translations stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items, wires() draws exactly the
 * listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with itsv-).
 *
 * This file also defines window.ITSV, the small toolkit the other level files of this track reuse
 * (core.js is always loaded first). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var K = window.ITSV = {
    I: LL.item, svg: LL.svg, wire: LL.wire, TONES: TONES,
    /* set exactly one tone on ids */
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return K.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* fill {0} {1} … in a sentence; the whole template is one string for translation */
    fm: function (s) { var args = arguments; return String(s).replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); },
    yen: function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    check: function (ok, msg) { if (!ok) throw new Error('it-services: data drifted: ' + msg); },
    /* notes panel from [key, text] pairs: { code, at(key, ...) -> line index or array } */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('it-services ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* show exactly the ids in `on` (space-separated string or array) among `all` */
    paint: function (a, all, on) {
      var list = Array.isArray(on) ? on : on.split(/\s+/).filter(Boolean), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = Array.isArray(on) ? on : on.split(/\s+/).filter(Boolean), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* class c on exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var keep = {};
      on.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    /* set a bar's width in px */
    width: function (a, id, px) { a.css(id, 'width', Math.max(0, Math.round(px)) + 'px'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="itsv-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    /* a Japanese term: kanji · reading · English */
    jp: function (j, r, e) {
      return '<span class="itsv-jp">' + j + '</span> <span class="itsv-ro">' + r + '</span>' + (e ? ' <span class="itsv-en">· ' + e + '</span>' : '');
    },
    /* a step maker for one lesson: cfg { all, wires, side } -> step({ line, say, on, w, side: [title, row…], run, wait }) */
    stepper: function (cfg) {
      return function (o) {
        return { line: o.line, say: o.say, wait: o.wait || 3800, run: function (a) {
          var on = Array.isArray(o.on) ? o.on.slice() : (o.on || '').split(/\s+/).filter(Boolean);
          if (cfg.side && o.side) {
            a.text(cfg.side, K.hd(o.side[0]) + o.side.slice(1).map(function (r) { return K.li(r); }).join(''));
            on.push(cfg.side);
          }
          K.paint(a, cfg.all, on);
          K.wires(a, cfg.wires || [], o.w || []);
          if (o.run) o.run(a);
        } };
      };
    },
    /* a vertical bar standing on baseline y0 (or hanging below it when v < 0) */
    vbar: function (a, id, y0, v, px) {
      var h = Math.max(2, Math.round(Math.abs(v) * px));
      a.css(id, 'height', h + 'px');
      a.css(id, 'top', (v >= 0 ? y0 - h : y0) + 'px');
    },
    moral: function (id, x, y, w, text) { return LL.item(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral itsv-moral hidden' }); }
  };

  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. How an IT services firm earns money ======================= */
  var N1 = K.notes('its-revenue-lines', [
    ['h', '# How an IT services firm earns money'],
    ['sell', 'It sells people’s time and know-how, not a box'],
    ['', ''],
    ['h2', '# Five service lines'],
    ['l1', '1. Consulting: IT strategy, plans, advice'],
    ['l2', '2. System integration (SI): build and connect systems'],
    ['l3', '3. Maintenance & operations: keep systems running'],
    ['l4', '4. Outsourcing: run a whole IT function for a fee'],
    ['l5', '5. Resale: licences and hardware, thin margin'],
    ['', ''],
    ['h3', '# Two kinds of revenue'],
    ['proj', 'Project: one-off, must be won again'],
    ['rec', 'Recurring: monthly fees, renewed each year'],
    ['', ''],
    ['h4', '# Gross margin = (revenue − delivery cost) ÷ revenue'],
    ['mix', 'The mix of lines sets the firm’s profit'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '受託開発 jutaku kaihatsu · contract development'],
    ['j2', '保守運用 hoshu unyou · maintenance & operations']
  ]);
  /* Sakura Systems (fictional), one fiscal year: [line, revenue ¥M, gross margin %, tone, recurring?] */
  var L1 = [
    ['Consulting', 800, 40, 'purple', 0],
    ['System integration', 4600, 25, 'blue', 0],
    ['Maintenance & ops', 3000, 30, 'green', 1],
    ['Outsourcing', 1000, 20, 'amber', 1],
    ['Resale', 600, 8, 'gray', 0]
  ];
  var L1_REV = K.sum(L1.map(function (r) { return r[1]; }));
  var L1_GP = L1.map(function (r) { return r[1] * r[2] / 100; });
  var L1_GPT = K.sum(L1_GP);
  var L1_GPM = Math.round(1000 * L1_GPT / L1_REV) / 10;
  var L1_RECV = K.sum(L1.filter(function (r) { return r[4]; }).map(function (r) { return r[1]; }));
  var L1_RECP = Math.round(100 * L1_RECV / L1_REV);
  K.check(L1_REV === 10000 && L1_GPT === 2618 && L1_GPM === 26.2 && L1_RECV === 4000 && L1_RECP === 40, 'its-revenue-lines');
  var L1_PX = 230 / 4600;              /* bar px per ¥M */
  var L1_Y = function (k) { return 96 + k * 46; };
  var L1_LAB = K.ids('itsv-c1-l', 5), L1_BAR = K.ids('itsv-c1-b', 5);
  var L1_BARS = L1_LAB.concat(L1_BAR);
  var L1_ALL = L1_BARS.concat(['itsv-c1-cl', 'itsv-c1-fm', 'itsv-c1-ax', 'itsv-c1-sp', 'itsv-c1-sr', 'itsv-c1-st', 'itsv-c1-side', 'itsv-c1-moral']);
  var L1_W = ['itsv-c1-w0', 'itsv-c1-w1'];
  /* bars: mode 'rev' (revenue) or 'gp' (gross profit), `upTo` lines visible */
  var l1Bars = function (a, mode, upTo) {
    L1.forEach(function (r, k) {
      var v = mode === 'gp' ? L1_GP[k] : r[1];
      K.width(a, 'itsv-c1-b' + k, Math.max(v * L1_PX, 26));
      a.text('itsv-c1-b' + k, '<span>' + (mode === 'gp' ? yen(v) + 'M · ' + r[2] + '%' : yen(v) + 'M') + '</span>');
      K.tone(a, 'itsv-c1-b' + k, r[3]);
    });
    a.text('itsv-c1-ax', mode === 'gp' ? 'Sakura Systems · gross profit by line (¥M · margin)' : 'Sakura Systems · revenue by service line (¥M, one year)');
    return L1_BARS.filter(function (id) { return +id.slice(-1) < upTo; });
  };
  var l1Side = function (a, title, rows) { a.text('itsv-c1-side', hd(title) + rows.map(function (r) { return li(r); }).join('')); };
  S.push({
    level: 'core', id: 'its-revenue-lines', title: 'How an IT Services Firm Earns Money', pillar: 'Business model', file: 'revenue.md',
    tag: 'An IT services firm sells <b>people’s time and know-how</b>; its mix of service lines decides its profit.',
    code: N1.code,
    html: svg(wire('itsv-c1-w0', 'M 262 150 L 432 150', {}) + wire('itsv-c1-w1', 'M 432 210 L 262 210', {})) +
      I('itsv-c1-cl', 40, 120, hd('Client') + '<b>Midori Bank</b>' + li('Needs a new loan system, and someone to run it'), { w: 220, cls: 'card blue hidden' }) +
      I('itsv-c1-fm', 436, 120, hd('IT services firm') + '<b>Sakura Systems</b>' + li('1,200 engineers, no product of its own'), { w: 220, cls: 'card green hidden' }) +
      I('itsv-c1-ax', 20, 60, 'Sakura Systems · revenue by service line (¥M, one year)', { w: 440, cls: 'itsv-cap hidden' }) +
      L1.map(function (r, k) {
        return I('itsv-c1-l' + k, 20, L1_Y(k), r[0], { w: 150, h: 32, cls: 'itsv-blab hidden' }) +
          I('itsv-c1-b' + k, 180, L1_Y(k), '', { w: 40, h: 32, cls: 'itsv-bar ' + r[3] + ' hidden' });
      }).join('') +
      I('itsv-c1-sp', 20, 340, '', { w: Math.round(440 * (100 - L1_RECP) / 100), h: 46, cls: 'itsv-seg itsv-seg-l blue hidden' }) +
      I('itsv-c1-sr', 20 + Math.round(440 * (100 - L1_RECP) / 100), 340, '', { w: Math.round(440 * L1_RECP / 100), h: 46, cls: 'itsv-seg itsv-seg-r green hidden' }) +
      I('itsv-c1-st', 20, 312, fm('Total revenue {0}M', yen(L1_REV)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-c1-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-c1-moral', 0, 400, 800, 'You sell hours and skill: the mix of lines sets the margin'),
    steps: [
      { line: N1.at('h', 'sell'), say: 'An IT services firm has <b>no product of its own</b>: it sells its engineers’ time and know-how to clients like a bank.', run: function (a) {
        K.paint(a, L1_ALL, 'itsv-c1-cl itsv-c1-fm');
        K.wires(a, L1_W, L1_W);
        a.send('itsv-c1-fm', 'itsv-c1-cl', 'engineers');
        a.later(700, function () { a.send('itsv-c1-cl', 'itsv-c1-fm', '¥'); });
      }, wait: 3600 },
      { line: N1.at('h2', 'l1'), say: '<b>Consulting</b> is the smallest line but the most profitable: advice and plans, often before any system is built.', run: function (a) {
        var on = l1Bars(a, 'rev', 1);
        l1Side(a, 'Consulting', ['IT strategy, a system roadmap, choosing a package.', 'Senior people, high day rates, little risk.']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 3400 },
      { line: N1.at('l2'), say: '<b>System integration</b> (SI) is the biggest line: design, build and connect systems for one client, as a project.', run: function (a) {
        var on = l1Bars(a, 'rev', 2);
        l1Side(a, 'System integration (SI)', ['Build a new system, or join several systems and packages together.', 'Large teams for months; revenue ends when the project ends.']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
        a.flash('itsv-c1-b1');
      }, wait: 3600 },
      { line: N1.at('l3'), say: 'After go-live the system must be kept running: <b>maintenance & operations</b> bring a monthly fee for years.', run: function (a) {
        var on = l1Bars(a, 'rev', 3);
        l1Side(a, 'Maintenance & operations', ['Fix bugs, apply patches, watch the system, answer users.', 'A fixed monthly fee, renewed every year.']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 3400 },
      { line: N1.at('l4', 'l5'), say: '<b>Outsourcing</b> runs a whole IT function for a fee; <b>resale</b> of licences and hardware adds revenue at a thin margin.', run: function (a) {
        var on = l1Bars(a, 'rev', 5);
        l1Side(a, 'Outsourcing and resale', ['<b>Outsourcing</b>: the firm runs the client’s help desk or data centre.', '<b>Resale</b>: a client buys servers or licences through the firm; most of the price goes to the maker.']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 3800 },
      { line: N1.at('h3', 'proj', 'rec'), say: fm('Of {0}M revenue, <b>{1}%</b> is recurring (maintenance and outsourcing); the rest must be won again every year.', yen(L1_REV), L1_RECP), run: function (a) {
        var on = l1Bars(a, 'rev', 5);
        a.text('itsv-c1-sp', '<span>Project</span><b>' + (100 - L1_RECP) + '%</b>');
        a.text('itsv-c1-sr', '<span>Recurring</span><b>' + L1_RECP + '%</b>');
        l1Side(a, 'Project vs recurring', ['Project revenue is lumpy: a lost bid leaves engineers idle.', 'Recurring revenue is steady, so investors and banks value it more.']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side', 'itsv-c1-sp', 'itsv-c1-sr', 'itsv-c1-st']));
        K.wires(a, L1_W, []);
      }, wait: 3800 },
      { line: N1.at('h4'), say: fm('Now the <b>gross profit</b> of each line: revenue minus the cost of the people and goods delivered. In total {0}M, or {1}%.', yen(L1_GPT), L1_GPM), run: function (a) {
        var on = l1Bars(a, 'gp', 5);
        l1Side(a, 'Gross margin', [fm('SI: {0}M revenue × 25% = {1}M.', yen(L1[1][1]), yen(L1_GP[1])), fm('Resale: {0}M × 8% = only {1}M.', yen(L1[4][1]), yen(L1_GP[4])), fm('Whole firm: <b>{0}%</b> gross margin.', L1_GPM)]);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
      }, wait: 4000 },
      { line: N1.at('mix'), say: 'So the <b>mix</b> matters: more consulting and maintenance lifts the margin; more resale grows revenue but barely adds profit.', run: function (a) {
        var on = l1Bars(a, 'gp', 5);
        l1Side(a, 'Reading the mix', ['High margin: consulting, maintenance.', 'Big but medium margin: SI.', 'Low margin: resale, large outsourcing deals.', 'Leaders watch the mix, not only total revenue.']);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side']));
        K.wires(a, L1_W, []);
        a.flash('itsv-c1-b0'); a.flash('itsv-c1-b2');
      }, wait: 3800 },
      { line: N1.at('h5', 'j1', 'j2'), say: 'In Japan, building a system to a client’s order is <b>受託開発</b>, and keeping it running is <b>保守運用</b>.', run: function (a) {
        var on = l1Bars(a, 'gp', 5);
        l1Side(a, 'Japanese terms', [jp('受託開発', 'jutaku kaihatsu', 'contract development'), jp('保守運用', 'hoshu unyou', 'maintenance & operations'), jp('SIer', 'esu-ai-yaa', 'system integrator')]);
        K.paint(a, L1_ALL, on.concat(['itsv-c1-ax', 'itsv-c1-side', 'itsv-c1-moral']));
        K.wires(a, L1_W, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Time & materials vs fixed price ======================= */
  var N2 = K.notes('its-tm-fixed', [
    ['h', '# Two ways to price the same work'],
    ['est', 'Estimate: 20 person-months × ¥1,000,000'],
    ['', ''],
    ['h2', '# Time & materials (T&M)'],
    ['tm1', '- Client pays for the effort actually used'],
    ['tm2', '- Overrun? The client pays more'],
    ['', ''],
    ['h3', '# Fixed price'],
    ['fp1', '- One price for an agreed scope'],
    ['fp2', '- Vendor adds a risk buffer (here 15%)'],
    ['fp3', '- Overrun? The vendor’s margin shrinks'],
    ['', ''],
    ['h4', '# Who carries the risk?'],
    ['r1', 'T&M → the client · Fixed price → the vendor'],
    ['', ''],
    ['h5', '# Choosing'],
    ['c1', 'Clear, stable scope → fixed price'],
    ['c2', 'Unclear or changing scope → T&M'],
    ['c3', 'Middle ground: capped T&M, or price phase by phase']
  ]);
  /* fixed data: estimate in person-months (pm), rate and cost per pm in ¥M, buffer % */
  var T2 = { pm: 20, rate: 1.0, cost: 0.7, buffer: 15 };
  var T2_PRICE = Math.round(T2.pm * T2.rate * (100 + T2.buffer)) / 100;           /* fixed price ¥M */
  var T2_CASES = [20, 26, 30];                                                     /* actual effort, pm */
  var t2 = function (pm) {
    var cost = Math.round(pm * T2.cost * 10) / 10, tm = Math.round(pm * T2.rate * 10) / 10;
    return { cost: cost, tm: tm, tmM: Math.round((tm - cost) * 10) / 10, fpM: Math.round((T2_PRICE - cost) * 10) / 10,
      tmP: Math.round(1000 * (tm - cost) / tm) / 10, fpP: Math.round(1000 * (T2_PRICE - cost) / T2_PRICE) / 10 };
  };
  var T2_R = T2_CASES.map(t2);
  var T2_BE = Math.round(10 * T2_PRICE / T2.cost) / 10;                          /* break-even effort for fixed price */
  K.check(T2_PRICE === 23 && T2_R[0].tmM === 6 && T2_R[0].fpM === 9 && T2_R[1].tm === 26 && T2_R[1].cost === 18.2 &&
    T2_R[1].fpM === 4.8 && T2_R[1].tmM === 7.8 && T2_R[2].fpM === 2 && T2_R[2].fpP === 8.7 && T2_R[1].fpP === 20.9 && T2_BE === 32.9, 'its-tm-fixed');
  var T2_Y0 = 330, T2_PX = 6.6;
  var T2_BARS = ['itsv-c2-tr', 'itsv-c2-tc', 'itsv-c2-fr', 'itsv-c2-fc'];
  var T2_ALL = T2_BARS.concat(['itsv-c2-tt', 'itsv-c2-ft', 'itsv-c2-tl', 'itsv-c2-fl', 'itsv-c2-tm', 'itsv-c2-fm', 'itsv-c2-sc', 'itsv-c2-be', 'itsv-c2-side', 'itsv-c2-moral']);
  /* ids shown for case k (`which`: 'tm', 'fp' or 'both'); also sets every bar and label */
  var t2Case = function (a, k, which) {
    var r = T2_R[k];
    a.text('itsv-c2-sc', fm('Actual effort: <b>{0} person-months</b>', T2_CASES[k]));
    K.vbar(a, 'itsv-c2-tr', T2_Y0, r.tm, T2_PX); a.text('itsv-c2-tr', '<span>' + yen(r.tm * 1e6) + '</span>');
    K.vbar(a, 'itsv-c2-tc', T2_Y0, r.cost, T2_PX); a.text('itsv-c2-tc', '<span>' + yen(r.cost * 1e6) + '</span>');
    K.vbar(a, 'itsv-c2-fr', T2_Y0, T2_PRICE, T2_PX); a.text('itsv-c2-fr', '<span>' + yen(T2_PRICE * 1e6) + '</span>');
    K.vbar(a, 'itsv-c2-fc', T2_Y0, r.cost, T2_PX); a.text('itsv-c2-fc', '<span>' + yen(r.cost * 1e6) + '</span>');
    a.text('itsv-c2-tm', fm('Margin {0} · {1}%', yen(r.tmM * 1e6), r.tmP));
    a.text('itsv-c2-fm', fm('Margin {0} · {1}%', yen(r.fpM * 1e6), r.fpP));
    K.tone(a, 'itsv-c2-fm', r.fpP < 15 ? 'red' : r.fpP < 25 ? 'amber' : 'green');
    K.tone(a, 'itsv-c2-tm', 'green');
    var on = ['itsv-c2-tt', 'itsv-c2-ft', 'itsv-c2-tl', 'itsv-c2-fl', 'itsv-c2-sc'];
    if (which !== 'fp') on = on.concat(['itsv-c2-tr', 'itsv-c2-tc', 'itsv-c2-tm']);
    if (which !== 'tm') on = on.concat(['itsv-c2-fr', 'itsv-c2-fc', 'itsv-c2-fm']);
    return on;
  };
  var st2 = K.stepper({ all: T2_ALL, side: 'itsv-c2-side' });
  S.push({
    level: 'core', id: 'its-tm-fixed', title: 'Time & Materials vs Fixed Price', pillar: 'Pricing', file: 'pricing.md',
    tag: 'The same project can be sold by the hour or for one price: the choice decides <b>who pays for an overrun</b>.',
    code: N2.code,
    html:
      I('itsv-c2-sc', 20, 16, '', { w: 440, cls: 'itsv-tag blue hidden' }) +
      I('itsv-c2-be', 20, 16, fm('Fixed price breaks even at <b>{0} person-months</b>', T2_BE), { w: 440, cls: 'itsv-tag red hidden' }) +
      I('itsv-c2-tt', 30, 62, hd('Time & materials'), { w: 190, cls: 'itsv-c hidden' }) +
      I('itsv-c2-ft', 250, 62, hd('Fixed price'), { w: 190, cls: 'itsv-c hidden' }) +
      I('itsv-c2-tr', 44, 200, '', { w: 74, h: 100, cls: 'itsv-vbar blue hidden' }) +
      I('itsv-c2-tc', 128, 200, '', { w: 74, h: 100, cls: 'itsv-vbar gray hidden' }) +
      I('itsv-c2-fr', 264, 200, '', { w: 74, h: 100, cls: 'itsv-vbar purple hidden' }) +
      I('itsv-c2-fc', 348, 200, '', { w: 74, h: 100, cls: 'itsv-vbar gray hidden' }) +
      I('itsv-c2-tl', 30, T2_Y0 + 4, '<span>Client pays</span><span>Vendor cost</span>', { w: 190, cls: 'itsv-c2-lab hidden' }) +
      I('itsv-c2-fl', 250, T2_Y0 + 4, '<span>Client pays</span><span>Vendor cost</span>', { w: 190, cls: 'itsv-c2-lab hidden' }) +
      I('itsv-c2-tm', 30, 366, '', { w: 200, cls: 'itsv-tag green hidden' }) +
      I('itsv-c2-fm', 250, 366, '', { w: 200, cls: 'itsv-tag green hidden' }) +
      I('itsv-c2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-c2-moral', 0, 406, 800, 'T&M: the client carries the risk · Fixed: the vendor does'),
    steps: [
      st2({ line: N2.at('h', 'est'), say: fm('Sakura Systems estimates a project at <b>{0} person-months</b> (人月: one engineer for one month), sold at {1} each.', T2.pm, yen(T2.rate * 1e6)),
        on: 'itsv-c2-tt itsv-c2-ft',
        side: ['The estimate', fm('{0} person-months × {1} = {2}.', T2.pm, yen(T2.rate * 1e6), yen(T2.pm * T2.rate * 1e6)), fm('Each person-month costs Sakura about {0} (salary, office, overhead).', yen(T2.cost * 1e6)), 'Now: how should the price work?'] }),
      st2({ line: N2.at('h2', 'tm1'), say: fm('With <b>time & materials</b>, the client pays for the effort actually used: on plan that is {0}, leaving a {1} margin.', yen(T2_R[0].tm * 1e6), yen(T2_R[0].tmM * 1e6)),
        run: function (a) { a.show(t2Case(a, 0, 'tm')); },
        side: ['Time & materials (T&M)', 'Monthly timesheets × the agreed rate.', 'The vendor earns the same margin on every hour.', 'The client sees the bill grow if the work grows.'] }),
      st2({ line: N2.at('h3', 'fp1', 'fp2'), say: fm('With a <b>fixed price</b>, Sakura adds a {0}% risk buffer and quotes {1} for the agreed scope, whatever the effort.', T2.buffer, yen(T2_PRICE * 1e6)),
        run: function (a) { a.show(t2Case(a, 0, 'both')); },
        side: ['Fixed price', fm('{0} + {1}% buffer = {2}.', yen(T2.pm * T2.rate * 1e6), T2.buffer, yen(T2_PRICE * 1e6)), fm('On plan, the margin is {0}%, higher than T&M: the reward for taking the risk.', T2_R[0].fpP)] }),
      st2({ line: N2.at('tm2', 'fp3'), say: fm('Now the work takes <b>{0} person-months</b>. Under T&M the client pays {1}; under a fixed price the margin falls to {2}%.', T2_CASES[1], yen(T2_R[1].tm * 1e6), T2_R[1].fpP),
        run: function (a) { a.show(t2Case(a, 1, 'both')); a.flash('itsv-c2-fm'); },
        side: ['A 30% overrun', fm('T&M: the bill grows to {0}; Sakura still makes {1}%.', yen(T2_R[1].tm * 1e6), T2_R[1].tmP), fm('Fixed: revenue stays {0}; cost rises to {1}.', yen(T2_PRICE * 1e6), yen(T2_R[1].cost * 1e6))] }),
      st2({ line: N2.at('fp3'), say: fm('At {0} person-months the fixed-price margin is almost gone ({1}%); beyond <b>{2}</b> Sakura loses money.', T2_CASES[2], T2_R[2].fpP, T2_BE),
        run: function (a) { var on = t2Case(a, 2, 'both'); on[on.indexOf('itsv-c2-sc')] = 'itsv-c2-be'; a.show(on); a.hide('itsv-c2-sc'); a.flash('itsv-c2-fc'); },
        side: ['Break-even', fm('Fixed price {0} ÷ cost {1} per person-month = {2} person-months.', yen(T2_PRICE * 1e6), yen(T2.cost * 1e6), T2_BE), 'Past that, every extra month is a loss: a “red project”.'] }),
      st2({ line: N2.at('h4', 'r1'), say: 'So the pricing model decides <b>who carries the risk</b> of an overrun: the client under T&M, the vendor under a fixed price.',
        run: function (a) { a.show(t2Case(a, 1, 'both')); },
        side: ['Who carries the risk?', '<b>T&M</b>: the client carries the cost risk; the vendor must still work well.', '<b>Fixed</b>: the vendor carries the cost risk, so it prices a buffer and guards the scope.', 'Change requests protect a fixed price when the client adds work.'] }),
      st2({ line: N2.at('h5', 'c1', 'c2', 'c3'), say: 'A fixed price suits a <b>clear, stable scope</b>; T&M suits unclear or changing work. Many deals mix them phase by phase.',
        run: function (a) { a.show(t2Case(a, 0, 'both')); },
        side: ['Choosing a model', '<b>Fixed</b>: a well-defined build after requirements are signed.', '<b>T&M</b>: discovery, requirements, agile teams, support.', '<b>Mixed</b>: T&M with a cap, or a new price for each phase.'] }),
      st2({ line: N2.at('r1', 'c3'), say: 'In Japan, fixed-price building is usually a <b>請負</b> contract and effort-based work a <b>準委任</b> contract: the next lesson.',
        on: 'itsv-c2-moral',
        run: function (a) { a.show(t2Case(a, 1, 'both')); },
        side: ['Japanese names', jp('一括請負', 'ikkatsu ukeoi', 'a fixed price for a result'), jp('準委任', 'jun-inin', 'paid for work done with care'), jp('人月単価', 'ningetsu tanka', 'rate per person-month')] })
    ]
  });

  /* ======================= 3. 請負 vs 準委任 vs 派遣 ======================= */
  var N3 = K.notes('its-ukeoi-junin', [
    ['h', '# Three ways to buy IT work in Japan'],
    ['u', '請負 ukeoi · a contract for a finished result'],
    ['j', '準委任 jun-inin · quasi-mandate: perform work with care'],
    ['d', '派遣 haken · worker dispatch: the client directs staff'],
    ['', ''],
    ['h2', '# What is promised'],
    ['p1', '請負: complete the deliverable'],
    ['p2', '準委任: do the work with professional care (善管注意義務)'],
    ['', ''],
    ['h3', '# When and how it is paid'],
    ['m1', '請負: on acceptance (検収) of the result'],
    ['m2', '準委任: by effort, or on a result (成果完成型, since 2020)'],
    ['', ''],
    ['h4', '# Who gives daily instructions'],
    ['i1', '請負 / 準委任: the vendor’s own leader'],
    ['i2', '派遣: the client, under a dispatch contract'],
    ['i3', 'Client directing vendor staff under 請負 = 偽装請負 (illegal)'],
    ['', ''],
    ['h5', '# If the result is defective'],
    ['f1', '請負: 契約不適合責任 · repair, price cut or damages'],
    ['f2', '(the 2020 Civil Code reform replaced 瑕疵担保責任)'],
    ['', ''],
    ['h6', '# Typical use in SI projects'],
    ['t1', '要件定義 → 準委任 · design–build–test → 請負'],
    ['t2', '保守運用 → 準委任, usually a monthly fee']
  ]);
  /* rows of the comparison table: [row title, 請負, 準委任, 派遣] */
  var T3 = [
    ['What is promised', 'A finished deliverable', 'Work done with professional care', 'Workers’ labour'],
    ['Paid for', 'The result, at acceptance', 'Effort (or a result: 成果完成型)', 'Hours worked'],
    ['Daily instructions', 'Vendor’s leader', 'Vendor’s leader', 'The client'],
    ['If defective', '契約不適合責任', 'Duty of care only', 'Client manages quality'],
    ['Typical work', 'Design, build, test', 'Requirements, maintenance', 'Staff inside client teams']
  ];
  var T3_COLS = [['請負', 'ukeoi', 'blue'], ['準委任', 'jun-inin', 'green'], ['派遣', 'haken', 'amber']];
  K.check(T3.length === 5 && T3.every(function (r) { return r.length === 4; }), 'its-ukeoi-junin');
  var T3_X = function (c) { return 170 + c * 206; }, T3_Y = function (r) { return 100 + r * 58; };
  var T3_RH = K.ids('itsv-c3-h', 5), T3_CH = K.ids('itsv-c3-k', 3);
  var T3_CELL = [];
  T3.forEach(function (r, i) { T3_COLS.forEach(function (c, j) { T3_CELL.push('itsv-c3-r' + i + 'c' + j); }); });
  var t3Rows = function (n) { var on = T3_CH.slice(); for (var i = 0; i < n; i++) { on.push(T3_RH[i]); for (var j = 0; j < 3; j++) on.push('itsv-c3-r' + i + 'c' + j); } return on; };
  var T3_SCN = ['itsv-c3-cm', 'itsv-c3-vl', 'itsv-c3-en', 'itsv-c3-warn', 'itsv-c3-ok'];
  var T3_W = ['itsv-c3-w0', 'itsv-c3-w1', 'itsv-c3-w2'];
  var T3_ALL = T3_RH.concat(T3_CH, T3_CELL, T3_SCN, ['itsv-c3-moral']);
  var st3 = K.stepper({ all: T3_ALL, wires: T3_W });
  var t3Hot = function (a, row) { K.mark(a, T3_CELL, row < 0 ? [] : [0, 1, 2].map(function (j) { return 'itsv-c3-r' + row + 'c' + j; }), 'itsv-on'); };
  S.push({
    level: 'core', id: 'its-ukeoi-junin', title: '請負, 準委任 and 派遣: Japanese Contract Types', pillar: 'Contracts', file: 'contracts.md',
    tag: 'Japanese IT work is bought as a <b>result</b> (請負), as <b>careful work</b> (準委任) or as <b>staff</b> (派遣), and each sets who directs the team.',
    code: N3.code,
    html: svg(wire('itsv-c3-w0', 'M 200 140 L 200 262', { cls: 'itsv-wr itsv-thick' }) + wire('itsv-c3-w1', 'M 560 140 L 560 262', { cls: 'itsv-wg' }) +
        wire('itsv-c3-w2', 'M 610 300 L 646 300', { cls: 'itsv-wg' })) +
      T3_COLS.map(function (c, j) {
        return I('itsv-c3-k' + j, T3_X(j), 50, '<b class="itsv-jp">' + c[0] + '</b><small>' + c[1] + '</small>', { w: 196, h: 42, cls: 'itsv-node itsv-on ' + c[2] + ' hidden' });
      }).join('') +
      T3.map(function (r, i) {
        return I('itsv-c3-h' + i, 6, T3_Y(i), r[0], { w: 152, h: 52, cls: 'itsv-blab hidden' }) +
          T3_COLS.map(function (c, j) { return I('itsv-c3-r' + i + 'c' + j, T3_X(j), T3_Y(i), r[j + 1], { w: 196, h: 52, cls: 'itsv-node ' + c[2] + ' hidden' }); }).join('');
      }).join('') +
      I('itsv-c3-cm', 90, 64, hd('Client manager') + 'Midori Bank', { w: 220, cls: 'card blue hidden' }) +
      I('itsv-c3-vl', 450, 64, hd('Vendor leader') + 'Sakura Systems', { w: 220, cls: 'card green hidden' }) +
      I('itsv-c3-en', 450, 266, hd('Vendor engineers') + 'Sakura Systems', { w: 160, cls: 'card green hidden' }) +
      I('itsv-c3-warn', 300, 180, '<b>偽装請負</b> · disguised contracting: the client directs vendor staff without a dispatch contract', { w: 300, cls: 'itsv-tag red hidden' }) +
      I('itsv-c3-ok', 650, 266, hd('Requests') + 'Go through the vendor leader', { w: 140, cls: 'card gray hidden' }) +
      K.moral('itsv-c3-moral', 0, 400, 800, 'Know what you promised: a result, careful work, or staff'),
    steps: [
      st3({ line: N3.at('h', 'u', 'j', 'd'), say: 'Japanese IT work is bought in three main forms: <b>請負</b> (a result), <b>準委任</b> (careful work) and <b>派遣</b> (dispatched staff).', on: T3_CH,
        run: function (a) { t3Hot(a, -1); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('h2', 'p1', 'p2'), say: 'Under <b>請負</b> the vendor promises a finished deliverable; under <b>準委任</b> it promises to do the work with professional care, not a result.', on: t3Rows(1),
        run: function (a) { t3Hot(a, 0); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('h3', 'm1', 'm2'), say: '請負 is paid when the client <b>accepts</b> (検収) the result. 準委任 is paid for effort, or, since the 2020 Civil Code reform, it can be tied to a result.', on: t3Rows(2),
        run: function (a) { t3Hot(a, 1); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('h4', 'i1', 'i2'), say: 'Under 請負 and 準委任 the <b>vendor’s own leader</b> directs the engineers. Only under 派遣 may the client give them daily instructions.', on: t3Rows(3),
        run: function (a) { t3Hot(a, 2); a.move('itsv-c3-en', 450, 266); } }),
      st3({ line: N3.at('i3'), say: 'If a client manager directs vendor engineers under a 請負 or 準委任 contract, that is <b>偽装請負</b>, disguised contracting, and it breaks labour law.',
        on: 'itsv-c3-cm itsv-c3-vl itsv-c3-en itsv-c3-warn', w: 'itsv-c3-w0',
        run: function (a) { a.move('itsv-c3-en', 120, 266); a.send('itsv-c3-cm', 'itsv-c3-en', 'Do this today', 'bad'); } }),
      st3({ line: N3.at('i1', 'i3'), say: 'The legal route: requests go to the <b>vendor leader</b>, who assigns the work to the team.',
        on: 'itsv-c3-cm itsv-c3-vl itsv-c3-en itsv-c3-ok', w: 'itsv-c3-w1 itsv-c3-w2',
        run: function (a) { a.move('itsv-c3-en', 450, 266); a.send('itsv-c3-cm', 'itsv-c3-vl', 'Request'); a.later(700, function () { a.send('itsv-c3-vl', 'itsv-c3-en', 'Task', 'ok'); }); } }),
      st3({ line: N3.at('h5', 'f1', 'f2'), say: 'If a 請負 result is defective, the vendor owes <b>契約不適合責任</b>: repair, a price cut or damages. 準委任 owes a duty of care, not a result.', on: t3Rows(4),
        run: function (a) { a.move('itsv-c3-en', 450, 266); t3Hot(a, 3); } }),
      st3({ line: N3.at('h6', 't1', 't2'), say: 'A common pattern: <b>requirements</b> under 準委任 (the result is still unclear), <b>design to test</b> under 請負, and maintenance under 準委任 again.', on: t3Rows(5).concat(['itsv-c3-moral']),
        run: function (a) { a.move('itsv-c3-en', 450, 266); t3Hot(a, 4); } })
    ]
  });

  /* ======================= 4. The SI value chain and cash ======================= */
  var N4 = K.notes('its-value-chain', [
    ['h', '# From first contact to maintenance'],
    ['c1', '1. RFP (提案依頼書): the client describes its need'],
    ['c2', '2. Proposal & estimate (提案・見積)'],
    ['c3', '3. Contract (契約): 請負 or 準委任'],
    ['c4', '4. Delivery: requirements → design → build → test'],
    ['c5', '5. Acceptance (検収) → invoice (請求)'],
    ['c6', '6. Maintenance & operations (保守運用)'],
    ['', ''],
    ['h2', '# Winning costs money'],
    ['w1', 'Proposals are unpaid: win 3 of 10, and the 7 lost'],
    ['w2', 'are paid for by the margin of the 3 won'],
    ['', ''],
    ['h3', '# Cash comes late'],
    ['k1', 'Engineers are paid every month'],
    ['k2', 'A 請負 project is invoiced at acceptance'],
    ['k3', 'Payment often comes at the end of the next month'],
    ['k4', 'Milestone payments shrink the cash gap'],
    ['', ''],
    ['h4', '# The chain loops'],
    ['l1', 'Maintenance finds the next improvement → a new project']
  ]);
  var V4 = [['RFP', '提案依頼', 'gray'], ['Proposal', '提案・見積', 'purple'], ['Contract', '契約', 'blue'], ['Delivery', '開発', 'green'],
    ['Acceptance', '検収', 'amber'], ['Invoice', '請求', 'amber'], ['Maintenance', '保守運用', 'green']];
  var V4_BIDS = 10, V4_WON = 3;
  /* a 6-month 請負 project: cost ¥3M per month, price ¥24M; invoiced at acceptance (month 6), paid in month 7.
     Milestones: ¥8M invoiced at months 2, 4, 6, each paid the month after. Cumulative cash per month 1–7 (¥M). */
  var V4_COST = 3, V4_PRICE = 24, V4_MONTHS = 7, V4_MSPAY = 8;
  var v4Cash = function (pays) {
    var c = 0, out = [];
    for (var m = 1; m <= V4_MONTHS; m++) { if (m <= 6) c -= V4_COST; c += pays[m] || 0; out.push(c); }
    return out;
  };
  var V4_ONE = v4Cash({ 7: V4_PRICE }), V4_MS = v4Cash({ 3: V4_MSPAY, 5: V4_MSPAY, 7: V4_MSPAY });
  var V4_GAP1 = -Math.min.apply(null, V4_ONE), V4_GAP2 = -Math.min.apply(null, V4_MS);
  K.check(V4_ONE.join() === '-3,-6,-9,-12,-15,-18,6' && V4_MS.join() === '-3,-6,-1,-4,1,-2,6' && V4_GAP1 === 18 && V4_GAP2 === 6 &&
    V4.length === 7 && 3 * V4_MSPAY === V4_PRICE, 'its-value-chain');
  var V4_NX = function (k) { return 14 + k * 112; };
  var V4_N = K.ids('itsv-c4-n', 7), V4_W = K.ids('itsv-c4-w', 6).concat(['itsv-c4-wl']);
  var V4_D = K.ids('itsv-c4-d', V4_BIDS), V4_B = K.ids('itsv-c4-b', V4_MONTHS), V4_M = K.ids('itsv-c4-m', V4_MONTHS);
  var V4_Y0 = 256, V4_PX = 5.5;
  var V4_ALL = V4_N.concat(V4_D, V4_B, V4_M, ['itsv-c4-dc', 'itsv-c4-ax', 'itsv-c4-cc', 'itsv-c4-gap', 'itsv-c4-side', 'itsv-c4-moral']);
  var V4_CHART = V4_B.concat(V4_M, ['itsv-c4-ax', 'itsv-c4-cc', 'itsv-c4-gap']);
  var v4Nodes = function (a, hot) { K.mark(a, V4_N, hot.map(function (k) { return 'itsv-c4-n' + k; }), 'itsv-on'); };
  var v4Chart = function (a, data, gap, title) {
    data.forEach(function (v, k) {
      K.vbar(a, 'itsv-c4-b' + k, V4_Y0, v, V4_PX);
      K.tone(a, 'itsv-c4-b' + k, v < 0 ? 'red' : 'green');
      a.text('itsv-c4-b' + k, '<span class="' + (v < 0 ? 'itsv-dn' : 'itsv-up') + '">' + v + '</span>');
    });
    a.text('itsv-c4-cc', title);
    a.text('itsv-c4-gap', fm('Largest cash gap: <b>{0}</b>', yen(gap * 1e6)));
  };
  var st4 = K.stepper({ all: V4_ALL, wires: V4_W, side: 'itsv-c4-side' });
  S.push({
    level: 'core', id: 'its-value-chain', title: 'The SI Value Chain: From RFP to Cash', pillar: 'Value chain', file: 'value-chain.md',
    tag: 'An SI deal runs from <b>RFP</b> to proposal, contract, delivery, acceptance and invoice, and the cash arrives <b>last</b>.',
    code: N4.code,
    html: svg(K.range(6).map(function (k) { return wire('itsv-c4-w' + k, 'M ' + (V4_NX(k) + 98) + ' 52 L ' + (V4_NX(k + 1) + 2) + ' 52', {}); }).join('') +
        wire('itsv-c4-wl', 'M ' + (V4_NX(6) + 48) + ' 82 C ' + (V4_NX(6) + 48) + ' 118, ' + (V4_NX(3) + 48) + ' 118, ' + (V4_NX(3) + 48) + ' 84', { cls: 'itsv-wg' })) +
      V4.map(function (v, k) {
        return I('itsv-c4-n' + k, V4_NX(k), 24, '<b>' + v[0] + '</b><small>' + v[1] + '</small>', { w: 96, h: 56, cls: 'itsv-node ' + v[2] + ' hidden' });
      }).join('') +
      I('itsv-c4-dc', 20, 136, fm('Sakura’s proposals last year: won {0} of {1}', V4_WON, V4_BIDS), { w: 450, cls: 'itsv-cap hidden' }) +
      K.range(V4_BIDS).map(function (k) {
        return I('itsv-c4-d' + k, 24 + k * 44, 170, k < V4_WON ? '✓' : '✗', { w: 36, h: 36, cls: 'itsv-c4-dot ' + (k < V4_WON ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('itsv-c4-cc', 20, 136, '', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-c4-ax', 20, V4_Y0, '', { w: 450, h: 2, cls: 'itsv-c4-axis hidden' }) +
      K.range(V4_MONTHS).map(function (k) {
        return I('itsv-c4-b' + k, 40 + k * 62, V4_Y0 - 20, '', { w: 44, h: 20, cls: 'itsv-vbar itsv-c4-cb green hidden' }) +
          I('itsv-c4-m' + k, 34 + k * 62, 386, fm('M{0}', k + 1), { w: 56, cls: 'itsv-small itsv-c hidden' });
      }).join('') +
      I('itsv-c4-gap', 240, 170, '', { w: 230, cls: 'itsv-tag red hidden' }) +
      I('itsv-c4-side', 490, 136, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-c4-moral', 0, 408, 800, 'Profit is earned at acceptance; cash must last until then'),
    steps: [
      st4({ line: N4.at('h', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'), say: 'An SI deal follows a <b>chain</b>: RFP, proposal, contract, delivery, acceptance, invoice, then years of maintenance.',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, []); },
        side: ['The SI value chain', 'Each link has its own documents and people: sales, PMs, engineers, finance.', 'Follow one deal: Midori Logistics needs a new delivery system.'] }),
      st4({ line: N4.at('c1', 'c2'), say: 'The client sends an <b>RFP</b>; vendors answer with a proposal and an estimate. Proposal work is <b>unpaid</b>.',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [0, 1]); a.send('itsv-c4-n0', 'itsv-c4-n1', 'RFP'); },
        side: ['RFP → proposal', 'The RFP says what the client needs, the budget range and the deadline.', 'The proposal answers: approach, team, schedule, price.'] }),
      st4({ line: N4.at('h2', 'w1', 'w2'), say: fm('Sakura won <b>{0} of {1}</b> proposals last year. The cost of the {2} lost ones must be covered by the margin of the {0} won.', V4_WON, V4_BIDS, V4_BIDS - V4_WON),
        on: V4_N.concat(V4_D, ['itsv-c4-dc']), w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [1]); },
        side: ['Win rate', fm('Win rate = {0} ÷ {1} = {2}%.', V4_WON, V4_BIDS, Math.round(100 * V4_WON / V4_BIDS)), 'Bid where you can win: each proposal costs weeks of senior time.'] }),
      st4({ line: N4.at('c3', 'c4'), say: 'Once signed, the <b>contract</b> type (請負 or 準委任) decides what is delivered and how it is paid; then the team delivers.',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [2, 3]); a.send('itsv-c4-n2', 'itsv-c4-n3', '請負'); },
        side: ['Contract → delivery', 'Delivery runs through requirements, design, build and test.', 'Most of the cost, and most of the risk, sits here.'] }),
      st4({ line: N4.at('c5'), say: 'The client tests and <b>accepts</b> the system (検収). Only then can Sakura send the invoice for a 請負 contract.',
        on: V4_N, w: V4_W.slice(0, 6), run: function (a) { v4Nodes(a, [4, 5]); a.send('itsv-c4-n4', 'itsv-c4-n5', '¥'); },
        side: ['Acceptance → invoice', '検収 (kenshuu): the client confirms the result meets the contract.', 'Revenue is usually recognised here, and the invoice goes out.'] }),
      st4({ line: N4.at('h3', 'k1', 'k2', 'k3'), say: fm('But engineers are paid <b>every month</b>. With one payment after acceptance, Sakura is {0} out of pocket before the cash arrives.', yen(V4_GAP1 * 1e6)),
        on: V4_CHART, run: function (a) { v4Nodes(a, []); v4Chart(a, V4_ONE, V4_GAP1, 'Cumulative cash, one payment at the end (¥M)'); },
        side: ['The cash gap', fm('Cost: {0} a month for 6 months.', yen(V4_COST * 1e6)), fm('Price {0}, invoiced at acceptance and paid the month after.', yen(V4_PRICE * 1e6)), 'Big SIers can carry this; small subcontractors struggle.'] }),
      st4({ line: N4.at('k4'), say: fm('With three <b>milestone payments</b> the same project never needs more than {0}: the same profit, a smaller risk.', yen(V4_GAP2 * 1e6)),
        on: V4_CHART, run: function (a) { v4Nodes(a, []); v4Chart(a, V4_MS, V4_GAP2, 'Cumulative cash, three milestone payments (¥M)'); },
        side: ['Milestones', fm('{0} at months 2, 4 and 6, each paid the month after.', yen(V4_MSPAY * 1e6)), fm('Final cash is still +{0}.', yen(V4_MS[6] * 1e6)), 'Each milestone needs its own accepted deliverable.'] }),
      st4({ line: N4.at('c6', 'h4', 'l1'), say: '<b>Maintenance</b> keeps the client for years and spots the next improvement, which starts the chain again.',
        on: V4_N.concat(['itsv-c4-moral']), w: V4_W, run: function (a) { v4Nodes(a, [6, 3]); a.send('itsv-c4-n6', 'itsv-c4-n3', 'Next idea'); },
        side: ['The chain loops', 'Most new projects come from existing clients.', 'A good maintenance team is the best sales team.'] })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-revenue-lines': {
      facts: [
        ['System integration (SI)', 'Designing, building and connecting systems for one client, usually as a project'],
        ['Maintenance & operations', 'Keeping a live system healthy: fixes, patches, monitoring, user support; usually a monthly fee'],
        ['Gross margin', '(Revenue − direct delivery cost) ÷ revenue; delivery cost is mostly engineers’ pay and subcontractors'],
        ['Recurring revenue', 'Revenue that repeats each month or year under a running contract'],
        ['受託開発 · 保守運用', 'Contract development · maintenance & operations, the two pillars of a Japanese SIer']
      ],
      pitfalls: [
        'Chasing revenue with resale deals that add almost no profit.',
        'Counting a large project as if it will repeat next year.',
        'Forgetting that idle engineers still cost salary when a bid is lost.'
      ],
      uses: [
        'Reading an IT services firm’s annual report: segment revenue and margin.',
        'Deciding which service lines to grow in a business plan.',
        'Explaining to a client why maintenance is a separate contract from the build.'
      ],
      interview: [
        { q: 'Why do IT services firms like recurring maintenance revenue?', a: 'It is steady and predictable, keeps engineers busy between projects, and usually has a better margin than one-off builds.' },
        { q: 'Revenue grew 10% but profit fell. What would you check first?', a: 'The mix: growth may have come from low-margin resale or outsourcing, or from fixed-price projects that overran.' }
      ]
    },
    'its-tm-fixed': {
      facts: [
        ['Time & materials (T&M)', 'The client pays the agreed rate for the effort actually used, usually from monthly timesheets'],
        ['Fixed price', 'One price for an agreed scope; the vendor keeps any saving and absorbs any overrun'],
        ['Risk buffer (contingency)', 'An amount added to a fixed price to cover estimate errors and known risks'],
        ['Break-even effort', 'Fixed price ÷ cost per person-month: beyond it the project loses money'],
        ['人月 · 人月単価', 'Person-month (one engineer for one month) · the rate charged per person-month']
      ],
      pitfalls: [
        'Quoting a fixed price before the requirements are clear.',
        'Accepting “small” extra requests on a fixed price without a change request.',
        'Thinking T&M has no risk for the vendor: a poor team still loses the client.'
      ],
      uses: [
        'Choosing the contract model for each phase of a proposal.',
        'Explaining to a client why the fixed price is higher than the T&M estimate.',
        'Capped T&M for an agile team: pay by effort up to an agreed ceiling.'
      ],
      interview: [
        { q: 'Why is a fixed price usually higher than the same T&M estimate?', a: 'The vendor takes the overrun risk, so it adds a buffer; in return the client gets a predictable cost.' },
        { q: 'When would you refuse a fixed price?', a: 'When the scope is still unclear or likely to change: price discovery and requirements by effort first, then fix the price for the build.' }
      ]
    },
    'its-ukeoi-junin': {
      facts: [
        ['請負 (ukeoi)', 'Contract for work under the Civil Code: the vendor promises to complete a result and is paid for it'],
        ['準委任 (jun-inin)', 'Quasi-mandate: the vendor promises to do the work with the care of a professional (善管注意義務)'],
        ['成果完成型 準委任', 'A quasi-mandate paid on a result, written into the Civil Code by the 2020 reform'],
        ['派遣 (haken)', 'Worker dispatch: the client directs the staff; the dispatching firm needs a licence'],
        ['偽装請負', 'Disguised contracting: a 請負 or 準委任 contract where the client in fact directs the vendor’s staff'],
        ['契約不適合責任', 'Liability when a result does not match the contract; replaced 瑕疵担保責任 in the 2020 reform']
      ],
      pitfalls: [
        'A client manager handing out daily tasks to vendor engineers sitting in the client’s office.',
        'Signing 請負 for requirements work whose result nobody can define yet.',
        'Assuming 準委任 means “no responsibility”: the duty of care still applies.'
      ],
      uses: [
        'Splitting one project into a 準委任 requirements contract and a 請負 build contract.',
        'Setting up an on-site team with a vendor leader who receives all requests.',
        'Checking a draft contract’s acceptance (検収) and defect clauses.'
      ],
      interview: [
        { q: 'What is the difference between 請負 and 準委任?', a: '請負 promises a finished result and is paid on acceptance; 準委任 promises careful performance of work and is usually paid for effort.' },
        { q: 'You are a vendor engineer on site and the client’s manager gives you a task directly. What do you do?', a: 'Politely route it through my own leader, who agrees the task with the client; direct instruction would make the contract disguised contracting.' }
      ]
    },
    'its-value-chain': {
      facts: [
        ['RFI / RFP', 'Request for information / proposal: how a client asks vendors for ideas and bids (提案依頼書)'],
        ['Win rate', 'Proposals won ÷ proposals submitted'],
        ['検収 (kenshuu)', 'Acceptance: the client confirms the delivered result meets the contract'],
        ['Milestone payment', 'Part of the price invoiced when a defined deliverable is accepted'],
        ['Cash gap', 'Money paid out before the client pays; it must be funded by the firm']
      ],
      pitfalls: [
        'Bidding for every RFP and burning senior time on proposals you cannot win.',
        'One payment at the very end of a long 請負 project.',
        'A vague acceptance clause, so the client can delay 検収 and the invoice.'
      ],
      uses: [
        'Deciding which RFPs to answer (bid / no-bid).',
        'Negotiating milestones and payment terms in a contract.',
        'Planning cash for a subcontractor that waits months for payment.'
      ],
      interview: [
        { q: 'Why can a profitable project still hurt a small IT firm?', a: 'Costs are paid monthly while the payment comes after acceptance; without milestones the cash gap can be larger than the firm can fund.' },
        { q: 'Where do most new SI projects come from?', a: 'Existing clients: maintenance teams see the next need and the client already trusts the vendor.' }
      ]
    }
  });
})();
