/* Java & Spring Boot track: Foundations lessons (level 'core') + the small stage kit (window.TJSB) every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(c, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code, URLs and JSON shown on stage live under a `code` key, so they stay in English in Japanese.
 * Every class and id starts with tjavaspring- (CSS: core.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tjavaspring-';
  var TONES = 'gray blue green red amber purple';
  var WT = P + 'ok ' + P + 'err ' + P + 'blue ' + P + 'amber';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var pre = function (p, s) { return String(s).split(' ').filter(Boolean).map(function (x) { return P + p + x; }).join(' '); };

  var K = window.TJSB = {
    esc: esc,
    /* F('{0} of {1}', a, b): one translatable template with numbered slots */
    f: function (t) { var args = arguments; return String(t).replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; }); },
    /* markup builders with ids prefixed by tjavaspring-<p> */
    mk: function (p) {
      var f = P + p;
      return {
        svg: svg,
        wire: function (id, d, o) { return wire(f + id, d, o); },
        box: function (id, x, y, w, html, tone) { return I(f + id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
        chip: function (id, x, y, html, tone) { return I(f + id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
        note: function (id, x, y, w, html, tone) { return I(f + id, x, y, html, { w: w, cls: P + 'note ' + (tone || 'amber') + ' hidden' }); },
        log: function (id, x, y, w, html, tone) { return I(f + id, x, y, html, { w: w, cls: P + 'log ' + (tone || 'gray') + ' hidden' }); },
        region: function (id, x, y, w, h, label, tone) {
          return I(f + id, x, y, '<span class="' + P + 'rl">' + label + '</span>', { w: w, h: h, cls: P + 'region ' + (tone || '') + ' hidden' });
        },
        label: function (id, x, y, html) { return I(f + id, x, y, html, { cls: 'label hidden' }); },
        item: function (id, x, y, w, html, cls) { return I(f + id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); },
        moral: function (id, text) { return I(f + id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
        hd: function (html, id) { return '<div class="' + P + 'hd"' + (id ? ' id="' + f + id + '"' : '') + '>' + html + '</div>'; },
        sub: function (html, id) { return '<div class="' + P + 'sub"' + (id ? ' id="' + f + id + '"' : '') + '>' + html + '</div>'; },
        code: function (s, id, dim) { return '<div class="' + P + 'code' + (dim ? ' ' + P + 'dim' : '') + '"' + (id ? ' id="' + f + id + '"' : '') + '>' + esc(s || '') + '</div>'; },
        span: function (id, html) { return '<span id="' + f + id + '">' + (html || '') + '</span>'; },
        field: function (id, l, r) { return '<div class="field" id="' + f + id + '"><i>' + l + '</i><b id="' + f + id + 'v">' + (r || '') + '</b></div>'; },
        bar: function (id) { return '<div class="' + P + 'bar"><i id="' + f + id + '"></i></div>'; }
      };
    },
    /* step painter bound to one lesson prefix */
    ctx: function (a, p) {
      var ids = function (s) { return pre(p, s); };
      var c = {
        a: a,
        on: function (s, cond) {
          String(s).split(' ').forEach(function (x) {
            if (!x) return;
            var id = P + p + x, e = a.el(id);
            if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
            else if (cond) a.show(id); else a.hide(id);
          });
        },
        /* show items while from <= k <= to: { 'id id2': [from, to] } */
        vis: function (k, map) { Object.keys(map).forEach(function (s) { var r = map[s]; c.on(s, k >= r[0] && k <= (r.length > 1 ? r[1] : 99)); }); },
        tone: function (s, t) { a.rm(ids(s), TONES); if (t) a.add(ids(s), t); },
        cls: function (s, cl, cond) { if (cond) a.add(ids(s), cl); else a.rm(ids(s), cl); },
        /* a field highlight: '' | 'hot' | 'bad' | 'good' | 'off' */
        mark: function (s, m) { a.rm(ids(s), P + 'hot ' + P + 'bad ' + P + 'good ' + P + 'off'); if (m) a.add(ids(s), P + m); },
        text: function (s, h) { a.text(ids(s), h); },
        code: function (s, str) { a.text(ids(s), esc(str)); },
        move: function (s, x, y) { a.move(ids(s), x, y); },
        css: function (s, prop, v) { a.css(ids(s), prop, v); },
        /* wire colour: '' | 'ok' | 'err' | 'blue' | 'amber' */
        wt: function (s, t) { a.rm(ids(s), WT); if (t) a.add(ids(s), P + t); },
        send: function (f, t, label, cl) { a.send(P + p + f, P + p + t, label, cl); }
      };
      return c;
    },
    /* rows: [lines, caption, wait, flashIds] */
    steps: function (p, R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(K.ctx(a, p), k); if (r[3]) a.flash(pre(p, r[3])); }, wait: r[2] || 3800 };
      });
    }
  };

  var S = [];

  /* ======================= 1. Your first Spring Boot app ======================= */
  var C1 = { code: {
    app: 'BooksApplication\nmain() → SpringApplication.run()',
    meta: ['@Configuration', '@EnableAutoConfiguration', '@ComponentScan'],
    starter: 'spring-boot-starter-web',
    ctx: 'ApplicationContext',
    beans: ['Tomcat :8080', 'DispatcherServlet', 'ObjectMapper', 'HelloController'],
    log: 'Tomcat started on port 8080 (http)\nStarted BooksApplication in 1.9 s',
    req: 'GET /hello', body: '"Hello from Tsubame Books"'
  } };
  var B1 = K.mk('c1-');
  var R1 = function (c, k) {
    c.vis(k, {
      'app': [0], 'm0 m1 m2': [1], 'st': [2], 'ctx': [3], 'b0 b1 b2 auto': [4], 'b3': [5], 'log': [6],
      'cl w0 w1': [7], 'rs w2': [8], 'moral': [8]
    });
    c.tone('b0 b1 b2', k === 4 ? 'blue' : 'gray');
    c.tone('b3', 'green');
    c.wt('w0 w1 w2', k >= 8 ? 'ok' : 'blue');
    c.tone('auto', 'blue');
  };
  S.push({
    level: 'core', id: 'first-app', title: 'はじめての Spring Boot アプリ', pillar: '基本', file: 'BooksApplication.java',
    tag: '<b>main</b> メソッドを持つクラス 1 つと<b>スターター</b>の依存 1 つで、Spring Boot が動く Web サーバーを用意してくれます。',
    code: [
      '// Tsubame Books · a fictional online bookshop',
      'package com.tsubame.books;',
      '',
      'import org.springframework.boot.SpringApplication;',
      'import org.springframework.boot.autoconfigure.SpringBootApplication;',
      'import org.springframework.web.bind.annotation.*;',
      '',
      '@SpringBootApplication',
      'public class BooksApplication {',
      '  public static void main(String[] args) {',
      '    SpringApplication.run(BooksApplication.class, args);',
      '  }',
      '}',
      '',
      '@RestController',
      'class HelloController {',
      '  @GetMapping("/hello")',
      '  String hello() {',
      '    return "Hello from Tsubame Books";',
      '  }',
      '}',
      '',
      '// build.gradle: implementation "org.springframework.boot:spring-boot-starter-web"',
      '// ./gradlew bootRun   →  Tomcat started on port 8080 (http)',
      '// curl localhost:8080/hello'
    ].join('\n'),
    html: B1.svg(
        B1.wire('w0', 'M 608 52 C 560 52 520 104 472 104') +
        B1.wire('w1', 'M 380 122 L 380 190') +
        B1.wire('w2', 'M 476 208 C 530 208 560 196 606 196')) +
      B1.box('app', 20, 16, 250, B1.hd('@SpringBootApplication') + B1.code(C1.code.app), 'blue') +
      C1.code.meta.map(function (m, i) { return B1.chip('m' + i, 20, 122 + i * 34, esc(m), 'blue'); }).join('') +
      B1.box('st', 20, 236, 250, B1.hd(esc(C1.code.starter)) +
        B1.field('s0', 'Spring MVC', 'ルーティング') + B1.field('s1', 'Jackson', 'JSON') + B1.field('s2', 'Tomcat', 'Web サーバー'), 'purple') +
      B1.region('ctx', 290, 16, 300, 306, esc(C1.code.ctx), 'blue') +
      C1.code.beans.map(function (b, i) { return B1.chip('b' + i, 306, i < 3 ? 44 + i * 40 : 190, esc(b), 'gray'); }).join('') +
      B1.note('auto', 306, 236, 268, '自動構成: これらのライブラリーがクラスパスにあるので、その Bean が自動で作られます。', 'blue') +
      B1.log('log', 290, 332, 300, esc(C1.code.log), 'green') +
      B1.box('cl', 610, 16, 170, B1.hd('curl') + B1.code(C1.code.req), 'amber') +
      B1.box('rs', 610, 160, 170, B1.hd('200 OK') + B1.code(C1.code.body), 'green') +
      B1.moral('moral', 'スターター + 自動構成 + コンポーネントスキャン = 動く Web アプリ'),
    steps: K.steps('c1-', R1, [
      [[7, 8, 9, 10, 11, 12], 'Spring Boot アプリは、<b>main</b> メソッドを持つ普通のクラス 1 つから始まります。起動にほかのものは要りません。', 3600, 'app'],
      [[7], '<b>@SpringBootApplication</b> は 3 つのアノテーションを 1 つにしたものです。設定クラスの印を付け、自動構成をオンにし、このパッケージのコンポーネントをスキャンします。', 4400],
      [[22], '<b>スターター</b>の依存 1 つで、検証済みのライブラリー一式が入ります。ルーティングの Spring MVC、JSON の Jackson、組み込みの Tomcat サーバーです。', 4200, 'st'],
      [[10], '<b>SpringApplication.run</b> は <b>ApplicationContext</b> を作ります。アプリのすべてのオブジェクト（すべての <b>Bean</b>）を入れるコンテナです。', 4000, 'ctx'],
      [[10], '<b>自動構成</b>はクラスパス上の Tomcat と Spring MVC を見つけ、その Bean を作ってくれます。Web サーバー、DispatcherServlet、JSON マッパーです。', 4400],
      [[14, 15, 16, 17, 18, 19, 20], 'コンポーネントスキャンが同じパッケージの <b>HelloController</b> を見つけ、これも Bean に加えます。これはあなた自身のコードです。', 3800, 'b3'],
      [[23], '組み込みサーバーは同じ JVM の中で起動します。別のサーバーをインストールする必要はありません。アプリ<b>そのもの</b>がサーバーです。', 3800, 'log'],
      [[24, 16], '<b>GET /hello</b> のリクエストは DispatcherServlet に届き、そのパスに対応するメソッドが選ばれます。', 3800, 'b1'],
      [[17, 18], 'メソッドの戻り値が、ステータス <b>200 OK</b> とともにレスポンスの本文として返ります。', 3800, 'rs']
    ])
  });

  /* ======================= 2. Beans and dependency injection ======================= */
  var D2 = { BOOK: 7, PRICE: 2400, TAX: 10 };
  D2.TOTAL = D2.PRICE * (100 + D2.TAX) / 100;
  if (D2.TOTAL !== 2640) throw new Error('beans-di: data drifted');
  var C2 = { code: {
    bad: 'class OrderService {\n  repo = new BookRepository();\n  calc = new PriceCalculator();\n}',
    repo: ['@Repository', 'BookRepository'], calc: ['@Component', 'PriceCalculator'], svc: ['@Service', 'OrderService'],
    f0: 'books.priceOf(' + D2.BOOK + ')', f1: 'prices.withTax()',
    users: ['CartController', 'CheckoutController'],
    fake: 'new OrderService(\n  fakeRepo,\n  new PriceCalculator())',
    ctx: 'ApplicationContext'
  } };
  var B2 = K.mk('c2-');
  var R2 = function (c, k) {
    c.vis(k, {
      'bad': [0], 'ctx repo calc svc': [1], 'w0 w1': [2], 'o0 o1': [3], 'o2': [4], 'f0 f1': [5],
      'u0 u1 w2 w3 one': [6], 'fake': [7], 'moral': [8]
    });
    c.tone('repo calc', k >= 3 ? 'green' : 'gray');
    c.tone('svc', k >= 4 ? 'green' : 'gray');
    c.wt('w0 w1', k >= 4 ? 'ok' : '');
    c.wt('w2 w3', 'blue');
    c.text('f0v', k >= 5 ? String(D2.PRICE) : '');
    c.text('f1v', k >= 5 ? String(D2.TOTAL) : '');
  };
  S.push({
    level: 'core', id: 'beans-di', title: 'Bean と依存性の注入', pillar: 'コンテナ', file: 'OrderService.java',
    tag: 'クラスは自分に<b>必要なもの</b>を宣言し、Spring コンテナが正しい順番で生成して部品を<b>注入</b>します。',
    code: [
      '// Tsubame Books: three classes, wired by the container',
      '@Repository',
      'class BookRepository {',
      '  int priceOf(long bookId) { /* reads the database */ }',
      '}',
      '',
      '@Component',
      'class PriceCalculator {',
      '  int withTax(int yen) { return yen * 110 / 100; }  // 10% tax',
      '}',
      '',
      '@Service',
      'class OrderService {',
      '  private final BookRepository books;',
      '  private final PriceCalculator prices;',
      '',
      '  // constructor injection: no "new", no @Autowired needed',
      '  OrderService(BookRepository books, PriceCalculator prices) {',
      '    this.books = books;',
      '    this.prices = prices;',
      '  }',
      '',
      '  int total(long bookId) {',
      '    return prices.withTax(books.priceOf(bookId));',
      '  }',
      '}',
      '',
      '// unit test: pass the dependencies yourself',
      '// new OrderService(fakeRepo, new PriceCalculator())'
    ].join('\n'),
    html: B2.svg(
        B2.wire('w0', 'M 512 78 C 534 78 536 128 558 128') +
        B2.wire('w1', 'M 512 178 C 534 178 536 148 558 148') +
        B2.wire('w2', 'M 420 292 C 440 250 600 250 640 212') +
        B2.wire('w3', 'M 700 292 L 700 212')) +
      B2.box('bad', 20, 16, 250, B2.hd('コンテナがない場合') + B2.code(C2.code.bad) +
        B2.sub('溶接状態: テストしにくく、差し替えにくい。'), 'red') +
      B2.region('ctx', 290, 16, 490, 356, esc(C2.code.ctx), 'blue') +
      B2.box('repo', 310, 44, 200, B2.hd(esc(C2.code.repo[0])) + B2.code(C2.code.repo[1]), 'gray') +
      B2.box('calc', 310, 144, 200, B2.hd(esc(C2.code.calc[0])) + B2.code(C2.code.calc[1]), 'gray') +
      B2.box('svc', 560, 70, 200, B2.hd(esc(C2.code.svc[0])) + B2.code(C2.code.svc[1]) +
        B2.field('f0', esc(C2.code.f0), '') + B2.field('f1', esc(C2.code.f1), ''), 'gray') +
      B2.chip('o0', 470, 30, '#1', 'green') + B2.chip('o1', 470, 130, '#2', 'green') + B2.chip('o2', 722, 56, '#3', 'green') +
      B2.chip('u0', 330, 296, esc(C2.code.users[0]), 'blue') + B2.chip('u1', 610, 296, esc(C2.code.users[1]), 'blue') +
      B2.note('one', 310, 334, 450, 'シングルトンスコープ: アプリ全体で OrderService は<b>1 つ</b>だけ共有されます。', 'blue') +
      B2.box('fake', 20, 200, 250, B2.hd('単体テストでは') + B2.code(C2.code.fake) + B2.sub('コンテナは不要。'), 'amber') +
      B2.moral('moral', '必要なものはコンストラクターで宣言。組み立てと配線はコンテナの仕事'),
    steps: K.steps('c2-', R2, [
      [[12, 13, 14], 'OrderService が <b>new</b> で自分のヘルパーを作ると、それらに溶接されてしまいます。フェイクでテストすることも、DB のコードを差し替えることもできません。', 4200, 'bad'],
      [[1, 6, 11], '代わりに各クラスにステレオタイプのアノテーションを付けます。コンポーネントスキャンが 3 つを見つけ、<b>Bean 定義</b>として記録します。', 4000],
      [[17], 'OrderService は必要なものを<b>コンストラクター</b>に並べます。それを見て、コンテナはほかの 2 つを先に作るべきだと分かります。', 4000],
      [[1, 2, 3, 4, 6, 7, 8, 9], 'コンテナは依存のない Bean から作ります。まず <b>BookRepository</b>、次に <b>PriceCalculator</b>。', 3800, 'repo calc'],
      [[17, 18, 19], '次に OrderService のコンストラクターを呼び、2 つの Bean を渡します。これが<b>依存性の注入</b>です。オブジェクトは部品を受け取ります。', 4200, 'svc'],
      [[22, 23], K.f('total({0}) の呼び出しは両方のヘルパーを使います。リポジトリは <b>{1}</b> 円と答え、計算機が 10% の消費税を加えて <b>{2}</b> 円です。', D2.BOOK, D2.PRICE, D2.TOTAL), 4000, 'f0 f1'],
      [[11], '既定ではどの Bean も<b>シングルトン</b>です。インスタンスは 1 つで、求めるすべてのクラスで共有されます。安全に共有できるよう、Bean には状態を持たせません。', 4200, 'one'],
      [[27, 28], '単体テストにはコンテナがまったくありません。同じコンストラクターにフェイクのリポジトリを渡すだけです。', 3800, 'fake'],
      [[16, 17], 'コンストラクターは 1 つ、フィールドはすべて <b>final</b>。クラスが中途半端な状態で存在することはなく、必要なものもひと目で分かります。', 3800]
    ])
  });

  /* ======================= 3. REST controllers and JSON ======================= */
  var BOOKS3 = [
    { id: 7, title: 'Java Records Handbook', priceYen: 2860 },
    { id: 42, title: 'Spring in Small Steps', priceYen: 1980 },
    { id: 43, title: 'Java on the Train', priceYen: 2200 }
  ];
  var NEW3 = { id: 44, title: 'Gradle for Busy People', priceYen: 1650 };
  var Q3 = 'java';
  var HITS3 = BOOKS3.filter(function (b) { return b.title.toLowerCase().indexOf(Q3) >= 0; });
  if (HITS3.length !== 2 || HITS3[0].id !== 7) throw new Error('rest-controller: data drifted');
  var ONE3 = BOOKS3[1];
  var json3 = function (b) { return '{"id": ' + b.id + ', "title": "' + b.title + '",\n "priceYen": ' + b.priceYen + '}'; };
  var C3 = { code: {
    base: '@RequestMapping("/api/books")',
    rows: [['GET /{id}', 'one()'], ['GET ?q=', 'search()'], ['POST', 'create()']],
    req: ['GET /api/books/' + ONE3.id, 'GET /api/books?q=' + Q3, 'POST /api/books\n{"title": "' + NEW3.title + '",\n "priceYen": ' + NEW3.priceYen + '}'],
    arg: ['long id = ' + ONE3.id, 'String q = "' + Q3 + '"', 'Book draft = Book[\n  title=' + NEW3.title + ', priceYen=' + NEW3.priceYen + ']'],
    obj: ['Book[id=' + ONE3.id + ',\n  title=' + ONE3.title + ',\n  priceYen=' + ONE3.priceYen + ']', 'List<Book> (' + HITS3.length + ' items)',
      'Book[id=' + NEW3.id + ', title=' + NEW3.title + ', ...]'],
    st: ['200 OK', '200 OK', '201 Created'],
    js: [json3(ONE3), '[{"id": ' + HITS3[0].id + ', ...},\n {"id": ' + HITS3[1].id + ', ...}]', 'Location: /api/books/' + NEW3.id + '\n' + json3(NEW3)]
  } };
  var B3 = K.mk('c3-');
  var R3 = function (c, k) {
    var m = k >= 6 ? 2 : k === 5 ? 1 : 0;
    c.vis(k, { 'map': [0], 'req ds w0 w1': [1], 'arg w2': [2], 'obj': [3], 'jk js w3': [4], 'moral': [8] });
    c.mark('r0 r1 r2', '');
    if (k >= 1 && k <= 7) c.mark('r' + m, 'hot');
    c.code('rq', C3.code.req[m]);
    c.code('argv', C3.code.arg[m]);
    c.code('objv', C3.code.obj[m]);
    var done = k === 6 ? -1 : m;
    c.code('jsh', done < 0 ? '…' : C3.code.st[done]);
    c.code('jsv', done < 0 ? '' : C3.code.js[done]);
    c.tone('js', k === 6 ? 'gray' : 'green');
    c.wt('w0 w1 w2 w3', 'blue');
    c.wt('w3', k === 6 ? '' : 'ok');
  };
  S.push({
    level: 'core', id: 'rest-controller', title: 'REST コントローラーと JSON', pillar: 'Web', file: 'BookController.java',
    tag: 'アノテーションが <b>HTTP リクエスト</b>を Java のメソッドに対応づけ、Jackson が戻り値のオブジェクトを <b>JSON</b> に変えます。',
    code: [
      'record Book(Long id, String title, int priceYen) {}',
      '',
      '@RestController',
      '@RequestMapping("/api/books")',
      'class BookController {',
      '  private final BookService service;',
      '  BookController(BookService service) { this.service = service; }',
      '',
      '  @GetMapping("/{id}")',
      '  Book one(@PathVariable long id) {',
      '    return service.find(id);',
      '  }',
      '',
      '  @GetMapping',
      '  List<Book> search(@RequestParam(defaultValue = "") String q) {',
      '    return service.search(q);',
      '  }',
      '',
      '  @PostMapping',
      '  ResponseEntity<Book> create(@RequestBody Book draft) {',
      '    Book saved = service.save(draft);',
      '    return ResponseEntity',
      '        .created(URI.create("/api/books/" + saved.id()))',
      '        .body(saved);',
      '  }',
      '}'
    ].join('\n'),
    html: B3.svg(
        B3.wire('w0', 'M 224 52 L 246 52') + B3.wire('w1', 'M 424 52 L 446 52') +
        B3.wire('w2', 'M 252 236 L 276 236') + B3.wire('w3', 'M 502 236 L 526 236')) +
      B3.box('req', 20, 20, 204, B3.hd('リクエスト') + B3.code('', 'rq'), 'amber') +
      B3.box('ds', 250, 20, 172, B3.hd('DispatcherServlet') + B3.sub('一致するハンドラーメソッドを探します。'), 'blue') +
      B3.box('map', 450, 20, 330, B3.hd(esc(C3.code.base)) +
        C3.code.rows.map(function (r, i) { return B3.field('r' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      B3.box('arg', 20, 180, 232, B3.hd('メソッドの引数') + B3.code('', 'argv'), 'gray') +
      B3.box('obj', 278, 180, 222, B3.hd('Java オブジェクト') + B3.code('', 'objv'), 'green') +
      B3.chip('jk', 466, 284, 'Jackson', 'purple') +
      B3.box('js', 528, 180, 252, B3.code('', 'jsh') + B3.code('', 'jsv'), 'green') +
      B3.moral('moral', 'アノテーションが HTTP をメソッドへ、Jackson がオブジェクトを JSON へ'),
    steps: K.steps('c3-', R3, [
      [[2, 3, 4], '<b>@RestController</b> は 1 つのリソースのエンドポイントをまとめます。下のメソッドはすべて <b>/api/books</b> の下にあります。', 3800, 'map'],
      [[8, 9], K.f('リクエスト <b>GET /api/books/{0}</b> が届きます。DispatcherServlet は、メソッドとパスの両方が一致するマッピングを選びます。', ONE3.id), 4000, 'r0'],
      [[9], K.f('<b>@PathVariable</b> はパスから "{0}" を取り出し、long 型の引数 <b>id</b> に変換します。', ONE3.id), 3600, 'arg'],
      [[10], 'メソッドは普通の Java の <b>record</b> を返します。HTTP のことも JSON のことも知りません。', 3400, 'obj'],
      [[0], '<b>Jackson</b> が record を JSON に変え、レスポンスが <b>200 OK</b> で返ります。record のコンポーネント名が JSON のキーになります。', 4200, 'js'],
      [[13, 14, 15, 16], K.f('<b>GET /api/books?q={0}</b> では、@RequestParam がクエリ文字列を読みます。一致した {1} 冊が JSON の配列になります。', Q3, HITS3.length), 4200, 'r1'],
      [[18, 19], '<b>POST</b> では、@RequestBody が逆向きに働きます。Jackson が JSON の本文を Book に読み込みます。', 3800, 'r2'],
      [[20, 21, 22, 23], K.f('ResponseEntity でステータスとヘッダーを設定します。<b>201 Created</b> と、新しい本 {0} を指す <b>Location</b> ヘッダーです。', NEW3.id), 4200, 'js'],
      [[8, 13, 18], 'コントローラーは薄く保ちます。リクエストを読み、サービスを呼び、結果を返すだけ。業務ルールはサービスに置きます。', 3800]
    ])
  });

  /* ======================= 4. Configuration and profiles ======================= */
  var BASE4 = { name: 'Tsubame Books', timeout: 5, retries: 2 }, PROD4 = { timeout: 2 }, ENV4 = { retries: 3 };
  var FIN4 = Object.assign({}, BASE4, PROD4, ENV4);
  if (FIN4.timeout !== 2 || FIN4.retries !== 3) throw new Error('config-profiles: data drifted');
  var C4 = { code: {
    l: [['application.yml', 'shop.name: ' + BASE4.name + '\nshop.payment.timeout: ' + BASE4.timeout + 's\nshop.payment.retries: ' + BASE4.retries],
      ['application-prod.yml', 'shop.payment.timeout: ' + PROD4.timeout + 's'],
      ['environment', 'SHOP_PAYMENT_RETRIES=' + ENV4.retries],
      ['command line', '--spring.profiles.active=prod']],
    keys: ['shop.name', 'payment.timeout', 'payment.retries', 'profile'],
    rec: '@ConfigurationProperties("shop")',
    recv: function (t, r) { return 'ShopProperties[name=' + BASE4.name + ',\n  payment=Payment[timeout=PT' + t + 'S,\n  retries=' + r + ']]'; },
    pc: 'PaymentClient(ShopProperties props)'
  } };
  var B4 = K.mk('c4-');
  var R4 = function (c, k) {
    var t = k >= 4 ? PROD4.timeout : BASE4.timeout, r = k >= 5 ? ENV4.retries : BASE4.retries;
    c.vis(k, { 'l0 res': [0], 'rec': [1], 'pc': [2, 6], 'l1': [3], 'l3': [4], 'l2': [5], 'w9 hi': [6], 'sec': [7], 'moral': [8] });
    c.tone('l1', k >= 4 ? 'purple' : 'gray');
    c.code('k0v', BASE4.name);
    c.code('k1v', t + 's');
    c.code('k2v', String(r));
    c.code('k3v', k >= 4 ? 'prod' : 'default');
    c.mark('k0 k1 k2 k3', '');
    if (k === 4) c.mark('k1 k3', 'hot');
    if (k === 5) c.mark('k2', 'hot');
    c.code('recv', C4.code.recv(t, r));
    c.wt('w9', 'blue');
  };
  S.push({
    level: 'core', id: 'config-profiles', title: '設定とプロファイル', pillar: '設定', file: 'ShopProperties.java',
    tag: '設定はコードの<b>外</b>に置き、型付きの record にバインドし、<b>プロファイル</b>と環境で上書きできるようにします。',
    code: [
      '// application.yml (defaults, packed in the jar)',
      '// shop:',
      '//   name: Tsubame Books',
      '//   payment:',
      '//     timeout: 5s',
      '//     retries: 2',
      '// application-prod.yml (only what differs)',
      '// shop.payment.timeout: 2s',
      '',
      '@ConfigurationProperties(prefix = "shop")',
      'record ShopProperties(String name, Payment payment) {',
      '  record Payment(Duration timeout, int retries) {}',
      '}',
      '',
      '@SpringBootApplication',
      '@ConfigurationPropertiesScan',
      'public class BooksApplication { /* main */ }',
      '',
      '@Service',
      'class PaymentClient {',
      '  private final Duration timeout;',
      '  PaymentClient(ShopProperties props) {',
      '    this.timeout = props.payment().timeout();',
      '  }',
      '}',
      '',
      '// java -jar books.jar --spring.profiles.active=prod',
      '// SHOP_PAYMENT_RETRIES=3   (an environment variable)'
    ].join('\n'),
    html: B4.svg(B4.wire('w9', 'M 366 340 L 366 24')) +
      B4.box('l0', 20, 252, 330, B4.hd(esc(C4.code.l[0][0])) + B4.code(C4.code.l[0][1]), 'gray') +
      B4.box('l1', 20, 180, 330, B4.hd(esc(C4.code.l[1][0])) + B4.code(C4.code.l[1][1]), 'gray') +
      B4.box('l2', 20, 108, 330, B4.hd('環境変数') + B4.code(C4.code.l[2][1]), 'amber') +
      B4.box('l3', 20, 36, 330, B4.hd('コマンドライン') + B4.code(C4.code.l[3][1]), 'red') +
      B4.chip('hi', 236, 2, '▲ 上が優先', 'blue') +
      B4.box('res', 420, 20, 360, B4.hd('解決された値') +
        C4.code.keys.map(function (x, i) { return B4.field('k' + i, esc(x), ''); }).join(''), 'blue') +
      B4.box('rec', 420, 210, 360, B4.hd(esc(C4.code.rec)) + B4.code('', 'recv'), 'purple') +
      B4.box('pc', 420, 318, 360, B4.code(C4.code.pc) + B4.sub('ほかの Bean と同じように注入されます。'), 'green') +
      B4.note('sec', 420, 318, 360, 'DB のパスワードのような秘密情報は、git の yml ファイルに絶対に書きません。環境変数やシークレットストアから渡します。', 'red') +
      B4.moral('moral', '1 つの jar を多くの環境で。変わるのは設定で、コードは変わらない'),
    steps: K.steps('c4-', R4, [
      [[0, 1, 2, 3, 4, 5], K.f('設定はコードの<b>外</b>にあります。jar 内の application.yml が既定値を持ちます。決済のタイムアウト {0} 秒、リトライ {1} 回です。', BASE4.timeout, BASE4.retries), 4200, 'l0'],
      [[9, 10, 11, 12], '<b>@ConfigurationProperties</b> は "shop" の下のすべてを型付きの record にバインドします。"5s" は Duration になり、"5x" のような書き間違いは起動時に失敗します。', 4400, 'rec'],
      [[14, 15, 18, 19, 20, 21, 22, 23], 'record は Bean なので、<b>PaymentClient</b> はコンストラクターで求めるだけです。文字列のキーがコードのあちこちに散らばりません。', 4000, 'pc'],
      [[6, 7], K.f('<b>プロファイルファイル</b>には違う部分だけを書きます。application-prod.yml は、本番ではタイムアウトを短く {0} 秒にすると言っています。', PROD4.timeout), 4000, 'l1'],
      [[26], K.f('<b>--spring.profiles.active=prod</b> で起動するとそのファイルが有効になります。既定値の上に重なるので、タイムアウトは <b>{0}s</b> になります。', FIN4.timeout), 4200, 'k1'],
      [[27], K.f('環境変数 <b>SHOP_PAYMENT_RETRIES</b> は shop.payment.retries に対応し（緩いバインディング）、両方のファイルに勝ちます。リトライは <b>{0}</b> 回になります。', FIN4.retries), 4400, 'k2'],
      [[26, 27], 'ルールは<b>上のソースが勝つ</b>。コマンドライン引数は環境変数に勝ち、環境変数はプロファイルファイルに、プロファイルファイルは application.yml に勝ちます。', 4400, 'hi'],
      [[0], '秘密情報は git の yml ファイルには書きません。実行時にプラットフォームが環境変数やシークレットストアからアプリに渡します。', 4000, 'sec'],
      [[9, 26], '同じ jar がノート PC でも、ステージングでも、本番でも動きます。変わるのは周りの設定だけです。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-app': {
      facts: [
        ['@SpringBootApplication', '@Configuration + @EnableAutoConfiguration + @ComponentScan を 1 つのクラスに'],
        ['スターター', '検証済みのライブラリー一式を入れる依存。例: spring-boot-starter-web'],
        ['自動構成', 'ライブラリーがクラスパスにあり、自分で定義していないときに Boot が作ってくれる Bean'],
        ['組み込みサーバー', 'Tomcat（Web スターターの既定）がアプリの中で動く。成果物は実行可能な jar 1 つ'],
        ['Spring Initializr', 'start.spring.io: 選んだビルドファイルとスターターでプロジェクトを生成する']
      ],
      pitfalls: [
        'main クラスをサブパッケージに置く: コンポーネントスキャンは自分のパッケージとその下しか見ないので、ほかの場所のコントローラーは見つかりません。',
        '「念のため」スターターをたくさん足す: 1 つごとに自動構成が増え、起動が遅くなります。',
        '自動構成を上書きせずに戦う: 自分の Bean を定義するかプロパティを設定すれば、Boot は引き下がります。'
      ],
      uses: [
        'Web アプリやモバイルアプリ向けの社内 REST API とバックエンド。',
        'jar 1 つやコンテナイメージにまとめ、Kubernetes やクラウドで動かす小さなサービス。'
      ],
      interview: [
        { q: '自動構成は実際に何をしているのですか？', a: '起動時に Boot は「このクラスはクラスパスにあるか」「アプリはこの Bean をもう定義しているか」といった条件を確かめます。条件が成り立てば、妥当な既定の Bean を登録します。自分の Bean とプロパティが常に優先です。' },
        { q: 'Spring Boot アプリがたいてい jar 1 つなのはなぜですか？', a: 'Web サーバーが組み込まれているので、jar にはアプリ、ライブラリー、サーバーが入っています。java -jar で動かせるので、デプロイもコンテナも簡単です。' }
      ]
    },
    'beans-di': {
      facts: [
        ['Bean', 'Spring コンテナが生成・管理するオブジェクト'],
        ['@Component · @Service · @Repository', 'コンポーネントスキャンの対象にするステレオタイプ。@Repository は DB の例外の変換も行う'],
        ['コンストラクターインジェクション', '依存はコンストラクターの引数として届き、フィールドは final にできる'],
        ['シングルトンスコープ', '既定値: コンテナにインスタンスは 1 つで、全員で共有する'],
        ['@Bean', '@Configuration クラスのメソッドで、登録するオブジェクトを返す。例: 外部ライブラリーのクラス']
      ],
      pitfalls: [
        'private フィールドに @Autowired を付けるフィールドインジェクション: 依存が隠れ、普通の単体テストが書きにくくなります。',
        'シングルトン Bean のフィールドにリクエストのデータを保存する: 同時に来た 2 つのリクエストが互いに上書きします。',
        '同じ型の Bean が 2 つあり、@Primary も @Qualifier もない: Spring が選べないので起動に失敗します。'
      ],
      uses: [
        'テストやローカル実行で、本物の決済クライアントをフェイクに差し替える。',
        '外部サービス（HTTP、キャッシュ、キュー）のクライアントを、共有の Bean として一度だけ登録する。'
      ],
      interview: [
        { q: 'なぜコンストラクターインジェクションがよいのですか？', a: '依存が明示され final にでき、オブジェクトが中途半端になりません。単体テストでは Spring を起動せず、普通の new とフェイクで作れます。' },
        { q: '2 つの Bean がコンストラクターで互いに依存すると、どうなりますか？', a: '循環参照のエラーで起動に失敗します。たいていは責務がもつれているサインです。共通部分を 3 つ目の Bean に切り出します。' }
      ]
    },
    'rest-controller': {
      facts: [
        ['@RestController', '@Controller + @ResponseBody: 戻り値がレスポンスの本文に書かれる'],
        ['@GetMapping · @PostMapping', 'HTTP メソッドとパスの組をハンドラーメソッドに対応づける'],
        ['@PathVariable · @RequestParam', 'パスの一部 / クエリ文字列のパラメーターを読む'],
        ['@RequestBody', 'リクエストの本文（JSON）を Java オブジェクトに変換する'],
        ['ResponseEntity', 'ステータスコードとヘッダーも設定できる戻り値の型']
      ],
      pitfalls: [
        'JPA のエンティティをそのまま返す: 遅延フィールド、循環、内部の列が API に漏れます。代わりに record（DTO）を返します。',
        '業務ルールをコントローラーに書く: テストも再利用もしにくくなります。',
        '何でも 200 を返す: 作成には 201、本文なしには 204、クライアントのエラーには 4xx を使います。'
      ],
      uses: [
        'シングルページアプリやモバイルアプリ向けの JSON API。',
        '社内プラットフォームのサービス間 API。'
      ],
      interview: [
        { q: '@Controller と @RestController の違いは何ですか？', a: '@Controller のメソッドは通常、サーバー側テンプレートのビュー名を返します。@RestController は @ResponseBody を加えるので、戻り値そのものが（たいてい JSON に）変換されてレスポンスに書かれます。' },
        { q: 'record はどうやって JSON になるのですか？', a: 'Jackson を使う HttpMessageConverter がシリアライズします。record のコンポーネント名がキーになり、コンバーターは Accept ヘッダーと戻り値の型から選ばれます。' }
      ]
    },
    'config-profiles': {
      facts: [
        ['application.yml / .properties', 'jar の中の既定の設定'],
        ['application-{profile}.yml', 'そのプロファイルが有効なときだけ読み込まれ、既定値を上書きする'],
        ['@ConfigurationProperties', 'プレフィックスを型付きのクラスや record にバインドし、検証もできる'],
        ['緩いバインディング（relaxed binding）', '環境変数 SHOP_PAYMENT_RETRIES は shop.payment.retries に対応する。ファイルでは batch-size が batchSize にバインドされる'],
        ['優先順位', 'コマンドライン > Java システムプロパティ > 環境変数 > プロファイルファイル > application ファイル']
      ],
      pitfalls: [
        'パスワードや API キーを application.yml に書いてコミットする。',
        '型付きのプロパティ record 1 つにまとめず、@Value("${...}") を多くのクラスにばらまく。',
        '設定を変えるだけにせず、プロファイルでコードの振る舞いを変える（if prod なら…）。'
      ],
      uses: [
        'ローカル、ステージング、本番で異なる DB の URL やタイムアウト。',
        '再ビルドせずに、環境ごとに機能をオン・オフする。'
      ],
      interview: [
        { q: '同じプロパティを 2 か所で設定しました。どちらが勝ちますか？', a: '優先順位の高いソースです。コマンドライン引数は環境変数に勝ち、環境変数はプロファイル別のファイルに、それは既定の application ファイルに勝ちます。' },
        { q: '@Value ではなく @ConfigurationProperties で record にバインドするのはなぜですか？', a: '機能の設定がすべて型付きのオブジェクト 1 つにまとまり、値は（たとえば Duration に）変換され、起動時に検証できます。打ち間違える文字列キーもコードに残りません。' }
      ]
    }
  });
})();
