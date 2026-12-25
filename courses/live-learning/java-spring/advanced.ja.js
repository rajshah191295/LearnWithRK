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
    level: 'adv', id: 'n-plus-one', title: 'N+1 クエリ問題', pillar: 'パフォーマンス', file: 'OrderReport.java',
    tag: 'ループの中の遅延ロードは、1 ページを <b>1 + N</b> 回のクエリに変えてしまいます。<b>fetch join</b> か <b>エンティティグラフ</b>で 1 回に戻せます。',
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
      B9.box('app', 20, 16, 250, B9.hd('注文レポート') + B9.code(C9.code.loop), 'blue') +
      B9.box('ql', 290, 16, 300, B9.hd('送られた SQL') + B9.code('', 'q0') + B9.code('', 'q1') + B9.code('', 'qn', true), 'gray') +
      B9.box('db', 610, 16, 170, B9.hd('データベース') + '<div class="tjavaspring-count" id="tjavaspring-a9-cnt"></div>' + B9.sub('クエリ数'), 'purple') +
      B9.box('tl', 20, 196, 760, B9.hd('レポート 1 回の時間') + brow('a9-t0', K.f('遅延ループ: 往復 {0} 回', Q9)) + brow('a9-t1', 'fetch join: クエリ 1 回'), 'gray') +
      B9.box('fix', 20, 300, 370, B9.hd('修正') + B9.code('', 'fixv'), 'green') +
      B9.note('load', 410, 300, 370, K.f('毎秒 {0} 件のレポートなら、クエリは修正前が毎秒 <b>{1}</b> 回、修正後は <b>{0}</b> 回です。', RPS9, QPS9), 'red') +
      B9.moral('moral', 'クエリを数えよう: 1 ページに 51 往復は多すぎます'),
    steps: K.steps('a9-', R9, [
      [[0, 1, 2, 3, 4, 5], '各注文は顧客を <b>LAZY</b>（遅延）で参照します。顧客はコードが最初に触れたときに初めて読み込まれます。', 3800, 'app'],
      [[7], K.f('レポートは最新の注文 {0} 件を読み込みます。ここまでのクエリは <b>1</b> 回です。', N9), 3400, 'ql'],
      [[8, 9], 'ループで o.getCustomer().getName() を呼びます。顧客に初めて触れるたびに、SELECT がもう 1 回走ります。', 3800, 'db'],
      [[8, 9, 10], K.f('ループが終わると、1 ページで <b>1 + {0} = {1}</b> 回のクエリ。これが N+1 問題で、何気ない getter の陰に隠れています。', N9, Q9), 4400, 'db'],
      [[9], K.f('ここでは往復 1 回が約 {0} ms なので、{1} 往復で <b>{2} ms</b>。クエリ 1 つ 1 つはごく小さいのにです。', RTT9, Q9, MS9), 4000, 't0'],
      [[12, 13, 14], '修正 1: <b>fetch join</b> で、注文とその顧客を 1 回のクエリでまとめて読み込みます。', 3800, 'fix'],
      [[16, 17, 18], '修正 2: <b>@EntityGraph</b> を付けると、Spring Data は JPQL を書かなくても派生クエリと一緒に顧客を取得します。', 4000, 'fix'],
      [[17, 18], K.f('同じレポートが、{0} 回ではなくクエリ 1 回、{2} ms ではなく約 {1} ms で済みます。', Q9, JOIN9, MS9), 3600, 't1'],
      [[20, 21], K.f('負荷がかかると差は広がります。毎秒 {1} 回で済むところが {0} 回です。テストでクエリ数を検証し、問題が戻らないようにします。', QPS9, RPS9), 4200, 'load']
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
  var WHY10 = ['公開カタログ: <b>permitAll</b>。', '誰もログインしていません。', 'u-1042 として認証済み。', '既知のユーザーですが <b>SCOPE_admin</b> がありません。', '<b>SCOPE_admin</b> があります。'];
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
    level: 'adv', id: 'spring-security', title: 'Spring Security で API を守る', pillar: 'セキュリティ', file: 'SecurityConfig.java',
    tag: '<b>フィルターチェーン</b>が、コントローラーが動く前に、誰が呼んでいるか（認証）と何をしてよいか（認可）を確かめます。',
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
      B10.box('f0', 260, 16, 152, B10.hd('トークンフィルター') + B10.sub('あなたは誰？'), 'blue') +
      B10.box('f1', 450, 16, 152, B10.hd('認可') + B10.sub('許可されている？'), 'blue') +
      B10.box('ctl', 640, 16, 140, B10.hd('コントローラー') + B10.sub('あなたのコード'), 'gray') +
      B10.box('rules', 20, 150, 420, B10.hd('authorizeHttpRequests') +
        C10.code.rules.map(function (r, i) { return B10.field('r' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      B10.box('out', 460, 150, 320, B10.code('', 'outh') + B10.sub('', 'outw'), 'gray') +
      B10.box('jwt', 20, 302, 420, B10.hd('JWT のクレーム（署名を検証済み）') + B10.code(C10.code.jwt), 'blue') +
      B10.box('pre', 460, 260, 320, B10.hd('メソッドセキュリティ') + B10.code(C10.code.pre), 'purple') +
      B10.moral('moral', '先に認証、次に認可。そして既定は拒否'),
    steps: K.steps('a10-', R10, [
      [[3, 4, 5, 13], 'Spring Security はすべてのコントローラーの前に<b>フィルターのチェーン</b>を置きます。設定は SecurityFilterChain の Bean 1 つで行います。', 3800, 'f0 f1'],
      [[7], 'トークンなしの <b>GET /api/books/42</b>: 最初に一致するルールは permitAll なので、カタログは公開です。<b>200 OK</b>。', 4000, 'out'],
      [[9], 'トークンなしの <b>POST /api/orders</b>: anyRequest().authenticated() が適用され、誰もログインしていないので <b>401 Unauthorized</b>。', 4000, 'out'],
      [[10, 21], '今度はクライアントが <b>JWT</b> を送ります。リソースサーバーは、ID プロバイダーが公開している鍵で署名・発行者・有効期限を確かめます。', 4400, 'jwt'],
      [[10], 'スコープ "read" は権限 <b>SCOPE_read</b> になり、sub クレームはユーザー名になります。注文は受け付けられます: <b>201 Created</b>。', 4200, 'out'],
      [[8], '同じトークンで <b>/api/admin/report</b> へ: ルールは SCOPE_admin を求めます。ユーザーは分かっていても許可がないので <b>403 Forbidden</b>。', 4200, 'out'],
      [[8], 'admin スコープを持つトークンなら通ります。覚え方: <b>401</b> は「あなたは誰？」、<b>403</b> は「知っているけれど答えはノー」です。', 4200, 'out'],
      [[1, 17, 18], '<b>@PreAuthorize</b> は個々のメソッドにルールを追加します。スタッフはどの注文も読めますが、顧客は自分の注文だけです。', 4000, 'pre'],
      [[9, 11, 12], 'この API はセッションを持たず、CSRF トークンも不要です。ブラウザーがベアラートークンを勝手に送ることはないからです。列挙していないものはすべてログインが必要です。', 4400]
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
  var ROWS11 = ['プラットフォームスレッド', 'セールで届く量', '仮想スレッド（プール）', '仮想スレッド + キャッシュ'];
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
    level: 'adv', id: 'virtual-threads', title: 'ブロッキング I/O と仮想スレッド', pillar: '並行処理', file: 'ShippingController.java',
    tag: '<b>待つだけ</b>のスレッドがスループットの上限を決めます。<b>仮想スレッド</b>はその上限を取り払い、次の上限が姿を現します。',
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
      B11.box('plat', 20, 16, 370, B11.hd('プラットフォームスレッド · プールに 200') + slots('a11-s', 20) +
        B11.sub('1 マス = 10 スレッド。黄色 = ネットワーク待ちでブロック中。'), 'blue') +
      B11.box('virt', 410, 16, 370, B11.hd(K.f('仮想スレッド · キャリアスレッド {0} 本', T11.cores)) + slots('a11-v', T11.cores) +
        B11.sub('何千もの仮想スレッドが少数のキャリアを交代で使います。ブロックしたものは席を譲ります。'), 'green') +
      B11.box('ch', 20, 176, 760, B11.hd('毎秒リクエスト数') +
        ROWS11.map(function (r, n) { return brow('a11-r' + n, esc(r)); }).join(''), 'gray') +
      B11.moral('moral', '仮想スレッドが外すのはスレッドの上限だけ。ほかの上限は残ります'),
    steps: K.steps('a11-', R11, [
      [[1, 2, 3, 4, 5, 6], '送料見積もりのリクエストは 100 ms かかります。<b>96 ms</b> は配送業者 API の待ち時間で、DB 接続を使うのは約 4 ms です。', 4000, 'plat'],
      [[8], '従来のプラットフォームスレッドでは、Tomcat は各リクエストを <b>200</b> 本のプールスレッドの 1 本で処理します。待っているスレッドはブロックされ、新しい仕事を受けません。', 4200],
      [[9], K.f('上限はスレッド数 ÷ 1 リクエストの時間: 200 ÷ 0.1 s = <b>毎秒 {0} リクエスト</b>。', C11.code.vals[0]), 3800, 'r0'],
      [[9], K.f('年末セールでは毎秒 <b>{0}</b> リクエストが届きます。毎秒 1000 件が行列になり、応答時間が伸びていきます。', T11.offered), 4000, 'r1'],
      [[11, 12], 'Java 21 以上・Spring Boot 3.2 以上なら、プロパティ 1 つでリクエスト処理を<b>仮想スレッド</b>に切り替えられます。', 3800, 'virt'],
      [[13], 'I/O でブロックした仮想スレッドはアンマウントされ、そのキャリアは別の仮想スレッドを動かします。待っている間も OS スレッドを占有しません。', 4200],
      [[15, 16], K.f('でも上限は移るだけです。プールの接続 {0} 本を 1 回 4 ms ずつ使うと、毎秒 <b>{1}</b> リクエストまでです。', T11.pool, C11.code.vals[2]), 4200, 'r2'],
      [[18], K.f('見積もりの半分をキャッシュすると DB の仕事は半分になります。上限は {0} に上がり、毎秒 {1} リクエストが収まります。', C11.code.vals[3], T11.offered), 4200, 'r3'],
      [[12, 15], '切り替えたら測りましょう。接続プール、外部 API のレート制限、メモリが新しい上限になります。', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n-plus-one': {
      facts: [
        ['N+1', '一覧に 1 回、さらに各行の関連ごとに 1 回ずつ走るクエリ'],
        ['FetchType.LAZY', '最初にアクセスしたときに関連を読み込む。@ManyToOne では通常こちらを選ぶ'],
        ['JPA の既定', '@ManyToOne と @OneToOne は既定で EAGER、コレクションは LAZY'],
        ['join fetch', '関連を同じクエリで読み込む JPQL'],
        ['@EntityGraph', 'リポジトリのメソッドごとに、取得する関連を指定する']
      ],
      pitfalls: [
        '「直す」ために EAGER にする: すべてのクエリで顧客を読み込むようになり、JPQL では N 回の追加 SELECT がまだ起こりえます。',
        '2 つのコレクションを同時に fetch join する: 行数が掛け算で増えます（直積）。',
        'コレクションの fetch join とページングを組み合わせる: Hibernate がメモリ上でページングすることがあります。先に ID を取り、それから詳細を取ります。'
      ],
      uses: [
        '関連テーブルのデータを表示するレポート画面や一覧画面。',
        'パフォーマンスレビュー: ログやテスト用ヘルパーで、リクエストごとのクエリ数を数える。'
      ],
      interview: [
        { q: 'N+1 クエリはどうやって見つけますか？', a: '開発中に SQL ログか Hibernate の統計を有効にし、同じ文の繰り返しを探します。重要なエンドポイントにはクエリ数を検証するテストを加えます。APM ツールでもリクエスト内の繰り返しスパンが見えます。' },
        { q: 'fetch join と DTO 射影、どちらを使う？', a: 'エンティティが必要で変更もするなら fetch join。読み取り専用の画面なら、表示する列だけを選ぶ射影のほうがさらに軽いことが多いです。' }
      ]
    },
    'spring-security': {
      facts: [
        ['SecurityFilterChain', 'リクエストに対するフィルターとアクセスルールを設定する Bean'],
        ['認証', '呼び出し元が誰か（ないか無効なら 401）'],
        ['認可', '呼び出し元に何が許されるか（許可がなければ 403）'],
        ['リソースサーバー', 'ID プロバイダーが発行したベアラートークン（JWT）を受け付ける API'],
        ['SCOPE_ 権限', '既定では JWT の各スコープが SCOPE_<scope> という名前の権限になる']
      ],
      pitfalls: [
        'ルールの順番を間違える: 最初に一致した requestMatchers のルールが勝つので、具体的なパスを一般的なものより前に置きます。',
        'JWT のスコープに hasRole("ADMIN") を使う: ロールには ROLE_ 接頭辞が必要で、スコープは SCOPE_ 権限になります。',
        'ブラウザーでセッション Cookie を使うアプリで CSRF を無効にする。'
      ],
      uses: [
        '社内の ID プロバイダー（Cognito、Entra ID、Keycloak、Auth0 など）の背後にある API。',
        'メソッドセキュリティによる顧客ごとのデータルール。例: ユーザーは自分の注文だけを読める。'
      ],
      interview: [
        { q: '401 と 403 の違いは何ですか？', a: '401 Unauthorized は有効な資格情報がなく、呼び出し元が分からないという意味です。403 Forbidden は呼び出し元は分かっているが、そのリソースへの権限がないという意味です。' },
        { q: 'ベアラートークンの API で CSRF 対策を切れるのはなぜですか？', a: 'CSRF は、Cookie のようにブラウザーが自動で付ける資格情報を悪用します。ベアラートークンはクライアントのコードが意図して付けるので、偽造されたクロスサイトリクエストには含まれません。' }
      ]
    },
    'virtual-threads': {
      facts: [
        ['プラットフォームスレッド', 'OS スレッドと 1 対 1 で対応する Java スレッド。高価なのでプールは小さい'],
        ['仮想スレッド', 'JVM が少数のキャリアスレッドに割り当てる軽量スレッド（Java 21 以上）'],
        ['spring.threads.virtual.enabled', 'リクエスト処理などを仮想スレッドで動かす Spring Boot 3.2 以上のプロパティ'],
        ['ピン留め（pinning）', 'ブロック中にアンマウントできない仮想スレッド。JDK 24 より前は synchronized ブロック内で起きていた'],
        ['リトルの法則', '同時実行数 = スループット × 滞在時間。このレッスンの「上限」の計算はすべてこれが元']
      ],
      pitfalls: [
        '応答が速くなると期待する: 仮想スレッドは待ちの多い仕事のスループットを上げますが、1 件のリクエストを速くはしません。',
        'CPU を多く使う仕事に仮想スレッドを使う: スレッドが待たないなら得るものはありません。',
        '下流の上限を忘れる: 何千もの同時呼び出しは DB のプールや提携先 API をあふれさせます。'
      ],
      uses: [
        '主に HTTP 呼び出し、データベース、メッセージブローカーを待つサービス。',
        '合う場面では、複雑なリアクティブコードを、同程度のスループットのシンプルなブロッキングコードに置き換える。'
      ],
      interview: [
        { q: '仮想スレッドが役立つのはどんなときですか？', a: 'リクエストが時間の大半を I/O 待ちでブロックしていて、スレッドプールが上限になっているときです。シンプルなブロッキングコードのまま、ずっと多くの同時リクエストをさばけます。' },
        { q: '有効にした後、何がボトルネックになりますか？', a: '各リクエストが必要とする共有資源です。DB 接続、提携先のレート制限、メモリ、CPU など。測ってから、キャッシュ・まとめ処理・資源のサイズ調整をします。' }
      ]
    }
  });
})();
