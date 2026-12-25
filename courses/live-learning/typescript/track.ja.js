/* TypeScript track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TSL_STARTER = { code: [
  '// src/orders.ts · PaperKite (fictional) · make this fully typed',
  'export function parseOrder(data) {',
  '  return data;                 // TODO: validate, return issues',
  '}',
  '',
  'export function statusLabel(status) {',
  '  if (status.kind === "paid") return "Paid";',
  '  return "Unknown";            // TODO: every status, exhaustive',
  '}',
  '',
  'export function totalYen(orders) {',
  '  let sum = 0;',
  '  for (const o of orders) sum += o.totalYen;  // TODO: paid + shipped only',
  '  return sum;',
  '}',
  '',
  '// demo',
  'const raw = [',
  '  { id: 1, totalYen: 4800, status: { kind: "paid", paidAt: "2026-12-01" } },',
  '  { id: 2, totalYen: "1200", status: { kind: "pending" } },',
  '  { id: 3, totalYen: 2500, status: { kind: "shipped", trackingNo: "JP-778" } }',
  '];',
  'const orders = raw.map(parseOrder);',
  'console.log(totalYen(orders));  // should be 7300, and order 2 rejected'
    ].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '基本の型',
      rows: [
        ['string · number · boolean', 'プリミティブ。常に小文字'],
        ['string[] · Array&lt;string&gt;', '文字列の配列（2 通りの書き方）'],
        ['[number, number]', 'タプル：長さが固定で、位置ごとに型がある'],
        ['T | null · T | undefined', 'ないかもしれない値。使う前にチェックする'],
        ['unknown', '何でも入るが、使う前に絞り込みが必要（安全）'],
        ['any', 'チェックを切る。避けること'],
        ['never', 'ありうる値がない型。すべての case を処理した後に残るもの']
      ]
    },
    {
      h: '形と関数',
      rows: [
        ['interface User { id: number }', '名前の付いたオブジェクトの形'],
        ['name?: string', 'オプショナルプロパティ'],
        ['readonly id: number', '再代入できない（コンパイル時のみ）'],
        ['(a: number, b = 2) =&gt; number', '引数に注釈を書き、戻り値の型は推論させる'],
        ['type Id = string | number', 'type エイリアス。ユニオンやタプルに必要'],
        ['A &amp; B', '交差型：A と B のすべてを持つ']
      ]
    },
    {
      h: '絞り込み（narrowing）',
      rows: [
        ['typeof x === "string"', 'プリミティブを絞り込む'],
        ['x === null · x !== undefined', 'null / undefined を除く'],
        ['"key" in obj', 'プロパティの有無で絞り込む'],
        ['x instanceof Date', 'クラスに絞り込む'],
        ['switch (x.kind)', '判別可能なユニオンを絞り込む'],
        ['function isUser(x): x is User', '独自の型ガード']
      ]
    },
    {
      h: 'ジェネリクスとユーティリティ型',
      rows: [
        ['function f&lt;T&gt;(x: T): T', '型パラメーターが入力と出力をつなぐ'],
        ['&lt;T extends { length: number }&gt;', 'T への制約'],
        ['Partial · Required · Readonly', 'すべてのプロパティの修飾子を変える'],
        ['Pick&lt;T, K&gt; · Omit&lt;T, K&gt;', 'キーを残す / 除く'],
        ['Record&lt;K, V&gt;', 'キーが K、値が V のオブジェクト'],
        ['ReturnType · Parameters · Awaited', '関数や Promise から型を読み出す']
      ]
    },
    {
      h: '型レベルの道具',
      rows: [
        ['keyof T', 'T のキーのユニオン'],
        ['T[K]', 'プロパティ K の型'],
        ['{ [K in keyof T]: … }', 'マップ型'],
        ['A extends B ? X : Y', '条件型'],
        ['infer U', '条件型の中で型の一部を取り出す'],
        ['x satisfies T', 'T に照らしてチェックしつつ、推論された正確な型を保つ']
      ]
    },
    {
      h: 'tsconfig とツール',
      rows: [
        ['"strict": true', '安全性チェックのまとめ。初日から有効に'],
        ['"noUncheckedIndexedAccess"', 'list[i] は undefined の可能性あり（strict には含まれない）'],
        ['"allowJs" · "checkJs"', 'JavaScript を混ぜる。それをチェックする'],
        ['"moduleResolution": "Bundler"', 'バンドラーでビルドするアプリ向け（"noEmit": true と併用）'],
        ['"declaration": true', 'ライブラリ用に .d.ts ファイルを出力する'],
        ['tsc --noEmit', '型チェックだけを行う。CI で実行する'],
        ['@ts-expect-error', '既知のエラーを 1 つ抑制する。直ると失敗する']
      ]
    }
  ],
  project: {
    title: '小さな注文 API を端から端まで型付けする',
    intro: '架空のショップ PaperKite の、型のない小さな注文モジュールを完全に型付けします。ドメインモデル、検証済みの API 境界、網羅的なステータス処理、strict な tsconfig です。使うのは TypeScript 本体だけなので、tsc と node で実行できます。',
    steps: [
      '<b>準備。</b> フォルダーを作り、スターターを <code>src/orders.ts</code> として置き、<code>"strict": true</code> と <code>"noUncheckedIndexedAccess": true</code> を設定した tsconfig.json を作ります。<code>npx tsc --noEmit</code> を実行し、エラーを一覧にします。',
      '<b>ドメインをモデル化。</b> <code>Order</code> インターフェースと、判別可能なユニオン <code>OrderStatus</code> を書きます：pending、paid（paidAt 付き）、shipped（trackingNo 付き）、cancelled（reason 付き）。',
      '<b>境界で検証。</b> 検証済みの Order か問題のリストを返す <code>parseOrder(data: unknown)</code> を書きます。生の入力に <code>as Order</code> は決して使いません。',
      '<b>すべてのステータスを処理。</b> switch と <code>assertNever</code> の default を持つ <code>statusLabel(s)</code> を書きます。新しいステータスを追加し、コンパイラが switch を指し示すのを確かめましょう。',
      '<b>コピーせず導く。</b> 新しいインターフェースを書く代わりに、<code>OrderSummary</code> は Pick で、<code>OrderPatch</code> は Omit の Partial で作ります。',
      '<b>安全に合計。</b> paid と shipped の注文だけを合計し、空のリストなら 0 を返す <code>totalYen(orders)</code> を書きます。',
      '<b>確認。</b> エラーがなくなるまで <code>npx tsc --noEmit</code> を実行し、ファイル末尾の小さなデモをコンパイルして実行します。'
    ],
    starter: TSL_STARTER.code,
    lang: 'typescript',
    done: [
      'strict と noUncheckedIndexedAccess を有効にして npx tsc --noEmit のエラーが 0 件',
      'ファイルのどこにも any がなく、生の入力に "as Order" も使っていない',
      'parseOrder が注文 2（totalYen が文字列）を明確な問題点とともに拒否する',
      '新しいステータスの kind を追加すると、処理するまで statusLabel がコンパイルできない',
      'デモの注文の totalYen が 7300 と表示される'
    ],
    stretch: [
      '手書きのパーサーを Zod などのスキーマライブラリに置き換え、Order をスキーマから推論する。',
      '円の金額にブランド型を使い、ただの number を誤って渡せないようにする。',
      'コードを models.ts と api.ts に分け、できる限り import type を使い、"declaration": true で .d.ts ファイルを出力する。'
    ]
  }
};
