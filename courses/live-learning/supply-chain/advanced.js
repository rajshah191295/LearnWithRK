/* Supply Chain Management track: Advanced (adv) lessons: supply risk and resilience (TTR vs TTS), Incoterms,
 * customs and trade compliance, and digital and AI use cases with guardrails.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Shared look comes from core.css (scmc-);
 * ids and level styles start with scma- (advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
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
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'scma-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 404, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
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
      },
      h: function (a, k, px) { a.css(id(k), 'height', px + 'px'); }
    };
  };
  var S = [];
  /* ======================= 1. Supply risk and resilience ======================= */
  var N1 = notes('scm-risk', [
    ['h', '# Supply risk'],
    ['types', 'Supply, demand, logistics, disasters and politics, cyber'],
    ['map', 'Map tier 2 too: hidden single points of failure'],
    ['b1', ''],
    ['h2', '# Two clocks per part'],
    ['ttr', 'Time to recover (TTR): weeks until a failed source is back'],
    ['tts', 'Time to survive (TTS): weeks you can keep selling without it'],
    ['gap', 'TTR > TTS = exposed: coating 10 vs 4 weeks → ¥1,200M at risk'],
    ['b2', ''],
    ['h3', '# Close the gap'],
    ['opt', 'Second source, buffer stock, alternative design, contracts'],
    ['fix', 'Second coating source (TTR 4) + 2 weeks more stock (TTS 6)'],
    ['jit', 'Spend on resilience only where TTR > TTS']
  ]);
  /* parts: [name, suppliers, TTR weeks, TTS weeks] */
  var R_P = [['Steel discs', 2, 3, 5], ['Non-stick coating', 1, 10, 4], ['Handles', 2, 2, 3], ['Cartons', 3, 1, 2]];
  var R_WK = 200, R_TTR2 = 4, R_TTS2 = 6, R_QUAL = 30, R_STOCKWK = 8;
  var R_GAP = R_P.map(function (p) { return Math.max(0, p[2] - p[3]); });
  var R_RISK = R_GAP[1] * R_WK, R_EXTRA = (R_TTS2 - R_P[1][3]) * R_STOCKWK;
  if (R_GAP.join() !== '0,6,0,0' || R_RISK !== 1200 || R_EXTRA !== 16 || R_TTS2 < R_TTR2) throw new Error('scm-risk: data drifted');
  var kr = kit('r');
  var R_X = 180, R_SC = 31, R_Y0 = 60, R_RH = 74;
  var rY = function (k) { return R_Y0 + k * R_RH; };
  var R_LAB = seq('l', 4);
  var R_TTR = seq('r', 4), R_TTS = seq('s', 4);
  /* coating row: before (10 / 4 weeks) or after the fix (4 / 6 weeks) */
  var rCoat = function (a, fixed) {
    var r = fixed ? R_TTR2 : R_P[1][2], s = fixed ? R_TTS2 : R_P[1][3];
    kr.tone(a, 'r1', fixed ? 'amber' : 'red');
    a.css(kr.id('r1'), 'width', (r * R_SC) + 'px'); a.css(kr.id('s1'), 'width', (s * R_SC) + 'px');
    a.text(kr.id('r1'), '<span>' + r + ' wk</span>'); a.text(kr.id('s1'), '<span>' + s + ' wk</span>');
  };
  S.push({
    level: 'adv', id: 'scm-risk', title: 'Supply Risk and Resilience', pillar: 'Risk', file: 'risk.md',
    tag: 'For each part, compare <b>time to recover</b> with <b>time to survive</b>: where recovery takes longer, you are exposed.',
    code: N1.code,
    html:
      kr.box('cap', 20, 20, 'Weeks · red = time to recover · green = time to survive', { w: 470, cls: 'scmc-cap' }) +
      kr.box('axis', R_X, R_Y0 - 6, '', { w: 2, h: 4 * R_RH - 8, cls: 'scmc-tl' }) +
      R_P.map(function (p, k) {
        return kr.box('l' + k, 16, rY(k) + 6, '<b>' + p[0] + '</b><small>' + p[1] + (p[1] === 1 ? ' supplier' : ' suppliers') + '</small>', { w: 156, cls: 'scma-lab' + (p[1] === 1 ? ' scma-one' : '') }) +
          kr.box('r' + k, R_X + 2, rY(k), '<span>' + p[2] + ' wk</span>', { w: p[2] * R_SC, h: 24, cls: 'scmc-hbar red scma-hb' }) +
          kr.box('s' + k, R_X + 2, rY(k) + 28, '<span>' + p[3] + ' wk</span>', { w: p[3] * R_SC, h: 24, cls: 'scmc-hbar green scma-hb' });
      }).join('') +
      kr.box('gapb', R_X + 2 + R_P[1][3] * R_SC, rY(1) + 28, '<span>exposed ' + R_GAP[1] + ' wk</span>', { w: R_GAP[1] * R_SC, h: 24, cls: 'scmc-span red scma-gap' }) +
      kr.box('types', 510, 16, hd('Where risk comes from') + li('<b>Supply</b>: a supplier fails or goes bankrupt') + li('<b>Demand</b>: a sudden spike or collapse') +
        li('<b>Logistics</b>: ports, ships, trucks') + li('<b>Disasters and politics</b>: earthquakes, floods, tariffs, sanctions') + li('<b>Cyber</b>: ransomware stops a plant or a system'), { w: 270, cls: 'card gray scmc-card' }) +
      kr.box('tier', 510, 16, hd('Map tier 2 too') + li('Kumo buys coating from <b>one</b> supplier') + li('That supplier buys resin from <b>one</b> plant', 'bad') +
        li('Two "different" steel suppliers use the <b>same</b> mill', 'bad') + li('Tier-1 lists hide shared tier-2 sources'), { w: 270, cls: 'card amber scmc-card' }) +
      kr.box('def', 510, 16, hd('Two clocks') + li('<b>TTR</b>: weeks until a failed source is fully back') + li('<b>TTS</b>: weeks you can keep selling from stock and other sources') +
        li('TTS shorter than TTR = <b>exposed</b>'), { w: 270, cls: 'card blue scmc-card' }) +
      kr.box('gapc', 510, 16, hd('Exposure: coating') + fld('TTR − TTS', R_P[1][2] + ' − ' + R_P[1][3] + ' = ' + R_GAP[1] + ' weeks') + fld('Sales using coating', '¥' + R_WK + 'M a week') +
        fld('Revenue at risk', '¥' + num(R_RISK) + 'M') + li('Every pan needs it, and there is no second source', 'bad'), { w: 270, cls: 'card red scmc-card' }) +
      kr.box('opt', 510, 16, hd('Ways to close the gap') + li('<b>Second source</b>: qualify another supplier (cuts TTR)') + li('<b>Buffer stock</b>: hold more of the part (raises TTS)') +
        li('<b>Alternative design</b>: approve a substitute material') + li('<b>Contracts</b>: reserved capacity, supplier\'s own BCP') + li('<b>Watch</b>: news and supplier health alerts'), { w: 270, cls: 'card purple scmc-card' }) +
      kr.box('fixc', 510, 16, hd('The fix') + fld('Qualify a second source', '¥' + R_QUAL + 'M once') + fld('2 more weeks of coating', '¥' + R_EXTRA + 'M of stock') +
        fld('New TTR / TTS', R_TTR2 + ' / ' + R_TTS2 + ' weeks') + li('Gap closed: ¥' + (R_QUAL + R_EXTRA) + 'M protects ¥' + num(R_RISK) + 'M', 'ok'), { w: 270, cls: 'card green scmc-card' }) +
      kr.box('jit', 510, 16, hd('Lean and resilient') + li('Lean (just-in-time) everywhere saves cash but leaves no slack') + li('Just-in-case everywhere ties up too much cash') +
        li('Buffer only the parts where <b>TTR > TTS</b>', 'ok'), { w: 270, cls: 'card blue scmc-card' }) +
      kr.moral('Find where recovery outlasts survival, and fix only those'),
    steps: [
      { line: N1.at('h', 'types'), say: 'Supply chains break for many reasons: a supplier fails, demand jumps, a port closes, an earthquake, a <b>cyber attack</b>.', run: function (a) {
        kr.paint(a, R_LAB + ' types');
      }, wait: 3600 },
      { line: N1.at('map'), say: 'Kumo knows its four direct suppliers. But <b>tier 2</b> hides surprises: one resin plant, and one steel mill behind two suppliers.', run: function (a) {
        kr.paint(a, R_LAB + ' tier');
      }, wait: 4000 },
      { line: N1.at('h2', 'ttr'), say: 'For each part, ask: if this source failed, how many weeks until it is back? That is the <b>time to recover</b> (TTR).', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' def'); rCoat(a, false);
      }, wait: 4000 },
      { line: N1.at('tts'), say: 'Then: how long can we keep selling with stock and other sources? That is the <b>time to survive</b> (TTS).', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' def'); rCoat(a, false);
      }, wait: 4000 },
      { line: N1.at('gap'), say: 'Coating takes <b>10 weeks</b> to recover but we survive only 4. Six exposed weeks put <b>¥1,200 million</b> of sales at risk.', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' gapb gapc'); rCoat(a, false);
        a.flash(kr.id('gapb'));
      }, wait: 4200 },
      { line: N1.at('h3', 'opt'), say: 'There are only a few levers: <b>shorten recovery</b> (a second source) or <b>lengthen survival</b> (buffer stock, substitutes).', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' gapb opt'); rCoat(a, false);
      }, wait: 4000 },
      { line: N1.at('fix'), say: 'Kumo qualifies a second coating supplier (TTR 4) and holds two more weeks of stock (TTS 6). The gap <b>closes</b>.', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' fixc'); rCoat(a, true);
      }, wait: 4200 },
      { line: N1.at('jit'), say: 'Steel, handles and cartons were already safe. Resilience is spent <b>only where TTR beats TTS</b>, so most of the chain stays lean.', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' jit'); rCoat(a, true);
      }, wait: 4000 },
      { line: N1.at('jit'), say: '¥46 million protects ¥1,200 million. Risk work is cheapest <b>before</b> the fire, not during it.', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' fixc moral'); rCoat(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Incoterms, customs and compliance ======================= */
  var N2 = notes('scm-trade', [
    ['h', '# Moving goods across a border'],
    ['lane', 'Seller → export customs → port → ship → port → import customs → buyer'],
    ['what', 'Incoterms 2020 (ICC): 11 rules for cost, risk and who clears customs'],
    ['b1', ''],
    ['h2', '# Where risk passes'],
    ['exw', 'EXW: at the seller\'s door; buyer does everything else'],
    ['fca', 'FCA: handed to the buyer\'s carrier, export cleared'],
    ['fob', 'FOB: on board the ship at the port of loading (sea only)'],
    ['cif', 'CIF: seller pays freight and insurance, but risk passes on board'],
    ['dap', 'DAP: at the buyer\'s place; buyer pays import duties'],
    ['ddp', 'DDP: seller pays everything, import duties too'],
    ['b2', ''],
    ['h3', '# Customs and compliance'],
    ['duty', 'HS code sets the duty rate; Japan values imports on a CIF basis'],
    ['comp', 'Export control, sanctions, forced labour, rules of origin']
  ]);
  var T_NODE = [['🏭', 'Seller site'], ['🛃', 'Export customs'], ['⚓', 'Port of loading'], ['🚢', 'Sea freight'], ['⚓', 'Port of arrival'], ['🛃', 'Import customs'], ['🏬', 'Buyer site']];
  var T_NX = function (k) { return 12 + k * 112; };
  /* rules: [name, risk-transfer x, cost-end x (seller pays to here), note] */
  var T_R = [['EXW', 112, 112], ['FCA', 236, 236], ['FOB', 348, 348], ['CIF', 348, 572], ['DAP', 790, 790, 'import duty: buyer'], ['DDP', 790, 790, 'import duty: seller']];
  var T_GOODS = 10000, T_FRT = 450, T_INS = 50, T_RATE = 4;
  var T_CIFV = T_GOODS + T_FRT + T_INS, T_DUTY = T_CIFV * T_RATE / 100;
  if (T_CIFV !== 10500 || T_DUTY !== 420 || T_R.length !== 6) throw new Error('scm-trade: data drifted');
  var kt = kit('t');
  var T_Y0 = 132, T_RH = 38, T_BX = 70;
  var tRow = function (r) {
    var x = T_R[r][1], c = T_R[r][2], y = T_Y0 + r * T_RH;
    return kt.box('n' + r, 12, y + 2, T_R[r][0], { w: 52, cls: 'scmc-tag blue' }) +
      kt.box('c' + r, T_BX, y + 25, '', { w: Math.max(6, c - T_BX), h: 7, cls: 'scma-cost' }) +
      kt.box('k' + r, T_BX, y + 3, x - T_BX > 70 ? '<span>seller</span>' : '', { w: Math.max(6, x - T_BX), h: 20, cls: 'scmc-span blue scma-risk' }) +
      kt.box('b' + r, x, y + 3, x < 780 ? '<span>buyer</span>' : '', { w: Math.max(0, 790 - x), h: 20, cls: 'scmc-span amber scma-risk' }) +
      kt.box('m' + r, x - 9, y + 2, '', { w: 18, h: 22, cls: 'scma-pin' }) +
      (T_R[r][3] ? kt.box('d' + r, 560, y + 1, T_R[r][3], { w: 170, cls: 'scmc-tag ' + (r === 4 ? 'amber' : 'blue') + ' scma-duty' }) : '');
  };
  var tIds = function (n) { var r = []; for (var k = 0; k < n; k++) { r.push('n' + k, 'c' + k, 'k' + k, 'b' + k, 'm' + k); if (T_R[k][3]) r.push('d' + k); } return r.join(' '); };
  var T_LANE = seq('p', 7);
  S.push({
    level: 'adv', id: 'scm-trade', title: 'Incoterms, Customs and Trade Compliance', pillar: 'Rules', file: 'trade.md',
    tag: 'An Incoterms rule says <b>who pays</b>, <b>who carries the risk</b> and <b>who clears customs</b> at each step of the journey.',
    code: N2.code,
    html:
      T_NODE.map(function (n, k) { return kt.box('p' + k, T_NX(k), 30, '<span class="scmc-ico">' + n[0] + '</span><b>' + n[1] + '</b>', { w: 102, h: 74, cls: 'scmc-node gray' }); }).join('') +
      [0, 1, 2, 3, 4, 5].map(tRow).join('') +
      kt.box('lg', 70, 108, '<span class="scma-key scma-risk"></span>risk: seller, then buyer · <span class="scma-key scma-cost"></span>costs the seller pays', { w: 720, cls: 'scmc-ax' }) +
      kt.box('inc', 70, 140, hd('Incoterms 2020') + '<div class="scma-cols">' + li('Published by the <b>ICC</b> (International Chamber of Commerce)') + li('<b>11 rules</b>, each a three-letter code plus a named place') +
        li('Say who pays each cost, where <b>risk</b> passes and who clears customs') + li('They do <b>not</b> say when ownership passes or how payment works') + '</div>', { w: 660, cls: 'card blue scmc-card' }) +
      kt.box('cifn', 420, 296, 'CIF: seller pays to the port of arrival, but the risk passed at loading', { w: 370, cls: 'scmc-tag red' }) +
      kt.box('duty', 40, 140, hd('Import duty on one coating shipment (¥ thousand)') + fld('Goods value', num(T_GOODS)) + fld('Freight + insurance', num(T_FRT) + ' + ' + num(T_INS)) +
        fld('Customs value (CIF basis)', num(T_CIFV)) + fld('Duty at ' + T_RATE + '% (example rate)', num(T_DUTY)), { w: 350, cls: 'card amber scmc-card' }) +
      kt.box('hs', 410, 140, hd('The HS code decides the rate') + li('<b>HS</b> (Harmonized System): a shared 6-digit product code, extended by each country') +
        li('Wrong code = wrong duty, fines and delays') + li('Duty is part of the <b>landed cost</b>'), { w: 350, cls: 'card gray scmc-card' }) +
      kt.box('comp', 410, 140, hd('Compliance checks') + li('<b>Export control</b>: some goods and tech need a licence') + li('<b>Sanctions</b>: screen every customer and partner') +
        li('<b>Forced labour</b>: some markets block goods made with it') + li('<b>Rules of origin</b>: meet them and an EPA can cut the duty to <b>0</b>', 'ok'), { w: 350, cls: 'card purple scmc-card' }) +
      kt.moral('Agree the rule and the place, then price the landed cost'),
    steps: [
      { line: N2.at('h', 'lane'), say: 'Kumo buys coating from an overseas supplier. The goods cross <b>seven stages</b>, and each one costs money and carries risk.', run: function (a) {
        kt.paint(a, T_LANE); a.send(kt.id('p0'), kt.id('p6'), 'coating');
      }, wait: 3600 },
      { line: N2.at('what'), say: '<b>Incoterms</b> are standard trade rules from the ICC. The current set, Incoterms 2020, has <b>11 rules</b>.', run: function (a) {
        kt.paint(a, T_LANE + ' inc');
      }, wait: 4000 },
      { line: N2.at('h2', 'exw'), say: 'Under <b>EXW</b> (ex works) the risk passes at the seller\'s door. The buyer arranges almost everything, even export clearance.', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(1)); a.flash(kt.id('m0'));
      }, wait: 4000 },
      { line: N2.at('fca', 'fob'), say: '<b>FCA</b>: risk passes when the goods reach the buyer\'s carrier. <b>FOB</b>: when they are on board the ship (sea only).', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(3));
      }, wait: 4000 },
      { line: N2.at('cif'), say: 'The classic trap: under <b>CIF</b> the seller pays freight and insurance to the far port, but the <b>risk passes on board</b> at loading.', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(4) + ' cifn'); a.flash(kt.id('m3'));
      }, wait: 4400 },
      { line: N2.at('dap', 'ddp'), say: '<b>DAP</b>: the seller delivers to the buyer\'s place, the buyer pays import duties. <b>DDP</b>: the seller pays those too.', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(6));
      }, wait: 4000 },
      { line: N2.at('h3', 'duty'), say: 'At import, the <b>HS code</b> sets the duty rate. Japan values imports on a <b>CIF basis</b>: 10,500 × 4% = ¥420 thousand.', run: function (a) {
        kt.paint(a, T_LANE + ' duty hs');
      }, wait: 4400 },
      { line: N2.at('comp'), say: 'Trade also needs <b>compliance</b>: export licences, sanctions screening, forced-labour rules. Meet the <b>rules of origin</b> and an EPA can remove the duty.', run: function (a) {
        kt.paint(a, T_LANE + ' duty comp');
      }, wait: 4400 },
      { line: N2.at('comp'), say: 'The rule you sign changes the <b>landed cost</b> and who is exposed when a container is lost. Choose it on purpose.', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(6) + ' moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Digital and AI use cases ======================= */
  var N3 = notes('scm-ai', [
    ['h', '# Where AI helps'],
    ['map', 'Plan, Source, Make, Deliver, Return: one use case each'],
    ['b1', ''],
    ['h2', '# Machine learning forecasts'],
    ['ml', 'Add drivers: price, promotions, weather, holidays'],
    ['res', 'WMAPE 10% → 8%, bias −5% → −1%'],
    ['ss', 'Less error → less safety stock: ¥300M → ¥240M'],
    ['b2', ''],
    ['h3', '# Beyond forecasts'],
    ['ct', 'Control tower: predicted ETA flags a late container'],
    ['twin', 'Digital twin: test a port closure before it happens'],
    ['gen', 'Generative AI: summarise exceptions, draft messages'],
    ['b3', ''],
    ['h4', '# Guardrails'],
    ['guard', 'Human approves, explain the drivers, watch for drift, clean data']
  ]);
  var A_STAT = 10, A_ML = 8, A_B0 = -5, A_B1 = -1, A_SS = 59, A_SSV = 300;
  var A_K = A_ML / A_STAT, A_SS2 = Math.round(A_SS * A_K), A_SSV2 = Math.round(A_SSV * A_K);
  var A_EXC = 300, A_TOP = 40, A_LATE = 6, A_OTIF = [96, 88, 94];
  if (A_SS2 !== 47 || A_SSV2 !== 240 || A_SSV - A_SSV2 !== 60) throw new Error('scm-ai: data drifted');
  var ka = kit('a');
  var A_P = [['Plan', 'ML forecasts', 'blue'], ['Source', 'Supplier risk alerts', 'amber'], ['Make', 'Predictive maintenance', 'purple'], ['Deliver', 'ETA prediction', 'green'], ['Return', 'Grading returns', 'red']];
  var A_TOPS = seq('t', 5), A_USES = seq('u', 5);
  var A_BOT = 380, A_SC = 18;
  S.push({
    level: 'adv', id: 'scm-ai', title: 'Digital and AI Use Cases', pillar: 'AI', file: 'ai.md',
    tag: 'AI pays off in a supply chain when it improves <b>one decision</b> inside a process, with a KPI to prove it.',
    code: N3.code,
    html:
      A_P.map(function (p, k) {
        return ka.box('t' + k, 16 + k * 155, 16, '<b>' + p[0] + '</b>', { w: 146, h: 44, cls: 'scmc-node ' + p[2] }) +
          ka.box('u' + k, 16 + k * 155, 68, p[1], { w: 146, cls: 'scmc-chip ' + p[2] });
      }).join('') +
      ka.box('cap', 30, 150, 'Forecast error (WMAPE) and bias, frying pans', { w: 340, cls: 'scmc-cap' }) +
      ka.box('base', 30, A_BOT, '', { w: 340, h: 2, cls: 'scmc-tl' }) +
      ka.bar('e0', 60, A_BOT, 70, A_STAT * A_SC, { cls: 'amber', html: '<span class="scma-bv">' + A_STAT + '%</span>' }) +
      ka.bar('e1', 150, A_BOT, 70, A_ML * A_SC, { cls: 'green', html: '<span class="scma-bv">' + A_ML + '%</span>' }) +
      ka.box('el0', 40, A_BOT + 4, 'statistical', { w: 110, cls: 'scmc-ax scmc-c' }) +
      ka.box('el1', 130, A_BOT + 4, 'ML + drivers', { w: 110, cls: 'scmc-ax scmc-c' }) +
      ka.box('bias', 250, 200, hd('Bias') + fld('Before', A_B0 + '%') + fld('After', A_B1 + '%'), { w: 130, cls: 'card blue scmc-card' }) +
      ka.box('drv', 400, 150, hd('What the model learns from') + li('Price and promotions') + li('Weather and holidays') + li('Store openings, web traffic') + li('Past sales by store and week'), { w: 380, cls: 'card purple scmc-card' }) +
      ka.box('ssc', 400, 150, hd('From error to cash') + fld('Safety stock per item', A_SS + ' → ' + A_SS2) + fld('Safety stock value', '¥' + A_SSV + 'M → ¥' + A_SSV2 + 'M') +
        li('Safety stock grows with error: ' + A_ML + ' ÷ ' + A_STAT + ' = ' + Math.round(A_K * 100) + '% of before') + li('<b>¥' + (A_SSV - A_SSV2) + 'M</b> of cash freed', 'ok'), { w: 380, cls: 'card green scmc-card' }) +
      ka.box('ct', 30, 150, hd('Control tower') + li('Container from the coating supplier: predicted <b>' + A_LATE + ' days late</b>', 'bad') +
        li('3 customer orders at risk, ranked by value') + li('Planner sees it <b>before</b> the ship is overdue'), { w: 360, cls: 'card amber scmc-card' }) +
      ka.box('twin', 410, 150, hd('Digital twin: what if?') + fld('Port closed 2 weeks', 'OTIF ' + A_OTIF[0] + '% → ' + A_OTIF[1] + '%') + fld('With reroute plan', 'OTIF ' + A_OTIF[2] + '%') +
        li('A model of the network to test plans safely'), { w: 370, cls: 'card blue scmc-card' }) +
      ka.box('gen', 30, 150, hd('Generative AI assistant') + li(A_EXC + ' exceptions this week → summary of the top <b>' + A_TOP + '</b> by revenue') +
        li('Drafts a supplier e-mail with the facts and dates') + li('A planner checks and sends: it <b>never sends on its own</b>', 'ok'), { w: 360, cls: 'card purple scmc-card' }) +
      ka.box('guard', 410, 150, hd('Guardrails') + li('<b>Human in the loop</b> for orders and money') + li('<b>Explain</b> the drivers behind each forecast') +
        li('<b>Monitor drift</b>: accuracy by week, retrain when it falls') + li('<b>Data quality</b> first: bad lead times beat any model'), { w: 370, cls: 'card red scmc-card' }) +
      ka.moral('Tie each AI use case to one decision and one KPI'),
    steps: [
      { line: N3.at('h', 'map'), say: 'Each SCOR process has a proven use case: forecasts, supplier alerts, <b>predictive maintenance</b>, ETAs, returns.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES); ka.mark(a, A_TOPS, A_TOPS, 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('h2', 'ml'), say: 'Start with forecasting. A <b>machine learning</b> model learns how price, promotions and weather move sales.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 el0 drv'); ka.mark(a, A_TOPS, 't0', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('res'), say: 'In a pilot, error falls from <b>10% to 8%</b> and bias from −5% to −1%. The model is tested on months it never saw.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 e1 el0 el1 bias drv'); ka.mark(a, A_TOPS, 't0', 'scmc-on'); a.flash(ka.id('e1'));
      }, wait: 4000 },
      { line: N3.at('ss'), say: 'Why it matters: safety stock grows with error. 20% less error means about 20% less buffer: <b>¥60 million</b> freed.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 e1 el0 el1 bias ssc'); ka.mark(a, A_TOPS, 't0', 'scmc-on');
      }, wait: 4200 },
      { line: N3.at('h3', 'ct'), say: 'A <b>control tower</b> predicts arrival times from ship positions and port delays, and flags a container 6 days late.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' ct'); ka.mark(a, A_TOPS, 't3', 'scmc-on');
      }, wait: 4000 },
      { line: N3.at('twin'), say: 'A <b>digital twin</b> is a model of the network. Close a port for two weeks in the model: OTIF falls to 88%, the reroute plan keeps 94%.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' ct twin'); ka.mark(a, A_TOPS, 't0 t3', 'scmc-on');
      }, wait: 4200 },
      { line: N3.at('gen'), say: '<b>Generative AI</b> helps planners read: it summarises 300 exceptions and drafts messages. A person checks and sends.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' gen twin'); ka.mark(a, A_TOPS, A_TOPS, 'scmc-on');
      }, wait: 4000 },
      { line: N3.at('h4', 'guard'), say: 'Guardrails: a <b>human approves</b> orders and money, forecasts are explained, accuracy is watched for drift, and data comes first.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' gen guard'); ka.mark(a, A_TOPS, '', 'scmc-on');
      }, wait: 4200 },
      { line: N3.at('guard'), say: 'Pick the decision, pick the KPI, run a pilot against a baseline. Only then <b>scale</b>.', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 e1 el0 el1 bias ssc moral'); ka.mark(a, A_TOPS, 't0', 'scmc-on');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-risk': {
      facts: [
        ['TTR', 'Time to recover: how long a failed site or supplier needs to return to full output.'],
        ['TTS', 'Time to survive: how long you can meet demand without that source, using stock and alternatives.'],
        ['Single source', 'Only one approved supplier for a part, by choice or because no other exists.'],
        ['Tier-n mapping', 'Finding your suppliers\' suppliers, where hidden shared sources sit.'],
        ['BCP', 'Business continuity plan: how a company keeps critical work going during a disruption.']
      ],
      pitfalls: [
        'Mapping only tier-1 suppliers and missing a shared tier-2 plant.',
        'Adding buffer stock to every part instead of the exposed few.',
        'Qualifying a second source on paper but never ordering from it, so it cannot ramp when needed.'
      ],
      uses: [
        'A yearly risk review that ranks parts by revenue at risk.',
        'Making the business case for dual sourcing to the CFO.',
        'Choosing which parts get strategic stock before a known risk such as a typhoon season.'
      ],
      interview: [
        { q: 'How would you find the riskiest parts in a supply chain?', a: 'For each part, estimate time to recover and time to survive. Where recovery is longer than survival, multiply the gap by the revenue that depends on the part. Rank by that number.' },
        { q: 'Is dual sourcing always better?', a: 'No. It costs money, can split volume and weaken prices, and needs real orders to stay ready. Use it where the exposure justifies it.' }
      ]
    },
    'scm-trade': {
      facts: [
        ['Incoterms 2020', 'The ICC\'s current set of 11 trade terms: EXW, FCA, CPT, CIP, DAP, DPU, DDP, FAS, FOB, CFR, CIF.'],
        ['FOB / CIF', 'Sea and inland waterway rules; under both, risk passes when goods are on board at the port of loading.'],
        ['HS code', 'Harmonized System: the shared 6-digit product classification used by customs worldwide.'],
        ['Landed cost', 'Product price plus freight, insurance, duties, fees and handling to get it to your site.'],
        ['EPA', 'Economic partnership agreement: can cut duties for goods that meet its rules of origin.']
      ],
      pitfalls: [
        'Thinking CIF means the seller carries the risk all the way: risk passes at loading.',
        'Using FOB for container shipments handed over at an inland depot, where FCA fits better.',
        'Writing only the code without a precise named place.'
      ],
      uses: [
        'Comparing two suppliers by landed cost instead of unit price.',
        'Deciding who insures the goods in a new supply contract.',
        'Checking that rules-of-origin paperwork is in place to claim a lower duty.'
      ],
      interview: [
        { q: 'Under CIF, who carries the risk while the ship is at sea?', a: 'The buyer. The seller pays freight and minimum insurance to the destination port, but risk passes when the goods are on board at the port of loading.' },
        { q: 'What do Incoterms not cover?', a: 'They do not say when ownership passes, how or when payment is made, or what happens if the contract is broken. The sales contract covers those.' }
      ]
    },
    'scm-ai': {
      facts: [
        ['ML forecasting', 'Models that learn how drivers such as price, promotions and weather change demand.'],
        ['Control tower', 'A shared view of orders, stock and shipments with alerts and predicted delays.'],
        ['Digital twin', 'A model of the supply network used to test plans and disruptions safely.'],
        ['Model drift', 'Accuracy falls as the world changes away from the training data.'],
        ['Human in the loop', 'A person reviews and approves actions with money or customer impact.']
      ],
      pitfalls: [
        'Buying an AI tool before naming the decision and the KPI it should improve.',
        'Training on dirty data: wrong lead times and stockouts that look like low demand.',
        'Letting a model place orders or send messages with no human check.'
      ],
      uses: [
        'A machine learning forecast pilot on one category, measured against the current forecast.',
        'Predicted ETAs that warn planners before a shipment is late.',
        'A generative AI assistant that summarises exception lists for planners.'
      ],
      interview: [
        { q: 'How would you prove an AI forecast is worth it?', a: 'Run it in parallel with the current forecast on the same items, measure error and bias on unseen months, then translate the improvement into safety stock and service.' },
        { q: 'What guardrails would you put on a planning assistant?', a: 'A human approves orders and messages, outputs cite the data used, accuracy is monitored for drift, and access follows the same rules as the systems it reads.' }
      ]
    }
  });
})();
