/* Elderly & Nursing Care track — Intermediate lessons (level 'mid'): the care manager and care plan, care fees and
 * the monthly claim, and a provider's systems, data and KPIs (with a sample architecture diagram).
 * Stage is 800 x 450 px; NOTES panel; steps find their note lines by full text (the finder throws if missing).
 * Every step paints its full end state (paint() / wires()), so a deep link or a jump matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described as of 2026. People, companies and figures are fictional examples; unit counts per
 * service are example values, not official prices. General education, not legal or financial advice.
 * CSS: intermediate.css + the shared rules in core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-m-', K = 'telderlycar-';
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
  var seg = function (k, x, y, w, h, tone) { return X(k, x, y, '', { w: w, h: h, cls: K + 'seg ' + tone }); };
  var frame = function (k, x, y, w, h, label, tone) { return X(k, x, y, '<span>' + label + '</span>', { w: w, h: h, cls: K + 'frame ' + (tone || 'red') }); };

  /* ======================= 4. The care manager and the care plan ======================= */
  var CP_LIMIT = 19705;   /* Care 2 monthly limit, units */
  /* Mrs. Sato's month (example units): [service, count, units each, tone] */
  var CP_SV = [['Day service', 13, 700, 'green'], ['Home help', 9, 400, 'blue'], ['Home nursing', 4, 820, 'purple'], ['Bed rental', 1, 1100, 'amber']];
  var CP_U = CP_SV.map(function (s) { return s[1] * s[2]; });
  var CP_TOTAL = sum(CP_U), CP_LEFT = CP_LIMIT - CP_TOTAL;
  if (CP_TOTAL !== 17080 || CP_LEFT !== 2625 || CP_U[0] !== 9100) throw new Error('ec-care-plan: data');
  var CP_SCALE = 420 / CP_LIMIT;
  var CP_CYC = [['Assess', 'needs, wishes, home', 'blue'], ['Draft', 'goals + weekly services', 'green'], ['Meeting', 'all providers (担当者会議)', 'amber'],
    ['Consent', 'the user signs', 'purple'], ['Monitor', 'home visit each month', 'red']];
  var CP_POS = [[155, 62], [288, 146], [237, 280], [73, 280], [22, 146]];
  var CP_C = CP_POS.map(function (p) { return [p[0] + 75, p[1] + 25]; });
  var cpWire = function (k) {
    var a = CP_C[k], b = CP_C[(k + 1) % 5];
    var p = function (t) { return Math.round(a[0] + t * (b[0] - a[0])) + ' ' + Math.round(a[1] + t * (b[1] - a[1])); };
    return W('cw' + k, 'M ' + p(0.36) + ' L ' + p(0.64), {});
  };
  begin();
  S.push(lesson({
    level: 'mid', id: 'ec-care-plan', title: 'The Care Manager and the Care Plan', pillar: 'Process', file: 'care-plan.md',
    tag: 'A <b>care manager</b> turns a care level into a monthly plan: which services, how often, and within the limit.',
    notes: [
      '# The care manager (ケアマネジャー)',
      'A certified specialist at a care-planning office',
      'No copay for the user: insurance pays in full',
      '',
      '# The care-plan cycle',
      '- Assess: needs, wishes, family, home',
      '- Draft: goals and weekly services',
      '- Meeting with all providers (担当者会議)',
      '- Consent: the user agrees and signs',
      '- Monitor: a home visit every month',
      '',
      '# Fitting the plan to the limit',
      'Mrs. Sato, Care 2: limit 19,705 units',
      'Planned 17,080 units; 2,625 left',
      '',
      '# Paperwork each month',
      '- Service-use table to each provider (提供票)',
      '- Benefit-management form to the federation (給付管理票)',
      '',
      '# Support 1–2',
      'Plans come from the community support center',
      '',
      '# Takeaway',
      'One plan, many providers, one monthly limit'
    ],
    wires: range(5).map(cpWire).join('') +
      W('pw0', 'M 140 90 L 300 70', {}) + W('pw1', 'M 140 106 L 300 150', {}) + W('pw2', 'M 140 122 L 300 230', {}) +
      W('pw3', 'M 80 132 L 80 290', {}) + W('pw4', 'M 360 250 L 160 300', { cls: 'dashed' }),
    html:
      node('cmg', 20, 60, 190, 64, 'Ms. Mori, care manager', 'Aoba Care Planning', 'purple') +
      node('usr', 250, 60, 190, 64, 'Mrs. Sato, 84', 'Care 2 · lives with daughter', 'blue') +
      card('cmc', 20, 150, 420, hd('Care manager (介護支援専門員)') + li('Passed a prefecture exam after years of work in care, nursing or welfare') +
        li('Chosen by the user; works for a care-planning office (居宅介護支援事業所)') + li('Paid by insurance per user per month'), 'purple') +
      CP_CYC.map(function (c, k) { return node('k' + k, CP_POS[k][0], CP_POS[k][1], 150, 50, c[0], c[1], c[2]); }).join('') +
      X('cyc', 165, 186, '<b>Care plan</b><small>ケアプラン</small>', { w: 130, h: 54, cls: K + 'node gray' }) +
      cap('fh', 20, 36, 420, f('Mrs. Sato · this month’s plan (example units) · limit {0}', num(CP_LIMIT))) +
      CP_SV.map(function (s, k) { return barRow('r' + k, 20, 66 + k * 40, 100, Math.round(CP_U[k] / 32), 30, s[0], f('{0} × {1} = {2}', s[1], num(s[2]), num(CP_U[k])), s[3]); }).join('') +
      (function () {
        var x = 20, out = '';
        CP_U.forEach(function (u, k) { var w = Math.round(u * CP_SCALE); out += seg('g' + k, x, 260, w, 36, CP_SV[k][3]); x += w; });
        return out;
      })() +
      frame('lim', 20, 254, 420, 48, f('limit {0}', num(CP_LIMIT)), 'red') +
      tag('fl', 20, 316, 420, f('Planned {0} units · {1} left for extra visits', num(CP_TOTAL), num(CP_LEFT)), 'green') +
      node('pcm', 20, 74, 120, 64, 'Care manager', 'the plan', 'purple') +
      node('p0', 300, 46, 140, 46, 'Day service', 'Hidamari', 'green') +
      node('p1', 300, 126, 140, 46, 'Home help', 'Hidamari', 'blue') +
      node('p2', 300, 206, 140, 46, 'Home nursing', 'Kaede Nursing', 'purple') +
      node('fed', 20, 290, 140, 56, 'Federation', '国保連 (prefecture)', 'red') +
      card('sup', 20, 60, 420, hd('Support 1–2 (要支援)') + li('Plans come from the <b>community support center</b> (地域包括支援センター)') +
        li('Goal: keep independence; services are “prevention” versions') +
        li('The center also handles consultations, elder abuse and dementia support'), 'gray'),
    moral: 'One plan, many providers, one monthly limit',
    reset: function (a) { mark(a, keys('k', 5), [], 'on'); },
    steps: [
      { at: ['# The care manager (ケアマネジャー)', 'A certified specialist at a care-planning office'], on: ['cmg', 'usr', 'cmc'],
        say: 'Once Mrs. Sato is certified Care 2, her family chooses a <b>care manager</b>. Ms. Mori will plan and coordinate all her services.',
        side: hd('The coordinator') + li('One care manager per user, many providers per user.') +
          li('A care manager handles a caseload of dozens of users.') },
      { at: ['No copay for the user: insurance pays in full'], on: ['cmg', 'usr', 'cmc'],
        say: 'Care planning has <b>no copay</b> (as of 2026): insurance pays the care manager’s office a fee per user per month.',
        side: hd('Why free?') + li('So that everyone gets a plan, and services are chosen for the user, not for a provider.') +
          li('Whether to add a copay has been debated in recent fee revisions.') },
      { at: ['# The care-plan cycle', '- Assess: needs, wishes, family, home'], on: keys('k', 5).concat(['cyc']),
        say: 'The plan follows a <b>cycle</b>. First, <b>assess</b>: what Mrs. Sato can do, what she wants, and what her daughter can manage.',
        side: hd('Assessment (アセスメント)') + li('Done at home: body, mind, house, family, money.') + li('Her wish: “I want to keep bathing safely and see friends.”'),
        fx: function (a) { mark(a, ['k0'], ['k0'], 'on'); } },
      { at: ['- Draft: goals and weekly services'], on: keys('k', 5).concat(['cyc']), w: ['cw0'],
        say: 'Next, a <b>draft plan</b>: long- and short-term goals, and a weekly timetable of services that serve them.',
        side: hd('The plan has two parts') + li('<b>Goals</b>: “bathe safely twice a week”, “walk to the shop”.') +
          li('<b>Weekly table</b>: day service Mon/Wed/Fri, home help Tue/Thu…'),
        fx: function (a) { mark(a, ['k1'], ['k1'], 'on'); } },
      { at: ['- Meeting with all providers (担当者会議)', '- Consent: the user agrees and signs'], on: keys('k', 5).concat(['cyc']), w: ['cw0', 'cw1', 'cw2'],
        say: 'A <b>meeting</b> brings the user, family and every provider together to agree the plan; then Mrs. Sato <b>signs</b> it.',
        side: hd('Service team meeting') + li('Each provider then writes its own service plan from the care plan.') +
          li('No signed plan, no claim: consent is part of the record.'),
        fx: function (a) { mark(a, ['k2', 'k3'], ['k2', 'k3'], 'on'); } },
      { at: ['# Fitting the plan to the limit', 'Mrs. Sato, Care 2: limit 19,705 units', 'Planned 17,080 units; 2,625 left'],
        on: ['fh', 'lim', 'fl'].concat(rows('r', 4), keys('g', 4)),
        say: f('Each service costs units. Ms. Mori fits the month into the <b>{0}-unit limit</b>: {1} planned, <b>{2} left</b> for surprises.', num(CP_LIMIT), num(CP_TOTAL), num(CP_LEFT)),
        side: hd('Plan within the budget') + li('Day service brings friends and a safe bath: the largest block.') +
          li('Leaving room means an extra visit after a fall does not go over the limit.') },
      { at: ['- Monitor: a home visit every month'], on: keys('k', 5).concat(['cyc']), w: keys('cw', 5),
        say: 'Every month Ms. Mori <b>visits</b> to check the plan works, then adjusts it. The cycle starts again.',
        side: hd('Monitoring (モニタリング)') + li('At least one home visit a month, recorded.') +
          li('If health changes, she can ask for a new certification.'),
        fx: function (a) { mark(a, ['k4'], ['k4'], 'on'); } },
      { at: ['# Paperwork each month', '- Service-use table to each provider (提供票)', '- Benefit-management form to the federation (給付管理票)'],
        on: ['pcm', 'p0', 'p1', 'p2', 'fed'], w: ['pw0', 'pw1', 'pw2', 'pw3', 'pw4'],
        say: 'Each month the care manager sends a <b>service-use table</b> to every provider and a <b>benefit-management form</b> to the federation.',
        side: hd('Two documents') + li('<b>提供票</b>: what each provider will deliver this month.') +
          li('<b>給付管理票</b>: the units each provider may claim; the federation checks claims against it.') +
          li('Many offices still fax tables; a national data link is replacing that.'),
        fx: function (a) { ['p0', 'p1', 'p2'].forEach(function (p, k) { a.later(k * 350, function () { a.send($('pcm'), $(p), '提供票'); }); }); a.later(1100, function () { a.send($('pcm'), $('fed'), '給付管理票'); }); } },
      { at: ['# Support 1–2', 'Plans come from the community support center', '# Takeaway', 'One plan, many providers, one monthly limit'], on: ['sup'], moral: true,
        say: 'For Support 1–2 the <b>community support center</b> makes the plan. Either way: one plan, many providers, one monthly limit.',
        side: hd('Remember') + li('Assess → draft → meeting → consent → monitor.') + li('Stay within the monthly limit.') +
          li('The plan drives what providers may claim.') }
    ]
  }));

  /* ======================= 5. Care fees and the monthly claim ======================= */
  var CL_BASE = 148000, CL_ADD = 14500, CL_RED = 2500, CL_UNITS = CL_BASE + CL_ADD - CL_RED;
  var CL_RATE = 10.27, CL_YEN = Math.floor(CL_UNITS * CL_RATE);
  var CL_INS = Math.floor(CL_YEN * 0.9), CL_USER = CL_YEN - CL_INS;
  /* matching for three users: [user, planned days, claimed days] */
  var CL_M = [['User A', 13, 13], ['User B', 8, 9], ['User C', 12, 12]];
  var CL_BAD = CL_M.filter(function (m) { return m[1] !== m[2]; }).length;
  if (CL_UNITS !== 160000 || CL_YEN !== 1643200 || CL_INS !== 1478880 || CL_USER !== 164320 || CL_BAD !== 1) throw new Error('ec-claims: data');
  var CL_T = [['November', 'services given', 'blue'], ['Dec 1–10', 'claim sent', 'green'], ['December', 'checks + match', 'amber'], ['Late January', 'payment', 'purple']];
  begin();
  S.push(lesson({
    level: 'mid', id: 'ec-claims', title: 'Care Fees and the Monthly Claim', pillar: 'Revenue', file: 'claims.md',
    tag: 'Every service has a national price in <b>units</b>; each month providers claim them, and claims must <b>match the care plan</b>.',
    notes: [
      '# Care fees (介護報酬)',
      'Every service has a national price in units',
      'Revised normally every three years (2021, 2024, next 2027)',
      '',
      '# From units to yen',
      '- Base units + add-ons (加算) − reductions (減算)',
      '- × price per unit by area: ¥10.00 to ¥11.40',
      '- The user pays 10–30%; the rest is claimed',
      '',
      '# Hidamari Day Service, November (fictional)',
      '160,000 units × ¥10.27 = ¥1,643,200',
      '',
      '# The monthly claim cycle',
      '- By the 10th: last month’s claims to the federation (国保連)',
      '- The federation matches them with the care manager’s form',
      '- Payment about two months after the service',
      '- Mismatches come back: returned claims (返戻)',
      '',
      '# Takeaway',
      'No matching plan, no payment: the data must agree'
    ],
    wires: range(3).map(function (k) { return W('tw' + k, 'M ' + (120 + k * 108) + ' 75 L ' + (130 + k * 108) + ' 75', {}); }).join('') +
      W('aw0', 'M 140 78 L 300 78', {}) + W('aw1', 'M 350 120 L 350 200', {}) + W('aw2', 'M 400 200 L 400 120', {}) +
      W('aw3', 'M 300 104 L 140 104', {}) + W('aw4', 'M 140 300 L 318 122', { cls: 'dashed' }) + W('aw5', 'M 80 180 L 80 122', {}),
    html:
      card('fee', 20, 40, 420, hd('A price list in units (example values)') + li('Day service, 7–8 hours, Care 2: ~750 units per day') +
        li('Home help, personal care, 30–60 min: ~390 units per visit') + li('Add-ons: bathing help, rehab, staff pay, dementia care…'), 'gray') +
      tag('rv0', 20, 230, 130, '2021', 'gray') + tag('rv1', 165, 230, 130, '2024', 'blue') + tag('rv2', 310, 230, 130, '2027 (next)', 'amber') +
      blk('u0', 20, 60, 120, 64, num(CL_BASE), 'base units', 'blue') + blk('u1', 160, 60, 120, 64, '+ ' + num(CL_ADD), 'add-ons', 'green') +
      blk('u2', 300, 60, 140, 64, '− ' + num(CL_RED), 'reductions', 'red') +
      big('ut', 20, 150, 420, f('{0} units', num(CL_UNITS)), 'Hidamari Day Service · November', 'gray') +
      tag('ar0', 20, 240, 130, '¥10.00 · other areas', 'gray') + tag('ar1', 165, 240, 130, f('¥{0} · Hidamari', CL_RATE), 'amber') +
      tag('ar1b', 310, 240, 130, '¥11.40 · highest', 'red') +
      big('uy', 20, 300, 420, yen(CL_YEN), f('{0} units × ¥{1} (rounded down)', num(CL_UNITS), CL_RATE), 'amber') +
      barRow('s0', 20, 120, 110, Math.round(CL_USER / 6000), 38, 'Copays (10%)', yen(CL_USER), 'blue') +
      barRow('s1', 20, 172, 110, Math.round(CL_INS / 6000), 38, 'Claim (90%)', yen(CL_INS), 'purple') +
      CL_T.map(function (t, k) { return blk('t' + k, 20 + k * 108, 50, 100, 54, t[0], t[1], t[2]); }).join('') +
      card('mc', 20, 130, 420, hd('The federation compares, user by user') +
        CL_M.map(function (m, k) {
          return '<div class="field"><i>' + m[0] + '</i><span>' + f('plan {0} days · claim {1} days', m[1], m[2]) + '</span>' +
            '<span class="' + K + (m[1] === m[2] ? 'ok">✓' : 'ng">✗') + '</span></div>';
        }).join(''), 'amber') +
      tag('ret', 20, 300, 420, f('{0} line returned (返戻): fix and resend next month → paid a month later', CL_BAD), 'red') +
      node('prv', 20, 60, 120, 60, 'Provider', 'care software', 'green') +
      node('fedr', 300, 60, 140, 60, 'Federation', '国保連 · checks', 'amber') +
      node('mun', 300, 200, 140, 54, 'Municipality', 'the insurer', 'purple') +
      node('cmr', 20, 290, 120, 60, 'Care manager', '給付管理票', 'blue') +
      node('usrr', 20, 180, 120, 54, 'User', 'copay 10–30%', 'gray'),
    moral: 'No matching plan, no payment: the data must agree',
    steps: [
      { at: ['# Care fees (介護報酬)', 'Every service has a national price in units'], on: ['fee'],
        say: 'Every care service has a <b>national price in units</b>, set by the state: by service, length, care level and extras.',
        side: hd('Care fees (介護報酬)') + li('Decided by the Ministry of Health, Labour and Welfare after a council review.') +
          li('Providers cannot set their own prices for insured care.') },
      { at: ['Revised normally every three years (2021, 2024, next 2027)'], on: ['fee', 'rv0', 'rv1', 'rv2'],
        say: 'The price list is <b>revised normally every three years</b>, together with the cities’ premiums. The next big revision is <b>2027</b>.',
        side: hd('A revision changes the business') + li('New add-ons reward what policy wants: rehab, data, staff pay.') +
          li('Software must be updated before the first claim under the new rules.'), fx: function (a) { a.flash($('rv2')); } },
      { at: ['# From units to yen', '- Base units + add-ons (加算) − reductions (減算)'], on: ['u0', 'u1', 'u2', 'ut'],
        say: f('A month’s units are <b>base units</b>, plus <b>add-ons</b> for extra quality, minus <b>reductions</b>. Hidamari: {0} units.', num(CL_UNITS)),
        side: hd('Add-ons and reductions') + li('<b>Add-on</b> (加算): e.g. bathing help, rehab, staff pay; each has conditions.') +
          li('<b>Reduction</b> (減算): e.g. too few staff, or too many users.') },
      { at: ['- × price per unit by area: ¥10.00 to ¥11.40', '# Hidamari Day Service, November (fictional)', '160,000 units × ¥10.27 = ¥1,643,200'],
        on: ['ut', 'ar0', 'ar1', 'ar1b', 'uy'],
        say: f('Units become yen at a <b>price per unit</b> that depends on the area and service, from ¥10.00 to ¥11.40. At ¥{0}: <b>{1}</b>.', CL_RATE, yen(CL_YEN)),
        side: hd('Area prices (地域区分)') + li('Wages are higher in cities, so a unit is worth more there.') +
          li('Services with more staff cost get a bigger uplift.') + li('Yen amounts are rounded down.') },
      { at: ['- The user pays 10–30%; the rest is claimed'], on: ['uy'].concat(rows('s', 2)),
        say: f('Users pay their copays to Hidamari directly: <b>{0}</b>. The other <b>{1}</b> is claimed from insurance.', yen(CL_USER), yen(CL_INS)),
        side: hd('Two sources of cash') + li('Copays: invoiced to users each month.') + li('Insurance: claimed and paid later.') +
          li('Here all users pay 10%; in real life the rate differs per user.') },
      { at: ['# The monthly claim cycle', '- By the 10th: last month’s claims to the federation (国保連)', '- Payment about two months after the service'],
        on: keys('t', 4), w: keys('tw', 3),
        say: 'November’s claims go to the prefecture’s <b>federation</b> (国保連) by <b>10 December</b>; the money arrives at the <b>end of January</b>.',
        side: hd('Cash flow') + li('A provider pays wages for two months before the claim money arrives.') +
          li('New providers need cash to survive this gap.') },
      { at: ['- The federation matches them with the care manager’s form'], on: keys('t', 4).concat(['mc']), w: keys('tw', 3),
        say: 'For home services, the federation compares each claim with the <b>care manager’s form</b>. User B: plan 8 days, claim 9 — <b>no match</b>.',
        side: hd('The match') + li('Same user, same provider, same service, same units.') +
          li('Errors come from extra visits not added to the plan, wrong levels, or typing.'),
        fx: function (a) { a.flash($('mc')); } },
      { at: ['- Mismatches come back: returned claims (返戻)'], on: keys('t', 4).concat(['mc', 'ret']), w: keys('tw', 3),
        say: 'A mismatch is <b>returned</b> (返戻). Hidamari must fix it with the care manager and resend — and waits <b>another month</b>.',
        side: hd('Why it hurts') + li('Late cash, extra work, calls between offices.') +
          li('A good provider tracks the returned-claim rate every month.') },
      { at: ['# Takeaway', 'No matching plan, no payment: the data must agree'], on: ['prv', 'fedr', 'mun', 'cmr', 'usrr'],
        w: ['aw0', 'aw1', 'aw2', 'aw3', 'aw4', 'aw5'], moral: true,
        say: 'The whole system: providers and care managers send data, the federation checks it, and the <b>municipality pays</b> through the federation.',
        side: hd('Remember') + li('Units × area price = yen.') + li('Claim by the 10th; paid about two months later.') +
          li('Claims must match the care manager’s form.'),
        fx: function (a) { a.send($('prv'), $('fedr'), 'claim'); a.later(700, function () { a.send($('fedr'), $('mun'), 'bill'); }); a.later(1400, function () { a.send($('mun'), $('fedr'), '¥'); }); a.later(2100, function () { a.send($('fedr'), $('prv'), '¥'); }); } }
    ]
  }));

  /* ======================= 6. Systems, data and KPIs ======================= */
  var KP_CAP = 30, KP_DAYS = 22, KP_USED = 561, KP_OCC = (100 * KP_USED / (KP_CAP * KP_DAYS)).toFixed(1);
  var KP_LEAVE = 6, KP_STAFF = 40, KP_TURN = (100 * KP_LEAVE / KP_STAFF).toFixed(1);
  var KP_RET = 3, KP_CLAIMS = 120, KP_RRATE = (100 * KP_RET / KP_CLAIMS).toFixed(1);
  var KP_VISITS = 1188, KP_HDAYS = 216, KP_VPH = (KP_VISITS / KP_HDAYS).toFixed(1);
  if (KP_OCC !== '85.0' || KP_TURN !== '15.0' || KP_RRATE !== '2.5' || KP_VPH !== '5.5') throw new Error('ec-systems: data');
  begin();
  S.push(lesson({
    level: 'mid', id: 'ec-systems', title: 'Care Systems, Data and KPIs', pillar: 'Systems', file: 'systems.md',
    tag: 'Record each service once on a phone, and the same data feeds <b>the claim, the plan and quality data</b>.',
    notes: [
      '# Systems at a care provider',
      '- Care records: meals, vitals, bathing, notes',
      '- Scheduling: shifts and visit routes',
      '- Billing: units, add-ons, monthly claims',
      '',
      '# Links outside',
      '- Care-plan data link (ケアプランデータ連携, 2023)',
      '- Claims to the federation, quality data to LIFE',
      '',
      '# KPIs for Hidamari Care (fictional)',
      '- Occupancy: used days ÷ capacity days',
      '- Staff turnover: leavers ÷ average staff',
      '- Returned-claim rate: returned ÷ claims',
      '- Visits per helper per day',
      '',
      '# Takeaway',
      'Record once, reuse for plan, claim and quality'
    ],
    wires: W('xw0', 'M 130 197 L 158 197', {}) + W('xw1', 'M 225 114 L 225 168', {}) + W('xw2', 'M 225 226 L 225 278', {}) +
      W('xw3', 'M 292 197 L 318 197', {}) + W('xw4', 'M 292 307 L 318 307', {}) + W('xw5', 'M 318 87 L 292 87', {}) +
      W('xw6', 'M 292 296 L 330 116', { cls: 'dashed' }),
    html:
      node('tab', 20, 170, 110, 56, 'Phone / tablet', 'staff record here', 'blue') +
      node('rec', 160, 170, 130, 56, 'Care records', '介護記録', 'green') +
      node('sch', 160, 60, 130, 54, 'Scheduling', 'shifts, routes', 'amber') +
      node('bil', 160, 280, 130, 54, 'Billing', 'units → claims', 'purple') +
      node('cpl', 320, 60, 120, 56, 'Care-plan data link', 'with care managers', 'gray') +
      node('lif', 320, 170, 120, 56, 'LIFE', 'national quality data', 'gray') +
      node('fed', 320, 280, 120, 56, 'Federation', '国保連 claims', 'red') +
      big('k0', 20, 40, 205, KP_OCC + '%', f('day-service occupancy · {0} ÷ ({1} × {2})', KP_USED, KP_CAP, KP_DAYS), 'green') +
      big('k1', 235, 40, 205, KP_TURN + '%', f('staff turnover · {0} leavers ÷ {1} staff', KP_LEAVE, KP_STAFF), 'amber') +
      big('k2', 20, 170, 205, KP_RRATE + '%', f('returned claims · {0} ÷ {1}', KP_RET, KP_CLAIMS), 'red') +
      big('k3', 235, 170, 205, KP_VPH, f('visits per helper per day · {0} ÷ {1}', num(KP_VISITS), KP_HDAYS), 'blue') +
      barRow('o0', 20, 300, 100, 300, 30, 'Capacity', f('{0} days', KP_CAP * KP_DAYS), 'gray') +
      barRow('o1', 20, 340, 100, Math.round(300 * KP_USED / (KP_CAP * KP_DAYS)), 30, 'Used', f('{0} days', KP_USED), 'green'),
    moral: 'Record once — reuse it for the plan, the claim and quality',
    steps: [
      { at: ['# Systems at a care provider', '- Care records: meals, vitals, bathing, notes'], on: ['tab', 'rec'], w: ['xw0'],
        say: 'Staff record each service on a <b>phone or tablet</b>: what was done, when, by whom, plus vitals and notes.',
        side: hd('Care records (介護記録)') + li('The proof that a service happened, for claims and audits.') +
          li('Also the team’s memory: “ate half her lunch, a little tired”.'),
        fx: function (a) { a.send($('tab'), $('rec'), 'record'); } },
      { at: ['- Scheduling: shifts and visit routes'], on: ['tab', 'rec', 'sch'], w: ['xw0', 'xw1'],
        say: '<b>Scheduling</b> builds staff shifts and home-visit routes from the care plans, and tells each helper where to go.',
        side: hd('Scheduling') + li('Inputs: care plans, staff skills, travel time, days off.') +
          li('Output: each helper’s day on the phone; planned visits to record against.') },
      { at: ['- Billing: units, add-ons, monthly claims'], on: ['tab', 'rec', 'sch', 'bil'], w: ['xw0', 'xw1', 'xw2'],
        say: '<b>Billing</b> turns the month’s records into units, add-ons, copay invoices and the claim file.',
        side: hd('Billing (請求)') + li('Uses the fee tables of the current revision.') +
          li('Checks add-on conditions: staff, training, data submitted.') },
      { at: ['# Links outside', '- Care-plan data link (ケアプランデータ連携, 2023)', '- Claims to the federation, quality data to LIFE'],
        on: ['tab', 'rec', 'sch', 'bil', 'cpl', 'lif', 'fed'], w: keys('xw', 7),
        say: 'Three national links: the <b>care-plan data link</b> with care managers, claims to the <b>federation</b>, and quality data to <b>LIFE</b>.',
        side: hd('Sample architecture') + li('<b>Care-plan data link</b> (since 2023): plans and actuals as files instead of fax.') +
          li('<b>Federation</b>: monthly claims, sent electronically.') + li('<b>LIFE</b>: assessment data for quality feedback.') },
      { at: ['Record once, reuse for plan, claim and quality'], on: ['tab', 'rec', 'sch', 'bil', 'cpl', 'lif', 'fed'], w: keys('xw', 7),
        say: 'One record flows everywhere: to <b>billing</b>, to the <b>claim</b>, to <b>LIFE</b> and back to the care manager as actuals.',
        side: hd('Record once') + li('Typing the same visit three times is where errors and overtime come from.') +
          li('Most returned claims start as a record that does not match the plan.'),
        fx: function (a) { a.send($('tab'), $('rec'), '▪'); a.later(500, function () { a.send($('rec'), $('bil'), '▪'); }); a.later(1000, function () { a.send($('bil'), $('fed'), 'claim'); }); a.later(1000, function () { a.send($('rec'), $('lif'), 'LIFE'); }); } },
      { at: ['# KPIs for Hidamari Care (fictional)', '- Occupancy: used days ÷ capacity days'], on: ['k0'].concat(rows('o', 2)),
        say: f('<b>Occupancy</b>: the day service has {0} places for {1} days; {2} user-days were used = <b>{3}%</b>.', KP_CAP, KP_DAYS, KP_USED, KP_OCC),
        side: hd('Occupancy (稼働率)') + li('Fixed costs (staff, building, bus) stay the same; each empty place is lost revenue.') +
          li('Cancellations on the day are the usual leak.') },
      { at: ['- Staff turnover: leavers ÷ average staff'], on: ['k0', 'k1'],
        say: f('<b>Turnover</b>: {0} of {1} staff left this year = <b>{2}%</b>. Every leaver means hiring, training and gaps in the rota.', KP_LEAVE, KP_STAFF, KP_TURN),
        side: hd('Turnover (離職率)') + li('Watch leavers in their first year: the usual weak spot.') +
          li('Turnover links to overtime, night shifts and paperwork load.') },
      { at: ['- Returned-claim rate: returned ÷ claims', '- Visits per helper per day'], on: ['k0', 'k1', 'k2', 'k3'],
        say: f('<b>Returned claims</b>: {0} of {1} = {2}%. <b>Visits per helper per day</b>: {3}, limited by travel time.', KP_RET, KP_CLAIMS, KP_RRATE, KP_VPH),
        side: hd('Two process KPIs') + li('Returned claims show data quality between records, plan and billing.') +
          li('Visits per helper rise with better routes, not by rushing care.') },
      { at: ['# Takeaway'], on: ['tab', 'rec', 'sch', 'bil', 'cpl', 'lif', 'fed'], w: keys('xw', 7), moral: true,
        say: 'A care provider runs on <b>records, schedules and claims</b>. Record once, and the same data drives revenue, quality and KPIs.',
        side: hd('Remember') + li('Records → billing → federation.') + li('Plans in, actuals out, via the data link.') +
          li('KPIs: occupancy, turnover, returned claims, visits per helper.') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-care-plan': {
      facts: [['Care manager (介護支援専門員)', 'Certified by the prefecture; makes and manages care plans'],
        ['Care plan (居宅サービス計画)', 'Goals plus a weekly timetable of services'],
        ['Service team meeting (サービス担当者会議)', 'User, family and providers agree the plan'],
        ['Service-use table (提供票)', 'Monthly list of what each provider delivers'],
        ['Benefit-management form (給付管理票)', 'Units each provider may claim; sent to the federation']],
      pitfalls: ['Planning right up to the limit: one extra visit then costs the user full price.',
        'Changing a visit without updating the plan and the service-use table: the claim will not match.',
        'Writing goals as services (“day service 3 times”) instead of outcomes (“bathe safely”).'],
      uses: ['A care manager rebalances a plan after a hospital stay.',
        'A provider checks the service-use table before building next month’s routes.',
        'A software team builds the monthly table export for the care-plan data link.'],
      interview: [{ q: 'What does a care manager do each month?', a: 'Visits the user to monitor the plan, updates it if needed, sends service-use tables to providers and the benefit-management form to the federation.' },
        { q: 'Why leave headroom under the monthly limit?', a: 'So that extra visits after a fall or illness stay within the limit and do not become full-price costs for the user.' }]
    },
    'ec-claims': {
      facts: [['Care fees (介護報酬)', 'National prices in units, normally revised every three years'],
        ['Add-on / reduction (加算 / 減算)', 'Extra units for meeting conditions / fewer units for falling short'],
        ['Area price (地域区分)', '¥10.00 up to ¥11.40 per unit, by area and service'],
        ['Federation (国保連)', 'The prefecture’s National Health Insurance federation; checks and pays claims'],
        ['Returned claim (返戻)', 'A claim sent back to fix and resend, delaying payment']],
      pitfalls: ['Forgetting that yen amounts are rounded down after units × area price.',
        'Claiming an add-on without the records that prove its conditions: it can be reclaimed after an audit.',
        'Not budgeting for the two-month gap between service and payment.'],
      uses: ['A finance team forecasts cash from last month’s units.',
        'A software vendor updates fee tables before the first claim under a new revision.',
        'An operations lead reviews every returned claim by cause each month.'],
      interview: [{ q: 'How is a care provider’s monthly revenue calculated?', a: 'Sum the units (base + add-ons − reductions), multiply by the area’s price per unit and round down; users pay their copay share and the rest is claimed.' },
        { q: 'Why are home-service claims returned?', a: 'Usually because they do not match the care manager’s benefit-management form: a different number of visits, service type, level or provider.' }]
    },
    'ec-systems': {
      facts: [['Care records system', 'Records services, vitals and notes; the proof for claims'],
        ['Scheduling', 'Shifts and visit routes built from care plans'],
        ['Billing / claims software', 'Turns records into units, copay invoices and the claim file'],
        ['Care-plan data link (ケアプランデータ連携)', 'National system since 2023 to exchange plans and actuals as data'],
        ['LIFE', 'National quality database; providers submit data and get feedback']],
      pitfalls: ['Buying separate tools that do not share data: staff end up typing visits twice.',
        'Measuring visits per helper without checking care quality and travel safety.',
        'Calculating occupancy against registered capacity on some days and staffed capacity on others.'],
      uses: ['A provider picks one integrated care software for records, scheduling and billing.',
        'A manager reviews a one-page KPI sheet each month.',
        'A care manager receives actuals through the data link instead of by fax.'],
      interview: [{ q: 'Sketch the main systems of a home-care provider.', a: 'Phones for recording, a care records system, scheduling for shifts and routes, billing that sends claims to the federation, and links to the care-plan data link and LIFE.' },
        { q: 'Which KPIs would you put on a day-service dashboard?', a: 'Occupancy (used ÷ capacity days), cancellations, staff turnover, returned-claim rate, and quality measures such as falls.' }]
    }
  });
})();
