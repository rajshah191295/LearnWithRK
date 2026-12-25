/* Food & Beverage track: Real world lessons (level 'pro'): a self-order rollout for a client chain, running
 * food service in Japan (tax, price display, invoices, market forces), and a food-poisoning incident response.
 * Reuses the stage kit window.TFOODBEV from core.js. Stage is 800 x 450 px. Notes panel: steps find their lines
 * by key with at(). Every step paints its full end state with st.paint(). Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfoodbevera-
 * (CSS: realworld.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFOODBEV;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. Client case: self-order rollout ======================= */
  (function () {
    var st = K.stage('tfoodbevera-r1-');
    var I = st.I;
    var nt = K.notes('self-order-rollout', [
      ['h1', '# Case: self-order tablets for a 48-store teishoku chain'],
      ['client', 'Client: Midori Shokudo (fictional) · short of staff at lunch'],
      ['asis', 'As-is: paper order slips, order errors 4%, slow lunch tickets'],
      ['goal', 'Goal: fewer staff hours and errors, without losing guests'],
      ['', ''],
      ['h2', '# Plan'],
      ['pilot', '1. Pilot in 3 stores for 8 weeks, compare with 3 control stores'],
      ['kpi', '2. KPIs: staff hours, order errors, average check, ticket time'],
      ['risk', '3. Risks: older guests, Wi-Fi, menu photos, staff training'],
      ['wave', '4. Roll out the other 45 stores in 4 waves'],
      ['', ''],
      ['h3', '# Pilot result'],
      ['res', 'Net of control: staff hours −5%, errors −2.9 points, check +¥50'],
      ['take', '→ Pilot against control stores, then scale in waves']
    ]);
    var at = nt.at;
    /* KPI rows: [KPI, before, pilot, control, unit] — all pilot and control stores started at the same "before" */
    var KP = [['Staff hours a day', 120, 112.8, 118.8, 'h'], ['Order errors', 4.0, 1.0, 3.9, '%'],
      ['Average check', 900, 960, 910, '¥'], ['Lunch ticket time', 14, 11, 14, 'min']];
    var NET = KP.map(function (r) { return r[4] === 'h' ? (r[2] - r[3]) / r[1] : Math.round((r[2] - r[3]) * 10) / 10; });
    var SAVE_H = 120 * 0.05, WAGE = 1300, DAYS = 30, FEE = 30000, UPFRONT = 2040000;
    var SAVE_M = SAVE_H * WAGE * DAYS, NET_M = SAVE_M - FEE, PAYBACK = UPFRONT / NET_M;
    var WAVES = [12, 11, 11, 11];
    if (Math.round(NET[0] * 1000) !== -50 || NET[1] !== -2.9 || NET[2] !== 50 || NET[3] !== -3 || SAVE_M !== 234000 ||
      NET_M !== 204000 || PAYBACK !== 10 || sum(WAVES) + 3 !== 48) throw new Error('self-order-rollout: data');
    var fmt = function (r, v) { return r[4] === '¥' ? yen(v) : r[4] === '%' ? v.toFixed(1) + '%' : (r[4] === 'h' ? v.toFixed(1) + ' h' : v + ' min'); };
    var netTxt = function (k) {
      var r = KP[k], n = NET[k];
      if (r[4] === 'h') return pct(n);
      if (r[4] === '%') return n.toFixed(1) + ' pts';
      if (r[4] === '¥') return '+' + yen(n);
      return n + ' min';
    };
    var table = function (full) {
      var rows = KP.map(function (r, k) {
        return [r[0], fmt(r, r[1]), full ? fmt(r, r[2]) : '–', full ? fmt(r, r[3]) : '–', full ? '<b>' + netTxt(k) + '</b>' : '–'];
      });
      return hd('Pilot KPIs · per store') + K.table(['KPI', 'Before', 'Pilot', 'Control', 'Net'], rows, -1);
    };
    /* timeline: [key, label, weeks, tone] */
    var TL = [['s0', 'Discovery', 2, 'gray'], ['s1', 'Pilot · 3 stores', 8, 'blue'], ['s2', 'Review', 2, 'purple']]
      .concat(WAVES.map(function (n, k) { return ['s' + (3 + k), 'Wave ' + (k + 1) + ' · ' + n, 4, 'green']; }));
    /* segment widths in px (not to scale: short phases need room for their label) */
    var TLW = [104, 200, 88, 92, 92, 92, 92], TX = 20;
    var tlx = [], x = TX;
    TLW.forEach(function (w) { tlx.push(x); x += w; });
    if (TLW.length !== TL.length || x > 780 || sum(TL.map(function (t) { return t[2]; })) !== 28) throw new Error('self-order-rollout: timeline');
    var TLK = TL.map(function (t) { return t[0]; }).join(' ');
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var tb = function (a, full) { st.text(a, 'kpi', table(full)); };
    var hiTL = function (a, keys) { st.mark(a, TLK, keys, 'tfoodbevera-on'); };
    S.push({
      level: 'pro', id: 'self-order-rollout', title: 'Client Case: a Self-Order Rollout', pillar: 'Project', file: 'self-order-rollout.md',
      tag: 'A 48-store chain wants self-order tablets. The project proves the gain in <b>3 stores</b> before it touches the other 45.',
      code: nt.code,
      html:
        I('cl', 20, 46, hd('Midori Shokudo · client') + li('48 teishoku (set-meal) restaurants, mostly lunch') + li('Hard to hire part-timers for lunch'), { w: 330, cls: 'card blue tfoodbevera-card' }) +
        I('a0', 370, 46, K.tile('Order errors', '4.0%', 'wrong or missing items'), { w: 130, cls: 'tfoodbevera-tile red' }) +
        I('a1', 510, 46, K.tile('Lunch ticket time', '14 min', 'average'), { w: 130, cls: 'tfoodbevera-tile amber' }) +
        I('a2', 650, 46, K.tile('Staff hours', '120 h', 'a day per store'), { w: 130, cls: 'tfoodbevera-tile purple' }) +
        I('gl', 370, 156, '<b>Goal</b>: fewer staff hours and errors, without losing guests', { w: 410, cls: 'tfoodbevera-tag green' }) +
        TL.map(function (t, k) { return I(t[0], tlx[k], 50, '<small>' + t[2] + ' wk</small>' + t[1], { w: TLW[k] - 4, h: 50, cls: 'tfoodbevera-seg tfoodbevera-tl ' + t[3] }); }).join('') +
        I('gp', 20, 108, '<span class="chip">Pilot: stores 3, 17, 30</span> <span class="chip">Control: stores 5, 21, 33</span>', { w: 520, cls: 'tfoodbevera-chips' }) +
        I('kpi', 20, 146, '', { w: 520, cls: 'card gray tfoodbevera-card' }) +
        I('rk', 556, 146, hd('Risks → what we did') + li('Older guests → staff help') + li('Wi-Fi drops → offline queue') +
          li('Photos → shot in advance') + li('Training → store champions'), { w: 224, cls: 'card amber tfoodbevera-card' }) +
        I('pb', 556, 146, K.tile('Payback per store', PAYBACK + ' months', yen(SAVE_M) + ' saved − ' + yen(FEE) + ' fee a month'), { w: 224, cls: 'tfoodbevera-tile green' }) +
        I('pb2', 556, 236, K.tile('Upfront per store', yen(UPFRONT), 'tablets, KDS, set-up'), { w: 224, cls: 'tfoodbevera-tile gray' }) +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>Pilot against control stores, then scale in waves</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'client'), say: 'Your client: <b>Midori Shokudo</b>, 48 set-meal restaurants. Lunch is busy, and they cannot hire enough part-timers.', run: function (a) {
          note(a, 'A fictional client, but a very common brief in Japan: the labour shortage drives most restaurant IT projects.');
          st.paint(a, 'cl note');
        }, wait: 3800 },
        { line: at('asis'), say: 'Discovery first: staff write orders on paper slips. <b>4% of orders</b> have an error, and lunch tickets take 14 minutes.', run: function (a) {
          note(a, 'Two weeks in stores: watch the lunch rush, time orders, read complaint logs, talk to cooks and part-timers.');
          st.paint(a, 'cl a0 a1 a2 note');
        }, wait: 4000 },
        { line: at('goal'), say: 'Agree the <b>goal</b> in numbers before choosing any tablet: fewer staff hours and errors, and no drop in guests.', run: function (a) {
          note(a, 'Without a baseline and a target, nobody can say later whether the project worked.');
          st.paint(a, 'cl a0 a1 a2 gl note');
        }, wait: 3800 },
        { line: at('h2', 'pilot'), say: 'The plan: a <b>pilot</b> in 3 stores for 8 weeks, plus 3 similar <b>control stores</b> that change nothing.', run: function (a) {
          hiTL(a, 's1');
          note(a, 'Control stores show what would have happened anyway: a hot summer, a price change, a new competitor.');
          st.paint(a, TLK + ' gp note');
        }, wait: 4000 },
        { line: at('kpi'), say: 'Four <b>KPIs</b>, measured the same way in all six stores, starting from the same baseline.', run: function (a) {
          hiTL(a, 's1'); tb(a, false);
          note(a, 'Staff hours come from the time clock, errors from refunds and remakes, checks and ticket times from the POS and KDS.');
          st.paint(a, TLK + ' gp kpi note');
        }, wait: 4000 },
        { line: at('risk'), say: 'Name the <b>risks</b> early and plan for each: older guests, Wi-Fi drops, missing menu photos, staff who were not trained.', run: function (a) {
          hiTL(a, 's1'); tb(a, false);
          note(a, 'Keeping a paper menu and staff help for guests who want it protected the regulars.');
          st.paint(a, TLK + ' gp kpi rk note');
        }, wait: 4000 },
        { line: at('h3', 'res'), say: 'After 8 weeks: staff hours <b>' + pct(NET[0]) + '</b> net of control, errors down ' + Math.abs(NET[1]) + ' points, and the check <b>+' + yen(NET[2]) + '</b>: photos sell side dishes.', run: function (a) {
          hiTL(a, 's2'); tb(a, true);
          note(a, 'Always read the <b>net</b> column: control stores also improved a little on their own.');
          st.paint(a, TLK + ' gp kpi rk note');
        }, wait: 4400 },
        { line: at('wave'), say: 'The business case holds: about <b>' + PAYBACK + ' months</b> payback per store. The other 45 stores follow in 4 waves.', run: function (a) {
          hiTL(a, 's3 s4 s5 s6'); tb(a, true);
          note(a, 'Waves let the team fix problems before the next group: the first wave includes the hardest stores.');
          st.paint(a, TLK + ' gp kpi pb pb2 note');
        }, wait: 4200 },
        { line: at('take'), say: 'Baseline, pilot against <b>control stores</b>, a clear business case, then scale in waves: the shape of most restaurant IT rollouts.', run: function (a) {
          hiTL(a, ''); tb(a, true);
          note(a, 'The same shape works for KDS, cashless payment, AI forecasting or a new POS.');
          st.paint(a, TLK + ' gp kpi pb pb2 note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'self-order-rollout': {
        facts: [['Pilot (試験導入)', 'A small, time-boxed trial in a few stores to prove the gain and find problems.'],
          ['Control store', 'A similar store that does not change, used to separate the project’s effect from everything else.'],
          ['Baseline', 'The KPI values before the change, measured the same way as afterwards.'],
          ['Payback period', 'Upfront cost ÷ net monthly saving.'],
          ['Rollout wave', 'A group of stores that goes live together, with fixes between waves.']],
        pitfalls: ['Comparing pilot stores with their own last year only, so season and price changes look like project gains.',
          'Picking the best-run stores for the pilot, so the result is too good to repeat.',
          'Rolling out all stores in one weekend with no time to fix problems.'],
        uses: ['Restaurant IT projects: self-order, KDS, cashless, new POS.', 'Writing a business case for a client steering meeting.',
          'Planning store go-lives around busy seasons.'],
        interview: [{ q: 'Pilot stores cut staff hours by 6% and control stores by 1% over the same weeks. What gain do you report?',
          a: 'About 5%, net of control. The 1% in control stores happened anyway (season, demand), so it should not be credited to the project.' }]
      }
    });
  })();

  /* ======================= 2. Running food service in Japan ======================= */
  (function () {
    var st = K.stage('tfoodbevera-r2-');
    var I = st.I;
    var nt = K.notes('japan-fb-market', [
      ['h1', '# Running food service in Japan'],
      ['tax', 'Consumption tax: takeout 8% (reduced rate), eat-in 10%'],
      ['alc', 'Alcohol is always 10%, even to take away'],
      ['total', 'Prices shown to guests must include tax (since April 2021)'],
      ['inv', 'Invoice system (Oct 2023): business guests need a qualified receipt'],
      ['', ''],
      ['h2', '# Market forces'],
      ['lab', '- Labour shortage, rising minimum wages → self-order, fewer hours'],
      ['cash', '- Cashless keeps growing: card, QR codes, IC cards'],
      ['inb', '- Inbound tourists: menus in several languages, diet questions'],
      ['conv', '- Convenience stores and supermarkets compete for lunch'],
      ['', ''],
      ['take', '→ Tax, price and staffing rules shape the menu as much as taste']
    ]);
    var at = nt.at;
    var PRE = 1000, TAKE = PRE * 108 / 100, EAT = PRE * 110 / 100;
    var SAME = TAKE, EAT_EX = Math.round(SAME / 1.1), DROP = PRE - EAT_EX, EAT_N = 6000, DROP_M = DROP * EAT_N;
    var HOURS = 2000, W0 = 1150, W1 = 1210, LAB_UP = HOURS * (W1 - W0);
    var SALES = 8000000, CASHLESS = 0.6, FEE = 0.03, FEE_M = SALES * CASHLESS * FEE;
    if (TAKE !== 1080 || EAT !== 1100 || EAT_EX !== 982 || DROP !== 18 || DROP_M !== 108000 || LAB_UP !== 120000 || Math.round(FEE_M) !== 144000) throw new Error('japan-fb-market: data');
    var C = [['c0', 'Labour', 'purple', ['Wage +' + yen(W1 - W0) + '/h × ' + K.n(HOURS) + ' h: <b>+' + yen(LAB_UP) + '</b>']],
      ['c1', 'Cashless', 'blue', [pct(CASHLESS) + ' cashless × ' + pct(FEE) + ' fee: <b>' + yen(FEE_M) + '</b>']],
      ['c2', 'Inbound', 'green', ['Multilingual menus, diet questions']],
      ['c3', 'Lunch rivals', 'amber', ['Convenience-store and supermarket bento']]];
    var CK = C.map(function (c) { return c[0]; });
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var T1 = 'tx', T2 = T1 + ' bc';
    S.push({
      level: 'pro', id: 'japan-fb-market', title: 'Running Food Service in Japan', pillar: 'Japan', file: 'japan-fb-market.md',
      tag: 'In Japan the same bento has <b>two tax rates</b>, prices must include tax, and the labour market shapes every menu.',
      code: nt.code,
      html:
        I('tx', 20, 46, hd('Karaage bento · ' + yen(PRE) + ' before tax') + K.table(['', 'Take away', 'Eat in'], [['Tax rate', '8%', '10%'], ['Tax', yen(TAKE - PRE), yen(EAT - PRE)], ['<b>Guest pays</b>', '<b>' + yen(TAKE) + '</b>', '<b>' + yen(EAT) + '</b>']], -1), { w: 370, cls: 'card green tfoodbevera-card' }) +
        I('bc', 20, 190, '<b>Beer</b>: always 10%, even to take away', { w: 370, cls: 'tfoodbevera-tag amber' }) +
        I('ob', 410, 46, hd('Option: one price for both') + K.field('Takeout and eat-in', yen(SAME) + ' incl. tax') + K.field('Eat-in before tax', yen(EAT_EX) + ' (−' + yen(DROP) + ')') +
          K.field(K.n(EAT_N) + ' eat-in meals a month', '<b>−' + yen(DROP_M) + '</b>'), { w: 370, cls: 'card purple tfoodbevera-card' }) +
        I('mb', 410, 46, hd('Menu board') + li('<b>Karaage set ' + yen(EAT) + '</b> (tax incl.) · shown') + li('<s>Karaage set ' + yen(PRE) + ' + tax</s> · not allowed alone'), { w: 370, cls: 'card green tfoodbevera-card' }) +
        I('iv', 410, 46, hd('Receipt · qualified invoice') + li('Registration no. <b>T</b> + 13 digits') + li('Amounts and tax for 8% and 10% shown apart') + li('Business guests need it to claim tax back'), { w: 370, cls: 'card gray tfoodbevera-card' }) +
        C.map(function (c, k) { return I(c[0], 20 + k * 192, 234, hd(c[1]) + c[3].map(function (l) { return li(l); }).join(''), { w: 182, cls: 'card ' + c[2] + ' tfoodbevera-card' }); }).join('') +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>Tax, price and staffing rules shape the menu as much as taste</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'tax'), say: 'One karaage bento, ' + yen(PRE) + ' before tax. <b>Taken away</b> it has the reduced 8% rate: ' + yen(TAKE) + '. <b>Eaten in</b> it is 10%: ' + yen(EAT) + '.', run: function (a) {
          note(a, 'Since October 2019, food to take away or for delivery has the 8% reduced rate; eating in is 10%.');
          st.paint(a, T1 + ' note');
        }, wait: 4200 },
        { line: at('alc'), say: '<b>Alcohol</b> never gets the reduced rate: a beer to take away is still 10%. The POS must know each item’s rate.', run: function (a) {
          note(a, 'Staff ask “eat in or take away?” at the order, and the POS applies the rate per item.');
          st.paint(a, T2 + ' note');
        }, wait: 3800 },
        { line: at('tax'), say: 'Many chains choose <b>one price for both</b>: ' + yen(SAME) + '. Simple for guests, but each eat-in meal then earns ' + yen(EAT_EX) + ' before tax: ' + yen(DROP_M) + ' less a month.', run: function (a) {
          note(a, 'A pricing decision, not just a tax one: simple menus vs. margin per meal.');
          st.paint(a, T2 + ' ob note');
        }, wait: 4400 },
        { line: at('total'), say: 'Prices shown to guests must <b>include tax</b> (総額表示, since April 2021). “' + yen(PRE) + ' + tax” alone is not enough.', run: function (a) {
          note(a, 'Showing the price before tax as well is fine, as long as the total with tax is clear.');
          st.paint(a, T2 + ' mb note');
        }, wait: 4000 },
        { line: at('inv'), say: 'Since October 2023 the <b>invoice system</b>: business guests need a receipt with the restaurant’s registration number to claim the tax back.', run: function (a) {
          note(a, 'Restaurants may issue a simplified invoice; the POS prints it. Business lunches and parties depend on it.');
          st.paint(a, T2 + ' iv note');
        }, wait: 4200 },
        { line: at('h2', 'lab'), say: '<b>Labour</b> is the biggest pressure: it is hard to hire, and minimum wages keep rising. ' + yen(W1 - W0) + ' more an hour costs this store ' + yen(LAB_UP) + ' a month.', run: function (a) {
          note(a, 'Hence self-order tablets, serving robots, simpler menus and shorter opening hours.');
          st.paint(a, T2 + ' iv c0 note');
        }, wait: 4200 },
        { line: at('cash'), say: '<b>Cashless</b> payment keeps growing: card, QR code apps, transport IC cards. Each has a fee, here ' + yen(FEE_M) + ' a month.', run: function (a) {
          note(a, 'Cashless also speeds up payment and cuts cash handling at closing time.');
          st.paint(a, T2 + ' iv c0 c1 note');
        }, wait: 4000 },
        { line: at('inb'), say: '<b>Inbound tourists</b> bring big demand in cities: menus in several languages, photos, and clear answers on allergens and diets.', run: function (a) {
          note(a, 'Self-order tablets help here too: the guest switches the menu language.');
          st.paint(a, T2 + ' iv c0 c1 c2 note');
        }, wait: 4000 },
        { line: at('conv'), say: 'At lunch, restaurants also compete with <b>convenience stores</b> and supermarket bento: fast, cheap and everywhere.', run: function (a) {
          note(a, 'A restaurant lunch must offer something a bento cannot: hot food, speed with a seat, or value.');
          st.paint(a, T2 + ' iv ' + CK.join(' ') + ' note');
        }, wait: 4000 },
        { line: at('take'), say: 'In Japan, <b>tax, price display and staffing</b> shape the menu and the systems as much as taste does.', run: function (a) {
          note(a, 'A good consultant checks these rules first when designing a new format or POS set-up.');
          st.paint(a, T2 + ' iv ' + CK.join(' ') + ' note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-fb-market': {
        facts: [['軽減税率 (reduced tax rate)', '8% on food and non-alcoholic drinks to take away or for delivery; eating in is 10%.'],
          ['総額表示 (tax-included price display)', 'Prices shown to consumers must include consumption tax (since April 2021).'],
          ['インボイス制度 (invoice system)', 'Since October 2023, buyers need a qualified invoice with a registration number to claim input tax.'],
          ['テイクアウト / イートイン', 'Takeout / eat-in: decides the tax rate, so staff ask at the order.'],
          ['人手不足 (labour shortage)', 'Restaurants struggle to hire, which drives self-order, robots and simpler menus.']],
        pitfalls: ['Setting one tax rate for a whole menu, forgetting that alcohol is always 10%.',
          'Showing only prices before tax on menus or tablets.',
          'Planning a new format with wage costs from three years ago.'],
        uses: ['POS tax set-up for takeout, eat-in and delivery.', 'Pricing strategy: one price or two for takeout and eat-in.',
          'Labour cost forecasts for store budgets.'],
        interview: [{ q: 'A chain charges ¥1,080 including tax for both takeout and eat-in. How much does it earn before tax on each?',
          a: 'Takeout: ¥1,080 ÷ 1.08 = ¥1,000. Eat-in: ¥1,080 ÷ 1.10 ≈ ¥982. Eat-in meals earn about ¥18 less before tax.' }]
      }
    });
  })();

  /* ======================= 3. Incident: suspected food poisoning ======================= */
  (function () {
    var st = K.stage('tfoodbevera-r3-');
    var I = st.I;
    var nt = K.notes('food-incident-response', [
      ['h1', '# Incident: guests report stomach illness after dinner'],
      ['t0', '09:10 · Two guests call: vomiting after Friday dinner'],
      ['t1', '09:30 · Area manager takes details: no guessing, no blame'],
      ['t2', '10:00 · Report to the public health centre (保健所)'],
      ['t3', '10:30 · Keep leftovers and logs, check staff health'],
      ['t4', '13:00 · Trace: which dishes, which staff, which lots'],
      ['', ''],
      ['h2', '# Then'],
      ['root', 'Common dish: the salad · a salad cook was ill the day before'],
      ['t5', 'The health centre may order the store to suspend business'],
      ['t6', 'Message to guests: facts, apology, actions, a contact'],
      ['fix', 'Fixes: health check before every shift, hand-washing audits'],
      ['', ''],
      ['take', '→ Speed, honesty and records limit the damage']
    ]);
    var at = nt.at;
    var TLN = [['09:10', 'Two guests call: vomiting after Friday dinner'], ['09:30', 'Area manager takes details: no guessing, no blame'],
      ['10:00', 'Report to the public health centre'], ['10:30', 'Keep leftovers and logs, check staff health'], ['13:00', 'Trace dishes, staff and lots']];
    var DISH = ['Karaage', 'Salad', 'Sashimi', 'Yakitori', 'Edamame'];
    var G = [['Table 4', [0, 1, 2]], ['Table 7', [1, 3]], ['Table 9', [0, 1, 4]], ['Table 12', [1, 2]]];
    var CNT = DISH.map(function (d, k) { return G.filter(function (g) { return g[1].indexOf(k) >= 0; }).length; });
    var COMMON = CNT.indexOf(G.length);
    var SUS_D = 3, DAY = 320000, LOST = SUS_D * DAY;
    if (COMMON !== 1 || CNT.join(',') !== '2,4,2,1,1' || LOST !== 960000) throw new Error('food-incident-response: data');
    var tl = function (n) {
      return hd('Saturday · incident log') + TLN.slice(0, n).map(function (t, k) { return li('<b>' + t[0] + '</b> ' + t[1], k === n - 1 ? 'tfoodbevera-good' : ''); }).join('');
    };
    var trace = function (hi) {
      var head = ['Table'].concat(DISH.map(function (d, k) { return hi && k === COMMON ? '<span class="tfoodbevera-ng">' + d + '</span>' : d; }));
      var rows = G.map(function (g) { return [g[0]].concat(DISH.map(function (d, k) { return g[1].indexOf(k) >= 0 ? '●' : ''; })); });
      rows.push(['<b>Count</b>'].concat(CNT.map(function (c, k) { return hi && k === COMMON ? '<b class="tfoodbevera-ng">' + c + '/' + G.length + '</b>' : String(c); })));
      return hd('Trace · what the ill guests ate') + K.table(head, rows, hi ? G.length : -1);
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var T = function (a, n) { st.text(a, 'tl', tl(n)); };
    var R = function (a, hi) { st.text(a, 'tr', trace(hi)); };
    S.push({
      level: 'pro', id: 'food-incident-response', title: 'Incident: Suspected Food Poisoning', pillar: 'Incident', file: 'food-incident-response.md',
      tag: 'When guests fall ill, the first hours decide the damage: <b>report, keep evidence, trace</b>, and tell the truth.',
      code: nt.code,
      html:
        I('tl', 20, 46, '', { w: 380, cls: 'card gray tfoodbevera-card' }) +
        I('tr', 416, 46, '', { w: 364, cls: 'card gray tfoodbevera-card' }) +
        I('rc', 416, 226, hd('Likely cause') + li('Salad cook ill on Thursday, did not report it') + li('Norovirus suspected; health centre tests'), { w: 364, cls: 'card red tfoodbevera-card' }) +
        I('su', 416, 226, K.tile('Suspension · ' + SUS_D + ' days', '−' + yen(LOST), 'lost sales, before refunds and trust'), { w: 364, cls: 'tfoodbevera-tile red' }) +
        I('ms', 416, 226, hd('Message to guests') + li('Facts, an apology, what we are doing') + li('A phone number for affected guests'), { w: 364, cls: 'card blue tfoodbevera-card' }) +
        I('fx', 416, 226, hd('Fixes, all stores') + li('Health check before every shift') + li('Paid sick leave, no blame; hand-washing audits'), { w: 364, cls: 'card green tfoodbevera-card' }) +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>Speed, honesty and records limit the damage</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 't0'), say: 'Saturday 09:10: two guests call a Tsubame store. Both were <b>vomiting</b> after Friday dinner. You are the operations manager.', run: function (a) {
          T(a, 1);
          note(a, 'The first call may be the only warning before many more. Treat it as an incident from minute one.');
          st.paint(a, 'tl note');
        }, wait: 3800 },
        { line: at('t1'), say: 'The area manager takes <b>details</b>: when they ate, what, how many people, when symptoms began. No guessing and no blaming.', run: function (a) {
          T(a, 2);
          note(a, 'Never tell a guest “it cannot be our food”. You do not know yet.');
          st.paint(a, 'tl note');
        }, wait: 4000 },
        { line: at('t2'), say: 'Report to the <b>public health centre</b> (保健所). They investigate, often visit the same day, and may test staff and food.', run: function (a) {
          T(a, 3);
          note(a, 'Doctors who diagnose food poisoning also report it, so the health centre may already know. Reporting first builds trust.');
          st.paint(a, 'tl note');
        }, wait: 4200 },
        { line: at('t3'), say: 'Keep the <b>evidence</b>: leftover ingredients, temperature logs, staff health sheets. Stop serving anything doubtful.', run: function (a) {
          T(a, 4);
          note(a, 'Throwing food away “to be safe” destroys the evidence that could clear or explain the case.');
          st.paint(a, 'tl note');
        }, wait: 4000 },
        { line: at('t4'), say: 'By 13:00 four tables are ill. <b>Trace</b>: list what each ill table ate, side by side.', run: function (a) {
          T(a, 5); R(a, false);
          note(a, 'Order data from the POS shows exactly which dishes each table had and when.');
          st.paint(a, 'tl tr note');
        }, wait: 4000 },
        { line: at('h2', 'root'), say: 'Only one dish appears at <b>every</b> ill table: the salad (' + CNT[COMMON] + '/' + G.length + '). A salad cook was ill on Thursday and worked anyway.', run: function (a) {
          T(a, 5); R(a, true);
          note(a, 'Salad is not cooked after handling, so a virus on the hands goes straight to the guest.');
          st.paint(a, 'tl tr rc note');
        }, wait: 4400 },
        { line: at('t5'), say: 'The health centre can order a <b>suspension of business</b>. Here: ' + SUS_D + ' days, about ' + yen(LOST) + ' in lost sales, before the cost to trust.', run: function (a) {
          T(a, 5); R(a, true);
          note(a, 'Suspensions are often made public by the local government, so the news reaches guests anyway.');
          st.paint(a, 'tl tr su note');
        }, wait: 4200 },
        { line: at('t6'), say: 'Tell guests early: <b>facts</b>, an apology, what you are doing, and a contact. Silence lets rumours write the story.', run: function (a) {
          T(a, 5); R(a, true);
          note(a, 'Say only what you know; update when you know more. Check the message with legal and the health centre findings.');
          st.paint(a, 'tl tr ms note');
        }, wait: 4200 },
        { line: at('fix'), say: 'Fix the cause in <b>every store</b>: a health check before each shift, paid sick leave without blame, and hand-washing audits.', run: function (a) {
          T(a, 5); R(a, true);
          note(a, 'The real root cause was not the cook: it was a system where staying home felt impossible.');
          st.paint(a, 'tl tr fx note');
        }, wait: 4200 },
        { line: at('take'), say: 'You cannot undo an incident, but <b>speed, honesty and records</b> decide how much damage it does.', run: function (a) {
          T(a, 5); R(a, true);
          note(a, 'Run a drill once a year: who calls whom, where the logs are, who speaks to guests.');
          st.paint(a, 'tl tr fx note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'food-incident-response': {
        facts: [['食中毒 (food poisoning)', 'Illness from food; in Japan, cases are reported to and investigated by the public health centre.'],
          ['保健所 (public health centre)', 'Investigates outbreaks, inspects the store, and can order a suspension of business.'],
          ['営業停止 (suspension of business)', 'An order to stop operating for a period while causes are found and fixed.'],
          ['Norovirus (ノロウイルス)', 'A common cause of outbreaks, often spread by the hands of an infected food handler.'],
          ['Trace table', 'Ill guests × dishes eaten: the dish common to all cases points to the source.']],
        pitfalls: ['Denying the problem to the first callers.', 'Throwing away food and logs before the health centre arrives.',
          'Blaming one cook instead of fixing the system that made them come to work ill.'],
        uses: ['An incident playbook for every store.', 'Using POS order data to trace dishes and times.',
          'Yearly incident drills for managers.'],
        interview: [{ q: 'Three ill tables ate: A = karaage, salad; B = salad, soup; C = rice, salad, karaage. Which dish do you suspect first?',
          a: 'The salad: it is the only dish all three tables had. It is also eaten raw, so contamination from hands is not killed by cooking.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
