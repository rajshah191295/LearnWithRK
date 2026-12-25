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
    level: 'core', id: 'first-app', title: 'Your First Spring Boot App', pillar: 'Basics', file: 'BooksApplication.java',
    tag: 'One class with a <b>main</b> method, one <b>starter</b> dependency, and Spring Boot gives you a running web server.',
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
        B1.field('s0', 'Spring MVC', 'routing') + B1.field('s1', 'Jackson', 'JSON') + B1.field('s2', 'Tomcat', 'web server'), 'purple') +
      B1.region('ctx', 290, 16, 300, 306, esc(C1.code.ctx), 'blue') +
      C1.code.beans.map(function (b, i) { return B1.chip('b' + i, 306, i < 3 ? 44 + i * 40 : 190, esc(b), 'gray'); }).join('') +
      B1.note('auto', 306, 236, 268, 'Auto-configured: these libraries are on the classpath, so their beans are created for you.', 'blue') +
      B1.log('log', 290, 332, 300, esc(C1.code.log), 'green') +
      B1.box('cl', 610, 16, 170, B1.hd('curl') + B1.code(C1.code.req), 'amber') +
      B1.box('rs', 610, 160, 170, B1.hd('200 OK') + B1.code(C1.code.body), 'green') +
      B1.moral('moral', 'Starter + auto-configuration + component scan = a running web app'),
    steps: K.steps('c1-', R1, [
      [[7, 8, 9, 10, 11, 12], 'A Spring Boot app starts from one ordinary class with a <b>main</b> method. Nothing else is needed to boot it.', 3600, 'app'],
      [[7], '<b>@SpringBootApplication</b> is three annotations in one: it marks a configuration class, turns on auto-configuration, and scans this package for components.', 4400],
      [[22], 'One <b>starter</b> dependency pulls in a tested set of libraries: Spring MVC for routing, Jackson for JSON, and an embedded Tomcat server.', 4200, 'st'],
      [[10], '<b>SpringApplication.run</b> creates the <b>ApplicationContext</b>: the container that holds every object (every <b>bean</b>) of the app.', 4000, 'ctx'],
      [[10], '<b>Auto-configuration</b> sees Tomcat and Spring MVC on the classpath and creates their beans for you: a web server, a DispatcherServlet and a JSON mapper.', 4400],
      [[14, 15, 16, 17, 18, 19, 20], 'Component scanning finds <b>HelloController</b> in the same package and adds it as a bean too. This one is your own code.', 3800, 'b3'],
      [[23], 'The embedded server starts inside the same JVM. There is no separate server to install: the app <b>is</b> the server.', 3800, 'log'],
      [[24, 16], 'A request for <b>GET /hello</b> reaches the DispatcherServlet, which finds the method mapped to that path.', 3800, 'b1'],
      [[17, 18], 'The method’s return value goes back as the response body, with status <b>200 OK</b>.', 3800, 'rs']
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
    level: 'core', id: 'beans-di', title: 'Beans and Dependency Injection', pillar: 'Container', file: 'OrderService.java',
    tag: 'Classes say what they <b>need</b>; the Spring container creates them in the right order and <b>injects</b> the parts.',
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
      B2.box('bad', 20, 16, 250, B2.hd('Without a container') + B2.code(C2.code.bad) +
        B2.sub('Welded together: hard to test, hard to swap.'), 'red') +
      B2.region('ctx', 290, 16, 490, 356, esc(C2.code.ctx), 'blue') +
      B2.box('repo', 310, 44, 200, B2.hd(esc(C2.code.repo[0])) + B2.code(C2.code.repo[1]), 'gray') +
      B2.box('calc', 310, 144, 200, B2.hd(esc(C2.code.calc[0])) + B2.code(C2.code.calc[1]), 'gray') +
      B2.box('svc', 560, 70, 200, B2.hd(esc(C2.code.svc[0])) + B2.code(C2.code.svc[1]) +
        B2.field('f0', esc(C2.code.f0), '') + B2.field('f1', esc(C2.code.f1), ''), 'gray') +
      B2.chip('o0', 470, 30, '#1', 'green') + B2.chip('o1', 470, 130, '#2', 'green') + B2.chip('o2', 722, 56, '#3', 'green') +
      B2.chip('u0', 330, 296, esc(C2.code.users[0]), 'blue') + B2.chip('u1', 610, 296, esc(C2.code.users[1]), 'blue') +
      B2.note('one', 310, 334, 450, 'Singleton scope: <b>one</b> shared OrderService for the whole app.', 'blue') +
      B2.box('fake', 20, 200, 250, B2.hd('In a unit test') + B2.code(C2.code.fake) + B2.sub('No container needed.'), 'amber') +
      B2.moral('moral', 'Declare what you need in the constructor; the container builds and wires it'),
    steps: K.steps('c2-', R2, [
      [[12, 13, 14], 'If OrderService created its own helpers with <b>new</b>, it would be welded to them: you could not test it with a fake or swap the database code.', 4200, 'bad'],
      [[1, 6, 11], 'Instead, each class gets a stereotype annotation. Component scanning finds all three and records them as <b>bean definitions</b>.', 4000],
      [[17], 'OrderService lists what it needs in its <b>constructor</b>. From that, the container knows it must build the other two first.', 4000],
      [[1, 2, 3, 4, 6, 7, 8, 9], 'The container creates the beans with no dependencies first: <b>BookRepository</b>, then <b>PriceCalculator</b>.', 3800, 'repo calc'],
      [[17, 18, 19], 'Then it calls the OrderService constructor and passes both beans in. This is <b>dependency injection</b>: the object receives its parts.', 4200, 'svc'],
      [[22, 23], K.f('A call to total({0}) uses both helpers: the repository says <b>{1}</b> yen and the calculator adds 10% tax: <b>{2}</b> yen.', D2.BOOK, D2.PRICE, D2.TOTAL), 4000, 'f0 f1'],
      [[11], 'By default every bean is a <b>singleton</b>: one instance, shared by every class that asks for it. Keep beans stateless so sharing is safe.', 4200, 'one'],
      [[27, 28], 'In a unit test there is no container at all: you pass a fake repository to the same constructor.', 3800, 'fake'],
      [[16, 17], 'One constructor, all fields <b>final</b>: the class cannot exist half-built, and its needs are visible at a glance.', 3800]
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
    level: 'core', id: 'rest-controller', title: 'REST Controllers and JSON', pillar: 'Web', file: 'BookController.java',
    tag: 'Annotations map <b>HTTP requests</b> to Java methods, and Jackson turns the objects you return into <b>JSON</b>.',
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
      B3.box('req', 20, 20, 204, B3.hd('Request') + B3.code('', 'rq'), 'amber') +
      B3.box('ds', 250, 20, 172, B3.hd('DispatcherServlet') + B3.sub('Finds the matching handler method.'), 'blue') +
      B3.box('map', 450, 20, 330, B3.hd(esc(C3.code.base)) +
        C3.code.rows.map(function (r, i) { return B3.field('r' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      B3.box('arg', 20, 180, 232, B3.hd('Method arguments') + B3.code('', 'argv'), 'gray') +
      B3.box('obj', 278, 180, 222, B3.hd('Java object') + B3.code('', 'objv'), 'green') +
      B3.chip('jk', 466, 284, 'Jackson', 'purple') +
      B3.box('js', 528, 180, 252, B3.code('', 'jsh') + B3.code('', 'jsv'), 'green') +
      B3.moral('moral', 'Annotations map HTTP to methods; Jackson maps objects to JSON'),
    steps: K.steps('c3-', R3, [
      [[2, 3, 4], 'A <b>@RestController</b> groups the endpoints of one resource. Every method below lives under <b>/api/books</b>.', 3800, 'map'],
      [[8, 9], K.f('A request <b>GET /api/books/{0}</b> arrives. The DispatcherServlet picks the mapping that matches both the method and the path.', ONE3.id), 4000, 'r0'],
      [[9], K.f('<b>@PathVariable</b> takes "{0}" from the path and converts it to the long parameter <b>id</b>.', ONE3.id), 3600, 'arg'],
      [[10], 'Your method returns a plain Java <b>record</b>. It knows nothing about HTTP or JSON.', 3400, 'obj'],
      [[0], '<b>Jackson</b> turns the record into JSON and the response goes out with <b>200 OK</b>. The record’s component names become the JSON keys.', 4200, 'js'],
      [[13, 14, 15, 16], K.f('For <b>GET /api/books?q={0}</b>, @RequestParam reads the query string. The {1} matching books become a JSON array.', Q3, HITS3.length), 4200, 'r1'],
      [[18, 19], 'For <b>POST</b>, @RequestBody works the other way round: Jackson reads the JSON body into a Book.', 3800, 'r2'],
      [[20, 21, 22, 23], K.f('ResponseEntity sets the status and headers: <b>201 Created</b>, with a <b>Location</b> header that points to the new book {0}.', NEW3.id), 4200, 'js'],
      [[8, 13, 18], 'The controller stays thin: read the request, call the service, return the result. Business rules live in the service.', 3800]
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
    level: 'core', id: 'config-profiles', title: 'Configuration and Profiles', pillar: 'Config', file: 'ShopProperties.java',
    tag: 'Keep settings <b>outside</b> the code, bind them to a typed record, and let <b>profiles</b> and the environment override them.',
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
      B4.box('l2', 20, 108, 330, B4.hd('Environment variable') + B4.code(C4.code.l[2][1]), 'amber') +
      B4.box('l3', 20, 36, 330, B4.hd('Command line') + B4.code(C4.code.l[3][1]), 'red') +
      B4.chip('hi', 236, 2, '▲ Higher wins', 'blue') +
      B4.box('res', 420, 20, 360, B4.hd('Resolved values') +
        C4.code.keys.map(function (x, i) { return B4.field('k' + i, esc(x), ''); }).join(''), 'blue') +
      B4.box('rec', 420, 210, 360, B4.hd(esc(C4.code.rec)) + B4.code('', 'recv'), 'purple') +
      B4.box('pc', 420, 318, 360, B4.code(C4.code.pc) + B4.sub('Injected like any other bean.'), 'green') +
      B4.note('sec', 420, 318, 360, 'Secrets such as a database password never go in a yml file in git. Pass them in from the environment or a secret store.', 'red') +
      B4.moral('moral', 'One jar, many environments: the config changes, the code does not'),
    steps: K.steps('c4-', R4, [
      [[0, 1, 2, 3, 4, 5], K.f('Settings live <b>outside</b> the code. application.yml in the jar holds the defaults: a {0} second payment timeout and {1} retries.', BASE4.timeout, BASE4.retries), 4200, 'l0'],
      [[9, 10, 11, 12], '<b>@ConfigurationProperties</b> binds everything under "shop" into a typed record. "5s" becomes a Duration, and a typo such as "5x" fails at startup.', 4400, 'rec'],
      [[14, 15, 18, 19, 20, 21, 22, 23], 'The record is a bean, so <b>PaymentClient</b> simply asks for it in its constructor. No string keys scattered through the code.', 4000, 'pc'],
      [[6, 7], K.f('A <b>profile file</b> holds only what differs. application-prod.yml says production uses a shorter timeout of {0} seconds.', PROD4.timeout), 4000, 'l1'],
      [[26], K.f('Starting with <b>--spring.profiles.active=prod</b> turns that file on. It is layered over the defaults, so the timeout becomes <b>{0}s</b>.', FIN4.timeout), 4200, 'k1'],
      [[27], K.f('The environment variable <b>SHOP_PAYMENT_RETRIES</b> maps to shop.payment.retries (relaxed binding) and beats both files: retries become <b>{0}</b>.', FIN4.retries), 4400, 'k2'],
      [[26, 27], 'The rule: <b>higher sources win</b>. Command-line arguments beat environment variables, which beat profile files, which beat application.yml.', 4400, 'hi'],
      [[0], 'Secrets never go in a yml file in git. The platform hands them to the app at run time, from the environment or a secret store.', 4000, 'sec'],
      [[9, 26], 'The same jar runs on a laptop, in staging and in production. Only the configuration around it changes.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-app': {
      facts: [
        ['@SpringBootApplication', '@Configuration + @EnableAutoConfiguration + @ComponentScan on one class'],
        ['Starter', 'A dependency that brings a tested set of libraries, e.g. spring-boot-starter-web'],
        ['Auto-configuration', 'Beans Boot creates for you when a library is on the classpath and you have not defined your own'],
        ['Embedded server', 'Tomcat (the default for the web starter) runs inside your app; the result is one runnable jar'],
        ['Spring Initializr', 'start.spring.io: generates a project with the build file and starters you pick']
      ],
      pitfalls: [
        'Putting the main class in a sub-package: component scanning only looks in its own package and below, so controllers elsewhere are never found.',
        'Adding many starters “just in case”: each one switches on more auto-configuration and slows startup.',
        'Fighting auto-configuration instead of overriding it: define your own bean or set a property, and Boot backs off.'
      ],
      uses: [
        'Internal REST APIs and back ends for web and mobile apps.',
        'Small services packaged as one jar or container image and run on Kubernetes or a cloud platform.'
      ],
      interview: [
        { q: 'What does auto-configuration actually do?', a: 'At startup Boot checks conditions, such as “is this class on the classpath?” and “has the app defined this bean already?”. When they hold, it registers sensible default beans. Your own beans and properties always win.' },
        { q: 'Why is a Spring Boot app usually a single jar?', a: 'The web server is embedded, so the jar contains the app, its libraries and the server. You run it with java -jar, which keeps deployment and containers simple.' }
      ]
    },
    'beans-di': {
      facts: [
        ['Bean', 'An object created and managed by the Spring container'],
        ['@Component · @Service · @Repository', 'Stereotypes that mark a class for component scanning; @Repository also translates database exceptions'],
        ['Constructor injection', 'Dependencies arrive as constructor parameters; fields can be final'],
        ['Singleton scope', 'The default: one instance per container, shared by everyone'],
        ['@Bean', 'A method in a @Configuration class that returns an object to register, e.g. for a third-party class']
      ],
      pitfalls: [
        'Field injection with @Autowired on private fields: it hides dependencies and makes plain unit tests awkward.',
        'Storing request data in a field of a singleton bean: two requests at once overwrite each other.',
        'Two beans of the same type with no @Primary or @Qualifier: startup fails because Spring cannot choose.'
      ],
      uses: [
        'Swapping a real payment client for a fake one in tests or local runs.',
        'Registering clients for external services (HTTP, cache, queue) once, as shared beans.'
      ],
      interview: [
        { q: 'Why prefer constructor injection?', a: 'Dependencies are explicit and can be final, the object is never half-built, and a unit test can create it with plain new and fakes, without starting Spring.' },
        { q: 'What happens if two beans depend on each other through their constructors?', a: 'Startup fails with a circular reference error. It usually means the responsibilities are tangled; extract the shared part into a third bean.' }
      ]
    },
    'rest-controller': {
      facts: [
        ['@RestController', '@Controller + @ResponseBody: return values are written to the response body'],
        ['@GetMapping · @PostMapping', 'Map one HTTP method and path to a handler method'],
        ['@PathVariable · @RequestParam', 'Read a part of the path / a query-string parameter'],
        ['@RequestBody', 'Convert the request body (JSON) into a Java object'],
        ['ResponseEntity', 'A return type that also sets the status code and headers']
      ],
      pitfalls: [
        'Returning JPA entities directly: lazy fields, cycles and internal columns leak into the API. Return records (DTOs) instead.',
        'Putting business rules in the controller: they become hard to test and to reuse.',
        'Returning 200 for everything: use 201 for creation, 204 for no content, and 4xx for client errors.'
      ],
      uses: [
        'JSON APIs for single-page apps and mobile apps.',
        'Service-to-service APIs inside a company platform.'
      ],
      interview: [
        { q: 'What is the difference between @Controller and @RestController?', a: '@Controller methods normally return a view name for server-side templates. @RestController adds @ResponseBody, so the return value itself is converted (usually to JSON) and written to the response.' },
        { q: 'How does a record become JSON?', a: 'An HttpMessageConverter backed by Jackson serializes it. Record component names become the keys, and the converter is picked from the Accept header and the return type.' }
      ]
    },
    'config-profiles': {
      facts: [
        ['application.yml / .properties', 'Default configuration inside the jar'],
        ['application-{profile}.yml', 'Loaded only when that profile is active; overrides the defaults'],
        ['@ConfigurationProperties', 'Binds a prefix to a typed class or record, with validation'],
        ['Relaxed binding', 'The environment variable SHOP_PAYMENT_RETRIES maps to shop.payment.retries; in files, batch-size binds to batchSize'],
        ['Precedence', 'Command line > Java system properties > environment variables > profile files > application files']
      ],
      pitfalls: [
        'Committing passwords or API keys in application.yml.',
        'Scattering @Value("${...}") through many classes instead of one typed properties record.',
        'Making profiles change behaviour in code (if prod then …) instead of only changing configuration.'
      ],
      uses: [
        'Different database URLs and timeouts for local, staging and production.',
        'Turning features on or off per environment without a rebuild.'
      ],
      interview: [
        { q: 'Two places set the same property. Which wins?', a: 'The source with higher precedence: command-line arguments beat environment variables, which beat profile-specific files, which beat the default application file.' },
        { q: 'Why bind to a record with @ConfigurationProperties instead of @Value?', a: 'All settings of a feature live in one typed object, values are converted (for example to Duration) and can be validated at startup, and the code has no string keys to mistype.' }
      ]
    }
  });
})();
