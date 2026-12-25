/* Java & Spring Boot track: Intermediate lessons (level 'mid'). Uses the stage kit window.TJSB from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson's R(c, k) paints the complete picture of step k, so jumping lands on the same picture as playback.
 * Every class and id starts with tjavaspring- (CSS: intermediate.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TJSB, esc = K.esc;
  var S = [];
  var cells = function (vals, widths) {
    return vals.map(function (v, i) { return '<span style="width:' + widths[i] + 'px">' + esc(v) + '</span>'; }).join('');
  };

  /* ======================= 5. Spring Data JPA ======================= */
  var ROWS5 = [[1, 'Tea Ceremony Basics', 1800, true], [2, 'Kyoto Walks', 2400, true], [3, 'Spring Notes', 1500, false], [4, 'Rail Maps of Japan', 1200, true]];
  var MAX5 = 2000;
  var HIT5 = ROWS5.filter(function (r) { return r[3] && r[2] < MAX5; }).map(function (r) { return r[0]; });
  if (HIT5.join() !== '1,4') throw new Error('spring-data-jpa: data drifted');
  var W5 = [36, 200, 92, 80];
  var C5 = { code: {
    ent: 'Long id\nString title\nint priceYen\nboolean inStock',
    th: ['id', 'title', 'price_yen', 'in_stock'],
    methods: ['save()', 'findById()', 'findAll()', 'deleteById()'],
    parts: ['findBy', 'InStockTrue', 'And', 'PriceYenLessThan'],
    sql: [
      'insert into books (title, price_yen, in_stock) values (?, ?, ?)\nselect b.* from books b where b.id = ?',
      'select b.* from books b\nwhere b.in_stock = true and b.price_yen < ?',
      'select b.* from books b\nwhere b.in_stock = true and b.price_yen < 2000   → ' + HIT5.length + ' rows',
      'JPQL:  select b from Book b\n       where lower(b.title) like lower(concat(\'%\', :word, \'%\'))'
    ],
    opt: 'Optional<Book> findByTitle(String title)'
  } };
  var B5 = K.mk('m5-');
  var R5 = function (c, k) {
    c.vis(k, { 'ent tbl': [0], 'm0 m1 m2 m3': [1, 2], 'sql': [2], 'p0 p1 p2 p3': [3], 'res': [5], 'opt': [6], 'moral': [8] });
    c.code('sqlv', k <= 3 ? C5.code.sql[0] : k === 4 ? C5.code.sql[1] : k <= 6 ? C5.code.sql[2] : C5.code.sql[3]);
    c.tone('sql', k === 7 ? 'purple' : 'blue');
    ROWS5.forEach(function (r, i) {
      c.mark('r' + i, '');
      if (k === 5 || k === 6) c.mark('r' + i, HIT5.indexOf(r[0]) >= 0 ? 'good' : 'off');
    });
    c.tone('p1 p3', k >= 4 ? 'green' : 'blue');
  };
  S.push({
    level: 'mid', id: 'spring-data-jpa', title: 'Spring Data JPA でデータを扱う', pillar: 'データ', file: 'BookRepository.java',
    tag: '<b>@Entity</b> でクラスをテーブルに対応づけ、リポジトリの<b>インターフェース</b>を宣言すれば、Spring Data がクエリを書きます。',
    code: [
      '@Entity',
      '@Table(name = "books")',
      'class Book {',
      '  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)',
      '  Long id;',
      '  String title;',
      '  int priceYen;      // column: price_yen',
      '  boolean inStock;   // column: in_stock',
      '}',
      '',
      'interface BookRepository extends JpaRepository<Book, Long> {',
      '  List<Book> findByInStockTrueAndPriceYenLessThan(int max);',
      '  Optional<Book> findByTitle(String title);',
      '',
      '  @Query("""',
      '      select b from Book b',
      '      where lower(b.title) like lower(concat(\'%\', :word, \'%\'))""")',
      '  List<Book> searchTitle(@Param("word") String word);',
      '}',
      '',
      '// repo.save(book)     → insert into books ...',
      '// repo.findById(42L)  → select ... from books where id = ?',
      '// see the real SQL: logging.level.org.hibernate.SQL=debug'
    ].join('\n'),
    html:
      B5.box('ent', 20, 16, 220, B5.hd('@Entity Book') + K.mk('m5-').code(C5.code.ent), 'purple') +
      B5.box('tbl', 266, 16, 514, B5.hd('books') +
        '<div class="tjavaspring-trow tjavaspring-th">' + cells(C5.code.th, W5) + '</div>' +
        ROWS5.map(function (r, i) {
          return '<div class="tjavaspring-trow" id="tjavaspring-m5-r' + i + '">' + cells([String(r[0]), r[1], String(r[2]), String(r[3])], W5) + '</div>';
        }).join(''), 'blue') +
      C5.code.methods.map(function (m, i) { return B5.chip('m' + i, 20 + [0, 74, 180, 280][i], 206, esc(m), 'green'); }).join('') +
      C5.code.parts.map(function (m, i) { return B5.chip('p' + i, 20 + [0, 74, 190, 248][i], 206, esc(m), 'blue'); }).join('') +
      B5.log('sql', 20, 250, 760, B5.code('', 'sqlv'), 'blue') +
      B5.note('res', 20, 320, 370, K.f('max = {0} で呼ぶと、本 {1} と {2} が一致します（在庫あり、{0} 円未満）。', MAX5, HIT5[0], HIT5[1]), 'green') +
      B5.note('opt', 410, 320, 370, B5.code(C5.code.opt) + '行がない？ 返るのは null ではなく Optional.empty() です。', 'purple') +
      B5.moral('moral', 'クエリは宣言、配管は Spring Data。それでも SQL は読もう'),
    steps: K.steps('m5-', R5, [
      [[0, 1, 2, 3, 4, 5, 6, 7, 8], '<b>@Entity</b> はクラスをテーブルに、各フィールドを列に対応づけます。Spring Boot の既定の命名規則で priceYen は <b>price_yen</b> になります。', 4200, 'ent tbl'],
      [[10], 'リポジトリは<b>インターフェース</b>だけです。JpaRepository を継承すると、save、findById、findAll、deleteById、ページングが手に入り、クラスを書く必要はありません。', 4400],
      [[20, 21], 'Spring Data は起動時に実装を作ります。<b>save</b> は INSERT に、<b>findById</b> は主キーでの SELECT になります。', 4000, 'sql'],
      [[11], '<b>派生クエリ</b>: Spring Data はメソッド名を読み、部品に分けます。', 3400],
      [[11], '各部品が条件になります: in_stock = true <b>and</b> price_yen &lt; ?。プロパティ名の書き間違いは本番ではなく起動時に失敗します。', 4400, 'sql'],
      [[11], K.f('max = {0} で呼ぶと、在庫があって {0} 円より安い {1} 冊が返ります。', MAX5, HIT5.length), 3800, 'res'],
      [[12], '1 行を探すメソッドは <b>Optional</b> を返します。「見つからない」は思いがけない null ではなく、扱うべき値になります。', 3800, 'opt'],
      [[14, 15, 16, 17], '名前が長くなりすぎたら <b>@Query</b> でクエリを書きます。JPQL が扱うのはテーブルと列ではなく、エンティティとフィールドです。', 4200, 'sql'],
      [[22], '開発中は SQL ログを有効にしましょう。生成されるクエリは便利ですが、DB に届くものの責任はあなたにあります。', 3800]
    ])
  });

  /* ======================= 6. Validation and error responses ======================= */
  var C6 = { code: {
    body: '{"title": "",\n "priceYen": -500,\n "isbn": "9784000000000"}',
    get: 'GET /api/books/99',
    rules: [['@NotBlank title', 'must not be blank'], ['@Positive priceYen', 'must be greater than 0'], ['@Size(max=13) isbn', 'ok']],
    adv: [['BookNotFound', '→ 404'], ['MethodArgumentNotValid', '→ 400']],
    pd400: '{"type": "about:blank",\n "title": "Bad Request",\n "status": 400,\n "errors": [\n  "title: must not be blank",\n  "priceYen: must be greater than 0"]}',
    pd404: '{"type": "about:blank",\n "title": "Not Found",\n "status": 404,\n "detail": "Book 99 does not exist"}',
    thr: 'throw new BookNotFound(99)',
    h400: '400 Bad Request', h404: '404 Not Found'
  } };
  var B6 = K.mk('m6-');
  var R6 = function (c, k) {
    var nf = k >= 5 && k <= 6;
    c.vis(k, { 'gate': [0], 'req w0': [1], 'ctl': [3], 'adv pd': [4], 'thr': [5, 6], 'raw': [7], 'moral': [8] });
    c.on('pd', k >= 4 && k !== 5 && k !== 7);
    c.code('reqh', nf ? C6.code.get : 'POST /api/books');
    c.code('reqb', nf ? '' : C6.code.body);
    c.mark('g0 g1', k >= 2 && !nf ? 'bad' : '');
    c.mark('g2', k >= 2 && !nf ? 'good' : '');
    c.text('g0v', k >= 2 ? '✗' : '');
    c.text('g1v', k >= 2 ? '✗' : '');
    c.text('g2v', k >= 2 ? '✓' : '');
    c.tone('ctl', k >= 3 && !nf ? 'red' : 'gray');
    c.cls('ctlh', 'tjavaspring-strike', k >= 3 && !nf);
    c.mark('a0', nf ? 'hot' : '');
    c.mark('a1', k === 4 || k >= 7 ? 'hot' : '');
    c.code('pdh', k === 6 ? C6.code.h404 : C6.code.h400);
    c.code('pdv', k === 6 ? C6.code.pd404 : C6.code.pd400);
    c.tone('pd', k === 6 ? 'amber' : 'red');
    c.wt('w0', k >= 2 && !nf ? 'err' : 'blue');
  };
  S.push({
    level: 'mid', id: 'validation-errors', title: 'バリデーションとエラーレスポンス', pillar: 'Web', file: 'BookApi.java',
    tag: '入力は入り口で <b>@Valid</b> により検証し、すべてのエラーを一貫した <b>Problem Details</b> レスポンスにします。',
    code: [
      'record NewBook(',
      '    @NotBlank String title,',
      '    @Positive int priceYen,',
      '    @Size(max = 13) String isbn) {}',
      '',
      '@PostMapping("/api/books")',
      'Book create(@Valid @RequestBody NewBook body) {',
      '  return service.save(body);',
      '}',
      '',
      '@RestControllerAdvice',
      'class ApiErrors {',
      '  @ExceptionHandler(BookNotFound.class)',
      '  ProblemDetail notFound(BookNotFound e) {',
      '    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND,',
      '        "Book " + e.id() + " does not exist");',
      '  }',
      '',
      '  @ExceptionHandler(MethodArgumentNotValidException.class)',
      '  ProblemDetail invalid(MethodArgumentNotValidException e) {',
      '    ProblemDetail p = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);',
      '    p.setProperty("errors", e.getBindingResult().getFieldErrors().stream()',
      '        .map(f -> f.getField() + ": " + f.getDefaultMessage()).toList());',
      '    return p;',
      '  }',
      '}'
    ].join('\n'),
    html: B6.svg(B6.wire('w0', 'M 264 60 L 296 60')) +
      B6.box('req', 20, 16, 244, B6.code('', 'reqh') + B6.code('', 'reqb'), 'amber') +
      B6.box('gate', 300, 16, 250, B6.hd('@Valid') +
        C6.code.rules.map(function (r, i) { return B6.field('g' + i, esc(r[0]), ''); }).join(''), 'blue') +
      B6.box('ctl', 576, 16, 204, B6.hd('create()', 'ctlh') + B6.sub('不正な入力では実行されません。'), 'gray') +
      B6.chip('thr', 576, 120, esc(C6.code.thr), 'red') +
      B6.box('pd', 20, 176, 380, B6.code('', 'pdh') + B6.code('', 'pdv'), 'red') +
      B6.box('adv', 420, 176, 360, B6.hd('@RestControllerAdvice') +
        C6.code.adv.map(function (r, i) { return B6.field('a' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      B6.note('raw', 20, 176, 380, '例外にハンドラーがない？ クライアントには <b>500</b> が返ります。詳細はサーバーのログに残し、スタックトレースは決してクライアントに送りません。', 'red') +
      B6.moral('moral', '入り口で検証し、すべてのエラーに一貫した形式で答える'),
    steps: K.steps('m6-', R6, [
      [[0, 1, 2, 3], '外からの入力は決して信用しません。record に付けた制約アノテーションが、正しい新刊データの形を表します。', 3800, 'gate'],
      [[5, 6], 'クライアントが空のタイトルとマイナスの価格を送ります。<b>@Valid</b> はメソッドが呼ばれる前に本文を検証します。', 3800, 'req'],
      [[1, 2, 3], '2 つの制約が失敗し、1 つが通ります。バリデーションは最初の 1 つだけでなく<b>すべての</b>エラーを集めます。', 3600, 'g0 g1'],
      [[6, 7], 'コントローラーのメソッドは実行されないので、不正なデータがサービスや DB に届くことはありません。', 3400, 'ctl'],
      [[18, 19, 20, 21, 22, 23, 24], 'アドバイスが例外を <b>400</b> に変え、各フィールドのエラーを並べた Problem Details（RFC 9457）の本文を返します。', 4400, 'pd'],
      [[12, 13], '奥のコードのエラーも同じ仕組みです。<b>GET /api/books/99</b> でサービスが BookNotFound を投げます。', 3800, 'thr'],
      [[13, 14, 15, 16], '1 つのハンドラーがそれを、分かりやすい detail 付きの <b>404 Not Found</b> に変えます。アプリのすべてのコントローラーに効きます。', 3800, 'pd'],
      [[10, 11], '一致するハンドラーがなければ、予期しない例外は <b>500</b> になります。リクエスト ID と一緒にログに残し、スタックトレースは漏らしません。', 4000, 'raw'],
      [[0, 10], 'どのエラーも同じ形なので、クライアントのコードはメッセージを出したり、該当するフィールドを強調したりできます。', 3600]
    ])
  });

  /* ======================= 7. Transactions and rollback ======================= */
  var A7 = 5000, B7 = 2000, AMT7 = 3000;
  if (A7 + B7 !== (A7 - AMT7) + (B7 + AMT7) || A7 - AMT7 !== 2000) throw new Error('transactions: data drifted');
  var C7 = { code: {
    call: 'transfer(1, 2, ' + AMT7 + ')',
    f: ['begin transaction', 'wallet1.withdraw(' + AMT7 + ')', 'wallet2.isFrozen()', 'wallet2.deposit(' + AMT7 + ')', 'commit / rollback'],
    rule: ['RuntimeException', 'Error', 'IOException (checked)'],
    self: 'transferAll() → this.transfer(...)',
    sum: 'total = ' + (A7 + B7)
  } };
  var RULE7 = ['する', 'する', 'しない'];
  var B7b = K.mk('m7-');
  var R7 = function (c, k) {
    c.vis(k, { 'wa wb sum svc': [0], 'proxy': [1], 'tx': [2, 5], 'rule': [6], 'self': [7, 7], 'short': [8], 'moral': [8] });
    var va = A7, vb = B7;
    if (k === 2 || k === 4) va = A7 - AMT7;
    if (k === 3) { va = A7 - AMT7; vb = B7 + AMT7; }
    c.code('va', String(va));
    c.code('vb', String(vb));
    c.tone('wa', (k === 2 || k === 4) ? 'amber' : k === 5 ? 'red' : k === 3 ? 'green' : 'gray');
    c.tone('wb', k === 3 ? 'green' : k >= 4 && k <= 5 ? 'blue' : 'gray');
    c.mark('f0 f1 f2 f3 f4', '');
    if (k === 1) c.mark('f0', 'hot');
    if (k === 2) c.mark('f1', 'hot');
    if (k === 3) { c.mark('f0 f1 f2 f3', 'good'); c.mark('f4', 'good'); }
    if (k === 4) { c.mark('f0 f1', 'good'); c.mark('f2', 'bad'); c.mark('f3 f4', 'off'); }
    if (k === 5) { c.mark('f2', 'bad'); c.mark('f3', 'off'); c.mark('f4', 'bad'); }
    c.text('f2v', k >= 4 && k <= 5 ? 'true' : k === 3 ? 'false' : '');
    c.text('f4v', k === 3 ? 'コミット' : k === 5 ? 'ロールバック' : '');
    c.tone('tx', k === 3 ? 'green' : k === 5 ? 'red' : 'amber');
    c.text('txv', k === 3 ? 'コミット済み' : k === 5 ? 'ロールバック済み' : 'まだコミットされていない');
    c.tone('svc', k >= 1 ? 'blue' : 'gray');
  };
  S.push({
    level: 'mid', id: 'transactions', title: 'トランザクションとロールバック', pillar: 'データ', file: 'PointsService.java',
    tag: '<b>@Transactional</b> は、コミットかロールバックをするプロキシを通じて、複数の DB 変更を<b>まとめて</b>成功または失敗させます。',
    code: [
      '@Service',
      'class PointsService {',
      '  private final WalletRepository wallets;',
      '  // constructor omitted',
      '',
      '  @Transactional',
      '  public void transfer(long from, long to, int points) {',
      '    Wallet a = wallets.findById(from).orElseThrow();',
      '    Wallet b = wallets.findById(to).orElseThrow();',
      '    a.withdraw(points);                      // UPDATE 1',
      '    if (b.isFrozen()) throw new IllegalStateException("frozen");',
      '    b.deposit(points);                       // UPDATE 2',
      '  }                                          // commit, or roll back',
      '',
      '  // checked exceptions do NOT roll back unless you say so',
      '  @Transactional(rollbackFor = Exception.class)',
      '  public void importPoints(Path csv) throws IOException { /* ... */ }',
      '',
      '  public void transferAll() {',
      '    transfer(1, 2, 100);   // same class: skips the proxy!',
      '  }',
      '}'
    ].join('\n'),
    html:
      B7b.region('proxy', 20, 16, 380, 250, 'Spring のプロキシ · @Transactional', 'blue') +
      B7b.box('svc', 40, 44, 340, B7b.hd(esc(C7.code.call)) +
        C7.code.f.map(function (f, i) { return B7b.field('f' + i, esc(f), ''); }).join(''), 'gray') +
      B7b.box('wa', 420, 16, 170, B7b.hd('ウォレット 1') + '<div class="tjavaspring-val" id="tjavaspring-m7-va"></div>', 'gray') +
      B7b.box('wb', 610, 16, 170, B7b.hd('ウォレット 2') + '<div class="tjavaspring-val" id="tjavaspring-m7-vb"></div>', 'gray') +
      B7b.chip('sum', 420, 112, esc(C7.code.sum), 'purple') +
      B7b.item('tx', 610, 112, 170, B7b.span('txv'), 'chip amber') +
      B7b.box('rule', 420, 160, 360, B7b.hd('既定でロールバックする？') +
        C7.code.rule.map(function (r, i) { return B7b.field('u' + i, esc(r), RULE7[i]); }).join(''), 'purple') +
      B7b.box('self', 20, 282, 380, B7b.code(C7.code.self) + B7b.sub('同じクラスの中からの呼び出しはプロキシを通らないので、トランザクションは始まりません。'), 'red') +
      B7b.note('short', 20, 282, 380, 'トランザクションは<b>短く</b>。コミットまで DB 接続を握り続けるので、中で外部呼び出しをしません。', 'amber') +
      B7b.moral('moral', 'すべてか無か: プロキシ経由で、短く、正しい例外で'),
    steps: K.steps('m7-', R7, [
      [[6], K.f('{0} ポイントの移動には 2 回の更新が必要です。1 回目だけが起きると {0} ポイントが消えてしまいます。両方が<b>一緒に</b>成功するか失敗しなければなりません。', AMT7), 4200],
      [[5], '<b>@Transactional</b> を付けると、Spring は Bean を<b>プロキシ</b>で包みます。外からの呼び出しはプロキシを通り、まずトランザクションが開始されます。', 4200, 'proxy'],
      [[7, 8, 9], K.f('ウォレット 1 が {0} から {1} に減ります。変更は<b>まだコミットされていない</b>ので、ほかのトランザクションには {0} のままに見えます。', A7, A7 - AMT7), 4000, 'wa'],
      [[11, 12], K.f('正常な流れでは、ウォレット 2 が {0} を受け取り、メソッドが戻り、プロキシが<b>コミット</b>します。合計は {1} のままです。', AMT7, A7 + B7), 4000, 'wb'],
      [[10], '今度はウォレット 2 が凍結されています。引き出しの後、途中でメソッドが IllegalStateException を投げます。', 3800, 'f2'],
      [[12], K.f('プロキシは実行時例外を見て<b>ロールバック</b>します。ウォレット 1 は何もなかったように {0} に戻ります。', A7), 3800, 'wa'],
      [[14, 15, 16], '既定のルール: 非チェック例外はロールバックし、<b>チェック例外</b>はしません。チェック例外でも取り消したいなら rollbackFor を使います。', 4400, 'rule'],
      [[18, 19, 20], 'よくある落とし穴: <b>同じクラス</b>の別メソッドから transfer() を呼ぶとプロキシを通らず、トランザクションが始まりません。', 4000, 'self'],
      [[5, 12], 'DB 接続はコミットまで使用中のままです。トランザクション内の仕事は小さく速くしましょう。', 3800]
    ])
  });

  /* ======================= 8. Testing a Spring Boot app ======================= */
  var L8 = [
    { n: 420, ctx: 0, per: 4 },     // unit
    { n: 60, ctx: 2000, per: 30 },  // @WebMvcTest
    { n: 35, ctx: 3000, per: 40 },  // @DataJpaTest
    { n: 8, ctx: 9000, per: 500 }   // @SpringBootTest
  ];
  var T8 = L8.map(function (l) { return l.ctx + l.n * l.per; });
  var TOT8 = T8.reduce(function (s, x) { return s + x; }, 0);
  if (T8.join() !== '1680,3800,4400,13000' || TOT8 !== 22880) throw new Error('testing-spring: data drifted');
  var sec8 = function (ms) { return (ms / 1000).toFixed(1) + ' s'; };
  var C8 = { code: {
    beans: ['BookController', 'ApiErrors', 'MockMvc', 'BookService'],
    mvc: 'GET /api/books/99\n→ status 404 Not Found   ✓ passed',
    total: sec8(TOT8)
  } };
  var KIND8 = '本物';
  var LAYERS8 = ['単体テスト', '@WebMvcTest', '@DataJpaTest', '@SpringBootTest'];
  var B8 = K.mk('m8-');
  var POS8 = [[20, 300, 380], [55, 234, 310], [90, 168, 240], [125, 102, 170]];
  var R8 = function (c, k) {
    c.vis(k, { 'y0': [0], 'y1': [1], 'beans': [1, 2], 'mvc': [3, 3], 'y2': [4], 'y3': [5], 'tm': [6], 'cache': [7], 'moral': [8] });
    c.on('beans', k >= 1 && k <= 3);
    c.mark('b3', k >= 2 && k <= 3 ? 'hot' : '');
    [0, 1, 2, 3].forEach(function (i) { c.tone('y' + i, (k === [0, 1, 4, 5][i]) ? 'green' : 'blue'); });
    c.mark('t3', k >= 6 ? 'hot' : '');
  };
  S.push({
    level: 'mid', id: 'testing-spring', title: 'Spring Boot アプリのテスト', pillar: 'テスト', file: 'BookControllerTest.java',
    tag: '速い<b>単体テスト</b>をたくさん、Web 層とデータ層に絞った<b>スライステスト</b>をいくつか、<b>アプリ全体</b>のテストを少し。',
    code: [
      '// 1. plain unit test: no Spring',
      '@Test',
      'void addsTax() {',
      '  assertEquals(2640, new PriceCalculator().withTax(2400));',
      '}',
      '',
      '// 2. web slice: MVC beans only, service mocked',
      '@WebMvcTest(BookController.class)',
      'class BookControllerTest {',
      '  @Autowired MockMvc mvc;',
      '  @MockitoBean BookService service;',
      '',
      '  @Test',
      '  void missingBookIs404() throws Exception {',
      '    when(service.find(99)).thenThrow(new BookNotFound(99));',
      '    mvc.perform(get("/api/books/99")).andExpect(status().isNotFound());',
      '  }',
      '}',
      '',
      '// 3. data slice: JPA + a test database',
      '@DataJpaTest',
      'class BookRepositoryTest { /* save, then query */ }',
      '',
      '// 4. the whole app, on a random port',
      '@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)',
      'class CheckoutFlowTest { /* a few end-to-end flows */ }'
    ].join('\n'),
    html:
      POS8.map(function (p, i) {
        return B8.item('y' + i, p[0], p[1], p[2], B8.code(LAYERS8[i]) + B8.sub(K.f('テスト {0} 件', L8[i].n)), 'card blue tjavaspring-layer');
      }).join('') +
      B8.box('beans', 440, 16, 340, B8.hd('@WebMvcTest が読み込むもの') +
        C8.code.beans.map(function (b, i) { return B8.field('b' + i, esc(b), i < 3 ? KIND8 : '@MockitoBean'); }).join(''), 'purple') +
      B8.log('mvc', 440, 214, 340, esc(C8.code.mvc), 'green') +
      B8.box('tm', 440, 16, 340, B8.hd('実行時間（Tsubame Books）') +
        LAYERS8.map(function (l, i) { return B8.field('t' + i, esc(l), sec8(T8[i])); }).join('') +
        B8.field('t4', '合計', esc(C8.code.total)), 'amber') +
      B8.note('cache', 440, 244, 340, 'Spring はテストのコンテキストを<b>キャッシュ</b>し、設定が同じなら再利用します。モックの組み合わせが違うたびに新しく作られます。', 'blue') +
      B8.moral('moral', '速い単体テストを多く、スライスを少し、全体テストはわずかに'),
    steps: K.steps('m8-', R8, [
      [[0, 1, 2, 3, 4], 'ほとんどのテストに Spring は要りません。普通の単体テストは <b>new</b> でオブジェクトを作り、ミリ秒で終わります。', 3800, 'y0'],
      [[6, 7, 8, 9], '<b>@WebMvcTest</b> は Web 層だけを起動します。コントローラー、アドバイス、JSON です。サービスとリポジトリは含みません。', 4000, 'y1'],
      [[10], 'サービスは <b>@MockitoBean</b> で Mockito のモックに置き換わるので、何を返すか投げるかはテストが決めます。', 3800, 'b3'],
      [[13, 14, 15], '<b>MockMvc</b> は本物のサーバーなしでリクエストを送り、ステータスを確かめます。本 99 はないので <b>404</b>。', 3800, 'mvc'],
      [[19, 20, 21], '<b>@DataJpaTest</b> は JPA とリポジトリだけを起動し、テスト用 DB でマッピングとクエリを確かめます。', 3800, 'y2'],
      [[23, 24, 25], '<b>@SpringBootTest</b> はアプリ全体を起動します。主要な流れをエンドツーエンドで確かめるものを少しだけ持ちます。', 3600, 'y3'],
      [[24], K.f('この架空のテストスイートでは、アプリ全体のテスト {0} 件に {1} かかり、単体テスト {2} 件（{3}）よりずっと長くかかります。全体の実行は {4} です。', L8[3].n, sec8(T8[3]), L8[0].n, sec8(T8[0]), sec8(TOT8)), 4400, 't3'],
      [[7, 10], '設定が同じならキャッシュしたコンテキストが再利用されます。モックやプロパティの組み合わせが違うたびに新しく起動し、数秒かかります。', 4200, 'cache'],
      [[0, 7, 20, 24], '各チェックは、それを見つけられるいちばん安いテストに下ろし、遅いテストはそれでしか証明できないことに使います。', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'spring-data-jpa': {
      facts: [
        ['JPA', 'Jakarta Persistence: オブジェクトをテーブルに対応づける Java の標準 API。実装は通常 Hibernate'],
        ['@Entity · @Id', 'マッピングするクラスとその主キーの印'],
        ['JpaRepository<T, ID>', 'CRUD、並べ替え、ページングのメソッドが実装済みで手に入る'],
        ['派生クエリ', 'findByTitle のようなメソッド名を Spring Data がクエリに変える'],
        ['@Query', 'JPQL（または nativeQuery = true でネイティブ SQL）を自分で書く']
      ],
      pitfalls: [
        '本番のスキーマを Hibernate に作らせる（ddl-auto=update）。Flyway や Liquibase のようなマイグレーションツールを使います。',
        '誰も読めない長大な派生クエリ名: @Query に切り替えます。',
        '大きなテーブルで findAll() を呼ぶ: ページング（Pageable）か絞り込んだクエリを使います。'
      ],
      uses: [
        '管理画面や業務アプリ向けの CRUD バックエンド。',
        'ページングと並べ替え付きの簡単な絞り込み一覧。例: 商品カタログ。'
      ],
      interview: [
        { q: 'クラスを書いていないインターフェースを、Spring Data はどう実装するのですか？', a: '起動時にリポジトリのインターフェースごとにプロキシを作ります。標準メソッドは汎用の実装から来て、派生クエリはメソッド名から解析されてエンティティと照合されるので、書き間違いは起動時に失敗します。' },
        { q: 'JPQL と SQL の違いは何ですか？', a: 'JPQL はエンティティとそのフィールド（Book、b.priceYen）に対して書き、Hibernate が DB 用の SQL（books、price_yen）に翻訳します。ネイティブクエリは素の SQL で、特定の DB に縛られます。' }
      ]
    },
    'validation-errors': {
      facts: [
        ['Bean Validation', '@NotBlank、@Positive、@Size、@Email などの制約の Jakarta 標準。spring-boot-starter-validation を追加する'],
        ['@Valid', '@RequestBody（と入れ子のオブジェクト）の検証を起動する'],
        ['MethodArgumentNotValidException', '@Valid を付けたリクエスト本文が不正なときに投げられ、400 になる'],
        ['@RestControllerAdvice', 'すべてのコントローラーに効くグローバルな例外ハンドラー'],
        ['ProblemDetail', 'RFC 9457 の Problem Details を表す Spring の型: type、title、status、detail、instance と独自のプロパティ']
      ],
      pitfalls: [
        '@Valid を忘れる: record の制約は黙って無視されます。',
        'スタックトレースや SQL のエラーをクライアントに返す: 内部が漏れ、攻撃者を助けます。',
        'フィールドエラーの順番に頼る: 順番は保証されないので、クライアントはフィールド名で照合します。'
      ],
      uses: [
        'フロントエンドが各フィールドの横に表示できるエラーメッセージ付きの、フォームと API の入力チェック。',
        'どのサービスも同じ形でエラーに答える、全社共通のエラー形式。'
      ],
      interview: [
        { q: 'バリデーションはどこで行うべきですか？', a: '形と書式は入り口で（リクエストに @Valid）、「このクーポンは期限切れ」のようにデータが必要な業務ルールはドメインやサービスで行います。DB の制約は最後の安全網です。' },
        { q: 'グローバルなエラーハンドラーを 1 つ使うのはなぜですか？', a: 'どのエンドポイントも同じ形式と正しいステータスコードでエラーを返し、対応づけが 1 か所にまとまり、コントローラーに try/catch が要らなくなります。' }
      ]
    },
    'transactions': {
      facts: [
        ['@Transactional', 'メソッドをトランザクション内で実行: 戻ればコミット、非チェック例外ならロールバック'],
        ['プロキシ', 'Spring が Bean を包む。プロキシを通った呼び出しだけがトランザクションを得る'],
        ['rollbackFor', '指定したチェック例外でもロールバックする'],
        ['readOnly = true', '読み取り専用の仕事であることのヒント。変更検知を省けることがある'],
        ['伝播（propagation）', 'REQUIRED（既定）は既存のトランザクションに参加し、REQUIRES_NEW はそれを中断して別のものを始める']
      ],
      pitfalls: [
        '自己呼び出し: 同じクラスから @Transactional メソッドを呼ぶとプロキシを素通りします。',
        'メソッド内で例外をキャッチする: プロキシには見えないので、コミットされます。',
        'トランザクション内の遅い外部呼び出し: その間ずっと DB 接続を握っています。'
      ],
      uses: [
        'お金やポイントの移動、在庫の引き当て、注文の確定。',
        '整合性を保つべき複数の行を変更するあらゆるユースケース。'
      ],
      interview: [
        { q: '@Transactional が効かないのはどんなときですか？', a: '同じクラスの中から呼ばれている、古い構成で public でない、Bean が Spring の管理外、例外がキャッチされているかチェック例外である、のいずれかです。どの場合も、プロキシが動かないか、ロールバックする理由を見ていません。' },
        { q: '既定でロールバックするのはどの例外ですか？', a: '非チェック例外です。RuntimeException とそのサブクラス、そして Error。チェック例外は rollbackFor に挙げない限りコミットされます。' }
      ]
    },
    'testing-spring': {
      facts: [
        ['@WebMvcTest', 'Web スライス: コントローラー、アドバイス、コンバーター、MockMvc'],
        ['@DataJpaTest', 'JPA スライス: エンティティ、リポジトリ、テスト用 DB。各テストはロールバックされる'],
        ['@SpringBootTest', 'アプリケーションコンテキスト全体。本物のポートで起動することもできる'],
        ['@MockitoBean', 'コンテキスト内の Bean を Mockito のモックに置き換える（@MockBean の後継）'],
        ['Testcontainers', 'テスト用に Docker で本物の DB を起動する。例: 本番と同じ PostgreSQL のバージョン']
      ],
      pitfalls: [
        '何でも @SpringBootTest にする: スイートが遅くなり、開発者が実行しなくなります。',
        'テストクラスごとにモックの組み合わせが違う: コンテキストのキャッシュが役に立ちません。',
        '本番と挙動の違うインメモリ DB でテストする。'
      ],
      uses: [
        'プルリクエストごとに走る速い CI パイプライン。',
        'MockMvc で、ステータスコードと JSON の形を契約のようにチェックする。'
      ],
      interview: [
        { q: 'テストスライスとは何ですか？', a: 'アプリケーションコンテキストのうち、1 つの層に必要な部分だけを起動するテストです。たとえば @WebMvcTest の Web 層。アプリ全体より速く、テストの焦点もはっきりします。' },
        { q: 'Spring のテストを速く保つには？', a: 'ロジックの大半は普通の単体テストで、全体ではなくスライスを使い、テスト設定を共通にしてコンテキストのキャッシュを再利用し、エンドツーエンドのテストは少数にします。' }
      ]
    }
  });
})();
