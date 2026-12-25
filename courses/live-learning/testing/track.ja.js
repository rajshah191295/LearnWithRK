/* Software Testing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'テストの形と名前',
      rows: [
        ['Arrange · Act · Assert', '準備し、1 つのことを行い、結果を確かめる（Given · When · Then）。'],
        ['1 テスト 1 振る舞い', '失敗は、壊れた振る舞いをちょうど 1 つ指すべきです。'],
        ['よい名前', '対象 + 条件 + 期待結果: test_total_is_zero_for_empty_cart'],
        ['単体テスト', '小さく、速く、独立し、決定的: ネットワーク、データベース、時計なし。'],
        ['境界', 'すべての限界のすぐ下、ちょうど、すぐ上をテストする（4,999 · 5,000 · 5,001）。']
      ]
    },
    {
      h: 'pytest の基本',
      rows: [
        ['pytest -q / -v', '静かなドット表示、またはテストごとにノード id つきで 1 行。'],
        ['assert a == b', '普通の assert。失敗すると pytest が両方の値を表示します。'],
        ['pytest.approx(x, abs=0.01)', '浮動小数点数を許容誤差つきで比べる。'],
        ['with pytest.raises(ValueError):', 'エラーが発生したときだけ成功。match= でメッセージを確かめる。'],
        ['@pytest.mark.parametrize(..., ids=[...])', '1 つのテストで多くのケース、それぞれ読みやすい id つき。'],
        ['pytest -k name / -m marker / -x', '名前で選ぶ、マーカーで選ぶ、最初の失敗で止める。']
      ]
    },
    {
      h: 'フィクスチャーとテストダブル',
      rows: [
        ['@pytest.fixture', 'テストが引数名で受け取る準備。後片付けには yield。'],
        ['scope=', 'function（既定）· module · session。共有するのは読み取り専用のものだけ。'],
        ['conftest.py', 'フォルダー内のすべてのテストから見えるフィクスチャー。インポート不要。'],
        ['tmp_path · monkeypatch · capsys', '組み込みフィクスチャー: 一時フォルダー、環境変数や属性のパッチ、出力の読み取り。'],
        ['スタブ · フェイク · モック · スパイ · ダミー', '決まった答え · 軽く動く版 · 呼び出しを検証 · 本物の呼び出しを記録 · 穴埋め。'],
        ['patch("where.it.is.used")', 'テスト対象のコードが探す名前をパッチする。autospec=True を足す。']
      ]
    },
    {
      h: 'スイートの戦略',
      rows: [
        ['テストピラミッド', '単体を多く、結合をそれより少なく、E2E を少し。'],
        ['データベースとの結合', '本物の SQL、テストごとにきれいな状態、CI のコンテナで本物のエンジン。'],
        ['カバレッジ', '実行されなかったコードを見つける。確かめたことは証明しない。'],
        ['契約テスト', 'コンシューマーが必要を述べ、プロバイダーがデプロイ前に自分の CI で検証する。'],
        ['プロパティベーステスト', 'すべての入力についてのルール。ツールが反例を生成し、縮小する。'],
        ['ミューテーションテスト', '小さなバグを仕込む。生き残ったミュータントが弱いテストを示す。']
      ]
    },
    {
      h: '不安定さと CI の速さ',
      rows: [
        ['不安定なテスト（フレーキーテスト）', '同じコードで成功したり失敗したりする。バグの信号として扱う。'],
        ['P(スイートがレッド)', 'それぞれ確率 p で不安定な n 個のテストなら 1 − (1 − p)^n。'],
        ['条件を待つ', 'expect(locator).to_be_visible() を使い、time.sleep() は決して使わない。'],
        ['隔離（クアランティン）', 'ブロックしないジョブ、担当者、期限、記録された不安定率。'],
        ['pytest --durations=10', '一番遅いテストを表示する。'],
        ['pytest -n auto', 'pytest-xdist で並列実行。テストは独立している必要がある。']
      ]
    },
    {
      h: '日本のクライアント案件（よくある慣行）',
      rows: [
        ['単体テスト · 結合テスト', 'ユニットテスト · インテグレーションテスト。'],
        ['総合テスト · 受入テスト', 'システムテスト · クライアントによる受け入れテスト（UAT）。'],
        ['テスト仕様書', 'テスト仕様書: 手順、期待結果、結果を書いたケース。'],
        ['エビデンス', 'エビデンス: 結果を証明するスクリーンショット、ログ、レポート。'],
        ['障害票 · バグ収束曲線', '障害票 · バグ収束曲線（週ごとの累積バグ数）。']
      ]
    }
  ],
  project: {
    title: '小さなレジのモジュールをテストする',
    intro: '架空の店の、少しバグのある小さなレジのモジュールが渡されます。カートの合計、割引コード、送料です。バグを見つけ、テストが強いことを証明し、CI に十分な速さで動く pytest のスイートを書きましょう。',
    steps: [
      '<b>準備。</b>スターターを <code>checkout.py</code> として保存し、<code>tests/test_checkout.py</code> を作り、pytest をインストールして <code>pytest -q</code> を実行します。',
      '<b>単体テスト。</b><code>total</code>、<code>discount</code>、<code>shipping</code> に、振る舞いの名前をつけた Arrange-Act-Assert のテストを書きます。境界の ¥4,999、¥5,000 と、値引き上限の ¥1,000 も含めます。',
      '<b>バグを見つける。</b>スターターにはバグが 2 つあります。テストに見つけさせ、すべてグリーンになるまでコードを直します。',
      '<b>フィクスチャーと parametrize。</b>カートの準備を <code>conftest.py</code> のフィクスチャーに移し、繰り返しのケースを読みやすい ids つきの 1 つのパラメーター化テストにまとめます。',
      '<b>テストダブル。</b><code>place_order</code> はメーラーでレシートを送ります。<code>Mock</code> でテストし、正しい注文 id で 1 回呼ばれたことを確かめます。',
      '<b>測る。</b><code>pytest --cov=checkout --cov-branch</code> を実行します。それからミュータントを 2 つ手で作り（例: <code>&gt;=</code> → <code>&gt;</code>）、テストが倒すことを確かめます。',
      '<b>CI に備える。</b>最も重要な 3 つのテストに <code>smoke</code> マーカーをつけ、<code>pytest.ini</code> に登録し、<code>pytest -m smoke</code> が 1 秒以内に終わることを確かめます。'
    ],
    starter: [
      '# checkout.py · Hanabi Retail (fictional) · has 2 bugs',
      'class Cart:',
      '    def __init__(self):',
      '        self.lines = []',
      '',
      '    def add(self, name, price, qty=1):',
      '        if qty < 0:',
      '            raise ValueError("qty must be positive")',
      '        self.lines.append((name, price, qty))',
      '',
      '    def total(self):',
      '        return sum(p * q for _, p, q in self.lines)',
      '',
      '',
      'def discount(total, code=None):',
      '    """SAKURA10: 10% off, at most 1,000 yen off."""',
      '    if code == "SAKURA10":',
      '        return min(total // 10, 1000)',
      '    return 0',
      '',
      '',
      'def shipping(total, member=False):',
      '    """Free from 5,000 yen or for members, else 500 yen."""',
      '    if total > 5000 or member:',
      '        return 0',
      '    return 500',
      '',
      '',
      'def place_order(cart, code, mailer, order_id):',
      '    t = cart.total()',
      '    to_pay = t - discount(t, code) + shipping(t)',
      '    mailer.send(f"order-{order_id}", to_pay)',
      '    return to_pay'
    ].join('\n'),
    done: [
      '修正後に pytest -q がグリーンで、どのテスト名も振る舞いを述べている。',
      'バグを 2 つとも修正: ちょうど ¥5,000 で送料無料になり、数量 0 は拒否される。',
      'conftest.py にフィクスチャーが少なくとも 1 つ、ids つきのパラメーター化テストが 1 つある。',
      'place_order を Mock と assert_called_once_with でテストしている。',
      'checkout.py の分岐カバレッジが 100% で、手で作ったミュータントを 2 つとも倒している。',
      'pytest -m smoke がちょうど 3 つのテストを選ぶ。'
    ],
    stretch: [
      'Hypothesis の性質を足す: どんなカートでも、支払額は決して負にならない。',
      'member フラグを place_order に通し、フェイクの顧客リポジトリで会員をテストする。',
      'pytest -n auto（pytest-xdist）でスイートを実行し、ランダムな順番でも結果が同じことを確かめる（例: pytest-randomly プラグイン）。'
    ]
  }
};
