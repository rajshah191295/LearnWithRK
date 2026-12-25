/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (50 orders → 51 queries, 3 ms each = 153 ms; 200 threads ÷ 0.1 s = 2000; 10 ÷ 0.004 s = 2500). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n-plus-one': {
    quiz: [
      { q: 'A page loads 50 orders and then touches each lazy customer. How many queries run?', o: ['50', '51', '2', '100'], a: 1,
        why: 'One query for the orders, plus one per order for its customer: 1 + 50 = 51.' },
      { q: 'At about 3 ms per round trip, how long do those queries take?', o: ['153 ms', '50 ms', '3 ms', '1.5 s'], a: 0,
        why: '51 round trips × 3 ms = 153 ms, even though each query itself is tiny.' },
      { q: 'Which change fixes the N+1 problem for this report?', o: ['Adding an index on customer.id', 'Making the customer association EAGER everywhere', 'Increasing the connection pool', 'A fetch join or an @EntityGraph on the query'], a: 3,
        why: 'Both load orders and customers in one query. EAGER loads customers for every use of the entity and can still cause extra selects with JPQL.' },
      { q: 'How do you stop N+1 problems from coming back?', o: ['Never use JPA', 'Only review the code by eye', 'Assert the number of SQL statements for key endpoints in tests', 'Run the database on a faster server'], a: 2,
        why: 'A test that counts statements (for example with Hibernate statistics) fails as soon as a new lazy loop sneaks in.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The “orders of the day” screen shows each order with its customer name and the titles of its books (a @OneToMany lines collection). It runs 1 + 2N queries. Load everything for one day in as few queries as possible, without a cartesian product of two collections.',
      hint: 'Fetch-join only one collection per query. The customer is a single association, so it can join in the same query as the lines.',
      solution: 'interface OrderRepository extends JpaRepository<BookOrder, Long> {\n  @Query("""\n      select distinct o from BookOrder o\n        join fetch o.customer\n        join fetch o.lines l\n        join fetch l.book\n      where o.day = :day""")\n  List<BookOrder> findDayWithDetails(@Param("day") LocalDate day);\n}\n// one query: customer and book are single-valued; lines is the only collection\n// (distinct removes duplicate parents in older Hibernate versions)',
      lang: 'java'
    }
  },
  'spring-security': {
    quiz: [
      { q: 'POST /api/orders arrives with no token. What is the response?', o: ['403 Forbidden', '200 OK', '401 Unauthorized', '404 Not Found'], a: 2,
        why: 'anyRequest().authenticated() applies and nobody is logged in, so authentication is missing: 401.' },
      { q: 'A valid token with scope "read" calls /api/admin/report. What happens?', o: ['403 Forbidden: the user is known but lacks SCOPE_admin', '401 Unauthorized', '200 OK, because the token is valid', '500, because the scope is unknown'], a: 0,
        why: 'Authentication succeeded, authorization failed. That is the difference between 401 and 403.' },
      { q: 'With Spring’s default JWT conversion, the claim "scope": "read" becomes which authority?', o: ['ROLE_read', 'read', 'SCOPE_READ', 'SCOPE_read'], a: 3,
        why: 'Each scope is prefixed with SCOPE_. That is why the rule uses hasAuthority("SCOPE_admin") and not hasRole.' },
      { q: 'Why does order matter in authorizeHttpRequests?', o: ['Later rules override earlier ones', 'The first rule that matches the request decides', 'Rules are sorted alphabetically', 'It does not matter'], a: 1,
        why: 'Rules are checked top to bottom and the first match wins, so put specific paths before anyRequest().' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add rules for a new staff area: <code>/api/staff/**</code> needs the scope <b>staff</b>, and <code>DELETE /api/books/**</code> needs <b>admin</b>. Everything else stays as it is.',
      hint: 'Add two requestMatchers lines above anyRequest(). The DELETE rule needs the HttpMethod variant.',
      solution: 'http.authorizeHttpRequests(auth -> auth\n    .requestMatchers(HttpMethod.GET, "/api/books/**").permitAll()\n    .requestMatchers(HttpMethod.DELETE, "/api/books/**").hasAuthority("SCOPE_admin")\n    .requestMatchers("/api/admin/**").hasAuthority("SCOPE_admin")\n    .requestMatchers("/api/staff/**").hasAuthority("SCOPE_staff")\n    .anyRequest().authenticated());',
      lang: 'java'
    }
  },
  'virtual-threads': {
    quiz: [
      { q: 'With 200 platform threads and 100 ms per request, what is the throughput ceiling?', o: ['200 requests per second', '20,000 requests per second', '2000 requests per second', '100 requests per second'], a: 2,
        why: 'Ceiling = threads ÷ seconds per request = 200 ÷ 0.1 = 2000.' },
      { q: 'What happens when a virtual thread blocks on a network call?', o: ['It is unmounted, and its carrier thread runs another virtual thread', 'It holds its OS thread until the call returns', 'The JVM creates a new OS thread', 'The call fails with an exception'], a: 0,
        why: 'That is the whole point: blocking becomes cheap, so you can keep simple blocking code.' },
      { q: 'After enabling virtual threads, each request still holds a DB connection for 4 ms with a pool of 10. What is the new ceiling?', o: ['Unlimited', '40 requests per second', '10,000 requests per second', '2500 requests per second'], a: 3,
        why: '10 connections ÷ 0.004 s = 2500. The bottleneck moved from threads to the pool.' },
      { q: 'For which work do virtual threads give little or no gain?', o: ['Calling slow partner APIs', 'CPU-heavy work such as image resizing', 'Waiting on a database', 'Reading from a message broker'], a: 1,
        why: 'A thread that never waits has nothing to give back. CPU-bound work is limited by cores, not threads.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The shipping endpoint now calls two carrier APIs (each about 90 ms) and returns the cheaper quote. With virtual threads on, make the two calls run at the same time so the request takes about 90 ms, not 180 ms.',
      hint: 'An executor that starts a virtual thread per task, two submitted tasks, and get() on both futures. try-with-resources closes the executor.',
      solution: '@GetMapping("/api/shipping/{zip}")\nQuote quote(@PathVariable String zip) throws Exception {\n  try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {\n    Future<Quote> a = exec.submit(() -> carrierA.fetch(zip));\n    Future<Quote> b = exec.submit(() -> carrierB.fetch(zip));\n    Quote qa = a.get(), qb = b.get();\n    return qa.yen() <= qb.yen() ? qa : qb;\n  }\n}\n// both calls wait at the same time: ~90 ms in total',
      lang: 'java'
    }
  }
});
