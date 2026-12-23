/* Design Patterns track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Creational: making objects',
      rows: [
        ['Singleton', 'Exactly one instance with a global access point. Prefer an <code>enum</code> or the holder idiom; avoid mutable state in it'],
        ['Factory', 'Ask for <b>what</b> you need; the factory picks the class. Clients never call <code>new</code> on the product'],
        ['Builder', 'Build a complex object step by step with named calls, then <code>build()</code> a finished, unchangeable result'],
        ['Dependency Injection', 'A class <b>receives</b> its dependencies (usually in the constructor); the composition root wires the real ones, tests pass fakes']
      ]
    },
    {
      h: 'Structural: fitting objects together',
      rows: [
        ['Adapter', 'Translate one interface into another so two sides work together without changing either'],
        ['Decorator', 'Wrap an object in layers that add behaviour; each layer has the same interface as the original'],
        ['Proxy', 'A stand-in with the same interface that controls access: lazy creation, caching, permission checks'],
        ['Adapter vs Decorator vs Proxy', 'Adapter <b>changes</b> the interface; Decorator <b>adds</b> behaviour; Proxy <b>controls</b> access to one real object']
      ]
    },
    {
      h: 'Behavioral: sharing work',
      rows: [
        ['Observer', 'Subscribers register once; every change is pushed to all of them'],
        ['Strategy', 'Plug in a different algorithm at run time behind one interface; the context code never changes'],
        ['Command', 'Turn a request into an object with <code>execute()</code> and <code>undo()</code>, so it can be stacked, undone and redone'],
        ['Template Method', 'The base class fixes the order of steps; subclasses fill in only the steps that differ'],
        ['State', 'Each state is its own class, so the object’s behaviour changes when its state object changes; no big <code>switch</code>'],
        ['Iterator', 'Walk a collection one item at a time with <code>hasNext()</code> / <code>next()</code>, without knowing how it is stored']
      ]
    },
    {
      h: 'Patterns at work',
      rows: [
        ['Plugin registry', 'A small interface + a map from key to implementation, filled at startup (e.g. <code>ServiceLoader</code>). Reject duplicate keys'],
        ['Retry + backoff', 'Retry short, temporary faults a few times, waiting longer each time (100, 200, 400 ms) plus jitter. Only for idempotent calls'],
        ['Circuit breaker', 'CLOSED → OPEN after N failures (fail fast with a fallback) → HALF_OPEN after a cool-down (one probe) → CLOSED or OPEN'],
        ['Event bus', 'Publish a fact by type; modules subscribe. Catch errors <b>per handler</b> and keep a dead-letter list'],
        ['Sync vs async', 'A synchronous bus makes the publisher wait for every handler; move slow ones to a queue']
      ]
    },
    {
      h: 'Choosing (and not over-using) patterns',
      rows: [
        ['Need one shared object', 'Inject one shared instance; reach for Singleton only for truly global, stateless things'],
        ['Many ways to do one job', 'Strategy (pick at run time) or Template Method (fixed steps, varying details)'],
        ['React to changes elsewhere', 'Observer inside one object; an event bus across modules'],
        ['Speculative generality', 'Interfaces with one implementation and factories that build one thing add hops with no choice'],
        ['Rule of three', 'Write it simply; when the 3rd real variant arrives, extract the pattern'],
        ['Review question', '“What does this pattern buy us today?” If nothing, keep the code simple']
      ]
    }
  ],
  project: {
    title: 'Build a tiny notification service',
    intro: 'Put the whole track into practice in one Java file: a service that sends order notifications through pluggable channels, survives a failing channel, and is easy to test. Use a pattern only where it solves a real problem in your code, and say why in a comment. Run it with <code>java Notify.java</code> (Java 17 or later); no libraries needed.',
    steps: [
      '<b>Channels (Strategy).</b> Write a <code>Channel</code> interface with <code>key()</code> and <code>send(to, msg)</code>, and three channels: console, email and sms. Email and sms can just print with a prefix.',
      '<b>Registry (plugin Factory).</b> Store channels in a map by key. Throw on a duplicate key, and make <code>get()</code> list the valid keys when a key is missing.',
      '<b>Message (Builder).</b> Build a <code>Message</code> with named steps (<code>to</code>, <code>text</code>, <code>channel</code>, <code>urgent</code>). <code>build()</code> checks the required fields and returns an unchangeable object.',
      '<b>Logging (Decorator).</b> Wrap any channel in a <code>LoggingChannel</code> that prints how long <code>send()</code> took, without changing the channel.',
      '<b>Resilience (Proxy + breaker).</b> Make the sms channel fail 3 times in a row. Wrap it so it retries with backoff, opens a breaker after 3 failures, and falls back to email while open.',
      '<b>Events (event bus).</b> Publish an <code>OrderPlaced</code> event. A notification handler subscribes and sends the message; a second handler counts orders. One handler throwing must not stop the other.',
      '<b>Tests (Dependency Injection).</b> Pass the registry into the service through its constructor. In a test, inject a <code>FakeChannel</code> that records messages, and assert on what was sent.',
      '<b>Review (rule of three).</b> Read your code as a reviewer. Remove any interface or factory that has only one use, and note in a comment where you kept a pattern and why.'
    ],
    starter: [
      'import java.util.*;',
      '',
      'public class Notify {',
      '  interface Channel {',
      '    String key();',
      '    void send(String to, String msg);',
      '  }',
      '',
      '  static class Console implements Channel {',
      '    public String key() {',
      '      return "console";',
      '    }',
      '    public void send(String to, String m) {',
      '      System.out.println(to + ": " + m);',
      '    }',
      '  }',
      '  // TODO: Email and Sms channels',
      '',
      '  static class Registry {',
      '    final Map<String, Channel> map =',
      '        new TreeMap<>();',
      '    void add(Channel c) {',
      '      // TODO: throw on a duplicate key',
      '      map.put(c.key(), c);',
      '    }',
      '    Channel get(String key) {',
      '      // TODO: list valid keys if missing',
      '      return map.get(key);',
      '    }',
      '  }',
      '  // TODO: Message + Message.Builder',
      '  // TODO: LoggingChannel (Decorator)',
      '  // TODO: SafeChannel (retry + breaker)',
      '  // TODO: EventBus, OrderPlaced, handlers',
      '',
      '  public static void main(String[] args) {',
      '    var reg = new Registry();',
      '    reg.add(new Console());',
      '    reg.get("console")',
      '        .send("ana", "Order A17 placed");',
      '  }',
      '}'
    ].join('\n'),
    lang: 'java',
    stretch: [
      '<b>Undo (Command):</b> turn each send into a command object, keep a history, and add a “recall” that undoes the last message where the channel supports it.',
      '<b>Quiet hours (State):</b> give the service states such as Normal, QuietHours and Paused, where each state decides whether a message is sent now, queued or dropped.',
      '<b>Discovery:</b> load channels with <code>ServiceLoader</code> so a new channel can be added as a separate jar with no change to <code>Notify</code>.',
      '<b>Async:</b> move the email handler onto a queue with a worker thread and measure how much faster <code>publish()</code> returns.'
    ]
  }
};
