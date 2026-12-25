/* Linux & Shell track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons (realworld.js).
 * People, hosts, addresses and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'disk-full': {
    quiz: [
      { q: 'df -h で / が 100% です。次に打つべきコマンドは？', o: ['sudo rm -rf /var/log/*', 'sudo du -xh --max-depth=1 / | sort -h', 'sudo reboot', 'sudo apt autoremove'], a: 1,
        why: '何かを変える前に、容量がどこにあるかを探します。du -x はこのファイルシステムの中だけを数え、sort -h は大きいフォルダーを最後に並べます。' },
      { q: '31.6 GB の app.log を削除しましたが、df はまだ 100% です。なぜですか？', o: ['df は 1 時間に 1 回しか更新されないから', 'kite-api プロセスがまだファイルを開いているので、容量がまだ解放されていないから', 'ファイルがごみ箱に移ったから', 'ファイルが /tmp にコピーされたから'], a: 1,
        why: 'ディスク容量は、最後に開いているハンドルが閉じたときに解放されます。lsof +L1 でそうしたファイルを一覧でき、プロセスを再起動する（または /proc 経由で truncate する）と解放されます。' },
      { q: '動いているサービスが書き込み中のログを空にする安全な方法はどれですか？', o: ['ファイルを rm して新しく作る', '/tmp に mv する', 'ファイルを truncate -s 0 する（または : > file）', 'ファイルを chmod 000 する'], a: 2,
        why: 'truncate はサービスが開いたままの同じファイルを残し、サイズを 0 にするので、容量はすぐに解放されます。' },
      { q: 'ログは 1 時間に約 3.2 GB 増えていました。再発を防ぐのに最も良い変更は？', o: ['ディスクを大きくするだけ', 'デバッグログを止め、サイズ上限付きの logrotate を追加し、80% でアラートを出す', '毎朝手作業でログを消す', 'ログを完全に止める'], a: 1,
        why: '原因を直し（デバッグ有効）、増加を抑え（logrotate、journald の上限）、早めに警告を受けます（80% なら数時間の余裕があります）。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 呼び出されました：app-02 の <code>/</code> が 97% です。<code>/var</code> の下で大きいフォルダーを探し、削除済みなのに開かれたままのファイルを確認し、サービスを止めずに、開かれたままの大きなログ <code>/var/log/kite/worker.log</code> の容量を解放するまでのコマンドを、順番に書いてください。',
      hint: '測る (df)、掘り下げる (du -x、sort -h)、(deleted) のファイルを探す (lsof +L1)、そしてファイルをその場で空にします。',
      solution: ['df -h /', 'sudo du -xh --max-depth=1 /var | sort -h | tail -5', 'sudo du -xh --max-depth=1 /var/log | sort -h | tail -5', 'sudo lsof +L1', 'tail -n 20 /var/log/kite/worker.log   # read before you empty', 'sudo truncate -s 0 /var/log/kite/worker.log', 'df -h /'].join('\n'),
      lang: 'shell'
    }
  },
  'journalctl': {
    quiz: [
      { q: 'kite-api サービスのログだけを表示するオプションはどれですか？', o: ['-p kite-api', '-u kite-api', '-b kite-api', '-f kite-api'], a: 1,
        why: '-u はユニットを選びます。-p は優先度、-b はブートで絞り込み、-f は新しい行を追いかけます。' },
      { q: 'サーバーがクラッシュして再起動しました。再起動前の kite-api のログはどうやって見ますか？', o: ['journalctl -u kite-api -b -1', 'journalctl -u kite-api -b', 'journalctl -u kite-api -f', '見られない。ログは再起動で必ず消える'], a: 0,
        why: '-b -1 は 1 つ前のブートを選びます。ジャーナルが永続化され、/var/log/journal に保存されている場合だけ使えます。' },
      { q: 'レッスンでは、絞り込んだエラーに 20 分で 5 回の再起動が一定のリズムで出ていました。これは何を示していますか？', o: ['ネットワークのランダムなノイズ', 'データベース接続のように、何度も使い果たされるリソース', 'ハードウェアの故障', 'ユーザーのクリックが速すぎる'], a: 1,
        why: '規則的なパターンは、満杯になっては再起動のたびにリセットされる何かを示します。postgresql ユニットを合わせると「too many clients」が見えました。' },
      { q: 'ジャーナルが 1.9 GB あります。今すぐ縮め、今後も上限を設けるには？', o: ['rm -rf /var/log/journal', '今すぐ journalctl --vacuum-size=1G を実行し、journald.conf に SystemMaxUse=1G を設定する', 'journalctl -p err', 'サーバーを再起動する'], a: 1,
        why: 'vacuum は古いアーカイブ済みジャーナルファイルを、指定サイズになるまで削除します。SystemMaxUse は、journald が今後そのサイズを守るようにします。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 今日の <b>14:00 から 14:15</b> の間にチェックアウトが失敗したと言われています。サービスは <code>kite-api</code> と <code>nginx</code> です。その時間帯の両ユニットのエラーだけを完全なタイムスタンプ付きで表示する journalctl コマンドと、kite-api が記録したエラー行の数を数えるコマンドを書いてください。',
      hint: 'ユニットごとに -u を繰り返し、--since と --until を加え、エラーには -p err、タイムスタンプには -o short-iso を使います。数えるには wc -l にパイプします。',
      solution: ['journalctl -u kite-api -u nginx --since 14:00 --until 14:15 -p err -o short-iso', 'journalctl -u kite-api --since 14:00 --until 14:15 -p err | wc -l'].join('\n'),
      lang: 'shell'
    }
  },
  'ssh-keys': {
    quiz: [
      { q: '決してノート PC から出してはいけないファイルはどれですか？', o: ['~/.ssh/id_ed25519.pub', '~/.ssh/known_hosts', '~/.ssh/id_ed25519', '~/.ssh/config'], a: 2,
        why: 'id_ed25519 は秘密鍵です。.pub ファイルは共有するためのもので、サーバーの authorized_keys にコピーします。' },
      { q: 'ssh が「REMOTE HOST IDENTIFICATION HAS CHANGED」と警告します。どうしますか？', o: ['known_hosts を消して接続し直す', '立ち止まり、新しい鍵を信用する前に、サーバーが作り直されたのかを所有者に確認する', '-o StrictHostKeyChecking=no を付ける', '無視する。よくあることだから'], a: 1,
        why: 'ホスト鍵が変わったのは、再インストールかもしれませんし、間に誰かがいるのかもしれません。確認できてから、ssh-keygen -R で古いエントリーを削除します。' },
      { q: 'web-01 にはプライベートアドレスしかなく、踏み台サーバー経由で接続します。推奨される接続方法は？', o: ['踏み台へエージェント転送（ssh -A）し、そこからもう一度 ssh する', '秘密鍵を踏み台にコピーする', '~/.ssh/config で ProxyJump bastion を使う', 'web-01 にパブリックアドレスを付ける'], a: 2,
        why: 'ProxyJump は鍵をノート PC に置いたまま踏み台を通り抜けます。エージェント転送は、接続中ずっと鍵を踏み台に貸してしまいます。' },
      { q: 'sshd_config に PasswordAuthentication no を設定しました。今のセッションを閉じる前に何をすべきですか？', o: ['何もしない。次の再起動で反映される', 'sshd -t を実行し、ssh を再読み込みし、2 つ目の端末で新しいログインを試す', 'authorized_keys を削除する', 'すぐにサーバーを再起動する'], a: 1,
        why: '設定をテストし、再読み込みし、古いセッションを開いたまま新しい鍵ログインが通ることを確かめます。そうすれば失敗しても締め出されません。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> あなたは PaperKite に入社し、<code>bastion.paperkite.example</code> 経由で <code>db-01</code>（プライベートアドレス 10.0.3.20）にアクセスする必要があります。鍵を作り、公開鍵を踏み台に送り、<code>ssh db-01</code> が動くように <code>~/.ssh/config</code> のエントリーを書いてください。',
      hint: 'ssh-keygen で ed25519 とパスフレーズを使い、踏み台には ssh-copy-id を使います（db-01 には db 管理者があなたの .pub を追加します）。マシンごとに Host ブロックを書き、db-01 には ProxyJump を付けます。',
      solution: ['ssh-keygen -t ed25519 -C "you@laptop"', 'ssh-copy-id you@bastion.paperkite.example', '', '# ~/.ssh/config', 'Host bastion', '  HostName bastion.paperkite.example', '  User you', 'Host db-01', '  HostName 10.0.3.20', '  User you', '  ProxyJump bastion', '', 'ssh db-01'].join('\n'),
      lang: 'shell'
    }
  }
});
