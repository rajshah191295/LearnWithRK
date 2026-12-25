/* API Design track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Resources & methods',
      rows: [
        ['Paths', 'Plural nouns, lowercase, hyphens: <code>/orders/{orderId}/items</code>; nest one level at most'],
        ['GET', 'Read; safe and idempotent; cacheable'],
        ['POST', 'Create or run a process; not idempotent (add an Idempotency-Key)'],
        ['PUT / PATCH', 'Replace whole (idempotent) / change part (idempotent only if it sets values)'],
        ['DELETE', 'Remove; idempotent (a second call may return 404)'],
        ['Query string', 'Filters, sort, paging on collections: <code>?status=paid&amp;sort=-createdAt,id</code>']
      ]
    },
    {
      h: 'Status codes',
      rows: [
        ['200 / 201 / 204', 'OK with body / created + Location / done, no body'],
        ['304', 'Not Modified: conditional GET with an ETag'],
        ['400 / 422', 'Malformed request / well-formed but breaks a rule'],
        ['401 / 403 / 404', 'Who are you? / not allowed / no such resource'],
        ['409 / 429', 'Conflicts with current state / too many requests (+ Retry-After)'],
        ['500 / 503', 'Server bug / overloaded or in maintenance (retry later)']
      ]
    },
    {
      h: 'Shapes & errors',
      rows: [
        ['Naming', 'One style for every field (camelCase or snake_case)'],
        ['Ids & enums', 'Ids are opaque strings; states are readable strings that may grow'],
        ['Dates & money', 'ISO 8601 with offset; integer minor units + currency code'],
        ['Problem details', 'RFC 9457 <code>application/problem+json</code>: type, title, status, detail, instance'],
        ['Field errors', 'An extension list with a JSON Pointer per bad field']
      ]
    },
    {
      h: 'Collections & contracts',
      rows: [
        ['Cursor paging', 'Opaque nextCursor; stable under inserts; fast at any depth'],
        ['Offset paging', 'Fine for small, stable lists that need page numbers'],
        ['Stable sort', 'End every sort with a unique key (id)'],
        ['Allow-list', 'Only indexed filters and sorts; unknown ones get 400'],
        ['OpenAPI', 'One spec → docs, mocks, typed clients, validation, CI contract tests']
      ]
    },
    {
      h: 'Evolution & reliability',
      rows: [
        ['Additive change', 'New optional fields and endpoints ship in place; clients ignore unknown fields'],
        ['Breaking change', 'Rename, remove, new required input, type change → new version'],
        ['Deprecation / Sunset', 'RFC 9745 / RFC 8594 headers, plus a migration link and usage tracking'],
        ['Idempotency-Key', 'Client-made key per operation; server replays the saved response'],
        ['Rate limits', 'Token bucket per key; 429 + Retry-After; clients back off with jitter'],
        ['Webhooks', 'Signed (HMAC + timestamp), retried, at-least-once: dedupe by event id']
      ]
    },
    {
      h: 'Choosing a style',
      rows: [
        ['REST', 'Public and partner APIs; HTTP caching; simplest tooling'],
        ['GraphQL', 'Apps with many screens; client picks fields; watch N+1 and query cost'],
        ['gRPC', 'Internal service-to-service; protobuf over HTTP/2; streaming'],
        ['Review', 'Same short checklist for every endpoint, on the spec, before code']
      ]
    }
  ],
  project: {
    title: 'Design the Fern Market Bookings API',
    intro: 'Fern Market wants customers to book in-store tasting sessions from its app. You will write the OpenAPI contract first, as you would for a client review, and check it against the track’s checklist before any code exists.',
    steps: [
      '<b>Resources.</b> Model sessions, bookings and customers. Write the paths: list and read sessions, create, read and cancel a booking, list a customer’s bookings.',
      '<b>Methods and codes.</b> Give every operation its method, success code (200, 201 + Location, 204) and error codes (400/422, 401, 403, 404, 409 when a session is full).',
      '<b>Shapes.</b> Define <code>Session</code>, <code>Booking</code>, <code>Money</code> and <code>Problem</code> in components. Use string ids, ISO 8601 times with +09:00, and a status enum.',
      '<b>Collections.</b> Add cursor paging to <code>GET /sessions</code> with filters <code>storeId</code> and <code>startsAfter</code> and <code>sort=startsAt,id</code>.',
      '<b>Safety.</b> Require an <code>Idempotency-Key</code> header on booking creation, document 429 with Retry-After, and add a bearer security scheme with scopes.',
      '<b>Events.</b> Describe a <code>booking.cancelled</code> webhook payload and its signature header in prose or as a schema.',
      '<b>Review.</b> Run the nine-item checklist from the last lesson on your own file and fix what fails.'
    ],
    starter: [
      'openapi: 3.1.0',
      'info:',
      '  title: Fern Market Bookings API',
      '  version: 0.1.0',
      'paths:',
      '  /sessions:',
      '    get:',
      '      operationId: listSessions',
      '      # TODO: limit, cursor, storeId, startsAfter, sort',
      '      responses:',
      '        "200": { description: A page of sessions }',
      '  /bookings:',
      '    post:',
      '      operationId: createBooking',
      '      # TODO: Idempotency-Key header, request body',
      '      responses:',
      '        "201": { description: Booking created }',
      'components:',
      '  schemas:',
      '    Session:',
      '      type: object',
      '      required: [id, startsAt, seatsLeft]',
      '      properties:',
      '        id: { type: string }',
      '        startsAt: { type: string, format: date-time }',
      '        seatsLeft: { type: integer, minimum: 0 }'
    ].join('\n'),
    lang: 'yaml',
    done: [
      'Every path is a plural noun; no verbs in URLs',
      'Every operation has an operationId, a success code and documented error codes',
      'All errors use one Problem schema (application/problem+json)',
      'GET /sessions pages with a cursor and a stable sort ending in id',
      'POST /bookings requires Idempotency-Key and returns 201 with a Location header',
      'Times are ISO 8601 date-time strings; money uses amount + currency',
      'The file passes an OpenAPI validator or linter without errors'
    ],
    stretch: [
      'Start a mock server from your file and call it from curl or a small script.',
      'Write v2 of one endpoint with a breaking change and the Deprecation and Sunset headers v1 would send.',
      'Generate a typed client from the spec and use it to list sessions.'
    ]
  }
};
