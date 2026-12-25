/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (450 × 3 = 1350; tea 12 yen per gram; sales 3, 2, 4, 1). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'result-errors': {
    quiz: [
      { q: 'What does line_total("450", "3") return?', o: ['1350', 'Ok(1350)', 'Some(1350)', 'Err(1350)'], a: 1,
        why: 'The function returns a Result, so a success is wrapped in Ok. The caller has to take it out, which forces it to think about the Err case too.' },
      { q: 'In line_total, parse_qty(qty)? gets an Err. What does the ? do?', o: ['Panics with the error', 'Replaces the error with 0 and continues', 'Returns that Err from line_total immediately', 'Tries the parse again'], a: 2,
        why: '? is an early return for errors: the Err goes back to the caller, and the rest of the function (the multiply) is skipped.' },
      { q: 'What does parse_qty("x").unwrap_or(1) give?', o: ['1', 'A panic', 'Err(1)', '0'], a: 0,
        why: 'unwrap_or takes the Ok value, or the default you give when it is an Err. Here the parse fails, so the result is 1.' },
      { q: 'Where is unwrap() most acceptable?', o: ['On user input in a web handler', 'On prices from a partner feed', 'On a file path read from a config file', 'In a unit test or a quick prototype'], a: 3,
        why: 'In a test, a panic is just a failed test with a clear message. Input you do not control should be handled as a Result in real services.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>fn parse_line(s: &str) -> Result&lt;(String, u32), String&gt;</code> for lines like <code>"sencha,3"</code>: split on the comma, parse the quantity with <code>?</code>, and return a clear message when the comma is missing.',
      hint: 'split_once(\',\') gives an Option; ok_or turns it into a Result. map_err turns the ParseIntError into your message.',
      solution: 'fn parse_line(s: &str) -> Result<(String, u32), String> {\n    let (name, qty) = s\n        .split_once(\',\')\n        .ok_or(format!("no comma in {s:?}"))?;\n    let qty: u32 = qty\n        .trim()\n        .parse()\n        .map_err(|e| format!("bad qty {qty:?}: {e}"))?;\n    Ok((name.trim().to_string(), qty))\n}\n\nfn main() {\n    println!("{:?}", parse_line("sencha,3"));   // Ok(("sencha", 3))\n    println!("{:?}", parse_line("matcha"));     // Err("no comma in \\"matcha\\"")\n}',
      lang: 'rust'
    }
  },
  'traits-generics': {
    quiz: [
      { q: 'Tea is priced at 12 yen per gram. What does Tea { grams: 50 }.yen() return?', o: ['50', '600', '1200', '62'], a: 1,
        why: '50 × 12 = 600. Each type implements yen() its own way; Mug would just return its fixed price.' },
      { q: 'What does T: Priced mean in fn total<T: Priced>(items: &[T])?', o: ['T can be any type that implements the Priced trait', 'T must be a struct named Priced', 'T is converted to Priced at run time', 'T must be a Box'], a: 0,
        why: 'It is a trait bound. The compiler checks every call: any type that implements Priced is accepted, anything else is a compile error.' },
      { q: 'Why does cart_total take &[Box<dyn Priced>]?', o: ['It is always faster than a generic', 'A generic cannot take a slice', 'dyn avoids using the heap', 'So Tea and Mug can sit in the same slice'], a: 3,
        why: 'A generic slice &[T] holds one concrete type. A trait object lets different types share one collection, with a vtable lookup per call.' },
      { q: 'Which call fails to compile with E0277?', o: ['total(&[Mug { yen: 1500 }])', 'total(&[Tea { grams: 10 }])', 'total(&["tea".to_string()])', 'cart_total(&[Box::new(Mug { yen: 1 })])'], a: 2,
        why: 'String does not implement Priced, so it does not meet the bound. The other calls use types that implement the trait.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a gift set <code>struct Set { tea_grams: u32, mug_yen: u32 }</code> that implements Priced as the tea price plus the mug price, minus a 300 yen discount. What does <code>label()</code> print for <code>Set { tea_grams: 100, mug_yen: 1500 }</code>?',
      hint: 'Reuse the trait from the lesson. You only implement yen(); label() comes from the default method.',
      solution: 'struct Set { tea_grams: u32, mug_yen: u32 }\n\nimpl Priced for Set {\n    fn yen(&self) -> u32 {\n        self.tea_grams * 12 + self.mug_yen - 300\n    }\n}\n\nfn main() {\n    let gift = Set { tea_grams: 100, mug_yen: 1500 };\n    println!("{}", gift.label());   // ¥2400 (1200 + 1500 - 300)\n}',
      lang: 'rust'
    }
  },
  'collections-iterators': {
    quiz: [
      { q: 'In sales.iter().map(..).filter(..), when is the work actually done?', o: ['As each adapter line runs', 'When a consumer like collect() or sum() pulls the items', 'At compile time', 'In a background thread'], a: 1,
        why: 'Iterator adapters are lazy. They describe the steps, and nothing happens until a consumer pulls items through the chain.' },
      { q: 'big is [3, 2, 4]. What does big.iter().sum::<u32>() give?', o: ['9', '10', '24', '3'], a: 0,
        why: '3 + 2 + 4 = 9. The 1 was dropped earlier by filter, because it is less than 2.' },
      { q: 'What does *by_tea.entry(tea).or_insert(0) += q do for a tea not yet in the map?', o: ['Panics because the key is missing', 'Skips the line', 'Inserts 0 for the key, then adds q', 'Inserts q twice'], a: 2,
        why: 'entry finds the slot for the key; or_insert(0) fills it if empty and returns a mutable reference, which += then updates.' },
      { q: 'After for &(tea, q) in &sales { .. }, can you still use sales?', o: ['No, the loop moved it', 'Only if sales is declared mut', 'Only after calling clone()', 'Yes, looping over &sales only borrows it'], a: 3,
        why: 'for x in &v iterates over references. for x in v (no &) would call into_iter and move the Vec into the loop.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given <code>let words = vec!["tea", "matcha", "tea", "yuzu", "tea"];</code> count each word with a HashMap, then find the most common word with an iterator method.',
      hint: 'Use the entry API to count, then counts.iter().max_by_key(..) to pick the largest count.',
      solution: 'use std::collections::HashMap;\n\nfn main() {\n    let words = vec!["tea", "matcha", "tea", "yuzu", "tea"];\n    let mut counts: HashMap<&str, u32> = HashMap::new();\n    for &w in &words {\n        *counts.entry(w).or_insert(0) += 1;\n    }\n    let top = counts.iter().max_by_key(|(_, n)| **n).unwrap();\n    println!("{} x{}", top.0, top.1);   // tea x3\n}',
      lang: 'rust'
    }
  }
});
