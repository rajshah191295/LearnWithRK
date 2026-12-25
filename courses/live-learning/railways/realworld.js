/* Transportation & Railways track: Real world lessons (level 'pro'): a morning disruption in the control centre,
 * a Japan-market client case on the future of a rural line, and a client project adding bank-card tap for visitors.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at), so the Japanese
 * copy stays aligned. Every step paints its full end state (kit().paint), so a deep link matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; Japan facts are general, as of 2026.
 * CSS: realworld.css (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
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

  var STN = ['Central', 'Kita', 'Midori', 'Oka', 'Sakura', 'Hoshino-mori'];
  var SX = [70, 202, 334, 466, 598, 730];

  /* ======================= 1. A morning disruption ======================= */
  var N1 = notes('rw-incident', [
    ['h', '# 07:42 signal failure, Midori–Oka (Hoshino line)'],
    ['fail', 'Signals fail safe: every signal in the section shows red'],
    ['protect', '07:43 Stop trains in the area, tell every driver, send the repair team'],
    ['info', '07:45 First message on app, displays and announcements'],
    ['turn', '07:55 Short-turn service: Central–Midori and Oka–Hoshino-mori'],
    ['alt', '08:00 Alternative transport (振替輸送): the Asahi line accepts our tickets'],
    ['b1', ''],
    ['h2', '# Back to normal'],
    ['fix', '08:50 Damaged cable found and replaced; 09:10 through trains restart'],
    ['recover', '09:40 Timetable back to plan; delay certificates (遅延証明書) online'],
    ['b2', ''],
    ['h3', '# After-action review'],
    ['review', 'Worked: first message in 3 min. Missed: no restart estimate for 25 min'],
    ['act', 'Actions: spare cable at Oka, estimate within 10 min, drill twice a year']
  ]);
  var I_FLOW = [12000, 13000, 8000];                 /* trips that needed the Midori–Oka section, per 30 minutes from 07:42 */
  var I_T = ['07:42', '07:45', '07:55', '08:00', '09:10', '09:40'];
  var I_SHUT = [[0, 2, 12], [3, 5, 14]];             /* short-turn shuttles: from station, to station, round-trip minutes */
  var I_HW = 6;
  if (sum(I_FLOW) !== 33000 || Math.ceil(I_SHUT[0][2] / I_HW) !== 2 || Math.ceil(I_SHUT[1][2] / I_HW) !== 3) throw new Error('rw-incident: data drifted');
  var ki = kit('inc');
  var iStations = SX.map(function (x, k) {
    return ki.box('s' + k, x - 9, 81, '', { w: 18, h: 18, cls: 'trailways-dot blue' }) +
      ki.box('l' + k, x - 60, 106, STN[k], { w: 120, cls: 'trailways-stn' });
  }).join('');
  var I_MAP = 'track s0 s1 s2 s3 s4 s5 l0 l1 l2 l3 l4 l5';
  var I_TL = I_T.map(function (t, k) { return 't' + k; }).join(' ');
  var iTime = function (a, upto) { I_T.forEach(function (t, k) { ki.tone(a, 't' + k, k <= upto ? 'amber' : 'gray'); }); ki.mark(a, I_TL, upto >= 0 ? 't' + upto : '', 'trailways-on'); };
  S.push({
    level: 'pro', id: 'rw-incident', title: 'Morning Disruption: Inside the Control Centre', pillar: 'Incident', file: 'incident.md',
    tag: 'A signal fails at 07:42. The control centre must <b>protect</b>, <b>inform</b>, keep <b>part of the line</b> running and then <b>learn</b> from it.',
    code: N1.code,
    html: svg(ki.wire('track', 'M 70 90 L 730 90', { cls: 'trailways-track', marker: 'none' }) +
        ki.wire('gapw', 'M 334 90 L 466 90', { cls: 'trailways-wred trailways-thick', marker: 'none' }) +
        ki.wire('sh0', 'M 70 90 L 334 90', { cls: 'trailways-wgreen trailways-thick', marker: 'none' }) +
        ki.wire('sh1', 'M 466 90 L 730 90', { cls: 'trailways-wgreen trailways-thick', marker: 'none' }) +
        ki.wire('alt', 'M 334 112 C 334 150 466 150 466 112', { cls: 'trailways-wamber trailways-dash' })) +
      iStations +
      ki.box('x', 389, 79, '✕', { w: 22, h: 22, cls: 'trailways-x' }) +
      ki.box('altl', 280, 146, 'Asahi line accepts tickets', { w: 240, cls: 'trailways-tag amber' }) +
      I_T.map(function (t, k) { return ki.box('t' + k, 40 + k * 122, 368, t, { w: 100, cls: 'trailways-time gray' }); }).join('') +
      ki.box('c1', 40, 186, hd('Fail-safe') + li('A broken cable makes the section look occupied, so the signals show <b>red</b>. Unsafe never wins.'), { w: 360, cls: 'card red trailways-card' }) +
      ki.box('c2', 420, 186, hd('Protect first') + li('Stop trains near the section.') + li('Tell every driver; send the repair team.'), { w: 340, cls: 'card red trailways-card' }) +
      ki.box('c3', 40, 186, hd('First message, 07:45') + li('“Trains are stopped between Midori and Oka because of a signal fault. Next update by 08:00.”'), { w: 400, cls: 'card blue trailways-card' }) +
      ki.box('c4', 40, 186, hd('Short-turn service') + '<div class="field"><i>Central–Midori: every ' + I_HW + ' min</i><b>' + Math.ceil(I_SHUT[0][2] / I_HW) + ' trains</b></div><div class="field"><i>Oka–Hoshino-mori: every ' + I_HW + ' min</i><b>' + Math.ceil(I_SHUT[1][2] / I_HW) + ' trains</b></div>' + li('Other trains wait in sidings.'), { w: 400, cls: 'card green trailways-card' }) +
      ki.box('c5', 460, 186, hd('Trips hit') + I_FLOW.map(function (v, k) { return '<div class="field"><i>Slot ' + (k + 1) + ' (30 min)</i><b>' + num(v) + '</b></div>'; }).join('') + '<div class="field"><i>Total</i><b>' + num(sum(I_FLOW)) + '</b></div>', { w: 300, cls: 'card amber trailways-card' }) +
      ki.box('c6', 40, 186, hd('Recovery') + li('Trains and crews are in the wrong places: cancel a few trips to reset the plan.') + li('Delay certificates (遅延証明書) go online for schools and employers.'), { w: 440, cls: 'card green trailways-card' }) +
      ki.box('c7', 40, 186, hd('Worked') + li('First message in <b>3 min</b>.') + li('Shuttles on both sides by 07:55.'), { w: 340, cls: 'card green trailways-card' }) +
      ki.box('c8', 400, 186, hd('To improve') + li('No restart estimate for <b>25 min</b>.') + li('Actions: spare cable at Oka, estimate within 10 min, drills twice a year.'), { w: 360, cls: 'card amber trailways-card' }) +
      ki.moral('Protect, inform, run what you can, then learn'),
    steps: [
      { line: N1.at('h', 'fail'), say: 'At <b>07:42</b> a signal cable fails between Midori and Oka. Signalling is <b>fail-safe</b>: the section looks occupied and every signal shows red.', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c1'); ki.wires(a, 'track gapw'); iTime(a, 0); a.flash(ki.id('x'));
      }, wait: 4200 },
      { line: N1.at('protect'), say: 'Controllers <b>protect</b> first: stop trains near the section, tell every driver what is happening and send the repair team.', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c1 c2'); ki.wires(a, 'track gapw'); iTime(a, 0);
      }, wait: 4000 },
      { line: N1.at('info'), say: 'By <b>07:45</b> the first message is on the app, the station displays and the announcements, with a time for the <b>next update</b>.', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c3'); ki.wires(a, 'track gapw'); iTime(a, 1);
      }, wait: 4000 },
      { line: N1.at('turn'), say: 'At <b>07:55</b> the line runs as two <b>short-turn</b> shuttles on either side of the fault. The rest of the trains wait in sidings.', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c4'); ki.wires(a, 'track gapw sh0 sh1'); iTime(a, 2);
      }, wait: 4200 },
      { line: N1.at('alt'), say: 'From <b>08:00</b>, the neighbouring Asahi line accepts Hoshino tickets: <b>振替輸送</b>, an alternative route agreed between railways.', run: function (a) {
        ki.paint(a, I_MAP + ' x altl ' + I_TL + ' c4 c5'); ki.wires(a, 'track gapw sh0 sh1 alt'); iTime(a, 3);
      }, wait: 4400 },
      { line: N1.at('h2', 'fix'), say: 'The team finds a damaged cable and replaces it. After tests, <b>through trains restart at 09:10</b>. In all, ' + num(sum(I_FLOW)) + ' trips needed that section.', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' c5'); ki.wires(a, 'track'); iTime(a, 4);
      }, wait: 4200 },
      { line: N1.at('recover'), say: 'Trains and crews are now in the wrong places, so a few trips are cancelled to reset the plan. By <b>09:40</b> the timetable is normal again.', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' c6'); ki.wires(a, 'track'); iTime(a, 5);
      }, wait: 4200 },
      { line: N1.at('h3', 'review', 'act'), say: 'The <b>after-action review</b> looks for causes, not culprits: the first message was fast, but riders waited 25 minutes for a restart estimate.', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' c7 c8'); ki.wires(a, 'track'); iTime(a, 5);
      }, wait: 4400 },
      { line: N1.at('protect', 'info', 'turn'), say: 'Every disruption follows the same order: <b>protect</b>, <b>inform</b>, run what you can, recover, and then <b>learn</b>.', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' moral'); ki.wires(a, 'track sh0 sh1'); iTime(a, 5);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The future of a local line ======================= */
  var N2 = notes('rw-local', [
    ['h', '# Client: Mikan Prefecture · the Mikan line (30 km, 8 stations)'],
    ['riders', '800 riders a day, average trip 15 km'],
    ['dens', 'Transport density (輸送密度) = 800 × 15 ÷ 30 = 400 riders per km per day'],
    ['money', 'Revenue ¥120m, cost ¥480m: loss ¥360m a year'],
    ['jp', 'Japan: rural population falling; many local lines lose money'],
    ['b1', ''],
    ['h2', '# Options (public cost a year, example)'],
    ['sep', 'Upper–lower separation: public owns the track; ¥330m'],
    ['brt', 'BRT on the old track bed: ¥120m'],
    ['bus', 'Ordinary buses on roads: ¥30m, but slower and fewer riders'],
    ['score', 'Weighted score: cost 40, service 30, resilience 15, acceptance 15'],
    ['rec', 'Recommend: BRT trial with clear rider and cost targets']
  ]);
  var L_RIDE = 800, L_TRIP = 15, L_KM = 30, L_DENS = L_RIDE * L_TRIP / L_KM;
  var L_REV = 120, L_COST = [['Track & stations', 220, 'gray'], ['Trains & operations', 260, 'blue']];
  var L_CT = sum(L_COST.map(function (r) { return r[1]; })), L_LOSS = L_CT - L_REV;
  var L_SEPREV = 150, L_SEP = L_COST[0][1] + (L_COST[1][1] - L_SEPREV);
  var L_BRT = 80 + (150 - 110), L_BUS = 100 - 70;
  var L_W = [40, 30, 15, 15];
  var L_OPT = [['Keep as is', [1, 3, 2, 5], L_LOSS], ['Separation', [2, 4, 2, 5], L_SEP], ['BRT', [4, 4, 4, 3], L_BRT], ['Bus', [5, 2, 3, 1], L_BUS]];
  var lScore = function (s) { return sum(s.map(function (v, k) { return v * L_W[k]; })); };
  var L_SC = L_OPT.map(function (o) { return lScore(o[1]); });
  if (L_DENS !== 400 || L_CT !== 480 || L_LOSS !== 360 || L_SEP !== 330 || L_BRT !== 120 || L_BUS !== 30 || sum(L_W) !== 100 ||
      L_SC.join() !== '235,305,385,320') throw new Error('rw-local: data drifted');
  var kl = kit('local');
  var L_SX = [60, 155, 250, 345, 440, 535, 630, 725];
  var lMap = L_SX.map(function (x, k) { return kl.box('s' + k, x - 8, 72, '', { w: 16, h: 16, cls: 'trailways-dot green' }); }).join('');
  var L_MAP = 'track ' + L_SX.map(function (x, k) { return 's' + k; }).join(' ') + ' ttl';
  var lBar = function (k, y, v, label, tone) {
    return kl.box(k + 'l', 40, y, label, { w: 170, cls: 'trailways-cap trailways-r' }) +
      kl.box(k, 220, y - 4, '¥' + v + 'm', { w: Math.max(40, Math.round(v * 1.1)), h: 26, cls: 'trailways-seg ' + tone });
  };
  var L_BARS = ['bA', 'bB', 'bC', 'bD'];
  S.push({
    level: 'pro', id: 'rw-local', title: 'Japan Market: The Future of a Local Line', pillar: 'Japan', file: 'local-line.md',
    tag: 'A prefecture asks what to do with a loss-making rural line. Start from <b>riders and public cost</b>, then compare rail, <b>BRT</b> and bus fairly.',
    code: N2.code,
    html: svg(kl.wire('track', 'M 60 80 L 725 80', { cls: 'trailways-track', marker: 'none' })) +
      lMap +
      kl.box('ttl', 220, 28, 'Mikan line · ' + L_KM + ' km · 8 stations', { w: 360, cls: 'trailways-tag green' }) +
      kl.box('k1', 40, 130, hd('Riders') + '<div class="field"><i>Riders a day</i><b>' + num(L_RIDE) + '</b></div><div class="field"><i>Average trip</i><b>' + L_TRIP + ' km</b></div>', { w: 330, cls: 'card blue trailways-card' }) +
      kl.box('k2', 400, 130, hd('Transport density (輸送密度)') + '<div class="field"><i>' + L_RIDE + ' × ' + L_TRIP + ' ÷ ' + L_KM + '</i><b>' + L_DENS + '</b></div>' + li('Riders per km of line per day: a standard way to compare lines in Japan.'), { w: 360, cls: 'card purple trailways-card' }) +
      kl.box('k3', 40, 130, hd('One year, ¥m') + '<div class="field"><i>Fare revenue</i><b>' + L_REV + '</b></div>' + L_COST.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join('') + '<div class="field"><i>Loss</i><b>' + L_LOSS + '</b></div>', { w: 330, cls: 'card red trailways-card' }) +
      kl.box('k4', 400, 130, hd('Japan context') + li('JR was split into regional companies in 1987.') + li('Rural populations are falling, and many local lines lose money.'), { w: 360, cls: 'card gray trailways-card' }) +
      lBar('bA', 140, L_LOSS, 'Keep as is', 'red') + lBar('bB', 180, L_SEP, 'Separation', 'amber') + lBar('bC', 220, L_BRT, 'BRT', 'green') + lBar('bD', 260, L_BUS, 'Bus', 'blue') +
      kl.box('n1', 40, 300, hd('Upper–lower separation') + li('The prefecture and towns own the track; the operator runs trains. Total cost barely moves, but who pays becomes clear.'), { w: 720, cls: 'card amber trailways-card' }) +
      kl.box('n2', 40, 300, hd('BRT on the track bed') + li('Buses on a dedicated road where the rails were. After the 2011 earthquake, JR East rebuilt two damaged coastal lines this way.'), { w: 720, cls: 'card green trailways-card' }) +
      kl.box('n3', 40, 300, hd('Ordinary buses') + li('Cheapest, but slower in traffic and often loses riders: the line can disappear from people’s minds.'), { w: 720, cls: 'card blue trailways-card' }) +
      kl.box('sc', 40, 130, hd('Weighted score (cost 40 · service 30 · resilience 15 · acceptance 15)') +
        L_OPT.map(function (o, k) { return '<div class="field"' + (k === 2 ? ' id="' + kl.id('best') + '"' : '') + '><i>' + o[0] + ' · ' + o[1].join(' / ') + '</i><b>' + L_SC[k] + '</b></div>'; }).join(''), { w: 480, cls: 'card gray trailways-card' }) +
      kl.box('rec', 540, 130, hd('Recommendation') + li('Run a <b>BRT trial</b> with rider and cost targets.') + li('Review after one year with the towns.'), { w: 220, cls: 'card green trailways-card' }) +
      kl.moral('Compare options by riders served and public cost, not by mode'),
    steps: [
      { line: N2.at('h', 'riders'), say: '<b>Mikan Prefecture</b> (fictional) hires you to advise on its rural line: ' + L_KM + ' km, 8 stations and <b>' + L_RIDE + ' riders a day</b>.', run: function (a) {
        kl.paint(a, L_MAP + ' k1'); kl.wires(a, 'track');
      }, wait: 4000 },
      { line: N2.at('dens'), say: 'Japan compares lines by <b>transport density</b>: riders × distance ÷ line length. Here it is <b>' + L_DENS + '</b> riders per km per day, very low for rail.', run: function (a) {
        kl.paint(a, L_MAP + ' k1 k2'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('money'), say: 'Fares bring <b>¥' + L_REV + 'm</b> a year, but track and trains cost <b>¥' + L_CT + 'm</b>. The line loses <b>¥' + L_LOSS + 'm</b>, and most of its cost is fixed.', run: function (a) {
        kl.paint(a, L_MAP + ' k3 k4'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('jp'), say: 'This is a national pattern: since <b>JR was split up in 1987</b>, rural populations have kept falling and many local lines lose money.', run: function (a) {
        kl.paint(a, L_MAP + ' k3 k4'); kl.wires(a, 'track'); a.flash(kl.id('k4'));
      }, wait: 4000 },
      { line: N2.at('h2', 'sep'), say: 'Option one: <b>upper–lower separation</b>. Public bodies own the track and the operator runs trains. Public cost: <b>¥' + L_SEP + 'm</b>, not much less.', run: function (a) {
        kl.paint(a, L_MAP + ' bAl bA bBl bB n1'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('brt'), say: 'Option two: <b>BRT</b>, buses on a dedicated road on the old track bed. Frequent, reliable and much cheaper: <b>¥' + L_BRT + 'm</b> a year.', run: function (a) {
        kl.paint(a, L_MAP + ' bAl bA bBl bB bCl bC n2'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('bus'), say: 'Option three: ordinary buses on roads, only <b>¥' + L_BUS + 'm</b>. But they are slower in traffic and usually lose riders.', run: function (a) {
        kl.paint(a, L_MAP + ' bAl bA bBl bB bCl bC bDl bD n3'); kl.wires(a, 'track');
      }, wait: 4000 },
      { line: N2.at('score', 'rec'), say: 'Score each option on cost, service, disaster resilience and local acceptance. <b>BRT</b> leads with <b>' + L_SC[2] + '</b>, so you recommend a trial with clear targets.', run: function (a) {
        kl.paint(a, L_MAP + ' sc rec'); kl.wires(a, 'track'); a.flash(kl.id('best'));
      }, wait: 4600 },
      { line: N2.at('dens', 'score'), say: 'The answer is never “rail at any cost” or “close it”: it is the option that serves the riders at a cost the towns can carry.', run: function (a) {
        kl.paint(a, L_MAP + ' sc rec moral'); kl.wires(a, 'track');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Tap-to-ride for visitors ======================= */
  var N3 = notes('rw-tap', [
    ['h', '# Client: Sakuragawa Railway, a line in a tourist area'],
    ['pain', 'Visitors queue at ticket machines; peak queue 15 min'],
    ['data', '300,000 visitor trips a year; 70% buy paper tickets'],
    ['opts', 'Options: visitor IC card, QR tickets, contactless credit-card tap'],
    ['arch', 'Tap → gate reader → payment platform → back office prices the day → charge'],
    ['b1', ''],
    ['h2', '# Business case (¥m, example)'],
    ['case', 'Set-up 50; yearly benefit 35 − running cost 9 = 26; payback about 2 years'],
    ['pilot', 'Pilot: 3 stations, 3 months; KPIs: tap share, queue time, gate speed'],
    ['result', 'Result: tap share 22%, queue 15 → 6 min, tap gates slower than IC'],
    ['roll', 'Roll out in two phases; keep IC fast lanes; train staff']
  ]);
  var T_CAP = [20, 30], T_RUN = 9, T_BEN = [6, 5, 60000 * 400 / 1e6];
  var T_SET = sum(T_CAP), T_NET = sum(T_BEN) - T_RUN, T_PAY = Math.round(10 * T_SET / T_NET) / 10;
  var T_Q = [15, 6], T_SPD = [45, 30], T_SHARE = 22;
  if (T_SET !== 50 || sum(T_BEN) !== 35 || T_NET !== 26 || T_PAY !== 1.9 || T_SHARE > 100) throw new Error('rw-tap: data drifted');
  var kt = kit('tap');
  var T_QN = 8;
  var tQueue = ''; for (var q = 0; q < T_QN; q++) tQueue += kt.box('p' + q, 150 + q * 32, 70, '🧳', { w: 30, cls: 'trailways-home' });
  var tQ = function (n) { var o = []; for (var k = 0; k < n; k++) o.push('p' + k); return o.join(' '); };
  var T_ARCH = [['cd', '💳', 'Card or phone'], ['rd', '🚧', 'Gate reader'], ['pp', '🌐', 'Payment platform'], ['bo', '🧮', 'Back office'], ['ch', '🏦', 'Charge the card']];
  var T_ARCHK = T_ARCH.map(function (n) { return n[0]; }).join(' ');
  S.push({
    level: 'pro', id: 'rw-tap', title: 'Client Project: Tap-to-Ride for Visitors', pillar: 'Client project', file: 'tap-to-ride.md',
    tag: 'A regional railway wants visitors to <b>tap a bank card</b> at the gate. You build the case, run a <b>pilot</b> and plan the rollout.',
    code: N3.code,
    html: svg(T_ARCH.slice(1).map(function (n, k) { return kt.wire('aw' + k, 'M ' + (162 + k * 152) + ' 84 L ' + (180 + k * 152) + ' 84', {}); }).join('')) +
      kt.box('tm', 40, 56, '<span class="trailways-ico">🎫</span><b>Ticket machine</b>', { w: 100, h: 64, cls: 'trailways-node gray' }) +
      tQueue +
      kt.box('gt', 440, 56, '<span class="trailways-ico">🚧</span><b>Gates</b>', { w: 90, h: 64, cls: 'trailways-node blue' }) +
      kt.box('k1', 560, 46, hd('The pain') + '<div class="field"><i>Peak queue</i><b>' + T_Q[0] + ' min</b></div>' + li('Staff spend the morning explaining fares.'), { w: 210, cls: 'card red trailways-card' }) +
      kt.box('k2', 40, 160, hd('Discovery') + '<div class="field"><i>Visitor trips a year</i><b>300,000</b></div><div class="field"><i>Paper tickets</i><b>70%</b></div>' + li('Most visitors carry a contactless bank card or phone.'), { w: 360, cls: 'card blue trailways-card' }) +
      kt.box('o1', 40, 160, hd('Visitor IC card') + li('Fast at gates, but one more thing to buy and top up.'), { w: 230, cls: 'card gray trailways-card' }) +
      kt.box('o2', 285, 160, hd('QR tickets') + li('Good for tour passes; needs scanners and an app.'), { w: 230, cls: 'card gray trailways-card' }) +
      kt.box('o3', 530, 160, hd('Bank-card tap') + li('Nothing to buy: tap the card visitors already have.'), { w: 230, cls: 'card green trailways-card' }) +
      T_ARCH.map(function (n, k) { return kt.box(n[0], 30 + k * 152, 50, '<span class="trailways-ico">' + n[1] + '</span><b>' + n[2] + '</b>', { w: 132, h: 68, cls: 'trailways-node blue' }); }).join('') +
      kt.box('k3', 40, 150, hd('Unlike IC cards') + li('The value is not on the card: the reader checks the card online and the back office works out the day’s fares later.') + li('So the network and the platform must be very reliable.'), { w: 720, cls: 'card amber trailways-card' }) +
      kt.box('k4', 40, 150, hd('Business case, ¥m') + '<div class="field"><i>Set-up: readers ' + T_CAP[0] + ' + systems ' + T_CAP[1] + '</i><b>' + T_SET + '</b></div>' +
        '<div class="field"><i>Yearly benefit: cash handling ' + T_BEN[0] + ' + staff time ' + T_BEN[1] + ' + extra trips ' + T_BEN[2] + '</i><b>' + sum(T_BEN) + '</b></div>' +
        '<div class="field"><i>Yearly running cost (fees, platform)</i><b>' + T_RUN + '</b></div><div class="field"><i>Net a year · payback</i><b>' + T_NET + ' · ' + T_PAY + ' years</b></div>', { w: 720, cls: 'card green trailways-card' }) +
      kt.box('k5', 40, 160, hd('Pilot: 3 stations, 3 months') + li('Tap share of visitor trips') + li('Queue time at the peak') + li('People per minute through a gate') + li('Failed taps'), { w: 360, cls: 'card purple trailways-card' }) +
      kt.box('k6', 420, 160, hd('Pilot results') + '<div class="field"><i>Tap share</i><b>' + T_SHARE + '%</b></div><div class="field"><i>Peak queue</i><b>' + T_Q[0] + ' → ' + T_Q[1] + ' min</b></div><div class="field"><i>Gate speed IC / tap</i><b>' + T_SPD[0] + ' / ' + T_SPD[1] + ' per min</b></div>', { w: 340, cls: 'card green trailways-card' }) +
      kt.box('k7', 40, 160, hd('Rollout') + li('<b>Phase 1</b>: the 5 busiest visitor stations') + li('<b>Phase 2</b>: all stations') + li('Keep <b>IC-only fast lanes</b> for commuters; train staff on refunds.'), { w: 400, cls: 'card blue trailways-card' }) +
      kt.box('k8', 460, 160, hd('Japan context') + li('Visitor numbers reached new records after travel reopened.') + li('A growing number of Japanese railways now accept bank-card tap next to IC cards.'), { w: 300, cls: 'card gray trailways-card' }) +
      kt.moral('Prove it with a small pilot, then scale what the data supports'),
    steps: [
      { line: N3.at('h', 'pain'), say: '<b>Sakuragawa Railway</b> (fictional) serves a tourist area. Every morning visitors queue at ticket machines, up to <b>' + T_Q[0] + ' minutes</b>.', run: function (a) {
        kt.paint(a, 'tm gt k1 ' + tQ(T_QN)); kt.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('data'), say: 'Discovery adds the facts: <b>300,000</b> visitor trips a year, 70% on paper tickets, and most visitors carry a contactless bank card or phone.', run: function (a) {
        kt.paint(a, 'tm gt k1 k2 ' + tQ(T_QN)); kt.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('opts'), say: 'Three options: sell a visitor IC card, issue QR tickets, or let people <b>tap the bank card</b> they already have. The client picks bank-card tap.', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(T_QN) + ' o1 o2 o3'); kt.wires(a, ''); a.flash(kt.id('o3'));
      }, wait: 4200 },
      { line: N3.at('arch'), say: 'Unlike an IC card, the value is not on the card. The reader checks the card <b>online</b>, and a back office prices the day’s trips and charges the card.', run: function (a) {
        kt.paint(a, T_ARCHK + ' k3'); kt.wires(a, 'aw0 aw1 aw2 aw3');
        a.send(kt.id('cd'), kt.id('pp'), 'tap'); a.later(800, function () { a.send(kt.id('bo'), kt.id('ch'), '¥'); });
      }, wait: 4400 },
      { line: N3.at('h2', 'case'), say: 'The business case: <b>¥' + T_SET + 'm</b> to set up, <b>¥' + T_NET + 'm</b> a year net of fees. Payback in about <b>' + Math.round(T_PAY) + ' years</b> (example figures).', run: function (a) {
        kt.paint(a, T_ARCHK + ' k4'); kt.wires(a, 'aw0 aw1 aw2 aw3');
      }, wait: 4400 },
      { line: N3.at('pilot'), say: 'Before spending it all, run a <b>pilot</b> at 3 stations for 3 months, with KPIs agreed in advance.', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(T_QN) + ' k5'); kt.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('result'), say: 'Results: <b>' + T_SHARE + '%</b> of visitor trips use tap, and the peak queue falls to <b>' + T_Q[1] + ' minutes</b>. But tap gates pass fewer people a minute than IC gates.', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(3) + ' k5 k6'); kt.wires(a, '');
      }, wait: 4400 },
      { line: N3.at('roll'), say: 'So the rollout keeps <b>IC-only fast lanes</b> for commuters, starts with the busiest visitor stations and trains staff on refunds and failed taps.', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(3) + ' k7 k8'); kt.wires(a, '');
      }, wait: 4400 },
      { line: N3.at('case', 'pilot', 'result'), say: 'A good client project ends with a decision backed by <b>pilot data</b>, not by the vendor’s brochure.', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(3) + ' k6 moral'); kt.wires(a, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-incident': {
      facts: [
        ['Fail-safe', 'Equipment fails toward the safe state: a broken signal circuit shows red.'],
        ['Short-turn service (折り返し運転)', 'Running trains on the working parts of a line, turning them before the blocked section.'],
        ['Alternative transport (振替輸送)', 'Other railways accept your ticket on another route during a disruption.'],
        ['Delay certificate (遅延証明書)', 'Proof of a delay for schools and employers; many operators publish it online.'],
        ['After-action review', 'A blame-free review: what happened, what worked, what to change.']
      ],
      pitfalls: [
        'Restarting trains before the fault is fully tested, to save minutes.',
        'Silence: riders forgive delays more easily than missing information.',
        'Forgetting recovery: trains and crews out of place can cause delays long after the fault is fixed.'
      ],
      uses: [
        'Control centres keep disruption playbooks for each section of the line.',
        'Customer teams prepare message templates with times for the next update.',
        'Engineering teams track repeat faults and stock spares near weak spots.'
      ],
      interview: [
        { q: 'What are the first three things a control centre does after a signal failure?', a: 'Protect (stop trains and secure the section), inform drivers and riders, and send the repair team. Then plan short-turn service.' },
        { q: 'Why give a time for the next update even with no news?', a: 'It tells riders when to check again, so they can decide whether to wait or take another route.' }
      ]
    },
    'rw-local': {
      facts: [
        ['Transport density (輸送密度)', 'Average riders per km of line per day; used to compare lines.'],
        ['Upper–lower separation (上下分離)', 'Public bodies own the infrastructure; the operator runs the trains.'],
        ['BRT', 'Bus rapid transit: buses on a dedicated road, here built on the old track bed.'],
        ['JR split (1987)', 'Japanese National Railways was divided into regional JR companies and a freight company.'],
        ['Weighted scoring', 'Score each option on agreed criteria and weights, so the choice is transparent.']
      ],
      pitfalls: [
        'Comparing only operating losses and ignoring one-off conversion costs.',
        'Choosing the weights after seeing the scores.',
        'Ignoring local feeling: a line can matter to a town far beyond its riders.'
      ],
      uses: [
        'Prefectures and towns review the future of local lines with the operator.',
        'Consultants model rider numbers, costs and travel times for each option.',
        'Tourism boards test sightseeing trains to add riders on scenic lines.'
      ],
      interview: [
        { q: '1,200 riders a day, average trip 10 km, line 40 km. Transport density?', a: '1,200 × 10 ÷ 40 = 300 riders per km per day.' },
        { q: 'Does upper–lower separation reduce cost?', a: 'Not by itself. It moves the infrastructure cost to public bodies and makes the subsidy explicit; savings need other changes.' }
      ]
    },
    'rw-tap': {
      facts: [
        ['Open-loop payment', 'Paying the fare with a bank card or phone instead of a transit-only card.'],
        ['Closed-loop card', 'A card issued by the transit system, such as an IC card with stored value.'],
        ['Back-office fare calculation', 'Taps are priced after the trip or at the end of the day, then charged.'],
        ['Pilot', 'A small, time-boxed trial with KPIs agreed before it starts.'],
        ['Payback period', 'Set-up cost ÷ yearly net benefit.']
      ],
      pitfalls: [
        'Rolling out everywhere at once without a pilot.',
        'Ignoring gate speed: slower gates can create new queues at commuter peaks.',
        'Forgetting refunds, failed taps and staff training in the plan.'
      ],
      uses: [
        'Regional railways in tourist areas add bank-card tap for visitors.',
        'Operators combine IC cards, QR tickets and bank-card tap in one gate.',
        'Finance teams track fees and fraud losses per tap.'
      ],
      interview: [
        { q: 'Set-up ¥60m, yearly net benefit ¥20m. Payback?', a: '60 ÷ 20 = 3 years.' },
        { q: 'Why keep IC-only lanes after adding bank-card tap?', a: 'IC gates work offline and are faster, so commuters keep moving at the peak.' }
      ]
    }
  });
})();
