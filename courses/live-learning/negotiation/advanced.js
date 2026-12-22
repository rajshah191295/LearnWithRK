/* Negotiation track — Advanced lessons (level 'adv'): tough tactics, multi-party negotiation,
 * negotiating across cultures. Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes');
 * each step highlights the note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws
 * if a line is missing, so notes and steps cannot drift apart).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; texts,
 * tones, moods and positions are set directly), so a deep link or fast-forward lands on the same picture.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * All numbers on stage come from fixed data below, with checks that throw if they drift.
 * CSS: advanced.css (every class and id prefixed ng3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  /* mark row k of a list as on, others dim (k < 0: all plain) */
  var focus = function (a, pre, n, k) {
    range(n).forEach(function (j) {
      a.rm(pre + j, 'ng3-on ng3-dim');
      if (k >= 0) a.add(pre + j, j === k ? 'ng3-on' : 'ng3-dim');
    });
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ng3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ng3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ng3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng3-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng3-mo ng3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng3-mo ng3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng3-mo ng3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ng3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng3-hap ng3-sad'); if (m) a.add(id, 'ng3-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ng3-bub ng3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, cls, html) { return I(id, x, y, html || '', { w: w, cls: 'ng3-tag ' + (cls || 'gray') + ' hidden' }); };
  var who = function (name, html) { return '<small>' + name + '</small>' + html; };

  var S = [];

  /* ======================= 1. Tough tactics ======================= */
  var ttCode = [
    '# Tough Tactics & How to Respond',
    'Name the tactic; don’t take the bait',
    '(Fisher & Ury: “negotiation jujitsu”)',
    '',
    '# Your preparation',
    '- BATNA: a rival quote of $40k',
    '- Walk-away: $44k (rival + $4k switching cost)',
    '- Market data: $36k–$42k for this scope',
    '',
    '# Common hardball tactics',
    '- Extreme anchor: an absurd first number',
    '- Exploding offer: “sign by 5 pm today”',
    '- Good cop / bad cop',
    '- Take it or leave it',
    '- Nibble: one more small ask after “yes”',
    '',
    '# Respond, don’t react',
    '- Pause: “go to the balcony” (Ury)',
    '- Name it calmly: “It sounds like…”',
    '- Anchor: don’t split it; re-anchor on data',
    '- Deadline: ask why; test if it is real',
    '- Good/bad cop: treat them as one team',
    '- Final offer: compare it with your BATNA',
    '- Nibble: trade it, “if we add X, then…”',
    '',
    '# Outcome',
    '- $41k: in the market range, under walk-away',
    '',
    '# Know when to walk',
    '- No deal beats a bad deal',
    '- Stay polite; leave the door open'
  ];
  var ttAt = finder(ttCode, 'tough-tactics');
  /* prices in $k per year (fixed data) */
  var TT = { min: 30, max: 95, batna: 40, sw: 4, mkt: [36, 42], anchor: 90, expl: 48, final: 46, deal: 41, nib: 2 };
  var TT_WALK = TT.batna + TT.sw;
  var TT_ROOM = TT_WALK - TT.deal;
  if (TT_WALK !== 44 || TT_ROOM !== 3 || TT.deal < TT.mkt[0] || TT.deal > TT.mkt[1] ||
      TT.final <= TT_WALK || TT.expl <= TT_WALK || TT.anchor > TT.max) throw new Error('tough-tactics: data');
  var ttPct = function (v) { return ((v - TT.min) / (TT.max - TT.min) * 100).toFixed(2) + '%'; };
  var TT_ROWS = [
    ['Extreme anchor', 're-anchor on data'],
    ['Exploding offer', 'ask why; test it'],
    ['Good cop / bad cop', 'treat as one team'],
    ['Take it or leave it', 'compare with BATNA'],
    ['Nibble', 'trade it: if… then…']
  ];
  /* row states: 0 hidden, 1 tactic only, 2 tactic + response; `cur` = row in focus */
  var ttRows = function (a, st, cur) {
    st.forEach(function (s, k) {
      var id = 'ng3-t-r' + k;
      if (s) a.show(id); else a.hide(id);
      if (s === 2) a.show(id + 'x'); else a.hide(id + 'x');
      a.rm(id, 'ng3-on'); if (k === cur) a.add(id, 'ng3-on');
    });
  };
  var ttPtr = function (a, v, label, t) {
    if (v === null) { a.hide('ng3-t-ptr'); return; }
    a.show('ng3-t-ptr'); a.css('ng3-t-ptr', 'left', ttPct(v)); a.text('ng3-t-pl', label); tone(a, 'ng3-t-ptr', t);
  };
  /* Victor's bubble sits low over his head, or high when Grace speaks too */
  var vicSay = function (a, html, hi) { a.move('ng3-t-bv', 584, hi ? 108 : 186); a.text('ng3-t-bv', who('Victor', html)); };
  var TT_ALL = ['ng3-t-asha', 'ng3-t-vic', 'ng3-t-gra', 'ng3-t-rul', 'ng3-t-prep', 'ng3-t-card', 'ng3-t-ba', 'ng3-t-bv', 'ng3-t-bg',
    'ng3-t-pause', 'ng3-t-res', 'ng3-t-moral'];
  var TT_BASE = 'ng3-t-asha ng3-t-vic ng3-t-rul ng3-t-prep ng3-t-card ';
  S.push({
    level: 'adv', id: 'tough-tactics', title: 'Tough Tactics & How to Respond', pillar: 'Hardball', file: 'tough-tactics.md',
    tag: 'Extreme anchors, exploding offers, good cop / bad cop: <b>name</b> the tactic and answer with data and your BATNA.',
    code: ttCode.join('\n'),
    html:
      I('ng3-t-rul', 30, 14, '<div class="ng3-bar">' +
          '<span class="ng3-band" style="left:' + ttPct(TT.mkt[0]) + ';width:calc(' + ttPct(TT.mkt[1]) + ' - ' + ttPct(TT.mkt[0]) + ')">' +
            '<i>market $' + TT.mkt[0] + 'k–$' + TT.mkt[1] + 'k</i></span>' +
          '<span class="ng3-walk" style="left:' + ttPct(TT_WALK) + '"><i>walk-away $' + TT_WALK + 'k</i></span>' +
          '<span class="ng3-ptr hidden" id="ng3-t-ptr"><b id="ng3-t-pl"></b></span>' +
        '</div>', { w: 590, h: 84, cls: 'ng3-rul hidden' }) +
      I('ng3-t-prep', 20, 106, '<div class="hd">Asha’s preparation</div>' +
        '<div class="ng3-kv"><span>BATNA</span><b>rival $' + TT.batna + 'k</b></div>', { w: 196, cls: 'card blue hidden' }) +
      I('ng3-t-card', 232, 112, '<div class="hd">tactic → response</div>' + TT_ROWS.map(function (r, k) {
        return '<div class="ng3-tr hidden" id="ng3-t-r' + k + '"><b>' + r[0] + '</b><span id="ng3-t-r' + k + 'x" class="hidden">→ ' + r[1] + '</span></div>';
      }).join(''), { w: 336, cls: 'card amber hidden' }) +
      fig('ng3-t-asha', 70, 288, 'Asha', 'buyer · ShopCo', 'blue') +
      fig('ng3-t-vic', 604, 288, 'Victor', 'sales', 'amber') +
      fig('ng3-t-gra', 704, 288, 'Grace', 'sales manager', 'red ng3-mgr') +
      bub('ng3-t-ba', 20, 186, 204, 'bl', 'blue') +
      bub('ng3-t-bv', 584, 186, 208, 'bl', 'amber') +
      bub('ng3-t-bg', 584, 186, 208, 'br', 'red') +
      tag('ng3-t-pause', 20, 222, 204, 'purple', '⏸ go to the balcony<br>breathe · don’t counter yet') +
      tag('ng3-t-res', 232, 326, 336, 'green', 'deal $' + TT.deal + 'k · inside the market · $' + TT_ROOM + 'k under walk-away') +
      moral('ng3-t-moral', 'Name the tactic, return to the data, and keep your BATNA in your pocket'),
    steps: [
      { line: ttAt('# Tough', 'Name the tactic', '(Fisher'), say: 'Asha buys a support contract from Victor. Hardball may come. The skill: <b>name</b> the tactic instead of taking the bait.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic ng3-t-gra', null);
        a.text('ng3-t-ba', who('Asha', 'Let’s talk about the 1-year support contract.'));
        paint(a, TT_ALL, 'ng3-t-asha ng3-t-vic ng3-t-ba');
      }, wait: 3400 },
      { line: ttAt('# Your preparation', '- BATNA:', '- Walk-away:', '- Market data:'), say: 'She prepared: a <b>rival quote</b> of $' + TT.batna + 'k (her BATNA), a <b>walk-away</b> of $' + TT_WALK + 'k after switching costs, and market data.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic ng3-t-gra', null); ttPtr(a, null); ttRows(a, [0, 0, 0, 0, 0], -1);
        paint(a, TT_ALL, 'ng3-t-asha ng3-t-vic ng3-t-rul ng3-t-prep');
      }, wait: 4000 },
      { line: ttAt('- Extreme anchor'), say: 'Victor opens at <b>$' + TT.anchor + 'k</b>, more than double the market. An <b>extreme anchor</b> tries to drag the whole talk upward.', run: function (a) {
        mood(a, 'ng3-t-asha', 'sad'); mood(a, 'ng3-t-vic', null);
        ttPtr(a, TT.anchor, 'their ask $' + TT.anchor + 'k', 'red'); ttRows(a, [1, 0, 0, 0, 0], 0);
        vicSay(a, 'Our standard price is <b>$' + TT.anchor + ',000</b>.');
        paint(a, TT_ALL, TT_BASE + 'ng3-t-bv');
      }, wait: 3800 },
      { line: ttAt('- Pause:'), say: 'Asha does not counter at once. She <b>goes to the balcony</b> (William Ury’s phrase): a calm, outside view before she answers.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null);
        ttPtr(a, TT.anchor, 'their ask $' + TT.anchor + 'k', 'red'); ttRows(a, [1, 0, 0, 0, 0], 0);
        paint(a, TT_ALL, TT_BASE + 'ng3-t-pause');
      }, wait: 3600 },
      { line: ttAt('- Name it calmly', '- Anchor: don’t split'), say: 'She doesn’t split the difference with $' + TT.anchor + 'k. She <b>re-anchors on data</b> and asks how they got there.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null);
        ttPtr(a, TT.anchor, 'their ask $' + TT.anchor + 'k', 'red'); ttRows(a, [2, 0, 0, 0, 0], 0);
        a.text('ng3-t-ba', who('Asha', 'Quotes for this scope are <b>$' + TT.mkt[0] + '–' + TT.mkt[1] + 'k</b>. How did you get to $' + TT.anchor + 'k?'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-ba');
        a.flash('ng3-t-rul');
      }, wait: 4000 },
      { line: ttAt('- Exploding offer', '- Deadline:'), say: 'Next, an <b>exploding offer</b>: $' + TT.expl + 'k, but only today. Asha <b>tests</b> the deadline instead of rushing.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null);
        ttPtr(a, TT.expl, 'their offer $' + TT.expl + 'k', 'amber'); ttRows(a, [2, 2, 0, 0, 0], 1);
        vicSay(a, '$' + TT.expl + 'k, but only if you <b>sign by 5 pm today</b>.');
        a.text('ng3-t-ba', who('Asha', 'What changes at 5 pm? A good offer will still be good tomorrow.'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-bv ng3-t-ba');
      }, wait: 4200 },
      { line: ttAt('- Good cop / bad cop', '- Good/bad cop:'), say: '<b>Good cop / bad cop</b>: Grace plays tough, Victor plays the friend. Asha treats them as <b>one team</b>.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null); mood(a, 'ng3-t-gra', 'sad');
        ttPtr(a, TT.expl, 'their offer $' + TT.expl + 'k', 'amber'); ttRows(a, [2, 2, 2, 0, 0], 2);
        vicSay(a, 'I’m on your side, but my boss is tough…', true);
        a.text('ng3-t-bg', who('Grace', '$' + TT.expl + 'k is already too generous.'));
        a.text('ng3-t-ba', who('Asha', 'You both speak for one company. Let’s find one answer together.'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bv ng3-t-bg ng3-t-ba');
      }, wait: 4400 },
      { line: ttAt('- Take it or leave it', '- Final offer:', '- No deal beats'), say: '“<b>Take it or leave it</b>: $' + TT.final + 'k.” That is above her $' + TT_WALK + 'k walk-away, so her BATNA wins. She says so, politely.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null); mood(a, 'ng3-t-gra', 'sad');
        ttPtr(a, TT.final, 'final $' + TT.final + 'k', 'red'); ttRows(a, [2, 2, 2, 2, 0], 3);
        a.text('ng3-t-bg', who('Grace', '<b>$' + TT.final + 'k. Take it or leave it.</b>'));
        a.text('ng3-t-ba', who('Asha', 'Then our $' + TT.batna + 'k option is better. I’d still prefer to work with you.'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bg ng3-t-ba');
      }, wait: 4400 },
      { line: ttAt('# Outcome', '- $41k:'), say: 'A real BATNA changes the talk. Victor comes back: <b>$' + TT.deal + 'k</b> for a 2-year term, inside the market and $' + TT_ROOM + 'k under her walk-away.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', 'hap'); mood(a, 'ng3-t-gra', null);
        ttPtr(a, TT.deal, 'deal $' + TT.deal + 'k', 'green'); ttRows(a, [2, 2, 2, 2, 0], -1);
        vicSay(a, 'Wait. <b>$' + TT.deal + 'k</b> a year if you sign for 2 years?');
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bv ng3-t-res');
      }, wait: 4200 },
      { line: ttAt('- Nibble: one', '- Nibble: trade', '- Stay polite'), say: 'After “yes” comes a <b>nibble</b>: “training is $' + TT.nib + 'k extra”. Asha <b>trades</b> it rather than just giving in, and stays friendly.', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', 'hap'); mood(a, 'ng3-t-gra', null);
        ttPtr(a, TT.deal, 'deal $' + TT.deal + 'k', 'green'); ttRows(a, [2, 2, 2, 2, 2], 4);
        vicSay(a, 'Oh, and training is $' + TT.nib + 'k extra, OK?');
        a.text('ng3-t-ba', who('Asha', 'If we add training, then the price is fixed for both years.'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bv ng3-t-ba ng3-t-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Multi-party negotiation ======================= */
  var mpCode = [
    '# Multi-Party Negotiation',
    'More parties: more interests, more possible deals',
    '(and more ways for the deal to fail)',
    '',
    '# Map the parties first',
    '- Who decides? Who can block? Who is affected?',
    '- Each party’s interests and BATNA',
    '',
    '# Coalitions',
    '- Any subgroup can make its own deal',
    '- Parties team up to gain power',
    '- Rival coalitions compete for members',
    '- A deal must beat every member’s alternative',
    '',
    '# Run the process',
    '- Agree the process before the substance',
    '- One shared text (single-text method)',
    '- Talk to likely allies first, one by one',
    '- Seek consensus; avoid quick majority votes',
    '',
    '# Close well',
    '- Check: the full deal beats every smaller deal',
    '- Write down who does what, by when',
    '(Raiffa; Lax & Sebenius; Fisher’s single text)'
  ];
  var mpAt = finder(mpCode, 'multi-party');
  /* three firms consider sharing one warehouse. Savings in $k per month for each group (fixed data). */
  var MP_P = [
    ['m', 'Mei', 'ShopCo', 'blue', 'lower storage cost', 'keep own warehouse'],
    ['t', 'Tom', 'FreshFarm', 'green', 'cold storage', 'keep own cold room'],
    ['r', 'Ravi', 'CityLink', 'amber', 'steady volume', 'keep own depot']
  ];
  var MP_V = { m: 0, t: 0, r: 0, mt: 30, mr: 24, tr: 18, mtr: 48 };
  var MP_SPLIT = { m: 20, t: 16, r: 12 };
  var MP_PAIRS = ['mt', 'mr', 'tr'];
  var mpGet = function (g) { return sum(g.split('').map(function (c) { return MP_SPLIT[c]; })); };
  (function () {
    var ok = mpGet('mtr') === MP_V.mtr && MP_V.mtr === 48;
    MP_PAIRS.forEach(function (g) { if (mpGet(g) < MP_V[g] || MP_V[g] >= MP_V.mtr) ok = false; });
    'mtr'.split('').forEach(function (c) { if (MP_SPLIT[c] < MP_V[c]) ok = false; });
    if (!ok) throw new Error('multi-party: data');
  })();
  var MP_NAME = { m: 'Mei', t: 'Tom', r: 'Ravi' };
  var gName = function (g) { return g.split('').map(function (c) { return MP_NAME[c]; }).join(' + '); };
  var MP_ROWS = MP_PAIRS.concat(['mtr', 'm']);
  var MP_MAX = MP_V.mtr;
  /* figure positions: slot x, row y; ring boxes [left, top, width, height] */
  var MP_Y = 290, MP_SLOT = [30, 150, 286];
  var MP_RING = { mt: [12, 270, 222, 124], mr: [12, 270, 222, 124], all: [12, 270, 354, 124] };
  /* layout: who stands in which slot, which ring, who is left out */
  var mpPlace = function (a, order, ring, out) {
    order.split('').forEach(function (c, k) { a.move('ng3-m-' + c, MP_SLOT[k], MP_Y); mood(a, 'ng3-m-' + c, c === out ? 'sad' : null); });
    if (!ring) { a.hide('ng3-m-ring'); return; }
    var r = MP_RING[ring];
    a.show('ng3-m-ring'); a.move('ng3-m-ring', r[0], r[1]); a.css('ng3-m-ring', 'width', r[2] + 'px'); a.css('ng3-m-ring', 'height', r[3] + 'px');
    tone(a, 'ng3-m-ring', ring === 'all' ? 'green' : 'blue');
  };
  /* one speech bubble, placed over slot k */
  var mpSay = function (a, k, name, html, t) {
    var right = k === 2;
    a.move('ng3-m-b', right ? MP_SLOT[k] + 74 - 230 : MP_SLOT[k] - 12, 180);
    a.rm('ng3-m-b', 'ng3-bl ng3-br'); a.add('ng3-m-b', right ? 'ng3-br' : 'ng3-bl'); tone(a, 'ng3-m-b', t);
    a.text('ng3-m-b', who(name, html));
  };
  var MP_PROC = ['agree the process first', 'one shared text: v1 → v2 → v3', 'allies first, one by one', 'consensus, not a quick vote'];
  var MP_ALL = ['ng3-m-m', 'ng3-m-t', 'ng3-m-r', 'ng3-m-ring', 'ng3-m-b', 'ng3-m-map', 'ng3-m-val', 'ng3-m-proc', 'ng3-m-split', 'ng3-m-sign', 'ng3-m-moral'];
  var MP_FIGS = 'ng3-m-m ng3-m-t ng3-m-r ';
  S.push({
    level: 'adv', id: 'multi-party', title: 'Multi-Party Negotiation', pillar: 'Coalitions', file: 'multi-party.md',
    tag: 'With three or more parties, <b>coalitions</b> form and break. Map everyone, run a fair process, and check the deal beats every smaller one.',
    code: mpCode.join('\n'),
    html:
      I('ng3-m-ring', MP_RING.all[0], MP_RING.all[1], '<span class="ng3-ringl" id="ng3-m-rl"></span>',
        { w: MP_RING.all[2], h: MP_RING.all[3], cls: 'ng3-ring blue hidden' }) +
      MP_P.map(function (p, k) { return fig('ng3-m-' + p[0], MP_SLOT[k], MP_Y, p[1], p[2], p[3]); }).join('') +
      bub('ng3-m-b', 18, 180, 230, 'bl', 'gray') +
      I('ng3-m-map', 392, 56, '<div class="hd">party map</div>' + MP_P.map(function (p) {
        return '<div class="ng3-pm ' + p[3] + '"><b>' + p[1] + '</b><span>wants ' + p[4] + '</span><i>BATNA: ' + p[5] + ' · saves $0</i></div>';
      }).join(''), { w: 388, cls: 'card gray hidden' }) +
      I('ng3-m-val', 392, 56, '<div class="hd">savings per month ($k)</div>' + MP_ROWS.map(function (g, k) {
        var v = MP_V[g];
        return '<div class="ng3-vr" id="ng3-m-v' + k + '"><span>' + (g.length === 1 ? 'anyone alone' : g.length === 3 ? 'all three' : gName(g)) + '</span>' +
          '<i class="ng3-vb ' + (g.length === 3 ? 'green' : 'blue') + '" style="width:' + Math.round(v / MP_MAX * 150) + 'px"></i><b>$' + v + 'k</b></div>';
      }).join(''), { w: 388, cls: 'card blue hidden' }) +
      I('ng3-m-proc', 392, 238, '<div class="hd">process</div>' + MP_PROC.map(function (t, k) {
        return '<div class="ng3-li" id="ng3-m-p' + k + '"><b>' + (k + 1) + '</b> ' + t + '</div>';
      }).join(''), { w: 388, cls: 'card purple hidden' }) +
      I('ng3-m-split', 392, 238, '<div class="hd">the $' + MP_V.mtr + 'k split · checked</div>' +
        '<div class="ng3-row">' + MP_P.map(function (p) { return '<span class="chip ' + p[3] + '">' + p[1] + ' $' + MP_SPLIT[p[0]] + 'k</span>'; }).join('') + '</div>' +
        MP_PAIRS.map(function (g) {
          return '<div class="ng3-chk">' + gName(g) + ': ' + g.split('').map(function (c) { return MP_SPLIT[c]; }).join(' + ') +
            ' = <b>' + mpGet(g) + '</b> ≥ ' + MP_V[g] + ' as a pair <i>✓</i></div>';
        }).join(''), { w: 388, cls: 'card green hidden' }) +
      tag('ng3-m-sign', 392, 238, 388, 'green', '✓ signed · Mei runs the lease (Mar 1) · Tom fits the cold room (Mar 15) · Ravi sets the route (Apr 1)') +
      moral('ng3-m-moral', 'Map every party, run a fair process, and make the full deal beat every side deal'),
    steps: [
      { line: mpAt('# Multi-Party', 'More parties', '(and more ways'), say: 'Three firms each rent their own space. Sharing one warehouse could save money, but three parties means <b>more interests</b> and more ways to fail.', run: function (a) {
        mpPlace(a, 'mtr', null, '');
        mpSay(a, 1, 'Tom', 'What if we shared one warehouse?', 'green');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-b');
      }, wait: 3800 },
      { line: mpAt('# Map the parties', '- Who decides', '- Each party’s interests'), say: 'First, <b>map the parties</b>: who decides, who can block, what each one wants, and each one’s BATNA.', run: function (a) {
        mpPlace(a, 'mtr', null, '');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-map');
      }, wait: 4000 },
      { line: mpAt('- Any subgroup'), say: 'Any <b>two</b> of them could also do a deal without the third. Each group creates a different amount of value.', run: function (a) {
        mpPlace(a, 'mtr', null, ''); focus(a, 'ng3-m-v', MP_ROWS.length, -1);
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val');
      }, wait: 4000 },
      { line: mpAt('- Parties team up'), say: 'Mei and Tom <b>team up</b>: together they save $' + MP_V.mt + 'k. Ravi is left out, with nothing.', run: function (a) {
        mpPlace(a, 'mtr', 'mt', 'r'); a.text('ng3-m-rl', gName('mt') + ' · $' + MP_V.mt + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 0);
        mpSay(a, 1, 'Tom', 'Just us two? We save <b>$' + MP_V.mt + 'k</b> a month.', 'green');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-b');
      }, wait: 4000 },
      { line: mpAt('- Rival coalitions'), say: 'Ravi strikes back with a <b>rival coalition</b>: a smaller pie, but a bigger slice for Mei. Pairs are unstable.', run: function (a) {
        mpPlace(a, 'mrt', 'mr', 't'); a.text('ng3-m-rl', gName('mr') + ' · $' + MP_V.mr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 1);
        mpSay(a, 1, 'Ravi', 'Drop Tom. Of our <b>$' + MP_V.mr + 'k</b>, you keep $16k.', 'amber');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-b');
      }, wait: 4200 },
      { line: mpAt('- A deal must beat'), say: 'Only <b>all three</b> together save $' + MP_V.mtr + 'k, more than any pair. But the split must beat what each could get elsewhere.', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', 'all three · $' + MP_V.mtr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 3);
        mpSay(a, 0, 'Mei', 'Together we save the most. Can we all do better?', 'blue');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-b');
      }, wait: 4200 },
      { line: mpAt('- Agree the process', '- One shared text'), say: 'Agree the <b>process</b> before the numbers. Then work on <b>one shared text</b>: everyone comments on the same draft.', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', 'all three · $' + MP_V.mtr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 3); focus(a, 'ng3-m-p', MP_PROC.length, -1);
        a.hide('ng3-m-p2 ng3-m-p3');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-proc');
      }, wait: 4200 },
      { line: mpAt('- Talk to likely allies', '- Seek consensus'), say: 'Talk to <b>likely allies</b> one by one first. And seek <b>consensus</b>: a 2-to-1 vote leaves a loser who may block later.', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', 'all three · $' + MP_V.mtr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 3); a.show('ng3-m-p2 ng3-m-p3'); focus(a, 'ng3-m-p', MP_PROC.length, -1);
        mpSay(a, 2, 'Ravi', 'I can live with that, if the route is fixed.', 'amber');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-proc ng3-m-b');
      }, wait: 4200 },
      { line: mpAt('- Check: the full deal'), say: 'The split: Mei $' + MP_SPLIT.m + 'k, Tom $' + MP_SPLIT.t + 'k, Ravi $' + MP_SPLIT.r + 'k. <b>Every pair</b> gets more than it could alone, so no side deal can beat it.', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', 'all three · $' + MP_V.mtr + 'k');
        mood(a, 'ng3-m-m ng3-m-t ng3-m-r', 'hap'); focus(a, 'ng3-m-v', MP_ROWS.length, -1);
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-split');
      }, wait: 4600 },
      { line: mpAt('- Write down who', '(Raiffa'), say: 'Close well: write down <b>who does what, by when</b>. With many parties, a vague deal falls apart fast.', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', 'all three · $' + MP_V.mtr + 'k');
        mood(a, 'ng3-m-m ng3-m-t ng3-m-r', 'hap'); focus(a, 'ng3-m-v', MP_ROWS.length, -1);
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-sign ng3-m-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Negotiating across cultures ======================= */
  var ccCode = [
    '# Negotiating across Cultures',
    'Same deal, different rules of the game',
    '(Erin Meyer, The Culture Map; E. T. Hall)',
    '',
    '# Scales that often differ',
    '- Communicating: explicit ↔ implicit',
    '- Deciding: top-down ↔ consensual',
    '- Trusting: task-based ↔ relationship-based',
    '- Disagreeing: open ↔ avoids confrontation',
    '(people vary; use scales, not stereotypes)',
    '',
    '# Japanese business styles (often)',
    '- The meeting often confirms, not decides',
    '- Silence and “kentou shimasu” need patience',
    '- Nemawashi 根回し: talk one-to-one before',
    '- Ringi 稟議: a written proposal, many stamps',
    '',
    '# What to do',
    '- Plan more time: slow start, fast execution',
    '- Share materials early, in writing',
    '- Build the relationship, not just the deal',
    '- Ask the process: “Who else needs to agree?”',
    '- Don’t push for a yes in the room'
  ];
  var ccAt = finder(ccCode, 'cross-cultural-negotiation');
  /* culture scales: position 0 (left end) .. 100 (right end). Sam's firm vs the Kintsu team (typical, not every person) */
  var CC_SC = [
    ['Communicating', 'explicit', 'implicit', 20, 82],
    ['Deciding', 'top-down', 'consensual', 15, 88],
    ['Trusting', 'task', 'relationship', 22, 72],
    ['Disagreeing', 'open', 'avoids', 25, 80]
  ];
  /* nemawashi: one-to-one talks before the meeting */
  var CC_NM = [
    ['Mon', 'Sato ↔ Kato', 'does it fit our systems?'],
    ['Tue', 'Sato ↔ Ono', 'budget and risk'],
    ['Wed', 'Ono ↔ Mori', 'division priority'],
    ['Thu', 'meeting', 'confirms what was agreed']
  ];
  /* ringi stamps, in approval order */
  var CC_ST = [['担当', 'staff', '加藤', 'Kato'], ['課長', 'section mgr', '佐藤', 'Sato'], ['部長', 'dept mgr', '小野', 'Ono'], ['本部長', 'division head', '森', 'Mori']];
  /* illustrative timelines in weeks: decide, implement, rework */
  var CC_TL = [['top-down, rushed', 'red', [1, 9, 4]], ['consensus first', 'green', [6, 6, 0]]];
  var CC_TOT = CC_TL.map(function (t) { return sum(t[2]); });
  var CC_DO = ['send a written summary (EN + JA) before each meeting', 'dinner with the team; small talk before business', 'ask: “Who else needs to agree?”', 'no yes/no push in the room; follow up 1:1'];
  (function () {
    var ok = CC_SC.length === 4 && CC_ST.length === 4 && CC_TOT[0] === 14 && CC_TOT[1] === 12;
    CC_SC.forEach(function (s) { if (!(s[3] >= 0 && s[3] <= 100 && s[4] >= 0 && s[4] <= 100 && s[3] < s[4])) ok = false; });
    if (!ok) throw new Error('cross-cultural-negotiation: data');
  })();
  var CC_W = 14; /* weeks shown on the timeline */
  var ccStamps = function (a, n) {
    range(CC_ST.length).forEach(function (k) { if (k < n) a.add('ng3-c-s' + k, 'ng3-done'); else a.rm('ng3-c-s' + k, 'ng3-done'); });
    if (n >= CC_ST.length) a.show('ng3-c-ok'); else a.hide('ng3-c-ok');
  };
  var ccDo = function (a, n, cur) {
    range(CC_DO.length).forEach(function (k) { if (k < n) a.show('ng3-c-d' + k); else a.hide('ng3-c-d' + k); });
    focus(a, 'ng3-c-d', CC_DO.length, cur);
  };
  /* Japanese-side bubble over figure k (0 Sato, 1 Ono, 2 Kato) */
  var CC_X = [440, 552, 664];
  var ccJp = function (a, k, name, html, t) {
    a.move('ng3-c-bj', k === 2 ? CC_X[k] + 74 - 236 : CC_X[k] - 10, 196);
    a.rm('ng3-c-bj', 'ng3-bl ng3-br'); a.add('ng3-c-bj', k === 2 ? 'ng3-br' : 'ng3-bl'); tone(a, 'ng3-c-bj', t);
    a.text('ng3-c-bj', who(name, html));
  };
  var CC_ALL = ['ng3-c-sam', 'ng3-c-sato', 'ng3-c-ono', 'ng3-c-kato', 'ng3-c-bs', 'ng3-c-bj', 'ng3-c-sc', 'ng3-c-nm', 'ng3-c-rg', 'ng3-c-tl', 'ng3-c-do', 'ng3-c-pat', 'ng3-c-moral'];
  var CC_FIGS = 'ng3-c-sam ng3-c-sato ng3-c-ono ng3-c-kato ';
  var ccMoods = function (a, sam, jp) { mood(a, 'ng3-c-sam', sam); mood(a, 'ng3-c-sato ng3-c-ono ng3-c-kato', jp); };
  S.push({
    level: 'adv', id: 'cross-cultural-negotiation', title: 'Negotiating across Cultures', pillar: 'Culture', file: 'cross-cultural.md',
    tag: 'Deciding, trusting and disagreeing differ across cultures. With many Japanese teams: <b>nemawashi</b>, <b>ringi</b> and patience.',
    code: ccCode.join('\n'),
    html:
      I('ng3-c-sc', 20, 14, '<div class="hd">two teams on four scales <i class="ng3-lg blue">● Sam’s firm</i> <i class="ng3-lg purple">● Kintsu team</i></div>' +
        CC_SC.map(function (s) {
          return '<div class="ng3-sc"><b>' + s[0] + '</b><span class="ng3-end">' + s[1] + '</span>' +
            '<span class="ng3-trk"><i class="ng3-dot blue" style="left:' + s[3] + '%"></i><i class="ng3-dot purple" style="left:' + s[4] + '%"></i></span>' +
            '<span class="ng3-end">' + s[2] + '</span></div>';
        }).join(''), { w: 584, cls: 'card gray hidden' }) +
      I('ng3-c-nm', 20, 14, '<div class="hd">nemawashi 根回し · “preparing the roots”</div>' + CC_NM.map(function (r, k) {
        return '<div class="ng3-nm' + (k === CC_NM.length - 1 ? ' ng3-last' : '') + '"><i>' + r[0] + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span></div>';
      }).join(''), { w: 584, cls: 'card purple hidden' }) +
      I('ng3-c-rg', 20, 14, '<div class="hd">ringi-sho 稟議書 · proposal: CloudDesk for 200 staff</div><div class="ng3-stamps">' + CC_ST.map(function (s, k) {
        return '<div class="ng3-stamp" id="ng3-c-s' + k + '"><small>' + s[0] + '</small><i>' + s[2] + '</i><span>' + s[1] + '<br>' + s[3] + '</span></div>';
      }).join('') + '<div class="ng3-ok hidden" id="ng3-c-ok">承認<small>approved</small></div></div>', { w: 584, cls: 'card red hidden' }) +
      I('ng3-c-tl', 20, 14, '<div class="hd">same project, two paths (illustrative, weeks)</div>' + CC_TL.map(function (t, k) {
        var seg = ['decide', 'implement', 'rework'];
        return '<div class="ng3-tl"><b>' + t[0] + '</b><span class="ng3-tlb">' + t[2].map(function (w, j) {
          return w ? '<i class="ng3-seg ng3-s' + j + '" style="width:' + (w / CC_W * 100).toFixed(2) + '%">' + (w < 2 ? '' : seg[j] + ' ') + w + '</i>' : '';
        }).join('') + '</span><em class="' + t[1] + '">' + CC_TOT[k] + ' wk</em></div>';
      }).join('') + '<div class="ng3-note">slow start, fast execution: people are already on board</div>', { w: 584, cls: 'card green hidden' }) +
      I('ng3-c-do', 20, 14, '<div class="hd">what Sam does now</div>' + CC_DO.map(function (t, k) {
        return '<div class="ng3-li hidden" id="ng3-c-d' + k + '"><b>' + (k + 1) + '</b> ' + t + '</div>';
      }).join(''), { w: 584, cls: 'card blue hidden' }) +
      fig('ng3-c-sam', 40, 290, 'Sam', 'vendor', 'blue') +
      fig('ng3-c-sato', CC_X[0], 290, 'Sato', 'section mgr', 'purple') +
      fig('ng3-c-ono', CC_X[1], 290, 'Ono', 'manager', 'amber ng3-mgr') +
      fig('ng3-c-kato', CC_X[2], 290, 'Kato', 'engineer', 'green') +
      bub('ng3-c-bs', 20, 196, 236, 'bl', 'blue') +
      bub('ng3-c-bj', 430, 196, 236, 'bl', 'purple') +
      tag('ng3-c-pat', 262, 320, 160, 'gray', '⏱ silence… patience') +
      moral('ng3-c-moral', 'Learn their process, give it time, and treat people as people, not as a culture'),
    steps: [
      { line: ccAt('# Negotiating across', 'Same deal'), say: 'Sam sells software to Kintsu, a Japanese firm. The first meeting went well, so Sam asks to <b>sign today</b>.', run: function (a) {
        ccMoods(a, 'hap', null);
        a.text('ng3-c-bs', who('Sam', 'Great meeting! Can we <b>sign today</b>?'));
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-bs');
      }, wait: 3600 },
      { line: ccAt('(Erin Meyer', '# Scales that', '- Communicating', '- Deciding', '- Trusting', '- Disagreeing'), say: 'Erin Meyer’s <b>Culture Map</b> places teams on scales. Here the two teams sit far apart on how they <b>decide</b>, trust and disagree.', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-sc');
      }, wait: 4400 },
      { line: ccAt('(people vary'), say: 'These are <b>tendencies</b>, not rules. Sato may be very direct; Sam may love consensus. Use scales to ask better questions, not to label people.', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-sc');
        a.flash('ng3-c-sc');
      }, wait: 4000 },
      { line: ccAt('- The meeting often', '- Silence and'), say: 'Sato answers “<b>kentou shimasu</b>” (we’ll consider it), then silence. In many Japanese firms the meeting <b>confirms</b>; it doesn’t decide.', run: function (a) {
        ccMoods(a, 'sad', null);
        a.text('ng3-c-bs', who('Sam', 'Can we <b>sign today</b>?'));
        ccJp(a, 0, 'Sato', '検討します。<br>kentou shimasu · “we’ll consider it”', 'purple');
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-sc ng3-c-bs ng3-c-bj ng3-c-pat');
      }, wait: 4400 },
      { line: ccAt('- Nemawashi'), say: '<b>Nemawashi</b> (根回し, “preparing the roots”): before a decision, people talk <b>one-to-one</b> so the meeting holds no surprises.', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-nm');
      }, wait: 4200 },
      { line: ccAt('- Ringi'), say: '<b>Ringi</b> (稟議): a written proposal moves up the line, collecting a <b>stamp</b> from each approver. Two so far.', run: function (a) {
        ccMoods(a, null, null); ccStamps(a, 2);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-rg');
      }, wait: 4200 },
      { line: ccAt('- Plan more time'), say: 'This is slower to <b>decide</b> but often faster to <b>execute</b>: in this example, 12 weeks in total vs 14 with rushed rework.', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-tl');
      }, wait: 4400 },
      { line: ccAt('- Share materials', '- Build the relationship'), say: 'Sam adapts: <b>written</b> material early (it travels through nemawashi and ringi), and time for the <b>relationship</b>, not only the deal.', run: function (a) {
        ccMoods(a, 'hap', 'hap'); ccDo(a, 2, -1);
        a.text('ng3-c-bs', who('Sam', 'I’ll send a summary in English and Japanese before each meeting.'));
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-do ng3-c-bs');
      }, wait: 4400 },
      { line: ccAt('- Ask the process', '- Don’t push'), say: 'Instead of pushing for a yes, Sam <b>asks about the process</b>. Now Sato can help Sam help the deal.', run: function (a) {
        ccMoods(a, null, 'hap'); ccDo(a, 4, 2);
        a.text('ng3-c-bs', who('Sam', 'Who else needs to agree, and what would help them?'));
        ccJp(a, 0, 'Sato', 'Our division head, Mori. A cost comparison would help.', 'purple');
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-do ng3-c-bs ng3-c-bj');
      }, wait: 4600 },
      { line: ccAt('- Ringi', '- Plan more time'), say: 'In week 6 the last <b>stamp</b> lands and the deal is approved, with everyone already on board to start fast.', run: function (a) {
        ccMoods(a, 'hap', 'hap'); ccStamps(a, CC_ST.length);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-rg ng3-c-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tough-tactics': {
      facts: [
        ['Negotiation jujitsu', 'Fisher & Ury (Getting to Yes): don’t push back against a tactic; step aside and redirect to interests and criteria'],
        ['Go to the balcony', 'William Ury (Getting Past No): pause and take an outside view before you react'],
        ['Extreme anchor', 'a first number far from fair value; it pulls counters toward it if you start “splitting the difference”'],
        ['Exploding offer', 'an artificial deadline that blocks comparison shopping'],
        ['Nibble', 'a small extra ask after agreement, when the other side feels committed']
      ],
      pitfalls: [
        'Countering an extreme anchor with your own extreme number: now you are both far from reality.',
        'Getting angry or matching the tactic: it escalates and you stop thinking.',
        'Bluffing about a BATNA you don’t really have; if it is called, you lose credibility.',
        'Calling the other side names (“that’s a cheap trick”): name the tactic, not the person.'
      ],
      uses: [
        'Buying from vendors with aggressive sales scripts.',
        'Car, property or contract purchases with “today only” prices.',
        'Internal budget talks where a manager plays tough.',
        'Spotting your own side’s hardball habits and dropping them.'
      ],
      interview: [
        { q: 'The other side says “final offer, take it or leave it.” What do you do?', a: 'Compare it with your walk-away and BATNA, calmly. If it is worse, say so politely and leave the door open; often a better offer follows. If it is better, you may accept.' },
        { q: 'How would you answer an absurd first offer?', a: 'Don’t counter it directly. Pause, then re-anchor with objective data (market quotes, benchmarks) and ask how they reached their number.' }
      ]
    },
    'multi-party': {
      facts: [
        ['Coalition', 'a subgroup that agrees to act together to gain power in a larger negotiation'],
        ['Stable deal', 'a split where no subgroup could do better on its own (in game theory, an allocation in the “core”)'],
        ['Single-text method', 'one shared draft improved in rounds; Roger Fisher’s idea, used at Camp David (1978)'],
        ['Blocking coalition', 'a group that cannot make a deal itself but can stop one'],
        ['Sequencing', 'Lax & Sebenius: choose who to approach first so early agreements build momentum']
      ],
      pitfalls: [
        'Treating it as many 1-to-1 talks and missing the side deals between others.',
        'Forcing a majority vote: the outvoted party may block implementation.',
        'Splitting value equally without checking what each subgroup could get alone.',
        'Leaving roles and dates vague when many people must act.'
      ],
      uses: [
        'Joint ventures and shared services between companies.',
        'Projects with several departments sharing one budget.',
        'Industry groups, standards bodies and public–private deals.',
        'Family or community decisions with many stakeholders.'
      ],
      interview: [
        { q: 'Two of three partners want to cut a side deal without you. What do you do?', a: 'Show the value only the full group creates, and offer a split where each of them gets more than in the side deal. If you cannot, improve your own BATNA.' },
        { q: 'Why avoid a quick majority vote?', a: 'The losing party may resist or block later. Consensus takes longer but gives a deal that everyone will carry out.' }
      ]
    },
    'cross-cultural-negotiation': {
      facts: [
        ['The Culture Map', 'Erin Meyer (2014): eight scales, e.g. communicating, deciding, trusting, disagreeing'],
        ['High vs low context', 'Edward T. Hall: how much meaning lives in context rather than in explicit words'],
        ['Nemawashi 根回し', 'informal one-to-one consensus building before a meeting; literally “going around the roots”'],
        ['Ringi 稟議', 'a written proposal (ringi-sho) circulated for approval stamps (hanko) up the hierarchy'],
        ['Kentou shimasu 検討します', '“we will consider it”: sometimes literal, often a polite “not now”; check later']
      ],
      pitfalls: [
        'Stereotyping: assuming every Japanese (or any) counterpart behaves the same way.',
        'Reading silence as agreement, or filling it with a discount.',
        'Pushing for a decision in the meeting when the real process happens outside it.',
        'Skipping relationship time because “it is just small talk”.'
      ],
      uses: [
        'Selling to or partnering with Japanese companies.',
        'Global teams where one side decides top-down and the other by consensus.',
        'Planning timelines that include approval routes.',
        'Preparing written summaries for people who will read, not hear, your proposal.'
      ],
      interview: [
        { q: 'A Japanese client says “kentou shimasu” and goes quiet. What next?', a: 'Don’t push for a yes. Agree a light next step, send written material, and ask your contact one-to-one who else needs to agree and what would help them.' },
        { q: 'Why can consensus decisions end up faster overall?', a: 'People raise concerns early (nemawashi, ringi), so once approved, implementation runs with little rework or resistance.' }
      ]
    }
  });
})();
