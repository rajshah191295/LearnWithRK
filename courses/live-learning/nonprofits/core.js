/* Non-profits & NGOs track: Foundations lessons (level 'core'): where the money comes from,
 * restricted vs unrestricted funds, programme design and theory of change. Also defines the small stage
 * kit (window.TNONPROFITS) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires, then reset() puts back every changing text and tone), so jumping lands on the same
 * picture as playback. Every number on stage comes from the fixed data below, with checks that throw if
 * it drifts. Every class and id starts with tnonprofits-.
 * People, organisations and figures are fictional examples. General education, not legal or tax advice. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    /* yen in millions: 18000000 -> ¥18M, 1500000 -> ¥1.5M */
    M: function (n) {
      var v = Math.abs(n) / 1e6, s = Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(v < 1 ? 2 : 1).replace(/0$/, '');
      return (n < 0 ? '−' : '') + '¥' + s + 'M';
    },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    /* f('Cost per job: {0}', x): one whole sentence per string, so the Japanese can reorder it */
    f: function (t) {
      var args = arguments;
      return t.replace(/\{(\d)\}/g, function (m, i) { return String(args[+i + 1]); });
    },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tnonprofits-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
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
            if (i < 0 || !arguments[k]) throw new Error('nonprofits ' + name + ': no notes line ' + arguments[k]);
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
      var st = {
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('nonprofits ' + pre + ': unknown key ' + k); });
          var off = items.filter(function (k) { return !keep[k]; });
          var show = items.filter(function (k) { return keep[k]; });
          if (off.length) a.hide(ids(off));
          if (show.length) a.show(ids(show));
          wires.forEach(function (k) { if (keep[k]) a.draw(pre + k); else a.rm(pre + k, 'drawn'); });
        },
        text: function (a, k, html) { a.text(ids(k), html); },
        tone: function (a, ks, t) { a.rm(ids(ks), TONES); if (t) a.add(ids(ks), t); },
        css: function (a, k, prop, val) { a.css(ids(k), prop, val); },
        /* add class c to exactly the keys in `on` among `all` */
        mark: function (a, all, on, c) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(all).forEach(function (k) { if (keep[k]) a.add(id(k), c); else a.rm(id(k), c); });
        }
      };
      return st;
    },
    /* a whole lesson: every step = paint(on) + reset() + set(); so any step can be drawn from scratch */
    lesson: function (o) {
      return {
        level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
        code: o.nt.code, html: o.html,
        steps: o.steps.map(function (s) {
          return {
            line: s.l ? o.nt.at.apply(null, s.l) : undefined, say: s.say, wait: s.wait || 3600,
            run: function (a) { o.st.paint(a, s.on); if (o.reset) o.reset(a); if (s.set) s.set(a); }
          };
        })
      };
    },
    moral: function (st, text) { return st.I('moral', 0, 392, '<span>' + text + '</span>', { w: 800, cls: 'moral tnonprofits-moral' }); }
  };
  window.TNONPROFITS = K;

  var M = K.M, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Where the money comes from ======================= */
  (function () {
    var st = K.stage('tnonprofits-c1-');
    var I = st.I;
    var nt = K.notes('funding-mix', [
      ['h1', '# Where the Money Comes From'],
      ['intro', 'Komorebi Kids Network (fictional): ¥60M a year'],
      ['', ''],
      ['h2', '# Five sources of income'],
      ['don', '- Donations: gifts from people and companies'],
      ['gr', '- Grants: from foundations, for one project'],
      ['con', '- Contracts: paid to deliver a public service'],
      ['mem', '- Membership: yearly fees from members'],
      ['earn', '- Earned income: fees, training, shop sales'],
      ['', ''],
      ['h3', '# Compare them'],
      ['flex', 'Flexible? Can it pay for anything in the mission?'],
      ['steady', 'Steady? Will it come again next year?'],
      ['', ''],
      ['h4', '# Concentration risk'],
      ['risk', 'One payer = 25% of income: a single point of failure'],
      ['', ''],
      ['h5', '# Takeaway'],
      ['take', 'A healthy mix: no single funder decides your future']
    ]);
    /* [name, amount in yen, tone, what it is, flexible 0/1/2, steady 0/1/2] */
    var SRC = [
      ['Donations', 18000000, 'blue', 'Gifts from thousands of people and some companies', 2, 1],
      ['Grants', 15000000, 'purple', 'Two foundations fund the tutoring project', 0, 1],
      ['Contracts', 15000000, 'green', 'The city pays for a children’s meals service', 0, 2],
      ['Membership', 3000000, 'amber', '600 members pay ¥5,000 a year', 2, 2],
      ['Earned income', 9000000, 'gray', 'Paid workshops for schools and companies', 2, 1]
    ];
    var TOTAL = sum(SRC.map(function (s) { return s[1]; }));
    var BX = 30, BW = 740, SC = BW / TOTAL;
    var segX = [], acc = 0;
    SRC.forEach(function (s) { segX.push(BX + Math.round(acc * SC)); acc += s[1]; });
    var BIG = SRC[2][1] / TOTAL;
    if (TOTAL !== 60000000 || SRC[3][1] !== 600 * 5000 || Math.round(BIG * 100) !== 25 || segX[4] + Math.round(SRC[4][1] * SC) !== BX + BW) throw new Error('funding-mix: data');
    var WORD = ['No', 'Partly', 'Yes'];
    var WTONE = ['tnonprofits-no', 'tnonprofits-mid', 'tnonprofits-yes'];
    var segs = function (n) { return range(n).map(function (k) { return 's' + k + ' c' + k; }).join(' '); };
    var traits = range(5).map(function (k) { return 't' + k; }).join(' ');
    var cards = range(5).map(function (k) { return 'c' + k; }).join(' ');
    var trait = function (k) {
      var s = SRC[k];
      return '<div class="tnonprofits-grid" style="grid-template-columns: 1fr 1fr">' +
        '<span class="tnonprofits-gh">Flexible</span><span class="tnonprofits-gh">Steady</span>' +
        '<span class="' + WTONE[s[4]] + '">' + WORD[s[4]] + '</span><span class="' + WTONE[s[5]] + '">' + WORD[s[5]] + '</span></div>';
    };
    S.push(K.lesson({
      level: 'core', id: 'funding-mix', title: 'Where the Money Comes From', pillar: 'Business',
      tag: 'A non-profit lives on a <b>mix</b> of donations, grants, contracts, membership and earned income.',
      nt: nt, st: st,
      html:
        I('cap', BX, 30, 'Komorebi Kids Network (fictional) · income for one year', { w: 520, cls: 'tnonprofits-cap' }) +
        I('total', 560, 28, '¥60M', { w: 150, cls: 'tnonprofits-amt', style: 'text-align:right' }) +
        I('frame', BX, 60, '', { w: BW, h: 48, cls: 'tnonprofits-seg tnonprofits-ghost' }) +
        SRC.map(function (s, k) {
          return I('s' + k, segX[k], 60, '<b>' + M(s[1]) + '</b><small>' + pct(s[1] / TOTAL) + '</small>', { w: Math.round(s[1] * SC) - 2, h: 48, cls: 'tnonprofits-seg ' + s[2] }) +
            I('c' + k, BX + k * 150, 126, hd(s[0]) + '<div class="tnonprofits-amt">' + M(s[1]) + '</div><div class="tnonprofits-sub">' + s[3] + '</div>',
              { w: 140, cls: 'card tnonprofits-card tnonprofits-c1-src ' + s[2] }) +
            I('t' + k, BX + k * 150, 268, trait(k), { w: 140, cls: 'tnonprofits-c1-tr' });
        }).join('') +
        I('risk', BX, 324, '', { w: 740, cls: 'tnonprofits-tag red' }) +
        K.moral(st, 'A healthy mix: no single funder decides your future'),
      reset: function (a) {
        SRC.forEach(function (s, k) { st.tone(a, 'c' + k, s[2]); });
        st.text(a, 'risk', f('If the city contract ends, Komorebi loses <b>{0}</b>: {1} of its income in one letter.', M(SRC[2][1]), pct(BIG)));
      },
      steps: [
        { l: ['h1', 'intro'], on: 'cap total frame', say: 'Komorebi Kids Network (fictional) runs tutoring and meals for children. It needs <b>¥60M</b> a year, and no customer pays the full price.' },
        { l: ['h2', 'don'], on: 'cap total frame ' + segs(1), say: '<b>Donations</b> are gifts from people and companies. They can usually be spent on anything in the mission, but they go up and down.', set: function (a) { a.flash(st.id('s0')); } },
        { l: ['gr'], on: 'cap total frame ' + segs(2), say: '<b>Grants</b> come from foundations for one project and one period, with a report at the end.', set: function (a) { a.flash(st.id('s1')); } },
        { l: ['con'], on: 'cap total frame ' + segs(3), say: 'A <b>contract</b> is payment for delivering a service, here children’s meals for the city. The payer sets the rules.', set: function (a) { a.flash(st.id('s2')); } },
        { l: ['mem'], on: 'cap total frame ' + segs(4), say: '<b>Membership</b> fees are small but loyal: members renew each year and often give more.', set: function (a) { a.flash(st.id('s3')); } },
        { l: ['earn'], on: 'cap total frame ' + segs(5), say: '<b>Earned income</b> is money the organisation earns by selling something, like paid workshops. It works like a small business inside the charity.', set: function (a) { a.flash(st.id('s4')); } },
        { l: ['h3', 'flex', 'steady'], on: 'cap total frame ' + segs(5) + ' ' + traits, say: 'Compare them on two questions: is the money <b>flexible</b>, and is it <b>steady</b>? No source wins on both.', wait: 4200 },
        { l: ['h4', 'risk'], on: 'cap total frame ' + segs(5) + ' risk', say: 'One payer, the city, gives a quarter of the income. That is <b>concentration risk</b>: one decision could close a programme.', set: function (a) {
          st.tone(a, 'c2', 'red'); a.flash(st.id('c2'));
        }, wait: 4200 },
        { l: ['h5', 'take'], on: 'cap total frame ' + segs(5) + ' risk moral', say: 'Good finance teams watch the <b>mix</b>, not just the total: several sources, none too big.', set: function (a) { st.tone(a, 'c2', 'red'); } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'funding-mix': {
        facts: [['Donation', 'A gift with nothing given back; often usable for any purpose in the mission.'],
          ['Grant', 'Money from a foundation or public body for a set project and period, with conditions and a report.'],
          ['Contract (service agreement)', 'Payment for delivering a defined service; the payer sets volumes, quality and reporting.'],
          ['Earned income', 'Sales of goods or services (fees, training, shops) that support the mission.'],
          ['Income concentration', 'The share of income from the largest single payer; high means fragile.']],
        pitfalls: ['Treating total income as health: ¥60M of tightly tied money can still leave no money for rent.',
          'Growing by one big contract until the organisation cannot survive without it.',
          'Starting earned income that costs more staff time than it brings in.'],
        uses: ['Board reviews of the income mix in the yearly budget.', 'Fundraising strategy: which source to grow next and why.',
          'Risk register: what happens if the largest funder leaves.'],
        interview: [{ q: 'Why might a non-profit prefer ¥10M of donations to ¥10M from a single grant?',
          a: 'Donations from many people are usually unrestricted and spread the risk; one grant is tied to a project, ends on a date and depends on one funder’s decision. Both are useful, but the mix matters.' }]
      }
    });
  })();

  /* ======================= 2. Restricted vs unrestricted funds ======================= */
  (function () {
    var st = K.stage('tnonprofits-c2-');
    var I = st.I;
    var nt = K.notes('restricted-funds', [
      ['h1', '# Restricted vs Unrestricted Money'],
      ['two', 'Every yen arrives with or without strings'],
      ['', ''],
      ['h2', '# Restricted'],
      ['r1', '- Tied to a purpose (tutoring) or a time (next year)'],
      ['r2', '- Set by the donor or the grant agreement'],
      ['', ''],
      ['h3', '# Unrestricted'],
      ['u1', '- Can pay for anything in the mission'],
      ['u2', '- Pays core costs: rent, finance, IT, fundraising'],
      ['', ''],
      ['h4', '# Reserves'],
      ['res', 'Unrestricted reserves ÷ monthly spending = months'],
      ['', ''],
      ['h5', '# Fund accounting'],
      ['fa', 'Tag every transaction with a fund code'],
      ['fb', 'Spent on the wrong thing? You may have to repay it'],
      ['', ''],
      ['take', '→ Unrestricted money keeps the lights on']
    ]);
    /* income by fund: [name, yen, restricted?] */
    var INC = [['Tutoring grant', 15000000, 1], ['City meals contract', 15000000, 1], ['Scholarship gifts', 4000000, 1],
      ['General donations', 14000000, 0], ['Membership', 3000000, 0], ['Earned income', 9000000, 0]];
    var RES = sum(INC.filter(function (r) { return r[2]; }).map(function (r) { return r[1]; }));
    var UNR = sum(INC.filter(function (r) { return !r[2]; }).map(function (r) { return r[1]; }));
    /* core (shared) costs */
    var CORE = [['Rent', 6000000], ['Finance and admin staff', 10000000], ['Fundraising', 4000000], ['IT', 2000000], ['Board, audit, insurance', 2000000]];
    var CORE_T = sum(CORE.map(function (c) { return c[1]; }));
    var OH_RATE = 0.10, OH = (INC[0][1] + INC[1][1]) * OH_RATE;   /* overhead the grant and the contract allow */
    var UNR_PAYS = CORE_T - OH, SURPLUS = UNR - UNR_PAYS;
    var CARRY = 1000000, RES_SPENT = RES - CARRY;                  /* scholarship money not yet paid out */
    var SPEND = RES_SPENT + UNR_PAYS, MONTH = SPEND / 12;
    var START = 13000000, END = START + SURPLUS, MONTHS = END / MONTH;
    if (RES !== 34000000 || UNR !== 26000000 || RES + UNR !== 60000000 || CORE_T !== 24000000 || OH !== 3000000 || UNR_PAYS !== 21000000 ||
      SURPLUS !== 5000000 || SPEND !== 54000000 || MONTH !== 4500000 || END !== 18000000 || MONTHS !== 4) throw new Error('restricted-funds: data');
    var JH = 200, JS = JH / 40000000;   /* jar: 200 px = ¥40M */
    var px = function (v) { return Math.round(v * JS) + 'px'; };
    var jar = function (k, label, tone) {
      return I('jl' + k, 30 + k * 190, 50, label, { w: 160, cls: 'tnonprofits-jarlab' }) +
        I('j' + k, 40 + k * 190, 96, '<div class="tnonprofits-fill" id="tnonprofits-c2-f' + k + '"></div>', { w: 140, h: JH, cls: 'tnonprofits-jar ' + tone }) +
        I('jv' + k, 30 + k * 190, 304, '', { w: 160, cls: 'tnonprofits-jarlab' });
    };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var rows = function (filter) {
      return INC.filter(function (r) { return r[2] === filter; }).map(function (r) { return f('{0}: <b>{1}</b>', r[0], M(r[1])); });
    };
    var jars = 'jl0 j0 jv0 jl1 j1 jv1';
    S.push(K.lesson({
      level: 'core', id: 'restricted-funds', title: 'Restricted vs Unrestricted Money', pillar: 'Finance',
      tag: 'Money tied to a purpose cannot pay the rent: <b>unrestricted funds</b> keep the organisation alive.',
      nt: nt, st: st,
      html:
        jar(0, 'Restricted', 'purple') + jar(1, 'Unrestricted', 'green') +
        I('x0', 70, 170, '✗ not for rent', { w: 80, cls: 'tnonprofits-tag red' }) +
        I('x1', 260, 170, '✓ pays rent', { w: 80, cls: 'tnonprofits-tag green' }) +
        I('side', 420, 50, '', { w: 360, cls: 'card gray tnonprofits-side' }) +
        I('t0', 420, 250, '', { w: 170, cls: 'tnonprofits-tile amber' }) +
        I('t1', 610, 250, '', { w: 170, cls: 'tnonprofits-tile green' }) +
        K.moral(st, 'Unrestricted money keeps the lights on'),
      reset: function (a) {
        st.css(a, 'f0', 'height', px(RES)); st.css(a, 'f1', 'height', px(UNR));
        st.text(a, 'jv0', M(RES) + '<small>' + pct(RES / 60000000) + '</small>');
        st.text(a, 'jv1', M(UNR) + '<small>' + pct(UNR / 60000000) + '</small>');
        st.text(a, 't0', K.tile('Core costs', M(CORE_T), f('overhead allowed by funders: {0}', M(OH))));
        st.text(a, 't1', K.tile('Unrestricted pays', M(UNR_PAYS), f('left over: {0}', M(SURPLUS))));
        st.tone(a, 't0', 'amber'); st.tone(a, 't1', 'green');
      },
      steps: [
        { l: ['h1', 'two'], on: jars + ' side', say: 'Komorebi’s ¥60M lands in two jars. Every yen arrives <b>with or without strings</b>.', set: function (a) {
          side(a, 'Two kinds of money', ['<b>Restricted</b>: the donor decides what it is for.', '<b>Unrestricted</b>: the organisation decides.']);
        } },
        { l: ['h2', 'r1', 'r2'], on: jars + ' side', say: '<b>Restricted</b> money is tied to a purpose or a time: the tutoring grant, the meals contract, gifts for scholarships.', set: function (a) {
          side(a, f('Restricted · {0}', M(RES)), rows(1)); a.flash(st.id('j0'));
        } },
        { l: ['h3', 'u1'], on: jars + ' side', say: '<b>Unrestricted</b> money can be spent on anything in the mission: general donations, membership fees, earned income.', set: function (a) {
          side(a, f('Unrestricted · {0}', M(UNR)), rows(0)); a.flash(st.id('j1'));
        } },
        { l: ['u2'], on: jars + ' side x0 x1', say: 'The rent bill arrives. The tutoring grant <b>cannot</b> pay it; only unrestricted money can.', set: function (a) {
          side(a, f('Bill: office rent {0}', M(CORE[0][1])), ['The grant agreement says: tutoring costs only.', 'So rent must come from the unrestricted jar.']);
          a.send(st.id('side'), st.id('j0'), '¥ rent', 'tnonprofits-bad');
          a.later(700, function () { a.send(st.id('side'), st.id('j1'), '¥ rent', 'tnonprofits-pk'); });
        }, wait: 4000 },
        { l: ['u2'], on: jars + ' side t0', say: f('Rent is only one <b>core cost</b>. Finance, IT, fundraising and the board add up to {0}. Funders allow just {1} of overhead.', M(CORE_T), M(OH)), set: function (a) {
          side(a, 'Core costs (shared by every programme)', CORE.map(function (c) { return f('{0}: <b>{1}</b>', c[0], M(c[1])); }));
        }, wait: 4200 },
        { l: ['u2'], on: jars + ' side t0 t1', say: f('So the unrestricted jar pays {0}. Of its {1}, only <b>{2}</b> is left.', M(UNR_PAYS), M(UNR), M(SURPLUS)), set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('{0} left', M(SURPLUS)) + '<small>' + f('of {0}', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('{0} left', M(CARRY)) + '<small>' + 'scholarships, next year' + '</small>');
          side(a, 'After one year', [f('Restricted: {0} spent on its purposes, {1} carried to next year.', M(RES_SPENT), M(CARRY)), f('Unrestricted: {0} of core costs paid.', M(UNR_PAYS))]);
        }, wait: 4200 },
        { l: ['h4', 'res'], on: jars + ' side t0 t1', say: f('The surplus goes to <b>reserves</b>: {0}. Spending is {1} a month, so reserves cover <b>{2} months</b>.', M(END), M(MONTH), MONTHS), set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('{0} left', M(SURPLUS)) + '<small>' + f('of {0}', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('{0} left', M(CARRY)) + '<small>' + 'scholarships, next year' + '</small>');
          side(a, 'Reserves', [f('{0} + {1} surplus = <b>{2}</b>', M(START), M(SURPLUS), M(END)), f('{0} ÷ {1} a month = <b>{2} months</b> of running costs', M(END), M(MONTH), MONTHS), 'Carried-forward restricted money is not a reserve.']);
          st.text(a, 't1', K.tile('Reserves', M(END), f('{0} months', MONTHS)));
        }, wait: 4400 },
        { l: ['h5', 'fa', 'fb'], on: jars + ' side t0 t1', say: '<b>Fund accounting</b> tags every transaction with a fund code, so you can show each donor where their money went.', set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('{0} left', M(SURPLUS)) + '<small>' + f('of {0}', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('{0} left', M(CARRY)) + '<small>' + 'scholarships, next year' + '</small>');
          side(a, 'Ledger with fund codes', ['Tutor travel · <b>F-TUT</b> · restricted', 'Office rent · <b>F-GEN</b> · unrestricted', 'Scholarship · <b>F-SCH</b> · restricted', 'Wrong fund? The donor may ask for the money back.']);
          st.text(a, 't1', K.tile('Reserves', M(END), f('{0} months', MONTHS)));
        }, wait: 4200 },
        { l: ['take'], on: jars + ' side t0 t1 moral', say: 'Big restricted grants look good, but the <b>unrestricted</b> share decides whether the organisation survives a bad year.', set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('{0} left', M(SURPLUS)) + '<small>' + f('of {0}', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('{0} left', M(CARRY)) + '<small>' + 'scholarships, next year' + '</small>');
          side(a, 'Ask funders for', ['Full cost recovery: a fair share of core costs.', 'Some multi-year, unrestricted support.']);
          st.text(a, 't1', K.tile('Reserves', M(END), f('{0} months', MONTHS)));
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'restricted-funds': {
        facts: [['Restricted fund', 'Money the giver limited to a purpose or a time; it must be used that way.'],
          ['Unrestricted fund', 'Money the organisation may use for any activity within its mission.'],
          ['Core costs (overhead)', 'Shared costs no single programme owns: rent, finance, IT, governance, fundraising.'],
          ['Full cost recovery', 'Pricing a project to include its fair share of core costs.'],
          ['Reserves policy', 'A board decision on how many months of spending to hold in free reserves, and why.']],
        pitfalls: ['Counting restricted money that is not yet spent as reserves.',
          'Accepting grants that pay no overhead, so each new project makes the core poorer.',
          'Mixing funds in one bank line with no fund codes, so nobody can show where a donor’s money went.'],
        uses: ['Budgeting: which fund pays each cost line.', 'Grant reporting: spend by fund against the agreed budget.',
          'Board finance reports: free reserves in months.'],
        interview: [{ q: 'A charity has ¥100M in the bank but says it is short of money. How can that be?',
          a: 'Most of it may be restricted: tied to projects or to future years. Only unrestricted, uncommitted money can pay core costs or absorb a shock, so free reserves can be small even when the bank balance is big.' }]
      }
    });
  })();

  /* ======================= 3. Programme design and theory of change ======================= */
  (function () {
    var st = K.stage('tnonprofits-c3-');
    var I = st.I;
    var nt = K.notes('theory-of-change', [
      ['h1', '# Theory of Change'],
      ['prob', 'Start from the problem and the change you want'],
      ['', ''],
      ['h2', '# The chain'],
      ['imp', 'Impact: the long-term change in people’s lives'],
      ['out', 'Outcomes: what changes for the people you serve'],
      ['op', 'Outputs: what you deliver, counted'],
      ['act', 'Activities: what you do'],
      ['inp', 'Inputs: money, people, places'],
      ['', ''],
      ['h3', '# Read it forward'],
      ['ift', 'If we do this, then that will happen, because…'],
      ['asm', 'Each “because” is an assumption: test it'],
      ['', ''],
      ['h4', '# Indicators'],
      ['ind', 'One measure per box, chosen before you start'],
      ['', ''],
      ['take', '→ Design backwards, deliver forwards']
    ]);
    var KIDS = 120, PER_WEEK = 2, WEEKS = 38, SESS = KIDS * PER_WEEK * WEEKS, BUDGET = 15000000, PER_KID = BUDGET / KIDS;
    if (SESS !== 9120 || PER_KID !== 125000) throw new Error('theory-of-change: data');
    /* left to right: [box, content, tone, indicator] */
    var BOX = [
      ['Inputs', f('{0} · 40 volunteer tutors · 3 staff', M(BUDGET)), 'gray', 'Budget spent'],
      ['Activities', 'Tutoring twice a week, with a hot meal', 'blue', 'Sessions held'],
      ['Outputs', f('{0} children · {1} sessions', KIDS, K.n(SESS)), 'amber', 'Attendance rate'],
      ['Outcomes', 'Better maths scores, steadier school attendance', 'green', 'Test scores'],
      ['Impact', 'More children finish high school', 'purple', 'Graduation rate']
    ];
    var ASM = ['Tutors stay all year', 'Children come regularly', 'Sessions match school work', 'Better grades keep them in school'];
    var BX = function (k) { return 16 + k * 158; }, BW = 140, BY = 120;
    var boxes = function (from) { return range(5).filter(function (k) { return k >= from; }).map(function (k) { return 'b' + k; }).join(' '); };
    var wires = range(4).map(function (k) { return 'w' + k; }).join(' ');
    var asms = range(4).map(function (k) { return 'a' + k; }).join(' ');
    var inds = range(5).map(function (k) { return 'i' + k; }).join(' ');
    S.push(K.lesson({
      level: 'core', id: 'theory-of-change', title: 'Programme Design and Theory of Change', pillar: 'Programmes',
      tag: 'A <b>theory of change</b> links what you do to the change you want, and names the assumptions in between.',
      nt: nt, st: st,
      html:
        LL.svg(range(4).map(function (k) { return st.W('w' + k, 'M ' + (BX(k) + BW + 1) + ' 170 L ' + (BX(k + 1) - 3) + ' 170', {}); }).join('')) +
        I('prob', 16, 34, '<b>Problem:</b> children from low-income families fall behind in maths and leave school early.', { w: 768, cls: 'tnonprofits-tag gray' }) +
        BOX.map(function (b, k) {
          return I('b' + k, BX(k), BY, K.node(b[0], b[1]), { w: BW, h: 100, cls: 'tnonprofits-node ' + b[2] }) +
            I('i' + k, BX(k), 330, '📏 ' + b[3], { w: BW, cls: 'tnonprofits-tag ' + b[2] });
        }).join('') +
        ASM.map(function (t, k) { return I('a' + k, BX(k) + 74, 244, '? ' + t, { w: 150, cls: 'tnonprofits-tag amber' }); }).join('') +
        I('dir', 16, 86, '', { w: 768, cls: 'tnonprofits-cap' }) +
        K.moral(st, 'Design backwards, deliver forwards'),
      reset: function (a) {
        st.mark(a, boxes(0), '', 'tnonprofits-on');
        st.text(a, 'dir', '← designed from the right');
      },
      steps: [
        { l: ['h1', 'prob'], on: 'prob', say: 'Komorebi wants to help children who fall behind in maths. A good programme starts from the <b>problem</b>, not from an activity it likes.' },
        { l: ['h2', 'imp'], on: 'prob dir ' + boxes(4), say: 'Start at the far end: the <b>impact</b>, the long-term change. Here, more children finish high school.', set: function (a) { st.mark(a, boxes(0), 'b4', 'tnonprofits-on'); } },
        { l: ['out'], on: 'prob dir ' + boxes(3), say: '<b>Outcomes</b> are what changes for the children within the programme: better maths scores and steadier attendance.', set: function (a) { st.mark(a, boxes(0), 'b3', 'tnonprofits-on'); } },
        { l: ['op'], on: 'prob dir ' + boxes(2), say: f('<b>Outputs</b> are what you deliver, counted: {0} children × {1} sessions a week × {2} weeks = {3} sessions.', KIDS, PER_WEEK, WEEKS, K.n(SESS)), set: function (a) { st.mark(a, boxes(0), 'b2', 'tnonprofits-on'); }, wait: 4200 },
        { l: ['act'], on: 'prob dir ' + boxes(1), say: '<b>Activities</b> are what the team does: tutoring twice a week, with a hot meal so hungry children can focus.', set: function (a) { st.mark(a, boxes(0), 'b1', 'tnonprofits-on'); } },
        { l: ['inp'], on: 'prob dir ' + boxes(0), say: f('<b>Inputs</b> are the resources: {0}, 40 volunteer tutors and 3 staff. That is {1} per child per year.', M(BUDGET), K.yen(PER_KID)), set: function (a) { st.mark(a, boxes(0), 'b0', 'tnonprofits-on'); } },
        { l: ['h3', 'ift'], on: 'prob dir ' + boxes(0) + ' ' + wires, say: 'Now read it forward as a chain of <b>if… then</b>: if we tutor, then children attend; if they attend, then scores rise…', set: function (a) {
          st.text(a, 'dir', 'delivered from the left →');
        } },
        { l: ['asm'], on: 'prob dir ' + boxes(0) + ' ' + wires + ' ' + asms, say: 'Every arrow hides an <b>assumption</b>. If children do not come regularly, nothing after that arrow happens.', set: function (a) {
          st.text(a, 'dir', 'delivered from the left →'); a.flash(st.id('a1'));
        }, wait: 4200 },
        { l: ['h4', 'ind'], on: 'prob dir ' + boxes(0) + ' ' + wires + ' ' + asms + ' ' + inds, say: 'Pick one <b>indicator</b> per box before you start, so you can see early which link breaks.', set: function (a) {
          st.text(a, 'dir', 'delivered from the left →');
        } },
        { l: ['take'], on: 'prob dir ' + boxes(0) + ' ' + wires + ' ' + asms + ' ' + inds + ' moral', say: 'Design <b>backwards</b> from the change you want; deliver <b>forwards</b>, testing each assumption.', set: function (a) {
          st.text(a, 'dir', 'delivered from the left →');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'theory-of-change': {
        facts: [['Theory of change', 'A map from activities to long-term change, with the assumptions written down.'],
          ['Logic model / logframe', 'A table version: inputs, activities, outputs, outcomes, impact, with indicators and assumptions.'],
          ['Output', 'What you deliver and can count: sessions, meals, people trained.'],
          ['Outcome', 'A change in the people served: skills, behaviour, situation.'],
          ['Assumption', 'Something that must be true for one step to lead to the next.']],
        pitfalls: ['Starting from a favourite activity and drawing arrows to a big goal afterwards.',
          'Writing outcomes that are really outputs (“120 children attended”).',
          'Leaving assumptions unwritten, so nobody checks the weakest link.'],
        uses: ['Grant applications ask for it.', 'Choosing what to measure in a new programme.',
          'Programme reviews: which assumption failed when results disappoint.'],
        interview: [{ q: 'What is the difference between an output and an outcome?',
          a: 'An output is what the programme delivers (9,120 tutoring sessions). An outcome is what changes for the people served because of it (higher maths scores). Funders increasingly pay for outcomes, so the difference matters.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
