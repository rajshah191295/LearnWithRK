/* Domain 3 of AI-900: computer vision workloads on Azure. Our own writing throughout. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  id: "d3",
  number: 3,
  title: "Azure のコンピュータービジョン ワークロードの特徴を説明する",
  weight: 19,
  summary: "このドメインでは、コンピュータービジョンの主なソリューションの種類を扱います。画像分類、物体検出、光学文字認識（OCR）、顔の検出と分析です。続いて、それぞれの仕事をどの Azure サービスが担うかが問われます。主に Azure AI Vision と Azure AI Face で、フォームには Azure AI Document Intelligence を使います。画像を分類するのか画像内の物体の位置を特定するのか、顔を検出するのか人物を識別するのかなど、似て聞こえるタスクを見分けることが鍵です。",
  objectives: [
    "画像分類、物体検出、セマンティックセグメンテーションを見分けます。",
    "OCR と、代わりにドキュメント処理を使うべき場面を説明します。",
    "顔検出、顔分析、顔認識の違いを説明します。",
    "Azure AI Vision の機能を説明します。",
    "Azure AI Face と、Microsoft がそれに課している責任ある AI 上の制限を説明します。"
  ],
  tasks: [
    {
      id: "3.1",
      title: "コンピュータービジョン ソリューションの一般的な種類を特定する",
      lessons: [
        {
          id: "3.1.1",
          skill: "Identify features of image classification and object detection solutions.",
          title: "画像分類と物体検出",
          minutes: 11,
          content: [
            { type: "p", text: "コンピューターにとって画像はピクセル値の格子です。画像モデル（通常は**畳み込みニューラルネットワーク（CNN）**や、より新しい Transformer ベースのモデルなどのディープラーニングモデル）は、そのピクセルを有用な答えに変換するよう学習します。問題は、**どんな種類の答え**が必要かです。" },
            { type: "table", headers: ["ソリューション", "答える問い", "出力", "例"], rows: [
              ["画像分類", "これは何の画像か？", "画像全体に対する 1 つ（または複数）のラベル", "この X 線画像は正常か異常か？"],
              ["物体検出", "画像にどんな物体が、どこにあるか？", "物体ごとのラベルとバウンディングボックス", "街の写真に写るすべての車と人を見つける"],
              ["セマンティックセグメンテーション", "どのピクセルがどの物に属するか？", "ピクセルごとのクラス（マスク）", "自動運転システムのために道路の正確な輪郭を示す"]
            ] },
            { type: "h", text: "どれを選ぶか" },
            { type: "ul", items: [
              "画像全体に 1 つのラベルで十分なら、**分類**を使います。",
              "物体を**数える**必要がある、または**どこに**あるかを知る必要があるなら、**物体検出**を使います。",
              "ボックスではなく**正確な形状**が必要なら、**セグメンテーション**を使います。"
            ] },
            { type: "callout", kind: "exam-tip", title: "試験のヒント", text: "シナリオに**バウンディングボックス**、**位置を特定**、**数える**、**座標**といった言葉があれば、分類ではなく物体検出を指します。" },
            { type: "scenario", situation: "ある果物の出荷業者は箱ごとに写真を撮り、ロボットが取り除けるように、箱の中に傷んだリンゴがいくつあり、どこにあるかを知りたいと考えています。", question: "分類と物体検出のどちらですか？", answer: "物体検出です。システムは傷んだリンゴを 1 つずつ見つけ、その位置を特定しなければなりません。分類では、箱の写真全体に傷んだリンゴが含まれているかどうかしか分かりません。" }
          ],
          keyTerms: [
            { term: "画像分類", def: "画像全体に 1 つ以上のラベルを割り当てること。" },
            { term: "物体検出", def: "画像内の物体を見つけ、それぞれにラベルとバウンディングボックスを返すこと。" },
            { term: "バウンディングボックス", def: "画像内の物体の位置を示す、座標で指定された長方形。" },
            { term: "セマンティックセグメンテーション", def: "画像のすべてのピクセルを分類し、物体の正確な形状を示すこと。" }
          ],
          examTips: [
            "画像全体のラベル＝分類、ラベル＋位置＝物体検出。",
            "写真の中の物を数えるには物体検出が必要です。",
            "ピクセル単位の輪郭はセグメンテーションを指します。"
          ],
          sources: [
            { title: "Azure AI Vision とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview" }
          ]
        },
        {
          id: "3.1.2",
          skill: "Identify features of optical character recognition solutions.",
          title: "光学文字認識とドキュメント",
          minutes: 11,
          content: [
            { type: "p", text: "**光学文字認識（OCR）**は、画像内のテキストを見つけて読み取ります。看板、写真、スキャンしたページ、スクリーンショットにある印刷文字や手書き文字が対象です。テキストを通常は行ごと・単語ごとに、ページ上の位置とともに返します。" },
            { type: "table", headers: ["要件", "最適な選択", "理由"], rows: [
              ["道路標識やホワイトボードの写真にあるすべてのテキストを読む", "OCR（Azure AI Vision の Read 機能）", "必要なのは単語とその位置だけ"],
              ["レシートから合計額、日付、店名を取り出す", "Azure AI Document Intelligence（事前構築済みのレシートモデル）", "文書の構造を理解し、名前付きフィールドを返す"],
              ["自社のフォームから表やキーと値のペアを抽出する", "Azure AI Document Intelligence（レイアウトモデルまたはカスタムモデル）", "文字だけでなくレイアウトを学習・検出する"]
            ] },
            { type: "h", text: "OCR が扱えるもの" },
            { type: "ul", items: [
              "多くの言語の印刷文字と手書き文字。",
              "ボトルのラベルのように、斜めや曲面上にあるテキスト。",
              "PDF などの複数ページの文書。テキストを位置とともに返します。"
            ] },
            { type: "callout", kind: "note", title: "名称の変更", text: "Azure AI Document Intelligence は以前 **Form Recognizer** と呼ばれていました。古い資料ではその名前が使われていることがあります。" },
            { type: "scenario", situation: "ある博物館は、研究者がテキストを検索できるように、何千通もの手書きの手紙をデジタル化したいと考えています。", question: "まず必要な機能はどれですか？", answer: "手書きに対応した OCR で、スキャンした各手紙を検索可能なテキストに変換します。手紙には抽出すべき決まったフィールドがないため、Document Intelligence の事前構築済みの請求書モデルやレシートモデルは役に立ちません。" }
          ],
          keyTerms: [
            { term: "光学文字認識（OCR）", def: "画像や文書の中の印刷文字や手書き文字を検出して読み取ること。" },
            { term: "Azure AI Document Intelligence", def: "文書からテキスト、キーと値のペア、表、フィールドを抽出する Azure のサービス（旧称 Form Recognizer）。" },
            { term: "事前構築済みモデル", def: "請求書、レシート、身分証明書など、一般的な文書の種類向けに用意されたモデル。" }
          ],
          examTips: [
            "「テキストを読む」＝OCR。「請求書番号と合計額を取得する」＝Document Intelligence。",
            "OCR はテキストをページ上の位置とともに返します。",
            "OCR は手書きにも対応しているので、それを理由に除外しないようにしましょう。"
          ],
          sources: [
            { title: "OCR - 光学文字認識（Azure AI Vision）", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-ocr" },
            { title: "Azure AI Document Intelligence とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/overview" }
          ]
        },
        {
          id: "3.1.3",
          skill: "Identify features of facial detection and facial analysis solutions.",
          title: "顔の検出、分析、認識",
          minutes: 10,
          content: [
            { type: "p", text: "顔に関する画像タスクは似て聞こえますが、行うことはまったく異なり、プライバシー上のリスクも大きく違います。AI-900 ではこれらを見分けられるかが問われます。" },
            { type: "table", headers: ["タスク", "答える問い", "例"], rows: [
              ["顔検出", "顔があるか、どこにあるか？", "公開前に街の写真に写るすべての顔をぼかす"],
              ["顔分析", "頭の向き、目が開いているか、眼鏡やマスクを着けているかなど、この顔について何を測定できるか？", "証明写真が正面を向いていてぼやけていないかを確認する"],
              ["顔の照合（本人確認）", "この 2 枚の画像は同じ人物か？（1 対 1）", "登録時に自撮り写真をパスポートの写真と照合する"],
              ["顔の識別", "既知の人物の集団の中で、これは誰か？（1 対多）", "ドアで登録済みの従業員を認識する"]
            ] },
            { type: "h", text: "区別が重要な理由" },
            { type: "ul", items: [
              "検出だけでは誰なのか分からないため、リスクは最も小さくなります。",
              "照合と識別は顔の特徴を生体情報として使うため、強力なプライバシー保護と同意が必要です。",
              "顔から感情や機微な特性を推定することは信頼性が低く害をもたらしうるため、Microsoft はそうした機能の一般提供を取りやめました（レッスン 3.2.2 を参照）。"
            ] },
            { type: "callout", kind: "exam-tip", title: "試験のヒント", text: "「顔を見つける」は検出、「同じ人物か？」は照合、「これは誰か？」は識別です。" },
            { type: "scenario", situation: "ある写真アプリは、誰の顔も端で切れないように、集合写真を自動でトリミングしたいと考えています。", question: "どの顔の機能が必要ですか？", answer: "各顔の位置を返す顔検出です。アプリは誰が写っているかを知る必要がないため、識別は不要で、プライバシー上のリスクを増やすだけです。" }
          ],
          keyTerms: [
            { term: "顔検出", def: "画像内の人の顔を見つけ、その位置を返すこと。" },
            { term: "顔分析", def: "検出した顔の属性（頭の向き、ぼやけ、眼鏡の有無など）を返すこと。" },
            { term: "顔の照合（本人確認）", def: "2 枚の顔画像が同じ人物のものかを確認すること（1 対 1）。" },
            { term: "顔の識別", def: "顔を既知の人物の集合と照らし合わせ、誰であるかを見つけること（1 対多）。" }
          ],
          examTips: [
            "検出は顔ごとにバウンディングボックスを返し、身元は返しません。",
            "照合は 1 対 1、識別は 1 対多です。",
            "顔に関するすべての問題で、責任ある AI の観点が問われると考えましょう。"
          ],
          sources: [
            { title: "Azure AI Face サービスとは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-identity" }
          ]
        }
      ]
    },
    {
      id: "3.2",
      title: "コンピュータービジョンのタスク向けの Azure ツールとサービスを特定する",
      lessons: [
        {
          id: "3.2.1",
          skill: "Describe capabilities of the Azure AI Vision service.",
          title: "Azure AI Vision の機能",
          minutes: 12,
          content: [
            { type: "p", text: "**Azure AI Vision** は、画像や動画を分析するための事前構築済みの Azure AI サービスです。画像を送ると、モデルを学習させることなく情報が返されます。その **Image Analysis** 機能が、ほとんどの汎用的なニーズをカバーします。" },
            { type: "table", headers: ["機能", "得られるもの"], rows: [
              ["キャプションと高密度キャプション", "画像を説明する人間が読める文、または画像内の領域ごとの説明"],
              ["タグ", "「屋外」「犬」「草」など、画像内のものを表すキーワード"],
              ["物体検出", "バウンディングボックス付きの一般的な物体"],
              ["人物の検出", "画像内の人物の位置"],
              ["スマートトリミング", "注目すべき領域を残すサムネイルの提案"],
              ["OCR（Read）", "位置付きの印刷文字と手書き文字"]
            ] },
            { type: "h", text: "事前構築済みかカスタムか？" },
            { type: "ul", items: [
              "事前構築済みの分析は、何千種類もの日常的な物体や概念を認識します。",
              "**独自の**カテゴリ（自社の商品ラインナップや機械の故障の種類など）が必要な場合は、自分でラベル付けした画像で**カスタムの画像分類モデルまたは物体検出モデル**を学習させます。",
              "カスタムモデルには、対象とするクラスや物体ごとの例が必要です。多様な画像ほど良い結果が得られます。"
            ] },
            { type: "callout", kind: "tip", title: "どのサービスか？", text: "画像の一般的な説明、タグ、物体、テキスト：**Azure AI Vision**。顔の詳細：**Azure AI Face**。フォームからの構造化フィールド：**Azure AI Document Intelligence**。" },
            { type: "scenario", situation: "あるニュースサイトは、アクセシビリティ向上のため、何千枚ものアーカイブ写真に代替テキストを自動で付けたいと考えています。", question: "どの Azure AI Vision の機能が適していますか？", answer: "各画像を説明する文を作る画像キャプションです。タグだけでは単語が並ぶだけなので、スクリーンリーダーの利用者向けの代替テキストとしてはあまり役に立ちません。" }
          ],
          keyTerms: [
            { term: "Azure AI Vision", def: "画像を分析し、キャプション、タグ、物体、人物、テキストを返す事前構築済みの Azure AI サービス。" },
            { term: "Image Analysis", def: "キャプション、タグ、物体などの視覚的特徴を抽出する Azure AI Vision の機能。" },
            { term: "カスタム画像モデル", def: "自分でラベル付けした画像で学習させた画像分類モデルまたは物体検出モデル。" },
            { term: "スマートトリミング", def: "画像の最も重要な部分に焦点を当てたサムネイルを提案する機能。" }
          ],
          examTips: [
            "画像を 1 文で説明する＝キャプション。",
            "自社独自の商品カテゴリ＝ラベル付き画像でカスタムモデルを学習させる。",
            "Azure AI Vision の事前構築済み機能には学習は不要です。"
          ],
          sources: [
            { title: "Image Analysis とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-image-analysis" },
            { title: "Azure AI Vision とは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview" }
          ]
        },
        {
          id: "3.2.2",
          skill: "Describe capabilities of the Azure AI Face detection service.",
          title: "Azure AI Face と責任ある利用",
          minutes: 11,
          content: [
            { type: "p", text: "**Azure AI Face** は人の顔を検出し分析します。**顔検出**は誰でも利用でき、顔を見つけて、頭の向き、ぼやけ、露出、眼鏡やマスクの有無、顔のランドマーク（目や鼻などの点）といった属性を返します。" },
            { type: "h", text: "Limited Access の機能" },
            { type: "ul", items: [
              "**顔の照合**（1 対 1）と**顔の識別**（1 対多）は **Limited Access**（アクセス制限付き）の機能です。顧客は Microsoft に申請し、認められた用途として承認を受ける必要があります。",
              "Microsoft は、顔から**感情の状態**や、**性別**・**年齢**などのアイデンティティに関わる属性を推定する機能を廃止しました。こうした推定は信頼性が低く、悪用される恐れがあるためです。",
              "**ライブネス検出**は、照合時にカメラの前にいるのが写真や動画ではなく本物の人であることを確認するのに役立ちます。"
            ] },
            { type: "table", headers: ["依頼", "利用できるか？"], rows: [
              ["顔を見つけてぼかす", "はい、顔検出"],
              ["顔が眼鏡をかけているか、ぼやけているかを確認する", "はい、検出で得られる顔の属性"],
              ["自撮り写真を身分証明書の写真と照合する", "Limited Access の承認がある場合のみ"],
              ["買い物客が喜んでいるか怒っているかを推定する", "いいえ、感情の推定は廃止されました"]
            ] },
            { type: "callout", kind: "warning", title: "責任ある AI", text: "顔に関する問題では、**プライバシーとセキュリティ**、**公平性**、**透明性**の原則がよく問われます。同意を得ること、顔認識技術を使うときはその旨を伝えること、機微な特性を推定しないことです。" },
            { type: "scenario", situation: "ある小売業者が、広告をターゲティングするために、店内カメラから買い物客一人ひとりの年齢と気分を推定するシステムを求めています。", question: "Azure AI Face でこれを提供できますか？", answer: "いいえ。Microsoft は Azure AI Face から年齢と感情の推定を廃止しており、この用途は公平性とプライバシーの懸念も伴います。この小売業者が顔検出を使えるのは、顔をぼかすといったプライバシー目的に限られます。" }
          ],
          keyTerms: [
            { term: "Azure AI Face", def: "顔を検出・分析し、承認があれば照合や識別も行う Azure AI サービス。" },
            { term: "Limited Access", def: "顔の識別などの機微な機能を使う前に承認を必要とする Microsoft のポリシー。" },
            { term: "顔のランドマーク", def: "目尻や口角など、顔の主要な点。" },
            { term: "ライブネス検出", def: "カメラの前にいるのが写真や動画ではなく、実際にその場にいる本人であることを確認すること。" }
          ],
          examTips: [
            "検出と、眼鏡、ぼやけ、頭の向きなどの属性は一般提供されています。",
            "識別と照合には Limited Access の承認が必要です。",
            "感情、年齢、性別の推定はもう提供されていません。それらを提供するという選択肢は誤りです。"
          ],
          sources: [
            { title: "Azure AI Face サービスとは？", url: "https://learn.microsoft.com/en-us/azure/ai-services/computer-vision/overview-identity" },
            { title: "Face API への Limited Access", url: "https://learn.microsoft.com/en-us/legal/cognitive-services/computer-vision/limited-access-identity" }
          ]
        }
      ]
    }
  ],
  quiz: [
    { id: "d3-q1", skill: "3.1.1", type: "single", difficulty: "easy",
      question: "ある野生生物保護団体は、自動撮影カメラの写真を「シカ」「キツネ」「アナグマ」「空」のフォルダーに仕分けたいと考えています。各写真には 1 つのラベルが付きます。これはどのソリューションの種類ですか？",
      options: ["物体検出", "画像分類", "OCR", "顔分析"],
      answer: [1],
      explanation: "画像全体ごとに 1 つのラベルを付けるのは画像分類です。物体検出が必要になるのは、写真の中の動物を 1 匹ずつ数えたり位置を特定したりしたい場合だけです。" },
    { id: "d3-q2", skill: "3.1.1", type: "single", difficulty: "medium",
      question: "ある駐車場の運営会社は、天井カメラの各画像から空きスペースの数を数えたいと考えています。最も適したソリューションの種類はどれですか？",
      options: ["画像分類", "音声認識", "物体検出", "感情分析"],
      answer: [2],
      explanation: "数えるには、各車（または各空きスペース）をバウンディングボックスで見つける必要があり、これは物体検出です。分類は画像全体に 1 つのラベルを付けるだけなので、数を数えられません。" },
    { id: "d3-q3", skill: "3.1.1", type: "multi", difficulty: "medium",
      question: "物体検出モデルから得られる出力はどれですか？（2 つ選択してください。）",
      options: ["見つかった各物体のクラスラベル", "翻訳されたキャプション", "各物体のバウンディングボックス", "感情スコア", "音声による説明"],
      answer: [0, 2],
      explanation: "物体検出は、各物体が何であり、どこにあるか（バウンディングボックス）を返します。翻訳、感情、音声は言語のタスクであり、検出の出力ではありません。" },
    { id: "d3-q4", skill: "3.1.2", type: "single", difficulty: "easy",
      question: "ある配送会社は、ドライバーが撮った写真から家の番地を読み取りたいと考えています。どの機能が必要ですか？",
      options: ["光学文字認識", "顔検出", "クラスタリング", "画像分類"],
      answer: [0],
      explanation: "画像内の文字や数字を読み取るのは OCR です。画像分類は写真にラベル（例：「玄関」）を付けますが、番地は読み取りません。" },
    { id: "d3-q5", skill: "3.1.2", type: "single", difficulty: "medium",
      question: "ある経費精算アプリは、レシートの写真から店名、日付、合計額を抽出しなければなりません。最も適した Azure サービスはどれですか？",
      options: ["Azure AI Face", "Azure AI Speech", "Azure AI Vision のタグ", "事前構築済みのレシートモデルを使う Azure AI Document Intelligence"],
      answer: [3],
      explanation: "Document Intelligence の事前構築済みレシートモデルは、店名や合計額などの名前付きフィールドを返します。単純な OCR やタグでは、テキストやキーワードは返されても、どの値が合計額なのかは分かりません。" },
    { id: "d3-q6", skill: "3.1.3", type: "single", difficulty: "medium",
      question: "ある銀行アプリは、顧客の自撮り写真を運転免許証の写真と比較し、同じ人物であることを確認します。これはどの顔のタスクですか？",
      options: ["顔検出", "顔の照合（本人確認）", "顔の識別", "画像分類"],
      answer: [1],
      explanation: "2 枚の画像を比べて同一人物であることを確認するのは、1 対 1 の照合です。識別は 1 対多で、多くの既知の人物の中から誰なのかを見つけます。" },
    { id: "d3-q7", skill: "3.1.3", type: "single", difficulty: "easy",
      question: "ある映像チームは、放送前に群衆の映像に写るすべての顔をぼかしたいと考えています。どの機能で十分ですか？",
      options: ["顔の識別", "顔の照合（本人確認）", "顔検出", "光学文字認識"],
      answer: [2],
      explanation: "ぼかすには顔の位置さえ分かればよく、これは顔検出です。識別を使うと誰なのかを割り出すことになり、不要なプライバシー上のリスクが増えます。" },
    { id: "d3-q8", skill: "3.2.1", type: "multi", difficulty: "medium",
      question: "Azure AI Vision の事前構築済み Image Analysis が学習なしで行えるタスクはどれですか？（2 つ選択してください。）",
      options: ["写真を説明するキャプションを生成する", "顔から特定の従業員を識別する", "請求書から合計額を名前付きフィールドとして抽出する", "「ビーチ」「夕日」などのタグを返す", "音声をテキストに変換する"],
      answer: [0, 3],
      explanation: "キャプションとタグは事前構築済みの Image Analysis の機能です。人物の識別は Azure AI Face の Limited Access 機能、請求書のフィールドは Document Intelligence、音声は Azure AI Speech が担当します。" },
    { id: "d3-q9", skill: "3.2.1", type: "single", difficulty: "hard",
      question: "ある工場は、一般的な画像データセットには出てこない 3 種類の特定の溶接欠陥を検出する必要があります。最適な方法はどれですか？",
      options: ["Image Analysis の事前構築済みタグを使う", "Azure AI Face を使う", "溶接部の画像に OCR を使う", "各欠陥のラベル付き画像でカスタムの物体検出モデルを学習させる"],
      answer: [3],
      explanation: "その工場特有の欠陥には、ラベル付きの例で学習させたカスタムモデルが必要です。事前構築済みのタグは一般的な概念しか知らず、こうした特定の欠陥の種類は認識できません。" },
    { id: "d3-q10", skill: "3.2.2", type: "single", difficulty: "medium",
      question: "ある会社は、Azure AI Face を使って建物の入口で登録済みのスタッフを識別したいと考えています。まず何をしなければなりませんか？",
      options: ["何もしなくてよい。識別は誰でも利用できる", "Microsoft の Limited Access ポリシーに基づいて申請し、承認を受ける", "画像分類モデルを学習させる", "感情検出を有効にする"],
      answer: [1],
      explanation: "顔の識別と照合は、認められた用途について Microsoft の承認が必要な Limited Access の機能です。感情検出は廃止されているため、有効にすることはできません。" },
    { id: "d3-q11", skill: "3.2.2", type: "multi", difficulty: "hard",
      question: "Azure AI Face に期待すべきでない顔関連の依頼はどれですか？（2 つ選択してください。）",
      options: ["画像内の顔の位置を検出する", "人の感情の状態を推定する", "頭の向きとぼやけの属性を返す", "人の性別を推定する", "顔が眼鏡をかけているかを検出する"],
      answer: [1, 3],
      explanation: "Microsoft は責任ある AI の観点から、Azure AI Face の感情と性別の推定を廃止しました。検出、頭の向き、ぼやけ、眼鏡の属性は今も顔検出の一部です。" },
    { id: "d3-q12", skill: "3.2.2", type: "single", difficulty: "medium",
      question: "ある会社は、リモートでの本人確認の際に、他人の印刷した写真をかざす行為を防ぎたいと考えています。どの機能が役立ちますか？",
      options: ["スマートトリミング", "ライブネス検出", "高密度キャプション", "物体のタグ付け"],
      answer: [1],
      explanation: "ライブネス検出は、写真や動画ではなく本物の人がその場にいることを確認します。スマートトリミングはサムネイルの範囲を選ぶだけで、なりすましを防ぐ効果はありません。" }
  ]
};
