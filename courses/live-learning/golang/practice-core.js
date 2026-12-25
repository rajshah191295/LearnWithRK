/* Go track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (1200 × 3 with 10% tax = 3960; slices 120/80/200, cap 4 → 8).
 * Model solutions sit under a `code` key so they stay in English. People and shops are fictional. */
(function () {
  var SOL = { code: {
    first: [
      'package main',
      '',
      'import (',
      '    "fmt"',
      '    "os"',
      ')',
      '',
      'func main() {',
      '    name := "guest"',
      '    if len(os.Args) > 1 {',
      '        name = os.Args[1]',
      '    }',
      '    fmt.Println("Welcome to Sakura Systems,", name)',
      '}',
      '',
      '// $ go run . Mika',
      '// Welcome to Sakura Systems, Mika',
      '// $ GOOS=linux GOARCH=amd64 go build -o greet .'
    ].join('\n'),
    types: [
      'package main',
      '',
      'import "fmt"',
      '',
      'func main() {',
      '    var qty int            // zero value 0',
      '    qty = 4',
      '    unit := 850            // yen, int',
      '    const taxPct = 8       // reduced rate (example)',
      '    total := unit * qty * (100 + taxPct) / 100',
      '    avg := float64(total) / float64(qty)',
      '    fmt.Println(total, avg) // 3672 918',
      '}'
    ].join('\n'),
    slices: [
      'package main',
      '',
      'import "fmt"',
      '',
      'func main() {',
      '    days := []string{"mon", "tue", "mon", "wed", "mon"}',
      '    counts := map[string]int{}',
      '    for _, d := range days {',
      '        counts[d]++               // missing key starts at 0',
      '    }',
      '    if n, ok := counts["sun"]; !ok {',
      '        fmt.Println("no sunday orders", n)',
      '    }',
      '    top := make([]string, 0, len(counts))',
      '    for d := range counts {',
      '        top = append(top, d)',
      '    }',
      '    fmt.Println(counts["mon"], len(top)) // 3 3',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-first-program': {
      quiz: [
        { q: 'Which two things make a Go package build into a runnable program?', o: ['A file named main.go and an init function', 'package main and a func main', 'A go.mod file and a Makefile', 'package app and a func Run'], a: 1,
          why: 'The entry point is func main in package main. The file name does not matter, and go.mod describes the module, not the entry point.' },
        { q: 'You add import "os" but never use it. What happens?', o: ['A warning, and the build succeeds', 'The import is removed at run time', 'Nothing: unused imports are free', 'A compile error: imported and not used'], a: 3,
          why: 'Go refuses unused imports (and unused local variables) to keep code clean. Tools like goimports add and remove imports for you.' },
        { q: 'What does go build produce for a pure-Go program?', o: ['One executable file for the target OS and CPU', 'A .jar file that needs a runtime', 'Bytecode that needs the go command to run', 'A folder of source files for the server'], a: 0,
          why: 'Go compiles ahead of time to machine code and links the runtime in, so you ship one file. It runs on the OS and CPU it was built for.' },
        { q: 'Your laptop is a Mac but the server runs Linux on x86-64. How do you build for it?', o: ['You cannot: build on the server', 'Use go run on the server instead', 'Set GOOS=linux GOARCH=amd64 and run go build', 'Install a Linux version of fmt'], a: 2,
          why: 'Cross-compiling is built in: GOOS and GOARCH pick the target. Pure-Go code needs no extra tools.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Sakura Systems wants a tiny command-line tool: <code>greet Mika</code> prints "Welcome to Sakura Systems, Mika", and with no name it greets "guest". Write it, then build it for a Linux x86-64 server.',
        hint: 'Command-line arguments are in os.Args; os.Args[0] is the program itself. Cross-compile with GOOS and GOARCH.',
        solution: SOL.code.first,
        lang: 'javascript'
      }
    },
    'go-types-zero': {
      quiz: [
        { q: 'var label string is declared but never assigned. What does it hold?', o: ['nil', 'undefined', '"" (the empty string)', 'A random value from memory'], a: 2,
          why: 'Every Go type has a zero value. For string it is "", for numbers 0, for bool false. Strings are never nil.' },
        { q: 'price := 1200, count := 3, taxPct is 10. What is price * count * (100 + taxPct) / 100?', o: ['3960', '3600', '3961', '396000'], a: 0,
          why: '1200 × 3 = 3600, × 110 = 396000, / 100 = 3960. Multiplying before dividing keeps integer maths exact.' },
        { q: 'total is an int and rate is a float64. What does total + rate do?', o: ['Converts total to float64 automatically', 'Compile error: mismatched types int and float64', 'Converts rate to int, dropping decimals', 'Works, but gives a warning'], a: 1,
          why: 'Go never converts between numeric types implicitly. You write float64(total) + rate, so the conversion is visible in code.' },
        { q: 'Where can you NOT use := to declare a variable?', o: ['Inside func main', 'Inside an if statement', 'Inside a for loop', 'At package level, outside any function'], a: 3,
          why: 'The short form := works only inside functions. At package level you write var x = 1 (or var x int).' }
      ],
      tryit: {
        task: '<b>What would you do?</b> A shop sells 4 boxes of rice crackers at 850 yen each with an example tax of 8%. Compute the total in integer yen and the average price per box as a float64, then print both.',
        hint: 'Multiply first, divide last: unit × qty × (100 + tax) / 100. Convert to float64 only for the average.',
        solution: SOL.code.types,
        lang: 'javascript'
      }
    },
    'go-slices-maps': {
      quiz: [
        { q: 'orders := make([]int, 0, 4) and then you append 120, 80 and 200. What are len and cap?', o: ['len 3, cap 3', 'len 4, cap 4', 'len 3, cap 4', 'len 0, cap 4'], a: 2,
          why: 'make reserved room for 4. Three values were written, so len is 3; capacity stays 4 until the array is full.' },
        { q: 'The slice is full (len 4, cap 4) and you append 90. What happens?', o: ['Go allocates a bigger array, copies the values and appends', 'The program panics: index out of range', 'The oldest value is dropped', 'append fails and returns an error'], a: 0,
          why: 'append grows the slice by making a new, larger array (about double for small slices) and copying. That is why you must assign the result: orders = append(orders, 90).' },
        { q: 'top := orders[1:3], then top[0] = 85. What happens to orders[1]?', o: ['Nothing: slicing copies the values', 'It becomes 85 too, because both share one array', 'The program panics', 'It becomes 0'], a: 1,
          why: 'A slice expression makes a new header over the same backing array. Use slices.Clone or copy when you need an independent slice.' },
        { q: 'stock has no "pen" key. What does n, ok := stock["pen"] give?', o: ['A panic: key not found', 'nil, false', '-1, false', '0, false'], a: 3,
          why: 'A missing key returns the zero value of the value type (0 for int) and ok = false. The comma-ok form tells missing apart from a stored 0.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> You have the weekday of each order: mon, tue, mon, wed, mon. Count orders per day in a map, check safely whether there were any on sun, and collect the distinct days into a slice.',
        hint: 'counts[d]++ works on a missing key because it starts at the zero value. Use the comma-ok form for the check.',
        solution: SOL.code.slices,
        lang: 'javascript'
      }
    }
  });
})();
