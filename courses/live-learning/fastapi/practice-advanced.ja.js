/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (3 × 310 ms = 930 ms; 40 + 800 = 840 ms; exp = iat + 1,800 s). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'async-sync': {
    quiz: [
      { q: '<b>async def</b> のエンドポイントで、3 つのリクエストがそれぞれ 10 ms の処理と 300 ms の <code>requests.get</code> を行います。3 つ目が終わるのはいつ？',
        o: ['約 310 ms', '約 330 ms', '約 930 ms', '約 300 ms'], a: 2,
        why: 'requests.get はイベントループをブロックするので、3 つは順番に実行されます: 3 × 310 = 930 ms。そのワーカーのほかのリクエストもすべて待ちます。' },
      { q: '同じコードを通常の <b>def</b> のエンドポイントにすると、FastAPI はどう扱う？',
        o: ['スレッドプールで実行するので、ブロッキング呼び出しが重なる', 'イベントループで実行し、ループをブロックする', '起動を拒否する: ブロックするコードには async が必要', 'リクエストごとに新しいプロセスを起動する'], a: 0,
        why: '通常の def のエンドポイントはワーカースレッド（既定 40 本）で動くので、ブロッキング I/O でもループは止まりません。' },
      { q: '<code>async def</code> の中で安全に使えるライブラリ呼び出しはどれ？',
        o: ['time.sleep(1)', 'requests.get(url)', 'psycopg2 cursor.execute(sql)', 'await httpx.AsyncClient().get(url)'], a: 3,
        why: 'await できるノンブロッキングの呼び出しだけが、ループをほかの仕事に切り替えさせます。ほかはスレッドをブロックします。' },
      { q: 'あるエンドポイントは大きな画像を縮小します（純粋な CPU 処理、1 枚 2 秒）。その仕事に最適な場所は？',
        o: ['async def。async のほうが速いから', 'プロセスプールか、別のワーカーサービス', 'async def の中の BackgroundTask', 'もっと大きなスレッドプール'], a: 1,
        why: 'CPU を使う Python の処理は、スレッドでは GIL に制限され、async コードではループをブロックします。別プロセスかワーカーサービスなら正しくスケールします。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite の <code>async def stock(isbn)</code> は <code>requests.get</code> で仕入先を呼んでいて、ピーク時に API 全体が遅くなります。<code>async def</code> を保つ直し方と、保たない直し方を 1 つずつ挙げてください。',
      hint: '一度だけ作った await できるクライアントに切り替えるか、エンドポイントを通常の def にしてスレッドで動かします。',
      solution: 'import httpx, requests\nfrom fastapi import FastAPI\n\napp = FastAPI()\nclient = httpx.AsyncClient(timeout=5)\nURL = "https://supplier.example/stock/"\n\n# Fix 1: keep async, await a non-blocking client\n@app.get("/stock/{isbn}")\nasync def stock(isbn: str):\n    r = await client.get(URL + isbn)\n    return r.json()\n\n# Fix 2: plain def, FastAPI runs it in the threadpool\n@app.get("/stock-sync/{isbn}")\ndef stock_sync(isbn: str):\n    return requests.get(URL + isbn, timeout=5).json()',
      lang: 'python'
    }
  },
  'background-tasks': {
    quiz: [
      { q: '保存に 40 ms、メールに 800 ms かかります。BackgroundTasks を使うと、クライアントの待ち時間は？',
        o: ['840 ms', '800 ms', '約 40 ms', '0 ms'], a: 2,
        why: 'レスポンスはエンドポイントが戻った後（40 ms）に送られ、メールはその後で実行されます。' },
      { q: '<code>tasks.add_task</code> に渡した関数はいつ実行される？',
        o: ['すぐに、エンドポイントと並行して', 'レスポンスが送られた後', '次にサーバーが再起動したとき', 'クライアントがポーリングしたときだけ'], a: 1,
        why: 'add_task は呼び出しを記録し、FastAPI はレスポンスを送った後でタスクを実行します。' },
      { q: '受領メールのタスクの実行中に、デプロイでワーカーが再起動されました。どうなる？',
        o: ['タスクは消える: 保存も再試行もない', 'タスクは別のワーカーに移る', 'FastAPI が起動時に再試行する', 'クライアントが 500 を受け取る'], a: 0,
        why: 'バックグラウンドタスクは 1 つのプロセスのメモリ上にあります。再起動を越えて残すべき仕事にはキュー（Celery、RQ、arq）を使います。' },
      { q: 'BackgroundTasks ではなく、永続的なタスクキューに入れるべき仕事はどれ？',
        o: ['デバッグ用のログを 1 行書く', '小さなキャッシュを更新する', '「ご来店ありがとう」メールを送る', '毎月の請求書 PDF を作って全顧客にメールする'], a: 3,
        why: '請求書は失ってはならず、時間がかかり、再試行が必要なこともあります。別ワーカーを持つキューが合っています。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レビューが投稿されたら、PaperKite は (1) 分析イベントを書き、(2) 本の平均評価を計算し直したいと考えています。両方に BackgroundTasks を使い、失敗は必ずログに残し、すぐに 201 を返してください。',
      hint: 'add_task は何度でも呼べ、タスクは順に実行されます。各タスクの中身を try/except と log.exception で囲みます。',
      solution: 'import logging\nfrom fastapi import BackgroundTasks, FastAPI\n\nlog = logging.getLogger("paperkite")\napp = FastAPI()\n\ndef track(event: str, book_id: int) -> None:\n    try:\n        analytics_write(event, book_id)\n    except Exception:\n        log.exception("analytics failed for %s", book_id)\n\ndef recompute_rating(book_id: int) -> None:\n    try:\n        update_average(book_id)\n    except Exception:\n        log.exception("rating failed for %s", book_id)\n\n@app.post("/reviews", status_code=201)\ndef add_review(review: Review, tasks: BackgroundTasks):\n    review_id = save(review)\n    tasks.add_task(track, "review_posted", review.book_id)\n    tasks.add_task(recompute_rating, review.book_id)\n    return {"review_id": review_id}',
      lang: 'python'
    }
  },
  'oauth2-jwt': {
    quiz: [
      { q: 'iat = 1798761600 に発行された、有効期間 30 分のトークンの exp は？',
        o: ['1798761630', '1798763400', '1798779600', '1798765200'], a: 1,
        why: 'exp = iat + 30 × 60 = iat + 1,800 秒 = 1798763400。' },
      { q: '誰かが JWT の真ん中の部分をデコードしました。何ができる？',
        o: ['何もできない。暗号化されている', 'クレームは読めるが、秘密鍵がなければ変更できない', 'クレームを自由に読んで変更できる', 'ユーザーのパスワードを復元できる'], a: 1,
        why: '署名付き JWT は誰でも読めます。変更すると署名が壊れ、サーバーが秘密鍵でそれを確かめます。' },
      { q: 'クライアントは <code>/me</code> へトークンをどう送る？',
        o: ['クエリ文字列 ?token=… で', 'JSON 本文のフィールドとして', 'ヘッダー Authorization: Bearer &lt;token&gt; で', 'X-Password というヘッダーで'], a: 2,
        why: 'OAuth2PasswordBearer は Authorization ヘッダーの Bearer 方式を期待します。' },
      { q: '存在しないユーザーにもパスワード違いにも、ログインが同じ「Wrong username or password」を返すのはなぜ？',
        o: ['どのユーザー名が存在するかを攻撃者に知られないため', 'FastAPI が両者を区別できないから', 'OAuth2 がほかのメッセージを禁止しているから', 'レスポンスを小さくするため'], a: 0,
        why: 'メッセージが違うと、攻撃者は有効なアカウントを列挙し、そのパスワードの推測に集中できてしまいます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite にスタッフ専用のエンドポイントができます。ログイン時に <code>role</code> クレームを加え、<code>current_user</code> の上に作る依存関係 <code>require_staff</code> を書いて、スタッフ以外には 403 を返してください。',
      hint: 'jwt.encode の前に role をクレームの dict に入れます。依存関係は current_user に依存して HTTPException(403) を投げられます。',
      solution: 'from typing import Annotated\nfrom fastapi import Depends, HTTPException, status\n\n# at login:\nclaims = {"sub": user.name, "role": user.role, "iat": now,\n          "exp": now + timedelta(minutes=30)}\n\ndef require_staff(user: Annotated[User, Depends(current_user)]) -> User:\n    if user.role != "staff":\n        raise HTTPException(status.HTTP_403_FORBIDDEN, "Staff only")\n    return user\n\n@app.get("/admin/orders")\ndef all_orders(staff: Annotated[User, Depends(require_staff)]):\n    return list_all_orders()\n\n# role is re-checked from USERS by current_user, not trusted from the token alone',
      lang: 'python'
    }
  },
  'testing': {
    quiz: [
      { q: '<code>TestClient(app)</code> を動かすのに何が必要？',
        o: ['ポート 8000 の Uvicorn サーバー', 'Docker', '何もいらない: アプリをプロセス内で呼ぶ', 'ブラウザー'], a: 2,
        why: 'TestClient は ASGI アプリと直接やり取りするので、テストは速く、ネットワークも要りません。' },
      { q: '各テストの後に <code>app.dependency_overrides</code> を消すのはなぜ？',
        o: ['あるテストのフェイクが次のテストに漏れないように', 'オーバーライドはアプリを遅くするから', 'pytest がそれを要求するから', 'データベースをリセットするため'], a: 0,
        why: 'オーバーライドは共有されている app オブジェクトに保存されます。消しておけば、テストが互いに独立します。' },
      { q: 'テスト結果は <code>..F..</code> で、test_missing_book_is_404 が <code>assert 500 == 404</code> でした。何が変わった可能性が高い？',
        o: ['テストクライアントが壊れた', 'その本がデータベースに追加された', 'book_id の検証が消された', '404 のチェックが消され、KeyError が 500 になった'], a: 3,
        why: '明示的な HTTPException(404) がないと、存在しないキーを引いて KeyError になり、FastAPI はそれを 500 にします。' },
      { q: '本物の JWT を作らずに <code>/me</code> をテストするには？',
        o: ['本番の設定で認証を無効にする', 'current_user を、固定の User を返す関数でオーバーライドする', 'トークンとして適当な文字列を送る', 'リクエストなしで me() 関数を直接呼ぶ'], a: 1,
        why: '依存関係をオーバーライドすると、エンドポイントのテストを切り離せます。JWT のロジックには専用のテストがあります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>POST /reviews</code> のテストを書いてください: 正しいレビューは 201、星 6 のレビューは <code>loc == ["body", "stars"]</code> 付きの 422、存在しない本へのレビューは 404。',
      hint: '本 7 だけを知っているフェイク DB を使う client フィクスチャを使います。<code>json=</code> で本文を送り、ステータスと最初のエラーの loc を確かめます。',
      solution: 'GOOD = {"book_id": 7, "stars": 5, "text": "A calm, lovely read.", "reviewer": "aoi_k"}\n\ndef test_review_created(client):\n    assert client.post("/reviews", json=GOOD).status_code == 201\n\ndef test_six_stars_is_422(client):\n    r = client.post("/reviews", json={**GOOD, "stars": 6})\n    assert r.status_code == 422\n    assert r.json()["detail"][0]["loc"] == ["body", "stars"]\n\ndef test_unknown_book_is_404(client):\n    r = client.post("/reviews", json={**GOOD, "book_id": 99})\n    assert r.status_code == 404',
      lang: 'python'
    }
  }
});
