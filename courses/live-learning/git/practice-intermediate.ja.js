/* Git track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'stash': {
    quiz: [
      { q: 'レッスンの最初で <code>git switch main</code> が失敗したのはなぜですか？', o: ['main が削除されていたから', '未コミットの編集が、main 版の search.js で上書きされてしまうから', 'まだコミットが 1 つもなかったから', 'stash がいっぱいだったから'], a: 1,
        why: '切り替え先のブランチがローカルの変更を上書きしてしまう場合、Git は切り替えを拒否します。先にコミットするか stash しましょう。' },
      { q: '<code>git stash push -u</code> の <code>-u</code> は何を追加しますか？', o: ['notes.txt のような未追跡（新規）ファイルも保存する', 'stash を origin に push する', 'ステージ済みの変更だけを stash する', 'stash に名前を付ける'], a: 0,
        why: 'ただの <code>git stash</code> は追跡ファイルの変更だけを保存します。<code>-u</code> は未追跡ファイルも含め、<code>-m</code> は名前を付けます。' },
      { q: '<code>git stash pop</code> と <code>git stash apply</code> の違いは何ですか？', o: ['pop は main でしか使えない', 'apply は変更をコミットもする', 'どちらも同じ', 'pop は適用してエントリを削除し、apply はエントリをスタックに残す'], a: 3,
        why: '同じ変更をまた使うかもしれないとき（例：別のブランチでも使う）は apply を使います。' },
      { q: '2 回 stash しました。<code>stash@{0}</code> はどのエントリですか？', o: ['最も古いもの', 'サイズが小さいほう', '最も新しいもの', 'main で作ったもの'], a: 2,
        why: 'stash はスタックです。最新のエントリは常に <code>{0}</code> で、古いものは <code>{1}</code>、<code>{2}</code>… へ下がります。' }
    ],
    tryit: {
      task: '追跡ファイルを編集し、新しいファイルを 1 つ作ります。両方をメッセージ付きで stash し、<code>git status</code> がクリーンなことを確認し、別のブランチでコミットしてから戻って、<code>git stash pop</code> で作業を復元してください。',
      hint: '<code>-u</code> がないと、新しいファイルはフォルダに残ります。<code>git stash list</code> には <code>stash@{0}</code> の横にメッセージが表示されます。',
      solution: [
        '$ echo "draft" >> README.md',
        '$ echo "todo" > notes.txt',
        '$ git stash push -u -m "wip readme"',
        '$ git status --short          # 何も表示されない',
        '$ git switch -c hotfix',
        '$ git commit --allow-empty -m "Urgent fix"',
        '$ git switch -',
        '$ git stash list              # stash@{0}: On main: wip readme',
        '$ git stash pop',
        '$ git status --short          # M README.md, ?? notes.txt'
      ].join('\n'),
      lang: 'git'
    }
  },

  'merge-conflicts': {
    quiz: [
      { q: 'マージが<b>競合</b>で止まるのはどんなときですか？', o: ['両方のブランチに新しいコミットがあるときは常に', '共通のベース以降に、両方のブランチが同じ行を別々に変更したとき', 'ファイルが改名されたとき', 'ブランチごとに作成者が違うとき'], a: 1,
        why: '片側だけで変更された行は自動でマージされます。両側で別々に変更された行だけが、人の判断を必要とします。' },
      { q: '競合ブロックで、<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> と <code>=======</code> の間にあるのはどのテキストですか？', o: ['共通のベースの版', 'feature の版', '今いるブランチ（main）の版', 'Git が提案する修正'], a: 2,
        why: 'HEAD は今いるブランチ、つまり「ours」です。<code>=======</code> の後ろは取り込むブランチ、つまり「theirs」です。' },
      { q: 'ファイルを直してマーカーを削除しました。次に実行する 2 つのコマンドは？', o: ['git add price.js の後に git commit', 'git merge --abort の後に git push', 'git stash の後に git merge', 'git reset --hard の後に git commit'], a: 0,
        why: '<code>git add</code> でファイルを解決済みにし、<code>git commit</code> で親が 2 つのマージコミットを記録します。' },
      { q: 'main は税率を 0.10 に変え、feature は TAX を TAX_RATE に改名しました。両方の意図を残す解決はどれですか？', o: ['const TAX = 0.10;', 'const TAX_RATE = 0.08;', '両方の行を残す', 'const TAX_RATE = 0.10;'], a: 3,
        why: '新しい名前は feature から、新しい税率は main から取ります。両方の行を残すと定数が 2 つ定義されてしまい、feature の残りのコードは TAX_RATE を使っています。' }
    ],
    tryit: {
      task: 'わざと競合を起こしてみましょう：2 つのブランチで、1 つのファイルの同じ行を別々に変更します。マージしてマーカーを読み、手で解決してマージを完了させます。次にもう一度同じことをして、今度は <code>git merge --abort</code> を使います。',
      hint: 'まず main で 1 行だけのファイルをコミットし、両方のブランチがそのベースを共有するようにします。競合中の <code>git diff</code> は両側を表示します。',
      solution: [
        '$ echo "const TAX = 0.08;" > price.js && git add price.js && git commit -m "Base"',
        '$ git switch -c feature',
        '$ echo "const TAX_RATE = 0.08;" > price.js && git commit -am "Rename"',
        '$ git switch main',
        '$ echo "const TAX = 0.10;" > price.js && git commit -am "New rate"',
        '$ git merge feature          # price.js で CONFLICT',
        '$ echo "const TAX_RATE = 0.10;" > price.js',
        '$ git add price.js',
        '$ git commit --no-edit       # マージ完了'
      ].join('\n'),
      lang: 'git'
    }
  },

  'tags-semver': {
    quiz: [
      { q: 'タグとブランチの主な違いは何ですか？', o: ['タグは最初のコミットしか指せない', 'タグはリモートにしか保存されない', 'ブランチは新しいコミットとともに進み、タグは自分のコミットにとどまる', 'タグはファイルをコピーする'], a: 2,
        why: 'どちらもコミットの名前ですが、タグはリリースのような 1 つの固定点に印を付けるためのものです。' },
      { q: '現在のバージョンは v1.4.2 です。何も壊さない新機能を追加しました。次のバージョンは？', o: ['v1.5.0', 'v1.4.3', 'v2.0.0', 'v1.5.2'], a: 0,
        why: '互換性のある機能は MINOR を上げ、PATCH を 0 に戻します。' },
      { q: '現在のバージョンは v1.4.2 です。利用者が呼び出している古い API を削除しました。次のバージョンは？', o: ['v1.5.0', 'v1.4.3', 'v1.5.3', 'v2.0.0'], a: 3,
        why: '破壊的変更は MAJOR を上げ、MINOR と PATCH を 0 に戻します。' },
      { q: '<code>git describe --tags</code> が <code>v2.0.0-1-g7c3e</code> と出力しました。<code>1</code> は何を意味しますか？', o: ['最初のタグであること', 'HEAD がタグ v2.0.0 の 1 コミット後にあること', 'パッチ番号が 1 であること', 'push されていないタグが 1 つあること'], a: 1,
        why: '形式は、最も近いタグ、そのタグからのコミット数、そして <code>g</code> と短いハッシュです。' }
    ],
    tryit: {
      task: '<code>1.4.2</code> のようなバージョンと種類（<code>fix</code>、<code>feat</code>、<code>break</code>）を受け取り、次のバージョンを出力する小さなシェル関数 <code>bump</code> を書いてください。次に、その結果で現在のコミットに注釈付きタグを付けます。',
      hint: 'バージョンは <code>IFS=. read MA MI PA</code> で分割します。feat なら MI に 1 を足して PA=0、break なら MA に 1 を足して MI=0、PA=0 にします。',
      solution: [
        'bump() {',
        '  IFS=. read MA MI PA <<< "$1"',
        '  case "$2" in',
        '    fix)   PA=$((PA + 1)) ;;',
        '    feat)  MI=$((MI + 1)); PA=0 ;;',
        '    break) MA=$((MA + 1)); MI=0; PA=0 ;;',
        '  esac',
        '  echo "$MA.$MI.$PA"',
        '}',
        '$ bump 1.4.2 feat        # 1.5.0',
        '$ git tag -a "v$(bump 1.4.2 feat)" -m "Minor release"',
        '$ git push origin v1.5.0'
      ].join('\n'),
      lang: 'git'
    }
  },

  'reflog': {
    quiz: [
      { q: '<code>git reset --hard HEAD~2</code> の後、新しいほうの 2 つのコミットは削除されていますか？', o: ['はい、すぐに完全に削除される', 'いいえ、まだ存在するが、どのブランチもそれを指していない', 'はい、push していなければ', 'いいえ、stash に移された'], a: 1,
        why: 'コミットは到達できなくなります。reflog はまだそれを覚えていて、Git が削除するのはずっと後です。' },
      { q: '<code>HEAD@{1}</code> は何を意味しますか？', o: ['プロジェクトの最初のコミット', 'HEAD の親', '1 回前の移動時に HEAD がいた場所', 'HEAD より 1 つ先のコミット'], a: 2,
        why: 'reflog の名前は HEAD の移動を新しい順に数えます。<code>HEAD~1</code> は親、<code>HEAD@{1}</code> は 1 つ前の位置です。' },
      { q: 'reflog で取り戻せ<b>ない</b>ものはどれですか？', o: ['間違ったリベースで失ったコミット', 'git branch -D で削除したブランチ', 'reset で消したコミット', '一度もコミットせず、reset --hard で消えた編集'], a: 3,
        why: 'reflog は HEAD がいたコミットを記録します。未コミットの作業はそもそもコミットではないので、見つけるものがありません。' },
      { q: 'チームメイトが自分のノート PC でコミットを失いました。あなたのマシンの <code>git reflog</code> で見つけられますか？', o: ['いいえ、reflog はリポジトリごとにローカル', 'はい、reflog は origin を通じて共有される', 'はい、git fetch の後なら', '同じブランチにいる場合だけ'], a: 0,
        why: '各クローンは独自の reflog を持ち、push も fetch もされません。本人が自分で実行する必要があります。' }
    ],
    tryit: {
      task: 'コミットを 3 つ作り、<code>git reset --hard HEAD~2</code> で最後の 2 つを「失って」ください。<code>git reflog</code> でそれを見つけて取り戻します。1 回は <code>git reset --hard</code> で、もう 1 回は <code>rescue</code> という名前のブランチを作って。',
      hint: 'reflog では、reset の行のすぐ下に、reset の前に HEAD がいた場所が表示されます。そのハッシュをコピーします。',
      solution: [
        '$ git commit --allow-empty -m "Add table"',
        '$ git commit --allow-empty -m "Add filters"',
        '$ git commit --allow-empty -m "Add charts"',
        '$ git reset --hard HEAD~2',
        '$ git reflog -3',
        '# a1b2 HEAD@{0}: reset: moving to HEAD~2',
        '# e5f6 HEAD@{1}: commit: Add charts',
        '$ git branch rescue HEAD@{1}       # 名前を付けて残す',
        '$ git reset --hard HEAD@{1}        # または main を戻す',
        '$ git log --oneline -3'
      ].join('\n'),
      lang: 'git'
    }
  }
});
