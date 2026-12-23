/* OOP track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'class-object': {
    quiz: [
      { q: 'In the lesson, what does <code>new Car()</code> do?',
        o: ['It copies the class Car into a new file',
          'It builds a new object from the Car blueprint, with its own color and speed',
          'It resets every existing Car object to its default values',
          'It renames the class to the variable name'],
        a: 1, why: '<code>new</code> creates an object (an instance) from the class. Each object gets its own copy of the instance fields.' },
      { q: 'Objects <code>a</code> and <code>b</code> both start with speed 0. After <code>a.drive()</code>, what is <code>b.speed</code>?',
        o: ['10, because both come from the same class', '20', 'It depends on b.color', '0, because b is a separate object'],
        a: 3, why: '<code>drive()</code> changes only the object it is called on. Object b keeps its own state, so its speed stays 0.' },
      { q: 'What does <code>class Car { String color; int speed; ... }</code> create on its own?',
        o: ['No car yet: it only describes the fields and methods every Car will have',
          'One Car object named Car',
          'Two Car objects, one per field',
          'A Car object with color null and speed 0 that all variables share'],
        a: 0, why: 'A class is a blueprint. Objects appear only when the program calls <code>new</code>.' },
      { q: 'After the lesson’s code runs (<code>a = new Car()</code>, <code>b = new Car()</code>), how many Car objects exist?',
        o: ['One', 'None', 'Two', 'Three: the class counts as one'],
        a: 2, why: 'Each <code>new Car()</code> builds one object, so there are two independent objects.' }
    ],
    tryit: {
      task: 'Write a class <code>Counter</code> with an <code>int count</code> field and a method <code>inc()</code> that adds 1. Create two counters, call <code>inc()</code> twice on the first and once on the second, then print both counts. You should see <code>2</code> and <code>1</code>.',
      hint: 'Each <code>new Counter()</code> is a separate object, so each has its own <code>count</code> starting at 0.',
      solution: [
        'class Counter {',
        '    int count;',
        '    void inc() { count += 1; }',
        '}',
        '',
        'Counter x = new Counter();',
        'Counter y = new Counter();',
        'x.inc();',
        'x.inc();',
        'y.inc();',
        'System.out.println(x.count);  // 2',
        'System.out.println(y.count);  // 1'
      ].join('\n'),
      lang: 'java'
    }
  },

  'constructor': {
    quiz: [
      { q: 'When does the <code>Student</code> constructor run?',
        o: ['When the program starts, once for the whole class',
          'Only when you call it by name, like <code>s.Student()</code>',
          'Automatically, each time <code>new Student(...)</code> creates an object',
          'When the object is deleted'],
        a: 2, why: 'A constructor runs once per object, right after <code>new</code> reserves the memory.' },
      { q: 'In the lesson, what value does <code>age</code> hold <b>before</b> the constructor body runs?',
        o: ['0, the default value for an int field', '21', 'null', 'It has no value, so reading it is an error'],
        a: 0, why: 'Fields start with default values (0, false, null). The constructor body then replaces them, here with 21.' },
      { q: 'What is stored in the variable <code>s</code> after <code>Student s = new Student("Asha", 21)</code>?',
        o: ['A copy of the name and age', 'The constructor itself', 'The class Student', 'A reference that points to the new object on the heap'],
        a: 3, why: 'Variables of class type hold references. The object itself lives on the heap.' },
      { q: 'Which line is a real constructor for <code>Student</code>?',
        o: ['<code>void Student(String n, int a) { ... }</code>',
          '<code>Student(String n, int a) { ... }</code>',
          '<code>static Student(String n, int a) { ... }</code>',
          '<code>int Student(String n, int a) { ... }</code>'],
        a: 1, why: 'A constructor has the class name and <b>no</b> return type. Adding <code>void</code> turns it into an ordinary method.' }
    ],
    tryit: {
      task: 'Give <code>Student</code> two constructors. <code>Student(String n, int a)</code> throws <code>IllegalArgumentException</code> when the age is negative. <code>Student(String n)</code> reuses the first one with a default age of 18. Create <code>new Student("Ken")</code> and print its age.',
      hint: 'Call the other constructor with <code>this(n, 18);</code> as the first statement of <code>Student(String n)</code>.',
      solution: [
        'class Student {',
        '    String name;',
        '    int age;',
        '',
        '    Student(String n, int a) {',
        '        if (a < 0)',
        '            throw new IllegalArgumentException(',
        '                "age must be 0 or more");',
        '        name = n;',
        '        age = a;',
        '    }',
        '',
        '    Student(String n) {',
        '        this(n, 18);   // reuse the main constructor',
        '    }',
        '}',
        '',
        'Student k = new Student("Ken");',
        'System.out.println(k.age);   // 18'
      ].join('\n'),
      lang: 'java'
    }
  },

  'encapsulation': {
    quiz: [
      { q: 'Why does <code>acc.balance = -500;</code> fail?',
        o: ['<code>balance</code> is private, so code outside the class cannot touch it: compile error',
          'Negative numbers are not allowed in a double',
          'It works, but prints a warning',
          'Fields can only be changed inside a constructor'],
        a: 0, why: '<code>private</code> makes the field visible only inside <code>BankAccount</code>. The compiler rejects the access.' },
      { q: 'Using the lesson’s <code>deposit()</code>, what happens on <code>acc.deposit(-20)</code>?',
        o: ['The balance drops by 20',
          'The program crashes with an exception',
          'Nothing: the <code>if (amt &gt; 0)</code> check rejects it and the balance stays the same',
          'The balance becomes −20'],
        a: 2, why: 'The public method guards the data. Only positive amounts get through.' },
      { q: 'The balance starts at 100. After <code>acc.deposit(50)</code>, what does <code>acc.getBalance()</code> return?',
        o: ['100', '150', '50', '−500'],
        a: 1, why: '50 &gt; 0 passes the check, so balance becomes 100 + 50 = 150.' },
      { q: 'What is the main benefit of encapsulation?',
        o: ['The program runs faster',
          'You never need getters',
          'Every field becomes read-only',
          'The class enforces its own rules in one place, so its data cannot be put into a bad state'],
        a: 3, why: 'All changes go through methods the class controls, so its rules (like “no negative deposits”) always apply.' }
    ],
    tryit: {
      task: 'Add <code>boolean withdraw(double amt)</code> to <code>BankAccount</code>. It succeeds only when <code>0 &lt; amt &lt;= balance</code>, and returns whether it worked. Starting from 100, try <code>withdraw(30)</code>, then <code>withdraw(500)</code>, then print the balance.',
      hint: 'Check the rule first and <code>return false</code> early. Only change <code>balance</code> when the rule passes.',
      solution: [
        'class BankAccount {',
        '    private double balance = 100;',
        '',
        '    public boolean withdraw(double amt) {',
        '        if (amt <= 0 || amt > balance)',
        '            return false;',
        '        balance -= amt;',
        '        return true;',
        '    }',
        '    public double getBalance() { return balance; }',
        '}',
        '',
        'BankAccount acc = new BankAccount();',
        'System.out.println(acc.withdraw(30));   // true',
        'System.out.println(acc.withdraw(500));  // false',
        'System.out.println(acc.getBalance());   // 70.0'
      ].join('\n'),
      lang: 'java'
    }
  },

  'abstraction': {
    quiz: [
      { q: 'What does code outside <code>CoffeeMachine</code> need to know to get a coffee?',
        o: ['The order of boilWater, grindBeans and brew',
          'How the heater and pump work',
          'The names of the private methods',
          'Only that <code>makeCoffee()</code> exists'],
        a: 3, why: 'Abstraction shows <b>what</b> the machine does through one simple method and hides <b>how</b>.' },
      { q: 'Why are <code>boilWater()</code>, <code>grindBeans()</code> and <code>brew()</code> private?',
        o: ['Private methods run faster',
          'So callers cannot depend on the inner steps, and the class can change them freely',
          'Java requires helper methods to be private',
          'So they can be called before the object is created'],
        a: 1, why: 'Hiding the steps keeps callers simple and lets the class change its internals without breaking anyone.' },
      { q: 'The machine gets a new heater, so <code>boilWater()</code> is rewritten. Which caller code must change?',
        o: ['None: callers only use <code>makeCoffee()</code>',
          'Every line that calls <code>makeCoffee()</code>',
          'Only code that runs in the morning',
          'All classes in the same package'],
        a: 0, why: 'The public method stays the same, so changes behind it do not reach the callers.' },
      { q: 'How does abstraction differ from encapsulation?',
        o: ['They are two names for the same thing',
          'Abstraction is only for interfaces; encapsulation is only for classes',
          'Abstraction hides complexity behind a simple interface; encapsulation protects data behind controlled access',
          'Encapsulation hides methods; abstraction hides fields'],
        a: 2, why: 'They work together: abstraction is about a simple “what”, encapsulation is about guarding state.' }
    ],
    tryit: {
      task: 'Write a class <code>Car</code> with one public method <code>start()</code>. It calls three private steps, <code>checkFuel()</code>, <code>ignite()</code> and <code>warmUp()</code>, which each print a line. From outside, call only <code>start()</code>.',
      hint: 'Make the three steps <code>private void</code> methods and call them in order inside <code>start()</code>.',
      solution: [
        'class Car {',
        '    public void start() {',
        '        checkFuel();',
        '        ignite();',
        '        warmUp();',
        '    }',
        '    private void checkFuel() { System.out.println("fuel ok"); }',
        '    private void ignite()    { System.out.println("engine on"); }',
        '    private void warmUp()    { System.out.println("ready"); }',
        '}',
        '',
        'new Car().start();',
        '// new Car().ignite();  // compile error: private'
      ].join('\n'),
      lang: 'java'
    }
  },

  'inheritance': {
    quiz: [
      { q: 'Where does the code for <code>d.eat()</code> live?',
        o: ['In Dog, copied there by the compiler',
          'In Animal: Dog inherits it',
          'In main()',
          'In Cat'],
        a: 1, why: 'Dog never writes <code>eat()</code>. The call finds the method in the parent class Animal.' },
      { q: 'Can a <code>Cat</code> object call <code>bark()</code>?',
        o: ['Yes, all children share each other’s methods',
          'Yes, but only after a Dog has been created',
          'Only if Cat is declared after Dog',
          'No: <code>bark()</code> belongs only to Dog'],
        a: 3, why: 'Children inherit from the parent, not from their siblings.' },
      { q: 'What relationship does <code>class Dog extends Animal</code> express?',
        o: ['Dog has an Animal inside it', 'Dog and Animal are unrelated', 'A Dog <b>is an</b> Animal', 'Animal is a kind of Dog'],
        a: 2, why: '<code>extends</code> models is-a: anywhere an Animal is expected, a Dog can be used.' },
      { q: 'How many classes can a Java class <code>extend</code> directly?',
        o: ['One', 'Two', 'As many as you like', 'None; only interfaces can be extended'],
        a: 0, why: 'Java has single inheritance for classes. Use interfaces (or composition) to combine several abilities.' }
    ],
    tryit: {
      task: 'Add <code>class Bird extends Animal</code> with its own <code>fly()</code> method. Create a Bird and call both <code>eat()</code> (inherited) and <code>fly()</code> (its own). Then override <code>sleep()</code> in Bird to print “sleeps on a branch”.',
      hint: 'Write the method with the same signature in Bird to override it. <code>@Override</code> asks the compiler to check that it really overrides.',
      solution: [
        'class Animal {',
        '    void eat()   { System.out.println("eats"); }',
        '    void sleep() { System.out.println("sleeps"); }',
        '}',
        'class Bird extends Animal {',
        '    void fly() { System.out.println("flies"); }',
        '    @Override',
        '    void sleep() { System.out.println("sleeps on a branch"); }',
        '}',
        '',
        'Bird b = new Bird();',
        'b.eat();    // eats (inherited)',
        'b.fly();    // flies (own)',
        'b.sleep();  // sleeps on a branch (overridden)'
      ].join('\n'),
      lang: 'java'
    }
  },

  'polymorphism': {
    quiz: [
      { q: 'The array is declared <code>Shape[]</code>. Which <code>draw()</code> runs for the second element?',
        o: ['<code>Shape.draw()</code>, because the variable type is Shape',
          'None, it is a compile error',
          '<code>Square.draw()</code>, because the object is really a Square',
          'All three draw methods, one after another'],
        a: 2, why: 'With overriding, Java picks the method of the actual object, not of the variable type.' },
      { q: 'When is the choice of which <code>draw()</code> to run made?',
        o: ['At runtime, from the real class of the object', 'At compile time, from the variable type', 'When the class is written', 'When the array is created'],
        a: 0, why: 'This is dynamic dispatch: the JVM looks at the object at the moment of the call.' },
      { q: 'You add <code>class Hexagon extends Shape</code> with its own <code>draw()</code>. What must change in the loop?',
        o: ['Add an <code>if (s instanceof Hexagon)</code> branch',
          'Nothing: <code>s.draw()</code> already works for the new shape',
          'Change the array type to <code>Hexagon[]</code>',
          'Rename draw() to drawHexagon()'],
        a: 1, why: 'The caller depends only on Shape. New subclasses plug in without changing it.' },
      { q: 'What is needed for a subclass method to <b>override</b> a parent method?',
        o: ['A different name', 'A different number of parameters', 'The <code>static</code> keyword', 'The same name and parameter list as the parent method'],
        a: 3, why: 'Same signature replaces the parent’s version for that subclass. A different parameter list would be an overload instead.' }
    ],
    tryit: {
      task: 'Give <code>Shape</code> a method <code>double area()</code>. Write <code>Circle(double r)</code> and <code>Sq(double side)</code> that override it. Put a circle of radius 1 and a square of side 2 in a <code>Shape[]</code> and add up the areas in one loop.',
      hint: 'Make <code>Shape</code> an abstract class (or an interface) so every subclass must provide <code>area()</code>. The loop only calls <code>s.area()</code>.',
      solution: [
        'abstract class Shape { abstract double area(); }',
        '',
        'class Circle extends Shape {',
        '    double r;',
        '    Circle(double r) { this.r = r; }',
        '    double area() { return Math.PI * r * r; }',
        '}',
        'class Sq extends Shape {',
        '    double side;',
        '    Sq(double side) { this.side = side; }',
        '    double area() { return side * side; }',
        '}',
        '',
        'Shape[] list = { new Circle(1), new Sq(2) };',
        'double total = 0;',
        'for (Shape s : list) total += s.area();',
        'System.out.println(total);   // 7.14159...'
      ].join('\n'),
      lang: 'java'
    }
  },

  'overloading': {
    quiz: [
      { q: 'Which method does <code>calc.add(2, 3)</code> call?',
        o: ['<code>add(int, int)</code>', '<code>add(double, double)</code>', '<code>add(int, int, int)</code> with c = 0', 'It is ambiguous, so it does not compile'],
        a: 0, why: 'Two int arguments match <code>add(int, int)</code> exactly, so it wins.' },
      { q: 'When is the overload chosen?',
        o: ['At runtime, from the object type',
          'Randomly, the first time it is called',
          'By the order the methods appear in the file',
          'At compile time, from the number and types of the arguments'],
        a: 3, why: 'Overloading is resolved by the compiler. Overriding (polymorphism) is resolved at runtime.' },
      { q: 'Which pair of methods can <b>not</b> live in the same class?',
        o: ['<code>int add(int a, int b)</code> and <code>int add(int a, int b, int c)</code>',
          '<code>int add(int a, int b)</code> and <code>double add(double a, double b)</code>',
          '<code>int add(int a, int b)</code> and <code>double add(int a, int b)</code>',
          '<code>void log(String s)</code> and <code>void log(int n)</code>'],
        a: 2, why: 'The return type is not part of the signature. Two methods that differ only in return type clash.' },
      { q: 'What does <code>calc.add(1, 2, 3)</code> return in the lesson?',
        o: ['3', '6', '6.0', 'A compile error'],
        a: 1, why: 'Three int arguments select <code>add(int, int, int)</code>, which returns the int 6.' }
    ],
    tryit: {
      task: 'Write three overloads of <code>describe</code>: <code>describe(int n)</code> prints “number n”, <code>describe(String s)</code> prints “text s”, and <code>describe(int w, int h)</code> prints “size w x h”. Call each one.',
      hint: 'Same name, different parameter lists. The compiler picks the version from the arguments you pass.',
      solution: [
        'class Printer {',
        '    void describe(int n)    { System.out.println("number " + n); }',
        '    void describe(String s) { System.out.println("text " + s); }',
        '    void describe(int w, int h) {',
        '        System.out.println("size " + w + " x " + h);',
        '    }',
        '}',
        '',
        'Printer p = new Printer();',
        'p.describe(7);        // number 7',
        'p.describe("hi");     // text hi',
        'p.describe(3, 4);     // size 3 x 4'
      ].join('\n'),
      lang: 'java'
    }
  },

  'interface': {
    quiz: [
      { q: 'What must <code>Bird</code> do to compile as <code>implements Flyable</code>?',
        o: ['Extend a class called Flyable', 'Have a field called fly', 'Call <code>super.fly()</code>', 'Provide a public <code>void fly()</code> method'],
        a: 3, why: 'An interface is a contract. A class that implements it must supply every abstract method it declares.' },
      { q: 'What do <code>Bird</code> and <code>Plane</code> share in the lesson?',
        o: ['A common parent class', 'The same fields', 'The same interface, so both can be used as a Flyable', 'The same fly() code'],
        a: 2, why: 'They are unrelated classes with different code, but both keep the Flyable contract.' },
      { q: 'Does <code>Flyable f = new Flyable();</code> compile?',
        o: ['No: you cannot create an object from an interface', 'Yes, it creates an empty flyer', 'Yes, but fly() does nothing', 'Only inside the Bird class'],
        a: 0, why: 'An interface has no constructor. You create an object of a class that implements it.' },
      { q: 'How many interfaces can one Java class implement?',
        o: ['Only one', 'As many as it needs', 'Two at most', 'None if it already extends a class'],
        a: 1, why: 'A class extends at most one class but can implement many interfaces, e.g. <code>class Duck implements Flyable, Swimmable</code>.' }
    ],
    tryit: {
      task: 'Add an interface <code>Swimmable</code> with <code>void swim()</code>. Write <code>class Duck implements Flyable, Swimmable</code>. Then write <code>static void launch(Flyable f)</code> and pass it a Duck and a Plane.',
      hint: 'A Duck can be passed wherever a Flyable is expected because it implements Flyable.',
      solution: [
        'interface Flyable   { void fly(); }',
        'interface Swimmable { void swim(); }',
        '',
        'class Duck implements Flyable, Swimmable {',
        '    public void fly()  { System.out.println("duck flies"); }',
        '    public void swim() { System.out.println("duck swims"); }',
        '}',
        'class Plane implements Flyable {',
        '    public void fly()  { System.out.println("plane flies"); }',
        '}',
        '',
        'static void launch(Flyable f) { f.fly(); }',
        '',
        'launch(new Duck());   // duck flies',
        'launch(new Plane());  // plane flies'
      ].join('\n'),
      lang: 'java'
    }
  }
});
