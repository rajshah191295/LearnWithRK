/* Git track — "Check yourself" quizzes and "Try it" tasks for the existing Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cherry-pick': {
    quiz: [
      { q: '<b>main</b> にいる状態で <code>git cherry-pick 7e3b</code> を実行しました。新しいコミットはどこに入りますか？', o: ['feature ブランチの 7e3b の後', 'main の上、HEAD のある場所', '履歴の先頭', 'どこにも入らない。cherry-pick は差分を表示するだけ'], a: 1,
        why: 'cherry-pick は常に、HEAD のいるブランチの上に変更を適用します。だからレッスンでは先に main に切り替えています。' },
      { q: 'cherry-pick はコミット 7e3b から何をコピーしますか？', o: ['7e3b までの feature ブランチ全体', '7e3b にある全ファイルの完全なスナップショット', '7e3b が親と比べて加えた差分', 'コミットメッセージだけ'], a: 2,
        why: '7e3b が加えた変更（<code>user.name</code> → <code>user?.name</code> の修正）を再適用します。feature のほかのコミットは含みません。' },
      { q: '変更は同じなのに、コピーに新しいハッシュ（5b0d）が付くのはなぜですか？', o: ['親が違うので、内容と履歴が異なるから', 'Git が cherry-pick のたびに乱数を加えるから', 'コミットメッセージが変わるから', 'ハッシュは時刻だけで決まるから'], a: 0,
        why: 'コミットのハッシュは、スナップショット、親、作成者、時刻、メッセージを対象にしています。親が変わるだけでハッシュは新しくなります。' },
      { q: 'cherry-pick の後、<b>feature</b> にある元の 7e3b はどうなりましたか？', o: ['main に移された', '削除された', '5b0d にスカッシュされた', '何も起きない。feature にそのまま残る'], a: 3,
        why: 'cherry-pick はコピーするだけで、元を移動も削除もしません。後で feature をマージすると、Git はたいていその変更がすでに適用済みだと判断します。' }
    ],
    tryit: {
      task: '<code>main</code> の修正コミット <code>9c1d</code> を、保守中のブランチ <code>release/2.7</code> にも入れる必要があります。そこにコピーし、どこから来たかを記録して push してください。競合したらどうしますか？',
      hint: '<code>-x</code> はメッセージに「(cherry picked from commit …)」を追加します。競合したらファイルを直して <code>git add</code> し、<code>git cherry-pick --continue</code> を実行します（あきらめるなら <code>--abort</code>）。',
      solution: [
        '$ git switch release/2.7',
        '$ git cherry-pick -x 9c1d',
        '# 競合した場合：',
        '#   ファイルを編集してから',
        '$ git add src/price.js',
        '$ git cherry-pick --continue',
        '$ git log -1 --format=%B',
        'Fix rounding of VAT',
        '(cherry picked from commit 9c1d...)',
        '$ git push origin release/2.7'
      ].join('\n'),
      lang: 'git'
    }
  },
  'squash': {
    quiz: [
      { q: '<code>git rebase -i HEAD~3</code> の todo リストでは、コミットはどの順で表示されますか？', o: ['<code>git log</code> と同じく新しい順', '古い順（再適用される順）', 'ハッシュ順', 'ランダムな順'], a: 1,
        why: 'todo リストは Git が上から下へ実行するスクリプトなので、最も古いコミットが先頭に来ます。<code>git log</code> とは逆です。' },
      { q: '行に <b>squash</b> を付けると何が起きますか？', o: ['そのコミットを削除する', 'コミットを残し、メッセージだけを編集できる', '上の行のコミットに統合し、まとめたメッセージを編集できる', 'リストの最後に移動する'], a: 2,
        why: '<code>squash</code> は上の行と統合し、両方のメッセージを編集用に残します。<code>fixup</code> も同じですが、このコミットのメッセージは捨てます。' },
      { q: 'コミットは残し、メッセージだけを直したい。どの動詞を使いますか？', o: ['<code>reword</code>', '<code>drop</code>', '<code>pick</code>', '<code>fixup</code>'], a: 0,
        why: '<code>reword</code> は変更を残したまま、新しいメッセージを書くためにエディタを開きます。' },
      { q: 'チームメイトがコミットを持った後ではなく、push する<b>前に</b>スカッシュすべきなのはなぜですか？', o: ['push 後のスカッシュは遅いから', 'push したコミットはまったくリベースできないから', '新しいハッシュの新しいコミットが作られるので、古いものを持っている人の履歴が分岐してしまうから', 'Git がリモートブランチを削除するから'], a: 2,
        why: '古い 3 つのコミットは到達できなくなり、e94d がそれに置き換わります。共有された履歴を書き換えると、ほかの全員が自分のブランチを修復しなければなりません。' }
    ],
    tryit: {
      task: 'ブランチに 4 つのコミットがあります：「Add export」「typo」「fix test」「Add CSV header」。これを 2 つのきれいなコミットにしてください：「Add export」（typo と test の修正を含む）と「Add CSV header」です。使う todo リストを書いてください。',
      hint: '<code>git rebase -i HEAD~4</code> を使います。メッセージを残したくないコミットには <code>fixup</code> を使います。行はすぐ上の行に統合されます。',
      solution: [
        '$ git log --oneline',
        'd4e1 Add CSV header',
        'c3b7 fix test',
        'b2a0 typo',
        'a19f Add export',
        '$ git rebase -i HEAD~4',
        'pick a19f Add export',
        'fixup b2a0 typo',
        'fixup c3b7 fix test',
        'pick d4e1 Add CSV header',
        '# 保存して閉じる',
        '$ git log --oneline -2',
        'f0c2 Add CSV header',
        '8e5d Add export'
      ].join('\n'),
      lang: 'git'
    }
  },
  'bisect': {
    quiz: [
      { q: '<code>git bisect</code> が探索を始める前に、どの 2 つの事実を与える必要がありますか？', o: ['不良なコミットと正常なコミット', 'ファイル名と行番号', '2 つのブランチ名', 'テストするコミットの数'], a: 0,
        why: '<code>git bisect bad</code>（通常は HEAD）と <code>git bisect good &lt;commit&gt;</code> で両端を指定します。最初の不良コミットはその間にあります。' },
      { q: 'レッスンでは中間の 8 をテストして、正常に動きました。Git はどう結論づけますか？', o: ['コミット 8 が原因である', 'バグは 8 より後で入ったので、8 までのコミットは除外される', 'バグは 8 より前にある', '探索をやり直す必要がある'], a: 1,
        why: '8 が正常なら、それより前もすべて正常なので、探索は 9–16 で続きます。答えるたびに範囲が半分になります。' },
      { q: '1,000 コミットに対して、bisect に必要なテストはおよそ何回ですか？', o: ['約 500 回', '約 100 回', '約 10 回', 'ちょうど 1,000 回'], a: 2,
        why: 'テストのたびに範囲が半分になります：2¹⁰ = 1,024 なので、約 10 回です。レッスンでは 16 コミットに対して 4 回でした。' },
      { q: '最後の <code>git bisect reset</code> は何をしますか？', o: ['不良なコミットを削除する', 'バグを revert する', 'すべてのコミットを正常としてマークする', 'セッションを終了し、HEAD を開始した場所に戻す'], a: 3,
        why: 'bisect はコミットをテストするために HEAD を動かします。reset で自分のブランチに戻ります。バグを直すのは、あくまであなたの仕事です。' }
    ],
    tryit: {
      task: '<code>npm test</code> のテストがタグ <code>v1.2</code> では通り、HEAD では失敗します。各ステップを手でテストせずに、Git に最初の不良コミットを自動で見つけさせてください。',
      hint: '<code>git bisect run &lt;command&gt;</code> は各ステップでコマンドを実行します：終了コード 0 は good、1–127（125 を除く）は bad、125 は skip を意味します。',
      solution: [
        '$ git bisect start',
        '$ git bisect bad HEAD',
        '$ git bisect good v1.2',
        '$ git bisect run npm test',
        '...',
        '3f9a2c1 is the first bad commit',
        '$ git show --stat 3f9a2c1     # 何が変わったかを見る',
        '$ git bisect reset'
      ].join('\n'),
      lang: 'git'
    }
  }
});
