/* Go track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (1200 × 3 with 10% tax = 3960; slices 120/80/200, cap 4 → 8).
 * Model solutions sit under a `code` key so they stay in English. People and shops are fictional. */
(function () {
  var SOL = { code: {
    first: [
      'package main',
      '',
      'import (',
      '    "fmt"',
      '    "os"',
      ')',
      '',
      'func main() {',
      '    name := "guest"',
      '    if len(os.Args) > 1 {',
      '        name = os.Args[1]',
      '    }',
      '    fmt.Println("Welcome to Sakura Systems,", name)',
      '}',
      '',
      '// $ go run . Mika',
      '// Welcome to Sakura Systems, Mika',
      '// $ GOOS=linux GOARCH=amd64 go build -o greet .'
    ].join('\n'),
    types: [
      'package main',
      '',
      'import "fmt"',
      '',
      'func main() {',
      '    var qty int            // zero value 0',
      '    qty = 4',
      '    unit := 850            // yen, int',
      '    const taxPct = 8       // reduced rate (example)',
      '    total := unit * qty * (100 + taxPct) / 100',
      '    avg := float64(total) / float64(qty)',
      '    fmt.Println(total, avg) // 3672 918',
      '}'
    ].join('\n'),
    slices: [
      'package main',
      '',
      'import "fmt"',
      '',
      'func main() {',
      '    days := []string{"mon", "tue", "mon", "wed", "mon"}',
      '    counts := map[string]int{}',
      '    for _, d := range days {',
      '        counts[d]++               // missing key starts at 0',
      '    }',
      '    if n, ok := counts["sun"]; !ok {',
      '        fmt.Println("no sunday orders", n)',
      '    }',
      '    top := make([]string, 0, len(counts))',
      '    for d := range counts {',
      '        top = append(top, d)',
      '    }',
      '    fmt.Println(counts["mon"], len(top)) // 3 3',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-first-program': {
      quiz: [
        { q: 'Go のパッケージを実行できるプログラムとしてビルドするための 2 つの条件は?', o: ['main.go という名前のファイルと init 関数', 'package main と func main', 'go.mod ファイルと Makefile', 'package app と func Run'], a: 1,
          why: '入口は package main の func main です。ファイル名は関係なく、go.mod はモジュールを表すもので入口ではありません。' },
        { q: 'import "os" を追加したが使っていない。どうなる?', o: ['警告が出て、ビルドは成功する', '実行時に import が取り除かれる', '何も起きない: 使わない import にコストはない', 'コンパイルエラー: imported and not used'], a: 3,
          why: 'Go はコードを清潔に保つため、使わない import (と使わないローカル変数) を拒否します。goimports などのツールが import の追加と削除をしてくれます。' },
        { q: '純粋な Go のプログラムに対して go build は何を作る?', o: ['対象の OS と CPU 向けの実行ファイル 1 つ', 'ランタイムが必要な .jar ファイル', '実行に go コマンドが必要なバイトコード', 'サーバー用のソースファイルのフォルダー'], a: 0,
          why: 'Go は事前に機械語へコンパイルし、ランタイムもリンクするので、出荷するのは 1 ファイルです。ビルド対象の OS と CPU で動きます。' },
        { q: '手元は Mac だが、サーバーは x86-64 の Linux。どうビルドする?', o: ['できない: サーバー上でビルドする', '代わりにサーバーで go run を使う', 'GOOS=linux GOARCH=amd64 を設定して go build する', 'Linux 版の fmt をインストールする'], a: 2,
          why: 'クロスコンパイルは標準機能です。GOOS と GOARCH で対象を選びます。純粋な Go のコードなら追加ツールは不要です。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> Sakura Systems が小さなコマンドラインツールを求めています: <code>greet Mika</code> で "Welcome to Sakura Systems, Mika" と表示し、名前がなければ "guest" にあいさつします。書いてから、x86-64 の Linux サーバー向けにビルドしてください。',
        hint: 'コマンドライン引数は os.Args にあり、os.Args[0] はプログラム自身です。クロスコンパイルは GOOS と GOARCH で。',
        solution: SOL.code.first,
        lang: 'javascript'
      }
    },
    'go-types-zero': {
      quiz: [
        { q: 'var label string を宣言したが代入していない。何が入っている?', o: ['nil', 'undefined', '"" (空文字列)', 'メモリ上のでたらめな値'], a: 2,
          why: 'Go の型にはすべてゼロ値があります。string は ""、数値は 0、bool は false。string が nil になることはありません。' },
        { q: 'price := 1200、count := 3、taxPct は 10。price * count * (100 + taxPct) / 100 はいくつ?', o: ['3960', '3600', '3961', '396000'], a: 0,
          why: '1200 × 3 = 3600、× 110 = 396000、/ 100 = 3960。割り算の前に掛け算をすると、整数の計算が正確なままです。' },
        { q: 'total は int、rate は float64。total + rate はどうなる?', o: ['total が自動で float64 に変換される', 'コンパイルエラー: mismatched types int and float64', 'rate が int に変換され、小数が落ちる', '動くが警告が出る'], a: 1,
          why: 'Go は数値型の間で暗黙の変換をしません。float64(total) + rate と書くので、変換がコードに見えます。' },
        { q: '変数の宣言に := を使えない場所は?', o: ['func main の中', 'if 文の中', 'for ループの中', 'パッケージレベル (関数の外)'], a: 3,
          why: '短い形式の := は関数の中でしか使えません。パッケージレベルでは var x = 1 (または var x int) と書きます。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> お店がおせんべいを 1 箱 850 円で 4 箱売ります。税率は例として 8% です。合計を整数の円で、1 箱あたりの平均価格を float64 で計算し、両方を表示してください。',
        hint: '先に掛けて、最後に割ります: unit × qty × (100 + tax) / 100。float64 への変換は平均のときだけ。',
        solution: SOL.code.types,
        lang: 'javascript'
      }
    },
    'go-slices-maps': {
      quiz: [
        { q: 'orders := make([]int, 0, 4) に 120、80、200 を append した。len と cap は?', o: ['len 3, cap 3', 'len 4, cap 4', 'len 3, cap 4', 'len 0, cap 4'], a: 2,
          why: 'make が 4 つ分を確保しました。値を 3 つ書いたので len は 3、配列が満杯になるまで容量は 4 のままです。' },
        { q: 'スライスが満杯 (len 4、cap 4) のときに 90 を append した。どうなる?', o: ['Go がより大きな配列を確保し、値をコピーしてから追加する', 'プログラムが panic する: index out of range', '一番古い値が捨てられる', 'append が失敗してエラーを返す'], a: 0,
          why: 'append は新しい大きな配列 (小さなスライスなら約 2 倍) を作ってコピーし、スライスを伸ばします。だから結果を代入する必要があります: orders = append(orders, 90)。' },
        { q: 'top := orders[1:3] として top[0] = 85 とした。orders[1] はどうなる?', o: ['何も変わらない: スライス式は値をコピーする', '85 になる: 両方が 1 つの配列を共有しているから', 'プログラムが panic する', '0 になる'], a: 1,
          why: 'スライス式は同じ裏の配列の上に新しいヘッダーを作ります。独立したスライスが必要なら slices.Clone か copy を使います。' },
        { q: 'stock に "pen" キーはない。n, ok := stock["pen"] の結果は?', o: ['panic: キーが見つからない', 'nil, false', '-1, false', '0, false'], a: 3,
          why: 'ないキーは値の型のゼロ値 (int なら 0) と ok = false を返します。comma-ok 形式で、ないことと保存された 0 を区別します。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 各注文の曜日が分かっています: mon、tue、mon、wed、mon。曜日ごとの注文数をマップで数え、sun の注文があったかを安全に確認し、異なる曜日をスライスに集めてください。',
        hint: 'counts[d]++ はないキーでも動きます。ゼロ値から始まるからです。確認には comma-ok 形式を使います。',
        solution: SOL.code.slices,
        lang: 'javascript'
      }
    }
  });
})();
