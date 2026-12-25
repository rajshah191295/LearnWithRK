/* Python & FastAPI track — Real world (level 'pro'): structuring a growing project, settings and secrets,
 * Docker with Uvicorn/Gunicorn workers, and an incident with a blocking call inside async code.
 * Reuses the helpers from core.js (window.TFASTAPI) and the shared CSS in core.css.
 * Every step paints its full end state; numbers come from the fixed data below and a check throws if they drift.
 * PaperKite, its team and every figure are fictional examples. Secrets shown are obvious placeholders. */
(function () {
  'use strict';
  var K = window.TFASTAPI;
  var S = [];
  var cell = function (w, t, c, id) {
    return '<span class="tfastapi-c' + (c ? ' ' + c : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + t + '</span>';
  };

  /* ======================= 1. Structuring a growing project ======================= */
  var PS_LINES = 2400, PS_DEVS = 4;
  var PS_R = [['books', 14, 'blue'], ['orders', 16, 'green'], ['members', 8, 'purple']];
  var PS_EP = PS_R.reduce(function (s, r) { return s + r[1]; }, 0);
  if (PS_EP !== 38) throw new Error('project-structure: data');
  var psCode = [
    '# paperkite-api/',
    '# ├── app/',
    '# │   ├── main.py            create_app(), include_router',
    '# │   ├── core/config.py     Settings',
    '# │   ├── api/deps.py        SessionDep, CurrentUser',
    '# │   ├── api/routers/       books.py · orders.py · members.py',
    '# │   ├── schemas/           Pydantic In/Out models',
    '# │   ├── services/          business rules, no HTTP',
    '# │   └── models/            SQLAlchemy tables',
    '# └── tests/                 mirrors app/',
    '',
    '# app/api/routers/books.py',
    'from fastapi import APIRouter',
    'from app.api.deps import SessionDep',
    'from app.schemas.book import BookOut',
    'from app.services import catalog',
    '',
    'router = APIRouter(prefix="/books", tags=["books"])',
    '',
    '@router.get("/{book_id}")',
    'def read_book(book_id: int, session: SessionDep) -> BookOut:',
    '    return catalog.get_book(session, book_id)',
    '',
    '# app/main.py',
    'from fastapi import FastAPI',
    'from app.api.routers import books, members, orders',
    '',
    'def create_app() -> FastAPI:',
    '    app = FastAPI(title="PaperKite API")',
    '    for r in (books, orders, members):',
    '        app.include_router(r.router)',
    '    return app',
    '',
    'app = create_app()'
  ].join('\n');
  var psItems = [
    ['big', 20, 16, 250, 110, 'tfastapi-srv red', 'main.py<small>' + PS_LINES.toLocaleString('en-US') + ' lines · ' + PS_EP + ' endpoints · ' + PS_DEVS + ' developers editing the same file</small>'],
    ['main', 20, 16, 250, 64, 'tfastapi-srv gray', 'app/main.py<small>create_app() + include_router</small>']
  ];
  PS_R.forEach(function (r, k) {
    psItems.push(['r' + k, 300 + k * 162, 16, 150, 64, 'tfastapi-srv ' + r[2], 'routers/' + r[0] + '.py<small>' + r[1] + ' endpoints</small>']);
  });
  psItems.push(
    ['sch', 300, 120, 150, 60, 'tfastapi-srv amber', 'schemas/<small>API shapes</small>'],
    ['svc', 462, 120, 150, 60, 'tfastapi-srv purple', 'services/<small>business rules</small>'],
    ['dep', 624, 120, 156, 60, 'tfastapi-srv blue', 'api/deps.py<small>session, user</small>'],
    ['mod', 462, 220, 150, 60, 'tfastapi-srv green', 'models/<small>tables</small>'],
    ['cfg', 624, 220, 156, 60, 'tfastapi-srv gray', 'core/config.py<small>imports nothing of app</small>'],
    ['tst', 20, 120, 250, 160, 'tfastapi-json gray', 'tests/\n├── api/test_books.py\n├── api/test_orders.py\n├── services/test_catalog.py\n└── conftest.py\n<span class="d">  services tested without HTTP</span>'],
    ['note', 20, 298, 760, 88, 'tfastapi-note amber', '<span id="tfastapi-ps-nt">–</span>'],
    K.moral('moral', 'Split by feature, layer by responsibility, and keep imports pointing one way')
  );
  var ps = K.build('tfastapi-ps-', psItems, [
    ['w0', 'M537 80 L537 116'],
    ['w1', 'M537 180 L537 216'],
    ['w2', 'M375 80 L375 116'],
    ['w3', 'M699 80 L699 116'],
    ['w4', 'M612 250 L620 250'],
    ['wx', 'M520 216 C470 200 470 190 500 182', 'tfastapi-ps-bad'],
    ['wm0', 'M270 48 L296 48']
  ], [
    { line: K.lns(psCode, '# paperkite-api/'), show: 'big',
      say: 'Real situation: PaperKite’s <code>main.py</code> has grown to <b>' + PS_LINES.toLocaleString('en-US') + ' lines</b> and ' + PS_EP + ' endpoints. ' + PS_DEVS + ' developers edit it daily, and merge conflicts eat an hour a week.' },
    { line: K.lns(psCode, 'api/routers/', 'router = APIRouter'), show: 'main r0 r1 r2', w: 'wm0',
      say: 'First cut: split by <b>feature</b>. Each feature gets an <code>APIRouter</code>: books ' + PS_R[0][1] + ', orders ' + PS_R[1][1] + ', members ' + PS_R[2][1] + ' = ' + PS_EP + ' endpoints, now in three files.' },
    { line: K.lns(psCode, 'router = APIRouter(prefix="/books"', '@router.get("/{book_id}")', 'app.include_router(r.router)'), show: 'main r0 r1 r2', w: 'wm0',
      say: '<code>prefix="/books"</code> and <code>tags</code> are set once on the router, so <code>@router.get("/{book_id}")</code> serves <code>/books/{book_id}</code>. <code>main.py</code> only includes the routers.',
      fx: function (a, $) { a.flash($('r0')); } },
    { line: K.lns(psCode, 'schemas/', 'services/', 'models/', 'api/deps.py'), show: 'main r0 r1 r2 sch svc dep mod cfg', w: 'wm0 w0 w1 w2 w3 w4',
      say: 'Then layer by <b>responsibility</b>: schemas are API shapes, services hold business rules with no HTTP in them, models are tables, deps provide sessions and the user.' },
    { line: K.lns(psCode, 'from app.api.deps', 'from app.services import catalog', 'return catalog.get_book'), show: 'main r0 r1 r2 sch svc dep mod cfg note', w: 'wm0 w0 w1 w2 w3 w4',
      say: 'The key rule: imports point <b>one way</b>, routers → services → models. Config is imported by everyone and imports nothing from the app.',
      fx: function (a, $) { a.text('tfastapi-ps-nt', 'routers may import services, schemas, deps · services may import models · models import nothing above them'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(psCode, '# │   ├── services/', '# │   └── models/'), show: 'main r0 r1 r2 sch svc dep mod cfg note', w: 'wm0 w0 w1 w2 w3 w4 wx',
      say: 'Incident on day two: <code>models/book.py</code> imports <code>services.pricing</code>, which imports <code>models</code>. Python fails with “partially initialized module”: a <b>circular import</b>.',
      fx: function (a, $) {
        K.tone(a, $('mod'), 'red');
        a.text('tfastapi-ps-nt', '<code>ImportError: cannot import name \'Book\' from partially initialized module \'app.models.book\'</code><br>Fix: move the price logic into services and keep models free of upward imports.');
        K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(psCode, 'def create_app', 'return app', 'app = create_app()'), show: 'main r0 r1 r2 sch svc dep mod cfg note', w: 'wm0 w0 w1 w2 w3 w4',
      say: 'An app <b>factory</b>, <code>create_app()</code>, builds the app in one place. Tests and scripts can create a fresh app, and startup wiring is easy to read.',
      fx: function (a, $) { K.tone(a, $('mod'), 'green'); a.text('tfastapi-ps-nt', 'Uvicorn still points at <code>app.main:app</code>; the factory just makes that object.'); K.tone(a, $('note'), 'green'); } },
    { line: K.lns(psCode, '# └── tests/'), show: 'main r0 r1 r2 sch svc dep mod cfg tst', w: 'wm0 w0 w1 w2 w3 w4',
      say: '<code>tests/</code> mirrors <code>app/</code>. Because services know nothing about HTTP, most business rules are tested as plain functions, fast and without a client.',
      fx: function (a, $) { K.tone(a, $('mod'), 'green'); } },
    { line: K.lns(psCode, '# paperkite-api/'), show: 'main r0 r1 r2 sch svc dep mod cfg tst note moral', w: 'wm0 w0 w1 w2 w3 w4',
      say: 'Result after a month: merge conflicts nearly gone, new developers find code by feature, and each layer has one job.',
      fx: function (a, $) { K.tone(a, $('mod'), 'green'); a.text('tfastapi-ps-nt', 'Do not over-split early: one file is fine for 5 endpoints. Split when people start stepping on each other.'); K.tone(a, $('note'), 'amber'); } }
  ]);
  S.push({
    level: 'pro', id: 'project-structure', title: 'Structuring a Growing Project', pillar: 'Architecture', file: 'layout.py',
    tag: 'When one <code>main.py</code> holds everything, split by <b>feature</b> with APIRouter, layer by <b>responsibility</b>, and keep imports flowing <b>one way</b>.',
    code: psCode, html: ps.html, steps: ps.steps
  });

  /* ======================= 2. Settings and secrets ======================= */
  /* field, default, .env, env var, final */
  var SE = [
    ['env', '"dev"', '–', '"prod"', '"prod"'],
    ['database_url', 'sqlite:///./dev.db', '–', 'postgresql://…', 'postgresql://…'],
    ['jwt_secret', '(required)', 'local-dev-only…', 'from secret manager', '**********'],
    ['token_minutes', '30', '60', '–', '60'],
    ['docs_enabled', 'True', '–', '"false"', 'False']
  ];
  if (SE.length !== 5 || SE[3][4] !== SE[3][2]) throw new Error('settings-secrets: data');
  var seCode = [
    '# app/core/config.py',
    'from functools import lru_cache',
    'from pydantic import SecretStr',
    'from pydantic_settings import BaseSettings, SettingsConfigDict',
    '',
    'class Settings(BaseSettings):',
    '    model_config = SettingsConfigDict(env_file=".env",',
    '                                      env_prefix="PK_")',
    '    env: str = "dev"',
    '    database_url: str = "sqlite:///./dev.db"',
    '    jwt_secret: SecretStr            # no default: required',
    '    token_minutes: int = 30',
    '    docs_enabled: bool = True',
    '',
    '@lru_cache',
    'def get_settings() -> Settings:',
    '    return Settings()                # read once, then cached',
    '',
    '# .env  (local only, listed in .gitignore)',
    '# PK_JWT_SECRET=local-dev-only-change-me',
    '# PK_TOKEN_MINUTES=60',
    '',
    '# production: env vars injected by the platform',
    '# from its secret manager, never from a file in Git'
  ].join('\n');
  var SEW = [120, 150, 120, 160, 140];
  var seItems = [
    ['bad', 20, 16, 760, 60, 'tfastapi-json red', 'DATABASE_URL = <span class="s">"postgresql://admin:Pa55…@prod-db/pk"</span>   <span class="d"># in main.py</span>\nJWT_SECRET   = <span class="s">"super-secret-123"</span>                     <span class="d"># same in dev and prod, in Git history</span>'],
    ['th', 20, 90, 760, 22, 'tfastapi-row tfastapi-head', cell(SEW[0], 'field') + cell(SEW[1], 'default') + cell(SEW[2], '.env file') + cell(SEW[3], 'env var') + cell(SEW[4], 'final value')]
  ];
  SE.forEach(function (r, k) {
    seItems.push(['r' + k, 20, 116 + k * 34, 760, 30, 'tfastapi-row gray', cell(SEW[0], r[0], 'm') + cell(SEW[1], r[1], 'm', 'tfastapi-se-d' + k) +
      cell(SEW[2], r[2], 'm', 'tfastapi-se-f' + k) + cell(SEW[3], r[3], 'm', 'tfastapi-se-e' + k) + cell(SEW[4], '–', 'm', 'tfastapi-se-v' + k)]);
  });
  seItems.push(
    ['note', 20, 296, 760, 90, 'tfastapi-note amber', '<span id="tfastapi-se-nt">–</span>'],
    K.moral('moral', 'Config from the environment, typed and checked at startup; secrets never in Git')
  );
  /* which source columns are visible (0 default, 1 .env, 2 env var) and whether final is shown */
  var seShow = function (a, cols, fin) {
    SE.forEach(function (r, k) {
      a.css('tfastapi-se-f' + k, 'opacity', cols > 0 ? '1' : '.25');
      a.css('tfastapi-se-e' + k, 'opacity', cols > 1 ? '1' : '.25');
      a.text('tfastapi-se-v' + k, fin ? r[4] : '–');
      K.tone(a, 'tfastapi-se-r' + k, fin ? (k === 2 ? 'purple' : 'green') : 'gray');
    });
  };
  var seAll = 'th r0 r1 r2 r3 r4';
  var se = K.build('tfastapi-se-', seItems, [], [
    { line: K.lns(seCode, '# app/core/config.py'), show: 'bad',
      say: 'Where PaperKite started: the production database password and the JWT secret <b>hard-coded</b> in <code>main.py</code>. Same values everywhere, and visible to anyone with the repository.' },
    { line: K.lns(seCode, 'class Settings(BaseSettings)', 'env: str', 'database_url: str', 'jwt_secret: SecretStr', 'token_minutes: int', 'docs_enabled: bool'), show: seAll,
      say: '<code>BaseSettings</code> from <b>pydantic-settings</b> declares every setting with a <b>type</b> and a default. It is a Pydantic model whose values come from the environment.',
      fx: function (a) { seShow(a, 0, false); } },
    { line: K.lns(seCode, 'env_file=".env"', '# PK_TOKEN_MINUTES=60'), show: seAll,
      say: 'On a laptop, a <code>.env</code> file fills in local values: <code>PK_TOKEN_MINUTES=60</code> overrides the default 30. The <code>PK_</code> prefix keeps names from clashing.',
      fx: function (a) { seShow(a, 1, false); } },
    { line: K.lns(seCode, 'env_prefix="PK_"', '# production: env vars'), show: seAll,
      say: 'Real <b>environment variables</b> win over the <code>.env</code> file, which wins over defaults. In production the platform sets <code>PK_ENV</code>, <code>PK_DATABASE_URL</code> and the secret.',
      fx: function (a) { seShow(a, 2, false); } },
    { line: K.lns(seCode, 'token_minutes: int = 30', 'docs_enabled: bool = True'), show: seAll,
      say: 'Environment values are always <b>strings</b>. Pydantic converts them: <code>"60"</code> → 60, <code>"false"</code> → False. A typo like <code>"sixty"</code> stops the app at startup.',
      fx: function (a) { seShow(a, 2, true); } },
    { line: K.lns(seCode, 'jwt_secret: SecretStr'), show: seAll + ' note',
      say: '<code>SecretStr</code> prints as <b>**********</b> in logs, tracebacks and <code>repr</code>. Code that really needs it calls <code>get_secret_value()</code> on purpose.',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', '<code>print(settings)</code> → <code>jwt_secret=SecretStr(\'**********\')</code> · <code>settings.jwt_secret.get_secret_value()</code> → the real value, only where signing happens.'); K.tone(a, $('note'), 'purple'); } },
    { line: K.lns(seCode, '# no default: required'), show: seAll + ' note',
      say: '<code>jwt_secret</code> has no default, so a deploy that forgets it <b>fails at startup</b> with a clear validation error, not at 2 a.m. on the first login.',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', '<code>ValidationError: 1 validation error for Settings · jwt_secret · Field required</code><br>Failing fast at boot is a feature: the old version keeps serving while the new pods refuse to start.'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(seCode, '@lru_cache', 'def get_settings', 'return Settings()'), show: seAll + ' note',
      say: '<code>@lru_cache</code> makes <code>get_settings()</code> read the environment <b>once</b>. Use it as a dependency, <code>Depends(get_settings)</code>, and tests can override it.',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', 'Test: <code>app.dependency_overrides[get_settings] = lambda: Settings(jwt_secret="test", env="test")</code>'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(seCode, '# .env  (local only', '# from its secret manager'), show: 'bad note',
      say: 'Incident: an intern’s commit included a <code>.env</code> with the real staging secret. <b>Rotate the key first</b>, then clean up; deleting the file later does not remove it from Git history.',
      fx: function (a, $) { a.text('tfastapi-se-nt', '① rotate the secret now (all tokens signed with it die; users log in again) ② check logs for misuse ③ add <code>.env</code> to <code>.gitignore</code> and a secret scanner to pre-commit and CI ④ blameless review: make the safe way the easy way'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(seCode, 'class Settings(BaseSettings)'), show: seAll + ' note moral',
      say: 'Now one image runs in dev, staging and production; only the <b>environment</b> differs. Secrets live in the platform’s secret manager, readable only by the service.',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', 'Same code and image everywhere · config in env vars · secrets in a secret manager · checked by types at startup.'); K.tone(a, $('note'), 'green'); } }
  ]);
  S.push({
    level: 'pro', id: 'settings-secrets', title: 'Settings and Secrets', pillar: 'Operations', file: 'config.py',
    tag: '<b>pydantic-settings</b> reads typed config from env vars and <code>.env</code>, fails fast when something is missing, and hides secrets with <b>SecretStr</b>. Leaked keys are rotated first.',
    code: seCode, html: se.html, steps: se.steps
  });

  /* ======================= 3. Docker, Uvicorn and Gunicorn workers ======================= */
  var DK_CORES = 2, DK_MEM = 180, DK_POOL = 15, DK_DBMAX = 100, DK_VM_MB = 4096;
  var DK_W = 2 * DK_CORES + 1;
  var DK_USED = DK_W * DK_MEM, DK_CONN = DK_W * DK_POOL;
  if (DK_W !== 5 || DK_USED !== 900 || DK_CONN !== 75 || DK_CONN > DK_DBMAX) throw new Error('docker-workers: data');
  var dkCode = [
    '# Dockerfile · PaperKite API',
    'FROM python:3.12-slim',
    'ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1',
    'WORKDIR /app',
    'COPY requirements.txt .',
    'RUN pip install --no-cache-dir -r requirements.txt',
    'COPY app ./app',
    'RUN useradd --create-home appuser',
    'USER appuser',
    'EXPOSE 8000',
    '',
    '# A) one VM, no orchestrator: a process manager + workers',
    'CMD ["gunicorn", "app.main:app", "-k", "uvicorn.workers.UvicornWorker", \\',
    '     "--workers", "5", "--bind", "0.0.0.0:8000", "--timeout", "30"]',
    '',
    '# B) Kubernetes / ECS: one process per container, scale replicas',
    '# CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]',
    '',
    '# uvicorn --workers N (or fastapi run --workers N) also works for A'
  ].join('\n');
  var dkItems = [
    ['l0', 20, 16, 250, 40, 'tfastapi-box gray', '<code>python:3.12-slim</code> · base'],
    ['l1', 20, 62, 250, 40, 'tfastapi-box amber', '<code>pip install</code> · cached layer'],
    ['l2', 20, 108, 250, 40, 'tfastapi-box blue', '<code>COPY app</code> · changes often'],
    ['l3', 20, 154, 250, 40, 'tfastapi-box green', '<code>USER appuser</code> · not root'],
    ['ln', 20, 204, 250, 84, 'tfastapi-note amber', '<span id="tfastapi-dk-lnt">–</span>'],
    ['vm', 300, 16, 480, 272, 'tfastapi-box gray', '<span class="tfastapi-h" id="tfastapi-dk-vmt">–</span>'],
    ['gm', 320, 50, 440, 50, 'tfastapi-srv purple', 'gunicorn master<small>starts, watches and restarts workers</small>']
  ];
  for (var w = 0; w < DK_W; w++) {
    dkItems.push(['w' + w, 320 + w * 90, 110, 80, 82, 'tfastapi-srv blue', 'worker ' + (w + 1) + '<small>' + DK_MEM + ' MB<br>pool ' + DK_POOL + '</small>']);
  }
  for (var p = 0; p < 3; p++) {
    dkItems.push(['p' + p, 320 + p * 150, 50, 140, 142, 'tfastapi-srv green', 'pod ' + (p + 1) + '<small>1 uvicorn process<br>limits: 1 CPU, 512 MB<br>probes: /health</small>']);
  }
  dkItems.push(
    ['calc', 320, 204, 440, 74, 'tfastapi-json gray', '<span id="tfastapi-dk-calct">–</span>'],
    ['note', 20, 300, 760, 86, 'tfastapi-note amber', '<span id="tfastapi-dk-nt">–</span>'],
    K.moral('moral', 'Small image, non-root, workers sized to CPU, memory and database limits')
  );
  var dkWs = 'w0 w1 w2 w3 w4';
  var dk = K.build('tfastapi-dk-', dkItems, [], [
    { line: K.lns(dkCode, 'FROM python:3.12-slim', 'ENV PYTHON'), show: 'l0',
      say: 'PaperKite ships the API as a container. A <b>slim</b> Python base keeps the image small; the two ENV lines stop .pyc files and make logs appear immediately.' },
    { line: K.lns(dkCode, 'COPY requirements.txt', 'RUN pip install', 'COPY app ./app'), show: 'l0 l1 l2 ln',
      say: 'Order matters: copy <code>requirements.txt</code> and install <b>before</b> copying the code. A code change then reuses the cached dependency layer, so builds take seconds, not minutes.',
      fx: function (a, $) { a.text('tfastapi-dk-lnt', 'Change one line of app code → only the <code>COPY app</code> layer and those after it rebuild.'); K.tone(a, $('ln'), 'amber'); } },
    { line: K.lns(dkCode, 'RUN useradd', 'USER appuser'), show: 'l0 l1 l2 l3 ln',
      say: 'Run as a <b>non-root</b> user. If an attacker ever gets code execution through a bug, they are not root inside the container.',
      fx: function (a, $) { a.text('tfastapi-dk-lnt', '<code>--no-cache-dir</code> keeps pip’s download cache out of the image; secrets never go into the image, they come as env vars at runtime.'); K.tone(a, $('ln'), 'green'); } },
    { line: K.lns(dkCode, 'EXPOSE 8000'), show: 'l0 l1 l2 l3 vm w0',
      say: 'One Python process has <b>one event loop</b>, and the GIL lets it run Python code on about <b>one CPU core</b>. On a ' + DK_CORES + '-core machine, one process leaves capacity unused.',
      fx: function (a) { a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · one process'); } },
    { line: K.lns(dkCode, '# A) one VM', 'CMD ["gunicorn"', '"--workers", "5"'), show: 'l0 l1 l2 l3 vm gm ' + dkWs,
      say: 'Option A: <b>Gunicorn</b> as a process manager with <b>Uvicorn workers</b>. Each worker is a full copy of the app with its own loop, memory and DB pool. The master restarts any that crash.',
      fx: function (a) { a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · ' + DK_W + ' workers'); } },
    { line: K.lns(dkCode, '"--workers", "5"'), show: 'l0 l1 l2 l3 vm gm calc ' + dkWs,
      say: 'A common starting point is <b>(2 × cores) + 1</b> = ' + DK_W + ' workers. Then check memory (' + DK_W + ' × ' + DK_MEM + ' MB = ' + DK_USED + ' MB) and database connections (' + DK_W + ' × ' + DK_POOL + ' = ' + DK_CONN + ' of ' + DK_DBMAX + ').',
      fx: function (a, $) {
        a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · ' + DK_W + ' workers');
        a.text('tfastapi-dk-calct', 'workers  = 2 × ' + DK_CORES + ' + 1        = <span class="n">' + DK_W + '</span>\nmemory   = ' + DK_W + ' × ' + DK_MEM + ' MB        = <span class="n">' + DK_USED + ' MB</span>  of ' + DK_VM_MB + '\nDB conns = ' + DK_W + ' × ' + DK_POOL + '            = <span class="e">' + DK_CONN + '</span>  of ' + DK_DBMAX + ' max');
      } },
    { line: K.lns(dkCode, '"--workers", "5"'), show: 'l0 l1 l2 l3 vm gm calc note ' + dkWs,
      say: 'That last number is the trap: a second VM with the same setup would need ' + (2 * DK_CONN) + ' connections, more than the database’s ' + DK_DBMAX + '. Size pools for <b>all</b> processes together.',
      fx: function (a, $) { a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · ' + DK_W + ' workers'); a.text('tfastapi-dk-nt', 'Fixes: smaller pools per worker, a connection pooler such as PgBouncer, or fewer workers per machine. The formula is a <b>start</b>, then measure under load.'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(dkCode, '# B) Kubernetes', '# CMD ["uvicorn"'), show: 'l0 l1 l2 l3 vm p0 p1 p2 note',
      say: 'Option B: on Kubernetes or ECS, run <b>one Uvicorn process per container</b> and let the platform run more replicas. It already restarts, balances and scales them.',
      fx: function (a, $) { a.text('tfastapi-dk-vmt', 'cluster · replicas scale with load'); a.text('tfastapi-dk-nt', 'One process per container gives clean CPU and memory limits, per-pod health checks and metrics, and simple autoscaling. Two process managers stacked add little.'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(dkCode, '"--timeout", "30"', '# uvicorn --workers N'), show: 'l0 l1 l2 l3 vm p0 p1 p2 note moral',
      say: 'Both options need <b>graceful shutdown</b>: on SIGTERM, stop taking new requests and finish the ones in flight before the platform kills the process.',
      fx: function (a, $) { a.text('tfastapi-dk-vmt', 'cluster · replicas scale with load'); a.text('tfastapi-dk-nt', 'Set the platform’s grace period longer than your slowest normal request. Keep <code>/health</code> cheap: no database call in the liveness probe.'); K.tone(a, $('note'), 'green'); } }
  ]);
  S.push({
    level: 'pro', id: 'docker-workers', title: 'Docker, Uvicorn and Gunicorn Workers', pillar: 'Deployment', file: 'Dockerfile', lang: 'dockerfile',
    tag: 'A slim, non-root image with cached dependency layers; <b>worker processes</b> to use every core on a VM, or <b>one process per container</b> on Kubernetes, sized to memory and DB limits.',
    code: dkCode, html: dk.html, steps: dk.steps
  });

  /* ======================= 4. Incident: a blocking call inside async code ======================= */
  var BI_T = ['18:50', '18:55', '19:00', '19:05', '19:10', '19:15', '19:20', '19:25', '19:30', '19:35'];
  var BI_P99 = [120, 125, 130, 2900, 4800, 4700, 4900, 1500, 140, 125];
  var BI_MAX = Math.max.apply(null, BI_P99), BI_CALL = 0.8, BI_RATE = 3;
  var BI_CAP = 1 / BI_CALL;
  if (BI_MAX !== 4900 || BI_T.length !== BI_P99.length || BI_CAP !== 1.25 || BI_RATE <= BI_CAP) throw new Error('blocking-incident: data');
  var biCode = [
    '# app/api/routers/orders.py · v2.14 (the change)',
    '@router.post("/orders", status_code=201)',
    'async def create_order(order: OrderIn, session: AsyncSessionDep):',
    '    saved = await orders.save(session, order)',
    '    if order.gift_wrap:',
    '        requests.post(WRAP_URL, json={"order": saved.id},',
    '                      timeout=10)              # ~0.8 s, blocks!',
    '    return saved',
    '',
    '# Fix A: await an async client (created once at startup)',
    '#   await wrap_client.post(WRAP_URL, json={"order": saved.id})',
    '# Fix B: move the blocking call to a thread',
    '#   await run_in_threadpool(requests.post, WRAP_URL, json=...)',
    '#   (or: await asyncio.to_thread(...))',
    '# Fix C: it does not belong in the request: send it to a queue',
    '',
    '# Detect: ruff ASYNC rules (blocking HTTP call in async function),',
    '#         asyncio debug "Executing <Task ...> took 0.812 seconds",',
    '#         an event-loop lag metric on the dashboard'
  ].join('\n');
  var BI_X0 = 60, BI_BW = 48, BI_GAP = 22, BI_H = 150, BI_Y = 190;
  var biItems = [
    ['ch', 20, 16, 760, 200, 'tfastapi-box gray', '<span class="tfastapi-h">p99 latency · POST /orders · ms</span>']
  ];
  BI_P99.forEach(function (v, k) {
    var h = Math.max(4, Math.round(v / BI_MAX * BI_H)), x = BI_X0 + k * (BI_BW + BI_GAP);
    biItems.push(['b' + k, x, BI_Y - h, BI_BW, h, 'tfastapi-bi-bar gray', '']);
    biItems.push(['v' + k, x - 6, BI_Y - h - 18, BI_BW + 12, 16, 'tfastapi-bi-v', String(v)]);
    biItems.push(['t' + k, x - 6, BI_Y + 4, BI_BW + 12, 16, 'tfastapi-bi-v', BI_T[k]]);
  });
  biItems.push(
    ['ev0', 430, 22, 150, 22, 'tfastapi-bi-ev amber', '19:00 sale opens'],
    ['ev1', 600, 22, 150, 22, 'tfastapi-bi-ev green', '19:22 flag off'],
    ['c0', 20, 228, 240, 66, 'tfastapi-box red', '<span class="tfastapi-h">symptom</span>every endpoint slow, even /health'],
    ['c1', 280, 228, 240, 66, 'tfastapi-box amber', '<span class="tfastapi-h">clue</span>CPU only 12%, yet requests queue'],
    ['c2', 540, 228, 240, 66, 'tfastapi-box purple', '<span class="tfastapi-h">side effect</span>liveness probe fails, pods restart'],
    ['note', 20, 304, 760, 84, 'tfastapi-note amber', '<span id="tfastapi-bi-nt">–</span>'],
    K.moral('moral', 'In async def, every slow call must be awaited, threaded, or moved out of the request')
  );
  var biBars = function (a, upto, tn) {
    BI_P99.forEach(function (v, k) {
      var on = k <= upto;
      a.css('tfastapi-bi-b' + k, 'opacity', on ? '1' : '.15');
      a.css('tfastapi-bi-v' + k, 'opacity', on ? '1' : '0');
      K.tone(a, 'tfastapi-bi-b' + k, on ? (v > 1000 ? 'red' : tn || 'blue') : 'gray');
    });
  };
  var biChart = 'ch b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 v0 v1 v2 v3 v4 v5 v6 v7 v8 v9 t0 t1 t2 t3 t4 t5 t6 t7 t8 t9';
  var bi = K.build('tfastapi-bi-', biItems, [], [
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0',
      say: 'Friday, 19:00 JST: PaperKite’s year-end sale opens. Until now p99 latency for orders was about <b>' + BI_P99[2] + ' ms</b>.',
      fx: function (a) { biBars(a, 2); } },
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0 c0',
      say: 'Within ten minutes p99 hits <b>' + BI_P99[4] + ' ms</b>. Not just orders: browsing, login, even <code>/health</code> are slow. The on-call engineer, Mei, opens an incident.',
      fx: function (a) { biBars(a, 4); } },
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0 c0 c1 c2',
      say: 'Clues: CPU is low, so it is not raw overload; requests are <b>waiting</b>. Then the liveness probe times out and Kubernetes restarts pods, which makes the queue longer.',
      fx: function (a) { biBars(a, 6); } },
    { line: K.lns(biCode, 'async def create_order', 'if order.gift_wrap', 'requests.post(WRAP_URL', '# ~0.8 s, blocks!'), show: biChart + ' ev0 c0 c1 c2 note',
      say: 'Mei checks what changed: release v2.14 added gift wrapping. Inside <code>async def</code> it calls <code>requests.post</code> to the wrapping partner: <b>' + BI_CALL + ' s of a frozen event loop</b> per gift order.',
      fx: function (a, $) { biBars(a, 6); a.text('tfastapi-bi-nt', 'One process per pod, one loop per process. While <code>requests.post</code> waits, that pod serves <b>nothing else</b>.'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(biCode, '# ~0.8 s, blocks!'), show: biChart + ' ev0 c0 c1 c2 note',
      say: 'The maths: a pod can finish at most 1 ÷ ' + BI_CALL + ' = <b>' + BI_CAP + '</b> gift orders per second. The sale sends about <b>' + BI_RATE + '</b> per second per pod, so the queue only grows.',
      fx: function (a, $) { biBars(a, 6); a.text('tfastapi-bi-nt', 'capacity ' + BI_CAP + '/s &lt; arrivals ' + BI_RATE + '/s → the queue grows every second → timeouts → retries → even more load.'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(biCode, 'if order.gift_wrap'), show: biChart + ' ev0 ev1 note',
      say: '<b>Mitigate first, fix later.</b> At 19:22 the team turns the gift-wrap feature flag off. By 19:30 p99 is back to ' + BI_P99[8] + ' ms; wrapping requests are collected for later.',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'A feature flag or a rollback to v2.13 is faster than writing a fix under pressure.'); K.tone(a, $('note'), 'green'); } },
    { line: K.lns(biCode, '# Fix A', 'await wrap_client.post', '# Fix B', 'run_in_threadpool', 'asyncio.to_thread', '# Fix C'), show: biChart + ' ev0 ev1 note',
      say: 'The real fix, three options: <b>A</b> await an async HTTP client, <b>B</b> move the blocking call to a thread, <b>C</b> take it out of the request into a queue. PaperKite picks C: wrapping can happen later.',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'A: <code>httpx.AsyncClient</code> · B: <code>run_in_threadpool</code> / <code>asyncio.to_thread</code> · C: an order event in a queue; the partner call gets retries too.'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(biCode, '# Detect: ruff ASYNC', 'asyncio debug', 'event-loop lag'), show: biChart + ' ev0 ev1 note',
      say: 'Make it <b>detectable</b>: a lint rule in CI flags blocking calls in async functions, asyncio debug mode logs slow callbacks, and a loop-lag graph sits on the dashboard.',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'ruff’s ASYNC rules catch <code>requests</code> and <code>time.sleep</code> in <code>async def</code> before review. Loop lag above 100 ms pages the on-call engineer.'); K.tone(a, $('note'), 'purple'); } },
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0 ev1 note moral',
      say: 'The blameless postmortem lists actions with owners: the lint rule, a load test with gift orders, and a cheap liveness probe with a longer timeout so slow pods are not killed in a spiral.',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'Postmortem actions · Lint rule (Ken, 1 week) · Sale load test incl. gift wrap (Mei, before next sale) · Probe tuning (Sora, 1 week) · Queue for partner calls (team, next sprint)'); K.tone(a, $('note'), 'green'); } }
  ]);
  S.push({
    level: 'pro', id: 'blocking-incident', title: 'Incident: A Blocking Call Inside Async Code', pillar: 'Incident', file: 'orders.py',
    tag: 'One <code>requests.post</code> inside <b>async def</b> froze every pod during a sale. How the team spotted it, <b>mitigated</b> with a flag, fixed it, and made it <b>detectable</b>.',
    code: biCode, html: bi.html, steps: bi.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'project-structure': {
      facts: [
        ['APIRouter', 'A group of routes with a shared prefix, tags and dependencies'],
        ['include_router', 'Mounts a router on the app (or on another router)'],
        ['Service layer', 'Business rules as plain functions or classes, without HTTP objects'],
        ['App factory', '<code>create_app()</code> builds and wires the app in one place']
      ],
      pitfalls: [
        'Splitting by technical layer only (all routes in one folder) until features are scattered everywhere.',
        'Passing <code>Request</code> or <code>HTTPException</code> into services, tying them to HTTP.',
        'Circular imports between models and services.'
      ],
      uses: [
        'Teams of several developers working on separate features in parallel.',
        'Reusing services from batch jobs, CLIs or queue workers.',
        'Versioned APIs with <code>/v1</code> and <code>/v2</code> routers side by side.'
      ],
      interview: [
        { q: 'How would you structure a FastAPI project of 40 endpoints?', a: 'Routers per feature with prefixes and tags, schemas for API shapes, a service layer for business rules, models for persistence, a deps module and a config module, with tests mirroring the package and imports flowing in one direction.' },
        { q: 'How do you avoid circular imports?', a: 'Keep a strict import direction (routers → services → models), keep config at the bottom, and move shared code down a layer instead of importing upward.' }
      ]
    },
    'settings-secrets': {
      facts: [
        ['BaseSettings', 'pydantic-settings: a model filled from env vars, .env and defaults'],
        ['Priority', 'init arguments > environment variables > .env file > defaults'],
        ['SecretStr', 'Masks the value in str/repr; read with get_secret_value()'],
        ['@lru_cache', 'Builds Settings once; also an easy dependency to override']
      ],
      pitfalls: [
        'Committing <code>.env</code> or keys to Git; history keeps them after deletion.',
        'Reading <code>os.environ</code> all over the code, untyped and unchecked.',
        'Printing the whole settings object in a startup log without SecretStr.'
      ],
      uses: [
        'One container image for dev, staging and production.',
        'Feature switches and limits tuned per environment.',
        'Secrets injected by a cloud secret manager at runtime.'
      ],
      interview: [
        { q: 'A secret was pushed to a public repository. What do you do first?', a: 'Rotate (revoke and replace) it immediately, then look for misuse in logs, then clean history and add prevention: .gitignore, secret scanning in pre-commit and CI.' },
        { q: 'Why fail at startup when a setting is missing?', a: 'A failed deploy is visible at once and the old version keeps serving, instead of a hidden error later in production traffic.' }
      ]
    },
    'docker-workers': {
      facts: [
        ['Layer cache', 'Install dependencies before copying code so code changes rebuild fast'],
        ['UvicornWorker', 'Lets Gunicorn manage Uvicorn worker processes (<code>-k uvicorn.workers.UvicornWorker</code>)'],
        ['(2 × cores) + 1', 'A common starting point for worker count, then measure'],
        ['One process per container', 'The usual pattern on Kubernetes/ECS; scale by replicas']
      ],
      pitfalls: [
        'Running as root in the container.',
        'Many workers × a big DB pool exceeding the database’s connection limit.',
        'A liveness probe that calls the database, so a slow database restarts every pod.'
      ],
      uses: [
        'A single VM or on-premise server: Gunicorn with Uvicorn workers.',
        'Kubernetes, ECS or Cloud Run: one Uvicorn process per container with autoscaling.',
        'Local development with docker compose, same image as production.'
      ],
      interview: [
        { q: 'Why run several workers for a FastAPI app on one VM?', a: 'Each Python process runs Python code on about one core because of the GIL and has one event loop. Several worker processes use all cores and isolate crashes.' },
        { q: 'Why one process per container on Kubernetes?', a: 'The orchestrator already restarts, load-balances and scales; one process gives clean resource limits, health checks and metrics per pod.' }
      ]
    },
    'blocking-incident': {
      facts: [
        ['Blocking call', 'A call that holds the thread until done: requests, time.sleep, sync DB drivers'],
        ['Event-loop lag', 'How late scheduled callbacks run; a direct signal of blocking'],
        ['run_in_threadpool / to_thread', 'Run a blocking call in a thread from async code'],
        ['Blameless postmortem', 'Timeline, causes and actions with owners, without blaming people']
      ],
      pitfalls: [
        'Restarting pods as the only response, which drops in-flight work and hides the cause.',
        'Liveness probes so strict that slow pods are killed and the remaining ones overload.',
        'Fixing forward under pressure instead of turning the feature off first.'
      ],
      uses: [
        'Reviewing pull requests that add a third-party call to an async endpoint.',
        'Load tests before a sale or campaign with realistic feature mixes.',
        'Dashboards with p99 latency, loop lag and saturation side by side.'
      ],
      interview: [
        { q: 'All endpoints of an async service are slow but CPU is low. What do you suspect?', a: 'Something is blocking the event loop or waiting on a shared limit (a blocking call in async def, an exhausted DB or thread pool). Check recent changes, loop lag and pool metrics.' },
        { q: 'Name three ways to fix a blocking HTTP call inside async def.', a: 'Use an async client and await it; move the call to a thread with run_in_threadpool or asyncio.to_thread; or move the work out of the request into a queue.' }
      ]
    }
  });
})();
