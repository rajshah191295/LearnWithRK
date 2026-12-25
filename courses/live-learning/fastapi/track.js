/* Python & FastAPI track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'First steps',
      rows: [
        ['<code>app = FastAPI()</code>', 'The application object that holds every route'],
        ['<code>@app.get("/path")</code>', 'Register a function for GET requests to a path (also post, put, patch, delete)'],
        ['<code>uvicorn main:app --reload</code>', 'Run the app locally; --reload is for development only'],
        ['<code>/docs</code> · <code>/redoc</code>', 'Interactive Swagger UI · read-only ReDoc, both from <code>/openapi.json</code>'],
        ['Type hints', 'FastAPI reads them to convert, validate and document every input and output']
      ]
    },
    {
      h: 'Inputs',
      rows: [
        ['<code>/items/{item_id}</code>', 'Path parameter: required, converted by its hint'],
        ['<code>q: str | None = None</code>', 'Optional query parameter; no default means required'],
        ['<code>Annotated[int, Query(ge=1, le=100)]</code>', 'Constraints on query/path/header parameters'],
        ['<code>class Order(BaseModel)</code>', 'JSON body model: types, defaults, nesting'],
        ['<code>Field(gt=0, max_length=500)</code>', 'Constraints on body fields; failures give a 422 with <code>loc</code>']
      ]
    },
    {
      h: 'Outputs and errors',
      rows: [
        ['<code>response_model=Out</code> / <code>-&gt; Out</code>', 'Filter and document what leaves the API'],
        ['<code>ConfigDict(from_attributes=True)</code>', 'Build a model from ORM objects'],
        ['<code>status_code=201</code> · 204', 'Created · success without a body'],
        ['<code>raise HTTPException(404, "...")</code>', 'Errors only your code can see (missing, conflict 409)'],
        ['<code>@app.exception_handler(MyError)</code>', 'Map your own exceptions to one JSON error shape']
      ]
    },
    {
      h: 'Dependencies and data',
      rows: [
        ['<code>Depends(fn)</code>', 'Call fn per request and inject its result; cached once per request'],
        ['<code>yield</code> dependency', 'Setup before yield, cleanup after (sessions, clients)'],
        ['<code>SessionDep = Annotated[Session, Depends(get_session)]</code>', 'Reusable alias: one DB session per request'],
        ['<code>select(Book).where(...)</code>', 'SQLAlchemy 2.0 query with bound parameters'],
        ['<code>app.dependency_overrides[dep] = fake</code>', 'Swap dependencies in tests']
      ]
    },
    {
      h: 'Async, background and auth',
      rows: [
        ['<code>async def</code> + <code>await</code>', 'Only with non-blocking libraries (httpx.AsyncClient, asyncpg)'],
        ['plain <code>def</code>', 'Runs in a threadpool; safe for blocking libraries (requests, psycopg2)'],
        ['<code>run_in_threadpool</code> / <code>asyncio.to_thread</code>', 'Move one blocking call off the event loop'],
        ['<code>BackgroundTasks.add_task</code>', 'Small, losable work after the response; queues for the rest'],
        ['<code>OAuth2PasswordBearer</code> + JWT', 'Bearer token in the header; verify signature and exp on every request']
      ]
    },
    {
      h: 'Production',
      rows: [
        ['<code>APIRouter(prefix, tags)</code>', 'One router per feature; include_router in create_app()'],
        ['<code>BaseSettings</code> + <code>SecretStr</code>', 'Typed config from env vars and .env; masked secrets'],
        ['(2 × cores) + 1 workers', 'Starting point on a VM; one process per container on Kubernetes'],
        ['Workers × pool size', 'Must stay below the database’s connection limit'],
        ['TestClient + pytest', 'Test 200, 422, 404 and 401 paths in CI']
      ]
    }
  ],
  project: {
    title: 'PaperKite Reading List API',
    intro: 'Build a small but production-shaped API where members keep a reading list of books. You will use models, validation, a database session dependency, a response model that hides internal fields, token auth and tests: the whole track in one service of about 150 lines.',
    steps: [
      '<b>Set up.</b> Create a virtual environment and install <code>fastapi[standard]</code>, <code>sqlalchemy</code>, <code>pydantic-settings</code>, <code>pyjwt</code>, <code>pwdlib[argon2]</code> and <code>pytest</code>. Run the starter with <code>uvicorn main:app --reload</code> and open <code>/docs</code>.',
      '<b>Models.</b> Add a <code>Book</code> table (id, title, author, pages) and a <code>ReadingItem</code> table (id, member, book_id, status: "want", "reading" or "done").',
      '<b>Schemas.</b> Write <code>ItemIn</code> (book_id, status with a pattern) and <code>ItemOut</code> with <code>from_attributes=True</code>, without the member field.',
      '<b>Endpoints.</b> <code>GET /books</code> with <code>limit</code> 1–50, <code>POST /items</code> (201), <code>PATCH /items/{id}</code>, <code>DELETE /items/{id}</code> (204). Return 404 for unknown books or items.',
      '<b>Auth.</b> Add <code>/token</code> with a fixed test user whose password is hashed, and a <code>current_user</code> dependency. Every <code>/items</code> route needs it, and members only see their own items.',
      '<b>Settings.</b> Move the database URL and the JWT secret into a <code>Settings</code> class with <code>SecretStr</code>; the app must refuse to start without the secret.',
      '<b>Tests.</b> With TestClient and <code>dependency_overrides</code>, test: list books, create an item (201), a bad status (422), someone else’s item (404), no token (401).',
      '<b>Ship it.</b> Write a Dockerfile (slim base, dependencies before code, non-root user) and run it with one Uvicorn process.'
    ],
    starter: [
      '# main.py · starter for the PaperKite Reading List API',
      'from typing import Annotated',
      'from fastapi import Depends, FastAPI, HTTPException, Query',
      'from pydantic import BaseModel, ConfigDict',
      'from sqlalchemy import String, create_engine, select',
      'from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column',
      '',
      'engine = create_engine("sqlite:///./reading.db",',
      '                       connect_args={"check_same_thread": False})',
      '',
      'class Base(DeclarativeBase):',
      '    pass',
      '',
      'class Book(Base):',
      '    __tablename__ = "books"',
      '    id: Mapped[int] = mapped_column(primary_key=True)',
      '    title: Mapped[str] = mapped_column(String(200))',
      '    author: Mapped[str] = mapped_column(String(120))',
      '    pages: Mapped[int]',
      '',
      '# TODO: ReadingItem table (id, member, book_id, status)',
      '',
      'Base.metadata.create_all(engine)',
      '',
      'def get_session():',
      '    with Session(engine) as session:',
      '        yield session',
      '',
      'SessionDep = Annotated[Session, Depends(get_session)]',
      '',
      'class BookOut(BaseModel):',
      '    model_config = ConfigDict(from_attributes=True)',
      '    id: int',
      '    title: str',
      '    author: str',
      '',
      'app = FastAPI(title="PaperKite Reading List", version="0.1.0")',
      '',
      '@app.get("/books", tags=["books"])',
      'def list_books(session: SessionDep,',
      '               limit: Annotated[int, Query(ge=1, le=50)] = 20) -> list[BookOut]:',
      '    return list(session.scalars(select(Book).order_by(Book.id).limit(limit)))',
      '',
      '# TODO: ItemIn / ItemOut, /items endpoints, /token, current_user, tests'
    ].join('\n'),
    done: [
      '<code>/docs</code> lists every endpoint with request and response schemas, grouped by tags.',
      'A status other than want / reading / done returns 422 with <code>loc</code> pointing at <code>status</code>.',
      'No response ever contains a password hash or another member’s items.',
      'Creating returns 201, deleting returns 204, unknown ids return 404, missing tokens return 401.',
      'The app refuses to start when the JWT secret is not set.',
      '<code>pytest -q</code> passes with at least 5 tests, using a fake or in-memory database.'
    ],
    stretch: [
      'Split the code into routers, schemas, services and models with one import direction.',
      'Add <code>GET /stats</code> that counts done books and pages read this year for the current member.',
      'Switch to async SQLAlchemy with <code>asyncpg</code> or <code>aiosqlite</code>, and make the endpoints <code>async def</code> without any blocking call.',
      'Send a “finished a book” event with BackgroundTasks, and explain when you would move it to a queue.'
    ]
  }
};
