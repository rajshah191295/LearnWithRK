/* Go track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (order A17; goroutines 1,200 → 27,000, +8,600 an hour; 23:40 + 90 min = 01:10).
 * Model solutions sit under a `code` key so they stay in English. People and companies are fictional. */
(function () {
  var SOL = { code: {
    http: [
      'func health(w http.ResponseWriter, r *http.Request) {',
      '    w.Header().Set("Content-Type", "application/json")',
      '    json.NewEncoder(w).Encode(map[string]string{"status": "ok"})',
      '}',
      '',
      'func main() {',
      '    mux := http.NewServeMux()',
      '    mux.HandleFunc("GET /orders/{id}", getOrder)',
      '    mux.HandleFunc("GET /healthz", health)',
      '    srv := &http.Server{',
      '        Addr:              ":8080",',
      '        Handler:           logged(mux),',
      '        ReadHeaderTimeout: 5 * time.Second,',
      '        WriteTimeout:      10 * time.Second,',
      '    }',
      '    go func() {',
      '        if err := srv.ListenAndServe(); err != http.ErrServerClosed {',
      '            log.Fatal(err)',
      '        }',
      '    }()',
      '    stop := make(chan os.Signal, 1)',
      '    signal.Notify(stop, syscall.SIGTERM, os.Interrupt)',
      '    <-stop',
      '    ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)',
      '    defer cancel()',
      '    srv.Shutdown(ctx)   // finish open requests, refuse new ones',
      '}'
    ].join('\n'),
    leak: [
      'func TestQuoteNoLeak(t *testing.T) {',
      '    before := runtime.NumGoroutine()',
      '    for i := 0; i < 50; i++ {',
      '        ctx, cancel := context.WithTimeout(context.Background(), time.Millisecond)',
      '        quote(ctx)          // bank stub sleeps 20 ms: always times out',
      '        cancel()',
      '    }',
      '    time.Sleep(100 * time.Millisecond)  // let late senders finish',
      '    if after := runtime.NumGoroutine(); after > before+2 {',
      '        t.Fatalf("goroutines: before %d, after %d", before, after)',
      '    }',
      '}'
    ].join('\n'),
    ship: [
      'func ETA(start string, mins int) (string, error) {',
      '    t, err := time.Parse("15:04", start)',
      '    if err != nil {',
      '        return "", fmt.Errorf("start %q: %w", start, err)',
      '    }',
      '    return t.Add(time.Duration(mins) * time.Minute).Format("15:04"), nil',
      '}',
      '',
      'func TestETA(t *testing.T) {',
      '    tests := []struct {',
      '        name, start string',
      '        mins        int',
      '        want        string',
      '        wantErr     bool',
      '    }{',
      '        {"lunch", "12:00", 40, "12:40", false},',
      '        {"midnight", "23:40", 90, "01:10", false},',
      '        {"zero", "09:15", 0, "09:15", false},',
      '        {"bad input", "9am", 30, "", true},',
      '    }',
      '    for _, tt := range tests {',
      '        t.Run(tt.name, func(t *testing.T) {',
      '            got, err := ETA(tt.start, tt.mins)',
      '            if (err != nil) != tt.wantErr || got != tt.want {',
      '                t.Errorf("got %q, %v; want %q", got, err, tt.want)',
      '            }',
      '        })',
      '    }',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-http-service': {
      quiz: [
        { q: 'Which route pattern matches GET /orders/A17 and lets the handler read "A17" with r.PathValue("id")?', o: ['"/orders/:id"', '"GET /orders/{id}"', '"GET /orders/*"', '"/orders?id"'], a: 1,
          why: 'Since Go 1.22, ServeMux patterns can include a method and {name} wildcards. The :id style belongs to other routers.' },
        { q: 'Why set ReadHeaderTimeout on http.Server?', o: ['The zero-value server has no timeouts, so slow clients could hold connections open for ever', 'It makes JSON encoding faster', 'Go requires it to start', 'It limits the size of uploads'], a: 0,
          why: 'Without timeouts, a client that sends headers very slowly ties up a connection and its goroutine. Timeouts protect the service.' },
        { q: 'What is middleware in net/http?', o: ['A separate proxy server', 'A database layer', 'A special Go keyword', 'A function that takes a handler and returns a handler wrapping it'], a: 3,
          why: 'func(http.Handler) http.Handler can run code before and after the inner handler: logging, auth, timing, recovery.' },
        { q: 'The Go field is ID but the JSON key must be "id". How?', o: ['Rename the field to id', 'Write a custom encoder for every type', 'Add the struct tag `json:"id"`', 'JSON keys are always lower-cased automatically'], a: 2,
          why: 'encoding/json only sees exported fields; the tag sets the key name. Renaming to id would make the field invisible to the encoder.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Before go-live, Bento Hop\'s ops team asks for a <code>GET /healthz</code> endpoint for the load balancer and a <b>graceful shutdown</b> on SIGTERM, so deploys do not cut off orders in flight. Add both to the service.',
        hint: 'Run ListenAndServe in a goroutine, wait for the signal on a channel, then call srv.Shutdown with a timeout context.',
        solution: SOL.code.http,
        lang: 'javascript'
      }
    },
    'go-goroutine-leak': {
      quiz: [
        { q: 'Goroutines grow from 1,200 at 18:00 to 27,000 at 21:00 at a steady rate. How many leak per hour?', o: ['25,800', '9,000', '8,600', '27,000'], a: 2,
          why: '27,000 − 1,200 = 25,800 leaked in 3 hours, so 8,600 an hour: one per timed-out quote.' },
        { q: 'Why does the worker goroutine block for ever?', o: ['It sends on an unbuffered channel that nobody receives from any more', 'The bank never answers', 'The garbage collector paused it', 'select picks cases at random'], a: 0,
          why: 'quote returned at the timeout and stopped listening. An unbuffered send needs a receiver, so the late send waits for ever.' },
        { q: 'Which tool showed where the 25,800 goroutines were stuck?', o: ['go vet', 'The goroutine profile from net/http/pprof', 'gofmt', 'The race detector'], a: 1,
          why: 'The goroutine profile groups goroutines by identical stack and counts them, pointing straight at the blocked channel send.' },
        { q: 'Why is passing ctx into callBank better than only adding a buffer?', o: ['It makes the buffer unnecessary in every case', 'It speeds up the bank', 'It removes the need for a select', 'The slow bank call itself stops at the timeout, saving work and API quota'], a: 3,
          why: 'The buffer lets the goroutine finish late; ctx makes it finish on time. Together they free memory and stop wasted calls.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Write a regression test that fails if quote leaks goroutines: call it 50 times with a tiny timeout against a slow bank stub, then compare runtime.NumGoroutine() before and after.',
        hint: 'Give late senders a moment to finish before you count, and allow a small margin for the test runner\'s own goroutines.',
        solution: SOL.code.leak,
        lang: 'javascript'
      }
    },
    'go-ship-service': {
      quiz: [
        { q: 'The naive ETA adds 90 minutes to 23:40 by string maths on hours. What does it return, and what is right?', o: ['01:10, right', '25:10, but 01:10 is right', '24:70, but 00:70 is right', '23:130, but 01:10 is right'], a: 1,
          why: '40 + 90 = 130 minutes is 2 h 10 min, so naive maths gives 25:10. time.Time wraps past midnight to 01:10.' },
        { q: 'Why build with CGO_ENABLED=0 for a FROM scratch image?', o: ['It enables the race detector', 'It makes the binary larger but faster', 'It gives a static binary that needs no C libraries, which scratch does not have', 'It is required for go test'], a: 2,
          why: 'scratch is empty: no libc. A pure-Go static binary runs there as the only file in the image.' },
        { q: 'time.LoadLocation("Asia/Tokyo") works on your laptop but fails in the scratch container. The simplest fix?', o: ['import _ "time/tzdata" to embed the zone database', 'Use UTC and add 9 hours by hand', 'Run the container as root', 'Switch to a bigger CPU'], a: 0,
          why: 'scratch has no zoneinfo files. Embedding tzdata makes the binary self-contained; adding 9 hours by hand is fragile code.' },
        { q: 'What does a table-driven test give you?', o: ['Automatic test data from production', 'Faster compilation', 'Tests that never fail', 'Cases as data with one shared test body, and named subtests via t.Run'], a: 3,
          why: 'Adding a case is one line, the failure output names the case (TestETA/midnight), and the logic is written once.' }
      ],
      tryit: {
        task: '<b>What would you do?</b> Rewrite <code>ETA</code> to return an error for bad input like "9am", and extend the table with a zero-minute case and a bad-input case. Make every row pass.',
        hint: 'time.Parse returns an error for text that does not match the "15:04" layout. Add a wantErr column to the table.',
        solution: SOL.code.ship,
        lang: 'javascript'
      }
    }
  });
})();
