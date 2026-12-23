/* Generative Media track — practice for the advanced lessons (builder B). */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'latent-space': {
      quiz: [
        { q: '512×512 の RGB 画像が 64×64×4 の潜在表現になります。数値の数は何分の 1 になりますか？', o: ['8×', '16×', '48×', '64×'], a: 2,
          why: '512 × 512 × 3 = 786,432、64 × 64 × 4 = 16,384 です。786,432 ÷ 16,384 = 48。' },
        { q: 'VAE エンコーダーは 1 枚の画像に対して何を出力しますか？', o: ['潜在表現の数値ごとの平均と広がり（対数分散）', '1 つの固定された点', '完成したピクセル', 'テキストのキャプション'], a: 0,
          why: 'これは潜在空間の小さな雲を表します。コード z はそこから z = μ + σ·ε でサンプリングされます。' },
        { q: 'VAE の損失にある KL 項が生成に役立つのはなぜですか？', o: ['画像をよりシャープにするから', 'デコーダーを高速にするから', 'デコーダを不要にする', 'コードを N(0, 1) の近くに密に保つので、ランダムなコードや混ぜたコードもまともな画像にデコードできるから'], a: 3,
          why: 'KL 項がないと、コードは隙間を空けて散らばります。するとランダムなコードは、デコーダーが何も学習していない場所に落ちます。' },
        { q: 'μ = 0.8、logvar = −2、ε = 0.5 のとき、z はいくつですか？', o: ['0.80', '約 0.98', '1.30', '約 0.43'], a: 1,
          why: 'σ = exp(½ × −2) = e^−1 ≈ 0.37. z = 0.8 + 0.37 × 0.5 ≈ 0.98.' }
      ],
      tryit: {
        task: 'numpy を使って <code>kl(mu, logvar)</code> と <code>lerp(za, zb, t)</code> を書きましょう。<code>kl([0.8, -0.4], [-2, -2])</code> が約 <code>1.54</code>、<code>kl([0, 0], [0, 0])</code> が <code>0</code> になることを確かめます。次に、<code>[0.98, -0.77]</code> から <code>[-0.6, 0.9]</code> までの 5 つのコードを出力します。',
        hint: 'KL = 0.5 × Σ(μ² + exp(logvar) − 1 − logvar) です。補間の t には <code>np.linspace(0, 1, 5)</code> を使います。',
        solution: [
          'import numpy as np',
          '',
          'def kl(mu, logvar):',
          '    mu = np.asarray(mu, float)',
          '    lv = np.asarray(logvar, float)',
          '    return 0.5 * np.sum(',
          '        mu**2 + np.exp(lv) - 1 - lv)',
          '',
          'def lerp(za, zb, t):',
          '    za, zb = np.array(za), np.array(zb)',
          '    return (1 - t) * za + t * zb',
          '',
          'print(round(kl([.8, -.4], [-2, -2]), 2))',
          'print(kl([0, 0], [0, 0]))   # 0.0',
          'for t in np.linspace(0, 1, 5):',
          '    z = lerp([.98, -.77], [-.6, .9], t)',
          '    print(t, z.round(2))'
        ].join('\n'),
        lang: 'python'
      }
    },
    'provenance': {
      quiz: [
        { q: 'あるサイトで、アップロードされた画像にコンテンツクレデンシャルが見つかりません。何が結論できますか？', o: ['画像は AI で生成されたものである', '画像は本物の写真である', '確かなことは何も言えない。メタデータが消された可能性があり、出どころは不明である', '電子透かしも除去されている'], a: 2,
          why: 'スクリーンショットや再アップロードでは、メタデータがよく失われます。クレデンシャルがないことは「不明」を意味するだけです。' },
        { q: 'マニフェストをハッシュと一緒に保存するだけでなく、署名するのはなぜですか？', o: ['署名は、既知の鍵の持ち主が主張をしたことと、それが変更されていないことを証明するから', '署名するとファイルが小さくなるから', '画像にはハッシュを計算できないから', '署名すると画像が検索エンジンから隠れるから'], a: 0,
          why: '編集したピクセルの横に新しいハッシュを書くことは誰にでもできます。有効な署名を作れるのは鍵の持ち主だけです。' },
        { q: 'レッスンでは、画像の半分を塗りつぶすと透かしのスコアが 0.81（しきい値 1.5）に下がりました。これは何を示していますか？', o: ['検出器が壊れている', '電子透かしは編集されても必ず残る', '鍵が間違っていた', '大きな編集は、見えない電子透かしを検出できなくなるまで弱めることがある'], a: 3,
          why: '透かしはピクセル全体に広がっています。その多くを置き換えると、信号の大部分が失われます。' },
        { q: '署名後にピクセルが 1 つ変わりました。検証の結果はどうなりますか？', o: ['valid', 'pixels changed：フィンガープリントがもう一致しない', '認証情報なし', '透かしを検出'], a: 1,
          why: 'ピクセルが少しでも変わるとフィンガープリントが変わるので、署名されたものと一致しなくなります。' }
      ],
      tryit: {
        task: 'おもちゃの電子透かしを作りましょう。<code>embed(px, key, d)</code> と <code>score(px, key)</code> を書きます。レッスンの 16 ピクセルと鍵を使い、元の画像のスコアが <code>0.0</code>、透かし入りが <code>3.0</code> になることを確かめます。次に [−2, 2] のランダムノイズを加え、まだ 1.5 を超えるか確認します。',
        hint: 'スコア = mean(key × (px − px.mean())) です。ノイズには <code>np.random.default_rng(1).integers(-2, 3, 16)</code> を使います。',
        solution: [
          'import numpy as np',
          '',
          'px = np.array([42, 48, 51, 46, 39, 44,',
          '    55, 58, 36, 41, 49, 53, 33, 38, 45, 50])',
          'key = np.array([-1, 1, -1, -1, 1, 1, 1, -1,',
          '    -1, 1, 1, -1, -1, 1, -1, 1])',
          '',
          'def embed(px, key, d=3):',
          '    return px + d * key',
          '',
          'def score(px, key):',
          '    return np.mean(key * (px - px.mean()))',
          '',
          'y = embed(px, key)',
          'print(score(px, key), score(y, key))',
          'rng = np.random.default_rng(1)',
          'noisy = y + rng.integers(-2, 3, 16)',
          'print(score(noisy, key) >= 1.5)'
        ].join('\n'),
        lang: 'python'
      }
    },
    'rights-consent': {
      quiz: [
        { q: 'Mika はカタログ写真に同意しました。チームは今度、Mika の顔をテレビ広告に使いたいと考えています。パイプラインはどうすべきですか？', o: ['許可する：同意は得ている', 'ブロックして新たな同意を求める：広告は同意の範囲外である', '広告が短ければ許可する', '顔を少しぼかして許可する'], a: 1,
          why: '同意が及ぶのは合意した用途だけです。新しい用途には新しい合意が必要です。' },
        { q: '誰かが同意記録のない人物の写真をアップロードしました。安全な既定の対応はどれですか？', o: ['写真が公開されているので生成する', '生成するが、ラベルを付ける', 'ブロックする：記録がなければ許可もない', '顔を「少し変えて」とモデルに頼む'], a: 2,
          why: '記録がなければ、その人が誰で、何に同意したのかを知ることはできません。' },
        { q: 'Jordan は先月、同意を撤回しました。Jordan の肖像を使う新しいリクエストはどうなりますか？', o: ['当初の終了日までは許可される', 'SNS 投稿に限って許可される', 'マネージャーの承認が必要になる', 'ブロックされる。撤回で新しい制作はすぐに止まる'], a: 3,
          why: '撤回された記録は、当初の終了日がいつであっても、新しいリクエストをすべてブロックします。' },
        { q: 'このレッスンに当てはまる説明はどれですか？', o: ['良い実践と社内ポリシーを説明している。法律は国によって異なるので、法的助言ではない', 'すべての国の正確な法律を列挙している', 'スタイルの指定は常に違法だと述べている', '同意が必要なのは声だけだと述べている'], a: 0,
          why: '肖像、著作権、AI の学習に関するルールは国によって異なり、変化します。このレッスンが教えるのは、相手を尊重する実践であって、法律ではありません。' }
      ],
      tryit: {
        task: '同意記録の辞書 <code>{name: (uses, until, revoked)}</code> を使って <code>check(person, use, today)</code> を書きましょう。<code>"allow"</code> かブロックの理由を返します。Mika/catalog、Mika/broadcast、Jordan（撤回済み）、Sam（期限切れ）、不明な人物でテストします。',
        hint: '記録なし → 撤回済み → 期限切れ → 範囲外 → 許可、の順に確認します。<code>datetime.date</code> オブジェクトはそのまま比較できます。',
        solution: [
          'from datetime import date',
          '',
          'REC = {',
          '  "mika": ({"catalog"},',
          '           date(2027, 3, 31), False),',
          '  "jordan": ({"social"},',
          '             date(2027, 6, 30), True),',
          '  "sam": ({"social"},',
          '          date(2026, 10, 31), False),',
          '}',
          '',
          'def check(person, use, today):',
          '    if person not in REC:',
          '        return "block: no record"',
          '    uses, until, revoked = REC[person]',
          '    if revoked:',
          '        return "block: revoked"',
          '    if today > until:',
          '        return "block: expired"',
          '    if use not in uses:',
          '        return "block: out of scope"',
          '    return "allow"',
          '',
          'd = date(2026, 12, 1)',
          'for p, u in [("mika", "catalog"),',
          '             ("mika", "broadcast"),',
          '             ("jordan", "social"),',
          '             ("sam", "social"),',
          '             ("kim", "catalog")]:',
          '    print(p, u, check(p, u, d))'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
