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
  var PL_WHO = ['コアチームが提供', 'Finance チームが提供', '古い Ops スクリプト'];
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
    level: 'pro', id: 'pt-plugin-system', title: 'プラグインシステム', pillar: '拡張性', file: 'Exporters.java',
    tag: 'ほかのチームが<b>プラグイン</b>として機能を追加できるようにします。小さなインターフェースとレジストリを用意すれば、コアは変わりません。',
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
        '<div class="field"><i>コアの変更</i><b class="dpt-p-v"' + idq('pl-ed') + '>0</b></div>' +
        '<div class="field"><i>呼び出し</i><b class="dpt-p-v"' + idq('pl-get') + '>–</b></div>' +
        '<div class="field"><i>結果</i><b class="dpt-p-v"' + idq('pl-res') + '>–</b></div>', { w: 244, cls: 'card green hidden' }) +
      IT('pl-dup', 240, 276, '✕ legacy.jar："csv" が重複 · 起動停止', { cls: 'badge red hidden' }) +
      IT('pl-err', 240, 276, '✕ ' + PL_ERR, { cls: 'badge red dpt-p-mono hidden' }) +
      IT('pl-dec', 240, 270, '<div class="hd">Tallyho での 1 年： ' + PL_REQS + ' 件の新しいフォーマット要望</div>' +
        '<div class="dpt-p-cmp red"><i>コア内の switch</i><span class="dpt-p-bar"><b' + idq('pl-b0') + '></b></span>' +
        '<em>' + PL_REQS + ' 回のコアリリース · ' + PL_SW_MIN + ' 分の再テスト</em></div>' +
        '<div class="dpt-p-cmp green"><i>プラグインレジストリ</i><span class="dpt-p-bar"><b' + idq('pl-b1') + '></b></span>' +
        '<em>コアリリース 0 回 · ' + PL_REQS + ' 個のプラグイン jar</em></div>', { w: 544, cls: 'card purple hidden' }) +
      moral('pl-moral', 'プラグイン：小さなインターフェース + レジストリ。新機能のためにコアを編集しない'),
    steps: [
      step([0, 1, 2, 3], 'レポートアプリの Tallyho では、ほかのチームがエクスポート形式を追加できます。各形式は小さな<b>プラグイン API</b>（キーと <code>export()</code>）を実装します。', function (a) {
        a.show('pl-ifc pl-reg pl-core');
        a.text('pl-ed', '0'); a.text('pl-get', '–'); a.text('pl-res', '–');
      }, 2800),
      step([4, 5, 6, 21], '<b>レジストリ</b>は、キーからエクスポーターへのソート済みマップです。プラグインはクラスパス上の jar ファイルで、アプリの起動時に見つかります。', function (a) {
        a.show('pl-dir');
        PL_JARS.forEach(function (j, k) { a.later(k * 160, function () { a.show('pl-j' + k); }); });
      }, 2600),
      step([22, 23, 7, 8, 9], '<code>ServiceLoader</code> がすべてのエクスポーターを見つけます。<b>core.jar</b> は csv、json、pdf をレジストリに追加します。', function (a) {
        tone(a, 'pl-j0', 'green'); a.add('pl-j0', 'glow');
        a.send('pl-j0', 'pl-reg', 'add()');
        a.later(600, function () { a.show(ids('pl-k', plRows(0))); a.rm('pl-j0', 'glow'); });
      }, 2600),
      step([7, 8, 9, 23], 'Finance チームが xlsx エクスポーター入りの <b>finance.jar</b> をリリースします。それがレジストリに加わり、ReportService の変更は <b>0 件</b>です。', function (a) {
        a.rm('pl-j0', 'glow');
        tone(a, 'pl-j1', 'green'); a.add('pl-j1', 'glow');
        a.send('pl-j1', 'pl-reg', 'add()');
        a.later(600, function () { a.show(ids('pl-k', plRows(1))); a.rm('pl-j1', 'glow'); a.set('pl-ed', '0'); });
      }, 2800),
      step([10, 11, 12], '古い <b>legacy.jar</b> も「csv」を名乗ります。<code>putIfAbsent</code> がキーは使用済みだと気づくので、<code>add()</code> が例外を投げ、起動が止まります。衝突が見つかるのはデプロイ時で、顧客のファイルの中ではありません。', function (a) {
        a.rm('pl-j1', 'glow');
        tone(a, 'pl-j2', 'red');
        a.send('pl-j2', 'pl-reg', 'add()', 'bad');
        a.later(600, function () {
          a.add('pl-k' + PL_DUPROW, 'red'); a.show('pl-dup'); a.flash('pl-dup', 'shake');
        });
      }, 3200),
      step([24, 14, 15, 16], 'Ops が legacy.jar を取り除くと、アプリが起動します。ユーザーが xlsx を求めると、<code>get("xlsx")</code> が XlsxExporter を見つけ、ファイルが作られます。', function (a) {
        a.hide('pl-dup'); a.add('pl-j2', 'dim'); a.rm('pl-k' + PL_DUPROW, 'red');
        a.set('pl-get', 'get("xlsx")');
        a.send('pl-core', 'pl-reg', 'get("xlsx")');
        a.later(600, function () {
          a.add('pl-k' + PL_OKROW, 'glow');
          a.set('pl-res', 'report.xlsx ✓'); tone(a, 'pl-res', 'green');
        });
      }, 2800),
      step([17, 18], '誰かが docx を求めますが、それを提供するプラグインはありません。エラーには実際に<b>存在する</b>キーが並ぶので、直し方は一目瞭然です。', function (a) {
        a.rm('pl-k' + PL_OKROW, 'glow');
        a.set('pl-get', 'get("docx")');
        a.send('pl-core', 'pl-reg', 'get("docx")', 'bad');
        a.later(600, function () {
          a.set('pl-res', '✕ 例外'); tone(a, 'pl-res', 'red');
          a.show('pl-err'); a.flash('pl-err', 'shake');
        });
      }, 2800),
      step([22, 23], 'Tallyho には 1 年で ' + PL_REQS + ' 件の新しい形式の要望がありました。コアに <code>switch</code> を置いていたら、 ' + PL_REQS + ' 回のコアリリースと ' + PL_SW_MIN + ' 分の再テストが必要でした。レジストリなら 0 です。', function (a) {
        a.rm('pl-k' + PL_OKROW, 'glow');
        a.hide('pl-err'); a.show('pl-dec');
        a.later(300, function () { a.css('pl-b0', 'width', '100%'); a.css('pl-b1', 'width', '0%'); });
      }, 3400),
      step([0, 1, 2, 22, 23], 'コアが依存するのはインターフェースだけです。チームは jar を足すだけで機能を追加でき、衝突は起動時にすぐ失敗として表れます。', function (a) {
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
  var CB_SUB = ['失敗 0/' + CB.LIMIT, 'プローブ 1 回', '即座に失敗'];
  var CB_IX = { CLOSED: 0, HALF_OPEN: 1, OPEN: 2 };
  var CB_OUT = {
    ok: function (s) { return '✓ ' + f1(s.wait) + ' s'; },
    fail: function (s) { return '✕ ' + f1(s.wait) + ' s'; },
    fast: function () { return '⚡ 0 s'; },
    probe: function (s) { return '✓ プローブ ' + f1(s.wait) + ' s'; }
  };
  var CB_TONE = { ok: 'green', fail: 'red', fast: 'amber', probe: 'green' };
  var CB_TRY = [];
  range(CB.TRIES).forEach(function (k) {
    CB_TRY.push('試行 ' + (k + 1) + ' ✕');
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
    a.set('cb-api', r.up ? '稼働 ✓' : '停止 ✕'); tone(a, 'cb-api', r.up ? 'green' : 'red');
    a.set('cb-calls', String(CB_SIM[k].total));
  };
  var cbPrice = function (a, k) {
    var live = CB_SIM[k].kind === 'ok' || CB_SIM[k].kind === 'probe';
    a.set('cb-wt', f1(CB_SIM[k].wait) + ' s');
    a.set('cb-pr', live ? '$7.40 実料金' : '$5 固定'); tone(a, 'cb-pr', live ? 'green' : 'amber');
  };

  S.push({
    level: 'pro', id: 'pt-retry-circuit-breaker', title: 'リトライとサーキットブレーカー', pillar: 'レジリエンス', file: 'Breaker.java',
    tag: '不安定な呼び出しは数回リトライします。ただしサービスが停止しているときは、しばらく<b>呼び出しをやめて</b>フォールバックを使います。',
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
      IT('cb-co', 16, 40, '<div class="hd">チェックアウト</div>' +
        '<div class="field"><i>リクエスト</i><b class="dpt-p-v"' + idq('cb-rq') + '>–</b></div>' +
        '<div class="field"><i>待ち時間</i><b class="dpt-p-v"' + idq('cb-wt') + '>–</b></div>' +
        '<div class="field"><i>価格</i><b class="dpt-p-v"' + idq('cb-pr') + '>–</b></div>', { w: 184, cls: 'card blue hidden' }) +
      CB_NODES.map(function (n, k) {
        return IT('cb-n' + k, n[1], n[2], '<b>' + n[0] + '</b><small' + idq('cb-ns' + k) + '>' + CB_SUB[k] + '</small>',
          { w: 130, h: 46, cls: 'dpt-p-node ' + n[3] + ' hidden' });
      }).join('') +
      IT('cb-l0', 365, 36, CB.LIMIT + ' 回失敗', { w: 100, cls: 'dpt-p-wl hidden' }) +
      IT('cb-l1', 520, 112, CB.COOL + ' s 後', { w: 100, cls: 'dpt-p-wl dpt-p-left hidden' }) +
      IT('cb-l2', 230, 112, 'プローブ成功', { w: 100, cls: 'dpt-p-wl dpt-p-right hidden' }) +
      IT('cb-ac', 640, 40, '<div class="hd">Rates API</div>' +
        '<div class="field"><i>現在</i><b class="dpt-p-v"' + idq('cb-api') + '>稼働 ✓</b></div>' +
        '<div class="field"><i>呼び出し数</i><b class="dpt-p-v"' + idq('cb-calls') + '>0</b></div>', { w: 144, cls: 'card purple hidden' }) +
      IT('cb-retry', 220, 196, '<div class="hd">retry(op, ' + CB.TRIES + ') · タイムアウト ' + f1(CB.TIMEOUT) + ' s · 合計待ち ' + f1(CB_FAILWAIT) + ' s</div>' +
        '<div class="row dpt-p-tries">' + CB_TRY.map(function (t, k) {
          return '<span class="chip ' + (k % 2 ? 'gray' : 'red') + ' hidden"' + idq('cb-a' + k) + '>' + t + '</span>';
        }).join('') + '</div>', { w: 440, cls: 'card amber hidden' }) +
      IT('cb-cmp', 220, 180, '<div class="hd">障害 r2–r6 · ' + CB_OUTAGE.length + ' 件のリクエスト</div>' +
        '<div class="dpt-p-cmp red"><i>ブレーカーなし</i><span class="dpt-p-bar"><b' + idq('cb-b0') + '></b></span>' +
        '<em>' + CB_NO.calls + ' 回の API 呼び出し · ' + f1(CB_NO.wait) + ' s の待ち</em></div>' +
        '<div class="dpt-p-cmp green"><i>ブレーカーあり</i><span class="dpt-p-bar"><b' + idq('cb-b1') + '></b></span>' +
        '<em>' + CB_YES.calls + ' 回の API 呼び出し · ' + f1(CB_YES.wait) + ' s の待ち</em></div>', { w: 564, cls: 'card purple hidden' }) +
      CB_REQ.map(function (r, k) {
        return IT('cb-t' + k, 16 + k * 112, 298, '<b>r' + (k + 1) + '</b><small>t=' + r.t + ' s</small>' +
          '<i' + idq('cb-o' + k) + '>–</i>', { w: 104, h: 62, cls: 'dpt-p-tile gray hidden' });
      }).join('') +
      moral('cb-moral', '一時的な不調はリトライ、障害時は回路を遮断、フォールバックは常に用意'),
    steps: [
      step([0, 1, 2, 3, 4], 'Parcelo のチェックアウトは、送料を <b>Rates API</b> に問い合わせます。すべての呼び出しは<b>サーキットブレーカー</b>を通ります。最初は CLOSED で、呼び出しは通常どおり流れます。', function (a) {
        a.show('cb-co cb-ac cb-n0 cb-n1 cb-n2 cb-l0 cb-l1 cb-l2');
        a.draw('cb-w0 cb-w1 cb-w2');
        CB_REQ.forEach(function (r, k) { a.later(k * 90, function () { a.show('cb-t' + k); }); });
        cbNode(a, 0);
      }, 2800),
      step([5, 11, 12, 13, 14], 'r1（t=0 s）：API は稼働中で、 ' + f1(CB.OK_LAT) + ' s で応答します。成功したので、ブレーカーは失敗 0 回のまま CLOSED です。', function (a) {
        cbReq(a, 0); cbPrice(a, 0);
        a.send('cb-co', 'cb-n0', '料金は？');
        a.later(600, function () { a.send('cb-n0', 'cb-ac', 'GET'); cbTile(a, 0); });
      }, 2600),
      step([11, 12], 'r2（t=10 s）：API が停止しています。<code>retry()</code> はタイムアウト 1 s で ' + CB.TRIES + ' 回試し、試行の間に ' + f1(CB.BACKOFF[0]) + ' s、次に ' + f1(CB.BACKOFF[1]) + ' s 待ちます（<b>バックオフ</b>）。ユーザーの待ち時間は ' + f1(CB_FAILWAIT) + ' s です。', function (a) {
        cbReq(a, 1);
        a.set('cb-wt', f1(CB_FAILWAIT) + ' s'); a.set('cb-pr', '…'); tone(a, 'cb-pr', null);
        a.show('cb-retry');
        CB_TRY.forEach(function (t, k) { a.later(k * 220, function () { a.show('cb-a' + k); }); });
        a.send('cb-n0', 'cb-ac', 'GET', 'bad');
      }, 3400),
      step([15, 16, 21], '全 ' + CB.TRIES + ' 回の試行が失敗したので、チェックアウトはエラーの代わりに<b>フォールバック</b>（固定の $5 料金）を表示します。ブレーカーの失敗カウントは 1 / ' + CB.LIMIT + '.', function (a) {
        cbPrice(a, 1); cbTile(a, 1);
        a.set('cb-ns0', '失敗 ' + CB_SIM[1].fails + '/' + CB.LIMIT);
      }, 2800),
      step([16, 17, 18, 19], 'r3 と r4 も同じように失敗し、どちらもユーザーを ' + f1(CB_FAILWAIT) + ' s 待たせます。3 回目の失敗でブレーカーが OPEN に<b>トリップ</b>します。', function (a) {
        cbReq(a, 3); cbPrice(a, 3);
        a.later(0, function () { cbTile(a, 2); });
        a.later(400, function () { cbTile(a, 3); a.set('cb-ns0', '失敗 ' + CB_SIM[3].fails + '/' + CB.LIMIT); });
        a.later(800, function () { cbNode(a, CB_IX[CB_SIM[3].after]); a.flash('cb-n2', 'shake'); });
      }, 3000),
      step([6, 7, 8], 'r5 と r6 は、ブレーカーが OPEN になってから ' + CB.COOL + ' s 以内に届きます。すぐにフォールバックが返るので、待ち時間は 0 s、不調な API への呼び出しも 0 回です。', function (a) {
        cbReq(a, 5); cbPrice(a, 5);
        a.add('cb-retry', 'dim');
        a.send('cb-co', 'cb-n2', '料金は？');
        a.later(300, function () { cbTile(a, 4); });
        a.later(600, function () { cbTile(a, 5); a.send('cb-n2', 'cb-co', '$5', 'ok'); });
      }, 3000),
      step([6, 9], 'r7（t=60 s）：クールダウンが終わったので、ブレーカーは <b>HALF_OPEN</b> に移り、<b>プローブ</b>呼び出しを 1 回だけ通します。', function (a) {
        cbReq(a, 6);
        a.set('cb-wt', '…'); a.set('cb-pr', '…'); tone(a, 'cb-pr', null);
        a.set('cb-o6', 'プローブ…'); tone(a, 'cb-t6', 'amber');
        cbNode(a, CB_IX.HALF_OPEN);
        a.send('cb-n1', 'cb-ac', 'probe');
      }, 2800),
      step([12, 13, 14], 'API が復旧したので、プローブは成功します。ブレーカーは<b>閉じ</b>、カウントはリセットされます。プローブが失敗していたら、すぐに OPEN に戻っていました。', function (a) {
        cbPrice(a, 6); cbTile(a, 6);
        cbNode(a, CB_IX[CB_SIM[6].after]);
        a.set('cb-ns0', '失敗 ' + CB_SIM[6].fails + '/' + CB.LIMIT);
      }, 2800),
      step([5, 6, 7, 8, 16, 17], '障害の間に、ブレーカーは API 呼び出しを ' + CB_NO.calls + ' 回から ' + CB_YES.calls + ' 回に、ユーザーの待ち時間を ' + f1(CB_NO.wait) + ' s から ' + f1(CB_YES.wait) + ' s に減らしました。障害が長いほど、節約はさらに大きくなります。', function (a) {
        a.hide('cb-retry'); a.show('cb-cmp');
        a.later(300, function () {
          a.css('cb-b0', 'width', '100%');
          a.css('cb-b1', 'width', (CB_YES.wait / CB_NO.wait * 100).toFixed(1) + '%');
        });
      }, 3400),
      step([0, 21], 'リトライは短い不調を隠します。ブレーカーは長い障害の間、ユーザーと不調なサービスの両方を守ります。', function (a) {
        a.show('cb-moral');
      }, 3600)
    ]
  });

  /* ======================= 3. An event bus ======================= */
  /* Brightcart (a fictional shop). ms = time each handler takes inside publish(). */
  var EB_EVT = { id: 'A17', cents: 4999 };
  var EB_PTS = Math.floor(EB_EVT.cents / 100);
  var EB_H = [
    { key: 'email', cls: 'EmailHandler', ic: '📧', ms: 120, done: '領収書を送信' },
    { key: 'stats', cls: 'StatsHandler', ic: '📊', ms: 15, done: '売上を集計' },
    { key: 'stock', cls: 'StockHandler', ic: '📦', ms: 40, done: '在庫を確保' },
    { key: 'points', cls: 'PointsHandler', ic: '⭐', ms: 25, done: '+' + EB_PTS + ' ポイント' }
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
    level: 'pro', id: 'pt-event-bus', title: 'イベントバス', pillar: '疎結合', file: 'EventBus.java',
    tag: '事実を 1 回発行すれば、どのモジュールでもそれを<b>購読</b>できます。ハンドラーを 1 つずつ隔離すれば、1 つの失敗で残りが止まることはありません。',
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
      IT('eb-co', 16, 40, '<div class="hd">チェックアウト</div>' +
        '<div class="field"><i>依存先</i><b class="dpt-p-v"' + idq('eb-dep') + '>3 サービス</b></div>' +
        '<div class="field"><i>publish()</i><b class="dpt-p-v"' + idq('eb-ms') + '>–</b></div>', { w: 182, cls: 'card blue hidden' }) +
      IT('eb-bus', 240, 40, '<div class="hd">EventBus</div><div class="dpt-p-sub">OrderPlaced →</div>' +
        '<div class="row">' + EB_H.map(function (h, k) {
          return '<span class="chip purple' + (k === 3 ? ' hidden' : '') + '"' + idq('eb-c' + k) + '>' + h.key + '</span>';
        }).join('') + '</div>' +
        '<div class="field"><i>デッドレター</i><b class="dpt-p-v"' + idq('eb-dl') + '>0</b></div>', { w: 252, cls: 'card purple hidden' }) +
      IT('eb-evt', 240, 212, 'OrderPlaced("' + EB_EVT.id + '", ' + EB_EVT.cents + ')', { cls: 'chip amber hidden' }) +
      EB_H.map(function (h, k) {
        return IT('eb-h' + k, 530, EB_HY(k), '<div class="hd">' + h.ic + ' ' + h.cls + '</div>' +
          '<div class="dpt-p-hs"' + idq('eb-s' + k) + '>待機中</div>', { w: 254, h: 62, cls: 'card gray hidden' });
      }).join('') +
      IT('eb-inc', 16, 250, '<div class="hd">火曜日の障害 · stats のバグ · 注文 #' + EB_BUG_FROM + '</div>' +
        '<div class="field"><i>その日の注文</i><b class="dpt-p-v">' + EB_ORDERS + '</b></div>' +
        '<div class="field"><i>stats の例外</i><b class="dpt-p-v red">' + EB_NAIVE.missed + '</b></div>' +
        '<div class="field"><i>在庫未確保</i><b class="dpt-p-v red"' + idq('eb-miss') + '>' + EB_NAIVE.missed + '</b></div>',
        { w: 480, cls: 'card red hidden' }) +
      IT('eb-time', 16, 250, '<div class="hd">publish() はチェックアウトのスレッドで全ハンドラーを実行</div>' +
        '<div class="dpt-p-stack">' + EB_H.map(function (h, k) {
          return '<i class="' + ['blue', 'purple', 'green', 'amber'][k] + '" style="width:' + (h.ms / EB_SYNC * 100).toFixed(1) + '%"' +
            idq('eb-g' + k) + '>' + h.ms + '</i>';
        }).join('') + '</div>' +
        '<div class="field"><i>チェックアウトの待ち</i><b class="dpt-p-v"' + idq('eb-tw') + '>' + EB_SYNC + ' ms</b></div>' +
        '<div class="field"><i>email をキューへ移動</i><b class="dpt-p-v green">' + EB_ASYNC + ' ms</b></div>',
        { w: 480, cls: 'card blue hidden' }) +
      moral('eb-moral', 'イベントバス：事実を発行し、モジュールに購読させ、各ハンドラーを隔離する'),
    steps: [
      step(undefined, 'Brightcart では以前、チェックアウトが email、stats、stock を<b>直接</b>呼んでいました。3 つのサービスに依存し、新機能のたびにチェックアウトを編集していました。', function (a) {
        a.show('eb-co eb-h0 eb-h1 eb-h2');
        a.draw('eb-d0 eb-d1 eb-d2');
        a.text('eb-dep', '3 サービス'); tone(a, 'eb-dep', 'red');
      }, 3000),
      step([0], '今はチェックアウトが事実を告知するだけです。<b>OrderPlaced</b> イベントという、変更されない小さなレコードです。', function (a) {
        a.rm('eb-d0 eb-d1 eb-d2', 'drawn');
        a.show('eb-evt'); a.flash('eb-evt');
      }, 2400),
      step([2, 3, 4, 7, 8, 9, 21, 22, 23], '各モジュールは、バス上のイベント型を<b>購読</b>します。バスは型ごとにハンドラーのリストを、購読された順に保持します。', function (a) {
        a.show('eb-bus');
        range(3).forEach(function (k) { a.later(k * 200, function () { a.draw('eb-w' + k); a.flash('eb-c' + k); }); });
      }, 2800),
      step([24, 11, 12, 13], 'チェックアウトは 1 回発行するだけです。依存先はバス 1 つになり、バスがその型のハンドラーをすべて呼び出します。', function (a) {
        a.draw('eb-wc');
        a.set('eb-dep', '1 バス'); tone(a, 'eb-dep', 'green');
        a.send('eb-evt', 'eb-bus', 'publish');
      }, 2600),
      step([14], '注文 ' + EB_EVT.id + '：バスが email、stats、stock を順に実行します。3 つとも成功します。', function (a) {
        range(3).forEach(function (k) {
          a.later(k * 300, function () {
            a.send('eb-bus', 'eb-h' + k, 'イベント');
            a.set('eb-s' + k, '✓ ' + EB_H[k].done); tone(a, 'eb-h' + k, 'green');
          });
        });
      }, 2800),
      step([12, 13, 14], '火曜日：スキーマ変更のため、<b>stats</b> が注文 #' + EB_BUG_FROM + '以降で例外を投げるようになりました。古い <code>publish()</code> には try/catch がなく、例外がループを抜けたので<b>stock が実行されませんでした</b>： ' + EB_NAIVE.missed + ' / ' + EB_ORDERS + ' 件の注文で在庫が確保されませんでした。', function (a) {
        a.set('eb-s1', '✕ 例外'); tone(a, 'eb-h1', 'red');
        a.set('eb-s2', 'スキップ'); tone(a, 'eb-h2', 'gray'); a.add('eb-h2', 'dim');
        a.show('eb-inc');
        a.text('eb-miss', String(EB_NAIVE.missed)); tone(a, 'eb-miss', 'red');
        a.flash('eb-h1', 'shake');
      }, 3800),
      step([14, 15, 16], '修正：エラーを<b>ハンドラーごとに</b>捕まえます。stats は失敗したままですが、そのイベントはリトライ用のデッドレターリストに入り、stock は実行されます。在庫未確保： ' + EB_FIX.missed + '.', function (a) {
        a.rm('eb-h2', 'dim');
        a.set('eb-s2', '✓ ' + EB_H[2].done); tone(a, 'eb-h2', 'green');
        a.set('eb-dl', String(EB_FIX.dead)); tone(a, 'eb-dl', 'amber');
        a.set('eb-miss', String(EB_FIX.missed)); tone(a, 'eb-miss', 'green');
      }, 3200),
      step([21, 22, 23], 'ロイヤルティチームは <code>bus.on(…)</code> を 1 行足して、4 つ目のハンドラーを追加します。チェックアウトには手を入れません。依存先は 1 つのままです。', function (a) {
        a.hide('eb-inc');
        a.set('eb-s1', '✓ ' + EB_H[1].done + ' （修正済み）'); tone(a, 'eb-h1', 'green');
        a.show('eb-h3 eb-c3'); a.draw('eb-w3');
        a.later(400, function () { a.set('eb-s3', '✓ ' + EB_H[3].done); tone(a, 'eb-h3', 'green'); });
        a.flash('eb-dep');
      }, 2800),
      step([11, 12, 13, 14], 'トレードオフ：このバスは<b>同期</b>です。チェックアウトは ' + EB_H.length + ' 個のハンドラーすべてを待ち、 ' + EB_SYNC + ' ms かかります。email をキュー経由で送れば、短縮されて ' + EB_ASYNC + ' ms。', function (a) {
        a.hide('eb-inc'); a.show('eb-time');
        a.set('eb-ms', EB_SYNC + ' ms');
        a.later(800, function () { a.add('eb-g0', 'dpt-p-off'); a.set('eb-ms', EB_ASYNC + ' ms'); });
      }, 3400),
      step([0, 24], 'モジュールは独立したままです。発行側は購読側を知らず、1 つの不具合ハンドラーがほかを止めることもありません。', function (a) {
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
    ['新しい型', apTypes(AP_BEFORE), apTypes(AP_AFTER)],
    ['行数', AP_BEFORE.length, AP_AFTER.length],
    ['計算までのホップ数', AP_HOPS[0], AP_HOPS[1]]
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
    { m: 0, name: '全品 10% 引き', shape: 'pct' },
    { m: 2, name: '会員：15% 引き', shape: 'pct' },
    { m: 5, name: '3 冊買うと 2 冊分', shape: 'multi' },
    { m: 7, name: 'まとめ買い：10 冊超で 5% 引き', shape: 'tier' }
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
    ['DiscountFactory', 'blue', '製品 1 つ'],
    ['«interface» DiscountStrategy', 'purple', '実装 1 つ'],
    ['TenPercent', 'green', '名前が実態と違う'],
    ['Settings.INSTANCE', 'red', 'グローバル状態']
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
    level: 'pro', id: 'pt-anti-patterns', title: 'パターンが害になるとき', pillar: 'コードレビュー', file: 'Discount.java',
    tag: 'パターンは部品を増やします。変化が単に起こりうるだけでなく<b>実際に</b>あるときに使い、ホップを増やすだけになったら取り除きます。',
    code: AP_CODE.join('\n'),
    html: svg(
      wire('ap-w0', 'M 70 94 L 70 108') +
      wire('ap-w1', 'M 70 152 L 70 168') +
      wire('ap-w2', 'M 70 212 L 70 228') +
      wire('ap-w3', 'M 70 272 L 70 288', { cls: 'dpt-p-read' })
    ) +
      IT('ap-pr', 16, 36, '<span class="region-l">PR #212 · Fernhill Books</span>', { w: 388, h: 352, cls: 'region hidden' }) +
      IT('ap-ck', 40, 66, 'checkout', { cls: 'chip blue hidden' }) +
      IT('ap-hop', 200, 66, 'ホップ: <b' + idq('ap-hn') + '>0</b>', { cls: 'chip gray hidden' }) +
      AP_BOX.map(function (b, k) {
        return IT('ap-b' + k, 40, apBoxY(k), b[0], { w: 250, h: 42, cls: 'card dpt-p-box ' + b[1] + ' hidden' }) +
          IT('ap-g' + k, 300, apBoxY(k) + 8, b[2], { cls: 'badge amber hidden' });
      }).join('') +
      IT('ap-fn', 40, 102, '<div class="hd">static int discount(cents, pct)</div>' +
        '<div class="field"><i>本体</i><b>cents - cents * pct / 100</b></div>', { w: 340, cls: 'card green hidden' }) +
      IT('ap-tl', 40, 186, '<div class="hd">7 か月間の割引ルール</div>' +
        AP_RULES.map(function (r, k) {
          return '<div class="dpt-p-tl hidden"' + idq('ap-r' + k) + '><i>m' + r.m + '</i><span>' + r.name + '</span>' +
            '<b class="' + (AP_NEW[k] ? 'amber' : 'gray') + '">' + (AP_NEW[k] ? '新しい形' : '同じ関数') + '</b></div>';
        }).join('') +
        '<div class="dpt-p-verdict hidden"' + idq('ap-tv') + '> ' + AP_RULES[AP_EXTRACT].m + 'か月目、3 つ目の形：Strategy を使う</div>',
        { w: 340, cls: 'card purple hidden' }) +
      IT('ap-met', 420, 36, '<div class="hd">レビューの指標</div>' +
        '<div class="dpt-p-mrow dpt-p-mh"><i></i><span>PR #212</span><span>修正後</span></div>' +
        AP_M.map(function (m, k) {
          return '<div class="dpt-p-mrow"><i>' + m[0] + '</i><span' + idq('ap-m' + k + 'b') + '>–</span><span' + idq('ap-m' + k + 'a') + '>–</span></div>';
        }).join(''), { w: 364, cls: 'card amber hidden' }) +
      IT('ap-tst', 420, 210, '<div class="hd">テスト実行 · 毎回新しい JVM</div>' +
        AP_ORD.map(function (o, k) {
          return '<div class="field"><i>' + o.join(' → ') + '</i><b class="dpt-p-v"' + idq('ap-tr' + k) + '>–</b></div>';
        }).join(''), { w: 364, cls: 'card blue hidden' }) +
      moral('ap-moral', 'パターンは目的ではなく道具：シンプルに始め、変化が本物になったらリファクタリングする'),
    steps: [
      step([0], 'Fernhill Books のプルリクエストが求めているのは 1 つだけ、10% 割引です。ところが付いてくるのは <b>' + AP_M[0][1] + ' 個の新しい型</b>です。', function (a) {
        a.show('ap-pr ap-ck ap-met');
        AP_BOX.forEach(function (b, k) { a.later(k * 180, function () { a.show('ap-b' + k); }); });
      }, 2800),
      step([11, 12, 13, 1, 2, 6, 8], '計算の 1 行を見つけるために、読み手は checkout → factory → interface → TenPercent とたどります：<b>' + AP_HOPS[0] + ' ホップ</b>。', function (a) {
        a.show('ap-hop'); a.set('ap-hn', '0');
        range(3).forEach(function (k) {
          a.later(k * 350, function () { a.draw('ap-w' + k); a.set('ap-hn', String(k + 1)); });
        });
        a.later(1050, function () { a.add('ap-b2', 'glow'); });
      }, 3000),
      step([11, 12, 13, 14, 1, 4, 5], '<b>1 つ</b>の製品しか作らないファクトリーや、実装が <b>1 つ</b>しかない strategy は、手順を増やすだけで、まだ選択肢を生みません。レビュアーはこれを<b>疑わしき一般化（speculative generality）</b>と呼びます。', function (a) {
        a.rm('ap-b2', 'glow');
        a.show('ap-g0 ap-g1');
      }, 3000),
      step([7, 16, 17], 'さらに悪いことに、<code>TenPercent</code> は可変フィールドを持つ <b>Singleton</b> から率を読みます。どのコードからでも変更できるので、「TenPercent」が 10% とは限りません。', function (a) {
        a.draw('ap-w3'); a.show('ap-b3 ap-g2 ap-g3');
        a.flash('ap-b3', 'shake');
      }, 3000),
      step([16, 17], 'そのためテストが<b>不安定（flaky）</b>になります。testMember は率を 50 に設定します。それを先に実行すると、testPrice は 900 ではなく 500 になります。逆の順なら両方とも通ります。', function (a) {
        a.show('ap-tst'); apTests(a, 0);
      }, 3400),
      step([1, 4, 11, 16], 'レビューでコストを数えます。1 つのルールのために型が ' + AP_M[0][1] + ' 個、コードが ' + AP_M[1][1] + ' 行、読むのに ' + AP_HOPS[0] + ' ホップかかり、さらにテスト間で状態を共有しています。', function (a) {
        AP_M.forEach(function (m, k) { a.later(k * 200, function () { a.set('ap-m' + k + 'b', String(m[1])); tone(a, 'ap-m' + k + 'b', 'red'); }); });
      }, 3000),
      step([19, 20, 21, 22, 23], '修正は、率を引数に取る純粋関数 1 つです：新しい型は ' + AP_M[0][2] + ' 個、 ' + AP_M[1][2] + ' 行、' + AP_HOPS[1] + ' ホップで、テストはどの順でも通ります。', function (a) {
        a.hide('ap-b0 ap-b1 ap-b2 ap-b3 ap-g0 ap-g1 ap-g2 ap-g3');
        a.rm('ap-w0 ap-w1 ap-w2 ap-w3', 'drawn');
        a.show('ap-fn'); a.set('ap-hn', String(AP_HOPS[1]));
        AP_M.forEach(function (m, k) { a.set('ap-m' + k + 'a', String(m[2])); tone(a, 'ap-m' + k + 'a', 'green'); });
        apTests(a, 1);
      }, 3400),
      step([20, 21, 22], 'パターンは必要が本物になってから足します。15% の会員価格は<b>同じ関数</b>です。ルールの<b>形</b>が 3 種類目になる ' + AP_RULES[AP_EXTRACT].m + 'か月目に、Strategy は元が取れます。これが<b>3 の法則</b>です。', function (a) {
        a.show('ap-tl');
        AP_RULES.forEach(function (r, k) { a.later(k * 250, function () { a.show('ap-r' + k); }); });
        a.later(AP_RULES.length * 250, function () { a.show('ap-tv'); });
      }, 3600),
      step([0, 19], 'よいレビューは「このパターンで今日何が得られるのか？」と問います。答えが「何もない」なら、コードはシンプルなままにします。', function (a) {
        a.show('ap-moral');
      }, 3600)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pt-plugin-system': {
      facts: [
        ['含まれるパターン', 'Strategy（各エクスポーター）+ レジストリ（マップベースの Factory）+ プラグイン契約としてのインターフェース'],
        ['ディスカバリー', 'Java の <code>ServiceLoader</code> は各 jar の <code>META-INF/services</code> ファイルを読みます。フレームワークはアノテーションや設定リストを使います'],
        ['開放/閉鎖', 'コアは編集に対して閉じ、拡張に対して開いています。新しい振る舞いは新しいクラスとして加わります'],
        ['早く失敗させる（fail fast）', '重複キーや不正なプラグインは起動時に拒否します。そこならエラーは安く済み、わかりやすいからです']
      ],
      pitfalls: [
        'プラグインにコアの内部まで触らせること。プラグイン API は公開の契約なので、小さく保ち、バージョン管理します。',
        '既存のキーを黙って置き換えること。そうすると、得られるエクスポーターが jar の読み込み順で決まってしまいます。',
        '例外を投げるプラグインはホストを落としかねません。プラグインごとにエラーを捕まえ、遅いものにはタイムアウトも検討します。'
      ],
      uses: [
        'IDE やエディターの拡張機能、ブラウザー拡張機能、ビルドツールのプラグイン。',
        '<code>ServiceLoader</code> を通じて自分自身を登録する JDBC ドライバー。',
        '業務アプリの決済プロバイダー、エクスポート形式、通知チャネル。'
      ],
      interview: [
        { q: '自分のコードを編集せずに、ほかのチームが機能を追加できるようにするにはどうしますか？', a: 'プラグイン契約として小さなインターフェースを定義し、起動時に実装を検出し（ServiceLoader、設定、アノテーション）、キーごとにマップへ登録して、実行時にキーで引きます。キーを検証し、衝突したらすぐに失敗させます。' },
        { q: 'プラグインレジストリは、switch ベースのファクトリーとどう違いますか？', a: 'switch は新しい型のたびに編集してリリースする必要があります。レジストリは外から埋められるので、型を追加してもコアの変更もコアのリリースも要りません。' },
        { q: 'プラグインにはどんなリスクがありますか？', a: 'API とのバージョン不一致、ホストをクラッシュさせたりハングさせたりするプラグイン、サードパーティーのコードによるセキュリティリスク、責任の所在の曖昧さです。API をバージョン管理し、障害を隔離し、読み込むものをレビューします。' }
      ]
    },
    'pt-retry-circuit-breaker': {
      facts: [
        ['リトライ', '短い一時的な障害なら、失敗した呼び出しを数回繰り返します。毎回待ち時間を延ばし（指数バックオフ）、ランダムなジッターを加えます'],
        ['サーキットブレーカー', 'CLOSED（呼び出しを通す）→ N 回失敗で OPEN（即座に失敗）→ クールダウン後に HALF_OPEN（プローブ 1 回）→ CLOSED または OPEN'],
        ['フォールバック', '呼び出しが失敗したときの安全な既定値：キャッシュした値、固定料金、わかりやすいメッセージ'],
        ['形', 'ブレーカーは Proxy です。呼び出しのシグネチャは同じで、本物の呼び出しの周りに制御を加えます']
      ],
      pitfalls: [
        'べき等でない呼び出し（「カードに請求」など）をべき等キーなしでリトライすること。二重請求になりかねません。',
        'あらゆる層でのリトライ：3 回 × 3 層 = すでに苦しんでいるサービスへの 27 回の呼び出し。',
        'タイムアウトなし：タイムアウトがないと、遅いサービスがスレッドを占有し続け、ブレーカーは失敗を一度も数えません。'
      ],
      uses: [
        'マイクロサービス間の呼び出しや、サードパーティー API の呼び出し。',
        'フェイルオーバー中のデータベースクライアントやキャッシュクライアント。',
        'Java の Resilience4j や .NET の Polly などのライブラリーが、これらのパターンを実装しています。'
      ],
      interview: [
        { q: 'すでにリトライしているのに、なぜサーキットブレーカーを使うのですか？', a: 'リトライは短い不調には効きますが、障害中は負荷を何倍にも増やし、ユーザーをタイムアウトまで待たせます。ブレーカーは障害に気づくとフォールバックですぐに失敗させ、サービスに回復する時間を与え、閉じる前にプローブで確かめます。' },
        { q: 'HALF_OPEN 状態は何のためにありますか？', a: 'クールダウン後、ブレーカーは試行の呼び出しを 1 回だけ通します。成功すれば閉じ、失敗すれば再び開くので、まだ壊れているサービスに呼び出しが殺到しません。' },
        { q: 'なぜバックオフにジッターを加えるのですか？', a: '多くのクライアントが同時に失敗して同じスケジュールでリトライすると、サービスに波のように押し寄せます。ランダムなジッターでリトライを分散させます。' }
      ]
    },
    'pt-event-bus': {
      facts: [
        ['考え方', '発行側は型ごとにイベントを投稿し、購読側は型ごとに登録します。どちらも相手を知りません'],
        ['Observer との関係', 'Observer は subject とその observer を直接結びます。バスは多くのイベント型を扱う共有の仲介役です'],
        ['同期 vs 非同期', 'プロセス内のバスは呼び出し元のスレッドでハンドラーを実行します。キューやブローカー（例：Kafka）は後で別の場所で実行します'],
        ['デッドレター', 'ハンドラーが処理できなかったイベント。調査とリトライのために保持します']
      ],
      pitfalls: [
        '見えない制御フロー：発行側を読んでも、誰がイベントに反応するかはわかりません。イベント ID をログに残し、購読者の一覧を管理します。',
        '障害の例のように、1 つの失敗するハンドラーがほかを止めること。または 1 つの遅いハンドラーがすべての発行を遅くすること。',
        '運ぶ情報が少なすぎる（ハンドラーがデータを問い合わせ直す）イベントや、多すぎる（非公開の内部情報が漏れる）イベント。'
      ],
      uses: [
        'モジュラーモノリス内のドメインイベント（OrderPlaced、UserSignedUp など）。',
        'コンポーネント間でメッセージを受け渡す UI フレームワーク。',
        'メッセージブローカーを通じてイベントを共有するマイクロサービス。'
      ],
      interview: [
        { q: '直接呼び出しではなくイベントバスを選ぶのはどんなときですか？', a: '独立した複数のモジュールが同じ事実に反応し、発行側がそれらを知るべきでも待つべきでもないときです。呼び出し側が結果を必要とするなら、直接呼び出しのほうが明快です。' },
        { q: '1 つの購読者がほかを壊さないようにするにはどうしますか？', a: 'ハンドラーごとにエラーを捕まえ、失敗したイベントをリトライ用のデッドレターリストやキューに送り、それをアラートの対象にします。遅いハンドラーは非同期キューに移します。' },
        { q: 'ハンドラーにとって「at-least-once（少なくとも 1 回）配信」とは何を意味しますか？', a: 'イベントは複数回届くことがあるので、ハンドラーはべき等でなければなりません。たとえば処理済みのイベント ID を記録しておきます。' }
      ]
    },
    'pt-anti-patterns': {
      facts: [
        ['疑わしき一般化', '来ないかもしれない変化のために作られた抽象化。どれも読み手にとってホップを 1 つ増やします'],
        ['状態を持つ Singleton', 'グローバルな可変状態：隠れた結合と、実行順によって通ったり落ちたりするテスト'],
        ['3 の法則', '1 回目の重複は許し、3 つ目の実例で本当に変わる部分がわかったら抽象化します'],
        ['YAGNI', '「You aren’t gonna need it（それはきっと必要ない）」：今日の必要に合わせて作り、コードを変えやすく保ちます']
      ],
      pitfalls: [
        'すべてのクラス名にパターン名を入れること（FooFactoryStrategyProvider）。何をするかで名付けるべきです。',
        '実際に使われているパターンを取り除くこと。単純化する前に、実際のバリエーションを数えます。',
        'パターンを、特定の問題への答えではなく、良い設計のチェックリストとして扱うこと。'
      ],
      uses: [
        'コードレビュー：間接層ごとに、今日何が得られるかを問う。',
        'レガシーコードのリファクタリング：1 回しか使わないファクトリーや、実装が 1 つのインターフェースをインライン化する。',
        '設計の議論：まず実際のバリエーションを挙げてから、パターンを選ぶ。'
      ],
      interview: [
        { q: 'デザインパターンの悪い使い方の例を挙げてください。', a: '可変の設定を持つ Singleton です。グローバル状態であり、呼び出し側を具象クラスに結びつけ、テストを実行順に依存させます。値を引数で渡すか、共有インスタンスを 1 つ注入すれば解決します。' },
        { q: 'Strategy パターンはいつ導入しますか？', a: '呼び出し側が選ぶ実際のアルゴリズムが複数あるとき、たいていは 3 つ目の異なるバリエーションが現れたときです。それまでは、引数を取る関数のほうがシンプルです。' },
        { q: 'レビューで過剰設計をどう見抜きますか？', a: '実装が 1 つしかないインターフェース、1 つしか作らないファクトリー、単純なロジックにたどり着くまでの多くのホップ、仮定の将来の必要のために書かれたコードです。' }
      ]
    }
  });
})();
