/* Design Patterns — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  singleton: {
    facts: [
      ['Category', 'Creational (GoF)'],
      ['Intent', 'Ensure a class has exactly one instance and provide a global access point to it.'],
      ['Participants', 'The Singleton class: private constructor, static instance, static accessor.'],
      ['Thread-safe forms', '<code>enum</code> singleton, holder-class idiom, or double-checked locking with a <code>volatile</code> field.'],
      ['Related', 'Often used by Factory, Facade and Abstract Factory; DI containers offer “singleton scope” instead.']
    ],
    pitfalls: [
      'The lazy <code>if (instance == null)</code> check shown here is <b>not thread-safe</b> — two threads can both create an instance.',
      'It is global mutable state in disguise: hidden dependencies make code hard to test and reason about.',
      'Reflection, serialization and multiple class loaders can break uniqueness (an <code>enum</code> singleton resists the first two).',
      'Overuse: “only one needed today” rarely means “must never be more than one”.'
    ],
    uses: [
      '<code>java.lang.Runtime.getRuntime()</code>.',
      '<code>java.awt.Desktop.getDesktop()</code> — one instance per application context.',
      'Spring beans are singleton-scoped by default — one per container, managed rather than hand-rolled.',
      'Loggers, configuration and connection-pool registries.'
    ],
    interview: [
      { q: 'How do you make a Singleton thread-safe in Java?', a: 'Simplest is an <code>enum</code> with one constant, or the holder idiom (a static nested class whose static field is initialised on first access — the JVM guarantees safe class initialisation). Double-checked locking also works but needs a <code>volatile</code> field.' },
      { q: 'Why is Singleton often called an anti-pattern?', a: 'It introduces global state and hard-wires callers to a concrete class, so tests cannot substitute it. Dependency injection with a single shared instance gives the “one instance” benefit without the coupling.' },
      { q: 'How can serialization break a Singleton?', a: 'Deserializing creates a new object. Implement <code>readResolve()</code> to return the existing instance, or use an <code>enum</code>, which the JVM serializes by name.' }
    ]
  },

  factory: {
    facts: [
      ['Category', 'Creational'],
      ['Intent', 'Centralise object creation so clients ask for a product by type or parameter, not by concrete class.'],
      ['Participants', 'Product interface, concrete products, the factory (creator).'],
      ['Variants', '<b>Simple/static factory</b> (shown), <b>Factory Method</b> (subclasses decide), <b>Abstract Factory</b> (families of related products).'],
      ['Related', 'Abstract Factory, Builder, Prototype, Template Method (Factory Method is a specialised form).']
    ],
    pitfalls: [
      'A big <code>switch</code> must be edited for every new type — it violates open/closed; consider a registry map or Factory Method.',
      'Stringly-typed keys (<code>"circle"</code>) fail at runtime; prefer an <code>enum</code> or <code>Class</code> token.',
      'Adding a factory for a class with a single implementation is needless indirection.'
    ],
    uses: [
      '<code>List.of(…)</code>, <code>Optional.of(…)</code>, <code>Integer.valueOf(…)</code> — static factory methods (the latter also caches small values).',
      '<code>Calendar.getInstance()</code> and <code>NumberFormat.getInstance()</code> pick a locale-specific subclass.',
      '<code>DocumentBuilderFactory.newInstance()</code> (JAXP) picks the XML parser implementation.',
      'Spring <code>BeanFactory</code> / <code>FactoryBean</code>.'
    ],
    interview: [
      { q: 'What is the difference between Simple Factory, Factory Method and Abstract Factory?', a: 'A simple factory is one method with conditional creation logic. Factory Method defers creation to subclasses via an overridable method. Abstract Factory creates whole families of related products through one interface.' },
      { q: 'Why prefer static factory methods over constructors?', a: 'They have descriptive names, can return cached instances or any subtype, and can hide the concrete class (Effective Java, item 1).' }
    ]
  },

  observer: {
    facts: [
      ['Category', 'Behavioral'],
      ['Intent', 'Define a one-to-many dependency so that when the subject changes, all registered observers are notified.'],
      ['Participants', 'Subject (keeps the list, notifies), Observer interface, concrete observers.'],
      ['Push vs pull', 'Push sends the new data in <code>update()</code> (shown); pull sends only a signal and observers query the subject.'],
      ['Related', 'Publish/Subscribe (adds a broker), Mediator, reactive streams.']
    ],
    pitfalls: [
      '<b>Lapsed listener</b> memory leak: forgetting to unsubscribe keeps observers reachable forever.',
      'Modifying the list while iterating throws <code>ConcurrentModificationException</code> — copy it or use <code>CopyOnWriteArrayList</code>.',
      'Notification order is unspecified, and a slow or throwing observer blocks the others when calls are synchronous.',
      'Cascading updates (observers that change other subjects) can cause loops that are hard to debug.'
    ],
    uses: [
      'Swing/AWT event listeners (<code>addActionListener</code>), JavaBeans <code>PropertyChangeListener</code>.',
      '<code>java.util.concurrent.Flow</code> (reactive streams), RxJava and Project Reactor.',
      'Spring <code>ApplicationEvent</code> / <code>@EventListener</code>.',
      'UI data binding in Android <code>LiveData</code> and similar frameworks.'
    ],
    interview: [
      { q: 'How is Observer different from Publish/Subscribe?', a: 'In Observer the subject knows its observers and calls them directly. Pub/Sub puts a broker or event bus in between, so publishers and subscribers do not know each other and delivery is often asynchronous.' },
      { q: 'Why was <code>java.util.Observable</code> deprecated?', a: 'It is a class rather than an interface (forcing inheritance), its notification order and threading were unspecified, and its state model was limited. Java 9 deprecated it in favour of <code>PropertyChangeListener</code> or <code>Flow</code>.' }
    ]
  },

  strategy: {
    facts: [
      ['Category', 'Behavioral'],
      ['Intent', 'Define a family of interchangeable algorithms behind one interface and select one at runtime.'],
      ['Participants', 'Strategy interface, concrete strategies, Context that holds and delegates to one.'],
      ['In modern Java', 'A strategy with one method is a functional interface — a lambda or method reference can be the strategy.'],
      ['Related', 'State (same structure, but the state switches itself), Template Method (inheritance instead of composition), Bridge.']
    ],
    pitfalls: [
      'Clients must know the strategies exist to choose one — selection logic can leak everywhere; a factory or map can help.',
      'Creating a full class hierarchy for algorithms that never vary adds needless indirection.',
      'Strategies that need very different inputs force a bloated shared interface.'
    ],
    uses: [
      '<code>Comparator</code> passed to <code>Collections.sort</code> / <code>List.sort</code>.',
      '<code>ThreadPoolExecutor</code>’s <code>RejectedExecutionHandler</code> (abort, caller-runs, discard…).',
      'Spring Security <code>PasswordEncoder</code> implementations.',
      'Payment, compression or routing choices selected by configuration.'
    ],
    interview: [
      { q: 'Strategy vs State — same diagram, what’s the difference?', a: 'With Strategy the client picks the algorithm and strategies are independent. With State the state objects themselves trigger transitions to other states as the context’s situation changes.' },
      { q: 'How do lambdas change the Strategy pattern?', a: 'For single-method strategies you no longer need a named class per algorithm: <code>list.sort((a, b) -> a.age() - b.age())</code> passes the strategy inline. The pattern remains; only the ceremony disappears.' }
    ]
  },

  decorator: {
    facts: [
      ['Category', 'Structural'],
      ['Intent', 'Attach responsibilities to an object dynamically by wrapping it in objects with the same interface.'],
      ['Participants', 'Component interface, concrete component, decorators that hold a component and delegate.'],
      ['Key property', 'Wrappers compose at runtime in any order, avoiding a subclass for every combination.'],
      ['Related', 'Proxy (same shape, controls access instead of adding behaviour), Adapter (changes the interface), Composite, Chain of Responsibility.']
    ],
    pitfalls: [
      'Object identity breaks: a decorated object is not <code>==</code> to the original, and <code>equals</code> may surprise.',
      'Order matters (e.g. compress-then-encrypt ≠ encrypt-then-compress) and is easy to get wrong.',
      'Deep stacks of tiny wrappers are hard to debug, and every interface method must be forwarded.',
      'Casting to the concrete class fails once it is wrapped.'
    ],
    uses: [
      '<code>java.io</code>: <code>new BufferedReader(new InputStreamReader(in))</code>, <code>BufferedInputStream</code>, <code>GZIPInputStream</code>.',
      '<code>Collections.unmodifiableList</code> / <code>synchronizedList</code> wrappers.',
      'Servlet <code>HttpServletRequestWrapper</code>.',
      'Spring <code>TransactionAwareDataSourceProxy</code> and caching/logging wrappers.'
    ],
    interview: [
      { q: 'Decorator vs inheritance?', a: 'Inheritance fixes behaviour at compile time and needs a subclass per combination. Decorators compose behaviour at runtime, so N features need N wrappers instead of 2<sup>N</sup> subclasses.' },
      { q: 'Decorator vs Proxy?', a: 'Both wrap an object behind the same interface. A decorator adds behaviour and is usually stacked by the client; a proxy controls access (lazy creation, security, remoting) and the client usually doesn’t know it is there.' }
    ]
  },

  adapter: {
    facts: [
      ['Category', 'Structural'],
      ['Intent', 'Convert the interface of an existing class into the interface clients expect.'],
      ['Participants', 'Target (expected interface), Adaptee (existing class), Adapter, Client.'],
      ['Forms', '<b>Object adapter</b> wraps the adaptee (shown, preferred); <b>class adapter</b> inherits from it.'],
      ['Related', 'Facade (simplifies a whole subsystem), Decorator (same interface), Bridge (designed up-front).']
    ],
    pitfalls: [
      'Semantics may not map cleanly — units, error handling or threading can differ even when signatures line up.',
      'Adapters that grow business logic become a hidden second implementation.',
      'Adapting everything everywhere can mask that the real fix is a shared interface.'
    ],
    uses: [
      '<code>Arrays.asList(array)</code> — an array viewed as a <code>List</code>.',
      '<code>InputStreamReader</code> adapts a byte stream to a character <code>Reader</code>.',
      'Spring MVC <code>HandlerAdapter</code> lets one dispatcher call many handler types.',
      'Wrapping third-party SDKs behind your own interface (anti-corruption layer).'
    ],
    interview: [
      { q: 'Object adapter vs class adapter?', a: 'An object adapter holds a reference to the adaptee and delegates, so it works with any subclass of it. A class adapter extends the adaptee — Java’s single inheritance limits it and it couples tightly to one class.' },
      { q: 'Adapter vs Facade?', a: 'An adapter makes one existing interface match another that a client already expects. A facade defines a new, simpler interface over a whole subsystem.' }
    ]
  },

  command: {
    facts: [
      ['Category', 'Behavioral'],
      ['Intent', 'Encapsulate a request as an object so it can be queued, logged, undone or redone.'],
      ['Participants', 'Command interface, concrete commands, Receiver (does the work), Invoker (runs and stores commands), Client.'],
      ['Undo model', 'Two stacks: execute pushes to undo and clears redo; undo moves a command to redo; redo moves it back.'],
      ['Related', 'Memento (stores state for undo), Composite (macro commands), Chain of Responsibility, Strategy.']
    ],
    pitfalls: [
      'Forgetting to <b>clear the redo stack</b> after a new command makes redo replay against the wrong state.',
      'Undo must reverse exactly what execute did; capture any state you need (e.g. the old value) at execute time.',
      'Unbounded history grows memory — cap the stack size or merge small commands.',
      'Commands that hold heavy receivers or large payloads keep them alive as long as the history.'
    ],
    uses: [
      'Undo/redo in editors — Swing’s <code>javax.swing.undo.UndoManager</code> and <code>UndoableEdit</code>.',
      '<code>Runnable</code> / <code>Callable</code> submitted to an <code>ExecutorService</code> — requests as objects in a queue.',
      'Swing <code>Action</code> objects shared by menus, buttons and shortcuts.',
      'Job queues and transactional or event-sourced logs that can be replayed.'
    ],
    interview: [
      { q: 'How would you implement undo/redo with Command?', a: 'Give each command <code>execute()</code> and <code>undo()</code>. The invoker pushes executed commands onto an undo stack; undo pops one, calls <code>undo()</code> and pushes it on a redo stack; any new command clears the redo stack.' },
      { q: 'Command vs Strategy?', a: 'A strategy is a different <em>way</em> of doing the same task, chosen by the context. A command is a whole <em>request</em> bundled with its receiver and arguments, to be executed later, queued or undone.' },
      { q: 'When would you combine Command with Memento?', a: 'When an operation is hard to reverse logically (e.g. an image filter), the command stores a memento of the receiver’s state before executing and restores it on undo.' }
    ]
  },

  'dependency-injection': {
    facts: [
      ['Category', 'Creational / architectural technique (not a GoF pattern)'],
      ['Intent', 'Objects receive their collaborators from outside instead of creating or looking them up.'],
      ['Participants', 'Client class, service interface, implementations, injector (composition root or container).'],
      ['Forms', '<b>Constructor</b> injection (preferred — required, immutable), setter injection, field injection.'],
      ['Related', 'Dependency Inversion Principle, Inversion of Control, Factory, Service Locator (the pull-based alternative).']
    ],
    pitfalls: [
      'Field injection (<code>@Autowired</code> on a private field) hides dependencies and prevents plain-Java tests or <code>final</code> fields.',
      'A constructor with many parameters signals a class with too many responsibilities, not a need for a different injection style.',
      'Using the container as a Service Locator (<code>context.getBean(…)</code>) inside classes brings back hidden coupling.',
      'Circular dependencies — constructor injection exposes them early, which is a feature.'
    ],
    uses: [
      'Spring (<code>@Component</code>, constructor injection), Jakarta CDI (<code>@Inject</code>), Google Guice, Dagger.',
      'Unit tests passing mocks or fakes (Mockito) straight into constructors.',
      'Micronaut and Quarkus resolve the dependency graph at build time.',
      'Plain “poor man’s DI”: wiring objects by hand in <code>main()</code>.'
    ],
    interview: [
      { q: 'Why is constructor injection usually preferred?', a: 'Dependencies are explicit and mandatory, fields can be <code>final</code>, the object is never half-built, and tests can create it with <code>new</code> — no container needed.' },
      { q: 'What is a composition root?', a: 'The single place, close to the entry point, where the object graph is assembled and real implementations are chosen. Everything else just declares what it needs.' },
      { q: 'DI vs Service Locator?', a: 'With DI dependencies are pushed in and visible in the constructor. With a Service Locator the class pulls them from a registry, which hides dependencies and couples the class to the locator.' }
    ]
  },

  proxy: {
    facts: [
      ['Category', 'Structural'],
      ['Intent', 'Provide a surrogate with the same interface that controls access to another object.'],
      ['Participants', 'Subject interface, RealSubject, Proxy (holds or creates the real subject and delegates).'],
      ['Kinds', '<b>Virtual</b> (lazy creation), <b>protection</b> (access checks), <b>caching</b>, <b>remote</b> (stands in for an object in another process), smart reference.'],
      ['Related', 'Decorator (adds behaviour), Adapter (changes the interface), Facade.']
    ],
    pitfalls: [
      'Lazy initialisation as shown is not thread-safe — two threads may create the real object; synchronise or use a holder.',
      'A cache must be invalidated when the underlying data changes, and should be bounded.',
      'Order matters: check access <b>before</b> returning cached data, or the cache bypasses security.',
      'Spring self-invocation: calling a <code>@Transactional</code> method from inside the same bean skips the proxy, so the advice doesn’t run.'
    ],
    uses: [
      '<code>java.lang.reflect.Proxy</code> dynamic proxies — the basis of many frameworks.',
      'Spring AOP proxies for <code>@Transactional</code>, <code>@Cacheable</code>, <code>@PreAuthorize</code>.',
      'Hibernate lazy-loading proxies for entities and collections.',
      'Java RMI stubs — remote proxies for objects in another JVM.'
    ],
    interview: [
      { q: 'Proxy vs Decorator?', a: 'Same structure. A proxy manages access to the real object (lazy loading, security, remoting, caching) and usually controls its lifecycle; a decorator adds behaviour and is stacked by the client.' },
      { q: 'How does Spring create proxies?', a: 'JDK dynamic proxies when the bean implements an interface, otherwise CGLIB subclass proxies (Spring Boot defaults to CGLIB). The proxy runs the advice (e.g. a transaction) around the call to the real bean.' },
      { q: 'What is a virtual proxy?', a: 'A proxy that delays creating an expensive object until it is first needed, like an image that is only loaded from disk when <code>load()</code> is first called.' }
    ]
  }
};
