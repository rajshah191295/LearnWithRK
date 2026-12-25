/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * People, hosts and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'file-tree': {
    quiz: [
      { q: '/home/aiko/projects にいて cd ../../ken と入力しました。どこに移動しますか？', o: ['/home/aiko/ken', '/home/ken', '/ken', '/home/aiko/projects/ken'], a: 1,
        why: '.. ごとに 1 つ上のフォルダーへ：projects → aiko → home。そして ken で /home/ken に下ります。' },
      { q: 'どのフォルダーにいても同じ場所を指すパスはどれですか？', o: ['projects/site', '../log', '/var/log/nginx', './notes.txt'], a: 2,
        why: '/ で始まるパスだけが絶対パスです。ほかは現在の作業ディレクトリから読まれます。' },
      { q: 'プログラムの設定ファイルは通常どこを探しますか？', o: ['/tmp', '/home', '/var/log', '/etc'], a: 3,
        why: '/etc はシステム全体の設定を置く場所です。/var/log はログ、/home はユーザーのファイル、/tmp は一時領域です。' },
      { q: 'ホームフォルダーで ls を実行しても .bashrc が表示されないのはなぜですか？', o: ['ドットで始まる名前は隠しファイルで、ls -a で表示される', 'root しか見られないから', '代わりに /etc に保存されているから', 'ls only shows folders'], a: 0,
        why: '先頭のドットは慣習として隠しファイルの印です。普通のファイルであることに変わりはなく、ls -a で一覧に出ます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>web-01 にログインし、ホームフォルダーにいます。今いる場所を表示し、移動せずに nginx のログフォルダーを一覧表示し、<b>相対</b>パスで /home/aiko/projects へ移動し、短いコマンド 1 つでホームに戻ってください。',
      hint: 'pwd で今いる場所がわかります。絶対パスはどこからでも使えます。~ からなら projects は相対パスです。ホームに戻る短いコマンドは 2 通りあります。',
      solution: ['pwd                 # /home/aiko', 'ls /var/log/nginx   # absolute, no cd needed', 'cd projects         # relative to ~', 'pwd                 # /home/aiko/projects', 'cd ~                # or just: cd'].join('\n'),
      lang: 'shell'
    }
  },
  'move-files': {
    quiz: [
      { q: 'mv notes.txt todo.txt は何をしますか？', o: ['notes.txt を新しいファイル todo.txt にコピーする', 'notes.txt の名前を todo.txt に変える', 'todo.txt というフォルダーを作り、notes.txt をその中に移す', '2 つのファイルを連結する'], a: 1,
        why: '同じフォルダー内で新しい名前を付ける mv は名前の変更です。中身は変わらず、コピーも作られません。' },
      { q: 'cp assets backup/ が "-r not specified; omitting directory" で失敗します。なぜですか？', o: ['backup/ が存在しない', 'assets はフォルダーで、フォルダーのコピーには cp -r が必要', 'sudo が必要', 'cp はフォルダーへコピーできない'], a: 1,
        why: 'cp は初期設定では単一のファイルをコピーします。-r（再帰）でフォルダーと中身すべてをコピーします。ここでは 3 ファイルです。' },
      { q: 'rm で logo.png をうっかり削除しました。どうしますか？', o: ['ごみ箱から戻す', 'rm -u logo.png を実行する', 'バックアップかバージョン管理から戻す', 'undo を実行する'], a: 2,
        why: 'rm にはごみ箱も取り消しもありません。ファイルはバックアップ、git リポジトリ、または別のコピーからしか戻りません。' },
      { q: 'フォルダー内の .tmp ファイルをすべて消す最も安全な方法は？', o: ['rm -rf *', 'まず ls *.tmp で一覧を確認し、それから rm *.tmp', 'rm -f .tmp', 'sudo rm *.tmp'], a: 1,
        why: '先に見れば、パターンがどのファイルに一致するかが正確にわかります。rm -rf * はすべてを削除し、sudo は危険を増やすだけです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b><code>/etc/nginx/nginx.conf</code> を編集する前に、日付付きのコピーを隣に残します。次にフォルダー <code>~/old/2026</code> を作り、ホームフォルダーの <code>.bak</code> ファイルをすべてそこへ移します。移す前に確認してください。',
      hint: 'cp は元を残します。mkdir -p は親フォルダーも作ります。グロブを使う前に ls で確認しましょう。',
      solution: ['sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.2026-12-02', 'mkdir -p ~/old/2026', 'ls ~/*.bak                # look first', 'mv ~/*.bak ~/old/2026/'].join('\n'),
      lang: 'shell'
    }
  },
  'view-glob': {
    quiz: [
      { q: 'app-1.log、app-2.log、app-10.log のうち、ls app-?.log に一致するのはどれですか？', o: ['3 つすべて', 'app-1.log と app-2.log', 'app-10.log だけ', 'どれも一致しない'], a: 1,
        why: '? はちょうど 1 文字に一致します。app-10.log はその位置が 2 文字なので一致しません。' },
      { q: '*.log をファイル名の一覧に変えるのは誰ですか？', o: ['シェル（コマンドが動く前）', 'ls（起動した後）', 'ファイルシステム', 'カーネル'], a: 0,
        why: 'シェルが先にグロブを展開し、ただの名前を渡してコマンドを起動します。だからパターンをクォートすると展開が止まります。' },
      { q: 'access.log は 48,213 行あります。最新のイベントを見るいちばん良い方法は？', o: ['cat access.log', 'head -n 20 access.log', 'tail -n 20 access.log', 'wc -l access.log'], a: 2,
        why: 'ログは新しい行を末尾に追加するので、最新を見るには tail です。cat は画面を埋め尽くし、head は最も古い行を見せます。' },
      { q: 'echo "*.log" は何を表示しますか？', o: ['5 つの .log ファイル名', '何も表示しない', 'エラー', '*.log という文字そのもの'], a: 3,
        why: 'クォートの中ではシェルはパターンを展開しないので、echo には *.log という文字がそのまま渡ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>~/logs</code> で <code>error.log</code> の行数を数え、最後の 5 行を表示し、次に <code>access.log</code> をリアルタイムで見てください。最後に、削除せずに <code>rm app-*.log</code> がどのファイルを消すかを確認してください。',
      hint: 'wc -l で数え、tail -n で末尾を表示し、tail -f で追いかけます。コマンドの前に echo を付けると、シェルが何に展開するかが見えます。',
      solution: ['cd ~/logs', 'wc -l error.log', 'tail -n 5 error.log', 'tail -f access.log      # Ctrl+C to stop', 'echo rm app-*.log       # prints the list only'].join('\n'),
      lang: 'shell'
    }
  }
});
