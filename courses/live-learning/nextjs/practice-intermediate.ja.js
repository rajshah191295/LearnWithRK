/* Next.js track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (120 / 300 / 180 ms; revalidate 60 s with requests at 10, 45, 70, 75, 130 s). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nx-data-fetching': {
    quiz: [
      { q: 'getUser は 120 ms、getOrders は 300 ms、getPoints は 180 ms かかります。1 つずつ await すると、ページはどれだけ待つ？', o: ['300 ms', '420 ms', '600 ms', '180 ms'], a: 2,
        why: '順番の await は足し算です：120 + 300 + 180 = 600 ms。この階段がウォーターフォールです。' },
      { q: '同じ 3 つの独立した呼び出しを Promise.all に入れると、かかる時間はおよそ…', o: ['300 ms、いちばん遅い呼び出し', '600 ms、合計', '200 ms、平均', '120 ms、いちばん速い呼び出し'], a: 0,
        why: '3 つとも同時に始まるので、ページはいちばん遅いものだけを待ちます。' },
      { q: '注文にはユーザー ID が必要ですが、ポイントには不要です。最適な順番は？', o: ['ユーザー、ポイント、注文の順に await', 'ポイントを先に始め、ユーザー、注文の順に await し、最後にポイントを await', '3 つとも Promise.all に入れる', '代わりに Client Component で取得する'], a: 1,
        why: 'ポイントを早く始めると、ユーザーと注文が順番に動く間に並行して進みます：max(120 + 300, 180) = 420 ms。注文はユーザーの結果が必要なので、Promise.all にはできません。' },
      { q: 'レイアウトとページの両方が、React の cache() で包んだ getUser() を呼びます。1 回のレンダリングでリクエストは何回？', o: ['2 回', 'ユーザーを使うコンポーネントの数だけ', '0 回、ブラウザから読む', '1 回'], a: 3,
        why: 'cache() は現在のサーバーレンダリングの間、関数をメモ化するので、2 回目は 1 回目の結果を使い回します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>ショップのページが <code>getProduct(id)</code>（150 ms）、<code>getStock(id)</code>（200 ms）、<code>getReviews(id)</code>（400 ms）を順に await しています。3 つとも <code>id</code> しか必要としません。待ち時間ができるだけ短くなるように書き直し、新しい待ち時間をコメントに書いてください。',
      hint: 'どの呼び出しもほかに依存しないので、すべて同時に始められます。',
      solution: 'export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {\n  const { id } = await params;\n  const [product, stock, reviews] = await Promise.all([\n    getProduct(id),   // 150 ms\n    getStock(id),     // 200 ms\n    getReviews(id),   // 400 ms\n  ]);\n  // before: 150 + 200 + 400 = 750 ms, now: max = 400 ms\n  return <Product product={product} stock={stock} reviews={reviews} />;\n}',
      lang: 'typescript'
    }
  },
  'nx-caching': {
    quiz: [
      { q: 'カートを見つけるためにページが cookies() を読みます。どうレンダリングされる？', o: ['ビルド時に静的に', '動的に、リクエストごとに', '1 日 1 回', 'ブラウザだけで'], a: 1,
        why: 'Cookie、ヘッダー、検索パラメータの読み取りはリクエストに依存するので、Next.js はリクエストごとにルートを描画します。' },
      { q: 'revalidate = 60 で、ページは t=0 にビルドされ、価格は t=30 に変わりました。t=45 の訪問者には何が見える？', o: ['新しい価格。データが変わったから', 'エラーページ', '読み込み中のスケルトン', '古い価格。キャッシュ済みページがまだ 60 秒の期間内だから'], a: 3,
        why: '時間ベースの再検証はデータを監視しません。期間が過ぎるまで、キャッシュ済みのページが配信されます。' },
      { q: 'ビルドから 60 秒以上経った t=70 に訪問者が来ます。どうなる？', o: ['すぐに古いページを受け取り、バックグラウンドで作り直しが始まる', 'ページが作り直されるまで待つ', '空のページを受け取る', 'ページがずっと動的になる'], a: 0,
        why: 'これが stale-while-revalidate です。作り直しを待つ訪問者はいません。次の訪問者（t=75）は新しい版を見ます。' },
      { q: 'Next.js 15 以降、Server Component での素の fetch(url) はデフォルトでどうなる？', o: ['結果を永久にキャッシュする', '60 秒キャッシュする', 'cache か next.revalidate で指定しない限り、結果をキャッシュしない', 'ビルド時に失敗する'], a: 2,
        why: 'Next.js 15 でデフォルトはキャッシュなしに変わりました。cache: \'force-cache\' か next: { revalidate: N } で指定します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>Kumo Books の「トップ 10」ページは <code>https://api.kumo.example/top10</code> を呼びます。ランキングは最大 10 分古くてもかまいませんが、編集者が新しいランキングを保存したらすぐ表示しなければなりません。fetch と、保存の Action が呼ぶべき行を書いてください。',
      hint: '通常は時間ベースの再検証、保存のコードではオンデマンドの再検証。',
      solution: '// app/top10/page.tsx\nexport default async function Top10() {\n  const res = await fetch(\'https://api.kumo.example/top10\', {\n    next: { revalidate: 600 },   // at most 10 minutes old\n  });\n  const books: { id: number; title: string }[] = await res.json();\n  return <ol>{books.map((b) => <li key={b.id}>{b.title}</li>)}</ol>;\n}\n\n// in the editor\'s save action\nimport { revalidatePath } from \'next/cache\';\nrevalidatePath(\'/top10\');',
      lang: 'typescript'
    }
  },
  'nx-server-actions': {
    quiz: [
      { q: "actions.ts の先頭の 'use server' は何をする？", o: ['ページを動的に描画させる', 'export した関数を、必ずサーバーで動く Server Action にする', 'ファイルをルーターから隠す', 'ファイルを Route Handler にする'], a: 1,
        why: 'Server Action はサーバーで動く async 関数で、フォームや Client Component から呼べます。' },
      { q: 'input には maxLength={80} があります。それでも Action がタイトルの長さを確認するのはなぜ？', o: ['HTML のチェックはブラウザでしか動かず、リクエストを直接送れば回避できるから', 'TypeScript がそれを要求するから', 'Next.js では maxLength が動かないから', 'フォームを速くするため'], a: 0,
        why: 'ブラウザ側のものはすべて回避できます。Action は POST エンドポイントとして到達できるので、自分で検証しなければなりません。' },
      { q: 'db.task.create のあとに revalidatePath(\'/tasks\') を呼ぶのはなぜ？', o: ['変更をログに残すため', 'ユーザーをリダイレクトするため', '古いタスクを削除するため', 'キャッシュされたタスクページを新しいタスク付きで描画し直すため'], a: 3,
        why: 'これがないと、キャッシュされた版のページが古い一覧を表示し続けることがあります。' },
      { q: 'フォーム送信中に送信ボタンへ「保存中…」と表示するフックは？', o: ['useEffect', 'フォーム内の Client Component で使う useFormStatus', 'Server Component の useState', 'useRouter'], a: 1,
        why: 'useFormStatus は囲んでいるフォームの pending を返します。そのフォームの中で描画される Client Component で使う必要があります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>買い物リストの名前を変える Server Action <code>renameList(formData)</code> を書いてください。ログインしていないユーザーは拒否し、空または 40 文字を超える名前は無視し、データベースを更新して <code>/lists</code> を更新します。',
      hint: 'レッスンと同じ順番で：セッション確認、検証、書き込み、revalidatePath。',
      solution: '\'use server\';\nimport { revalidatePath } from \'next/cache\';\n\nexport async function renameList(formData: FormData) {\n  const session = await getSession();\n  if (!session) throw new Error(\'Not signed in\');\n\n  const id = Number(formData.get(\'id\'));\n  const name = String(formData.get(\'name\') ?? \'\').trim();\n  if (!Number.isInteger(id) || name.length < 1 || name.length > 40) return;\n\n  await db.list.update({\n    where: { id, ownerId: session.userId },   // only your own lists\n    data: { name },\n  });\n  revalidatePath(\'/lists\');\n}',
      lang: 'typescript'
    }
  }
});
