/* HTTP & Web Basics track: Foundations lessons (level 'core'): URL anatomy, DNS lookup, request & response messages
 * (with headers), methods & status codes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and sets every changing value), so
 * jumping lands on the same picture as playback. Every class and id starts with thw-c- (CSS: core.css).
 * Text that is code (URL parts, HTTP lines, paths) lives under a `code` key, so it is never translated.
 * People, companies and figures are fictional examples; domains use the reserved .example name and IPs come
 * from the documentation ranges (192.0.2.0/24, 203.0.113.0/24). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      a.show(on);
    };
  };
  /* wires: a hidden wire must also lose `drawn`, or style.css keeps it visible */
  var wires = function (a, all, on) {
    all.forEach(function (w) { if (on.indexOf(w) >= 0) a.draw(w); else a.rm(w, 'drawn'); });
  };
  var node = function (id, x, y, w, ico, title, sub, tn) {
    return I(id, x, y, '<span class="thw-c-ico">' + ico + '</span><b class="thw-c-nt">' + title + '</b>' +
      '<small class="thw-c-ns" id="' + id + 's">' + sub + '</small>', { w: w, cls: 'card ' + (tn || 'blue') + ' thw-c-node hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'thw-c-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. Anatomy of a URL ======================= */
  var U = { code: ['https://', 'books.sakura.example', ':8443', '/search', '?q=kanji&page=2', '#reviews'] };
  var U_LBL = ['Scheme', 'Host', 'Port', 'Path', 'Query', 'Fragment'];
  var U_TONE = ['blue', 'green', 'amber', 'purple', 'red', 'gray'];
  var U_FULL = U.code.join('');
  var U_SENT = { code: ['> GET /search?q=kanji&page=2 HTTP/1.1', '> Host: books.sakura.example:8443', '', '# not sent: #reviews'] };
  var U_ORIGIN = U.code.slice(0, 3).join('');
  if (U_FULL !== 'https://books.sakura.example:8443/search?q=kanji&page=2#reviews' || U.code.length !== U_LBL.length ||
    U_ORIGIN !== 'https://books.sakura.example:8443' || encodeURIComponent('日本') !== '%E6%97%A5%E6%9C%AC' ||
    U_SENT.code[0].indexOf(U.code[3] + U.code[4] + ' ') < 0) throw new Error('url-anatomy: data');
  /* detail card per step: [heading, body] */
  var U_DET = [
    ['Scheme', 'How to talk to the server. <b>https</b> is HTTP inside an encrypted TLS connection; <b>http</b> is the same with no encryption. The scheme also sets the default port.'],
    ['Host', 'Which server. DNS turns this name into an IP address. Read it from the right: <b>example</b> is the top-level domain, <b>sakura</b> the registered name, <b>books</b> a subdomain the owner made.'],
    ['Port', 'Which door on that server. With no port written, https uses <b>443</b> and http uses <b>80</b>, so most URLs leave it out. An explicit :8443 is common on test servers.'],
    ['Path', 'Which resource on the server. It looks like a folder path, but the server decides what it means: a file, a database lookup or a page built on the fly.'],
    ['Query', 'Extra input after <b>?</b> as <b>key=value</b> pairs joined by <b>&amp;</b>. Search words, filters and page numbers usually live here.' +
      '<div class="field"><i>q</i><b>kanji</b></div><div class="field"><i>page</i><b>2</b></div>'],
    ['Fragment', 'A place inside the page. The browser scrolls to the element with id="reviews". The fragment <b>never leaves the browser</b>: the server never sees it.'],
    ['Percent-encoding', 'A URL may only use a small set of ASCII characters. Anything else travels as UTF-8 bytes written <b>%XX</b>: 日本 becomes %E6%97%A5%E6%9C%AC, and a space becomes %20 (or + in form data).'],
    ['Origin', 'Scheme + host + port together form the <b>origin</b>. Browsers use it as a security boundary for cookies, storage and CORS. Change any one of the three and it is a different origin.']
  ];
  var uSeg = ids('thw-c-u-s', U.code.length);
  var U_ALL = ['thw-c-u-bar', 'thw-c-u-d', 'thw-c-u-msg', 'thw-c-u-org', 'thw-c-u-moral'];
  var uP = painter(U_ALL);
  /* lit: how many parts are coloured; cur: the part with the glow (-1 none); det: detail index (-1 none) */
  var uBase = function (a, shown, lit, cur, det, extra) {
    uP(a, 'thw-c-u-bar ' + shown);
    uSeg.forEach(function (s, i) {
      a.rm(s, 'on glow dim org');
      if (i < lit) a.add(s, 'on');
      if (i === cur) a.add(s, 'glow');
    });
    if (det >= 0) {
      a.text('thw-c-u-dh', U_DET[det][0]);
      a.text('thw-c-u-db', U_DET[det][1]);
      tone(a, 'thw-c-u-d', det < U_TONE.length ? U_TONE[det] : (det === 6 ? 'red' : 'blue'));
    }
    if (extra) extra();
  };
  var msgLines = function (arr) {
    return arr.map(function (l) {
      var k = l.charAt(0) === '>' ? 'q' : l.charAt(0) === '<' ? 'r' : l.charAt(0) === '#' ? 'c' : 'e';
      return '<div class="thw-c-ln ' + k + '">' + esc(l) + '</div>';
    }).join('');
  };

  S.push({
    level: 'core', id: 'url-anatomy', title: 'Anatomy of a URL', pillar: 'Addresses', file: 'url.sh', lang: 'shell',
    tag: 'A URL is a full address for one thing on the web. It has up to <b>six parts</b>, and each one has a job: how, which server, which door, which resource, extra input and a place on the page.',
    code: [
      '# One URL, six parts',
      '# https://              scheme',
      '# books.sakura.example  host',
      '# :8443                 port',
      '# /search               path',
      '# ?q=kanji&page=2       query',
      '# #reviews              fragment',
      '$ H=books.sakura.example:8443',
      '$ curl -v --http1.1 \\',
      '    "https://$H/search?q=kanji&page=2"',
      '> GET /search?q=kanji&page=2 HTTP/1.1',
      '> Host: books.sakura.example:8443',
      '# the #fragment is never sent',
      '# non-ASCII is percent-encoded:',
      '#   q=日本 -> q=%E6%97%A5%E6%9C%AC',
      '# origin = scheme + host + port'
    ].join('\n'),
    html:
      I('thw-c-u-bar', 20, 26, U.code.map(function (p, i) {
        return '<span class="thw-c-seg ' + U_TONE[i] + '" id="thw-c-u-s' + i + '"><b>' + esc(p) + '</b><i>' + U_LBL[i] + '</i></span>';
      }).join(''), { w: 760, cls: 'thw-c-bar hidden' }) +
      I('thw-c-u-org', 20, 104, '<span class="thw-c-badge">' + esc(U_ORIGIN) + '</span><span class="thw-c-orl">Origin = scheme + host + port</span>',
        { w: 760, cls: 'thw-c-orgrow hidden' }) +
      I('thw-c-u-d', 20, 150, '<div class="hd" id="thw-c-u-dh"></div><div class="thw-c-dt" id="thw-c-u-db"></div>', { w: 420, cls: 'card blue thw-c-det hidden' }) +
      I('thw-c-u-msg', 460, 150, '<div class="thw-c-mh">Sent to the server</div>' + msgLines(U_SENT.code), { w: 320, cls: 'thw-c-msg hidden' }) +
      moral('thw-c-u-moral', 'Read a URL left to right: how, which server, which door, which resource, extra input, a place on the page'),
    steps: [
      { line: [0], say: 'A URL is the full address of one thing on the web. Read it left to right and it splits into <b>six parts</b>, each with its own job.', run: function (a) {
        uBase(a, '', 0, -1, -1);
      }, wait: 3200 },
      { line: [1], say: 'The <b>scheme</b> comes first and says which protocol to use. Today almost every site uses <b>https</b>.', run: function (a) {
        uBase(a, 'thw-c-u-d', 1, 0, 0);
      }, wait: 3600 },
      { line: [2], say: 'The <b>host</b> names the server. Before anything can be sent, the browser asks DNS for its IP address (the next lesson).', run: function (a) {
        uBase(a, 'thw-c-u-d', 2, 1, 1);
      }, wait: 3800 },
      { line: [3], say: 'The <b>port</b> picks the program on that machine that should answer. It is usually invisible because the default fits.', run: function (a) {
        uBase(a, 'thw-c-u-d', 3, 2, 2);
      }, wait: 3600 },
      { line: [4], say: 'The <b>path</b> says which resource you want from that server.', run: function (a) {
        uBase(a, 'thw-c-u-d', 4, 3, 3);
      }, wait: 3400 },
      { line: [5], say: 'The <b>query</b> adds input to the request: here, search for “kanji” and show page 2.', run: function (a) {
        uBase(a, 'thw-c-u-d', 5, 4, 4);
      }, wait: 3600 },
      { line: [6, 12], say: 'The <b>fragment</b> after # points to a spot inside the page. It is for the browser only.', run: function (a) {
        uBase(a, 'thw-c-u-d', 6, 5, 5);
      }, wait: 3600 },
      { line: [7, 8, 9, 10, 11, 12], say: 'When the request is made, the URL is taken apart: path and query go into the <b>request line</b>, host and port into the <b>Host</b> header. The scheme chose TLS; the fragment stays behind.', run: function (a) {
        uBase(a, 'thw-c-u-d thw-c-u-msg', 6, -1, 5, function () { a.add('thw-c-u-s5', 'dim'); });
      }, wait: 4400 },
      { line: [13, 14], say: 'Some characters cannot appear in a URL as they are. They are <b>percent-encoded</b>; browsers show the readable form but send the encoded one.', run: function (a) {
        uBase(a, 'thw-c-u-d', 6, 4, 6);
      }, wait: 4200 },
      { line: [15], say: 'The first three parts together are the <b>origin</b>. You will meet it again with cookies and CORS.', run: function (a) {
        uBase(a, 'thw-c-u-d thw-c-u-org thw-c-u-moral', 6, -1, 7, function () {
          ['thw-c-u-s0', 'thw-c-u-s1', 'thw-c-u-s2'].forEach(function (s) { a.add(s, 'org'); });
          a.add('thw-c-u-s3 thw-c-u-s4 thw-c-u-s5', 'dim');
        });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. DNS: from name to address ======================= */
  /* hop, ms (round trip), timeline label */
  var DNS_HOPS = [['resolver', 8], ['root', 20], ['tld', 25], ['auth', 30]];
  var DNS_LBL = ['8 ms', 'Root 20 ms', 'TLD 25 ms', 'Auth 30 ms'];
  var DNS_PX = 6, DNS_TTL = 300, DNS_IP = '203.0.113.42';
  var DNS_TOTAL = DNS_HOPS.reduce(function (s, h) { return s + h[1]; }, 0);
  var DNS_CACHED = DNS_HOPS[0][1];
  if (DNS_TOTAL !== 83 || DNS_CACHED !== 8 || DNS_TTL / 60 !== 5 || DNS_TOTAL * DNS_PX > 520 ||
    Math.round(DNS_TOTAL / DNS_CACHED) !== 10) throw new Error('dns-lookup: data');
  var DNS_REC = { code: [['A', '203.0.113.42'], ['AAAA', '2001:db8::42'], ['CNAME', 'www → books.sakura.example'], ['MX', '10 mail.sakura.example'], ['TXT', '"v=spf1 …"'], ['NS', 'ns1.sakura.example']] };
  var DNS_REC_DO = ['IPv4 address', 'IPv6 address', 'An alias: “look up this other name instead”', 'Where to deliver email for the domain', 'Free text: domain ownership checks, email rules (SPF)', 'The name servers that are authoritative for the zone'];
  if (DNS_REC.code.length !== DNS_REC_DO.length || DNS_REC.code[0][1] !== DNS_IP) throw new Error('dns-lookup: records');
  var dW = ['thw-c-d-w0', 'thw-c-d-w1', 'thw-c-d-w2', 'thw-c-d-w3'];
  var D_ALL = ['thw-c-d-br', 'thw-c-d-ca', 'thw-c-d-rs', 'thw-c-d-rt', 'thw-c-d-tld', 'thw-c-d-au', 'thw-c-d-tl', 'thw-c-d-n', 'thw-c-d-rec', 'thw-c-d-moral'];
  var dP = painter(D_ALL);
  /* hops: timeline segments filled on row 1; cached: row 2 shown; cache: [browser, os] text + tone */
  var dBase = function (a, shown, onW, hops, cached, cache, cTone) {
    dP(a, shown);
    wires(a, dW, onW);
    DNS_HOPS.forEach(function (h, i) { a.css('thw-c-d-g' + i, 'width', (i < hops ? h[1] * DNS_PX : 0) + 'px'); });
    a.text('thw-c-d-t1', hops ? (hops === DNS_HOPS.length ? DNS_TOTAL + ' ms' : '…') : '');
    a.css('thw-c-d-g9', 'width', (cached ? DNS_CACHED * DNS_PX : 0) + 'px');
    a.text('thw-c-d-t2', cached ? DNS_CACHED + ' ms' : '');
    if (cached) a.rm('thw-c-d-r2', 'dim'); else a.add('thw-c-d-r2', 'dim');
    a.text('thw-c-d-c0', cache[0]); a.text('thw-c-d-c1', cache[1]);
    tone(a, 'thw-c-d-c0 thw-c-d-c1', cTone);
    a.rm('thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-br', 'glow');
  };
  var dnsSeg = function (i) {
    return '<i class="thw-c-seg2 ' + ['gray', 'blue', 'purple', 'green'][i] + '" id="thw-c-d-g' + i + '"><em>' + DNS_LBL[i] + '</em></i>';
  };

  S.push({
    level: 'core', id: 'dns-lookup', title: 'DNS: From Name to Address', pillar: 'Addresses', file: 'dns.sh', lang: 'shell',
    tag: 'Computers connect to <b>IP addresses</b>, people type names. <b>DNS</b> walks a chain of servers from the root down to the one that knows the answer, then caches it for its <b>TTL</b>.',
    code: [
      '# Packets need an IP address; DNS',
      '# turns a name into one.',
      '$ dig books.sakura.example',
      '# 1. browser + OS cache: miss',
      '# 2. ask the recursive resolver',
      '# 3. root: "ask the .example servers"',
      '# 4. TLD:  "ask ns1.sakura.example"',
      '# 5. authoritative server answers:',
      ';; ANSWER SECTION:',
      'books.sakura.example. 300 IN A 203.0.113.42',
      ';; Query time: 83 msec',
      '$ dig books.sakura.example  # again',
      ';; Query time: 8 msec   (cached)',
      '# other types: AAAA CNAME MX TXT NS',
      '$ dig +short sakura.example MX',
      '$ dig +trace books.sakura.example'
    ].join('\n'),
    html: svg(
      wire('thw-c-d-w0', 'M 220 80 L 300 172', { marker: 'none', cls: 'thw-c-dw' }) +
      wire('thw-c-d-w1', 'M 520 172 L 580 62', { marker: 'none', cls: 'thw-c-dw' }) +
      wire('thw-c-d-w2', 'M 520 184 L 580 166', { marker: 'none', cls: 'thw-c-dw' }) +
      wire('thw-c-d-w3', 'M 520 196 L 580 270', { marker: 'none', cls: 'thw-c-dw' })) +
      node('thw-c-d-br', 20, 30, 200, '◧', 'Browser', 'books.sakura.example → ?', 'blue') +
      I('thw-c-d-ca', 20, 120, '<div class="hd">Caches</div><div class="field"><i>Browser cache</i><b id="thw-c-d-c0">–</b></div>' +
        '<div class="field"><i>OS cache</i><b id="thw-c-d-c1">–</b></div>', { w: 200, cls: 'card gray hidden' }) +
      node('thw-c-d-rs', 300, 140, 220, '⇄', 'Recursive resolver', '192.0.2.53 · run by your ISP, company or a public service', 'amber') +
      node('thw-c-d-rt', 580, 20, 200, '◉', 'Root servers', '13 named servers, copies all over the world', 'purple') +
      node('thw-c-d-tld', 580, 124, 200, '◎', '.example TLD servers', 'Know who runs each name under .example', 'purple') +
      node('thw-c-d-au', 580, 228, 200, '★', 'Authoritative server', 'ns1.sakura.example', 'green') +
      noteBox('thw-c-d-n', 560, 30, 220) +
      I('thw-c-d-tl', 20, 318, '<div class="thw-c-tlr" id="thw-c-d-r1"><span class="thw-c-tll">First lookup</span><span class="thw-c-tlb">' +
        range(DNS_HOPS.length).map(dnsSeg).join('') + '</span><b id="thw-c-d-t1"></b></div>' +
        '<div class="thw-c-tlr" id="thw-c-d-r2"><span class="thw-c-tll">Cached</span><span class="thw-c-tlb"><i class="thw-c-seg2 gray" id="thw-c-d-g9"><em>' + DNS_LBL[0] + '</em></i></span><b id="thw-c-d-t2"></b></div>',
        { w: 760, cls: 'thw-c-tl hidden' }) +
      I('thw-c-d-rec', 300, 20, '<div class="hd">Common record types</div>' + DNS_REC.code.map(function (r, i) {
        return '<div class="thw-c-rr"><b>' + r[0] + '</b><code>' + esc(r[1]) + '</code><span>' + DNS_REC_DO[i] + '</span></div>';
      }).join(''), { w: 480, cls: 'card green thw-c-recs hidden' }) +
      moral('thw-c-d-moral', 'DNS turns a name into an address through a chain of referrals, then caches the answer for its TTL'),
    steps: [
      { line: [0, 1, 2], say: 'To open a connection, the browser needs an <b>IP address</b> such as 203.0.113.42. People remember names, so the <b>Domain Name System</b> maps one to the other.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-n', [], 0, false, ['–', '–'], 'gray');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        note(a, 'thw-c-d-n', 'blue', 'The name is for people. Every packet on the internet carries an IP address instead.');
      }, wait: 3600 },
      { line: [3], say: 'First it checks what it already knows: the browser’s own DNS cache, then the operating system’s. This is the first visit, so both <b>miss</b>.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca', [], 0, false, ['miss', 'miss'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
      }, wait: 3400 },
      { line: [4], say: 'The OS sends the question to a <b>recursive resolver</b>. It does the legwork for many users and remembers every answer it finds.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-tl', ['thw-c-d-w0'], 1, false, ['miss', 'miss'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.add('thw-c-d-rs', 'glow');
        a.send('thw-c-d-br', 'thw-c-d-rs', 'books.sakura.example?');
      }, wait: 3600 },
      { line: [5], say: 'The resolver starts at the top. A <b>root server</b> does not know the address, but it knows who runs <b>.example</b>, and sends back a <b>referral</b>.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tl', ['thw-c-d-w0', 'thw-c-d-w1'], 2, false, ['miss', 'miss'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.add('thw-c-d-rt', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-rt', 'books…?');
        a.later(800, function () { a.send('thw-c-d-rt', 'thw-c-d-rs', 'ask .example'); });
      }, wait: 3800 },
      { line: [6], say: 'The <b>.example TLD servers</b> do not know it either, but they know which name servers are <b>authoritative</b> for sakura.example.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-tl', ['thw-c-d-w0', 'thw-c-d-w1', 'thw-c-d-w2'], 3, false, ['miss', 'miss'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.add('thw-c-d-tld', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-tld', 'books…?');
        a.later(800, function () { a.send('thw-c-d-tld', 'thw-c-d-rs', 'ask ns1'); });
      }, wait: 3800 },
      { line: [7, 8, 9], say: 'The authoritative server holds the real record and answers: <b>A 203.0.113.42</b>, and the answer may be reused for <b>300 seconds</b> (its TTL).', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-tl', dW, 4, false, ['miss', 'miss'], 'red');
        a.text('thw-c-d-brs', 'books.sakura.example → ?');
        a.text('thw-c-d-aus', 'ns1.sakura.example · A 203.0.113.42 · TTL 300');
        a.add('thw-c-d-au', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-au', 'books…?');
        a.later(800, function () { a.send('thw-c-d-au', 'thw-c-d-rs', '203.0.113.42', 'ok'); });
      }, wait: 3800 },
      { line: [10], say: 'The resolver hands the address back. The whole walk took <b>83 ms</b> here, and not one byte of the page has been requested yet.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-tl', dW, 4, false, ['saved', 'saved'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
        a.text('thw-c-d-aus', 'ns1.sakura.example · A 203.0.113.42 · TTL 300');
        a.add('thw-c-d-br', 'glow');
        a.send('thw-c-d-rs', 'thw-c-d-br', '203.0.113.42', 'ok');
      }, wait: 3600 },
      { line: [11, 12], say: 'Every cache on the way keeps the answer until its TTL runs out. Another user of the same resolver gets it in <b>8 ms</b>, about ten times faster; this browser does not ask at all.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-tl thw-c-d-n', ['thw-c-d-w0'], 4, true, ['hit', 'hit'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
        a.add('thw-c-d-rs', 'glow');
        note(a, 'thw-c-d-n', 'amber', 'TTL is a trade-off: long TTLs are fast, short ones let a change of address spread quickly. Lower it before a planned move.');
      }, wait: 4200 },
      { line: [13, 14, 15], say: 'An address is only one <b>record type</b>. The same system holds IPv6 addresses, aliases, mail servers and verification text. <code>dig +trace</code> shows the whole walk.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rec', [], 0, false, ['hit', 'hit'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
      }, wait: 4400 },
      { line: [9, 10, 12], say: 'So the first visit to a site pays for a DNS lookup, and later visits ride on caches. DNS problems look like “the site is down” even when the server is fine.', run: function (a) {
        dBase(a, 'thw-c-d-br thw-c-d-ca thw-c-d-rs thw-c-d-rt thw-c-d-tld thw-c-d-au thw-c-d-tl thw-c-d-moral', dW, 4, true, ['hit', 'hit'], 'green');
        a.text('thw-c-d-brs', 'books.sakura.example → 203.0.113.42');
        a.text('thw-c-d-aus', 'ns1.sakura.example · A 203.0.113.42 · TTL 300');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Inside a request and a response ======================= */
  var M_BODY = '{"id":42,"title":"Kanji Atlas","price":1800}';
  var M = { code: {
    req: ['GET /api/books/42 HTTP/1.1', 'Host: books.sakura.example', 'User-Agent: curl/8.5.0', 'Accept: application/json', ''],
    res: ['HTTP/1.1 200 OK', 'Content-Type: application/json', 'Content-Length: 44', 'Cache-Control: max-age=60', 'Date: Thu, 24 Dec 2026 09:00:00 GMT', '', M_BODY],
    reqParts: ['GET', '/api/books/42', 'HTTP/1.1'],
    resParts: ['HTTP/1.1', '200', 'OK']
  } };
  if (M_BODY.length !== 44 || M.code.res[2] !== 'Content-Length: ' + M_BODY.length || JSON.parse(M_BODY).id !== 42 ||
    new Date('2026-12-24T09:00:00Z').toUTCString() !== M.code.res[4].slice(6) ||
    M.code.reqParts.join(' ') !== M.code.req[0] || M.code.resParts.join(' ') !== M.code.res[0]) throw new Error('http-messages: data');
  var M_REQ_LBL = ['Method', 'Target (path + query)', 'Version'];
  var M_RES_LBL = ['Version', 'Status code', 'Reason phrase'];
  var mLines = function (p, arr) {
    return arr.map(function (l, i) {
      return '<div class="thw-c-ln ' + (l ? (p === 'q' ? 'q' : 'r') : 'e') + '" id="thw-c-m-' + p + i + '">' + (l ? esc(l) : '') + '</div>';
    }).join('');
  };
  var mQ = ids('thw-c-m-q', M.code.req.length), mR = ids('thw-c-m-r', M.code.res.length);
  var M_ALL = ['thw-c-m-br', 'thw-c-m-sv', 'thw-c-m-req', 'thw-c-m-res', 'thw-c-m-pt', 'thw-c-m-n', 'thw-c-m-kinds', 'thw-c-m-moral'];
  var mP = painter(M_ALL);
  var mBase = function (a, shown, hl, parts) {
    mP(a, 'thw-c-m-br thw-c-m-sv ' + shown);
    a.rm(mQ.concat(mR), 'thw-c-hl');
    if (hl.length) a.add(hl, 'thw-c-hl');
    if (parts) {
      var src = parts === 'req' ? M.code.reqParts : M.code.resParts, lb = parts === 'req' ? M_REQ_LBL : M_RES_LBL;
      range(3).forEach(function (i) { a.text('thw-c-m-pv' + i, esc(src[i])); a.text('thw-c-m-pl' + i, lb[i]); });
    }
  };
  var M_KINDS = [
    ['Request headers', 'Host · Accept · User-Agent · Cookie · Authorization', 'blue'],
    ['Response headers', 'Set-Cookie · Location · Cache-Control · Server', 'green'],
    ['Body (representation) headers', 'Content-Type · Content-Length · Content-Encoding', 'purple']
  ];

  S.push({
    level: 'core', id: 'http-messages', title: 'Inside a Request and a Response', pillar: 'Messages', file: 'exchange.sh', lang: 'shell',
    tag: 'An HTTP exchange is two text messages with the same shape: a <b>start line</b>, <b>headers</b>, an <b>empty line</b>, then an optional <b>body</b>.',
    code: [
      '$ API=https://books.sakura.example',
      '$ curl -v --http1.1 \\',
      "    -H 'Accept: application/json' \\",
      '    $API/api/books/42',
      '> GET /api/books/42 HTTP/1.1',
      '> Host: books.sakura.example',
      '> User-Agent: curl/8.5.0',
      '> Accept: application/json',
      '>',
      '< HTTP/1.1 200 OK',
      '< Content-Type: application/json',
      '< Content-Length: 44',
      '< Cache-Control: max-age=60',
      '< Date: Thu, 24 Dec 2026 09:00:00 GMT',
      '<',
      '{"id":42,"title":"Kanji Atlas","price":1800}',
      '# names are case-insensitive:',
      '#   content-type == Content-Type'
    ].join('\n'),
    html: svg(
      wire('thw-c-m-w1', 'M 190 46 L 610 46', { cls: 'drawn thw-c-wq' }) +
      wire('thw-c-m-w2', 'M 610 74 L 190 74', { cls: 'drawn thw-c-wr' })) +
      node('thw-c-m-br', 20, 20, 170, '◧', 'Client', 'curl on Ken’s laptop', 'blue') +
      node('thw-c-m-sv', 610, 20, 170, '▤', 'Server', 'books.sakura.example', 'green') +
      I('thw-c-m-req', 20, 110, '<div class="thw-c-mh">Request</div>' + mLines('q', M.code.req), { w: 370, cls: 'thw-c-msg hidden' }) +
      I('thw-c-m-res', 410, 110, '<div class="thw-c-mh">Response</div>' + mLines('r', M.code.res), { w: 370, cls: 'thw-c-msg hidden' }) +
      I('thw-c-m-pt', 20, 300, range(3).map(function (i) {
        return '<span class="thw-c-part"><b id="thw-c-m-pv' + i + '"></b><i id="thw-c-m-pl' + i + '"></i></span>';
      }).join(''), { w: 760, cls: 'thw-c-parts hidden' }) +
      noteBox('thw-c-m-n', 20, 300, 760) +
      I('thw-c-m-kinds', 20, 290, M_KINDS.map(function (k) {
        return '<div class="thw-c-kind ' + k[2] + '"><b>' + k[0] + '</b><span>' + k[1] + '</span></div>';
      }).join(''), { w: 760, cls: 'thw-c-kinds hidden' }) +
      moral('thw-c-m-moral', 'Start line, headers, empty line, body: every HTTP message has the same four parts'),
    steps: [
      { line: [0, 1, 2, 3], say: 'HTTP is plain text with strict rules. <code>curl -v</code> prints both messages: lines with <b>&gt;</b> are what curl sent, lines with <b>&lt;</b> are what came back.', run: function (a) {
        mBase(a, 'thw-c-m-req', []);
        a.send('thw-c-m-br', 'thw-c-m-sv', 'request');
      }, wait: 3600 },
      { line: [4], say: 'The first line is the <b>request line</b>: a method (what to do), a target (which resource) and the protocol version.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-pt', ['thw-c-m-q0'], 'req');
      }, wait: 3600 },
      { line: [5], say: 'Then come the <b>headers</b>, one <b>Name: value</b> per line. <b>Host</b> is required in HTTP/1.1: one IP address often serves many sites, and Host says which one you want.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-n', ['thw-c-m-q1']);
        note(a, 'thw-c-m-n', 'blue', 'books.sakura.example and shop.sakura.example can share one server and one IP address. Only the Host header tells them apart.');
      }, wait: 4200 },
      { line: [6, 7], say: 'Headers describe the client and what it can handle. <b>User-Agent</b> names the software; <b>Accept</b> lists the formats it wants back.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-n', ['thw-c-m-q2', 'thw-c-m-q3']);
        note(a, 'thw-c-m-n', 'purple', 'This is <b>content negotiation</b>: one URL could return JSON or HTML, English or Japanese (Accept-Language: ja). The server picks one and names it in Content-Type.');
      }, wait: 4200 },
      { line: [8], say: 'An <b>empty line</b> ends the headers. A GET has no body, so the request is complete and the server can answer.', run: function (a) {
        mBase(a, 'thw-c-m-req', ['thw-c-m-q4']);
        a.send('thw-c-m-sv', 'thw-c-m-br', 'response', 'ok');
      }, wait: 3400 },
      { line: [9], say: 'The response starts with a <b>status line</b>: the version, a three-digit <b>status code</b> and a short reason. Programs read the number; the words are for people.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res thw-c-m-pt', ['thw-c-m-r0'], 'res');
      }, wait: 4000 },
      { line: [10, 11], say: '<b>Content-Type</b> says how to read the body: application/json here, text/html for a page, image/png for a picture.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res thw-c-m-n', ['thw-c-m-r1', 'thw-c-m-r2']);
        note(a, 'thw-c-m-n', 'green', '<b>Content-Length: 44</b> is the size of the body in bytes, so the client knows exactly where the message ends.');
      }, wait: 3800 },
      { line: [12, 13], say: 'Other response headers carry instructions and facts: <b>Cache-Control</b> lets clients reuse this copy for 60 seconds, and <b>Date</b> says when it was made (always in GMT).', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res', ['thw-c-m-r3', 'thw-c-m-r4']);
      }, wait: 4000 },
      { line: [14, 15], say: 'After another empty line comes the <b>body</b>: exactly 44 bytes of JSON. Count the characters and you get the Content-Length.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res', ['thw-c-m-r5', 'thw-c-m-r6']);
      }, wait: 3600 },
      { line: [16, 17], say: 'Header names are <b>case-insensitive</b>, and HTTP/2 and HTTP/3 send them in lower case. Grouped by job, three kinds cover most of what you will read in DevTools.', run: function (a) {
        mBase(a, 'thw-c-m-req thw-c-m-res thw-c-m-kinds thw-c-m-moral', []);
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Methods & status codes ======================= */
  var SC = { code: {
    meth: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    log: [['GET', '/books', 200], ['POST', '/orders', 201], ['GET', '/books/99', 404], ['PUT', '/cart/7', 200], ['DELETE', '/cart/7', 204],
      ['GET', '/old-list', 301], ['GET', '/orders', 401], ['GET', '/admin', 403], ['POST', '/orders', 503], ['GET', '/books', 304]]
  } };
  var SC_DO = ['Read a resource', 'Like GET, headers only', 'Submit data to be processed', 'Replace the whole resource', 'Change part of a resource', 'Remove the resource'];
  var SC_SAFE = [1, 1, 0, 0, 0, 0], SC_IDEM = [1, 1, 0, 1, 0, 1];
  var SC_CLS = ['1xx', '2xx', '3xx', '4xx', '5xx'];
  var SC_CLS_LBL = ['Info', 'Success', 'Redirect', 'Client error', 'Server error'];
  var SC_CLS_TONE = ['gray', 'green', 'blue', 'amber', 'red'];
  var SC_OF = SC.code.log.map(function (l) { return Math.floor(l[2] / 100) - 1; });
  var SC_N = SC_CLS.map(function (c, k) { return SC_OF.filter(function (x) { return x === k; }).length; });
  if (SC_N.join() !== '0,4,2,3,1' || SC.code.log.length !== 10 || SC_DO.length !== SC.code.meth.length ||
    SC_IDEM.filter(Boolean).length !== 4 || SC_SAFE.filter(Boolean).length !== 2) throw new Error('methods-status: data');
  var scM = ids('thw-c-s-m', SC.code.meth.length), scL = ids('thw-c-s-l', SC.code.log.length), scB = ids('thw-c-s-b', SC_CLS.length);
  var S_ALL = ['thw-c-s-tb', 'thw-c-s-log', 'thw-c-s-bk', 'thw-c-s-n', 'thw-c-s-moral'];
  var sP = painter(S_ALL);
  /* gm: methods to glow; col: 'safe' | 'idem' | ''; sorted: counts shown; gb: bucket classes to glow (others dim if any) */
  var sBase = function (a, shown, gm, col, sorted, gb) {
    sP(a, 'thw-c-s-tb ' + shown);
    a.rm(scM, 'glow dim');
    if (gm.length) scM.forEach(function (m, i) { a.add(m, gm.indexOf(i) >= 0 ? 'glow' : 'dim'); });
    a.rm('thw-c-s-tb', 'csafe cidem');
    if (col) a.add('thw-c-s-tb', 'c' + col);
    SC_CLS.forEach(function (c, k) {
      a.text('thw-c-s-b' + k + 'n', sorted ? String(SC_N[k]) : '0');
      a.rm('thw-c-s-b' + k, 'glow dim');
      if (gb.length) a.add('thw-c-s-b' + k, gb.indexOf(k) >= 0 ? 'glow' : 'dim');
    });
    SC.code.log.forEach(function (l, i) {
      a.rm('thw-c-s-l' + i, 'done dim');
      if (sorted) a.add('thw-c-s-l' + i, 'done');
      if (gb.length && gb.indexOf(SC_OF[i]) < 0) a.add('thw-c-s-l' + i, 'dim');
    });
  };
  var yes = '<span class="thw-c-yes">✓</span>', no = '<span class="thw-c-no">–</span>';

  S.push({
    level: 'core', id: 'methods-status', title: 'Methods & Status Codes', pillar: 'Messages', file: 'api.sh', lang: 'shell',
    tag: 'The <b>method</b> says what you want done; the <b>status code</b> says what happened. Its first digit tells you the class: success, redirect, your mistake or the server’s.',
    code: [
      '$ API=https://books.sakura.example/api',
      '$ curl -i $API/books           # 200',
      '# --json sends a POST with JSON headers',
      "$ curl -i --json '{\"book\":42}' \\",
      '    $API/orders                 # 201',
      '$ curl -i -X PUT --json @cart.json \\',
      '    $API/cart/7                 # 200',
      '$ curl -i -X DELETE $API/cart/7 # 204',
      '$ curl -I $API/books/99        # 404',
      '$ curl -i $API/admin           # 403',
      '# 5xx: 500 bug · 502/504 gateway',
      '#      503 overloaded, Retry-After',
      '# safe:       GET HEAD OPTIONS',
      '# idempotent: safe + PUT DELETE',
      '# 1xx info · 2xx success · 3xx redirect',
      '# 4xx client error · 5xx server error'
    ].join('\n'),
    html:
      I('thw-c-s-tb', 20, 16, '<div class="thw-c-tr thw-c-th"><span>Method</span><span>What it does</span><span>Safe</span><span>Idempotent</span></div>' +
        SC.code.meth.map(function (m, i) {
          return '<div class="thw-c-tr" id="thw-c-s-m' + i + '"><b>' + m + '</b><span>' + SC_DO[i] + '</span>' +
            '<em class="thw-c-cs">' + (SC_SAFE[i] ? yes : no) + '</em><em class="thw-c-ci">' + (SC_IDEM[i] ? yes : no) + '</em></div>';
        }).join(''), { w: 400, cls: 'thw-c-mtab hidden' }) +
      I('thw-c-s-log', 440, 16, '<div class="thw-c-mh">Today’s requests</div>' + SC.code.log.map(function (l, i) {
        return '<div class="thw-c-lg ' + SC_CLS_TONE[SC_OF[i]] + '" id="thw-c-s-l' + i + '"><b>' + l[0] + '</b><code>' + l[1] + '</code><em>' + l[2] + '</em></div>';
      }).join(''), { w: 340, cls: 'thw-c-msg hidden' }) +
      I('thw-c-s-bk', 20, 290, SC_CLS.map(function (c, k) {
        return '<div class="thw-c-bk ' + SC_CLS_TONE[k] + '" id="thw-c-s-b' + k + '"><b>' + c + '</b><span>' + SC_CLS_LBL[k] + '</span><em id="thw-c-s-b' + k + 'n">0</em></div>';
      }).join(''), { w: 400, cls: 'thw-c-bks hidden' }) +
      noteBox('thw-c-s-n', 440, 290, 340) +
      moral('thw-c-s-moral', 'The method says what you want; the status code says what happened, and whose problem it is'),
    steps: [
      { line: [0, 1], say: 'Every request starts with a <b>method</b>: the verb for what you want done to the resource. <b>GET</b> means “send me a copy”.', run: function (a) {
        sBase(a, '', [0], '', false, []);
      }, wait: 3400 },
      { line: [8, 12], say: '<b>GET</b> and <b>HEAD</b> are <b>safe</b>: they must not change anything on the server. HEAD returns only the headers, handy for checking a file’s size or type.', run: function (a) {
        sBase(a, 'thw-c-s-n', [0, 1], 'safe', false, []);
        note(a, 'thw-c-s-n', 'green', 'Because safe methods only read, browsers, caches and crawlers may repeat or prefetch them freely.');
      }, wait: 4000 },
      { line: [2, 3, 4], say: '<b>POST</b> sends data for the server to process: place an order, post a comment. It is <b>not idempotent</b>: sending it twice may do the work twice.', run: function (a) {
        sBase(a, 'thw-c-s-n', [2], '', false, []);
        note(a, 'thw-c-s-n', 'red', 'A POST /orders times out and the app retries: now there are two orders. Careful APIs accept an idempotency key, so a repeat is recognised.');
      }, wait: 4200 },
      { line: [5, 6, 7, 13], say: '<b>PUT</b> replaces a resource and <b>DELETE</b> removes it. Both are <b>idempotent</b>: doing it twice leaves the same end state as doing it once, so a retry is harmless.', run: function (a) {
        sBase(a, 'thw-c-s-n', [3, 5], 'idem', false, []);
        note(a, 'thw-c-s-n', 'purple', '<b>PATCH</b> changes part of a resource. It is not idempotent in general: “add 1 to the quantity” gives a new result every time.');
      }, wait: 4400 },
      { line: [14, 15], say: 'The server answers with a three-digit <b>status code</b>. The first digit is the class, so you can read a code roughly even if you have never seen it.', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk', [], '', false, []);
      }, wait: 3600 },
      { line: [14, 15], say: 'Sorting today’s 10 requests by class: <b>4</b> successes, <b>2</b> redirects, <b>3</b> client errors and <b>1</b> server error.', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk', [], '', true, []);
        if (!a.instant) SC.code.log.forEach(function (l, i) {
          a.later(120 * i, function () { a.send('thw-c-s-l' + i, 'thw-c-s-b' + SC_OF[i], String(l[2]), SC_OF[i] >= 3 ? 'bad' : 'ok'); });
        });
      }, wait: 4000 },
      { line: [1, 4, 7], say: 'Success is not always 200. The <b>2xx</b> and <b>3xx</b> codes say more precisely what happened.', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-n', [], '', true, [1, 2]);
        note(a, 'thw-c-s-n', 'green', '<b>201</b> Created: something new, and Location says where. <b>204</b> No Content: done, nothing to send. <b>301</b> Moved Permanently. <b>304</b> Not Modified: your cached copy is still good.');
      }, wait: 4600 },
      { line: [8, 9], say: '<b>4xx</b> means the request itself was wrong, so sending it again unchanged will fail again.', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-n', [], '', true, [3]);
        note(a, 'thw-c-s-n', 'amber', '<b>401</b>: we do not know who you are (log in). <b>403</b>: we know you, and the answer is no. <b>404</b>: no such resource. Also 400 bad input, 409 conflict, 429 too many requests.');
      }, wait: 4600 },
      { line: [10, 11], say: '<b>5xx</b> means the server failed. The request may be fine, so a later retry can succeed.', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-n', [], '', true, [4]);
        note(a, 'thw-c-s-n', 'red', '<b>500</b>: a bug. <b>502</b>/<b>504</b>: a gateway got a bad answer, or none in time. <b>503</b>: overloaded or in maintenance. Retry with growing waits, and only idempotent requests.');
      }, wait: 4600 },
      { line: [12, 13, 14, 15], say: 'Read every exchange as a pair: the method you chose and the code you got. Together they tell you what happened and who should act.', run: function (a) {
        sBase(a, 'thw-c-s-log thw-c-s-bk thw-c-s-moral', [], '', true, []);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'url-anatomy': {
      facts: [['Scheme', 'https or http (also ftp, mailto, data…); sets the protocol and default port'],
        ['Default ports', 'http = 80, https = 443; written only when different'],
        ['Query string', 'key=value pairs after ?, joined by &; order and repeats are up to the server'],
        ['Fragment', 'After #; handled by the browser only and never sent in the request'],
        ['Percent-encoding', 'Unsafe or non-ASCII bytes written as %XX (UTF-8); space is %20, or + in form data'],
        ['Origin', 'scheme + host + port; the browser’s security boundary']],
      pitfalls: ['Building URLs by gluing strings: a value like “a&b=c” breaks the query. Use a URL builder or encode each value.',
        'Putting secrets (tokens, passwords) in the query: URLs end up in logs, browser history and Referer headers.',
        'Thinking http://site and https://site are the same origin. A different scheme or port makes a different origin.',
        'Expecting the server to see the #fragment. Single-page apps that route on it must handle it in the browser.'],
      uses: ['Reading an error report: the path and query tell you which page and which filter failed.',
        'Debugging links in emails or ads where tracking parameters were added to the query.',
        'Setting cookie and CORS rules, which are based on the origin.'],
      interview: [{ q: 'What happens to the fragment part of a URL?', a: 'The browser keeps it. It is not sent to the server; the browser uses it to scroll to an element or, in single-page apps, for client-side routing.' },
        { q: 'What is an origin and why does it matter?', a: 'Scheme, host and port together. Browsers isolate cookies, storage and script access by origin, and CORS decides when one origin may read another’s responses.' }]
    },
    'dns-lookup': {
      facts: [['Recursive resolver', 'Does the lookup for clients and caches answers (ISP, company or public resolver)'],
        ['Authoritative server', 'Holds the zone’s real records and gives final answers'],
        ['Referral', 'An answer that says “ask these name servers instead”'],
        ['TTL', 'Seconds an answer may be cached; trade-off between speed and how fast changes spread'],
        ['A / AAAA', 'IPv4 / IPv6 address records'],
        ['CNAME', 'Alias to another name; not allowed at the zone apex next to other records']],
      pitfalls: ['Changing an IP with a 1-day TTL and expecting everyone to move at once. Lower the TTL days before a migration.',
        'Testing a new record on a machine that cached the old answer. Use dig @the-auth-server or wait out the TTL.',
        'Forgetting AAAA: if an IPv6 address is published but not served, some users fail while others work.',
        'Treating a DNS failure as a server outage. Check dig first: no answer means the server was never reached.'],
      uses: ['Moving a site to a new host or CDN by changing A or CNAME records.',
        'Proving domain ownership to a certificate authority or SaaS tool with a TXT record.',
        'Diagnosing “works for me, not for them” by comparing answers from different resolvers.'],
      interview: [{ q: 'Walk through what happens when you type a new domain into a browser.', a: 'Browser and OS caches miss; the stub asks a recursive resolver; it asks a root server, gets a referral to the TLD servers, then a referral to the domain’s authoritative servers, which return the record. The resolver caches it for the TTL and returns it, then the browser connects to the IP.' },
        { q: 'Why might a DNS change take hours to reach some users?', a: 'Resolvers and clients cache the old answer until its TTL expires. Lowering the TTL ahead of time shortens that window.' }]
    },
    'http-messages': {
      facts: [['Start line', 'Request: method, target, version. Response: version, status code, reason'],
        ['Header field', 'Name: value; names are case-insensitive; one per line in HTTP/1.1'],
        ['Host', 'Required in HTTP/1.1; lets one IP serve many sites (HTTP/2 uses :authority)'],
        ['Content-Type', 'Media type of the body, e.g. application/json; charset may follow'],
        ['Content-Length', 'Body size in bytes (or chunked transfer when the size is unknown)'],
        ['Content negotiation', 'Accept, Accept-Language, Accept-Encoding pick the variant the server sends']],
      pitfalls: ['Sending JSON without Content-Type: application/json, so the server reads it as a form or rejects it.',
        'Counting characters instead of bytes: “日本” is 2 characters but 6 bytes in UTF-8.',
        'Assuming header names keep their case; HTTP/2 lowercases them and many libraries normalise them.',
        'Logging full request headers, which can include Cookie and Authorization secrets.'],
      uses: ['Reading curl -v output to see exactly what a client sent when an API call fails.',
        'Checking Content-Type when a browser downloads a file instead of showing it.',
        'Adding Accept-Language to test the Japanese version of a page.'],
      interview: [{ q: 'How does a server know where a request body ends?', a: 'From Content-Length (the exact byte count) or, in HTTP/1.1, chunked Transfer-Encoding, where each chunk carries its own size. HTTP/2 and HTTP/3 use frames with an end-of-stream flag.' },
        { q: 'Why is the Host header needed?', a: 'Many sites share one IP address (virtual hosting). The Host header tells the server which site the request is for; TLS also sends the name early through SNI.' }]
    },
    'methods-status': {
      facts: [['Safe', 'GET, HEAD, OPTIONS: must not change server state'],
        ['Idempotent', 'Safe methods plus PUT and DELETE: repeating gives the same end state'],
        ['201 Created', 'A new resource exists; Location points to it'],
        ['304 Not Modified', 'The cached copy is still valid; no body sent'],
        ['401 vs 403', '401: not authenticated. 403: authenticated (or not) but not allowed'],
        ['429 / 503', 'Slow down / unavailable; Retry-After may say when to come back']],
      pitfalls: ['Changing data on GET (e.g. /delete?id=7): crawlers and prefetchers will trigger it.',
        'Returning 200 with {"error": …} in the body: monitoring, caches and clients all think it worked.',
        'Retrying POST automatically after a timeout without an idempotency key, creating duplicates.',
        'Using 403 when the user simply is not logged in (that is 401), which confuses clients and users.'],
      uses: ['Designing a REST API where each endpoint uses the right method and status.',
        'Building dashboards that alert on the 5xx rate, not on 4xx noise from bad clients.',
        'Deciding which failed requests a client may safely retry.'],
      interview: [{ q: 'What is the difference between safe and idempotent?', a: 'Safe means no change on the server (GET, HEAD). Idempotent means doing it many times has the same effect as once (safe methods plus PUT, DELETE). Every safe method is idempotent, not the other way round.' },
        { q: 'A client gets a 502. Whose problem is it and what should the client do?', a: 'A gateway or proxy got an invalid response from the upstream server: a server-side problem. The client may retry later with backoff if the request is idempotent; the operators should check the upstream service.' }]
    }
  });
})();
