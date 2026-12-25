/* Telecommunications track: Foundations lessons (level 'core'):
 * how a telco makes money, ARPU and churn (a worked example), and the value chain with its terms.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); notes are written as
 * [key, text] pairs and steps find their lines by key, so translations stay aligned.
 * Every step paints its full end state: K.scene() shows exactly the listed items and draws exactly the
 * listed wires, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with tcm-).
 *
 * This file also defines window.TCM, the small toolkit the other level files of this track reuse
 * (core.js is always loaded first). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var K = window.TCM = {
    I: LL.item, svg: LL.svg, wire: LL.wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* fill {0} {1} … in a sentence; the whole template is one string for translation */
    fm: function (s) { var args = arguments; return String(s).replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); },
    yen: function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); },
    num: function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); },
    r1: function (x) { return Math.round(x * 10) / 10; },
    check: function (ok, msg) { if (!ok) throw new Error('telecom-drift ' + msg); },
    /* notes panel from [key, text] pairs: { code, at(key, ...) -> line index or array } */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('telecom-notes ' + name + ' ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tcm-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    /* a box in a flow: bold title + small subtitle */
    node: function (id, x, y, w, h, title, sub, tone) {
      return LL.item(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'tcm-node ' + (tone || 'gray') + ' hidden' });
    },
    tag: function (id, x, y, w, html, tone) { return LL.item(id, x, y, html, { w: w, cls: 'tcm-tag ' + (tone || 'gray') + ' hidden' }); },
    side: function (id, x, y, w) { return LL.item(id, x, y, '', { w: w, cls: 'card gray tcm-side hidden' }); },
    moral: function (id, text, y) { return LL.item(id, 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral tcm-moral hidden' }); },
    width: function (a, id, px) { a.css(id, 'width', Math.max(0, Math.round(px)) + 'px'); },
    /* a floating column between values v0 and v1 above baseline y0 (waterfalls) */
    col: function (a, id, y0, v0, v1, px) {
      var top = y0 - Math.max(v0, v1) * px, h = Math.max(2, Math.abs(v1 - v0) * px);
      a.css(id, 'top', Math.round(top) + 'px'); a.css(id, 'height', Math.round(h) + 'px');
    },
    /* class c on exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var keep = {};
      on.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    /* Build one lesson. c = { level, id, title, pillar, file, tag, p (id prefix), notes, html, base, draw, steps }.
     * A step = { at: [note keys], say, on: 'suffixes shown', w: 'suffixes of wires drawn', side: [title, row…], run(a, P), wait }.
     * Every item and wire found in html that is not listed is hidden / undrawn, so each step paints its end state. */
    scene: function (c) {
      var P = function (s) {
        return (Array.isArray(s) ? s : String(s || '').split(/\s+/)).filter(Boolean).map(function (x) { return c.p + x; });
      };
      var items = [], wires = [];
      c.html.replace(/<div id="([^"]+)" class="item/g, function (m, id) { items.push(id); return m; });
      c.html.replace(/<path id="([^"]+)" class="wire/g, function (m, id) { wires.push(id); return m; });
      var base = P(c.base);
      return {
        level: c.level, id: c.id, title: c.title, pillar: c.pillar, file: c.file, tag: c.tag,
        code: c.notes.code, html: c.html,
        steps: c.steps.map(function (o) {
          return {
            line: c.notes.at.apply(null, o.at), say: o.say, wait: o.wait || 3800,
            run: function (a) {
              var on = P(o.on).concat(base), keep = {}, wk = {};
              if (o.side) {
                a.text(c.p + 'side', K.hd(o.side[0]) + o.side.slice(1).map(function (r) { return K.li(r); }).join(''));
                on.push(c.p + 'side');
              }
              on.forEach(function (k) { keep[k] = 1; });
              var off = items.filter(function (k) { return !keep[k]; });
              if (off.length) a.hide(off);
              if (on.length) a.show(on);
              P(o.w).forEach(function (k) { wk[k] = 1; });
              wires.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
              if (c.draw) c.draw(a, o, P);
              if (o.run) o.run(a, P);
            }
          };
        })
      };
    }
  };

  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. How a telco makes money ======================= */
  var N1 = K.notes('tcm-business-lines', [
    ['h', '# How a telco makes money'],
    ['sub', 'Customers pay every month for a connection'],
    ['', ''],
    ['h2', '# Four business lines'],
    ['l1', '1. Mobile: phone plans, data, handset sales'],
    ['l2', '2. Fixed broadband: home fibre internet'],
    ['l3', '3. Enterprise: lines, private networks, cloud, IoT'],
    ['l4', '4. Wholesale: rent the network to MVNOs and others'],
    ['', ''],
    ['h3', '# MVNO = mobile virtual network operator'],
    ['mv', 'Own brand, plans and billing; no radio network of its own'],
    ['', ''],
    ['h4', '# Heavy fixed costs'],
    ['cx', 'Capex: build and upgrade the network every year'],
    ['eb', 'A healthy EBITDA margin, then capex takes a big bite'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '通信事業者 tsūshin jigyōsha · carrier'],
    ['j2', '格安SIM kakuyasu SIM · budget SIM (often an MVNO)']
  ]);
  /* Aozora Telecom (fictional), one year, ¥bn: [line, revenue, tone] */
  var L1 = [['Mobile', 620, 'blue'], ['Fixed broadband', 240, 'green'], ['Enterprise', 280, 'purple'], ['Wholesale & MVNO', 60, 'amber']];
  var L1_REV = K.sum(L1.map(function (r) { return r[1]; }));
  var L1_SH = L1.map(function (r) { return Math.round(100 * r[1] / L1_REV); });
  /* waterfall: revenue − opex = EBITDA; EBITDA − capex = cash left (¥bn) */
  var L1_OPEX = 780, L1_CAPEX = 180;
  var L1_EBITDA = L1_REV - L1_OPEX, L1_CASH = L1_EBITDA - L1_CAPEX;
  var L1_EBM = Math.round(100 * L1_EBITDA / L1_REV), L1_CXR = Math.round(100 * L1_CAPEX / L1_REV);
  K.check(L1_REV === 1200 && L1_SH.join() === '52,20,23,5' && L1_EBITDA === 420 && L1_CASH === 240 && L1_EBM === 35 && L1_CXR === 15, 'tcm-business-lines');
  var L1_PX = 280 / 620, L1_Y = function (k) { return 92 + k * 54; };
  var L1_WF = [[0, L1_REV, 'blue'], [L1_EBITDA, L1_REV, 'red'], [0, L1_EBITDA, 'green'], [L1_CASH, L1_EBITDA, 'amber'], [0, L1_CASH, 'purple']];
  var L1_WFL = ['Revenue', 'Opex', 'EBITDA', 'Capex', 'Cash left'];
  var L1_WPX = 220 / 1200, L1_B = 330;
  var p1 = 'tcm-c1-';
  S.push(K.scene({
    level: 'core', id: 'tcm-business-lines', title: 'How a Telco Makes Money', pillar: 'Business model', file: 'business-lines.md',
    tag: 'A telco sells <b>monthly connections</b> on a network it must keep paying to build: four business lines share one expensive asset.',
    p: p1, notes: N1,
    html: svg(
      wire(p1 + 'w0', 'M 200 111 L 300 178', {}) + wire(p1 + 'w1', 'M 200 201 L 300 196', {}) + wire(p1 + 'w2', 'M 200 291 L 300 214', {}) +
      wire(p1 + 'w3', 'M 490 195 L 590 195', {}) + wire(p1 + 'w4', 'M 190 145 L 300 145', {}) + wire(p1 + 'w5', 'M 490 145 L 590 145', {}) +
      wire(p1 + 'ax', 'M 24 ' + L1_B + ' L 466 ' + L1_B, { marker: 'none' })) +
      node(p1 + 'cons', 30, 80, 170, 62, 'Consumers', 'phones, home internet', 'blue') +
      node(p1 + 'biz', 30, 170, 170, 62, 'Businesses', 'lines, networks, cloud', 'purple') +
      node(p1 + 'mvno', 30, 260, 170, 62, 'MVNOs', 'rent network capacity', 'amber') +
      node(p1 + 'op', 300, 150, 190, 90, 'Aozora Telecom', 'fictional operator', 'green') +
      node(p1 + 'net', 590, 150, 180, 90, 'Its network', 'radio · fibre · core', 'gray') +
      I(p1 + 'cap', 20, 52, 'Aozora Telecom · revenue by line (¥bn, one year)', { w: 450, cls: 'tcm-cap hidden' }) +
      L1.map(function (r, k) {
        return I(p1 + 'l' + k, 20, L1_Y(k), r[0], { w: 150, h: 34, cls: 'tcm-blab hidden' }) +
          I(p1 + 'b' + k, 180, L1_Y(k), '', { w: 40, h: 34, cls: 'tcm-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(p1 + 'tot', 20, 316, fm('Total {0} (¥bn) · every line is mostly monthly fees', num(L1_REV)), { w: 450, cls: 'tcm-cap hidden' }) +
      node(p1 + 'cust', 30, 110, 160, 70, 'Customer', 'buys a budget SIM', 'blue') +
      node(p1 + 'mv', 300, 110, 190, 70, 'Tsubame SIM (MVNO)', 'brand · plans · billing · care', 'amber') +
      node(p1 + 'host', 590, 110, 180, 70, 'Aozora network', 'radio + core', 'green') +
      I(p1 + 'mvn', 90, 220, K.hd('How the money flows') +
        K.li('The customer pays <b>Tsubame</b> a low monthly price; Tsubame owns the customer.') +
        K.li('Tsubame pays <b>Aozora</b> a wholesale fee. In Japan, MVNO data is usually charged by bandwidth (per 10 Mbps per month).') +
        K.li('Aozora fills spare capacity; Tsubame avoids building a network. Both win if the price is right.'), { w: 620, cls: 'card amber hidden' }) +
      L1_WF.map(function (r, k) {
        return I(p1 + 'c' + k, 40 + k * 86, L1_B - 10, '<span></span>', { w: 62, h: 10, cls: 'tcm-col ' + r[2] + ' hidden' }) +
          I(p1 + 'x' + k, 30 + k * 86, L1_B + 8, L1_WFL[k], { w: 82, cls: 'tcm-clab hidden' });
      }).join('') +
      I(p1 + 'wcap', 20, 52, 'From revenue to cash (¥bn, one year)', { w: 450, cls: 'tcm-cap hidden' }) +
      K.side(p1 + 'side', 490, 52, 290) +
      K.moral(p1 + 'moral', 'Monthly fees pay for a network that never stops costing money'),
    draw: function (a, o) {
      L1.forEach(function (r, k) {
        K.width(a, p1 + 'b' + k, Math.max(r[1] * L1_PX, 30));
        a.text(p1 + 'b' + k, '<span>' + num(r[1]) + (o.share ? ' · ' + L1_SH[k] + '%' : '') + '</span>');
      });
      L1_WF.forEach(function (r, k) {
        K.col(a, p1 + 'c' + k, L1_B, r[0], r[1], L1_WPX);
        a.text(p1 + 'c' + k, '<span>' + num(r[1] - r[0]) + '</span>');
      });
    },
    steps: [
      { at: ['h', 'sub'], say: 'A telco like (fictional) <b>Aozora Telecom</b> sells connections: consumers, businesses and even other brands pay it <b>every month</b>.',
        on: 'cons biz mvno op net', w: 'w0 w1 w2 w3', run: function (a) {
          a.send(p1 + 'cons', p1 + 'op', '¥');
          a.later(500, function () { a.send(p1 + 'biz', p1 + 'op', '¥'); });
          a.later(1000, function () { a.send(p1 + 'mvno', p1 + 'op', '¥'); });
        }, wait: 3800 },
      { at: ['h2', 'l1'], say: '<b>Mobile</b> is the biggest line: monthly plans for voice and data, plus handset sales, which add revenue but little profit.',
        on: 'cap l0 b0', side: ['Mobile', 'Monthly plans: data, voice, SMS. Counted as <b>service revenue</b>.', 'Handset sales are separate and thin-margin: the phone maker takes most of the price.'], run: function (a) { a.flash(p1 + 'b0'); } },
      { at: ['l2'], say: '<b>Fixed broadband</b> brings fibre to homes. Customers rarely switch, so the revenue is steady.',
        on: 'cap l0 b0 l1 b1', side: ['Fixed broadband', 'Fibre to the home (FTTH): one line per household.', 'Often sold in a <b>bundle</b> with mobile for a discount, which makes customers stickier.'] },
      { at: ['l3'], say: '<b>Enterprise</b> sells companies phone lines, private networks, cloud links and IoT, usually on multi-year contracts.',
        on: 'cap l0 b0 l1 b1 l2 b2', side: ['Enterprise', 'Corporate mobile, dedicated lines, VPNs, data centres, IoT SIMs.', 'Fewer customers, bigger contracts, custom deals and service-level agreements.'] },
      { at: ['l4'], say: '<b>Wholesale</b> rents network capacity to others, such as MVNOs. It is small, but it fills spare capacity.',
        on: 'cap l0 b0 l1 b1 l2 b2 l3 b3', side: ['Wholesale & MVNO', 'Capacity sold to MVNOs, other carriers and roaming partners.', 'No shops or marketing needed: low revenue, but cheap to earn.'] },
      { at: ['h3', 'mv'], say: 'An <b>MVNO</b> has its own brand, plans and billing but no radio network: it pays the host operator a <b>wholesale fee</b>.',
        on: 'cust mv host mvn', w: 'w4 w5', run: function (a) {
          a.send(p1 + 'cust', p1 + 'mv', '¥');
          a.later(700, function () { a.send(p1 + 'mv', p1 + 'host', 'wholesale ¥'); });
        }, wait: 4200 },
      { at: ['l1', 'l2', 'l3', 'l4'], say: fm('Together: <b>¥{0}bn</b> a year, more than half from mobile. Almost all of it repeats every month.', num(L1_REV)),
        on: 'cap l0 b0 l1 b1 l2 b2 l3 b3 tot', share: 1, side: ['The revenue mix', fm('Mobile <b>{0}%</b>, enterprise <b>{1}%</b>, fixed broadband <b>{2}%</b>, wholesale <b>{3}%</b>.', L1_SH[0], L1_SH[2], L1_SH[1], L1_SH[3]), 'Recurring revenue makes a telco predictable, but growth is slow once everyone has a phone.'] },
      { at: ['h4', 'cx', 'eb'], say: fm('Running the network costs ¥{0}bn, leaving an EBITDA of ¥{1}bn ({2}%). Then <b>capex</b> of ¥{3}bn rebuilds the network.', num(L1_OPEX), num(L1_EBITDA), L1_EBM, num(L1_CAPEX)),
        on: 'wcap c0 c1 c2 c3 c4 x0 x1 x2 x3 x4', w: 'ax', side: ['Where the money goes', '<b>Opex</b>: energy, staff, site rent, maintenance, shops, marketing.', fm('<b>Capex</b>: new sites, 5G radios, fibre. Here {0}% of revenue, every year.', L1_CXR), '<b>EBITDA</b> = earnings before interest, tax, depreciation and amortisation.'], wait: 4600 },
      { at: ['h', 'h2'], say: 'A telco earns small, steady monthly fees from millions of lines, and must keep reinvesting a big share of them in the network.',
        on: 'cap l0 b0 l1 b1 l2 b2 l3 b3 tot moral', share: 1, side: ['Remember', 'Four lines: mobile, fixed broadband, enterprise, wholesale.', 'Revenue repeats monthly; the network costs repeat yearly.'] }
    ]
  }));

  /* ======================= 2. ARPU and churn: a worked example ======================= */
  var N2 = K.notes('tcm-arpu-churn', [
    ['h', '# ARPU and churn: a worked month'],
    ['base', 'Start of month: 1,000,000 subscribers'],
    ['add', 'Gross adds: new lines this month'],
    ['ch', 'Churn: lines that left this month'],
    ['net', 'Net adds = gross adds − churned lines'],
    ['', ''],
    ['h2', '# The two key formulas'],
    ['f1', 'Churn rate = lines lost ÷ lines at start'],
    ['f2', 'ARPU = service revenue ÷ average subscribers'],
    ['', ''],
    ['h3', '# What one customer is worth'],
    ['life', 'Average lifetime ≈ 1 ÷ monthly churn'],
    ['ltv', 'Lifetime value = ARPU × margin ÷ churn'],
    ['sac', 'Compare with the cost to win a customer (SAC)'],
    ['', ''],
    ['h4', '# Japanese terms'],
    ['j1', '解約率 kaiyakuritsu · churn rate'],
    ['j2', '純増数 junzōsū · net adds']
  ]);
  /* Kaze Mobile (fictional), one month */
  var C2 = { start: 1000000, adds: 14000, churn: 0.012, arpu: 4200, margin: 0.40, sac: 30000, churn2: 0.010 };
  var C2_LOST = Math.round(C2.start * C2.churn), C2_NET = C2.adds - C2_LOST, C2_END = C2.start + C2_NET;
  var C2_AVG = (C2.start + C2_END) / 2, C2_REV = C2_AVG * C2.arpu;
  var C2_YEAR = K.r1(100 * (1 - Math.pow(1 - C2.churn, 12)));
  var C2_LIFE = K.r1(1 / C2.churn), C2_LIFE2 = K.r1(1 / C2.churn2);
  var C2_CON = Math.round(C2.arpu * C2.margin), C2_LTV = Math.round(C2_CON / C2.churn), C2_LTV2 = Math.round(C2_CON / C2.churn2);
  var C2_PAY = K.r1(C2.sac / C2_CON);
  K.check(C2_LOST === 12000 && C2_NET === 2000 && C2_END === 1002000 && C2_AVG === 1001000 && C2_REV === 4204200000 &&
    C2_YEAR === 13.5 && C2_LIFE === 83.3 && C2_CON === 1680 && C2_LTV === 140000 && C2_LTV2 === 168000 && C2_PAY === 17.9 && C2_LIFE2 === 100, 'tcm-arpu-churn');
  var C2_PX = 280 / C2_LTV2, C2_X0 = 170;
  var p2 = 'tcm-c2-';
  S.push(K.scene({
    level: 'core', id: 'tcm-arpu-churn', title: 'ARPU and Churn: A Worked Example', pillar: 'KPIs', file: 'arpu-churn.md',
    tag: 'Two numbers run a telco: <b>ARPU</b> (what a line pays per month) and <b>churn</b> (how fast lines leave). Together they set what a customer is worth.',
    p: p2, notes: N2,
    html: svg(wire(p2 + 'w0', 'M 210 84 L 210 124', { cls: 'tcm-wg tcm-thick' }) + wire(p2 + 'w1', 'M 210 312 L 210 350', { cls: 'tcm-wr tcm-thick' })) +
      tag(p2 + 'inf', 100, 48, 220, fm('<b>+{0}</b> gross adds', num(C2.adds)), 'green') +
      I(p2 + 'tank', 100, 122, '', { w: 220, h: 190, cls: 'tcm-tank hidden' }) +
      tag(p2 + 'out', 100, 354, 220, fm('<b>−{0}</b> churned ({1}%)', num(C2_LOST), num(C2.churn * 100, 1)), 'red') +
      tag(p2 + 'net', 334, 200, 140, fm('net <b>+{0}</b>', num(C2_NET)), 'blue') +
      I(p2 + 'lcap', 20, 92, 'Lifetime value per customer (¥)', { w: 450, cls: 'tcm-cap hidden' }) +
      I(p2 + 'la', 20, 140, fm('Churn {0}%', num(C2.churn * 100, 1)), { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
      I(p2 + 'ba', C2_X0, 140, '<span>' + yen(C2_LTV) + '</span>', { w: Math.round(C2_LTV * C2_PX), h: 40, cls: 'tcm-bar tcm-r blue hidden' }) +
      I(p2 + 'lb', 20, 200, fm('Churn {0}%', num(C2.churn2 * 100, 1)), { w: 140, h: 40, cls: 'tcm-blab hidden' }) +
      I(p2 + 'bb', C2_X0, 200, '<span>' + yen(C2_LTV2) + '</span>', { w: Math.round(C2_LTV2 * C2_PX), h: 40, cls: 'tcm-bar tcm-r green hidden' }) +
      I(p2 + 'sm', C2_X0 + Math.round(C2.sac * C2_PX), 124, '', { w: 3, h: 134, cls: 'tcm-axis hidden' }) +
      I(p2 + 'sl', C2_X0 + Math.round(C2.sac * C2_PX) - 60, 264, fm('SAC {0}', yen(C2.sac)), { w: 120, cls: 'tcm-cap tcm-c hidden' }) +
      K.side(p2 + 'side', 490, 52, 290) +
      K.moral(p2 + 'moral', 'Small changes in churn move customer value a lot'),
    draw: function (a, o) {
      a.text(p2 + 'tank', '<b>' + num(o.end ? C2_END : C2.start) + '</b><small>' + (o.end ? 'subscribers at month end' : 'subscribers at start') + '</small>');
    },
    steps: [
      { at: ['h', 'base'], say: 'Picture (fictional) <b>Kaze Mobile</b> as a tank of subscribers. On the first of the month it holds <b>1,000,000 lines</b>.',
        on: 'tank', side: ['Kaze Mobile · start of month', fm('<b>{0}</b> subscribers', num(C2.start)), 'A <b>subscriber</b> here is one paying line: a phone, tablet or data SIM. One person can hold several.'] },
      { at: ['add'], say: fm('During the month <b>{0} new lines</b> flow in: new customers and people switching from rivals. These are <b>gross adds</b>.', num(C2.adds)),
        on: 'tank inf', w: 'w0', side: ['Gross adds', fm('<b>+{0}</b> lines this month', num(C2.adds)), 'They come from shops, online sign-ups and number porting (MNP) from other carriers.'], run: function (a) { a.send(p2 + 'inf', p2 + 'tank', '+' + num(C2.adds)); } },
      { at: ['ch', 'f1'], say: fm('At the same time <b>{0}</b> lines leave. Divided by the starting base, that is a monthly <b>churn rate of {1}%</b>.', num(C2_LOST), num(C2.churn * 100, 1)),
        on: 'tank inf out', w: 'w0 w1', side: ['Churn', fm('{0} ÷ {1} = <b>{2}%</b> a month', num(C2_LOST), num(C2.start), num(C2.churn * 100, 1)), 'Some churn you cannot stop (moves, deaths); most is customers choosing a rival.'], run: function (a) { a.send(p2 + 'tank', p2 + 'out', '−' + num(C2_LOST)); } },
      { at: ['net'], say: fm('Net adds are only <b>+{0}</b>: Kaze must win {1} lines a month just to stand still.', num(C2_NET), num(C2_LOST)),
        on: 'tank inf out net', w: 'w0 w1', end: 1, side: ['Net adds', fm('{0} − {1} = <b>+{2}</b>', num(C2.adds), num(C2_LOST), num(C2_NET)), fm('Month end: <b>{0}</b> lines', num(C2_END))] },
      { at: ['h2', 'f2'], say: fm('<b>ARPU</b> is service revenue divided by the average number of lines: here <b>{0}</b> per line per month.', yen(C2.arpu)),
        on: 'tank net', end: 1, side: ['ARPU · average revenue per user', fm('Service revenue: <b>¥{0}M</b>', num(C2_REV / 1e6, 1)), fm('Average lines: ({0} + {1}) ÷ 2 = <b>{2}</b>', num(C2.start), num(C2_END), num(C2_AVG)), fm('ARPU = <b>{0}</b>. Handset sales are left out.', yen(C2.arpu))], wait: 4400 },
      { at: ['h3', 'life'], say: fm('{0}% a month sounds small, but it is about <b>{1}% a year</b>. On average a line stays about <b>{2} months</b>.', num(C2.churn * 100, 1), num(C2_YEAR, 1), num(C2_LIFE, 1)),
        on: 'tank inf out net', w: 'w0 w1', end: 1, side: ['Monthly vs yearly', fm('1 − (1 − 0.012)<sup>12</sup> ≈ <b>{0}%</b> of lines lost per year', num(C2_YEAR, 1)), fm('Average lifetime ≈ 1 ÷ 0.012 ≈ <b>{0} months</b>', num(C2_LIFE, 1))], wait: 4200 },
      { at: ['ltv', 'sac'], say: fm('With a {0}% margin a line earns {1} a month, so its <b>lifetime value</b> is about <b>{2}</b>, against {3} to win it.', Math.round(C2.margin * 100), yen(C2_CON), yen(C2_LTV), yen(C2.sac)),
        on: 'lcap la ba sm sl', side: ['Lifetime value (LTV)', fm('{0} × {1}% = <b>{2}</b> a month', yen(C2.arpu), Math.round(C2.margin * 100), yen(C2_CON)), fm('{0} ÷ 0.012 = <b>{1}</b>', yen(C2_CON), yen(C2_LTV)), fm('SAC is paid back after about <b>{0} months</b>.', num(C2_PAY, 1))], wait: 4400 },
      { at: ['ltv'], say: fm('Cut churn from {0}% to <b>{1}%</b> and each line is worth <b>{2}</b>: {3} more, across a million lines.', num(C2.churn * 100, 1), num(C2.churn2 * 100, 1), yen(C2_LTV2), yen(C2_LTV2 - C2_LTV)),
        on: 'lcap la ba lb bb sm sl', side: ['Why telcos fight churn', fm('Lifetime: {0} → <b>{1} months</b>', num(C2_LIFE, 1), num(C2_LIFE2)), fm('Value per line: +<b>{0}</b>', yen(C2_LTV2 - C2_LTV)), 'Keeping a customer is usually cheaper than winning a new one.'], run: function (a) { a.flash(p2 + 'bb'); }, wait: 4200 },
      { at: ['f1', 'f2', 'ltv'], say: 'Track <b>ARPU</b> and <b>churn</b> every month: one sets how much a line pays, the other how long it keeps paying.',
        on: 'lcap la ba lb bb sm sl moral', side: ['Remember', 'Churn rate = lines lost ÷ lines at start.', 'ARPU = service revenue ÷ average lines.', 'LTV ≈ ARPU × margin ÷ churn.'] }
    ]
  }));

  /* ======================= 3. The value chain and its terms ======================= */
  var N3 = K.notes('tcm-value-chain', [
    ['h', '# The telco value chain'],
    ['cu', 'Customer: pays a monthly fee per line'],
    ['ch', 'Channels: shops, online, partners'],
    ['', ''],
    ['h2', '# Upstream: what the operator buys'],
    ['sp', 'Spectrum: licensed by the government'],
    ['tw', 'Sites and fibre: owned, rented or shared'],
    ['vd', 'Equipment: radio, transport, core (capex)'],
    ['', ''],
    ['h3', '# Around the operator'],
    ['op', 'The operator plans, builds, runs and sells'],
    ['hs', 'Handset makers: phones, with or without a plan'],
    ['ot', 'OTT apps: services that ride on the network'],
    ['', ''],
    ['h4', '# Terms to know'],
    ['t1', 'MNO, MVNO, subscriber, ARPU, churn'],
    ['t2', 'Capex, opex, backhaul, last mile, roaming'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '電波 denpa · radio spectrum'],
    ['j2', '基地局 kichikyoku · base station']
  ]);
  var p3 = 'tcm-c3-';
  var T3 = [
    ['MNO', 'Mobile network operator: owns spectrum and a radio network.'],
    ['MVNO', 'Sells mobile service on another operator’s network.'],
    ['Subscriber (line)', 'One paying connection: a SIM or a fibre line.'],
    ['ARPU · churn', 'Revenue per line per month · share of lines leaving.'],
    ['Capex · opex', 'Spending to build the network · cost to run it.'],
    ['Backhaul', 'Links from cell sites back to the core network.'],
    ['Last mile', 'The final link to the home or phone: the costliest part.'],
    ['Roaming', 'Using another operator’s network, paid between operators.']
  ];
  K.check(T3.length === 8, 'tcm-value-chain');
  S.push(K.scene({
    level: 'core', id: 'tcm-value-chain', title: 'The Telco Value Chain and Its Terms', pillar: 'Value chain', file: 'value-chain.md',
    tag: 'The operator sits in the middle: it <b>buys spectrum, sites and equipment</b> upstream and <b>sells connections</b> downstream, while apps earn on top of its pipes.',
    p: p3, notes: N3,
    html: svg(
      wire(p3 + 'w0', 'M 190 82 L 300 176', {}) + wire(p3 + 'w1', 'M 190 207 L 300 202', {}) + wire(p3 + 'w2', 'M 190 332 L 300 228', {}) +
      wire(p3 + 'w3', 'M 490 202 L 608 207', {}) + wire(p3 + 'w4', 'M 695 114 L 695 173', { cls: 'dashed', marker: 'none' }) + wire(p3 + 'w5', 'M 695 300 L 695 241', {})) +
      node(p3 + 'gov', 20, 50, 170, 64, 'Government', 'licenses spectrum', 'purple') +
      node(p3 + 'tow', 20, 175, 170, 64, 'Tower & fibre firms', 'rent sites and links', 'amber') +
      node(p3 + 'ven', 20, 300, 170, 64, 'Network vendors', 'radio, transport, core', 'gray') +
      node(p3 + 'op', 300, 160, 190, 84, 'Operator (MNO)', 'plans, builds, runs, sells', 'green') +
      node(p3 + 'ott', 610, 50, 170, 64, 'OTT apps', 'video, chat, games', 'red') +
      node(p3 + 'cus', 610, 175, 170, 64, 'Customer', 'pays monthly', 'blue') +
      node(p3 + 'hnd', 610, 300, 170, 64, 'Handset makers', 'phones, with or without a plan', 'gray') +
      tag(p3 + 'chan', 494, 222, 112, 'shops · online', 'blue') +
      K.side(p3 + 'side', 254, 280, 330) +
      I(p3 + 'terms', 40, 40, K.hd('Terms to know') + '<div class="tcm-terms">' + T3.map(function (t) { return K.li('<b>' + t[0] + '</b>: ' + t[1]); }).join('') + '</div>', { w: 720, cls: 'card blue tcm-card hidden' }) +
      K.moral(p3 + 'moral', 'Buy spectrum, sites and gear; sell connections; others earn on top'),
    steps: [
      { at: ['h', 'cu', 'ch'], say: 'Start at the end of the chain: the <b>customer</b> pays the operator a monthly fee, through shops, online or partners.',
        on: 'op cus chan', w: 'w3', side: ['Downstream', 'Revenue = lines × monthly fee (ARPU).', 'Shops and agents earn a <b>commission</b> for each new line.'], run: function (a) { a.send(p3 + 'cus', p3 + 'op', '¥ monthly'); } },
      { at: ['h2', 'sp'], say: 'Upstream, the operator needs <b>spectrum</b>: radio frequencies are a public resource, licensed by the government.',
        on: 'op cus chan gov', w: 'w0 w3', side: ['Spectrum', 'In Japan the Ministry of Internal Affairs and Communications (MIC) assigns it.', 'Operators pay a yearly radio-use fee (電波利用料) and must meet build-out plans.'], run: function (a) { a.send(p3 + 'op', p3 + 'gov', 'fees'); } },
      { at: ['tw'], say: 'Antennas need <b>sites</b>: towers, rooftops, poles, linked by <b>fibre</b>. Operators own them, rent them or share them.',
        on: 'op cus chan gov tow', w: 'w0 w1 w3', side: ['Sites and fibre', 'Tower companies rent one mast to several operators.', 'Sharing cuts cost, especially in rural areas and subway tunnels.'], run: function (a) { a.send(p3 + 'op', p3 + 'tow', 'rent'); } },
      { at: ['vd'], say: 'Radio units, routers and core software come from <b>network vendors</b>. This is the big <b>capex</b> bill.',
        on: 'op cus chan gov tow ven', w: 'w0 w1 w2 w3', side: ['Network vendors', 'A handful of global vendors supply most radio gear; NEC and Fujitsu also build 5G radio equipment.', 'Each new generation (4G, 5G) means a new wave of capex.'], run: function (a) { a.send(p3 + 'op', p3 + 'ven', 'capex'); } },
      { at: ['h3', 'op'], say: 'The <b>operator</b> turns these inputs into a service: it plans coverage, builds and runs the network, and sells, bills and supports.',
        on: 'op cus chan gov tow ven', w: 'w0 w1 w2 w3', side: ['The operator’s job', '<b>Plan</b> coverage and capacity · <b>build</b> sites · <b>run</b> the network 24/7.', '<b>Sell</b>, <b>bill</b> and <b>support</b> millions of customers.'], run: function (a) { a.add(p3 + 'op', 'tcm-hot'); } },
      { at: ['hs'], say: '<b>Handset makers</b> sell phones through the operator or directly as SIM-free phones. The phone is how customers see the network.',
        on: 'op cus chan gov tow ven hnd', w: 'w0 w1 w2 w3 w5', side: ['Handsets', 'Sold with a plan, on instalments, or SIM-free.', 'A new phone is a moment when customers often switch carrier.'] },
      { at: ['ot'], say: '<b>OTT apps</b> (video, chat, games) ride on top of the network and are paid directly by users or advertisers, not through the operator.',
        on: 'op cus chan gov tow ven hnd ott', w: 'w0 w1 w2 w3 w4 w5', side: ['The “dumb pipe” worry', 'Apps create most of the traffic the operator must carry.', 'Their revenue bypasses the operator, so telcos try to add their own services on top.'], run: function (a) { a.send(p3 + 'cus', p3 + 'ott', '¥ / ads'); } },
      { at: ['h4', 't1', 't2'], say: 'Eight terms you will hear every day in a telco project. Learn them once; every later lesson uses them.',
        on: 'terms', wait: 5200 },
      { at: ['h', 'h2', 'h3'], say: 'The operator buys spectrum, sites and equipment, sells connections, and competes with apps for the value on top.',
        on: 'op cus chan gov tow ven hnd ott moral', w: 'w0 w1 w2 w3 w4 w5' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-business-lines': {
      facts: [['Service revenue', 'Recurring fees for connectivity; analysts watch it more than total revenue'], ['Handset revenue', 'Phone sales: large but low margin, and lumpy around new models'], ['EBITDA margin', 'EBITDA ÷ revenue; telcos are judged on it together with capex'], ['Capex intensity', 'Capex ÷ revenue; rises during a new network rollout'], ['Convergence', 'Selling mobile and fixed broadband together, often with a bundle discount']],
      pitfalls: ['Reading total revenue without splitting service and handset revenue.', 'Ignoring capex: a high EBITDA margin can still leave little cash.', 'Treating wholesale as a threat only: it can fill spare capacity profitably.'],
      uses: ['Explaining a client’s annual report before an IT project kick-off.', 'Sizing which business line a new system (for example a billing upgrade) serves.', 'Building a business case that shows revenue, EBITDA and capex together.'],
      interview: [{ q: 'Why do telcos report EBITDA and capex side by side?', a: 'Because the network needs constant reinvestment. EBITDA shows operating earnings, but cash only remains after capex, so investors look at EBITDA minus capex.' }, { q: 'How does an MVNO make money without a network?', a: 'It buys capacity wholesale, adds its own brand, plans, billing and care, and sells at a margin over the wholesale cost, usually with low overheads and online sales.' }]
    },
    'tcm-arpu-churn': {
      facts: [['ARPU', 'Service revenue ÷ average subscribers in the period'], ['Churn rate', 'Lines lost ÷ lines at the start of the period (some firms use the average base)'], ['Gross adds · net adds', 'New lines · new lines minus lost lines'], ['LTV', 'ARPU × margin ÷ churn: a simple estimate of a customer’s value'], ['SAC', 'Subscriber acquisition cost: commissions, discounts, marketing per new line']],
      pitfalls: ['Comparing ARPU across operators that define it differently (with or without IoT lines, handset revenue).', 'Quoting monthly churn as if it were yearly: 1.2% a month is about 13.5% a year.', 'Chasing gross adds with big discounts that bring in customers who churn quickly.'],
      uses: ['Monthly KPI decks for a carrier’s management team.', 'Deciding how much a retention offer may cost.', 'Checking whether a cheap new plan grows lines but lowers ARPU too much.'],
      interview: [{ q: 'Churn falls from 1.2% to 1.0% a month. Why does that matter so much?', a: 'Lifetime is about 1 ÷ churn, so it rises from about 83 to 100 months. With a ¥1,680 monthly margin, value per line rises from ¥140,000 to ¥168,000.' }, { q: 'Why is ARPU calculated on the average subscriber base?', a: 'Lines join and leave during the month, so revenue is earned by the average base, not the starting one.' }]
    },
    'tcm-value-chain': {
      facts: [['Spectrum licence', 'The right to use a frequency band in an area, usually with build-out conditions'], ['Tower company', 'Owns masts and rents space to several operators'], ['Network vendor', 'Supplies radio, transport and core equipment and software'], ['OTT', 'Over-the-top: apps delivered over the internet, independent of the operator'], ['Roaming', 'One operator’s customers using another’s network, settled between them']],
      pitfalls: ['Forgetting site rent and energy: they are large, recurring opex items.', 'Treating the network as finished: traffic grows every year, so capacity must too.', 'Assuming the operator owns its towers: many have sold or share them.'],
      uses: ['Mapping stakeholders before a telco IT project.', 'Explaining why spectrum and site costs shape coverage decisions.', 'Placing a vendor, an MVNO or a tower firm correctly in a proposal.'],
      interview: [{ q: 'What does “dumb pipe” mean for an operator?', a: 'The fear that the operator only carries traffic while apps capture the value and revenue on top. Operators respond with bundles, their own services and enterprise solutions.' }, { q: 'Name three upstream costs of a mobile operator.', a: 'Spectrum fees, site and fibre rent, and network equipment (capex), plus energy to run the sites.' }]
    }
  });
})();
