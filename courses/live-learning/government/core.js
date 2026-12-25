/* Government & Public Services track: Foundations lessons (level 'core'):
 * how the public sector is funded, national vs local services, and how public IT gets bought.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); notes are written as
 * [key, text] pairs and steps find their lines by key (N.at('key')), so translations stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items, wires() draws exactly the
 * listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, places, companies and figures are fictional examples (Hoshizora City, Aozora Prefecture,
 * Kawasemi Systems). Facts about Japan are stated as of 2026. CSS: core.css (every class and id starts with tgov-).
 *
 * This file also defines window.TGOV, the small toolkit the other level files of this track reuse
 * (core.js is always loaded first). */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var K = window.TGOV = {
    I: LL.item, svg: LL.svg, wire: LL.wire, TONES: TONES,
    /* set exactly one tone on ids */
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return K.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* fill {0} {1} … in a sentence; the whole template is one string for translation */
    fm: function (s) { var args = arguments; return String(s).replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    check: function (ok, msg) { if (!ok) throw new Error('government: data drifted: ' + msg); },
    /* notes panel from [key, text] pairs: { code, at(key, ...) -> line index or array } */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('government ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    list: function (on) { return Array.isArray(on) ? on.slice() : String(on || '').split(/\s+/).filter(Boolean); },
    /* show exactly the ids in `on` among `all` */
    paint: function (a, all, on) {
      var list = K.list(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var keep = {};
      K.list(on).forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* class c on exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var keep = {};
      K.list(on).forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    width: function (a, id, px) { a.css(id, 'width', Math.max(0, Math.round(px)) + 'px'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tgov-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    /* a box in a diagram */
    node: function (id, x, y, w, h, html, tone, extra) {
      return LL.item(id, x, y, html, { w: w, h: h, cls: 'tgov-node ' + (tone || 'gray') + (extra ? ' ' + extra : '') + ' hidden' });
    },
    tag: function (id, x, y, w, html, tone) { return LL.item(id, x, y, html, { w: w, cls: 'tgov-tag ' + (tone || 'gray') + ' hidden' }); },
    cap: function (id, x, y, w, html) { return LL.item(id, x, y, html, { w: w, cls: 'tgov-cap hidden' }); },
    side: function (id, x, y, w) { return LL.item(id, x, y, '', { w: w, cls: 'card gray tgov-side hidden' }); },
    moral: function (id, x, y, w, text) { return LL.item(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tgov-moral hidden' }); },
    /* a step maker for one lesson: cfg { all, wires, side } -> step({ line, say, on, w, side: [title, row…], run, wait }) */
    stepper: function (cfg) {
      return function (o) {
        return { line: o.line, say: o.say, wait: o.wait || 3800, run: function (a) {
          var on = K.list(o.on);
          if (cfg.side && o.side) {
            a.text(cfg.side, K.hd(o.side[0]) + o.side.slice(1).map(function (r) { return K.li(r); }).join(''));
            on.push(cfg.side);
          }
          K.paint(a, cfg.all, on);
          K.wires(a, cfg.wires || [], o.w || []);
          if (o.run) o.run(a);
        } };
      };
    }
  };

  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];

  /* ======================= 1. How the public sector is funded ======================= */
  var N1 = K.notes('gov-funding', [
    ['h', '# How the public sector is funded'],
    ['no', 'No sales and no profit: taxes and transfers pay'],
    ['', ''],
    ['h2', '# Money in'],
    ['tax', '1. Local taxes: resident tax, fixed asset tax'],
    ['tr', '2. Transfers from the nation and the prefecture'],
    ['bond', '3. Bonds: borrowing for long-life assets'],
    ['', ''],
    ['h3', '# Money out'],
    ['out', 'Welfare is the biggest line'],
    ['it', 'IT is a small slice, spread over departments'],
    ['', ''],
    ['h4', '# The rules of the game'],
    ['fy', 'Fiscal year: 1 April to 31 March'],
    ['vote', 'The assembly approves the budget before the year'],
    ['roll', 'Unspent money does not roll over'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '予算 yosan · budget'],
    ['j2', '一般会計 ippan kaikei · general account'],
    ['j3', '地方交付税 chihou koufuzei · local allocation tax']
  ]);
  /* Hoshizora City (fictional, 82,000 residents), general account FY2026, in ¥100M units (億円): [label, amount, tone] */
  var R1 = [
    ['Local taxes', 120, 'blue'],
    ['Allocation tax', 60, 'purple'],
    ['National subsidies', 70, 'purple'],
    ['Prefecture subsidies', 20, 'purple'],
    ['Bonds (borrowing)', 25, 'amber'],
    ['Fees and other', 25, 'gray']
  ];
  var E1 = [
    ['Welfare', 130, 'green'],
    ['Public works', 45, 'amber'],
    ['Education', 40, 'blue'],
    ['Administration', 40, 'gray'],
    ['Health, waste', 35, 'green'],
    ['Debt repayment', 30, 'red']
  ];
  var R1_T = K.sum(R1.map(function (r) { return r[1]; }));
  var E1_T = K.sum(E1.map(function (r) { return r[1]; }));
  var R1_TR = R1[1][1] + R1[2][1] + R1[3][1];
  var IT1 = 6.4;                                     /* IT spending, all departments (¥100M) */
  var IT1_P = Math.round(1000 * IT1 / E1_T) / 10;
  var TAX1_P = Math.round(1000 * R1[0][1] / R1_T) / 10;
  var TR1_P = Math.round(1000 * R1_TR / R1_T) / 10;
  var WEL1_P = Math.round(1000 * E1[0][1] / E1_T) / 10;
  K.check(R1_T === 320 && E1_T === 320 && R1_TR === 150 && IT1_P === 2 && TAX1_P === 37.5 && TR1_P === 46.9 && WEL1_P === 40.6, 'gov-funding');
  var bn = function (v) { return (v / 10).toFixed(1); };       /* ¥100M -> ¥ billion */
  var PX1 = 1.5;
  var Y1 = function (k) { return 84 + k * 40; };
  var RL1 = K.ids('tgov-c1-rl', 6), RB1 = K.ids('tgov-c1-rb', 6), EL1 = K.ids('tgov-c1-el', 6), EB1 = K.ids('tgov-c1-eb', 6);
  var MO1 = K.ids('tgov-c1-m', 12);
  var MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  var ALL1 = RL1.concat(RB1, EL1, EB1, MO1, ['tgov-c1-res', 'tgov-c1-city', 'tgov-c1-rc', 'tgov-c1-ec', 'tgov-c1-rt', 'tgov-c1-et',
    'tgov-c1-it', 'tgov-c1-t0', 'tgov-c1-t1', 'tgov-c1-t2', 'tgov-c1-t3', 'tgov-c1-t4', 'tgov-c1-terms', 'tgov-c1-moral']);
  var W1 = ['tgov-c1-w0', 'tgov-c1-w1'];
  var st1 = K.stepper({ all: ALL1, wires: W1 });
  var rev1 = function (n) { return RL1.slice(0, n).concat(RB1.slice(0, n), ['tgov-c1-rc']); };
  var exp1 = EL1.concat(EB1, ['tgov-c1-ec']);
  S.push({
    level: 'core', id: 'gov-funding', title: 'How the Public Sector Is Funded', pillar: 'Funding', file: 'funding.md',
    tag: 'A city has <b>no sales and no profit</b>: taxes and transfers come in, services go out, one approved budget at a time.',
    code: N1.code,
    html: svg(wire('tgov-c1-w0', 'M 282 175 L 516 175', {}) + wire('tgov-c1-w1', 'M 516 225 L 282 225', {})) +
      node('tgov-c1-res', 60, 140, 220, 120, '<b>Residents and businesses</b><small>82,000 people</small>', 'blue') +
      node('tgov-c1-city', 520, 140, 220, 120, '<b>Hoshizora City</b><small>general account</small>', 'green') +
      cap('tgov-c1-rc', 20, 50, 370, 'Money in · ¥ billion · FY2026') +
      cap('tgov-c1-ec', 410, 50, 370, 'Money out · ¥ billion · FY2026') +
      R1.map(function (r, k) {
        return I('tgov-c1-rl' + k, 20, Y1(k), r[0], { w: 160, h: 30, cls: 'tgov-blab hidden' }) +
          I('tgov-c1-rb' + k, 188, Y1(k), '<span>' + bn(r[1]) + '</span>', { w: Math.max(48, r[1] * PX1), h: 30, cls: 'tgov-bar ' + r[2] + ' hidden' });
      }).join('') +
      E1.map(function (r, k) {
        return I('tgov-c1-el' + k, 410, Y1(k), r[0], { w: 150, h: 30, cls: 'tgov-blab hidden' }) +
          I('tgov-c1-eb' + k, 568, Y1(k), '<span>' + bn(r[1]) + '</span>', { w: Math.max(48, r[1] * PX1), h: 30, cls: 'tgov-bar ' + r[2] + ' hidden' });
      }).join('') +
      cap('tgov-c1-rt', 20, 330, 370, fm('Total in: {0}', bn(R1_T))) +
      cap('tgov-c1-et', 410, 330, 370, fm('Total out: {0}', bn(E1_T))) +
      tag('tgov-c1-it', 410, 356, 370, fm('IT, all departments: <b>{0}</b> · {1}% of spending', bn(IT1), IT1_P), 'blue') +
      MONTHS.map(function (m, k) { return I('tgov-c1-m' + k, 40 + k * 60, 190, m, { w: 56, h: 40, cls: 'tgov-cell gray hidden' }); }).join('') +
      tag('tgov-c1-t0', 40, 140, 240, 'FY2026 starts on <b>1 April</b>', 'green') +
      tag('tgov-c1-t1', 516, 140, 240, 'It ends on <b>31 March</b>', 'red') +
      tag('tgov-c1-t2', 40, 252, 400, 'The assembly votes the budget in <b>March</b>, before the year', 'blue') +
      tag('tgov-c1-t3', 40, 300, 720, 'Money left on 31 March goes back: it cannot be spent next year', 'amber') +
      tag('tgov-c1-t4', 40, 340, 720, 'A contract longer than one year needs its own approval', 'purple') +
      I('tgov-c1-terms', 160, 70, hd('Words you will meet') +
        li('<b>予算</b> yosan · budget') + li('<b>一般会計</b> ippan kaikei · general account') +
        li('<b>地方交付税</b> chihou koufuzei · local allocation tax') + li('<b>決算</b> kessan · settlement, the actual result') +
        li('<b>債務負担行為</b> saimu futan koui · approval to commit future years'), { w: 480, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-c1-moral', 0, 400, 800, 'Public money is voted yearly, for a purpose: that shapes how it buys'),
    steps: [
      st1({ line: N1.at('h', 'no'), say: 'A city sells nothing to customers. <b>Taxes and transfers</b> come in, and <b>services</b> go out: there is no profit to aim for.',
        on: 'tgov-c1-res tgov-c1-city', w: W1, run: function (a) {
          a.send('tgov-c1-res', 'tgov-c1-city', 'taxes');
          a.later(800, function () { a.send('tgov-c1-city', 'tgov-c1-res', 'services'); });
        }, wait: 3800 }),
      st1({ line: N1.at('h2', 'tax'), say: fm('Hoshizora City’s own <b>local taxes</b> (resident tax, fixed asset tax) bring in {0} billion yen: only {1}% of its money.', bn(R1[0][1]), TAX1_P),
        on: rev1(1), run: function (a) { a.flash('tgov-c1-rb0'); } }),
      st1({ line: N1.at('tr'), say: fm('<b>Transfers</b> add {0}%: the allocation tax evens out rich and poor areas, and subsidies pay for national programmes the city runs.', TR1_P),
        on: rev1(4), wait: 4000 }),
      st1({ line: N1.at('bond'), say: '<b>Bonds</b> are borrowing, mostly for long-life assets like schools and roads. Fees and other income fill the rest.',
        on: rev1(6).concat(['tgov-c1-rt']) }),
      st1({ line: N1.at('h3', 'out'), say: fm('Money out must equal money in. <b>Welfare</b> is the biggest line at {0}%: child benefits, care, support for those in need.', WEL1_P),
        on: rev1(6).concat(exp1, ['tgov-c1-rt', 'tgov-c1-et']), run: function (a) { a.flash('tgov-c1-eb0'); }, wait: 4000 }),
      st1({ line: N1.at('it'), say: fm('<b>IT</b> is about {0}% of spending, spread over many departments. Small, but every service depends on it.', IT1_P),
        on: rev1(6).concat(exp1, ['tgov-c1-rt', 'tgov-c1-et', 'tgov-c1-it']), run: function (a) { a.flash('tgov-c1-eb3'); } }),
      st1({ line: N1.at('h4', 'fy', 'vote'), say: 'Japan’s fiscal year runs from <b>1 April to 31 March</b>. The assembly votes the budget in March, before the year starts.',
        on: MO1.concat(['tgov-c1-t0', 'tgov-c1-t1', 'tgov-c1-t2']), run: function (a) {
          K.mark(a, MO1, [], 'tgov-on');
          a.add('tgov-c1-m0', 'tgov-on'); a.add('tgov-c1-m11', 'tgov-on');
        } }),
      st1({ line: N1.at('roll'), say: 'Each year stands alone: <b>unspent money does not roll over</b>. So projects rush to finish by March, and multi-year deals need special approval.',
        on: MO1.concat(['tgov-c1-t0', 'tgov-c1-t1', 'tgov-c1-t2', 'tgov-c1-t3', 'tgov-c1-t4']), run: function (a) {
          K.mark(a, MO1, ['tgov-c1-m9', 'tgov-c1-m10', 'tgov-c1-m11'], 'tgov-on');
        }, wait: 4200 }),
      st1({ line: N1.at('h5', 'j1', 'j2', 'j3'), say: 'Learn these words: you will see them in every public project. The takeaway: <b>yearly, purpose-bound money</b> shapes how government buys IT.',
        on: 'tgov-c1-terms tgov-c1-moral', wait: 4200 })
    ]
  });

  /* ======================= 2. National vs local government ======================= */
  var N2 = K.notes('gov-national-local', [
    ['h', '# National vs local government'],
    ['three', 'Three levels: nation, prefecture, municipality'],
    ['', ''],
    ['h2', '# Who does what'],
    ['mun', 'Municipality: the counter residents visit'],
    ['pref', 'Prefecture: police, high schools, wide-area work'],
    ['nat', 'Nation: laws, pensions, national tax'],
    ['del', 'Some national work is done by municipalities'],
    ['', ''],
    ['h3', '# Money'],
    ['gap', 'The nation collects more tax; local bodies spend more'],
    ['', ''],
    ['h4', '# Why it matters for IT'],
    ['dup', 'Same law, many separate systems'],
    ['da', 'The Digital Agency (2021) sets shared rules'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '都道府県 todoufuken · prefectures'],
    ['j2', '市区町村 shikuchouson · municipalities'],
    ['j3', '法定受託事務 · national work done locally']
  ]);
  var MUN2 = 1718, WARDS2 = 23, PREF2 = 47;
  var TAX2 = [60, 40], SPEND2 = [40, 60];            /* nation : local, rough shares in % (rounded) */
  K.check(MUN2 + WARDS2 === 1741 && TAX2[0] + TAX2[1] === 100 && SPEND2[0] + SPEND2[1] === 100, 'gov-national-local');
  var T2 = ['tgov-c2-nat', 'tgov-c2-pref', 'tgov-c2-mun'];
  var GRID2 = K.ids('tgov-c2-g', 24);
  var ALL2 = T2.concat(GRID2, ['tgov-c2-res', 'tgov-c2-side', 'tgov-c2-tc', 'tgov-c2-tn', 'tgov-c2-tl', 'tgov-c2-sc', 'tgov-c2-sn', 'tgov-c2-sl',
    'tgov-c2-gc', 'tgov-c2-da', 'tgov-c2-moral']);
  var W2 = ['tgov-c2-w0', 'tgov-c2-w1'];
  var st2 = K.stepper({ all: ALL2, wires: W2, side: 'tgov-c2-side' });
  var TW2 = 270;
  S.push({
    level: 'core', id: 'gov-national-local', title: 'National vs Local Government Services', pillar: 'Structure', file: 'levels.md',
    tag: 'The nation writes most laws, but the <b>city counter</b> delivers most of the services residents actually use.',
    code: N2.code,
    html: svg(wire('tgov-c2-w0', 'M 40 100 L 24 100 L 24 300 L 38 300', {}) + wire('tgov-c2-w1', 'M 260 352 L 260 342', {})) +
      node('tgov-c2-nat', 40, 60, 440, 80, '<b>National government</b><small>ministries and agencies</small>', 'purple') +
      node('tgov-c2-pref', 40, 160, 440, 80, fm('<b>{0} prefectures</b><small>wide-area services</small>', PREF2), 'blue') +
      node('tgov-c2-mun', 40, 260, 440, 80, fm('<b>{0} municipalities</b><small>{1} cities, towns and villages + {2} Tokyo wards</small>', K.num(MUN2 + WARDS2), K.num(MUN2), WARDS2), 'green') +
      tag('tgov-c2-res', 150, 354, 220, 'Aiko, a resident', 'gray') +
      I('tgov-c2-side', 510, 60, '', { w: 270, cls: 'card gray tgov-side hidden' }) +
      cap('tgov-c2-tc', 510, 64, TW2, 'Taxes collected (rough share)') +
      I('tgov-c2-tn', 510, 90, '<span>' + fm('Nation {0}%', TAX2[0]) + '</span>', { w: TW2 * TAX2[0] / 100, h: 40, cls: 'tgov-seg purple hidden' }) +
      I('tgov-c2-tl', 510 + TW2 * TAX2[0] / 100, 90, '<span>' + fm('Local {0}%', TAX2[1]) + '</span>', { w: TW2 * TAX2[1] / 100, h: 40, cls: 'tgov-seg green hidden' }) +
      cap('tgov-c2-sc', 510, 150, TW2, 'Final spending (rough share)') +
      I('tgov-c2-sn', 510, 176, '<span>' + fm('Nation {0}%', SPEND2[0]) + '</span>', { w: TW2 * SPEND2[0] / 100, h: 40, cls: 'tgov-seg purple hidden' }) +
      I('tgov-c2-sl', 510 + TW2 * SPEND2[0] / 100, 176, '<span>' + fm('Local {0}%', SPEND2[1]) + '</span>', { w: TW2 * SPEND2[1] / 100, h: 40, cls: 'tgov-seg green hidden' }) +
      GRID2.map(function (id, k) {
        var tones = ['blue', 'green', 'amber', 'purple', 'red', 'gray'];
        return I(id, 514 + (k % 6) * 44, 110 + Math.floor(k / 6) * 38, '', { w: 36, h: 28, cls: 'tgov-mini ' + tones[(k * 5 + Math.floor(k / 6)) % 6] + ' hidden' });
      }).join('') +
      cap('tgov-c2-gc', 510, 64, 270, 'One box = one city’s own system') +
      tag('tgov-c2-da', 510, 280, 270, '<b>Digital Agency</b> · since Sept 2021', 'purple') +
      K.moral('tgov-c2-moral', 0, 400, 800, 'Laws come from the top; most services happen at the city counter'),
    steps: [
      st2({ line: N2.at('h', 'three'), say: 'Japan has <b>three levels</b> of government. Aiko, a resident, deals with all three, but mostly with the bottom one.',
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1', run: function (a) { K.mark(a, T2, [], 'tgov-on'); } }),
      st2({ line: N2.at('h2', 'mun'), say: fm('About {0} <b>municipalities</b> run the counter: resident records, health insurance, child benefits, schools and waste.', K.num(MUN2 + WARDS2)),
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1',
        side: ['Municipality (市区町村)', 'Resident register and certificates', 'National Health Insurance', 'Child allowance payments', 'Elementary schools, waste collection'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-mun'], 'tgov-on'); a.send('tgov-c2-res', 'tgov-c2-mun', 'moving in'); }, wait: 4000 }),
      st2({ line: N2.at('pref'), say: fm('The {0} <b>prefectures</b> handle wide-area work: police, high schools, and help for small towns that cannot do everything alone.', PREF2),
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1',
        side: ['Prefecture (都道府県)', 'Police', 'Prefectural high schools', 'Disaster coordination', 'Support for small municipalities'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-pref'], 'tgov-on'); } }),
      st2({ line: N2.at('nat'), say: 'The <b>nation</b> writes laws and runs some services directly: public pensions, national tax, immigration.',
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w1',
        side: ['National government (国)', 'Laws and national standards', 'Public pensions', 'National tax', 'Immigration'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-nat'], 'tgov-on'); } }),
      st2({ line: N2.at('del'), say: 'Some national work is <b>delegated</b>: municipalities keep family registers and run national elections on the nation’s behalf.',
        on: T2.concat(['tgov-c2-res']), w: 'tgov-c2-w0 tgov-c2-w1',
        side: ['Delegated work (法定受託事務)', 'Family register (戸籍)', 'National elections', 'Rules from the nation, work at the city'],
        run: function (a) { K.mark(a, T2, ['tgov-c2-nat', 'tgov-c2-mun'], 'tgov-on'); }, wait: 4000 }),
      st2({ line: N2.at('h3', 'gap'), say: fm('The nation collects roughly {0}% of taxes, but local bodies make about {1}% of final spending. <b>Transfers</b> fill the gap.', TAX2[0], SPEND2[1]),
        on: T2.concat(['tgov-c2-tc', 'tgov-c2-tn', 'tgov-c2-tl', 'tgov-c2-sc', 'tgov-c2-sn', 'tgov-c2-sl']),
        run: function (a) { K.mark(a, T2, [], 'tgov-on'); a.send('tgov-c2-tn', 'tgov-c2-sl', 'transfers'); }, wait: 4200 }),
      st2({ line: N2.at('h4', 'dup'), say: 'For decades each municipality bought <b>its own system</b> for the same national law. One law change meant paying for the same change many times over.',
        on: T2.concat(GRID2, ['tgov-c2-gc']), run: function (a) { K.mark(a, T2, ['tgov-c2-mun'], 'tgov-on'); }, wait: 4200 }),
      st2({ line: N2.at('da'), say: 'Since September 2021 the <b>Digital Agency</b> sets shared rules and platforms across all levels. You will meet its work in later lessons.',
        on: T2.concat(GRID2, ['tgov-c2-gc', 'tgov-c2-da']), run: function (a) {
          K.mark(a, T2, ['tgov-c2-nat'], 'tgov-on');
          GRID2.forEach(function (id) { K.tone(a, id, 'blue'); });
        }, wait: 4000 }),
      st2({ line: N2.at('h5', 'j1', 'j2', 'j3'), say: 'So when you plan a public IT project, first ask <b>which level</b> owns the law, the budget and the counter. Often they differ.',
        on: T2.concat(['tgov-c2-res', 'tgov-c2-moral']), w: 'tgov-c2-w0 tgov-c2-w1',
        side: ['Ask first', 'Who owns the law?', 'Who pays?', 'Who serves the resident?'],
        run: function (a) { K.mark(a, T2, [], 'tgov-on'); } })
    ]
  });

  /* ======================= 3. From policy to service: how public IT is bought ======================= */
  var N3 = K.notes('gov-it-chain', [
    ['h', '# From policy to service'],
    ['buyer', 'The buyer is a public body, spending public money'],
    ['', ''],
    ['h2', '# The chain'],
    ['c1', '1. A law or policy creates a need'],
    ['c2', '2. Budget request, voted for next year'],
    ['c3', '3. Specification written before vendors bid'],
    ['c4', '4. Tender: open, rule-based competition'],
    ['c5', '5. Contract, build, acceptance by March'],
    ['c6', '6. Operate: yearly maintenance fee'],
    ['c7', '7. Renew: tender again after about 5 years'],
    ['', ''],
    ['h3', '# Why procurement shapes IT'],
    ['fix', 'Scope fixed early, so big up-front designs'],
    ['lock', 'The incumbent knows the system best'],
    ['', ''],
    ['h4', '# Japanese terms'],
    ['j1', '仕様書 shiyousho · specification'],
    ['j2', '入札 nyuusatsu · tender, bidding'],
    ['j3', '検収 kenshuu · acceptance']
  ]);
  var CH3 = [['Law or policy', '法令・政策', 'purple'], ['Budget', '予算', 'blue'], ['Specification', '仕様書', 'blue'], ['Tender', '入札', 'amber'],
    ['Build', '構築・検収', 'green'], ['Operate', '保守・運用', 'green'], ['Renew', '更改', 'gray']];
  /* Hoshizora City tax system renewal (fictional), ¥M */
  var BUDGET3 = 180, BIDS3 = [['Vendor A', 176], ['Vendor B', 168], ['Vendor C', 190]], OPS3 = 30, YEARS3 = 5;
  var valid3 = BIDS3.filter(function (b) { return b[1] <= BUDGET3; });
  var WIN3 = valid3.reduce(function (m, b) { return b[1] < m[1] ? b : m; });
  var TCO3 = WIN3[1] + OPS3 * YEARS3;
  var OPSP3 = Math.round(100 * OPS3 * YEARS3 / TCO3);
  K.check(valid3.length === 2 && BIDS3.indexOf(WIN3) === 1 && TCO3 === 318 && OPSP3 === 47, 'gov-it-chain');
  var CN3 = K.ids('tgov-c3-n', 7), CW3 = K.ids('tgov-c3-w', 6);
  var BD3 = K.ids('tgov-c3-b', 3);
  var SEGW3 = 440;
  var ALL3 = CN3.concat(BD3, ['tgov-c3-side', 'tgov-c3-ceil', 'tgov-c3-bc', 'tgov-c3-sb', 'tgov-c3-so', 'tgov-c3-tc', 'tgov-c3-one', 'tgov-c3-moral']);
  var WALL3 = CW3.concat(['tgov-c3-loop']);
  var st3 = K.stepper({ all: ALL3, wires: WALL3, side: 'tgov-c3-side' });
  var upto3 = function (n) { return CN3.slice(0, n); };
  var wto3 = function (n) { return CW3.slice(0, Math.max(0, n - 1)); };
  var on3 = function (a, k) { K.mark(a, CN3, k == null ? [] : ['tgov-c3-n' + k], 'tgov-on'); };
  var bidY3 = function (k) { return 214 + k * 46; };
  var BPX3 = 1.9;
  S.push({
    level: 'core', id: 'gov-it-chain', title: 'From Policy to Service: How Public IT Is Bought', pillar: 'Value chain', file: 'chain.md',
    tag: 'In government the <b>buying rules</b> (budget, specification, tender) shape a system as much as its users do.',
    code: N3.code,
    html: svg(CW3.map(function (id, k) { return wire(id, 'M ' + (120 + k * 110) + ' 102 L ' + (130 + k * 110) + ' 102', {}); }).join('') +
        wire('tgov-c3-loop', 'M 730 136 L 730 160 L 290 160 L 290 140', { cls: 'dashed' })) +
      CH3.map(function (c, k) { return node('tgov-c3-n' + k, 20 + k * 110, 70, 100, 64, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', c[2]); }).join('') +
      cap('tgov-c3-bc', 20, 184, 470, fm('Bids for the tax system (¥M) · budget {0}', BUDGET3)) +
      BIDS3.map(function (b, k) {
        return I('tgov-c3-b' + k, 20, bidY3(k), '<span>' + b[0] + ' · ' + b[1] + '</span>', { w: b[1] * BPX3, h: 34, cls: 'tgov-bar gray hidden' });
      }).join('') +
      I('tgov-c3-ceil', 20 + BUDGET3 * BPX3, 204, '<span>' + fm('budget {0}', BUDGET3) + '</span>', { w: 2, h: 150, cls: 'tgov-vline red hidden' }) +
      cap('tgov-c3-tc', 20, 190, SEGW3, fm('Five-year cost: {0}M yen', TCO3)) +
      I('tgov-c3-sb', 20, 216, '<span>' + fm('Build {0}', WIN3[1]) + '</span>', { w: Math.round(SEGW3 * WIN3[1] / TCO3), h: 54, cls: 'tgov-seg blue hidden' }) +
      I('tgov-c3-so', 20 + Math.round(SEGW3 * WIN3[1] / TCO3), 216, '<span>' + fm('Operate {0} × {1} = {2}', OPS3, YEARS3, OPS3 * YEARS3) + '</span>', { w: SEGW3 - Math.round(SEGW3 * WIN3[1] / TCO3), h: 54, cls: 'tgov-seg green hidden' }) +
      tag('tgov-c3-one', 20, 300, 440, 'Next tender: <b>only the incumbent bids</b>', 'red') +
      I('tgov-c3-side', 510, 184, '', { w: 270, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-c3-moral', 0, 400, 800, 'The buyer’s rules shape the system as much as its users do'),
    steps: [
      st3({ line: N3.at('h', 'buyer', 'h2', 'c1'), say: 'The buyer is a <b>public body</b> spending public money. It starts with a law or policy: here, a tax change means Hoshizora City must renew its tax system.',
        on: upto3(1), side: ['The need', 'A tax law changes from next April', 'The old system is 10 years old', 'Renewal is cheaper than patching'],
        run: function (a) { on3(a, 0); }, wait: 4000 }),
      st3({ line: N3.at('c2'), say: fm('The tax department asks for <b>{0}M yen</b> in next year’s budget. Nothing can be bought until the assembly votes it.', BUDGET3),
        on: upto3(2), w: wto3(2), side: ['Budget request', fm('{0}M yen for the build', BUDGET3), 'Requested in autumn', 'Voted in March for the new year'],
        run: function (a) { on3(a, 1); } }),
      st3({ line: N3.at('c3'), say: 'Staff write a <b>specification</b> before any vendor is chosen: what the system must do, by when. Vendors may comment first, but the city decides.',
        on: upto3(3), w: wto3(3), side: ['Specification (仕様書)', 'Functions and volumes', 'Security and accessibility', 'Deadline and acceptance tests'],
        run: function (a) { on3(a, 2); } }),
      st3({ line: N3.at('c4'), say: fm('A public <b>tender</b>: anyone qualified may bid. Vendor C bids above the {0}M budget and cannot win. Here, the lowest valid bid wins.', BUDGET3),
        on: upto3(4).concat(BD3, ['tgov-c3-ceil', 'tgov-c3-bc']), w: wto3(4),
        side: ['Tender (入札)', 'Public notice', 'Same rules for every bidder', fm('{0} wins at {1}M yen', WIN3[0], WIN3[1])],
        run: function (a) {
          on3(a, 3);
          BIDS3.forEach(function (b, k) { K.tone(a, 'tgov-c3-b' + k, b === WIN3 ? 'green' : b[1] > BUDGET3 ? 'red' : 'gray'); });
        }, wait: 4200 }),
      st3({ line: N3.at('c5'), say: 'A fixed-scope contract. The vendor builds; the city tests and gives <b>acceptance</b>. Payment comes only after acceptance, often in March.',
        on: upto3(5), w: wto3(5), side: ['Contract and build', 'Fixed scope and price', 'Acceptance tests (検収)', 'Paid after acceptance'],
        run: function (a) { on3(a, 4); } }),
      st3({ line: N3.at('c6'), say: fm('Then the system runs for years. At {0}M yen a year, operation is <b>{1}%</b> of the five-year cost: the build is only part of the bill.', OPS3, OPSP3),
        on: upto3(6).concat(['tgov-c3-tc', 'tgov-c3-sb', 'tgov-c3-so']), w: wto3(6),
        side: ['Operate (保守・運用)', 'Yearly maintenance contract', 'Law changes, fixes, help desk', fm('{0}% of the five-year cost', OPSP3)],
        run: function (a) { on3(a, 5); }, wait: 4200 }),
      st3({ line: N3.at('c7', 'lock'), say: 'After about five years the city <b>tenders again</b>. The incumbent knows the system and the data best, so often it is the only bidder.',
        on: upto3(7).concat(['tgov-c3-one']), w: wto3(7).concat(['tgov-c3-loop']),
        side: ['Renew (更改)', 'New tender for the next cycle', 'Others see risk: old data, old design', 'Result: vendor lock-in'],
        run: function (a) { on3(a, 6); }, wait: 4200 }),
      st3({ line: N3.at('h3', 'fix', 'lock'), say: 'This is why public IT looks the way it does: scope fixed a year ahead, <b>big up-front designs</b>, March deadlines, and long vendor ties.',
        on: upto3(7), w: wto3(7).concat(['tgov-c3-loop']),
        side: ['What the rules cause', 'Waterfall, big-bang projects', 'Year-end rush to March', 'Few bidders at renewal'],
        run: function (a) { on3(a, null); }, wait: 4200 }),
      st3({ line: N3.at('h4', 'j1', 'j2', 'j3'), say: 'To change public IT, change the buying: smaller lots, open specifications, data the city owns. Those are the levers later lessons use.',
        on: upto3(7).concat(['tgov-c3-moral']), w: wto3(7).concat(['tgov-c3-loop']),
        side: ['Levers that help', 'Smaller, separate lots', 'Open, standard specifications', 'Data and exit rules in the contract'],
        run: function (a) { on3(a, null); }, wait: 4200 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-funding': {
      facts: [
        ['Fiscal year (会計年度)', 'In Japan, 1 April to 31 March for the nation and for local governments'],
        ['General account (一般会計)', 'The main budget; special accounts (特別会計) hold ring-fenced items such as National Health Insurance'],
        ['Local allocation tax (地方交付税)', 'Money the nation passes to local governments to even out differences in tax base'],
        ['Single-year rule', 'Each year’s spending is paid from that year’s budget; unspent money does not roll over'],
        ['債務負担行為', 'An approval in the budget to commit money in future years, used for multi-year contracts'],
        ['Settlement (決算)', 'The actual result of the year, reported after year end and audited']
      ],
      pitfalls: [
        'Pitching a public client in January for work “this year”: the budget was set months ago.',
        'Thinking a city chases profit: it is judged on services delivered within the budget.',
        'Planning a project that must be paid across two fiscal years without a multi-year approval.'
      ],
      uses: [
        'Timing a proposal so it can enter the client’s budget request in autumn.',
        'Reading a city’s published budget to see how much it spends on IT.',
        'Explaining to a vendor team why acceptance must happen before 31 March.'
      ],
      interview: [
        { q: 'Why do many public IT projects finish in March?', a: 'The fiscal year ends on 31 March and each year’s budget must be spent, accepted and paid within that year.' },
        { q: 'Where does a Japanese city’s money come from?', a: 'Its own local taxes, transfers from the nation and the prefecture (allocation tax and subsidies), bonds for long-life assets, and fees.' }
      ]
    },
    'gov-national-local': {
      facts: [
        ['Three levels', 'Nation (国), 47 prefectures (都道府県), and municipalities (市区町村)'],
        ['Municipalities', '1,718 cities, towns and villages plus Tokyo’s 23 special wards: 1,741 in all'],
        ['法定受託事務', 'National work that municipalities do on the nation’s behalf, such as family registers and national elections'],
        ['Tax vs spending', 'The nation collects the larger share of taxes; local governments make the larger share of final spending'],
        ['Digital Agency (デジタル庁)', 'Set up on 1 September 2021 to lead digital government across all levels']
      ],
      pitfalls: [
        'Assuming the ministry that wrote a law also runs the system that serves residents.',
        'Designing one national solution without asking who will work the city counter.',
        'Forgetting that small towns may have only a few IT staff.'
      ],
      uses: [
        'Mapping which level owns the law, budget and counter before a project starts.',
        'Understanding why a vendor may sell the same system to hundreds of towns.',
        'Explaining to a foreign colleague why a resident deals mostly with the city.'
      ],
      interview: [
        { q: 'A new national child benefit is announced. Who pays it out to families?', a: 'Usually the municipality, under national rules and with national money, so the city’s systems must change.' },
        { q: 'Why did Japan end up with so many separate local systems?', a: 'Each municipality bought and customised its own system for the same laws, so the same change was built many times.' }
      ]
    },
    'gov-it-chain': {
      facts: [
        ['仕様書 (specification)', 'What the buyer requires, written before vendors bid; the base of the contract'],
        ['意見招請 / RFI', 'Asking vendors for comments on a draft specification before the tender'],
        ['入札 (tender)', 'Rule-based competition for a public contract; open competition is the default'],
        ['予定価格 (ceiling price)', 'The maximum the buyer will pay; bids above it cannot win'],
        ['検収 (acceptance)', 'The buyer confirms the result meets the contract; payment follows'],
        ['Total cost of ownership', 'Build plus years of operation; operation is often half or more']
      ],
      pitfalls: [
        'Comparing bids on build price only and ignoring five years of maintenance.',
        'Writing the specification around the current vendor’s product, so nobody else can bid.',
        'Leaving data export and exit out of the contract.'
      ],
      uses: [
        'Planning a sales calendar around budget requests and tender notices.',
        'Helping a city write an open specification before renewal.',
        'Estimating five-year cost for an assembly report.'
      ],
      interview: [
        { q: 'Why is there often only one bidder at renewal?', a: 'The incumbent knows the system, the data and the staff; others see high risk and cost to take over, so they do not bid.' },
        { q: 'How does procurement push public projects toward waterfall?', a: 'Scope and price are fixed in the specification and the yearly budget, so the design is done up front and changes are hard.' }
      ]
    }
  });
})();
