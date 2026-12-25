/* Python & FastAPI track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (14 + 16 + 8 = 38 endpoints; (2 × 2) + 1 = 5 workers; 5 × 15 = 75 connections;
 * 1 ÷ 0.8 s = 1.25 orders/s). People and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'project-structure': {
    quiz: [
      { q: '<code>APIRouter(prefix="/books")</code> で作ったルーターに <code>@router.get("/{book_id}")</code> があります。include_router の後、どの URL を受け持つ？',
        o: ['/{book_id}', '/books/{book_id}', '/router/books/{book_id}', '/api/{book_id}'], a: 1,
        why: 'ルーターのプレフィックスは、その中のすべてのルートのパスの前に付きます。' },
      { q: 'PaperKite のレイヤーのルールを破る import はどれ？',
        o: ['routers/books.py が services.catalog を import する', 'services/catalog.py が models.book を import する', 'models/book.py が services.pricing を import する', 'main.py が routers.books を import する'], a: 2,
        why: 'import の向きは routers → services → models です。モデルがサービスを import すると上向きになり、循環 import の原因になりました。' },
      { q: 'HTTP のオブジェクト（Request、HTTPException）をサービス層に入れないのはなぜ？',
        o: ['import が遅いから', 'FastAPI が禁止しているから', 'サービスは async でなければならないから', 'サービスをジョブや CLI から再利用でき、普通の関数としてテストできるように'], a: 3,
        why: 'HTTP を何も知らないサービスはどこからでも呼べます。結果やエラーを HTTP に翻訳するのはルーターの仕事です。' },
      { q: '分割の結果、books が 14、orders が 16、members が 8 のエンドポイントになりました。古い main.py にはエンドポイントがいくつあった？',
        o: ['38', '30', '24', '22'], a: 0,
        why: '14 + 16 + 8 = 38。同じ API が、3 つの機能別ルーターに分かれました。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite の構成に新しい <code>reviews</code> 機能を加えてください: プレフィックス <code>/reviews</code> とタグ "reviews" を持つルーター、HTTP を含まないサービス関数 <code>add_review</code>、そして <code>create_app()</code> への組み込み。',
      hint: 'サービスは普通の例外（例: BookNotFound）を投げ、ルーターがそれを HTTPException(404) に変えます。main.py は include_router を呼ぶだけです。',
      solution: '# app/services/reviews.py\nclass BookNotFound(Exception): ...\n\ndef add_review(session, data):\n    if session.get(Book, data.book_id) is None:\n        raise BookNotFound(data.book_id)\n    ...  # save and return the review\n\n# app/api/routers/reviews.py\nfrom fastapi import APIRouter, HTTPException\nfrom app.services import reviews as svc\n\nrouter = APIRouter(prefix="/reviews", tags=["reviews"])\n\n@router.post("", status_code=201)\ndef post_review(data: ReviewIn, session: SessionDep) -> ReviewOut:\n    try:\n        return svc.add_review(session, data)\n    except svc.BookNotFound:\n        raise HTTPException(status_code=404, detail="Book not found")\n\n# app/main.py: for r in (books, orders, members, reviews): app.include_router(r.router)',
      lang: 'python'
    }
  },
  'settings-secrets': {
    quiz: [
      { q: 'token_minutes の既定値は 30、.env ファイルでは 60、環境変数は設定されていません。どの値が使われる？',
        o: ['30', '60', 'なし。あいまいだから', '90'], a: 1,
        why: '優先順位: 環境変数 > .env ファイル > 既定値。環境変数がないので、.env の 60 が使われます。' },
      { q: 'フィールドが SecretStr のとき、<code>print(settings.jwt_secret)</code> は何を表示する？',
        o: ['本物の秘密', '空の文字列', '秘密のハッシュ', '**********'], a: 3,
        why: 'SecretStr は str と repr で値を隠します。本当に必要なときは get_secret_value() で本物の値を得ます。' },
      { q: '本物のステージング用の鍵が .env ファイルごとコミットされました。最初にすることは？',
        o: ['鍵をローテーションし、その後で片付けと再発防止をする', '新しいコミットでファイルを消せば十分', 'リポジトリを非公開にして続ける', '誰かが使ったかどうか様子を見る'], a: 0,
        why: '鍵は漏れたものとして扱い、すぐにローテーションします。ファイルを消しても Git の履歴には古いファイルが残ります。' },
      { q: '<code>jwt_secret</code> に既定値を与えないのはなぜ？',
        o: ['文字列には既定値を付けられないから', '起動を速くするため', '秘密のないデプロイが、後になってからではなく起動時に失敗するように', '.env ファイルからだけ読むようにするため'], a: 2,
        why: '必須のフィールドなら、秘密がないことが起動時の分かりやすい検証エラーになり、古い版は動き続けます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite が決済サービスを導入します。<code>payment_api_key</code>（秘密、必須）、<code>payment_timeout_s</code>（float、既定 5.0）、<code>payment_sandbox</code>（bool、既定 True）の設定を加え、鍵をログに一切出さずに関数の中で使ってください。',
      hint: '鍵には SecretStr を使い、get_secret_value() は使う瞬間にだけ呼びます。設定はキャッシュされた get_settings() から取ります。',
      solution: 'from functools import lru_cache\nfrom pydantic import SecretStr\nfrom pydantic_settings import BaseSettings, SettingsConfigDict\n\nclass Settings(BaseSettings):\n    model_config = SettingsConfigDict(env_file=".env", env_prefix="PK_")\n    payment_api_key: SecretStr\n    payment_timeout_s: float = 5.0\n    payment_sandbox: bool = True\n\n@lru_cache\ndef get_settings() -> Settings:\n    return Settings()\n\ndef auth_header() -> dict[str, str]:\n    key = get_settings().payment_api_key.get_secret_value()\n    return {"Authorization": f"Bearer {key}"}  # never log this dict',
      lang: 'python'
    }
  },
  'docker-workers': {
    quiz: [
      { q: '(2 × コア数) + 1 を出発点にすると、2 vCPU の VM ではワーカーはいくつ？',
        o: ['2', '4', '5', '8'], a: 2,
        why: '(2 × 2) + 1 = 5。あくまで出発点です。負荷をかけてメモリ、レイテンシ、接続数を測りましょう。' },
      { q: '5 つのワーカーが、それぞれ最大 15 接続の DB プールを持ちます。この VM が開ける接続は何本？',
        o: ['15', '20', '75', '100'], a: 2,
        why: '5 × 15 = 75。同じ構成の VM がもう 1 台あれば 150 本必要で、データベースの上限 100 を超えます。' },
      { q: '<code>COPY app ./app</code> の前に requirements.txt をコピーして pip install するのはなぜ？',
        o: ['コードを変えても、キャッシュされた依存関係のレイヤーを再利用できるように', 'pip はインストールにコードが必要だから', 'イメージを root 以外で動かすため', 'Docker がその順番を要求するから'], a: 0,
        why: '命令はそれぞれキャッシュされるレイヤーです。依存関係はめったに変わらず、コードはよく変わるので、コードは最後に置きます。' },
      { q: 'Kubernetes で API にもっと CPU を使わせる、ふつうの方法は？',
        o: ['各ポッドの中で Gunicorn のワーカーを多数動かす', 'もっと大きなスレッドプール', 'コンテナごとに Uvicorn のプロセスを 1 つにして、レプリカを増やす', '環境変数で GIL を止める'], a: 2,
        why: 'オーケストレーターが再起動、負荷分散、スケールを担当し、ポッドごとに 1 プロセスなら制限やプローブも単純です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> コア数、ワーカーごとの MB、ワーカーごとのプールサイズ、VM のメモリ、DB の最大接続数を受け取り、出発点のワーカー数を表示し、メモリや（N 台の VM での）接続数が上限を超えたら警告する小さな Python のチェックを書いてください。',
      hint: 'workers = 2 × cores + 1、memory = workers × MB、connections = workers × pool × VM の台数。それぞれを上限と比べます。',
      solution: 'def plan(cores, mb, pool, vm_mb, db_max, vms=1):\n    workers = 2 * cores + 1\n    mem = workers * mb\n    conns = workers * pool * vms\n    print(f"workers={workers} memory={mem}MB conns={conns}")\n    if mem > vm_mb * 0.8:\n        print("warn: memory above 80% of the VM")\n    if conns > db_max:\n        print("warn: too many DB connections; shrink pools or add a pooler")\n    return workers\n\nplan(2, 180, 15, 4096, 100)          # workers=5 memory=900MB conns=75\nplan(2, 180, 15, 4096, 100, vms=2)   # conns=150 -> warning',
      lang: 'python'
    }
  },
  'blocking-incident': {
    quiz: [
      { q: 'すべてのエンドポイントが遅く、CPU は 12%、直前のリリースでパートナーの呼び出しが追加されました。最も可能性の高い原因は？',
        o: ['CPU が小さすぎる', 'async def の中のブロッキング呼び出しがイベントループを止めている', 'データベースにインデックスがない', 'ログの行が多すぎる'], a: 1,
        why: '外部呼び出しを追加した直後に、CPU が低いのにすべてが待っている。これはイベントループが止まっているサインです。' },
      { q: 'ギフト注文 1 件ごとにループが 0.8 秒止まります。1 つのポッドが 1 秒に終えられるギフト注文は最大いくつ？',
        o: ['0.8', '3', '8', '1.25'], a: 3,
        why: '1 ÷ 0.8 秒 = 毎秒 1.25 件。毎秒 3 件届けば、キューは際限なく増えます。' },
      { q: 'インシデントの最中、チームが最初にすべきことは？',
        o: ['緩和: 機能フラグを切るかロールバックする', 'async の修正を書いてデプロイする', 'ログを増やして待つ', '5 分ごとに全ポッドを再起動する'], a: 0,
        why: 'まず被害を止めます。フラグやロールバックは速くて安全で、本当の修正はテスト付きで後から入れます。' },
      { q: '同じバグが再び出荷されるのを最もよく防ぐ変更は？',
        o: ['レビュアーにもっと注意してもらう', '会社で requests ライブラリを禁止する', 'async 関数の中のブロッキング呼び出しを指摘する CI の lint ルール', 'ポッドの数を 2 倍にする'], a: 2,
        why: '自動チェック（ruff の ASYNC ルールなど）は毎回このパターンを捕まえます。人には約束できないことです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> v2.14 の <code>create_order</code> を書き直し、ギフトラッピングの呼び出しがループをブロックしないようにしてください。修正 A（一度だけ作る async クライアント）と修正 B（スレッドへの退避）を、それぞれ数行で示します。',
      hint: 'モジュールのレベル（または lifespan）で httpx.AsyncClient を作って await するか、fastapi.concurrency の run_in_threadpool で requests.post を包みます。',
      solution: 'import httpx, requests\nfrom fastapi.concurrency import run_in_threadpool\n\nwrap_client = httpx.AsyncClient(timeout=10)   # created once\n\n@router.post("/orders", status_code=201)\nasync def create_order(order: OrderIn, session: AsyncSessionDep):\n    saved = await orders.save(session, order)\n    if order.gift_wrap:\n        # Fix A: non-blocking client\n        await wrap_client.post(WRAP_URL, json={"order": saved.id})\n        # Fix B (instead of A): keep requests, but in a thread\n        # await run_in_threadpool(requests.post, WRAP_URL,\n        #                         json={"order": saved.id}, timeout=10)\n    return saved',
      lang: 'python'
    }
  }
});
