/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'composition': {
    quiz: [
      {
        q: 'In the lesson, a duck can fly, swim and quack. Why does the inheritance tree need <b>8 classes</b>?',
        o: [
          'Java needs one class per method',
          'Each ability is on or off, so 3 abilities give 2³ = 8 combinations, one subclass each',
          'Interfaces always double the number of classes',
          'Every subclass must also have an abstract parent'
        ],
        a: 1,
        why: 'With is-a, every combination of abilities becomes its own subclass: 2 × 2 × 2 = 8. With has-a, 2 + 2 + 2 small parts cover them all.'
      },
      {
        q: 'Why was <code>swim()</code> copy-pasted into <code>FlySwimDuck</code>?',
        o: [
          'A Java class can extend only one superclass, so it could not inherit from both FlyingDuck and SwimmingDuck',
          'Private methods are never inherited',
          'swim() was declared final',
          'The compiler copies methods into every subclass automatically'
        ],
        a: 0,
        why: 'Java has single inheritance for classes. FlySwimDuck extends FlyingDuck, so the swimming code had to be duplicated.'
      },
      {
        q: 'What does <code>d.setFly(new NoFly())</code> show?',
        o: [
          'A new Duck object is created',
          'The Duck class is recompiled with a new method',
          'NoFly becomes the superclass of Duck',
          'The same object changes behaviour at runtime by swapping the part it holds'
        ],
        a: 3,
        why: 'The Duck keeps a FlyBehavior field. Replacing that part changes what d.fly() does, with no new class and no new object.'
      },
      {
        q: 'When <code>d.fly()</code> runs, what does the Duck actually do?',
        o: [
          'It runs code inherited from a FlyingDuck parent',
          'It checks its type with instanceof first',
          'It delegates: it calls fly() on the FlyBehavior part it holds',
          'It throws if no subclass overrides fly()'
        ],
        a: 2,
        why: 'Composition means delegation: void fly() { flyer.fly(); }. The duck forwards the call to whichever part is plugged in.'
      }
    ],
    tryit: {
      task: 'Give <code>Duck</code> a third ability, quacking, using composition. Write a <code>QuackBehavior</code> interface with two parts, <code>Loud</code> and <code>Mute</code>, add a field and a <code>quack()</code> method to Duck, and create a duck that flies with Wings and is Mute.',
      hint: 'Follow the FlyBehavior pattern: an interface with one method, small classes that implement it, a private field in Duck, and a method that delegates.',
      solution: [
        'interface QuackBehavior { void quack(); }',
        'class Loud implements QuackBehavior {',
        '    public void quack() {',
        '        System.out.println("QUACK!");',
        '    }',
        '}',
        'class Mute implements QuackBehavior {',
        '    public void quack() { }',
        '}',
        'class Duck {',
        '    private FlyBehavior flyer;',
        '    private QuackBehavior quacker;',
        '    Duck(FlyBehavior f, QuackBehavior q) {',
        '        flyer = f; quacker = q;',
        '    }',
        '    void fly()   { flyer.fly(); }',
        '    void quack() { quacker.quack(); }',
        '}',
        'Duck d = new Duck(new Wings(), new Mute());',
        'd.quack();   // prints nothing'
      ].join('\n'),
      lang: 'java'
    }
  },
  'generics': {
    quiz: [
      {
        q: 'What is <code>T</code> in <code>class Box&lt;T&gt;</code>?',
        o: [
          'A class named T that must exist',
          'A variable that holds the box’s item',
          'A type parameter: a placeholder filled in when the box is used, such as Box&lt;String&gt;',
          'A shortcut for Object that turns off type checks'
        ],
        a: 2,
        why: 'T stands for “some type, chosen by the user”. Box&lt;String&gt; binds T to String for that box.'
      },
      {
        q: 'What happens with <code>b.put(42)</code> when <code>b</code> is a <code>Box&lt;String&gt;</code>?',
        o: [
          'It stores 42 and fails later with ClassCastException',
          'It converts 42 to "42" automatically',
          'It works because of autoboxing',
          'It does not compile: int is not compatible with String'
        ],
        a: 3,
        why: 'Generics move the check to compile time. javac rejects the call, so the bug never reaches runtime.'
      },
      {
        q: 'Why does <code>String s = b.get();</code> need no cast?',
        o: [
          'Because get() returns T, and T is String for this box, so the compiler knows the type',
          'Because Java casts every return value automatically',
          'Because String is final',
          'Because get() returns Object and Object can hold anything'
        ],
        a: 0,
        why: 'With T bound to String, get() is typed as returning String. Before generics you had to cast from Object and hope.'
      },
      {
        q: 'Why is <code>b.getClass() == c.getClass()</code> <b>true</b> for a Box&lt;String&gt; and a Box&lt;Integer&gt;?',
        o: [
          'Because both boxes are empty',
          'Because of type erasure: at runtime there is only one Box class and T becomes Object',
          'Because String and Integer share a parent class',
          'Because == compares the items inside'
        ],
        a: 1,
        why: 'Java checks type arguments at compile time and then erases them. The JVM runs a single Box class for every T.'
      }
    ],
    tryit: {
      task: 'Write a generic class <code>Pair&lt;A, B&gt;</code> that holds two values of possibly different types, with getters <code>first()</code> and <code>second()</code>. Create a <code>Pair&lt;String, Integer&gt;</code> for ("Asha", 21) and read both values without any cast.',
      hint: 'Declare two type parameters in the class header: <code>class Pair&lt;A, B&gt;</code>. Fields, constructor parameters and getters use A and B.',
      solution: [
        'class Pair<A, B> {',
        '    private final A first;',
        '    private final B second;',
        '    Pair(A a, B b) {',
        '        first = a; second = b;',
        '    }',
        '    A first()  { return first; }',
        '    B second() { return second; }',
        '}',
        '',
        'Pair<String, Integer> p =',
        '        new Pair<>("Asha", 21);',
        'String name = p.first();   // no cast',
        'int age = p.second();      // unboxed',
        '// p = new Pair<>(21, "Asha");',
        '// ✗ compile error: wrong types'
      ].join('\n'),
      lang: 'java'
    }
  },
  'dependency-inversion': {
    quiz: [
      {
        q: 'What was wrong with <code>private EmailSender email = new EmailSender();</code> inside Notifier?',
        o: [
          'Fields cannot be created with new',
          'EmailSender is too slow',
          'It is a private field, so nobody can call alert()',
          'The high-level Notifier is tied to one concrete sender: adding SMS means editing it, and tests cannot swap in a fake'
        ],
        a: 3,
        why: 'Creating the detail inside the class is tight coupling. Notifier cannot change or be tested without changing its own code.'
      },
      {
        q: 'After the change, what does <code>Notifier</code> depend on?',
        o: [
          'Both EmailSender and SmsSender',
          'Nothing at all',
          'Only the MessageSender interface',
          'Only the main() method'
        ],
        a: 2,
        why: 'Its field has the interface type. Any class that implements MessageSender can be plugged in.'
      },
      {
        q: 'How does the concrete sender get into Notifier?',
        o: [
          'Notifier reads it from a global variable',
          'It is passed in through the constructor (constructor injection)',
          'Notifier extends EmailSender',
          'The interface creates it automatically'
        ],
        a: 1,
        why: 'new Notifier(new SmsSender()) hands the detail in from outside. The caller decides; Notifier just uses it.'
      },
      {
        q: 'In what sense is the dependency “inverted”?',
        o: [
          'The low-level senders now depend on (implement) an abstraction owned by the high-level side, instead of the high-level code depending on them',
          'The classes are compiled in reverse order',
          'Notifier now calls send() before alert()',
          'The interface extends the concrete classes'
        ],
        a: 0,
        why: 'Before, the arrow pointed from Notifier down to EmailSender. Now both point at MessageSender, so the details depend on the abstraction.'
      }
    ],
    tryit: {
      task: 'Add a <code>FakeSender</code> for tests. It implements <code>MessageSender</code> and stores every message in a list instead of sending it. Then show that <code>new Notifier(fake).alert("hi")</code> leaves exactly one message, "hi", in the list.',
      hint: 'FakeSender keeps a <code>List&lt;String&gt; sent</code> and adds to it in <code>send()</code>. Notifier itself does not change at all.',
      solution: [
        'class FakeSender implements MessageSender {',
        '    final List<String> sent =',
        '            new ArrayList<>();',
        '    public void send(String m) {',
        '        sent.add(m);',
        '    }',
        '}',
        '',
        'FakeSender fake = new FakeSender();',
        'new Notifier(fake).alert("hi");',
        'System.out.println(fake.sent);',
        '// [hi]  (nothing was e-mailed)'
      ].join('\n'),
      lang: 'java'
    }
  }
});
