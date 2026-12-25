/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (3 × 310 ms = 930 ms; 40 + 800 = 840 ms; exp = iat + 1,800 s). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'async-sync': {
    quiz: [
      { q: 'Three requests each do 10 ms of work and a 300 ms <code>requests.get</code> inside an <b>async def</b> endpoint. When does the third finish?',
        o: ['About 310 ms', 'About 330 ms', 'About 930 ms', 'About 300 ms'], a: 2,
        why: 'requests.get blocks the event loop, so the three run one after another: 3 × 310 = 930 ms. Every other request on the worker waits too.' },
      { q: 'The same code as a plain <b>def</b> endpoint. What does FastAPI do with it?',
        o: ['Runs it in a threadpool, so the blocking calls overlap', 'Runs it on the event loop, blocking it', 'Refuses to start: blocking code needs async', 'Starts a new process per request'], a: 0,
        why: 'Plain def endpoints run in worker threads (40 by default), so blocking I/O does not freeze the loop.' },
      { q: 'Which library call is safe to use inside <code>async def</code>?',
        o: ['time.sleep(1)', 'requests.get(url)', 'psycopg2 cursor.execute(sql)', 'await httpx.AsyncClient().get(url)'], a: 3,
        why: 'Only awaitable, non-blocking calls let the loop switch to other work. The others block the thread.' },
      { q: 'An endpoint resizes large images (pure CPU, 2 s each). Best home for that work?',
        o: ['async def, because async is faster', 'A process pool or a separate worker service', 'A BackgroundTask in async def', 'A bigger threadpool'], a: 1,
        why: 'CPU-bound Python work is limited by the GIL in threads and blocks the loop in async code; separate processes or a worker service scale it properly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite’s <code>async def stock(isbn)</code> calls a supplier with <code>requests.get</code> and the whole API slows down at peak. Give two fixes: one that keeps <code>async def</code>, and one that does not.',
      hint: 'Either switch to an awaitable client created once, or make the endpoint a plain def so it runs in a thread.',
      solution: 'import httpx, requests\nfrom fastapi import FastAPI\n\napp = FastAPI()\nclient = httpx.AsyncClient(timeout=5)\nURL = "https://supplier.example/stock/"\n\n# Fix 1: keep async, await a non-blocking client\n@app.get("/stock/{isbn}")\nasync def stock(isbn: str):\n    r = await client.get(URL + isbn)\n    return r.json()\n\n# Fix 2: plain def, FastAPI runs it in the threadpool\n@app.get("/stock-sync/{isbn}")\ndef stock_sync(isbn: str):\n    return requests.get(URL + isbn, timeout=5).json()',
      lang: 'python'
    }
  },
  'background-tasks': {
    quiz: [
      { q: 'Saving takes 40 ms and the email 800 ms. With BackgroundTasks, how long does the client wait?',
        o: ['840 ms', '800 ms', 'About 40 ms', '0 ms'], a: 2,
        why: 'The response is sent after the endpoint returns (40 ms); the email runs afterwards.' },
      { q: 'When does a function passed to <code>tasks.add_task</code> run?',
        o: ['Immediately, in parallel with the endpoint', 'After the response has been sent', 'At the next server restart', 'Only if the client polls for it'], a: 1,
        why: 'add_task records the call; FastAPI runs the tasks after sending the response.' },
      { q: 'The worker is restarted by a deploy while a receipt task is running. What happens?',
        o: ['The task is lost: there is no storage and no retry', 'The task moves to another worker', 'FastAPI retries it on startup', 'The client receives a 500'], a: 0,
        why: 'Background tasks live in the memory of one process. Use a queue (Celery, RQ, arq) for work that must survive restarts.' },
      { q: 'Which job belongs in a durable task queue rather than BackgroundTasks?',
        o: ['Writing a debug log line', 'Refreshing a small cache', 'Sending a “thanks for visiting” email', 'Generating and emailing the monthly invoice PDF to each customer'], a: 3,
        why: 'Invoices must not be lost, take time and may need retries: a queue with separate workers fits.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After a review is posted, PaperKite wants to (1) write an analytics event and (2) recompute the book’s average rating. Use BackgroundTasks for both, make sure failures are logged, and return 201 right away.',
      hint: 'add_task can be called more than once; tasks run in order. Wrap the body of each task in try/except with log.exception.',
      solution: 'import logging\nfrom fastapi import BackgroundTasks, FastAPI\n\nlog = logging.getLogger("paperkite")\napp = FastAPI()\n\ndef track(event: str, book_id: int) -> None:\n    try:\n        analytics_write(event, book_id)\n    except Exception:\n        log.exception("analytics failed for %s", book_id)\n\ndef recompute_rating(book_id: int) -> None:\n    try:\n        update_average(book_id)\n    except Exception:\n        log.exception("rating failed for %s", book_id)\n\n@app.post("/reviews", status_code=201)\ndef add_review(review: Review, tasks: BackgroundTasks):\n    review_id = save(review)\n    tasks.add_task(track, "review_posted", review.book_id)\n    tasks.add_task(recompute_rating, review.book_id)\n    return {"review_id": review_id}',
      lang: 'python'
    }
  },
  'oauth2-jwt': {
    quiz: [
      { q: 'A token was issued at iat = 1798761600 with a 30-minute lifetime. What is its exp?',
        o: ['1798761630', '1798763400', '1798779600', '1798765200'], a: 1,
        why: 'exp = iat + 30 × 60 = iat + 1,800 seconds = 1798763400.' },
      { q: 'Someone decodes the middle part of a JWT. What can they do?',
        o: ['Nothing, it is encrypted', 'Read the claims, but not change them without the secret key', 'Read and change the claims freely', 'Recover the user’s password'], a: 1,
        why: 'A signed JWT is readable by anyone. Changing it breaks the signature, which the server checks with its secret.' },
      { q: 'How does the client send the token to <code>/me</code>?',
        o: ['In the query string ?token=…', 'As a JSON body field', 'In the header Authorization: Bearer &lt;token&gt;', 'In a header called X-Password'], a: 2,
        why: 'OAuth2PasswordBearer expects the Bearer scheme in the Authorization header.' },
      { q: 'Why does the login answer the same “Wrong username or password” for both an unknown user and a wrong password?',
        o: ['So attackers cannot learn which usernames exist', 'Because FastAPI cannot tell them apart', 'Because OAuth2 forbids other messages', 'To make the response smaller'], a: 0,
        why: 'Different messages would let an attacker enumerate valid accounts, then focus on guessing their passwords.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite adds staff-only endpoints. Add a <code>role</code> claim at login, and write a dependency <code>require_staff</code> that builds on <code>current_user</code> and answers 403 for non-staff users.',
      hint: 'Put the role in the claims dict before jwt.encode. A dependency can depend on current_user and raise HTTPException(403).',
      solution: 'from typing import Annotated\nfrom fastapi import Depends, HTTPException, status\n\n# at login:\nclaims = {"sub": user.name, "role": user.role, "iat": now,\n          "exp": now + timedelta(minutes=30)}\n\ndef require_staff(user: Annotated[User, Depends(current_user)]) -> User:\n    if user.role != "staff":\n        raise HTTPException(status.HTTP_403_FORBIDDEN, "Staff only")\n    return user\n\n@app.get("/admin/orders")\ndef all_orders(staff: Annotated[User, Depends(require_staff)]):\n    return list_all_orders()\n\n# role is re-checked from USERS by current_user, not trusted from the token alone',
      lang: 'python'
    }
  },
  'testing': {
    quiz: [
      { q: 'What does <code>TestClient(app)</code> need to be running?',
        o: ['A Uvicorn server on port 8000', 'Docker', 'Nothing: it calls the app in-process', 'A browser'], a: 2,
        why: 'TestClient talks to the ASGI app directly, so tests are fast and need no network.' },
      { q: 'Why clear <code>app.dependency_overrides</code> after each test?',
        o: ['So a fake from one test does not leak into the next', 'Because overrides slow down the app', 'Because pytest requires it', 'To reset the database'], a: 0,
        why: 'Overrides are stored on the app object, which is shared. Clearing them keeps tests independent.' },
      { q: 'The suite shows <code>..F..</code> and <code>assert 500 == 404</code> for test_missing_book_is_404. What most likely changed?',
        o: ['The test client is broken', 'The book was added to the database', 'The validation for book_id was removed', 'The 404 check was removed, so a KeyError now becomes a 500'], a: 3,
        why: 'Without the explicit HTTPException(404), looking up a missing key raises KeyError, which FastAPI turns into 500.' },
      { q: 'How do you test <code>/me</code> without creating a real JWT?',
        o: ['Disable auth in production settings', 'Override current_user with a function that returns a fixed User', 'Send any random string as the token', 'Call the me() function directly without a request'], a: 1,
        why: 'Overriding the dependency isolates the endpoint test; the JWT logic gets its own tests.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write tests for <code>POST /reviews</code>: a valid review returns 201, a 6-star review returns 422 with <code>loc == ["body", "stars"]</code>, and a review for an unknown book returns 404.',
      hint: 'Use the client fixture with a fake DB that knows book 7 only. Send <code>json=</code> bodies and check the status and the first error’s loc.',
      solution: 'GOOD = {"book_id": 7, "stars": 5, "text": "A calm, lovely read.", "reviewer": "aoi_k"}\n\ndef test_review_created(client):\n    assert client.post("/reviews", json=GOOD).status_code == 201\n\ndef test_six_stars_is_422(client):\n    r = client.post("/reviews", json={**GOOD, "stars": 6})\n    assert r.status_code == 422\n    assert r.json()["detail"][0]["loc"] == ["body", "stars"]\n\ndef test_unknown_book_is_404(client):\n    r = client.post("/reviews", json={**GOOD, "book_id": 99})\n    assert r.status_code == 404',
      lang: 'python'
    }
  }
});
