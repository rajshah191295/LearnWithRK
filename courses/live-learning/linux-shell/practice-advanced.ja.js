/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * People, hosts, services and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shell-scripts': {
    quiz: [
      { q: 'ループが "Q3 report.csv" というファイルに gzip -c $f を実行します。何が起きますか？', o: ['何も起きない。シェルがスペースを処理する', 'クォートのない $f が 2 つの単語に分かれ、gzip は "Q3" と "report.csv" を探す', 'gzip が CSV ファイルを拒否する', 'ループが終わらなくなる'], a: 1,
        why: 'クォートのない変数はスペースで分割されます（グロブも展開されます）。"$f" と書けば名前は 1 つの引数のままです。' },
      { q: 'set -e で何が変わりますか？', o: ['最初に失敗したコマンドでスクリプトが止まる', 'すべてのコマンドが実行前に表示される', 'エラーがログファイルに書かれる', '未設定の変数が空文字列になる'], a: 0,
        why: '-e がないと、bash は失敗の後も次の行を実行します。コマンドを表示するのは -x、未設定の変数に関するオプションは -u です。' },
      { q: '$DEST が存在しない状態で count=$(ls "$DEST" | wc -l) が実行されます。pipefail なしでは、パイプラインの終了コードはいくつですか？', o: ['2（ls から）', '1', '0（wc から）。失敗が隠れる', '127'], a: 2,
        why: 'パイプラインは最後のコマンドの終了コードを返します。wc は 0 行を問題なく数えるので、set -o pipefail がなければ ls のエラーは失われます。' },
      { q: 'DSET がタイプミスで set -u がオフのとき、rm -rf "$DSET/" が危険なのはなぜですか？', o: ['rm cannot delete folders', '未設定の変数が空になり、コマンドが rm -rf "/" になる', 'rm が確認を求める', 'クォートのせいで rm が動かない'], a: 1,
        why: '未設定の変数は空文字列に展開されます。set -u なら代わりにスクリプトが止まり、"${DSET:?}" は空の値では実行を拒否します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>短いスクリプト <code>rotate.sh</code> を書きましょう。どんなエラーでも止まり、最初の引数でフォルダーを受け取り、その中の 7 日より古い <code>.log</code> ファイルをすべて圧縮し、圧縮した数を表示します。スペースを含むファイル名でも動く必要があります。',
      hint: 'シバンと set -euo pipefail から始めます。"${1:?folder needed}" を使いましょう。find -mtime +7 で古いファイルを選び、-print0 と while read -d \'\' のループでスペースを安全に扱えます。',
      solution: ['#!/usr/bin/env bash', 'set -euo pipefail', 'dir="${1:?folder needed}"', 'n=0', 'while IFS= read -r -d \'\' f; do', '  gzip -- "$f"', '  n=$((n + 1))', "done < <(find \"$dir\" -name '*.log' -mtime +7 -print0)", 'echo "compressed $n files"'].join('\n'),
      lang: 'shell'
    }
  },
  'systemd': {
    quiz: [
      { q: '/etc/systemd/system/kite-api.service を編集しました。再起動の前に何を実行しますか？', o: ['systemctl enable kite-api', 'systemctl daemon-reload', 'reboot', 'journalctl --vacuum-time=1d'], a: 1,
        why: 'systemd はユニットファイルをメモリに保持しています。daemon-reload で変更したファイルを読ませ、それからサービスを再起動します。' },
      { q: 'サービスは正常に動くのに、再起動のたびに消えてしまいます。最も考えられる原因は？', o: ['start しただけで enable していない', 'Restart=on-failure がない', 'User=kite が間違っている', 'ジャーナルがいっぱい'], a: 0,
        why: 'start は今すぐ動かし、enable は multi-user.target にリンクして起動時に開始させます。enable --now は両方を行います。' },
      { q: 'Restart=on-failure と RestartSec=5 のとき、サーバーが終了コード 1 で終わると何が起きますか？', o: ['何も起きず、止まったまま', 'systemd がマシンを再起動する', '5 秒後に systemd が再び起動する', 'すぐに、永遠に再起動し続ける'], a: 2,
        why: '0 以外の終了は失敗として扱われます。systemd は RestartSec 待ってから再び起動し、起動回数の上限（初期設定は 10 秒に 5 回）に達するまで続けます。' },
      { q: '[Service] セクションで User=kite を設定するのはなぜですか？', o: ['プログラムを root ではなく限られた権限で動かすため', '起動を速くするため', 'kite が SSH でログインできるようにするため', 'Restart= を動かすのに必要だから'], a: 0,
        why: 'サービスは初期設定では root で動きます。専用ユーザーにすれば、プログラムのバグや攻撃による被害を抑えられます。最小権限です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>小さな Python のワーカー <code>/srv/report/worker.py</code> は、今は nohup で手動起動されています。これをサービス <code>report-worker</code> にしましょう。ユーザー <code>report</code> で動き、クラッシュの 10 秒後に再起動し、起動時に開始します。ユニットファイルと、読み込み・確認のコマンドを書いてください。',
      hint: 'セクションは 3 つ：説明を書く [Unit]、User・ExecStart（フルパス）・Restart・RestartSec を書く [Service]、WantedBy を書く [Install]。その後 daemon-reload と enable --now です。',
      solution: ['# /etc/systemd/system/report-worker.service', '[Unit]', 'Description=Report worker', 'After=network-online.target', '', '[Service]', 'User=report', 'ExecStart=/usr/bin/python3 /srv/report/worker.py', 'Restart=on-failure', 'RestartSec=10', '', '[Install]', 'WantedBy=multi-user.target', '', '$ sudo systemctl daemon-reload', '$ sudo systemctl enable --now report-worker', '$ systemctl status report-worker'].join('\n'),
      lang: 'shell'
    }
  },
  'cron-env': {
    quiz: [
      { q: '0 2 * * 1-5 はどんなスケジュールですか？', o: ['平日に 2 分ごと', '月曜から金曜の 02:00', '毎月 1 日から 5 日の 02:00', '毎日 00:02'], a: 1,
        why: 'フィールドは分、時、日、月、曜日の順です。0 分、2 時、毎日、毎月、曜日 1-5 です。' },
      { q: '*/15 * * * * は 1 日に何回実行されますか？', o: ['15', '24', '96', '4'], a: 2,
        why: '15 分ごとは 1 時間に 4 回で、4 × 24 時間 = 1 日 96 回です。' },
      { q: 'サーバーの時計は UTC です。サーバー時刻の 02:00 に動くジョブは、東京では何時ですか？', o: ['02:00', '前日の 17:00', '11:00', '09:00'], a: 2,
        why: '日本標準時は UTC+9 なので、02:00 UTC は 11:00 JST です。夜中ではなく業務時間のまっただ中です。' },
      { q: 'シェルでは動くスクリプトが、cron では "aws: command not found" と記録されます。最善の対策は？', o: ['cron を root で動かす', 'crontab かスクリプトで PATH を設定するか、/usr/local/bin/aws をフルパスで呼ぶ', 'コマンドを .bashrc に追加する', '代わりに */15 を使う'], a: 1,
        why: 'cron はジョブを最小限の PATH（多くは /usr/bin:/bin）で起動し、.bashrc も読みません。フルパスか明示的な PATH で直ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>チームは <code>/srv/kite/bin/report.sh</code> を月曜から金曜の<b>東京時間 07:30</b> に動かしたいと考えています。サーバーの時計は UTC です。スクリプトは /usr/local/bin の <code>node</code> を使います。正しい時刻に動き、node を見つけ、ログを残す crontab の行を書いてください。',
      hint: '07:30 JST から 9 時間引くと UTC では前日なので、曜日の範囲もずれます。先頭で PATH を設定し、>> log 2>&1 を使いましょう。',
      solution: ['PATH=/usr/local/bin:/usr/bin:/bin', '# 07:30 JST Mon-Fri = 22:30 UTC Sun-Thu', '30 22 * * 0-4 /srv/kite/bin/report.sh >> /var/log/kite/report.log 2>&1'].join('\n'),
      lang: 'shell'
    }
  },
  'packages': {
    quiz: [
      { q: 'apt update は何をしますか？', o: ['すべてのパッケージを最新版にインストールする', 'リポジトリから最新のパッケージインデックスをダウンロードする。何もインストールしない', 'apt 自体だけを更新する', '古いパッケージを削除する'], a: 1,
        why: 'update は利用可能なものの一覧を更新します。新しいバージョンをインストールするのは upgrade です。' },
      { q: 'apt install nginx で NEW パッケージは 2 つですが、必要なライブラリ 4 つはすでにあります。なぜですか？', o: ['4 つのライブラリは共有されていて、他のプログラムのためにインストール済みだから', 'apt が誤って飛ばしたから', '次の再起動時にインストールされるから', 'nginx はライブラリを必要としないから'], a: 0,
        why: '依存関係は共有されます。apt は足りないものだけをインストールし、nginx が他のものも必要としていることを記録します。' },
      { q: 'nginx を削除し、/etc にある設定も消したい。どのコマンドですか？', o: ['apt remove nginx', 'apt autoremove', 'apt purge nginx', 'apt-mark hold nginx'], a: 2,
        why: 'remove は再インストール時に使えるよう設定ファイルを残します。purge は設定も削除します。autoremove は使われていない依存関係を片付けるだけです。' },
      { q: 'apt-mark hold で postgresql-16 をホールドするのはなぜですか？', o: ['速くするため', '通常の apt upgrade でデータベースが不意にアップグレードされないようにするため', 'あとで削除するため', 'データベースはアップグレードできないから'], a: 1,
        why: 'ホールドしたパッケージはアップグレード中も今のバージョンのままです。あとでバックアップとメンテナンス時間を用意して、意図的にアップグレードします。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>今日は web-01（Debian）のパッチ適用日です。パッケージ一覧を更新し、何がアップグレードされるか、何件あるかを確認し、<code>postgresql-16</code> は今のままにして残りを適用し、<code>/etc/nginx/nginx.conf</code> がどのパッケージのものかを調べてください。',
      hint: 'まず update、次に list --upgradable（数えるのは wc -l）。アップグレードの前にホールドします。「このファイルは誰のもの？」には dpkg -S が答えます。',
      solution: ['sudo apt update', 'apt list --upgradable', 'apt list --upgradable 2>/dev/null | tail -n +2 | wc -l', 'sudo apt-mark hold postgresql-16', 'sudo apt upgrade', 'dpkg -S /etc/nginx/nginx.conf'].join('\n'),
      lang: 'shell'
    }
  }
});
