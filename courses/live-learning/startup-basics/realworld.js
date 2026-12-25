/* Startup Basics track: Real-world lessons (level 'pro'): a pivot decision, a seed pitch in Japan, and the
 * first enterprise customer in Japan. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes are [key, line] pairs and steps point at keys, so the Japanese copy stays aligned. Every step paints
 * its full end state (`when` + draw(a, k)), so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: realworld.css; shared styles in core.css).
 * People, companies and figures are fictional examples. General education, not legal or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fld = function (id, label, value) { return '<div class="field stb-fld" id="' + id + '"><i>' + label + '</i><b>' + value + '</b></div>'; };
  var S = [];
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'pro', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };

  /* ======================= 1. Persevere or Pivot? ======================= */
  (function () {
    var P = 'stb-pv-';
    var SALONS = [12, 28, 37, 40, 41, 40], PRICE = 8000, CHURN = 0.09, RUNWAY = 9;
    var MRR = SALONS[5] * PRICE, LEFT = Math.round(Math.pow(1 - CHURN, 12) * 100);
    if (MRR !== 320000 || LEFT !== 32 || SALONS.length !== 6) throw new Error('sb-pivot: data drifted');
    var bars = SALONS.map(function (v, m) {
      return '<div><i style="height:' + Math.round(v / 45 * 86) + 'px"></i><b>' + v + '</b><span>' + (m + 1) + '</span></div>';
    }).join('');
    var opt = function (id, x, y, head, text, verdict) {
      return I(P + id, x, y, '<div class="stb-h">' + head + '</div><div class="stb-txt">' + text + '</div>' +
        '<div class="stb-vd" id="' + P + id + 'v">' + verdict + '</div>', { w: 215, h: 86, cls: 'card gray stb-opt hidden' });
    };
    lesson({
      p: P, id: 'sb-pivot', title: 'Persevere or Pivot?', pillar: 'Decision',
      tag: 'A Tokyo startup with flat growth and one surprise signal: read the evidence, choose a <b>pivot</b>, and turn it into a test.',
      notes: [
        ['h1', '# Persevere or Pivot?'],
        ['p1', 'Case: Komichi Labs, Tokyo (fictional)'],
        ['', ''],
        ['h2', '# Read the numbers'],
        ['m1', '- Flat growth despite more effort'],
        ['m2', '- High churn: the bucket leaks'],
        ['s1', '- Look for a strong surprise signal'],
        ['', ''],
        ['h3', '# Options'],
        ['o1', '- Persevere · pivot · zoom in · stop'],
        ['o2', '- Judge by evidence and runway'],
        ['o3', '- Keep team, code and learning'],
        ['', ''],
        ['h4', '# Make it a test'],
        ['t1', '- Time box, sample, pass line'],
        ['', ''],
        ['h5', '# Japan: protect trust'],
        ['j1', '- Early notice and a data export']
      ],
      html:
        I(P + 'sit', 20, 18, '<div class="stb-h">Komichi Labs · salon booking app</div>' + fld(P + 'f1', 'Since launch', '6 months') +
          fld(P + 'f2', 'Paying salons', '40 × ¥8,000') + fld(P + 'f3', 'MRR', '¥320,000') + fld(P + 'f4', 'Monthly churn', '9%') +
          fld(P + 'f5', 'Runway left', '9 months'), { w: 300, cls: 'card blue stb-cmp hidden' }) +
        I(P + 'spark', 20, 206, '<div class="stb-h">Paying salons, month 1–6</div><div class="stb-bars">' + bars + '</div>', { w: 300, cls: 'card gray hidden' }) +
        I(P + 'jp', 20, 206, '<div class="stb-h">Japan: protect trust</div><div class="stb-txt">Tell salons early and in person · three months’ notice · ' +
          'free data export · help moving to another tool</div>', { w: 300, cls: 'card purple hidden' }) +
        I(P + 'sig', 340, 18, '<div class="stb-h">Surprise signal</div><div class="stb-txt"><b>5 dental clinics</b> use the small intake-form feature every day and ask to pay more.</div>',
          { w: 440, cls: 'card green hidden' }) +
        opt('o1', 340, 112, 'Persevere', 'More sales visits to salons', 'no new evidence') +
        opt('o2', 565, 112, 'Segment pivot', 'Same app, sold to clinics', 'built for salons') +
        opt('o3', 340, 206, 'Zoom-in pivot', 'Only the form feature', 'strong daily use') +
        opt('o4', 565, 206, 'Stop', 'Close and return the money', 'wastes the signal') +
        I(P + 'test', 340, 304, '<div class="stb-h">Pivot test</div><div class="stb-txt">4 weeks · 10 clinics · pass if <b>5 pay ¥10,000</b> a month</div>',
          { w: 440, cls: 'card amber hidden' }) +
        moral(P + 'moral', 'Pivot on evidence, and keep what already works'),
      when: { sit: 0, f1: 0, f2: 0, f3: 0, f4: 2, f5: 5, spark: [1, 8], jp: 8, sig: 3, o1: 4, o2: 4, o3: 4, o4: 4, o1v: 5, o2v: 5, o3v: 5, o4v: 5, test: 7, moral: 9 },
      steps: [
        { l: ['h1', 'p1'], say: 'Komichi Labs in Tokyo built a booking app for hair salons. Six months in, <b>40 salons</b> pay ¥8,000 a month.' },
        { l: ['h2', 'm1'], say: 'Growth has gone <b>flat</b>: 37, 40, 41, 40 salons. More sales visits are not moving the line.' },
        { l: ['m2'], say: 'Churn is <b>9% a month</b>. At that rate only about 32% of today’s salons would still be customers after a year.', w: 3800 },
        { l: ['s1'], say: 'One surprise: <b>5 dental clinics</b> use a small intake-form feature every day, and ask for more.' },
        { l: ['h3', 'o1'], say: 'The team lists four options: <b>persevere</b>, pivot to clinics, zoom in on the form feature, or stop.' },
        { l: ['o2'], say: 'They judge each by <b>evidence</b> and a runway of 9 months. Persevering has no new evidence; stopping wastes a strong signal.', w: 4000 },
        { l: ['o3'], say: 'Choice: a <b>zoom-in pivot</b> on forms, sold to clinics. They keep the team, much of the code and what they learned.', w: 3800 },
        { l: ['h4', 't1'], say: 'A pivot is a new hypothesis, so it gets a test: <b>4 weeks, 10 clinics</b>, pass if 5 pay ¥10,000 a month.' },
        { l: ['h5', 'j1'], say: 'In Japan, trust travels: they tell salon customers early, give <b>three months’ notice</b> and a free data export.', w: 3800 },
        { say: 'Pivot on <b>evidence</b>, and keep what already works.' }
      ],
      draw: function (a, k) {
        var T = { o1: 'red', o2: 'amber', o3: 'amber', o4: 'gray' };
        Object.keys(T).forEach(function (o) {
          var pick = k >= 6 && (o === 'o2' || o === 'o3');
          tone(a, P + o, pick ? 'green' : k >= 5 ? T[o] : 'gray');
          cls(a, P + o, 'stb-pick', pick); cls(a, P + o, 'stb-fade', k >= 6 && !pick);
        });
        cls(a, P + 'spark', 'stb-flat', k >= 1);
        cls(a, P + 'f4', 'stb-bad', k >= 2);
        if (k === 2) a.flash(P + 'f4'); if (k === 3) a.flash(P + 'sig'); if (k === 6) a.flash(P + 'o2 ' + P + 'o3');
        if (k === 7) a.flash(P + 'test'); if (k === 8) a.flash(P + 'jp');
      }
    });
  })();

  /* ======================= 2. Pitching Investors in Japan ======================= */
  (function () {
    var P = 'stb-jp-';
    var NAMES = ['Problem', 'Solution', 'Why now', 'Market', 'Product', 'Traction', 'Business model', 'Competition', 'Team', 'The ask'];
    var SCRAMBLE = [6, 2, 9, 0, 4, 8, 1, 5, 3, 7];
    var CLINICS = 120, PRICE = 10000, ASK = 100, BURN = 5.5, GOAL = 500;
    var MRR = CLINICS * PRICE, MONTHS = Math.round(ASK / BURN), GOAL_MRR = GOAL * PRICE;
    var sorted = SCRAMBLE.slice().sort(function (x, y) { return x - y; }).join();
    if (MRR !== 1200000 || MONTHS !== 18 || GOAL_MRR !== 5000000 || sorted !== '0,1,2,3,4,5,6,7,8,9') throw new Error('sb-japan-pitch: data drifted');
    var pos = function (slot) { return [20 + (slot % 5) * 152, 22 + Math.floor(slot / 5) * 64]; };
    var tiles = NAMES.map(function (name, i) {
      var p = pos(SCRAMBLE[i]);
      return I(P + 's' + i, p[0], p[1], '<b>' + (i + 1) + '</b><span>' + name + '</span>', { w: 140, h: 52, cls: 'stb-slide gray hidden' });
    }).join('');
    var card = function (id, x, y, head, body, t) {
      return I(P + id, x, y, '<div class="stb-h">' + head + '</div>' + body, { w: 240, cls: 'card ' + t + ' hidden' });
    };
    lesson({
      p: P, id: 'sb-japan-pitch', title: 'Pitching Investors in Japan', pillar: 'Pitch',
      tag: 'A seed deck in <b>story order</b>, a clear ask, and what is different when you raise money in Japan.',
      notes: [
        ['h1', '# Pitching Investors in Japan'],
        ['p1', 'Case: Komichi Labs seed round (fictional)'],
        ['', ''],
        ['h2', '# Deck order (10 slides)'],
        ['d1', '- Problem · solution · why now'],
        ['d2', '- Market · product'],
        ['d3', '- Traction · model · competition · team · ask'],
        ['', ''],
        ['h3', '# Slides that decide'],
        ['x1', '- Traction: real numbers, not forecasts'],
        ['x2', '- Ask: amount, runway, milestone'],
        ['', ''],
        ['h4', '# Japan specifics'],
        ['i1', '- VCs, CVCs and angels'],
        ['i2', '- J-KISS: a common seed convertible'],
        ['i3', '- CVC: doors open, some limits'],
        ['q1', '- Deck and Q&A in Japanese and English'],
        ['', ''],
        ['c9', 'General education: check the official source']
      ],
      html:
        tiles +
        card('trac', 20, 150, 'Traction', fld(P + 'tr1', 'Clinics', '120') + fld(P + 'tr2', 'MRR', '¥1.2M') + fld(P + 'tr3', 'Monthly churn', '2%'), 'green stb-cmp') +
        card('ask', 280, 150, 'The ask', '<div class="stb-txt"><b>¥100M</b> on J-KISS · about 18 months at ¥5.5M net burn · goal: 500 clinics, ¥5M MRR</div>', 'amber') +
        card('who', 540, 150, 'Who to pitch', '<div class="stb-flow"><span class="stb-chip blue">VC</span><span class="stb-chip purple">CVC</span>' +
          '<span class="stb-chip green">Angels</span></div><div class="stb-sm" style="margin-top:5px">CVC = the venture arm of a large company</div>', 'blue') +
        card('kiss', 20, 284, 'J-KISS', '<div class="stb-txt">A standard seed convertible in Japan. It turns into shares at the next priced round.</div>', 'purple') +
        card('cvc', 280, 284, 'CVC trade-off', '<div class="stb-txt"><b>+</b> customers and partners<br><b>−</b> may limit deals with its rivals</div>', 'gray') +
        card('qa', 540, 284, 'Q&A prep', '<div class="stb-txt">Deck in Japanese and English. Expect detailed questions on the plan and the numbers.</div>', 'red') +
        moral(P + 'moral', 'Tell a story with proof, then ask for a clear amount and milestone'),
      when: { s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0, s8: 0, s9: 0, trac: 3, ask: 4, who: 5, kiss: 6, cvc: 7, qa: 8, moral: 9 },
      steps: [
        { l: ['h1', 'p1'], say: 'Komichi Labs, now selling form typing to clinics, is raising its seed round. The first draft of the deck is in <b>random order</b>.' },
        { l: ['h2', 'd1', 'd2'], say: 'Tell it as a story: <b>problem first</b>, then solution, why now, market and product. Investors buy the problem before the product.', w: 3800 },
        { l: ['d3'], say: 'Then proof and plan: traction, business model, competition, team, and <b>the ask</b> last.' },
        { l: ['h3', 'x1'], say: '<b>Traction</b> is the slide investors study most: 120 clinics, ¥1.2M MRR, 2% monthly churn. Real numbers beat forecasts.', w: 3800 },
        { l: ['x2'], say: '<b>The ask</b>: ¥100M. At ¥5.5M net burn that is about 18 months, enough to reach 500 clinics before a Series A.', w: 3800 },
        { l: ['h4', 'i1'], say: 'Who to pitch in Japan: independent <b>VCs</b>, <b>CVCs</b> (the venture arms of large companies) and angel investors.' },
        { l: ['i2', 'c9'], say: 'Many seed deals in Japan use <b>J-KISS</b>, a standard convertible contract. The share price is set later, at the next round.', w: 3800 },
        { l: ['i3'], say: 'A CVC can open doors to <b>customers</b>, but it may limit work with its rivals. Ask before you sign.' },
        { l: ['q1'], say: 'Prepare the deck and the Q&A in <b>Japanese and English</b>, and expect detailed questions on the plan and the numbers.', w: 3800 },
        { say: 'Tell a <b>story</b> with proof, then ask for a clear amount and milestone.' }
      ],
      draw: function (a, k) {
        NAMES.forEach(function (n, i) {
          var p = pos(k >= 1 ? i : SCRAMBLE[i]), id = P + 's' + i;
          a.move(id, p[0], p[1]);
          tone(a, id, k === 0 ? 'gray' : i < 5 ? 'blue' : 'green');
          cls(a, id, 'stb-hot', (k === 3 && i === 5) || (k === 4 && i === 9));
          cls(a, id, 'stb-fade', (k === 1 && i >= 5) || (k === 2 && i < 5));
        });
        if (k === 3) a.flash(P + 'trac'); if (k === 4) a.flash(P + 'ask'); if (k === 5) a.flash(P + 'who');
        if (k === 6) a.flash(P + 'kiss'); if (k === 7) a.flash(P + 'cvc'); if (k === 8) a.flash(P + 'qa');
      }
    });
  })();

  /* ======================= 3. Your First Enterprise Customer ======================= */
  (function () {
    var P = 'stb-ep-';
    var BEFORE = 10, AFTER = 4.2, GOAL = 0.5, CLINICS = 30, FEE = 30000;
    var CUT = Math.round((1 - AFTER / BEFORE) * 100), YEAR = CLINICS * FEE * 12;
    if (CUT !== 58 || CUT / 100 < GOAL || YEAR !== 10800000) throw new Error('sb-enterprise-poc: data drifted');
    var NODES = [['Front-desk team', 'uses it · champion'], ['Section manager', 'kachō · first approval'], ['Department head', 'buchō · owns the budget'],
      ['IT & security', 'can say no'], ['Executive', 'final approval']];
    var x = function (i) { return 20 + i * 156; };
    var nodes = '', wires = '';
    NODES.forEach(function (nd, i) {
      nodes += I(P + 'n' + i, x(i), 24, '<b>' + nd[0] + '</b><span>' + nd[1] + '</span>' + (i ? '<i class="stb-stamp" id="' + P + 'st' + i + '">✓</i>' : ''),
        { w: 136, cls: 'stb-node2 ' + (i ? 'gray' : 'green') + ' hidden' });
      if (i) wires += wire(P + 'w' + i, 'M ' + (x(i) - 18) + ' 56 L ' + (x(i) - 2) + ' 56');
    });
    var months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map(function (m, i) {
      return '<span class="' + (i === 0 ? 'stb-m0' : i >= 9 ? 'stb-mb' : '') + '">' + m + '</span>';
    }).join('');
    lesson({
      p: P, id: 'sb-enterprise-poc', title: 'Your First Enterprise Customer in Japan', pillar: 'Sales',
      tag: 'Avoid the endless free pilot: make the PoC <b>paid, measured</b> and tied to a decision, and learn how approval travels.',
      notes: [
        ['h1', '# Your First Enterprise Customer'],
        ['p1', 'Case: Midori Health, 30 clinics (fictional)'],
        ['', ''],
        ['h2', '# The PoC trap'],
        ['f1', '- Free, no goal, no end date'],
        ['f2', '- Pilots that never become contracts'],
        ['g1', '- Paid PoC: fee, time box, success goal'],
        ['g2', '- Goal met → contract, agreed up front'],
        ['', ''],
        ['h3', '# How the decision is made'],
        ['s1', '- Map users, approvers, blockers'],
        ['s2', '- Ringi: written proposal, approved in turn'],
        ['s3', '- Security check sheet: reuse your answers'],
        ['', ''],
        ['h4', '# Timing'],
        ['b1', '- Many firms: fiscal year April–March'],
        ['', ''],
        ['h5', '# Result'],
        ['r1', '- Measure against the goal you agreed']
      ],
      html:
        svg(wires) + nodes +
        I(P + 'one', 20, 104, 'One voice, not a decision', { w: 136, cls: 'stb-tag amber hidden' }) +
        I(P + 'free', 20, 146, '<div class="stb-h">Free PoC?</div><div class="stb-txt">No fee · no goal · no end date → it can run for months and never become a contract.</div>',
          { w: 370, cls: 'card red hidden' }) +
        I(P + 'paid', 20, 146, '<div class="stb-h">Paid PoC proposal</div>' + fld(P + 'p1', 'Length', '3 months') + fld(P + 'p2', 'Fee', '¥1.5M') +
          fld(P + 'p3', 'Goal', 'entry time −50%') + fld(P + 'p4', 'If the goal is met', 'annual contract') +
          fld(P + 'p5', 'Result', '10 → 4.2 min (−58%) ✓'), { w: 370, cls: 'card green stb-cmp hidden' }) +
        I(P + 'deal', 20, 330, 'Contract: 30 clinics × ¥30,000 × 12 = <b>¥10.8M</b> a year', { w: 370, cls: 'stb-note hidden' }) +
        I(P + 'sec', 410, 146, '<div class="stb-h">Security check sheet</div><div class="stb-txt">Data location, encryption, access logs, incident contacts… ' +
          'Write standard answers once and reuse them.</div>', { w: 370, cls: 'card blue hidden' }) +
        I(P + 'fy', 410, 262, '<div class="stb-h">Budget timing</div><div class="stb-months">' + months + '</div><div class="stb-txt">Many companies run an April–March year. ' +
          'Next year’s budget is often decided months before April: ask early.</div>', { w: 370, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Make the PoC paid, measured and tied to a decision'),
      when: { n0: 0, one: [0, 3], n1: 3, n2: 3, n3: 3, n4: 3, w1: 3, w2: 3, w3: 3, w4: 3, st1: 4, st2: 4, st3: 4, st4: 4,
        free: [1, 2], paid: 2, p1: 2, p2: 2, p3: 2, p4: 2, p5: 7, deal: 7, sec: 5, fy: 6, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Midori Health, a group of 30 clinics, loves Komichi’s demo. The front-desk team says “let’s try it!” That is <b>one voice</b>, not a decision.', w: 3800 },
        { l: ['h2', 'f1', 'f2'], say: 'They suggest a <b>free PoC</b> (proof of concept) with no goal and no end date. Many startups get stuck in pilots like this for months.', w: 3800 },
        { l: ['g1', 'g2'], say: 'Komichi proposes a <b>paid PoC</b> instead: 3 months, ¥1.5M, goal: cut entry time by 50%. If the goal is met, an annual contract follows.', w: 4000 },
        { l: ['h3', 's1'], say: 'They map the <b>stakeholders</b>: who uses it, who approves, who can say no. The front-desk team is the champion, not the buyer.', w: 3800 },
        { l: ['s2'], say: 'Big decisions travel as a <b>ringi</b>: a written proposal that each manager reviews and approves in turn.' },
        { l: ['s3'], say: 'IT sends a long <b>security check sheet</b>. Komichi writes standard answers once and reuses them with every customer.' },
        { l: ['h4', 'b1'], say: 'Many Japanese companies run an <b>April–March</b> fiscal year, and next year’s budget is often decided months earlier. Ask early.', w: 3800 },
        { l: ['h5', 'r1'], say: 'The PoC cuts entry time from 10 to 4.2 minutes, <b>−58%</b>. Goal met, so the group signs: 30 clinics × ¥30,000 a month = ¥10.8M a year.', w: 4200 },
        { say: 'Make the PoC <b>paid, measured</b> and tied to a decision.' }
      ],
      draw: function (a, k) {
        [1, 2, 3, 4].forEach(function (i) {
          cls(a, P + 'w' + i, 'drawn', k >= 3);
          tone(a, P + 'n' + i, k >= 4 ? 'green' : 'gray');
        });
        if (k === 4 && !a.instant) {
          a.hide(P + 'st1 ' + P + 'st2 ' + P + 'st3 ' + P + 'st4');
          tone(a, P + 'n1 ' + P + 'n2 ' + P + 'n3 ' + P + 'n4', 'gray');
          [1, 2, 3, 4].forEach(function (i) {
            a.later(450 * i, function () { a.show(P + 'st' + i); tone(a, P + 'n' + i, 'green'); a.send(P + 'n' + (i - 1), P + 'n' + i, 'Ringi'); });
          });
        }
        cls(a, P + 'p5', 'stb-key', k >= 7);
        if (k === 1) a.flash(P + 'free'); if (k === 2) a.flash(P + 'paid'); if (k === 5) a.flash(P + 'sec'); if (k === 6) a.flash(P + 'fy'); if (k === 7) a.flash(P + 'deal');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-pivot': {
      facts: [
        ['Pivot', 'A change in strategy that keeps what you learned: new segment, new problem, or a narrower product'],
        ['Zoom-in pivot', 'One feature becomes the whole product'],
        ['Customer-segment pivot', 'The same product sold to a different group that values it more'],
        ['Persevere', 'Keep the strategy because the evidence supports it, not out of hope']
      ],
      pitfalls: [
        'Pivoting every month, so no test runs long enough to teach anything.',
        'Persevering for pride or sunk cost when the numbers are flat.',
        'Dropping existing customers suddenly; in Japan especially, reputation spreads in small industries.'
      ],
      uses: [
        'A monthly “persevere or pivot” review with the team and the board.',
        'New-business units in large companies deciding which pilot to keep funding.'
      ],
      interview: [
        { q: 'How do you decide whether to pivot?', a: 'I compare evidence to the pass lines we set: retention, growth and willingness to pay. If they stay flat and a stronger signal appears elsewhere, I pivot toward it and set a time-boxed test, keeping runway in mind.' }
      ]
    },
    'sb-japan-pitch': {
      facts: [
        ['Seed round', 'An early round, raised to reach product-market fit; sizes vary widely by company and year'],
        ['CVC', 'Corporate venture capital: the investment arm of a large company'],
        ['J-KISS', 'A standard convertible contract for seed deals, widely used in Japan'],
        ['Traction', 'Evidence of demand: revenue, active users, retention, growth'],
        ['Use of funds', 'What the money buys and which milestone it reaches before the next round']
      ],
      pitfalls: [
        'Opening with the product demo before the audience cares about the problem.',
        'An ask with no milestone: investors want to know what the money proves.',
        'Taking CVC money without reading limits on working with the parent company’s rivals.'
      ],
      uses: [
        'Seed and Series A pitches, accelerator demo days, and corporate partnership pitches.',
        'Internal pitches for new-business budgets inside large Japanese companies use the same structure.'
      ],
      interview: [
        { q: 'What should the last slide of a seed deck say?', a: 'The ask: how much, on what instrument, how many months of runway it buys, and the milestone it reaches, for example “¥100M, 18 months, 500 clinics”.' }
      ]
    },
    'sb-enterprise-poc': {
      facts: [
        ['PoC', 'Proof of concept: a short trial to show the product works for this customer'],
        ['Ringi (稟議)', 'A written proposal circulated for approval by each responsible manager in turn'],
        ['Champion', 'The person inside the customer who wants you to win and helps you through the process'],
        ['Security check sheet', 'A questionnaire about data handling and security that many enterprises send to vendors'],
        ['Fiscal year', 'Many Japanese companies use April–March; budgets are planned before it starts']
      ],
      pitfalls: [
        'Free pilots with no success goal or decision date (“PoC purgatory”).',
        'Selling only to the enthusiastic user and never meeting the budget owner.',
        'Missing the budget cycle, so a successful pilot waits a year for money.'
      ],
      uses: [
        'B2B startups selling to hospitals, manufacturers, banks and local governments.',
        'Partnership pilots between startups and large companies.'
      ],
      interview: [
        { q: 'How do you stop a PoC from dragging on?', a: 'Agree in writing on a fee, a fixed period, a measurable goal and what happens if the goal is met, and meet the decision makers and the security team early.' }
      ]
    }
  });
})();
