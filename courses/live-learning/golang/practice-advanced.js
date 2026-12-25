/* Go track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (calls of 120 / 80 / 200 ms; channel buffer 3, ids 101–105; 300 ms timeout).
 * Model solutions sit under a `code` key so they stay in English. People and companies are fictional. */
(function () {
  var SOL = { code: {
    goroutines: [
      'func checkAll(urls []string) []int {',
      '    codes := make([]int, len(urls))',
      '    var wg sync.WaitGroup',
      '    for i, u := range urls {',
      '        wg.Add(1)',
      '        go func() {',
      '            defer wg.Done()',
      '            resp, err := http.Get(u)',
      '            if err != nil {',
      '                return            // codes[i] stays 0',
      '            }',
      '            resp.Body.Close()',
      '            codes[i] = resp.StatusCode  // own slot: no race',
      '        }()',
      '    }',
      '    wg.Wait()',
      '    return codes',
      '}'
    ].join('\n'),
    channels: [
      'func main() {',
      '    jobs := make(chan string, 10)',
      '    results := make(chan string)',
      '    var wg sync.WaitGroup',
      '    for w := 1; w <= 3; w++ {          // 3 workers',
      '        wg.Add(1)',
      '        go func() {',
      '            defer wg.Done()',
      '            for f := range jobs {',
      '                results <- fmt.Sprint("worker ", w, ": ", f)',
      '            }',
      '        }()',
      '    }',
      '    go func() {',
      '        for i := 1; i <= 6; i++ {',
      '            jobs <- fmt.Sprintf("photo-%d.jpg", i)',
      '        }',
      '        close(jobs)                    // sender closes',
      '    }()',
      '    go func() { wg.Wait(); close(results) }()',
      '    for r := range results {',
      '        fmt.Println(r)                 // 6 lines',
      '    }',
      '}'
    ].join('\n'),
    sync: [
      'type Cache struct {',
      '    mu sync.RWMutex',
      '    m  map[string]string',
      '}',
      '',
      'func (c *Cache) Get(k string) (string, bool) {',
      '    c.mu.RLock()',
      '    defer c.mu.RUnlock()',
      '    v, ok := c.m[k]',
      '    return v, ok',
      '}',
      '',
      'func (c *Cache) Load(ctx context.Context, k string) (string, error) {',
      '    if v, ok := c.Get(k); ok {',
      '        return v, nil',
      '    }',
      '    ctx, cancel := context.WithTimeout(ctx, 300*time.Millisecond)',
      '    defer cancel()',
      '    v, err := fetchFromDB(ctx, k)     // must honour ctx',
      '    if err != nil {',
      '        return "", fmt.Errorf("load %s: %w", k, err)',
      '    }',
      '    c.mu.Lock()',
      '    c.m[k] = v',
      '    c.mu.Unlock()',
      '    return v, nil',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-goroutines': {
      quiz: [
        { q: 'Three calls take 120, 80 and 200 ms. About how long do they take one by one, and started as goroutines with a WaitGroup?', o: ['200 ms and 400 ms', '400 ms and 133 ms', '400 ms and 200 ms', '400 ms and 400 ms'], a: 2,
          why: 'One by one the times add up (400 ms). Concurrently the wait ends when the slowest finishes (200 ms).' },
        { q: 'main starts goroutines and returns without wg.Wait(). What happens to them?', o: ['They are stopped when the program exits', 'They keep running in the background', 'main waits for them automatically', 'They are moved to a new process'], a: 0,
          why: 'When main returns, the whole program ends, including every goroutine still running. Wait (or another sync) keeps main alive.' },
        { q: 'Where should wg.Add(1) go?', o: ['Inside the goroutine, as its first line', 'In the caller, before the go statement', 'After wg.Wait()', 'Only once, after the loop'], a: 1,
          why: 'If Add runs inside the goroutine, Wait might run first and see a zero counter. Add before go, Done (deferred) inside.' },
        { q: 'Each goroutine writes results[i] for its own i. Why is that safe without a lock?', o: ['Slices are thread-safe in Go', 'The race detector fixes it at run time', 'Goroutines never run at the same time', 'Different elements are different memory, so no two goroutines write the same place'], a: 3,
          why: 'A data race needs two goroutines touching the same memory with at least one write. Separate slots do not overlap. Appending to a shared slice would race.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> An ops team wants to check 20 internal URLs every minute. Write <code>checkAll(urls []string) []int</code> that fetches them all at the same time and returns the HTTP status codes in the same order (0 for a failed call).',
        hint: 'Make the result slice first, one goroutine per URL writing its own index, and a WaitGroup. Close each response body.',
        solution: SOL.code.goroutines,
        lang: 'javascript'
      }
    },
    'go-channels': {
      quiz: [
        { q: 'jobs := make(chan int, 3) already holds 101, 102 and 103. What does jobs <- 104 do?', o: ['Drops 101 to make room', 'Panics: channel full', 'Blocks until a receiver takes a value', 'Returns an error'], a: 2,
          why: 'A send on a full buffered channel waits. This back-pressure slows a fast producer down to the speed of the consumer.' },
        { q: 'What is special about an unbuffered channel like done := make(chan string)?', o: ['A send waits until a receiver takes the value: a hand-off', 'It can hold one value', 'It never blocks', 'Only one goroutine may ever use it'], a: 0,
          why: 'With no buffer the sender and receiver meet. That makes it a synchronisation point as well as a way to pass data.' },
        { q: 'Who should close a channel?', o: ['Any receiver, when it is done', 'The garbage collector', 'Every goroutine that uses it', 'The sender, once it will send no more values'], a: 3,
          why: 'Receivers cannot know whether more values are coming, and sending on a closed channel panics. So the (single) sender closes.' },
        { q: 'In the select loop, what does case <-timeout give you?', o: ['It cancels the printer goroutine', 'A way to stop waiting if no label arrives within 2 s', 'Faster printing', 'A retry of the last job'], a: 1,
          why: 'select runs whichever case is ready first. time.After makes a channel that delivers a value after the duration, so a stuck printer cannot hang main.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Resize 6 photos with exactly 3 workers. Build a worker pool: a jobs channel, a results channel, 3 goroutines, and close everything correctly so the final range loop ends.',
        hint: 'The producer closes jobs. A separate goroutine waits on a WaitGroup for the workers and then closes results.',
        solution: SOL.code.channels,
        lang: 'javascript'
      }
    },
    'go-sync-context': {
      quiz: [
        { q: 'Two goroutines run views++ at the same moment, starting from 41. What can the result be?', o: ['Always 43', '42 or 43: one update can be lost', 'Always 42', 'The program refuses to compile'], a: 1,
          why: 'views++ is read, add, write. If both read 41 before either writes, both write 42 and one increment is lost.' },
        { q: 'How do you find data races before customers do?', o: ['go vet ./...', 'go mod verify', 'go test -race ./... (and run it in CI)', 'gofmt -race'], a: 2,
          why: 'The -race flag on go test (or go run / go build) adds the race detector, which reports unsynchronised access on paths that actually run.' },
        { q: 'A request context has a 300 ms timeout. What happens to a database query using it when the time is up?', o: ['ctx.Done() closes and the driver stops the query with an error', 'The query is force-killed by the Go runtime', 'Nothing: the timeout only affects logging', 'The program panics'], a: 0,
          why: 'Cancellation is cooperative: Done closes, and code that watches ctx (like database/sql drivers) returns early. Code that ignores ctx keeps running.' },
        { q: 'Why call defer cancel() right after context.WithTimeout?', o: ['It starts the timer', 'It makes the timeout longer', 'It is only needed in tests', 'It frees the context\'s resources as soon as the work is done, even before the deadline'], a: 3,
          why: 'Without cancel, the timer and context stay alive until the deadline or the parent ends. go vet reports a lost cancel.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Build a small read-through cache: <code>Get</code> reads under a read lock, <code>Load</code> falls back to the database with a 300 ms timeout and stores the result under a write lock.',
        hint: 'sync.RWMutex allows many readers or one writer. Never hold the lock while calling the database.',
        solution: SOL.code.sync,
        lang: 'javascript'
      }
    }
  });
})();
