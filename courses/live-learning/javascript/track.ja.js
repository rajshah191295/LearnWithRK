/* JavaScript track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TJS_STARTER = { code: [
  '// app.js · Kumo Books (fictional) · load with <script type="module">',
  '// books.json: [{ "id": 1, "title": "Kumo no Hon", "yen": 1980, "tags": ["essay"] }, …]',
  'const list = document.querySelector("#books");',
  'const search = document.querySelector("#search");',
  'const total = document.querySelector("#total");',
  '',
  'async function loadBooks() {',
  '  const res = await fetch("./books.json");   // TODO: timeout + res.ok check',
  '  return res.json();',
  '}',
  '',
  'function render(books) {',
  '  list.innerHTML = "";                       // TODO: build li with textContent',
  '  for (const b of books) {',
  '    list.innerHTML += `<li>${b.title} ${b.yen}</li>`;   // unsafe and slow',
  '  }',
  '  // TODO: total in yen with Intl.NumberFormat("ja-JP", …)',
  '}',
  '',
  'search.addEventListener("input", async () => {',
  '  const books = await loadBooks();            // TODO: load once, debounce, filter',
  '  render(books.filter(b => b.title.includes(search.value)));',
  '});',
  '',
  '// TODO: one click listener on #books that toggles a "read" class (delegation)'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '値と型',
      rows: [
        ['string · number · boolean · null · undefined · bigint · symbol', '7 つのプリミティブ型。それ以外はすべてオブジェクト'],
        ['typeof x', '型名を文字列で返す。typeof null は "object"(古いバグ)'],
        ['=== and !==', '変換せずに比較する。== と != の代わりに使う'],
        ['Number(s) · String(n)', '意図して変換する。Number.isNaN(n) で確認する'],
        ['falsy', 'false、0、-0、0n、""、null、undefined、NaN。それ以外はすべて truthy'],
        ['a ?? b', 'a が null か undefined のときだけ b(0 や "" は残る)']
      ]
    },
    {
      h: '関数とスコープ',
      rows: [
        ['const · let', 'ブロックスコープ。const は再代入できない。var は避ける'],
        ['(a, b) => a + b', 'アロー関数。自分の this を持たない'],
        ['function f(x = 1, ...rest)', '既定値付き引数と残余引数'],
        ['クロージャ', '関数は作られた場所の変数を覚えている'],
        ['TDZ', 'let / const の名前をその行より前で使うと ReferenceError']
      ]
    },
    {
      h: '配列とオブジェクト',
      rows: [
        ['filter · map · reduce', '一部を残す · 各要素を変える · 1 つの値にまとめる'],
        ['find · some · every', '最初の一致 · 1 つでも一致? · すべて一致?'],
        ['sort((a, b) => a - b)', '数値の並べ替え。引数なしの sort() は文字列として比較し、元の配列を並べ替える'],
        ['{ ...obj } · [...arr]', '浅いコピー。入れ子のオブジェクトは共有されたまま'],
        ['structuredClone(obj)', '深いコピー'],
        ['const { a, b = 1 } = obj', '既定値付きの分割代入'],
        ['obj?.a?.b', 'オプショナルチェーン: TypeError の代わりに undefined']
      ]
    },
    {
      h: '非同期',
      rows: [
        ['async / await', 'await は Promise が確定するまで async 関数を止める'],
        ['Promise.all([...])', '同時に実行。最初の失敗で reject'],
        ['Promise.allSettled([...])', '同時に実行。それぞれの状態を返し、決して reject されない'],
        ['処理の順番', '同期コード → すべてのマイクロタスク(Promise)→ タスクを 1 つ(タイマー、クリック)'],
        ['fetch(url)', 'reject されるのはネットワークの失敗か中止のときだけ。HTTP エラーは res.ok で確認'],
        ['AbortSignal.timeout(ms)', 'ms でやめる(TimeoutError)。キャンセルには AbortController']
      ]
    },
    {
      h: 'モジュールと DOM',
      rows: [
        ['export · import { x } from "./m.js"', '名前付き export と import'],
        ['export default · import x from', 'default はモジュールに 1 つ。import の名前は自由'],
        ['await import("./m.js")', '必要なときにモジュールを読み込む'],
        ['querySelector · append · remove', 'ノードを見つける、追加する、削除する'],
        ['textContent', '安全なテキスト。ユーザー入力を innerHTML に入れない'],
        ['addEventListener(type, fn, { signal })', '待ち受ける。シグナルを中止すると削除される'],
        ['e.target.closest(sel)', 'イベント委譲: 親に 1 つのリスナー']
      ]
    },
    {
      h: '日本向けと本番の習慣',
      rows: [
        ['s.normalize("NFKC")', '全角の英数字 → ASCII、半角カタカナ → カタカナ'],
        ['Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" })', '"￥1,234,567": 円に小数はない'],
        ['Intl.DateTimeFormat("ja-JP-u-ca-japanese", { era: "long", … })', '令和8年のような和暦の日付'],
        ['整数の円', 'お金は整数で持つ。丸めのルールは意図して決める'],
        ['デバウンス + 中止', '入力しながらの検索に: リクエストは少なく、古い結果は出ない'],
        ['追加したら必ず削除', 'リスナー、interval、購読にはクリーンアップが必要']
      ]
    }
  ],
  project: {
    title: 'Kumo Books: 素の JavaScript で作る読書リスト',
    intro: 'フレームワークなしで、架空の書店の小さな読書リストのページを作ります: JSON ファイルから本を読み込み、入力しながら検索し、読んだ本に印を付け、合計金額を円で表示します。配列、モジュール、DOM、非同期、日本向けのヘルパーと、このトラックのすべてのレベルを使います。',
    steps: [
      '<b>モジュールを準備する。</b> 入力欄 #search、リスト #books、#total の行を持つ index.html を作ります。app.js を type="module" で読み込み、整形用のヘルパーは format.js に置きます。フォルダーは http で配信します(モジュールは file:// からは読み込めません)。',
      '<b>安全に読み込む。</b> AbortSignal.timeout と res.ok の確認を入れた getJSON(url, ms) を書きます。起動時に books.json を一度だけ読み込み、失敗したら分かりやすいメッセージを出します。',
      '<b>安全に描画する。</b> 各 li は createElement と textContent で作ります(データを innerHTML に入れない)。価格は Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }) で表示します。',
      '<b>入力しながら検索する。</b> クエリと書名の両方を normalize("NFKC") と toLowerCase() でそろえ、メモリ上で filter し、入力は 300 ms でデバウンスします。',
      '<b>既読にする。</b> #books に 1 つのクリックリスナーを置き(委譲)、li の "read" クラスを切り替え、既読の id を localStorage に保存します。',
      '<b>合計。</b> 表示中の未読の本の合計を filter と reduce で整数の円で計算し、#total に表示します。'
    ],
    starter: TJS_STARTER.code,
    lang: 'javascript',
    done: [
      'ページが type="module" で読み込まれ、コンソールにエラーがない。',
      'books.json は一度だけ取得され、404 やタイムアウトでは空のリストではなくメッセージが出る。',
      '"ｶﾞｲﾄﾞ" や "ＪＳ" で検索すると、"ガイド" や "js" と同じ本が見つかる。',
      '10 文字の単語を速く入力しても、絞り込みは 300 ms 手が止まったあとの 1 回だけ。',
      '検索後に表示された本も含め、どの本をクリックしても既読が切り替わり、再読み込みしても残る。',
      '合計は "￥" とカンマ付きで小数がなく、手で足した合計と一致する。'
    ],
    stretch: [
      '本を開いたときにだけ、import() で "details" モジュールを読み込む。',
      '配列のコピーを比較関数で sort して、並べ替えメニュー(書名、価格)を加える。',
      '各本を追加した日付を、Intl.DateTimeFormat で和暦の形式で表示する。',
      'リストの描画と消去を 100 回繰り返し、リスナー数が 1 のままであることを確かめるテストを書く。'
    ]
  }
};
