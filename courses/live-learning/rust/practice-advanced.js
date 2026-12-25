/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons ("kabusecha" 9 letters vs "sencha" 6; Rc count 3; 4 threads × 250 = 1000). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lifetimes': {
    quiz: [
      { q: 's is dropped at the end of an inner block, and r = &s is printed after it. Why is this rejected?', o: ['s is not declared mut', 'r would point at freed memory: s does not live long enough', 'A String cannot be borrowed', 'r was declared without a type'], a: 1,
        why: 'The borrow must end before its owner is dropped. Here r is used after s is gone, so the compiler reports E0597.' },
      { q: "What does 'a promise in fn longest<'a>(x: &'a str, y: &'a str) -> &'a str?", o: ['The result is valid only while both x and y are', 'x and y live for the whole program', 'The function copies its inputs', 'x and y must be the same string'], a: 0,
        why: "The same 'a on all three ties them: the returned reference may come from either input, so it can only be used while both are alive." },
      { q: 'What does longest(&a, &b) return when a is "sencha" and b is "kabusecha"?', o: ['"sencha"', '"kabusecha"', 'Both strings joined', 'A compile error'], a: 1,
        why: '"kabusecha" has 9 letters and "sencha" 6, so the function returns a reference to b. No new String is created.' },
      { q: 'Do lifetime annotations change how long a value lives?', o: ['Yes, they extend it', 'Yes, they shorten it', "Only for 'static", 'No, they only describe relationships the compiler checks'], a: 3,
        why: 'How long a value lives is decided by its owner and scope. Annotations only let the compiler check that references stay within that.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> <code>fn pick(a: &str, b: &str) -> &str { a }</code> does not compile (E0106). Add lifetimes so that the result is tied <b>only to a</b>, and show a call where b is dropped before the result is used.',
      hint: "Give a and the return type the same lifetime, and leave b without one.",
      solution: "// the result only ever borrows from a\nfn pick<'a>(a: &'a str, _b: &str) -> &'a str {\n    a\n}\n\nfn main() {\n    let keep = String::from(\"gyokuro\");\n    let r;\n    {\n        let tmp = String::from(\"bancha\");\n        r = pick(&keep, &tmp);   // fine: r borrows keep only\n    }\n    println!(\"{r}\");             // gyokuro\n}",
      lang: 'rust'
    }
  },
  'smart-pointers': {
    quiz: [
      { q: 'menu = Rc::new(..), then two Rc::clone(&menu). What is the strong count?', o: ['1', '2', '3', '0'], a: 2,
        why: 'Rc::new starts at 1, and each clone adds an owner: 1 + 2 = 3. Dropping one owner brings it back to 2.' },
      { q: 'What does Rc::clone(&menu) copy?', o: ['The whole Menu, items and all', 'A pointer, and it adds 1 to the count', 'Nothing: it moves menu', 'Only the RefCell'], a: 1,
        why: 'All clones point at the same heap value. That is why it is cheap, and why changes through RefCell are seen by every owner.' },
      { q: 'Two borrow_mut() calls on the same RefCell are alive at the same time. What happens?', o: ['A panic at run time', 'A compile error', 'The second call waits for the first', 'Both succeed'], a: 0,
        why: 'RefCell checks the borrowing rules while the program runs. Breaking them is a panic, not a compile error, which is the price of the flexibility.' },
      { q: 'Which type do you use to share ownership of a value between threads?', o: ['Rc<T>', 'RefCell<T>', 'Box<T>', 'Arc<T>'], a: 3,
        why: 'Arc updates its count atomically, so it is safe across threads. Rc and RefCell are for a single thread only.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two shops share one stock counter in a single-threaded app. Use <code>Rc&lt;RefCell&lt;u32&gt;&gt;</code>: shop A adds 5, shop B adds 3, then print the stock and the strong count.',
      hint: 'Create it once with Rc::new(RefCell::new(0)), clone the Rc for each shop, and change the value with *x.borrow_mut() += n.',
      solution: 'use std::cell::RefCell;\nuse std::rc::Rc;\n\nfn main() {\n    let stock = Rc::new(RefCell::new(0u32));\n    let shop_a = Rc::clone(&stock);\n    let shop_b = Rc::clone(&stock);\n    *shop_a.borrow_mut() += 5;\n    *shop_b.borrow_mut() += 3;\n    println!("{} {}", stock.borrow(), Rc::strong_count(&stock));   // 8 3\n}',
      lang: 'rust'
    }
  },
  'fearless-concurrency': {
    quiz: [
      { q: 'Four threads each add 1 to the Mutex counter 250 times. What is the final value?', o: ['250', '1000', 'It varies between runs', '4'], a: 1,
        why: 'The Mutex lets one thread update at a time, so no update is lost: 4 × 250 = 1000 on every run.' },
      { q: 'Why does the program fail to compile with Rc instead of Arc?', o: ['Rc cannot hold a Mutex', 'Rc is slower', 'Rc is not Send, because its count is not atomic', 'Rc needs a lifetime annotation'], a: 2,
        why: 'Two threads changing a non-atomic count could corrupt it. Rc does not implement Send, so thread::spawn refuses it (E0277).' },
      { q: 'Why does thread::spawn need a move closure here?', o: ['The thread may outlive the local variables of main, so it must own what it uses', 'move makes the thread faster', 'move locks the Mutex', 'It is only a style rule'], a: 0,
        why: 'Without move, the closure would borrow orders. The compiler cannot prove main outlives the thread, so it reports E0373.' },
      { q: 'When is the Mutex unlocked again?', o: ['When the thread ends', 'Only when you call unlock()', 'After a timeout', 'When the guard returned by lock() is dropped'], a: 3,
        why: 'lock() returns a MutexGuard. When the guard goes out of scope (here, at the end of the statement), it unlocks automatically.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add up the numbers 1 to 1000 using 4 threads: each thread sums one chunk of 250 numbers and <b>returns</b> its result. Combine the results without a Mutex.',
      hint: 'thread::spawn returns a JoinHandle; join() gives you the value the closure returned.',
      solution: 'use std::thread;\n\nfn main() {\n    let handles: Vec<_> = (0..4u64)\n        .map(|i| {\n            thread::spawn(move || {\n                let start = i * 250 + 1;\n                (start..start + 250).sum::<u64>()\n            })\n        })\n        .collect();\n    let total: u64 = handles.into_iter().map(|h| h.join().unwrap()).sum();\n    println!("{total}");   // 500500\n}',
      lang: 'rust'
    }
  }
});
