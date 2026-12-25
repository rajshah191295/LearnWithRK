/* Java & Spring Boot track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TJSB_STARTER = { code: [
  '// Tsubame Books inventory API (fictional) · start.spring.io:',
  '//   Java 21, Gradle, dependencies: Web, Data JPA, Validation, H2, Actuator',
  'package com.tsubame.inventory;',
  '',
  '@SpringBootApplication',
  'public class InventoryApplication {',
  '  public static void main(String[] args) {',
  '    SpringApplication.run(InventoryApplication.class, args);',
  '  }',
  '}',
  '',
  '@Entity',
  'class Book {',
  '  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)',
  '  Long id;',
  '  String title;',
  '  int priceYen;',
  '  int stock;',
  '  // TODO: constructors, getters',
  '}',
  '',
  'interface BookRepository extends JpaRepository<Book, Long> {',
  '  // TODO: in-stock books under a price, cheapest first',
  '}',
  '',
  'record NewBook(String title, int priceYen, int stock) {}   // TODO: constraints',
  'record BookView(long id, String title, int priceYen, int stock) {}',
  '',
  '@RestController',
  '@RequestMapping("/api/books")',
  'class BookController {',
  '  // TODO: GET /{id}, GET ?maxPrice=, POST (201 + Location), PATCH /{id}/stock',
  '}',
  '',
  '// TODO: BookService with @Transactional reserve(id, qty)',
  '// TODO: @RestControllerAdvice → Problem Details (400, 404, 409)'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core annotations',
      rows: [
        ['@SpringBootApplication', 'Configuration + auto-configuration + component scan, on the main class'],
        ['@Component · @Service · @Repository', 'Register a class as a bean through component scanning'],
        ['@Configuration + @Bean', 'Register objects you create yourself, e.g. third-party clients'],
        ['Constructor injection', 'One constructor, final fields; no @Autowired needed'],
        ['@Primary · @Qualifier', 'Choose between several beans of the same type'],
        ['@ConfigurationProperties', 'Bind a prefix of settings to a typed record']
      ]
    },
    {
      h: 'Web and REST',
      rows: [
        ['@RestController', 'Return values become the response body (JSON via Jackson)'],
        ['@GetMapping("/{id}")', 'Map GET + path to a method; also Post, Put, Patch, Delete'],
        ['@PathVariable · @RequestParam', 'Read a path segment / a query parameter'],
        ['@RequestBody + @Valid', 'Read and validate the JSON body (400 when invalid)'],
        ['ResponseEntity.created(uri)', '201 Created with a Location header'],
        ['@RestControllerAdvice + ProblemDetail', 'One place for error responses (RFC 9457)']
      ]
    },
    {
      h: 'Data and transactions',
      rows: [
        ['@Entity · @Id · @GeneratedValue', 'Map a class to a table and its primary key'],
        ['JpaRepository<T, ID>', 'CRUD, paging and sorting with no implementation code'],
        ['findByXAndYLessThan(...)', 'Derived query from the method name, checked at startup'],
        ['@Query("select b from Book b ...")', 'Write JPQL against entities and fields'],
        ['join fetch · @EntityGraph', 'Load associations in the same query (avoid N+1)'],
        ['@Transactional', 'All or nothing; rolls back on unchecked exceptions; only via the proxy']
      ]
    },
    {
      h: 'Configuration',
      rows: [
        ['application.yml', 'Defaults packed in the jar'],
        ['application-{profile}.yml', 'Overrides for one environment, e.g. prod'],
        ['--spring.profiles.active=prod', 'Turn on a profile at startup'],
        ['SHOP_PAYMENT_RETRIES=3', 'Environment variable for shop.payment.retries (relaxed binding)'],
        ['Precedence', 'Command line > environment > profile file > application.yml'],
        ['Secrets', 'From the environment or a secret store, never in git']
      ]
    },
    {
      h: 'Testing',
      rows: [
        ['Plain JUnit test', 'new MyClass(fakes): no Spring, milliseconds'],
        ['@WebMvcTest(X.class) + MockMvc', 'Web slice: controller, advice, JSON'],
        ['@MockitoBean', 'Replace a bean in the test context with a mock'],
        ['@DataJpaTest', 'JPA slice with a test database'],
        ['@SpringBootTest(webEnvironment = RANDOM_PORT)', 'The whole app on a real port; keep these few'],
        ['Testcontainers', 'Run tests against the same database engine as production']
      ]
    },
    {
      h: 'Production',
      rows: [
        ['management.endpoints.web.exposure.include', 'Expose only what you need, e.g. health,info,prometheus'],
        ['/actuator/health/liveness · /readiness', 'Restart me / send me traffic'],
        ['server.shutdown: graceful', 'Finish in-flight requests on SIGTERM'],
        ['spring.threads.virtual.enabled: true', 'Virtual threads for request handling (Java 21+, Boot 3.2+)'],
        ['spring.datasource.hikari.maximum-pool-size', 'Connections per instance (default 10); total must fit the database'],
        ['Capacity sum', 'Connections busy ≈ requests per second × seconds each holds one']
      ]
    }
  ],
  project: {
    title: 'Build a small bookshop inventory API',
    intro: 'You will build the inventory service of the fictional shop Tsubame Books: a REST API with validation, a database, a transaction that reserves stock, consistent error responses, tests and health checks. It runs on your laptop with an in-memory H2 database, so you only need a JDK and Gradle.',
    steps: [
      '<b>Generate the project.</b> On start.spring.io pick Java 21, Gradle and the dependencies Web, Data JPA, Validation, H2 and Actuator. Paste the starter into the main package.',
      '<b>Model and repository.</b> Finish the Book entity and add a derived query for in-stock books under a maximum price, cheapest first.',
      '<b>Endpoints.</b> GET /api/books/{id}, GET /api/books?maxPrice=2000, POST /api/books (201 + Location) and PATCH /api/books/{id}/stock. Return BookView records, never the entity.',
      '<b>Validation.</b> Title not blank, price positive, stock zero or more. Invalid bodies must get 400 with the field errors.',
      '<b>Reserve stock.</b> Write BookService.reserve(id, qty) with @Transactional. If the stock is too low, throw OutOfStock and change nothing.',
      '<b>Errors.</b> A @RestControllerAdvice maps BookNotFound to 404 and OutOfStock to 409, both as Problem Details.',
      '<b>Tests.</b> A unit test for reserve, a @WebMvcTest for the 400 and 404 cases, and a @DataJpaTest for the derived query.',
      '<b>Run it.</b> Seed three books with a data.sql file, start the app, try the endpoints with curl, and open /actuator/health.'
    ],
    starter: TJSB_STARTER.code,
    lang: 'java',
    done: [
      'GET /api/books?maxPrice=2000 returns only in-stock books under 2000 yen, cheapest first',
      'POST with an empty title returns 400 and lists the title error',
      'POST with a valid body returns 201 and a Location header that works with GET',
      'Reserving more than the stock returns 409, and the stock is unchanged afterwards',
      'GET /api/books/999 returns 404 as Problem Details',
      './gradlew test passes, and /actuator/health shows UP'
    ],
    stretch: [
      'Secure the write endpoints with Spring Security as an OAuth2 resource server, and allow GET for everyone.',
      'Replace H2 with PostgreSQL in Docker, use Flyway for the schema, and run the repository test with Testcontainers.',
      'Add a counter metric for reservations per book, turn on virtual threads, and load-test GET with 200 concurrent users.'
    ]
  }
};
