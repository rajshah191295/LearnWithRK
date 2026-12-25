/* Hospitality & Hotels track: Foundations lessons (level 'core'): how a hotel makes money, owner /
 * operator / brand models, and the core KPIs (occupancy, ADR, RevPAR, GOPPAR). Also defines the small
 * stage kit (window.THOSP) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with thospitalit-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    /* millions of yen with one decimal: 18600000 -> ¥18.6M */
    m: function (n) { return (n < 0 ? '−' : '') + '¥' + (Math.abs(n) / 1e6).toFixed(1) + 'M'; },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="thospitalit-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    row: function (label, value, cls) { return '<div class="thospitalit-row' + (cls ? ' ' + cls : '') + '"><small>' + label + '</small><b>' + value + '</b></div>'; },
    jp: function (j, r, e) {
      return '<span class="thospitalit-jp">' + j + '</span> <span class="thospitalit-ro">' + r + '</span>' + (e ? ' <span class="thospitalit-en">· ' + e + '</span>' : '');
    },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> array of line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('hospitality ' + name + ': no notes line ' + arguments[k]);
            out.push(i);
          }
          return out;
        }
      };
    },
    /* a lesson stage: items and wires get the prefix; paint(a, 'k1 k2 w1') shows / draws exactly those keys */
    stage: function (pre) {
      var items = [], wires = [];
      var id = function (k) { return pre + k; };
      var list = function (ks) { return (typeof ks === 'string' ? ks.split(/\s+/) : ks).filter(Boolean); };
      var ids = function (ks) { return list(ks).map(id).join(' '); };
      return {
        id: id, ids: ids,
        I: function (k, x, y, html, o) {
          o = o || {};
          items.push(k);
          return LL.item(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        W: function (k, d, o) { wires.push(k); return LL.wire(pre + k, d, o || {}); },
        paint: function (a, on) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('hospitality ' + pre + ': unknown key ' + k); });
          var off = items.filter(function (k) { return !keep[k]; });
          var show = items.filter(function (k) { return keep[k]; });
          if (off.length) a.hide(ids(off));
          if (show.length) a.show(ids(show));
          wires.forEach(function (k) { if (keep[k]) a.draw(pre + k); else a.rm(pre + k, 'drawn'); });
        },
        text: function (a, k, html) { a.text(ids(k), html); },
        tone: function (a, ks, t) { a.rm(ids(ks), TONES); if (t) a.add(ids(ks), t); },
        /* add class c to exactly the keys in `on` among `all` */
        mark: function (a, all, on, c) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(all).forEach(function (k) { if (keep[k]) a.add(id(k), c); else a.rm(id(k), c); });
        }
      };
    }
  };
  window.THOSP = K;

  var yen = K.yen, m = K.m, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. How a hotel makes money ======================= */
  (function () {
    var st = K.stage('thospitalit-c1-');
    var I = st.I;
    var nt = K.notes('hotel-money', [
      ['h1', '# How a Hotel Makes Money'],
      ['product', 'The product: a room-night (one room, one night)'],
      ['sold', 'Tonight at Hotel Sora Kanda: 96 of 120 rooms sold'],
      ['rev', 'Rooms revenue = rooms sold × average rate'],
      ['', ''],
      ['h2', '# Three departments'],
      ['depts', 'Rooms · food & beverage (F&B) · other (spa, parking)'],
      ['margin', 'Rooms keep about 75% as profit, F&B about 30%'],
      ['gop', 'GOP = department profit − undistributed costs'],
      ['', ''],
      ['h3', '# A perishable product'],
      ['perish', 'An empty room tonight can never be sold again'],
      ['extra', 'One more room sold: +¥15,000 revenue, only ¥3,000 cost'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'High fixed costs: filling rooms at a good rate decides profit']
    ]);
    var at = nt.at;
    /* one night at Hotel Sora Kanda (fictional) */
    var ROOMS = 120, SOLD = 96, ADR = 15000, VAR_COST = 3000;
    /* departments: [name, revenue, department cost, tone] */
    var DEPT = [['Rooms', SOLD * ADR, 360000, 'blue'], ['Food & beverage', 360000, 252000, 'amber'], ['Other', 100000, 50000, 'purple']];
    var UNDIST = 520000;
    var REV = sum(DEPT.map(function (d) { return d[1]; }));
    var DPROF = DEPT.map(function (d) { return d[1] - d[2]; });
    var GOP = sum(DPROF) - UNDIST;
    var LOST = (ROOMS - SOLD) * ADR, EXTRA = ADR - VAR_COST;
    if (DEPT[0][1] !== 1440000 || REV !== 1900000 || DPROF[0] !== 1080000 || DPROF[1] !== 108000 || GOP !== 718000 ||
      LOST !== 360000 || EXTRA !== 12000 || pct(SOLD / ROOMS) !== '80%') throw new Error('hotel-money: data');
    var cells = range(ROOMS).map(function (k) { return '<span' + (k < SOLD ? ' class="thospitalit-s"' : '') + '></span>'; }).join('');
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var grid = function (a, sold, lost) {
      a[sold ? 'add' : 'rm'](st.id('grid'), 'thospitalit-sold');
      a[lost ? 'add' : 'rm'](st.id('grid'), 'thospitalit-lost');
    };
    var depts = function (a, profit) {
      DEPT.forEach(function (d, k) {
        st.text(a, 'd' + k, profit ? K.tile(d[0] + ' profit', yen(DPROF[k]), pct(DPROF[k] / d[1]) + ' of its revenue')
          : K.tile(d[0] + ' revenue', yen(d[1]), pct(d[1] / REV) + ' of total'));
      });
    };
    var last = function (a, extra) {
      st.text(a, 'g2', extra ? K.tile('One more room sold', '+' + yen(EXTRA), yen(ADR) + ' rate − ' + yen(VAR_COST) + ' cost')
        : K.tile('Empty tonight', '−' + yen(LOST), (ROOMS - SOLD) + ' rooms × ' + yen(ADR)));
      st.tone(a, 'g2', extra ? 'green' : 'red');
    };
    S.push({
      level: 'core', id: 'hotel-money', title: 'How a Hotel Makes Money', pillar: 'Business', file: 'hotel-money.md',
      tag: 'A hotel sells <b>room-nights</b>: a product with high fixed costs that perishes every night it is not sold.',
      code: nt.code,
      html:
        I('cap', 24, 44, 'Hotel Sora Kanda · ' + ROOMS + ' rooms', { w: 280, cls: 'thospitalit-cap' }) +
        I('grid', 24, 82, '<div class="thospitalit-grid">' + cells + '</div>', { w: 270 }) +
        I('t0', 312, 40, K.tile('Rooms sold', SOLD + ' / ' + ROOMS, 'Occupancy ' + pct(SOLD / ROOMS)), { w: 150, cls: 'thospitalit-tile blue' }) +
        I('t1', 472, 40, K.tile('Average rate (ADR)', yen(ADR), 'Per room sold'), { w: 150, cls: 'thospitalit-tile gray' }) +
        I('t2', 632, 40, K.tile('Rooms revenue', yen(DEPT[0][1]), SOLD + ' × ' + yen(ADR)), { w: 150, cls: 'thospitalit-tile blue' }) +
        DEPT.map(function (d, k) { return I('d' + k, 312 + k * 160, 128, '', { w: 150, cls: 'thospitalit-tile ' + d[3] }); }).join('') +
        I('g0', 312, 216, K.tile('Undistributed costs', '−' + yen(UNDIST), 'Admin, sales, energy'), { w: 150, cls: 'thospitalit-tile red' }) +
        I('g1', 472, 216, K.tile('Gross operating profit', yen(GOP), pct(GOP / REV, 1) + ' of ' + yen(REV)), { w: 150, cls: 'thospitalit-tile green' }) +
        I('g2', 632, 216, '', { w: 150, cls: 'thospitalit-tile red' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Fixed costs are high: every extra room sold at a good rate is mostly profit</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'product'), say: 'A hotel’s main product is the <b>room-night</b>: one room sold for one night. Hotel Sora Kanda has ' + ROOMS + ' of them to sell every night.', run: function (a) {
          note(a, 'Each square is one room. The building, staff and loans cost money whether the rooms are full or not.');
          grid(a, false, false);
          st.paint(a, 'cap grid note');
        }, wait: 3600 },
        { line: at('sold'), say: 'Tonight ' + SOLD + ' rooms are sold: an <b>occupancy</b> of ' + pct(SOLD / ROOMS) + '.', run: function (a) {
          note(a, 'Occupancy = rooms sold ÷ rooms available. It counts rooms, not money.');
          grid(a, true, false);
          st.paint(a, 'cap grid t0 note');
        }, wait: 3400 },
        { line: at('rev'), say: 'Rooms revenue is <b>rooms sold × average daily rate</b> (ADR): ' + SOLD + ' × ' + yen(ADR) + ' = ' + yen(DEPT[0][1]) + '.', run: function (a) {
          note(a, 'Different guests paid different prices; ADR is their average.');
          grid(a, true, false);
          st.paint(a, 'cap grid t0 t1 t2 note');
        }, wait: 3600 },
        { line: at('h2', 'depts'), say: 'A full-service hotel has <b>three departments</b>. Rooms bring ' + pct(DEPT[0][1] / REV) + ' of tonight’s ' + yen(REV) + '.', run: function (a) {
          note(a, 'Restaurants, bars and banquets are F&B; spa, parking and laundry are “other”. Many business hotels sell rooms only.');
          grid(a, true, false); depts(a, false);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 note');
        }, wait: 3800 },
        { line: at('margin'), say: 'After their own costs, rooms keep <b>' + pct(DPROF[0] / DEPT[0][1]) + '</b> of revenue as profit, F&B only ' + pct(DPROF[1] / DEPT[1][1]) + ': food and kitchen staff cost a lot.', run: function (a) {
          note(a, 'Rooms costs: housekeeping, front desk, laundry, amenities, booking commissions.');
          grid(a, true, false); depts(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 note');
          a.flash(st.id('d0'));
        }, wait: 3800 },
        { line: at('gop'), say: 'Shared costs that belong to no department come next. What is left is <b>gross operating profit</b> (GOP): ' + yen(GOP) + '.', run: function (a) {
          note(a, 'GOP is before rent, loans, fees and taxes: it shows how well the hotel is run.');
          grid(a, true, false); depts(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 note');
        }, wait: 3800 },
        { line: at('h3', 'perish'), say: 'The ' + (ROOMS - SOLD) + ' empty rooms are <b>lost for ever</b>: a hotel cannot store tonight’s room and sell it tomorrow.', run: function (a) {
          note(a, 'Like an airline seat or a concert ticket, a room-night is a <b>perishable</b> product.');
          grid(a, true, true); depts(a, true); last(a, false);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 g2 note');
        }, wait: 3800 },
        { line: at('extra'), say: 'Selling one more room costs only about ' + yen(VAR_COST) + ' (cleaning, laundry, amenities), so it adds <b>' + yen(EXTRA) + '</b> of profit.', run: function (a) {
          note(a, 'That is why hotels fight for the last rooms, and why pricing them well matters so much.');
          grid(a, true, true); depts(a, true); last(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 g2 note');
          a.flash(st.id('g2'));
        }, wait: 3800 },
        { line: at('h4', 'take'), say: 'Hotels are a <b>high-fixed-cost</b> business: profit comes from filling rooms at the best rate the market will pay.', run: function (a) {
          grid(a, true, true); depts(a, true); last(a, true);
          st.paint(a, 'cap grid t0 t1 t2 d0 d1 d2 g0 g1 g2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-money': {
        facts: [['Room-night', 'One room sold for one night; the unit hotels count and price.'],
          ['Departments', 'Rooms, food & beverage (F&B) and other operated departments each have their own revenue and costs.'],
          ['Undistributed costs', 'Admin, sales & marketing, IT, energy and maintenance: shared costs not charged to one department.'],
          ['GOP', 'Gross operating profit: department profits minus undistributed costs, before rent, fees, loans and taxes.']],
        pitfalls: ['Judging a hotel by occupancy alone: full rooms at a low rate can earn less than fewer rooms at a good rate.',
          'Forgetting that most costs stay when rooms are empty, so a weak night hurts profit much more than revenue.',
          'Comparing a rooms-only business hotel with a full-service hotel on total revenue without looking at department mix.'],
        uses: ['Monthly P&L reviews by department with the general manager.', 'Deciding whether to keep, shrink or outsource a restaurant.',
          'Setting the lowest rate worth accepting on a quiet night.'],
        interview: [{ q: 'Why can a hotel accept a low rate on a quiet night and still make money on it?',
          a: 'Most costs are fixed and already paid. A room sold for more than its variable cost (cleaning, laundry, amenities, commission) adds profit, as long as the low rate does not take the place of a guest who would have paid more.' }]
      }
    });
  })();

  /* ======================= 2. Owner, operator, brand ======================= */
  (function () {
    var st = K.stage('thospitalit-c2-');
    var I = st.I;
    var nt = K.notes('hotel-models', [
      ['h1', '# Owner, Operator, Brand'],
      ['roles', 'Owner: the building · operator: daily running · brand: name, loyalty, booking system'],
      ['', ''],
      ['h2', '# Four ways to split the roles'],
      ['own', '1. Owner-operated: one company does everything'],
      ['fr', '2. Franchise: the owner runs it and pays the brand 8% of rooms revenue'],
      ['mc', '3. Management contract: an operator runs it for 3% of revenue + 10% of GOP'],
      ['ls', '4. Lease: the operator pays a fixed rent (common in Japan)'],
      ['', ''],
      ['h3', '# Who carries the risk?'],
      ['good', 'Good year: GOP ¥250M · bad year: GOP ¥150M'],
      ['bad', 'Fees fall with GOP; a fixed rent does not'],
      ['light', 'Big brands go “asset-light”: fees, not buildings'],
      ['', ''],
      ['take', '→ Read the contract to know who earns and who carries the risk']
    ]);
    var at = nt.at;
    /* one hotel, two years (yen): [revenue, rooms revenue, GOP] */
    var GOOD = [700e6, 525e6, 250e6], BAD = [600e6, 450e6, 150e6];
    var FR_FEE = 0.08, MC_BASE = 0.03, MC_INC = 0.10, RENT = 180e6;
    var owner = function (y) {
      return [y[2], y[2] - FR_FEE * y[1], y[2] - MC_BASE * y[0] - MC_INC * y[2], RENT];
    };
    var OG = owner(GOOD), OB = owner(BAD);
    var LEASE_OP = [GOOD[2] - RENT, BAD[2] - RENT];
    if (OG.join() !== [250e6, 208e6, 204e6, 180e6].join() || OB.join() !== [150e6, 114e6, 117e6, 180e6].join() ||
      LEASE_OP.join() !== [70e6, -30e6].join()) throw new Error('hotel-models: data');
    var mm = function (v) { return '¥' + Math.round(v / 1e6) + 'M'; };
    /* roles: [title, what they bring, tone] */
    var ROLES = [['Owner', 'Owns the land and building; pays for renovation', 'purple'], ['Operator', 'Hires the staff and runs the hotel every day', 'blue'], ['Brand', 'Name, standards, loyalty club, booking system', 'green']];
    /* models: [name, who runs it, money line, tone] */
    var MODELS = [['Owner-operated', 'Owner runs it, own name', 'No fees · all profit, all risk', 'gray'],
      ['Franchise', 'Owner runs it under a brand', 'Brand fee ' + pct(FR_FEE) + ' of rooms revenue', 'green'],
      ['Management contract', 'Operator runs it for the owner', pct(MC_BASE) + ' of revenue + ' + pct(MC_INC) + ' of GOP', 'blue'],
      ['Lease', 'Operator rents the building', 'Fixed rent ' + mm(RENT) + ' a year', 'amber']];
    var CX = function (k) { return 16 + k * 196; };
    var BASE = 300, SC = 0.4 / 1e6;
    var bars = function (which) {
      return range(4).map(function (k) { return which.map(function (w) { return 'b' + w + k + ' v' + w + k; }).join(' '); }).join(' ');
    };
    var cards = range(4).map(function (k) { return 'm' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    S.push({
      level: 'core', id: 'hotel-models', title: 'Owner, Operator, Brand', pillar: 'Business', file: 'hotel-models.md',
      tag: 'The hotel you see may be <b>owned</b>, <b>run</b> and <b>branded</b> by three different companies.',
      code: nt.code,
      html:
        ROLES.map(function (r, k) { return I('r' + k, 40 + k * 250, 70, hd(r[0]) + '<small>' + r[1] + '</small>', { w: 220, cls: 'card ' + r[2] + ' thospitalit-mcard' }); }).join('') +
        MODELS.map(function (md, k) {
          return I('m' + k, CX(k), 40, hd(md[0]) + '<small>' + md[1] + '</small><small><b>' + md[2] + '</b></small>', { w: 180, h: 122, cls: 'card ' + md[3] + ' thospitalit-mcard' });
        }).join('') +
        I('axis', 16, BASE, '', { w: 768, h: 2, cls: 'thospitalit-axis' }) +
        range(4).map(function (k) {
          return [['g', OG[k], 'green', 46], ['x', OB[k], 'red', 106]].map(function (b) {
            var h = Math.round(b[1] * SC), x = CX(k) + b[3];
            return I('b' + b[0] + k, x, BASE - h, '', { w: 32, h: h, cls: 'thospitalit-col ' + b[2] }) +
              I('v' + b[0] + k, x - 14, BASE - h - 18, mm(b[1]), { w: 60, cls: 'thospitalit-val' });
          }).join('');
        }).join('') +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Read the contract: it decides who earns the fees and who carries the risk</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'roles'), say: 'Three roles sit behind every hotel: the <b>owner</b> of the building, the <b>operator</b> who runs it, and the <b>brand</b> on the sign.', run: function (a) {
          note(a, 'In a small family hotel one person plays all three. In a big chain hotel, they are often three companies.');
          st.paint(a, 'r0 r1 r2 note');
        }, wait: 3800 },
        { line: at('h2', 'own'), say: '<b>Owner-operated</b>: the owner runs the hotel under its own name and keeps all the profit, and all the risk.', run: function (a) {
          note(a, 'Many ryokan and independent hotels work this way.');
          st.paint(a, 'm0 note');
        }, wait: 3400 },
        { line: at('fr'), say: 'In a <b>franchise</b>, the owner still runs the hotel but pays the brand about ' + pct(FR_FEE) + ' of rooms revenue for its name, standards and bookings.', run: function (a) {
          note(a, 'Fees usually cover a royalty plus marketing, the reservation system and the loyalty club.');
          st.paint(a, 'm0 m1 note');
        }, wait: 3800 },
        { line: at('mc'), say: 'In a <b>management contract</b>, an operator runs the hotel for the owner: a base fee on revenue plus an <b>incentive fee</b> on profit.', run: function (a) {
          note(a, 'The owner still carries the profit and loss; the operator is paid to run it well.');
          st.paint(a, 'm0 m1 m2 note');
        }, wait: 3800 },
        { line: at('ls'), say: 'In a <b>lease</b>, the operator rents the building for a fixed rent and keeps what is left. Leases are common in Japan.', run: function (a) {
          note(a, 'The owner gets a steady rent; the operator takes the ups and downs.');
          st.paint(a, 'm0 m1 m2 m3 note');
        }, wait: 3800 },
        { line: at('h3', 'good'), say: 'In a good year (GOP ' + mm(GOOD[2]) + ') the owner keeps <b>' + mm(OG[0]) + ', ' + mm(OG[1]) + ', ' + mm(OG[2]) + ' or ' + mm(OG[3]) + '</b>, depending on the model.', run: function (a) {
          note(a, 'Green bars: the owner’s yearly take in a good year, before rent, loans and taxes.');
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g']) + ' note');
        }, wait: 4000 },
        { line: at('bad'), say: 'In a bad year (GOP ' + mm(BAD[2]) + ') fees shrink with profit, but the rent stays: the lease owner still gets ' + mm(RENT) + ' and the operator <b>loses ' + mm(-LEASE_OP[1]) + '</b>.', run: function (a) {
          note(a, 'Red bars: the bad year. With fees, owner and operator share the fall; with a lease, the operator takes it.');
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g', 'x']) + ' note');
        }, wait: 4400 },
        { line: at('light'), say: 'Large brands earn fees from thousands of hotels they do not own. This <b>asset-light</b> model grows fast with little capital.', run: function (a) {
          note(a, 'The owner (often a real estate fund or developer) pays for the building and its renovations.');
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g', 'x']) + ' note');
          st.mark(a, cards, 'm1 m2', 'thospitalit-on');
        }, wait: 3800 },
        { line: at('take'), say: 'Before any project, ask <b>who owns, who operates, which brand</b>: each one pays for different things and wants different numbers.', run: function (a) {
          st.paint(a, 'm0 m1 m2 m3 axis ' + bars(['g', 'x']) + ' moral');
          st.mark(a, cards, '', 'thospitalit-on');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-models': {
        facts: [['Franchise fee', 'A royalty plus marketing, reservation and loyalty fees, usually a percentage of rooms revenue.'],
          ['Base fee / incentive fee', 'In a management contract: a small share of revenue, plus a share of profit above an agreed level.'],
          ['Lease (賃貸借)', 'The operator pays the owner rent (fixed, or fixed plus a share of sales) and keeps the profit.'],
          ['Asset-light', 'A brand that earns fees from franchise and management contracts rather than owning buildings.']],
        pitfalls: ['Treating the brand on the sign as the company that runs the hotel.',
          'Comparing fees without comparing who pays staff, renovation and system costs.',
          'Signing a long fixed lease without testing a bad year.'],
        uses: ['Investors choosing a structure for a new hotel.', 'Owners comparing brand offers (fees vs extra revenue the brand brings).',
          'IT projects: knowing whose systems (brand or owner) the hotel must use.'],
        interview: [{ q: 'Why might an owner accept paying 8% of rooms revenue to a brand?',
          a: 'If the brand’s loyalty members, booking system and reputation raise revenue by more than the fee, the owner earns more. The owner should compare the expected extra RevPAR against all fees and brand standards costs.' }]
      }
    });
  })();

  /* ======================= 3. Occupancy, ADR, RevPAR, GOPPAR ======================= */
  (function () {
    var st = K.stage('thospitalit-c3-');
    var I = st.I;
    var nt = K.notes('hotel-kpis', [
      ['h1', '# The Four Numbers Every Hotel Watches'],
      ['avail', 'Rooms available = rooms × nights (200 × 30 = 6,000)'],
      ['occ', 'Occupancy = rooms sold ÷ rooms available'],
      ['adr', 'ADR = rooms revenue ÷ rooms sold'],
      ['revpar', 'RevPAR = rooms revenue ÷ rooms available = occupancy × ADR'],
      ['gop', 'GOPPAR = gross operating profit ÷ rooms available'],
      ['', ''],
      ['h2', '# Against the market'],
      ['rgi', 'RevPAR index = our RevPAR ÷ competitors’ RevPAR × 100'],
      ['', ''],
      ['take', '→ Occupancy or rate alone can mislead; RevPAR and GOPPAR do not']
    ]);
    var at = nt.at;
    /* one month, two fictional 200-room hotels: [name, rooms sold, rooms revenue] */
    var ROOMS = 200, NIGHTS = 30, VAR_COST = 3000, FIXED = 30e6, COMP_REVPAR = 10000;
    var H = [['Hotel Aoi', 5400, 64.8e6], ['Hotel Beni', 4500, 67.5e6]];
    var AV = ROOMS * NIGHTS;
    var K4 = H.map(function (h) {
      var gop = h[2] - h[1] * VAR_COST - FIXED;
      return { occ: h[1] / AV, adr: h[2] / h[1], revpar: h[2] / AV, gop: gop, goppar: gop / AV, rgi: Math.round(h[2] / AV / COMP_REVPAR * 100) };
    });
    if (AV !== 6000 || K4[0].adr !== 12000 || K4[1].adr !== 15000 || K4[0].revpar !== 10800 || K4[1].revpar !== 11250 ||
      K4[0].gop !== 18.6e6 || K4[1].gop !== 24e6 || K4[0].goppar !== 3100 || K4[1].goppar !== 4000 || K4[0].rgi !== 108 || K4[1].rgi !== 113) throw new Error('hotel-kpis: data');
    /* rows in order: [label, value(hotel index), better: 'hi' or ''] */
    var ROWS = [
      ['Rooms available', function () { return K.n(AV); }, ''],
      ['Rooms sold', function (k) { return K.n(H[k][1]); }, ''],
      ['Occupancy', function (k) { return pct(K4[k].occ); }, 'occ'],
      ['Rooms revenue', function (k) { return m(H[k][2]); }, ''],
      ['ADR', function (k) { return yen(K4[k].adr); }, 'adr'],
      ['RevPAR', function (k) { return yen(K4[k].revpar); }, 'revpar'],
      ['GOP (after costs)', function (k) { return m(K4[k].gop); }, ''],
      ['GOPPAR', function (k) { return yen(K4[k].goppar); }, 'goppar'],
      ['RevPAR index', function (k) { return String(K4[k].rgi); }, 'rgi']
    ];
    /* card k with the first n rows; `win` = metric key whose winner is marked */
    var card = function (a, n, win) {
      range(2).forEach(function (k) {
        var html = hd(H[k][0]) + ROWS.slice(0, n).map(function (r) {
          var other = 1 - k, mine, theirs, good = false;
          if (r[2] && r[2] === win) {
            mine = r[2] === 'rgi' ? K4[k].rgi : K4[k][r[2]]; theirs = r[2] === 'rgi' ? K4[other].rgi : K4[other][r[2]];
            good = mine > theirs;
          }
          return row(r[0], r[1](k), good ? 'thospitalit-good-row' : '');
        }).join('');
        st.text(a, 'h' + k, html);
      });
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    S.push({
      level: 'core', id: 'hotel-kpis', title: 'Occupancy, ADR, RevPAR and GOPPAR', pillar: 'KPIs', file: 'hotel-kpis.md',
      tag: 'A full hotel is not always the better hotel: <b>RevPAR</b> and <b>GOPPAR</b> show who really did better.',
      code: nt.code,
      html:
        I('h0', 24, 40, '', { w: 360, cls: 'card blue thospitalit-card thospitalit-kcard' }) +
        I('h1', 416, 40, '', { w: 360, cls: 'card purple thospitalit-card thospitalit-kcard' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>Occupancy or rate alone can mislead: compare RevPAR, then GOPPAR</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'avail'), say: 'Two fictional hotels, ' + ROOMS + ' rooms each, one ' + NIGHTS + '-night month. Each has <b>' + K.n(AV) + ' room-nights</b> to sell.', run: function (a) {
          note(a, 'Rooms available = rooms × nights. Rooms closed for repair are usually taken out.');
          card(a, 1, ''); st.paint(a, 'h0 h1 note');
        }, wait: 3600 },
        { line: at('occ'), say: '<b>Occupancy</b>: ' + H[0][0] + ' sold ' + pct(K4[0].occ) + ' of its rooms, ' + H[1][0] + ' only ' + pct(K4[1].occ) + '.', run: function (a) {
          note(a, 'Occupancy = rooms sold ÷ rooms available. On this number alone, Aoi looks better.');
          card(a, 3, 'occ'); st.paint(a, 'h0 h1 note');
        }, wait: 3600 },
        { line: at('adr'), say: '<b>ADR</b> (average daily rate) is rooms revenue ÷ rooms sold: ' + yen(K4[0].adr) + ' against ' + yen(K4[1].adr) + '.', run: function (a) {
          note(a, 'Beni charges more and sells fewer rooms. Which strategy is better?');
          card(a, 5, 'adr'); st.paint(a, 'h0 h1 note');
        }, wait: 3600 },
        { line: at('revpar'), say: '<b>RevPAR</b> (revenue per available room) joins both: occupancy × ADR. Beni wins, ' + yen(K4[1].revpar) + ' to ' + yen(K4[0].revpar) + '.', run: function (a) {
          note(a, 'RevPAR = rooms revenue ÷ rooms available = ' + pct(K4[1].occ) + ' × ' + yen(K4[1].adr) + ' for Beni.');
          card(a, 6, 'revpar'); st.paint(a, 'h0 h1 note');
          a.flash(st.id('h1'));
        }, wait: 4000 },
        { line: at('gop'), say: 'Every occupied room costs about ' + yen(VAR_COST) + ' to clean and supply, so Aoi’s extra rooms also cost more. Both pay ' + m(FIXED) + ' of fixed costs.', run: function (a) {
          note(a, 'GOP = rooms revenue − ' + yen(VAR_COST) + ' × rooms sold − ' + m(FIXED) + ' (rooms only, in this example).');
          card(a, 7, ''); st.paint(a, 'h0 h1 note');
        }, wait: 4000 },
        { line: at('gop'), say: '<b>GOPPAR</b> (GOP per available room) shows profit, not just sales: ' + yen(K4[1].goppar) + ' for Beni, ' + yen(K4[0].goppar) + ' for Aoi.', run: function (a) {
          note(a, 'Owners and investors watch GOPPAR because it shows what the hotel really earns per room.');
          card(a, 8, 'goppar'); st.paint(a, 'h0 h1 note');
        }, wait: 4000 },
        { line: at('h2', 'rgi'), say: 'Hotels also compare with a <b>competitive set</b> nearby. With the market at ' + yen(COMP_REVPAR) + ', Aoi’s RevPAR index is ' + K4[0].rgi + ' and Beni’s ' + K4[1].rgi + '.', run: function (a) {
          note(a, 'Above 100 = taking more than a fair share of the market’s revenue. Data comes from benchmarking services.');
          card(a, 9, 'rgi'); st.paint(a, 'h0 h1 note');
        }, wait: 4000 },
        { line: at('occ', 'adr'), say: 'Watch the trap: chasing occupancy with low rates fills rooms but can <b>lower RevPAR</b>; chasing rate can empty the hotel.', run: function (a) {
          note(a, 'Good revenue managers move both levers together, night by night.');
          card(a, 9, 'revpar'); st.paint(a, 'h0 h1 note');
        }, wait: 3800 },
        { line: at('take'), say: 'Read <b>occupancy and ADR together</b>, judge with RevPAR, and check profit with GOPPAR.', run: function (a) {
          card(a, 9, 'goppar'); st.paint(a, 'h0 h1 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-kpis': {
        facts: [['Occupancy (稼働率)', 'Rooms sold ÷ rooms available, for a night, a month or a year.'],
          ['ADR (客室単価)', 'Average daily rate: rooms revenue ÷ rooms sold. Usually net of tax and of meals included in a package.'],
          ['RevPAR', 'Revenue per available room: rooms revenue ÷ rooms available, or occupancy × ADR.'],
          ['GOPPAR / TRevPAR', 'GOP per available room; TRevPAR uses total revenue (rooms, F&B, other) per available room.'],
          ['RevPAR index (RGI)', 'Our RevPAR ÷ the competitive set’s RevPAR × 100; 100 = fair share.']],
        pitfalls: ['Celebrating 95% occupancy reached with deep discounts.',
          'Comparing ADR between hotels that count breakfast or tax differently.',
          'Forgetting complimentary and staff rooms: decide and document whether they count as sold.'],
        uses: ['Daily flash report to the general manager.', 'Owner reports and budgets (RevPAR and GOPPAR targets).',
          'Comparing with a competitive set to judge pricing.'],
        interview: [{ q: 'Hotel A has 90% occupancy and ADR ¥12,000; Hotel B has 75% and ¥15,000. Which did better?',
          a: 'On revenue, B: RevPAR ¥11,250 against ¥10,800. And B sells fewer rooms, so it also spends less on cleaning and supplies; GOPPAR is likely even more in B’s favour.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
