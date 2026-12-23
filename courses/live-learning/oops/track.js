/* OOP track — cheat sheet + mini project (rendered by renderResource in player.js). Code is Java. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Classes & objects',
      rows: [
        ['Class', 'A blueprint: fields (data) + methods (behaviour). Nothing exists until you call <code>new</code>'],
        ['Object', 'One instance built from a class, with its own copy of the fields'],
        ['Constructor', 'Runs once when the object is created: <code>Student(String n, int a) { name = n; age = a; }</code>'],
        ['this', 'The current object; <code>this.name = name</code> separates a field from a parameter'],
        ['static', 'Belongs to the class, not to an object: shared by all instances'],
        ['Overloading', 'Same method name, different parameter lists; the <b>compiler</b> picks one from the argument types']
      ]
    },
    {
      h: 'The four pillars',
      rows: [
        ['Encapsulation', '<code>private</code> fields, public methods that check every change (<code>if (amt &gt; 0)</code>)'],
        ['Abstraction', 'Show <b>what</b> an object does (<code>makeCoffee()</code>), hide <b>how</b> (private steps)'],
        ['Inheritance', '<code>class Dog extends Animal</code>: Dog <b>is an</b> Animal and gets its fields and methods; one superclass only'],
        ['Polymorphism', '<code>Shape s = new Circle(); s.draw();</code> the <b>real object</b> picks the method at runtime (overriding)'],
        ['Interface', 'A contract of methods; unrelated classes can implement it, and a class can implement many'],
        ['Abstract class', 'Partly built parent: can hold fields and code, cannot be created with <code>new</code>']
      ]
    },
    {
      h: 'Visibility',
      rows: [
        ['private', 'Only inside the class'],
        ['(none)', 'Package-private: classes in the same package'],
        ['protected', 'Same package + subclasses'],
        ['public', 'Everyone: every public member is a promise you must keep'],
        ['final', 'Field: assigned once. Method: cannot be overridden. Class: cannot be extended']
      ]
    },
    {
      h: 'SOLID & safe design',
      rows: [
        ['S · Single responsibility', 'One reason to change per class; split a god class by job'],
        ['O · Open/closed', 'Add behaviour with a new class, not by editing tested code'],
        ['L · Liskov substitution', 'A subclass must work anywhere its parent works; never weaken the parent’s promises'],
        ['I · Interface segregation', 'Several small interfaces beat one wide one that forces fake methods'],
        ['D · Dependency inversion', 'High-level code depends on an interface; the detail is injected through the constructor'],
        ['Composition', 'Prefer <b>has-a</b> (swappable parts) over deep <b>is-a</b> trees']
      ]
    },
    {
      h: 'Java toolkit',
      rows: [
        ['Generics', '<code>class Box&lt;T&gt;</code>: type checked at compile time, erased to Object at runtime'],
        ['Immutable object', '<code>final</code> class, <code>private final</code> fields, no setters; “changes” return a new object'],
        ['record', '<code>record Money(long cents) {}</code>: final fields, constructor, equals, hashCode, toString'],
        ['Exceptions', 'Checked (must catch or declare) vs unchecked (<code>RuntimeException</code>); <code>finally</code> always runs'],
        ['try-with-resources', '<code>try (var in = open()) { … }</code> closes the resource for you'],
        ['equals / hashCode', 'Override both together, or objects get lost in a HashMap or HashSet']
      ]
    },
    {
      h: 'At work',
      rows: [
        ['Refactor safely', 'Pin behaviour with tests first, then extract one job at a time and rerun the tests'],
        ['Replace a switch', 'A switch on a type copied into many methods → one interface, one class per type, a Map registry'],
        ['Money', 'Whole cents in a <code>long</code> (or <code>BigDecimal</code>); never <code>double</code>'],
        ['Test doubles', 'Stub = fixed answer, spy = records calls, fake = small working version, mock = expects calls'],
        ['Testable design', 'Inject clocks, gateways and repositories; never <code>new</code> them inside business logic'],
        ['Library API', 'Small public surface, return interfaces, <code>final</code> classes, static factories; deprecate before removing'],
        ['Semantic versioning', 'Breaking → MAJOR, new feature → MINOR, fix → PATCH']
      ]
    }
  ],
  project: {
    title: 'Build a small library-loans system in Java',
    intro: 'Put the whole track into practice with a console program for a small lending library: members borrow books, return them late and pay fees. You will use encapsulation, interfaces, polymorphism, composition, immutable values and test doubles. The starter code compiles with plain Java 17 and no libraries; compile and run it with <code>javac Main.java</code> and <code>java Main</code>.',
    steps: [
      '<b>Model the data.</b> Make <code>Book</code> and <code>Member</code> records, and an immutable <code>Money</code> record that stores whole cents in a <code>long</code> and has <code>plus()</code>.',
      '<b>Encapsulate the loan.</b> A <code>Loan</code> class keeps its book, member and due date <code>private</code>. Expose <code>daysLate(LocalDate today)</code> and <code>returnBook()</code>; refuse a second return by throwing <code>IllegalStateException</code>.',
      '<b>Fee rules as polymorphism.</b> Write an interface <code>FeeRule</code> with <code>Money fee(long daysLate)</code>. Implement <code>StandardFee</code> (50¢ a day) and <code>StudentFee</code> (25¢ a day, capped at $5).',
      '<b>Compose, don’t inherit.</b> Give <code>Member</code> a <code>FeeRule</code> instead of making <code>StudentMember extends Member</code>.',
      '<b>Inject what you do not control.</b> The <code>Library</code> class takes a <code>Clock</code> and a <code>Gateway</code> in its constructor. It never calls <code>LocalDate.now()</code> itself.',
      '<b>Keep a small public surface.</b> Library offers only <code>lend()</code>, <code>giveBack()</code> and <code>loansOf(member)</code>, which returns an unmodifiable <code>List</code>.',
      '<b>Test with doubles.</b> Write a stub clock and a spy gateway. Check that a book 6 days late costs a standard member 300¢ and a student 150¢, and that an early return charges nothing.',
      '<b>Run it.</b> In <code>main</code>, lend three books, move the stub clock forward, return them and print each fee.'
    ],
    starter: [
      'import java.time.LocalDate;',
      'import java.time.temporal.ChronoUnit;',
      'import java.util.*;',
      '',
      'record Money(long cents) {',
      '    Money plus(Money o) {',
      '        return new Money(cents + o.cents);',
      '    }',
      '}',
      'record Book(String title) { }',
      'interface FeeRule { Money fee(long days); }',
      'class StandardFee implements FeeRule {',
      '    public Money fee(long days) {',
      '        return new Money(days * 50);',
      '    }',
      '}',
      '// TODO: StudentFee (25¢ a day, max 500¢)',
      'record Member(String name, FeeRule rule) { }',
      'interface Clock { LocalDate today(); }',
      'interface Gateway { void charge(Money m); }',
      '',
      'class Loan {',
      '    private final Book book;',
      '    private final Member member;',
      '    private final LocalDate due;',
      '    private boolean returned;',
      '    Loan(Book b, Member m, LocalDate d) {',
      '        book = b; member = m; due = d;',
      '    }',
      '    long daysLate(LocalDate today) {',
      '        long d = ChronoUnit.DAYS.between(',
      '                due, today);',
      '        return Math.max(0, d);',
      '    }',
      '    // TODO: returnBook() that throws',
      '    // if called twice',
      '}',
      '',
      'final class Library {',
      '    private final Clock clock;',
      '    private final Gateway pay;',
      '    private final List<Loan> loans =',
      '            new ArrayList<>();',
      '    Library(Clock c, Gateway g) {',
      '        clock = c; pay = g;',
      '    }',
      '    // TODO: lend(), giveBack(), loansOf()',
      '}',
      '',
      'public class Main {',
      '    public static void main(String[] a) {',
      '        Clock day = () ->',
      '                LocalDate.of(2026, 3, 10);',
      '        Gateway print = m -> System.out',
      '                .println("charge " + m);',
      '        var lib = new Library(day, print);',
      '        // TODO: lend, return, print fees',
      '    }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>Reservations:</b> let a member reserve a book that is out. When it comes back, the first person in a queue gets it. Which class should own the queue?',
      '<b>Exceptions:</b> create a checked <code>BookUnavailableException</code> for lending a book that is out, and handle it in <code>main</code> with a clear message.',
      '<b>New fee rule, zero edits:</b> add a <code>HolidayFee</code> that charges nothing in December. Check that you only added a class and did not edit Library or Loan.',
      '<b>Version it:</b> imagine Library is a library other teams use. Rename <code>giveBack()</code> to <code>returnBook()</code> without breaking them, using <code>@Deprecated</code>.'
    ]
  }
};
