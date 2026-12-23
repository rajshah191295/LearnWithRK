/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  singleton: {
    quiz: [
      {
        q: 'In the lesson, Client A, B and C each call <code>Config.getInstance()</code>. How many <code>Config</code> objects exist afterwards?',
        o: ['Three, one per client', 'One', 'Zero until someone calls <code>new Config()</code>', 'Two, because the first call makes a spare'],
        a: 1,
        why: 'Only the first call finds the static slot empty and creates the object. Every later call returns the same reference, so all three clients point at one object.'
      },
      {
        q: 'Why does <code>new Config()</code> outside the class fail to compile?',
        o: ['<code>Config</code> is an interface', 'The class is marked <code>final</code>', 'The static field is <code>private</code>', 'The constructor is <code>private</code>'],
        a: 3,
        why: 'A private constructor can only be called from inside the class, so <code>getInstance()</code> is the only way to get an object.'
      },
      {
        q: 'What is the risk of the lazy <code>if (instance == null) instance = new Config();</code> check?',
        o: ['Two threads can pass the check at the same time and create two objects', 'It always creates a new object', 'It cannot return the object', 'It makes the constructor public'],
        a: 0,
        why: 'Without synchronisation two threads can both see <code>null</code>. Safer forms are an <code>enum</code> singleton, the holder idiom, or double-checked locking with <code>volatile</code>.'
      },
      {
        q: 'Why do many teams prefer dependency injection over a hand-written Singleton?',
        o: ['Singletons use more memory', 'DI makes objects load faster', 'A Singleton is global state that callers fetch themselves, so tests cannot swap it easily', 'Singletons cannot have methods'],
        a: 2,
        why: 'Callers that call <code>getInstance()</code> are tied to the concrete class. With DI a container still creates one instance, but code receives it and tests can pass a fake.'
      }
    ],
    tryit: {
      task: 'Rewrite <code>Config</code> as a thread-safe singleton using an <code>enum</code> with one constant, <code>INSTANCE</code>. Give it a <code>theme</code> field set to <code>"dark"</code> and a <code>theme()</code> getter. Then show that two lookups return the same object.',
      hint: 'An enum constant is created exactly once by the JVM, safely, even with many threads. Fields and methods go inside the enum body after the constant and a semicolon.',
      solution: [
        'enum Config {',
        '    INSTANCE;',
        '    private final String theme = "dark";',
        '    String theme() { return theme; }',
        '}',
        '',
        'Config a = Config.INSTANCE;',
        'Config b = Config.INSTANCE;',
        'System.out.println(a == b);   // true',
        'System.out.println(a.theme()); // dark'
      ].join('\n'),
      lang: 'java'
    }
  },

  factory: {
    quiz: [
      {
        q: 'In the lesson, what type does the client’s variable <code>s</code> have?',
        o: ['<code>Circle</code>', '<code>ShapeFactory</code>', '<code>Shape</code>', '<code>Object</code>'],
        a: 2,
        why: 'The client only knows the <code>Shape</code> interface. The factory returns a <code>Circle</code> or a <code>Square</code>, but typed as a plain <code>Shape</code>.'
      },
      {
        q: 'What does <code>ShapeFactory.create("triangle")</code> do in the lesson’s code?',
        o: ['Throws <code>IllegalArgumentException</code>', 'Returns <code>null</code>', 'Returns a <code>Circle</code>', 'Creates a new <code>Triangle</code> class'],
        a: 0,
        why: 'The <code>default</code> branch of the switch throws, so an unknown type fails loudly instead of returning something wrong.'
      },
      {
        q: 'You add a <code>Hexagon</code> class. Which code must change?',
        o: ['Every client that draws shapes', 'The <code>Shape</code> interface', 'Nothing at all', 'Only the factory (one new case)'],
        a: 3,
        why: 'Creation logic lives in one place. Clients still call <code>create(type)</code> and use <code>Shape</code>, so only the factory learns the new class.'
      },
      {
        q: 'What is the main benefit of the factory shown in the lesson?',
        o: ['It makes objects smaller in memory', 'Clients never write <code>new Circle()</code>, so they do not depend on concrete classes', 'It guarantees only one object exists', 'It lets a shape change class at runtime'],
        a: 1,
        why: 'The factory hides the concrete classes behind an interface. Exactly one object is Singleton’s job, not Factory’s.'
      }
    ],
    tryit: {
      task: 'Add a <code>Triangle</code> to the factory. Then change <code>create</code> so it accepts the type in any letter case (<code>"Circle"</code>, <code>"SQUARE"</code>) and still throws for unknown types.',
      hint: 'Write <code>class Triangle implements Shape</code>, add one <code>case</code>, and switch on <code>type.toLowerCase()</code>.',
      solution: [
        'class Triangle implements Shape {',
        '    public void draw() {',
        '        System.out.println("triangle");',
        '    }',
        '}',
        '',
        '// inside class ShapeFactory:',
        'static Shape create(String type) {',
        '    return switch (type.toLowerCase()) {',
        '        case "circle" -> new Circle();',
        '        case "square" -> new Square();',
        '        case "triangle" -> new Triangle();',
        '        default -> throw new',
        '            IllegalArgumentException(type);',
        '    };',
        '}'
      ].join('\n'),
      lang: 'java'
    }
  },

  observer: {
    quiz: [
      {
        q: 'What does the subject (<code>Station</code>) store about its observers?',
        o: ['Their class names', 'A copy of each observer’s screen', 'Nothing; observers poll it', 'A list of objects that implement <code>Observer</code>'],
        a: 3,
        why: '<code>subs</code> is a <code>List&lt;Observer&gt;</code>. The station knows only that each item has an <code>update(int)</code> method.'
      },
      {
        q: 'After <code>st.unsubscribe(tv)</code> and <code>st.setTemp(30)</code>, what does the TV show?',
        o: ['30°', '25°, its last value', '20°, the starting value', 'An error'],
        a: 1,
        why: 'TV left the list before the second change, so <code>setTemp(30)</code> never calls its <code>update()</code>. It keeps showing 25°.'
      },
      {
        q: 'Which line actually pushes the new value to every subscriber?',
        o: ['<code>subs.add(o);</code>', '<code>st.subscribe(phone);</code>', '<code>o.update(t);</code> inside the loop', '<code>List&lt;Observer&gt; subs = new ArrayList&lt;&gt;();</code>'],
        a: 2,
        why: '<code>setTemp</code> loops over the list and calls <code>update(t)</code> on each observer. That call is the notification.'
      },
      {
        q: 'A common bug with Observer in long-running apps is…',
        o: ['Observers that never unsubscribe, so the subject keeps them alive (a memory leak)', 'Too few observers', 'The subject knowing each observer’s class', 'Observers calling <code>setTemp</code> too slowly'],
        a: 0,
        why: 'The subject’s list holds strong references. A screen that is closed but never unsubscribes stays in memory and keeps getting updates.'
      }
    ],
    tryit: {
      task: 'Make the station skip work when nothing changed: <code>setTemp</code> should notify only if the new temperature differs from the current one. Then add a <code>Logger</code> observer that prints <code>"temp is 25"</code>.',
      hint: 'Keep a <code>temp</code> field. Return early when <code>t == temp</code>; otherwise store it and loop. <code>Observer</code> has one method, so a lambda works too.',
      solution: [
        'class Station {',
        '    List<Observer> subs = new ArrayList<>();',
        '    private int temp = 20;',
        '    void subscribe(Observer o) {',
        '        subs.add(o);',
        '    }',
        '    void setTemp(int t) {',
        '        if (t == temp) return;  // no change',
        '        temp = t;',
        '        for (Observer o : subs) o.update(t);',
        '    }',
        '}',
        '',
        'Station st = new Station();',
        'st.subscribe(t ->',
        '    System.out.println("temp is " + t));',
        'st.setTemp(25);   // prints temp is 25',
        'st.setTemp(25);   // prints nothing'
      ].join('\n'),
      lang: 'java'
    }
  },

  strategy: {
    quiz: [
      {
        q: 'What does <code>Navigator.route(trip)</code> do in the lesson?',
        o: ['Delegates to whatever strategy is plugged in: <code>strategy.build(t)</code>', 'Checks the strategy type with <code>if</code> statements', 'Always uses the car route', 'Builds all three routes and picks the shortest'],
        a: 0,
        why: 'The context holds one <code>Strategy</code> and calls its <code>build</code>. It never asks which class it is.'
      },
      {
        q: 'To switch from car to bike at runtime, the code calls…',
        o: ['<code>new Navigator(new Bike())</code> and throws the old one away', 'A new subclass of <code>Navigator</code>', '<code>nav.setStrategy(new Bike())</code>', '<code>nav.route(bike)</code>'],
        a: 2,
        why: 'One setter call swaps the algorithm. The same <code>Navigator</code> object keeps working with the new strategy.'
      },
      {
        q: 'You add a <code>Scooter</code> route. What changes in <code>Navigator</code>?',
        o: ['A new <code>case</code> in a switch', 'A new field', 'A new <code>route</code> overload', 'Nothing; you write a new <code>Strategy</code> class'],
        a: 3,
        why: 'Each algorithm lives in its own class behind the interface, so the context is closed for change but open for new strategies.'
      },
      {
        q: 'How is Strategy different from simply subclassing <code>Navigator</code> for each mode?',
        o: ['There is no difference', 'Strategy uses composition, so the behaviour can change on the same object at runtime', 'Subclassing is faster to swap at runtime', 'Strategy needs a Singleton'],
        a: 1,
        why: 'A subclass fixes the behaviour when the object is created. Holding a strategy object (composition) lets you replace it at any time.'
      }
    ],
    tryit: {
      task: 'Add a <code>Scooter</code> strategy, and make <code>Navigator</code> safe to use before anyone sets a strategy by giving it <code>Walk</code> as the default. Then route a trip with the default and with the scooter.',
      hint: 'Initialise the field: <code>private Strategy strategy = new Walk();</code>. <code>Scooter</code> only needs to implement <code>build(Trip t)</code>.',
      solution: [
        'class Scooter implements Strategy {',
        '    public Route build(Trip t) {',
        '        return Route.via("bike lanes", t);',
        '    }',
        '}',
        '',
        'class Navigator {',
        '    private Strategy strategy = new Walk();',
        '    void setStrategy(Strategy s) {',
        '        strategy = s;',
        '    }',
        '    Route route(Trip t) {',
        '        return strategy.build(t);',
        '    }',
        '}',
        '',
        'nav.route(trip);              // walk',
        'nav.setStrategy(new Scooter());',
        'nav.route(trip);              // scooter'
      ].join('\n'),
      lang: 'java'
    }
  },

  decorator: {
    quiz: [
      {
        q: 'In the lesson, what does <code>c.cost()</code> return for <code>Sugar(Milk(SimpleCoffee))</code>?',
        o: ['2.00', '2.70', '2.50', '2.20'],
        a: 1,
        why: 'The core answers 2.00, Milk adds 0.50 on the way out (2.50), and Sugar adds 0.20, giving 2.70.'
      },
      {
        q: 'Why can a <code>Milk</code> be passed anywhere a <code>Coffee</code> is expected?',
        o: ['Milk implements the same <code>Coffee</code> interface', 'Milk extends <code>SimpleCoffee</code>', 'Java converts it automatically', 'Milk is a Singleton'],
        a: 0,
        why: 'Each decorator implements the interface it wraps, so callers cannot tell a wrapped coffee from a plain one.'
      },
      {
        q: 'In what order do the calls travel when <code>cost()</code> runs?',
        o: ['Core first, then outwards, with no calls inwards', 'Only the outer layer runs', 'All layers run at the same time', 'Inwards from the outer layer to the core, then the price comes back out'],
        a: 3,
        why: 'Each layer first calls <code>inner.cost()</code>. When the core answers, each layer adds its own price on the way back.'
      },
      {
        q: 'What problem does Decorator solve compared with subclasses?',
        o: ['It makes objects immutable', 'It removes the need for interfaces', 'You avoid one subclass per combination (MilkSugarCoffee, MilkMilkCoffee…)', 'It makes method calls faster'],
        a: 2,
        why: 'Layers stack in any order and number at runtime. With subclasses you would need a class for every mix of add-ons.'
      }
    ],
    tryit: {
      task: 'Write a <code>Syrup</code> decorator that adds 0.75, then build a coffee with milk and <b>two</b> syrups and print its cost (it should be 4.00).',
      hint: 'Copy the shape of <code>Milk</code>: a <code>final Coffee inner</code> field, a constructor that takes it, and <code>cost()</code> that returns <code>inner.cost() + 0.75</code>. Wrap twice.',
      solution: [
        'class Syrup implements Coffee {',
        '    private final Coffee inner;',
        '    Syrup(Coffee c) { inner = c; }',
        '    public double cost() {',
        '        return inner.cost() + 0.75;',
        '    }',
        '}',
        '',
        'Coffee c = new SimpleCoffee();  // 2.00',
        'c = new Milk(c);                // 2.50',
        'c = new Syrup(c);               // 3.25',
        'c = new Syrup(c);               // 4.00',
        'System.out.printf("%.2f%n", c.cost());'
      ].join('\n'),
      lang: 'java'
    }
  },

  adapter: {
    quiz: [
      {
        q: 'Which interface does <code>MicroAdapter</code> implement?',
        o: ['<code>OldPhone</code>', 'Both <code>UsbC</code> and <code>OldPhone</code>', '<code>UsbC</code>, the one the client expects', 'None; it is a plain class'],
        a: 2,
        why: 'The adapter looks like a <code>UsbC</code> to the client and holds an <code>OldPhone</code> inside.'
      },
      {
        q: 'What does <code>chargeUsbC()</code> inside the adapter actually do?',
        o: ['Charges the laptop', 'Throws, because the plugs do not fit', 'Edits the <code>OldPhone</code> class', 'Calls <code>phone.chargeMicro()</code>'],
        a: 3,
        why: 'It translates the call: the client’s method name goes in, the legacy method comes out.'
      },
      {
        q: 'Which code was changed to make the laptop charge the old phone?',
        o: ['Neither the client nor <code>OldPhone</code>; only a new adapter class was added', 'The <code>UsbC</code> interface', 'The <code>OldPhone</code> class', 'The client'],
        a: 0,
        why: 'That is the point of Adapter: both sides stay as they are and a small class sits between them.'
      },
      {
        q: 'Adapter and Decorator both wrap an object. What is the difference?',
        o: ['Adapter adds features, Decorator changes the interface', 'Adapter changes the interface the object offers; Decorator keeps the same interface and adds behaviour', 'There is no difference', 'Decorator can only wrap once'],
        a: 1,
        why: 'An adapter makes an object fit a different interface. A decorator keeps the interface and adds work around the calls.'
      }
    ],
    tryit: {
      task: 'A legacy <code>OldThermometer</code> has <code>double readFahrenheit()</code>, but your app expects <code>interface Celsius { double read(); }</code>. Write <code>ThermoAdapter</code> so the app can use the old thermometer without changing it.',
      hint: 'Implement <code>Celsius</code>, keep the old object in a <code>final</code> field, and convert in <code>read()</code>: <code>(f - 32) * 5 / 9</code>.',
      solution: [
        'interface Celsius { double read(); }',
        '',
        'class ThermoAdapter implements Celsius {',
        '    private final OldThermometer old;',
        '    ThermoAdapter(OldThermometer t) {',
        '        old = t;',
        '    }',
        '    public double read() {',
        '        double f = old.readFahrenheit();',
        '        return (f - 32) * 5 / 9;',
        '    }',
        '}',
        '',
        'Celsius c = new ThermoAdapter(oldThermo);',
        '// oldThermo reads 77 F',
        'System.out.println(c.read());  // 25.0'
      ].join('\n'),
      lang: 'java'
    }
  }
});
