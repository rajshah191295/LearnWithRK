/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'op-refactor-god-class': {
    quiz: [
      {
        q: 'What did the team do <b>before</b> moving any method out of OrderService?',
        o: [
          'Deleted the old class and rewrote it from scratch',
          'Wrote tests that pin today’s behaviour, so every later step can be checked',
          'Split the file into four files of equal length',
          'Asked every team to stop committing for a month'
        ],
        a: 1,
        why: 'Characterization tests come first. Without them you cannot tell a clean-up from a change in behaviour.'
      },
      {
        q: 'How did the lesson decide which methods belong together?',
        o: [
          'Alphabetically by method name',
          'By method length',
          'By which methods are public',
          'By the job they do (validation, pricing, storage, notifications), which is also who asks for changes'
        ],
        a: 3,
        why: 'Each group has one reason to change. Pricing methods change together when pricing rules change, so they move together.'
      },
      {
        q: 'Pricing made 4 of the 10 commits last month. After the split, how many classes does a pricing change touch?',
        o: [
          'One: PriceCalculator',
          'Two: OrderService and PriceCalculator',
          'All five classes',
          'None, because the tests cover it'
        ],
        a: 0,
        why: 'All pricing rules now live in PriceCalculator. OrderService only calls price.total(o), so it does not change.'
      },
      {
        q: 'What is the job of the OrderService that is left at the end?',
        o: [
          'It still holds the tax rules, as a backup',
          'It stores every order in memory',
          'It coordinates: place() calls the validator, calculator, repository and notifier in order',
          'Nothing; it should be deleted'
        ],
        a: 2,
        why: 'The leftover class is a thin coordinator. It receives its four helpers through the constructor and contains no business rules.'
      }
    ],
    tryit: {
      task: 'This class mixes two jobs. Extract the e-mail job into a new class <code>WelcomeMailer</code> and make <code>UserService</code> use it through a constructor parameter.<pre>class UserService {\n    void register(User u) {\n        db.insert(u);\n        String body = "Hi " + u.name();\n        smtp.send(u.email(), body);\n    }\n}</pre>',
      hint: 'Move the two e-mail lines into a method <code>WelcomeMailer.send(User u)</code>. UserService keeps a <code>private final WelcomeMailer</code> field and calls it after the insert.',
      solution: [
        'class WelcomeMailer {',
        '    private final Smtp smtp;',
        '    WelcomeMailer(Smtp s) { smtp = s; }',
        '    void send(User u) {',
        '        String body = "Hi " + u.name();',
        '        smtp.send(u.email(), body);',
        '    }',
        '}',
        'class UserService {',
        '    private final Db db;',
        '    private final WelcomeMailer mail;',
        '    UserService(Db d, WelcomeMailer m) {',
        '        db = d; mail = m;',
        '    }',
        '    void register(User u) {',
        '        db.insert(u);',
        '        mail.send(u);',
        '    }',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },
  'op-payment-module': {
    quiz: [
      {
        q: 'Why did adding “pay later” break refunds in the old design?',
        o: [
          'PayLater charged the wrong fee',
          'The interface had no refund method',
          'The same switch on the type existed in 3 methods, and one of them was not updated',
          'Java cannot switch on strings'
        ],
        a: 2,
        why: 'A switch copied into many places must be edited in every place. Missing one is easy and only shows up at runtime.'
      },
      {
        q: 'Card fee = cents × 290 / 10,000 + 30. What is the fee on a $120.00 order (12,000 cents)?',
        o: ['378 cents ($3.78)', '348 cents ($3.48)', '330 cents ($3.30)', '3,480 cents ($34.80)'],
        a: 0,
        why: '12,000 × 290 / 10,000 = 348, plus the fixed 30 = 378 cents.'
      },
      {
        q: 'Why are fees stored as a <code>long</code> number of cents instead of a <code>double</code>?',
        o: [
          'A long uses less memory than a double',
          'Doubles cannot be negative',
          'The interface only allows whole numbers',
          'A double cannot hold most decimal fractions exactly, so 0.1 + 0.2 becomes 0.30000000000000004'
        ],
        a: 3,
        why: 'Binary floating point rounds decimal amounts. Whole cents in a long (or BigDecimal) stay exact.'
      },
      {
        q: 'In the new design, what must change to add a fourth method, such as bank transfer?',
        o: [
          'Checkout.total() needs a new if-branch',
          'Write one new class that implements PaymentMethod and register it in the map',
          'Every existing payment class must be edited',
          'The PaymentMethod interface needs a new method'
        ],
        a: 1,
        why: 'This is the open/closed idea: the system is extended with a new class while existing code stays closed to edits.'
      }
    ],
    tryit: {
      task: 'Add <code>BankPay</code>: a flat fee of 100 cents, whatever the amount. Register it, and compute <code>checkout.total("bank", 12000)</code>.',
      hint: 'Implement both interface methods: <code>id()</code> returns "bank" and <code>fee()</code> returns 100. Then <code>byId.put("bank", new BankPay())</code>.',
      solution: [
        'class BankPay implements PaymentMethod {',
        '    public String id() { return "bank"; }',
        '    public long fee(long c) { return 100; }',
        '}',
        '',
        'Checkout checkout = new Checkout();',
        'for (PaymentMethod m : List.of(',
        '        new Card(), new Wallet(),',
        '        new BankPay()))',
        '    checkout.byId.put(m.id(), m);',
        'long t = checkout.total("bank", 12000);',
        '// t == 12100  ($121.00)'
      ].join('\n'),
      lang: 'java'
    }
  },
  'op-test-doubles': {
    quiz: [
      {
        q: 'Why is LateFees easy to test?',
        o: [
          'It has no methods',
          'It is a record, and records are always tested automatically',
          'It reads the date with LocalDate.now()',
          'It receives its Clock and Gateway from outside, so a test can pass in safe replacements'
        ],
        a: 3,
        why: 'Because LateFees never creates its own collaborators, the constructor is a seam where tests swap in doubles.'
      },
      {
        q: 'The fixed clock always answers March 10. Which kind of test double is it?',
        o: ['A mock', 'A stub', 'A spy', 'A fake database'],
        a: 1,
        why: 'A stub only returns canned answers so the code under test can run. It does not record or check anything.'
      },
      {
        q: 'A book was due March 4 and today is March 10. With 50¢ per day, what does the spy record?',
        o: ['[ ] (no charge)', '[250]', 'One charge of 300', '[6]'],
        a: 2,
        why: '6 days late × 50 = 300 cents, charged once, so spy.calls is [300].'
      },
      {
        q: 'For the book due March 12, the spy’s list stays empty. Why?',
        o: [
          'Days late is −2, and max(0, d) makes the fee 0, so charge() is never called',
          'The spy ignores small amounts',
          'The clock stub was not used',
          'The test forgot to call bill()'
        ],
        a: 0,
        why: 'Being early gives a negative number of days. Math.max(0, d) turns that into 0, and the if (fee > 0) guard skips the charge.'
      }
    ],
    tryit: {
      task: 'Write a test for a <code>Greeter</code> that says "Good morning" before 12:00 and "Good afternoon" after. Make Greeter take a <code>Supplier&lt;LocalTime&gt;</code> so the test can use a stub that returns 09:30.',
      hint: 'Pass the time source into the constructor. In the test, a lambda <code>() -&gt; LocalTime.of(9, 30)</code> is the stub.',
      solution: [
        'record Greeter(Supplier<LocalTime> now) {',
        '    String greet() {',
        '        return now.get().getHour() < 12',
        '                ? "Good morning"',
        '                : "Good afternoon";',
        '    }',
        '}',
        '',
        '@Test void morningGreeting() {',
        '    var g = new Greeter(',
        '            () -> LocalTime.of(9, 30));',
        '    assertEquals("Good morning",',
        '            g.greet());',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },
  'op-library-api': {
    quiz: [
      {
        q: 'In design A, why does changing the type of the public <code>cache</code> field break users?',
        o: [
          'Any of the 37 apps may read or write that field directly, so its type is part of the promise',
          'HashMap is deprecated in Java',
          'Fields cannot change type after version 1.0',
          'The compiler forbids changing fields in a final class'
        ],
        a: 0,
        why: 'Whatever is public is part of the API. Code outside may depend on it, so changing it breaks that code.'
      },
      {
        q: 'Why does design B return <code>List&lt;Rate&gt;</code> instead of <code>ArrayList&lt;Rate&gt;</code>?',
        o: [
          'List is faster than ArrayList',
          'ArrayList cannot be returned from a public method',
          'Callers depend only on the interface, so the library can switch to another list type without breaking them',
          'List is sorted automatically'
        ],
        a: 2,
        why: 'Returning the interface keeps the concrete class private. Changing to a read-only list is then not a breaking change.'
      },
      {
        q: 'Design A’s release breaks 4 of 5 planned changes. Under semantic versioning, 1.4.0 becomes…',
        o: ['1.4.1', '2.0.0', '1.5.0', '1.4.0-beta'],
        a: 1,
        why: 'Any breaking change needs a new major version: MAJOR.MINOR.PATCH → 2.0.0.'
      },
      {
        q: 'How does design B rename <code>getRates()</code> to <code>rates()</code> without breaking anyone?',
        o: [
          'It renames the method and asks users to update',
          'It makes getRates() private',
          'It moves getRates() into a subclass',
          'It adds rates() and keeps getRates() as a @Deprecated method that calls rates(), to be removed in 2.0'
        ],
        a: 3,
        why: 'Old code keeps compiling and gets a warning pointing to the new name. The old method goes only in the next major version.'
      }
    ],
    tryit: {
      task: 'This class leaks its internals. Redesign it with a small public surface: private fields, a final class, a static factory, and a method that returns <code>List&lt;String&gt;</code>.<pre>public class TagStore {\n    public ArrayList&lt;String&gt; tags =\n            new ArrayList&lt;&gt;();\n}</pre>',
      hint: 'Make the field private, add <code>add(String)</code> and <code>all()</code>, and return an unmodifiable view with <code>List.copyOf(...)</code> so callers cannot change the inside.',
      solution: [
        'public final class TagStore {',
        '    private final List<String> tags =',
        '            new ArrayList<>();',
        '    private TagStore() { }',
        '    public static TagStore create() {',
        '        return new TagStore();',
        '    }',
        '    public void add(String tag) {',
        '        tags.add(tag);',
        '    }',
        '    public List<String> all() {',
        '        return List.copyOf(tags);',
        '    }',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  }
});
