/* AI Use Cases by Industry track — Intermediate (level 'mid'): signature use cases in retail & e-commerce,
 * finance & insurance, healthcare, and manufacturing / energy / logistics. Each lesson walks the industry's
 * value chain, finds where money leaks, then plays two or three use cases: the AI at work, the data it needs
 * and the value it brings (computed from the fixed figures at the top of the lesson, checked with throw).
 * Stage is 800 x 450 px; notes panel lines are found by their exact full text (at('...')).
 * Every step calls render(a, n), which paints the complete picture for step n. Prefix: taibyindust-m-.
 * All companies, people and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-m-';
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var NUMS = ['①', '②', '③'];

  /* ---------- mini visuals inside a use-case card (animated by CSS when the card gets taibyindust-m-go) ---------- */
  var visual = function (v) {
    var h = '';
    if (v.kind === 'bars') {
      h = '<div class="taibyindust-m-bars">' + v.vals.map(function (x, k) {
        var last = v.fc && k === v.vals.length - 1;
        return '<i class="' + (last ? 'taibyindust-m-fc' : '') + (v.hot && v.hot.indexOf(k) >= 0 ? ' taibyindust-m-hot' : '') +
          '" style="--h:' + Math.round(x / v.max * 100) + '%;--k:' + k + '"></i>';
      }).join('') + (v.line ? '<em class="taibyindust-m-thr" style="bottom:' + Math.round(v.line / v.max * 100) + '%"></em>' : '') + '</div>';
    } else if (v.kind === 'dots') {
      var dots = '';
      for (var k = 0; k < v.n; k++) {
        dots += '<i class="' + (v.bad.indexOf(k) >= 0 ? 'taibyindust-m-bad' : v.warn && v.warn.indexOf(k) >= 0 ? 'taibyindust-m-warn' : '') + '" style="--k:' + k + '"></i>';
      }
      h = '<div class="taibyindust-m-dots">' + dots + '</div>';
    } else if (v.kind === 'rank') {
      h = '<ol class="taibyindust-m-rank">' + v.rows.map(function (r, k) {
        return '<li style="--k:' + k + '"' + (r[2] ? ' class="taibyindust-m-top"' : '') + '><span>' + r[0] + '</span><b>' + r[1] + '</b></li>';
      }).join('') + '</ol>';
    } else if (v.kind === 'doc') {
      h = '<div class="taibyindust-m-doc"><i></i><i></i><i></i><i></i><u>' + v.mark + '</u></div>';
    } else if (v.kind === 'flow') {
      h = '<div class="taibyindust-m-flow">' + v.steps.map(function (t, k) {
        return '<span class="chip' + (v.hit === k ? ' amber' : '') + '" style="--k:' + k + '">' + t + '</span>';
      }).join('<b>→</b>') + '</div>';
    } else if (v.kind === 'route') {
      h = '<svg class="taibyindust-m-route" viewBox="0 0 220 70" aria-hidden="true">' +
        '<path class="taibyindust-m-r0" pathLength="1" d="M10 60 L120 10 L40 30 L200 55 L150 12 L210 20"/>' +
        '<path class="taibyindust-m-r1" pathLength="1" d="M10 60 L40 30 L120 10 L150 12 L210 20 L200 55"/>' +
        [[10, 60], [40, 30], [120, 10], [150, 12], [210, 20], [200, 55]].map(function (p, k) {
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (k ? 4.5 : 6) + '"' + (k ? '' : ' class="taibyindust-m-depot"') + '/>';
        }).join('') + '</svg>';
    }
    return '<div class="taibyindust-m-vis">' + h + '</div>' + (v.cap ? '<div class="taibyindust-m-cap">' + v.cap + '</div>' : '');
  };

  /* ---------- one industry lesson from a config ----------
   * cfg.chain: value-chain stages; cfg.pain: indexes of the stages where money leaks
   * cfg.cards: [{ title, type, tone, vis, data: [...], big, small }]
   * cfg.steps: [{ st: 'state', line: [...], say }] where state is a string of flags:
   *   c = chain, p = pain, k = KPIs, w = watch-outs, m = moral, and one digit per card (0-3 = card level) */
  var industry = function (cfg) {
    var key = cfg.key, id = function (k) { return P + key + '-' + k; };
    var all = [];
    var item = function (k, x, y, html, o) { o = o || {}; all.push(id(k)); o.cls = (o.cls || '') + ' hidden'; return I(id(k), x, y, html, o); };
    var at = finder(cfg.code, cfg.id);
    var n = cfg.cards.length, GAP = 12, CW = Math.floor((772 - GAP * (n - 1)) / n);
    var sw = Math.floor((772 - 8 * (cfg.chain.length - 1)) / cfg.chain.length);
    var html = item('h', 14, 4, '<div class="taibyindust-kick">' + cfg.kick + '</div>', { w: 772 }) +
      item('ch', 14, 24, cfg.chain.map(function (c, k) {
        return '<span class="taibyindust-m-stage" id="' + id('s' + k) + '" style="width:' + sw + 'px">' + c + '</span>';
      }).join(''), { w: 772, cls: 'taibyindust-m-chain' });
    cfg.cards.forEach(function (c, k) {
      html += item('u' + k, 14 + k * (CW + GAP), n === 3 ? 70 : 80,
        '<div class="hd">' + NUMS[k] + ' ' + c.title + '</div>' +
        '<span class="chip ' + c.tone + ' taibyindust-m-type">' + c.tp + '</span>' + visual(c.vis) +
        '<div class="taibyindust-m-data"><i>Data</i>' + c.data.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
        '<div class="taibyindust-m-val"><b>' + c.big + '</b><span>' + c.small + '</span></div>',
        { w: CW, cls: 'card taibyindust-card taibyindust-m-uc taibyindust-m-n' + n + ' ' + c.tone });
    });
    html += item('k', 14, 340, '<i class="taibyindust-m-lab">KPIs</i>' + cfg.kpis.map(function (t) { return '<span class="chip blue">' + t + '</span>'; }).join(''), { w: 772, cls: 'taibyindust-m-row' }) +
      item('w', 14, 369, '<i class="taibyindust-m-lab">Watch</i>' + cfg.watch.map(function (t) { return '<span class="chip red">' + t + '</span>'; }).join(''), { w: 772, cls: 'taibyindust-m-row' }) +
      item('m', 0, 402, '<span>' + cfg.moral + '</span>', { w: 800, cls: 'moral' });
    var render = function (a, st) {
      var on = ['h'];
      if (st.indexOf('c') >= 0) on.push('ch');
      if (st.indexOf('k') >= 0) on.push('k');
      if (st.indexOf('w') >= 0) on.push('w');
      if (st.indexOf('m') >= 0) on.push('m');
      var lv = (st.match(/\d/g) || []).map(Number);
      cfg.cards.forEach(function (c, k) {
        var l = lv[k] || 0, u = id('u' + k);
        if (l) on.push('u' + k);
        a.rm(u, 'taibyindust-m-go taibyindust-m-l2 taibyindust-m-l3');
        if (l >= 1) a.add(u, 'taibyindust-m-go');
        if (l >= 2) a.add(u, 'taibyindust-m-l2');
        if (l >= 3) a.add(u, 'taibyindust-m-l3');
      });
      on = on.map(id);
      var off = all.filter(function (i) { return on.indexOf(i) < 0; });
      if (off.length) a.hide(off.join(' '));
      a.show(on.join(' '));
      cfg.chain.forEach(function (c, k) { a[st.indexOf('p') >= 0 && cfg.pain.indexOf(k) >= 0 ? 'add' : 'rm'](id('s' + k), 'taibyindust-m-pain'); });
    };
    return {
      level: 'mid', id: cfg.id, title: cfg.title, pillar: cfg.pillar, file: cfg.id + '.md', tag: cfg.tag,
      code: cfg.code.join('\n'), html: html,
      steps: cfg.steps.map(function (s, k) {
        var prev = k ? cfg.steps[k - 1].st : '';
        return { line: at.apply(null, s.line), say: s.say, wait: s.wait || 3600, run: function (a) {
          render(a, s.st);
          (s.st.match(/\d/g) || []).forEach(function (l, j) { if (l !== ((prev.match(/\d/g) || [])[j] || '0')) a.flash(id('u' + j)); });
        } };
      })
    };
  };

  var S = [];

  /* ======================= 1. Retail & E-commerce (Sakura Mart, fictional) ======================= */
  (function () {
    /* demand forecasting: fresh-food sales and waste */
    var FRESH_M = 2000, WASTE_OLD = 6.0, WASTE_NEW = 4.5;          /* ¥M a year; waste as % of fresh sales */
    var SAVE_M = FRESH_M * (WASTE_OLD - WASTE_NEW) / 100;
    var BENTO = [88, 74, 95, 81], FC = 79, FIXED = 100;              /* last four Mondays, forecast, old fixed order */
    /* recommendations: online shop */
    var VISITS = 1200000, CONV_OLD = 2.0, CONV_NEW = 2.2, AOV = 4500;
    var EXTRA_MONTH = VISITS * (CONV_NEW - CONV_OLD) / 100 * AOV;
    if (Math.round(SAVE_M) !== 30 || Math.round(EXTRA_MONTH) !== 10800000 || FC >= FIXED) throw new Error('retail-ecommerce: data');
    var code = [
      '# Retail & E-commerce',
      'Margin per item, minus waste and markdowns',
      'Value chain: buy → stock → sell → deliver → return',
      '',
      '# Where money leaks',
      '- Too much stock: waste and markdowns',
      '- Too little stock: lost sales',
      '- Online visitors who leave without buying',
      '',
      '# ① Demand forecasting (Predict)',
      '- Forecast each item, store and day',
      '- Data: POS sales, calendar, weather, promotions',
      '- Value: less fresh-food waste, fewer empty shelves',
      '',
      '# ② Product recommendations (Recommend)',
      '- Rank products for each shopper',
      '- Data: clicks, past orders, product catalogue',
      '- Value: higher conversion and bigger baskets',
      '',
      '# KPIs',
      '- Waste rate, stockout rate, forecast error',
      '- Conversion rate, average order value',
      '',
      '# Watch out',
      '- Store staff must trust the forecast',
      '- Prove the uplift with an A/B test'
    ];
    S.push(industry({
      key: 'ret', id: 'retail-ecommerce', title: 'Retail & E-commerce', pillar: 'Retail', code: code,
      tag: 'Retail earns a thin margin per item, so AI pays off by <b>cutting waste</b> and <b>selling more per visit</b>.',
      kick: 'Sakura Mart · 120 stores + online shop',
      chain: ['Buy', 'Stock', 'Sell', 'Deliver', 'Return'], pain: [1, 2],
      cards: [
        { title: 'Demand forecasting', tp: 'Predict', tone: 'blue',
          vis: { kind: 'bars', vals: BENTO.concat([FC]), max: FIXED, fc: true, line: FIXED, cap: 'Bento sales, last 4 Mondays → forecast <b>' + FC + '</b> (was a fixed ' + FIXED + ')' },
          data: ['POS sales', 'calendar', 'weather', 'promotions'],
          big: '¥' + SAVE_M + 'M / year', small: 'waste ' + WASTE_OLD.toFixed(1) + '% → ' + WASTE_NEW.toFixed(1) + '% of ¥' + num(FRESH_M) + 'M fresh sales' },
        { title: 'Product recommendations', tp: 'Recommend', tone: 'purple',
          vis: { kind: 'rank', rows: [['Tomato sauce', '0.71', 1], ['Parmesan', '0.58'], ['Olive oil', '0.44']], cap: 'Shopper just added pasta' },
          data: ['clicks', 'past orders', 'catalogue'],
          big: '+¥' + (EXTRA_MONTH / 1e6).toFixed(1) + 'M / month', small: 'conversion ' + CONV_OLD.toFixed(1) + '% → ' + CONV_NEW.toFixed(1) + '% on ' + num(VISITS) + ' visits, ¥' + num(AOV) + ' basket' }
      ],
      kpis: ['waste rate', 'stockout rate', 'forecast error', 'conversion', 'order value'],
      watch: ['staff trust', 'prove with A/B test'],
      moral: 'Retail AI wins on the shelf and in the basket',
      steps: [
        { st: 'c', line: ['# Retail & E-commerce', 'Margin per item, minus waste and markdowns', 'Value chain: buy → stock → sell → deliver → return'],
          say: 'Sakura Mart buys from suppliers, stocks 120 stores and an online shop, sells, delivers and takes returns. It earns a <b>thin margin</b> on each item.' },
        { st: 'cp', line: ['# Where money leaks', '- Too much stock: waste and markdowns', '- Too little stock: lost sales', '- Online visitors who leave without buying'],
          say: 'Money leaks at <b>Stock</b> (too much means waste, too little means lost sales) and at <b>Sell</b>, where most online visitors leave without buying.' },
        { st: 'cp1', line: ['# ① Demand forecasting (Predict)', '- Forecast each item, store and day'],
          say: 'Use case ①: <b>forecast demand</b> for each item, store and day. Stores used to order a fixed ' + FIXED + ' bento every Monday; the forecast says <b>' + FC + '</b>.' },
        { st: 'cp2', line: ['- Data: POS sales, calendar, weather, promotions'],
          say: 'The data: <b>POS sales</b> history, the calendar (holidays, paydays), the weather forecast and planned promotions.' },
        { st: 'cp3', line: ['- Value: less fresh-food waste, fewer empty shelves'],
          say: 'The value: fresh-food waste falls from ' + WASTE_OLD.toFixed(1) + '% to ' + WASTE_NEW.toFixed(1) + '% of ¥' + num(FRESH_M) + 'M sales. That is <b>¥' + SAVE_M + 'M a year</b>, before counting fewer empty shelves.' },
        { st: 'cp32', line: ['# ② Product recommendations (Recommend)', '- Rank products for each shopper', '- Data: clicks, past orders, product catalogue'],
          say: 'Use case ②: <b>recommendations</b> online. A shopper adds pasta; the model ranks tomato sauce first. It learns from clicks, past orders and the catalogue.' },
        { st: 'cp33', line: ['- Value: higher conversion and bigger baskets'],
          say: 'Conversion rises from ' + CONV_OLD.toFixed(1) + '% to ' + CONV_NEW.toFixed(1) + '% on ' + num(VISITS) + ' visits a month at a ¥' + num(AOV) + ' basket: <b>+¥' + (EXTRA_MONTH / 1e6).toFixed(1) + 'M of sales a month</b>.', wait: 4000 },
        { st: 'cp33k', line: ['# KPIs', '- Waste rate, stockout rate, forecast error', '- Conversion rate, average order value'],
          say: 'Track it with retail <b>KPIs</b>: waste and stockout rates, forecast error, conversion and average order value.' },
        { st: 'cp33kw', line: ['# Watch out', '- Store staff must trust the forecast', '- Prove the uplift with an A/B test'],
          say: 'Two traps: store staff override a forecast they do not trust, and an uplift is only real if an <b>A/B test</b> proves it.' },
        { st: 'cp33kwm', line: ['Margin per item, minus waste and markdowns'],
          say: 'Retail AI wins in two places: <b>on the shelf</b> (right stock) and <b>in the basket</b> (more per visit).', wait: 3400 }
      ]
    }));
  })();

  /* ======================= 2. Finance & Insurance (Aoba Financial, fictional) ======================= */
  (function () {
    var PAYS = 10000000, FRAUD_RATE = 0.05, AVG_FRAUD = 30000;   /* payments a month, % fraud, ¥ per fraud */
    var CATCH_RULES = 50, CATCH_MODEL = 70;                       /* % of fraud caught */
    var FRAUDS = PAYS * FRAUD_RATE / 100, LOSS = FRAUDS * AVG_FRAUD;
    var SAVED = LOSS * (CATCH_MODEL - CATCH_RULES) / 100;
    var CLAIMS = 8000, SIMPLE = 40, MIN_EACH = 45;                /* claims a month, % simple, handler minutes each */
    var HOURS = CLAIMS * SIMPLE / 100 * MIN_EACH / 60;
    if (FRAUDS !== 5000 || LOSS !== 150000000 || SAVED !== 30000000 || HOURS !== 2400) throw new Error('finance-insurance: data');
    var code = [
      '# Finance & Insurance',
      'Earn interest, fees and premiums',
      'Lose money to bad loans, fraud and claims',
      '',
      '# Where money leaks',
      '- Fraud on card payments',
      '- Slow, manual claim handling',
      '',
      '# ① Card fraud detection (Detect)',
      '- Score each payment while it is approved',
      '- Data: labelled past payments, merchant, device',
      '- Trade-off: catch more fraud vs block good customers',
      '',
      '# ② Claims triage (Automate + Generate)',
      '- Read the form and photos, sort by complexity',
      '- Simple claims paid automatically',
      '- Complex claims: a summary for the handler',
      '',
      '# KPIs',
      '- Fraud losses, false declines',
      '- Claim cycle time, cost per claim',
      '',
      '# Watch out',
      '- Be able to explain each decision',
      '- Monitor models for drift and bias'
    ];
    S.push(industry({
      key: 'fin', id: 'finance-insurance', title: 'Finance & Insurance', pillar: 'Finance', code: code,
      tag: 'Finance sells trust and risk, so AI pays off by <b>stopping fraud</b> and <b>handling claims faster</b>.',
      kick: 'Aoba Financial · card payments + car insurance',
      chain: ['Attract', 'Assess risk', 'Transact', 'Claims', 'Report'], pain: [2, 3],
      cards: [
        { title: 'Card fraud detection', tp: 'Detect', tone: 'red',
          vis: { kind: 'dots', n: 28, bad: [6, 19], warn: [12], cap: '2 frauds flagged, 1 honest payment wrongly held' },
          data: ['labelled payments', 'merchant', 'device', 'location'],
          big: '¥' + SAVED / 1e6 + 'M / month', small: 'losses avoided: catch rate ' + CATCH_RULES + '% → ' + CATCH_MODEL + '% of ¥' + LOSS / 1e6 + 'M' },
        { title: 'Claims triage', tp: 'Automate + Generate', tone: 'amber',
          vis: { kind: 'flow', steps: ['read', 'sort', 'pay', 'summarise'], hit: 2, cap: 'Simple claims paid at once; complex ones summarised' },
          data: ['claim forms', 'photos', 'policy terms', 'past decisions'],
          big: num(HOURS) + ' hours / month', small: SIMPLE + '% of ' + num(CLAIMS) + ' claims skip ' + MIN_EACH + ' min of manual work' }
      ],
      kpis: ['fraud losses', 'false declines', 'claim cycle time', 'cost per claim'],
      watch: ['explain decisions', 'drift and bias'],
      moral: 'In finance, catch the bad case without blocking the good customer',
      steps: [
        { st: 'c', line: ['# Finance & Insurance', 'Earn interest, fees and premiums', 'Lose money to bad loans, fraud and claims'],
          say: 'Aoba Financial runs a card business and a car insurer. It earns <b>interest, fees and premiums</b>, and loses money to bad loans, fraud and claims.' },
        { st: 'cp', line: ['# Where money leaks', '- Fraud on card payments', '- Slow, manual claim handling'],
          say: 'Two leaks stand out: <b>fraud</b> on card payments, and <b>slow, manual</b> claim handling that costs staff time and annoys customers.' },
        { st: 'cp1', line: ['# ① Card fraud detection (Detect)', '- Score each payment while it is approved'],
          say: 'Use case ①: <b>detect fraud</b>. Every payment gets a risk score in the fraction of a second while it is being approved.' },
        { st: 'cp2', line: ['- Data: labelled past payments, merchant, device'],
          say: 'It learns from <b>labelled</b> past payments (fraud or not), plus merchant, device and location. Fraud is rare: ' + FRAUD_RATE + '% of ' + num(PAYS) + ' payments.' },
        { st: 'cp3', line: ['- Trade-off: catch more fraud vs block good customers'],
          say: 'The model catches ' + CATCH_MODEL + '% of fraud instead of ' + CATCH_RULES + '% with rules: <b>¥' + SAVED / 1e6 + 'M</b> a month less loss. But see the amber dot: an honest customer was blocked. That is the trade-off.', wait: 4200 },
        { st: 'cp31', line: ['# ② Claims triage (Automate + Generate)', '- Read the form and photos, sort by complexity'],
          say: 'Use case ②: <b>claims triage</b>. The system reads the claim form and photos, checks the policy, and sorts each claim by complexity.' },
        { st: 'cp33', line: ['- Simple claims paid automatically', '- Complex claims: a summary for the handler'],
          say: 'Simple claims (' + SIMPLE + '%) are paid automatically; complex ones go to a handler with a generated summary. That frees <b>' + num(HOURS) + ' hours</b> a month.', wait: 4000 },
        { st: 'cp33k', line: ['# KPIs', '- Fraud losses, false declines', '- Claim cycle time, cost per claim'],
          say: 'The KPIs pair a gain with its cost: fraud losses <b>and</b> false declines; claim cycle time <b>and</b> cost per claim.' },
        { st: 'cp33kw', line: ['# Watch out', '- Be able to explain each decision', '- Monitor models for drift and bias'],
          say: 'Regulators and customers expect you to <b>explain</b> a declined payment or claim, and to monitor models for drift and unfair bias.' },
        { st: 'cp33kwm', line: ['Lose money to bad loans, fraud and claims'],
          say: 'In finance the art is to <b>catch the bad case</b> without <b>blocking the good customer</b>.', wait: 3400 }
      ]
    }));
  })();

  /* ======================= 3. Healthcare (Minato General Hospital, fictional) ======================= */
  (function () {
    var SCANS = 300, URGENT = 3, WAIT_OLD = 4, WAIT_NEW = 0.5;      /* scans a day, % urgent, hours until read */
    var URG_N = SCANS * URGENT / 100;
    var PATIENTS = 20, MIN_SAVED = 6, DOCTORS = 40;                  /* per doctor per day */
    var MIN_DOC = PATIENTS * MIN_SAVED, HRS_ALL = MIN_DOC * DOCTORS / 60;
    if (URG_N !== 9 || MIN_DOC !== 120 || HRS_ALL !== 80) throw new Error('healthcare: data');
    var code = [
      '# Healthcare',
      'In Japan, paid per service by public insurance',
      'Doctors’ time is the scarcest resource',
      '',
      '# Where time leaks',
      '- Urgent scans wait in a long queue',
      '- Doctors spend hours writing notes',
      '',
      '# ① Imaging triage (Detect)',
      '- Flag scans with a likely urgent finding',
      '- Move them to the top of the queue',
      '- The radiologist still makes the diagnosis',
      '',
      '# ② Visit notes (Generate)',
      '- Draft the note from the consultation',
      '- The doctor checks and signs it',
      '',
      '# KPIs',
      '- Time to read urgent scans, missed findings',
      '- Note-writing time per visit',
      '',
      '# Watch out',
      '- Medical data needs consent and care',
      '- Diagnostic software can be a medical device'
    ];
    S.push(industry({
      key: 'hc', id: 'healthcare', title: 'Healthcare', pillar: 'Health', code: code,
      tag: 'In healthcare the scarce resource is <b>clinicians’ time</b>, so AI helps them see the urgent case sooner and write less.',
      kick: 'Minato General Hospital · 40 doctors',
      chain: ['Book', 'Diagnose', 'Treat', 'Document', 'Follow up'], pain: [1, 3],
      cards: [
        { title: 'Imaging triage', tp: 'Detect', tone: 'red',
          vis: { kind: 'rank', rows: [['Scan 214 · likely bleed', '0.93', 1], ['Scan 198', '0.12'], ['Scan 201', '0.08']], cap: 'A likely urgent scan jumps the queue' },
          data: ['specialist-labelled scans', 'reports', 'scanner types'],
          big: WAIT_OLD + ' h → ' + WAIT_NEW + ' h', small: 'until the ' + URG_N + ' urgent scans a day (' + URGENT + '% of ' + SCANS + ') are read' },
        { title: 'Visit notes', tp: 'Generate', tone: 'green',
          vis: { kind: 'doc', mark: 'draft · doctor signs', cap: 'Drafted from the consultation' },
          data: ['consultation audio (with consent)', 'note templates', 'doctors’ edits'],
          big: MIN_DOC + ' min / doctor / day', small: MIN_SAVED + ' min saved × ' + PATIENTS + ' patients; ' + HRS_ALL + ' h a day for ' + DOCTORS + ' doctors' }
      ],
      kpis: ['time to read urgent scans', 'missed findings', 'note time per visit'],
      watch: ['consent', 'medical-device rules', 'clinician decides'],
      moral: 'Healthcare AI gives clinicians time; it does not take their decisions',
      steps: [
        { st: 'c', line: ['# Healthcare', 'In Japan, paid per service by public insurance', 'Doctors’ time is the scarcest resource'],
          say: 'Minato General books, diagnoses, treats, documents and follows up. In Japan, care is mostly <b>paid per service</b> through public insurance, and doctors’ time is the scarcest resource.', wait: 4000 },
        { st: 'cp', line: ['# Where time leaks', '- Urgent scans wait in a long queue', '- Doctors spend hours writing notes'],
          say: 'Time leaks at <b>Diagnose</b>, where an urgent scan can wait hours in a queue of routine ones, and at <b>Document</b>, where notes eat doctors’ evenings.' },
        { st: 'cp1', line: ['# ① Imaging triage (Detect)', '- Flag scans with a likely urgent finding', '- Move them to the top of the queue'],
          say: 'Use case ①: <b>imaging triage</b>. A model flags scans with a likely urgent finding, such as a bleed, and moves them to the top of the reading queue.' },
        { st: 'cp2', line: ['- The radiologist still makes the diagnosis'],
          say: 'It learns from scans <b>labelled by specialists</b>, across scanner types. The radiologist still reads every scan and makes the diagnosis.' },
        { st: 'cp3', line: ['# ① Imaging triage (Detect)'],
          say: 'The value is speed where it matters: the ' + URG_N + ' urgent scans a day are read in about <b>' + WAIT_NEW + ' h</b> instead of ' + WAIT_OLD + ' h.' },
        { st: 'cp31', line: ['# ② Visit notes (Generate)', '- Draft the note from the consultation'],
          say: 'Use case ②: <b>visit notes</b>. With the patient’s consent, the consultation is transcribed and drafted into the hospital’s note template.' },
        { st: 'cp33', line: ['- The doctor checks and signs it'],
          say: 'The doctor checks and signs. Saving ' + MIN_SAVED + ' minutes on ' + PATIENTS + ' patients gives each doctor <b>' + MIN_DOC + ' minutes</b> a day: ' + HRS_ALL + ' hours across the hospital.', wait: 4000 },
        { st: 'cp33k', line: ['# KPIs', '- Time to read urgent scans, missed findings', '- Note-writing time per visit'],
          say: 'Measure speed <b>and</b> safety: time to read urgent scans, missed findings, and note time per visit.' },
        { st: 'cp33kw', line: ['# Watch out', '- Medical data needs consent and care', '- Diagnostic software can be a medical device'],
          say: 'Medical data is sensitive personal information and needs consent. In Japan, software that supports diagnosis can be regulated as a <b>medical device</b> under the PMD Act.', wait: 4200 },
        { st: 'cp33kwm', line: ['Doctors’ time is the scarcest resource'],
          say: 'Healthcare AI <b>gives clinicians time</b>; it does not take their decisions.', wait: 3400 }
      ]
    }));
  })();

  /* ======================= 4. Manufacturing, Energy & Logistics ======================= */
  (function () {
    var STOPS = 12, HRS_STOP = 6, COST_HR = 2, AVOID = 50;          /* unplanned stops a year, hours each, ¥M an hour, % avoided */
    var PDM_M = STOPS * HRS_STOP * COST_HR * AVOID / 100;
    var VIB = [31, 33, 32, 38, 47, 58], LIMIT = 50, VMAX = 70;       /* weekly vibration (mm/s × 10), alarm level */
    var MWH_DAY = 400, ERR_OLD = 5, ERR_NEW = 3, YEN_MWH = 10000;    /* demand, forecast error %, ¥ per MWh off plan */
    var MWH_YEAR = MWH_DAY * 365, ENERGY_M = MWH_YEAR * (ERR_OLD - ERR_NEW) / 100 * YEN_MWH / 1e6;
    var LOAD = [52, 48, 61, 80, 92, 74], LMAX = 100;                 /* MW across the day */
    var TRUCKS = 40, KM = 180, SHORTER = 8, DAYS = 250;              /* km per truck per day, % shorter */
    var KM_DAY = TRUCKS * KM * SHORTER / 100, KM_YEAR = KM_DAY * DAYS;
    if (PDM_M !== 72 || Math.round(ENERGY_M * 10) !== 292 || KM_DAY !== 576 || KM_YEAR !== 144000 || VIB[VIB.length - 1] <= LIMIT) throw new Error('factory-energy-logistics: data');
    var code = [
      '# Manufacturing, Energy & Logistics',
      'Physical assets: machines, grids, trucks',
      'Idle or wasted assets cost money every hour',
      '',
      '# ① Factory: predictive maintenance (Predict)',
      '- Sensors warn days before a machine fails',
      '- Data: vibration, temperature, failure log',
      '- Also: camera inspection of parts (Detect)',
      '',
      '# ② Energy: demand forecasting (Predict)',
      '- Forecast demand for each 30-minute slot',
      '- Data: past demand, weather, calendar',
      '- Smaller error, smaller imbalance cost',
      '',
      '# ③ Logistics: delivery routing',
      '- An optimiser plans the routes, not ML',
      '- ML predicts travel times that feed it',
      '- Driver hour limits make it more urgent',
      '',
      '# KPIs',
      '- Unplanned downtime, forecast error',
      '- Km per delivery, on-time rate'
    ];
    S.push(industry({
      key: 'ops', id: 'factory-energy-logistics', title: 'Manufacturing, Energy & Logistics', pillar: 'Operations', code: code,
      tag: 'Where money sits in <b>machines, grids and trucks</b>, AI pays off by keeping assets running and moving less.',
      kick: 'Hoshino Parts · Nagi Power · Tsubame Logistics',
      chain: ['Make', 'Power', 'Move'], pain: [0, 1, 2],
      cards: [
        { title: 'Predictive maintenance', tp: 'Predict', tone: 'blue',
          vis: { kind: 'bars', vals: VIB, max: VMAX, line: LIMIT, hot: [5], cap: 'Fix it at the next planned stop' },
          data: ['vibration', 'temperature', 'failure log'],
          big: '¥' + PDM_M + 'M / year', small: AVOID + '% of ' + STOPS + ' stops × ' + HRS_STOP + ' h × ¥' + COST_HR + 'M an hour' },
        { title: 'Demand forecasting', tp: 'Predict', tone: 'green',
          vis: { kind: 'bars', vals: LOAD, max: LMAX, fc: true, cap: 'Demand by time of day' },
          data: ['past demand', 'weather', 'calendar'],
          big: '¥' + ENERGY_M.toFixed(1) + 'M / year', small: 'error ' + ERR_OLD + '% → ' + ERR_NEW + '% of ' + num(MWH_YEAR) + ' MWh' },
        { title: 'Delivery routing', tp: 'Optimise + Predict', tone: 'amber',
          vis: { kind: 'route', cap: 'Same stops, shorter route' },
          data: ['orders', 'addresses', 'travel times'],
          big: num(KM_DAY) + ' km / day', small: SHORTER + '% shorter for ' + TRUCKS + ' trucks; ' + num(KM_YEAR) + ' km a year' }
      ],
      kpis: ['unplanned downtime', 'forecast error', 'km per delivery', 'on-time rate'],
      watch: ['sensor data quality', 'driver hour limits'],
      moral: 'Keep the assets running and move less',
      steps: [
        { st: 'c', line: ['# Manufacturing, Energy & Logistics', 'Physical assets: machines, grids, trucks', 'Idle or wasted assets cost money every hour'],
          say: 'Three industries built on <b>physical assets</b>: Hoshino Parts makes car parts, Nagi Power supplies electricity, Tsubame Logistics delivers parcels.' },
        { st: 'cp', line: ['Idle or wasted assets cost money every hour'],
          say: 'For all three, money leaks when assets are <b>idle or wasted</b>: a stopped line, power bought at the wrong time, a truck driving extra kilometres.' },
        { st: 'cp1', line: ['# ① Factory: predictive maintenance (Predict)', '- Sensors warn days before a machine fails', '- Data: vibration, temperature, failure log'],
          say: 'Use case ①: <b>predictive maintenance</b>. Vibration on a press has risen for three weeks and crosses the alarm line. Fix it at the next planned stop, not after a breakdown.', wait: 4000 },
        { st: 'cp2', line: ['- Also: camera inspection of parts (Detect)'],
          say: 'It learns from sensor data <b>and</b> the failure log. Factories often add a second use case: cameras that <b>detect</b> faulty parts.' },
        { st: 'cp3', line: ['# ① Factory: predictive maintenance (Predict)'],
          say: 'Avoiding ' + AVOID + '% of ' + STOPS + ' unplanned stops a year (' + HRS_STOP + ' h each at ¥' + COST_HR + 'M an hour) is worth <b>¥' + PDM_M + 'M a year</b>.' },
        { st: 'cp33', line: ['# ② Energy: demand forecasting (Predict)', '- Forecast demand for each 30-minute slot', '- Data: past demand, weather, calendar', '- Smaller error, smaller imbalance cost'],
          say: 'Use case ②: a power retailer forecasts demand for every <b>30-minute slot</b> from past demand and weather. Cutting the error from ' + ERR_OLD + '% to ' + ERR_NEW + '% saves about <b>¥' + ENERGY_M.toFixed(1) + 'M</b> a year in imbalance costs.', wait: 4400 },
        { st: 'cp333', line: ['# ③ Logistics: delivery routing', '- An optimiser plans the routes, not ML', '- ML predicts travel times that feed it'],
          say: 'Use case ③: <b>routing</b>. Note that the route itself comes from an optimisation solver, not machine learning; ML predicts the travel times it uses. ' + SHORTER + '% shorter routes save ' + num(KM_DAY) + ' km a day.', wait: 4400 },
        { st: 'cp333k', line: ['- Driver hour limits make it more urgent', '# KPIs', '- Unplanned downtime, forecast error', '- Km per delivery, on-time rate'],
          say: 'In Japan, the overtime cap for truck drivers that started in April 2024 makes every saved hour count. Track downtime, forecast error, km per delivery and on-time rate.', wait: 4200 },
        { st: 'cp333kw', line: ['- Data: vibration, temperature, failure log'],
          say: 'Watch the <b>data</b>: a loose sensor or a missing failure log breaks maintenance models, and routes must respect drivers’ hour limits.' },
        { st: 'cp333kwm', line: ['Physical assets: machines, grids, trucks'],
          say: 'Where money sits in physical assets, AI pays off by <b>keeping them running</b> and <b>moving less</b>.', wait: 3400 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'retail-ecommerce': {
      facts: [
        ['POS data', 'point-of-sale records: what sold, where, when and at what price; the base of retail forecasting'],
        ['Stockout', 'an item is out of stock when a customer wants it: a lost sale and often a lost customer'],
        ['Markdown', 'a price cut to clear stock that will not sell at full price'],
        ['Conversion rate', 'share of visits that end in an order'],
        ['Average order value (AOV)', 'sales divided by the number of orders'],
        ['A/B test', 'show the new version to a random half of visitors and compare with the other half']
      ],
      pitfalls: [
        'Forecasting at chain level when decisions are made per store and per day.',
        'Ignoring promotions and holidays, so the model learns that demand “jumps” at random.',
        'Counting extra revenue as profit; the gain is the margin on that revenue.',
        'Recommending only best-sellers that shoppers would have bought anyway.'
      ],
      uses: [
        'Auto-replenishment that turns forecasts into store orders, with buyers approving exceptions.',
        'Markdown optimisation for fresh food late in the day.',
        '“Customers also bought” and personalised email offers in online shops.'
      ],
      interview: [
        { q: 'How would you prove a recommender adds value?',
          a: 'Run an A/B test: randomly split visitors, show recommendations to one group, and compare conversion and order value. Then convert the extra sales into margin.' },
        { q: 'Why is fresh food a good first target for forecasting?',
          a: 'Short shelf life makes errors costly both ways (waste or empty shelves), sales history exists in POS data, and the result is easy to measure as waste and stockout rates.' }
      ]
    },
    'finance-insurance': {
      facts: [
        ['False decline', 'an honest payment blocked as suspected fraud; it costs sales and customer trust'],
        ['Class imbalance', 'fraud is a tiny share of payments, so accuracy alone is misleading'],
        ['Real-time scoring', 'the model scores a payment during authorisation, within a fraction of a second'],
        ['Straight-through processing', 'a claim or transaction handled from start to end without manual steps'],
        ['Model drift', 'performance falls as fraud patterns or customer behaviour change'],
        ['Explainability', 'being able to say why a model scored a case the way it did']
      ],
      pitfalls: [
        'Tuning only for catch rate and blocking many good customers.',
        'Training on old fraud labels; fraudsters change tactics quickly.',
        'Automating claim payment with no limit or random human audit.',
        'Using data that the customer did not agree to, or that encodes unfair bias.'
      ],
      uses: [
        'Anti-money-laundering alerts ranked for investigators.',
        'Credit scoring with clear reasons for each decision.',
        'Generating first-notice-of-loss summaries for claim handlers.'
      ],
      interview: [
        { q: 'A fraud model is 99.9% accurate. Is it good?',
          a: 'Not necessarily. If fraud is 0.05% of payments, a model that never flags anything is 99.95% accurate. Look at catch rate (recall), precision and the false-decline rate.' },
        { q: 'How would you limit risk when automating claim payments?',
          a: 'Only automate simple, low-value claims; set a payment cap; send a random sample to human review; log every decision with its reasons; and monitor fraud and complaint rates.' }
      ]
    },
    'healthcare': {
      facts: [
        ['Triage', 'sorting cases by urgency so the most urgent are handled first'],
        ['Clinical decision support', 'tools that help clinicians decide; the clinician stays responsible'],
        ['Special care-required personal information', 'in Japan’s APPI, medical history is in this sensitive category, which in principle needs consent to collect'],
        ['PMD Act', 'Japan’s law on drugs and medical devices; some diagnostic software is regulated as a medical device'],
        ['Sensitivity', 'share of real positive cases a test finds; in triage, missing an urgent case is costly']
      ],
      pitfalls: [
        'Testing on scans from one scanner and hospital, then deploying to others.',
        'Letting a high “normal” score make clinicians skip reading a scan.',
        'Recording consultations without clear patient consent.',
        'Measuring only time saved and not safety outcomes.'
      ],
      uses: [
        'Prioritising chest X-rays or head CTs with possible urgent findings.',
        'Ambient note-taking that drafts visit notes for the doctor to sign.',
        'Predicting no-shows to manage appointment overbooking.'
      ],
      interview: [
        { q: 'Why does imaging triage keep the radiologist in the loop?',
          a: 'The model can miss findings or raise false alarms; a clinician must make the diagnosis and is accountable for it. Triage changes the reading order, not who decides.' },
        { q: 'What would you check before rolling out note drafting?',
          a: 'Patient consent, where audio and text are stored, accuracy on real consultations, how doctors correct and sign drafts, and that no note is filed unchecked.' }
      ]
    },
    'factory-energy-logistics': {
      facts: [
        ['Predictive maintenance', 'repair based on predicted failure from sensor data, rather than a fixed schedule or after a breakdown'],
        ['OEE', 'overall equipment effectiveness: availability × performance × quality'],
        ['30-minute slots', 'in Japan, electricity supply and demand are planned and settled in 30-minute periods'],
        ['Imbalance cost', 'what a power retailer pays when actual demand differs from its plan'],
        ['Vehicle routing problem', 'an optimisation problem: visit all stops with the fewest km or hours under constraints'],
        ['2024 problem', 'Japan’s overtime cap for truck drivers from April 2024, which tightened delivery capacity']
      ],
      pitfalls: [
        'Building a failure model with almost no recorded failures to learn from.',
        'Alarms that maintenance staff cannot act on, or that cry wolf too often.',
        'Calling a routing solver “AI” and skipping the travel-time data it really needs.',
        'Forgetting that weather forecasts, not past weather, are what the energy model sees in production.'
      ],
      uses: [
        'Camera-based inspection of welds, castings or printed boards.',
        'Wind and solar output forecasting for grid planning.',
        'Predicting delivery time windows to tell customers when to expect a parcel.'
      ],
      interview: [
        { q: 'Is route optimisation machine learning?',
          a: 'Mostly no: it is mathematical optimisation (operations research). Machine learning helps by predicting inputs such as travel times or delivery durations.' },
        { q: 'How do you value predictive maintenance?',
          a: 'Count unplanned stops avoided × hours per stop × cost per hour of downtime, plus repair savings, minus the cost of sensors, the model and extra planned maintenance.' }
      ]
    }
  });
})();
