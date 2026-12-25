/* Go track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. The starter sits under a `code` key so it stays in English. */
var TGOLANG_STARTER = { code: [
  '// main.go · Rice Cooker Repairs (fictional) · ticket API starter',
  'package main',
  '',
  'import (',
  '    "encoding/json"',
  '    "log"',
  '    "net/http"',
  '    "sync"',
  ')',
  '',
  'type Ticket struct {',
  '    ID     string `json:"id"`',
  '    Model  string `json:"model"`',
  '    Status string `json:"status"` // received | repairing | done',
  '}',
  '',
  'type Store struct {',
  '    mu sync.Mutex',
  '    m  map[string]Ticket',
  '}',
  '',
  '// TODO: Get(id) (Ticket, bool) and Put(t Ticket) with the mutex',
  '',
  'func main() {',
  '    st := &Store{m: map[string]Ticket{',
  '        "T1": {ID: "T1", Model: "RC-10", Status: "repairing"},',
  '    }}',
  '    mux := http.NewServeMux()',
  '    mux.HandleFunc("GET /tickets/{id}", func(w http.ResponseWriter, r *http.Request) {',
  '        // TODO: look up r.PathValue("id"), 404 if missing',
  '        json.NewEncoder(w).Encode(st.m["T1"])',
  '    })',
  '    // TODO: POST /tickets, timeouts, logging middleware, graceful shutdown',
  '    log.Fatal(http.ListenAndServe(":8080", mux))',
  '}'
].join('\n') };

window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Basics and tools',
      rows: [
        ['package main + func main', 'The entry point of a program'],
        ['go mod init example.com/app', 'Start a module (writes go.mod)'],
        ['go run . · go build', 'Compile and run now · compile to one binary'],
        ['go test ./... · go vet ./...', 'Run tests · report suspicious code'],
        ['gofmt / goimports', 'Standard formatting · add and remove imports'],
        ['GOOS=linux GOARCH=arm64 go build', 'Cross-compile for another OS and CPU']
      ]
    },
    {
      h: 'Types and collections',
      rows: [
        ['var x int · x := 3', 'Declare with a type · declare and infer (in functions)'],
        ['Zero values', '0 · "" · false · nil for pointers, slices, maps, channels'],
        ['float64(n)', 'Conversions are always written out'],
        ['make([]T, 0, n) · append(s, v)', 'Slice with room for n · add (assign the result)'],
        ['s[i:j]', 'New slice over the same array'],
        ['v, ok := m[k] · delete(m, k)', 'Lookup with presence check · remove a key']
      ]
    },
    {
      h: 'Structs, interfaces, errors',
      rows: [
        ['type T struct { … }', 'A named group of fields'],
        ['func (t *T) M()', 'Method with a pointer receiver: can change t'],
        ['type I interface { M() }', 'Satisfied implicitly by any type with M()'],
        ['Capital first letter', 'Exported: visible outside the package'],
        ['fmt.Errorf("ctx: %w", err)', 'Wrap an error with context'],
        ['errors.Is · errors.As', 'Find a value · find a type in the wrap chain']
      ]
    },
    {
      h: 'Concurrency',
      rows: [
        ['go f()', 'Run f in a new goroutine'],
        ['sync.WaitGroup', 'Add before go, defer Done inside, Wait to join'],
        ['make(chan T) · make(chan T, n)', 'Hand-off channel · buffered channel'],
        ['close(ch) · for v := range ch', 'Sender says "no more" · receive until closed'],
        ['select { case …: }', 'Wait on several channels; add a timeout case'],
        ['sync.Mutex · go test -race', 'Guard shared data · detect data races']
      ]
    },
    {
      h: 'Services in production',
      rows: [
        ['mux.HandleFunc("GET /x/{id}", h)', 'Method + wildcard routing (Go 1.22+)'],
        ['r.PathValue("id")', 'Read a wildcard from the URL'],
        ['context.WithTimeout(ctx, d)', 'Deadline that stops downstream work; defer cancel()'],
        ['http.Server{ReadHeaderTimeout: …}', 'Always set server timeouts'],
        ['srv.Shutdown(ctx)', 'Graceful stop on SIGTERM'],
        ['import _ "time/tzdata"', 'Embed time zones (Asia/Tokyo) for scratch images']
      ]
    }
  ],
  project: {
    title: 'Repair-Ticket API for a Small Shop',
    intro: 'Rice Cooker Repairs (fictional), a small shop in Osaka, wants customers to check repair status online. You build a tiny JSON API with only the standard library, safe for concurrent requests and ready to ship in a small container.',
    steps: [
      '<b>Store.</b> Add Get(id) and Put(t) methods to Store. Lock the mutex in both, because every request runs in its own goroutine.',
      '<b>Read.</b> Make GET /tickets/{id} use r.PathValue("id"): 200 with JSON when found, 404 with a short message when not.',
      '<b>Create.</b> Add POST /tickets that decodes a Ticket from the body, rejects an empty model with 400, assigns an id and returns 201.',
      '<b>Errors.</b> Define ErrNotFound and wrap it with fmt.Errorf("ticket %s: %w", …); map it to 404 with errors.Is in one place.',
      '<b>Middleware.</b> Wrap the mux with a logging middleware that writes one log/slog line per request (method, path, status, duration).',
      '<b>Harden.</b> Replace http.ListenAndServe with an http.Server that has ReadHeaderTimeout and WriteTimeout, and shut it down gracefully on SIGTERM.',
      '<b>Test.</b> Write table-driven tests with httptest.NewRecorder for 200, 404, 400 and 201, and run go test -race ./... .',
      '<b>Ship.</b> Write a two-stage Dockerfile (CGO_ENABLED=0, FROM scratch) and check the image size.'
    ],
    starter: TGOLANG_STARTER.code,
    lang: 'javascript',
    done: [
      'GET /tickets/T1 returns 200 with {"id":"T1","model":"RC-10","status":"repairing"}',
      'GET /tickets/NOPE returns 404, and POST with an empty model returns 400',
      'go test -race ./... passes with at least four table rows',
      'Every request writes exactly one structured log line',
      'The server has timeouts and finishes open requests on SIGTERM',
      'The container image is built FROM scratch and starts with one binary'
    ],
    stretch: [
      'Add a status filter: GET /tickets?status=repairing, using a generic Filter function.',
      'Pass r.Context() into a fake slow repository and return 503 when it times out after 300 ms.',
      'Add a /healthz endpoint and an "updated at" field shown in Japan time (JST).',
      'Store tickets in SQLite or PostgreSQL behind the same Store interface, and keep the in-memory version for tests.'
    ]
  }
};
