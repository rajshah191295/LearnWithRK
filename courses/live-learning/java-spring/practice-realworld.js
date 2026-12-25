/* Java & Spring Boot track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (pool 10, 300 ms held → 33/s, 50 ms → 200/s; 6 pods × 50 > 200; 37 requests in flight, 20 s grace). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pool-incident': {
    quiz: [
      { q: 'Each checkout holds a connection for 300 ms and the pool has 10. About how many checkouts per second can it serve?', o: ['300', '10', '33', '3'], a: 2,
        why: '10 connections ÷ 0.3 s ≈ 33 per second. The sale brought 60, so the rest queued and timed out.' },
      { q: 'Why not simply raise the pool to 50 on all 6 pods?', o: ['6 × 50 = 300 connections, more than the database’s limit of 200', 'HikariCP cannot go above 10', 'Bigger pools are always slower', 'It needs a restart, which is not allowed'], a: 0,
        why: 'The total across all instances must stay under what the database accepts, or the database itself becomes the outage.' },
      { q: 'What was the real cause of the long connection holds?', o: ['A missing index', 'Too few Tomcat threads', 'A slow JSON serializer', 'A 250 ms remote payment call inside the transaction'], a: 3,
        why: 'The connection is taken when the transaction starts and released at commit, so waiting for the payment API kept it busy.' },
      { q: 'After moving the payment call out of the transaction, why add an idempotency key?', o: ['To make the call faster', 'So a retry after a crash or timeout cannot charge the customer twice', 'Because the database requires it', 'To encrypt the card number'], a: 1,
        why: 'Without one transaction around everything, a retry can repeat the charge. The key lets the payment provider recognise a repeat and return the first result.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Hoshizora Mart’s points service also calls a partner API (200 ms) inside a @Transactional method that saves a row (20 ms). Estimate the capacity before and after the fix with a pool of 10, and rewrite the method so the API call is outside any transaction.',
      hint: 'Capacity = pool ÷ seconds held. Before: 10 ÷ 0.22 s. After: only the 20 ms save holds a connection.',
      solution: '// before: 10 ÷ 0.220 s ≈ 45 calls/s     after: 10 ÷ 0.020 s = 500 calls/s\n@Service\nclass PointsGrant {\n  private final TransactionTemplate tx;\n  private final PartnerApi partner;\n  private final GrantRepository grants;\n  // constructor omitted\n\n  public Grant grant(long userId, int points) {\n    String ref = partner.register(userId, points, "grant-" + userId + "-" + points); // no connection held\n    return tx.execute(s -> grants.save(new Grant(userId, points, ref)));            // ~20 ms\n  }\n}',
      lang: 'java'
    }
  },
  'boot-upgrade': {
    quiz: [
      { q: 'What is the minimum Java version for Spring Boot 3?', o: ['Java 8', 'Java 11', 'Java 21', 'Java 17'], a: 3,
        why: 'Boot 3 is built on Spring Framework 6, which needs Java 17 or later. Upgrade the JDK first, while still on Boot 2.7.' },
      { q: 'Why move to the latest 2.7 release before jumping to 3?', o: ['Most things removed in Boot 3 are deprecated in 2.7, so the warnings show what to fix', '2.7 already uses jakarta.*', 'Boot 3 refuses to start from earlier versions', 'It is required by the license'], a: 0,
        why: 'Fixing the deprecation warnings on 2.7 turns the big jump into a series of small, testable changes.' },
      { q: 'What does spring-boot-properties-migrator do?', o: ['Converts javax imports to jakarta', 'Moves the database schema', 'Reports renamed configuration keys at startup and maps them temporarily', 'Upgrades the JDK'], a: 2,
        why: 'It helps you find old property names. Remove it after the migration; it is not meant for production long term.' },
      { q: 'The client closes its books at fiscal year-end in March. What does that mean for the release plan?', o: ['Release in March, when everyone is in the office', 'Avoid releasing in that period, and plan a parallel run and rollback before it', 'It has no effect on IT', 'Release without testing to finish faster'], a: 1,
        why: 'Busy business periods are the worst time for risk. Good plans respect the client’s calendar and keep a rollback ready.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short migration plan for the client: the five stages with their effort in person-days (3, 2, 4, 3, 3), the two main risks, and the check you run after every stage.',
      hint: 'Use the stage order from the lesson. The total is the sum of the five numbers. The check is the same after each stage.',
      solution: '// Midori Life portal: Boot 2 → Boot 3 (15 person-days)\n// 1. JDK 8 → 17 on Boot 2.7 ................ 3 d\n// 2. latest 2.7, fix deprecations ........... 2 d\n// 3. javax → jakarta (OpenRewrite) .......... 4 d\n// 4. SecurityFilterChain rewrite ............ 3 d\n// 5. Boot 3.x + properties migrator ......... 3 d\n// Risks: 2 libraries without a Jakarta version (replace);\n//        changed defaults such as trailing-slash matching (add tests)\n// After every stage: full test suite + smoke test on staging\n// Release: not during fiscal year-end; 2-week parallel run; previous image for rollback',
      lang: 'java'
    }
  },
  'production-ready': {
    quiz: [
      { q: 'A new pod is warming its cache. Which probe should fail so it gets no traffic yet?', o: ['Readiness', 'Liveness', 'Both, so Kubernetes restarts it', 'Neither; Kubernetes waits a fixed time'], a: 0,
        why: 'Readiness controls traffic. Failing liveness would restart a perfectly healthy pod that is only warming up.' },
      { q: 'What does server.shutdown=graceful do when the pod gets SIGTERM?', o: ['Kills the JVM at once', 'Restarts the app', 'Stops accepting new requests and lets in-flight ones finish within the timeout', 'Moves the requests to another pod'], a: 2,
        why: 'In the lesson the 37 requests in flight finish (up to 20 s) before the JVM exits, so no buyer sees an error.' },
      { q: 'Why expose only health, info and prometheus over HTTP?', o: ['The others do not work in production', 'Kubernetes requires it', 'It makes the app start faster', 'Endpoints such as env and heapdump can leak secrets'], a: 3,
        why: 'Expose the minimum, and put anything sensitive behind a separate management port or authentication.' },
      { q: 'A counter named tickets.sold appears in Prometheus as what?', o: ['tickets.sold', 'tickets_sold_total', 'TICKETS_SOLD', 'ticketsSold'], a: 1,
        why: 'Micrometer converts dots to underscores and adds the _total suffix to counters for Prometheus.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Naniwa Tickets wants a business metric for failed payments per payment method, and its Kubernetes grace period must leave room for the app’s 20 s graceful shutdown. Write the counter code and the grace period setting.',
      hint: 'Inject MeterRegistry and use a tag for the method. The pod’s terminationGracePeriodSeconds must be longer than 20 s.',
      solution: '@Service\nclass PaymentMetrics {\n  private final MeterRegistry registry;\n  PaymentMetrics(MeterRegistry registry) { this.registry = registry; }\n\n  void failed(String method) {   // e.g. "card", "konbini", "qr-code"\n    registry.counter("payments.failed", "method", method).increment();\n  }\n}\n// Prometheus: payments_failed_total{method="card"}\n// Kubernetes pod spec: terminationGracePeriodSeconds: 30   (> 20 s shutdown phase)',
      lang: 'java'
    }
  }
});
