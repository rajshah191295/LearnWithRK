/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (14 + 16 + 8 = 38 endpoints; (2 × 2) + 1 = 5 workers; 5 × 15 = 75 connections;
 * 1 ÷ 0.8 s = 1.25 orders/s). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'project-structure': {
    quiz: [
      { q: 'A router is created with <code>APIRouter(prefix="/books")</code> and has <code>@router.get("/{book_id}")</code>. Which URL does it serve after include_router?',
        o: ['/{book_id}', '/books/{book_id}', '/router/books/{book_id}', '/api/{book_id}'], a: 1,
        why: 'The router prefix is added in front of every route path in it.' },
      { q: 'Which import breaks PaperKite’s layering rule?',
        o: ['routers/books.py imports services.catalog', 'services/catalog.py imports models.book', 'models/book.py imports services.pricing', 'main.py imports routers.books'], a: 2,
        why: 'Imports go routers → services → models. A model importing a service points upward and caused the circular import.' },
      { q: 'Why keep HTTP objects (Request, HTTPException) out of the service layer?',
        o: ['They are slow to import', 'FastAPI forbids it', 'Services must be async', 'So services can be reused from jobs and CLIs and tested as plain functions'], a: 3,
        why: 'A service that knows nothing about HTTP can be called from anywhere; routers translate its results and errors to HTTP.' },
      { q: 'The split gave books 14, orders 16 and members 8 endpoints. How many endpoints did the old main.py have?',
        o: ['38', '30', '24', '22'], a: 0,
        why: '14 + 16 + 8 = 38: the same API, now in three feature routers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a new <code>reviews</code> feature to PaperKite’s layout: a router with prefix <code>/reviews</code> and tag "reviews", a service function <code>add_review</code> that has no HTTP in it, and wire it into <code>create_app()</code>.',
      hint: 'The service raises a plain exception (e.g. BookNotFound); the router turns it into HTTPException(404). main.py only calls include_router.',
      solution: '# app/services/reviews.py\nclass BookNotFound(Exception): ...\n\ndef add_review(session, data):\n    if session.get(Book, data.book_id) is None:\n        raise BookNotFound(data.book_id)\n    ...  # save and return the review\n\n# app/api/routers/reviews.py\nfrom fastapi import APIRouter, HTTPException\nfrom app.services import reviews as svc\n\nrouter = APIRouter(prefix="/reviews", tags=["reviews"])\n\n@router.post("", status_code=201)\ndef post_review(data: ReviewIn, session: SessionDep) -> ReviewOut:\n    try:\n        return svc.add_review(session, data)\n    except svc.BookNotFound:\n        raise HTTPException(status_code=404, detail="Book not found")\n\n# app/main.py: for r in (books, orders, members, reviews): app.include_router(r.router)',
      lang: 'python'
    }
  },
  'settings-secrets': {
    quiz: [
      { q: 'token_minutes has default 30, the .env file says 60, and no environment variable is set. Which value wins?',
        o: ['30', '60', 'None, it is ambiguous', '90'], a: 1,
        why: 'Priority: environment variables > .env file > defaults. Without an env var, the .env value 60 is used.' },
      { q: 'What does <code>print(settings.jwt_secret)</code> show when the field is a SecretStr?',
        o: ['The real secret', 'An empty string', 'A hash of the secret', '**********'], a: 3,
        why: 'SecretStr masks the value in str and repr. get_secret_value() returns the real value when you really need it.' },
      { q: 'A real staging key was committed in a .env file. What comes first?',
        o: ['Rotate the key, then clean up and add prevention', 'Delete the file in a new commit; that is enough', 'Make the repository private and continue', 'Wait to see if anyone used it'], a: 0,
        why: 'The key must be treated as leaked: rotate it at once. Git history keeps the old file even after deletion.' },
      { q: 'Why give <code>jwt_secret</code> no default value?',
        o: ['Defaults are not allowed for strings', 'To make startup faster', 'So a deploy without the secret fails at startup instead of later', 'So it is read from the .env file only'], a: 2,
        why: 'A required field makes a missing secret a clear validation error at boot, while the old version keeps serving.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite adds a payment provider. Add settings for <code>payment_api_key</code> (secret, required), <code>payment_timeout_s</code> (float, default 5.0) and <code>payment_sandbox</code> (bool, default True), and use the key in a function without ever logging it.',
      hint: 'Use SecretStr for the key and call get_secret_value() only at the point of use. Get the settings through the cached get_settings().',
      solution: 'from functools import lru_cache\nfrom pydantic import SecretStr\nfrom pydantic_settings import BaseSettings, SettingsConfigDict\n\nclass Settings(BaseSettings):\n    model_config = SettingsConfigDict(env_file=".env", env_prefix="PK_")\n    payment_api_key: SecretStr\n    payment_timeout_s: float = 5.0\n    payment_sandbox: bool = True\n\n@lru_cache\ndef get_settings() -> Settings:\n    return Settings()\n\ndef auth_header() -> dict[str, str]:\n    key = get_settings().payment_api_key.get_secret_value()\n    return {"Authorization": f"Bearer {key}"}  # never log this dict',
      lang: 'python'
    }
  },
  'docker-workers': {
    quiz: [
      { q: 'Using (2 × cores) + 1 as a start, how many workers for a 2-vCPU VM?',
        o: ['2', '4', '5', '8'], a: 2,
        why: '(2 × 2) + 1 = 5. It is a starting point; measure memory, latency and connections under load.' },
      { q: '5 workers each have a DB pool of up to 15 connections. How many connections can this VM open?',
        o: ['15', '20', '75', '100'], a: 2,
        why: '5 × 15 = 75. A second identical VM would need 150, more than the database’s 100.' },
      { q: 'Why copy requirements.txt and run pip install before <code>COPY app ./app</code>?',
        o: ['So code changes reuse the cached dependency layer', 'Because pip needs the code to install', 'To make the image run as non-root', 'Docker requires that order'], a: 0,
        why: 'Each instruction is a cached layer. Dependencies change rarely; code changes often, so it goes last.' },
      { q: 'On Kubernetes, what is the usual way to use more CPU for the API?',
        o: ['Gunicorn with many workers inside each pod', 'A bigger threadpool', 'One Uvicorn process per container and more replicas', 'Turning off the GIL with an env var'], a: 2,
        why: 'The orchestrator handles restarts, balancing and scaling, and one process per pod keeps limits and probes simple.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a small Python check that, given cores, MB per worker, pool size per worker, VM memory and the DB’s max connections, prints the starting worker count and warns if memory or connections (for N VMs) go over the limits.',
      hint: 'workers = 2 × cores + 1; memory = workers × MB; connections = workers × pool × number of VMs. Compare each with its limit.',
      solution: 'def plan(cores, mb, pool, vm_mb, db_max, vms=1):\n    workers = 2 * cores + 1\n    mem = workers * mb\n    conns = workers * pool * vms\n    print(f"workers={workers} memory={mem}MB conns={conns}")\n    if mem > vm_mb * 0.8:\n        print("warn: memory above 80% of the VM")\n    if conns > db_max:\n        print("warn: too many DB connections; shrink pools or add a pooler")\n    return workers\n\nplan(2, 180, 15, 4096, 100)          # workers=5 memory=900MB conns=75\nplan(2, 180, 15, 4096, 100, vms=2)   # conns=150 -> warning',
      lang: 'python'
    }
  },
  'blocking-incident': {
    quiz: [
      { q: 'Every endpoint is slow, CPU is at 12%, and the last release added a partner call. What is the most likely cause?',
        o: ['The CPU is too small', 'A blocking call inside async def is freezing the event loop', 'The database has no indexes', 'Too many log lines'], a: 1,
        why: 'Low CPU with everything waiting, right after adding an external call, points to a blocked event loop.' },
      { q: 'Each gift order blocks the loop for 0.8 s. How many gift orders per second can one pod finish at most?',
        o: ['0.8', '3', '8', '1.25'], a: 3,
        why: '1 ÷ 0.8 s = 1.25 per second. With 3 arriving per second, the queue grows without end.' },
      { q: 'During the incident, what should the team do first?',
        o: ['Mitigate: turn the feature flag off or roll back', 'Write and deploy the async fix', 'Add more logging and wait', 'Restart all pods every five minutes'], a: 0,
        why: 'Stop the damage first. A flag or rollback is fast and safe; the proper fix follows with tests.' },
      { q: 'Which change best prevents the same bug from shipping again?',
        o: ['Asking reviewers to be more careful', 'Banning the requests library from the company', 'A lint rule in CI that flags blocking calls in async functions', 'Doubling the number of pods'], a: 2,
        why: 'An automatic check (such as ruff’s ASYNC rules) catches the pattern every time, which people cannot promise.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite the v2.14 <code>create_order</code> so the gift-wrap call no longer blocks the loop. Show fix A (async client, created once) and fix B (thread offload), each in a few lines.',
      hint: 'Create httpx.AsyncClient at module level (or in lifespan) and await it; or wrap requests.post with run_in_threadpool from fastapi.concurrency.',
      solution: 'import httpx, requests\nfrom fastapi.concurrency import run_in_threadpool\n\nwrap_client = httpx.AsyncClient(timeout=10)   # created once\n\n@router.post("/orders", status_code=201)\nasync def create_order(order: OrderIn, session: AsyncSessionDep):\n    saved = await orders.save(session, order)\n    if order.gift_wrap:\n        # Fix A: non-blocking client\n        await wrap_client.post(WRAP_URL, json={"order": saved.id})\n        # Fix B (instead of A): keep requests, but in a thread\n        # await run_in_threadpool(requests.post, WRAP_URL,\n        #                         json={"order": saved.id}, timeout=10)\n    return saved',
      lang: 'python'
    }
  }
});
