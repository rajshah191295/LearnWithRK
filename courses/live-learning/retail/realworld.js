/* Retail track: Real-world lessons (level 'pro'): the Japan retail market, a client case (automated
 * ordering rollout) and point-card economics. Uses the kit window.TRETAIL from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tretail- (CSS: realworld.css).
 * People, companies and figures are fictional examples; market facts are stated with their year.
 * General education, not legal or financial advice. */
(function () {
  'use strict';
  var K = window.TRETAIL;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. The Japan retail market ======================= */
  (function () {
    var st = K.stage('tretail-p1-');
    var I = st.I;
    var nt = K.notes('japan-market', [
      ['h1', '# The Japan Retail Market · one station-front block'],
      ['', ''],
      ['cvs', 'Konbini: over 55,000 stores nationwide (mid-2020s)'],
      ['dlv', 'Several deliveries a day, by temperature zone'],
      ['svc', 'Services: bills, parcels, ATMs, tickets, copies'],
      ['', ''],
      ['sm', 'Supermarkets: staff shortage → semi-self registers'],
      ['dept', 'Department stores: depachika food, gifts, 消化仕入'],
      ['gift', 'Gift seasons: お中元 ochūgen (summer), お歳暮 oseibo (year end)'],
      ['drug', 'Drugstores: medicine plus food and daily goods'],
      ['', ''],
      ['pay', 'Prices shown tax-inclusive (総額表示)'],
      ['cash', 'Cashless: about 4 in 10 payments (2023)'],
      ['pts', 'Point cards everywhere → next lessons'],
      ['', ''],
      ['take', '→ Japan rewards density, freshness and service']
    ]);
    var at = nt.at;
    /* map pins: [key, label, japanese, x, y, tone] (a fictional neighbourhood) */
    var PINS = [['stn', 'Station', '駅', 40, 70, 'gray'], ['dep', 'Department store', '百貨店', 120, 120, 'purple'],
      ['k0', 'Konbini A', 'コンビニ', 330, 70, 'green'], ['drg', 'Drugstore', 'ドラッグストア', 420, 130, 'red'],
      ['sup', 'Supermarket', 'スーパー', 40, 230, 'blue'], ['k1', 'Konbini B', 'コンビニ', 170, 270, 'green'],
      ['k2', 'Konbini C', 'コンビニ', 400, 250, 'green']];
    var KONBINI = 3, NATION = '55,000+', CASHLESS = 0.4;
    /* semi-self register test at a fictional supermarket: customers per hour per lane */
    var LANE_FULL = 60, LANE_SEMI = 90, LIFT = LANE_SEMI / LANE_FULL - 1;
    if (PINS.filter(function (p) { return p[0].charAt(0) === 'k'; }).length !== KONBINI || pct(LIFT) !== '50%' || CASHLESS !== 0.4) throw new Error('japan-market: data');
    var pins = PINS.map(function (p) { return 'pin' + p[0]; });
    var map = 'blk0 blk1 blk2 blk3 rdh rdv rail';
    var allPins = pins.join(' ');
    var only = function (keys) { return keys.split(' ').map(function (k) { return 'pin' + k; }).join(' '); };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var dim = function (a, keep) { st.mark(a, allPins, pins.filter(function (p) { return keep.split(' ').map(function (k) { return 'pin' + k; }).indexOf(p) < 0; }).join(' '), 'tretail-dim'); };
    S.push({
      level: 'pro', id: 'japan-market', title: 'The Japan Retail Market', pillar: 'Japan', file: 'japan-market.md',
      tag: 'One station-front block shows how Japan shops: <b>dense</b> konbini, fresh food, gifts and points.',
      code: nt.code,
      html:
        I('blk0', 20, 56, '', { w: 250, h: 128, cls: 'tretail-pblk' }) +
        I('blk1', 300, 56, '', { w: 260, h: 128, cls: 'tretail-pblk' }) +
        I('blk2', 20, 214, '', { w: 250, h: 110, cls: 'tretail-pblk' }) +
        I('blk3', 300, 214, '', { w: 260, h: 110, cls: 'tretail-pblk' }) +
        I('rdh', 20, 188, '', { w: 540, h: 22, cls: 'tretail-prd' }) +
        I('rdv', 274, 56, '', { w: 22, h: 268, cls: 'tretail-prd' }) +
        I('rail', 20, 50, '', { w: 250, h: 6, cls: 'tretail-prail' }) +
        PINS.map(function (p) { return I('pin' + p[0], p[3], p[4], '<b>' + p[1] + '</b><small>' + p[2] + '</small>', { w: 130, cls: 'tretail-ppin ' + p[5] }); }).join('') +
        I('dc', 470, 336, 'DC trucks', { w: 90, cls: 'tretail-tag gray' }) +
        I('lane0', 40, 70, K.tile('Staffed lane', LANE_FULL + ' / hour', 'one person scans and takes money'), { w: 240, cls: 'tretail-tile gray' }) +
        I('lane1', 300, 70, K.tile('Semi-self lane', LANE_SEMI + ' / hour', 'staff scan, customers pay at a machine'), { w: 240, cls: 'tretail-tile green' }) +
        I('lane2', 40, 186, K.tile('Customers per lane', '+' + pct(LIFT), 'test at a fictional store'), { w: 500, cls: 'tretail-tile blue' }) +
        I('side', 580, 56, '', { w: 204, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>Japan rewards density, freshness and service</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1'), say: 'Walk out of a station in a Japanese city and, within a few hundred metres, you find most <b>formats</b> at once.', run: function (a) {
          side(a, '駅前 ekimae', ['“In front of the station”: the busiest retail spot in most towns.', 'People walk and take trains, so stores are close together.']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'stn dep k0 drg sup k1 k2');
        }, wait: 3800 },
        { line: at('cvs'), say: 'There are <b>over 55,000 konbini</b> nationwide (mid-2020s). Our block alone has ' + KONBINI + ', often of different chains.', run: function (a) {
          side(a, 'Konbini', ['Mostly franchise stores of a few big chains.', 'Small, open long hours, close to home and work.', 'Nationwide: ' + NATION + '.']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'k0 k1 k2');
        }, wait: 3800 },
        { line: at('dlv'), say: 'Konbini get <b>several deliveries a day</b>, sorted by temperature zone, so bento and bread stay fresh on a tiny shelf.', run: function (a) {
          side(a, 'Fresh, small, often', ['Combined trucks from a DC, per temperature zone.', 'Small stock, high turnover, little waste.']);
          st.paint(a, map + ' ' + allPins + ' dc side');
          dim(a, 'k0 k1 k2');
          ['k0', 'k2', 'k1'].forEach(function (k, i) { a.later(i * 450, function () { a.send(st.id('dc'), st.id('pin' + k), '▪'); }); });
        }, wait: 4000 },
        { line: at('svc'), say: 'A konbini is also a <b>service counter</b>: pay bills, send and collect parcels, use the ATM, buy tickets.', run: function (a) {
          side(a, 'Why customers come', ['Services bring visits; visits bring snack and drink sales.', 'Parcels: online orders picked up at a konbini.']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'k0 k1 k2');
        }, wait: 3800 },
        { line: at('sm'), say: 'Supermarkets face a <b>staff shortage</b>. Many use semi-self registers: staff scan, customers pay at a machine.', run: function (a) {
          side(a, 'Semi-self (セミセルフレジ)', ['Scanning stays with trained staff (fewer errors).', 'Paying moves to machines, so lanes move faster.']);
          st.paint(a, 'lane0 lane1 lane2 side');
        }, wait: 4000 },
        { line: at('dept', 'gift'), say: 'The <b>department store</b> by the station lives on brands, its famous basement food hall (depachika) and gift seasons.', run: function (a) {
          side(a, 'Department stores', [jp('デパ地下', 'depachika', 'basement food hall'), jp('お中元', 'ochūgen', 'summer gifts'), jp('お歳暮', 'oseibo', 'year-end gifts'), 'Often 消化仕入: the brand owns the stock until it sells.']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'stn dep');
        }, wait: 4400 },
        { line: at('drug'), say: '<b>Drugstores</b> sell medicine and cosmetics, but also food and daily goods at low prices, competing with supermarkets.', run: function (a) {
          side(a, 'Drugstores', ['Medicine margins help pay for cheap food and drinks.', 'A strong, growing format.']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'drg sup');
        }, wait: 3800 },
        { line: at('pay', 'cash', 'pts'), say: 'Shelf prices include tax (<b>総額表示</b>). Cashless payment is about <b>4 in 10</b> (2023) and growing, and nearly every till asks for a <b>point card</b>.', run: function (a) {
          side(a, 'At the till', ['Cash, credit cards, IC cards and QR apps side by side.', '“ポイントカードはお持ちですか?” Do you have a point card?']);
          st.paint(a, map + ' ' + allPins + ' side');
          dim(a, 'k0 sup dep drg k1 k2');
        }, wait: 4400 },
        { line: at('take'), say: 'Japan’s retail rewards <b>density, freshness and service</b>. Systems must support many small deliveries, many payment types and points.', run: function (a) {
          side(a, 'For a project', ['Expect frequent deliveries and short shelf lives.', 'Expect many payment types and a point program.']);
          st.paint(a, map + ' ' + allPins + ' side moral');
          dim(a, 'stn dep k0 drg sup k1 k2');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['Konbini (コンビニ)', 'Convenience stores; over 55,000 nationwide in the mid-2020s, mostly franchises of a few chains.'],
          ['Depachika (デパ地下)', 'The food hall in a department store basement.'],
          ['お中元 / お歳暮', 'Summer and year-end gift seasons, important for department stores.'],
          ['総額表示', 'Prices shown to consumers must include consumption tax (since April 2021).'],
          ['Semi-self register', 'Staff scan items; the customer pays at a separate machine.']],
        pitfalls: ['Copying a Western big-box format into a dense Japanese town.', 'Designing systems for one delivery a day when stores need several.',
          'Forgetting the point program in a POS or payment project.'],
        uses: ['Market entry and site selection.', 'Designing store systems for Japanese chains.', 'Explaining Japan’s retail to overseas colleagues.'],
        interview: [{ q: 'Why do Japanese konbini get several deliveries a day instead of one big one?',
          a: 'Their shelves are tiny and much of what they sell (bento, bread, chilled food) has a short life. Frequent, temperature-sorted deliveries keep the shelf full and fresh with little stock and little waste.' }]
      }
    });
  })();

  /* ======================= 2. Client case: automated ordering ======================= */
  (function () {
    var st = K.stage('tretail-p2-');
    var I = st.I;
    var nt = K.notes('client-case', [
      ['h1', '# Client case · Aozora Foods (fictional)'],
      ['brief', '120 supermarkets · orders by hand · 90 minutes a day'],
      ['pain', 'Stockouts (欠品) 6.0% · waste (廃棄 haiki) 2.4% of sales'],
      ['', ''],
      ['h2', '# Discovery'],
      ['root', 'Gut-feel orders · wrong case sizes · promotions not planned'],
      ['fix', 'Fix the item master before any model'],
      ['', ''],
      ['h3', '# Pilot (PoC): 5 stores vs 5 control stores, 8 weeks'],
      ['res', 'Stockouts 6.0 → 3.5% · waste 2.4 → 1.8% · 90 → 30 min'],
      ['ctl', 'Control stores barely moved: the gain is real'],
      ['', ''],
      ['h4', '# Business case'],
      ['plan', 'Plan on half the pilot gain at full scale'],
      ['pay', 'Payback in about 10 months'],
      ['', ''],
      ['h5', '# Risks and rollout'],
      ['risk', 'Staff trust · holidays and Golden Week · master data drift'],
      ['wave', 'Waves: 5 → 20 → 50 → 120 stores'],
      ['', ''],
      ['take', '→ Fix data, prove with a control group, plan on less']
    ]);
    var at = nt.at;
    var STORES = 120, PILOT = 5;
    /* KPIs: [name, baseline, pilot, control after, unit] */
    var KPI = [['Stockouts', 6.0, 3.5, 5.8, '%'], ['Waste', 2.4, 1.8, 2.3, '%'], ['Ordering time', 90, 30, 88, ' min']];
    var SALES = 800000000, GMR = 0.3, WAGE = 1250, DAYS = 360;
    var WASTE_B = SALES * (KPI[1][1] - KPI[1][2]) / 100;
    var LIFT_B = SALES * 0.008 * GMR;
    var TIME_B = (KPI[2][1] - KPI[2][2]) / 60 * DAYS * WAGE;
    var PER = WASTE_B + LIFT_B + TIME_B, FULL = PER * STORES, PLAN = FULL / 2;
    var ONE_OFF = 300000000, RUN = 60000000, PAYBACK = Math.round(12 * ONE_OFF / (PLAN - RUN));
    var MASTER = 12000, BAD = 1800;
    if (Math.round(WASTE_B) !== 4800000 || Math.round(LIFT_B) !== 1920000 || TIME_B !== 450000 || Math.round(PER) !== 7170000 ||
      Math.round(PLAN) !== 430200000 || PAYBACK !== 10 || BAD / MASTER !== 0.15) throw new Error('client-case: data');
    var M = function (n) { return '¥' + (Math.round(n / 100000) / 10) + 'M'; };
    var fmt = function (v, u) { return (u === '%' ? v.toFixed(1) : String(v)) + u; };
    /* KPI bars: 3 groups x (baseline, pilot, control) */
    var GX = [40, 220, 400], BW = 40, BASE = 290, H = 150;
    var kb = function (g, k) { return 'k' + g + '_' + k; };
    var kpis = function (withCtl) {
      var out = [];
      range(3).forEach(function (g) { out.push(kb(g, 0), kb(g, 1), 'kl' + g); if (withCtl) out.push(kb(g, 2)); });
      return out.join(' ') + ' kax';
    };
    /* rollout waves: [label, stores, start month, length] */
    var WAVES = [['Pilot', 5, 0, 2], ['Wave 1', 20, 2, 2], ['Wave 2', 50, 4, 3], ['Wave 3', 120, 7, 3]];
    if (WAVES[3][1] !== STORES || WAVES[0][1] !== PILOT) throw new Error('client-case: waves');
    var waves = range(4).map(function (k) { return 'wl' + k + ' wb' + k; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'pro', id: 'client-case', title: 'Client Case: Automated Ordering Rollout', pillar: 'Client case', file: 'client-case.md',
      tag: 'A supermarket chain moves from hand-made orders to <b>forecast-based ordering</b>, and proves it before it scales.',
      code: nt.code,
      html:
        I('b0', 30, 70, K.tile('Stores', String(STORES), 'Aozora Foods'), { w: 160, cls: 'tretail-tile blue' }) +
        I('b1', 210, 70, K.tile('Ordering time', KPI[2][1] + ' min', 'per store, per day'), { w: 160, cls: 'tretail-tile amber' }) +
        I('b2', 390, 70, K.tile('Stockouts · waste', fmt(KPI[0][1], '%') + ' · ' + fmt(KPI[1][1], '%'), '欠品 · 廃棄'), { w: 170, cls: 'tretail-tile red' }) +
        I('d0', 30, 180, hd('Root causes found') + li('Orders by gut feel; each manager has a different method.') +
          li('<b>' + BAD + ' of ' + MASTER + '</b> item records (' + pct(BAD / MASTER) + ') had a wrong case size or status.') +
          li('Promotions planned at HQ, but stores not told early enough.'), { w: 530, cls: 'card purple tretail-card' }) +
        /* KPI chart */
        I('kax', 30, BASE, '', { w: 530, h: 2, cls: 'tretail-axis' }) +
        KPI.map(function (k, g) {
          var vals = [k[1], k[2], k[3]], tones = ['gray', 'green', 'amber'];
          return vals.map(function (v, j) {
            var h = Math.round(H * v / k[1]);
            return I(kb(g, j), GX[g] + j * (BW + 8), BASE - h, '<span>' + fmt(v, k[4]) + '</span>', { w: BW, h: h, cls: 'tretail-col tretail-pbar ' + tones[j] });
          }).join('') + I('kl' + g, GX[g] - 6, BASE + 6, k[0], { w: 3 * BW + 28, cls: 'tretail-xl' });
        }).join('') +
        I('klg', 30, 56, '<i class="tretail-pk gray"></i>before <i class="tretail-pk green"></i>pilot stores <i class="tretail-pk amber"></i>control stores', { w: 530, cls: 'tretail-cap' }) +
        /* business case */
        I('c0', 30, 64, K.tile('Less waste', M(WASTE_B), '0.6 pt of ' + M(SALES)), { w: 165, cls: 'tretail-tile green' }) +
        I('c1', 212, 64, K.tile('Fewer stockouts', M(LIFT_B), '+0.8% sales × 30% margin'), { w: 165, cls: 'tretail-tile blue' }) +
        I('c2', 394, 64, K.tile('Time saved', M(TIME_B), '1 h a day × ' + DAYS + ' days'), { w: 165, cls: 'tretail-tile amber' }) +
        I('c3', 30, 170, K.tile('Per store · per year', M(PER), '× ' + STORES + ' stores = ' + M(FULL)), { w: 260, cls: 'tretail-tile purple' }) +
        I('c4', 300, 170, K.tile('Plan on half', M(PLAN) + ' / year', 'cost ' + M(ONE_OFF) + ' + ' + M(RUN) + ' a year → payback ~' + PAYBACK + ' months'), { w: 260, cls: 'tretail-tile green' }) +
        /* risks */
        I('r0', 30, 60, hd('Risks → what we did') +
          li('<b>Staff trust</b>: managers can override; we log why and review weekly.') +
          li('<b>Holidays</b>: Golden Week, Obon and typhoons added as events.') +
          li('<b>Master data drift</b>: a data owner per category, weekly checks.') +
          li('<b>KPIs</b>: store bonus includes waste and stockouts, not only sales.'), { w: 530, cls: 'card red tretail-card' }) +
        /* waves */
        I('wax', 150, 296, 'months 0 → 10', { w: 400, cls: 'tretail-xl' }) +
        WAVES.map(function (w, k) {
          return I('wl' + k, 20, 76 + k * 52, w[0] + ' · ' + w[1], { w: 120, h: 36, cls: 'tretail-blab' }) +
            I('wb' + k, 150 + w[2] * 40, 76 + k * 52, '<span>' + w[1] + ' stores</span>', { w: w[3] * 40 - 4, h: 36, cls: 'tretail-bar ' + ['gray', 'blue', 'purple', 'green'][k] });
        }).join('') +
        I('side', 580, 56, '', { w: 204, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>Fix data, prove with a control group, plan on less</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'brief', 'pain'), say: '<b>Aozora Foods</b> runs ' + STORES + ' supermarkets. Staff order by hand for ' + KPI[2][1] + ' minutes a day, and still face stockouts and waste.', run: function (a) {
          side(a, 'The brief', ['“Cut waste and empty shelves, and give staff time back.”', 'Our role: an IT partner, from discovery to rollout.']);
          st.paint(a, 'b0 b1 b2 side');
        }, wait: 4000 },
        { line: at('h2', 'root'), say: 'Discovery in stores finds the <b>root causes</b>: gut-feel orders, bad item records and promotions that surprise the stores.', run: function (a) {
          side(a, 'Discovery', ['Watch orders being made in 3 stores.', 'Read the item master and order logs.']);
          st.paint(a, 'b0 b1 b2 d0 side');
        }, wait: 4000 },
        { line: at('fix'), say: 'First fix the <b>item master</b>: ' + pct(BAD / MASTER) + ' of records were wrong. A forecast on bad data only orders the wrong thing faster.', run: function (a) {
          side(a, 'Data first', ['Case sizes, order days, discontinued items.', 'A clear owner for each category’s data.']);
          st.paint(a, 'd0 side');
          a.flash(st.id('d0'));
        }, wait: 4000 },
        { line: at('h3', 'res'), say: 'An 8-week <b>pilot</b> (PoC) in ' + PILOT + ' stores: stockouts ' + fmt(KPI[0][1], '%') + ' → ' + fmt(KPI[0][2], '%') + ', waste ' + fmt(KPI[1][1], '%') + ' → ' + fmt(KPI[1][2], '%') + ', ordering ' + KPI[2][1] + ' → ' + KPI[2][2] + ' minutes.', run: function (a) {
          side(a, 'Pilot results', ['Pilot stores chosen to match the chain.', 'Same weeks, same promotions.']);
          st.paint(a, kpis(false) + ' klg side');
        }, wait: 4400 },
        { line: at('ctl'), say: 'Five <b>control stores</b> kept ordering by hand and barely moved. So the gain comes from the new ordering, not the season.', run: function (a) {
          side(a, 'Why a control group', ['Without it, a cool summer or a new rival could explain the change.', 'Steering committees trust a fair test.']);
          st.paint(a, kpis(true) + ' klg side');
        }, wait: 4200 },
        { line: at('h4', 'plan', 'pay'), say: 'Per store that is about ' + M(PER) + ' a year. We <b>plan on half</b> the pilot gain at full scale: ' + M(PLAN) + ' a year, payback in about ' + PAYBACK + ' months.', run: function (a) {
          side(a, 'Business case', ['Pilots get extra care; full rollouts get less.', 'Under-promise, then report real results.']);
          st.paint(a, 'c0 c1 c2 c3 c4 side');
        }, wait: 4600 },
        { line: at('h5', 'risk'), say: 'The big <b>risks</b> are people and data: staff who do not trust the numbers, holidays the model has not seen, and master data that drifts again.', run: function (a) {
          side(a, 'Steering decisions', ['Keep a manual override.', 'Data owners in HQ, not only IT.']);
          st.paint(a, 'r0 side');
        }, wait: 4200 },
        { line: at('wave'), say: 'Roll out in <b>waves</b>: ' + WAVES.map(function (w) { return w[1]; }).join(' → ') + ' stores, learning between waves and avoiding Golden Week and year-end peaks.', run: function (a) {
          side(a, 'Rollout', ['Train a “champion” in every store.', 'Track the same KPIs wave by wave.']);
          st.paint(a, 'wax ' + waves + ' side');
        }, wait: 4200 },
        { line: at('take'), say: 'Fix the data, prove it with a <b>control group</b>, and plan on less than the pilot: that is how a project earns trust.', run: function (a) {
          side(a, 'Japanese terms', [jp('発注', 'hacchū', 'order'), jp('欠品', 'keppin', 'stockout'), jp('廃棄', 'haiki', 'waste'), 'PoC: proof of concept']);
          st.paint(a, 'wax ' + waves + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'client-case': {
        facts: [['Automated ordering', 'The system proposes orders from forecast, stock and lead time; staff review and adjust.'],
          ['Control group', 'Similar stores that keep the old way, to separate the project’s effect from the season.'],
          ['PoC (proof of concept)', 'A small, time-boxed test with agreed success measures.'],
          ['Payback', 'One-off cost ÷ yearly net benefit; here about 10 months on half the pilot gain.']],
        pitfalls: ['Choosing the best stores for the pilot, so results cannot be repeated.', 'Starting the model before cleaning the item master.',
          'Rolling out over Golden Week or year-end, the hardest weeks of the year.', 'Promising the full pilot gain in the business case.'],
        uses: ['Proposals and steering-committee decks for retail clients.', 'Designing a fair pilot for any store-level change.',
          'Writing a business case a CFO will accept.'],
        interview: [{ q: 'Your pilot cut waste by 25%. Why might the CFO doubt it, and how do you answer?',
          a: 'Pilot stores get extra attention and the season may have helped. Show a control group of similar stores over the same weeks, explain how stores were chosen, and plan the business case on a fraction (e.g. half) of the pilot gain.' }]
      }
    });
  })();

  /* ======================= 3. Point cards and loyalty economics ======================= */
  (function () {
    var st = K.stage('tretail-p3-');
    var I = st.I;
    var nt = K.notes('point-cards', [
      ['h1', '# Point Cards in Japan'],
      ['own', 'Own-store cards and apps · shared programmes across chains'],
      ['ex', 'e.g. Ponta, d Point, Rakuten Point, V Point (as of 2024–2026)'],
      ['', ''],
      ['h2', '# The cost of points · Hikari Mart (fictional)'],
      ['rate', '¥100 spent → 1 point = ¥1 · member sales ¥30B a year'],
      ['issue', 'Issued ¥300M · 80% redeemed → cost ¥240M'],
      ['brk', 'Breakage: points never used · unused points are a liability'],
      ['', ''],
      ['h3', '# The value'],
      ['lift', 'Extra visits: +¥1.5B sales × 30% margin = ¥450M'],
      ['pl', '¥450M − ¥240M points − ¥120M running = ¥90M'],
      ['test', 'Is the lift real? Test with a holdout group'],
      ['', ''],
      ['h4', '# ID-POS data'],
      ['seg', 'Who bought what, when: segments, offers, ranges'],
      ['appi', 'APPI: state the purpose, get consent to share'],
      ['', ''],
      ['take', '→ Points are a cost; data and loyalty must pay for them']
    ]);
    var at = nt.at;
    var MEMBER_SALES = 30000000000, RATE = 0.01, REDEEM = 0.8, GMR = 0.3, LIFT_SALES = 1500000000, RUNC = 120000000;
    var ISSUED = MEMBER_SALES * RATE, COST = ISSUED * REDEEM, BREAK = ISSUED - COST, LIFT_GM = LIFT_SALES * GMR, NET = LIFT_GM - COST - RUNC;
    if (ISSUED !== 300000000 || COST !== 240000000 || Math.round(BREAK) !== 60000000 || LIFT_GM !== 450000000 || NET !== 90000000) throw new Error('point-cards: data');
    var M = function (n) { return '¥' + Math.round(n / 1000000) + 'M'; };
    /* P&L waterfall in ¥M: [label, value, tone] */
    var WF = [['Extra margin', LIFT_GM, 'green'], ['Points used', -COST, 'red'], ['Running cost', -RUNC, 'amber'], ['Net', NET, 'purple']];
    var BASE = 300, SC = 0.0000005, X0 = 60, DX = 130, CW = 90;
    var span = [], run = 0;
    WF.forEach(function (w, k) {
      if (k === 0) { span.push([0, w[1]]); run = w[1]; } else if (k === 3) span.push([0, w[1]]); else { span.push([run + w[1], run]); run += w[1]; }
    });
    if (span[2][0] !== NET) throw new Error('point-cards: waterfall');
    var wf = range(4).map(function (k) { return 'w' + k + ' wv' + k + ' wl' + k; }).join(' ') + ' wax';
    /* ID-POS segments: [name, share of members, share of sales, tone] */
    var SEG = [['Loyal', 0.15, 0.45, 'green'], ['Regular', 0.30, 0.35, 'blue'], ['Occasional', 0.35, 0.17, 'amber'], ['Lapsing', 0.20, 0.03, 'red']];
    if (Math.abs(sum(SEG.map(function (s) { return s[1]; })) - 1) > 1e-9 || Math.abs(sum(SEG.map(function (s) { return s[2]; })) - 1) > 1e-9) throw new Error('point-cards: segments');
    var segs = range(4).map(function (k) { return 'g' + k; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'pro', id: 'point-cards', title: 'Point Cards and Loyalty Economics', pillar: 'Loyalty', file: 'point-cards.md',
      tag: 'Points feel free to customers but <b>cost</b> the retailer real money; the <b>data</b> and extra visits must pay for them.',
      code: nt.code,
      html:
        I('wal', 40, 70, hd('A typical wallet') +
          '<div class="row"><span class="chip green">Store card</span><span class="chip blue">Shared points</span><span class="chip purple">Store app</span><span class="chip amber">Pharmacy card</span></div>' +
          li('Own-store programmes: the chain’s own card or app, its own rules.') +
          li('Shared programmes: one point currency used across many chains and services.'), { w: 520, cls: 'card blue tretail-card' }) +
        I('t0', 40, 70, K.tile('Member sales', '¥' + (MEMBER_SALES / 1e9) + 'B', 'a year'), { w: 160, cls: 'tretail-tile blue' }) +
        I('t1', 220, 70, K.tile('Points issued', M(ISSUED), pct(RATE) + ' of sales'), { w: 160, cls: 'tretail-tile purple' }) +
        I('t2', 400, 70, K.tile('Points used', M(COST), pct(REDEEM) + ' redeemed'), { w: 160, cls: 'tretail-tile red' }) +
        I('t3', 40, 186, K.tile('Breakage', M(BREAK), 'issued but never used'), { w: 250, cls: 'tretail-tile gray' }) +
        I('t4', 310, 186, K.tile('Liability', 'unused balance', 'owed to members until used or expired'), { w: 250, cls: 'tretail-tile amber' }) +
        I('wax', X0 - 10, BASE, '', { w: 4 * DX, h: 2, cls: 'tretail-axis' }) +
        WF.map(function (w, k) {
          var lo = span[k][0], hi = span[k][1], x = X0 + k * DX;
          return I('w' + k, x, Math.round(BASE - hi * SC), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tretail-col ' + w[2] }) +
            I('wv' + k, x - 10, Math.round(BASE - hi * SC) - 21, (w[1] < 0 ? '−' : '') + M(Math.abs(w[1])), { w: CW + 20, cls: 'tretail-val' }) +
            I('wl' + k, x - 10, BASE + 8, w[0], { w: CW + 20, cls: 'tretail-xl' });
        }).join('') +
        I('hold', 40, 70, hd('Holdout test') +
          li('Pick 5% of members at random and give them <b>no</b> offers for 3 months.') +
          li('Compare their spend with everyone else: the gap is the real lift.') +
          li('Members already shop more: comparing members with non-members overstates the lift.', 'tretail-bad'), { w: 520, cls: 'card purple tretail-card' }) +
        SEG.map(function (s, k) {
          return I('g' + k, 40 + k * 132, 80, '<b>' + s[0] + '</b><small>' + pct(s[1]) + ' of members</small><b>' + pct(s[2]) + '</b><small>of sales</small>', { w: 122, h: 110, cls: 'tretail-seg ' + s[3] });
        }).join('') +
        I('gx', 40, 210, hd('What ID-POS data enables') +
          li('Offers for lapsing members before they leave.') + li('Range decisions: which items loyal members buy.'), { w: 520, cls: 'card green tretail-card' }) +
        I('appi', 40, 210, hd('APPI and trust') + li('Say what the data is used for; ask consent before sharing it with partners.') +
          li('Protect it like card data; let members see and stop uses.'), { w: 520, cls: 'card red tretail-card' }) +
        I('side', 580, 56, '', { w: 204, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>Points are a cost; data and loyalty must pay for them</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'own', 'ex'), say: 'In Japan nearly every till asks for a <b>point card</b>. Shoppers carry own-store cards and shared programmes in one wallet or phone.', run: function (a) {
          side(a, 'Two kinds', ['Own-store: the chain keeps all the data.', 'Shared (e.g. Ponta, d Point, Rakuten Point, V Point): wider reach, shared data and fees.']);
          st.paint(a, 'wal side');
        }, wait: 4200 },
        { line: at('h2', 'rate'), say: 'Hikari Mart gives <b>1 point per ¥100</b> (1%). Members spend ' + '¥' + (MEMBER_SALES / 1e9) + 'B a year, so it issues ' + M(ISSUED) + ' of points.', run: function (a) {
          side(a, 'Issue rate', ['1% sounds small, but store profit is often only a few % of sales.', 'So points eat a big share of profit.']);
          st.paint(a, 't0 t1 side');
        }, wait: 4200 },
        { line: at('issue'), say: 'About ' + pct(REDEEM) + ' of points are used at the till: a real cost of <b>' + M(COST) + '</b> a year.', run: function (a) {
          side(a, 'Redemption', ['A used point is a discount paid by the store.', 'Double-point days raise the cost fast.']);
          st.paint(a, 't0 t1 t2 side');
        }, wait: 3800 },
        { line: at('brk'), say: '<b>Breakage</b> (' + M(BREAK) + ') is points never used. Until they are used or expire, the unused balance is a <b>liability</b> in the accounts.', run: function (a) {
          side(a, 'Accounting', ['Unused points are usually booked as a liability.', 'Ask the finance team how your company books them.']);
          st.paint(a, 't0 t1 t2 t3 t4 side');
        }, wait: 4000 },
        { line: at('h3', 'lift', 'pl'), say: 'The value is <b>extra visits</b>: ' + ('¥' + (LIFT_SALES / 1e9) + 'B') + ' of extra sales gives ' + M(LIFT_GM) + ' of margin. After points and running costs, ' + M(NET) + ' is left.', run: function (a) {
          side(a, 'Programme P&L', ['Positive, but thin.', 'Change one assumption and it can turn negative.']);
          st.paint(a, wf + ' side');
        }, wait: 4400 },
        { line: at('test'), say: 'Is the ' + ('¥' + (LIFT_SALES / 1e9) + 'B') + ' real? Members already shop more. Only a <b>holdout test</b> shows the true lift.', run: function (a) {
          side(a, 'Measure honestly', ['Holdout: a random group without offers.', 'Report lift with a range, not one number.']);
          st.paint(a, 'hold side');
        }, wait: 4000 },
        { line: at('h4', 'seg'), say: '<b>ID-POS</b> data links baskets to members. Here ' + pct(SEG[0][1]) + ' of members bring ' + pct(SEG[0][2]) + ' of member sales.', run: function (a) {
          side(a, 'Segments', ['Recency, frequency and spend (RFM) group members.', 'Lapsing members get a reason to come back.']);
          st.paint(a, segs + ' gx side');
        }, wait: 4200 },
        { line: at('appi'), say: 'This is <b>personal data</b> under Japan’s APPI: state the purpose, get consent before sharing with partners, and protect it.', run: function (a) {
          side(a, 'Trust', ['A data leak costs more than the programme earns.', 'General education, not legal advice.']);
          st.paint(a, segs + ' appi side');
        }, wait: 4000 },
        { line: at('take'), say: 'Points are a real <b>cost</b>. Only extra visits and well-used data can pay for them, so measure both honestly.', run: function (a) {
          side(a, 'Takeaway', ['Know the issue rate, redemption and breakage.', 'Prove the lift with a holdout.']);
          st.paint(a, wf + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'point-cards': {
        facts: [['Issue rate', 'Points given per yen spent; 1 point per ¥100 is 1%.'],
          ['Redemption rate', 'Share of issued points that are used; used points are a real discount.'],
          ['Breakage', 'Points issued but never used (expired or forgotten).'],
          ['ID-POS (ID付きPOS)', 'Sales data linked to a member ID; the main data asset of a point programme.'],
          ['Holdout group', 'A random set of members kept out of offers to measure true lift.']],
        pitfalls: ['Counting all member sales as caused by the programme.', 'Running double-point days without measuring their extra margin.',
          'Sharing member data with partners without clear consent (APPI).', 'Forgetting the liability for unused points.'],
        uses: ['Designing or reviewing a loyalty programme’s P&L.', 'Targeted offers for lapsing members.', 'Deciding whether to join a shared points programme.'],
        interview: [{ q: 'A loyalty manager says members spend twice as much as non-members, so the programme doubles sales. What is wrong?',
          a: 'Selection bias: heavy shoppers are the ones who join. The programme’s effect is the gap between similar members with and without it, measured with a random holdout group.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
