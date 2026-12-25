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
    level: 'pro', id: 'pool-incident', title: '障害対応: 接続プールの枯渇', pillar: '障害対応', file: 'CheckoutService.java',
    tag: 'フラッシュセール、チェックアウトのタイムアウト、そして<b>トランザクションの中</b>に隠れた外部呼び出し。メトリクスで見つけ、算数で直します。',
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
      B12.box('alert', 20, 16, 240, B12.hd('アラート · 23:58 JST') + B12.code('', 'alertv'), 'red') +
      B12.box('pool', 280, 16, 290, B12.hd('HikariCP pool · ' + D12.pool) + slots('p12-s', D12.pool) +
        B12.field('pa', '使用中', '') + B12.field('pp', '待ちスレッド', ''), 'red') +
      B12.box('trace', 590, 16, 190, B12.hd('トレース · checkout') +
        B12.field('t0', 'save', D12.save + ' ms') + B12.field('t1', 'charge', D12.charge + ' ms') +
        B12.field('t2', 'markPaid', D12.paid + ' ms') + B12.field('t3', '保持時間', ''), 'purple') +
      B12.box('math', 20, 214, 370, B12.hd('処理能力') +
        B12.field('m0', 'チェックアウトごとの接続保持', '') + B12.field('m1', 'プールの処理能力', '') + B12.field('m2', 'セールの流量', ''), 'amber') +
      B12.box('big', 410, 214, 370, B12.hd(K.f('プールを {0} に増やせばいい？', D12.bigPool)) +
        B12.sub(K.f('{0} Pod × {1} = <b>{2}</b> 接続。でも DB が受け付けるのは <b>{3}</b> だけ。障害が DB に移るだけです。', D12.pods, D12.bigPool, D12.pods * D12.bigPool, D12.dbMax)), 'red') +
      B12.box('fix', 410, 214, 370, B12.hd('修正') + B12.code(C12.code.fix), 'green') +
      B12.note('safe', 20, 336, 760, 'トランザクションの外での決済には安全網が必要です。リトライで二重請求しないための<b>冪等キー</b>と、ジョブが確定または取り消す PENDING の注文です。', 'amber') +
      B12.moral('moral', 'ほかの誰かを待つ間、接続を握らない'),
    steps: K.steps('p12-', R12, [
      [[0], K.f('Hoshizora Mart（架空）、東京。深夜のフラッシュセールが始まり、チェックアウトのリクエストがタイムアウトし始めます。約 {0}% が失敗しています。', D12.err), 4200, 'alert'],
      [[8, 9], K.f('プールのダッシュボード: <b>{0}</b> 本の接続がすべて使用中で、{1} 本のスレッドが空きを待っています。待ち手は 30 秒であきらめます。', D12.pool, D12.pending), 4200, 'pa pp'],
      [[1, 2, 3, 4, 5, 6, 7], K.f('トレースが理由を示します。決済 API の呼び出し（{0} ms）がトランザクションの<b>中</b>で動くので、チェックアウトごとに接続を {1} ms 握っています。', D12.charge, D12.hold), 4400, 't1'],
      [[8], K.f('算数: 接続 {0} 本 ÷ 0.3 s ≈ 毎秒 <b>{1}</b> 件のチェックアウト。セールでは {2} 件来ます。残りは待ち、タイムアウトして失敗します。', D12.pool, Math.floor(D12.cap), D12.demand), 4400, 'm1'],
      [[8], K.f('プールを増やしたくなりますが、{0} Pod × {1} 接続は DB が受け付ける数を超えます。障害の場所が移るだけです。', D12.pods, D12.bigPool), 4200, 'big'],
      [[11, 12, 13, 14, 15, 16, 17], K.f('修正: 外部呼び出しはどのトランザクションにも<b>入れません</b>。短いトランザクション 2 つで、接続を握るのは合計 {0} ms だけです。', D12.hold2), 4200, 'fix'],
      [[18], K.f('これで {0} ÷ 0.05 s = 毎秒 <b>{1}</b> 件。同じプールで、セールのトラフィックの 3 倍以上です。使用中の接続は平均して約 {2} 本です。', D12.pool, Math.round(D12.cap2), Math.round(D12.busy2)), 4400, 'm1'],
      [[14], 'トランザクションの外での決済には安全網が必要です。リトライで二重請求しないための<b>冪等キー</b>と、ジョブが確定できる PENDING の注文です。', 4400, 'safe'],
      [[1, 12], '非難しないポストモーテムの対策: プールの待ちスレッドにアラートを設定し、セールの前には毎回負荷テストをし、各 @Transactional メソッドに外部呼び出しがないか見直します。', 4400]
    ])
  });

  /* ======================= 13. Upgrading a legacy app to Spring Boot 3 ======================= */
  var D13 = { imports: 182, files: 64, adapters: 1, props: 9, libs: 2, days: [3, 2, 4, 3, 3] };
  D13.total = D13.days.reduce(function (s, x) { return s + x; }, 0);
  if (D13.total !== 15 || D13.days.length !== 5) throw new Error('boot-upgrade: data drifted');
  var C13 = { code: {
    tool: ['OpenRewrite recipes', 'properties-migrator']
  } };
  var SCAN13 = [['javax.* の import', K.f('{0} 件（{1} ファイル）', D13.imports, D13.files)], ['WebSecurityConfigurerAdapter', K.f('{0} クラス', D13.adapters)],
    ['名前の変わったプロパティ', String(D13.props)]];
  var STAGES13 = ['Java 8 → 17', 'Boot 2.7 最新版', 'javax → jakarta', 'SecurityFilterChain', 'Boot 3.x'];
  var TOOL13 = ['import、API', '名前の変わったキー'];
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
    level: 'pro', id: 'boot-upgrade', title: 'レガシーアプリを Boot 3 へ移行する', pillar: '移行', file: 'SecurityConfig.java',
    tag: 'クライアントの Boot 2 のシステムを Boot 3 に移します。クライアントの暦に合わせて計画し、<b>小さくテストされた段階</b>で進めます。',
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
        return B13.box('s' + i, 20 + i * 152, 16, 144, '<div class="tjavaspring-stage-n">' + K.f('段階 {0} · {1} 日', i + 1, D13.days[i]) + '</div><div class="tjavaspring-stage-t">' + esc(t) + '</div>', 'gray');
      }).join('') +
      B13.box('scan', 20, 136, 370, B13.hd('影響調査') +
        SCAN13.map(function (r, i) { return B13.field('c' + i, esc(r[0]), esc(r[1])); }).join('') +
        B13.field('c3', 'Jakarta 版のないライブラリー', String(D13.libs)), 'purple') +
      B13.box('tool', 410, 136, 370, B13.hd('助けになるツール') +
        C13.code.tool.map(function (r, i) { return B13.field('o' + i, esc(r), TOOL13[i]); }).join('') +
        B13.field('o2', '2.7 の非推奨警告', '先に直す'), 'blue') +
      B13.box('risk', 20, 136, 370, B13.hd('リスク') +
        B13.field('k0', 'Jakarta 版のないライブラリー', '置き換え') + B13.field('k1', '末尾スラッシュの URL 一致', '既定で無効') +
        B13.sub('Spring Framework 6 でいくつかの既定値が変わりました。テストで押さえる必要があります。'), 'red') +
      B13.box('plan', 410, 136, 370, B13.hd('リリース計画') +
        B13.field('q0', '年度末（3 月）', 'リリースしない') + B13.field('q1', 'ステージングでの並行稼働', '2 週間') +
        B13.field('q2', 'ロールバック', '旧イメージ') + B13.field('q3', '工数', K.f('{0} 人日', D13.total)), 'green') +
      B13.moral('moral', '小さくテストされた段階で: JDK、2.7、jakarta、セキュリティ、そして Boot 3'),
    steps: K.steps('p13-', R13, [
      [[0], 'Midori Life（架空）は保険契約ポータルを Spring Boot 2 と Java 8 で動かしています。Boot 2 の無償のオープンソースサポートは終了したので、大阪の SI チームが Boot 3 への移行を計画します。', 4600, 's0 s1 s2 s3 s4'],
      [[1, 2, 5], K.f('第 0 段階は調査で、コードは変えません。移すべきものを数えます。javax の import が {0} 件、古いセキュリティアダプターが 1 つ、名前の変わったプロパティが {1} 件、置き換えるライブラリーが {2} つ。', D13.imports, D13.props, D13.libs), 4600, 'scan'],
      [[10], 'Boot 3 には <b>Java 17</b> 以上が必要です。まだ Boot 2.7 のうちに JDK を先に上げ、テストスイートを全部実行します。', 4000, 's0'],
      [[0], '次に最新の <b>2.7</b> に移り、非推奨の警告をすべて直します。Boot 3 で削除されたものの多くは、まずそこで非推奨になっています。', 4200, 's1'],
      [[1, 2, 11, 12], '永続化、サーブレット、バリデーションで <b>javax.* が jakarta.* に</b>なります。OpenRewrite のようなレシピツールなら、何百もの import を数分で書き換えます。', 4400, 's2'],
      [[5, 6, 7, 14, 15, 16, 17, 18, 19], 'Spring Security 6 では WebSecurityConfigurerAdapter がなくなりました。同じルールを <b>SecurityFilterChain</b> の Bean に移します。', 4200, 's3'],
      [[23, 24], '一時的な <b>properties migrator</b> を入れて Boot 3 に切り替えます。起動時に名前の変わったキーを報告してくれます。警告が消えたら外します。', 4200, 's4'],
      [[11, 12], 'リスク: Jakarta 版のないライブラリーは置き換えが必要で、末尾スラッシュの URL 一致などいくつかの既定値も変わりました。テストで押さえる必要があります。', 4400, 'risk'],
      [[10], 'リリースはクライアントの暦に合わせて計画します。3 月の年度末にはリリースせず、ステージングで並行稼働し、ロールバック用に旧イメージを用意しておきます。', 4400, 'plan']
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
    c.text('p0s', k === 5 ? K.f('{0} 件のリクエストを処理中…', D14.inflight) : k === 6 ? K.f('{0} 件のリクエストが切断', D14.inflight) : '');
    c.wt('w3', 'ok');
    c.wt('w0 w1 w2', 'blue');
    c.code('metv', k === 6 ? D14.inflight + ' × 502' : '0.00%');
    c.tone('met', k === 6 ? 'red' : 'green');
  };
  S.push({
    level: 'pro', id: 'production-ready', title: '本番対応: ヘルス、メトリクス、シャットダウン', pillar: '運用', file: 'application-prod.yml', lang: 'yaml',
    tag: 'ヘルスプローブ、メトリクス、<b>グレースフルシャットダウン</b>があれば、チケット販売の最中でも、リクエストを 1 件も落とさずにリリースできます。',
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
      B14.region('k8', 16, 16, 584, 306, 'Kubernetes · ローリングアップデート', 'blue') +
      POD14.map(function (p, i) {
        return B14.item('p' + i, p[0], p[1], 136, B14.hd(esc(C14.code.pods[i])) +
          B14.field('p' + i + 'l', 'liveness', '') + B14.field('p' + i + 'r', 'readiness', '') +
          (i === 0 ? B14.sub('', 'p0s') : ''), 'card blue tjavaspring-pod');
      }).join('') +
      B14.chip('svc', 262, 264, esc(C14.code.svc), 'purple') +
      B14.chip('sig', 34, 284, 'SIGTERM → pod v1-a', 'red') +
      B14.box('met', 612, 16, 168, B14.hd('更新中のエラー率') + '<div class="tjavaspring-val" id="tjavaspring-p14-metv"></div>', 'green') +
      B14.note('gs', 612, 130, 168, K.f('グレースフルシャットダウン: 新しいリクエストの受け付けを止め、処理中の {0} 件を（最大 {1} s で）終わらせてから終了します。', D14.inflight, D14.grace), 'green') +
      B14.note('drop', 612, 130, 168, K.f('これがないと、処理中の {0} 件のリクエストが切断され、購入者に <b>502</b> エラーが表示されます。', D14.inflight), 'red') +
      B14.log('cm', 16, 334, 584, esc(C14.code.metric), 'purple') +
      B14.moral('moral', 'ヘルス、メトリクス、グレースフルシャットダウンは、根性ではなく設定で'),
    steps: K.steps('p14-', R14, [
      [[0, 1, 2, 3, 4, 5], 'Naniwa Tickets（架空）、大阪。コンサートのチケット販売の最中に修正をリリースします。Actuator が HTTP で公開するのは health、info、Prometheus のメトリクスだけです。', 4400, 'k8'],
      [[6, 7, 8, 9, 10], 'プローブを有効にすると、Actuator は 2 つのヘルスグループを提供します。<b>liveness</b>（プロセスは健全か）と <b>readiness</b>（今トラフィックを受けられるか）です。', 4400],
      [[17, 18, 19], '新しい Pod v2 が起動します。座席表のキャッシュを温めている間は live でも <b>ready ではない</b>ので、Kubernetes はまだトラフィックを送りません。', 4200, 'p3'],
      [[19], 'readiness が UP になり、Service が v2 へのルーティングを始めます。ここで初めて、古い Pod に停止の合図が送られます。', 3800, 'p3'],
      [[11, 12], 'Kubernetes が Pod v1-a に <b>SIGTERM</b> を送ります。readiness はすぐに下がるので、新しいリクエストはもうそこへ送られません。', 4000, 'sig'],
      [[13, 14, 15], K.f('<b>グレースフルシャットダウン</b>により、処理中の {0} 件のリクエストを最大 {1} 秒待って終わらせてから、JVM が終了します。', D14.inflight, D14.grace), 4200, 'gs'],
      [[12], K.f('これがなければ、その {0} 件のリクエストは途中で切断され、購入者は最悪のタイミングで 502 エラーを見ることになります。', D14.inflight), 4000, 'drop'],
      [[21, 22], '業務メトリクスは技術メトリクスと並べて置きます。イベントごとのチケット販売数のカウンターも、ほかと一緒に Prometheus が収集します。', 4000, 'cm'],
      [[10, 12], 'ロールアウトはエラー 0 件で終わります。show-details: never により、DB 名のような内部の詳細は公開のヘルスレスポンスに出ません。', 4200, 'met']
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pool-incident': {
      facts: [
        ['HikariCP', 'Spring Boot の既定の接続プール'],
        ['maximum-pool-size', '既定はアプリのインスタンスごとに 10 接続'],
        ['connection-timeout', '既定 30 s: 空き接続を待って例外になるまでの時間'],
        ['hikaricp.connections.pending', 'Micrometer のメトリクス: 接続を待っているスレッド数。アラートにとてもよい指標'],
        ['TransactionTemplate', 'プログラムで書くトランザクション。長いメソッドの中の短いブロック用']
      ],
      pitfalls: [
        'DB の接続数やメモリが尽きるまでプールサイズを増やす。',
        '@Transactional メソッドの中での外部呼び出し、ファイルアップロード、スリープ。',
        'spring.jpa.open-in-view を既定のオンのままにする: 永続化コンテキストが Web リクエストの間ずっと開いたままになります。オフにするチームも多いです。'
      ],
      uses: [
        'セールキャンペーン、チケット発売、年末のピーク時の障害対応。',
        'キャパシティ計画: 必要な接続数 ≈ 毎秒リクエスト数 × 1 件が接続を握る時間。'
      ],
      interview: [
        { q: '接続プールのサイズはどう決めますか？', a: '仕事量から始めます。毎秒リクエスト数 × 1 件が接続を握る秒数で、平均の使用中接続数が出ます。余裕を足し、全インスタンスの合計が DB の上限を下回ることを確かめます。プールを大きくするより、握る時間を短くするほうが効きます。' },
        { q: '決済をトランザクションの外に出すと、なぜ冪等キーが必要なのですか？', a: '請求の後、記録する前にアプリがクラッシュしたりリトライしたりすると、二重請求が起こりえます。決済事業者はキーを使って、もう一度請求する代わりに最初の結果を返します。' }
      ]
    },
    'boot-upgrade': {
      facts: [
        ['Spring Boot 3', 'Java 17 以上が必要で、Jakarta EE（jakarta.* パッケージ）を使う'],
        ['Spring Security 6', 'WebSecurityConfigurerAdapter は削除。SecurityFilterChain の Bean で設定する'],
        ['spring-boot-properties-migrator', '名前の変わった設定キーを起動時に報告し、一時的に対応づける'],
        ['OpenRewrite', 'Boot 3 移行の自動化レシピを持つオープンソースのツール'],
        ['サポート期限', 'Boot の各系列には公開されたサポート期間がある。Spring の公式サポートページで確認すること']
      ],
      pitfalls: [
        'JDK、フレームワーク、ライブラリーの更新を一度に大きく行う: テストが失敗しても原因が分かりません。',
        '移行後も properties migrator を本番に残す。',
        'URL、セキュリティルール、シリアライズのテストが不十分なまま更新する。'
      ],
      uses: [
        '日本の SI 企業が企業クライアント向けに行う保守プロジェクト。',
        'セキュリティパッチと監査のために、システムをサポート中のバージョンに保つ。'
      ],
      interview: [
        { q: 'Boot 2 から Boot 3 への更新をどう計画しますか？', a: 'まず調査、次に段階的に進めます。Boot 2.7 のまま JDK 17 へ、最新の 2.7 で非推奨を解消、ツールで javax を jakarta へ、セキュリティ設定を書き直し、properties migrator を入れて Boot 3 に切り替え。各段階の後でテストスイートを全部実行します。' },
        { q: 'スケジュールについてクライアントに何を伝えますか？', a: '段階ごとの工数、Jakarta 版のないライブラリーなどのリスク、年度末のような繁忙期を避けたリリース時期、そしてロールバック計画です。' }
      ]
    },
    'production-ready': {
      facts: [
        ['Spring Boot Actuator', '本番用のエンドポイント: health、info、metrics、prometheus など'],
        ['Liveness / readiness', '「再起動して」と「トラフィックを送らないで」を表すヘルスグループ'],
        ['server.shutdown=graceful', '新しいリクエストの受け付けを止め、処理中のものを終わらせる'],
        ['timeout-per-shutdown-phase', 'グレースフルシャットダウンが待てる時間（既定 30 s）'],
        ['Micrometer', 'Actuator の裏にあるメトリクスライブラリー。API は 1 つで、Prometheus など多くのバックエンドに対応']
      ],
      pitfalls: [
        'Actuator のエンドポイントをすべて公開ポートに出す: env や heapdump は秘密情報を漏らしえます。',
        'liveness プローブで DB をチェックする: DB が一瞬止まっただけで、すべての Pod が一斉に再起動します。',
        'Kubernetes の猶予期間がアプリのシャットダウンのタイムアウトより短く、処理を終える途中で Pod が強制終了される。'
      ],
      uses: [
        'チケット販売、EC、決済システムのダウンタイムなしのデプロイ。',
        '技術メトリクスと業務メトリクスを組み合わせたダッシュボードとアラート。'
      ],
      interview: [
        { q: 'liveness と readiness の違いは何ですか？', a: 'liveness はプロセスが壊れていて再起動すべきかを示します。readiness は今トラフィックを受けられるかを示します。温めている途中やシャットダウン中の Pod は、live だけれど ready ではありません。' },
        { q: 'リクエストを落とさずにデプロイするには？', a: 'ready な Pod にだけトラフィックが届くよう readiness プローブ付きでローリングアップデートし、処理中のリクエストが終わるようグレースフルシャットダウンを使い、終了の猶予期間をシャットダウンのタイムアウトより長くします。' }
      ]
    }
  });
})();
