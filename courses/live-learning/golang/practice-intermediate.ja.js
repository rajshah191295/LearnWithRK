/* Go track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (wallet 5000 − 1200 = 3800; matcha stock 3 < 5; Max and Map examples).
 * Model solutions sit under a `code` key so they stay in English. People and companies are fictional. */
(function () {
  var SOL = { code: {
    structs: [
      'type Counter struct {',
      '    Name  string',
      '    Total int',
      '}',
      '',
      'func (c *Counter) Add(n int) error {',
      '    if n <= 0 {',
      '        return errors.New("n must be positive")',
      '    }',
      '    c.Total += n',
      '    return nil',
      '}',
      '',
      'func (c *Counter) Reset() { c.Total = 0 }',
      '',
      'func main() {',
      '    gate := Counter{Name: "east gate"}',
      '    gate.Add(120)',
      '    gate.Add(35)',
      '    fmt.Println(gate.Total) // 155',
      '}'
    ].join('\n'),
    ifaces: [
      'type Store interface {',
      '    Save(key string, data []byte) error',
      '}',
      '',
      'type DiskStore struct{ Dir string }',
      '',
      'func (d DiskStore) Save(key string, data []byte) error {',
      '    return os.WriteFile(filepath.Join(d.Dir, key), data, 0o644)',
      '}',
      '',
      'type memStore struct{ m map[string][]byte }',
      '',
      'func (s *memStore) Save(key string, data []byte) error {',
      '    s.m[key] = data',
      '    return nil',
      '}',
      '',
      'func Backup(s Store, report []byte) error {',
      '    return s.Save("daily.csv", report)',
      '}',
      '',
      'var _ Store = DiskStore{}',
      'var _ Store = (*memStore)(nil)'
    ].join('\n'),
    errs: [
      'var ErrNotFound = errors.New("not found")',
      '',
      'func findUser(id int) (User, error) {',
      '    u, ok := users[id]',
      '    if !ok {',
      '        return User{}, fmt.Errorf("user %d: %w", id, ErrNotFound)',
      '    }',
      '    return u, nil',
      '}',
      '',
      'func handler(w http.ResponseWriter, r *http.Request) {',
      '    _, err := findUser(7)',
      '    switch {',
      '    case errors.Is(err, ErrNotFound):',
      '        http.Error(w, "no such user", http.StatusNotFound)',
      '    case err != nil:',
      '        http.Error(w, "internal error", http.StatusInternalServerError)',
      '    }',
      '}'
    ].join('\n'),
    generics: [
      'func Filter[T any](xs []T, keep func(T) bool) []T {',
      '    out := make([]T, 0, len(xs))',
      '    for _, x := range xs {',
      '        if keep(x) {',
      '            out = append(out, x)',
      '        }',
      '    }',
      '    return out',
      '}',
      '',
      'func main() {',
      '    prices := []int{300, 1200, 850, 4000}',
      '    cheap := Filter(prices, func(p int) bool { return p < 1000 })',
      '    names := []string{"tea", "matcha", "cup"}',
      '    short := Filter(names, func(s string) bool { return len(s) <= 3 })',
      '    fmt.Println(cheap, short) // [300 850] [tea cup]',
      '}'
    ].join('\n')
  } };

  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'go-structs-methods': {
      quiz: [
        { q: 'ken の Balance は 5000。badPay(w Wallet, yen int) は w.Balance から 1200 を引きます。badPay(ken, 1200) の後の ken.Balance は?', o: ['3800', '5000', '1200', '0'], a: 1,
          why: 'Go は構造体を値渡しするので、badPay は自分のコピーを変えます。ken を変えるには、ポインターを渡すかポインターレシーバーのメソッドを使います。' },
        { q: 'Pay はポインターレシーバー (w *Wallet) です。ken が普通の Wallet 変数のとき、ken.Pay(1200) と呼べる?', o: ['いいえ。(&ken).Pay(1200) と書く必要がある', 'はい。ただしコピーが変わる', 'いいえ。コンパイルエラーになる', 'はい。ken はアドレスを取れるので、Go が &ken を取ってくれる'], a: 3,
          why: 'アドレスを取れる変数なら、Go は ken.Pay(…) を (&ken).Pay(…) に書き換えます。メソッドは元の財布を変えます。' },
        { q: '他のパッケージから使える名前はどれ?', o: ['Balance', 'badPay', 'canPay', 'owner'], a: 0,
          why: 'Go では大文字で始まる名前がエクスポートされます。小文字の名前はパッケージ内に閉じています。' },
        { q: '同僚が Wallet{"Ken", 5000} と書いた。何が危ない?', o: ['コンパイルできない', 'Balance が文字列になる', '後でフィールドを追加・並べ替えると、壊れるか黙って意味が変わる', 'ヒープに確保される'], a: 2,
          why: 'キーなしリテラルはフィールドの順番に依存します。キー付きリテラル (Owner: "Ken", Balance: 5000) ならフィールドが増えても動き続けます。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> ショッピングモールがゲートごとの来場者を数えます。Name と Total を持つ <code>Counter</code> 構造体、n ≤ 0 を拒否する <code>Add(n int) error</code> メソッド、<code>Reset()</code> メソッドを書いてください。120 人、続いて 35 人を加えて合計を表示します。',
        hint: 'どちらのメソッドもカウンターを変えるので、両方ポインターレシーバーにします。不正な n には errors.New を返します。',
        solution: SOL.code.structs,
        lang: 'javascript'
      }
    },
    'go-interfaces': {
      quiz: [
        { q: 'Go の型が Notifier インターフェースを満たすことはどう宣言する?', o: ['implements キーワードで', '宣言しない: メソッドを持っていれば十分', '構造体に Notifier を埋め込んで', 'init 関数で登録して'], a: 1,
          why: '充足は暗黙です。Email が Send(to, msg string) error を持てば Notifier です。Email が Notifier より先に書かれていても同じです。' },
        { q: '*fake の Send はポインターレシーバーです。Notifier を満たす値はどれ?', o: ['fake{}', 'fake{} と &fake{} の両方', 'どちらでもない', '&fake{}'], a: 3,
          why: 'ポインターレシーバーのメソッドはポインター型のメソッドセットにだけ属するので、Notifier を満たすのは *fake だけです。だからチェックに (*fake)(nil) を使います。' },
        { q: 'Remind(n Notifier, …) がインターフェースを受け取る一番の利点は?', o: ['Remind を変えずに、Email、SMS、テスト用フェイクを渡せる', '呼び出しが速くなる', 'Remind が Email 構造体を変えられる', 'エラーを返さずに済む'], a: 0,
          why: 'Remind は振る舞いだけに依存します。新しい通知手段もテストダブルも、Remind に触れずに差し込めます。' },
        { q: 'var _ Notifier = (*fake)(nil) は何をする?', o: ['起動時にグローバルなフェイクを作る', '実行時にインターフェースを無効にする', '*fake が Notifier を満たさなくなったらビルドを失敗させる', 'fake を既定の通知手段として登録する'], a: 2,
          why: '実行時コストのないコンパイル時アサーションです。ブランク識別子への代入は、型検査を強制するだけです。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 夜間ジョブが CSV レポートを保存します。本番ではディスクへ、テストではメモリへ。小さな <code>Store</code> インターフェース、ディスク版、メモリ版、<code>Backup(s Store, report []byte)</code> 関数を定義し、コンパイル時チェックも加えてください。',
        hint: 'メソッドは 1 つで十分です: Save(key string, data []byte) error。メモリ版はマップを変えるので、ポインターレシーバーにします。',
        solution: SOL.code.ifaces,
        lang: 'javascript'
      }
    },
    'go-errors': {
      quiz: [
        { q: 'reserve は fmt.Errorf("reserve %s: %w", item, ErrOutOfStock) を返し、PlaceOrder は "order %d: %w" でラップします。注文 42、抹茶のとき fmt.Println(err) は何を表示する?', o: ['out of stock', 'order 42: out of stock', 'order 42: reserve matcha: out of stock', 'reserve matcha: order 42: out of stock'], a: 2,
          why: '各層は自分の文脈を内側のメッセージの前に付けるので、一番外側 (order 42) が先頭に来ます。' },
        { q: '原因が ErrOutOfStock かどうか、呼び出し元はどう判定する?', o: ['errors.Is(err, ErrOutOfStock)', 'err == ErrOutOfStock', 'strings.Contains(err.Error(), "stock")', 'err.(ErrOutOfStock)'], a: 0,
          why: 'errors.Is はラップのチェーンをたどります。err はラッパーなので単純な == は失敗し、文字列の照合はメッセージが変わると壊れます。' },
        { q: '同僚が %w ではなく %v でラップした。何が変わる?', o: ['何も変わらない', 'メッセージは同じだが、errors.Is が ErrOutOfStock を見つけられなくなる', 'プログラムが panic する', 'エラーが nil になる'], a: 1,
          why: '%v は文字列を整形するだけです。%w は内側のエラーへのつながりも保ち、errors.Is や errors.As はそれをたどります。' },
        { q: 'panic が正しい道具になるのはいつ?', o: ['商品が品切れのとき', 'ユーザーがパスワードを間違えたとき', 'ネットワーク呼び出しがタイムアウトしたとき', '不変条件の破れなど、バグを意味する状態に達したとき'], a: 3,
          why: '想定内の失敗は呼び出し元が処理するエラーです。panic は、コードが正しければ決して起きない状況のためのものです。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> 未知の id に対してラップした <code>ErrNotFound</code> を返す <code>findUser(id int) (User, error)</code> を書いてください。HTTP ハンドラーでは、見つからなければ 404、それ以外のエラーなら 500 を返します。',
        hint: 'fmt.Errorf("user %d: %w", …) でラップします。ハンドラーでは errors.Is を使った switch にすると読みやすくなります。',
        solution: SOL.code.errs,
        lang: 'javascript'
      }
    },
    'go-generics': {
      quiz: [
        { q: 'func Max[T cmp.Ordered](a, b T) T を Max(2.5, 1.5) と呼んだ。T は何?', o: ['int', 'float64', 'any', 'cmp.Ordered'], a: 1,
          why: 'Go は引数から T を推論します。型なしの浮動小数点定数の既定は float64 なので、T = float64 で結果は 2.5 です。' },
        { q: 'Max([]int{1}, nil) が失敗するのはなぜ?', o: ['スライスには < 演算子がないので、[]int は cmp.Ordered を満たさない', 'ジェネリックなコードでは nil が使えない', 'Max には少なくとも 3 つの引数が必要', 'コンパイルは通るが実行時に panic する'], a: 0,
          why: '制約は許される型を列挙します。検査はコンパイル時に行われるので、この間違いが本番に届くことはありません。' },
        { q: 'Map([]int{100, 250}, func(p int) string { return fmt.Sprint(p, "円") }) が返すのは…', o: ['[]int{100, 250}', '[]any{"100円", "250円"}', 'コンパイルエラー: U が不明', '[]string{"100円", "250円"}'], a: 3,
          why: 'T はスライスから int、U は関数から string と推論されるので、結果の型は []string です。' },
        { q: 'ジェネリクスよりインターフェースが向いているのはいつ?', o: ['int と string に同じアルゴリズムが必要なとき', '型付きの集合を書くとき', 'Notifier.Send のように、異なる型がメソッドで振る舞いを共有するとき', 'ない: ジェネリクスがインターフェースに取って代わった'], a: 2,
          why: 'ジェネリクスは 1 つのアルゴリズムを多くの型で使うときに輝きます。インターフェースは、型ごとにそれぞれのやり方で実装する振る舞いを表します。' }
      ],
      tryit: {
        task: '<b>あなたならどうする?</b> ジェネリックな <code>Filter[T any](xs []T, keep func(T) bool) []T</code> を書いてください。1 回目は [300, 1200, 850, 4000] から 1000 円未満の価格を残し、2 回目は 3 文字以下の名前を残します。',
        hint: 'Map と同じ形です: 結果のスライスを作り、ループし、keep(x) が true なら append。T は呼び出しごとに推論されます。',
        solution: SOL.code.generics,
        lang: 'javascript'
      }
    }
  });
})();
