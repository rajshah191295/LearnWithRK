/* Site Reliability Engineering track: Advanced lessons (level 'adv'):
 * incident response and roles, blameless postmortems, safe releases (canary and progressive rollout).
 * Stage is 800 x 450 px. Notes panel; step `line` values are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. Shared styles: core.css; this level: advanced.css (prefix tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. Incident response ======================= */
  /* timeline, minutes after the bad deploy at 19:00: [minute, label, tone] */
  var IT = [[0, 'デプロイ', 'gray'], [4, '呼び出し', 'red'], [9, '宣言', 'amber'], [12, '役割', 'purple'], [18, 'ロールバック', 'blue'], [24, '影響停止', 'green'], [60, '解決', 'green']];
  var I_DET = IT[1][0] - IT[0][0], I_MIT = IT[5][0] - IT[0][0];
  check(I_DET === 4 && I_MIT === 24 && IT[6][0] === 60, 'incident-timeline');
  var tx = function (m) { return Math.round(40 + m * 7.2); };
  var clock = function (m) { var t = 19 * 60 + m; return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
  check(clock(60) === '20:00' && clock(4) === '19:04', 'incident-clock');
  var I_T = ids('tsre-i-t', IT.length);
  var I_ROLE = [['インシデントコマンダー', '調整し、決め、デバッグはしない', 'amber', 'Yuki'], ['運用リード', 'キーボード担当：修正する', 'blue', 'Ravi'],
    ['広報リード', 'ステータスページ、サポート、管理職', 'purple', 'Mei'], ['記録係', 'タイムラインを書く', 'gray', 'Ken']];
  var I_R = ids('tsre-i-r', 4);
  var I_ALL = I_T.concat(I_R, ['tsre-i-ax', 'tsre-i-alert', 'tsre-i-sev', 'tsre-i-ch', 'tsre-i-mit', 'tsre-i-ttd', 'tsre-i-ttm', 'tsre-i-end', 'tsre-i-side', 'tsre-i-moral']);
  var I_W = ['tsre-i-w0', 'tsre-i-w1', 'tsre-i-w2', 'tsre-i-w3'];
  var tl = function (upto) { return I_T.slice(0, upto).join(' ') + ' tsre-i-ax'; };
  S.push({
    level: 'adv', id: 'incident-response', title: 'インシデントを指揮する', pillar: 'インシデント', file: 'incident.md',
    tag: '早めに宣言し、<b>役割をはっきり</b>させ、<b>まず影響を止めます</b>。原因の理解はユーザーが安全になってからで構いません。',
    code: [
      '# 金曜 19:04 · 呼び出し：決済のバーンレート 20×',
      'Hoshi Pay（架空）：デプロイ後に決済が失敗',
      '',
      '# 早めに宣言する',
      '重大度（例）：SEV1 全停止 · SEV2 主要機能 · SEV3 軽微',
      '宣言のコストは小さい。あとで下げられる',
      '',
      '# 役割',
      'インシデントコマンダー（IC）：調整役。デバッグはしない',
      '運用リード：システムに変更を加える',
      '広報リード：ステータスページ、サポート、管理職',
      '記録係：タイムラインを残す',
      '',
      '# 話す場所はひとつ',
      'チャンネルひとつ、インシデント文書ひとつ、定期的な報告',
      '',
      '# まず影響を止める',
      'ロールバック、フェイルオーバー、フラグをオフ',
      '根本原因はあとでポストモーテムで',
      '',
      '# 対応を測る',
      '検知までの時間：4 分 · 影響を止めるまでの時間：24 分',
      '',
      '# 終結',
      '解決 → 監視 → 数日以内にポストモーテム'
    ].join('\n'),
    html: svg(I_R.map(function (r, k) { return wire('tsre-i-w' + k, 'M 260 96 L ' + [260, 95, 265, 435][k] + ' 140', { marker: 'none' }); }).join('')) +
      I('tsre-i-ax', 40, 340, '', { w: 440, h: 2, cls: 'tsre-axis hidden' }) +
      IT.map(function (t, k) {
        return I('tsre-i-t' + k, tx(t[0]) - 4, 334, '<i></i><span>' + t[1] + '<b>' + clock(t[0]) + '</b></span>', { w: 14, h: 14, cls: 'tsre-dot ' + t[2] + (k % 2 ? ' tsre-dn' : '') + ' hidden' });
      }).join('') +
      I('tsre-i-alert', 30, 30, hd('呼び出し · 19:04') + '<div class="field"><i>決済のバーンレート</i><b>20×</b></div><div class="field"><i>直前のデプロイ</i><b>19:00 に payments v4.2</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('tsre-i-sev', 296, 30, hd('重大度（例）') + '<div class="field"><i>SEV1</i><b>全停止</b></div><div class="field tsre-hl"><i>SEV2</i><b>主要機能</b></div><div class="field"><i>SEV3</i><b>軽微</b></div>', { w: 204, cls: 'card amber hidden' }) +
      I_ROLE.map(function (r, k) {
        var pos = [[60, 40], [20, 140], [190, 140], [360, 140]][k];
        return I('tsre-i-r' + k, pos[0], pos[1], '<b>' + r[0] + ' · ' + r[3] + '</b><small>' + r[1] + '</small>', { w: k === 0 ? 400 : 150, h: 56, cls: 'tsre-node ' + r[2] + ' hidden' });
      }).join('') +
      I('tsre-i-ch', 30, 30, hd('#inc-0412-checkout') + '<div class="tsre-msg"><b>Yuki (IC)</b> IC は私です。Ravi は運用、Mei は広報、Ken は記録をお願いします。</div>' +
        '<div class="tsre-msg"><b>Mei</b> ステータスページを更新しました。次の報告は 19:45 です。</div>' +
        '<div class="tsre-msg"><b>Ravi</b> エラーは v4.2 から始まっています。ロールバックを提案します。</div>', { w: 470, cls: 'card gray hidden' }) +
      I('tsre-i-mit', 30, 30, hd('影響を止める選択肢') + '<div class="row"><span class="chip green">v4.2 をロールバック ✓</span><span class="chip gray">リージョン切替</span><span class="chip gray">新フローをオフ</span></div>' +
        li('Yuki：「今すぐロールバック。原因はあとで調べます。」'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-i-ttd', tx(0), 262, '<span>' + fmt('検知 {0} 分', I_DET) + '</span>', { w: tx(4) - tx(0), cls: 'tsre-span red hidden' }) +
      I('tsre-i-ttm', tx(0), 226, '<span>' + fmt('復旧 {0} 分', I_MIT) + '</span>', { w: tx(24) - tx(0), cls: 'tsre-span green hidden' }) +
      I('tsre-i-end', 30, 30, hd('インシデントを閉じる') + li('19:24 影響停止：エラーが通常に戻る') + li('20:00 36 分間の監視のあと解決') + li('ポストモーテム会議を火曜に設定'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-i-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-i-moral', 10, 396, 510, 'まず止めて、理解はあとで'),
    steps: [
      { line: [0, 1], say: '金曜 19:04、Yuki が呼び出されます。決済のデプロイから 4 分後、チェックアウトが予算を 20 倍の速さで消費しています。', run: function (a) {
        side(a, 'tsre-i-side', '呼び出し', ['CPU アラートではなく、SLO のバーンレートアラートです。', 'アラートに直前のデプロイが表示されます。強い手がかりです。']);
        paint(a, I_ALL, 'tsre-i-alert tsre-i-side ' + tl(2)); wires(a, I_W, '');
      }, wait: 3800 },
      { line: [3, 4, 5], say: '彼女はすぐに SEV2 で<b>インシデントを宣言</b>します。宣言のコストは小さく、ユーザーが失敗し続ける間待つコストは大きいのです。', run: function (a) {
        side(a, 'tsre-i-side', '早めに宣言する', ['重大度の段階は会社ごとに決めます。', '誤報なら下げるか閉じればよいのです。']);
        paint(a, I_ALL, 'tsre-i-alert tsre-i-sev tsre-i-side ' + tl(3)); wires(a, I_W, '');
        a.flash('tsre-i-sev');
      }, wait: 3800 },
      { line: [7, 8], say: 'Yuki が<b>インシデントコマンダー</b>になります。IC は調整して決める役で、自分ではログを調べません。', run: function (a) {
        side(a, 'tsre-i-side', 'インシデントコマンダー', ['全体像を見続けます。', 'IC がデバッグすると、誰も指揮しなくなります。']);
        paint(a, I_ALL, 'tsre-i-r0 tsre-i-side ' + tl(3)); wires(a, I_W, '');
      }, wait: 3600 },
      { line: [9, 10, 11], say: '役割を割り当てます。Ravi は修正、Mei は顧客と管理職への連絡、Ken はすべての操作を時刻つきで記録します。', run: function (a) {
        side(a, 'tsre-i-side', 'はっきりした役割', ['消防などで使われるインシデント・コマンド・システムがもとになっています。', '全員が自分の担当を知っています。']);
        paint(a, I_ALL, I_R.join(' ') + ' tsre-i-side ' + tl(4)); wires(a, I_W, 'tsre-i-w1 tsre-i-w2 tsre-i-w3');
      }, wait: 4000 },
      { line: [13, 14], say: '<b>チャンネルはひとつ</b>、インシデント文書もひとつ。Mei が決まった時刻に報告するので、管理職が修正担当を邪魔しません。', run: function (a) {
        side(a, 'tsre-i-side', '場所はひとつ', ['個別のチャットでは情報が失われます。', '次の報告の時刻を伝えます。']);
        paint(a, I_ALL, 'tsre-i-ch tsre-i-side ' + tl(4)); wires(a, I_W, '');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'Ravi は v4.2 を疑っています。Yuki は、決済が失敗している間に正確なバグを探すより、<b>今すぐロールバック</b>を選びます。', run: function (a) {
        side(a, 'tsre-i-side', 'まず影響を止める', ['痛みを止めてから、理解します。', '最も安全な対応は、たいてい直前の変更を戻すことです。']);
        paint(a, I_ALL, 'tsre-i-mit tsre-i-side ' + tl(5)); wires(a, I_W, '');
        a.flash('tsre-i-t4');
      }, wait: 4000 },
      { line: [20, 21], say: fmt('{0} にエラーが通常に戻りました。検知までの時間は <b>{1} 分</b>、影響を止めるまでの時間は <b>{2} 分</b>です。', clock(24), I_DET, I_MIT), run: function (a) {
        side(a, 'tsre-i-side', '対応を測る', ['1 件ではなく、多くのインシデントで追います。', 'カナリアリリースなら影響はもっと小さくできました。']);
        paint(a, I_ALL, 'tsre-i-mit tsre-i-ttd tsre-i-ttm tsre-i-side ' + tl(6)); wires(a, I_W, '');
      }, wait: 4000 },
      { line: [23, 24], say: 'Yuki はしばらく監視を続け、20:00 にインシデントを閉じて<b>ポストモーテム</b>を予定します。', run: function (a) {
        side(a, 'tsre-i-side', 'きれいに閉じる', ['Ken のタイムラインがポストモーテムの下書きになります。', '手伝ってくれた人に感謝します。']);
        paint(a, I_ALL, 'tsre-i-end tsre-i-ttd tsre-i-ttm tsre-i-side ' + tl(7)); wires(a, I_W, '');
      }, wait: 3800 },
      { line: [16, 17], say: '対応の全体像：早めの宣言、はっきりした役割、ひとつのチャンネル、そして数分でのロールバックです。', run: function (a) {
        side(a, 'tsre-i-side', '練習する', ['ゲームデイや訓練を行います。', '役割は練習して初めて自然にこなせます。']);
        paint(a, I_ALL, I_R.join(' ') + ' tsre-i-ttd tsre-i-ttm tsre-i-side tsre-i-moral ' + tl(7)); wires(a, I_W, 'tsre-i-w1 tsre-i-w2 tsre-i-w3');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Blameless postmortems ======================= */
  var J_FAIL = 6000, J_BUD = 10000, J_PCT = Math.round(100 * J_FAIL / J_BUD);
  check(J_PCT === 60, 'pm-impact');
  var J_SEC = ['概要', '影響', 'タイムライン', '寄与要因', 'うまくいったこと', 'アクションアイテム'];
  var J_FAC = [['きっかけ', 'タイムアウトが 500 ms でなく 50 ms'], ['カナリアなし', 'v4.2 が一度に 100% へ'], ['レビューの穴', '設定ファイルはコードレビュー対象外'], ['呼び出しの遅れ', 'アラートが最初に旧チームへ']];
  /* [action, type label, chip tone, owner, priority] */
  var J_ACT = [['決済デプロイにカナリアを導入', '予防', 'blue', 'Ravi', 'P1'], ['設定もコードと同じくレビュー', '予防', 'blue', 'Aoi', 'P1'], ['アラートの通知先を修正', '検知', 'amber', 'Mei', 'P1'], ['ランブックにワンクリック・ロールバック', '緩和', 'green', 'Ken', 'P2']];
  var J_S = ids('tsre-j-s', 6), J_F = ids('tsre-j-f', 4);
  var J_ALL = J_S.concat(J_F, ['tsre-j-blame', 'tsre-j-free', 'tsre-j-doc', 'tsre-j-imp', 'tsre-j-out', 'tsre-j-why', 'tsre-j-act', 'tsre-j-jp', 'tsre-j-side', 'tsre-j-moral']);
  var J_W = ids('tsre-j-w', 4);
  var doc = function (a, on) { J_S.forEach(function (s, k) { if (on.indexOf(k) >= 0) a.add(s, 'tsre-on'); else a.rm(s, 'tsre-on'); }); };
  var J_FPOS = [[30, 40], [30, 290], [330, 40], [330, 290]];
  S.push({
    level: 'adv', id: 'blameless-postmortems', title: 'ブレームレス・ポストモーテム', pillar: '学び', file: 'postmortem.md',
    tag: '誰がやったかではなく<b>システムがなぜそれを許したか</b>を問い、答えを担当者つきのアクションにします。',
    code: [
      '# ブレームレス（非難しない）',
      '人は知っていた情報の中で妥当に行動した',
      '「誰が？」ではなく「システムはなぜこれを許したか？」と問う',
      '非難されると、次から人は事実を隠す',
      '',
      '# 文書',
      '概要 · 影響 · タイムライン',
      '寄与要因 · うまくいったこと · アクションアイテム',
      '',
      '# 影響',
      '決済失敗 6,000 件 = その月の予算の 60%',
      '',
      '# 根本原因はひとつではなく、寄与要因',
      'きっかけ + 足りなかった安全網',
      '「なぜなぜ 5 回」は 1 本の道をたどる。実際のインシデントには複数ある',
      '',
      '# アクションアイテム',
      '予防 · 検知 · 緩和。それぞれに担当者と期限',
      'ほかの仕事と同じように追跡する',
      '',
      '# 日本では',
      '障害報告書（incident report）· 再発防止策（prevention steps）',
      '顧客が正式な報告書を求めても、社内レビューはブレームレスに保つ'
    ].join('\n'),
    html: svg(J_F.map(function (f, k) {
      var p = J_FPOS[k], fx0 = p[0] + 85, fy0 = p[1] + (k % 2 ? 0 : 56);
      return wire('tsre-j-w' + k, 'M ' + fx0 + ' ' + fy0 + ' L 265 ' + (k % 2 ? 225 : 175), { marker: 'none' });
    }).join('')) +
      I('tsre-j-blame', 30, 40, hd('非難') + li('「誰がタイムアウトを変えたの？」') + li('「なぜテストしなかったの？」') + li('→ 次から人は黙る'), { w: 225, cls: 'card red hidden' }) +
      I('tsre-j-free', 275, 40, hd('ブレームレス') + li('「50 ms のタイムアウトはどうやって本番に届いた？」') + li('「何が安全そうに見せた？」') + li('→ 人は見たことを話してくれる'), { w: 225, cls: 'card green hidden' }) +
      I('tsre-j-doc', 30, 40, '', { w: 200, h: 290, cls: 'tsre-paper hidden' }) +
      J_SEC.map(function (s, k) { return I('tsre-j-s' + k, 46, 76 + k * 42, s, { w: 168, h: 32, cls: 'tsre-sec hidden' }); }).join('') +
      I('tsre-j-imp', 250, 80, hd('影響') + '<div class="field"><i>継続時間</i><b>24 分</b></div><div class="field"><i>決済失敗</i><b>' + num(J_FAIL) + '</b></div>' +
        '<div class="field tsre-hl"><i>error budget</i><b>' + J_PCT + '%（月間）</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('tsre-j-out', 190, 170, '<b>決済の障害</b><small>24 分 · SEV2</small>', { w: 150, h: 60, cls: 'tsre-node red hidden' }) +
      J_FAC.map(function (f, k) {
        var p = J_FPOS[k];
        return I('tsre-j-f' + k, p[0], p[1], '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 170, h: 56, cls: 'tsre-node ' + (k === 0 ? 'amber' : 'gray') + ' hidden' });
      }).join('') +
      I('tsre-j-why', 30, 40, hd('なぜなぜ 5 回：1 本の道') + li('なぜ決済が失敗？ → タイムアウトが 50 ms') + li('なぜ 50 ms？ → 設定ファイルの打ち間違い') + li('なぜ見逃した？ → 設定はレビュー対象外') +
        li('…でも見落とす：カナリアなし、アラート経路の遅れ'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-j-act', 30, 40, hd('アクションアイテム') + J_ACT.map(function (r) {
        return '<div class="field"><i>' + r[0] + '</i><b><span class="chip ' + r[2] + '">' + r[1] + '</span> ' + r[3] + ' · ' + r[4] + '</b></div>';
      }).join(''), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-j-jp', 30, 250, hd('日本の顧客向けに') + li('障害報告書：何が起きたか、原因、再発防止策') + li('ブレームレスなレビューをもとに書く：個人名ではなく仕組みと手順を'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-j-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-j-moral', 10, 396, 510, '人ではなく、仕組みを直す'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>ブレームレス</b>なポストモーテムは、人は知っていた情報の中で妥当に行動したと考え、システムがなぜ失敗を許したかを問います。', run: function (a) {
        side(a, 'tsre-j-side', 'なぜブレームレスか', ['非難しても次のミスは防げません。', '人が本当のことを話さなくなるだけです。']);
        paint(a, J_ALL, 'tsre-j-blame tsre-j-free tsre-j-side'); wires(a, J_W, '');
      }, wait: 4000 },
      { line: [5, 6, 7], say: 'ポストモーテムは決まった章立ての短い文書で、記憶が新しい数日以内に書きます。', run: function (a) {
        side(a, 'tsre-j-side', '決まったテンプレート', ['毎回同じ章立てにします。', '読みやすく、あとで検索しやすくなります。']);
        doc(a, []);
        paint(a, J_ALL, 'tsre-j-doc tsre-j-side ' + J_S.join(' ')); wires(a, J_W, '');
      }, wait: 3800 },
      { line: [9, 10], say: fmt('<b>影響</b>を数字で：決済失敗 {0} 件、その月のエラーバジェットの {1}%、24 分間。', num(J_FAIL), J_PCT), run: function (a) {
        side(a, 'tsre-j-side', '影響', ['ユーザー、お金、予算を数字で示します。', 'これでどこまで対策に投資すべきかが決まります。']);
        doc(a, [0, 1]);
        paint(a, J_ALL, 'tsre-j-doc tsre-j-imp tsre-j-side ' + J_S.join(' ')); wires(a, J_W, '');
      }, wait: 3800 },
      { line: [12, 13], say: '根本原因がひとつということはまれです。<b>きっかけ</b>（タイムアウトの打ち間違い）は、いくつもの安全網が欠けていたために通り抜けました。', run: function (a) {
        side(a, 'tsre-j-side', '寄与要因', ['きっかけ：何が変わったか。', '要因：なぜユーザーに届き、長引いたか。']);
        paint(a, J_ALL, 'tsre-j-out tsre-j-f0 tsre-j-side'); wires(a, J_W, 'tsre-j-w0');
      }, wait: 3800 },
      { line: [13], say: 'カナリアなし、設定ファイルのレビューなし、遅いアラート経路が、それぞれ障害を<b>大きく、長く</b>しました。', run: function (a) {
        side(a, 'tsre-j-side', '足りなかった安全網', ['要因ひとつひとつが防御を足す場所です。', 'いくつか直せば、次のきっかけは無害になります。']);
        paint(a, J_ALL, 'tsre-j-out tsre-j-side ' + J_F.join(' ')); wires(a, J_W, J_W.join(' '));
      }, wait: 4000 },
      { line: [14], say: '「なぜなぜ 5 回」は良い出発点ですが、<b>1 本の道</b>しかたどらず、ほかの要因を見落とすことがあります。', run: function (a) {
        side(a, 'tsre-j-side', '注意して使う', ['「ほかに何が成り立っている必要があったか？」と問います。', 'うまくいったことも聞き、続けます。']);
        paint(a, J_ALL, 'tsre-j-why tsre-j-side'); wires(a, J_W, '');
      }, wait: 3800 },
      { line: [16, 17, 18], say: '要因はそれぞれ、種類・担当者・優先度つきの<b>アクションアイテム</b>になり、ほかの仕事と同じように追跡します。', run: function (a) {
        side(a, 'tsre-j-side', '担当者つきのアクション', ['予防、検知、または緩和。', '担当者のいないアクションは実行されません。']);
        doc(a, [5]);
        paint(a, J_ALL, 'tsre-j-act tsre-j-side'); wires(a, J_W, '');
      }, wait: 4000 },
      { line: [20, 21, 22], say: '日本の顧客は、原因と再発防止策を書いた正式な<b>障害報告書</b>を求めることがよくあります。ブレームレスなレビューをもとに書きます。', run: function (a) {
        side(a, 'tsre-j-side', '読み手はふたつ', ['社内：ブレームレスで詳しく。', '顧客：明確で正式に、同じ事実とアクションで。']);
        paint(a, J_ALL, 'tsre-j-act tsre-j-jp tsre-j-side'); wires(a, J_W, '');
      }, wait: 4000 },
      { line: [0, 2], say: 'ポストモーテムは広く共有します。ほかのチームは自分で経験せずにあなたのインシデントから学べます。', run: function (a) {
        side(a, 'tsre-j-side', '一緒に学ぶ', ['毎月のポストモーテム読書会がうまく機能します。', '良い報告書をたたえます。']);
        doc(a, [0, 1, 2, 3, 4, 5]);
        paint(a, J_ALL, 'tsre-j-doc tsre-j-imp tsre-j-side tsre-j-moral ' + J_S.join(' ')); wires(a, J_W, '');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Safe releases ======================= */
  var K_RPM = 5000, K_BAD = 0.05;
  var K_BIG_MIN = 20, K_CAN_MIN = 10, K_CAN = 0.01;
  var K_BIG = Math.round(K_RPM * K_BIG_MIN * K_BAD), K_SMALL = Math.round(K_RPM * K_CAN * K_CAN_MIN * K_BAD);
  check(K_BIG === 5000 && K_SMALL === 25, 'release-impact');
  var K_STAGES = [1, 10, 50, 100];
  var K_BASE = 0.1, K_CANERR = 5.1;
  var K_D = ids('tsre-k-d', 100);
  var K_ALL = K_D.concat(['tsre-k-stat', 'tsre-k-gc', 'tsre-k-big', 'tsre-k-cmp', 'tsre-k-rb', 'tsre-k-st', 'tsre-k-b0', 'tsre-k-b1', 'tsre-k-l0', 'tsre-k-l1', 'tsre-k-flag', 'tsre-k-mig', 'tsre-k-side', 'tsre-k-moral']);
  var grid = function (a, n, bad) {
    K_D.forEach(function (d, k) { tone(a, d, k < n ? (bad ? 'red' : 'green') : 'gray'); });
  };
  var K_GRID = K_D.join(' ') + ' tsre-k-gc';
  S.push({
    level: 'adv', id: 'safe-releases', title: '安全なリリース：カナリアと段階的ロールアウト', pillar: '変更', file: 'release.md',
    tag: '障害の多くは変更から始まります。<b>まず小さな一部</b>にリリースし、問題が出たら自動でロールバックします。',
    code: [
      '# 変更が最大のリスク',
      'Google の SRE 本：障害のおよそ 70% は変更が原因',
      '',
      '# 一斉リリース（ビッグバン）',
      '新バージョンをトラフィックの 100% に一度に',
      '不良リリース：5,000 件/分 × 20 分 × 5% = 失敗 5,000 件',
      '',
      '# カナリア',
      '新バージョンにトラフィックの 1%。旧バージョンと比べる',
      'カナリアのエラー 5.1% 対 基準 0.1% → 不合格 → ロールバック',
      '1% × 10 分 → 失敗 25 件',
      '',
      '# 段階的ロールアウト',
      '1% → 10% → 50% → 100%、各段階で様子見の時間',
      '',
      '# デプロイとリリースを分ける',
      'フィーチャーフラグ：コードを無効のまま出し、あとでオンにする',
      'キルスイッチ：数秒でオフにする',
      '',
      '# ロールバックは常に動くこと',
      'データベース変更：拡張、移行、そして縮小'
    ].join('\n'),
    html: K_D.map(function (d, k) { return I(d, 40 + (k % 10) * 24, 70 + Math.floor(k / 10) * 24, '', { w: 18, h: 18, cls: 'tsre-px gray hidden' }); }).join('') +
      I('tsre-k-gc', 40, 40, '1 マス = トラフィックの 1%', { w: 250, cls: 'tsre-cap hidden' }) +
      I('tsre-k-stat', 300, 70, '', { w: 200, cls: 'card gray hidden' }) +
      I('tsre-k-big', 300, 230, hd('一斉リリース') + '<div class="tsre-big">' + num(K_RPM) + ' × ' + K_BIG_MIN + ' × 5% = <b>' + num(K_BIG) + '</b></div>' + li('失敗リクエスト'), { w: 200, cls: 'card red hidden' }) +
      I('tsre-k-cmp', 300, 230, hd('カナリア分析') + '<div class="field"><i>基準</i><b>' + K_BASE + '%</b></div><div class="field"><i>カナリア</i><b>' + K_CANERR + '%</b></div>', { w: 200, cls: 'card amber hidden' }) +
      I('tsre-k-rb', 300, 350, '↩ 自動ロールバック', { w: 200, cls: 'tsre-tag red hidden' }) +
      I('tsre-k-st', 30, 318, '<div class="tsre-stages">' + K_STAGES.map(function (s) { return '<span>' + s + '%<small>様子見 30 分</small></span>'; }).join('<i>→</i>') + '</div>', { w: 470, cls: 'hidden' }) +
      I('tsre-k-l0', 30, 150, '一斉リリース', { w: 100, h: 40, cls: 'tsre-blab hidden' }) +
      I('tsre-k-b0', 140, 150, '<span>' + num(K_BIG) + '</span>', { w: 340, h: 40, cls: 'tsre-bar red hidden' }) +
      I('tsre-k-l1', 30, 210, 'カナリア', { w: 100, h: 40, cls: 'tsre-blab hidden' }) +
      I('tsre-k-b1', 140, 210, '<span>' + K_SMALL + '</span>', { w: Math.max(4, Math.round(340 * K_SMALL / K_BIG)), h: 40, cls: 'tsre-bar green hidden' }) +
      I('tsre-k-flag', 30, 40, hd('フィーチャーフラグ') + '<div class="row"><span class="chip gray">デプロイ済み：全サーバーに v4.3</span></div>' +
        '<div class="row"><span class="chip green">新チェックアウト：5% のユーザーにオン</span></div>' + li('キルスイッチ：数秒でオフ、デプロイ不要'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-k-mig', 30, 220, hd('データベース変更：拡張 → 移行 → 縮小') +
        '<div class="row"><span class="chip blue">1 列を追加</span><i class="tsre-arr">→</i><span class="chip amber">2 データを移す</span><i class="tsre-arr">→</i><span class="chip green">3 旧列を削除</span></div>' +
        li('どの段階でも新旧のコードが動くので、ロールバックは安全なまま'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-k-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-k-moral', 10, 396, 510, '小さく出して、すばやく戻す。毎回'),
    steps: [
      { line: [0, 1], say: 'Google の SRE 本によると、<b>障害のおよそ 70%</b> は稼働中のシステムへの変更から起きます。だから変更を安全にします。', run: function (a) {
        side(a, 'tsre-k-side', '変更 = リスク', ['コード、設定、インフラの変更すべてが含まれます。', '変更を止めるのではなく、安全に変更するのが答えです。']);
        grid(a, 0, false); a.text('tsre-k-stat', hd('Kumo Video') + li('1 分に 5,000 リクエスト') + li('新リリース：v4.3'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-side');
      }, wait: 3800 },
      { line: [3, 4, 5], say: fmt('<b>一斉リリース</b>ではすべてのトラフィックが v4.3 に向かいます。リクエストの 5% が 20 分間失敗すると、失敗は {0} 件です。', num(K_BIG)), run: function (a) {
        side(a, 'tsre-k-side', '一斉リリース', ['全ユーザーがバグに当たります。', '1 回のリリースでエラーバジェットを使い切ることもあります。']);
        grid(a, 100, true); a.text('tsre-k-stat', hd('v4.3 → 100%') + li('どのリクエストもバグに当たりうる'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-big tsre-k-side');
      }, wait: 4000 },
      { line: [7, 8], say: '<b>カナリア</b>ではトラフィックの 1% だけを v4.3 に送り、同時に動いている旧バージョンと比べます。', run: function (a) {
        side(a, 'tsre-k-side', 'カナリア', ['かつて炭鉱でガスを知らせるために使われたカナリアが名前の由来です。', '同じ時刻、同じトラフィック：公平な比較です。']);
        grid(a, 1, false); a.text('tsre-k-stat', hd('v4.3 → 1%') + li('99% はまだ v4.2'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-side');
        a.flash('tsre-k-d0');
      }, wait: 3800 },
      { line: [9], say: fmt('カナリア分析：エラー {0}%、基準は {1}%。チェックは不合格となり、システムが<b>自動でロールバック</b>します。', K_CANERR, K_BASE), run: function (a) {
        side(a, 'tsre-k-side', '自動の判定', ['SLI（エラー、レイテンシ）を比べます。', '人がずっと見ている必要はありません。']);
        grid(a, 1, true); a.text('tsre-k-stat', hd('v4.3 → 1%') + li('99% はまだ v4.2'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-cmp tsre-k-rb tsre-k-side');
      }, wait: 4000 },
      { line: [10], say: fmt('影響：トラフィックの 1% で 10 分間なら、失敗は {1} 件ではなく <b>{0} 件</b>だけです。', K_SMALL, num(K_BIG)), run: function (a) {
        side(a, 'tsre-k-side', '200 分の 1', ['同じバグ、同じ検知。', '変わったのは影響範囲だけです。']);
        paint(a, K_ALL, 'tsre-k-l0 tsre-k-b0 tsre-k-l1 tsre-k-b1 tsre-k-side');
      }, wait: 3800 },
      { line: [12, 13], say: '良いリリースは 1%、10%、50%、100% と段階的に進み、各段階で問題が出ないか待ちます。', run: function (a) {
        side(a, 'tsre-k-side', '段階的ロールアウト', ['様子見の時間で、メモリリークのような遅い問題を捕まえます。', 'どの段階でも単独でロールバックできます。']);
        grid(a, 10, false);
        paint(a, K_ALL, K_GRID + ' tsre-k-st tsre-k-side');
        a.later(900, function () { grid(a, 50, false); });
        a.later(1800, function () { grid(a, 100, false); });
      }, wait: 4200 },
      { line: [15, 16, 17], say: '<b>フィーチャーフラグ</b>を使うと、コードは無効のままデプロイし、あとで一部のユーザーにオンにできます。キルスイッチなら数秒でオフにできます。', run: function (a) {
        side(a, 'tsre-k-side', 'デプロイ ≠ リリース', ['デプロイ：コードがサーバーに届くこと。', 'リリース：ユーザーが機能を使えること。']);
        paint(a, K_ALL, 'tsre-k-flag tsre-k-side');
      }, wait: 3800 },
      { line: [19, 20], say: 'ロールバックはいつでも動くときだけ役に立ちます。データベースは<b>拡張・移行・縮小</b>の段階で変え、古いコードも動くようにします。', run: function (a) {
        side(a, 'tsre-k-side', 'ロールバックを練習する', ['試したことのないロールバックは、必要なときに失敗するかもしれません。', '列の使用をやめるリリースで、同時にその列を削除してはいけません。']);
        paint(a, K_ALL, 'tsre-k-flag tsre-k-mig tsre-k-side tsre-k-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incident-response': {
      facts: [
        ['インシデントコマンダー', '対応を率いる：優先順位を決め、役割を割り当て、判断する。デバッグはしない'],
        ['運用リード', 'システムに変更を加える人または小さなグループ'],
        ['広報リード', 'ステータスページ、サポート、管理職へ決まった間隔で報告する'],
        ['緩和（影響を止める）', '根本原因を探す前に、ユーザーの痛みを止めること（ロールバック、フェイルオーバー、フラグをオフ）'],
        ['検知 / 復旧までの時間', '開始からアラートまで、開始からユーザーが安全になるまでの分数']
      ],
      pitfalls: [
        '確信が持てるまで宣言を待ち、その間ユーザーが失敗し続ける。',
        '最も経験のあるエンジニアが IC をしながらデバッグもする。',
        '簡単なロールバックで止められるのに、根本原因を探し続ける。'
      ],
      uses: [
        '会社のインシデント対応ガイドを書く。',
        'ゲームデイで役割を練習する。',
        '四半期分のインシデントの対応時間を振り返る。'
      ],
      interview: [
        { q: 'インシデントコマンダーは何をしますか？', a: '対応を調整します。重大度を宣言し、役割を割り当て、チャンネルをひとつに保ち、緩和策を決め、連絡が行われるようにします。デバッグはしません。' },
        { q: 'なぜ根本原因を見つける前に影響を止めるのですか？', a: 'ユーザーは今困っています。ロールバックやフェイルオーバーなら数分で被害を止められ、原因はポストモーテムで落ち着いて探せます。' }
      ]
    },
    'blameless-postmortems': {
      facts: [
        ['ブレームレス', '人は持っていた情報の中で妥当に行動したと考え、システム側の原因を探す'],
        ['きっかけ', 'インシデントを始めた変更や出来事'],
        ['寄与要因', 'きっかけがユーザーに影響したり長引いたりするのを許した、欠けていた安全網'],
        ['アクションアイテム', '種類（予防 / 検知 / 緩和）、担当者、優先度、期限のある対策'],
        ['障害報告書', 'shougai houkokusho：多くの日本の顧客が求める正式な障害報告書']
      ],
      pitfalls: [
        '原因を「ヒューマンエラー」で終える：何も説明せず、何も直らない。',
        '担当者や期限のないアクションアイテムを書く。',
        'ポストモーテムを隠し、ほかのチームが同じインシデントを繰り返す。'
      ],
      uses: [
        '大きな障害のあとにポストモーテムを書く。',
        '社内レビューを顧客向けの報告書にする。',
        '1 年分のポストモーテムから傾向を見つける。'
      ],
      interview: [
        { q: 'ポストモーテムをブレームレスにするものは何ですか？', a: '誰が原因かではなく、システムがなぜ失敗を許したかを問うので、人が事実を自由に話せます。アクションは人を罰するのではなく、ツールやプロセスを変えます。' },
        { q: 'なぜ「なぜなぜ 5 回」は誤解を招くことがあるのですか？', a: '1 本の因果の鎖だけをたどり、根本原因がひとつだと思わせますが、実際のインシデントにはたいてい複数の寄与要因があります。' }
      ]
    },
    'safe-releases': {
      facts: [
        ['カナリア', 'トラフィックの一部を新バージョンに送り、旧バージョンと比べる'],
        ['段階的ロールアウト', '様子見の時間をとりながら段階的にトラフィックを増やし、どの段階でもロールバックする'],
        ['フィーチャーフラグ', 'デプロイせずに、実行中に機能をオン・オフする'],
        ['拡張 / 縮小', '後方互換の段階でデータベースを変え、ロールバックを安全に保つ'],
        ['影響範囲（ブラスト半径）', '悪い変更が届きうるユーザーの数']
      ],
      pitfalls: [
        '本当のエラーが見えないほど小さい、または短いカナリア。',
        '今動いている旧バージョンではなく、昨日のデータとカナリアを比べる。',
        '古いフィーチャーフラグを何年もコードに残す。'
      ],
      uses: [
        'デプロイパイプラインに自動カナリア分析を組み込む。',
        'リスクのあるチェックアウト変更を、まず 5% のユーザーに展開する。',
        '停止時間なしのデータベース移行を計画する。'
      ],
      interview: [
        { q: 'カナリアリリースはどうやってリスクを減らしますか？', a: '新バージョンを見るのはトラフィックのごく一部だけです。その SLI を旧バージョンと比べ、悪ければ大半のユーザーに影響する前にロールバックします。' },
        { q: 'なぜデプロイとリリースを分けるのですか？', a: 'コードはオフのままサーバーに届けられます。一部のユーザーにオンにし、数秒でオフに戻せるほうが、変更のたびにデプロイするより安全です。' }
      ]
    }
  });
})();
