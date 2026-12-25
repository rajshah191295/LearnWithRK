/* Rust Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * The tea shop and all figures are fictional examples. Starter code uses the standard library only. */
var RS_STARTER = { code: [
  '// Tea shop order ledger (fictional shop) · standard library only',
  'use std::collections::HashMap;',
  '',
  '#[derive(Debug, PartialEq)]',
  'enum Status { Paid, Pending, Cancelled }',
  '',
  '#[derive(Debug)]',
  'struct Order { tea: String, grams: u32, yen_per_gram: u32, status: Status }',
  '',
  '#[derive(Debug)]',
  'enum LineError { Fields(usize), Number(String), Status(String) }',
  '',
  '// TODO: "sencha,100,12,paid" -> Ok(Order); anything bad -> Err(LineError)',
  'fn parse_line(line: &str) -> Result<Order, LineError> {',
  '    todo!()',
  '}',
  '',
  '// TODO: total yen per tea, paid orders only',
  'fn totals(orders: &[Order]) -> HashMap<String, u32> {',
  '    todo!()',
  '}',
  '',
  'fn main() {',
  '    let input = "sencha,100,12,paid\\nmatcha,40,30,pending\\n\\',
  '                 sencha,50,12,paid\\nhojicha,x,10,paid";',
  '    let mut orders = Vec::new();',
  '    for line in input.lines() {',
  '        match parse_line(line) {',
  '            Ok(o) => orders.push(o),',
  '            Err(e) => eprintln!("skipped {line:?}: {e:?}"),',
  '        }',
  '    }',
  '    println!("{} orders", orders.len());      // 3 orders',
  '    println!("{:?}", totals(&orders));        // {"sencha": 1800}',
  '}'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Ownership and borrowing',
      rows: [
        ['let b = a;', 'Moves a non-Copy value (String, Vec); a is no longer usable'],
        ['a.clone()', 'Explicit deep copy of the heap data'],
        ['i32, bool, char, f64', 'Copy types: assignment duplicates them'],
        ['&amp;T', 'Shared borrow: read-only, any number at once'],
        ['&amp;mut T', 'Exclusive borrow: one writer, no readers alongside'],
        ['&amp;str, &amp;[T]', 'Slices: borrowed views of part of a String or array'],
        ["fn f&lt;'a&gt;(x: &amp;'a str) -&gt; &amp;'a str", 'Lifetime: the result lives as long as the input']
      ]
    },
    {
      h: 'Types, enums and match',
      rows: [
        ['struct P { x: i32 }', 'A record with named fields'],
        ['enum E { A, B(u32) }', 'One of several variants, each with its own data'],
        ['match v { .. }', 'Branch on patterns; must cover every case'],
        ['if let Some(x) = opt', 'Handle one pattern, ignore the rest'],
        ['Option&lt;T&gt;', 'Some(T) or None: Rust has no null'],
        ['#[derive(Debug, Clone, PartialEq)]', 'Generate common trait implementations']
      ]
    },
    {
      h: 'Errors',
      rows: [
        ['Result&lt;T, E&gt;', 'Ok(T) on success, Err(E) on failure'],
        ['expr?', 'On Err, return it from the function now; on Ok, take the value'],
        ['unwrap_or(d) / unwrap_or_default()', 'Use a fallback instead of failing'],
        ['map_err(f) / ok_or(e)', 'Change the error type / turn an Option into a Result'],
        ['expect("why")', 'Panic with a message: only when failure would be a bug'],
        ['panic!', 'Unrecoverable: stops the current thread']
      ]
    },
    {
      h: 'Traits and generics',
      rows: [
        ['trait T { fn f(&amp;self); }', 'A contract of methods a type can provide'],
        ['impl T for MyType', 'Implement the trait for a type'],
        ['fn g&lt;X: T&gt;(x: X)', 'Generic with a trait bound: static dispatch'],
        ['fn g(x: impl T)', 'Shorthand for the same thing'],
        ['Box&lt;dyn T&gt;', 'Trait object: mixed types, dynamic dispatch'],
        ['Display, Debug, From, Iterator', 'Standard traits your types can plug into']
      ]
    },
    {
      h: 'Collections, iterators and sharing',
      rows: [
        ['Vec&lt;T&gt; · HashMap&lt;K, V&gt;', 'Growable array · key-value map (no order)'],
        ['iter() / iter_mut() / into_iter()', 'Borrow / change in place / take ownership'],
        ['map · filter · collect', 'Lazy chain; runs when consumed'],
        ['*m.entry(k).or_insert(0) += 1', 'Count with a HashMap'],
        ['Box · Rc · RefCell', 'Heap · shared owners · run-time borrow checks'],
        ['Arc&lt;Mutex&lt;T&gt;&gt;', 'Share and change data across threads safely']
      ]
    },
    {
      h: 'Cargo and tooling',
      rows: [
        ['cargo new app', 'Create a project with Cargo.toml and src/main.rs'],
        ['cargo build --release', 'Optimised build (always benchmark this one)'],
        ['cargo test', 'Unit, integration and doc tests'],
        ['cargo fmt · cargo clippy', 'Format the code · run the linter'],
        ['dep = "1.2"', 'Caret range: >=1.2.0, &lt;2.0.0'],
        ['Cargo.lock', 'Exact versions; commit it for applications']
      ]
    }
  ],
  project: {
    title: 'Tea Shop Order Ledger',
    intro: 'Build a small command-line ledger for a fictional tea shop. It parses order lines, rejects bad ones without panicking, and totals the paid orders per tea, using every core idea of the track: ownership, enums, Result, traits and iterators.',
    steps: [
      '<b>Parse a line.</b> Implement <code>parse_line</code>: split on commas, check there are 4 fields, parse the numbers and the status. Return the right <code>LineError</code> variant for each problem, using <code>?</code> and <code>map_err</code>.',
      '<b>Model the status.</b> Map "paid", "pending" and "cancelled" to <code>Status</code> with a match; anything else is <code>LineError::Status</code>.',
      '<b>Total the paid orders.</b> Implement <code>totals</code> with an iterator filter and the HashMap entry API. Borrow the orders; do not clone them.',
      '<b>Add a trait.</b> Write <code>trait Priced { fn yen(&amp;self) -&gt; u32; }</code>, implement it for <code>Order</code> (grams × yen per gram) and use it in <code>totals</code>.',
      '<b>Test it.</b> Add <code>#[test]</code> functions for a good line, each kind of bad line and the totals. Run <code>cargo test</code>.',
      '<b>Make CI happy.</b> Run <code>cargo fmt</code> and <code>cargo clippy -- -D warnings</code> until both are clean.'
    ],
    starter: RS_STARTER.code,
    lang: 'rust',
    done: [
      'parse_line("sencha,100,12,paid") returns Ok with grams 100 and Status::Paid',
      'parse_line("hojicha,x,10,paid") returns Err(LineError::Number(..)) and nothing panics',
      'totals gives sencha 1800 and leaves out the pending matcha',
      'cargo test passes with at least 4 tests',
      'cargo clippy -- -D warnings is clean, and no unwrap() touches input data'
    ],
    stretch: [
      'Read the orders from a file named on the command line (std::env::args, std::fs::read_to_string) and make main return Result.',
      'Print the totals sorted by tea name with a BTreeMap.',
      'Split a large input into chunks and parse them on several threads, then merge the totals.',
      'Implement Display for Order so it prints like "sencha 100 g · ¥1200 · paid".'
    ]
  }
};
