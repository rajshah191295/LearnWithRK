/* Domain 2: Google Cloud's gen AI offerings (~35%). Our own writing (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "Google Cloud の生成 AI サービス",
  "weight": 35,
  "summary": "セクション 2 は最大のセクションです。企業が生成 AI のために Google Cloud を選ぶ理由（AI ファーストの研究、エンタープライズ対応のプラットフォーム、オープンなアプローチ、AI 最適化インフラ）、そして何よりも、どのサービスがどのニーズに合うかが問われます。社員向けの既製ツール（Gemini アプリ、Google Workspace の Gemini、Gemini Enterprise）、顧客体験向けのサービス（Agent Search、Customer Engagement Suite）、開発者向けツール（Agent Platform、Model Garden、RAG サービス、エージェントのツール、Agent Studio、Google AI Studio）です。「どの製品を使うべきか？」というシナリオでは、ニーズを満たす最小の手間の選択肢が正解です。",
  "objectives": [
    "Google Cloud の強みを説明できる：AI ファーストのアプローチ、エンタープライズ対応、エコシステム、オープンなアプローチ、データの管理。",
    "AI 最適化インフラを説明できる：AI Hypercomputer、TPU、GPU、グローバルなデータセンター。",
    "社員の生産性ニーズを、Gemini アプリ（Gems を含む）、Google Workspace の Gemini、Gemini Enterprise に対応付けられる。",
    "顧客体験のニーズを、Agent Search と Customer Engagement Suite（Conversational Agents、Agent Assist、Conversational Insights、Contact Center as a Service）に対応付けられる。",
    "Agent Platform が開発者に提供するもの（Model Garden、Agent Studio、AutoML、RAG サービス、カスタムエージェント）を説明できる。",
    "エージェントがツール（拡張機能、関数、データストア、プラグイン）をどう使うかを説明し、ツールとして使われる Google Cloud サービスと事前構築済み AI API を挙げられる。",
    "Agent Studio と Google AI Studio のどちらを使うか判断できる。"
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "生成 AI 分野における Google Cloud の強みを説明する。",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Describe Google's AI-first approach, enterprise-ready platform, comprehensive ecosystem, open approach and data control.",
          "title": "生成 AI に Google Cloud を選ぶ理由",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "試験では、Google Cloud が生成 AI の強力なパートナーである理由をビジネスの言葉で説明できることが求められます。繰り返し出てくるテーマは 5 つです：**AI ファーストの研究**、**エンタープライズ対応のプラットフォーム**、**包括的なエコシステム**、**オープンなアプローチ**、**顧客によるデータの管理**。"
            },
            {
              "type": "table",
              "headers": [
                "強み",
                "ビジネスにとっての意味"
              ],
              "rows": [
                [
                  "AI ファーストのアプローチ",
                  "数十年にわたる Google の研究（例：現代の LLM が使う Transformer アーキテクチャ）が、すばやく製品に反映されます。"
                ],
                [
                  "エンタープライズ対応",
                  "責任ある、安全、プライベート、信頼性が高く、スケーラブル：組み込みのセキュリティ制御、コンプライアンス、リージョンの選択肢、SLA。"
                ],
                [
                  "包括的なエコシステム",
                  "生成 AI が Workspace、検索、Android、Cloud など Google の製品全体に統合されているため、人々が既に働いている場所で価値が生まれます。"
                ],
                [
                  "オープンなアプローチ",
                  "Model Garden での Google、パートナー、オープンのモデルの選択肢、Agent Development Kit などのオープンなフレームワーク、オープンなエージェント標準への対応により、ロックインを避けられます。"
                ],
                [
                  "データの管理",
                  "プロンプトとデータは顧客のものです。エンタープライズ規約では、顧客データは許可なく Google のモデルの学習に使われないとされています。ガバナンスとアクセス制御も備えています。"
                ]
              ]
            },
            {
              "type": "h",
              "text": "AI の民主化"
            },
            {
              "type": "ul",
              "items": [
                "**ノーコード・ローコードツール**（例：Gemini Enterprise でのエージェント構築、AutoML）により、ビジネスチームは高度な ML スキルなしで構築できます。",
                "**事前学習済みモデルと API**（Vision、Speech-to-Text、Translation、Natural Language、Document AI）により、API 呼び出しだけで機能を利用できます。",
                "**事前構築済みでカスタマイズ可能なソリューション**により、価値実現までの時間が短くなります。"
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "問題文がロックインを懸念していたり、Google 以外のモデルを求めていたりする場合は、「オープンなアプローチ」と Model Garden が鍵です。データが公開モデルの学習に使われることを懸念している場合は、Google Cloud のエンタープライズ向けデータに関する約束と制御が答えです。"
            },
            {
              "type": "scenario",
              "situation": "ある病院グループは、AI ツールに入力した患者データが公開モデルの学習に使われることを恐れています。",
              "question": "この懸念に対応する Google Cloud の強みはどれですか。",
              "answer": "エンタープライズ対応とデータの管理です。Google Cloud のエンタープライズ規約では、顧客データは許可なく Google の基盤モデルの学習に使われず、セキュリティ、プライバシー、アクセス制御で保護されます。それでもリーダーは個々の製品の規約を確認し、ガバナンスを整備すべきです。"
            }
          ],
          "keyTerms": [
            {
              "term": "AI ファースト",
              "def": "AI の研究と機能を製品の中心に据える Google の戦略。"
            },
            {
              "term": "オープンなアプローチ",
              "def": "ベンダーロックインを避けるため、モデル、フレームワーク、標準の選択肢を提供すること。"
            },
            {
              "term": "エンタープライズ対応",
              "def": "セキュリティ、プライバシー、信頼性、規模、責任ある利用というビジネスのニーズを満たすこと。"
            },
            {
              "term": "AI の民主化",
              "def": "ノーコードツール、事前学習済みモデル、API により、専門家でなくても AI を使えるようにすること。"
            }
          ],
          "examTips": [
            "ガイドにあるエンタープライズ対応の 5 つの言葉を覚えましょう：責任ある、安全、プライベート、信頼性、スケーラブル。"
          ],
          "sources": [
            {
              "title": "Google Cloud：Gemini エンタープライズプラットフォーム",
              "url": "https://cloud.google.com/vertex-ai"
            },
            {
              "title": "Google Cloud：責任ある AI",
              "url": "https://cloud.google.com/responsible-ai"
            }
          ]
        },
        {
          "id": "2.1.2",
          "skill": "Identify the components and benefits of Google Cloud's AI-optimized infrastructure (AI Hypercomputer, TPUs, GPUs, data centers).",
          "title": "AI 最適化インフラ：TPU、GPU、AI Hypercomputer",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "基盤モデルの学習と提供には膨大な計算能力が必要です。Google Cloud の強みは、AI のためにエンドツーエンドで設計されたインフラです。"
            },
            {
              "type": "table",
              "headers": [
                "コンポーネント",
                "内容",
                "メリット"
              ],
              "rows": [
                [
                  "TPU（Tensor Processing Unit）",
                  "Google が独自設計した機械学習用チップ",
                  "大規模モデルの学習と提供における高い性能とコスト効率。Google は自社モデルにも TPU を使っています"
                ],
                [
                  "GPU",
                  "Google Cloud で提供されるグラフィックプロセッサ（例：NVIDIA 製）",
                  "柔軟性と幅広いフレームワーク対応"
                ],
                [
                  "AI Hypercomputer",
                  "ハードウェア（TPU、GPU、ストレージ、ネットワーク）、オープンなソフトウェア、柔軟な利用形態を組み合わせた統合スーパーコンピューティングアーキテクチャ",
                  "部品を自分で組み合わせるよりも、ドルあたりの性能が高く、スケーリングも容易"
                ],
                [
                  "グローバルなデータセンターとネットワーク",
                  "Google の世界規模のインフラ",
                  "規模、低レイテンシ、リージョンの選択肢、信頼性"
                ]
              ]
            },
            {
              "type": "p",
              "text": "リーダーにとってのメッセージはビジネスレベルです。専用設計のインフラは学習と推論のコストを下げ、需要に応じてワークロードを拡張でき、ハードウェアを購入する代わりに使った分だけ支払えます。"
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "「Google が独自設計した ML 用チップ」＝TPU。「AI のためのハードウェア、ソフトウェア、利用モデルの統合システム」＝AI Hypercomputer。"
            },
            {
              "type": "scenario",
              "situation": "ある研究会社は独自の大規模モデルの学習を計画しており、計算コストとハードウェア購入にかかる時間を心配しています。",
              "question": "リーダーは Google Cloud の何を強調すべきでしょうか。",
              "answer": "AI Hypercomputer を通じた TPU と GPU へのオンデマンドアクセスです。ハードウェアの先行購入が不要で、学習時に拡張して終われば縮小でき、Google 独自の TPU によるドルあたり性能のメリットがあります。"
            }
          ],
          "keyTerms": [
            {
              "term": "TPU",
              "def": "Tensor Processing Unit：機械学習ワークロード向けに作られた Google 独自のチップ。"
            },
            {
              "term": "GPU",
              "def": "Graphics Processing Unit。AI の学習と推論の高速化に広く使われています。"
            },
            {
              "term": "AI Hypercomputer",
              "def": "AI 最適化されたハードウェア、ソフトウェア、利用オプションを統合した Google Cloud のアーキテクチャ。"
            }
          ],
          "examTips": [
            "インフラに関する問題は、チップの仕様ではなくビジネス上のメリット（コスト、規模、速度）を問うものです。"
          ],
          "sources": [
            {
              "title": "Google Cloud TPU",
              "url": "https://cloud.google.com/tpu"
            },
            {
              "title": "Google Cloud AI Hypercomputer",
              "url": "https://cloud.google.com/ai-hypercomputer"
            }
          ]
        }
      ]
    },
    {
      "id": "2.2",
      "title": "Google Cloud の事前構築済み生成 AI サービスが AI を活用した業務をどう実現するかを説明する。",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Recognize the functionality, use cases and value of the Gemini app (including Gems) and Gemini for Google Workspace.",
          "title": "Gemini アプリ、Gems、Google Workspace の Gemini",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "生成 AI の価値を最も早く得る方法は完成品を使うことです。そのうち 2 つは、日常業務を行う個人やチーム向けです。"
            },
            {
              "type": "h",
              "text": "Gemini アプリ"
            },
            {
              "type": "p",
              "text": "**Gemini アプリ**は、ウェブとモバイルで使える Google の対話型 AI アシスタントです。文章作成、ブレインストーミング、ファイルや画像の分析、調査ができます。有料プラン（試験ガイドでは **Gemini Advanced** という名前）では、より高性能なモデルや機能を利用できます。**Gems** は、「ブランドボイスの編集者」や「会議準備のコーチ」のように、繰り返し行うタスクのためにユーザーが指示（必要に応じてファイルも）を設定した Gemini のカスタム版です。"
            },
            {
              "type": "h",
              "text": "Google Workspace の Gemini"
            },
            {
              "type": "p",
              "text": "**Gemini for Google Workspace** は、Gemini を人々が既に使っているアプリに組み込みます。Gmail やドキュメントでの下書き、スライドや画像の作成、スプレッドシートでのデータ整理、Meet でのメモ取りと要約、ドライブのファイル全体への質問などです。価値は、Workspace のエンタープライズ向けセキュリティと管理機能のもと、既存のワークフローの中で時間を節約できることにあります。"
            },
            {
              "type": "table",
              "headers": [
                "ニーズ",
                "最適な選択"
              ],
              "rows": [
                [
                  "アイデア出しや調査のための汎用 AI アシスタントが欲しい個人",
                  "Gemini アプリ"
                ],
                [
                  "毎回同じ指示を使う、繰り返しの個人タスク",
                  "Gem"
                ],
                [
                  "社員が既に使っているツールで、メールの下書き、会議の要約、文書作成をする",
                  "Google Workspace の Gemini"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "問題文に「社員は既に Gmail、ドキュメント、Meet を使っていて、『普段の作業場所で』支援を求めている」とあれば、Gemini for Google Workspace を選びます。「1 人のユーザーが毎日同じ指示を繰り返している」とあれば Gems です。"
            },
            {
              "type": "scenario",
              "situation": "ある営業マネージャーは毎朝、通話メモを会社のスタイルでフォローアップメールに変えるために、同じ長い指示を Gemini アプリに貼り付けています。",
              "question": "この繰り返しの手間を省く機能はどれでしょうか。",
              "answer": "その指示（と社内スタイルの例）で Gem を作成します。そうすれば Gem が毎回、貼り直さずにそれを適用します。"
            }
          ],
          "keyTerms": [
            {
              "term": "Gemini アプリ",
              "def": "文章作成、調査、分析、アイデア出しのための Google の対話型 AI アシスタント。"
            },
            {
              "term": "Gems",
              "def": "特定のタスクのために独自の指示で設定した、再利用可能な Gemini のカスタム版。"
            },
            {
              "term": "Gemini for Google Workspace",
              "def": "Gmail、ドキュメント、スプレッドシート、スライド、Meet、ドライブに組み込まれた Gemini の機能。"
            }
          ],
          "examTips": [
            "Workspace＝既存の生産性アプリ内の AI、Gemini アプリ＝単独のアシスタント、Gems＝保存されたカスタムアシスタント。"
          ],
          "sources": [
            {
              "title": "Gemini：Gems の概要",
              "url": "https://gemini.google/overview/gems/"
            },
            {
              "title": "Google Workspace：AI 機能",
              "url": "https://workspace.google.com/solutions/ai/"
            }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "Recognize the functionality, use cases and value of Gemini Enterprise (multimodal search across company data, agents and custom agent capabilities).",
          "title": "Gemini Enterprise：会社全体のための AI",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "**Gemini Enterprise** は、Google Cloud の職場向けエージェントプラットフォームです。社員が Gemini とチャットし、**社内データを横断して検索**し、業務を完了する **AI エージェント**を使ったり作ったりできる 1 つの場所です。Google Workspace やサードパーティのアプリケーションなど、会社が既に運用しているシステムに接続するため、権限を尊重しながら組織自身の情報に基づいた回答が得られます。"
            },
            {
              "type": "ul",
              "items": [
                "**マルチモーダルなエンタープライズ検索**：1 つ質問するだけで、文書、メール、チケット、その他の接続されたソースから導かれた回答が得られます。",
                "**事前構築済みエージェント**：たとえばディープリサーチや、NotebookLM のような文書理解。",
                "**カスタムエージェント**：ビジネスユーザーはノーコードのデザイナーでエージェントを作成でき、開発者は Agent Platform や Agent Development Kit で構築したエージェントを持ち込めます。",
                "**ガバナンス**：組織全体のエージェントの一元管理、セキュリティ、可視化。"
              ]
            },
            {
              "type": "table",
              "headers": [
                "比較",
                "Workspace の Gemini",
                "Gemini Enterprise"
              ],
              "rows": [
                [
                  "重点",
                  "各 Workspace アプリ内での支援",
                  "多くのシステムを横断する全社的な検索とエージェント"
                ],
                [
                  "データの範囲",
                  "Workspace のコンテンツ",
                  "Workspace と接続されたサードパーティのデータソース"
                ],
                [
                  "エージェント",
                  "限定的",
                  "中心機能：エージェントの利用、構築、ガバナンス"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "note",
              "title": "名前は変わる",
              "text": "Gemini Enterprise は以前のサービスを統合したものです（前身は Google Agentspace）。試験で問われるのはエンタープライズ検索、エージェント、ガバナンスという機能なので、そこに集中しましょう。"
            },
            {
              "type": "scenario",
              "situation": "社員は、CRM、チケット管理ツール、共有ドライブ、人事ポータルに散らばった答えを探すのに何時間も費やしています。COO は、そのすべてを横断して答えを見つけ、定型的な依頼の自動化も手伝う 1 つのアシスタントを求めています。",
              "question": "どのサービスが最も適していますか。",
              "answer": "Gemini Enterprise です。多くの社内データソースに接続してマルチモーダル検索を行い、定型業務のためのエージェントを一元的なガバナンスのもとで利用・構築できます。Workspace の Gemini は Google のアプリ内では役立ちますが、他のシステムにはまたがりません。"
            }
          ],
          "keyTerms": [
            {
              "term": "Gemini Enterprise",
              "def": "エンタープライズデータに接続した、全社的な検索、チャット、エージェントのための Google Cloud の職場向け AI プラットフォーム。"
            },
            {
              "term": "エンタープライズ検索",
              "def": "権限を考慮しながら、組織自身のコンテンツやシステムを横断して検索すること。"
            },
            {
              "term": "ノーコードのエージェントビルダー",
              "def": "開発者でなくても AI エージェントを作成できるビジュアルツール。"
            },
            {
              "term": "NotebookLM",
              "def": "与えたソースを使って回答や要約を行う Google の AI ツール。"
            }
          ],
          "examTips": [
            "「多くのシステムを横断」＋「社員向けエージェント」＝Gemini Enterprise。"
          ],
          "sources": [
            {
              "title": "Google Cloud：Gemini Enterprise",
              "url": "https://cloud.google.com/gemini-enterprise"
            },
            {
              "title": "NotebookLM",
              "url": "https://notebooklm.google/"
            }
          ]
        }
      ]
    },
    {
      "id": "2.3",
      "title": "Google Cloud の生成 AI サービスが顧客体験をどう向上させるかを説明する。",
      "lessons": [
        {
          "id": "2.3.1",
          "skill": "Recognize the functionality and benefits of Google Cloud's external search offerings (Agent Search and Google Search grounding).",
          "title": "顧客向けの検索：Agent Search",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "顧客はウェブサイトやアプリで質問を入力すると、直接的で正確な答えが返ってくることを期待しています。**Agent Search**（Gemini Enterprise Agent Platform 上。以前の資料では **Vertex AI Search**）は、商品カタログ、ヘルプ記事、文書、ウェブサイトなど**組織自身のコンテンツ**に対して、Google 品質の検索と生成 AI の回答を提供します。"
            },
            {
              "type": "ul",
              "items": [
                "ML の専門知識がほとんどなくても、すぐに使える検索とレコメンデーション。",
                "会社のコンテンツにグラウンディングされた引用付きの生成 AI 回答により、ハルシネーションを減らします。",
                "構造化データ（カタログ）と非構造化データ（PDF、ウェブページ）の両方に対応します。",
                "開発者向けの事前構築済み RAG エンジンとしても使えます（レッスン 3.3.1 を参照）。"
              ]
            },
            {
              "type": "p",
              "text": "**Google 検索**は世界の知識をもたらします。モデルを Google 検索でグラウンディングすると、回答に最新の公開情報が反映されます。「当社のポリシーには何と書いてあるか？」には社内コンテンツを、「今、世界で何が起きているか？」には Google 検索を使います。"
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "「ウェブサイトの訪問者が商品や答えを見つけられない」→ Agent Search。「回答に今日の公開情報が必要」→ Google 検索によるグラウンディング。"
            },
            {
              "type": "scenario",
              "situation": "ある家電小売業者のサイト検索は、顧客が「狭い部屋向けの静かな食洗機」のような自然な質問を入力すると、無関係な商品を返します。",
              "question": "何を導入すべきでしょうか。",
              "answer": "商品カタログを対象とした Agent Search です。自然言語の意図を理解し、小売業者が独自の検索 ML を構築しなくても、関連性の高い結果と回答を返します。"
            }
          ],
          "keyTerms": [
            {
              "term": "Agent Search",
              "def": "組織自身のコンテンツを対象とした、Google Cloud のマネージド検索と生成 AI 回答サービス（旧 Vertex AI Search）。"
            },
            {
              "term": "Google 検索によるグラウンディング",
              "def": "モデルの回答を、Google 検索から得た最新の公開ウェブ情報に結び付けること。"
            }
          ],
          "examTips": [
            "自社コンテンツ → Agent Search。公開された最新コンテンツ → Google 検索によるグラウンディング。"
          ],
          "sources": [
            {
              "title": "Google Cloud：エンタープライズ検索（Agent Search）",
              "url": "https://cloud.google.com/enterprise-search"
            },
            {
              "title": "Google Cloud：グラウンディングの概要",
              "url": "https://cloud.google.com/vertex-ai/generative-ai/docs/grounding/overview"
            }
          ]
        },
        {
          "id": "2.3.2",
          "skill": "Recognize the functionality and value of the Customer Engagement Suite (Conversational Agents, Agent Assist, Conversational Insights, Google Cloud Contact Center as a Service).",
          "title": "Customer Engagement Suite",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "コンタクトセンターは、生成 AI の効果が最もわかりやすい分野の 1 つです。Google の **Customer Engagement Suite** は、顧客との会話全体をカバーする 4 つの機能をまとめたものです。"
            },
            {
              "type": "table",
              "headers": [
                "機能",
                "誰を支援するか",
                "何をするか"
              ],
              "rows": [
                [
                  "Conversational Agents",
                  "顧客",
                  "自然言語を理解し、24 時間 365 日リクエストを解決する仮想エージェント（チャットと音声）。必要に応じて生成 AI と制御された決定論的フローを組み合わせます"
                ],
                [
                  "Agent Assist",
                  "人間のエージェント",
                  "通話やチャット中のリアルタイム支援：返信の提案、ナレッジ記事、要約"
                ],
                [
                  "Conversational Insights",
                  "マネージャーとアナリスト",
                  "会話を大規模に分析：トピック、感情、傾向、問い合わせ理由"
                ],
                [
                  "Google Cloud Contact Center as a Service（CCaaS）",
                  "コンタクトセンター全体",
                  "AI を組み込んだ、チャネルを横断して通話とチャットをルーティングするクラウドコンタクトセンタープラットフォーム"
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "Conversational Agents によるセルフサービスは、問い合わせ 1 件あたりのコストと待ち時間を減らします。",
                "Agent Assist は一次解決率を高め、対応時間を短縮します。",
                "Conversational Insights は顧客が問い合わせる理由を明らかにし、根本原因の解決を可能にします。"
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "誰が恩恵を受けるかで対応付けましょう：顧客のセルフサービス → Conversational Agents、通話中の人間のエージェント → Agent Assist、通話後の分析 → Conversational Insights、コンタクトセンターの運営そのもの → CCaaS。"
            },
            {
              "type": "scenario",
              "situation": "コールセンターのマネージャーは、先月なぜ通話量が 30% 増えたのかわかりません。すべての通話の録音と文字起こしがあります。",
              "question": "どの機能がその疑問に答えますか。",
              "answer": "Conversational Insights です。大量の会話を分析し、トピック、感情、問い合わせの要因を明らかにします。Agent Assist は通話中の支援であり、事後の分析には使いません。"
            }
          ],
          "keyTerms": [
            {
              "term": "Customer Engagement Suite",
              "def": "Google Cloud の AI コンタクトセンター機能群：Conversational Agents、Agent Assist、Conversational Insights、CCaaS。"
            },
            {
              "term": "Conversational Agents",
              "def": "チャットや音声で顧客との会話を処理する AI 仮想エージェント。"
            },
            {
              "term": "Agent Assist",
              "def": "人間のコンタクトセンター担当者向けの、リアルタイムの AI 提案と要約。"
            },
            {
              "term": "Conversational Insights",
              "def": "顧客との会話を分析し、トピック、感情、傾向を見つけるアナリティクス。"
            },
            {
              "term": "CCaaS",
              "def": "Contact Center as a Service：クラウドベースのコンタクトセンタープラットフォーム。"
            }
          ],
          "examTips": [
            "4 つの名前と、それぞれが誰に役立つかを覚えましょう。"
          ],
          "sources": [
            {
              "title": "Google Cloud：Customer Engagement Suite",
              "url": "https://cloud.google.com/solutions/customer-engagement-ai"
            },
            {
              "title": "Google Cloud：Agent Assist",
              "url": "https://cloud.google.com/agent-assist"
            },
            {
              "title": "Google Cloud：Conversational Insights",
              "url": "https://cloud.google.com/conversational-insights"
            }
          ]
        }
      ]
    },
    {
      "id": "2.4",
      "title": "Google Cloud が開発者の AI 構築をどう支援するかを説明する。",
      "lessons": [
        {
          "id": "2.4.1",
          "skill": "Recognize the functionality and value of Agent Platform (Model Garden, Agent Search, AutoML), Google Cloud's RAG offerings and building custom agents.",
          "title": "Agent Platform：モデルとエージェントで構築する",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "既製品では足りない場合、開発者は **Gemini Enterprise Agent Platform**（試験ガイドでは **Agent Platform**。**Vertex AI** から発展したもの）で構築します。モデルへのアクセス、カスタマイズ、社内データへのグラウンディング、エージェントの構築、そしてすべてのデプロイとガバナンスを行う Google Cloud の統合プラットフォームです。"
            },
            {
              "type": "table",
              "headers": [
                "コンポーネント",
                "提供されるもの"
              ],
              "rows": [
                [
                  "Model Garden",
                  "Google（Gemini、Gemma、Imagen、Veo）、パートナー、オープンのモデルを見つけ、試し、デプロイするためのカタログ"
                ],
                [
                  "Agent Studio",
                  "プロンプトを試し、モデルを比較し、チューニングやプロトタイプ作成を行うコンソールのワークスペース（旧 Vertex AI Studio）"
                ],
                [
                  "AutoML",
                  "自社データ（画像、表、テキスト）でカスタムモデルを、ほとんどコードを書かずに学習します"
                ],
                [
                  "Agent Search と RAG API",
                  "Agent Search による事前構築済み RAG、またはより細かく制御したい開発者向けの RAG の構成要素"
                ],
                [
                  "エージェントの構築",
                  "カスタムエージェントを構築し（例：オープンソースの Agent Development Kit）、プラットフォーム上でデプロイ、スケール、ガバナンスを行います"
                ],
                [
                  "MLOps とガバナンス",
                  "評価、モニタリング、モデルレジストリ、Feature Store、アクセス制御"
                ]
              ]
            },
            {
              "type": "h",
              "text": "事前構築済み RAG と RAG API"
            },
            {
              "type": "ul",
              "items": [
                "**Agent Search による事前構築済み RAG**：最も速い方法です。取り込み、インデックス作成、検索、ランキングは Google が管理します。",
                "**RAG API**：カスタムパイプラインとより細かな制御のための構成要素（文書処理、エンベディング、ベクトル検索、ランキング、グラウンディングされた生成のチェック）。"
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "「Google 以外も含めて複数のモデルを比較」→ Model Garden。「ML の専門知識なしでカスタム画像分類器を学習」→ AutoML。「最小限のエンジニアリングで自社文書からすばやく回答」→ Agent Search による事前構築済み RAG。"
            },
            {
              "type": "scenario",
              "situation": "あるフィンテック企業の開発者は、顧客の文書を読み、価格設定システムを確認し、融資の提案を起案するエージェントを、本番向けのモニタリングとアクセス制御付きで構築したいと考えています。",
              "question": "どこで構築すべきでしょうか。",
              "answer": "Agent Platform 上で構築します。カスタムエージェントを構築し（例：Agent Development Kit）、価格設定システムと文書データ用のツールを与え、社内データにグラウンディングし、プラットフォームの評価、モニタリング、IAM 制御とともにデプロイします。"
            }
          ],
          "keyTerms": [
            {
              "term": "Agent Platform",
              "def": "Gemini Enterprise Agent Platform：モデル、エージェント、RAG、チューニング、MLOps のための Google Cloud の統合プラットフォーム（旧 Vertex AI）。"
            },
            {
              "term": "Model Garden",
              "def": "Google Cloud 上のファーストパーティ、パートナー、オープンのモデルのカタログ。"
            },
            {
              "term": "Agent Development Kit（ADK）",
              "def": "AI エージェントを構築するための Google のオープンソースフレームワーク。"
            },
            {
              "term": "RAG API",
              "def": "開発者がカスタムの検索拡張生成パイプラインを作るための構成要素。"
            }
          ],
          "examTips": [
            "Agent Platform は「構築する」ときの答え、Gemini Enterprise は「全社で使う」ときの答えです。"
          ],
          "sources": [
            {
              "title": "Google Cloud：Gemini エンタープライズプラットフォーム",
              "url": "https://cloud.google.com/gemini/platform"
            },
            {
              "title": "Google Cloud Model Garden",
              "url": "https://cloud.google.com/model-garden"
            },
            {
              "title": "Agent Development Kit のドキュメント",
              "url": "https://google.github.io/adk-docs/"
            }
          ]
        }
      ]
    },
    {
      "id": "2.5",
      "title": "生成 AI エージェント向けツールの目的と種類を定義する。",
      "lessons": [
        {
          "id": "2.5.1",
          "skill": "Identify how agents use tools (extensions, functions, data stores, plugins), the Google Cloud services and pre-built AI APIs used as tools, and when to use Agent Studio vs Google AI Studio.",
          "title": "エージェントのツールと事前構築済み AI API",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "モデル単体ではテキストを生成することしかできません。**エージェント**は、**ツール**を使って情報を調べ、外部の世界で行動できるようになって初めて役に立ちます。エージェントは目標について推論し、ツールを選び、結果を読み、タスクが終わるまで続けます。"
            },
            {
              "type": "table",
              "headers": [
                "ツールの種類",
                "何をするか",
                "例"
              ],
              "rows": [
                [
                  "拡張機能（Extensions）",
                  "標準的な方法でエージェントを外部 API に接続する",
                  "天気や運航状況の API を呼び出す"
                ],
                [
                  "関数（関数呼び出し）",
                  "モデルが、コードで実行する関数を呼び出すための構造化されたリクエストを出力する",
                  "create_ticket(customer_id, issue)"
                ],
                [
                  "データストア",
                  "回答をグラウンディングするための検索可能な知識をエージェントに与える",
                  "検索用にインデックス化された製品マニュアル"
                ],
                [
                  "プラグイン",
                  "エージェントに新しいスキルを与えるパッケージ化されたアドオン",
                  "カレンダーや CRM のプラグイン"
                ]
              ]
            },
            {
              "type": "h",
              "text": "エージェントがよく使う Google Cloud サービス"
            },
            {
              "type": "ul",
              "items": [
                "**ストレージとデータ**：Cloud Storage（ファイル）、BigQuery、Cloud SQL、Firestore などのデータベース。",
                "**コードの実行**：ツールのエンドポイントをホストする Cloud Run functions（Cloud Functions）と Cloud Run。",
                "**事前構築済み AI API**：Speech-to-Text、Text-to-Speech、Translation API、Document Translation、Document AI（フォームや請求書からデータを抽出）、Cloud Vision（画像分析）、Video Intelligence（動画分析）、Natural Language（感情、エンティティ）。",
                "**Google Cloud API ライブラリ**：チームが API を見つけて有効化するカタログ。"
              ]
            },
            {
              "type": "h",
              "text": "Agent Studio と Google AI Studio"
            },
            {
              "type": "table",
              "headers": [
                "",
                "Agent Studio（Agent Platform 上）",
                "Google AI Studio"
              ],
              "rows": [
                [
                  "対象",
                  "Google Cloud で本番ソリューションを構築する企業",
                  "Gemini ですばやくプロトタイプを作る開発者や個人"
                ],
                [
                  "強み",
                  "エンタープライズ向けセキュリティ、IAM、データガバナンス、チューニング、モデルの選択肢、MLOps",
                  "無料で始められる高速な試行と、Gemini API の API キー"
                ],
                [
                  "選ぶべきとき",
                  "データガバナンス、コンプライアンス、規模、Google Cloud との統合が重要なとき",
                  "アイデアを探る、またはすばやくプロトタイプを作るとき"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "試験のヒント",
              "text": "「スキャンした請求書から項目を抽出」→ Document AI。「通話を文字起こし」→ Speech-to-Text。「エンタープライズ要件のない簡単なプロトタイプ」→ Google AI Studio。「Google Cloud 上で、ガバナンスの効いた本番環境」→ Agent Studio／Agent Platform。"
            }
          ],
          "keyTerms": [
            {
              "term": "ツール（エージェント）",
              "def": "エージェントが情報を得たり行動したりするために呼び出せる外部の機能。"
            },
            {
              "term": "関数呼び出し",
              "def": "モデルが定義済みの関数への構造化された呼び出しを生成し、それをアプリケーションが実行すること。"
            },
            {
              "term": "データストア",
              "def": "エージェントが回答をグラウンディングするために検索する、インデックス化されたコンテンツの集まり。"
            },
            {
              "term": "Document AI",
              "def": "文書から構造化データを抽出する Google Cloud サービス。"
            },
            {
              "term": "Google AI Studio",
              "def": "Gemini モデルですばやくプロトタイプを作り、Gemini API キーを取得するためのウェブツール。"
            }
          ],
          "examTips": [
            "事前構築済み API がぴったり合うならそれを使い、合わない場合にのみカスタムで構築しましょう。"
          ],
          "sources": [
            {
              "title": "Google Cloud AI API",
              "url": "https://cloud.google.com/ai/apis"
            },
            {
              "title": "Google AI Studio",
              "url": "https://aistudio.google.com/"
            },
            {
              "title": "Google Cloud Document AI",
              "url": "https://cloud.google.com/document-ai"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q1",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある CTO は、Google、パートナー、オープンソースのモデルを組み合わせて使い、1 つのプロバイダーのモデルに縛られないようにしたいと考えています。最も直接的に対応する Google Cloud の強みはどれですか。",
      "options": [
        "Gemini for Google Workspace",
        "Conversational Insights",
        "独自設計の TPU",
        "オープンなアプローチと Model Garden によるモデルの選択肢"
      ],
      "answer": [
        3
      ],
      "explanation": "Google Cloud のオープンなアプローチでは、Model Garden でファーストパーティ、パートナー、オープンのモデルを提供しており、ロックインを減らせます。TPU はインフラ、Workspace は生産性製品、Conversational Insights はコンタクトセンターの分析です。"
    },
    {
      "id": "d2-q2",
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "TPU とは何ですか。",
      "options": [
        "ノーコードのエージェントビルダー",
        "機械学習ワークロード向けに Google が独自設計したチップ",
        "Google Cloud の料金プラン",
        "コンタクトセンタープラットフォーム"
      ],
      "answer": [
        1
      ],
      "explanation": "Tensor Processing Unit は、ML モデルの学習と提供のための Google 独自のアクセラレータです。他の選択肢はハードウェアではありません。"
    },
    {
      "id": "d2-q3",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "人事チームは、メールの作成、Meet の通話の要約、ドキュメントでのポリシーの起案に何時間も費やしています。新しいツールなしで AI の支援を受けたいと考えています。最も適しているのはどれですか。",
      "options": [
        "Speech-to-Text API",
        "AutoML",
        "AI Hypercomputer",
        "Gemini for Google Workspace"
      ],
      "answer": [
        3
      ],
      "explanation": "Gemini for Google Workspace は、チームが既に働いている Gmail、Meet、ドキュメントに直接 AI を追加します。AutoML はカスタムモデルを学習し、AI Hypercomputer はインフラ、Speech-to-Text は音声の文字起こしだけを行います。"
    },
    {
      "id": "d2-q4",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "ある会社は、社員が CRM、チケット管理システム、共有ドライブから回答を得られる 1 つのアシスタントに質問でき、コードなしで簡単なエージェントを作れるようにしたいと考えています。どのサービスが適していますか。",
      "options": [
        "Google AI Studio",
        "Cloud Vision API",
        "Gemini Enterprise",
        "Gemma"
      ],
      "answer": [
        2
      ],
      "explanation": "Gemini Enterprise は社内のデータソースに接続して検索を行い、ノーコードツールも含めてユーザーがエージェントを構築・管理できます。Google AI Studio はプロトタイプ用、Cloud Vision は画像分析、Gemma はオープンモデルであり職場向け製品ではありません。"
    },
    {
      "id": "d2-q5",
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるオンライン書店は、独自の検索モデルを構築せずに、顧客が自然言語でカタログを検索して関連性の高い結果を得られるようにしたいと考えています。何を使うべきですか。",
      "options": [
        "Agent Assist",
        "Agent Search",
        "Cloud Run",
        "Conversational Insights"
      ],
      "answer": [
        1
      ],
      "explanation": "Agent Search（旧 Vertex AI Search）は、カタログなど会社自身のコンテンツに対して、Google 品質のマネージド検索を提供します。Agent Assist は人間のエージェントを支援し、Cloud Run はコードをホストし、Conversational Insights は会話を分析します。"
    },
    {
      "id": "d2-q6",
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "通話中、人間のサポート担当者はリアルタイムで回答の提案や関連するナレッジ記事を必要としています。どの機能が適していますか。",
      "options": [
        "Agent Assist",
        "Conversational Agents",
        "Conversational Insights",
        "Document AI"
      ],
      "answer": [
        0
      ],
      "explanation": "Agent Assist は、会話中の人間のエージェントを提案やナレッジで支援します。Conversational Agents は顧客に直接対応し、Conversational Insights は事後に会話を分析し、Document AI は文書を処理します。"
    },
    {
      "id": "d2-q7",
      "skill": "2.3.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "ある銀行は、（1）顧客がいつでも音声で簡単な依頼を解決できるようにし、（2）顧客が問い合わせる主な理由を把握したいと考えています。選ぶべき機能はどれですか。2 つ選んでください。",
      "options": [
        "Conversational Agents",
        "Agent Assist",
        "Conversational Insights",
        "Imagen",
        "AutoML"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Conversational Agents は音声やチャットによるセルフサービスを担い、Conversational Insights は問い合わせ理由や傾向を明らかにします。Agent Assist は簡単な依頼で人間を置き換えるのではなく人間のエージェントを支援するもので、Imagen と AutoML はどちらのニーズにも対応しません。"
    },
    {
      "id": "d2-q8",
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるチームは、プロジェクトで使うモデルを選ぶ前に、Gemini といくつかのオープンモデルやパートナーモデルを比較したいと考えています。Google Cloud のどこを見るべきですか。",
      "options": [
        "Gemini アプリ",
        "Security Command Center",
        "Model Garden",
        "Contact Center as a Service"
      ],
      "answer": [
        2
      ],
      "explanation": "Model Garden は、Agent Platform 上の Google、パートナー、オープンのモデルのカタログです。Security Command Center はセキュリティツール、Gemini アプリはエンドユーザー向けアシスタント、CCaaS はコンタクトセンタープラットフォームです。"
    },
    {
      "id": "d2-q9",
      "skill": "2.4.1",
      "type": "single",
      "difficulty": "medium",
      "question": "データサイエンティストのいない小売業者が、写真から自社の商品の種類を認識するモデルを学習したいと考えています。必要な ML の専門知識が最も少ない選択肢はどれですか。",
      "options": [
        "Agent Platform の AutoML",
        "GPU 上でモデルをゼロから書く",
        "ローカルサーバーで Gemma をファインチューニングする",
        "Google 検索によるグラウンディング"
      ],
      "answer": [
        0
      ],
      "explanation": "AutoML は、ほとんどコードを書かずにラベル付きデータでカスタムモデルを学習します。モデルをゼロから書くことや Gemma のセルフホストには専門知識が必要で、Google 検索によるグラウンディングはウェブの知識を加えるものであり画像分類ではありません。"
    },
    {
      "id": "d2-q10",
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "あるエージェントは、承認に回す前に、数千枚のスキャンした請求書から取引先名、合計金額、支払期日を抽出しなければなりません。最適な事前構築済み API はどれですか。",
      "options": [
        "Translation API",
        "Natural Language API",
        "Text-to-Speech API",
        "Document AI"
      ],
      "answer": [
        3
      ],
      "explanation": "Document AI は請求書などの文書から構造化された項目を抽出します。Natural Language API はテキストの感情やエンティティを分析しますが文書のレイアウトは解析せず、Translation は言語を変換し、Text-to-Speech は音声を生成します。"
    },
    {
      "id": "d2-q11",
      "skill": "2.5.1",
      "type": "single",
      "difficulty": "medium",
      "question": "ある開発者は、エンタープライズのガバナンス要件のない個人的なプロトタイプのために、今日の午後に Gemini のプロンプトをいくつか試したいと考えています。最も簡単な出発点はどれですか。",
      "options": [
        "IAM と VPC を完全に設定した Agent Studio",
        "Google AI Studio",
        "Customer Engagement Suite",
        "AI Hypercomputer"
      ],
      "answer": [
        1
      ],
      "explanation": "Google AI Studio は Gemini ですばやくプロトタイプを作るために設計されています。Agent Studio はエンタープライズのセキュリティ、ガバナンス、Google Cloud との統合が重要な場合に適しています。他の選択肢はプロトタイプ用ツールではありません。"
    },
    {
      "id": "d2-q12",
      "skill": "2.5.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "エージェントがツールを使って外部の世界に働きかける方法はどれですか。2 つ選んでください。",
      "options": [
        "定義済みの関数を呼び出してサポートチケットを作成する",
        "temperature の設定を上げる",
        "製品マニュアルのデータストアを検索する",
        "コンテキストウィンドウを大きくする",
        "より大きなモデルを選ぶ"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "関数呼び出しとデータストアはエージェントのツールで、一方は行動を起こし、もう一方は知識を取得します。temperature、コンテキストウィンドウ、モデルのサイズはモデルの振る舞いを変えますが、エージェントを外部システムに接続するツールではありません。"
    }
  ]
};
