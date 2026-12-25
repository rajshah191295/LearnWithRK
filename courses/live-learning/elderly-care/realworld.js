/* Elderly & Nursing Care track — Real world lessons (level 'pro'): a client project at a care group, the Japan
 * market and its workforce gap, and an incident at a care billing vendor.
 * Stage is 800 x 450 px; NOTES panel; steps find their note lines by full text (the finder throws if missing).
 * Every step paints its full end state (paint() / wires()), so a deep link or a jump matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules and national figures are described as of 2026. People, companies and project figures are fictional.
 * General education, not legal, medical or financial advice. CSS: realworld.css + core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-p-', K = 'telderlycar-';
  var $ = function (k) { return P + k; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Units {0} of {1}', 5, 9): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + K + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('elderly-care ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  /* item registry: every stage item of the current lesson starts hidden and is listed for paint() */
  var reg = [], wreg = [];
  var begin = function () { reg = []; wreg = []; };
  var X = function (k, x, y, html, o) {
    o = o || {}; reg.push(k);
    return I($(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var node = function (k, x, y, w, h, t, s, tone) { return X(k, x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: K + 'node ' + tone }); };
  var card = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: 'card ' + K + 'card ' + tone }); };
  var tag = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: K + 'tag ' + (tone || 'gray') }); };
  var cap = function (k, x, y, w, html) { return X(k, x, y, html, { w: w, cls: K + 'cap' }); };
  var blk = function (k, x, y, w, h, b, s, tone) { return X(k, x, y, '<b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : ''), { w: w, h: h, cls: K + 'blk ' + tone }); };
  var big = function (k, x, y, w, b, s, tone) { return X(k, x, y, b + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: K + 'big ' + (tone || '') }); };
  /* one bar row: label (w lw) + bar (width bw) + optional value after the bar */
  var barRow = function (k, x, y, lw, bw, h, label, val, tone) {
    return X(k + 'l', x, y, label, { w: lw, h: h, cls: K + 'blab' }) +
      X(k, x + lw + 10, y, '', { w: Math.max(6, bw), h: h, cls: K + 'bar ' + tone }) +
      X(k + 'v', x + lw + 16 + Math.max(6, bw), y, val, { w: 110, h: h, cls: K + 'val' });
  };
  var W = function (k, d, o) { wreg.push(k); return wire($(k), d, o); };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide(off.map($).join(' '));
    if (on.length) a.show(on.map($).join(' '));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), K + c); else a.rm($(k), K + c); }); };
  /* expand 'x*' shorthands: 'v*' with n=5 -> v0..v4, plus the bar row label/value parts with 'r#' */
  var rows = function (p, n) { var r = []; range(n).forEach(function (k) { r.push(p + k, p + k + 'l', p + k + 'v'); }); return r; };
  /* lesson(o): o.notes (array), o.html, o.wires (svg inner), o.moral, o.steps [{ at: [...], say, side, on: [...], w: [...], fx, wait }] */
  var lesson = function (o) {
    var at = finder(o.id, o.notes);
    var all = reg.concat(['side', 'moral']), wall = wreg.slice();
    var html = (wall.length ? svg(o.wires) : '') + o.html +
      I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + K + 'side hidden' }) +
      I($('moral'), 20, 396, '<span>' + o.moral + '</span>', { w: 760, cls: 'moral ' + K + 'moral hidden' });
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: html,
      steps: o.steps.map(function (s) {
        return {
          line: at.apply(null, s.at), say: s.say, wait: s.wait || 3800,
          run: function (a) {
            var on = s.on.slice();
            if (s.side) { a.text($('side'), s.side); on.push('side'); }
            if (s.moral) on.push('moral');
            paint(a, all, on); wires(a, wall, s.w || []);
            if (o.reset) o.reset(a);
            if (s.fx) s.fx(a);
          }
        };
      })
    };
  };

  var S = [];

  /* ======================= 10. Client project: going digital at a care group ======================= */
  var DG_SITES = 6, DG_RES = 420, DG_STAFF = 380;
  /* minutes per care worker per shift: [task, before, after, tone] */
  var DG_T = [['Writing records', 60, 35, 'blue'], ['Copying to the PC', 20, 0, 'red'], ['Handover', 25, 15, 'purple']];
  var DG_B = sum(DG_T.map(function (t) { return t[1]; })), DG_A = sum(DG_T.map(function (t) { return t[2]; }));
  var DG_OT0 = 1200, DG_OT1 = 700, DG_WAGE = 2000, DG_SAVE = (DG_OT0 - DG_OT1) * DG_WAGE;
  var DG_RUN = 600000, DG_NET = DG_SAVE - DG_RUN, DG_ONE = 8000000, DG_PAY = DG_ONE / DG_NET;
  var DG_RET0 = 4.0, DG_RET1 = 1.0;
  if (DG_B !== 105 || DG_A !== 50 || DG_SAVE !== 1000000 || DG_NET !== 400000 || DG_PAY !== 20) throw new Error('ec-pro-rollout: data');
  var DG_W = [['Pilot', 'site 1 · 3 months', 'blue'], ['Wave 1', 'sites 2–3', 'green'], ['Wave 2', 'sites 4–6', 'amber'], ['Stabilise', 'retire paper', 'purple']];
  begin();
  S.push(lesson({
    level: 'pro', id: 'ec-pro-rollout', title: 'Client Project: Going Digital at a Care Group', pillar: 'Client project', file: 'rollout.md',
    tag: 'A six-home care group moves from paper to tablets. The <b>time study</b>, the <b>pilot</b> and the <b>people</b> decide if it works.',
    notes: [
      '# The client: Midori Care Group (fictional)',
      '6 care homes, 420 residents, 380 staff',
      'Paper records, fax, 4.0% returned claims, overtime',
      '',
      '# Discovery: a time study',
      'Per worker per shift: 105 minutes of paperwork',
      '',
      '# Target design',
      'Tablets → care records → billing → federation',
      '',
      '# Pilot at one home',
      'Paperwork 105 → 50 minutes; returned claims 4.0% → 1.0%',
      '',
      '# People first',
      '- Night staff feared being watched',
      '- Older staff feared the tablets',
      '- Floor champions taught their own teams',
      '',
      '# Rollout in waves',
      'Pilot → wave 1 → wave 2 → stabilise',
      '',
      '# Business case',
      'Overtime 1,200 → 700 hours = ¥1,000,000 a month',
      'Minus ¥600,000 running cost; ¥8M set-up; payback 20 months',
      '',
      '# Risks',
      '- Network down: paper sheets, typed in later',
      '- Lock-in: a data export clause in the contract',
      '',
      '# Takeaway',
      'Measure first, pilot small, win the night shift'
    ],
    wires: W('aw0', 'M 130 90 L 160 90', {}) + W('aw1', 'M 320 90 L 290 90', {}) + W('aw2', 'M 225 120 L 225 196', {}) +
      W('aw3', 'M 290 226 L 320 226', {}) +
      range(3).map(function (k) { return W('ww' + k, 'M ' + (122 + k * 106) + ' 76 L ' + (126 + k * 106) + ' 76', {}); }).join(''),
    html:
      card('cl', 20, 40, 420, hd('Midori Care Group (fictional)') + li(f('{0} care homes · {1} residents · {2} staff', DG_SITES, DG_RES, num(DG_STAFF))) +
        li('Goal: less paperwork, fewer returned claims, less overtime'), 'green') +
      tag('pn0', 20, 170, 420, 'Paper care records, then typed again into a PC', 'red') +
      tag('pn1', 20, 210, 420, 'Service tables by fax with care managers', 'red') +
      tag('pn2', 20, 250, 420, f('{0}% returned claims · {1} overtime hours a month', DG_RET0.toFixed(1), num(DG_OT0)), 'red') +
      cap('bh', 20, 40, 420, 'Minutes of paperwork per care worker per shift: before') +
      DG_T.map(function (t, k) { return barRow('b' + k, 20, 76 + k * 42, 140, t[1] * 3, 32, t[0], f('{0} min', t[1]), t[3]); }).join('') +
      big('bt', 20, 216, 420, f('{0} min', DG_B), 'per worker per shift · almost two hours', 'red') +
      node('tab', 20, 60, 110, 60, 'Tablets', 'record at the bedside', 'blue') +
      node('rec', 160, 60, 130, 60, 'Care records', 'cloud system', 'green') +
      node('sen', 320, 60, 120, 60, 'Bed sensors', 'night alerts', 'gray') +
      node('bil', 160, 196, 130, 60, 'Billing', 'units → claims', 'purple') +
      node('fed', 320, 196, 120, 60, 'Federation', '国保連', 'red') +
      tag('tdl', 20, 290, 420, 'Plus: the care-plan data link replaces fax with care managers', 'gray') +
      cap('ah', 20, 40, 420, 'Pilot home, after 3 months: minutes per worker per shift') +
      DG_T.map(function (t, k) { return barRow('a' + k, 20, 76 + k * 42, 140, t[2] * 3, 32, t[0], f('{0} min', t[2]), t[3]); }).join('') +
      big('at', 20, 216, 205, f('{0} min', DG_A), f('was {0} min', DG_B), 'green') +
      big('ar', 235, 216, 205, DG_RET1.toFixed(1) + '%', f('returned claims · was {0}%', DG_RET0.toFixed(1)), 'green') +
      card('pp', 20, 40, 420, hd('What staff said, and what the team did') +
        li('“The sensors are there to watch us.” → shown only to the night team; used for residents, never for blame') +
        li('“I can’t use tablets.” → big buttons, voice input, practice time paid') +
        li('<b>Floor champions</b>: one trusted worker per floor teaches the others'), 'amber') +
      DG_W.map(function (w, k) { return blk('w' + k, 20 + k * 106, 48, 102, 56, w[0], w[1], w[2]); }).join('') +
      card('wc', 20, 130, 420, hd('Rules for each wave') + li('Go live on a weekday, never before a long holiday') +
        li('Paper and tablets side by side for two weeks, then paper stops') + li('Go/no-go: records complete, claims match, staff ready'), 'blue') +
      cap('ch', 20, 40, 420, 'Business case for the group, per month') +
      barRow('c0', 20, 76, 140, Math.round(DG_SAVE / 6000), 34, 'Overtime saved', yen(DG_SAVE), 'green') +
      barRow('c1', 20, 120, 140, DG_RUN / 6000, 34, 'Running cost', yen(DG_RUN), 'red') +
      barRow('c2', 20, 164, 140, Math.round(DG_NET / 6000), 34, 'Net saving', yen(DG_NET), 'blue') +
      big('cp', 20, 220, 420, f('{0} months', DG_PAY), f('payback · set-up {0} ÷ {1} a month', yen(DG_ONE), yen(DG_NET)), 'blue') +
      card('rk', 20, 40, 420, hd('Risks and answers') + li('<b>Network down</b>: printed sheets per floor, typed in within 24 hours') +
        li('<b>Vendor lock-in</b>: the contract lets the group export all data') +
        li('<b>Privacy</b>: tablets locked, access by role, no photos on personal phones') +
        li('<b>Fewer returned claims only if</b> records match the plan: weekly check'), 'gray'),
    moral: 'Measure first, pilot small, and win the night shift',
    steps: [
      { at: ['# The client: Midori Care Group (fictional)', '6 care homes, 420 residents, 380 staff', 'Paper records, fax, 4.0% returned claims, overtime'],
        on: ['cl', 'pn0', 'pn1', 'pn2'],
        say: f('Your client, <b>Midori Care Group</b>, runs {0} homes. Records are on paper and typed again; {1}% of claims come back; overtime is high.', DG_SITES, DG_RET0.toFixed(1)),
        side: hd('Your role') + li('An IT consultant hired to “go digital”.') +
          li('The real goal: time back for care and staff who stay.') },
      { at: ['# Discovery: a time study', 'Per worker per shift: 105 minutes of paperwork'], on: ['bh', 'bt'].concat(rows('b', 3)),
        say: f('First, <b>measure</b>. A week of time study shows <b>{0} minutes</b> of paperwork per worker per shift, {1} of them just copying.', DG_B, DG_T[1][1]),
        side: hd('Time study') + li('Shadow staff on day and night shifts.') + li('Count minutes, not opinions.') +
          li('This baseline proves the result later.') },
      { at: ['# Target design', 'Tablets → care records → billing → federation'], on: ['tab', 'rec', 'sen', 'bil', 'fed', 'tdl'], w: ['aw0', 'aw1', 'aw2', 'aw3'],
        say: 'The design: staff record once on <b>tablets</b>; the same records feed <b>billing</b> and the claim; sensors feed the night view.',
        side: hd('Choosing the system') + li('One care software for records, billing and the data link.') +
          li('Wi-Fi in every room comes first.'),
        fx: function (a) { a.send($('tab'), $('rec'), '▪'); a.later(600, function () { a.send($('rec'), $('bil'), '▪'); }); a.later(1200, function () { a.send($('bil'), $('fed'), 'claim'); }); } },
      { at: ['# Pilot at one home', 'Paperwork 105 → 50 minutes; returned claims 4.0% → 1.0%'], on: ['ah', 'at', 'ar'].concat(rows('a', 3)),
        say: f('After three months at the pilot home: <b>{0} → {1} minutes</b> of paperwork, and returned claims <b>{2}% → {3}%</b>.', DG_B, DG_A, DG_RET0.toFixed(1), DG_RET1.toFixed(1)),
        side: hd('Why claims improved') + li('Records are checked against the plan every week.') +
          li('No more typing errors from copying.') },
      { at: ['# People first', '- Night staff feared being watched', '- Older staff feared the tablets', '- Floor champions taught their own teams'], on: ['pp'],
        say: 'The hard part is people. Night staff feared <b>surveillance</b>; older staff feared <b>tablets</b>. Trusted <b>floor champions</b> taught their teams.',
        side: hd('Change management') + li('Listen first, then answer each fear with a concrete change.') +
          li('Pay for practice time: learning on breaks fails.') },
      { at: ['# Rollout in waves', 'Pilot → wave 1 → wave 2 → stabilise'], on: keys('w', 4).concat(['wc']), w: keys('ww', 3),
        say: 'The other homes follow in <b>waves</b>, each with a go/no-go check. Paper runs alongside for two weeks, then stops.',
        side: hd('Timing in Japan') + li('Avoid Golden Week, Obon and the New Year.') +
          li('Avoid the first ten days of the month: claims are being sent.') },
      { at: ['# Business case', 'Overtime 1,200 → 700 hours = ¥1,000,000 a month', 'Minus ¥600,000 running cost; ¥8M set-up; payback 20 months'],
        on: ['ch', 'cp'].concat(rows('c', 3)),
        say: f('Overtime falls by {0} hours × {1} = <b>{2}</b> a month. After running costs, <b>{3}</b> net; the set-up pays back in <b>{4} months</b>.', DG_OT0 - DG_OT1, yen(DG_WAGE), yen(DG_SAVE), yen(DG_NET), DG_PAY),
        side: hd('Beyond the money') + li('Lower turnover: hiring and training cost a lot.') +
          li('A possible add-on for using tech (2024).') + li('Show both, but plan on the hard savings.') },
      { at: ['# Risks', '- Network down: paper sheets, typed in later', '- Lock-in: a data export clause in the contract'], on: ['rk'],
        say: 'Plan for failure: a <b>paper fallback</b> when the network is down, a <b>data export</b> clause against lock-in, and strict <b>privacy</b> rules.',
        side: hd('Care cannot stop') + li('Residents need care whether the system works or not.') +
          li('Test the fallback in a drill.') },
      { at: ['# Takeaway', 'Measure first, pilot small, win the night shift'], on: ['tab', 'rec', 'sen', 'bil', 'fed'], w: ['aw0', 'aw1', 'aw2', 'aw3'], moral: true,
        say: 'Digital care projects succeed when you <b>measure first</b>, <b>pilot small</b>, and win over the people on the <b>night shift</b>.',
        side: hd('Remember') + li('Baseline: 105 min of paperwork.') + li('Pilot: 50 min, 1.0% returned claims.') +
          li('Payback in 20 months on overtime alone.') }
    ]
  }));

  /* ======================= 11. The Japan market: 2025, 2040 and the workforce gap ======================= */
  var MK_W22 = 215, MK_W40 = 272, MK_GAP = MK_W40 - MK_W22;   /* care workers, in 10,000s (MHLW estimate, 2024) */
  var MK_P1 = 2911, MK_P9 = 6225, MK_PX = (MK_P9 / MK_P1).toFixed(1); /* Category 1 monthly premium, national average */
  if (MK_GAP !== 57 || MK_PX !== '2.1') throw new Error('ec-pro-market: data');
  var MK_TL = [['2000', 'care insurance starts', 'blue'], ['2025', 'all baby boomers 75+', 'amber'], ['2040', 'elderly near peak', 'red']];
  var MK_CC = [['Housing', 'safe home', 'gray'], ['Medical', 'clinic, home doctor', 'blue'], ['Care', 'home, day, facility', 'green'],
    ['Prevention', 'stay active', 'amber'], ['Daily life', 'meals, watch, help', 'purple']];
  var MK_CPOS = [[165, 60], [300, 150], [250, 280], [80, 280], [30, 150]];
  begin();
  S.push(lesson({
    level: 'pro', id: 'ec-pro-market', title: 'The Japan Market: 2025, 2040 and the Workforce Gap', pillar: 'Japan market', file: 'market.md',
    tag: 'Japan’s care market grows with the <b>oldest population in the world</b>, while the number of people who can give care <b>shrinks</b>.',
    notes: [
      '# Milestones',
      '- 2000: long-term care insurance starts',
      '- 2025: all baby boomers (団塊の世代) are 75 or older',
      '- 2040: the number of older people nears its peak',
      '',
      '# Scale',
      '- About 29% of people are 65 or older',
      '- About 7 million people hold a care certification',
      '- Premium for 65+: ¥2,911 (2000–02) → ¥6,225 (2024–26)',
      '',
      '# The workforce gap',
      '2.15 million care workers (2022) → 2.72 million needed (2040)',
      '',
      '# Foreign care workers',
      '- EPA, the Care visa, Specified Skilled Worker',
      '- Technical intern training → a new system by 2027',
      '',
      '# Community-based integrated care',
      'Housing, medical, care, prevention, daily life within 30 minutes',
      '',
      '# Players and pressures',
      '- Non-profits, care chains and many small offices',
      '- Staff shortages close small home-help offices',
      '',
      '# Opportunities',
      '- Care tech, training, non-insured services',
      '- Support for working family carers',
      '',
      '# Takeaway',
      'Demand grows; people are the scarce resource'
    ],
    wires: W('tw0', 'M 145 80 L 160 80', {}) + W('tw1', 'M 290 80 L 305 80', {}) +
      range(5).map(function (k) { var p = MK_CPOS[k]; return W('cw' + k, 'M 230 218 L ' + (p[0] + 60) + ' ' + (p[1] + 24), { cls: 'dashed' }); }).join(''),
    html:
      MK_TL.map(function (t, k) { return blk('t' + k, 20 + k * 145, 50, 125, 64, t[0], t[1], t[2]); }).join('') +
      card('tc', 20, 140, 420, hd('Why 2025 and 2040 matter') + li('After 75, the need for care rises sharply') +
        li('By 2040 the working-age population falls fast: fewer people to give care and pay premiums'), 'gray') +
      big('s0', 20, 44, 205, 'about 29%', 'of people are 65+', 'amber') +
      big('s1', 235, 44, 205, 'about 7M', 'people with a care certification', 'purple') +
      cap('ph', 20, 150, 420, 'Monthly premium for people 65+, national average') +
      barRow('p0', 20, 180, 110, Math.round(MK_P1 / 30), 34, '2000–2002', yen(MK_P1), 'gray') +
      barRow('p1', 20, 224, 110, Math.round(MK_P9 / 30), 34, '2024–2026', yen(MK_P9), 'red') +
      tag('px', 20, 280, 420, f('{0}× in 24 years: more users, more costs', MK_PX), 'red') +
      cap('wh', 20, 40, 420, 'Care workers, in 10,000s (ministry estimate, 2024)') +
      barRow('w0', 20, 76, 120, Math.round(MK_W22 * 0.75), 38, 'Working (2022)', f('{0}', MK_W22), 'blue') +
      barRow('w1', 20, 128, 120, Math.round(MK_W40 * 0.75), 38, 'Needed (2040)', f('{0}', MK_W40), 'amber') +
      big('wg', 20, 196, 420, f('+{0}0,000', MK_GAP), 'more care workers needed by 2040', 'red') +
      card('fr', 20, 40, 420, hd('Routes for foreign care workers') + li('<b>EPA</b>: candidates from Indonesia, the Philippines and Viet Nam') +
        li('<b>Care visa</b> (在留資格「介護」): after passing the certified care worker exam') +
        li('<b>Specified Skilled Worker</b> (特定技能): skills and Japanese tests') +
        li('<b>Technical intern training</b>: to be replaced by a new system (育成就労) by 2027'), 'blue') +
      tag('frt', 20, 290, 420, 'Employers need Japanese support, housing and a career path', 'green') +
      X('cc', 160, 194, '<b>Older person</b><small>at home</small>', { w: 140, h: 50, cls: K + 'node red' }) +
      MK_CC.map(function (c, k) { return node('c' + k, MK_CPOS[k][0], MK_CPOS[k][1], 120, 48, c[0], c[1], c[2]); }).join('') +
      card('pl', 20, 40, 420, hd('Who provides care') + li('<b>Social welfare corporations</b>: most intensive care homes') +
        li('<b>Care chains</b>: listed and private companies with many sites') +
        li('<b>Small offices</b>: thousands of home-help and day services with few staff'), 'gray') +
      tag('pl0', 20, 230, 420, 'Pressure: helpers are scarce and fees are fixed by the state', 'red') +
      tag('pl1', 20, 270, 420, 'Result: small home-help offices close or merge', 'red') +
      card('op', 20, 40, 420, hd('Opportunities') + li('<b>Care tech</b>: sensors, records, AI drafts') +
        li('<b>Training and hiring</b> for foreign care workers') + li('<b>Non-insured services</b> (保険外): meals, outings, extra help, paid privately') +
        li('<b>Employers</b>: help staff who care for parents; about 100,000 people a year leave work to give care'), 'green'),
    moral: 'Demand keeps growing — people are the scarce resource',
    steps: [
      { at: ['# Milestones', '- 2000: long-term care insurance starts', '- 2025: all baby boomers (団塊の世代) are 75 or older', '- 2040: the number of older people nears its peak'],
        on: ['t0', 't1', 't2', 'tc'], w: ['tw0', 'tw1'],
        say: 'Three dates frame the market: <b>2000</b> insurance starts, <b>2025</b> all baby boomers are 75+, <b>2040</b> the older population nears its peak.',
        side: hd('The “2025 problem”') + li('The large post-war generation all passed 75 by 2025.') +
          li('The “2040 problem” is the shrinking workforce behind them.') },
      { at: ['# Scale', '- About 29% of people are 65 or older', '- About 7 million people hold a care certification'], on: ['s0', 's1'],
        say: 'About <b>29%</b> of Japan’s people are 65 or older, and about <b>7 million</b> hold a care certification.',
        side: hd('A big market') + li('Care insurance spends more than ¥10 trillion a year.') +
          li('Almost all of it at prices fixed by the state.') },
      { at: ['- Premium for 65+: ¥2,911 (2000–02) → ¥6,225 (2024–26)'], on: ['s0', 's1', 'ph', 'px'].concat(rows('p', 2)),
        say: f('The average premium for people 65+ rose from <b>{0}</b> to <b>{1}</b> a month: about <b>{2}×</b>.', yen(MK_P1), yen(MK_P9), MK_PX),
        side: hd('Cost pressure') + li('Every fee revision balances fair pay for care against premiums people can afford.') +
          li('Policy pushes prevention, home care and productivity.') },
      { at: ['# The workforce gap', '2.15 million care workers (2022) → 2.72 million needed (2040)'], on: ['wh', 'wg'].concat(rows('w', 2)),
        say: f('The ministry estimates <b>{0}0,000 more care workers</b> are needed by 2040 than worked in 2022. This gap shapes every business plan.', MK_GAP),
        side: hd('Why workers are scarce') + li('Pay below the average for all industries.') +
          li('Physical work, nights and weekends.') + li('Fewer young people overall.') },
      { at: ['# Foreign care workers', '- EPA, the Care visa, Specified Skilled Worker', '- Technical intern training → a new system by 2027'], on: ['fr', 'frt'],
        say: 'Foreign workers join through several routes: <b>EPA</b>, the <b>Care visa</b>, <b>Specified Skilled Worker</b>, and intern training, which a new system replaces by 2027.',
        side: hd('Making it work') + li('Japanese for care records and talking to residents.') +
          li('A clear path to the certified care worker exam.') + li('Fair pay and respect keep people.') },
      { at: ['# Community-based integrated care', 'Housing, medical, care, prevention, daily life within 30 minutes'],
        on: ['cc'].concat(keys('c', 5)), w: keys('cw', 5),
        say: 'National policy is <b>community-based integrated care</b>: housing, medical care, care, prevention and daily-life help within about <b>30 minutes</b> of home.',
        side: hd('地域包括ケアシステム') + li('Planned area by area, around junior high school districts.') +
          li('Community support centers coordinate it.') + li('Goal: live at home to the end if wished.') },
      { at: ['# Players and pressures', '- Non-profits, care chains and many small offices', '- Staff shortages close small home-help offices'], on: ['pl', 'pl0', 'pl1'],
        say: 'Providers range from <b>non-profits</b> to <b>chains</b> to <b>small offices</b>. With fixed fees and scarce helpers, small offices close or merge.',
        side: hd('Consolidation') + li('Larger groups share back offices, training and IT.') +
          li('Users in rural areas risk losing home-help services.') },
      { at: ['# Opportunities', '- Care tech, training, non-insured services', '- Support for working family carers'], on: ['op'],
        say: 'Opportunities: <b>care tech</b>, <b>training</b> foreign workers, <b>non-insured services</b>, and helping employers keep staff who care for parents.',
        side: hd('For IT people') + li('Care software, data links, sensors and AI.') +
          li('HR tools for family carers at work.') + li('Japanese support for foreign staff.') },
      { at: ['# Takeaway', 'Demand grows; people are the scarce resource'], on: ['wh', 'wg'].concat(rows('w', 2)), moral: true,
        say: 'In Japan’s care market, demand is certain. The scarce resource is <b>people</b>, so the winners save staff time and keep staff.',
        side: hd('Remember') + li('2025: boomers 75+; 2040: workforce gap.') + li('About 570,000 more workers needed.') +
          li('Community care within 30 minutes.') }
    ]
  }));

  /* ======================= 12. Incident: returned claims after a fee revision ======================= */
  var IN_CLIENTS = 300, IN_LINES = 36000;
  var IN_NORM = IN_LINES * 12 / 1000, IN_NOW = IN_LINES * 90 / 1000, IN_EXTRA = IN_NOW - IN_NORM;
  var IN_AVG = 60000, IN_CASH = IN_EXTRA * IN_AVG;
  if (IN_NORM !== 432 || IN_NOW !== 3240 || IN_EXTRA !== 2808 || IN_CASH !== 168480000) throw new Error('ec-pro-incident: data');
  var IN_TL = [['Detect', 'tickets spike', 'red'], ['Triage', 'which code?', 'amber'], ['Fix', 'fee table', 'blue'], ['Recover', 'claim again', 'green']];
  var IN_WHY = ['Claims came back: an add-on code was rejected', 'The fee table mapped one new tier to an old code',
    'Tests used only the most common tier', 'The revision checklist had no step for every tier', 'Root cause: a gap in the release process'];
  begin();
  S.push(lesson({
    level: 'pro', id: 'ec-pro-incident', title: 'Incident: Returned Claims After a Fee Revision', pillar: 'Incident', file: 'incident.md',
    tag: 'A software bug in a fee table sends thousands of claims back. Fix the data fast, <b>protect clients’ cash</b>, then fix the process.',
    notes: [
      '# Tsubasa Systems (fictional)',
      'Care billing software for 300 providers',
      '36,000 claim lines a month',
      '',
      '# What happened',
      'After a fee revision, returned claims jumped',
      'Normal 1.2% = 432 lines; this month 9.0% = 3,240',
      '',
      '# Impact',
      '2,808 extra lines × ¥60,000 = ¥168M paid a month late',
      '',
      '# Response',
      'Detect → triage → fix → recover',
      '- Claim the lines again by the next 10th',
      '- Tell clients what happened and when cash arrives',
      '',
      '# Five whys',
      'A new add-on tier was mapped to an old code',
      '',
      '# Prevention',
      '- Test every tier with sample claims',
      '- Revision checklist and a dry run before the 1st',
      '- Watch each client’s returned-claim rate',
      '',
      '# Takeaway',
      'In care, a billing bug is a cash crisis for clients'
    ],
    wires: range(3).map(function (k) { return W('iw' + k, 'M ' + (122 + k * 106) + ' 76 L ' + (126 + k * 106) + ' 76', {}); }).join('') +
      range(4).map(function (k) { return W('yw' + k, 'M 230 ' + (90 + k * 62) + ' L 230 ' + (102 + k * 62), {}); }).join(''),
    html:
      node('ven', 20, 60, 180, 64, 'Tsubasa Systems', 'billing software (fictional)', 'blue') +
      node('pr', 260, 60, 180, 64, f('{0} providers', IN_CLIENTS), 'day services, home help', 'green') +
      node('fd', 260, 170, 180, 64, 'Federation', 'checks claims', 'red') +
      tag('vl', 20, 270, 420, f('{0} claim lines a month', num(IN_LINES)), 'gray') +
      cap('rh', 20, 40, 420, 'Returned claim lines, per month') +
      barRow('r0', 20, 76, 120, Math.round(IN_NORM / 16), 38, 'Normal 1.2%', num(IN_NORM), 'gray') +
      barRow('r1', 20, 128, 120, Math.round(IN_NOW / 16), 38, 'This month 9.0%', num(IN_NOW), 'red') +
      big('cash', 20, 200, 420, f('¥{0}M', Math.round(IN_CASH / 1000000)), f('{0} extra lines × {1} · paid a month late', num(IN_EXTRA), yen(IN_AVG)), 'red') +
      card('ci', 20, 300, 420, hd('For a small day service') + li('One month of claims late = wages paid from savings'), 'amber') +
      IN_TL.map(function (t, k) { return blk('s' + k, 20 + k * 106, 48, 102, 56, t[0], t[1], t[2]); }).join('') +
      card('sc', 20, 130, 420, hd('The first 48 hours') + li('<b>Detect</b>: support tickets and return notices spike') +
        li('<b>Triage</b>: all returns share one add-on code and tier') +
        li('<b>Fix</b>: correct the fee table; release a tested hotfix') +
        li('<b>Recover</b>: rebuild and resend the claims by the next 10th'), 'blue') +
      card('cm', 20, 130, 420, hd('Message to clients (plain words)') + li('What happened, and that it was our error') +
        li('Which claims are affected, by name') + li('When the money will arrive, and who to call'), 'green') +
      IN_WHY.map(function (w, k) { return tag('y' + k, 30, 56 + k * 62, 400, (k + 1) + '. ' + w, k === 4 ? 'red' : 'amber'); }).join('') +
      card('pv', 20, 40, 420, hd('Prevention') + li('Sample claims for <b>every</b> tier and add-on in the test suite') +
        li('A revision checklist, owned by one person, and a dry run before the 1st') +
        li('A dashboard of each client’s returned-claim rate: alarm above 3%') +
        li('A blameless review shared with the whole team'), 'purple'),
    moral: 'In care, a billing bug is a cash crisis for your clients',
    steps: [
      { at: ['# Tsubasa Systems (fictional)', 'Care billing software for 300 providers', '36,000 claim lines a month'], on: ['ven', 'pr', 'fd', 'vl'],
        say: f('You lead support at <b>Tsubasa Systems</b>, whose billing software sends claims for <b>{0} providers</b>: {1} lines a month.', IN_CLIENTS, num(IN_LINES)),
        side: hd('Why billing software matters') + li('Providers live on monthly claims.') +
          li('Fee tables change with each revision.'),
        fx: function (a) { a.send($('ven'), $('pr'), 'update'); a.later(700, function () { a.send($('pr'), $('fd'), 'claims'); }); } },
      { at: ['# What happened', 'After a fee revision, returned claims jumped', 'Normal 1.2% = 432 lines; this month 9.0% = 3,240'],
        on: ['rh'].concat(rows('r', 2)),
        say: f('In the first month after a <b>fee revision</b>, returned claims jump from <b>{0}</b> lines to <b>{1}</b>.', num(IN_NORM), num(IN_NOW)),
        side: hd('Spot it early') + li('A normal month has a steady rate.') + li('A jump across many clients points at the software, not the clients.') },
      { at: ['# Impact', '2,808 extra lines × ¥60,000 = ¥168M paid a month late'], on: ['rh', 'cash', 'ci'].concat(rows('r', 2)),
        say: f('{0} extra lines × {1} on average = <b>¥{2} million</b> that providers receive <b>a month late</b>.', num(IN_EXTRA), yen(IN_AVG), Math.round(IN_CASH / 1000000)),
        side: hd('Impact in people') + li('Providers already wait about two months for claims.') +
          li('One more month can mean late wages at a small office.') },
      { at: ['# Response', 'Detect → triage → fix → recover'], on: keys('s', 4).concat(['sc']), w: keys('iw', 3),
        say: 'Run it as an incident: <b>detect</b>, <b>triage</b>, <b>fix</b> the fee table with a tested hotfix, and <b>recover</b> the claims.',
        side: hd('One incident lead') + li('Clear roles: fix, support, client messages.') + li('A shared timeline of facts.') },
      { at: ['- Claim the lines again by the next 10th'], on: keys('s', 4).concat(['sc']), w: keys('iw', 3),
        say: 'Recovery has a deadline: corrected claims must go out <b>by the next 10th</b>, or providers lose another month.',
        side: hd('Help each client') + li('A list of affected lines per provider.') +
          li('A one-click “rebuild and resend” in the software.') + li('Calls to clients who did not act.'),
        fx: function (a) { a.flash($('s3')); } },
      { at: ['- Tell clients what happened and when cash arrives'], on: keys('s', 4).concat(['cm']), w: keys('iw', 3),
        say: 'Tell clients early and plainly: <b>what happened</b>, which claims, and <b>when the money arrives</b>. Own the error.',
        side: hd('Trust') + li('Silence makes clients guess and call.') + li('Japanese clients expect an apology and a clear plan to prevent it.') },
      { at: ['# Five whys', 'A new add-on tier was mapped to an old code'], on: keys('y', 5), w: keys('yw', 4),
        say: 'Ask <b>why</b> five times. The bug was one mapping, but the root cause was a <b>release process</b> that never tested every tier.',
        side: hd('Blameless review') + li('Find the gap in the process, not a person to blame.') +
          li('The engineer who made the mapping helps design the fix.') },
      { at: ['# Prevention', '- Test every tier with sample claims', '- Revision checklist and a dry run before the 1st', '- Watch each client’s returned-claim rate'],
        on: ['pv'],
        say: 'Prevent it: sample claims for <b>every tier</b>, a <b>checklist and dry run</b> before each revision, and an alarm on each client’s <b>returned-claim rate</b>.',
        side: hd('Next revision') + li('The next big fee revision is planned for 2027.') +
          li('Start the checklist months before.') },
      { at: ['# Takeaway', 'In care, a billing bug is a cash crisis for clients'], on: ['ven', 'pr', 'fd', 'vl'], moral: true,
        say: 'Care providers live on monthly claims. A billing bug is a <b>cash crisis</b> for them, so fix fast, speak plainly and close the process gap.',
        side: hd('Remember') + li('Detect → triage → fix → recover.') + li('Resend by the 10th.') +
          li('Test every tier before a revision.') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-pro-rollout': {
      facts: [['Time study', 'Measuring minutes per task on real shifts; the baseline for the business case'],
        ['Floor champion', 'A trusted worker who learns first and teaches the team'],
        ['Go/no-go', 'Checks before each wave: records complete, claims match, staff ready'],
        ['Payback', 'One-off cost ÷ net monthly saving; here ¥8M ÷ ¥400,000 = 20 months'],
        ['Paper fallback', 'Printed sheets used when the network is down, typed in later']],
      pitfalls: ['Starting with a vendor demo instead of a time study.',
        'Going live before a long holiday or in the first ten days of the month.',
        'Ignoring the night shift, where most resistance and most benefit are.'],
      uses: ['An IT consultancy runs a care digitalisation project.',
        'A care group writes a grant application with the pilot results.',
        'A vendor uses the go/no-go list for every new client.'],
      interview: [{ q: 'How would you build the business case for tablets in a care home?', a: 'Measure today’s paperwork and overtime, run a pilot, then compare saved overtime with running costs and set-up to find the payback, adding softer gains like turnover separately.' },
        { q: 'Staff say the sensors are to watch them. What do you do?', a: 'Listen, limit who sees the data, state in writing it is for residents not for blame, and let night staff help design the alerts.' }]
    },
    'ec-pro-market': {
      facts: [['2025 problem', 'All baby boomers (団塊の世代) are 75 or older by 2025'],
        ['Workforce estimate', 'About 2.72 million care workers needed in 2040 vs 2.15 million in 2022'],
        ['Category 1 premium', 'National average ¥2,911 a month in 2000–02, ¥6,225 in 2024–26'],
        ['Community-based integrated care', 'Housing, medical, care, prevention and daily-life help within about 30 minutes'],
        ['Foreign worker routes', 'EPA, Care visa, Specified Skilled Worker, intern training (to be replaced by 2027)']],
      pitfalls: ['Planning growth on demand alone, without a hiring plan.',
        'Treating foreign workers as short-term labour instead of building careers.',
        'Pricing a non-insured service as if it were covered by insurance.'],
      uses: ['A care company plans a new site around staff it can hire.',
        'An IT firm sizes the market for care software.',
        'An HR team builds support for employees who care for parents.'],
      interview: [{ q: 'What is the biggest constraint in Japan’s care market?', a: 'Workers: demand is certain, but the ministry estimates about 570,000 more care workers are needed by 2040 than in 2022, while the working-age population shrinks.' },
        { q: 'What is community-based integrated care?', a: 'A policy to provide housing, medical care, care, prevention and daily-life support within about 30 minutes of home so people can keep living in their community.' }]
    },
    'ec-pro-incident': {
      facts: [['Returned claim (返戻)', 'Sent back by the federation; fix and resend, paid a month later'],
        ['Fee table', 'The software’s copy of national units and codes; changes with each revision'],
        ['Hotfix', 'A small, urgent, tested release that fixes one fault'],
        ['Five whys', 'Asking why repeatedly to reach the process cause'],
        ['Blameless review', 'A post-incident review that fixes the system, not a person']],
      pitfalls: ['Telling clients nothing until the fix is ready.',
        'Fixing the mapping but not the test gap, so the next revision repeats it.',
        'Watching only total returns, not each client’s rate.'],
      uses: ['A care software vendor prepares for the 2027 revision.',
        'A support team builds a returned-claim dashboard.',
        'A provider asks its vendor for its revision test plan.'],
      interview: [{ q: 'Returned claims jump after a fee revision. What do you do first?', a: 'Check if the jump is across many clients, find the shared code, stop it spreading, fix and test the fee table, help clients resend by the 10th and tell them plainly when cash will arrive.' },
        { q: 'How do you stop it happening again?', a: 'Test every tier and add-on with sample claims, run a revision checklist and dry run, monitor each client’s returned-claim rate and share a blameless review.' }]
    }
  });
})();
