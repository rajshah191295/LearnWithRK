/* Sports & Fitness Business track: Foundations lessons (level 'core'): where a club's money comes from,
 * how a league shares its media money, and how a gym makes money. Also defines the small stage kit
 * (window.TSPORTSBUSI) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, leagues, companies and figures are fictional examples. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    /* text with {0} {1} … holes, so a translation can move the numbers: f('Profit {0}', m(160)) */
    f: function (t) { var args = arguments; return String(t).replace(/\{(\d+)\}/g, function (_, i) { return args[+i + 1]; }); },
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    /* millions of yen: 1200 -> ¥1,200M ; decimals allowed with d */
    m: function (n, d) { return (n < 0 ? '−' : '') + '¥' + (d ? Math.abs(n).toFixed(d) : group(n)) + 'M'; },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    keys: function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tsportsbusi-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    jp: function (j, r, e) {
      return '<span class="tsportsbusi-jp">' + j + '</span> <span class="tsportsbusi-ro">' + r + '</span>' + (e ? ' <span class="tsportsbusi-en">· ' + e + '</span>' : '');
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
            if (i < 0 || !arguments[k]) throw new Error('sports-business ' + name + ': no notes line ' + arguments[k]);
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
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('sports-business ' + pre + ': unknown key ' + k); });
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
        },
        /* the right-hand explanation card (key 'side') */
        side: function (a, title, lines) {
          a.text(ids('side'), '<div class="hd">' + title + '</div>' + lines.map(function (l) { return K.li(l); }).join(''));
        }
      };
      return st;
    }
  };
  window.TSPORTSBUSI = K;

  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. Where a club's money comes from ======================= */
  (function () {
    var st = K.stage('tsportsbusi-c1-');
    var I = st.I;
    var nt = K.notes('club-revenue', [
      ['h1', '# Where a Club’s Money Comes From'],
      ['four', 'Four big streams, one season (¥M = millions of yen)'],
      ['', ''],
      ['h2', '# The four streams'],
      ['media', '1. Media rights: league share + own content'],
      ['match', '2. Matchday: tickets, food, hospitality'],
      ['match2', '   home matches × fans × average ticket price'],
      ['spon', '3. Sponsorship: shirt, stadium, partners'],
      ['merch', '4. Merchandise: shirts and goods (product cost!)'],
      ['', ''],
      ['h3', '# Where it goes'],
      ['wages', 'Player and staff wages: the biggest cost'],
      ['ratio', 'Wage ratio = wages ÷ revenue'],
      ['profit', 'Profit = revenue − all costs'],
      ['', ''],
      ['h4', '# Kawasemi FC (fictional)'],
      ['kfc', 'Revenue ¥4,000M · wages ¥2,400M · profit ¥160M'],
      ['', ''],
      ['take', '→ Balance the streams; watch the wage ratio']
    ]);
    var at = nt.at;
    /* the four streams, ¥M: [name, value, tone] */
    var R = [['Media rights', 1200, 'blue'], ['Matchday', 1000, 'green'], ['Sponsorship', 1400, 'purple'], ['Merchandise', 400, 'amber']];
    var REV = sum(R.map(function (r) { return r[1]; }));
    /* matchday detail */
    var GAMES = 20, FANS = 12500, TICKET = 2800;
    var TICKETS_M = GAMES * FANS * TICKET / 1e6, FOOD_M = R[1][1] - TICKETS_M;
    /* costs, ¥M */
    var WAGES = 2400, OPS = 800, MERCH_COST = 240, ADMIN = 400;
    var OTHER = OPS + MERCH_COST + ADMIN, PROFIT = REV - WAGES - OTHER;
    /* what-if: +10% fans, food grows with fans too */
    var EXTRA = R[1][1] * 0.1, NEW_PROFIT = PROFIT + EXTRA;
    if (REV !== 4000 || TICKETS_M !== 700 || FOOD_M !== 300 || OTHER !== 1440 || PROFIT !== 160 ||
      WAGES / REV !== 0.6 || EXTRA !== 100 || NEW_PROFIT !== 260 || R[3][1] - MERCH_COST !== 160) throw new Error('club-revenue: data');
    var BX = 172, BY = 70, DY = 58, SC = 0.28;
    var labels = keys('l', 4), bars = keys('b', 4);
    var upto = function (n) { return labels + ' ' + range(n + 1).map(function (k) { return 'b' + k; }).join(' '); };
    /* 100% stack */
    var SW = 392, segX = [], acc = 0;
    R.forEach(function (r) { segX.push(BX + Math.round(acc * SW / REV)); acc += r[1]; });
    var segW = R.map(function (r, k) { return (k < 3 ? segX[k + 1] : BX + SW) - segX[k]; });
    var segs = keys('s', 4) + ' stl';
    var tiles = 't0 t1 t2';
    var tiles3 = function (a, profit, note) {
      st.text(a, 't2', K.tile('Profit', m(profit), note));
    };
    S.push({
      level: 'core', id: 'club-revenue', title: 'Where a Club’s Money Comes From', pillar: 'Business', file: 'club-revenue.md',
      tag: 'A club earns from <b>media rights, matchday, sponsorship and merchandise</b>, and spends most of it on wages.',
      code: nt.code,
      html:
        I('cap', 24, 26, 'Kawasemi FC · one season (fictional)', { w: 560, cls: 'tsportsbusi-cap' }) +
        R.map(function (r, k) {
          return I('l' + k, 24, BY + k * DY, r[0], { w: 140, h: 42, cls: 'tsportsbusi-blab' }) +
            I('b' + k, BX, BY + k * DY, K.f('<span>{0}</span>', m(r[1])), { w: Math.round(r[1] * SC), h: 42, cls: 'tsportsbusi-bar ' + r[2] });
        }).join('') +
        I('stl', 24, 310, K.node('Revenue', m(REV)), { w: 140, h: 48, cls: 'tsportsbusi-blab tsportsbusi-two' }) +
        R.map(function (r, k) {
          return I('s' + k, segX[k], 310, '<b>' + pct(r[1] / REV) + '</b>', { w: segW[k], h: 48, cls: 'tsportsbusi-seg ' + r[2] });
        }).join('') +
        I('t0', 24, 302, K.tile('Wages', m(WAGES), K.f('{0} of revenue', pct(WAGES / REV))), { w: 176, cls: 'tsportsbusi-tile red' }) +
        I('t1', 212, 302, K.tile('Other costs', m(OTHER), 'matchday, goods, office'), { w: 176, cls: 'tsportsbusi-tile amber' }) +
        I('t2', 400, 302, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Four streams in, wages out: balance and control decide profit</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'four'), say: 'A professional club earns money from <b>four big streams</b>. Let’s follow one season at Kawasemi FC, a fictional mid-size club.', run: function (a) {
          st.side(a, 'Four streams', ['Media rights, matchday, sponsorship, merchandise.', 'All figures in ¥M: millions of yen.']);
          st.paint(a, 'cap side ' + labels);
        }, wait: 3600 },
        { line: at('media'), say: K.f('<b>Media rights</b>: the league sells TV and streaming rights and shares the money; here {0}.', m(R[0][1])), run: function (a) {
          st.side(a, 'Media rights', ['Mostly a share of the league’s deal.', 'The club has little control over it.']);
          st.paint(a, 'cap side ' + upto(0));
        }, wait: 3600 },
        { line: at('match', 'match2'), say: K.f('<b>Matchday</b>: {0} home matches × {1} fans × {2} = {3} in tickets, plus {4} food and hospitality.', GAMES, K.n(FANS), yen(TICKET), m(TICKETS_M), m(FOOD_M)), run: function (a) {
          st.side(a, 'Matchday', [K.f('{0} × {1} × {2} = {3} tickets.', GAMES, K.n(FANS), yen(TICKET), m(TICKETS_M)), K.f('{0} food, drink and hospitality boxes.', m(FOOD_M))]);
          st.paint(a, 'cap side ' + upto(1));
        }, wait: 4200 },
        { line: at('spon'), say: K.f('<b>Sponsorship</b> is the biggest stream here: {0} from the shirt, stadium name and partner companies.', m(R[2][1])), run: function (a) {
          st.side(a, 'Sponsorship', ['Companies pay for visibility and for access to fans.', 'In Japan, local firms are often key partners.']);
          st.paint(a, 'cap side ' + upto(2));
        }, wait: 3600 },
        { line: at('merch'), say: K.f('<b>Merchandise</b> brings {0}, but products cost money to make: only {1} is left after product cost.', m(R[3][1]), m(R[3][1] - MERCH_COST)), run: function (a) {
          st.side(a, 'Merchandise', ['Shirts, scarves, goods, licences.', K.f('Product cost {0}: revenue is not margin.', m(MERCH_COST))]);
          st.paint(a, 'cap side ' + upto(3));
        }, wait: 3800 },
        { line: at('four'), say: K.f('Together: <b>{0}</b>. No single stream is more than {1}, a healthy balance.', m(REV), pct(R[2][1] / REV)), run: function (a) {
          st.side(a, 'Revenue mix', ['Too much from one stream is a risk.', 'A lost sponsor or a bad TV deal hurts less.']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + segs);
        }, wait: 3800 },
        { line: at('h3', 'wages', 'ratio'), say: K.f('<b>Wages</b> take {0}: a wage ratio of {1}. Other costs take {2}.', m(WAGES), pct(WAGES / REV), m(OTHER)), run: function (a) {
          tiles3(a, PROFIT, pct(PROFIT / REV) + ' of revenue');
          st.side(a, 'Wage ratio', ['Wages ÷ revenue.', 'Clubs chase results with wages; above about 70% gets risky.']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + tiles);
        }, wait: 4000 },
        { line: at('profit', 'h4', 'kfc'), say: K.f('Only <b>{0}</b> is left: {1}. If 10% more fans come, matchday adds about {2} and profit becomes {3}.', m(PROFIT), pct(PROFIT / REV), m(EXTRA), m(NEW_PROFIT)), run: function (a) {
          tiles3(a, NEW_PROFIT, 'with +10% fans (was ' + m(PROFIT) + ')');
          st.side(a, 'Small levers', ['Wages stay the same when more fans come.', 'So extra fans drop almost straight to profit.']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + tiles);
          a.flash(st.id('t2'));
        }, wait: 4400 },
        { line: at('take'), say: 'A club is a <b>balance</b>: several revenue streams in, a big wage bill out, and a thin profit in between.', run: function (a) {
          tiles3(a, PROFIT, pct(PROFIT / REV) + ' of revenue');
          st.side(a, 'Takeaway', ['Grow the streams the club controls.', 'Keep wages in line with revenue.']);
          st.paint(a, 'cap side ' + upto(3) + ' ' + tiles + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'club-revenue': {
        facts: [['Media rights (放映権 hōeiken)', 'Money from TV and streaming partners, usually sold by the league and shared with clubs.'],
          ['Matchday revenue (入場料収入)', 'Tickets, food and drink, hospitality boxes and parking on match days.'],
          ['Sponsorship (スポンサー収入)', 'Payments from companies for shirt, stadium and partner rights.'],
          ['Wage ratio', 'Player and staff wages ÷ revenue; the key cost signal for a club.']],
        pitfalls: ['Treating merchandise revenue as profit: shirts must be designed, made and shipped.',
          'Spending future media money today: a lower next deal or relegation can cut it sharply.',
          'Relying on one big sponsor: if it leaves, a large part of revenue goes with it.'],
        uses: ['Building a club budget for the next season.', 'Explaining to a sponsor what its money supports.',
          'Comparing clubs by revenue mix and wage ratio.'],
        interview: [{ q: 'A club earns ¥4,000M and pays ¥2,400M in wages. Is that healthy?',
          a: 'A 60% wage ratio leaves room for other costs and a small profit. I would also check the revenue mix (no single stream too big) and how much of the media money depends on staying in the league.' }]
      }
    });
  })();

  /* ======================= 2. How a league shares the money ======================= */
  (function () {
    var st = K.stage('tsportsbusi-c2-');
    var I = st.I, W = st.W;
    var nt = K.notes('league-money', [
      ['h1', '# How a League Shares the Money'],
      ['chain', 'Clubs → league → media partners → fans'],
      ['spon', 'Sponsors pay both the league and the clubs'],
      ['', ''],
      ['h2', '# Central selling'],
      ['central', 'The league sells all clubs’ media rights as one package'],
      ['deal', 'Hoshi League (fictional): ¥10,000M per season'],
      ['cost', 'League keeps ¥1,200M: referees, youth, digital'],
      ['', ''],
      ['h3', '# The pool: ¥8,800M for 10 clubs'],
      ['equal', '50% equal share: ¥440M each'],
      ['merit', '25% merit: by final league position'],
      ['bcast', '25% popularity: live TV picks and fan numbers'],
      ['', ''],
      ['h4', '# Why share?'],
      ['balance', 'Competitive balance: close matches sell'],
      ['', ''],
      ['take', '→ Top club ¥1,140M, bottom club ¥600M']
    ]);
    var at = nt.at;
    var DEAL = 10000, LEAGUE_COST = 1200, POOL = DEAL - LEAGUE_COST, CLUBS = 10;
    var EQ = POOL * 0.5 / CLUBS, MERIT_POOL = POOL * 0.25, BC_POOL = POOL * 0.25;
    /* merit: weights 10..1 by final position */
    var WTS = range(CLUBS).map(function (k) { return CLUBS - k; });
    var PER_PT = MERIT_POOL / sum(WTS);
    var MERIT = WTS.map(function (w) { return w * PER_PT; });
    /* popularity share, by final position (the 9th-placed club is a big, popular club in a bad season) */
    var BC = [300, 280, 260, 240, 220, 200, 190, 180, 210, 120];
    var TOT = range(CLUBS).map(function (k) { return EQ + MERIT[k] + BC[k]; });
    if (POOL !== 8800 || EQ !== 440 || PER_PT !== 40 || sum(BC) !== BC_POOL || TOT[0] !== 1140 || TOT[9] !== 600 ||
      Math.round(TOT[0] / TOT[9] * 10) !== 19 || TOT[8] !== 730) throw new Error('league-money: data');
    /* value chain nodes */
    var N = [['Clubs', 'players, matches', 'green', 24, 70], ['League', 'rules, fixtures, rights', 'blue', 214, 70],
      ['Media partners', 'TV, streaming', 'purple', 404, 70], ['Fans', 'watch, subscribe', 'amber', 214, 222], ['Sponsors', 'brands, local firms', 'gray', 404, 222]];
    var NW = 160, NH = 62;
    var cx = function (k) { return N[k][3] + NW / 2; };
    var nodes = keys('n', 5);
    var paths = [
      'M ' + (N[0][3] + NW) + ' 101 L ' + (N[1][3] - 4) + ' 101',            /* clubs -> league : rights */
      'M ' + (N[1][3] + NW) + ' 101 L ' + (N[2][3] - 4) + ' 101',            /* league -> media : package */
      'M ' + cx(2) + ' ' + (70 + NH) + ' L ' + (cx(3) + 40) + ' ' + (222 - 4), /* media -> fans */
      'M ' + (N[4][3]) + ' 240 L ' + (N[1][3] + NW - 20) + ' ' + (70 + NH + 4),  /* sponsors -> league */
      'M ' + (N[4][3]) + ' 262 C 150 300 80 220 ' + cx(0) + ' ' + (70 + NH + 4)  /* sponsors -> clubs */
    ];
    var wires = keys('w', 5);
    /* columns */
    var CX0 = 34, CDX = 56, CW = 40, BASE = 352, SC = 0.2;
    var colKeys = function (part) { return range(CLUBS).map(function (k) { return part + k; }).join(' '); };
    var EQK = colKeys('e'), MEK = colKeys('m'), BCK = colKeys('p'), POSK = colKeys('x'), TOTK = colKeys('v');
    var colHtml = range(CLUBS).map(function (k) {
      var x = CX0 + k * CDX, he = Math.round(EQ * SC), hm = Math.round(MERIT[k] * SC), hb = Math.round(BC[k] * SC);
      return I('e' + k, x, BASE - he, '', { w: CW, h: he, cls: 'tsportsbusi-col blue' }) +
        I('m' + k, x, BASE - he - hm, '', { w: CW, h: hm, cls: 'tsportsbusi-col green' }) +
        I('p' + k, x, BASE - he - hm - hb, '', { w: CW, h: hb, cls: 'tsportsbusi-col purple' }) +
        I('v' + k, x - 10, BASE - he - hm - hb - 20, K.n(TOT[k]), { w: CW + 20, cls: 'tsportsbusi-val' }) +
        I('x' + k, x - 6, BASE + 6, '#' + (k + 1), { w: CW + 12, cls: 'tsportsbusi-xl' });
    }).join('');
    var eqVal = range(CLUBS).map(function (k) {
      return I('q' + k, CX0 + k * CDX - 10, BASE - Math.round(EQ * SC) - 20, K.n(EQ), { w: CW + 20, cls: 'tsportsbusi-val' });
    }).join('');
    var EQV = colKeys('q');
    var mVal = range(CLUBS).map(function (k) {
      return I('r' + k, CX0 + k * CDX - 10, BASE - Math.round((EQ + MERIT[k]) * SC) - 20, K.n(EQ + MERIT[k]), { w: CW + 20, cls: 'tsportsbusi-val' });
    }).join('');
    var MV = colKeys('r');
    var legend = 'lg0 lg1 lg2';
    S.push({
      level: 'core', id: 'league-money', title: 'How a League Shares the Money', pillar: 'Value chain', file: 'league-money.md',
      tag: 'The league sells media rights <b>centrally</b> and shares the money, so that matches stay close and worth watching.',
      code: nt.code,
      html:
        svg(paths.map(function (d, k) { return W('w' + k, d, { marker: 'm-arrow' }); }).join('')) +
        N.map(function (s, k) { return I('n' + k, s[3], s[4], K.node(s[0], s[1]), { w: NW, h: NH, cls: 'tsportsbusi-node ' + s[2] }); }).join('') +
        I('f0', 170, 58, 'rights', { w: 80, cls: 'tsportsbusi-flow' }) +
        I('f1', 352, 58, '¥ rights fee', { w: 112, cls: 'tsportsbusi-flow' }) +
        I('f2', 456, 160, '¥ subscriptions', { w: 130, cls: 'tsportsbusi-flow' }) +
        I('deal', 24, 316, K.tile('Media deal · per season', m(DEAL), K.f('league keeps {0} to run the league', m(LEAGUE_COST))), { w: 360, cls: 'tsportsbusi-tile blue' }) +
        I('cap', 24, 30, 'Hoshi League · media money per club, ¥M (fictional)', { w: 560, cls: 'tsportsbusi-cap' }) +
        colHtml + eqVal + mVal +
        I('lg0', 24, 392, '<i class="blue"></i>Equal', { w: 120, cls: 'tsportsbusi-lg' }) +
        I('lg1', 150, 392, '<i class="green"></i>Merit', { w: 120, cls: 'tsportsbusi-lg' }) +
        I('lg2', 276, 392, '<i class="purple"></i>Popularity', { w: 160, cls: 'tsportsbusi-lg' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 400, '<span>Share enough to keep it close, reward enough to keep it hungry</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'chain'), say: 'Sport has a <b>value chain</b>: clubs make the matches, the league packages them, media partners bring them to fans.', run: function (a) {
          st.side(a, 'Value chain', ['Clubs: players and matches.', 'League: rules, fixtures and the rights.', 'Media: TV and streaming.']);
          st.paint(a, nodes + ' side w0 w1 w2');
        }, wait: 3800 },
        { line: at('spon'), say: 'Money flows the other way: fans pay subscriptions, media partners pay a <b>rights fee</b>, sponsors pay the league and the clubs.', run: function (a) {
          st.side(a, 'Money flows back', ['Fans → media: subscriptions.', 'Media → league: the rights fee.', 'Sponsors → league and clubs.']);
          st.paint(a, nodes + ' side ' + wires + ' f0 f1 f2');
        }, wait: 4000 },
        { line: at('h2', 'central', 'deal'), say: K.f('<b>Central selling</b>: the league sells every club’s matches as one package, here {0} per season.', m(DEAL)), run: function (a) {
          st.side(a, 'Central selling', ['One package of all matches is worth more than ten small deals.', 'Small clubs could not sell alone.']);
          st.paint(a, nodes + ' side ' + wires + ' f0 f1 f2 deal');
          a.flash(st.id('n1'));
        }, wait: 4000 },
        { line: at('cost', 'h3'), say: K.f('The league keeps {0} to run itself. The remaining <b>{1}</b> goes to the {2} clubs.', m(LEAGUE_COST), m(POOL), CLUBS), run: function (a) {
          st.side(a, 'Running the league', ['Referees, youth programmes, digital, marketing.', K.f('Pool for clubs: {0}.', m(POOL))]);
          st.paint(a, nodes + ' side ' + wires + ' f0 f1 f2 deal');
        }, wait: 3800 },
        { line: at('equal'), say: K.f('Half the pool is an <b>equal share</b>: {0} for every club, from champion to last place.', m(EQ)), run: function (a) {
          st.side(a, 'Equal share', ['50% of the pool.', K.f('Every club gets {0}.', m(EQ))]);
          st.paint(a, 'cap side ' + EQK + ' ' + EQV + ' ' + POSK + ' lg0');
        }, wait: 3600 },
        { line: at('merit'), say: K.f('A quarter is <b>merit money</b> by final position: {0} per place point, from {1} for 1st to {2} for 10th.', m(PER_PT), m(MERIT[0]), m(MERIT[9])), run: function (a) {
          st.side(a, 'Merit', ['25% of the pool.', K.f('1st: 10 points × {0}. 10th: 1 point.', m(PER_PT))]);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + MV + ' ' + POSK + ' lg0 lg1');
        }, wait: 4000 },
        { line: at('bcast'), say: K.f('The last quarter follows <b>popularity</b>: live TV picks and fan numbers. The 9th club is big and popular, so it gets {0}.', m(BC[8])), run: function (a) {
          st.side(a, 'Popularity', ['25% of the pool.', 'Rewards clubs that bring viewers.', 'Club #9: a big club in a bad season.']);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + BCK + ' ' + TOTK + ' ' + POSK + ' ' + legend);
          a.flash(st.id('p8'));
        }, wait: 4200 },
        { line: at('h4', 'balance', 'take'), say: K.f('The champion gets {0}, last place {1}: only about <b>{2}×</b>. Sharing keeps the league <b>competitive</b>.', m(TOT[0]), m(TOT[9]), (TOT[0] / TOT[9]).toFixed(1)), run: function (a) {
          st.side(a, 'Competitive balance', ['Fans watch when results are uncertain.', 'Too equal: no reward for winning. Too unequal: same champion every year.']);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + BCK + ' ' + TOTK + ' ' + POSK + ' ' + legend);
          a.flash(st.ids('v0 v9'));
        }, wait: 4400 },
        { line: at('take'), say: 'A league is a <b>partnership of rivals</b>: they compete on the pitch and cooperate on the business.', run: function (a) {
          st.side(a, 'Takeaway', ['The sharing formula is a design choice.', 'It shapes how strong small clubs can become.']);
          st.paint(a, 'cap side ' + EQK + ' ' + MEK + ' ' + BCK + ' ' + TOTK + ' ' + POSK + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'league-money': {
        facts: [['Central selling', 'The league sells all clubs’ media rights together and shares the money by a formula.'],
          ['Equal share', 'The same amount for every club; protects small clubs.'],
          ['Merit payment', 'Money by final position; rewards winning.'],
          ['Competitive balance', 'How evenly matched clubs are; uncertain results keep fans watching.']],
        pitfalls: ['Thinking the biggest club would earn more by selling alone: without rivals there are no matches to sell.',
          'Ignoring relegation: a club that drops to a lower league loses most of this money at once.',
          'Planning on next season’s merit money before the season is played.'],
        uses: ['League board meetings that set the sharing formula.', 'Club budgets: equal share is the safe base, merit is the upside.',
          'Broadcaster negotiations: the league sells a full season of matches.'],
        interview: [{ q: 'Why do many leagues pay half their media money equally?',
          a: 'To keep competitive balance. If money followed only results, the richest clubs would buy the best players and win every year, and the product would lose value for everyone, including the rich clubs.' }]
      }
    });
    function svg(inner) { return LL.svg(inner); }
  })();

  /* ======================= 3. How a gym makes money ======================= */
  (function () {
    var st = K.stage('tsportsbusi-c3-');
    var I = st.I, W = st.W;
    var nt = K.notes('gym-model', [
      ['h1', '# How a Gym Makes Money'],
      ['model', 'Membership model: a fixed fee every month'],
      ['', ''],
      ['h2', '# Revenue per member (ARPU)'],
      ['fee', 'Monthly fee ¥8,000 (example price)'],
      ['extra', '+ extras ¥1,000: personal training, drinks, goods'],
      ['', ''],
      ['h3', '# Costs'],
      ['fixed', 'Fixed: rent, staff, machines, power: ¥10.2M a month'],
      ['var', 'Variable: ¥500 per member (towels, card fees)'],
      ['', ''],
      ['h4', '# Break-even'],
      ['be', 'Members needed = fixed ÷ (ARPU − variable)'],
      ['be2', '¥10.2M ÷ ¥8,500 = 1,200 members'],
      ['', ''],
      ['h5', '# Kumo Fit (fictional): 1,500 members'],
      ['kumo', 'Profit ¥2.55M a month; each extra member +¥8,500'],
      ['', ''],
      ['take', '→ High fixed costs: fill the gym, keep the members']
    ]);
    var at = nt.at;
    var FEE = 8000, EXTRA = 1000, ARPU = FEE + EXTRA, VAR = 500, CONTRIB = ARPU - VAR;
    /* fixed costs, ¥ per month: [name, value, tone] */
    var FX = [['Rent', 3600000, 'amber'], ['Staff', 3000000, 'red'], ['Machines (lease)', 1400000, 'blue'], ['Power, water', 1000000, 'gray'], ['Marketing, other', 1200000, 'purple']];
    var FIXED = sum(FX.map(function (f) { return f[1]; }));
    var BE = FIXED / CONTRIB, MEMBERS = 1500;
    var REV = MEMBERS * ARPU, PROFIT = REV - MEMBERS * VAR - FIXED;
    if (FIXED !== 10200000 || CONTRIB !== 8500 || BE !== 1200 || REV !== 13500000 || PROFIT !== 2550000 || MEMBERS * FEE !== 12000000) throw new Error('gym-model: data');
    var mm = function (v) { return '¥' + (v / 1e6).toFixed(v % 100000 ? 2 : 1) + 'M'; };
    /* break-even chart: x = members 0..2000, y = ¥M 0..18 */
    var X0 = 64, Y0 = 340, XS = 0.25, YS = 14 / 1e6;
    var px = function (mem) { return X0 + mem * XS; }, py = function (v) { return Y0 - v * YS; };
    var cost = function (mem) { return FIXED + mem * VAR; };
    var P = function (x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); };
    var paths = {
      ax: 'M ' + P(X0, py(18e6)) + ' L ' + P(X0, Y0) + ' L ' + P(px(2000) + 10, Y0),
      fix: 'M ' + P(px(0), py(FIXED)) + ' L ' + P(px(2000), py(FIXED)),
      tc: 'M ' + P(px(0), py(cost(0))) + ' L ' + P(px(2000), py(cost(2000))),
      rv: 'M ' + P(px(0), py(0)) + ' L ' + P(px(2000), py(2000 * ARPU)),
      be: 'M ' + P(px(BE), py(BE * ARPU)) + ' L ' + P(px(BE), Y0),
      now: 'M ' + P(px(MEMBERS), py(MEMBERS * ARPU)) + ' L ' + P(px(MEMBERS), py(cost(MEMBERS)))
    };
    var wire = function (k, cls) { return W(k, paths[k], { cls: cls, marker: 'none' }); };
    var bars = keys('fl', 5) + ' ' + keys('fb', 5);
    var BX = 196, BY = 76, BDY = 46, BSC = 100 / 1e6;
    var chart = 'ax fix tc rv xl0 xl1 xl2 yl ylr ylc ylf';
    S.push({
      level: 'core', id: 'gym-model', title: 'How a Gym Makes Money', pillar: 'Fitness', file: 'gym-model.md',
      tag: 'A gym has <b>high fixed costs</b> and earns a steady monthly fee, so everything depends on how many members it keeps.',
      code: nt.code,
      html:
        LL.svg(wire('ax', 'tsportsbusi-axis-w') + wire('fix', 'tsportsbusi-w-amber dashed') + wire('tc', 'tsportsbusi-w-red') +
          wire('rv', 'tsportsbusi-w-green') + wire('be', 'tsportsbusi-w-gray dashed') + wire('now', 'tsportsbusi-w-purple')) +
        I('cap', 24, 26, 'Kumo Fit · one gym, one month (fictional, example prices)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('t0', 24, 70, K.tile('Members', K.n(MEMBERS)), { w: 170, cls: 'tsportsbusi-tile gray' }) +
        I('t1', 210, 70, K.tile('Monthly fee', yen(FEE), 'example price'), { w: 170, cls: 'tsportsbusi-tile blue' }) +
        I('t2', 396, 70, K.tile('Fees per month', mm(MEMBERS * FEE)), { w: 180, cls: 'tsportsbusi-tile green' }) +
        I('t3', 210, 176, K.tile('Extras per member', '+' + yen(EXTRA), 'training, drinks, goods'), { w: 170, cls: 'tsportsbusi-tile purple' }) +
        I('t4', 396, 176, K.tile('Revenue per month', mm(REV), K.f('ARPU {0}', yen(ARPU))), { w: 180, cls: 'tsportsbusi-tile green' }) +
        FX.map(function (f, k) {
          return I('fl' + k, 24, BY + k * BDY, f[0], { w: 164, h: 36, cls: 'tsportsbusi-blab' }) +
            I('fb' + k, BX, BY + k * BDY, K.f('<span>{0}</span>', mm(f[1])), { w: Math.round(f[1] * BSC), h: 36, cls: 'tsportsbusi-bar ' + f[2] });
        }).join('') +
        I('ft', 24, 318, K.tile('Fixed costs per month', mm(FIXED), 'paid even if nobody comes'), { w: 260, cls: 'tsportsbusi-tile amber' }) +
        I('vt', 300, 318, K.tile('Variable cost', K.f('{0} / member', yen(VAR)), 'towels, card fees, cleaning'), { w: 276, cls: 'tsportsbusi-tile gray' }) +
        I('xl0', px(0) - 20, Y0 + 6, '0', { w: 40, cls: 'tsportsbusi-xl' }) +
        I('xl1', px(1000) - 30, Y0 + 6, '1,000', { w: 60, cls: 'tsportsbusi-xl' }) +
        I('xl2', px(2000) - 30, Y0 + 6, '2,000 members', { w: 110, cls: 'tsportsbusi-xl' }) +
        I('yl', 4, py(18e6) - 8, '¥M', { w: 54, cls: 'tsportsbusi-xl' }) +
        I('ylr', px(2000) - 150, py(2000 * ARPU) + 4, 'revenue', { w: 120, cls: 'tsportsbusi-ln green' }) +
        I('ylc', px(2000) - 150, py(cost(2000)) - 22, 'total cost', { w: 120, cls: 'tsportsbusi-ln red' }) +
        I('ylf', px(2000) - 150, py(FIXED) + 6, 'fixed costs', { w: 120, cls: 'tsportsbusi-ln amber' }) +
        I('bel', px(BE) - 150, Y0 - 44, K.f('break-even {0}', K.n(BE)), { w: 140, cls: 'tsportsbusi-tag gray' }) +
        I('nowl', px(MEMBERS) + 8, py(MEMBERS * ARPU) - 4, K.f('profit {0}', mm(PROFIT)), { w: 130, cls: 'tsportsbusi-tag purple' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Fixed costs come every month: members pay for them</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'model'), say: 'A gym sells a <b>membership</b>: a fixed fee every month, whether the member comes daily or never.', run: function (a) {
          st.side(a, 'Membership model', ['Steady, predictable income.', 'Members who rarely come still pay.']);
          st.paint(a, 'cap side t0');
        }, wait: 3600 },
        { line: at('h2', 'fee'), say: K.f('{0} members × {1} = <b>{2}</b> in fees every month.', K.n(MEMBERS), yen(FEE), mm(MEMBERS * FEE)), run: function (a) {
          st.side(a, 'Fees', ['The core of revenue.', 'Prices here are example prices.']);
          st.paint(a, 'cap side t0 t1 t2');
        }, wait: 3600 },
        { line: at('extra'), say: K.f('Extras add {0} per member. Revenue per member (<b>ARPU</b>) is {1}, so {2} a month.', yen(EXTRA), yen(ARPU), mm(REV)), run: function (a) {
          st.side(a, 'ARPU', ['Average revenue per user: all revenue ÷ members.', 'Personal training is the biggest extra.']);
          st.paint(a, 'cap side t0 t1 t2 t3 t4');
        }, wait: 3800 },
        { line: at('h3', 'fixed'), say: K.f('Most costs are <b>fixed</b>: rent, staff, machine leases and power. Together {0} a month.', mm(FIXED)), run: function (a) {
          st.side(a, 'Fixed costs', ['They do not shrink when members leave.', 'Rent is the biggest one.']);
          st.paint(a, 'cap side ' + bars + ' ft');
        }, wait: 3800 },
        { line: at('var'), say: K.f('Only a small part is <b>variable</b>: about {0} per member for towels, card fees and cleaning.', yen(VAR)), run: function (a) {
          st.side(a, 'Variable cost', ['Grows with each member.', K.f('Each member adds {0} − {1} = {2}.', yen(ARPU), yen(VAR), yen(CONTRIB))]);
          st.paint(a, 'cap side ' + bars + ' ft vt');
        }, wait: 3800 },
        { line: at('h4', 'be', 'be2'), say: K.f('Each member contributes {0}. The gym needs <b>{1} members</b> just to cover its fixed costs.', yen(CONTRIB), K.n(BE)), run: function (a) {
          st.side(a, 'Break-even', [K.f('{0} ÷ {1} = {2} members.', mm(FIXED), yen(CONTRIB), K.n(BE)), 'Below it: a loss every month.']);
          st.paint(a, 'cap side ' + chart + ' be bel');
        }, wait: 4200 },
        { line: at('h5', 'kumo'), say: K.f('With {0} members, profit is <b>{1}</b> a month. Every member above break-even adds {2}.', K.n(MEMBERS), mm(PROFIT), yen(CONTRIB)), run: function (a) {
          st.side(a, 'Kumo Fit today', [K.f('{0} members above break-even.', K.n(MEMBERS - BE)), K.n(MEMBERS - BE) + ' × ' + yen(CONTRIB) + ' = ' + mm(PROFIT) + '.']);
          st.paint(a, 'cap side ' + chart + ' be bel now nowl');
        }, wait: 4200 },
        { line: at('be'), say: 'The other side: losing <b>300 members</b> takes the gym back to zero profit. Keeping members matters as much as winning them.', run: function (a) {
          st.side(a, 'Operating leverage', ['High fixed costs make profit swing fast.', 'Next level: churn, the rate members leave.']);
          st.paint(a, 'cap side ' + chart + ' be bel now nowl');
          a.flash(st.id('bel'));
        }, wait: 4200 },
        { line: at('take'), say: 'A gym is a <b>fixed-cost business</b>: profit comes from the members above break-even, and from keeping them.', run: function (a) {
          st.side(a, 'Takeaway', ['Know your break-even members.', 'Win members, then keep them.']);
          st.paint(a, 'cap side ' + chart + ' be bel now nowl moral');
        }, wait: 3800 }
      ]
    });
    if (MEMBERS - BE !== 300) throw new Error('gym-model: margin of safety');
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'gym-model': {
        facts: [['Membership (会員制)', 'Members pay a fixed monthly fee (月会費 tsuki kaihi) for access.'],
          ['ARPU', 'Average revenue per user: fees plus extras, per member per month.'],
          ['Contribution per member', 'ARPU minus variable cost; what each member adds towards fixed costs.'],
          ['Break-even members', 'Fixed costs ÷ contribution per member.']],
        pitfalls: ['Opening a gym with costs sized for full capacity but a slow start in members.',
          'Counting joining fees as steady income: they come once.',
          'Cutting the price to win members without checking the new break-even.'],
        uses: ['Choosing a new site: rent sets the break-even.', 'Pricing a new plan (off-peak, family, student).',
          'Monthly gym P&L reviews with the area manager.'],
        interview: [{ q: 'A gym has ¥10.2M fixed costs a month and earns ¥8,500 per member after variable costs. How many members does it need?',
          a: '¥10.2M ÷ ¥8,500 = 1,200 members to break even. Then I would ask how long the site takes to reach that, and how fast members leave.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
