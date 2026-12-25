/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (book price 2400 + 10% tax = 2640; timeout 5s → 2s, retries 2 → 3). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-app': {
    quiz: [
      { q: 'Which three annotations does @SpringBootApplication combine?', o: ['@Controller, @Service and @Repository', '@Configuration, @EnableAutoConfiguration and @ComponentScan', '@Bean, @Autowired and @Value', '@RestController, @RequestMapping and @ResponseBody'], a: 1,
        why: 'It marks the class as a configuration source, switches on auto-configuration and scans the class’s package (and below) for components.' },
      { q: 'You add spring-boot-starter-web and write no server code. Why does the app listen on port 8080?', o: ['Java opens port 8080 for every program', 'You must have set server.port somewhere', 'Auto-configuration sees embedded Tomcat on the classpath and starts it with the default port', 'The JVM starts a separate Tomcat installation'], a: 2,
        why: 'The starter brings embedded Tomcat; auto-configuration creates and starts the web server bean. 8080 is the default, and server.port changes it.' },
      { q: 'BooksApplication lives in com.tsubame.books. A controller is in com.tsubame.admin. What happens?', o: ['It works: Spring scans the whole classpath', 'Startup fails with an error', 'It works only with @Autowired', 'The controller is not found, because scanning covers only com.tsubame.books and its sub-packages'], a: 3,
        why: 'Component scanning starts at the package of the main class. Put the main class in the top package, or the controller in a sub-package of it.' },
      { q: 'You defined your own ObjectMapper bean. What does Jackson auto-configuration do?', o: ['It backs off and uses yours', 'It replaces yours with the default one', 'Startup fails because there are two', 'It merges both into one'], a: 0,
        why: 'Most auto-configurations are conditional on the bean being missing. Your own bean wins, which is how you customise Boot without fighting it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add an endpoint <code>GET /time</code> to the Tsubame Books app that returns the current time in Tokyo as text, for example <code>Tokyo time: 2026-12-25T10:15</code>. Keep it in a new controller class.',
      hint: 'Create a @RestController class in the same package (or below) as BooksApplication, and use ZonedDateTime with the zone "Asia/Tokyo".',
      solution: 'package com.tsubame.books;\n\nimport java.time.ZoneId;\nimport java.time.ZonedDateTime;\nimport java.time.temporal.ChronoUnit;\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\nclass TimeController {\n  @GetMapping("/time")\n  String time() {\n    var now = ZonedDateTime.now(ZoneId.of("Asia/Tokyo")).truncatedTo(ChronoUnit.MINUTES);\n    return "Tokyo time: " + now.toLocalDateTime();\n  }\n}\n// curl localhost:8080/time',
      lang: 'java'
    }
  },
  'beans-di': {
    quiz: [
      { q: 'OrderService has one constructor that takes BookRepository and PriceCalculator. What must you add so Spring injects them?', o: ['@Autowired on each field', 'Nothing: a single constructor is used for injection automatically', 'A @Bean method that calls new OrderService()', 'An XML file that lists the beans'], a: 1,
        why: 'Since Spring 4.3, a class with exactly one constructor gets it used for injection without @Autowired.' },
      { q: 'The repository returns 2400 yen for book 7. What does total(7) return with withTax = yen * 110 / 100?', o: ['2400', '2664', '2640', '264'], a: 2,
        why: '2400 × 110 / 100 = 2640: the price plus 10% consumption tax.' },
      { q: 'CartController and CheckoutController both ask for OrderService. How many OrderService objects exist by default?', o: ['One per controller', 'One per HTTP request', 'A new one every time a method is called', 'One, shared: the default scope is singleton'], a: 3,
        why: 'Singleton is the default scope, so the same instance is injected everywhere. That is also why beans must not keep per-request data in fields.' },
      { q: 'Why is constructor injection easier to unit test than field injection?', o: ['You can create the object with new and pass fakes, with no Spring at all', 'It makes the code run faster', 'Spring Boot refuses to start with field injection', 'Constructor injection does not need any dependencies'], a: 0,
        why: 'The constructor is a normal Java constructor. A test calls new OrderService(fakeRepo, new PriceCalculator()) and never starts a container.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tsubame Books wants a 5% member discount before tax. Write a <code>DiscountPolicy</code> bean and inject it into OrderService with constructor injection, so a member buying book 7 (2400 yen) pays 2508 yen.',
      hint: 'Apply the discount first (2400 × 95 / 100 = 2280), then tax (2280 × 110 / 100). Add the new dependency as a third constructor parameter.',
      solution: '@Component\nclass DiscountPolicy {\n  int apply(int yen, boolean member) {\n    return member ? yen * 95 / 100 : yen;\n  }\n}\n\n@Service\nclass OrderService {\n  private final BookRepository books;\n  private final PriceCalculator prices;\n  private final DiscountPolicy discounts;\n\n  OrderService(BookRepository books, PriceCalculator prices, DiscountPolicy discounts) {\n    this.books = books;\n    this.prices = prices;\n    this.discounts = discounts;\n  }\n\n  int total(long bookId, boolean member) {\n    int base = discounts.apply(books.priceOf(bookId), member);  // 2280\n    return prices.withTax(base);                                // 2508\n  }\n}',
      lang: 'java'
    }
  },
  'rest-controller': {
    quiz: [
      { q: 'Which annotation reads the 42 in GET /api/books/42?', o: ['@RequestParam', '@RequestBody', '@PathVariable', '@RequestHeader'], a: 2,
        why: '@PathVariable binds a {placeholder} in the mapped path. @RequestParam reads the query string, as in ?q=java.' },
      { q: 'A search for q=java over the three sample books returns which ids?', o: ['7 and 43', '42 only', '42 and 43', 'All three'], a: 0,
        why: 'Only "Java Records Handbook" (7) and "Java on the Train" (43) contain "java", ignoring case.' },
      { q: 'What status should a successful POST that creates a book return?', o: ['200 OK with no body', '204 No Content', '302 Found', '201 Created with a Location header'], a: 3,
        why: '201 says a new resource exists, and Location tells the client its URL, here /api/books/44.' },
      { q: 'Who turns the returned Book record into JSON?', o: ['The record itself, through toString()', 'An HTTP message converter backed by Jackson', 'The DispatcherServlet writes it field by field', 'Tomcat'], a: 1,
        why: 'Spring MVC picks a message converter for the return type and the Accept header; for JSON that is Jackson. The controller code never deals with JSON.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <code>DELETE /api/books/{id}</code> to BookController. It should return <b>204 No Content</b> when the book was deleted and <b>404 Not Found</b> when the id does not exist. Assume <code>service.delete(id)</code> returns true or false.',
      hint: 'Use @DeleteMapping, and return ResponseEntity<Void> with noContent() or notFound().',
      solution: '@DeleteMapping("/{id}")\nResponseEntity<Void> delete(@PathVariable long id) {\n  boolean deleted = service.delete(id);\n  return deleted\n      ? ResponseEntity.noContent().build()   // 204\n      : ResponseEntity.notFound().build();   // 404\n}',
      lang: 'java'
    }
  },
  'config-profiles': {
    quiz: [
      { q: 'application.yml says timeout 5s, application-prod.yml says 2s, and the prod profile is active. Which timeout is used?', o: ['5s, because the base file is loaded first', '2s, because the profile file overrides the base file', 'Startup fails because of the conflict', 'The shorter value is always chosen'], a: 1,
        why: 'Profile-specific files sit above the default file in precedence, so their values win when the profile is active.' },
      { q: 'The environment sets SHOP_PAYMENT_RETRIES=3 and both yml files say retries 2 or nothing. What is shop.payment.retries?', o: ['2', 'null', '3', 'It depends on the file order'], a: 2,
        why: 'Relaxed binding maps SHOP_PAYMENT_RETRIES to shop.payment.retries, and environment variables beat config files.' },
      { q: 'Where should the production database password go?', o: ['In the environment or a secret store, given to the app at run time', 'In application-prod.yml in git', 'In a Java constant', 'In application.yml, encrypted with Base64'], a: 0,
        why: 'Secrets stay out of the repository. Base64 is an encoding, not encryption.' },
      { q: 'What is the main advantage of @ConfigurationProperties over many @Value fields?', o: ['It is the only way to read environment variables', 'It makes the app start faster', 'It removes the need for application.yml', 'Related settings live in one typed, validated object'], a: 3,
        why: 'You get one record with real types such as Duration, validation at startup, and no string keys repeated around the code.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tsubame Books adds a mail sender. Create a typed properties record for <code>shop.mail.from</code> (an address) and <code>shop.mail.batch-size</code> (default 50), give the dev profile its own from-address, and inject the record into a <code>MailSender</code> bean.',
      hint: 'A nested record under ShopProperties, or a separate @ConfigurationProperties("shop.mail") record. Put only the difference in application-dev.yml.',
      solution: '// application.yml\n// shop.mail.from: orders@tsubame.example\n// shop.mail.batch-size: 50\n// application-dev.yml\n// shop.mail.from: dev-orders@tsubame.example\n\n@ConfigurationProperties(prefix = "shop.mail")\nrecord MailProperties(String from, @DefaultValue("50") int batchSize) {}\n\n@Service\nclass MailSender {\n  private final MailProperties props;\n  MailSender(MailProperties props) { this.props = props; }\n\n  void sendAll(List<String> to) {\n    // send in groups of props.batchSize(), from props.from()\n  }\n}\n// @ConfigurationPropertiesScan on the main class registers the record',
      lang: 'java'
    }
  }
});
