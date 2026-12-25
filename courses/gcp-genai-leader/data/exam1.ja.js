/* Practice exam 1. All-new questions, our own writing. Domain mix follows ~30/35/20/15. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "模擬試験 1",
  "durationMinutes": 90,
  "description": "90 分で 45 問のシナリオ問題。試験ガイドと同じ配分です：基礎 約 30%、サービス 約 35%、出力の改善 約 20%、ビジネス戦略 約 15%。",
  "questions": [
    {
      "id": "e1-01",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "取締役の 1 人が、生成 AI は銀行が既に使っている不正スコアリングモデルとどう違うのかを尋ねています。最も正確な回答はどれですか。",
      "options": [
        "生成 AI はテキストや画像などの新しいコンテンツを作り、不正モデルは既存の取引のスコアを予測する",
        "生成 AI はルールベースで、不正モデルはデータから学習する",
        "両者は同じで、生成 AI はマーケティング上の名前である",
        "生成 AI は機械学習を使えない"
      ],
      "answer": [
        0
      ],
      "explanation": "不正モデルは予測型で、既存のものにスコアを付けます。生成 AI は新しいコンテンツを作ります。生成 AI はルールベースではなく、機械学習の一部であるディープラーニングの一分野です。"
    },
    {
      "id": "e1-02",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "あるプロジェクトマネージャーは、状況メモを運営委員会向けの報告に変えるため、毎週同じ詳細な指示を Gemini アプリに繰り返し入力しています。何を使うべきですか。",
      "options": [
        "AutoML",
        "Conversational Insights",
        "Security Command Center",
        "Gem"
      ],
      "answer": [
        3
      ],
      "explanation": "Gems は、繰り返しのタスクのために独自の指示を保存した Gemini のカスタム版です。AutoML はモデルを学習し、Conversational Insights はコンタクトセンターの会話を分析し、Security Command Center はセキュリティツールです。"
    },
    {
      "id": "e1-03",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "easy",
      "question": "コンプライアンスチームは、契約書から条項を抽出するたびにモデルが同じ回答を返す必要があります。どの設定を下げるべきですか。",
      "options": [
        "最大出力トークン数",
        "temperature",
        "安全性設定",
        "コンテキストウィンドウ"
      ],
      "answer": [
        1
      ],
      "explanation": "temperature を下げると出力がより決定論的になり、抽出に適しています。出力トークンは長さを制御し、コンテキストウィンドウはモデルの特性で、安全性設定は有害なコンテンツを制御します。"
    },
    {
      "id": "e1-04",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "easy",
      "question": "ある広告代理店は、キャンペーンのモックアップ用に、テキストの説明から高品質な静止画を生成したいと考えています。これ向けに作られた Google のモデルファミリーはどれですか。",
      "options": [
        "Veo",
        "Conversational Agents",
        "Gemma",
        "Imagen"
      ],
      "answer": [
        3
      ],
      "explanation": "Imagen は Google のテキストから画像を生成するファミリーです。Veo は動画を生成し、Gemma はオープン言語モデルのファミリー、Conversational Agents はコンタクトセンター製品です。"
    },
    {
      "id": "e1-05",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある電力会社は、顧客が人を待たずに、24 時間いつでも電話で停電を報告し、復旧時刻を確認できるようにしたいと考えています。どの機能が適していますか。",
      "options": [
        "Conversational Insights",
        "Agent Assist",
        "Conversational Agents",
        "Document AI"
      ],
      "answer": [
        2
      ],
      "explanation": "Conversational Agents は、顧客向けに音声とチャットのセルフサービスを提供します。Agent Assist は人間のエージェントを支援し、Conversational Insights は会話を分析し、Document AI は文書を処理します。"
    },
    {
      "id": "e1-06",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "構造化データと非構造化データの例を 1 つずつ正しく挙げている組み合わせはどれですか。",
      "options": [
        "商品写真（構造化）、通話の録音（非構造化）",
        "BigQuery の顧客テーブル（構造化）、スキャンした契約書（非構造化）",
        "メール（構造化）、在庫テーブル（非構造化）",
        "売上スプレッドシート（非構造化）、チャットログ（構造化）"
      ],
      "answer": [
        1
      ],
      "explanation": "固定スキーマのテーブルは構造化、スキャンした契約書にはスキーマがないので非構造化です。他の選択肢は分類が逆になっています。"
    },
    {
      "id": "e1-07",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "開発者は、5 万件の社内 PDF から引用付きで質問に答える仕組みを、できるだけ早く最小限のエンジニアリングで実現したいと考えています。最も適した選択肢はどれですか。",
      "options": [
        "Agent Search による事前構築済み RAG",
        "PDF で Gemini をファインチューニングする",
        "カスタムのベクトルパイプラインをゼロから構築する",
        "temperature を上げる"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Search による事前構築済み RAG は、取り込み、検索、引用付きのグラウンディングされた回答を管理する、最も速い方法です。カスタムパイプラインは手間が増え、ファインチューニングは事実や引用を確実には提供せず、temperature は無関係です。"
    },
    {
      "id": "e1-08",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある銀行は分析の前に顧客名をランダムなコードに置き換え、不正調査担当者が必要に応じてレコードを結び付け直せるよう、保護された対応表を保管しています。これはどの手法ですか。",
      "options": [
        "匿名化",
        "プロンプトチェーン",
        "仮名化",
        "データポイズニング"
      ],
      "answer": [
        2
      ],
      "explanation": "別途保管された鍵で結び付け直せるコードに識別子を置き換えるのは仮名化です。匿名化は元に戻せず、他の選択肢は無関係です。"
    },
    {
      "id": "e1-09",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある社内アシスタントは、どの社内文書にも存在しないポリシーの詳細をときどき述べます。この限界は何と呼ばれますか。",
      "options": [
        "ハルシネーション",
        "知識のカットオフ",
        "レイテンシー",
        "ドリフト"
      ],
      "answer": [
        0
      ],
      "explanation": "自信はあるが裏付けのない記述はハルシネーションです。知識のカットオフは最近の知識の欠如、レイテンシは速度、ドリフトは時間に伴う変化です。"
    },
    {
      "id": "e1-10",
      "domain": 1,
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "ある小売業者は、1 日 200 万件の商品レビューに感情ラベルを付けます。品質の要求は控えめです。どのモデル選定要素を重視すべきですか。",
      "options": [
        "画像の品質と動画の長さ",
        "拡散モデルへの対応",
        "可能な限り大きなコンテキストウィンドウ",
        "大量処理時のコストとレイテンシ"
      ],
      "answer": [
        3
      ],
      "explanation": "シンプルで非常に量の多いタスクでは、リクエストあたりのコストと速度が主な要素になり、多くの場合より小さく高速なモデルが適しています。画像、動画、拡散、巨大なコンテキストウィンドウはここでは無関係です。"
    },
    {
      "id": "e1-11",
      "domain": 2,
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "AI Hypercomputer を最もよく表している記述はどれですか。",
      "options": [
        "ノーコードのチャットボットビルダー",
        "Google Cloud 上の、AI 最適化されたハードウェア、オープンなソフトウェア、柔軟な利用モデルの統合アーキテクチャ",
        "単一の GPU モデル",
        "責任ある AI のポリシー"
      ],
      "answer": [
        1
      ],
      "explanation": "AI Hypercomputer は、AI ワークロードのために TPU／GPU、ストレージ、ネットワーク、ソフトウェア、利用オプションを統合したものです。チャットボットビルダー、単一のチップ、ポリシーではありません。"
    },
    {
      "id": "e1-12",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある旅行代理店のボットは、処理する前に顧客の音声メッセージをテキストに変換する必要があります。ツールとして使うべき事前構築済み API はどれですか。",
      "options": [
        "Text-to-Speech API",
        "Cloud Vision API",
        "Translation API",
        "Speech-to-Text API"
      ],
      "answer": [
        3
      ],
      "explanation": "Speech-to-Text は音声をテキストに書き起こします。Text-to-Speech はその逆、Vision は画像を分析し、Translation は言語を変換します。"
    },
    {
      "id": "e1-13",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるプロンプトは「あなたは通信会社の経験豊富な顧客維持のスペシャリストです」で始まります。使われている手法はどれですか。",
      "options": [
        "ReAct",
        "フューショットプロンプティング",
        "ロールプロンプティング",
        "グラウンディング"
      ],
      "answer": [
        2
      ],
      "explanation": "モデルにペルソナを与えるのはロールプロンプティングです。例（フューショット）、ツールの行動（ReAct）、外部ソース（グラウンディング）はありません。"
    },
    {
      "id": "e1-14",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "生成 AI ランドスケープで、独自の TPU はどのレイヤーに属しますか。",
      "options": [
        "アプリケーション",
        "インフラストラクチャ",
        "エージェント",
        "プラットフォーム"
      ],
      "answer": [
        1
      ],
      "explanation": "TPU はコンピューティングのハードウェアであり、インフラストラクチャレイヤーです。アプリケーションはエンドユーザー向け製品、エージェントはツールで行動し、プラットフォームはモデルへのアクセスとガバナンスを提供します。"
    },
    {
      "id": "e1-15",
      "domain": 2,
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Gemini Enterprise の中心となる機能はどれですか。2 つ選んでください。",
      "options": [
        "接続されたシステムの社内データを横断した検索",
        "独自設計の TPU チップ",
        "ノーコードのエージェントを含む、社員向け AI エージェントの利用と構築",
        "コンタクトセンターでの電話のルーティング",
        "AutoML による画像分類器の学習"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Gemini Enterprise の中心は、社内データに対するマルチモーダル検索と社員向けエージェントです。TPU はインフラ、通話のルーティングは CCaaS、AutoML は Agent Platform にあります。"
    },
    {
      "id": "e1-16",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "提案書作成を速める生成 AI のパイロットを始める前に、後で効果を証明するためにチームは何を記録すべきですか。",
      "options": [
        "現在の提案書作成時間と受注率のベースライン",
        "利用可能なモデルの数",
        "GPU の種類",
        "プロンプトテンプレートの一覧"
      ],
      "answer": [
        0
      ],
      "explanation": "現在のパフォーマンスのベースラインがあれば、パイロット後の結果と比較できます。モデルの数、ハードウェア、テンプレートではビジネスへの効果は測れません。"
    },
    {
      "id": "e1-17",
      "domain": 1,
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "あるモデルは、配達がより速く完了するたびに報酬を受け取ることで、倉庫ロボットの経路を推奨することを学習します。これはどの手法ですか。",
      "options": [
        "教師あり学習",
        "教師なし学習",
        "強化学習",
        "プロンプトチューニング"
      ],
      "answer": [
        2
      ],
      "explanation": "行動に対する報酬から学ぶのは強化学習です。教師あり学習にはラベルが必要、教師なし学習はラベルなしでパターンを見つけ、プロンプトチューニングは基盤モデルを適応させる手法です。"
    },
    {
      "id": "e1-18",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある行政機関は、市民がウェブサイトで自然言語の質問をし、公開しているガイダンスのページだけに基づいたリンク付きの回答を受け取れるようにしたいと考えています。どのサービスが適していますか。",
      "options": [
        "Agent Search",
        "Gemini for Google Workspace",
        "AI Hypercomputer",
        "Imagen"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Search は、組織自身のコンテンツに対する検索と、引用付きのグラウンディングされた生成 AI の回答を提供します。Workspace は社員向け、Hypercomputer はインフラ、Imagen は画像を作ります。"
    },
    {
      "id": "e1-19",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある金融リサーチアシスタントは、外部プロバイダーからライセンス供与された市場データと、自社のリサーチノートを組み合わせなければなりません。関わるグラウンディングのソースはどれですか。",
      "options": [
        "世界のデータのみ",
        "グラウンディングは関わらない",
        "サードパーティのデータのみ",
        "ファーストパーティとサードパーティのデータ"
      ],
      "answer": [
        3
      ],
      "explanation": "自社のノートはファーストパーティのデータ、ライセンス供与されたプロバイダーのフィードはサードパーティのデータです。世界のデータとは、ウェブ検索結果のような公開情報のことです。"
    },
    {
      "id": "e1-20",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Google Cloud が AI 開発を民主化していることを最もよく示す例はどれですか。",
      "options": [
        "どのモデルを使うにも博士号を持つチームを必要とする",
        "ビジネスチームが使える事前学習済み API とノーコードツールを提供する",
        "オンプレミスのハードウェアだけを販売する",
        "1 つのモデルへのアクセスに限定する"
      ],
      "answer": [
        1
      ],
      "explanation": "事前学習済み API、ローコード・ノーコードツールにより専門家でなくても AI を使えることが、民主化の意味です。他の選択肢はアクセスを制限しています。"
    },
    {
      "id": "e1-21",
      "domain": 1,
      "skill": "1.1.4",
      "type": "single",
      "difficulty": "easy",
      "question": "あるエンジニアリングチームは、AI にコードを提案させ、単体テストを書かせ、古いコードベースを説明させたいと考えています。これは主にどの生成 AI ユースケースのカテゴリですか。",
      "options": [
        "動画生成",
        "画像生成",
        "データのラベル付け",
        "コード生成"
      ],
      "answer": [
        3
      ],
      "explanation": "コードの提案、テストの作成、コードの説明は、コードの生成と理解です。他のカテゴリは当てはまりません。"
    },
    {
      "id": "e1-22",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "誰かがモデルのチューニングに使うデータセットに、誤ったラベルの例をひそかに混入させ、後でモデルが誤動作するようにしました。これはどの脅威ですか。",
      "options": [
        "プロンプトインジェクション",
        "ハルシネーション",
        "データポイズニング",
        "ドリフト"
      ],
      "answer": [
        2
      ],
      "explanation": "学習データの改ざんはデータポイズニングです。プロンプトインジェクションは実行時の入力を狙い、ハルシネーションには攻撃者がおらず、ドリフトは自然な変化です。"
    },
    {
      "id": "e1-23",
      "domain": 2,
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるチームは、Gemma、Gemini、パートナーモデルを並べて比較し、選んだものをエンタープライズの制御付きでデプロイしたいと考えています。どこから始めるべきですか。",
      "options": [
        "Gemini アプリ",
        "Agent Platform の Model Garden",
        "Conversational Insights",
        "Google Workspace の管理コンソール"
      ],
      "answer": [
        1
      ],
      "explanation": "Model Garden は、ファーストパーティ、パートナー、オープンのモデルを発見、テスト、デプロイするためのカタログです。他はエンドユーザー、分析、管理のツールです。"
    },
    {
      "id": "e1-24",
      "domain": 1,
      "skill": "1.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある会社は、製品動画を分析し、話されている音声を聞き取り、テキストで質問に答えられる 1 つのマネージドモデルを求めています。どのファミリーが最も適していますか。",
      "options": [
        "Gemini",
        "Imagen",
        "Veo",
        "AutoML"
      ],
      "answer": [
        0
      ],
      "explanation": "Gemini はネイティブにマルチモーダルで、動画、音声、テキストをまとめて理解できます。Imagen と Veo は画像と動画を生成し、AutoML はカスタムモデルを学習します。"
    },
    {
      "id": "e1-25",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "期待される回答付きのプロンプトの固定評価セットを保持する主な目的は何ですか。",
      "options": [
        "ストレージのコストを減らすため",
        "TPU を学習させるため",
        "モデル、プロンプト、設定を変更したときに品質を確実に比較するため",
        "モニタリングを完全に置き換えるため"
      ],
      "answer": [
        2
      ],
      "explanation": "固定の評価セットがあれば、展開前に変更で品質が向上したか低下したかを測定できます。ストレージの削減、ハードウェアの学習、モニタリングの置き換えにはなりません。"
    },
    {
      "id": "e1-26",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "エージェント設計における関数呼び出しとは何ですか。",
      "options": [
        "モデルが定義済みの関数への構造化されたリクエストを出力し、それをアプリケーションが実行する",
        "モデルの創造性を高める方法",
        "課金方法",
        "拡散モデルの一種"
      ],
      "answer": [
        0
      ],
      "explanation": "関数呼び出しでは、モデルが定義済みの関数と引数を選び、アプリケーションがそれを実行して結果を返します。創造性の設定、課金方法、モデルの種類ではありません。"
    },
    {
      "id": "e1-27",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるチームは、必要なデータが 1 つの部門しかアクセスできないシステムにあり、アクセス申請に何か月もかかるため、AI プロジェクトを始められません。問題となっているデータの特性はどれですか。",
      "options": [
        "形式",
        "関連性",
        "完全性",
        "可用性（アクセス性）"
      ],
      "answer": [
        3
      ],
      "explanation": "データは存在するのに届かないので、可用性／アクセス性の問題です。形式、関連性、完全性はデータそのものの性質を表します。"
    },
    {
      "id": "e1-28",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある会社は、AI を組み込んだ形で、チャネルを横断して通話とチャットをルーティングするコンタクトセンター全体をクラウドに移行したいと考えています。どのサービスが適していますか。",
      "options": [
        "Agent Search",
        "Google Cloud Contact Center as a Service",
        "Gemini アプリ",
        "Model Garden"
      ],
      "answer": [
        1
      ],
      "explanation": "CCaaS は、やり取りのルーティングと管理を行うクラウドコンタクトセンタープラットフォームです。他はコンタクトセンターを運営するものではありません。"
    },
    {
      "id": "e1-29",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある IT ヘルプデスクのエージェントは、管理システムでユーザーのデバイスの状態を確認し、結果について推論し、必要ならパスワードをリセットしなければなりません。この振る舞いの根底にあるプロンプトパターンはどれですか。",
      "options": [
        "ゼロショットプロンプティング",
        "ワンショットプロンプティング",
        "ロールプロンプティング",
        "ReAct"
      ],
      "answer": [
        3
      ],
      "explanation": "ReAct は推論とツールの行動・観察を交互に行うパターンで、エージェントが調べて行動するために使います。他の手法はツールを伴いません。"
    },
    {
      "id": "e1-30",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある小売業者は、価格エンジン、ロイヤルティデータ、在庫システムを独自のワークフローで組み合わせた、差別化されたショッピングアシスタントを求めています。強力な開発チームがあります。どのアプローチが適していますか。",
      "options": [
        "Gemini アプリだけを使う",
        "TPU を追加購入し、他には何もしない",
        "Agent Platform でカスタムエージェントを構築する",
        "Conversational Insights を使う"
      ],
      "answer": [
        2
      ],
      "explanation": "社内システムを横断する独自の差別化されたワークフローで、開発者もいるなら、Agent Platform での構築が適しています。一般消費者向けアプリはそれらのシステムを統合できず、ハードウェアだけではソリューションにならず、Insights は分析ツールです。"
    },
    {
      "id": "e1-31",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "プロンプトチューニングは何をしますか。",
      "options": [
        "モデルのすべてのパラメータをゼロから再学習する",
        "例から小さなプロンプトパラメータの集合を学習し、モデルを効率的に適応させる",
        "モデルを実行するハードウェアを変更する",
        "プロンプトから個人データを削除する"
      ],
      "answer": [
        1
      ],
      "explanation": "プロンプトチューニングは、モデル全体を再学習する代わりに小さな「ソフトプロンプト」を学習する、パラメータ効率の良い方法です。ハードウェアの変更やデータの匿名化は行いません。"
    },
    {
      "id": "e1-32",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "社員は、AI に Gmail の長いメールのやり取りを要約させ、スライドでプレゼンテーションの最初の下書きを作らせたいと考えています。これ向けに設計されたサービスはどれですか。",
      "options": [
        "Gemini for Google Workspace",
        "Agent Assist",
        "Document AI",
        "Cloud Run"
      ],
      "answer": [
        0
      ],
      "explanation": "Gemini for Google Workspace は、Gmail、スライド、その他の Workspace アプリに AI を組み込みます。Agent Assist はコンタクトセンターの担当者を支援し、Document AI は文書のデータを抽出し、Cloud Run はコードをホストします。"
    },
    {
      "id": "e1-33",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "ある会社の商品価格は毎日変わります。アシスタントには常に最新の価格を伝えてほしいと考えています。ここでファインチューニングより RAG が適している理由は何ですか。",
      "options": [
        "RAG はモデルを大きくする",
        "Google Cloud ではファインチューニングができない",
        "RAG は回答時に最新のデータを検索するので、更新に再学習が不要",
        "ファインチューニングは必ずハルシネーションを増やす"
      ],
      "answer": [
        2
      ],
      "explanation": "RAG は回答時に最新の情報を調べるため、データの変化にはソースを更新するだけで対応できます。ファインチューニングは知識を重みに組み込むため、頻繁な再学習が必要になります。ファインチューニングは利用可能で、RAG はモデルを大きくせず、ファインチューニングが必ずハルシネーションを増やすわけでもありません。"
    },
    {
      "id": "e1-34",
      "domain": 1,
      "skill": "1.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "ML ライフサイクルのデータ準備段階に属する活動はどれですか。2 つ選んでください。",
      "options": [
        "重複や不整合のあるレコードを削除する",
        "エンドポイントの背後でモデルを提供する",
        "例に正しいカテゴリのラベルを付ける",
        "本番環境のドリフトを監視する",
        "古いモデルのバージョンを廃止する"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "データのクリーニングとラベル付けは準備段階の作業です。提供はデプロイ、監視とバージョンの廃止はモデル管理に属します。"
    },
    {
      "id": "e1-35",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある役員が、Google がなぜ新しい AI 機能をすばやく市場に出せるのかを尋ねています。最もよく答えている強みはどれですか。",
      "options": [
        "Google の AI ファーストのアプローチと、AI 研究への長年の投資",
        "Google はハードウェアだけを販売している",
        "Google Cloud にはパートナーエコシステムがない",
        "Google はオンプレミスでのデプロイを必須としている"
      ],
      "answer": [
        0
      ],
      "explanation": "Google の AI ファースト戦略と研究（例：Transformer アーキテクチャ）は直接製品に反映されます。他の記述は誤りです。"
    },
    {
      "id": "e1-36",
      "domain": 4,
      "skill": "4.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある会社は、顧客が人間ではなく AI とチャットしていることがわかるようにしたいと考えています。これはどの責任ある AI の原則を支えますか。",
      "options": [
        "データポイズニングの防止",
        "スケーラビリティ",
        "レイテンシの削減",
        "透明性"
      ],
      "answer": [
        3
      ],
      "explanation": "AI の利用を開示することは透明性です。スケーラビリティとレイテンシは運用上の性質で、ポイズニングの防止はセキュリティです。"
    },
    {
      "id": "e1-37",
      "domain": 2,
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "hard",
      "question": "規制対象の保険会社が、Gemini で保険金請求アシスタントのプロトタイプを作りたいと考えていますが、プロトタイプでは実際の顧客データを使い、会社の Google Cloud IAM とデータガバナンスのポリシーに従わなければなりません。チームはどのツールを使うべきですか。",
      "options": [
        "個人アカウントでの Google AI Studio",
        "Agent Platform の Agent Studio",
        "一般消費者向けの Gemini アプリ",
        "Veo"
      ],
      "answer": [
        1
      ],
      "explanation": "エンタープライズのセキュリティ、IAM、ガバナンスが重要な場合は、Google Cloud の Agent Studio が適切です。Google AI Studio はエンタープライズ要件のない簡単なプロトタイプに向いており、一般消費者向けアプリと Veo は合いません。"
    },
    {
      "id": "e1-38",
      "domain": 3,
      "skill": "3.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "子ども向けの教育アプリは、有害なコンテンツの生成を強く避けなければなりません。最も直接的に関係する設定はどれですか。",
      "options": [
        "top-p",
        "コンテキストウィンドウ",
        "最大出力トークン数",
        "安全性設定"
      ],
      "answer": [
        3
      ],
      "explanation": "安全性設定は、有害なコンテンツのカテゴリをブロックするしきい値を設定します。top-p はランダム性、出力トークンは長さ、コンテキストウィンドウは入力サイズに影響します。"
    },
    {
      "id": "e1-39",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "生成 AI ランドスケープのレイヤーについて、ビジネス戦略の観点で最も正確な記述はどれですか。",
      "options": [
        "エージェントはインフラの下にある",
        "すべての会社が独自のインフラを構築しなければならない",
        "上位レイヤー（アプリケーション）は価値実現が早いが制御は少なく、下位レイヤーは制御が大きいが手間も多い",
        "プラットフォームレイヤーは一般消費者専用である"
      ],
      "answer": [
        2
      ],
      "explanation": "スタックの上位で購入すれば速いが制御は少なく、下位で構築すれば制御は得られるが手間が増えます。ほとんどの企業はインフラを構築せず、エージェントはプラットフォームの上にあり、プラットフォームは開発者向けです。"
    },
    {
      "id": "e1-40",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "新人のコンタクトセンタースタッフは通話中に答えを見つけるのに苦労しており、対応時間が長くなっています。リアルタイムで提案を与える機能はどれですか。",
      "options": [
        "Conversational Insights",
        "Agent Assist",
        "Imagen",
        "Gemma"
      ],
      "answer": [
        1
      ],
      "explanation": "Agent Assist は人間のエージェントにリアルタイムの提案とナレッジを提供します。Insights は通話後の分析で、Imagen と Gemma はモデルです。"
    },
    {
      "id": "e1-41",
      "domain": 3,
      "skill": "3.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "ある生成 AI ツールは、医師が患者の退院時サマリーを起案するのを支援します。最も適切な実践はどれですか。2 つ選んでください。",
      "options": [
        "下書きを患者の実際の記録にグラウンディングする",
        "時間を節約するため、レビューせずに下書きを患者に送る",
        "臨床医によるレビューと承認を必須にする（ヒューマンインザループ）",
        "より創造的なサマリーのために temperature を上げる",
        "すべてのロギングを削除する"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "実際の記録へのグラウンディングはハルシネーションを減らし、臨床医のレビューは患者を守ります。レビューの省略、創造性の向上、ログの削除はリスクを高めます。"
    },
    {
      "id": "e1-42",
      "domain": 1,
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "hard",
      "question": "ある防衛関連企業は、すべてのデータとモデルを自社の隔離された環境内に置き、モデルの重みを完全に制御したいと考えています。最も適した選択はどれですか。",
      "options": [
        "自社でホストする Gemma のようなオープンモデル",
        "一般消費者向けのチャットボット",
        "Google 検索によるグラウンディング",
        "セキュリティは選定要素ではないので、どのモデルでもよい"
      ],
      "answer": [
        0
      ],
      "explanation": "セキュリティと制御の要件は、自社でホストしファインチューニングできるオープンモデルを示しています。一般消費者向けチャットボットやウェブのグラウンディングはデータを外部に送り、セキュリティは重要な選定要素です。"
    },
    {
      "id": "e1-43",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある業務部長は、技術者でないスタッフが、複数の業務システムからデータを集めて週次レポートを起案する簡単なエージェントを、IT の一元的なガバナンスのもとで作れるようにしたいと考えています。どのサービスが適していますか。",
      "options": [
        "TPU",
        "Cloud Vision API",
        "Gemini Enterprise",
        "Google Cloud API ライブラリ"
      ],
      "answer": [
        2
      ],
      "explanation": "Gemini Enterprise では、社員が社内データに接続され一元管理されたエージェントを、ノーコードのものも含めて利用・構築できます。他の選択肢は構成要素であり、職場向けのエージェント製品ではありません。"
    },
    {
      "id": "e1-44",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "給与データを処理するモデルのエンドポイントを財務チームだけが呼び出せるようにするために、最も直接的に使う Google Cloud の機能はどれですか。",
      "options": [
        "Identity and Access Management（IAM）",
        "Model Garden",
        "フューショットプロンプティング",
        "Agent Search"
      ],
      "answer": [
        0
      ],
      "explanation": "IAM は誰がどのリソースにアクセスできるかを制御します。Model Garden はカタログ、フューショットはプロンプトの手法、Agent Search は検索サービスです。"
    },
    {
      "id": "e1-45",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "パイロットが成功した後、組織全体に生成 AI を拡大するための最善の次のステップはどれですか。",
      "options": [
        "研修なしで一斉に全社展開する",
        "すぐに全スタッフを置き換える",
        "結果の測定をやめる",
        "実証済みのユースケースを、チェンジマネジメント、研修、継続的な監視とともに拡大する"
      ],
      "answer": [
        3
      ],
      "explanation": "拡大は、研修、チェンジマネジメント、継続的な測定に支えられた実証済みのユースケースで最もうまくいきます。他の選択肢は人、リスク、根拠を無視しています。"
    }
  ]
});
