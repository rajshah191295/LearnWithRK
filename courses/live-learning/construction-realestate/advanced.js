/* Construction & Real Estate track: Advanced lessons (level 'adv'): the rules that shape a building (zoning,
 * permits, inspections, licences, safety and working hours, with Japan as the example), a priced risk register
 * with contingency, and choosing digital and AI use cases with a business case and human review.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (shared) + advanced.css (every class and id starts with crx-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  /* f('Text {0} and {1}', x, y): one translatable sentence with numbers slotted in */
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var my = function (n, d) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n), d) + 'M'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="crx-li' + (c ? ' crx-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is crx-a-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'crx-a-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral crx-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 1. Permits, inspections and the rules of the site ======================= */
  /* A simplified Japan example: Aoba Estate plans an office on a 1,000 m² site. Real floor-area rules have exclusions and road-width limits. */
  var Z_SITE = 1000, Z_FAR = 400, Z_COV = 80, Z_PLATE = 400;
  var Z_MAXF = Z_SITE * Z_FAR / 100, Z_MAXFP = Z_SITE * Z_COV / 100;
  var Z_WANT = 11, Z_OK = Z_MAXF / Z_PLATE, Z_OVER = Z_WANT * Z_PLATE - Z_MAXF;
  var Z_DAYS = 480, Z_W6 = Z_DAYS / 6, Z_W5 = Z_DAYS / 5, Z_ADD = Z_W5 - Z_W6;
  if (Z_MAXF !== 4000 || Z_MAXFP !== 800 || Z_OK !== 10 || Z_OVER !== 400 || Z_PLATE > Z_MAXFP || Z_W6 !== 80 || Z_W5 !== 96 || Z_ADD !== 16) throw new Error('cr-permits: data drifted');
  var N1 = notes('cr-permits', [
    ['h', '# Zoning first (a simplified Japan example)'],
    ['zone', 'Zoning (用途地域) sets the allowed use and the size limits'],
    ['far', f('Floor area ratio (容積率) {0}% → at most {1} m² on a {2} m² site', Z_FAR, num(Z_MAXF), num(Z_SITE))],
    ['cov', f('Building coverage (建ぺい率) {0}% → footprint at most {1} m²', Z_COV, num(Z_MAXFP))],
    ['chk', f('{0} floors × {1} m² = {2} m² → too big; {3} floors fit', Z_WANT, Z_PLATE, num(Z_WANT * Z_PLATE), Z_OK)],
    ['b1', ''],
    ['h2', '# The permit path'],
    ['conf', 'Building confirmation (建築確認) before work starts'],
    ['insp', 'Interim inspection (some buildings) and completion inspection'],
    ['cert', 'Inspection certificate (検査済証): proof it matches the plans'],
    ['b2', ''],
    ['h3', '# Who may build, and how'],
    ['lic', 'Construction Business Act (建設業法): a licence for all but minor work'],
    ['safe', 'Industrial Safety and Health Act: the main contractor coordinates site safety'],
    ['ot', 'Since April 2024: legal overtime caps also apply to construction'],
    ['wk', f('{0} working days: 6-day weeks → {1} weeks · 5-day weeks → {2} weeks', Z_DAYS, Z_W6, Z_W5)]
  ]);
  var kz = kit('z');
  var Z_FX = 440, Z_FW = 180, Z_FH = 22, Z_FY0 = 352;
  var zFy = function (k) { return Z_FY0 - k * (Z_FH + 3); };
  var Z_FLOORS = (function () { var r = []; for (var k = 0; k < Z_WANT; k++) r.push('f' + k); return r; })();
  var Z_F10 = Z_FLOORS.slice(0, Z_OK).join(' '), Z_F11 = Z_FLOORS.join(' ');
  var Z_PATH = [['📐', 'Design + zoning check'], ['📝', 'Building confirmation (建築確認)'], ['🏗️', 'Start on site'],
    ['🔍', 'Interim inspection'], ['✅', 'Completion inspection'], ['📄', 'Certificate (検査済証)']];
  var Z_PX = [10, 141, 272, 403, 534, 665];
  var Z_PN = 'p0 p1 p2 p3 p4 p5';
  var zFloors = function (a, n, red) {
    Z_FLOORS.forEach(function (k, j) { kz.tone(a, k, j >= Z_OK && red ? 'red' : 'blue'); });
  };
  var Z_CH = 'site far cap capl';
  S.push({
    level: 'adv', id: 'cr-permits', title: 'Permits, Inspections and Site Rules', pillar: 'Regulation', file: 'permits.md',
    tag: 'Zoning limits <b>what and how much</b> you may build; permits and inspections prove it was <b>built as approved</b>.',
    code: N1.code,
    html: svg(kz.wire('capw', 'M ' + (Z_FX - 20) + ' ' + (zFy(Z_OK - 1) - 4) + ' L ' + (Z_FX + Z_FW + 20) + ' ' + (zFy(Z_OK - 1) - 4), { cls: 'crx-wr crx-dash crx-thick', marker: 'none' }) +
        kz.wire('gnd', 'M ' + (Z_FX - 30) + ' ' + (Z_FY0 + Z_FH + 2) + ' L ' + (Z_FX + Z_FW + 30) + ' ' + (Z_FY0 + Z_FH + 2), { cls: 'crx-ax', marker: 'none' }) +
        [0, 1, 2, 3, 4].map(function (k) { return kz.wire('g' + k, 'M ' + (Z_PX[k] + 124) + ' 82 L ' + (Z_PX[k + 1] + 2) + ' 82', {}); }).join('')) +
      kz.box('site', 20, 40, hd(f('Site: {0} m², commercial zone', num(Z_SITE))) + fld('Allowed use', 'Offices, shops') +
        fld('Floor area ratio (容積率)', Z_FAR + '%') + fld('Building coverage (建ぺい率)', Z_COV + '%'), { w: 380, cls: 'card blue crx-card' }) +
      kz.box('far', 20, 196, hd('What that allows') + fld('Total floor area', f('{0} × {1}% = <b>{2} m²</b>', num(Z_SITE), Z_FAR, num(Z_MAXF))) +
        fld('Footprint', f('{0} × {1}% = <b>{2} m²</b>', num(Z_SITE), Z_COV, num(Z_MAXFP))), { w: 380, cls: 'card green crx-card' }) +
      kz.box('want', 20, 196, hd('The owner’s first design') + fld('Floors', f('{0} × {1} m²', Z_WANT, Z_PLATE)) + fld('Total floor area', f('<b>{0} m²</b>', num(Z_WANT * Z_PLATE))) +
        li(f('Over the limit by <b>{0} m²</b>: the permit would be refused.', Z_OVER), 'bad'), { w: 380, cls: 'card red crx-card' }) +
      kz.box('fix', 20, 196, hd('Redesigned') + fld('Floors', f('{0} × {1} m²', Z_OK, Z_PLATE)) + fld('Total floor area', f('<b>{0} m²</b>', num(Z_OK * Z_PLATE))) +
        li('Fits the limit. Now the design can go for confirmation.', 'ok'), { w: 380, cls: 'card green crx-card' }) +
      Z_FLOORS.map(function (k, j) { return kz.box(k, Z_FX, zFy(j), '', { w: Z_FW, h: Z_FH, cls: 'crx-seg blue' }); }).join('') +
      kz.box('cap', Z_FX + Z_FW + 26, zFy(Z_OK - 1) - 14, f('Limit {0} m²', num(Z_MAXF)), { w: 130, cls: 'crx-ax' }) +
      kz.box('capl', Z_FX, Z_FY0 + Z_FH + 8, f('Floor plate {0} m²', Z_PLATE), { w: Z_FW, cls: 'crx-ax crx-c' }) +
      Z_PATH.map(function (p, k) {
        return kz.box('p' + k, Z_PX[k], 40, '<span class="crx-ico">' + p[0] + '</span><b>' + p[1] + '</b>', { w: 124, h: 86, cls: 'crx-node gray crx-a-pn' });
      }).join('') +
      kz.box('cfc', 20, 150, hd('Building confirmation (建築確認)') +
        li('Before work starts, the plans are checked against the building rules by the local authority or a designated private inspection body.') +
        li('Big changes to the design later need a new approval, so the design must be settled first.'), { w: 760, cls: 'card blue crx-card' }) +
      kz.box('ins', 20, 150, hd('Inspections on site') +
        li('<b>Interim inspection</b> (中間検査): required for some buildings at a set stage, before the work is covered up.') +
        li('<b>Completion inspection</b> (完了検査): the finished building is checked against the approved plans.') +
        li('Pass → the <b>inspection certificate</b> (検査済証) is issued.', 'ok'), { w: 760, cls: 'card green crx-card' }) +
      kz.box('why', 20, 150, hd('Why the certificate matters for years') +
        li('Buyers, lenders and tenants ask for it: it shows the building matched its approved plans.') +
        li('Some older buildings never received one. That can make a loan, a sale or a change of use much harder.', 'bad'), { w: 760, cls: 'card amber crx-card' }) +
      kz.box('lic', 20, 150, hd('Construction Business Act (建設業法)') +
        li('Firms need a <b>licence</b> for all but minor construction work.') +
        li('It also sets rules on contracts and on how main contractors treat subcontractors.'), { w: 370, cls: 'card purple crx-card' }) +
      kz.box('saf', 410, 150, hd('Industrial Safety and Health Act') +
        li('Many firms work on one site, so the <b>main contractor coordinates safety</b> for all of them.') +
        li('Daily briefings, safety patrols and checks of scaffolds, openings and cranes.'), { w: 370, cls: 'card red crx-card' }) +
      kz.box('otc', 20, 150, hd('Working hours since April 2024') +
        li('Legal caps on overtime now apply to construction as well, after a grace period.') +
        li('More sites close two days a week. The same work takes <b>more calendar weeks</b>.'), { w: 360, cls: 'card amber crx-card' }) +
      kz.box('w6l', 400, 166, '6-day weeks', { w: 100, cls: 'crx-cap crx-r' }) +
      kz.box('w6', 510, 162, f('{0} weeks', Z_W6), { w: Math.round(Z_W6 * 2.8), h: 30, cls: 'crx-seg gray' }) +
      kz.box('w5l', 400, 214, '5-day weeks', { w: 100, cls: 'crx-cap crx-r' }) +
      kz.box('w5', 510, 210, f('{0} weeks', Z_W5), { w: Math.round(Z_W5 * 2.8), h: 30, cls: 'crx-seg amber' }) +
      kz.box('wadd', 400, 262, f('Same {0} working days: <b>+{1} weeks</b>. Plan it into the bid and the opening date.', Z_DAYS, Z_ADD), { w: 380, cls: 'crx-tag amber' }) +
      kz.moral('Fit the rules on paper first; prove it on site; plan for real hours'),
    steps: [
      { line: N1.at('h', 'zone'), say: f('Before any drawing, check the <b>zoning</b> (用途地域). Aoba Estate’s {0} m² site is in a commercial zone that allows offices.', num(Z_SITE)), run: function (a) {
        kz.paint(a, 'site'); kz.wires(a, ''); zFloors(a, 0, false);
      }, wait: 3600 },
      { line: N1.at('far', 'cov'), say: f('The zone limits size: a <b>floor area ratio</b> of {0}% allows {1} m² in total, and <b>coverage</b> of {2}% allows an {3} m² footprint.', Z_FAR, num(Z_MAXF), Z_COV, num(Z_MAXFP)), run: function (a) {
        kz.paint(a, Z_CH + ' ' + Z_F10); kz.wires(a, 'capw gnd'); zFloors(a, Z_OK, false);
      }, wait: 4200 },
      { line: N1.at('chk'), say: f('The owner’s first design has {0} floors of {1} m²: {2} m². That is <b>{3} m² over</b> the limit, so it would be refused.', Z_WANT, Z_PLATE, num(Z_WANT * Z_PLATE), Z_OVER), run: function (a) {
        kz.paint(a, 'site want cap capl ' + Z_F11); kz.wires(a, 'capw gnd'); zFloors(a, Z_WANT, true); a.flash(kz.id('f10'));
      }, wait: 4000 },
      { line: N1.at('chk'), say: f('The architect removes a floor: {0} × {1} m² = {2} m². It <b>fits</b>, and only now is the design ready for approval.', Z_OK, Z_PLATE, num(Z_MAXF)), run: function (a) {
        kz.paint(a, 'site fix cap capl ' + Z_F10); kz.wires(a, 'capw gnd'); zFloors(a, Z_OK, false);
      }, wait: 3800 },
      { line: N1.at('h2', 'conf'), say: 'Before work starts, the plans need <b>building confirmation</b> (建築確認) from the local authority or a designated private inspection body.', run: function (a) {
        kz.paint(a, Z_PN + ' cfc'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p0 p1', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4200 },
      { line: N1.at('insp'), say: 'On site, some buildings need an <b>interim inspection</b>. Every building gets a <b>completion inspection</b> against the approved plans.', run: function (a) {
        kz.paint(a, Z_PN + ' ins'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p3 p4 p5', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4200 },
      { line: N1.at('cert'), say: 'The <b>inspection certificate</b> (検査済証) stays important for decades: buyers, lenders and tenants ask for it.', run: function (a) {
        kz.paint(a, Z_PN + ' why'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p5', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4000 },
      { line: N1.at('h3', 'lic', 'safe'), say: 'Builders need a <b>licence</b> under the Construction Business Act, and the main contractor <b>coordinates safety</b> for every firm on site.', run: function (a) {
        kz.paint(a, Z_PN + ' lic saf'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p2', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4200 },
      { line: N1.at('ot', 'wk'), say: f('Since April 2024, overtime caps apply to construction too. With 5-day weeks, {0} working days take <b>{1} weeks instead of {2}</b>.', Z_DAYS, Z_W5, Z_W6), run: function (a) {
        kz.paint(a, 'otc w6l w6 w5l w5 wadd'); kz.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('chk', 'cert', 'wk'), say: 'Rules are design inputs, not paperwork at the end: <b>fit them on paper</b>, prove them on site, and plan for real working hours.', run: function (a) {
        kz.paint(a, Z_CH + ' fix ' + Z_F10 + ' moral'); kz.wires(a, 'capw gnd'); zFloors(a, Z_OK, false);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. A priced risk register ======================= */
  /* Kitamura Construction, the ¥2,400M Aoba Square contract. Probability in %, impact in ¥ millions. */
  var K_SUM = 2400;
  var K_R = [['Ground worse than the survey', 20, 150, 'Owner'], ['Steel price rise', 40, 60, 'GC'], ['Late design change', 25, 80, 'Owner'],
    ['Labour shortage delay', 30, 50, 'GC'], ['Subcontractor goes bust', 10, 110, 'GC']];
  var K_MIT = [[0, 6, 5, 'Extra boreholes before the price is fixed'], [1, 10, 4, 'Lock the steel price with the supplier']];   /* [risk, new P, cost, action] */
  var kEv = function (p, i) { return p * i / 100; };
  var kP = function (stage) {
    return K_R.map(function (r, k) {
      var p = r[1];
      K_MIT.forEach(function (m, j) { if (m[0] === k && stage >= 2 + j) p = m[1]; });
      return p;
    });
  };
  var kTot = function (stage) { return sum(K_R.map(function (r, k) { return kEv(kP(stage)[k], r[2]); })); };
  var K_E0 = kTot(1), K_E3 = kTot(3), K_MC = sum(K_MIT.map(function (m) { return m[2]; })), K_NEW = K_E3 + K_MC;
  var kPct = function (v) { return (100 * v / K_SUM).toFixed(1); };
  var K_LOAN = 2800, K_DR = 1, K_INT = K_LOAN * K_DR / 100, K_NOI = 240, K_CAP0 = 4.8, K_CAP1 = 5.0;
  var kVal = function (cap) { return Math.round(K_NOI / (cap / 100)); };
  if (K_E0 !== 100 || K_E3 !== 61 || K_MC !== 9 || K_NEW !== 70 || kPct(K_E0) !== '4.2' || kPct(K_NEW) !== '2.9' || K_INT !== 28 ||
      kVal(K_CAP0) !== 5000 || kVal(K_CAP1) !== 4800) throw new Error('cr-risk-register: data drifted');
  var N2 = notes('cr-risk-register', [
    ['h', '# A risk register'],
    ['what', 'Each line: cause → event → effect on cost or time'],
    ['own', 'Every risk has one owner, set by the contract'],
    ['b1', ''],
    ['h2', '# Price the risks'],
    ['ev', 'Expected cost = probability × impact'],
    ['map', 'Plot them; act first on the biggest expected costs'],
    ['tot', f('Total expected {0} = {1}% of {2} → contingency', my(K_E0), kPct(K_E0), my(K_SUM))],
    ['b2', ''],
    ['h3', '# Act on the big ones'],
    ['m0', f('Boreholes {0}: ground risk {1}% → {2}%', my(K_MIT[0][2]), K_R[0][1], K_MIT[0][1])],
    ['m1', f('Lock steel price {0}: {1}% → {2}%', my(K_MIT[1][2]), K_R[1][1], K_MIT[1][1])],
    ['new', f('After: {0} + actions {1} = {2} ({3}%)', my(K_E3), my(K_MC), my(K_NEW), kPct(K_NEW))],
    ['b3', ''],
    ['h4', '# The owner’s risks'],
    ['rate', f('Loan {0}: +{1} pt interest = {2} a year', my(K_LOAN), K_DR, my(K_INT))],
    ['capr', f('Cap rate {0}% → {1}%: value {2} → {3}', K_CAP0, K_CAP1.toFixed(1), my(kVal(K_CAP0)), my(kVal(K_CAP1)))]
  ]);
  var kk = kit('k');
  var KX = function (p) { return 500 + p * 5.6; }, KY = function (i) { return Math.round(330 - i * 1.6); };
  var kTbl = function (stage) {
    var ps = kP(stage);
    var rows = K_R.map(function (r, k) {
      var cut = ps[k] !== r[1];
      return '<tr class="' + (cut ? 'crx-ok' : '') + '"><td>' + (k + 1) + '. ' + r[0] + '</td>' +
        (stage ? '<td class="crx-n">' + ps[k] + '%</td><td class="crx-n">' + my(r[2]) + '</td><td class="crx-n">' + my(kEv(ps[k], r[2]), kEv(ps[k], r[2]) % 1 ? 1 : 0) + '</td><td>' + r[3] + '</td>' : '') + '</tr>';
    }).join('');
    var tot = stage ? '<tr class="crx-sum"><td>Expected total</td><td></td><td></td><td class="crx-n">' + my(kTot(stage)) + '</td><td></td></tr>' : '';
    return '<table class="crx-tbl"><tr><th>Risk</th>' + (stage ? '<th>P</th><th>Impact</th><th>Expected</th><th>Owner</th>' : '') + '</tr>' + rows + tot + '</table>';
  };
  var kDots = function (a, stage) {
    var ps = kP(stage);
    K_R.forEach(function (r, k) { a.move(kk.id('d' + k), KX(ps[k]) - 12, KY(r[2]) - 12); kk.tone(a, 'd' + k, ps[k] !== r[1] ? 'green' : (kEv(ps[k], r[2]) > 20 ? 'red' : 'amber')); });
  };
  var K_DK = 'd0 d1 d2 d3 d4', K_CH = 'xl yl ' + K_DK;
  S.push({
    level: 'adv', id: 'cr-risk-register', title: 'A Priced Risk Register', pillar: 'Risk', file: 'risk-register.md',
    tag: 'Give every risk a <b>probability, an impact and an owner</b>, price the contingency, then spend money where it removes the most risk.',
    code: N2.code,
    html: svg(kk.wire('ax', 'M 500 50 L 500 330 L 790 330', { cls: 'crx-ax', marker: 'none' })) +
      kk.box('tbl', 20, 40, kTbl(0), { w: 460, cls: 'card gray crx-card' }) +
      K_R.map(function (r, k) { return kk.box('d' + k, KX(r[1]) - 12, KY(r[2]) - 12, String(k + 1), { w: 24, h: 24, cls: 'crx-dot crx-a-dot amber' }); }).join('') +
      kk.box('xl', 560, 336, 'Probability →', { w: 180, cls: 'crx-ax crx-c' }) +
      kk.box('yl', 506, 36, '↑ Impact (¥M)', { w: 160, cls: 'crx-ax' }) +
      kk.box('what', 20, 290, li('A risk is an <b>uncertain event</b>: “if the ground is softer than surveyed, piles must go deeper, costing up to ¥150M”.'), { w: 460, cls: 'crx-card' }) +
      kk.box('tot', 20, 300, f('Expected total <b>{0}</b> = <b>{1}%</b> of the {2} contract → the contingency', my(K_E0), kPct(K_E0), my(K_SUM)), { w: 460, cls: 'crx-tag purple' }) +
      kk.box('m0', 20, 300, f('{0}: <b>{1}</b>, ground risk {2}% → <b>{3}%</b>', K_MIT[0][3], my(K_MIT[0][2]), K_R[0][1], K_MIT[0][1]), { w: 460, cls: 'crx-tag green' }) +
      kk.box('m1', 20, 300, f('{0}: <b>{1}</b>, {2}% → <b>{3}%</b>', K_MIT[1][3], my(K_MIT[1][2]), K_R[1][1], K_MIT[1][1]), { w: 460, cls: 'crx-tag green' }) +
      kk.box('new', 20, 300, f('Expected {0} + actions {1} = <b>{2}</b> ({3}%): <b>{4}</b> less', my(K_E3), my(K_MC), my(K_NEW), kPct(K_NEW), my(K_E0 - K_NEW)), { w: 460, cls: 'crx-tag green' }) +
      kk.box('own', 20, 40, hd('The owner’s side carries other risks') +
        fld(f('Loan {0}, rate +{1} pt', my(K_LOAN), K_DR), f('+{0} a year', my(K_INT))) +
        fld(f('Cap rate {0}% → {1}%', K_CAP0, K_CAP1.toFixed(1)), f('{0} → {1}', my(kVal(K_CAP0)), my(kVal(K_CAP1)))) +
        li('Interest rates and market yields can erase a development profit even when the build goes perfectly.', 'bad') +
        li('Tools: fixed-rate or hedged loans, pre-letting space before completion, a lower loan-to-value.'), { w: 760, cls: 'card blue crx-card' }) +
      kk.moral('A register is a to-do list, not a report: price it, own it, act early'),
    steps: [
      { line: N2.at('h', 'what'), say: 'A <b>risk register</b> lists what might go wrong. Each line names a cause, the event and its effect on cost or time.', run: function (a) {
        kk.paint(a, 'tbl what'); kk.wires(a, ''); a.text(kk.id('tbl'), kTbl(0)); kDots(a, 1);
      }, wait: 3800 },
      { line: N2.at('own', 'h2', 'ev'), say: 'Give each risk a <b>probability</b>, an <b>impact</b> and an <b>owner</b>. Probability × impact is the expected cost.', run: function (a) {
        kk.paint(a, 'tbl'); kk.wires(a, ''); a.text(kk.id('tbl'), kTbl(1)); kDots(a, 1);
      }, wait: 4200 },
      { line: N2.at('map'), say: f('Plot them. The red dots have the biggest expected cost: ground <b>{0}</b> and steel <b>{1}</b>. Act on those first.', my(kEv(K_R[0][1], K_R[0][2])), my(kEv(K_R[1][1], K_R[1][2]))), run: function (a) {
        kk.paint(a, 'tbl ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(1)); kDots(a, 1);
      }, wait: 4000 },
      { line: N2.at('tot'), say: f('The expected costs add up to <b>{0}</b>, {1}% of the contract. That is a reasoned <b>contingency</b>, not a guess.', my(K_E0), kPct(K_E0)), run: function (a) {
        kk.paint(a, 'tbl tot ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(1)); kDots(a, 1);
      }, wait: 4000 },
      { line: N2.at('h3', 'm0'), say: f('Spend {0} on <b>extra boreholes</b> before the price is fixed. The ground risk drops from {1}% to {2}%.', my(K_MIT[0][2]), K_R[0][1], K_MIT[0][1]), run: function (a) {
        kk.paint(a, 'tbl m0 ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(2)); kDots(a, 2);
      }, wait: 4000 },
      { line: N2.at('m1'), say: f('Pay {0} to <b>lock the steel price</b> with the supplier. That risk falls from {1}% to {2}%.', my(K_MIT[1][2]), K_R[1][1], K_MIT[1][1]), run: function (a) {
        kk.paint(a, 'tbl m1 ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(3)); kDots(a, 3);
      }, wait: 4000 },
      { line: N2.at('new'), say: f('Now the expected cost is {0}, plus {1} for the actions: <b>{2}</b>. Spending {1} removed {3} of expected cost.', my(K_E3), my(K_MC), my(K_NEW), my(K_E0 - K_E3)), run: function (a) {
        kk.paint(a, 'tbl new ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(3)); kDots(a, 3);
      }, wait: 4200 },
      { line: N2.at('h4', 'rate', 'capr'), say: f('The owner has other risks: +{0} pt on the loan costs {1} a year, and a cap rate of {2}% cuts the value to <b>{3}</b>.', K_DR, my(K_INT), K_CAP1.toFixed(1), my(kVal(K_CAP1))), run: function (a) {
        kk.paint(a, 'own'); kk.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('own', 'new'), say: 'Review the register <b>every month</b>: close old risks, add new ones, and check each action has an owner and a date.', run: function (a) {
        kk.paint(a, 'tbl new moral ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(3)); kDots(a, 3);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Digital and AI use cases ======================= */
  /* Use cases scored 1–5 for value and feasibility (data, process, risk). Business case: Minato Property Services, a fictional PM firm. */
  var U_UC = [['🚁', 'Drone and 360° photo progress tracking', 'Build', 3, 4], ['🦺', 'Camera AI for site safety', 'Build', 5, 2],
    ['📑', 'AI lease abstraction', 'Operate', 4, 4], ['🛠️', 'Predictive maintenance (HVAC, lifts)', 'Operate', 4, 2],
    ['🧩', 'Generative layout options', 'Design', 2, 3], ['🏷️', 'Automated valuation model', 'Transact', 2, 2]];
  var uQ = function (r) { return r[3] >= 3 && r[4] >= 3 ? 'win' : r[3] >= 3 ? 'bet' : 'later'; };
  var U_LEASES = 1200, U_H0 = 3, U_H1 = 1, U_RATE = 5000;
  var U_HS = U_LEASES * (U_H0 - U_H1), U_SAVE = U_HS * U_RATE / 1e6, U_SET = 8, U_RUN = 3, U_NET = U_SAVE - U_RUN;
  var U_PB = Math.round(12 * U_SET / U_NET);
  if (U_UC.filter(function (r) { return uQ(r) === 'win'; }).length !== 2 || U_HS !== 2400 || U_SAVE !== 12 || U_NET !== 9 || U_PB !== 11) throw new Error('cr-digital-ai: data drifted');
  var N3 = notes('cr-digital-ai', [
    ['h', '# Use cases along the chain'],
    ['list', 'Design · build · operate · transact: six candidates'],
    ['score', 'Score each 1–5: value, and feasibility (data, process, risk)'],
    ['quad', 'Quick wins first · big bets need data work · park the rest'],
    ['b1', ''],
    ['h2', '# Business case: AI lease abstraction'],
    ['man', f('Today: {0} leases a year × {1} h by hand = {2} h', num(U_LEASES), U_H0, num(U_LEASES * U_H0))],
    ['ai', f('AI draft + human check: {0} h each → {1} h saved = {2}', U_H1, num(U_HS), my(U_SAVE))],
    ['pay', f('Cost {0} set-up + {1} a year → net {2} a year, payback ~{3} months', my(U_SET), my(U_RUN), my(U_NET), U_PB)],
    ['b2', ''],
    ['h3', '# Make it safe'],
    ['loop', 'A person checks every field against the source page'],
    ['ctl', 'Measure accuracy, protect personal data, keep an exit from the vendor']
  ]);
  var ku = kit('u');
  var UX = function (v) { return Math.round(60 + (v - 0.5) * 80); }, UY = function (v) { return Math.round(340 - (v - 0.5) * 60); };
  var U_GX = [20, 275, 530], U_GY = [40, 160];
  var U_CARDS = U_UC.map(function (u, k) { return 'c' + k; }).join(' ');
  var U_DOTS = U_UC.map(function (u, k) { return 'd' + k; }).join(' ');
  var uLeg = function (hi) {
    return hd('Use cases') + U_UC.map(function (u, k) {
      var q = uQ(u);
      return li('<b>' + (k + 1) + '.</b> ' + u[1], hi && q === 'win' ? 'ok' : '');
    }).join('');
  };
  var U_FLOW = [['📄', 'Scanned lease'], ['🤖', 'AI draft of key terms'], ['🧑‍💼', 'Person checks each field'], ['🗄️', 'PM system']];
  var U_FX = [20, 215, 410, 605];
  S.push({
    level: 'adv', id: 'cr-digital-ai', title: 'Digital and AI Use Cases', pillar: 'Digital & AI', file: 'digital-ai.md',
    tag: 'Pick use cases by <b>value and feasibility</b>, prove one with a business case, and keep a <b>person checking</b> the output.',
    code: N3.code,
    html: svg(ku.wire('ax', 'M 60 40 L 60 340 L 460 340', { cls: 'crx-ax', marker: 'none' }) +
        [0, 1, 2].map(function (k) { return ku.wire('fw' + k, 'M ' + (U_FX[k] + 176) + ' 84 L ' + (U_FX[k + 1] - 4) + ' 84', {}); }).join('')) +
      U_UC.map(function (u, k) {
        return ku.box('c' + k, U_GX[k % 3], U_GY[Math.floor(k / 3)], '<span class="crx-ico">' + u[0] + '</span><b>' + u[1] + '</b><small>' + u[2] + '</small>', { w: 250, h: 104, cls: 'crx-node blue' });
      }).join('') +
      ku.box('z0', UX(2.5), 40, '<span class="crx-zl">Quick wins</span>', { w: 460 - UX(2.5), h: UY(2.5) - 40, cls: 'crx-zone green' }) +
      ku.box('z1', 60, 40, '<span class="crx-zl">Big bets</span>', { w: UX(2.5) - 60, h: UY(2.5) - 40, cls: 'crx-zone amber' }) +
      ku.box('z2', 60, UY(2.5), '<span class="crx-zl">Later</span>', { w: 400, h: 340 - UY(2.5), cls: 'crx-zone gray' }) +
      U_UC.map(function (u, k) { return ku.box('d' + k, UX(u[4]) - 13, UY(u[3]) - 13, String(k + 1), { w: 26, h: 26, cls: 'crx-dot crx-a-dot blue' }); }).join('') +
      ku.box('xl', 160, 348, 'Feasibility →', { w: 200, cls: 'crx-ax crx-c' }) +
      ku.box('yl', 66, 22, '↑ Value', { w: 120, cls: 'crx-ax' }) +
      ku.box('leg', 490, 40, uLeg(false), { w: 290, cls: 'card gray crx-card' }) +
      ku.box('man', 20, 40, hd('Today, by hand') + fld('Leases a year', num(U_LEASES)) + fld('Hours per lease', U_H0) +
        fld('Hours a year', num(U_LEASES * U_H0)) + li('Staff read each lease to find rent, dates, rent-free months, break options and renewal terms.'), { w: 370, cls: 'card gray crx-card' }) +
      ku.box('ai', 410, 40, hd('AI draft + human check') + fld('Hours per lease', U_H1) + fld('Hours a year', num(U_LEASES * U_H1)) +
        fld('Hours saved', num(U_HS)) + fld(f('Value at ¥{0} an hour', num(U_RATE)), my(U_SAVE)), { w: 370, cls: 'card green crx-card' }) +
      ku.box('pay', 20, 290, f('Set-up {0} + running {1} a year → net <b>{2} a year</b>, payback about <b>{3} months</b>', my(U_SET), my(U_RUN), my(U_NET), U_PB), { w: 760, cls: 'crx-tag green' }) +
      U_FLOW.map(function (s, k) { return ku.box('f' + k, U_FX[k], 44, '<span class="crx-ico">' + s[0] + '</span><b>' + s[1] + '</b>', { w: 176, h: 80, cls: 'crx-node ' + (k === 2 ? 'amber' : 'blue') }); }).join('') +
      ku.box('loop', 20, 150, hd('Why a person stays in the loop') +
        li('The model can misread a clause, such as a rent-free period or a break date. One wrong field can cost more than the whole saving.', 'bad') +
        li('Each extracted field links to its <b>source page</b>, so the checker confirms it in seconds.', 'ok'), { w: 760, cls: 'card amber crx-card' }) +
      ku.box('ctl', 20, 150, hd('Controls and KPIs') +
        li('Field accuracy after review, checked on a monthly sample; hours per lease; share of fields corrected.') +
        li('Leases hold <b>personal data</b>: follow the privacy rules, limit access, and check where the vendor stores data.') +
        li('Keep the data in your own system, so you can change vendor later.'), { w: 760, cls: 'card purple crx-card' }) +
      ku.moral('Start where the data exists, and let a person check the output'),
    steps: [
      { line: N3.at('h', 'list'), say: 'Six candidate <b>digital and AI use cases</b>, across the chain from design and build to operating and selling buildings.', run: function (a) {
        ku.paint(a, U_CARDS); ku.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('score'), say: 'Score each one for <b>value</b> and <b>feasibility</b>: is the data there, does the process exist, how bad is a mistake?', run: function (a) {
        ku.paint(a, 'xl yl leg ' + U_DOTS); ku.wires(a, 'ax'); a.text(ku.id('leg'), uLeg(false));
      }, wait: 4000 },
      { line: N3.at('quad'), say: 'Two are <b>quick wins</b>: progress photos and lease abstraction. Safety cameras and predictive maintenance are <b>big bets</b> that need data first.', run: function (a) {
        ku.paint(a, 'z0 z1 z2 xl yl leg ' + U_DOTS); ku.wires(a, 'ax'); a.text(ku.id('leg'), uLeg(true));
      }, wait: 4400 },
      { line: N3.at('h2', 'man'), say: f('Take <b>lease abstraction</b> at a property manager: {0} leases a year, {1} hours each by hand, {2} hours in total.', num(U_LEASES), U_H0, num(U_LEASES * U_H0)), run: function (a) {
        ku.paint(a, 'man'); ku.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('ai'), say: f('AI drafts the key terms and a person checks them: {0} hour each. That saves {1} hours, worth <b>{2}</b> a year.', U_H1, num(U_HS), my(U_SAVE)), run: function (a) {
        ku.paint(a, 'man ai'); ku.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('pay'), say: f('Subtract the costs: {0} to set up and {1} a year to run. Net <b>{2} a year</b>, paid back in about {3} months.', my(U_SET), my(U_RUN), my(U_NET), U_PB), run: function (a) {
        ku.paint(a, 'man ai pay'); ku.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('h3', 'loop'), say: 'Design the workflow with a <b>person in the loop</b>: every field links to its source page, and nothing enters the PM system unchecked.', run: function (a) {
        ku.paint(a, 'f0 f1 f2 f3 loop'); ku.wires(a, 'fw0 fw1 fw2'); ku.mark(a, 'f0 f1 f2 f3', 'f2', 'crx-on');
        a.send(ku.id('f1'), ku.id('f2'), 'Draft'); a.later(700, function () { a.send(ku.id('f2'), ku.id('f3'), '✓', 'ok'); });
      }, wait: 4400 },
      { line: N3.at('ctl'), say: 'Then run it like any system: <b>measure accuracy</b>, protect the personal data in leases, and keep your data so you can change vendor.', run: function (a) {
        ku.paint(a, 'f0 f1 f2 f3 ctl'); ku.wires(a, 'fw0 fw1 fw2'); ku.mark(a, 'f0 f1 f2 f3', '', 'crx-on');
      }, wait: 4200 },
      { line: N3.at('quad', 'pay', 'loop'), say: 'Good AI projects start <b>where the data already exists</b>, show a payback in money, and keep a person responsible for the result.', run: function (a) {
        ku.paint(a, 'z0 z1 z2 xl yl leg moral ' + U_DOTS); ku.wires(a, 'ax'); a.text(ku.id('leg'), uLeg(true));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-permits': {
      facts: [
        ['Zoning (用途地域)', 'Japan’s land-use zones; each sets allowed uses and limits such as floor area ratio and coverage.'],
        ['Floor area ratio (容積率)', 'Total floor area ÷ site area. In Japan it can also be limited by the width of the road in front.'],
        ['Building coverage (建ぺい率)', 'Building footprint ÷ site area.'],
        ['Building confirmation (建築確認)', 'Check of the plans against the Building Standards Act before construction starts.'],
        ['Inspection certificate (検査済証)', 'Issued after the completion inspection is passed.'],
        ['Construction Business Act (建設業法)', 'Licensing of construction firms and rules on construction contracts.']
      ],
      pitfalls: [
        'Designing first and checking zoning later, then losing floors or months in redesign.',
        'Assuming the floor area ratio alone sets the size: height limits, shadow rules and road width can cut it further.',
        'Ignoring the 2024 working-hour rules in schedules and bids, so the opening date slips.',
        'Buying an older building without asking for its inspection certificate.'
      ],
      uses: [
        'Developers run a zoning “volume check” before they bid for land.',
        'Lenders and buyers ask for the confirmation and inspection certificates in due diligence.',
        'Contractors plan schedules around legal working hours and site closures.'
      ],
      interview: [
        { q: 'A 1,000 m² site has a floor area ratio of 400%. How much floor area can you build?', a: 'Up to 4,000 m², before other limits such as road width, height or shadow rules, and depending on what counts as floor area.' },
        { q: 'Why does the inspection certificate matter when you buy a building?', a: 'It shows the building passed its completion inspection against the approved plans. Without it, loans, sales and changes of use can become much harder.' }
      ]
    },
    'cr-risk-register': {
      facts: [
        ['Risk register', 'A living list of risks with cause, effect, probability, impact, owner, actions and status.'],
        ['Expected value', 'Probability × impact; a simple way to rank risks and size contingency.'],
        ['Contingency', 'Money and time held back for known risks; spent only through a clear process.'],
        ['Risk owner', 'The one party responsible for watching a risk and acting on it, usually the one best able to control it.'],
        ['Mitigation', 'An action that lowers probability or impact, such as surveys, fixed-price purchasing or early design checks.'],
        ['Loan-to-value (LTV)', 'Loan ÷ property value; lenders set limits, and a falling value can break them.']
      ],
      pitfalls: [
        'A register written once for the bid and never updated.',
        'Risks without owners, or every risk given to the party least able to control it.',
        'Spending the contingency on scope changes instead of the risks it was priced for.',
        'Looking only at construction risk while interest rates and yields move the owner’s result more.'
      ],
      uses: [
        'Bid reviews: price the contingency from the register, not as a flat percentage.',
        'Monthly project meetings: review top risks, actions and owners.',
        'Developers stress-test returns for interest rate and cap rate changes before committing.'
      ],
      interview: [
        { q: 'A risk has a 25% chance and an ¥80M impact. What is its expected cost?', a: '¥20M. Summing expected costs across the register gives a reasoned contingency, though one big event can still exceed it.' },
        { q: 'Who should own the ground-condition risk?', a: 'It depends on the contract, but often the owner, who controls the site investigation before the price is fixed. Giving it to the contractor usually means a higher price.' }
      ]
    },
    'cr-digital-ai': {
      facts: [
        ['Reality capture', 'Drones, laser scans and 360° photos that record the site for progress and quality checks.'],
        ['Lease abstraction', 'Pulling key terms (rent, dates, options, obligations) out of lease documents into a system.'],
        ['Predictive maintenance', 'Using sensor and repair history to fix equipment before it fails.'],
        ['Automated valuation model (AVM)', 'A statistical model that estimates property values from sales data.'],
        ['Human in the loop', 'A person reviews or approves the AI output before it is used.']
      ],
      pitfalls: [
        'Starting with the most exciting use case instead of the one with data and a clear owner.',
        'Counting hours saved without subtracting set-up, running and review costs.',
        'Letting AI output flow into contracts or rent systems unchecked.',
        'Ignoring privacy: leases and site videos can contain personal data.'
      ],
      uses: [
        'Contractors compare site photos with the schedule and the model to track progress.',
        'Property managers abstract leases to build rent rolls and track key dates.',
        'Facility teams use sensor data to plan maintenance and cut energy use.'
      ],
      interview: [
        { q: 'How would you choose the first AI use case for a property manager?', a: 'Score candidates on value and feasibility (data, process, risk), pick a quick win such as lease abstraction, build a business case in money, and run a pilot with human review and an accuracy KPI.' },
        { q: 'Why keep a person in the loop for lease abstraction?', a: 'A single misread clause, such as a rent-free period, can cost more than the time saved. Linking each field to its source page makes the check fast.' }
      ]
    }
  });
})();
