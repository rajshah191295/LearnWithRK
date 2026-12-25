/* Practice exam 2. All-new questions, our own writing. Domain mix follows ~30/35/20/15. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam2",
  "title": "模擬試験 2",
  "durationMinutes": 90,
  "description": "90 分で 45 問の新しいシナリオ問題。試験ガイドと同じ配分です：基礎 約 30%、サービス 約 35%、出力の改善 約 20%、ビジネス戦略 約 15%。",
  "questions": [
    {
      "id": "e2-01",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるメーカーは、自社部品の写真から欠陥を見つけるモデルを学習したいと考えています。ラベル付きの画像はありますが、ML エンジニアはいません。最も適した選択肢はどれですか。",
      "options": [
        "Google 検索によるグラウンディング",
        "Agent Platform の AutoML",
        "プロンプトチェーン",
        "一般消費者向けの Gemini アプリ"
      ],
      "answer": [
        1
      ],
      "explanation": "AutoML は、ほとんどコードを書かずにラベル付きデータからカスタム画像モデルを学習します。検索によるグラウンディングはウェブの事実を加え、一般消費者向けアプリはモデルを学習せず、プロンプトチェーンはプロンプトの手法です。"
    },
    {
      "id": "e2-02",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "大規模言語モデル（LLM）を正しく説明している記述はどれですか。",
      "options": [
        "専門家が書いたルールエンジン",
        "顧客記録のデータベース",
        "AI 向けに設計されたチップ",
        "大量のテキストで学習し、言語を理解・生成する基盤モデル"
      ],
      "answer": [
        3
      ],
      "explanation": "LLM は膨大なテキストで学習した言語中心の基盤モデルです。ルールエンジン、データベース、ハードウェアではありません。"
    },
    {
      "id": "e2-03",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "ユーザーが例なしで「この文をフランス語に翻訳して」とモデルに依頼します。これはどの手法ですか。",
      "options": [
        "フューショット",
        "ワンショット",
        "ゼロショット",
        "Chain-of-Thought"
      ],
      "answer": [
        2
      ],
      "explanation": "例がないのでゼロショットです。ワンショットには例が 1 つ、フューショットには複数あり、Chain-of-Thought は段階的な推論を求めます。"
    },
    {
      "id": "e2-04",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある小売業者の経営陣は、前四半期の 10 万件のチャットの会話で最も多い苦情と、感情がどう変化したかを知りたいと考えています。どの機能が適していますか。",
      "options": [
        "Agent Assist",
        "Conversational Insights",
        "Veo",
        "Conversational Agents"
      ],
      "answer": [
        1
      ],
      "explanation": "Conversational Insights は会話を大規模に分析し、トピックと感情を明らかにします。Agent Assist はリアルタイムのやり取り中に支援し、Conversational Agents は顧客に対応し、Veo は動画を作ります。"
    },
    {
      "id": "e2-05",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるモバイルアプリの開発会社は、オフラインでもユーザーのスマートフォン上で直接動く小さなモデルを求めています。このようなデプロイを念頭に設計された Google のモデルファミリーはどれですか。",
      "options": [
        "Gemma",
        "Imagen",
        "Veo",
        "Customer Engagement Suite"
      ],
      "answer": [
        0
      ],
      "explanation": "Gemma モデルは軽量でオープンであり、セルフホストやオンデバイスでの利用に適しています。Veo と Imagen はクラウドで提供される生成モデルで、Customer Engagement Suite はコンタクトセンター製品です。"
    },
    {
      "id": "e2-06",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある会社の最初の生成 AI の目標は、多くの社内システムを横断して社員が答えを探す時間を減らすことです。数週間以内に成果を求めています。最善の最初の一手はどれですか。",
      "options": [
        "独自の基盤モデルを学習する",
        "TPU クラスターを購入する",
        "社内システムに接続した Gemini Enterprise のようなマネージドサービスを導入する",
        "技術が成熟するまで待つ"
      ],
      "answer": [
        2
      ],
      "explanation": "マネージドなエンタープライズ検索とエージェントのサービスなら、すばやくニーズを満たせます。基盤モデルの学習やハードウェアの購入は遅く高コストで、待つことは価値を逃します。"
    },
    {
      "id": "e2-07",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある CISO が、Google Cloud は生成 AI で使うデータを顧客がどう管理できるようにしているかを尋ねています。最善の回答はどれですか。",
      "options": [
        "セキュリティ、プライバシー、ガバナンスのためのエンタープライズ向け制御と、顧客データを許可なく Google のモデルの学習に使わないという約束",
        "顧客データはモデル改善のために公開共有される",
        "顧客はデータの保存場所を選べない",
        "AI サービスにはアクセス制御がない"
      ],
      "answer": [
        0
      ],
      "explanation": "Google Cloud のエンタープライズ向けアプローチには、セキュリティ、プライバシー、ガバナンスの制御とデータ利用に関する約束が含まれます。他の記述は誤りです。"
    },
    {
      "id": "e2-08",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるモデルは一般的な顧客の依頼ではうまく機能しますが、販売終了品の返金のようなまれな依頼では失敗します。これはどの限界で、何が役立ちますか。",
      "options": [
        "バイアス。temperature を上げる",
        "知識のカットオフ。Imagen を使う",
        "レイテンシ。より大きなモデルを使う",
        "エッジケース。まれなシナリオでテストし、人間やフォールバックルールに回す"
      ],
      "answer": [
        3
      ],
      "explanation": "モデルがうまく扱えないまれな入力はエッジケースです。それらをテストし、人間やルールベースのフォールバックを加えるのが対策です。他の組み合わせは当てはまりません。"
    },
    {
      "id": "e2-09",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある銀行は異常な取引パターンを見つけたいのですが、過去のどの取引が疑わしかったかを示すラベルがありません。どの手法が適していますか。",
      "options": [
        "教師あり学習",
        "教師なし学習（異常検知）",
        "フューショットプロンプティング",
        "強化学習"
      ],
      "answer": [
        1
      ],
      "explanation": "ラベルがなければ、教師なしの手法で異常なパターンを見つけます。教師あり学習にはラベルが、強化学習には報酬が必要で、フューショットプロンプティングはプロンプトの手法です。"
    },
    {
      "id": "e2-10",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるサポートエージェントのボットは、顧客がアップロードした写真を分析して商品が破損しているかを判断しなければなりません。最も直接的なツールとなる事前構築済み API はどれですか。",
      "options": [
        "Natural Language API",
        "Translation API",
        "Speech-to-Text API",
        "Cloud Vision API"
      ],
      "answer": [
        3
      ],
      "explanation": "Cloud Vision は画像を分析します。Natural Language はテキスト、Speech-to-Text は音声、Translation は言語の変換を扱います。"
    },
    {
      "id": "e2-11",
      "domain": 1,
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "medium",
      "question": "ある EC 企業は、訪問者ごとに興味に合わせた商品説明とオファーを表示したいと考えています。これはどの生成 AI のユースケースですか。",
      "options": [
        "データポイズニング",
        "動画生成",
        "パーソナライズされたユーザー体験",
        "モデルのデプロイ"
      ],
      "answer": [
        2
      ],
      "explanation": "ユーザーごとにコンテンツを合わせるのは、パーソナライズされたユーザー体験のユースケースです。他はこの種のユースケースではありません。"
    },
    {
      "id": "e2-12",
      "domain": 2,
      "skill": "2.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Gemini for Google Workspace の典型的な用途はどれですか。2 つ選んでください。",
      "options": [
        "Gmail で返信を起案する",
        "カスタム画像分類器を学習する",
        "Google Meet で会議を要約する",
        "コンタクトセンターのキュー間で通話をルーティングする",
        "TPU のクォータを管理する"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Gmail での起案と Meet での要約は Workspace の中核機能です。分類器の学習は AutoML、通話のルーティングは CCaaS、TPU のクォータはインフラです。"
    },
    {
      "id": "e2-13",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "LLM における「グラウンディング」とはどういう意味ですか。",
      "options": [
        "モデルの消費電力を下げること",
        "モデルの出力を検証可能な情報源に結び付けること",
        "モデルをオンプレミスで実行すること",
        "モデルをゼロから学習すること"
      ],
      "answer": [
        1
      ],
      "explanation": "グラウンディングは出力を信頼できるソースに結び付け、回答が事実に基づくようにします。電力、場所、ゼロからの学習とは関係ありません。"
    },
    {
      "id": "e2-14",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるチームは、サポートチケットを分類する AI を評価したいと考えています。評価にラベル付きデータが必要なのはなぜですか。",
      "options": [
        "ラベルが、モデルの出力と比較するための正解を与えるから",
        "データの暗号化にラベルが必要だから",
        "ラベルがモデルを速くするから",
        "ラベルがあればプロンプトが不要になるから"
      ],
      "answer": [
        0
      ],
      "explanation": "評価ではモデルの出力を既知の正解と比較し、その正解をラベルが提供します。ラベルは速度、暗号化、プロンプトには影響しません。"
    },
    {
      "id": "e2-15",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるスポーツサイトは、AI アシスタントに昨夜の試合結果についての質問に答えさせたいと考えています。どのグラウンディングの選択肢を追加すべきですか。",
      "options": [
        "昨年のデータでのファインチューニング",
        "AutoML",
        "Google 検索によるグラウンディング",
        "temperature を下げるだけ"
      ],
      "answer": [
        2
      ],
      "explanation": "Google 検索によるグラウンディングは最新の公開情報を取り込みます。古いデータ、AutoML、temperature は新しい事実を提供しません。"
    },
    {
      "id": "e2-16",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "賃貸の申込みを審査する AI システムには責任者が指名されておらず、誰が変更を承認し苦情に対応するのか誰にも答えられません。最も欠けている責任ある AI の原則はどれですか。",
      "options": [
        "説明責任",
        "創造性",
        "レイテンシー",
        "モダリティ"
      ],
      "answer": [
        0
      ],
      "explanation": "結果、承認、苦情に対する人間の明確な責任が説明責任です。他は責任ある AI の原則ではありません。"
    },
    {
      "id": "e2-17",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "hard",
      "question": "ある開発チームは、専門的な法務検索のために、文書の分割、エンベディング、検索、ランキングの方法を完全に制御する必要があります。最も適した Google Cloud の選択肢はどれですか。",
      "options": [
        "Agent Search による事前構築済み RAG のみ",
        "Conversational Insights",
        "Gemini アプリ",
        "RAG API（カスタムパイプラインの構成要素）"
      ],
      "answer": [
        3
      ],
      "explanation": "RAG API は、カスタム検索パイプラインのための構成要素とより細かな制御を開発者に提供します。事前構築済み RAG は速いもののカスタマイズ性は低く、他の選択肢は RAG のツールではありません。"
    },
    {
      "id": "e2-18",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "top-p（ニュークリアスサンプリング）は何を制御しますか。",
      "options": [
        "入力の最大サイズ",
        "累積確率に基づいて、モデルがサンプリングする可能性の高い次のトークンの集合",
        "誰がモデルにアクセスできるか",
        "プロンプト内の例の数"
      ],
      "answer": [
        1
      ],
      "explanation": "top-p は、確率が p に達するトークンの最小の集合にサンプリングを限定し、多様性を調整します。入力サイズ、アクセス、例の数は決めません。"
    },
    {
      "id": "e2-19",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "目標について推論し、ステップを計画し、他のシステムを呼び出してタスクを完了するソフトウェアシステムは、どのレイヤーに属しますか。",
      "options": [
        "インフラストラクチャ",
        "モデル",
        "データ",
        "エージェント"
      ],
      "answer": [
        3
      ],
      "explanation": "推論、計画、ツールの利用がエージェントレイヤーを特徴付けます。インフラはコンピューティング、モデルは基盤モデルで、「データ」は 5 つのレイヤーの 1 つではありません。"
    },
    {
      "id": "e2-20",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Gemini for Google Workspace と Gemini Enterprise の主な違いは何ですか。",
      "options": [
        "Gemini Enterprise はチップである",
        "両者は同じ製品である",
        "Workspace は Google の生産性アプリ内に AI を加え、Gemini Enterprise は多くの接続されたシステムを横断する全社的な検索とエージェントを提供する",
        "Workspace は開発者専用である"
      ],
      "answer": [
        2
      ],
      "explanation": "Workspace は各アプリ内での支援に重点を置き、Gemini Enterprise はエージェントとガバナンスを備えて社内データソースを横断します。他の記述は誤りです。"
    },
    {
      "id": "e2-21",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "新しいプロンプトで回答が悪化した場合に、チームがすばやくロールバックできるようにする実践はどれですか。",
      "options": [
        "temperature を上げる",
        "プロンプト、モデル、設定のバージョン管理",
        "ログを削除する",
        "評価セットを削除する"
      ],
      "answer": [
        1
      ],
      "explanation": "バージョン管理は各結果を生んだものを記録するため、比較やロールバックができます。他の行動は問題を診断する能力を失わせます。"
    },
    {
      "id": "e2-22",
      "domain": 1,
      "skill": "1.1.3",
      "type": "multi",
      "difficulty": "medium",
      "question": "ある会社は、3 大陸で使われる多言語の音声アシスタントのための基盤モデルを選んでいます。最も重要な要素はどれですか。2 つ選んでください。",
      "options": [
        "音声とテキストのモダリティへの対応",
        "モデルのロゴの色",
        "運用するリージョンでの可用性と信頼性",
        "動画を生成できるかどうか",
        "昨年リリースされたモデルのバージョン数"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "音声アシスタントには音声とテキストのモダリティが、グローバルなサービスにはリージョンでの可用性と信頼性が必要です。ロゴ、動画生成、リリース数はここでは関係ありません。"
    },
    {
      "id": "e2-23",
      "domain": 2,
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Google はなぜ独自の TPU を設計しているのですか。",
      "options": [
        "機械学習の学習と推論を、効率的かつ高性能に高速化するため",
        "スプレッドシートを速く動かすため",
        "ネットワークを置き換えるため",
        "ファイルを保存するため"
      ],
      "answer": [
        0
      ],
      "explanation": "TPU は ML ワークロードに最適化された独自のアクセラレータです。スプレッドシート、ネットワーク、ストレージのためのものではありません。"
    },
    {
      "id": "e2-24",
      "domain": 4,
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "ある会社は、メールを読み CRM で操作できるエージェントを導入しようとしています。SAIF の原則に沿った対策はどれですか。2 つ選んでください。",
      "options": [
        "最小権限のアクセスなど、既存のセキュリティ基盤をエージェントに拡張する",
        "利便性のため、エージェントにすべての管理者権限を与える",
        "エージェントを脅威検知とインシデント対応の監視対象に含める",
        "プライバシー保護のためにロギングを無効にする",
        "信頼できるプロバイダーのモデルなのでテストを省略する"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "SAIF は、強固なセキュリティ基盤を AI に拡張し、検知と対応に AI を取り込むことを求めています。広い管理者権限、ロギングなし、テストなしはそれに反します。"
    },
    {
      "id": "e2-25",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるチームは、サーバーを管理せずに、エージェントが在庫数を確認するために呼び出す小さな API をホストしたいと考えています。どの Google Cloud サービスが適していますか。",
      "options": [
        "Conversational Insights",
        "Imagen",
        "Cloud Run",
        "Gems"
      ],
      "answer": [
        2
      ],
      "explanation": "Cloud Run はコンテナ化されたサービス（と関数）をサーバーレスで実行し、ツールのエンドポイントに最適です。他はモデルやエンドユーザー向けの機能です。"
    },
    {
      "id": "e2-26",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるモデルは、壊れた家電の写真と入力された質問を受け取り、修理手順で答えます。これはどのような種類のモデルですか。",
      "options": [
        "マルチモーダル基盤モデル",
        "ルールエンジン",
        "クラスタリングモデル",
        "テキストのみの分類器"
      ],
      "answer": [
        0
      ],
      "explanation": "画像とテキストの入力をまとめて扱うのはマルチモーダルです。ルールエンジン、クラスタリング、テキストのみの分類器にはできません。"
    },
    {
      "id": "e2-27",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "あるモデルは、直接答えると複数ステップの価格計算をよく間違えます。精度を改善する可能性が最も高い手法はどれですか。",
      "options": [
        "指示を削除する",
        "temperature を上げる",
        "最大出力トークン数を短くする",
        "段階的に推論するよう依頼する（Chain-of-Thought）"
      ],
      "answer": [
        3
      ],
      "explanation": "Chain-of-Thought は中間ステップを明示するため、複数ステップの推論が改善します。temperature を上げるとランダム性が増し、出力を短くすると推論が途切れる可能性があり、指示を削除すると悪化します。"
    },
    {
      "id": "e2-28",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "AI エージェントを構築するための Google のオープンソースフレームワークはどれですか。",
      "options": [
        "Security Command Center",
        "Agent Development Kit（ADK）",
        "Speech-to-Text",
        "Google Cloud API ライブラリ"
      ],
      "answer": [
        1
      ],
      "explanation": "Agent Development Kit は Google のオープンソースのエージェントフレームワークです。他はセキュリティプラットフォーム、AI API、API カタログです。"
    },
    {
      "id": "e2-29",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "配達時間モデルの学習データには夏の月しか含まれていません。冬の予測は精度が低くなっています。欠けていたデータ品質の特性はどれですか。",
      "options": [
        "ラベル付けの速さ",
        "形式",
        "コスト",
        "完全性"
      ],
      "answer": [
        3
      ],
      "explanation": "モデルが扱うべき状況の重要な部分が欠けているのは完全性の問題です。形式、コスト、ラベル付けの速さでは季節による欠落を説明できません。"
    },
    {
      "id": "e2-30",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "新しい AI 仮想エージェントによる顧客体験への効果を最もよく示す KPI はどれですか。",
      "options": [
        "使用した GPU の数",
        "作成したプロンプトテンプレートの数",
        "導入前と比較した顧客満足度（CSAT）と解決率",
        "学習データセットのサイズ"
      ],
      "answer": [
        2
      ],
      "explanation": "ベースラインと比較した CSAT と解決率が顧客体験への効果を測ります。他の指標は技術的なインプットです。"
    },
    {
      "id": "e2-31",
      "domain": 2,
      "skill": "2.3.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Google の Customer Engagement Suite に含まれるものはどれですか。2 つ選んでください。",
      "options": [
        "Agent Assist",
        "Gemma",
        "Conversational Agents",
        "AI Hypercomputer",
        "Imagen"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Agent Assist と Conversational Agents は、Conversational Insights や CCaaS とともに Customer Engagement Suite に含まれます。Gemma と Imagen はモデル、AI Hypercomputer はインフラです。"
    },
    {
      "id": "e2-32",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "モデルの回答があいまいで形式も悪い場合、推奨される最初のステップはどれですか。",
      "options": [
        "モデルをファインチューニングする",
        "より明確な指示、コンテキスト、例でプロンプトを改善する",
        "計算資源を追加購入する",
        "安全性設定をオフにする"
      ],
      "answer": [
        1
      ],
      "explanation": "プロンプトエンジニアリングは最も安価で速い手段なので、最初に試すべきです。ファインチューニングは必要ならその後で、計算資源や安全性設定はあいまいなプロンプトを直しません。"
    },
    {
      "id": "e2-33",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある研修部門は、テキストプロンプトから短い説明用動画クリップを作りたいと考えています。どのモデルファミリーを検討すべきですか。",
      "options": [
        "Veo",
        "Gemma",
        "AutoML",
        "Natural Language API"
      ],
      "answer": [
        0
      ],
      "explanation": "Veo は Google の動画生成ファミリーです。Gemma は言語モデルのファミリー、AutoML はカスタムモデルを学習し、Natural Language はテキストを分析します。"
    },
    {
      "id": "e2-34",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Gemini アプリを最もよく表している記述はどれですか。",
      "options": [
        "コンタクトセンタープラットフォーム",
        "セキュリティダッシュボード",
        "文章作成、調査、分析のための Google の対話型 AI アシスタント",
        "チップ"
      ],
      "answer": [
        2
      ],
      "explanation": "Gemini アプリは Google の AI アシスタントです。他の選択肢は別の製品を説明しています。"
    },
    {
      "id": "e2-35",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある会社は、サポートの文字起こしを要約のためにモデルに送る前に、クレジットカード番号を自動的に見つけてマスクしたいと考えています。役立つ Google Cloud サービスはどれですか。",
      "options": [
        "Sensitive Data Protection",
        "Veo",
        "Model Garden",
        "Cloud Vision API"
      ],
      "answer": [
        0
      ],
      "explanation": "Sensitive Data Protection は、カード番号などの機密データを発見、分類、匿名化します。他はテキストの匿名化を行いません。"
    },
    {
      "id": "e2-36",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "モデルの学習とテストが終わり、チームはモバイルアプリが予測を要求できるようエンドポイントで公開します。これはどのライフサイクル段階ですか。",
      "options": [
        "データの取り込み",
        "データ準備",
        "モデルの学習",
        "モデルのデプロイ"
      ],
      "answer": [
        3
      ],
      "explanation": "モデルをアプリケーションから利用できるようにするのはデプロイです。取り込みと準備はデータを扱い、学習はモデルを構築します。"
    },
    {
      "id": "e2-37",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある人事アシスタントは、会社の最新の従業員ハンドブックだけに基づいて回答しなければなりません。適したグラウンディングのソースとサービスはどれですか。",
      "options": [
        "Google 検索による世界のデータ",
        "Agent Search などの事前構築済み RAG によるファーストパーティのデータ",
        "Imagen によるサードパーティのデータ",
        "グラウンディングなしで、モデルの学習内容に頼る"
      ],
      "answer": [
        1
      ],
      "explanation": "ハンドブックはファーストパーティのエンタープライズデータで、Agent Search による事前構築済み RAG がそれに回答をグラウンディングします。ウェブ検索、Imagen、学習内容への依存では、ハンドブックに基づく回答を保証できません。"
    },
    {
      "id": "e2-38",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある製品チームは、エージェントが呼び出す Google Cloud の API を見つけて有効化したいと考えています。どこを見ればよいですか。",
      "options": [
        "Conversational Insights",
        "Gems",
        "Veo",
        "Google Cloud API ライブラリ"
      ],
      "answer": [
        3
      ],
      "explanation": "API ライブラリは、Google Cloud の API を見つけて有効化するためのカタログです。他は API のカタログではありません。"
    },
    {
      "id": "e2-39",
      "domain": 1,
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "hard",
      "question": "生成 AI に最も適していない提案はどれですか。",
      "options": [
        "求人票の最初の版を起案する",
        "長い研究レポートを要約する",
        "給与計算のための法定源泉徴収税額を正確に計算する",
        "ポリシー文書に基づいて社員の質問に答える"
      ],
      "answer": [
        2
      ],
      "explanation": "正確で監査可能な計算は、決定論的なシステムで行う方が適しています。起案、要約、文書に基づく質疑応答は生成 AI の強みを生かせます。"
    },
    {
      "id": "e2-40",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "試験ガイドがエンタープライズ対応の AI プラットフォームを表すのに使う 5 つの性質を挙げているのはどれですか。",
      "options": [
        "安い、速い、オープン、シンプル、無料",
        "責任ある、安全、プライベート、信頼性、スケーラブル",
        "創造的、ランダム、大規模、新しい、マルチモーダル",
        "ローカル、オフライン、手動、固定、クローズド"
      ],
      "answer": [
        1
      ],
      "explanation": "ガイドはエンタープライズ対応を、責任ある、安全、プライベート、信頼性、スケーラブルと表現しています。他の組み合わせはガイドの用語ではありません。"
    },
    {
      "id": "e2-41",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "短い回答で済むのにアシスタントが非常に長い回答を書くため、コストが上がっています。最も直接的に役立つ設定はどれですか。",
      "options": [
        "最大出力トークン数を減らす（簡潔な回答も求める）",
        "temperature を上げる",
        "top-p を上げる",
        "安全性設定を緩める"
      ],
      "answer": [
        0
      ],
      "explanation": "出力トークンを制限し簡潔な回答を求めると、長さとコストが減ります。temperature と top-p はランダム性に、安全性設定はコンテンツのフィルタリングに影響します。"
    },
    {
      "id": "e2-42",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Gemini Enterprise と Gemini アプリは、生成 AI ランドスケープのどのレイヤーの例ですか。",
      "options": [
        "インフラストラクチャ",
        "モデルのみ",
        "アプリケーション",
        "ハードウェア"
      ],
      "answer": [
        2
      ],
      "explanation": "エンドユーザー向け製品はアプリケーションレイヤーにあります。インフラとハードウェアはコンピューティング、モデルはこれらの製品の土台です。"
    },
    {
      "id": "e2-43",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるチームは、エンタープライズの制御付きで、Google Cloud のコンソール内でプロンプトを試し、モデルを比較し、チューニングしたいと考えています。どのツールが適していますか。",
      "options": [
        "Agent Studio",
        "Conversational Agents",
        "Gemini for Google Workspace",
        "Cloud Storage"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Studio（旧 Vertex AI Studio）は、Agent Platform でプロンプトの作成、モデルの比較、チューニングを行うコンソールのワークスペースです。他は別の目的のものです。"
    },
    {
      "id": "e2-44",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "ある病院は、AI に放射線レポートの要約を起案させたいと考えています。要件は、高い精度、患者データの保護、臨床医による承認です。ビジネス要件と制約のバランスを最もよく取っているアプローチはどれですか。",
      "options": [
        "レビューなしの一般消費者向けチャットボット",
        "完全に自動化し、臨床医をプロセスから外す",
        "誤りゼロの完璧なモデルを待つ",
        "承認済みデータにグラウンディングし、IAM 制御と臨床医によるヒューマンインザループのレビューを備えた、ガバナンスの効いた Google Cloud のソリューション"
      ],
      "answer": [
        3
      ],
      "explanation": "アクセス制御と臨床医のレビューを備えた、ガバナンスの効いたグラウンディング済みのソリューションは、精度、プライバシー、説明責任のニーズを満たします。他の選択肢はリスクを無視しているか、価値を生みません。"
    },
    {
      "id": "e2-45",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "本番環境で監視する生成 AI の品質 KPI の例として最も適切なものはどれですか。",
      "options": [
        "オフィスの床面積",
        "回答のグラウンディングの度合い（ソースに裏付けられた割合）",
        "開催した会議の数",
        "使用しているノートパソコンのブランド"
      ],
      "answer": [
        1
      ],
      "explanation": "グラウンディングの度合いは回答の品質とハルシネーションのリスクを測ります。他の項目はモデルの性能と無関係です。"
    }
  ]
});
