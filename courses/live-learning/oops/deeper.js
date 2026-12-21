/* OOP track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'class-object': {
    facts: [
      ['Class', 'A type definition: fields (state) + methods (behaviour). Loaded once by the JVM.'],
      ['Object', 'An instance created with <code>new</code>; lives on the heap with its own copy of instance fields.'],
      ['Variables', 'A variable of class type holds a <b>reference</b>, not the object itself.'],
      ['static', '<code>static</code> members belong to the class and are shared by all instances.']
    ],
    pitfalls: [
      'Comparing objects with <code>==</code> checks identity (same reference); use <code>equals()</code> for value equality.',
      'Assigning <code>b = a</code> copies the reference, so both names point at the same object.',
      'Making fields <code>static</code> by accident turns per-object state into shared state.'
    ],
    uses: [
      'Domain models: <code>User</code>, <code>Order</code>, <code>Invoice</code> classes with many instances.',
      'UI frameworks: every button or window is an object of a widget class.',
      'Game entities: one <code>Enemy</code> class, hundreds of independent enemy objects.'
    ],
    interview: [
      { q: 'What is the difference between a class and an object?', a: 'A class is a blueprint that defines state and behaviour; an object is a concrete instance of it in memory with its own field values.' },
      { q: 'Where are objects and references stored in Java?', a: 'Objects live on the heap; local variables holding references live in the method’s stack frame. Escape analysis may optimise some allocations, but conceptually objects are heap-allocated.' },
      { q: 'What does <code>==</code> compare for objects?', a: 'Reference identity: whether both operands point to the same object. Value comparison requires overriding <code>equals()</code> (and <code>hashCode()</code>).' }
    ]
  },

  'constructor': {
    facts: [
      ['Name / return', 'Same name as the class and <b>no</b> return type, not even <code>void</code>.'],
      ['Default ctor', 'The compiler adds a no-arg constructor only if you declare <b>none</b>.'],
      ['Chaining', '<code>this(...)</code> calls another constructor; <code>super(...)</code> calls the parent’s. Either must be the first statement.'],
      ['Order', 'Fields get defaults (0, null, false), then <code>super(...)</code>, field initialisers and the constructor body run in that order.']
    ],
    pitfalls: [
      'Declaring any constructor removes the implicit no-arg one, which breaks <code>new Student()</code> calls.',
      'Calling overridable methods from a constructor can run subclass code before the subclass is initialised.',
      'Writing <code>void Student()</code> creates an ordinary method, not a constructor.'
    ],
    uses: [
      'Enforcing invariants: reject invalid arguments so an object is never half-built.',
      'Dependency injection: frameworks like Spring pass collaborators through constructors.',
      'Immutable value objects: set <code>final</code> fields once in the constructor.'
    ],
    interview: [
      { q: 'Can a constructor be private?', a: 'Yes. It prevents outside instantiation and is used for singletons, static factory methods and utility classes.' },
      { q: 'Are constructors inherited?', a: 'No. A subclass must declare its own; it can invoke a parent constructor with <code>super(...)</code>, and the compiler inserts <code>super()</code> if you don’t.' },
      { q: 'What is constructor overloading?', a: 'Declaring several constructors with different parameter lists; they often delegate to one another with <code>this(...)</code> to avoid duplication.' }
    ]
  },

  'encapsulation': {
    facts: [
      ['Mechanism', 'Access modifiers: <code>private</code> &lt; package-private &lt; <code>protected</code> &lt; <code>public</code>.'],
      ['Goal', 'Protect <b>invariants</b>: only the class’s own methods can change its state.'],
      ['Benefit', 'Internal representation can change without breaking callers.'],
      ['Related', 'Information hiding; immutability (<code>final</code> fields, no setters).']
    ],
    pitfalls: [
      'Generating a public getter and setter for every field gives the look of encapsulation with none of the protection.',
      'Returning a reference to an internal mutable list lets callers modify it; return a copy or an unmodifiable view.',
      'Validating in some setters but not in the constructor leaves a back door for invalid state.'
    ],
    uses: [
      'Bank accounts and wallets: balance changes only through validated deposit/withdraw methods.',
      'Java collections: <code>ArrayList</code> hides its backing array and resize logic.',
      'Thread-safe classes: private state guarded by synchronized methods.'
    ],
    interview: [
      { q: 'How is encapsulation different from abstraction?', a: 'Encapsulation hides and protects an object’s <b>data</b> behind methods; abstraction hides <b>implementation complexity</b> behind a simple interface. Encapsulation is one way to achieve abstraction.' },
      { q: 'Why not just make fields public?', a: 'Public fields let any code put the object into an invalid state and lock you into that representation forever. Methods let you validate, log, or change the internals later.' }
    ]
  },

  'abstraction': {
    facts: [
      ['Idea', 'Expose <b>what</b> an object does; hide <b>how</b> it does it.'],
      ['Java tools', '<code>abstract</code> classes, interfaces, and private helper methods.'],
      ['abstract class', 'Cannot be instantiated; may mix abstract and concrete methods and hold state.'],
      ['Related', 'Encapsulation, interfaces, the Facade pattern.']
    ],
    pitfalls: [
      'Leaky abstractions: callers that must know internal steps (e.g. call <code>boilWater()</code> first) aren’t really abstracted.',
      'Over-abstracting: layers of interfaces with a single implementation add indirection without value.',
      'Exposing implementation types in the public API (e.g. returning <code>ArrayList</code> instead of <code>List</code>).'
    ],
    uses: [
      'JDBC: <code>Connection</code> hides each database vendor’s network protocol.',
      '<code>List</code> / <code>Map</code> interfaces hide whether data is an array, a tree or a hash table.',
      'Cloud SDKs: <code>s3.putObject()</code> hides HTTP, signing and retries.'
    ],
    interview: [
      { q: 'Abstract class vs interface?', a: 'An abstract class can hold state and constructors, and a class can extend only one. Interfaces define a contract with no instance state, and a class can implement many; since Java 8 they can have <code>default</code> methods.' },
      { q: 'Can an abstract class have a constructor?', a: 'Yes. It can’t be instantiated directly, but its constructor runs when a subclass is created, via <code>super(...)</code>.' }
    ]
  },

  'inheritance': {
    facts: [
      ['Keyword', '<code>class Dog extends Animal</code>: Dog <b>is an</b> Animal.'],
      ['Single', 'A Java class extends exactly one class (implicitly <code>Object</code>); multiple inheritance only via interfaces.'],
      ['Not inherited', 'Constructors; <code>private</code> members are not accessible in the subclass.'],
      ['Stop it', '<code>final</code> class cannot be extended; <code>final</code> method cannot be overridden.']
    ],
    pitfalls: [
      'Using inheritance just to reuse code when there is no true is-a relationship; prefer composition.',
      'Fragile base class: a change in the parent silently breaks subclasses.',
      'Deep hierarchies (5+ levels) make behaviour hard to trace.'
    ],
    uses: [
      'Framework extension points: <code>extends HttpServlet</code>, <code>extends Exception</code>.',
      'Template Method pattern: parent fixes the algorithm, children fill in steps.',
      'Java’s exception hierarchy: <code>IOException extends Exception</code>.'
    ],
    interview: [
      { q: 'Why doesn’t Java support multiple class inheritance?', a: 'To avoid the diamond problem, where two parents provide conflicting implementations or state. Interfaces allow multiple types; conflicting <code>default</code> methods must be resolved explicitly.' },
      { q: 'What does <code>super</code> do?', a: 'It refers to the parent: <code>super.method()</code> calls the parent’s version of an overridden method, and <code>super(...)</code> calls a parent constructor.' }
    ]
  },

  'polymorphism': {
    facts: [
      ['Kind', 'Runtime (subtype) polymorphism via method <b>overriding</b>.'],
      ['Dispatch', 'The JVM picks the method by the object’s <b>actual class</b>, not the variable’s declared type (dynamic dispatch).'],
      ['Not polymorphic', '<code>static</code>, <code>private</code> and <code>final</code> methods, and fields, are bound by declared type.'],
      ['Annotation', '<code>@Override</code> makes the compiler verify you really override.']
    ],
    pitfalls: [
      'Typo in the signature (e.g. <code>Draw()</code>) creates a new method instead of overriding; use <code>@Override</code>.',
      'A static method with the same signature <b>hides</b> rather than overrides, so it won’t dispatch dynamically.',
      'Long <code>if (s instanceof Circle)</code> chains defeat polymorphism; move the behaviour into the classes.'
    ],
    uses: [
      'Rendering engines: <code>for (Shape s : scene) s.draw()</code>.',
      'Payment processing: <code>PaymentMethod.pay()</code> for cards, wallets, bank transfers.',
      'Plugins and strategies: callers code against a base type, new subclasses drop in.'
    ],
    interview: [
      { q: 'Overriding vs overloading?', a: 'Overriding redefines an inherited method with the same signature and is resolved at <b>runtime</b>; overloading declares methods with the same name but different parameters and is resolved at <b>compile time</b>.' },
      { q: 'Can you override a static method?', a: 'No. A static method with the same signature in a subclass hides the parent’s; which one runs depends on the declared type, not the object.' },
      { q: 'How does the JVM implement dynamic dispatch?', a: 'Typically through a per-class virtual method table: the call looks up the method slot in the actual object’s class at runtime.' }
    ]
  },

  'overloading': {
    facts: [
      ['Rule', 'Same name, different parameter list (number, types or order).'],
      ['Not enough', 'Changing only the return type is a compile error.'],
      ['Resolution', 'At <b>compile time</b>: exact match first, then widening, then boxing, then varargs.'],
      ['Related', 'Static (early) binding vs overriding’s dynamic binding.']
    ],
    pitfalls: [
      '<code>add(2, 3.0)</code> widens the int and picks <code>add(double, double)</code>, which may surprise.',
      'Overloads that differ only in boxing (<code>int</code> vs <code>Integer</code>) or with <code>null</code> arguments can be ambiguous.',
      'Overload choice uses the <b>declared</b> type: <code>Object o = "x"; f(o)</code> calls <code>f(Object)</code>, not <code>f(String)</code>.'
    ],
    uses: [
      '<code>System.out.println</code> has overloads for every primitive, <code>String</code> and <code>Object</code>.',
      '<code>Math.max(int,int)</code>, <code>Math.max(double,double)</code>, …',
      'Constructor overloading for optional parameters: <code>new Thread()</code>, <code>new Thread(runnable)</code>.'
    ],
    interview: [
      { q: 'Can you overload by return type alone?', a: 'No. The compiler selects overloads from the arguments at the call site, so two methods differing only in return type would be ambiguous.' },
      { q: 'Is overloading polymorphism?', a: 'It is often called compile-time (ad-hoc) polymorphism, because the compiler picks the method from argument types before the program runs.' }
    ]
  },

  'interface': {
    facts: [
      ['Contract', 'Declares methods a class promises to provide; a class can implement <b>many</b> interfaces.'],
      ['Members', 'Methods are <code>public abstract</code> by default; fields are <code>public static final</code> constants.'],
      ['Java 8+', '<code>default</code> and <code>static</code> methods; Java 9+ allows <code>private</code> helper methods.'],
      ['Functional', 'One abstract method → usable as a lambda (e.g. <code>Runnable</code>, <code>Comparator</code>).']
    ],
    pitfalls: [
      'Forgetting <code>public</code> on the implementing method: it can’t reduce visibility, so it won’t compile.',
      'Fat interfaces force implementers to stub methods they don’t need (violates Interface Segregation).',
      'Adding an abstract method to a published interface breaks every implementer; add a <code>default</code> instead.'
    ],
    uses: [
      '<code>Comparable</code> / <code>Comparator</code> let any type be sorted.',
      '<code>List</code>, <code>Map</code>, <code>Runnable</code>: the JDK is built on interfaces.',
      'Ports in hexagonal architecture: repositories and gateways defined as interfaces.'
    ],
    interview: [
      { q: 'Why code to an interface rather than a class?', a: 'Callers depend only on the contract, so implementations can be swapped (for testing, performance or new features) without changing caller code.' },
      { q: 'What happens if two interfaces provide the same default method?', a: 'The implementing class gets a compile error unless it overrides the method; it can delegate with <code>A.super.method()</code>.' }
    ]
  },

  'composition': {
    facts: [
      ['Relationship', 'Composition is <b>has-a</b>; inheritance is <b>is-a</b>.'],
      ['Class count', 'n independent abilities as subclasses → up to 2<sup>n</sup> classes; as parts → just the parts.'],
      ['Flexibility', 'Parts can be swapped at <b>runtime</b>; a superclass is fixed at compile time.'],
      ['Patterns', 'Strategy, Decorator and Delegation are all built on composition.']
    ],
    pitfalls: [
      'Exposing the parts directly (<code>getFlyer()</code>) leaks internals; delegate through the owner’s methods.',
      'Leaving a part <code>null</code>; use a do-nothing part like <code>NoFly</code> (Null Object) instead.',
      'Composition is not a ban on inheritance: genuine is-a hierarchies (e.g. exceptions) still fit inheritance.'
    ],
    uses: [
      'Game engines’ entity-component systems: entities are bags of components.',
      'Java I/O: <code>new BufferedReader(new FileReader(f))</code> wraps behaviour.',
      'Spring services composed of injected repositories and clients.'
    ],
    interview: [
      { q: 'Why “favour composition over inheritance”?', a: 'Inheritance couples a subclass to its parent’s implementation and is fixed at compile time. Composition combines small parts behind interfaces, which avoids class explosions and allows runtime swapping.' },
      { q: 'When is inheritance still the right choice?', a: 'When there is a true, stable is-a relationship and the subclass honours the parent’s contract (Liskov Substitution), e.g. <code>FileNotFoundException extends IOException</code>.' },
      { q: 'Composition vs aggregation?', a: 'Both are has-a. In composition the part’s lifetime is owned by the whole; in aggregation the part can exist independently and be shared.' }
    ]
  },

  'generics': {
    facts: [
      ['Syntax', '<code>class Box&lt;T&gt;</code>; diamond <code>new Box&lt;&gt;()</code> infers T.'],
      ['Checked when', 'At <b>compile time</b>; casts are inserted by the compiler.'],
      ['Erasure', 'At runtime <code>Box&lt;String&gt;</code> and <code>Box&lt;Integer&gt;</code> are the same class; T becomes its bound (<code>Object</code> by default).'],
      ['Primitives', 'Type arguments must be reference types: <code>Box&lt;Integer&gt;</code>, not <code>Box&lt;int&gt;</code>.'],
      ['Bounds', '<code>&lt;T extends Number&gt;</code>; wildcards <code>? extends</code> (read) / <code>? super</code> (write).']
    ],
    pitfalls: [
      'Raw types (<code>Box b = new Box()</code>) switch off checking and bring back <code>ClassCastException</code>.',
      'Erasure forbids <code>new T()</code>, <code>new T[n]</code> and <code>x instanceof Box&lt;String&gt;</code>.',
      '<code>List&lt;Integer&gt;</code> is <b>not</b> a <code>List&lt;Number&gt;</code> (generics are invariant); use <code>List&lt;? extends Number&gt;</code>.',
      'Overloads like <code>f(List&lt;String&gt;)</code> and <code>f(List&lt;Integer&gt;)</code> clash after erasure.'
    ],
    uses: [
      'Collections: <code>List&lt;User&gt;</code>, <code>Map&lt;String, Order&gt;</code>.',
      '<code>Optional&lt;T&gt;</code>, <code>CompletableFuture&lt;T&gt;</code>, <code>Stream&lt;T&gt;</code>.',
      'Generic repositories: <code>Repository&lt;T, ID&gt;</code> in Spring Data.'
    ],
    interview: [
      { q: 'What is type erasure?', a: 'The compiler checks generic types, then removes them: type parameters become their bounds and casts are inserted. This kept bytecode compatible with pre-Java-5 code.' },
      { q: 'Explain PECS.', a: '“Producer Extends, Consumer Super”: use <code>? extends T</code> when you only read Ts from a structure, and <code>? super T</code> when you only write Ts into it.' },
      { q: 'Why can’t you write <code>new T()</code>?', a: 'T is erased at runtime, so the JVM doesn’t know which class to instantiate. Pass a <code>Supplier&lt;T&gt;</code> or <code>Class&lt;T&gt;</code> instead.' }
    ]
  },

  'dependency-inversion': {
    facts: [
      ['Principle', 'High-level modules should not depend on low-level modules; <b>both</b> depend on abstractions.'],
      ['Second rule', 'Abstractions should not depend on details; details depend on abstractions.'],
      ['Technique', 'Dependency <b>injection</b> (constructor, setter or framework) supplies the implementation.'],
      ['SOLID', 'The “D”; pairs with Open/Closed: add a <code>SlackSender</code> without editing <code>Notifier</code>.']
    ],
    pitfalls: [
      'Calling <code>new EmailSender()</code> inside the high-level class re-creates the hard dependency.',
      'DIP is not the same as a DI container; plain constructor injection is enough.',
      'Interfaces shaped around one implementation (<code>sendSmtp()</code>) leak the detail; design them from the caller’s needs.'
    ],
    uses: [
      'Unit tests: inject a fake or mock sender instead of hitting real email.',
      'Spring and Guice inject implementations of interfaces into services.',
      'Hexagonal / clean architecture: domain code defines ports, infrastructure provides adapters.'
    ],
    interview: [
      { q: 'What is “inverted” in Dependency Inversion?', a: 'The direction of source-code dependency: instead of policy depending on detail, the detail implements an abstraction owned by the policy layer, so the arrows point up.' },
      { q: 'Dependency Inversion vs Dependency Injection?', a: 'Inversion is the design principle (depend on abstractions); injection is a technique for supplying the concrete object from outside, which is the usual way to apply it.' }
    ]
  }
};
