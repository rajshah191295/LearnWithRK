/* Japanese Job Hunting track: Real world lessons (level 'pro'): choosing channels in the Japan market,
 * reading the offer, accepting / declining / resigning, and a case: changing jobs on a work visa.
 * Uses window.JJH (core.js). Every step paints its full end state. Every class and id starts with jjh-
 * (CSS: core.css + realworld.css). Law and visa points are general education: check the official source.
 * All Japanese sentences are original. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var J = window.JJH, I = J.I, jp = J.jp, paint = J.paint, check = J.check, hl = J.hl;
  var S = [];

  /* ======================= 11. Choosing channels ======================= */
  var chCode = [
    '# 転職の入口 · 仕事への4つの経路',
    '求人サイト · 自分で探して応募する',
    'エージェント · 担当者が求人を探し、書類を確認し、面接を設定',
    '費用 · あなたは無料。採用した企業がエージェントに報酬を払う',
    'スカウト · プロフィールを見た企業やエージェントから連絡が来る',
    'リファラル · 社内の知り合いが紹介してくれる',
    '記録 · すべての応募を記録：経路、段階、日付',
    '比較 · 応募数ではなく面接数で経路を比べる',
    '',
    '# まとめ · ポイント',
    '▸ 経路は2〜3つ使い、記録する'
  ];
  var chAt = J.finder(chCode, 'jjh-channels');
  /* [Japanese, English, applied, interviews, offers, tone] */
  var CH = [
    ['求人サイト', '自分で応募', 20, 3, 0, 'blue'],
    ['エージェント', '紹介', 8, 4, 1, 'purple'],
    ['スカウト', '声がかかる', 5, 2, 1, 'amber'],
    ['リファラル', '知人の紹介', 2, 2, 1, 'green']
  ];
  var chSum = function (i) { return CH.reduce(function (s, c) { return s + c[i]; }, 0); };
  var CH_RATE = CH.map(function (c) { return Math.round(c[3] / c[2] * 100); });
  check(chSum(2) === 35 && chSum(3) === 11 && chSum(4) === 3 && CH_RATE.join(',') === '15,50,40,100', 'channels data');
  /* what each card says: [how it works, good for] */
  var CH_D = [
    ['自分で探して応募', '求人が多く、自分のペースで'],
    ['担当者が求人を紹介', '書類の確認、面接対策、条件交渉'],
    ['相手から先に連絡', '良いプロフィールに声がかかる'],
    ['社内の知り合いが紹介', '信頼があり、選考が早いことも']
  ];
  var CH_POS = [[20, 12], [540, 12], [20, 236], [540, 236]];
  var CH_ALL = ['jjh-ch-c0', 'jjh-ch-c1', 'jjh-ch-c2', 'jjh-ch-c3', 'jjh-ch-me', 'jjh-ch-fe', 'jjh-ch-tr', 'jjh-ch-moral'];
  var CH_BASE = 'jjh-ch-c0 jjh-ch-c1 jjh-ch-c2 jjh-ch-c3 jjh-ch-me';
  var chOn = function (a, k) {
    for (var i = 0; i < 4; i++) {
      a.rm('jjh-ch-c' + i, 'jjh-on jjh-dim');
      if (k >= 0) a.add('jjh-ch-c' + i, i === k ? 'jjh-on' : 'jjh-dim');
    }
  };
  var chTr = function (a, rates) {
    CH.forEach(function (c, k) {
      a.css('jjh-ch-b' + k, 'width', rates ? CH_RATE[k] + '%' : '0%');
      a.text('jjh-ch-p' + k, rates ? CH_RATE[k] + '%' : '');
    });
  };
  S.push({
    level: 'pro', id: 'jjh-channels', title: '日本での転職経路の選び方', pillar: '市場', file: 'tenshoku-channels.md',
    tag: '求人サイト、<b>エージェント</b>、スカウト、<b>リファラル</b>はそれぞれ仕組みが違います。いくつかを使い、どれが面接につながるかを記録しましょう。',
    code: chCode.join('\n'),
    html:
      CH.map(function (c, k) {
        return I('jjh-ch-c' + k, CH_POS[k][0], CH_POS[k][1], '<div class="hd">' + c[0] + ' · ' + c[1] + '</div><div class="jjh-li">' + CH_D[k][0] + '</div><div class="jjh-li">' + CH_D[k][1] + '</div>', { w: 240, cls: 'card jjh-chc ' + c[5] + ' hidden' });
      }).join('') +
      J.fig('jjh-ch-me', 340, 160, 'アンナ', '仕事を探し中', 'blue') +
      I('jjh-ch-fe', 290, 300, '<div class="hd">エージェントの費用は誰が払う？</div><div class="jjh-li">企業 → 報酬 → エージェント</div><div class="jjh-li jjh-yes">あなた → 0円</div>', { w: 220, cls: 'card purple hidden' }) +
      I('jjh-ch-tr', 20, 12, '<div class="hd">アンナの管理表 · 3か月</div><div class="jjh-tbl"><i>経路</i><i>応募</i><i>面接</i><i>内定</i><i>面接率</i>' +
        CH.map(function (c, k) {
          return '<span>' + c[0] + '</span><b>' + c[2] + '</b><b>' + c[3] + '</b><b>' + c[4] + '</b><div class="jjh-bar ' + c[5] + '"><i id="jjh-ch-b' + k + '"></i><span id="jjh-ch-p' + k + '"></span></div>';
        }).join('') + '<span><b>合計</b></span><b>' + chSum(2) + '</b><b>' + chSum(3) + '</b><b>' + chSum(4) + '</b><span></span></div>', { w: 760, cls: 'card gray hidden' }) +
      J.moral('jjh-ch-moral', '経路は2〜3つ使って記録し、面接数で比べる'),
    steps: [
      { line: chAt('# 転職の入口'), say: '日本では、中途の仕事は主に<b>4つの経路</b>から見つかります。それぞれ仕組みが違います。', run: function (a) {
        chOn(a, -1); paint(a, CH_ALL, CH_BASE);
      }, wait: 3400 },
      { line: chAt('求人サイト'), say: '<b>求人サイト</b>では自分で探して応募します：求人は多いですが、すべて自分でします。', run: function (a) {
        chOn(a, 0); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-me', 'jjh-ch-c0', '応募', 'blue');
      }, wait: 3600 },
      { line: chAt('エージェント'), say: '<b>転職エージェント</b>では担当者がつき、求人の提案、書類の確認、面接の設定をしてくれます。', run: function (a) {
        chOn(a, 1); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-c1', 'jjh-ch-me', '求人', 'purple');
      }, wait: 4000 },
      { line: chAt('費用'), say: 'エージェントは<b>あなたには無料</b>です：採用した企業がエージェントに成功報酬を払います。つまり、あなたが採用されたときに報酬が発生します。', run: function (a) {
        chOn(a, 1); paint(a, CH_ALL, CH_BASE + ' jjh-ch-fe');
      }, wait: 4200 },
      { line: chAt('スカウト'), say: '<b>スカウト</b>ではプロフィールを登録すると、企業やエージェントから<b>先に連絡が来ます</b>。わかりやすいプロフィールは 職務要約 と同じ働きをします。', run: function (a) {
        chOn(a, 2); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-c2', 'jjh-ch-me', 'スカウト', 'amber');
      }, wait: 4000 },
      { line: chAt('リファラル'), say: '<b>リファラル</b>では社内の知り合いが推薦してくれます。求人は少ないですが、会社はそのつながりをすでに信頼しています。', run: function (a) {
        chOn(a, 3); paint(a, CH_ALL, CH_BASE);
        a.send('jjh-ch-c3', 'jjh-ch-me', '紹介', 'green');
      }, wait: 4000 },
      { line: chAt('記録'), say: J.f('すべての応募を記録します。3か月でアンナは{0}件応募し、面接は{1}件、内定は{2}件でした。', chSum(2), chSum(3), chSum(4)), run: function (a) {
        chTr(a, false); paint(a, CH_ALL, 'jjh-ch-tr');
      }, wait: 4000 },
      { line: chAt('比較'), say: J.f('送った数ではなく<b>面接率</b>で比べます：求人サイト {0}%、エージェント {1}%、リファラル {2}%（ただし{3}件だけ）。', CH_RATE[0], CH_RATE[1], CH_RATE[3], CH[3][2]), run: function (a) {
        paint(a, CH_ALL, 'jjh-ch-tr'); chTr(a, true);
      }, wait: 4600 },
      { line: chAt('# まとめ', '▸'), say: 'まとめ：経路は<b>2〜3つ</b>使い、すべての応募を記録し、<b>面接</b>につながる経路に時間を使います。', run: function (a) {
        paint(a, CH_ALL, 'jjh-ch-tr jjh-ch-moral'); chTr(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 12. Reading the offer ======================= */
  var ofCode = [
    '# 内定 naitei · はいと言う前に読む',
    '労働条件通知書 · 書面の条件：必ずもらう',
    '月給 · 毎月の給与 = 基本給 + 固定残業代',
    '固定残業代 · 決まった時間分の残業代（ここでは20時間）',
    '超過分 · それを超えた時間は別に支払われる',
    '賞与 · ボーナス、多くは基本給の「〇か月分」',
    '年収 = 月給 × 12 + 賞与',
    '試用期間 · お試しの期間、多くは3〜6か月',
    '転勤 · 別の都市へ異動させられる可能性は？',
    '',
    '# まとめ · ポイント',
    '▸ 基本給、残業時間、賞与の計算のもとを書面で確認する'
  ];
  var ofAt = J.finder(ofCode, 'jjh-offer');
  var OF = { gekkyu: 350000, kotei: 50000, koteiH: 20, workedH: 28, shotei: 160, bonusM: 4, prem: 1.25 };
  var ofKihon = OF.gekkyu - OF.kotei;
  var ofBonus = ofKihon * OF.bonusM, ofBonusWrong = OF.gekkyu * OF.bonusM;
  var ofNen = OF.gekkyu * 12 + ofBonus;
  var ofExtraH = OF.workedH - OF.koteiH;
  var ofHourly = ofKihon / OF.shotei * OF.prem;
  var ofExtraPay = ofExtraH * ofHourly;
  check(ofKihon === 300000 && ofBonus === 1200000 && ofBonusWrong - ofBonus === 200000 && ofNen === 5400000, 'offer pay data');
  check(ofExtraH === 8 && ofHourly === 2343.75 && ofExtraPay === 18750, 'offer overtime data');
  var OF_R = [
    ['職種', 'バックエンドエンジニア'],
    ['雇用形態', '正社員（期間の定めなし）'],
    ['月給', J.yen(OF.gekkyu) + '円<br><span class="jjh-sm">（固定残業代 ' + J.yen(OF.kotei) + '円・' + OF.koteiH + '時間分を含む）</span>'],
    ['賞与', '年2回・基本給の計' + OF.bonusM + 'か月分'],
    ['試用期間', '3か月（条件の変更なし）'],
    ['勤務地', '東京都港区（転勤なし）']
  ];
  var OF_ALL = ['jjh-of-ml', 'jjh-of-pa', 'jjh-of-ex', 'jjh-of-moral'];
  var ofEx = function (a, hd, body) { a.text('jjh-of-ex', '<div class="hd">' + hd + '</div>' + body); };
  var ofSplit = '<div class="jjh-stack"><div class="blue" style="width:' + (ofKihon / OF.gekkyu * 100) + '%">基本給 ' + J.yen(ofKihon) + '</div><div class="amber" style="width:' + (OF.kotei / OF.gekkyu * 100) + '%">' + J.yen(OF.kotei) + '</div></div>';
  S.push({
    level: 'pro', id: 'jjh-offer', title: '内定条件の読み方', pillar: '内定', file: 'naitei-terms.md',
    tag: 'はいと言う前に<b>書面の条件</b>を読みます：基本給、固定残業代、賞与の計算のもと、試用期間、転勤。',
    code: ofCode.join('\n'),
    html:
      I('jjh-of-ml', 20, 14, '<div class="hd">✉ 件名：内定のご連絡（株式会社ハルカゼ技研）</div>' + jp('選考の結果、リン様を採用させていただくことになりました。', '', '“After our selection, we would like to offer you the position.”') +
        '<div class="jjh-li">すぐに返事をする必要はありません：書面の条件と返事の期限を確認しましょう。</div>', { w: 760, cls: 'card green hidden' }) +
      I('jjh-of-pa', 20, 14, '<div class="jjh-ttl" style="letter-spacing:.1em">労働条件通知書</div>' + OF_R.map(function (r, k) {
        return '<div class="jjh-fr" id="jjh-of-r' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '</span></div>';
      }).join(''), { w: 400, cls: 'jjh-paper hidden' }) +
      I('jjh-of-ex', 440, 14, '', { w: 340, cls: 'card blue hidden' }) +
      J.moral('jjh-of-moral', '基本給、残業時間、賞与の計算のもとを書面で確認する'),
    steps: [
      { line: ofAt('# 内定'), say: '内定が届きました：<b>内定のご連絡</b>。お礼を言いますが、その場ではいと言う必要はありません。<b>書面の条件</b>と期限を確認します。', run: function (a) {
        paint(a, OF_ALL, 'jjh-of-ml');
      }, wait: 4000 },
      { line: ofAt('労働条件通知書'), say: '条件は<b>労働条件通知書</b>で示されます。日本の法律では、給与、労働時間、勤務地などの主な条件を書面で示すことが求められています（厚生労働省の公式情報を確認してください）。', run: function (a) {
        hl(a, 'jjh-of-r', 6, []);
        ofEx(a, '労働条件通知書 · 書面の条件', '<div class="jjh-li">給与、労働時間、休日、勤務地、仕事内容、契約期間</div><div class="jjh-li">聞いていた内容と比べる</div><div class="jjh-li">サインの前に質問する、あとではなく</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4400 },
      { line: ofAt('月給'), say: J.f('月給 {0}円には固定残業代が<b>含まれて</b>います：実際の基本給は<b>{1}</b>円です。', J.yen(OF.gekkyu), J.yen(ofKihon)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [2]);
        ofEx(a, '月給 = 基本給 + 固定残業代', ofSplit + '<div class="jjh-li">' + J.yen(OF.gekkyu) + ' − ' + J.yen(OF.kotei) + ' = <b>' + J.yen(ofKihon) + '円</b> 基本給</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4200 },
      { line: ofAt('固定残業代', '超過分'), say: J.f('固定残業代 は<b>{0}時間</b>分の残業代です。{1}時間働いたら、超えた<b>{2}時間</b>分は別に支払われる必要があります：ここでは約{3}円。', OF.koteiH, OF.workedH, ofExtraH, J.yen(ofExtraPay)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [2]);
        ofEx(a, '今月の残業', '<div class="jjh-hrs"><i class="amber" style="left:0;width:' + (OF.koteiH / 30 * 100) + '%;background:color-mix(in srgb,var(--amber) 45%,transparent)"></i>' +
          '<i style="left:' + (OF.koteiH / 30 * 100) + '%;width:' + (ofExtraH / 30 * 100) + '%;background:color-mix(in srgb,var(--red) 50%,transparent)"></i>' +
          '<span style="left:' + (OF.koteiH / 30 * 100) + '%">' + OF.koteiH + 'h</span><span style="left:' + (OF.workedH / 30 * 100) + '%">' + OF.workedH + 'h</span></div>' +
          '<div class="jjh-li" style="margin-top:22px">' + ofExtraH + 'h × (' + J.yen(ofKihon) + ' ÷ ' + OF.shotei + 'h × ' + OF.prem + ') = <b>' + J.yen(ofExtraPay) + '円</b></div><div class="jjh-li">' + OF.shotei + 'h = 1か月の所定労働時間（架空）</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4800 },
      { line: ofAt('賞与'), say: J.f('賞与は<b>基本給</b>の「{0}か月分」で、月給ではありません：{2}円ではなく{1}円です。何か月分の「もと」が何かを必ず確認しましょう。', OF.bonusM, J.yen(ofBonus), J.yen(ofBonusWrong)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [3]);
        ofEx(a, '賞与 · 「1か月分」とは？', '<div class="jjh-li jjh-yes">✓ ' + OF.bonusM + ' × ' + J.yen(ofKihon) + ' = <b>' + J.yen(ofBonus) + '円</b></div><div class="jjh-li jjh-no">✗ ' + OF.bonusM + ' × ' + J.yen(OF.gekkyu) + ' = ' + J.yen(ofBonusWrong) + '円</div><div class="jjh-li">賞与は業績で変わることもある：昨年の実績を聞く</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4600 },
      { line: ofAt('年収'), say: J.f('つまり 年収 = {0} × 12 + {1} = <b>{2}円</b>。そのうち{3}円は固定残業代です。', J.yen(OF.gekkyu), J.yen(ofBonus), J.yen(ofNen), J.yen(OF.kotei * 12)), run: function (a) {
        hl(a, 'jjh-of-r', 6, [2, 3]);
        ofEx(a, '年収 · 1年の給与', '<div class="jjh-stack"><div class="blue" style="width:' + (ofKihon * 12 / ofNen * 100) + '%">' + J.yen(ofKihon * 12) + '</div><div class="amber" style="width:' + (OF.kotei * 12 / ofNen * 100) + '%"></div><div class="green" style="width:' + (ofBonus / ofNen * 100) + '%">' + J.yen(ofBonus) + '</div></div>' +
          '<div class="jjh-li">基本給 ' + J.yen(ofKihon * 12) + ' + 固定残業代 ' + J.yen(OF.kotei * 12) + ' + 賞与 ' + J.yen(ofBonus) + '</div><div class="jjh-li jjh-yes">= <b>' + J.yen(ofNen) + '円</b></div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4600 },
      { line: ofAt('試用期間'), say: '<b>試用期間</b>を確認します：期間の長さと、その間に給与や条件が変わるかどうか。', run: function (a) {
        hl(a, 'jjh-of-r', 6, [4]);
        ofEx(a, '試用期間 · お試しの期間', '<div class="jjh-li">多くは3〜6か月</div><div class="jjh-li">給与は同じか、低いか？ 福利厚生は同じか？</div><div class="jjh-li">ここでは：3か月、変更なし</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 3800 },
      { line: ofAt('転勤'), say: '最後に<b>勤務地</b>：別の都市へ転勤させられる可能性は？ わからないことはメールで聞き、答えを書面で残します。', run: function (a) {
        hl(a, 'jjh-of-r', 6, [5]);
        ofEx(a, '書面で聞く', jp('賞与の算定基礎は基本給でしょうか。', 'shōyo no santei kiso wa kihonkyū deshō ka', '“Is the bonus calculated on the base pay?”') + jp('転勤の可能性はございますか。', 'tenkin no kanōsei wa gozaimasu ka', '“Is there any chance of a transfer?”'));
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex');
      }, wait: 4400 },
      { line: ofAt('# まとめ', '▸'), say: 'まとめ：<b>基本給</b>、その中の残業時間、<b>賞与の計算のもと</b>を確認し、すべての答えを書面でもらいましょう。', run: function (a) {
        hl(a, 'jjh-of-r', 6, [2, 3]);
        ofEx(a, 'チェックリスト', '<div class="jjh-li jjh-yes">✓ 基本給 ' + J.yen(ofKihon) + '</div><div class="jjh-li jjh-yes">✓ 固定残業 ' + OF.koteiH + 'h、超過分は支給</div><div class="jjh-li jjh-yes">✓ 賞与 は 基本給 ベース</div><div class="jjh-li jjh-yes">✓ 試用期間、勤務地</div>');
        paint(a, OF_ALL, 'jjh-of-pa jjh-of-ex jjh-of-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 13. Accept, decline and resign ======================= */
  var rsCode = [
    '# 内定承諾 · 期限までに書面で承諾する',
    '辞退 · ほかの内定は早めに丁寧に辞退する',
    '# 退職 taishoku · 今の会社を辞める',
    '相談 · まず上司に、直接伝える',
    '退職願 · お願い（まだ相談できる）',
    '退職届 · 届け出（最終）',
    '民法 · 期間の定めなし：2週間前の申し出で契約を終えられる',
    '就業規則 · 会社の規則は1か月前とすることが多い：従う',
    '引き継ぎ · 引き継ぎ書 + 打ち合わせ',
    '有給休暇 · 残った有給休暇は退職日までに使う',
    '',
    '# まとめ · ポイント',
    '▸ まず上司に伝え、引き継ぎを計画し、良い関係で辞める'
  ];
  var rsAt = J.finder(rsCode, 'jjh-resign');
  /* gantt rows: [Japanese, English, start week, length, tone] */
  var RS_G = [
    ['内定承諾', '承諾', 0, 1, 'green'],
    ['上司に相談', '上司に話す', 1, 1, 'blue'],
    ['退職届', '届け出', 1, 1, 'purple'],
    ['引き継ぎ', '引き継ぎ', 2, 3, 'amber'],
    ['有給休暇', '有給', 5, 2, 'gray'],
    ['入社', '新しい仕事', 8, 1, 'green']
  ];
  var rsNotice = (RS_G[4][2] + RS_G[4][3]) - RS_G[2][2];
  check(RS_G[3][2] + RS_G[3][3] === RS_G[4][2] && rsNotice === 6 && rsNotice >= 2 && rsNotice * 7 >= 30 && RS_G[5][2] >= RS_G[4][2] + RS_G[4][3], 'resign plan');
  var RS_ALL = ['jjh-rs-em', 'jjh-rs-ga', 'jjh-rs-moral'];
  var rsGantt = function (a, n) {
    RS_G.forEach(function (g, k) {
      if (k < n) { a.rm('jjh-rs-n' + k, 'jjh-dim'); a.rm('jjh-rs-g' + k, 'jjh-dim'); }
      else { a.add('jjh-rs-n' + k, 'jjh-dim'); a.add('jjh-rs-g' + k, 'jjh-dim'); }
    });
  };
  var rsEm = function (a, html, t) { a.text('jjh-rs-em', html); J.tone(a, 'jjh-rs-em', t || 'blue'); };
  S.push({
    level: 'pro', id: 'jjh-resign', title: '内定承諾・辞退と退職', pillar: '内定', file: 'taishoku.md',
    tag: '書面で承諾し、ほかは丁寧に辞退し、今の会社は<b>良い関係のまま</b>辞めます：上司に先に、申し出、引き継ぎ、有給休暇。',
    code: rsCode.join('\n'),
    html:
      I('jjh-rs-em', 20, 12, '', { w: 760, cls: 'card blue hidden' }) +
      I('jjh-rs-ga', 20, 176, '<div class="hd">アンナの計画 · 週</div><div class="jjh-gantt"><i></i>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (w) { return '<i>W' + w + '</i>'; }).join('') +
        RS_G.map(function (g, k) {
          return '<b id="jjh-rs-n' + k + '">' + g[0] + ' <span class="jjh-sm">' + g[1] + '</span></b>' +
            '<div class="jjh-gb ' + g[4] + '" id="jjh-rs-g' + k + '" style="grid-column:' + (g[2] + 2) + ' / span ' + g[3] + '"></div>' +
            (g[2] + g[3] < 9 ? '<span style="grid-column:' + (g[2] + g[3] + 2) + ' / 11"></span>' : '');
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      J.moral('jjh-rs-moral', '上司に先に、規則どおりに申し出、引き継ぎをしっかり、良い関係で辞める'),
    steps: [
      { line: rsAt('# 内定承諾'), say: '期限までに<b>書面で</b>内定を承諾し、入社日を確認します。', run: function (a) {
        rsEm(a, '<div class="hd">✉ 内定承諾 · 承諾</div>' + jp('内定のご連絡をいただき、ありがとうございます。謹んでお受けいたします。', '', '“Thank you for the offer. I am pleased to accept it.”'), 'green');
        rsGantt(a, 1); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4000 },
      { line: rsAt('辞退'), say: 'ほかの内定は<b>早く丁寧に</b>辞退します。短く誠実なメールで十分で、詳しい理由はいりません。', run: function (a) {
        rsEm(a, '<div class="hd">✉ 内定辞退 · 辞退</div>' + jp('誠に恐縮ではございますが、このたびの内定を辞退させていただきたく、ご連絡いたしました。', '', '“I am very sorry, but I am writing to decline your offer.”'), 'gray');
        rsGantt(a, 1); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4200 },
      { line: rsAt('# 退職', '相談'), say: '次は今の会社です。同僚より先に、<b>まず上司に</b>直接伝えます。話す時間をお願いしましょう。', run: function (a) {
        rsEm(a, '<div class="hd">上司に相談 · 上司へ</div>' + jp('ご相談したいことがあるのですが、少しお時間をいただけますでしょうか。', '', '“There is something I would like to discuss. Could I have a little of your time?”'), 'blue');
        rsGantt(a, 2); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4200 },
      { line: rsAt('退職願', '退職届'), say: '<b>退職願</b>はお願い、<b>退職届</b>は最終的な届け出です。会社独自の書式も多いので、どちらを使うか人事に確認します。', run: function (a) {
        rsEm(a, '<div class="hd">2つの書類</div><div class="jjh-two"><div class="blue">' + jp('退職願', 'taishoku negai', '退職のお願い · 相談の余地あり') + '</div><div class="purple">' + jp('退職届', 'taishoku todoke', '退職の届け出 · 最終') + '</div></div>', 'purple');
        rsGantt(a, 3); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4400 },
      { line: rsAt('民法', '就業規則'), say: J.f('期間の定めのない雇用では、民法上<b>2週間前の申し出</b>で終えられますが、就業規則では<b>1か月前</b>とすることが多いです。アンナは{0}週間前に伝えます（学習用：公式の情報を確認してください）。', rsNotice), run: function (a) {
        rsEm(a, '<div class="hd">申し出 · どのくらい前？</div>' +
          '<div class="jjh-brow"><b>民法 · 法律</b><div class="jjh-bar gray"><i style="width:' + (2 / rsNotice * 100) + '%"></i><span>2週間</span></div></div>' +
          '<div class="jjh-brow"><b>就業規則 · 規則</b><div class="jjh-bar amber"><i style="width:' + (4.3 / rsNotice * 100) + '%"></i><span>1か月</span></div></div>' +
          '<div class="jjh-brow"><b>アンナの計画</b><div class="jjh-bar green"><i style="width:100%"></i><span>' + rsNotice + ' 週間</span></div></div>', 'amber');
        rsGantt(a, 3); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4800 },
      { line: rsAt('引き継ぎ'), say: J.f('{0}週間を<b>引き継ぎ</b>にあてます：進行中の仕事、関係者、手順をまとめた書類と、後任者との打ち合わせ。', RS_G[3][3]), run: function (a) {
        rsEm(a, '<div class="hd">引き継ぎ書 · 引き継ぎの書類</div><div class="row"><span class="chip">担当業務</span><span class="chip">進行中の案件</span><span class="chip">関係者</span><span class="chip">手順書</span></div>', 'amber');
        rsGantt(a, 4); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4400 },
      { line: rsAt('有給休暇'), say: '残った<b>有給休暇</b>は退職日までに使います。引き継ぎが詰まらないよう、早めに上司と計画しましょう。', run: function (a) {
        rsEm(a, '<div class="hd">最終出社日 ・ 退職日</div><div class="jjh-li">最終出社日 · 最後に出社する日 → W' + (RS_G[3][2] + RS_G[3][3] - 1) + '</div><div class="jjh-li">退職日 · 雇用の最後の日 → W' + (RS_G[4][2] + RS_G[4][3] - 1) + '</div>', 'gray');
        rsGantt(a, 5); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4200 },
      { line: rsAt('有給休暇'), say: J.f('新しい仕事は退職日のあとの<b>W{0}</b>から始まるので、2つの仕事が重なることはありません。', RS_G[5][2]), run: function (a) {
        rsEm(a, '<div class="hd">入社 · 初日</div><div class="jjh-li">同僚への最後のあいさつ：「大変お世話になりました。」</div><div class="jjh-li">社員証や貸与品を返す</div>', 'green');
        rsGantt(a, 6); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga');
      }, wait: 4000 },
      { line: rsAt('# まとめ', '▸'), say: 'まとめ：<b>上司に先に</b>、規則どおりに申し出、引き継ぎをしっかりして、良い関係で辞めます。前のチームが次の紹介者になるかもしれません。', run: function (a) {
        rsEm(a, '<div class="hd">チェックリスト</div><div class="row"><span class="chip green">✓ 承諾 は書面で</span><span class="chip green">✓ 上司に先に</span><span class="chip green">✓ ' + rsNotice + ' 週間前に申し出</span><span class="chip green">✓ 引き継ぎ</span></div>', 'green');
        rsGantt(a, 6); paint(a, RS_ALL, 'jjh-rs-em jjh-rs-ga jjh-rs-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 14. Case: changing jobs on a work visa ======================= */
  var vsCode = [
    '# 事例 · ラヴィ、東京のバックエンドエンジニア（架空）',
    '在留資格 · 技術・人文知識・国際業務、就労の在留資格',
    '同じ職種 · 同じ種類の仕事 → 在留資格はふつうそのまま合う',
    '14日以内 · 所属機関の変更を14日以内に入管へ届け出る',
    '就労資格証明書 · 新しい仕事が合うことを示す任意の証明書',
    '更新 · 更新のとき、新しい仕事が審査される',
    '空白 · その活動を3か月以上しないと在留資格が危うくなることも',
    '# 計画 · 長い空白なしに退職と入社',
    '',
    '# まとめ · ポイント',
    '▸ 同じ種類の仕事、14日以内に届出、空白は短く：公式の情報を確認'
  ];
  var vsAt = J.finder(vsCode, 'jjh-visa');
  var DAY = 86400000;
  var vsDays = function (a, b) { return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / DAY); };
  var VS_LEAVE = [2027, 3, 31], VS_JOIN = [2027, 4, 1], VS_BAD = [[2026, 12, 31], [2027, 4, 10]];
  var vsDue = new Date(Date.UTC(VS_JOIN[0], VS_JOIN[1] - 1, VS_JOIN[2]) + 14 * DAY);
  var vsGap = vsDays(VS_LEAVE, VS_JOIN) - 1, vsBadGap = vsDays(VS_BAD[0], VS_BAD[1]);
  check(vsGap === 0 && vsBadGap === 100 && vsDue.getUTCMonth() === 3 && vsDue.getUTCDate() === 15, 'visa dates');
  var VS_ALL = ['jjh-vs-me', 'jjh-vs-zc', 'jjh-vs-ex', 'jjh-vs-jb', 'jjh-vs-cl', 'jjh-vs-gp', 'jjh-vs-pl', 'jjh-vs-moral'];
  var vsEx = function (a, hd, body) { a.text('jjh-vs-ex', '<div class="hd">' + hd + '</div>' + body); };
  var vsZc = function (a, on) { hl(a, 'jjh-vs-z', 3, on); };
  var vsCal = '<div class="hd">届出 · 入社から14日以内</div><div class="jjh-days">' +
    Array.apply(null, Array(15)).map(function (x, d) {
      return '<span class="' + (d === 0 ? 'jjh-s' : d === 14 ? 'jjh-x' : '') + '">' + (VS_JOIN[1]) + '/' + (VS_JOIN[2] + d) + '</span>';
    }).join('') + '</div><div class="jjh-li">入社 ' + VS_JOIN[1] + '/' + VS_JOIN[2] + ' → 届出期限 ' + (vsDue.getUTCMonth() + 1) + '/' + vsDue.getUTCDate() + ' （オンライン、郵送、窓口）</div>';
  S.push({
    level: 'pro', id: 'jjh-visa', title: '事例：就労ビザでの転職', pillar: '事例', file: 'visa-job-change.md',
    tag: '日本で外国人エンジニアが転職します：同じ種類の仕事、<b>14日以内の届出</b>、そして仕事の間に長い空白を作らないこと。',
    code: vsCode.join('\n'),
    html:
      J.fig('jjh-vs-me', 30, 20, 'ラヴィ', 'バックエンドエンジニア', 'blue') +
      I('jjh-vs-zc', 170, 14, '<div class="hd">在留カード · 見本</div><div class="jjh-zairyu">' +
        '<div class="jjh-fr" id="jjh-vs-z0"><i>在留資格</i><span>技術・人文知識・国際業務</span></div>' +
        '<div class="jjh-fr" id="jjh-vs-z1"><i>在留期間</i><span>3年</span></div>' +
        '<div class="jjh-fr" id="jjh-vs-z2"><i>期限</i><span>2028年6月30日</span></div></div>', { w: 330, cls: 'card gray hidden' }) +
      I('jjh-vs-ex', 520, 14, '', { w: 260, cls: 'card blue hidden' }) +
      I('jjh-vs-jb', 20, 180, '<div class="hd">前の仕事 → 新しい仕事</div><div class="jjh-two">' +
        '<div class="gray">株式会社ナギサテック<br><span class="jjh-sm">バックエンドエンジニア</span></div><div class="green">株式会社ハルカゼ技研<br><span class="jjh-sm">バックエンドエンジニア ✓ 同じ種類</span></div></div>' +
        '<div class="jjh-li jjh-no">✗ エンジニア → 飲食店のホールスタッフ：違う種類の仕事で対象外</div>', { w: 480, cls: 'card green hidden' }) +
      I('jjh-vs-cl', 20, 180, vsCal, { w: 760, cls: 'card amber hidden' }) +
      I('jjh-vs-gp', 20, 180, '<div class="hd">仕事と仕事の空白</div>' +
        '<div class="jjh-brow"><b>ラヴィの計画</b><div class="jjh-bar green"><i style="width:2%"></i><span>' + vsGap + ' 日</span></div></div>' +
        '<div class="jjh-brow"><b>危ない計画</b><div class="jjh-bar red"><i style="width:100%"></i><span>' + vsBadGap + ' 日 &gt; 3か月</span></div></div>', { w: 760, cls: 'card gray hidden' }) +
      I('jjh-vs-pl', 20, 180, '<div class="hd">ラヴィの計画</div><div class="jjh-pipe">' +
        [['内定', '内定', '1/20'], ['退職', '退職', VS_LEAVE[1] + '/' + VS_LEAVE[2]], ['入社', '入社', VS_JOIN[1] + '/' + VS_JOIN[2]], ['届出', '届出', '期限 ' + (vsDue.getUTCMonth() + 1) + '/' + vsDue.getUTCDate()]].map(function (p, k) {
          return (k ? '<span class="jjh-pa">→</span>' : '') + '<div class="jjh-pb jjh-on">' + jp(p[0], '', p[1]) + '<span class="jjh-num">' + p[2] + '</span></div>';
        }).join('') + '</div>', { w: 760, cls: 'card green hidden' }) +
      J.moral('jjh-vs-moral', '同じ種類の仕事、14日以内に届出、空白は短く：公式の情報を確認'),
    steps: [
      { line: vsAt('# 事例'), say: 'ラヴィ（架空）は就労ビザで働く東京のバックエンドエンジニアです。別の会社から内定をもらいました。何を確認すべきでしょうか。', run: function (a) {
        vsZc(a, []);
        vsEx(a, '3つの問い', '<div class="jjh-li">1 · 新しい仕事は在留資格に合う？</div><div class="jjh-li">2 · 何を、いつまでに届け出る？</div><div class="jjh-li">3 · 空白はどのくらいまで？</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex');
      }, wait: 4000 },
      { line: vsAt('在留資格'), say: '彼の在留資格は<b>技術・人文知識・国際業務</b>です。これは1つの会社ではなく、<b>仕事の種類</b>に結びついています。', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, '在留資格 · 在留資格', '<div class="jjh-li">エンジニア、企画、翻訳などの仕事が対象</div><div class="jjh-li">カードには在留資格、期間、期限が載っている</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex');
      }, wait: 4200 },
      { line: vsAt('同じ職種'), say: '新しい仕事は<b>同じ種類の仕事</b>なので、在留資格はふつうそのまま合います。違う種類の仕事なら、別の在留資格が必要になることもあります。', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, '合うかの確認', '<div class="jjh-li jjh-yes">✓ エンジニア → エンジニア</div><div class="jjh-li">不安なら、会社、弁護士、行政書士に相談</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-jb');
      }, wait: 4200 },
      { line: vsAt('14日以内'), say: J.f('転職したら、<b>14日以内</b>に出入国在留管理庁へ<b>届け出</b>なければなりません：{0}/{1} に入社なら、{2}/{3} までに届出。', VS_JOIN[1], VS_JOIN[2], vsDue.getUTCMonth() + 1, vsDue.getUTCDate()), run: function (a) {
        vsZc(a, []);
        vsEx(a, '所属機関に関する届出', '<div class="jjh-li">前の会社を辞めたことと新しい会社に入ったことを届け出る</div><div class="jjh-li">オンライン、郵送、窓口で</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-cl');
      }, wait: 4400 },
      { line: vsAt('就労資格証明書'), say: '任意で<b>就労資格証明書</b>を申請することもできます：新しい仕事が在留資格に合うことを示す証明書です。次の更新がスムーズになることがあります。', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, '就労資格証明書', '<div class="jjh-li">任意で、必須ではない</div><div class="jjh-li">更新の前に、新しい仕事が合うことを確認できる</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-jb');
      }, wait: 4200 },
      { line: vsAt('更新'), say: '彼の在留期限は2028年です。<b>更新</b>のとき、入管は新しい仕事と会社を見るので、新しい契約書や書類を保管しておきます。', run: function (a) {
        vsZc(a, [1, 2]);
        vsEx(a, '更新 · 更新', '<div class="jjh-li">期限の前に申請する</div><div class="jjh-li">新しい会社の書類が審査される</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex');
      }, wait: 4200 },
      { line: vsAt('空白'), say: '<b>空白</b>は短くします。正当な理由なく在留資格の活動を3か月以上していないと、在留資格が危うくなることがあります。', run: function (a) {
        vsZc(a, []);
        vsEx(a, '空白 · 空白期間', '<div class="jjh-li">ラヴィ：退職日 ' + VS_LEAVE[1] + '/' + VS_LEAVE[2] + '、入社日 ' + VS_JOIN[1] + '/' + VS_JOIN[2] + '</div><div class="jjh-li">在職中の転職活動のほうが安全</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-gp');
      }, wait: 4400 },
      { line: vsAt('# 計画'), say: J.f('ラヴィの計画：1月に内定、退職日 {0}/{1}、入社日 {2}/{3}、届出は {4}/{5} まで。<b>空白なし</b>、期限切れなし。', VS_LEAVE[1], VS_LEAVE[2], VS_JOIN[1], VS_JOIN[2], vsDue.getUTCMonth() + 1, vsDue.getUTCDate()), run: function (a) {
        vsZc(a, []);
        vsEx(a, 'ほかの手続き', '<div class="jjh-li">健康保険と年金は新しい会社に移る</div><div class="jjh-li">新しい人事に在留資格と期限を伝える</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-pl');
      }, wait: 4400 },
      { line: vsAt('# まとめ', '▸'), say: 'まとめ：同じ種類の仕事、<b>14日以内に届出</b>、空白は短く。ルールは変わるので、必ず<b>公式の情報を確認</b>しましょう（出入国在留管理庁）。', run: function (a) {
        vsZc(a, [0]);
        vsEx(a, '公式の情報源', '<div class="jjh-li">出入国在留管理庁 · 公式の情報源</div><div class="jjh-li">このレッスンは一般的な学習用で、法的助言ではありません</div>');
        paint(a, VS_ALL, 'jjh-vs-me jjh-vs-zc jjh-vs-ex jjh-vs-pl jjh-vs-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-channels': {
      facts: [['求人サイト', '求人サイト：自分で探して応募'], ['転職エージェント', '転職エージェント：担当者が求人を紹介。費用は採用した企業が払う'],
        ['スカウト / ダイレクトリクルーティング', 'プロフィールを通じて企業から連絡が来る'], ['リファラル採用', '社員の紹介による採用'],
        ['書類通過率 / 面接率', '書類に通った応募の割合 / 面接に進んだ割合']],
      pitfalls: ['同じ会社に2つの経路で応募する：誰が紹介したのかで混乱します。', '1つの汎用の職務経歴書で、サイトから50件応募する。',
        '望まない求人をエージェントに押しつけられる：断ってかまいません。', '2〜3件の応募で経路を判断する：少ない数は大きくぶれます。'],
      uses: ['活動の計画：自分の分野に合う経路を2〜3つ選ぶ。', 'シンプルな表計算の管理表：会社、経路、段階、日付、次の行動。'],
      interview: [{ q: '日本で転職エージェントが求職者に無料なのはなぜですか。', a: '紹介した候補者が採用されると、採用した企業がエージェントに成功報酬を払います。エージェントの収入は企業からで、あなたからではありません。' }]
    },
    'jjh-offer': {
      facts: [['労働条件通知書', '労働条件を書面で示したもの'], ['基本給', '基本の給与'], ['固定残業代 / みなし残業', '決まった時間分の残業代'],
        ['賞与', 'ボーナス、多くは基本給の「〇か月分」'], ['試用期間', 'お試しの期間'], ['転勤', '別の勤務地への異動']],
      pitfalls: ['固定残業代が含まれているか確かめずに、内定どうしの月給を比べる。', '賞与を約束だと思う：業績で変わることがあります。',
        '電話で承諾し、書面の条件を一度も見ない。', '失礼だと思って聞かない：書面での丁寧な質問はふつうのことです。'],
      uses: ['2つの内定を1行ずつ比べる。', '条件交渉：給与の交渉はエージェントがしてくれることが多いです。'],
      interview: [{ q: '内定に 月給35万円（固定残業代5万円・20時間分を含む）とあります。基本給はいくらで、残業28時間のときはどうなりますか。', a: '基本給は300,000円です。含まれる20時間を超えた8時間分は、残業代として別に支払われる必要があります（学習用：公式の情報を確認してください）。' }]
    },
    'jjh-resign': {
      facts: [['内定承諾 / 内定辞退', '内定の承諾 / 辞退'], ['退職願 / 退職届', '退職のお願い / 退職の届け出'],
        ['引き継ぎ', '仕事の引き継ぎ'], ['有給休暇', '有給の休暇'], ['最終出社日 / 退職日', '最後に出社する日 / 雇用の最後の日']],
      pitfalls: ['上司より先に同僚に話す。', '新しい内定が書面で確定する前に退職を申し出る。',
        '引き継ぎ書を残さない。', '申し出の期間の余裕を見ずに入社日を決める。'],
      uses: ['入社日から逆算して転職を計画する。', '丁寧な承諾と辞退のメールを書く。'],
      interview: [{ q: 'いつから入社できますか。', a: '現実的な日付を伝えます：就業規則の申し出期間 + 引き継ぎ。例「内定から約2か月後、4月1日から」。' }]
    },
    'jjh-visa': {
      facts: [['在留資格', '日本に住むための資格'], ['技術・人文知識・国際業務', 'エンジニア、企画、翻訳などの仕事でよく使われる就労の在留資格'],
        ['所属機関に関する届出', '所属機関の変更の届出、14日以内'], ['就労資格証明書', '仕事が在留資格に合うことを示す任意の証明書'],
        ['出入国在留管理庁', '出入国在留管理庁：公式の情報源']],
      pitfalls: ['14日以内の届出を忘れる。', '在留資格を確認せずに違う種類の仕事に就く。',
        '計画なしに仕事の間に長い空白を作る。', '公式の情報や専門家ではなく、掲示板に頼る。'],
      uses: ['日本で働く外国人として転職を計画する。', '外国人社員の受け入れをする人事チーム。'],
      interview: [{ q: '在留資格は何ですか。期限はいつまでですか。', a: 'はっきり答えます：在留資格の名前と期限、そして次の更新で会社の協力が必要かどうか。' }]
    }
  });
})();
