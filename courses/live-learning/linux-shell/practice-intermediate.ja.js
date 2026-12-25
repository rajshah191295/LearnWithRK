/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * People, hosts and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pipes-redirect': {
    quiz: [
      { q: 'ls /etc/hosts /nope > out.txt を実行しました。「cannot access」のエラーはどこに出ますか？', o: ['out.txt の中', 'どこにも出ず、捨てられる', '端末。エラーは stderr を使うから', '2 という名前のファイル'], a: 2,
        why: '> がリダイレクトするのは stdout (1) だけです。エラーは stderr (2) に書かれ、stderr は今も端末を指しています。' },
      { q: 'date >> deploy.log を 3 回実行し、その後 date > deploy.log を 1 回実行しました。deploy.log は何行ですか？', o: ['1', '3', '4', '0'], a: 0,
        why: '>> は追記なので 3 行になりますが、> は書き込む前にファイルを空にするので、最後の日付だけが残ります。1 行です。' },
      { q: 'stdout と stderr の両方を all.log に送るコマンドはどれですか？', o: ['cmd 2>&1 > all.log', 'cmd > all.log 2>&1', 'cmd | all.log', 'cmd 2> all.log'], a: 1,
        why: 'リダイレクトは左から右へ適用されます。まず stdout がファイルへ向き、次に stderr が今の stdout の行き先に向けられます。逆の順番だと stderr は端末に残ります。' },
      { q: 'grep " 500 " access.log | cut -d" " -f1 | sort | uniq -c で、なぜ uniq -c の前に sort が必要なのですか？', o: ['uniq は隣り合った同じ行しかまとめないから', 'sort が自分で重複を取り除くから', 'uniq はアルファベット順の入力でないと動かないから', 'パイプラインが速くなるから'], a: 0,
        why: 'uniq は各行を直前の行とだけ比べます。並べ替えると同じアドレスがすべて集まるので、uniq -c が正しく数えられます。レッスンでは 37 グループでした。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 夜間ジョブは進行状況を stdout に、問題を stderr に出します。<code>./sync.sh</code> を、毎回の実行がエラーも含めて <code>sync.log</code> に<b>追記</b>されるように実行し、そのログで最も多いエラー行の上位 5 つを表示してください。',
      hint: '>> で追記し、その後ろに 2>&1 を付けます。次にエラー行を grep し、並べ替え、uniq -c で数え、件数で並べ替えて上位を残します。',
      solution: ['./sync.sh >> sync.log 2>&1', 'grep -i error sync.log | sort | uniq -c | sort -rn | head -5'].join('\n'),
      lang: 'shell'
    }
  },
  'grep-sed-awk': {
    quiz: [
      { q: 'grep ERROR app.log では 2 行見つかりますが、小文字で「error」と書かれた行があります。3 行すべてを見つけるコマンドは？', o: ['grep -v ERROR app.log', 'grep -c ERROR app.log', 'grep -i error app.log', 'grep -E ERROR app.log'], a: 2,
        why: '-i は大文字小文字を無視します。-v は一致を反転し、-c は数えるだけ、-E は拡張パターンを使えますが大文字小文字は区別します。' },
      { q: 'sed \'s/db/postgres/\' app.log はファイル app.log に何をしますか？', o: ['ファイルをその場で書き換える', '何もしない。変更後のテキストを表示し、ファイルはそのまま', 'db を含む行を削除する', 'app.log.bak というバックアップを作る'], a: 1,
        why: 'sed は結果を stdout に書きます。ファイルを書き換えるのは -i だけで、-i.bak なら元のコピーも残します。' },
      { q: 'レッスンのログでは、フィールドは時刻・レベル・ms・イベント・詳細です。awk \'$3 > 1000 {print $1, $4}\' は何を表示しますか？', o: ['1,000 文字を超える行', '1,000 ms より遅いリクエストの時刻とイベント', '最初の 1,000 行', 'フィールド 3 の合計'], a: 1,
        why: '$3 は ms のフィールドです。awk は各行でそれを調べ、1000 を超えるときにフィールド 1 と 4 を表示します。レッスンでは 3 行でした。' },
      { q: 'ms 列（フィールド 3）の合計を表示するコマンドはどれですか？', o: ['awk \'{print $3}\' app.log', 'grep -c ms app.log', 'sed \'s/ms/+/\' app.log', 'awk \'{s += $3} END {print s}\' app.log'], a: 3,
        why: 'awk は各行でフィールド 3 を s に足し、最後の行の後、END ブロックで s を一度だけ表示します。レッスンでは 12,197 でした。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>orders.log</code> には <code>2026-12-02 store=osaka yen=4200 status=ok</code> のような行があります。失敗した注文（status=fail）を数え、次に <b>ok</b> の注文の円の合計を表示してください。フィールドはスペースで区切られています。',
      hint: 'grep -c は一致した行を数えます。合計には、awk でスペースと「=」の両方で分割し（-F\'[ =]\'）、円の値が入ったフィールドを選びます。',
      solution: ['grep -c "status=fail" orders.log', "awk -F'[ =]' '$7 == \"ok\" {s += $5} END {print s}' orders.log"].join('\n'),
      lang: 'shell'
    }
  },
  'permissions': {
    quiz: [
      { q: 'ファイルが -rwxr-x--- と表示されます。8 進数のモードは？', o: ['755', '750', '740', '770'], a: 1,
        why: '所有者 rwx = 4+2+1 = 7、グループ r-x = 4+1 = 5、その他 --- = 0。なので 750 です。' },
      { q: 'deploy.sh は所有者 aiko、グループ web、モード 750 です。ken は web グループに入っています。ken は何ができますか？', o: ['読む、書く、実行する', '何も表示しない', '読んで実行できるが、変更はできない', '実行だけ'], a: 2,
        why: 'Linux は当てはまる最初の区分を使います。ken は所有者ではありませんがグループに入っているので、r-x になります。' },
      { q: 'Web アプリが config.env を読めません。同僚は chmod 777 を勧めます。より良い直し方は？', o: ['設定ファイルなら chmod 777 で問題ない', 'アプリのユーザーかグループに読み取りだけを正確に与える。例：chown app:web と chmod 640', 'アプリを root で動かす', 'ファイルを削除して作り直す'], a: 1,
        why: '777 にするとすべてのユーザーがファイルを変更できます。必要な権限だけを正しい所有者かグループに与えましょう。最小権限の原則です。' },
      { q: 'sudo は何をしますか？', o: ['ログアウトするまで root に切り替える', 'sudoers のルールが許せば、1 つのコマンドを root（または別のユーザー）として実行し、記録する', 'ファイルを実行可能にする', 'あなたをすべてのグループに追加する'], a: 1,
        why: 'sudo は 1 つのコマンドを別のユーザーの権限で実行し、あなた自身のパスワードを求め、記録を残します。ルールは /etc/sudoers にあり、visudo で編集します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>/srv/app/secret.env</code> を作りました。所有者をユーザー <code>app</code>、グループを <code>web</code> にし、所有者は読み書き可、グループは読み取り可、それ以外の人は不可にしてください。その後、結果を確認し、ken が web グループに入っていることも確かめてください。',
      hint: '所有者の変更には sudo が必要です。区分ごとに 8 進数の数字を考えましょう：rw- と r-- と ---。',
      solution: ['sudo chown app:web /srv/app/secret.env', 'sudo chmod 640 /srv/app/secret.env', 'ls -l /srv/app/secret.env   # -rw-r----- app web', 'id ken                       # groups=...(web)'].join('\n'),
      lang: 'shell'
    }
  },
  'processes': {
    quiz: [
      { q: 'kill 5120 は初期設定で何を送りますか？', o: ['SIGKILL (9)', 'SIGHUP (1)', 'SIGTERM (15)', 'SIGSTOP'], a: 2,
        why: 'オプションがなければ kill は SIGTERM を送ります。プログラムが受け取って、終了前に後片付けできる丁寧な依頼です。' },
      { q: 'なぜ kill -9 は最後の手段にすべきなのですか？', o: ['root が必要だから', 'プロセスが後片付けできず、一時ファイルやロック、書きかけのデータが残ることがあるから', '親プロセスも終了させるから', 'プロセスを再起動するから'], a: 1,
        why: 'SIGKILL はカーネルが即座に実行します。プログラムには書き込みを終えたりロックファイルを消したりする機会がありません。' },
      { q: 'nginx.conf を変更しました。訪問者を切らずに nginx に読み直させるシグナルはどれですか？', o: ['SIGHUP', 'SIGKILL', 'SIGTERM', 'SIGINT'], a: 0,
        why: 'nginx（や多くのデーモン）では SIGHUP は再読み込みを意味します。マスターが新しい設定で新しいワーカーを起動し、古いワーカーには処理を終えさせます。' },
      { q: '2 コアのサーバーでロードアベレージが 1.07 です。これは何を意味しますか？', o: ['サーバーが過負荷である', '平均して約 1 つのプロセスが動いている。CPU 能力のおよそ半分', 'メモリの 107% が使われている', '1.07 人がログインしている'], a: 1,
        why: 'ロードアベレージは実行中または待機中のプロセスを数えます。2 コアに対して約 1 なら、CPU 能力の約半分を使っています。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> web-01 が遅いと言われています。CPU を最も使っているプロセスを見つけ、誰がどの親から起動したかを確認し、停止を依頼し、10 秒後もまだ動いている場合にだけ強制終了してください。',
      hint: 'ps は CPU で並べ替えられます。ps -o で親を表示できます。kill は初期設定で SIGTERM を送り、kill -0 で PID がまだあるかを確かめられます。',
      solution: ['ps -eo user,pid,ppid,%cpu,cmd --sort=-%cpu | head -3', 'kill 5120', 'sleep 10', 'kill -0 5120 2>/dev/null && kill -9 5120'].join('\n'),
      lang: 'shell'
    }
  }
});
