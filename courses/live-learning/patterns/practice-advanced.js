/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (command, dependency-injection, proxy). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  command: {
    quiz: [
      {
        q: 'The lesson runs: append "Hi", append " all", undo, redo, undo, then append "!". What does the document say at the end?',
        o: ['"Hi!"', '"Hi all!"', '"Hi all"', '"!"'],
        a: 0,
        why: 'The last undo removes " all" and parks it on the redo stack. The new "!" command then runs, and it clears the redo stack, so " all" is gone for good.'
      },
      {
        q: 'Why does <code>run()</code> call <code>redo.clear()</code>?',
        o: ['To free memory after every command', 'Because <code>execute()</code> fails if the redo stack is not empty', 'A new action starts a new branch of history, so the old redo steps no longer fit', 'To make the next undo faster'],
        a: 2,
        why: 'Redo replays actions that came after the current point. Once you do something new, those old “future” actions belong to a history that no longer exists.'
      },
      {
        q: 'What does the invoker (<code>Editor</code>) need to know about a command?',
        o: ['Which receiver it changes and how', 'Only that it has <code>execute()</code> and <code>undo()</code>', 'The exact text it appends', 'Nothing, because it never calls the command'],
        a: 1,
        why: 'The invoker depends only on the <code>Command</code> interface. The command object itself remembers its receiver and its data.'
      },
      {
        q: 'Which structure does the editor use to decide which command to undo next?',
        o: ['A queue: first in, first out', 'A map keyed by the text', 'A sorted tree', 'A stack: last in, first out'],
        a: 3,
        why: 'The most recent command is undone first. The code uses a <code>Deque</code> with <code>push()</code> and <code>pop()</code>, which is a stack.'
      }
    ],
    tryit: {
      task: 'Write a <code>Macro</code> command that holds a list of commands. <code>execute()</code> runs them in order; <code>undo()</code> undoes them in <b>reverse</b> order. One undo in the editor should then reverse the whole group.',
      hint: 'Copy the list in the constructor. For undo, loop from <code>steps.size() - 1</code> down to 0.',
      solution: [
        'class Macro implements Command {',
        '    private final List<Command> steps;',
        '    Macro(List<Command> steps) {',
        '        this.steps = List.copyOf(steps);',
        '    }',
        '    public void execute() {',
        '        for (Command c : steps) c.execute();',
        '    }',
        '    public void undo() {',
        '        for (int i = steps.size() - 1;',
        '                i >= 0; i--)',
        '            steps.get(i).undo();',
        '    }',
        '}',
        '',
        'ed.run(new Macro(List.of(',
        '    new Append(doc, "Hi"),',
        '    new Append(doc, " all"))));',
        'ed.undo();   // removes both: doc is ""'
      ].join('\n'),
      lang: 'java'
    }
  },

  'dependency-injection': {
    quiz: [
      {
        q: 'Why could the “before” <code>OrderService</code> not be unit-tested without sending real email?',
        o: ['Because <code>Mailer</code> was an interface', 'Because its constructor was private', 'Because <code>place()</code> was static', 'It built its own <code>SmtpMailer</code> with <code>new</code>, so a test could not replace it'],
        a: 3,
        why: 'The dependency was created inside the class. A test has no way to swap it for a fake, so every test would talk to the real SMTP server.'
      },
      {
        q: 'Where are the real objects created and wired together?',
        o: ['Inside <code>OrderService</code>', 'In the composition root, such as <code>main()</code> or a DI container', 'In the <code>Mailer</code> interface', 'Only in the unit tests'],
        a: 1,
        why: 'The composition root is the one place that knows the concrete classes. Everything else just asks for interfaces.'
      },
      {
        q: 'After the change, what does <code>OrderService</code> depend on?',
        o: ['Only the <code>Mailer</code> interface', '<code>SmtpMailer</code>', '<code>FakeMailer</code>', 'The SMTP server address'],
        a: 0,
        why: 'Its field and constructor use the interface type. Whether it gets the SMTP or the fake mailer is decided outside.'
      },
      {
        q: 'What does <code>assert fake.sent == 1</code> prove in the test?',
        o: ['That the SMTP server is up', 'That the email text is spelled right', 'That <code>place()</code> asked the mailer to send exactly once, with no network', 'That the constructor ran'],
        a: 2,
        why: 'The fake only records calls. The test checks the behaviour of <code>OrderService</code>, fast and offline.'
      }
    ],
    tryit: {
      task: '<code>Greeter.greet()</code> returns "Good morning" before 12:00 and "Good afternoon" after. It calls <code>LocalTime.now()</code> directly, so tests depend on the time of day. Inject the clock through the constructor as a <code>Supplier&lt;LocalTime&gt;</code>, then test both answers with fixed times.',
      hint: 'Production passes <code>LocalTime::now</code>. Tests pass a lambda such as <code>() -&gt; LocalTime.of(9, 0)</code>.',
      solution: [
        'class Greeter {',
        '    private final Supplier<LocalTime> now;',
        '    Greeter(Supplier<LocalTime> now) {',
        '        this.now = now;',
        '    }',
        '    String greet() {',
        '        return now.get().getHour() < 12',
        '            ? "Good morning"',
        '            : "Good afternoon";',
        '    }',
        '}',
        '',
        '// production',
        'var g = new Greeter(LocalTime::now);',
        '// tests: fixed times, no waiting',
        'var am = new Greeter(',
        '    () -> LocalTime.of(9, 0));',
        'assert am.greet().equals("Good morning");',
        'var pm = new Greeter(',
        '    () -> LocalTime.of(15, 0));',
        'assert pm.greet()',
        '    .equals("Good afternoon");'
      ].join('\n'),
      lang: 'java'
    }
  },

  proxy: {
    quiz: [
      {
        q: 'What happens on alice’s <b>first</b> <code>load()</code>?',
        o: ['The proxy returns cached pixels', 'The proxy throws <code>SecurityException</code>', 'Access is checked, then <code>HdImage</code> is created lazily and its pixels are cached', 'Nothing new: <code>HdImage</code> was already made in the constructor'],
        a: 2,
        why: 'The real object is created only when first needed (lazy). The proxy then keeps the pixels so the next call is fast.'
      },
      {
        q: 'Why does the guest’s call never reach <code>HdImage</code>?',
        o: ['The access check runs first and throws', 'The cache is empty', 'The <code>HdImage</code> class is private', 'The guest holds a different interface'],
        a: 0,
        why: 'The proxy checks <code>canView()</code> before anything else, so the expensive object is never touched for a user without access.'
      },
      {
        q: 'Why does the client code not change when a proxy is used?',
        o: ['The proxy extends <code>HdImage</code>', 'The proxy copies the image file', 'The client uses reflection', 'The proxy implements the same <code>Image</code> interface'],
        a: 3,
        why: 'The client holds an <code>Image</code>. Any class with that interface fits, so the proxy can stand in for the real object.'
      },
      {
        q: 'Which of these is <b>not</b> a usual job for a proxy?',
        o: ['Creating a heavy object only when it is needed', 'Adding new methods to the interface for the client', 'Caching results', 'Checking access'],
        a: 1,
        why: 'A proxy keeps exactly the same interface and controls access to the real object. Changing the interface is the job of an Adapter.'
      }
    ],
    tryit: {
      task: 'Write a caching proxy <code>CachedRates</code> for <code>interface Rates { double rate(String to); }</code>. The first call for a currency asks the real service; later calls for the same currency come from a map. Count the real calls to check it.',
      hint: '<code>Map.computeIfAbsent(key, real::rate)</code> calls the real service only when the key is missing.',
      solution: [
        'interface Rates { double rate(String to); }',
        '',
        'class CachedRates implements Rates {',
        '    private final Rates real;',
        '    final Map<String, Double> cache =',
        '        new HashMap<>();',
        '    CachedRates(Rates real) {',
        '        this.real = real;',
        '    }',
        '    public double rate(String to) {',
        '        return cache.computeIfAbsent(to,',
        '            real::rate);',
        '    }',
        '}',
        '',
        'int[] calls = {0};',
        'Rates slow = to -> {',
        '    calls[0]++; return 1.1; };',
        'Rates r = new CachedRates(slow);',
        'r.rate("EUR"); r.rate("EUR"); r.rate("JPY");',
        'System.out.println(calls[0]);   // 2'
      ].join('\n'),
      lang: 'java'
    }
  }
});
