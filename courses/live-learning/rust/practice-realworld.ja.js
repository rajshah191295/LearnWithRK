/* Rust Basics track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Companies and figures are fictional and match the lessons (peak 62%; p99 420 → 160 ms; scores 3.8 / 3.9 / 2.7). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cargo-team-workflow': {
    quiz: [
      { q: 'Cargo.toml に fare-rules = "1.2" とあります。Cargo が選んでよいバージョンは？', o: ['2.0.0', '1.1.9', '1.7.3', '0.9.0'], a: 2,
        why: 'ただの "1.2" はキャレット指定で、>=1.2.0 かつ <2.0.0 です。1.7.3 は当てはまり、2.0.0 は API が壊れうる新しいメジャーバージョンです。' },
      { q: 'サービスで Cargo.lock をコミットするのはなぜですか？', o: ['コンパイルが速くなるから', 'どのビルドもまったく同じ依存関係のバージョンを使う', 'Git に入っていないと Cargo がビルドを拒否するから', 'API キーを保存するから'], a: 1,
        why: 'ロックファイルは解決されたバージョンを記録するので、手元の PC、CI、本番がすべて同じコードをコンパイルします。' },
      { q: 'CI での cargo clippy -- -D warnings は何をしますか？', o: ['コードを整形する', 'ログから警告を消す', 'ドキュメントテストだけを実行する', 'すべてのリント警告をエラーとして扱い、ビルドを失敗させる'], a: 3,
        why: '-D warnings はすべての警告を拒否します。リントの指摘は、気づかれずにたまる代わりにマージを止めます。' },
      { q: 'チームメイトが cargo run で時間を測り、Rust は遅いと言います。最初に何を確かめますか？', o: ['--release でビルドしたかどうか', 'Rust のエディション', 'テストの数', 'rustfmt の設定'], a: 0,
        why: 'cargo run はデフォルトで最適化なしのデバッグモードでビルドします。チームのベンチマークでは、リリースは約 12 倍速でした。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> Rust サービスの CI の手順をシェルコマンドで書いてください。整形のチェック、警告をエラーにしたリント、全テストの実行、最適化したバイナリのビルドです。最初の失敗でジョブを止めます。',
      hint: 'set -e のあとに cargo コマンドを 4 つ、安いものから高いものの順に並べます。',
      solution: 'set -e                                   # stop at the first failing step\ncargo fmt --all --check\ncargo clippy --all-targets -- -D warnings\ncargo test --workspace\ncargo build --release',
      lang: 'shell'
    }
  },
  'incident-unwrap': {
    quiz: [
      { q: '形式のおかしい価格 1 つが、なぜ障害になったのでしょう？', o: ['データベースが遅かった', 'unwrap() がパニックし、ワーカーが同じ項目を読み直し続けた', 'パートナーのフィードが止まっていた', 'メモリリーク'], a: 1,
        why: 'パニックでワーカーが落ち、再起動で同じメッセージを読み、また落ちました。すべての価格を止めたクラッシュループです。' },
      { q: 'オンコールのエンジニアがまずすべきことは？', o: ['パーサーを書き直す', 'ポストモーテムを書く', '被害を止める: 問題のフィードをフラグで止める', 'unwrap() を書いた人を突き止める'], a: 2,
        why: 'まず影響を抑えてお客さまが買えるようにし、コードの修正と振り返りはそのあとです。よいポストモーテムに責任追及は含まれません。' },
      { q: 'price_yen_safe("¥3,500") は何を返しますか？', o: ['Ok(3500)', 'Err(BadPrice("¥3,500"))', 'Ok(3)', 'パニック'], a: 0,
        why: '関数は先頭の ¥ とカンマを取り除くので、"3500" が解析できます。それでも読めないテキストだけが Err(BadPrice) になります。' },
      { q: 'サービスのコードに新しい unwrap() が増えるのを一番よく防ぐのは？', o: ['エラー処理についての Wiki ページ', 'コードレビューだけ', 'ログを増やす', 'CI でチェックする #![deny(clippy::unwrap_used)]'], a: 3,
        why: 'CI で強制するリントは、新しいケースを自動ですべて捕まえます。Wiki やレビューも役立ちますが、忙しい日には見落としが出ます。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> パートナーが <code>"3500円"</code> のような価格も送るようになりました。<code>price_yen_safe</code> を拡張して <code>"3500"</code>、<code>"¥3,500"</code>、<code>"3500円"</code> を受け付け、<code>"free"</code> は引き続き拒否するようにし、テストケースを追加してください。',
      hint: 'trim_end_matches は trim_start_matches と同じように、反対側から働きます。',
      solution: 'fn price_yen_safe(raw: &str) -> Result<u32, FeedError> {\n    let s = raw\n        .trim()\n        .trim_start_matches(\'¥\')\n        .trim_end_matches(\'円\')\n        .replace(\',\', "");\n    s.parse().map_err(|_| FeedError::BadPrice(raw.into()))\n}\n\n#[test]\nfn feed_prices() {\n    assert_eq!(price_yen_safe("3500"), Ok(3500));\n    assert_eq!(price_yen_safe("¥3,500"), Ok(3500));\n    assert_eq!(price_yen_safe("3500円"), Ok(3500));\n    assert!(price_yen_safe("free").is_err());\n}',
      lang: 'rust'
    }
  },
  'rewrite-hotpath': {
    quiz: [
      { q: '書き直しを決める前にプロファイルを取るのはなぜですか？', o: ['Rust のコンパイルにプロファイルが必要だから', '遅い部分が CPU を使うコードではないかもしれないから', '管理職がグラフを求めるから', 'Python のコードは変更できないから'], a: 1,
        why: '時間のほとんどがデータベースやネットワークの待ちなら、速い言語にしてもほとんど変わりません。まず時間がどこで使われているかを測ります。' },
      { q: '選択肢 B は 3.9、A は 3.8 でした。なぜ B が選ばれたのでしょう？', o: ['A は完璧にチューニングしても 200 ms の目標に届かないから', 'B の方が新しい技術だから', '同点ならいつも Rust だから', 'C が安すぎたから'], a: 0,
        why: 'スコアが近かったので、必須要件で決まりました。重み付きの表は判断を支えますが、目標の確認の代わりにはなりません。' },
      { q: 'パイロットで、p99 が 34 ms ではなく 160 ms で止まったのはなぜですか？', o: ['PyO3 が 1 回の呼び出しに 126 ms 足すから', '残りの 126 ms はデータベースとネットワークの時間だから', 'Rust のコードがデバッグモードでビルドされたから', 'Python が Rust のコードを 2 回実行したから'], a: 1,
        why: 'Rust に移したのはホットパス（294 ms）だけで、それが 34 ms に下がりました。残りの 126 ms は、もともとその関数の CPU 処理ではありません。' },
      { q: 'この変更の稟議の要約に入れるべきものは？', o: ['コードの差分だけ', 'Rust の言語機能の一覧', 'インターネットから写したベンチマーク', 'お願いしたいこと、測定した効果、リスク、戻し方'], a: 3,
        why: '承認する人には、自分たちの測定に基づくコスト、効果、リスク、ロールバック計画が、承認できる形で必要です。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> ある Python サービスは、p99 の 300 ms のうち 30% を 1 つの関数で使っています。Rust でその関数が 10 倍速くなったら、p99 は最良でいくつになりますか？250 ms の目標を満たしますか？',
      hint: '300 ms をホットな部分と残りに分けます。速くなるのはホットな部分だけです。',
      solution: 'fn main() {\n    let p99 = 300;               // ms\n    let hot = p99 * 30 / 100;    // 90 ms in the function\n    let rest = p99 - hot;        // 210 ms elsewhere\n    let best = rest + hot / 10;  // 219 ms\n    println!("best p99 = {best} ms, meets 250 ms: {}", best <= 250);\n}\n// 219 ms meets the target, but tuning the Python might too:\n// compare the options before committing to Rust.',
      lang: 'rust'
    }
  }
});
