/* Construction & Real Estate track: Real world lessons (level 'pro'): a consulting case that cuts rework at a
 * mid-size contractor, the Japan market (industry structure, labour, tsubo rents, the 1981 seismic standard,
 * J-REITs), and due diligence on an office building purchase.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (shared) + realworld.css (every class and id starts with crx-). */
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
  /* one lesson's stage kit: every id is crx-p-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'crx-p-' + key + '-' + k; };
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

  /* ======================= 1. Client case: cutting rework at a contractor ======================= */
  /* Kitamura Construction (fictional). Rework in tenths of a percent of site cost; ¥ millions. */
  var C_CAUSE = [['Design clashes found on site', 38, 'red'], ['Late or wrong information', 27, 'red'], ['Workmanship', 19, 'amber'],
    ['Damage by other trades', 10, 'amber'], ['Other', 6, 'gray']];
  var C_N = sum(C_CAUSE.map(function (r) { return r[1]; })), C_TOP = C_CAUSE[0][1] + C_CAUSE[1][1];
  var C_SITES = 12, C_VOL = 24000, C_PV = 3000;
  var C_RW0 = 35, C_RW1 = 22, C_RWC = 34, C_RFI0 = 9, C_RFI1 = 4, C_DEF0 = 6, C_DEF1 = 3;
  var pt = function (t) { return (t / 10).toFixed(1) + '%'; };
  var C_E0 = C_PV * C_RW0 / 1000, C_E1 = C_PV * C_RW1 / 1000, C_SAVE = C_E0 - C_E1, C_PCOST = 12;
  var C_RS = C_VOL * (C_RW0 - C_RW1) / 1000, C_RUN = 60, C_RNET = C_RS - C_RUN;
  if (C_N !== 100 || C_TOP !== 65 || C_E0 !== 105 || C_E1 !== 66 || C_SAVE !== 39 || C_RS !== 312 || C_RNET !== 252 || pt(C_RW0 - C_RW1) !== '1.3%') throw new Error('cr-client-rework: data drifted');
  var N1 = notes('cr-client-rework', [
    ['h', '# Client brief'],
    ['ask', f('Kitamura Construction: {0} sites, {1} site cost a year', C_SITES, my(C_VOL))],
    ['why', '“Rework eats our thin margin. Find out why and fix it.”'],
    ['b1', ''],
    ['h2', '# Discovery'],
    ['par', f('{0} logged rework items on 3 recent jobs, sorted by cause', C_N)],
    ['top', f('Top two causes = {0}%: information problems, not workmanship', C_TOP)],
    ['base', f('Baseline: rework {0} of site cost · RFI answers {1} days · {2} defects per 1,000 m²', pt(C_RW0), C_RFI0, C_DEF0)],
    ['b2', ''],
    ['h3', '# Pilot (2 sites, 6 months, 2 control sites)'],
    ['pil', 'Clash check before each floor · RFI log with a 5-day target · photo checklists'],
    ['ppl', 'Co-design with site managers; remove a form for each new step'],
    ['res', f('Result: rework {0} (control {1}) · RFI {2} days · {3} defects', pt(C_RW1), pt(C_RWC), C_RFI1, C_DEF1)],
    ['b3', ''],
    ['h4', '# Business case'],
    ['pcase', f('Pilot: {0} saved for {1} spent', my(C_SAVE), my(C_PCOST))],
    ['roll', f('All sites: {0} a year − {1} running cost = {2}', my(C_RS), my(C_RUN), my(C_RNET))]
  ]);
  var kc = kit('c');
  var C_BX = 260, C_BPX = 12;
  var cBars = C_CAUSE.map(function (c, k) { return 'bl' + k + ' b' + k; }).join(' ');
  var cKpi = function (k, after) {
    var r = [['Rework', pt(after ? C_RW1 : C_RW0), 'of site cost'], ['RFI answer time', f('{0} days', after ? C_RFI1 : C_RFI0), 'average'],
      ['Defects at handover', String(after ? C_DEF1 : C_DEF0), 'per 1,000 m²']][k];
    return '<b>' + r[0] + '</b><span class="crx-big">' + r[1] + '</span><small>' + r[2] + '</small>';
  };
  var cTiles = function (a, after) {
    [0, 1, 2].forEach(function (k) { a.text(kc.id('k' + k), cKpi(k, after)); kc.tone(a, 'k' + k, after ? 'green' : 'amber'); });
  };
  S.push({
    level: 'pro', id: 'cr-client-rework', title: 'Client Case: Cutting Rework at a Contractor', pillar: 'Client project', file: 'client-rework.md',
    tag: 'A consulting project in five moves: <b>brief, data, baseline, pilot with a control, business case</b>.',
    code: N1.code,
    html: C_CAUSE.map(function (c, k) {
      return kc.box('bl' + k, 20, 52 + 44 * k, c[0], { w: 230, h: 34, cls: 'crx-cap crx-r crx-p-bl' }) +
        kc.box('b' + k, C_BX, 50 + 44 * k, String(c[1]), { w: c[1] * C_BPX, h: 34, cls: 'crx-seg ' + c[2] });
    }).join('') +
      kc.box('brief', 20, 40, hd('Client: Kitamura Construction') + fld('Active sites', C_SITES) + fld('Site cost a year', my(C_VOL)) +
        fld('Typical margin (first lesson)', '6%') + li('“Rework eats our margin. Find out why and fix it.”'), { w: 450, cls: 'card blue crx-card' }) +
      kc.box('team', 500, 40, hd('Your team: 2 consultants, 12 weeks') +
        '<div class="row"><span class="chip blue">Discovery</span><span class="chip blue">Baseline</span><span class="chip green">Pilot</span><span class="chip purple">Rollout plan</span></div>' +
        li('Agree with the client <b>how success is measured</b> before any change starts.'), { w: 280, cls: 'card gray crx-card' }) +
      kc.box('ptl', 20, 20, f('Rework items by cause ({0} items, 3 jobs)', C_N), { w: 500, cls: 'crx-cap' }) +
      kc.box('top', 20, 290, f('Top two causes = <b>{0}%</b>. Both are <b>information</b> problems that better coordination can prevent.', C_TOP), { w: 760, cls: 'crx-tag red' }) +
      [0, 1, 2].map(function (k) { return kc.box('k' + k, 20 + 260 * k, 40, cKpi(k, false), { w: 240, h: 110, cls: 'crx-node amber' }); }).join('') +
      kc.box('how', 20, 170, hd('How the baseline was measured') +
        li('Rework cost from site diaries and cost codes on the last 3 jobs, checked with the site managers.') +
        li('RFI dates from email; defects from handover inspection records.'), { w: 760, cls: 'card gray crx-card' }) +
      kc.box('pil', 20, 170, hd('Pilot: 2 sites for 6 months, 2 similar sites as a control') +
        li('<b>Clash check</b> of the federated model before each floor is built.') +
        li('<b>RFI log</b> in the CDE with a 5-day answer target, reviewed weekly with the designer.') +
        li('<b>Photo checklists</b> on tablets before work is covered up.'), { w: 760, cls: 'card green crx-card' }) +
      kc.box('ppl', 20, 170, hd('The people side') +
        li('Site managers feared more paperwork. Forms were <b>designed with the foremen</b>, and one paper form was dropped for each new step.') +
        li('One champion per site, a 30-minute weekly review, results shown on the site office wall.', 'ok'), { w: 760, cls: 'card purple crx-card' }) +
      kc.box('res', 20, 170, '<table class="crx-tbl"><tr><th>Measure</th><th class="crx-n">Before</th><th class="crx-n">Pilot</th><th class="crx-n">Control</th></tr>' +
        '<tr class="crx-ok"><td>Rework (% of site cost)</td><td class="crx-n">' + pt(C_RW0) + '</td><td class="crx-n">' + pt(C_RW1) + '</td><td class="crx-n">' + pt(C_RWC) + '</td></tr>' +
        '<tr><td>Rework on ' + my(C_PV) + ' of pilot work</td><td class="crx-n">' + my(C_E0) + '</td><td class="crx-n">' + my(C_E1) + '</td><td class="crx-n">–</td></tr>' +
        '<tr><td>RFI answer time</td><td class="crx-n">' + f('{0} days', C_RFI0) + '</td><td class="crx-n">' + f('{0} days', C_RFI1) + '</td><td class="crx-n">' + f('{0} days', C_RFI0) + '</td></tr></table>', { w: 760, cls: 'card green crx-card' }) +
      kc.box('biz', 20, 40, hd('Business case for the board') +
        fld('Pilot', f('{0} saved for {1} spent', my(C_SAVE), my(C_PCOST))) +
        fld(f('All sites: {0} lower rework on {1}', pt(C_RW0 - C_RW1), my(C_VOL)), f('{0} a year', my(C_RS))) +
        fld('Running cost: licences, a BIM coordinator, training', f('−{0} a year', my(C_RUN))) +
        fld('<b>Net benefit</b>', f('<b>{0} a year</b>', my(C_RNET))) +
        li('Roll out in waves of 3 sites, keep measuring, and stop if the gain is not repeated.'), { w: 760, cls: 'card blue crx-card' }) +
      kc.moral('Measure first, pilot against a control, report in money'),
    steps: [
      { line: N1.at('h', 'ask', 'why'), say: f('The client: <b>Kitamura Construction</b>, with {0} sites and {1} of site cost a year. Margins are thin and <b>rework</b> eats them.', C_SITES, my(C_VOL)), run: function (a) {
        kc.paint(a, 'brief team'); kc.wires(a, '');
      }, wait: 4000 },
      { line: N1.at('h2', 'par'), say: f('Discovery: interviews plus data. {0} rework items from three recent jobs, sorted by <b>cause</b>.', C_N), run: function (a) {
        kc.paint(a, 'ptl ' + cBars); kc.mark(a, 'b0 b1', '', 'crx-on');
      }, wait: 4000 },
      { line: N1.at('top'), say: f('The top two causes make up <b>{0}%</b>: clashes found on site and late information. These are coordination problems, not poor workers.', C_TOP), run: function (a) {
        kc.paint(a, 'ptl top ' + cBars); kc.mark(a, 'b0 b1', 'b0 b1', 'crx-on');
      }, wait: 4400 },
      { line: N1.at('base'), say: f('Set a <b>baseline</b> before changing anything: rework is {0} of site cost, RFIs take {1} days to answer, {2} defects per 1,000 m².', pt(C_RW0), C_RFI0, C_DEF0), run: function (a) {
        kc.paint(a, 'k0 k1 k2 how'); cTiles(a, false);
      }, wait: 4400 },
      { line: N1.at('h3', 'pil'), say: 'Pilot three changes on <b>two sites</b>, and track <b>two similar sites</b> as a control, so a good result can be trusted.', run: function (a) {
        kc.paint(a, 'k0 k1 k2 pil'); cTiles(a, false);
      }, wait: 4200 },
      { line: N1.at('ppl'), say: 'Site managers feared extra paperwork. Design the forms <b>with the foremen</b> and drop an old form for every new step.', run: function (a) {
        kc.paint(a, 'k0 k1 k2 ppl'); cTiles(a, false);
      }, wait: 4200 },
      { line: N1.at('res'), say: f('After six months: rework <b>{0}</b> on the pilot sites, but still {1} on the control sites. The change worked; it was not luck.', pt(C_RW1), pt(C_RWC)), run: function (a) {
        kc.paint(a, 'k0 k1 k2 res'); cTiles(a, true);
      }, wait: 4400 },
      { line: N1.at('h4', 'pcase', 'roll'), say: f('Put it in money: the pilot saved {0} for {1}. Across all sites, that is <b>{2} a year</b> after running costs.', my(C_SAVE), my(C_PCOST), my(C_RNET)), run: function (a) {
        kc.paint(a, 'biz'); cTiles(a, true);
      }, wait: 4400 },
      { line: N1.at('top', 'res', 'roll'), say: 'The pattern works for most client projects: <b>measure first</b>, test against a control, and report the result in money.', run: function (a) {
        kc.paint(a, 'k0 k1 k2 res moral'); cTiles(a, true);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. The Japan market ======================= */
  /* 1 tsubo = 400/121 m² (about 3.31 m², roughly two tatami mats). The listing and the deposit are fictional examples. */
  var J_TSUBO = 400 / 121, J_AREA = 150, J_RENT = 25000, J_CAM = 3000, J_DEP = 10, J_AOBA = 3750;
  var J_M2 = Math.round(J_AREA * J_TSUBO), J_RM2 = Math.round(J_RENT / J_TSUBO / 10) * 10;
  var J_MR = J_AREA * J_RENT / 1e6, J_MC = J_AREA * J_CAM / 1e6, J_MT = J_MR + J_MC, J_YR = J_MT * 12, J_DEPV = J_DEP * J_MR;
  if (J_M2 !== 496 || J_RM2 !== 7560 || J_MR !== 3.75 || J_MC !== 0.45 || Math.abs(J_MT - 4.2) > 1e-9 || Math.abs(J_YR - 50.4) > 1e-9 || J_DEPV !== 37.5 ||
      (J_TSUBO).toFixed(2) !== '3.31') throw new Error('cr-japan-market: data drifted');
  var N2 = notes('cr-japan-market', [
    ['h', '# How the industry is shaped'],
    ['gc', 'Large general contractors (ゼネコン) often design and build'],
    ['tier', 'Work passes down many tiers of subcontractors (重層下請構造)'],
    ['lab', 'Ageing workforce, few young workers, overtime caps since 2024'],
    ['b1', ''],
    ['h2', '# Reading an office listing'],
    ['tsubo', f('1 tsubo (坪) = 400/121 m² ≈ {0} m²', J_TSUBO.toFixed(2))],
    ['list', f('{0} tsubo (≈{1} m²) at ¥{2} per tsubo per month + common charge ¥{3}', J_AREA, J_M2, num(J_RENT), num(J_CAM))],
    ['calc', f('Monthly {0} → yearly {1} · deposit {2} months = {3}', my(J_MT, 2), my(J_YR, 1), J_DEP, my(J_DEPV, 1))],
    ['m2', f('Per m²: about ¥{0} a month', num(J_RM2))],
    ['b2', ''],
    ['h3', '# Two checks every buyer makes'],
    ['quake', 'Building confirmation from June 1981 on → the new seismic standard (新耐震基準)'],
    ['reit', 'J-REITs: listed since 2001; pay out most income to investors']
  ]);
  var kj = kit('j');
  var J_TIER = [['Owner (発注者)', 'blue', 200], ['General contractor', 'amber', 260], ['1st-tier subcontractors', 'purple', 320], ['2nd tier', 'gray', 380], ['3rd tier and below', 'gray', 440]];
  var J_TK = 't0 t1 t2 t3 t4';
  var J_RF = [['👥', 'Investors', 'Buy units on the stock exchange', 'blue'], ['🏦', 'J-REIT', 'Owns the buildings', 'purple'], ['🏢', 'Buildings', 'Offices, logistics, housing, hotels', 'green']];
  var J_RX = [20, 300, 580];
  S.push({
    level: 'pro', id: 'cr-japan-market', title: 'The Japan Market: Tsubo, Labour and J-REITs', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Know the <b>contractor chain</b>, the <b>labour squeeze</b>, rents in <b>tsubo</b> and the 1981 seismic line.',
    code: N2.code,
    html: svg(kj.wire('rf0', 'M 220 90 L 296 90', {}) + kj.wire('rf1', 'M 500 90 L 576 90', {}) +
        kj.wire('rb0', 'M 580 130 C 520 180 360 180 300 130', { cls: 'crx-wg' }) + kj.wire('rb1', 'M 300 130 C 240 180 80 180 20 130', { cls: 'crx-wg' })) +
      J_TIER.map(function (t, k) { return kj.box('t' + k, 260 - t[2] / 2, 40 + 50 * k, '<b>' + t[0] + '</b>', { w: t[2], h: 42, cls: 'crx-node ' + t[1] }); }).join('') +
      kj.box('gcn', 500, 40, hd('Japan’s builders') +
        li('Large general contractors (ゼネコン) often have their own <b>design departments</b> and research labs.') +
        li('The very largest are called <b>super general contractors</b> (スーパーゼネコン).') +
        li('Work passes down <b>many tiers</b>; each tier adds a handoff and a margin.', 'bad'), { w: 280, cls: 'card amber crx-card' }) +
      kj.box('lab', 20, 40, hd('The labour squeeze') +
        li('The construction workforce is <b>ageing</b>, and too few young people join.') +
        li('Since April 2024 the overtime caps apply to construction: more sites close two days a week.') +
        li('Responses: factory-made parts, site robots, BIM, and the government’s <b>i-Construction</b> push for productivity.', 'ok'), { w: 760, cls: 'card red crx-card' }) +
      kj.box('ts', 20, 40, hd('The tsubo (坪)') + fld('1 tsubo', f('400/121 m² ≈ <b>{0} m²</b>', J_TSUBO.toFixed(2))) +
        li('About the size of <b>two tatami mats</b>. Office and shop rents are usually quoted per tsubo per month.'), { w: 380, cls: 'card blue crx-card' }) +
      kj.box('sq', 520, 50, '<b>1 tsubo</b>', { w: 120, h: 120, cls: 'crx-cell blue' }) +
      kj.box('sqm', 652, 116, '<b>1 m²</b>', { w: 66, h: 66, cls: 'crx-cell gray' }) +
      kj.box('lst', 20, 200, hd('Listing: office floor, Tokyo (example)') + fld('Area', f('{0} tsubo (≈{1} m²)', J_AREA, J_M2)) +
        fld('Rent', f('¥{0} per tsubo per month', num(J_RENT))) + fld('Common charge (共益費)', f('¥{0} per tsubo per month', num(J_CAM))) +
        fld('Deposit (敷金)', f('{0} months of rent', J_DEP)), { w: 380, cls: 'card amber crx-card' }) +
      kj.box('calc', 420, 40, hd('What the tenant pays') + fld('Rent a month', f('{0} × ¥{1} = {2}', J_AREA, num(J_RENT), my(J_MR, 2))) +
        fld('Common charge a month', my(J_MC, 2)) + fld('<b>Total a month</b>', my(J_MT, 2)) + fld('<b>A year</b>', my(J_YR, 1)) +
        fld('Deposit, paid up front', my(J_DEPV, 1)), { w: 360, cls: 'card green crx-card' }) +
      kj.box('m2l0', 20, 220, 'This listing', { w: 150, cls: 'crx-cap crx-r' }) +
      kj.box('m2b0', 180, 214, f('¥{0} per m²', num(J_RM2)), { w: Math.round(J_RM2 / 14), h: 34, cls: 'crx-seg amber' }) +
      kj.box('m2l1', 20, 268, 'Aoba Square', { w: 150, cls: 'crx-cap crx-r' }) +
      kj.box('m2b1', 180, 262, f('¥{0} per m²', num(J_AOBA)), { w: Math.round(J_AOBA / 14), h: 34, cls: 'crx-seg blue' }) +
      kj.box('m2t', 20, 320, li('Always convert before you compare: tsubo prices look small next to m² prices, but here the listing costs about <b>twice</b> Aoba Square’s rent.'), { w: 760, cls: 'crx-card' }) +
      kj.box('qk', 20, 40, hd('The 1981 line: the new seismic standard (新耐震基準)') +
        li('Buildings whose <b>building confirmation</b> was issued from 1 June 1981 on were designed to the stricter seismic rules.') +
        li('Buyers, lenders and tenants check this date first. Older buildings may need a seismic assessment and strengthening.', 'bad') +
        li('Many companies require it in their office search criteria.'), { w: 760, cls: 'card red crx-card' }) +
      kj.box('qt0', 60, 250, 'Before June 1981: check and maybe strengthen', { w: 330, cls: 'crx-tag red' }) +
      kj.box('qt1', 410, 250, 'From June 1981: new seismic standard', { w: 330, cls: 'crx-tag green' }) +
      J_RF.map(function (r, k) { return kj.box('r' + k, J_RX[k], 50, '<span class="crx-ico">' + r[0] + '</span><b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: 200, h: 80, cls: 'crx-node ' + r[3] }); }).join('') +
      kj.box('rl0', 330, 172, 'Rent → distributions', { w: 160, cls: 'crx-cap crx-c' }) +
      kj.box('rc', 20, 220, hd('J-REITs (real estate investment trusts)') +
        li('Listed on the Tokyo Stock Exchange since 2001; anyone can buy units.') +
        li('An <b>asset management company</b> runs each REIT; property managers run the buildings.') +
        li('They pay out <b>most of their income</b> to investors, which lets them avoid corporate tax on it.'), { w: 760, cls: 'card purple crx-card' }) +
      kj.moral('Speak tsubo, check the 1981 date, know who owns the building'),
    steps: [
      { line: N2.at('h', 'gc', 'tier'), say: 'Large Japanese <b>general contractors</b> often design and build. Below them, work passes down <b>many tiers</b> of subcontractors.', run: function (a) {
        kj.paint(a, J_TK + ' gcn'); kj.wires(a, ''); kj.mark(a, J_TK, 't1', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('lab'), say: 'The big constraint is <b>labour</b>: an ageing workforce, few new workers, and overtime caps since April 2024. Productivity is now a survival issue.', run: function (a) {
        kj.paint(a, 'lab'); kj.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h2', 'tsubo'), say: f('Rents are quoted in <b>tsubo</b> (坪). One tsubo is 400/121 m², about {0} m², or roughly two tatami mats.', J_TSUBO.toFixed(2)), run: function (a) {
        kj.paint(a, 'ts sq sqm'); kj.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('list'), say: f('A listing: {0} tsubo (about {1} m²) at ¥{2} per tsubo per month, plus a <b>common charge</b> (共益費) of ¥{3}.', J_AREA, J_M2, num(J_RENT), num(J_CAM)), run: function (a) {
        kj.paint(a, 'ts sq sqm lst'); kj.wires(a, ''); a.move(kj.id('lst'), 20, 200);
      }, wait: 4200 },
      { line: N2.at('calc'), say: f('The tenant pays {0} a month, <b>{1} a year</b>, and a deposit (敷金) of {2} months up front: {3}.', my(J_MT, 2), my(J_YR, 1), J_DEP, my(J_DEPV, 1)), run: function (a) {
        kj.paint(a, 'lst calc'); kj.wires(a, ''); a.move(kj.id('lst'), 20, 40);
      }, wait: 4400 },
      { line: N2.at('m2'), say: f('Convert before comparing: ¥{0} per tsubo is about <b>¥{1} per m²</b>, twice Aoba Square’s ¥{2}.', num(J_RENT), num(J_RM2), num(J_AOBA)), run: function (a) {
        kj.paint(a, 'ts sq sqm m2l0 m2b0 m2l1 m2b1 m2t'); kj.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('h3', 'quake'), say: 'Check the <b>1981 line</b>: buildings confirmed from June 1981 on meet the new seismic standard. Older ones need a closer look.', run: function (a) {
        kj.paint(a, 'qk qt0 qt1'); kj.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('reit'), say: 'Many large buildings are owned by <b>J-REITs</b>: listed trusts that collect rent and pay most of their income out to investors.', run: function (a) {
        kj.paint(a, 'r0 r1 r2 rl0 rc'); kj.wires(a, 'rf0 rf1 rb0 rb1');
        a.send(kj.id('r2'), kj.id('r1'), 'Rent', 'ok'); a.later(700, function () { a.send(kj.id('r1'), kj.id('r0'), '¥', 'ok'); });
      }, wait: 4400 },
      { line: N2.at('tier', 'm2', 'quake'), say: 'In Japan: know the <b>chain of contractors</b>, convert tsubo before comparing, and check the 1981 date before anything else.', run: function (a) {
        kj.paint(a, J_TK + ' gcn moral'); kj.wires(a, ''); kj.mark(a, J_TK, '', 'crx-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Due diligence on a purchase ======================= */
  /* Sakura Lane Capital (fictional) looks at the Hikari Building (fictional), built 1994. ¥ millions a year unless stated. */
  var D_CAP = 4.5;
  var D_TEN = [['Tenant A', 80, 'Lease to 2030'], ['Tenant B', 50, 'Leaves in 6 months'], ['Tenant C', 70, 'Lease to 2029'], ['Tenant D', 50, 'Lease to 2031']];
  var D_RENT = sum(D_TEN.map(function (t) { return t[1]; })), D_BNEW = 38, D_RENT2 = D_RENT - D_TEN[1][1] + D_BNEW;
  var D_OP0 = 70, D_OPX = [['Property tax under-stated', 2], ['Repairs budget too low', 4]], D_OP1 = D_OP0 + sum(D_OPX.map(function (r) { return r[1]; }));
  var D_NOI0 = D_RENT - D_OP0, D_NOI1 = D_RENT2 - D_OP1;
  var dVal = function (noi) { return Math.round(noi / (D_CAP / 100)); };
  var D_CPX = [['Lift replacement', 70], ['Roof waterproofing', 30], ['Asbestos removal (pipe insulation)', 20]], D_URG = sum(D_CPX.map(function (r) { return r[1]; })), D_12Y = 240;
  var D_BID = dVal(D_NOI1) - D_URG, D_ASK = dVal(D_NOI0), D_GAP = Math.round(100 * (D_ASK - D_BID) / D_ASK);
  if (D_RENT !== 250 || D_RENT2 !== 238 || D_OP1 !== 76 || D_NOI0 !== 180 || D_NOI1 !== 162 || D_ASK !== 4000 || dVal(D_NOI1) !== 3600 ||
      D_URG !== 120 || D_BID !== 3480 || D_GAP !== 13 || Math.round(100 * D_TEN[1][1] / D_RENT) !== 20) throw new Error('cr-due-diligence: data drifted');
  var N3 = notes('cr-due-diligence', [
    ['h', '# The seller’s story'],
    ['ask', f('NOI {0} at a {1}% cap rate → asking {2}', my(D_NOI0), D_CAP, my(D_ASK))],
    ['b1', ''],
    ['h2', '# Four due diligence streams'],
    ['ws', 'Legal · physical (engineering) · environmental · financial and market'],
    ['roll', f('Rent roll: Tenant B ({0}% of rent) leaves; market rent for its space {1}', Math.round(100 * D_TEN[1][1] / D_RENT), my(D_BNEW))],
    ['rent', f('Rent {0} → {1}', my(D_RENT), my(D_RENT2))],
    ['opex', f('Operating costs {0} → {1}: tax and repairs were too low', my(D_OP0), my(D_OP1))],
    ['noi', f('Our NOI {0} → value {1} at {2}%', my(D_NOI1), my(dVal(D_NOI1)), D_CAP)],
    ['capex', f('Engineering report: urgent works {0} (12-year plan {1})', my(D_URG), my(D_12Y))],
    ['legal', 'Title clear · inspection certificate · built 1994, after the 1981 line'],
    ['b2', ''],
    ['h3', '# The decision'],
    ['bid', f('Offer {0} = {1} − {2}: {3}% below the asking price', my(D_BID), my(dVal(D_NOI1)), my(D_URG), D_GAP)]
  ]);
  var kd = kit('d');
  var dRoll = function (adj) {
    return '<table class="crx-tbl"><tr><th>Tenant</th><th class="crx-n">Rent</th><th>Lease</th></tr>' + D_TEN.map(function (t, k) {
      var b = k === 1;
      return '<tr class="' + (b ? 'crx-bad' : '') + '"><td>' + t[0] + '</td><td class="crx-n">' + (b && adj ? my(t[1]) + ' → ' + my(D_BNEW) : my(t[1])) + '</td><td>' + t[2] + '</td></tr>';
    }).join('') + '<tr class="crx-sum"><td>Total rent</td><td class="crx-n">' + (adj ? my(D_RENT2) : my(D_RENT)) + '</td><td></td></tr></table>';
  };
  var D_VX = 300, D_VPX = 0.11;
  var D_WS = [['⚖️', 'Legal', 'Title, leases, permits, zoning', 'blue'], ['🏗️', 'Physical', 'Structure, systems, repair costs', 'amber'],
    ['🌱', 'Environmental', 'Soil, asbestos, flood risk', 'green'], ['📊', 'Financial and market', 'Rent roll, costs, market rents', 'purple']];
  S.push({
    level: 'pro', id: 'cr-due-diligence', title: 'Due Diligence: Buying an Office Building', pillar: 'Deal', file: 'due-diligence.md',
    tag: 'Due diligence turns the seller’s story into <b>your own numbers</b>: the NOI you will really earn, minus the work the building needs.',
    code: N3.code,
    html: kd.box('memo', 20, 40, hd('Seller’s sales memo: Hikari Building') + fld('Rent', my(D_RENT)) + fld('Operating costs', my(-D_OP0)) +
        fld('NOI', my(D_NOI0)) + fld('Cap rate', D_CAP + '%') + fld('<b>Asking price</b>', '<b>' + my(D_ASK) + '</b>'), { w: 380, cls: 'card gray crx-card' }) +
      kd.box('buyer', 420, 40, hd('The buyer: Sakura Lane Capital') + li('A fictional fund. It has four weeks of exclusive access to check the building before it must confirm a price.'), { w: 360, cls: 'card blue crx-card' }) +
      D_WS.map(function (w, k) {
        return kd.box('w' + k, k % 2 ? 410 : 20, k < 2 ? 40 : 150, '<span class="crx-ico">' + w[0] + '</span><b>' + w[1] + '</b><small>' + w[2] + '</small>', { w: 370, h: 96, cls: 'crx-node ' + w[3] });
      }).join('') +
      kd.box('roll', 20, 40, dRoll(false), { w: 470, cls: 'card gray crx-card' }) +
      kd.box('rn', 510, 40, li(f('Tenant B pays <b>{0}%</b> of the rent and leaves in 6 months. Brokers say its space would re-let at about <b>{1}</b>.', Math.round(100 * D_TEN[1][1] / D_RENT), my(D_BNEW)), 'bad'), { w: 270, cls: 'crx-card' }) +
      kd.box('op', 20, 40, hd('Operating costs') + fld('Seller’s figure', my(D_OP0)) + D_OPX.map(function (r) { return fld(r[0], '+' + my(r[1])); }).join('') +
        fld('<b>Our figure</b>', '<b>' + my(D_OP1) + '</b>'), { w: 470, cls: 'card amber crx-card' }) +
      kd.box('vl0', 20, 274, 'Seller', { w: 140, cls: 'crx-cap crx-r' }) +
      kd.box('vb0', 170, 270, f('NOI {0} → {1}', my(D_NOI0), my(D_ASK)), { w: Math.round(D_ASK * D_VPX), h: 30, cls: 'crx-seg gray' }) +
      kd.box('vl1', 20, 314, 'Our numbers', { w: 140, cls: 'crx-cap crx-r' }) +
      kd.box('vb1', 170, 310, f('NOI {0} → {1}', my(D_NOI1), my(dVal(D_NOI1))), { w: Math.round(dVal(D_NOI1) * D_VPX), h: 30, cls: 'crx-seg blue' }) +
      kd.box('vl2', 20, 354, 'After urgent works', { w: 140, cls: 'crx-cap crx-r' }) +
      kd.box('vb2', 170, 350, my(D_BID), { w: Math.round(D_BID * D_VPX), h: 30, cls: 'crx-seg green' }) +
      kd.box('cpx', 20, 40, hd('Engineering report') + D_CPX.map(function (r) { return fld(r[0], my(r[1])); }).join('') +
        fld('<b>Urgent works</b>', '<b>' + my(D_URG) + '</b>') + fld('Full 12-year repair plan', my(D_12Y)), { w: 560, cls: 'card amber crx-card' }) +
      kd.box('lg', 20, 40, hd('Legal and compliance checks') +
        li('Title in the land registry (登記): clear, no unexpected mortgages.', 'ok') +
        li('Building confirmation and <b>inspection certificate</b> (検査済証) on file.', 'ok') +
        li('Built in 1994: after the 1981 seismic line.', 'ok') +
        li('Asbestos found in pipe insulation: removal priced into the urgent works.', 'bad'), { w: 760, cls: 'card green crx-card' }) +
      kd.box('dec', 20, 40, hd('Investment committee') + fld('Asking price', my(D_ASK)) + fld('Our value', my(dVal(D_NOI1))) + fld('Minus urgent works', my(-D_URG)) +
        fld('<b>Our offer</b>', f('<b>{0}</b> ({1}% below)', my(D_BID), D_GAP)) +
        li('If the seller will not move, <b>walk away</b>: a good deal at the wrong price is a bad deal.'), { w: 760, cls: 'card green crx-card' }) +
      kd.moral('Price the building you will really own, not the one in the memo'),
    steps: [
      { line: N3.at('h', 'ask'), say: f('The seller’s memo: NOI {0} at a {1}% cap rate, so the asking price is <b>{2}</b>. Every number is the seller’s.', my(D_NOI0), D_CAP, my(D_ASK)), run: function (a) {
        kd.paint(a, 'memo buyer');
      }, wait: 4000 },
      { line: N3.at('h2', 'ws'), say: '<b>Due diligence</b> checks it in four streams: legal, physical, environmental, and financial and market.', run: function (a) {
        kd.paint(a, 'w0 w1 w2 w3'); kd.mark(a, 'w0 w1 w2 w3', '', 'crx-on');
      }, wait: 4000 },
      { line: N3.at('roll'), say: f('Read the <b>rent roll</b> lease by lease. Tenant B pays {0}% of the rent and leaves in six months.', Math.round(100 * D_TEN[1][1] / D_RENT)), run: function (a) {
        kd.paint(a, 'roll rn'); a.text(kd.id('roll'), dRoll(false));
      }, wait: 4000 },
      { line: N3.at('rent'), say: f('Its space would re-let at about {0}, not {1}. Stabilised rent falls to <b>{2}</b>.', my(D_BNEW), my(D_TEN[1][1]), my(D_RENT2)), run: function (a) {
        kd.paint(a, 'roll rn'); a.text(kd.id('roll'), dRoll(true));
      }, wait: 4000 },
      { line: N3.at('opex'), say: f('Check the costs against tax bills and repair records: property tax and repairs were too low. Costs are <b>{0}</b>, not {1}.', my(D_OP1), my(D_OP0)), run: function (a) {
        kd.paint(a, 'op');
      }, wait: 4000 },
      { line: N3.at('noi'), say: f('Our NOI is {0} − {1} = <b>{2}</b>. At the same {3}% cap rate, the building is worth {4}, not {5}.', my(D_RENT2), my(D_OP1), my(D_NOI1), D_CAP, my(dVal(D_NOI1)), my(D_ASK)), run: function (a) {
        kd.paint(a, 'op vl0 vb0 vl1 vb1');
      }, wait: 4400 },
      { line: N3.at('capex'), say: f('The <b>engineering report</b> finds {0} of urgent works: lifts, roof and asbestos removal. Take them off the price: {1}.', my(D_URG), my(D_BID)), run: function (a) {
        kd.paint(a, 'cpx vl0 vb0 vl1 vb1 vl2 vb2');
      }, wait: 4400 },
      { line: N3.at('legal'), say: 'Legal checks pass: clear title, the <b>inspection certificate</b> is on file, and it was built after the 1981 seismic line.', run: function (a) {
        kd.paint(a, 'lg');
      }, wait: 4000 },
      { line: N3.at('h3', 'bid'), say: f('Offer <b>{0}</b>, {1}% below the asking price, and show the seller why. If the price will not move, walk away.', my(D_BID), D_GAP), run: function (a) {
        kd.paint(a, 'dec vl0 vb0 vl1 vb1 vl2 vb2 moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-client-rework': {
      facts: [
        ['Rework', 'Work done again because it was wrong, damaged or changed; a hidden cost on most sites.'],
        ['Pareto chart', 'Causes sorted from biggest to smallest, to find the few that matter most.'],
        ['Baseline', 'The measured “before” value of a KPI, agreed before any change starts.'],
        ['Control group', 'Similar sites without the change, to separate the effect of the change from luck or season.'],
        ['Champion', 'A respected person on each site who supports the change and collects feedback.']
      ],
      pitfalls: [
        'Starting with a tool to sell instead of the client’s data and problem.',
        'Piloting on the best-run sites with no control, then promising the same gain everywhere.',
        'Adding forms without removing any, so site teams quietly stop using the new process.',
        'Reporting activity (“120 users trained”) instead of results in money.'
      ],
      uses: [
        'Operational improvement projects at contractors, developers and facility managers.',
        'Business cases for BIM, CDE and site app rollouts.',
        'Post-project reviews that feed the next bid’s risk register.'
      ],
      interview: [
        { q: 'Why run a pilot with control sites?', a: 'Results can improve for reasons that have nothing to do with the change: a simpler building, a better team, the season. Control sites show what would have happened anyway.' },
        { q: 'A pilot saved ¥39M on ¥3,000M of work. How would you present the rollout case?', a: 'Scale the measured gain (1.3 points of rework) to the yearly volume, subtract running costs, show the net benefit, and propose a staged rollout that keeps measuring.' }
      ]
    },
    'cr-japan-market': {
      facts: [
        ['ゼネコン (general contractor)', 'Main contractor; the large ones often design and build and run research labs.'],
        ['重層下請構造', 'The multi-tier subcontracting structure common on Japanese sites.'],
        ['Tsubo (坪)', '400/121 m², about 3.31 m²; used for office, shop and land prices.'],
        ['共益費', 'Common charge for shared areas, often quoted separately from rent.'],
        ['敷金 / 礼金', 'Deposit (returned, less any deductions) / key money (a non-refundable payment seen in some housing leases).'],
        ['新耐震基準', 'The seismic standard for buildings confirmed from 1 June 1981 on.'],
        ['J-REIT', 'A listed real estate investment trust in Japan; the market started in 2001.']
      ],
      pitfalls: [
        'Comparing a per-tsubo rent with a per-m² rent without converting.',
        'Forgetting the common charge and deposit when budgeting an office move.',
        'Assuming a building is fine because it looks modern: check the building confirmation date.',
        'Planning a schedule without the 2024 working-hour rules and the labour shortage.'
      ],
      uses: [
        'Office searches and lease negotiations for companies in Japan.',
        'Investment screening: seismic standard, inspection certificate, location and tenants.',
        'Contractor strategy: productivity, prefabrication and digital tools to cope with fewer workers.'
      ],
      interview: [
        { q: 'A Tokyo office is ¥25,000 per tsubo per month. What is that per m²?', a: 'Divide by about 3.31: roughly ¥7,560 per m² per month.' },
        { q: 'Why does 1981 matter when looking at a Japanese building?', a: 'Buildings confirmed from June 1981 on were designed to the stricter new seismic standard. Older buildings may need an assessment and strengthening, which affects price, loans and tenant demand.' }
      ]
    },
    'cr-due-diligence': {
      facts: [
        ['Due diligence (DD)', 'The buyer’s checks before committing: legal, physical, environmental, financial and market.'],
        ['Rent roll', 'The list of tenants with rent, area, lease dates and options.'],
        ['Underwriting', 'Re-building the income and costs with your own assumptions to find the price you can pay.'],
        ['Engineering report', 'A survey of structure and building systems, with a repair and replacement cost plan.'],
        ['Exclusivity', 'A period in which the seller talks only to one buyer while it does its checks.']
      ],
      pitfalls: [
        'Accepting the seller’s NOI without reading each lease.',
        'Missing tenants who are about to leave or have break options.',
        'Ignoring urgent repairs because they are not in this year’s operating costs.',
        'Falling in love with a deal and paying the asking price anyway.'
      ],
      uses: [
        'Buying offices, logistics warehouses, housing and hotels.',
        'Lenders’ own checks before they finance a purchase.',
        'J-REITs and funds reporting to their investment committees.'
      ],
      interview: [
        { q: 'The seller says NOI is ¥180M. What would you check first?', a: 'The rent roll lease by lease (expiries, breaks, rents against the market) and the operating costs against tax bills and repair records. Then the engineering report for urgent works.' },
        { q: 'Why deduct urgent capex from the price instead of adding it to operating costs?', a: 'Urgent works are a one-off amount the buyer must spend soon after closing. They do not recur every year, so they reduce what you can pay rather than the yearly NOI.' }
      ]
    }
  });
})();
