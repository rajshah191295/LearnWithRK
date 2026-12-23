/* Git track — cheat sheet + mini project (rendered by renderResource in player.js). Covers all four levels. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '基本',
      rows: [
        ['3 つの領域', '作業ディレクトリ → <code>git add</code> → ステージングエリア（インデックス） → <code>git commit</code> → リポジトリ'],
        ['<code>git status</code>', '変更済み・ステージ済み・未追跡のものを表示。<code>-s</code> で短い形式'],
        ['<code>git add -p</code>', 'ファイルの一部のハンクだけをステージし、コミットの焦点を絞る'],
        ['<code>git commit -m "…"</code>', 'ステージしたスナップショットを保存。ブランチと HEAD がそこへ移動'],
        ['<code>git diff</code> / <code>--staged</code>', '未ステージの変更 / 次のコミットに含まれる内容'],
        ['<code>git log --oneline --graph</code>', 'ブランチの線付きのコンパクトな履歴']
      ]
    },
    {
      h: 'ブランチ',
      rows: [
        ['ブランチ', 'コミットに付いた動くラベル。作成しても何もコピーされない'],
        ['HEAD', '今いる場所。通常は今いるブランチ'],
        ['<code>git switch -c name</code>', 'ブランチを作り、HEAD をそこへ移動'],
        ['fast-forward', '一方が単に先に進んでいるだけのときのマージ：ラベルがスライドし、新しいコミットはできない'],
        ['マージコミット', '分岐した履歴を結合する。親が 2 つある'],
        ['<code>git rebase main</code>', '自分のコミットを main の上に再適用：新しいハッシュ、一直線の履歴'],
        ['黄金律', 'まだ誰も持っていないコミットだけをリベースする']
      ]
    },
    {
      h: 'リモート',
      rows: [
        ['origin', 'クローン元のリモートのデフォルト名'],
        ['<code>git push</code>', '自分のコミットをアップロードし、リモートブランチを進める'],
        ['<code>git fetch</code>', 'コミットをダウンロードして <code>origin/main</code> を更新。自分のブランチは変わらない'],
        ['<code>git pull</code>', '<code>fetch</code> + <code>merge</code>（<code>--rebase</code> ならリベース）'],
        ['拒否された push', 'リモートに自分にないコミットがある：fetch して取り込む。force はしない'],
        ['<code>--force-with-lease</code>', 'リモートが最後に見たときの位置にある場合だけ force する']
      ]
    },
    {
      h: '日々のワークフロー',
      rows: [
        ['<code>git stash push -u -m "…"</code>', '未追跡ファイルも含め、未コミットの作業を棚に置く'],
        ['<code>git stash pop</code>', '最新の stash を適用して削除する。<code>apply</code> なら残す'],
        ['競合マーカー', '<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> 自分側（ours）、<code>=======</code>、<code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> 相手側（theirs）：編集し、<code>git add</code> してからコミット'],
        ['<code>git merge --abort</code>', '競合したマージをあきらめ、マージ前の状態に戻る'],
        ['<code>git tag -a v1.2.0 -m "…"</code>', '注釈付きタグ：動かないラベル'],
        ['SemVer', 'MAJOR 破壊的変更 · MINOR 新機能 · PATCH バグ修正'],
        ['<code>git push --follow-tags</code>', 'コミットと、その注釈付きタグを push']
      ]
    },
    {
      h: '取り消し',
      rows: [
        ['<code>git restore file</code>', 'ファイルへの未ステージの編集を破棄'],
        ['<code>git restore --staged file</code>', 'ステージを取り消し、編集は残す'],
        ['<code>git reset --hard HEAD~1</code>', 'ブランチを戻してコミットを消す：ローカルの作業だけに使う'],
        ['<code>git revert &lt;commit&gt;</code>', 'コミットを打ち消す新しいコミットを追加：共有ブランチでも安全'],
        ['<code>git reflog</code>', 'HEAD がいた場所を記録するローカルの日誌。「失われた」コミットを見つける'],
        ['<code>git reset --hard HEAD@{1}</code>', '1 回前の移動時に HEAD がいた場所に戻る']
      ]
    },
    {
      h: '履歴を扱うツール',
      rows: [
        ['<code>git cherry-pick &lt;commit&gt;</code>', '1 つのコミットの差分を HEAD の上に新しいコミットとして適用。<code>-x</code> で元のコミットを記録'],
        ['<code>git rebase -i HEAD~3</code>', '直近 3 つのコミットを編集。todo リストは古い順'],
        ['pick · reword · squash · fixup · drop', 'そのまま · メッセージを変更 · メッセージ付きで統合 · メッセージなしで統合 · 削除'],
        ['<code>git bisect start / bad / good</code>', '最初の不良コミットを二分探索：テストは約 log₂(n) 回'],
        ['<code>git bisect run cmd</code>', 'スクリプトに good（exit 0）か bad（exit 1）かを判定させる'],
        ['<code>git bisect reset</code>', '探索を終えて、開始した場所に戻る']
      ]
    },
    {
      h: 'チームでの作業',
      rows: [
        ['トランクベース', '短いブランチを少なくとも毎日マージ。main は常にデプロイ可能。フラグで未完成の作業を隠す'],
        ['遅れ / 進み（behind / ahead）', '<code>git rev-list --left-right --count main...branch</code>'],
        ['PR の差分', '<code>git diff main...branch</code>：ドット 3 つ = マージベース以降の変更'],
        ['スタック PR', '小さな PR がそれぞれ 1 つ下を対象にする。squash マージの後は <code>git rebase --onto main old-base branch</code>'],
        ['強制更新（forced update）', '<code>git fetch</code> が <code>+ old...new</code> と表示。<code>git log new..old</code> で失われたものを一覧'],
        ['ブランチ保護', 'main への force-push を禁止し、レビューと CI の成功を必須にする'],
        ['共有フック', '<code>git config core.hooksPath .githooks</code>。pre-commit は数秒に抑え、影響を受けるテストは pre-push、すべては CI で']
      ]
    }
  ],
  project: {
    title: '自分のノート PC で、小さなチームのリポジトリを最初から最後まで運用する',
    intro: 'ホスティングサービスを使わずに、このトラック全体を実践します。ベアリポジトリがサーバー（<code>origin</code>）の役を、2 つのクローンが 2 人のチームメイト <b>Ana</b> と <b>Ben</b> の役をします。ブランチを作り、競合させ、リリースし、レビューし、わざと壊して復旧します。すべて使い捨てのフォルダで行うので、何が起きても大丈夫です。',
    steps: [
      '<b>準備。</b>スタータースクリプトを実行します。<code>origin.git</code>（ベア）を作り、<code>main</code> に最初のコミットがある <code>ana/</code> と <code>ben/</code> をクローンします。',
      '<b>基本。</b>Ana として、関数 <code>total(items)</code> を持つ <code>price.py</code> を追加します。<code>git add -p</code> でステージし、コミットして push します。Ben として <code>git pull</code> し、<code>git log --oneline --graph</code> を確認します。',
      '<b>ブランチと競合。</b>2 人ともブランチを作り、<code>price.py</code> の<b>同じ行</b>を変更します。Ana が先にマージします。Ben は main を自分のブランチにマージし、競合マーカーを解決して push します。',
      '<b>Stash。</b>編集の途中で、Ben は main のタイプミスを直さなければなりません。<code>git stash push -u</code> を使い、main で修正してコミットし、元に戻って <code>git stash pop</code> します。',
      '<b>リリース。</b>現在の main に注釈付きタグ <code>v1.0.0</code> を付け、修正を加えて <code>v1.0.1</code> をタグ付けし、<code>--follow-tags</code> で push します。<code>git describe --tags</code> を実行します。',
      '<b>きれいな履歴。</b>ブランチに雑なコミットを 3 つ作り、push する前に <code>git rebase -i</code> で 1 つにスカッシュします。',
      '<b>スタックでのレビュー。</b>機能を 2 つのスタックしたブランチ（バックエンド、次に UI）として作ります。1 つ目を squash マージし、2 つ目を <code>git rebase --onto</code> で main の上に移します。',
      '<b>バグを探す。</b>12 個のコミットのうち 1 つが <code>total()</code> を壊すようにします。<code>git bisect run python test_price.py</code> でそれを見つけ、<code>git revert</code> で修正します。',
      '<b>インシデント訓練。</b>Ben として、古いコミットを main に force-push します。Ana として <code>git fetch</code> の forced-update の行を読み、<code>git log new..old</code> で失われたコミットを一覧にし、ブランチ、マージ、通常の push で復元します。',
      '<b>共有フック。</b>1 MB を超えるファイルと、<code>PRIVATE KEY</code> を含む行をブロックする <code>.githooks/pre-commit</code> を追加します。両方のクローンで <code>core.hooksPath</code> を使って有効にし、悪いコミットをブロックすることを確かめます。'
    ],
    starter: [
      '#!/bin/sh',
      '# git-lab.sh: 1 つのフォルダにサーバーとチームメイト 2 人',
      'set -e',
      'rm -rf git-lab && mkdir git-lab && cd git-lab',
      'git init --bare -b main origin.git',
      'git clone -q origin.git ana',
      'git clone -q origin.git ben',
      'for who in ana ben; do',
      '  git -C "$who" config user.name "$who"',
      '  git -C "$who" config user.email "$who@example.com"',
      '  git -C "$who" symbolic-ref HEAD refs/heads/main',
      'done',
      'cd ana',
      'printf "# Team lab\\n" > README.md',
      'git add README.md',
      'git commit -q -m "Initial commit"',
      'git push -q -u origin main',
      'cd ../ben && git pull -q origin main && git branch -q -u origin/main',
      'cd .. && echo "Ready: cd git-lab/ana or git-lab/ben"',
      '',
      '# TODO 手順 2: Ana として、total(items) を持つ price.py を追加',
      '# TODO 手順 8: total() が間違っていると 1 で終了する test_price.py を書く',
      '# TODO 手順 10: .githooks/pre-commit を追加し、次を実行',
      '#   git config core.hooksPath .githooks   （両方のクローンで）'
    ].join('\n'),
    lang: 'git',
    stretch: [
      '<b>フィーチャーフラグ：</b>作りかけの機能を、設定ファイルのフラグの後ろに隠して main にマージし、main をリリース可能に保ちます。後のコミットでフラグをオンにします。',
      '<b>lease のテスト：</b><code>--force-with-lease</code> でインシデント訓練を繰り返し、Ben が見ている origin の状態が古いために拒否されることを示します。',
      '<b>遅れのレポート：</b>ブランチごとに main より何コミット遅れ、何コミット進んでいるかを表示し、3 日より古いブランチに印を付けるスクリプトを書きます。',
      '<b>影響を受けるテスト：</b>リポジトリを <code>app/</code> と <code>lib/</code> の 2 つのフォルダに分け、app が lib を使うようにします。<code>origin/main</code> 以降に変更されたフォルダのテストだけを実行し、lib が変更されたときは app も実行する pre-push フックを書きます。'
    ]
  }
};
