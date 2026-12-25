/* History of Computing & AI track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * 4 questions per lesson, the answer index varies, every option is plausible, `why` teaches. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'switches-logic': {
    quiz: [
      { q: 'Two switches are wired one after the other (in series) to a lamp. When is the lamp on?', o: ['When either switch is closed', 'Only when both switches are closed', 'When both are open', 'Never'], a: 1,
        why: 'Current needs an unbroken path. In series both switches must be closed: that is AND. In parallel, either one is enough: OR.' },
      { q: 'Which order is right for the history of the computer’s switch?', o: ['Transistor → relay → vacuum tube → chip', 'Vacuum tube → relay → chip → transistor', 'Relay → vacuum tube → transistor → integrated circuit', 'Relay → transistor → vacuum tube → integrated circuit'], a: 2,
        why: 'Electromechanical relays (1930s–40s), then vacuum tubes (ENIAC, 1945), the transistor (Bell Labs, 1947), and integrated circuits (1958–59).' },
      { q: 'A half adder gets A = 1 and B = 1. What are the sum and carry bits?', o: ['Sum 1, carry 1', 'Sum 0, carry 0', 'Sum 1, carry 0', 'Sum 0, carry 1'], a: 3,
        why: 'XOR(1, 1) = 0 gives the sum bit; AND(1, 1) = 1 gives the carry. Together: 10 in binary, which is 2.' },
      { q: 'What was Claude Shannon’s key point in 1937?', o: ['Switching circuits can carry out Boolean algebra, so logic can be designed with maths', 'Vacuum tubes are faster than relays', 'Computers should use decimal digits', 'Transistors can be made from silicon'], a: 0,
        why: 'His master’s thesis linked Boole’s logic to relay circuits. From then on, circuits could be designed and simplified on paper instead of by trial and error.' }
    ],
    tryit: {
      task: '<b>Build OR from a picture.</b> A machine-safety rule says: the conveyor must stop if the emergency button is pressed OR the guard door is open. Describe how you would wire two switches and a stop relay so this works, and fill in the truth table (button, door open → stop).',
      hint: 'Either condition alone must be enough. Which wiring lets current through when only one switch is closed?',
      solution: [
        '# Wire the two switches in parallel to the stop relay',
        '- Button pressed closes switch 1; door open closes switch 2.',
        '- Either path lets current reach the relay → conveyor stops.',
        '',
        '# Truth table (button · door open → stop)',
        '0 · 0 → 0',
        '0 · 1 → 1',
        '1 · 0 → 1',
        '1 · 1 → 1   (this is OR)'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'stored-program': {
    quiz: [
      { q: 'What was the main drawback of programming ENIAC in 1945?', o: ['It could only add', 'It used binary', 'A new problem meant rewiring cables and setting switches by hand', 'It had no electricity'], a: 2,
        why: 'ENIAC was fast but programmed by its wiring. Setting it up for a new problem could take days. Stored programs removed that step.' },
      { q: 'In the fetch–decode–execute cycle, what does the program counter hold?', o: ['The address of the next instruction', 'The result of the last sum', 'The number of programs loaded', 'The clock speed'], a: 0,
        why: 'Fetch reads the memory cell the program counter points to. After execution it normally moves on by one; jumps change it to make loops and branches.' },
      { q: 'Memory holds LOAD 7, ADD 8, STORE 9, HALT, with 20 in cell 7 and 22 in cell 8. Cell 1 is changed to SUB 8. What ends up in cell 9?', o: ['42', '2', '20', '−2'], a: 3,
        why: 'LOAD 7 puts 20 in the accumulator, SUB 8 subtracts 22, giving −2, and STORE 9 writes it. The program changed because memory changed; no wiring moved.' },
      { q: 'Which machine first ran a stored program, in June 1948?', o: ['ENIAC', 'The Manchester Baby', 'The Harvard Mark I', 'The Intel 4004'], a: 1,
        why: 'The Manchester Small-Scale Experimental Machine (“Baby”) ran its first program on 21 June 1948. EDSAC in Cambridge began regular service in 1949.' }
    ],
    tryit: {
      task: '<b>Trace a tiny program.</b> Memory: 0: LOAD 6 · 1: ADD 6 · 2: ADD 7 · 3: STORE 8 · 4: HALT · 6: 15 · 7: 4 · 8: 0. Write the program counter and accumulator after each instruction, and the final value of cell 8.',
      hint: 'Go one instruction at a time. ADD 6 adds the value in cell 6 again.',
      solution: [
        '# PC after · accumulator',
        'LOAD 6   → PC 1 · ACC 15',
        'ADD 6    → PC 2 · ACC 30',
        'ADD 7    → PC 3 · ACC 34',
        'STORE 8  → PC 4 · ACC 34 · cell 8 = 34',
        'HALT     → stop. Cell 8 = 34'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'moores-law': {
    quiz: [
      { q: 'Which company ordered the chips that led to the Intel 4004?', o: ['Sony', 'Sharp', 'Busicom, a Japanese calculator maker', 'IBM'], a: 2,
        why: 'Busicom wanted custom chips for a printing calculator in 1969. Intel proposed a general chip run by a program instead; Busicom’s Masatoshi Shima worked on the design.' },
      { q: 'Start with 2,300 transistors and double every two years. Roughly how many after 20 years?', o: ['About 2.4 million', 'About 23,000', 'About 46,000', 'About 2.4 billion'], a: 0,
        why: '20 years = 10 doublings = ×1,024. 2,300 × 1,024 ≈ 2.36 million.' },
      { q: 'What is Moore’s law, strictly?', o: ['Clock speed doubles every year', 'An observation that transistors per chip doubled about every two years', 'A law of physics about electrons', 'A rule that chip prices fall by half each year'], a: 1,
        why: 'Gordon Moore observed it in 1965 (yearly) and revised it in 1975 (about two years). It held because the industry worked hard to keep it, not because nature demands it.' },
      { q: 'Why did chips move to many cores in the mid-2000s?', o: ['Software asked for it', 'Transistors stopped shrinking completely', 'Cores are cheaper than memory', 'Higher clock speeds made chips too hot, so extra transistors went into more cores'], a: 3,
        why: 'Clock speeds flattened at about 3–4 GHz because of power and heat. More cores kept performance growing, as long as software could run in parallel.' }
    ],
    tryit: {
      task: '<b>Plan with doubling.</b> A model your team wants needs 64 times the compute of today’s budget. If cost per unit of compute halves every two years, how long until it fits the same budget? Then name one reason the estimate might be wrong.',
      hint: '64 = 2 to the power of what?',
      solution: [
        '# 64 = 2⁶, so six halvings of cost',
        '6 × 2 years = about 12 years',
        '',
        '# Why it might be wrong',
        '- The pace of improvement has slowed and may slow more.',
        '- Better algorithms can cut the compute needed (faster).',
        '- Prices depend on supply and demand, not only on technology.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
