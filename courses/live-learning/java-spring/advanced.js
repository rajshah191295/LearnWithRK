/* Java & Spring Boot track: Advanced lessons (level 'adv'). Uses the stage kit window.TJSB from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson's R(c, k) paints the complete picture of step k, so jumping lands on the same picture as playback.
 * Every class and id starts with tjavaspring- (CSS: advanced.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TJSB, esc = K.esc;
  var S = [];
  var brow = function (id, label) {
    var f = 'tjavaspring-' + id;
    return '<div class="tjavaspring-brow" id="' + f + '"><span>' + label + '</span><div class="tjavaspring-bar"><i id="' + f + 'b"></i></div><b id="' + f + 'v"></b></div>';
  };
  var slots = function (pre, n) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<i class="tjavaspring-slot" id="tjavaspring-' + pre + i + '"></i>';
    return '<div class="tjavaspring-slots">' + h + '</div>';
  };

  /* ======================= 9. The N+1 query problem ======================= */
  var N9 = 50, RTT9 = 3, JOIN9 = 5, RPS9 = 40;
  var Q9 = 1 + N9, MS9 = Q9 * RTT9, QPS9 = Q9 * RPS9;
  if (Q9 !== 51 || MS9 !== 153 || QPS9 !== 2040) throw new Error('n-plus-one: data drifted');
  var C9 = { code: {
    loop: 'for (BookOrder o : orders)\n  o.getCustomer().getName()',
    q0: 'select * from book_order\n  order by id desc limit ' + N9,
    q1: 'select * from customer where id = ?',
    qn: '… × ' + N9 + ' (one per order)',
    qj: 'select o.*, c.* from book_order o\n  join customer c on c.id = o.customer_id',
    fix: ['join fetch o.customer', '@EntityGraph(attributePaths = "customer")']
  } };
  var B9 = K.mk('a9-');
  var R9 = function (c, k) {
    c.vis(k, { 'app db': [0], 'ql': [1], 'tl': [4], 'fix': [5], 'load': [8], 'moral': [8] });
    var fixed = k >= 5;
    var cnt = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : fixed ? 1 : Q9;
    c.code('cnt', String(cnt));
    if (k === 3 && !c.a.instant) {
      [10, 20, 30, 40, Q9].forEach(function (v, i) { c.a.later(250 + i * 300, function () { c.code('cnt', String(v)); }); });
      c.code('cnt', '2');
    }
    c.tone('db', fixed ? 'green' : k >= 3 ? 'red' : 'purple');
    c.code('q0', fixed ? C9.code.qj : C9.code.q0);
    c.code('q1', fixed ? '' : k >= 2 ? C9.code.q1 : '');
    c.code('qn', fixed ? '' : k >= 3 ? C9.code.qn : '');
    c.tone('ql', fixed ? 'green' : k >= 3 ? 'red' : 'gray');
    c.code('fixv', k >= 6 ? C9.code.fix[1] : C9.code.fix[0]);
    c.css('t0b', 'width', (k >= 4 ? 100 : 0) + '%');
    c.css('t1b', 'width', (k >= 7 ? Math.max(2, JOIN9 / MS9 * 100) : 0) + '%');
    c.text('t0v', k >= 4 ? MS9 + ' ms' : '');
    c.text('t1v', k >= 7 ? JOIN9 + ' ms' : '');
    c.tone('t0', 'red');
    c.tone('t1', 'green');
    c.on('t1', k >= 7);
  };
  S.push({
    level: 'adv', id: 'n-plus-one', title: 'The N+1 Query Problem', pillar: 'Performance', file: 'OrderReport.java',
    tag: 'Lazy loading in a loop turns one page into <b>1 + N</b> queries. A <b>fetch join</b> or an <b>entity graph</b> brings it back to one.',
    code: [
      '@Entity',
      'class BookOrder {',
      '  @Id Long id;',
      '  @ManyToOne(fetch = FetchType.LAZY)',
      '  Customer customer;',
      '}',
      '',
      'List<BookOrder> orders = orderRepo.findTop50ByOrderByIdDesc();  // 1 query',
      'for (BookOrder o : orders) {',
      '  report.add(o.getCustomer().getName());   // +1 query EACH time',
      '}',
      '',
      '// fix 1: a fetch join in JPQL',
      '@Query("select o from BookOrder o join fetch o.customer where o.day = :day")',
      'List<BookOrder> findByDayWithCustomer(@Param("day") LocalDate day);',
      '',
      '// fix 2: an entity graph on the derived query',
      '@EntityGraph(attributePaths = "customer")',
      'List<BookOrder> findTop50ByOrderByIdDesc();',
      '',
      '// guard: count statements in a test',
      '// spring.jpa.properties.hibernate.generate_statistics=true'
    ].join('\n'),
    html:
      B9.box('app', 20, 16, 250, B9.hd('Order report') + B9.code(C9.code.loop), 'blue') +
      B9.box('ql', 290, 16, 300, B9.hd('SQL sent') + B9.code('', 'q0') + B9.code('', 'q1') + B9.code('', 'qn', true), 'gray') +
      B9.box('db', 610, 16, 170, B9.hd('Database') + '<div class="tjavaspring-count" id="tjavaspring-a9-cnt"></div>' + B9.sub('queries'), 'purple') +
      B9.box('tl', 20, 196, 760, B9.hd('Time for one report') + brow('a9-t0', K.f('Lazy loop: {0} round trips', Q9)) + brow('a9-t1', 'Fetch join: 1 query'), 'gray') +
      B9.box('fix', 20, 300, 370, B9.hd('The fix') + B9.code('', 'fixv'), 'green') +
      B9.note('load', 410, 300, 370, K.f('At {0} reports per second: <b>{1}</b> queries per second before, <b>{0}</b> after.', RPS9, QPS9), 'red') +
      B9.moral('moral', 'Count your queries: one page should not mean 51 trips'),
    steps: K.steps('a9-', R9, [
      [[0, 1, 2, 3, 4, 5], 'Each order points to its customer, mapped <b>LAZY</b>: the customer is loaded only when the code first touches it.', 3800, 'app'],
      [[7], K.f('The report loads the latest {0} orders. So far that is <b>1</b> query.', N9), 3400, 'ql'],
      [[8, 9], 'The loop calls o.getCustomer().getName(). The first touch of each customer fires another SELECT.', 3800, 'db'],
      [[8, 9, 10], K.f('After the loop: <b>1 + {0} = {1}</b> queries for one page. This is the N+1 problem, and it hides behind innocent-looking getters.', N9, Q9), 4400, 'db'],
      [[9], K.f('Each round trip costs about {0} ms here, so {1} trips take <b>{2} ms</b>, even though every single query is tiny.', RTT9, Q9, MS9), 4000, 't0'],
      [[12, 13, 14], 'Fix 1: a <b>fetch join</b> loads the orders and their customers together in one query.', 3800, 'fix'],
      [[16, 17, 18], 'Fix 2: an <b>@EntityGraph</b> tells Spring Data to fetch the customer along with the derived query, without writing JPQL.', 4000, 'fix'],
      [[17, 18], K.f('One query instead of {0}: about {1} ms instead of {2} ms for the same report.', Q9, JOIN9, MS9), 3600, 't1'],
      [[20, 21], K.f('Under load it adds up: {0} queries per second instead of {1}. Assert the query count in a test so the problem cannot creep back.', QPS9, RPS9), 4200, 'load']
    ])
  });

  /* ======================= 10. Securing an API ======================= */
  var SC10 = [
    { rule: 0, f0: '', tone: 'green' },
    { rule: 2, f0: 'bad', tone: 'red' },
    { rule: 2, f0: 'good', tone: 'green' },
    { rule: 1, f0: 'good', tone: 'amber' },
    { rule: 1, f0: 'good', tone: 'green' }
  ];
  var MAP10 = [-1, 0, 1, 2, 2, 3, 4, 4, 4];
  var C10 = { code: {
    req: ['GET /api/books/42\n(no token)', 'POST /api/orders\n(no token)', 'POST /api/orders\nBearer eyJ… (scope: read)',
      'GET /api/admin/report\nBearer eyJ… (scope: read)', 'GET /api/admin/report\nBearer eyJ… (scope: admin)'],
    st: ['200 OK', '401 Unauthorized', '201 Created', '403 Forbidden', '200 OK'],
    rules: [['GET /api/books/**', 'permitAll()'], ['/api/admin/**', 'SCOPE_admin'], ['anyRequest()', 'authenticated()']],
    jwt: '{"iss": "https://id.example.jp/",\n "sub": "u-1042",\n "scope": "read",\n "exp": 1798675200}',
    pre: '@PreAuthorize(\n  "hasAuthority(\'SCOPE_staff\') or\n   #userId == authentication.name")'
  } };
  if (MAP10.length !== 9 || SC10.length !== 5 || C10.code.req.length !== 5) throw new Error('spring-security: data drifted');
  var WHY10 = ['Public catalogue: <b>permitAll</b>.', 'Nobody is logged in.', 'Authenticated as u-1042.', 'Known user, but no <b>SCOPE_admin</b>.', '<b>SCOPE_admin</b> is present.'];
  var B10 = K.mk('a10-');
  var R10 = function (c, k) {
    var s = MAP10[k], sc = s >= 0 ? SC10[s] : null;
    c.vis(k, { 'f0 f1 ctl w0 w1 w2 rules': [0], 'req out': [1], 'jwt': [3, 6], 'pre': [7], 'moral': [8] });
    c.code('reqv', sc ? C10.code.req[s] : '');
    c.code('outh', sc ? C10.code.st[s] : '');
    c.text('outw', sc ? WHY10[s] : '');
    c.tone('out', sc ? sc.tone : 'gray');
    c.mark('r0 r1 r2', '');
    if (sc && k <= 6) c.mark('r' + sc.rule, 'hot');
    c.tone('f0', sc && k <= 6 ? (sc.f0 === 'bad' ? 'red' : sc.f0 === 'good' ? 'green' : 'blue') : 'blue');
    c.tone('f1', sc && k <= 6 ? (sc.tone === 'amber' ? 'amber' : sc.tone === 'red' ? 'red' : 'green') : 'blue');
    c.tone('ctl', sc && k <= 6 ? (sc.tone === 'green' ? 'green' : 'gray') : 'gray');
    var blockAt = sc ? (sc.tone === 'green' ? 3 : 2) : 3;
    c.wt('w0', sc && k <= 6 ? 'ok' : 'blue');
    c.wt('w1', sc && k <= 6 ? 'ok' : 'blue');
    c.wt('w2', sc && k <= 6 ? (blockAt === 3 ? 'ok' : 'err') : 'blue');
    if (sc && k <= 6 && !c.a.instant) c.send('req', blockAt === 3 ? 'ctl' : 'f1', C10.code.st[s].slice(0, 3), sc.tone === 'green' ? 'ok' : 'bad');
  };
  S.push({
    level: 'adv', id: 'spring-security', title: 'Securing an API with Spring Security', pillar: 'Security', file: 'SecurityConfig.java',
    tag: 'A <b>filter chain</b> checks who is calling (authentication) and what they may do (authorization) before any controller runs.',
    code: [
      '@Configuration',
      '@EnableMethodSecurity',
      'class SecurityConfig {',
      '  @Bean',
      '  SecurityFilterChain api(HttpSecurity http) throws Exception {',
      '    http',
      '      .authorizeHttpRequests(auth -> auth',
      '          .requestMatchers(HttpMethod.GET, "/api/books/**").permitAll()',
      '          .requestMatchers("/api/admin/**").hasAuthority("SCOPE_admin")',
      '          .anyRequest().authenticated())',
      '      .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))',
      '      .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))',
      '      .csrf(csrf -> csrf.disable());   // bearer tokens only, no cookies',
      '    return http.build();',
      '  }',
      '}',
      '',
      '@PreAuthorize("hasAuthority(\'SCOPE_staff\') or #userId == authentication.name")',
      'public Order orderOf(String userId, long orderId) { /* ... */ }',
      '',
      '// application.yml',
      '// spring.security.oauth2.resourceserver.jwt.issuer-uri: https://id.example.jp/'
    ].join('\n'),
    html: B10.svg(
        B10.wire('w0', 'M 222 52 L 256 52') + B10.wire('w1', 'M 412 52 L 446 52') + B10.wire('w2', 'M 602 52 L 636 52')) +
      B10.box('req', 20, 16, 202, B10.code('', 'reqv'), 'amber') +
      B10.box('f0', 260, 16, 152, B10.hd('Token filter') + B10.sub('Who are you?'), 'blue') +
      B10.box('f1', 450, 16, 152, B10.hd('Authorization') + B10.sub('Are you allowed?'), 'blue') +
      B10.box('ctl', 640, 16, 140, B10.hd('Controller') + B10.sub('Your code'), 'gray') +
      B10.box('rules', 20, 150, 420, B10.hd('authorizeHttpRequests') +
        C10.code.rules.map(function (r, i) { return B10.field('r' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      B10.box('out', 460, 150, 320, B10.code('', 'outh') + B10.sub('', 'outw'), 'gray') +
      B10.box('jwt', 20, 302, 420, B10.hd('JWT claims (signature checked)') + B10.code(C10.code.jwt), 'blue') +
      B10.box('pre', 460, 260, 320, B10.hd('Method security') + B10.code(C10.code.pre), 'purple') +
      B10.moral('moral', 'Authenticate first, then authorize, and deny by default'),
    steps: K.steps('a10-', R10, [
      [[3, 4, 5, 13], 'Spring Security puts a <b>chain of filters</b> in front of every controller. One SecurityFilterChain bean configures it.', 3800, 'f0 f1'],
      [[7], '<b>GET /api/books/42</b> with no token: the first matching rule is permitAll, so the catalogue is public. <b>200 OK</b>.', 4000, 'out'],
      [[9], '<b>POST /api/orders</b> with no token: anyRequest().authenticated() applies, and nobody is logged in: <b>401 Unauthorized</b>.', 4000, 'out'],
      [[10, 21], 'Now the client sends a <b>JWT</b>. The resource server checks its signature, issuer and expiry with the keys the identity provider publishes.', 4400, 'jwt'],
      [[10], 'The scope "read" becomes the authority <b>SCOPE_read</b> and the sub claim becomes the user name. The order is accepted: <b>201 Created</b>.', 4200, 'out'],
      [[8], 'The same token on <b>/api/admin/report</b>: the rule needs SCOPE_admin. The user is known but not allowed: <b>403 Forbidden</b>.', 4200, 'out'],
      [[8], 'A token with the admin scope passes. Remember: <b>401</b> means “who are you?”, <b>403</b> means “I know you, and the answer is no”.', 4200, 'out'],
      [[1, 17, 18], '<b>@PreAuthorize</b> adds rules to single methods: staff may read any order, a customer only their own.', 4000, 'pre'],
      [[9, 11, 12], 'The API keeps no session and needs no CSRF token, because the browser never sends a bearer token on its own. Anything not listed needs a login.', 4400]
    ])
  });

  /* ======================= 11. Threads, blocking and virtual threads ======================= */
  var T11 = { threads: 200, reqMs: 100, waitMs: 96, pool: 10, dbMs: 4, offered: 3000, hit: 0.5, cores: 8 };
  var CAP_PLAT = T11.threads / (T11.reqMs / 1000);
  var CAP_POOL = T11.pool / (T11.dbMs / 1000);
  var CAP_CACHE = CAP_POOL / (1 - T11.hit);
  if (Math.round(CAP_PLAT) !== 2000 || Math.round(CAP_POOL) !== 2500 || Math.round(CAP_CACHE) !== 5000 || CAP_CACHE < T11.offered) throw new Error('virtual-threads: data drifted');
  var MAX11 = 5000;
  var C11 = { code: {
    vals: [CAP_PLAT, T11.offered, CAP_POOL, CAP_CACHE].map(Math.round)
  } };
  var ROWS11 = ['Platform threads', 'Offered at the sale', 'Virtual threads (pool)', 'Virtual + cache'];
  var B11 = K.mk('a11-');
  var R11 = function (c, k) {
    c.vis(k, { 'plat': [0], 'ch': [2], 'virt': [4], 'moral': [8] });
    for (var i = 0; i < 20; i++) c.tone('s' + i, k >= 1 ? (i % 12 === 3 ? 'green' : 'amber') : 'gray');
    for (var j = 0; j < T11.cores; j++) c.tone('v' + j, k >= 5 ? 'green' : 'gray');
    var show = [k >= 2, k >= 3, k >= 6, k >= 7];
    C11.code.vals.forEach(function (v, n) {
      c.on('r' + n, show[n]);
      c.css('r' + n + 'b', 'width', (show[n] ? v / MAX11 * 100 : 0) + '%');
      c.text('r' + n + 'v', show[n] ? String(v) : '');
    });
    c.tone('r0', k >= 3 ? 'red' : 'blue');
    c.tone('r1', 'amber');
    c.tone('r2', k === 6 ? 'red' : 'blue');
    c.tone('r3', 'green');
    c.tone('plat', k >= 3 && k < 4 ? 'red' : 'blue');
    if (k === 5 && !c.a.instant) {
      for (var m = 0; m < T11.cores; m++) (function (x) { c.a.later(120 * x, function () { c.a.flash('tjavaspring-a11-v' + x); }); })(m);
    }
  };
  S.push({
    level: 'adv', id: 'virtual-threads', title: 'Blocking I/O and Virtual Threads', pillar: 'Concurrency', file: 'ShippingController.java',
    tag: 'Threads that only <b>wait</b> cap your throughput. <b>Virtual threads</b> remove that cap, and the next limit shows up.',
    code: [
      '// a typical blocking endpoint (Tsubame Books shipping quotes)',
      '@GetMapping("/api/shipping/{zip}")',
      'Quote quote(@PathVariable String zip) {',
      '  Quote q = carrierClient.fetch(zip);   // waits ~96 ms on the network',
      '  quotes.save(q);                       // holds a DB connection ~4 ms',
      '  return q;',
      '}',
      '',
      '// platform threads: server.tomcat.threads.max = 200 (the default)',
      '// ceiling ≈ threads ÷ time per request = 200 ÷ 0.100 s = 2000 req/s',
      '',
      '// Java 21+ and Spring Boot 3.2+:',
      '// spring.threads.virtual.enabled: true',
      '// a blocked virtual thread releases its carrier thread',
      '',
      '// the next limit: spring.datasource.hikari.maximum-pool-size = 10',
      '// ceiling ≈ 10 ÷ 0.004 s = 2500 req/s',
      '',
      '// fix: cache quotes per zip code (50% hits) → half the DB work'
    ].join('\n'),
    html:
      B11.box('plat', 20, 16, 370, B11.hd('Platform threads · 200 in the pool') + slots('a11-s', 20) +
        B11.sub('Each square = 10 threads. Amber = blocked, waiting on the network.'), 'blue') +
      B11.box('virt', 410, 16, 370, B11.hd(K.f('Virtual threads · {0} carrier threads', T11.cores)) + slots('a11-v', T11.cores) +
        B11.sub('Thousands of virtual threads take turns on a few carriers. A blocked one steps aside.'), 'green') +
      B11.box('ch', 20, 176, 760, B11.hd('Requests per second') +
        ROWS11.map(function (r, n) { return brow('a11-r' + n, esc(r)); }).join(''), 'gray') +
      B11.moral('moral', 'Virtual threads remove the thread limit, not the other limits'),
    steps: K.steps('a11-', R11, [
      [[1, 2, 3, 4, 5, 6], 'A shipping-quote request takes 100 ms: <b>96 ms</b> waiting for a carrier API and about 4 ms with a database connection.', 4000, 'plat'],
      [[8], 'With classic platform threads, Tomcat runs each request on one of <b>200</b> pool threads. A waiting thread is blocked and takes no new work.', 4200],
      [[9], K.f('The ceiling is threads ÷ time per request: 200 ÷ 0.1 s = <b>{0} requests per second</b>.', C11.code.vals[0]), 3800, 'r0'],
      [[9], K.f('At the year-end sale <b>{0}</b> requests per second arrive. A thousand per second queue up, and response times climb.', T11.offered), 4000, 'r1'],
      [[11, 12], 'On Java 21+ with Spring Boot 3.2+, one property moves request handling to <b>virtual threads</b>.', 3800, 'virt'],
      [[13], 'A virtual thread that blocks on I/O is unmounted, and its carrier runs another one. Waiting no longer holds an OS thread.', 4200],
      [[15, 16], K.f('But the limit only moves: {0} pooled connections at 4 ms each allow <b>{1}</b> requests per second.', T11.pool, C11.code.vals[2]), 4200, 'r2'],
      [[18], K.f('Caching half of the quotes halves the database work. The ceiling rises to {0}, and the {1} requests per second fit.', C11.code.vals[3], T11.offered), 4200, 'r3'],
      [[12, 15], 'Measure after switching: connection pools, the remote API’s rate limits and memory become the new ceilings.', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n-plus-one': {
      facts: [
        ['N+1', 'One query for a list, then one more for each row’s association'],
        ['FetchType.LAZY', 'Load the association on first access; the usual choice for @ManyToOne'],
        ['JPA default', '@ManyToOne and @OneToOne are EAGER by default; collections are LAZY'],
        ['join fetch', 'JPQL that loads the association in the same query'],
        ['@EntityGraph', 'Names the associations to fetch for one repository method']
      ],
      pitfalls: [
        'Switching to EAGER to “fix” it: every query now loads customers, and JPQL queries can still run N extra selects.',
        'Join-fetching two collections at once: the row count multiplies (a cartesian product).',
        'Paging together with a collection fetch join: Hibernate may page in memory. Fetch the ids first, then the details.'
      ],
      uses: [
        'Report and list screens that show data from related tables.',
        'Performance reviews: count queries per request in logs or with a test helper.'
      ],
      interview: [
        { q: 'How do you find N+1 queries?', a: 'Turn on SQL logging or Hibernate statistics while developing, look for repeated identical statements, and add tests that assert the number of queries for key endpoints. APM tools also show repeated spans per request.' },
        { q: 'Fetch join or DTO projection?', a: 'A fetch join when you need the entities and will change them. For read-only screens a projection that selects exactly the columns you show is often lighter still.' }
      ]
    },
    'spring-security': {
      facts: [
        ['SecurityFilterChain', 'A bean that configures the filters and the access rules for requests'],
        ['Authentication', 'Who the caller is (401 when missing or invalid)'],
        ['Authorization', 'What the caller may do (403 when not allowed)'],
        ['Resource server', 'An API that accepts bearer tokens (JWT) issued by an identity provider'],
        ['SCOPE_ authorities', 'By default each scope in a JWT becomes an authority named SCOPE_<scope>']
      ],
      pitfalls: [
        'Rules in the wrong order: the first matching requestMatchers rule wins, so put specific paths before general ones.',
        'Using hasRole("ADMIN") with JWT scopes: roles need the ROLE_ prefix, scopes become SCOPE_ authorities.',
        'Disabling CSRF on an app that uses session cookies in the browser.'
      ],
      uses: [
        'APIs behind a company identity provider (Cognito, Entra ID, Keycloak, Auth0 and so on).',
        'Per-customer data rules with method security, e.g. users may read only their own orders.'
      ],
      interview: [
        { q: 'What is the difference between 401 and 403?', a: '401 Unauthorized means the request has no valid credentials, so the caller is unknown. 403 Forbidden means the caller is known but lacks permission for this resource.' },
        { q: 'Why can a bearer-token API turn off CSRF protection?', a: 'CSRF abuses credentials the browser attaches automatically, such as cookies. A bearer token is added by the client code on purpose, so a forged cross-site request does not carry it.' }
      ]
    },
    'virtual-threads': {
      facts: [
        ['Platform thread', 'A Java thread backed one-to-one by an OS thread; costly, so pools are small'],
        ['Virtual thread', 'A lightweight thread scheduled by the JVM onto a few carrier threads (Java 21+)'],
        ['spring.threads.virtual.enabled', 'Spring Boot 3.2+ property that runs request handling and more on virtual threads'],
        ['Pinning', 'A virtual thread that cannot unmount while blocked; before JDK 24 this happened inside synchronized blocks'],
        ['Little’s law', 'Concurrency = throughput × time in system; the basis of every “ceiling” sum in this lesson']
      ],
      pitfalls: [
        'Expecting faster responses: virtual threads raise throughput for waiting work, they do not make one request quicker.',
        'Using virtual threads for CPU-heavy work: there is nothing to gain when the thread never waits.',
        'Forgetting downstream limits: thousands of concurrent calls can overwhelm a database pool or a partner API.'
      ],
      uses: [
        'Services that mostly wait on HTTP calls, databases or message brokers.',
        'Replacing complex reactive code with simple blocking code at similar throughput, where that fits.'
      ],
      interview: [
        { q: 'When do virtual threads help?', a: 'When requests spend most of their time blocked on I/O and the thread pool is the limit. They let you keep simple blocking code while serving many more concurrent requests.' },
        { q: 'What becomes the bottleneck after enabling them?', a: 'Whatever shared resource each request needs: database connections, partner rate limits, memory or CPU. Measure, then cache, batch or size those resources.' }
      ]
    }
  });
})();
