/* Git track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (scenes.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'add-commit': {
    quiz: [
      { q: 'レッスンで、<code>git add index.html</code> はファイルをどこにコピーしますか？', o: ['リポジトリ（新しいコミットとして）', 'ステージングエリア（インデックス）', 'リモートサーバー', '新しいブランチ'], a: 1,
        why: '<code>git add</code> はファイルの現在の版をステージするだけです。<code>git commit</code> するまで、履歴には何も入りません。' },
      { q: 'index.html、app.js、style.css を編集しましたが、<code>git add</code> したのは最初の 2 つだけです。次のコミットには何が含まれますか？', o: ['3 つすべての変更', 'style.css だけ', 'style.css も add するまで何も含まれない', 'index.html と app.js の変更'], a: 3,
        why: 'コミットはステージされたものを正確に保存します。style.css は変更されたまま作業ディレクトリに残り、後のコミットに回ります。' },
      { q: '<code>git commit</code> の後、<b>main</b> と <b>HEAD</b> はどうなりますか？', o: ['両方とも新しいコミットに移動する', 'main は移動し、HEAD は古いコミットにとどまる', 'push するまでどちらも動かない', 'HEAD がステージングエリアに移動する'], a: 0,
        why: 'HEAD は main を指していて、新しいコミットは HEAD のいるブランチを進めるので、両方とも新しいコミットを示します。' },
      { q: 'レッスンのスナップショットカードが示すように、コミットとは何ですか？', o: ['今日入力した行のリスト', '変更されたファイルだけのコピー', 'プロジェクト全体のスナップショットで、ハッシュで名付けられ、親とつながっている', 'リモートに保存されたバックアップ'], a: 2,
        why: '各コミットはツリー全体（変更のないファイルはコピーせず共有）と、親へのリンク、自分を識別するハッシュを記録します。' }
    ],
    tryit: {
      task: '新しいフォルダで <code>git init</code> を実行します。<code>a.txt</code> と <code>b.txt</code> を作り、<b>2 つ</b>のコミットを作ってください：1 つ目は a.txt だけ、2 つ目は b.txt。各ステップの後に <code>git log --oneline</code> と <code>git status</code> で確認します。',
      hint: 'ファイルを 1 つずつステージします：<code>git add a.txt</code>、次に <code>git commit -m "..."</code>。<code>git diff --staged</code> で次のコミットの内容が分かります。',
      solution: [
        '$ git init demo && cd demo',
        '$ echo "hello" > a.txt',
        '$ echo "world" > b.txt',
        '$ git add a.txt',
        '$ git commit -m "Add a.txt"',
        '$ git status --short         # ?? b.txt',
        '$ git add b.txt',
        '$ git commit -m "Add b.txt"',
        '$ git log --oneline          # コミットが 2 つ'
      ].join('\n'),
      lang: 'git'
    }
  },

  'branch': {
    quiz: [
      { q: '<code>git branch feature</code> は何を作りますか？', o: ['新しいフォルダに全ファイルのコピー', '現在のコミットを指す新しいラベル', '親のない新しいコミット', '新しいリモートリポジトリ'], a: 1,
        why: 'ブランチはコミットを指す動くポインタにすぎません。何もコピーされないので、ブランチは安価です。' },
      { q: '<code>git switch feature</code> は何を変えますか？', o: ['HEAD を feature に移す（ファイルも更新される）', 'feature のラベルを main に移す', 'main を削除する', 'マージコミットを作る'], a: 0,
        why: 'HEAD が feature を指すようになり、次のコミットは feature を進めます。作業ファイルはそのブランチのスナップショットと一致します。' },
      { q: 'feature にいて 2 つコミットしました。<b>main</b> はどこにありますか？', o: ['最新のコミット', '削除された', 'コミット 1 つ分前に進んだ', 'feature が始まったコミットのまま'], a: 3,
        why: '動くのは HEAD のいるブランチだけです。main は元の場所から動きません。' },
      { q: '<b>HEAD</b> は何を教えてくれますか？', o: ['リモート上の最新のコミット', 'プロジェクトの最初のコミット', '今いるブランチ（またはコミット）。新しいコミットが入る場所', 'コミット数が最も多いブランチ'], a: 2,
        why: 'HEAD は「現在地」です。通常はブランチを指していて、新しいコミットはそのブランチに追加されます。' }
    ],
    tryit: {
      task: 'どのリポジトリでもよいので、ブランチ <code>experiment</code> を作って切り替え、コミットを 1 つ作ってから main に戻ってください。<code>git log --oneline --all --graph</code> で main が動いていないことを確認します。',
      hint: '<code>git switch -c experiment</code> なら作成と切り替えを 1 ステップで行えます。',
      solution: [
        '$ git switch -c experiment',
        '$ echo "try" >> notes.txt',
        '$ git commit -am "Try an idea"',
        '$ git switch main',
        '$ git log --oneline --all --graph',
        '# experiment は 1 コミット進んでいて、main は変わっていない'
      ].join('\n'),
      lang: 'git'
    }
  },

  'merge': {
    quiz: [
      { q: '<code>git merge feature</code> が <b>fast-forward</b> になるのはどんなときですか？', o: ['feature のほうがファイルが多いとき', 'main に feature にないコミットがなく、main をそのまま前へスライドできるとき', '両方のブランチが同じファイルを変更したとき', '--no-ff を指定しない限り常に'], a: 1,
        why: 'main が feature の祖先なら、結合するものはありません。Git は main のラベルを feature のコミットに移すだけです。' },
      { q: 'レッスンのパート 2 のマージコミットには、親がいくつありますか？', o: ['2 つ', '1 つ', 'なし', '3 つ'], a: 0,
        why: 'マージコミットは 2 本の履歴を結合するので、両方の先端を親として記録します。' },
      { q: 'fast-forward マージの後、新しいコミットはいくつ作られますか？', o: ['マージコミットが 1 つ', 'feature のコミットごとに 1 つ', '2 つ', 'なし'], a: 3,
        why: 'fast-forward はブランチのポインタを動かすだけです。新しいコミットは作られません。' },
      { q: 'パート 2 で、Git が main を login へ fast-forward できないのはなぜですか？', o: ['login にコミットがないから', 'main が削除されていたから', 'main と login の両方に、相手にないコミットがある（履歴が分岐している）から', 'login がリモートにあるから'], a: 2,
        why: 'main には「Fix header」、login には「Login page」が入りました。どちらも相手の祖先ではないので、Git にはマージコミットが必要です。' }
    ],
    tryit: {
      task: '履歴を分岐させてマージしてみましょう：main から <code>login</code> を作ってコミットを 1 つ作り、main に戻って別のコミットを作ってから login をマージします。<code>git log --oneline --graph</code> を見て、親が 2 つあるコミットを探してください。',
      hint: 'マージで競合しないよう、ブランチごとに別のファイルを変更します。<code>git show --format=%P HEAD -s</code> でマージコミットの親が表示されます。',
      solution: [
        '$ git switch -c login',
        '$ echo "form" > login.html && git add login.html',
        '$ git commit -m "Login page"',
        '$ git switch main',
        '$ echo "fix" >> header.html && git commit -am "Fix header"',
        '$ git merge login -m "Merge login"',
        '$ git log --oneline --graph',
        '$ git show -s --format=%P HEAD   # 親のハッシュが 2 つ'
      ].join('\n'),
      lang: 'git'
    }
  },

  'rebase': {
    quiz: [
      { q: '<code>git rebase main</code> は feature のコミットに何をしますか？', o: ['削除する', '1 つのコミットにまとめる', '新しいコミットとして main の上に再適用する', 'main を feature の上に移す'], a: 2,
        why: 'feature の各コミットが新しいベースの上に再適用されます。変更内容は同じですが、コミットは新しいものです。' },
      { q: 'リベースしたコミットに新しいハッシュが付く（レッスンでは <code>\'</code> 付きで表示）のはなぜですか？', o: ['Git がタイムスタンプの接尾辞を付けるから', '親が変わり、親はハッシュの対象に含まれるから', 'リベースがファイルを圧縮するから', 'ハッシュは毎回ランダムだから'], a: 1,
        why: 'コミットのハッシュは、ツリー、親、作成者、メッセージを対象にしています。親が新しくなればハッシュも新しくなります。' },
      { q: 'リベースの後、feature を main に取り込むのはどんなマージですか？', o: ['fast-forward', '親が 2 つのマージコミット', 'squash マージ', 'マージはできない'], a: 0,
        why: 'feature は main の真上にあるので、main はそのまま前へスライドできます。一直線の履歴です。' },
      { q: 'レッスンの最後のルールはどれですか？', o: ['pull の前には必ずリベースする', 'main では決してマージを使わない', 'リベースはリモートサーバー上だけで行う', 'まだ誰も持っていない作業だけをリベースする'], a: 3,
        why: 'リベースはコミットを書き換えます。他の人がすでに古いコミットを持っていると、その人の履歴とあなたの履歴が一致しなくなります。' }
    ],
    tryit: {
      task: 'コミットが 2 つある feature ブランチを作り、main にコミットを 1 つ追加します。feature を main の上にリベースし、前後のハッシュを <code>git log --oneline</code> で比べてください。最後に main へ fast-forward マージします。',
      hint: '先に feature のハッシュを書き留めておきます。<code>git rebase main</code> の後はハッシュが変わりますが、それぞれに <code>git show</code> すると前と同じ変更が表示されます。',
      solution: [
        '$ git switch -c feature',
        '$ echo box > search.js && git add search.js && git commit -m "Search box"',
        '$ echo filters >> search.js && git commit -am "Search filters"',
        '$ git log --oneline -2          # ハッシュをメモする',
        '$ git switch main',
        '$ echo fix > footer.html && git add footer.html && git commit -m "Fix footer"',
        '$ git switch feature',
        '$ git rebase main',
        '$ git log --oneline -3          # 新しいハッシュで、Fix footer の上にある',
        '$ git switch main && git merge feature   # fast-forward'
      ].join('\n'),
      lang: 'git'
    }
  },

  'push-pull': {
    quiz: [
      { q: '<code>git push origin main</code> は何をしますか？', o: ['origin から新しいコミットをダウンロードする', '新しいコミットをアップロードし、origin の main を前に進める', 'リモートブランチを削除する', 'origin を作業ファイルにマージする'], a: 1,
        why: 'push は origin にないコミットを送り、リモートブランチがそれを指すように更新します。' },
      { q: 'チームメイトがコミットを push しました。pull する前の状態として正しいのはどれですか？', o: ['ローカルの main にすでに入っている', '自分の push で自動的にマージされる', 'origin がローカルの main より進んでいる', 'そのコミットは失われている'], a: 2,
        why: '新しいコミットは origin にしかありません。fetch か pull をするまで、ローカルの main はそれを知りません。' },
      { q: '<code>git pull</code> はどの 2 つのステップと同じですか？', o: ['git fetch の後に git merge', 'git push の後に git fetch', 'git clone の後に git switch', 'git add の後に git commit'], a: 0,
        why: 'fetch がコミットをダウンロードし、merge（--rebase ならリベース）が現在のブランチを更新します。' },
      { q: 'origin に自分の持っていないコミットがあるため、push が拒否されました。まず何をすべきですか？', o: ['ローカルブランチを削除する', '--force を付けてもう一度 push する', 'git reset --hard を実行する', 'pull（fetch + 取り込み）してから push する'], a: 3,
        why: '先にリモートのコミットを取り込んで、自分のブランチに含めます。そうすれば push は origin にとって fast-forward になります。' }
    ],
    tryit: {
      task: '1 つのベアリポジトリの 2 つのクローンで、チームメイトをシミュレートします。クローン A からコミットを push し、クローン B でそれより遅れていることを確認して pull してください。',
      hint: '共有リモートを <code>git init --bare</code> で作り、2 回 <code>git clone</code> します。<code>git fetch</code> の後の <code>git status</code> は「behind by 1 commit」と表示します。',
      solution: [
        '$ git init --bare shared.git',
        '$ git clone shared.git a && git clone shared.git b',
        '$ cd a && git commit --allow-empty -m "From A"',
        '$ git push origin HEAD:main',
        '$ cd ../b && git fetch',
        '$ git status            # origin/main より 1 コミット遅れている',
        '$ git pull origin main',
        '$ git log --oneline     # "From A" が入った'
      ].join('\n'),
      lang: 'git'
    }
  },

  'reset-revert': {
    quiz: [
      { q: '<code>git reset --hard HEAD~1</code> は何をしますか？', o: ['直前のコミットを打ち消すコミットを追加する', 'ブランチをコミット 1 つ分戻し、そのコミットの変更をファイルから破棄する', 'リモートブランチを削除する', 'ファイルのステージを取り消すだけ'], a: 1,
        why: 'ブランチのラベルが戻り、--hard によってステージングエリアと作業ディレクトリもそのコミットの状態に戻ります。' },
      { q: '<code>git revert HEAD</code> は何を作りますか？', o: ['何も作らない。ブランチを戻す', 'revert という名前の新しいブランチ', '悪いコミットに付けるタグ', '逆の変更を適用する新しいコミット'], a: 3,
        why: 'revert は悪いコミットを履歴に残したまま、その後に「取り消し」のコミットを追加します。' },
      { q: '悪いコミットがすでに共有の main に push されています。より安全なのはどれですか？', o: ['git revert', 'git reset --hard', '.git フォルダを削除する', 'git commit --amend'], a: 0,
        why: 'revert は履歴を追加するだけなので、チームメイトは普通に pull できます。reset は、彼らがすでに持っている履歴を書き換えてしまいます。' },
      { q: 'レッスンの reset の後、悪いコミットが半透明で表示されるのはなぜですか？', o: ['stash に移されたから', 'origin に push されたから', 'もうどのブランチもそれを指していないので、見える履歴から外れたから', '親にスカッシュされたから'], a: 2,
        why: 'コミットはしばらく存在し続けますが、main から到達できないので、<code>git log</code> には表示されなくなります。' }
    ],
    tryit: {
      task: 'コミットを 3 つ作ります。最後のものを <code>git revert</code> で取り消し、ログを確認します。次に revert コミット自体を <code>git reset --hard HEAD~1</code> で取り消し、もう一度ログを確認します。違いを説明してください。',
      hint: 'revert の後、ログにはコミットが 4 つあります。reset の後は再び 3 つです。履歴を書き換えたのは reset だけです。',
      solution: [
        '$ git commit --allow-empty -m "One"',
        '$ git commit --allow-empty -m "Two"',
        '$ echo bug > bug.txt && git add bug.txt && git commit -m "Three (bug)"',
        '$ git revert HEAD --no-edit',
        '$ git log --oneline        # Revert "Three (bug)" が一番上',
        '$ git reset --hard HEAD~1',
        '$ git log --oneline        # revert コミットが履歴から消えた'
      ].join('\n'),
      lang: 'git'
    }
  }
});
