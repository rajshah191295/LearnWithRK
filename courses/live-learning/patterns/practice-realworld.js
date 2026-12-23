/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons
 * (pt-plugin-system, pt-retry-circuit-breaker, pt-event-bus, pt-anti-patterns). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pt-plugin-system': {
    quiz: [
      {
        q: 'The Finance team adds an xlsx exporter in its own jar. How many lines of <code>ReportService</code> change?',
        o: ['One new case in a <code>switch</code>', 'None: the registry picks the plugin up at startup', 'One line per format already in the registry', 'It depends on the size of the jar'],
        a: 1,
        why: 'The core only knows the <code>Exporter</code> interface and the registry. New formats arrive as new classes, so the core needs 0 edits and no release.'
      },
      {
        q: 'Two jars both register the key "csv". What does the lesson’s registry do?',
        o: ['Keeps the newest one', 'Keeps both and picks one at random', 'Renames the second one to "csv2"', 'Throws at startup, so the clash is found before users see it'],
        a: 3,
        why: '<code>putIfAbsent</code> returns the old exporter, and <code>add()</code> throws. Failing fast at deploy beats a customer silently getting the wrong file.'
      },
      {
        q: 'Why does <code>get("docx")</code> list the available keys in its error message?',
        o: ['To make the lookup faster', 'Because <code>TreeMap</code> requires it', 'So the reader sees the valid choices and can fix the call quickly', 'To load the missing plugin'],
        a: 2,
        why: 'A good error says what went wrong and what would be right. Here: docx not in [csv, json, pdf, xlsx].'
      },
      {
        q: 'Which two ideas does this plugin system combine?',
        o: ['Strategy (each exporter) and a registry-based Factory', 'Singleton and Adapter', 'Observer and Decorator', 'Command and Proxy'],
        a: 0,
        why: 'Each exporter is a swappable algorithm behind one interface (Strategy). The map from key to exporter creates the right one on request, like a Factory that is filled from outside.'
      }
    ],
    tryit: {
      task: 'Harden the registry. <code>add()</code> must reject keys that are null or not made of lowercase letters and digits (throw <code>IllegalArgumentException</code>). <code>get()</code> must ignore case, so <code>get("XLSX")</code> finds "xlsx".',
      hint: 'Use <code>k.matches("[a-z0-9]+")</code> in <code>add()</code>, and <code>key.toLowerCase(Locale.ROOT)</code> in <code>get()</code>.',
      solution: [
        'void add(Exporter e) {',
        '    String k = e.key();',
        '    if (k == null',
        '            || !k.matches("[a-z0-9]+"))',
        '        throw new IllegalArgumentException(',
        '            "bad key: " + k);',
        '    if (map.putIfAbsent(k, e) != null)',
        '        throw new IllegalStateException(',
        '            "duplicate " + k);',
        '}',
        '',
        'Exporter get(String key) {',
        '    String k = key.toLowerCase(Locale.ROOT);',
        '    var e = map.get(k);',
        '    if (e != null) return e;',
        '    throw new IllegalArgumentException(',
        '        key + " not in " + map.keySet());',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'pt-retry-circuit-breaker': {
    quiz: [
      {
        q: 'Each try has a 1 s timeout, there are 3 tries, and the waits between them are 0.1 s and 0.2 s. How long does a user wait when the API is down?',
        o: ['3.3 s', '3.0 s', '1.3 s', '0.3 s'],
        a: 0,
        why: '3 timeouts of 1 s plus 0.1 s and 0.2 s of backoff: 3 + 0.3 = 3.3 s.'
      },
      {
        q: 'The breaker is OPEN and the cool-down has not passed. What happens to a new call?',
        o: ['It is retried 3 times', 'It waits until the cool-down ends', 'It returns the fallback at once, without calling the API', 'It moves the breaker to HALF_OPEN'],
        a: 2,
        why: 'That is the point of OPEN: fail fast. In the lesson, r5 and r6 waited 0 s and made 0 calls to the struggling API.'
      },
      {
        q: 'In HALF_OPEN, the single probe call fails. What happens next?',
        o: ['The breaker closes', 'The failure count resets and calls flow again', 'The probe is retried forever', 'The breaker opens again and a new cool-down starts'],
        a: 3,
        why: 'A failed probe means the service is still broken, so the breaker goes back to OPEN. In the code, <code>state != State.CLOSED</code> catches this case.'
      },
      {
        q: 'Which call is <b>not</b> safe to retry blindly?',
        o: ['GET shipping rates', 'POST “charge this card” with no idempotency key', 'Reading a config file', 'Calling a health-check endpoint'],
        a: 1,
        why: 'If the first charge went through but the reply was lost, a retry charges the customer twice. Retry only idempotent calls, or send an idempotency key.'
      }
    ],
    tryit: {
      task: 'Write <code>retry(op, tries, baseMs)</code> with <b>exponential backoff</b>: wait <code>baseMs</code>, then 2×, then 4× between tries. Return the first success. If every try fails, rethrow the last exception. Do not sleep after the final try.',
      hint: '<code>baseMs &lt;&lt; i</code> doubles the wait each time. Keep the last exception in a variable outside the loop.',
      solution: [
        'static <T> T retry(Supplier<T> op,',
        '        int tries, long baseMs) {',
        '    RuntimeException last = null;',
        '    for (int i = 0; i < tries; i++) {',
        '        try {',
        '            return op.get();',
        '        } catch (RuntimeException e) {',
        '            last = e;',
        '            if (i < tries - 1)',
        '                sleep(baseMs << i);',
        '        }',
        '    }',
        '    throw last;   // tries must be >= 1',
        '}',
        '',
        'static void sleep(long ms) {',
        '    try { Thread.sleep(ms); }',
        '    catch (InterruptedException e) {',
        '        Thread.currentThread().interrupt();',
        '    }',
        '}',
        '// retry(api::rates, 3, 100) waits',
        '// 100 ms, then 200 ms, between tries'
      ].join('\n'),
      lang: 'java'
    }
  },

  'pt-event-bus': {
    quiz: [
      {
        q: 'After the bus is in place, how many things does checkout depend on?',
        o: ['3', '4', '0', '1: the bus'],
        a: 3,
        why: 'Checkout only publishes <code>OrderPlaced</code>. It no longer knows about email, stats, stock or points.'
      },
      {
        q: 'In the Tuesday incident, why did stock stop running?',
        o: ['stats threw, and with no try/catch the exception left the loop before stock ran', 'The bus lost the stock subscription', 'stock was slower than email', 'The event record changed shape'],
        a: 0,
        why: 'Handlers run in order in one loop. An uncaught exception in the 2nd handler ends the loop, so the 3rd never runs: 37 of 40 orders were not reserved.'
      },
      {
        q: 'After the fix, what happens to an event that a handler fails on?',
        o: ['It is deleted', 'It goes to the dead-letter list, to be retried later', 'It is sent to every handler again', 'Checkout shows an error to the customer'],
        a: 1,
        why: 'Each handler is isolated by its own try/catch. The failure is recorded, the other handlers still run, and the event can be retried once stats is fixed.'
      },
      {
        q: 'Handlers take 120, 15, 40 and 25 ms and the bus is synchronous. How long does <code>publish()</code> take?',
        o: ['120 ms', '25 ms', '200 ms', '50 ms'],
        a: 2,
        why: 'A synchronous bus runs them one after another in checkout’s thread: 120 + 15 + 40 + 25 = 200 ms. Moving email to a queue cuts it to 80 ms.'
      }
    ],
    tryit: {
      task: 'Make dead letters retryable. Store each failure as a <code>Failed(handler, event)</code> record instead of a string, and add <code>retryDead()</code>: it tries every failed pair once, keeps only the ones that still fail, and returns how many are left.',
      hint: 'Move the try/catch into a small <code>deliver(h, e)</code> method. In <code>retryDead()</code>, copy the list, clear it, then deliver each copy again.',
      solution: [
        'record Failed(Handler h, Object e) {}',
        'final List<Failed> dead = new ArrayList<>();',
        '',
        'void publish(Object e) {',
        '    for (Handler h : subs.getOrDefault(',
        '            e.getClass(), List.of()))',
        '        deliver(h, e);',
        '}',
        'private void deliver(Handler h, Object e) {',
        '    try { h.handle(e); }',
        '    catch (RuntimeException ex) {',
        '        dead.add(new Failed(h, e));',
        '    }',
        '}',
        'int retryDead() {',
        '    var todo = List.copyOf(dead);',
        '    dead.clear();',
        '    for (Failed f : todo)',
        '        deliver(f.h(), f.e());',
        '    return dead.size();   // still failing',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  'pt-anti-patterns': {
    quiz: [
      {
        q: 'A factory that can only ever build one class is an example of what?',
        o: ['The open/closed principle', 'A thread-safe Singleton', 'Speculative generality: extra steps with no real choice yet', 'Dependency injection'],
        a: 2,
        why: 'It adds a hop for every reader but offers no choice today. Add the factory when a second or third product is real.'
      },
      {
        q: 'Why were testMember and testPrice flaky?',
        o: ['The discount maths was wrong', 'They shared a mutable Singleton, so the result depended on the run order', 'JUnit runs every test in its own thread', 'The factory returned a new object each time'],
        a: 1,
        why: 'testMember set <code>Settings.INSTANCE.rate</code> to 50 and never reset it. testPrice passed alone but failed when it ran second.'
      },
      {
        q: 'When does the lesson say a Strategy starts to pay for itself?',
        o: ['When the 3rd different shape of rule appears', 'As soon as the first rule is written', 'When a rule changes its percentage', 'Never: always use a switch'],
        a: 0,
        why: 'A different percentage is the same function with a new argument. Percentage, buy-3-pay-2 and bulk tiers are three shapes, and that is when an interface earns its place.'
      },
      {
        q: 'Which change fixed the flaky tests?',
        o: ['Running the tests in alphabetical order', 'Turning <code>Settings</code> into an enum', 'Adding a second strategy class', 'Passing the rate as a parameter to a pure function'],
        a: 3,
        why: 'With no shared state, each test brings its own input, so the tests pass in any order. Fixing the order only hides the problem.'
      }
    ],
    tryit: {
      task: 'Month 7 has arrived with 3 shapes of rule: a percentage off, “buy 3, pay for 2”, and 5% off orders of more than 10 books. Now write a <code>Rule</code> interface with <code>total(unit, qty)</code> and the three rules as lambdas. Check: 4 books at 1000 cents give 3600 with 10% off and 3000 with buy-3-pay-2; 12 books with the bulk rule give 11400.',
      hint: 'A one-method interface can be written as a lambda: <code>(u, q) -&gt; …</code>. For buy-3-pay-2, every 3rd book is free: pay for <code>q - q / 3</code>.',
      solution: [
        'interface Rule {',
        '    int total(int unit, int qty);',
        '}',
        'static Rule pct(int p) {',
        '    return (u, q) -> u * q * (100-p) / 100;',
        '}',
        'static final Rule BUY3PAY2 =',
        '    (u, q) -> u * (q - q / 3);',
        'static final Rule BULK = (u, q) ->',
        '    q > 10 ? u * q * 95 / 100 : u * q;',
        '',
        'pct(10).total(1000, 4);    // 3600',
        'BUY3PAY2.total(1000, 4);   // 3000',
        'BULK.total(1000, 12);      // 11400'
      ].join('\n'),
      lang: 'java'
    }
  }
});
