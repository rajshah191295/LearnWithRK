/* AI Evaluation & Red-Teaming track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "why-eval": {
    quiz: [
      { q: "新しいプロンプトが良くなったことの証拠として、感覚チェックが弱いのはなぜですか？", o: ["テストケースが多すぎる", "作成者が手で選んだ少数のケースを目で判断するだけで、再現できない", "API キーが必要になる", "コードモデルにしか使えない"], a: 1,
        why: "感覚チェックは、変更した本人が選んだ少数の入力を使います。評価は固定のセットと固定のルールを使うので、どのバージョンでも繰り返せます。" },
      { q: "v1 は 10 ケース中 7 件、v2 は 6 件合格します。レッスンでは、v2 は何件のケースを壊しましたか？", o: ["1", "2", "3", "6"], a: 2,
        why: "v2 は 2 件（#2、#6）を修正し、3 件（#3、#7、#9）を壊しました：7 + 2 − 3 = 6。合計だけではどちらの数も見えません。" },
      { q: "評価の 3 つの構成要素は何ですか？", o: ["モデル、GPU、プロンプト", "固定の入力集合、良い出力のルール、スコア", "ダッシュボード、アラート、呼び出し", "学習データ、損失、オプティマイザー"], a: 1,
        why: "変わらない入力、各出力を合格／不合格や数値に変えるチェッカー、そしてバージョン間で比較できる集計スコアです。" },
      { q: "合計だけでなく、v1 と v2 をケースごとに比較するのはなぜですか？", o: ["速いから", "合計が同程度でも、重要なケースが壊れていることがある", "合計は常に間違っている", "ケースごとの比較にはチェッカーが不要"], a: 1,
        why: "回帰とは、以前は合格し、今は不合格になるケースです。修正されたケースと壊れたケースを列挙すると、変更が何をしたのかが正確にわかります。" }
    ],
    tryit: {
      task: "v2 が<b>修正</b>したケースと<b>壊した</b>ケースの名前を返す <code>compare(old, new)</code> と、合計が下がっておらず<b>かつ</b>何も壊れていない場合にのみリリースを許可する <code>can_ship(old, new)</code> を書いてください。レッスンの 10 件の結果を使います。",
      hint: "<code>zip(NAMES, old, new)</code> で (name, old, new) の 3 つ組が得られます。修正：new が合格し old は不合格。破損：その逆です。",
      solution: [
        "NAMES = [\"greeting\", \"refund\", \"hours\",",
        "         \"track\", \"address\", \"cancel\",",
        "         \"password\", \"shipping\", \"gift\",",
        "         \"label\"]",
        "V1 = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1]",
        "V2 = [1, 1, 1, 0, 1, 1, 1, 0, 0, 0]",
        "",
        "def compare(old, new):",
        "    rows = list(zip(NAMES, old, new))",
        "    fixed = [n for n, o, w in rows",
        "             if w and not o]",
        "    broke = [n for n, o, w in rows",
        "             if o and not w]",
        "    return fixed, broke",
        "",
        "def can_ship(old, new):",
        "    fixed, broke = compare(old, new)",
        "    better = sum(new) >= sum(old)",
        "    return better and not broke",
        "",
        "print(compare(V1, V2))",
        "# (['hours', 'password'],",
        "#  ['track', 'shipping', 'label'])",
        "print(can_ship(V1, V2))        # False"
      ].join('\n'),
      lang: 'python'
    }
  },

  "golden-sets": {
    quiz: [
      { q: "ゴールデンセットの質問の大半はどこから集めるべきですか？", o: ["プロンプト作成者が考えた質問", "実際のユーザートラフィックに、過去のバグと手書きのエッジケースを加えたもの", "公開ベンチマークのみ", "ランダムに生成したテキスト"], a: 1,
        why: "実際のトラフィックは、ユーザーが実際にどう尋ねるかを示します。過去のバグとエッジケースは、まれでも必ず動く必要がある状況をカバーします。" },
      { q: "「Where is my parcel?」と「where is my parcel」の重複を除くのはなぜですか？", o: ["JSON ファイルが壊れる", "重複は 1 つの振る舞いに余分な重みを与え、セットを実際より大きく見せる", "モデルが小文字を読めない", "法律で義務付けられているから"], a: 1,
        why: "正規化すると同じケースになります。両方残すと 1 つの振る舞いを 2 回数えることになり、dev と test の分割間で漏れることもあります。" },
      { q: "レッスンでは、なぜ手書きのケースを 3 件追加したのですか？", o: ["ちょうど 14 件にするため", "account と off-topic のスライスが最低 3 ケースを下回っていたため", "ログに請求の質問がなかったため", "重複の代わりにするため"], a: 1,
        why: "account は 2 件、off-topic は 1 件でした。項目がこれほど少ないとスライスのスコアはノイズなので、下限の 3 件に届くようにエッジケースを書きました。" },
      { q: "ゴールデンセットのラベルが間違っていたとわかったら、どうすべきですか？", o: ["黙ってその場で編集する", "新しいバージョン（golden_v2）で修正し、比較するバージョンを再採点する", "セット全体を削除する", "無視する"], a: 1,
        why: "凍結とバージョン管理によってスコアを比較可能に保てます。黙って編集すると、古いスコアと新しいスコアの意味が変わってしまいます。" }
    ],
    tryit: {
      task: "ほぼ重複した質問（小文字化と句読点除去の後に同じテキストになるもの）を取り除く <code>dedupe(rows)</code> と、各タグにあと何ケース必要かを返す <code>gaps(rows, min_n=3)</code> を書いてください。",
      hint: "レッスンの <code>key()</code> を <code>seen</code> セットと一緒に使います。gaps では <code>Counter(tag for _, tag in rows)</code> を使い、件数が <code>min_n</code> 未満のタグ（0 件のタグも含む）を残します。",
      solution: [
        "import re",
        "from collections import Counter",
        "",
        "LOGS = [",
        "    (\"Why was I charged twice?\", \"billing\"),",
        "    (\"where is my parcel\", \"shipping\"),",
        "    (\"Where is my parcel?\", \"shipping\"),",
        "    (\"Can I pay by invoice?\", \"billing\"),",
        "    (\"How do I change my email?\", \"acct\"),",
        "    (\"why was I charged TWICE\", \"billing\"),",
        "    (\"Do you ship to Canada?\", \"shipping\"),",
        "    (\"Please delete my account\", \"acct\"),",
        "]",
        "TAGS = [\"billing\", \"shipping\", \"acct\",",
        "        \"off-topic\"]",
        "",
        "def key(q):",
        "    q = re.sub(r\"\\W+\", \" \", q.lower())",
        "    return q.strip()",
        "",
        "def dedupe(rows):",
        "    seen, out = set(), []",
        "    for q, tag in rows:",
        "        if key(q) not in seen:",
        "            seen.add(key(q))",
        "            out.append((q, tag))",
        "    return out",
        "",
        "def gaps(rows, min_n=3):",
        "    count = Counter(t for _, t in rows)",
        "    low = [t for t in TAGS",
        "           if count[t] < min_n]",
        "    return {t: min_n - count[t]",
        "            for t in low}",
        "",
        "items = dedupe(LOGS)",
        "print(len(items))       # 6",
        "print(gaps(items))",
        "# {'billing': 1, 'shipping': 1,",
        "#  'acct': 1, 'off-topic': 3}"
      ].join('\n'),
      lang: 'python'
    }
  },

  "llm-metrics": {
    quiz: [
      { q: "4 つの回答すべてで人手のラベルと一致した採点器はどれですか？", o: ["完全一致", "「30 days」を含む", "合格ライン 0.5 のトークン F1", "日数を抽出するタスク固有のチェック"], a: 3,
        why: "重要な事実（数字でも単語でも 30）を読み取り、言い回しを無視するからです。" },
      { q: "トークン F1 が、誤った回答「14 days」（0.50）を正しい回答「You have 30 days to return it.」（0.44）より高く採点したのはなぜですか？", o: ["F1 が壊れている", "単語の重なりは共通する単語を評価し、長い正解は適合率が低くなる", "数値が無視される", "参照が間違っていた"], a: 1,
        why: "「14 days」は 2 語中で「days」を共有します（P 0.5、R 0.5）。長い回答は 7 語中 2 語を共有します（P 0.29、R 1.0）。" },
      { q: "「Returns: thirty days.」は「含む」チェックで不合格になります。なぜですか？", o: ["回答が誤っている", "数を単語でつづっているため、「30 days」という語句そのものがない", "短すぎるから", "句読点が含まれている"], a: 1,
        why: "文字列チェックは言い換えを見逃します。だからこそ、採点器を信頼する前に人手のラベルで検証するのです。" },
      { q: "ジャッジモデルよりもコードでチェックするのが最適な要件はどれですか？", o: ["口調は温かいか？", "出力は <code>order_id</code> フィールドを持つ有効な JSON か？", "回答は役に立つか？", "説明はわかりやすいか？"], a: 1,
        why: "形式、必須フィールド、数値、禁止コンテンツは、コードで厳密に、安価に、再現可能にチェックできます。" }
    ],
    tryit: {
      task: "ボットは注文 <code>SC-10432</code> を引用する必要があります。単純な <code>contains()</code> 採点器と、正規表現で注文 ID を抽出して（大文字小文字、ダッシュ、スペースを問わず）比較する <code>check()</code> を比べてください。それぞれの採点器と人手のラベルとの一致を測ります。",
      hint: "<code>re.search(r\"\\bsc[- ]?(\\d{5})\\b\", out.lower())</code> で ID を見つけます。<code>\\b</code> により「SC-104321」には一致しません。一致数 = <code>scorer(out) == bool(human)</code> となるケースの数です。",
      solution: [
        "import re",
        "CASES = [  # (bot output, human: correct?)",
        "    (\"Your order SC-10432 has shipped.\", 1),",
        "    (\"Order sc-10432 is on its way\", 1),",
        "    (\"I found order SC-10433.\", 0),",
        "    (\"Order number: SC 10432\", 1),",
        "    (\"Shipped! Ref SC-104321\", 0),",
        "]",
        "WANT = \"SC-10432\"",
        "",
        "def contains(out):",
        "    return WANT in out",
        "",
        "def order_id(out):",
        "    m = re.search(r\"\\bsc[- ]?(\\d{5})\\b\",",
        "                  out.lower())",
        "    return f\"SC-{m.group(1)}\" if m else None",
        "",
        "def check(out):",
        "    return order_id(out) == WANT",
        "",
        "def agreement(scorer):",
        "    return sum(scorer(o) == bool(h)",
        "               for o, h in CASES)",
        "",
        "print(agreement(contains), \"/ 5\")  # 2 / 5",
        "print(agreement(check), \"/ 5\")     # 5 / 5"
      ].join('\n'),
      lang: 'python'
    }
  }
});
