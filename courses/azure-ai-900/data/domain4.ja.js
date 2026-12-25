/* Domain 4 of AI-900: natural language processing workloads on Azure. Our own writing throughout. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  id: "d4",
  number: 4,
  title: "Azure の自然言語処理（NLP）ワークロードの特徴を説明する",
  weight: 19,
  summary: "このドメインでは、日常的な NLP のタスクを扱います。キーフレーズ抽出、エンティティ認識、感情分析、言語モデリング、音声認識と音声合成、翻訳です。続いて、それらを Azure AI Language、Azure AI Speech、Azure AI Translator に対応付けます。ほとんどの問題は、テキストや音声に関するニーズを示し、どの機能やサービスがそれを満たすかを問います。",
  objectives: [
    "キーフレーズ抽出、エンティティ認識、感情分析をビジネス上のニーズに対応させます。",
    "言語モデリング、会話型アプリの意図とエンティティ、質問応答を説明します。",
    "音声認識、音声合成、翻訳を説明します。",
    "Azure AI Language の機能を説明します。",
    "Azure AI Speech と Azure AI Translator の機能を説明します。"
  ],
  tasks: [
    {
      id: "4.1",
      title: "一般的な NLP ワークロードのシナリオの特徴を特定する",
      lessons: [
        {
          id: "4.1.1",
          skill: "Identify features and uses for key phrase extraction, entity recognition and sentiment analysis.",
          title: "キーフレーズ、エンティティ、感情",
          minutes: 12,
          content: [
            { type: "p", text: "NLP の問題の多くは、レビュー、メール、チケット、記事など、**すでに存在するテキストの分析**に関するものです。3 つの代表的なタスクが、同じテキストから異なる種類の意味を引き出します。" },
            { type: "table", headers: ["タスク", "返すもの", "「大阪のホテルのスタッフは素晴らしかったが、チェックアウトに 40 分かかった。」での例"], rows: [
              ["キーフレーズ抽出", "主な話題", "「大阪のホテルのスタッフ」「チェックアウト」"],
              ["エンティティ認識（NER）", "人物、場所、組織、日付、数量などのカテゴリが付いた固有のもの", "大阪（場所）、40 分（数量・期間）"],
              ["感情分析", "肯定的、否定的、中立、混在のいずれかと、その確信度スコア", "混在：スタッフについては肯定的、チェックアウトについては否定的"]
            ] },
            { type: "h", text: "関連するテキスト分析の機能" },
            { type: "ul", items: [
              "**オピニオンマイニング**は、「スタッフ」（肯定的）や「チェックアウト」（否定的）のように、感情を特定の側面に結び付けます。",
              "**PII 検出**は、電話番号やメールアドレスなどの個人情報を見つけ、マスクできるようにします。",
              "**言語検出**は、テキストがどの言語で書かれているかを判定します。",
              "**エンティティリンク**は、エンティティを参照先の項目に結び付け、惑星の「Mercury（水星）」と元素の Mercury（水銀）を混同しないようにします。"
            ] },
            { type: "callout", kind: "exam-tip", title: "試験のヒント", text: "「主な話題」や「論点」＝キーフレーズ。「人物、場所、日付、組織」＝エンティティ。「顧客がどう感じているか」＝感情。" },
            { type: "scenario", situation: "あるコールセンターは、チャットの記録を学習用に保存する前に、記録をスキャンして顧客のカード番号や電話番号を削除したいと考えています。", question: "どの機能を使うべきですか？", answer: "個人情報を見つけ、伏せ字にしたテキストを返せる PII 検出です。キーフレーズ抽出は主な話題を見つけるもので、すべての電話番号を確実に捉えられるわけではありません。" }
          ],
          keyTerms: [
            { term: "キーフレーズ抽出", def: "テキスト中の主な話題を見つけること。" },
            { term: "固有表現認識（NER）", def: "テキスト中の固有のものを見つけ、人物、場所、日付などに分類すること。" },
            { term: "感情分析", def: "テキストが肯定的、否定的、中立、混在のどの意見を表しているかを判定すること。" },
            { term: "PII 検出", def: "テキスト中の個人を特定できる情報を見つけ、保護したり削除したりできるようにすること。" }
          ],
          examTips: [
            "感情分析は、ドキュメント単位と文単位で、確信度スコア付きのラベルを返します。",
            "オピニオンマイニングは、製品やサービスの特定の側面に感情を結び付けます。",
            "個人情報のマスクは、一般的なエンティティ認識ではなく PII 検出を指します。"
          ],
          sources: [
            { title: "Azure AI Language とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/overview" }
          ]
        },
        {
          id: "4.1.2",
          skill: "Identify features and uses for language modeling, including conversational language understanding and question answering.",
          title: "言語モデリングと会話型アプリ",
          minutes: 12,
          content: [
            { type: "p", text: "**言語モデル**は、単語同士の関係を学習し、テキストを理解したり予測したりします。AI-900 ではこの考え方が 2 つの形で登場します。会話型アプリでユーザーが**何を望んでいるか**を理解するようモデルを学習させることと、生成 AI の背後にある大規模言語モデル（ドメイン 5）です。" },
            { type: "h", text: "会話型言語理解" },
            { type: "table", headers: ["用語", "意味", "例"], rows: [
              ["発話", "ユーザーが話したり入力したりする内容", "「金曜日に 4 人で席を予約して」"],
              ["意図", "発話の背後にある目的", "BookTable"],
              ["エンティティ", "意図に基づいて行動するために必要な詳細", "4（人数）、金曜日（日付）"]
            ] },
            { type: "p", text: "このようなモデルは、意図ごとに発話の例を与え、その中のエンティティにラベルを付けて学習させます。するとアプリは新しい発話について意図とエンティティを予測し、たとえば予約システムを呼び出すなどの行動を取ります。" },
            { type: "ul", items: [
              "**質問応答**は、FAQ ページなどの質問と回答のペアからなるナレッジベースから答えを返し、ボットがよくある質問に答えられるようにします。",
              "**要約**は、長い文書や会話を要点にまとめます。",
              "会話型アプリでは、多くの場合、理解（ユーザーは何を望んでいるか）と質問応答（答えは何か）を組み合わせます。"
            ] },
            { type: "callout", kind: "tip", title: "意図とエンティティの違い", text: "意図は依頼の**動詞**（何をするか）で、エンティティは**詳細**（誰が、何を、いつ、いくつ）です。" },
            { type: "scenario", situation: "あるスマートホームアプリは、「キッチンの照明を消して」「暖房を 21 度に設定して」といったコマンドに反応しなければなりません。", question: "モデルは各コマンドで何を特定すべきですか？", answer: "意図（TurnOff、SetTemperature）とエンティティ（キッチンの照明、暖房、21 度）です。感情分析ではユーザーがどう感じているかしか分からず、アプリが何をすべきかは分かりません。" }
          ],
          keyTerms: [
            { term: "言語モデル", def: "言語のパターンを学習し、テキストを理解または生成するモデル。" },
            { term: "発話", def: "ユーザーがアプリに対して話したり入力したりするフレーズ。" },
            { term: "意図", def: "発話が表す目的や狙い。" },
            { term: "エンティティ（会話型アプリにおける）", def: "日付や場所など、アプリが必要とする発話中の具体的な詳細。" },
            { term: "質問応答", def: "質問と回答のペアからなるナレッジベースから、最適な答えを返すこと。" }
          ],
          examTips: [
            "実行すべきコマンド＝会話型言語理解（意図とエンティティ）。",
            "既存のコンテンツから FAQ に答える＝質問応答。",
            "「None」は、アプリが行動すべきでない発話のための便利な意図です。"
          ],
          sources: [
            { title: "会話型言語理解とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/conversational-language-understanding/overview" },
            { title: "質問応答とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/question-answering/overview" }
          ]
        },
        {
          id: "4.1.3",
          skill: "Identify features and uses for speech recognition and synthesis, and for translation.",
          title: "音声認識、音声合成、翻訳",
          minutes: 11,
          content: [
            { type: "p", text: "音声 AI は 2 つの方向で働きます。**音声認識**（音声テキスト変換）は話し言葉の音声をテキストに変えます。**音声合成**（テキスト読み上げ）はテキストを自然な話し声に変えます。**翻訳**はテキストや音声をある言語から別の言語に変換します。" },
            { type: "table", headers: ["機能", "入力 → 出力", "例"], rows: [
              ["音声認識", "音声 → テキスト", "ウェビナーのライブ字幕、医師のメモの文字起こし"],
              ["音声合成", "テキスト → 音声", "バス停の読み上げ、バーチャルアシスタントの声"],
              ["テキスト翻訳", "言語 A のテキスト → 言語 B のテキスト", "商品説明の翻訳"],
              ["音声翻訳", "言語 A の音声 → 言語 B のテキストまたは音声", "ホテルのフロントでのリアルタイム通訳付きの会話"]
            ] },
            { type: "h", text: "品質に影響する要素" },
            { type: "ul", items: [
              "背景ノイズ、なまり、専門用語は認識に影響します。自社の音声や用語で学習させたカスタムモデルが役立ちます。",
              "合成音声は、言語、話し方、声の性別が異なります。ニューラル音声が最も自然に聞こえます。",
              "翻訳は直訳にすることも、カスタム学習で分野の専門用語に合わせることもできます。"
            ] },
            { type: "callout", kind: "exam-tip", title: "試験のヒント", text: "字幕や文字起こし＝音声認識。テキストの読み上げ＝音声合成。混同しないようにしましょう。変換の方向こそが問題の核心です。" },
            { type: "scenario", situation: "ある鉄道会社は、スタッフが入力したアナウンスを、すべてのホームで自然な声で流したいと考えています。", question: "どの機能が必要ですか？", answer: "音声合成（テキスト読み上げ）です。音声認識はその逆で、話し言葉をテキストに変えます。" }
          ],
          keyTerms: [
            { term: "音声認識", def: "話し言葉の音声をテキストに変換すること（音声テキスト変換）。" },
            { term: "音声合成", def: "テキストを話し言葉の音声に変換すること（テキスト読み上げ）。" },
            { term: "音声翻訳", def: "ある言語の音声を認識し、別の言語のテキストまたは音声で出力すること。" },
            { term: "ニューラル音声", def: "ディープラーニングで作られた、人の話し声に近い合成音声。" }
          ],
          examTips: [
            "方向に注意しましょう。音声からテキストは認識、テキストから音声は合成です。",
            "多言語でのリアルタイムの会話は音声翻訳を指します。",
            "カスタムモデルは、専門用語や騒がしい環境で役立ちます。"
          ],
          sources: [
            { title: "Speech サービスとは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview" }
          ]
        }
      ]
    },
    {
      id: "4.2",
      title: "NLP ワークロード向けの Azure ツールとサービスを特定する",
      lessons: [
        {
          id: "4.2.1",
          skill: "Describe capabilities of the Azure AI Language service.",
          title: "Azure AI Language の機能",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure AI Language** は、Azure のテキスト理解の機能を 1 つのサービスにまとめたものです。すぐに使える**事前構築済み**の機能と、独自の例で学習させる**カスタマイズ可能**な機能があります。" },
            { type: "table", headers: ["事前構築済みの機能", "カスタマイズ可能な機能"], rows: [
              ["感情分析とオピニオンマイニング", "会話型言語理解（CLU）：独自の意図とエンティティ"],
              ["キーフレーズ抽出", "カスタム質問応答：独自のナレッジベース"],
              ["固有表現認識とエンティティリンク", "カスタムテキスト分類：独自の文書カテゴリ"],
              ["PII 検出", "カスタム固有表現認識：独自のエンティティの種類"],
              ["言語検出と要約", ""]
            ] },
            { type: "h", text: "今も目にする可能性のある旧名称" },
            { type: "ul", items: [
              "**Language Understanding（LUIS）**は廃止されました。その役割は Azure AI Language の**会話型言語理解**が担っています。",
              "**QnA Maker** は廃止されました。その役割は Azure AI Language の**カスタム質問応答**が担っています。",
              "Text Analytics の機能は現在 Azure AI Language の一部です。"
            ] },
            { type: "callout", kind: "tip", title: "ボット", text: "理解の部分は Azure AI Language が担います。ウェブチャットや Microsoft Teams などのチャネルでボットを提供するには、一般的に **Azure AI Bot Service** と組み合わせます。" },
            { type: "scenario", situation: "あるソフトウェア会社は、サポートボットが既存の FAQ ページや製品マニュアルを使ってよくある質問に答えられるようにしたいと考えています。", question: "どの Azure AI Language の機能が適していますか？", answer: "既存の FAQ コンテンツからナレッジベースを構築し、最適な答えを返すカスタム質問応答です。会話型言語理解は行動のための意図を検出するもので、答えを保持しません。" }
          ],
          keyTerms: [
            { term: "Azure AI Language", def: "テキストを理解・分析するための Azure AI サービスで、事前構築済みの機能とカスタムの機能があります。" },
            { term: "会話型言語理解（CLU）", def: "ユーザーの発話から意図とエンティティを予測する Azure AI Language の機能で、LUIS の後継です。" },
            { term: "カスタム質問応答", def: "自分で構築したナレッジベースから質問に答える Azure AI Language の機能で、QnA Maker の後継です。" },
            { term: "カスタムテキスト分類", def: "文書を独自のカテゴリに仕分けるようモデルを学習させること。" }
          ],
          examTips: [
            "感情、キーフレーズ、エンティティ、PII、言語検出、要約は、すべて Azure AI Language です。",
            "CLU は LUIS に、カスタム質問応答は QnA Maker に取って代わりました。",
            "文書を独自のカテゴリに仕分ける＝カスタムテキスト分類。"
          ],
          sources: [
            { title: "Azure AI Language とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/language-service/overview" }
          ]
        },
        {
          id: "4.2.2",
          skill: "Describe capabilities of the Azure AI Speech service and of Azure AI Translator.",
          title: "Azure AI Speech と Azure AI Translator",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure AI Speech** は話し言葉を、**Azure AI Translator** はテキストの翻訳を扱います。どちらが何をするかを知っていれば、確実に得点できます。" },
            { type: "table", headers: ["サービス", "機能", "用途"], rows: [
              ["Azure AI Speech", "音声テキスト変換", "リアルタイム字幕、通話の文字起こし、録音のバッチ文字起こし"],
              ["Azure AI Speech", "テキスト読み上げ", "自然なニューラル音声、適切な承認のもとでのカスタム音声"],
              ["Azure AI Speech", "音声翻訳", "話し言葉の音声を他の言語のテキストまたは音声に翻訳する"],
              ["Azure AI Speech", "話者認識", "声から話している人を照合または識別する"],
              ["Azure AI Translator", "テキスト翻訳", "多くの言語間でテキストをリアルタイムに翻訳する"],
              ["Azure AI Translator", "ドキュメント翻訳", "書式を保ったまま文書全体を翻訳する"],
              ["Azure AI Translator", "カスタム翻訳", "業界の専門用語に合わせて翻訳を学習させる"]
            ] },
            { type: "h", text: "選び方" },
            { type: "ul", items: [
              "**入力または出力が音声**なら、音声翻訳も含めて答えは Azure AI Speech です。",
              "両方が**テキスト**なら、答えは Azure AI Translator です。",
              "音声合成マークアップ言語（SSML）を使うと、テキスト読み上げの発音、間、話し方を細かく調整できます。"
            ] },
            { type: "callout", kind: "warning", title: "ひっかけ", text: "**話し言葉**の会話の翻訳は、どちらも翻訳を行うとはいえ、Azure AI Translator ではなく Azure AI Speech（音声翻訳）です。" },
            { type: "scenario", situation: "ある法律事務所は、300 件の Word 形式の契約書を、レイアウト、見出し、表を保ったままスペイン語に翻訳しなければなりません。", question: "どのサービスと機能ですか？", answer: "書式を保ったままファイル全体を翻訳する、Azure AI Translator のドキュメント翻訳です。Azure AI Speech は音声向けなので適しません。" }
          ],
          keyTerms: [
            { term: "Azure AI Speech", def: "音声テキスト変換、テキスト読み上げ、音声翻訳、話者認識のための Azure AI サービス。" },
            { term: "Azure AI Translator", def: "テキストや文書を言語間で翻訳するための Azure AI サービス。" },
            { term: "ドキュメント翻訳", def: "構造と書式を保ったまま文書全体を翻訳すること。" },
            { term: "SSML", def: "音声合成マークアップ言語。テキスト読み上げの聞こえ方を制御するために使います。" }
          ],
          examTips: [
            "シナリオのどこかに音声があれば＝Azure AI Speech。",
            "テキストを入力して別の言語のテキストを出力＝Azure AI Translator。",
            "翻訳での業界の専門用語＝カスタム翻訳。"
          ],
          sources: [
            { title: "Speech サービスとは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/overview" },
            { title: "Azure AI Translator とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/translator/translator-overview" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d4-q1", skill: "4.1.1", type: "single", difficulty: "easy",
      question: "あるレストランチェーンは、オンラインレビューが肯定的か否定的かを知りたいと考えています。どの NLP タスクが適していますか？",
      options: ["キーフレーズ抽出", "エンティティ認識", "音声合成", "感情分析"],
      answer: [3],
      explanation: "感情分析は、テキストが肯定的、否定的、中立、混在のどれかを判定します。キーフレーズ抽出は人々が言及する話題を挙げますが、それについてどう感じているかは示しません。" },
    { id: "d4-q2", skill: "4.1.1", type: "single", difficulty: "medium",
      question: "ある通信社は、各記事に、記事で言及されている人物、組織、場所のタグを付けたいと考えています。どのタスクが適していますか？",
      options: ["固有表現認識", "感情分析", "言語検出", "音声認識"],
      answer: [0],
      explanation: "固有表現認識は固有のものを見つけ、人物、組織、場所などに分類します。言語検出は記事がどの言語で書かれているかを特定するだけです。" },
    { id: "d4-q3", skill: "4.1.1", type: "multi", difficulty: "medium",
      question: "ある製品チームがアンケートのコメントを分析しています。顧客が最もよく話題にしていることと、各側面についてどう感じているかを見つけるのに役立つ機能はどれですか？（2 つ選択してください。）",
      options: ["キーフレーズ抽出", "音声合成", "オピニオンマイニング", "ドキュメント翻訳", "顔分析"],
      answer: [0, 2],
      explanation: "キーフレーズ抽出は主な話題を浮かび上がらせ、オピニオンマイニングは感情を特定の側面に結び付けます。音声合成、ドキュメント翻訳、顔分析は、コメントの内容を分析しません。" },
    { id: "d4-q4", skill: "4.1.2", type: "single", difficulty: "medium",
      question: "「歯医者の予約を来週の火曜日に変更して」という発話で、「来週の火曜日」は何に当たりますか？",
      options: ["意図", "エンティティ", "キーフレーズのスコア", "感情のラベル"],
      answer: [1],
      explanation: "「来週の火曜日」はアプリが必要とする詳細（日付）なので、エンティティです。意図は目的で、RescheduleAppointment のようなものです。" },
    { id: "d4-q5", skill: "4.1.2", type: "single", difficulty: "easy",
      question: "ある大学は、既存の FAQ ページから学生のよくある質問に答えるボットを求めています。最も適した機能はどれですか？",
      options: ["話者認識", "物体検出", "質問応答", "感情分析"],
      answer: [2],
      explanation: "質問応答は、既存の FAQ コンテンツから構築したナレッジベースから答えを返します。感情分析では学生がどう感じているかは分かっても、質問には答えられません。" },
    { id: "d4-q6", skill: "4.1.2", type: "multi", difficulty: "hard",
      question: "あるチームが、ピザ注文ボット用の会話型言語理解モデルを学習させています。用意しなければならないものはどれですか？（2 つ選択してください。）",
      options: ["意図ごとの発話の例", "ピザの写真", "例の中のサイズやトッピングなどのエンティティのラベル", "声優の音声録音", "翻訳用語集"],
      answer: [0, 2],
      explanation: "会話型言語理解モデルは、エンティティにラベルを付けた意図ごとの発話例から学習します。写真、音声録音、用語集は、画像、音声、翻訳の作業に属するもので、意図の学習には使いません。" },
    { id: "d4-q7", skill: "4.1.3", type: "single", difficulty: "easy",
      question: "ある会議では、講演者が話している間、画面にライブ字幕を表示したいと考えています。どの機能が必要ですか？",
      options: ["音声合成", "音声認識", "テキスト翻訳", "キーフレーズ抽出"],
      answer: [1],
      explanation: "話し言葉の音声を画面上のテキストにするのは音声認識です。音声合成はその逆で、テキストを音声に変えます。" },
    { id: "d4-q8", skill: "4.1.3", type: "single", difficulty: "medium",
      question: "ある博物館の音声ガイドは、展示の説明を自然な声で読み上げなければなりません。どの機能が必要ですか？",
      options: ["音声認識", "言語検出", "音声合成", "エンティティリンク"],
      answer: [2],
      explanation: "テキストの読み上げは音声合成（テキスト読み上げ）です。音声認識は音声をテキストに変換するもので、方向が逆です。" },
    { id: "d4-q9", skill: "4.2.1", type: "single", difficulty: "medium",
      question: "ある会社の古いチャットボットは、Language Understanding（LUIS）でユーザーの意図を検出していました。これに代わる Azure AI Language の機能はどれですか？",
      options: ["カスタムテキスト分類", "カスタム質問応答", "ドキュメント翻訳", "会話型言語理解"],
      answer: [3],
      explanation: "会話型言語理解は、意図とエンティティを予測する LUIS の後継です。カスタム質問応答が置き換えたのは QnA Maker で、意図を検出するのではなく FAQ に答えるものでした。" },
    { id: "d4-q10", skill: "4.2.1", type: "single", difficulty: "hard",
      question: "ある保険会社は、すでに仕分けた例を使って、届いた請求書類を自社の 5 つの請求カテゴリに仕分けたいと考えています。どの機能が適していますか？",
      options: ["Azure AI Language のカスタムテキスト分類", "事前構築済みのキーフレーズ抽出", "音声テキスト変換", "Azure AI Vision のタグ"],
      answer: [0],
      explanation: "カスタムテキスト分類は、ラベル付きの例から独自のカテゴリを学習します。事前構築済みのキーフレーズ抽出は話題を挙げるだけで、文書を保険会社のカテゴリに割り当てることはしません。" },
    { id: "d4-q11", skill: "4.2.2", type: "multi", difficulty: "medium",
      question: "Azure AI Translator ではなく Azure AI Speech で満たされるニーズはどれですか？（2 つ選択してください。）",
      options: ["宿泊客と受付係の間のリアルタイムの会話を翻訳する", "PDF マニュアルのフォルダーをレイアウトを保ったまま翻訳する", "録音された顧客との通話を文字起こしする", "ウェブサイトのテキストをリアルタイムに翻訳する", "業界の専門用語で翻訳を学習させる"],
      answer: [0, 2],
      explanation: "音声の入力があるなら Azure AI Speech です。リアルタイムの会話には音声翻訳、通話の録音には音声テキスト変換を使います。PDF、ウェブサイトのテキスト、専門用語のニーズは、Azure AI Translator によるテキスト翻訳のタスクです。" },
    { id: "d4-q12", skill: "4.2.2", type: "single", difficulty: "medium",
      question: "あるエンジニアリング会社は、一般的な翻訳では自社の技術用語が誤訳されることに気付きました。何を使うべきですか？",
      options: ["話者認識", "Azure AI Translator のカスタム翻訳", "感情分析", "テキスト読み上げ"],
      answer: [1],
      explanation: "カスタム翻訳は、自社の用語と翻訳例で翻訳を学習させます。テキスト読み上げはテキストを読み上げるだけで、翻訳の改善には役立ちません。" }
  ]
};
