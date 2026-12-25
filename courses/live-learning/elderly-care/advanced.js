/* Elderly & Nursing Care track — Advanced lessons (level 'adv'): rules, audits and penalties; safety, abuse and
 * business continuity; care tech and AI use cases.
 * Stage is 800 x 450 px; NOTES panel; steps find their note lines by full text (the finder throws if missing).
 * Every step paints its full end state (paint() / wires()), so a deep link or a jump matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described as of 2026. People, companies and figures are fictional examples.
 * General education, not legal, medical or financial advice. CSS: advanced.css + core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-a-', K = 'telderlycar-';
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
  var frame = function (k, x, y, w, h, label, tone) { return X(k, x, y, '<span>' + label + '</span>', { w: w, h: h, cls: K + 'frame ' + (tone || 'red') }); };

  /* ======================= 7. Rules, audits and penalties ======================= */
  var RL_RES = 60, RL_RATIO = 3, RL_STAFF = RL_RES / RL_RATIO;          /* intensive care home staffing */
  var RL_CLAIM = 150000, RL_PCT = 70, RL_OK = RL_CLAIM * RL_PCT / 100;   /* units per month */
  var RL_MONTHS = 3, RL_OVER = (RL_CLAIM - RL_OK) * RL_MONTHS, RL_YEN = RL_OVER * 10;
  var RL_FRAUD = RL_YEN * 14 / 10;
  if (RL_STAFF !== 20 || RL_OK !== 105000 || RL_OVER !== 135000 || RL_YEN !== 1350000 || RL_FRAUD !== 1890000) throw new Error('ec-rules: data');
  var RL_LAD = [['Recommendation', '勧告 · fix by a date', 'amber'], ['Order', '命令 · made public', 'amber'],
    ['Suspension', '効力停止 · no new users or no fees', 'red'], ['Revocation', '指定取消 · the licence ends', 'red']];
  begin();
  S.push(lesson({
    level: 'adv', id: 'ec-rules', title: 'Rules, Audits and Penalties', pillar: 'Regulation', file: 'rules.md',
    tag: 'A care provider works under a <b>licence</b> with staff, building and operating standards, and <b>records</b> are how it proves it meets them.',
    notes: [
      '# Licence (指定)',
      'A prefecture or city licenses each care service',
      'Licences are renewed every 6 years',
      '',
      '# Three sets of standards',
      '- Staff (人員基準): who and how many',
      '- Building (設備基準): rooms and equipment',
      '- Operations (運営基準): contracts, records, complaints',
      '',
      '# Staffing example',
      'Intensive care home: 1 care or nursing staff per 3 residents',
      'Short of staff or over capacity: fee falls to 70%',
      '',
      '# Checks',
      '- Guidance (運営指導): planned visit, records checked',
      '- Audit (監査): when fraud or abuse is suspected',
      '',
      '# Kaze Day Service (fictional)',
      'Claimed full fees for 3 months while short of staff',
      'Overpaid 135,000 units = ¥1,350,000 to return',
      '- If fraud: up to 40% extra',
      '',
      '# Penalties',
      'Recommendation → order → suspension → revocation',
      '',
      '# Takeaway',
      'Records prove compliance; no record, no fee'
    ],
    wires: W('lw', 'M 230 104 L 230 170', {}) +
      range(3).map(function (k) { return W('pw' + k, 'M 230 ' + (100 + k * 70) + ' L 230 ' + (114 + k * 70), {}); }).join(''),
    html:
      node('lic', 110, 40, 240, 64, 'Prefecture or city', 'licenses and checks (指定権者)', 'purple') +
      node('prv', 110, 170, 240, 64, 'Kaze Day Service', 'a licensed provider (fictional)', 'green') +
      tag('l6', 20, 270, 420, 'Licence (指定) per service · renewed every 6 years', 'purple') +
      blk('s0', 20, 40, 135, 70, 'Staff', '人員基準', 'blue') + blk('s1', 162, 40, 135, 70, 'Building', '設備基準', 'green') +
      blk('s2', 305, 40, 135, 70, 'Operations', '運営基準', 'amber') +
      card('sx', 20, 130, 420, hd('What the standards cover (examples)') + li('Staff: a manager, qualified staff, enough hours on every shift') +
        li('Building: room sizes, bathing equipment, fire safety') + li('Operations: contracts, care records, complaints, accident reports'), 'gray') +
      big('st', 20, 50, 420, f('{0} ÷ {1} = {2}', RL_RES, RL_RATIO, RL_STAFF), f('{0} residents need at least {1} full-time care or nursing staff', RL_RES, RL_STAFF), 'blue') +
      card('stc', 20, 160, 420, hd('Counted as full-time equivalents') + li('Part-timers count by their hours, e.g. two half-time staff = 1') +
        li('Night shifts and nurses have their own minimums'), 'blue') +
      tag('stg', 20, 290, 420, f('Short of staff or over capacity → the fee falls to {0}%', RL_PCT), 'red') +
      card('g0', 20, 40, 420, hd('Guidance (運営指導)') + li('Planned, announced visit by the city or prefecture') +
        li('Officials read records: rotas, care plans, contracts, add-on proofs') + li('Ends with advice; small errors are corrected'), 'blue') +
      card('g1', 20, 210, 420, hd('Audit (監査)') + li('When there are signs of fraud, abuse or serious breaches') +
        li('Can end in a return of fees and penalties'), 'red') +
      cap('ch', 20, 40, 420, f('Kaze Day Service (fictional) · {0} months short of staff · units per month', RL_MONTHS)) +
      barRow('b0', 20, 80, 120, Math.round(RL_CLAIM / 750), 36, 'Claimed', num(RL_CLAIM), 'red') +
      barRow('b1', 20, 130, 120, Math.round(RL_OK / 750), 36, f('Allowed {0}%', RL_PCT), num(RL_OK), 'green') +
      tag('bo', 20, 196, 420, f('Overpaid {0} × {1} months = {2} units', num(RL_CLAIM - RL_OK), RL_MONTHS, num(RL_OVER)), 'amber') +
      big('ret', 20, 240, 420, yen(RL_YEN), 'to return to the insurer (at ¥10 per unit)', 'red') +
      tag('pen', 20, 330, 420, f('If it was fraud: + up to 40% → {0}', yen(RL_FRAUD)), 'red') +
      RL_LAD.map(function (r, k) { return node('p' + k, 60, 40 + k * 70, 340, 60, (k + 1) + ' · ' + r[0], r[1], r[2]); }).join(''),
    moral: 'Records prove compliance — no record, no fee',
    steps: [
      { at: ['# Licence (指定)', 'A prefecture or city licenses each care service', 'Licences are renewed every 6 years'], on: ['lic', 'prv', 'l6'], w: ['lw'],
        say: 'No provider can claim insurance without a <b>licence</b> (指定) from the prefecture or city, given per service and <b>renewed every 6 years</b>.',
        side: hd('Who licenses') + li('Prefectures license most services.') +
          li('Cities license community-based services and care planning offices.') + li('A home-help licence does not cover a day service.'),
        fx: function (a) { a.send($('lic'), $('prv'), '指定'); } },
      { at: ['# Three sets of standards', '- Staff (人員基準): who and how many', '- Building (設備基準): rooms and equipment', '- Operations (運営基準): contracts, records, complaints'],
        on: ['s0', 's1', 's2', 'sx'],
        say: 'The licence comes with <b>three sets of standards</b>: enough qualified staff, a suitable building, and proper operations.',
        side: hd('Standards are national') + li('Set by the ministry; prefectures and cities write them into local rules.') +
          li('Breaking one is not just poor quality: it can cut the fee.') },
      { at: ['# Staffing example', 'Intensive care home: 1 care or nursing staff per 3 residents'], on: ['st', 'stc'],
        say: f('Example: an intensive care home needs at least <b>1 care or nursing staff per {0} residents</b>. With {1} residents that is <b>{2}</b>.', RL_RATIO, RL_RES, RL_STAFF),
        side: hd('Staff ratio (3:1)') + li('Counted over the month, not per shift.') +
          li('Many homes staff above the minimum to earn add-ons and keep care safe.') },
      { at: ['Short of staff or over capacity: fee falls to 70%'], on: ['st', 'stc', 'stg'],
        say: f('If a provider is <b>short of staff</b> or takes <b>more users than its capacity</b>, it may claim only <b>{0}%</b> of the normal units.', RL_PCT),
        side: hd('Reductions (減算)') + li('The rule protects users: too few staff means unsafe care.') +
          li('The provider must report the shortage and claim the reduced fee.') },
      { at: ['# Checks', '- Guidance (運営指導): planned visit, records checked', '- Audit (監査): when fraud or abuse is suspected'], on: ['g0', 'g1'],
        say: '<b>Guidance</b> is a planned visit that reads the records. An <b>audit</b> starts when there are signs of fraud, abuse or serious breaches.',
        side: hd('What officials ask for') + li('Staff rotas and qualifications.') + li('Signed care plans and records for each claim.') +
          li('Proof of every add-on claimed.') },
      { at: ['# Kaze Day Service (fictional)', 'Claimed full fees for 3 months while short of staff'], on: ['ch'].concat(rows('b', 2)),
        say: f('Kaze Day Service lost two staff and kept claiming <b>{0} units</b> a month. It should have claimed <b>{1}</b>.', num(RL_CLAIM), num(RL_OK)),
        side: hd('How it was found') + li('Guidance compared rotas with the staff standard.') +
          li('The shortage lasted three months.') },
      { at: ['Overpaid 135,000 units = ¥1,350,000 to return'], on: ['ch', 'bo', 'ret'].concat(rows('b', 2)),
        say: f('Over {0} months it was overpaid <b>{1} units</b>: <b>{2}</b> goes back to the insurer, and users’ copays are corrected too.', RL_MONTHS, num(RL_OVER), yen(RL_YEN)),
        side: hd('Return of fees (返還)') + li('The city asks for the money back.') +
          li('Each user’s copay was 10% too high on those units; that is refunded too.') },
      { at: ['- If fraud: up to 40% extra'], on: ['ch', 'bo', 'ret', 'pen'].concat(rows('b', 2)),
        say: f('If the claims were <b>fraud</b> rather than an error, the insurer can add up to <b>40%</b>: {0} in total.', yen(RL_FRAUD)),
        side: hd('Error or fraud?') + li('Fraud: knowingly claiming what was not given or not allowed.') +
          li('Fraud can also end the licence straight away.') },
      { at: ['# Penalties', 'Recommendation → order → suspension → revocation'], on: keys('p', 4), w: keys('pw', 3),
        say: 'Penalties grow in steps: a <b>recommendation</b>, an <b>order</b>, a <b>suspension</b>, and finally <b>revocation</b> of the licence.',
        side: hd('Revocation (指定取消)') + li('The provider can no longer claim insurance.') +
          li('The company cannot get a new licence for some years.') + li('Users must move to other providers.'),
        fx: function (a) { range(3).forEach(function (k) { a.later(k * 300, function () { a.flash($('p' + (k + 1))); }); }); } },
      { at: ['# Takeaway', 'Records prove compliance; no record, no fee'], on: ['lic', 'prv', 'l6'], w: ['lw'], moral: true,
        say: 'Compliance is shown in <b>records</b>: rotas, plans, care notes and add-on proofs. What is not recorded can be <b>claimed back</b>.',
        side: hd('Remember') + li('Licence per service, renewed every 6 years.') + li('Staff, building, operations.') +
          li('Short of staff: 70% fee; overpaid fees are returned.') }
    ]
  }));

  /* ======================= 8. Safety, abuse and business continuity ======================= */
  var RK_RES = 80, RK_DAYS = 30, RK_RD = RK_RES * RK_DAYS;
  var RK_INC = [['Falls', 6, 'amber'], ['Medication errors', 3, 'red'], ['Skin injuries', 2, 'purple'], ['Choking', 1, 'blue']];
  var RK_TOT = sum(RK_INC.map(function (r) { return r[1]; })), RK_RATE = (1000 * RK_TOT / RK_RD).toFixed(1);
  if (RK_RD !== 2400 || RK_TOT !== 12 || RK_RATE !== '5.0') throw new Error('ec-risk: data');
  var RK_MAP = [['Falls', 'accidents', 'amber'], ['Medication', 'wrong dose or person', 'red'], ['Infection', 'flu, norovirus', 'green'],
    ['Abuse', 'by staff or family', 'red'], ['Disaster', 'quake, flood, outage', 'purple'], ['Privacy', 'health records', 'blue']];
  var RK_BCP = [['Plan', 'who does what', 'blue'], ['Train', 'every staff member', 'green'], ['Drill', 'practise it', 'amber'], ['Review', 'update each year', 'purple']];
  begin();
  S.push(lesson({
    level: 'adv', id: 'ec-risk', title: 'Safety, Abuse and Business Continuity', pillar: 'Risk', file: 'risk.md',
    tag: 'Care risks are about people: <b>falls, abuse, infection and disasters</b>. Report incidents, prevent abuse and plan to keep care going.',
    notes: [
      '# Risks in a care home',
      'Falls, medication, infection, abuse, disaster, privacy',
      '',
      '# Incidents',
      '- Near misses (ヒヤリハット) and accidents are reported',
      '- Serious accidents are reported to the city',
      '- Sakura Home (fictional): 12 incidents in 2,400 resident-days',
      '',
      '# Abuse (高齢者虐待)',
      '- Five types: physical, neglect, psychological, sexual, financial',
      '- Staff who suspect abuse must report it to the city',
      '',
      '# Physical restraint (身体拘束)',
      'Banned unless urgent, no alternative and temporary',
      '',
      '# Required since April 2024',
      '- Abuse prevention: committee, guideline, training',
      '- A business continuity plan (BCP) for infection and disaster',
      '- Missing them means a fee reduction',
      '',
      '# Privacy',
      'Care records hold health data: handle with extra care',
      '',
      '# Takeaway',
      'Report, learn, prevent, and plan for the worst day'
    ],
    wires: W('nw0', 'M 150 72 L 160 72', {}) + W('nw1', 'M 290 72 L 300 72', {}) +
      range(3).map(function (k) { return W('bw' + k, 'M ' + (122 + k * 106) + ' 72 L ' + (126 + k * 106) + ' 72', {}); }).join(''),
    html:
      RK_MAP.map(function (r, k) { return blk('r' + k, 20 + (k % 3) * 143, 50 + Math.floor(k / 3) * 90, 134, 76, r[0], r[1], r[2]); }).join('') +
      node('n0', 20, 40, 130, 64, 'Near miss', 'ヒヤリハット', 'gray') +
      node('n1', 160, 40, 130, 64, 'Accident report', 'within the home', 'amber') +
      node('n2', 300, 40, 140, 64, 'Serious accident', 'report to the city', 'red') +
      card('nc', 20, 130, 420, hd('The safety committee, every month') + li('Read every report, find patterns: time, place, person') +
        li('Change the cause (lighting, shoes, rota), not only the person'), 'amber') +
      cap('ih', 20, 34, 420, f('Sakura Home (fictional) · {0} residents · {1} days · incidents', RK_RES, RK_DAYS)) +
      RK_INC.map(function (r, k) { return barRow('i' + k, 20, 64 + k * 40, 140, r[1] * 28, 30, r[0], String(r[1]), r[2]); }).join('') +
      big('ir', 20, 236, 420, RK_RATE, f('incidents per 1,000 resident-days · {0} ÷ {1} × 1,000', RK_TOT, num(RK_RD)), 'amber') +
      card('ab', 20, 40, 420, hd('Five types of elder abuse') + li('<b>Physical</b>: hitting, rough handling, needless restraint') +
        li('<b>Neglect</b>: leaving someone unwashed, unfed, alone') + li('<b>Psychological</b>: shouting, shaming, ignoring') +
        li('<b>Sexual</b> · <b>Financial</b>: taking a person’s money or pension'), 'red') +
      tag('abr', 20, 300, 420, 'Staff who suspect abuse must report it to the city', 'red') +
      blk('k0', 20, 50, 135, 70, 'Urgent', '切迫性', 'red') + blk('k1', 162, 50, 135, 70, 'No alternative', '非代替性', 'amber') +
      blk('k2', 305, 50, 135, 70, 'Temporary', '一時性', 'purple') +
      card('kc', 20, 140, 420, hd('Only if all three are true') + li('Decided by a team, not one person') +
        li('Explained to the person and family') + li('Time, reason and condition recorded; stopped as soon as possible'), 'gray') +
      card('m24', 20, 40, 420, hd('Required since April 2024') + li('<b>Abuse prevention</b>: a committee, a written guideline, regular training, a person in charge') +
        li('<b>BCP</b>: a plan to keep care going during an outbreak and a disaster') + li('Restraint reduction measures in facilities'), 'purple') +
      tag('m24r', 20, 250, 420, 'Missing → a fee reduction on every claim', 'red') +
      RK_BCP.map(function (b, k) { return blk('b' + k, 20 + k * 106, 44, 102, 56, b[0], b[1], b[2]); }).join('') +
      card('bc', 20, 130, 420, hd('Inside a care BCP') + li('Staff contact list and who comes in when roads are closed') +
        li('Stock: food, water, masks, gloves, fuel for a few days') + li('Which care continues first: meals, medicine, toilet, warmth'), 'blue') +
      card('pv', 20, 40, 420, hd('Care records are sensitive') + li('Health data is “special care-required” personal information (要配慮個人情報)') +
        li('Get consent before sharing outside the care team') + li('Lock tablets, limit access by role, keep an access log'), 'blue'),
    moral: 'Report, learn, prevent — and plan for the worst day',
    steps: [
      { at: ['# Risks in a care home', 'Falls, medication, infection, abuse, disaster, privacy'], on: keys('r', 6),
        say: 'A care home’s biggest risks are to <b>people</b>: falls, medication errors, infection, abuse, disasters and leaks of health data.',
        side: hd('Why risk is different here') + li('Residents are frail; one fall can end walking.') +
          li('Many cannot call for help or explain what happened.') },
      { at: ['# Incidents', '- Near misses (ヒヤリハット) and accidents are reported', '- Serious accidents are reported to the city'],
        on: ['n0', 'n1', 'n2', 'nc'], w: ['nw0', 'nw1'],
        say: 'Staff report <b>near misses</b> and <b>accidents</b>. Serious accidents, such as a fracture or a death, are also <b>reported to the city</b>.',
        side: hd('A reporting culture') + li('Many near misses reported is a good sign: people speak up.') +
          li('Blame makes reports stop, and then accidents repeat.'),
        fx: function (a) { a.send($('n0'), $('n1'), '▪'); a.later(600, function () { a.send($('n1'), $('n2'), '!'); }); } },
      { at: ['- Sakura Home (fictional): 12 incidents in 2,400 resident-days'], on: ['ih', 'ir'].concat(rows('i', 4)),
        say: f('Sakura Home had <b>{0} incidents</b> in {1} resident-days: <b>{2} per 1,000</b>. Falls are half of them.', RK_TOT, num(RK_RD), RK_RATE),
        side: hd('Use a rate, not a count') + li('A rate lets you compare months and homes of different sizes.') +
          li('Next step: falls by hour. Most happen at night, on the way to the toilet.') },
      { at: ['# Abuse (高齢者虐待)', '- Five types: physical, neglect, psychological, sexual, financial', '- Staff who suspect abuse must report it to the city'],
        on: ['ab', 'abr'],
        say: 'The law names <b>five types of abuse</b>. Anyone in care who suspects abuse, by staff or by family, must <b>report it to the city</b>.',
        side: hd('Elder Abuse Prevention Act (2006)') + li('Covers abuse at home and in care services.') +
          li('Causes found in facilities: stress, poor training, too few staff.') + li('Reporting in good faith is protected.') },
      { at: ['# Physical restraint (身体拘束)', 'Banned unless urgent, no alternative and temporary'], on: ['k0', 'k1', 'k2', 'kc'],
        say: 'Tying a person down, bed rails all round, locked rooms: <b>physical restraint is banned</b> unless it is urgent, there is no alternative, and it is temporary.',
        side: hd('Three conditions') + li('<b>Urgent</b>: life or body at real risk.') + li('<b>No alternative</b>: other care was tried.') +
          li('<b>Temporary</b>: as short as possible.') },
      { at: ['# Required since April 2024', '- Abuse prevention: committee, guideline, training', '- A business continuity plan (BCP) for infection and disaster', '- Missing them means a fee reduction'],
        on: ['m24', 'm24r'],
        say: 'Since <b>April 2024</b> every provider must have <b>abuse prevention</b> measures and a <b>BCP</b>. Missing them cuts the fee.',
        side: hd('From advice to obligation') + li('The 2021 revision gave three years to prepare.') +
          li('Guidance visits now ask to see the committee minutes and training records.') },
      { at: ['- A business continuity plan (BCP) for infection and disaster'], on: keys('b', 4).concat(['bc']), w: keys('bw', 3),
        say: 'A care <b>BCP</b> plans how to keep essential care going when staff are sick or roads are closed: plan, train, drill, review.',
        side: hd('Two plans') + li('<b>Infection</b>: isolate, protect staff, keep enough people on shift.') +
          li('<b>Disaster</b>: earthquakes, floods, power cuts; evacuate or stay.') + li('Residents cannot simply go home.') },
      { at: ['# Privacy', 'Care records hold health data: handle with extra care'], on: ['pv'],
        say: 'Care records hold <b>health data</b>, which Japan’s privacy law treats as sensitive. Share it only with consent and lock the devices.',
        side: hd('Common leaks') + li('A lost tablet with no lock.') + li('Photos of residents on social media.') +
          li('Care records faxed to the wrong number.') },
      { at: ['# Takeaway', 'Report, learn, prevent, and plan for the worst day'], on: keys('r', 6), moral: true,
        say: 'Good risk work is ordinary: <b>report</b> every incident, <b>learn</b> from the pattern, <b>prevent</b> abuse, and <b>plan</b> for the worst day.',
        side: hd('Remember') + li('Rate = incidents ÷ resident-days.') + li('Five types of abuse; a duty to report.') +
          li('Abuse prevention and BCP required since 2024.') }
    ]
  }));

  /* ======================= 9. Care tech and AI use cases ======================= */
  var TC_RES = 40, TC_ROUNDS = 5, TC_BEFORE = TC_RES * TC_ROUNDS;        /* night checks, 22:00–06:00 every 2 h */
  var TC_ALERTS = 22, TC_AFTER = TC_RES * 1 + TC_ALERTS;                 /* one round + alert visits */
  var TC_CUT = Math.round(100 * (TC_BEFORE - TC_AFTER) / TC_BEFORE);
  var TC_TYPE = 50, TC_VOICE = 30, TC_SHIFTS = 24, TC_SAVED = (TC_TYPE - TC_VOICE) * TC_SHIFTS;
  if (TC_BEFORE !== 200 || TC_AFTER !== 62 || TC_CUT !== 69 || TC_SAVED !== 480) throw new Error('ec-tech: data');
  var TC_UC = [['Bed sensors', 'sleep, sitting up, out of bed', 'blue'], ['Voice records', 'speak, not type', 'green'], ['Headsets', 'call a colleague', 'gray'],
    ['Shift planning', 'AI drafts the rota', 'amber'], ['Fall risk', 'score from data', 'red'], ['Handover', 'AI summary of notes', 'purple']];
  var TC_AD = [['Problem', 'measure first', 'blue'], ['Pilot', 'one floor', 'green'], ['Measure', 'time, safety, sleep', 'amber'], ['Scale', 'with training', 'purple']];
  begin();
  S.push(lesson({
    level: 'adv', id: 'ec-tech', title: 'Care Tech and AI Use Cases', pillar: 'Digital & AI', file: 'care-tech.md',
    tag: 'Sensors, voice input and AI can give staff <b>time back for care</b>, as long as people still decide and the data is protected.',
    notes: [
      '# Why care needs tech',
      'Fewer workers, more people needing care',
      '',
      '# Use cases',
      '- Bed sensors and night monitoring (見守りセンサー)',
      '- Voice input for care records',
      '- AI drafts for shifts and visit routes',
      '- Fall-risk scores from records and sensors',
      '- AI summaries for shift handover',
      '',
      '# Night checks at Sakura Home (fictional)',
      'Before: 40 rooms × 5 rounds = 200 checks',
      'After: 1 round + 22 alert visits = 62 checks',
      '',
      '# Voice records',
      'Typing 50 min → voice 30 min per shift',
      '',
      '# Rules for AI in care',
      '- AI suggests; staff decide and record why',
      '- Consent, privacy and staff trust come first',
      '- 2024 add-on rewards safe tech use (生産性向上推進体制加算)',
      '',
      '# How to adopt',
      'Problem → pilot → measure → scale',
      '',
      '# Takeaway',
      'Tech gives time back; people give the care'
    ],
    wires: W('sw0', 'M 140 90 L 170 90', {}) + W('sw1', 'M 300 90 L 330 90', {}) +
      W('fw0', 'M 230 154 L 230 176', {}) + W('fw1', 'M 230 236 L 230 258', {}) +
      range(3).map(function (k) { return W('aw' + k, 'M ' + (122 + k * 106) + ' 76 L ' + (126 + k * 106) + ' 76', {}); }).join(''),
    html:
      TC_UC.map(function (r, k) { return blk('u' + k, 20 + (k % 3) * 143, 50 + Math.floor(k / 3) * 90, 134, 76, r[0], r[1], r[2]); }).join('') +
      node('sb', 20, 60, 120, 60, 'Bed sensor', 'under the mattress', 'blue') +
      node('sh', 170, 60, 130, 60, 'Monitoring system', 'learns each sleep', 'gray') +
      node('sp', 330, 60, 110, 60, 'Night staff', 'phone alert', 'green') +
      tag('sa', 20, 150, 420, 'Room 12 · sitting up at 02:14 · walk to the toilet likely', 'amber') +
      card('sc', 20, 200, 420, hd('What changes at night') + li('Staff go where they are needed, before the fall') +
        li('Residents are not woken by a torch every two hours'), 'blue') +
      cap('nh', 20, 40, 420, f('Sakura Home (fictional) · {0} rooms · night checks', TC_RES)) +
      barRow('n0', 20, 80, 120, TC_BEFORE, 36, 'Rounds every 2 h', f('{0} checks', TC_BEFORE), 'gray') +
      barRow('n1', 20, 130, 120, TC_AFTER, 36, 'Sensors + alerts', f('{0} checks', TC_AFTER), 'green') +
      big('nc', 20, 196, 420, f('−{0}%', TC_CUT), f('{0} → {1} room visits a night', TC_BEFORE, TC_AFTER), 'green') +
      cap('vh', 20, 40, 420, 'Minutes spent writing records per shift (example)') +
      barRow('v0', 20, 76, 120, TC_TYPE * 4, 36, 'Typing', f('{0} min', TC_TYPE), 'gray') +
      barRow('v1', 20, 126, 120, TC_VOICE * 4, 36, 'Voice input', f('{0} min', TC_VOICE), 'green') +
      big('vs', 20, 196, 420, f('{0} min/day', TC_SAVED), f('saved across {0} shifts a day · time back for residents', TC_SHIFTS), 'green') +
      node('fi', 60, 90, 340, 64, 'Inputs', 'past falls, medicines, sensor nights, assessments', 'blue') +
      node('fs', 60, 176, 340, 60, 'Fall-risk score', 'e.g. high for Mr. Ueda this week', 'amber') +
      node('ft', 60, 258, 340, 60, 'Care team', 'checks, changes the plan, records why', 'green') +
      card('ho', 20, 40, 420, hd('AI handover summary (draft)') + li('Room 5: ate half of dinner; slept from 23:00') +
        li('Room 8: new cough since evening; nurse informed') + li('Room 12: up twice at night; no fall'), 'purple') +
      tag('hor', 20, 220, 420, 'The leader checks it against the records before handover', 'red') +
      card('gv', 20, 40, 420, hd('Rules for AI in care') + li('<b>AI suggests, people decide</b>: plans and care stay with qualified staff') +
        li('Explain sensors and cameras to residents and families; get consent') +
        li('Staff may fear being watched: show it is for residents, not for blame') +
        li('2024 add-on (生産性向上推進体制加算): a committee checks safety and staff burden'), 'gray') +
      TC_AD.map(function (b, k) { return blk('a' + k, 20 + k * 106, 48, 102, 56, b[0], b[1], b[2]); }).join('') +
      card('ac', 20, 130, 420, hd('Start from a problem, not a gadget') + li('Measure today first: falls, overtime, record time') +
        li('Pilot on one floor; ask night staff what helps') + li('Keep what works; train everyone; then scale'), 'green'),
    moral: 'Tech gives time back — people give the care',
    steps: [
      { at: ['# Why care needs tech', 'Fewer workers, more people needing care'], on: keys('u', 6),
        say: 'Japan has <b>more people needing care and fewer workers</b>. Care tech aims to save staff time without lowering care.',
        side: hd('Where time goes') + li('Records, handovers, night checks, rota planning.') +
          li('Every minute saved there can go back to the residents.') },
      { at: ['# Use cases', '- Bed sensors and night monitoring (見守りセンサー)'], on: ['sb', 'sh', 'sp', 'sa', 'sc'], w: ['sw0', 'sw1'],
        say: 'A <b>bed sensor</b> notices that a resident is sitting up and sends an <b>alert</b> to the night staff’s phone.',
        side: hd('Monitoring sensors') + li('Mats or sensors under the mattress: breathing, sleep, movement.') +
          li('Some use cameras that show only outlines, for privacy.'),
        fx: function (a) { a.send($('sb'), $('sh'), '▪'); a.later(600, function () { a.send($('sh'), $('sp'), '!'); }); } },
      { at: ['# Night checks at Sakura Home (fictional)', 'Before: 40 rooms × 5 rounds = 200 checks', 'After: 1 round + 22 alert visits = 62 checks'],
        on: ['nh', 'nc'].concat(rows('n', 2)),
        say: f('Before: {0} rooms × {1} rounds = <b>{2} checks</b> a night. With sensors: one round plus {3} alerts = <b>{4}</b>, {5}% fewer.', TC_RES, TC_ROUNDS, TC_BEFORE, TC_ALERTS, TC_AFTER, TC_CUT),
        side: hd('Check the result') + li('Fewer checks is good only if falls do not rise.') +
          li('Track falls, sleep and staff walking time together.') },
      { at: ['# Voice records', 'Typing 50 min → voice 30 min per shift'], on: ['vh', 'vs'].concat(rows('v', 2)),
        say: f('With <b>voice input</b>, staff speak the record on the spot. {0} → {1} minutes per shift saves <b>{2} minutes a day</b> across {3} shifts.', TC_TYPE, TC_VOICE, TC_SAVED, TC_SHIFTS),
        side: hd('Voice input') + li('The record is made right after the care, so less is forgotten.') +
          li('Useful for staff who type slowly or are still learning Japanese.') },
      { at: ['- Fall-risk scores from records and sensors'], on: ['fi', 'fs', 'ft'], w: ['fw0', 'fw1'],
        say: 'AI can turn records and sensor data into a <b>fall-risk score</b>. The <b>care team</b> checks it and decides what to change.',
        side: hd('A score is a prompt') + li('It flags who to look at this week.') +
          li('The team asks why: a new medicine? poor sleep? a cold?') + li('Wrong scores teach staff to ignore alerts.') },
      { at: ['- AI summaries for shift handover'], on: ['ho', 'hor'],
        say: 'A language model can <b>draft a handover</b> from the shift’s notes. A leader checks it against the records, because AI can miss or invent details.',
        side: hd('Use with care') + li('Good: saves reading 40 sets of notes.') +
          li('Risk: a missed cough or an invented fall.') + li('Keep the source notes one tap away.') },
      { at: ['# Rules for AI in care', '- AI suggests; staff decide and record why', '- Consent, privacy and staff trust come first', '- 2024 add-on rewards safe tech use (生産性向上推進体制加算)'],
        on: ['gv'],
        say: 'Rules: <b>AI suggests, people decide</b>. Explain the tech and get consent, build staff trust, and check safety and burden in a committee.',
        side: hd('Policy support') + li('The 2024 fee revision added an add-on for providers that use tech with a committee and data.') +
          li('Grants from prefectures often help buy equipment.') },
      { at: ['# How to adopt', 'Problem → pilot → measure → scale'], on: keys('a', 4).concat(['ac']), w: keys('aw', 3),
        say: 'Adopt tech like a project: start from a <b>problem</b>, <b>pilot</b> it on one floor, <b>measure</b> it, then <b>scale</b> with training.',
        side: hd('Why pilots fail') + li('A device nobody asked for.') + li('No Wi-Fi in the rooms.') +
          li('No time set aside to learn it.') },
      { at: ['# Takeaway', 'Tech gives time back; people give the care'], on: keys('u', 6), moral: true,
        say: 'Care tech is worth it when it gives staff <b>time back for people</b>, and when people stay in charge of every care decision.',
        side: hd('Remember') + li('Sensors: go where needed, before the fall.') + li('Voice and AI drafts save record time.') +
          li('AI suggests; staff decide.') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-rules': {
      facts: [['Licence (指定)', 'Given per service by the prefecture or city; renewed every 6 years'],
        ['Standards', 'Staff (人員基準), building (設備基準) and operations (運営基準)'],
        ['Staff ratio, intensive care home', 'At least 1 care or nursing staff per 3 residents, full-time equivalent'],
        ['Guidance (運営指導) / audit (監査)', 'Planned check of records / investigation when fraud or abuse is suspected'],
        ['Return of fees (返還)', 'Overpaid fees go back; for fraud up to 40% can be added']],
      pitfalls: ['Keeping the staff count right on average but leaving single days short: rotas are read day by day.',
        'Claiming an add-on and losing the training record that proves it.',
        'Treating guidance as a formality: its findings are the first step to an audit.'],
      uses: ['A compliance lead runs a mock guidance visit each year.',
        'A software vendor warns when the rota falls below the staff standard.',
        'An investor checks past guidance results before buying a care company.'],
      interview: [{ q: 'What happens if a day service is short of staff?', a: 'It must report it and claim a reduced fee (70% of the units); if it claimed the full fee, the overpaid amount is returned, with up to 40% added if it was fraud.' },
        { q: 'What is the difference between guidance and an audit?', a: 'Guidance is a planned visit that checks records and gives advice; an audit is an investigation started by signs of fraud, abuse or serious breaches and can lead to penalties.' }]
    },
    'ec-risk': {
      facts: [['Near miss (ヒヤリハット)', 'An event that could have caused harm but did not'],
        ['Incident rate', 'Incidents ÷ resident-days × 1,000, to compare months and homes'],
        ['Elder abuse, five types', 'Physical, neglect, psychological, sexual, financial'],
        ['Restraint conditions', 'Urgent (切迫性), no alternative (非代替性), temporary (一時性)'],
        ['Required since April 2024', 'Abuse prevention measures and a BCP; missing them reduces the fee']],
      pitfalls: ['Celebrating few incident reports: it often means staff stopped reporting.',
        'Writing a BCP and never drilling it.',
        'Using bed rails on all sides “for safety”: that counts as restraint.'],
      uses: ['A safety committee reviews falls by hour and changes the night rota.',
        'A care company runs a yearly earthquake drill with the local fire service.',
        'A software team adds an incident form that feeds the monthly rate.'],
      interview: [{ q: 'When is physical restraint allowed in Japanese care?', a: 'Only when it is urgent, there is no alternative and it is temporary, decided by a team, explained to the family, recorded, and stopped as soon as possible.' },
        { q: 'What must a care BCP cover?', a: 'How to keep essential care going during an outbreak and a disaster: contacts, staffing, supplies, which services come first, plus training, drills and yearly review.' }]
    },
    'ec-tech': {
      facts: [['Monitoring sensor (見守りセンサー)', 'Detects sleep, sitting up and leaving bed; alerts staff'],
        ['Voice input', 'Staff speak care records instead of typing'],
        ['Fall-risk score', 'A model ranks who is likely to fall, for the team to review'],
        ['Productivity add-on (生産性向上推進体制加算)', '2024 add-on for using care tech with a committee and data'],
        ['Human in the loop', 'AI drafts and suggests; qualified staff decide and record']],
      pitfalls: ['Buying sensors before checking Wi-Fi and night workflows.',
        'Counting fewer night checks as success without watching falls.',
        'Letting an AI handover summary replace reading key notes.'],
      uses: ['A care home cuts night checks with bed sensors and protects residents’ sleep.',
        'A home-help office uses voice input so helpers record right after each visit.',
        'A care group trials AI shift drafts and keeps a manager’s final check.'],
      interview: [{ q: 'How would you judge a bed-sensor pilot?', a: 'Compare before and after on falls, night checks, staff walking time, residents’ sleep and staff opinion; success is fewer checks with no rise in falls.' },
        { q: 'What are the risks of AI in care records?', a: 'Missed or invented details, privacy leaks, over-trust and staff feeling watched; keep people in charge, check outputs against source records and get consent.' }]
    }
  });
})();
