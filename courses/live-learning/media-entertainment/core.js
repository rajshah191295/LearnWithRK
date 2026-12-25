/* Media & Entertainment track: Foundations lessons (level 'core').
 * How the industry makes money: five revenue models, the value chain and where a subscription fee goes,
 * and the per-user maths of subscription and ad-supported tiers.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared kit classes mde-, this level's ids mdc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. Five revenue models ======================= */
  /* Kumo Media (fictional), one year, ¥ million: [label, ¥m, tone] */
  var RV = [['Subscription', 4800, 'blue'], ['Advertising', 1200, 'amber'], ['Transactional', 300, 'green'],
    ['Licensing', 1500, 'purple'], ['Merchandise', 800, 'red']];
  var RV_SUBS = 400000, RV_PRICE = 1000;          /* subscribers, ¥ a month */
  var RV_IMP = 1200, RV_CPM = 1000;               /* million ad impressions, ¥ per 1,000 */
  var RV_TX = 600000, RV_TXP = 500;               /* rentals and purchases, average ¥ */
  var RV_LIC = [900, 600];                        /* overseas platform, domestic TV */
  var RV_MSALES = 10000, RV_RATE = 8;             /* licensees' wholesale sales ¥m, royalty % */
  var RV_TOT = sum(RV.map(function (r) { return r[1]; }));
  var rvPct = function (k) { return Math.round(100 * RV[k][1] / RV_TOT); };
  if (RV_SUBS * RV_PRICE * 12 / 1e6 !== RV[0][1] || RV_IMP * RV_CPM / 1000 !== RV[1][1] || RV_TX * RV_TXP / 1e6 !== RV[2][1] ||
    sum(RV_LIC) !== RV[3][1] || RV_MSALES * RV_RATE / 100 !== RV[4][1] || RV_TOT !== 8600 || rvPct(0) !== 56 ||
    rvPct(0) + rvPct(1) !== 70) throw new Error('me-revenue-models: data');
  var rv = notes('me-revenue-models', [
    ['h1', '# Five ways to earn from one story'],
    ['ip', 'Kumo Media owns one series: the IP'],
    ['b1', ''],
    ['sub', 'Subscription: subscribers × price × 12'],
    ['subv', f('{0} × ¥{1} × 12 = ¥{2}m', num(RV_SUBS), num(RV_PRICE), num(RV[0][1]))],
    ['ad', 'Advertising: impressions × CPM ÷ 1,000'],
    ['adv', f('{0}m × ¥{1} ÷ 1,000 = ¥{2}m', num(RV_IMP), num(RV_CPM), num(RV[1][1]))],
    ['tx', 'Transactional: rentals and purchases × price'],
    ['txv', f('{0} × ¥{1} = ¥{2}m', num(RV_TX), RV_TXP, RV[2][1])],
    ['lic', 'Licensing: fees from other platforms'],
    ['licv', f('overseas ¥{0}m + domestic TV ¥{1}m = ¥{2}m', RV_LIC[0], RV_LIC[1], num(RV[3][1]))],
    ['mer', 'Merchandise: licensees\' sales × royalty'],
    ['merv', f('¥{0}m × {1}% = ¥{2}m', num(RV_MSALES), RV_RATE, RV[4][1])],
    ['b2', ''],
    ['h2', '# The mix'],
    ['tot', f('Total ¥{0}m · subscription {1}%', num(RV_TOT), rvPct(0))],
    ['mix', 'Recurring money is steady; one-offs add peaks']
  ]);
  var RV_PX = 300 / 4800, RV_X = 150;
  var RV_LAB = ids('mdc-rv-l', 5), RV_BAR = ids('mdc-rv-r', 5), RV_CAP = ids('mdc-rv-c', 5);
  var RV_FORM = [f('{0} subscribers × ¥{1} a month × 12', num(RV_SUBS), num(RV_PRICE)), f('{0}m ad views × ¥{1} CPM ÷ 1,000', num(RV_IMP), num(RV_CPM)),
    f('{0} rentals or purchases × ¥{1}', num(RV_TX), RV_TXP), 'fees from an overseas platform and a TV channel',
    f('licensees\' sales ¥{0}m × {1}% royalty', num(RV_MSALES), RV_RATE)];
  var RV_TRAIT = ['recurring · you own the customer', 'free to watch · paid by attention', 'pay per title · peaks at release',
    'no customer contact · fixed fee', 'grows with fans · others make the goods'];
  var RV_ALL = RV_LAB.concat(RV_BAR, RV_CAP, ['mdc-rv-hub', 'mdc-rv-tot', 'mdc-rv-side', 'mdc-rv-moral']);
  /* mode 0: formulas, 1: share of total, 2: traits */
  var rvPaint = function (a, mode) {
    RV.forEach(function (r, k) {
      a.css('mdc-rv-r' + k, 'width', Math.max(44, Math.round(r[1] * RV_PX)) + 'px');
      a.text('mdc-rv-r' + k, '<span>' + num(r[1]) + (mode === 1 ? ' · ' + rvPct(k) + '%' : '') + '</span>');
      a.text('mdc-rv-c' + k, mode === 2 ? RV_TRAIT[k] : RV_FORM[k]);
    });
  };
  var rvRows = function (n) { return RV_LAB.slice(0, n).concat(RV_BAR.slice(0, n), RV_CAP.slice(0, n)).join(' '); };
  var rvStep = scene(rv, RV_ALL, [], 'mdc-rv-side');
  S.push({
    level: 'core', id: 'me-revenue-models', title: 'Five Ways to Earn from One Story', pillar: 'Business', file: 'revenue-models.md',
    tag: 'One series can earn through <b>subscriptions, ads, single sales, licences and merchandise</b>. Each meter behaves differently.',
    code: rv.code,
    html:
      I('mdc-rv-hub', 10, 12, '<b>Kumo Media</b><small>one series · five revenue meters · ¥ million a year</small>', { w: 470, h: 50, cls: 'mde-box purple hidden' }) +
      RV.map(function (r, k) {
        var y = 78 + k * 54;
        return I('mdc-rv-l' + k, 0, y, r[0], { w: RV_X - 6, h: 26, cls: 'mde-blab hidden' }) +
          I('mdc-rv-r' + k, RV_X, y, '', { w: 44, h: 26, cls: 'mde-bar ' + r[2] + ' hidden' }) +
          I('mdc-rv-c' + k, RV_X, y + 28, '', { w: 340, cls: 'mde-cap hidden' });
      }).join('') +
      I('mdc-rv-tot', 10, 354, f('Total ¥{0}m · {1}% comes from subscriptions and ads', num(RV_TOT), rvPct(0) + rvPct(1)), { w: 470, cls: 'mde-tag purple hidden' }) +
      side('mdc-rv-side') +
      moral('mdc-rv-moral', 'Do not sell a story once: earn from it in every format'),
    steps: [
      rvStep({ k: ['h1', 'ip'], say: 'Kumo Media owns one animated series. The <b>IP</b> (the story and its characters) can earn money in five quite different ways.',
        h: 'The IP is the asset', li: ['<b>IP</b> = intellectual property: the story, characters, music and artwork.', 'Each way of earning is a separate <b>meter</b> with its own maths.'],
        on: 'mdc-rv-hub', pre: function (a) { rvPaint(a, 0); }, wait: 3600 }),
      rvStep({ k: ['sub', 'subv'], say: f('<b>Subscription</b>: viewers pay a monthly fee for the whole catalogue. {0} × ¥{1} × 12 = <b>¥{2}m</b>.', num(RV_SUBS), num(RV_PRICE), num(RV[0][1])),
        h: 'Subscription (SVOD)', li: ['Paid every month, so revenue is <b>predictable</b>.', 'The risk is <b>churn</b>: subscribers cancel when there is nothing new to watch.'],
        on: 'mdc-rv-hub ' + rvRows(1), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r0'); } }),
      rvStep({ k: ['ad', 'adv'], say: f('<b>Advertising</b>: free to watch, and advertisers pay per thousand views (<b>CPM</b>). {0}m × ¥{1} ÷ 1,000 = <b>¥{2}m</b>.', num(RV_IMP), num(RV_CPM), num(RV[1][1])),
        h: 'Ad-supported (AVOD, TV)', li: ['The viewer pays with <b>attention</b>; the advertiser pays with money.', 'Revenue grows with hours watched and the price of each ad slot.'],
        on: 'mdc-rv-hub ' + rvRows(2), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r1'); } }),
      rvStep({ k: ['tx', 'txv'], say: f('<b>Transactional</b>: pay per title, to rent or to buy. {0} sales × ¥{1} = <b>¥{2}m</b>.', num(RV_TX), RV_TXP, RV[2][1]),
        h: 'Transactional (TVOD / EST)', li: ['<b>TVOD</b> = rent for a short time; <b>EST</b> = buy to keep (electronic sell-through).', 'Cinema tickets and disc sales are transactional too: money peaks at release.'],
        on: 'mdc-rv-hub ' + rvRows(3), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r2'); } }),
      rvStep({ k: ['lic', 'licv'], say: f('<b>Licensing</b>: other companies pay for the right to show the series. ¥{0}m from overseas plus ¥{1}m from a TV channel.', RV_LIC[0], RV_LIC[1]),
        h: 'Licensing (B2B)', li: ['A fixed fee for a <b>territory</b>, a <b>period</b> and a <b>type of media</b>.', 'Almost no extra cost, but the buyer owns the viewer relationship and the data.'],
        on: 'mdc-rv-hub ' + rvRows(4), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r3'); } }),
      rvStep({ k: ['mer', 'merv'], say: f('<b>Merchandise</b>: toy and goods makers pay a <b>royalty</b> on what they sell. ¥{0}m × {1}% = <b>¥{2}m</b>.', num(RV_MSALES), RV_RATE, RV[4][1]),
        h: 'Merchandise licensing', li: ['The licensee designs, makes and sells the goods and carries the stock risk.', 'The IP owner approves designs and earns a percentage of sales.'],
        on: 'mdc-rv-hub ' + rvRows(5), pre: function (a) { rvPaint(a, 0); }, fx: function (a) { a.flash('mdc-rv-r4'); } }),
      rvStep({ k: ['h2', 'tot'], say: f('Together: <b>¥{0}m</b>. Subscriptions are {1}% of it, but every meter is fed by the same story.', num(RV_TOT), rvPct(0)),
        h: 'The revenue mix', li: [f('Subscription {0}% · licensing {1}% · ads {2}%', rvPct(0), rvPct(3), rvPct(1)), 'A hit series lifts every meter at once; a flop hurts every meter too.'],
        on: 'mdc-rv-hub mdc-rv-tot ' + rvRows(5), pre: function (a) { rvPaint(a, 1); } }),
      rvStep({ k: ['mix'], say: 'The meters behave differently: some are <b>recurring</b>, some peak at release, some give you the customer, some do not.',
        h: 'Why the mix matters', li: ['Investors value <b>recurring</b> revenue most: it is easier to forecast.', 'Owning the <b>customer relationship</b> gives you data for marketing and recommendations.'],
        on: 'mdc-rv-hub mdc-rv-tot ' + rvRows(5), pre: function (a) { rvPaint(a, 2); }, wait: 4000 }),
      rvStep({ k: ['h1', 'mix'], say: 'This is why media companies build an IP once and then <b>exploit</b> it across every format and market.',
        h: 'In the industry', li: ['"Exploit" is the normal word: to earn from rights in each format.', 'Later lessons look at each meter: windows, committees, streaming and ads.'],
        on: 'mdc-rv-hub mdc-rv-tot mdc-rv-moral ' + rvRows(5), pre: function (a) { rvPaint(a, 2); }, wait: 4000 })
    ]
  });

  /* ======================= 2. The value chain ======================= */
  var VC = [['Create', 'writers, artists, studios', 'blue'], ['Finance', 'producers, investors', 'purple'], ['Own & package', 'rights owner, publisher', 'amber'],
    ['Distribute', 'platforms, TV, cinemas', 'green'], ['Audience', 'pays money or attention', 'red']];
  /* Lumen Stream (fictional): where ¥1,000 of a monthly fee goes. [label, ¥, tone] */
  var VF = [['Content (licences and originals)', 520, 'blue'], ['Marketing', 140, 'amber'], ['Staff and overheads', 100, 'gray'],
    ['Tech and delivery', 90, 'purple'], ['Payments and app stores', 70, 'red'], ['Operating profit', 80, 'green']];
  var VF_TOT = sum(VF.map(function (r) { return r[1]; }));
  if (VF_TOT !== 1000 || VF[0][1] / VF_TOT !== 0.52 || VF[5][1] * 100 / VF_TOT !== 8) throw new Error('me-value-chain: data');
  var VF_W = 460, VF_X = 15;
  /* segment widths in px, rounding absorbed by the last segment so the bar is exactly VF_W */
  var VF_PX = VF.map(function (r) { return Math.round(r[1] * VF_W / VF_TOT); });
  VF_PX[VF_PX.length - 1] += VF_W - sum(VF_PX);
  var VF_L = VF_PX.map(function (w, k) { return VF_X + sum(VF_PX.slice(0, k)); });
  var vc = notes('me-value-chain', [
    ['h1', '# The value chain'],
    ['c1', 'Create → finance → own & package → distribute → audience'],
    ['c2', 'Money flows back the other way'],
    ['c3', 'Whoever pays for production usually owns the IP'],
    ['b1', ''],
    ['h2', '# Lumen Stream · where ¥1,000 a month goes'],
    ['f1', f('Content {0} · marketing {1} · staff {2}', VF[0][1], VF[1][1], VF[2][1])],
    ['f2', f('Tech {0} · payments {1} · profit {2}', VF[3][1], VF[4][1], VF[5][1])],
    ['b2', ''],
    ['h3', '# Key terms'],
    ['t1', 'Licensed vs original content'],
    ['t2', 'Amortisation: spread content cost over its viewing life'],
    ['t3', 'D2C (direct) vs B2B2C (through a partner)']
  ]);
  var VC_B = ids('mdc-vc-b', 5), VC_SEG = ids('mdc-vc-s', 6), VC_LEG = ids('mdc-vc-g', 6);
  var VC_W = ids('mdc-vc-w', 4);
  var VC_ALL = VC_B.concat(VC_SEG, VC_LEG, ['mdc-vc-back', 'mdc-vc-cap', 'mdc-vc-own', 'mdc-vc-side', 'mdc-vc-moral']);
  var vcStep = scene(vc, VC_ALL, VC_W, 'mdc-vc-side');
  var vcChain = function (n) { return VC_B.slice(0, n).join(' '); };
  var vcSeg = function (n) { return VC_SEG.slice(0, n).concat(VC_LEG.slice(0, n)).join(' '); };
  var vcOn = function (a, k) { mark(a, VC_B, k < 0 ? '' : 'mdc-vc-b' + k, 'mde-on'); };
  S.push({
    level: 'core', id: 'me-value-chain', title: 'The Value Chain: Where a ¥1,000 Fee Goes', pillar: 'Business', file: 'value-chain.md',
    tag: 'Content moves from <b>creators to audiences</b>; money moves back. On a streaming service, <b>content is the biggest cost</b>.',
    code: vc.code,
    html:
      svg(VC_W.map(function (w, k) { var x = 10 + k * 98 + 86; return wire(w, 'M ' + x + ' 55 L ' + (x + 12) + ' 55', {}); }).join('')) +
      VC.map(function (r, k) {
        return I('mdc-vc-b' + k, 10 + k * 98, 18, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 86, h: 74, cls: 'mde-box ' + r[2] + ' hidden' });
      }).join('') +
      I('mdc-vc-back', 10, 100, '← money flows back: fees, licences, royalties', { w: 478, cls: 'mde-tag green hidden' }) +
      I('mdc-vc-own', 108, 100, 'pays the budget, takes the risk, usually owns the IP', { w: 380, cls: 'mde-tag purple hidden' }) +
      I('mdc-vc-cap', VF_X, 148, 'Lumen Stream · where ¥1,000 of a monthly fee goes (example)', { w: VF_W, cls: 'mde-cap hidden' }) +
      VF.map(function (r, k) {
        return I('mdc-vc-s' + k, VF_L[k], 174, VF_PX[k] >= 50 ? String(r[1]) : '', { w: VF_PX[k], h: 36, cls: 'mde-blk ' + r[2] + ' hidden' }) +
          I('mdc-vc-g' + k, VF_X, 222 + k * 26, '<i></i><span>' + r[0] + '</span><b>¥' + r[1] + '</b>', { w: VF_W, h: 22, cls: 'mde-leg ' + r[2] + ' hidden' });
      }).join('') +
      side('mdc-vc-side') +
      moral('mdc-vc-moral', 'Content is the biggest cost, so owning the IP decides who keeps the upside'),
    steps: [
      vcStep({ k: ['h1', 'c1'], say: 'Every film, series, game or manga passes along the same <b>value chain</b>: from the people who create it to the audience.',
        h: 'Five links', li: ['Each link is often a different company.', 'Big groups own several links at once (studio + network + platform).'],
        on: vcChain(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, -1); }, wait: 3600 }),
      vcStep({ k: ['c1'], say: '<b>Create</b>: writers, artists, animators, actors and studios make the work, usually for a <b>fee</b>.',
        h: 'Create', li: ['Talent is paid fees, and sometimes <b>royalties</b> or <b>residuals</b> on later sales.', 'A studio that is only paid a fee has no share in a hit.'],
        on: vcChain(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, 0); } }),
      vcStep({ k: ['c3'], say: '<b>Finance</b>: someone pays the production budget before a single viewer arrives. That party takes the risk and usually <b>owns the IP</b>.',
        h: 'Finance and produce', li: ['Money comes from studios, platforms, broadcasters, publishers or a group of investors.', 'Risk and ownership go together: no risk, no upside.'],
        on: vcChain(5) + ' mdc-vc-own', w: VC_W.join(' '), pre: function (a) { vcOn(a, 1); } }),
      vcStep({ k: ['c1'], say: '<b>Own and package</b>: the rights owner builds a <b>catalogue</b> and decides who may show the work, where and when.',
        h: 'Rights owner', li: ['Sells <b>licences</b> by territory, media and period.', 'A deep catalogue (library) earns for decades.'],
        on: vcChain(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, 2); } }),
      vcStep({ k: ['c1', 'c2'], say: '<b>Distribute</b> and <b>audience</b>: platforms, TV channels, cinemas and stores reach viewers, who pay with money or with attention.',
        h: 'Distribute', li: ['Distributors own the screen and often the customer data.', 'Money flows back up the chain as fees, licences and royalties.'],
        on: vcChain(5) + ' mdc-vc-back', w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); }, fx: function (a) { a.send('mdc-vc-b4', 'mdc-vc-b0', '¥'); } }),
      vcStep({ k: ['h2', 'f1'], say: f('Now follow ¥1,000 of a monthly fee at Lumen Stream. <b>¥{0}</b> of it, more than half, pays for <b>content</b>.', VF[0][1]),
        h: 'Content cost', li: ['Licence fees to rights owners, plus the cost of its own originals.', 'Costs are spread over the period the content is expected to be watched (<b>amortisation</b>).'],
        on: vcChain(5) + ' mdc-vc-cap ' + vcSeg(1), w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); }, fx: function (a) { a.flash('mdc-vc-s0'); } }),
      vcStep({ k: ['f1', 'f2'], say: f('Then marketing (¥{0}), staff (¥{1}), tech and delivery (¥{2}) and payment and app store fees (¥{3}).', VF[1][1], VF[2][1], VF[3][1], VF[4][1]),
        h: 'Running the service', li: ['Marketing wins new subscribers; it rises when a big title launches.', 'Fees to app stores and card companies take a cut of every payment made through them.'],
        on: vcChain(5) + ' mdc-vc-cap ' + vcSeg(5), w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); } }),
      vcStep({ k: ['f2'], say: f('What is left is operating profit: <b>¥{0}</b>, or {1}%. Small changes in content cost swing it a lot.', VF[5][1], VF[5][1] * 100 / VF_TOT),
        h: 'Thin margin', li: [f('If content cost rose 10%, profit would fall from ¥{0} to ¥{1}.', VF[5][1], VF[5][1] - VF[0][1] / 10), 'That is why platforms negotiate hard on licence fees and want to own originals.'],
        on: vcChain(5) + ' mdc-vc-cap ' + vcSeg(6), w: VC_W.join(' '), pre: function (a) { vcOn(a, 3); }, fx: function (a) { a.flash('mdc-vc-s5'); } }),
      vcStep({ k: ['h3', 't1', 't2', 't3'], say: 'Three terms you will hear: <b>licensed vs original</b>, <b>amortisation</b>, and <b>D2C</b> vs <b>B2B2C</b> (sold through a telecom or TV partner).',
        h: 'Key terms', li: ['<b>Original</b>: the platform pays for production and keeps the rights.', '<b>B2B2C</b>: a partner bundles the service and pays per user.'],
        on: vcChain(5) + ' mdc-vc-cap mdc-vc-moral ' + vcSeg(6), w: VC_W.join(' '), pre: function (a) { vcOn(a, 1); }, wait: 4200 })
    ]
  });

  /* ======================= 3. Subscription vs ads per user ======================= */
  /* [tier, price ¥/month, hours/month, ad slots/hour, fill %, CPM ¥, monthly churn %, users (thousand), tone] */
  var SV = [['Premium', 1500, 20, 0, 0, 0, 4, 200, 'blue'], ['Standard with ads', 800, 20, 8, 75, 2000, 6, 300, 'amber'],
    ['Free with ads', 0, 10, 12, 60, 1500, 10, 1500, 'green']];
  var svAd = function (r) { return r[2] * r[3] * r[4] / 100 * r[5] / 1000; };
  var svArpu = function (r) { return r[1] + svAd(r); };
  var svLife = function (r) { return Math.round(svArpu(r) * 100 / r[6]); };        /* lifetime revenue = ARPU ÷ churn */
  var svMonth = function (r) { return svArpu(r) * r[7] / 1000; };                    /* ¥ million a month */
  var SV_MTOT = sum(SV.map(svMonth));
  if (svAd(SV[1]) !== 240 || svArpu(SV[1]) !== 1040 || svAd(SV[2]) !== 108 || svLife(SV[0]) !== 37500 || svLife(SV[1]) !== 17333 ||
    svLife(SV[2]) !== 1080 || svMonth(SV[0]) !== 300 || svMonth(SV[1]) !== 312 || svMonth(SV[2]) !== 162 || SV_MTOT !== 774) throw new Error('me-sub-vs-ads: data');
  var sv = notes('me-sub-vs-ads', [
    ['h1', '# Lumen Stream · three tiers'],
    ['p1', f('Premium ¥{0} · no ads', num(SV[0][1]))],
    ['p2', f('Standard ¥{0} + ads', SV[1][1])],
    ['p3', 'Free · ads only'],
    ['b1', ''],
    ['h2', '# Ad revenue per user per month'],
    ['ad', 'hours × ad slots per hour × fill rate × CPM ÷ 1,000'],
    ['ad2', f('{0} × {1} × {2}% × ¥{3} ÷ 1,000 = ¥{4}', SV[1][2], SV[1][3], SV[1][4], num(SV[1][5]), svAd(SV[1]))],
    ['arpu', 'ARPU = subscription price + ad revenue'],
    ['b2', ''],
    ['h3', '# Lifetime revenue'],
    ['life', 'average lifetime = 1 ÷ monthly churn'],
    ['ltv', 'lifetime revenue = ARPU ÷ churn'],
    ['b3', ''],
    ['h4', '# The whole service'],
    ['mix', f('Monthly revenue ¥{0}m · free tier adds ¥{1}m', SV_MTOT, svMonth(SV[2]))]
  ]);
  var SV_C = ids('mdc-sv-t', 3), SV_LL = ids('mdc-sv-ll', 3), SV_LB = ids('mdc-sv-lb', 3), SV_K = ids('mdc-sv-k', 3);
  var SV_ALL = SV_C.concat(SV_LL, SV_LB, SV_K, ['mdc-sv-form', 'mdc-sv-side', 'mdc-sv-moral']);
  var SV_PX = 300 / 37500;
  var svField = function (lab, val) { return '<div class="field"><i>' + lab + '</i><b>' + val + '</b></div>'; };
  /* stage 0: prices only, 1: ad revenue known, 2: + churn */
  var svPaint = function (a, st) {
    SV.forEach(function (r, k) {
      a.text('mdc-sv-t' + k, hd(r[0]) + svField('Price', '¥' + num(r[1])) +
        svField('Ads', r[3] ? (st >= 1 ? '¥' + svAd(r) : '?') : 'none') +
        svField('ARPU', st >= 1 ? '¥' + num(svArpu(r)) : '?') + svField('Churn', st >= 2 ? r[6] + '%' : '?'));
      a.text('mdc-sv-ll' + k, r[0]);
      a.css('mdc-sv-lb' + k, 'width', Math.max(60, Math.round(svLife(r) * SV_PX)) + 'px');
      a.text('mdc-sv-lb' + k, '<span>¥' + num(svLife(r)) + '</span>');
      a.text('mdc-sv-k' + k, '<small>' + r[0] + '</small><b>¥' + svMonth(r) + 'm</b><i>' + f('{0}k users × ¥{1}', num(r[7]), num(svArpu(r))) + '</i>');
    });
  };
  var svStep = scene(sv, SV_ALL, [], 'mdc-sv-side');
  var SV_LIFE = SV_LL.concat(SV_LB).join(' ');
  S.push({
    level: 'core', id: 'me-sub-vs-ads', title: 'Subscription vs Ads: The Per-User Maths', pillar: 'Business', file: 'tiers.md',
    tag: 'A subscriber pays a <b>price</b>; an ad viewer earns <b>hours × ads × CPM</b>. Divide by <b>churn</b> to see what a user is worth.',
    code: sv.code,
    html:
      SV.map(function (r, k) { return I('mdc-sv-t' + k, 6 + k * 164, 6, '', { w: 154, cls: 'card mdc-sv-card ' + r[8] + ' hidden' }); }).join('') +
      I('mdc-sv-form', 6, 160, '', { w: 482, cls: 'mde-tag amber hidden' }) +
      SV.map(function (r, k) {
        return I('mdc-sv-ll' + k, 0, 214 + k * 30, '', { w: 150, h: 26, cls: 'mde-blab hidden' }) +
          I('mdc-sv-lb' + k, 156, 214 + k * 30, '', { w: 60, h: 26, cls: 'mde-bar ' + r[8] + ' hidden' });
      }).join('') +
      SV.map(function (r, k) { return I('mdc-sv-k' + k, 6 + k * 164, 320, '', { w: 154, cls: 'mde-kpi ' + r[8] + ' hidden' }); }).join('') +
      side('mdc-sv-side') +
      moral('mdc-sv-moral', 'Price × how long users stay beats price alone'),
    steps: [
      svStep({ k: ['h1', 'p1', 'p2', 'p3'], say: 'Lumen Stream sells three tiers: <b>Premium</b> with no ads, a cheaper <b>Standard with ads</b>, and a <b>Free</b> tier paid for only by ads.',
        h: 'Three tiers', li: ['Many streaming services now run a cheaper ad tier next to the ad-free one.', 'Free, ad-funded streaming is sometimes called <b>FAST</b> (linear channels) or <b>AVOD</b> (on demand).'],
        on: SV_C.join(' '), pre: function (a) { svPaint(a, 0); }, wait: 3600 }),
      svStep({ k: ['h2', 'ad'], say: 'An ad viewer earns money on every hour watched: <b>hours × ad slots per hour × fill rate × CPM ÷ 1,000</b>.',
        h: 'The ad meter', li: ['<b>Fill rate</b>: the share of ad slots actually sold. Unsold slots earn nothing.', '<b>CPM</b>: price per 1,000 ad views. Targeted audiences fetch a higher CPM.'],
        on: SV_C.join(' ') + ' mdc-sv-form', pre: function (a) { svPaint(a, 0); a.text('mdc-sv-form', 'Ad revenue = hours × slots/hour × fill rate × CPM ÷ 1,000'); } }),
      svStep({ k: ['ad2', 'arpu'], say: f('Standard: {0} × {1} × {2}% × ¥{3} ÷ 1,000 = <b>¥{4}</b> of ads, so <b>ARPU</b> is ¥{5} + ¥{4} = <b>¥{6}</b>.', SV[1][2], SV[1][3], SV[1][4], num(SV[1][5]), svAd(SV[1]), SV[1][1], num(svArpu(SV[1]))),
        h: 'ARPU', li: ['<b>ARPU</b> = average revenue per user per month.', f('The ad tier earns ¥{0} vs Premium ¥{1}: cheaper, but not by as much as the price suggests.', num(svArpu(SV[1])), num(svArpu(SV[0])))],
        on: SV_C.join(' ') + ' mdc-sv-form', pre: function (a) { svPaint(a, 1); a.text('mdc-sv-form', f('Standard: {0} h × {1} × {2}% × ¥{3} ÷ 1,000 = <b>¥{4}</b>', SV[1][2], SV[1][3], SV[1][4], num(SV[1][5]), svAd(SV[1]))); }, fx: function (a) { a.flash('mdc-sv-t1'); } }),
      svStep({ k: ['ad', 'arpu'], say: f('Free users watch less, and fewer slots are sold: {0} × {1} × {2}% × ¥{3} ÷ 1,000 = <b>¥{4}</b> a month.', SV[2][2], SV[2][3], SV[2][4], num(SV[2][5]), svAd(SV[2])),
        h: 'The free tier', li: ['More ads per hour, but a lower CPM and fill rate.', 'Too many ads drive viewers away: <b>ad load</b> is a trade-off.'],
        on: SV_C.join(' ') + ' mdc-sv-form', pre: function (a) { svPaint(a, 1); a.text('mdc-sv-form', f('Free: {0} h × {1} × {2}% × ¥{3} ÷ 1,000 = <b>¥{4}</b>', SV[2][2], SV[2][3], SV[2][4], num(SV[2][5]), svAd(SV[2]))); }, fx: function (a) { a.flash('mdc-sv-t2'); } }),
      svStep({ k: ['h3', 'life'], say: f('Now <b>churn</b>: the share of users who leave each month. At {0}% churn, a user stays 1 ÷ {0}% = <b>{1} months</b> on average.', SV[0][6], 100 / SV[0][6]),
        h: 'Churn', li: [f('Premium {0}% · Standard {1}% · Free {2}% a month.', SV[0][6], SV[1][6], SV[2][6]), 'Cheaper tiers attract people who leave more easily.'],
        on: SV_C.join(' '), pre: function (a) { svPaint(a, 2); } }),
      svStep({ k: ['ltv'], say: f('<b>Lifetime revenue</b> = ARPU ÷ churn. Premium: ¥{0} ÷ {1}% = <b>¥{2}</b>. Standard: ¥{3}. Free: ¥{4}.', num(SV[0][1]), SV[0][6], num(svLife(SV[0])), num(svLife(SV[1])), num(svLife(SV[2]))),
        h: 'What a user is worth', li: ['A Premium subscriber is worth about twice an ad-tier subscriber here.', 'Compare it with what it costs to win the user (acquisition cost).'],
        on: SV_C.join(' ') + ' ' + SV_LIFE, pre: function (a) { svPaint(a, 2); }, wait: 4000 }),
      svStep({ k: ['h4', 'mix'], say: f('So why offer cheaper tiers? Reach. {0}k free users still add <b>¥{1}m</b> a month, and some upgrade later.', num(SV[2][7]), svMonth(SV[2])),
        h: 'A wider funnel', li: [f('Monthly revenue: ¥{0}m + ¥{1}m + ¥{2}m = <b>¥{3}m</b>.', svMonth(SV[0]), svMonth(SV[1]), svMonth(SV[2]), SV_MTOT), 'Price-sensitive viewers who would never pay ¥1,500 still bring money.'],
        on: SV_C.join(' ') + ' ' + SV_LIFE + ' ' + SV_K.join(' '), pre: function (a) { svPaint(a, 2); } }),
      svStep({ k: ['ltv', 'mix'], say: 'The risk is <b>cannibalisation</b>: if Premium users downgrade to the ad tier, revenue per user falls.',
        h: 'Cannibalisation', li: [f('Each Premium user who downgrades loses ¥{0} − ¥{1} = ¥{2} a month.', num(svArpu(SV[0])), num(svArpu(SV[1])), num(svArpu(SV[0]) - svArpu(SV[1]))), 'Track upgrades and downgrades between tiers, not just sign-ups.'],
        on: SV_C.join(' ') + ' ' + SV_LIFE + ' ' + SV_K.join(' '), pre: function (a) { svPaint(a, 2); }, fx: function (a) { a.flash('mdc-sv-t0'); } }),
      svStep({ k: ['life', 'ltv', 'mix'], say: 'The lesson: judge every tier by <b>ARPU and churn together</b>, and watch how users move between tiers.',
        h: 'Takeaway', li: ['ARPU tells you how much; churn tells you for how long.', 'Ad tiers add a second meter that runs on every hour watched.'],
        on: SV_C.join(' ') + ' ' + SV_LIFE + ' ' + SV_K.join(' ') + ' mdc-sv-moral', pre: function (a) { svPaint(a, 2); }, wait: 4000 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-revenue-models': {
      facts: [['SVOD', 'Subscription video on demand: a monthly fee for a catalogue'], ['AVOD', 'Advertising-funded video on demand: free to the viewer'],
        ['TVOD / EST', 'Pay per title: rent for a short time, or buy to keep'], ['CPM', 'Cost per mille: what an advertiser pays for 1,000 ad views'],
        ['Royalty', 'A percentage of a licensee\'s sales paid to the rights owner']],
      pitfalls: ['Judging an IP by one meter only: a modest streaming hit can still earn a lot from licensing and goods.',
        'Treating licensing fees as free money: an exclusive licence can block your own service in that market.',
        'Forgetting that ad revenue depends on fill rate: unsold slots earn nothing.'],
      uses: ['Building the business case for a new series or film.', 'Deciding whether a service should add an ad tier or a rental store.'],
      interview: [{ q: 'Why might a studio license a hit show to a rival platform instead of keeping it?', a: 'A licence brings a fixed fee at almost no extra cost and reaches viewers the studio cannot reach itself. The trade-off is giving up the customer relationship, the viewing data and possibly exclusivity in that market.' }]
    },
    'me-value-chain': {
      facts: [['IP', 'Intellectual property: the rights in a story, characters, music and artwork'], ['Catalogue / library', 'All titles a company holds rights to; older titles earn for decades'],
        ['Amortisation', 'Spreading the cost of content over the period it is expected to be watched'], ['B2B2C', 'Selling through a partner, such as a telecom bundle, that pays per user']],
      pitfalls: ['Assuming the studio that makes a hit gets rich: often it was paid a fixed fee and owns nothing.',
        'Ignoring payment and app store fees, which take a cut of every in-app payment.',
        'Expensing a big original all at once: amortisation spreads it, so profit timing changes.'],
      uses: ['Reading a media company\'s annual report and finding where its margin comes from.', 'Negotiating who owns which rights before production starts.'],
      interview: [{ q: 'Why do streaming services spend so much on originals?', a: 'Licensed shows can be taken back or licensed to rivals when the deal ends. Originals cost more up front, but the platform keeps the rights, the exclusivity and the long-term library value.' }]
    },
    'me-sub-vs-ads': {
      facts: [['ARPU', 'Average revenue per user per month'], ['Churn', 'Share of subscribers who cancel in a month'],
        ['Fill rate', 'Share of available ad slots that are actually sold'], ['Ad load', 'How many minutes of ads per hour of viewing'],
        ['Lifetime revenue', 'ARPU ÷ monthly churn; with a margin it becomes lifetime value (LTV)']],
      pitfalls: ['Comparing tiers by price only: an ad tier\'s ARPU includes ad revenue.',
        'Raising ad load to lift revenue and then losing viewers who leave.',
        'Ignoring downgrades: a new ad tier can pull existing subscribers down.'],
      uses: ['Pricing a new tier.', 'Setting targets for the ad sales team (fill rate, CPM).'],
      interview: [{ q: 'A cheaper ad tier has lower ARPU. How would you decide if it is worth launching?', a: 'Estimate new users it brings, their ARPU including ads and their churn, then subtract the revenue lost from existing subscribers who downgrade. If net lifetime revenue rises, and the ad business can fill the slots, launch it.' }]
    }
  });
})();
