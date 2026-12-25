/* Rust Basics track: Real world lessons (level 'pro'). Uses the stage kit window.RSK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in Japanese.
 * Every class and id starts with rs- (CSS: realworld.css).
 * Kitsune Pay, Minato Ticket, Naniwa Freight, their people and all their figures are fictional examples. */
(function () {
  'use strict';
  var K = window.RSK, I = K.I, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 10. Cargo and CI on a team ======================= */
  var P1 = { DEBUG_S: 9.6, RELEASE_S: 0.8, TESTS: 38 };
  P1.SPEEDUP = Math.round(P1.DEBUG_S / P1.RELEASE_S);
  K.check(P1.SPEEDUP === 12, 'cargo-team-workflow');
  var CP1 = { code: {
    tree: ['fare-api/', '  Cargo.toml', '  src/main.rs'].join('\n'),
    dep: 'fare-rules = "1.2"', vers: [['1.1.9', 0], ['1.2.0', 1], ['1.7.3', 1], ['2.0.0', 0]],
    lock: 'Cargo.lock → fare-rules 1.7.3 (exact)', pr: 'PR #42',
    gates: ['cargo fmt', 'cargo clippy', 'cargo test', 'build --release'],
    lint: 'warning: unneeded `return` statement', tests: P1.TESTS + ' passed',
    dbg: 'debug   ' + P1.DEBUG_S + ' s', rel: 'release ' + P1.RELEASE_S + ' s'
  } };
  var RP1 = function (a, k) {
    K.vis(a, k, {
      'rs-p1-tree': 0, 'rs-p1-dep': 1, 'rs-p1-lock': 2,
      'rs-p1-pr rs-p1-g0 rs-p1-g1 rs-p1-g2 rs-p1-g3 rs-p1-w0 rs-p1-w1 rs-p1-w2 rs-p1-w3': 3,
      'rs-p1-lint': [5, 5], 'rs-p1-n6': [6, 6], 'rs-p1-perf': 7, 'rs-p1-moral': 8
    });
    var g = [k >= 4 ? 'green' : 'gray', k === 5 ? 'red' : k >= 6 ? 'green' : 'gray', k >= 6 ? 'green' : 'gray', k >= 7 ? 'green' : 'gray'];
    g.forEach(function (t, i) { K.tone(a, 'rs-p1-g' + i, t); K.wtone(a, 'rs-p1-w' + i, t === 'green' ? 'rs-ok' : t === 'red' ? 'rs-bad' : ''); });
    a.text('rs-p1-g2s', k >= 6 ? K.esc(CP1.code.tests) : '');
    K.tone(a, 'rs-p1-pr', k === 5 ? 'red' : k >= 8 ? 'green' : 'purple');
    a.text('rs-p1-prs', k === 5 ? 'blocked' : k >= 8 ? 'ready to merge' : 'waiting for checks');
  };
  S.push({
    level: 'pro', id: 'cargo-team-workflow', title: 'A Rust Service on a Team: Cargo and CI', pillar: 'Tooling', file: 'terminal', lang: 'shell',
    tag: 'Kitsune Pay (a fictional Fukuoka start-up) ships a fare API in Rust. <b>Cargo</b> and a short CI pipeline keep six developers in step.',
    code: [
      '# Kitsune Pay (fictional), Fukuoka: fare-api',
      '$ cargo new fare-api && cd fare-api',
      '# Cargo.toml',
      '#   edition = "2024"          (Rust 1.85+)',
      '#   [dependencies]',
      '#   fare-rules = "1.2"        # >=1.2.0, <2.0.0',
      '# Cargo.lock pins exact versions: commit it',
      '$ cargo fmt --check            # one code style',
      '$ cargo clippy -- -D warnings  # lints = errors',
      '$ cargo test                   # unit + doc tests',
      '$ cargo build --release        # optimised',
      '# CI runs lines 8-10 on every pull request'
    ].join('\n'),
    html: svg([0, 1, 2, 3].map(function (i) { return wire('rs-p1-w' + i, 'M ' + (i === 0 ? 120 : 172 + (i - 1) * 150 + 128) + ' 252 L ' + (166 + i * 150) + ' 252'); }).join('')) +
      K.box('rs-p1-tree', 30, 30, 220, K.hd('project') + K.code(CP1.code.tree), 'gray') +
      K.box('rs-p1-dep', 280, 24, 490, K.hd(CP1.code.dep) + '<div class="rs-cells">' +
        CP1.code.vers.map(function (v) { return '<span class="' + (v[1] ? 'green' : 'red') + '">' + v[0] + (v[1] ? ' ✓' : ' ✗') + '</span>'; }).join('') + '</div>' +
        K.sub('Caret rule: any compatible 1.x release from 1.2.0 up, never 2.0'), 'blue') +
      K.box('rs-p1-lock', 280, 134, 490, K.code(CP1.code.lock) + K.sub('The same versions on every laptop and in CI.'), 'purple') +
      I('rs-p1-pr', 30, 228, '<div class="rs-hd">' + K.esc(CP1.code.pr) + '</div><div class="rs-sub" id="rs-p1-prs"></div>', { w: 90, cls: 'card purple hidden' }) +
      CP1.code.gates.map(function (t, i) {
        return K.box('rs-p1-g' + i, 170 + i * 150, 228, 130, K.code(t) + '<div class="rs-sub" id="rs-p1-g' + i + 's"></div>');
      }).join('') +
      K.err('rs-p1-lint', 170, 306, 600, K.esc(CP1.code.lint) + K.sub('With -D warnings every warning fails the build, so the PR is blocked until it is fixed.')) +
      K.note('rs-p1-n6', 170, 306, 600, 'The fix is one line. Format, lint and tests now pass, so a reviewer can focus on the design, not the style.', 'green') +
      K.box('rs-p1-perf', 170, 300, 600, '<div class="rs-hd">Pricing 1,000,000 fares (team benchmark)</div>' +
        '<div class="rs-row"><b style="width:130px">' + K.esc(CP1.code.dbg) + '</b><span class="rs-pbar" style="width:396px"></span></div>' +
        '<div class="rs-row"><b style="width:130px">' + K.esc(CP1.code.rel) + '</b><span class="rs-pbar green" style="width:33px"></span></div>', 'green') +
      K.moral('rs-p1-moral', 'Let the tools enforce the boring rules, so reviews can focus on design'),
    steps: K.steps(RP1, [
      [[1], '<b>cargo new</b> creates a project: Cargo.toml for settings and dependencies, src/main.rs for code. One tool builds, tests and documents it.', 3800],
      [[3, 4, 5], 'A dependency like <b>"1.2"</b> is a caret range: any 1.x from 1.2.0 up is accepted, 2.0.0 is not, because a major bump may break the API.', 4200],
      [[6], '<b>Cargo.lock</b> records the exact versions chosen. Commit it for applications, so every build uses the same code.', 3600],
      [[11], 'Pull request #42 arrives. CI runs four gates in order, and the merge button stays grey until all are green.', 3400],
      [[7], '<b>cargo fmt --check</b>: rustfmt gives the whole team one code style, so style never comes up in review.', 3400],
      [[8], '<b>cargo clippy</b> finds an unneeded return. With <b>-D warnings</b>, a warning fails the build: the PR is blocked.', 3800, 'rs-p1-lint'],
      [[9], 'After a one-line fix, <b>cargo test</b> runs all 38 tests, including the examples in the doc comments.', 3600],
      [[10], 'Debug builds compile fast for development; <b>--release</b> turns on optimisations. In the team benchmark: 9.6 s vs 0.8 s, about 12× faster.', 4200],
      [[3], 'Editions such as <b>2024</b> (Rust 1.85 and later) let the language evolve without breaking older crates: each crate picks its edition.', 3800]
    ])
  });

  /* ======================= 11. Incident: the unwrap() that stopped ticketing ======================= */
  var P2 = { ERR: [0, 0, 0, 4, 31, 58, 62, 60, 12, 1], FLAG_AT: 8 };
  P2.PEAK = Math.max.apply(null, P2.ERR);
  K.check(P2.PEAK === 62 && P2.ERR.indexOf(P2.PEAK) === 6, 'incident-unwrap');
  var CP2 = { code: {
    ok: '"3500"', bad: '"¥3,500"', free: '"free"', panic: 'panic: ParseIntError',
    good: 'Ok(3500)', q: 'Err(BadPrice("free"))',
    test: ['test feed_prices ... ok', 'test result: ok. 1 passed'],
    times: P2.ERR.map(function (_, i) { return '10:0' + i; })
  } };
  var LB2 = { feed: 'partner feed', worker: 'price-sync worker', co: 'checkout' };
  var PM2 = [['deny clippy::unwrap_used in CI', 'Sato'], ['Contract tests with the partner', 'Lin'], ['Alert on more than 3 restarts a minute', 'Mori']];
  var BARX = function (i) { return 60 + i * 70; };
  var BARH = function (v) { return Math.round(v * 1.6); };
  var RP2 = function (a, k) {
    var chart = k === 3 || k === 4;
    K.vis(a, k, {
      'rs-p2-feed rs-p2-wk rs-p2-co rs-p2-l0 rs-p2-l1': function () { return !chart && k <= 6; },
      'rs-p2-in': function () { return k >= 1 && k <= 2; }, 'rs-p2-pan rs-p2-loop': [2, 2],
      'rs-p2-ax': function () { return chart; }, 'rs-p2-peak': function () { return chart; },
      'rs-p2-flag': [4, 4], 'rs-p2-fixin rs-p2-good rs-p2-freein rs-p2-qq': [5, 6], 'rs-p2-tests': [6, 6],
      'rs-p2-pm': 7, 'rs-p2-moral': 8
    });
    P2.ERR.forEach(function (v, i) {
      K.on(a, 'rs-p2-b' + i + ' rs-p2-t' + i, chart && (i < P2.FLAG_AT || k === 4));
    });
    a.text('rs-p2-in', K.esc(k === 2 ? CP2.code.bad : CP2.code.ok));
    K.tone(a, 'rs-p2-in', k === 2 ? 'red' : 'green');
    K.tone(a, 'rs-p2-wk', k === 2 ? 'red' : k >= 5 ? 'green' : 'blue');
    K.wtone(a, 'rs-p2-l0 rs-p2-l1', k === 2 ? 'rs-bad' : k === 1 || k >= 5 ? 'rs-ok' : '');
  };
  S.push({
    level: 'pro', id: 'incident-unwrap', title: 'Incident: One unwrap() Stops Ticket Sales', pillar: 'Incidents', file: 'feed.rs',
    tag: 'At Minato Ticket (fictional, Tokyo) a partner sent prices as "¥3,500". One <b>unwrap()</b> turned bad input into an outage on sale day.',
    code: [
      '// before: price from a partner feed',
      'fn price_yen(raw: &str) -> u32 {',
      '    raw.parse().unwrap()   // "¥3,500" panics',
      '}',
      '',
      '// after: bad input is a value, not a crash',
      '#[derive(Debug, PartialEq)]',
      'enum FeedError { BadPrice(String) }',
      '',
      'fn price_yen_safe(raw: &str)',
      '    -> Result<u32, FeedError> {',
      "    let s = raw.trim().trim_start_matches('¥')",
      "        .replace(',', \"\");",
      '    s.parse()',
      '        .map_err(|_| FeedError::BadPrice(raw.into()))',
      '}',
      '#[test]',
      'fn feed_prices() {',
      '    assert_eq!(price_yen_safe("¥3,500"), Ok(3500));',
      '    assert!(price_yen_safe("free").is_err());',
      '}',
      '// lib.rs: #![deny(clippy::unwrap_used)]'
    ].join('\n'),
    html: svg(wire('rs-p2-l0', 'M 192 66 L 296 66') + wire('rs-p2-l1', 'M 502 66 L 596 66') +
        wire('rs-p2-ax', 'M 40 282 L 760 282', { marker: 'none' })) +
      K.box('rs-p2-feed', 30, 40, 160, K.hd(LB2.feed) + K.sub('prices as text'), 'gray') +
      K.box('rs-p2-wk', 300, 40, 200, K.hd(LB2.worker) + K.sub('Rust service'), 'blue') +
      K.box('rs-p2-co', 600, 40, 170, K.hd(LB2.co) + K.sub('sale opens 10:00 JST'), 'gray') +
      K.chip('rs-p2-in', 30, 130, '', 'green') +
      K.chip('rs-p2-pan', 300, 130, K.esc(CP2.code.panic), 'red') +
      K.note('rs-p2-loop', 300, 176, 470, 'The worker restarts, reads the <b>same item</b> again and panics again: a crash loop. No prices reach checkout.', 'red') +
      P2.ERR.map(function (v, i) {
        return I('rs-p2-b' + i, BARX(i), 282 - BARH(v), '', { w: 40, h: Math.max(BARH(v), 2), cls: 'rs-barv ' + (i >= P2.FLAG_AT ? 'green' : 'red') + ' hidden' }) +
          I('rs-p2-t' + i, BARX(i) - 4, 290, '<span>' + CP2.code.times[i] + '</span><b>' + v + '%</b>', { w: 48, cls: 'rs-tick hidden' });
      }).join('') +
      K.chip('rs-p2-peak', 30, 40, 'Checkout errors per minute · peak ' + P2.PEAK + '%', 'red') +
      K.note('rs-p2-flag', 360, 80, 410, '<b>10:08</b>: switch the partner feed off with a feature flag. Mitigate first, fix second.', 'green') +
      K.chip('rs-p2-fixin', 30, 136, K.esc(CP2.code.bad), 'amber') + K.chip('rs-p2-good', 600, 136, K.esc(CP2.code.good), 'green') +
      K.chip('rs-p2-freein', 30, 186, K.esc(CP2.code.free), 'amber') + K.chip('rs-p2-qq', 300, 186, K.esc(CP2.code.q) + ' <span>→ to the quarantine list</span>', 'red') +
      K.box('rs-p2-tests', 300, 240, 470, CP2.code.test.map(function (t) { return K.code(t); }).join(''), 'green') +
      K.box('rs-p2-pm', 110, 150, 580, '<div class="rs-hd">Blameless postmortem: actions</div>' +
        PM2.map(function (r, i) { return K.field('rs-p2-a' + i, (i + 1) + '. ' + r[0], r[1]); }).join(''), 'purple') +
      K.moral('rs-p2-moral', 'In a service, a panic is an outage: make bad input a value, not a crash'),
    steps: K.steps(RP2, [
      [[0], 'Sale day at Minato Ticket. A partner feed sends prices as text, a Rust worker parses them, and checkout opens at <b>10:00 JST</b>.', 3800],
      [[1, 2], 'For months every price looked like <b>"3500"</b>. parse() succeeds, and unwrap() quietly takes the number.', 3400],
      [[2], 'At 10:03 the partner sends <b>"¥3,500"</b>. parse() returns Err, unwrap() panics, and the worker crashes, again and again.', 4000, 'rs-p2-pan'],
      [[2], 'Checkout errors climb to <b>62%</b> of requests within four minutes. Customers queue on a sale they cannot complete.', 3800, 'rs-p2-peak'],
      [[2], 'At 10:08 the on-call engineer switches the partner feed off with a flag. Errors fall at once: <b>mitigate first</b>, then fix.', 4000, 'rs-p2-flag'],
      [[6, 7, 9, 10, 11, 12, 13, 14], 'The fix returns a <b>Result</b>. It strips "¥" and commas, and anything still unreadable becomes Err(BadPrice) and goes to a quarantine list, not a panic.', 4400],
      [[16, 17, 18, 19], 'A test pins both cases: "¥3,500" gives Ok(3500), "free" gives an error. The incident can never come back silently.', 3800, 'rs-p2-tests'],
      [[21], 'The postmortem is <b>blameless</b>: it asks how the system allowed this. Actions get owners: a lint, contract tests and an alert.', 4200],
      [[2], 'unwrap() is fine in tests and quick scripts. In a service, every input you do not control should be handled as a Result.', 3600]
    ])
  });

  /* ======================= 12. Rewrite in Rust? Start with the hot path ======================= */
  var P3 = { P99: 420, SLO: 200, HOT: 0.7, HOT_NEW: 34, W: [4, 3, 2, 1],
    OPT: [[2, 5, 5, 5], [4, 4, 4, 3], [5, 1, 1, 2]] };
  P3.SCORE = P3.OPT.map(function (o) { return o.reduce(function (s, v, i) { return s + v * P3.W[i]; }, 0); });
  P3.REST = Math.round(P3.P99 * (1 - P3.HOT));
  P3.NEW = P3.REST + P3.HOT_NEW;
  K.check(P3.SCORE.join() === '38,39,27' && P3.REST === 126 && P3.NEW === 160 && P3.NEW < P3.SLO, 'rewrite-hotpath');
  var CP3 = { code: { svc: 'route-pricer (Python)', mod: 'fastprice (Rust, PyO3)', fn: 'price_routes()' } };
  var OPT3 = ['A · Tune the Python', 'B · Rust for the hot path', 'C · Rewrite all in Rust'];
  var CRIT3 = ['Speed gain', 'Delivery risk', 'Time to ship', 'Team skills'];
  var R3 = function (a, k) {
    K.vis(a, k, {
      'rs-p3-svc': function () { return k === 0 || k === 4 || k === 5; }, 'rs-p3-prof': [0, 0], 'rs-p3-slo': function () { return k === 0 || k === 5; },
      'rs-p3-o0 rs-p3-o1 rs-p3-o2': function () { return k >= 1 && k <= 3; }, 'rs-p3-crit': [2, 3],
      'rs-p3-mod': [4, 5], 'rs-p3-cost': [6, 6], 'rs-p3-ringi': 7, 'rs-p3-moral': 8
    });
    [0, 1, 2].forEach(function (i) {
      a.text('rs-p3-o' + i + 's', k >= 3 ? (P3.SCORE[i] / 10).toFixed(1) + ' / 5' : '');
      a.text('rs-p3-o' + i + 'd', k >= 3 ? P3.OPT[i].join(' · ') : '');
      K.tone(a, 'rs-p3-o' + i, k === 3 ? (i === 1 ? 'green' : 'gray') : 'blue');
    });
    a.text('rs-p3-p99', (k === 5 ? P3.NEW : P3.P99) + ' ms');
    K.tone(a, 'rs-p3-slo', k === 5 ? 'green' : 'red');
    a.css('rs-p3-sb', 'width', Math.round((k === 5 ? P3.NEW : P3.P99) / P3.P99 * 100) + '%');
  };
  S.push({
    level: 'pro', id: 'rewrite-hotpath', title: 'Rewrite in Rust? Start With the Hot Path', pillar: 'Architecture', file: 'fastprice.rs',
    tag: 'Naniwa Freight (fictional, Osaka) has a slow Python pricing service. The team measures, compares options, and moves <b>only the hot path</b> to Rust.',
    code: [
      '// Naniwa Freight (fictional), Osaka',
      '// profiler: price_routes = 70% of time',
      'use pyo3::prelude::*;',
      '',
      '#[pyfunction]',
      'fn price_routes(km: Vec<f64>, yen_per_km: f64)',
      '    -> Vec<u64> {',
      '    km.iter()',
      '        .map(|d| (d * yen_per_km).round() as u64)',
      '        .collect()',
      '}',
      '',
      '#[pymodule]',
      "fn fastprice(m: &Bound<'_, PyModule>) -> PyResult<()> {",
      '    m.add_function(wrap_pyfunction!(price_routes, m)?)?;',
      '    Ok(())',
      '}',
      '// Python: from fastprice import price_routes'
    ].join('\n'),
    html:
      K.box('rs-p3-svc', 30, 30, 360, K.hd(CP3.code.svc) + K.sub('quotes delivery prices for the website'), 'blue') +
      K.box('rs-p3-prof', 410, 30, 360, '<div class="rs-hd">Where the time goes (profiler)</div>' +
        '<div class="rs-stack"><i class="red" style="width:70%">price_routes 70%</i><i class="gray" style="width:18%">DB</i><i class="purple" style="width:12%"></i></div>' +
        K.sub('70% in one function: a clear hot path'), 'gray') +
      K.box('rs-p3-slo', 30, 300, 740, '<div class="rs-row"><b style="width:130px">p99 latency</b><span class="rs-bar" style="flex:1"><i id="rs-p3-sb" style="width:100%"></i></span><b id="rs-p3-p99" style="width:70px;text-align:right"></b></div>' +
        K.sub('Target (SLO): ' + P3.SLO + ' ms'), 'red') +
      OPT3.map(function (t, i) { return K.box('rs-p3-o' + i, 30 + i * 250, 30, 230, '<div class="rs-hd" style="white-space:normal">' + t + '</div><div class="rs-big" id="rs-p3-o' + i + 's"></div><div class="rs-sub" id="rs-p3-o' + i + 'd"></div>', 'blue'); }).join('') +
      K.box('rs-p3-crit', 30, 150, 740, '<div class="rs-hd">Criteria and weights</div><div class="rs-cells">' +
        CRIT3.map(function (c, i) { return '<span>' + c + ' ×' + P3.W[i] + '</span>'; }).join('') + '</div>' +
        K.sub('Scores 1 to 5 per option, weighted. A cannot reach the 200 ms target even with a perfect tune.'), 'purple') +
      K.box('rs-p3-mod', 70, 120, 300, K.hd(CP3.code.mod) + K.code(CP3.code.fn) + K.sub('called from Python like any module'), 'amber') +
      K.box('rs-p3-cost', 30, 30, 740, '<div class="rs-hd">What it costs</div>' +
        K.field('rs-p3-c0', 'Build', 'maturin builds the wheels in CI') +
        K.field('rs-p3-c1', 'People', '2 of 6 engineers know Rust: pair, then review') +
        K.field('rs-p3-c2', 'Operations', 'runbook and dashboards for the new module'), 'gray') +
      K.box('rs-p3-ringi', 110, 30, 580, '<div class="rs-hd">Ringi (稟議) summary for approval</div>' +
        K.field('rs-p3-r0', 'Ask', '6 weeks, 2 engineers') +
        K.field('rs-p3-r1', 'Gain', 'p99 ' + P3.P99 + ' → ' + P3.NEW + ' ms (pilot)') +
        K.field('rs-p3-r2', 'Risk', 'new toolchain in the pipeline') +
        K.field('rs-p3-r3', 'Way back', 'flag to the Python path in minutes'), 'green') +
      K.moral('rs-p3-moral', 'Measure, move the hot path, keep a way back, then decide the rest with data'),
    steps: K.steps(R3, [
      [[0, 1], 'Naniwa Freight quotes delivery prices. p99 latency is <b>420 ms</b> against a 200 ms target, and the profiler shows <b>70%</b> of the time in one function.', 4200],
      [[0], 'Three options are on the table: tune the Python, move only the hot path to Rust, or rewrite the whole service.', 3600],
      [[0], 'The team agrees on criteria <b>before</b> scoring: speed gain counts most, then delivery risk, time to ship and team skills.', 3800],
      [[0], 'Weighted scores: A 3.8, B <b>3.9</b>, C 2.7. A and B are close, but A cannot meet the target, so <b>B</b> wins.', 4200, 'rs-p3-o1'],
      [[4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15], 'With <b>PyO3</b>, price_routes becomes a Rust function the Python code imports like any module. The rest of the service stays Python.', 4200, 'rs-p3-mod'],
      [[17], 'Pilot result: the hot path drops from 294 ms to 34 ms, and p99 to <b>160 ms</b>. The remaining 126 ms is database and network, which Rust does not fix.', 4400, 'rs-p3-slo'],
      [[2], 'It is not free: a Rust toolchain in CI, only 2 of 6 engineers who know Rust, and a new module to operate.', 3800],
      [[0], 'For approval, the lead writes a <b>ringi</b> summary: the ask, the measured gain, the risk and the way back. Decision makers see facts, not hype.', 4200],
      [[17], 'If the pilot holds in production, the team decides the next step with the same data. A full rewrite is a choice, not a default.', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cargo-team-workflow': {
      facts: [['Cargo.toml', 'Package settings, edition and dependencies'],
        ['Cargo.lock', 'Exact resolved versions; commit it for binaries and services'],
        ['Caret requirement', '"1.2" means >=1.2.0, <2.0.0 (semantic versioning)'],
        ['rustfmt / clippy', 'Official formatter and linter: cargo fmt, cargo clippy'],
        ['Editions', '2015, 2018, 2021 and 2024; each crate chooses its own']],
      pitfalls: ['Benchmarking a debug build and concluding Rust is slow.',
        'Not committing Cargo.lock for a service, so CI and production resolve different versions.',
        'Turning on every clippy lint group at once: start with the defaults and add lints on purpose.'],
      uses: ['A CI pipeline of fmt, clippy, test and build on every pull request.',
        'Workspaces that build several related crates (API, worker, shared library) together.'],
      interview: [{ q: 'What does cargo clippy -- -D warnings do in CI?', a: 'It runs the clippy linter and treats every warning as an error, so code with lint warnings cannot be merged.' },
        { q: 'Why commit Cargo.lock for an application?', a: 'It pins the exact dependency versions, so every developer, CI run and production build compiles the same code.' }]
    },
    'incident-unwrap': {
      facts: [['Crash loop', 'A process that restarts and fails again on the same input'],
        ['Mitigation', 'Stop the damage first (flag, rollback), then find the root cause'],
        ['Quarantine (dead-letter) queue', 'Where bad messages go so the rest keep flowing'],
        ['clippy::unwrap_used', 'An opt-in lint that flags every unwrap() on Option and Result'],
        ['Blameless postmortem', 'A review of how the system failed, not who to blame']],
      pitfalls: ['Fixing the parser but not the crash loop: one bad message can still stop the queue.',
        'Swallowing errors silently (unwrap_or(0)) and charging customers 0 yen.',
        'Writing a postmortem with no owners or dates for the actions.'],
      uses: ['Payment, ticketing and logistics feeds where partners send messy data.',
        'Sale-day readiness reviews before a big launch.'],
      interview: [{ q: 'A Rust service panics on bad partner input. What do you do first?', a: 'Mitigate: stop the bad input with a flag or roll back, so customers can buy again. Then fix the code to return a Result, quarantine bad items, add a test and write a blameless postmortem.' },
        { q: 'Is unwrap() always wrong?', a: 'No. It is fine in tests, prototypes and cases that truly cannot fail. In services it should not be used on input you do not control; return or handle a Result instead.' }]
    },
    'rewrite-hotpath': {
      facts: [['p99 latency', 'The time within which 99% of requests finish'],
        ['Hot path', 'The small part of the code where most of the time is spent'],
        ['PyO3', 'A Rust library for writing Python extension modules'],
        ['maturin', 'A build tool that packages PyO3 code as Python wheels'],
        ['Ringi (稟議)', 'A Japanese approval process in which a proposal document circulates for sign-off']],
      pitfalls: ['Rewriting before profiling: the slow part may be the database, not the language.',
        'A big-bang rewrite with no way back to the old path.',
        'Underestimating training and on-call readiness for a new language.'],
      uses: ['Speeding up Python data or pricing code with a small Rust extension.',
        'Replacing one high-traffic microservice at a time, measured against its SLO.'],
      interview: [{ q: 'Your team wants to rewrite a service in Rust. How do you decide?', a: 'Measure first: find the hot path and the target. Compare options with agreed weights, pilot the smallest change that can meet the target, keep a rollback, and decide further steps on the measured result.' },
        { q: 'Why did Rust not fix all of the latency in the pilot?', a: 'Only the CPU-bound hot path moved to Rust. Time spent waiting on the database and network stays the same whatever language calls them.' }]
    }
  });
})();
