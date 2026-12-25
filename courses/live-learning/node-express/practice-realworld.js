/* Node.js & Express APIs track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'prod-hardening': {
    quiz: [
      { q: 'The load balancer keeps idle connections for 60 s, and Node’s keepAliveTimeout is the default 5 s. What can happen?', o: ['Nothing: they are independent', 'Occasional 502s when the balancer reuses a socket Node already closed', 'Every request is slower', 'The balancer refuses to start'], a: 1,
        why: 'Node closes first, the balancer sends on the dead socket and reports 502. Make Node’s keep-alive timeout longer than the balancer’s.' },
      { q: 'The API is used only by https://shop.komorebi.example with cookies. Which CORS setting fits?', o: ['origin: "*" with credentials', 'No CORS middleware at all', 'origin: ["https://shop.komorebi.example"], credentials: true', 'Reflect whatever Origin the request sends'], a: 2,
        why: 'Allow exactly the shop’s origin. "*" cannot be combined with credentials, and reflecting any origin lets every site in.' },
      { q: 'Without trust proxy, what does req.ip show behind a load balancer?', o: ['The load balancer’s address', 'The visitor’s address', 'Always 127.0.0.1', 'undefined'], a: 0,
        why: 'The TCP connection comes from the balancer. trust proxy tells Express to read the client address from X-Forwarded-For.' },
      { q: 'A client posts a 50 MB JSON body to an API with express.json({ limit: \'20kb\' }). What does it get?', o: ['201', '400', '500', '413 Payload Too Large'], a: 3,
        why: 'The parser refuses bodies over the limit before parsing them, with 413.' }
    ],
    tryit: {
      task: '<b>Review this setup.</b> An API has <code>app.use(cors())</code>, <code>app.use(express.json({ limit: \'50mb\' }))</code>, no helmet, <code>app.set(\'trust proxy\', true)</code> behind exactly one load balancer, and default server timeouts behind a 60 s idle balancer. Write the hardened version and one comment per change.',
      hint: 'Six changes: CORS allow-list, smaller body limit, helmet, trust proxy 1, keepAliveTimeout above 60 s, and a requestTimeout. Add npm audit to CI as a seventh.',
      solution: [
        "app.use(helmet());                                   // security headers",
        "app.use(cors({ origin: ['https://app.example.jp'] })); // only our front end",
        "app.use(express.json({ limit: '100kb' }));          // real payloads are small",
        "app.set('trust proxy', 1);                           // exactly one proxy hop",
        '',
        'const server = app.listen(port);',
        'server.keepAliveTimeout = 65_000;   // longer than the LB idle timeout (60 s)',
        'server.requestTimeout = 30_000;     // cut off slow or stuck clients',
        '// CI: npm ci && npm audit --omit=dev --audit-level=high'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'memory-leak': {
    quiz: [
      { q: 'Memory grows about 120 MB a day from 300 MB, with a 1,024 MB limit, while traffic is flat. What is the most likely cause?', o: ['Normal growth from more users', 'A leak: something is kept forever', 'The garbage collector is turned off', 'The container limit is too high'], a: 1,
        why: 'Steady growth with flat traffic means objects stay reachable. More memory only delays the crash (here to about day 7).' },
      { q: 'Which tool shows which objects grew between two moments?', o: ['npm audit', 'Comparing two heap snapshots', 'process.uptime()', 'The access log'], a: 1,
        why: 'The comparison view lists constructors by added count and size, such as Map (priceCache) +9,240 entries.' },
      { q: 'Why did priceCache grow without limit?', o: ['The key was the full URL, so tracking parameters made almost every request a new key, and nothing was ever removed', 'Prices were too large', 'The Map was garbage collected too often', 'The cache was stored in Redis'], a: 0,
        why: 'Unbounded keys plus no eviction equals a leak. Key by book id and bound the cache.' },
      { q: 'What makes the fixed cache safe?', o: ['A bigger container', 'Restarting nightly', 'Logging every key', 'A maximum number of entries plus a TTL'], a: 3,
        why: 'An LRU cache with max 5,000 entries and a 10-minute TTL cannot grow past its bound.' }
    ],
    tryit: {
      task: '<b>Find the leak.</b> This middleware is added once: <code>app.use((req, res, next) => { process.on(\'warning\', w => log(req.id, w)); next(); })</code>. Explain why memory grows, what Node prints after a while, and write a fixed version.',
      hint: 'Every request adds a listener to a long-lived object, and the listener’s closure keeps req alive. Node warns when one emitter gets more than 10 listeners for the same event.',
      solution: [
        '// Leak: each request adds a new listener to the global process object.',
        '// The closure keeps req (and everything it references) reachable forever.',
        '// Node prints MaxListenersExceededWarning after 10 listeners.',
        '',
        '// Fix: register once, outside the request path,',
        '// and read the request id from AsyncLocalStorage if needed.',
        "process.on('warning', (w) => {",
        '  log(als.getStore()?.id ?? null, w);',
        '});'
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'graceful-shutdown': {
    quiz: [
      { q: 'Without a SIGTERM handler, what happens to the 5 in-flight requests when the pod is stopped?', o: ['They finish normally', 'They move to another pod', 'They are cut off, so clients see errors', 'They are queued until restart'], a: 2,
        why: 'Node exits at once on an unhandled SIGTERM. With 8 pods × 5 requests, that was about 40 failed requests per deploy.' },
      { q: 'What does making /ready return 503 achieve?', o: ['It restarts the pod', 'The load balancer stops sending new requests to this pod', 'It closes the database', 'It speeds up in-flight requests'], a: 1,
        why: 'Readiness controls traffic. A draining pod is alive but should not get new work.' },
      { q: 'Why exit with a deadline of 25 s?', o: ['It is the Node default', 'To exit on our own terms before the platform’s 30 s grace period ends in SIGKILL', 'So requests run faster', 'Because server.close() needs it'], a: 1,
        why: 'A stuck request should not keep the pod until SIGKILL. A deadline lets you log and exit cleanly first.' },
      { q: 'The container starts with CMD ["npm", "start"]. What can go wrong on shutdown?', o: ['npm may not forward SIGTERM, so Node never runs its handler', 'npm ignores NODE_ENV', 'Nothing', 'npm restarts the app'], a: 0,
        why: 'Run node directly as the main process (exec-form CMD), or use an init process such as tini.' }
    ],
    tryit: {
      task: '<b>Write a shutdown module.</b> Export <code>graceful(server, { onClose, timeoutMs })</code> that, on SIGTERM or SIGINT, runs once: sets a flag your /ready route can read, calls <code>server.close()</code>, awaits <code>onClose()</code>, exits 0, and exits 1 if <code>timeoutMs</code> passes first.',
      hint: 'Guard against running twice with a boolean. Wrap server.close in a Promise. Use .unref() on the deadline timer.',
      solution: [
        'function graceful(server, { onClose = async () => {}, timeoutMs = 25_000 } = {}) {',
        '  const state = { shuttingDown: false };',
        '  const stop = async (signal) => {',
        '    if (state.shuttingDown) return;',
        '    state.shuttingDown = true;',
        '    console.log(`${signal}: draining`);',
        '    setTimeout(() => process.exit(1), timeoutMs).unref();',
        '    await new Promise((resolve) => server.close(resolve));',
        '    await onClose();',
        '    process.exit(0);',
        '  };',
        "  process.on('SIGTERM', stop);",
        "  process.on('SIGINT', stop);",
        '  return state;',
        '}',
        '',
        'const state = graceful(server, { onClose: () => db.end() });',
        "app.get('/ready', (req, res) => res.sendStatus(state.shuttingDown ? 503 : 200));"
      ].join('\n'),
      lang: 'javascript'
    }
  },
  'deploying': {
    quiz: [
      { q: 'Why build the image once and promote the same image from staging to production?', o: ['It saves disk space', 'Production then runs exactly the code that was tested', 'Registries only allow one build', 'Docker requires it'], a: 1,
        why: 'Rebuilding can pick up different dependencies or code. Promote one image, tagged with the commit, and change only the environment.' },
      { q: 'Which line makes the container run as a non-root user?', o: ['ENV NODE_ENV=production', 'EXPOSE 8080', 'USER node', 'WORKDIR /app'], a: 2,
        why: 'The official Node images include a user named node. Running as non-root limits damage if the app is compromised.' },
      { q: 'New pods show 4% errors against a 1% gate during a rolling deploy. What is the right move?', o: ['Finish the rollout and fix later', 'Stop and roll back to the previous image tag', 'Add more replicas', 'Restart the old pods'], a: 1,
        why: 'Gates exist to stop bad releases early. The previous image is still in the registry, so rollback takes minutes.' },
      { q: 'In a container platform, how should a Node API use multiple CPU cores?', o: ['Run more replicas, one process per container', 'Always use the cluster module inside each container', 'Use worker threads for every request', 'It cannot'], a: 0,
        why: 'The orchestrator already scales, restarts and balances containers. One process each keeps signals, limits and health checks simple.' }
    ],
    tryit: {
      task: '<b>Write the .dockerignore and the release checklist.</b> List what must stay out of the image, and write five checks for “ready to roll out to production”.',
      hint: 'Think of secrets, things rebuilt inside the image, and things only useful on a laptop. For the checklist: tests, image, migrations, gates, rollback.',
      solution: [
        '# .dockerignore',
        'node_modules',
        '.env',
        '.env.*',
        '.git',
        'coverage',
        '*.log',
        '',
        '# Release checklist',
        '# 1. CI green: tests, lint, npm audit (no high)',
        '# 2. One image, tagged with the commit SHA, already passed staging',
        '# 3. DB migrations backward compatible (expand first, contract later)',
        '# 4. Gates: error rate < 1%, p95 latency within target during rollout',
        '# 5. Rollback: previous tag known, one command to redeploy it'
      ].join('\n'),
      lang: 'dockerfile'
    }
  }
});
