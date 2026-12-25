/* Freelancing & Consulting track: Foundations lessons (level 'core'): the independent business loop,
 * billable hours, and the floor rate. Stage is 800 x 450 px. The right panel is a NOTES panel; each step
 * points at its note lines by key (notes().at throws if a key is missing, so notes and steps cannot drift).
 * Every number on stage comes from the fixed data at the top of each lesson, with checks that throw.
 * Every step paints its visible items (paint() hides the rest); jumping replays the steps, so a deep link
 * lands on the same picture as playback. Classes and ids start with fz- (shared) or fz1- (CSS: core.css).
 * People, companies and figures are fictional examples. Tax and insurance figures are simplified
 * examples for learning, not advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns the line index (or indexes) */
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 1. The Independent Business Loop ======================= */
  var lp = notes([
    ['h', '# The Independent Business Loop'],
    ['h2', 'An employee mostly delivers; an independent runs the whole loop'],
    ['', ''],
    ['emp', '# As an employee'],
    ['emp1', '- Sales, contracts, billing: the company does it'],
    ['emp2', '- You deliver the work and get a salary'],
    ['', ''],
    ['loop', '# The loop you now own'],
    ['find', '- Find: be visible, get introductions'],
    ['win', '- Win: discovery call and proposal'],
    ['agree', '- Agree: scope, price, contract'],
    ['deliver', '- Deliver: the only part clients pay for'],
    ['paid', '- Get paid: invoice and follow up'],
    ['grow', '- Grow: happy clients refer the next one'],
    ['', ''],
    ['week', '# A realistic week (40 h)'],
    ['week1', '- 24 h client work, 8 h sales'],
    ['week2', '- 5 h admin and billing, 3 h learning'],
    ['', ''],
    ['mod', '# Three ways to sell'],
    ['mod1', '- Freelancer: sells a deliverable'],
    ['mod2', '- Contractor: sells time on their team'],
    ['mod3', '- Consultant: sells advice and outcomes']
  ], 'independent-loop');
  var LP_ST = [['Find', 'be visible'], ['Win', 'call + proposal'], ['Agree', 'scope + contract'],
    ['Deliver', 'the paid work'], ['Get paid', 'invoice'], ['Grow', 'referrals']];
  var LP_C = { x: 225, y: 215 }, LP_RX = 165, LP_RY = 145;
  var lpPt = function (k, f) {
    var t = (-90 + 60 * k) * Math.PI / 180;
    return { x: LP_C.x + LP_RX * Math.cos(t) * f, y: LP_C.y + LP_RY * Math.sin(t) * f };
  };
  var WEEK = [['Client work', 24, 'green'], ['Sales', 8, 'blue'], ['Admin & billing', 5, 'amber'], ['Learning', 3, 'purple']];
  var WEEK_H = WEEK.reduce(function (s, w) { return s + w[1]; }, 0);
  var WEEK_PAID = Math.round(WEEK[0][1] / WEEK_H * 100);
  if (WEEK_H !== 40 || WEEK_PAID !== 60 || WEEK[1][1] !== 8 || WEEK[2][1] !== 5 || WEEK[3][1] !== 3) throw new Error('independent-loop: data');
  var lpWire = function (k) {
    var p = lpPt(k, 1), q = lpPt((k + 1) % 6, 1), t = 0.3;
    var x1 = p.x + (q.x - p.x) * t, y1 = p.y + (q.y - p.y) * t, x2 = q.x - (q.x - p.x) * t, y2 = q.y - (q.y - p.y) * t;
    return wire('fz1-lp-w' + k, 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L ' + x2.toFixed(1) + ' ' + y2.toFixed(1), { cls: 'fz1-ring' });
  };
  var lpNodes = LP_ST.map(function (s, k) {
    var p = lpPt(k, 1);
    return I('fz1-lp-n' + k, Math.round(p.x - 62), Math.round(p.y - 26), '<div class="hd">' + s[0] + '</div><small id="fz1-lp-s' + k + '">' + s[1] + '</small>', { w: 124, cls: 'card gray fz-node hidden' });
  }).join('');
  var LP_NODE_IDS = LP_ST.map(function (s, k) { return 'fz1-lp-n' + k; }).join(' ');
  var lpTok = function (a, k) { var p = lpPt(k, 0.66); a.move('fz1-lp-tok', Math.round(p.x - 36), Math.round(p.y - 13)); };
  var lpPaint = painter(LP_NODE_IDS + ' fz1-lp-emp fz1-lp-tok fz1-lp-mid fz1-lp-week fz1-lp-mod fz1-lp-moral');
  var LP_BASE = LP_NODE_IDS + ' fz1-lp-mid';
  var lpMid = function (a, html) { a.set('fz1-lp-mid', html); };
  S.push({
    level: 'core', id: 'independent-loop', title: 'The Independent Business Loop', pillar: 'Basics', file: 'independent-loop.md',
    tag: 'Going independent means you own the <b>whole loop</b>: find, win, agree, deliver, get paid, grow.',
    code: lp.code,
    html:
      svg([0, 1, 2, 3, 4, 5].map(lpWire).join('')) + lpNodes +
      I('fz1-lp-tok', 189, 102, 'client', { w: 72, cls: 'fz-tok amber hidden' }) +
      I('fz1-lp-mid', 140, 188, '', { w: 170, cls: 'fz-note hidden', style: 'text-align:center' }) +
      I('fz1-lp-emp', 470, 44, '<div class="hd">As an employee</div>' +
        LP_ST.map(function (s, k) {
          return '<div class="fz-line ' + (k === 3 ? 'green fz-hi' : 'gray') + '"><span>' + s[0] + '</span><b>' + (k === 3 ? 'you' : 'company') + '</b></div>';
        }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('fz1-lp-week', 470, 44, '<div class="hd">A realistic 40-hour week</div>' +
        '<div class="fz1-week">' + WEEK.map(function (w) {
          return '<span style="width:' + (w[1] / WEEK_H * 100) + '%;background:var(--' + w[2] + ')"></span>';
        }).join('') + '</div>' +
        '<div class="fz1-leg">' + WEEK.map(function (w) {
          return '<span><i style="background:var(--' + w[2] + ')"></i>' + w[0] + ' ' + w[1] + ' h</span>';
        }).join('') + '</div>' +
        '<div class="fz-cap" style="margin-top:8px">' + F('Paid client work: {p}% of the week', { p: WEEK_PAID }) + '</div>',
        { w: 310, cls: 'card blue hidden' }) +
      I('fz1-lp-mod', 470, 222, '<div class="hd">Three ways to sell</div>' +
        '<div class="fz1-model"><b>Freelancer</b> a deliverable</div>' +
        '<div class="fz1-model"><b>Contractor</b> your time</div>' +
        '<div class="fz1-model"><b>Consultant</b> advice, outcomes</div>', { w: 310, cls: 'card purple hidden' }) +
      moral('fz1-lp-moral', 'You are now the sales, legal and billing team too'),
    steps: [
      { line: lp.at('h', 'emp', 'emp1', 'emp2'), say: 'As an employee, the company finds clients, signs contracts and sends invoices. You mostly <b>deliver</b> and get a salary.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-emp');
        LP_ST.forEach(function (s, k) { tone(a, 'fz1-lp-n' + k, k === 3 ? 'green' : 'gray'); a.text('fz1-lp-s' + k, k === 3 ? 'you' : 'company'); });
        a.text('fz1-lp-mid', 'Who does each job?');
      }, wait: 3400 },
      { line: lp.at('loop'), say: 'Go independent and <b>all six jobs</b> are yours. Together they make a loop that keeps your business alive.', run: function (a) {
        lpPaint(a, LP_BASE);
        LP_ST.forEach(function (s, k) { tone(a, 'fz1-lp-n' + k, 'blue'); a.text('fz1-lp-s' + k, s[1]); });
        a.flash(LP_NODE_IDS); lpMid(a, 'All six are yours now');
      }, wait: 3400 },
      { line: lp.at('find'), say: '<b>Find:</b> people must know you exist. Most first clients come from introductions and past colleagues.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); lpTok(a, 0); tone(a, 'fz1-lp-n0', 'green');
        lpMid(a, 'Introductions, past colleagues, posts');
      }, wait: 3400 },
      { line: lp.at('win', 'agree'), say: '<b>Win</b> with a discovery call and a proposal, then <b>agree</b> scope, price and a written contract.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w0'); tone(a, 'fz1-lp-n1', 'green');
        lpTok(a, 1);
        a.later(900, function () { a.draw('fz1-lp-w1'); tone(a, 'fz1-lp-n2', 'green'); lpTok(a, 2); });
        lpMid(a, 'Proposal, then a signed contract');
      }, wait: 3800 },
      { line: lp.at('deliver'), say: '<b>Deliver</b> is the only part a client pays for. Everything else is work you do for free, so plan time for it.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w2'); tone(a, 'fz1-lp-n3', 'green'); lpTok(a, 3);
        lpMid(a, 'The paid hours');
      }, wait: 3400 },
      { line: lp.at('paid'), say: '<b>Get paid:</b> the job is not done until the money arrives. You send the invoice and you follow up.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w3'); tone(a, 'fz1-lp-n4', 'green'); lpTok(a, 4);
        a.send('fz1-lp-n4', 'fz1-lp-mid', '¥');
        lpMid(a, 'Invoice, reminder, cash in');
      }, wait: 3400 },
      { line: lp.at('grow'), say: '<b>Grow:</b> a happy client tells a friend. That referral starts the loop again, and it is the cheapest client you will ever find.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-tok'); a.draw('fz1-lp-w4'); tone(a, 'fz1-lp-n5', 'green'); lpTok(a, 5);
        a.later(800, function () { a.draw('fz1-lp-w5'); a.send('fz1-lp-n5', 'fz1-lp-n0', 'referral'); });
        lpMid(a, 'A referral starts the next lap');
      }, wait: 3800 },
      { line: lp.at('week', 'week1', 'week2'), say: F('So a realistic week is not 40 billable hours. About <b>{p}%</b> is client work; the rest keeps the loop turning.', { p: WEEK_PAID }), run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-week'); a.draw('fz1-lp-w0 fz1-lp-w1 fz1-lp-w2 fz1-lp-w3 fz1-lp-w4 fz1-lp-w5');
        lpMid(a, 'Keep every stage moving');
      }, wait: 3800 },
      { line: lp.at('mod', 'mod1', 'mod2', 'mod3'), say: 'You can sell in three ways: a <b>deliverable</b> (freelancer), your <b>time</b> (contractor) or <b>advice and outcomes</b> (consultant).', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-week fz1-lp-mod');
      }, wait: 3800 },
      { say: 'Independence means you are also the <b>sales, legal and billing</b> team. Plan for all of it.', run: function (a) {
        lpPaint(a, LP_BASE + ' fz1-lp-week fz1-lp-mod fz1-lp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Billable Hours, Honestly ======================= */
  var bh = notes([
    ['h', '# Billable Hours, Honestly'],
    ['h2', 'Nobody pays a freelancer for holidays or sales time'],
    ['', ''],
    ['emp', '# Employee'],
    ['emp1', '- 52 weeks × 40 h = 2,080 paid hours'],
    ['emp2', '- Holidays and paid leave included'],
    ['', ''],
    ['off', '# Weeks you cannot bill (example)'],
    ['vac', '- Vacation: 3 weeks'],
    ['hol', '- Public holidays: about 3 weeks (Japan has 16)'],
    ['sick', '- Sick days and gaps: 1 week'],
    ['work', '- 45 weeks × 40 h = 1,800 working hours'],
    ['', ''],
    ['nb', '# Work nobody pays for'],
    ['nb1', '- Sales and proposals: 20%'],
    ['nb2', '- Admin and bookkeeping: 10%'],
    ['nb3', '- Learning: 10%'],
    ['', ''],
    ['res', '# Result'],
    ['res1', '- Billable: 60% of 1,800 = 1,080 h'],
    ['res2', '- Divide yearly costs by 1,080, not 2,080']
  ], 'billable-hours');
  var BH_WEEKS = 52, BH_HPW = 40;
  var BH_VAC = [29, 30, 50], BH_HOL = [0, 17, 40], BH_SICK = [46];
  var BH_EMP = BH_WEEKS * BH_HPW;
  var BH_W1 = BH_WEEKS - BH_VAC.length, BH_W2 = BH_W1 - BH_HOL.length, BH_W3 = BH_W2 - BH_SICK.length;
  var BH_WORK = BH_W3 * BH_HPW;
  var BH_NB = [['Sales', 0.20, 'blue'], ['Admin', 0.10, 'amber'], ['Learning', 0.10, 'purple']];
  var BH_NBH = BH_NB.map(function (n) { return Math.round(BH_WORK * n[1]); });
  var BH_BILL = BH_WORK - BH_NBH.reduce(function (s, h) { return s + h; }, 0);
  var BH_PCT = Math.round(BH_BILL / BH_WORK * 100), BH_VS = Math.round(BH_BILL / BH_EMP * 100);
  if (BH_EMP !== 2080 || BH_W3 !== 45 || BH_WORK !== 1800 || BH_NBH.join() !== '360,180,180' || BH_BILL !== 1080 || BH_PCT !== 60 || BH_VS !== 52) throw new Error('billable-hours: data');
  var bhCells = '';
  for (var w = 0; w < BH_WEEKS; w++) bhCells += '<i class="fz1-cell" id="fz1-bh-c' + w + '"></i>';
  var bhPaint = painter('fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-cmp fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-moral');
  var bhCells2 = function (a, list, cls) { a.add(list.map(function (k) { return 'fz1-bh-c' + k; }), cls); };
  var bhSeg = function (a, id, left, width, text) { a.css(id, 'left', left + '%'); a.css(id, 'width', width + '%'); a.text(id, text); };
  S.push({
    level: 'core', id: 'billable-hours', title: 'Billable Hours, Honestly', pillar: 'Time', file: 'billable-hours.md',
    tag: 'A freelancer bills far fewer hours than an employee is paid for: count <b>billable hours</b> honestly.',
    code: bh.code,
    html:
      I('fz1-bh-year', 30, 30, '<div class="hd">Your year: 52 weeks</div><div class="fz1-grid">' + bhCells + '</div>' +
        '<div class="fz-cap" style="margin-top:8px"><span class="chip amber">vacation</span> <span class="chip purple">holidays</span> <span class="chip red">sick, gaps</span></div>',
        { w: 380, cls: 'card green hidden' }) +
      I('fz1-bh-cnt', 440, 30, '<div class="hd">Counting</div>' +
        '<div class="field"><i>Weeks you can bill</i><b id="fz1-bh-v0">52</b></div>' +
        '<div class="field"><i>Working hours</i><b id="fz1-bh-v1">2,080</b></div>' +
        '<div class="field"><i>Billable hours</i><b id="fz1-bh-v2">?</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I('fz1-bh-hrs', 30, 206, '<div class="hd">Working hours in the year</div><div class="fz1-hours">' +
        '<span class="fz1-seg green" id="fz1-bh-g0"></span>' +
        '<span class="fz1-seg blue hidden" id="fz1-bh-g1"></span>' +
        '<span class="fz1-seg amber hidden" id="fz1-bh-g2"></span>' +
        '<span class="fz1-seg purple hidden" id="fz1-bh-g3"></span></div>' +
        '<div class="fz-cap" id="fz1-bh-leg" style="margin-top:6px"></div>', { w: 740, cls: 'card gray hidden' }) +
      I('fz1-bh-cmp', 30, 310, '<div class="hd">Paid hours vs billable hours</div>' +
        '<div class="fz1-cmp"><span>Employee, paid</span><div class="fz-bar"><i class="gray" id="fz1-bh-b0"></i></div><b>' + num(BH_EMP) + '</b></div>' +
        '<div class="fz1-cmp"><span>You, billable</span><div class="fz-bar"><i class="green" id="fz1-bh-b1"></i></div><b>' + num(BH_BILL) + '</b></div>',
        { w: 740, cls: 'card purple hidden' }) +
      moral('fz1-bh-moral', 'Plan with billable hours, not office hours'),
    steps: [
      { line: bh.at('h', 'emp', 'emp1', 'emp2'), say: F('An employee is paid for <b>{h} hours</b> a year: 52 weeks × 40 hours, with holidays and paid leave included.', { h: num(BH_EMP) }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt');
      }, wait: 3600 },
      { line: bh.at('off', 'vac'), say: F('A freelancer has no paid leave. Take <b>{n} weeks</b> of vacation and those weeks earn nothing.', { n: BH_VAC.length }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt'); bhCells2(a, BH_VAC, 'fz1-vac'); a.set('fz1-bh-v0', String(BH_W1));
      }, wait: 3400 },
      { line: bh.at('hol'), say: 'Clients close on <b>public holidays</b> too. Japan has 16 national holidays, about three working weeks.', run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt'); bhCells2(a, BH_HOL, 'fz1-hol'); a.set('fz1-bh-v0', String(BH_W2));
      }, wait: 3400 },
      { line: bh.at('sick'), say: F('Allow a week for <b>sick days and gaps</b> between projects. That leaves <b>{w} weeks</b> you can work.', { w: BH_W3 }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt'); bhCells2(a, BH_SICK, 'fz1-sick'); a.set('fz1-bh-v0', String(BH_W3));
      }, wait: 3400 },
      { line: bh.at('work'), say: F('{w} weeks × 40 hours = <b>{h} working hours</b>. But not all of them are billable.', { w: BH_W3, h: num(BH_WORK) }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs'); a.set('fz1-bh-v1', num(BH_WORK));
        bhSeg(a, 'fz1-bh-g0', 0, 100, num(BH_WORK) + ' h'); a.text('fz1-bh-leg', 'All working hours');
      }, wait: 3400 },
      { line: bh.at('nb', 'nb1'), say: F('<b>Sales and proposals</b> take about 20% of your time: {h} hours of calls, emails and quotes nobody pays for.', { h: BH_NBH[0] }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1');
        bhSeg(a, 'fz1-bh-g0', 0, 80, num(BH_WORK - BH_NBH[0]) + ' h');
        bhSeg(a, 'fz1-bh-g1', 80, 20, BH_NBH[0] + ' h');
        a.text('fz1-bh-leg', 'Green: client work · blue: sales');
      }, wait: 3600 },
      { line: bh.at('nb2', 'nb3'), say: F('<b>Admin</b> (invoices, bookkeeping, tax) and <b>learning</b> take about 10% each: {a} more hours.', { a: BH_NBH[1] + BH_NBH[2] }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3');
        bhSeg(a, 'fz1-bh-g0', 0, BH_PCT, num(BH_BILL) + ' h');
        bhSeg(a, 'fz1-bh-g1', 60, 20, BH_NBH[0] + ' h');
        bhSeg(a, 'fz1-bh-g2', 80, 10, BH_NBH[1] + ' h');
        bhSeg(a, 'fz1-bh-g3', 90, 10, BH_NBH[2] + ' h');
        a.text('fz1-bh-leg', 'Green: client work · blue: sales · amber: admin · purple: learning');
      }, wait: 3600 },
      { line: bh.at('res', 'res1'), say: F('What is left is billable: <b>{b} hours</b>, {p}% of working time and only {v}% of an employee’s paid hours.', { b: num(BH_BILL), p: BH_PCT, v: BH_VS }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-cmp');
        a.set('fz1-bh-v2', num(BH_BILL));
        a.css('fz1-bh-b0', 'width', '100%'); a.css('fz1-bh-b1', 'width', BH_VS + '%');
      }, wait: 3800 },
      { line: bh.at('res2'), say: F('So when you set a price, divide what you need by <b>{b}</b>, not by {e}. The next lesson does exactly that.', { b: num(BH_BILL), e: num(BH_EMP) }), run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-cmp');
        a.add('fz1-bh-cmp', 'glow');
      }, wait: 3600 },
      { say: 'Plan with <b>billable hours</b>, not office hours.', run: function (a) {
        bhPaint(a, 'fz1-bh-year fz1-bh-cnt fz1-bh-hrs fz1-bh-g1 fz1-bh-g2 fz1-bh-g3 fz1-bh-cmp fz1-bh-moral');
        a.rm('fz1-bh-cmp', 'glow');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Your Floor Rate ======================= */
  var fr = notes([
    ['h', '# Your Floor Rate'],
    ['h2', 'The lowest price that still pays your life and your business'],
    ['', ''],
    ['need', '# What the year must pay (example)'],
    ['inc', '- Income you want: ¥6,000,000'],
    ['cost', '- Business costs: ¥720,000'],
    ['cost1', '  (laptop and software, coworking, accountant)'],
    ['tax', '- Tax and insurance set-aside: 25% of revenue'],
    ['tax1', '  (example only: ask a tax adviser for yours)'],
    ['', ''],
    ['calc', '# The formula'],
    ['calc1', '- Revenue = (income + costs) ÷ (1 − 25%)'],
    ['calc2', '- Floor rate = revenue ÷ billable hours'],
    ['day', '- Day rate = hourly rate × 8'],
    ['', ''],
    ['cmp', '# Why it looks high'],
    ['cmp1', '- Employee: ¥6,000,000 ÷ 2,080 h'],
    ['cmp2', '- The gap pays for unpaid hours, costs and risk'],
    ['', ''],
    ['price', '# Floor is not price'],
    ['price1', '- Never go below the floor'],
    ['price2', '- Price toward the market rate and the value'],
    ['risk', '- Fewer billable hours means a higher floor']
  ], 'floor-rate');
  var FR_INC = 6000000, FR_COSTS = [240000, 360000, 120000], FR_TAX = 0.25, FR_H = 1080, FR_H2 = 900, FR_EMP_H = 2080;
  var FR_COST = FR_COSTS.reduce(function (s, c) { return s + c; }, 0);
  var FR_REV = (FR_INC + FR_COST) / (1 - FR_TAX);
  var FR_TAXV = FR_REV - FR_INC - FR_COST;
  var FR_RAW = FR_REV / FR_H, FR_FLOOR = Math.ceil(FR_RAW / 100) * 100, FR_DAY = FR_FLOOR * 8;
  var FR_EMP = FR_INC / FR_EMP_H, FR_X = FR_FLOOR / FR_EMP, FR_RAW2 = FR_REV / FR_H2;
  var FR_MKT = 11000, FR_VAL = 14000;
  if (FR_COST !== 720000 || FR_REV !== 8960000 || FR_TAXV !== 2240000 || Math.round(FR_RAW) !== 8296 || FR_FLOOR !== 8300 ||
    FR_DAY !== 66400 || Math.round(FR_EMP) !== 2885 || FR_X.toFixed(1) !== '2.9' || Math.round(FR_RAW2) !== 9956) throw new Error('floor-rate: data');
  /* tower: 30 px per ¥1M, base line at y = 360 */
  var FR_PX = 30 / 1000000, FR_BASE = 360;
  var frH = function (v) { return Math.round(v * FR_PX); };
  var FR_T0 = FR_BASE - frH(FR_INC), FR_T1 = FR_T0 - frH(FR_COST), FR_T2 = FR_T1 - frH(FR_TAXV);
  var frPin = function (v) { return ((v - 6000) / (16000 - 6000) * 100).toFixed(1) + '%'; };
  var frPaint = painter('fz1-fr-b0 fz1-fr-b1 fz1-fr-b2 fz1-fr-l1 fz1-fr-l2 fz1-fr-tot fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-c3 fz1-fr-rate fz1-fr-day fz1-fr-cmp fz1-fr-scale fz1-fr-moral');
  var FR_TOWER = 'fz1-fr-b0 fz1-fr-b1 fz1-fr-b2 fz1-fr-l1 fz1-fr-l2 fz1-fr-tot';
  S.push({
    level: 'core', id: 'floor-rate', title: 'Your Floor Rate', pillar: 'Pricing', file: 'floor-rate.md',
    tag: 'Work out the <b>lowest rate</b> that pays your income, your costs and your taxes, from billable hours.',
    code: fr.code,
    html:
      I('fz1-fr-axis', 40, FR_BASE, '', { w: 300, cls: 'fz-axis' }) +
      I('fz1-fr-b0', 50, FR_T0, '<span>' + yen(FR_INC) + '</span><small>income you want</small>', { w: 160, h: frH(FR_INC), cls: 'fz1-blk green hidden' }) +
      I('fz1-fr-b1', 50, FR_T1, '', { w: 160, h: frH(FR_COST), cls: 'fz1-blk amber hidden' }) +
      I('fz1-fr-b2', 50, FR_T2, '', { w: 160, h: frH(FR_TAXV), cls: 'fz1-blk purple hidden' }) +
      I('fz1-fr-l1', 222, FR_T1 - 4, 'costs ' + yen(FR_COST), { w: 130, cls: 'fz-cap hidden' }) +
      I('fz1-fr-l2', 222, FR_T2 + 18, 'tax and insurance ' + yen(FR_TAXV), { w: 130, cls: 'fz-cap hidden' }) +
      I('fz1-fr-tot', 30, FR_T2 - 52, '<div class="fz-cap">Revenue needed</div><div class="fz-big">' + yen(FR_REV) + '</div>', { w: 300, cls: 'hidden' }) +
      I('fz1-fr-calc', 370, 30, '<div class="hd">Floor rate</div>' +
        '<div class="fz-line gray"><span>Revenue needed</span><b>' + yen(FR_REV) + '</b></div>' +
        '<div class="fz-line blue hidden" id="fz1-fr-c1"><span>÷ billable hours</span><b>' + num(FR_H) + ' h</b></div>' +
        '<div class="fz-line green hidden" id="fz1-fr-c2"><span>= per hour</span><b>' + yen(FR_RAW) + '</b></div>' +
        '<div class="fz-line red hidden" id="fz1-fr-c3"><span>' + F('at {h} h billable', { h: FR_H2 }) + '</span><b>' + yen(FR_RAW2) + '</b></div>',
        { w: 400, cls: 'card blue hidden' }) +
      I('fz1-fr-rate', 370, 196, '<div class="fz-cap">Floor rate (rounded up)</div><div class="fz-big">' + yen(FR_FLOOR) + '<small> /h</small></div>', { w: 190, cls: 'card green hidden' }) +
      I('fz1-fr-day', 580, 196, '<div class="fz-cap">Day rate (× 8 h)</div><div class="fz-big">' + yen(FR_DAY) + '</div>', { w: 190, cls: 'card green hidden' }) +
      I('fz1-fr-cmp', 370, 288, '<div class="hd">Per hour</div>' +
        '<div class="fz1-cmp" style="grid-template-columns:130px 1fr 70px"><span>Employee</span><div class="fz-bar"><i class="gray" id="fz1-fr-e0"></i></div><b>' + yen(FR_EMP) + '</b></div>' +
        '<div class="fz1-cmp" style="grid-template-columns:130px 1fr 70px"><span>Your floor</span><div class="fz-bar"><i class="green" id="fz1-fr-e1"></i></div><b>' + yen(FR_FLOOR) + '</b></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('fz1-fr-scale', 370, 288, '<div class="hd">Where to price (per hour)</div><div class="fz1-scale" style="margin:6px 10px 40px">' +
        '<i class="fz1-pin red" style="left:' + frPin(FR_FLOOR) + '"></i><span class="fz1-pinl" style="left:' + frPin(FR_FLOOR) + '">floor<br>' + yen(FR_FLOOR) + '</span>' +
        '<i class="fz1-pin amber" style="left:' + frPin(FR_MKT) + '"></i><span class="fz1-pinl" style="left:' + frPin(FR_MKT) + '">market<br>' + yen(FR_MKT) + '</span>' +
        '<i class="fz1-pin green" style="left:' + frPin(FR_VAL) + '"></i><span class="fz1-pinl" style="left:' + frPin(FR_VAL) + '">value<br>' + yen(FR_VAL) + '</span></div>',
        { w: 400, cls: 'card amber hidden' }) +
      moral('fz1-fr-moral', 'Price from your floor up, never below it'),
    steps: [
      { line: fr.at('h', 'need', 'inc'), say: F('Start with what you want to earn in a year: <b>{i}</b>, like a good salary.', { i: yen(FR_INC) }), run: function (a) {
        frPaint(a, 'fz1-fr-b0');
      }, wait: 3200 },
      { line: fr.at('cost', 'cost1'), say: F('Add <b>business costs</b> an employer used to pay: laptop and software, a coworking desk, an accountant: {c}.', { c: yen(FR_COST) }), run: function (a) {
        frPaint(a, 'fz1-fr-b0 fz1-fr-b1 fz1-fr-l1'); a.flash('fz1-fr-b1');
      }, wait: 3600 },
      { line: fr.at('tax', 'tax1', 'calc', 'calc1'), say: F('Set aside money for <b>tax and insurance</b>; here 25% of revenue as an example. Revenue must be {r}.', { r: yen(FR_REV) }), run: function (a) {
        frPaint(a, FR_TOWER); a.flash('fz1-fr-b2');
      }, wait: 3800 },
      { line: fr.at('calc2'), say: F('Divide by your <b>billable hours</b> from the last lesson, {h}, not 2,080. That gives {r} an hour.', { h: num(FR_H), r: yen(FR_RAW) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2');
        a.send('fz1-fr-tot', 'fz1-fr-calc', yen(FR_REV));
      }, wait: 3800 },
      { line: fr.at('calc2'), say: F('Round it up: your <b>floor rate</b> is {f} an hour. Below this, you are paying to work.', { f: yen(FR_FLOOR) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate'); a.flash('fz1-fr-rate');
      }, wait: 3400 },
      { line: fr.at('day'), say: F('Many clients think in days. Eight hours at the floor gives a <b>day rate</b> of {d}.', { d: yen(FR_DAY) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate fz1-fr-day'); a.flash('fz1-fr-day');
      }, wait: 3400 },
      { line: fr.at('cmp', 'cmp1', 'cmp2'), say: F('The same income as an employee is {e} an hour. The floor is <b>{x}×</b> that, because it pays for unpaid hours, costs and risk.', { e: yen(FR_EMP), x: FR_X.toFixed(1) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate fz1-fr-day fz1-fr-cmp');
        a.css('fz1-fr-e0', 'width', (FR_EMP / FR_FLOOR * 100).toFixed(1) + '%'); a.css('fz1-fr-e1', 'width', '100%');
      }, wait: 4000 },
      { line: fr.at('price', 'price1', 'price2'), say: F('The floor is a minimum, not a price. If the market pays {m} and the value to the client is higher, <b>price up</b> from the floor.', { m: yen(FR_MKT) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-rate fz1-fr-day fz1-fr-scale');
      }, wait: 4000 },
      { line: fr.at('risk'), say: F('Watch the hours: at only {h} billable hours the floor jumps to <b>{r}</b>. A slow sales year raises your minimum.', { h: FR_H2, r: yen(FR_RAW2) }), run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-c3 fz1-fr-rate fz1-fr-day fz1-fr-scale'); a.flash('fz1-fr-c3');
      }, wait: 3800 },
      { say: 'Price from your <b>floor</b> up, never below it.', run: function (a) {
        frPaint(a, FR_TOWER + ' fz1-fr-calc fz1-fr-c1 fz1-fr-c2 fz1-fr-c3 fz1-fr-rate fz1-fr-day fz1-fr-scale fz1-fr-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'independent-loop': {
      facts: [
        ['Freelancer', 'Sells a defined piece of work (a site, a translation, a design) to several clients'],
        ['Contractor', 'Works inside a client team for a period and bills by the hour, day or month'],
        ['Consultant', 'Sells expertise: diagnosis, advice and help to reach an outcome'],
        ['Pipeline', 'The list of possible clients at each stage, from first contact to signed work'],
        ['Utilisation', 'Share of working time that is billed to clients; 50–70% is common for independents']
      ],
      pitfalls: [
        'Stopping all sales while busy with one project, then facing an empty month when it ends.',
        'Treating invoicing and follow-up as optional: unpaid work is a gift, not revenue.',
        'Starting work on a handshake before scope and price are written down.'
      ],
      uses: [
        'Planning your week: block fixed time for sales and admin, not only client work.',
        'Explaining to a client why your hourly rate is higher than a salary divided by hours.'
      ],
      interview: [
        { q: 'What changes most when you move from employee to independent?', a: 'You own the whole loop: finding and winning clients, contracts, delivery, billing and referrals. Delivery is only part of the week, so sales and admin need planned time.' },
        { q: 'How is a consultant different from a contractor?', a: 'A contractor mainly sells time inside the client’s team; a consultant sells expertise and is judged by the advice and the outcome, often on a fixed or phased fee.' }
      ]
    },
    'billable-hours': {
      facts: [
        ['Billable hour', 'An hour of work you can charge to a client'],
        ['Non-billable', 'Sales, proposals, admin, bookkeeping, learning, travel: needed but unpaid'],
        ['Utilisation rate', 'Billable hours ÷ working hours (here 1,080 ÷ 1,800 = 60%)'],
        ['Japan holidays', 'Japan has 16 national holidays a year; many clients also close at New Year']
      ],
      pitfalls: [
        'Pricing from 2,080 hours as if every week of the year were billable.',
        'Forgetting gaps between projects: the first months as an independent often have the most.',
        'Never measuring: track hours for a month to learn your real billable share.'
      ],
      uses: [
        'Input to your floor rate and to your yearly revenue target.',
        'Deciding when you are fully booked: above about 70% billable there is little time left for sales.'
      ],
      interview: [
        { q: 'Why can a freelancer not bill 40 hours every week?', a: 'Part of each week goes to sales, proposals, admin and learning, and some weeks go to holidays, sickness and gaps between projects. Realistic billable time is often 50–70% of working hours.' }
      ]
    },
    'floor-rate': {
      facts: [
        ['Floor rate', 'Lowest hourly rate that pays your income, business costs and tax set-aside'],
        ['Formula', 'Revenue = (income + costs) ÷ (1 − set-aside %); floor = revenue ÷ billable hours'],
        ['Day rate', 'Hourly rate × hours in your working day (often 8)'],
        ['Set-aside', 'Money kept for income tax, residence tax and insurance; the right % depends on your income and country']
      ],
      pitfalls: [
        'Copying a competitor’s rate without checking that it covers your own costs.',
        'Using salary ÷ 2,080 as the hourly rate: it ignores unpaid hours, costs and risk.',
        'Treating the floor as the price and never raising it toward the market or the value.'
      ],
      uses: [
        'A quick yes/no test for any offer: does the effective rate stay above the floor?',
        'A base for estimates, day rates and retainer prices.'
      ],
      interview: [
        { q: 'A client says your rate is three times their staff’s hourly pay. How do you answer?', a: 'Explain that the rate covers unpaid sales and admin time, holidays, equipment, insurance and the risk of gaps between projects, which an employer normally pays for. Then focus on the value of the result.' }
      ]
    }
  });
})();
