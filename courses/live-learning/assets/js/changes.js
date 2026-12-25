/* Live Learning: "What changed" notes for fast-moving lessons (TASKS 8.1).
 *
 * window.LL_CHANGES = { "<track>/<lessonId>": { date: "YYYY-MM-DD", en: ["html", ...], ja: ["html", ...] } }
 *
 * The player loads this file on demand and shows the note as a small expandable box under the lesson's
 * tag line; `date` also feeds the lesson's "Last updated" line. Each note carries its own Japanese, so this
 * file is skipped by the i18n extractor (scripts/build.py JS_SKIP).
 * Rules: only facts we are sure of, phrased generally ("several providers", "as of 2026"); no prices,
 * no product rankings; point readers to the current docs where details move. Re-read a note when its
 * lesson changes, and bump `date` when a note is rewritten.
 */
window.LL_CHANGES = {
  'llm/context-window': {
    date: '2026-12-25',
    en: [
      'Context windows kept growing: several current models accept hundreds of thousands of tokens, and some about a million.',
      'How well a model recalls facts deep inside a very long input still varies, so chunking, retrieval and putting the key text at the start or end are still worth doing.'
    ],
    ja: [
      'コンテキストウィンドウは拡大を続け、現在は数十万トークン、なかには約 100 万トークンを受け付けるモデルもあります。',
      'ただし、非常に長い入力の奥にある事実をどれだけ思い出せるかはモデルによって差があります。チャンク分割、検索、重要な文を先頭か末尾に置く工夫は今も有効です。'
    ]
  },
  'llm/llm-training': {
    date: '2026-12-25',
    en: [
      'Since late 2024, “reasoning” models add another stage: reinforcement learning on tasks whose answers can be checked automatically, such as maths problems and code with tests.',
      'The model learns to work through a problem before it answers. Preference tuning (RLHF, DPO) is still used alongside it.'
    ],
    ja: [
      '2024 年後半から、「推論（リーズニング）」モデルではもう 1 段階が加わりました。数学の問題やテスト付きのコードなど、答えを自動で確かめられる課題での強化学習です。',
      'モデルは答える前に問題を順に考えることを学びます。好みに合わせる調整（RLHF、DPO）も引き続き併用されます。'
    ]
  },
  'llm/mixture-of-experts': {
    date: '2026-12-25',
    en: [
      'MoE became mainstream: several widely used open-weight model families released in 2025 use it, often with many small experts and only a few active for each token.',
      'When you compare models, read both numbers: total parameters (the memory you need) and active parameters (the compute per token).'
    ],
    ja: [
      'MoE は主流になりました。2025 年に公開された広く使われているオープンウェイトのモデル群のいくつかが MoE を採用しており、小さなエキスパートを多数持ち、トークンごとに動くのはその一部だけ、という構成がよく見られます。',
      'モデルを比べるときは 2 つの数字を見ましょう。総パラメーター数（必要なメモリ）とアクティブパラメーター数（トークンあたりの計算量）です。'
    ]
  },
  'llm/structured-output': {
    date: '2026-12-25',
    en: [
      'Major model APIs now offer a strict schema mode that constrains generation, so the reply follows the JSON Schema you send. Which schema features are supported differs by provider.',
      'Keep validating anyway: a strict mode fixes the shape, not the values. A wrong date is still valid JSON.'
    ],
    ja: [
      '主要なモデル API では、生成を制約して送った JSON Schema どおりの形で返す厳密なスキーマモードが使えるようになりました。対応するスキーマの機能はプロバイダーによって異なります。',
      'それでも検証は続けましょう。厳密モードが保証するのは形であって、値の正しさではありません。間違った日付も JSON としては有効です。'
    ]
  },
  'llm/guardrails': {
    date: '2026-12-25',
    en: [
      'Prompt injection is still unsolved: the OWASP Top 10 for LLM Applications (2025 edition) lists it first.',
      'Now that agents read web pages, files and tool results, indirect injection (instructions hidden in content) is the main worry. Hard limits outside the model, like this lesson’s tool allow-list, matter most.'
    ],
    ja: [
      'プロンプトインジェクションは今も解決されていません。OWASP の LLM アプリケーション向け Top 10（2025 年版）でも 1 番目に挙げられています。',
      'エージェントが Web ページ、ファイル、ツールの結果を読むようになった今、最大の懸念は間接インジェクション（コンテンツに隠された指示）です。このレッスンのツール許可リストのような、モデルの外にある強い制限が最も重要です。'
    ]
  },
  'mcp-tooling/transports': {
    date: '2026-12-25',
    en: [
      'The 2025 revisions of the MCP specification replaced the older HTTP + SSE transport with Streamable HTTP, the one shown here.',
      'If an older server or guide uses two endpoints (one for POST messages, one for an SSE stream), that is the earlier transport. Check which specification version your SDK targets.'
    ],
    ja: [
      '2025 年の MCP 仕様の改訂で、以前の HTTP + SSE トランスポートは、ここで紹介している Streamable HTTP に置き換えられました。',
      '古いサーバーや解説が 2 つのエンドポイント（POST でメッセージを送る先と SSE ストリーム）を使っていたら、それは以前のトランスポートです。使う SDK がどの仕様バージョンに対応しているか確認しましょう。'
    ]
  },
  'mcp-tooling/auth-least-privilege': {
    date: '2026-12-25',
    en: [
      'The MCP specification added an authorization part based on OAuth 2.1 in 2025, and later revisions made it stricter: an HTTP server acts as an OAuth resource server and must check that each token was issued for it (its audience).',
      'The details have changed more than once, so read the current specification version before you build.'
    ],
    ja: [
      'MCP 仕様には 2025 年に OAuth 2.1 にもとづく認可の章が加わり、その後の改訂でより厳しくなりました。HTTP サーバーは OAuth のリソースサーバーとして振る舞い、各トークンが自分宛てに発行されたもの（audience）かを確認する必要があります。',
      '細かい点は何度か変わっているので、作り始める前に最新の仕様バージョンを読みましょう。'
    ]
  },
  'agents/computer-use': {
    date: '2026-12-25',
    en: [
      'Several AI providers now offer computer-use and browser agents, both through their APIs and inside their own apps.',
      'They are improving quickly but are still slower and less reliable than a direct API call, and the pages they read can carry prompt injection. Keep the confirm-before-risky-actions rule.'
    ],
    ja: [
      '複数の AI プロバイダーが、API 経由と自社アプリの両方で、コンピューター操作やブラウザー操作のエージェントを提供するようになりました。',
      '急速に進歩していますが、直接 API を呼ぶよりは今も遅く、確実性も劣ります。また、読み込むページにプロンプトインジェクションが含まれることもあります。「危険な操作の前に確認する」というルールは守り続けましょう。'
    ]
  },
  'ai-apis/prompt-caching': {
    date: '2026-12-25',
    en: [
      'Major model providers now offer prompt caching. Some cache repeated prefixes automatically; others need you to mark the part to cache.',
      'Discounts, minimum prompt length and cache lifetime differ by provider and change often: the 1.25× write price and 5-minute lifetime here are example terms. Check your provider’s current pricing page.'
    ],
    ja: [
      '主要なモデルプロバイダーはプロンプトキャッシュを提供しています。繰り返されるプレフィックスを自動でキャッシュするところもあれば、キャッシュする部分を指定する必要があるところもあります。',
      '割引率、最小のプロンプト長、キャッシュの有効期間はプロバイダーごとに異なり、よく変わります。ここでの書き込み 1.25 倍、有効期間 5 分は例の条件です。利用するプロバイダーの最新の料金ページを確認しましょう。'
    ]
  },
  'rag/long-context-vs-rag': {
    date: '2026-12-25',
    en: [
      'Some models now offer windows of about a million tokens, so more documents fit in one call than the 200k used in this lesson.',
      'The trade-off still holds: every token costs money and time, and recall in the middle of very long prompts varies. Retrieval combined with a large window and prompt caching is a common design.'
    ],
    ja: [
      '約 100 万トークンのウィンドウを持つモデルも登場し、このレッスンの 200k よりも多くの文書を 1 回の呼び出しに入れられるようになりました。',
      'それでもトレードオフは変わりません。トークンはすべてお金と時間がかかり、非常に長いプロンプトの中ほどの想起には差があります。検索と大きなウィンドウ、プロンプトキャッシュを組み合わせる設計がよく使われます。'
    ]
  },
  'prompt-engineering/step-by-step-reasoning': {
    date: '2026-12-25',
    en: [
      'Many current models are “reasoning” models: they think before answering on their own, and APIs often let you set how much (a reasoning effort or thinking budget). Those thinking tokens are usually billed.',
      'With these models a bare “think step by step” adds little. Giving your business rules in order, as this lesson does, still helps.'
    ],
    ja: [
      '現在のモデルの多くは「推論（リーズニング）」モデルで、指示しなくても答える前に考えます。API では考える量（推論の強さや思考の予算）を設定できることが多く、その思考トークンにも通常は料金がかかります。',
      'こうしたモデルでは、ただ「ステップごとに考えて」と書いても効果はわずかです。このレッスンのように業務ルールを順番どおりに渡すことは、今も役に立ちます。'
    ]
  },
  'coding-ai/project-instructions': {
    date: '2026-12-25',
    en: [
      'Most coding agents now read a project instruction file, but the file name differs by tool. In 2025 a shared, tool-neutral name, AGENTS.md, was proposed and several tools read it.',
      'If your team uses more than one tool, keep one source of rules and point the other files to it, so the rules never drift apart.'
    ],
    ja: [
      'ほとんどのコーディングエージェントがプロジェクトの指示ファイルを読むようになりましたが、ファイル名はツールごとに違います。2025 年には、特定のツールに依存しない共通の名前 AGENTS.md が提案され、いくつかのツールが読み込むようになりました。',
      'チームで複数のツールを使うなら、ルールの元は 1 つにまとめ、ほかのファイルからはそれを参照させましょう。ルールが食い違わずに済みます。'
    ]
  },
  'ai-safety/capability-evals': {
    date: '2026-12-25',
    en: [
      'Leading AI developers now publish frontier safety policies built on this if-then idea, with capability thresholds that trigger stronger safeguards.',
      'In the EU, the General-Purpose AI Code of Practice (published in July 2025) asks providers of the most capable models to assess and reduce systemic risks, including through model evaluations.'
    ],
    ja: [
      '主要な AI 開発企業は、この「もし〜なら〜する」という考え方にもとづくフロンティア安全方針を公開しており、能力のしきい値を超えると、より強い安全対策が求められます。',
      'EU では、汎用 AI の行動規範（2025 年 7 月公表）が、最も高性能なモデルの提供者に対し、モデル評価などを通じてシステミックリスクを評価し低減することを求めています。'
    ]
  }
};
