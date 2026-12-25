/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (page 3 × size 20 → offset 40; pool 5 + 10 = 15). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'validation-errors': {
    quiz: [
      { q: 'The review body has <code>"stars": 6</code> and <code>"text": "Great!"</code>. How many errors does the 422 list?',
        o: ['1, Pydantic stops at the first error', '2, one for stars and one for text', '4, one per field', '0, both are the right types'], a: 1,
        why: 'Pydantic validates every field and reports all failures: stars breaks le=5 and text breaks min_length=10. book_id and reviewer pass.' },
      { q: 'How do you limit the query parameter <code>limit</code> to 1–100?',
        o: ['limit: int = 20, then an if in the function', 'limit: int(1, 100) = 20', 'limit: Annotated[int, Query(ge=1, le=100)] = 20', 'limit: Field(1..100)'], a: 2,
        why: '<code>Annotated[int, Query(...)]</code> attaches the constraints, FastAPI enforces them with a 422 and the docs show them.' },
      { q: 'A review for book 99 is well-formed but the book does not exist. Who should produce the error?',
        o: ['Your code, with HTTPException(status_code=404)', 'Pydantic, with a 422', 'Uvicorn, with a 502', 'Nobody; return 200 with an empty body'], a: 0,
        why: 'Validation knows the shape, not the data. Only your code can see that the book is missing, so it raises 404.' },
      { q: 'Why register an exception handler for <code>OutOfStock</code> instead of raising HTTPException deep in the service code?',
        o: ['Handlers make the code run faster', 'HTTPException cannot carry a status of 409', 'Exception handlers are required for every custom class', 'The service stays free of HTTP details and the error JSON is defined in one place'], a: 3,
        why: 'Services raise domain exceptions; one handler maps them to HTTP. That keeps services reusable (e.g. in batch jobs) and errors consistent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite’s coupon endpoint accepts <code>{"code": ..., "percent": ...}</code>. The code must be 6–12 uppercase letters or digits, the percent 5–50. An expired code should return 410 Gone. Write the model and the endpoint.',
      hint: 'Use <code>Field(pattern=..., min_length/max_length or a {6,12} pattern)</code> and <code>Field(ge=5, le=50)</code>. Expiry is a data fact, so raise HTTPException(410) in the function.',
      solution: 'from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\nEXPIRED = {"SPRING24"}\n\nclass Coupon(BaseModel):\n    code: str = Field(pattern=r"^[A-Z0-9]{6,12}$")\n    percent: int = Field(ge=5, le=50)\n\napp = FastAPI()\n\n@app.post("/coupons/apply")\ndef apply(coupon: Coupon):\n    if coupon.code in EXPIRED:\n        raise HTTPException(status_code=410, detail="Coupon expired")\n    return {"ok": True, "percent": coupon.percent}\n\n# {"code": "abc", "percent": 70} -> 422 with 2 errors',
      lang: 'python'
    }
  },
  'dependencies': {
    quiz: [
      { q: 'With <code>paging(page: int = 1, size: int = 20)</code>, what offset does <code>?page=3&amp;size=20</code> produce?',
        o: ['60', '20', '40', '3'], a: 2,
        why: 'offset = (page − 1) × size = 2 × 20 = 40, so page 3 starts at row 41.' },
      { q: 'Both <code>current_shop</code> and <code>list_orders</code> depend on <code>get_db</code>. How many sessions are opened for one request?',
        o: ['One, the result is cached for the request', 'Two, one per use', 'Zero, sessions open lazily at commit', 'It depends on the order of the parameters'], a: 0,
        why: 'FastAPI caches a dependency’s result within one request by default, so both receive the same session.' },
      { q: '<code>current_shop</code> raises 401. What happens to the session from <code>get_db</code>?',
        o: ['It stays open until the worker restarts', 'It is committed', 'It is passed to the next request', 'The code after yield (the finally block) still closes it'], a: 3,
        why: 'Cleanup after yield runs whether the request succeeded or failed, which is why the close lives in <code>finally</code>.' },
      { q: 'What is the main use of <code>app.dependency_overrides</code>?',
        o: ['Making dependencies run in parallel', 'Replacing real dependencies with fakes, mostly in tests', 'Turning off validation', 'Changing the order of routes'], a: 1,
        why: 'Overrides map a dependency function to another one, so tests can use an in-memory database or a fixed user.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Every admin endpoint must check an <code>X-Api-Key</code> header against a key set. Write a dependency <code>require_admin</code> that raises 403 on a wrong key, and attach it to a whole router so no endpoint can forget it.',
      hint: 'Read the header with <code>Annotated[str, Header()]</code>. Routers accept <code>dependencies=[Depends(require_admin)]</code>.',
      solution: 'from typing import Annotated\nfrom fastapi import APIRouter, Depends, FastAPI, Header, HTTPException\n\nADMIN_KEYS = {"test-key-only"}  # load from settings in real code\n\ndef require_admin(x_api_key: Annotated[str, Header()]):\n    if x_api_key not in ADMIN_KEYS:\n        raise HTTPException(status_code=403, detail="Not allowed")\n\nadmin = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])\n\n@admin.get("/stats")\ndef stats():\n    return {"orders_today": 12}\n\napp = FastAPI()\napp.include_router(admin)',
      lang: 'python'
    }
  },
  'database-access': {
    quiz: [
      { q: 'How many engines should a FastAPI app create for one database?',
        o: ['One per request', 'One per endpoint', 'One per worker thread', 'One for the app, created at startup'], a: 3,
        why: 'The engine owns the connection pool; creating it once lets every request reuse pooled connections.' },
      { q: 'After <code>book.stock += 5</code> but before <code>session.commit()</code>, what is in the database?',
        o: ['The old value; the change only lives in the session', 'The new value, saved immediately', 'Nothing; the row is locked and empty', 'Both values, in two versions'], a: 0,
        why: 'The session tracks the object as dirty. The UPDATE is sent at flush/commit; closing without commit rolls it back.' },
      { q: 'With the default queue pool (pool_size 5, max_overflow 10), how many connections can one process hold at once?',
        o: ['5', '10', '15', 'Unlimited'], a: 2,
        why: '5 pooled plus 10 overflow = 15. Further requests wait up to pool_timeout (30 s) and then fail.' },
      { q: 'Why is <code>select(Book).where(Book.stock &gt;= min_stock)</code> safe from SQL injection?',
        o: ['Because min_stock is checked by a regex', 'Because the value is sent as a bound parameter, not pasted into the SQL text', 'Because SQLite cannot be attacked', 'Because FastAPI escapes all query strings'], a: 1,
        why: 'SQLAlchemy builds SQL with placeholders and sends values separately, so data is never interpreted as SQL.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <code>POST /books/{book_id}/sell?qty=</code> that lowers stock, but answers 409 if stock would go below zero and 404 for an unknown book. Use the <code>SessionDep</code> from the lesson.',
      hint: 'Load with <code>session.get</code>, check, change, then <code>commit()</code>. Raise before changing anything.',
      solution: 'from fastapi import HTTPException\n\n@app.post("/books/{book_id}/sell")\ndef sell(book_id: int, qty: int, session: SessionDep):\n    book = session.get(Book, book_id)\n    if book is None:\n        raise HTTPException(status_code=404, detail="Book not found")\n    if book.stock < qty:\n        raise HTTPException(status_code=409, detail="Not enough stock")\n    book.stock -= qty\n    session.commit()\n    return {"id": book.id, "stock": book.stock}\n\n# book 7 has 4: sell qty=5 -> 409, sell qty=3 -> {"id": 7, "stock": 1}',
      lang: 'python'
    }
  },
  'response-models': {
    quiz: [
      { q: 'The function returns an ORM row with 5 fields; <code>MemberOut</code> declares 3. How many reach the client?',
        o: ['5', '3', '2', 'None, it raises an error'], a: 1,
        why: 'The response model filters the output: id, name and email pass, password_hash and is_admin are dropped.' },
      { q: 'Which status fits a successful <code>DELETE /members/42</code> that returns nothing?',
        o: ['200 OK with {}', '201 Created', '202 Accepted', '204 No Content'], a: 3,
        why: '204 means success with no body. 202 would mean “accepted, will be done later”.' },
      { q: 'A sign-up uses an email that is already registered. Which status is the clearest?',
        o: ['409 Conflict', '422 Unprocessable Content', '500 Internal Server Error', '404 Not Found'], a: 0,
        why: 'The request is valid but conflicts with existing data. 422 is for invalid shape; 500 means a server bug.' },
      { q: 'What does <code>ConfigDict(from_attributes=True)</code> allow?',
        o: ['Reading environment variables into the model', 'Making all fields optional', 'Building the model from an object’s attributes, such as an ORM row', 'Skipping validation for speed'], a: 2,
        why: 'Without it Pydantic expects a dict-like input. With it, <code>row.name</code>, <code>row.email</code> are read as fields.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite’s order rows have <code>id, member_id, total, card_last4, card_token, created_at</code>. Write <code>OrderOut</code> that exposes everything except <code>card_token</code>, and a <code>POST /orders</code> that returns 201 with it.',
      hint: 'Make a separate Out model with <code>from_attributes=True</code>, list only the safe fields, and put <code>response_model=OrderOut, status_code=201</code> on the decorator.',
      solution: 'from datetime import datetime\nfrom fastapi import FastAPI, status\nfrom pydantic import BaseModel, ConfigDict\n\nclass OrderOut(BaseModel):\n    model_config = ConfigDict(from_attributes=True)\n    id: int\n    member_id: int\n    total: int\n    card_last4: str\n    created_at: datetime\n\napp = FastAPI()\n\n@app.post("/orders", response_model=OrderOut,\n          status_code=status.HTTP_201_CREATED)\ndef create_order(data: OrderIn):\n    return save_order(data)  # row incl. card_token: filtered out',
      lang: 'python'
    }
  }
});
