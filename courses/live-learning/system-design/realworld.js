/* System Design track — real-world cases (level 'pro'), builder B: a URL shortener (LinkLeaf),
 * a chat service (TalkTide) and a news feed (PicNest). All companies are fictional.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts);
 * every step sets its end state, so fast-forward lands on the same picture as playback.
 * CSS: realworld.css (lesson styles) + shared sds-b- pieces in advanced.css. Every id/class is prefixed sds-b-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'sds-b-';
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('system-design realworld: ' + what); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var field = function (label, id, v) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">' + (v === undefined ? '–' : v) + '</b></div>'; };
  var box = function (id, x, y, w, h, html, cls) { return I(P + id, x, y, html, { w: w, h: h, cls: 'sds-b-box ' + (cls || 'gray') + ' hidden' }); };
  var ln = function (id, x1, y1, x2, y2, cls) { return wire(P + id, 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2, { cls: 'sds-b-link ' + (cls || '') }); };
  /* set several capacity fields: [[id, text], ...] */
  var fill = function (a, pairs) { pairs.forEach(function (p) { a.set(P + p[0], p[1]); }); };

  var S = [];

  /* ======================= 1. URL shortener (LinkLeaf) ======================= */
  var US_NEW = 100e6, US_MONTH = 30 * 86400, US_RW = 100, US_YEARS = 5, US_BYTES = 500, US_HIT = 0.9;
  var US_WPS = US_NEW / US_MONTH, US_RPS = US_WPS * US_RW;
  var US_LINKS = US_NEW * 12 * US_YEARS, US_TB = US_LINKS * US_BYTES / 1e12;
  var US_C6 = Math.pow(62, 6), US_C7 = Math.pow(62, 7);
  var US_DBR = US_RPS * (1 - US_HIT);
  var ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var usEncode = function (n) {
    var s = '', rs = [];
    while (n) { var r = n % 62; rs.push(r); n = (n - r) / 62; s = ABC[r] + s; }
    return { code: s || '0', rs: rs };
  };
  var US_ID = 1000000, US_E = usEncode(US_ID), US_E2 = usEncode(2 * US_ID);
  must(Math.round(US_WPS) === 39 && Math.round(US_RPS) === 3858 && US_LINKS === 6e9 && US_TB.toFixed(1) === '3.0' &&
    US_C6 === 56800235584 && US_C7 === 3521614606208 && US_C6 > US_LINKS && Math.round(US_DBR) === 386 &&
    US_E.code === '4c92' && US_E.rs.join() === '2,9,12,4' && US_E2.code === '8oi4' && ABC.length === 62, 'shortener data');
  var usB = function (v) { return (v / 1e9).toFixed(1) + ' B'; };
  var usNote = function (a, html, t) { a.show(P + 'us-res'); a.set(P + 'us-resv', html); tone(a, P + 'us-res', t); };

  S.push({
    level: 'pro', id: 'sd-url-shortener', title: 'Case: A URL Shortener', pillar: 'Case study', file: 'shortener.py',
    tag: 'LinkLeaf turns long links into short codes. Size it first, then pick <b>base-62 codes</b>, <b>ID blocks</b>, a <b>cache</b> for redirects and an async click log.',
    code: [
      'import string',
      'ABC = string.digits + string.ascii_letters',
      'WPS = 100e6 / 2_592_000  # ~39 writes/s',
      '',
      'def encode(n):            # base 62',
      '    s = ""',
      '    while n:',
      '        n, r = divmod(n, 62)',
      '        s = ABC[r] + s',
      '    return s or "0"',
      '',
      'class Shortener:',
      '    def __init__(self, block_start):',
      '        self.next = block_start  # own IDs',
      '        self.db, self.cache = {}, {}',
      '    def shorten(self, url):',
      '        code = encode(self.next)  # 4c92',
      '        self.next += 1',
      '        self.db[code] = url',
      '        return code',
      '    def resolve(self, code):',
      '        if code not in self.cache:  # miss',
      '            self.cache[code] = self.db[code]',
      '        emit_click(code)      # async queue',
      '        return self.cache[code]  # 302'
    ].join('\n'),
    html: svg(
      ln('us-w0', 392, 175, 436, 175) + ln('us-w1', 500, 148, 500, 100) + ln('us-w2', 562, 162, 626, 110) +
      ln('us-w3', 562, 188, 626, 222) + ln('us-w4', 500, 202, 500, 252) + ln('us-w5', 562, 278, 626, 290)
    ) +
      I(P + 'us-cap', 16, 14, '<div class="hd">LinkLeaf · capacity</div>' +
        field('links / month', 'us-c0') + field('writes / s', 'us-c1') + field('reads / s', 'us-c2') +
        field('links, 5 years', 'us-c3') + field('storage', 'us-c4') + field('6-char codes', 'us-c5') +
        field('7-char codes', 'us-c6'), { w: 252, cls: 'card sds-b-tight blue hidden' }) +
      I(P + 'us-enc', 16, 270, '<div class="hd">encode(1,000,000)</div>' +
        field('remainders', 'us-e0') + field('as symbols', 'us-e1') + field('read backwards', 'us-e2'),
        { w: 252, cls: 'card sds-b-tight purple hidden' }) +
      box('us-cl', 296, 150, 96, 50, 'client', 'blue') +
      box('us-api', 438, 150, 124, 52, 'API servers<small>stateless</small>', 'purple') +
      box('us-id', 438, 40, 124, 58, 'ID blocks<small>1M–2M · 2M–3M …</small>', 'amber') +
      box('us-ca', 628, 82, 150, 50, 'cache<small>hot links</small>', 'green') +
      box('us-db', 628, 198, 150, 50, 'database<small>code → long URL</small>', 'gray') +
      box('us-qu', 438, 254, 124, 50, 'click queue<small>async</small>', 'amber') +
      box('us-an', 628, 266, 150, 50, 'analytics<small>counts later</small>', 'gray') +
      I(P + 'us-res', 296, 330, '<span id="' + P + 'us-resv">–</span>', { w: 482, cls: 'sds-b-note gray hidden' }) +
      moral('us-moral', 398, 'Estimate first, then let the numbers pick the design'),
    steps: [
      { line: [2], say: 'LinkLeaf expects <b>100 M new links a month</b> and 100 reads per write. That is only ~' + Math.round(US_WPS) + ' writes/s but ~<b>' +
        fmt(Math.round(US_RPS)) + ' reads/s</b>.', run: function (a) {
        a.show(P + 'us-cap');
        fill(a, [['us-c0', '100 M'], ['us-c1', '≈ ' + Math.round(US_WPS)], ['us-c2', '≈ ' + fmt(Math.round(US_RPS))]]);
      }, wait: 3000 },
      { line: [1, 2], say: 'Keep links 5 years: <b>' + usB(US_LINKS) + '</b> links, about <b>' + US_TB.toFixed(1) + ' TB</b>. Six base-62 characters give ' +
        usB(US_C6) + ' codes — enough; seven leave plenty of headroom.', run: function (a) {
        a.show(P + 'us-cap');
        fill(a, [['us-c3', usB(US_LINKS)], ['us-c4', US_TB.toFixed(1) + ' TB'], ['us-c5', usB(US_C6) + ' ✓'], ['us-c6', (US_C7 / 1e12).toFixed(2) + ' T']]);
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8, 9], say: 'A code is just a number written in <b>base 62</b> (0–9, a–z, A–Z). ID 1,000,000 → remainders ' +
        US_E.rs.join(', ') + ' → <b>' + US_E.code + '</b>.', run: function (a) {
        a.show(P + 'us-enc');
        fill(a, [['us-e0', US_E.rs.join(', ')], ['us-e1', US_E.rs.map(function (r) { return ABC[r]; }).join(' ')], ['us-e2', US_E.code]]);
      }, wait: 3200 },
      { line: [11, 12, 13], say: 'Where do IDs come from? Each API server reserves a <b>block</b> of 1 M IDs from a counter, then hands them out locally — no clash, no lock per request.', run: function (a) {
        a.show(q('us-api us-id'));
        a.draw(P + 'us-w1');
        usNote(a, 'server 1 uses 1,000,000… (<b>' + US_E.code + '</b>), server 2 uses 2,000,000… (<b>' + US_E2.code + '</b>). A hash of the URL would need collision checks.', 'amber');
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: '<b>Write path</b>: POST the long URL, take the next ID, encode it, store code → URL. The reply is the short link.', run: function (a) {
        a.show(q('us-cl us-db'));
        a.draw(q('us-w0 us-w3'));
        a.send(P + 'us-cl', P + 'us-api', 'POST'); a.later(500, function () { a.send(P + 'us-api', P + 'us-db', US_E.code); });
        usNote(a, 'POST https://… → saved as <b>' + US_E.code + '</b> → reply <b>lnk.example/' + US_E.code + '</b>', 'blue');
      }, wait: 3000 },
      { line: [20, 21, 22, 24], say: '<b>Read path</b>: GET /' + US_E.code + '. The first time the cache misses and the database answers; the cache keeps it for next time. Reply: <b>302</b> redirect.', run: function (a) {
        a.show(P + 'us-ca');
        a.draw(P + 'us-w2');
        a.send(P + 'us-cl', P + 'us-api', 'GET'); a.later(400, function () { a.send(P + 'us-api', P + 'us-ca', 'miss', 'bad'); });
        a.later(800, function () { a.send(P + 'us-db', P + 'us-api', 'URL', 'ok'); });
        usNote(a, 'GET /' + US_E.code + ' → cache miss → database → fill cache → <b>302</b> to the long URL', 'green');
      }, wait: 3200 },
      { line: [21, 22], say: 'Popular links are read again and again. With <b>' + Math.round(US_HIT * 100) + '%</b> cache hits the database sees only ~<b>' +
        Math.round(US_DBR) + ' reads/s</b> instead of ' + fmt(Math.round(US_RPS)) + '.', run: function (a) {
        a.add(P + 'us-ca', 'glow');
        usNote(a, fmt(Math.round(US_RPS)) + ' reads/s × ' + Math.round((1 - US_HIT) * 100) + '% misses = <b>≈ ' + Math.round(US_DBR) + ' database reads/s</b>', 'green');
      }, wait: 3000 },
      { line: [23], say: 'Counting clicks must not slow the redirect, so the API drops an event on a <b>queue</b> and analytics catch up later. 302 (not 301) keeps clicks coming back to count.', run: function (a) {
        a.rm(P + 'us-ca', 'glow');
        a.show(q('us-qu us-an'));
        a.draw(q('us-w4 us-w5'));
        a.send(P + 'us-api', P + 'us-qu', 'click');
        usNote(a, '<b>302</b> = temporary: browsers ask LinkLeaf every time (countable). <b>301</b> = permanent: browsers may cache it and skip you.', 'amber');
      }, wait: 3400 },
      { line: [2, 21], say: 'The numbers decided the design: reads dominate, so the cache matters more than the write path.', run: function (a) {
        a.show(P + 'us-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Chat service (TalkTide) ======================= */
  var CT_DAU = 10e6, CT_PER = 40, CT_PEAK = 3, CT_CONC = 0.3, CT_GW = 50000, CT_BYTES = 200;
  var CT_DAY = CT_DAU * CT_PER, CT_AVG = CT_DAY / 86400, CT_PK = CT_AVG * CT_PEAK;
  var CT_CON = CT_DAU * CT_CONC, CT_NGW = CT_CON / CT_GW, CT_GB = CT_DAY * CT_BYTES / 1e9;
  var CT_U = ['ana', 'ben', 'cai'];
  /* simulate the code: send, push, sync */
  var ct = (function () {
    var online = { 0: 'gw1', 1: 'gw2' }, seq = 0, log = [], pushes = [];
    var send = function (frm, to, text) {
      seq += 1; var m = [seq, frm, text]; log.push(m);
      to.forEach(function (u) { if (online[u]) pushes.push([online[u], u, seq]); });
    };
    send(0, [1, 2], 'hi'); send(1, [0, 2], 'yo');
    online[2] = 'gw2';
    var synced = log.filter(function (m) { return m[0] > 0; });
    return { log: log, pushes: pushes, synced: synced };
  })();
  must(CT_DAY === 4e8 && Math.round(CT_AVG) === 4630 && Math.round(CT_PK) === 13889 && CT_CON === 3e6 && CT_NGW === 60 && CT_GB === 80 &&
    ct.pushes.map(function (p) { return p.join(':'); }).join() === 'gw2:1:1,gw1:0:2' && ct.synced.length === 2, 'chat data');
  var ctPres = function (a, caiOn) {
    a.text(P + 'ct-pv', 'ana:gw1 · ben:gw2 · cai:' + (caiOn ? '<b>gw2</b>' : '<s>off</s>'));
  };
  var ctNote = function (a, html, t) { a.show(P + 'ct-res'); a.set(P + 'ct-resv', html); tone(a, P + 'ct-res', t); };

  S.push({
    level: 'pro', id: 'sd-chat', title: 'Case: A Chat Service', pillar: 'Case study', file: 'chat.py',
    tag: 'TalkTide delivers messages in real time. Keep <b>open connections</b> on gateways, <b>store every message first</b>, number it per chat, and let offline users <b>sync</b>.',
    code: [
      'from collections import defaultdict',
      '# 10M users x 40 msgs/day ~ 4,630/s',
      'online = {"ana": "gw1", "ben": "gw2"}',
      'seq = defaultdict(int)     # per chat',
      'log = defaultdict(list)    # chat -> msgs',
      '',
      'def send(chat, frm, to, text):',
      '    seq[chat] += 1',
      '    msg = (seq[chat], frm, text)',
      '    log[chat].append(msg)  # store first',
      '    for u in to:',
      '        gw = online.get(u)',
      '        if gw:                 # online',
      '            push(gw, u, msg)',
      '        # offline: fetched on sync',
      '    return msg[0]',
      '',
      'def sync(chat, last_seen):',
      '    return [m for m in log[chat]',
      '            if m[0] > last_seen]',
      '',
      'send("team", "ana", ["ben", "cai"], "hi")',
      'send("team", "ben", ["ana", "cai"], "yo")',
      'online["cai"] = "gw2"   # reconnects',
      'sync("team", last_seen=0)  # both msgs'
    ].join('\n'),
    html: svg(
      ln('ct-w0', 378, 62, 408, 62) + ln('ct-w1', 378, 172, 408, 172) + ln('ct-w2', 378, 290, 440, 198) +
      ln('ct-w3', 508, 62, 558, 108) + ln('ct-w4', 508, 172, 558, 128) + ln('ct-w5', 664, 142, 664, 166)
    ) +
      I(P + 'ct-cap', 16, 14, '<div class="hd">TalkTide · capacity</div>' +
        field('daily users', 'ct-c0') + field('messages / day', 'ct-c1') + field('average msg / s', 'ct-c2') +
        field('peak (× 3)', 'ct-c3') + field('open connections', 'ct-c4') + field('gateways (50k each)', 'ct-c5'),
        { w: 246, cls: 'card sds-b-tight blue hidden' }) +
      I(P + 'ct-ord', 16, 236, '<b>Order by sequence, not by clock.</b> Phone clocks drift; the chat service gives each message the next number for that chat.',
        { w: 246, cls: 'sds-b-note purple hidden' }) +
      I(P + 'ct-scale', 16, 236, '<b>Scale:</b> a group of 500 means 500 pushes per message, so cap group size or switch big channels to fetch-on-read. Split the log by chat ID.',
        { w: 246, cls: 'sds-b-note amber hidden' }) +
      CT_U.map(function (u, i) { return box('ct-u' + i, 286, [40, 150, 268][i], 92, 44, u, ['blue', 'green', 'gray'][i]); }).join('') +
      box('ct-g0', 410, 40, 98, 44, 'gw1<small>WebSocket</small>', 'purple') +
      box('ct-g1', 410, 150, 98, 44, 'gw2<small>WebSocket</small>', 'purple') +
      I(P + 'ct-pr', 560, 14, '<div class="hd">presence</div><div class="sds-b-pv" id="' + P + 'ct-pv">–</div>', { w: 218, cls: 'card gray hidden' }) +
      box('ct-svc', 560, 98, 218, 44, 'chat service<small>numbers + stores, then pushes</small>', 'blue') +
      I(P + 'ct-log', 560, 168, '<div class="hd">log · chat “team”</div>' +
        ct.log.map(function (m, k) {
          return '<div class="sds-b-msg" id="' + P + 'ct-m' + k + '"><b>#' + m[0] + '</b> ' + CT_U[m[1]] + ': ' + m[2] + '</div>';
        }).join(''), { w: 218, cls: 'card green hidden' }) +
      I(P + 'ct-res', 410, 326, '<span id="' + P + 'ct-resv">–</span>', { w: 368, cls: 'sds-b-note gray hidden' }) +
      moral('ct-moral', 398, 'Store first, then push; offline users catch up by sequence number'),
    steps: [
      { line: [1], say: 'TalkTide: <b>10 M daily users</b> sending 40 messages each — ~' + fmt(Math.round(CT_AVG)) + ' msg/s on average, ~<b>' +
        fmt(Math.round(CT_PK)) + '</b> at peak.', run: function (a) {
        a.show(P + 'ct-cap');
        fill(a, [['ct-c0', '10 M'], ['ct-c1', '400 M'], ['ct-c2', '≈ ' + fmt(Math.round(CT_AVG))], ['ct-c3', '≈ ' + fmt(Math.round(CT_PK))]]);
      }, wait: 3000 },
      { line: [2], say: 'Phones keep a <b>WebSocket</b> open to a gateway. 30% online at peak = 3 M connections ÷ 50,000 per gateway = <b>' + CT_NGW + ' gateways</b>.', run: function (a) {
        a.show(q('ct-cap ct-u0 ct-u1 ct-u2 ct-g0 ct-g1 ct-pr'));
        a.draw(q('ct-w0 ct-w1'));
        a.add(P + 'ct-u2', 'dim');
        ctPres(a, false);
        fill(a, [['ct-c4', '3 M'], ['ct-c5', String(CT_NGW)]]);
      }, wait: 3200 },
      { line: [6, 7, 8, 9, 21], say: 'ana sends “hi” to the team chat. The service gives it <b>#1</b> and <b>stores it first</b> — once it is in the log, it cannot be lost.', run: function (a) {
        a.show(q('ct-svc ct-log'));
        a.draw(q('ct-w3 ct-w4 ct-w5'));
        a.send(P + 'ct-u0', P + 'ct-g0', 'hi'); a.later(450, function () { a.send(P + 'ct-g0', P + 'ct-svc', 'hi'); });
        a.later(900, function () { a.show(P + 'ct-m0'); });
        a.hide(P + 'ct-m1');
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14], say: 'Fan-out: presence says ben is on gw2, so push it there. cai is <b>offline</b>: no push, the message simply waits in the log.', run: function (a) {
        a.show(P + 'ct-m0');
        a.send(P + 'ct-svc', P + 'ct-g1', '#1'); a.later(450, function () { a.send(P + 'ct-g1', P + 'ct-u1', '#1', 'ok'); });
        ctNote(a, 'pushed <b>#1</b> → ben via gw2 · cai offline: nothing to push', 'green');
      }, wait: 3000 },
      { line: [22], say: 'ben replies “yo”: it becomes <b>#2</b>, is stored, then pushed to ana through gw1.', run: function (a) {
        a.show(q('ct-m0 ct-m1'));
        a.send(P + 'ct-u1', P + 'ct-g1', 'yo'); a.later(450, function () { a.send(P + 'ct-svc', P + 'ct-g0', '#2'); });
        a.later(900, function () { a.send(P + 'ct-g0', P + 'ct-u0', '#2', 'ok'); });
        ctNote(a, 'stored <b>#2</b> · pushed → ana via gw1 · cai still offline', 'green');
      }, wait: 3000 },
      { line: [17, 18, 19, 23, 24], say: 'cai comes back online and asks: “anything after #0?” The log returns <b>#1 and #2</b>, in order. Nothing was lost.', run: function (a) {
        a.rm(P + 'ct-u2', 'dim'); tone(a, P + 'ct-u2', 'green');
        a.draw(P + 'ct-w2');
        ctPres(a, true);
        a.send(P + 'ct-log', P + 'ct-u2', '#1 #2', 'ok');
        ctNote(a, 'cai: sync(last_seen = 0) → <b>' + ct.synced.map(function (m) { return '#' + m[0] + ' ' + m[2]; }).join(', ') + '</b>', 'blue');
      }, wait: 3200 },
      { line: [7, 8], say: 'Why numbers? Two phones’ clocks can disagree by seconds. A <b>per-chat sequence</b> gives everyone the same order.', run: function (a) {
        a.show(P + 'ct-ord');
      }, wait: 3000 },
      { line: [10, 11, 12, 13], say: 'Group chats multiply the work: one message to 500 members is 500 pushes. Big channels switch to fetch-on-read.', run: function (a) {
        a.hide(P + 'ct-ord');
        a.show(P + 'ct-scale');
        ctNote(a, 'also: delivery receipts (✓ sent, ✓✓ delivered) are just small messages back the same way', 'gray');
      }, wait: 3200 },
      { line: [9, 17, 18, 19], say: 'Durable log first, real-time push second, sync by number to fill any gap.', run: function (a) {
        a.show(P + 'ct-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. News feed (PicNest) ======================= */
  var NF_DAU = 50e6, NF_READS = 10, NF_POSTS = 5e6, NF_AVGF = 200, NF_BIG = 2e6, NF_WRATE = 50000, NF_K = 3;
  var NF_RPS = NF_DAU * NF_READS / 86400, NF_PPS = NF_POSTS / 86400, NF_WPS = NF_POSTS * NF_AVGF / 86400, NF_SEC = NF_BIG / NF_WRATE;
  var NF_U = ['ana', 'ben', 'cai', 'dev'];
  var NF_FOL = { 0: [1, 2, 3], 1: [0, 2] };                       /* author -> follower indexes */
  var NF_PO = { a1: [0, 5], b1: [1, 7], k1: [-1, 3], k2: [-1, 9] }; /* post -> [author, time]; -1 = kiko */
  var nf = (function () {
    var feeds = { 0: [], 1: [], 2: [], 3: [] }, writes = [];
    ['a1', 'b1'].forEach(function (p) {
      var au = NF_PO[p][0];
      NF_FOL[au].forEach(function (f) { feeds[f].push(p); });
      writes.push(NF_FOL[au].length);
    });
    var cand = feeds[2].concat(['k1', 'k2']);
    var top = cand.slice().sort(function (x, y) { return NF_PO[y][1] - NF_PO[x][1]; }).slice(0, NF_K);
    return { feeds: feeds, writes: writes, top: top };
  })();
  must(Math.round(NF_RPS) === 5787 && Math.round(NF_PPS) === 58 && Math.round(NF_WPS) === 11574 && NF_SEC === 40 &&
    nf.writes.join() === '3,2' && nf.feeds[2].join() === 'a1,b1' && nf.top.join() === 'k2,b1,a1', 'news feed data');
  /* feed cards: [x, y, slots] for ana, ben, cai, dev */
  var NF_CARD = [[460, 14, 1], [630, 14, 1], [460, 96, 3], [630, 96, 1]];
  var nfSlot = function (u, k) { return [NF_CARD[u][0] + 10, NF_CARD[u][1] + 32 + k * 28]; };
  var nfLabel = function (p) { return p + ' · t' + NF_PO[p][1]; };
  /* items that can appear: [user, post] */
  var NF_IT = [[1, 'a1'], [2, 'a1'], [3, 'a1'], [0, 'b1'], [2, 'b1'], [2, 'k2']];
  var nfId = function (u, p) { return P + 'nf-i' + u + p; };
  /* place cai's items newest first among the visible ones */
  var nfCai = function (a, list) {
    ['a1', 'b1', 'k2'].forEach(function (p) {
      var k = list.indexOf(p);
      if (k < 0) { a.hide(nfId(2, p)); return; }
      a.show(nfId(2, p));
      var s = nfSlot(2, k); a.move(nfId(2, p), s[0], s[1]);
    });
  };
  var nfNote = function (a, html, t) { a.show(P + 'nf-res'); a.set(P + 'nf-resv', html); tone(a, P + 'nf-res', t); };

  S.push({
    level: 'pro', id: 'sd-news-feed', title: 'Case: A News Feed', pillar: 'Case study', file: 'feed.py',
    tag: 'PicNest builds each user’s home feed. <b>Push</b> new posts into followers’ feeds, but <b>pull</b> posts from huge accounts at read time — a hybrid.',
    code: [
      'import heapq',
      'from collections import defaultdict',
      'followers = {"ana": ["ben", "cai", "dev"],',
      '             "ben": ["ana", "cai"]}',
      'BIG = {"kiko": 2_000_000}     # followers',
      'posts = {"kiko": [(3, "k1"), (9, "k2")]}',
      'feeds = defaultdict(list)  # user -> posts',
      '# 50M users x 10 reads ~ 5,787 reads/s',
      'def publish(author, t, pid):',
      '    if author in BIG:          # pull later',
      '        posts[author].append((t, pid))',
      '        return 0                # 0 writes',
      '    for f in followers[author]:  # push',
      '        feeds[f].append((t, pid))',
      '    return len(followers[author])',
      '',
      'def read_feed(user, big_follows, k=3):',
      '    pulled = [p for a in big_follows',
      '              for p in posts[a]]',
      '    cands = feeds[user] + pulled',
      '    return heapq.nlargest(k, cands)',
      '',
      'publish("ana", 5, "a1")      # 3 writes',
      'publish("ben", 7, "b1")      # 2 writes',
      'read_feed("cai", ["kiko"])   # k2 b1 a1'
    ].join('\n'),
    html: svg() +
      I(P + 'nf-cap', 16, 14, '<div class="hd">PicNest · capacity</div>' +
        field('daily users', 'nf-c0') + field('feed reads / s', 'nf-c1') + field('new posts / s', 'nf-c2') +
        field('avg followers', 'nf-c3') + field('push writes / s', 'nf-c4'), { w: 250, cls: 'card sds-b-tight blue hidden' }) +
      I(P + 'nf-cmp', 16, 210, '<div class="hd">three ways to build a feed</div>' +
        '<div class="sds-b-opt blue"><b>push</b> write to every follower; reads are instant</div>' +
        '<div class="sds-b-opt amber"><b>pull</b> store once; gather at read time (slow reads)</div>' +
        '<div class="sds-b-opt green"><b>hybrid</b> push for most, pull for huge accounts</div>',
      { w: 250, cls: 'card gray hidden' }) +
      box('nf-a0', 290, 30, 140, 46, 'ana<small>3 followers</small>', 'blue') +
      box('nf-a1', 290, 100, 140, 46, 'ben<small>2 followers</small>', 'green') +
      box('nf-k', 290, 196, 140, 50, 'kiko<small>2,000,000 followers</small>', 'amber') +
      I(P + 'nf-kp', 290, 262, '<div class="hd">kiko’s posts</div><div class="sds-b-msg">k1 · t3</div><div class="sds-b-msg">k2 · t9</div>',
        { w: 140, cls: 'card amber hidden' }) +
      NF_CARD.map(function (c, u) {
        return I(P + 'nf-f' + u, c[0], c[1], '<div class="sds-b-fh">feed · ' + NF_U[u] + '</div>', { w: 150, h: 40 + c[2] * 28, cls: 'sds-b-feed hidden' });
      }).join('') +
      NF_IT.map(function (it) {
        var s = nfSlot(it[0], 0);
        var src = NF_PO[it[1]][0];
        return I(nfId(it[0], it[1]), s[0], s[1], nfLabel(it[1]), { w: 130, h: 24, cls: 'sds-b-post ' + (src < 0 ? 'amber' : ['blue', 'green'][src]) + ' hidden' });
      }).join('') +
      I(P + 'nf-warn', 460, 238, '<b>Push kiko’s post?</b> 2,000,000 writes ÷ 50,000 writes/s = <b>' + NF_SEC + ' s</b> of fan-out for one post — and it blocks other work.',
        { w: 320, cls: 'sds-b-note red hidden' }) +
      I(P + 'nf-prod', 460, 238, '<b>In production:</b> store post IDs only, keep ~500 per feed in memory, rank by more than time, and page with a cursor.',
        { w: 320, cls: 'sds-b-note purple hidden' }) +
      I(P + 'nf-res', 460, 316, '<span id="' + P + 'nf-resv">–</span>', { w: 320, cls: 'sds-b-note gray hidden' }) +
      moral('nf-moral', 398, 'Push for most accounts, pull for the few huge ones'),
    steps: [
      { line: [7], say: 'PicNest: 50 M daily users open their feed 10 times a day — ~<b>' + fmt(Math.round(NF_RPS)) + ' feed reads/s</b>. Reads must be fast.', run: function (a) {
        a.show(P + 'nf-cap');
        fill(a, [['nf-c0', '50 M'], ['nf-c1', '≈ ' + fmt(Math.round(NF_RPS))], ['nf-c2', '≈ ' + Math.round(NF_PPS)], ['nf-c3', String(NF_AVGF)],
          ['nf-c4', '≈ ' + fmt(Math.round(NF_WPS))]]);
      }, wait: 3200 },
      { line: [8, 12, 13, 14, 22], say: '<b>Fan-out on write</b> (push): when ana posts a1, copy it into the feeds of her 3 followers. <b>' + nf.writes[0] + ' writes</b>.', run: function (a) {
        a.show(q('nf-a0 nf-a1 nf-f0 nf-f1 nf-f2 nf-f3'));
        [1, 2, 3].forEach(function (u) { a.send(P + 'nf-a0', P + 'nf-f' + u, 'a1'); });
        a.show([nfId(1, 'a1'), nfId(3, 'a1')]);
        nfCai(a, ['a1']);
      }, wait: 3000 },
      { line: [23], say: 'ben posts b1 at t7: <b>' + nf.writes[1] + ' writes</b>, into ana’s and cai’s feeds. cai’s feed is newest first: b1, a1.', run: function (a) {
        [0, 2].forEach(function (u) { a.send(P + 'nf-a1', P + 'nf-f' + u, 'b1'); });
        a.show(nfId(0, 'b1'));
        nfCai(a, ['b1', 'a1']);
      }, wait: 3000 },
      { line: [4], say: 'Now kiko, with <b>2 M followers</b>, posts. Pushing means 2 M writes — about <b>' + NF_SEC + ' s</b> at 50k writes/s, for one post.', run: function (a) {
        a.show(q('nf-k nf-warn'));
        a.add(P + 'nf-k', 'glow');
      }, wait: 3200 },
      { line: [5, 9, 10, 11], say: '<b>Hybrid</b>: accounts in BIG are not pushed. kiko’s posts are stored <b>once</b>, in kiko’s own list: 0 fan-out writes.', run: function (a) {
        a.rm(P + 'nf-k', 'glow');
        a.hide(P + 'nf-warn');
        a.show(P + 'nf-kp');
        nfNote(a, 'publish("kiko", …) → <b>0 writes</b>; followers pull it when they read', 'amber');
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 24], say: 'cai opens the app: own feed (b1, a1) + pulled kiko posts (k1, k2) → newest 3 = <b>' + nf.top.join(', ') + '</b>. k1 is too old to make the cut.', run: function (a) {
        a.send(P + 'nf-kp', P + 'nf-f2', 'k1 k2');
        nfCai(a, nf.top);
        a.add(nfId(2, 'k2'), 'glow');
        nfNote(a, 'read_feed(cai) = top 3 of [b1 t7, a1 t5] + [k1 t3, k2 t9] → <b>' + nf.top.join(', ') + '</b>', 'green');
      }, wait: 3400 },
      { line: [8, 16], say: 'Three strategies, one trade-off: work at <b>write</b> time (push) or at <b>read</b> time (pull). Feeds are read far more than written.', run: function (a) {
        a.rm(nfId(2, 'k2'), 'glow');
        a.show(P + 'nf-cmp');
      }, wait: 3200 },
      { line: [6], say: 'Real feeds keep only post IDs, a few hundred per user in memory, and rank by more than time.', run: function (a) {
        a.show(P + 'nf-prod');
      }, wait: 3000 },
      { line: [9, 12], say: 'Decide per account: most are cheap to push; a few are far too big.', run: function (a) {
        a.show(P + 'nf-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sd-url-shortener': {
      facts: [
        ['Base 62', '<code>62<sup>6</sup></code> ≈ 56.8 billion codes, <code>62<sup>7</sup></code> ≈ 3.5 trillion'],
        ['Read-heavy', 'Redirects outnumber new links ~100 : 1, so cache the hot codes'],
        ['ID blocks', 'Each server leases a range (e.g. 1 M IDs) from a central counter: unique without a lock per request'],
        ['302 vs 301', '302 is temporary (every click comes back, so it can be counted); 301 lets browsers cache the redirect'],
        ['Storage', '6 B links × 500 B ≈ 3 TB — fits a sharded key-value store easily']
      ],
      pitfalls: [
        'Sequential codes are guessable: people can walk through every link. Shuffle the ID (e.g. a reversible bit mix) or add random characters if that matters.',
        'Hashing the URL and keeping 7 characters gives collisions; you must check and retry.',
        'Writing click counts in the redirect path slows every redirect — send them to a queue.'
      ],
      uses: [
        'Marketing links, QR codes and SMS where every character counts.',
        'The same ID-block idea gives order numbers, invoice numbers and ticket IDs.',
        'Any read-heavy key lookup: cache in front, simple key-value store behind.'
      ],
      interview: [
        { q: 'How do you generate unique short codes across many servers?', a: 'Give each server a block of IDs from a central counter and base-62 encode them; or use a Snowflake-style ID (time + machine + sequence). Both avoid a database round-trip per code and never collide.' },
        { q: 'What happens if the cache goes down?', a: 'Reads fall through to the database: with 3,858 reads/s instead of ~386 it must cope, so size the database (or its read replicas) for a cache-less period, and warm the cache back up.' },
        { q: 'How would you support custom aliases?', a: 'Store them in the same code → URL table, check the alias is free with a unique constraint, and keep the alias alphabet separate from generated codes (or reserve a prefix) so they never clash.' }
      ]
    },

    'sd-chat': {
      facts: [
        ['Connections', 'Long-lived WebSockets on gateway servers; each handles tens of thousands of idle connections'],
        ['Presence', 'A fast map user → gateway, updated on connect, disconnect and heartbeat'],
        ['Ordering', 'A sequence number per conversation, assigned by the server — not device clocks'],
        ['Delivery', 'Store first, then push; clients ack, and resend or sync on reconnect'],
        ['Storage', 'Messages grouped by conversation ID; a wide-column store fits “latest N messages of chat X”']
      ],
      pitfalls: [
        'Pushing before storing: a crash between the two loses the message.',
        'Sorting by the sender’s timestamp: skewed clocks reorder the conversation.',
        'Retrying a send without an ID: the same message appears twice — give each message a client-generated ID to dedupe.'
      ],
      uses: [
        'Team chat and messaging apps.',
        'Live comments, multiplayer game lobbies and customer-support chat.',
        'Any “notify the user now, and catch up later” feature, such as order status updates.'
      ],
      interview: [
        { q: 'How does a message reach a user on another server?', a: 'The chat service looks up the recipient’s gateway in the presence store and forwards the message to it (directly or through pub/sub); that gateway pushes it down the open WebSocket.' },
        { q: 'How do you guarantee nothing is lost when a phone is offline?', a: 'Every message is written to durable storage with a per-chat sequence number before any push. On reconnect, the client sends its last seen number and fetches everything after it.' },
        { q: 'How would you handle a group with 100,000 members?', a: 'Do not push to everyone: store once and let members fetch on open (like a feed), push only to those active in the channel, and batch notifications.' }
      ]
    },

    'sd-news-feed': {
      facts: [
        ['Fan-out on write', 'Copy a post into every follower’s feed when it is published: cheap reads, expensive writes'],
        ['Fan-out on read', 'Gather posts from everyone you follow when you open the app: cheap writes, slow reads'],
        ['Hybrid', 'Push for normal accounts, pull for accounts above a follower threshold, merge at read time'],
        ['Feed store', 'A capped list of post IDs per user (a few hundred) in memory; post bodies are fetched by ID'],
        ['Merge', 'Take the newest (or best-ranked) k from several sorted lists — a heap does this efficiently']
      ],
      pitfalls: [
        'Pushing posts from huge accounts: millions of writes per post and a backlog that delays everyone else.',
        'Storing full post bodies in every feed: edits and deletes must touch millions of copies.',
        'Offset-based paging on a changing feed: items shift and users see duplicates — use a cursor (last seen ID/time).'
      ],
      uses: [
        'Social timelines, activity streams and notification lists.',
        'Team “what’s new” dashboards and follower-based product updates.',
        'Any one-to-many publish system where readers far outnumber writers.'
      ],
      interview: [
        { q: 'Push or pull for a news feed?', a: 'Mostly push, because feeds are read much more than written and reads must be fast. Switch to pull for accounts with huge follower counts, and merge both at read time.' },
        { q: 'How do you avoid wasted work for inactive users?', a: 'Only push into feeds of users active in the last N days; rebuild an inactive user’s feed by pulling when they return.' },
        { q: 'How do deletes work with fan-out on write?', a: 'Feeds store post IDs, so deleting the post (or marking it hidden) is enough; readers skip IDs that no longer resolve, and a background job can clean the lists.' }
      ]
    }
  });
})();
