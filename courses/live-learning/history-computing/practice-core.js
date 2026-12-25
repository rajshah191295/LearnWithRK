/* History of Computing & AI track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * 4 questions per lesson, the answer index varies, every option is plausible, `why` teaches. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'counting-machines': {
    quiz: [
      { q: 'On a soroban rod, the top bead is pushed to the beam and two lower beads are pushed up. Which digit is it?', o: ['2', '5', '7', '9'], a: 2,
        why: 'The top bead counts 5 and each lower bead counts 1, so 5 + 1 + 1 = 7.' },
      { q: 'Which step of adding by hand did the first mechanical calculators mainly automate?', o: ['Reading the numbers aloud', 'The carry into the next digit', 'Writing the answer down', 'Choosing which numbers to add'], a: 1,
        why: 'Each digit on its own is easy; passing a carry along (sometimes through many digits, as in 999 + 1) is where people slip. Pascal’s wheels did it with a mechanism.' },
      { q: 'A Pascaline-style machine shows 478. You add 256 one wheel at a time, ones first. How many carries happen?', o: ['None', 'One', 'Two', 'Three'], a: 2,
        why: 'Ones: 8 + 6 = 14 (carry). Tens: 8 + 5 = 13 (carry). Hundreds: 5 + 2 = 7 (no carry). Two carries, result 734.' },
      { q: 'What did Leibniz’s stepped drum make much easier than Pascal’s wheels?', o: ['Subtraction', 'Printing results', 'Storing a program', 'Multiplication, by adding a whole number per crank turn'], a: 3,
        why: 'Each crank turn adds the set number once, so 478 × 3 is three turns: 478, 956, 1,434. Stepped drums stayed in calculators for about 200 years.' }
    ],
    tryit: {
      task: '<b>Explain it to a new hire.</b> A colleague asks why history matters for a modern payments team. Using the carry idea, write 4–5 lines that link Pascal’s wheels to a bug you could meet today (for example an overflow or a rounding carry).',
      hint: 'Think of a counter that runs out of digits: an odometer at 99999, a 2-digit year, or a number type that cannot hold the result.',
      solution: [
        '# Model answer',
        '- Pascal’s wheels had to pass a carry from 9 to 10 reliably.',
        '- Our code has the same job, only in binary.',
        '- When a field has too few digits, the carry has nowhere to go:',
        '  an amount field of 7 digits cannot hold 9,999,999 + 1.',
        '- So we check maximum sizes and test the edge values (999…9 + 1).'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'difference-engine': {
    quiz: [
      { q: 'For f(n) = n² + n + 41, the values are 41, 43, 47, 53. What is the next value, using only differences?', o: ['59', '61', '63', '57'], a: 1,
        why: 'First differences are 2, 4, 6, so the next one is 8 (the second difference is always 2). 53 + 8 = 61, which matches 4² + 4 + 41.' },
      { q: 'Why did Babbage want a machine to make mathematical tables?', o: ['Hand-made tables had many copying and typesetting errors', 'Tables were illegal to print by hand', 'Computers already existed and needed tables', 'To compute prime numbers only'], a: 0,
        why: 'Navigation and engineering tables were computed and typeset by people, and the mistakes were common and costly. A machine that computed and printed directly removed both sources of error.' },
      { q: 'In the Analytical Engine, what were the Store and the Mill?', o: ['A printer and a keyboard', 'Two names for the same part', 'Memory and processor', 'The card reader and the card punch'], a: 2,
        why: 'The Store held numbers (memory); the Mill did arithmetic on them (processor). Punched cards gave the program, an idea taken from the Jacquard loom.' },
      { q: 'What is Ada Lovelace’s most original insight in her 1843 notes?', o: ['That the engine could be built cheaply', 'That the engine should use binary', 'That machines would never make mistakes', 'That such a machine could work on any symbols that follow rules, not only numbers'], a: 3,
        why: 'Besides her step-by-step plan for Bernoulli numbers, she wrote that the engine could act on other things, such as musical notes, if their rules could be expressed: the idea of general-purpose computing.' }
    ],
    tryit: {
      task: '<b>Run the engine by hand.</b> For g(n) = 2n + 3n² (values 0, 5, 16, 33 for n = 0..3), set up the three columns at n = 3 and turn the crank twice. Write each turn as the engine would, then check the last value with the formula.',
      hint: 'First differences: 5, 11, 17. Second difference: 6. Each turn: Value += 1st diff, then 1st diff += 2nd diff.',
      solution: [
        '# Columns at n = 3: Value 33, 1st diff 23, 2nd diff 6',
        '#   (next gap after 17 is 17 + 6 = 23)',
        'Turn 1: Value 33 + 23 = 56   ; 1st diff 23 + 6 = 29',
        'Turn 2: Value 56 + 29 = 85   ; 1st diff 29 + 6 = 35',
        '# Check: g(5) = 2·5 + 3·25 = 10 + 75 = 85  ✓'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'turing-machine': {
    quiz: [
      { q: 'What does each row of a Turing machine’s rule table say?', o: ['Which program to load next', 'In this state, reading this symbol: what to write, where to move, which state next', 'How fast the tape moves', 'Which human operator to call'], a: 1,
        why: 'A rule is (state, symbol read) → (symbol to write, move left/right/stay, next state). The whole machine is a short list of such rows.' },
      { q: 'The add-1 machine reads 0111 (seven). What does the tape show when it halts?', o: ['0110', '1111', '1000', '0000'], a: 2,
        why: 'Carrying from the right: 1 → 0, 1 → 0, 1 → 0, then 0 → 1 and halt. 1000 is eight.' },
      { q: 'What is a universal Turing machine?', o: ['A machine that reads another machine’s rule table from its tape and simulates it', 'A machine with an infinitely fast head', 'A machine that can solve the halting problem', 'A machine with no rule table'], a: 0,
        why: 'Putting the rules on the tape as data means one machine can run any program. This is the idea behind the stored-program computer.' },
      { q: 'What did Turing prove about the halting problem?', o: ['Every program eventually halts', 'Only short programs can be checked', 'Modern computers have solved it', 'No single method can decide, for every program and input, whether it halts'], a: 3,
        why: 'For a particular program you can often tell. But no general algorithm works for all programs. Alonzo Church reached the same limit in 1936 using a different formal system.' }
    ],
    tryit: {
      task: '<b>Write a rule table.</b> Design a Turing machine that flips every bit of a binary number (0 → 1, 1 → 0), starting on the leftmost digit and stopping at the first blank. Use the same row format as the lesson: state · read → write · move · next.',
      hint: 'One working state is enough, plus halt. What should happen when the head reads a blank?',
      solution: [
        '# state · read  →  write · move · next',
        'flip · 0  →  1 · R · flip',
        'flip · 1  →  0 · R · flip',
        'flip · _  →  _ · - · halt',
        '# Example: 1011 → 0100, then halt on the blank'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
