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
    level: 'mid', id: 'spring-data-jpa', title: 'Data with Spring Data JPA', pillar: 'Data', file: 'BookRepository.java',
    tag: 'Map a class to a table with <b>@Entity</b>, declare a repository <b>interface</b>, and Spring Data writes the queries.',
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
      B5.note('res', 20, 320, 370, K.f('Called with max = {0}: books {1} and {2} match (in stock, under {0} yen).', MAX5, HIT5[0], HIT5[1]), 'green') +
      B5.note('opt', 410, 320, 370, B5.code(C5.code.opt) + 'No row? You get Optional.empty(), not null.', 'purple') +
      B5.moral('moral', 'Describe the query; Spring Data writes the plumbing. Still read the SQL'),
    steps: K.steps('m5-', R5, [
      [[0, 1, 2, 3, 4, 5, 6, 7, 8], '<b>@Entity</b> maps a class to a table and each field to a column. Spring Boot’s default naming turns priceYen into <b>price_yen</b>.', 4200, 'ent tbl'],
      [[10], 'The repository is only an <b>interface</b>. Extending JpaRepository gives you save, findById, findAll, deleteById and paging, with no class to write.', 4400],
      [[20, 21], 'Spring Data builds the implementation at startup. <b>save</b> becomes an INSERT, <b>findById</b> a SELECT by primary key.', 4000, 'sql'],
      [[11], 'A <b>derived query</b>: Spring Data reads the method name and splits it into parts.', 3400],
      [[11], 'Each part becomes a condition: in_stock = true <b>and</b> price_yen &lt; ?. A misspelled property fails at startup, not in production.', 4400, 'sql'],
      [[11], K.f('Called with max = {0}, it returns the {1} books that are in stock and cheaper than {0} yen.', MAX5, HIT5.length), 3800, 'res'],
      [[12], 'A finder for one row returns <b>Optional</b>, so “not found” is a value you must handle, not a surprise null.', 3800, 'opt'],
      [[14, 15, 16, 17], 'When a name gets too long, write the query with <b>@Query</b>. JPQL talks about entities and fields, not tables and columns.', 4200, 'sql'],
      [[22], 'Turn on SQL logging while you develop. Generated queries are convenient, but you are still responsible for what reaches the database.', 3800]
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
    level: 'mid', id: 'validation-errors', title: 'Validation and Error Responses', pillar: 'Web', file: 'BookApi.java',
    tag: 'Check input at the edge with <b>@Valid</b>, and turn every error into one consistent <b>Problem Details</b> response.',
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
      B6.box('ctl', 576, 16, 204, B6.hd('create()', 'ctlh') + B6.sub('Never runs for invalid input.'), 'gray') +
      B6.chip('thr', 576, 120, esc(C6.code.thr), 'red') +
      B6.box('pd', 20, 176, 380, B6.code('', 'pdh') + B6.code('', 'pdv'), 'red') +
      B6.box('adv', 420, 176, 360, B6.hd('@RestControllerAdvice') +
        C6.code.adv.map(function (r, i) { return B6.field('a' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      B6.note('raw', 20, 176, 380, 'No handler for an exception? The client gets a <b>500</b>. Log the details on the server, and never send stack traces to the client.', 'red') +
      B6.moral('moral', 'Validate at the edge; answer every error in one consistent format'),
    steps: K.steps('m6-', R6, [
      [[0, 1, 2, 3], 'Input from outside is never trusted. Constraint annotations on the record describe what a valid new book looks like.', 3800, 'gate'],
      [[5, 6], 'A client sends an empty title and a negative price. <b>@Valid</b> checks the body before your method is called.', 3800, 'req'],
      [[1, 2, 3], 'Two constraints fail and one passes. Validation collects <b>every</b> error, not only the first one.', 3600, 'g0 g1'],
      [[6, 7], 'Your controller method never runs, so bad data cannot reach the service or the database.', 3400, 'ctl'],
      [[18, 19, 20, 21, 22, 23, 24], 'The advice turns the exception into a <b>400</b> with a Problem Details body (RFC 9457) that lists each field error.', 4400, 'pd'],
      [[12, 13], 'Errors from deeper code work the same way. <b>GET /api/books/99</b> makes the service throw BookNotFound.', 3800, 'thr'],
      [[13, 14, 15, 16], 'One handler maps it to <b>404 Not Found</b> with a clear detail message, for every controller in the app.', 3800, 'pd'],
      [[10, 11], 'Without a matching handler, an unexpected exception becomes a <b>500</b>. Log it with a request id; never leak stack traces.', 4000, 'raw'],
      [[0, 10], 'Clients get the same shape for every error, so their code can show a message or highlight the right field.', 3600]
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
  var RULE7 = ['yes', 'yes', 'no'];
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
    c.text('f4v', k === 3 ? 'commit' : k === 5 ? 'rollback' : '');
    c.tone('tx', k === 3 ? 'green' : k === 5 ? 'red' : 'amber');
    c.text('txv', k === 3 ? 'Committed' : k === 5 ? 'Rolled back' : 'Not committed yet');
    c.tone('svc', k >= 1 ? 'blue' : 'gray');
  };
  S.push({
    level: 'mid', id: 'transactions', title: 'Transactions and Rollback', pillar: 'Data', file: 'PointsService.java',
    tag: '<b>@Transactional</b> makes several database changes succeed or fail <b>together</b>, through a proxy that commits or rolls back.',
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
      B7b.region('proxy', 20, 16, 380, 250, 'Spring proxy · @Transactional', 'blue') +
      B7b.box('svc', 40, 44, 340, B7b.hd(esc(C7.code.call)) +
        C7.code.f.map(function (f, i) { return B7b.field('f' + i, esc(f), ''); }).join(''), 'gray') +
      B7b.box('wa', 420, 16, 170, B7b.hd('Wallet 1') + '<div class="tjavaspring-val" id="tjavaspring-m7-va"></div>', 'gray') +
      B7b.box('wb', 610, 16, 170, B7b.hd('Wallet 2') + '<div class="tjavaspring-val" id="tjavaspring-m7-vb"></div>', 'gray') +
      B7b.chip('sum', 420, 112, esc(C7.code.sum), 'purple') +
      B7b.item('tx', 610, 112, 170, B7b.span('txv'), 'chip amber') +
      B7b.box('rule', 420, 160, 360, B7b.hd('Rolls back by default?') +
        C7.code.rule.map(function (r, i) { return B7b.field('u' + i, esc(r), RULE7[i]); }).join(''), 'purple') +
      B7b.box('self', 20, 282, 380, B7b.code(C7.code.self) + B7b.sub('A call inside the same class does not pass through the proxy: no transaction starts.'), 'red') +
      B7b.note('short', 20, 282, 380, 'Keep transactions <b>short</b>: no remote calls inside, because the database connection is held until commit.', 'amber') +
      B7b.moral('moral', 'All or nothing: through the proxy, short, and with the right exceptions'),
    steps: K.steps('m7-', R7, [
      [[6], K.f('Moving {0} points takes two updates. If only the first one happens, {0} points vanish. Both must succeed or fail <b>together</b>.', AMT7), 4200],
      [[5], '<b>@Transactional</b> makes Spring wrap the bean in a <b>proxy</b>. A call from outside passes through it, and it opens a transaction first.', 4200, 'proxy'],
      [[7, 8, 9], K.f('Wallet 1 drops from {0} to {1}. The change is <b>not committed</b> yet, so other transactions still see {0}.', A7, A7 - AMT7), 4000, 'wa'],
      [[11, 12], K.f('On the happy path wallet 2 receives {0}, the method returns and the proxy <b>commits</b>. The total is still {1}.', AMT7, A7 + B7), 4000, 'wb'],
      [[10], 'Now wallet 2 is frozen. The method throws an IllegalStateException halfway, after the withdrawal.', 3800, 'f2'],
      [[12], K.f('The proxy sees a runtime exception and <b>rolls back</b>: wallet 1 holds {0} again, as if nothing had happened.', A7), 3800, 'wa'],
      [[14, 15, 16], 'The default rule: unchecked exceptions roll back, <b>checked</b> ones do not. Use rollbackFor when a checked exception must undo the work.', 4400, 'rule'],
      [[18, 19, 20], 'A classic trap: calling transfer() from another method <b>in the same class</b> skips the proxy, so no transaction starts.', 4000, 'self'],
      [[5, 12], 'The database connection stays busy until commit, so keep the work inside a transaction small and fast.', 3800]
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
  var KIND8 = 'real';
  var LAYERS8 = ['Unit tests', '@WebMvcTest', '@DataJpaTest', '@SpringBootTest'];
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
    level: 'mid', id: 'testing-spring', title: 'Testing a Spring Boot App', pillar: 'Testing', file: 'BookControllerTest.java',
    tag: 'Many fast <b>unit tests</b>, focused <b>slice tests</b> for the web and data layers, and a few <b>full-app</b> tests.',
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
        return B8.item('y' + i, p[0], p[1], p[2], B8.code(LAYERS8[i]) + B8.sub(K.f('{0} tests', L8[i].n)), 'card blue tjavaspring-layer');
      }).join('') +
      B8.box('beans', 440, 16, 340, B8.hd('@WebMvcTest loads') +
        C8.code.beans.map(function (b, i) { return B8.field('b' + i, esc(b), i < 3 ? KIND8 : '@MockitoBean'); }).join(''), 'purple') +
      B8.log('mvc', 440, 214, 340, esc(C8.code.mvc), 'green') +
      B8.box('tm', 440, 16, 340, B8.hd('Run time (Tsubame Books)') +
        LAYERS8.map(function (l, i) { return B8.field('t' + i, esc(l), sec8(T8[i])); }).join('') +
        B8.field('t4', 'Total', esc(C8.code.total)), 'amber') +
      B8.note('cache', 440, 244, 340, 'Spring <b>caches</b> a test context and reuses it when the setup is the same. Every different set of mocks builds a new one.', 'blue') +
      B8.moral('moral', 'Many fast unit tests, some slices, a few full-app tests'),
    steps: K.steps('m8-', R8, [
      [[0, 1, 2, 3, 4], 'Most tests need no Spring at all. A plain unit test creates the object with <b>new</b> and runs in milliseconds.', 3800, 'y0'],
      [[6, 7, 8, 9], '<b>@WebMvcTest</b> starts only the web layer: controllers, advice and JSON. Services and repositories are left out.', 4000, 'y1'],
      [[10], 'The service is replaced by a Mockito mock with <b>@MockitoBean</b>, so the test decides what it returns or throws.', 3800, 'b3'],
      [[13, 14, 15], '<b>MockMvc</b> sends a request without a real server and checks the status: book 99 is missing, so <b>404</b>.', 3800, 'mvc'],
      [[19, 20, 21], '<b>@DataJpaTest</b> starts only JPA and the repositories, against a test database, to check mappings and queries.', 3800, 'y2'],
      [[23, 24, 25], '<b>@SpringBootTest</b> starts the whole app. Keep a few of these for the main flows, end to end.', 3600, 'y3'],
      [[24], K.f('In this fictional suite the {0} full-app tests take {1}, far longer than the {2} unit tests ({3}). The whole run takes {4}.', L8[3].n, sec8(T8[3]), L8[0].n, sec8(T8[0]), sec8(TOT8)), 4400, 't3'],
      [[7, 10], 'Spring reuses a cached context when the setup matches. Each different mix of mocks or properties starts a new one, which costs seconds.', 4200, 'cache'],
      [[0, 7, 20, 24], 'Push each check down to the cheapest test that can catch it, and keep the slow ones for what only they can prove.', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'spring-data-jpa': {
      facts: [
        ['JPA', 'Jakarta Persistence: the standard Java API for mapping objects to tables; Hibernate is the usual implementation'],
        ['@Entity · @Id', 'Marks a mapped class and its primary key'],
        ['JpaRepository<T, ID>', 'CRUD, sorting and paging methods, implemented for you'],
        ['Derived query', 'A method name such as findByTitle that Spring Data turns into a query'],
        ['@Query', 'Write JPQL (or native SQL with nativeQuery = true) yourself']
      ],
      pitfalls: [
        'Letting Hibernate create the production schema (ddl-auto=update). Use a migration tool such as Flyway or Liquibase.',
        'Huge derived-query names that nobody can read: switch to @Query.',
        'Calling findAll() on a big table: use paging (Pageable) or a filtered query.'
      ],
      uses: [
        'CRUD back ends for admin screens and business apps.',
        'Simple filtered lists with paging and sorting, e.g. product catalogues.'
      ],
      interview: [
        { q: 'How does Spring Data implement an interface you never wrote a class for?', a: 'At startup it creates a proxy for each repository interface. Standard methods come from a generic implementation; derived queries are parsed from the method names and checked against the entity, so typos fail at startup.' },
        { q: 'What is the difference between JPQL and SQL?', a: 'JPQL is written against entities and their fields (Book, b.priceYen), and Hibernate translates it into SQL for your database (books, price_yen). Native queries are plain SQL and tie you to one database.' }
      ]
    },
    'validation-errors': {
      facts: [
        ['Bean Validation', 'Jakarta standard for constraints such as @NotBlank, @Positive, @Size, @Email; add spring-boot-starter-validation'],
        ['@Valid', 'Triggers validation of a @RequestBody (and nested objects)'],
        ['MethodArgumentNotValidException', 'Thrown when a @Valid request body fails; becomes 400'],
        ['@RestControllerAdvice', 'Global exception handlers for all controllers'],
        ['ProblemDetail', 'Spring’s type for RFC 9457 Problem Details: type, title, status, detail, instance, plus custom properties']
      ],
      pitfalls: [
        'Forgetting @Valid: the constraints on the record are then silently ignored.',
        'Returning stack traces or SQL errors to clients: it leaks internals and helps attackers.',
        'Relying on the order of field errors: it is not guaranteed, so clients should match by field name.'
      ],
      uses: [
        'Form and API input checks with error messages a front end can show next to each field.',
        'A company-wide error format so every service answers errors the same way.'
      ],
      interview: [
        { q: 'Where should validation happen?', a: 'At the edge for shape and format (@Valid on the request), and in the domain or service for business rules that need data, such as “this coupon has expired”. Database constraints are the last safety net.' },
        { q: 'Why use one global error handler?', a: 'Every endpoint returns errors in the same format and with the right status code, the mapping lives in one place, and controllers stay free of try/catch blocks.' }
      ]
    },
    'transactions': {
      facts: [
        ['@Transactional', 'Runs the method in a transaction: commit on return, roll back on an unchecked exception'],
        ['Proxy', 'Spring wraps the bean; only calls that pass through the proxy get a transaction'],
        ['rollbackFor', 'Also roll back for the given checked exceptions'],
        ['readOnly = true', 'A hint for read-only work; can skip dirty checking'],
        ['Propagation', 'REQUIRED (default) joins an existing transaction; REQUIRES_NEW suspends it and starts another']
      ],
      pitfalls: [
        'Self-invocation: calling a @Transactional method from the same class bypasses the proxy.',
        'Catching the exception inside the method: the proxy never sees it, so it commits.',
        'Slow remote calls inside a transaction: the database connection is held the whole time.'
      ],
      uses: [
        'Money and points transfers, stock reservations, order placement.',
        'Any use case that changes several rows that must stay consistent.'
      ],
      interview: [
        { q: 'Why might @Transactional have no effect?', a: 'The method is called from inside the same class, it is not public on an older setup, the bean is not managed by Spring, or the exception is caught or checked. In each case the proxy either never runs or never sees a reason to roll back.' },
        { q: 'Which exceptions roll back by default?', a: 'Unchecked ones: RuntimeException and its subclasses, and Error. Checked exceptions commit unless you list them with rollbackFor.' }
      ]
    },
    'testing-spring': {
      facts: [
        ['@WebMvcTest', 'Web slice: controllers, advice, converters, MockMvc'],
        ['@DataJpaTest', 'JPA slice: entities, repositories, a test database; each test rolls back'],
        ['@SpringBootTest', 'The full application context, optionally with a real port'],
        ['@MockitoBean', 'Replaces a bean in the context with a Mockito mock (successor of @MockBean)'],
        ['Testcontainers', 'Starts a real database in Docker for tests, e.g. the same PostgreSQL version as production']
      ],
      pitfalls: [
        'Using @SpringBootTest for everything: the suite gets slow and developers stop running it.',
        'A different set of mocks in every test class: the context cache cannot help.',
        'Testing against an in-memory database that behaves differently from production.'
      ],
      uses: [
        'A fast CI pipeline that runs on every pull request.',
        'Contract-like checks of status codes and JSON shapes with MockMvc.'
      ],
      interview: [
        { q: 'What is a test slice?', a: 'A test that starts only the part of the application context one layer needs, such as the web layer with @WebMvcTest. It is faster than the full app and keeps the test focused.' },
        { q: 'How do you keep Spring tests fast?', a: 'Most logic in plain unit tests, slices instead of full contexts, shared test configuration so the context cache is reused, and only a few end-to-end tests.' }
      ]
    }
  });
})();
