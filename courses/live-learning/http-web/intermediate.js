/* HTTP & Web Basics track: Intermediate lessons (level 'mid'): cookies & sessions, caching, forms/JSON/redirects, CORS.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and sets every changing text), so
 * jumping lands on the same picture as playback. Every class and id starts with thw-m- (CSS: intermediate.css).
 * HTTP message lines shown on stage live under a `code` key, so they are never translated.
 * People, companies and figures are fictional examples; all domains use the reserved .example name. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var lines = function (arr) {
    return arr.map(function (l) {
      var k = l.charAt(0) === '>' ? 'q' : l.charAt(0) === '<' ? 'r' : 'c';
      return '<div class="thw-m-ln ' + k + '">' + esc(l) + '</div>';
    }).join('');
  };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      a.hide(all.filter(function (id) { return on.indexOf(id) < 0; }));
      a.show(on);
    };
  };
  var node = function (id, x, y, w, ico, title, sub, tn) {
    return I(id, x, y, '<span class="thw-m-ico">' + ico + '</span><b class="thw-m-nt">' + title + '</b>' +
      '<small class="thw-m-ns" id="' + id + 's">' + sub + '</small>', { w: w, cls: 'card ' + (tn || 'blue') + ' thw-m-node hidden' });
  };
  var msgBox = function (id, x, y, w) {
    return I(id, x, y, '<div class="thw-m-mh" id="' + id + 'h"></div><div id="' + id + 'b"></div>', { w: w, cls: 'thw-m-msg hidden' });
  };
  var setMsg = function (a, id, head, arr) { a.text(id + 'h', head); a.text(id + 'b', lines(arr)); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'thw-m-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var arrows = function (p, x1, x2) {
    return svg(wire(p + 'w1', 'M ' + x1 + ' 44 L ' + x2 + ' 44', { cls: 'drawn thw-m-wq' }) +
      wire(p + 'w2', 'M ' + x2 + ' 82 L ' + x1 + ' 82', { cls: 'drawn thw-m-wr' }));
  };
  var S = [];

  /* ======================= 1. Cookies & sessions ======================= */
  var CK_CART = [['Kanji Atlas', 1800], ['Tokyo Sketches', 1400]];
  var CK_TOTAL = CK_CART.reduce(function (s, b) { return s + b[1]; }, 0);
  var CK_MAXAGE = 3600, CK_SID = 'a3f9c2';
  if (CK_TOTAL !== 3200 || CK_CART.length !== 2 || CK_MAXAGE / 3600 !== 1 || CK_SID.length !== 6) throw new Error('cookies-sessions: data');
  var CK_MSG = { code: {
    anon: ['> GET /cart HTTP/1.1', '> Host: sakura-books.example', '', '< HTTP/1.1 200 OK', '< (an empty cart: who is this?)'],
    login: ['> POST /login HTTP/1.1', '> Host: sakura-books.example', '> Content-Type: application/x-www-form-urlencoded', '',
      '> user=mika&pass=********'],
    setc: ['< HTTP/1.1 303 See Other', '< Location: /account', '< Set-Cookie: sid=a3f9c2; Max-Age=3600;', '<   Path=/; HttpOnly; Secure; SameSite=Lax'],
    again: ['> GET /cart HTTP/1.1', '> Host: sakura-books.example', '> Cookie: sid=a3f9c2'],
    found: ['> GET /cart HTTP/1.1', '> Cookie: sid=a3f9c2', '', '< HTTP/1.1 200 OK', '< Content-Type: text/html', '< (Mika’s cart: 2 books, ¥3,200)'],
    out: ['> POST /logout HTTP/1.1', '> Cookie: sid=a3f9c2', '', '< HTTP/1.1 303 See Other', '< Set-Cookie: sid=; Max-Age=0; Path=/']
  } };
  var CK_JAR = '<div class="field"><i>sid</i><b>a3f9c2</b></div><div class="field"><i>expires in</i><b>1 h</b></div>' +
    '<div class="thw-m-flags">HttpOnly · Secure · Lax</div>';
  var CK_STORE = '<div class="field"><i>a3f9c2</i><b>mika</b></div><div class="field"><i>cart</i><b>2 books</b></div>';
  var CK_EMPTY = '<div class="thw-m-empty">(empty)</div>';
  var ckTile = function (h, t) { return '<div class="thw-m-tile"><b>' + h + '</b><span>' + t + '</span></div>'; };
  var CK_ALL = ['thw-m-ck-br', 'thw-m-ck-sv', 'thw-m-ck-msg', 'thw-m-ck-jar', 'thw-m-ck-st', 'thw-m-ck-at', 'thw-m-ck-n', 'thw-m-ck-moral'];
  var ckP = painter(CK_ALL);
  var ckBase = function (a, shown, jar, store, sv, svTone) {
    ckP(a, 'thw-m-ck-br thw-m-ck-sv ' + shown);
    a.text('thw-m-ck-jarb', jar ? CK_JAR : CK_EMPTY);
    a.text('thw-m-ck-stb', store ? CK_STORE : CK_EMPTY);
    a.text('thw-m-ck-svs', sv);
    tone(a, 'thw-m-ck-sv', svTone || 'blue');
    a.rm('thw-m-ck-jar thw-m-ck-st', 'glow');
  };

  S.push({
    level: 'mid', id: 'cookies-sessions', title: 'Cookies & Sessions', pillar: 'State', file: 'login.sh', lang: 'shell',
    tag: 'HTTP forgets you after every request. A <b>cookie</b> carries a random session id back on each request; the <b>session</b> data stays on the server.',
    code: [
      '# HTTP is stateless: each request',
      '# arrives alone, with no memory.',
      '$ curl -i -c jar.txt \\',
      '    -d \'user=mika&pass=...\' \\',
      '    https://sakura-books.example/login',
      '< HTTP/1.1 303 See Other',
      '< Location: /account',
      '< Set-Cookie: sid=a3f9c2; Max-Age=3600;',
      '<  Path=/; HttpOnly; Secure; SameSite=Lax',
      '# (one header, wrapped to fit)',
      '$ curl -b jar.txt \\',
      '    https://sakura-books.example/cart',
      '> GET /cart HTTP/1.1',
      '> Host: sakura-books.example',
      '> Cookie: sid=a3f9c2',
      '< HTTP/1.1 200 OK',
      '# server: sessions["a3f9c2"]',
      '#   -> user mika, cart 2 books',
      '# log out: delete session + cookie',
      '< Set-Cookie: sid=; Max-Age=0; Path=/'
    ].join('\n'),
    html: arrows('thw-m-ck-', 195, 605) +
      node('thw-m-ck-br', 20, 20, 175, '◧', 'Browser', 'Mika’s laptop') +
      node('thw-m-ck-sv', 605, 20, 175, '▤', 'Server', 'sakura-books.example') +
      msgBox('thw-m-ck-msg', 210, 104, 380) +
      I('thw-m-ck-jar', 20, 120, '<div class="hd">Cookie jar</div><div id="thw-m-ck-jarb"></div>', { w: 175, cls: 'card amber hidden' }) +
      I('thw-m-ck-st', 605, 120, '<div class="hd">Session store</div><div id="thw-m-ck-stb"></div>', { w: 175, cls: 'card purple hidden' }) +
      I('thw-m-ck-at', 210, 104,
        ckTile('HttpOnly', 'Page scripts cannot read it, so an XSS bug cannot steal it.') +
        ckTile('Secure', 'Sent over HTTPS only, never over plain HTTP.') +
        ckTile('SameSite=Lax', 'Not sent on cross-site POSTs or embeds; sent when a link brings you here.') +
        ckTile('Max-Age=3600', 'Gone after one hour. Without it, the cookie ends when the browser closes.'),
        { w: 380, cls: 'thw-m-grid hidden' }) +
      noteBox('thw-m-ck-n', 20, 314, 760) +
      moral('thw-m-ck-moral', 'The cookie carries only a key; the session data stays on the server'),
    steps: [
      { line: [0, 1], say: 'HTTP is <b>stateless</b>: every request arrives on its own. Two requests for <code>/cart</code> look the same to the server, so it cannot tell who is asking.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-n', false, false, 'who is this?', 'amber');
        setMsg(a, 'thw-m-ck-msg', 'Request and response', CK_MSG.code.anon);
        note(a, 'thw-m-ck-n', 'amber', 'Nothing in the request says who sent it, so the server can only answer with a page for a stranger.');
        a.send('thw-m-ck-br', 'thw-m-ck-sv', 'GET /cart');
      }, wait: 3400 },
      { line: [2, 3, 4], say: 'Mika logs in. The form sends her name and password in a <b>POST</b> body, over HTTPS so nobody on the way can read it.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg', false, false, 'sakura-books.example');
        setMsg(a, 'thw-m-ck-msg', 'Request', CK_MSG.code.login);
        a.send('thw-m-ck-br', 'thw-m-ck-sv', 'POST /login');
      }, wait: 3200 },
      { line: [16, 17], say: 'The server checks the password, creates a <b>session</b> in its own store and gives it a random id. Real ids are long and unguessable; this one is short to fit.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-n', false, true, 'Session created', 'green');
        setMsg(a, 'thw-m-ck-msg', 'Request', CK_MSG.code.login);
        a.add('thw-m-ck-st', 'glow');
        note(a, 'thw-m-ck-n', 'purple', 'The store maps the id to the user and her saved cart. It can be server memory, a database or a cache such as Redis.');
      }, wait: 3600 },
      { line: [5, 6, 7, 8, 9], say: 'The response carries <b>Set-Cookie</b>. Only the id travels to the browser; the name, the cart and everything else stay on the server.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st', false, true, 'Session created', 'green');
        setMsg(a, 'thw-m-ck-msg', 'Response', CK_MSG.code.setc);
        a.send('thw-m-ck-sv', 'thw-m-ck-br', 'Set-Cookie', 'ok');
      }, wait: 3400 },
      { line: [7, 8], say: 'The browser files the cookie in its <b>cookie jar</b> under this site, with an expiry: Max-Age=3600 seconds is one hour.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', true, true, 'Session created', 'green');
        setMsg(a, 'thw-m-ck-msg', 'Response', CK_MSG.code.setc);
        a.add('thw-m-ck-jar', 'glow');
      }, wait: 3200 },
      { line: [10, 11, 12, 13, 14], say: 'On every later request to this site the browser adds <b>Cookie: sid=a3f9c2</b> by itself. The page code does nothing.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', true, true, 'sakura-books.example');
        setMsg(a, 'thw-m-ck-msg', 'Request', CK_MSG.code.again);
        a.send('thw-m-ck-br', 'thw-m-ck-sv', 'Cookie: sid=a3f9c2');
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'The server looks up a3f9c2 in the store, finds Mika and her cart of 2 books (¥3,200), and answers <b>200 OK</b> with her page.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', true, true, 'found: mika', 'green');
        setMsg(a, 'thw-m-ck-msg', 'Request and response', CK_MSG.code.found);
        a.add('thw-m-ck-st', 'glow');
        a.send('thw-m-ck-sv', 'thw-m-ck-br', '200 OK', 'ok');
      }, wait: 3400 },
      { line: [7, 8], say: 'The attributes are the safety settings. A session cookie should carry all of them.', run: function (a) {
        ckBase(a, 'thw-m-ck-at thw-m-ck-st thw-m-ck-jar thw-m-ck-n', true, true, 'found: mika', 'green');
        note(a, 'thw-m-ck-n', 'blue', 'Chrome treats a cookie with no SameSite as Lax. Set it yourself anyway, so every browser behaves the same.');
      }, wait: 4200 },
      { line: [18, 19], say: 'Logging out deletes the session on the server <b>and</b> sends Max-Age=0 so the browser drops the cookie. Deleting only the cookie is not enough: a copied id would still work.', run: function (a) {
        ckBase(a, 'thw-m-ck-msg thw-m-ck-st thw-m-ck-jar', false, false, 'Session deleted', 'red');
        setMsg(a, 'thw-m-ck-msg', 'Request and response', CK_MSG.code.out);
        a.send('thw-m-ck-sv', 'thw-m-ck-br', 'Max-Age=0', 'bad');
      }, wait: 3800 },
      { line: [16, 17], say: 'So a login is three parts: a <b>session</b> on the server, a random <b>id</b> in a cookie, and the browser sending it back on every request.', run: function (a) {
        ckBase(a, 'thw-m-ck-st thw-m-ck-jar thw-m-ck-moral', true, true, 'sakura-books.example');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Caching: Cache-Control & ETag ======================= */
  var HC_MAXAGE = 600, HC_SIZE_KB = 48, HC_SIZE = 49152, HC_T = [0, 120, 660], HC_SPAN = 900, HC_W = 720;
  var HC_YEAR = 365 * 24 * 3600;
  var hcX = function (t) { return Math.round(t * HC_W / HC_SPAN); };
  if (HC_SIZE !== HC_SIZE_KB * 1024 || HC_T[1] >= HC_MAXAGE || HC_T[2] <= HC_MAXAGE || HC_YEAR !== 31536000 ||
    hcX(HC_MAXAGE) !== 480 || hcX(HC_T[2]) !== 528) throw new Error('http-caching: data');
  var HC_MSG = { code: {
    first: ['> GET /app.css HTTP/1.1', '', '< HTTP/1.1 200 OK', '< Cache-Control: max-age=600', '< ETag: "v7"', '< Content-Length: 49152'],
    cond: ['> GET /app.css HTTP/1.1', '> If-None-Match: "v7"'],
    nm: ['> GET /app.css HTTP/1.1', '> If-None-Match: "v7"', '', '< HTTP/1.1 304 Not Modified', '< Cache-Control: max-age=600', '< ETag: "v7"'],
    changed: ['> GET /app.css HTTP/1.1', '> If-None-Match: "v7"', '', '< HTTP/1.1 200 OK', '< ETag: "v8"', '< Content-Length: 50176'],
    hashed: ['> GET /app.3f2a91.css HTTP/1.1', '', '< HTTP/1.1 200 OK', '< Cache-Control: max-age=31536000, immutable']
  } };
  var hcTick = function (t, lbl) { return '<span class="thw-m-tick" style="left:' + hcX(t) + 'px">' + lbl + '</span>'; };
  var HC_ALL = ['thw-m-hc-br', 'thw-m-hc-sv', 'thw-m-hc-msg', 'thw-m-hc-ca', 'thw-m-hc-tl', 'thw-m-hc-fr2', 'thw-m-hc-dir', 'thw-m-hc-hit', 'thw-m-hc-n', 'thw-m-hc-moral'];
  var hcP = painter(HC_ALL);
  var hcBase = function (a, shown, age, etag, state, stTone, now) {
    hcP(a, 'thw-m-hc-br thw-m-hc-sv ' + shown);
    a.text('thw-m-hc-age', age);
    a.text('thw-m-hc-etag', etag);
    a.text('thw-m-hc-state', state);
    tone(a, 'thw-m-hc-state thw-m-hc-ca', stTone);
    a.css('thw-m-hc-now', 'left', hcX(now) + 'px');
  };

  S.push({
    level: 'mid', id: 'http-caching', title: 'Caching: Cache-Control & ETag', pillar: 'Speed', file: 'cache.sh', lang: 'shell',
    tag: '<b>Cache-Control</b> says how long a copy stays fresh; an <b>ETag</b> lets a stale copy ask "still the same?" and get a tiny <b>304</b> instead of the whole file.',
    code: [
      '$ SITE=https://sakura-books.example',
      '# t = 0 · first visit, full download',
      '$ curl -i $SITE/app.css',
      '< HTTP/1.1 200 OK',
      '< Cache-Control: max-age=600',
      '< ETag: "v7"',
      '< Content-Length: 49152',
      '# t = 2 min · age 120 < 600: fresh,',
      '#   served from cache, no request',
      '# t = 11 min · age 660 > 600: stale',
      '$ curl -i $SITE/app.css \\',
      '    -H \'If-None-Match: "v7"\'',
      '< HTTP/1.1 304 Not Modified',
      '< ETag: "v7"',
      '# file changed? 200 + ETag: "v8"',
      '# Cache-Control directives:',
      '#   no-store  never keep a copy',
      '#   no-cache  keep, but ask every time',
      '#   private   browser only, not CDNs',
      '#   s-maxage  lifetime in shared caches',
      '# build step: content hash in the name',
      '$ curl -i $SITE/app.3f2a91.css',
      '< Cache-Control: max-age=31536000, immutable'
    ].join('\n'),
    html: arrows('thw-m-hc-', 185, 615) +
      node('thw-m-hc-br', 20, 20, 165, '◧', 'Browser', 'sakura-books.example') +
      node('thw-m-hc-sv', 615, 20, 165, '▤', 'Server', 'Origin server') +
      I('thw-m-hc-ca', 20, 108, '<div class="hd">Browser cache</div>' +
        '<div class="field"><i>app.css</i><b>48 KB</b></div>' +
        '<div class="field"><i>ETag</i><b id="thw-m-hc-etag">"v7"</b></div>' +
        '<div class="field"><i>age / max-age</i><b id="thw-m-hc-age">0 / 600 s</b></div>' +
        '<div class="thw-m-st"><b class="thw-m-badge green" id="thw-m-hc-state">Fresh</b></div>', { w: 250, cls: 'card green hidden' }) +
      msgBox('thw-m-hc-msg', 285, 104, 495) +
      I('thw-m-hc-hit', 370, 130, '<b>Served from the cache</b><span>no request sent · 0 bytes downloaded</span>', { w: 330, cls: 'thw-m-hit hidden' }) +
      I('thw-m-hc-dir', 290, 104,
        '<div class="thw-m-dr"><code>max-age=600</code><span>fresh for 600 s in any cache</span></div>' +
        '<div class="thw-m-dr"><code>no-cache</code><span>may store, but must ask the server before each use</span></div>' +
        '<div class="thw-m-dr"><code>no-store</code><span>never store a copy (bank statements)</span></div>' +
        '<div class="thw-m-dr"><code>private</code><span>only the browser may keep it, not a shared CDN</span></div>' +
        '<div class="thw-m-dr"><code>s-maxage=60</code><span>lifetime for shared caches such as CDNs</span></div>',
        { w: 490, cls: 'thw-m-dir hidden' }) +
      I('thw-m-hc-tl', 40, 284,
        '<div class="thw-m-bar"><i class="thw-m-fr" style="left:0;width:' + hcX(HC_MAXAGE) + 'px">fresh: 600 s</i>' +
        '<i class="thw-m-fr" id="thw-m-hc-fr2" style="left:' + hcX(HC_T[2]) + 'px;width:' + (HC_W - hcX(HC_T[2])) + 'px">fresh again</i></div>' +
        '<b class="thw-m-now" id="thw-m-hc-now" style="left:0">Now</b>' +
        hcTick(0, '0') + hcTick(HC_T[1], '2 min') + hcTick(HC_MAXAGE, '10 min') + hcTick(HC_T[2], '11 min'),
        { w: HC_W, h: 46, cls: 'thw-m-tl hidden' }) +
      noteBox('thw-m-hc-n', 20, 344, 760) +
      moral('thw-m-hc-moral', 'Fresh copies skip the network; stale ones ask with an ETag and often get a 304'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'First visit: the browser downloads <b>app.css</b> (48 KB). The response says <b>Cache-Control: max-age=600</b> and gives an <b>ETag</b>, a version label for this exact content.', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca', '0 / 600 s', '"v7"', 'Fresh', 'green', 0);
        setMsg(a, 'thw-m-hc-msg', 'Request and response', HC_MSG.code.first);
        a.send('thw-m-hc-br', 'thw-m-hc-sv', 'GET /app.css');
        a.later(700, function () { a.send('thw-m-hc-sv', 'thw-m-hc-br', '200 · 48 KB', 'ok'); });
      }, wait: 3800 },
      { line: [4], say: 'max-age=600 means the copy is <b>fresh</b> for 600 seconds from the response. Inside that window the browser may reuse it without asking anyone.', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl', '0 / 600 s', '"v7"', 'Fresh', 'green', 0);
        setMsg(a, 'thw-m-hc-msg', 'Request and response', HC_MSG.code.first);
      }, wait: 3200 },
      { line: [7, 8], say: 'Two minutes later Mika opens another page. The copy is 120 seconds old, still fresh, so the CSS comes <b>straight from the cache</b>: no request at all.', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-tl thw-m-hc-hit', '120 / 600 s', '"v7"', 'Fresh', 'green', HC_T[1]);
        a.flash('thw-m-hc-hit');
      }, wait: 3400 },
      { line: [9], say: 'At 11 minutes the copy is 660 seconds old, past max-age. It is <b>stale</b>, but not useless: the browser still has the bytes and the ETag.', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-tl', '660 / 600 s', '"v7"', 'Stale', 'amber', HC_T[2]);
        a.flash('thw-m-hc-state');
      }, wait: 3200 },
      { line: [10, 11], say: 'So it sends a <b>conditional request</b>: <code>If-None-Match: "v7"</code> means "send the file only if your version is no longer v7".', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl', '660 / 600 s', '"v7"', 'Stale', 'amber', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'Request', HC_MSG.code.cond);
        a.send('thw-m-hc-br', 'thw-m-hc-sv', 'If-None-Match: "v7"');
      }, wait: 3400 },
      { line: [12, 13], say: 'Nothing changed, so the server answers <b>304 Not Modified</b> with no body. The cache keeps its copy and starts a new 600-second window.', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl thw-m-hc-fr2 thw-m-hc-n', '0 / 600 s', '"v7"', 'Fresh', 'green', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'Request and response', HC_MSG.code.nm);
        note(a, 'thw-m-hc-n', 'green', 'A 304 is a few hundred bytes of headers instead of 48 KB. On a slow phone line that is the difference between instant and a visible wait.');
        a.send('thw-m-hc-sv', 'thw-m-hc-br', '304 · no body', 'ok');
      }, wait: 3800 },
      { line: [14], say: 'If the file <b>had</b> changed, the ETag would no longer match. The server sends <b>200</b> with the new file and the new ETag "v8", and the cache replaces its copy.', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca thw-m-hc-tl thw-m-hc-fr2', '0 / 600 s', '"v8"', 'Fresh', 'green', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'Request and response', HC_MSG.code.changed);
        a.send('thw-m-hc-sv', 'thw-m-hc-br', '200 · ETag "v8"', 'ok');
      }, wait: 3600 },
      { line: [15, 16, 17, 18, 19], say: 'Other <b>Cache-Control</b> directives decide <b>who</b> may store a copy and <b>when</b> it must ask again. <b>no-cache</b> does not mean "do not cache": that is <b>no-store</b>.', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-dir thw-m-hc-n', '0 / 600 s', '"v8"', 'Fresh', 'green', HC_T[2]);
        note(a, 'thw-m-hc-n', 'amber', 'Pages with personal data use <b>private</b> or <b>no-store</b>, so a shared cache never hands one user’s page to another.');
      }, wait: 4400 },
      { line: [20, 21, 22], say: 'For built files, put a <b>content hash</b> in the name and cache them for a year (31,536,000 s). A new deploy makes a new name, so nobody gets old CSS. Keep the HTML itself on no-cache.', run: function (a) {
        hcBase(a, 'thw-m-hc-msg thw-m-hc-ca', '0 / 600 s', '"v8"', 'Fresh', 'green', HC_T[2]);
        setMsg(a, 'thw-m-hc-msg', 'Request and response', HC_MSG.code.hashed);
      }, wait: 4200 },
      { line: [4, 11, 12], say: 'Two questions for every response: <b>how long</b> may a copy be used without asking, and <b>how</b> can a stale copy be checked cheaply?', run: function (a) {
        hcBase(a, 'thw-m-hc-ca thw-m-hc-tl thw-m-hc-fr2 thw-m-hc-moral', '0 / 600 s', '"v7"', 'Fresh', 'green', HC_T[2]);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Forms, JSON & redirects ======================= */
  var RF_URL = 'title=Kanji+Atlas&qty=2', RF_JSON = '{"title":"Kanji Atlas","qty":2}', RF_ORDER = 1042, RF_MAXREDIR = 20;
  if (RF_URL.length !== 23 || RF_JSON.length !== 31 || JSON.parse(RF_JSON).qty !== 2 ||
    decodeURIComponent(RF_URL.split('&')[0].split('=')[1].replace(/\+/g, ' ')) !== JSON.parse(RF_JSON).title) throw new Error('redirects-forms: data');
  var RF_CODES = [
    ['301', 'Moved Permanently', 'Permanent', 'may turn into GET'],
    ['302', 'Found', 'Temporary', 'may turn into GET'],
    ['303', 'See Other', 'Temporary', 'always GET'],
    ['307', 'Temporary Redirect', 'Temporary', 'Kept as sent'],
    ['308', 'Permanent Redirect', 'Permanent', 'Kept as sent']
  ];
  if (RF_CODES.length !== 5 || RF_CODES.filter(function (r) { return r[3] === RF_CODES[3][3]; }).length !== 2) throw new Error('redirects-forms: codes');
  var RF_MSG = { code: {
    dup: ['> POST /orders HTTP/1.1', '> title=Kanji+Atlas&qty=2', '', '< HTTP/1.1 200 OK', '< (thank-you page)', '# reload → POST again → order 1043!'],
    prg: ['> POST /orders HTTP/1.1', '< HTTP/1.1 303 See Other', '< Location: /orders/1042', '> GET /orders/1042 HTTP/1.1', '< HTTP/1.1 200 OK'],
    https: ['> GET / HTTP/1.1', '> Host: sakura-books.example', '', '< HTTP/1.1 301 Moved Permanently', '< Location: https://sakura-books.example/'],
    body1: ['title=Kanji+Atlas&qty=2'],
    body2: ['--XyZ42', 'name="cover"; filename="kanji.png"', '(PNG bytes …)', '--XyZ42--'],
    body3: ['{"title":"Kanji Atlas","qty":2}']
  } };
  var rfCard = function (id, x, title, ct, body, size) {
    return I(id, x, 108, '<div class="hd">' + title + '</div><div class="thw-m-ctl">Content-Type</div>' +
      '<code class="thw-m-ctv" id="' + id + 'c">' + ct + '</code><div class="thw-m-body">' + lines(body) + '</div>' +
      '<small class="thw-m-size">' + size + '</small>', { w: 246, cls: 'card blue thw-m-bc hidden' });
  };
  var RF_ALL = ['thw-m-rf-br', 'thw-m-rf-sv', 'thw-m-rf-b1', 'thw-m-rf-b2', 'thw-m-rf-b3', 'thw-m-rf-msg', 'thw-m-rf-dlg', 'thw-m-rf-tb', 'thw-m-rf-lp', 'thw-m-rf-n', 'thw-m-rf-moral'];
  var rfP = painter(RF_ALL);
  var rfBase = function (a, shown, sv, svTone) {
    rfP(a, 'thw-m-rf-br thw-m-rf-sv ' + shown);
    a.text('thw-m-rf-svs', sv);
    tone(a, 'thw-m-rf-sv', svTone || 'blue');
    a.rm('thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'glow');
    tone(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'blue');
  };

  S.push({
    level: 'mid', id: 'redirects-forms', title: 'Forms, JSON & Redirects', pillar: 'Requests', file: 'orders.sh', lang: 'shell',
    tag: 'A request body needs a <b>Content-Type</b> so the server can read it. After a form POST, a <b>303 redirect</b> to a GET page stops double orders.',
    code: [
      '$ SITE=https://sakura-books.example',
      '# A · HTML form -> urlencoded body',
      '$ curl -i -d \'title=Kanji+Atlas&qty=2\' \\',
      '    $SITE/orders       # 23 bytes',
      '# B · file upload -> multipart',
      '$ curl -i -F \'cover=@kanji.png\' \\',
      '    $SITE/covers',
      '# C · JSON API body (31 bytes)',
      '$ curl -i $SITE/api/orders --json \\',
      '    \'{"title":"Kanji Atlas","qty":2}\'',
      '# --json sets Content-Type + Accept',
      '# Post/Redirect/Get after the form',
      '< HTTP/1.1 303 See Other',
      '< Location: /orders/1042',
      '> GET /orders/1042 HTTP/1.1',
      '< HTTP/1.1 200 OK',
      '# moved for good: http -> https',
      '$ curl -iL http://sakura-books.example/',
      '< HTTP/1.1 301 Moved Permanently',
      '< Location: https://sakura-books.example/',
      '# loop: /a -> /b -> /a -> ...',
      '$ curl -L --max-redirs 5 $SITE/a'
    ].join('\n'),
    html: arrows('thw-m-rf-', 195, 605) +
      node('thw-m-rf-br', 20, 20, 175, '◧', 'Browser', 'Order form') +
      node('thw-m-rf-sv', 605, 20, 175, '▤', 'Server', 'sakura-books.example') +
      rfCard('thw-m-rf-b1', 20, 'HTML form', 'application/x-www-form-urlencoded', RF_MSG.code.body1, '23 bytes') +
      rfCard('thw-m-rf-b2', 277, 'File upload', 'multipart/form-data; boundary=XyZ42', RF_MSG.code.body2, 'Simplified') +
      rfCard('thw-m-rf-b3', 534, 'JSON API', 'application/json', RF_MSG.code.body3, '31 bytes') +
      msgBox('thw-m-rf-msg', 210, 104, 380) +
      I('thw-m-rf-dlg', 20, 120, '<div class="hd">Confirm form resubmission</div><span>Reloading this page sends the order again.</span>', { w: 175, cls: 'card red thw-m-dlg hidden' }) +
      I('thw-m-rf-tb', 20, 104, '<div class="thw-m-tr thw-m-th"><span>code</span><span>name</span><span>lasts</span><span>method and body</span></div>' +
        RF_CODES.map(function (r, i) {
          return '<div class="thw-m-tr' + (i === 2 ? ' thw-m-hi' : '') + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span></div>';
        }).join(''), { w: 760, cls: 'thw-m-tb hidden' }) +
      I('thw-m-rf-lp', 210, 104, '<div class="thw-m-lp"><b class="thw-m-badge amber">/a</b><span class="thw-m-lpa">⇄</span><b class="thw-m-badge amber">/b</b></div>' +
        '<div class="thw-m-lpc">redirect 1, 2, 3 … 20 → <b>stop</b></div><code class="thw-m-err">ERR_TOO_MANY_REDIRECTS</code>', { w: 380, cls: 'card amber thw-m-lpbox hidden' }) +
      noteBox('thw-m-rf-n', 20, 326, 760) +
      moral('thw-m-rf-moral', 'Label every body with Content-Type; after a POST, redirect with 303 to a GET'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A plain HTML form sends <b>application/x-www-form-urlencoded</b>: name=value pairs joined by &amp;, with spaces written as +. This body is 23 bytes.', run: function (a) {
        rfBase(a, 'thw-m-rf-b1', 'sakura-books.example');
        a.send('thw-m-rf-br', 'thw-m-rf-sv', 'POST /orders');
      }, wait: 3400 },
      { line: [4, 5, 6], say: 'A form with a file upload uses <b>multipart/form-data</b>: every field is its own part, separated by a random <b>boundary</b> line, so binary files fit.', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2', 'sakura-books.example');
      }, wait: 3400 },
      { line: [7, 8, 9, 10], say: 'APIs usually take <b>JSON</b> with Content-Type: application/json. The same order is 31 bytes, and the quantity stays a number, not text.', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'sakura-books.example');
      }, wait: 3400 },
      { line: [2, 8], say: 'The server picks its parser from <b>Content-Type</b>. Send JSON labelled as something else and the server cannot read it; many APIs answer <b>415 Unsupported Media Type</b> or 400.', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3 thw-m-rf-n', '415 for wrong type', 'amber');
        a.add('thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3', 'glow');
        note(a, 'thw-m-rf-n', 'amber', 'Content-Type describes the body you send. <b>Accept</b> says which format you want back. They are different headers.');
      }, wait: 3800 },
      { line: [11], say: 'A trap: the order POST answers <b>200</b> with a thank-you page. If Mika presses reload, the browser offers to send the POST again, and the shop gets a second order.', run: function (a) {
        rfBase(a, 'thw-m-rf-msg thw-m-rf-dlg', 'orders 1042 + 1043!', 'red');
        setMsg(a, 'thw-m-rf-msg', 'Without a redirect', RF_MSG.code.dup);
        a.flash('thw-m-rf-dlg', 'shake');
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15], say: '<b>Post/Redirect/Get</b>: save the order, then answer <b>303 See Other</b> with a Location. The browser follows it with a plain GET of the order page.', run: function (a) {
        rfBase(a, 'thw-m-rf-msg thw-m-rf-n', 'Order 1042 saved once', 'green');
        setMsg(a, 'thw-m-rf-msg', 'Post/Redirect/Get', RF_MSG.code.prg);
        note(a, 'thw-m-rf-n', 'green', 'Reloading now repeats only the GET of /orders/1042, which is safe. The address bar shows the order page, which can be bookmarked and shared.');
        a.send('thw-m-rf-br', 'thw-m-rf-sv', 'POST /orders');
        a.later(800, function () { a.send('thw-m-rf-sv', 'thw-m-rf-br', '303 → /orders/1042', 'ok'); });
        a.later(1600, function () { a.send('thw-m-rf-br', 'thw-m-rf-sv', 'GET /orders/1042'); });
        a.later(2400, function () { a.send('thw-m-rf-sv', 'thw-m-rf-br', '200 OK', 'ok'); });
      }, wait: 4400 },
      { line: [12, 18], say: 'Five redirect codes. Two questions pick one: is the move <b>permanent</b>, and must the <b>method and body</b> survive? 303 always switches to GET; 307 and 308 keep a POST a POST.', run: function (a) {
        rfBase(a, 'thw-m-rf-tb', 'sakura-books.example');
      }, wait: 4400 },
      { line: [16, 17, 18, 19], say: 'A whole site moved to HTTPS answers plain-HTTP requests with <b>301</b> (or 308) and the https Location. Browsers and search engines remember a permanent move.', run: function (a) {
        rfBase(a, 'thw-m-rf-msg thw-m-rf-n', 'redirects to https', 'green');
        setMsg(a, 'thw-m-rf-msg', 'Request and response', RF_MSG.code.https);
        note(a, 'thw-m-rf-n', 'blue', 'Add <b>Strict-Transport-Security</b> (HSTS) on the https site, so the browser goes straight to https next time and skips the insecure first hop.');
        a.send('thw-m-rf-sv', 'thw-m-rf-br', '301 → https', 'ok');
      }, wait: 4000 },
      { line: [20, 21], say: 'A bad rule can send /a to /b and /b back to /a. Browsers give up after <b>20 redirects</b> with ERR_TOO_MANY_REDIRECTS; curl stops at its --max-redirs limit.', run: function (a) {
        rfBase(a, 'thw-m-rf-lp thw-m-rf-n', 'loop!', 'red');
        note(a, 'thw-m-rf-n', 'red', 'Typical cause: the app redirects to https while a proxy in front talks plain HTTP to it, so every request looks like http again.');
        a.flash('thw-m-rf-lp', 'shake');
      }, wait: 4000 },
      { line: [8, 12], say: 'Say what the body is with <b>Content-Type</b>, and after any POST that changes data, send the browser to a GET page with <b>303</b>.', run: function (a) {
        rfBase(a, 'thw-m-rf-b1 thw-m-rf-b2 thw-m-rf-b3 thw-m-rf-moral', 'sakura-books.example');
      }, wait: 3400 }
    ]
  });
  if (RF_MAXREDIR !== 20) throw new Error('redirects-forms: max');

  /* ======================= 4. CORS ======================= */
  var CO_BASE = 'https://app.kumo.example';
  var CO_ROWS = [
    ['https://app.kumo.example/cart', true, 'Only the path differs'],
    ['https://api.kumo.example/books', false, 'Other host'],
    ['http://app.kumo.example/', false, 'Other scheme'],
    ['https://app.kumo.example:8443/', false, 'Other port']
  ];
  CO_ROWS.forEach(function (r) {
    if ((new URL(r[0]).origin === new URL(CO_BASE).origin) !== r[1]) throw new Error('cors: origin data');
  });
  var CO_MAXAGE = 600, CO_BOOKS = 12;
  if (CO_MAXAGE / 60 !== 10 || CO_BOOKS !== 12) throw new Error('cors: data');
  var CO_MSG = { code: {
    get: ['> GET /books HTTP/1.1', '> Host: api.kumo.example', '> Origin: https://app.kumo.example'],
    ok: ['> GET /books HTTP/1.1', '> Origin: https://app.kumo.example', '', '< HTTP/1.1 200 OK', '< Access-Control-Allow-Origin: https://app.kumo.example'],
    no: ['> GET /books HTTP/1.1', '> Origin: https://app.kumo.example', '', '< HTTP/1.1 200 OK', '< Content-Type: application/json', '# no Access-Control-Allow-Origin'],
    pre: ['> OPTIONS /books/7 HTTP/1.1', '> Origin: https://app.kumo.example', '> Access-Control-Request-Method: PUT', '> Access-Control-Request-Headers: content-type'],
    preok: ['< HTTP/1.1 204 No Content', '< Access-Control-Allow-Origin: https://app.kumo.example', '< Access-Control-Allow-Methods: GET, PUT',
      '< Access-Control-Allow-Headers: Content-Type', '< Access-Control-Max-Age: 600'],
    put: ['> PUT /books/7 HTTP/1.1', '> Origin: https://app.kumo.example', '> Content-Type: application/json', '',
      '< HTTP/1.1 200 OK', '< Access-Control-Allow-Origin: https://app.kumo.example'],
    cred: ['< Access-Control-Allow-Origin: https://app.kumo.example', '< Access-Control-Allow-Credentials: true', '< Vary: Origin']
  } };
  var CO_ALL = ['thw-m-co-bx', 'thw-m-co-pg', 'thw-m-co-gt', 'thw-m-co-api', 'thw-m-co-ot', 'thw-m-co-msg', 'thw-m-co-js', 'thw-m-co-star', 'thw-m-co-n', 'thw-m-co-moral'];
  var coP = painter(CO_ALL);
  var coBase = function (a, shown, gate, gTone, js, jsTone) {
    coP(a, 'thw-m-co-bx thw-m-co-pg thw-m-co-gt thw-m-co-api ' + shown);
    a.text('thw-m-co-gts', gate);
    tone(a, 'thw-m-co-gt', gTone);
    a.text('thw-m-co-jsb', js);
    tone(a, 'thw-m-co-js', jsTone);
  };
  var CO_JS_WAIT = '<code>fetch(api + "/books")</code><span>waiting for the answer…</span>';
  var CO_JS_OK = '<code>fetch(api + "/books")</code><span>✓ 12 books arrive in the page</span>';
  var CO_JS_BAD = '<code>TypeError: Failed to fetch</code><span>The console shows a CORS error. The script never sees the data.</span>';
  var CO_JS_PUT = '<code>fetch(api + "/books/7", { method: "PUT" })</code><span>a PUT with a JSON body</span>';
  var CO_JS_PUTOK = '<code>fetch(api + "/books/7", { method: "PUT" })</code><span>✓ book 7 updated, script reads the answer</span>';

  S.push({
    level: 'mid', id: 'cors', title: 'CORS: Who May Read the Response', pillar: 'Security', file: 'cors.sh', lang: 'shell',
    tag: 'A page may only read responses from its own <b>origin</b>. <b>CORS</b> headers from the other server say which other origins may read them, sometimes after a <b>preflight</b>.',
    code: [
      '# page  https://app.kumo.example',
      '# API   https://api.kumo.example',
      '# origin = scheme + host + port',
      '$ API=https://api.kumo.example',
      '> GET /books HTTP/1.1',
      '> Origin: https://app.kumo.example',
      '< HTTP/1.1 200 OK',
      '< Access-Control-Allow-Origin: https://app.kumo.example',
      '# no ACAO header? the page cannot read it',
      '# PUT + JSON is not "simple": preflight',
      '> OPTIONS /books/7 HTTP/1.1',
      '> Origin: https://app.kumo.example',
      '> Access-Control-Request-Method: PUT',
      '> Access-Control-Request-Headers: content-type',
      '< HTTP/1.1 204 No Content',
      '< Access-Control-Allow-Origin: https://app.kumo.example',
      '< Access-Control-Allow-Methods: GET, PUT',
      '< Access-Control-Allow-Headers: Content-Type',
      '< Access-Control-Max-Age: 600',
      '# with cookies: exact origin, never *',
      '< Access-Control-Allow-Credentials: true',
      '# curl ignores CORS: it is a browser rule',
      '$ curl -X PUT $API/books/7 --json \'{}\''
    ].join('\n'),
    html: svg(wire('thw-m-co-w1', 'M 375 44 L 605 44', { cls: 'drawn thw-m-wq' }) + wire('thw-m-co-w2', 'M 605 82 L 375 82', { cls: 'drawn thw-m-wr' })) +
      I('thw-m-co-bx', 8, 4, '<span class="region-l">Browser</span>', { w: 364, h: 108, cls: 'region hidden' }) +
      node('thw-m-co-pg', 20, 26, 180, '◧', 'Page script', 'app.kumo.example') +
      node('thw-m-co-gt', 212, 26, 150, '⛨', 'CORS check', 'Waiting', 'gray') +
      node('thw-m-co-api', 605, 20, 175, '▤', 'API server', 'api.kumo.example') +
      I('thw-m-co-ot', 20, 124, '<div class="thw-m-or thw-m-orh"><span>compared with https://app.kumo.example</span></div>' +
        CO_ROWS.map(function (r) {
          return '<div class="thw-m-or"><code>' + r[0] + '</code><b class="thw-m-badge ' + (r[1] ? 'green' : 'red') + '">' +
            (r[1] ? 'Same origin' : 'Cross-origin') + '</b><span>' + r[2] + '</span></div>';
        }).join(''), { w: 760, cls: 'thw-m-ot hidden' }) +
      msgBox('thw-m-co-msg', 360, 124, 420) +
      I('thw-m-co-js', 20, 124, '<div class="hd">In the page</div><div class="thw-m-js" id="thw-m-co-jsb"></div>', { w: 320, cls: 'card gray hidden' }) +
      I('thw-m-co-star', 20, 124, '<div class="hd">With credentials</div><div class="thw-m-xl"><code>Allow-Origin: *</code><b class="thw-m-badge red">refused</b></div>' +
        '<div class="thw-m-xl"><span>exact origin + Allow-Credentials</span><b class="thw-m-badge green">works</b></div>', { w: 320, cls: 'card amber hidden' }) +
      noteBox('thw-m-co-n', 20, 300, 760) +
      moral('thw-m-co-moral', 'CORS decides what a page may read; it does not protect your API from other clients'),
    steps: [
      { line: [0, 1, 2], say: 'An <b>origin</b> is scheme + host + port. The shop page and its API live on different hosts, so for the browser they are <b>different origins</b>. The path never counts.', run: function (a) {
        coBase(a, 'thw-m-co-ot', 'Waiting', 'gray', CO_JS_WAIT, 'gray');
      }, wait: 4000 },
      { line: [3, 4, 5], say: 'The page script calls the API. The browser sends the request and adds an <b>Origin</b> header on its own, saying which site the script came from.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', 'checking…', 'amber', CO_JS_WAIT, 'gray');
        setMsg(a, 'thw-m-co-msg', 'Request', CO_MSG.code.get);
        a.send('thw-m-co-gt', 'thw-m-co-api', 'GET /books');
      }, wait: 3400 },
      { line: [6, 7], say: 'The API answers with <b>Access-Control-Allow-Origin</b> naming the page’s origin. The browser’s check passes and hands the data to the script.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', 'allowed ✓', 'green', CO_JS_OK, 'green');
        setMsg(a, 'thw-m-co-msg', 'Request and response', CO_MSG.code.ok);
        a.send('thw-m-co-api', 'thw-m-co-gt', '200 + ACAO', 'ok');
      }, wait: 3600 },
      { line: [8], say: 'Without that header the server <b>still ran the request</b> and sent 200 OK. The browser simply refuses to let the script read the answer.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js thw-m-co-n', 'blocked ✗', 'red', CO_JS_BAD, 'red');
        setMsg(a, 'thw-m-co-msg', 'Request and response', CO_MSG.code.no);
        note(a, 'thw-m-co-n', 'red', 'CORS blocks <b>reading</b>, not <b>sending</b>. A plain cross-site form POST still reaches the server, which is why CSRF protection is a separate job.');
        a.send('thw-m-co-api', 'thw-m-co-gt', '200, no ACAO', 'bad');
      }, wait: 4200 },
      { line: [9], say: 'Some requests could do harm before anyone reads the answer, like a <b>PUT</b> with a <b>JSON</b> body. Those are not "simple", so the browser asks first with a <b>preflight</b>.', run: function (a) {
        coBase(a, 'thw-m-co-js thw-m-co-n', 'Preflight first', 'amber', CO_JS_PUT, 'gray');
        note(a, 'thw-m-co-n', 'amber', 'Simple means GET, HEAD or POST with only basic headers and a form-like Content-Type (urlencoded, multipart or text/plain). Anything else is preflighted.');
      }, wait: 4200 },
      { line: [10, 11, 12, 13], say: 'The preflight is an <b>OPTIONS</b> request with no body: "may a page from app.kumo.example send a PUT with a content-type header?"', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', 'asking…', 'amber', CO_JS_PUT, 'gray');
        setMsg(a, 'thw-m-co-msg', 'Preflight request', CO_MSG.code.pre);
        a.send('thw-m-co-gt', 'thw-m-co-api', 'OPTIONS');
      }, wait: 3600 },
      { line: [14, 15, 16, 17, 18], say: 'The API says yes: this origin, these methods, this header. <b>Max-Age: 600</b> lets the browser reuse the answer for 10 minutes instead of asking every time.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', 'allowed ✓', 'green', CO_JS_PUT, 'gray');
        setMsg(a, 'thw-m-co-msg', 'Preflight response', CO_MSG.code.preok);
        a.send('thw-m-co-api', 'thw-m-co-gt', '204 + allow', 'ok');
      }, wait: 4000 },
      { line: [4, 7], say: 'Only now does the real PUT go out. Its response must <b>also</b> carry Access-Control-Allow-Origin, or the script still cannot read it.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js', 'allowed ✓', 'green', CO_JS_PUTOK, 'green');
        setMsg(a, 'thw-m-co-msg', 'Request and response', CO_MSG.code.put);
        a.send('thw-m-co-gt', 'thw-m-co-api', 'PUT /books/7');
        a.later(800, function () { a.send('thw-m-co-api', 'thw-m-co-gt', '200 + ACAO', 'ok'); });
      }, wait: 3800 },
      { line: [19, 20], say: 'To send <b>cookies</b> cross-origin, the API must name the exact origin and add <b>Allow-Credentials: true</b>. The wildcard * is refused when credentials are involved.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-star thw-m-co-n', 'allowed ✓', 'green', CO_JS_OK, 'green');
        setMsg(a, 'thw-m-co-msg', 'Response', CO_MSG.code.cred);
        note(a, 'thw-m-co-n', 'blue', 'When the server echoes the origin from an allow-list, it adds <b>Vary: Origin</b> so caches do not hand one origin’s answer to another.');
      }, wait: 4200 },
      { line: [21, 22], say: 'curl, scripts and servers ignore CORS completely. It protects <b>users’ browsers</b>, so your API still needs real authentication.', run: function (a) {
        coBase(a, 'thw-m-co-msg thw-m-co-js thw-m-co-moral', 'allowed ✓', 'green', CO_JS_PUTOK, 'green');
        setMsg(a, 'thw-m-co-msg', 'Request and response', CO_MSG.code.put);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cookies-sessions': {
      facts: [
        ['Set-Cookie', 'Response header that stores one cookie; send one header per cookie'],
        ['Cookie', 'Request header with every matching cookie as name=value pairs'],
        ['Session id', 'A long random key (128 bits or more) that points to data on the server'],
        ['HttpOnly / Secure', 'No access from page scripts / sent over HTTPS only'],
        ['SameSite', 'Strict, Lax or None (None requires Secure); Chrome uses Lax when it is missing'],
        ['Max-Age / Expires', 'Lifetime in seconds / an end date; without either it is a session cookie']
      ],
      pitfalls: [
        'Storing user data (role, price, user id) in a cookie the server trusts without signing it.',
        'Not creating a new session id after login, which allows session fixation.',
        'Logging out by deleting only the browser cookie while the session stays valid on the server.',
        'Setting Domain= wider than needed, so every subdomain receives the session cookie.'
      ],
      uses: [
        'Logins on server-rendered sites and shopping carts.',
        'Remembering language or consent choices between visits.',
        'Load balancers with "sticky sessions" that route a user to the same server.'
      ],
      interview: [
        { q: 'Why is HTTP called stateless, and how do sites remember logged-in users?', a: 'Each request stands alone; the server keeps no memory of earlier ones. Sites store a session on the server and give the browser a random id in a cookie, which the browser sends back on every request.' },
        { q: 'What do HttpOnly, Secure and SameSite protect against?', a: 'HttpOnly keeps scripts (and XSS) from reading the cookie; Secure keeps it off plain HTTP; SameSite limits sending it on cross-site requests, which reduces CSRF.' }
      ]
    },
    'http-caching': {
      facts: [
        ['max-age=N', 'The response stays fresh for N seconds'],
        ['ETag', 'An opaque version label for this exact content'],
        ['If-None-Match', 'Request header that asks "send it only if the ETag changed"'],
        ['304 Not Modified', 'Answer with no body: keep using your copy'],
        ['Last-Modified / If-Modified-Since', 'The same idea with a date instead of an ETag'],
        ['immutable', 'Tells the browser not to revalidate even on reload']
      ],
      pitfalls: [
        'Reading no-cache as "never cache"; the directive for that is no-store.',
        'Long max-age on a file whose name never changes: users keep old CSS or JS after a deploy.',
        'Caching personal pages in a shared CDN because Cache-Control: private was missing.',
        'Different servers behind a load balancer making different ETags for the same file.'
      ],
      uses: [
        'Hashed JS/CSS bundles cached for a year, with no-cache on the HTML page.',
        'APIs returning ETags so mobile apps can poll cheaply with 304s.',
        'CDNs using s-maxage to keep a copy for a short time while browsers use a different max-age.'
      ],
      interview: [
        { q: 'What is the difference between no-cache and no-store?', a: 'no-cache lets a cache keep a copy but it must revalidate with the server before each use; no-store forbids keeping any copy at all.' },
        { q: 'How does a 304 save bandwidth?', a: 'The client sends its ETag in If-None-Match; if the content is unchanged the server replies 304 with headers only, and the client reuses the body it already has.' }
      ]
    },
    'redirects-forms': {
      facts: [
        ['application/x-www-form-urlencoded', 'Default HTML form body: a=1&b=2, spaces as +'],
        ['multipart/form-data', 'Form body in parts split by a boundary; needed for file uploads'],
        ['application/json', 'The usual body type for APIs'],
        ['Location', 'Header that holds the redirect target'],
        ['303 See Other', 'Go and GET this other URL; the classic answer after a POST'],
        ['307 / 308', 'Temporary / permanent redirect that keeps the method and body']
      ],
      pitfalls: [
        'Answering a form POST with 200 and a page, so a reload repeats the order.',
        'Using 301 or 302 to forward an API POST: clients may switch it to GET and drop the body.',
        'Sending JSON without Content-Type: application/json, so the server parses nothing.',
        'A 301 made by mistake: browsers cache it and keep redirecting after you fix the server.'
      ],
      uses: [
        'Checkout and sign-up forms using Post/Redirect/Get.',
        'Moving a site to HTTPS or a new domain with 301/308 to keep search ranking.',
        'Upload forms with multipart bodies; mobile apps posting JSON.'
      ],
      interview: [
        { q: 'What is Post/Redirect/Get and why use it?', a: 'After a POST that changes data, the server answers 303 with a Location; the browser GETs that page. A reload then repeats only the harmless GET, not the POST.' },
        { q: 'When would you choose 308 over 301?', a: 'When the move is permanent and clients must keep the method and body, for example an API endpoint that receives POSTs.' }
      ]
    },
    'cors': {
      facts: [
        ['Origin', 'Scheme + host + port of the page that made the request'],
        ['Same-origin policy', 'A page may read responses only from its own origin by default'],
        ['Access-Control-Allow-Origin', 'The origin allowed to read the response, or *'],
        ['Preflight', 'An OPTIONS request the browser sends before non-simple requests'],
        ['Access-Control-Max-Age', 'How long the browser may reuse a preflight answer'],
        ['Allow-Credentials', 'Needed for cookies; then Allow-Origin must be an exact origin']
      ],
      pitfalls: [
        'Thinking CORS protects the API: curl, servers and attackers’ scripts are not browsers.',
        'Reflecting any Origin header back together with Allow-Credentials: true, which lets every site read users’ data.',
        'Forgetting that the preflight (OPTIONS) also needs a route and must not require login.',
        'Fixing a CORS error in the browser with an extension instead of on the server.'
      ],
      uses: [
        'Single-page apps on app.example calling an API on api.example.',
        'Public APIs and fonts served with Access-Control-Allow-Origin: *.',
        'Partner sites allowed by an origin allow-list at the API gateway.'
      ],
      interview: [
        { q: 'A request shows 200 in the server log but the browser reports a CORS error. How?', a: 'CORS is enforced by the browser on the response. The server handled the request, but the response lacked a matching Access-Control-Allow-Origin, so the browser hid it from the script.' },
        { q: 'When does the browser send a preflight?', a: 'For non-simple requests: methods other than GET/HEAD/POST, custom headers such as Authorization, or a Content-Type other than urlencoded, multipart or text/plain (for example JSON).' }
      ]
    }
  });
})();
