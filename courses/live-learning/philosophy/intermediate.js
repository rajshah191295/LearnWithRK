/* Human Philosophy — Intermediate lessons (level 'mid'): utilitarianism in depth, Kant's categorical
 * imperative, free will and determinism, the social contract.
 * Stage is 800 x 450 px; the right-hand panel shows plain-language NOTES (lang: 'notes') and a step's
 * `line` is the 0-indexed notes line(s) it highlights.
 * Every number on stage is computed from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep
 * link lands on the same picture as live playback. Figures, bubbles and quotes reuse track.css (ph-*);
 * new styles are in intermediate.css (dph-m-*). Quotes are limited to well-attested lines with sources. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dph-m-';

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return P + pre + k; }).join(' '); };
  var moral = function (id, text) { return I(P + id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* 12345 -> "12,345"; sgn adds + / − */
  var fmt = function (n) { return (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sgn = function (n) { return (n < 0 ? '' : '+') + fmt(n); };

  /* stick figure (same drawing as the core lessons; styled by track.css ph-fig) */
  var FIG = '<svg viewBox="0 0 40 90" aria-hidden="true">' +
    '<path class="ph-limb" d="M20 23 V56 M20 56 L10 86 M20 56 L30 86"/>' +
    '<path class="ph-limb ph-a1" d="M20 33 L8 51 M20 33 L32 51"/>' +
    '<path class="ph-limb ph-a2" d="M20 33 L8 51 M20 33 L37 22"/>' +
    '<circle class="ph-head" cx="20" cy="12" r="10"/>' +
    '<path class="ph-smile" d="M15.5 11.5 Q20 15.5 24.5 11.5"/><path class="ph-frown" d="M15.5 14.5 Q20 10.5 24.5 14.5"/></svg>';
  var fig = function (id, x, y, w, cls) { return I(P + id, x, y, FIG, { w: w, h: Math.round(w * 90 / 40), cls: 'ph-fig ' + (cls || 'gray') + ' hidden' }); };
  var bub = function (id, x, y, w, html, cls) { return I(P + id, x, y, html, { w: w, cls: 'ph-bub ' + (cls || 'gray') + ' hidden' }); };
  var quote = function (id, x, y, w, q, src, cls) {
    return I(P + id, x, y, '<q>' + q + '</q><small>' + src + '</small>', { w: w, cls: 'ph-quote ' + (cls || 'purple') + ' hidden' });
  };
  var doc = function (id, x, y, w, title, sub, cls) {
    return I(P + id, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: w, cls: P + 'doc ' + (cls || 'gray') + ' hidden' });
  };
  var card = function (id, x, y, w, head, body, cls, h) {
    return I(P + id, x, y, '<div class="hd">' + head + '</div>' + body, { w: w, h: h, cls: 'card ' + P + 'card ' + (cls || 'gray') + ' hidden' });
  };
  var tag = function (id, x, y, w, html, cls) { return I(P + id, x, y, html, { w: w, cls: P + 'tag ' + (cls || 'gray') + ' hidden' }); };
  var meter = function (id, x, y, w, label, pct, val, cls) {
    return I(P + id, x, y, '<b class="ph-ml">' + label + '</b><span><i id="' + P + id + '-i" style="width:' + pct + '%"></i></span><em id="' + P + id + '-v">' + val + '</em>',
      { w: w, cls: 'ph-meter ' + (cls || 'green') + ' hidden' });
  };
  var setMeter = function (a, id, pct, val, t) { a.css(P + id + '-i', 'width', pct + '%'); a.text(P + id + '-v', val); if (t) tone(a, P + id, t); };

  var S = [];

  /* ======================= 1. Utilitarianism in depth ======================= */
  /* Riverton council: units = people × intensity × years; sign −1 = pain */
  var UO = [
    { t: 'New park', rows: [['residents', 2000, 1, 3, 1]] },
    { t: 'Longer clinic hours', rows: [['patients', 300, 6, 5, 1]] },
    { t: 'Fireworks festival', rows: [['visitors', 5000, 2, 1, 1], ['neighbours: noise', 800, 3, 1, -1]] }
  ];
  var UL = ['A', 'B', 'C'], UX = [16, 188, 360];
  var uRow = function (r) { return r[4] * r[1] * r[2] * r[3]; };
  var uTot = UO.map(function (o) { return o.rows.reduce(function (s, r) { return s + uRow(r); }, 0); });
  var uMax = Math.max.apply(null, uTot), uBest = uTot.indexOf(uMax);
  if (uTot.join() !== '6000,9000,7600' || uBest !== 1 || uRow(UO[2].rows[0]) !== 10000) throw new Error('utilitarianism: data');
  var DIMS = ['intensity', 'duration', 'certainty', 'nearness', 'fecundity', 'purity', 'extent'], DUSED = [0, 1, 6];
  var uCode = [
    '# Utilitarianism in detail',
    'Bentham (1748–1832) · J. S. Mill (1806–1873)',
    'Right act = the greatest total happiness',
    'Pleasure counts +, pain counts −',
    '',
    '# Bentham’s felicific calculus',
    'Intensity · duration · certainty · nearness',
    'Fecundity · purity · extent (how many people)',
    'Here: units = people × intensity × years',
    '- A park: ' + fmt(2000) + ' × 1 × 3 = ' + fmt(uTot[0]),
    '- B clinic: 300 × 6 × 5 = ' + fmt(uTot[1]),
    '- C festival: ' + fmt(uRow(UO[2].rows[0])) + ' − ' + fmt(-uRow(UO[2].rows[1])) + ' = ' + fmt(uTot[2]),
    'Best net total: ' + UL[uBest],
    'Impartial: “each to count for one”',
    '',
    '# Mill: quality as well as quantity',
    'Higher pleasures (mind, art, friendship)',
    '“Socrates dissatisfied” > “a fool satisfied”',
    '',
    '# Act vs rule utilitarianism',
    'Act: judge each act by its own results',
    'Rule: follow the rules that do most good',
    '',
    '# Hard case: the transplant surgeon',
    'Rights and trust as limits on counting'
  ];
  S.push({
    level: 'mid', id: 'utilitarianism', title: 'Utilitarianism in Depth', pillar: 'Ethics', file: 'utilitarianism.md',
    tag: 'Bentham’s <b>happiness calculus</b> worked through on a real choice, Mill’s higher pleasures, and act versus rule utilitarianism.',
    code: uCode.join('\n'),
    html:
      doc('u-doc', 16, 20, 514, 'Riverton council: one budget, three options', 'units of happiness = people × intensity × years', 'blue') +
      doc('u-doc2', 16, 20, 514, 'Kai promised to help a friend move on Saturday', 'a charity drive that day would do a little more good', 'purple') +
      UO.map(function (o, k) {
        return I(P + 'u-o' + k, UX[k], 92,
          '<div class="' + P + 'oh"><b>Option ' + UL[k] + '</b><small>' + o.t + '</small></div>' +
          o.rows.map(function (r, j) {
            return '<div class="' + P + 'row ' + (r[4] > 0 ? 'green' : 'red') + ' hidden" id="' + P + 'u-r' + k + '-' + j + '">' +
              '<span><small>' + r[0] + '</small><b>' + sgn(uRow(r)) + '</b></span><code>' + fmt(r[1]) + ' × ' + r[2] + ' × ' + r[3] + '</code></div>';
          }).join('') +
          '<div class="' + P + 'tot hidden" id="' + P + 'u-t' + k + '">net <b>' + fmt(uTot[k]) + '</b></div>' +
          '<div class="' + P + 'bar hidden" id="' + P + 'u-b' + k + '"><i id="' + P + 'u-bi' + k + '"></i></div>',
          { w: 170, cls: 'card gray hidden' });
      }).join('') +
      tag('u-win', UX[uBest] - 15, 300, 200, 'Option ' + UL[uBest] + ': highest net total', 'green') +
      card('u-act', 16, 100, 250, 'Act utilitarian',
        '<p class="' + P + 'p">Count this one act only. The charity day gives a little more welfare than the move.</p>' +
        '<div class="' + P + 'verd red">→ break the promise</div>', 'amber') +
      card('u-rule', 280, 100, 250, 'Rule utilitarian',
        '<p class="' + P + 'p">Ask which rule does most good if everyone follows it. Reliable promises keep trust alive.</p>' +
        '<div class="' + P + 'verd green">→ keep the promise</div>', 'green') +
      fig('u-kai', 200, 272, 30, 'blue') + fig('u-fr', 268, 272, 30, 'amber') +
      I(P + 'u-nk', 165, 344, 'Kai', { w: 100, cls: 'ph-lab blue hidden' }) + I(P + 'u-nf', 233, 344, 'friend', { w: 100, cls: 'ph-lab amber hidden' }) +
      bub('u-bf', 316, 282, 190, 'Still coming on <b>Saturday</b>?', 'amber ph-tl') +
      quote('u-q', 550, 20, 234, '…it is the greatest happiness of the greatest number that is the measure of right and wrong.',
        'Jeremy Bentham, <i>A Fragment on Government</i> (1776)', 'blue') +
      card('u-dims', 550, 182, 234, 'Felicific calculus',
        '<div class="' + P + 'chips">' + DIMS.map(function (d, k) { return '<span class="chip gray" id="' + P + 'u-d' + k + '">' + d + '</span>'; }).join('') + '</div>' +
        '<p class="' + P + 'note">Seven things to weigh for every pleasure or pain.</p>', 'blue') +
      card('u-imp', 550, 20, 234, 'Impartiality',
        '<p class="' + P + 'p"><b>“Everybody to count for one, nobody for more than one.”</b></p>' +
        '<p class="' + P + 'note">Bentham’s rule, as quoted by Mill</p>' +
        '<div class="' + P + 'chips"><span class="chip green">a stranger = 1</span><span class="chip green">your friend = 1</span><span class="chip green">the councillor = 1</span></div>', 'green') +
      quote('u-mq', 550, 20, 234, 'It is better to be a human being dissatisfied than a pig satisfied; better to be Socrates dissatisfied than a fool satisfied.',
        'J. S. Mill, <i>Utilitarianism</i> (1863), ch. 2', 'green') +
      card('u-mill', 550, 200, 234, 'Quality, not just quantity',
        '<p class="' + P + 'p">Higher pleasures — of the mind, art and friendship — outrank lower ones.</p>' +
        '<p class="' + P + 'note">Who decides? People who have known both.</p>', 'green') +
      card('u-tp', 550, 20, 234, 'Hard case: the transplant',
        '<p class="' + P + 'p">Five patients will die without organs. One healthy visitor matches all five.</p>' +
        '<div class="' + P + 'verd red">simple count: 5 saved &gt; 1 lost</div>' +
        '<p class="' + P + 'p">Almost everyone calls this wrong. Rule utilitarians: no one would dare visit a hospital. Others add <b>rights</b> as limits.</p>', 'red') +
      moral('u-moral', 'Count everyone’s welfare equally — then test the sum on hard cases'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Utilitarianism judges an act by one thing: the <b>total happiness</b> it brings. Pleasure counts plus, pain counts minus.', run: function (a) {
        a.show(P + 'u-doc ' + ids('u-o', range(3)) + ' ' + P + 'u-q');
      }, wait: 3400 },
      { line: [5, 6, 7], say: 'Bentham’s <b>felicific calculus</b> lists seven things to weigh: intensity, duration, certainty, nearness, fecundity, purity and extent.', run: function (a) {
        a.show(P + 'u-dims'); a.flash(P + 'u-dims');
      }, wait: 3600 },
      { line: [8, 9], say: 'Riverton’s council scores Option A, a new park: ' + fmt(2000) + ' residents × intensity 1 × 3 years = <b>' + fmt(uTot[0]) + '</b> units.', run: function (a) {
        tone(a, ids('u-d', DUSED), 'blue');
        a.show(P + 'u-r0-0 ' + P + 'u-t0 ' + P + 'u-b0'); tone(a, P + 'u-o0', 'blue');
        a.css(P + 'u-bi0', 'width', Math.round(100 * uTot[0] / uMax) + '%');
      }, wait: 3600 },
      { line: [10, 11, 12], say: 'The clinic helps fewer people, but deeply: <b>' + fmt(uTot[1]) + '</b>. The festival’s ' + fmt(uRow(UO[2].rows[0])) + ' is cut by noise pain to <b>' + fmt(uTot[2]) + '</b>. B wins.', run: function (a) {
        a.show(P + 'u-r1-0 ' + P + 'u-t1 ' + P + 'u-b1'); tone(a, P + 'u-o1', 'blue');
        a.css(P + 'u-bi1', 'width', Math.round(100 * uTot[1] / uMax) + '%');
        a.later(700, function () {
          a.show(P + 'u-r2-0 ' + P + 'u-r2-1 ' + P + 'u-t2 ' + P + 'u-b2'); tone(a, P + 'u-o2', 'blue');
          a.css(P + 'u-bi2', 'width', Math.round(100 * uTot[2] / uMax) + '%');
        });
        a.later(1500, function () { tone(a, P + 'u-o' + uBest, 'green'); a.add(P + 'u-o' + uBest, 'glow'); a.show(P + 'u-win'); });
      }, wait: 4200 },
      { line: 13, say: '<b>Impartiality</b>: everybody counts for one. A councillor’s own street gets no extra weight, and nor does yours.', run: function (a) {
        a.hide(P + 'u-q ' + P + 'u-dims'); a.show(P + 'u-imp'); a.flash(P + 'u-imp');
      }, wait: 3400 },
      { line: [15, 16, 17], say: 'Mill added <b>quality</b>: some pleasures are higher. People who know both prefer the life of thought, even with its pains.', run: function (a) {
        a.hide(P + 'u-imp'); a.show(P + 'u-mq ' + P + 'u-mill');
      }, wait: 3800 },
      { line: [19, 20, 21], say: 'Kai promised to help a friend move. <b>Act</b> utilitarians count this one act: break it. <b>Rule</b> utilitarians ask which rule does most good: keep it.', run: function (a) {
        a.hide(P + 'u-doc ' + ids('u-o', range(3)) + ' ' + P + 'u-win');
        a.show(P + 'u-doc2 ' + P + 'u-act ' + P + 'u-kai ' + P + 'u-fr ' + P + 'u-nk ' + P + 'u-nf ' + P + 'u-bf'); a.later(800, function () { a.show(P + 'u-rule'); a.flash(P + 'u-rule'); });
      }, wait: 4200 },
      { line: [23, 24], say: 'The hard case: a surgeon could save <b>five</b> by sacrificing <b>one</b> visitor. The sum says yes; almost everyone says no.', run: function (a) {
        a.hide(P + 'u-mq ' + P + 'u-mill'); a.show(P + 'u-tp'); a.flash(P + 'u-tp');
      }, wait: 4000 },
      { line: [2, 13, 24], say: 'Utilitarianism in one line: count <b>everyone’s</b> welfare equally — and check the result against rights and trust.', run: function (a) {
        a.show(P + 'u-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Kant's categorical imperative ======================= */
  /* universal-law test: as more of N people adopt the false-promise maxim, fewer promises are believed */
  var KN = 5, KTRUST = range(KN + 1).map(function (k) { return Math.round(100 * (KN - k) / KN); });
  if (KTRUST[0] !== 100 || KTRUST[KN] !== 0 || KTRUST.length !== 6) throw new Error('kant-duty: data');
  var KFX = function (k) { return 268 + k * 50; };
  var kCode = [
    '# Kant’s moral law (Groundwork, 1785)',
    'Only a good will is good without limit',
    'Shopkeeper: honest because it pays',
    '- in line with duty, but not from duty',
    '',
    '# Two kinds of “ought”',
    'Hypothetical: if you want X, do Y',
    'Categorical: do Y — no “if”',
    '',
    '# Formula 1: universal law',
    'Act only on a maxim you could will',
    'as a law for everyone',
    'Test: “false promise to borrow money”',
    '- if all did it, no promise is believed',
    '- the maxim defeats itself → forbidden',
    'Test: “never help anyone in need”',
    '- conceivable, but you cannot will it',
    '',
    '# Formula 2: humanity',
    'Treat people never merely as a means,',
    'always also as an end in themselves',
    'Taxi ride, fare paid: fine',
    'Tricking the driver: merely a means',
    '',
    '# Hard case: a murderer at the door'
  ];
  S.push({
    level: 'mid', id: 'kant-duty', title: 'Kant’s Categorical Imperative', pillar: 'Ethics', file: 'kant-duty.md',
    tag: 'Kant’s test for any rule you act on: could <b>everyone</b> act on it? And are you treating people as <b>ends</b>, never merely as tools?',
    code: kCode.join('\n'),
    html: svg(wire(P + 'k-ar', 'M 210 96 H 244', { cls: P + 'arw' })) +
      doc('k-doc', 16, 20, 514, 'Kant’s honest shopkeeper', 'he never cheats a customer — not even a child', 'amber') +
      bub('k-bs', 40, 100, 236, 'Correct change, always: <b>it’s good for business</b>.', 'amber') +
      fig('k-shop', 196, 160, 44, 'amber') +
      fig('k-kid', 372, 222, 32, 'blue') +
      I(P + 'k-ctr', 120, 246, '<span>SHOP</span>', { w: 220, h: 64, cls: P + 'ctr hidden' }) +
      tag('k-t1', 30, 330, 230, '✓ in line with duty', 'green') +
      tag('k-t2', 290, 330, 230, '? not done from duty', 'amber') +
      card('k-hyp', 16, 40, 250, 'Hypothetical imperative',
        '<div class="' + P + 'big"><i>If</i> you want to pass, study.</div><p class="' + P + 'p">Binds you only while you want the goal.</p>' +
        '<div class="' + P + 'res amber">If you want to get fit, exercise.</div><div class="' + P + 'res amber">If you want good coffee, grind fresh beans.</div>', 'amber') +
      card('k-cat', 280, 40, 250, 'Categorical imperative',
        '<div class="' + P + 'big">Do not lie.</div><p class="' + P + 'p">No “if”: it binds every rational being, whatever they want.</p>' +
        '<div class="' + P + 'res purple">Keep your promises.</div><div class="' + P + 'res purple">Help people in need.</div>', 'purple') +
      I(P + 'k-cn', 16, 300, 'For Kant, morality is <b>categorical</b>: it does not depend on what you happen to want.', { w: 514, cls: P + 'note ' + P + 'wide hidden' }) +
      card('k-mx', 16, 40, 190, 'Maxim', '<div class="' + P + 'mxt" id="' + P + 'k-mxt">–</div><p class="' + P + 'note">my personal rule for acting</p>', 'purple') +
      card('k-w', 250, 40, 280, 'If everyone did it…', '', 'gray', 230) +
      range(KN).map(function (k) { return fig('k-f' + k, KFX(k), 80, 34, 'gray'); }).join('') +
      bub('k-help', 318, 166, 100, '<b>Help!</b>', 'red ph-tc') +
      meter('k-tm', 262, 216, 256, 'promises believed', KTRUST[0], KTRUST[0] + '%', 'green') +
      tag('k-v', 16, 290, 514, '', 'red') +
      quote('k-gw', 550, 20, 234, 'Nothing … can be called good, without qualification, except a good will.',
        'Kant, <i>Groundwork</i> (1785), sec. 1 · tr. Abbott', 'purple') +
      card('k-mw', 550, 160, 234, 'Moral worth',
        '<p class="' + P + 'p">An act has moral worth only when it is done <b>because it is right</b> — not for profit or from mood.</p>', 'purple') +
      quote('k-ul', 550, 20, 234, 'Act only according to that maxim whereby you can at the same time will that it should become a universal law.',
        'Kant, <i>Groundwork</i> (1785) · tr. Ellington', 'blue') +
      card('k-res', 550, 196, 234, 'Results',
        '<div class="' + P + 'res red hidden" id="' + P + 'k-r0">✗ false promise: self-defeating</div>' +
        '<div class="' + P + 'res amber hidden" id="' + P + 'k-r1">✗ never help: can’t will it</div>', 'gray') +
      card('k-taxi1', 16, 40, 250, 'Fair taxi ride',
        '<p class="' + P + 'p">You use the driver to get home, and pay the fare he agreed to.</p><div class="' + P + 'verd green">✓ a means, and also an end</div>', 'green') +
      card('k-taxi2', 280, 40, 250, 'Fake banknote',
        '<p class="' + P + 'p">You trick the driver into a free ride. He never agreed to that.</p><div class="' + P + 'verd red">✗ merely a means</div>', 'red') +
      fig('k-p1', 90, 214, 34, 'blue') + fig('k-d1', 160, 214, 34, 'green') +
      fig('k-p2', 354, 214, 34, 'blue') + fig('k-d2', 424, 214, 34, 'red') +
      quote('k-hq', 550, 20, 234, 'Act in such a way that you treat humanity … never merely as a means to an end, but always at the same time as an end.',
        'Kant, <i>Groundwork</i> (1785) · tr. Ellington', 'green') +
      I(P + 'k-door', 230, 110, '', { w: 70, h: 160, cls: P + 'door hidden' }) +
      fig('k-killer', 110, 150, 44, 'red') + fig('k-you', 330, 150, 44, 'blue') +
      bub('k-bk', 40, 70, 180, 'Where is your <b>friend</b>?', 'red') +
      bub('k-by', 330, 70, 170, 'Must I tell the <b>truth</b>?', 'blue ph-think') +
      card('k-md', 550, 20, 234, 'Hard case: the murderer',
        '<p class="' + P + 'p">A killer asks where your friend is hiding. The test says: never lie.</p>' +
        '<p class="' + P + 'p">Kant (1797) held to it. Many Kantians reply that you may stay silent, or that duties to protect also count.</p>', 'red') +
      moral('k-moral', 'Act only as you could will everyone to act — and respect every person'),
    steps: [
      { line: [0, 1], say: 'Kant starts with the <b>good will</b>: talent, wealth and even courage can serve evil; only a good will is good without limit.', run: function (a) {
        a.show(P + 'k-gw ' + P + 'k-doc ' + P + 'k-shop ' + P + 'k-kid ' + P + 'k-ctr');
      }, wait: 3600 },
      { line: [2, 3], say: 'A shopkeeper never cheats — because cheating is bad for business. He acts <b>in line with</b> duty, but not <b>from</b> duty.', run: function (a) {
        a.show(P + 'k-bs ' + P + 'k-mw'); a.add(P + 'k-shop', 'ph-happy');
        a.later(600, function () { a.show(P + 'k-t1'); });
        a.later(1200, function () { a.show(P + 'k-t2'); });
      }, wait: 4000 },
      { line: [5, 6, 7], say: 'Two kinds of “ought”. <b>Hypothetical</b>: if you want X, do Y. <b>Categorical</b>: do Y, full stop. Morality is the second kind.', run: function (a) {
        a.hide(P + 'k-doc ' + P + 'k-bs ' + P + 'k-shop ' + P + 'k-kid ' + P + 'k-ctr ' + P + 'k-t1 ' + P + 'k-t2 ' + P + 'k-mw');
        a.show(P + 'k-hyp'); a.later(700, function () { a.show(P + 'k-cat'); });
        a.later(1300, function () { a.show(P + 'k-cn'); });
      }, wait: 4000 },
      { line: [9, 10, 11], say: 'The first test: take the <b>maxim</b> — your personal rule — and imagine it as a law that <b>everyone</b> follows.', run: function (a) {
        a.hide(P + 'k-hyp ' + P + 'k-cat ' + P + 'k-cn ' + P + 'k-gw');
        a.text(P + 'k-mxt', '“When I’m broke, I’ll borrow money with a <b>false promise</b> to repay.”');
        a.show(P + 'k-ul ' + P + 'k-mx ' + P + 'k-w ' + ids('k-f', range(KN)) + ' ' + P + 'k-tm');
        a.draw(P + 'k-ar');
      }, wait: 3800 },
      { line: [12, 13, 14], say: 'If everyone made false promises, no one would believe a promise. Trust falls to <b>' + KTRUST[KN] + '%</b> — the maxim defeats itself.', run: function (a) {
        range(KN).forEach(function (k) {
          a.later(300 + k * 320, function () { tone(a, P + 'k-f' + k, 'red'); setMeter(a, 'k-tm', KTRUST[k + 1], KTRUST[k + 1] + '%', k + 1 < KN ? 'amber' : 'red'); });
        });
        a.later(300 + KN * 320, function () {
          a.text(P + 'k-v', '✗ Self-defeating: a false promise only works if most promises are kept'); tone(a, P + 'k-v', 'red');
          a.show(P + 'k-v ' + P + 'k-res ' + P + 'k-r0');
        });
      }, wait: 4400 },
      { line: [15, 16], say: 'A world where no one helps is <b>possible</b>. But you cannot <b>will</b> it: one day you will need help yourself.', run: function (a) {
        a.hide(P + 'k-tm ' + P + 'k-v'); tone(a, ids('k-f', range(KN)), 'gray');
        a.text(P + 'k-mxt', '“I will <b>never help</b> anyone in need.”'); a.flash(P + 'k-mxt', 'changed');
        tone(a, P + 'k-f2', 'red'); a.add(P + 'k-f2', 'ph-sad'); a.show(P + 'k-help');
        a.later(900, function () {
          a.text(P + 'k-v', '✗ Conceivable, but you can’t will it: you will need help one day'); tone(a, P + 'k-v', 'amber');
          a.show(P + 'k-v ' + P + 'k-r1');
        });
      }, wait: 4200 },
      { line: [18, 19, 20, 21, 22], say: 'The second formula: treat people never <b>merely</b> as a means. A taxi ride is fine — the driver agrees and is paid. Tricking him is not.', run: function (a) {
        a.hide(P + 'k-mx ' + P + 'k-w ' + ids('k-f', range(KN)) + ' ' + P + 'k-help ' + P + 'k-v ' + P + 'k-ul ' + P + 'k-res');
        a.rm(P + 'k-ar', 'drawn');
        a.show(P + 'k-hq ' + P + 'k-taxi1 ' + P + 'k-p1 ' + P + 'k-d1'); a.add(P + 'k-d1', 'ph-happy');
        a.later(800, function () { a.show(P + 'k-taxi2 ' + P + 'k-p2 ' + P + 'k-d2'); a.add(P + 'k-d2', 'ph-sad'); });
      }, wait: 4400 },
      { line: 24, say: 'The famous hard case: a <b>murderer</b> asks where your friend is hiding. Kant said you still may not lie. Many Kantians disagree.', run: function (a) {
        a.hide(P + 'k-taxi1 ' + P + 'k-taxi2 ' + P + 'k-p1 ' + P + 'k-d1 ' + P + 'k-p2 ' + P + 'k-d2 ' + P + 'k-hq');
        a.show(P + 'k-door ' + P + 'k-killer ' + P + 'k-you ' + P + 'k-bk ' + P + 'k-md');
        a.later(800, function () { a.show(P + 'k-by'); });
      }, wait: 4200 },
      { line: [10, 11, 19, 20], say: 'Kant in one line: act only on rules you could will for <b>everyone</b>, and treat every person as an <b>end</b>.', run: function (a) {
        a.show(P + 'k-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Free will and determinism ======================= */
  var CUP = '<svg viewBox="0 0 48 44" aria-hidden="true"><path class="' + P + 'steam" d="M16 10 Q12 6 16 2 M26 10 Q22 6 26 2"/>' +
    '<path class="' + P + 'cupb" d="M6 14 H36 V30 Q36 40 21 40 Q6 40 6 30 Z"/><path class="' + P + 'cuph" d="M36 18 Q45 18 45 25 Q45 32 36 32"/></svg>';
  var CHAIN = ['before she was born', 'genes', 'upbringing', 'last night’s sleep', 'smell of tea', 'choice: tea'];
  var POS = [
    ['Hard determinism', 'yes', 'no', 'd’Holbach', 'red'],
    ['Libertarianism', 'no', 'yes', 'Thomas Reid', 'amber'],
    ['Compatibilism', 'yes', 'yes', 'Hobbes, Hume', 'green']
  ];
  if (CHAIN.length !== 6 || POS.length !== 3) throw new Error('free-will: data');
  var fCode = [
    '# Free will and determinism',
    '9:00 — Mia chooses tea, not coffee',
    'Could she have done otherwise?',
    '',
    '# Determinism',
    'Every event follows from earlier causes + laws',
    'Laplace (1814): a mind knowing all could predict all',
    'The chain runs back to before Mia was born',
    '',
    '# The dilemma',
    'Determined → no real alternatives?',
    'Random → chance, not control?',
    '',
    '# Three answers',
    'Hard determinism: no free will (d’Holbach)',
    'Libertarianism: free, so not determined (Reid)',
    'Compatibilism: free and determined (Hobbes, Hume)',
    '',
    '# Compatibilism: what “free” means',
    'Free = acting on your own wants, unforced',
    'Tea because she wants it → free',
    'Forced by a threat → not free',
    '',
    '# Frankfurt (1969): a hidden controller',
    'Responsible, even if she could not do otherwise'
  ];
  S.push({
    level: 'mid', id: 'free-will', title: 'Free Will & Determinism', pillar: 'Freedom', file: 'free-will.md',
    tag: 'If every event has a cause, is any choice really <b>yours</b>? Hard determinism, libertarianism and <b>compatibilism</b> on one cup of tea.',
    code: fCode.join('\n'),
    html: svg(wire(P + 'f-w0', 'M 140 150 L 240 112', { cls: P + 'arw green' }) + wire(P + 'f-w1', 'M 140 176 L 240 212', { cls: P + 'arw ' + P + 'dash' })) +
      doc('f-doc', 16, 20, 514, '9:00 at the café', 'Mia can have tea or coffee', 'gray') +
      fig('f-mia', 96, 120, 44, 'blue') +
      bub('f-bm', 20, 70, 130, 'Tea, please.', 'blue') +
      I(P + 'f-tea', 246, 86, CUP + '<small>tea</small>', { w: 56, cls: P + 'cup green hidden' }) +
      I(P + 'f-cof', 246, 190, CUP + '<small>coffee</small>', { w: 56, cls: P + 'cup amber hidden' }) +
      I(P + 'f-ask', 330, 128, 'Could she have done <b>otherwise</b>?', { w: 200, cls: P + 'big ' + P + 'askc purple hidden' }) +
      I(P + 'f-cl', 16, 274, 'a chain of causes', { w: 514, cls: 'ph-ttl blue hidden' }) +
      CHAIN.map(function (t, k) { return I(P + 'f-c' + k, 16 + k * 86, 296, '<span>' + t + '</span>', { w: 80, h: 70, cls: P + 'tile ' + (k === CHAIN.length - 1 ? 'green' : 'blue') + ' hidden' }); }).join('') +
      quote('f-lq', 550, 20, 234, '…for such an intellect nothing would be uncertain and the future just like the past would be present before its eyes.',
        'Laplace, <i>A Philosophical Essay on Probabilities</i> (1814)', 'blue') +
      card('f-dil', 550, 196, 234, 'The dilemma',
        '<div class="' + P + 'res red">Determined → fixed before she was born</div>' +
        '<div class="' + P + 'res amber">Random → a dice roll, not her control</div>' +
        '<p class="' + P + 'note">Either way, where is the freedom?</p>', 'purple') +
      I(P + 'f-tbl', 16, 30, '<div class="' + P + 'tr ' + P + 'th"><span>Position</span><span>Determinism true?</span><span>Free will?</span><span>Classic voice</span></div>' +
        POS.map(function (p, k) {
          return '<div class="' + P + 'tr ' + p[4] + ' hidden" id="' + P + 'f-p' + k + '"><span><b>' + p[0] + '</b></span>' +
            '<span class="' + P + 'yn ' + (p[1] === 'yes' ? 'green' : 'red') + '">' + p[1] + '</span>' +
            '<span class="' + P + 'yn ' + (p[2] === 'yes' ? 'green' : 'red') + '">' + p[2] + '</span><span>' + p[3] + '</span></div>';
        }).join(''), { w: 768, cls: 'card gray ' + P + 'tbl hidden' }) +
      card('f-k1', 16, 222, 250, 'Wants tea, drinks tea', '<p class="' + P + 'p">Her own desire, nothing stopping her.</p><div class="' + P + 'verd green">✓ free</div>', 'green') +
      card('f-k2', 276, 222, 250, '“Coffee, or else!”', '<p class="' + P + 'p">A threat makes her act against her will.</p><div class="' + P + 'verd red">✗ not free</div>', 'red') +
      quote('f-hq', 536, 222, 248, 'By liberty, then, we can only mean a power of acting or not acting, according to the determinations of the will…',
        'Hume, <i>Enquiry</i> (1748), sec. 8', 'green') +
      I(P + 'f-dev', 330, 92, '<b>Black’s hidden device</b><small id="' + P + 'f-dvs">standing by</small><i></i>', { w: 200, cls: P + 'dev purple hidden' }) +
      card('f-fr', 550, 20, 234, 'Frankfurt’s case (1969)',
        '<p class="' + P + 'p">If Mia were about to choose coffee, Black’s device would make her choose tea.</p>' +
        '<p class="' + P + 'p">She picks tea <b>on her own</b>. The device does nothing.</p>', 'purple') +
      card('f-fv', 550, 214, 234, 'So what is freedom?',
        '<p class="' + P + 'p">She could not have done otherwise — yet we still hold her responsible.</p>' +
        '<p class="' + P + 'note">Maybe freedom is about <b>why</b> you act, not about an open second path.</p>', 'green') +
      tag('f-tv', 16, 296, 514, 'She could not have chosen coffee — and still chose tea freely', 'green') +
      I(P + 'f-why', 16, 344, '<span class="chip blue">praise</span> <span class="chip blue">blame</span> <span class="chip blue">punishment</span> <span class="chip blue">self-control</span>',
        { w: 514, cls: P + 'center hidden' }) +
      moral('f-moral', 'The free-will debate asks what makes a choice truly yours'),
    steps: [
      { line: [0, 1, 2], say: '9:00 at a café. Mia chooses <b>tea</b>, not coffee. Simple. But could she really have chosen otherwise?', run: function (a) {
        a.show(P + 'f-doc ' + P + 'f-mia ' + P + 'f-tea ' + P + 'f-cof ' + P + 'f-bm'); a.draw(P + 'f-w0 ' + P + 'f-w1');
        a.later(800, function () { a.show(P + 'f-ask'); a.add(P + 'f-tea', 'glow'); });
      }, wait: 3800 },
      { line: [4, 5, 7], say: '<b>Determinism</b>: every event follows from earlier causes and the laws of nature. Her choice is the last tile in a very long chain.', run: function (a) {
        a.show(P + 'f-cl');
        CHAIN.forEach(function (t, k) { a.later(k * 280, function () { a.show(P + 'f-c' + k); }); });
        a.later(CHAIN.length * 280 + 300, function () { a.add(ids('f-c', range(CHAIN.length - 1)), P + 'fall'); });
      }, wait: 4200 },
      { line: 6, say: 'Laplace imagined an intellect that knew every force and position. For it, the future — Mia’s tea included — would be as clear as the past.', run: function (a) {
        a.show(P + 'f-lq'); a.flash(P + 'f-lq');
      }, wait: 4000 },
      { line: [9, 10, 11], say: 'The <b>dilemma</b>: if the choice was determined, it was fixed long ago. If it was random, it was luck. Neither sounds like control.', run: function (a) {
        a.show(P + 'f-dil'); a.flash(P + 'f-dil');
      }, wait: 4000 },
      { line: [13, 14, 15, 16], say: 'Three classic answers. <b>Hard determinists</b> deny free will. <b>Libertarians</b> deny determinism. <b>Compatibilists</b> say both can be true.', run: function (a) {
        a.hide(P + 'f-doc ' + P + 'f-mia ' + P + 'f-tea ' + P + 'f-cof ' + P + 'f-bm ' + P + 'f-ask ' + P + 'f-cl ' + ids('f-c', range(CHAIN.length)) + ' ' + P + 'f-lq ' + P + 'f-dil');
        a.rm(P + 'f-w0 ' + P + 'f-w1', 'drawn');
        a.show(P + 'f-tbl');
        POS.forEach(function (p, k) { a.later(300 + k * 500, function () { a.show(P + 'f-p' + k); }); });
      }, wait: 4400 },
      { line: [18, 19, 20, 21], say: 'For compatibilists, “free” means acting on <b>your own</b> wants without force. Tea because she wants it: free. Coffee at gunpoint: not.', run: function (a) {
        a.add(P + 'f-p2', 'glow');
        a.show(P + 'f-k1'); a.later(600, function () { a.show(P + 'f-k2'); }); a.later(1200, function () { a.show(P + 'f-hq'); });
      }, wait: 4400 },
      { line: 23, say: '<b>Frankfurt’s</b> twist: Black has a hidden device that would force tea if Mia leaned to coffee. She picks tea on her own.', run: function (a) {
        a.hide(P + 'f-tbl ' + P + 'f-k1 ' + P + 'f-k2 ' + P + 'f-hq');
        a.show(P + 'f-mia ' + P + 'f-tea ' + P + 'f-cof ' + P + 'f-bm ' + P + 'f-dev ' + P + 'f-fr'); a.draw(P + 'f-w0 ' + P + 'f-w1');
        a.rm(P + 'f-tea', 'glow'); a.add(P + 'f-dev', P + 'armed');
      }, wait: 4200 },
      { line: 24, say: 'The device <b>never acts</b>. She could not have done otherwise — yet the choice was hers, and we would still hold her responsible.', run: function (a) {
        a.rm(P + 'f-dev', P + 'armed'); a.text(P + 'f-dvs', 'never used'); a.flash(P + 'f-dvs', 'changed');
        a.add(P + 'f-tea', 'glow'); a.add(P + 'f-mia', 'ph-happy'); a.show(P + 'f-tv ' + P + 'f-fv');
      }, wait: 4200 },
      { line: [16, 19, 24], say: 'Why it matters: <b>praise, blame and punishment</b> all assume choices are ours. The debate asks what makes them so.', run: function (a) {
        a.show(P + 'f-why'); a.later(600, function () { a.show(P + 'f-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. The social contract ======================= */
  /* two farmers, share (0) or raid (1); PAY[ana][ben] = [Ana's payoff, Ben's payoff] */
  var PAY = [[[3, 3], [0, 5]], [[5, 0], [1, 1]]], FINE = 3;
  var withFine = function (r, c) { return [PAY[r][c][0] - (r === 1 ? FINE : 0), PAY[r][c][1] - (c === 1 ? FINE : 0)]; };
  var best = function (pay, c) { return pay(1, c)[0] > pay(0, c)[0] ? 1 : 0; };
  var raw = function (r, c) { return PAY[r][c]; };
  var sum = function (p) { return p[0] + p[1]; };
  if (best(raw, 0) !== 1 || best(raw, 1) !== 1 || best(withFine, 0) !== 0 || best(withFine, 1) !== 0 ||
      sum(raw(1, 1)) !== 2 || sum(raw(0, 0)) !== 6 || withFine(1, 0)[0] !== 2) throw new Error('social-contract: payoffs');
  /* Rawls: three positions in each society */
  var SOC = [[10, 6, 2], [7, 6, 5]];
  var avg = function (l) { return l.reduce(function (s, v) { return s + v; }, 0) / l.length; };
  var worst = function (l) { return Math.min.apply(null, l); };
  var rPick = worst(SOC[1]) > worst(SOC[0]) ? 1 : 0;
  if (avg(SOC[0]) !== 6 || avg(SOC[1]) !== 6 || rPick !== 1) throw new Error('social-contract: rawls');
  var SL = ['A', 'B'];
  var cell = function (p) { return '<b class="blue">' + fmt(p[0]) + '</b><b class="amber">' + fmt(p[1]) + '</b>'; };
  var sCode = [
    '# The social contract',
    'Why should anyone obey a state?',
    'Imagine life with no state at all',
    '',
    '# Hobbes, Leviathan (1651)',
    'State of nature: a war of all against all',
    'Two farmers: share or raid',
    'Both share ' + raw(0, 0).join('+') + ' · one raids ' + raw(1, 0).join('+') + ' · both raid ' + raw(1, 1).join('+'),
    'Raiding pays more, whatever the other does',
    '→ both raid: ' + sum(raw(1, 1)) + ' in total, not ' + sum(raw(0, 0)),
    'Contract: a sovereign fines raiding (−' + FINE + ')',
    'Now sharing pays: ' + raw(0, 0)[0] + ' > ' + withFine(1, 0)[0] + ' → ' + sum(raw(0, 0)) + ' in total',
    '',
    '# Locke (1689): rights before the state',
    'Life, liberty, property; rule by consent',
    'Break that trust → the people may resist',
    '',
    '# Rousseau (1762): the general will',
    '“Man is born free, and everywhere he is in chains”',
    '',
    '# Rawls (1971): the veil of ignorance',
    'Choose a society without knowing your place',
    'A: ' + SOC[0].join('/') + ', avg ' + avg(SOC[0]) + ' · B: ' + SOC[1].join('/') + ', avg ' + avg(SOC[1]),
    'Same average; B’s worst-off is better → ' + SL[rPick],
    'Hume’s doubt: who ever signed?'
  ];
  /* Rawls chart geometry */
  var RB = 220, RK = 17, RW = 52, RG = [46, 296];
  var rawlsSvg = '<svg viewBox="0 0 514 268" width="514" height="268" aria-hidden="true">' +
    '<path class="' + P + 'axis" d="M 20 ' + RB + ' H 494"/>' +
    SOC.map(function (l, g) {
      var w = worst(l);
      return l.map(function (v, k) {
        var x = RG[g] + k * (RW + 18), h = v * RK;
        return '<rect id="' + P + 's-r' + g + k + '" class="' + P + 'rb ' + (v === w ? (g === rPick ? 'green' : 'red') : 'blue') + '" x="' + x + '" y="' + (RB - h) + '" width="' + RW + '" height="' + h + '" rx="4"/>' +
          '<text class="' + P + 'tx ' + P + 'txb" x="' + (x + RW / 2) + '" y="' + (RB - h - 6) + '" text-anchor="middle">' + v + '</text>';
      }).join('') +
        '<text class="' + P + 'tx ' + P + 'txb" x="' + (RG[g] + 87) + '" y="' + (RB + 22) + '" text-anchor="middle">Society ' + SL[g] + '</text>' +
        '<text class="' + P + 'tx" x="' + (RG[g] + 87) + '" y="' + (RB + 40) + '" text-anchor="middle">average ' + avg(l) + ' · worst-off ' + w + '</text>';
    }).join('') + '</svg>';
  S.push({
    level: 'mid', id: 'social-contract', title: 'The Social Contract', pillar: 'Politics', file: 'social-contract.md',
    tag: 'Why obey a state? Hobbes’ <b>state of nature</b> as a game with payoffs, Locke’s rights, Rousseau’s general will and Rawls’ <b>veil of ignorance</b>.',
    code: sCode.join('\n'),
    html:
      doc('s-doc', 16, 20, 514, 'No state: two farmers, one valley', 'each can share the harvest or raid the other', 'amber') +
      fig('s-ana', 34, 140, 40, 'blue') + fig('s-ben', 466, 140, 40, 'amber') +
      I(P + 's-na', 4, 236, 'Ana', { w: 100, cls: 'ph-lab blue hidden' }) + I(P + 's-nb', 436, 236, 'Ben', { w: 100, cls: 'ph-lab amber hidden' }) +
      I(P + 's-mx', 110, 88, '<div class="' + P + 'mr ' + P + 'mh"><span></span><span>Ben shares</span><span>Ben raids</span></div>' +
        [0, 1].map(function (r) {
          return '<div class="' + P + 'mr"><span class="' + P + 'mrl">' + (r ? 'Ana raids' : 'Ana shares') + '</span>' +
            [0, 1].map(function (c) { return '<span class="' + P + 'mc" id="' + P + 's-c' + r + c + '">' + cell(raw(r, c)) + '</span>'; }).join('') + '</div>';
        }).join(''), { w: 320, cls: P + 'mx hidden' }) +
      tag('s-tot', 110, 262, 320, '', 'red') +
      tag('s-sov', 110, 306, 320, 'Sovereign: raiding is fined −' + FINE, 'purple') +
      quote('s-hq', 550, 20, 234, '…and the life of man, solitary, poor, nasty, brutish, and short.', 'Hobbes, <i>Leviathan</i> (1651), ch. 13', 'red') +
      card('s-hob', 550, 136, 234, 'Hobbes’ contract',
        '<p class="' + P + 'p">Everyone gives up the right to take what they can, to a sovereign strong enough to keep the peace.</p>', 'purple') +
      card('s-lk', 550, 20, 234, 'Locke (1689)',
        '<div class="' + P + 'chips"><span class="chip green">life</span><span class="chip green">liberty</span><span class="chip green">property</span></div>' +
        '<p class="' + P + 'p">Rights exist <b>before</b> the state. Government rules by consent — break that trust and the people may resist.</p>', 'green') +
      quote('s-rq', 550, 216, 234, 'Man is born free, and everywhere he is in chains.', 'Rousseau, <i>The Social Contract</i> (1762), bk 1', 'blue') +
      doc('s-doc2', 16, 20, 514, 'Behind the veil: pick a society', 'you will be one of the three people — but you don’t know which', 'purple') +
      I(P + 's-ch', 16, 92, rawlsSvg, { w: 514, h: 268, cls: P + 'ch hidden' }) +
      card('s-rw', 550, 20, 234, 'Rawls (1971)',
        '<p class="' + P + 'p">Not knowing your class, talents or luck, you would protect the <b>worst-off</b> place.</p>' +
        '<div class="' + P + 'verd green">same average → choose ' + SL[rPick] + '</div>', 'purple') +
      card('s-hu', 550, 196, 234, 'Hume’s doubt (1748)',
        '<p class="' + P + 'p">Staying is no proof of consent: it is like a man carried on board a ship asleep, who may leave only by leaping into the sea.</p>', 'gray') +
      moral('s-moral', 'A fair state is one we could all agree to — before we know who we will be'),
    steps: [
      { line: [0, 1, 2], say: 'Why should anyone obey a state? Social-contract thinkers start by imagining life with <b>no state at all</b>.', run: function (a) {
        a.show(P + 's-doc ' + P + 's-ana ' + P + 's-ben ' + P + 's-na ' + P + 's-nb');
      }, wait: 3400 },
      { line: [4, 5], say: 'Hobbes: with no power to keep the peace, it is a <b>war of all against all</b> — and life is “solitary, poor, nasty, brutish, and short”.', run: function (a) {
        a.show(P + 's-hq'); a.add(P + 's-ana ' + P + 's-ben', 'ph-sad');
      }, wait: 4000 },
      { line: [6, 7], say: 'Make it a game. If both <b>share</b>, each gets ' + raw(0, 0)[0] + '. Raid a sharer and you get ' + raw(1, 0)[0] + ', they get ' + raw(1, 0)[1] + '. If both raid, ' + raw(1, 1)[0] + ' each.', run: function (a) {
        a.show(P + 's-mx'); a.flash(P + 's-mx');
      }, wait: 4200 },
      { line: [8, 9], say: 'Ana reasons: if Ben shares, raiding pays more; if Ben raids, raiding still pays more. Ben thinks the same — so both raid: <b>' + sum(raw(1, 1)) + '</b> in total, not ' + sum(raw(0, 0)) + '.', run: function (a) {
        a.add(P + 's-c10', 'glow'); tone(a, P + 's-c10', 'amber');
        a.later(800, function () { a.rm(P + 's-c10', 'glow'); tone(a, P + 's-c10'); tone(a, P + 's-c11', 'red'); a.add(P + 's-c11', 'glow'); });
        a.later(1400, function () { a.text(P + 's-tot', 'both raid: ' + sum(raw(1, 1)) + ' in total — sharing would give ' + sum(raw(0, 0))); tone(a, P + 's-tot', 'red'); a.show(P + 's-tot'); });
      }, wait: 4600 },
      { line: [10, 11], say: 'The contract: both hand power to a <b>sovereign</b> who fines raiding. Now sharing pays — ' + raw(0, 0)[0] + ' beats ' + withFine(1, 0)[0] + ' — and the valley gets <b>' + sum(raw(0, 0)) + '</b>.', run: function (a) {
        a.show(P + 's-sov ' + P + 's-hob'); a.flash(P + 's-sov');
        a.later(700, function () {
          [0, 1].forEach(function (r) { [0, 1].forEach(function (c) { a.set(P + 's-c' + r + c, cell(withFine(r, c))); }); });
          a.rm(P + 's-c11', 'glow'); tone(a, P + 's-c11'); tone(a, P + 's-c00', 'green'); a.add(P + 's-c00', 'glow');
          a.rm(P + 's-ana ' + P + 's-ben', 'ph-sad'); a.add(P + 's-ana ' + P + 's-ben', 'ph-happy');
          a.text(P + 's-tot', 'both share: ' + sum(raw(0, 0)) + ' in total'); tone(a, P + 's-tot', 'green');
        });
      }, wait: 4600 },
      { line: [13, 14, 15], say: '<b>Locke</b> disagreed: rights to life, liberty and property come <b>before</b> the state. Government holds power on trust, by consent.', run: function (a) {
        a.hide(P + 's-hq ' + P + 's-hob'); a.show(P + 's-lk'); a.flash(P + 's-lk');
      }, wait: 4000 },
      { line: [17, 18], say: '<b>Rousseau</b>: a legitimate state follows the <b>general will</b> — what serves everyone in common — not the private wish of the strongest.', run: function (a) {
        a.show(P + 's-rq');
      }, wait: 4000 },
      { line: [20, 21, 22, 23], say: '<b>Rawls</b>: choose the rules behind a <b>veil of ignorance</b>. Both societies average ' + avg(SOC[0]) + ', but B’s worst-off gets ' + worst(SOC[1]) + ', not ' + worst(SOC[0]) + '. Choose B.', run: function (a) {
        a.hide(P + 's-doc ' + P + 's-ana ' + P + 's-ben ' + P + 's-na ' + P + 's-nb ' + P + 's-mx ' + P + 's-tot ' + P + 's-sov ' + P + 's-lk ' + P + 's-rq');
        a.show(P + 's-doc2 ' + P + 's-ch'); a.later(900, function () { a.show(P + 's-rw'); a.flash(P + 's-rw'); });
      }, wait: 4600 },
      { line: [24], say: '<b>Hume’s</b> doubt: almost no one ever signed. Rawls’ answer: the contract is a <b>test</b> of fairness, not a piece of history.', run: function (a) {
        a.show(P + 's-hu'); a.later(800, function () { a.show(P + 's-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* "Go deeper" notes for the new lessons */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'utilitarianism': {
      facts: [
        ['Founders', '<b>Jeremy Bentham</b> (1748–1832) and <b>John Stuart Mill</b> (1806–1873); later Henry Sidgwick'],
        ['Principle of utility', 'the right act produces the greatest balance of happiness over unhappiness for everyone affected'],
        ['Felicific calculus', 'Bentham’s seven measures: intensity, duration, certainty, nearness, fecundity, purity, extent'],
        ['Higher pleasures', 'Mill: pleasures of the intellect and feeling outrank bodily ones, judged by people who know both'],
        ['Act vs rule', 'act: judge each act by its results; rule: follow the rules whose general acceptance does most good']
      ],
      pitfalls: [
        '“Greatest happiness of the greatest number” does not mean majority rule; a small group’s great pain can outweigh many small pleasures.',
        'Utilitarianism is not selfish: your own happiness counts exactly as much as a stranger’s, and no more.',
        'Exact numbers are a model; Bentham’s calculus is a way to think clearly, not a precise measuring tool.',
        'Rule utilitarianism can collapse into act utilitarianism if every rule gains endless exceptions.'
      ],
      uses: [
        'Public policy: cost–benefit analysis and health budgets (cost per quality-adjusted life year) use utilitarian reasoning.',
        'Effective giving: comparing how much good a donation does in different places.',
        'Product decisions: weighing how many users benefit, how much, and for how long — and who is harmed.'
      ],
      interview: [
        { q: 'Does utilitarianism allow punishing an innocent person to calm a riot?', a: 'A simple act utilitarian may have to say yes if it truly gives the best total. Rule utilitarians answer that a rule allowing it would destroy trust in justice; many critics take the case as a reason to add rights as limits.' },
        { q: 'How can you compare happiness between people?', a: 'Imperfectly. Utilitarians use proxies — preferences, health, income, surveys — and accept rough estimates, arguing that a rough count of everyone’s welfare is better than ignoring it.' }
      ]
    },
    'kant-duty': {
      facts: [
        ['Who', '<b>Immanuel Kant</b> (1724–1804), Königsberg; <i>Groundwork of the Metaphysics of Morals</i> (1785)'],
        ['Good will', 'the only thing good without qualification; moral worth comes from acting from duty'],
        ['Hypothetical vs categorical', '“if you want X, do Y” versus an unconditional command'],
        ['Formula of universal law', 'act only on a maxim you can will as a universal law'],
        ['Formula of humanity', 'treat humanity always as an end, never merely as a means']
      ],
      pitfalls: [
        '“Never use people as a means” is too strong; Kant says never <i>merely</i> as a means — trade and work are fine with fair consent.',
        'The universal-law test is not “what if everyone did it, would it be bad?” (consequences); it asks whether the maxim contradicts itself or cannot be willed.',
        'Acting from duty does not mean acting without feeling; it means the feeling is not the reason the act is right.',
        'A maxim can be described too narrowly (“lie on Tuesdays to tall people”) to slip through the test; describe the real reason you act.'
      ],
      uses: [
        'Consent and honesty in research, medicine and data use: people are not mere means to an outcome.',
        'Checking a business rule: “would this still work if every company did it?”',
        'Human dignity in law and human-rights thinking draws on Kant’s idea of persons as ends.'
      ],
      interview: [
        { q: 'Is lying to the murderer at the door really wrong?', a: 'Kant (1797) said yes. Many Kantians disagree: you may refuse to answer, or the maxim “lie to stop a murder” may pass the test. The case shows how hard it is to apply strict rules when duties conflict.' },
        { q: 'How does Kant differ from a utilitarian?', a: 'A utilitarian judges by results and adds up welfare. Kant judges by the maxim and respect for persons; some acts are wrong even if they would produce more good overall.' }
      ]
    },
    'free-will': {
      facts: [
        ['Determinism', 'every event is fixed by earlier events plus the laws of nature'],
        ['Laplace’s demon', 'Pierre-Simon Laplace (1814): a mind knowing every force and position could predict everything'],
        ['Hard determinism', 'determinism is true, so there is no free will (d’Holbach, 18th century)'],
        ['Libertarianism', 'we have free will, so determinism is false; agents start new chains of causes (Thomas Reid)'],
        ['Compatibilism', 'freedom = acting on your own will without force; fits with determinism (Hobbes, Hume)'],
        ['Frankfurt cases', 'Harry Frankfurt (1969): responsibility without the ability to do otherwise']
      ],
      pitfalls: [
        'Determinism is not fatalism: fatalism says the outcome happens whatever you do; determinism says your choices are part of the causal chain that produces it.',
        'Quantum randomness does not obviously help free will: a random choice is not a controlled one.',
        '“Libertarian” here is a view about free will, not the political view of the same name.',
        'Predictable is not the same as forced; friends can predict your choices without forcing them.'
      ],
      uses: [
        'Law: responsibility and excuses (duress, insanity) follow compatibilist ideas of freedom.',
        'Psychology and habits: knowing choices have causes helps people design better environments for themselves.',
        'Fair judgement at work: asking whether a mistake came from choice or from circumstances.'
      ],
      interview: [
        { q: 'If your brain is a physical system, can you be free?', a: 'A compatibilist says yes: you are free when your actions come from your own reasons and desires, not from force. A hard determinist says no; a libertarian says the mind is not fully determined.' },
        { q: 'What do Frankfurt cases show?', a: 'That a person can be morally responsible even when they could not have done otherwise, so “alternative possibilities” may not be what responsibility needs.' }
      ]
    },
    'social-contract': {
      facts: [
        ['Hobbes', '<i>Leviathan</i> (1651): without a sovereign, life is “solitary, poor, nasty, brutish, and short”'],
        ['Locke', '<i>Two Treatises of Government</i> (1689): natural rights, government by consent, right to resist'],
        ['Rousseau', '<i>The Social Contract</i> (1762): the general will; “Man is born free…”'],
        ['Rawls', '<i>A Theory of Justice</i> (1971): the original position and the veil of ignorance'],
        ['Hume', '“Of the Original Contract” (1748): actual consent is rare; doubts the historical contract']
      ],
      pitfalls: [
        'The contract is usually hypothetical — a test of what people <i>would</i> agree to, not a document anyone signed.',
        'Hobbes did not say people are evil; the problem is fear and the lack of trust when no one enforces agreements.',
        'Rawls’ veil does not mean ignoring outcomes; he asks which principles you would choose not knowing your place.',
        'The general will is not simply what the majority votes for at a given moment.'
      ],
      uses: [
        'Game theory and economics: the share/raid game is the prisoner’s dilemma; enforcement changes the payoffs.',
        'Team agreements and open-source codes of conduct work like small social contracts.',
        'Designing fair rules: “would I accept this if I didn’t know which role I would get?”'
      ],
      interview: [
        { q: 'Why can’t two rational farmers just agree to share?', a: 'Each gains by breaking the deal if the other keeps it, so a promise alone is not trusted. An enforcer — a sovereign or a court — changes the payoffs so keeping the deal is the best choice.' },
        { q: 'Behind the veil, why choose the society with the better worst-off place?', a: 'Rawls argued that with so much at stake and no idea of your chances, a careful person protects the worst outcome (maximin). Critics say a gambler might prefer the higher average.' }
      ]
    }
  });
})();
