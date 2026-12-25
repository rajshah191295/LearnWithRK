/* PSM I course facts, study roadmap and reference pages. Our own writing; the Scrum Guide (CC BY-SA 4.0)
   is cited and linked, not copied. examInfo facts checked 2026-12 against the official Scrum.org page. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "PSM I",
  "name": "Professional Scrum Master I（Scrum.org）",
  "level": "基礎レベル：Scrum.orgのスクラムマスター認定3段階（PSM I、PSM II、PSM III）の最初",
  "status": "現行。2020年版スクラムガイドに基づく（2026-12確認）",
  "questions": "80問：多肢選択（単一回答）、複数回答、正誤問題",
  "duration": "60分",
  "durationNote": "1問あたり45秒なので、速さが重要です。この講座の模擬試験も同じペースで、60問を45分で解きます。",
  "scoring": "合格点は85%（80問中68問正解）。提出すると結果が表示されます。",
  "passingScore": 865,
  "price": "公式ページで確認してください（長らく1回あたり約200米ドルとされています）",
  "languages": "英語。他の言語は公式ページで確認してください",
  "delivery": "Scrum.orgで購入するパスワードを使うオンライン受験で、監督者なし。資料の参照は可能ですが時間は厳しいです",
  "validity": "無期限。更新料なし",
  "retake": "受験ごとに新しいパスワードが必要です。最新のルールは公式ページで確認してください",
  "officialUrl": "https://www.scrum.org/assessments/professional-scrum-master-i-certification",
  "domains": [
    {
      "n": 1,
      "title": "スクラムの理論、経験主義、価値基準",
      "weight": 20
    },
    {
      "n": 2,
      "title": "スクラムチームとその責任",
      "weight": 18
    },
    {
      "n": 3,
      "title": "スクラムイベント",
      "weight": 18
    },
    {
      "n": 4,
      "title": "作成物と確約",
      "weight": 16
    },
    {
      "n": 5,
      "title": "完成、インクリメント、品質",
      "weight": 10
    },
    {
      "n": 6,
      "title": "奉仕するリーダー、コーチとしてのスクラムマスター",
      "weight": 12
    },
    {
      "n": 7,
      "title": "スクラムのスケーリングの基礎",
      "weight": 6
    }
  ],
  "audience": "スクラムマスター、チームリード、アジャイルコーチ、プロダクトオーナー、そしてスクラムガイドが定義するスクラムをしっかり理解していることを証明したいすべての人。",
  "notes": [
    "これは独立した学習ガイドです。Scrum.orgとは提携しておらず、後援や推奨も受けていません。PSMおよびProfessional Scrum MasterはScrum.orgの商標です。",
    "Scrum.orgはPSM Iの重点分野を挙げていますが、配分は公表していません。この講座の分野の配分は、各トピックがどれくらい重要になりやすいかを反映して私たちが決めた学習用の配分です。公式のものではありません。",
    "試験はスクラムガイドに基づいています。ケン・シュエイバーとジェフ・サザーランドによるスクラムガイドはCC BY-SA 4.0でライセンスされています。この講座はそれを私たち自身の言葉で説明し、scrumguides.orgの原文にリンクしています。",
    "ここにある問題はすべて私たちのオリジナルです。Scrum Openアセスメントや試験の流出問題は使っていません。Scrum Openでもご自身で練習してください。",
    "価格、言語、再受験のルールは変わります。パスワードを購入する前に公式ページで確認してください。"
  ],
  "sources": [
    {
      "title": "Professional Scrum Master I 認定（Scrum.org）、2026-12確認",
      "url": "https://www.scrum.org/assessments/professional-scrum-master-i-certification"
    },
    {
      "title": "2020年版スクラムガイド（scrumguides.org）",
      "url": "https://scrumguides.org/scrum-guide.html"
    },
    {
      "title": "Scrum Openアセスメント（Scrum.org）",
      "url": "https://www.scrum.org/open-assessments/scrum-open"
    }
  ],
  "examsIntro": "時間制限付きの模擬試験が2つあり、それぞれ60問を45分で解きます。本番の80問・60分と同じ、1問45秒のペースです。分野の配分は私たちの学習用の配分に従います。アプリは100〜1,000の尺度でスコアを表示し、合格ラインは本番の85%に相当する865に設定しています。本番を受ける前に90%以上を目指しましょう。",
  "servicesTitle": "スクラムの早見表：イベント、作成物、責任"
};
/* Roadmap: auto = task:<ids> / quiz:<domain> / exam:<id> / quizany:weak */
window.COURSE_DATA.roadmap = [
  {
    "n": 1,
    "label": "週",
    "title": "第1分野・理論、経験主義、価値基準（20%）",
    "hours": "4 h",
    "items": [
      {
        "id": "r1a",
        "t": "スクラムガイドを最初から最後まで一度読む",
        "link": "#reference"
      },
      {
        "id": "r1b",
        "t": "レッスン1.1と1.2",
        "link": "#learn-d1",
        "auto": "task:1.1,1.2"
      },
      {
        "id": "r1c",
        "t": "ドメイン 1 のクイズで 80% 以上を取る",
        "link": "#quiz-d1",
        "auto": "quiz:d1"
      }
    ]
  },
  {
    "n": 2,
    "label": "週",
    "title": "第2分野・スクラムチーム（18%）",
    "hours": "4 h",
    "items": [
      {
        "id": "r2a",
        "t": "レッスン2.1と2.2",
        "link": "#learn-d2",
        "auto": "task:2.1,2.2"
      },
      {
        "id": "r2b",
        "t": "ドメイン 2 のクイズで 80% 以上を取る",
        "link": "#quiz-d2",
        "auto": "quiz:d2"
      }
    ]
  },
  {
    "n": 3,
    "label": "週",
    "title": "第3分野・スクラムイベント（18%）",
    "hours": "4–5 h",
    "items": [
      {
        "id": "r3a",
        "t": "レッスン3.1と3.2",
        "link": "#learn-d3",
        "auto": "task:3.1,3.2"
      },
      {
        "id": "r3b",
        "t": "すべてのタイムボックスを暗記する",
        "link": "#reference"
      },
      {
        "id": "r3c",
        "t": "ドメイン 3 のクイズで 80% 以上を取る",
        "link": "#quiz-d3",
        "auto": "quiz:d3"
      }
    ]
  },
  {
    "n": 4,
    "label": "週",
    "title": "第4・5分野・作成物、完成、品質（26%）",
    "hours": "5 h",
    "items": [
      {
        "id": "r4a",
        "t": "レッスン4.1と4.2",
        "link": "#learn-d4",
        "auto": "task:4.1,4.2"
      },
      {
        "id": "r4b",
        "t": "レッスン5.1",
        "link": "#learn-d5",
        "auto": "task:5.1"
      },
      {
        "id": "r4c",
        "t": "ドメイン 4 のクイズで 80% 以上を取る",
        "link": "#quiz-d4",
        "auto": "quiz:d4"
      },
      {
        "id": "r4d",
        "t": "第5分野のクイズで80%以上を取る",
        "link": "#quiz-d5",
        "auto": "quiz:d5"
      }
    ]
  },
  {
    "n": 5,
    "label": "週",
    "title": "第6・7分野・奉仕するリーダーシップとスケーリング（18%）",
    "hours": "4 h",
    "items": [
      {
        "id": "r5a",
        "t": "レッスン6.1と6.2",
        "link": "#learn-d6",
        "auto": "task:6.1,6.2"
      },
      {
        "id": "r5b",
        "t": "レッスン7.1",
        "link": "#learn-d7",
        "auto": "task:7.1"
      },
      {
        "id": "r5c",
        "t": "第6分野のクイズで80%以上を取る",
        "link": "#quiz-d6",
        "auto": "quiz:d6"
      },
      {
        "id": "r5d",
        "t": "第7分野のクイズで80%以上を取る",
        "link": "#quiz-d7",
        "auto": "quiz:d7"
      }
    ]
  },
  {
    "n": 6,
    "label": "週",
    "title": "模擬試験と復習",
    "hours": "4–5 h",
    "items": [
      {
        "id": "r6a",
        "t": "すべてのフラッシュカードを一通り解く",
        "link": "#flashcards"
      },
      {
        "id": "r6b",
        "t": "模擬試験 1 を受ける（時間制限あり、メモなし）",
        "link": "#exams",
        "auto": "exam:exam1"
      },
      {
        "id": "r6c",
        "t": "間違えた分野で弱点克服クイズを受ける",
        "link": "#review",
        "auto": "quizany:weak"
      },
      {
        "id": "r6d",
        "t": "模擬試験2を受け、90%以上を目指す",
        "link": "#exams",
        "auto": "exam:exam2"
      },
      {
        "id": "r6e",
        "t": "無料のScrum Openアセスメントで何度か100%を取る",
        "link": "#reference"
      }
    ]
  }
];
window.COURSE_DATA.resources = [
  {
    "category": "公式試験情報",
    "title": "Professional Scrum Master I 認定（Scrum.org）",
    "url": "https://www.scrum.org/assessments/professional-scrum-master-i-certification",
    "why": "形式、価格、合格点、重点分野。パスワードを購入する前に確認しましょう。"
  },
  {
    "category": "公式試験情報",
    "title": "Scrum Openアセスメント（Scrum.org）",
    "url": "https://www.scrum.org/open-assessments/scrum-open",
    "why": "Scrum.orgによる本番形式の無料の練習。何度か続けて100%を目指しましょう。"
  },
  {
    "category": "スクラムガイド",
    "title": "2020年版スクラムガイド（英語）",
    "url": "https://scrumguides.org/scrum-guide.html",
    "why": "ほぼすべての試験問題の出典。何度も読みましょう。"
  },
  {
    "category": "スクラムガイド",
    "title": "2020年版スクラムガイド（日本語PDF）",
    "url": "https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Japanese.pdf",
    "why": "公式の日本語訳。用語の確認に役立ちますが、試験は英語です。"
  },
  {
    "category": "スクラムガイド",
    "title": "スクラムガイドの改訂履歴",
    "url": "https://scrumguides.org/revisions.html",
    "why": "2020年に何が変わったか。古い助言を見抜けるようになります。"
  },
  {
    "category": "Scrum.orgの学習資料",
    "title": "PSM Iのおすすめ資料（Scrum.org）",
    "url": "https://www.scrum.org/resources/suggested-reading-professional-scrum-master",
    "why": "Scrum.org自身による試験向けの読書リスト。"
  },
  {
    "category": "Scrum.orgの学習資料",
    "title": "スクラム用語集（Scrum.org）",
    "url": "https://www.scrum.org/resources/scrum-glossary",
    "why": "スクラム用語の短い定義。"
  },
  {
    "category": "スケーリング",
    "title": "ネクサスガイド（Scrum.org）",
    "url": "https://www.scrum.org/resources/online-nexus-guide",
    "why": "ネクサスでスクラムをスケールする基礎。"
  }
];
window.COURSE_DATA.services = [
  {
    "name": "スプリント",
    "what": "他のすべてのイベントの入れ物。1か月以内の固定された長さ。",
    "businessUse": "アイデアを完成したインクリメントに変え、リスクを1スプリントに限定する。",
    "pricing": "1か月以内",
    "chooseWhen": "常に：前のスプリントが終わるとすぐに次が始まる。",
    "examAngle": "中止できるのはプロダクトオーナーだけ。スプリントゴールを危険にさらす変更はしない。品質を下げない。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "スプリントプランニング",
    "what": "スプリントを開始する。スクラムチーム全体でなぜ・何を・どのようにに答える。",
    "businessUse": "スプリントゴールを含むスプリントバックログを作る。",
    "pricing": "1か月のスプリントで8時間以内",
    "chooseWhen": "各スプリントの開始時。",
    "examAngle": "開発者がアイテムを選び計画を所有する。スプリントゴールはチーム全体で作る。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "デイリースクラム",
    "what": "開発者がスプリントゴールへの進捗を検査し、計画を適応させる。",
    "businessUse": "計画を最新に保ち、障害物を早く表面化させる。",
    "pricing": "15分",
    "chooseWhen": "毎営業日、同じ時間と場所で。",
    "examAngle": "開発者のためのもの。形式は自由。状況報告ではない。PO/SMはスプリントバックログの項目に取り組んでいる場合のみ開発者として参加。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "スプリントレビュー",
    "what": "スクラムチームとステークホルダーが成果を検査し、次に何をするかを決める。",
    "businessUse": "インクリメントと市場の変化に基づきプロダクトバックログを適応させる。",
    "pricing": "1か月のスプリントで4時間以内",
    "chooseWhen": "各スプリントの終盤、レトロスペクティブの前。",
    "examAngle": "デモやリリースの関門ではなく作業の場。見せるのは完成した作業だけ。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "スプリントレトロスペクティブ",
    "what": "スクラムチームが品質と有効性を高める方法を計画する。",
    "businessUse": "人、相互作用、プロセス、ツール、完成の定義を改善する。",
    "pricing": "1か月のスプリントで3時間以内",
    "chooseWhen": "各スプリントの最後のイベント。",
    "examAngle": "改善は次のスプリントバックログに追加されることがある。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "プロダクトバックログ",
    "what": "プロダクトを改善するために必要なものを並べた創発的な一覧。",
    "businessUse": "スクラムチームの唯一の作業の情報源。",
    "pricing": "確約：プロダクトゴール",
    "chooseWhen": "継続的にリファインメントされ、プロダクトオーナーが並べ替える。",
    "examAngle": "チームが多くてもプロダクトに1つ。サイズは開発者が見積もる。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "スプリントバックログ",
    "what": "スプリントゴール＋選ばれたアイテム＋開発者の計画。",
    "businessUse": "スプリントの作業のリアルタイムな姿。",
    "pricing": "確約：スプリントゴール",
    "chooseWhen": "スプリントプランニングで作り、スプリント中ずっと更新する。",
    "examAngle": "開発者が所有する。範囲はPOと交渉し直せるが、ゴールは固定。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "インクリメント",
    "what": "プロダクトゴールに向けた使える検証済みの一歩。",
    "businessUse": "価値を届け、進捗を透明にする。",
    "pricing": "確約：完成の定義",
    "chooseWhen": "アイテムが完成の定義を満たしたときに生まれる。1スプリントに複数でもよい。",
    "examAngle": "未完成の作業はプロダクトバックログに戻る。リリースはスプリントレビュー前でもよい。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  },
  {
    "name": "責任",
    "what": "開発者、プロダクトオーナー、スクラムマスター：1つのスクラムチームで、サブチームはない。",
    "businessUse": "明確な主体：計画と品質（開発者）、価値（PO）、有効性とスクラム（SM）。",
    "pricing": "通常10人以下",
    "chooseWhen": "すべてのスクラムチーム。",
    "examAngle": "スクラムチーム全体が、スプリントごとに価値のある有用なインクリメントに責任を持つ。",
    "sources": [
      {
        "title": "2020年版スクラムガイド（scrumguides.org）",
        "url": "https://scrumguides.org/scrum-guide.html"
      }
    ]
  }
];
window.COURSE_DATA.glossary = [
  {
    "term": "経験主義",
    "def": "詳細な予測ではなく、観察されたことに基づいて意思決定すること。",
    "domain": 1
  },
  {
    "term": "リーン思考",
    "def": "ムダを減らし、本質に集中すること。",
    "domain": 1
  },
  {
    "term": "透明性",
    "def": "作業とプロセスが、行う人と受け取る人に見えていること。",
    "domain": 1
  },
  {
    "term": "検査",
    "def": "問題を見つけるために作成物と進捗を頻繁に確かめること。",
    "domain": 1
  },
  {
    "term": "適応",
    "def": "外れているときにできるだけ早く調整すること。",
    "domain": 1
  },
  {
    "term": "スクラムの価値基準",
    "def": "確約、集中、公開、尊敬、勇気。",
    "domain": 1
  },
  {
    "term": "公開",
    "def": "作業とその課題について公開していること。",
    "domain": 1
  },
  {
    "term": "重点",
    "def": "スプリントの作業とその目標に集中すること。",
    "domain": 1
  },
  {
    "term": "尊敬",
    "def": "互いを有能で自立した人として扱うこと。",
    "domain": 1
  },
  {
    "term": "フレームワーク",
    "def": "チームが独自のプラクティスで補う、最小限で意図的に不完全な構造。",
    "domain": 1
  },
  {
    "term": "スクラムチーム",
    "def": "プロダクトオーナー1人、スクラムマスター1人、開発者。通常10人以下。",
    "domain": 2
  },
  {
    "term": "自己管理型",
    "def": "誰が何をいつどのように行うかをチームが決めること。",
    "domain": 2
  },
  {
    "term": "機能横断型",
    "def": "スプリントごとに価値を生み出すのに必要なすべてのスキルを持つこと。",
    "domain": 2
  },
  {
    "term": "開発者",
    "def": "使えるインクリメントのあらゆる側面を作るスクラムチームのメンバー。",
    "domain": 2
  },
  {
    "term": "プロダクトオーナー",
    "def": "プロダクトの価値の最大化に責任を持つ1人。",
    "domain": 2
  },
  {
    "term": "スクラムマスター",
    "def": "スクラムの確立とチームの有効性に責任を持つ人。",
    "domain": 2
  },
  {
    "term": "ステークホルダー",
    "def": "プロダクトに関心を持つスクラムチーム外の人。",
    "domain": 2
  },
  {
    "term": "スプリント",
    "def": "他のすべてのイベントを含む、1か月以内の固定された長さのイベント。",
    "domain": 3
  },
  {
    "term": "タイムボックス",
    "def": "イベントの最大の長さ。",
    "domain": 3
  },
  {
    "term": "スプリントプランニング",
    "def": "スプリントを開始し、スプリントバックログを作るイベント。",
    "domain": 3
  },
  {
    "term": "デイリースクラム",
    "def": "開発者が進捗を検査し計画を適応させる15分のイベント。",
    "domain": 3
  },
  {
    "term": "スプリントレビュー",
    "def": "ステークホルダーとともに成果を検査しプロダクトバックログを適応させる作業の場。",
    "domain": 3
  },
  {
    "term": "スプリントレトロスペクティブ",
    "def": "スプリントの最後のイベント。品質と有効性の改善を計画する。",
    "domain": 3
  },
  {
    "term": "プロダクトバックログ",
    "def": "プロダクトを改善するために必要なものを並べた創発的な一覧。",
    "domain": 4
  },
  {
    "term": "プロダクトゴール",
    "def": "長期的な目標。プロダクトバックログの確約。",
    "domain": 4
  },
  {
    "term": "スプリントバックログ",
    "def": "スプリントゴール、選ばれたアイテム、開発者の計画。",
    "domain": 4
  },
  {
    "term": "スプリントゴール",
    "def": "スプリントの唯一の目標。スプリントバックログの確約。",
    "domain": 4
  },
  {
    "term": "リファインメント",
    "def": "プロダクトバックログアイテムを継続的に分解し詳細にすること。",
    "domain": 4
  },
  {
    "term": "ベロシティ",
    "def": "チームが1スプリントで終える作業量の任意の指標。スクラムガイドにはない。",
    "domain": 4
  },
  {
    "term": "インクリメント",
    "def": "プロダクトゴールに向けた使える検証済みの一歩。",
    "domain": 5
  },
  {
    "term": "完成の定義",
    "def": "インクリメントが満たすべき品質の正式な記述。インクリメントの確約。",
    "domain": 5
  },
  {
    "term": "技術的負債",
    "def": "今取った近道の将来のコスト。",
    "domain": 5
  },
  {
    "term": "奉仕するリーダーシップ",
    "def": "チームに奉仕し、その能力を育てることで導くこと。",
    "domain": 6
  },
  {
    "term": "障害物",
    "def": "チームが自分では簡単に解決できない妨げ。",
    "domain": 6
  },
  {
    "term": "ファシリテーション",
    "def": "内容については中立を保ちながら、グループのプロセスを目標へ導くこと。",
    "domain": 6
  },
  {
    "term": "コーチング",
    "def": "質問を通じて人々が自分の答えを見つけるのを助けること。",
    "domain": 6
  },
  {
    "term": "ネクサス",
    "def": "1つのプロダクトに取り組む約3〜9のスクラムチームのためのScrum.orgのフレームワーク。",
    "domain": 7
  },
  {
    "term": "統合インクリメント",
    "def": "ネクサス内の全チームの、合わさった完成した作業。",
    "domain": 7
  }
];
