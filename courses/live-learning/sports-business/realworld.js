/* Sports & Fitness Business track: Real world lessons (level 'pro'): a client project (a cashless stadium app
 * and its first match-day incident), the Japan sports market, and renewing a sponsor deal with data.
 * Uses the stage kit window.TSPORTSBUSI from core.js. Stage is 800 x 450 px. Notes panel: steps find
 * their lines by key with at(). Every step paints its full end state; every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSPORTSBUSI;
  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys;
  var S = [];

  /* ======================= 1. Client case: a cashless stadium app ======================= */
  (function () {
    var st = K.stage('tsportsbusi-r1-');
    var I = st.I, W = st.W;
    var nt = K.notes('stadium-app', [
      ['h1', '# Client Case: A Stadium App'],
      ['brief', 'Kawasemi FC + Minato Digital (both fictional)'],
      ['goals', 'Goals: digital tickets, order-ahead food, know more fans'],
      ['', ''],
      ['h2', '# Plan'],
      ['plan', 'Discovery 6 wks → build 16 wks → pilot 2 matches → roll-out'],
      ['arch', 'App → cloud ticket service ← gate scanners over stadium Wi-Fi'],
      ['', ''],
      ['h3', '# Match day 1: capacity check'],
      ['need', '12,000 fans arrive in the last hour: 200 a minute'],
      ['lanes', '30 lanes × 8 scans a minute = 240: enough'],
      ['', ''],
      ['h4', '# Incident'],
      ['wifi', 'Wi-Fi overloaded → 3 scans a minute → 90 a minute'],
      ['queue', '20 minutes later: 2,200 fans queuing'],
      ['fix', 'Switch scanners to offline mode: 10 a minute → 300'],
      ['clear', 'Queue gone in 22 minutes, before kick-off'],
      ['trade', 'Trade-off: offline can miss a copied ticket → rotating QR, sync every 30 s'],
      ['', ''],
      ['h5', '# After the season'],
      ['res', 'Gate wait 4 min · known fans 40% → 65% · food ¥900 → ¥1,050'],
      ['', ''],
      ['take', '→ Test with real crowds; design for the network failing']
    ]);
    var at = nt.at;
    var ARRIVE = 12000, MIN = 60, LANES = 30, ONLINE = 8, WEAK = 3, OFFLINE = 10, DOWN = 20;
    var NEED = ARRIVE / MIN, CAP_ON = LANES * ONLINE, CAP_WEAK = LANES * WEAK, CAP_OFF = LANES * OFFLINE;
    var QUEUE = (NEED - CAP_WEAK) * DOWN, CLEAR = QUEUE / (CAP_OFF - NEED);
    var FOOD0 = 900, FOOD1 = 1050;
    if (NEED !== 200 || CAP_ON !== 240 || CAP_WEAK !== 90 || CAP_OFF !== 300 || QUEUE !== 2200 || CLEAR !== 22 ||
      Math.round((FOOD1 / FOOD0 - 1) * 100) !== 17) throw new Error('stadium-app: data');
    var GOALS = [['Gate wait', 'under 10 min', 'green'], ['Known fans', '40% → 60%', 'blue'], ['Food per fan', yen(FOOD0) + ' → ' + yen(1000), 'amber'], ['Cashless kiosks', '100%', 'purple']];
    var PH = [['Discovery', 6, 'gray'], ['Build', 16, 'blue'], ['Pilot', 4, 'amber'], ['Roll-out', 6, 'green']];
    var PX = 24, PW = 552, WEEKS = sum(PH.map(function (p) { return p[1]; }));
    var phX = [], acc = 0;
    PH.forEach(function (p) { phX.push(PX + Math.round(acc * PW / WEEKS)); acc += p[1]; });
    var NODES = [['Fan app', 'ticket QR, orders', 'blue', 24], ['Ticket service', 'cloud', 'purple', 224], ['Gate scanners', '30 lanes', 'green', 444]];
    var BARS = [['Fans arriving', NEED, 'gray'], ['Online scans', CAP_ON, 'green'], ['Weak Wi-Fi', CAP_WEAK, 'red'], ['Offline mode', CAP_OFF, 'blue']];
    var BX = 200, BY = 150, BDY = 42, BSC = 1.2;
    var goals = keys('g', 4), phases = keys('p', 4) + ' pl';
    var arch = keys('n', 3) + ' w0 w1 wifi';
    var bar = function (k) { return 'bl' + k + ' bb' + k; };
    var setQ = function (a, q, c, note) {
      st.text(a, 't0', K.tile('Lanes', String(LANES), 'gates open 60 min before'));
      st.text(a, 't1', K.tile('Queue', K.f('{0} fans', K.n(q)), note));
      st.text(a, 't2', K.tile('Clears in', c, K.f('net {0} fans a minute', CAP_OFF - NEED)));
    };
    S.push({
      level: 'pro', id: 'stadium-app', title: 'Client Case: A Cashless Stadium App', pillar: 'Client project', file: 'stadium-app.md',
      tag: 'A club and its IT partner launch digital tickets; on match day 1 the stadium Wi-Fi fails, and an <b>offline fallback</b> saves kick-off.',
      code: nt.code,
      html:
        LL.svg(W('w0', 'M 174 84 L 220 84', { marker: 'm-arrow' }) + W('w1', 'M 440 84 L 398 84', { marker: 'm-arrow' })) +
        I('cap', 24, 22, 'Kawasemi FC × Minato Digital (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        GOALS.map(function (g, k) { return I('g' + k, 24 + k * 142, 60, K.tile(g[0], g[1]), { w: 132, cls: 'tsportsbusi-tile tsportsbusi-sm ' + g[2] }); }).join('') +
        PH.map(function (p, k) {
          var w = (k < 3 ? phX[k + 1] : PX + PW) - phX[k];
          return I('p' + k, phX[k], 200, K.f('<b>{0}</b><small>{1} wks</small>', p[0], p[1]), { w: w, h: 48, cls: 'tsportsbusi-seg ' + p[2] });
        }).join('') +
        I('pl', 24, 258, K.f('{0} weeks from kick-off meeting to full roll-out', WEEKS), { w: 552, cls: 'tsportsbusi-cap' }) +
        NODES.map(function (n, k) { return I('n' + k, n[3], 56, K.node(n[0], n[1]), { w: k === 1 ? 170 : 150, h: 56, cls: 'tsportsbusi-node ' + n[2] }); }).join('') +
        I('wifi', 380, 116, 'stadium Wi-Fi', { w: 130, cls: 'tsportsbusi-tag gray' }) +
        BARS.map(function (b, k) {
          return I('bl' + k, 24, BY + k * BDY, b[0], { w: 168, h: 34, cls: 'tsportsbusi-blab' }) +
            I('bb' + k, BX, BY + k * BDY, K.f('<span>{0} / min</span>', b[1]), { w: Math.round(b[1] * BSC), h: 34, cls: 'tsportsbusi-bar ' + b[2] });
        }).join('') +
        I('t0', 24, 322, '', { w: 176, cls: 'tsportsbusi-tile gray' }) +
        I('t1', 212, 322, '', { w: 176, cls: 'tsportsbusi-tile red' }) +
        I('t2', 400, 322, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('r0', 24, 180, K.tile('Gate wait (median)', '4 min', 'goal: under 10'), { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('r1', 212, 180, K.tile('Known fans', '40% → 65%', 'goal: 60%'), { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('r2', 400, 180, K.tile('Food per fan', yen(FOOD0) + ' → ' + yen(FOOD1), '+' + Math.round((FOOD1 / FOOD0 - 1) * 100) + '%'), { w: 176, cls: 'tsportsbusi-tile amber' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Test with real crowds; design for the network failing</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'brief', 'goals'), say: 'Kawasemi FC hires Minato Digital for a stadium app: <b>digital tickets</b>, order-ahead food and a better view of its fans.', run: function (a) {
          st.side(a, 'The brief', ['Four goals, each with a number.', 'Agreed with the club before any design.']);
          st.paint(a, 'cap side ' + goals);
        }, wait: 4000 },
        { line: at('h2', 'plan'), say: K.f('The plan: 6 weeks discovery, 16 weeks build, a <b>pilot</b> on two matches, then roll-out: {0} weeks in all.', WEEKS), run: function (a) {
          st.side(a, 'Phases', ['Build must end before the season starts.', 'The pilot uses two low-demand matches.']);
          st.paint(a, 'cap side ' + goals + ' ' + phases);
        }, wait: 4000 },
        { line: at('arch'), say: 'The design: the app shows a QR ticket; <b>gate scanners</b> check each one with the cloud ticket service over the stadium Wi-Fi.', run: function (a) {
          st.tone(a, 'wifi', 'gray');
          st.side(a, 'Online check', ['Each scan asks the cloud: valid, not used yet?', 'Simple, and stops copied tickets.']);
          st.paint(a, 'cap side ' + arch);
        }, wait: 4000 },
        { line: at('h3', 'need', 'lanes'), say: K.f('<b>Capacity check</b>: {0} fans in the last hour = {1} a minute. {2} lanes × {3} scans = {4} a minute: enough.', K.n(ARRIVE), NEED, LANES, ONLINE, CAP_ON), run: function (a) {
          st.tone(a, 'wifi', 'gray');
          st.side(a, 'Peak, not average', ['Most fans arrive in the last hour.', 'Plan lanes for the peak minute.']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(1));
        }, wait: 4400 },
        { line: at('h4', 'wifi', 'queue'), say: K.f('Match day 1: 15,000 phones overload the <b>Wi-Fi</b>. Each scan waits for the cloud: 3 a minute per lane. After {0} minutes, <b>{1}</b> fans are queuing.', DOWN, K.n(QUEUE)), run: function (a) {
          st.tone(a, 'wifi', 'red');
          setQ(a, QUEUE, '—', K.f('after {0} min', DOWN));
          st.side(a, 'Incident', [K.f('The gates take only {0} a minute.', CAP_WEAK), 'Kick-off is 40 minutes away.']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(1) + ' ' + bar(2) + ' t0 t1');
          a.flash(st.ids('wifi bb2'));
        }, wait: 4600 },
        { line: at('fix', 'clear'), say: K.f('The team switches scanners to <b>offline mode</b>: signed QR codes are checked on the device. {0} a minute; the queue is gone in {1} minutes.', CAP_OFF, CLEAR), run: function (a) {
          st.tone(a, 'wifi', 'red');
          setQ(a, QUEUE, K.f('{0} min', CLEAR), 'peak, then falling');
          st.side(a, 'Fallback', ['Ticket list and keys were already on each scanner.', 'One decision, one radio call.']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(1) + ' ' + bar(2) + ' ' + bar(3) + ' t0 t1 t2');
          a.flash(st.ids('bb3 t2'));
        }, wait: 4600 },
        { line: at('trade'), say: 'The <b>trade-off</b>: offline, a scanner cannot see a copy used at another gate. Fix: QR codes that change every few seconds, and scanners that sync every 30 seconds.', run: function (a) {
          st.tone(a, 'wifi', 'amber');
          setQ(a, 0, K.f('{0} min', CLEAR), 'cleared before kick-off');
          st.side(a, 'Accepted risk', ['A screenshot no longer works.', 'Any double entry shows up within 30 s.']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(3) + ' t0 t1 t2');
        }, wait: 4600 },
        { line: at('h5', 'res'), say: K.f('The post-mortem adds a load test with real crowd traffic. After the season: gate wait <b>4 min</b>, known fans 65%, food spend +{0}%.', Math.round((FOOD1 / FOOD0 - 1) * 100)), run: function (a) {
          st.side(a, 'Post-mortem', ['Blameless: what failed, not who.', 'Offline mode is now the default at peak.']);
          st.paint(a, 'cap side ' + goals + ' r0 r1 r2');
        }, wait: 4400 },
        { line: at('take'), say: 'On match day the plan meets 15,000 people at once. <b>Design for failure</b>: know the peak, test it, and have a fallback ready.', run: function (a) {
          st.side(a, 'Takeaway', ['Every online step needs an offline plan.', 'Rehearse the switch before match day.']);
          st.paint(a, 'cap side ' + goals + ' r0 r1 r2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'stadium-app': {
        facts: [['Peak throughput', 'Fans per minute the gates can take; plan for the busiest minute, not the average.'],
          ['Offline validation', 'The scanner checks a signed QR code on the device, without asking the server.'],
          ['Rotating QR code', 'A ticket code that changes every few seconds, so a screenshot cannot be reused.'],
          ['Post-mortem (振り返り)', 'A blameless review after an incident: timeline, cause, fixes, owners.']],
        pitfalls: ['Testing the app on office Wi-Fi: a full stadium behaves very differently.',
          'Having a fallback that nobody has practised.',
          'Measuring launch success by downloads instead of the goals agreed with the client.'],
        uses: ['Go-live planning for any event system: tickets, POS, entry.', 'Match-day runbooks with clear switch-over decisions.',
          'Client reports that tie results back to agreed KPIs.'],
        interview: [{ q: 'Your ticket scanners slow down on match day because the network is overloaded. What do you do?',
          a: 'First protect the fans: switch to the offline mode we prepared and open extra manual lanes. Then accept a small, time-limited risk of copied tickets, reduced by rotating codes and frequent sync. After the match, run a post-mortem and add a crowd-level load test.' }]
      }
    });
  })();

  /* ======================= 2. The Japan sports market ======================= */
  (function () {
    var st = K.stage('tsportsbusi-r2-');
    var I = st.I;
    var nt = K.notes('japan-market', [
      ['h1', '# The Japan Sports Market'],
      ['map', 'Pro baseball, J.League, B.League, fitness'],
      ['', ''],
      ['h2', '# Leagues'],
      ['npb', 'NPB baseball: 12 teams in two leagues of 6'],
      ['jl', 'J.League football: since 1993, J1–J3, clubs tied to a hometown'],
      ['bl', 'B.League basketball: since 2016, arenas matter'],
      ['fit', 'Fitness: gym membership is low compared with the US and UK'],
      ['', ''],
      ['h3', '# Two ownership models (fictional clubs, ¥M)'],
      ['corp', 'Tetsudo Stars: parent company pays ¥2,000M of ¥6,000M'],
      ['comm', 'Kawasemi FC: ¥4,000M, 300 local sponsors'],
      ['risk', 'Parent cuts ¥500M → −8% · biggest local sponsor leaves → −3%'],
      ['', ''],
      ['h4', '# Venues'],
      ['venue', 'Many stadiums are public; private operators can run them (指定管理者制度)'],
      ['', ''],
      ['h5', '# Working with Japanese clients'],
      ['work', 'Nemawashi and ringi · pilot first · documents in Japanese'],
      ['', ''],
      ['take', '→ Know who pays, who decides, and who owns the venue']
    ]);
    var at = nt.at;
    var MKT = [['NPB baseball', ['12 teams, 2 leagues of 6', 'Many owned by big companies'], 'blue'],
      ['J.League', ['Since 1993, J1 to J3', 'Clubs tied to a hometown'], 'green'],
      ['B.League', ['Basketball, since 2016', 'Arenas as town hubs'], 'amber'],
      ['Fitness', ['Low membership rate', '24-hour and small gyms grow'], 'purple']];
    /* revenue mixes, ¥M: [label, value, tone] */
    var CORP = [['Parent', 2000, 'red'], ['Tickets', 1500, 'green'], ['Sponsors', 1000, 'purple'], ['Media', 800, 'blue'], ['Other', 700, 'gray']];
    var COMM = [['Media', 1200, 'blue'], ['Matchday', 1000, 'green'], ['Sponsors', 1400, 'purple'], ['Goods', 400, 'amber']];
    var TC = sum(CORP.map(function (c) { return c[1]; })), TM = sum(COMM.map(function (c) { return c[1]; }));
    var CUT = 500, BIG = 120, LOCALS = 300;
    if (TC !== 6000 || TM !== 4000 || Math.round(CUT / TC * 100) !== 8 || Math.round(BIG / TM * 100) !== 3 || CORP[0][1] / TC > 0.34) throw new Error('japan-market: data');
    var BX = 24, SC = 0.092;
    var segs = function (p, arr, y) {
      var x = BX;
      return arr.map(function (c, k) {
        var w = Math.round(c[1] * SC);
        var h = I(p + k, x, y, K.f('<b>{0}</b><small>{1}</small>', K.n(c[1]), c[0]), { w: w, h: 44, cls: 'tsportsbusi-seg ' + c[2] });
        x += w;
        return h;
      }).join('');
    };
    var cards = keys('k', 4);
    var model = 'lc ' + keys('c', 5) + ' lm ' + keys('m', 4);
    var WORK = [['根回し nemawashi', 'talk to each person before the meeting'], ['稟議 ringi', 'written approval passes up the company'],
      ['Pilot first', 'a small, safe trial before a big contract'], ['Japanese documents', 'proposals and manuals in Japanese']];
    var work = keys('wk', 4);
    S.push({
      level: 'pro', id: 'japan-market', title: 'The Japan Sports Market', pillar: 'Japan', file: 'japan-market.md',
      tag: 'Japan’s sports business mixes <b>company-owned teams</b> and <b>hometown clubs</b>; knowing who pays and who decides shapes every project.',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Japan sports market: an overview', { w: 570, cls: 'tsportsbusi-cap' }) +
        MKT.map(function (c, k) {
          return I('k' + k, 24 + k * 142, 56, K.hd(c[0]) + c[1].map(function (l) { return K.li(l); }).join(''), { w: 132, cls: 'card ' + c[2] + ' tsportsbusi-card' });
        }).join('') +
        I('lc', 24, 70, K.f('Tetsudo Stars (corporate model) · {0}', m(TC)), { w: 560, cls: 'tsportsbusi-cap' }) + segs('c', CORP, 94) +
        I('lm', 24, 166, K.f('Kawasemi FC (community model) · {0}', m(TM)), { w: 560, cls: 'tsportsbusi-cap' }) + segs('m', COMM, 190) +
        I('t0', 24, 260, K.tile(K.f('Parent cuts {0}', m(CUT)), '−' + Math.round(CUT / TC * 100) + '%', 'of Tetsudo revenue'), { w: 260, cls: 'tsportsbusi-tile red' }) +
        I('t1', 300, 260, K.tile('Biggest sponsor leaves', '−' + Math.round(BIG / TM * 100) + '%', K.f('{0} of {1} sponsors', m(BIG), LOCALS)), { w: 276, cls: 'tsportsbusi-tile purple' }) +
        I('v0', 24, 230, K.tile('Venue owner', 'City', 'stadium built with public money'), { w: 176, cls: 'tsportsbusi-tile gray' }) +
        I('v1', 212, 230, K.tile('Operator', 'Club', 'designated manager'), { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('v2', 400, 230, K.tile('Days in use', '365', 'events, cafe, gym, school visits'), { w: 176, cls: 'tsportsbusi-tile blue' }) +
        WORK.map(function (w, k) {
          return I('wk' + k, 24 + (k % 2) * 282, 70 + Math.floor(k / 2) * 92, K.hd(w[0]) + K.li(w[1]), { w: 270, cls: 'card ' + ['blue', 'purple', 'green', 'amber'][k] + ' tsportsbusi-card' });
        }).join('') +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Know who pays, who decides and who owns the venue</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'map'), say: 'Four big parts of the Japan market: <b>pro baseball</b>, the <b>J.League</b>, the <b>B.League</b> and <b>fitness</b>.', run: function (a) {
          st.side(a, 'Market map', ['Each part has its own owners and money flows.', 'Clients differ a lot between them.']);
          st.paint(a, 'cap side ' + cards);
        }, wait: 3800 },
        { line: at('h2', 'npb'), say: '<b>NPB</b> baseball has 12 teams in two leagues of six. Many teams belong to large companies in media, rail, food or IT.', run: function (a) {
          st.side(a, 'Pro baseball', ['The oldest and biggest pro league.', 'The team also advertises its parent’s brand.']);
          st.paint(a, 'cap side ' + cards);
          a.flash(st.id('k0'));
        }, wait: 4000 },
        { line: at('jl'), say: 'The <b>J.League</b> started in 1993 and has three divisions, J1 to J3. Each club has a <b>hometown</b> (ホームタウン) and works with local partners.', run: function (a) {
          st.side(a, 'Football', ['Promotion and relegation between divisions.', 'Local firms and the city are key partners.']);
          st.paint(a, 'cap side ' + cards);
          a.flash(st.id('k1'));
        }, wait: 4000 },
        { line: at('bl', 'fit'), say: 'The <b>B.League</b> (basketball) started in 2016 and puts arenas at the centre. In <b>fitness</b>, gym membership is low compared with the US and UK, so there is room to grow.', run: function (a) {
          st.side(a, 'Basketball and fitness', ['Arenas host concerts and events too.', 'Small 24-hour gyms and senior fitness are growing.']);
          st.paint(a, 'cap side ' + cards);
          a.flash(st.ids('k2 k3'));
        }, wait: 4600 },
        { line: at('h3', 'corp', 'comm'), say: K.f('Two <b>ownership models</b>. Tetsudo Stars gets {0} of {1} from its parent company; Kawasemi FC lives on {2} local sponsors, media and tickets.', m(CORP[0][1]), m(TC), LOCALS), run: function (a) {
          st.side(a, 'Who pays', ['Corporate: the parent covers part of the cost.', 'Community: many small partners and the city.']);
          st.paint(a, 'cap side ' + model);
        }, wait: 4600 },
        { line: at('risk'), say: K.f('If the parent cuts {0}, Tetsudo loses <b>{1}%</b> at once. If Kawasemi’s biggest sponsor leaves, it loses about {2}%.', m(CUT), Math.round(CUT / TC * 100), Math.round(BIG / TM * 100)), run: function (a) {
          st.side(a, 'Dependence', ['One big payer is a single point of failure.', 'Many small partners spread the risk.']);
          st.paint(a, 'cap side ' + model + ' t0 t1');
          a.flash(st.ids('c0 t0'));
        }, wait: 4400 },
        { line: at('h4', 'venue'), say: 'Many stadiums and arenas are <b>owned by local governments</b>. Under the designated manager system (指定管理者制度) a club or company can run the venue all year.', run: function (a) {
          st.side(a, 'Venue', ['Running the venue adds non-match income.', 'Contracts with the city set fees and duties.']);
          st.paint(a, 'cap side ' + model + ' v0 v1 v2');
        }, wait: 4600 },
        { line: at('h5', 'work'), say: 'Working with Japanese clients: <b>nemawashi</b> before meetings, <b>ringi</b> approval, a pilot before a big contract, and documents in Japanese.', run: function (a) {
          st.side(a, 'Decisions take time', ['Many people approve, then the plan holds.', 'Plan the schedule around it.']);
          st.paint(a, 'cap side ' + work);
        }, wait: 4600 },
        { line: at('take'), say: 'Before any project in Japan, map <b>who pays, who decides and who owns the venue</b>.', run: function (a) {
          st.side(a, 'Takeaway', ['Parent company, city, local partners.', 'Respect the approval path.']);
          st.paint(a, 'cap side ' + work + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['NPB (日本野球機構)', 'Japan’s pro baseball organisation: 12 teams in the Central and Pacific Leagues.'],
          ['J.League (Jリーグ)', 'Pro football league founded in 1993; divisions J1, J2 and J3; clubs have a hometown.'],
          ['B.League (Bリーグ)', 'Pro basketball league launched in 2016.'],
          ['Designated manager system (指定管理者制度)', 'Lets a private company or group run a public facility such as a stadium.']],
        pitfalls: ['Pitching only to the club when the parent company or the city makes the decision.',
          'Expecting a fast yes: approval goes through several people (ringi).',
          'Copying an overseas model without checking how the venue and ownership work in Japan.'],
        uses: ['Market entry plans for sports-tech vendors.', 'Partnership proposals to clubs and their parent companies.',
          'Venue projects with local governments.'],
        interview: [{ q: 'How is a company-owned baseball team different from a hometown football club as a client?',
          a: 'The baseball team often decides with its parent company, which also sees the team as brand advertising. The football club depends on many local sponsors and the city, often its stadium owner. I would map who pays and who approves before proposing anything.' }]
      }
    });
  })();

  /* ======================= 3. Renewing a sponsor with data ======================= */
  (function () {
    var st = K.stage('tsportsbusi-r3-');
    var I = st.I, W = st.W;
    var nt = K.notes('sponsor-renewal', [
      ['h1', '# Renewing a Sponsor with Data'],
      ['sit', 'Aozora Bank (fictional): shirt sponsor, ¥300M a year, deal ends'],
      ['ask', 'The bank’s CFO: “What did we get for our money?”'],
      ['', ''],
      ['h2', '# Measured value, last season (¥M)'],
      ['media', 'TV and streaming: 20,400 s of clear logo time ÷ 30 s × ¥250,000 = 170'],
      ['soc', 'Social: 12M views at ¥500 per 1,000 = 6 · hospitality 20 × ¥1.5M = 30'],
      ['acc', 'Fan campaign: 4,000 new accounts × ¥20,000 = 80'],
      ['tot', 'Total 286: below the ¥300M fee'],
      ['', ''],
      ['h3', '# New value'],
      ['pay', 'Stadium cashless partner: projected +100 → 386'],
      ['', ''],
      ['h4', '# Negotiation'],
      ['prop', 'Club asks ¥360M · bank offers ¥330M'],
      ['deal', 'Deal: ¥340M + ¥20M bonus at 5,000 new accounts, 3 years'],
      ['meas', 'Quarterly report; morals clause both ways'],
      ['', ''],
      ['take', '→ Sell measured value, and share the upside']
    ]);
    var at = nt.at;
    var FEE = 300, ASK = 360, OFFER = 330, DEAL = 340, BONUS = 20;
    var SECS = 34 * 600, SPOT = 250000, MEDIA = SECS / 30 * SPOT / 1e6;
    var SOCIAL = 12e6 / 1000 * 500 / 1e6, HOSP = 20 * 1.5, ACC = 4000 * 20000 / 1e6, PAY = 100;
    var PARTS = [['TV', MEDIA, 'blue'], ['Social', SOCIAL, 'purple'], ['Hosp.', HOSP, 'amber'], ['Accounts', ACC, 'green']];
    var TOT = sum(PARTS.map(function (p) { return p[1]; })), NEW = TOT + PAY;
    if (SECS !== 20400 || MEDIA !== 170 || SOCIAL !== 6 || HOSP !== 30 || ACC !== 80 || TOT !== 286 || NEW !== 386 ||
      (TOT / FEE).toFixed(2) !== '0.95' || (NEW / ASK).toFixed(2) !== '1.07') throw new Error('sponsor-renewal: data');
    var BASE = 300, SC = 0.6, CX0 = 64, CDX = 72, CW = 52;
    var cx = function (k) { return CX0 + k * CDX; };
    var y = function (v) { return BASE - Math.round(v * SC); };
    /* waterfall: [key, label, from, to, tone] */
    var COLS = [], acc = 0;
    PARTS.forEach(function (p, k) { COLS.push(['c' + k, p[0], acc, acc + p[1], p[2]]); acc += p[1]; });
    COLS.push(['c4', 'Total', 0, TOT, 'gray'], ['c5', 'Cashless', TOT, NEW, 'green tsportsbusi-plan'], ['c6', 'New total', 0, NEW, 'blue']);
    var colHtml = COLS.map(function (c, k) {
      var hgt = y(c[2]) - y(c[3]);
      return I(c[0], cx(k), y(c[3]), '', { w: CW, h: hgt, cls: 'tsportsbusi-col ' + c[4] }) +
        I('v' + k, cx(k) - 14, y(c[3]) - 19, (k === 5 ? '+' : '') + K.n(c[3] - c[2]), { w: CW + 28, cls: 'tsportsbusi-val' }) +
        I('x' + k, cx(k) - 12, BASE + 5, c[1], { w: CW + 24, cls: 'tsportsbusi-xl' });
    }).join('');
    var upto = function (n) { var r = []; for (var k = 0; k <= n; k++) r.push('c' + k, 'v' + k, 'x' + k); return r.join(' '); };
    var line = function (k, v, cls) { return W(k, 'M 50 ' + y(v) + ' L 552 ' + y(v), { cls: cls + ' dashed', marker: 'none' }); };
    var setT = function (a, value, price, pl) {
      st.text(a, 't0', K.tile('Measured value', m(value)));
      st.text(a, 't1', K.tile(pl, m(price)));
      st.text(a, 't2', K.tile('Value ÷ price', (value / price).toFixed(2) + '×', value >= price ? 'worth it' : 'below 1: hard to renew'));
    };
    S.push({
      level: 'pro', id: 'sponsor-renewal', title: 'Renewing a Sponsor with Data', pillar: 'Sponsorship', file: 'sponsor-renewal.md',
      tag: 'A sponsor renews when the club can <b>prove the value</b> it delivered and offer new value worth the price.',
      code: nt.code,
      html:
        LL.svg(line('lf', FEE, 'tsportsbusi-w-amber') + line('la', ASK, 'tsportsbusi-w-purple') + line('ld', DEAL, 'tsportsbusi-w-green')) +
        I('cap', 24, 22, 'Aozora Bank × Kawasemi FC · value per year, ¥M (fictional)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('lfl', 552, y(FEE) - 8, K.n(FEE), { w: 48, cls: 'tsportsbusi-ln amber' }) +
        I('lal', 552, y(ASK) - 8, K.n(ASK), { w: 48, cls: 'tsportsbusi-ln purple' }) +
        I('ldl', 552, y(DEAL) - 8, K.n(DEAL), { w: 48, cls: 'tsportsbusi-ln green' }) +
        colHtml +
        I('t0', 24, 330, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('t1', 212, 330, '', { w: 176, cls: 'tsportsbusi-tile amber' }) +
        I('t2', 400, 330, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>Sell measured value, and share the upside</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'sit', 'ask'), say: K.f('Aozora Bank pays <b>{0}</b> a year for the shirt, and the deal ends. Its CFO asks: what did we get for our money?', m(FEE)), run: function (a) {
          st.text(a, 't1', K.tile('Current fee', m(FEE), 'per year, 3-year deal'));
          st.side(a, 'The renewal', [K.f('The club wants more: {0}.', m(ASK)), 'The bank wants proof first.']);
          st.paint(a, 'cap side lf lfl t1');
        }, wait: 4000 },
        { line: at('h2', 'media'), say: K.f('<b>TV and streaming</b>: {0} seconds of clear logo time. Priced like 30-second ads at {1}: <b>{2}</b>.', K.n(SECS), yen(SPOT), m(MEDIA)), run: function (a) {
          st.text(a, 't1', K.tile('Current fee', m(FEE), 'per year, 3-year deal'));
          st.side(a, 'Media value', ['Count seconds when the logo is clearly visible.', 'Convert to the price of ads.']);
          st.paint(a, 'cap side lf lfl t1 ' + upto(0));
        }, wait: 4400 },
        { line: at('soc'), say: K.f('<b>Social media</b> adds {0} and <b>hospitality</b> boxes at 20 home matches {1}.', m(SOCIAL), m(HOSP)), run: function (a) {
          st.text(a, 't1', K.tile('Current fee', m(FEE), 'per year, 3-year deal'));
          st.side(a, 'Smaller parts', ['Social: views × price per 1,000 views.', 'Hospitality: what the boxes would cost to buy.']);
          st.paint(a, 'cap side lf lfl t1 ' + upto(2));
        }, wait: 4000 },
        { line: at('acc', 'tot'), say: K.f('The fan campaign opened {0} accounts worth {1} each: {2}. Total <b>{3}</b>: honestly, below the fee.', K.n(4000), yen(20000), m(ACC), m(TOT)), run: function (a) {
          setT(a, TOT, FEE, 'Current fee');
          st.side(a, 'Be honest', [K.f('Value ÷ fee = {0}.', (TOT / FEE).toFixed(2)), 'The CFO will check the numbers anyway.']);
          st.paint(a, 'cap side lf lfl ' + upto(4) + ' t0 t1 t2');
          a.flash(st.id('c4'));
        }, wait: 4400 },
        { line: at('h3', 'pay'), say: K.f('So the club adds <b>new value</b>: the bank becomes the stadium’s cashless payment partner, projected at +{0}. New total {1}.', m(PAY), m(NEW)), run: function (a) {
          setT(a, NEW, FEE, 'Current fee');
          st.side(a, 'New value', ['Fans pay with the bank’s card at every kiosk.', 'Built on the stadium app.']);
          st.paint(a, 'cap side lf lfl ' + upto(6) + ' t0 t1 t2');
          a.flash(st.id('c5'));
        }, wait: 4400 },
        { line: at('h4', 'prop'), say: K.f('The club asks <b>{0}</b>: value ÷ price {1}. The bank offers {2}, because the cashless value is only a projection.', m(ASK), (NEW / ASK).toFixed(2), m(OFFER)), run: function (a) {
          setT(a, NEW, ASK, 'Club asks');
          st.side(a, 'Negotiation', ['Measured value is solid.', 'Projected value is a promise: it carries risk.']);
          st.paint(a, 'cap side la lal ' + upto(6) + ' t0 t1 t2');
        }, wait: 4400 },
        { line: at('deal'), say: K.f('The deal: <b>{0}</b> a year plus a {1} bonus if new accounts reach 5,000. The bank pays more only if the value appears.', m(DEAL), m(BONUS)), run: function (a) {
          setT(a, NEW, DEAL, 'Agreed base fee');
          st.side(a, 'Shared upside', ['Base fee covers measured value.', 'The bonus pays for proven new value.']);
          st.paint(a, 'cap side ld ldl ' + upto(6) + ' t0 t1 t2');
          a.flash(st.id('t1'));
        }, wait: 4400 },
        { line: at('meas'), say: 'The contract adds a <b>quarterly report</b> with the same measures, and a morals clause that protects both sides from scandal.', run: function (a) {
          setT(a, NEW, DEAL, 'Agreed base fee');
          st.side(a, 'Measure all year', ['Same method every quarter.', 'No surprises at the next renewal.']);
          st.paint(a, 'cap side ld ldl ' + upto(6) + ' t0 t1 t2');
        }, wait: 4000 },
        { line: at('take'), say: 'Sponsors renew for <b>measured value</b>. Be honest about the gap, add new value, and share the upside.', run: function (a) {
          setT(a, NEW, DEAL, 'Agreed base fee');
          st.side(a, 'Takeaway', ['Measure from day one of the deal.', 'Tie extra fees to results.']);
          st.paint(a, 'cap side ld ldl ' + upto(6) + ' t0 t1 t2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'sponsor-renewal': {
        facts: [['Media value', 'Seconds of clear logo exposure, priced at what the same time would cost as advertising.'],
          ['Activation (アクティベーション)', 'What the sponsor does with its rights, such as a fan campaign, to get results beyond the logo.'],
          ['Performance bonus', 'Extra fee paid only when an agreed result is reached.'],
          ['Morals clause', 'Lets either side end the deal if the other causes a serious scandal.']],
        pitfalls: ['Claiming value the sponsor cannot check: the CFO will discount it.',
          'Measuring only at renewal time instead of every quarter.',
          'Counting projected value as if it were already delivered.'],
        uses: ['Renewal proposals for shirt, stadium and partner deals.', 'Quarterly sponsor reports from the fan data platform.',
          'Pricing new sponsorship packages.'],
        interview: [{ q: 'A sponsor’s measured value is ¥286M and the fee is ¥300M. The club wants ¥360M. What do you do?',
          a: 'Show the measured numbers honestly, then add new value the sponsor cares about, such as a cashless payment partnership. Because new value is a projection, I would offer a lower base fee with a bonus tied to a result, like new accounts.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
