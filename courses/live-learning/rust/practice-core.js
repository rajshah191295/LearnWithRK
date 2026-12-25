/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons ("matcha" has 6 letters; "sencha" 6 + "hojicha" 7 = 13). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ownership-moves': {
    quiz: [
      { q: 'a is a String. After let b = a; you try println!("{a}"). What happens?', o: ['It prints "matcha"', 'It prints an empty string', 'Compile error: a was moved into b', 'A panic at run time'], a: 2,
        why: 'Assigning a String moves ownership. a is no longer valid, and the compiler reports E0382 before the program can run.' },
      { q: 'Which of these types is Copy, so let m = n; leaves both usable?', o: ['i32', 'String', 'Vec<i32>', 'Box<i32>'], a: 0,
        why: 'i32 is a small fixed-size value on the stack, so it is copied bit for bit. String, Vec and Box own heap memory, so they move.' },
      { q: 'When is the heap memory of b freed?', o: ['When the garbage collector runs', 'At the end of the scope that owns b', 'When the program exits', 'Only when you call free()'], a: 1,
        why: 'Rust has no garbage collector. When the owner goes out of scope, the compiler inserts a drop that frees the memory at once.' },
      { q: 'What does let c = b.clone(); cost?', o: ['Nothing: it copies the pointer only', 'It moves b into c', 'It makes b and c share one buffer with a counter', 'It allocates new memory and copies the heap data'], a: 3,
        why: 'clone() is a deep copy: a new heap buffer with the same text. That is why Rust makes you write it explicitly; sharing with a counter is what Rc does.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A function <code>greet(name: String)</code> prints a greeting. After <code>greet(user)</code>, the caller wants to print <code>user</code> again and gets E0382. Change the function so the caller keeps ownership.',
      hint: 'Borrow instead of taking ownership: change the parameter type and the call site.',
      solution: 'fn greet(name: &str) {\n    println!("Hello, {name}!");\n}\n\nfn main() {\n    let user = String::from("Aiko");\n    greet(&user);              // borrow, do not move\n    println!("{user} is still here");\n}',
      lang: 'rust'
    }
  },
  'borrowing-refs': {
    quiz: [
      { q: 'How many shared references (&menu) can exist at the same time?', o: ['Exactly one', 'Two at most', 'None while menu is declared mut', 'Any number, as long as no &mut is alive at the same time'], a: 3,
        why: 'Readers never conflict with each other, so any number of &T is fine. The only rule is that a &mut cannot overlap with them.' },
      { q: 'Why is let r3 = &menu; add_tea(&mut menu); r3.len(); rejected?', o: ['A Vec cannot be borrowed twice', 'add_tea takes ownership of menu', 'A shared and a mutable borrow overlap while r3 is still used', 'r3 is not declared mut'], a: 2,
        why: 'r3 is used after the mutable borrow, so both are alive at once (E0502). The push could reallocate the Vec and leave r3 pointing at freed memory.' },
      { q: 'menu holds "sencha" and "hojicha". What is total_len(&menu)?', o: ['2', '7', '13', '6'], a: 2,
        why: 'total_len adds the lengths of the words: 6 + 7 = 13. menu.len() would be 2, the number of items.' },
      { q: 'What is &menu[1][0..4]?', o: ['A new String "hoji"', 'A &str view of "hoji", with no copy', 'The first four items of the Vec', 'A compile error: you cannot slice a String'], a: 1,
        why: 'A slice borrows a range of bytes from the existing String. Careful: the range must fall on character boundaries, or it panics (it matters for Japanese text).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>fn longest_word(words: &[String]) -> &str</code> that returns the longest word <b>without copying</b>, and call it so that the Vec is still usable afterwards.',
      hint: 'Take a slice, keep a &str to the best word so far, and return it. With one input reference, the result can borrow from it without annotations.',
      solution: 'fn longest_word(words: &[String]) -> &str {\n    let mut best: &str = "";\n    for w in words {\n        if w.len() > best.len() {\n            best = w.as_str();\n        }\n    }\n    best\n}\n\nfn main() {\n    let menu = vec![String::from("sencha"), String::from("hojicha")];\n    let w = longest_word(&menu);\n    println!("{w} ({} teas)", menu.len());   // hojicha (2 teas)\n}',
      lang: 'rust'
    }
  },
  'enums-match': {
    quiz: [
      { q: 'A match on Order has no arm for Cancelled and no _ arm. What happens?', o: ['It compiles; Cancelled orders do nothing', 'Compile error E0004: non-exhaustive patterns', 'A panic when a Cancelled order arrives', 'Only a warning'], a: 1,
        why: 'match must be exhaustive. The compiler lists the missing pattern, so a forgotten state is caught before the code runs.' },
      { q: 'Which type best says "a discount code may not exist"?', o: ['Option<u32>', 'Result<u32, ()>', 'u32, with 0 meaning none', '&u32'], a: 0,
        why: 'Option is exactly "a value or nothing". A magic 0 can be mistaken for a real value, and Result is for operations that can fail with an error.' },
      { q: 'What does the pattern Order::Shipped { tracking, .. } do?', o: ['Matches only Shipped orders with no yen', 'Creates a new Shipped order', 'Matches every variant that has a tracking field', 'Matches Shipped, binds tracking and ignores the other fields'], a: 3,
        why: 'Patterns both test and destructure. tracking becomes a variable in the arm, and .. skips the fields you do not need.' },
      { q: 'Why can a catch-all _ => arm be risky in a match on your own enum?', o: ['It is slower than listing the arms', 'It is not allowed for enums with data', 'New variants fall into it silently, so the compiler cannot warn you', 'It makes the match return an Option'], a: 2,
        why: 'With every arm listed, adding a variant breaks the build in each match that must change. A _ arm swallows the new case without a word.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Model a traffic light as <code>enum Light { Red, Yellow, Green }</code>. Write <code>fn next(l: Light) -> Light</code> and <code>fn wait_secs(l: &Light) -> u32</code> (Red 30, Yellow 3, Green 25), using match with no _ arm.',
      hint: 'One match per function, one arm per variant. Derive Debug so you can print a Light.',
      solution: '#[derive(Debug, PartialEq)]\nenum Light { Red, Yellow, Green }\n\nfn next(l: Light) -> Light {\n    match l {\n        Light::Red => Light::Green,\n        Light::Green => Light::Yellow,\n        Light::Yellow => Light::Red,\n    }\n}\n\nfn wait_secs(l: &Light) -> u32 {\n    match l {\n        Light::Red => 30,\n        Light::Yellow => 3,\n        Light::Green => 25,\n    }\n}\n\nfn main() {\n    let l = next(Light::Red);\n    println!("{:?} for {} s", l, wait_secs(&l));   // Green for 25 s\n}',
      lang: 'rust'
    }
  }
});
