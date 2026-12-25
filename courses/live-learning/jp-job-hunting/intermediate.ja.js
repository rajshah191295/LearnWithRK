/* Japanese Job Hunting track: Intermediate lessons (level 'mid'): the 職務経歴書, achievements with numbers,
 * and 志望動機 / 自己PR. Uses the helpers in window.JJH (core.js). Notes lines are found by Japanese keys.
 * Every step paints its full end state. Every class and id starts with jjh- (CSS: core.css + intermediate.css).
 * All Japanese sentences are original. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var J = window.JJH, I = J.I, jp = J.jp, paint = J.paint, check = J.check, hl = J.hl;
  var S = [];

  /* ======================= 5. The 職務経歴書 ======================= */
  var shCode = [
    '# 職務経歴書 shokumu keirekisho · あなたの経歴、あなたのレイアウト',
    '形式 · 自由形式、ふつうパソコンでA4 1〜2枚',
    '職務要約 · 3〜4行：仕事での自分',
    '職務経歴 · 会社、期間、チームの人数、役割',
    '業務内容 · したことを短い箇条書きで',
    '実績 · 結果を数字で',
    'スキル · 活かせる経験・知識・スキル：この仕事に合うもの',
    '自己PR · 強みを1つとその裏付け',
    '逆編年体 · 新しい仕事から。編年体 · 古い仕事から',
    '',
    '# まとめ · ポイント',
    '▸ 履歴書 = 事実。職務経歴書 = 相手のために何ができるか'
  ];
  var shAt = J.finder(shCode, 'jjh-shokumu');
  var SH_START = [2019, 4], SH_DOC = [2027, 1];
  var shMonths = (SH_DOC[0] - SH_START[0]) * 12 + (SH_DOC[1] - SH_START[1]);
  check(shMonths === 93 && Math.floor(shMonths / 12) === 7, 'shokumu career length');
  var SH_MS = [800, 200];
  var shCut = (SH_MS[0] - SH_MS[1]) / SH_MS[0] * 100;
  check(shCut === 75, 'shokumu result');
  var SH_Y = { a: 106, b: 208, a2: 172, b2: 106 };
  var SH_ALL = ['jjh-sh-pa', 'jjh-sh-s0', 'jjh-sh-s1', 'jjh-sh-s2', 'jjh-sh-s3', 'jjh-sh-s4', 'jjh-sh-ex', 'jjh-sh-moral'];
  var shSet = function (a, o) {
    if (o.bul) a.rm('jjh-sh-bl', 'jjh-hide'); else a.add('jjh-sh-bl', 'jjh-hide');
    if (o.res) a.rm('jjh-sh-rs', 'jjh-hide'); else a.add('jjh-sh-rs', 'jjh-hide');
    a.move('jjh-sh-s1', 34, o.old ? SH_Y.a2 : SH_Y.a);
    a.move('jjh-sh-s2', 34, o.old ? SH_Y.b2 : SH_Y.b);
    hl(a, 'jjh-sh-s', 5, o.on || []);
  };
  var shEx = function (a, hd, body) { a.text('jjh-sh-ex', '<div class="hd">' + hd + '</div>' + body); };
  S.push({
    level: 'mid', id: 'jjh-shokumu', title: '職務経歴書の書き方', pillar: '書類', file: 'shokumu-keirekisho.md',
    tag: '<b>職務経歴書</b>（shokumu keirekisho）は自由形式：要約、新しい順の職歴、数字のある実績、そして仕事に合うスキル。',
    code: shCode.join('\n'),
    html:
      I('jjh-sh-pa', 20, 8, '<div class="jjh-ttl">職務経歴書</div>', { w: 470, h: 384, cls: 'jjh-paper hidden' }) +
      I('jjh-sh-s0', 34, 42, '<div class="jjh-sh">■ 職務要約</div>Webエンジニアとして' + Math.floor(shMonths / 12) + '年以上、予約・決済システムの設計から運用までを担当。現職では5名チームのリーダーを務めています。', { w: 442, h: 58, cls: 'jjh-sec blue hidden' }) +
      I('jjh-sh-s1', 34, SH_Y.a, '<div class="jjh-sh">■ 2022年4月〜現在　株式会社ナギサテック</div>旅行予約サービス ／ バックエンド開発 ／ チーム5名（リーダー）' +
        '<div id="jjh-sh-bl">・予約APIの設計・開発（Java / Spring Boot）<br>・コードレビュー、新人2名の育成</div>' +
        '<div id="jjh-sh-rs" class="jjh-res">【実績】APIの応答時間を ' + SH_MS[0] + 'ms → ' + SH_MS[1] + 'ms に短縮（' + shCut + '%改善）</div>', { w: 442, h: 96, cls: 'jjh-sec purple hidden' }) +
      I('jjh-sh-s2', 34, SH_Y.b, '<div class="jjh-sh">■ 2019年4月〜2022年3月　株式会社コハク情報</div>Web受託開発 ／ チーム8名（メンバー）<br>・ECサイトの決済機能を開発', { w: 442, h: 60, cls: 'jjh-sec purple hidden' }) +
      I('jjh-sh-s3', 34, 276, '<div class="jjh-sh">■ 活かせる経験・知識・スキル</div>Java・Spring Boot（7年）／ SQL（7年）／ Docker（2年）／ 日本語 N2', { w: 442, h: 50, cls: 'jjh-sec green hidden' }) +
      I('jjh-sh-s4', 34, 332, '<div class="jjh-sh">■ 自己PR</div>数字で課題を見つけ、チームで解決する力があります。', { w: 442, h: 50, cls: 'jjh-sec amber hidden' }) +
      I('jjh-sh-ex', 510, 14, '', { w: 270, cls: 'card blue hidden' }) +
      J.moral('jjh-sh-moral', '履歴書は事実を伝え、職務経歴書は相手のために何ができるかを示す'),
    steps: [
      { line: shAt('# 職務経歴書', '形式'), say: '<b>職務経歴書</b>は自由形式で、レイアウトは自分で決めます。多くは<b>パソコンでA4 1〜2枚</b>で、履歴書と一緒に送ります。', run: function (a) {
        shSet(a, {});
        shEx(a, '2つの書類、2つの役割', '<div class="jjh-li">履歴書 · 決まった様式 · 事実と日付</div><div class="jjh-li">職務経歴書 · 自由形式 · したこと、できること</div><div class="jjh-li">中途：いちばんよく読まれるのは職務経歴書</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('職務要約'), say: '最初は<b>職務要約</b>：仕事での自分を3〜4行で。読む人は流し読みをするので、ここで先を読むかが決まります。', run: function (a) {
        shSet(a, { on: [0] });
        shEx(a, '職務要約 · 要約', '<div class="jjh-li">年数 + 分野 + 主なシステム</div><div class="jjh-li">今の役割とレベル</div><div class="jjh-li">最後に書き、最初に読まれる</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('職務経歴 ·', '逆編年体'), say: '次に各職歴：<b>期間、会社、チームの人数、役割</b>。中途の書類はふつう<b>新しい仕事から</b>書きます。', run: function (a) {
        shSet(a, { on: [1, 2] });
        shEx(a, '職務経歴 · 各職歴', '<div class="jjh-li">期間 · いつからいつまで</div><div class="jjh-li">会社 · 会社と事業</div><div class="jjh-li">規模 · チームの人数</div><div class="jjh-li">役割 · あなたの役割（メンバー, リーダー）</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-ex');
      }, wait: 4000 },
      { line: shAt('業務内容'), say: '各職歴の下に<b>短い箇条書き</b>でしたことを書きます：システム、ツール、一緒に働いた人。', run: function (a) {
        shSet(a, { bul: true, on: [1] });
        shEx(a, '業務内容 · したこと', '<div class="jjh-li">・ + 名詞の形、長い文にしない</div><div class="jjh-li">ツール名を書く：Java, Spring Boot</div><div class="jjh-li">人に関わる仕事も：レビュー, 育成</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('実績'), say: J.f('数字のある<b>実績</b>の行を加えます：応答時間 {0}ms → {1}ms、<b>{2}%</b>の改善。', SH_MS[0], SH_MS[1], shCut), run: function (a) {
        shSet(a, { bul: true, res: true, on: [1] });
        shEx(a, '実績 · 結果', '<div class="jjh-brow"><b>前</b><div class="jjh-bar red"><i style="width:100%"></i><span>' + SH_MS[0] + 'ms</span></div></div>' +
          '<div class="jjh-brow"><b>後</b><div class="jjh-bar green"><i style="width:' + (SH_MS[1] / SH_MS[0] * 100) + '%"></i><span>' + SH_MS[1] + 'ms</span></div></div>' +
          '<div class="jjh-li">(' + SH_MS[0] + ' − ' + SH_MS[1] + ') ÷ ' + SH_MS[0] + ' = <b>' + shCut + '%</b></div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-ex');
      }, wait: 4200 },
      { line: shAt('スキル'), say: '<b>スキル</b>の欄には<b>この</b>求人に合うものを年数つきで書きます。アンナは必須の2つ、Java と N2 を入れます。', run: function (a) {
        shSet(a, { bul: true, res: true, on: [3] });
        shEx(a, '求人に合わせる', '<div class="jjh-li jjh-yes">✓ 必須 Java 3年以上 → Java 7年</div><div class="jjh-li jjh-yes">✓ 必須 日本語 N2 → 日本語 N2</div><div class="jjh-li">順番：求人が求めるものを先に</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-ex');
      }, wait: 4000 },
      { line: shAt('自己PR'), say: '最後に短い<b>自己PR</b>：上の実績に裏付けられた強みを1つ。書き方は次のレッスンで学びます。', run: function (a) {
        shSet(a, { bul: true, res: true, on: [4] });
        shEx(a, '自己PR · 強みを1つ', '<div class="jjh-li">強みは5つでなく1つ</div><div class="jjh-li">裏付け：すでに書いた実績</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-s4 jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('逆編年体'), say: '<b>編年体</b>は古い仕事から、<b>逆編年体</b>は新しい仕事から書きます。新しい順なら今のレベルがすぐ伝わります。', run: function (a) {
        shSet(a, { bul: true, res: true, old: true, on: [1, 2] });
        shEx(a, '編年体 ⇄ 逆編年体', '<div class="jjh-li">編年体 hennentai · 古い順、成長が見える</div><div class="jjh-li jjh-yes">逆編年体 gyaku-hennentai · 新しい順、今のレベルが見える</div><div class="jjh-li">キャリア式 · スキルやプロジェクトごとにまとめる</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-s4 jjh-sh-ex');
      }, wait: 4400 },
      { line: shAt('# まとめ', '▸'), say: 'まとめ：履歴書は<b>事実</b>を伝え、職務経歴書は数字を使って<b>相手のために何ができるか</b>を示します。', run: function (a) {
        shSet(a, { bul: true, res: true });
        shEx(a, 'チェックリスト', '<div class="jjh-li jjh-yes">✓ 最初に要約</div><div class="jjh-li jjh-yes">✓ チームの人数と役割</div><div class="jjh-li jjh-yes">✓ 職歴ごとに数字を1つ</div><div class="jjh-li jjh-yes">✓ スキルが求人に合う</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-s4 jjh-sh-ex jjh-sh-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Achievements with numbers ======================= */
  var nuCode = [
    '# 実績 jisseki · 主張でなく、示す',
    '✗ 「頑張りました」 · 読む人が確かめられることが何もない',
    '状況 · 状況',
    '課題 · 問題',
    '行動 · 自分がしたこと',
    '結果 · 結果を数字で',
    '計算 · 40分 → 25分: (40 − 25) ÷ 40 = 37.5%',
    '規模 · 15分 × 1,200件 = 18,000分 = 月300時間',
    '数字がない? · 人数、頻度、規模を数える',
    '',
    '# まとめ · ポイント',
    '▸ 1行で：行動 + 結果 (数字)'
  ];
  var nuAt = J.finder(nuCode, 'jjh-numbers');
  var NU_B = 40, NU_A = 25, NU_N = 1200;
  var nuCut = (NU_B - NU_A) / NU_B * 100;
  var nuMin = (NU_B - NU_A) * NU_N, nuHrs = nuMin / 60;
  check(nuCut === 37.5 && nuMin === 18000 && nuHrs === 300, 'numbers data');
  check(nuCode[6].indexOf(nuCut + '%') >= 0 && nuCode[7].indexOf(nuHrs + '時間') >= 0, 'numbers notes');
  /* STAR cards: [key, English, Japanese, English meaning, tone] */
  var NU_C = [
    ['状況', '状況', '月' + J.yen(NU_N) + '件の受注を手で入力', '月1,200件の受注を手で入力', 'gray'],
    ['課題', '課題', '1件' + NU_B + '分かかり、残業が多い', '1件40分、残業が多い', 'red'],
    ['行動', '行動', '入力をPythonで自動化し、チェック表を作成', 'Pythonで入力を自動化し、チェック表を作成', 'blue'],
    ['結果', '結果', '1件' + NU_A + '分に短縮', '1件25分に短縮', 'green']
  ];
  var NU_ALL = ['jjh-nu-vg', 'jjh-nu-c0', 'jjh-nu-c1', 'jjh-nu-c2', 'jjh-nu-c3', 'jjh-nu-br', 'jjh-nu-sc', 'jjh-nu-nn', 'jjh-nu-fs', 'jjh-nu-moral'];
  var nuCards = function (n) { return NU_C.slice(0, n).map(function (c, k) { return 'jjh-nu-c' + k; }).join(' '); };
  var nuBars = function (a, on) {
    a.css('jjh-nu-b0', 'width', on ? '100%' : '0%');
    a.css('jjh-nu-b1', 'width', on ? (NU_A / NU_B * 100) + '%' : '0%');
  };
  S.push({
    level: 'mid', id: 'jjh-numbers', title: '数字で示す実績', pillar: '書類', file: 'jisseki.md',
    tag: '「頑張りました」を<b>確かめられる結果</b>に変えます：状況、課題、行動、そして数字。',
    code: nuCode.join('\n'),
    html:
      I('jjh-nu-vg', 20, 14, '<div class="hd">✗ 結果ではなく主張</div>' + jp('受注処理の改善を頑張りました。', 'juchū shori no kaizen o ganbarimashita', '“I worked hard on improving order processing.”'), { w: 760, cls: 'card red hidden' }) +
      NU_C.map(function (c, k) {
        return I('jjh-nu-c' + k, 20 + k * 193, 112, '<div class="hd">' + c[0] + ' · ' + c[1] + '</div>' + jp(c[2], '', c[3]), { w: 182, cls: 'card jjh-star ' + c[4] + ' hidden' });
      }).join('') +
      I('jjh-nu-br', 20, 254, '<div class="hd">1件あたりの時間</div>' +
        '<div class="jjh-brow"><b>前</b><div class="jjh-bar red"><i id="jjh-nu-b0"></i><span>' + NU_B + '分</span></div></div>' +
        '<div class="jjh-brow"><b>後</b><div class="jjh-bar green"><i id="jjh-nu-b1"></i><span>' + NU_A + '分</span></div></div>' +
        '<div class="jjh-li">(' + NU_B + ' − ' + NU_A + ') ÷ ' + NU_B + ' = <b>' + nuCut + '%</b> 短縮</div>', { w: 370, cls: 'card gray hidden' }) +
      I('jjh-nu-sc', 410, 254, '<div class="hd">規模 · 1か月あたり</div><div class="jjh-li">' + (NU_B - NU_A) + '分の短縮 × ' + J.yen(NU_N) + '件</div><div class="jjh-li">= ' + J.yen(nuMin) + '分</div><div class="jjh-li jjh-yes"><b>= ' + nuHrs + '時間</b> / 月</div>', { w: 370, cls: 'card green hidden' }) +
      I('jjh-nu-nn', 20, 254, '<div class="hd">はっきりした数字がない？ 何かを数える</div><div class="row"><span class="chip blue">チーム5名</span><span class="chip blue">週2回</span><span class="chip blue">取引先30社</span><span class="chip blue">新人3名を指導</span></div>', { w: 760, cls: 'card blue hidden' }) +
      I('jjh-nu-fs', 20, 254, '<div class="hd">✓ 職務経歴書に書く1行</div>' + jp('受注入力を自動化し、1件あたり' + NU_B + '分→' + NU_A + '分（' + nuCut + '%削減）、月' + nuHrs + '時間の作業を削減しました。', '', '“I automated order input: ' + NU_B + ' → ' + NU_A + ' minutes per order (−' + nuCut + '%), saving ' + nuHrs + ' hours of work a month.”'), { w: 760, cls: 'card green hidden' }) +
      J.moral('jjh-nu-moral', '1行で：したこと + 数字で示す結果'),
    steps: [
      { line: nuAt('# 実績', '✗'), say: '「頑張りました」は<b>主張</b>です。読む人は確かめることも、他の人と比べることもできません。', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg'); a.flash('jjh-nu-vg', 'shake');
      }, wait: 3600 },
      { line: nuAt('状況'), say: '4つの部分で組み立て直します。まず<b>状況</b>：月1,200件の受注を手で入力していました。', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(1));
      }, wait: 3400 },
      { line: nuAt('課題'), say: J.f('次に<b>課題</b>：1件に{0}分かかり、残業が生まれていました。', NU_B), run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(2));
      }, wait: 3400 },
      { line: nuAt('行動'), say: '次に<b>行動</b>：チームではなく<b>自分</b>がしたこと。アンナは入力を自動化し、チェック表を作りました。', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(3));
      }, wait: 3600 },
      { line: nuAt('結果'), say: J.f('最後に<b>結果</b>を数字で：1件{0}分。', NU_A), run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4));
      }, wait: 3200 },
      { line: nuAt('計算'), say: J.f('前と後を<b>割合</b>にします：({0} − {1}) ÷ {2} = 1件あたり<b>{3}%</b>の短縮。', NU_B, NU_A, NU_B, nuCut), run: function (a) {
        paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4) + ' jjh-nu-br'); nuBars(a, true);
      }, wait: 4000 },
      { line: nuAt('規模'), say: J.f('さらに<b>規模</b>を示します：{0}分 × {1}件 = 毎月<b>{2}時間</b>の作業を削減。', NU_B - NU_A, J.yen(NU_N), nuHrs), run: function (a) {
        paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4) + ' jjh-nu-br jjh-nu-sc'); nuBars(a, true);
      }, wait: 4000 },
      { line: nuAt('数字がない'), say: 'はっきりした結果の数字がない？ <b>何かを数えます</b>：チームの人数、頻度、取引先の数、指導した人数。', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4) + ' jjh-nu-nn');
      }, wait: 3800 },
      { line: nuAt('# まとめ', '▸'), say: 'こうして主張は<b>1行</b>になります：したこと + 数字で示す結果。', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, nuCards(4) + ' jjh-nu-fs jjh-nu-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 7. Motivation and self-PR ======================= */
  var prCode = [
    '# 志望動機 shibō dōki · なぜこの会社か',
    '結論 · 最初に1文で',
    '理由 · 引かれる点：製品、ユーザー、価値観',
    '経験 · 合っている自分の経験',
    '貢献 · 相手のためにすること',
    '貴社 · 書くとき / 御社 · 話すとき',
    '✗ 「勉強させていただきたい」 · 与えるのではなく、もらう話',
    '# 自己PR jiko PR · 強みを1つ',
    '強み → エピソード → 活かし方 · 強み → 話 → 使い方',
    '',
    '# まとめ · ポイント',
    '▸ 結論を先に、次に裏付け、最後に貢献'
  ];
  var prAt = J.finder(prCode, 'jjh-pr');
  /* slots: [key, English label, sentence, English, tone] */
  var PR_S = [
    ['結論', '結論', '旅行予約を「待たせない」仕組みづくりに挑戦したく、貴社を志望しました。', '“I applied because I want to build booking systems that never keep people waiting.”', 'blue'],
    ['理由', '理由', '地方の小さな宿でも使えるという貴社の設計方針に共感しています。', '“I share your aim of designing for small inns in the regions too.”', 'purple'],
    ['経験', '経験', '現職では予約APIの応答時間を75%短縮しました。', '“In my current job I cut booking API response time by 75%.”', 'amber'],
    ['貢献', '貢献', 'この経験を活かし、繁忙期にも止まらないシステムづくりに貢献したいと考えています。', '“I want to use this to help build systems that stay up in peak season.”', 'green']
  ];
  check(PR_S.length === 4 && PR_S[2][2].indexOf('75%') >= 0, 'pr data');
  var PR_ALL = ['jjh-pr-q', 'jjh-pr-s0', 'jjh-pr-s1', 'jjh-pr-s2', 'jjh-pr-s3', 'jjh-pr-ex', 'jjh-pr-ws', 'jjh-pr-ch', 'jjh-pr-moral'];
  var prFill = function (a, upto, on) {
    PR_S.forEach(function (s, k) {
      a.text('jjh-pr-t' + k, k < upto ? jp(s[2], '', s[3]) : '<span class="jjh-sm">…</span>');
      if (k === on) a.add('jjh-pr-s' + k, 'jjh-on'); else a.rm('jjh-pr-s' + k, 'jjh-on');
    });
  };
  var prEx = function (a, hd, body) { a.text('jjh-pr-ex', '<div class="hd">' + hd + '</div>' + body); };
  var PR_SL = 'jjh-pr-q jjh-pr-s0 jjh-pr-s1 jjh-pr-s2 jjh-pr-s3 jjh-pr-ex';
  S.push({
    level: 'mid', id: 'jjh-pr', title: '志望動機と自己PR', pillar: '書類', file: 'shibo-doki.md',
    tag: '強い<b>志望動機</b>は 結論 → 理由 → 経験 → 貢献 の順。<b>自己PR</b>は裏付けのある強みを1つ。',
    code: prCode.join('\n'),
    html:
      I('jjh-pr-q', 20, 10, '<div class="hd">面接官 · 質問</div>' + jp('なぜ当社を志望されたのですか。', 'naze tōsha o shibō sareta no desu ka', '“Why did you apply to our company?”'), { w: 566, cls: 'card gray hidden' }) +
      PR_S.map(function (s, k) {
        return I('jjh-pr-s' + k, 20, 106 + k * 72, '<b>' + s[0] + '<br><span class="jjh-sm">' + s[1] + '</span></b><div id="jjh-pr-t' + k + '"></div>', { w: 566, cls: 'card jjh-slot ' + s[4] + ' hidden' });
      }).join('') +
      I('jjh-pr-ex', 600, 10, '', { w: 180, cls: 'card blue hidden' }) +
      I('jjh-pr-ws', 20, 106, '<div class="hd">もらうのではなく、与える</div>' +
        '<div class="jjh-li jjh-no">✗ ' + jp('貴社で勉強させていただきたいです。', 'kisha de benkyō sasete itadakitai desu', '“I would like to learn at your company.” → sounds like you take') + '</div>' +
        '<div class="jjh-li jjh-yes">✓ ' + jp('現職で培った性能改善の経験で、貴社の予約基盤に貢献したいです。', '', '“I want to contribute to your booking platform with my performance work.” → you give') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('jjh-pr-ch', 20, 106, '<div class="hd">自己PR · 3段階で強みを1つ</div><div class="jjh-chain">' +
        '<div>' + jp('強み', 'tsuyomi', '強み') + '<div class="jjh-sm">数字で課題を見つける力</div></div><span>→</span>' +
        '<div>' + jp('エピソード', 'episōdo', 'エピソード') + '<div class="jjh-sm">応答時間を測り、遅いSQLを特定して75%短縮</div></div><span>→</span>' +
        '<div>' + jp('活かし方', 'ikashikata', 'どう活かすか') + '<div class="jjh-sm">貴社でも計測から改善を進めます</div></div></div>', { w: 520, cls: 'card amber hidden' }) +
      J.moral('jjh-pr-moral', '結論を先に、次に裏付け、最後に何を与えるか'),
    steps: [
      { line: prAt('# 志望動機'), say: 'どの面接でも<b>なぜ当社か</b>を聞かれます。答えは決まった順の4つの部分でできています。', run: function (a) {
        prFill(a, 0, -1);
        prEx(a, '4つの要素', '<div class="jjh-li">結論 → 理由 → 経験 → 貢献</div><div class="jjh-li">同じ文章が書類でも面接でも使える</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3400 },
      { line: prAt('結論'), say: '<b>結論</b>から始めます：質問に答える1文です。日本の読み手は要点が先に来ることを期待します。', run: function (a) {
        prFill(a, 1, 0);
        prEx(a, '結論 · 要点', '<div class="jjh-li">〜したく、貴社を志望しました</div><div class="jjh-li">1文で、経緯はまだ書かない</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3800 },
      { line: prAt('理由'), say: '次に<b>理由</b>：製品、ユーザー、働き方など、<b>この</b>会社ならではのこと。', run: function (a) {
        prFill(a, 2, 1);
        prEx(a, '理由 · なぜその会社か', '<div class="jjh-li">具体的に：どの会社にも言えることは避ける</div><div class="jjh-li">ウェブサイト、求人、製品から</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3800 },
      { line: prAt('経験'), say: '次に合っている<b>経験</b>を、職務経歴書にある数字と一緒に。', run: function (a) {
        prFill(a, 3, 2);
        prEx(a, '経験 · 裏付け', '<div class="jjh-li">書類と同じ数字を使う</div><div class="jjh-li">現職 = 今の仕事 · 前職 = 前の仕事</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3600 },
      { line: prAt('貢献'), say: '最後は<b>貢献</b>：その経験を使って相手のために何をするか。', run: function (a) {
        prFill(a, 4, 3);
        prEx(a, '貢献 · 与えるもの', '<div class="jjh-li">〜を活かし、〜に貢献したいと考えています</div><div class="jjh-li">自分の過去と相手の未来をつなぐ</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3800 },
      { line: prAt('貴社'), say: '細かい点：書類では<b>貴社</b>（kisha）、面接では<b>御社</b>（onsha）と言います。どちらも「あなたの会社」です。', run: function (a) {
        prFill(a, 4, 0);
        prEx(a, '“your company”', '<div class="jjh-li">' + jp('貴社', 'kisha', '書類やメールで') + '</div><div class="jjh-li">' + jp('御社', 'onsha', '話すとき') + '</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 4000 },
      { line: prAt('✗'), say: '「勉強させていただきたい」は謙虚に聞こえますが、<b>もらいたい</b>という意味になります。中途採用で聞きたいのは何を<b>与えるか</b>です。', run: function (a) {
        prFill(a, 4, -1);
        prEx(a, 'なぜ大切か', '<div class="jjh-li">中途 = 即戦力（すぐに貢献できる）</div><div class="jjh-li">学びたいことは2番目の話としてなら良い</div>');
        paint(a, PR_ALL, 'jjh-pr-q jjh-pr-ws jjh-pr-ex');
      }, wait: 4200 },
      { line: prAt('# 自己PR', '強み'), say: '<b>自己PR</b>も同じ考え方です：<b>強み</b>を1つ、それを証明する話を1つ、そしてそこでどう活かすか。', run: function (a) {
        prFill(a, 4, -1);
        prEx(a, '自己PR', '<div class="jjh-li">強み · 5つでなく1つ</div><div class="jjh-li">エピソード · 数字つきで</div><div class="jjh-li">活かし方 · この会社で</div>');
        paint(a, PR_ALL, 'jjh-pr-q jjh-pr-ch jjh-pr-ex');
      }, wait: 4200 },
      { line: prAt('# まとめ', '▸'), say: 'まとめ：<b>結論を先に</b>、次に裏付け、最後に何を与えるか。書類と面接で同じ話をそろえましょう。', run: function (a) {
        prFill(a, 4, -1);
        prEx(a, 'チェックリスト', '<div class="jjh-li jjh-yes">✓ 1文目に要点</div><div class="jjh-li jjh-yes">✓ その会社ならでは</div><div class="jjh-li jjh-yes">✓ 数字が1つ</div><div class="jjh-li jjh-yes">✓ 貢献 で終わる</div>');
        paint(a, PR_ALL, PR_SL + ' jjh-pr-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-shokumu': {
      facts: [['職務経歴書 shokumu keirekisho', '自由形式の職務の記録、ふつうA4 1〜2枚'], ['職務要約', '経歴の要約、3〜4行'],
        ['業務内容 / 実績', 'したこと / その結果'], ['活かせる経験・知識・スキル', '新しい仕事で使える経験、知識、スキル'],
        ['編年体 / 逆編年体 / キャリア式', '古い順 / 新しい順 / スキルやプロジェクトごと']],
      pitfalls: ['履歴書の日付を写すだけ：読む人が知りたいのは、したことと成し遂げたことです。',
        'チームの成果を自分のものとして書く：自分の役割と担当を書きます。', 'どの会社にも同じ版：求人ごとにスキルの順番を入れ替えます。',
        '長い段落：短い箇条書きと空行を使います。'],
      uses: ['中途採用でエージェントが企業に送る、いちばん大事な書類。', '面接の答えのもと：面接官は1行ずつ質問します。'],
      interview: [{ q: '今のお仕事を1分で説明してください。', a: '職務要約の順で話します：年数と分野、今の会社とチーム、自分の役割、数字のある結果を1つ、そして次にやりたいこと。' }]
    },
    'jjh-numbers': {
      facts: [['実績 jisseki', '成し遂げたこと、結果'], ['状況・課題・行動・結果', '状況、課題、行動、結果（STAR の考え方）'],
        ['削減 / 短縮 / 向上', '減らす（費用、作業）/ 短くする（時間）/ 上げる（率、品質）'], ['工数', '作業にかかる人の時間']],
      pitfalls: ['基準のない割合だけ：37.5% だけでなく 40分→25分 も書きます。', '面接で説明できない数字：どう測ったかを必ず聞かれます。',
        'チームがしたことだけで、自分の行動を書かない。', '取引先の機密の数字を出す：丸めるか割合を使います。'],
      uses: ['職務経歴書のすべての職歴。', '強みや過去の仕事についての面接の答え。', '今の職場の評価面談。'],
      interview: [{ q: 'その改善はどう測りましたか。', a: '基準、方法、期間を言います：「前後それぞれ1か月、100件の平均時間を測りました。」' }]
    },
    'jjh-pr': {
      facts: [['志望動機 shibō dōki', 'その会社を志望する理由'], ['自己PR', '自分を売り込むこと：いちばんの強み'],
        ['貴社 / 御社', '“Your company” in writing / in speech'], ['現職 / 前職', '今の仕事 / 前の仕事'], ['貢献したい', '役に立ちたい']],
      pitfalls: ['どの会社にも当てはまる理由（「有名だから」）。', '結論ではなく生い立ちから話し始める。',
        '口で「貴社」と言う、または書類に「御社」と書く。', '裏付けのない強みを5つ並べる。話のある1つにしましょう。'],
      uses: ['履歴書の志望動機の欄。', '面接の最初の質問。', '求人サイトでの応募メッセージ。'],
      interview: [{ q: 'なぜ当社なのですか。他社でもできるのでは？', a: '結論 をくり返し、その会社ならではの理由（ユーザー、製品、やり方）を1つ挙げて、自分の経験とつなげます。' }]
    }
  });
})();
