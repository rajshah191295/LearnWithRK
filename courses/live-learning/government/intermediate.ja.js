/* Government & Public Services track: Intermediate lessons (level 'mid'):
 * My Number (the number vs the card), once-only and digital-by-default service design, and local-government
 * system standardisation on the Government Cloud (with this track's sample architecture diagram).
 * Uses the window.TGOV toolkit from core.js. Every step paints its full end state; all numbers come from
 * the fixed data below, with checks that throw if they drift. Facts about Japan are stated as of 2026.
 * People, places, companies and figures are fictional examples. CSS: intermediate.css (prefix tgov-). */
(function () {
  'use strict';
  var K = window.TGOV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];

  /* ======================= 4. My Number: the number vs the card ======================= */
  var N4 = K.notes('gov-my-number', [
    ['h', '# マイナンバー：2 つの別のもの'],
    ['', ''],
    ['h2', '# 番号'],
    ['num', '12 桁、住民 1 人に 1 つ、外国人住民にも'],
    ['use', '法律が認める場合だけ：社会保障、税、災害'],
    ['net', '機関は符号で記録をつなぐ。データはその場に残る'],
    ['', ''],
    ['h3', '# カード'],
    ['card', '任意の写真付き身分証。市区町村で申請'],
    ['chip', 'IC チップ：電子証明書 2 つ、税や医療の記録はなし'],
    ['uses', '健康保険、証明書、オンラインログイン、e-Tax'],
    ['phone', 'スマートフォンでもカード機能'],
    ['', ''],
    ['h4', '# 誤解と事実'],
    ['myth', '番号を知っていてもログインはできない'],
    ['renew', 'カード：成人は 10 年、証明書：5 年'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', '個人番号 kojin bangou · 個人番号'],
    ['j2', 'マイナンバーカード · マイナンバーカード'],
    ['j3', '電子証明書 denshi shoumeisho · 電子証明書']
  ]);
  var DIG4 = 12, CARDY4 = 10, CERTY4 = 5, PIN4 = 4;
  K.check(DIG4 === 12 && CARDY4 === 2 * CERTY4 && PIN4 === 4, 'gov-my-number');
  var NET4 = [['市', '税、児童手当', 'green', 40, 70], ['年金事務所', '公的年金', 'purple', 560, 70],
    ['医療保険者', '保険の記録', 'blue', 40, 260], ['税務署', '国税', 'amber', 560, 260]];
  var NN4 = K.ids('tgov-m1-n', 4), NW4 = K.ids('tgov-m1-w', 4);
  var OK4 = K.ids('tgov-m1-ok', 3), USE4 = K.ids('tgov-m1-u', 5), CH4 = ['tgov-m1-on', 'tgov-m1-off'];
  var ALL4 = NN4.concat(OK4, USE4, CH4, ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-card', 'tgov-m1-ccap', 'tgov-m1-no', 'tgov-m1-hub', 'tgov-m1-t0', 'tgov-m1-t1', 'tgov-m1-t2',
    'tgov-m1-phone', 'tgov-m1-thief', 'tgov-m1-gate', 'tgov-m1-ren', 'tgov-m1-moral']);
  var st4 = K.stepper({ all: ALL4, wires: NW4.concat(['tgov-m1-wt']) });
  var both4 = ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-card', 'tgov-m1-ccap'];
  var CHIPS4 = ['医療機関での健康保険', 'コンビニでの証明書交付', 'マイナポータルへのログイン', 'e-Tax での申告', '運転免許証（任意）'];
  S.push({
    level: 'mid', id: 'gov-my-number', title: 'マイナンバー：番号とカード', pillar: 'デジタル ID', file: 'my-number.md',
    tag: '<b>番号</b>は裏側で記録をつなぎ、<b>カード</b>は本人であることを証明します。この 2 つを混同すると、誤解の多くが生まれます。',
    code: N4.code,
    html: svg(NET4.map(function (n, k) {
        var x = n[3] < 300 ? 240 : 560, y = n[4] + 45;
        return wire('tgov-m1-w' + k, 'M ' + x + ' ' + y + ' L ' + (x < 400 ? 300 : 500) + ' ' + (y < 200 ? 170 : 220), { marker: 'none' });
      }).join('') + wire('tgov-m1-wt', 'M 250 300 L 452 300', {})) +
      cap('tgov-m1-ncap', 30, 52, 340, '番号（個人番号）') +
      I('tgov-m1-num', 30, 76, '<div class="tgov-digits">•••• •••• 4271</div><small>' + fm('{0} 桁 · 住民票に記載', DIG4) + '</small>', { w: 340, h: 110, cls: 'tgov-node purple hidden' }) +
      cap('tgov-m1-ccap', 430, 52, 340, 'カード（マイナンバーカード）') +
      I('tgov-m1-card', 430, 76, '<div class="tgov-idc"><i class="tgov-photo"></i><div><b>森 愛子</b><small>' + fm('有効期間 {0} 年', CARDY4) + '</small></div><i class="tgov-chipic"></i></div>', { w: 340, h: 110, cls: 'tgov-node blue hidden' }) +
      tag('tgov-m1-t0', 30, 210, 340, '1 人 1 つ、生涯使う', 'purple') +
      tag('tgov-m1-t1', 30, 250, 340, '外国人住民にも付番', 'purple') +
      tag('tgov-m1-t2', 30, 290, 340, '漏えいして悪用のおそれがあるときだけ変更', 'purple') +
      ['社会保障', '税', '災害対応'].map(function (t, k) { return tag('tgov-m1-ok' + k, 30, 210 + k * 40, 230, t, 'green'); }).join('') +
      tag('tgov-m1-no', 30, 330, 340, '<s>スポーツジムの入会手続き</s> · 認められない', 'red') +
      I('tgov-m1-hub', 300, 150, '<b>情報提供ネットワーク</b><small>番号ではなく符号でやり取り</small>', { w: 200, h: 90, cls: 'tgov-node gray hidden' }) +
      NET4.map(function (n, k) { return node('tgov-m1-n' + k, n[3], n[4], 200, 90, '<b>' + n[0] + '</b><small>' + n[1] + '</small>', n[2]); }).join('') +
      I('tgov-m1-on', 430, 206, hd('IC チップにあるもの') + li('氏名、住所、生年月日、性別', 'tgov-yes') + li('署名用電子証明書', 'tgov-yes') + li('利用者証明用電子証明書', 'tgov-yes'), { w: 340, cls: 'card green tgov-side hidden' }) +
      I('tgov-m1-off', 30, 206, hd('IC チップにないもの') + li('税の記録', 'tgov-no') + li('病歴', 'tgov-no') + li('所得や年金の額', 'tgov-no'), { w: 340, cls: 'card red tgov-side hidden' }) +
      CHIPS4.map(function (t, k) { return tag('tgov-m1-u' + k, k < 3 ? 30 : 430, 210 + (k % 3) * 44, 340, t, 'blue'); }).join('') +
      node('tgov-m1-phone', 430, 210, 340, 90, '<b>スマートフォンでカード機能</b><small>Android は 2023 年から · iPhone は 2025 年から</small>', 'green') +
      node('tgov-m1-thief', 30, 260, 220, 80, '<b>詐欺師</b><small>12 桁を知っている</small>', 'red') +
      node('tgov-m1-gate', 456, 260, 314, 80, '<b>オンラインログイン</b><small>' + fm('カードの証明書 + {0} 桁の暗証番号が必要', PIN4) + '</small>', 'green') +
      tag('tgov-m1-ren', 30, 340, 740, fm('カードの更新は <b>{0} 年</b>ごと（成人）· 証明書の更新は <b>{1} 年</b>ごと', CARDY4, CERTY4), 'amber') +
      K.moral('tgov-m1-moral', 0, 400, 800, '番号は記録をつなぎ、カードは本人を証明する'),
    steps: [
      st4({ line: N4.at('h', 'h2', 'num'), say: fm('外国人住民を含め、日本に住民票があるすべての人が<b>{0} 桁の番号</b>を持っています。生涯使うことが前提です。', DIG4),
        on: ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-t0', 'tgov-m1-t1', 'tgov-m1-t2'] }),
      st4({ line: N4.at('use'), say: '番号は<b>法律が認める</b>場合だけ使えます。社会保障、税、災害対応です。番号を求めるスポーツジムはルール違反です。',
        on: ['tgov-m1-num', 'tgov-m1-ncap', 'tgov-m1-no'].concat(OK4), run: function (a) { a.flash('tgov-m1-no'); }, wait: 4000 }),
      st4({ line: N4.at('net'), say: '機関は 1 つの大きなデータベースを共有していません。それぞれが自分のデータを持ち、<b>番号ではなく符号</b>でやり取りするネットワークを通じて照会します。',
        on: NN4.concat(['tgov-m1-hub']), w: NW4, run: function (a) {
          a.send('tgov-m1-n0', 'tgov-m1-hub', '符号');
          a.later(700, function () { a.send('tgov-m1-hub', 'tgov-m1-n2', '符号'); });
          a.later(1400, function () { a.send('tgov-m1-n2', 'tgov-m1-n0', '回答'); });
        }, wait: 4400 }),
      st4({ line: N4.at('h3', 'card'), say: '<b>カード</b>は別のものです。申請して受け取る任意の写真付き身分証で、番号は裏面に記載されています。',
        on: both4, run: function (a) { a.flash('tgov-m1-card'); } }),
      st4({ line: N4.at('chip'), say: 'IC チップには基本情報と<b>2 つの電子証明書</b>があります。文書の署名用とログイン用です。税や医療の記録は入っていません。',
        on: both4.concat(CH4), wait: 4200 }),
      st4({ line: N4.at('uses'), say: 'カードで多くのことができます。医療機関での健康保険、コンビニでの証明書、<b>マイナポータル</b>と e-Tax、そして任意で運転免許証です。',
        on: both4.concat(USE4), wait: 4200 }),
      st4({ line: N4.at('phone'), say: 'カード機能は<b>スマートフォン</b>でも使えます。Android は 2023 年から、iPhone は 2025 年からです。スマホは自分の証明書を持ちます。',
        on: both4.concat(['tgov-m1-phone']) }),
      st4({ line: N4.at('h4', 'myth'), say: 'よくある不安は「誰かに番号を知られた」。それだけでは何も開きません。ログインには<b>カードの証明書と暗証番号</b>が必要です。',
        on: both4.concat(['tgov-m1-thief', 'tgov-m1-gate']), w: 'tgov-m1-wt', run: function (a) {
          K.tone(a, 'tgov-m1-gate', 'green');
          a.send('tgov-m1-thief', 'tgov-m1-gate', '4271', 'tgov-pk-bad');
          a.later(900, function () { a.flash('tgov-m1-gate'); });
        }, wait: 4200 }),
      st4({ line: N4.at('renew', 'h5', 'j1', 'j2', 'j3'), say: fm('カードは成人で <b>{0} 年</b>、証明書は {1} 年有効です。システムは更新の波に備える必要があります。番号はつなぎ、カードは証明する、と覚えましょう。', CARDY4, CERTY4),
        on: both4.concat(['tgov-m1-ren', 'tgov-m1-moral']), wait: 4200 })
    ]
  });

  /* ======================= 5. Once-only and digital by default ======================= */
  var N5 = K.notes('gov-once-only', [
    ['h', '# ワンスオンリーとデジタル原則'],
    ['case', '事例：愛子さんが子ども 2 人と引っ越す'],
    ['', ''],
    ['h2', '# 3 つの原則（デジタル手続法、2019 年）'],
    ['p1', '1. デジタルファースト：手続き全体をオンラインで完結'],
    ['p2', '2. ワンスオンリー：持っているデータを二度と求めない'],
    ['p3', '3. コネクテッド・ワンストップ：関連手続きを一か所で'],
    ['', ''],
    ['h3', '# 効果を測る'],
    ['kpi', '書類数、来庁回数、所要時間、再入力項目、オンライン率'],
    ['', ''],
    ['h4', '# 誰一人取り残さない'],
    ['help', '原則デジタル、でもデジタルだけにしない'],
    ['', ''],
    ['h5', '# 日本語の用語'],
    ['j1', 'デジタルファースト · デジタルファースト'],
    ['j2', 'ワンスオンリー · ワンスオンリー'],
    ['j3', '転出届 / 転入届 · 転出届 / 転入届']
  ]);
  /* Aiko's move (fictional): [form, fields typed before, fields typed after, status after] */
  var F5 = [
    ['転出届', 6, 6, 'online'],
    ['転入届', 6, 0, 'visit'],
    ['カードの住所変更', 4, 0, 'visit'],
    ['健康保険', 6, 0, 'auto'],
    ['児童手当', 6, 0, 'auto'],
    ['転校手続き', 5, 0, 'auto'],
    ['水道とごみ', 4, 0, 'auto'],
    ['犬の登録', 4, 0, 'auto']
  ];
  var B5 = K.sum(F5.map(function (f) { return f[1]; })), A5 = K.sum(F5.map(function (f) { return f[2]; }));
  /* KPIs before / after: [label, before, after] */
  var KP5 = [['記入した書類', 8, 3], ['窓口への来庁', 2, 1], ['所要時間（分）', 240, 70], ['再入力した項目', B5, A5]];
  var KPP5 = KP5.map(function (k) { return Math.round(100 * (k[1] - k[2]) / k[1]); });
  K.check(B5 === 41 && A5 === 6 && KPP5.join() === '63,50,71,85', 'gov-once-only');
  var FR5 = K.ids('tgov-m2-f', 8), FC5 = K.ids('tgov-m2-c', 8);
  var KL5 = K.ids('tgov-m2-kl', 4), KB5 = K.ids('tgov-m2-kb', 4), KA5 = K.ids('tgov-m2-ka', 4);
  var ALL5 = FR5.concat(FC5, KL5, KB5, KA5, ['tgov-m2-trip', 'tgov-m2-tot', 'tgov-m2-side', 'tgov-m2-kc', 'tgov-m2-moral']);
  var st5 = K.stepper({ all: ALL5, side: 'tgov-m2-side' });
  var FY5 = function (k) { return 56 + k * 38; };
  var rows5 = FR5.concat(FC5, ['tgov-m2-tot']);
  /* paint the form rows for a stage: 0 before, 1 digital first, 2 once only, 3 one-stop / visit */
  var forms5 = function (a, stage) {
    var typed = 0;
    F5.forEach(function (f, k) {
      var t = 'gray', n = f[1], st = f[3];
      if (stage >= 1 && st === 'online') t = 'blue';
      if (stage >= 2) { n = f[2]; if (st === 'auto') t = 'green'; }
      if (stage >= 3 && st === 'visit') t = 'amber';
      typed += n;
      K.tone(a, 'tgov-m2-f' + k, t);
      a.text('tgov-m2-c' + k, n ? fm('{0} 項目', n) : '事前入力済み');
      K.tone(a, 'tgov-m2-c' + k, n ? (stage >= 1 && st === 'online' ? 'blue' : 'gray') : 'green');
    });
    a.text('tgov-m2-tot', fm('入力した項目：<b>{0}</b>', typed));
    return typed;
  };
  var KX5 = 560, KPX5 = 200;
  var kpis5 = function (a, after) {
    KP5.forEach(function (k, i) {
      var max = k[1];
      K.width(a, 'tgov-m2-kb' + i, KPX5);
      K.width(a, 'tgov-m2-ka' + i, after ? Math.max(30, KPX5 * k[2] / max) : 0);
    });
  };
  S.push({
    level: 'mid', id: 'gov-once-only', title: 'ワンスオンリーとデジタル原則', pillar: 'サービスデザイン', file: 'once-only.md',
    tag: '住民は<b>行政に同じ情報を一度だけ伝え</b>、オンラインで完結できるべきです。必要な人には手助けを用意します。',
    code: N5.code,
    html: F5.map(function (f, k) {
        return I('tgov-m2-f' + k, 30, FY5(k), f[0], { w: 230, h: 32, cls: 'tgov-row gray hidden' }) +
          I('tgov-m2-c' + k, 268, FY5(k), '', { w: 100, h: 32, cls: 'tgov-cell gray hidden' });
      }).join('') +
      cap('tgov-m2-tot', 30, 364, 340, '') +
      tag('tgov-m2-trip', 30, 20, 340, '来庁 2 回 · 窓口 5 か所 · 約 4 時間', 'red') +
      I('tgov-m2-side', 400, 56, '', { w: 370, cls: 'card gray tgov-side hidden' }) +
      cap('tgov-m2-kc', 400, 56, 370, '導入前（灰色）と導入後（緑）') +
      KP5.map(function (k, i) {
        var y = 92 + i * 66;
        return I('tgov-m2-kl' + i, 400, y, k[0], { w: 150, h: 26, cls: 'tgov-blab hidden' }) +
          I('tgov-m2-kb' + i, KX5, y - 2, '<span>' + k[1] + '</span>', { w: KPX5, h: 24, cls: 'tgov-bar gray hidden' }) +
          I('tgov-m2-ka' + i, KX5, y + 26, '<span>' + fm('{0} · −{1}%', k[2], KPP5[i]) + '</span>', { w: 0, h: 24, cls: 'tgov-bar green hidden' });
      }).join('') +
      K.moral('tgov-m2-moral', 0, 400, 800, '一度だけ聞き、オンラインで完結し、手助けを残す'),
    steps: [
      st5({ line: N5.at('h', 'case'), say: '愛子さんは子ども 2 人と新しい町に引っ越します。従来のやり方では<b>書類 8 枚</b>、来庁 2 回、窓口 5 か所、約 4 時間かかります。',
        on: FR5.concat(['tgov-m2-trip']), side: ['以前', '旧市：転出届', '新しい町：転入届、そして窓口を次々に', '同じ氏名と住所を何度も書く'],
        run: function (a) { forms5(a, 0); } }),
      st5({ line: N5.at('case'), say: fm('入力した項目を数えると <b>{0}</b>。行政がすでに持っている同じ氏名、住所、生年月日がほとんどです。', B5),
        on: rows5.concat(['tgov-m2-trip']), side: ['隠れたコスト', '住民の時間', '職員による紙の再入力', '後で記録を壊す書き間違い'],
        run: function (a) { forms5(a, 0); a.flash('tgov-m2-tot'); } }),
      st5({ line: N5.at('h2', 'p1'), say: '<b>デジタルファースト</b>：転出届はマイナポータルでオンライン提出し、カードで署名します。旧市に行く必要はありません。',
        on: rows5, side: ['デジタルファースト', '手続き全体をオンラインで', 'カードの証明書で署名', '印刷も押印も不要'],
        run: function (a) { forms5(a, 1); a.flash('tgov-m2-f0'); } }),
      st5({ line: N5.at('p2'), say: fm('<b>ワンスオンリー</b>：新しい町が愛子さんの情報を受け取るので、後の書類は事前入力済みです。入力項目は {0} から <b>{1}</b> に減ります。', B5, A5),
        on: rows5, side: ['ワンスオンリー', '行政が持つデータを再利用', '法的根拠がある場合だけ', '決定の前に職員が確認'],
        run: function (a) { forms5(a, 2); a.flash('tgov-m2-tot'); }, wait: 4200 }),
      st5({ line: N5.at('p3'), say: '<b>コネクテッド・ワンストップ</b>：新しい町への 1 回の予約来庁で、転入届とカードの更新をまとめて済ませます。',
        on: rows5, side: ['コネクテッド・ワンストップ', '関連手続きを一か所で', '来庁をオンラインで予約', '他の課に自動で連絡'],
        run: function (a) { forms5(a, 3); } }),
      st5({ line: N5.at('p3'), say: 'それでも 1 回の来庁は必要です。カードの IC チップは<b>対面で</b>更新しなければなりません。良い設計は、残る手間を正直に示します。',
        on: rows5, side: ['まだ対面が必要', 'カードの住所と IC チップの更新', '窓口での本人確認', '来庁を短く設計する'],
        run: function (a) { forms5(a, 3); a.flash('tgov-m2-f1'); a.flash('tgov-m2-f2'); } }),
      st5({ line: N5.at('h3', 'kpi'), say: '変化を測ります。書類数、来庁回数、所要時間、再入力項目。最大の成果は<b>再入力した項目</b>で、85% 減りました。',
        on: KL5.concat(KB5, KA5, ['tgov-m2-kc']), run: function (a) { kpis5(a, true); }, wait: 4200 }),
      st5({ line: N5.at('h4', 'help'), say: '原則デジタル、でも<b>デジタルだけにはしません</b>。紙と窓口は残し、高齢の住民やスマホを持たない人を職員が手助けします。',
        on: rows5, side: ['誰一人取り残されない', '窓口でのデジタル手続き支援', '紙の選択肢を残す', 'やさしい日本語'],
        run: function (a) { forms5(a, 3); } }),
      st5({ line: N5.at('h5', 'j1', 'j2', 'j3'), say: '日本は 2019 年、この 3 原則を<b>デジタル手続法</b>に定めました。どんな行政サービスを設計するときもチェックリストとして使いましょう。',
        on: KL5.concat(KB5, KA5, ['tgov-m2-kc', 'tgov-m2-moral']), run: function (a) { kpis5(a, true); } })
    ]
  });

  /* ======================= 6. Standard systems and the Government Cloud ======================= */
  var N6 = K.notes('gov-standard-cloud', [
    ['h', '# 標準システムとガバメントクラウド'],
    ['', ''],
    ['h2', '# 従来のやり方'],
    ['old', '各市区町村：独自にカスタマイズしたシステム'],
    ['cost', '法改正 1 回に、何度も費用を払う'],
    ['', ''],
    ['h3', '# 2021 年の標準化法'],
    ['twenty', '20 の基幹業務システムが国の標準に従う'],
    ['data', '共通のデータと連携ルール：ベンダーを替えられる'],
    ['', ''],
    ['h4', '# 構成例'],
    ['cloud', 'アプリはガバメントクラウドで動く'],
    ['net', '市のネットワークは三層に分離'],
    ['', ''],
    ['h5', '# スケジュールと費用'],
    ['date', '目標：2025 年度末（2026 年 3 月）まで'],
    ['late', '難しいケースは後の期限が認められた'],
    ['money', '目標：運用経費を 2018 年度比 3 割削減'],
    ['', ''],
    ['h6', '# 日本語の用語'],
    ['j1', '自治体システム標準化 · 自治体システム標準化'],
    ['j2', 'ガバメントクラウド · ガバメントクラウド'],
    ['j3', '標準仕様書 · 標準仕様書']
  ]);
  var B6 = ['住民基本台帳', '戸籍', '戸籍の附票', '印鑑登録', '選挙人名簿管理',
    '固定資産税', '個人住民税', '法人住民税', '軽自動車税', '国民健康保険',
    '国民年金', '障害者福祉', '後期高齢者医療', '介護保険', '児童手当',
    '生活保護', '健康診断', '就学', '児童扶養手当', '子ども・子育て支援'];
  /* Hoshizora City running cost of the 20 systems, ¥M per year (fictional) */
  var BASE6 = 400, TARGET6 = Math.round(BASE6 * 0.7), AFTER6 = 430;
  var UP6 = Math.round(1000 * (AFTER6 - BASE6) / BASE6) / 10;
  K.check(B6.length === 20 && TARGET6 === 280 && UP6 === 7.5, 'gov-standard-cloud');
  var CITY6 = [['A 市', '独自システム', 'blue'], ['B 町', '独自システム', 'amber'], ['C 村', '独自システム', 'purple']];
  var CN6 = K.ids('tgov-m3-c', 3), SV6 = K.ids('tgov-m3-s', 3), BZ6 = K.ids('tgov-m3-z', 20);
  var AR6 = ['tgov-m3-reg', 'tgov-m3-res', 'tgov-m3-staff', 'tgov-m3-portal', 'tgov-m3-lan', 'tgov-m3-a0', 'tgov-m3-a1', 'tgov-m3-a2', 'tgov-m3-std', 'tgov-m3-csp', 'tgov-m3-ipn'];
  var CB6 = ['tgov-m3-cb0', 'tgov-m3-cb1', 'tgov-m3-cb2', 'tgov-m3-cbc'];
  var ALL6 = CN6.concat(SV6, BZ6, AR6, CB6, ['tgov-m3-law', 'tgov-m3-bill', 'tgov-m3-zc', 'tgov-m3-cl0', 'tgov-m3-cl1', 'tgov-m3-cl2', 'tgov-m3-side', 'tgov-m3-date', 'tgov-m3-late', 'tgov-m3-moral']);
  var AW6 = ['tgov-m3-w0', 'tgov-m3-w1', 'tgov-m3-w2', 'tgov-m3-w3', 'tgov-m3-w4', 'tgov-m3-w5'];
  var st6 = K.stepper({ all: ALL6, wires: AW6, side: 'tgov-m3-side' });
  var old6 = CN6.concat(SV6);
  var arch6 = AR6.slice();
  var CBX6 = 300, CBPX6 = 0.9;
  S.push({
    level: 'mid', id: 'gov-standard-cloud', title: '標準システムとガバメントクラウド', pillar: 'アーキテクチャ', file: 'standard-cloud.md',
    tag: '日本は 20 の基幹業務システムを、共通の<b>ガバメントクラウド</b>上の<b>国の標準</b>に移しています。基盤は標準化し、サービスで競う考え方です。',
    code: N6.code,
    html: svg(
        wire('tgov-m3-w0', 'M 150 102 L 186 102', {}) +
        wire('tgov-m3-w1', 'M 330 102 L 386 102', {}) +
        wire('tgov-m3-w2', 'M 150 272 L 186 272', {}) +
        wire('tgov-m3-w3', 'M 330 272 L 386 272', {}) +
        wire('tgov-m3-w4', 'M 586 160 L 606 160', { marker: 'none' }) +
        wire('tgov-m3-w5', 'M 258 304 L 258 340', {})) +
      CITY6.map(function (c, k) {
        return node('tgov-m3-c' + k, 40 + k * 250, 70, 220, 70, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', c[2]) +
          node('tgov-m3-s' + k, 40 + k * 250, 160, 220, 60, '<b>自前のサーバー室</b><small>自前のベンダー、自前の改修</small>', 'gray');
      }).join('') +
      tag('tgov-m3-law', 240, 250, 320, '国の法律が変わる', 'red') +
      tag('tgov-m3-bill', 140, 300, 520, '各団体が<b>同じ改修</b>に 3 回払う', 'amber') +
      cap('tgov-m3-zc', 20, 52, 760, '20 の基幹業務システム（基幹業務）') +
      B6.map(function (b, k) { return I('tgov-m3-z' + k, 20 + (k % 4) * 192, 80 + Math.floor(k / 4) * 40, b, { w: 184, h: 32, cls: 'tgov-cell blue hidden' }); }).join('') +
      I('tgov-m3-side', 470, 290, '', { w: 310, cls: 'card gray tgov-side hidden' }) +
      node('tgov-m3-res', 20, 70, 130, 64, '<b>住民</b><small>オンラインまたは窓口</small>', 'gray') +
      node('tgov-m3-portal', 190, 70, 140, 64, '<b>マイナポータル</b><small>オンライン申請</small>', 'purple') +
      node('tgov-m3-staff', 20, 240, 130, 64, '<b>市の職員</b><small>窓口の PC</small>', 'gray') +
      node('tgov-m3-lan', 190, 240, 140, 64, '<b>市のネットワーク</b><small>三層</small>', 'amber') +
      I('tgov-m3-reg', 390, 44, '<span class="region-l">ガバメントクラウド</span>', { w: 390, h: 300, cls: 'region hidden' }) +
      node('tgov-m3-a0', 406, 76, 180, 50, '<b>住民基本台帳</b><small>ベンダー A のアプリ</small>', 'blue') +
      node('tgov-m3-a1', 406, 136, 180, 50, '<b>税</b><small>ベンダー B のアプリ</small>', 'blue') +
      node('tgov-m3-a2', 406, 196, 180, 50, '<b>福祉</b><small>ベンダー C のアプリ</small>', 'blue') +
      node('tgov-m3-std', 606, 76, 160, 170, '<b>共通のデータと連携ルール</b><small>全ベンダーで同じ定義</small>', 'green') +
      node('tgov-m3-csp', 406, 262, 360, 66, '<b>デジタル庁が選定したクラウド</b><small>AWS · Google Cloud · Azure · Oracle · さくら</small>', 'gray') +
      node('tgov-m3-ipn', 150, 344, 220, 50, '<b>情報提供ネットワーク</b>', 'purple') +
      tag('tgov-m3-date', 40, 60, 720, '目標：<b>2025 年度</b>末（2026 年 3 月 31 日）までに移行', 'blue') +
      tag('tgov-m3-late', 40, 104, 720, '課題の大きいシステム：<b>後の期限を認定</b>', 'amber') +
      cap('tgov-m3-cbc', 40, 170, 500, '星空市 · 20 システム · 年間運用経費（百万円）') +
      I('tgov-m3-cb0', CBX6, 200, '<span>' + BASE6 + '</span>', { w: BASE6 * CBPX6, h: 34, cls: 'tgov-bar gray hidden' }) +
      I('tgov-m3-cb1', CBX6, 244, '<span>' + fm('{0} · −30%', TARGET6) + '</span>', { w: TARGET6 * CBPX6, h: 34, cls: 'tgov-bar green hidden' }) +
      I('tgov-m3-cb2', CBX6, 288, '<span>' + fm('{0} · +{1}%', AFTER6, UP6) + '</span>', { w: AFTER6 * CBPX6, h: 34, cls: 'tgov-bar red hidden' }) +
      ['2018 年度の基準', '国の目標', '移行後 1 年目'].map(function (t, k) { return I('tgov-m3-cl' + k, 40, 200 + k * 44, t, { w: 250, h: 34, cls: 'tgov-blab hidden' }); }).join('') +
      K.moral('tgov-m3-moral', 0, 400, 800, '地味な基盤は標準化し、サービスで競う'),
    steps: [
      st6({ line: N6.at('h', 'h2', 'old'), say: '何十年もの間、各市区町村は<b>独自にカスタマイズしたシステム</b>を、自前のベンダーで、自前のサーバー室で動かしてきました。',
        on: old6 }),
      st6({ line: N6.at('cost'), say: '国の法律が変わると、そのすべてが<b>同じ改修</b>に費用を払いました。日本全体で、同じ仕事を何度も買っていたのです。',
        on: old6.concat(['tgov-m3-law', 'tgov-m3-bill']), run: function (a) {
          CN6.forEach(function (id, k) { a.later(k * 350, function () { a.send('tgov-m3-law', id, '¥'); }); });
        }, wait: 4200 }),
      st6({ line: N6.at('h3', 'twenty'), say: '2021 年の法律がルールを変えました。<b>20 の基幹業務システム</b>は、所管する府省が作る国の標準仕様書に従わなければなりません。',
        on: BZ6.concat(['tgov-m3-zc']), wait: 4200 }),
      st6({ line: N6.at('data'), say: 'デジタル庁は<b>共通のデータと連携のルール</b>を加えます。全ベンダーが同じ形でデータを持てば、市はベンダーを替えられます。',
        on: BZ6.concat(['tgov-m3-zc']), side: ['共通データが重要な理由', '同じ項目、同じコード', '標準的な連携方法', 'ベンダー変更が現実的に'],
        wait: 4200 }),
      st6({ line: N6.at('h4', 'cloud'), say: '構成例：ベンダーの標準アプリは、デジタル庁が選定・契約するクラウドサービスである<b>ガバメントクラウド</b>で動きます。',
        on: arch6.filter(function (id) { return id !== 'tgov-m3-ipn'; }), w: 'tgov-m3-w0 tgov-m3-w1 tgov-m3-w4', run: function (a) {
          a.send('tgov-m3-portal', 'tgov-m3-a0', '申請');
        }, wait: 4400 }),
      st6({ line: N6.at('net'), say: '職員は、セキュリティのため<b>三層</b>に分けた市のネットワークを通じてアプリを使います。アプリは情報提供ネットワークにもつながります。',
        on: arch6, w: AW6, run: function (a) { a.send('tgov-m3-staff', 'tgov-m3-a1', '職員'); }, wait: 4400 }),
      st6({ line: N6.at('h5', 'date', 'late'), say: '目標は<b>2025 年度末</b>（2026 年 3 月）までの移行でした。課題の大きい多くのシステムには、後の期限が認められました。',
        on: ['tgov-m3-date', 'tgov-m3-late'] }),
      st6({ line: N6.at('money'), say: fm('国の目標は運用経費を<b>2018 年度比 3 割削減</b>です。この例では、多くの市の報告と同じく、1 年目はかえって {0}% 増えました。', UP6),
        on: ['tgov-m3-date', 'tgov-m3-late', 'tgov-m3-cl0', 'tgov-m3-cl1', 'tgov-m3-cl2'].concat(CB6), wait: 4400 }),
      st6({ line: N6.at('h6', 'j1', 'j2', 'j3'), say: '標準化の対象は地味な基盤です。共通基盤の価値は後から来ます。安い改修、本当の競争、そしてその上のより良いサービスです。',
        on: arch6.concat(['tgov-m3-moral']), w: AW6 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-my-number': {
      facts: [
        ['個人番号（マイナンバー）', '外国人住民を含め、住民票のあるすべての人の 12 桁の番号。2016 年 1 月から利用'],
        ['法人番号', '企業の 13 桁の番号。マイナンバーと違い公開されている'],
        ['認められた利用', '法律が定める分野だけ：社会保障、税、災害対応と、その後の改正で加わった関連分野'],
        ['特定個人情報', 'マイナンバーを含む個人情報。収集と保管により厳しいルールがある'],
        ['カードの IC チップ', '基本情報と 2 つの電子証明書（署名用、利用者証明用）。税や医療の記録はない'],
        ['健康保険', '2024 年 12 月から紙の健康保険証は新規発行されず、カードを使う']
      ],
      pitfalls: [
        '自社システムで番号を顧客 ID やパスワードとして使う。',
        '「カードに自分の全データが入っている」と言う：IC チップにあるのは証明書で、記録ではない。',
        '保存期間や削除のルールなしに、カードのスキャン画像を保存する。'
      ],
      uses: [
        '雇用主の給与システムが、税と社会保険のために従業員の番号を集める。',
        '市のシステムが、紙の証明書なしに他機関の所得情報を確認する。',
        'サービスがカードの利用者証明用電子証明書で、強固なオンライン本人確認を行う。'
      ],
      interview: [
        { q: 'マイナンバーとマイナンバーカードの違いは何ですか？', a: '番号は法律で認められた分野で記録をつなぐ 12 桁の識別子です。カードは任意の写真付き身分証で、IC チップに署名とログインのための証明書が入っています。' },
        { q: '番号が漏れたら、誰かが私になりすましてログインできますか？', a: '番号だけではできません。オンラインログインにはカードの証明書と暗証番号が必要です。悪用のおそれがあれば番号を変更できます。' }
      ]
    },
    'gov-once-only': {
      facts: [
        ['デジタル手続法', '行政手続きの 3 原則を定めた 2019 年の法律'],
        ['デジタルファースト', '手続きは最初から最後までオンラインで完結すべき'],
        ['ワンスオンリー', '一度提出した情報を再び求めるべきではない'],
        ['コネクテッド・ワンストップ', '官民の関連手続きを一か所で済ませる'],
        ['引越しワンストップサービス', '転出届はマイナポータルでオンライン提出し、新しい市区町村への来庁は 1 回'],
        ['誰一人取り残されない', '「誰一人取り残されない」：日本のデジタル社会の基本理念']
      ],
      pitfalls: [
        '紙の書式を PDF にして載せただけでデジタル化と呼ぶ。',
        '法的根拠なしに、または住民に知らせずにデータを再利用する。',
        '窓口を早く閉じすぎて、手助けのない人を残す。'
      ],
      uses: [
        'ライフイベント（出生、引越し、死亡）を一つの体験として設計し直す。',
        'オンライン完結率と再入力項目をサービスの KPI として追う。',
        '住民基本台帳から書式に事前入力する。'
      ],
      interview: [
        { q: 'システム設計で「ワンスオンリー」とは何を意味しますか？', a: '住民が一度伝えたデータを、法に基づくデータ連携でサービス間で再利用することです。書式は事前入力され、同じことを再び聞かれません。' },
        { q: 'なぜデジタルだけにしないのですか？', a: '行政サービスはすべての人に届かなければなりません。デジタルを使えない住民もいるので、支援付きの手段と紙の手段を残します。' }
      ]
    },
    'gov-standard-cloud': {
      facts: [
        ['標準化法（2021 年）', '20 の基幹業務について、国の標準に適合したシステムの利用を地方公共団体に義務づける'],
        ['標準仕様書', '所管府省が作成する業務ごとの標準仕様書'],
        ['共通要素', '20 業務すべてについてデジタル庁が定めるデータ要件と連携ルール'],
        ['ガバメントクラウド', '国と地方のシステムのためにデジタル庁が選定したクラウドサービス。地方の利用は努力義務'],
        ['選定されたサービス', 'AWS、Google Cloud、Microsoft Azure、Oracle Cloud。さくらインターネットは 2023 年度に条件付きで選定'],
        ['三層分離', '地方のネットワークをマイナンバー系、LGWAN 接続系、インターネット接続系に分けること']
      ],
      pitfalls: [
        '標準の上に古いカスタマイズを再び足して、何も得られない。',
        'クラウドへのリフト＆シフトを最終目標とみなす。',
        'クラウドの運用コストを無視し、移行後に請求額が増える。'
      ],
      uses: [
        '市の現在の業務を標準と比べるフィット＆ギャップの検討。',
        '後で別のベンダーが引き継げるようにデータ移行を計画する。',
        '移行前後の費用を議会に報告する。'
      ],
      interview: [
        { q: '標準化はどんな問題を解決しますか？', a: '何百もの市区町村が、同じカスタマイズと法改正に別々に費用を払っていました。標準と共通データにより、改修は安くなり、ベンダーも替えられるようになります。' },
        { q: 'ガバメントクラウドへの移行後に費用が増えることがあるのはなぜですか？', a: '移行中の二重運用、最適化されていないクラウド料金、ベンダーの新たな価格設定のためです。削減には移行後の積極的なコスト管理が必要です。' }
      ]
    }
  });
})();
