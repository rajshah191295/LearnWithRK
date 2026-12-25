/* AI Infrastructure track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js).
 * Numbers match the lessons. Companies are fictional; hardware numbers and prices are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'latency-incident': {
    quiz: [
      { q: 'p95 レイテンシは通常の 15× なのに、GPU の計算使用率は 55% だけです。次に何を確認しますか？', o: ['CPU の温度', 'サービングエンジンの KV キャッシュ使用率とキュー', 'モデルの層の数', 'オフィスのネットワーク'], a: 1,
        why: 'LLM サービングは、計算より先に KV キャッシュのメモリが尽きることがよくあります。キャッシュが満杯だと、計算が空いていても新しいリクエストは待たされます。' },
      { q: '平均の会話が 2,048 から 16,384 トークンに伸びました。キャッシュ 60 GiB、トークンあたり 128 KiB で、今は GPU 1 枚に何件の会話が入りますか？', o: ['240', '120', '60', '30'], a: 3,
        why: '16,384 × 128 KiB = 会話あたり 2 GiB。60 GiB ÷ 2 GiB = 30 件で、240 件から減りました。' },
      { q: '障害対応で正しい最初の一手は？', o: ['長いプロンプトの原因になった機能フラグをオフにする', 'ポストモーテムを書く', 'GPU を追加購入して納品を待つ', '誰が変更したかを突き止める'], a: 0,
        why: 'まず緩和: ロールバックやフラグの変更なら、数分でユーザーへの被害を止められます。根本原因の調査とポストモーテムはその後です。' },
      { q: 'ユーザーが苦情を言う前にこれを検知できたアラートはどれですか？', o: ['ディスクの空きが 10% 未満', '毎秒 100 行を超えるログ', 'KV キャッシュ使用率が 5 分間 85% を超える', 'GPU の温度が 80 °C を超える'], a: 2,
        why: 'キャッシュ使用率が満杯に近づいていくことが、この障害の早期警告です。キューが伸びる前に飽和を示します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> トークンあたり 128 KiB の KV キャッシュ、GPU あたり 60 GiB のキャッシュで、ピーク時に何件の会話が待つ必要があるかを返す <code>waiting(ctx_tokens, gpus, peak)</code> を書きましょう。GPU 4 枚、ピーク 300 で、16,384 トークンと 8,192 トークンを確かめてください。機能チームにはどのコンテキスト上限を求めますか？',
      hint: 'GPU あたりの会話 = floor(60 × 1024 ÷ (ctx × 128 ÷ 1024))。待ち = max(0, peak − GPU あたりの会話 × gpus)。',
      solution: [
        'import math',
        '',
        'def chats_per_gpu(ctx, kib=128, free_gib=60):',
        '    mib = ctx * kib / 1024',
        '    return math.floor(free_gib * 1024 / mib)',
        '',
        'def waiting(ctx, gpus, peak):',
        '    return max(0, peak - chats_per_gpu(ctx) * gpus)',
        '',
        'print(waiting(16384, 4, 300))   # 180',
        'print(waiting(8192, 4, 300))    # 60',
        'print(waiting(4096, 4, 300))    # 0: 120 chats per GPU',
        '# ask for at most about 4,000 tokens per chat (summarise history)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'build-vs-buy': {
    quiz: [
      { q: 'API の料金は入力 100 万トークンあたり $2、出力 100 万トークンあたり $8 です。入力 2,000、出力 400 のリクエストはいくらですか？', o: ['$0.0040', '$0.0032', '$0.0072', '$0.0100'], a: 2,
        why: '2,000 × $2 ÷ 1M = $0.0040、加えて 400 × $8 ÷ 1M = $0.0032 なので、リクエストあたり $0.0072。' },
      { q: '自前ホスティングは合計で月 $6,880 かかります。API がリクエストあたり $0.0072 なら、損益分岐点はどこですか？', o: ['約 95,600 リクエスト', '約 956,000 リクエスト', '約 956 万リクエスト', '存在しない'], a: 1,
        why: '$6,880 ÷ $0.0072 ≈ 月 955,556 リクエスト。それより少なければ API の方が安いです。' },
      { q: '自前ホスティングと API を比べるとき、最も忘れられがちなコストはどれですか？', o: ['エンジニアリングとオンコールの時間', 'API の入力トークンの料金', 'オフィスの電気代', 'モデル名の価格'], a: 0,
        why: 'GPU には人手が必要です: 更新、監視、障害対応。それを除くと、自前ホスティングが実際より安く見えます。' },
      { q: '量は損益分岐点よりずっと少ないのですが、顧客との契約でデータを日本国内に置くことが求められています。どうなりますか？', o: ['自前ホスティングが必ず必要になる', 'AI 機能なら契約は無視できる', 'コストで決まるので、どの API でもよい', '日本リージョンで処理できる API があるか確認し、なければコストがかかっても自前ホスティングが正当化され得る'], a: 3,
        why: 'コスト以外の要件は損益分岐の結果より優先されることがありますが、まず選択肢を確認しましょう。リージョンを選べるプロバイダーもあります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> API のリクエストあたりのコスト、自前ホスティングの月額（730 時間）、損益分岐の量を返す <code>break_even(in_tok, out_tok, p_in, p_out, gpus, price, ops)</code> を書きましょう。レッスンのケースと、より安い API（入力 1,500、出力 300、100 万あたり $1 と $4）を比べてください。',
      hint: 'リクエストあたり = in × p_in ÷ 1M + out × p_out ÷ 1M。固定費 = gpus × price × 730 + ops。損益分岐 = 固定費 ÷ リクエストあたり。',
      solution: [
        'def break_even(in_tok, out_tok, p_in, p_out, gpus, price, ops):',
        '    per = in_tok * p_in / 1e6 + out_tok * p_out / 1e6',
        '    fixed = gpus * price * 730 + ops',
        '    return round(per, 4), fixed, round(fixed / per)',
        '',
        'print(break_even(2000, 400, 2, 8, 2, 3, 2500))   # (0.0072, 6880, 955556)',
        'print(break_even(1500, 300, 1, 4, 2, 3, 2500))   # (0.0027, 6880, 2548148)',
        '# a cheaper API pushes the break-even to about 2.5M requests'
      ].join('\n'),
      lang: 'python'
    }
  },
  'capacity-plan': {
    quiz: [
      { q: '1 日の平均ではなく、最も忙しい 1 時間から GPU を計画するのはなぜですか？', o: ['平均は計算が難しいから', 'ユーザーの来方は偏っていて、SLO を守れるかはピークで決まるから', 'ピーク時は GPU が安いから', '夜は 1 日の平均が必ずゼロだから'], a: 1,
        why: '平均に合わせた台数は、ユーザーが最も多いまさにピーク時に過負荷になります。' },
      { q: '毎秒 25 件の会話が届き、それぞれ生成に 8 秒かかります。同時に処理中なのはおよそ何件ですか？', o: ['3', '33', '200', '600'], a: 2,
        why: 'リトルの法則: 毎秒 25 × 8 秒 = 平均 200 件がシステム内にあります。' },
      { q: 'GPU 1 枚は SLO 内で 16 ストリームを保てて、200 が必要です。余裕 20% なら GPU を何枚計画しますか？', o: ['13', '15', '16', '20'], a: 2,
        why: '200 ÷ 16 = 12.5 → GPU 13 枚。13 × 1.2 = 15.6 → GPU 16 枚。' },
      { q: '2 つのゾーンに 8 枚ずつ GPU があり、1 つのゾーンが故障します。計画には何と書くべきですか？', o: ['200 ストリーム中 128 が残る。サービスは遅くなるが動き続け、ビジネス側もそれに合意している', '何も書かない: ゾーン障害は起きない', 'GPU が自動で移るので 200 ストリームすべてが残る', 'ゾーンが戻るまでサービスを完全に止める必要がある'], a: 0,
        why: 'GPU 8 枚 × 16 = 128 ストリーム。ゾーン障害中もフル容量で動かすにはずっと多くの GPU が必要なので、書き残すべきビジネス上のトレードオフです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ピーク時の毎秒会話数、処理中の会話数、必要な GPU 数、計画する GPU 数を返す <code>plan(users, chats, peak_share, seconds, per_gpu, headroom)</code> を書きましょう。より大きなローンチに使ってください: ユーザー 500,000 人、各 2 回の会話、ピーク 1 時間に 12%、答えに 10 秒、GPU あたり 16 ストリーム、余裕 20%。',
      hint: 'rate = users × chats × peak_share ÷ 3600、処理中 = rate × seconds、必要 = ceil(処理中 ÷ per_gpu)、計画 = ceil(必要 × headroom)。',
      solution: [
        'import math',
        '',
        'def plan(users, chats, peak, secs, per_gpu, head=1.2):',
        '    rate = users * chats * peak / 3600',
        '    flight = rate * secs',
        '    need = math.ceil(flight / per_gpu)',
        '    return round(rate, 1), round(flight), need, math.ceil(need * head)',
        '',
        'print(plan(200_000, 3, 0.15, 8, 16))    # (25.0, 200, 13, 16)',
        'print(plan(500_000, 2, 0.12, 10, 16))   # (33.3, 333, 21, 26)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
