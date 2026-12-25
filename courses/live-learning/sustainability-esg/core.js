/* Environment & ESG Reporting track: Foundations (level 'core'). What ESG means and who asks, the
 * reporting chain and who earns money in it, single vs double materiality, and the framework map.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range covers
 * the step and hides the rest, then the step's own run() sets every changing value. So a deep link lands on
 * the same picture as playback. Every number on stage comes from the fixed data at the top of each lesson,
 * and a check throws if it drifts. Every class and id starts with sesg- (CSS: core.css).
 * Standards and rules as of 2026, described at the level of structure; general education, not legal advice.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var JA = !!(window.RK && RK.lang === 'ja');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {};
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. What ESG means and why investors ask ======================= */
  var N1 = notes('esg-what-why', [
    ['h', '# What ESG Means'],
    ['ex', 'Example: Hoshizora Foods, a snack maker'],
    ['', ''],
    ['h3', '# Three letters'],
    ['e', '- E: environment (energy, emissions, water, waste)'],
    ['s', '- S: social (safety, people, suppliers, products)'],
    ['g', '- G: governance (board, ethics, controls, pay)'],
    ['', ''],
    ['hw', '# Who asks, and why'],
    ['inv', '- Investors: risk and long-term value'],
    ['len', '- Lenders: credit risk, proof for green loans'],
    ['reg', '- Regulators: comparable, reliable disclosure'],
    ['cus', '- Big customers: data for their own reports'],
    ['stf', '- Staff and candidates: a safe, fair employer?'],
    ['', ''],
    ['hn', '# ESG is not charity'],
    ['cash', '- Sustainability issues reach cash flow'],
    ['price', '- Disclosure lets outsiders price that risk'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- ESG = decision-useful data on risks and impacts']
  ]);
  var D1 = { gwh: 30, rise: 5, profit: 1200 }; /* energy GWh a year, price rise ¥/kWh, operating profit ¥M */
  var D1_COST = D1.gwh * 1e6 * D1.rise / 1e6;  /* kWh × ¥ ÷ 1,000,000 = ¥M */
  var D1_PCT = D1_COST / D1.profit * 100;
  if (D1_COST !== 150 || D1_PCT !== 12.5) throw new Error('esg-what-why: data drifted');
  var kwh = function (p) { return JA ? p + '円/kWh' : '¥' + p + '/kWh'; };
  var asker = function (id, x, y, t, head, q) { return card(id, x, y, 230, t, '<div class="hd">' + head + '</div><div class="sesg-q">' + q + '</div>'); };
  var pillar = function (id, x, t, head, body) { return card(id, x, 10, 246, t, '<div class="hd">' + head + '</div><div class="sesg-sm">' + body + '</div>'); };
  var mini = function (label, val) { return '<div class="sesg-mini"><i>' + label + '</i><b>' + val + '</b></div>'; };
  S.push(lesson({
    level: 'core', id: 'esg-what-why', title: 'What ESG Means and Why Investors Ask', pillar: 'Business', file: 'what-esg-means.md',
    tag: 'E, S and G in plain words, <b>who asks</b> for the data, and why it reaches the company’s cash flow.',
    code: N1.code,
    html:
      pillar('sesg-c1-e', 20, 'green', 'E · Environment', 'energy · emissions · water · waste') +
      pillar('sesg-c1-s', 277, 'blue', 'S · Social', 'safety · fair pay · suppliers · product safety') +
      pillar('sesg-c1-g', 534, 'purple', 'G · Governance', 'board · ethics · controls · pay') +
      card('sesg-c1-co', 290, 106, 220, 'amber', '<div class="hd">Hoshizora Foods</div><div class="sesg-sm">snack maker · 6 plants</div>') +
      asker('sesg-c1-inv', 20, 98, 'blue', 'Investor', '“How exposed are you to climate rules?”') +
      asker('sesg-c1-len', 20, 178, 'gray', 'Lender', '“Does this loan qualify as green?”') +
      asker('sesg-c1-reg', 550, 98, 'red', 'Regulator', '“Report it in a comparable way.”') +
      asker('sesg-c1-cus', 550, 178, 'green', 'Big customer', '“Send each plant’s energy data.”') +
      card('sesg-c1-stf', 290, 190, 220, 'purple', '<div class="hd">Staff and candidates</div><div class="sesg-q">“Is this a safe, fair place?”</div>') +
      svg(wire('sesg-c1-w0', 'M 252 130 L 288 136') + wire('sesg-c1-w1', 'M 252 208 L 288 160') +
        wire('sesg-c1-w2', 'M 548 130 L 512 136') + wire('sesg-c1-w3', 'M 548 208 L 512 160')) +
      card('sesg-c1-risk', 20, 276, 760, 'amber', '<div class="hd">ESG is not charity: it reaches cash flow</div><div class="sesg-flex">' +
        mini('Energy used a year', D1.gwh + ' GWh') + mini('Power price rise', '+' + kwh(D1.rise)) +
        mini('Extra cost a year', yen(D1_COST)) + mini('Share of operating profit', D1_PCT + '%') + '</div>') +
      moral('sesg-c1-moral', 'ESG = decision-useful data on risks and impacts'),
    vis: { 'sesg-c1-co': 0, 'sesg-c1-e': 1, 'sesg-c1-s': 2, 'sesg-c1-g': 3, 'sesg-c1-inv': 4, 'sesg-c1-len': 4, 'sesg-c1-reg': 5, 'sesg-c1-cus': 5,
      'sesg-c1-stf': 6, 'sesg-c1-risk': 7, 'sesg-c1-moral': 8 },
    wires: { 'sesg-c1-w0': 4, 'sesg-c1-w1': 4, 'sesg-c1-w2': 5, 'sesg-c1-w3': 5 },
    steps: [
      { line: N1.at('h', 'ex'), say: 'Meet <b>Hoshizora Foods</b>, a fictional snack maker with 6 plants. ESG is a way to look at a company beyond its profit and loss.' },
      { line: N1.at('h3', 'e'), say: '<b>E is for environment</b>: the energy the plants use, what they emit, the water they take and the waste they leave.' },
      { line: N1.at('s'), say: '<b>S is for social</b>: worker safety, fair pay, how suppliers treat their workers, and the safety of the products.' },
      { line: N1.at('g'), say: '<b>G is for governance</b>: who oversees the company, how decisions are checked, ethics and pay. It holds E and S together.' },
      { line: N1.at('hw', 'inv', 'len'), say: '<b>Investors</b> ask because these issues change long-term value. <b>Lenders</b> ask because they change credit risk, and green loans need proof.', wait: 4000 },
      { line: N1.at('reg', 'cus'), say: '<b>Regulators</b> want disclosure that is comparable and reliable. <b>Big customers</b> ask suppliers for data they need in their own reports.', wait: 4000 },
      { line: N1.at('stf'), say: '<b>Staff and candidates</b> ask too: is this a safe, fair employer? ESG data now shapes hiring.' },
      { line: N1.at('hn', 'cash', 'price'), say: fill('ESG is not charity. The plants use {g} GWh a year, so a {p} rise in power prices costs <b>{c}</b> a year: {r}% of operating profit.', { g: D1.gwh, p: kwh(D1.rise), c: yen(D1_COST), r: D1_PCT }), wait: 4400 },
      { line: N1.at('hk', 'k'), say: 'ESG means <b>decision-useful data</b> about risks to the company and its impacts on people and the planet.' }
    ]
  }));

  /* ======================= 2. The ESG reporting chain ======================= */
  var N2 = notes('esg-reporting-chain', [
    ['h', '# The ESG Reporting Chain'],
    ['ex', 'Example: Hoshizora Foods, year ending 31 March'],
    ['', ''],
    ['hc', '# From source to reader'],
    ['own', '- Data owners: plants, HR, procurement, finance'],
    ['team', '- Sustainability team: collects, checks, consolidates'],
    ['rep', '- Report: annual report, sustainability report, website'],
    ['asr', '- Assurance: an independent firm checks key numbers'],
    ['use', '- Users: investors, raters, regulators, customers'],
    ['', ''],
    ['hm', '# Who gets paid'],
    ['ven', '- Software vendors: ESG data platforms'],
    ['con', '- Consultants: materiality, readiness, reports'],
    ['aud', '- Assurance providers: assurance fees'],
    ['rat', '- Rating and data firms: sell scores to investors'],
    ['co', '- The company: cheaper capital, kept customers'],
    ['', ''],
    ['ht', '# Terms'],
    ['t1', '- Metric = a measured value; target = a goal for it'],
    ['t2', '- Boundary = which entities and sites are included'],
    ['cal', '- Reporting period = the same year as the accounts'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- A report is only as good as the chain behind it']
  ]);
  var D2 = { owners: 18, metrics: 42, plants: 6, requests: 9 };
  if (D2.owners !== 18 || D2.metrics !== 42 || D2.plants !== 6) throw new Error('esg-reporting-chain: data drifted');
  var link = function (id, x, t, head, body) { return card(id, x, 10, 140, t, '<div class="hd">' + head + '</div><div class="sesg-sm">' + body + '</div>', 96); };
  var arrow = function (id, x) { return box(id, x, 40, 18, '›', 'sesg-arrow'); };
  S.push(lesson({
    level: 'core', id: 'esg-reporting-chain', title: 'The ESG Reporting Chain', pillar: 'Value chain', file: 'reporting-chain.md',
    tag: 'From a meter reading to an investor’s screen: <b>who does what</b>, and who earns money along the way.',
    code: N2.code,
    html:
      link('sesg-c2-d0', 10, 'gray', 'Data owners', 'plants · HR · procurement · finance') + arrow('sesg-c2-a0', 150) +
      link('sesg-c2-d1', 168, 'blue', 'Sustainability', 'collects, checks and consolidates') + arrow('sesg-c2-a1', 308) +
      link('sesg-c2-d2', 326, 'green', 'Report', 'annual report · sustainability report') + arrow('sesg-c2-a2', 466) +
      link('sesg-c2-d3', 484, 'amber', 'Assurance', 'an independent firm checks') + arrow('sesg-c2-a3', 624) +
      link('sesg-c2-d4', 642, 'purple', 'Users', 'investors · raters · regulators · customers') +
      card('sesg-c2-num', 10, 122, 300, 'blue', '<div class="hd">Hoshizora in numbers</div>' +
        row('sesg-c2-n0', 'Data owners', D2.owners) + row('sesg-c2-n1', 'Metrics collected', D2.metrics) +
        row('sesg-c2-n2', 'Plants in the boundary', D2.plants) + row('sesg-c2-n3', 'Data requests a year', D2.requests)) +
      card('sesg-c2-cal', 10, 122, 300, 'gray', '<div class="hd">Hoshizora’s reporting year</div>' +
        row('sesg-c2-m0', 'Apr–May', 'collect data') + row('sesg-c2-m1', 'May', 'check, consolidate') +
        row('sesg-c2-m2', 'June', 'annual report') + row('sesg-c2-m3', 'Later', 'other reports')) +
      card('sesg-c2-pay', 330, 122, 460, 'green', '<div class="hd">Who gets paid</div>' +
        row('sesg-c2-p0', 'Software vendors', 'platform licences') + row('sesg-c2-p1', 'Consultants', 'projects') +
        row('sesg-c2-p2', 'Assurance providers', 'assurance fees') + row('sesg-c2-p3', 'Rating and data firms', 'scores sold to investors') +
        row('sesg-c2-p4', 'The company itself', 'cheaper capital, kept customers', 'sesg-hl')) +
      box('sesg-c2-terms', 10, 310, 780, chip('blue', 'Metric vs target') + chip('green', 'Boundary: which sites') + chip('amber', 'Period = the accounting year') +
        chip('purple', 'Assurance') + chip('gray', 'Rating'), 'sesg-chips') +
      moral('sesg-c2-moral', 'A report is only as good as the chain behind it'),
    vis: { 'sesg-c2-d0': 0, 'sesg-c2-a0': 1, 'sesg-c2-d1': 1, 'sesg-c2-num': [1, 7], 'sesg-c2-a1': 2, 'sesg-c2-d2': 2, 'sesg-c2-a2': 3, 'sesg-c2-d3': 3,
      'sesg-c2-a3': 4, 'sesg-c2-d4': 4, 'sesg-c2-pay': 5, 'sesg-c2-p0': 5, 'sesg-c2-p1': 5, 'sesg-c2-p2': 5, 'sesg-c2-p3': 5, 'sesg-c2-p4': 6,
      'sesg-c2-terms': 7, 'sesg-c2-cal': 8, 'sesg-c2-moral': 9 },
    steps: [
      { line: N2.at('h', 'ex', 'hc', 'own'), say: 'ESG numbers start with <b>data owners</b>: plant managers read meters, HR counts people and hours, procurement knows the suppliers.' },
      { line: N2.at('team'), say: fill('A small <b>sustainability team</b> collects {m} metrics from {o} owners, checks them and adds them up for the group.', { m: D2.metrics, o: D2.owners }) },
      { line: N2.at('rep'), say: 'The numbers go into <b>reports</b>: the annual report filed with the regulator, a longer sustainability report and the website.' },
      { line: N2.at('asr'), say: '<b>Assurance</b>: an independent firm checks key numbers against evidence, like an audit of the accounts but usually lighter.' },
      { line: N2.at('use'), say: fill('<b>Users</b> read them: investors, rating firms, regulators and customers. Hoshizora answers about {r} data requests a year.', { r: D2.requests }) },
      { line: N2.at('hm', 'ven', 'con', 'aud', 'rat'), say: 'This chain is an industry. <b>Vendors</b> sell platforms, <b>consultants</b> run projects, <b>assurance firms</b> charge fees, <b>raters</b> sell scores to investors.', wait: 4400 },
      { line: N2.at('co'), say: 'The company gains too: better data can mean <b>cheaper capital</b> and customers who keep buying because they get the data they need.' },
      { line: N2.at('ht', 't1', 't2'), say: 'Two terms first: a <b>metric</b> is measured, a <b>target</b> is a goal for it. The <b>boundary</b> says which sites and companies count.' },
      { line: N2.at('cal'), say: 'The <b>reporting period</b> matches the accounts. For a March year end, data is collected in spring and the annual report comes out in June.' },
      { line: N2.at('hk', 'k'), say: 'A report is only as good as the <b>chain behind it</b>: every link must pass on clean, traceable data.' }
    ]
  }));

  /* ======================= 3. Single vs double materiality ======================= */
  var N3 = notes('esg-materiality', [
    ['h', '# Single vs Double Materiality'],
    ['ex', 'Material = it matters enough to report'],
    ['hl', 'Hoshizora scored 6 topics from 1 to 5'],
    ['', ''],
    ['hf', '# Two directions'],
    ['fin', '- Financial: how the world affects the company'],
    ['imp', '- Impact: how the company affects people and planet'],
    ['plot', '- Plot every topic on both scores'],
    ['', ''],
    ['hs', '# Three lenses'],
    ['iss', '- Financial materiality: ISSB, SSBJ'],
    ['gri', '- Impact materiality: GRI'],
    ['esrs', '- Double materiality (either one): CSRD and ESRS'],
    ['', ''],
    ['hd2', '# It moves'],
    ['dyn', '- Impacts can become financial (new rules, prices)'],
    ['doc', '- Document who you asked, the scores, the cut-off'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Ask both questions, then report what passes your lens']
  ]);
  /* [label, financial score, impact score] on 1-5; cut-off THR (>=) */
  var T3 = [['Climate & energy', 4, 4], ['Food safety', 5, 4], ['Crop prices', 5, 2], ['Supplier labour', 1, 5], ['Packaging waste', 2, 4], ['App data privacy', 2, 2]];
  var THR = 3, PACK = 4, PACK_NEW = 3.5;
  var c3 = function (f, i) { return T3.filter(function (t) { return (f && t[1] >= THR) || (i && t[2] >= THR); }).length; };
  var N_FIN = c3(1, 0), N_IMP = c3(0, 1), N_DBL = c3(1, 1);
  if (N_FIN !== 3 || N_IMP !== 4 || N_DBL !== 5 || T3[PACK][1] !== 2 || T3[PACK][2] !== 4) throw new Error('esg-materiality: data drifted');
  var MX = function (s) { return 46 + s * 74; }, MY = function (s) { return 308 - s * 56; };
  var dot = function (k, f, i) { return 'translate(' + MX(i) + 'px,' + MY(f) + 'px)'; };
  var dots3 = T3.map(function (t, k) {
    var left = t[2] >= 4.5;
    return '<g id="sesg-c3-p' + k + '" class="sesg-dot hidden"><g id="sesg-c3-p' + k + 'm" style="transform:' + dot(k, t[1], t[2]) + '"><circle r="8"/>' +
      '<text x="' + (left ? -12 : 12) + '" y="4"' + (left ? ' text-anchor="end"' : '') + '>' + t[0] + '</text></g></g>';
  }).join('');
  var ticks3 = [1, 2, 3, 4, 5].map(function (s) {
    return '<text class="sesg-tick" x="' + MX(s) + '" y="292" text-anchor="middle">' + s + '</text><text class="sesg-tick" x="34" y="' + (MY(s) + 4) + '" text-anchor="end">' + s + '</text>';
  }).join('');
  var lens = function (id, y, t, head, sub, n) {
    return card(id, 500, y, 290, t, '<div class="sesg-lens"><div><div class="hd">' + head + '</div><div class="sesg-xs">' + sub + '</div></div>' +
      '<div class="sesg-big" id="' + id + 'n">' + n + '</div></div>');
  };
  var pick3 = function (a, test) {
    T3.forEach(function (t, k) {
      var on = test === null ? null : test(t, k);
      a.rm('sesg-c3-p' + k, 'sesg-pick sesg-dim');
      if (on === true) a.add('sesg-c3-p' + k, 'sesg-pick');
      if (on === false) a.add('sesg-c3-p' + k, 'sesg-dim');
    });
  };
  var packF = function (k) { return k >= 7 ? PACK_NEW : T3[PACK][1]; };
  var finTest = function (t, k) { return (t === T3[PACK] ? packF(k) : t[1]) >= THR; };
  S.push(lesson({
    level: 'core', id: 'esg-materiality', title: 'Single vs Double Materiality', pillar: 'Materiality', file: 'materiality.md',
    tag: 'Two questions decide what a company reports: <b>does it affect us</b>, and <b>do we affect it</b>?',
    code: N3.code,
    html:
      card('sesg-c3-mx', 10, 10, 474, 'gray', '<div class="hd">Hoshizora’s materiality matrix</div>' +
        '<svg class="sesg-svg" width="448" height="330" viewBox="0 0 448 330" aria-hidden="true">' +
        '<rect id="sesg-c3-zf" class="sesg-zone blue hidden" x="' + MX(0.6) + '" y="' + MY(5.4) + '" width="' + (MX(5.4) - MX(0.6)) + '" height="' + (MY(THR) - MY(5.4)) + '"/>' +
        '<rect id="sesg-c3-zi" class="sesg-zone green hidden" x="' + MX(THR) + '" y="' + MY(5.4) + '" width="' + (MX(5.4) - MX(THR)) + '" height="' + (MY(0.6) - MY(5.4)) + '"/>' +
        '<line class="sesg-axis" x1="' + MX(0.6) + '" y1="' + MY(0.6) + '" x2="' + MX(5.4) + '" y2="' + MY(0.6) + '"/>' +
        '<line class="sesg-axis" x1="' + MX(0.6) + '" y1="' + MY(0.6) + '" x2="' + MX(0.6) + '" y2="' + MY(5.4) + '"/>' + ticks3 +
        '<line id="sesg-c3-tf" class="sesg-thr hidden" x1="' + MX(0.6) + '" y1="' + MY(THR) + '" x2="' + MX(5.4) + '" y2="' + MY(THR) + '"/>' +
        '<line id="sesg-c3-ti" class="sesg-thr hidden" x1="' + MX(THR) + '" y1="' + MY(0.6) + '" x2="' + MX(THR) + '" y2="' + MY(5.4) + '"/>' +
        '<g id="sesg-c3-ly" class="hidden"><text class="sesg-lbl" transform="translate(10 ' + MY(3) + ') rotate(-90)" text-anchor="middle">financial effect on the company →</text></g>' +
        '<text id="sesg-c3-lx" class="sesg-lbl hidden" x="' + MX(3) + '" y="316" text-anchor="middle">impact on people and planet →</text>' +
        dots3 + '</svg>') +
      card('sesg-c3-list', 500, 10, 290, 'gray', '<div class="hd">Topics from the survey</div><div class="sesg-chips">' +
        T3.map(function (t) { return chip('gray', t[0]); }).join(' ') + '</div>') +
      card('sesg-c3-ev', 500, 10, 290, 'amber', '<div class="hd">Keep the evidence</div><div class="sesg-chips">' +
        chip('amber', 'who we asked') + chip('amber', 'scores and why') + chip('amber', 'the cut-off') + chip('amber', 'board sign-off') + '</div>') +
      lens('sesg-c3-l0', 168, 'blue', 'Financial', 'ISSB · SSBJ', N_FIN) +
      lens('sesg-c3-l1', 236, 'green', 'Impact', 'GRI', N_IMP) +
      lens('sesg-c3-l2', 304, 'purple', 'Double (either)', 'CSRD · ESRS', N_DBL) +
      moral('sesg-c3-moral', 'Ask both questions, then report what passes your lens'),
    vis: { 'sesg-c3-list': [0, 7], 'sesg-c3-mx': 1, 'sesg-c3-ly': 1, 'sesg-c3-lx': 2,
      'sesg-c3-p0': 3, 'sesg-c3-p1': 3, 'sesg-c3-p2': 3, 'sesg-c3-p3': 3, 'sesg-c3-p4': 3, 'sesg-c3-p5': 3,
      'sesg-c3-zf': [4, 4], 'sesg-c3-tf': [4, 4], 'sesg-c3-l0': 4, 'sesg-c3-zi': [5, 5], 'sesg-c3-ti': [5, 5], 'sesg-c3-l1': 5, 'sesg-c3-l2': 6,
      'sesg-c3-ev': 8, 'sesg-c3-moral': 9 },
    steps: [
      { line: N3.at('h', 'ex', 'hl'), say: 'Hoshizora cannot report on everything. A topic is <b>material</b> when it matters enough to report. Six topics came out of a survey.' },
      { line: N3.at('hf', 'fin'), say: 'Question one, <b>outside-in</b>: how strongly could this topic affect the company’s cash, costs or access to capital?' },
      { line: N3.at('imp'), say: 'Question two, <b>inside-out</b>: how strongly does the company affect people and the planet through this topic?' },
      { line: N3.at('plot'), say: 'Each topic gets <b>both scores</b>, from 1 to 5. Crop prices hurt the company but Hoshizora barely affects them; supplier labour is the reverse.', wait: 4200 },
      { line: N3.at('hs', 'iss'), say: fill('<b>Financial materiality</b> keeps topics with a financial score of {t} or more: {n} topics. ISSB and Japan’s SSBJ standards use this lens.', { t: THR, n: N_FIN }), wait: 4000,
        run: function (a, k) { pick3(a, function (t) { return finTest(t, k); }); } },
      { line: N3.at('gri'), say: fill('<b>Impact materiality</b> keeps topics with an impact score of {t} or more: {n} topics. GRI reports are built on this lens.', { t: THR, n: N_IMP }), wait: 4000,
        run: function (a) { pick3(a, function (t) { return t[2] >= THR; }); } },
      { line: N3.at('esrs'), say: fill('<b>Double materiality</b> keeps a topic if <b>either</b> score passes: {n} topics. The EU’s CSRD and its ESRS standards work this way.', { n: N_DBL }), wait: 4000,
        run: function (a) { a.show('sesg-c3-tf sesg-c3-ti sesg-c3-zf sesg-c3-zi'); pick3(a, function (t) { return t[1] >= THR || t[2] >= THR; }); } },
      { line: N3.at('hd2', 'dyn'), say: fill('Materiality <b>moves</b>. If a packaging levy arrives, packaging waste starts to cost money and its financial score climbs to {s}.', { s: PACK_NEW }), wait: 4200,
        run: function (a, k) { a.show('sesg-c3-tf sesg-c3-zf'); a.hide('sesg-c3-ti sesg-c3-zi'); a.css('sesg-c3-p' + PACK + 'm', 'transform', dot(PACK, packF(k), T3[PACK][2])); pick3(a, function (t) { return finTest(t, k); }); a.text('sesg-c3-l0n', String(N_FIN + 1)); } },
      { line: N3.at('doc'), say: 'Keep the <b>evidence</b>: who you asked, each score and why, the cut-off and the board’s sign-off. Assurance firms will ask for it.',
        run: function (a) { pick3(a, null); } },
      { line: N3.at('hk', 'k'), say: 'Ask <b>both questions</b> for every topic, then report what passes the lens your rules require.' }
    ].map(function (s, k) {
      var own = s.run;
      s.run = function (a, kk) {
        if (k < 4) pick3(a, null);
        a.css('sesg-c3-p' + PACK + 'm', 'transform', dot(PACK, packF(kk), T3[PACK][2]));
        a.text('sesg-c3-l0n', String(kk >= 7 ? N_FIN + 1 : N_FIN));
        if (own) own(a, kk);
      };
      return s;
    })
  }));
  if (T3.filter(function (t, k) { return (k === PACK ? PACK_NEW : t[1]) >= THR; }).length !== N_FIN + 1) throw new Error('esg-materiality: levy drifted');

  /* ======================= 4. The framework map ======================= */
  var N4 = notes('esg-frameworks', [
    ['h', '# The Framework Map'],
    ['ex', 'Many names, a few clear roles'],
    ['', ''],
    ['ht', '# TCFD (legacy)'],
    ['tc', '- Climate recommendations, first report 2017'],
    ['tp', '- Four pillars: governance, strategy, risk, metrics'],
    ['', ''],
    ['hi', '# ISSB: IFRS S1 and S2'],
    ['is', '- S1 general, S2 climate, issued June 2023'],
    ['it', '- Builds in TCFD; TCFD disbanded in 2023'],
    ['', ''],
    ['he', '# CSRD and ESRS (EU)'],
    ['ec', '- EU law; ESRS say what to report'],
    ['ed', '- Double materiality, assurance required'],
    ['', ''],
    ['hg', '# GRI'],
    ['gr', '- Impacts on people and planet, any reader'],
    ['', ''],
    ['hl', '# How they fit'],
    ['lens', '- Reader: investors ↔ everyone affected'],
    ['law', '- A standard says what; a law says who must'],
    ['one', '- One data set, mapped to each framework'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Know each framework’s reader and lens']
  ]);
  var FW = [
    ['sesg-c4-t', 'amber', 'TCFD', [['Who', 'FSB task force, 2017'], ['Reader', 'investors'], ['Lens', 'climate, financial'], ['Status', 'widely used']]],
    ['sesg-c4-i', 'blue', 'ISSB', [['Who', 'IFRS S1 and S2, 2023'], ['Reader', 'investors'], ['Lens', 'financial materiality'], ['Status', 'adopted by each country']]],
    ['sesg-c4-e', 'purple', 'CSRD · ESRS', [['Who', 'EU law + EFRAG standards'], ['Reader', 'investors and society'], ['Lens', 'double materiality'], ['Status', 'assured; scope cut back']]],
    ['sesg-c4-g', 'green', 'GRI', [['Who', 'Global Reporting Initiative'], ['Reader', 'all stakeholders'], ['Lens', 'impact materiality'], ['Status', 'voluntary, widely used']]]
  ];
  if (FW.length !== 4 || FW.some(function (f) { return f[3].length !== 4; })) throw new Error('esg-frameworks: data drifted');
  var fwCard = function (f, k) {
    return card(f[0], 10 + k * 198, 8, 186, f[1], '<div class="hd">' + f[2] + '</div><div class="sesg-fw">' +
      f[3].map(function (r, j) { return '<div class="sesg-row" id="' + f[0] + j + '"><i>' + r[0] + '</i>' + r[1] + '</div>'; }).join('') + '</div>');
  };
  S.push(lesson({
    level: 'core', id: 'esg-frameworks', title: 'The Framework Map: ISSB, TCFD, CSRD, GRI', pillar: 'Frameworks', file: 'framework-map.md',
    tag: 'Four names you will meet in every ESG project: <b>who writes each one</b>, who it is for, and how they fit.',
    code: N4.code,
    html:
      box('sesg-c4-ask', 10, 212, 780, chip('blue', 'Investor: “Is it TCFD-aligned?”') + chip('purple', 'EU customer: “ESRS data?”') + chip('green', 'Rater: “GRI index?”'), 'sesg-chips') +
      FW.map(fwCard).join('') +
      box('sesg-c4-pil', 10, 212, 780, '<span class="sesg-xs">TCFD pillars, kept in ISSB and SSBJ:</span> ' + chip('amber', 'Governance') + chip('amber', 'Strategy') +
        chip('amber', 'Risk management') + chip('amber', 'Metrics and targets'), 'sesg-chips') +
      card('sesg-c4-ax', 10, 246, 780, 'gray', '<div class="hd">Who is the reader?</div><div class="sesg-axisbar"><div class="sesg-track"></div>' +
        '<span class="sesg-pin blue" style="left:14%">ISSB</span><span class="sesg-pin purple" style="left:50%">ESRS: both</span><span class="sesg-pin green" style="left:86%">GRI</span></div>' +
        '<div class="sesg-flex sesg-xs"><div>investors: risks to the company</div><div style="text-align:right">everyone affected: impacts</div></div>') +
      card('sesg-c4-law', 10, 344, 380, 'red', '<div class="sesg-sm"><b>Standard</b> = what to report · <b>Law</b> = who must report it</div>') +
      card('sesg-c4-one', 410, 344, 380, 'blue', '<div class="sesg-sm"><b>One data set</b> → a mapping table → each framework</div>') +
      moral('sesg-c4-moral', 'Know each framework’s reader and lens'),
    vis: { 'sesg-c4-ask': [0, 0], 'sesg-c4-t': 1, 'sesg-c4-pil': 1, 'sesg-c4-i': 2, 'sesg-c4-e': 3, 'sesg-c4-g': 4,
      'sesg-c4-ax': 5, 'sesg-c4-law': 6, 'sesg-c4-one': 7, 'sesg-c4-moral': 8 },
    steps: [
      { line: N4.at('h', 'ex'), say: 'Hoshizora gets questions full of letters: TCFD, ESRS, GRI. They are not rivals doing one job; each has a <b>clear role</b>.' },
      { line: N4.at('ht', 'tc', 'tp'), say: '<b>TCFD</b>, a task force set up by the Financial Stability Board, published climate recommendations in 2017 built on <b>four pillars</b>.', wait: 4000 },
      { line: N4.at('hi', 'is', 'it'), say: 'The <b>ISSB</b> issued <b>IFRS S1</b> (general) and <b>S2</b> (climate) in June 2023 for investors. S2 builds in TCFD, which then disbanded.', wait: 4200 },
      { line: N4.at('he', 'ec', 'ed'), say: 'The EU’s <b>CSRD</b> is a law; its <b>ESRS</b> standards say what to report, with double materiality and required assurance. EU simplification in 2025 cut back its scope.', wait: 4400 },
      { line: N4.at('hg', 'gr'), say: '<b>GRI</b> is the long-standing voluntary standard for <b>impacts</b> on people and the planet, written for every reader, not only investors.' },
      { line: N4.at('hl', 'lens'), say: 'Line them up by <b>reader</b>: ISSB serves investors, GRI serves everyone affected, and ESRS covers both through double materiality.' },
      { line: N4.at('law'), say: 'A <b>standard</b> says what to report; a <b>law</b> decides who must. ISSB becomes mandatory only when a country adopts it, as Japan does through SSBJ.' },
      { line: N4.at('one'), say: 'Good practice: keep <b>one data set</b> and a mapping table to each framework, instead of a separate spreadsheet for every request.' },
      { line: N4.at('hk', 'k'), say: 'You do not need every clause. Know each framework’s <b>reader and lens</b>, and which ones your company must follow.' }
    ].map(function (s, k) {
      var own = s.run;
      s.run = function (a, kk) {
        a.text('sesg-c4-t3', '<i>Status</i>' + (kk >= 2 ? 'legacy: now inside IFRS S2' : 'widely used'));
        a.rm('sesg-c4-t', 'gray blue green red amber purple'); a.add('sesg-c4-t', kk >= 2 ? 'gray' : 'amber');
        if (own) own(a, kk);
      };
      return s;
    })
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-what-why': {
      facts: [
        ['ESG', 'Environmental, social and governance: a way to describe sustainability risks to a company and its impacts on others'],
        ['Disclosure', 'Information a company publishes, often in a regulated filing, so outsiders can judge it'],
        ['Sustainability-linked loan', 'A loan whose interest rate moves with agreed ESG targets, so the lender needs reliable data'],
        ['Stakeholder', 'Anyone who affects or is affected by the company: investors, staff, customers, suppliers, communities'],
        ['ESG rating', 'A score sold by a data firm; different raters often score the same company very differently']
      ],
      pitfalls: [
        'Treating ESG as charity or PR instead of risk and performance data.',
        'Collecting every number anyone asks for instead of focusing on what is material.',
        'Letting marketing claims run ahead of the data behind them.'
      ],
      uses: [
        'Investors screen and engage companies using ESG disclosures and ratings.',
        'Banks price green and sustainability-linked loans on reported KPIs.',
        'Large buyers send supplier questionnaires to fill their own value-chain reports.'
      ],
      interview: [
        { q: 'Why do investors care about ESG if it is not in the financial statements?', a: 'Because many ESG issues turn into costs, revenue or risk later: energy prices, regulation, supply disruption, lawsuits. Disclosure lets investors price those risks before they hit the accounts.' },
        { q: 'What is the difference between E, S and G?', a: 'E covers the company’s effect on and exposure to nature (energy, emissions, water, waste). S covers people (staff, suppliers, customers, communities). G covers how the company is run and controlled (board, ethics, pay, controls).' }
      ]
    },
    'esg-reporting-chain': {
      facts: [
        ['Data owner', 'The person who produces and signs off a number at the source, e.g. a plant manager for energy'],
        ['Consolidation', 'Adding site and subsidiary data into one group figure, using the chosen boundary'],
        ['Reporting boundary', 'Which entities and sites are included; ideally the same as the financial statements'],
        ['Assurance', 'An independent check of reported information against evidence, by an audit or assurance firm'],
        ['Rater / data provider', 'A firm that collects company data, scores it and sells the scores to investors']
      ],
      pitfalls: [
        'Having no named data owner, so nobody can explain a number when the assurer asks.',
        'Using a different boundary or year for ESG data than for the accounts.',
        'Answering each customer or rater request from scratch, with different numbers each time.'
      ],
      uses: [
        'IT teams build the pipeline from source systems to the report.',
        'Consultants run readiness projects before new disclosure rules apply.',
        'Assurance firms test controls and sample evidence each year.'
      ],
      interview: [
        { q: 'Who makes money in ESG reporting?', a: 'Software vendors (platforms), consultants (materiality and readiness work), assurance providers (fees) and rating or data firms (scores sold to investors). The reporting company benefits through access to capital, customers and talent.' },
        { q: 'Why should the ESG reporting period match the financial year?', a: 'So investors can relate ESG figures to the financial results, and because regulated filings put both in the same report on the same timetable.' }
      ]
    },
    'esg-materiality': {
      facts: [
        ['Financial materiality', 'Outside-in: information that could reasonably affect investors’ decisions about the company'],
        ['Impact materiality', 'Inside-out: the company’s actual or potential effects on people and the environment'],
        ['Double materiality', 'A topic is material if it passes either test; used by CSRD and ESRS'],
        ['Materiality matrix', 'A chart of topics by the two scores; a communication tool, not the assessment itself'],
        ['Dynamic materiality', 'Topics move over time, often from impact-only to financial as rules and markets change']
      ],
      pitfalls: [
        'Copying a peer’s matrix instead of assessing your own value chain.',
        'Choosing the cut-off after seeing the results, to keep a topic in or out.',
        'Not keeping evidence of who was consulted and why each score was given.'
      ],
      uses: [
        'Deciding which disclosures and metrics the reporting system must collect.',
        'Explaining to assurance providers why a topic was left out.',
        'Spotting emerging risks before they become financial.'
      ],
      interview: [
        { q: 'Explain single versus double materiality in one minute.', a: 'Single (financial) materiality asks whether a topic affects the company’s value; ISSB and SSBJ use it. Double materiality also asks whether the company significantly affects people or the planet, and reports the topic if either answer is yes; CSRD/ESRS use it.' },
        { q: 'Can an impact-only topic become financially material?', a: 'Yes. New regulation, taxes, lawsuits or customer demands can turn an impact into a cost or a revenue risk. That is why the assessment is repeated, typically every year.' }
      ]
    },
    'esg-frameworks': {
      facts: [
        ['TCFD', 'Task Force on Climate-related Financial Disclosures; 2017 recommendations; disbanded in 2023 after the ISSB took over'],
        ['ISSB', 'International Sustainability Standards Board of the IFRS Foundation; issued IFRS S1 and S2 in June 2023'],
        ['IFRS S1 / S2', 'S1: general sustainability-related disclosures; S2: climate-related disclosures'],
        ['CSRD / ESRS', 'EU Corporate Sustainability Reporting Directive; European Sustainability Reporting Standards set what to report'],
        ['GRI', 'Global Reporting Initiative standards for reporting impacts; voluntary and widely used']
      ],
      pitfalls: [
        'Thinking ISSB applies automatically: each jurisdiction decides whether and when to adopt it.',
        'Treating frameworks as rivals and building a separate data set for each.',
        'Quoting dates and thresholds from memory: EU scope and timing changed in 2025, so check current rules.'
      ],
      uses: [
        'Choosing which framework drives the data model of a reporting system.',
        'Building a mapping table from one metric list to ISSB, ESRS and GRI references.',
        'Answering investor and customer questions with consistent numbers.'
      ],
      interview: [
        { q: 'What happened to TCFD?', a: 'Its four-pillar structure (governance, strategy, risk management, metrics and targets) was built into IFRS S2. The task force disbanded in 2023 and the IFRS Foundation took over monitoring of climate disclosures.' },
        { q: 'A company reports under GRI already. Is it ready for ISSB?', a: 'Partly. Much data overlaps, but GRI is impact-focused while ISSB asks for financially material risks and opportunities, their effects on the business and strategy, and links to the financial statements.' }
      ]
    }
  });
})();
