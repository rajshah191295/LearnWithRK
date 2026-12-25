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
    ['big', 20, 16, 250, 110, 'tfastapi-srv red', 'main.py<small>' + PS_LINES.toLocaleString('en-US') + ' 行 · ' + PS_EP + ' エンドポイント · ' + PS_DEVS + ' 人の開発者が同じファイルを編集</small>'],
    ['main', 20, 16, 250, 64, 'tfastapi-srv gray', 'app/main.py<small>create_app() + include_router</small>']
  ];
  PS_R.forEach(function (r, k) {
    psItems.push(['r' + k, 300 + k * 162, 16, 150, 64, 'tfastapi-srv ' + r[2], 'routers/' + r[0] + '.py<small>' + r[1] + ' endpoints</small>']);
  });
  psItems.push(
    ['sch', 300, 120, 150, 60, 'tfastapi-srv amber', 'schemas/<small>API の形</small>'],
    ['svc', 462, 120, 150, 60, 'tfastapi-srv purple', 'services/<small>業務ルール</small>'],
    ['dep', 624, 120, 156, 60, 'tfastapi-srv blue', 'api/deps.py<small>セッション、ユーザー</small>'],
    ['mod', 462, 220, 150, 60, 'tfastapi-srv green', 'models/<small>テーブル</small>'],
    ['cfg', 624, 220, 156, 60, 'tfastapi-srv gray', 'core/config.py<small>app の何も import しない</small>'],
    ['tst', 20, 120, 250, 160, 'tfastapi-json gray', 'tests/\n├── api/test_books.py\n├── api/test_orders.py\n├── services/test_catalog.py\n└── conftest.py\n<span class="d">  services は HTTP なしでテスト</span>'],
    ['note', 20, 298, 760, 88, 'tfastapi-note amber', '<span id="tfastapi-ps-nt">–</span>'],
    K.moral('moral', '機能で分け、責務で層を作り、import は一方向に保つ')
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
      say: '実際の状況: PaperKite の <code>main.py</code> は <b>' + PS_LINES.toLocaleString('en-US') + ' 行</b>に膨らみ、 ' + PS_EP + ' 個のエンドポイントがあります。 ' + PS_DEVS + ' 人の開発者が毎日編集していて、マージの競合で週に 1 時間が消えています。' },
    { line: K.lns(psCode, 'api/routers/', 'router = APIRouter'), show: 'main r0 r1 r2', w: 'wm0',
      say: 'まず<b>機能</b>で分けます。機能ごとに <code>APIRouter</code> を作ります: books ' + PS_R[0][1] + '、orders ' + PS_R[1][1] + '、members ' + PS_R[2][1] + ' = ' + PS_EP + ' 個のエンドポイントが、3 つのファイルに分かれました。' },
    { line: K.lns(psCode, 'router = APIRouter(prefix="/books"', '@router.get("/{book_id}")', 'app.include_router(r.router)'), show: 'main r0 r1 r2', w: 'wm0',
      say: '<code>prefix="/books"</code> と <code>tags</code> はルーターで一度だけ設定するので、<code>@router.get("/{book_id}")</code> は <code>/books/{book_id}</code> を受け持ちます。<code>main.py</code> はルーターを取り込むだけです。',
      fx: function (a, $) { a.flash($('r0')); } },
    { line: K.lns(psCode, 'schemas/', 'services/', 'models/', 'api/deps.py'), show: 'main r0 r1 r2 sch svc dep mod cfg', w: 'wm0 w0 w1 w2 w3 w4',
      say: '次に<b>責務</b>で層に分けます: schemas は API の形、services は HTTP を含まない業務ルール、models はテーブル、deps はセッションとユーザーを提供します。' },
    { line: K.lns(psCode, 'from app.api.deps', 'from app.services import catalog', 'return catalog.get_book'), show: 'main r0 r1 r2 sch svc dep mod cfg note', w: 'wm0 w0 w1 w2 w3 w4',
      say: '大事なルール: import は<b>一方向</b>、routers → services → models。config はみんなに import され、app からは何も import しません。',
      fx: function (a, $) { a.text('tfastapi-ps-nt', 'routers は services、schemas、deps を import してよい · services は models を import してよい · models は上の層を何も import しない'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(psCode, '# │   ├── services/', '# │   └── models/'), show: 'main r0 r1 r2 sch svc dep mod cfg note', w: 'wm0 w0 w1 w2 w3 w4 wx',
      say: '2 日目のインシデント: <code>models/book.py</code> が <code>services.pricing</code> を import し、それが <code>models</code> を import します。Python は「partially initialized module」で失敗します。<b>循環 import</b> です。',
      fx: function (a, $) {
        K.tone(a, $('mod'), 'red');
        a.text('tfastapi-ps-nt', '<code>ImportError: cannot import name \'Book\' from partially initialized module \'app.models.book\'</code><br>修正: 価格のロジックを services に移し、models から上向きの import をなくす。');
        K.tone(a, $('note'), 'red');
      } },
    { line: K.lns(psCode, 'def create_app', 'return app', 'app = create_app()'), show: 'main r0 r1 r2 sch svc dep mod cfg note', w: 'wm0 w0 w1 w2 w3 w4',
      say: 'アプリの<b>ファクトリー</b> <code>create_app()</code> が、アプリを 1 か所で組み立てます。テストやスクリプトは新しいアプリを作れ、起動時の配線も読みやすくなります。',
      fx: function (a, $) { K.tone(a, $('mod'), 'green'); a.text('tfastapi-ps-nt', 'Uvicorn は今も <code>app.main:app</code> を指します。ファクトリーはそのオブジェクトを作るだけです。'); K.tone(a, $('note'), 'green'); } },
    { line: K.lns(psCode, '# └── tests/'), show: 'main r0 r1 r2 sch svc dep mod cfg tst', w: 'wm0 w0 w1 w2 w3 w4',
      say: '<code>tests/</code> は <code>app/</code> と同じ構成です。services は HTTP を何も知らないので、業務ルールの大半は普通の関数として、クライアントなしで速くテストできます。',
      fx: function (a, $) { K.tone(a, $('mod'), 'green'); } },
    { line: K.lns(psCode, '# paperkite-api/'), show: 'main r0 r1 r2 sch svc dep mod cfg tst note moral', w: 'wm0 w0 w1 w2 w3 w4',
      say: '1 か月後の結果: マージの競合はほぼなくなり、新しい開発者は機能からコードを探せ、各層の役目は 1 つになりました。',
      fx: function (a, $) { K.tone(a, $('mod'), 'green'); a.text('tfastapi-ps-nt', '早すぎる分割はしないこと。エンドポイントが 5 つなら 1 ファイルで十分です。人が互いの足を踏み始めたら分けましょう。'); K.tone(a, $('note'), 'amber'); } }
  ]);
  S.push({
    level: 'pro', id: 'project-structure', title: '大きくなるプロジェクトの構成', pillar: 'アーキテクチャ', file: 'layout.py',
    tag: '1 つの <code>main.py</code> に全部が入っていたら、APIRouter で<b>機能</b>ごとに分け、<b>責務</b>で層を作り、import を<b>一方向</b>に流します。',
    code: psCode, html: ps.html, steps: ps.steps
  });

  /* ======================= 2. Settings and secrets ======================= */
  /* field, default, .env, env var, final */
  var SE = [
    ['env', '"dev"', '–', '"prod"', '"prod"'],
    ['database_url', 'sqlite:///./dev.db', '–', 'postgresql://…', 'postgresql://…'],
    ['jwt_secret', '（必須）', 'local-dev-only…', '秘密管理から', '**********'],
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
    ['bad', 20, 16, 760, 60, 'tfastapi-json red', 'DATABASE_URL = <span class="s">"postgresql://admin:Pa55…@prod-db/pk"</span>   <span class="d"># main.py の中</span>\nJWT_SECRET   = <span class="s">"super-secret-123"</span>                     <span class="d"># 開発も本番も同じ、Git の履歴にも残る</span>'],
    ['th', 20, 90, 760, 22, 'tfastapi-row tfastapi-head', cell(SEW[0], 'フィールド') + cell(SEW[1], '既定値') + cell(SEW[2], '.env ファイル') + cell(SEW[3], '環境変数') + cell(SEW[4], '最終値')]
  ];
  SE.forEach(function (r, k) {
    seItems.push(['r' + k, 20, 116 + k * 34, 760, 30, 'tfastapi-row gray', cell(SEW[0], r[0], 'm') + cell(SEW[1], r[1], 'm', 'tfastapi-se-d' + k) +
      cell(SEW[2], r[2], 'm', 'tfastapi-se-f' + k) + cell(SEW[3], r[3], 'm', 'tfastapi-se-e' + k) + cell(SEW[4], '–', 'm', 'tfastapi-se-v' + k)]);
  });
  seItems.push(
    ['note', 20, 296, 760, 90, 'tfastapi-note amber', '<span id="tfastapi-se-nt">–</span>'],
    K.moral('moral', '設定は環境から、型付きで起動時にチェック。秘密は決して Git に入れない')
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
      say: 'PaperKite の出発点: 本番データベースのパスワードと JWT の秘密鍵が <code>main.py</code> に<b>ハードコード</b>されていました。どこでも同じ値で、リポジトリを見られる人なら誰でも見えます。' },
    { line: K.lns(seCode, 'class Settings(BaseSettings)', 'env: str', 'database_url: str', 'jwt_secret: SecretStr', 'token_minutes: int', 'docs_enabled: bool'), show: seAll,
      say: '<b>pydantic-settings</b> の <code>BaseSettings</code> は、すべての設定を<b>型</b>と既定値付きで宣言します。値が環境から来る Pydantic モデルです。',
      fx: function (a) { seShow(a, 0, false); } },
    { line: K.lns(seCode, 'env_file=".env"', '# PK_TOKEN_MINUTES=60'), show: seAll,
      say: 'ノート PC では <code>.env</code> ファイルがローカルの値を埋めます。<code>PK_TOKEN_MINUTES=60</code> が既定値 30 を上書きします。<code>PK_</code> の接頭辞で名前の衝突を防ぎます。',
      fx: function (a) { seShow(a, 1, false); } },
    { line: K.lns(seCode, 'env_prefix="PK_"', '# production: env vars'), show: seAll,
      say: '本物の<b>環境変数</b>は <code>.env</code> ファイルより優先され、.env ファイルは既定値より優先されます。本番ではプラットフォームが <code>PK_ENV</code>、<code>PK_DATABASE_URL</code>、そして秘密を設定します。',
      fx: function (a) { seShow(a, 2, false); } },
    { line: K.lns(seCode, 'token_minutes: int = 30', 'docs_enabled: bool = True'), show: seAll,
      say: '環境変数の値は常に<b>文字列</b>です。Pydantic が変換します: <code>"60"</code> → 60、<code>"false"</code> → False。<code>"sixty"</code> のような打ち間違いなら、アプリは起動時に止まります。',
      fx: function (a) { seShow(a, 2, true); } },
    { line: K.lns(seCode, 'jwt_secret: SecretStr'), show: seAll + ' note',
      say: '<code>SecretStr</code> はログ、トレースバック、<code>repr</code> で <b>**********</b> と表示されます。本当に必要なコードだけが、意図して <code>get_secret_value()</code> を呼びます。',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', '<code>print(settings)</code> → <code>jwt_secret=SecretStr(\'**********\')</code> · <code>settings.jwt_secret.get_secret_value()</code> → 本物の値。署名する場所だけで使う。'); K.tone(a, $('note'), 'purple'); } },
    { line: K.lns(seCode, '# no default: required'), show: seAll + ' note',
      say: '<code>jwt_secret</code> には既定値がないので、それを忘れたデプロイは分かりやすい検証エラーで<b>起動時に失敗</b>します。午前 2 時の最初のログインで失敗するのではありません。',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', '<code>ValidationError: 1 validation error for Settings · jwt_secret · Field required</code><br>起動時にすぐ失敗するのは長所です。新しいポッドが起動を拒んでいる間も、古い版が動き続けます。'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(seCode, '@lru_cache', 'def get_settings', 'return Settings()'), show: seAll + ' note',
      say: '<code>@lru_cache</code> で <code>get_settings()</code> が環境を読むのは<b>一度だけ</b>になります。依存関係 <code>Depends(get_settings)</code> として使えば、テストでオーバーライドできます。',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', 'テスト: <code>app.dependency_overrides[get_settings] = lambda: Settings(jwt_secret="test", env="test")</code>'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(seCode, '# .env  (local only', '# from its secret manager'), show: 'bad note',
      say: 'インシデント: インターンのコミットに、本物のステージングの秘密が入った <code>.env</code> が含まれていました。<b>まず鍵をローテーション</b>し、それから片付けます。後でファイルを消しても Git の履歴からは消えません。',
      fx: function (a, $) { a.text('tfastapi-se-nt', '① 今すぐ秘密をローテーション（それで署名したトークンはすべて無効、ユーザーは再ログイン） ② 悪用がないかログを確認 ③ <code>.env</code> を <code>.gitignore</code> に入れ、pre-commit と CI にシークレットスキャナーを追加 ④ 責めないふりかえり: 安全なやり方をいちばん楽なやり方にする'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(seCode, 'class Settings(BaseSettings)'), show: seAll + ' note moral',
      say: '今は 1 つのイメージが開発、ステージング、本番で動き、違うのは<b>環境</b>だけです。秘密はプラットフォームのシークレットマネージャーにあり、そのサービスだけが読めます。',
      fx: function (a, $) { seShow(a, 2, true); a.text('tfastapi-se-nt', 'どこでも同じコードとイメージ · 設定は環境変数 · 秘密はシークレットマネージャー · 起動時に型でチェック。'); K.tone(a, $('note'), 'green'); } }
  ]);
  S.push({
    level: 'pro', id: 'settings-secrets', title: '設定と秘密情報', pillar: '運用', file: 'config.py',
    tag: '<b>pydantic-settings</b> は環境変数と <code>.env</code> から型付きの設定を読み、足りないものがあればすぐに失敗し、<b>SecretStr</b> で秘密を隠します。漏れた鍵はまずローテーションします。',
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
    ['l0', 20, 16, 250, 40, 'tfastapi-box gray', '<code>python:3.12-slim</code> · ベース'],
    ['l1', 20, 62, 250, 40, 'tfastapi-box amber', '<code>pip install</code> · キャッシュされるレイヤー'],
    ['l2', 20, 108, 250, 40, 'tfastapi-box blue', '<code>COPY app</code> · よく変わる'],
    ['l3', 20, 154, 250, 40, 'tfastapi-box green', '<code>USER appuser</code> · root ではない'],
    ['ln', 20, 204, 250, 84, 'tfastapi-note amber', '<span id="tfastapi-dk-lnt">–</span>'],
    ['vm', 300, 16, 480, 272, 'tfastapi-box gray', '<span class="tfastapi-h" id="tfastapi-dk-vmt">–</span>'],
    ['gm', 320, 50, 440, 50, 'tfastapi-srv purple', 'gunicorn master<small>ワーカーを起動、監視、再起動</small>']
  ];
  for (var w = 0; w < DK_W; w++) {
    dkItems.push(['w' + w, 320 + w * 90, 110, 80, 82, 'tfastapi-srv blue', 'ワーカー ' + (w + 1) + '<small>' + DK_MEM + ' MB<br>pool ' + DK_POOL + '</small>']);
  }
  for (var p = 0; p < 3; p++) {
    dkItems.push(['p' + p, 320 + p * 150, 50, 140, 142, 'tfastapi-srv green', 'ポッド ' + (p + 1) + '<small>uvicorn プロセス 1 つ<br>制限: 1 CPU、512 MB<br>プローブ: /health</small>']);
  }
  dkItems.push(
    ['calc', 320, 204, 440, 74, 'tfastapi-json gray', '<span id="tfastapi-dk-calct">–</span>'],
    ['note', 20, 300, 760, 86, 'tfastapi-note amber', '<span id="tfastapi-dk-nt">–</span>'],
    K.moral('moral', '小さなイメージ、root 以外、ワーカー数は CPU、メモリ、データベースの上限に合わせる')
  );
  var dkWs = 'w0 w1 w2 w3 w4';
  var dk = K.build('tfastapi-dk-', dkItems, [], [
    { line: K.lns(dkCode, 'FROM python:3.12-slim', 'ENV PYTHON'), show: 'l0',
      say: 'PaperKite は API をコンテナで出荷します。<b>slim</b> な Python のベースでイメージを小さく保ち、2 つの ENV 行で .pyc ファイルを作らず、ログをすぐに出します。' },
    { line: K.lns(dkCode, 'COPY requirements.txt', 'RUN pip install', 'COPY app ./app'), show: 'l0 l1 l2 ln',
      say: '順番が大事です。コードをコピーする<b>前に</b> <code>requirements.txt</code> をコピーしてインストールします。するとコードを変えても依存関係のキャッシュを再利用でき、ビルドは数分ではなく数秒で終わります。',
      fx: function (a, $) { a.text('tfastapi-dk-lnt', 'アプリのコードを 1 行変える → 再ビルドされるのは <code>COPY app</code> のレイヤーとその後だけ。'); K.tone(a, $('ln'), 'amber'); } },
    { line: K.lns(dkCode, 'RUN useradd', 'USER appuser'), show: 'l0 l1 l2 l3 ln',
      say: '<b>root 以外</b>のユーザーで動かします。万一バグを通じて攻撃者がコードを実行できても、コンテナの中で root にはなれません。',
      fx: function (a, $) { a.text('tfastapi-dk-lnt', '<code>--no-cache-dir</code> で pip のダウンロードキャッシュをイメージに入れません。秘密はイメージに入れず、実行時に環境変数として渡します。'); K.tone(a, $('ln'), 'green'); } },
    { line: K.lns(dkCode, 'EXPOSE 8000'), show: 'l0 l1 l2 l3 vm w0',
      say: 'Python のプロセス 1 つには<b>イベントループが 1 つ</b>あり、GIL のため Python のコードを実行できるのは<b>CPU コア約 1 つ</b>分です。そのため ' + DK_CORES + 'コアのマシンでは、1 プロセスだと余力が残ります。',
      fx: function (a) { a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · 1 プロセス'); } },
    { line: K.lns(dkCode, '# A) one VM', 'CMD ["gunicorn"', '"--workers", "5"'), show: 'l0 l1 l2 l3 vm gm ' + dkWs,
      say: '選択肢 A: プロセスマネージャーとしての <b>Gunicorn</b> と <b>Uvicorn ワーカー</b>。ワーカーはそれぞれアプリの完全なコピーで、自分のループ、メモリ、DB プールを持ちます。落ちたワーカーはマスターが再起動します。',
      fx: function (a) { a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · ' + DK_W + ' workers'); } },
    { line: K.lns(dkCode, '"--workers", "5"'), show: 'l0 l1 l2 l3 vm gm calc ' + dkWs,
      say: 'よく使われる出発点は <b>(2 × コア数) + 1</b> = ' + DK_W + ' ワーカーです。次にメモリ (' + DK_W + ' × ' + DK_MEM + ' MB = ' + DK_USED + ' MB) とデータベース接続 (' + DK_W + ' × ' + DK_POOL + ' = ' + DK_CONN + ' / ' + DK_DBMAX + ').',
      fx: function (a, $) {
        a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · ' + DK_W + ' workers');
        a.text('tfastapi-dk-calct', 'workers  = 2 × ' + DK_CORES + ' + 1        = <span class="n">' + DK_W + '</span>\nmemory   = ' + DK_W + ' × ' + DK_MEM + ' MB        = <span class="n">' + DK_USED + ' MB</span>  / ' + DK_VM_MB + '\nDB conns = ' + DK_W + ' × ' + DK_POOL + '            = <span class="e">' + DK_CONN + '</span>  of ' + DK_DBMAX + ' max');
      } },
    { line: K.lns(dkCode, '"--workers", "5"'), show: 'l0 l1 l2 l3 vm gm calc note ' + dkWs,
      say: '最後の数字が落とし穴です。同じ構成の VM がもう 1 台あると ' + (2 * DK_CONN) + ' 本の接続が必要になり、データベースの上限 ' + DK_DBMAX + 'を超えます。プールは<b>すべての</b>プロセスを合わせて考えましょう。',
      fx: function (a, $) { a.text('tfastapi-dk-vmt', 'VM · ' + DK_CORES + ' vCPU · ' + DK_VM_MB + ' MB · ' + DK_W + ' workers'); a.text('tfastapi-dk-nt', '対策: ワーカーごとのプールを小さくする、PgBouncer のようなコネクションプーラーを使う、マシンあたりのワーカーを減らす。式は<b>出発点</b>で、その後は負荷をかけて測ります。'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(dkCode, '# B) Kubernetes', '# CMD ["uvicorn"'), show: 'l0 l1 l2 l3 vm p0 p1 p2 note',
      say: '選択肢 B: Kubernetes や ECS では、<b>コンテナごとに Uvicorn のプロセスを 1 つ</b>動かし、レプリカを増やすのはプラットフォームに任せます。再起動、負荷分散、スケールはすでにやってくれます。',
      fx: function (a, $) { a.text('tfastapi-dk-vmt', 'クラスター · 負荷に応じてレプリカが増減'); a.text('tfastapi-dk-nt', 'コンテナごとに 1 プロセスなら、CPU とメモリの制限がはっきりし、ポッドごとのヘルスチェックとメトリクス、単純なオートスケールが得られます。プロセスマネージャーを 2 段重ねても得るものはわずかです。'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(dkCode, '"--timeout", "30"', '# uvicorn --workers N'), show: 'l0 l1 l2 l3 vm p0 p1 p2 note moral',
      say: 'どちらの選択肢にも<b>グレースフルシャットダウン</b>が必要です。SIGTERM を受けたら新しいリクエストを受けるのをやめ、プラットフォームがプロセスを止める前に処理中のものを終えます。',
      fx: function (a, $) { a.text('tfastapi-dk-vmt', 'クラスター · 負荷に応じてレプリカが増減'); a.text('tfastapi-dk-nt', 'プラットフォームの猶予時間は、ふだんの最も遅いリクエストより長くします。<code>/health</code> は軽く保ち、liveness プローブでデータベースを呼ばないこと。'); K.tone(a, $('note'), 'green'); } }
  ]);
  S.push({
    level: 'pro', id: 'docker-workers', title: 'Docker、Uvicorn、Gunicorn のワーカー', pillar: 'デプロイ', file: 'Dockerfile', lang: 'dockerfile',
    tag: '依存関係のレイヤーをキャッシュする、slim で root 以外のイメージ。VM ではすべてのコアを使う<b>ワーカープロセス</b>、Kubernetes では<b>コンテナごとに 1 プロセス</b>。数はメモリと DB の上限に合わせます。',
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
    ['ch', 20, 16, 760, 200, 'tfastapi-box gray', '<span class="tfastapi-h">p99 レイテンシ · POST /orders · ms</span>']
  ];
  BI_P99.forEach(function (v, k) {
    var h = Math.max(4, Math.round(v / BI_MAX * BI_H)), x = BI_X0 + k * (BI_BW + BI_GAP);
    biItems.push(['b' + k, x, BI_Y - h, BI_BW, h, 'tfastapi-bi-bar gray', '']);
    biItems.push(['v' + k, x - 6, BI_Y - h - 18, BI_BW + 12, 16, 'tfastapi-bi-v', String(v)]);
    biItems.push(['t' + k, x - 6, BI_Y + 4, BI_BW + 12, 16, 'tfastapi-bi-v', BI_T[k]]);
  });
  biItems.push(
    ['ev0', 430, 22, 150, 22, 'tfastapi-bi-ev amber', '19:00 セール開始'],
    ['ev1', 600, 22, 150, 22, 'tfastapi-bi-ev green', '19:22 フラグ off'],
    ['c0', 20, 228, 240, 66, 'tfastapi-box red', '<span class="tfastapi-h">症状</span>全エンドポイントが遅い。/health さえも'],
    ['c1', 280, 228, 240, 66, 'tfastapi-box amber', '<span class="tfastapi-h">手がかり</span>CPU は 12% なのにリクエストが詰まる'],
    ['c2', 540, 228, 240, 66, 'tfastapi-box purple', '<span class="tfastapi-h">副作用</span>liveness プローブが失敗し、ポッドが再起動'],
    ['note', 20, 304, 760, 84, 'tfastapi-note amber', '<span id="tfastapi-bi-nt">–</span>'],
    K.moral('moral', 'async def の中の遅い呼び出しは、await するか、スレッドに出すか、リクエストの外へ')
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
      say: '金曜 19:00 JST、PaperKite の年末セールが始まります。それまで注文の p99 レイテンシは約 <b>' + BI_P99[2] + ' ms</b> です。',
      fx: function (a) { biBars(a, 2); } },
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0 c0',
      say: '10 分以内に p99 は <b>' + BI_P99[4] + ' ms</b> に達します。注文だけでなく、閲覧、ログイン、<code>/health</code> まで遅くなりました。当番エンジニアの Mei さんがインシデントを宣言します。',
      fx: function (a) { biBars(a, 4); } },
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0 c0 c1 c2',
      say: '手がかり: CPU は低いので、単なる過負荷ではありません。リクエストは<b>待って</b>います。さらに liveness プローブがタイムアウトし、Kubernetes がポッドを再起動して、キューはもっと長くなります。',
      fx: function (a) { biBars(a, 6); } },
    { line: K.lns(biCode, 'async def create_order', 'if order.gift_wrap', 'requests.post(WRAP_URL', '# ~0.8 s, blocks!'), show: biChart + ' ev0 c0 c1 c2 note',
      say: 'Mei さんは何が変わったかを確かめます。リリース v2.14 でギフトラッピングが加わり、<code>async def</code> の中でラッピング業者へ <code>requests.post</code> を呼んでいました。ギフト注文 1 件ごとに <b>' + BI_CALL + ' 秒、イベントループが止まります</b>。',
      fx: function (a, $) { biBars(a, 6); a.text('tfastapi-bi-nt', 'ポッドごとに 1 プロセス、プロセスごとに 1 ループ。<code>requests.post</code> が待っている間、そのポッドは<b>ほかに何も</b>処理しません。'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(biCode, '# ~0.8 s, blocks!'), show: biChart + ' ev0 c0 c1 c2 note',
      say: '計算: 1 つのポッドが 1 秒に終えられるギフト注文は最大 1 ÷ ' + BI_CALL + ' = <b>' + BI_CAP + '</b> 件。セールでは 1 ポッドあたり毎秒約 <b>' + BI_RATE + '</b> 件届くので、キューは増える一方です。',
      fx: function (a, $) { biBars(a, 6); a.text('tfastapi-bi-nt', '処理能力 ' + BI_CAP + '/s &lt; 到着 ' + BI_RATE + '/s → キューは毎秒増える → タイムアウト → 再試行 → さらに負荷が増える。'); K.tone(a, $('note'), 'red'); } },
    { line: K.lns(biCode, 'if order.gift_wrap'), show: biChart + ' ev0 ev1 note',
      say: '<b>まず緩和し、修正は後で。</b>19:22、チームはギフトラッピングの機能フラグを切ります。19:30 には p99 が ' + BI_P99[8] + ' ms に戻りました。ラッピングの依頼は後で処理するためにためておきます。',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'プレッシャーの中で修正を書くより、機能フラグや v2.13 へのロールバックのほうが速いです。'); K.tone(a, $('note'), 'green'); } },
    { line: K.lns(biCode, '# Fix A', 'await wrap_client.post', '# Fix B', 'run_in_threadpool', 'asyncio.to_thread', '# Fix C'), show: biChart + ' ev0 ev1 note',
      say: '本当の修正には 3 つの選択肢があります: <b>A</b> async の HTTP クライアントを await する、<b>B</b> ブロッキング呼び出しをスレッドに移す、<b>C</b> リクエストから外してキューへ。PaperKite は C を選びました。ラッピングは後でよいからです。',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'A: <code>httpx.AsyncClient</code> · B: <code>run_in_threadpool</code> / <code>asyncio.to_thread</code> · C: 注文イベントをキューへ。パートナー呼び出しにも再試行が付く。'); K.tone(a, $('note'), 'blue'); } },
    { line: K.lns(biCode, '# Detect: ruff ASYNC', 'asyncio debug', 'event-loop lag'), show: biChart + ' ev0 ev1 note',
      say: '<b>検知できる</b>ようにします: CI の lint ルールが async 関数の中のブロッキング呼び出しを指摘し、asyncio のデバッグモードが遅いコールバックをログに出し、ループ遅延のグラフをダッシュボードに置きます。',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'ruff の ASYNC ルールは、<code>async def</code> の中の <code>requests</code> や <code>time.sleep</code> をレビュー前に捕まえます。ループ遅延が 100 ms を超えたら当番を呼び出します。'); K.tone(a, $('note'), 'purple'); } },
    { line: K.lns(biCode, '# app/api/routers/orders.py'), show: biChart + ' ev0 ev1 note moral',
      say: '責めないポストモーテムで、担当者付きのアクションを決めます: lint ルール、ギフト注文を含む負荷テスト、そして遅いポッドが連鎖的に止められないよう、タイムアウトを長くした軽い liveness プローブ。',
      fx: function (a, $) { biBars(a, 9); a.text('tfastapi-bi-nt', 'ポストモーテムのアクション · lint ルール（Ken、1 週間） · ギフトラッピング込みのセール負荷テスト（Mei、次のセールまで） · プローブ調整（Sora、1 週間） · パートナー呼び出し用のキュー（チーム、次のスプリント）'); K.tone(a, $('note'), 'green'); } }
  ]);
  S.push({
    level: 'pro', id: 'blocking-incident', title: 'インシデント: async コードの中のブロッキング呼び出し', pillar: 'インシデント', file: 'orders.py',
    tag: '<b>async def</b> の中の 1 つの <code>requests.post</code> が、セール中にすべてのポッドを止めました。チームがどう気づき、フラグで<b>緩和</b>し、修正し、<b>検知できる</b>ようにしたかを見ます。',
    code: biCode, html: bi.html, steps: bi.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'project-structure': {
      facts: [
        ['APIRouter', 'プレフィックス、タグ、依存関係を共有するルートのまとまり'],
        ['include_router', 'ルーターをアプリ（または別のルーター）に取り付ける'],
        ['サービス層', 'HTTP のオブジェクトを持たない、普通の関数やクラスとしての業務ルール'],
        ['アプリのファクトリー', '<code>create_app()</code> がアプリを 1 か所で組み立てて配線する']
      ],
      pitfalls: [
        '技術的な層だけで分け（全ルートを 1 フォルダーに）、機能があちこちに散らばること。',
        '<code>Request</code> や <code>HTTPException</code> をサービスに渡し、HTTP に縛り付けること。',
        'models と services の間の循環 import。'
      ],
      uses: [
        '複数の開発者が別々の機能を並行して作るチーム。',
        'バッチジョブ、CLI、キューのワーカーからサービスを再利用する。',
        '<code>/v1</code> と <code>/v2</code> のルーターを並べたバージョン付き API。'
      ],
      interview: [
        { q: 'エンドポイント 40 個の FastAPI プロジェクトをどう構成する？', a: 'プレフィックスとタグを持つ機能ごとのルーター、API の形のための schemas、業務ルールのサービス層、永続化の models、deps モジュールと config モジュール。tests はパッケージと同じ構成にし、import は一方向に流します。' },
        { q: '循環 import はどう避ける？', a: 'import の向きを厳しく守り（routers → services → models）、config を一番下に置き、上向きに import する代わりに共通のコードを下の層へ移します。' }
      ]
    },
    'settings-secrets': {
      facts: [
        ['BaseSettings', 'pydantic-settings: 環境変数、.env、既定値から埋まるモデル'],
        ['優先順位', '初期化引数 > 環境変数 > .env ファイル > 既定値'],
        ['SecretStr', 'str/repr で値を隠す。get_secret_value() で読む'],
        ['@lru_cache', 'Settings を一度だけ作る。オーバーライドしやすい依存関係にもなる']
      ],
      pitfalls: [
        '<code>.env</code> や鍵を Git にコミットすること。消しても履歴に残ります。',
        'コードのあちこちで <code>os.environ</code> を、型もチェックもなしに読むこと。',
        'SecretStr なしで、起動ログに設定オブジェクト全体を出力すること。'
      ],
      uses: [
        '開発、ステージング、本番で 1 つのコンテナイメージ。',
        '環境ごとに調整する機能の切り替えや上限値。',
        '実行時にクラウドのシークレットマネージャーから注入される秘密。'
      ],
      interview: [
        { q: '秘密が公開リポジトリにプッシュされました。最初に何をする？', a: 'すぐにローテーション（無効化して交換）し、次にログで悪用を探し、それから履歴を片付けて再発防止を加えます: .gitignore、pre-commit と CI のシークレットスキャン。' },
        { q: '設定が足りないときに起動時に失敗させるのはなぜ？', a: 'デプロイの失敗がすぐに見え、古い版は動き続けるからです。本番のトラフィックで後から隠れたエラーになるよりずっと安全です。' }
      ]
    },
    'docker-workers': {
      facts: [
        ['レイヤーキャッシュ', 'コードより先に依存関係をインストールし、コードの変更で速く再ビルドする'],
        ['UvicornWorker', 'Gunicorn に Uvicorn のワーカープロセスを管理させる（<code>-k uvicorn.workers.UvicornWorker</code>）'],
        ['(2 × cores) + 1', 'ワーカー数のよくある出発点。その後に測る'],
        ['コンテナごとに 1 プロセス', 'Kubernetes/ECS のふつうの形。レプリカ数でスケールする']
      ],
      pitfalls: [
        'コンテナの中で root として動かすこと。',
        '多くのワーカー × 大きな DB プールが、データベースの接続上限を超えること。',
        'データベースを呼ぶ liveness プローブ。データベースが遅いと全ポッドが再起動します。'
      ],
      uses: [
        'VM 1 台やオンプレミスのサーバー: Gunicorn と Uvicorn ワーカー。',
        'Kubernetes、ECS、Cloud Run: コンテナごとに Uvicorn のプロセス 1 つとオートスケール。',
        '本番と同じイメージを使う docker compose でのローカル開発。'
      ],
      interview: [
        { q: 'VM 1 台で FastAPI アプリのワーカーを複数動かすのはなぜ？', a: 'Python のプロセスは GIL のため Python のコードを約 1 コアで実行し、イベントループも 1 つです。ワーカープロセスを複数にすれば全コアを使え、クラッシュも隔離できます。' },
        { q: 'Kubernetes でコンテナごとに 1 プロセスにするのはなぜ？', a: 'オーケストレーターがすでに再起動、負荷分散、スケールを担当します。1 プロセスなら、ポッドごとのリソース制限、ヘルスチェック、メトリクスがはっきりします。' }
      ]
    },
    'blocking-incident': {
      facts: [
        ['ブロッキング呼び出し', '終わるまでスレッドを握る呼び出し: requests、time.sleep、同期 DB ドライバー'],
        ['イベントループの遅延', '予定したコールバックがどれだけ遅れて動くか。ブロッキングを直接示すシグナル'],
        ['run_in_threadpool / to_thread', 'async コードから、ブロッキング呼び出しをスレッドで実行する'],
        ['責めないポストモーテム', '人を責めずに、時系列、原因、担当者付きのアクションをまとめる']
      ],
      pitfalls: [
        '対応がポッドの再起動だけであること。処理中の仕事を落とし、原因を隠します。',
        'liveness プローブが厳しすぎて遅いポッドが止められ、残りが過負荷になること。',
        'まず機能を切らずに、プレッシャーの中で修正を前に進めること。'
      ],
      uses: [
        'async のエンドポイントに外部サービスの呼び出しを加えるプルリクエストのレビュー。',
        'セールやキャンペーンの前に、現実的な機能の組み合わせで行う負荷テスト。',
        'p99 レイテンシ、ループ遅延、飽和度を並べたダッシュボード。'
      ],
      interview: [
        { q: 'async サービスの全エンドポイントが遅いのに CPU は低い。何を疑う？', a: '何かがイベントループをブロックしているか、共有の上限を待っています（async def の中のブロッキング呼び出し、使い切った DB やスレッドのプール）。最近の変更、ループ遅延、プールのメトリクスを確認します。' },
        { q: 'async def の中のブロッキングな HTTP 呼び出しを直す方法を 3 つ挙げて。', a: 'async クライアントを使って await する。run_in_threadpool か asyncio.to_thread で呼び出しをスレッドに移す。あるいは仕事をリクエストの外のキューへ移す。' }
      ]
    }
  });
})();
