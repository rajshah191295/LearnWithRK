/* Git track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gt-branching-strategy': {
    quiz: [
      { q: '<code>git rev-list --left-right --count origin/main...feature</code> は何を表示しますか？', o: ['それぞれの側で変更されたファイルの数', 'main だけにあるコミット数（遅れ）、次に feature だけにあるコミット数（進み）', 'ブランチの経過日数', '両方のブランチのコミットを合計した数'], a: 1,
        why: 'ドット 3 つと <code>--left-right</code> で、左側だけ・右側だけから到達できるコミットを数えるので、「遅れ」と「進み」が分かります。' },
      { q: 'main には 1 日に約 6 コミットが入ります。作成から 12 日のブランチは、約何コミット遅れていますか？', o: ['12', '18', '72', '6'], a: 2,
        why: '12 日 × 1 日 6 コミット = 72 コミット。ブランチがまだ見ていないこれだけのコミットがあるので、マージで競合が起きました。' },
      { q: 'レッスンでは、GitFlow のリードタイムはブランチ上で 9 日、リリーストレイン待ちで 7 日、凍結で 2 日でした。合計は？', o: ['18 日', '9 日', '14 日', '16 日'], a: 0,
        why: '9 + 7 + 2 = 最初のコミットから顧客まで 18 日。マージでデプロイするトランクベースにすると、約 17 時間まで短くなりました。' },
      { q: 'トランクベースのチームは、作るのに 2 週間かかる機能をどうマージしますか？', o: ['長く続くブランチで作り、最後にマージする', '完成するまで作業を始めずに待つ', '毎日小さくマージし、完成するまでフィーチャーフラグで隠す', 'リリースブランチに直接コミットする'], a: 2,
        why: 'フィーチャーフラグはマージとリリースを分けます：作りかけのコードは main にありますが、顧客にはオフになっています。' }
    ],
    tryit: {
      task: '<code>origin/feature/</code> の下にあるすべてのリモートブランチについて、<code>origin/main</code> より何コミット<b>遅れ</b>、何コミット<b>進んで</b>いるかを表示するループを書いてください。次に、最後のコミットが 7 日より前のブランチを一覧にします。',
      hint: '<code>git rev-list --left-right --count origin/main...$b</code> は「遅れ 進み」を返します。日付には <code>git for-each-ref --sort=committerdate --format=\'%(committerdate:relative) %(refname:short)\' refs/remotes/origin/feature</code> を使います。',
      solution: [
        '$ git fetch --prune',
        '$ for b in $(git branch -r | grep origin/feature/); do',
        '>   echo "$b $(git rev-list --left-right --count origin/main...$b)"',
        '> done',
        'origin/feature/cart-v2 72 9',
        'origin/feature/coupons 54 6',
        '',
        '# 直近 7 日間にコミットがないブランチ',
        '$ git for-each-ref refs/remotes/origin/feature \\',
        '>   --format=\'%(committerdate:unix) %(refname:short)\' |',
        '>   awk -v cut=$(( $(date +%s) - 7*24*3600 )) \'$1 < cut {print $2}\''
      ].join('\n'),
      lang: 'git'
    }
  },
  'gt-pull-requests': {
    quiz: [
      { q: 'プルリクエストの差分が<b>ドット 3 つ</b>（<code>main...branch</code>）を使うのはなぜですか？', o: ['main から分かれた地点とブランチを比べるので、ブランチ自身の変更だけが表示される', '直近 3 つのコミットを含める', 'ブランチに欠けている main 側の変更を表示する', '空白の違いを無視する'], a: 0,
        why: 'ドット 3 つはマージベースに対する差分です。ドット 2 つだと、その後 main に入った変更もすべて表示されますが、それは作者が書いたものではありません。' },
      { q: 'スタックでは、PR 2（<code>cart/2-api</code>）の対象はどのブランチにすべきですか？', o: ['main', 'cart/4-tests', 'cart-v2', 'cart/1-model（土台にしたブランチ）'], a: 3,
        why: '1 つ下のブランチを対象にすれば、PR には自分の差分だけが表示されます。PR 1 がマージされたら、PR 2 の対象を main に変更します。' },
      { q: 'PR 1 が <b>squash マージ</b>されました。<code>cart/2-api</code> を、PR 1 のコミットの古いコピーを除いて main 上に移すコマンドはどれですか？', o: ['<code>git merge main</code>', '<code>git rebase --onto origin/main cart/1-model cart/2-api</code>', '<code>git cherry-pick cart/1-model</code>', '<code>git reset --hard origin/main</code>'], a: 1,
        why: '<code>--onto</code> は <code>cart/1-model</code> より後のコミットだけを再適用します。squash された PR 1 はすでに main にあります。' },
      { q: '180、310、420、330 行の 4 つの断片は、レビューに約 3、9、9、9 時間かかり、並行して進みます。カート全体のレビューが終わるのはいつですか？', o: ['約 30 時間後', '約 3 時間後', '約 9 時間後（最も遅い断片）', '約 21 時間後'], a: 2,
        why: '並行レビューは最も遅いものが終わった時点で完了します：約 9 時間。1,240 行の PR 1 つだと約 30 時間でした。' }
    ],
    tryit: {
      task: '<code>src/report/query.sql</code>、<code>src/report/api.py</code>、<code>web/report.html</code> を変更する大きなブランチ <code>report</code> があります。2 つのブランチのスタックを作ってください：<code>origin/main</code> から <code>report/1-backend</code>（クエリ + API）、その上に <code>report/2-ui</code>。何も失われていないことを確認します。',
      hint: '<code>git checkout report -- &lt;paths&gt;</code> は、別のブランチのファイルを作業ツリーとインデックスにコピーします。<code>git diff report report/2-ui</code> が空なら、スタックは一致しています。',
      solution: [
        '$ git switch -c report/1-backend origin/main',
        '$ git checkout report -- src/report/query.sql src/report/api.py',
        '$ git commit -m "Report: query and API"',
        '$ git switch -c report/2-ui',
        '$ git checkout report -- web/report.html',
        '$ git commit -m "Report: page"',
        '$ git diff --stat report report/2-ui     # 空：何も失われていない',
        '$ git push -u origin report/1-backend report/2-ui',
        '# PR 1: report/1-backend -> main',
        '# PR 2: report/2-ui -> report/1-backend'
      ].join('\n'),
      lang: 'git'
    }
  },
  'gt-recover-lost-work': {
    quiz: [
      { q: 'チームメイトが force-push した後、<code>git fetch</code> が <code>+ 7d1e...4a2c main -> origin/main (forced update)</code> と表示しました。<b>古い</b>先端はどちらのハッシュですか？', o: ['4a2c', '7d1e', 'どちらでもない：古い先端は削除された', 'どちらも新しい先端'], a: 1,
        why: '形式は <code>old...new</code> です。7d1e は force-push の前に origin/main があった場所で、まだあなたのディスクにあります。' },
      { q: '古い先端にはあったのに新しい先端から消えたコミットを一覧にするコマンドはどれですか？', o: ['<code>git log 7d1e..4a2c</code>', '<code>git diff 4a2c 7d1e</code>', '<code>git log 4a2c..7d1e</code>', '<code>git status</code>'], a: 2,
        why: '<code>A..B</code> は「B からは到達できるが A からは到達できない」という意味です。A = 新しい先端、B = 古い先端にすれば、失われたコミットが得られます。' },
      { q: 'rescue ブランチを force <b>なし</b>で main に push できるのはなぜですか？', o: ['ブランチ保護がオフになっていたから', '現在の origin/main をマージしているので、push は main を前に進めるだけだから', 'rescue ブランチのほうがコミットが少ないから', '別のノート PC からの push には force が要らないから'], a: 1,
        why: 'マージコミットが現在のリモートの先端を親に持つので、更新は fast-forward になり、誰の作業も上書きされません。' },
      { q: '<code>git push --force-with-lease</code> が push を拒否するのはどんなときですか？', o: ['リモートブランチが、リモート追跡参照の示す位置にないとき', 'main という名前のブランチでは常に', 'ブランチに 2 つ以上のコミットがあるとき', '作業ツリーに未コミットの変更があるとき'], a: 0,
        why: 'lease は、最後の fetch 以降に誰も push していないことを確かめます。Ren は fetch していなかったので、push は止められていたはずです（「stale info」）。' }
    ],
    tryit: {
      task: '安全なサンドボックスでインシデントを再現してみましょう：「origin」となるベアリポジトリと 2 つのクローン（A と B）を作り、A から 3 つのコミットを push してから、B から古いコミットを force-push します。force を使わずに、クローン A から 3 つのコミットを復旧してください。',
      hint: 'クローン A で <code>git fetch</code> すると <code>old...new (forced update)</code> が表示されます。古いハッシュにブランチを作り、<code>origin/main</code> をマージして、そのブランチを main に push します。',
      solution: [
        '$ git init --bare origin.git',
        '$ git clone origin.git A && git clone origin.git B',
        '$ cd A && git commit --allow-empty -m base && git push -u origin HEAD:main',
        '$ cd ../B && git pull origin main && git commit --allow-empty -m "B work"',
        '$ cd ../A && for i in 1 2 3; do git commit --allow-empty -m "A $i"; done',
        '$ git push origin HEAD:main',
        '$ cd ../B && git push --force origin HEAD:main     # A 1..3 が消える',
        '$ cd ../A && git fetch origin',
        ' + 1111111...2222222 main -> origin/main (forced update)',
        '$ git log --oneline 2222222..1111111                # A 3, A 2, A 1',
        '$ git switch -c rescue 1111111',
        '$ git merge origin/main -m "Restore A 1..3"',
        '$ git push origin rescue:main                       # fast-forward'
      ].join('\n'),
      lang: 'git'
    }
  },
  'gt-hooks-monorepo': {
    quiz: [
      { q: '<code>.git/hooks</code> のフックがチームで共有されないのはなぜですか？', o: ['コミットのたびに Git が削除するから', 'Linux でしか動かないから', '.git フォルダはコミットされないので、push もクローンもされないから', 'フックは Python で書く必要があるから'], a: 2,
        why: '<code>core.hooksPath</code> で <code>.githooks</code> のようなコミット済みのフォルダを指定すれば、全員が同じフックを実行します。' },
      { q: '次のコミットのためにステージされたファイルを一覧にするコマンドはどれですか？', o: ['<code>git diff --name-only</code>', '<code>git diff --cached --name-only</code>', '<code>git log --name-only</code>', '<code>git ls-files</code>'], a: 1,
        why: '<code>--cached</code>（または <code>--staged</code>）はインデックスを HEAD と比べます。これがまさにコミットに含まれる内容です。' },
      { q: 'push で <code>packages/ui</code> と <code>docs</code> が変更されます。<code>apps/web</code> は <code>packages/ui</code> を使っています。pre-push で実行すべきスイートはどれですか？', o: ['ui と docs のみ', '4 つのパッケージすべて', 'ui、docs、web', 'web のみ'], a: 2,
        why: '変更されたパッケージと、それに依存するものすべてをテストします：ui の変更で web が壊れる可能性があります。api は影響を受けません。' },
      { q: 'フックがすべてのノート PC で動くのに、Pinecart が CI でも全スイートを実行するのはなぜですか？', o: ['フックは CI より遅いから', '誰でも <code>--no-verify</code> でフックを飛ばしたり編集したりできるので、CI が強制力のある関門だから', 'CI はフックの結果を読めないから', 'フックは main ブランチでしか動かないから'], a: 1,
        why: 'フックは素早いフィードバックをくれますが、任意です。必ず守るべきルールは、サーバー側の CI とブランチ保護で強制します。' }
    ],
    tryit: {
      task: 'ステージされたファイルのどれかが 1 MB を超えるか、<code>PRIVATE KEY</code> という文字列を含む場合にコミットをブロックする、共有の <code>pre-commit</code> フックを書いてください。全員がそれを使うように Git を設定します。',
      hint: '<code>git diff --cached --name-only --diff-filter=ACM</code> をループします。<code>git show :"$f"</code> で<b>ステージされた</b>内容を読めば、コミットされるものをチェックできます。exit 1 でコミットを止めます。',
      solution: [
        '$ mkdir -p .githooks && git config core.hooksPath .githooks',
        '$ cat .githooks/pre-commit',
        '#!/bin/sh',
        'fail=0',
        'for f in $(git diff --cached --name-only --diff-filter=ACM); do',
        '  size=$(git cat-file -s :"$f")',
        '  if [ "$size" -gt 1048576 ]; then',
        '    echo "too big: $f ($size bytes)"; fail=1',
        '  fi',
        '  if git show :"$f" | grep -q "PRIVATE KEY"; then',
        '    echo "secret in: $f"; fail=1',
        '  fi',
        'done',
        'exit $fail',
        '$ chmod +x .githooks/pre-commit',
        '$ git add .githooks && git commit -m "Add shared pre-commit hook"'
      ].join('\n'),
      lang: 'git'
    }
  }
});
