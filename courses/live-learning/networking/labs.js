/* Networking track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Every number is computed live from the controls (simple, stated models where a full
 * protocol stack would be overkill). Text uses style fills so light and dark both work. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- tiny local drawing kit ---- */
  function kit(L) {
    var K = {};
    K.T = function (x, y, s, o) {
      o = o || {};
      var st = 'font-size:' + (o.fs || 15) + 'px;' + (o.c ? 'fill:' + o.c + ';' : '') + (o.w ? 'font-weight:' + o.w + ';' : '') + (o.mono ? 'font-family:var(--mono);' : '');
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'dominant-baseline': o.b || 'auto', style: st }, o.p || K.p);
      e.textContent = s; return e;
    };
    K.R = function (x, y, w, h, o) {
      o = o || {};
      return L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 8 : o.rx,
        style: 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 1.5 : o.sw) + ';' + (o.fo != null ? 'fill-opacity:' + o.fo + ';' : '') }, o.p || K.p);
    };
    K.Ln = function (x1, y1, x2, y2, o) {
      o = o || {};
      return L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2, style: 'stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw || 2) + ';' + (o.d ? 'stroke-dasharray:' + o.d + ';' : '') + (o.op != null ? 'opacity:' + o.op : '') }, o.p || K.p);
    };
    K.C = function (cx, cy, r, o) {
      o = o || {};
      return L.svg('circle', { cx: cx, cy: cy, r: r, style: 'fill:' + (o.f || L.color('blue')) + ';stroke:' + (o.s || 'var(--surface)') + ';stroke-width:' + (o.sw == null ? 2 : o.sw) }, o.p || K.p);
    };
    K.P = function (d, o) {
      o = o || {};
      return L.svg('path', { d: d, style: 'fill:' + (o.f || 'none') + ';stroke:' + (o.s || L.color('blue')) + ';stroke-width:' + (o.sw || 2.5) + ';stroke-linejoin:round;' + (o.d ? 'stroke-dasharray:' + o.d + ';' : '') + (o.fo != null ? 'fill-opacity:' + o.fo : '') }, o.p || K.p);
    };
    K.G = function (p) { return L.svg('g', {}, p); };
    return K;
  }
  var red = '#D3261F', blue = '#3B7DD8', amber = '#E8962E', purple = '#9B5FC0', teal = '#0FA38F', green = '#2E9E4F';
  var MUTED = 'var(--muted)';

  /* ======================= OSI: encapsulation overhead ======================= */
  LABS['osi-layers'] = {
    title: 'Wrap your data in headers and see what reaches the wire',
    goal: 'Change the payload size and switch layers on or off. Watch how much of each frame is header.',
    h: 330,
    build: function (L) {
      var DATA = 'Data'; /* compared below, so one variable (translated once) */
      var K = kit(L), g = K.G(); K.p = g;
      var size = L.slider({ label: 'Application data (bytes)', min: 10, max: 6000, step: 10, value: 200 });
      var ipv = L.select({ label: 'Network layer', options: [['4', 'IPv4 (20 B)'], ['6', 'IPv6 (40 B)']], value: '4' });
      var tls = L.check({ label: 'Encrypt with TLS (+21 B / record)', value: true });
      var oFr = L.out('Frames on the wire'), oWire = L.out('Bytes on the wire'), oEff = L.out('Efficiency'), oMss = L.out('Max data / frame');
      L.on(function () {
        g.innerHTML = '';
        var ip = ipv.value === '6' ? 40 : 20, tcp = 20, eth = 18, tl = tls.value ? 21 : 0;
        var mss = 1500 - ip - tcp - tl;               /* data that fits one 1500-byte MTU */
        var n = size.value, frames = Math.ceil(n / mss);
        var wire = n + frames * (eth + ip + tcp + tl);
        var eff = n / wire;
        /* one stacked frame (the first one), drawn to scale of 1518 bytes */
        var first = Math.min(n, mss);
        var parts = [['Ethernet', 14, purple], ['IP', ip, green], ['TCP', tcp, blue]];
        if (tl) parts.push(['TLS', 5, amber]);
        parts.push([DATA, first, '#8A7A70']);
        if (tl) parts.push(['tag', 16, amber]);
        parts.push(['FCS', 4, purple]);
        var tot = parts.reduce(function (s, p) { return s + p[1]; }, 0);
        var x = 40, W = 720, scale = W / 1518;
        K.T(40, 42, 'Frame 1 of ' + frames + ' — ' + tot + ' bytes (drawn to scale of a full 1518-byte frame)', { fs: 15, w: 700 });
        parts.forEach(function (p) {
          var w = Math.max(3, p[1] * scale);
          K.R(x, 62, w, 54, { f: p[2], s: 'var(--surface)', sw: 1.5, rx: 3, fo: p[0] === DATA ? 0.35 : 0.9 });
          if (w > 44) K.T(x + w / 2, 94, p[0] === DATA ? 'data ' + p[1] + ' B' : p[0], { a: 'middle', fs: 14, w: 700, c: p[0] === DATA ? 'var(--text)' : '#fff' });
          x += w;
        });
        /* legend of header sizes */
        var lx = 40;
        [['Ethernet 14+4', purple], ['IP ' + ip, green], ['TCP ' + tcp, blue]].concat(tl ? [['TLS 5+16', amber]] : []).forEach(function (p) {
          K.R(lx, 134, 14, 14, { f: p[1], s: p[1], rx: 3 }); K.T(lx + 20, 146, p[0] + ' B', { fs: 14 }); lx += 150;
        });
        /* efficiency vs payload curve */
        var cx0 = 60, cx1 = 760, cy0 = 300, cy1 = 180;
        K.Ln(cx0, cy0, cx1, cy0, { s: MUTED, sw: 1.5 });
        K.T(cx0 - 8, cy1 + 5, '100%', { a: 'end', fs: 14, c: MUTED }); K.T(cx0 - 8, cy0, '0%', { a: 'end', fs: 14, c: MUTED });
        K.T(cx1, cy0 + 22, 'payload →  6000 B', { a: 'end', fs: 14, c: MUTED });
        var d = '';
        for (var b = 10; b <= 6000; b += 30) {
          var fr = Math.ceil(b / mss), e = b / (b + fr * (eth + ip + tcp + tl));
          d += (d ? ' L ' : 'M ') + (cx0 + (b / 6000) * (cx1 - cx0)).toFixed(1) + ' ' + (cy0 - e * (cy0 - cy1)).toFixed(1);
        }
        K.P(d, { s: teal, sw: 2.5 });
        K.C(cx0 + (n / 6000) * (cx1 - cx0), cy0 - eff * (cy0 - cy1), 9, { f: red });
        oFr.set(frames); oWire.set(wire.toLocaleString() + ' B'); oEff.set((eff * 100).toFixed(1) + '%', eff > 0.9 ? 'good' : eff < 0.6 ? 'bad' : 'warn'); oMss.set(mss + ' B');
        L.say(n < 200
          ? 'Tiny messages are mostly <b>header</b>: only ' + (eff * 100).toFixed(0) + '% of the bytes are your data. Batch small writes.'
          : frames > 1
            ? 'Data larger than ' + mss + ' B is <b>split into ' + frames + ' frames</b>, and every frame repeats all the headers.'
            : 'Each layer adds its own header: application data → TCP <b>segment</b> → IP <b>packet</b> → Ethernet <b>frame</b>.');
      });
    }
  };

  /* ======================= Subnetting calculator ======================= */
  LABS['ip-subnetting'] = {
    title: 'Slide the prefix and watch the network / host split',
    goal: 'Type any IPv4 address and drag the /prefix. Blue bits name the network, amber bits number the hosts.',
    h: 300,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var wrap = document.createElement('label'); wrap.className = 'lab-f';
      wrap.innerHTML = '<span class="lab-l"><span>IPv4 address</span></span><input class="lb-in" value="192.168.1.130" spellcheck="false" inputmode="decimal" aria-label="IPv4 address">';
      L.panel.appendChild(wrap);
      var inp = wrap.querySelector('input');
      inp.addEventListener('input', L.update);
      var pre = L.slider({ label: 'Prefix length', min: 8, max: 30, value: 26, fmt: function (v) { return '/' + v; } });
      var oNet = L.out('Network'), oBc = L.out('Broadcast'), oMask = L.out('Netmask'), oHosts = L.out('Usable hosts');
      var ip2s = function (n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); };
      L.on(function () {
        g.innerHTML = '';
        var parts = inp.value.trim().split('.'), ok = parts.length === 4 && parts.every(function (p) { return /^\d{1,3}$/.test(p) && +p <= 255; });
        inp.classList.toggle('lb-bad', !ok);
        if (!ok) { L.say('Enter four numbers 0–255 separated by dots, e.g. <b>10.0.5.20</b>.'); return; }
        var ip = ((+parts[0] << 24) | (+parts[1] << 16) | (+parts[2] << 8) | +parts[3]) >>> 0;
        var p = pre.value, mask = p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
        var net = (ip & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0, hosts = Math.pow(2, 32 - p) - 2;
        var bw = 21, gap = 10, x0 = 400 - (32 * bw + 3 * gap) / 2;
        for (var o = 0; o < 4; o++) {
          var ox = x0 + o * (8 * bw + gap);
          K.T(ox + 4 * bw, 48, parts[o], { a: 'middle', fs: 18, w: 800, mono: 1 });
          for (var b = 0; b < 8; b++) {
            var i = o * 8 + b, bit = (ip >>> (31 - i)) & 1, isNet = i < p;
            K.R(ox + b * bw, 64, bw - 2, 34, { f: isNet ? blue : amber, s: 'none', rx: 4, fo: isNet ? 0.85 : 0.8 });
            K.T(ox + b * bw + (bw - 2) / 2, 87, bit, { a: 'middle', fs: 15, w: 700, mono: 1, c: '#fff' });
            var mb = (mask >>> (31 - i)) & 1;
            K.T(ox + b * bw + (bw - 2) / 2, 124, mb, { a: 'middle', fs: 14, mono: 1, c: mb ? blue : MUTED });
          }
        }
        K.T(x0 - 8, 87, 'IP', { a: 'end', fs: 14, w: 700, c: MUTED });
        K.T(x0 - 8, 124, 'mask', { a: 'end', fs: 14, w: 700, c: MUTED });
        /* the cut */
        var cutX = x0 + p * bw + Math.floor(p / 8) * gap - (p % 8 === 0 ? gap / 2 : 1);
        K.Ln(cutX, 56, cutX, 136, { s: red, sw: 3 });
        K.T(cutX, 156, '/' + p, { a: 'middle', fs: 16, w: 800, c: red });
        K.T(x0, 156, p + ' network bits', { fs: 14, c: blue, w: 700 });
        K.T(x0 + 32 * bw + 3 * gap, 156, (32 - p) + ' host bits', { a: 'end', fs: 14, c: amber, w: 700 });
        /* address range bar */
        K.R(80, 200, 640, 40, { f: 'var(--surface-2)', s: 'var(--line-strong)' });
        var pos = (ip - net) / Math.max(1, bc - net);
        K.R(80, 200, 14, 40, { f: purple, s: 'none', rx: 4 }); K.R(706, 200, 14, 40, { f: purple, s: 'none', rx: 4 });
        K.C(87 + pos * 626, 220, 10, { f: red });
        K.T(80, 266, ip2s(net) + '  (network)', { fs: 14, mono: 1 });
        K.T(720, 266, ip2s(bc) + '  (broadcast)', { a: 'end', fs: 14, mono: 1 });
        K.T(400, 290, 'your host ' + ip2s(ip) + ' is #' + (ip - net) + ' of ' + Math.max(0, hosts).toLocaleString() + ' usable', { a: 'middle', fs: 14, c: MUTED });
        oNet.set('<span class="lb-sm">' + ip2s(net) + '/' + p + '</span>'); oBc.set('<span class="lb-sm">' + ip2s(bc) + '</span>'); oMask.set('<span class="lb-sm">' + ip2s(mask) + '</span>'); oHosts.set(Math.max(0, hosts).toLocaleString());
        var special = ip === net ? ' Careful: this is the <b>network address</b> itself — not usable by a host.' : ip === bc ? ' Careful: this is the <b>broadcast address</b> — not usable by a host.' : '';
        L.say('A /' + p + ' leaves ' + (32 - p) + ' host bits → 2<sup>' + (32 - p) + '</sup> − 2 = <b>' + Math.max(0, hosts).toLocaleString() + '</b> hosts. Each step right halves the subnet.' + special);
      });
    }
  };

  /* ======================= DNS: resolver cache with TTL ======================= */
  LABS['dns'] = {
    title: 'Resolve names and watch the resolver cache',
    goal: 'Look a name up, then look it up again. Advance the clock past the TTL and try once more.',
    h: 320,
    build: function (L) {
      var K = kit(L);
      var NODES = [['You', 80, 230, teal], ['Resolver', 280, 230, blue], ['Root .', 520, 70, purple], ['TLD', 650, 170, purple], ['Authoritative', 560, 280, amber]];
      var LAT = [4, 0, 18, 22, 30];  /* one-way ms from resolver to each server */
      var base = K.G(), pk = K.G(), cacheG = K.G();
      NODES.forEach(function (n, i) {
        if (i > 1) K.Ln(280, 230, n[1], n[2], { s: 'var(--line-strong)', d: '5 5', p: base });
      });
      K.Ln(80, 230, 280, 230, { s: 'var(--line-strong)', p: base });
      NODES.forEach(function (n) {
        K.R(n[1] - 62, n[2] - 22, 124, 44, { f: 'var(--surface)', s: 'none', p: base });
        K.R(n[1] - 62, n[2] - 22, 124, 44, { f: n[3], s: 'none', fo: 0.16, p: base });
        K.R(n[1] - 62, n[2] - 22, 124, 44, { f: 'none', s: n[3], sw: 2, p: base });
        K.T(n[1], n[2] + 6, n[0], { a: 'middle', fs: 15, w: 700, p: base });
      });
      var name = L.select({ label: 'Name to look up', options: [['www.example.com', 'www.example.com'], ['api.example.com', 'api.example.com'], ['shop.test.org', 'shop.test.org']] });
      var ttl = L.slider({ label: 'Record TTL', min: 10, max: 300, step: 10, value: 60, fmt: function (v) { return v + ' s'; } });
      var oRes = L.out('Result'), oMs = L.out('Lookup time'), oClock = L.out('Clock'), oHit = L.out('Cache hits');
      var cache = {}, clock = 0, hits = 0, misses = 0, anim = null;
      var addrs = { 'www.example.com': '93.184.215.14', 'api.example.com': '93.184.215.30', 'shop.test.org': '203.0.113.7' };
      function drawCache() {
        cacheG.innerHTML = '';
        K.T(30, 34, 'Resolver cache', { fs: 15, w: 800, p: cacheG });
        var y = 58, any = false;
        Object.keys(cache).forEach(function (k) {
          var left = cache[k].exp - clock;
          if (left <= 0) return; any = true;
          K.T(30, y, k + '  →  TTL ' + left + ' s', { fs: 14, mono: 1, c: teal, p: cacheG }); y += 22;
        });
        if (!any) K.T(30, y, '(empty)', { fs: 14, c: MUTED, p: cacheG });
        oClock.set('t = ' + clock + ' s');
      }
      function hop(path, done) {
        /* path: list of node indices; animate a packet along consecutive pairs */
        var segs = []; for (var i = 0; i < path.length - 1; i++) segs.push([path[i], path[i + 1]]);
        var dot = K.C(0, 0, 10, { f: red, p: pk }), k = 0, t = 0;
        anim = function (dt) {
          if (k >= segs.length) { dot.remove(); anim = null; done(); return; }
          t += dt * 3.2;
          var a = NODES[segs[k][0]], b = NODES[segs[k][1]], u = Math.min(1, t);
          dot.setAttribute('cx', a[1] + (b[1] - a[1]) * u); dot.setAttribute('cy', a[2] + (b[2] - a[2]) * u);
          if (t >= 1) { t = 0; k++; }
        };
      }
      L.loop(function (dt) { if (anim) anim(dt); });
      function lookup() {
        if (anim) return;
        var n = name.value, c = cache[n], hit = c && c.exp > clock;
        if (hit) {
          hits++;
          hop([0, 1, 0], function () {
            oRes.set('<span class="lb-sm">' + addrs[n] + '</span>'); oMs.set((LAT[0] * 2) + ' ms', 'good'); oHit.set(hits + ' / ' + (hits + misses));
            L.say('<b>Cache hit</b>: the resolver answered from memory in ' + LAT[0] * 2 + ' ms — no root, TLD or authoritative server was asked.');
          });
        } else {
          misses++;
          var ms = LAT[0] * 2 + 2 * (LAT[2] + LAT[3] + LAT[4]);
          hop([0, 1, 2, 1, 3, 1, 4, 1, 0], function () {
            cache[n] = { exp: clock + ttl.value };
            oRes.set('<span class="lb-sm">' + addrs[n] + '</span>'); oMs.set(ms + ' ms', 'warn'); oHit.set(hits + ' / ' + (hits + misses));
            drawCache();
            L.say('<b>Cache miss</b>: root → TLD → authoritative took ' + ms + ' ms. The answer is now cached for <b>' + ttl.value + ' s</b>.');
          });
        }
      }
      L.button('Look it up', lookup, { primary: true });
      L.button('Clock +30 s', function () { clock += 30; drawCache(); L.say('Time passes… records whose TTL ran out are dropped from the cache.'); });
      L.button('Flush cache', function () { cache = {}; drawCache(); });
      L.on(function () { drawCache(); });
      L.say('Press <b>Look it up</b>. The first lookup walks the whole hierarchy; repeats are served from cache until the TTL expires.');
    }
  };

  /* ======================= TCP reliability: loss + window ======================= */
  LABS['tcp-handshake'] = {
    title: 'Send 20 segments over a lossy link',
    goal: 'Raise the loss rate and the window size. Each row is one round trip; red cells are lost and must be resent.',
    h: 350,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var loss = L.slider({ label: 'Packet loss', min: 0, max: 40, value: 10, fmt: function (v) { return v + '%'; } });
      var win = L.slider({ label: 'Window (segments in flight)', min: 1, max: 20, value: 5 });
      var seed = 7;
      L.button('New random run', function () { seed++; L.update(); });
      var oRtt = L.out('Round trips'), oTx = L.out('Transmissions'), oRe = L.out('Retransmits'), oEff = L.out('Goodput');
      L.on(function () {
        g.innerHTML = '';
        var rnd = L.rand(seed), N = 20, acked = [], rows = [];
        for (var i = 0; i < N; i++) acked.push(false);
        var guard = 0;
        while (acked.indexOf(false) !== -1 && guard++ < 60) {
          /* selective repeat: send the first W unacked segments this round */
          var row = [], sent = 0;
          for (var s = 0; s < N && sent < win.value; s++) {
            if (acked[s]) continue;
            var lost = rnd() * 100 < loss.value;
            row.push([s, lost]); sent++;
            if (!lost) acked[s] = true;
          }
          rows.push(row);
        }
        var tx = rows.reduce(function (a, r) { return a + r.length; }, 0);
        var R = rows.length, top = 52, rh = Math.min(30, 270 / R), cw = 32, x0 = 110;
        for (var s2 = 0; s2 < N; s2++) K.T(x0 + s2 * cw + cw / 2, 40, s2 + 1, { a: 'middle', fs: 14, c: MUTED, mono: 1 });
        K.T(20, 40, 'segment →', { fs: 14, c: MUTED });
        rows.forEach(function (row, r) {
          var y = top + r * rh;
          if (rh >= 16 || r % 2 === 0) K.T(96, y + rh / 2 + 5, 'RTT ' + (r + 1), { a: 'end', fs: Math.min(14, Math.max(14, rh * 0.6)), c: MUTED });
          row.forEach(function (c) {
            K.R(x0 + c[0] * cw + 2, y + 2, cw - 4, rh - 4, { f: c[1] ? red : blue, s: 'none', rx: 4, fo: c[1] ? 0.95 : 0.75 });
          });
        });
        oRtt.set(R, R <= Math.ceil(N / win.value) ? 'good' : 'warn'); oTx.set(tx); oRe.set(tx - N, tx > N ? 'bad' : 'good');
        oEff.set((N / tx * 100).toFixed(0) + '%');
        var ideal = Math.ceil(N / win.value);
        L.say(win.value === 1
          ? 'Window 1 is <b>stop-and-wait</b>: one segment per round trip, so 20 segments need at least 20 RTTs.'
          : 'With ' + win.value + ' segments in flight the ideal is ' + ideal + ' RTTs; loss pushed it to <b>' + R + '</b>. Lost segments are <b>retransmitted</b> until ACKed — TCP never gives up on data.');
      });
    }
  };

  /* ======================= Routing: Dijkstra with breakable links ======================= */
  LABS['routing'] = {
    title: 'Break links and watch the shortest path re-route',
    goal: 'Click a link to change its cost (1 → 5 → 10 → down). Pick a source and destination.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var N = [['A', 90, 170], ['B', 260, 70], ['C', 260, 270], ['D', 470, 70], ['E', 470, 270], ['F', 680, 170]];
      var E = [[0, 1, 1], [0, 2, 5], [1, 2, 1], [1, 3, 5], [2, 4, 1], [3, 4, 1], [3, 5, 1], [4, 5, 10], [1, 4, 10]];
      var CYC = [1, 5, 10, 0];
      var src = L.select({ label: 'From', options: N.map(function (n, i) { return [i, n[0]]; }), value: 0 });
      var dst = L.select({ label: 'To', options: N.map(function (n, i) { return [i, n[0]]; }), value: 5 });
      var oCost = L.out('Path cost'), oPath = L.out('Path'), oHop = L.out('Next hop'), oUp = L.out('Links up');
      var eg = K.G(), ng = K.G();
      /* keyboard path: choose a link and cycle its cost from the panel */
      var lPick = L.select({ label: 'Link', options: E.map(function (e, i) { return [i, N[e[0]][0] + '–' + N[e[1]][0]]; }), value: 0 });
      L.button('Change link cost', function () { var e = E[+lPick.value]; e[2] = CYC[(CYC.indexOf(e[2]) + 1) % CYC.length]; L.update(); });
      L.button('Restore all', function () { E.forEach(function (e, i) { e[2] = [1, 5, 1, 5, 1, 1, 1, 10, 10][i]; }); L.update(); });
      function dijkstra(s) {
        var dist = N.map(function () { return Infinity; }), prev = N.map(function () { return -1; }), done = [];
        dist[s] = 0;
        for (;;) {
          var u = -1;
          for (var i = 0; i < N.length; i++) if (done.indexOf(i) === -1 && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
          if (u < 0) break;
          done.push(u);
          E.forEach(function (e) {
            if (!e[2]) return;
            var v = e[0] === u ? e[1] : e[1] === u ? e[0] : -1;
            if (v >= 0 && dist[u] + e[2] < dist[v]) { dist[v] = dist[u] + e[2]; prev[v] = u; }
          });
        }
        return { dist: dist, prev: prev };
      }
      L.on(function () {
        eg.innerHTML = ''; ng.innerHTML = '';
        var s = +src.value, d = +dst.value, r = dijkstra(s), path = [];
        if (r.dist[d] < Infinity) for (var v = d; v !== -1; v = r.prev[v]) path.unshift(v);
        var onPath = function (e) { for (var i = 0; i < path.length - 1; i++) if ((path[i] === e[0] && path[i + 1] === e[1]) || (path[i] === e[1] && path[i + 1] === e[0])) return true; return false; };
        E.forEach(function (e) {
          var a = N[e[0]], b = N[e[1]], hot = onPath(e);
          var ln = K.Ln(a[1], a[2], b[1], b[2], { s: !e[2] ? red : hot ? teal : 'var(--line-strong)', sw: hot ? 6 : 3, d: e[2] ? '' : '6 6', p: eg });
          var hit = K.Ln(a[1], a[2], b[1], b[2], { s: 'transparent', sw: 26, p: eg });
          hit.style.cursor = 'pointer'; void ln;
          hit.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); e[2] = CYC[(CYC.indexOf(e[2]) + 1) % CYC.length]; L.update(); });
          var mx = (a[1] + b[1]) / 2, my = (a[2] + b[2]) / 2;
          K.R(mx - 18, my - 13, 36, 26, { f: 'var(--surface)', s: !e[2] ? red : hot ? teal : 'var(--line-strong)', rx: 13, p: eg });
          var t = K.T(mx, my + 5, e[2] ? e[2] : '✕', { a: 'middle', fs: 14, w: 800, c: !e[2] ? red : 'var(--text)', p: eg });
          t.style.pointerEvents = 'none';
        });
        N.forEach(function (n, i) {
          var role = i === s ? blue : i === d ? amber : path.indexOf(i) !== -1 ? teal : '#8A7A70';
          K.C(n[1], n[2], 24, { f: role, p: ng });
          K.T(n[1], n[2] + 6, n[0], { a: 'middle', fs: 17, w: 800, c: '#fff', p: ng });
        });
        var up = E.filter(function (e) { return e[2]; }).length;
        oUp.set(up + ' / ' + E.length);
        if (!path.length) { oCost.set('∞', 'bad'); oPath.set('none'); oHop.set('–'); L.say('No route: the network is <b>partitioned</b>. Restore a link to reconnect ' + N[d][0] + '.'); return; }
        oCost.set(r.dist[d], 'good'); oPath.set('<span class="lb-sm">' + path.map(function (i) { return N[i][0]; }).join('→') + '</span>'); oHop.set(path.length > 1 ? N[path[1]][0] : '–');
        L.say('Routers pick the <b>lowest total cost</b>, not the fewest hops. ' + N[s][0] + ' forwards to <b>' + (path.length > 1 ? N[path[1]][0] : N[s][0]) + '</b>; when a link breaks, routing recomputes and traffic flows around it.');
      });
    }
  };

  /* ======================= TCP congestion control ======================= */
  LABS['tcp-congestion'] = {
    title: 'Drop packets and watch the congestion window react',
    goal: 'Click on the chart to place (or remove) a loss at that round trip. Compare Tahoe and Reno.',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var alg = L.select({ label: 'Algorithm', options: [['reno', 'Reno (halve)'], ['tahoe', 'Tahoe (restart)']], value: 'reno' });
      var ss0 = L.slider({ label: 'Initial ssthresh', min: 4, max: 64, step: 2, value: 32 });
      var cap = L.slider({ label: 'Link capacity (auto loss)', min: 0, max: 80, value: 0, fmt: function (v) { return v ? v + ' seg' : 'off'; } });
      var oAvg = L.out('Avg cwnd'), oSent = L.out('Segments sent'), oLoss = L.out('Loss events'), oSs = L.out('Final ssthresh');
      var losses = [9];
      var RT = 40, x0 = 60, x1 = 770, y0 = 300, y1 = 40, YMAX = 80;
      var X = function (i) { return x0 + i / RT * (x1 - x0); }, Y = function (v) { return y0 - Math.min(v, YMAX) / YMAX * (y0 - y1); };
      L.click(function (x) {
        var r = Math.round((x - x0) / (x1 - x0) * RT);
        if (r < 1 || r >= RT) return;
        var k = losses.indexOf(r); if (k === -1) losses.push(r); else losses.splice(k, 1);
        L.update();
      });
      var lossAt = L.slider({ label: 'Loss at round', min: 1, max: RT - 1, value: 20 });
      L.button('Add / remove loss', function () { var r = lossAt.value, k = losses.indexOf(r); if (k === -1) losses.push(r); else losses.splice(k, 1); L.update(); });
      L.button('Clear losses', function () { losses = []; L.update(); });
      L.on(function () {
        g.innerHTML = '';
        var cw = 1, ss = ss0.value, pts = [], lossAt = [], sent = 0;
        for (var i = 0; i <= RT; i++) {
          pts.push([i, cw]); sent += cw;
          var lost = losses.indexOf(i) !== -1 || (cap.value && cw > cap.value);
          if (lost) {
            lossAt.push([i, cw]);
            ss = Math.max(2, Math.floor(cw / 2));
            cw = alg.value === 'reno' ? ss : 1;
          } else cw = cw < ss ? cw * 2 : cw + 1;
        }
        for (var gy = 0; gy <= YMAX; gy += 20) { K.Ln(x0, Y(gy), x1, Y(gy), { s: 'var(--line)', sw: 1 }); K.T(x0 - 8, Y(gy) + 5, gy, { a: 'end', fs: 14, c: MUTED }); }
        for (var gx = 0; gx <= RT; gx += 10) K.T(X(gx), y0 + 22, gx, { a: 'middle', fs: 14, c: MUTED });
        K.T(X(35), y0 + 22, 'RTT →', { a: 'middle', fs: 14, c: MUTED });
        K.T(x0, 26, 'cwnd (segments)', { fs: 14, c: MUTED, w: 700 });
        if (cap.value) { K.Ln(x0, Y(cap.value), x1, Y(cap.value), { s: amber, sw: 2, d: '8 6' }); K.T(x1, Y(cap.value) - 8, 'capacity', { a: 'end', fs: 14, c: amber, w: 700 }); }
        K.Ln(x0, Y(ss0.value), x1, Y(ss0.value), { s: purple, sw: 1.5, d: '4 6', op: 0.7 });
        K.T(x0 + 8, Y(ss0.value) - 8, 'initial ssthresh', { fs: 14, c: purple });
        var d = '';
        pts.forEach(function (p, k) { d += (k ? ' H ' + X(p[0]).toFixed(1) + ' V ' : 'M ' + X(p[0]).toFixed(1) + ' ') + Y(p[1]).toFixed(1); });
        K.P(d, { s: blue, sw: 3 });
        lossAt.forEach(function (p) { K.C(X(p[0]), Y(p[1]), 9, { f: red }); });
        var avg = pts.reduce(function (s, p) { return s + p[1]; }, 0) / pts.length;
        oAvg.set(avg.toFixed(1)); oSent.set(sent.toLocaleString()); oLoss.set(lossAt.length, lossAt.length ? 'bad' : 'good'); oSs.set(ss);
        L.say(!lossAt.length
          ? '<b>Slow start</b> doubles cwnd every RTT until ssthresh, then <b>congestion avoidance</b> adds 1 per RTT. Click the chart to drop a packet.'
          : alg.value === 'reno'
            ? 'Reno <b>halves</b> cwnd on each loss and keeps climbing linearly — the classic saw-tooth. Average window ' + avg.toFixed(1) + '.'
            : 'Tahoe falls back to <b>cwnd = 1</b> and slow-starts again on every loss — average only ' + avg.toFixed(1) + '. Switch to Reno to compare.');
      });
    }
  };

  /* ======================= HTTP/1.1 vs HTTP/2 vs HTTP/3 ======================= */
  LABS['http2-http3'] = {
    title: 'Load a page over HTTP/1.1, HTTP/2 and HTTP/3',
    goal: 'Change the number of files, the round-trip time and the packet loss. Watch which protocol wins.',
    h: 310,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var nRes = L.slider({ label: 'Files on the page', min: 1, max: 80, value: 30 });
      var rtt = L.slider({ label: 'Round-trip time', min: 10, max: 300, step: 10, value: 80, fmt: function (v) { return v + ' ms'; } });
      var loss = L.slider({ label: 'Packet loss', min: 0, max: 5, step: 0.5, value: 1, fmt: function (v) { return v + '%'; } });
      var oW = L.out('Fastest'), o1 = L.out('HTTP/1.1'), o2 = L.out('HTTP/2'), o3 = L.out('HTTP/3');
      K.T(400, 300, 'Simple model: 10 packets per file, 6 connections for HTTP/1.1, each lost packet costs one RTT to recover.', { a: 'middle', fs: 14, c: MUTED, p: L.stage });
      L.on(function () {
        g.innerHTML = '';
        var n = nRes.value, R = rtt.value, p = loss.value / 100, PK = 10;
        /* expected stalls: HTTP/1.1 & HTTP/3 only stall one connection/stream; HTTP/2 stalls everything (TCP head-of-line) */
        var h1 = { hs: 2 * R, req: Math.ceil(n / 6) * R, stall: (Math.ceil(n / 6) * PK * p) * R };
        var h2 = { hs: 2 * R, req: R + n * 2, stall: n * PK * p * R };
        var h3 = { hs: R, req: R + n * 2, stall: (1 - Math.pow(1 - p, PK)) * R };
        var rows = [['HTTP/1.1', h1, 'TCP+TLS ×6, 6 at a time'], ['HTTP/2', h2, 'one TCP, multiplexed'], ['HTTP/3', h3, 'QUIC over UDP, 1-RTT']];
        var tot = rows.map(function (r) { return r[1].hs + r[1].req + r[1].stall; }), mx = Math.max.apply(null, tot);
        var x0 = 130, W = 560;
        rows.forEach(function (r, i) {
          var y = 30 + i * 72, x = x0;
          K.T(x0 - 14, y + 26, r[0], { a: 'end', fs: 16, w: 800 });
          [[r[1].hs, purple], [r[1].req, blue], [r[1].stall, red]].forEach(function (s) {
            var w = s[0] / mx * W; K.R(x, y + 6, w, 32, { f: s[1], s: 'none', rx: 4, fo: 0.85 }); x += w;
          });
          K.T(x + 8, y + 28, Math.round(tot[i]) + ' ms', { fs: 15, w: 800 });
          K.T(x0, y + 58, r[2], { fs: 14, c: MUTED });
        });
        [['handshake', purple], ['requests', blue], ['loss stalls', red]].forEach(function (l, i) {
          K.R(x0 + i * 160, 256, 14, 14, { f: l[1], s: 'none', rx: 3 }); K.T(x0 + 20 + i * 160, 268, l[0], { fs: 14 });
        });
        var best = tot.indexOf(Math.min.apply(null, tot));
        oW.set(rows[best][0], 'good');
        [o1, o2, o3].forEach(function (o, i) { o.set(Math.round(tot[i]) + ' ms', i === best ? 'good' : ''); });
        L.say(tot[1] > tot[0]
          ? 'With ' + loss.value + '% loss, HTTP/2 loses to HTTP/1.1: one lost packet <b>blocks every stream</b> on its single TCP connection (head-of-line blocking). QUIC fixes that.'
          : 'HTTP/2 <b>multiplexes</b> all ' + n + ' files on one connection; HTTP/3 also saves a handshake RTT and keeps a loss from blocking other streams.');
      });
    }
  };

  /* ======================= NAT: port translation table ======================= */
  LABS['nat'] = {
    title: 'Open connections through a NAT router',
    goal: 'Start connections from the laptops, then send an unsolicited packet from the internet. Add a port-forward and try again.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var HOSTS = [['Laptop A', '192.168.1.10'], ['Laptop B', '192.168.1.11'], ['Server', '192.168.1.20']];
      var table = [], next = 40001, fwd = L.check({ label: 'Port-forward 8080 → Server:80', value: false }), last = null;
      var oMap = L.out('NAT entries'), oPub = L.out('Public IP'), oIn = L.out('Inbound 8080'), oFree = L.out('Ports used');
      HOSTS.slice(0, 2).forEach(function (h, i) {
        L.button(h[0] + ' → web', function () {
          var sp = 50000 + Math.floor(Math.random() * 9000);
          table.push({ h: i, ip: h[1], sp: sp, pub: next++ }); if (table.length > 6) table.shift();
          last = 'out'; L.update();
        });
      });
      L.button('Internet → :8080', function () { last = 'in'; L.update(); }, { primary: true });
      L.button('Clear', function () { table = []; last = null; L.update(); });
      L.on(function () {
        g.innerHTML = '';
        K.R(20, 30, 220, 270, { f: teal, s: teal, fo: 0.07 }); K.T(130, 54, 'Private LAN', { a: 'middle', fs: 15, w: 800, c: teal });
        HOSTS.forEach(function (h, i) { K.R(40, 72 + i * 72, 180, 54, {}); K.T(130, 95 + i * 72, h[0], { a: 'middle', fs: 15, w: 700 }); K.T(130, 116 + i * 72, h[1], { a: 'middle', fs: 14, mono: 1, c: MUTED }); });
        K.R(300, 120, 140, 80, { f: amber, s: amber, fo: 0.15 }); K.T(370, 152, 'NAT router', { a: 'middle', fs: 15, w: 800 }); K.T(370, 176, '203.0.113.5', { a: 'middle', fs: 14, mono: 1 });
        K.R(640, 120, 140, 80, { f: purple, s: purple, fo: 0.12 }); K.T(710, 166, 'Internet', { a: 'middle', fs: 15, w: 800 });
        K.Ln(220, 160, 300, 160, {}); K.Ln(440, 160, 640, 160, {});
        K.T(450, 228, 'Translation table', { fs: 14, w: 800 });
        K.T(450, 250, 'inside            → public port', { fs: 14, mono: 1, c: MUTED });
        table.slice(-2).forEach(function (t, i) { K.T(450, 272 + i * 20, t.ip.slice(-2) + ':' + t.sp + '  →  :' + t.pub, { fs: 14, mono: 1, c: blue }); });
        if (table.length > 2) K.T(450, 34, '+' + (table.length - 2) + ' older entries', { fs: 14, c: MUTED });
        var inOk = fwd.value;
        if (last === 'in') {
          K.Ln(640, 140, 440, 140, { s: inOk ? green : red, sw: 4, d: '8 5' });
          K.T(540, 130, inOk ? 'forwarded → Server:80' : 'dropped: no mapping', { a: 'middle', fs: 14, w: 800, c: inOk ? green : red });
        }
        oMap.set(table.length + (fwd.value ? 1 : 0)); oPub.set('<span class="lb-sm">203.0.113.5</span>'); if (last === 'in') oIn.set(inOk ? 'forwarded' : 'dropped', inOk ? 'good' : 'bad'); else oIn.set('–'); oFree.set(table.length + ' / 64k');
        L.say(last === 'in'
          ? (inOk ? 'A <b>static port-forward</b> lets the outside reach the server: 203.0.113.5:8080 → 192.168.1.20:80.' : 'Inbound packets with <b>no table entry</b> are dropped — NAT works as an accidental firewall.')
          : table.length ? 'Many private hosts share <b>one public IP</b>: the router rewrites each source port and remembers the mapping to route replies back.' : 'Start a connection from a laptop to see the router create a mapping.');
      });
    }
  };

  /* ======================= HTTP: build a request, read the response ======================= */
  LABS['http'] = {
    title: 'Send an HTTP request and read the reply',
    goal: 'Pick a method and a path, add the session cookie, switch HTTPS and keep-alive. The raw text, status code and page-load time are worked out live.',
    h: 350,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var col = { blue: L.color('blue'), amber: L.color('amber'), purple: L.color('purple'), green: L.color('green'), red: L.color('red'), teal: L.color('teal') };
      var method = L.select({ label: 'Method', options: [['GET', 'GET'], ['POST', 'POST'], ['HEAD', 'HEAD']], value: 'GET' });
      var path = L.select({ label: 'Path', options: [['/', '/'], ['/a.css', '/a.css'], ['/account', '/account'], ['/login', '/login']], value: '/' });
      var cookie = L.check({ label: 'Send Cookie: sid=a1b2', value: false });
      var https = L.check({ label: 'HTTPS (TLS 1.3)', value: false });
      var keep = L.check({ label: 'Keep-alive (reuse the connection)', value: true });
      var files = L.slider({ label: 'Requests for the page', min: 1, max: 30, value: 8 });
      var rtt = L.slider({ label: 'Round-trip time', min: 10, max: 300, step: 10, value: 80, fmt: function (v) { return v + ' ms'; } });
      var oS = L.out('Status'), oB = L.out('Bytes up / down'), oT = L.out('Page load'), oC = L.out('Connections');
      var bytes = function (s) { return new TextEncoder().encode(s).length; };
      var REASON = { 200: 'OK', 302: 'Found', 404: 'Not Found', 405: 'Method Not Allowed' };
      function serve(m, p, ck) {
        /* a tiny server: returns [status, headers[], body] */
        if (p === '/a.css') return [404, ['Content-Type: text/plain'], 'Not Found'];
        if (p === '/') {
          if (m === 'POST') return [405, ['Allow: GET, HEAD'], ''];
          return [200, ['Content-Type: text/html'], '<!doctype html><h1>Welcome</h1>'];
        }
        if (p === '/account') {
          if (!ck) return [302, ['Location: /login'], ''];
          return [200, ['Content-Type: text/html', 'Cache-Control: private'], '<h1>Hi Ana</h1>'];
        }
        if (m === 'POST') return [200, ['Content-Type: text/html', 'Set-Cookie: sid=a1b2; HttpOnly'], '<p>Logged in</p>'];
        return [200, ['Content-Type: text/html'], '<form method=post>…</form>'];
      }
      L.on(function () {
        g.innerHTML = '';
        var m = method.value, p = path.value, ck = cookie.value;
        var reqBody = m === 'POST' ? 'user=ana&pw=•••' : '';
        var req = [m + ' ' + p + ' HTTP/1.1', 'Host: example.com', 'User-Agent: curl/8.5.0'];
        if (ck) req.push('Cookie: sid=a1b2');
        if (reqBody) req.push('Content-Length: ' + bytes(reqBody));
        req.push('');
        if (reqBody) req.push(reqBody);
        var r = serve(m, p, ck), status = r[0], body = m === 'HEAD' ? '' : r[2];
        var res = ['HTTP/1.1 ' + status + ' ' + REASON[status]].concat(r[1]);
        res.push('Content-Length: ' + bytes(r[2]));
        res.push('');
        if (body) res.push(body);
        var reqText = req.join('\r\n') + (reqBody ? '' : '\r\n'), resText = res.join('\r\n');
        /* panels */
        K.R(16, 14, 376, 196, { f: col.blue, fo: 0.06, s: col.blue });
        K.R(408, 14, 376, 196, { f: status < 300 ? col.green : status < 400 ? col.amber : col.red, fo: 0.06, s: status < 300 ? col.green : status < 400 ? col.amber : col.red });
        K.T(30, 38, '> request · ' + bytes(reqText) + ' bytes', { fs: 14, w: 800, c: col.blue });
        K.T(422, 38, '< response · ' + bytes(resText) + ' bytes', { fs: 14, w: 800, c: status < 300 ? col.green : status < 400 ? col.amber : col.red });
        var cut = function (s) { return s.length > 40 ? s.slice(0, 39) + '…' : s; };
        req.slice(0, 7).forEach(function (s, i) { K.T(30, 64 + i * 21, s === '' ? '⏎ (blank line ends headers)' : cut(s), { fs: 14, mono: 1, c: s === '' ? 'var(--muted)' : i === 0 ? 'var(--text)' : 'var(--text)', w: i === 0 ? 800 : 400 }); });
        res.slice(0, 7).forEach(function (s, i) { K.T(422, 64 + i * 21, s === '' ? '⏎ (blank line)' : cut(s), { fs: 14, mono: 1, c: s === '' ? 'var(--muted)' : 'var(--text)', w: i === 0 ? 800 : 400 }); });
        if (m === 'HEAD') K.T(422, 200, 'HEAD: same headers, body not sent', { fs: 14, c: 'var(--muted)' });
        /* timing: TCP 1 RTT (+1 RTT TLS 1.3) per connection, 1 RTT per request, one request at a time per connection */
        var n = files.value, R = rtt.value, conns = keep.value ? 1 : n, hs = (1 + (https.value ? 1 : 0)) * R;
        var total = conns * hs + n * R;
        var alt = (keep.value ? n : 1) * hs + n * R;
        var y0 = 238, W = 530, x0 = 150, mx = Math.max(total, alt);
        K.T(x0 - 12, y0 + 20, 'this setup', { a: 'end', fs: 14, w: 700 });
        K.R(x0, y0, conns * hs / mx * W, 28, { f: col.purple, s: 'none', rx: 4, fo: 0.85 });
        K.R(x0 + conns * hs / mx * W, y0, n * R / mx * W, 28, { f: col.blue, s: 'none', rx: 4, fo: 0.85 });
        K.T(x0 + total / mx * W + 8, y0 + 20, Math.round(total) + ' ms', { fs: 14, w: 800 });
        K.T(x0 - 12, y0 + 58, keep.value ? 'no keep-alive' : 'keep-alive', { a: 'end', fs: 14, c: 'var(--muted)' });
        K.R(x0, y0 + 40, alt / mx * W, 22, { f: 'var(--line-strong)', s: 'none', rx: 4, fo: 0.6 });
        K.T(x0 + alt / mx * W + 8, y0 + 56, Math.round(alt) + ' ms', { fs: 14, c: 'var(--muted)' });
        [['TCP' + (https.value ? ' + TLS' : '') + ' setup', col.purple], ['request → response', col.blue]].forEach(function (l, i) {
          K.R(x0 + i * 220, 318, 14, 14, { f: l[1], s: 'none', rx: 3 }); K.T(x0 + 20 + i * 220, 330, l[0], { fs: 14 });
        });
        oS.set(status + ' ' + REASON[status], status < 300 ? 'good' : status < 400 ? 'warn' : 'bad');
        oB.set(bytes(reqText) + ' / ' + bytes(resText));
        oT.set(Math.round(total) + ' ms', total <= alt ? 'good' : 'warn');
        oC.set(conns + (https.value ? ' TLS' : ' TCP'));
        L.say(status === 302 ? 'No cookie, so the server answers <b>302 Found</b> with <code>Location: /login</code> — HTTP is stateless, the cookie is how it remembers you.'
          : status === 405 ? '<b>405</b>: the path exists but not for this method — the <code>Allow</code> header lists what is.'
          : status === 404 ? 'The connection worked; the <b>status code</b> says the file is missing. 4xx = client asked for something wrong.'
          : m === 'POST' && p === '/login' ? 'Login succeeded: the response sets <code>Set-Cookie: sid=a1b2</code>. Turn on the cookie and open <b>/account</b>.'
          : !keep.value ? 'Without keep-alive every request pays a fresh ' + (https.value ? 'TCP + TLS' : 'TCP') + ' handshake: ' + n + ' connections, ' + Math.round(total - alt) + ' ms wasted.'
          : https.value ? 'HTTPS adds <b>one round trip</b> per connection (TLS 1.3) — keep-alive pays it only once.'
          : 'Plain text over TCP: a request line, headers, a blank line, then the body. Status <b>' + status + '</b> = ' + REASON[status] + '.');
      });
    }
  };
})();
