/* Design Patterns track — real-world lessons (level 'pro'): a plugin system, retry + circuit breaker,
 * an event bus, and when patterns hurt. Stage is 800 x 450 px. Step `line` numbers are 0-indexed
 * lines of `code`. Every value on stage is computed from the fixed data below, with a check that throws
 * if it drifts, and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Every element id and CSS class is prefixed dpt-p- (see realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var P = 'dpt-p-';
  var pre = function (s) { return String(s).trim().split(/\s+/).map(function (t) { return P + t; }).join(' '); };
  var IT = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var idq = function (id) { return ' id="' + P + id + '"'; };
  var wire = function (id, d, o) { return LL.wire(P + id, d, o); };
  /* the player API with every id prefixed */
  var wrap = function (a) {
    var w = {};
    ['show', 'hide', 'add', 'rm', 'css', 'move', 'text', 'set', 'draw', 'flash'].forEach(function (m) {
      w[m] = function (ids) {
        var args = [].slice.call(arguments);
        args[0] = Array.isArray(ids) ? ids.map(function (x) { return P + x; }) : pre(ids);
        return a[m].apply(a, args);
      };
    });
    var at = function (t) { return typeof t === 'string' ? P + t : t; };
    w.send = function (f, t, label, cls) { a.send(at(f), at(t), label, cls); };
    w.later = function (ms, fn) { a.later(ms, fn); };
    return w;
  };
  var step = function (line, say, fn, wait) {
    return { line: line, say: say, run: function (a) { fn(wrap(a)); }, wait: wait };
  };
  var moral = function (id, text) { return IT(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, list) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };

  var S = [];

  /* ======================= 1. A plugin system ======================= */
  /* Tallyho (a fictional reporting app). Jars found on the classpath at startup, in load order. */
  var PL_JARS = [
    { file: 'core.jar', keys: ['csv', 'json', 'pdf'] },
    { file: 'finance.jar', keys: ['xlsx'] },
    { file: 'legacy.jar', keys: ['csv'] }
  ];
  var PL_WHO = ['by the core team', 'by the Finance team', 'an old Ops script'];
  var PL_CLS = { csv: 'CsvExporter', json: 'JsonExporter', pdf: 'PdfExporter', xlsx: 'XlsxExporter' };
  var PL_MAP = {}, PL_DUP = [];
  PL_JARS.forEach(function (j, ji) {
    j.keys.forEach(function (k) {
      if (PL_MAP[k] !== undefined) PL_DUP.push({ jar: ji, key: k }); else PL_MAP[k] = ji;
    });
  });
  var PL_KEYS = Object.keys(PL_MAP).sort();             /* TreeMap order */
  var PL_OK = 'xlsx', PL_BAD = 'docx';
  var PL_ERR = PL_BAD + ' not in [' + PL_KEYS.join(', ') + ']';
  var PL_REQS = 5, PL_RETEST = 40;                      /* format requests per year, minutes of retest per core release */
  var PL_SW_MIN = PL_REQS * PL_RETEST;
  if (PL_KEYS.join() !== 'csv,json,pdf,xlsx' || PL_DUP.length !== 1 || PL_DUP[0].jar !== 2 || PL_DUP[0].key !== 'csv' ||
      PL_MAP[PL_OK] !== 1 || PL_MAP[PL_BAD] !== undefined || PL_SW_MIN !== 200) throw new Error('pt-plugin-system: data');
  var plRows = function (ji) {
    return PL_KEYS.map(function (k, r) { return PL_MAP[k] === ji ? r : -1; }).filter(function (r) { return r >= 0; });
  };
  var PL_DUPROW = PL_KEYS.indexOf(PL_DUP[0].key), PL_OKROW = PL_KEYS.indexOf(PL_OK);

  S.push({
    level: 'pro', id: 'pt-plugin-system', title: 'A Plugin System', pillar: 'Extensibility', file: 'Exporters.java',
    tag: 'Let other teams add features as <b>plugins</b>: a small interface plus a registry, so the core never changes.',
    code: [
      'interface Exporter {',
      '    String key();          // "csv"',
      '    byte[] export(Report r);',
      '}',
      'class Registry {',
      '    private final Map<String, Exporter>',
      '        map = new TreeMap<>();',
      '    void add(Exporter e) {',
      '        var old = map.putIfAbsent(',
      '            e.key(), e);',
      '        if (old != null) throw new',
      '            IllegalStateException(',
      '                "duplicate " + e.key());',
      '    }',
      '    Exporter get(String key) {',
      '        var e = map.get(key);',
      '        if (e != null) return e;',
      '        throw new IllegalArgumentException(',
      '          key + " not in " + map.keySet());',
      '    }',
      '}',
      'var reg = new Registry();',
      'ServiceLoader.load(Exporter.class)',
      '    .forEach(reg::add);  // core + jars',
      'reg.get("xlsx").export(report);'
    ].join('\n'),
    html: svg() +
      IT('pl-ifc', 240, 36, '«interface» Exporter · key() · export()', { cls: 'chip purple dpt-p-ifc hidden' }) +
      IT('pl-dir', 16, 40, '<span class="region-l">plugins/ · classpath</span>', { w: 204, h: 262, cls: 'region hidden' }) +
      PL_JARS.map(function (j, k) {
        return IT('pl-j' + k, 30, 70 + k * 74, '<div class="hd">' + j.file + '</div>' +
          '<div class="dpt-p-keys">' + j.keys.join(' · ') + '</div><small class="dpt-p-who">' + PL_WHO[k] + '</small>',
          { w: 176, cls: 'card gray dpt-p-jar hidden' });
      }).join('') +
      IT('pl-reg', 240, 84, '<div class="hd">Registry · TreeMap</div>' +
        PL_KEYS.map(function (k, r) {
          return '<div class="field dpt-p-row hidden"' + idq('pl-k' + r) + '><i>"' + k + '"</i><b>' + PL_CLS[k] + '</b>' +
            '<small>' + PL_JARS[PL_MAP[k]].file + '</small></div>';
        }).join(''), { w: 280, h: 178, cls: 'card blue hidden' }) +
      IT('pl-core', 540, 84, '<div class="hd">ReportService · core</div>' +
        '<div class="field"><i>core edits</i><b class="dpt-p-v"' + idq('pl-ed') + '>0</b></div>' +
        '<div class="field"><i>call</i><b class="dpt-p-v"' + idq('pl-get') + '>–</b></div>' +
        '<div class="field"><i>result</i><b class="dpt-p-v"' + idq('pl-res') + '>–</b></div>', { w: 244, cls: 'card green hidden' }) +
      IT('pl-dup', 240, 276, '✕ legacy.jar: duplicate "csv" · startup stops', { cls: 'badge red hidden' }) +
      IT('pl-err', 240, 276, '✕ ' + PL_ERR, { cls: 'badge red dpt-p-mono hidden' }) +
      IT('pl-dec', 240, 270, '<div class="hd">One year at Tallyho: ' + PL_REQS + ' new format requests</div>' +
        '<div class="dpt-p-cmp red"><i>switch in core</i><span class="dpt-p-bar"><b' + idq('pl-b0') + '></b></span>' +
        '<em>' + PL_REQS + ' core releases · ' + PL_SW_MIN + ' min retest</em></div>' +
        '<div class="dpt-p-cmp green"><i>plugin registry</i><span class="dpt-p-bar"><b' + idq('pl-b1') + '></b></span>' +
        '<em>0 core releases · ' + PL_REQS + ' plugin jars</em></div>', { w: 544, cls: 'card purple hidden' }) +
      moral('pl-moral', 'Plugins: a small interface + a registry, so new features never edit the core'),
    steps: [
      step([0, 1, 2, 3], 'Tallyho, a reporting app, lets other teams add export formats. Each format implements a small <b>plugin API</b>: a key and <code>export()</code>.', function (a) {
        a.show('pl-ifc pl-reg pl-core');
        a.text('pl-ed', '0'); a.text('pl-get', '–'); a.text('pl-res', '–');
      }, 2800),
      step([4, 5, 6, 21], 'The <b>registry</b> is a sorted map from key to exporter. Plugins are jar files on the classpath, found when the app starts.', function (a) {
        a.show('pl-dir');
        PL_JARS.forEach(function (j, k) { a.later(k * 160, function () { a.show('pl-j' + k); }); });
      }, 2600),
      step([22, 23, 7, 8, 9], '<code>ServiceLoader</code> finds every exporter. <b>core.jar</b> adds csv, json and pdf to the registry.', function (a) {
        tone(a, 'pl-j0', 'green'); a.add('pl-j0', 'glow');
        a.send('pl-j0', 'pl-reg', 'add()');
        a.later(600, function () { a.show(ids('pl-k', plRows(0))); a.rm('pl-j0', 'glow'); });
      }, 2600),
      step([7, 8, 9, 23], 'The Finance team ships <b>finance.jar</b> with an xlsx exporter. It joins the registry, and ReportService needs <b>0 edits</b>.', function (a) {
        a.rm('pl-j0', 'glow');
        tone(a, 'pl-j1', 'green'); a.add('pl-j1', 'glow');
        a.send('pl-j1', 'pl-reg', 'add()');
        a.later(600, function () { a.show(ids('pl-k', plRows(1))); a.rm('pl-j1', 'glow'); a.set('pl-ed', '0'); });
      }, 2800),
      step([10, 11, 12], 'An old <b>legacy.jar</b> also claims “csv”. <code>putIfAbsent</code> finds the key taken, so <code>add()</code> throws and startup stops. The clash shows up at deploy, not in a customer’s file.', function (a) {
        a.rm('pl-j1', 'glow');
        tone(a, 'pl-j2', 'red');
        a.send('pl-j2', 'pl-reg', 'add()', 'bad');
        a.later(600, function () {
          a.add('pl-k' + PL_DUPROW, 'red'); a.show('pl-dup'); a.flash('pl-dup', 'shake');
        });
      }, 3200),
      step([24, 14, 15, 16], 'Ops removes legacy.jar and the app starts. A user asks for xlsx: <code>get("xlsx")</code> finds XlsxExporter and the file is made.', function (a) {
        a.hide('pl-dup'); a.add('pl-j2', 'dim'); a.rm('pl-k' + PL_DUPROW, 'red');
        a.set('pl-get', 'get("xlsx")');
        a.send('pl-core', 'pl-reg', 'get("xlsx")');
        a.later(600, function () {
          a.add('pl-k' + PL_OKROW, 'glow');
          a.set('pl-res', 'report.xlsx ✓'); tone(a, 'pl-res', 'green');
        });
      }, 2800),
      step([17, 18], 'Someone asks for docx, which no plugin provides. The error lists the keys that <b>do</b> exist, so the fix is obvious.', function (a) {
        a.rm('pl-k' + PL_OKROW, 'glow');
        a.set('pl-get', 'get("docx")');
        a.send('pl-core', 'pl-reg', 'get("docx")', 'bad');
        a.later(600, function () {
          a.set('pl-res', '✕ exception'); tone(a, 'pl-res', 'red');
          a.show('pl-err'); a.flash('pl-err', 'shake');
        });
      }, 2800),
      step([22, 23], 'Tallyho got ' + PL_REQS + ' format requests in a year. A <code>switch</code> in core would mean ' + PL_REQS + ' core releases and ' + PL_SW_MIN + ' minutes of retesting. With the registry: 0.', function (a) {
        a.rm('pl-k' + PL_OKROW, 'glow');
        a.hide('pl-err'); a.show('pl-dec');
        a.later(300, function () { a.css('pl-b0', 'width', '100%'); a.css('pl-b1', 'width', '0%'); });
      }, 3400),
      step([0, 1, 2, 22, 23], 'The core depends only on the interface. Teams add features by adding jars, and clashes fail fast at startup.', function (a) {
        a.show('pl-moral');
      }, 3600)
    ]
  });

  /* ======================= 2. Retry + circuit breaker ======================= */
  /* Parcelo (a fictional shop) asks a Rates API for shipping prices. t = seconds, up = is the API healthy. */
  var CB = { LIMIT: 3, COOL: 30, TIMEOUT: 1.0, BACKOFF: [0.1, 0.2], OK_LAT: 0.2 };
  CB.TRIES = CB.BACKOFF.length + 1;
  var CB_REQ = [
    { t: 0, up: true }, { t: 10, up: false }, { t: 15, up: false }, { t: 20, up: false },
    { t: 25, up: false }, { t: 35, up: false }, { t: 60, up: true }
  ];
  var CB_FAILWAIT = CB.TRIES * CB.TIMEOUT + CB.BACKOFF.reduce(function (s, b) { return s + b; }, 0);
  var CB_SIM = (function () {
    var state = 'CLOSED', fails = 0, openedAt = 0, calls = 0;
    return CB_REQ.map(function (r) {
      var o = { before: state };
      if (state === 'OPEN') {
        if (r.t - openedAt < CB.COOL) { o.kind = 'fast'; o.wait = 0; o.calls = 0; o.after = state; o.fails = fails; o.total = calls; return o; }
        state = 'HALF_OPEN';
      }
      var probe = state === 'HALF_OPEN';
      if (r.up) {
        o.kind = probe ? 'probe' : 'ok'; o.wait = CB.OK_LAT; o.calls = 1; state = 'CLOSED'; fails = 0;
      } else {
        o.kind = 'fail'; o.wait = CB_FAILWAIT; o.calls = CB.TRIES; fails++;
        if (fails >= CB.LIMIT || state !== 'CLOSED') { state = 'OPEN'; openedAt = r.t + o.wait; }
      }
      calls += o.calls; o.after = state; o.fails = fails; o.total = calls;
      return o;
    });
  })();
  var CB_OUTAGE = CB_REQ.map(function (r, k) { return r.up ? -1 : k; }).filter(function (k) { return k >= 0; });
  var cbSum = function (f) { return CB_OUTAGE.reduce(function (s, k) { return s + f(k); }, 0); };
  var CB_NO = { calls: CB_OUTAGE.length * CB.TRIES, wait: CB_OUTAGE.length * CB_FAILWAIT };
  var CB_YES = { calls: cbSum(function (k) { return CB_SIM[k].calls; }), wait: cbSum(function (k) { return CB_SIM[k].wait; }) };
  if (!near(CB_FAILWAIT, 3.3) || CB_SIM.map(function (s) { return s.kind; }).join() !== 'ok,fail,fail,fail,fast,fast,probe' ||
      CB_SIM[3].after !== 'OPEN' || CB_SIM[6].before !== 'OPEN' || CB_SIM[6].after !== 'CLOSED' ||
      CB_NO.calls !== 15 || !near(CB_NO.wait, 16.5) || CB_YES.calls !== 9 || !near(CB_YES.wait, 9.9)) throw new Error('pt-retry-circuit-breaker: data');

  var CB_NODES = [['CLOSED', 220, 40, 'green'], ['HALF_OPEN', 350, 130, 'amber'], ['OPEN', 480, 40, 'red']];
  var CB_SUB = ['fails 0/' + CB.LIMIT, 'one probe call', 'fail fast'];
  var CB_IX = { CLOSED: 0, HALF_OPEN: 1, OPEN: 2 };
  var CB_OUT = {
    ok: function (s) { return '✓ ' + f1(s.wait) + ' s'; },
    fail: function (s) { return '✕ ' + f1(s.wait) + ' s'; },
    fast: function () { return '⚡ 0 s'; },
    probe: function (s) { return '✓ probe ' + f1(s.wait) + ' s'; }
  };
  var CB_TONE = { ok: 'green', fail: 'red', fast: 'amber', probe: 'green' };
  var CB_TRY = [];
  range(CB.TRIES).forEach(function (k) {
    CB_TRY.push('try ' + (k + 1) + ' ✕');
    if (k < CB.BACKOFF.length) CB_TRY.push('+' + f1(CB.BACKOFF[k]) + ' s');
  });
  var cbNode = function (a, s) {
    range(3).forEach(function (k) { a.rm('cb-n' + k, 'glow'); a.add('cb-n' + k, 'dim'); });
    a.rm('cb-n' + s, 'dim'); a.add('cb-n' + s, 'glow');
  };
  var cbTile = function (a, k) { var s = CB_SIM[k]; a.set('cb-o' + k, CB_OUT[s.kind](s)); tone(a, 'cb-t' + k, CB_TONE[s.kind]); };
  var cbReq = function (a, k) {
    var r = CB_REQ[k];
    a.set('cb-rq', 'r' + (k + 1) + ' · t=' + r.t + ' s');
    a.set('cb-api', r.up ? 'up ✓' : 'down ✕'); tone(a, 'cb-api', r.up ? 'green' : 'red');
    a.set('cb-calls', String(CB_SIM[k].total));
  };
  var cbPrice = function (a, k) {
    var live = CB_SIM[k].kind === 'ok' || CB_SIM[k].kind === 'probe';
    a.set('cb-wt', f1(CB_SIM[k].wait) + ' s');
    a.set('cb-pr', live ? '$7.40 live' : '$5 flat'); tone(a, 'cb-pr', live ? 'green' : 'amber');
  };

  S.push({
    level: 'pro', id: 'pt-retry-circuit-breaker', title: 'Retry & Circuit Breaker', pillar: 'Resilience', file: 'Breaker.java',
    tag: 'Retry a flaky call a few times, but when a service is down, <b>stop calling it</b> for a while and use a fallback.',
    code: [
      'enum State { CLOSED, OPEN, HALF_OPEN }',
      'class Breaker {',
      '    final int LIMIT = 3, COOL_S = 30;',
      '    State state = State.CLOSED;',
      '    int fails; double openedAt;',
      '    <T> T call(Supplier<T> op, T fallback) {',
      '        if (state == State.OPEN) {',
      '            if (now() - openedAt < COOL_S)',
      '                return fallback;   // fast',
      '            state = State.HALF_OPEN;',
      '        }',
      '        try {',
      '            T v = retry(op, 3); // 1 s each',
      '            state = State.CLOSED; fails = 0;',
      '            return v;',
      '        } catch (RuntimeException e) {',
      '            if (++fails >= LIMIT',
      '                || state != State.CLOSED) {',
      '                state = State.OPEN;',
      '                openedAt = now();',
      '            }',
      '            return fallback;   // flat $5',
      '        }',
      '    }',
      '}'
    ].join('\n'),
    html: svg(
      wire('cb-w0', 'M 352 62 L 478 62') +
      wire('cb-w1', 'M 540 88 L 470 128') +
      wire('cb-w2', 'M 360 128 L 296 88')
    ) +
      IT('cb-co', 16, 40, '<div class="hd">Checkout</div>' +
        '<div class="field"><i>req</i><b class="dpt-p-v"' + idq('cb-rq') + '>–</b></div>' +
        '<div class="field"><i>wait</i><b class="dpt-p-v"' + idq('cb-wt') + '>–</b></div>' +
        '<div class="field"><i>price</i><b class="dpt-p-v"' + idq('cb-pr') + '>–</b></div>', { w: 184, cls: 'card blue hidden' }) +
      CB_NODES.map(function (n, k) {
        return IT('cb-n' + k, n[1], n[2], '<b>' + n[0] + '</b><small' + idq('cb-ns' + k) + '>' + CB_SUB[k] + '</small>',
          { w: 130, h: 46, cls: 'dpt-p-node ' + n[3] + ' hidden' });
      }).join('') +
      IT('cb-l0', 365, 36, CB.LIMIT + ' failures', { w: 100, cls: 'dpt-p-wl hidden' }) +
      IT('cb-l1', 520, 112, CB.COOL + ' s later', { w: 100, cls: 'dpt-p-wl dpt-p-left hidden' }) +
      IT('cb-l2', 230, 112, 'probe ok', { w: 100, cls: 'dpt-p-wl dpt-p-right hidden' }) +
      IT('cb-ac', 640, 40, '<div class="hd">Rates API</div>' +
        '<div class="field"><i>now</i><b class="dpt-p-v"' + idq('cb-api') + '>up ✓</b></div>' +
        '<div class="field"><i>calls</i><b class="dpt-p-v"' + idq('cb-calls') + '>0</b></div>', { w: 144, cls: 'card purple hidden' }) +
      IT('cb-retry', 220, 196, '<div class="hd">retry(op, ' + CB.TRIES + ') · timeout ' + f1(CB.TIMEOUT) + ' s · waited ' + f1(CB_FAILWAIT) + ' s</div>' +
        '<div class="row dpt-p-tries">' + CB_TRY.map(function (t, k) {
          return '<span class="chip ' + (k % 2 ? 'gray' : 'red') + ' hidden"' + idq('cb-a' + k) + '>' + t + '</span>';
        }).join('') + '</div>', { w: 440, cls: 'card amber hidden' }) +
      IT('cb-cmp', 220, 180, '<div class="hd">Outage r2–r6 · ' + CB_OUTAGE.length + ' requests</div>' +
        '<div class="dpt-p-cmp red"><i>no breaker</i><span class="dpt-p-bar"><b' + idq('cb-b0') + '></b></span>' +
        '<em>' + CB_NO.calls + ' API calls · ' + f1(CB_NO.wait) + ' s waiting</em></div>' +
        '<div class="dpt-p-cmp green"><i>with breaker</i><span class="dpt-p-bar"><b' + idq('cb-b1') + '></b></span>' +
        '<em>' + CB_YES.calls + ' API calls · ' + f1(CB_YES.wait) + ' s waiting</em></div>', { w: 564, cls: 'card purple hidden' }) +
      CB_REQ.map(function (r, k) {
        return IT('cb-t' + k, 16 + k * 112, 298, '<b>r' + (k + 1) + '</b><small>t=' + r.t + ' s</small>' +
          '<i' + idq('cb-o' + k) + '>–</i>', { w: 104, h: 62, cls: 'dpt-p-tile gray hidden' });
      }).join('') +
      moral('cb-moral', 'Retry blips, break the circuit on outages, always have a fallback'),
    steps: [
      step([0, 1, 2, 3, 4], 'Parcelo’s checkout asks a <b>Rates API</b> for shipping prices. Every call goes through a <b>circuit breaker</b>. It starts CLOSED: calls flow normally.', function (a) {
        a.show('cb-co cb-ac cb-n0 cb-n1 cb-n2 cb-l0 cb-l1 cb-l2');
        a.draw('cb-w0 cb-w1 cb-w2');
        CB_REQ.forEach(function (r, k) { a.later(k * 90, function () { a.show('cb-t' + k); }); });
        cbNode(a, 0);
      }, 2800),
      step([5, 11, 12, 13, 14], 'r1 at t=0 s: the API is up and answers in ' + f1(CB.OK_LAT) + ' s. Success keeps the breaker CLOSED with 0 failures.', function (a) {
        cbReq(a, 0); cbPrice(a, 0);
        a.send('cb-co', 'cb-n0', 'rates?');
        a.later(600, function () { a.send('cb-n0', 'cb-ac', 'GET'); cbTile(a, 0); });
      }, 2600),
      step([11, 12], 'r2 at t=10 s: the API is down. <code>retry()</code> tries ' + CB.TRIES + ' times with a 1 s timeout, waiting ' + f1(CB.BACKOFF[0]) + ' s and then ' + f1(CB.BACKOFF[1]) + ' s between tries (<b>backoff</b>). The user waits ' + f1(CB_FAILWAIT) + ' s.', function (a) {
        cbReq(a, 1);
        a.set('cb-wt', f1(CB_FAILWAIT) + ' s'); a.set('cb-pr', '…'); tone(a, 'cb-pr', null);
        a.show('cb-retry');
        CB_TRY.forEach(function (t, k) { a.later(k * 220, function () { a.show('cb-a' + k); }); });
        a.send('cb-n0', 'cb-ac', 'GET', 'bad');
      }, 3400),
      step([15, 16, 21], 'All ' + CB.TRIES + ' tries failed, so checkout shows a <b>fallback</b>, a flat $5 rate, instead of an error. The breaker counts 1 failure out of ' + CB.LIMIT + '.', function (a) {
        cbPrice(a, 1); cbTile(a, 1);
        a.set('cb-ns0', 'fails ' + CB_SIM[1].fails + '/' + CB.LIMIT);
      }, 2800),
      step([16, 17, 18, 19], 'r3 and r4 fail the same way, and each one costs the user ' + f1(CB_FAILWAIT) + ' s. The 3rd failure <b>trips</b> the breaker to OPEN.', function (a) {
        cbReq(a, 3); cbPrice(a, 3);
        a.later(0, function () { cbTile(a, 2); });
        a.later(400, function () { cbTile(a, 3); a.set('cb-ns0', 'fails ' + CB_SIM[3].fails + '/' + CB.LIMIT); });
        a.later(800, function () { cbNode(a, CB_IX[CB_SIM[3].after]); a.flash('cb-n2', 'shake'); });
      }, 3000),
      step([6, 7, 8], 'r5 and r6 arrive while the breaker is OPEN, less than ' + CB.COOL + ' s later. They get the fallback at once: 0 s waiting and 0 calls to the struggling API.', function (a) {
        cbReq(a, 5); cbPrice(a, 5);
        a.add('cb-retry', 'dim');
        a.send('cb-co', 'cb-n2', 'rates?');
        a.later(300, function () { cbTile(a, 4); });
        a.later(600, function () { cbTile(a, 5); a.send('cb-n2', 'cb-co', '$5', 'ok'); });
      }, 3000),
      step([6, 9], 'r7 at t=60 s: the cool-down is over, so the breaker moves to <b>HALF_OPEN</b> and lets one <b>probe</b> call through.', function (a) {
        cbReq(a, 6);
        a.set('cb-wt', '…'); a.set('cb-pr', '…'); tone(a, 'cb-pr', null);
        a.set('cb-o6', 'probe…'); tone(a, 'cb-t6', 'amber');
        cbNode(a, CB_IX.HALF_OPEN);
        a.send('cb-n1', 'cb-ac', 'probe');
      }, 2800),
      step([12, 13, 14], 'The API is back, so the probe succeeds: the breaker <b>closes</b> and the count resets. Had the probe failed, it would go straight back to OPEN.', function (a) {
        cbPrice(a, 6); cbTile(a, 6);
        cbNode(a, CB_IX[CB_SIM[6].after]);
        a.set('cb-ns0', 'fails ' + CB_SIM[6].fails + '/' + CB.LIMIT);
      }, 2800),
      step([5, 6, 7, 8, 16, 17], 'Over the outage, the breaker cut API calls from ' + CB_NO.calls + ' to ' + CB_YES.calls + ' and user waiting from ' + f1(CB_NO.wait) + ' s to ' + f1(CB_YES.wait) + ' s. A longer outage saves even more.', function (a) {
        a.hide('cb-retry'); a.show('cb-cmp');
        a.later(300, function () {
          a.css('cb-b0', 'width', '100%');
          a.css('cb-b1', 'width', (CB_YES.wait / CB_NO.wait * 100).toFixed(1) + '%');
        });
      }, 3400),
      step([0, 21], 'Retries hide short blips. The breaker protects users and the failing service during long outages.', function (a) {
        a.show('cb-moral');
      }, 3600)
    ]
  });

  /* ======================= 3. An event bus ======================= */
  /* Brightcart (a fictional shop). ms = time each handler takes inside publish(). */
  var EB_EVT = { id: 'A17', cents: 4999 };
  var EB_PTS = Math.floor(EB_EVT.cents / 100);
  var EB_H = [
    { key: 'email', cls: 'EmailHandler', ic: '📧', ms: 120, done: 'receipt sent' },
    { key: 'stats', cls: 'StatsHandler', ic: '📊', ms: 15, done: 'sale counted' },
    { key: 'stock', cls: 'StockHandler', ic: '📦', ms: 40, done: 'items reserved' },
    { key: 'points', cls: 'PointsHandler', ic: '⭐', ms: 25, done: '+' + EB_PTS + ' points' }
  ];
  var EB_ORDERS = 40, EB_BUG_FROM = 4, EB_BAD_H = 1, EB_STOCK = 2, EB_FIRST = 3;
  var ebRun = function (isolate) {
    var stock = 0, dead = 0;
    for (var n = 1; n <= EB_ORDERS; n++) {
      for (var h = 0; h < EB_FIRST; h++) {
        if (h === EB_BAD_H && n >= EB_BUG_FROM) { if (isolate) { dead++; continue; } break; }
        if (h === EB_STOCK) stock++;
      }
    }
    return { missed: EB_ORDERS - stock, dead: dead };
  };
  var EB_NAIVE = ebRun(false), EB_FIX = ebRun(true);
  var EB_SYNC = EB_H.reduce(function (s, h) { return s + h.ms; }, 0);
  var EB_ASYNC = EB_SYNC - EB_H[0].ms;
  if (EB_PTS !== 49 || EB_NAIVE.missed !== 37 || EB_NAIVE.dead !== 0 || EB_FIX.missed !== 0 || EB_FIX.dead !== 37 ||
      EB_SYNC !== 200 || EB_ASYNC !== 80) throw new Error('pt-event-bus: data');
  var EB_HY = function (k) { return 40 + k * 76; };

  S.push({
    level: 'pro', id: 'pt-event-bus', title: 'An Event Bus', pillar: 'Decoupling', file: 'EventBus.java',
    tag: 'Publish a fact once; any module can <b>subscribe</b> to it. Isolate each handler so one failure can’t block the rest.',
    code: [
      'record OrderPlaced(String id, int cents) {}',
      'interface Handler { void handle(Object e); }',
      'class EventBus {',
      '    Map<Class<?>, List<Handler>> subs =',
      '        new HashMap<>();',
      '    List<String> dead =',
      '        new ArrayList<>();',
      '    void on(Class<?> type, Handler h) {',
      '        subs.computeIfAbsent(type,',
      '            k -> new ArrayList<>()).add(h);',
      '    }',
      '    void publish(Object e) {',
      '        for (Handler h : subs.getOrDefault(',
      '                e.getClass(), List.of())) {',
      '            try { h.handle(e); } // the fix',
      '            catch (RuntimeException ex) {',
      '                dead.add(h + ": " + ex);',
      '            }',
      '        }',
      '    }',
      '}',
      'bus.on(OrderPlaced.class, email);',
      'bus.on(OrderPlaced.class, stats);',
      'bus.on(OrderPlaced.class, stock);',
      'bus.publish(new OrderPlaced("A17", 4999));'
    ].join('\n'),
    html: svg(
      range(3).map(function (k) { return wire('eb-d' + k, 'M 198 92 L 528 ' + (EB_HY(k) + 31), { cls: 'dpt-p-bad' }); }).join('') +
      wire('eb-wc', 'M 198 92 L 238 92') +
      range(4).map(function (k) { return wire('eb-w' + k, 'M 492 110 L 528 ' + (EB_HY(k) + 31)); }).join('')
    ) +
      IT('eb-co', 16, 40, '<div class="hd">Checkout</div>' +
        '<div class="field"><i>uses</i><b class="dpt-p-v"' + idq('eb-dep') + '>3 services</b></div>' +
        '<div class="field"><i>publish()</i><b class="dpt-p-v"' + idq('eb-ms') + '>–</b></div>', { w: 182, cls: 'card blue hidden' }) +
      IT('eb-bus', 240, 40, '<div class="hd">EventBus</div><div class="dpt-p-sub">OrderPlaced →</div>' +
        '<div class="row">' + EB_H.map(function (h, k) {
          return '<span class="chip purple' + (k === 3 ? ' hidden' : '') + '"' + idq('eb-c' + k) + '>' + h.key + '</span>';
        }).join('') + '</div>' +
        '<div class="field"><i>dead letters</i><b class="dpt-p-v"' + idq('eb-dl') + '>0</b></div>', { w: 252, cls: 'card purple hidden' }) +
      IT('eb-evt', 240, 212, 'OrderPlaced("' + EB_EVT.id + '", ' + EB_EVT.cents + ')', { cls: 'chip amber hidden' }) +
      EB_H.map(function (h, k) {
        return IT('eb-h' + k, 530, EB_HY(k), '<div class="hd">' + h.ic + ' ' + h.cls + '</div>' +
          '<div class="dpt-p-hs"' + idq('eb-s' + k) + '>waiting</div>', { w: 254, h: 62, cls: 'card gray hidden' });
      }).join('') +
      IT('eb-inc', 16, 250, '<div class="hd">Tuesday incident · stats bug from order #' + EB_BUG_FROM + '</div>' +
        '<div class="field"><i>orders that day</i><b class="dpt-p-v">' + EB_ORDERS + '</b></div>' +
        '<div class="field"><i>stats threw</i><b class="dpt-p-v red">' + EB_NAIVE.missed + '</b></div>' +
        '<div class="field"><i>stock not reserved</i><b class="dpt-p-v red"' + idq('eb-miss') + '>' + EB_NAIVE.missed + '</b></div>',
        { w: 480, cls: 'card red hidden' }) +
      IT('eb-time', 16, 250, '<div class="hd">publish() runs every handler in checkout’s thread</div>' +
        '<div class="dpt-p-stack">' + EB_H.map(function (h, k) {
          return '<i class="' + ['blue', 'purple', 'green', 'amber'][k] + '" style="width:' + (h.ms / EB_SYNC * 100).toFixed(1) + '%"' +
            idq('eb-g' + k) + '>' + h.ms + '</i>';
        }).join('') + '</div>' +
        '<div class="field"><i>checkout waits</i><b class="dpt-p-v"' + idq('eb-tw') + '>' + EB_SYNC + ' ms</b></div>' +
        '<div class="field"><i>email moved to a queue</i><b class="dpt-p-v green">' + EB_ASYNC + ' ms</b></div>',
        { w: 480, cls: 'card blue hidden' }) +
      moral('eb-moral', 'Event bus: publish facts, let modules subscribe, isolate every handler'),
    steps: [
      step(undefined, 'At Brightcart, checkout used to call email, stats and stock <b>directly</b>. It depended on 3 services, and every new feature meant editing checkout.', function (a) {
        a.show('eb-co eb-h0 eb-h1 eb-h2');
        a.draw('eb-d0 eb-d1 eb-d2');
        a.text('eb-dep', '3 services'); tone(a, 'eb-dep', 'red');
      }, 3000),
      step([0], 'Now checkout just announces a fact: an <b>OrderPlaced</b> event, a small record that never changes.', function (a) {
        a.rm('eb-d0 eb-d1 eb-d2', 'drawn');
        a.show('eb-evt'); a.flash('eb-evt');
      }, 2400),
      step([2, 3, 4, 7, 8, 9, 21, 22, 23], 'Each module <b>subscribes</b> to the event type on the bus. The bus keeps a list of handlers per type, in the order they subscribed.', function (a) {
        a.show('eb-bus');
        range(3).forEach(function (k) { a.later(k * 200, function () { a.draw('eb-w' + k); a.flash('eb-c' + k); }); });
      }, 2800),
      step([24, 11, 12, 13], 'Checkout publishes once. It now depends on one thing, the bus, which calls every handler for that type.', function (a) {
        a.draw('eb-wc');
        a.set('eb-dep', '1 bus'); tone(a, 'eb-dep', 'green');
        a.send('eb-evt', 'eb-bus', 'publish');
      }, 2600),
      step([14], 'Order ' + EB_EVT.id + ': the bus runs email, stats and stock one after another. All three succeed.', function (a) {
        range(3).forEach(function (k) {
          a.later(k * 300, function () {
            a.send('eb-bus', 'eb-h' + k, 'event');
            a.set('eb-s' + k, '✓ ' + EB_H[k].done); tone(a, 'eb-h' + k, 'green');
          });
        });
      }, 2800),
      step([12, 13, 14], 'Tuesday: a schema change made <b>stats</b> throw from order #' + EB_BUG_FROM + '. The old <code>publish()</code> had no try/catch, so the exception left the loop and <b>stock never ran</b>: ' + EB_NAIVE.missed + ' of ' + EB_ORDERS + ' orders were not reserved.', function (a) {
        a.set('eb-s1', '✕ exception'); tone(a, 'eb-h1', 'red');
        a.set('eb-s2', 'skipped'); tone(a, 'eb-h2', 'gray'); a.add('eb-h2', 'dim');
        a.show('eb-inc');
        a.text('eb-miss', String(EB_NAIVE.missed)); tone(a, 'eb-miss', 'red');
        a.flash('eb-h1', 'shake');
      }, 3800),
      step([14, 15, 16], 'The fix: catch errors <b>per handler</b>. Stats still fails, but its event goes to a dead-letter list for a retry, and stock runs. Not reserved: ' + EB_FIX.missed + '.', function (a) {
        a.rm('eb-h2', 'dim');
        a.set('eb-s2', '✓ ' + EB_H[2].done); tone(a, 'eb-h2', 'green');
        a.set('eb-dl', String(EB_FIX.dead)); tone(a, 'eb-dl', 'amber');
        a.set('eb-miss', String(EB_FIX.missed)); tone(a, 'eb-miss', 'green');
      }, 3200),
      step([21, 22, 23], 'The loyalty team adds a 4th handler with one more <code>bus.on(…)</code> line. Checkout is not touched: it still has one dependency.', function (a) {
        a.hide('eb-inc');
        a.set('eb-s1', '✓ ' + EB_H[1].done + ' (fixed)'); tone(a, 'eb-h1', 'green');
        a.show('eb-h3 eb-c3'); a.draw('eb-w3');
        a.later(400, function () { a.set('eb-s3', '✓ ' + EB_H[3].done); tone(a, 'eb-h3', 'green'); });
        a.flash('eb-dep');
      }, 2800),
      step([11, 12, 13, 14], 'The trade-off: this bus is <b>synchronous</b>. Checkout waits for all ' + EB_H.length + ' handlers, ' + EB_SYNC + ' ms. Sending email through a queue instead cuts it to ' + EB_ASYNC + ' ms.', function (a) {
        a.hide('eb-inc'); a.show('eb-time');
        a.set('eb-ms', EB_SYNC + ' ms');
        a.later(800, function () { a.add('eb-g0', 'dpt-p-off'); a.set('eb-ms', EB_ASYNC + ' ms'); });
      }, 3400),
      step([0, 24], 'Modules stay independent: publishers don’t know their subscribers, and one bad handler can’t stop the others.', function (a) {
        a.show('eb-moral');
      }, 3600)
    ]
  });

  /* ======================= 4. When patterns hurt ======================= */
  /* Fernhill Books (fictional). The review numbers below are counted from AP_CODE itself. */
  var AP_CODE = [
    '// ✗ PR #212: "add a 10% discount"',
    'interface DiscountStrategy {',
    '    int apply(int cents);',
    '}',
    'class TenPercent',
    '        implements DiscountStrategy {',
    '    public int apply(int c) {',
    '        int r = Settings.INSTANCE.rate;',
    '        return c - c * r / 100;',
    '    }',
    '}',
    'class DiscountFactory {',
    '    static DiscountStrategy create() {',
    '        return new TenPercent();',
    '    }',
    '}',
    'enum Settings { INSTANCE;',
    '    int rate = 10;    // global, mutable',
    '}',
    '// ✓ after: one rule, one function',
    'static int discount(int cents, int pct) {',
    '    return cents - cents * pct / 100;',
    '}',
    'int p = discount(1000, 10);   // 900'
  ];
  var AP_BEFORE = AP_CODE.slice(1, 19), AP_AFTER = AP_CODE.slice(20, 23);
  var apTypes = function (ls) { return ls.filter(function (l) { return /^(interface|class|enum) /.test(l); }).length; };
  var AP_HOPS = [3, 1];                       /* checkout → factory → interface → TenPercent  vs  checkout → discount() */
  var AP_M = [
    ['new types', apTypes(AP_BEFORE), apTypes(AP_AFTER)],
    ['lines', AP_BEFORE.length, AP_AFTER.length],
    ['hops to the maths', AP_HOPS[0], AP_HOPS[1]]
  ];
  /* two tests, run in both orders, against the singleton version and the function version */
  var apRun = function (useFn, order) {
    var settings = { rate: 10 };                                   /* a fresh JVM per test run */
    var ten = function (c) { return c - c * settings.rate / 100; };
    var disc = function (c, p) { return c - c * p / 100; };
    var T = {
      member: function () { if (useFn) return disc(1000, 50) === 500; settings.rate = 50; return ten(1000) === 500; },
      price: function () { return useFn ? disc(1000, 10) === 900 : ten(1000) === 900; }
    };
    return order.map(function (t) { return T[t](); });
  };
  var AP_ORD = [['member', 'price'], ['price', 'member']];
  var AP_T = [0, 1].map(function (f) { return AP_ORD.map(function (o) { return apRun(!!f, o); }); });
  var AP_RULES = [
    { m: 0, name: '10% off everything', shape: 'pct' },
    { m: 2, name: 'members: 15% off', shape: 'pct' },
    { m: 5, name: 'buy 3, pay for 2', shape: 'multi' },
    { m: 7, name: 'bulk: 5% over 10 books', shape: 'tier' }
  ];
  var AP_SHAPES = AP_RULES.map(function (r, k) {
    var seen = {};
    AP_RULES.slice(0, k + 1).forEach(function (x) { seen[x.shape] = 1; });
    return Object.keys(seen).length;
  });
  var AP_NEW = AP_RULES.map(function (r, k) { return k === 0 || AP_SHAPES[k] > AP_SHAPES[k - 1]; });
  var AP_EXTRACT = AP_SHAPES.indexOf(3);
  if (AP_M[0][1] !== 4 || AP_M[0][2] !== 0 || AP_M[1][1] !== 18 || AP_M[1][2] !== 3 ||
      JSON.stringify(AP_T) !== '[[[true,false],[true,true]],[[true,true],[true,true]]]' ||
      AP_SHAPES.join() !== '1,1,2,3' || AP_EXTRACT !== 3 || AP_RULES[AP_EXTRACT].m !== 7) throw new Error('pt-anti-patterns: data');

  var AP_BOX = [
    ['DiscountFactory', 'blue', '1 product'],
    ['«interface» DiscountStrategy', 'purple', '1 impl'],
    ['TenPercent', 'green', 'name may lie'],
    ['Settings.INSTANCE', 'red', 'global state']
  ];
  var apBoxY = function (k) { return 110 + k * 60; };
  var apTest = function (r) { return r.map(function (ok) { return ok ? '✓' : '✕'; }).join(' '); };
  var apTests = function (a, f) {
    AP_T[f].forEach(function (r, k) {
      a.set('ap-tr' + k, apTest(r));
      tone(a, 'ap-tr' + k, r.every(Boolean) ? 'green' : 'red');
    });
  };

  S.push({
    level: 'pro', id: 'pt-anti-patterns', title: 'When Patterns Hurt', pillar: 'Code review', file: 'Discount.java',
    tag: 'A pattern adds parts. Use one when the variation is <b>real</b>, not just possible, and remove it when it only adds hops.',
    code: AP_CODE.join('\n'),
    html: svg(
      wire('ap-w0', 'M 70 94 L 70 108') +
      wire('ap-w1', 'M 70 152 L 70 168') +
      wire('ap-w2', 'M 70 212 L 70 228') +
      wire('ap-w3', 'M 70 272 L 70 288', { cls: 'dpt-p-read' })
    ) +
      IT('ap-pr', 16, 36, '<span class="region-l">PR #212 · Fernhill Books</span>', { w: 388, h: 352, cls: 'region hidden' }) +
      IT('ap-ck', 40, 66, 'checkout', { cls: 'chip blue hidden' }) +
      IT('ap-hop', 200, 66, 'hops: <b' + idq('ap-hn') + '>0</b>', { cls: 'chip gray hidden' }) +
      AP_BOX.map(function (b, k) {
        return IT('ap-b' + k, 40, apBoxY(k), b[0], { w: 250, h: 42, cls: 'card dpt-p-box ' + b[1] + ' hidden' }) +
          IT('ap-g' + k, 300, apBoxY(k) + 8, b[2], { cls: 'badge amber hidden' });
      }).join('') +
      IT('ap-fn', 40, 102, '<div class="hd">static int discount(cents, pct)</div>' +
        '<div class="field"><i>body</i><b>cents - cents * pct / 100</b></div>', { w: 340, cls: 'card green hidden' }) +
      IT('ap-tl', 40, 186, '<div class="hd">Discount rules over 7 months</div>' +
        AP_RULES.map(function (r, k) {
          return '<div class="dpt-p-tl hidden"' + idq('ap-r' + k) + '><i>m' + r.m + '</i><span>' + r.name + '</span>' +
            '<b class="' + (AP_NEW[k] ? 'amber' : 'gray') + '">' + (AP_NEW[k] ? 'new shape' : 'same function') + '</b></div>';
        }).join('') +
        '<div class="dpt-p-verdict hidden"' + idq('ap-tv') + '>Month ' + AP_RULES[AP_EXTRACT].m + ', 3rd shape: use a Strategy</div>',
        { w: 340, cls: 'card purple hidden' }) +
      IT('ap-met', 420, 36, '<div class="hd">Review metrics</div>' +
        '<div class="dpt-p-mrow dpt-p-mh"><i></i><span>PR #212</span><span>after</span></div>' +
        AP_M.map(function (m, k) {
          return '<div class="dpt-p-mrow"><i>' + m[0] + '</i><span' + idq('ap-m' + k + 'b') + '>–</span><span' + idq('ap-m' + k + 'a') + '>–</span></div>';
        }).join(''), { w: 364, cls: 'card amber hidden' }) +
      IT('ap-tst', 420, 210, '<div class="hd">Test runs · new JVM per run</div>' +
        AP_ORD.map(function (o, k) {
          return '<div class="field"><i>' + o.join(' → ') + '</i><b class="dpt-p-v"' + idq('ap-tr' + k) + '>–</b></div>';
        }).join(''), { w: 364, cls: 'card blue hidden' }) +
      moral('ap-moral', 'Patterns are tools, not goals: start simple, refactor when variation is real'),
    steps: [
      step([0], 'A pull request at Fernhill Books asks for one thing: a 10% discount. It arrives with <b>' + AP_M[0][1] + ' new types</b>.', function (a) {
        a.show('ap-pr ap-ck ap-met');
        AP_BOX.forEach(function (b, k) { a.later(k * 180, function () { a.show('ap-b' + k); }); });
      }, 2800),
      step([11, 12, 13, 1, 2, 6, 8], 'To find the one line of maths, a reader jumps checkout → factory → interface → TenPercent: <b>' + AP_HOPS[0] + ' hops</b>.', function (a) {
        a.show('ap-hop'); a.set('ap-hn', '0');
        range(3).forEach(function (k) {
          a.later(k * 350, function () { a.draw('ap-w' + k); a.set('ap-hn', String(k + 1)); });
        });
        a.later(1050, function () { a.add('ap-b2', 'glow'); });
      }, 3000),
      step([11, 12, 13, 14, 1, 4, 5], 'A factory that builds only <b>one</b> product and a strategy with only <b>one</b> implementation add steps but no choice yet. Reviewers call this <b>speculative generality</b>.', function (a) {
        a.rm('ap-b2', 'glow');
        a.show('ap-g0 ap-g1');
      }, 3000),
      step([7, 16, 17], 'Worse, <code>TenPercent</code> reads its rate from a <b>Singleton</b> with a mutable field. Any code can change it, so “TenPercent” may not be 10%.', function (a) {
        a.draw('ap-w3'); a.show('ap-b3 ap-g2 ap-g3');
        a.flash('ap-b3', 'shake');
      }, 3000),
      step([16, 17], 'So the tests are <b>flaky</b>. testMember sets the rate to 50. Run it first and testPrice gets 500, not 900. In the other order both pass.', function (a) {
        a.show('ap-tst'); apTests(a, 0);
      }, 3400),
      step([1, 4, 11, 16], 'The review counts the cost: ' + AP_M[0][1] + ' types and ' + AP_M[1][1] + ' lines for one rule, ' + AP_HOPS[0] + ' hops to read it, and state shared between tests.', function (a) {
        AP_M.forEach(function (m, k) { a.later(k * 200, function () { a.set('ap-m' + k + 'b', String(m[1])); tone(a, 'ap-m' + k + 'b', 'red'); }); });
      }, 3000),
      step([19, 20, 21, 22, 23], 'The fix is one pure function, with the rate as a parameter: ' + AP_M[0][2] + ' new types, ' + AP_M[1][2] + ' lines, ' + AP_HOPS[1] + ' hop, and the tests pass in any order.', function (a) {
        a.hide('ap-b0 ap-b1 ap-b2 ap-b3 ap-g0 ap-g1 ap-g2 ap-g3');
        a.rm('ap-w0 ap-w1 ap-w2 ap-w3', 'drawn');
        a.show('ap-fn'); a.set('ap-hn', String(AP_HOPS[1]));
        AP_M.forEach(function (m, k) { a.set('ap-m' + k + 'a', String(m[2])); tone(a, 'ap-m' + k + 'a', 'green'); });
        apTests(a, 1);
      }, 3400),
      step([20, 21, 22], 'Add a pattern when the need is real. A 15% member price is the <b>same function</b>. At the 3rd different <b>shape</b> of rule, month ' + AP_RULES[AP_EXTRACT].m + ', a Strategy pays for itself: the <b>rule of three</b>.', function (a) {
        a.show('ap-tl');
        AP_RULES.forEach(function (r, k) { a.later(k * 250, function () { a.show('ap-r' + k); }); });
        a.later(AP_RULES.length * 250, function () { a.show('ap-tv'); });
      }, 3600),
      step([0, 19], 'Good reviews ask “what does this pattern buy us today?” If the answer is nothing, keep the code simple.', function (a) {
        a.show('ap-moral');
      }, 3600)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pt-plugin-system': {
      facts: [
        ['Patterns inside', 'Strategy (each exporter) + a registry (a map-based Factory) + an interface as the plugin contract'],
        ['Discovery', 'Java’s <code>ServiceLoader</code> reads <code>META-INF/services</code> files in each jar; frameworks use annotations or a config list'],
        ['Open/closed', 'The core is closed for editing but open for extension: new behaviour arrives as new classes'],
        ['Fail fast', 'Reject duplicate keys and bad plugins at startup, where the error is cheap and obvious']
      ],
      pitfalls: [
        'Letting plugins reach into core internals: the plugin API is a public contract, so keep it small and version it.',
        'Silently replacing an existing key, so the exporter you get depends on jar load order.',
        'A plugin that throws can take down the host: catch errors per plugin, and consider timeouts for slow ones.'
      ],
      uses: [
        'IDE and editor extensions, browser extensions and build-tool plugins.',
        'JDBC drivers, which register themselves through <code>ServiceLoader</code>.',
        'Payment providers, export formats and notification channels in business apps.'
      ],
      interview: [
        { q: 'How would you let other teams add features without editing your code?', a: 'Define a small interface as the plugin contract, discover implementations at startup (ServiceLoader, config or annotations), register them in a map by key, and look them up by key at run time. Validate keys and fail fast on clashes.' },
        { q: 'How is a plugin registry different from a switch-based factory?', a: 'A switch must be edited and released for every new type. A registry is filled from outside, so adding a type needs no change to the core and no core release.' },
        { q: 'What risks do plugins bring?', a: 'Version mismatches with the API, plugins that crash or hang the host, security risks from third-party code, and unclear ownership. Version the API, isolate failures and review what you load.' }
      ]
    },
    'pt-retry-circuit-breaker': {
      facts: [
        ['Retry', 'Repeat a failed call a few times for short, temporary faults; wait longer each time (exponential backoff) and add random jitter'],
        ['Circuit breaker', 'CLOSED (calls pass) → OPEN after N failures (fail fast) → HALF_OPEN after a cool-down (one probe) → CLOSED or OPEN'],
        ['Fallback', 'A safe default when the call fails: a cached value, a flat rate, a friendly message'],
        ['Shape', 'A breaker is a Proxy: same call signature, extra control around the real call']
      ],
      pitfalls: [
        'Retrying non-idempotent calls (like “charge card”) without an idempotency key, which can charge twice.',
        'Retries at every layer: 3 retries × 3 layers = 27 calls to an already struggling service.',
        'No timeout: without one, a slow service holds threads forever and the breaker never counts a failure.'
      ],
      uses: [
        'Calls from one microservice to another, or to a third-party API.',
        'Database and cache clients during a failover.',
        'Libraries such as Resilience4j in Java and Polly in .NET implement these patterns.'
      ],
      interview: [
        { q: 'Why use a circuit breaker if you already retry?', a: 'Retries help with short blips but multiply load during an outage and make users wait for timeouts. A breaker notices the outage, fails fast with a fallback, and lets the service recover, then probes before closing again.' },
        { q: 'What is the HALF_OPEN state for?', a: 'After the cool-down, the breaker lets a single trial call through. If it succeeds the breaker closes; if it fails it opens again, so a still-broken service is not flooded.' },
        { q: 'Why add jitter to backoff?', a: 'If many clients fail at the same moment and retry on the same schedule, they hit the service in waves. Random jitter spreads the retries out.' }
      ]
    },
    'pt-event-bus': {
      facts: [
        ['Idea', 'Publishers post events by type; subscribers register for types. Neither knows the other'],
        ['Relation to Observer', 'Observer links a subject to its observers directly; a bus is a shared middleman for many event types'],
        ['Sync vs async', 'An in-process bus runs handlers in the caller’s thread; a queue or broker (e.g. Kafka) runs them later, elsewhere'],
        ['Dead letters', 'Events that a handler could not process, kept so they can be inspected and retried']
      ],
      pitfalls: [
        'Hidden control flow: you can’t see who reacts to an event by reading the publisher. Log event ids and keep a list of subscribers.',
        'One failing handler stopping the others, as in the incident, or a slow one slowing every publish.',
        'Events that carry too little (handlers call back for data) or too much (private internals leak out).'
      ],
      uses: [
        'Domain events inside a modular monolith, like OrderPlaced and UserSignedUp.',
        'UI frameworks that pass messages between components.',
        'Microservices that share events through a message broker.'
      ],
      interview: [
        { q: 'When would you choose an event bus over direct calls?', a: 'When several independent modules react to the same fact and the publisher should not know or wait for them. If the caller needs a result, a direct call is clearer.' },
        { q: 'How do you stop one subscriber from breaking the others?', a: 'Catch errors per handler, send failed events to a dead-letter list or queue for retry, and alert on it. For slow handlers, move them to an async queue.' },
        { q: 'What does “at-least-once delivery” mean for handlers?', a: 'An event may arrive more than once, so handlers must be idempotent, for example by remembering processed event ids.' }
      ]
    },
    'pt-anti-patterns': {
      facts: [
        ['Speculative generality', 'Abstractions built for variation that may never come; each one adds a hop for every reader'],
        ['Singleton with state', 'Global mutable state: hidden coupling, and tests that pass or fail depending on order'],
        ['Rule of three', 'Duplicate once, then abstract when the third real case shows you what actually varies'],
        ['YAGNI', '“You aren’t gonna need it”: build for today’s needs, keep the code easy to change']
      ],
      pitfalls: [
        'Naming a pattern in every class name (FooFactoryStrategyProvider) instead of naming what it does.',
        'Removing a pattern that is really used: count real variants before you simplify.',
        'Treating patterns as a checklist for good design rather than answers to specific problems.'
      ],
      uses: [
        'Code review: ask what each layer of indirection buys today.',
        'Refactoring legacy code: inline single-use factories and interfaces with one implementation.',
        'Design discussions: list the real variants first, then choose a pattern.'
      ],
      interview: [
        { q: 'Give an example of a design pattern used badly.', a: 'A Singleton that holds mutable settings: it is global state, couples callers to a concrete class and makes tests depend on run order. Passing the value in, or injecting one shared instance, fixes it.' },
        { q: 'When would you introduce the Strategy pattern?', a: 'When there are several real algorithms that callers choose between, usually at the third distinct variant. Before that, a function with parameters is simpler.' },
        { q: 'How do you spot over-engineering in a review?', a: 'Interfaces with one implementation, factories that build one thing, many hops to reach simple logic, and code written for hypothetical future needs.' }
      ]
    }
  });
})();
