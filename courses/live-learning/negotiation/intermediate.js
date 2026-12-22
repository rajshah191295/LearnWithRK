/* Negotiation track — Intermediate lessons (level 'mid'): anchors & first offers, concessions & trading,
 * creating value. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a
 * looked-up line is missing, so notes and steps cannot drift apart). The same small cast runs through all
 * three lessons: You (a freelance web designer) and Leo (a manager at the fictional ShopCo).
 * Every number on stage is computed from the fixed data below, with checks that throw if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (ng2-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* 12450 -> "$12,450" (fixed format, no locale) */
  var usd = function (v) { var s = String(Math.abs(v)); return (v < 0 ? '−' : '') + '$' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ng2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ng2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ng2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng2-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng2-mo ng2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng2-mo ng2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng2-mo ng2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'ng2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng2-hap ng2-sad'); if (m) a.add(id, 'ng2-' + m); };
  /* speech / thought bubble, anchored by its BOTTOM edge so longer text grows upward.
   * tail: bl / br (down-left / down-right); th = thought bubble (dashed, no tail) */
  var bub = function (id, x, bottom, w, tail, cls) {
    return I(id, x, 0, '', { w: w, cls: 'ng2-bub ng2-' + tail + ' ' + (cls || 'gray') + ' hidden', style: 'top:auto;bottom:' + bottom + 'px;' });
  };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* the two people, same place in every lesson */
  var cast = function (p, youRole) {
    return fig(p + '-you', 44, 300, 'You', youRole, 'blue hidden') +
      fig(p + '-leo', 372, 300, 'Leo', 'ShopCo · buyer', 'purple ng2-mgr hidden') +
      bub(p + '-by', 18, 158, 222, 'bl', 'blue') +
      bub(p + '-bl', 244, 158, 222, 'br', 'purple');
  };
  /* a numbered rule row that lights up when reached */
  var rule = function (id, n, html) { return '<div class="ng2-rule" id="' + id + '"><i>' + n + '</i><span>' + html + '</span></div>'; };
  var lit = function (a, id, t) { a.add(id, 'ng2-on'); tone(a, id, t || 'green'); a.flash(id); };

  var S = [];

  /* ======================= 1. Anchors & First Offers ======================= */
  var anCode = [
    '# Anchors & First Offers',
    'Anchor: the first number on the table',
    '- It pulls the whole talk toward it',
    '- Tversky & Kahneman (1974): people adjust too little',
    '',
    '# The deal',
    '- You quote a website redesign to ShopCo',
    '- Your walk-away (reservation point): $8,000',
    '- Leo’s limit: $12,000 (you can’t see it)',
    '- ZOPA: $8,000 – $12,000',
    '',
    '# When they anchor first',
    '- Don’t start bargaining from their number',
    '- Name it, set it aside, re-anchor with data:',
    '  “Similar projects run $9,000 – $11,000”',
    '',
    '# When you go first',
    '- Too low leaves money on the table',
    '- Too extreme can end the talk',
    '- Ambitious but credible, with reasons',
    '- A precise number signals research: $12,450',
    '',
    '# Should you go first?',
    '- Good information: often yes',
    '- Little information: ask questions first',
    '',
    '# Where it lands',
    '- Often between the two first offers'
  ];
  var anAt = finder(anCode, 'anchoring');
  /* price scale: $6,000 .. $16,000 drawn from x = 50 to x = 450 */
  var AN = { lo: 6000, hi: 16000, x0: 50, x1: 450, lineY: 150,
    walk: 8000, limit: 12000, leoAnchor: 6000, pulled: 7500, mktLo: 9000, mktHi: 11000,
    timid: 9000, extreme: 20000, ambitious: 12450, counter: 9500, deal: 11000 };
  var ax = function (v) { return AN.x0 + (v - AN.lo) * (AN.x1 - AN.x0) / (AN.hi - AN.lo); };
  var AN_LEFT = AN.limit - AN.timid;                       /* money a timid offer can leave behind */
  var AN_MID = (AN.ambitious + AN.counter) / 2;            /* midpoint of the two first offers */
  if (AN_LEFT !== 3000 || AN_MID !== 10975 || ax(AN.walk) !== 130 || ax(AN.limit) !== 290 ||
      !(AN.deal >= AN.walk && AN.deal <= AN.limit) || Math.abs(AN.deal - AN_MID) > 50 ||
      !(AN.pulled < AN.walk) || !(AN.extreme > AN.hi) || !(AN.ambitious > AN.limit)) throw new Error('anchoring: data');
  /* pin rows: label top y and stem length down/up to the price line */
  var ROW = { hi: [40, 70, 'up'], lo: [92, 18, 'up'], dn: [170, 18, 'dn'], deep: [208, 56, 'dn'] };
  var pin = function (id, v, row, num, sub, cls) {
    var r = ROW[row];
    return I(id, ax(v) - 52, r[0], '<b>' + num + '</b><small>' + sub + '</small>',
      { w: 104, cls: 'ng2-pin ng2-' + r[2] + ' ' + cls + ' hidden', style: '--s:' + r[1] + 'px;' });
  };
  var band = function (id, a, b, y, h, label, cls) {
    return I(id, ax(a), y, '<span>' + label + '</span>', { w: ax(b) - ax(a), h: h, cls: 'ng2-band ' + cls + ' hidden' });
  };
  var TICKS = [6000, 8000, 10000, 12000, 14000, 16000];
  var anRow = function (k, name, num, note) {
    return '<div class="ng2-opt" id="ng2-an-o' + k + '"><b>' + name + '</b><span>' + num + '</span><i id="ng2-an-v' + k + '">?</i></div>' +
      '<div class="ng2-optn">' + note + '</div>';
  };
  S.push({
    level: 'mid', id: 'anchoring', title: 'Anchors & First Offers', pillar: 'Claiming value', file: 'anchoring.md',
    tag: 'The first number <b>pulls</b> the whole talk. Resist a bad anchor, and set a good one: ambitious, credible, with reasons.',
    code: anCode.join('\n'),
    html:
      I('ng2-an-line', AN.x0, AN.lineY - 2, '', { w: AN.x1 - AN.x0, h: 5, cls: 'ng2-line hidden' }) +
      TICKS.map(function (t, k) {
        return I('ng2-an-t' + k, ax(t) - 20, AN.lineY + 5, (t / 1000) + 'k', { w: 40, cls: 'ng2-tick hidden' });
      }).join('') +
      band('ng2-an-zopa', AN.walk, AN.limit, AN.lineY - 15, 13, 'ZOPA', 'green') +
      band('ng2-an-mkt', AN.mktLo, AN.mktHi, AN.lineY + 19, 8, '', 'amber') +
      I('ng2-an-mktl', ax(AN.mktLo), AN.lineY + 31, 'market range', { w: ax(AN.mktHi) - ax(AN.mktLo), cls: 'ng2-tick ng2-amb hidden' }) +
      I('ng2-an-hook', 60, 200, '<span class="chip blue big">⚓ the first number pulls the rest</span>', { w: 380, cls: 'hidden', style: 'text-align:center;' }) +
      pin('ng2-an-pw', AN.walk, 'hi', usd(AN.walk), 'your walk-away', 'blue') +
      pin('ng2-an-pl', AN.limit, 'hi', '? ' + usd(AN.limit), 'Leo’s limit · hidden', 'purple ng2-ghost') +
      pin('ng2-an-pa', AN.leoAnchor, 'dn', usd(AN.leoAnchor), 'Leo’s anchor', 'red') +
      pin('ng2-an-pp', AN.pulled, 'deep', usd(AN.pulled), 'pulled counter?', 'red ng2-ghost') +
      pin('ng2-an-pt', AN.timid, 'lo', usd(AN.timid), 'timid offer', 'amber') +
      I('ng2-an-gap', ax(AN.timid), AN.lineY + 22, '<span>up to ' + usd(AN_LEFT) + ' left on the table</span>',
        { w: ax(AN.limit) - ax(AN.timid), cls: 'ng2-gap hidden' }) +
      I('ng2-an-px', 352, ROW.lo[0], '<b>' + usd(AN.extreme) + ' →</b><small>off the scale</small>', { w: 100, cls: 'ng2-pin ng2-off red hidden' }) +
      pin('ng2-an-pg', AN.ambitious, 'hi', usd(AN.ambitious), 'your first offer', 'green') +
      pin('ng2-an-pc', AN.counter, 'dn', usd(AN.counter), 'Leo’s counter', 'purple') +
      pin('ng2-an-pd', AN.deal, 'deep', usd(AN.deal), 'deal', 'green ng2-deal') +
      cast('ng2-an', 'designer') +
      I('ng2-an-deal', 484, 46, '<div class="hd">the deal</div>' +
        '<div class="ng2-kv"><i>job</i><b>website redesign</b></div>' +
        '<div class="ng2-kv blue"><i>your walk-away</i><b>' + usd(AN.walk) + '</b></div>' +
        '<div class="ng2-kv purple"><i>Leo’s limit</i><b>? (' + usd(AN.limit) + ')</b></div>' +
        '<div class="ng2-kv green"><i>ZOPA</i><b>' + usd(AN.walk) + ' – ' + usd(AN.limit) + '</b></div>',
        { w: 296, cls: 'card gray hidden' }) +
      I('ng2-an-resp', 484, 222, '<div class="hd">if they anchor first</div>' +
        rule('ng2-an-r0', 1, 'Don’t bargain from their number') +
        rule('ng2-an-r1', 2, 'Name it and set it aside') +
        rule('ng2-an-r2', 3, 'Re-anchor with outside data'),
        { w: 296, cls: 'card amber hidden' }) +
      I('ng2-an-fo', 484, 46, '<div class="hd">your first offer</div>' +
        anRow(0, 'timid', usd(AN.timid), 'easy yes, money left behind') +
        anRow(1, 'extreme', usd(AN.extreme), 'no reasons, trust lost') +
        anRow(2, 'ambitious', usd(AN.ambitious), 'above target, with reasons'),
        { w: 296, cls: 'card blue hidden' }) +
      I('ng2-an-go', 484, 232, '<div class="hd">go first?</div>' +
        '<div class="ng2-kv green"><i>you know the market</i><b>often yes</b></div>' +
        '<div class="ng2-kv amber"><i>you know little</i><b>ask first</b></div>',
        { w: 296, cls: 'card gray hidden' }) +
      I('ng2-an-land', 484, 240, '<div class="ng2-calc">(' + usd(AN.ambitious) + ' + ' + usd(AN.counter) + ') ÷ 2 = <b>' + usd(AN_MID) + '</b></div>' +
        '<div class="ng2-calc">deal at <b>' + usd(AN.deal) + '</b> · inside the ZOPA</div>',
        { w: 296, cls: 'card green hidden' }) +
      moral('ng2-an-moral', 'Set an ambitious, credible anchor with reasons; don’t bargain from theirs'),
    steps: [
      { line: anAt('Anchor: the first', '- It pulls the whole', '- Tversky'), say: 'An <b>anchor</b> is the first number on the table. Everyone then adjusts from it, and usually <b>not enough</b>.', run: function (a) {
        a.show('ng2-an-line ng2-an-t0 ng2-an-t1 ng2-an-t2 ng2-an-t3 ng2-an-t4 ng2-an-t5 ng2-an-hook'); a.flash('ng2-an-hook');
      }, wait: 3000 },
      { line: anAt('# The deal', '- You quote', '- Your walk-away', '- Leo’s limit', '- ZOPA'), say: 'You quote a website redesign to Leo. Your walk-away is <b>' + usd(AN.walk) + '</b>; Leo’s hidden limit is ' + usd(AN.limit) + '. Between them: the <b>ZOPA</b>.', run: function (a) {
        a.hide('ng2-an-hook'); a.show('ng2-an-you ng2-an-leo ng2-an-pw ng2-an-pl ng2-an-zopa ng2-an-deal'); a.flash('ng2-an-zopa');
      }, wait: 3600 },
      { line: anAt('# When they anchor first'), say: 'Leo goes first, very low: <b>' + usd(AN.leoAnchor) + '</b>. If you bargain from there, your counter gets dragged down, even below your own walk-away.', run: function (a) {
        talk(a, 'ng2-an-bl', '“Our budget is ' + usd(AN.leoAnchor) + '.”');
        a.later(600, function () { a.show('ng2-an-pa'); a.flash('ng2-an-pa'); });
        a.later(1200, function () {
          a.show('ng2-an-pp'); mood(a, 'ng2-an-you', 'sad');
          talk(a, 'ng2-an-by', 'Maybe ' + usd(AN.pulled) + '…?');
          a.add('ng2-an-by', 'ng2-th');
        });
      }, wait: 4000 },
      { line: anAt('- Don’t start', '- Name it', 'Similar projects'), say: 'Instead: <b>name</b> the anchor, set it aside and <b>re-anchor</b> with outside data, such as market rates.', run: function (a) {
        a.hide('ng2-an-pp'); a.rm('ng2-an-by', 'ng2-th'); mood(a, 'ng2-an-you', null);
        talk(a, 'ng2-an-by', '“That’s far below market. Similar projects run ' + usd(AN.mktLo) + '–' + usd(AN.mktHi) + '.”');
        a.show('ng2-an-mkt ng2-an-mktl ng2-an-resp'); lit(a, 'ng2-an-r0', 'amber'); lit(a, 'ng2-an-r1', 'amber'); lit(a, 'ng2-an-r2', 'amber');
        a.later(800, function () { talk(a, 'ng2-an-bl', '“Hm. Fair enough, tell me more.”'); });
      }, wait: 4000 },
      { line: anAt('# When you go first', '- Too low'), say: 'Rewind: this time <b>you</b> go first. A timid ' + usd(AN.timid) + ' gets an easy yes, and leaves up to <b>' + usd(AN_LEFT) + '</b> on the table.', run: function (a) {
        a.hide('ng2-an-pa ng2-an-mkt ng2-an-mktl ng2-an-deal ng2-an-resp ng2-an-bl'); a.show('ng2-an-fo ng2-an-pt ng2-an-gap');
        talk(a, 'ng2-an-by', '“I could do it for ' + usd(AN.timid) + '.”');
        a.later(600, function () { talk(a, 'ng2-an-bl', '“Deal!” <small>(I’d have paid more)</small>'); mood(a, 'ng2-an-leo', 'hap'); });
        a.set('ng2-an-v0', '✗'); tone(a, 'ng2-an-o0', 'amber'); a.flash('ng2-an-pt');
      }, wait: 3800 },
      { line: anAt('- Too extreme'), say: 'Too extreme backfires: <b>' + usd(AN.extreme) + '</b> with no reasons looks unserious. Leo may simply walk away.', run: function (a) {
        a.hide('ng2-an-pt ng2-an-gap'); a.show('ng2-an-px'); a.flash('ng2-an-px');
        talk(a, 'ng2-an-by', '“It’s ' + usd(AN.extreme) + '.”');
        a.later(600, function () { talk(a, 'ng2-an-bl', '“Then I’ll ask someone else.”'); mood(a, 'ng2-an-leo', 'sad'); });
        a.set('ng2-an-v1', '✗'); tone(a, 'ng2-an-o1', 'red');
      }, wait: 3600 },
      { line: anAt('- Ambitious but credible', '- A precise number'), say: 'Better: <b>ambitious but credible</b>, with reasons. A precise ' + usd(AN.ambitious) + ' signals you did the maths, and often draws a smaller counter.', run: function (a) {
        a.hide('ng2-an-px ng2-an-pl'); a.show('ng2-an-pg'); a.flash('ng2-an-pg'); mood(a, 'ng2-an-leo', null);
        talk(a, 'ng2-an-by', '“' + usd(AN.ambitious) + ': 3 design rounds, mobile, and 6 months of support.”');
        a.later(600, function () { talk(a, 'ng2-an-bl', '“That’s more than I hoped… let’s talk.”'); });
        a.set('ng2-an-v2', '✓'); tone(a, 'ng2-an-o2', 'green');
      }, wait: 4000 },
      { line: anAt('# Should you go first?', '- Good information', '- Little information'), say: 'Go first when you <b>know the market</b>. If you know little, ask questions first and let them show their hand.', run: function (a) {
        a.show('ng2-an-go'); a.flash('ng2-an-go');
      }, wait: 3200 },
      { line: anAt('# Where it lands', '- Often between'), say: 'Leo counters at ' + usd(AN.counter) + '. Deals often land between the two first offers: here <b>' + usd(AN.deal) + '</b>, near the midpoint and inside the ZOPA.', run: function (a) {
        talk(a, 'ng2-an-bl', '“I can do ' + usd(AN.counter) + '.”');
        a.show('ng2-an-pc'); a.flash('ng2-an-pc');
        a.later(800, function () {
          a.hide('ng2-an-go'); a.show('ng2-an-pd ng2-an-land'); a.flash('ng2-an-pd');
          talk(a, 'ng2-an-by', '“Let’s agree on ' + usd(AN.deal) + '.”');
          mood(a, 'ng2-an-you', 'hap'); mood(a, 'ng2-an-leo', 'hap');
        });
      }, wait: 4000 },
      { say: 'Anchor <b>ambitious but credible</b>, give reasons, and don’t bargain from their number.', run: function (a) {
        a.hide('ng2-an-by ng2-an-bl'); a.show('ng2-an-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Concessions & Trading ======================= */
  var cnCode = [
    '# Concessions & Trading',
    'Concession: giving something up to move closer',
    '- Plan them before you start',
    '- Opening $12,450 · target $11,500 · walk-away $8,000',
    '',
    '# The pattern sends a message',
    '✗ Growing steps: −200, −500, −900',
    '  “there is plenty more”',
    '✓ Shrinking steps: −500, −250, −100',
    '  “we are near my limit”',
    '',
    '# Never give for free',
    '- Trade: “If you…, then I…”',
    '- Label it, so the value is seen',
    '',
    '# Traps',
    '- Splitting the difference by reflex',
    '- Conceding just to fill a silence',
    '- The nibble: “Oh, and one more thing…”',
    '  answer with a trade, not a gift',
    '',
    '# Write down the whole package'
  ];
  var cnAt = finder(cnCode, 'concessions');
  var CN = { open: 12450, target: 11500, walk: 8000, grow: [200, 500, 900], shrink: [500, 250, 100], leoOffer: 10000, counter: 11200 };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var CN_ROOM = CN.open - CN.target;
  var CN_GROW_END = CN.open - sum(CN.grow);
  var CN_SHRINK_END = CN.open - sum(CN.shrink);
  var CN_SPLIT = (CN_SHRINK_END + CN.leoOffer) / 2;
  if (CN_ROOM !== 950 || CN_GROW_END !== 10850 || CN_SHRINK_END !== 11600 || CN_SPLIT !== 10800 ||
      !(CN_GROW_END < CN.target) || !(CN_SHRINK_END >= CN.target) || !(CN_SPLIT < CN.target) ||
      !(CN.counter > CN_SPLIT && CN.counter < CN_SHRINK_END)) throw new Error('concessions: data');
  /* bar charts: bar height = amount * 0.12 px (900 -> 108 px), baseline y = 196 */
  var BASE = 196, PX = 0.12;
  var bars = function (p, xs, x0, cls) {
    return xs.map(function (v, k) {
      var h = Math.round(v * PX);
      return I(p + k, x0 + k * 58, BASE - h, '<span>−' + v + '</span>', { w: 42, h: h, cls: 'ng2-bar ' + cls + ' hidden' });
    }).join('');
  };
  if (Math.round(900 * PX) !== 108) throw new Error('concessions: bar scale');
  S.push({
    level: 'mid', id: 'concessions', title: 'Concessions & Trading', pillar: 'Claiming value', file: 'concessions.md',
    tag: 'Give ground in <b>shrinking</b> steps, and only in trade: “If you…, then I…”.',
    code: cnCode.join('\n'),
    html:
      I('ng2-cn-ga', 20, 44, '<b>✗ growing</b><small>' + usd(CN.open) + ' → ' + usd(CN_GROW_END) + '</small>', { w: 200, cls: 'ng2-chart red hidden' }) +
      I('ng2-cn-gb', 240, 44, '<b>✓ shrinking</b><small>' + usd(CN.open) + ' → ' + usd(CN_SHRINK_END) + '</small>', { w: 200, cls: 'ng2-chart green hidden' }) +
      I('ng2-cn-axa', 20, BASE, '', { w: 200, h: 2, cls: 'ng2-axis hidden' }) +
      I('ng2-cn-axb', 240, BASE, '', { w: 200, h: 2, cls: 'ng2-axis hidden' }) +
      bars('ng2-cn-a', CN.grow, 40, 'red') +
      bars('ng2-cn-b', CN.shrink, 260, 'green') +
      I('ng2-cn-ma', 20, 208, '<span class="chip red">“there’s plenty more”</span>', { w: 200, cls: 'hidden', style: 'text-align:center;' }) +
      I('ng2-cn-mb', 240, 208, '<span class="chip green">“near my limit”</span>', { w: 200, cls: 'hidden', style: 'text-align:center;' }) +
      I('ng2-cn-pkg', 40, 56, '<div class="hd">the agreed package</div>' +
        '<div class="ng2-kv green"><i>price</i><b>' + usd(CN.counter) + '</b></div>' +
        '<div class="ng2-kv blue"><i>delivery</i><b>4 weeks (was 6)</b></div>' +
        '<div class="ng2-kv blue"><i>payment</i><b>50% upfront</b></div>' +
        '<div class="ng2-kv purple"><i>extras</i><b>logo + portfolio use</b></div>',
        { w: 400, cls: 'card green hidden' }) +
      cast('ng2-cn', 'designer') +
      I('ng2-cn-plan', 484, 46, '<div class="hd">your plan</div><div class="ng2-cells">' +
        '<div class="ng2-cell"><i>opening</i><b>' + usd(CN.open) + '</b></div>' +
        '<div class="ng2-cell green"><i>target</i><b>' + usd(CN.target) + '</b></div>' +
        '<div class="ng2-cell red"><i>walk-away</i><b>' + usd(CN.walk) + '</b></div>' +
        '<div class="ng2-cell blue" id="ng2-cn-now"><i>now</i><b id="ng2-cn-nowv">' + usd(CN.open) + '</b></div></div>',
        { w: 296, cls: 'card blue hidden' }) +
      I('ng2-cn-rules', 484, 150, '<div class="hd">rules</div>' +
        rule('ng2-cn-r0', 1, 'Shrinking steps') +
        rule('ng2-cn-r1', 2, '“If you…, then I…”') +
        rule('ng2-cn-r2', 3, 'Label the concession') +
        rule('ng2-cn-r3', 4, 'No reflex split') +
        rule('ng2-cn-r4', 5, 'Let silence work') +
        rule('ng2-cn-r5', 6, 'Trade the nibble'),
        { w: 296, cls: 'card gray hidden' }) +
      moral('ng2-cn-moral', 'Concede slowly, in shrinking steps, and only in trade'),
    steps: [
      { line: cnAt('Concession: giving', '- Plan them', '- Opening'), say: 'A <b>concession</b> is something you give up to move closer. Plan them before you start: here you have <b>' + usd(CN_ROOM) + '</b> of room down to your target.', run: function (a) {
        a.show('ng2-cn-you ng2-cn-leo ng2-cn-plan'); a.flash('ng2-cn-plan');
      }, wait: 3400 },
      { line: cnAt('✗ Growing steps', '“there is plenty more”'), say: 'Bigger and bigger steps tell Leo there is <b>plenty more</b>. He keeps pushing, and you end at ' + usd(CN_GROW_END) + ', below your target.', run: function (a) {
        a.show('ng2-cn-ga ng2-cn-axa');
        CN.grow.forEach(function (v, k) { a.later(300 * k, function () { a.show('ng2-cn-a' + k); a.flash('ng2-cn-a' + k); }); });
        a.later(1000, function () {
          a.show('ng2-cn-ma'); a.set('ng2-cn-nowv', usd(CN_GROW_END)); tone(a, 'ng2-cn-now', 'red');
          talk(a, 'ng2-cn-bl', '“Keep going, you’re almost there…”'); mood(a, 'ng2-cn-leo', 'hap'); mood(a, 'ng2-cn-you', 'sad');
        });
      }, wait: 4000 },
      { line: cnAt('✓ Shrinking steps', '“we are near my limit”'), say: 'Shrinking steps say “I’m <b>near my limit</b>”. Same pressure, but you stop at ' + usd(CN_SHRINK_END) + ', above your target.', run: function (a) {
        a.show('ng2-cn-gb ng2-cn-axb ng2-cn-rules');
        CN.shrink.forEach(function (v, k) { a.later(300 * k, function () { a.show('ng2-cn-b' + k); a.flash('ng2-cn-b' + k); }); });
        a.later(1000, function () {
          a.show('ng2-cn-mb'); a.set('ng2-cn-nowv', usd(CN_SHRINK_END)); tone(a, 'ng2-cn-now', 'green');
          talk(a, 'ng2-cn-bl', '“Sounds like that’s about it.”'); mood(a, 'ng2-cn-leo', null); mood(a, 'ng2-cn-you', null);
          lit(a, 'ng2-cn-r0');
        });
      }, wait: 4000 },
      { line: cnAt('# Never give for free', '- Trade:'), say: 'Leo asks for faster delivery. Don’t just say yes: <b>trade</b>. “If I do 4 weeks, then can you pay 50% upfront?”', run: function (a) {
        talk(a, 'ng2-cn-bl', '“Can you deliver in 4 weeks, not 6?”');
        a.later(700, function () { talk(a, 'ng2-cn-by', '“<b>If</b> I do 4 weeks, <b>then</b> can you pay 50% upfront?”'); lit(a, 'ng2-cn-r1'); });
      }, wait: 3800 },
      { line: cnAt('- Label it'), say: '<b>Label</b> what it costs you, so the value is seen. People tend to give back what they feel they received.', run: function (a) {
        talk(a, 'ng2-cn-by', '“4 weeks is a real stretch: I’d move another project for you.”');
        a.later(600, function () { talk(a, 'ng2-cn-bl', '“I appreciate that. 50% upfront is fine.”'); mood(a, 'ng2-cn-leo', 'hap'); lit(a, 'ng2-cn-r2'); });
      }, wait: 3800 },
      { line: cnAt('- Splitting the difference'), say: 'Leo offers ' + usd(CN.leoOffer) + ' and says “let’s split it”: ' + usd(CN_SPLIT) + '. That is below your target, so you <b>counter with a trade</b> instead.', run: function (a) {
        mood(a, 'ng2-cn-leo', null);
        talk(a, 'ng2-cn-bl', '“I’m at ' + usd(CN.leoOffer) + '. Split it? ' + usd(CN_SPLIT) + '.”');
        a.later(700, function () {
          talk(a, 'ng2-cn-by', '“I can do ' + usd(CN.counter) + ' if you sign this week.”');
          a.set('ng2-cn-nowv', usd(CN.counter)); lit(a, 'ng2-cn-r3');
        });
      }, wait: 4000 },
      { line: cnAt('- Conceding just to fill'), say: 'Then… silence. It is tempting to fill it with a discount. <b>Don’t</b>: wait calmly and let Leo think.', run: function (a) {
        talk(a, 'ng2-cn-bl', '…');
        talk(a, 'ng2-cn-by', '<i class="ng2-btag">thinking</i>✗ “Okay, ' + usd(CN.counter - 500) + '?” Wait.');
        a.add('ng2-cn-by', 'ng2-th');
        a.later(900, function () { talk(a, 'ng2-cn-bl', '“…Okay. ' + usd(CN.counter) + ', signed this week.”'); lit(a, 'ng2-cn-r4'); });
      }, wait: 4000 },
      { line: cnAt('- The nibble', 'answer with a trade'), say: 'After the yes comes the <b>nibble</b>: one small extra. Answer it with a small trade, not a free gift.', run: function (a) {
        a.rm('ng2-cn-by', 'ng2-th');
        talk(a, 'ng2-cn-bl', '“Oh, and can you add a logo too?”');
        a.later(700, function () { talk(a, 'ng2-cn-by', '“Happy to, if I can show the site in my portfolio.”'); lit(a, 'ng2-cn-r5'); });
      }, wait: 3800 },
      { line: cnAt('# Write down the whole'), say: 'Write the <b>whole package</b> down: price, delivery, payment and extras. Every concession bought something.', run: function (a) {
        a.hide('ng2-cn-ga ng2-cn-gb ng2-cn-axa ng2-cn-axb ng2-cn-ma ng2-cn-mb ng2-cn-a0 ng2-cn-a1 ng2-cn-a2 ng2-cn-b0 ng2-cn-b1 ng2-cn-b2');
        a.show('ng2-cn-pkg'); a.flash('ng2-cn-pkg');
        talk(a, 'ng2-cn-bl', '“Deal.”'); talk(a, 'ng2-cn-by', '“Deal. I’ll send it in writing.”');
        mood(a, 'ng2-cn-you', 'hap'); mood(a, 'ng2-cn-leo', 'hap');
      }, wait: 3600 },
      { say: 'Concede <b>slowly</b>, in shrinking steps, and only in <b>trade</b>.', run: function (a) {
        a.hide('ng2-cn-by ng2-cn-bl'); a.show('ng2-cn-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Creating Value ======================= */
  var cvCode = [
    '# Creating Value',
    'Myth: “the pie is fixed; your gain is my loss”',
    '(Bazerman & Neale call it the “mythical fixed pie”)',
    '',
    '# Add issues',
    '- Price, launch date, upfront payment, portfolio use',
    '- More issues = more room to trade',
    '',
    '# Find the priorities (ask “why?”)',
    '- Leo: launch before the holiday sale',
    '- You: cash flow (upfront payment)',
    '',
    '# Compare two deals',
    '- Meet in the middle on every issue',
    '- Trade: give on what they value more, get what you value more',
    '- Compatible issue: costs them nothing, helps you',
    '',
    '# Package offers (MESO)',
    '- Offer 2–3 packages, all equal for you',
    '- Their choice reveals their priorities',
    '',
    '# Then divide fairly',
    '- Use fair standards, check against your BATNA'
  ];
  var cvAt = finder(cvCode, 'creating-value');
  /* issues: option labels, your points and Leo's points for each option (points out of 100) */
  var CV = [
    { k: 'price', name: 'price', o: ['$10k', '$11k', '$12k'], you: [0, 20, 40], leo: [40, 20, 0] },
    { k: 'date', name: 'launch', o: ['10 wk', '8 wk', '6 wk'], you: [10, 5, 0], leo: [0, 25, 50] },
    { k: 'pay', name: 'upfront', o: ['0%', '25%', '50%'], you: [0, 15, 30], leo: [10, 5, 0] },
    { k: 'port', name: 'portfolio', o: ['no', 'yes'], you: [0, 10], leo: [0, 0] }
  ];
  var score = function (pick) {
    var y = 0, l = 0;
    CV.forEach(function (iss, k) { y += iss.you[pick[k]]; l += iss.leo[pick[k]]; });
    return [y, l];
  };
  var MIDDLE = [1, 1, 1, 0], HALF = [1, 2, 2, 0], TRADE = [1, 2, 2, 1];
  var MESO = [[1, 2, 2, 1], [2, 1, 1, 0], [1, 0, 2, 0]];
  var sMid = score(MIDDLE), sHalf = score(HALF), sTrade = score(TRADE);
  var sMeso = MESO.map(score);
  var CREATED = (sTrade[0] + sTrade[1]) - (sMid[0] + sMid[1]);
  if (sMid[0] !== 40 || sMid[1] !== 50 || sHalf[0] !== 50 || sHalf[1] !== 70 || sTrade[0] !== 60 || sTrade[1] !== 70 || CREATED !== 40 ||
      sMeso.some(function (s) { return s[0] !== 60; }) || sMeso[0][1] !== 70 || sMeso[1][1] !== 30 || sMeso[2][1] !== 20)
    throw new Error('creating-value: data');
  var BARW = 1.7; /* px per point (100 -> 170 px) */
  var cvRow = function (iss, k) {
    return I('ng2-cv-i' + k, 20, 46 + k * 42, '<b>' + iss.name + '</b>' + iss.o.map(function (o, j) {
      return '<span class="ng2-ch" id="ng2-cv-c' + k + j + '">' + o + '</span>';
    }).join('') + '<em class="ng2-star hidden" id="ng2-cv-s' + k + '"></em><i class="ng2-pts" id="ng2-cv-p' + k + '"></i>', { w: 440, cls: 'ng2-iss hidden' });
  };
  var pick = function (a, sel) {
    CV.forEach(function (iss, k) {
      iss.o.forEach(function (o, j) { a.rm('ng2-cv-c' + k + j, 'ng2-sel'); });
      if (sel[k] === undefined) { a.text('ng2-cv-p' + k, ''); return; }
      a.add('ng2-cv-c' + k + sel[k], 'ng2-sel');
      a.text('ng2-cv-p' + k, '<span class="ng2-py">+' + iss.you[sel[k]] + '</span><span class="ng2-pl">+' + iss.leo[sel[k]] + '</span>');
    });
    /* only issues that are on the table count; with all issues present it must match score() */
    var y = 0, l = 0;
    CV.forEach(function (iss, k) { if (sel[k] !== undefined) { y += iss.you[sel[k]]; l += iss.leo[sel[k]]; } });
    if (sel.length === CV.length) { var s = score(sel); if (s[0] !== y || s[1] !== l) throw new Error('creating-value: score'); }
    a.css('ng2-cv-gy', 'width', Math.round(y * BARW) + 'px'); a.set('ng2-cv-ny', String(y));
    a.css('ng2-cv-gl', 'width', Math.round(l * BARW) + 'px'); a.set('ng2-cv-nl', String(l));
    a.set('ng2-cv-nt', String(y + l));
  };
  var star = function (a, k, txt, t) { a.text('ng2-cv-s' + k, txt); tone(a, 'ng2-cv-s' + k, t); a.show('ng2-cv-s' + k); a.flash('ng2-cv-s' + k); };
  S.push({
    level: 'mid', id: 'creating-value', title: 'Creating Value', pillar: 'Creating value', file: 'creating-value.md',
    tag: 'Different priorities are an opportunity: trade what matters <b>less to you</b> for what matters <b>more</b>, and both sides gain.',
    code: cvCode.join('\n'),
    html:
      CV.map(cvRow).join('') +
      I('ng2-cv-sl', 364, 26, '<span class="ng2-py">you</span><span class="ng2-pl">Leo</span>', { w: 96, cls: 'ng2-pts ng2-ptsh hidden' }) +
      I('ng2-cv-pie', 120, 210, '<span class="chip red big">“what you win, I lose”?</span>', { w: 240, cls: 'hidden', style: 'text-align:center;' }) +
      cast('ng2-cv', 'designer') +
      I('ng2-cv-sc', 484, 46, '<div class="hd">points (out of 100 each)</div>' +
        '<div class="ng2-sbar blue"><b>you</b><span><i id="ng2-cv-gy"></i></span><em id="ng2-cv-ny">0</em></div>' +
        '<div class="ng2-sbar purple"><b>Leo</b><span><i id="ng2-cv-gl"></i></span><em id="ng2-cv-nl">0</em></div>' +
        '<div class="ng2-kv"><i>total value</i><b id="ng2-cv-nt">0</b></div>',
        { w: 296, cls: 'card gray hidden' }) +
      I('ng2-cv-cmp', 484, 186, '<div class="ng2-cmp"><span></span><b>you</b><b>Leo</b><b>total</b></div>' +
        '<div class="ng2-cmp amber"><span>middle on all</span><em>' + sMid[0] + '</em><em>' + sMid[1] + '</em><em>' + (sMid[0] + sMid[1]) + '</em></div>' +
        '<div class="ng2-cmp green"><span>trade</span><em>' + sTrade[0] + '</em><em>' + sTrade[1] + '</em><em>' + (sTrade[0] + sTrade[1]) + '</em></div>' +
        '<div class="ng2-calc">value created: <b>+' + CREATED + '</b></div>',
        { w: 296, cls: 'card green hidden' }) +
      I('ng2-cv-meso', 484, 186, '<div class="hd">3 packages · ' + sMeso[0][0] + ' pts each to you</div>' + MESO.map(function (m, j) {
        return '<div class="ng2-pk" id="ng2-cv-m' + j + '"><b>' + 'ABC'.charAt(j) + '</b><span>' +
          CV.map(function (iss, k) { return iss.o[m[k]]; }).join(' · ') + '</span></div>';
      }).join(''), { w: 296, cls: 'card blue hidden' }) +
      moral('ng2-cv-moral', 'Trade on different priorities: grow the pie, then divide it fairly'),
    steps: [
      { line: cvAt('Myth:', '(Bazerman'), say: 'Many people assume a <b>fixed pie</b>: whatever you win, I lose. With only one issue, price, it really can feel that way.', run: function (a) {
        a.show('ng2-cv-you ng2-cv-leo ng2-cv-i0 ng2-cv-sl ng2-cv-pie ng2-cv-sc'); pick(a, [1]);
        talk(a, 'ng2-cv-bl', '“Every dollar you get, I lose.”');
      }, wait: 3400 },
      { line: cvAt('# Add issues', '- Price, launch', '- More issues'), say: 'Put more <b>issues</b> on the table: launch date, upfront payment, portfolio use. Now there is room to trade.', run: function (a) {
        a.hide('ng2-cv-pie ng2-cv-bl'); a.show('ng2-cv-i1 ng2-cv-i2 ng2-cv-i3'); pick(a, [1]);
        a.flash('ng2-cv-i1 ng2-cv-i2 ng2-cv-i3');
      }, wait: 3200 },
      { line: cvAt('# Find the priorities', '- Leo: launch'), say: 'Ask <b>why</b>. Leo’s big need: launch before the holiday sale. A 6-week launch is worth a lot to him.', run: function (a) {
        talk(a, 'ng2-cv-by', '“What matters most to you here?”');
        a.later(700, function () { talk(a, 'ng2-cv-bl', '“Launching before the holiday sale.”'); star(a, 1, '★ Leo', 'purple'); });
      }, wait: 3600 },
      { line: cvAt('- You: cash flow'), say: 'Your big need is <b>cash flow</b>, so upfront payment is worth a lot to you, and costs Leo little.', run: function (a) {
        talk(a, 'ng2-cv-bl', '“And for you?”');
        a.later(700, function () { talk(a, 'ng2-cv-by', '“Cash flow. Upfront payment helps me a lot.”'); star(a, 2, '★ you', 'blue'); });
      }, wait: 3400 },
      { line: cvAt('- Meet in the middle'), say: 'Meeting in the <b>middle</b> on everything feels fair: you get ' + sMid[0] + ' points, Leo ' + sMid[1] + '. Total ' + (sMid[0] + sMid[1]) + '.', run: function (a) {
        a.hide('ng2-cv-by ng2-cv-bl'); pick(a, MIDDLE);
      }, wait: 3400 },
      { line: cvAt('- Trade: give'), say: 'Now <b>trade</b>: Leo gets the 6-week launch, you get 50% upfront. You rise to ' + sHalf[0] + ', Leo to ' + sHalf[1] + '. Both better off.', run: function (a) {
        pick(a, HALF); mood(a, 'ng2-cv-you', 'hap'); mood(a, 'ng2-cv-leo', 'hap');
        talk(a, 'ng2-cv-by', '“6 weeks, if you pay half upfront?”');
        a.later(600, function () { talk(a, 'ng2-cv-bl', '“Yes, that works much better.”'); });
      }, wait: 3800 },
      { line: cvAt('- Compatible issue'), say: 'Portfolio use costs Leo <b>nothing</b> and helps you: a free +' + (sTrade[0] - sHalf[0]) + '. Now ' + sTrade[0] + ' and ' + sTrade[1] + '.', run: function (a) {
        pick(a, TRADE);
        talk(a, 'ng2-cv-by', '“Could I show the site in my portfolio?”');
        a.later(600, function () { talk(a, 'ng2-cv-bl', '“Sure, no problem.”'); });
      }, wait: 3600 },
      { line: cvAt('# Package offers', '- Offer 2–3', '- Their choice'), say: 'Tip: offer <b>2–3 packages</b> at once, all equal for you. Leo picks A, and his choice shows what he values.', run: function (a) {
        a.show('ng2-cv-meso');
        talk(a, 'ng2-cv-by', '“Here are three options. Which suits you best?”');
        a.later(800, function () { talk(a, 'ng2-cv-bl', '“A, definitely.”'); tone(a, 'ng2-cv-m0', 'green'); a.add('ng2-cv-m0', 'ng2-on'); a.flash('ng2-cv-m0'); });
      }, wait: 3800 },
      { line: cvAt('# Then divide fairly', '- Use fair'), say: 'Trading grew total value from ' + (sMid[0] + sMid[1]) + ' to ' + (sTrade[0] + sTrade[1]) + ' (<b>+' + CREATED + '</b>). It still has to be divided fairly, using fair standards and your BATNA.', run: function (a) {
        a.hide('ng2-cv-meso ng2-cv-by ng2-cv-bl'); a.show('ng2-cv-cmp'); a.flash('ng2-cv-cmp');
      }, wait: 3800 },
      { say: 'Trade on <b>different priorities</b>: grow the pie, then divide it fairly.', run: function (a) {
        a.show('ng2-cv-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'anchoring': {
      facts: [
        ['Anchoring', 'people judge numbers by adjusting from a starting point, and usually adjust too little (Tversky & Kahneman, 1974)'],
        ['First offers', 'in many studies, the side that makes the first offer gets a better outcome when it has good information (Galinsky & Mussweiler, 2001)'],
        ['Precise numbers', '$12,450 tends to draw a smaller counter than $12,000: it signals research (Mason and colleagues, 2013)'],
        ['Credible range', 'an anchor works when you can justify it; beyond what you can explain, it hurts trust'],
        ['Re-anchoring', 'when they go first, move the talk to objective data: market rates, quotes, benchmarks']
      ],
      pitfalls: [
        'Making a first offer with no idea of the market.',
        'Countering from their extreme number instead of from your own analysis.',
        'An extreme first offer with no reasons: it can end the talk or damage the relationship.',
        'Forgetting that anchors also work on you: decide your walk-away before you hear their number.'
      ],
      uses: [
        'Quoting a project or price as a freelancer or supplier.',
        'Salary talks: a researched range based on market data.',
        'Buying: opening low but credibly, with reasons such as competing quotes.',
        'Budgets and estimates inside a company: the first estimate often sticks.'
      ],
      interview: [
        { q: 'The other side opens with an extreme number. What do you do?', a: 'Don’t counter from it. Acknowledge it briefly, say it is far from what the data shows, and re-anchor with your own reasoned number or outside benchmarks.' },
        { q: 'Should you always make the first offer?', a: 'No. Go first when you know the market well; then a credible, ambitious anchor helps. When you know little, ask questions first so you don’t anchor too low or too high.' }
      ]
    },
    'concessions': {
      facts: [
        ['Concession pattern', 'shrinking steps signal you are near your limit; growing or equal steps signal more room'],
        ['Conditional trade', '“If you…, then I…”: every concession buys something back'],
        ['Labelling', 'naming what a concession costs you makes its value visible, and people tend to reciprocate'],
        ['Split the difference', 'only fair when the two positions were both fair; otherwise it rewards the more extreme side'],
        ['The nibble', 'a small extra request after agreement; respond with a small trade or a clear price']
      ],
      pitfalls: [
        'Giving a concession just to be liked or to break a silence.',
        'Making the biggest concession first.',
        'Losing track of the whole package and conceding on each issue separately.',
        'Accepting a “split” that lands below your target.'
      ],
      uses: [
        'Price talks with clients and suppliers.',
        'Project scope and deadlines: trading time for scope or resources.',
        'Job offers: trading start date or remote days for salary or title.',
        'Internal requests: “If I take this on, which task can move?”'
      ],
      interview: [
        { q: 'The client asks for a 10% discount. How do you respond?', a: 'Don’t give it for free. Ask what they can offer in return (longer contract, faster payment, smaller scope) and phrase it as “If you…, then I…”. If you concede, make it smaller than your previous one.' },
        { q: 'Why do shrinking concessions matter?', a: 'The size of each step is a signal. Shrinking steps show you are close to your limit, so the other side stops pushing sooner.' }
      ]
    },
    'creating-value': {
      facts: [
        ['Integrative negotiation', 'finding deals that make both sides better off, not just dividing a fixed amount'],
        ['Mythical fixed pie', 'the common, often wrong belief that the other side’s interests are opposite to yours (Bazerman & Neale)'],
        ['Logrolling', 'trading on issues the two sides value differently: each gets what matters more to them'],
        ['Compatible issues', 'issues where both sides want the same thing; easy value that is often missed'],
        ['MESO', 'multiple equivalent simultaneous offers: several packages, equal for you, that reveal their priorities']
      ],
      pitfalls: [
        'Negotiating one issue at a time: nothing left to trade.',
        'Meeting in the middle on everything by habit.',
        'Not asking why: priorities stay hidden.',
        'Creating value and then giving all of it away: you still need to claim your fair share.'
      ],
      uses: [
        'Client deals: price, timing, payment terms, scope and support.',
        'Job offers: salary, start date, remote work, training budget.',
        'Team planning: trading deadlines, scope and staffing between teams.',
        'Supplier contracts: volume, contract length, delivery and price.'
      ],
      interview: [
        { q: 'How do you find value to trade?', a: 'Put several issues on the table, ask why each one matters, and look for issues they value more than you do (give those) and issues you value more (ask for those).' },
        { q: 'What is a MESO and why use it?', a: 'Two or three packages that are equally good for you. Their choice shows which issues matter most to them, and choosing feels better than being told.' }
      ]
    }
  });
})();
