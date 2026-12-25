/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (page 3 × size 20 → offset 40; pool 5 + 10 = 15). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'validation-errors': {
    quiz: [
      { q: 'レビューの本文が <code>"stars": 6</code> と <code>"text": "Great!"</code> です。422 にはエラーがいくつ並ぶ？',
        o: ['1。Pydantic は最初のエラーで止まる', '2。stars と text に 1 つずつ', '4。フィールドごとに 1 つ', '0。どちらも型は正しい'], a: 1,
        why: 'Pydantic は全フィールドを検証し、失敗をすべて報告します。stars は le=5 に、text は min_length=10 に反し、book_id と reviewer は通ります。' },
      { q: 'クエリパラメーター <code>limit</code> を 1〜100 に制限するには？',
        o: ['limit: int = 20 として、関数の中で if を書く', 'limit: int(1, 100) = 20', 'limit: Annotated[int, Query(ge=1, le=100)] = 20', 'limit: Field(1..100)'], a: 2,
        why: '<code>Annotated[int, Query(...)]</code> で制約を付けると、FastAPI が 422 で強制し、ドキュメントにも表示されます。' },
      { q: '本 99 へのレビューは形は正しいが、その本は存在しません。誰がエラーを出すべき？',
        o: ['あなたのコードが HTTPException(status_code=404) で', 'Pydantic が 422 で', 'Uvicorn が 502 で', '誰も出さない。本文が空の 200 を返す'], a: 0,
        why: '検証が知っているのは形で、データではありません。本がないと分かるのはあなたのコードだけなので、そこで 404 を投げます。' },
      { q: 'サービスのコードの奥で HTTPException を投げずに、<code>OutOfStock</code> の例外ハンドラーを登録するのはなぜ？',
        o: ['ハンドラーのほうがコードが速く動くから', 'HTTPException は 409 を運べないから', '独自クラスにはすべて例外ハンドラーが必要だから', 'サービスが HTTP の詳細を持たずに済み、エラーの JSON が 1 か所で決まるから'], a: 3,
        why: 'サービスはドメインの例外を投げ、1 つのハンドラーがそれを HTTP に対応させます。サービスを（バッチジョブなどで）再利用でき、エラーも一貫します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite のクーポン用エンドポイントは <code>{"code": ..., "percent": ...}</code> を受け取ります。code は 6〜12 文字の英大文字か数字、percent は 5〜50。期限切れのコードには 410 Gone を返します。モデルとエンドポイントを書いてください。',
      hint: '<code>Field(pattern=..., min_length/max_length or a {6,12} pattern)</code> と <code>Field(ge=5, le=50)</code> を使います。期限切れはデータの事実なので、関数の中で HTTPException(410) を投げます。',
      solution: 'from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\nEXPIRED = {"SPRING24"}\n\nclass Coupon(BaseModel):\n    code: str = Field(pattern=r"^[A-Z0-9]{6,12}$")\n    percent: int = Field(ge=5, le=50)\n\napp = FastAPI()\n\n@app.post("/coupons/apply")\ndef apply(coupon: Coupon):\n    if coupon.code in EXPIRED:\n        raise HTTPException(status_code=410, detail="Coupon expired")\n    return {"ok": True, "percent": coupon.percent}\n\n# {"code": "abc", "percent": 70} -> 422 with 2 errors',
      lang: 'python'
    }
  },
  'dependencies': {
    quiz: [
      { q: '<code>paging(page: int = 1, size: int = 20)</code> で、<code>?page=3&amp;size=20</code> の offset は？',
        o: ['60', '20', '40', '3'], a: 2,
        why: 'offset = (page − 1) × size = 2 × 20 = 40。ページ 3 は 41 行目から始まります。' },
      { q: '<code>current_shop</code> と <code>list_orders</code> の両方が <code>get_db</code> に依存しています。1 つのリクエストで開かれるセッションはいくつ？',
        o: ['1 つ。結果はそのリクエストの間キャッシュされる', '2 つ。使うたびに 1 つ', '0。セッションは commit のときに遅れて開く', 'パラメーターの順番による'], a: 0,
        why: 'FastAPI は既定で、1 つのリクエストの中で依存関係の結果をキャッシュするので、どちらも同じセッションを受け取ります。' },
      { q: '<code>current_shop</code> が 401 を投げました。<code>get_db</code> のセッションはどうなる？',
        o: ['ワーカーが再起動するまで開いたまま', 'commit される', '次のリクエストに渡される', 'yield の後のコード（finally ブロック）がやはり閉じる'], a: 3,
        why: 'yield の後の片付けはリクエストの成否に関係なく実行されます。だから close は <code>finally</code> に置きます。' },
      { q: '<code>app.dependency_overrides</code> の主な用途は？',
        o: ['依存関係を並列に実行する', '主にテストで、本物の依存関係をフェイクに差し替える', '検証を止める', 'ルートの順番を変える'], a: 1,
        why: 'オーバーライドは依存関係の関数を別の関数に対応させます。テストでインメモリのデータベースや固定のユーザーを使えます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 管理用のエンドポイントはすべて、<code>X-Api-Key</code> ヘッダーを鍵の集合と照合しなければなりません。鍵が違えば 403 を投げる依存関係 <code>require_admin</code> を書き、どのエンドポイントも忘れないようにルーター全体に付けてください。',
      hint: 'ヘッダーは <code>Annotated[str, Header()]</code> で読みます。ルーターは <code>dependencies=[Depends(require_admin)]</code> を受け付けます。',
      solution: 'from typing import Annotated\nfrom fastapi import APIRouter, Depends, FastAPI, Header, HTTPException\n\nADMIN_KEYS = {"test-key-only"}  # load from settings in real code\n\ndef require_admin(x_api_key: Annotated[str, Header()]):\n    if x_api_key not in ADMIN_KEYS:\n        raise HTTPException(status_code=403, detail="Not allowed")\n\nadmin = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])\n\n@admin.get("/stats")\ndef stats():\n    return {"orders_today": 12}\n\napp = FastAPI()\napp.include_router(admin)',
      lang: 'python'
    }
  },
  'database-access': {
    quiz: [
      { q: '1 つのデータベースに対して、FastAPI アプリは engine をいくつ作るべき？',
        o: ['リクエストごとに 1 つ', 'エンドポイントごとに 1 つ', 'ワーカースレッドごとに 1 つ', 'アプリに 1 つ、起動時に作る'], a: 3,
        why: 'engine は接続プールを持ちます。一度だけ作れば、すべてのリクエストがプールの接続を再利用できます。' },
      { q: '<code>book.stock += 5</code> の後、<code>session.commit()</code> の前に、データベースには何が入っている？',
        o: ['古い値。変更はセッションの中にしかない', '新しい値。すぐに保存されている', '何もない。行はロックされて空', '両方の値が 2 つの版で'], a: 0,
        why: 'セッションはオブジェクトを「変更あり」として追跡します。UPDATE は flush や commit のときに送られ、commit せずに閉じるとロールバックされます。' },
      { q: '既定のキュープール（pool_size 5、max_overflow 10）で、1 つのプロセスが同時に持てる接続は何本？',
        o: ['5', '10', '15', '無制限'], a: 2,
        why: 'プール 5 本とオーバーフロー 10 本で 15 本。それ以上のリクエストは pool_timeout（30 秒）まで待ち、失敗します。' },
      { q: '<code>select(Book).where(Book.stock &gt;= min_stock)</code> が SQL インジェクションに安全なのはなぜ？',
        o: ['min_stock が正規表現でチェックされるから', '値が SQL の文字列に貼り付けられず、バインドパラメーターとして送られるから', 'SQLite は攻撃できないから', 'FastAPI がすべてのクエリ文字列をエスケープするから'], a: 1,
        why: 'SQLAlchemy はプレースホルダー付きの SQL を作り、値は別に送ります。データが SQL として解釈されることはありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 在庫を減らす <code>POST /books/{book_id}/sell?qty=</code> を追加してください。在庫がマイナスになるなら 409、存在しない本なら 404 を返します。レッスンの <code>SessionDep</code> を使いましょう。',
      hint: '<code>session.get</code> で読み込み、チェックし、変更し、<code>commit()</code> します。何かを変える前に例外を投げます。',
      solution: 'from fastapi import HTTPException\n\n@app.post("/books/{book_id}/sell")\ndef sell(book_id: int, qty: int, session: SessionDep):\n    book = session.get(Book, book_id)\n    if book is None:\n        raise HTTPException(status_code=404, detail="Book not found")\n    if book.stock < qty:\n        raise HTTPException(status_code=409, detail="Not enough stock")\n    book.stock -= qty\n    session.commit()\n    return {"id": book.id, "stock": book.stock}\n\n# book 7 has 4: sell qty=5 -> 409, sell qty=3 -> {"id": 7, "stock": 1}',
      lang: 'python'
    }
  },
  'response-models': {
    quiz: [
      { q: '関数はフィールド 5 つの ORM の行を返し、<code>MemberOut</code> が宣言しているのは 3 つです。クライアントに届くのはいくつ？',
        o: ['5', '3', '2', '0。エラーになる'], a: 1,
        why: 'レスポンスモデルが出力をフィルターします。id、name、email は通り、password_hash と is_admin は落とされます。' },
      { q: '何も返さない <code>DELETE /members/42</code> が成功したときに合うステータスは？',
        o: ['{} 付きの 200 OK', '201 Created', '202 Accepted', '204 No Content'], a: 3,
        why: '204 は本文のない成功です。202 なら「受け付けた、後で実行する」という意味です。' },
      { q: '会員登録で、すでに登録済みのメールアドレスが使われました。いちばん分かりやすいステータスは？',
        o: ['409 Conflict', '422 Unprocessable Content', '500 Internal Server Error', '404 Not Found'], a: 0,
        why: 'リクエストは正しいが、既存のデータとぶつかっています。422 は形が不正なとき、500 はサーバーのバグを意味します。' },
      { q: '<code>ConfigDict(from_attributes=True)</code> で何ができる？',
        o: ['環境変数をモデルに読み込む', '全フィールドを省略可能にする', 'ORM の行のようなオブジェクトの属性からモデルを作る', '速くするために検証を飛ばす'], a: 2,
        why: 'これがないと Pydantic は dict のような入力を期待します。これがあれば <code>row.name</code>、<code>row.email</code> がフィールドとして読まれます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite の注文の行には <code>id, member_id, total, card_last4, card_token, created_at</code> があります。<code>card_token</code> 以外をすべて出す <code>OrderOut</code> と、それを 201 で返す <code>POST /orders</code> を書いてください。',
      hint: '<code>from_attributes=True</code> 付きの別の Out モデルを作り、安全なフィールドだけを並べ、デコレーターに <code>response_model=OrderOut, status_code=201</code> を付けます。',
      solution: 'from datetime import datetime\nfrom fastapi import FastAPI, status\nfrom pydantic import BaseModel, ConfigDict\n\nclass OrderOut(BaseModel):\n    model_config = ConfigDict(from_attributes=True)\n    id: int\n    member_id: int\n    total: int\n    card_last4: str\n    created_at: datetime\n\napp = FastAPI()\n\n@app.post("/orders", response_model=OrderOut,\n          status_code=status.HTTP_201_CREATED)\ndef create_order(data: OrderIn):\n    return save_order(data)  # row incl. card_token: filtered out',
      lang: 'python'
    }
  }
});
