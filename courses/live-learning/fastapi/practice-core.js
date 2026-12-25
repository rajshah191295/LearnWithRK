/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (1,200 yen + 10% = 1,320; 2 × 2,400 = 4,800). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-endpoint': {
    quiz: [
      { q: 'You call <code>price_with_tax("1200")</code> in plain Python (no FastAPI). What happens to the hint <code>price: int</code>?',
        o: ['Python converts "1200" to 1200 automatically', 'Nothing checks it; the function runs with a string and fails or misbehaves inside', 'Python raises a TypeError before the function starts', 'The hint is removed when the file is imported'], a: 1,
        why: 'Python stores hints in <code>__annotations__</code> but does not enforce them. Conversion and validation come from tools that read the hints, such as FastAPI and Pydantic.' },
      { q: 'What does <code>@app.get("/books/count")</code> do?',
        o: ['Calls the function once when the server starts', 'Downloads /books/count from another server', 'Registers the function as the handler for GET requests to /books/count', 'Caches the result of the function'], a: 2,
        why: 'The decorator adds a route (a “path operation”) to the app’s table. The function runs each time a matching request arrives.' },
      { q: 'Which program actually listens on port 8000 and passes HTTP requests to your app?',
        o: ['Uvicorn, the ASGI server', 'Pydantic', 'The browser', 'FastAPI’s /docs page'], a: 0,
        why: 'FastAPI is the application framework; an ASGI server such as Uvicorn handles the network side and calls the app.' },
      { q: 'A client sends GET /nope and no route matches. What does it get?',
        o: ['500 Internal Server Error', '200 with an empty body', '422 Unprocessable Content', '404 with {"detail": "Not Found"}'], a: 3,
        why: 'Unmatched paths never reach your code; FastAPI (via Starlette) answers 404 Not Found.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite wants a health check for its load balancer. Add <code>GET /health</code> that returns <code>{"status": "ok", "books": 3}</code>, using <code>len(BOOKS)</code> for the number. Add a return type hint.',
      hint: 'Copy the pattern of <code>book_count()</code>: a decorator with the path, a function, a dict. The values are mixed (str and int), so the hint is <code>dict[str, str | int]</code>.',
      solution: 'from fastapi import FastAPI\n\napp = FastAPI(title="PaperKite API")\nBOOKS = ["Tea at Midnight", "Quiet Servers", "Paper Cranes"]\n\n@app.get("/health")\ndef health() -> dict[str, str | int]:\n    return {"status": "ok", "books": len(BOOKS)}\n\n# uvicorn main:app --reload\n# GET /health -> 200 {"status": "ok", "books": 3}',
      lang: 'python'
    }
  },
  'path-query': {
    quiz: [
      { q: 'For <code>def read_book(book_id: int, tax: bool = False)</code> on route <code>/books/{book_id}</code>, where does <code>tax</code> come from?',
        o: ['The path', 'The query string, e.g. ?tax=true', 'The JSON body', 'A request header'], a: 1,
        why: '<code>tax</code> is not in the path template and is a simple type, so FastAPI reads it from the query string.' },
      { q: 'GET /books/7?tax=true returns which price for the 1,200-yen book?',
        o: ['1,320', '1,200', '1,210', '132'], a: 0,
        why: 'tax=true becomes True, so the code returns round(1200 × 1.1) = 1,320.' },
      { q: 'GET /books/abc — what does the client receive?',
        o: ['404, because no book is called abc', '500, because int("abc") crashes', '422 with loc ["path", "book_id"]', '200 with book_id = 0'], a: 2,
        why: 'Validation runs before your function. "abc" cannot be parsed as int, so FastAPI returns 422 and points at the failing field.' },
      { q: 'Which declaration makes the query parameter <code>author</code> optional and possibly absent?',
        o: ['author: str', 'author: str = ...', 'author: None', 'author: str | None = None'], a: 3,
        why: 'A default makes it optional; <code>str | None</code> says the value may be None. Without a default (<code>author: str</code>) it is required.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <code>GET /books</code> that lists books with optional query parameters <code>max_price: int | None = None</code> and <code>limit: int = 10</code>. With <code>?max_price=1500</code> only “Tea at Midnight” (1,200) should come back.',
      hint: 'Filter the BOOKS dict in a list comprehension; skip the price filter when max_price is None; slice the result with limit.',
      solution: 'from fastapi import FastAPI\n\napp = FastAPI()\nBOOKS = {7: {"title": "Tea at Midnight", "price": 1200},\n         8: {"title": "Quiet Servers", "price": 2400}}\n\n@app.get("/books")\ndef list_books(max_price: int | None = None, limit: int = 10):\n    rows = [{"id": i, **b} for i, b in BOOKS.items()\n            if max_price is None or b["price"] <= max_price]\n    return rows[:limit]\n\n# GET /books?max_price=1500 -> [{"id": 7, "title": "Tea at Midnight", "price": 1200}]',
      lang: 'python'
    }
  },
  'pydantic-models': {
    quiz: [
      { q: 'The body has <code>"qty": "2"</code> and the model says <code>qty: int = 1</code>. In Pydantic’s default mode, what does the function see?',
        o: ['The string "2"', 'The integer 2', 'The default 1', 'A 422 error'], a: 1,
        why: 'Default (lax) mode converts a clean numeric string to int. A value like "two" would fail with 422; strict mode would refuse "2" too.' },
      { q: 'How does FastAPI know to read <code>order</code> from the JSON body?',
        o: ['Because the method is POST', 'Because the parameter name is "order"', 'Because the parameter’s type is a Pydantic model', 'Because of a Body() import that is always required'], a: 2,
        why: 'Parameters typed as a BaseModel are read from the body. Simple types not in the path are query parameters.' },
      { q: 'The order is book 8 (2,400 yen) with qty 2. What is the total?',
        o: ['4,800', '2,400', '4,802', '2,402'], a: 0,
        why: 'total = order.qty × PRICES[order.book_id] = 2 × 2,400 = 4,800.' },
      { q: 'Which call turns a Pydantic v2 model back into a plain dict?',
        o: ['order.dict()', 'dict.from_model(order)', 'order.json()', 'order.model_dump()'], a: 3,
        why: '<code>model_dump()</code> is the v2 name. <code>.dict()</code> was v1 and is deprecated; <code>model_dump_json()</code> gives a JSON string.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> PaperKite adds sign-ups. Write a <code>Member</code> model with <code>name: str</code>, <code>email: str</code>, <code>newsletter: bool = True</code> and an optional <code>phone</code>, and a <code>POST /members</code> that returns the member plus <code>"welcome": "Hello, &lt;name&gt;"</code>.',
      hint: 'Optional means <code>str | None = None</code>. Read fields as attributes, and use <code>model_dump()</code> to build the response.',
      solution: 'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\nclass Member(BaseModel):\n    name: str\n    email: str\n    newsletter: bool = True\n    phone: str | None = None\n\napp = FastAPI()\n\n@app.post("/members")\ndef join(member: Member):\n    return {**member.model_dump(), "welcome": f"Hello, {member.name}"}\n\n# POST {"name": "Aoi", "email": "aoi@example.com"}\n# -> {..., "newsletter": true, "phone": null, "welcome": "Hello, Aoi"}',
      lang: 'python'
    }
  },
  'auto-docs': {
    quiz: [
      { q: 'At which URL does FastAPI serve the machine-readable API description?',
        o: ['/docs', '/redoc', '/openapi.json', '/schema.yaml'], a: 2,
        why: '/openapi.json is the schema itself. /docs (Swagger UI) and /redoc are human pages that render it.' },
      { q: 'In the PaperKite docs, how many operations appear under the "books" tag?',
        o: ['1', '2', '3', '0, tags are not shown'], a: 1,
        why: 'GET /books and GET /books/{book_id} are tagged "books"; POST /orders is under "orders".' },
      { q: 'Where does the longer description of <code>read_book</code> in the docs come from?',
        o: ['The function’s docstring', 'The route path', 'The response status code', 'A separate docs.md file FastAPI loads'], a: 0,
        why: 'FastAPI uses <code>summary</code> for the short label and the docstring (or <code>description=</code>) for the longer text.' },
      { q: 'You run an internal admin API and do not want public doc pages. What is the simplest change?',
        o: ['Delete the type hints', 'Rename /docs to /docs2 in the browser', 'Return 404 from every endpoint', 'Create the app with docs_url=None and redoc_url=None'], a: 3,
        why: 'The docs pages are switched off by passing None for their URLs; openapi_url=None hides the schema as well. Remember this is not security: protect the API itself with auth.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Make the docs useful for PaperKite’s frontend team: give the app a title and version, tag <code>GET /books/{book_id}</code> as "books" with a summary, add a docstring, and declare the return type <code>Book</code>. Then hide the docs when an <code>ENV</code> variable is "prod".',
      hint: 'All of this lives in <code>FastAPI(...)</code> and the decorator. Read the environment with <code>os.getenv</code> and pass <code>None</code> for the docs URL in prod.',
      solution: 'import os\nfrom fastapi import FastAPI\nfrom pydantic import BaseModel\n\nPROD = os.getenv("ENV") == "prod"\napp = FastAPI(title="PaperKite API", version="1.2.0",\n              docs_url=None if PROD else "/docs",\n              redoc_url=None if PROD else "/redoc")\n\nclass Book(BaseModel):\n    id: int\n    title: str\n    price: int\n\n@app.get("/books/{book_id}", tags=["books"], summary="Get one book")\ndef read_book(book_id: int) -> Book:\n    """Return one book by its id."""\n    return Book(id=book_id, title="Tea at Midnight", price=1200)',
      lang: 'python'
    }
  }
});
