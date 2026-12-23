/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'solid-principles': {
    quiz: [
      { q: 'How many reasons to change did the first <code>Invoice</code> class have?',
        o: ['One: it is one class', 'Three: tax rules, page layout and the database', 'Two: data and methods', 'None, as long as it compiles'],
        a: 1, why: 'Each job (maths, layout, storage) is driven by different people and changes for different reasons.' },
      { q: 'To add the coupon, which existing code had to be edited?',
        o: ['<code>pay()</code>, to add an <code>if</code> for coupons',
          'The <code>Discount</code> interface',
          'None: the coupon is a new Discount object passed to <code>pay()</code>',
          'The member discount'],
        a: 2, why: 'That is open/closed: new behaviour arrives as new code that plugs into an existing interface.' },
      { q: 'What does <code>pay(300, List.of(member, coupon))</code> return?',
        o: ['270', '280', '300', '250'],
        a: 3, why: 'Member takes 10% of 300 = 30 and the coupon takes 20, so 300 − 50 = 250.' },
      { q: 'Which code smell most often signals that a class is <b>not</b> closed for modification?',
        o: ['A long <code>switch</code> on a type code that grows with every new case',
          'A class with a constructor',
          'A method that returns a double',
          'An interface with one method'],
        a: 0, why: 'Each new case forces an edit to the same tested method. Polymorphism (one class per case) removes the switch.' }
    ],
    tryit: {
      task: 'Add a third rule without touching <code>pay()</code>: <code>bulk</code> takes 5% off when the total is over 200. Then print <code>pay(300, List.of(member, coupon, bulk))</code>. You should get <code>235.0</code>.',
      hint: 'A <code>Discount</code> is a functional interface, so a lambda works: <code>t -&gt; t &gt; 200 ? t * 0.05 : 0</code>.',
      solution: [
        'import java.util.List;',
        '',
        'interface Discount { double off(double t); }',
        '',
        'static double pay(double t, List<Discount> ds) {',
        '    double off = 0;',
        '    for (Discount d : ds) off += d.off(t);',
        '    return t - off;',
        '}',
        '',
        'Discount member = t -> t * 0.10;',
        'Discount coupon = t -> 20;',
        'Discount bulk   = t -> t > 200 ? t * 0.05 : 0;',
        '',
        'System.out.println(pay(300, List.of(member, coupon, bulk)));',
        '// 300 - 30 - 20 - 15 = 235.0'
      ].join('\n'),
      lang: 'java'
    }
  },

  'exceptions': {
    quiz: [
      { q: 'When <code>pay(120)</code> throws, what happens to <code>balance -= amt</code>?',
        o: ['It never runs, so the balance stays 70',
          'It runs first, then the exception is thrown',
          'It runs inside the catch block',
          'It sets the balance to −50'],
        a: 0, why: '<code>throw</code> leaves the method at once. No line after it in that method runs.' },
      { q: 'Why does <code>checkout()</code> need <code>throws NoFunds</code>?',
        o: ['To make the method faster',
          'Because every method that calls another must declare it',
          'So that the exception is caught inside checkout()',
          'NoFunds is a checked exception that checkout() does not catch, so it must declare it'],
        a: 3, why: 'For checked exceptions the compiler forces you to either catch them or declare them in <code>throws</code>.' },
      { q: 'Is <code>print("paid " + amt)</code> in <code>checkout(120)</code> executed?',
        o: ['Yes, it prints “paid 120”', 'No, it is skipped because the exception passes through checkout()', 'Yes, but only after the catch block', 'Only if finally is empty'],
        a: 1, why: 'The exception travels up through checkout() without stopping, so the rest of checkout() is skipped.' },
      { q: 'When does the <code>finally</code> block run?',
        o: ['Only when an exception was thrown',
          'Only when no exception was thrown',
          'In both cases, after the try (and the catch, if one ran)',
          'Only if the catch block returns'],
        a: 2, why: 'That is why cleanup (closing files, connections, receipts) belongs in finally, or in try-with-resources.' }
    ],
    tryit: {
      task: 'Write <code>int safeParse(String s)</code> that returns the number, or <code>-1</code> when <code>Integer.parseInt</code> throws <code>NumberFormatException</code>. Use it to add up the valid entries of <code>{"3", "x", "5"}</code> and count the bad ones. Expect sum 8 and 1 error.',
      hint: 'Wrap only the <code>parseInt</code> call in <code>try</code>, and catch the specific exception type, not <code>Exception</code>.',
      solution: [
        'static int safeParse(String s) {',
        '    try {',
        '        return Integer.parseInt(s);',
        '    } catch (NumberFormatException e) {',
        '        return -1;',
        '    }',
        '}',
        '',
        'String[] input = { "3", "x", "5" };',
        'int sum = 0, errors = 0;',
        'for (String s : input) {',
        '    int n = safeParse(s);',
        '    if (n < 0) errors++;',
        '    else sum += n;',
        '}',
        'System.out.println(sum + " " + errors);  // 8 1'
      ].join('\n'),
      lang: 'java'
    }
  },

  'immutability': {
    quiz: [
      { q: 'After <code>Price q = p; q.cents = 0;</code>, what is <code>p.cents</code>?',
        o: ['500, because p and q are separate objects',
          'It does not compile',
          '0, because p and q point at the same object',
          'null'],
        a: 2, why: '<code>q = p</code> copies the reference, not the object. Changing it through q changes what p sees.' },
      { q: 'After <code>Money b = a.plus(250)</code>, what is <code>a.cents()</code>?',
        o: ['750', '500', '250', '0'],
        a: 1, why: '<code>plus()</code> returns a new Money. The original never changes.' },
      { q: 'Which of these does <b>not</b> belong in an immutable class?',
        o: ['A public <code>setCents(int c)</code> method', 'A <code>final</code> class declaration', '<code>private final</code> fields', 'Methods that return a new object'],
        a: 0, why: 'A setter changes the object after it is built, which is exactly what immutability forbids.' },
      { q: '<code>tags = List.copyOf(input)</code>; then <code>input.add("vip")</code>. How many items does <code>tags</code> have?',
        o: ['3', '1', '0, the copy is cleared', '2'],
        a: 3, why: '<code>List.copyOf</code> makes a separate, unmodifiable copy, so later changes to input do not reach it.' }
    ],
    tryit: {
      task: 'Write an immutable <code>Point</code> with <code>x</code> and <code>y</code>, and a method <code>withX(int nx)</code> that returns a new Point. Create <code>p = new Point(1, 2)</code>, then <code>q = p.withX(5)</code>, and print both. <code>p</code> must still be (1, 2).',
      hint: 'A <code>record</code> is the shortest way: its fields are final and it has no setters. Add <code>withX</code> inside the record body.',
      solution: [
        'record Point(int x, int y) {',
        '    Point withX(int nx) {',
        '        return new Point(nx, y);',
        '    }',
        '}',
        '',
        'Point p = new Point(1, 2);',
        'Point q = p.withX(5);',
        'System.out.println(p);  // Point[x=1, y=2]',
        'System.out.println(q);  // Point[x=5, y=2]'
      ].join('\n'),
      lang: 'java'
    }
  },

  'liskov-substitution': {
    quiz: [
      { q: 'What area does <code>resize(new Square())</code> end with?',
        o: ['20', '25', '9', '16'],
        a: 3, why: '<code>setWidth(5)</code> makes both sides 5, then <code>setHeight(4)</code> makes both sides 4: 4 × 4 = 16.' },
      { q: 'Which promise of <code>Rect</code> does <code>Square</code> break?',
        o: ['Setting the width leaves the height unchanged',
          'area() returns an int',
          'A Rect has two fields',
          'A Rect can be created with new'],
        a: 0, why: '<code>resize()</code> relied on independent sides. Square silently changes the other side too.' },
      { q: 'What is the cleanest fix in the lesson?',
        o: ['Add <code>if (r instanceof Square)</code> inside resize()',
          'Make Square’s setters throw an exception',
          'Share a <code>Shape</code> interface that promises only <code>area()</code>, with no setters to break',
          'Remove the assert'],
        a: 2, why: 'Drop the false is-a. Both types fully keep the smaller contract, so either can stand in for a Shape.' },
      { q: 'Which subclass change is most likely to break LSP?',
        o: ['Adding a new public method',
          'Overriding a method so it throws <code>UnsupportedOperationException</code>',
          'Adding a private helper method',
          'Overriding <code>toString()</code>'],
        a: 1, why: 'Callers trusted the parent’s method to work. A subtype that refuses it cannot be substituted.' }
    ],
    tryit: {
      task: 'Write <code>static boolean keepsPromise(Rect r)</code> that sets width 5 and height 4 and returns whether the area is 20. Call it with a <code>Rect</code> and a <code>Square</code> from the lesson. Then rewrite both as records that implement <code>Shape</code> and sum the areas of <code>Rect(5, 4)</code> and <code>Square(4)</code> (36).',
      hint: 'The first call returns true and the second false. For the fix, a loop over <code>List&lt;Shape&gt;</code> only calls <code>area()</code>.',
      solution: [
        'static boolean keepsPromise(Rect r) {',
        '    r.setWidth(5);',
        '    r.setHeight(4);',
        '    return r.area() == 20;',
        '}',
        'keepsPromise(new Rect());    // true',
        'keepsPromise(new Square());  // false: area 16',
        '',
        '// the fix',
        'interface Shape { int area(); }',
        'record RectShape(int w, int h) implements Shape {',
        '    public int area() { return w * h; }',
        '}',
        'record SquareShape(int s) implements Shape {',
        '    public int area() { return s * s; }',
        '}',
        '',
        'int total = 0;',
        'for (Shape s : List.of(new RectShape(5, 4), new SquareShape(4)))',
        '    total += s.area();',
        'System.out.println(total);   // 36'
      ].join('\n'),
      lang: 'java'
    }
  }
});
