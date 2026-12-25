/* Shipping & Ports track: Real-world lessons (level 'pro'): Japan's ports and market, a client project that
 * cuts truck queues at a terminal gate, and a night-shift berth incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared shp-) + realworld.css (shp4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
    var id = function (k) { return 'shp4-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral shp-moral hidden' }); },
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

  /* ======================= 1. Japan's ports and shipping market ======================= */
  var N1 = notes('sp-japan-market', [
    ['h', '# Japan\'s main container ports'],
    ['five', 'Tokyo, Yokohama, Nagoya, Osaka and Kobe handle most boxes'],
    ['strat', '2010: Keihin and Hanshin named International Container Strategic Ports'],
    ['hub', 'Many regional ports feed boxes to Busan and other Asian hubs'],
    ['b1', ''],
    ['h2', '# Who does what'],
    ['mlit', 'MLIT sets national port policy'],
    ['mgr', 'Port management body: usually the prefecture or city'],
    ['op', 'Terminal operators and port companies run the terminals'],
    ['one', 'ONE: the container lines of NYK, MOL and K Line combined'],
    ['b2', ''],
    ['h3', '# Pressures and tools'],
    ['truck', 'From April 2024: overtime cap of 960 hours a year for truck drivers'],
    ['dig', 'NACCS for customs and port filings; Cyber Port for logistics data'],
    ['words', 'Words you will hear at work: 港湾管理者, 船社, 海貨業者, 通関業者']
  ]);
  /* schematic map positions (not to scale) */
  var M_PORT = [['Tokyo', 590, 186, 'blue'], ['Yokohama', 566, 222, 'blue'], ['Nagoya', 452, 240, 'green'], ['Osaka', 360, 236, 'purple'], ['Kobe', 326, 258, 'purple']];
  var M_REG = [['Niigata', 520, 120], ['Sendai', 650, 120], ['Hakata', 212, 270]];
  var M_BUSAN = [130, 236];
  /* truck driver hours (example): 3 port trips a day, waiting 50 minutes each, 20 working days */
  var T_TRIPS = 3, T_WAIT = 50, T_DAYS = 20, T_CAP = 960;
  var T_MONTH = T_TRIPS * T_WAIT * T_DAYS / 60, T_OT = T_CAP / 12, T_SHARE = Math.round(100 * T_MONTH / T_OT);
  if (T_MONTH !== 50 || T_OT !== 80 || T_SHARE !== 63) throw new Error('sp-japan-market: data drifted');
  var k1 = kit('m');
  var mPorts = M_PORT.map(function (p, k) { return 'pd' + k + ' pl' + k; }).join(' ');
  var mReg = M_REG.map(function (p, k) { return 'rd' + k + ' rl' + k; }).join(' ');
  var mBase = 'coast kyu note side';
  var mSide = function (a, h, rows, tone) { k1.tone(a, 'side', tone || 'gray'); a.text(k1.id('side'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var ORG = [['mlit', 'MLIT', 'national port policy, funding for key ports', 'blue'], ['mgr', 'Port management body', 'usually the prefecture or city: plans, builds, leases', 'purple'],
    ['opr', 'Terminal operators · port companies', 'run the cranes, yard and gate', 'green'], ['usr', 'Lines · forwarders · truckers', 'use the port every day', 'amber']];
  var orgAll = ORG.map(function (o) { return 'o' + o[0]; }).join(' ');
  var oneAll = 'nyk mol kl onebox par';
  var WORDS = [['港湾管理者', 'port management body'], ['船社', 'shipping line'], ['海貨業者', 'forwarder handling port work'], ['通関業者', 'licensed customs broker'],
    ['本船', 'the ocean ship itself'], ['ドレージ', 'container trucking (drayage)'], ['バンニング', 'packing a container'], ['デバンニング', 'unpacking a container']];
  var wAll = WORDS.map(function (w, k) { return 'w' + k; }).join(' ') + ' wh';
  S.push({
    level: 'pro', id: 'sp-japan-market', title: 'Japan\'s Ports and Shipping Market', pillar: 'Japan', file: 'japan-market.md',
    tag: 'Five big ports, two strategic clusters, local port managers, and a <b>truck-hours</b> squeeze.',
    code: N1.code,
    html: svg(k1.wire('coast', 'M 236 286 C 300 270 380 262 470 252 C 540 244 600 222 630 168 C 650 132 668 92 690 50', { cls: 'shp-wl shp-thick', marker: 'none' }) +
        k1.wire('kyu', 'M 186 300 C 200 278 214 266 236 262', { cls: 'shp-wl shp-thick', marker: 'none' }) +
        M_REG.map(function (r, k) { return k1.wire('f' + k, 'M ' + r[1] + ' ' + r[2] + ' Q ' + Math.round((r[1] + M_BUSAN[0]) / 2) + ' ' + (Math.min(r[2], M_BUSAN[1]) - 70) + ' ' + (M_BUSAN[0] + 8) + ' ' + (M_BUSAN[1] - 6), { cls: 'shp-wa' }); }).join('') +
        k1.wire('fo', 'M ' + M_BUSAN[0] + ' ' + (M_BUSAN[1] + 14) + ' L ' + M_BUSAN[0] + ' 380', { cls: 'shp-wb shp-thick' })) +
      k1.box('note', 20, 20, 'Schematic map · not to scale', { w: 240, cls: 'shp-ax' }) +
      k1.box('zk', 500, 136, '<b>Keihin</b>', { w: 150, h: 112, cls: 'shp-zone blue' }) +
      k1.box('zh', 290, 178, '<b>Hanshin</b>', { w: 110, h: 112, cls: 'shp-zone purple' }) +
      M_PORT.map(function (p, k) {
        return k1.box('pd' + k, p[1] - 8, p[2] - 8, '', { w: 16, h: 16, cls: 'shp-dot ' + p[3] + ' shp-on' }) +
          k1.box('pl' + k, p[1] + (k === 4 ? -86 : 12), p[2] + (k === 4 ? 6 : -10), p[0], { w: 78, cls: 'shp1-port' });
      }).join('') +
      M_REG.map(function (r, k) {
        return k1.box('rd' + k, r[1] - 6, r[2] - 6, '', { w: 12, h: 12, cls: 'shp-dot gray' }) +
          k1.box('rl' + k, r[1] - 36, r[2] - 30, r[0], { w: 72, cls: 'shp1-port' });
      }).join('') +
      k1.box('busan', M_BUSAN[0] - 50, M_BUSAN[1] - 6, '<b>Busan hub</b>', { w: 100, h: 26, cls: 'shp-tag amber' }) +
      k1.box('deep', 50, 384, 'big ships to America, Europe', { w: 170, cls: 'shp-cap shp-c' }) +
      k1.box('side', 520, 296, '', { w: 260, cls: 'card gray shp-card' }) +
      /* organisation */
      ORG.map(function (o, k) { return k1.box('o' + o[0], 60 + k * 26, 40 + k * 78, '<b>' + o[1] + '</b><small>' + o[2] + '</small>', { w: 420, h: 62, cls: 'shp-node ' + o[3] }); }).join('') +
      k1.box('onote', 560, 50, hd('In practice') + li('The port manager owns quays and plans growth, much like a landlord.') + li('At Keihin and Hanshin, port operating companies run the strategic container terminals.'), { w: 220, cls: 'card gray shp-card' }) +
      /* ONE */
      [['nyk', 'NYK'], ['mol', 'MOL'], ['kl', 'K Line']].map(function (c, k) { return k1.box(c[0], 60 + k * 240, 50, '<b>' + c[1] + '</b><small>container business</small>', { w: 200, h: 58, cls: 'shp-node gray' }); }).join('') +
      k1.box('onebox', 260, 170, '<b>ONE · Ocean Network Express</b><small>one container line since April 2018</small>', { w: 280, h: 66, cls: 'shp-node purple shp-on' }) +
      k1.box('par', 60, 270, li('The three parents keep their other ships: bulk carriers, car carriers and LNG carriers. Japan is still a big ship-owning nation.'), { w: 680, cls: 'shp-card' }) +
      /* trucks */
      k1.box('th', 20, 30, hd('A drayage driver\'s month (example)') + fld('Port trips per day', T_TRIPS) + fld('Waiting per trip', T_WAIT + ' min') + fld('Working days', T_DAYS) + fld('Waiting per month', T_MONTH + ' h'), { w: 360, cls: 'card amber shp-card' }) +
      k1.box('tcap', 410, 30, hd('Overtime cap from April 2024') + fld('Per year', T_CAP + ' h') + fld('Per month, on average', T_OT + ' h') + li('Hours lost at the gate are hours not spent driving.'), { w: 370, cls: 'card red shp-card' }) +
      k1.box('tl0', 20, 260, 'Overtime budget', { w: 140, h: 32, cls: 'shp-blab' }) +
      k1.box('tb0', 170, 260, '<span>' + T_OT + ' h</span>', { w: T_OT * 7, h: 32, cls: 'shp-bar shp-out gray' }) +
      k1.box('tb1', 170, 260, '<span>' + T_MONTH + ' h waiting</span>', { w: T_MONTH * 7, h: 32, cls: 'shp-bar red' }) +
      k1.box('tres', 170, 306, 'Waiting at the gate uses <b>' + T_SHARE + '%</b> of the monthly overtime budget', { w: 560, cls: 'shp-tag red' }) +
      /* digital */
      k1.box('dn', 60, 60, '<b>NACCS</b><small>customs, port and cargo filings online</small>', { w: 300, h: 70, cls: 'shp-node red' }) +
      k1.box('dc', 440, 60, '<b>Cyber Port</b><small>MLIT platform to share logistics data</small>', { w: 300, h: 70, cls: 'shp-node blue' }) +
      k1.box('dt', 60, 170, hd('What it means for a project') + li('Customs release reaches the terminal electronically: no paper chase.') + li('Shared data cuts phone calls and re-typing between forwarders, lines and truckers.') + li('New systems must connect to these, not replace them.'), { w: 680, cls: 'card gray shp-card' }) +
      /* words */
      k1.box('wh', 20, 26, 'Japanese words you will hear on a port project', { w: 760, cls: 'shp-cap' }) +
      WORDS.map(function (w, k) { return k1.box('w' + k, 20 + (k % 2) * 390, 60 + Math.floor(k / 2) * 72, '<b class="shp4-jp">' + w[0] + '</b><small>' + w[1] + '</small>', { w: 370, h: 60, cls: 'shp-node ' + ['blue', 'purple', 'green', 'red'][Math.floor(k / 2)] }); }).join('') +
      k1.moral('In Japan, know the port manager, the forwarder and the driver\'s hours'),
    steps: [
      { line: N1.at('h', 'five'), say: 'Most of Japan\'s container traffic goes through five ports: <b>Tokyo</b>, <b>Yokohama</b>, <b>Nagoya</b>, <b>Osaka</b> and <b>Kobe</b>.', run: function (a) {
        k1.paint(a, mBase + ' ' + mPorts); k1.wires(a, 'coast kyu');
        mSide(a, 'Five main ports', ['Tokyo Bay: Tokyo, Yokohama', 'Ise Bay: Nagoya', 'Osaka Bay: Osaka, Kobe']);
      }, wait: 4000 },
      { line: N1.at('strat'), say: 'In 2010 the government named <b>Keihin</b> (Tokyo Bay) and <b>Hanshin</b> (Osaka Bay) as International Container Strategic Ports, to focus investment.', run: function (a) {
        k1.paint(a, mBase + ' ' + mPorts + ' zk zh'); k1.wires(a, 'coast kyu');
        mSide(a, 'Strategic ports', ['Keihin: Tokyo, Yokohama, Kawasaki', 'Hanshin: Osaka, Kobe', 'Goal: keep big deep-sea services calling'], 'blue');
      }, wait: 4400 },
      { line: N1.at('hub'), say: 'Many regional ports ship boxes on small <b>feeder</b> ships to <b>Busan</b> or other Asian hubs, where they change to big ocean ships.', run: function (a) {
        k1.paint(a, mBase + ' ' + mPorts + ' ' + mReg + ' zk zh busan deep'); k1.wires(a, 'coast kyu f0 f1 f2 fo');
        mSide(a, 'Hub and feeder', ['Regional port → feeder → Busan', 'Busan → deep-sea ship', 'Policy aims to win this cargo back'], 'amber');
      }, wait: 4400 },
      { line: N1.at('h2', 'mlit', 'mgr', 'op'), say: 'Who does what: <b>MLIT</b> sets policy; a <b>port management body</b>, usually the prefecture or city, plans and leases; <b>operators</b> run terminals.', run: function (a) {
        k1.paint(a, orgAll + ' onote'); k1.wires(a, '');
      }, wait: 4600 },
      { line: N1.at('one'), say: 'Japan\'s three big lines, <b>NYK</b>, <b>MOL</b> and <b>K Line</b>, merged their container businesses into <b>ONE</b>, which began service in April 2018.', run: function (a) {
        k1.paint(a, oneAll); k1.wires(a, '');
        ['nyk', 'mol', 'kl'].forEach(function (c, k) { a.later(300 * k, function () { a.send(k1.id(c), k1.id('onebox'), 'boxes'); }); });
      }, wait: 4400 },
      { line: N1.at('h3', 'truck'), say: 'Since April 2024, truck drivers\' overtime is capped at <b>' + T_CAP + ' hours a year</b>. Waiting at a port gate now costs scarce driver hours.', run: function (a) {
        k1.paint(a, 'th tcap tl0 tb0'); k1.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('truck'), say: 'In this example a driver waits <b>' + T_MONTH + ' hours</b> a month at gates: <b>' + T_SHARE + '%</b> of an average month\'s overtime budget.', run: function (a) {
        k1.paint(a, 'th tcap tl0 tb0 tb1 tres'); k1.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('dig'), say: '<b>NACCS</b> handles customs and port filings online, and MLIT\'s <b>Cyber Port</b> shares logistics data. A new system connects to them.', run: function (a) {
        k1.paint(a, 'dn dc dt'); k1.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('words'), say: 'And learn the words your Japanese client will use: <b>港湾管理者</b>, <b>船社</b>, <b>海貨業者</b>, <b>通関業者</b>, and more.', run: function (a) {
        k1.paint(a, wAll + ' moral'); k1.wires(a, '');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Client case: cutting truck queues ======================= */
  var N2 = notes('sp-gate-project', [
    ['h', '# The brief'],
    ['ask', 'Minato Container Terminal: trucks queue for hours every morning'],
    ['goal', 'Goal: average turn time under 60 minutes within six months'],
    ['b1', ''],
    ['h2', '# Discovery'],
    ['arr', 'Gate data: 600 trucks a day; 3 morning hours above capacity'],
    ['queue', 'Queue = last hour\'s queue + arrivals − capacity'],
    ['why', 'Causes: the yard opens at 8, export cut-offs, free time ending'],
    ['b2', ''],
    ['h3', '# Options and design'],
    ['opt', 'More lanes, longer hours, or truck appointments'],
    ['tas', 'Appointment slots: 60 booked + 10 walk-in per hour'],
    ['b3', ''],
    ['h4', '# Pilot and results'],
    ['pilot', 'Pilot with three trucking firms, then everyone'],
    ['res', 'Turn time 95 → 55 min; peak queue 85 → 0 trucks']
  ]);
  var Q_H0 = 7, Q_CAP = 70;
  var Q_BEFORE = [20, 90, 110, 95, 60, 40, 45, 50, 40, 30, 20];
  var Q_AFTER = [50, 65, 65, 65, 60, 55, 55, 55, 50, 45, 35];
  var qQueue = function (arr) { var q = 0; return arr.map(function (v) { q = Math.max(0, q + v - Q_CAP); return q; }); };
  var Q_QB = qQueue(Q_BEFORE), Q_QA = qQueue(Q_AFTER);
  var Q_PEAK = Math.max.apply(null, Q_QB), Q_OVER = Q_BEFORE.filter(function (v) { return v > Q_CAP; }).length;
  var Q_TT0 = 95, Q_TT1 = 55, Q_SLOT = 60, Q_WALK = 10;
  if (sum(Q_BEFORE) !== 600 || sum(Q_AFTER) !== 600 || Q_PEAK !== 85 || Q_OVER !== 3 || Math.max.apply(null, Q_QA) !== 0 || Q_SLOT + Q_WALK !== Q_CAP) throw new Error('sp-gate-project: data drifted');
  var k2 = kit('g');
  var B_X0 = 90, B_DX = 60, B_W = 46, B_BASE = 330, B_PY = 2;
  var qBars = Q_BEFORE.map(function (v, k) { return 'b' + k; }).join(' ');
  var qAx = Q_BEFORE.map(function (v, k) { return 'x' + k; }).join(' ') + ' capl capt bt';
  var qSet = function (a, arr, mark) {
    arr.forEach(function (v, k) {
      a.css(k2.id('b' + k), 'height', (v * B_PY) + 'px'); a.css(k2.id('b' + k), 'top', (B_BASE - v * B_PY) + 'px');
      a.text(k2.id('b' + k), '<span>' + v + '</span>');
      k2.tone(a, 'b' + k, mark && v > Q_CAP ? 'red' : 'blue');
    });
  };
  var qPath = function (q) { return 'M ' + q.map(function (v, k) { return (B_X0 + k * B_DX + B_W / 2) + ' ' + (B_BASE - v * B_PY); }).join(' L '); };
  var OPT = [['More gate lanes', 'high (construction)', '12+ months', 'adds capacity, peak stays', 'gray'], ['Longer gate hours', 'medium (labour)', '1 month', 'trucks still come at 8', 'gray'], ['Truck appointments', 'low (software)', '4 months', 'spreads arrivals', 'green']];
  var RES = [['Average turn time', Q_TT0 + ' min', Q_TT1 + ' min'], ['Peak queue', Q_PEAK + ' trucks', '0 trucks'], ['Hours above capacity', Q_OVER, '0'], ['Slot use', '–', '92%'], ['No-shows', '–', '6%']];
  S.push({
    level: 'pro', id: 'sp-gate-project', title: 'Client Case: Cutting Truck Queues at the Gate', pillar: 'Client project', file: 'gate-project.md',
    tag: 'The fix for a morning queue is often to <b>change when trucks arrive</b>, not to build more gate.',
    code: N2.code,
    html: svg(k2.wire('cap', 'M ' + (B_X0 - 10) + ' ' + (B_BASE - Q_CAP * B_PY) + ' L ' + (B_X0 + 11 * B_DX) + ' ' + (B_BASE - Q_CAP * B_PY), { cls: 'shp-wa shp-thick', marker: 'none' }) +
        k2.wire('qb', qPath(Q_QB), { cls: 'shp-wr shp-thick', marker: 'none' })) +
      k2.box('brief', 20, 24, hd('Client brief · Minato Container Terminal (fictional)') +
        fld('Problem', 'trucks queue 2–3 hours on weekday mornings') + fld('Why now', 'driver overtime cap; truckers threaten to refuse port jobs') +
        fld('Goal', 'average turn time under 60 min in 6 months') + fld('Sponsor', 'terminal general manager'), { w: 520, cls: 'card blue shp-card' }) +
      k2.box('team', 570, 24, hd('Your team') + li('Project lead (you)') + li('Gate and yard supervisors') + li('TOS vendor') + li('Two trucking firms'), { w: 210, cls: 'card gray shp-card' }) +
      Q_BEFORE.map(function (v, k) {
        return k2.box('b' + k, B_X0 + k * B_DX, B_BASE - v * B_PY, '<span>' + v + '</span>', { w: B_W, h: v * B_PY, cls: 'shp-bar shp4-vbar blue' }) +
          k2.box('x' + k, B_X0 + k * B_DX - 4, B_BASE + 6, (Q_H0 + k) + ':00', { w: B_W + 8, cls: 'shp-ax shp-c' });
      }).join('') +
      k2.box('bt', 20, 24, 'Trucks arriving per hour · weekday average', { w: 500, cls: 'shp-cap' }) +
      k2.box('capl', B_X0 + 11 * B_DX - 200, B_BASE - Q_CAP * B_PY - 26, 'gate capacity ' + Q_CAP + ' / h', { w: 200, cls: 'shp-cap shp-r' }) +
      k2.box('capt', 520, 24, Q_OVER + ' hours above capacity', { w: 260, cls: 'shp-tag red' }) +
      k2.box('qpk', 300, 24, 'Queue peaks at <b>' + Q_PEAK + ' trucks</b> at ' + (Q_H0 + Q_QB.indexOf(Q_PEAK)) + ':00', { w: 300, cls: 'shp-tag red' }) +
      k2.box('qf', 610, 24, 'q = q + in − ' + Q_CAP, { w: 170, cls: 'shp-tag gray' }) +
      /* causes */
      [['The yard opens at 8:00', 'everyone who waited overnight comes at once'], ['Export cut-off', 'boxes for a ship must be in by its deadline'], ['Free time ending', 'importers rush to avoid storage charges']].map(function (c, k) {
        return k2.box('c' + k, 20 + k * 260, 40, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 240, h: 84, cls: 'shp-node red' });
      }).join('') +
      k2.box('cn', 20, 150, hd('What interviews found') + li('Drivers arrive early “to be safe”, which makes the queue worse for all.') + li('The gate itself is not slow; the <b>arrival pattern</b> is the problem.'), { w: 760, cls: 'card gray shp-card' }) +
      /* options */
      k2.box('opt', 20, 30, hd('Options') + '<table class="shp-tbl"><tr><th>Option</th><th>Cost</th><th>Time</th><th>Effect</th></tr>' +
        OPT.map(function (o) { return '<tr' + (o[4] === 'green' ? ' class="shp-ok"' : '') + '><td>' + o[0] + '</td><td>' + o[1] + '</td><td>' + o[2] + '</td><td>' + o[3] + '</td></tr>'; }).join('') + '</table>', { w: 760, cls: 'card gray shp-card' }) +
      k2.box('pick', 140, 240, 'Recommend: <b>truck appointments</b>, cheap and fast to test', { w: 520, cls: 'shp-tag green' }) +
      /* slot design */
      k2.box('sl', 20, 30, 'One gate hour: ' + Q_CAP + ' trucks of capacity', { w: 760, cls: 'shp-cap' }) +
      k2.box('sgrid', 20, 60, (function () { var s = ''; for (var k = 0; k < Q_CAP; k++) s += '<i class="' + (k < Q_SLOT ? 'shp4-bk' : 'shp4-wk') + '"></i>'; return s; })(), { w: 420, cls: 'shp4-grid' }) +
      k2.box('srule', 470, 60, hd('Rules') + li('<b>' + Q_SLOT + '</b> slots booked in advance, <b>' + Q_WALK + '</b> kept for walk-ins') + li('Arrive within a 30-minute window') + li('Repeated no-shows lose booking rights') + li('Booking through the port community system'), { w: 310, cls: 'card green shp-card' }) +
      k2.box('sleg', 20, 250, '<span class="chip green">booked</span> <span class="chip amber">walk-in</span>', { w: 420, cls: 'shp-cap' }) +
      /* results */
      k2.box('pres', 20, 30, hd('Pilot results after 3 months') + '<table class="shp-tbl"><tr><th>KPI</th><th class="shp-n">Before</th><th class="shp-n">After</th></tr>' +
        RES.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="shp-n">' + r[1] + '</td><td class="shp-n">' + r[2] + '</td></tr>'; }).join('') + '</table>', { w: 470, cls: 'card green shp-card' }) +
      k2.box('plearn', 520, 30, hd('Lessons') + li('Bring truckers in from day one') + li('Start with a pilot group') + li('Publish the KPIs every week'), { w: 260, cls: 'card gray shp-card' }) +
      k2.moral('Fix the arrival pattern before buying more capacity'),
    steps: [
      { line: N2.at('h', 'ask', 'goal'), say: 'The client: <b>Minato Container Terminal</b>. Trucks queue for hours every morning, and with the new driver-hours cap, truckers are losing patience.', run: function (a) {
        k2.paint(a, 'brief team'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h2', 'arr'), say: 'Discovery starts with data. Gate camera records show ' + sum(Q_BEFORE) + ' trucks a day, and <b>' + Q_OVER + ' morning hours</b> above the gate\'s capacity of ' + Q_CAP + ' an hour.', run: function (a) {
        k2.paint(a, qBars + ' ' + qAx); k2.wires(a, 'cap'); qSet(a, Q_BEFORE, true);
      }, wait: 4400 },
      { line: N2.at('queue'), say: 'Each hour, the queue grows by arrivals minus capacity. It peaks at <b>' + Q_PEAK + ' trucks</b> and needs until afternoon to clear.', run: function (a) {
        k2.paint(a, qBars + ' x0 x1 x2 x3 x4 x5 x6 x7 x8 x9 x10 capl qpk qf'); k2.wires(a, 'cap qb'); qSet(a, Q_BEFORE, false);
      }, wait: 4400 },
      { line: N2.at('why'), say: 'Interviews explain the peak: the yard opens at 8, ships have <b>cut-off</b> times, and importers rush before <b>free time</b> runs out.', run: function (a) {
        k2.paint(a, 'c0 c1 c2 cn'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h3', 'opt'), say: 'Three options. More lanes is slow and costly; longer hours do not move the 8:00 rush. <b>Truck appointments</b> are cheap and fast to test.', run: function (a) {
        k2.paint(a, 'opt pick'); k2.wires(a, '');
      }, wait: 4600 },
      { line: N2.at('tas'), say: 'Design: each hour has <b>' + Q_SLOT + ' booked slots</b> and <b>' + Q_WALK + ' walk-in</b> places, so arrivals can never exceed capacity by much.', run: function (a) {
        k2.paint(a, 'sl sgrid srule sleg'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h4', 'pilot'), say: 'A pilot with three trucking firms, then everyone. The same ' + sum(Q_AFTER) + ' trucks now <b>spread across the day</b>, and no hour exceeds capacity.', run: function (a) {
        k2.paint(a, qBars + ' ' + qAx); k2.wires(a, 'cap');
        qSet(a, Q_BEFORE, true); a.later(600, function () { qSet(a, Q_AFTER, true); });
        a.text(k2.id('capt'), '0 hours above capacity'); k2.tone(a, 'capt', 'green');
      }, wait: 4600 },
      { line: N2.at('res'), say: 'Results: turn time from <b>' + Q_TT0 + ' to ' + Q_TT1 + ' minutes</b>, beating the 60-minute goal; the morning queue is gone.', run: function (a) {
        k2.paint(a, 'pres plearn'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('res'), say: 'The lesson for any port project: measure first, find the real cause, and <b>test the cheap fix</b> before building.', run: function (a) {
        k2.paint(a, 'pres plearn moral'); k2.wires(a, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Incident: a late ship and a broken crane ======================= */
  var N3 = notes('sp-berth-incident', [
    ['h', '# 02:00 Tuesday, Minato Container Terminal'],
    ['late', 'Ship A (Kumo Line, 2,400 moves) now arrives 06:00, 16 h late'],
    ['win', 'Ship B (Nami Line, 1,800 moves) holds the 08:00 berth window'],
    ['crane', 'Crane QC3 is down: 3 of 4 cranes on the only free berth'],
    ['b1', ''],
    ['h2', '# Options'],
    ['o1', '1 B first with 3 cranes; A waits'],
    ['o2', '2 A first; B loses its window'],
    ['o3', '3 B first, repair QC3 by 14:00, then 4 cranes'],
    ['b2', ''],
    ['h3', '# Decide and tell'],
    ['pick', 'Pick 3: least waiting, window kept, repair cost justified'],
    ['tell', 'Tell both lines, truckers and the yard team now'],
    ['b3', ''],
    ['h4', '# After the incident'],
    ['pm', 'Blameless review: spare parts, crane monitoring, earlier alerts']
  ]);
  var Z_RATE = 30, Z_A = 2400, Z_B = 1800, Z_AT = 6, Z_BT = 8, Z_FIX = 14, Z_REPAIR = 2.4, Z_HOUR = 1.0;
  var zDur = function (moves, cranes) { return moves / (cranes * Z_RATE); };
  /* each plan: [[ship, arrive, start, end]] and repair cost (¥ million) */
  var Z_B3a = (Z_FIX - Z_BT) * 3 * Z_RATE, Z_B3end = Z_FIX + zDur(Z_B - Z_B3a, 4);
  var Z_PLAN = [
    { b: [Z_BT, Z_BT, Z_BT + zDur(Z_B, 3)], a: [Z_AT, Z_BT + zDur(Z_B, 3), Z_BT + zDur(Z_B, 3) + zDur(Z_A, 3)], fix: 0 },
    { a: [Z_AT, Z_AT, Z_AT + zDur(Z_A, 3)], b: [Z_BT, Z_AT + zDur(Z_A, 3), Z_AT + zDur(Z_A, 3) + zDur(Z_B, 3)], fix: 0 },
    { b: [Z_BT, Z_BT, Z_B3end], a: [Z_AT, Z_B3end, Z_B3end + zDur(Z_A, 4)], fix: Z_REPAIR }
  ];
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  Z_PLAN.forEach(function (p) { p.wait = r1((p.a[1] - p.a[0]) + (p.b[1] - p.b[0])); p.cost = r1(p.wait * Z_HOUR + p.fix); p.done = r1(Math.max(p.a[2], p.b[2])); });
  if (Z_PLAN[0].wait !== 22 || Z_PLAN[1].wait !== 24.7 || Z_PLAN[2].wait !== 18.5 || Z_PLAN[2].cost !== 20.9 || Z_PLAN[2].done !== 44.5 || Z_PLAN[0].done !== 54.7) throw new Error('sp-berth-incident: data drifted');
  var k3 = kit('z');
  var G_X0 = 130, G_PX = 620 / 60;
  var gx = function (h) { return Math.round(G_X0 + h * G_PX); };
  var G_TICK = [[0, 'Tue 00'], [12, 'Tue 12'], [24, 'Wed 00'], [36, 'Wed 12'], [48, 'Thu 00'], [60, 'Thu 12']];
  var gAll = 'ga gb gtl ' + G_TICK.map(function (t, k) { return 'gt' + k; }).join(' ');
  var hh = function (h) { var d = ['Tue', 'Wed', 'Thu'][Math.floor(h / 24)], m = Math.round((h % 24) * 60); return d + ' ' + (Math.floor(m / 60) < 10 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var gSeg = function (a, k, s, e, y) { a.move(k3.id(k), gx(s), y); a.css(k3.id(k), 'width', Math.max(2, gx(e) - gx(s)) + 'px'); };
  var gPlan = function (a, n) {
    var p = Z_PLAN[n];
    gSeg(a, 'aw', p.a[0], p.a[1], 90); gSeg(a, 'ak', p.a[1], p.a[2], 90);
    gSeg(a, 'bw', p.b[0], Math.max(p.b[1], p.b[0] + 0.01), 170); gSeg(a, 'bk', p.b[1], p.b[2], 170);
    a.text(k3.id('ak'), '<span>' + r1(p.a[2] - p.a[1]) + ' h</span>'); a.text(k3.id('bk'), '<span>' + r1(p.b[2] - p.b[1]) + ' h</span>');
    a.text(k3.id('gsum'), 'Option ' + (n + 1) + ': ships wait <b>' + p.wait + ' h</b> in total · berth free ' + hh(p.done) + (p.fix ? ' · repair ¥' + p.fix + 'M' : ''));
    return 'aw ak bw bk gsum';
  };
  var COMMS = [['kumo', 'Kumo Line', 'Ship A berths about ' + hh(Z_PLAN[2].a[1]) + '; apology and new plan'], ['nami', 'Nami Line', 'Window kept; QC3 back by ' + hh(Z_FIX)], ['truck', 'Trucking firms', 'Ship A export cut-off moved; slots reopened'], ['yard', 'Yard and gangs', 'Night gang moved; repair crew at QC3']];
  var cAll = 'duty ' + COMMS.map(function (c) { return c[0]; }).join(' ');
  S.push({
    level: 'pro', id: 'sp-berth-incident', title: 'Incident: A Late Ship and a Broken Crane', pillar: 'Operations', file: 'berth-incident.md',
    tag: 'At 02:00 two ships want one berth and a crane is broken: <b>work the numbers</b>, decide, and tell everyone.',
    code: N3.code,
    html:
      k3.box('sit', 20, 24, hd('02:00 Tuesday · duty manager\'s screen') + li('<b>Ship A</b> (Kumo Line, ' + num(Z_A) + ' moves): weather delay, now arrives <b>06:00</b>', 'bad') +
        li('<b>Ship B</b> (Nami Line, ' + num(Z_B) + ' moves): holds the <b>08:00</b> berth window') + li('Berth 2 is busy until Thursday; only Berth 1 is free'), { w: 470, cls: 'card amber shp-card' }) +
      [0, 1, 2, 3].map(function (k) { return k3.box('q' + k, 520 + k * 66, 40, '<b>QC' + (k + 1) + '</b><small>' + (k === 2 ? 'DOWN' : 'ready') + '</small>', { w: 58, h: 70, cls: 'shp-node ' + (k === 2 ? 'red' : 'green') }); }).join('') +
      k3.box('qn', 520, 124, li('QC3 gearbox alarm at 01:40. A technician and part can fix it by <b>14:00</b> for about <b>¥' + Z_REPAIR + 'M</b> (overtime and courier).'), { w: 260, cls: 'shp-card' }) +
      k3.box('fact', 20, 196, hd('Work the numbers · ' + Z_RATE + ' moves per crane-hour') +
        fld('Ship B with 3 cranes', num(Z_B) + ' ÷ 90 = ' + r1(zDur(Z_B, 3)) + ' h') + fld('Ship A with 3 cranes', num(Z_A) + ' ÷ 90 = ' + r1(zDur(Z_A, 3)) + ' h') +
        fld('Ship A with 4 cranes', num(Z_A) + ' ÷ 120 = ' + r1(zDur(Z_A, 4)) + ' h'), { w: 760, cls: 'card gray shp-card shp4-fact' }) +
      /* gantt */
      k3.box('gtl', 20, 30, 'Berth 1 plan · hatched = ship waiting at anchor', { w: 760, cls: 'shp-cap' }) +
      k3.box('ga', 20, 90, 'Ship A', { w: 100, h: 50, cls: 'shp-blab' }) +
      k3.box('gb', 20, 170, 'Ship B', { w: 100, h: 50, cls: 'shp-blab' }) +
      G_TICK.map(function (t, k) { return k3.box('gt' + k, gx(t[0]) - 30, 236, t[1], { w: 60, cls: 'shp-ax shp-c' }); }).join('') +
      k3.box('aw', gx(6), 90, '', { w: 20, h: 50, cls: 'shp4-wait' }) +
      k3.box('ak', gx(6), 90, '', { w: 20, h: 50, cls: 'shp-seg blue' }) +
      k3.box('bw', gx(8), 170, '', { w: 20, h: 50, cls: 'shp4-wait' }) +
      k3.box('bk', gx(8), 170, '', { w: 20, h: 50, cls: 'shp-seg purple' }) +
      k3.box('fixm', gx(Z_FIX) - 50, 64, 'QC3 back', { w: 100, cls: 'shp-tag green' }) +
      k3.box('gsum', 60, 280, '', { w: 680, cls: 'shp-tag amber' }) +
      /* compare */
      k3.box('cmp', 20, 30, hd('Compare at a glance (waiting cost example: ¥' + Z_HOUR + 'M per ship-hour)') + '<table class="shp-tbl"><tr><th>Option</th><th class="shp-n">Ship waiting</th><th class="shp-n">Cost</th><th>B\'s window</th><th class="shp-n">Berth free</th></tr>' +
        Z_PLAN.map(function (p, k) {
          return '<tr' + (k === 2 ? ' class="shp-ok"' : '') + '><td>' + (k + 1) + ' · ' + ['B first, 3 cranes', 'A first, 3 cranes', 'B first + repair'][k] + '</td><td class="shp-n">' + p.wait + ' h</td><td class="shp-n">¥' + p.cost + 'M</td><td>' + (k === 1 ? 'broken' : 'kept') + '</td><td class="shp-n">' + hh(p.done) + '</td></tr>';
        }).join('') + '</table>', { w: 760, cls: 'card gray shp-card' }) +
      k3.box('cmpn', 60, 230, li('Option 3 costs ¥' + Z_REPAIR + 'M for the repair, but saves the most waiting and frees the berth ' + r1(Z_PLAN[0].done - Z_PLAN[2].done) + ' hours earlier for the next ships.'), { w: 680, cls: 'shp-card' }) +
      /* comms */
      k3.box('duty', 300, 40, '<b>Duty manager</b><small>decision at 02:30</small>', { w: 200, h: 62, cls: 'shp-node amber shp-on' }) +
      COMMS.map(function (c, k) { return k3.box(c[0], 20 + k * 194, 180, '<b>' + c[1] + '</b><small>' + c[2] + '</small>', { w: 180, h: 96, cls: 'shp-node ' + ['blue', 'purple', 'green', 'gray'][k] }); }).join('') +
      k3.box('cnote', 60, 300, 'Same facts to everyone, within 30 minutes, with the next update time', { w: 680, cls: 'shp-tag blue' }) +
      /* postmortem */
      k3.box('pm', 20, 24, hd('Blameless review, one week later') + li('Why did QC3 stop? A worn gearbox bearing.') + li('Why not caught? Vibration data was logged but nobody watched it.') + li('Why so slow to fix? No spare gearbox on site.'), { w: 400, cls: 'card gray shp-card' }) +
      k3.box('pma', 440, 24, hd('Actions (owner · date)') + li('Keep one spare gearbox · maintenance · end of month', 'ok') + li('Alert on crane vibration · IT · 6 weeks', 'ok') + li('Incident playbook for berth clashes · operations · 4 weeks', 'ok'), { w: 340, cls: 'card green shp-card' }) +
      k3.moral('Work the numbers, keep promises where you can, and tell everyone early'),
    steps: [
      { line: N3.at('h', 'late', 'win'), say: '02:00 Tuesday. <b>Ship A</b> is 16 hours late and now arrives at 06:00, two hours before <b>Ship B\'s</b> agreed berth window. Only one berth is free.', run: function (a) {
        k3.paint(a, 'sit'); k3.mark(a, 'q0 q1 q2 q3', '', 'shp-on');
      }, wait: 4400 },
      { line: N3.at('crane'), say: 'Worse: crane <b>QC3</b> is down. The berth has 3 working cranes, not 4. A repair by 14:00 is possible, at a cost.', run: function (a) {
        k3.paint(a, 'sit q0 q1 q2 q3 qn'); k3.mark(a, 'q0 q1 q2 q3', 'q2', 'shp-on');
      }, wait: 4200 },
      { line: N3.at('crane'), say: 'First, the numbers. At ' + Z_RATE + ' moves per crane-hour, Ship B takes <b>' + r1(zDur(Z_B, 3)) + ' h</b> with 3 cranes; Ship A takes ' + r1(zDur(Z_A, 3)) + ' h, or ' + r1(zDur(Z_A, 4)) + ' h with 4.', run: function (a) {
        k3.paint(a, 'sit q0 q1 q2 q3 qn fact'); k3.mark(a, 'q0 q1 q2 q3', 'q2', 'shp-on');
      }, wait: 4600 },
      { line: N3.at('h2', 'o1'), say: '<b>Option 1</b>: serve B first, as agreed, with 3 cranes. Ship A waits at anchor for <b>' + Z_PLAN[0].wait + ' hours</b>.', run: function (a) {
        k3.paint(a, gAll + ' ' + gPlan(a, 0));
      }, wait: 4400 },
      { line: N3.at('o2'), say: '<b>Option 2</b>: take A first because it arrives first. B loses its window and waits <b>' + Z_PLAN[1].wait + ' hours</b>.', run: function (a) {
        k3.paint(a, gAll + ' ' + gPlan(a, 1));
      }, wait: 4400 },
      { line: N3.at('o3'), say: '<b>Option 3</b>: B first, repair QC3 by 14:00, then work with 4 cranes. Waiting drops to <b>' + Z_PLAN[2].wait + ' hours</b>, and the berth frees on ' + hh(Z_PLAN[2].done) + '.', run: function (a) {
        k3.paint(a, gAll + ' fixm ' + gPlan(a, 2));
      }, wait: 4600 },
      { line: N3.at('h3', 'pick'), say: 'Side by side, option 3 wins: least waiting, B\'s window kept, and at <b>¥' + Z_PLAN[2].cost + 'M</b> the lowest total cost, even with the repair.', run: function (a) {
        k3.paint(a, 'cmp cmpn');
      }, wait: 4600 },
      { line: N3.at('tell'), say: 'Then <b>tell everyone</b> at once: both lines, the trucking firms whose export cut-off moves, and the yard and gangs.', run: function (a) {
        k3.paint(a, cAll + ' cnote');
        COMMS.forEach(function (c, k) { a.later(250 * k, function () { a.send(k3.id('duty'), k3.id(c[0]), 'update'); }); });
      }, wait: 4600 },
      { line: N3.at('h4', 'pm'), say: 'A week later, a <b>blameless review</b> asks why, not who: a worn bearing, unwatched vibration data, no spare part. Each action gets an owner and a date.', run: function (a) {
        k3.paint(a, 'pm pma moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-japan-market': {
      facts: [
        ['Main container ports', 'Tokyo, Yokohama, Nagoya, Osaka and Kobe; Tokyo is the busiest by containers.'],
        ['International Container Strategic Ports', 'Keihin (Tokyo, Yokohama, Kawasaki) and Hanshin (Osaka, Kobe), named in 2010.'],
        ['港湾管理者 (port management body)', 'Usually a prefecture or city; plans, builds and leases port facilities.'],
        ['ONE (Ocean Network Express)', 'Container line formed by NYK, MOL and K Line; began service in April 2018.'],
        ['2024 problem', 'From April 2024, truck drivers\' overtime is capped at 960 hours a year.'],
        ['NACCS', 'Japan\'s online system for customs, port and cargo procedures.']
      ],
      pitfalls: [
        'Assuming one national port authority runs every Japanese port: management sits mostly with local governments.',
        'Planning a project with only the terminal: forwarders (海貨業者) and truckers often decide whether it works.',
        'Ignoring driver hours: a design that adds waiting at the gate will meet resistance.'
      ],
      uses: [
        'Mapping stakeholders at the start of a Japanese port project.',
        'Explaining to an overseas client why Japanese regional cargo goes via Busan.',
        'Speaking the client\'s vocabulary in meetings.'
      ],
      interview: [
        { q: 'Who would you meet first on a project to change a Japanese container terminal\'s gate process?', a: 'The terminal operator, then the port management body if the change touches facilities or rules, plus forwarders and trucking firms, because they live with the result.' },
        { q: 'Why does the 2024 driver-hours cap matter to ports?', a: 'Time waiting at a gate counts against limited driver hours, so long port queues make trucking firms reluctant to take port jobs or raise prices.' }
      ]
    },
    'sp-gate-project': {
      facts: [
        ['Truck appointment system', 'Truckers book a time slot to visit the terminal; the terminal caps bookings per slot.'],
        ['Turn time', 'Gate-in to gate-out for a truck; the main KPI of a gate project.'],
        ['Cut-off', 'The latest time an export box may arrive to make its planned ship.'],
        ['Walk-in capacity', 'Gate capacity kept free for trucks without a booking.'],
        ['Pilot', 'A limited trial with a few users to prove a change before full rollout.']
      ],
      pitfalls: [
        'Buying capacity for the peak when the peak itself can be moved.',
        'Launching appointments without truckers in the design: they will book every slot or ignore the system.',
        'Setting no rule for no-shows, so booked slots sit empty while walk-ins wait.'
      ],
      uses: [
        'Writing the discovery report for a terminal client.',
        'Comparing options with cost, time and effect in one table.',
        'Defining KPIs that prove a project worked.'
      ],
      interview: [
        { q: 'Arrivals in three hours are 90, 110 and 95 trucks; capacity is 70. What is the queue after each hour, starting from zero?', a: '20, then 20 + 110 − 70 = 60, then 60 + 95 − 70 = 85 trucks.' },
        { q: 'Why test truck appointments before building more lanes?', a: 'They are cheaper and faster, and if the queue comes from bunched arrivals, spreading arrivals removes it without new construction.' }
      ]
    },
    'sp-berth-incident': {
      facts: [
        ['Berth window', 'An agreed time slot at a berth for a line\'s ship, part of the terminal contract.'],
        ['Crane-hour', 'One crane working for one hour; productivity is often stated in moves per crane-hour.'],
        ['Duty manager', 'The person who makes operational decisions on a shift.'],
        ['Blameless review', 'A post-incident review that looks for causes in systems and processes, not people.'],
        ['Cut-and-run', 'A ship leaves before all planned moves are done to protect its schedule.']
      ],
      pitfalls: [
        'Deciding by who shouts loudest instead of working out waiting hours and costs.',
        'Telling one line and forgetting truckers and the yard, who must change plans too.',
        'Closing the incident without owners and dates on the actions.'
      ],
      uses: [
        'Night-shift decisions at a busy terminal.',
        'Training new planners with past cases.',
        'Writing the incident report for a client line.'
      ],
      interview: [
        { q: 'With 3 cranes at 30 moves per crane-hour, how long does a 1,800-move ship take?', a: '1,800 ÷ 90 = 20 hours. With 4 cranes it would take 15.' },
        { q: 'What goes into a good incident update to a shipping line?', a: 'What happened, the new times, what the terminal is doing about it, any choice the line must make, and when the next update will come.' }
      ]
    }
  });
})();
