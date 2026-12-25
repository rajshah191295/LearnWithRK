/* Working in Japan as an Engineer track: Foundations lessons (level 'core'):
 * work visas and the status of residence, reading a job offer, reading a payslip.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); every note line has a
 * fixed key and steps find their lines by key with `at`, so translations never drift out of line.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. All numbers on stage come from the fixed data below, with checks
 * that throw if they drift. Rates and amounts are example values: rules change, check the official source.
 * People, companies and figures are fictional examples. General education, not legal or tax advice.
 * CSS: core.css (shared wj- classes, level classes wj1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 1. Work visas and the status of residence ======================= */
  var vN = notes('wij-visas', [
    ['h1', '# Status of residence (在留資格)'],
    ['v1', '- A visa lets you enter; your status lets you stay and work'],
    ['v2', '- Each status allows only certain activities'],
    ['', ''],
    ['h2', '# Common statuses for engineers'],
    ['s1', '- Engineer/Specialist in Humanities/Intl. Services (技人国)'],
    ['s2', '- Highly Skilled Professional (高度専門職): points-based'],
    ['s3', '- Intra-company Transferee (企業内転勤)'],
    ['', ''],
    ['h3', '# A typical route in'],
    ['r1', '- 1. Job offer from an employer in Japan'],
    ['r2', '- 2. Employer applies for a COE (在留資格認定証明書)'],
    ['r3', '- 3. Visa at a Japanese embassy or consulate'],
    ['r4', '- 4. Residence card (在留カード) at a major airport'],
    ['r5', '- 5. Register your address at city hall within 14 days'],
    ['', ''],
    ['h4', '# Period of stay'],
    ['p1', '- e.g. 1, 3 or 5 years; apply to renew before it ends'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Your status must match the work you actually do'],
    ['t2', '- Rules change: check the Immigration Services Agency']
  ]);
  var V_ROUTE = [
    ['Job offer', 'Kumo Labs, Tokyo'],
    ['COE', '在留資格認定証明書'],
    ['Visa', 'embassy abroad'],
    ['Residence card', '在留カード'],
    ['City hall', 'address registration']
  ];
  var V_REG_LIMIT = 14, V_REG_DAY = 6, V_COE_MONTHS = 3, V_STAY_YEARS = 3, V_RENEW_MONTHS = 3;
  var V_NX = V_ROUTE.map(function (r, k) { return 16 + k * 156; });
  var V_NW = 140;
  var V_BAR = 480, V_MONTHS = V_STAY_YEARS * 12, V_WIN = Math.round(V_BAR * V_RENEW_MONTHS / V_MONTHS);
  if (V_ROUTE.length !== 5 || V_NX[4] + V_NW > 790 || V_REG_DAY > V_REG_LIMIT || V_MONTHS !== 36 || V_WIN !== 40) throw new Error('wij-visas: data');
  var V_NODES = ids('wj1-vn', 5), V_WIRES = ids('wj1-vw', 4);
  var V_ALL = V_NODES.concat(['wj1-vme', 'wj1-vvisa', 'wj1-vstat', 'wj1-vact', 'wj1-vs0', 'wj1-vs1', 'wj1-vs2', 'wj1-vtok',
    'wj1-vcoe', 'wj1-vemb', 'wj1-vcard', 'wj1-vreg', 'wj1-vper', 'wj1-vmoral']);
  var V_DAYS = range(V_REG_LIMIT).map(function (d) {
    return '<i class="wj-day' + (d + 1 === V_REG_DAY ? ' wj-hit' : d + 1 < V_REG_DAY ? ' wj-past' : '') + '">' + (d + 1) + '</i>';
  }).join('');
  /* route: nodes up to k are done, k is current */
  var vRoute = function (a, k) {
    V_NODES.forEach(function (id, j) { a.rm(id, 'wj-on wj-done'); if (j < k) a.add(id, 'wj-done'); if (j === k) a.add(id, 'wj-on'); });
    V_WIRES.forEach(function (id, j) { if (j < k) a.draw(id); else a.rm(id, 'drawn'); });
    a.move('wj1-vtok', V_NX[Math.max(0, k)] + V_NW / 2 - 40, 78);
  };
  var V_TOP = 'wj1-vme ' + V_NODES.join(' ') + ' wj1-vtok';
  S.push({
    level: 'core', id: 'wij-visas', title: 'Work Visas and the Status of Residence', pillar: 'Visas', file: 'visas.md',
    tag: 'A visa gets you in; your <b>status of residence</b> decides what work you may do in Japan.',
    code: vN.code,
    html:
      svg(V_WIRES.map(function (id, k) { return wire(id, 'M ' + (V_NX[k] + V_NW) + ' 152 L ' + V_NX[k + 1] + ' 152', {}); }).join('')) +
      I('wj1-vme', 20, 16, '<b>Arun, 29</b> · backend engineer from India · offer from <b>Kumo Labs</b>, Tokyo', { w: 760, cls: 'wj-tag blue hidden' }) +
      I('wj1-vvisa', 20, 80, hd('Visa · 査証') + li('A stamp from a Japanese embassy') + li('Lets you <b>enter</b> Japan'), { w: 240, cls: 'card gray hidden' }) +
      I('wj1-vstat', 280, 80, hd('Status · 在留資格') + li('Given by Immigration in Japan') + li('Decides what you may <b>do</b> and for how long'), { w: 240, cls: 'card blue hidden' }) +
      I('wj1-vact', 540, 80, hd('Allowed with his status?') +
        li('✓ Build web services', 'wj-yes') + li('✓ Design systems for clients', 'wj-yes') +
        li('✗ Part-time job at a café', 'wj-no') + li('✗ Factory line work', 'wj-no'), { w: 240, cls: 'card purple hidden' }) +
      I('wj1-vs0', 20, 80, hd('技術・人文知識・国際業務') + li('<b>Engineer/Specialist in Humanities/International Services</b>') + li('The usual status for engineers; needs a related degree or enough experience'), { w: 240, cls: 'card green hidden' }) +
      I('wj1-vs1', 280, 80, hd('高度専門職') + li('<b>Highly Skilled Professional</b>') + li('Points for education, experience, salary, age, Japanese; 70 points or more'), { w: 240, cls: 'card amber hidden' }) +
      I('wj1-vs2', 540, 80, hd('企業内転勤') + li('<b>Intra-company Transferee</b>') + li('Moved by your company from an office abroad to its Japan office'), { w: 240, cls: 'card gray hidden' }) +
      V_ROUTE.map(function (r, k) {
        return I('wj1-vn' + k, V_NX[k], 120, '<b>' + (k + 1) + ' · ' + r[0] + '</b><small>' + r[1] + '</small>', { w: V_NW, h: 64, cls: 'wj-node hidden' });
      }).join('') +
      I('wj1-vtok', V_NX[0] + V_NW / 2 - 40, 78, '✈ Arun', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj1-vcoe', 150, 214, hd('Certificate of Eligibility (COE)') +
        li('Kumo Labs applies to Immigration <b>in Japan</b> for Arun') +
        li('Immigration checks the job, the pay and his degree') +
        li(f('Arun must enter Japan within <b>{0} months</b> of its issue', V_COE_MONTHS)), { w: 500, cls: 'card blue hidden' }) +
      I('wj1-vemb', 150, 214, hd('Visa at the embassy') +
        li('Arun takes the COE and his passport to a Japanese embassy') +
        li('With a COE the visa is usually quick') +
        li('He flies to Tokyo with the visa in his passport'), { w: 500, cls: 'card blue hidden' }) +
      I('wj1-vcard', 150, 214, hd('在留カード · residence card') +
        '<div class="field"><i>Status 在留資格</i><b>技術・人文知識・国際業務</b></div>' +
        '<div class="field"><i>Period 在留期間</i><b>' + f('{0} years', V_STAY_YEARS) + '</b></div>' +
        '<div class="field"><i>Work 就労制限</i><b>only work his status allows</b></div>', { w: 500, cls: 'card green hidden' }) +
      I('wj1-vreg', 150, 214, hd(f('City hall · within {0} days', V_REG_LIMIT)) +
        '<div class="wj-days">' + V_DAYS + '</div>' +
        li(f('Arun registers his address on <b>day {0}</b>; his My Number notice comes later by post', V_REG_DAY)), { w: 500, cls: 'card amber hidden' }) +
      I('wj1-vper', 150, 214, hd(f('Period of stay · {0} years', V_STAY_YEARS)) +
        '<div class="wj-track" style="width:' + V_BAR + 'px"><i class="wj-fill blue" style="width:' + (V_BAR - V_WIN) + 'px"></i><i class="wj-fill amber" style="width:' + V_WIN + 'px"></i></div>' +
        '<div class="wj-axis" style="width:' + V_BAR + 'px"><span>arrival</span><span>' + f('last {0} months: apply to renew', V_RENEW_MONTHS) + '</span></div>' +
        li('Renew <b>before</b> the end date; staying past it is overstaying'), { w: 500, cls: 'card gray hidden' }) +
      moral('wj1-vmoral', 'Your status must match the work you actually do'),
    steps: [
      { line: vN.at('h1', 'v1'), say: 'Arun has an offer from a Tokyo company. Two different things matter: a <b>visa</b> to enter Japan, and a <b>status of residence</b> (在留資格) that says what he may do there.', run: function (a) {
        paint(a, V_ALL, 'wj1-vme wj1-vvisa wj1-vstat'); a.flash('wj1-vstat');
      }, wait: 3800 },
      { line: vN.at('v2'), say: 'Each status allows only <b>certain activities</b>. With an engineer status, building and designing software is fine; a side job at a café is not.', run: function (a) {
        paint(a, V_ALL, 'wj1-vme wj1-vvisa wj1-vstat wj1-vact'); a.flash('wj1-vact');
      }, wait: 3800 },
      { line: vN.at('h2', 's1', 's2', 's3'), say: 'Most engineers hold the status <b>Engineer/Specialist in Humanities/International Services</b>. Others use the points-based <b>Highly Skilled Professional</b> status, or a company <b>transfer</b>.', run: function (a) {
        paint(a, V_ALL, 'wj1-vme wj1-vs0 wj1-vs1 wj1-vs2'); a.add('wj1-vs0', 'glow');
      }, wait: 4200 },
      { line: vN.at('h3', 'r1', 'r2'), say: 'The route in starts with the employer. After the offer, Kumo Labs applies in Japan for a <b>Certificate of Eligibility</b> (COE) for Arun.', run: function (a) {
        a.rm('wj1-vs0', 'glow');
        paint(a, V_ALL, V_TOP + ' wj1-vcoe'); vRoute(a, 1);
      }, wait: 4000 },
      { line: vN.at('r3'), say: 'With the COE, Arun gets his <b>visa</b> at a Japanese embassy in India and flies to Tokyo within the COE’s validity.', run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vemb'); vRoute(a, 2);
      }, wait: 3600 },
      { line: vN.at('r4'), say: 'At a major airport he receives his <b>residence card</b>. It shows his status, his period of stay and that he may do only the work his status allows.', run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vcard'); vRoute(a, 3);
      }, wait: 4000 },
      { line: vN.at('r5'), say: f('Within <b>{0} days</b> of moving in, he must register his address at city hall. Arun does it on day {1}.', V_REG_LIMIT, V_REG_DAY), run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vreg'); vRoute(a, 4);
      }, wait: 3800 },
      { line: vN.at('h4', 'p1'), say: f('His status is granted for <b>{0} years</b>. He can apply to renew in the last {1} months, and must not let it run out.', V_STAY_YEARS, V_RENEW_MONTHS), run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vper'); vRoute(a, 5);
      }, wait: 3800 },
      { line: vN.at('h5', 't1', 't2'), say: 'The key rule: the work you do must fit your status. Rules change, so always check the <b>Immigration Services Agency</b> before you act.', run: function (a) {
        paint(a, V_ALL, V_TOP + ' wj1-vper wj1-vmoral'); vRoute(a, 5);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reading a job offer ======================= */
  var oN = notes('wij-offer', [
    ['h1', '# Notice of working conditions (労働条件通知書)'],
    ['o1', '- The employer must give the key terms in writing'],
    ['o2', '- Contract term, workplace, duties, hours, pay, leave'],
    ['', ''],
    ['h2', '# Employment types'],
    ['e1', '- 正社員 seishain: no end date'],
    ['e2', '- 契約社員 keiyaku shain: fixed term, e.g. 1 year'],
    ['e3', '- 派遣 haken: employed by an agency, work at a client'],
    ['', ''],
    ['h3', '# Monthly pay (月給)'],
    ['m1', '- Base pay + allowances (commuting, housing…)'],
    ['m2', '- Fixed overtime pay (固定残業代) covers set hours'],
    ['m3', '- Hours beyond them must be paid on top'],
    ['', ''],
    ['h4', '# Annual pay (年収)'],
    ['y1', '- 年収 = monthly pay × 12 + bonuses (賞与)'],
    ['y2', '- Bonuses: often twice a year, rarely guaranteed'],
    ['', ''],
    ['h5', '# Probation (試用期間)'],
    ['b1', '- Often 3 to 6 months at the start'],
    ['', ''],
    ['h6', '# Takeaway'],
    ['t1', '- Ask what the monthly figure includes']
  ]);
  var O_BASE = 380000, O_FOT = 70000, O_FOT_H = 20, O_MONTHLY = O_BASE + O_FOT;
  var O_BONUS_MONTHS = [1.5, 1.5]; /* summer, winter: months of base pay */
  var O_BONUS = O_BONUS_MONTHS.map(function (m) { return m * O_BASE; });
  var O_YEAR = O_MONTHLY * 12 + sum(O_BONUS);
  var O_ACTUAL_H = 26, O_EXTRA_H = O_ACTUAL_H - O_FOT_H, O_PROB = 3;
  if (O_MONTHLY !== 450000 || sum(O_BONUS) !== 1140000 || O_YEAR !== 6540000 || O_EXTRA_H !== 6) throw new Error('wij-offer: data');
  var O_FIELDS = [['Contract term', 'no end date (正社員)'], ['Workplace', 'Tokyo office'], ['Duties', 'backend development'],
    ['Hours', '9:30–18:30, 1 h break'], ['Pay', f('月給 {0}', yen(O_MONTHLY))], ['Leave', 'by law + company days']];
  var O_F = ids('wj1-of', 6);
  var O_SCALE = 400 / O_MONTHLY;                     /* monthly bar: px per yen */
  var O_YS = 380 / O_YEAR;                           /* annual bar: px per yen */
  var O_HP = 13;                                     /* overtime meter: px per hour */
  var O_ALL = ['wj1-odoc', 'wj1-ot0', 'wj1-ot1', 'wj1-ot2', 'wj1-omon', 'wj1-oot', 'wj1-oyr', 'wj1-oprob', 'wj1-osum', 'wj1-omoral'];
  S.push({
    level: 'core', id: 'wij-offer', title: 'Reading a Job Offer', pillar: 'Contracts', file: 'offer.md',
    tag: 'Read the <b>notice of working conditions</b>: what the monthly pay includes and how 年収 is built.',
    code: oN.code,
    html:
      I('wj1-odoc', 20, 20, hd('労働条件通知書 · Hoshi Cloud') +
        O_FIELDS.map(function (r, k) { return '<div class="field" id="wj1-of' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 300, cls: 'card gray hidden' }) +
      I('wj1-ot0', 340, 20, hd('正社員 · regular employee') + li('No end date; usually the most job security'), { w: 440, cls: 'card green hidden' }) +
      I('wj1-ot1', 340, 124, hd('契約社員 · contract employee') + li('Fixed term, for example 1 year, often renewed'), { w: 440, cls: 'card amber hidden' }) +
      I('wj1-ot2', 340, 228, hd('派遣 · dispatched worker') + li('Employed by an agency, works at a client’s office'), { w: 440, cls: 'card gray hidden' }) +
      I('wj1-omon', 340, 20, hd('月給 monthly pay') +
        '<div class="wj-stack"><i class="wj-seg blue" id="wj1-omb"><span>base</span></i><i class="wj-seg amber" id="wj1-omf"><span>fixed OT</span></i></div>' +
        '<div class="field"><i>Base pay</i><b>' + yen(O_BASE) + '</b></div>' +
        '<div class="field"><i>' + f('固定残業代 · {0} h included', O_FOT_H) + '</i><b>' + yen(O_FOT) + '</b></div>' +
        '<div class="field"><i>Monthly total</i><b>' + yen(O_MONTHLY) + '</b></div>', { w: 440, cls: 'card blue hidden' }) +
      I('wj1-oot', 340, 220, hd(f('Overtime in May · {0} h', O_ACTUAL_H)) +
        '<div class="wj-stack"><i class="wj-seg amber" id="wj1-oo1"><span>' + f('{0} h included', O_FOT_H) + '</span></i><i class="wj-seg red" id="wj1-oo2"><span>' + f('+{0} h', O_EXTRA_H) + '</span></i></div>' +
        li(f('The {0} extra hours are paid on top of {1}', O_EXTRA_H, yen(O_MONTHLY))), { w: 440, cls: 'card amber hidden' }) +
      I('wj1-oyr', 340, 20, hd('年収 annual pay') +
        '<div class="wj-stack wj-thin">' + range(12).map(function (k) { return '<i class="wj-seg blue" id="wj1-oym' + k + '"></i>'; }).join('') +
        O_BONUS.map(function (b, k) { return '<i class="wj-seg green" id="wj1-oyb' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="field"><i>' + f('{0} × 12 months', yen(O_MONTHLY)) + '</i><b>' + yen(O_MONTHLY * 12) + '</b></div>' +
        '<div class="field" id="wj1-oyf"><i>' + f('Bonuses: {0} + {1} months of base', O_BONUS_MONTHS[0], O_BONUS_MONTHS[1]) + '</i><b>' + yen(sum(O_BONUS)) + '</b></div>' +
        '<div class="field" id="wj1-oyt"><i>年収</i><b>' + yen(O_YEAR) + '</b></div>', { w: 440, cls: 'card green hidden' }) +
      I('wj1-oprob', 340, 250, hd(f('試用期間 · first {0} months', O_PROB)) +
        '<div class="wj-months">' + range(12).map(function (k) { return '<i class="' + (k < O_PROB ? 'wj-hit' : '') + '">' + (k + 1) + '</i>'; }).join('') + '</div>' +
        li('Same work, a check on both sides; pay terms are in the notice'), { w: 440, cls: 'card purple hidden' }) +
      I('wj1-osum', 20, 300, '', { w: 300, cls: 'wj-tag amber hidden' }) +
      moral('wj1-omoral', 'Ask what the monthly figure includes'),
    steps: [
      { line: oN.at('h1', 'o1'), say: 'Hoshi Cloud sends Mei an offer. With it comes a <b>notice of working conditions</b> (労働条件通知書): the employer must give the key terms in writing.', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc'); mark(a, O_F, [], 'wj-hot');
      }, wait: 3800 },
      { line: oN.at('o2'), say: 'Read every line: <b>contract term</b>, workplace, duties, hours, pay and leave. If a term is missing, ask before you sign.', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc'); mark(a, O_F, O_F, 'wj-hot');
      }, wait: 3600 },
      { line: oN.at('h2', 'e1', 'e2', 'e3'), say: 'The contract term tells you the <b>employment type</b>. Mei’s offer is 正社員: no end date. Contract and dispatched roles work differently.', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-ot0 wj1-ot1 wj1-ot2'); mark(a, O_F, ['wj1-of0'], 'wj-hot'); a.add('wj1-ot0', 'glow');
      }, wait: 4000 },
      { line: oN.at('h3', 'm1', 'm2'), say: f('The pay line says 月給 {0}. But it includes <b>fixed overtime pay</b> (固定残業代) of {1} for {2} hours. The base is {3}.', yen(O_MONTHLY), yen(O_FOT), O_FOT_H, yen(O_BASE)), run: function (a) {
        a.rm('wj1-ot0', 'glow');
        paint(a, O_ALL, 'wj1-odoc wj1-omon'); mark(a, O_F, ['wj1-of4'], 'wj-hot');
        grow(a, 'wj1-omb', Math.round(O_BASE * O_SCALE)); grow(a, 'wj1-omf', Math.round(O_FOT * O_SCALE));
      }, wait: 4400 },
      { line: oN.at('m3'), say: f('Fixed overtime covers only its hours. In a month with {0} hours of overtime, the <b>{1} extra hours</b> must be paid on top.', O_ACTUAL_H, O_EXTRA_H), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-omon wj1-oot'); mark(a, O_F, ['wj1-of4'], 'wj-hot');
        a.css('wj1-omb', 'width', Math.round(O_BASE * O_SCALE) + 'px'); a.css('wj1-omf', 'width', Math.round(O_FOT * O_SCALE) + 'px');
        grow(a, 'wj1-oo1', O_FOT_H * O_HP); grow(a, 'wj1-oo2', O_EXTRA_H * O_HP);
      }, wait: 4000 },
      { line: oN.at('h4', 'y1'), say: f('<b>年収</b> (annual pay) is the number people compare. First, twelve months of {0}.', yen(O_MONTHLY)), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-oyr'); a.hide('wj1-oyf wj1-oyt'); mark(a, O_F, ['wj1-of4'], 'wj-hot');
        range(12).forEach(function (k) { a.css('wj1-oym' + k, 'width', '0px'); a.later(60 + 70 * k, function () { a.css('wj1-oym' + k, 'width', (O_MONTHLY * O_YS).toFixed(1) + 'px'); }); });
        O_BONUS.forEach(function (b, k) { a.css('wj1-oyb' + k, 'width', '0px'); });
      }, wait: 3600 },
      { line: oN.at('y1', 'y2'), say: f('Then the <b>bonuses</b>: {0} months of base pay in summer and in winter. Together that makes 年収 <b>{1}</b>, but bonuses are rarely guaranteed.', O_BONUS_MONTHS[0], yen(O_YEAR)), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-oyr wj1-osum'); a.show('wj1-oyf wj1-oyt'); mark(a, O_F, [], 'wj-hot');
        range(12).forEach(function (k) { a.css('wj1-oym' + k, 'width', (O_MONTHLY * O_YS).toFixed(1) + 'px'); });
        O_BONUS.forEach(function (b, k) { grow(a, 'wj1-oyb' + k, +(b * O_YS).toFixed(1)); });
        a.text('wj1-osum', f('Job ad said “年収 {0}万円”: it counts the bonuses', O_YEAR / 10000));
      }, wait: 4400 },
      { line: oN.at('h5', 'b1'), say: f('Most offers start with a <b>probation period</b> (試用期間). Mei’s is the first {0} months.', O_PROB), run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-oyr wj1-oprob'); a.show('wj1-oyf wj1-oyt'); mark(a, O_F, ['wj1-of0'], 'wj-hot');
        range(12).forEach(function (k) { a.css('wj1-oym' + k, 'width', (O_MONTHLY * O_YS).toFixed(1) + 'px'); });
        O_BONUS.forEach(function (b, k) { a.css('wj1-oyb' + k, 'width', (b * O_YS).toFixed(1) + 'px'); });
      }, wait: 3400 },
      { line: oN.at('h6', 't1'), say: 'Before you accept, ask three things: what the monthly pay <b>includes</b>, how bonuses are decided, and what the contract term is.', run: function (a) {
        paint(a, O_ALL, 'wj1-odoc wj1-omon wj1-oot wj1-omoral'); mark(a, O_F, ['wj1-of0', 'wj1-of4'], 'wj-hot');
        a.css('wj1-omb', 'width', Math.round(O_BASE * O_SCALE) + 'px'); a.css('wj1-omf', 'width', Math.round(O_FOT * O_SCALE) + 'px');
        a.css('wj1-oo1', 'width', (O_FOT_H * O_HP) + 'px'); a.css('wj1-oo2', 'width', (O_EXTRA_H * O_HP) + 'px');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Reading a payslip ======================= */
  var pN = notes('wij-payslip', [
    ['h1', '# Payslip (給与明細)'],
    ['p1', '- 支給 shikyū: what you earn'],
    ['p2', '- 控除 kōjo: what is taken out'],
    ['', ''],
    ['h2', '# Social insurance (社会保険), shared with the employer'],
    ['s1', '- Health insurance (健康保険)'],
    ['s2', '- Employees’ pension (厚生年金)'],
    ['s3', '- Employment insurance (雇用保険)'],
    ['s4', '- Long-term care insurance (介護保険) from age 40'],
    ['', ''],
    ['h3', '# Taxes'],
    ['x1', '- Income tax (所得税): withheld every month'],
    ['x2', '- Resident tax (住民税): based on last year’s income'],
    ['x3', '- Paid in 12 parts, June to the next May'],
    ['', ''],
    ['h4', '# Year-end adjustment (年末調整)'],
    ['y1', '- In December the employer settles the year’s income tax'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Rates change every year: read your own payslip']
  ]);
  var P_BASE = 380000, P_COMMUTE = 12000, P_GROSS = P_BASE + P_COMMUTE;
  /* example employee rates in hundredths of a percent (rates change; check the official source) */
  var P_RATES = [['健康保険 Health insurance', '', 500, 'red'], ['厚生年金 Employees’ pension', '', 915, 'purple'], ['雇用保険 Employment insurance', '', 55, 'amber']];
  var P_SI = P_RATES.map(function (r) { return P_GROSS * r[2] / 10000; });
  var P_SI_SUM = sum(P_SI);
  var P_ITAX = 9350, P_RTAX2 = 17500, P_YEA = 6200;   /* example amounts */
  var P_NET1 = P_GROSS - P_SI_SUM - P_ITAX, P_NET2 = P_NET1 - P_RTAX2;
  var P_KEEP = Math.round(100 * P_NET1 / P_GROSS);
  if (P_GROSS !== 392000 || P_SI.join() !== '19600,35868,2156' || P_SI_SUM !== 57624 || P_NET1 !== 325026 || P_NET2 !== 307526 || P_KEEP !== 83) throw new Error('wij-payslip: data');
  var P_PX = 720 / P_GROSS;
  var P_DED = P_SI.concat([P_ITAX, P_RTAX2]);       /* deduction segments 0..4 */
  var P_ROWS = ids('wj1-pr', 5);
  var P_ALL = ['wj1-phead', 'wj1-pgross', 'wj1-pnetbar', 'wj1-plist', 'wj1-pnet', 'wj1-prt', 'wj1-pyea', 'wj1-pmoral'];
  /* deduction bar: segments 0..k-1 shown (resident tax only when rt) */
  var pBar = function (a, k, rt, animate) {
    var shown = 0;
    P_DED.forEach(function (v, j) {
      var on = j < k && (j < 4 || rt);
      var w = on ? +(v * P_PX).toFixed(1) : 0;
      if (on) shown += v;
      if (animate && on && j === k - 1) grow(a, 'wj1-pd' + j, w); else a.css('wj1-pd' + j, 'width', w + 'px');
    });
    a.css('wj1-pdn', 'width', ((P_GROSS - shown) * P_PX).toFixed(1) + 'px');
    P_ROWS.forEach(function (id, j) { if (j < k && (j < 4 || rt)) a.show(id); else a.hide(id); });
    return P_GROSS - shown;
  };
  var pNet = function (a, html) { a.text('wj1-pnet', html); };
  S.push({
    level: 'core', id: 'wij-payslip', title: 'Your Payslip: From Gross to Net', pillar: 'Money', file: 'payslip.md',
    tag: 'Social insurance and taxes come out before pay day: read the <b>控除</b> (deductions) column line by line.',
    code: pN.code,
    html:
      I('wj1-phead', 20, 14, hd('給与明細 · Arun · April') +
        '<div class="row"><span class="chip blue">支給 earnings</span><span class="chip red">控除 deductions</span><span class="chip green">差引支給額 net pay</span></div>', { w: 760, cls: 'card gray hidden' }) +
      I('wj1-pgross', 40, 92, '<div class="wj-stack wj-tall"><i class="wj-seg blue" id="wj1-pgb" style="width:' + (P_BASE * P_PX).toFixed(1) + 'px"><span>' + f('base {0}', yen(P_BASE)) + '</span></i>' +
        '<i class="wj-seg gray" id="wj1-pgc" style="width:' + (P_COMMUTE * P_PX).toFixed(1) + 'px"></i></div>' +
        '<div class="wj-cap">' + f('支給 gross {0} = base + commuting {1}', yen(P_GROSS), yen(P_COMMUTE)) + '</div>', { w: 720, cls: 'hidden' }) +
      I('wj1-pnetbar', 40, 166, '<div class="wj-stack wj-tall"><i class="wj-seg green" id="wj1-pdn"><span>net</span></i>' +
        P_DED.map(function (v, j) { return '<i class="wj-seg ' + (j < 3 ? P_RATES[j][3] : j === 3 ? 'blue' : 'gray') + '" id="wj1-pd' + j + '"></i>'; }).join('') + '</div>', { w: 720, cls: 'hidden' }) +
      I('wj1-plist', 20, 216, hd('控除 deductions (example rates)') +
        P_RATES.map(function (r, j) { return '<div class="field" id="wj1-pr' + j + '"><i>' + r[0] + ' · ' + (r[2] / 100).toFixed(2) + '%</i><b>' + yen(P_SI[j]) + '</b></div>'; }).join('') +
        '<div class="field" id="wj1-pr3"><i>所得税 Income tax (table)</i><b>' + yen(P_ITAX) + '</b></div>' +
        '<div class="field" id="wj1-pr4"><i>住民税 Resident tax</i><b>' + yen(P_RTAX2) + '</b></div>', { w: 420, cls: 'card red wj-compact hidden' }) +
      I('wj1-pnet', 460, 216, '', { w: 320, cls: 'card green wj-big hidden' }) +
      I('wj1-prt', 460, 216, hd('住民税 · resident tax') +
        '<div class="wj-months">' + ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'].map(function (m) { return '<i class="wj-hit">' + m + '</i>'; }).join('') + '</div>' +
        li('Year 1: <b>¥0</b>, no income in Japan last year') + li(f('From June of year 2: {0} a month (example)', yen(P_RTAX2))), { w: 320, cls: 'card amber hidden' }) +
      I('wj1-pyea', 460, 216, hd('年末調整 · December') +
        li('The employer recalculates the year’s income tax') + li(f('Arun gets back <b>{0}</b> (example) with his December pay', yen(P_YEA))), { w: 320, cls: 'card blue hidden' }) +
      moral('wj1-pmoral', 'Read every 控除 line; net pay is well below gross'),
    steps: [
      { line: pN.at('h1', 'p1', 'p2'), say: 'Arun’s first <b>payslip</b> (給与明細) has three parts: 支給 (what he earns), 控除 (what is taken out) and the net pay that reaches his bank.', run: function (a) {
        paint(a, P_ALL, 'wj1-phead');
      }, wait: 3600 },
      { line: pN.at('p1'), say: f('支給: base pay {0} plus a commuting allowance of {1}. Gross pay is <b>{2}</b>.', yen(P_BASE), yen(P_COMMUTE), yen(P_GROSS)), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-pnet'); pBar(a, 0, false);
        pNet(a, hd('差引支給額 · net pay') + '<b class="wj-num">' + yen(P_GROSS) + '</b><small>nothing taken out yet</small>');
      }, wait: 3600 },
      { line: pN.at('h2', 's1'), say: f('Social insurance comes first. The employer pays a similar share. <b>Health insurance</b> at an example {0}%: {1}.', (P_RATES[0][2] / 100).toFixed(2), yen(P_SI[0])), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 1, false, true);
        pNet(a, hd('差引支給額 · net pay') + '<b class="wj-num">' + yen(n) + '</b><small>after health insurance</small>');
      }, wait: 4000 },
      { line: pN.at('s2'), say: f('The <b>employees’ pension</b> is the biggest slice: half of an {0}% total, so {1}%, or {2}.', '18.30', (P_RATES[1][2] / 100).toFixed(2), yen(P_SI[1])), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 2, false, true);
        pNet(a, hd('差引支給額 · net pay') + '<b class="wj-num">' + yen(n) + '</b><small>after pension</small>');
      }, wait: 4000 },
      { line: pN.at('s3', 's4'), say: f('<b>Employment insurance</b> is small: {0}. Long-term care insurance starts at 40, so Arun, at 29, pays none.', yen(P_SI[2])), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 3, false, true);
        pNet(a, hd('差引支給額 · net pay') + '<b class="wj-num">' + yen(n) + '</b><small>' + f('social insurance {0}', yen(P_SI_SUM)) + '</small>');
      }, wait: 4000 },
      { line: pN.at('h3', 'x1'), say: f('<b>Income tax</b> is withheld every month from a table: {0} here. Arun keeps about <b>{1}%</b> of his gross.', yen(P_ITAX), P_KEEP), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); var n = pBar(a, 4, false, true);
        pNet(a, hd('差引支給額 · net pay') + '<b class="wj-num">' + yen(n) + '</b><small>' + f('about {0}% of gross', P_KEEP) + '</small>');
      }, wait: 4000 },
      { line: pN.at('x2', 'x3'), say: '<b>Resident tax</b> is based on last year’s income and runs from June to the next May. In year 1 Arun had no income in Japan, so it is zero.', run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-prt'); pBar(a, 4, false);
      }, wait: 4200 },
      { line: pN.at('x2'), say: f('From June of year 2 it appears: {0} a month in this example. Net pay drops from {1} to <b>{2}</b>, with no change in salary.', yen(P_RTAX2), yen(P_NET1), yen(P_NET2)), run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet'); pBar(a, 5, true, true);
        pNet(a, hd('差引支給額 · year 2') + '<b class="wj-num">' + yen(P_NET2) + '</b><small>' + f('year 1 was {0}', yen(P_NET1)) + '</small>');
      }, wait: 4400 },
      { line: pN.at('h4', 'y1'), say: 'In December the <b>year-end adjustment</b> (年末調整) settles the year’s income tax. Most people get a little back; some pay a little more.', run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pyea'); pBar(a, 5, true);
      }, wait: 3800 },
      { line: pN.at('h5', 't1'), say: 'The rates here are examples. They change, and differ by insurer and city, so read your own payslip and <b>check the official source</b>.', run: function (a) {
        paint(a, P_ALL, 'wj1-phead wj1-pgross wj1-pnetbar wj1-plist wj1-pnet wj1-pmoral'); pBar(a, 5, true);
        pNet(a, hd('差引支給額 · year 2') + '<b class="wj-num">' + yen(P_NET2) + '</b><small>' + f('year 1 was {0}', yen(P_NET1)) + '</small>');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-visas': {
      facts: [
        ['在留資格 zairyū shikaku', 'Status of residence: the activities you may do in Japan and for how long'],
        ['COE', 'Certificate of Eligibility: issued in Japan before you apply for the visa abroad'],
        ['在留カード', 'Residence card for mid- to long-term residents; carry it with you'],
        ['住民登録', 'Address registration at city hall, within 14 days of moving in'],
        ['Period of stay', 'Granted for a set time (for example 1, 3 or 5 years) and renewed by application']
      ],
      pitfalls: [
        'Taking a side job outside your status without permission from Immigration.',
        'Letting the period of stay run out because the renewal was left to the last week.',
        'Thinking the visa stamp is what lets you work: it is the status of residence.'
      ],
      uses: [
        'Checking that a new role still fits your status before you accept it.',
        'Planning renewal dates in your calendar three months ahead.'
      ],
      interview: [
        { q: 'What is the difference between a visa and a status of residence?', a: 'The visa is issued abroad and lets you enter. The status of residence is granted by Immigration in Japan and decides what activities you may do and for how long.' },
        { q: 'What happens in the first two weeks after you arrive?', a: 'You get the residence card at the airport, then register your address at city hall within 14 days; the My Number notice follows by post.' }
      ]
    },
    'wij-offer': {
      facts: [
        ['労働条件通知書', 'Written notice of working conditions: term, place, duties, hours, pay, leave'],
        ['正社員', 'Regular employee with no end date'],
        ['固定残業代', 'Fixed overtime pay covering a set number of overtime hours; more hours must be paid extra'],
        ['年収', 'Annual pay: usually monthly pay × 12 plus bonuses, before tax and insurance'],
        ['賞与', 'Bonus, often paid in summer and winter, usually depends on company results']
      ],
      pitfalls: [
        'Comparing monthly pay between offers when one includes fixed overtime and the other does not.',
        'Counting an expected bonus as if it were guaranteed.',
        'Signing before the notice of working conditions is in your hands.'
      ],
      uses: [
        'Turning two offers into the same format: base, fixed overtime, bonus, 年収.',
        'Asking the recruiter how bonuses were paid in the last two years.'
      ],
      interview: [
        { q: 'An offer says 月給 450,000 yen including 固定残業代. What do you ask?', a: 'How much of it is fixed overtime and for how many hours, what the base pay is, and how hours beyond the included ones are paid.' }
      ]
    },
    'wij-payslip': {
      facts: [
        ['健康保険', 'Health insurance; employer and employee share the premium'],
        ['厚生年金', 'Employees’ pension; the total rate is 18.3%, split half and half'],
        ['雇用保険', 'Employment insurance; a small employee share'],
        ['住民税', 'Resident tax, based on the previous year’s income, collected June to May'],
        ['年末調整', 'Year-end adjustment of income tax by the employer in December']
      ],
      pitfalls: [
        'Planning your budget on gross pay.',
        'Forgetting that resident tax starts in your second year and lowers net pay.',
        'Assuming the example rates are the rates for your insurer or city.'
      ],
      uses: [
        'Estimating net pay before you accept an offer.',
        'Checking each 控除 line and asking HR when something looks wrong.'
      ],
      interview: [
        { q: 'Why does net pay often drop in June of your second year?', a: 'Resident tax is charged on the previous year’s income and collected from June, so it starts once you have a full year of income in Japan.' }
      ]
    }
  });
})();
