/* Startup Basics track: Foundations lessons (level 'core'): start with a problem, find the customer,
 * size the market, test with an MVP. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Each lesson lists its notes as [key, line] pairs, and steps point at note keys (never at text), so the
 * Japanese copy stays aligned. Every step paints its full end state: `when` says from which step each item
 * is visible, and draw(a, k) sets the rest for step k, so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: core.css holds the shared styles).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  /* lesson(o): o.p = id prefix; o.notes = [[key, line]]; o.when = { suffix: fromStep | [from, to) };
     o.steps = [{ l: [note keys], say, w }]; o.draw(a, k) paints everything `when` does not. */
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'core', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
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

  /* ======================= 1. Start With a Problem ======================= */
  (function () {
    var P = 'stb-pf-';
    /* idea: [letter, times a month, pain 1-5] */
    var IDEAS = { a: [1, 2], c: [4, 3], b: [20, 4] };
    var score = function (k) { return IDEAS[k][0] * IDEAS[k][1]; };
    var HOURS = 2 * 1 * 20; /* 2 staff x 1 h x 20 working days */
    if (score('a') !== 2 || score('c') !== 12 || score('b') !== 80 || score('b') / score('a') !== 40 || HOURS !== 40) throw new Error('sb-problem-first: data drifted');
    /* plot area: origin (60, 340), 350 px wide for 0-25 a month, 300 px high for pain 0-5 */
    var px = function (k) { return Math.round(60 + IDEAS[k][0] / 25 * 350) - 16; };
    var py = function (k) { return Math.round(340 - IDEAS[k][1] / 5 * 300) - 16; };
    var dot = function (k, t) { return I(P + 'd' + k, px(k), py(k), k.toUpperCase(), { w: 32, h: 32, cls: 'stb-dot ' + t + ' hidden' }); };
    var row = function (k, idea, t) {
      return '<div class="stb-tr" id="' + P + 'r' + k + '"><i class="stb-lt ' + t + '">' + k.toUpperCase() + '</i><span>' + idea + '</span>' +
        '<b>' + IDEAS[k][0] + '</b><b>' + IDEAS[k][1] + '</b><b class="stb-sc" id="' + P + 's' + k + '">' + score(k) + '</b></div>';
    };
    lesson({
      p: P, id: 'sb-problem-first', title: 'Start With a Problem', pillar: 'Problem',
      tag: 'Score problems by <b>how often</b> they happen and <b>how much</b> they hurt, before you think about a solution.',
      notes: [
        ['h1', '# Start With a Problem'],
        ['p1', 'Many founders start with a solution they like'],
        ['p2', 'Customers only pay to remove a real problem'],
        ['', ''],
        ['h2', '# Score each problem'],
        ['s1', '- How often does it happen?'],
        ['s2', '- How painful is it? (1–5)'],
        ['s3', '- Score = frequency × pain'],
        ['', ''],
        ['h3', '# Look for proof'],
        ['w1', '- People already spend time or money on it'],
        ['w2', '- A workaround (Excel, extra staff) is a good sign'],
        ['', ''],
        ['h4', '# Write the problem down'],
        ['t1', '- [Who] struggles to [do what]'],
        ['t2', '- because [why], which costs [how much]']
      ],
      html:
        I(P + 'sol', 450, 40, '<div class="stb-h">Aya’s first idea</div><div class="stb-big">An AI app that plans your weekend hobbies</div>' +
          '<div class="stb-q">Who needs it? How often?</div>', { w: 330, cls: 'card purple hidden' }) +
        I(P + 'chart', 20, 20, '<div class="stb-plot"></div><span class="stb-ax stb-axx">How often (times a month) →</span>' +
          '<span class="stb-ax stb-axy">How painful →</span><span class="stb-tk" style="left:36px;top:326px">0</span>' +
          '<span class="stb-tk" style="left:380px;top:326px">25</span><span class="stb-tk" style="left:24px;top:14px">5</span>',
          { w: 410, h: 360, cls: 'stb-chart hidden' }) +
        I(P + 'low', 66, 306, 'Rare and mild: nice to have', { w: 200, cls: 'stb-sm hidden' }) +
        I(P + 'quad', 236, 41, '<span>Often and painful: <b>hair on fire</b></span>', { w: 173, h: 149, cls: 'stb-quad hidden' }) +
        dot('a', 'gray') + dot('c', 'amber') + dot('b', 'green') +
        I(P + 'tbl', 450, 20, '<div class="stb-tr stb-th"><i></i><span>Problem</span><b>Per month</b><b>Pain</b><b class="stb-sc" id="' + P + 'sh">Score</b></div>' +
          row('a', 'Weekend hobby plans', 'gray') + row('c', 'Restaurant shift swaps', 'amber') +
          row('b', 'Re-typing clinic forms', 'green'), { w: 330, cls: 'card gray stb-tbl hidden' }) +
        I(P + 'proof', 450, 208, '<div class="stb-h">Proof: a workaround already costs time</div>' +
          '<div class="stb-eq">2 staff × 1 h × 20 days = <b>40 h</b> a month</div>', { w: 330, cls: 'card amber hidden' }) +
        I(P + 'stmt', 450, 296, '<div class="stb-h">Problem statement</div><div class="stb-txt"><b>Clinic front-desk staff</b> struggle to ' +
          '<b>enter paper intake forms</b> because <b>their system cannot read paper</b>, which costs <b>40 hours a month</b>.</div>',
          { w: 330, cls: 'card green hidden' }) +
        moral(P + 'moral', 'Fall in love with the problem, not your solution'),
      when: { sol: [0, 1], chart: 1, low: 2, quad: 4, da: 2, dc: 3, db: 4, tbl: 2, ra: 2, rc: 3, rb: 4, sh: 5, sa: 5, sc: 5, sb: 5, proof: 6, stmt: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Aya wants to build an <b>AI hobby planner</b>. It is a fun idea, but she cannot say who needs it, or how often.' },
        { l: ['p2', 'h2'], say: 'She steps back and lists <b>problems</b> instead. Each one goes on a chart: how often it happens and how much it hurts.' },
        { l: ['s1'], say: 'Problem A, weekend plans: about <b>once a month</b>, and it hurts little (2 of 5). Bottom left: nice to have.' },
        { l: ['s2'], say: 'Problem C, restaurant shift swaps in a chat: <b>4 times a month</b>, pain 3. Real, but mild.' },
        { l: ['s1', 's2'], say: 'Problem B: clinic staff re-type paper intake forms <b>every working day</b>, pain 4. The top right is where startups win.', w: 3800 },
        { l: ['s3'], say: 'Multiply: A = 1 × 2 = <b>2</b>, C = 4 × 3 = <b>12</b>, B = 20 × 4 = <b>80</b>. B is 40 times stronger than A.', w: 3800 },
        { l: ['h3', 'w1', 'w2'], say: 'Proof: clinics already pay for B with time, <b>2 staff × 1 h × 20 days = 40 h</b> a month. A workaround means real pain.', w: 3800 },
        { l: ['h4', 't1', 't2'], say: 'Aya writes it as one sentence: who, what, why and the cost. Now she can <b>test it</b> with real clinics.', w: 3800 },
        { say: 'Fall in love with the <b>problem</b>, not your solution.' }
      ],
      draw: function (a, k) {
        cls(a, P + 'rb', 'stb-win', k >= 5);
        tone(a, P + 'tbl', k >= 5 ? 'green' : 'gray');
        if (k === 2) a.flash(P + 'da'); if (k === 3) a.flash(P + 'dc'); if (k === 4) a.flash(P + 'db ' + P + 'quad');
        if (k === 5) a.flash(P + 'sb'); if (k === 6) a.flash(P + 'proof'); if (k === 7) a.flash(P + 'stmt');
      }
    });
  })();

  /* ======================= 2. Who Is the Customer? ======================= */
  (function () {
    var P = 'stb-cs-';
    var CLINIC = [1, 4, 6, 9, 12, 15, 19, 22, 25, 28, 30, 33, 37, 40, 43, 46];
    var PAPER = [4, 9, 12, 19, 25, 30, 37, 43, 46];
    var TRIED = [9, 25, 37, 46];
    var sub = function (x, y) { return x.every(function (v) { return y.indexOf(v) >= 0; }); };
    var COUNTS = [48, CLINIC.length, PAPER.length, TRIED.length];
    if (COUNTS.join() !== '48,16,9,4' || !sub(PAPER, CLINIC) || !sub(TRIED, PAPER)) throw new Error('sb-customer-segments: data drifted');
    var dots = '';
    for (var i = 0; i < 48; i++) {
      dots += '<i class="stb-pp' + (CLINIC.indexOf(i) >= 0 ? ' stb-isc' : '') + (PAPER.indexOf(i) >= 0 ? ' stb-isp' : '') +
        (TRIED.indexOf(i) >= 0 ? ' stb-ist' : '') + '"></i>';
    }
    var LABELS = ['All small businesses: ', 'Clinics: ', 'Clinics still on paper forms: ', 'Already tried a fix: '];
    var chk = function (n, text) { return '<div class="stb-ck" id="' + P + 'c' + n + '"><b>✓</b>' + text + '</div>'; };
    lesson({
      p: P, id: 'sb-customer-segments', title: 'Who Is the Customer?', pillar: 'Customers',
      tag: 'Narrow “everyone” to a <b>segment</b> that shares one pain, then find the <b>early adopters</b> inside it.',
      notes: [
        ['h1', '# Who Is the Customer?'],
        ['p1', '“Everyone” is not a customer segment'],
        ['', ''],
        ['h2', '# Narrow it down'],
        ['f1', '- Same job, same pain'],
        ['f2', '- Can be reached through one channel'],
        ['f3', '- Has a budget to pay'],
        ['', ''],
        ['h3', '# Early adopters'],
        ['e1', '- Have the problem and know it'],
        ['e2', '- Already tried to fix it'],
        ['e3', '- Will try an unfinished product'],
        ['', ''],
        ['h4', '# In B2B, three roles'],
        ['r1', '- User: works with it every day'],
        ['r2', '- Buyer: decides to buy'],
        ['r3', '- Payer: the budget it comes from']
      ],
      html:
        I(P + 'cnt', 20, 18, '', { w: 380, cls: 'stb-cnt hidden' }) +
        I(P + 'grid', 20, 58, dots, { w: 380, h: 280, cls: 'stb-grid hidden' }) +
        I(P + 'path', 20, 352, '', { w: 380, cls: 'stb-path hidden' }) +
        I(P + 'all', 420, 70, '<div class="stb-h">Customer: “everyone”</div><div class="stb-txt">No shared pain, no single message, ' +
          'and no channel that reaches them all.</div>', { w: 360, cls: 'card red hidden' }) +
        I(P + 'list', 420, 18, '<div class="stb-h">Early adopter checklist</div>' + chk(0, 'Has the problem') + chk(1, 'Knows it is a problem') +
          chk(2, 'Already tried to fix it') + chk(3, 'Has a budget to pay'), { w: 360, cls: 'card green hidden' }) +
        I(P + 'who', 420, 18, '<div class="stb-h">Persona: Kato Yumi</div><div class="stb-txt">Front-desk lead at a three-doctor clinic<br>' +
          'Re-types about 30 forms a day<br>Tried: an Excel macro<br>Wants: to go home on time</div>', { w: 360, cls: 'card blue hidden' }) +
        I(P + 'beach', 420, 172, '<div class="stb-h">Beachhead first</div><div class="stb-flow"><span class="stb-chip green">4 early adopters</span>' +
          '<span class="stb-arr">→</span><span class="stb-chip amber">9 on paper</span><span class="stb-arr">→</span>' +
          '<span class="stb-chip blue">16 clinics</span></div>', { w: 360, cls: 'card gray hidden' }) +
        I(P + 'roles', 420, 292, '<div class="stb-h">Three roles in one clinic</div><div class="stb-roles">' +
          '<div><b>User</b><span>front-desk staff</span></div><div><b>Buyer</b><span>clinic director</span></div>' +
          '<div><b>Payer</b><span>clinic budget</span></div></div>', { w: 360, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'A narrow segment you can reach beats “everyone”'),
      when: { cnt: 0, grid: 0, path: 0, all: [0, 1], list: [4, 7], c0: 4, c1: 4, c2: 4, c3: 4, who: 7, beach: 5, roles: 6, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Aya says her customer is “every small business”. That is <b>48 kinds</b> of business with different problems.' },
        { l: ['h2', 'f1'], say: 'Narrow by the problem: only <b>clinics</b> re-type patient intake forms. 16 of the 48 remain.' },
        { l: ['f2', 'f3'], say: 'Next, clinics that still use <b>paper forms</b>. They share the pain and meet the same suppliers: 9 remain.' },
        { l: ['h3', 'e1', 'e2'], say: 'Four clinics have <b>already tried a fix</b>: an Excel macro, a temp worker. These are her early adopters.' },
        { l: ['e3'], say: 'Early adopters forgive rough edges because the pain is big. They will <b>try it, give feedback</b> and may pay early.' },
        { l: ['h2'], say: 'Start with a <b>beachhead</b>: win the 4, then the 9, then all 16 clinics. Each win makes the next one easier.' },
        { l: ['h4', 'r1', 'r2', 'r3'], say: 'In a clinic, front-desk staff <b>use</b> it, the director <b>decides</b>, and the clinic budget <b>pays</b>. Each needs its own message.', w: 3800 },
        { l: ['e1', 'r1'], say: 'From real talks, Aya writes a short <b>persona</b>: Ms. Kato, front-desk lead at a three-doctor clinic.' },
        { say: 'A narrow segment you can <b>reach</b> beats “everyone”.' }
      ],
      draw: function (a, k) {
        var f = Math.min(k, 3);
        a.text(P + 'cnt', LABELS[f] + '<b>' + COUNTS[f] + '</b>');
        a.text(P + 'path', COUNTS.slice(0, f + 1).join(' → '));
        cls(a, P + 'grid', 'stb-f1', f === 1); cls(a, P + 'grid', 'stb-f2', f === 2); cls(a, P + 'grid', 'stb-f3', f >= 3);
        if (k >= 1 && k <= 3) a.flash(P + 'cnt');
        if (k === 4) a.flash(P + 'list'); if (k === 5) a.flash(P + 'beach'); if (k === 6) a.flash(P + 'roles'); if (k === 7) a.flash(P + 'who');
      }
    });
  })();

  /* ======================= 3. Sizing the Market ======================= */
  (function () {
    var P = 'stb-ms-';
    var PRICE = 120000;               /* yen a year per clinic (¥10,000 a month) */
    var TAM_N = 50000, SAM_N = 12000, SHARE = 0.05, YEARS = 3;
    var SOM_N = Math.round(SAM_N * SHARE);
    var TAM = TAM_N * PRICE, SAM = SAM_N * PRICE, SOM = SOM_N * PRICE;
    var PER_MONTH = Math.round(SOM_N / (YEARS * 12));
    if (TAM !== 6e9 || SAM !== 1.44e9 || SOM_N !== 600 || SOM !== 7.2e7 || PER_MONTH !== 17) throw new Error('sb-market-size: data drifted');
    var ring = function (id, x, y, d, label, t) {
      return I(P + id, x, y, '<div class="stb-rl">' + label + '</div>', { w: d, h: d, cls: 'stb-ring ' + t + ' hidden' });
    };
    var frm = function (id, y, head, eq, t) {
      return I(P + id, 380, y, '<div class="stb-h">' + head + '</div><div class="stb-eq">' + eq + '</div>', { w: 400, cls: 'card ' + t + ' hidden' });
    };
    lesson({
      p: P, id: 'sb-market-size', title: 'Sizing the Market', pillar: 'Market',
      tag: 'TAM, SAM and SOM built <b>bottom-up</b>: count the customers, multiply by the price, then take a share you can really win.',
      notes: [
        ['h1', '# Sizing the Market'],
        ['p1', 'Example figures, not real statistics'],
        ['', ''],
        ['h2', '# TAM: total addressable market'],
        ['t1', '- Everyone with the problem × price'],
        ['', ''],
        ['h3', '# SAM: serviceable market'],
        ['s1', '- The part you can serve today'],
        ['s2', '- Your channel, region, integrations'],
        ['', ''],
        ['h4', '# SOM: obtainable market'],
        ['o1', '- What you can win in 3–5 years'],
        ['o2', '- The number to plan with'],
        ['', ''],
        ['h5', '# Two ways to size'],
        ['d1', '- Top-down: big report × small %'],
        ['d2', '- Hard to check, easy to fool yourself'],
        ['b1', '- Bottom-up: customers × price × share'],
        ['b2', '- Every number can be checked'],
        ['c1', '- Check: can sales really win that many?']
      ],
      html:
        ring('tam', 30, 40, 320, '<b>TAM</b> ¥6.0B', 'blue') +
        ring('sam', 90, 160, 200, '<b>SAM</b> ¥1.44B', 'purple') +
        ring('som', 150, 280, 80, '<b>SOM</b>', 'green') +
        I(P + 'plan', 238, 300, 'Plan with this: <b>¥72M</b> a year', { w: 108, cls: 'stb-tag green hidden' }) +
        frm('ft', 20, 'TAM · every clinic with the problem', '50,000 clinics × ¥120,000 a year = <b>¥6.0B</b>', 'blue') +
        frm('fs', 96, 'SAM · on paper, using systems we connect to', '12,000 clinics × ¥120,000 = <b>¥1.44B</b>', 'purple') +
        frm('fo', 172, 'SOM · what we can win in 3 years', '5% of 12,000 = 600 clinics → <b>¥72M</b> a year', 'green') +
        I(P + 'top', 380, 256, '<div class="stb-h">Top-down ✗</div><div class="stb-txt stb-strike">“Healthcare IT is huge. We only need 1%.”</div>',
          { w: 195, cls: 'card red hidden' }) +
        I(P + 'bot', 585, 256, '<div class="stb-h">Bottom-up ✓</div><div class="stb-txt">customers × price × share: each number can be checked</div>',
          { w: 195, cls: 'card green hidden' }) +
        I(P + 'chk', 380, 364, 'Check: 600 ÷ 36 months ≈ <b>17 new clinics a month</b>', { w: 400, cls: 'stb-note hidden' }) +
        moral(P + 'moral', 'Size the market from customers × price, upward'),
      when: { tam: 1, sam: 2, som: 3, plan: 4, ft: 1, fs: 2, fo: 3, top: 5, bot: 6, chk: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Investors ask: <b>is the market big enough?</b> Aya answers with three nested circles, built up from customers.' },
        { l: ['h2', 't1'], say: 'TAM, the total addressable market: every clinic that takes intake forms. <b>50,000 × ¥120,000</b> a year = ¥6.0B.', w: 3800 },
        { l: ['h3', 's1', 's2'], say: 'SAM, the serviceable market: clinics she can serve today, still on paper and on systems she connects to. <b>12,000</b> clinics = ¥1.44B.', w: 4000 },
        { l: ['h4', 'o1'], say: 'SOM, the obtainable market: what she can win in 3 years. A <b>5%</b> share of SAM = 600 clinics = ¥72M a year.', w: 3800 },
        { l: ['o2'], say: 'SOM is the number to <b>plan with</b>. It sets hiring, sales targets and how much money to raise.' },
        { l: ['d1', 'd2'], say: '<b>Top-down</b> trap: “Healthcare IT is huge, we only need 1%.” Nobody can check where the 1% comes from.' },
        { l: ['b1', 'b2'], say: '<b>Bottom-up</b>: count × price × share. Every number can be checked with a list or a phone call.' },
        { l: ['c1'], say: 'Sanity check: 600 clinics in 36 months is about <b>17 new clinics a month</b>. Can her sales team do that?' },
        { say: 'Size the market from <b>customers × price</b>, not from a big report.' }
      ],
      draw: function (a, k) {
        var hot = ['', 'tam', 'sam', 'som', 'som'][k] || '';
        ['tam', 'sam', 'som'].forEach(function (r) { cls(a, P + r, 'stb-hot', r === hot); });
        if (k === 1) a.flash(P + 'ft'); if (k === 2) a.flash(P + 'fs'); if (k === 3) a.flash(P + 'fo'); if (k === 4) a.flash(P + 'plan');
        if (k === 5) a.flash(P + 'top'); if (k === 6) a.flash(P + 'bot'); if (k === 7) a.flash(P + 'chk');
      }
    });
  })();

  /* ======================= 4. The Minimum Viable Product ======================= */
  (function () {
    var P = 'stb-mv-';
    var FULL_W = 26, MVP_W = 2, LOOPS = FULL_W / MVP_W, TRIED = 3, PAID = 2;
    if (LOOPS !== 13 || PAID > TRIED) throw new Error('sb-mvp: data drifted');
    var blocks = '';
    for (var i = 0; i < LOOPS; i++) blocks += '<i></i>';
    var bar = function (id, label, w, val, t) {
      return '<div class="stb-brow" id="' + P + id + '"><span>' + label + '</span><div class="stb-track"><i class="stb-fill ' + t + '" style="width:' +
        Math.round(w / FULL_W * 100) + '%"></i></div><b>' + val + '</b></div>';
    };
    var type = function (id, y, head, text) {
      return I(P + id, 400, y, '<div class="stb-h">' + head + '</div><div class="stb-txt">' + text + '</div>', { w: 380, cls: 'card gray hidden' });
    };
    lesson({
      p: P, id: 'sb-mvp', title: 'The Minimum Viable Product', pillar: 'MVP',
      tag: 'An MVP is the <b>smallest experiment</b> that tests your riskiest assumption, not a small version of the final product.',
      notes: [
        ['h1', '# The Minimum Viable Product'],
        ['p1', 'Big build first = months before you learn'],
        ['', ''],
        ['h2', '# Find the riskiest assumption'],
        ['r1', '- If it is wrong, nothing else matters'],
        ['', ''],
        ['h3', '# MVP = the smallest test of it'],
        ['m1', '- An experiment, not a mini product'],
        ['t1', '- Landing page: do people click?'],
        ['t2', '- Concierge: do the service by hand'],
        ['t3', '- Wizard of Oz: looks automatic, a person does it'],
        ['', ''],
        ['h4', '# Build → Measure → Learn'],
        ['b1', '- Short loops beat one long build'],
        ['b2', '- Measure behaviour: sign-ups, payments']
      ],
      html:
        svg(wire(P + 'w1', 'M 152 197 L 246 197') + wire(P + 'w2', 'M 300 222 L 252 262') + wire(P + 'w3', 'M 148 262 L 100 222')) +
        I(P + 'time', 20, 20, '<div class="stb-h">Time until the first lesson learned</div>' + bar('bf', 'Full product', FULL_W, '26 weeks', 'red') +
          bar('bm', 'MVP test', MVP_W, '2 weeks', 'green') + '<div class="stb-blocks" id="' + P + 'blk"><span>Tests in 26 weeks: <b>13</b></span>' +
          '<div>' + blocks + '</div></div>', { w: 360, cls: 'card gray hidden' }) +
        I(P + 'nb', 42, 178, 'Build', { w: 110, cls: 'stb-node blue hidden' }) +
        I(P + 'nm', 248, 178, 'Measure', { w: 110, cls: 'stb-node amber hidden' }) +
        I(P + 'nl', 145, 264, 'Learn', { w: 110, cls: 'stb-node purple hidden' }) +
        I(P + 'res', 20, 326, '<div class="stb-h">Concierge test result</div><div class="stb-txt">3 clinics tried it · <b>2 paid ¥10,000</b> for the month → keep going</div>',
          { w: 360, cls: 'card green hidden' }) +
        I(P + 'risk', 400, 20, '<div class="stb-h">Riskiest assumption</div><div class="stb-txt">Clinics will <b>pay</b> to stop re-typing forms.</div>',
          { w: 380, cls: 'card red hidden' }) +
        I(P + 'def', 400, 104, 'MVP = the smallest test of that assumption', { w: 380, cls: 'stb-note hidden' }) +
        type('t1', 146, '1 · Landing page', 'A page and a “Book a demo” button. Count who clicks.') +
        type('t2', 226, '2 · Concierge', 'Aya types the forms herself for 3 clinics. No code at all.') +
        type('t3', 306, '3 · Wizard of Oz', 'Clinics upload a photo and get data back. A person types it behind the scenes.') +
        moral(P + 'moral', 'Test the riskiest assumption first, as cheaply as you can'),
      when: { time: 0, bf: 0, bm: 2, blk: 6, risk: 1, def: 2, t1: 3, t2: 4, t3: 5, nb: 6, nm: 6, nl: 6, w1: 6, w2: 6, w3: 6, res: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'Aya’s first plan: build the full form app. That is six months, <b>26 weeks</b>, before a single clinic tries it.' },
        { l: ['h2', 'r1'], say: 'One assumption can sink everything: <b>clinics will pay</b> to stop re-typing forms. That is the riskiest one.' },
        { l: ['h3', 'm1'], say: 'An MVP is the <b>smallest test</b> of that assumption. It is not a small product; it is an experiment. This one takes 2 weeks.' },
        { l: ['t1'], say: '<b>Landing page</b>: describe the service, add a “Book a demo” button and count who clicks. It can be built in a day.' },
        { l: ['t2'], say: '<b>Concierge</b>: Aya types the forms herself for three clinics. No code, and she learns every detail of the job.' },
        { l: ['t3'], say: '<b>Wizard of Oz</b>: clinics upload a photo and get typed data back. It looks automatic, but a person does the work.', w: 3800 },
        { l: ['h4', 'b1'], say: 'Each test is one loop: <b>build, measure, learn</b>. Two-week tests give 13 loops in the time of one big build.', w: 3800 },
        { l: ['b2'], say: 'After the concierge test, <b>2 of 3 clinics</b> paid ¥10,000 for the month. The riskiest assumption survives.' },
        { say: 'Test the <b>riskiest assumption</b> first, as cheaply as you can.' }
      ],
      draw: function (a, k) {
        var on = k === 6 || k === 7;
        a.rm(P + 'w1 ' + P + 'w2 ' + P + 'w3', 'drawn'); if (k >= 6) a.add(P + 'w1 ' + P + 'w2 ' + P + 'w3', 'drawn');
        ['t1', 't2', 't3'].forEach(function (t, j) { tone(a, P + t, k === j + 3 ? 'blue' : 'gray'); });
        cls(a, P + 'nm', 'stb-hot', k === 7);
        if (k === 6 && !a.instant) {
          a.later(500, function () { a.send(P + 'nb', P + 'nm', 'test'); });
          a.later(1400, function () { a.send(P + 'nm', P + 'nl', 'data'); });
          a.later(2300, function () { a.send(P + 'nl', P + 'nb', 'idea'); });
        }
        if (on) a.flash(k === 6 ? P + 'blk' : P + 'res');
        if (k === 1) a.flash(P + 'risk'); if (k === 2) a.flash(P + 'bm');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-problem-first': {
      facts: [
        ['Problem–solution fit', 'You have evidence that a group of people has the problem and that your idea removes it'],
        ['Frequency × pain', 'A simple score: a daily, painful problem beats a rare, mild one'],
        ['Workaround', 'What people do today without you: spreadsheets, extra staff, copy and paste. Proof that the pain is real'],
        ['Problem statement', '[Who] struggles to [do what] because [why], which costs [how much]']
      ],
      pitfalls: [
        'Starting from a technology (“we use AI”) and looking for a problem afterwards.',
        'Asking friends if the idea is good; they will be kind, not honest.',
        'Choosing a problem people agree with but never spend time or money on.'
      ],
      uses: [
        'Startup idea reviews and accelerator applications start with the problem slide.',
        'Inside large companies, new-business teams use the same score to pick which ideas to test first.'
      ],
      interview: [
        { q: 'How do you know a problem is worth solving?', a: 'It happens often, it hurts, and people already spend time or money on a workaround. I score frequency × pain and look for that proof.' }
      ]
    },
    'sb-customer-segments': {
      facts: [
        ['Segment', 'A group with the same job, the same pain and a way to reach them together'],
        ['Early adopter', 'Has the problem, knows it, has tried to fix it and has some budget'],
        ['Beachhead', 'The first small segment you aim to win completely before moving on'],
        ['User / buyer / payer', 'In B2B these are often different people, and each needs a different message']
      ],
      pitfalls: [
        'Calling a whole industry or “everyone” the target, so no message fits anyone.',
        'Selling only to the user and forgetting the person who approves the budget.',
        'Writing a persona from imagination instead of real conversations.'
      ],
      uses: [
        'Choosing which trade show, newsletter or community to try first.',
        'Writing sales messages that speak to the director and the staff separately.'
      ],
      interview: [
        { q: 'Who are early adopters and why do they matter?', a: 'People who feel the problem, know it and have tried to fix it. They forgive an unfinished product and give the honest feedback a startup needs.' }
      ]
    },
    'sb-market-size': {
      facts: [
        ['TAM', 'Total addressable market: all customers with the problem × price'],
        ['SAM', 'Serviceable available market: the part your product and channels can reach today'],
        ['SOM', 'Serviceable obtainable market: the share you can realistically win in a few years'],
        ['Bottom-up sizing', 'Number of customers × price × share, each number checkable']
      ],
      pitfalls: [
        'Quoting one huge report figure and claiming “just 1%” of it.',
        'Mixing yearly and monthly prices in the same calculation.',
        'Forgetting that SOM must match what your sales team can actually do each month.'
      ],
      uses: [
        'The market slide in a pitch deck and the basis of a revenue plan.',
        'Deciding between two segments: the one with the bigger reachable SOM often wins.'
      ],
      interview: [
        { q: 'Why do investors prefer bottom-up market sizing?', a: 'Every number in it (customer count, price, share) can be checked, so it shows the founder understands the customer, not just a report.' }
      ]
    },
    'sb-mvp': {
      facts: [
        ['MVP', 'Minimum viable product: the smallest thing that tests a key assumption with real people'],
        ['Riskiest assumption', 'The belief that, if wrong, makes the rest of the plan pointless'],
        ['Concierge MVP', 'You deliver the service by hand to a few customers'],
        ['Wizard of Oz MVP', 'It looks automated to the customer, but people do the work behind it'],
        ['Build–Measure–Learn', 'The loop from The Lean Startup (Eric Ries, 2011): short cycles of testing and learning']
      ],
      pitfalls: [
        'Building a “minimum” product that still takes six months.',
        'Measuring opinions (“would you use it?”) instead of behaviour (sign-ups, payments).',
        'Testing the easy assumption first because it feels like progress.'
      ],
      uses: [
        'Landing pages and pre-orders before writing code.',
        'Manual pilots with a few customers before automating a service.'
      ],
      interview: [
        { q: 'Give an example of an MVP that is not software.', a: 'A concierge test: deliver the service by hand to three customers and see if they pay. You learn the real workflow and test willingness to pay with no code.' }
      ]
    }
  });
})();
