/* C# & .NET track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (prices 1200 + 800 + 450 = 2450; points X = 1 / 99). Solutions are C#,
 * shown with the 'java' highlighter. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dotnet-runtime': {
    quiz: [
      { q: 'dotnet build は OrderTool.dll に何を入れる？', o: ['ビルドしたコンピューターの CPU 用の機械語', '元の C# ソースを圧縮したもの', 'IL コードと型のメタデータ', 'Windows インストーラー'], a: 2,
        why: 'C# コンパイラーは、CPU に依存しない命令セットである IL とメタデータを作ります。IL を機械語にするのは後でランタイムが行います。' },
      { q: 'JIT コンパイラーがメソッドをネイティブコードにするのはいつ？', o: ['実行時、メソッドが初めて呼ばれたとき', 'dotnet build の間', 'アプリのインストール時', 'しない。IL は 1 行ずつ解釈される'], a: 0,
        why: 'JIT は各メソッドを初めて動くときにコンパイルします（よく使うメソッドは後でより最適化して再コンパイルすることもあります）。だから 1 回のビルドが多くの CPU に合うのです。' },
      { q: 'プログラムは new でオブジェクトを作り、解放しません。誰も参照しなくなったオブジェクトはどうなる？', o: ['プログラムが終わるまで残る', 'ガベージコレクターがメモリを解放する', '1 つずつ Dispose を呼ぶ必要がある', 'コンパイラーがビルド時に削除する'], a: 1,
        why: 'GC は届かなくなったオブジェクトを見つけて解放します。Dispose は通常のメモリではなく、ファイルや接続などほかのリソースを解放するためのものです。' },
      { q: '同僚が同じ OrderTool.dll を Windows から Linux サーバーにコピーしました。そこに何が必要？', o: ['Linux での再ビルド', 'Mono と Wine', '何もいらない', '対応する .NET ランタイムのインストール（または自己完結型の発行）'], a: 3,
        why: 'IL はクロスプラットフォームですが、フレームワーク依存のアプリにはそのマシンの .NET ランタイムが必要です。自己完結型で発行すれば、ランタイムを同梱できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> レッスンの Program.cs を拡張します。合計が 3000 円未満なら、店は送料 300 円を加えます。価格 1200、800、450 について、合計と送料込みの金額を表示してください。',
      hint: 'ループ（または prices.Sum()）で合計を求め、送料には if か条件演算子 ?: を使います。',
      solution: 'var prices = new[] { 1200, 800, 450 };\nint total = prices.Sum();                 // 2450\nint shipping = total < 3000 ? 300 : 0;    // 300\nConsole.WriteLine($"Total: {total} yen");\nConsole.WriteLine($"With shipping: {total + shipping} yen");  // 2750 yen',
      lang: 'java'
    }
  },
  'value-reference': {
    quiz: [
      { q: 'var s2 = s1; s2.X = 99; s1 は X = 1 の struct です。s1.X はいくつ？', o: ['99', '1', '0', 'コンパイルできない'], a: 1,
        why: 'struct の代入はすべてのフィールドをコピーします。s2 は別のコピーなので、変えても s1 には影響しません。' },
      { q: 'var c2 = c1; c2.X = 99; c1 は X = 1 の class インスタンスです。c1.X はいくつ？', o: ['1', 'null', '99', '例外が発生する'], a: 2,
        why: 'class の代入は参照をコピーします。c1 と c2 は同じオブジェクトを指すので、どちらからも X = 99 が見えます。' },
      { q: '参照型はどれ？', o: ['string', 'int', 'decimal', 'DateTime'], a: 0,
        why: 'string は参照型です（不変で、中身で比較されます）。int、decimal、DateTime は値型です。' },
      { q: 'struct に最も向いている型はどれ？', o: ['注文、住所、履歴を持つ Customer', 'データベース接続', '頻繁に変わるショッピングカート', '小さく不変の Money 値：金額と通貨'], a: 3,
        why: 'struct は同一性のない小さな不変の値に向いています。同一性や多くの状態を持つものは class にしましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> チームメイトが <code>List&lt;PointS&gt;</code> を持ち、<code>var p = points[0]; p.X = 5;</code> と書きましたが、リストは変わりません。理由を説明し、直し方を 2 つ書いてください。',
      hint: 'p はリストの中の struct のコピーです。変更したコピーを書き戻すか、point を class（または with 式を使う record）にします。',
      solution: '// p is a copy: the list still holds the old value\nvar p = points[0];\np.X = 5;\npoints[0] = p;              // fix 1: write the copy back\n\n// fix 2: immutable record struct, replace the item\npublic readonly record struct Point(int X, int Y);\npoints[0] = points[0] with { X = 5 };',
      lang: 'java'
    }
  },
  'null-records': {
    quiz: [
      { q: 'null 許容参照型が有効なとき、string? Email はコンパイラーに何を伝える？', o: ['Email は決して null にならない', 'Email は null かもしれないので、チェックせずに使ったら警告する', 'Email は JSON でだけ省略可能', 'Email はスタックに保存される'], a: 1,
        why: '? は null 許容参照を示します。フロー解析は、チェックせずに逆参照すると警告します（例：CS8602）。' },
      { q: 'a.Email は null です。a.Email?.Length ?? 0 はいくつ？', o: ['0', 'null', 'NullReferenceException', '-1'], a: 0,
        why: '?. は例外の代わりに null を返し、?? がその null を 0 に置き換えます。' },
      { q: 'a と b は、Name と Email が同じ別々のレコードインスタンスです。a == b は何を返す？', o: ['False。別々のオブジェクトだから', 'レコードではコンパイルできない', '両方が null のときだけ True', 'True。レコードは値で比較するから'], a: 3,
        why: 'コンパイラーはレコードに値ベースの等価性を与えます。class なら参照を比べて False を返します。' },
      { q: 'var c = a with { Email = "aoi@example.jp" }; a はどうなる？', o: ['a.Email も変わる', 'a は null になる', '何も起きない：with は変更したコピーを作る', 'レコードは読み取り専用なので例外が発生する'], a: 2,
        why: 'with 式は一部のプロパティを変えた新しいレコードを作ります。元のものはそのままです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> ネットショップの商品を record でモデル化してください：名前、円の価格（decimal）、任意のメモ。警告なしでメモか "(none)" を表示し、次に価格を 90% にした割引コピーを作ります。',
      hint: 'メモには string?、表示テキストには ??、コピーには with 式を使います。',
      solution: 'public record Product(string Name, decimal PriceYen, string? Note);\n\nvar tea = new Product("Sencha 100g", 1200m, null);\nConsole.WriteLine(tea.Note ?? "(none)");        // (none)\nvar sale = tea with { PriceYen = tea.PriceYen * 0.9m };\nConsole.WriteLine(sale);  // Product { Name = Sencha 100g, PriceYen = 1080.0, Note =  }',
      lang: 'java'
    }
  }
});
