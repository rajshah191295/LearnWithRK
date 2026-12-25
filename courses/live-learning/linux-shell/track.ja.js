/* Linux & Shell track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, hosts and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '移動とファイル',
      rows: [
        ['pwd · cd · ls -la', '今どこ · どこかへ移動 · 隠しファイルも含めてすべて一覧'],
        ['/ · ~ · . · ..', 'ルート · ホーム · このフォルダー · 親フォルダー'],
        ['cp -r · mv · rm -r', 'コピー（フォルダーは -r） · 名前変更・移動 · 削除（取り消し不可）'],
        ['mkdir -p a/b/c', 'フォルダーを、足りない親フォルダーも含めて作る'],
        ['cat · less · head · tail -f', '表示 · ページ送りで読む · 先頭の行 · 増えるファイルを追う'],
        ['* ? [0-9]', 'グロブ。コマンドが動く前にシェルが展開する。echo で事前に確認']
      ]
    },
    {
      h: 'ストリームとテキスト',
      rows: [
        ['> · >> · 2> · 2>&1', 'stdout をファイルへ · 追記 · stderr をファイルへ · stderr を stdout と同じ所へ'],
        ['cmd1 | cmd2', 'パイプ：cmd1 の stdout が cmd2 の stdin になる'],
        ['grep -i -v -c -E', '大文字小文字を無視 · 反転 · 件数 · 拡張パターン'],
        ['sed \'s/old/new/g\'', 'ストリーム中のテキストを置換。-i.bak はファイルを書き換えてコピーを残す'],
        ['awk \'{print $2}\'', '列を扱う。$3 > 1000 でフィールドを判定、END {print s} で合計'],
        ['sort | uniq -c | sort -rn', '同じ行を数え、多い順に並べる']
      ]
    },
    {
      h: 'ユーザー・権限・プロセス',
      rows: [
        ['rwx = 4 2 1', '所有者 · グループ · その他。750 = rwxr-x---、640 = rw-r-----'],
        ['chmod · chown · id', '権限を変更 · 所有者とグループを変更 · ユーザーのグループを表示'],
        ['sudo cmd', '1 つのコマンドを root で実行（記録される）。chmod 777 は絶対に使わない'],
        ['ps -eo … --sort=-%cpu · top', '忙しいプロセスを探す'],
        ['kill PID · kill -9 PID', 'SIGTERM（丁寧、後片付けできる） · SIGKILL（強制、最後の手段）'],
        ['cmd & · jobs · fg · tmux', 'バックグラウンド · 一覧 · 前面に戻す · SSH が切れても生き残る']
      ]
    },
    {
      h: 'スクリプトと自動化',
      rows: [
        ['set -euo pipefail', 'エラー、未設定の変数、パイプ内の失敗で停止する'],
        ['"$var"', '変数は必ずクォートする。${var:?} は空の値を拒否する'],
        ['$? · && · ||', '直前の終了コード（0 = 成功） · 成功したら実行 · 失敗したら実行'],
        ['trap \'…\' EXIT', 'スクリプトがどう終わっても後片付けする。スクリプトは shellcheck で確認'],
        ['m h dom mon dow', 'crontab のフィールド。サーバーの時刻（多くは UTC：JST = UTC+9）。PATH は最小限'],
        ['systemctl enable --now', 'サービスを今すぐ、そして毎回のブートで起動する。編集後は daemon-reload']
      ]
    },
    {
      h: 'サーバーと障害対応',
      rows: [
        ['apt update · apt upgrade', 'インデックスを更新 · 新しいバージョンをインストール（Red Hat 系は dnf）'],
        ['df -h · df -i · du -xh', '容量 · inode · どのフォルダーが大きいか'],
        ['lsof +L1 · truncate -s 0', '削除済みで開かれたままのファイル · ファイルをその場で空にする'],
        ['journalctl -u -b --since -p err', 'ユニット・ブート・時間・優先度でログを絞り込む'],
        ['ssh-keygen -t ed25519', '鍵ペア：秘密鍵は手元に、公開鍵は authorized_keys へ'],
        ['ProxyJump · known_hosts', '踏み台経由でプライベートなホストへ · ホスト鍵を確認し、警告は決して無視しない']
      ]
    }
  ],
  project: {
    title: 'サーバーのヘルスチェックスクリプト',
    intro: '<code>healthcheck.sh</code> を書きましょう。オンコール担当者がどの Linux サーバーでも実行でき、cron が 15 分ごとに実行する、小さく安全な Bash スクリプトです。ディスク容量、メモリ、サービス、最近のエラーを確認し、わかりやすいレポートを表示し、すべて正常かどうかを監視に伝える終了コードで終わります。',
    steps: [
      '<b>安全に始める。</b> shebang と <code>set -euo pipefail</code> を加えます。サービス名とディスクの上限を、既定値付きで引数から読みます：<code>SERVICE="${1:-nginx}"</code>、<code>LIMIT="${2:-80}"</code>。',
      '<b>ディスク。</b> <code>df -P</code> と <code>awk</code> で、使用率が <code>$LIMIT</code>% を超えるファイルシステムをすべて表示します。inode についても <code>df -Pi</code> で同じことをします。',
      '<b>大きいフォルダー。</b> ファイルシステムが上限を超えたら、その下の大きいフォルダー上位 5 つを <code>du -xh --max-depth=1 | sort -h | tail -5</code> で表示します。',
      '<b>サービス。</b> <code>systemctl is-active "$SERVICE"</code> を確認し、active でなければ <code>journalctl -u "$SERVICE" -n 20</code> で最後の 20 行を表示します。',
      '<b>最近のエラー。</b> 直近 1 時間のエラー行を <code>journalctl -p err --since "1 hour ago" | wc -l</code> で数えます。',
      '<b>レポートと終了コード。</b> 1 行の要約（OK / WARN / CRIT）を表示し、cron や監視が対応できるように 0、1、2 のいずれかで終了します。',
      '<b>スケジュールする。</b> フルパスで 15 分ごとに実行し、<code>&gt;&gt; … 2&gt;&amp;1</code> でログに追記する crontab の行を加えます。'
    ],
    starter: [
      '#!/usr/bin/env bash',
      '# healthcheck.sh: disk, inodes, one service and recent errors',
      'set -euo pipefail',
      '',
      'SERVICE="${1:-nginx}"',
      'LIMIT="${2:-80}"',
      'status=0          # 0 OK, 1 WARN, 2 CRIT',
      '',
      'echo "== $(hostname) $(date -Is)"',
      '',
      '# disk: print file systems above the limit',
      "df -P | awk -v lim=\"$LIMIT\" 'NR > 1 { gsub(\"%\", \"\", $5); if ($5 + 0 > lim) print $6, $5 \"%\" }'",
      '',
      '# TODO: inodes with df -Pi',
      '# TODO: biggest folders on a full file system',
      '# TODO: systemctl is-active "$SERVICE" (and set status=2 if it is down)',
      '# TODO: error count in the last hour',
      '',
      'echo "status=$status"',
      'exit "$status"'
    ].join('\n'),
    lang: 'shell',
    done: [
      'shellcheck healthcheck.sh で警告が出ない。',
      '正常なマシンでは OK と表示して 0 で終了する（echo $? で確認）。',
      'テスト用のファイルシステムを上限以上に埋めるか、サービスを止めると、WARN か CRIT になり、0 以外の終了コードになる。',
      'cron から動く：ログファイルに 15 分ごとに 1 ブロックずつ、エラーも含めて記録される。',
      'スペースを含む名前や未設定の変数があっても壊れない（クォートと set -u）。'
    ],
    stretch: [
      'systemd のサービスとタイマー (OnCalendar=*:0/15) に変え、出力を journalctl で読む。',
      '監視システム向けに結果を表示する --json オプションを加える。',
      'SSH の設定が PasswordAuthentication no になっているかを確認し、そうでなければ警告する。'
    ]
  }
};
