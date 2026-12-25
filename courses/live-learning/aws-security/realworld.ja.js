/* Cloud Security on AWS track: Real world lessons (level 'pro'): a leaked-key incident, a Japanese bank's
 * compliance mapping, and triaging findings under a fixed budget. Uses window.ASEC from core.js.
 * Every class and id starts with asec-. Every step paints its full end state through render(a, step).
 * All people, companies and figures are fictional examples; prices are example prices.
 * Laws and guidelines (FISC, APPI, ISMAP) are described in general terms only: check the official sources. */
(function () {
  'use strict';
  var ASEC = window.ASEC, tone = ASEC.tone, range = ASEC.range, comma = ASEC.comma;
  var S = [];

  /* ======================= 10. Incident: a leaked access key ======================= */
  (function () {
    var K = ASEC.kit();
    var EV = [[0, 'キーを公開リポジトリに push', 'red'], [6, '初回の利用: 192.0.2.80 から GetCallerIdentity', 'amber'],
      [9, 'sa-east-1 で RunInstances ×20（暗号資産のマイニング）', 'red'], [11, 'CreateUser backup-admin + CreateAccessKey', 'red'],
      [14, 'GuardDuty の検出結果 → オンコールを呼び出し', 'blue'], [25, 'キーを無効化、全拒否を付与、セッションを失効', 'green'],
      [39, 'インスタンスを終了、backup-admin を削除', 'green']];
    var T = {}; ['leak', 'use', 'mine', 'door', 'alert', 'contain', 'clean'].forEach(function (k, i) { T[k] = EV[i][0]; });
    var N_VM = 20, PRICE = 2.40;
    var MTTD = T.alert - T.leak, MTTC = T.contain - T.alert, RUN_H = (T.clean - T.mine) / 60;
    var COST = N_VM * PRICE * RUN_H, COST_45D = N_VM * PRICE * 24 * 45;
    if (MTTD !== 14 || MTTC !== 11 || RUN_H !== 0.5 || Math.abs(COST - 24) > 1e-9 || Math.abs(COST_45D - 51840) > 1e-6) throw new Error('key-leak-incident: data');
    var X = function (m) { return 40 + m * 12; };
    var html = '';
    html += K.it('asec-ki-ax', 40, 40, '', { w: 720, h: 3, cls: 'asec-seg gray' });
    [0, 15, 30, 45, 60].forEach(function (m, i) { html += K.it('asec-ki-t' + i, X(m) - 22, 50, 'T+' + m, { w: 44, cls: 'asec-lbl asec-center' }); });
    EV.forEach(function (e, i) {
      html += K.it('asec-ki-d' + i, X(e[0]) - 6, 35, '', { w: 12, h: 12, cls: 'asec-seg ' + e[2], style: 'border-radius:50%' });
      html += K.it('asec-ki-e' + i, 16, 80 + i * 31, '<span class="asec-c m" style="width:46px">T+' + e[0] + '</span><span class="asec-c g">' + e[1] + '</span>', { w: 440, h: 27, cls: 'asec-row ' + e[2] });
    });
    html += K.it('asec-ki-ph', 476, 80, '<span id="asec-ki-pht"></span>', { w: 308, cls: 'asec-res' });
    html += K.it('asec-ki-m0', 476, 130, '<span class="asec-h">検知までの時間</span><span class="asec-big">14 分</span>', { w: 150, cls: 'asec-box blue asec-center' });
    html += K.it('asec-ki-m1', 634, 130, '<span class="asec-h">通知 → 封じ込め</span><span class="asec-big">11 分</span>', { w: 150, cls: 'asec-box green asec-center' });
    html += K.it('asec-ki-i', 476, 196, '<span id="asec-ki-it"></span>', { w: 308, cls: 'asec-box' });
    html += K.it('asec-ki-n', 16, 306, '<span id="asec-ki-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-ki-moral', '速く検知し、まず封じ込め、そして攻撃者が残したものをすべて見つけて取り除く');
    var PHASE = ['攻撃', '攻撃', '攻撃', '検知', '封じ込め', '調査', '根絶', '復旧', '教訓', '教訓'];
    var PTN = ['red', 'red', 'red', 'blue', 'green', 'purple', 'amber', 'green', 'blue', 'blue'];
    var INFO = {
      4: ['green', '<span class="asec-h">封じ込めのチェックリスト</span>1. キーを無効化する（まだ削除しない）<br>2. ユーザーに全拒否のポリシーを付ける<br>3. 有効なセッションを失効させる'],
      5: ['purple', '<span class="asec-h">CloudTrail · accessKeyId = AKIA…7Q</span><code>GetCallerIdentity</code> ×1<br><code>RunInstances</code> ×20（sa-east-1）<br><code>CreateUser</code> backup-admin<br>backup-admin の <code>CreateAccessKey</code>'],
      6: ['amber', '<span class="asec-h">根絶</span>20 台のインスタンスを終了<br>backup-admin <b>とそのキー</b> を削除<br>キーが読めたシークレットをローテーション'],
      7: ['green', '<span class="asec-h">費用 · 例示価格 $2.40/時間</span>20 × $2.40 × 0.5 時間 = <b>$24</b><br>45 日後に見つかったら: <b>$51,840</b>'],
      8: ['blue', '<span class="asec-h">再発防止策（担当者付き）</span>push のたびにシークレットをスキャン<br>CI はキーではなくロールを使う<br>SCP: 日本のリージョンのみ<br>請求の異常を通知']
    };
    var NOTES = [
      ['red', 'T+0: PaperKite の開発者が、IAM ユーザーのアクセスキーを含む <code>.env</code> ファイルを公開リポジトリに push します。'],
      ['amber', 'T+6: 自動スキャナーが数分で見つけます。最初の呼び出しは「私は誰？」と聞くだけで、キーを試しています。'],
      ['red', 'T+9 と T+11: 遠くのリージョンで大きなサーバー 20 台がマイニングを始め、新しいユーザー <b>backup-admin</b> が現れます。裏口です。'],
      ['blue', 'T+14: GuardDuty が検出結果を出し、オンコールのエンジニアが呼び出されます。<b>検知までの時間: 14 分。</b>'],
      ['green', 'T+25: まず封じ込め。キーを無効化し、すべてを拒否し、セッションを失効させます。キー自体は証拠なので残します。'],
      ['purple', '<b>アクセスキー ID</b> で CloudTrail を検索し、したことをすべて挙げます。呼び出しは 4 種類で、その 1 つは新しいユーザーです。'],
      ['amber', '漏れたキーの無効化だけでは足りません。<b>backup-admin には自分のキーがあります</b>。攻撃者が作った足場をすべて取り除きます。'],
      ['green', '30 分のマイニングの費用は約 <b>$24</b>。45 日気づかなければ、同じサーバーで <b>$51,840</b> かかります。'],
      ['blue', '非難しない振り返りでは、なぜそれが可能だったかを問い、仕組みを直します。スキャン、キーではなくロール、リージョンのガードレール、費用の通知。'],
      ['green', '必要になる前にこのランブックを練習します。速さは英雄的な活躍ではなく、予行演習から生まれます。']
    ];
    var render = function (a, s) {
      var on = ['asec-ki-ax', 'asec-ki-t0', 'asec-ki-t1', 'asec-ki-t2', 'asec-ki-t3', 'asec-ki-t4', 'asec-ki-ph', 'asec-ki-n'];
      var upto = [0, 1, 3, 4, 5, 5, 6, 6, 6, 6][s];
      for (var i = 0; i <= upto; i++) on.push('asec-ki-d' + i, 'asec-ki-e' + i);
      if (s >= 3) on.push('asec-ki-m0');
      if (s >= 4) on.push('asec-ki-m1');
      if (INFO[s]) on.push('asec-ki-i');
      if (s >= 9) on.push('asec-ki-moral');
      K.paint(a, on);
      var rows = range(EV.length).map(function (i) { return 'asec-ki-e' + i; });
      a.rm(rows, 'glow');
      if (s === 5 || s === 6) a.add('asec-ki-e3', 'glow');
      a.text('asec-ki-pht', 'フェーズ: ' + PHASE[s]);
      tone(a, 'asec-ki-ph', PTN[s]);
      if (INFO[s]) { tone(a, 'asec-ki-i', INFO[s][0]); a.text('asec-ki-it', INFO[s][1]); }
      tone(a, 'asec-ki-n', NOTES[s][0]);
      a.text('asec-ki-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'pro', id: 'key-leak-incident', title: 'インシデント: アクセスキーの漏えい', pillar: 'インシデント対応', file: 'incident.py',
      tag: 'キーが GitHub に漏れ、数分で悪用されます。対応を順に追います: <b>検知</b>、<b>封じ込め</b>、<b>調査</b>、<b>根絶</b>、<b>復旧</b>、<b>教訓</b>。',
      code: [
        '# Incident timeline: leaked access key (fictional, PaperKite)',
        'T = {"leak": 0, "first_use": 6, "mining": 9, "backdoor": 11,',
        '     "alert": 14, "contained": 25, "cleaned": 39}     # minutes',
        'mttd = T["alert"] - T["leak"]              # 14 min to detect',
        'mttc = T["contained"] - T["alert"]         # 11 min to contain',
        'PRICE = 2.40                               # example $/h per instance',
        'run_h = (T["cleaned"] - T["mining"]) / 60  # 0.5 h',
        'print(mttd, mttc, 20 * PRICE * run_h)      # 14 11 24.0',
        'print(20 * PRICE * 24 * 45)                # 51840.0 if found on day 45',
        'CONTAIN = ["deactivate the key (do not delete yet)",',
        '           "attach a deny-all policy, revoke sessions",',
        '           "list what it did: CloudTrail by accessKeyId",',
        '           "remove persistence: users, keys, roles it made"]',
        'for n, task in enumerate(CONTAIN, 1):',
        '    print(n, task)'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'T+0: 開発者が長期の <b>アクセスキー</b> を含む設定ファイルを公開リポジトリに push します。', run: go(0, function (a) { a.flash('asec-ki-e0'); }), wait: 3200 },
        { line: [1], say: 'T+6: 公開コードを探すボットがキーを見つけ、無害な「私は誰？」の呼び出しで試します。', run: go(1, function (a) { a.flash('asec-ki-e1'); }), wait: 3200 },
        { line: [1], say: 'T+9: 別のリージョンでマイニング用サーバー 20 台が起動します。T+11: 裏口として新しいユーザー <b>backup-admin</b> が作られます。', run: go(2, function (a) { a.flash('asec-ki-e3'); }), wait: 3800 },
        { line: [2, 3], say: 'T+14: <b>GuardDuty</b> が検出結果を出し、オンコールを呼び出します。検知までの時間は <b>14 分</b>。', run: go(3, function (a) { a.flash('asec-ki-m0'); }), wait: 3400 },
        { line: [4, 9, 10], say: 'T+25: <b>まず封じ込め</b>。キーを無効化し、全拒否を付け、セッションを失効させます。証拠なので、まだ削除しません。', run: go(4, function (a) { a.flash('asec-ki-m1'); }), wait: 3800 },
        { line: [11], say: 'キーの ID で CloudTrail を検索し、新しいユーザーも含めて、したことを <b>すべて</b> 確かめます。', run: go(5), wait: 3400 },
        { line: [12], say: '足場をすべて取り除きます。<b>backup-admin には自分のキーがある</b> ので、漏れたキーを止めるだけでは扉が開いたままです。', run: go(6), wait: 3800 },
        { line: [5, 6, 7, 8], say: '素早い対応で請求は約 <b>$24</b> に収まりました。45 日放置すれば、同じサーバーで <b>$51,840</b> です。', run: go(7), wait: 3600 },
        { line: [13, 14], say: '<b>非難しない振り返り</b> で仕組みを直します。シークレットのスキャン、キーではなくロール、リージョンのガードレール、費用の通知。', run: go(8), wait: 3800 },
        { line: [0], say: 'ランブックを書き、予行演習をします。練習したチームは、日ではなく分で封じ込めます。', run: go(9), wait: 3600 }
      ]
    });
  })();

  /* ======================= 11. A Japanese bank: requirements to controls ======================= */
  (function () {
    var K = ASEC.kit();
    var REQ = [
      ['bank', 'データを日本国内に置く', 'SCP: 東京 + 大阪のみ', 'D'],
      ['fisc', 'データを暗号化し、キーは銀行が持つ', 'KMS のカスタマーマネージドキー', 'D'],
      ['fisc', '改ざんできないアクセスログ', '組織の証跡 + オブジェクトロック', 'D'],
      ['fisc', '特権アクセスの管理', 'Identity Center + MFA', 'D'],
      ['fisc', '災害時のバックアップ拠点', 'バックアップを大阪へコピー', 'P'],
      ['appi', 'データ漏えいを報告できる体制', 'PPC への報告手順を含むランブック', 'P'],
      ['bank', 'パッチ適用と脆弱性スキャン', 'Inspector + パッチベースライン', 'G'],
      ['fisc', '事業者側の証拠', 'AWS Artifact のレポート', 'D']
    ];
    var SC = { D: 1, P: 0.5, G: 0 };
    var COV = REQ.reduce(function (t, r) { return t + SC[r[3]]; }, 0) / REQ.length;
    var OPEN = range(REQ.length).filter(function (i) { return REQ[i][3] !== 'D'; });
    if (COV !== 0.75 || OPEN.join() !== '4,5,6') throw new Error('jp-compliance: data');
    var ST = { D: ['完了', 'green'], P: ['対応中', 'amber'], G: ['未対応', 'red'] };
    var SRC = { bank: 'blue', fisc: 'purple', appi: 'amber' };
    var SRCL = { bank: '銀行', fisc: 'FISC', appi: 'APPI' };
    var W = [52, 196, 214, 70];
    var cell = function (w, h, cls, id) { return '<span class="asec-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + h + '</span>'; };
    var html = '';
    html += K.it('asec-jp-hd', 16, 30, cell(W[0], '出典') + cell(W[1], '要件') + cell(W[2], 'AWS のコントロール') + cell(W[3], '状況'), { w: 566, h: 22, cls: 'asec-row asec-head' });
    REQ.forEach(function (r, i) {
      html += K.it('asec-jp-r' + i, 16, 56 + i * 33, cell(W[0], '<span class="asec-tag ' + SRC[r[0]] + '">' + SRCL[r[0]] + '</span>') + cell(W[1], r[1], 'g') +
        cell(W[2], '<span id="asec-jp-c' + i + '">' + r[2] + '</span>', 'g') + cell(W[3], '<span class="asec-tag ' + ST[r[3]][1] + '" id="asec-jp-s' + i + '">' + ST[r[3]][0] + '</span>'),
        { w: 566, h: 29, cls: 'asec-row' });
    });
    html += K.it('asec-jp-ctx', 596, 30, '<span class="asec-h">顧客</span><b>みどり銀行</b>（架空）<br>顧客データを扱う融資アプリ<br>東京 + 大阪リージョン', { w: 188, cls: 'asec-box blue' });
    html += K.it('asec-jp-m', 596, 150, '<span class="asec-h">カバー率</span><span class="asec-big">75%</span><span class="asec-bar" style="margin-top:6px"><i id="asec-jp-mb"></i></span><small>完了 = 1 · 対応中 = ½</small>', { w: 188, cls: 'asec-box green' });
    html += K.it('asec-jp-plan', 596, 246, '<span class="asec-h">計画</span>未完了 3 件、それぞれに担当者と期日', { w: 188, cls: 'asec-box amber' });
    html += K.it('asec-jp-n', 16, 330, '<span id="asec-jp-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-jp-moral', 'すべての要件をコントロールと証拠に結び付け、ギャップは隠さず計画する');
    var NOTES = [
      ['blue', 'みどり銀行（架空）は、顧客データを扱う融資アプリを AWS に移します。セキュリティチームは、各要件をどう満たすかを示さなければなりません。'],
      ['purple', '要件の出どころは 3 つです。日本の金融機関で広く使われる <b>FISC</b> の安全対策基準、プライバシー法の <b>個人情報保護法</b>、そして銀行自身の方針です。'],
      ['green', 'それぞれを具体的な AWS のコントロールに結び付けます。リージョンの SCP、KMS キー、オブジェクトロック付きの組織の証跡、MFA 付きの Identity Center。'],
      ['green', '残りは、大阪へのバックアップ、PPC への報告を含む漏えい時のランブック、Inspector によるスキャン、AWS 自身の監査レポートです。'],
      ['amber', '状況は正直に示します。完了 5、対応中 2、未対応 1 です。'],
      ['green', 'カバー率 = (5 × 1 + 2 × ½) ÷ 8 = <b>75%</b>。数字にすると、毎週の報告で進み具合が見えます。'],
      ['purple', 'AWS Artifact が証明するのは <b>AWS</b> 側です（責任共有）。銀行は自社のコントロールの証拠も必要です。'],
      ['amber', '未完了の項目に担当者と期日を付けて計画します。日本では稟議や日本語の文書に時間がかかるので、早めに始めます。'],
      ['gray', 'ルールは変わります。最新の FISC の基準、個人情報保護法と PPC のガイドライン、公共分野なら ISMAP を確認してください。このレッスンは一般的な教育用です。']
    ];
    var render = function (a, s) {
      var on = ['asec-jp-ctx', 'asec-jp-n'];
      if (s >= 1) { on.push('asec-jp-hd'); REQ.forEach(function (r, i) { on.push('asec-jp-r' + i); }); }
      if (s >= 5) on.push('asec-jp-m');
      if (s >= 7) on.push('asec-jp-plan');
      if (s >= 8) on.push('asec-jp-moral');
      K.paint(a, on);
      REQ.forEach(function (r, i) {
        var showC = s >= 3 || (s === 2 && i < 4);
        a.css('asec-jp-c' + i, 'opacity', showC ? '1' : '0');
        a.css('asec-jp-s' + i, 'opacity', s >= 4 ? '1' : '0');
        var id = 'asec-jp-r' + i;
        a.rm(id, 'glow dim'); tone(a, id, '');
        if (s === 6) { if (i === 7) { a.add(id, 'glow'); tone(a, id, 'purple'); } else a.add(id, 'dim'); }
        if (s === 7) { if (OPEN.indexOf(i) >= 0) { a.add(id, 'glow'); tone(a, id, ST[r[3]][1]); } else a.add(id, 'dim'); }
      });
      a.css('asec-jp-mb', 'width', s >= 5 ? (COV * 100) + '%' : '0');
      tone(a, 'asec-jp-n', NOTES[s][0]);
      a.text('asec-jp-nt', NOTES[s][1]);
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'pro', id: 'jp-compliance', title: '日本の銀行のセキュリティ', pillar: '日本市場', file: 'controls_jp.py',
      tag: '日本の金融機関の顧客は、<b>FISC</b> の基準、プライバシー法の <b>個人情報保護法</b>、自社の方針を持ち込みます。各要件を AWS のコントロールに結び付け、状況を追い、ギャップを計画します。',
      code: [
        '# Mapping client requirements to AWS controls (fictional bank, simplified)',
        'REQS = [  # source, requirement, control, status',
        '    ("Bank", "Data stays in Japan", "SCP: Tokyo + Osaka only", "done"),',
        '    ("FISC", "Encrypt stored data", "KMS customer managed keys", "done"),',
        '    ("FISC", "Tamper-proof logs", "Org trail + Object Lock", "done"),',
        '    ("FISC", "Privileged access", "Identity Center + MFA", "done"),',
        '    ("FISC", "Disaster backup site", "Backups copied to Osaka", "in progress"),',
        '    ("APPI", "Leak reporting ready", "Runbook with PPC report", "in progress"),',
        '    ("Bank", "Patch and scan", "Inspector + patch baseline", "gap"),',
        '    ("FISC", "Provider evidence", "AWS Artifact reports", "done"),',
        ']',
        'SCORE = {"done": 1.0, "in progress": 0.5, "gap": 0.0}',
        'coverage = sum(SCORE[r[3]] for r in REQS) / len(REQS)',
        'print(f"{coverage:.0%}")                       # 75%',
        'open_items = [r[1] for r in REQS if r[3] != "done"]',
        'print(len(open_items), open_items)             # 3 to plan',
        '# FISC, APPI and ISMAP change over time: check the official sources.'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: '<b>みどり銀行</b>（架空）が顧客データを扱う融資アプリを AWS 東京に移します。あなたはセキュリティの作業を率います。', run: go(0), wait: 3200 },
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9], say: '要件は <b>FISC</b> の基準、プライバシー法の <b>個人情報保護法</b>、銀行自身の方針から来ます。', run: go(1), wait: 3600 },
        { line: [2, 3, 4, 5], say: 'それぞれを <b>具体的なコントロール</b> に結び付けます。リージョンの SCP、KMS キー、ロックしたログアーカイブ、MFA 付きの Identity Center。', run: go(2), wait: 3600 },
        { line: [6, 7, 8, 9], say: '次に残り。大阪へのバックアップ、<b>PPC</b> への報告を含む漏えい時のランブック、Inspector のスキャン、AWS の監査レポート。', run: go(3), wait: 3600 },
        { line: [2, 6, 8], say: '状況は正直に付けます: <b>完了 5</b>、<b>対応中 2</b>、<b>未対応 1</b>。', run: go(4), wait: 3200 },
        { line: [11, 12, 13], say: 'カバー率は <b>75%</b>。ステアリング会議が毎週追える、分かりやすい数字です。', run: go(5), wait: 3200 },
        { line: [9], say: 'AWS Artifact がカバーするのは <b>AWS</b> の部分だけです。銀行は自社のコントロールの証拠を自分で用意します。', run: go(6), wait: 3400 },
        { line: [14, 15], say: '未完了の 3 件に担当者と期日を付けて計画します。承認と <b>日本語</b> の文書の時間も見込みます。', run: go(7), wait: 3600 },
        { line: [16], say: '要件 → コントロール → 証拠 → 状況。そして常に最新の公式ルールを確認します。', run: go(8), wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. Triage findings with a fixed budget ======================= */
  (function () {
    var K = ASEC.kit();
    var F = [
      ['F1', 'S3 バケット logs-old が公開', 'CRITICAL', true, 1],
      ['F2', 'ルートユーザーに MFA がない', 'CRITICAL', true, 1],
      ['F3', '踏み台で SSH が 0.0.0.0/0 に開放', 'HIGH', true, 1],
      ['F4', '40 台で IMDSv1 を許可', 'HIGH', false, 3],
      ['F5', 'CI のアクセスキーが 90 日超', 'HIGH', false, 2],
      ['F6', 'RDS スナップショットが未暗号化', 'MEDIUM', false, 3],
      ['F7', 'CloudTrail が全リージョンでない', 'HIGH', false, 1],
      ['F8', '大阪で GuardDuty がオフ', 'MEDIUM', false, 1]
    ];
    var WT = { CRITICAL: 9, HIGH: 7, MEDIUM: 4, LOW: 1 }, BUDGET = 7;
    var SCORE = F.map(function (f) { return WT[f[2]] * (f[3] ? 2 : 1); });
    var TOTAL = SCORE.reduce(function (t, x) { return t + x; }, 0);
    var ORDER = range(F.length).sort(function (i, j) { return SCORE[j] - SCORE[i] || F[i][4] - F[j][4] || i - j; });
    var used = 0, PICK = [], USED_AT = [];
    ORDER.forEach(function (i) { if (used + F[i][4] <= BUDGET) { used += F[i][4]; PICK.push(i); } USED_AT.push(used); });
    var GOT = PICK.reduce(function (t, i) { return t + SCORE[i]; }, 0);
    var SKIP = ORDER.filter(function (i) { return PICK.indexOf(i) < 0; });
    if (SCORE.join() !== '18,18,14,7,7,4,7,4' || TOTAL !== 79 || ORDER.join() !== '0,1,2,6,4,3,7,5' || PICK.length !== 6 || used !== 7 ||
      GOT !== 68 || Math.round(100 * GOT / TOTAL) !== 86 || SKIP.join() !== '3,5' || USED_AT.join() !== '1,2,3,4,6,6,7,7') throw new Error('findings-triage: data');
    var SEV = { CRITICAL: 'red', HIGH: 'amber', MEDIUM: 'blue' };
    var W = [28, 226, 76, 56, 46, 40];
    var cell = function (w, h, cls, id) { return '<span class="asec-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + h + '</span>'; };
    var html = '';
    html += K.it('asec-ft-hd', 16, 14, cell(W[0], 'ID') + cell(W[1], '検出結果') + cell(W[2], '重大度') + cell(W[3], '露出') + cell(W[4], 'スコア', 'r') + cell(W[5], '日数', 'r'), { w: 566, h: 22, cls: 'asec-row asec-head' });
    var RY = function (k) { return 40 + k * 33; };
    F.forEach(function (f, i) {
      html += K.it('asec-ft-r' + i, 16, RY(i), cell(W[0], f[0], 'm') + cell(W[1], f[1], 'g') + cell(W[2], '<span class="asec-tag ' + SEV[f[2]] + '">' + f[2] + '</span>') +
        cell(W[3], '<span id="asec-ft-x' + i + '">' + (f[3] ? 'あり' : '–') + '</span>', 'm') + cell(W[4], '<b id="asec-ft-s' + i + '">' + SCORE[i] + '</b>', 'm r') + cell(W[5], String(f[4]), 'm r'),
        { w: 566, h: 29, cls: 'asec-row' });
    });
    html += K.it('asec-ft-b', 596, 40, '<span class="asec-h">スプリントの予算</span><span class="asec-big" id="asec-ft-bt"></span><span class="asec-bar" style="margin-top:6px"><i id="asec-ft-bb"></i></span>', { w: 188, cls: 'asec-box blue' });
    html += K.it('asec-ft-res', 596, 128, '<span class="asec-h">今回のスプリント</span><b>8 件中 6 件</b> を修正<br>リスクの <b>86%</b> を解消（79 中 68）', { w: 188, cls: 'asec-box green' });
    html += K.it('asec-ft-def', 596, 214, '<span class="asec-h">リスク登録簿</span>F4、F6 を先送り。それぞれに担当者、期日、理由', { w: 188, cls: 'asec-box amber' });
    html += K.it('asec-ft-n', 16, 316, '<span id="asec-ft-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-ft-moral', '本当のリスクで順位を付け、収まるものを直し、待つものとその理由を書き残す');
    var NOTES = [
      ['gray', 'Security Hub が PaperKite の検出結果を 8 件挙げています。今回のスプリントでチームが使えるのは <b>7 人日</b> で、全部には足りません。'],
      ['amber', '重大度だけでは判断を誤ります。<b>インターネットから届くか</b> も問います。この中では 3 件が届きます。'],
      ['blue', 'スコア = 重大度の重み（critical 9、high 7、medium 4）× 露出していれば 2。公開バケットは <b>18</b>、内部の medium の問題は <b>4</b> です。'],
      ['blue', 'スコア順に、同点なら工数の少ない順に並べます。手早く直せる危険なものが上に来ます。'],
      ['green', '上から予算を埋めます。F1、F2、F3、F7 は 1 日ずつ、F5 は 2 日。<b>7 日中 6 日</b> を使いました。'],
      ['amber', 'F4 は 3 日必要で収まらないので飛ばします。F8 は 1 日でちょうど収まります。F6 も待ちます。'],
      ['green', '結果: <b>8 件中 6 件</b> を修正し、リスクスコア全体の <b>86%</b> を 1 回のスプリントで解消しました。'],
      ['amber', '先送りは忘れることではありません。F4 と F6 は担当者、目標期日、理由を付けて <b>リスク登録簿</b> に載せ、顧客と合意します。'],
      ['green', '1 ページで報告します。直したもの、待つもの、その理由。顧客は、全部直すという約束より、明確な計画を信頼します。']
    ];
    var render = function (a, s) {
      var on = ['asec-ft-hd', 'asec-ft-n'];
      F.forEach(function (f, i) { on.push('asec-ft-r' + i); });
      if (s >= 4) on.push('asec-ft-b');
      if (s >= 6) on.push('asec-ft-res');
      if (s >= 7) on.push('asec-ft-def');
      if (s >= 8) on.push('asec-ft-moral');
      K.paint(a, on);
      var k = s >= 5 ? F.length : s >= 4 ? 5 : 0;      /* how many ranked rows have been decided */
      F.forEach(function (f, i) {
        var id = 'asec-ft-r' + i, rank = ORDER.indexOf(i);
        a.move(id, 16, RY(s >= 3 ? rank : i));
        a.css('asec-ft-x' + i, 'opacity', s >= 1 ? '1' : '0');
        a.css('asec-ft-s' + i, 'opacity', s >= 2 ? '1' : '0');
        a.rm(id, 'glow dim'); tone(a, id, '');
        if (s === 1 && f[3]) { a.add(id, 'glow'); tone(a, id, 'amber'); }
        if (rank < k) {
          if (PICK.indexOf(i) >= 0) tone(a, id, 'green');
          else { tone(a, id, 'red'); a.add(id, 'dim'); }
        }
        if (s === 7 && SKIP.indexOf(i) >= 0) { a.rm(id, 'dim'); a.add(id, 'glow'); tone(a, id, 'amber'); }
      });
      var u = k ? USED_AT[k - 1] : 0;
      a.text('asec-ft-bt', u + ' / ' + BUDGET + ' 日');
      a.css('asec-ft-bb', 'width', (100 * u / BUDGET) + '%');
      tone(a, 'asec-ft-n', NOTES[s][0]);
      a.text('asec-ft-nt', NOTES[s][1]);
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'pro', id: 'findings-triage', title: 'トリアージ: 限られた予算で検出結果を直す', pillar: 'リスク', file: 'triage.py',
      tag: '検出結果は常に時間より多くあります。それぞれを <b>重大度 × 露出</b> で採点し、スプリントを上から埋め、待つものは <b>リスク登録簿</b> に記録します。',
      code: [
        '# Triage security findings with a fixed budget (fictional, PaperKite)',
        'FINDINGS = [  # id, severity, internet-exposed, effort in days',
        '    ("F1", "CRITICAL", True, 1), ("F2", "CRITICAL", True, 1),',
        '    ("F3", "HIGH", True, 1),     ("F4", "HIGH", False, 3),',
        '    ("F5", "HIGH", False, 2),    ("F6", "MEDIUM", False, 3),',
        '    ("F7", "HIGH", False, 1),    ("F8", "MEDIUM", False, 1),',
        ']',
        'WEIGHT = {"CRITICAL": 9, "HIGH": 7, "MEDIUM": 4, "LOW": 1}',
        'def score(f):',
        '    return WEIGHT[f[1]] * (2 if f[2] else 1)',
        'ranked = sorted(FINDINGS, key=lambda f: (-score(f), f[3]))',
        'BUDGET, used, fixed = 7, 0, []',
        'for f in ranked:',
        '    if used + f[3] <= BUDGET:',
        '        used += f[3]',
        '        fixed.append(f[0])',
        'total = sum(score(f) for f in FINDINGS)              # 79',
        'got = sum(score(f) for f in FINDINGS if f[0] in fixed)  # 68',
        'print(fixed, used, round(100 * got / total))         # 6 ids, 7, 86',
        'print([f[0] for f in FINDINGS if f[0] not in fixed])  # [\'F4\', \'F6\']'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3, 4, 5, 6], say: '検出結果 8 件、<b>7 人日</b>。今回のスプリントで全部は直せないので、うまく選ぶ必要があります。', run: go(0), wait: 3200 },
        { line: [2, 3], say: '重大度の次に問うのは、<b>インターネットに露出しているか</b>。3 件がそうです。', run: go(1), wait: 3200 },
        { line: [7, 8, 9], say: 'スコア = 重大度の重み × 露出していれば 2。公開バケットと MFA なしのルートは <b>18</b> です。', run: go(2), wait: 3400 },
        { line: [10], say: 'スコア順、次に工数順に並べます。手早く直せる危険なものが上に来ます。', run: go(3), wait: 3000 },
        { line: [11, 12, 13, 14, 15], say: '上から予算を埋めます。5 件の修正で <b>7 日中 6 日</b>。', run: go(4), wait: 3200 },
        { line: [12, 13], say: 'F4 は 3 日必要で収まりません。F8 は 1 日でスプリントがちょうど埋まります。F6 は待ちです。', run: go(5), wait: 3400 },
        { line: [16, 17, 18], say: '<b>8 件中 6 件</b> を修正し、リスクスコア全体の <b>86%</b> が 1 回のスプリントで消えました。', run: go(6), wait: 3200 },
        { line: [19], say: 'F4 と F6 は、担当者、期日、顧客が合意した理由を付けて <b>リスク登録簿</b> に載せます。', run: go(7), wait: 3400 },
        { line: [0], say: '本当のリスクで順位を付け、収まるものを直し、待つものは隠さない。', run: go(8), wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'key-leak-incident': {
      facts: [['封じ込め', 'まずそれ以上の被害を止める: 認証情報の無効化、アクセスの拒否、リソースの隔離'],
        ['根絶', '攻撃者が作ったものをすべて取り除く: ユーザー、キー、ロール、関数、インスタンス'],
        ['居座り（永続化）', '攻撃者が作る戻り道。新しい IAM ユーザーやアクセスキーなど'],
        ['MTTD / MTTR', '検知までの平均時間 / 対応（または復旧）までの平均時間。インシデントのたびに記録する'],
        ['非難しない振り返り', '人ではなく、仕組みとプロセスを直すインシデント後の振り返り']],
      pitfalls: ['漏れたキーをすぐ削除して手がかりを失うこと。無効化して調査のために残します。',
        '漏れたキーで止まり、攻撃者が作った裏口のユーザーやロールを見逃すこと。',
        'git の履歴を書き換えて、シークレットは安全だと思うこと。コピーされたと考え、ローテーションします。'],
      uses: ['オンコールが午前 3 時でも従える、1 ページの「認証情報の露出」ランブック。',
        'チームがサンドボックスのアカウントでランブックを練習するゲームデー。'],
      interview: [{ q: '公開リポジトリにアクセスキーが見つかりました。最初の 3 つの行動は？', a: 'キーを無効化し（証拠として残す）、全拒否のポリシーを付けて有効なセッションを失効させ、アクセスキー ID で CloudTrail を検索して、新しいユーザー、キー、ロールを含め、したことをすべて見つけます。' },
        { q: 'なぜキーをすぐ削除しないのですか？', a: '無効化でも利用は同じように止まります。そのうえキー ID がユーザーと結び付いたまま調査に使え、違うキーだった場合は元に戻せます。' }]
    },
    'jp-compliance': {
      facts: [['FISC', '公益財団法人 金融情報システムセンター。日本の金融機関で広く使われるセキュリティの基準を公表している'],
        ['APPI', '個人情報の保護に関する法律。一定のデータ漏えいは PPC への報告が必要（最新のルールを確認）'],
        ['PPC', '個人情報保護委員会。日本のプライバシーの規制当局'],
        ['ISMAP', '公共分野で使うクラウドサービスのための、政府のセキュリティ評価制度'],
        ['日本のリージョン', '東京（ap-northeast-1）と大阪（ap-northeast-3）']],
      pitfalls: ['「クラウド事業者が認証を受けている」ことを、自社のシステムが要件を満たす証拠として扱うこと。',
        '要件を大まかに訳すこと。各コントロールの正確な文言は、顧客と日本語で合意します。',
        '監査までギャップを隠すこと。計画と一緒に早めに見せると信頼が生まれます。'],
      uses: ['日本の銀行、保険会社、公共分野の顧客向けの、要件とコントロールの対応表。',
        'カバー率、未完了の項目、担当者、期日を示す毎週のステアリング報告。'],
      interview: [{ q: '日本の銀行から、AWS の設計がセキュリティ要件をどう満たすか聞かれました。どう答えますか？', a: '対応表で答えます。各要件、その出典（FISC の基準、個人情報保護法、社内方針）、それを満たす AWS のコントロール、証拠、状況です。AWS の監査レポートは事業者側をカバーし、自社のコントロールの証拠は私たちが用意します。' },
        { q: 'AWS で個人データを日本国内に置くには？', a: '東京と大阪で動かし、ほかのリージョンは SCP で拒否し、レプリケーションやバックアップなどリージョンをまたぐ機能を確認し、その判断を顧客向けに文書にします。' }]
    },
    'findings-triage': {
      facts: [['Security Hub', 'AWS のサービスから検出結果を集め、CIS や AWS 基礎セキュリティのベストプラクティスなどの基準で確認する'],
        ['重大度', '検出結果が一般にどれほど悪いか。あなたの環境でのリスクとは同じではない'],
        ['露出', '攻撃者が届くかどうか。たとえばインターネットから'],
        ['リスク登録簿', '受け入れた、または先送りしたリスクの一覧。それぞれに担当者、期日、理由'],
        ['クイックウィン', '修正が小さい高リスクの検出結果。これを先にやる']],
      pitfalls: ['本当のリスクではなく、ツールが並べた順に検出結果を直すこと。',
        '収まらない検出結果を黙って飛ばすこと。先送りしたリスクには担当者と顧客の判断が必要です。',
        '直す代わりに検出結果を抑制して、完璧なスコアを追うこと。'],
      uses: ['限られたエンジニアでのセキュリティバックログのスプリント計画。',
        '新しい顧客への最初の週の報告: 上位のリスク、クイックウィン、30/60/90 日の計画。'],
      interview: [{ q: '検出結果が 200 件、期間は 1 週間。どこから始めますか？', a: '重大度と露出で順位を付け、インターネットに面した critical の問題と、MFA なしのルートのような ID の問題から始めます。クイックウィンを先に直し、残りは担当者と期日を付けてリスク登録簿に載せます。' },
        { q: 'なぜ重大度に露出を掛けるのですか？', a: '攻撃者が届かない critical の問題は、インターネットに開いた high の問題より緊急ではありません。露出が一般的な重大度を、あなたの環境のリスクに変えます。' }]
    }
  });
})();
