/* Transformers & LLMs: "Explain it again, simpler" (TASKS 8.2 pilot).
 *
 * window.LL_SIMPLER = { lessonId: { en: ["html", ...], ja: ["html", ...] } }
 * Shown under the player behind the "Explain it again, simpler" toggle. Plain words, one everyday picture
 * per lesson, no new facts. Each entry carries its own Japanese, so this file is skipped by the i18n
 * extractor (scripts/build.py JS_SKIP) and loaded with a plain <script> tag in index.html.
 */
window.LL_SIMPLER = {
  'tokenization': {
    en: [
      'A computer cannot read letters the way we do, so text is first cut into small pieces called <b>tokens</b>, and every piece gets a number.',
      'Common words are often one piece. Rare or long words are cut into several smaller pieces, like building a new word from LEGO bricks you already have.',
      'The model only ever sees these numbers. That is why prices and limits are counted in tokens, not in words.'
    ],
    ja: [
      'コンピューターは人間のように文字を読めないので、まず文章を<b>トークン</b>という小さなかけらに切り分け、それぞれに番号を付けます。',
      'よく使う単語は 1 つのかけらになることが多く、珍しい単語や長い単語は、手持ちのブロックを組み合わせて新しい形を作るように、いくつかの小さなかけらに分かれます。',
      'モデルが見ているのはこの番号だけです。だから料金や上限は、単語数ではなくトークン数で数えられます。'
    ]
  },
  'positional-encoding': {
    en: [
      'Attention looks at all the words at once, like a pile of cards on a table. On its own it cannot tell which card came first.',
      'So each position gets its own small pattern, a kind of seat number, which is added to the word. Now “dog bites man” and “man bites dog” look different to the model.'
    ],
    ja: [
      'アテンションはすべての単語を一度に見ます。机の上に広げたカードの山のようなもので、それだけではどのカードが先だったのか分かりません。',
      'そこで、位置ごとに座席番号のような小さなパターンを用意し、単語に足し込みます。これで「犬が人をかむ」と「人が犬をかむ」が、モデルにとって別のものに見えるようになります。'
    ]
  },
  'multi-head-attention': {
    en: [
      'Attention lets each word ask: “Which other words in this sentence matter to me?” and borrow meaning from them.',
      'Multi-head attention runs several of these at the same time, like a team of readers: one looks for who did what, another for which word “it” points to, another for nearby words. Their notes are then joined together.'
    ],
    ja: [
      'アテンションは、各単語が「この文の中で自分に関係するのはどの単語？」と問いかけ、その単語から意味を借りてくる仕組みです。',
      'マルチヘッドアテンションは、これを同時にいくつも走らせます。読み手のチームのように、ある人は「誰が何をしたか」を、別の人は「それ」が何を指すかを、また別の人は近くの単語を見ます。最後にみんなのメモをまとめます。'
    ]
  },
  'transformer-block': {
    en: [
      'A transformer block does two jobs in turn: first the words talk to each other (attention), then each word thinks on its own for a moment (a small neural network).',
      'Around each job there is a shortcut that keeps the original information, so nothing important is lost. Stack dozens of these blocks and you get a model like GPT.'
    ],
    ja: [
      'Transformer ブロックは 2 つの仕事を順番に行います。まず単語どうしが話し合い（アテンション）、次に各単語が少しだけ一人で考えます（小さなニューラルネットワーク）。',
      'それぞれの仕事には元の情報をそのまま通す近道が付いていて、大事な情報が失われません。このブロックを何十段も積み重ねると、GPT のようなモデルになります。'
    ]
  },
  'next-token': {
    en: [
      'An LLM does one tiny thing: it guesses the <b>next token</b>. Then it adds that token to the text and guesses again.',
      'It is like the word suggestions on a phone keyboard, pressed again and again very fast. Long answers are just many small guesses in a row.'
    ],
    ja: [
      'LLM がしていることは、とても小さなことです。<b>次のトークン</b>を予想し、それを文章に付け足して、また予想します。',
      'スマートフォンのキーボードに出る単語の候補を、ものすごい速さで何度も選び続けるようなものです。長い答えも、小さな予想の積み重ねにすぎません。'
    ]
  },
  'sampling': {
    en: [
      'For the next token, the model gives a list of candidates with a chance for each. <b>Sampling</b> is how we pick one.',
      'Temperature is like a boldness dial: low means “almost always take the favourite” (steady and repeatable), high means “sometimes try a surprising one” (more creative, more mistakes). Top-k and top-p simply cross out the unlikely candidates first.'
    ],
    ja: [
      'モデルは次のトークンの候補を、それぞれの確率付きで一覧にします。そこから 1 つを選ぶ方法が<b>サンプリング</b>です。',
      '温度は大胆さのダイヤルのようなものです。低いと「ほぼいつも一番人気を選ぶ」（安定していて同じ結果になりやすい）、高いと「ときどき意外なものを選ぶ」（創造的だが間違いも増える）。top-k と top-p は、ありそうにない候補を先に消しておくだけです。'
    ]
  },
  'llm-training': {
    en: [
      'Training happens in three steps. First the model reads a huge amount of text and learns to guess the next word: it learns the language.',
      'Then it studies example questions with good answers, so it learns to be helpful. Finally people compare pairs of answers, and the model is nudged towards the kind they prefer.',
      'All three steps only adjust the model’s numbers (its weights). How it writes, one token at a time, stays the same.'
    ],
    ja: [
      '学習は 3 段階です。まず、大量の文章を読んで次の単語を当てる練習をします。これで言葉そのものを覚えます。',
      '次に、質問と良い答えの例で勉強し、役に立つ答え方を覚えます。最後に、人が 2 つの答えを比べ、好まれたほうに近づくようモデルを少しずつ調整します。',
      'どの段階でも変わるのはモデルの数値（重み）だけです。トークンを 1 つずつ書いていくという書き方は変わりません。'
    ]
  },
  'rag': {
    en: [
      'An LLM answers from memory, and memory can be old or wrong. <b>RAG</b> is an open-book test: first look up the right pages, then answer using them.',
      'The system finds the most relevant snippets from your own documents, puts them into the prompt, and asks the model to answer from them and say where each fact came from.'
    ],
    ja: [
      'LLM は記憶から答えますが、記憶は古かったり間違っていたりします。<b>RAG</b> は「教科書持ち込み可のテスト」です。まず該当するページを探し、それを見ながら答えます。',
      'システムが自分たちの文書から関係の深い部分を探してプロンプトに入れ、モデルにはそれをもとに答え、どの事実がどこから来たかを示すよう頼みます。'
    ]
  },
  'ai-agents': {
    en: [
      'A plain chatbot can only talk. An <b>agent</b> can also use tools: look up an order, check the weather, run a search.',
      'It works in a loop, like a person at a desk: think about the goal, ask for a tool, read the result, then decide the next step, until the job is done. Your code runs the tools and decides which ones are allowed.'
    ],
    ja: [
      '普通のチャットボットは話すことしかできません。<b>エージェント</b>は道具も使えます。注文を調べる、天気を確認する、検索する、といったことです。',
      '机に向かう人のように、ループで動きます。目標を考え、道具を頼み、結果を読み、次の一手を決める。これを仕事が終わるまで繰り返します。道具を実際に動かし、どの道具を許可するか決めるのはあなたのコードです。'
    ]
  },
  'embeddings-search': {
    en: [
      'An <b>embedding</b> turns a piece of text into a list of numbers, like coordinates on a map of meaning. Texts that mean similar things land close together, even if they use different words.',
      'To search, we turn the question into coordinates too and pick the stored texts that sit nearest to it. That is how “refund” can find a page that only says “money back”.'
    ],
    ja: [
      '<b>埋め込み</b>は、文章を数字の並びに変えます。意味の地図の上の座標のようなものです。言葉が違っても、意味が似ている文章どうしは近くに置かれます。',
      '検索では、質問も座標に変え、その近くにある保存済みの文章を選びます。だから「返金」で検索しても、「お金を返す」としか書いていないページが見つかるのです。'
    ]
  },
  'context-window': {
    en: [
      'A model can only look at a limited amount of text at once, like a desk that holds only so many pages. This limit is the <b>context window</b>.',
      'If a document is too long, we cut it into overlapping pieces (chunks) and hand the model only the pieces that answer the question. Even with a big desk, the model notices the first and last pages best, so put the most useful text there.'
    ],
    ja: [
      'モデルが一度に見られる文章の量には限りがあります。置ける紙の枚数が決まっている机のようなもので、この上限が<b>コンテキストウィンドウ</b>です。',
      '文書が長すぎるときは、少しずつ重ねながら小さく切り分け（チャンク）、質問に答えるのに必要な部分だけをモデルに渡します。机が大きくても、モデルは最初と最後のページに一番よく気づくので、役立つ文章はそこに置きましょう。'
    ]
  },
  'kv-cache': {
    en: [
      'When the model writes, each new token has to look back at all the earlier ones. Recomputing everything from scratch every time would be slow.',
      'The <b>KV cache</b> is a notebook: the model keeps the work it already did for earlier tokens, so each new token only does its own small part. Faster answers, but the notebook uses memory that grows with the length of the text.'
    ],
    ja: [
      'モデルが文章を書くとき、新しいトークンは毎回それまでのトークンすべてを振り返る必要があります。毎回最初から計算し直していたら遅すぎます。',
      '<b>KV キャッシュ</b>はノートのようなものです。前のトークンですでに済ませた計算を残しておくので、新しいトークンは自分の分だけを計算すれば済みます。答えは速くなりますが、ノートは文章が長くなるほどメモリを使います。'
    ]
  },
  'llm-eval': {
    en: [
      'Changing a prompt or a model can fix one answer and quietly break another. An <b>eval set</b> is a fixed list of real questions with known good answers, like a practice exam.',
      'Before every change, run the whole exam and score each answer, by an exact check or by another model acting as judge. If any score drops, do not ship the change yet.'
    ],
    ja: [
      'プロンプトやモデルを変えると、ある答えは直っても、別の答えがこっそり悪くなることがあります。<b>評価セット</b>は、正解の分かっている実際の質問を集めた固定のリストで、模擬試験のようなものです。',
      '変更のたびに試験を全部受けさせ、答えを 1 つずつ採点します。採点は完全一致のチェックか、審査役の別のモデルが行います。どれか 1 つでも点が下がったら、その変更はまだ出しません。'
    ]
  },
  'lora': {
    en: [
      'Retraining a whole large model is very expensive. <b>LoRA</b> leaves the big model frozen and trains only a small add-on next to it.',
      'Think of sticky notes on a printed textbook: the book stays the same, and the notes change how you read it. The notes are tiny, so they are cheap to train, store and swap.'
    ],
    ja: [
      '大きなモデル全体を学習し直すのは、とてもお金がかかります。<b>LoRA</b> は大きなモデルを凍結したままにして、その横に付けた小さな追加部分だけを学習します。',
      '印刷された教科書に貼る付箋のようなものです。本そのものは変わらず、付箋が読み方を変えます。付箋は小さいので、学習も保存も差し替えも安く済みます。'
    ]
  },
  'mixture-of-experts': {
    en: [
      'A <b>mixture of experts</b> is like a big hospital with many specialists. A receptionist (the router) sends each patient (each token) to just two of them.',
      'The hospital as a whole knows a lot, but each visit only costs the time of two doctors. That is how a very large model can stay fairly cheap to run.'
    ],
    ja: [
      '<b>Mixture of Experts</b> は、専門医がたくさんいる大病院のようなものです。受付（ルーター）が患者（トークン）一人ひとりを、そのうち 2 人の医師にだけ案内します。',
      '病院全体としては多くを知っていますが、1 回の診察にかかるのは医師 2 人分の時間だけです。だから非常に大きなモデルでも、動かすコストをかなり抑えられます。'
    ]
  },
  'prompt-patterns': {
    en: [
      'The same model gives better answers when you brief it like a new colleague: say who it is (a role), show a couple of examples, ask it to work step by step, and say exactly what shape the answer should have.',
      'None of these change the model. They just remove the guesswork.'
    ],
    ja: [
      '同じモデルでも、新しく来た同僚に説明するように頼むと答えが良くなります。役割を伝え、例をいくつか見せ、順を追って考えるよう頼み、答えの形をはっきり指定します。',
      'どれもモデル自体は変えません。推測しなければならない部分を減らしているだけです。'
    ]
  },
  'quantization': {
    en: [
      'A model is mostly a huge list of numbers. <b>Quantization</b> stores each number with fewer digits, like rounding prices to the nearest yen instead of keeping every decimal.',
      'The model becomes two to four times smaller and faster to load, and the answers change only a little. That is how big models fit on a laptop or a cheaper GPU.'
    ],
    ja: [
      'モデルの中身は、ほとんどが膨大な数字のリストです。<b>量子化</b>は、それぞれの数字を少ない桁数で保存します。値段の小数点以下を全部残さず、1 円単位に丸めるようなものです。',
      'モデルは 2〜4 分の 1 の大きさになって読み込みも速くなり、答えはほんの少ししか変わりません。こうして大きなモデルがノートパソコンや安い GPU に収まるのです。'
    ]
  },
  'rag-system': {
    en: [
      'A real RAG system has two halves. Offline, like a librarian, it reads your documents, cuts them into pieces and files them. Online, when a question arrives, it fetches the best pieces and lets the model answer from them.',
      'A third part keeps it honest: a test set that tells you whether a bad answer came from finding the wrong pieces or from the model using them badly, so you know which half to fix.'
    ],
    ja: [
      '実際の RAG システムは 2 つの部分からできています。オフラインでは司書のように、文書を読み、小さく切り分けて整理します。オンラインでは、質問が来たら一番良い部分を取り出し、それをもとにモデルに答えさせます。',
      'さらに 3 つ目の部分が品質を保ちます。テストセットです。悪い答えの原因が、探した部分が間違っていたからか、モデルの使い方が悪かったからかが分かるので、どちらを直せばよいかが分かります。'
    ]
  },
  'rlhf-dpo': {
    en: [
      'To teach a model good manners, people look at two answers to the same question and say which one is better.',
      '<b>RLHF</b> first trains a separate “judge” model on those choices, then trains the main model to please the judge. <b>DPO</b> skips the judge and learns straight from the pairs: simpler, and often just as good.'
    ],
    ja: [
      'モデルに良いふるまいを教えるために、人が同じ質問への 2 つの答えを見比べ、どちらが良いかを選びます。',
      '<b>RLHF</b> は、まずその選択から別の「審査員」モデルを学習させ、次にメインのモデルを審査員に喜ばれるよう学習させます。<b>DPO</b> は審査員を省き、答えのペアから直接学びます。仕組みが簡単で、多くの場合同じくらい効果があります。'
    ]
  },
  'speculative-decoding': {
    en: [
      'The big model is accurate but slow; a small model is fast but makes more mistakes. In <b>speculative decoding</b> the small model quickly writes a few words ahead, and the big model checks them all in one go.',
      'Like a junior drafting and a senior reviewing: every word the senior agrees with is kept, the first wrong one is replaced. The final text is the same as the big model alone would write, just faster.'
    ],
    ja: [
      '大きなモデルは正確ですが遅く、小さなモデルは速いけれど間違いが多めです。<b>投機的デコーディング</b>では、小さなモデルが先に数語を素早く書き、大きなモデルがそれをまとめて一度に確認します。',
      '新人が下書きし、先輩が見直すようなものです。先輩が同意した語はそのまま残し、最初に違った語だけを差し替えます。出来上がる文章は大きなモデルだけで書いた場合と同じで、ただ速くなります。'
    ]
  },
  'structured-output': {
    en: [
      'Programs need answers in an exact shape, not friendly prose. So we give the model a form to fill in (a <b>schema</b>): these fields, these types.',
      'Then we check the filled-in form. If a field is wrong, for example “four” instead of 4, we send the exact error back and let the model fix it, a few times at most. Only a form that passes goes into the program.'
    ],
    ja: [
      'プログラムに必要なのは、親しみやすい文章ではなく、決まった形の答えです。そこでモデルに記入用紙（<b>スキーマ</b>）を渡します。この項目に、この型で、というものです。',
      '次に、記入された用紙を確認します。たとえば 4 ではなく「four」のように項目が間違っていたら、そのエラーをそのまま返して、数回までモデルに直させます。確認を通った用紙だけをプログラムに渡します。'
    ]
  },
  'guardrails': {
    en: [
      'Anything the model reads, including emails, web pages and tool results, may contain sneaky instructions written by someone else. That trick is <b>prompt injection</b>.',
      'So we add checkpoints like airport security: a filter on what goes in, a fixed list of tools the model is allowed to use, and a check on what comes out. No single check is perfect, but together they stop most problems.'
    ],
    ja: [
      'モデルが読むものすべて、つまりメール、Web ページ、ツールの結果などには、他人が書いたこっそりした指示が含まれているかもしれません。この手口が<b>プロンプトインジェクション</b>です。',
      'そこで空港の保安検査のように検問所を設けます。入ってくるもののフィルター、モデルが使ってよいツールの決まったリスト、そして出ていくもののチェックです。1 つで完璧なチェックはありませんが、組み合わせればほとんどの問題を止められます。'
    ]
  },
  'cost-latency': {
    en: [
      'You pay for every token you send and every token you get back, and you wait for each one too. So the biggest savings come from sending fewer tokens and repeating less work.',
      'Three levers do most of it: <b>caching</b> (reuse a prompt start you send every time), <b>routing</b> (send easy questions to a smaller, cheaper model) and <b>streaming</b> (show the answer as it is written, so it feels faster).'
    ],
    ja: [
      '送るトークンにも、返ってくるトークンにも料金がかかり、1 つずつ待ち時間も生まれます。だから一番の節約は、送るトークンを減らし、同じ仕事を繰り返さないことです。',
      '効果が大きいのは 3 つです。<b>キャッシュ</b>（毎回送るプロンプトの冒頭を使い回す）、<b>ルーティング</b>（簡単な質問は小さく安いモデルへ）、<b>ストリーミング</b>（書かれた端から答えを表示して、速く感じさせる）。'
    ]
  }
};
