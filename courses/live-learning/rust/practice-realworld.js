/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Companies and figures are fictional and match the lessons (peak 62%; p99 420 → 160 ms; scores 3.8 / 3.9 / 2.7). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cargo-team-workflow': {
    quiz: [
      { q: 'Cargo.toml says fare-rules = "1.2". Which version may Cargo choose?', o: ['2.0.0', '1.1.9', '1.7.3', '0.9.0'], a: 2,
        why: 'A plain "1.2" is a caret requirement: >=1.2.0 and <2.0.0. 1.7.3 fits; 2.0.0 is a new major version that may break the API.' },
      { q: 'Why commit Cargo.lock for a service?', o: ['It makes compiles faster', 'Every build uses exactly the same dependency versions', 'Cargo refuses to build without it in Git', 'It stores the API keys'], a: 1,
        why: 'The lock file records the versions that were resolved, so laptops, CI and production all compile the same code.' },
      { q: 'What does cargo clippy -- -D warnings do in CI?', o: ['Formats the code', 'Deletes warnings from the log', 'Runs only the doc tests', 'Treats every lint warning as an error, so the build fails'], a: 3,
        why: '-D warnings denies all warnings. A lint finding then blocks the merge, instead of piling up unnoticed.' },
      { q: 'A teammate times cargo run and says Rust is slow. What do you check first?', o: ['Whether it was built with --release', 'The Rust edition', 'The number of tests', 'The rustfmt settings'], a: 0,
        why: 'cargo run builds in debug mode by default, without optimisations. In the team benchmark, release was about 12× faster.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the CI steps for a Rust service as shell commands: check formatting, lint with warnings as errors, run all tests and build an optimised binary. The job must stop at the first failure.',
      hint: 'Four cargo commands, in order from cheapest to most expensive, after set -e.',
      solution: 'set -e                                   # stop at the first failing step\ncargo fmt --all --check\ncargo clippy --all-targets -- -D warnings\ncargo test --workspace\ncargo build --release',
      lang: 'shell'
    }
  },
  'incident-unwrap': {
    quiz: [
      { q: 'What turned one badly formatted price into an outage?', o: ['A slow database', 'unwrap() panicked, and the worker kept re-reading the same item', 'The partner feed was offline', 'A memory leak'], a: 1,
        why: 'The panic crashed the worker, the restart read the same message, and it crashed again: a crash loop that stopped every price.' },
      { q: 'What should the on-call engineer do first?', o: ['Rewrite the parser', 'Write the postmortem', 'Stop the damage: switch the bad feed off with a flag', 'Find out who wrote the unwrap()'], a: 2,
        why: 'Mitigate first so customers can buy again; the code fix and the review come after. Blame is not part of a good postmortem.' },
      { q: 'What does price_yen_safe("¥3,500") return?', o: ['Ok(3500)', 'Err(BadPrice("¥3,500"))', 'Ok(3)', 'A panic'], a: 0,
        why: 'The function strips the leading ¥ and the comma, so "3500" parses. Only text that is still unreadable becomes Err(BadPrice).' },
      { q: 'Which action best stops new unwrap() calls in the service code?', o: ['A wiki page about error handling', 'Code review only', 'More logging', '#![deny(clippy::unwrap_used)] checked in CI'], a: 3,
        why: 'A lint enforced by CI catches every new case automatically. Wiki pages and reviews help, but people miss things on a busy day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The partner now also sends prices like <code>"3500円"</code>. Extend <code>price_yen_safe</code> so it accepts <code>"3500"</code>, <code>"¥3,500"</code> and <code>"3500円"</code>, still rejects <code>"free"</code>, and add the test cases.',
      hint: 'trim_end_matches works like trim_start_matches, from the other side.',
      solution: 'fn price_yen_safe(raw: &str) -> Result<u32, FeedError> {\n    let s = raw\n        .trim()\n        .trim_start_matches(\'¥\')\n        .trim_end_matches(\'円\')\n        .replace(\',\', "");\n    s.parse().map_err(|_| FeedError::BadPrice(raw.into()))\n}\n\n#[test]\nfn feed_prices() {\n    assert_eq!(price_yen_safe("3500"), Ok(3500));\n    assert_eq!(price_yen_safe("¥3,500"), Ok(3500));\n    assert_eq!(price_yen_safe("3500円"), Ok(3500));\n    assert!(price_yen_safe("free").is_err());\n}',
      lang: 'rust'
    }
  },
  'rewrite-hotpath': {
    quiz: [
      { q: 'Why profile before deciding to rewrite?', o: ['Rust needs a profile to compile', 'The slow part may not be CPU-bound code at all', 'Managers require charts', 'Python code cannot be changed'], a: 1,
        why: 'If most of the time is spent waiting on a database or network, a faster language changes little. Measure where the time goes first.' },
      { q: 'Option B scored 3.9 and option A 3.8. Why was B chosen?', o: ['A could not reach the 200 ms target even with a perfect tune', 'B uses newer technology', 'Ties always go to Rust', 'C was too cheap'], a: 0,
        why: 'Scores were close, so the hard requirement decided. A weighted table supports a decision; it does not replace checking the target.' },
      { q: 'In the pilot, why did p99 stop at 160 ms and not 34 ms?', o: ['PyO3 adds 126 ms per call', 'The other 126 ms is database and network time', 'The Rust code was built in debug mode', 'Python ran the Rust code twice'], a: 1,
        why: 'Only the hot path (294 ms) moved to Rust and dropped to 34 ms. The remaining 126 ms was never CPU work in that function.' },
      { q: 'What belongs in the ringi summary for this change?', o: ['Only the code diff', 'A list of Rust language features', 'Benchmarks copied from the internet', 'The ask, the measured gain, the risk and the way back'], a: 3,
        why: 'Approvers need cost, benefit, risk and a rollback plan backed by your own measurements, in a form they can sign off.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Python service spends 30% of its 300 ms p99 in one function. If Rust made that function 10× faster, what is the best p99 you could get? Would it meet a 250 ms target?',
      hint: 'Split the 300 ms into the hot part and the rest. Only the hot part gets faster.',
      solution: 'fn main() {\n    let p99 = 300;               // ms\n    let hot = p99 * 30 / 100;    // 90 ms in the function\n    let rest = p99 - hot;        // 210 ms elsewhere\n    let best = rest + hot / 10;  // 219 ms\n    println!("best p99 = {best} ms, meets 250 ms: {}", best <= 250);\n}\n// 219 ms meets the target, but tuning the Python might too:\n// compare the options before committing to Rust.',
      lang: 'rust'
    }
  }
});
