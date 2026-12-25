/* Go track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (wallet 5000 − 1200 = 3800; matcha stock 3 < 5; Max and Map examples).
 * Model solutions sit under a `code` key so they stay in English. People and companies are fictional. */
(function () {
  var SOL = { code: {
    structs: [
      'type Counter struct {',
      '    Name  string',
      '    Total int',
      '}',
      '',
      'func (c *Counter) Add(n int) error {',
      '    if n <= 0 {',
      '        return errors.New("n must be positive")',
      '    }',
      '    c.Total += n',
      '    return nil',
      '}',
      '',
      'func (c *Counter) Reset() { c.Total = 0 }',
      '',
      'func main() {',
      '    gate := Counter{Name: "east gate"}',
      '    gate.Add(120)',
      '    gate.Add(35)',
      '    fmt.Println(gate.Total) // 155',
      '}'
    ].join('\n'),
    ifaces: [
      'type Store interface {',
      '    Save(key string, data []byte) error',
      '}',
      '',
      'type DiskStore struct{ Dir string }',
      '',
      'func (d DiskStore) Save(key string, data []byte) error {',
      '    return os.WriteFile(filepath.Join(d.Dir, key), data, 0o644)',
      '}',
      '',
      'type memStore struct{ m map[string][]byte }',
      '',
      'func (s *memStore) Save(key string, data []byte) error {',
      '    s.m[key] = data',
      '    return nil',
      '}',
      '',
      'func Backup(s Store, report []byte) error {',
      '    return s.Save("daily.csv", report)',
      '}',
      '',
      'var _ Store = DiskStore{}',
      'var _ Store = (*memStore)(nil)'
    ].join('\n'),
    errs: [
      'var ErrNotFound = errors.New("not found")',
      '',
      'func findUser(id int) (User, error) {',
      '    u, ok := users[id]',
      '    if !ok {',
      '        return User{}, fmt.Errorf("user %d: %w", id, ErrNotFound)',
      '    }',
      '    return u, nil',
      '}',
      '',
      'func handler(w http.ResponseWriter, r *http.Request) {',
      '    _, err := findUser(7)',
      '    switch {',
      '    case errors.Is(err, ErrNotFound):',
      '        http.Error(w, "no such user", http.StatusNotFound)',
      '    case err != nil:',
      '        http.Error(w, "internal error", http.StatusInternalServerError)',
      '    }',
      '}'
    ].join('\n'),
    generics: [
      'func Filter[T any](xs []T, keep func(T) bool) []T {',
      '    out := make([]T, 0, len(xs))',
      '    for _, x := range xs {',
      '        if keep(x) {',
      '            out = append(out, x)',
      '        }',
      '    }',
      '    return out',
      '}',
      '',
      'func main() {',
      '    prices := []int{300, 1200, 850, 4000}',
      '    cheap := Filter(prices, func(p int) bool { return p < 1000 })',
      '    names := []string{"tea", "matcha", "cup"}',
      '    short := Filter(names, func(s string) bool { return len(s) <= 3 })',
      '    fmt.Println(cheap, short) // [300 850] [tea cup]',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-structs-methods': {
      quiz: [
        { q: 'ken has Balance 5000. badPay(w Wallet, yen int) subtracts 1200 from w.Balance. What is ken.Balance after badPay(ken, 1200)?', o: ['3800', '5000', '1200', '0'], a: 1,
          why: 'Go passes the struct by value, so badPay changes its own copy. To change ken, pass a pointer or use a pointer-receiver method.' },
        { q: 'Pay has a pointer receiver (w *Wallet). Can you call ken.Pay(1200) when ken is a plain Wallet variable?', o: ['No, you must write (&ken).Pay(1200)', 'Yes, but it changes a copy', 'No, it is a compile error', 'Yes: Go takes &ken for you because ken is addressable'], a: 3,
          why: 'For an addressable variable, Go rewrites ken.Pay(…) as (&ken).Pay(…). The method then changes the original wallet.' },
        { q: 'Which name can another package use?', o: ['Balance', 'badPay', 'canPay', 'owner'], a: 0,
          why: 'In Go, a name starting with a capital letter is exported. Lower-case names stay private to their package.' },
        { q: 'A teammate writes Wallet{"Ken", 5000}. What is the risk?', o: ['It does not compile', 'Balance becomes a string', 'Adding or reordering fields later breaks or silently changes it', 'It allocates on the heap'], a: 2,
          why: 'Unkeyed literals depend on field order. Keyed literals (Owner: "Ken", Balance: 5000) keep working when fields are added.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> A shopping mall counts visitors per gate. Write a <code>Counter</code> struct with Name and Total, an <code>Add(n int) error</code> method that rejects n ≤ 0, and a <code>Reset()</code> method. Add 120 then 35 visitors and print the total.',
        hint: 'Both methods change the counter, so both need pointer receivers. Return errors.New for a bad n.',
        solution: SOL.code.structs,
        lang: 'javascript'
      }
    },
    'go-interfaces': {
      quiz: [
        { q: 'How does a Go type declare that it satisfies the Notifier interface?', o: ['With the implements keyword', 'It does not: having the methods is enough', 'By embedding Notifier in the struct', 'By registering it in an init function'], a: 1,
          why: 'Satisfaction is implicit. If Email has Send(to, msg string) error, it is a Notifier, even if Email was written before Notifier existed.' },
        { q: 'Send on *fake has a pointer receiver. Which value satisfies Notifier?', o: ['fake{}', 'Both fake{} and &fake{}', 'Neither', '&fake{}'], a: 3,
          why: 'Methods with pointer receivers belong only to the pointer type\'s method set, so only *fake satisfies Notifier. That is why the check uses (*fake)(nil).' },
        { q: 'What is the main benefit of Remind(n Notifier, …) taking an interface?', o: ['Callers can pass Email, SMS or a test fake without changing Remind', 'It makes the call faster', 'It lets Remind change the Email struct', 'It avoids returning an error'], a: 0,
          why: 'Remind depends only on behaviour. New channels and test doubles plug in without touching it.' },
        { q: 'What does var _ Notifier = (*fake)(nil) do?', o: ['Creates a global fake at start-up', 'Disables the interface at run time', 'Fails the build if *fake stops satisfying Notifier', 'Registers fake as the default notifier'], a: 2,
          why: 'It is a compile-time assertion with no run-time cost: assigning to the blank identifier only forces the type check.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> A nightly job saves a CSV report. In production it goes to disk, in tests to memory. Define a small <code>Store</code> interface, a disk version, an in-memory version, and a <code>Backup(s Store, report []byte)</code> function. Add compile-time checks.',
        hint: 'One method is enough: Save(key string, data []byte) error. The memory store changes a map, so give it a pointer receiver.',
        solution: SOL.code.ifaces,
        lang: 'javascript'
      }
    },
    'go-errors': {
      quiz: [
        { q: 'reserve returns fmt.Errorf("reserve %s: %w", item, ErrOutOfStock) and PlaceOrder wraps it with "order %d: %w". What does fmt.Println(err) print for order 42 and matcha?', o: ['out of stock', 'order 42: out of stock', 'order 42: reserve matcha: out of stock', 'reserve matcha: order 42: out of stock'], a: 2,
          why: 'Each layer puts its context in front of the inner message, so the outermost (order 42) comes first.' },
        { q: 'How should the caller test whether the cause was ErrOutOfStock?', o: ['errors.Is(err, ErrOutOfStock)', 'err == ErrOutOfStock', 'strings.Contains(err.Error(), "stock")', 'err.(ErrOutOfStock)'], a: 0,
          why: 'errors.Is walks the wrap chain. A plain == fails because err is the wrapper, and matching text breaks when messages change.' },
        { q: 'A teammate wraps with %v instead of %w. What changes?', o: ['Nothing at all', 'The message is the same, but errors.Is can no longer find ErrOutOfStock', 'The program panics', 'The error becomes nil'], a: 1,
          why: '%v only formats the text. %w also keeps a link to the inner error, which errors.Is and errors.As follow.' },
        { q: 'When is panic the right tool?', o: ['When an item is sold out', 'When a user types a wrong password', 'When a network call times out', 'When the program reaches a state that means a bug, such as a broken invariant'], a: 3,
          why: 'Expected failures are errors that callers handle. panic is for situations that should never happen if the code is correct.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Write <code>findUser(id int) (User, error)</code> that returns a wrapped <code>ErrNotFound</code> for an unknown id. In an HTTP handler, answer 404 for not found and 500 for any other error.',
        hint: 'Wrap with fmt.Errorf("user %d: %w", …). In the handler, a switch with errors.Is keeps the cases readable.',
        solution: SOL.code.errs,
        lang: 'javascript'
      }
    },
    'go-generics': {
      quiz: [
        { q: 'func Max[T cmp.Ordered](a, b T) T is called as Max(2.5, 1.5). What is T?', o: ['int', 'float64', 'any', 'cmp.Ordered'], a: 1,
          why: 'Go infers T from the arguments. Untyped float constants default to float64, so T = float64 and the result is 2.5.' },
        { q: 'Why does Max([]int{1}, nil) fail?', o: ['[]int does not satisfy cmp.Ordered, because slices have no < operator', 'nil is not allowed in generic code', 'Max needs at least three arguments', 'It compiles but panics at run time'], a: 0,
          why: 'The constraint lists the allowed types. The check happens at compile time, so the mistake never reaches production.' },
        { q: 'Map([]int{100, 250}, func(p int) string { return fmt.Sprint(p, "円") }) returns…', o: ['[]int{100, 250}', '[]any{"100円", "250円"}', 'A compile error: U is unknown', '[]string{"100円", "250円"}'], a: 3,
          why: 'T is inferred as int from the slice and U as string from the function, so the result type is []string.' },
        { q: 'When is an interface a better fit than generics?', o: ['When you need the same algorithm on ints and strings', 'When you write a typed set', 'When different types share behaviour through methods, like Notifier.Send', 'Never: generics replaced interfaces'], a: 2,
          why: 'Generics shine for one algorithm over many types. Interfaces describe behaviour that each type implements in its own way.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Write a generic <code>Filter[T any](xs []T, keep func(T) bool) []T</code>. Use it once to keep prices under 1000 yen from [300, 1200, 850, 4000], and once to keep names of 3 letters or fewer.',
        hint: 'Same shape as Map: make a result slice, loop, append when keep(x) is true. T is inferred at each call.',
        solution: SOL.code.generics,
        lang: 'javascript'
      }
    }
  });
})();
