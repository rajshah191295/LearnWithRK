/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (books 1-4, max 2000 → books 1 and 4; wallets 5000 / 2000, transfer 3000; test suite 22.9 s). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'spring-data-jpa': {
    quiz: [
      { q: 'With the four sample books, which ids does findByInStockTrueAndPriceYenLessThan(2000) return?', o: ['1, 3 and 4', '1 and 4', '3 and 4', '1, 2 and 4'], a: 1,
        why: 'Book 3 is cheap but not in stock, and book 2 costs 2400. Only 1 (1800) and 4 (1200) pass both conditions.' },
      { q: 'You misspell a property: findByPriseYen(int p). When do you find out?', o: ['When a user calls the endpoint', 'Never: it returns an empty list', 'At application startup, when Spring Data parses the method name', 'Only in the database logs'], a: 2,
        why: 'Derived queries are checked against the entity when the repository is created, so the app fails fast at startup.' },
      { q: 'Why does findByTitle return Optional<Book> instead of Book?', o: ['To make “no such row” explicit, so the caller must handle it', 'Optional is faster than a plain object', 'JPA cannot return entities directly', 'It is required for every repository method'], a: 0,
        why: 'Optional forces the caller to decide what to do when nothing matches, for example orElseThrow with a 404.' },
      { q: 'In a JPQL @Query, which names do you use?', o: ['Table and column names, e.g. books.price_yen', 'Whatever the database calls them', 'JSON field names', 'Entity and field names, e.g. Book and b.priceYen'], a: 3,
        why: 'JPQL works on the object model, and Hibernate translates it into SQL. Use nativeQuery = true only when you really need database-specific SQL.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add repository methods for the Tsubame Books admin screen: (1) all books in stock, cheapest first; (2) a page of books whose title contains a word, ignoring case. No @Query allowed.',
      hint: 'Derived names support OrderBy...Asc and ContainingIgnoreCase, and any finder can take a Pageable and return Page<T>.',
      solution: 'interface BookRepository extends JpaRepository<Book, Long> {\n  List<Book> findByInStockTrueOrderByPriceYenAsc();\n\n  Page<Book> findByTitleContainingIgnoreCase(String word, Pageable page);\n}\n\n// usage\n// repo.findByTitleContainingIgnoreCase("japan", PageRequest.of(0, 20, Sort.by("title")));',
      lang: 'java'
    }
  },
  'validation-errors': {
    quiz: [
      { q: 'The body has title "" and priceYen -500. How many field errors does the 400 response list?', o: ['1, validation stops at the first error', '3, one per field', '2, one for title and one for priceYen', '0, because the method is never called'], a: 2,
        why: 'Validation checks every constraint and collects all violations. The isbn is valid, so two errors remain.' },
      { q: 'You put @NotBlank on the record but forget @Valid on the parameter. What happens?', o: ['The constraints are ignored and the bad data reaches your method', 'Spring validates anyway', 'The app fails to start', 'The request gets a 415 error'], a: 0,
        why: 'Constraints are only checked when something triggers validation. For a request body that is @Valid (or @Validated).' },
      { q: 'Which status fits GET /api/books/99 when book 99 does not exist?', o: ['400 Bad Request', '500 Internal Server Error', '204 No Content', '404 Not Found'], a: 3,
        why: 'The request is well formed but the resource is missing. 400 is for invalid input, 500 for server faults.' },
      { q: 'What does a @RestControllerAdvice class give you?', o: ['Faster JSON serialization', 'Exception handlers that apply to every controller', 'Automatic retries for failed requests', 'Validation of response bodies'], a: 1,
        why: 'One place maps exceptions to responses, so all endpoints answer errors in the same Problem Details format.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Tsubame Books gets orders with a quantity. Write a <code>NewOrder</code> record where bookId is required and quantity is between 1 and 10, and add a handler that turns <code>OutOfStock</code> into <b>409 Conflict</b> with the book id in the detail.',
      hint: '@NotNull for the id, @Min and @Max for the quantity. In the advice, ProblemDetail.forStatusAndDetail with HttpStatus.CONFLICT.',
      solution: 'record NewOrder(@NotNull Long bookId, @Min(1) @Max(10) int quantity) {}\n\n@PostMapping("/api/orders")\nOrder place(@Valid @RequestBody NewOrder body) {\n  return orders.place(body);\n}\n\n@RestControllerAdvice\nclass ApiErrors {\n  @ExceptionHandler(OutOfStock.class)\n  ProblemDetail outOfStock(OutOfStock e) {\n    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,\n        "Book " + e.bookId() + " is out of stock");\n  }\n}',
      lang: 'java'
    }
  },
  'transactions': {
    quiz: [
      { q: 'Wallet 1 has 5000 and wallet 2 has 2000. The transfer of 3000 fails after the withdrawal with a runtime exception. What do the wallets hold afterwards?', o: ['2000 and 2000', '2000 and 5000', '5000 and 5000', '5000 and 2000'], a: 3,
        why: 'The proxy rolls back the whole transaction, so the withdrawal is undone and nothing changes.' },
      { q: 'A @Transactional method throws a checked IOException. By default, what happens?', o: ['The transaction commits', 'The transaction rolls back', 'Spring retries the method', 'The application stops'], a: 0,
        why: 'Only unchecked exceptions (RuntimeException, Error) roll back by default. Add rollbackFor = IOException.class (or Exception.class) to change that.' },
      { q: 'transferAll() calls transfer() in the same class. Why is there no transaction?', o: ['transferAll is not public', 'The call does not pass through the Spring proxy', 'Transactions only work in controllers', 'transfer needs readOnly = true'], a: 1,
        why: 'The proxy wraps calls that come from outside the bean. this.transfer() is a direct call on the real object, so the advice never runs.' },
      { q: 'Why keep remote HTTP calls out of a transaction?', o: ['HTTP is not allowed in Spring services', 'Transactions make HTTP calls fail', 'The database connection stays reserved while you wait', 'It makes rollbacks impossible to write'], a: 2,
        why: 'A transaction holds a pooled connection until it ends. Waiting 250 ms for a partner API keeps that connection away from everyone else.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>redeem(walletId, points, couponCode)</code>: withdraw the points and mark the coupon as used, all or nothing. Reading the coupon may throw a checked <code>CouponFileException</code>, which must also undo everything.',
      hint: 'One @Transactional method with rollbackFor for the checked exception, called from another bean so it goes through the proxy.',
      solution: '@Service\nclass RedeemService {\n  private final WalletRepository wallets;\n  private final CouponRepository coupons;\n  // constructor omitted\n\n  @Transactional(rollbackFor = CouponFileException.class)\n  public void redeem(long walletId, int points, String code) throws CouponFileException {\n    Wallet w = wallets.findById(walletId).orElseThrow();\n    w.withdraw(points);\n    Coupon c = coupons.load(code);   // may throw CouponFileException\n    c.markUsed();\n  }   // commit, or roll back both changes\n}\n// call it from a controller or another service, never via this.redeem(...)',
      lang: 'java'
    }
  },
  'testing-spring': {
    quiz: [
      { q: 'Which test fits “the controller returns 404 when the service throws BookNotFound”?', o: ['@DataJpaTest', '@WebMvcTest with the service mocked', '@SpringBootTest with a real database', 'A plain unit test of BookRepository'], a: 1,
        why: 'It is a web-layer behaviour: the mapping, the advice and the status. A web slice with a mocked service checks exactly that, quickly.' },
      { q: 'In the lesson’s suite, which layer takes the longest in total?', o: ['The 420 unit tests', 'The 60 web slice tests', 'The 35 data slice tests', 'The 8 full-app tests'], a: 3,
        why: '9 s of context start-up plus 8 × 0.5 s = 13.0 s, more than half of the 22.9 s total.' },
      { q: 'What does @MockitoBean do?', o: ['Replaces a bean in the test’s application context with a Mockito mock', 'Creates a mock that is not part of any context', 'Turns a test into a unit test', 'Starts an embedded database'], a: 0,
        why: 'The mock takes the bean’s place in the context, so the controller under test receives it by injection.' },
      { q: 'Why can many test classes with different mocks slow the suite down?', o: ['Mockito is slow to create mocks', 'Each mock opens a database connection', 'Each distinct configuration needs a new application context instead of the cached one', 'JUnit runs them one at a time'], a: 2,
        why: 'Spring caches contexts by configuration. A new combination of mocks or properties means another start-up of a few seconds.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a web slice test for <code>POST /api/books</code>: an empty title must give <b>400</b>, and the service must never be called.',
      hint: 'Use MockMvc with a JSON body and contentType APPLICATION_JSON, then verify the mock with never().',
      solution: '@WebMvcTest(BookController.class)\nclass CreateBookTest {\n  @Autowired MockMvc mvc;\n  @MockitoBean BookService service;\n\n  @Test\n  void emptyTitleIs400() throws Exception {\n    mvc.perform(post("/api/books")\n            .contentType(MediaType.APPLICATION_JSON)\n            .content("{\\"title\\": \\"\\", \\"priceYen\\": 1200}"))\n       .andExpect(status().isBadRequest());\n    verify(service, never()).save(any());\n  }\n}',
      lang: 'java'
    }
  }
});
