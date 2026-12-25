/* Software Testing track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'flaky-incident': {
    quiz: [
      { q: '「不安定な」テストの 3 回の失敗は、どれも 09:00 JST より前に始まっていました。なぜそれが重要なのですか？', o: ['朝は CI サーバーが遅いことを示しているから', '09:00 JST より前は UTC の日付がまだ前日なので、UTC 基準の日付では業務日が間違うから', '朝はテストを実行すべきでないから', '偶然だから'], a: 1,
        why: 'JST は UTC+9 です。07:30 JST は前日の 22:30 UTC なので、UTC のサーバーの date.today() は昨日を返します。' },
      { q: 'チームの失敗への対応で、主な間違いは何でしたか？', o: ['CI を頻繁に実行しすぎたこと', '黙って再実行する設定を足し、本物の信号を見えなくしたこと', 'テストを pytest で書いたこと', 'そもそも JST を使ったこと'], a: 1,
        why: 'テストは正しかったのです。再実行がその警告をグリーンに変え、バグは 1 か月後に本番に届きました。' },
      { q: '日付のロジックをテストできるようにするコード変更はどれですか？', o: ['datetime.now() をもっと多くの場所で呼ぶ', 'now（または時計）を引数で渡し、明示的に Asia/Tokyo に変換する', 'CI サーバーのタイムゾーンを JST にする', 'テストの前に sleep() を入れる'], a: 1,
        why: '時刻を入力にすれば、テストで 00:30 や 08:59 JST のような正確な時点を固定できます。CI のタイムゾーンを変えても、バグがまた隠れるだけです。' },
      { q: 'ポストモーテムを「ブレームレス（非難しない）」にするのは何ですか？', o: ['誰も記録を残さないこと', '責める人ではなく、仕組みの原因と担当者つきの対策を探すこと', '管理職だけが参加すること', 'バグを起こした人が書くこと'], a: 1,
        why: '責められる心配がなければ人は事実を率直に話すので、本当の原因（ここでは黙った再実行とテストできない時計）が直されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 日本の決済会社のための <code>business_date(now)</code> と、23:59 JST、00:30 JST、22:30 UTC のテストを書き、深夜の締めの境目を固定しましょう。',
      hint: 'zoneinfo.ZoneInfo("Asia/Tokyo") と now.astimezone(JST).date() を使います。テストの時点は tzinfo を設定して作ります。',
      solution: [
        'from datetime import datetime, date',
        'from zoneinfo import ZoneInfo',
        'JST, UTC = ZoneInfo("Asia/Tokyo"), ZoneInfo("UTC")',
        '',
        'def business_date(now):',
        '    return now.astimezone(JST).date()',
        '',
        'def test_2359_jst_is_same_day():',
        '    t = datetime(2026, 4, 1, 23, 59, tzinfo=JST)',
        '    assert business_date(t) == date(2026, 4, 1)',
        '',
        'def test_0030_jst_is_next_day():',
        '    t = datetime(2026, 4, 2, 0, 30, tzinfo=JST)',
        '    assert business_date(t) == date(2026, 4, 2)',
        '',
        'def test_utc_evening_is_next_jst_day():',
        '    t = datetime(2026, 4, 1, 22, 30, tzinfo=UTC)',
        '    assert business_date(t) == date(2026, 4, 2)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'client-test-strategy': {
    quiz: [
      { q: 'V モデルで、ふつう基本設計に対して確かめるテストレベルはどれですか？', o: ['単体テスト（ユニット）', '結合テスト（インテグレーション）', '受入テスト（受け入れ）', 'どれでもない'], a: 1,
        why: '単体テストは詳細設計に、結合テストは基本設計に、総合テストと受入テストは要件に対応します。' },
      { q: '日本のテスト仕様書でいう「エビデンス」とは何ですか？', o: ['障害票', 'テストを実行したことと結果の証拠。スクリーンショット、ログ、レポートなど', '期待結果', 'テスト計画'], a: 1,
        why: 'クライアントはテストケースごとのエビデンスを求めることがよくあります。自動で作れば（レポート、Playwright のスクリーンショット）何日も節約できます。' },
      { q: '結合テストは 25 KLOC に対して 420 ケースで、バグが 58 件見つかりました。テスト密度とバグ密度は？', o: ['16.8 ケース/KLOC と 2.32 件/KLOC', '25 と 58', '420 と 58', '0.06 と 0.43'], a: 0,
        why: '420 ÷ 25 = 16.8、58 ÷ 25 = 2.32 です。普遍的な数字ではなく、似た過去のプロジェクトと比べましょう。' },
      { q: '週ごとの新規バグは 12、18、14、8、4、2 件でした。累積の曲線は何を示していますか？', o: ['品質が悪化している', '平らになってきている: 毎週の新規バグが減っており、重大なバグが解決済みならフェーズ終了の判断を支える', 'テストをやり直すべき', '役に立つことは何もない'], a: 1,
        why: '累計 12、30、44、52、56、58 は、だんだんゆっくり増えています。同じ時期にテストの作業量が単に減っただけではないことも確かめましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 仕様書の ID でタグづけした自動テストと、仕様書の行の一覧があります。テスト結果の dict から、仕様書の各行の結果欄（OK / NG / 未実施）を埋めるスクリプトを書きましょう。',
      hint: '仕様書 ID → テスト結果の一覧、と対応づけます。行が OK なのはすべてのテストが成功したときだけ、1 つでも失敗すれば NG、自動テストがなければ「未実施」です。',
      solution: [
        'SPEC = ["IT-0141", "IT-0142", "IT-0143"]',
        'RESULTS = {  # from the JUnit report',
        '    ("IT-0142", "test_status_update_to_delivered"): "passed",',
        '    ("IT-0143", "test_status_after_cancel"): "failed",',
        '}',
        '',
        'def row_result(case_id):',
        '    outs = [r for (c, _), r in RESULTS.items() if c == case_id]',
        '    if not outs:',
        '        return "not run"',
        '    return "OK" if all(o == "passed" for o in outs) else "NG"',
        '',
        'for c in SPEC:',
        '    print(c, row_result(c))',
        '# IT-0141 not run · IT-0142 OK · IT-0143 NG'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ci-time-budget': {
    quiz: [
      { q: 'パイプラインの各段階は 4、2、6、11、15 分かかります。合計は何分で、10 分の予算を何分超えていますか？', o: ['38 分、28 分超過', '28 分、18 分超過', '15 分、5 分超過', '38 分、10 分超過'], a: 0,
        why: '4 + 2 + 6 + 11 + 15 = 38 分で、予算を 28 分超えています。' },
      { q: '遅いテストスイートを速くするために、最初にすべきことは？', o: ['もっと速い CI マシンを買う', '時間がどこにかかっているかを測る。例: pytest --durations', '一番遅いテストを削除する', 'テストの実行回数を減らす'], a: 1,
        why: 'たいてい、少数のテストや段階が時間の大半を占めています。測れば、どこに力を入れれば効果があるかがわかります。' },
      { q: 'pytest -n 4 で、単体テストは 6 分から 1.5 分ではなく 1.8 分になりました。なぜですか？', o: ['xdist が壊れている', 'ワーカーの起動、テストの長さのばらつき、ワーカーごとのフィクスチャーがオーバーヘッドになる', 'ワーカーが 2 つしか使われなかった', '単体テストは並列実行できない'], a: 1,
        why: '並列実行が完全に比例して速くなることはまれです。また、状態を共有しない独立したテストが必要です。' },
      { q: 'E2E スイート全体をプルリクエストからマージ後に移すということは…', o: ['それらのテストは削除される', 'テストはまだ実行されるが、フィードバックが少し遅くなる。PR では速いスモークの一部だけを実行する', 'バグは決して捕まらない', 'カバレッジがゼロになる'], a: 1,
        why: 'すべてのテストはまだ実行されます。フィードバックを待つ価値のある段階で実行されるだけです。スモークテストで、主要な流れは PR ごとに確認されます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 各段階の時間と予定している改善の一覧から、改善ごとのパイプライン時間と、10 分の予算に収まるかを表示する小さな計算ツールを書きましょう。',
      hint: '段階を dict に持ち、各変更を (段階, 新しい分数) として適用し、毎回合計します。',
      solution: [
        'stages = {"install": 4, "lint": 2, "unit": 6,',
        '          "integration": 11, "e2e": 15}',
        'changes = [("integration", 7), ("install", 1),',
        '           ("unit", 1.8), ("integration", 2.2),',
        '           ("e2e", 2)]',
        'BUDGET = 10',
        '',
        'print("start", sum(stages.values()))',
        'for stage, minutes in changes:',
        '    stages[stage] = minutes',
        '    total = round(sum(stages.values()), 1)',
        '    print(stage, total, "ok" if total <= BUDGET else "over")',
        '# ... e2e 9.0 ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
