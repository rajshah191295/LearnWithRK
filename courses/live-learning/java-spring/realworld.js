/* Java & Spring Boot track: Real world lessons (level 'pro'). Uses the stage kit window.TJSB from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson's R(c, k) paints the complete picture of step k, so jumping lands on the same picture as playback.
 * Every class and id starts with tjavaspring- (CSS: realworld.css). Companies, people and figures are fictional. */
(function () {
  'use strict';
  var K = window.TJSB, esc = K.esc;
  var S = [];
  var slots = function (pre, n) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<i class="tjavaspring-slot" id="tjavaspring-' + pre + i + '"></i>';
    return '<div class="tjavaspring-slots">' + h + '</div>';
  };

  /* ======================= 12. Incident: connection pool exhausted ======================= */
  var D12 = { pool: 10, save: 30, charge: 250, paid: 20, demand: 60, pods: 6, bigPool: 50, dbMax: 200, secs: 5 };
  D12.hold = D12.save + D12.charge + D12.paid;
  D12.cap = D12.pool / (D12.hold / 1000);
  D12.err = Math.round((D12.demand - D12.cap) / D12.demand * 100);
  D12.pending = Math.round((D12.demand - D12.cap) * D12.secs);
  D12.hold2 = D12.save + D12.paid;
  D12.cap2 = D12.pool / (D12.hold2 / 1000);
  D12.busy2 = D12.demand * D12.hold2 / 1000;
  if (D12.hold !== 300 || Math.floor(D12.cap) !== 33 || D12.err !== 44 || D12.pending !== 133 ||
      Math.round(D12.cap2) !== 200 || Math.round(D12.busy2) !== 3 || D12.pods * D12.bigPool <= D12.dbMax) throw new Error('pool-incident: data drifted');
  var C12 = { code: {
    alert: 'checkout p99 > 30 s\n5xx ≈ ' + D12.err + '%',
    ok: 'checkout recovered\n5xx = 0%',
    fix: 'tx { save }      ' + D12.save + ' ms\ncharge()         ' + D12.charge + ' ms  (no connection)\ntx { markPaid }  ' + D12.paid + ' ms'
  } };
  var B12 = K.mk('p12-');
  var R12 = function (c, k) {
    var fixed = k >= 6;
    c.vis(k, { 'alert': [0], 'pool': [1], 'trace': [2], 'math': [3], 'big': [4, 4], 'fix': [5], 'safe': [7, 7], 'moral': [8] });
    c.code('alertv', fixed ? C12.code.ok : C12.code.alert);
    c.tone('alert', fixed ? 'green' : 'red');
    for (var i = 0; i < D12.pool; i++) c.tone('s' + i, fixed ? (i < Math.round(D12.busy2) ? 'blue' : 'gray') : 'red');
    c.text('pav', fixed ? Math.round(D12.busy2) + ' / ' + D12.pool : D12.pool + ' / ' + D12.pool);
    c.text('ppv', fixed ? '0' : String(D12.pending));
    c.mark('pa pp', k === 1 ? 'bad' : fixed ? 'good' : '');
    c.mark('t1', k === 2 ? 'bad' : k >= 5 ? 'off' : '');
    c.mark('t3', k === 2 ? 'hot' : k >= 5 ? 'good' : '');
    c.text('t3v', (k >= 5 ? D12.hold2 : D12.hold) + ' ms');
    c.text('m0v', (fixed ? D12.hold2 : D12.hold) + ' ms');
    c.text('m1v', (fixed ? Math.round(D12.cap2) : Math.floor(D12.cap)) + ' / s');
    c.text('m2v', D12.demand + ' / s');
    c.mark('m1', k === 3 ? 'bad' : fixed ? 'good' : '');
    c.tone('pool', fixed ? 'blue' : 'red');
  };
  S.push({
    level: 'pro', id: 'pool-incident', title: 'Incident: Connection Pool Exhausted', pillar: 'Incident', file: 'CheckoutService.java',
    tag: 'A flash sale, timeouts at checkout, and a remote call hiding <b>inside a transaction</b>. Find it with metrics and fix it with arithmetic.',
    code: [
      '// Hoshizora Mart (fictional) · checkout, before the fix',
      '@Transactional',
      'public Receipt checkout(Cart cart) {',
      '  Order order = orders.save(Order.from(cart));   // DB ~30 ms',
      '  Payment p = paymentApi.charge(cart.total());   // remote ~250 ms',
      '  order.markPaid(p.id());                        // DB ~20 ms',
      '  return Receipt.of(order);',
      '}  // the connection is held for the whole method: ~300 ms',
      '// maximum-pool-size = 10 (default) → 10 ÷ 0.3 s ≈ 33 checkouts/s',
      '// connection-timeout = 30 s → "Connection is not available, request timed out"',
      '',
      '// after the fix (tx = TransactionTemplate)',
      'public Receipt checkout(Cart cart) {',
      '  Order order = tx.execute(s -> orders.save(Order.pending(cart)));     // ~30 ms',
      '  Payment p = paymentApi.charge(cart.total(), order.idempotencyKey()); // no connection',
      '  tx.executeWithoutResult(s -> orders.markPaid(order.id(), p.id()));   // ~20 ms',
      '  return Receipt.of(order);',
      '}',
      '// held 50 ms → 10 ÷ 0.05 s = 200 checkouts/s'
    ].join('\n'),
    html:
      B12.box('alert', 20, 16, 240, B12.hd('Alert · 23:58 JST') + B12.code('', 'alertv'), 'red') +
      B12.box('pool', 280, 16, 290, B12.hd('HikariCP pool · ' + D12.pool) + slots('p12-s', D12.pool) +
        B12.field('pa', 'active', '') + B12.field('pp', 'waiting threads', ''), 'red') +
      B12.box('trace', 590, 16, 190, B12.hd('Trace · checkout') +
        B12.field('t0', 'save', D12.save + ' ms') + B12.field('t1', 'charge', D12.charge + ' ms') +
        B12.field('t2', 'markPaid', D12.paid + ' ms') + B12.field('t3', 'held', ''), 'purple') +
      B12.box('math', 20, 214, 370, B12.hd('Capacity') +
        B12.field('m0', 'connection held per checkout', '') + B12.field('m1', 'pool capacity', '') + B12.field('m2', 'sale traffic', ''), 'amber') +
      B12.box('big', 410, 214, 370, B12.hd(K.f('Just raise the pool to {0}?', D12.bigPool)) +
        B12.sub(K.f('{0} pods × {1} = <b>{2}</b> connections, but the database accepts only <b>{3}</b>. The outage moves to the database.', D12.pods, D12.bigPool, D12.pods * D12.bigPool, D12.dbMax)), 'red') +
      B12.box('fix', 410, 214, 370, B12.hd('The fix') + B12.code(C12.code.fix), 'green') +
      B12.note('safe', 20, 336, 760, 'Payment outside the transaction needs a safety net: an <b>idempotency key</b> so a retry never charges twice, and PENDING orders that a job settles or cancels.', 'amber') +
      B12.moral('moral', 'Never hold a connection while you wait for someone else'),
    steps: K.steps('p12-', R12, [
      [[0], K.f('Hoshizora Mart (fictional), Tokyo. A midnight flash sale starts, and checkout requests begin to time out. About {0}% of them fail.', D12.err), 4200, 'alert'],
      [[8, 9], K.f('The pool dashboard: all <b>{0}</b> connections are busy, and {1} threads are waiting for one. Waiters give up after 30 seconds.', D12.pool, D12.pending), 4200, 'pa pp'],
      [[1, 2, 3, 4, 5, 6, 7], K.f('A trace shows why: the payment API call ({0} ms) runs <b>inside</b> the transaction, so each checkout holds a connection for {1} ms.', D12.charge, D12.hold), 4400, 't1'],
      [[8], K.f('The arithmetic: {0} connections ÷ 0.3 s ≈ <b>{1}</b> checkouts per second. The sale brings {2}. The rest wait, time out and fail.', D12.pool, Math.floor(D12.cap), D12.demand), 4400, 'm1'],
      [[8], K.f('Raising the pool is tempting, but {0} pods × {1} connections is more than the database accepts. It only moves the outage.', D12.pods, D12.bigPool), 4200, 'big'],
      [[11, 12, 13, 14, 15, 16, 17], K.f('The fix: keep the remote call <b>outside</b> any transaction. Two short transactions hold a connection for only {0} ms in total.', D12.hold2), 4200, 'fix'],
      [[18], K.f('Now {0} ÷ 0.05 s = <b>{1}</b> checkouts per second, over three times the sale traffic, with the same pool. About {2} connections are busy on average.', D12.pool, Math.round(D12.cap2), Math.round(D12.busy2)), 4400, 'm1'],
      [[14], 'Payment outside the transaction needs a safety net: an <b>idempotency key</b> so a retry never charges twice, and PENDING orders a job can settle.', 4400, 'safe'],
      [[1, 12], 'Blameless postmortem actions: alert on waiting threads in the pool, load-test before every sale, and review each @Transactional method for remote calls.', 4400]
    ])
  });

  /* ======================= 13. Upgrading a legacy app to Spring Boot 3 ======================= */
  var D13 = { imports: 182, files: 64, adapters: 1, props: 9, libs: 2, days: [3, 2, 4, 3, 3] };
  D13.total = D13.days.reduce(function (s, x) { return s + x; }, 0);
  if (D13.total !== 15 || D13.days.length !== 5) throw new Error('boot-upgrade: data drifted');
  var C13 = { code: {
    tool: ['OpenRewrite recipes', 'properties-migrator']
  } };
  var SCAN13 = [['javax.* imports', K.f('{0} in {1} files', D13.imports, D13.files)], ['WebSecurityConfigurerAdapter', K.f('{0} class', D13.adapters)],
    ['renamed properties', String(D13.props)]];
  var STAGES13 = ['Java 8 → 17', 'Boot 2.7 latest', 'javax → jakarta', 'SecurityFilterChain', 'Boot 3.x'];
  var TOOL13 = ['imports, APIs', 'renamed keys'];
  var B13 = K.mk('p13-');
  var R13 = function (c, k) {
    c.vis(k, { 's0 s1 s2 s3 s4 w0 w1 w2 w3': [0], 'scan': [1, 6], 'tool': [4, 6], 'risk': [7], 'plan': [8], 'moral': [8] });
    var done = k - 2;   // stage i is done at step i + 2
    for (var i = 0; i < 5; i++) c.tone('s' + i, done > i ? 'green' : done === i ? 'blue' : 'gray');
    for (var j = 0; j < 4; j++) c.wt('w' + j, done > j ? 'ok' : '');
    c.mark('c0', k === 4 ? 'hot' : k > 4 ? 'good' : '');
    c.mark('c1', k === 5 ? 'hot' : k > 5 ? 'good' : '');
    c.mark('c2', k === 6 ? 'hot' : '');
    c.mark('c3', '');
    c.mark('o0', k === 4 ? 'hot' : '');
    c.mark('o1', k === 6 ? 'hot' : '');
    c.mark('o2', k === 3 ? 'hot' : '');
  };
  S.push({
    level: 'pro', id: 'boot-upgrade', title: 'Upgrading a Legacy App to Boot 3', pillar: 'Migration', file: 'SecurityConfig.java',
    tag: 'A client’s Boot 2 system must move to Boot 3. Do it in <b>small, tested stages</b>, planned around the client’s calendar.',
    code: [
      '// before: Spring Boot 2.x on Java 8 (Midori Life, fictional)',
      'import javax.persistence.Entity;',
      'import javax.servlet.http.HttpServletRequest;',
      '',
      '@Configuration',
      'class SecurityConfig extends WebSecurityConfigurerAdapter {',
      '  @Override',
      '  protected void configure(HttpSecurity http) throws Exception { /* rules */ }',
      '}',
      '',
      '// after: Spring Boot 3.x on Java 17+',
      'import jakarta.persistence.Entity;',
      'import jakarta.servlet.http.HttpServletRequest;',
      '',
      '@Configuration',
      'class SecurityConfig {',
      '  @Bean',
      '  SecurityFilterChain filterChain(HttpSecurity http) throws Exception {',
      '    /* the same rules */',
      '    return http.build();',
      '  }',
      '}',
      '',
      '// temporary, while migrating (remove afterwards):',
      '// runtimeOnly "org.springframework.boot:spring-boot-properties-migrator"'
    ].join('\n'),
    html: B13.svg([0, 1, 2, 3].map(function (i) { return B13.wire('w' + i, 'M ' + (166 + i * 152) + ' 56 L ' + (176 + i * 152) + ' 56'); }).join('')) +
      STAGES13.map(function (t, i) {
        return B13.box('s' + i, 20 + i * 152, 16, 144, '<div class="tjavaspring-stage-n">' + K.f('Stage {0} · {1} d', i + 1, D13.days[i]) + '</div><div class="tjavaspring-stage-t">' + esc(t) + '</div>', 'gray');
      }).join('') +
      B13.box('scan', 20, 136, 370, B13.hd('Impact scan') +
        SCAN13.map(function (r, i) { return B13.field('c' + i, esc(r[0]), esc(r[1])); }).join('') +
        B13.field('c3', 'libraries with no Jakarta version', String(D13.libs)), 'purple') +
      B13.box('tool', 410, 136, 370, B13.hd('Helpers') +
        C13.code.tool.map(function (r, i) { return B13.field('o' + i, esc(r), TOOL13[i]); }).join('') +
        B13.field('o2', '2.7 deprecation warnings', 'fix first'), 'blue') +
      B13.box('risk', 20, 136, 370, B13.hd('Risks') +
        B13.field('k0', 'library with no Jakarta version', 'replace') + B13.field('k1', 'trailing-slash URL matching', 'off by default') +
        B13.sub('Spring Framework 6 changed some defaults. Tests must cover them.'), 'red') +
      B13.box('plan', 410, 136, 370, B13.hd('Release plan') +
        B13.field('q0', 'fiscal year-end (March)', 'no release') + B13.field('q1', 'parallel run on staging', '2 weeks') +
        B13.field('q2', 'rollback', 'previous image') + B13.field('q3', 'effort', K.f('{0} person-days', D13.total)), 'green') +
      B13.moral('moral', 'Small, tested steps: JDK, 2.7, jakarta, security, then Boot 3'),
    steps: K.steps('p13-', R13, [
      [[0], 'Midori Life (fictional) runs its policy portal on Spring Boot 2 and Java 8. Free open-source support for Boot 2 has ended, so the SI team in Osaka plans the move to Boot 3.', 4600, 's0 s1 s2 s3 s4'],
      [[1, 2, 5], K.f('Step zero is a scan, not code changes: count what must move. {0} javax imports, one old security adapter, {1} renamed properties and {2} libraries to replace.', D13.imports, D13.props, D13.libs), 4600, 'scan'],
      [[10], 'Boot 3 needs <b>Java 17</b> or later. Upgrade the JDK first, while still on Boot 2.7, and run the full test suite.', 4000, 's0'],
      [[0], 'Then move to the latest <b>2.7</b> release and fix every deprecation warning. Most things removed in Boot 3 were deprecated there first.', 4200, 's1'],
      [[1, 2, 11, 12], '<b>javax.* becomes jakarta.*</b> for persistence, servlets and validation. A recipe tool such as OpenRewrite rewrites hundreds of imports in minutes.', 4400, 's2'],
      [[5, 6, 7, 14, 15, 16, 17, 18, 19], 'WebSecurityConfigurerAdapter is gone in Spring Security 6. The same rules move into a <b>SecurityFilterChain</b> bean.', 4200, 's3'],
      [[23, 24], 'Switch to Boot 3 with the temporary <b>properties migrator</b>: it reports renamed keys at startup. Remove it once the warnings are gone.', 4200, 's4'],
      [[11, 12], 'Risks: a library with no Jakarta version needs a replacement, and some defaults changed, such as trailing-slash URL matching. Tests must cover them.', 4400, 'risk'],
      [[10], 'Plan the release around the client’s calendar: no release during fiscal year-end in March, a parallel run on staging, and the old image ready for rollback.', 4400, 'plan']
    ])
  });

  /* ======================= 14. Production ready: health, metrics, graceful shutdown ======================= */
  var D14 = { inflight: 37, grace: 20, sold: 18450, event: 'E-1203' };
  if (D14.inflight !== 37 || D14.grace !== 20) throw new Error('production-ready: data drifted');
  var C14 = { code: {
    pods: ['pod v1-a', 'pod v1-b', 'pod v1-c', 'pod v2-a'],
    up: 'UP', oos: 'OUT_OF_SERVICE',
    metric: 'tickets_sold_total{event="' + D14.event + '"} ' + D14.sold,
    svc: 'Service'
  } };
  var B14 = K.mk('p14-');
  var POD14 = [[28, 44], [170, 44], [312, 44], [454, 44]];
  var R14 = function (c, k) {
    c.vis(k, { 'k8 p1 p2 svc w1 w2 met': [0], 'p3': [2], 'w3': [3], 'sig': [4, 6], 'gs': [5, 5], 'drop': [6, 6], 'cm': [7, 7], 'moral': [8] });
    c.on('p0', k <= 6);
    c.on('w0', k <= 3);
    [0, 1, 2, 3].forEach(function (i) {
      c.code('p' + i + 'lv', C14.code.up);
      c.mark('p' + i + 'l', k === 1 ? 'hot' : '');
      c.mark('p' + i + 'r', k === 1 ? 'hot' : '');
    });
    var r3 = k >= 3 ? C14.code.up : C14.code.oos, r0 = k >= 4 ? C14.code.oos : C14.code.up;
    c.code('p3rv', r3);
    c.code('p1rv p2rv', C14.code.up);
    c.code('p0rv', r0);
    c.mark('p3r', k === 2 ? 'bad' : k === 3 ? 'good' : k === 1 ? 'hot' : '');
    if (k >= 4) c.mark('p0r', 'bad');
    c.tone('p3', k >= 3 ? 'green' : 'amber');
    c.tone('p0', k >= 4 ? (k === 6 ? 'red' : 'amber') : 'blue');
    c.text('p0s', k === 5 ? K.f('Finishing {0} requests…', D14.inflight) : k === 6 ? K.f('{0} requests cut off', D14.inflight) : '');
    c.wt('w3', 'ok');
    c.wt('w0 w1 w2', 'blue');
    c.code('metv', k === 6 ? D14.inflight + ' × 502' : '0.00%');
    c.tone('met', k === 6 ? 'red' : 'green');
  };
  S.push({
    level: 'pro', id: 'production-ready', title: 'Production Ready: Health, Metrics, Shutdown', pillar: 'Operations', file: 'application-prod.yml', lang: 'yaml',
    tag: 'Health probes, metrics and <b>graceful shutdown</b> let you ship during a live ticket sale without dropping a single request.',
    code: [
      '# application-prod.yml · Naniwa Tickets (fictional)',
      'management:',
      '  endpoints:',
      '    web:',
      '      exposure:',
      '        include: health,info,prometheus',
      '  endpoint:',
      '    health:',
      '      probes:',
      '        enabled: true',
      '      show-details: never',
      'server:',
      '  shutdown: graceful',
      'spring:',
      '  lifecycle:',
      '    timeout-per-shutdown-phase: 20s',
      '',
      '# Kubernetes deployment (excerpt)',
      '# livenessProbe:  httpGet /actuator/health/liveness',
      '# readinessProbe: httpGet /actuator/health/readiness',
      '',
      '# a business metric, in Java:',
      '# registry.counter("tickets.sold", "event", eventId).increment();'
    ].join('\n'),
    html: B14.svg(
        B14.wire('w0', 'M 280 262 C 280 236 96 250 96 212') + B14.wire('w1', 'M 290 262 C 290 240 238 210 238 174') +
        B14.wire('w2', 'M 310 262 C 310 240 380 210 380 174') + B14.wire('w3', 'M 320 262 C 320 236 522 230 522 174')) +
      B14.region('k8', 16, 16, 584, 306, 'Kubernetes · rolling update', 'blue') +
      POD14.map(function (p, i) {
        return B14.item('p' + i, p[0], p[1], 136, B14.hd(esc(C14.code.pods[i])) +
          B14.field('p' + i + 'l', 'liveness', '') + B14.field('p' + i + 'r', 'readiness', '') +
          (i === 0 ? B14.sub('', 'p0s') : ''), 'card blue tjavaspring-pod');
      }).join('') +
      B14.chip('svc', 262, 264, esc(C14.code.svc), 'purple') +
      B14.chip('sig', 34, 284, 'SIGTERM → pod v1-a', 'red') +
      B14.box('met', 612, 16, 168, B14.hd('Errors during rollout') + '<div class="tjavaspring-val" id="tjavaspring-p14-metv"></div>', 'green') +
      B14.note('gs', 612, 130, 168, K.f('Graceful shutdown: stop taking new requests, finish the {0} in flight (up to {1} s), then exit.', D14.inflight, D14.grace), 'green') +
      B14.note('drop', 612, 130, 168, K.f('Without it: the {0} requests in flight are cut off, and buyers see <b>502</b> errors.', D14.inflight), 'red') +
      B14.log('cm', 16, 334, 584, esc(C14.code.metric), 'purple') +
      B14.moral('moral', 'Health, metrics and graceful shutdown are configuration, not heroics'),
    steps: K.steps('p14-', R14, [
      [[0, 1, 2, 3, 4, 5], 'Naniwa Tickets (fictional), Osaka, ships a fix while a concert sale is live. Actuator exposes only health, info and Prometheus metrics over HTTP.', 4400, 'k8'],
      [[6, 7, 8, 9, 10], 'With probes on, Actuator serves two health groups: <b>liveness</b> (is the process healthy?) and <b>readiness</b> (can it take traffic now?).', 4400],
      [[17, 18, 19], 'The new pod v2 starts. It is live but <b>not ready</b> while it warms its seat-map cache, so Kubernetes sends it no traffic yet.', 4200, 'p3'],
      [[19], 'Readiness turns UP and the Service starts routing to v2. Only now does an old pod get the signal to stop.', 3800, 'p3'],
      [[11, 12], 'Kubernetes sends <b>SIGTERM</b> to pod v1-a. Its readiness goes down at once, so no new requests are routed to it.', 4000, 'sig'],
      [[13, 14, 15], K.f('With <b>graceful shutdown</b> it finishes the {0} requests already in flight, waiting up to {1} seconds, before the JVM exits.', D14.inflight, D14.grace), 4200, 'gs'],
      [[12], K.f('Without it, those {0} requests would be cut off halfway, and buyers would see 502 errors at the worst possible moment.', D14.inflight), 4000, 'drop'],
      [[21, 22], 'Business metrics sit next to technical ones: a counter of tickets sold per event is scraped by Prometheus with everything else.', 4000, 'cm'],
      [[10, 12], 'The rollout ends with zero errors. show-details: never keeps internal details such as database names out of the public health response.', 4200, 'met']
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pool-incident': {
      facts: [
        ['HikariCP', 'The default connection pool in Spring Boot'],
        ['maximum-pool-size', 'Default 10 connections per app instance'],
        ['connection-timeout', 'Default 30 s: how long a thread waits for a free connection before an exception'],
        ['hikaricp.connections.pending', 'Micrometer metric: threads waiting for a connection; a great alert signal'],
        ['TransactionTemplate', 'Programmatic transactions, for short blocks inside a longer method']
      ],
      pitfalls: [
        'Raising the pool size until the database runs out of connections or memory.',
        'Remote calls, file uploads or sleeps inside @Transactional methods.',
        'spring.jpa.open-in-view left on by default: the persistence context stays open for the whole web request. Many teams turn it off.'
      ],
      uses: [
        'Incident response during sales campaigns, ticket releases or year-end peaks.',
        'Capacity planning: connections needed ≈ requests per second × time each one holds a connection.'
      ],
      interview: [
        { q: 'How do you size a connection pool?', a: 'Start from the work: requests per second times the seconds each holds a connection gives the average busy connections. Add headroom, then check the total across all instances stays under the database limit. Shorter holds beat bigger pools.' },
        { q: 'Why is an idempotency key needed when payment moves out of the transaction?', a: 'If the app crashes or retries after charging but before recording it, a second charge could happen. The provider uses the key to return the first result instead of charging again.' }
      ]
    },
    'boot-upgrade': {
      facts: [
        ['Spring Boot 3', 'Requires Java 17+ and uses Jakarta EE (jakarta.* packages)'],
        ['Spring Security 6', 'WebSecurityConfigurerAdapter removed; configure SecurityFilterChain beans'],
        ['spring-boot-properties-migrator', 'Reports and temporarily maps renamed configuration keys at startup'],
        ['OpenRewrite', 'Open-source tool with automated recipes for Boot 3 migration'],
        ['Support dates', 'Each Boot line has a published support window; check the official Spring support page']
      ],
      pitfalls: [
        'Doing the JDK, framework and library upgrades in one big step: when tests fail, you cannot tell why.',
        'Keeping the properties migrator in production after the migration.',
        'Upgrading without enough tests around URLs, security rules and serialization.'
      ],
      uses: [
        'Maintenance projects run by SI companies for enterprise clients in Japan.',
        'Keeping systems on supported versions for security patches and audits.'
      ],
      interview: [
        { q: 'How would you plan a Boot 2 to Boot 3 upgrade?', a: 'Scan first, then stages: JDK 17 on Boot 2.7, fix deprecations on the latest 2.7, move javax to jakarta with tooling, rewrite security configuration, switch to Boot 3 with the properties migrator, and run the full test suite after each stage.' },
        { q: 'What do you tell a client about the schedule?', a: 'The effort per stage, the risks such as libraries with no Jakarta version, a release window that avoids their busy periods such as fiscal year-end, and a rollback plan.' }
      ]
    },
    'production-ready': {
      facts: [
        ['Spring Boot Actuator', 'Production endpoints: health, info, metrics, prometheus and more'],
        ['Liveness / readiness', 'Health groups for “restart me” versus “do not send me traffic”'],
        ['server.shutdown=graceful', 'Stop accepting new requests and let in-flight ones finish'],
        ['timeout-per-shutdown-phase', 'How long graceful shutdown may wait (default 30 s)'],
        ['Micrometer', 'The metrics library behind Actuator; one API, many back ends such as Prometheus']
      ],
      pitfalls: [
        'Exposing every Actuator endpoint on the public port: env and heapdump can leak secrets.',
        'Checking the database in the liveness probe: a database blip then restarts every pod at once.',
        'A Kubernetes grace period shorter than the app’s shutdown timeout, so the pod is killed mid-drain.'
      ],
      uses: [
        'Zero-downtime deployments for ticketing, e-commerce and payment systems.',
        'Dashboards and alerts that combine technical and business metrics.'
      ],
      interview: [
        { q: 'What is the difference between liveness and readiness?', a: 'Liveness says whether the process is broken and should be restarted. Readiness says whether it can take traffic right now; a pod that is warming up or shutting down is live but not ready.' },
        { q: 'How do you deploy without dropping requests?', a: 'Rolling updates with readiness probes so traffic only reaches ready pods, graceful shutdown so in-flight requests finish, and a termination grace period longer than the shutdown timeout.' }
      ]
    }
  });
})();
