/* HTTP & Web Basics track: "Check yourself" quiz and "Try it" task for the Real world lessons (realworld.js).
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'debug-devtools-curl': {
    quiz: [
      { q: 'curl -w の結果：名前解決 0.012、接続 0.038、TLS 0.095、最初のバイト 2.310、合計 2.350 s。時間の大半はどこで使われていますか？', o: ['DNS の名前解決', 'TLS ハンドシェイク', 'サーバーの最初のバイトを待つ時間', 'ボディのダウンロード'], a: 2,
        why: 'タイマーは開始からの時間です。TLS 完了（0.095 s）から最初のバイト（2.310 s）までの待ちが 2,215 ms で、全体の約 94% です。遅いのはネットワークではなくサーバーです。' },
      { q: '「Copy as cURL」のコマンドを共有チケットに貼る前に、何をすべきですか？', o: ['Cookie やトークンを削除する', 'ほかの人がもっと見られるよう -v を付ける', '何もしない：ただの URL だから', 'GET を HEAD に変える'], a: 0,
        why: 'コピーしたコマンドには、セッション Cookie を含め、ブラウザーが送ったすべてのヘッダーが入っています。それを持つ人は、セッションが終わるまでそのユーザーになりすませます。' },
      { q: '同じリクエスト 5 回のうち 2 回が、ちょうど 3.00 s で 504 を返します。最も考えられる原因は？', o: ['クライアントの DNS が壊れている', 'プロキシかロードバランサーが、遅いバックエンドを待ってタイムアウトした', 'リクエストボディが大きすぎる', 'ブラウザーのキャッシュが古い'], a: 1,
        why: '504 Gateway Timeout は途中のプロキシから返されます。同じきりのよい時間（3.00 s）で失敗するのはタイムアウト設定のしるしで、遅い依存先がいつも以上に遅いときに発生します。' },
      { q: 'レスポンスヘッダー「server-timing: carrier;dur=2180」から何がわかりますか？', o: ['クライアントが DNS で 2,180 ms 待った', 'CDN がページを 2,180 s キャッシュした', '配送業者の API がステータス 2180 を返した', 'サーバーが「carrier」という処理に 2,180 ms かかった'], a: 3,
        why: 'Server-Timing を使うと、サーバーが名前付きのフェーズとその時間を報告できます。DevTools の Timing タブに表示されるので、サーバーにログインしなくても中の様子がわかります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ユーザーから、商品ページ <code>https://tsubame.example/p/77</code> が「ときどき遅い」と報告がありました。(1) ステータスとヘッダーだけを見る、(2) DNS、接続、TLS、最初のバイト、合計の時間を表示する、(3) 時間の計測を 10 回繰り返して遅い回を見つける、という curl コマンドを書いてください。',
      hint: 'ヘッダーには -I、ボディを隠すには -o /dev/null -s、-w には %{time_namelookup}、%{time_connect}、%{time_appconnect}、%{time_starttransfer}、%{time_total} を使います。for ループで繰り返します。',
      solution: [
        'U=https://tsubame.example/p/77',
        'curl -sI "$U"',
        'F=\'dns %{time_namelookup} conn %{time_connect}\'',
        'F="$F"\' tls %{time_appconnect}\'',
        'F="$F"\' ttfb %{time_starttransfer} total %{time_total}\\n\'',
        'curl -so /dev/null -w "$F" "$U"',
        'for i in $(seq 10); do',
        '  curl -so /dev/null -w \'%{http_code} %{time_total}\\n\' "$U"',
        'done'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'cors-incident': {
    quiz: [
      { q: 'ページが app.hoshi.example/api から api.hoshi.example に移りました。なぜ急に CORS が問題になったのですか？', o: ['HTTPS が無効になった', 'API がページとは別のオリジンになった', 'API が POST から GET に変わった', 'サブドメインでは Cookie が使えない'], a: 1,
        why: 'オリジンはスキーム + ホスト + ポートです。ホストが変わると、ページからの呼び出しはすべてクロスオリジンになり、ブラウザーはサーバーに許可を求めるようになります。' },
      { q: 'なぜプリフライトは 401 になったのですか？', o: ['ブラウザーが間違ったパスワードを送った', 'トークンの期限が切れていた', 'プリフライトには Cookie が付かず、認証が CORS より先に動いた', 'OPTIONS は有効な HTTP メソッドではない'], a: 2,
        why: 'ブラウザーは OPTIONS のプリフライトを資格情報なしで送ります。認証レイヤーが先に動くと拒否されます。OPTIONS には認証より先に応答しましょう。本来のリクエストはこれまでどおり認証されます。' },
      { q: '「Access-Control-Allow-Origin: *」と Allow-Credentials: true で直らなかったのはなぜですか？', o: ['資格情報付きでは、ブラウザーは * ではなく正確なオリジンを求める', '* を引用符で囲む必要がある', 'ブラウザーの再起動が必要', '* は GET でしか使えない'], a: 0,
        why: '資格情報付きのリクエストでは、ブラウザーはワイルドカードを拒否します。サーバーは許可した正確なオリジンを返し、Vary: Origin を付ける必要があります。' },
      { q: 'インシデントの間、ヘルスチェックはずっと正常でした。10:04 かそれより前に気づけたアラートはどれですか？', o: ['CPU 使用率が 80% 超', 'ディスクの空きが 10% 未満', 'API の 5xx 率が 1% 超', '毎分の予約数が通常より大きく下回る'], a: 3,
        why: 'API 自体は一度も失敗しておらず、呼び出しをブロックしたのはブラウザーだけでした。毎分の予約数のようなビジネス指標なら、原因が何であれ影響が見えます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 次のデプロイの前に、<code>https://app.hoshi.example</code> から <code>https://api.hoshi.example/bookings</code> への JSON POST でブラウザーが送るのと同じプリフライトを送り、その正確なオリジンが資格情報付きで許可されていなければ失敗する curl のスモークテストを書いてください。',
      hint: '-X OPTIONS に Origin、Access-Control-Request-Method、Access-Control-Request-Headers ヘッダーを付け、-si でレスポンスヘッダーを表示し、正確な allow-origin の値と allow-credentials: true を grep します。',
      solution: [
        'O=https://app.hoshi.example',
        'R=$(curl -si -X OPTIONS https://api.hoshi.example/bookings \\',
        '  -H "origin: $O" \\',
        '  -H \'access-control-request-method: POST\' \\',
        '  -H \'access-control-request-headers: content-type\')',
        'echo "$R" | grep -qi "^access-control-allow-origin: $O" &&',
        'echo "$R" | grep -qi \'^access-control-allow-credentials: true\' &&',
        'echo "preflight ok" || { echo "preflight FAILED"; exit 1; }'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'stale-cache-incident': {
    quiz: [
      { q: 'レスポンスに「cache-control: public, max-age=86400」と「age: 5400」があります。ブラウザーはこのコピーを確認なしであとどれだけ使えますか？', o: ['86,400 s (24 h)', '81,000 s (22.5 h)', '5,400 s (1.5 h)', '0 s：今すぐ再検証が必要'], a: 1,
        why: 'ブラウザーはコピーの年齢を CDN が取得した時点から数えます。残りの新鮮期間 = max-age − Age = 86,400 − 5,400 = 81,000 s です。' },
      { q: '19:10 の CDN パージの後も、一部のお客様に ¥980 が表示されていたのはなぜですか？', o: ['パージが失敗した', 'オリジンにまだ誤記があった', 'DNS がキャッシュされていた', 'ブラウザーが自分の新鮮なコピーを持っていて、CDN のパージでは消せない'], a: 3,
        why: 'パージで消えるのはエッジだけです。ブラウザーのコピーは max-age − Age が尽きるまで新鮮なままです。だから HTML に長い max-age を付けるのは危険なのです。' },
      { q: 'いつ変わるかわからないページの HTML に合うルールはどれですか？', o: ['max-age=0, s-maxage=60 と ETag', 'max-age=31536000, immutable', 'public, max-age=86400', 'ルールなし（キャッシュに推測させる）'], a: 0,
        why: 'ブラウザーは毎回再検証し（変更がなければ軽い 304）、CDN は最大 60 s 保持します。ルールがないと、キャッシュがヒューリスティックに新鮮期間を決めることがあります。' },
      { q: '/assets/app.3f9c2b.js に「max-age=31536000, immutable」を付けても安全なのはなぜですか？', o: ['JavaScript は決して変わらないから', 'CDN はスクリプトについてはこれを無視するから', '名前のハッシュは内容とともに変わるので、新しいビルドは新しい URL を使うから', 'ブラウザーはスクリプトを必ず再検証するから'], a: 2,
        why: 'フィンガープリント付きの名前はファイルの内容と結びついています。古い URL はずっとキャッシュされていてもよく、新しい HTML は新しい URL を指すだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>https://midori.example/sale</code> について、Cache-Control、Age、CDN のヒットを示すヘッダーを表示し、HTML の Age が 120 秒を超えていたら警告する小さなシェルチェックを書いてください。',
      hint: 'curl -sI はヘッダーだけを表示します。必要な行は grep -i で取り出し、数値はコロンの後の値を cut で切り出して、tr -d で改行コード（CR）を取り除きます。',
      solution: [
        'U=https://midori.example/sale',
        'H=$(curl -sI "$U")',
        'echo "$H" | grep -iE \'^(cache-control|age|x-cache):\'',
        'AGE=$(echo "$H" | grep -i \'^age:\' | cut -d\' \' -f2 | tr -d \'\\r\')',
        'if [ "${AGE:-0}" -gt 120 ]; then',
        '  echo "WARN: HTML is $AGE s old at the edge"',
        'fi'
      ].join('\n'),
      lang: 'shell'
    }
  },

  'perf-budget': {
    quiz: [
      { q: 'Core Web Vitals の「良好」のしきい値はどれですか？', o: ['LCP ≤ 4 s, INP ≤ 500 ms, CLS ≤ 0.25', 'LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1', 'LCP ≤ 1 s, INP ≤ 100 ms, CLS = 0', 'LCP ≤ 2.5 s, INP ≤ 100 ms, CLS ≤ 0.5'], a: 1,
        why: '良好は LCP ≤ 2.5 s、INP ≤ 200 ms、CLS ≤ 0.1 で、実際のページ読み込みの 75 パーセンタイルで判断します。4 s、500 ms、0.25 は「不良」の境目です。' },
      { q: 'Hanabi のページは予算 1,000 KB に対して 2,102 KB で、画像が 1,240 KB でした。チームが最初に直すべきものは？', o: ['72 KB の CSS', 'フォント', 'HTML', '画像'], a: 3,
        why: '最大の原因から始めます。適切なサイズで新しい形式の画像と遅延読み込みで 1,240 KB が 420 KB になり、ほかの修正をすべて合わせたより大きな効果でした。' },
      { q: 'ページの画像に width と height がなく、バナーが遅れて読み込まれます。最も悪化する指標はどれですか？', o: ['CLS', 'INP', 'TTFB', 'DNS の時間'], a: 0,
        why: '場所を確保せずに現れたコンテンツはページを押し下げます。これがレイアウトシフトです。width/height 属性や場所の確保で直せます。' },
      { q: 'なぜ予算のチェックを CI に入れるのですか？', o: ['ビルドを速くするため', 'フィールドデータの代わりにするため', '上限を破る変更をリリース前に止めるため', 'ブラウザーが要求するから'], a: 2,
        why: 'チェックがないと、小さな追加が少しずつすり抜けてページはじわじわ重くなります。レッスンではチャットウィジェット（JS 360 KB > 300 KB）がプルリクエストの段階で止められました。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>dist/*.js.gz</code> と <code>dist/*.css.gz</code> の gzip 後のサイズを合計し、両方を KB で表示して、JavaScript が 300 KB を超えるか CSS が 60 KB を超えたら失敗する CI のシェルステップを書いてください。',
      hint: 'ファイルを cat して wc -c に渡すとバイト数がわかります。$(( )) で 1024 で割り、-gt のテストが真なら exit 1 します。',
      solution: [
        'js=$(( $(cat dist/*.js.gz | wc -c) / 1024 ))',
        'css=$(( $(cat dist/*.css.gz | wc -c) / 1024 ))',
        'echo "JS $js KB (budget 300) · CSS $css KB (budget 60)"',
        'fail=0',
        '[ "$js" -gt 300 ] && { echo "JS over budget"; fail=1; }',
        '[ "$css" -gt 60 ] && { echo "CSS over budget"; fail=1; }',
        'exit $fail'
      ].join('\n'),
      lang: 'shell'
    }
  }
});
