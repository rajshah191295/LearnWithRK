/* Design Patterns — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  builder: {
    quiz: [
      {
        q: 'Why does each builder method in the lesson end with <code>return this;</code>?',
        o: ['To make the builder immutable', 'To create a new builder on every call', 'To return the finished Pizza early', 'So calls can be chained: <code>.size("L").cheese()</code>'],
        a: 3,
        why: 'Returning the same builder lets the next call follow directly. The Pizza only appears when <code>build()</code> runs.'
      },
      {
        q: 'With 2 optional parts the lesson needs 4 constructors without a builder. How many would 5 optional parts need?',
        o: ['32', '5', '10', '25'],
        a: 0,
        why: 'Each optional part is either present or not, so there are 2<sup>5</sup> = 32 combinations. A builder replaces them all with named calls.'
      },
      {
        q: 'Where does the lesson check that the required <code>size</code> was given?',
        o: ['In the <code>size()</code> method', 'In the <code>Pizza</code> field declarations', 'Once, in <code>build()</code>', 'Nowhere; Java checks it'],
        a: 2,
        why: 'A half-filled builder is normal while you are calling methods. <code>build()</code> is the single gate, so a half-made Pizza can never exist.'
      },
      {
        q: 'After <code>build()</code>, the code calls <code>builder.top("ham")</code> on the same builder. What happens to the Pizza already built?',
        o: ['It gets ham too, because it shares the list', 'Nothing; its constructor copied the list with <code>List.copyOf</code>', 'It throws an exception', 'It is rebuilt automatically'],
        a: 1,
        why: '<code>List.copyOf</code> made an unmodifiable copy and the fields are <code>final</code>, so later builder changes cannot reach the Pizza.'
      }
    ],
    tryit: {
      task: 'Write a builder for an <code>Email</code> with a required <code>to</code> address, an optional <code>subject</code> (default <code>"(no subject)"</code>) and any number of <code>cc</code> addresses. <code>build()</code> must throw if <code>to</code> is missing or has no <code>@</code>.',
      hint: 'Follow the Pizza shape: a private constructor taking the builder, <code>final</code> fields, <code>List.copyOf</code> for the cc list, setters that <code>return this</code>, and all checks in <code>build()</code>.',
      solution: [
        'class Email {',
        '    final String to, subject;',
        '    final List<String> cc;',
        '    private Email(Builder b) {',
        '        to = b.to; subject = b.subject;',
        '        cc = List.copyOf(b.cc);',
        '    }',
        '    static class Builder {',
        '        String to;',
        '        String subject = "(no subject)";',
        '        List<String> cc = new ArrayList<>();',
        '        Builder to(String a)',
        '            { to = a; return this; }',
        '        Builder subject(String s)',
        '            { subject = s; return this; }',
        '        Builder cc(String a)',
        '            { cc.add(a); return this; }',
        '        Email build() {',
        '            boolean ok = to != null',
        '                && to.contains("@");',
        '            if (!ok) throw new',
        '              IllegalStateException("to");',
        '            return new Email(this);',
        '        }',
        '    }',
        '}',
        '',
        'Email e = new Email.Builder()',
        '    .to("mina@example.com")',
        '    .cc("leo@example.com").build();'
      ].join('\n'),
      lang: 'java'
    }
  },

  'template-method': {
    quiz: [
      {
        q: 'Why is <code>export()</code> declared <code>final</code>?',
        o: ['So no subclass can change the order of the steps or skip one', 'So it runs faster', 'So subclasses must override it', 'Because abstract classes require it'],
        a: 0,
        why: 'The template method owns the algorithm. Making it final means subclasses can only fill in the steps, not rearrange them.'
      },
      {
        q: 'How many lines does <code>new Table().export(rows)</code> print for the lesson’s 3 rows?',
        o: ['3', '4', '5', '6'],
        a: 2,
        why: 'One header, one line per row (3), and Table overrides the footer hook to print “3 rows”: 1 + 3 + 1 = 5.'
      },
      {
        q: 'What makes <code>footer(int n)</code> a <b>hook</b> rather than an abstract step?',
        o: ['It is called before the header', 'It is <code>static</code>', 'It must be overridden by every subclass', 'It has a default body (empty), so overriding it is optional'],
        a: 3,
        why: '<code>Csv</code> ignores it and prints nothing extra; <code>Table</code> overrides it. Abstract steps like <code>header()</code> have no default and must be written.'
      },
      {
        q: 'Who calls <code>Csv.line(r)</code> in the lesson?',
        o: ['The client, once per row', 'The base class’s <code>export()</code> loop', 'The <code>Row</code> record', 'The <code>print()</code> helper'],
        a: 1,
        why: 'This is the “Hollywood principle”: the base class calls the subclass’s step at the right moment. The client only calls <code>export()</code>.'
      }
    ],
    tryit: {
      task: 'Add a third exporter, <code>Json</code>, that prints <code>[</code> as its header, each row as <code>{"item":"apple","qty":12},</code> and <code>]</code> as its footer. Do not change <code>Exporter</code>.',
      hint: 'Override the two abstract steps and the <code>footer</code> hook. Use <code>print(...)</code> from the base class inside the footer.',
      solution: [
        'class Json extends Exporter {',
        '    String header() { return "["; }',
        '    String line(Row r) {',
        '        return "{\\"item\\":\\"" + r.item()',
        '            + "\\",\\"qty\\":" + r.qty()',
        '            + "},";',
        '    }',
        '    void footer(int n) { print("]"); }',
        '}',
        '',
        'new Json().export(rows);',
        '// [',
        '// {"item":"apple","qty":12},',
        '// ...',
        '// ]'
      ].join('\n'),
      lang: 'java'
    }
  },

  state: {
    quiz: [
      {
        q: 'In the lesson, what does <code>doc.publish()</code> actually do?',
        o: ['Checks <code>if (s instanceof Draft)</code> and acts', 'Changes a string field called status', 'Asks the current state object and stores the state it returns', 'Always moves the document to Live'],
        a: 2,
        why: '<code>s = s.publish();</code> delegates to the current state. The state decides what comes next; Doc never checks which one it is.'
      },
      {
        q: 'The lesson runs publish, reject, publish, publish, publish. How many of these calls changed the state?',
        o: ['5', '4', '3', '2'],
        a: 1,
        why: 'Draft→Review, Review→Draft, Draft→Review, Review→Live are 4 changes. The last publish happens while Live, which returns <code>this</code>, so it is ignored.'
      },
      {
        q: 'Why does <code>Live</code> need no method bodies at all?',
        o: ['Live is abstract', 'Java skips empty classes', 'Doc never calls Live', 'It inherits <code>return this</code> for every action from the base <code>State</code>'],
        a: 3,
        why: 'The base class gives a default “stay here” answer. A state overrides only the actions that move it somewhere, and Live moves nowhere.'
      },
      {
        q: 'You add an <code>Archived</code> state reachable from Live with <code>archive()</code>. What is the cleanest change?',
        o: ['Add an <code>Archived</code> class, an <code>archive()</code> default in <code>State</code>, and override it in <code>Live</code>', 'Add an <code>if</code> for Archived in every Doc method', 'Turn <code>Doc</code> into a subclass of <code>Live</code>', 'Store a boolean <code>archived</code> next to the state'],
        a: 0,
        why: 'New behaviour goes into new or overridden state methods. Doc only gets a one-line <code>archive()</code> that delegates, like the others.'
      }
    ],
    tryit: {
      task: 'Make illegal actions visible: change the base <code>State</code> so an action that is not allowed throws <code>IllegalStateException</code> with a message such as <code>"Live: cannot publish"</code>, instead of returning <code>this</code>. Draft should still allow <code>publish()</code>, and Review both actions.',
      hint: 'Put the throw in the base class defaults. Use <code>getClass().getSimpleName()</code> to get the state’s name for the message.',
      solution: [
        'abstract class State {',
        '    State publish() { throw no("publish"); }',
        '    State reject()  { throw no("reject"); }',
        '    IllegalStateException no(String a) {',
        '        return new IllegalStateException(',
        '            getClass().getSimpleName()',
        '            + ": cannot " + a);',
        '    }',
        '}',
        'class Draft extends State {',
        '    State publish() { return new Review(); }',
        '}',
        'class Review extends State {',
        '    State publish() { return new Live(); }',
        '    State reject()  { return new Draft(); }',
        '}',
        'class Live extends State { }',
        '',
        '// new Live().publish() now throws',
        '// IllegalStateException with the',
        '// message "Live: cannot publish"'
      ].join('\n'),
      lang: 'java'
    }
  },

  iterator: {
    quiz: [
      {
        q: 'For the lesson’s 3 songs, how many times is <code>hasNext()</code> called in one full loop?',
        o: ['3', '4', '6', '2'],
        a: 1,
        why: 'Once before each of the 3 songs returns true, then one more call returns false and ends the loop: 3 + 1 = 4.'
      },
      {
        q: 'What is the value of the cursor <code>i</code> right after the last song is returned?',
        o: ['0', '2', '−1', '3'],
        a: 3,
        why: '<code>songs[i++]</code> returns the item at 2 and then moves <code>i</code> to 3, one past the end. That is why <code>hasNext()</code> becomes false.'
      },
      {
        q: 'Why does each call to <code>iterator()</code> return a <b>new</b> object?',
        o: ['So each loop has its own cursor and two loops do not disturb each other', 'To copy the array for safety', 'Because Java forbids reusing objects', 'To sort the songs first'],
        a: 0,
        why: 'The position lives in the iterator, not in the playlist. Two nested loops over the same playlist each need their own <code>i</code>.'
      },
      {
        q: 'The playlist switches from an array to a linked list. What must change in the client’s <code>for (String s : p)</code> loop?',
        o: ['It must use an index instead', 'It must call <code>getNode()</code>', 'Nothing, as long as <code>iterator()</code> returns a working iterator', 'It must catch <code>NoSuchElementException</code>'],
        a: 2,
        why: 'The client only sees <code>Iterable</code> and <code>Iterator</code>. The storage is hidden, so only the playlist’s own iterator code changes.'
      }
    ],
    tryit: {
      task: 'Write a <code>Countdown</code> class that implements <code>Iterable&lt;Integer&gt;</code>, so <code>for (int n : new Countdown(3))</code> prints 3, 2, 1. It must store no list or array: just the starting number.',
      hint: 'Return an anonymous <code>Iterator&lt;Integer&gt;</code> with its own field <code>cur = start</code>. <code>hasNext()</code> is <code>cur &gt; 0</code>; <code>next()</code> returns <code>cur--</code> and throws when nothing is left.',
      solution: [
        'class Countdown',
        '        implements Iterable<Integer> {',
        '    private final int start;',
        '    Countdown(int s) { start = s; }',
        '    public Iterator<Integer> iterator() {',
        '        return new Iterator<>() {',
        '            int cur = start;',
        '            public boolean hasNext()',
        '                { return cur > 0; }',
        '            public Integer next() {',
        '                if (!hasNext()) throw new',
        '                  NoSuchElementException();',
        '                return cur--;',
        '            }',
        '        };',
        '    }',
        '}',
        '',
        'for (int n : new Countdown(3))',
        '    System.out.println(n);   // 3 2 1'
      ].join('\n'),
      lang: 'java'
    }
  }
});
