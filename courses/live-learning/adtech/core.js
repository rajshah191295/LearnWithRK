/* Advertising & Marketing Tech track: Foundations lessons (level 'core'): the ad ecosystem, buying models
 * (CPM, CPC, CPA), the funnel KPIs and the ad auction.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY,
 * so the Japanese copy stays aligned. Every number on stage is computed from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Every step paints its full end state (kit().paint
 * shows exactly the listed items and draws exactly the listed wires), so a deep link looks like playback.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (core.css). */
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

  /* ======================= 1. The Ad Ecosystem ======================= */
  (function () {
    var N = [
      ['t', '# The Ad Ecosystem'],
      ['t1', 'Four kinds of players, one flow of money'],
      ['', ''],
      ['a', '# Advertiser'],
      ['a1', '- The brand that pays: wants sales or awareness'],
      ['', ''],
      ['g', '# Agency'],
      ['g1', '- Plans, buys and reports for the advertiser'],
      ['g2', '- Earns a fee or a commission on media'],
      ['', ''],
      ['p', '# Platforms'],
      ['p1', '- Search, social, video, retail media:'],
      ['p2', '  they sell space on their own apps'],
      ['p3', '- Ad tech reaches the open web (DSP, SSP)'],
      ['', ''],
      ['u', '# Publishers'],
      ['u1', '- Own the attention: sites, apps, TV'],
      ['u2', '- Sell their ad space ("inventory")'],
      ['', ''],
      ['m', '# Money and data'],
      ['m1', '- Money flows towards the attention'],
      ['m2', '- Reports flow back to the advertiser']
    ];
    var at = finder(N, 'ad-ecosystem');
    var BUDGET = 10000;                         /* ¥ thousands per month */
    var FEE_PCT = 15, FEE = BUDGET * FEE_PCT / 100;
    var MEDIA = [['Search', 4000], ['Social', 2500], ['Open web', 2000]];
    var TECH_PCT = 30, TECH = MEDIA[2][1] * TECH_PCT / 100, PUB = MEDIA[2][1] - TECH;
    var SUM = FEE + MEDIA[0][1] + MEDIA[1][1] + TECH + PUB;
    if (FEE !== 1500 || TECH !== 600 || PUB !== 1400 || SUM !== BUDGET) throw new Error('ad-ecosystem: data drifted');
    var yk = function (k) { return yen(k * 1000); };
    var pc = function (k) { return Math.round(k / BUDGET * 100); };
    var SEG = [['Agency fee {v}%', FEE, '--amber'], ['Search {v}%', MEDIA[0][1], '--blue'], ['Social {v}%', MEDIA[1][1], '--purple'],
      ['Ad tech {v}%', TECH, '--gray'], ['Publishers {v}%', PUB, '--green']];
    var p = 'tadtech-c-e-';
    var K = kit(p, 'adv ag s0 s1 s2 pub bar rep moral'.split(' '), 'w0 w1 w2 w3 w4 d0 d1'.split(' '));
    var state = function (a, k) {
      a[k >= 5 ? 'rm' : 'add'](p + 'own0 ' + p + 'own1', 'tadtech-off');
      a[k >= 4 ? 'rm' : 'add'](p + 'tech', 'tadtech-off');
      SEG.forEach(function (s, j) { a.css(p + 'k' + j, 'width', k >= 6 ? (s[1] / BUDGET * 100) + '%' : '0%'); });
    };
    S.push({
      level: 'core', id: 'ad-ecosystem', title: 'Who Is Who in Advertising', pillar: 'Ecosystem', file: 'ad-ecosystem.md',
      tag: 'Advertisers pay, <b>agencies</b> plan and buy, <b>platforms</b> and <b>publishers</b> sell attention, and every hop takes a share.',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M170 195 L193 195') + wire(p + 'w1', 'M380 180 L418 55') + wire(p + 'w2', 'M380 195 L418 150') +
          wire(p + 'w3', 'M380 210 L418 245') + wire(p + 'w4', 'M590 245 L618 245') +
          wire(p + 'd0', 'M420 40 C 340 26 305 80 300 146', { cls: 'dashed' }) + wire(p + 'd1', 'M197 168 C 180 118 125 112 95 146', { cls: 'dashed' })) +
        I(p + 'adv', 20, 150, '<div class="hd">Advertiser</div><b>Hanami Tea</b><div class="tadtech-sub">Monthly ad budget</div><div class="tadtech-mid">' + yk(BUDGET) + '</div>', { w: 150, cls: 'card amber hidden' }) +
        I(p + 'ag', 195, 150, '<div class="hd">Agency</div><b>Kumo Agency</b><div class="tadtech-sub">Plans, buys, reports</div>' +
          '<div class="field"><i>' + f('Fee {v}%', { v: FEE_PCT }) + '</i><b>' + yk(FEE) + '</b></div>', { w: 185, cls: 'card purple hidden' }) +
        MEDIA.map(function (m, k) {
          return I(p + 's' + k, 420, 8 + k * 96, '<div class="hd">' + m[0] + '</div><div class="tadtech-mid">' + yk(m[1]) + '</div>' +
            (k < 2 ? '<div class="tadtech-sub tadtech-off" id="' + p + 'own' + k + '">Platform = publisher</div>'
              : '<div class="tadtech-sub tadtech-off" id="' + p + 'tech">' + f('Ad tech keeps {v}', { v: yk(TECH) }) + '</div>'),
            { w: 170, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'pub', 620, 196, '<div class="hd">Publishers</div><b>News and recipe sites</b><div class="tadtech-mid">' + yk(PUB) + '</div>', { w: 160, cls: 'card green hidden' }) +
        I(p + 'rep', 20, 52, 'Reports: views, clicks, sales', { cls: 'chip hidden' }) +
        I(p + 'bar', 20, 330, '<div class="tadtech-stack">' + SEG.map(function (s, j) { return '<i id="' + p + 'k' + j + '" style="--k:var(' + s[2] + ')"></i>'; }).join('') + '</div>' +
          '<div class="tadtech-legend">' + SEG.map(function (s) { return '<span style="--k:var(' + s[2] + ')">' + f(s[0], { v: pc(s[1]) }) + '</span>'; }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
        moral(p + 'moral', 'Follow the money: every hop takes a share'),
      steps: K.steps([
        { line: at('t', 't1', 'a', 'a1'), on: 'adv', say: f('Hanami Tea has <b>{b}</b> a month for ads. It is the <b>advertiser</b>: the one who pays.', { b: yk(BUDGET) }) },
        { line: at('g', 'g1', 'g2'), on: 'adv ag w0', say: f('Its <b>agency</b> plans and buys the media. In this example the agency keeps a <b>{p}% fee</b>: {v}.', { p: FEE_PCT, v: yk(FEE) }),
          fx: function (a) { a.later(200, function () { a.send(p + 'adv', p + 'ag', '¥'); }); } },
        { line: at('p', 'p1', 'p2'), on: 'adv ag w0 s0 s1 w1 w2', say: f('{s} goes to search and {o} to social. These <b>platforms</b> sell space on their own apps and pages.', { s: yk(MEDIA[0][1]), o: yk(MEDIA[1][1]) }) },
        { line: at('p3'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3', say: f('{w} goes to the <b>open web</b> through ad tech: buying software that reaches thousands of other sites.', { w: yk(MEDIA[2][1]) }) },
        { line: at('u', 'u1', 'u2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4', say: f('Ad tech keeps {t} in fees, so the <b>publishers</b> who own the pages receive {p}.', { t: yk(TECH), p: yk(PUB) }),
          fx: function (a) { a.later(200, function () { a.send(p + 's2', p + 'pub', '¥'); }); } },
        { line: at('p1', 'p2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4', say: 'On search and social the <b>platform is also the publisher</b>. These closed systems are often called walled gardens.',
          fx: function (a) { a.flash(p + 's0 ' + p + 's1'); } },
        { line: at('m', 'm1'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4 bar', say: f('Follow the yen: of every ¥100, only <b>¥{v}</b> reaches the open-web publishers in this example.', { v: pc(PUB) }) },
        { line: at('m2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4 bar rep d0 d1', say: 'Data flows the other way: platforms <b>report</b> views, clicks and sales to the agency and the advertiser.' },
        { line: at('m1', 'm2'), on: 'adv ag w0 s0 s1 s2 w1 w2 w3 pub w4 bar rep d0 d1 moral', say: 'Follow the money: <b>every hop takes a share</b>, and every hop reports back.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. CPM, CPC and CPA ======================= */
  (function () {
    var N = [
      ['t', '# Three Ways to Pay'],
      ['t1', 'Same campaign, three price tags'],
      ['', ''],
      ['f', '# The funnel'],
      ['f1', '- Impressions: times the ad is shown'],
      ['f2', '- CTR = clicks ÷ impressions'],
      ['f3', '- CVR = sales ÷ clicks'],
      ['', ''],
      ['m', '# CPM: cost per mille'],
      ['m1', '- Pay for every 1,000 impressions'],
      ['c', '# CPC: cost per click'],
      ['c1', '- Pay only when someone clicks'],
      ['a', '# CPA: cost per action'],
      ['a1', '- Pay only for a sale or sign-up'],
      ['', ''],
      ['r', '# Who carries the risk?'],
      ['r1', '- CPM: the advertiser'],
      ['r2', '- CPC: shared'],
      ['r3', '- CPA: the seller, so it costs more'],
      ['', ''],
      ['x', '# Takeaway'],
      ['x1', '- Compare every deal as cost per sale']
    ];
    var at = finder(N, 'buying-models');
    var IMPS = 1000000, CTR = [0.5, 0.25], CVR = 2;    /* CTR in %, scenario 0 and "CTR halves" */
    var clicks = function (sc) { return IMPS * CTR[sc] / 100; };
    var sales = function (sc) { return clicks(sc) * CVR / 100; };
    var MODELS = [['CPM', 'Per 1,000 impressions', 500, function (sc) { return IMPS / 1000; }, 'Advertiser carries the risk', 'red'],
      ['CPC', 'Per click', 80, clicks, 'Risk is shared', 'amber'],
      ['CPA', 'Per sale', 4000, sales, 'Seller carries the risk', 'green']];
    var cost = function (k, sc) { return MODELS[k][2] * MODELS[k][3](sc); };
    var per = function (k, sc) { return cost(k, sc) / sales(sc); };
    if (clicks(0) !== 5000 || sales(0) !== 100 || sales(1) !== 50 || cost(0, 0) !== 500000 || cost(1, 0) !== 400000 ||
      cost(2, 0) !== 400000 || per(0, 0) !== 5000 || per(0, 1) !== 10000 || per(1, 1) !== 4000 || per(2, 1) !== 4000) throw new Error('buying-models: data drifted');
    var p = 'tadtech-c-b-';
    var K = kit(p, 'fun m0 m1 m2 half moral'.split(' '), []);
    var state = function (a, k) {
      var sc = k >= 6 ? 1 : 0;
      a.text(p + 'v0', num(IMPS)); a.text(p + 'v1', num(clicks(sc))); a.text(p + 'v2', num(sales(sc)));
      a.text(p + 'r1', f('CTR {v}%', { v: CTR[sc] })); a.css(p + 'b1', 'width', (sc ? 30 : 60) + '%'); a.css(p + 'b2', 'width', (sc ? 18 : 35) + '%');
      a[k >= 1 ? 'rm' : 'add'](p + 'x1 ' + p + 'x2', 'tadtech-off');
      MODELS.forEach(function (m, j) {
        a.text(p + 'c' + j, k >= 2 + j ? yen(cost(j, sc)) : '—');
        a.text(p + 'q' + j, k >= 5 ? yen(per(j, sc)) : '—');
        a[k >= 7 ? 'rm' : 'add'](p + 'k' + j, 'tadtech-off');
      });
      a[sc ? 'add' : 'rm'](p + 'q0', 'tadtech-bad');
    };
    S.push({
      level: 'core', id: 'buying-models', title: 'CPM, CPC and CPA: Three Ways to Pay', pillar: 'Buying', file: 'buying-models.md',
      tag: 'The same campaign costs a different amount under <b>CPM</b>, <b>CPC</b> and <b>CPA</b>, and the model decides <b>who carries the risk</b>.',
      code: notes(N),
      html:
        I(p + 'fun', 20, 30, '<div class="hd">Funnel</div>' +
          '<div class="tadtech-row"><i>Impressions</i><b id="' + p + 'v0">—</b></div><div class="tadtech-bar"><i style="width:100%"></i></div>' +
          '<div id="' + p + 'x1"><div class="tadtech-rate" id="' + p + 'r1">—</div><div class="tadtech-row"><i>Clicks</i><b id="' + p + 'v1">—</b></div><div class="tadtech-bar"><i id="' + p + 'b1"></i></div></div>' +
          '<div id="' + p + 'x2"><div class="tadtech-rate">' + f('CVR {v}%', { v: CVR }) + '</div><div class="tadtech-row"><i>Sales</i><b id="' + p + 'v2">—</b></div><div class="tadtech-bar"><i id="' + p + 'b2"></i></div></div>',
          { w: 240, cls: 'card blue hidden' }) +
        MODELS.map(function (m, j) {
          return I(p + 'm' + j, 280, 20 + j * 118, '<div class="tadtech-mrow"><div><div class="hd">' + m[0] + '</div><div class="tadtech-sub">' + m[1] + '</div><div class="tadtech-big">' + yen(m[2]) + '</div></div>' +
            '<div><div class="field"><i>Cost</i><b id="' + p + 'c' + j + '">—</b></div><div class="field"><i>Per sale</i><b id="' + p + 'q' + j + '">—</b></div></div></div>' +
            '<div class="tadtech-chipline tadtech-off" id="' + p + 'k' + j + '"><span class="chip ' + m[5] + '">' + m[4] + '</span></div>', { w: 500, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'half', 20, 250, '<div class="hd">What if CTR halves?</div><div class="tadtech-note">' + f('The ad is weaker: CTR falls from {a}% to {b}%.', { a: CTR[0], b: CTR[1] }) + '</div>', { w: 240, cls: 'card red hidden' }) +
        moral(p + 'moral', 'Compare every deal as cost per sale'),
      steps: K.steps([
        { line: at('t', 't1', 'f', 'f1'), on: 'fun', say: f('Hanami Tea’s ad is shown <b>{n}</b> times. Each showing is an <b>impression</b>.', { n: num(IMPS) }) },
        { line: at('f2', 'f3'), on: 'fun', say: f('{c}% click (<b>{k} clicks</b>), and {v}% of those buy: <b>{s} sales</b>.', { c: CTR[0], k: num(clicks(0)), v: CVR, s: sales(0) }) },
        { line: at('m', 'm1'), on: 'fun m0', say: f('<b>CPM</b> is a price per 1,000 impressions. {n} thousand × {p} = <b>{t}</b>, clicks or not.', { n: IMPS / 1000, p: yen(MODELS[0][2]), t: yen(cost(0, 0)) }) },
        { line: at('c', 'c1'), on: 'fun m0 m1', say: f('<b>CPC</b> charges only for clicks: {n} × {p} = <b>{t}</b>.', { n: num(clicks(0)), p: yen(MODELS[1][2]), t: yen(cost(1, 0)) }) },
        { line: at('a', 'a1'), on: 'fun m0 m1 m2', say: f('<b>CPA</b> charges only for sales: {n} × {p} = <b>{t}</b>.', { n: sales(0), p: yen(MODELS[2][2]), t: yen(cost(2, 0)) }) },
        { line: at('x', 'x1'), on: 'fun m0 m1 m2', say: f('To compare, divide each cost by the sales: <b>{a}</b>, {b} and {c} per sale.', { a: yen(per(0, 0)), b: yen(per(1, 0)), c: yen(per(2, 0)) }) },
        { line: at('f2'), on: 'fun m0 m1 m2 half', say: f('Now the ad gets weaker and CTR halves. Under CPM the cost stays {t}, so each sale now costs <b>{q}</b>.', { t: yen(cost(0, 1)), q: yen(per(0, 1)) }),
          fx: function (a) { a.flash(p + 'q0'); } },
        { line: at('r', 'r1', 'r2', 'r3'), on: 'fun m0 m1 m2 half', say: 'Under CPC and CPA the seller earns less instead. The model decides <b>who carries the risk</b>, so CPA prices are set higher.' },
        { line: at('x1'), on: 'fun m0 m1 m2 half moral', say: 'Whatever the price tag, <b>compare every deal as cost per sale</b>.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 3. Funnel KPIs ======================= */
  (function () {
    var N = [
      ['t', '# From Reach to Profit'],
      ['t1', 'One campaign, eight numbers'],
      ['', ''],
      ['r', '# Awareness'],
      ['r1', '- Reach: different people who saw the ad'],
      ['r2', '- Frequency = impressions ÷ reach'],
      ['i', '# Interest'],
      ['i1', '- CTR = clicks ÷ impressions'],
      ['s', '# Sales'],
      ['s1', '- CVR = sales ÷ clicks'],
      ['s2', '- CPA = ad cost ÷ sales'],
      ['v', '# Value'],
      ['v1', '- Revenue = sales × average order'],
      ['v2', '- ROAS = revenue ÷ ad cost'],
      ['', ''],
      ['g', '# Profit'],
      ['g1', '- Gross profit = revenue × margin'],
      ['g2', '- Break-even ROAS = 1 ÷ margin'],
      ['', ''],
      ['x', '# Pick the KPI for the goal'],
      ['x1', '- Awareness campaign: reach, frequency'],
      ['x2', '- Sales campaign: CPA, ROAS, profit']
    ];
    var at = finder(N, 'funnel-kpis');
    var SPEND = 400000, IMPS = 1000000, REACH = 250000, CLICKS = 5000, SALES = 100, AOV = 12000, MARGIN = 40;
    var FREQ = IMPS / REACH, CTR = CLICKS / IMPS * 100, CVR = SALES / CLICKS * 100, CPA = SPEND / SALES;
    var REV = SALES * AOV, ROAS = REV / SPEND * 100, GROSS = REV * MARGIN / 100, PROFIT = GROSS - SPEND, BE = 100 / MARGIN * 100;
    if (FREQ !== 4 || CTR !== 0.5 || CVR !== 2 || CPA !== 4000 || REV !== 1200000 || ROAS !== 300 || PROFIT !== 80000 || BE !== 250) throw new Error('funnel-kpis: data drifted');
    /* tile: name, value, formula, the step it appears in, stage tone */
    var T = [['Reach', num(REACH), 'People', 1, 'purple'], ['Frequency', FREQ + '×', 'Impressions ÷ reach', 1, 'purple'],
      ['CTR', CTR + '%', 'Clicks ÷ impressions', 2, 'blue'], ['CVR', CVR + '%', 'Sales ÷ clicks', 3, 'green'],
      ['CPA', yen(CPA), 'Cost ÷ sales', 3, 'green'], ['Revenue', yen(REV), 'Sales × order', 4, 'amber'],
      ['ROAS', ROAS + '%', 'Revenue ÷ cost', 5, 'amber'], ['Profit', yen(PROFIT), 'After all costs', 6, 'amber']];
    var F = [['Ad spend', yen(SPEND), 0], ['Impressions', num(IMPS), 0], ['People reached', num(REACH), 1], ['Clicks', num(CLICKS), 2],
      ['Sales', num(SALES), 3], ['Average order', yen(AOV), 4], ['Gross margin', MARGIN + '%', 6]];
    var p = 'tadtech-c-k-';
    var K = kit(p, 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof leg moral'.split(' '), []);
    var state = function (a, k) {
      F.forEach(function (r, j) { a.text(p + 'f' + j, k >= r[2] ? r[1] : '—'); });
      T.forEach(function (t, j) { a.text(p + 'v' + j, k >= t[3] ? t[1] : '—'); K.tone(a, 't' + j, k >= 7 ? t[4] : 'gray'); });
    };
    S.push({
      level: 'core', id: 'funnel-kpis', title: 'From Reach to Profit: The KPIs', pillar: 'KPIs', file: 'funnel-kpis.md',
      tag: 'Each step of the funnel has its own KPI, and only <b>profit after the ad cost</b> says if a campaign paid off.',
      code: notes(N),
      html:
        I(p + 'cmp', 15, 30, '<div class="hd">Campaign</div><b>Hanami Tea · search</b>' +
          F.map(function (r, j) { return '<div class="tadtech-row"><i>' + r[0] + '</i><b id="' + p + 'f' + j + '">—</b></div>'; }).join(''), { w: 215, cls: 'card blue hidden' }) +
        T.map(function (t, j) {
          return I(p + 't' + j, 245 + (j % 4) * 137, 30 + Math.floor(j / 4) * 112, '<div class="hd">' + t[0] + '</div><div class="tadtech-mid" id="' + p + 'v' + j + '">—</div><div class="tadtech-sub">' + t[2] + '</div>',
            { w: 128, cls: 'card gray tadtech-tile hidden' });
        }).join('') +
        I(p + 'prof', 245, 262, '<div class="hd">Profit check</div><div class="tadtech-note">' +
          f('Gross profit {g} − ad cost {s} = <b>{p}</b>. With a {m}% margin, break-even ROAS is <b>{b}%</b>.', { g: yen(GROSS), s: yen(SPEND), p: yen(PROFIT), m: MARGIN, b: BE }) + '</div>', { w: 539, cls: 'card amber hidden' }) +
        I(p + 'leg', 15, 262, '<div class="hd">Funnel stage</div><div class="tadtech-chipline"><span class="chip purple">Awareness</span><span class="chip blue">Interest</span><span class="chip green">Sales</span><span class="chip amber">Value</span></div>', { w: 215, cls: 'card gray hidden' }) +
        moral(p + 'moral', 'Judge ads by profit, not by clicks'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'cmp', say: f('Hanami Tea spends <b>{s}</b> on search ads and gets {n} impressions.', { s: yen(SPEND), n: num(IMPS) }) },
        { line: at('r', 'r1', 'r2'), on: 'cmp t0 t1', say: f('Those impressions reached <b>{r} people</b>, so each saw the ad <b>{q} times</b> on average: the frequency.', { r: num(REACH), q: FREQ }) },
        { line: at('i', 'i1'), on: 'cmp t0 t1 t2', say: f('{c} clicks out of {n} impressions is a <b>CTR of {v}%</b>.', { c: num(CLICKS), n: num(IMPS), v: CTR }) },
        { line: at('s', 's1', 's2'), on: 'cmp t0 t1 t2 t3 t4', say: f('{s} sales from {c} clicks is a <b>CVR of {v}%</b>, so each sale cost <b>{a}</b> in ads (CPA).', { s: SALES, c: num(CLICKS), v: CVR, a: yen(CPA) }) },
        { line: at('v', 'v1'), on: 'cmp t0 t1 t2 t3 t4 t5', say: f('{s} sales × {o} average order = <b>{r}</b> revenue.', { s: SALES, o: yen(AOV), r: yen(REV) }) },
        { line: at('v2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6', say: f('<b>ROAS</b> (return on ad spend) = {r} ÷ {s} = <b>{v}%</b>. It looks great.', { r: yen(REV), s: yen(SPEND), v: ROAS }) },
        { line: at('g', 'g1', 'g2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof', say: f('But tea costs money to make. With a {m}% margin, the profit after ads is only <b>{p}</b>.', { m: MARGIN, p: yen(PROFIT) }) },
        { line: at('x', 'x1', 'x2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof leg', say: 'Each KPI belongs to a <b>funnel stage</b>. Judge an awareness campaign by reach, a sales campaign by CPA and profit.' },
        { line: at('g2', 'x2'), on: 'cmp t0 t1 t2 t3 t4 t5 t6 t7 prof leg moral', say: 'Judge ads by <b>profit</b>, not by clicks.', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 4. The Ad Auction ======================= */
  (function () {
    var N = [
      ['t', '# The Ad Auction'],
      ['t1', 'Runs in a split second for every search'],
      ['', ''],
      ['b', '# 1. Bids'],
      ['b1', '- Each advertiser sets a top price per click'],
      ['q', '# 2. Quality'],
      ['q1', '- The platform predicts: will people click,'],
      ['q2', '  and is the landing page useful?'],
      ['r', '# 3. Rank'],
      ['r1', '- Ad rank = bid × quality (simplified)'],
      ['r2', '- The top ranks win the ad slots'],
      ['p', '# 4. Price'],
      ['p1', '- Pay just enough to keep your rank:'],
      ['p2', '  next rank ÷ own quality'],
      ['', ''],
      ['o', '# On the open web'],
      ['o1', '- Most exchanges now use first price:'],
      ['o2', '  the winner pays its own bid'],
      ['o3', '- So buyers "shade" (lower) their bids']
    ];
    var at = finder(N, 'ad-auction');
    var B = [['Hanami Tea', 120, 5], ['Mori Leaf', 80, 9], ['Kawa Shop', 90, 6]];   /* name, bid ¥, quality 1-10 */
    var SLOTS = 2;
    var rank = B.map(function (b) { return b[1] * b[2]; });
    var order = [0, 1, 2].sort(function (x, y) { return rank[y] - rank[x]; });
    var price = function (pos) { return Math.ceil(rank[order[pos + 1]] / B[order[pos]][2]); };
    if (rank.join() !== '600,720,540' || order.join() !== '1,0,2' || price(0) !== 67 || price(1) !== 108) throw new Error('ad-auction: data drifted');
    var Y = [86, 178, 270];
    var p = 'tadtech-c-a-';
    var K = kit(p, 'q b0 b1 b2 res fp moral'.split(' '), []);
    var state = function (a, k) {
      B.forEach(function (b, j) {
        a.text(p + 'bd' + j, k >= 1 ? yen(b[1]) : '—');
        a.text(p + 'ql' + j, k >= 2 ? String(b[2]) : '—');
        a.text(p + 'rk' + j, k >= 3 ? String(rank[j]) : '—');
        var pos = order.indexOf(j);
        a.move(p + 'b' + j, 20, Y[k >= 4 ? pos : j]);
        var pay = '';
        if (pos < SLOTS && k >= 5 + pos) pay = f('Pays {p} per click (bid {b})', { p: yen(price(pos)), b: yen(b[1]) });
        if (pos >= SLOTS && k >= 4) pay = 'Rank too low: no slot';
        a.text(p + 'py' + j, pay);
        a[pay ? 'rm' : 'add'](p + 'py' + j, 'tadtech-off');
        K.tone(a, 'b' + j, k >= 4 ? (pos < SLOTS ? 'green' : 'gray') : 'blue');
        a[k >= 4 && pos >= SLOTS ? 'add' : 'rm'](p + 'b' + j, 'tadtech-dim');
      });
      for (var s = 0; s < SLOTS; s++) {
        a.text(p + 'sl' + s, k >= 4 ? f('Ad · {n}', { n: B[order[s]][0] }) : '');
        a[k >= 4 ? 'add' : 'rm'](p + 'sl' + s, 'tadtech-won');
      }
    };
    S.push({
      level: 'core', id: 'ad-auction', title: 'How an Ad Auction Picks a Winner', pillar: 'Auctions', file: 'ad-auction.md',
      tag: 'Search ads are sold by auction, where <b>bid × quality</b> sets the rank, so a better ad can beat a bigger bid.',
      code: notes(N),
      html:
        I(p + 'q', 20, 20, '<div class="hd">Search</div><b>“green tea gift”</b>', { w: 380, cls: 'card gray hidden' }) +
        B.map(function (b, j) {
          return I(p + 'b' + j, 20, Y[j], '<b>' + b[0] + '</b><div class="tadtech-bid"><span><i>Bid</i> <b id="' + p + 'bd' + j + '">—</b></span>' +
            '<span><i>Quality</i> <b id="' + p + 'ql' + j + '">—</b></span><span><i>Rank</i> <b id="' + p + 'rk' + j + '">—</b></span></div>' +
            '<div class="tadtech-sub tadtech-off" id="' + p + 'py' + j + '"></div>', { w: 380, cls: 'card blue hidden' });
        }).join('') +
        I(p + 'res', 430, 20, '<div class="hd">Results page</div>' +
          '<div class="tadtech-slot" id="' + p + 'sl0"></div><div class="tadtech-slot" id="' + p + 'sl1"></div>' +
          '<div class="tadtech-sub">Free results below the ads</div>', { w: 350, cls: 'card gray hidden' }) +
        I(p + 'fp', 430, 200, '<div class="hd">Open web: first price</div><div class="tadtech-note">Most ad exchanges now charge the winner <b>its own bid</b>. Buyers use software to lower (“shade”) bids to what the slot is worth.</div>', { w: 350, cls: 'card purple hidden' }) +
        moral(p + 'moral', 'In an ad auction, quality can beat money'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'q b0 b1 b2 res', say: 'Someone searches for <b>green tea gift</b>. Three shops want the ad slots above the results.' },
        { line: at('b', 'b1'), on: 'q b0 b1 b2 res', say: f('Each sets a <b>bid</b>: the most it will pay for a click. Hanami Tea bids the most, {b}.', { b: yen(B[0][1]) }) },
        { line: at('q', 'q1', 'q2'), on: 'q b0 b1 b2 res', say: 'The platform scores each ad’s <b>quality</b> from 1 to 10: expected clicks, relevance and the landing page.' },
        { line: at('r', 'r1'), on: 'q b0 b1 b2 res', say: f('<b>Ad rank = bid × quality</b>. Mori Leaf bids less but has the best ad: {a} × {b} = {r}.', { a: B[1][1], b: B[1][2], r: rank[1] }) },
        { line: at('r2'), on: 'q b0 b1 b2 res', say: f('The top {n} ranks win the slots. Mori Leaf is first, Hanami Tea second, and Kawa Shop gets <b>no slot</b>.', { n: SLOTS }) },
        { line: at('p', 'p1', 'p2'), on: 'q b0 b1 b2 res', say: f('The winner pays just enough to keep its rank: {r} ÷ {q}, rounded up = <b>{p}</b>, less than its bid.', { r: rank[order[1]], q: B[order[0]][2], p: yen(price(0)) }) },
        { line: at('p2'), on: 'q b0 b1 b2 res', say: f('Hanami Tea pays {r} ÷ {q} = <b>{p}</b>. A better ad would have cost it less for a higher slot.', { r: rank[order[2]], q: B[order[1]][2], p: yen(price(1)) }) },
        { line: at('o', 'o1', 'o2', 'o3'), on: 'q b0 b1 b2 res fp', say: 'This model is simplified. On the open web most exchanges now use <b>first price</b>: the winner pays its own bid.' },
        { line: at('r1'), on: 'q b0 b1 b2 res fp moral', say: 'In an ad auction, <b>quality can beat money</b>.', wait: 3200 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ad-ecosystem': {
      facts: [
        ['Advertiser', 'The brand that pays for ads, from a local shop to a global consumer company'],
        ['Agency', 'Plans media, makes creative, buys space and reports; paid by fee, commission or both'],
        ['Publisher', 'Owns content people look at (news site, app, TV channel) and sells ad space next to it'],
        ['Inventory', 'The ad space a publisher can sell, counted in impressions or time slots'],
        ['Walled garden', 'A platform that is both seller and publisher and keeps its user data inside (big search, social and video apps)'],
        ['Working media', 'The part of the budget that buys ads; fees, tech and data costs are non-working'],
        ['広告主 · 広告会社 · 媒体社', 'Advertiser · agency · media owner (publisher) in Japanese']
      ],
      pitfalls: [
        'Looking only at the media price and ignoring how much of each yen fees and tech take before it reaches a publisher.',
        'Treating a platform’s own report as neutral: the seller is also grading its own work.',
        'Assuming every agency is paid the same way; read the contract for fees, commissions and rebates.'
      ],
      uses: [
        'An advertiser audits its supply chain to raise the working-media share of its budget.',
        'A publisher decides whether to sell through ad tech or through its own sales team.',
        'A new marketing hire maps who is who before the first agency meeting.'
      ],
      interview: [
        { q: 'What is a walled garden, and why does it matter to an advertiser?', a: 'A platform that sells ads on its own properties and keeps the user data inside. It offers scale and good targeting, but the advertiser must trust the platform’s own measurement and cannot take the data out.' },
        { q: 'Where does the money go between an advertiser and a publisher?', a: 'Agency fees, then the buying platform, data and verification fees, then the selling platform. What is left reaches the publisher; supply-path audits try to raise that share.' }
      ]
    },
    'buying-models': {
      facts: [
        ['CPM', 'Cost per mille: price per 1,000 impressions; common for awareness and video'],
        ['CPC', 'Cost per click: common in search and many social ads'],
        ['CPA', 'Cost per action (a sale, sign-up or install); also called CPO for orders in Japan'],
        ['eCPM', 'Effective CPM: what any deal earns or costs per 1,000 impressions, so deals can be compared'],
        ['CPV / CPCV', 'Cost per view / per completed view, used for video'],
        ['Flat fee', 'A fixed price for a placement or time period, e.g. a homepage takeover or a TV slot']
      ],
      pitfalls: [
        'Comparing a CPM of ¥500 with a CPC of ¥80 directly: convert both to cost per sale first.',
        'Celebrating a low CPA from a partner who counts sales that would have happened anyway.',
        'Forgetting that a CPA seller can only accept the deal if your conversion rate is good enough for it.'
      ],
      uses: [
        'A brand buys video on CPM for reach, search on CPC and affiliate partners on CPA.',
        'A media buyer converts three partner offers to eCPM and cost per sale before choosing.',
        'An app company pays per install, then checks how many installs become paying users.'
      ],
      interview: [
        { q: 'A publisher offers CPM ¥600, another CPC ¥90. How do you compare them?', a: 'Estimate CTR and conversion rate for each, then convert both to cost per click or cost per sale (or eCPM). The cheaper headline price is not always the cheaper deal.' },
        { q: 'Why is a CPA price usually higher than the equivalent CPM?', a: 'Under CPA the seller carries the risk that the ad does not convert, and it wants to be paid for that risk.' }
      ]
    },
    'funnel-kpis': {
      facts: [
        ['Reach', 'Number of different people who saw the ad at least once'],
        ['Frequency', 'Average times each reached person saw it: impressions ÷ reach'],
        ['CTR', 'Click-through rate: clicks ÷ impressions'],
        ['CVR', 'Conversion rate: conversions ÷ clicks (or ÷ visits)'],
        ['ROAS', 'Return on ad spend: revenue ÷ ad cost, often shown as % or as “3.0”'],
        ['Break-even ROAS', '1 ÷ gross margin: below it, the ads lose money on the first order'],
        ['LTV', 'Lifetime value: what a customer brings over time, not just the first order']
      ],
      pitfalls: [
        'Reporting CTR as success for a sales campaign: clicks are not sales.',
        'Calling a ROAS of 300% profitable without checking the margin.',
        'Mixing up revenue ROAS and profit ROAS in one report.'
      ],
      uses: [
        'A monthly report shows one KPI per funnel stage so nobody argues from a single number.',
        'A D2C brand sets a target CPA from its margin and expected repeat orders.',
        'An awareness campaign is planned for reach and a frequency cap, not for CPA.'
      ],
      interview: [
        { q: 'A campaign has ROAS 300% and a 30% gross margin. Is it profitable?', a: 'Break-even ROAS is 1 ÷ 0.30 ≈ 333%, so on first orders it loses money. It may still pay off if customers buy again (LTV).' },
        { q: 'Which KPI would you use for a brand-awareness video campaign?', a: 'Reach and frequency in the target group, completed views, and ideally a brand-lift survey; not CPA.' }
      ]
    },
    'ad-auction': {
      facts: [
        ['Ad rank', 'The score that orders ads; in the simple model bid × quality, real systems add more signals'],
        ['Quality score', 'The platform’s estimate of expected clicks, ad relevance and landing-page experience'],
        ['Second price', 'The winner pays just above the next bid; the classic search-auction idea'],
        ['First price', 'The winner pays its own bid; now normal on most open-web exchanges'],
        ['Bid shading', 'Lowering a first-price bid towards the price really needed to win'],
        ['Reserve price / floor', 'The lowest price a seller accepts']
      ],
      pitfalls: [
        'Raising bids to fix a weak ad instead of improving the ad and landing page.',
        'Bidding your true value in a first-price auction and overpaying.',
        'Assuming the simple bid × quality formula is the whole story: platforms use many more signals.'
      ],
      uses: [
        'Search marketers improve ad text and landing pages to lower cost per click.',
        'DSPs apply bid shading in first-price exchanges.',
        'Publishers set floor prices so their space is not sold too cheaply.'
      ],
      interview: [
        { q: 'Why can a lower bid win a search auction?', a: 'Rank depends on bid and quality. A more relevant ad with a better landing page gets a higher quality score, so it can outrank a bigger bid and pay less per click.' },
        { q: 'What changed when exchanges moved to first price?', a: 'Winners pay their own bid, so buyers lower (shade) bids to avoid overpaying; the auction became simpler to audit.' }
      ]
    }
  });
})();
