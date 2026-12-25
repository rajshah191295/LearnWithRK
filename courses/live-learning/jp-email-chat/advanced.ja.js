/* Japanese Email & Chat Writing track: Advanced lessons (level 'adv'): declining politely, apology emails,
 * following up without pressure. Uses the stage kit window.TJPEC from core.js.
 * Stage is 800 x 450 px. Steps find their note line by its Japanese key (text before " ·").
 * Every step paints its full end state. Every class and id starts with tjpemailcha- (CSS: advanced.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJPEC;
  var I = K.I, P = K.P, paint = K.paint, jp = K.jp;
  var psvg = function (inner) { return '<svg class="' + P + 'svg" width="440" height="370" viewBox="0 0 440 370" aria-hidden="true">' + inner + '</svg>'; };
  var S = [];

  /* ======================= 8. Declining politely in writing ======================= */
  var N = P + 'dc-';
  var dcCode = [
    '# 断りは4つの手順で',
    '感謝 · まず申し出へのお礼を伝える',
    '結論 · 答えをやわらげて：見送らせていただきます',
    '理由 · 短く、本当の理由',
    '代案 · 別の案、または次につながる一言',
    '',
    '# クッション言葉',
    '誠に恐縮ですが · 本当に申し訳ないのですが',
    'あいにく · 残念ながら',
    '大変残念ですが · とても残念ですが',
    '',
    '# 避けたいこと',
    '曖昧 · 断るつもりで「検討します」：相手は待ち続ける',
    '直球 · 「できません」だけ：冷たく聞こえる',
    '',
    '# 次につながる一言',
    '次回 · また機会がございましたら、ぜひお声がけください'
  ];
  var dcAt = K.finder(dcCode, 'decline');
  /* versions on a clarity x warmth chart: key, Japanese, English, clarity, warmth, tone */
  var DC_V = [
    ['cold', 'できません。', '「できません。」', 88, 12, 'red'],
    ['vague', '前向きに検討いたします。', '「前向きに検討いたします。」（本当は断るつもり）', 15, 70, 'amber'],
    ['good', 'ご提案ありがとうございます。誠に恐縮ですが、今回は見送らせていただきます。', 'お礼 ＋ クッション言葉 ＋ はっきりした断り', 90, 88, 'green']
  ];
  var DC_BEST = DC_V[2];
  DC_V.slice(0, 2).forEach(function (v) { if (v[3] > DC_BEST[3] || v[4] > DC_BEST[4]) throw new Error('decline: chart data'); });
  var DC_PX = function (v) { return { x: 70 + v[3] * 3.4, y: 330 - v[4] * 2.9 }; };
  /* the four moves: key, Japanese, English, tone */
  var DC_M = [
    ['感謝', '機能追加のご提案をいただき、ありがとうございます。', '新機能のご提案へのお礼です。', 'purple'],
    ['結論', '誠に恐縮ですが、今回のリリースでの対応は見送らせていただきます。', '大変申し訳ないが、今回のリリースには含めない、という意味です。', 'red'],
    ['理由', '3月末の公開に向けて、テスト期間を確保する必要があるためです。', '3月末の公開に向けて、テスト期間を確保する必要があります。', 'gray'],
    ['代案', '次期リリース（5月予定）でのご提案は可能ですので、ご検討いただけますと幸いです。', '次のリリース（5月予定）でなら提案できます。', 'green']
  ];
  DC_M.forEach(function (m) { dcAt(m[0] + ' ·'); });
  var DC_ALL = [N + 'ask', N + 'chart', N + 'side', N + 'mail', N + 'moral'].concat(DC_V.map(function (v, k) { return N + 'p' + k; }));
  var dcChart = function (a, on) {
    DC_V.forEach(function (v, k) { a.rm(N + 'p' + k, P + 'on'); if (k === on) a.add(N + 'p' + k, P + 'on'); });
  };
  var dcMail = function (a, upto) {
    var rows = [{ t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 }, { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' }, { gap: 1 }];
    DC_M.forEach(function (m, k) { if (k <= upto) rows.push({ t: m[0], tt: m[3], j: m[1], e: m[2], s: k === upto ? 'on' : '' }); });
    rows.push({ gap: 1 }, { t: '結び', tt: 'green', j: '引き続きよろしくお願いいたします。' });
    K.mailSet(a, N + 'mail', { ttl: '返信', to: 'takahashi@aozora-foods.example', sj: 'Re: 【ご相談】ポイント機能の追加について', rows: rows });
  };
  var dcStep = function (k, say) {
    return { line: dcAt(DC_M[k][0] + ' ·'), say: say, run: function (a) { dcMail(a, k); paint(a, DC_ALL, N + 'mail'); }, wait: 4200 };
  };
  S.push({
    level: 'adv', id: 'jec-decline', title: '文章で上手に断る', pillar: 'メール', file: 'decline.md',
    tag: 'よい断りは<b>はっきり</b>していて、同時に<b>温かい</b>ものです。お礼、やわらかい断り、理由、次の一歩。この4つの手順で実現できます。',
    code: dcCode.join('\n'),
    html: I(N + 'ask', 16, 12, '<div class="hd">顧客からの依頼 · あおぞらフーズ</div>' + K.li(jp('ポイント機能を今回のリリースに追加していただけないでしょうか。', '', 'ポイント機能を今回のリリースに追加してほしい、という依頼です。')) +
        K.li('公開：3月末 · 予算とスケジュールは確定済み', P + 'warn'), { w: 768, cls: 'card blue hidden' }) +
      I(N + 'chart', 16, 12, psvg('<line class="' + P + 'ax" x1="70" y1="330" x2="420" y2="330"/><line class="' + P + 'ax" x1="70" y1="330" x2="70" y2="30"/>' +
        '<rect class="' + P + 'goal" x="345" y="30" width="75" height="75"/>') +
        '<span class="' + P + 'axl" style="left:300px;top:340px">明確さ →</span><span class="' + P + 'axl" style="left:6px;top:20px">温かさ ↑</span>' +
        '<span class="' + P + 'axl" style="left:336px;top:110px">目標</span>', { w: 440, h: 370, cls: P + 'plot hidden' }) +
      DC_V.map(function (v, k) { var p = DC_PX(v); return I(N + 'p' + k, p.x + 16 - 9, p.y + 12 - 9, '', { w: 18, h: 18, cls: P + 'dot ' + v[5] + ' hidden' }); }).join('') +
      K.side(N + 'side', 470, 12, 314, 370) +
      K.mail(N + 'mail', 16, 12, 768, 378) +
      K.moral(N + 'moral', 'お礼 → やわらかく明確な断り → 本当の理由 → 次の一歩'),
    steps: [
      { line: 0, say: '予算と日程が確定しているリリースに、常連の顧客が<b>新機能</b>を求めてきました。関係を保ちながら断る必要があります。', run: function (a) {
        paint(a, DC_ALL, N + 'ask');
      }, wait: 3800 },
      { line: dcAt('直球 ·'), say: '<b>できません</b>だけでは、はっきりしていても冷たく聞こえます。グラフでは、明確さは高く、温かさは低い位置です。', run: function (a) {
        dcChart(a, 0);
        K.sideSet(a, N + 'side', 'バージョン1 · 冷たい', K.li(jp(DC_V[0][1], '', DC_V[0][2])) + K.li('明確さ： ' + DC_V[0][3] + ' · 温かさ： ' + DC_V[0][4], P + 'no'), 'red');
        paint(a, DC_ALL, N + 'chart ' + N + 'side ' + N + 'p0');
      }, wait: 4000 },
      { line: dcAt('曖昧 ·'), say: '反対の落とし穴は、断るつもりで<b>前向きに検討いたします</b>と書くことです。やさしく聞こえますが、顧客は来ない「はい」を前提に計画してしまいます。', run: function (a) {
        dcChart(a, 1);
        K.sideSet(a, N + 'side', 'バージョン2 · あいまい', K.li(jp(DC_V[1][1], '', DC_V[1][2])) + K.li('明確さ： ' + DC_V[1][3] + ' · 温かさ： ' + DC_V[1][4], P + 'no'), 'amber');
        paint(a, DC_ALL, N + 'chart ' + N + 'side ' + N + 'p0 ' + N + 'p1');
      }, wait: 4200 },
      { line: dcAt('誠に恐縮ですが ·', 'あいにく ·', '大変残念ですが ·'), say: '<b>クッション言葉</b>とはっきりした動詞で両方を満たせます：誠に恐縮ですが、見送らせていただきます。温かく、しかも「はい」とは誰も読めません。', run: function (a) {
        dcChart(a, 2);
        K.sideSet(a, N + 'side', 'バージョン3 · 明確で温かい', K.li(jp(DC_V[2][1], '', DC_V[2][2])) + K.li('明確さ： ' + DC_V[2][3] + ' · 温かさ： ' + DC_V[2][4], P + 'yes'), 'green');
        paint(a, DC_ALL, N + 'chart ' + N + 'side ' + N + 'p0 ' + N + 'p1 ' + N + 'p2');
      }, wait: 4200 },
      dcStep(0, 'では返信全体を見ましょう。手順1は<b>感謝</b>：何よりも先に、提案へのお礼を伝えます。'),
      dcStep(1, '手順2は<b>結論</b>：答えを早めに、やわらげて書きます。見送らせていただきます（「今回は見送ります」）は丁寧で、しかも決定的です。'),
      dcStep(2, '手順3は<b>理由</b>：短く、本当の理由をひとつ。ここでは3月の公開に向けたテスト期間を守るためです。'),
      dcStep(3, '手順4は<b>代案</b>：次のリリースなど、先へ進む道を示します。断ったのは「今回」であって、顧客そのものではありません。'),
      { line: dcAt('次回 ·', '感謝 ·', '代案 ·'), say: '明確で温かく：<b>お礼</b>、<b>やわらかく明確な断り</b>、<b>本当の理由</b>、そして<b>次の一歩</b>。', run: function (a) {
        dcMail(a, 3);
        paint(a, DC_ALL, N + 'mail ' + N + 'moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 9. Writing an apology email ======================= */
  var W = P + 'ap-';
  var apCode = [
    '# おわびの順番',
    'お詫び · まず、はっきりおわびする',
    '事実 · 何が起きたか、数字で',
    '原因 · なぜ起きたか、他人のせいにせず',
    '対応 · 何をしたか、これから何をするか',
    '再発防止 · 二度と起きないようにする方法',
    '結び · 最後にもう一度おわびする',
    '',
    '# 重さを合わせる',
    '失礼いたしました · 小さなミス',
    '申し訳ございません · 標準的なおわび',
    '深くお詫び申し上げます · 重大な問題',
    '',
    '# 避けたいこと',
    '言い訳 · おわびの前の言い訳',
    '他責 · 取引先や同僚のせいにする'
  ];
  var apAt = K.finder(apCode, 'apology');
  /* the invoice error: licences billed vs ordered, unit price, consumption tax 10% */
  var AP_UNIT = 8000, AP_BILLED = 12, AP_ORDERED = 10, AP_TAX = 0.10;
  var apTotal = function (n) { return Math.round(n * AP_UNIT * (1 + AP_TAX)); };
  var AP_WRONG = apTotal(AP_BILLED), AP_RIGHT = apTotal(AP_ORDERED), AP_DIFF = AP_WRONG - AP_RIGHT;
  if (AP_WRONG !== 105600 || AP_RIGHT !== 88000 || AP_DIFF !== 17600) throw new Error('apology: invoice data');
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  /* apology strength: phrase, reading, when, level */
  var AP_LV = [
    ['失礼いたしました', 'shitsurei itashimashita', '小さなミス：誤字、返信の遅れ', 30],
    ['申し訳ございません', 'mōshiwake gozaimasen', 'ビジネスの標準的なおわび', 62],
    ['深くお詫び申し上げます', 'fukaku owabi mōshiagemasu', '顧客にとって重大な問題', 92]
  ];
  AP_LV.forEach(function (l) { apAt(l[0] + ' ·'); });
  /* the six blocks: key, Japanese, English, tone */
  var AP_B = [
    ['お詫び', '1月分のご請求書に誤りがございました。誠に申し訳ございません。', '1月分の請求書に誤りがありました。心からおわびします。', 'red'],
    ['事実', 'ライセンス数を' + AP_ORDERED + '件のところ' + AP_BILLED + '件で計上しており、' + yen(AP_DIFF) + '（税込）多くご請求しておりました。', K.fmt('請求したライセンスは{1}件ではなく{0}件で、{2}（税込）多く請求していました。', AP_BILLED, AP_ORDERED, yen(AP_DIFF)), 'amber'],
    ['原因', '契約変更の内容が、請求システムに反映されていなかったことが原因です。', '契約変更が請求システムに反映されていませんでした。', 'gray'],
    ['対応', '正しいご請求書（' + yen(AP_RIGHT) + '）を本日添付にてお送りいたします。', '訂正した請求書（' + yen(AP_RIGHT) + '）を本日添付しています。', 'blue'],
    ['再発防止', '今後は契約変更時に、二名で請求内容を確認いたします。', '今後は契約変更があれば、2人で請求内容を確認します。', 'green'],
    ['結び', 'このたびはご迷惑をおかけし、誠に申し訳ございませんでした。', 'ご迷惑をおかけしたことを深くおわびします。', 'red']
  ];
  AP_B.forEach(function (b) { apAt(b[0] + ' ·'); });
  var AP_ALL = [W + 'inv', W + 'lv', W + 'side', W + 'mail', W + 'flow', W + 'moral'];
  var apMail = function (a, upto) {
    var rows = [{ t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　経理部　中村様' }, { gap: 1 }, { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスの佐藤です。' }, { gap: 1 }];
    AP_B.forEach(function (b, k) { if (k <= upto) rows.push({ t: b[0], tt: b[3], j: b[1], e: k === upto ? b[2] : '', s: k === upto ? 'on' : '' }); });
    K.mailSet(a, W + 'mail', { ttl: '新規メッセージ', to: 'nakamura@aozora-foods.example', sj: '【お詫び】1月分ご請求書の誤りについて', rows: rows });
    K.flowSet(a, W + 'flow', AP_B.length, upto);
  };
  var apStep = function (k, say) {
    return { line: apAt(AP_B[k][0] + ' ·'), say: say, run: function (a) { apMail(a, k); paint(a, AP_ALL, W + 'mail ' + W + 'flow'); }, wait: 4200 };
  };
  S.push({
    level: 'adv', id: 'jec-apology', title: 'おわびメールを書く', pillar: 'メール', file: 'apology.md',
    tag: '間違えたときは<b>順番</b>が大切です。まずおわび、次に事実、原因、対応、再発防止、そしてもう一度おわびします。',
    code: apCode.join('\n'),
    html: I(W + 'inv', 16, 12, '<div class="hd">請求書 · 1月分</div>' +
        '<div class="field"><i>ライセンス数</i><b id="' + W + 'n">' + AP_BILLED + '</b></div>' +
        '<div class="field"><i>単価</i><b>' + yen(AP_UNIT) + '</b></div>' +
        '<div class="field"><i>合計（消費税10%込み）</i><b id="' + W + 'tot">' + yen(AP_WRONG) + '</b></div>' +
        '<div class="' + P + 'ivn" id="' + W + 'ivn"></div>', { w: 340, cls: 'card gray hidden' }) +
      I(W + 'lv', 16, 12, '<div class="hd">どのくらいの重さで？</div>' + AP_LV.map(function (l, k) {
        return '<div class="' + P + 'alv" id="' + W + 'l' + k + '"><span class="' + P + 'j">' + l[0] + '</span><span class="' + P + 'ro">' + l[1] + '</span>' +
          '<small>' + l[2] + '</small><i><b style="width:' + l[3] + '%"></b></i></div>';
      }).join(''), { w: 768, cls: 'card red hidden' }) +
      K.side(W + 'side', 372, 12, 412, 280) +
      K.flow(W + 'flow', 16, 12, 768, AP_B.map(function (b) { return b[0]; })) +
      K.mail(W + 'mail', 16, 58, 768, 330) +
      K.moral(W + 'moral', 'おわび → 事実 → 原因 → 対応 → 再発防止 → もう一度おわび'),
    steps: [
      { line: 0, say: 'チームが顧客に送った請求書のライセンス数は<b>' + AP_BILLED + '</b>件。でも注文は<b>' + AP_ORDERED + '</b>件でした。顧客の経理担当者が気づきました。', run: function (a) {
        a.text(W + 'n', String(AP_BILLED)); a.text(W + 'tot', yen(AP_WRONG)); a.text(W + 'ivn', '');
        K.sideSet(a, W + 'side', '顧客から見えること', K.li('高すぎる請求と、経理担当者の余計な手間。') + K.li('顧客の疑問：次の請求書は信用できるのか？', P + 'warn'), 'red');
        paint(a, AP_ALL, W + 'inv ' + W + 'side');
      }, wait: 4000 },
      { line: apAt('事実 ·'), say: 'まず<b>事実</b>を正確に： ' + AP_BILLED + ' × ' + yen(AP_UNIT) + ' ＋ 消費税10% ＝ ' + yen(AP_WRONG) + '。正しい合計は ' + yen(AP_RIGHT) + 'なので、 ' + yen(AP_DIFF) + ' の過大請求です。', run: function (a) {
        a.set(W + 'n', AP_BILLED + ' → ' + AP_ORDERED); a.set(W + 'tot', yen(AP_WRONG) + ' → ' + yen(AP_RIGHT));
        a.text(W + 'ivn', '過大請求：<b>' + yen(AP_DIFF) + '</b>');
        K.sideSet(a, W + 'side', 'まず数字', K.li(AP_ORDERED + ' × ' + yen(AP_UNIT) + ' × 1.10 = ' + yen(AP_RIGHT)) + K.li('2回確認しましょう。数字の誤りが重なると、さらに信頼を失います。', P + 'warn'), 'amber');
        paint(a, AP_ALL, W + 'inv ' + W + 'side');
      }, wait: 4400 },
      { line: apAt('失礼いたしました ·', '申し訳ございません ·', '深くお詫び申し上げます ·'), say: '<b>重さ</b>を合わせます。顧客への誤請求は小さなミスではないので、誠に申し訳ございませんを使います。深くお詫び申し上げますは重大な損害のときに取っておきます。', run: function (a) {
        AP_LV.forEach(function (l, k) { a.rm(W + 'l' + k, P + 'on'); }); a.add(W + 'l1', P + 'on');
        paint(a, AP_ALL, W + 'lv');
      }, wait: 4400 },
      apStep(0, 'ブロック1は<b>お詫び</b>：何が間違っていたかを書き、最初の数行でおわびします。件名は【お詫び】で始めます。'),
      apStep(1, 'ブロック2は<b>事実</b>：正確な数字です。請求 ' + AP_BILLED + ' 件、正しくは ' + AP_ORDERED + '件、そして過大請求の金額。'),
      apStep(2, 'ブロック3は<b>原因</b>：自社のシステム側の原因を書き、人や取引先のせいにはしません。'),
      apStep(3, 'ブロック4は<b>対応</b>：すでにしたことです。ここでは ' + yen(AP_RIGHT) + 'の訂正済み請求書を本日添付します。'),
      apStep(4, 'ブロック5は<b>再発防止</b>：同じことが起きないための具体的な変更です。「信用していいのか」という問いへの答えになります。'),
      { line: apAt('結び ·', '言い訳 ·', '他責 ·'), say: 'ブロック6でもう一度<b>おわび</b>します。前置きの言い訳はせず、同僚や取引先の名前を出して責めることもしません。', run: function (a) {
        apMail(a, 5);
        paint(a, AP_ALL, W + 'mail ' + W + 'flow ' + W + 'moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 10. Following up without pressure ======================= */
  var F = P + 'fu-';
  var fuCode = [
    '# 返信がないとき',
    '待つ · 適度に待つ：2〜3営業日待つ人が多い',
    '営業日 · 営業日で数える：土日と祝日は除く',
    '',
    '# リマインド',
    '同じスレッド · 同じスレッドで返信し、経緯を残す',
    '確認 · 先日お送りした〜の件、その後いかがでしょうか',
    '行き違い · もし行き違いでしたら、ご容赦ください',
    '再期限 · 新しい具体的な日付',
    '',
    '# チャットでの声かけ',
    'リマインド · スレッド内に短く返信し、メンションを付ける',
    '',
    '# 段階を追ってエスカレーション',
    '段階 · メール → 電話やチャット → 相手の上司へ、慎重に'
  ];
  var fuAt = K.finder(fuCode, 'follow-up');
  /* calendar: Feb 10-19, 2027; 2/11 is 建国記念の日 (National Foundation Day, a national holiday) */
  var FU_Y = 2027, FU_M = 2, FU_FROM = 10, FU_TO = 19;
  var FU_HOL = { 11: '建国記念の日' };
  var FU_DAYS = [];
  for (var d = FU_FROM; d <= FU_TO; d++) {
    var w = K.wd(FU_Y, FU_M, d);
    FU_DAYS.push({ d: d, w: w, off: w === '土' || w === '日' || !!FU_HOL[d] });
  }
  /* business days after the send day (2/10) */
  var fuBiz = []; FU_DAYS.forEach(function (x) { if (x.d > FU_FROM && !x.off) fuBiz.push(x.d); });
  var FU_REMIND = fuBiz[2], FU_NEW = fuBiz[5];
  if (K.wd(FU_Y, FU_M, FU_FROM) !== '水' || FU_REMIND !== 16 || FU_NEW !== 19 || FU_DAYS.length !== 10) throw new Error('follow-up: calendar data');
  var FU_SENT = FU_M + '月' + FU_FROM + '日（' + K.wd(FU_Y, FU_M, FU_FROM) + '）';
  var FU_NEWD = K.jd(FU_Y, FU_M, FU_NEW);
  var FU_ALL = [F + 'cal', F + 'side', F + 'side2', F + 'mail', F + 'chat', F + 'esc', F + 'moral'];
  var fuCal = function (a, upto) {
    var n = 0;
    FU_DAYS.forEach(function (x, k) {
      a.rm(F + 'd' + k, P + 'on ' + P + 'done');
      var c = F + 'c' + k;
      if (x.d === FU_FROM) { a.add(F + 'd' + k, P + 'done'); a.text(c, '送信'); return; }
      if (x.off || x.d > upto) { a.text(c, x.off && x.d <= upto ? (FU_HOL[x.d] ? '祝日' : '週末') : ''); return; }
      n++;
      a.add(F + 'd' + k, n === 3 ? P + 'on' : P + 'done');
      a.text(c, '営業日 ' + n);
    });
  };
  var FU_MAIL = { ttl: '返信', to: 'yamaguchi@kitakaze-logi.example', sj: 'Re: 【ご確認】配送料金表の改定案（2/12まで）', rows: [
    { t: '宛名', tt: 'blue', j: '北風ロジスティクス株式会社　山口様' }, { gap: 1 },
    { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' }, { gap: 1 },
    { t: '確認', tt: 'amber', j: FU_SENT + 'にお送りした改定案の件、その後いかがでしょうか。', e: 'その後の状況を尋ねる', s: 'on' },
    { t: '行き違い', tt: 'purple', j: 'もし行き違いでご連絡いただいておりましたら、ご容赦ください。', e: '行き違いだった場合に備えて', s: 'on' },
    { t: '再期限', tt: 'red', j: 'お手数ですが、' + FU_NEWD + 'までにご確認いただけますと幸いです。', e: '新しい具体的な日付', s: 'on' }, { gap: 1 },
    { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ] };
  var FU_ESC = [['メール', '同じスレッドで、丁寧に'], ['電話またはチャット', '短く、感じのよい確認'], ['自分の上司 → 相手の上司', '本当にビジネス上のリスクがあるときだけ']];
  S.push({
    level: 'adv', id: 'jec-follow-up', title: '相手を急かさないフォローアップ', pillar: 'メール', file: 'follow-up.md',
    tag: 'まだ返信がない？<b>営業日</b>を数えてから、相手に逃げ道を用意し、<b>新しい日付</b>を添えてリマインドを送りましょう。',
    code: fuCode.join('\n'),
    html: I(F + 'cal', 16, 12, '<div class="hd">2027年2月</div><div class="' + P + 'cal">' + FU_DAYS.map(function (x, k) {
        return '<div class="' + P + 'day' + (x.off ? ' ' + P + 'off' : '') + '" id="' + F + 'd' + k + '"><b>' + x.d + '</b><span>' + x.w + '</span><small id="' + F + 'c' + k + '"></small></div>';
      }).join('') + '</div>', { w: 768, cls: 'card gray hidden' }) +
      K.side(F + 'side', 16, 182, 768, 200) + K.side(F + 'side2', 512, 12, 272, 300) +
      K.mail(F + 'mail', 16, 12, 768, 378) +
      K.chat(F + 'chat', 16, 12, 480, 300) +
      I(F + 'esc', 16, 12, '<div class="hd">一段ずつエスカレーション</div>' + FU_ESC.map(function (e, k) {
        return '<div class="' + P + 'esc" id="' + F + 'e' + k + '" style="margin-left:' + k * 60 + 'px"><b>' + (k + 1) + '</b><span>' + e[0] + '</span><small>' + e[1] + '</small></div>';
      }).join(''), { w: 768, cls: 'card amber hidden' }) +
      K.moral(F + 'moral', '営業日で数える · 同じスレッド · 逃げ道 · 新しい日付'),
    steps: [
      { line: 0, say: K.fmt('{0}、取引先に料金表を2/12までに確認してもらうよう依頼しました。翌週になりましたが、<b>返信はまだ</b>ありません。', FU_SENT), run: function (a) {
        fuCal(a, FU_FROM);
        K.sideSet(a, F + 'side', '状況', K.li('送信： ' + FU_SENT + ' 山口様（北風ロジスティクス）宛て') + K.li('まだ返信なし。心配するには早い？待つには遅い？', P + 'warn'), 'gray');
        paint(a, FU_ALL, F + 'cal ' + F + 'side');
      }, wait: 4000 },
      { line: fuAt('営業日 ·'), say: 'カレンダーの日数ではなく<b>営業日</b>で数えます。2/11は建国記念の日で日本の祝日、土日も数えません。', run: function (a) {
        fuCal(a, FU_TO);
        K.sideSet(a, F + 'side', '営業日 eigyōbi', K.li('2/11（木）：祝日 · 2/13〜14：週末') + K.li('日本の取引先なら、日本の祝日カレンダーを確認しましょう。', P + 'warn'), 'blue');
        paint(a, FU_ALL, F + 'cal ' + F + 'side');
      }, wait: 4400 },
      { line: fuAt('待つ ·'), say: '多くの人は<b>2〜3営業日</b>ほど待ちます。送信日から3営業日後は ' + K.jd(FU_Y, FU_M, FU_REMIND) + '。フォローアップにちょうどよい日です。', run: function (a) {
        fuCal(a, FU_REMIND);
        K.sideSet(a, F + 'side', 'フォローアップ日： ' + K.jd(FU_Y, FU_M, FU_REMIND), K.li('送信日から3営業日目。') + K.li('期限がもっと早く過ぎていれば、早めに尋ねても問題ありません。'), 'green');
        paint(a, FU_ALL, F + 'cal ' + F + 'side');
      }, wait: 4200 },
      { line: fuAt('同じスレッド ·'), say: '<b>同じスレッド</b>で返信します。最初のメールがすぐ下に見え、件名も「Re:」のまま残ります。', run: function (a) {
        var st = { ttl: FU_MAIL.ttl, to: FU_MAIL.to, sj: FU_MAIL.sj, rows: FU_MAIL.rows.slice(0, 4) };
        K.mailSet(a, F + 'mail', st);
        paint(a, FU_ALL, F + 'mail');
        a.flash(F + 'mail-sj');
      }, wait: 3800 },
      { line: fuAt('確認 ·'), say: '<b>その後いかがでしょうか</b>（「その後どうですか」）は、相手を責めずに尋ねる表現です。「返信がない」とは書きません。', run: function (a) {
        var st = { ttl: FU_MAIL.ttl, to: FU_MAIL.to, sj: FU_MAIL.sj, rows: FU_MAIL.rows.slice(0, 5) };
        K.mailSet(a, F + 'mail', st);
        paint(a, FU_ALL, F + 'mail');
      }, wait: 4000 },
      { line: fuAt('行き違い ·'), say: '次に逃げ道を用意します：<b>もし行き違いでしたら</b>（「もしメールが行き違いになっていたら」）。すでに返信済みでも、誰の顔もつぶれません。', run: function (a) {
        var st = { ttl: FU_MAIL.ttl, to: FU_MAIL.to, sj: FU_MAIL.sj, rows: FU_MAIL.rows.slice(0, 6) };
        K.mailSet(a, F + 'mail', st);
        paint(a, FU_ALL, F + 'mail');
      }, wait: 4200 },
      { line: fuAt('再期限 ·'), say: '最後に<b>新しい具体的な日付</b>（ ' + FU_NEWD + '）と、いつもの結びを書きます。', run: function (a) {
        K.mailSet(a, F + 'mail', FU_MAIL);
        paint(a, FU_ALL, F + 'mail');
      }, wait: 4000 },
      { line: fuAt('リマインド ·'), say: '<b>チャット</b>では、元のスレッドでメンションを付けて声をかけます。短く、感じよく、日付を添えて。', run: function (a) {
        K.chatSet(a, F + 'chat', { ch: '#kitakaze-shared', sub: '共有チャンネル', msgs: [
          { who: 'レオ', av: 'レ', c: 'blue', tm: '2/10 11:05', h: '料金表の改定案をお送りしました。2/12までにご確認いただけますと幸いです。', th: '💬 返信1件' },
          { who: 'レオ', av: 'レ', c: 'blue', tm: '2/16 10:00', h: '<span class="' + P + 'at">@山口さん</span> 先日の改定案の件、その後いかがでしょうか。' + FU_NEWD + 'までにご確認いただけると助かります。', s: 'on' }
        ] });
        K.sideSet(a, F + 'side2', 'チャットでの声かけ', K.li('新しい投稿ではなく、スレッド内で') + K.li('@相手 · 日付'), 'purple');
        paint(a, FU_ALL, F + 'chat ' + F + 'side2');
      }, wait: 4200 },
      { line: fuAt('段階 ·'), say: 'それでも返事がない？<b>一段ずつエスカレーション</b>します。まず電話かチャット、上司を通すのは本当にビジネス上のリスクがあるときだけです。', run: function (a) {
        paint(a, FU_ALL, F + 'esc ' + F + 'moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-decline': {
      facts: [
        ['見送らせていただきます miokurasete itadakimasu', '「今回は見送ります」：丁寧で決定的な断り'],
        ['誠に恐縮ですが makoto ni kyōshuku desu ga', '「本当に申し訳ないのですが」：強いクッション言葉'],
        ['あいにく ainiku', '「残念ながら」：日程など、自分ではどうにもならないことに'],
        ['検討します kentō shimasu', '「検討します」：やわらかい断りと受け取られることが多いが、いつもではない。断るときに頼らない'],
        ['代案 daian', '別の提案']
      ],
      pitfalls: [
        '断りを避けるために「検討します」を使う：相手は計画を進めてしまう。',
        '答えの前に長い理由：言い訳に聞こえる。',
        '本当ではない理由：あとで問題になりうる。',
        '次につながる道があるのに、何も示さずに終える。'
      ],
      uses: [
        '追加の作業範囲、新機能、値下げの依頼を断る。',
        '会議の日程やイベントへの招待を断る。',
        '営業の提案を断りつつ、よい関係を保つ。'
      ],
      interview: [
        { q: 'なぜ「検討します」は断り方として危ないのですか？', a: '文字どおり「考えてみます」と受け取られ、相手が待ったり計画を進めたりするおそれがあります。見送らせていただきますのような明確な表現にクッション言葉を添えるほうが、結局は親切です。' },
        { q: '文章で断るときの4つの手順は何ですか？', a: 'お礼、やわらげつつ明確な答え、短く本当の理由、そして代案または次につながる一言です。' }
      ]
    },
    'jec-apology': {
      facts: [
        ['お詫び owabi', 'おわび。件名の先頭の【お詫び】は、おわびのメールであることを示す'],
        ['申し訳ございません', 'ビジネスの標準的なおわび'],
        ['深くお詫び申し上げます', '重大な問題に使う、改まった強いおわび'],
        ['再発防止 saihatsu bōshi', '問題の再発を防ぐための対策'],
        ['消費税 shōhizei', '消費税。標準税率は10%（食品など一部の品目には8%の軽減税率）。詳しくは公式の情報源を確認してください']
      ],
      pitfalls: [
        'おわびする前に原因を説明する。',
        '同僚、取引先、「システム」を名指しで責める。',
        '正確な数字ではなく、あいまいな事実（「一部の金額に誤り」）。',
        '実行できない対策を約束する。'
      ],
      uses: [
        '請求、配送、データの誤り。',
        '締め切りの遅れやサービスの障害。',
        '電話でおわびしたあと、記録を残すためのメール。'
      ],
      interview: [
        { q: 'おわびのメールはどの順番で書きますか？', a: 'おわび、数字を含む事実、原因、実施した対応、再発防止、そして最後のおわびです。' },
        { q: 'なぜ再発防止を入れるのですか？', a: '顧客が本当に知りたいのは、また起きるかどうかです。2人目の確認者を置くなど、具体的な確認方法がその答えになります。' }
      ]
    },
    'jec-follow-up': {
      facts: [
        ['営業日 eigyōbi', '営業日：祝日ではない平日'],
        ['その後いかがでしょうか sono go ikaga deshō ka', '「その後どうですか」：状況をやわらかく尋ねる表現'],
        ['行き違い ikichigai', 'メールの行き違い。もし行き違いでしたら、で相手に逃げ道を用意する'],
        ['ご容赦ください goyōsha kudasai', '「（もしそうなら）お許しください」'],
        ['建国記念の日 kenkoku kinen no hi', '建国記念の日。2月11日、日本の祝日']
      ],
      pitfalls: [
        '「返信がありません」と書く：責めているように聞こえる。',
        '新しいスレッドを始め、相手に最初のメールを探させる。',
        '通常の依頼で、翌朝すぐにフォローアップする。',
        'いきなり相手の上司に連絡する。'
      ],
      uses: [
        '承認、見積もり、書類、回答を待っているとき。',
        '締め切り前に社内レビューを催促するとき。',
        '共有チャンネルでのチャットの声かけ。'
      ],
      interview: [
        { q: 'フォローアップまで、どのくらい待ちますか？', a: '締め切りにもよりますが、通常の依頼なら2〜3営業日待つ人が多く、祝日は営業日に数えません。' },
        { q: 'なぜ「もし行き違いでしたら」を添えるのですか？', a: '相手がすでに返信していて自分が見落としていた場合でも、お互いの顔が立つからです。' }
      ]
    }
  });
})();
