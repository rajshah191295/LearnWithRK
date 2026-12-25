/* Python & FastAPI track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '最初の一歩',
      rows: [
        ['<code>app = FastAPI()</code>', 'すべてのルートを持つアプリケーションオブジェクト'],
        ['<code>@app.get("/path")</code>', 'パスへの GET リクエストの関数を登録（post、put、patch、delete も）'],
        ['<code>uvicorn main:app --reload</code>', 'アプリをローカルで動かす。--reload は開発専用'],
        ['<code>/docs</code> · <code>/redoc</code>', '対話型の Swagger UI · 読み取り専用の ReDoc。どちらも <code>/openapi.json</code> から'],
        ['型ヒント', 'FastAPI はこれを読んで、すべての入出力を変換、検証、文書化する']
      ]
    },
    {
      h: '入力',
      rows: [
        ['<code>/items/{item_id}</code>', 'パスパラメーター: 必須で、ヒントで変換される'],
        ['<code>q: str | None = None</code>', '省略可能なクエリパラメーター。既定値がなければ必須'],
        ['<code>Annotated[int, Query(ge=1, le=100)]</code>', 'クエリ/パス/ヘッダーのパラメーターの制約'],
        ['<code>class Order(BaseModel)</code>', 'JSON 本文のモデル: 型、既定値、入れ子'],
        ['<code>Field(gt=0, max_length=500)</code>', '本文フィールドの制約。失敗すると <code>loc</code> 付きの 422']
      ]
    },
    {
      h: '出力とエラー',
      rows: [
        ['<code>response_model=Out</code> / <code>-&gt; Out</code>', 'API から出ていくものをフィルターして文書化する'],
        ['<code>ConfigDict(from_attributes=True)</code>', 'ORM のオブジェクトからモデルを作る'],
        ['<code>status_code=201</code> · 204', '作成済み · 本文のない成功'],
        ['<code>raise HTTPException(404, "...")</code>', 'あなたのコードにしか分からないエラー（存在しない、競合 409）'],
        ['<code>@app.exception_handler(MyError)</code>', '独自の例外を 1 つの JSON エラーの形に対応させる']
      ]
    },
    {
      h: '依存関係とデータ',
      rows: [
        ['<code>Depends(fn)</code>', 'リクエストごとに fn を呼んで結果を注入。1 リクエストで 1 回だけキャッシュ'],
        ['<code>yield</code> dependency', 'yield の前で準備、後で片付け（セッション、クライアント）'],
        ['<code>SessionDep = Annotated[Session, Depends(get_session)]</code>', '再利用できる別名: リクエストごとに DB セッション 1 つ'],
        ['<code>select(Book).where(...)</code>', 'バインドパラメーターを使う SQLAlchemy 2.0 のクエリ'],
        ['<code>app.dependency_overrides[dep] = fake</code>', 'テストで依存関係を差し替える']
      ]
    },
    {
      h: '非同期、バックグラウンド、認証',
      rows: [
        ['<code>async def</code> + <code>await</code>', 'ノンブロッキングのライブラリ（httpx.AsyncClient、asyncpg）とだけ使う'],
        ['plain <code>def</code>', 'スレッドプールで動く。ブロックするライブラリ（requests、psycopg2）でも安全'],
        ['<code>run_in_threadpool</code> / <code>asyncio.to_thread</code>', '1 つのブロッキング呼び出しをイベントループの外へ出す'],
        ['<code>BackgroundTasks.add_task</code>', 'レスポンス後の小さく失ってもよい仕事。それ以外はキューへ'],
        ['<code>OAuth2PasswordBearer</code> + JWT', 'ヘッダーの Bearer トークン。毎回、署名と exp を検証する']
      ]
    },
    {
      h: '本番運用',
      rows: [
        ['<code>APIRouter(prefix, tags)</code>', '機能ごとに 1 つのルーター。create_app() で include_router'],
        ['<code>BaseSettings</code> + <code>SecretStr</code>', '環境変数と .env からの型付き設定。秘密は隠す'],
        ['(2 × コア数) + 1 ワーカー', 'VM での出発点。Kubernetes ではコンテナごとに 1 プロセス'],
        ['ワーカー数 × プールサイズ', 'データベースの接続上限を下回る必要がある'],
        ['TestClient + pytest', 'CI で 200、422、404、401 の経路をテストする']
      ]
    }
  ],
  project: {
    title: 'PaperKite Reading List API',
    intro: '会員が本の読書リストを管理する、小さいけれど本番を想定した API を作ります。モデル、検証、データベースセッションの依存関係、内部フィールドを隠すレスポンスモデル、トークン認証、テストを使います。トラック全体を、約 150 行の 1 つのサービスにまとめます。',
    steps: [
      '<b>準備。</b>仮想環境を作り、<code>fastapi[standard]</code>、<code>sqlalchemy</code>、<code>pydantic-settings</code>、<code>pyjwt</code>、<code>pwdlib[argon2]</code>、<code>pytest</code> をインストールします。<code>uvicorn main:app --reload</code> でスターターを動かし、<code>/docs</code> を開きます。',
      '<b>モデル。</b><code>Book</code> テーブル（id、title、author、pages）と <code>ReadingItem</code> テーブル（id、member、book_id、status: "want"、"reading"、"done"）を追加します。',
      '<b>スキーマ。</b><code>ItemIn</code>（book_id と、パターン付きの status）と、member フィールドを含まない <code>from_attributes=True</code> 付きの <code>ItemOut</code> を書きます。',
      '<b>エンドポイント。</b><code>limit</code> が 1〜50 の <code>GET /books</code>、<code>POST /items</code>（201）、<code>PATCH /items/{id}</code>、<code>DELETE /items/{id}</code>（204）。存在しない本や項目には 404 を返します。',
      '<b>認証。</b>パスワードをハッシュ化した固定のテストユーザーで <code>/token</code> を追加し、<code>current_user</code> の依存関係を作ります。<code>/items</code> のルートはすべてそれを必要とし、会員は自分の項目だけを見られます。',
      '<b>設定。</b>データベースの URL と JWT の秘密鍵を <code>SecretStr</code> 付きの <code>Settings</code> クラスに移します。秘密がなければアプリは起動を拒否しなければなりません。',
      '<b>テスト。</b>TestClient と <code>dependency_overrides</code> で次をテストします: 本の一覧、項目の作成（201）、不正な status（422）、他人の項目（404）、トークンなし（401）。',
      '<b>出荷。</b>Dockerfile（slim なベース、コードより先に依存関係、root 以外のユーザー）を書き、Uvicorn のプロセス 1 つで動かします。'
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
      '<code>/docs</code> に、リクエストとレスポンスのスキーマ付きで全エンドポイントがタグごとに並ぶ。',
      'want / reading / done 以外の status は、<code>status</code> を指す <code>loc</code> 付きの 422 を返す。',
      'どのレスポンスにも、パスワードのハッシュや他の会員の項目が含まれない。',
      '作成は 201、削除は 204、存在しない ID は 404、トークンなしは 401 を返す。',
      'JWT の秘密が設定されていなければ、アプリは起動を拒否する。',
      'フェイクかインメモリのデータベースを使い、5 つ以上のテストで <code>pytest -q</code> が成功する。'
    ],
    stretch: [
      'コードを routers、schemas、services、models に分け、import を一方向にする。',
      '現在の会員の、今年読み終えた本の数と読んだページ数を数える <code>GET /stats</code> を追加する。',
      '<code>asyncpg</code> か <code>aiosqlite</code> で async SQLAlchemy に切り替え、ブロッキング呼び出しのない <code>async def</code> のエンドポイントにする。',
      'BackgroundTasks で「本を読み終えた」イベントを送り、いつキューに移すべきかを説明する。'
    ]
  }
};
