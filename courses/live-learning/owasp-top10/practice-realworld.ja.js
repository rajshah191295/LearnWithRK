/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. Legal notes are general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pentest-triage': {
    quiz: [
      { q: '報告書に 8 件の指摘があり、リリースまで 10 日です。修正の順番は何で決めるべきですか？', o: ['報告書の順番', '深刻度を、露出度や危険にさらされるデータなどの文脈で調整したもの', 'すぐ直せるものから', '診断者が一番多く書いた指摘'], a: 1,
        why: '深刻度で最初の順位を決め、文脈（公開か内部か、どのデータか、どれだけ簡単か）で調整します。レッスンでは F1 の SQL インジェクションが最初でした。' },
      { q: 'WAF の「仮想パッチ」は何に役立ちますか？', o: ['コード修正の恒久的な代わり', '顧客から指摘を隠す', 'コードの修正が出るまで、既知の攻撃を止めて時間を稼ぐ', '再診断を不要にする'], a: 2,
        why: 'WAF のルールは既知のペイロードを止められますが、攻撃者は別の形を見つけます。応急処置であって修正ではありません。' },
      { q: 'F1 を直したあと、コード検索でさらに 3 つの連結クエリが見つかりました。なぜ重要なのですか？', o: ['診断はサンプリングなので、1 件の指摘は他にも同じパターンがあることを意味しがちだから', '重要ではない、報告書に載っていなかったから', '診断が失敗したことを意味するから', 'WAF が機能している証拠だから'], a: 0,
        why: 'パターンを直し（SAST のルールも加え）れば、報告書の 1 つの URL だけでなく、その種類全体がなくなります。' },
      { q: 'レッスンの計画で、リリース前に直す必要があった指摘はいくつですか？', o: ['1', '8', '3', '4'], a: 3,
        why: 'critical 1 件と high 3 件（F1〜F4）がリリースを止めました。medium 3 件はスプリント 1 へ、low 1 件は期日付きでバックログへ。' }
    ],
    tryit: {
      task: '<b>計画を作ろう。</b>レッスンの 8 件の指摘を (id, severity) の組として、深刻度順に並べて表示し、各区分の件数を数えてください：リリース前（critical、high）、スプリント 1（medium）、バックログ（low）。',
      hint: 'RANK の dict で並べ替え、PLAN の dict で深刻度を区分に対応させ、collections.Counter で数えます。',
      solution: [
        'from collections import Counter',
        'F = [("F6", "medium"), ("F2", "high"), ("F8", "low"), ("F1", "critical"),',
        '     ("F5", "medium"), ("F3", "high"), ("F7", "medium"), ("F4", "high")]',
        'RANK = {"critical": 0, "high": 1, "medium": 2, "low": 3}',
        'PLAN = {"critical": "before go-live", "high": "before go-live", "medium": "sprint 1", "low": "backlog"}',
        'for fid, sev in sorted(F, key=lambda f: (RANK[f[1]], f[0])):',
        '    print(fid, sev, "->", PLAN[sev])',
        'print(Counter(PLAN[s] for _, s in F))',
        '# before go-live: 4, sprint 1: 3, backlog: 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'incident-response': {
    quiz: [
      { q: '02:25 にインジェクション攻撃が確認されました。最初に何をしますか？', o: ['顧客へのお知らせを書く', '封じ込め：エンドポイントを止めるかブロックし、漏れた認証情報を変更し、ログを保全する', 'モジュール全体を書き直す', '月曜まで待ってからチームを呼ぶ'], a: 1,
        why: '封じ込めでそれ以上の被害を止めます。ログを保全すれば、インシデントの範囲を確定するための証拠が残ります。' },
      { q: '4 つの悪意あるリクエストが 1,200、800、0、450 行を返しました。漏えいの可能性があるレコードは何件ですか？', o: ['2,450', '2,000', '1,200', '3,250'], a: 0,
        why: '1,200 + 800 + 0 + 450 = 2,450。範囲は推測ではなく、証拠を数えて決めます。' },
      { q: '日本で、攻撃による個人データの漏えいの報告を受けるのはどこですか？', o: ['警察だけ', '財務省', '個人情報保護委員会（PPC）', '会社がバグを直せばどこにも報告不要'], a: 2,
        why: '個人情報保護法のもと、こうした漏えいは個人情報保護委員会に報告し、本人に通知します。最新のルールは個人情報保護委員会の公式ガイダンスで確認してください。' },
      { q: 'インシデント後のレビューを「ブレームレス（非難しない）」にするものは何ですか？', o: ['誰も何も書かない', 'バグを書いた人を公に名指しする', '管理職だけが参加する', '犯人探しではなく、仕組みの原因と担当者付きの対策を探す'], a: 3,
        why: '非難を恐れなければ、人は事実を率直に話します。成果は、担当者と期日の付いた対策です。' }
    ],
    tryit: {
      task: '<b>ログから範囲を確定しよう。</b>"path"、"query"、"rows" を持つ dict のログ項目から、query に "UNION SELECT"（大文字小文字を区別しない）を含む項目の rows を合計し、件数と最初・最後に見えた時刻を表示してください。',
      hint: '"union select" in e["query"].lower() で絞り込み、時刻はリストに残します。',
      solution: [
        'LOG = [',
        '    {"t": "02:01", "query": "tokyo", "rows": 12},',
        '    {"t": "02:04", "query": "x\' UNION SELECT name, email, phone ...", "rows": 1200},',
        '    {"t": "02:06", "query": "x\' union select name, email, phone ...", "rows": 800},',
        '    {"t": "02:07", "query": "x\' UNION SELECT card_no ...", "rows": 0},',
        '    {"t": "02:09", "query": "x\' UNION SELECT name, email, phone ...", "rows": 450},',
        ']',
        'bad = [e for e in LOG if "union select" in e["query"].lower()]',
        'print(sum(e["rows"] for e in bad))     # 2450',
        'print(bad[0]["t"], "to", bad[-1]["t"])  # 02:04 to 02:09'
      ].join('\n'),
      lang: 'python'
    }
  },
  'secure-pipeline': {
    quiz: [
      { q: 'すべてのプルリクエストで SAST を実行する一番の利点は何ですか？', o: ['コードレビューの代わりになる', 'アクセス制御のバグをすべて見つける', 'ビルドが速くなる', '開発者がコードをまだ覚えているうちに問題が見つかり、修正が小さく済む'], a: 3,
        why: 'プルリクエストでのフィードバックは、すぐに安く対応できます。同じ問題も数週間後に見つかれば、はるかに時間がかかります。' },
      { q: '秘密の API キーがコミットされました。コードから消すこと以外に何が必要ですか？', o: ['キーをローテーション（交換）する。すでにコピーされているかもしれないから', '他には何もない', '変数名を変える', 'リポジトリを非公開にする'], a: 0,
        why: '一度プッシュした秘密は、クローン、キャッシュ、ログに残っているかもしれません。ローテーションして初めて、古い値が無効になります。' },
      { q: 'レッスンに合うゲートのルールはどれですか？', o: ['すべての指摘でブロック', '何もブロックせず報告だけ', 'critical と high でブロックし、medium と low は期日付きのチケットにする', '外部診断の指摘だけでブロック'], a: 2,
        why: '明確で絞られたブロックのルールは、チームに受け入れられます。レッスンでは 4 件がブロックし、8 件がチケットになりました。' },
      { q: '自動スキャナーが見逃しやすいものは何ですか？', o: ['古いライブラリ', '設計上の欠陥とアクセス制御のロジック', 'コミットされた秘密情報', 'セキュリティヘッダーの欠如'], a: 1,
        why: 'ツールが見るのはパターンで、意図ではありません。ロジックと設計は、脅威モデル、レビュー、セキュリティチャンピオンが担います。' }
    ],
    tryit: {
      task: '<b>ゲートを書こう。</b>ステージから深刻度のリストへの dict である FINDINGS（レッスンと同じ）から、リリースを止める指摘とチケットになる指摘の数を表示し、止めるものがあれば終了コード 1 で終了してください。',
      hint: 'リストを平らにし、{"critical", "high"} に含まれるものを数え、CI ジョブを失敗させるには sys.exit(1) を使います。',
      solution: [
        'import sys',
        'FINDINGS = {"secrets": ["critical"], "sast": ["high"] + ["medium"] * 5,',
        '            "deps": ["critical", "low", "low"], "dast": ["high", "medium"]}',
        'BLOCK = {"critical", "high"}',
        'allf = [v for vs in FINDINGS.values() for v in vs]',
        'blocking = sum(v in BLOCK for v in allf)',
        'print(blocking, "block,", len(allf) - blocking, "tickets")   # 4 block, 8 tickets',
        'if blocking:',
        '    sys.exit(1)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
