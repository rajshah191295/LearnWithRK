/* OWASP Top 10 Hands-on track: Real-world lessons (level 'pro').
 * Triage a vulnerability assessment report · respond to a live SQL-injection incident · build security into delivery.
 * Uses the helpers in core.js (window.OWT). Every class and id starts with owt- (CSS: core.css, realworld.css).
 * People, companies, findings and figures are fictional examples. Legal notes are general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, OWT = window.OWT;
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;
  var S = [];
  var SEV_TN = { critical: 'red', high: 'amber', medium: 'blue', low: 'gray' };
  var RANK = { critical: 0, high: 1, medium: 2, low: 3 };

  /* ======================= 13. Triage an assessment report ======================= */
  /* id, title, OWASP, severity, plan bucket */
  var PT = [
    ['F6', 'エラーページにスタックトレース', 'A05', 'medium'],
    ['F2', '注文履歴 API：他人の注文が見える', 'A01', 'high'],
    ['F8', 'SameSite のないセッション Cookie', 'A07', 'low'],
    ['F1', '商品検索の SQL インジェクション', 'A03', 'critical'],
    ['F5', 'CSP と HSTS のヘッダーなし', 'A05', 'medium'],
    ['F3', '商品レビューの格納型 XSS', 'A03', 'high'],
    ['F7', '古い JS ライブラリ、悪用経路なし', 'A06', 'medium'],
    ['F4', '管理画面がインターネットに公開、MFA なし', 'A07', 'high']
  ];
  var PLAN = { critical: 0, high: 0, medium: 1, low: 2 };
  var PT_SORT = PT.map(function (f, i) { return i; }).sort(function (x, y) { return RANK[PT[x][3]] - RANK[PT[y][3]] || (PT[x][0] < PT[y][0] ? -1 : 1); });
  var PT_POS = []; PT_SORT.forEach(function (orig, p) { PT_POS[orig] = p; });
  var PT_N = [0, 0, 0]; PT.forEach(function (f) { PT_N[PLAN[f[3]]]++; });
  if (PT.length !== 8 || PT_N.join() !== '4,3,1' || PT[PT_SORT[0]][0] !== 'F1') throw new Error('pentest-triage: data');
  var ptRows = PT.map(function (f, i) { return 'owt-pt-r' + i; });
  var PT_BUCKET = ['リリース前', 'スプリント 1', 'バックログ'];

  var pt = {
    level: 'pro', id: 'pentest-triage', title: '脆弱性診断の結果をトリアージする', pillar: '実務', file: 'triage.py',
    tag: 'リリースの 10 日前、顧客の診断報告書に 8 件の指摘があります。<b>深刻度と文脈</b>で順位を付け、修正を計画し、パターンを直し、再診断を受けましょう。',
    code: [
      'FINDINGS = [  # id, title, OWASP, severity',
      '    ("F1", "SQL injection in product search", "A03", "critical"),',
      '    ("F2", "order-history API shows others", "A01", "high"),',
      '    ("F3", "stored XSS in product reviews", "A03", "high"),',
      '    ("F4", "admin panel online, no MFA", "A07", "high"),',
      '    ("F5", "no CSP or HSTS headers", "A05", "medium"),',
      '    ("F6", "stack traces on error pages", "A05", "medium"),',
      '    ("F7", "old JS library, no exploit path", "A06", "medium"),',
      '    ("F8", "cookie without SameSite", "A07", "low"),',
      ']',
      'RANK = {"critical": 0, "high": 1, "medium": 2, "low": 3}',
      'PLAN = {"critical": "before go-live", "high": "before go-live",',
      '        "medium": "sprint 1", "low": "backlog"}',
      'for f in sorted(FINDINGS, key=lambda f: RANK[f[3]]):',
      '    print(f[0], f[3], "->", PLAN[f[3]])',
      '# 4 before go-live, 3 in sprint 1, 1 in backlog'
    ].join('\n'),
    html:
      I('owt-pt-tl', 20, 4, 'Hikari Mart の EC サイト · 診断報告書 · 指摘 8 件', { cls: 'label hidden' }) +
      PT.map(function (f, i) {
        return row('owt-pt-r' + i, 20, 26 + i * 36, 480, '<span class="owt-tag">' + f[0] + '</span><span class="owt-l">' + f[1] + '</span>' +
          '<span class="owt-v" id="owt-pt-s' + i + '">' + f[2] + '</span>', 'gray', 30);
      }).join('') +
      box('owt-pt-sum', 520, 26, 260, '修正計画',
        '<div class="field"><i>リリース前</i><b id="owt-pt-n0">–</b></div><div class="field"><i>スプリント 1</i><b id="owt-pt-n1">–</b></div><div class="field"><i>バックログ（期日付き）</i><b id="owt-pt-n2">–</b></div>', 'gray') +
      note('owt-pt-sev', 520, 26, 260, '<b>深刻度</b> = 影響 × 可能性。報告書では共通の尺度として CVSS スコアがよく使われます。出発点であって、最終的な順番ではありません。', 'blue') +
      note('owt-pt-ctx', 520, 170, 260, '<b>文脈</b>で優先度は変わります：F4 は MFA が「ないだけ」でも、管理画面はすべての注文を操作でき、インターネットに公開されています。F7 にはユーザー入力からの経路がありません。', 'amber') +
      note('owt-pt-waf', 520, 170, 260, 'F1 の修正が出るまで、検索エンドポイントへの <b>WAF ルール</b>が応急処置（「仮想パッチ」）になります。稼げるのは数日で、安全ではありません。', 'purple') +
      note('owt-pt-pat', 520, 170, 260, '指摘だけでなく<b>パターン</b>を直します：コード検索で連結クエリがさらに <b>3 つ</b>見つかりました。今後は SAST のルールが新しいものを止めます。', 'green') +
      note('owt-pt-re', 520, 170, 260, '診断者が<b>再診断</b>し、リリース前の 4 件すべての修正を確認。顧客は残りの期日付きの計画とともに承認します。', 'green') +
      moral('owt-pt-moral', '深刻度と文脈で順位を付け、パターンを直し、再診断で証明する'),
    steps: []
  };
  pt.steps = OWT.steps(pt, {
    spec: [[0, 9, ['owt-pt-tl'].concat(ptRows)], [1, 4, 'owt-pt-sev'], [3, 4, 'owt-pt-ctx'], [4, 9, 'owt-pt-sum'], [5, 6, 'owt-pt-waf'], [6, 7, 'owt-pt-pat'], [7, 9, 'owt-pt-re'], [8, 9, 'owt-pt-moral']],
    lines: function (match) {
      return [match('FINDINGS = ['), match('"critical"),', '"low"),'), match('RANK = ', 'for f in sorted'), match('"admin panel online', '"old JS library'),
        match('PLAN = {', '"medium": "sprint 1"', 'print(f[0]', '# 4 before'), match('"SQL injection in product'), match('"SQL injection in product', '"stored XSS'),
        match('# 4 before'), match('for f in sorted')];
    },
    says: [
      'ツバメシステムズは、架空の小売企業 <b>Hikari Mart</b> の EC サイトを構築しています。日本ではよくあるように、顧客はリリース前に第三者の<b>脆弱性診断</b>を発注しました。報告書には 8 件の指摘があります。',
      'まず 1 件ずつ読み、<b>深刻度</b>を確認します：悪用されたらどれほど悪いか、どれほど起こりやすいか。ここでは critical 1、high 3、medium 3、low 1。',
      '深刻度で並べます。公開の商品検索の SQL インジェクション <b>F1</b> が先頭です：誰でも顧客データベースを読めてしまいます。',
      '次に<b>文脈</b>を当てはめます。MFA のない管理画面はすべての注文を操作でき、インターネットに面しているので high のまま。古いライブラリはユーザー入力から届かないので medium のままです。',
      '顧客と計画を合意します：リリース前に <b>4</b> 件、リリース後の最初のスプリントで <b>3</b> 件、期日付きのバックログに <b>1</b> 件。すべての項目に担当者を付けます。',
      'F1 の修正を作りテストしている間、<b>WAF ルール</b>が検索エンドポイントへの攻撃を止めます。応急処置であり、コードの修正はリリース前に必ず出します。',
      '<b>パターン</b>を直します：F1 も F3 もインジェクションです。検索で連結クエリがさらに 3 つ見つかり、今後はプルリクエストで静的解析のルールが新しいものを止めます。',
      '診断者が<b>再診断</b>し、リリース前の 4 件すべての修正を確認します。顧客は日本語と英語の短い報告書を受け取り、承認します。',
      '報告書は判決ではなく、やることリストです。深刻度と文脈で順位を付け、根本原因を直し、再診断で結果を証明しましょう。'
    ],
    state: function (a, k) {
      PT.forEach(function (f, i) {
        var p = k >= 2 ? PT_POS[i] : i;
        a.move('owt-pt-r' + i, 20, 26 + p * 36);
        tone(a, 'owt-pt-r' + i, k >= 7 && PLAN[f[3]] === 0 ? 'green' : k >= 1 ? SEV_TN[f[3]] : 'gray');
        a.text('owt-pt-s' + i, k >= 4 ? (k >= 7 && PLAN[f[3]] === 0 ? '修正済み' : PT_BUCKET[PLAN[f[3]]]) : k >= 1 ? f[3] : f[2]);
      });
      a.text('owt-pt-n0', k >= 7 ? '4 · 修正済み' : String(PT_N[0]));
      a.text('owt-pt-n1', String(PT_N[1]));
      a.text('owt-pt-n2', String(PT_N[2]));
      tone(a, 'owt-pt-sum', k >= 7 ? 'green' : 'blue');
    }
  });
  S.push(pt);

  /* ======================= 14. Incident response ======================= */
  var IR_REQ = [['02:04', 1200], ['02:06', 800], ['02:07', 0], ['02:09', 450]];
  var IR_EXP = IR_REQ.reduce(function (s, r) { return s + r[1]; }, 0);
  var IR_TL = [['02:10', 'アラート'], ['02:25', 'インシデント宣言'], ['02:40', 'エンドポイント停止'], ['05:30', '修正をデプロイ'], ['2 日目', '速報'], ['30 日目', '確報']];
  if (IR_EXP !== 2450 || IR_TL.length !== 6) throw new Error('incident-response: data');
  var irDots = IR_TL.map(function (t, i) { return 'owt-ir-d' + i; });
  var IR_AT = [0, 1, 2, 4, 5, 5, 6, 6, 6];      /* how many timeline points are lit at step k */

  var ir = {
    level: 'pro', id: 'incident-response', title: 'インジェクションのインシデントに対応する', pillar: '実務', file: 'incident.py',
    tag: '02:10、クモトラベルの予約検索でアラートが鳴ります。検知、封じ込め、範囲の確定、修正、通知、学びを、この順に<b>ログの事実</b>に基づいて進めます。',
    code: [
      'SUSPECT = [  # time, payload seen in the log, rows returned',
      '    ("02:04", "UNION SELECT name, email, phone ...", 1200),',
      '    ("02:06", "UNION SELECT name, email, phone ...", 800),',
      '    ("02:07", "UNION SELECT card_no ...", 0),   # no such column',
      '    ("02:09", "UNION SELECT name, email, phone ...", 450),',
      ']',
      'exposed = sum(rows for _, _, rows in SUSPECT)',
      'print(exposed)        # 2450 records possibly exposed',
      '',
      'TIMELINE = ["02:10 alert", "02:25 incident declared",',
      '            "02:40 endpoint off", "05:30 fix deployed",',
      '            "day 2 first report", "day 30 final report"]',
      '# then: blameless review, actions with owners and dates'
    ].join('\n'),
    html:
      I('owt-ir-ln', 70, 76, '', { w: 660, h: 3, cls: 'owt-irline hidden' }) +
      IR_TL.map(function (t, i) {
        return I('owt-ir-d' + i, 10 + i * 132, 44, '<b>' + t[0] + '</b><i></i><span>' + t[1] + '</span>', { w: 120, cls: 'owt-irdot hidden' });
      }).join('') +
      box('owt-ir-al', 20, 120, 360, 'アラート · 予約検索', '<span class="owt-small">1 リクエストあたりの返却行数：普段は 20 未満。今は <b>1,200</b> と <b>800</b>。ペイロードに <span class="owt-mono">UNION SELECT</span> を含む。</span>', 'red') +
      box('owt-ir-ic', 400, 120, 380, 'インシデント宣言', '<span class="owt-line">インシデントリード：佐藤（当番）</span><span class="owt-line">チャットは 1 つ、タイムラインも 1 つ、すべてを記録</span>', 'amber') +
      box('owt-ir-ct', 400, 120, 380, 'まず封じ込め', '<span class="owt-line">検索エンドポイントを停止（メンテナンス画面）</span><span class="owt-line">データベースのパスワードを変更、ログを保全</span>', 'amber') +
      I('owt-ir-sc', 20, 120, '<span class="owt-k">ログから範囲を確定</span>' + IR_REQ.map(function (r, i) {
        return '<div class="field"><i>' + r[0] + '</i><b>' + OWT.comma(r[1]) + ' 行</b></div>';
      }).join('') + '<div class="field"><i>漏えいの可能性</i><b>2,450 件</b></div>', { w: 360, cls: 'owt-box red hidden' }) +
      note('owt-ir-card', 400, 120, 380, '漏れたのは氏名、メール、電話番号です。カード番号は漏れて<b>いません</b>：決済は決済代行会社を通しているので、02:07 の試みは何も見つけられませんでした。', 'blue') +
      box('owt-ir-fix', 400, 120, 380, '修正と確認', '<span class="owt-line">クエリをプレースホルダーで書き直し、同じパターンも検索</span><span class="owt-line">ステージングで攻撃リクエストを再現：0 行</span><span class="owt-line">05:30 にエンドポイントを再開</span>', 'green') +
      note('owt-ir-law', 20, 270, 760, '日本（2026 年時点、一般的な学習用の情報であり法的助言ではありません）：個人情報保護法のもと、攻撃による漏えいは<b>個人情報保護委員会</b>に報告が必要です。速やかな速報のあと、不正な行為による漏えいでは <b>60 日以内</b>（それ以外は 30 日以内）に確報を出し、本人にも通知しなければなりません。個人情報保護委員会の公式ガイダンスと弁護士に確認してください。', 'purple') +
      note('owt-ir-com', 20, 120, 360, '顧客には分かりやすく、早く伝えます：何が起きたか、どのデータか、何をしたか、何をすべきか（フィッシングメールに注意）、どこに問い合わせるか。コールセンターには FAQ を用意します。', 'blue') +
      I('owt-ir-pm', 400, 120, '<span class="owt-k">ブレームレスなレビュー · 対策</span><span class="owt-line">根本原因：2019 年のモジュールの連結クエリ</span>' +
        '<span class="owt-line">文字列で組み立てた SQL の SAST ルール · 担当 伊藤 · 2 週間</span><span class="owt-line">返却行数のアラートを維持・調整 · 担当 佐藤</span><span class="owt-line">古いモジュールの年次診断 · 担当 森</span>', { w: 380, cls: 'owt-box green hidden' }) +
      moral('owt-ir-moral', 'まず封じ込め、証拠で範囲を確定し、根本原因を直し、誠実に通知する'),
    steps: []
  };
  ir.steps = OWT.steps(ir, {
    spec: [[0, 9, ['owt-ir-ln'].concat(irDots)], [0, 3, 'owt-ir-al'], [1, 2, 'owt-ir-ic'], [2, 3, 'owt-ir-ct'], [3, 4, 'owt-ir-sc owt-ir-card'], [4, 5, 'owt-ir-sc owt-ir-fix'],
      [5, 7, 'owt-ir-law'], [6, 7, 'owt-ir-com'], [5, 6, 'owt-ir-fix'], [6, 9, 'owt-ir-pm'], [7, 9, 'owt-ir-com'], [8, 9, 'owt-ir-moral']],
    lines: function (match) {
      return [match('"02:04"', '"02:06"'), match('"02:25 incident'), match('"02:40 endpoint'), match('exposed = sum', 'print(exposed)', 'card_no'),
        match('"05:30 fix'), match('"day 2 first', '"day 30'), match('"day 2 first'), match('# then: blameless'), match('# then: blameless')];
    },
    waits: [3800, 3800, 3800, 4200, 3800, 5200, 4200, 4200, 3800],
    says: [
      '土曜日の 02:10。架空の<b>クモトラベル</b>でアラートが鳴ります：予約検索が 1 リクエストあたり数件ではなく <b>1,200 行</b>を返しており、ログには UNION SELECT が見えます。',
      '当番のエンジニアが本物だと確認し、<b>インシデントを宣言</b>します。最初の 1 分から、リードは 1 人、チャンネルは 1 つ、記録したタイムラインも 1 つ。',
      '<b>まず封じ込め</b>：検索エンドポイントを止め、アプリが使うデータベースのパスワードを変更し、ログがローテーションで消える前にコピーします。',
      '<b>証拠で範囲を確定</b>：4 つの悪意あるリクエストが 1,200 + 800 + 0 + 450 = <b>2,450</b> 件の顧客レコード（氏名、メール、電話番号）を返しました。カード情報はここには保存されていませんでした。',
      '根本原因をプレースホルダーで直し、同じパターンを探し、ステージングで攻撃を再現します：0 行。エンドポイントは <b>05:30</b> に再開します。',
      '日本では、攻撃による漏えいは<b>個人情報保護委員会</b>に報告し、本人に通知しなければなりません。公式の期限に従い、法的な助言を受けましょう。',
      '顧客には明確に、早く伝えます：何が起きたか、どのデータか、何をしたか、そして自分の情報を使ったフィッシングメールなど、何に注意すべきか。',
      '<b>ブレームレスなレビュー</b>では、誰を責めるかではなく、なぜ仕組みがそれを許したかを問います。各対策には担当者と期日があります。',
      '良いログのおかげで数分で見つかりました。封じ込め、事実で範囲を確定し、原因を直し、誠実に通知し、すべての対策を完了させましょう。'
    ],
    state: function (a, k) {
      IR_TL.forEach(function (t, i) { tone(a, 'owt-ir-d' + i, i < IR_AT[k] ? (i === 0 ? 'red' : i < 3 ? 'amber' : i === 3 ? 'green' : 'purple') : 'gray'); });
      a.css('owt-ir-ln', '--p', Math.round(100 * Math.max(0, IR_AT[k] - 1) / 5) + '%');
      if (k === 0) a.flash('owt-ir-al', 'shake');
    }
  });
  S.push(ir);

  /* ======================= 15. Security in the delivery pipeline ======================= */
  var SP_ST = [
    ['コミット', []], ['シークレットスキャン', ['critical']], ['SAST', ['high', 'medium', 'medium', 'medium', 'medium', 'medium']],
    ['依存関係スキャン', ['critical', 'low', 'low']], ['テスト', []], ['DAST · ステージング', ['high', 'medium']], ['リリース', []]
  ];
  var SP_TOT = 0, SP_BLK = 0;
  SP_ST.forEach(function (s) { SP_TOT += s[1].length; s[1].forEach(function (v) { if (v === 'critical' || v === 'high') SP_BLK++; }); });
  if (SP_TOT !== 12 || SP_BLK !== 4) throw new Error('secure-pipeline: data');
  var spSt = SP_ST.map(function (s, i) { return 'owt-sp-s' + i; });
  var SP_AT = [-1, 6, 1, 2, 3, 5, 6, 6, 6];      /* the stage lit (latest) at step k */

  var sp = {
    level: 'pro', id: 'secure-pipeline', title: 'デリバリーに組み込んだセキュリティ', pillar: '実務', file: 'release_gate.py',
    tag: 'リリースの 2 週間前に 12 件の問題が見つかれば遅延です。<b>プルリクエストやビルド</b>ごとに見つければ、小さな修正で済みます。チェックは自動化し、人は設計とレビューに充てましょう。',
    code: [
      'FINDINGS = {  # stage: severities found in this release',
      '    "secrets": ["critical"],',
      '    "sast": ["high"] + ["medium"] * 5,',
      '    "deps": ["critical", "low", "low"],',
      '    "dast": ["high", "medium"],',
      '}',
      'BLOCK = {"critical", "high"}',
      'blocking = [(s, v) for s, vs in FINDINGS.items() for v in vs if v in BLOCK]',
      'total = sum(len(vs) for vs in FINDINGS.values())',
      'print(len(blocking), "block the release,", total - len(blocking), "become tickets")',
      '# 4 block the release, 8 become tickets'
    ].join('\n'),
    html:
      SP_ST.map(function (s, i) {
        return I('owt-sp-s' + i, 20 + i * 110, 40, '<b>' + s[0] + '</b><span id="owt-sp-c' + i + '">' + (s[1].length ? s[1].length + ' 件検出' : '·') + '</span>', { w: 100, h: 58, cls: 'owt-spst hidden' });
      }).join('') +
      note('owt-sp-old', 20, 120, 760, '以前：ビルド、テスト、リリース候補、そして最後に 1 回の診断。<b>12</b> 件の指摘すべてが最後の 2 週間に届き、リリースが延期になります。', 'red') +
      box('owt-sp-sec', 20, 120, 370, 'シークレットスキャン · コミット', '<span class="owt-small">API キーがコミットされました。ブロック。キーをローテーションします：履歴から消すだけでは不十分で、すでにコピーされているかもしれません。</span>', 'red') +
      box('owt-sp-sast', 20, 120, 370, 'SAST · プルリクエスト', '<span class="owt-small">high 1 件（+ で組み立てた SQL）、medium 5 件。開発者がまだコードを覚えているうちにレビューコメントとして表示。</span>', 'amber') +
      box('owt-sp-dep', 410, 120, 370, '依存関係スキャン · ビルド', '<span class="owt-small">critical 1 件：imgtool を更新。low 2 件：修正版なし、追跡。</span>', 'amber') +
      box('owt-sp-dast', 410, 120, 370, 'DAST · ステージング', '<span class="owt-small">high 1 件：認証チェックのない API ルート。medium 1 件：ヘッダーの欠如。動いているアプリをスキャンして発見。</span>', 'amber') +
      I('owt-sp-gate', 20, 240, '<span class="owt-k">リリースゲート</span><div class="field"><i>critical + high：ブロック</i><b>4</b></div><div class="field"><i>medium + low：期日付きチケット</i><b>8</b></div>', { w: 370, cls: 'owt-box green hidden' }) +
      I('owt-sp-ppl', 410, 240, '<span class="owt-k">ツールにできないこと</span><span class="owt-line">設計時に機能ごとの脅威モデル</span><span class="owt-line">Top 10 に基づくレビューのチェックリスト</span><span class="owt-line">各チームにセキュリティチャンピオン</span><span class="owt-line">リリース前の第三者による脆弱性診断</span>', { w: 370, cls: 'owt-box blue hidden' }) +
      moral('owt-sp-moral', '各段階でチェックを自動化し、重要なものだけをブロックし、設計には人を充てる'),
    steps: []
  };
  sp.steps = OWT.steps(sp, {
    spec: [[0, 9, spSt], [0, 1, 'owt-sp-old'], [1, 2, 'owt-sp-sec'], [2, 3, 'owt-sp-sast'], [3, 4, 'owt-sp-sast owt-sp-dep'], [4, 5, 'owt-sp-sast owt-sp-dast'],
      [5, 9, 'owt-sp-gate'], [7, 9, 'owt-sp-ppl'], [8, 9, 'owt-sp-moral']],
    lines: function (match) {
      return [match('FINDINGS = {'), match('"secrets"'), match('"sast"'), match('"deps"'), match('"dast"'), match('BLOCK = ', 'blocking = ', 'print(len(blocking)', '# 4 block'),
        match('# 4 block'), match('FINDINGS = {'), match('BLOCK = ')];
    },
    waits: [4200, 3800, 3800, 3800, 3800, 4200, 3800, 4600, 3800],
    says: [
      'ツバメシステムズの以前のやり方：すべて作ってから、最後に 1 回のセキュリティ診断。リリースの 2 週間前に <b>12</b> 件の指摘が届き、日程が延びます。',
      'シフトレフトします。コミットのたびに<b>シークレットスキャン</b>がコード内の API キーを見つけます。プッシュはブロックされ、キーはローテーションされます。',
      'プルリクエストのたびに<b>静的解析</b>（SAST）がコードを読みます：high 1 件（+ で組み立てた SQL 文字列）と medium 5 件。コードが新しいうちなら修正は数分です。',
      'ビルドのたびに<b>依存関係スキャン</b>がコンポーネントを勧告と照合します：critical の更新 1 件、修正版のない low 2 件。',
      'ステージングでは<b>動的スキャン</b>（DAST）が動いているアプリを攻撃します：認証チェックのない API ルート（high）とヘッダーの欠如（medium）。',
      '明確な<b>ゲートのルール</b>を 1 つ：critical と high はリリースを止め（<b>4</b> 件）、medium と low は期日付きのチケットに（<b>8</b> 件）。個別に議論する必要はありません。',
      '問題が早く小さいうちに見つかるので、リリースは予定どおり出ます。同じ 12 件でも、数週間ではなく数時間で済みます。',
      'ツールは設計上の欠陥やアクセス制御のロジックを見逃します。脅威モデル、レビュー、セキュリティチャンピオンには<b>人</b>を充てます。日本の顧客の多くは今もリリース前の第三者診断を求めますが、今ではほぼ確認作業になります。',
      'デリバリーのセキュリティとは、各段階のチェック、シンプルなゲート、ツールの見えないところでの人のレビューです。'
    ],
    state: function (a, k) {
      SP_ST.forEach(function (s, i) {
        var done = SP_AT[k] >= i && k >= 1;
        var blk = s[1].some(function (v) { return v === 'critical' || v === 'high'; });
        tone(a, 'owt-sp-s' + i, k === 0 ? (s[1].length ? 'gray' : 'gray') : done ? (blk ? (k >= 6 ? 'green' : 'amber') : 'green') : 'gray');
        a.text('owt-sp-c' + i, k === 0 ? (i === 6 ? '12 件検出' : '·') : done ? (s[1].length ? s[1].length + ' 件検出' : (i === 6 && k >= 6 ? '予定どおり' : '合格')) : '·');
      });
      if (k === 0) tone(a, 'owt-sp-s6', 'red');
      if (k >= 1 && k <= 5) a.flash('owt-sp-s' + SP_AT[k]);
    }
  });
  S.push(sp);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pentest-triage': {
      facts: [['脆弱性診断', '脆弱性診断：外部のチームがシステムをテストして指摘を報告する。日本ではリリース前によく行われる'],
        ['CVSS', 'Common Vulnerability Scoring System：共通の深刻度の尺度として使われる 0〜10 のスコア'],
        ['仮想パッチ', 'コードが直るまで既知の攻撃を止める WAF やプロキシのルール'],
        ['再診断', '診断者が、修正が機能し、新たに何も壊れていないことを確認する']],
      pitfalls: ['リスクの順ではなく、報告書の順に指摘を直す。',
        '同じパターンが他にもあるのに、報告書にある URL だけを直す。',
        'WAF のルールを修正とみなし、コードを変えない。',
        '文脈（データ、露出度、誰が届くか）なしに深刻度を議論する。'],
      uses: ['顧客と合意した修正計画：指摘ごとに担当者と期日、リリースの基準を文書化。',
        '繰り返し出る指摘の種類を、研修、レビューのチェックリスト、SAST のルールに反映する。',
        'プロジェクトで共通の参考資料として使われる IPA の「安全なウェブサイトの作り方」。'],
      interview: [{ q: '指摘が 8 件、期間は 10 日です。何から直すかをどう決めますか？', a: '深刻度で順位を付け、文脈（露出度、危険にさらされるデータ、攻撃のしやすさ）で調整します。リリースを止める項目を顧客と合意し、時間のかかるものには応急処置を加え、根本のパターンを直し、再診断を予約します。' },
        { q: '報告された 1 件だけでなく、パターンを直すのはなぜですか？', a: '診断はサンプリングです。1 件のインジェクションは、同じ作りのものが他にもあることを意味しがちです。コードベースを検索し、自動ルールを加えれば、その種類全体がなくなります。' }]
    },
    'incident-response': {
      facts: [['Containment', '完全な修正の前に、素早く被害を止めること（停止、ブロック、ローテーション）'],
        ['Scope', 'どのデータ、どの人、どの時間帯かを、ログなどの証拠から決めること'],
        ['ブレームレスなレビュー', '犯人ではなく、仕組みの原因と対策を探すインシデント後のレビュー'],
        ['PPC', '個人情報保護委員会（Personal Information Protection Commission）：日本のデータ保護の監督機関']],
      pitfalls: ['ログを保全する前に修正して再デプロイし、範囲を証明できなくなる。',
        '証拠から数えずに、影響を受けた人数を推測する。',
        '最初の報告や顧客への通知の前に、完璧な事実がそろうのを待つ。',
        '「もっと気をつける」で終わり、担当者付きの対策がないレビュー。'],
      uses: ['役割（リード、広報、記録係）と連絡先を決め、訓練で練習したインシデント対応の手順書。',
        'よくある攻撃について事前に用意し、すぐに範囲を確定できるログ検索。',
        '法務が確認した、日本語と英語の当局への報告書と顧客へのお知らせのテンプレート。'],
      interview: [{ q: 'インジェクション攻撃が確認されたとき、最初に行う 3 つのことは何ですか？', a: 'リードを決めてインシデントを宣言し、封じ込め（エンドポイントの停止やブロック、漏れた認証情報のローテーション）、ログなどの証拠がローテーションで消える前に保全します。' },
        { q: '漏えいしたレコード数はどう割り出しますか？', a: '証拠からです：ログで悪意あるリクエストを見つけ、それぞれが返した件数を数え、人とデータの種類に対応させます。確定したことと、可能性があることを分けて伝えます。' }]
    },
    'secure-pipeline': {
      facts: [['SAST', '静的解析：ソースコードを実行せずに読み、危険なパターンを探す'],
        ['DAST', '動的解析：動いているアプリを、攻撃者のように外からテストする'],
        ['SCA', 'ソフトウェア構成分析：依存関係を既知の脆弱性と照合する'],
        ['セキュリティチャンピオン', '各チームでセキュリティの実践とレビューを率いる開発者']],
      pitfalls: ['すべてのルールを一度に有効にし、ノイズでビルドが失敗して、チームがツールを切ってしまう。',
        'すべてでブロックする、または何もブロックしないゲート。',
        'ツールがアクセス制御やビジネスロジックもカバーすると思い込む。ほとんどカバーしません。',
        'コードから消したのに、ローテーションしていない秘密情報。'],
      uses: ['pre-commit フックとサーバーの両方でのシークレットスキャン。',
        'SAST の指摘はプルリクエストのコメントに、SCA はビルドごとに、DAST はステージングで毎晩。',
        'プロジェクト計画にセキュリティ要件と脅威モデリングの工程を入れ、最初に顧客と合意する。'],
      interview: [{ q: 'SAST と DAST の違いは何ですか？', a: 'SAST はソースコードを読んで該当行まで示せますが、実行時の設定は見えません。DAST は動いているアプリを攻撃して設定や実行時の問題を見つけますが、コードは見えません。チームは両方を使います。' },
        { q: 'チームが受け入れるリリースゲートはどう設計しますか？', a: '明確で影響の大きいルール（critical と high、秘密情報）だけでブロックし、残りは期日付きのチケットにし、ノイズを調整で除き、受け入れたリスクを素早く記録できる方法を用意します。' }]
    }
  });
})();
