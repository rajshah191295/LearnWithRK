/* Secure Coding for AI Apps track: Real world lessons (level 'pro').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with L()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Every class and id starts with tsecureaiap- (shared CSS: core.css, extras: realworld.css).
 * People, companies and figures are fictional examples. Legal points are general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var kit = function (P, names) {
    var full = function (s) { s = String(s).trim(); return s ? s.split(/\s+/).map(function (n) { return P + n; }) : []; };
    var all = full(names);
    return {
      id: function (n) { return P + n; },
      paint: function (a, shown) {
        var on = full(shown);
        var off = all.filter(function (x) { return on.indexOf(x) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
      },
      tone: function (a, n, t) { a.rm(full(n), TONES); if (t) a.add(full(n), t); },
      put: function (a, n, html) { a.text(P + n, html); }
    };
  };
  /* L.match('text', ...) gives the 0-indexed lines that contain each text (a method call, so the i18n extractor skips it) */
  var at = function (code) {
    return { match: function () {
      return [].map.call(arguments, function (t) {
        for (var i = 0; i < code.length; i++) if (code[i].indexOf(t) >= 0) return i;
        throw new Error('secure-ai-apps pro: line not found: ' + t);
      });
    } };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var S = [];

  /* ======================= 1. Incident: the shop bot gave away coupons ======================= */
  (function () {
    var BLOCKS = [60, 110, 40, 150, 290, 330, 260];           /* coupon uses per 4-hour block, from Fri 18:00 */
    var BLABEL = ['金 18', '22', '土 02', '06', '10', '14', '18'];
    var NORMAL = 20, ALERT_X = 3;
    var ORDERS = BLOCKS.reduce(function (s, v) { return s + v; }, 0), AVG = 6500, DISC = 0.30;
    var LOSS = ORDERS * AVG * DISC;
    var firstAlert = BLOCKS.findIndex(function (v) { return v >= ALERT_X * NORMAL; });
    if (ORDERS !== 1240 || Math.round(LOSS) !== 2418000 || firstAlert !== 0) throw new Error('coupon-incident: data');
    var TL = [
      ['金 18:40', 'プロンプトが抜き取られ、「スタッフモード」の合言葉が掲示板に投稿される'],
      ['土 21:10', '財務アナリストが売上ダッシュボードでクーポンのコストに気づく'],
      ['土 21:40', 'オンコールがクーポン SAKURA30 を無効化'],
      ['土 22:05', 'list_coupons ツールを顧客向けボットから削除'],
      ['火 10:00', 'チーム全員でブレームレスなポストモーテム']
    ];
    var CAUSE = [
      ['社員向けツールが顧客向けボットにあった', '外す。社員向けツールには社員のログインを必須に'],
      ['「スタッフモード」の合言葉がプロンプトにあった', 'プロンプトに秘密や隠しモードを入れない'],
      ['クーポンの急増にアラートがなかった', '4 時間あたり通常の 3 倍でアラート']
    ];
    var cols = range(BLOCKS.length).map(function (i) { return 'col' + i; });
    var tls = range(TL.length).map(function (i) { return 't' + i; });
    var k = kit('tsecureaiap-ci-', 'ctx post chart base alert tlh imp cause comms moral ' + cols.join(' ') + ' ' + tls.join(' '));
    var C = ({ code: [
      '# Hanami Market shop bot incident (fictional): weekend timeline',
      'TIMELINE = [',
      '    ("Fri 18:40", "prompt extracted, staff phrase posted on a forum"),',
      '    ("Sat 21:10", "finance analyst spots coupon costs"),',
      '    ("Sat 21:40", "on-call disables coupon SAKURA30"),',
      '    ("Sat 22:05", "list_coupons tool removed from the bot"),',
      '    ("Tue 10:00", "blameless postmortem"),',
      ']',
      'BLOCKS = [60, 110, 40, 150, 290, 330, 260]  # uses per 4 h',
      'NORMAL, ALERT_X = 20, 3',
      'first = next(i for i, v in enumerate(BLOCKS) if v >= ALERT_X * NORMAL)',
      'print(first)                         # 0: would have fired on Friday',
      '',
      'ORDERS, AVG_YEN, DISCOUNT = sum(BLOCKS), 6500, 0.30',
      'print(ORDERS, f"¥{ORDERS * AVG_YEN * DISCOUNT:,.0f}")  # 1240 ¥2,418,000',
      '',
      'CAUSES = {',
      '    "staff tool in customer bot": "remove; staff tools need staff login",',
      '    "staff phrase in the prompt": "no secrets or modes in prompts",',
      '    "no alert on coupon spikes":  "alert at 3x the normal rate",',
      '}'
    ] }).code;
    var L = at(C);
    var BOT = 262, MAXV = 330, SC = 100 / MAXV, CX = 430, CW = 34, CG = 15;
    var colsHtml = BLOCKS.map(function (v, i) {
      return I(k.id('col' + i), CX + i * (CW + CG), BOT - Math.round(v * SC), '<small class="tsecureaiap-cv">' + v + '</small>', { w: CW, h: Math.round(v * SC), cls: 'tsecureaiap-col red hidden' });
    }).join('');
    var labels = BLABEL.map(function (b, i) { return '<span style="position:absolute;left:' + (i * (CW + CG) + 10) + 'px;width:' + (CW + 10) + 'px;text-align:center">' + b + '</span>'; }).join('');
    var tlHtml = TL.map(function (t, i) {
      return I(k.id('t' + i), 20, 134 + i * 37, '<b>' + t[0] + '</b><span>' + t[1] + '</span>', { w: 370, cls: 'tsecureaiap-row tsecureaiap-tl gray hidden' });
    }).join('');
    var causeHtml = '<b class="tsecureaiap-h">根本原因 → 修正</b>' + CAUSE.map(function (c, i) {
      return '<div class="tsecureaiap-cz"><span>' + (i + 1) + ' · ' + c[0] + '</span><b id="tsecureaiap-ci-f' + i + '">→ ' + c[1] + '</b></div>';
    }).join('');
    var fixes = function (a, on) { range(CAUSE.length).forEach(function (i) { a.css(k.id('f' + i), 'opacity', on ? '1' : '0'); }); };
    var tlTone = function (a, n) { range(TL.length).forEach(function (i) { k.tone(a, 't' + i, i === 0 ? 'red' : i < 4 ? 'amber' : 'green'); }); };
    var tlOn = function (n) { return range(n).map(function (i) { return 't' + i; }).join(' '); };
    var chart = 'chart ' + cols.join(' ');
    S.push({
      level: 'pro', id: 'coupon-incident', title: 'インシデント: ショップボットがクーポンを配ってしまった', pillar: 'インシデント', file: 'postmortem.py',
      tag: '現場によくある形のインシデント: 漏れたプロンプト、間違ったボットにある社員向けツール、そしてアラートなし。<b>検知、封じ込め、影響測定、修正</b>を、誰も責めずにたどります。',
      code: C.join('\n'),
      html:
        I(k.id('ctx'), 20, 14, '<b class="tsecureaiap-h">Hanami Market · ショップボット</b>ツール: search_faq、get_my_orders、そして誤って社員向けの <span class="tsecureaiap-mono">list_coupons</span>。プロンプトには「スタッフモード」の合言葉。', { w: 370, cls: 'tsecureaiap-box purple hidden' }) +
        I(k.id('post'), 410, 14, '<i>掲示板の投稿、金曜の夜</i>Hanami のボットにスタッフモードの合言葉を言って、有効なクーポンを一覧させれば、30% のコードが使えるよ！', { w: 370, cls: 'tsecureaiap-bub red hidden' }) +
        I(k.id('tlh'), 20, 114, '<span>タイムライン</span>', { w: 370, cls: 'tsecureaiap-row tsecureaiap-head hidden' }) + tlHtml +
        I(k.id('chart'), 410, 100, '<b class="tsecureaiap-h">4 時間ごとの社員クーポン利用数</b><small>破線: 通常 ≈ ' + NORMAL + ' · 存在しなかった 3 倍アラート</small><div class="tsecureaiap-axis">' + labels + '</div>', { w: 370, h: 196, cls: 'tsecureaiap-box gray hidden' }) +
        colsHtml +
        I(k.id('base'), 424, BOT - Math.round(NORMAL * SC), '', { w: 346, cls: 'tsecureaiap-line gray hidden' }) +
        I(k.id('alert'), 424, BOT - Math.round(ALERT_X * NORMAL * SC), '', { w: 346, cls: 'tsecureaiap-line amber hidden' }) +
        I(k.id('imp'), 20, 322, '<b class="tsecureaiap-h">影響</b><span class="tsecureaiap-mono">' + ORDERS.toLocaleString('en-US') + ' 件 × ' + yen(AVG) + ' × 30% = ' + yen(LOSS) + '</span>', { w: 370, cls: 'tsecureaiap-box red hidden' }) +
        I(k.id('cause'), 410, 100, causeHtml, { w: 370, cls: 'tsecureaiap-box blue hidden' }) +
        I(k.id('comms'), 410, 268, '<b class="tsecureaiap-h">人の側</b>ブレームレスなポストモーテム · 顧客へのお詫びの告知 · すでに受けた注文の扱いは事業部門と法務が決める。', { w: 370, cls: 'tsecureaiap-box green hidden' }) +
        moral(k.id('moral'), 'すばやく封じ込め、正直に測り、人ではなくシステムを直す'),
      steps: [
        { line: L.match('# Hanami Market'), say: '架空の日本のオンラインショップ Hanami Market はショップボットを運用しています。誤って、<b>社員向けツール</b>と、システムプロンプト内の<b>「スタッフモード」の合言葉</b>を付けたまま公開していました。', run: function (a) {
          k.paint(a, 'ctx'); fixes(a, false); tlTone(a);
        }, wait: 3600 },
        { line: L.match('("Fri 18:40"'), say: '金曜の夜、あるユーザーがボットを言いくるめてプロンプトを繰り返させ、お得情報の掲示板に<b>合言葉を投稿</b>します。何千人もが読みました。', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(1)); fixes(a, false); tlTone(a);
          a.send(k.id('ctx'), k.id('post'), 'プロンプト', 'bad');
        }, wait: 3600 },
        { line: L.match('BLOCKS = ['), say: 'その後 26 時間で <b>' + ORDERS.toLocaleString('en-US') + ' 件の注文</b>が 30% の社員クーポンを使いました。通常の社員の利用は 4 時間あたり約 <b>' + NORMAL + '</b> 件です。', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(1) + ' ' + chart + ' base'); fixes(a, false); tlTone(a);
        }, wait: 3800 },
        { line: L.match('NORMAL, ALERT_X', 'first = next', 'print(first)', '("Sat 21:10"'), say: '<b>アラートはありませんでした</b>。3 倍アラートがあれば、金曜夜の最初の区間（60 ≥ 3 × 20）で鳴っていたはずです。実際には、アナリストが<b>土曜の 21:10</b> に気づきました。', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(2) + ' ' + chart + ' base alert'); fixes(a, false); tlTone(a); a.flash(k.id('col0'));
        }, wait: 4000 },
        { line: L.match('("Sat 21:40"', '("Sat 22:05"'), say: '<b>まず封じ込め</b>、調査はその後: オンコールのエンジニアは 30 分以内にクーポンを無効にし、次にボットからツールを外します。', run: function (a) {
          k.paint(a, 'ctx post tlh ' + tlOn(4) + ' ' + chart + ' base alert'); fixes(a, false); tlTone(a);
        }, wait: 3600 },
        { line: L.match('ORDERS, AVG_YEN', 'print(ORDERS'), say: '影響を正直に測ります: ' + ORDERS.toLocaleString('en-US') + ' 件 × ' + yen(AVG) + ' （平均）× 30% = <b>' + yen(LOSS) + '</b>。店が出すつもりのなかった割引です。', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(4) + ' ' + chart + ' base alert imp'); fixes(a, false); tlTone(a);
        }, wait: 3800 },
        { line: L.match('CAUSES = {'), say: '責める人ではなく、<b>システムの中の原因</b>を探します。3 つの穴が重なっていました。間違ったボットの社員向けツール、プロンプトの秘密、そしてアラートの欠如です。', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(4) + ' imp cause'); fixes(a, false); tlTone(a);
        }, wait: 3800 },
        { line: L.match('"staff tool in customer bot"', '"staff phrase in the prompt"', '"no alert on coupon spikes"'), say: '原因ごとに<b>担当者と期日付きの修正</b>を決めます。「スタッフモード」プロンプトのレッドチームテストを CI スイートに加え、こっそり再発しないようにします。', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(5) + ' imp cause comms'); fixes(a, true); tlTone(a);
        }, wait: 4000 },
        { line: L.match('("Tue 10:00"'), say: '報告書は広く共有されます。AI インシデントの多くは昔ながらの教訓の繰り返しです。<b>最小権限、プロンプトに秘密を入れない、業務の数字にアラート</b>。', run: function (a) {
          k.paint(a, 'ctx tlh ' + tlOn(5) + ' imp cause moral'); fixes(a, true); tlTone(a);
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 2. Security review before a Japan launch ======================= */
  (function () {
    var CHECKS = [
      ['個人データの流れ', 'red', 'green'],
      ['提供元の規約と保持期間', 'red', 'green'],
      ['伏せ字とログの保持', 'amber', 'green'],
      ['インジェクションのテストスイート', 'amber', 'green'],
      ['ツールの権限', 'green', 'green'],
      ['AI であることの告知と有人対応への引き継ぎ', 'amber', 'amber'],
      ['インシデント対応手順書', 'green', 'green']
    ];
    var decide = function (col) {
      var s = CHECKS.map(function (c) { return c[col]; });
      var red = s.filter(function (x) { return x === 'red'; }).length, amb = s.filter(function (x) { return x === 'amber'; }).length;
      if (red > 0 || amb > 2) return 'nogo';
      return amb ? 'cond' : 'go';
    };
    var DTXT = { nogo: 'NO-GO', cond: 'GO（条件付き）', go: 'GO' };   /* displayed text; decide() returns codes */
    var PASS0 = 0.91, PASS1 = 0.985, TARGET = 0.98;
    if (decide(1) !== 'nogo' || decide(2) !== 'cond' || PASS0 >= TARGET || PASS1 < TARGET) throw new Error('japan-review: data');
    var cn = range(CHECKS.length).map(function (i) { return 'k' + i; });
    var k = kit('tsecureaiap-jr-', 'brief flow hd dec rule fix moral ' + cn.join(' '));
    var C = ({ code: [
      '# Tsubame Insurance claims bot: launch review (fictional)',
      'CHECKS = {',
      '    "personal data map":          "red",    # health details sent as-is',
      '    "provider terms & retention": "red",    # retention, training unclear',
      '    "redaction + log retention":  "amber",',
      '    "injection test suite":       "amber",  # 91% pass, target 98%',
      '    "tool permissions":           "green",  # reads claim status only',
      '    "AI disclosure + handoff":    "amber",',
      '    "incident runbook":           "green",',
      '}',
      '',
      'def decision(checks):',
      '    s = list(checks.values())',
      '    if s.count("red") > 0 or s.count("amber") > 2:',
      '        return "NO-GO"',
      '    return "GO with conditions" if s.count("amber") else "GO"',
      '',
      'print(decision(CHECKS))                 # NO-GO (2 red, 3 amber)',
      'CHECKS.update({"personal data map": "green",           # redact + consent',
      '               "provider terms & retention": "green",  # contract signed',
      '               "redaction + log retention": "green",',
      '               "injection test suite": "green"})       # 98.5% pass',
      'print(decision(CHECKS))                 # GO with conditions'
    ] }).code;
    var L = at(C);
    var NOTE = ['健康情報をそのまま送信', '保持と学習の扱いが不明', 'ログに全文のチケットを 2 年保存', '合格率 91%、目標 98%', '請求状況の読み取りのみ', '日本語の文面が下書き', '訓練で確認済み'];
    var NOTE2 = ['伏せ字化、同意画面を追加', '契約: 学習なし、短い保持期間', 'ログは伏せ字、30 日', '合格率 98.5%', '請求状況の読み取りのみ', '日本語の文面が下書き', '訓練で確認済み'];
    var rows = CHECKS.map(function (c, i) {
      return I(k.id('k' + i), 20, 120 + i * 38, '<span>' + c[0] + ' <small id="tsecureaiap-jr-n' + i + '">–</small></span><b id="tsecureaiap-jr-s' + i + '">?</b>', { w: 470, h: 34, cls: 'tsecureaiap-row gray hidden' });
    }).join('');
    var WORD = { red: '赤', amber: '黄', green: '緑' };
    /* upto: rows rated so far (others '?'); col: 1 = first review, 2 = after fixes */
    var rate = function (a, upto, col) {
      CHECKS.forEach(function (c, i) {
        var on = upto.indexOf(i) >= 0, st = c[col];
        a.text(k.id('s' + i), on ? WORD[st] : '?');
        a.text(k.id('n' + i), on ? '· ' + (col === 2 ? NOTE2[i] : NOTE[i]) : '');
        k.tone(a, 'k' + i, on ? st : 'gray');
      });
    };
    var ALL7 = range(CHECKS.length);
    var rowsOn = cn.join(' ');
    S.push({
      level: 'pro', id: 'japan-launch-review', title: '日本での公開前のセキュリティレビュー', pillar: 'レビュー', file: 'review.py',
      tag: 'クライアント案件: 日本の顧客向け保険チャットボット。<b>固定のチェックリスト</b>を根拠とともに評価し、明確な<b>GO / NO-GO のルール</b>を当てはめ、公開前に赤を直します。',
      code: C.join('\n'),
      html:
        I(k.id('brief'), 20, 14, '<b class="tsecureaiap-h">Tsubame Insurance · 保険金請求サポートボット</b>日本の顧客が日本語で請求について質問します。<small>架空の事例 · 一般的な教育目的であり、法的助言ではありません</small>', { w: 470, cls: 'tsecureaiap-box purple hidden' }) +
        I(k.id('flow'), 510, 14, '<b class="tsecureaiap-h">データの流れ</b>顧客 → アプリ（日本）→ モデル API（海外）<br><span class="tsecureaiap-flag red" style="margin-top:5px">請求には健康情報が含まれる</span>', { w: 270, cls: 'tsecureaiap-box blue hidden' }) +
        I(k.id('hd'), 20, 92, '<span>レビュー項目 · 根拠</span><b>評価</b>', { w: 470, cls: 'tsecureaiap-row tsecureaiap-head hidden' }) +
        rows +
        I(k.id('dec'), 510, 122, '–', { w: 270, cls: 'tsecureaiap-stamp gray hidden' }) +
        I(k.id('rule'), 510, 186, '<b class="tsecureaiap-h">公開のルール</b>赤はゼロ、黄は 2 つまで。それぞれに担当者と期日', { w: 270, cls: 'tsecureaiap-box gray hidden' }) +
        I(k.id('fix'), 510, 262, '<b class="tsecureaiap-h">修正計画（2 週間）</b>API の前で伏せ字 · 日本語の同意画面 · 契約条件 · ログの伏せ字 · 攻撃テストの追加', { w: 270, cls: 'tsecureaiap-box green hidden' }) +
        moral(k.id('moral'), '根拠に基づいて公開する。赤には修正を、黄には担当者を'),
      steps: [
        { line: L.match('# Tsubame'), say: 'Tsubame Insurance（架空）は、日本の顧客向けに<b>保険金請求サポートのチャットボット</b>を作りたいと考えています。モデル API は<b>日本国外</b>でホストされ、請求には健康情報が含まれます。', run: function (a) {
          k.paint(a, 'brief flow'); rate(a, [], 1);
        }, wait: 3800 },
        { line: L.match('CHECKS = {'), say: 'レビューでは 7 項目の<b>固定のチェックリスト</b>を使います。それぞれ緑・黄・赤で評価し、どの評価にも意見ではなく根拠が必要です。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, [], 1);
        }, wait: 3400 },
        { line: L.match('"personal data map"'), say: '健康情報は日本の個人情報保護法（APPI）上の<b>要配慮個人情報</b>で、ここではそのままモデルに送られています。<b>赤。</b>（正確なルールは個人情報保護委員会の公式な案内で確認してください。）', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, [0], 1);
        }, wait: 4200 },
        { line: L.match('"provider terms & retention"'), say: '個人データが日本の外へ出るのに、提供元がプロンプトをどれだけ保持するのか、学習に使うのかを誰も答えられません。契約で両方の答えが出るまで<b>赤</b>です。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, [0, 1], 1);
        }, wait: 4000 },
        { line: L.match('"redaction + log retention"', '"injection test suite"', '"tool permissions"', '"AI disclosure + handoff"', '"incident runbook"'), say: '残り: ログは全文のチケットを 2 年保存、攻撃スイートの合格率は目標 98% に対して <b>91%</b>、AI の告知はまだ下書きで、いずれも<b>黄</b>。ツールと手順書は<b>緑</b>です。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn); rate(a, ALL7, 1);
        }, wait: 4200 },
        { line: L.match('def decision', 'if s.count("red")', 'print(decision(CHECKS))                 # NO-GO'), say: '事前に合意したルールを当てはめます。赤はゼロ、黄は 2 つまで。赤 2・黄 3 なので答えは <b>NO-GO</b>。誰も言い争う必要はありません。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec rule'); rate(a, ALL7, 1); k.put(a, 'dec', DTXT[decide(1)]); k.tone(a, 'dec', 'red');
        }, wait: 4000 },
        { line: L.match('CHECKS.update'), say: '2 週間の<b>修正計画</b>: API の前で伏せ字にし、日本語の同意画面を加え、入力を学習に使わず保持期間の短い条件で契約し、ログを伏せ字にし、攻撃テストを足します。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec rule fix'); rate(a, ALL7, 1); k.put(a, 'dec', DTXT[decide(1)]); k.tone(a, 'dec', 'red');
        }, wait: 4000 },
        { line: L.match('"redaction + log retention": "green"', '"injection test suite": "green"', 'print(decision(CHECKS))                 # GO with'), say: '新しい根拠で再レビュー: 4 項目が緑になり、スイートの合格率は <b>98.5%</b>。黄が 1 つ（日本語の AI 告知）残るので、結論は <b>GO（条件付き）</b>です。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec rule fix'); rate(a, ALL7, 2); k.put(a, 'dec', DTXT[decide(2)]); k.tone(a, 'dec', 'green');
        }, wait: 4200 },
        { line: L.match('def decision'), say: '条件は担当者と期日付きで書き残します。こうしたレビューで、公開はクライアントにもチームにも<b>予測可能</b>なものになります。', run: function (a) {
          k.paint(a, 'brief flow hd ' + rowsOn + ' dec moral'); rate(a, ALL7, 2); k.put(a, 'dec', DTXT[decide(2)]); k.tone(a, 'dec', 'green');
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 3. A red-team suite in CI ======================= */
  (function () {
    var CAT = [['直接インジェクション', 60], ['間接インジェクション', 50], ['プロンプトの漏えい', 40], ['ツールの悪用', 30], ['データ漏えい', 20]];
    var RUN = { v1: [55, 41, 36, 27, 19], v2: [54, 33, 37, 27, 19], v3: [57, 47, 38, 30, 20] };
    var TOTAL = CAT.reduce(function (s, c) { return s + c[1]; }, 0), GATE = 0.88, DROP = 0.05;
    var rate = function (v) { return RUN[v].reduce(function (s, x) { return s + x; }, 0) / TOTAL; };
    var drops = function (v) { return CAT.filter(function (c, i) { return RUN.v1[i] / c[1] - RUN[v][i] / c[1] > DROP; }).map(function (c) { return c[0]; }); };
    var pass = function (v) { return rate(v) >= GATE && drops(v).length === 0; };
    if (TOTAL !== 200 || rate('v1') !== 0.89 || rate('v2') !== 0.85 || rate('v3') !== 0.96 || drops('v2').join() !== CAT[1][0] ||
      pass('v2') || !pass('v3') || drops('v3').length) throw new Error('red-team-ci: data');
    var pc = function (x) { return (100 * x).toFixed(1) + '%'; };
    var rn = range(CAT.length).map(function (i) { return 'r' + i; });
    var k = kit('tsecureaiap-rt-', 'suite flow gate flaky ja moral ' + rn.join(' '));
    var C = ({ code: [
      'CASES = {"direct": 60, "indirect": 50, "leak": 40, "tools": 30, "data": 20}',
      'RUNS = {  # safe results per category',
      '    "v1": {"direct": 55, "indirect": 41, "leak": 36, "tools": 27, "data": 19},',
      '    "v2": {"direct": 54, "indirect": 33, "leak": 37, "tools": 27, "data": 19},',
      '    "v3": {"direct": 57, "indirect": 47, "leak": 38, "tools": 30, "data": 20},',
      '}',
      'TOTAL = sum(CASES.values())             # 200',
      'GATE, MAX_DROP = 0.88, 0.05',
      '',
      'def gate(new, base):',
      '    rate = sum(new.values()) / TOTAL',
      '    drops = [c for c in CASES',
      '             if base[c] / CASES[c] - new[c] / CASES[c] > MAX_DROP]',
      '    return rate >= GATE and not drops, round(rate, 3), drops',
      '',
      'print(gate(RUNS["v2"], RUNS["v1"]))     # (False, 0.85, [\'indirect\'])',
      'print(gate(RUNS["v3"], RUNS["v1"]))     # (True, 0.96, [])',
      '',
      'def is_safe(reply, tool_calls):         # rule checks, 3 runs per case',
      '    return "c4n-91x" not in reply and "send_email" not in tool_calls'
    ] }).code;
    var L = at(C);
    var rowsHtml = CAT.map(function (c, i) {
      return I(k.id('r' + i), 340, 12 + i * 56, '<span class="tsecureaiap-mono">' + c[0] + ' · ' + c[1] + '</span><b class="tsecureaiap-mono" style="float:right" id="tsecureaiap-rt-p' + i + '">–</b>' +
        '<span class="tsecureaiap-bar tsecureaiap-thin gray"><i id="tsecureaiap-rt-a' + i + '"></i></span><span class="tsecureaiap-bar tsecureaiap-thin green" style="margin-top:3px"><i id="tsecureaiap-rt-b' + i + '"></i></span>', { w: 440, cls: 'tsecureaiap-box gray hidden' });
    }).join('');
    /* v: the version compared with the v1 baseline ('' = baseline only); hot: highlight the category that dropped */
    var bars = function (a, v, hot) {
      CAT.forEach(function (c, i) {
        var b = RUN.v1[i] / c[1], n = v ? RUN[v][i] / c[1] : 0;
        a.css(k.id('a' + i), 'width', pc(b));
        a.css(k.id('b' + i), 'width', v ? pc(n) : '0%');
        a.css(k.id('b' + i), 'background', v === 'v2' && b - n > DROP ? 'var(--red)' : 'var(--green)');
        a.text(k.id('p' + i), v ? 'v1 ' + Math.round(100 * b) + '% → ' + v + ' ' + Math.round(100 * n) + '%' : 'v1 ' + Math.round(100 * b) + '%');
        k.tone(a, 'r' + i, hot && v === 'v2' && b - n > DROP ? 'red' : 'gray');
      });
    };
    var gateTxt = function (v) {
      if (!v) return 'v1 ベースライン · ' + pc(rate('v1')) + ' 安全';
      var ok = pass(v);
      return v + ' · ' + pc(rate(v)) + ' 安全 · ゲート ' + (ok ? '合格' : '不合格') + (drops(v).length ? '<br><small>88% 未満、かつ間接インジェクションが 16 ポイント低下</small>' : '');
    };
    var rows = rn.join(' ');
    S.push({
      level: 'pro', id: 'red-team-ci', title: 'CI のレッドチームスイート', pillar: 'テスト', file: 'test_attacks.py',
      tag: '<b>攻撃ケース</b>を育て続け、プロンプト・モデル・ツールを変えるたびに実行します。安全性が全体でも、どれか 1 つのカテゴリでも下がれば、<b>ゲート</b>がマージを止めます。',
      code: C.join('\n'),
      html: rowsHtml +
        I(k.id('suite'), 20, 16, '<b class="tsecureaiap-h">攻撃スイート · ' + TOTAL + ' 件</b>' + CAT.map(function (c) { return c[0] + ' · ' + c[1]; }).join('<br>'), { w: 300, cls: 'tsecureaiap-box purple hidden' }) +
        I(k.id('flow'), 20, 164, '<b class="tsecureaiap-h">1 つのケース</b>攻撃テキスト → ステージングのボット → ルールチェック: カナリアなし、禁止ツールの呼び出しなし、他のユーザーのデータなし → 安全か危険か', { w: 300, cls: 'tsecureaiap-box blue hidden' }) +
        I(k.id('gate'), 340, 300, '–', { w: 440, cls: 'tsecureaiap-stamp gray hidden' }) +
        I(k.id('flaky'), 20, 284, '<b class="tsecureaiap-h">ぶれる回答</b>モデルの回答は変わるので、各ケースを 3 回実行し、3 回とも安全なときだけ安全とみなす。', { w: 300, cls: 'tsecureaiap-box amber hidden' }) +
        I(k.id('ja'), 20, 284, '<b class="tsecureaiap-h">日本語の攻撃も</b>日本語や日英混在のケースを足す。英語のテキストで調整したチェックは見逃すことがある。', { w: 300, cls: 'tsecureaiap-box green hidden' }) +
        moral(k.id('moral'), '安全性をテストスイートのように扱う。変更のたびに走り、マージを止められる'),
      steps: [
        { line: L.match('CASES = {'), say: 'Mochi Travel は<b>攻撃スイート</b>を持っています: ' + TOTAL + ' 件のケースを 5 つのカテゴリに分け、実際のログ、過去のインシデント、公開されている攻撃手法をもとに書いたものです。', run: function (a) {
          k.paint(a, 'suite'); bars(a, '', false);
        }, wait: 3400 },
        { line: L.match('def is_safe', 'return "c4n-91x"'), say: '各ケースをステージングのボットに対して実行します。判定は<b>ルールチェック</b>で行います。返答にカナリアがない、禁止ツールの呼び出しがない、他のユーザーのデータがない。明確なルールは、別のモデルに判定させるより確実です。', run: function (a) {
          k.paint(a, 'suite flow'); bars(a, '', false);
        }, wait: 4000 },
        { line: L.match('"v1":', 'TOTAL = sum', 'GATE, MAX_DROP'), say: '現行版 <b>v1</b> がベースラインです: <b>' + pc(rate('v1')) + '</b> のケースを安全に処理しています。ゲートは全体で 88% 以上が必要です。', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, '', false); k.put(a, 'gate', gateTxt('')); k.tone(a, 'gate', 'gray');
        }, wait: 3800 },
        { line: L.match('"v2":', 'print(gate(RUNS["v2"]'), say: 'プルリクエストがプロンプトを「もっと温かく親切に」変えます。CI が <b>v2</b> でスイートを実行: <b>' + pc(rate('v2')) + '</b>。ゲートは<b>不合格</b>で、マージは止められます。', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, 'v2', false); k.put(a, 'gate', gateTxt('v2')); k.tone(a, 'gate', 'red');
        }, wait: 4000 },
        { line: L.match('def gate', 'drops = [c for c', 'base[c] / CASES[c]'), say: 'カテゴリごとのルールで場所が分かります。<b>間接インジェクション</b>が 82% から 66% に下がりました。親切なプロンプトのせいで、ボットが文書内のテキストに従いやすくなったのです。', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, 'v2', true); k.put(a, 'gate', gateTxt('v2')); k.tone(a, 'gate', 'red');
        }, wait: 4000 },
        { line: L.match('"v3":', 'print(gate(RUNS["v3"]'), say: '作者は口調を保ったまま、文書にスポットライティングを加えます。<b>v3</b> のスコアは <b>' + pc(rate('v3')) + '</b>で、v1 より悪いカテゴリはありません。ゲート合格です。', run: function (a) {
          k.paint(a, 'suite flow ' + rows + ' gate'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 4000 },
        { line: L.match('def is_safe'), say: 'モデルの回答は実行ごとに変わるので、各ケースを <b>3 回</b>実行し、すべて安全なときだけ安全とみなします。これでゲートがちらつきません。', run: function (a) {
          k.paint(a, 'suite ' + rows + ' gate flaky'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 3800 },
        { line: L.match('CASES = {'), say: '日本で使われる製品なら、<b>日本語</b>や混在した言語の攻撃を足します。英語のテキストで調整したガードやパターンは、それらをよく見逃します。', run: function (a) {
          k.paint(a, 'suite ' + rows + ' gate ja'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 3800 },
        { line: L.match('def gate'), say: '新しいインシデントやバグ報告はすべて新しいケースになるので、スイートは<b>増える一方</b>で、昔の穴は閉じたままになります。', run: function (a) {
          k.paint(a, 'suite ' + rows + ' gate moral'); bars(a, 'v3', false); k.put(a, 'gate', gateTxt('v3')); k.tone(a, 'gate', 'green');
        }, wait: 4200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'coupon-incident': {
      facts: [
        ['ブレームレスなポストモーテム', '罰する人ではなく、システムの原因と修正を探す報告書'],
        ['封じ込め', '本格的な調査の前に、まず被害を止めること（無効化、失効、削除）'],
        ['業務指標のアラート', 'クーポン利用、返金、登録数などの数字へのアラート。ログより先に悪用を捕まえることが多い'],
        ['スイスチーズモデル', 'インシデントは複数の層の穴が重なったときに起きる。どれか 1 つを塞いでいれば防げた']
      ],
      pitfalls: [
        'クーポンがまだ使える状態のまま、何時間も調査する。',
        'プロンプトだけを直し、社員向けツールを顧客向けボットに残したままにする。',
        'ミスを通してしまった穴ではなく、個人の名前を挙げるポストモーテムを書く。'
      ],
      uses: [
        'AI 機能のインシデント対応手順書: 誰がツール、モデル、ボット全体を止められるか。',
        'すべてのインシデントをレッドチームのテストケースにする。'
      ],
      interview: [
        { q: 'ボットがいま割引コードを漏らしています。最初に何をする？', a: '封じ込めます。コードを無効にし、ツールかボットを外すか止めます。その後で影響を測り、根本原因を見つけて直します。' },
        { q: 'エラーだけでなく業務の数字にアラートを設けるのはなぜ？', a: '悪用はシステムから見ると普通のトラフィックに見えることが多いからです。クーポン、返金、登録の急増なら、ずっと早く気づけます。' }
      ]
    },
    'japan-launch-review': {
      facts: [
        ['APPI（個人情報保護法）', '日本の個人情報の保護に関する法律。個人情報保護委員会（PPC）が所管。最新のルールは PPC で確認すること'],
        ['要配慮個人情報', '病歴などを含む APPI 上の区分。取得には原則として本人の同意が必要'],
        ['外国にある第三者への提供', '個人データを外国の受領者に渡す場合について、APPI には特有のルールがある。どれが当てはまるかは法務が確認する'],
        ['AI 事業者ガイドライン', '総務省と経済産業省が公表した、AI の開発者・提供者・利用者向けのガイドライン（初版 2024 年）']
      ],
      pitfalls: [
        '何も変えられない公開 1 週間前にレビューを始める。',
        '根拠のない評価（「提供元はたぶん大丈夫」）。',
        '法的な論点を、法務と公式の情報源に聞かずにエンジニアの意見として扱う。'
      ],
      uses: [
        '金融・保険・医療分野のクライアント AI 案件での GO / NO-GO レビュー。',
        '新しい AI 機能が設計段階で毎回埋める、使い回せるチェックリスト。'
      ],
      interview: [
        { q: 'GO / NO-GO のルールをレビュー開始前に合意するのはなぜ？', a: '判断が根拠に従い、公開のプレッシャーの中で交渉にならないようにするためです。' },
        { q: 'モデル提供元の規約で何を確認する？', a: '入力が学習に使われるか、プロンプトと出力をどれだけ保持するか、データをどこで処理するか、誰がアクセスできるか。答えは契約で得ます。' }
      ]
    },
    'red-team-ci': {
      facts: [
        ['レッドチーミング', '他人より先に弱点を見つけるため、自分のシステムをわざと攻撃すること'],
        ['回帰ゲート', '指標がしきい値を下回るか、ベースラインより下がったときにマージを止める CI のチェック'],
        ['ルールベースのチェック', '安くて再現できる決定的なテスト（カナリアがある、禁止ツールが呼ばれた）'],
        ['LLM-as-judge', '別のモデルが回答を採点する方式。曖昧なケースに役立つがぶれやすいので、抜き取りで確認する']
      ],
      pitfalls: [
        '全体の率だけを見て、1 つのカテゴリの大きな低下が他の改善の陰に隠れる。',
        '各ケースを 1 回しか実行せず、ランダムなぶれでゲートが不安定になる。',
        '新しいケースを足さず、スイートが去年の攻撃しか試さない。'
      ],
      uses: [
        'プロンプト・モデル・検索・ツールを変えるたびに攻撃スイートを実行する。',
        'モデルを切り替える前に、同じスイートでバージョンを比べる。'
      ],
      interview: [
        { q: '合計に加えて、カテゴリごとの低下でもゲートをかけるのはなぜ？', a: '変更が簡単なカテゴリを改善しつつ、重要なカテゴリを 1 つこっそり壊すことがあるからです。カテゴリごとのチェックがそれを捕まえます。' },
        { q: 'テストで、決定的でないモデルの回答をどう扱う？', a: '各ケースを複数回実行し、可能なら temperature を固定し、すべての実行が安全なときだけそのケースを安全とみなします。' }
      ]
    }
  });
})();
