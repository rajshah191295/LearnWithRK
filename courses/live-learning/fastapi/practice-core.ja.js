/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (1,200 yen + 10% = 1,320; 2 × 2,400 = 4,800). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-endpoint': {
    quiz: [
      { q: '普通の Python（FastAPI なし）で <code>price_with_tax("1200")</code> を呼ぶと、ヒント <code>price: int</code> はどうなる？',
        o: ['Python が "1200" を自動で 1200 に変換する', '誰もチェックしない。関数は文字列のまま動き、中で失敗するかおかしな結果になる', '関数が始まる前に Python が TypeError を投げる', 'ファイルを import するとヒントが消える'], a: 1,
        why: 'Python はヒントを <code>__annotations__</code> に保存しますが、強制はしません。変換と検証は、FastAPI や Pydantic のようなヒントを読むツールが行います。' },
      { q: '<code>@app.get("/books/count")</code> は何をする？',
        o: ['サーバー起動時に関数を 1 回呼ぶ', '別のサーバーから /books/count をダウンロードする', '/books/count への GET リクエストの処理関数として登録する', '関数の結果をキャッシュする'], a: 2,
        why: 'デコレーターはアプリの表にルート（「パスオペレーション」）を追加します。一致するリクエストが届くたびに関数が実行されます。' },
      { q: '実際にポート 8000 で待ち受け、HTTP リクエストをアプリに渡すプログラムはどれ？',
        o: ['ASGI サーバーの Uvicorn', 'Pydantic', 'ブラウザー', 'FastAPI の /docs ページ'], a: 0,
        why: 'FastAPI はアプリケーションフレームワークで、ネットワーク側は Uvicorn のような ASGI サーバーが担当してアプリを呼びます。' },
      { q: 'クライアントが GET /nope を送り、一致するルートがありません。何が返る？',
        o: ['500 Internal Server Error', '本文が空の 200', '422 Unprocessable Content', '{"detail": "Not Found"} 付きの 404'], a: 3,
        why: '一致しないパスはあなたのコードに届きません。FastAPI（Starlette 経由）が 404 Not Found を返します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite はロードバランサー用のヘルスチェックが欲しいと考えています。<code>len(BOOKS)</code> で数を出し、<code>{"status": "ok", "books": 3}</code> を返す <code>GET /health</code> を追加してください。戻り値の型ヒントも付けましょう。',
      hint: '<code>book_count()</code> の形をまねます: パス付きのデコレーター、関数、dict。値は str と int が混ざるので、ヒントは <code>dict[str, str | int]</code> です。',
      solution: 'from fastapi import FastAPI\n\napp = FastAPI(title="PaperKite API")\nBOOKS = ["Tea at Midnight", "Quiet Servers", "Paper Cranes"]\n\n@app.get("/health")\ndef health() -> dict[str, str | int]:\n    return {"status": "ok", "books": len(BOOKS)}\n\n# uvicorn main:app --reload\n# GET /health -> 200 {"status": "ok", "books": 3}',
      lang: 'python'
    }
  },
  'path-query': {
    quiz: [
      { q: 'ルート <code>/books/{book_id}</code> の <code>def read_book(book_id: int, tax: bool = False)</code> で、<code>tax</code> はどこから来る？',
        o: ['パス', 'クエリ文字列（例: ?tax=true）', 'JSON 本文', 'リクエストヘッダー'], a: 1,
        why: '<code>tax</code> はパスのテンプレートになく単純な型なので、FastAPI はクエリ文字列から読みます。' },
      { q: 'GET /books/7?tax=true は、1,200 円の本にいくらを返す？',
        o: ['1,320', '1,200', '1,210', '132'], a: 0,
        why: 'tax=true は True になるので、コードは round(1200 × 1.1) = 1,320 を返します。' },
      { q: 'GET /books/abc でクライアントは何を受け取る？',
        o: ['404。abc という本はないから', '500。int("abc") がクラッシュするから', 'loc ["path", "book_id"] 付きの 422', 'book_id = 0 で 200'], a: 2,
        why: '検証は関数の前に実行されます。"abc" は int に変換できないので、FastAPI は 422 を返し、失敗したフィールドを指し示します。' },
      { q: 'クエリパラメーター <code>author</code> を省略可能にし、値がなくてもよいようにする宣言はどれ？',
        o: ['author: str', 'author: str = ...', 'author: None', 'author: str | None = None'], a: 3,
        why: 'デフォルト値があれば省略可能になり、<code>str | None</code> は値が None でもよいことを表します。デフォルト値がない（<code>author: str</code>）と必須です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 省略可能なクエリパラメーター <code>max_price: int | None = None</code> と <code>limit: int = 10</code> を持ち、本の一覧を返す <code>GET /books</code> を追加してください。<code>?max_price=1500</code> なら「Tea at Midnight」（1,200）だけが返るようにします。',
      hint: 'リスト内包表記で BOOKS の dict を絞り込み、max_price が None なら価格の絞り込みを飛ばし、結果を limit で切ります。',
      solution: 'from fastapi import FastAPI\n\napp = FastAPI()\nBOOKS = {7: {"title": "Tea at Midnight", "price": 1200},\n         8: {"title": "Quiet Servers", "price": 2400}}\n\n@app.get("/books")\ndef list_books(max_price: int | None = None, limit: int = 10):\n    rows = [{"id": i, **b} for i, b in BOOKS.items()\n            if max_price is None or b["price"] <= max_price]\n    return rows[:limit]\n\n# GET /books?max_price=1500 -> [{"id": 7, "title": "Tea at Midnight", "price": 1200}]',
      lang: 'python'
    }
  },
  'pydantic-models': {
    quiz: [
      { q: '本文が <code>"qty": "2"</code> で、モデルは <code>qty: int = 1</code> です。Pydantic の既定モードで、関数には何が届く？',
        o: ['文字列 "2"', '整数 2', 'デフォルト値の 1', '422 エラー'], a: 1,
        why: '既定の lax モードは、きれいな数字の文字列を int に変換します。"two" のような値は 422 で失敗し、strict モードなら "2" も拒否します。' },
      { q: 'FastAPI は <code>order</code> を JSON 本文から読むべきだと、どうして分かる？',
        o: ['メソッドが POST だから', 'パラメーター名が "order" だから', 'パラメーターの型が Pydantic モデルだから', '必ず必要な Body() の import があるから'], a: 2,
        why: '型が BaseModel のパラメーターは本文から読まれます。パスにない単純な型はクエリパラメーターです。' },
      { q: '注文は本 8（2,400 円）を数量 2 で。合計は？',
        o: ['4,800', '2,400', '4,802', '2,402'], a: 0,
        why: 'total = order.qty × PRICES[order.book_id] = 2 × 2,400 = 4,800。' },
      { q: 'Pydantic v2 のモデルを普通の dict に戻す呼び出しはどれ？',
        o: ['order.dict()', 'dict.from_model(order)', 'order.json()', 'order.model_dump()'], a: 3,
        why: '<code>model_dump()</code> が v2 の名前です。<code>.dict()</code> は v1 のもので非推奨、<code>model_dump_json()</code> は JSON 文字列を返します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite に会員登録ができます。<code>name: str</code>、<code>email: str</code>、<code>newsletter: bool = True</code>、省略可能な <code>phone</code> を持つ <code>Member</code> モデルと、会員に <code>"welcome": "Hello, &lt;name&gt;"</code> を加えて返す <code>POST /members</code> を書いてください。',
      hint: '省略可能は <code>str | None = None</code> です。フィールドは属性として読み、レスポンスは <code>model_dump()</code> で作ります。',
      solution: 'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\nclass Member(BaseModel):\n    name: str\n    email: str\n    newsletter: bool = True\n    phone: str | None = None\n\napp = FastAPI()\n\n@app.post("/members")\ndef join(member: Member):\n    return {**member.model_dump(), "welcome": f"Hello, {member.name}"}\n\n# POST {"name": "Aoi", "email": "aoi@example.com"}\n# -> {..., "newsletter": true, "phone": null, "welcome": "Hello, Aoi"}',
      lang: 'python'
    }
  },
  'auto-docs': {
    quiz: [
      { q: '機械が読める API の説明を、FastAPI はどの URL で配信する？',
        o: ['/docs', '/redoc', '/openapi.json', '/schema.yaml'], a: 2,
        why: '/openapi.json がスキーマそのものです。/docs（Swagger UI）と /redoc は、それを表示する人間向けのページです。' },
      { q: 'PaperKite のドキュメントで、"books" タグの下にある操作はいくつ？',
        o: ['1', '2', '3', '0。タグは表示されない'], a: 1,
        why: 'GET /books と GET /books/{book_id} に "books" タグが付いていて、POST /orders は "orders" の下です。' },
      { q: 'ドキュメントにある <code>read_book</code> の長い説明はどこから来る？',
        o: ['関数の docstring', 'ルートのパス', 'レスポンスのステータスコード', 'FastAPI が読み込む別の docs.md ファイル'], a: 0,
        why: 'FastAPI は短いラベルに <code>summary</code> を、長い説明に docstring（または <code>description=</code>）を使います。' },
      { q: '社内の管理 API を運用していて、公開のドキュメントページは不要です。いちばん簡単な変更は？',
        o: ['型ヒントを消す', 'ブラウザーで /docs を /docs2 に変える', '全エンドポイントから 404 を返す', 'docs_url=None と redoc_url=None でアプリを作る'], a: 3,
        why: 'ドキュメントページは URL に None を渡すと止まり、openapi_url=None ならスキーマも隠れます。ただしこれはセキュリティではありません。API 自体は認証で守りましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite のフロントエンドチームに役立つドキュメントにします。アプリにタイトルとバージョンを付け、<code>GET /books/{book_id}</code> に "books" タグとサマリーを付け、docstring を加え、戻り値の型 <code>Book</code> を宣言してください。さらに <code>ENV</code> 変数が "prod" ならドキュメントを隠します。',
      hint: 'どれも <code>FastAPI(...)</code> とデコレーターで設定します。環境変数は <code>os.getenv</code> で読み、本番ではドキュメントの URL に <code>None</code> を渡します。',
      solution: 'import os\nfrom fastapi import FastAPI\nfrom pydantic import BaseModel\n\nPROD = os.getenv("ENV") == "prod"\napp = FastAPI(title="PaperKite API", version="1.2.0",\n              docs_url=None if PROD else "/docs",\n              redoc_url=None if PROD else "/redoc")\n\nclass Book(BaseModel):\n    id: int\n    title: str\n    price: int\n\n@app.get("/books/{book_id}", tags=["books"], summary="Get one book")\ndef read_book(book_id: int) -> Book:\n    """Return one book by its id."""\n    return Book(id=book_id, title="Tea at Midnight", price=1200)',
      lang: 'python'
    }
  }
});
